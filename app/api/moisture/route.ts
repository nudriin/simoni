import { NextResponse } from 'next/server';
import { getLatestReadings } from '@/lib/mqtt/mqttClient';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const readings = getLatestReadings();
  const latest = readings[0] || {
    device_code: 'DV-001',
    moisture: 45.3,
    temp: 29.1,
    battery: 87,
    battery_v: 7.95,
    distance_cm: 14,
    raw_adc: 2048,
  };

  return NextResponse.json({
    device_code: latest.device_code,
    soil_moisture: latest.moisture,
    raw_value: latest.raw_adc || 2048,
    temperature: latest.temp,
    battery_level: latest.battery,
    battery_voltage: latest.battery_v,
    distance_cm: latest.distance_cm || 14,
    free_heap: 234120,
    timestamp: new Date().toISOString(),
  });
}
