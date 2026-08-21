import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const programs = await prisma.strategicProgram.findMany({
      include: {
        devices: {
          select: { id: true },
        },
      },
      orderBy: { id: 'asc' },
    });

    const formatted = programs.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      desc: p.description || '',
      target_ha: p.targetHa || '0 Ha',
      active_devices: p.devices.length,
      budget_allocated: p.budgetAllocated,
      progress_pct: p.progressPct ?? 0,
    }));

    return NextResponse.json({
      success: true,
      programs: formatted,
    });
  } catch (error: any) {
    console.error('[API Programs GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data program' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, description, desc, target_ha, budget_allocated, progress_pct } = body;

    if (!code || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'Kode dan Nama Program wajib diisi' },
        { status: 400 }
      );
    }

    const program = await prisma.strategicProgram.create({
      data: {
        code: code.toUpperCase().trim(),
        name: name.trim(),
        description: (description || desc || '').trim() || null,
        targetHa: target_ha ? String(target_ha).trim() : null,
        budgetAllocated: budget_allocated ? String(budget_allocated).trim() : null,
        progressPct: progress_pct !== undefined ? parseFloat(progress_pct) : 0,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Program ${program.name} berhasil ditambahkan`,
      program,
    });
  } catch (error: any) {
    console.error('[API Programs POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menambahkan data program' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, code, name, description, desc, target_ha, budget_allocated, progress_pct } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, message: 'ID dan Nama Program wajib diisi' },
        { status: 400 }
      );
    }

    const updated = await prisma.strategicProgram.update({
      where: { id: Number(id) },
      data: {
        ...(code && { code: code.toUpperCase().trim() }),
        ...(name && { name: name.trim() }),
        ...((description !== undefined || desc !== undefined) && {
          description: (description || desc || '').trim() || null,
        }),
        ...(target_ha !== undefined && { targetHa: String(target_ha).trim() || null }),
        ...(budget_allocated !== undefined && { budgetAllocated: String(budget_allocated).trim() || null }),
        ...(progress_pct !== undefined && { progressPct: parseFloat(progress_pct) }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Data program ${updated.name} berhasil diperbarui`,
      program: updated,
    });
  } catch (error: any) {
    console.error('[API Programs PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui data program' },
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
        { success: false, message: 'ID Program wajib disertakan' },
        { status: 400 }
      );
    }

    await prisma.strategicProgram.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Program berhasil dihapus dari sistem',
    });
  } catch (error: any) {
    console.error('[API Programs DELETE Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menghapus data program' },
      { status: 500 }
    );
  }
}
