export interface NormalizedTelemetry {
  device_code: string;
  moisture?: number;
  temp?: number;
  air_temp?: number;
  air_humidity?: number;
  battery?: number;
  battery_v?: number;
  raw_adc?: number;
  distance_cm?: number;
  nutrient?: number;
  signal?: number;
  firmware_version?: string;
  ip?: string;
  free_heap?: number;
  status?: string;
  timestamp: string;
}

export function parseTelemetryPayload(raw: any): NormalizedTelemetry {
  if (!raw || typeof raw !== 'object') {
    return {
      device_code: 'DV-001',
      timestamp: new Date().toISOString(),
    };
  }

  const device_code = String(
    raw.device_code ??
    raw.device_id ??
    raw.deviceId ??
    raw.code ??
    raw.id ??
    'DV-001'
  );

  // Parse Soil Moisture (%) - undefined if not provided in payload
  let moisture: number | undefined = undefined;
  const rawMoisture =
    raw.kelembapan ??
    raw.kelembaban ??
    raw.soil_moisture ??
    raw.moisture ??
    raw.soilMoisture;
  if (rawMoisture !== undefined && rawMoisture !== null && rawMoisture !== '') {
    const parsed = parseFloat(String(rawMoisture));
    if (!isNaN(parsed)) moisture = parsed;
  }

  // Parse Soil Temperature (°C) - undefined if not provided in payload
  let temp: number | undefined = undefined;
  const rawTemp =
    raw.suhu ??
    raw.suhu_tanah ??
    raw.temperature ??
    raw.temp ??
    raw.soil_temp ??
    raw.soilTemp;
  if (rawTemp !== undefined && rawTemp !== null && rawTemp !== '') {
    const parsed = parseFloat(String(rawTemp));
    if (!isNaN(parsed)) temp = parsed;
  }

  // Parse Air Temperature DHT (°C)
  let air_temp: number | undefined = undefined;
  const rawAirTemp =
    raw.suhu_dht ??
    raw.suhu_udara ??
    raw.air_temp ??
    raw.air_temperature ??
    raw.dht_temp;
  if (rawAirTemp !== undefined && rawAirTemp !== null && rawAirTemp !== '') {
    const parsed = parseFloat(String(rawAirTemp));
    if (!isNaN(parsed)) air_temp = parsed;
  }

  // Parse Air Humidity DHT (%)
  let air_humidity: number | undefined = undefined;
  const rawAirHumidity =
    raw.kelembapan_dht ??
    raw.kelembaban_dht ??
    raw.kelembaban_udara ??
    raw.air_humidity ??
    raw.humidity ??
    raw.dht_humidity;
  if (rawAirHumidity !== undefined && rawAirHumidity !== null && rawAirHumidity !== '') {
    const parsed = parseFloat(String(rawAirHumidity));
    if (!isNaN(parsed)) air_humidity = parsed;
  }

  // Parse Raw ADC (0 - 4095)
  let raw_adc: number | undefined = undefined;
  const rawAdcVal =
    raw.raw_adc ??
    raw.raw_value ??
    raw.adc ??
    raw.analog ??
    raw.soil_raw;
  if (rawAdcVal !== undefined && rawAdcVal !== null && rawAdcVal !== '') {
    const parsed = parseInt(String(rawAdcVal), 10);
    if (!isNaN(parsed)) raw_adc = parsed;
  }

  // Parse Battery Voltage & Percentage
  let battery_v: number | undefined = undefined;
  let battery: number | undefined = undefined;

  const rawBatV =
    raw.battery_v ??
    raw.battery_voltage ??
    raw.bat_v ??
    raw.batVoltage ??
    raw.vbat ??
    raw.voltage;

  const rawBatPct =
    raw.battery_pct ??
    raw.battery_level ??
    raw.battery ??
    raw.bat_pct ??
    raw.batPct;

  if (rawBatV !== undefined && rawBatV !== null && rawBatV !== '') {
    const parsed = parseFloat(String(rawBatV));
    if (!isNaN(parsed)) {
      battery_v = parsed;
      // If pct not provided, compute from 2S formula
      if (rawBatPct === undefined || rawBatPct === null || rawBatPct === '') {
        battery = Math.round(Math.max(0, Math.min(100, ((battery_v - 6.4) / (8.4 - 6.4)) * 100)));
      }
    }
  }

  if (rawBatPct !== undefined && rawBatPct !== null && rawBatPct !== '') {
    const parsed = parseFloat(String(rawBatPct));
    if (!isNaN(parsed)) {
      battery = Math.round(parsed);
      // If voltage not provided, compute from 2S formula
      if (battery_v === undefined) {
        battery_v = parseFloat((6.4 + (battery / 100.0) * 2.0).toFixed(2));
      }
    }
  }

  // If only raw_adc for battery is provided on GPIO 35
  if (raw.battery_adc !== undefined && raw.battery_adc !== null && raw.battery_adc !== '') {
    const pinV = (parseInt(String(raw.battery_adc), 10) / 4095.0) * 3.3;
    battery_v = parseFloat((pinV * 4.0).toFixed(2));
    battery = Math.round(Math.max(0, Math.min(100, ((battery_v - 6.4) / (8.4 - 6.4)) * 100)));
  }

  // Parse Ultrasonic / Distance
  let distance_cm: number | undefined = undefined;
  const rawDist =
    raw.distance_cm ??
    raw.distance ??
    raw.jarak ??
    raw.jarak_cm ??
    raw.ultrasonic;
  if (rawDist !== undefined && rawDist !== null && rawDist !== '') {
    const parsed = parseInt(String(rawDist), 10);
    if (!isNaN(parsed)) distance_cm = parsed;
  }

  // Parse EC Nutrient
  let nutrient: number | undefined = undefined;
  const rawNutrient = raw.nutrient ?? raw.nutrient_value ?? raw.ec ?? raw.ec_value;
  if (rawNutrient !== undefined && rawNutrient !== null && rawNutrient !== '') {
    const parsed = parseFloat(String(rawNutrient));
    if (!isNaN(parsed)) nutrient = parsed;
  }

  // Signal / RSSI
  let signal: number | undefined = undefined;
  const rawSignal = raw.signal ?? raw.rssi ?? raw.signal_strength;
  if (rawSignal !== undefined && rawSignal !== null && rawSignal !== '') {
    const parsed = parseInt(String(rawSignal), 10);
    if (!isNaN(parsed)) signal = parsed;
  }

  // Device Info attributes
  const firmware_version = raw.firmware_version ?? raw.version ?? raw.fw_version;
  const ip = raw.ip ?? raw.ip_address ?? raw.ipAddress;
  const free_heap = raw.free_heap !== undefined && raw.free_heap !== null ? parseInt(String(raw.free_heap), 10) : undefined;
  const status = raw.status;

  return {
    device_code,
    moisture,
    temp,
    air_temp,
    air_humidity,
    battery,
    battery_v,
    raw_adc,
    distance_cm,
    nutrient,
    signal,
    firmware_version,
    ip,
    free_heap,
    status,
    timestamp: new Date().toISOString(),
  };
}
