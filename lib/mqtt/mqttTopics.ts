export const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://broker.emqx.io:1883';

export const MQTT_TOPICS = {
  SENSOR: 'nudriin/sensor',
  DEVICE_INFO: 'nudriin/device/info',
  OTA_STATUS: 'nudriin/ota/status',
  OTA_COMMAND: 'nudriin/ota/command',
} as const;

export interface OtaCommandPayload {
  action: 'ota_update';
  url: string;
  version: string;
  device_code: string;
  timestamp: number;
}
