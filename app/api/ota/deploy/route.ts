import { NextRequest, NextResponse } from 'next/server';
import { publishOtaCommand } from '@/lib/mqtt/mqttClient';
import { getLocalNetworkIps } from '@/lib/network/ipDetector';
import prisma from '@/lib/db/prisma';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filename, version = '1.0.1', device_code = 'DV-001' } = body;

    if (!filename) {
      return NextResponse.json(
        { success: false, message: 'Parameter nama berkas binary (filename) wajib diisi' },
        { status: 400 }
      );
    }

    let rawHost = (body.server_host || '').trim();
    let downloadUrl = '';

    if (rawHost.startsWith('http://') || rawHost.startsWith('https://')) {
      const cleanUrl = rawHost.replace(/\/+$/, '');
      downloadUrl = `${cleanUrl}/firmware/${filename}`;
    } else if (rawHost.length > 0) {
      downloadUrl = `http://${rawHost.replace(/\/+$/, '')}/firmware/${filename}`;
    } else {
      const { primaryIp, serverPort } = getLocalNetworkIps();
      downloadUrl = `http://${primaryIp}:${serverPort}/firmware/${filename}`;
    }

    const timestamp = Date.now();

    const otaPayload = {
      action: 'ota_update' as const,
      url: downloadUrl,
      version: version,
      device_code: device_code,
      timestamp: timestamp,
    };

    const result = await publishOtaCommand(otaPayload);

    // Save deployment log in MySQL
    try {
      const pkg = await prisma.firmwarePackage.findUnique({ where: { filename } });
      const dev = await prisma.device.findUnique({ where: { deviceCode: device_code } });

      await prisma.otaDeploymentLog.create({
        data: {
          firmwareId: pkg?.id,
          deviceId: dev?.id,
          deviceCode: device_code,
          targetVersion: version,
          status: result.success ? 'COMMAND_SENT' : 'FAILED',
          progress: 0,
          statusMessage: result.message,
        },
      });
    } catch (dbErr) {
      console.warn('[DB OTA Deployment Log Error]:', dbErr);
    }

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Perintah pembaruan OTA berhasil dikirim ke topik ${result.target_topic}!`,
        firmware_url: downloadUrl,
        target_topic: result.target_topic,
        payload: otaPayload,
      });
    } else {
      return NextResponse.json(
        { success: false, message: `Gagal mempublikasikan ke MQTT: ${result.message}` },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('[OTA Deploy Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Terjadi kesalahan saat memproses deployment OTA' },
      { status: 500 }
    );
  }
}
