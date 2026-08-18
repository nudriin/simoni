'use client';

import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { useFarmStore } from '@/lib/store/useFarmStore';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function AnalyticsPage() {
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('7d');
  const { devices, alerts } = useFarmStore();

  const totalDevices = devices.length;
  const activeAlerts = alerts.filter((a) => a.status !== 'resolved').length;

  // Chart 1: Bar Chart Sebaran Alarm per Kabupaten
  const barData = {
    labels: ['Kapuas', 'Palangka Raya', 'Pulang Pisau', 'Kotim', 'Barito Utara', 'Katingan'],
    datasets: [
      {
        label: 'Jumlah Alarm Insiden',
        data: [12, 8, 9, 4, 2, 3],
        backgroundColor: '#dc2626',
        borderRadius: 8,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { size: 12, family: 'Plus Jakarta Sans' },
        bodyFont: { size: 11, family: 'Plus Jakarta Sans' },
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
      x: { grid: { display: false } },
    },
  };

  // Chart 2: Doughnut Chart Program Bantuan
  const doughnutData = {
    labels: ['Food Estate Kapuas & Pulpis', 'Hortikultura Palangka Raya', 'Sawit Rakyat Kotim'],
    datasets: [
      {
        data: [15, 8, 5],
        backgroundColor: ['#059669', '#d97706', '#0284c7'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { boxWidth: 12, font: { size: 11, family: 'Plus Jakarta Sans' } },
      },
    },
  };

  // Chart 3: Multi-day Agronomy Trend
  const agronomyData = {
    labels:
      timeframe === '24h'
        ? ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59']
        : timeframe === '7d'
        ? ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
        : ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'],
    datasets: [
      {
        label: 'Kelembaban Tanah (%)',
        data: timeframe === '24h' ? [45, 47, 43, 38, 36, 42, 45] : timeframe === '7d' ? [46, 44, 41, 39, 43, 47, 45] : [48, 43, 41, 45],
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.15)',
        fill: true,
        tension: 0.35,
      },
      {
        label: 'Suhu Udara Evapotranspirasi (°C)',
        data: timeframe === '24h' ? [26, 25, 29, 34, 33, 28, 27] : timeframe === '7d' ? [28, 29, 31, 33, 30, 28, 29] : [29, 31, 32, 29],
        borderColor: '#d97706',
        backgroundColor: 'rgba(217, 119, 6, 0.05)',
        fill: true,
        tension: 0.35,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Executive Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-emerald-800 p-5 rounded-2xl text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-lg">Dashboard Eksekutif & Analisis Agronomi</h3>
            <span className="px-2 py-0.5 bg-amber-500/30 text-amber-200 font-bold text-[10px] rounded-full border border-amber-300/40">
              Executive View
            </span>
          </div>
          <p className="text-xs text-amber-100 mt-0.5">
            Ringkasan tingkat tinggi untuk Kepala Dinas TPHP, Bappeda & Pimpinan Daerah Prov. Kalteng
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-xl border border-white/20">
            Kalteng Maju & Mandiri Pangan
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 mb-1">Skor Kesehatan Lahan Kalteng</div>
          <div className="text-3xl font-extrabold text-emerald-600">
            87.4 <span className="text-xs text-slate-400 font-normal">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Dihitung berdasarkan kestabilan kadar air & suhu optimum komoditas pangan utama
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 mb-1">Rata-Rata Respons Penanganan (SLA)</div>
          <div className="text-3xl font-extrabold text-sky-600">42 Menit</div>
          <p className="text-[11px] text-slate-500 mt-2">
            Waktu rata-rata dari alarm dipicu hingga tindak lanjut fisik oleh petugas PPL lapangan
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 mb-1">Total Stasiun IoT Aktif</div>
          <div className="text-3xl font-extrabold text-amber-600">{totalDevices} Unit</div>
          <p className="text-[11px] text-slate-500 mt-2">
            Tersebar di 3 Program Strategis APBD & APBN Ketahanan Pangan 2026
          </p>
        </div>
      </div>

      {/* Two Executive Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2">
            <i className="fa-solid fa-chart-column text-red-500"></i>
            <span>Sebaran Alarm Kritis Per Kabupaten (Bulan Ini)</span>
          </h4>
          <div className="h-64">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2">
            <i className="fa-solid fa-chart-pie text-emerald-500"></i>
            <span>Alokasi Unit Stasiun IoT per Program Strategis</span>
          </h4>
          <div className="h-64">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Multi-day Agronomy Trends & Evapotranspiration */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-2">
              <i className="fa-solid fa-seedling text-emerald-600"></i>
              <span>Analisis Histori & Korelasi Evapotranspirasi Lahan</span>
            </h4>
            <p className="text-xs text-slate-500">
              Korelasi kelembaban tanah dengan suhu lingkungan untuk prediksi stres air tanaman
            </p>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setTimeframe('24h')}
              className={`px-3 py-1 rounded-lg transition ${
                timeframe === '24h' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24 Jam
            </button>
            <button
              onClick={() => setTimeframe('7d')}
              className={`px-3 py-1 rounded-lg transition ${
                timeframe === '7d' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setTimeframe('30d')}
              className={`px-3 py-1 rounded-lg transition ${
                timeframe === '30d' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 Hari
            </button>
          </div>
        </div>

        <div className="h-72">
          <Line
            data={agronomyData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11 } } },
              },
              scales: {
                y: { grid: { color: '#f1f5f9' } },
                x: { grid: { display: false } },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
