import mqtt, { MqttClient } from 'mqtt';
import { EventEmitter } from 'events';
import { MQTT_BROKER_URL, MQTT_TOPICS, OtaCommandPayload } from './mqttTopics';

class MqttBridgeEmitter extends EventEmitter {}

declare global {
  // eslint-disable-next-line no-var
  var __mqttClientInstance: MqttClient | undefined;
  // eslint-disable-next-line no-var
  var __mqttEmitter: MqttBridgeEmitter | undefined;
  // eslint-disable-next-line no-var
  var __mqttConnected: boolean | undefined;
}

const mqttEmitter = globalThis.__mqttEmitter || new MqttBridgeEmitter();
if (process.env.NODE_ENV !== 'production') {
  globalThis.__mqttEmitter = mqttEmitter;
}

export function getMqttEmitter(): MqttBridgeEmitter {
  return mqttEmitter;
}

export function isMqttConnected(): boolean {
  return !!globalThis.__mqttConnected;
}

export function getMqttClient(): MqttClient {
  if (globalThis.__mqttClientInstance) {
    return globalThis.__mqttClientInstance;
  }

  const clientId = `simoni_server_${Math.random().toString(16).substring(2, 10)}`;
  console.log(`[MQTT] Initializing Singleton Connection to ${MQTT_BROKER_URL} (ClientID: ${clientId})`);

  const client = mqtt.connect(MQTT_BROKER_URL, {
    clientId,
    clean: true,
    reconnectPeriod: 3000,
    connectTimeout: 10000,
  });

  client.on('connect', () => {
    globalThis.__mqttConnected = true;
    console.log('[MQTT] Connected successfully to EMQX Broker!');
    mqttEmitter.emit('mqtt_status', { connected: true });

    // Subscribe to all essential topics
    client.subscribe([MQTT_TOPICS.SENSOR, MQTT_TOPICS.DEVICE_INFO, MQTT_TOPICS.OTA_STATUS], (err) => {
      if (err) {
        console.error('[MQTT] Subscription error:', err);
      } else {
        console.log('[MQTT] Subscribed to:', [MQTT_TOPICS.SENSOR, MQTT_TOPICS.DEVICE_INFO, MQTT_TOPICS.OTA_STATUS]);
      }
    });
  });

  client.on('reconnect', () => {
    console.log('[MQTT] Reconnecting to broker...');
  });

  client.on('close', () => {
    globalThis.__mqttConnected = false;
    mqttEmitter.emit('mqtt_status', { connected: false });
  });

  client.on('error', (err) => {
    console.error('[MQTT] Client error:', err.message);
    globalThis.__mqttConnected = false;
    mqttEmitter.emit('mqtt_status', { connected: false, error: err.message });
  });

  client.on('message', (topic, message) => {
    const raw = message.toString();
    try {
      const data = JSON.parse(raw);

      if (topic === MQTT_TOPICS.SENSOR) {
        mqttEmitter.emit('sensor_data', data);
      } else if (topic === MQTT_TOPICS.DEVICE_INFO) {
        mqttEmitter.emit('device_info', data);
      } else if (topic === MQTT_TOPICS.OTA_STATUS) {
        mqttEmitter.emit('ota_status', data);
      }
    } catch (e) {
      console.warn(`[MQTT] Non-JSON payload on topic ${topic}:`, raw);
    }
  });

  globalThis.__mqttClientInstance = client;
  return client;
}

export function publishOtaCommand(payload: OtaCommandPayload): Promise<{ success: boolean; message: string }> {
  return new Promise((resolve) => {
    try {
      const client = getMqttClient();
      const payloadStr = JSON.stringify(payload);

      client.publish(MQTT_TOPICS.OTA_COMMAND, payloadStr, { qos: 1 }, (err) => {
        if (err) {
          console.error('[MQTT] Error publishing OTA command:', err);
          resolve({ success: false, message: err.message });
        } else {
          console.log(`[MQTT] Published OTA Command to ${MQTT_TOPICS.OTA_COMMAND}:`, payload);
          // Also emit locally for immediate UI reactivity
          mqttEmitter.emit('ota_command_sent', payload);
          resolve({ success: true, message: 'Perintah OTA berhasil dipublikasikan ke MQTT' });
        }
      });
    } catch (e: any) {
      console.error('[MQTT] Exception publishing OTA command:', e);
      resolve({ success: false, message: e.message || 'Gagal mengirim perintah MQTT' });
    }
  });
}

export function broadcastLocalEvent(type: string, data: any) {
  mqttEmitter.emit(type, data);
}
