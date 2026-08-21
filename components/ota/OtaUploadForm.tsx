'use client';

import React, { useState, useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';

interface OtaUploadFormProps {
  onDeployRequested?: (filename: string, version: string, deviceCode: string) => void;
}

export const OtaUploadForm: React.FC<OtaUploadFormProps> = ({ onDeployRequested }) => {
  const {
    serverIp,
    serverPort,
    allIps,
    devices,
    addConsoleLog,
    updateOtaStatus,
    setFirmwareHistory,
    showAlertModal,
    showToast,
  } = useFarmStore();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetVersion, setTargetVersion] = useState('1.0.1');
  const [targetDevice, setTargetDevice] = useState('DV-001');
  const [serverHost, setServerHost] = useState('192.168.1.20:3000');
  const [description, setDescription] = useState(
    'Pembaruan firmware berkala stabilitas sensor DHT11 & kalibrasi ADC'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Check if VPS domain is configured in settings API
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.settings?.server_public_url?.trim()) {
          setServerHost(d.settings.server_public_url.trim());
        } else if (serverIp && serverPort) {
          setServerHost(`${serverIp}:${serverPort}`);
        }
      })
      .catch(() => {
        if (serverIp && serverPort) {
          setServerHost(`${serverIp}:${serverPort}`);
        }
      });
  }, [serverIp, serverPort]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.bin')) {
      showAlertModal({
        type: 'warning',
        title: 'Format Berkas Tidak Sesuai',
        subtitle: 'Hanya Mendukung Format Biner (.bin)',
        message: 'Harap pilih berkas biner berekstensi .bin hasil kompilasi Arduino IDE / PlatformIO.',
      });
      return;
    }

    setSelectedFile(file);
    const sizeKb = (file.size / 1024).toFixed(1);
    addConsoleLog('FILE', `Berkas lokal dipilih: ${file.name} (${sizeKb} KB)`);
    showToast('Berkas Dipilih', `${file.name} (${sizeKb} KB) siap diunggah.`, 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      showAlertModal({
        type: 'warning',
        title: 'Berkas Firmware Kosong',
        message: 'Harap pilih berkas binary firmware (.bin) terlebih dahulu sebelum mengirim!',
      });
      return;
    }

    setIsSubmitting(true);
    updateOtaStatus({
      status: 'UPLOADING',
      progress: 5,
      message: `Mengunggah berkas ${selectedFile.name} ke server VPS...`,
    });
    addConsoleLog('UPLOAD', `Memulai pengunggahan ${selectedFile.name} (v${targetVersion})...`);

    try {
      const formData = new FormData();
      formData.append('firmware', selectedFile);
      formData.append('version', targetVersion);
      formData.append('description', description);
      formData.append('server_ip', serverHost.split(':')[0]);

      const res = await fetch('/api/ota/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Gagal mengunggah berkas.');
      }

      addConsoleLog('SUCCESS', `Berkas tersimpan di disk server: ${data.firmware.filename}`);
      updateOtaStatus({ status: 'COMMAND_SENT', progress: 15, message: 'Mengirim sinyal MQTT...' });

      // Refresh list
      const infoRes = await fetch('/api/ota/info');
      const infoData = await infoRes.json();
      if (infoData.success && infoData.history) {
        setFirmwareHistory(infoData.history);
      }

      // Automatically trigger deploy to ESP32 via dynamic topic simoni/<targetDevice>/ota/command
      const deployRes = await fetch('/api/ota/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: data.firmware.filename,
          version: targetVersion,
          device_code: targetDevice,
          server_host: serverHost,
        }),
      });

      const deployData = await deployRes.json();
      if (deployData.success) {
        addConsoleLog(
          'MQTT',
          `Sinyal OTA sukses dipublikasikan ke topik ${deployData.target_topic || `simoni/${targetDevice}/ota/command`}! Target URL: ${deployData.firmware_url}`
        );
        updateOtaStatus({
          status: 'DOWNLOADING',
          progress: 30,
          message: `ESP32 (${targetDevice}) menerima perintah & mulai mengunduh binary...`,
        });

        showToast('Deployment Dimulai', `Sinyal OTA v${targetVersion} terkirim ke ${targetDevice}`, 'success');
      } else {
        throw new Error(deployData.message || 'Gagal mengirim sinyal MQTT.');
      }
    } catch (err: any) {
      addConsoleLog('ERROR', `Error OTA: ${err.message}`);
      updateOtaStatus({ status: 'FAILED', progress: 0, message: err.message });
      showAlertModal({
        type: 'error',
        title: 'Deployment OTA Gagal',
        subtitle: 'Terjadi Kesalahan pada Server / Jaringan',
        message: err.message || 'Gagal memproses deployment OTA.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
      <div>
        <div className="border-b border-slate-100 pb-3 mb-4">
          <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <i className="fa-solid fa-upload text-cyan-600"></i>
            <span>Upload & Deploy Firmware Baru (VPS OTA)</span>
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Unggah file kompilasi binary (.bin) untuk dipasang ke ESP32 secara nirkabel via MQTT & HTTP Stream
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Dropzone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              File Binary Firmware (.bin):
            </label>
            <label className="border-2 border-dashed border-slate-300 hover:border-cyan-500 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50 hover:bg-cyan-50/40 flex flex-col items-center justify-center">
              <input
                type="file"
                accept=".bin,application/octet-stream"
                className="hidden"
                onChange={handleFileChange}
              />
              <i className="fa-solid fa-file-code text-3xl text-cyan-600 mb-2"></i>
              <div className="text-xs font-bold text-slate-750">
                {selectedFile ? `File Terpilih: ${selectedFile.name}` : 'Klik atau Tarik File .bin ke Sini'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {selectedFile ? (
                  <span className="text-cyan-700 font-bold font-mono">
                    {(selectedFile.size / 1024).toFixed(1)} KB | Siap diunggah
                  </span>
                ) : (
                  'Format: .bin | Maksimal 10 MB'
                )}
              </div>
            </label>
          </div>

          {/* Version & Device */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Versi Target:</label>
              <input
                type="text"
                value={targetVersion}
                onChange={(e) => setTargetVersion(e.target.value)}
                placeholder="1.0.1"
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Device:</label>
              <select
                value={targetDevice}
                onChange={(e) => setTargetDevice(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none cursor-pointer font-mono"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.device_code}>
                    {d.device_code} - {d.farm_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Host IP / VPS Domain Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700">
                <i className="fa-solid fa-server text-cyan-600 mr-1"></i> Host / Domain VPS (Download ESP32):
              </label>
              {typeof window !== 'undefined' && (
                <button
                  type="button"
                  onClick={() => setServerHost(window.location.origin)}
                  className="text-[10px] text-cyan-700 hover:text-cyan-900 font-bold"
                >
                  Browser Origin
                </button>
              )}
            </div>
            <input
              type="text"
              value={serverHost}
              onChange={(e) => setServerHost(e.target.value)}
              placeholder="https://simoni.kalteng.go.id atau 192.168.1.20:3000"
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono text-cyan-750 font-bold focus:outline-none focus:border-cyan-500"
              required
            />
            {allIps.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5 text-[10px]">
                <span className="text-slate-400">Pilihan Host:</span>
                {allIps
                  .filter((ip) => !ip.isVirtual)
                  .map((ip, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setServerHost(`${ip.address}:${serverPort}`)}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-cyan-100 text-slate-700 rounded font-mono"
                    >
                      {ip.address} {ip.isWifi ? '(Wi-Fi)' : ''}
                    </button>
                  ))}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              Topik Sinyal MQTT: <code className="text-cyan-700 font-bold">simoni/{targetDevice}/ota/command</code>
            </p>
          </div>

          {/* Changelog */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Rilis / Changelog:</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan catatan perbaikan atau fitur baru..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-cyan-500"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Memproses Upload & Sinyal OTA...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-paper-plane"></i>
                <span>Upload & Kirim Perintah OTA</span>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="p-3 bg-cyan-50 border border-cyan-200 rounded-xl text-[11px] text-cyan-900 mt-2">
        <i className="fa-solid fa-circle-info text-cyan-600 mr-1.5"></i>
        <strong>Petunjuk:</strong> Ekspor berkas <code>.bin</code> melalui menu Arduino IDE:{' '}
        <em>Sketch -&gt; Export Compiled Binary (Ctrl+Alt+S)</em>.
      </div>
    </div>
  );
};
