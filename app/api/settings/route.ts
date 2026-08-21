import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { getMqttClient, isMqttConnected, getCurrentBrokerUrl } from '@/lib/mqtt/mqttClient';
import { getLocalNetworkIps } from '@/lib/network/ipDetector';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const settings = await prisma.systemSetting.findMany({
      orderBy: { id: 'asc' },
    });

    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      settingsMap[s.key] = s.value;
    });

    // Detect server network interfaces
    const { allIps } = getLocalNetworkIps();

    return NextResponse.json({
      success: true,
      settings: settingsMap,
      raw_settings: settings,
      mqtt_status: {
        connected: isMqttConnected(),
        current_broker: getCurrentBrokerUrl(),
      },
      network_interfaces: allIps,
    });
  } catch (error: any) {
    console.error('[API Settings GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil pengaturan sistem' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { settings } = body;

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json(
        { success: false, message: 'Data pengaturan tidak valid' },
        { status: 400 }
      );
    }

    // Upsert each setting into database
    for (const [key, value] of Object.entries(settings)) {
      if (value !== undefined && value !== null) {
        await prisma.systemSetting.upsert({
          where: { key },
          update: { value: String(value) },
          create: {
            key,
            value: String(value),
            group: key.startsWith('mqtt_')
              ? 'mqtt'
              : key.startsWith('server_')
              ? 'server'
              : key.startsWith('whatsapp_')
              ? 'notification'
              : 'alert',
            label: key.replace(/_/g, ' ').toUpperCase(),
          },
        });
      }
    }

    // If MQTT broker settings were updated, trigger a reconnect with new settings
    if (settings.mqtt_broker_url || settings.mqtt_host || settings.mqtt_port) {
      let brokerUrl = settings.mqtt_broker_url;
      if (!brokerUrl && settings.mqtt_host) {
        const proto = settings.mqtt_protocol || 'mqtt';
        const port = settings.mqtt_port || '1883';
        brokerUrl = `${proto}://${settings.mqtt_host}:${port}`;
      }

      if (brokerUrl) {
        console.log('[Settings] Reconnecting MQTT Client with new Broker URL:', brokerUrl);
        getMqttClient(brokerUrl, {
          username: settings.mqtt_username || undefined,
          password: settings.mqtt_password || undefined,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Pengaturan sistem & konfigurasi MQTT berhasil diperbarui',
    });
  } catch (error: any) {
    console.error('[API Settings POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menyimpan pengaturan' },
      { status: 500 }
    );
  }
}
