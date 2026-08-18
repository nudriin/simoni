import { NextRequest, NextResponse } from 'next/server';
import { broadcastLocalEvent } from '@/lib/mqtt/mqttClient';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const device_code = searchParams.get('device_code') || 'DV-001';
  const timeframe = searchParams.get('timeframe') || '24h';

  // Generate realistic historical points
  const points = [];
  const hours = timeframe === '30d' ? 30 : timeframe === '7d' ? 7 : 8;
  const now = new Date();

  for (let i = hours - 1; i >= 0; i--) {
    const t = new Date(now.getTime() - i * (timeframe === '30d' ? 86400000 : timeframe === '7d' ? 86400000 : 3600000 * 3));
    const timeLabel =
      timeframe === '24h'
        ? t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

    // Slightly varying natural curves
    const moisture = parseFloat((42 + Math.sin(i * 0.8) * 8 + (Math.random() * 2 - 1)).toFixed(1));
    const temp = parseFloat((29 + Math.cos(i * 0.8) * 5 + (Math.random() * 1.5 - 0.75)).toFixed(1));
    const air_temp = parseFloat((temp + 2.5 + Math.random()).toFixed(1));
    const air_humidity = parseFloat((65 - (temp - 25) * 1.5 + Math.random() * 2).toFixed(1));
    const distance_cm = Math.round(14 + Math.sin(i * 0.5) * 3);

    points.push({
      time: timeLabel,
      timestamp: t.toISOString(),
      device_code,
      moisture,
      temp,
      air_temp,
      air_humidity,
      distance_cm,
      nutrient: 1.8,
      battery: 85,
    });
  }

  return NextResponse.json({
    success: true,
    device_code,
    timeframe,
    data: points,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      device_code = 'DV-001',
      soil_moisture,
      temperature,
      air_temperature,
      air_humidity,
      nutrient_value,
      battery_level,
      battery_voltage,
      raw_value,
      distance_cm,
    } = body;

    const telemetryData = {
      device_code,
      soil_moisture: parseFloat(soil_moisture || '45'),
      temperature: temperature !== undefined ? parseFloat(temperature) : 29.1,
      air_temperature: air_temperature !== undefined ? parseFloat(air_temperature) : 31.0,
      air_humidity: air_humidity !== undefined ? parseFloat(air_humidity) : 60.0,
      nutrient_value: nutrient_value !== undefined ? parseFloat(nutrient_value) : 1.8,
      battery_level: battery_level !== undefined ? parseInt(battery_level, 10) : 85,
      battery_voltage: battery_voltage !== undefined ? parseFloat(battery_voltage) : 7.95,
      raw_value: raw_value !== undefined ? parseInt(raw_value, 10) : 2048,
      distance_cm: distance_cm !== undefined ? parseInt(distance_cm, 10) : 14,
      timestamp: new Date().toISOString(),
    };

    // Broadcast through SSE bridge
    broadcastLocalEvent('sensor_data', telemetryData);

    return NextResponse.json({
      status: 'success',
      code: 200,
      message: 'Data sensor telemetry berhasil diproses dan disiarkan ke dashboard',
      data: telemetryData,
    });
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', code: 500, message: error.message || 'Gagal memproses telemetri' },
      { status: 500 }
    );
  }
}
