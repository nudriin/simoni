import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { getDevicesWithLatestReadings } from '@/lib/db/telemetryService';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const devices = await getDevicesWithLatestReadings();
    return NextResponse.json({
      success: true,
      devices,
      total: devices.length,
    });
  } catch (error: any) {
    console.error('[API Devices GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data perangkat' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { device_code, farm_name, owner, kabupaten, kecamatan, crop, lat, lng } = body;

    if (!device_code) {
      return NextResponse.json(
        { success: false, message: 'device_code wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.device.update({
      where: { deviceCode: device_code },
      data: {
        ...(farm_name && { farmName: farm_name }),
        ...(owner && { owner }),
        ...(kabupaten && { kabupaten }),
        ...(kecamatan && { kecamatan }),
        ...(crop && { crop }),
        ...(lat !== undefined && { lat }),
        ...(lng !== undefined && { lng }),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Metadata perangkat berhasil diperbarui di database MySQL',
      device: updated,
    });
  } catch (error: any) {
    console.error('[API Devices PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui metadata perangkat' },
      { status: 500 }
    );
  }
}
