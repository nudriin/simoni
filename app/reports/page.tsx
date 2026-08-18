'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import {
  exportSensorTelemetryExcel,
  exportAlertsPdf,
  exportProgramsExcel,
} from '@/lib/export/reportGenerators';

export default function ReportsPage() {
  const { devices, alerts, programs } = useFarmStore();

  const handleDownloadSensor = () => {
    exportSensorTelemetryExcel(devices);
  };

  const handleDownloadAlerts = () => {
    exportAlertsPdf(alerts);
  };

  const handleDownloadPrograms = () => {
    exportProgramsExcel(programs);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg">
            <i className="fa-solid fa-file-invoice"></i>
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">Ekspor Laporan & Cetak Rekapitulasi</h3>
            <p className="text-xs text-slate-500">
              Pilih jenis laporan untuk diunduh dalam format Excel (.xlsx) atau Dokumen Resmi PDF
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {/* Report 1 */}
          <div className="p-5 border border-slate-200 rounded-2xl hover:border-emerald-500 hover:shadow-md transition bg-slate-50 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl mb-3">
                <i className="fa-solid fa-file-excel"></i>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Laporan Pembacaan Histori Sensor</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Rekapitulasi data mentah kelembaban tanah, suhu, EC nutrisi, tegangan baterai 2S, dan RSSI stasiun IoT.
              </p>
            </div>
            <button
              onClick={handleDownloadSensor}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-download"></i>
              <span>Unduh Format Excel (.xlsx)</span>
            </button>
          </div>

          {/* Report 2 */}
          <div className="p-5 border border-slate-200 rounded-2xl hover:border-red-500 hover:shadow-md transition bg-slate-50 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-2xl mb-3">
                <i className="fa-solid fa-file-pdf"></i>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Laporan Rekap Alarm & SLA Offisial</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Daftar alarm anomali kritis, waktu kejadian, SLA respons petugas PPL, dan catatan penyelesaian resmi.
              </p>
            </div>
            <button
              onClick={handleDownloadAlerts}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-file-arrow-down"></i>
              <span>Unduh Dokumen PDF Resmi</span>
            </button>
          </div>

          {/* Report 3 */}
          <div className="p-5 border border-slate-200 rounded-2xl hover:border-sky-500 hover:shadow-md transition bg-slate-50 flex flex-col justify-between space-y-4">
            <div>
              <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl mb-3">
                <i className="fa-solid fa-file-invoice"></i>
              </div>
              <h4 className="font-bold text-sm text-slate-900">Laporan Status Alokasi Alsintan</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Status persebaran stasiun IoT per program bantuan dinas (Food Estate, Hortikultura, Sawit Rakyat).
              </p>
            </div>
            <button
              onClick={handleDownloadPrograms}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-download"></i>
              <span>Unduh Format Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
