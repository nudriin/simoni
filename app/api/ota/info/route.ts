import { NextResponse } from 'next/server';
import { getFirmwareList } from '@/lib/storage/firmwareStorage';
import { getLocalNetworkIps } from '@/lib/network/ipDetector';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const { primaryIp, serverPort, allIps } = getLocalNetworkIps();
    const history = getFirmwareList();

    return NextResponse.json({
      success: true,
      device_info: {
        device_code: 'DV-001',
        firmware_version: '1.0.1',
        ip: '192.168.1.5',
        free_heap: 240112,
        status: 'normal',
      },
      latest_ota_status: {
        status: 'IDLE',
        progress: 0,
        message: 'OTA Engine standby & siap menerima binary',
        version: '1.0.1',
        timestamp: new Date().toISOString(),
      },
      history,
      server_ip: primaryIp,
      server_port: serverPort,
      all_ips: allIps,
    });
  } catch (error: any) {
    console.error('[OTA Info Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Gagal mengambil informasi OTA' },
      { status: 500 }
    );
  }
}
