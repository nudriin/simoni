import prisma from './prisma';
import { NormalizedTelemetry } from '@/lib/mqtt/telemetryParser';

export async function recordTelemetry(t: NormalizedTelemetry) {
  try {
    const devCode = t.device_code || 'DV-001';

    // 1. Calculate device health status
    let status: 'normal' | 'warning' | 'critical' | 'offline' = 'normal';
    const moisture = t.moisture;
    const temp = t.temp;
    const battery = t.battery;

    if (moisture !== undefined && temp !== undefined && battery !== undefined) {
      if (moisture < 35.0 || temp > 35.0 || battery < 20) {
        status = 'critical';
      } else if (moisture < 40.0 || temp > 33.0 || battery < 35) {
        status = 'warning';
      }
    }

    // 2. Upsert Device in MySQL
    const device = await prisma.device.upsert({
      where: { deviceCode: devCode },
      update: {
        status,
        lastSeen: new Date(),
        ...(t.firmware_version && { firmwareVersion: t.firmware_version }),
        ...(t.ip && { ipAddress: t.ip }),
        ...(t.free_heap && { freeHeap: t.free_heap }),
      },
      create: {
        deviceCode: devCode,
        farmName: `Stasiun IoT ${devCode}`,
        owner: 'Kelompok Tani Harapan Maju',
        kabupaten: 'Kapuas',
        kecamatan: 'Dadahup',
        crop: 'Padi Inpari',
        lat: -2.3333,
        lng: 114.6167,
        status,
        firmwareVersion: t.firmware_version || '1.0.1',
        ipAddress: t.ip,
        freeHeap: t.free_heap,
        lastSeen: new Date(),
      },
    });

    // 3. Insert Telemetry Log if sensor readings exist
    if (t.moisture !== undefined || t.temp !== undefined || t.battery !== undefined) {
      await prisma.telemetryLog.create({
        data: {
          deviceId: device.id,
          deviceCode: devCode,
          soilMoisture: t.moisture,
          soilTemp: t.temp,
          airTemp: t.air_temp,
          airHumidity: t.air_humidity,
          nutrientEc: t.nutrient ?? 1.8,
          batteryPct: t.battery !== undefined ? parseFloat(t.battery.toString()) : undefined,
          batteryVoltage: t.battery_v !== undefined ? parseFloat(t.battery_v.toString()) : undefined,
          signalDbm: t.signal,
          rawAdc: t.raw_adc,
          distanceCm: t.distance_cm,
          recordedAt: new Date(),
        },
      });
    }

    // 4. Reactive Alert Management in MySQL
    if (moisture !== undefined) {
      const moistureAlertType = 'Peringatan Kelembaban Rendah';
      if (moisture < 35.0) {
        const existing = await prisma.alertIncident.findFirst({
          where: {
            deviceCode: devCode,
            type: moistureAlertType,
            status: { not: 'resolved' },
          },
        });

        if (!existing) {
          await prisma.alertIncident.create({
            data: {
              deviceId: device.id,
              deviceCode: devCode,
              farmName: device.farmName,
              kabupaten: device.kabupaten,
              type: moistureAlertType,
              severity: moisture < 30 ? 'critical' : 'warning',
              status: 'new',
              message: `Telemetry live mendeteksi: Kelembaban ${moisture}% (Batas Aman: >= 35.0%). Membutuhkan irigasi!`,
              assignedTo: 'Petugas PPL Lapangan',
            },
          });
        }
      } else {
        // Auto-resolve moisture alert
        await prisma.alertIncident.updateMany({
          where: {
            deviceCode: devCode,
            type: moistureAlertType,
            status: { not: 'resolved' },
          },
          data: {
            status: 'resolved',
            resolvedAt: new Date(),
            resolutionNotes: 'Auto-resolved: Kelembaban kembali normal di atas ambang batas.',
          },
        });
      }
    }

    if (temp !== undefined) {
      const tempAlertType = 'Peringatan Suhu Lahan Ekstrem';
      if (temp > 35.0) {
        const existing = await prisma.alertIncident.findFirst({
          where: {
            deviceCode: devCode,
            type: tempAlertType,
            status: { not: 'resolved' },
          },
        });

        if (!existing) {
          await prisma.alertIncident.create({
            data: {
              deviceId: device.id,
              deviceCode: devCode,
              farmName: device.farmName,
              kabupaten: device.kabupaten,
              type: tempAlertType,
              severity: temp > 36 ? 'critical' : 'warning',
              status: 'new',
              message: `Telemetry live mendeteksi: Suhu tanah ${temp}°C (Batas Maksimal: <= 35.0°C). Suhu panas ekstrem!`,
              assignedTo: 'Petugas PPL Lapangan',
            },
          });
        }
      } else {
        // Auto-resolve temp alert
        await prisma.alertIncident.updateMany({
          where: {
            deviceCode: devCode,
            type: tempAlertType,
            status: { not: 'resolved' },
          },
          data: {
            status: 'resolved',
            resolvedAt: new Date(),
            resolutionNotes: 'Auto-resolved: Suhu lahan kembali normal.',
          },
        });
      }
    }

    if (battery !== undefined) {
      const batteryAlertType = 'Peringatan Daya Baterai Kritis';
      if (battery < 20) {
        const existing = await prisma.alertIncident.findFirst({
          where: {
            deviceCode: devCode,
            type: batteryAlertType,
            status: { not: 'resolved' },
          },
        });

        if (!existing) {
          await prisma.alertIncident.create({
            data: {
              deviceId: device.id,
              deviceCode: devCode,
              farmName: device.farmName,
              kabupaten: device.kabupaten,
              type: batteryAlertType,
              severity: 'critical',
              status: 'new',
              message: `Tegangan baterai 2S turun ke ${t.battery_v}V (${battery}%). Baterai di bawah ambang aman 20%!`,
              assignedTo: 'Teknisi IoT Dinas',
            },
          });
        }
      } else {
        // Auto-resolve battery alert
        await prisma.alertIncident.updateMany({
          where: {
            deviceCode: devCode,
            type: batteryAlertType,
            status: { not: 'resolved' },
          },
          data: {
            status: 'resolved',
            resolvedAt: new Date(),
            resolutionNotes: 'Auto-resolved: Daya baterai kembali normal.',
          },
        });
      }
    }
  } catch (error) {
    console.error('[DB Service recordTelemetry Error]:', error);
  }
}

export async function getHistoricalTelemetry(
  deviceCode: string = 'DV-001',
  timeframe: '24h' | '7d' | '30d' = '24h'
) {
  try {
    const now = new Date();
    let startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // default 24h

    if (timeframe === '7d') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeframe === '30d') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const logs = await prisma.telemetryLog.findMany({
      where: {
        deviceCode,
        recordedAt: { gte: startDate },
      },
      orderBy: { recordedAt: 'asc' },
      take: 100,
    });

    return logs.map((log) => {
      const t = new Date(log.recordedAt);
      const timeLabel =
        timeframe === '24h'
          ? t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
          : t.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

      return {
        id: log.id.toString(),
        time: timeLabel,
        timestamp: t.toISOString(),
        device_code: log.deviceCode,
        moisture: log.soilMoisture ?? 0,
        temp: log.soilTemp ?? 0,
        air_temp: log.airTemp ?? 0,
        air_humidity: log.airHumidity ?? 0,
        distance_cm: log.distanceCm ?? 0,
        nutrient: log.nutrientEc ?? 1.8,
        battery: log.batteryPct ?? 0,
        battery_v: log.batteryVoltage,
        signal: log.signalDbm,
      };
    });
  } catch (error) {
    console.error('[DB Service getHistoricalTelemetry Error]:', error);
    return [];
  }
}

export async function getDevicesWithLatestReadings() {
  try {
    const devices = await prisma.device.findMany({
      include: {
        program: true,
        telemetries: {
          orderBy: { recordedAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { id: 'asc' },
    });

    return devices.map((d) => {
      const latest = d.telemetries[0];
      const isOffline = d.status === 'offline';

      return {
        id: d.id,
        device_code: d.deviceCode,
        farm_name: d.farmName,
        owner: d.owner,
        kabupaten: d.kabupaten,
        kecamatan: d.kecamatan,
        crop: d.crop,
        lat: d.lat,
        lng: d.lng,
        status: d.status,
        firmware_version: d.firmwareVersion || '1.0.1',
        ip: d.ipAddress,
        free_heap: d.freeHeap,
        last_seen: d.lastSeen ? d.lastSeen.toISOString() : 'Offline',
        program: d.program?.name || 'Food Estate Kapuas 2026',
        moisture: isOffline ? 0 : (latest?.soilMoisture ?? 0),
        temp: isOffline ? 0 : (latest?.soilTemp ?? 0),
        air_temp: isOffline ? undefined : latest?.airTemp,
        air_humidity: isOffline ? undefined : latest?.airHumidity,
        nutrient: isOffline ? 0 : (latest?.nutrientEc ?? 1.8),
        battery: isOffline ? 0 : (latest?.batteryPct ?? 0),
        battery_v: isOffline ? undefined : latest?.batteryVoltage,
        signal: isOffline ? 0 : (latest?.signalDbm ?? 0),
        raw_adc: latest?.rawAdc,
        distance_cm: latest?.distanceCm,
      };
    });
  } catch (error) {
    console.error('[DB Service getDevicesWithLatestReadings Error]:', error);
    return [];
  }
}
