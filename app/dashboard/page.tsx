'use client';

import React from 'react';
import Link from 'next/link';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { REGIONAL_HEALTH_DATA } from '@/lib/constants/mockData';
import { LiveTrendChart } from '@/components/dashboard/LiveTrendChart';

export default function DashboardPage() {
  const { devices, alerts, setSelectedDeviceForModal } = useFarmStore();

  const activeDevicesCount = devices.filter((d) => d.status !== 'offline').length;
  const totalDevicesCount = devices.length;
  const offlineDevicesCount = devices.filter((d) => d.status === 'offline').length;
  const activeAlertsCount = alerts.filter((a) => a.status !== 'resolved').length;
  const primaryDevice = devices[0];
  const distanceVal = primaryDevice?.distance_cm ?? 14;

  const activityRate = Math.round((activeDevicesCount / (totalDevicesCount || 1)) * 100);

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Perangkat Online</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-circle-check"></i>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {activeDevicesCount} / {totalDevicesCount}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 font-medium flex items-center gap-1">
            <i className="fa-solid fa-arrow-up text-[9px]"></i>
            <span>{activityRate}% Tingkat Keaktifan</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Perangkat Offline</span>
            <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-wifi-slash"></i>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">{offlineDevicesCount}</div>
          <div className="text-[11px] text-amber-600 mt-1 font-medium flex items-center gap-1">
            <i className="fa-solid fa-triangle-exclamation text-[9px]"></i>
            <span>Perlu Cek Baterai/Sinyal</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Alarm Aktif (Critical)</span>
            <span className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-bell"></i>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-red-600">{activeAlertsCount}</div>
          <div className="text-[11px] text-red-600 mt-1 font-medium flex items-center gap-1">
            <i className="fa-solid fa-circle-exclamation text-[9px]"></i>
            <span>Membutuhkan Tindakan</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Lahan Termonitor</span>
            <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-wheat-awn"></i>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900">1.450 Ha</div>
          <div className="text-[11px] text-slate-500 mt-1 font-medium">Tersebar di 14 Kab/Kota</div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Jarak Air (Ultrasonik)</span>
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
              <i className="fa-solid fa-water"></i>
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-blue-600">{distanceVal} cm</div>
          <div className="text-[11px] text-blue-600 mt-1 font-medium flex items-center gap-1">
            <i className="fa-solid fa-ruler text-[9px]"></i>
            <span>Live Telemetry API</span>
          </div>
        </div>
      </div>

      {/* Charts & Regional Health Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Multi-line Chart */}
        <div className="lg:col-span-2">
          <LiveTrendChart />
        </div>

        {/* Regional Summary / Health Index */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base mb-1">
              Status Kondisi Lahan Per Wilayah
            </h3>
            <p className="text-xs text-slate-500 mb-4">Ringkasan status sensor terkini per Kabupaten</p>

            <div className="space-y-3 custom-scrollbar max-h-64 overflow-y-auto pr-1">
              {REGIONAL_HEALTH_DATA.map((k, idx) => {
                const pct = Math.round((k.normal / k.total) * 100);
                const colorClass = pct > 80 ? 'bg-emerald-500' : pct > 60 ? 'bg-amber-500' : 'bg-red-500';
                return (
                  <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-800">{k.name}</span>
                      <span className={`font-bold ${pct > 80 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {pct}% Normal
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className={`${colorClass} h-full rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>Total: {k.total} Sensor</span>
                      <span>
                        {k.critical > 0 ? (
                          <strong className="text-red-500">{k.critical} Perlu Cek</strong>
                        ) : (
                          'Aman'
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/map"
            className="w-full mt-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center space-x-2 shadow-md"
          >
            <i className="fa-solid fa-map"></i>
            <span>Buka Peta Geospasial Lengkap</span>
          </Link>
        </div>
      </div>

      {/* Recent Alerts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
            <h3 className="font-bold text-slate-800 text-sm">Peringatan Alarm IoT Terbaru</h3>
          </div>
          <Link
            href="/alerts"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            <span>Lihat Semua Alarm</span>
            <i className="fa-solid fa-arrow-right text-[10px]"></i>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3">Perangkat / Lahan</th>
                <th className="p-3">Wilayah</th>
                <th className="p-3">Jenis Peringatan</th>
                <th className="p-3">Pesan Sensor</th>
                <th className="p-3">Status Alarm</th>
                <th className="p-3">Waktu Kejadian</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {alerts.slice(0, 5).map((alt) => {
                const statusBadge =
                  alt.status === 'new' ? (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 font-bold text-[10px] rounded-full">
                      BARU
                    </span>
                  ) : alt.status === 'acknowledged' || alt.status === 'in_progress' ? (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 font-bold text-[10px] rounded-full">
                      DIPROSES
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-full">
                      SELESAI
                    </span>
                  );

                const severityBadge =
                  alt.severity === 'critical' ? (
                    <span className="text-red-600 font-bold flex items-center gap-1">
                      <i className="fa-solid fa-triangle-exclamation"></i>
                      <span>{alt.type}</span>
                    </span>
                  ) : (
                    <span className="text-amber-600 font-bold flex items-center gap-1">
                      <i className="fa-solid fa-triangle-exclamation"></i>
                      <span>{alt.type}</span>
                    </span>
                  );

                return (
                  <tr key={alt.id} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-bold text-slate-800">
                      <span className="font-mono text-emerald-700">{alt.device_code}</span>
                      <br />
                      <span className="text-[10px] font-normal text-slate-500">{alt.farm_name}</span>
                    </td>
                    <td className="p-3">{alt.kabupaten}</td>
                    <td className="p-3">{severityBadge}</td>
                    <td className="p-3 font-mono text-[11px]">
                      {alt.message.length > 50 ? `${alt.message.substring(0, 50)}...` : alt.message}
                    </td>
                    <td className="p-3">{statusBadge}</td>
                    <td className="p-3 text-[11px] text-slate-500">{alt.triggered_at}</td>
                    <td className="p-3 text-right">
                      <Link
                        href="/alerts"
                        className="px-2.5 py-1 bg-slate-800 text-white font-semibold text-[10px] rounded-lg hover:bg-slate-700 transition inline-block"
                      >
                        Tindak
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
