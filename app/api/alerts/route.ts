import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const whereClause: any = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const alerts = await prisma.alertIncident.findMany({
      where: whereClause,
      orderBy: { triggeredAt: 'desc' },
      include: {
        device: true,
      },
    });

    const total = await prisma.alertIncident.count();
    const newCount = await prisma.alertIncident.count({ where: { status: 'new' } });
    const activeCount = await prisma.alertIncident.count({ where: { status: { not: 'resolved' } } });

    const formattedAlerts = alerts.map((a) => ({
      id: a.id,
      device_code: a.deviceCode,
      farm_name: a.farmName,
      kabupaten: a.kabupaten,
      type: a.type,
      severity: a.severity,
      status: a.status,
      message: a.message,
      triggered_at: a.triggeredAt.toLocaleString('id-ID'),
      assigned_to: a.assignedTo || 'Petugas PPL Lapangan',
      resolution_notes: a.resolutionNotes,
    }));

    return NextResponse.json({
      success: true,
      alerts: formattedAlerts,
      total,
      new_count: newCount,
      active_count: activeCount,
    });
  } catch (error: any) {
    console.error('[API Alerts GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data alarm' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, resolution_notes, assigned_to } = body;

    const updated = await prisma.alertIncident.update({
      where: { id: Number(id) },
      data: {
        ...(status && { status }),
        ...(resolution_notes && { resolution_notes }),
        ...(assigned_to && { assigned_to }),
        ...(status === 'resolved' ? { resolvedAt: new Date() } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Status tiket insiden berhasil diperbarui di MySQL',
      alert: {
        id: updated.id,
        device_code: updated.deviceCode,
        farm_name: updated.farmName,
        kabupaten: updated.kabupaten,
        type: updated.type,
        severity: updated.severity,
        status: updated.status,
        message: updated.message,
        triggered_at: updated.triggeredAt.toLocaleString('id-ID'),
        assigned_to: updated.assignedTo,
        resolution_notes: updated.resolutionNotes,
      },
    });
  } catch (error: any) {
    console.error('[API Alerts PATCH Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui tiket' },
      { status: 500 }
    );
  }
}
