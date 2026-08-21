import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { regency_id, name } = body;

    if (!regency_id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'ID Wilayah (Kabupaten) dan Nama Kecamatan wajib diisi' },
        { status: 400 }
      );
    }

    const regency = await prisma.regency.findUnique({
      where: { id: Number(regency_id) },
    });

    if (!regency) {
      return NextResponse.json(
        { success: false, message: 'Kabupaten/Kota tidak ditemukan' },
        { status: 404 }
      );
    }

    const code = `${regency.code}-${name.toUpperCase().trim().replace(/\s+/g, '')}`;

    const district = await prisma.district.create({
      data: {
        regencyId: regency.id,
        name: name.trim(),
        code,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Kecamatan ${district.name} berhasil ditambahkan`,
      district: {
        id: district.id,
        regency_id: district.regencyId,
        name: district.name,
        code: district.code,
      },
    });
  } catch (error: any) {
    console.error('[API Master Districts POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan kecamatan' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'ID Kecamatan dan Nama Baru wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.district.update({
      where: { id: Number(id) },
      data: {
        name: name.trim(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Nama kecamatan berhasil diperbarui menjadi ${updated.name}`,
      district: {
        id: updated.id,
        regency_id: updated.regencyId,
        name: updated.name,
        code: updated.code,
      },
    });
  } catch (error: any) {
    console.error('[API Master Districts PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengubah kecamatan' },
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
        { success: false, message: 'ID Kecamatan wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.district.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Kecamatan berhasil dihapus',
    });
  } catch (error: any) {
    console.error('[API Master Districts DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus kecamatan' },
      { status: 500 }
    );
  }
}
