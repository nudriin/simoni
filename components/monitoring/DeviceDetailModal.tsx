'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { Device } from '@/types';

export const DeviceDetailModal: React.FC = () => {
  const { selectedDeviceForModal, setSelectedDeviceForModal } = useFarmStore();

  if (!selectedDeviceForModal) return null;

  const dev: Device = selectedDeviceForModal;
  const isOffline = dev.status === 'offline';

  // Dynamic status evaluation
  let moistureStatus = 'Optimal';
  let moistureColor = 'text-emerald-600';
  let moistureBg = 'bg-emerald-50 border-emerald-200';

  if (isOffline) {
    moistureStatus = 'Offline';
    moistureColor = 'text-slate-400';
    moistureBg = 'bg-slate-50 border-slate-200';
  } else if (dev.moisture < 35) {
    moistureStatus = 'Kritis (Kering)';
    moistureColor = 'text-red-600';
    moistureBg = 'bg-red-50 border-red-200';
  } else if (dev.moisture < 40) {
    moistureStatus = 'Perlu Irigasi';
    moistureColor = 'text-amber-600';
    moistureBg = 'bg-amber-50 border-amber-200';
  }

  let tempStatus = 'Normal';
  let tempColor = 'text-emerald-600';
  let tempBg = 'bg-emerald-50 border-emerald-200';

  if (isOffline) {
    tempStatus = 'Offline';
    tempColor = 'text-slate-400';
    tempBg = 'bg-slate-50 border-slate-200';
  } else if (dev.temp > 35) {
    tempStatus = 'Ekstrem (Panas)';
    tempColor = 'text-red-600';
    tempBg = 'bg-red-50 border-red-200';
  }

  const batPct = isOffline ? 0 : Math.max(0, Math.min(100, Math.round(dev.battery)));
  const batVolt = dev.battery_v !== undefined ? dev.battery_v : isOffline ? '-' : (6.4 + (batPct / 100) * 2.0).toFixed(2);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono font-bold text-base text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg">
                {dev.device_code}
              </span>
              <h3 className="font-bold text-slate-900 text-base">{dev.farm_name}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {dev.owner} &bull; {dev.kabupaten}, {dev.kecamatan} &bull; Komoditas: {dev.crop}
            </p>
          </div>
          <button
            onClick={() => setSelectedDeviceForModal(null)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center text-lg transition"
          >
            &times;
          </button>
        </div>

        {/* 4-Gauge Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {/* Gauge 1: Moisture */}
          <div className={`p-3 border rounded-xl text-center ${moistureBg}`}>
            <span className="text-[10px] text-slate-700 font-bold uppercase">Kelembaban Tanah</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 font-mono ${moistureColor}`}>
              {isOffline ? '-' : `${dev.moisture}%`}
            </div>
            <span className="text-[9px] font-medium text-slate-600">Status: {moistureStatus}</span>
          </div>

          {/* Gauge 2: Temp */}
          <div className={`p-3 border rounded-xl text-center ${tempBg}`}>
            <span className="text-[10px] text-slate-700 font-bold uppercase">Suhu Lahan</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 font-mono ${tempColor}`}>
              {isOffline ? '-' : `${dev.temp} °C`}
            </div>
            <span className="text-[9px] font-medium text-slate-600">Status: {tempStatus}</span>
          </div>

          {/* Gauge 3: Nutrient */}
          <div className={`p-3 border rounded-xl text-center ${isOffline ? 'bg-slate-50 border-slate-200' : 'bg-sky-50 border-sky-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-700">Nutrisi Tanah (EC)</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 font-mono ${isOffline ? 'text-slate-400' : 'text-sky-700'}`}>
              {isOffline ? '-' : `${dev.nutrient} mS/cm`}
            </div>
            <span className="text-[9px] font-medium text-slate-500">Status: {isOffline ? 'Offline' : 'Sesuai'}</span>
          </div>

          {/* Gauge 4: Battery 2S */}
          <div className={`p-3 border rounded-xl text-center ${isOffline ? 'bg-slate-50 border-slate-200' : 'bg-indigo-50 border-indigo-200'}`}>
            <span className="text-[10px] font-bold uppercase text-slate-700">Daya Baterai (2S)</span>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 font-mono ${isOffline ? 'text-slate-400' : 'text-indigo-700'}`}>
              {isOffline ? '-' : `${batPct}%`}
            </div>
            <span className="text-[9px] font-medium font-mono text-slate-500">
              {isOffline ? 'Offline' : `${batVolt} V (Pin GPIO 35)`}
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
              <span className="font-mono font-bold text-slate-800">{isOffline ? '- dBm' : `${dev.signal} dBm`}</span>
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

        {/* Action Button */}
        <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => setSelectedDeviceForModal(null)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-sm transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
