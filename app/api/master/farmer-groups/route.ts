import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const farmerGroups = await prisma.farmerGroup.findMany({
      include: {
        regency: true,
        devices: {
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const formatted = farmerGroups.map((fg) => ({
      id: fg.id,
      name: fg.name,
      leader_name: fg.leaderName,
      phone: fg.phone,
      kabupaten: fg.kabupaten,
      kecamatan: fg.kecamatan,
      total_members: fg.totalMembers,
      device_count: fg.devices.length,
    }));

    return NextResponse.json({
      success: true,
      farmer_groups: formatted,
    });
  } catch (error: any) {
    console.error('[API Master FarmerGroups GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data kelompok tani' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, leader_name, phone, kabupaten, kecamatan, total_members = 15 } = body;

    if (!name || !leader_name || !kabupaten) {
      return NextResponse.json(
        { success: false, message: 'Nama Poktan, Nama Ketua, dan Kabupaten wajib diisi' },
        { status: 400 }
      );
    }

    const reg = await prisma.regency.findFirst({
      where: {
        OR: [{ name: { contains: kabupaten } }, { code: kabupaten }],
      },
    });

    const created = await prisma.farmerGroup.create({
      data: {
        name: name.trim(),
        leaderName: leader_name.trim(),
        phone: phone ? phone.trim() : null,
        kabupaten: reg ? reg.name : kabupaten,
        kecamatan: kecamatan ? kecamatan.trim() : null,
        totalMembers: parseInt(total_members, 10) || 15,
        regencyId: reg?.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Kelompok Tani ${created.name} berhasil ditambahkan`,
      farmer_group: created,
    });
  } catch (error: any) {
    console.error('[API Master FarmerGroups POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan kelompok tani' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, leader_name, phone, kabupaten, kecamatan, total_members } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'ID kelompok tani wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.farmerGroup.update({
      where: { id: Number(id) },
      data: {
        ...(name && { name: name.trim() }),
        ...(leader_name && { leaderName: leader_name.trim() }),
        ...(phone !== undefined && { phone: phone ? phone.trim() : null }),
        ...(kabupaten && { kabupaten }),
        ...(kecamatan !== undefined && { kecamatan }),
        ...(total_members !== undefined && { totalMembers: parseInt(total_members, 10) }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Data ${updated.name} berhasil diperbarui`,
      farmer_group: updated,
    });
  } catch (error: any) {
    console.error('[API Master FarmerGroups PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui kelompok tani' },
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
        { success: false, message: 'ID kelompok tani wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.farmerGroup.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Kelompok tani berhasil dihapus dari database',
    });
  } catch (error: any) {
    console.error('[API Master FarmerGroups DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus kelompok tani' },
      { status: 500 }
    );
  }
}
