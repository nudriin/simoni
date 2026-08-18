import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { saveFirmwarePackage } from '@/lib/storage/firmwareStorage';
import { broadcastLocalEvent } from '@/lib/mqtt/mqttClient';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('firmware') as File | null;
    const version = (formData.get('version') as string) || '1.0.1';
    const description = (formData.get('description') as string) || 'Pembaruan firmware berkala';
    const serverIp = (formData.get('server_ip') as string) || '127.0.0.1';

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Tidak ada berkas firmware (.bin) yang diunggah' },
        { status: 400 }
      );
    }

    if (!file.name.endsWith('.bin')) {
      return NextResponse.json(
        { success: false, message: 'Format berkas tidak valid. Harap unggah berkas .bin kompilasi ESP32' },
        { status: 400 }
      );
    }

    const timestamp = Date.now();
    const sanitizedOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filename = `${timestamp}_${sanitizedOriginalName}`;
    const firmwareDir = path.join(process.cwd(), 'public', 'firmware');

    if (!fs.existsSync(firmwareDir)) {
      fs.mkdirSync(firmwareDir, { recursive: true });
    }

    const filePath = path.join(firmwareDir, filename);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    fs.writeFileSync(filePath, buffer);

    const downloadUrl = `/firmware/${filename}`;
    const newPkg = saveFirmwarePackage({
      filename,
      originalname: file.name,
      version,
      description,
      size: file.size,
      download_url: downloadUrl,
      uploaded_at: new Date().toISOString(),
    });

    broadcastLocalEvent('ota_upload_success', {
      filename,
      version,
      size: file.size,
    });

    return NextResponse.json({
      success: true,
      message: 'Berkas firmware berhasil diunggah ke server',
      firmware: newPkg,
    });
  } catch (error: any) {
    console.error('[OTA Upload Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Terjadi kesalahan saat mengunggah berkas firmware' },
      { status: 500 }
    );
  }
}
