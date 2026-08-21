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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      device_code,
      farm_name,
      owner,
      kabupaten,
      kecamatan,
      crop,
      lat,
      lng,
      program_name,
      firmware_version = '1.0.1',
    } = body;

    if (!device_code || !farm_name) {
      return NextResponse.json(
        { success: false, message: 'Kode Perangkat dan Nama Lahan wajib diisi' },
        { status: 400 }
      );
    }

    const reg = await prisma.regency.findFirst({
      where: {
        OR: [{ name: { contains: kabupaten || '' } }, { code: kabupaten || '' }],
      },
    });

    const dist = kecamatan
      ? await prisma.district.findFirst({
          where: { name: { contains: kecamatan } },
        })
      : null;

    const comm = crop
      ? await prisma.commodity.findFirst({
          where: { name: { contains: crop } },
        })
      : null;

    const prog = program_name
      ? await prisma.strategicProgram.findFirst({
          where: { name: { contains: program_name } },
        })
      : null;

    const newDevice = await prisma.device.create({
      data: {
        deviceCode: device_code.toUpperCase().trim(),
        farmName: farm_name.trim(),
        owner: owner ? owner.trim() : 'Kelompok Tani Binaan',
        kabupaten: reg ? reg.name : kabupaten || 'Kapuas',
        kecamatan: dist ? dist.name : kecamatan || 'Dadahup',
        crop: comm ? comm.name : crop || 'Padi Inpari',
        lat: lat ? parseFloat(lat) : reg?.lat ?? -2.3333,
        lng: lng ? parseFloat(lng) : reg?.lng ?? 114.6167,
        status: 'offline',
        firmwareVersion: firmware_version,
        regencyId: reg?.id,
        districtId: dist?.id,
        commodityId: comm?.id,
        programId: prog?.id,
        lastSeen: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Perangkat ${newDevice.deviceCode} berhasil ditambahkan ke inventaris`,
      device: newDevice,
    });
  } catch (error: any) {
    console.error('[API Devices POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan perangkat' },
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

    const reg = kabupaten
      ? await prisma.regency.findFirst({
          where: { OR: [{ name: { contains: kabupaten } }, { code: kabupaten }] },
        })
      : null;

    const dist = kecamatan
      ? await prisma.district.findFirst({
          where: { name: { contains: kecamatan } },
        })
      : null;

    const comm = crop
      ? await prisma.commodity.findFirst({
          where: { name: { contains: crop } },
        })
      : null;

    const updated = await prisma.device.update({
      where: { deviceCode: device_code },
      data: {
        ...(farm_name && { farmName: farm_name }),
        ...(owner && { owner }),
        ...(kabupaten && { kabupaten: reg ? reg.name : kabupaten }),
        ...(kecamatan && { kecamatan: dist ? dist.name : kecamatan }),
        ...(crop && { crop: comm ? comm.name : crop }),
        ...(lat !== undefined && { lat: parseFloat(lat) }),
        ...(lng !== undefined && { lng: parseFloat(lng) }),
        ...(reg && { regencyId: reg.id }),
        ...(dist && { districtId: dist.id }),
        ...(comm && { commodityId: comm.id }),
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

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const device_code = searchParams.get('device_code');

    if (!device_code) {
      return NextResponse.json(
        { success: false, message: 'Kode perangkat wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.device.delete({
      where: { deviceCode: device_code },
    });

    return NextResponse.json({
      success: true,
      message: `Perangkat ${device_code} berhasil dihapus dari inventaris`,
    });
  } catch (error: any) {
    console.error('[API Devices DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus perangkat' },
      { status: 500 }
    );
  }
}
