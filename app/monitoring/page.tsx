'use client';

import React, { useState } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { BatteryIndicator } from '@/components/monitoring/BatteryIndicator';
import { Device } from '@/types';

export default function MonitoringPage() {
  const { devices, setSelectedDeviceForModal, setSelectedDeviceForEdit } = useFarmStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterKabupaten, setFilterKabupaten] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredDevices = devices.filter((dev) => {
    const matchesSearch =
      dev.device_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.farm_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.kabupaten.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dev.crop.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesKab = filterKabupaten === 'all' || dev.kabupaten === filterKabupaten;
    const matchesStatus = filterStatus === 'all' || dev.status === filterStatus;

    return matchesSearch && matchesKab && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Header & Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <i className="fa-solid fa-microchip text-emerald-600 text-lg"></i>
          <div>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">
              Daftar Seluruh Perangkat Monitoring IoT
            </h3>
            <p className="text-xs text-slate-500">
              Menampilkan data mikroklimat tanah, cuaca, baterai 2S, dan sinyal live
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Kode / Nama / Pemilik..."
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg pl-3 pr-8 py-2 w-48 sm:w-60 focus:outline-none focus:border-emerald-500"
            />
            <i className="fa-solid fa-magnifying-glass absolute right-2.5 top-2.5 text-xs text-slate-400"></i>
          </div>

          {/* Regency Filter */}
          <select
            value={filterKabupaten}
            onChange={(e) => setFilterKabupaten(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kabupaten</option>
            <option value="Kapuas">Kab. Kapuas</option>
            <option value="Palangka Raya">Kota Palangka Raya</option>
            <option value="Pulang Pisau">Kab. Pulang Pisau</option>
            <option value="Kotawaringin Timur">Kab. Kotawaringin Timur</option>
            <option value="Kotawaringin Barat">Kab. Kotawaringin Barat</option>
            <option value="Barito Utara">Kab. Barito Utara</option>
            <option value="Katingan">Kab. Katingan</option>
            <option value="Sukamara">Kab. Sukamara</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="normal">Normal (Hijau)</option>
            <option value="warning">Warning (Kuning)</option>
            <option value="critical">Kritis (Merah)</option>
            <option value="offline">Offline (Abu-abu)</option>
          </select>
        </div>
      </div>

      {/* Device Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3">Kode Device</th>
                <th className="p-3">Nama Lahan & Penanggung Jawab</th>
                <th className="p-3">Kabupaten / Desa</th>
                <th className="p-3">Komoditas</th>
                <th className="p-3 text-center">Kelembaban (%)</th>
                <th className="p-3 text-center">Suhu (°C)</th>
                <th className="p-3 text-center">Nutrisi (EC)</th>
                <th className="p-3 text-center">Baterai (2S) & Sinyal</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDevices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400">
                    Tidak ada perangkat yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredDevices.map((dev: Device) => {
                  const isOffline = dev.status === 'offline';

                  let statusBadge = (
                    <span className="px-2.5 py-1 bg-slate-200 text-slate-600 font-bold text-[10px] rounded-full">
                      OFFLINE
                    </span>
                  );

                  if (!isOffline && dev.status === 'normal') {
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-full">
                        NORMAL
                      </span>
                    );
                  } else if (!isOffline && dev.status === 'warning') {
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-amber-100 text-amber-700 font-bold text-[10px] rounded-full">
                        WARNING
                      </span>
                    );
                  } else if (!isOffline && dev.status === 'critical') {
                    statusBadge = (
                      <span className="px-2.5 py-1 bg-red-100 text-red-700 font-bold text-[10px] rounded-full animate-pulse">
                        KRITIS
                      </span>
                    );
                  }

                  const isMoistureCrit = !isOffline && dev.moisture < 35;
                  const isTempCrit = !isOffline && dev.temp > 35;

                  return (
                    <tr key={dev.id} className="hover:bg-slate-50 transition group">
                      <td className="p-3 font-bold font-mono text-emerald-700">{dev.device_code}</td>
                      <td className="p-3 font-semibold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <span>{dev.farm_name}</span>
                          <button
                            onClick={() => setSelectedDeviceForEdit(dev)}
                            title="Edit nama lahan & penanggung jawab"
                            className="text-slate-300 hover:text-emerald-600 transition"
                          >
                            <i className="fa-solid fa-pen text-[10px]"></i>
                          </button>
                        </div>
                        <span className="text-[10px] font-normal text-slate-500">{dev.owner}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-800">{dev.kabupaten}</span>
                        <br />
                        <span className="text-[10px] text-slate-400">{dev.kecamatan}</span>
                      </td>
                      <td className="p-3 font-medium text-slate-700">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] border border-slate-200">
                          {dev.crop}
                        </span>
                      </td>
                      <td
                        className={`p-3 font-bold font-mono text-[11px] ${
                          isMoistureCrit ? 'text-red-600 bg-red-50/70 rounded-lg' : 'text-slate-800'
                        }`}
                      >
                        {isOffline ? (
                          <div className="text-center text-slate-400 font-normal">
                            <span>-</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between border-b border-slate-200/60 pb-0.5 mb-0.5">
                              <span className="text-slate-500 font-normal">Tanah:</span>
                              <span>{dev.moisture}%</span>
                            </div>
                            <div className="flex justify-between text-slate-500 font-normal">
                              <span>Udara:</span>
                              <span>{dev.air_humidity !== undefined ? `${dev.air_humidity}%` : '-'}</span>
                            </div>
                          </>
                        )}
                      </td>
                      <td
                        className={`p-3 font-bold font-mono text-[11px] ${
                          isTempCrit ? 'text-red-600 bg-red-50/70 rounded-lg' : 'text-slate-800'
                        }`}
                      >
                        {isOffline ? (
                          <div className="text-center text-slate-400 font-normal">
                            <span>-</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between border-b border-slate-200/60 pb-0.5 mb-0.5">
                              <span className="text-slate-500 font-normal">Tanah:</span>
                              <span>{dev.temp} °C</span>
                            </div>
                            <div className="flex justify-between text-slate-500 font-normal">
                              <span>Udara:</span>
                              <span>{dev.air_temp !== undefined ? `${dev.air_temp} °C` : '-'}</span>
                            </div>
                          </>
                        )}
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-slate-800">
                        {isOffline ? (
                          <span className="text-slate-400 font-normal">-</span>
                        ) : (
                          <>
                            {dev.nutrient} <span className="text-[9px] font-normal text-slate-400">mS/cm</span>
                          </>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <BatteryIndicator
                          percentage={dev.battery}
                          voltage={dev.battery_v}
                          signalDbm={dev.signal}
                          isOffline={isOffline}
                        />
                      </td>
                      <td className="p-3 text-center">{statusBadge}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setSelectedDeviceForEdit(dev)}
                            title="Edit data lahan, penanggung jawab, wilayah, dan komoditas"
                            className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 font-semibold text-[10px] rounded-lg shadow-sm transition flex items-center gap-1"
                          >
                            <i className="fa-solid fa-pen-to-square text-[9px]"></i>
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => setSelectedDeviceForModal(dev)}
                            title="Buka detail telemetri 4-gauge"
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[10px] rounded-lg shadow-sm transition flex items-center gap-1"
                          >
                            <i className="fa-solid fa-eye text-[9px]"></i>
                            <span>Detail</span>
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
    </div>
  );
}
