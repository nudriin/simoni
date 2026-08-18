'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useFarmStore } from '@/lib/store/useFarmStore';

export const DeviceDetailModal: React.FC = () => {
  const router = useRouter();
  const { selectedDeviceForModal, setSelectedDeviceForModal } = useFarmStore();

  if (!selectedDeviceForModal) return null;

  const dev = selectedDeviceForModal;
  const batPct = dev.battery ?? 85;
  const batVolt = dev.battery_v ?? parseFloat((6.4 + (batPct / 100.0) * 2.0).toFixed(2));

  const moistureStatus = dev.moisture < 35 ? 'Kritis' : dev.moisture < 40 ? 'Waspada' : 'Ideal';
  const moistureColor = dev.moisture < 35 ? 'text-red-700' : dev.moisture < 40 ? 'text-amber-700' : 'text-emerald-700';
  const moistureBg = dev.moisture < 35 ? 'bg-red-50 border-red-200' : dev.moisture < 40 ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200';

  const tempStatus = dev.temp > 35 ? 'Panas Ekstrem' : dev.temp > 32 ? 'Tinggi' : 'Normal';
  const tempColor = dev.temp > 35 ? 'text-red-700' : dev.temp > 32 ? 'text-amber-700' : 'text-emerald-700';
  const tempBg = dev.temp > 35 ? 'bg-red-50 border-red-200' : dev.temp > 32 ? 'bg-amber-50 border-amber-200' : 'bg-amber-50 border-amber-200';

  const handleCreateFieldAction = () => {
    setSelectedDeviceForModal(null);
    router.push('/field-action');
  };

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-lg">
              <i className="fa-solid fa-microchip"></i>
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-base">{dev.device_code} - {dev.farm_name}</h3>
              <p className="text-xs text-slate-500">
                Pemilik: {dev.owner} | Kab. {dev.kabupaten} ({dev.crop})
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedDeviceForModal(null)}
            className="text-slate-400 hover:text-slate-600 text-xl font-bold px-2"
          >
            &times;
          </button>
        </div>

        {/* 4-Gauge Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {/* Gauge 1: Moisture */}
          <div className={`p-3 border rounded-xl text-center ${moistureBg}`}>
            <span className="text-[10px] text-slate-700 font-bold uppercase">Kelembaban Tanah</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 ${moistureColor}`}>
              {dev.moisture}%
            </div>
            <span className="text-[9px] font-medium text-slate-600">Status: {moistureStatus}</span>
          </div>

          {/* Gauge 2: Temp */}
          <div className={`p-3 border rounded-xl text-center ${tempBg}`}>
            <span className="text-[10px] text-slate-700 font-bold uppercase">Suhu Lahan</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 ${tempColor}`}>
              {dev.temp} °C
            </div>
            <span className="text-[9px] font-medium text-slate-600">Status: {tempStatus}</span>
          </div>

          {/* Gauge 3: Nutrient */}
          <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-center">
            <span className="text-[10px] text-sky-800 font-bold uppercase">Nutrisi Tanah (EC)</span>
            <div className="text-lg sm:text-xl font-extrabold text-sky-700 mt-1">
              {dev.nutrient} mS/cm
            </div>
            <span className="text-[9px] text-sky-600 font-medium">Status: Sesuai</span>
          </div>

          {/* Gauge 4: Battery 2S */}
          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-center">
            <span className="text-[10px] text-indigo-800 font-bold uppercase">Daya Baterai (2S)</span>
            <div className="text-lg sm:text-xl font-extrabold text-indigo-700 mt-1">
              {batPct}%
            </div>
            <span className="text-[9px] text-indigo-600 font-medium font-mono">
              {batVolt} V (Pin GPIO 35)
            </span>
          </div>
        </div>

        {/* Hardware & Telemetry Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-2">
              <i className="fa-solid fa-sliders text-emerald-600"></i> Ambang Batas Sensor:
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kelembaban Min / Max:</span>
              <span className="font-bold text-slate-800">35.0% - 70.0%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Suhu Max Peringatan:</span>
              <span className="font-bold text-slate-800">35.0 °C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Baterai Drop Limit:</span>
              <span className="font-bold text-red-600">&lt; 20.0% (6.8V)</span>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-2">
              <i className="fa-solid fa-microchip text-cyan-600"></i> Telemetri Hardware ESP32:
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kekuatan Sinyal (RSSI):</span>
              <span className="font-mono font-bold text-slate-800">{dev.signal} dBm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Versi Firmware:</span>
              <span className="font-mono font-bold text-cyan-700">v{dev.firmware_version || '1.0.1'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pembaruan Terakhir:</span>
              <span className="text-slate-700 font-medium">{dev.last_seen}</span>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => setSelectedDeviceForModal(null)}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition"
          >
            Tutup
          </button>
          <button
            onClick={handleCreateFieldAction}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md"
          >
            <i className="fa-solid fa-clipboard-check"></i>
            <span>Buat Form Tindak Lanjut</span>
          </button>
        </div>
      </div>
    </div>
  );
};
