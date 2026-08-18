export const MQTT_BROKER_URL = process.env.MQTT_BROKER_URL || 'mqtt://broker.emqx.io:1883';

export const MQTT_TOPIC_PATTERNS = {
  SENSOR: 'simoni/+/sensor',
  DEVICE_INFO: 'simoni/+/device/info',
  OTA_STATUS: 'simoni/+/ota/status',
  OTA_COMMAND: 'simoni/+/ota/command',
  LEGACY_SENSOR: 'nudriin/sensor',
  LEGACY_DEVICE_INFO: 'nudriin/device/info',
  LEGACY_OTA_STATUS: 'nudriin/ota/status',
} as const;

export const MQTT_TOPICS = {
  SENSOR: 'simoni/+/sensor',
  DEVICE_INFO: 'simoni/+/device/info',
  OTA_STATUS: 'simoni/+/ota/status',
  OTA_COMMAND: 'simoni/DV-001/ota/command',
} as const;

export function getDeviceSensorTopic(deviceCode: string = 'DV-001'): string {
  return `simoni/${deviceCode}/sensor`;
}

export function getDeviceDeviceInfoTopic(deviceCode: string = 'DV-001'): string {
  return `simoni/${deviceCode}/device/info`;
}

export function getDeviceOtaStatusTopic(deviceCode: string = 'DV-001'): string {
  return `simoni/${deviceCode}/ota/status`;
}

export function getDeviceOtaCommandTopic(deviceCode: string = 'DV-001'): string {
  return `simoni/${deviceCode}/ota/command`;
}

export interface OtaCommandPayload {
  action: 'ota_update';
  url: string;
  version: string;
  device_code: string;
  timestamp: number;
}
