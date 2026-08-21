import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const programs = await prisma.strategicProgram.findMany({
      include: {
        devices: true,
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
