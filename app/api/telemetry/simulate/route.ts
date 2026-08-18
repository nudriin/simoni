import { NextRequest, NextResponse } from 'next/server';
import { broadcastLocalEvent } from '@/lib/mqtt/mqttClient';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      device_code = 'DV-001',
      soil_moisture = 45.0,
      temperature = 29.1,
      nutrient_value = 1.8,
      battery_level = 85,
      battery_voltage = 7.95,
      raw_value = 2048,
      air_temperature = 31.2,
      air_humidity = 60.5,
      distance_cm = 14,
    } = body;

    const m = parseFloat(soil_moisture);
    const t = parseFloat(temperature);
    const b = parseInt(battery_level, 10);
    const v = parseFloat(battery_voltage);

    const sensorData = {
      device_code,
      soil_moisture: m,
      temperature: t,
      nutrient_value: parseFloat(nutrient_value),
      battery_level: b,
      battery_voltage: v,
      raw_value: parseInt(raw_value, 10),
      air_temperature: parseFloat(air_temperature),
      air_humidity: parseFloat(air_humidity),
      distance_cm: parseInt(distance_cm, 10),
      timestamp: new Date().toISOString(),
    };

    // Check if alert generated
    let alertGenerated = false;
    let alertData = null;

    if (m < 35.0 || t > 35.0 || b < 20) {
      alertGenerated = true;
      const type =
        m < 35.0
          ? 'Peringatan Kekeringan Lahan'
          : t > 35.0
          ? 'Peringatan Suhu Lahan Ekstrem'
          : 'Peringatan Daya Baterai Kritis';

      alertData = {
        id: Date.now(),
        device_code,
        farm_name: 'Lahan Pertanian Kalteng',
        kabupaten: 'Kapuas',
        type,
        severity: m < 30.0 || t > 37.0 ? 'critical' : 'warning',
        status: 'new',
        message: `Telemetry simulasi: Kelembaban ${m}%, Suhu ${t}°C, Baterai ${b}%. Melampaui ambang batas aman!`,
        triggered_at: new Date().toLocaleTimeString('id-ID') + ' WIB',
        assigned_to: 'Petugas PPL Wilayah',
      };

      broadcastLocalEvent('alert_new', alertData);
    }

    broadcastLocalEvent('sensor_data', sensorData);

    return NextResponse.json({
      status: 'success',
      code: 200,
      message: 'Simulasi Ingest API berhasil disalurkan ke dashboard!',
      alert_generated: alertGenerated,
      alert: alertData,
      payload: sensorData,
    });
  } catch (error: any) {
    return NextResponse.json(
      { status: 'error', code: 500, message: error.message || 'Gagal memproses simulasi' },
      { status: 500 }
    );
  }
}
