import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const categories = await prisma.commodityCategory.findMany({
      include: {
        commodities: {
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const formatted = categories.map((cat) => ({
      id: cat.id,
      code: cat.code,
      name: cat.name,
      description: cat.description,
      icon: cat.icon,
      commodity_count: cat.commodities.length,
    }));

    return NextResponse.json({
      success: true,
      categories: formatted,
    });
  } catch (error: any) {
    console.error('[API Master Commodity Categories GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data kategori komoditas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, description, icon = 'fa-seedling' } = body;

    if (!code || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'Kode dan Nama Kategori wajib diisi' },
        { status: 400 }
      );
    }

    const category = await prisma.commodityCategory.create({
      data: {
        code: code.toUpperCase().trim(),
        name: name.trim(),
        description: description ? description.trim() : null,
        icon: icon || 'fa-seedling',
      },
    });

    return NextResponse.json({
      success: true,
      message: `Kategori ${category.name} berhasil ditambahkan`,
      category,
    });
  } catch (error: any) {
    console.error('[API Master Commodity Categories POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan kategori komoditas' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, code, name, description, icon } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'ID dan Nama Kategori wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.commodityCategory.update({
      where: { id: Number(id) },
      data: {
        ...(code && { code: code.toUpperCase().trim() }),
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description ? description.trim() : null }),
        ...(icon && { icon }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Kategori ${updated.name} berhasil diperbarui`,
      category: updated,
    });
  } catch (error: any) {
    console.error('[API Master Commodity Categories PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui kategori komoditas' },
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
        { success: false, message: 'ID Kategori wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.commodityCategory.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Kategori komoditas berhasil dihapus',
    });
  } catch (error: any) {
    console.error('[API Master Commodity Categories DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus kategori komoditas' },
      { status: 500 }
    );
  }
}
