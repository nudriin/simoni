import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_ALERTS } from '@/lib/constants/mockData';
import { AlertItem } from '@/types';

// In-memory alert store for server session
let alertsStore: AlertItem[] = [...INITIAL_ALERTS];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  let filtered = alertsStore;
  if (status && status !== 'all') {
    filtered = alertsStore.filter((a) => a.status === status);
  }

  return NextResponse.json({
    success: true,
    alerts: filtered,
    total: alertsStore.length,
    new_count: alertsStore.filter((a) => a.status === 'new').length,
    active_count: alertsStore.filter((a) => a.status !== 'resolved').length,
  });
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, resolution_notes, assigned_to } = body;

    const alertIndex = alertsStore.findIndex((a) => a.id === id);
    if (alertIndex === -1) {
      return NextResponse.json({ success: false, message: 'Tiket alert tidak ditemukan' }, { status: 404 });
    }

    alertsStore[alertIndex] = {
      ...alertsStore[alertIndex],
      ...(status && { status }),
      ...(resolution_notes && { resolution_notes }),
      ...(assigned_to && { assigned_to }),
    };

    return NextResponse.json({
      success: true,
      message: 'Status tiket insiden berhasil diperbarui',
      alert: alertsStore[alertIndex],
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal memperbarui tiket' },
      { status: 500 }
    );
  }
}
