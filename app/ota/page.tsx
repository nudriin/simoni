'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { OtaUploadForm } from '@/components/ota/OtaUploadForm';
import { OtaPipelineTracker } from '@/components/ota/OtaPipelineTracker';
import { OtaConsoleTerminal } from '@/components/ota/OtaConsoleTerminal';
import { FirmwareHistoryTable } from '@/components/ota/FirmwareHistoryTable';

export default function OtaPage() {
  const {
    devices,
    otaStatus,
    updateOtaStatus,
    updateDeviceInfo,
    addConsoleLog,
    setFirmwareHistory,
    setNetworkInfo,
    showAlertModal,
    showToast,
  } = useFarmStore();

  const activeDevice = devices[0];
  const activeVersion = activeDevice?.firmware_version || '1.0.1';
  const engineStatus = (otaStatus.status || 'IDLE').toUpperCase();

  const handleRefresh = async () => {
    try {
      const res = await fetch('/api/ota/info');
      const data = await res.json();
      if (data.success) {
        if (data.history) setFirmwareHistory(data.history);
        if (data.server_ip && data.server_port) {
          setNetworkInfo(data.server_ip, data.server_port, data.all_ips || []);
        }
        if (data.device_info) updateDeviceInfo(data.device_info);
        if (data.latest_ota_status) updateOtaStatus(data.latest_ota_status);
        addConsoleLog('INFO', 'Status OTA & Repositori firmware berhasil diperbarui.');
        showToast('Status Diperbarui', 'Informasi OTA & repositori firmware tersinkron.', 'info');
      }
    } catch (err: any) {
      showToast('Gagal Refresh', err.message || 'Tidak dapat mengambil status OTA.', 'error');
    }
  };

  const simulateOtaPipeline = () => {
    const devCode = activeDevice?.device_code || 'DV-001';
    addConsoleLog('INFO', `--- MEMULAI SIMULASI ALUR 5-STAGE OTA FIRMWARE (${devCode}) ---`);
    let progress = 0;

    updateOtaStatus({
      status: 'UPLOADING',
      progress: 5,
      message: 'Mengunggah file .bin ke server (Simulasi)...',
    });

    setTimeout(() => {
      updateOtaStatus({
        status: 'COMMAND_SENT',
        progress: 15,
        message: `Perintah OTA dipublikasikan ke broker EMQX (simoni/${devCode}/ota/command)...`,
      });
      addConsoleLog('MQTT', `Perintah OTA diteruskan ke topik simoni/${devCode}/ota/command`);

      setTimeout(() => {
        updateOtaStatus({
          status: 'DOWNLOADING',
          progress: 30,
          message: 'ESP32 mengunduh stream binary via HTTP (Chunk 1/4)...',
        });
        addConsoleLog('STATUS', 'ESP32 mulai mengunduh binary via HTTP Stream');

        const simInterval = setInterval(() => {
          progress += 15;
          if (progress <= 85) {
            updateOtaStatus({
              status: 'FLASHING',
              progress: progress,
              message: `Menulis memori flash partisi OTA ESP32 (${progress}%)...`,
            });
            addConsoleLog('STATUS', `Writing Flash Memory: ${progress}%`);
          } else {
            clearInterval(simInterval);
            updateOtaStatus({
              status: 'SUCCESS',
              progress: 100,
              message: 'Verifikasi checksum MD5 sukses! ESP32 me-restart otomatis...',
            });
            addConsoleLog('SUCCESS', '✨ Flashing sukses! ESP32 me-reboot dengan firmware baru.');

            setTimeout(() => {
              updateDeviceInfo({
                device_code: devCode,
                firmware_version: '1.0.2 (Baru)',
              });
              addConsoleLog('SUCCESS', `🎉 ESP32 (${devCode}) kembali online dengan Firmware v1.0.2!`);

              showAlertModal({
                type: 'success',
                title: 'Simulasi Pipeline OTA Selesai',
                subtitle: '5 Tahapan Deployment Teruji 100%',
                badge: 'v1.0.2 Aktif',
                message: 'Seluruh rantai transmisi OTA (Upload Binary -> MQTT Trigger -> HTTP Stream -> Flashing Flash Memory -> Auto-Reboot) berjalan mulus tanpa kendala.',
                details: [
                  { label: 'Perangkat', value: devCode, color: 'cyan' },
                  { label: 'Versi Baru', value: 'v1.0.2 (Aktif)', color: 'emerald' },
                  { label: 'Integrity MD5', value: 'Verified OK', color: 'emerald' },
                  { label: 'Status Hardware', value: 'Online & Polling', color: 'emerald' },
                ],
                primaryAction: {
                  label: 'Selesai & Tutup',
                },
              });
            }, 1200);
          }
        }, 500);
      }, 800);
    }, 600);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner OTA */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-950 p-5 rounded-2xl text-white shadow-lg border border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <i className="fa-solid fa-cloud-arrow-up text-2xl"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base sm:text-lg text-white">
                Manajemen Pembaruan Firmware OTA (Over-The-Air)
              </h3>
              <span className="px-2 py-0.5 bg-cyan-500/30 text-cyan-300 font-mono text-[10px] font-bold rounded-full border border-cyan-500/40">
                ESP32 Core
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Update firmware ESP32 nirkabel tanpa kabel melalui transmisi MQTT (simoni/+/...) & HTTP Binary Streaming
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={handleRefresh}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition flex items-center gap-1.5 shadow-sm"
          >
            <i className="fa-solid fa-arrows-rotate text-cyan-400"></i>
            <span>Refresh Status</span>
          </button>
          <button
            onClick={simulateOtaPipeline}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl transition flex items-center gap-1.5 shadow-md"
          >
            <i className="fa-solid fa-play text-xs"></i>
            <span>Simulasi OTA</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-500">Versi Firmware Aktif</span>
            <span className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-code-branch"></i>
            </span>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">v{activeVersion}</div>
          <div className="text-[11px] text-emerald-600 mt-1 font-medium flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Device: <strong>{activeDevice?.device_code || 'DV-001'}</strong></span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-500">Alamat IP ESP32</span>
            <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-network-wired"></i>
            </span>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">{activeDevice?.ip || '192.168.18.52'}</div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">Koneksi Wi-Fi Lokal</div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-500">Free Heap RAM ESP32</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-microchip"></i>
            </span>
          </div>
          <div className="text-xl font-extrabold text-slate-900 font-mono">{activeDevice?.free_heap ? `${activeDevice.free_heap.toLocaleString('id-ID')} B` : '240,112 B'}</div>
          <div className="text-[11px] text-emerald-600 mt-1 font-medium">Memori Cukup untuk OTA</div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-500">Status OTA Engine</span>
            <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-gauge-high"></i>
            </span>
          </div>
          <div className="text-base font-extrabold text-indigo-700 font-mono">{engineStatus}</div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium truncate">
            {otaStatus.message || 'Siap menerima binary'}
          </div>
        </div>
      </div>

      {/* Main Content: Upload Form + Progress & Log Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Upload Form (5 cols) */}
        <div className="lg:col-span-5">
          <OtaUploadForm />
        </div>

        {/* Right: Progress & Live Terminal (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-lg flex flex-col justify-between space-y-4">
          <OtaPipelineTracker />
          <OtaConsoleTerminal />
        </div>
      </div>

      {/* Bottom: Firmware Repository Table */}
      <FirmwareHistoryTable />
    </div>
  );
}
