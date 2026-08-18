import { getMqttClient, getMqttEmitter, isMqttConnected, getLatestReadings } from '@/lib/mqtt/mqttClient';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  // Ensure MQTT client connection is running
  try {
    getMqttClient();
  } catch (err) {
    console.error('[SSE] Failed to initialize MQTT client:', err);
  }

  const emitter = getMqttEmitter();

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const sendEvent = (event: string, data: any) => {
        try {
          const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        } catch {
          // Stream might be closed
        }
      };

      // Send initial connection greeting
      sendEvent('init', {
        connected: true,
        mqttConnected: isMqttConnected(),
        timestamp: new Date().toISOString(),
      });

      // Send any cached real device readings right away!
      const cached = getLatestReadings();
      if (cached.length > 0) {
        cached.forEach((item) => {
          sendEvent('sensor_data', item);
        });
      }

      // Event listeners
      const onSensorData = (data: any) => sendEvent('sensor_data', data);
      const onDeviceInfo = (data: any) => sendEvent('device_info', data);
      const onOtaStatus = (data: any) => sendEvent('ota_status', data);
      const onOtaCommand = (data: any) => sendEvent('ota_command', data);
      const onMqttStatus = (data: any) => sendEvent('mqtt_status', data);
      const onAlertNew = (data: any) => sendEvent('alert_new', data);

      emitter.on('sensor_data', onSensorData);
      emitter.on('device_info', onDeviceInfo);
      emitter.on('ota_status', onOtaStatus);
      emitter.on('ota_command_sent', onOtaCommand);
      emitter.on('mqtt_status', onMqttStatus);
      emitter.on('alert_new', onAlertNew);

      // 15s Heartbeat Ping to keep connection alive
      const pingInterval = setInterval(() => {
        try {
          sendEvent('ping', { time: Date.now() });
        } catch {
          clearInterval(pingInterval);
        }
      }, 15000);

      // Clean up when client disconnects
      return () => {
        clearInterval(pingInterval);
        emitter.off('sensor_data', onSensorData);
        emitter.off('device_info', onDeviceInfo);
        emitter.off('ota_status', onOtaStatus);
        emitter.off('ota_command_sent', onOtaCommand);
        emitter.off('mqtt_status', onMqttStatus);
        emitter.off('alert_new', onAlertNew);
      };
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
