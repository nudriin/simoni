'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';

const LeafletMap = dynamic(
  () => import('@/components/map/LeafletMap').then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[520px] rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
        <div className="flex flex-col items-center space-y-2">
          <i className="fa-solid fa-spinner fa-spin text-2xl text-emerald-600"></i>
          <span className="text-xs font-semibold">Memuat Peta Geospasial Kalimantan Tengah...</span>
        </div>
      </div>
    ),
  }
);

export default function MapPage() {
  const [filterKabupaten, setFilterKabupaten] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  return (
    <div className="space-y-4">
      {/* Map Filter Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-bold text-slate-700 mr-2 flex items-center">
            <i className="fa-solid fa-filter text-emerald-600 mr-1.5"></i> Filter Peta:
          </span>

          <select
            value={filterKabupaten}
            onChange={(e) => setFilterKabupaten(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kabupaten / Kota Kalteng</option>
            <option value="Palangka Raya">Kota Palangka Raya</option>
            <option value="Kapuas">Kab. Kapuas</option>
            <option value="Pulang Pisau">Kab. Pulang Pisau</option>
            <option value="Kotawaringin Timur">Kab. Kotawaringin Timur</option>
            <option value="Barito Utara">Kab. Barito Utara</option>
            <option value="Katingan">Kab. Katingan</option>
            <option value="Sukamara">Kab. Sukamara</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status Perangkat</option>
            <option value="normal">Kondisi Normal (Hijau)</option>
            <option value="warning">Peringatan (Kuning)</option>
            <option value="critical">Kritis (Merah)</option>
            <option value="offline">Perangkat Offline (Abu-abu)</option>
          </select>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center">
            <span className="w-3 h-3 rounded-full bg-emerald-500 mr-1.5 shadow-sm"></span> Normal
          </span>
          <span className="inline-flex items-center">
            <span className="w-3 h-3 rounded-full bg-amber-500 mr-1.5 shadow-sm"></span> Warning
          </span>
          <span className="inline-flex items-center">
            <span className="w-3 h-3 rounded-full bg-red-500 mr-1.5 shadow-sm"></span> Kritis
          </span>
          <span className="inline-flex items-center">
            <span className="w-3 h-3 rounded-full bg-slate-400 mr-1.5 shadow-sm"></span> Offline
          </span>
        </div>
      </div>

      {/* Leaflet Map Wrapper */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2 overflow-hidden relative">
        <LeafletMap selectedKabupaten={filterKabupaten} selectedStatus={filterStatus} />

        {/* Floating Legend Card */}
        <div className="absolute bottom-6 left-6 z-[1000] bg-white/95 backdrop-blur-md p-3.5 rounded-xl border border-slate-200 shadow-lg text-xs hidden sm:block max-w-xs">
          <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
            <i className="fa-solid fa-map-pin text-emerald-600"></i>
            <span>Sebaran IoT Pertanian Kalteng</span>
          </div>
          <div className="text-[11px] text-slate-500">
            Klik pin marker untuk melihat cuplikan telemetri kelembaban, suhu, baterai, dan membuka modal detail sensor.
          </div>
        </div>
      </div>
    </div>
  );
}
