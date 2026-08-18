import { NextRequest, NextResponse } from 'next/server';
import { broadcastLocalEvent } from '@/lib/mqtt/mqttClient';
import { parseTelemetryPayload } from '@/lib/mqtt/telemetryParser';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json();
    const normalized = parseTelemetryPayload(rawBody);

    broadcastLocalEvent('sensor_data', normalized);

    return NextResponse.json({
      status: 'success',
      code: 200,
      message: 'Data telemetry berhasil disimpan dan disiarkan ke dashboard',
      device_code: normalized.device_code,
      soil_moisture: normalized.moisture,
      temperature: normalized.temp,
      battery_voltage: normalized.battery_v,
      battery_level: normalized.battery,
    });
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', code: 500, message: error.message || 'Gagal memproses data' },
      { status: 500 }
    );
  }
}
