'use client';

import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useFarmStore } from '@/lib/store/useFarmStore';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export const LiveTrendChart: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'padi' | 'horti' | 'sawit'>('all');
  const { trendChartData } = useFarmStore();

  const [displayMoisture, setDisplayMoisture] = useState<number[]>(trendChartData.moisture);

  useEffect(() => {
    if (filter === 'padi') {
      setDisplayMoisture(trendChartData.moisture.map((v) => Math.min(80, v + 6)));
    } else if (filter === 'horti') {
      setDisplayMoisture(trendChartData.moisture.map((v) => Math.max(25, v - 7)));
    } else if (filter === 'sawit') {
      setDisplayMoisture(trendChartData.moisture.map((v) => v + 3));
    } else {
      setDisplayMoisture(trendChartData.moisture);
    }
  }, [filter, trendChartData.moisture]);

  const data = {
    labels: trendChartData.labels,
    datasets: [
      {
        label: 'Rata-Rata Kelembaban Tanah (%)',
        data: displayMoisture,
        borderColor: '#059669',
        backgroundColor: 'rgba(5, 150, 105, 0.12)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 3.5,
        pointHoverRadius: 6,
      },
      {
        label: 'Rata-Rata Suhu Lahan (°C)',
        data: trendChartData.temp,
        borderColor: '#d97706',
        backgroundColor: 'rgba(217, 119, 6, 0.06)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3,
      },
      {
        label: 'Jarak Ultrasonik (cm)',
        data: trendChartData.distance,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          boxWidth: 12,
          font: { size: 11, family: 'Plus Jakarta Sans' },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { size: 12, family: 'Plus Jakarta Sans', weight: 'bold' as const },
        bodyFont: { size: 11, family: 'Plus Jakarta Sans' },
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: '#f1f5f9' },
        ticks: { font: { size: 10, family: 'Plus Jakarta Sans' } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 10, family: 'Plus Jakarta Sans' } },
      },
    },
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
        <div>
          <h3 className="font-bold text-slate-800 text-sm sm:text-base">
            Tren Kelembaban, Suhu, & Jarak Ultrasonik
          </h3>
          <p className="text-xs text-slate-500">
            Pembacaan 24 Jam Terakhir dari Seluruh Stasiun Lahan Kalteng
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-1.5 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Komoditas</option>
            <option value="padi">Padi Food Estate</option>
            <option value="horti">Hortikultura (Cabai/Bawang)</option>
            <option value="sawit">Kelapa Sawit Rakyat</option>
          </select>
        </div>
      </div>
      <div className="pt-4 h-64 sm:h-80">
        <Line data={data} options={options} />
      </div>
    </div>
  );
};
