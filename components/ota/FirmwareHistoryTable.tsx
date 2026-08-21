'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { FirmwarePackage } from '@/types';

export const FirmwareHistoryTable: React.FC = () => {
  const {
    firmwareHistory,
    setFirmwareHistory,
    serverIp,
    serverPort,
    devices,
    addConsoleLog,
    updateOtaStatus,
    showAlertModal,
    showToast,
  } = useFarmStore();

  const handleDeploy = async (pkg: FirmwarePackage) => {
    const targetDevCode = devices[0]?.device_code || 'DV-001';

    showAlertModal({
      type: 'info',
      title: 'Konfirmasi Flash OTA',
      subtitle: `Target: ${targetDevCode} (v${pkg.version})`,
      badge: 'MQTT Pipeline',
      message: `Apakah Anda yakin ingin memicu pembaruan OTA untuk berkas "${pkg.filename}" ke perangkat ${targetDevCode}?`,
      details: [
        { label: 'File Binary', value: pkg.filename, color: 'cyan' },
        { label: 'Versi Target', value: `v${pkg.version}`, color: 'emerald' },
        { label: 'Ukuran Berkas', value: `${(pkg.size / 1024).toFixed(1)} KB`, color: 'slate' },
        { label: 'Target Host', value: `${serverIp}:${serverPort}`, color: 'slate' },
      ],
      primaryAction: {
        label: 'Mulai Flash OTA Sekarang',
        onClick: async () => {
          addConsoleLog('MQTT', `Memulai deploy firmware ${pkg.filename} (v${pkg.version}) ke ${targetDevCode}...`);
          updateOtaStatus({
            status: 'COMMAND_SENT',
            progress: 15,
            message: `Mengirim perintah OTA untuk target v${pkg.version}...`,
            version: pkg.version,
          });

          try {
            const res = await fetch('/api/ota/deploy', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                filename: pkg.filename,
                version: pkg.version,
                device_code: targetDevCode,
                server_host: `${serverIp}:${serverPort}`,
              }),
            });

            const data = await res.json();
            if (data.success) {
              addConsoleLog(
                'SUCCESS',
                `Perintah OTA berhasil dipublikasikan ke topik ${data.target_topic || `simoni/${targetDevCode}/ota/command`}! URL: ${data.firmware_url}`
              );
              updateOtaStatus({
                status: 'DOWNLOADING',
                progress: 30,
                message: `ESP32 (${targetDevCode}) mulai mengunduh firmware via HTTP...`,
              });
              showToast('Perintah Terkirim', `Sinyal OTA dipublikasikan ke ${targetDevCode}`, 'success');
            } else {
              throw new Error(data.message || 'Gagal mengirim perintah');
            }
          } catch (err: any) {
            addConsoleLog('ERROR', `Deploy Gagal: ${err.message}`);
            updateOtaStatus({ status: 'FAILED', progress: 0, message: err.message });
            showAlertModal({
              type: 'error',
              title: 'Gagal Memulai Flash OTA',
              message: err.message || 'Terjadi kesalahan saat mempublikasikan ke MQTT.',
            });
          }
        },
      },
      secondaryAction: {
        label: 'Batal',
      },
    });
  };

  const handleDelete = async (filename: string) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Paket Firmware?',
      subtitle: `Berkas: ${filename}`,
      message: 'Berkas binary fisik dan riwayat pada database MySQL akan dihapus secara permanen.',
      primaryAction: {
        label: 'Ya, Hapus Berkas',
        onClick: async () => {
          try {
            const res = await fetch('/api/ota/delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ filename }),
            });

            const data = await res.json();
            if (data.success) {
              addConsoleLog('INFO', `Berkas ${filename} berhasil dihapus dari server.`);
              setFirmwareHistory(data.history);
              showToast('Berkas Dihapus', `${filename} berhasil dihapus dari server.`, 'info');
            } else {
              showToast('Gagal Menghapus', data.message || 'Terjadi kesalahan.', 'error');
            }
          } catch (err: any) {
            showToast('Error', err.message || 'Gagal menghapus berkas.', 'error');
          }
        },
      },
      secondaryAction: {
        label: 'Batal',
      },
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <i className="fa-solid fa-boxes-stacked text-cyan-600"></i>
          <h4 className="font-bold text-slate-800 text-sm">
            Repositori Paket Firmware Tersimpan di Server
          </h4>
        </div>
        <span className="text-xs text-slate-500 font-mono">
          {firmwareHistory.length} Paket Firmware
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
            <tr>
              <th className="p-3">Versi</th>
              <th className="p-3">Nama File Binary</th>
              <th className="p-3">Ukuran File</th>
              <th className="p-3">Catatan Rilis</th>
              <th className="p-3">Waktu Diunggah</th>
              <th className="p-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {firmwareHistory.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400">
                  Belum ada paket firmware yang diunggah ke server. Silakan unggah berkas .bin di atas.
                </td>
              </tr>
            ) : (
              firmwareHistory.map((item) => {
                const sizeKb = (item.size / 1024).toFixed(1);
                const timeStr = item.uploaded_at;

                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-bold font-mono text-cyan-700">
                      <span className="px-2 py-0.5 bg-cyan-100 rounded text-[11px]">
                        v{item.version}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-800 font-bold">
                      {item.filename}
                    </td>
                    <td className="p-3 font-mono text-[11px]">{sizeKb} KB</td>
                    <td className="p-3 text-slate-600 max-w-xs truncate">{item.description || '-'}</td>
                    <td className="p-3 text-[11px] text-slate-400">{timeStr}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleDeploy(item)}
                          title="Deploy firmware ini ke ESP32"
                          className="px-2.5 py-1 bg-slate-900 hover:bg-cyan-600 text-white font-bold text-[10px] rounded-lg transition flex items-center gap-1 shadow-sm"
                        >
                          <i className="fa-solid fa-bolt text-[9px]"></i>
                          <span>Flash OTA</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item.filename)}
                          title="Hapus berkas binary ini dari server"
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 font-bold text-[10px] rounded-lg transition flex items-center gap-1"
                        >
                          <i className="fa-solid fa-trash-can text-[9px]"></i>
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
