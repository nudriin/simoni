import mqtt, { MqttClient, IClientOptions } from 'mqtt';
import { EventEmitter } from 'events';
import {
  MQTT_BROKER_URL,
  MQTT_TOPIC_PATTERNS,
  getDeviceOtaCommandTopic,
  OtaCommandPayload,
} from './mqttTopics';
import { parseTelemetryPayload, NormalizedTelemetry } from './telemetryParser';
import { recordTelemetry } from '@/lib/db/telemetryService';

class MqttBridgeEmitter extends EventEmitter {}

declare global {
  // eslint-disable-next-line no-var
  var __mqttClientInstance: MqttClient | undefined;
  // eslint-disable-next-line no-var
  var __mqttEmitter: MqttBridgeEmitter | undefined;
  // eslint-disable-next-line no-var
  var __mqttConnected: boolean | undefined;
  // eslint-disable-next-line no-var
  var __currentBrokerUrl: string | undefined;
  // eslint-disable-next-line no-var
  var __latestDeviceReadings: Map<string, NormalizedTelemetry> | undefined;
}

const mqttEmitter = globalThis.__mqttEmitter || new MqttBridgeEmitter();
const latestReadings = globalThis.__latestDeviceReadings || new Map<string, NormalizedTelemetry>();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__mqttEmitter = mqttEmitter;
  globalThis.__latestDeviceReadings = latestReadings;
}

export function getMqttEmitter(): MqttBridgeEmitter {
  return mqttEmitter;
}

export function isMqttConnected(): boolean {
  return !!globalThis.__mqttConnected;
}

export function getCurrentBrokerUrl(): string {
  return globalThis.__currentBrokerUrl || MQTT_BROKER_URL;
}

export function getLatestReadings(): NormalizedTelemetry[] {
  return Array.from(latestReadings.values());
}

export function getMqttClient(customBrokerUrl?: string, customOptions?: IClientOptions): MqttClient {
  if (globalThis.__mqttClientInstance && !customBrokerUrl) {
    return globalThis.__mqttClientInstance;
  }

  // If a client already exists and we are requesting a reconnect with a new URL/options, end old client
  if (globalThis.__mqttClientInstance && customBrokerUrl) {
    try {
      globalThis.__mqttClientInstance.end(true);
    } catch (e) {
      console.warn('[MQTT] Error closing previous connection:', e);
    }
  }

  const targetBrokerUrl = customBrokerUrl || globalThis.__currentBrokerUrl || MQTT_BROKER_URL;
  globalThis.__currentBrokerUrl = targetBrokerUrl;

  const clientId = `simoni_server_${Math.random().toString(16).substring(2, 10)}`;
  console.log(`[MQTT] Initializing Connection to ${targetBrokerUrl} (ClientID: ${clientId})`);

  const client = mqtt.connect(targetBrokerUrl, {
    clientId,
    clean: true,
    reconnectPeriod: 3000,
    connectTimeout: 10000,
    ...customOptions,
  });

  client.on('connect', () => {
    globalThis.__mqttConnected = true;
    console.log(`[MQTT] Connected successfully to Broker: ${targetBrokerUrl}!`);
    mqttEmitter.emit('mqtt_status', { connected: true, broker: targetBrokerUrl });

    const topicsToSub = [
      MQTT_TOPIC_PATTERNS.SENSOR,
      MQTT_TOPIC_PATTERNS.DEVICE_INFO,
      MQTT_TOPIC_PATTERNS.OTA_STATUS,
      'simoni/#',
      'nudriin/#',
    ];

    client.subscribe(topicsToSub, (err) => {
      if (err) {
        console.error('[MQTT] Subscription error:', err);
      } else {
        console.log('[MQTT] Subscribed to topics:', topicsToSub);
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
    const rawStr = message.toString();
    console.log(`[MQTT In] Topik: ${topic} | Payload: ${rawStr}`);

    try {
      const rawJson = JSON.parse(rawStr);

      // Ekstrak device code dan subtopik dari topik: simoni/<device_code>/<subtopic...>
      let deviceCodeFromTopic = rawJson.device_code || 'DV-001';
      let subTopic = topic;

      const topicParts = topic.split('/');
      if (topicParts[0] === 'simoni' && topicParts.length >= 3) {
        deviceCodeFromTopic = topicParts[1];
        subTopic = topicParts.slice(2).join('/');
      } else if (topicParts[0] === 'nudriin' && topicParts.length >= 2) {
        subTopic = topicParts.slice(1).join('/');
      }

      if (subTopic === 'ota/status' || topic.includes('ota/status')) {
        const otaData = {
          device_code: deviceCodeFromTopic,
          ...rawJson,
        };
        mqttEmitter.emit('ota_status', otaData);
        return;
      }

      if (subTopic === 'device/info' || topic.includes('device/info')) {
        const normalized = parseTelemetryPayload({
          device_code: deviceCodeFromTopic,
          ...rawJson,
        });
        const existing = latestReadings.get(normalized.device_code) || {
          device_code: normalized.device_code,
          timestamp: new Date().toISOString(),
        };
        latestReadings.set(normalized.device_code, { ...existing, ...normalized });

        // Save device info to MySQL
        recordTelemetry(normalized).catch((err) => console.warn('[DB Ingest Error]:', err));

        mqttEmitter.emit('device_info', { device_code: deviceCodeFromTopic, ...rawJson });
        return;
      }

      if (subTopic === 'sensor' || topic.includes('sensor')) {
        const normalized = parseTelemetryPayload({
          device_code: deviceCodeFromTopic,
          ...rawJson,
        });
        const existing = latestReadings.get(normalized.device_code) || {
          device_code: normalized.device_code,
          timestamp: new Date().toISOString(),
        };
        latestReadings.set(normalized.device_code, { ...existing, ...normalized });

        // Save telemetry log and auto-update alerts in MySQL
        recordTelemetry(normalized).catch((err) => console.warn('[DB Ingest Error]:', err));

        mqttEmitter.emit('sensor_data', normalized);
      }
    } catch (e) {
      console.warn(`[MQTT] Non-JSON payload on topic ${topic}:`, rawStr);
    }
  });

  globalThis.__mqttClientInstance = client;
  return client;
}

export function publishOtaCommand(payload: OtaCommandPayload): Promise<{ success: boolean; message: string; target_topic: string }> {
  return new Promise((resolve) => {
    try {
      const client = getMqttClient();
      const payloadStr = JSON.stringify(payload);
      const targetTopic = getDeviceOtaCommandTopic(payload.device_code || 'DV-001');

      client.publish(targetTopic, payloadStr, { qos: 1 }, (err) => {
        if (err) {
          console.error(`[MQTT] Error publishing OTA command to ${targetTopic}:`, err);
          resolve({ success: false, message: err.message, target_topic: targetTopic });
        } else {
          console.log(`[MQTT] Published OTA Command to ${targetTopic}:`, payload);
          mqttEmitter.emit('ota_command_sent', { ...payload, target_topic: targetTopic });
          resolve({
            success: true,
            message: `Perintah OTA berhasil dipublikasikan ke topik ${targetTopic}`,
            target_topic: targetTopic,
          });
        }
      });
    } catch (e: any) {
      console.error('[MQTT] Exception publishing OTA command:', e);
      resolve({
        success: false,
        message: e.message || 'Gagal mengirim perintah MQTT',
        target_topic: `simoni/${payload.device_code || 'DV-001'}/ota/command`,
      });
    }
  });
}

export function broadcastLocalEvent(type: string, data: any) {
  if (type === 'sensor_data') {
    const normalized = parseTelemetryPayload(data);
    const existing = latestReadings.get(normalized.device_code) || {
      device_code: normalized.device_code,
      timestamp: new Date().toISOString(),
    };
    latestReadings.set(normalized.device_code, { ...existing, ...normalized });

    // Save to database
    recordTelemetry(normalized).catch((err) => console.warn('[DB Ingest Error]:', err));

    mqttEmitter.emit(type, normalized);
  } else {
    mqttEmitter.emit(type, data);
  }
}
