import { NextRequest, NextResponse } from 'next/server';
import { broadcastLocalEvent, getLatestReadings } from '@/lib/mqtt/mqttClient';
import { parseTelemetryPayload } from '@/lib/mqtt/telemetryParser';
import { getHistoricalTelemetry } from '@/lib/db/telemetryService';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const device_code = searchParams.get('device_code') || 'DV-001';
  const timeframe = (searchParams.get('timeframe') || '24h') as '24h' | '7d' | '30d';

  // Check if we have latest readings
  const latestList = getLatestReadings();
  const latestForDev = latestList.find((l) => l.device_code === device_code);

  // 1. Fetch real historical logs from MySQL database
  const dbPoints = await getHistoricalTelemetry(device_code, timeframe);

  if (dbPoints.length > 0) {
    return NextResponse.json({
      success: true,
      device_code,
      timeframe,
      data: dbPoints,
      latest: latestForDev || dbPoints[dbPoints.length - 1],
    });
  }

  // 2. Fallback initial baseline curve if database is empty
  const points = [];
  const hours = timeframe === '30d' ? 30 : timeframe === '7d' ? 7 : 8;
  const now = new Date();

  for (let i = hours - 1; i >= 0; i--) {
    const t = new Date(
      now.getTime() -
        i * (timeframe === '30d' ? 86400000 : timeframe === '7d' ? 86400000 : 3600000 * 3)
    );
    const timeLabel =
      timeframe === '24h'
        ? t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

    let moisture = parseFloat((42 + Math.sin(i * 0.8) * 8 + (Math.random() * 2 - 1)).toFixed(1));
    let temp = parseFloat((29 + Math.cos(i * 0.8) * 5 + (Math.random() * 1.5 - 0.75)).toFixed(1));

    if (i === 0 && latestForDev) {
      if (latestForDev.moisture !== undefined) moisture = latestForDev.moisture;
      if (latestForDev.temp !== undefined) temp = latestForDev.temp;
    }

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
      battery: latestForDev?.battery ?? 85,
    });
  }

  return NextResponse.json({
    success: true,
    device_code,
    timeframe,
    data: points,
    latest: latestForDev || null,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const normalized = parseTelemetryPayload(body);

    // Broadcast through SSE bridge & auto-save to MySQL
    broadcastLocalEvent('sensor_data', normalized);

    return NextResponse.json({
      status: 'success',
      code: 200,
      message: 'Data sensor telemetry berhasil diproses dan disimpan ke MySQL',
      data: normalized,
    });
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', code: 500, message: error.message || 'Gagal memproses telemetri' },
      { status: 500 }
    );
  }
}
