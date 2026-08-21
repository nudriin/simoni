import { NextRequest, NextResponse } from 'next/server';
import { deleteFirmwarePackageAsync, getFirmwareListAsync } from '@/lib/storage/firmwareStorage';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filename } = body;

    if (!filename) {
      return NextResponse.json(
        { success: false, message: 'Parameter filename wajib diisi' },
        { status: 400 }
      );
    }

    const deleted = await deleteFirmwarePackageAsync(filename);
    const updatedHistory = await getFirmwareListAsync();

    if (deleted) {
      return NextResponse.json({
        success: true,
        message: `Berkas firmware ${filename} berhasil dihapus dari server dan database MySQL`,
        history: updatedHistory,
      });
    } else {
      return NextResponse.json(
        { success: false, message: 'Gagal menghapus berkas dari server' },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('[OTA Delete Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Terjadi kesalahan saat menghapus berkas firmware' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  return POST(request);
}
