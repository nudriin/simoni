import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const logs = await prisma.fieldActionReport.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        alert: true,
        device: true,
      },
    });

    const formatted = logs.map((log) => ({
      id: log.id,
      alert_id: log.alertId ?? undefined,
      device_code: log.deviceCode,
      officer_name: log.officerName,
      checklist: {
        irigasi: log.irigasi,
        sensor_clean: log.sensorClean,
        pupuk: log.pemupukan,
        battery_check: log.batteryCheck,
      },
      notes: log.notes,
      photo_url: log.photoUrl,
      status: log.status,
      created_at: log.createdAt.toLocaleString('id-ID'),
    }));

    return NextResponse.json({
      success: true,
      logs: formatted,
    });
  } catch (error: any) {
    console.error('[API FieldAction GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil data laporan lapangan' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { alert_id, device_code, officer_name, checklist, notes, photo_url, status } = body;

    let deviceId: number | undefined = undefined;
    if (device_code) {
      const dev = await prisma.device.findUnique({ where: { deviceCode: device_code } });
      if (dev) deviceId = dev.id;
    }

    const report = await prisma.fieldActionReport.create({
      data: {
        alertId: alert_id ? Number(alert_id) : undefined,
        deviceId,
        deviceCode: device_code || 'DV-001',
        officerName: officer_name || 'Budi Santoso, S.TP (PPL Kab. Kapuas)',
        irigasi: !!checklist?.irigasi,
        sensorClean: !!checklist?.sensor_clean,
        pemupukan: !!checklist?.pupuk,
        batteryCheck: !!checklist?.battery_check,
        notes: notes || '',
        photoUrl: photo_url,
        status: status === 'acknowledged' ? 'acknowledged' : 'resolved',
      },
    });

    // If an alert is attached, update its status
    if (alert_id) {
      await prisma.alertIncident.update({
        where: { id: Number(alert_id) },
        data: {
          status: status === 'acknowledged' ? 'acknowledged' : 'resolved',
          resolutionNotes: notes,
          ...(status === 'resolved' ? { resolvedAt: new Date() } : {}),
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Laporan tindak lanjut lapangan berhasil disimpan ke database MySQL',
      report,
    });
  } catch (error: any) {
    console.error('[API FieldAction POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal menyimpan laporan' },
      { status: 500 }
    );
  }
}
