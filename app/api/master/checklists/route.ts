import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const items = await prisma.fieldChecklistItem.findMany({
      orderBy: [{ category: 'asc' }, { id: 'asc' }],
    });

    const formatted = items.map((i) => ({
      id: i.id,
      code: i.code,
      name: i.name,
      category: i.category,
      description: i.description,
      icon: i.icon,
      is_required: i.isRequired,
      is_active: i.isActive,
    }));

    return NextResponse.json({
      success: true,
      checklists: formatted,
    });
  } catch (error: any) {
    console.error('[API Master Checklists GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data checklist lapangan' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      code,
      name,
      category = 'Hardware & Sensor',
      description,
      icon = 'fa-square-check',
      is_required = false,
      is_active = true,
    } = body;

    if (!code || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'Kode dan Nama Checklist wajib diisi' },
        { status: 400 }
      );
    }

    const item = await prisma.fieldChecklistItem.create({
      data: {
        code: code.toUpperCase().trim(),
        name: name.trim(),
        category: category.trim(),
        description: description ? description.trim() : null,
        icon: icon || 'fa-square-check',
        isRequired: Boolean(is_required),
        isActive: is_active !== undefined ? Boolean(is_active) : true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Checklist ${item.name} berhasil ditambahkan`,
      checklist: item,
    });
  } catch (error: any) {
    console.error('[API Master Checklists POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan checklist lapangan' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, code, name, category, description, icon, is_required, is_active } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'ID dan Nama Checklist wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.fieldChecklistItem.update({
      where: { id: Number(id) },
      data: {
        ...(code && { code: code.toUpperCase().trim() }),
        ...(name && { name: name.trim() }),
        ...(category && { category: category.trim() }),
        ...(description !== undefined && { description: description ? description.trim() : null }),
        ...(icon && { icon }),
        ...(is_required !== undefined && { isRequired: Boolean(is_required) }),
        ...(is_active !== undefined && { isActive: Boolean(is_active) }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Checklist ${updated.name} berhasil diperbarui`,
      checklist: updated,
    });
  } catch (error: any) {
    console.error('[API Master Checklists PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui checklist lapangan' },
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
        { success: false, message: 'ID Checklist wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.fieldChecklistItem.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Item checklist kunjungan lapangan berhasil dihapus',
    });
  } catch (error: any) {
    console.error('[API Master Checklists DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus checklist lapangan' },
      { status: 500 }
    );
  }
}
