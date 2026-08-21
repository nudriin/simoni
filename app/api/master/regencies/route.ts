import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const regencies = await prisma.regency.findMany({
      include: {
        districts: {
          orderBy: { name: 'asc' },
        },
        devices: {
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const formatted = regencies.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      type: r.type,
      lat: r.lat,
      lng: r.lng,
      total_area_ha: r.totalAreaHa,
      districts: r.districts.map((d) => ({
        id: d.id,
        regency_id: d.regencyId,
        name: d.name,
        code: d.code,
      })),
      device_count: r.devices.length,
    }));

    return NextResponse.json({
      success: true,
      regencies: formatted,
    });
  } catch (error: any) {
    console.error('[API Master Regencies GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data wilayah' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, type = 'Kabupaten', lat, lng, total_area_ha, new_district } = body;

    if (!code || !name) {
      return NextResponse.json(
        { success: false, message: 'Kode dan Nama Kabupaten/Kota wajib diisi' },
        { status: 400 }
      );
    }

    const regency = await prisma.regency.create({
      data: {
        code: code.toUpperCase().trim(),
        name: name.trim(),
        type,
        lat: lat ? parseFloat(lat) : -2.3333,
        lng: lng ? parseFloat(lng) : 114.6167,
        totalAreaHa: total_area_ha,
      },
    });

    if (new_district && typeof new_district === 'string') {
      await prisma.district.create({
        data: {
          regencyId: regency.id,
          name: new_district.trim(),
          code: `${regency.code}-${new_district.toUpperCase().replace(/\s+/g, '')}`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Wilayah ${regency.name} berhasil ditambahkan`,
      regency,
    });
  } catch (error: any) {
    console.error('[API Master Regencies POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan wilayah' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, code, name, type, lat, lng, total_area_ha, new_district } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID wilayah wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.regency.update({
      where: { id: Number(id) },
      data: {
        ...(code && { code: code.toUpperCase().trim() }),
        ...(name && { name: name.trim() }),
        ...(type && { type }),
        ...(lat !== undefined && { lat: parseFloat(lat) }),
        ...(lng !== undefined && { lng: parseFloat(lng) }),
        ...(total_area_ha !== undefined && { totalAreaHa: total_area_ha }),
      },
    });

    if (new_district && typeof new_district === 'string') {
      await prisma.district.create({
        data: {
          regencyId: updated.id,
          name: new_district.trim(),
          code: `${updated.code}-${new_district.toUpperCase().replace(/\s+/g, '')}`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: `Data ${updated.name} berhasil diperbarui`,
      regency: updated,
    });
  } catch (error: any) {
    console.error('[API Master Regencies PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui wilayah' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID wilayah wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.regency.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Wilayah berhasil dihapus dari database',
    });
  } catch (error: any) {
    console.error('[API Master Regencies DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus wilayah' },
      { status: 500 }
    );
  }
}
