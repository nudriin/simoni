import { NextRequest, NextResponse } from 'next/server';
import mqtt from 'mqtt';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { broker_url, username, password } = body;

    if (!broker_url) {
      return NextResponse.json(
        { success: false, message: 'URL MQTT Broker wajib diisi' },
        { status: 400 }
      );
    }

    const testClientId = `simoni_test_${Math.random().toString(16).substring(2, 8)}`;

    const testPromise = new Promise<{ connected: boolean; latencyMs: number; error?: string }>((resolve) => {
      const startTime = Date.now();
      const testClient = mqtt.connect(broker_url, {
        clientId: testClientId,
        clean: true,
        connectTimeout: 7000,
        username: username || undefined,
        password: password || undefined,
      });

      const timer = setTimeout(() => {
        try {
          testClient.end(true);
        } catch {}
        resolve({ connected: false, latencyMs: Date.now() - startTime, error: 'Connection timeout (7s)' });
      }, 7000);

      testClient.on('connect', () => {
        clearTimeout(timer);
        const latency = Date.now() - startTime;
        try {
          testClient.end(true);
        } catch {}
        resolve({ connected: true, latencyMs: latency });
      });

      testClient.on('error', (err) => {
        clearTimeout(timer);
        try {
          testClient.end(true);
        } catch {}
        resolve({ connected: false, latencyMs: Date.now() - startTime, error: err.message });
      });
    });

    const result = await testPromise;

    if (result.connected) {
      return NextResponse.json({
        success: true,
        message: `Koneksi ke MQTT Broker (${broker_url}) BERHASIL! (Respon: ${result.latencyMs} ms)`,
        latency_ms: result.latencyMs,
      });
    } else {
      return NextResponse.json({
        success: false,
        message: `Gagal terhubung ke MQTT Broker: ${result.error || 'Connection refused'}`,
        latency_ms: result.latencyMs,
      });
    }
  } catch (error: any) {
    console.error('[API MQTT Test Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Error saat menguji broker MQTT' },
      { status: 500 }
    );
  }
}
