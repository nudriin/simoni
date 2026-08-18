import { NextResponse } from 'next/server';
import { getMqttClient, isMqttConnected, getLatestReadings } from '@/lib/mqtt/mqttClient';
import { MQTT_BROKER_URL, MQTT_TOPICS } from '@/lib/mqtt/mqttTopics';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  let connected = false;
  try {
    getMqttClient();
    connected = isMqttConnected();
  } catch (err) {
    console.error('[MQTT Status Route Error]:', err);
  }

  const readings = getLatestReadings();

  return NextResponse.json({
    success: true,
    connected,
    broker: MQTT_BROKER_URL,
    topics: [
      MQTT_TOPICS.SENSOR,
      MQTT_TOPICS.DEVICE_INFO,
      MQTT_TOPICS.OTA_STATUS,
      'nudriin/#',
      'simoni/#',
    ],
    received_devices_count: readings.length,
    latest_readings: readings,
  });
}
