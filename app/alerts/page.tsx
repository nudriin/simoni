'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { AlertItem } from '@/types';

export default function AlertsPage() {
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'acknowledged' | 'resolved'>('all');
  const { alerts, updateAlertStatus, showAlertModal, showToast } = useFarmStore();

  const filteredAlerts = alerts.filter((alt) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'acknowledged') return alt.status === 'acknowledged' || alt.status === 'in_progress';
    return alt.status === statusFilter;
  });

  const sendWhatsAppSim = (deviceCode: string, alertType: string) => {
    showAlertModal({
      type: 'success',
      title: 'WhatsApp Gateway Broadcast',
      subtitle: 'Integrasi Resmi Wazap.id Dinas Pertanian',
      badge: 'wazap.id',
      message: 'Notifikasi darurat berhasil dipancarkan ke smartphone Petugas PPL Lapangan binaan.',
      details: [
        { label: 'Kode Perangkat', value: deviceCode, color: 'cyan' },
        { label: 'Kategori Peringatan', value: alertType, color: 'red', highlight: true },
        { label: 'Gateway Provider', value: 'Wazap.id Multi-Device', color: 'emerald' },
        { label: 'Waktu Pancar', value: `${new Date().toLocaleTimeString('id-ID')} WIB`, color: 'slate' },
      ],
      primaryAction: {
        label: 'Tutup & Pantau SLA',
      },
    });
  };

  const handleResolve = (id: number) => {
    updateAlertStatus(id, 'resolved', 'Ditandai selesai secara manual dari Alert Center.');
    showToast('Tiket Selesai', 'Tiket insiden berhasil diperbarui menjadi RESOLVED.', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation text-red-500"></i>
            <span>Alert Center & Gateway Notifikasi WhatsApp</span>
          </h3>
          <p className="text-xs text-slate-500">
            Pusat penanganan alarm ambang batas sensor & integrasi wazap.id ke PPL
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-medium">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status (New, Ack, Resolved)</option>
            <option value="new">Status Baru (New)</option>
            <option value="acknowledged">Diproses (Acknowledged)</option>
            <option value="resolved">Selesai (Resolved)</option>
          </select>
        </div>
      </div>

      {/* Alert Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAlerts.length === 0 ? (
          <div className="col-span-2 bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
            <i className="fa-solid fa-circle-check text-4xl text-emerald-500 mb-2"></i>
            <div className="font-bold text-slate-700">Tidak ada alarm aktif</div>
            <p className="text-xs mt-1">Semua stasiun IoT dan kondisi lahan dalam parameter normal.</p>
          </div>
        ) : (
          filteredAlerts.map((alt: AlertItem) => {
            const borderClass =
              alt.severity === 'critical' ? 'border-l-4 border-l-red-600' : 'border-l-4 border-l-amber-500';

            const severityBadge =
              alt.severity === 'critical' ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700">
                  CRITICAL
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">
                  WARNING
                </span>
              );

            return (
              <div
                key={alt.id}
                className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm ${borderClass} space-y-3 flex flex-col justify-between hover:shadow-md transition`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-slate-800">
                      {alt.device_code} - {alt.farm_name}
                    </span>
                    {severityBadge}
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{alt.type}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alt.message}</p>

                  <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                    <span>
                      <i className="fa-solid fa-clock mr-1"></i> {alt.triggered_at}
                    </span>
                    <span>
                      <i className="fa-solid fa-user mr-1"></i> {alt.assigned_to || 'PPL Lapangan'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2 justify-between items-center border-t border-slate-50">
                  <button
                    onClick={() => sendWhatsAppSim(alt.device_code, alt.type)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center space-x-1.5 shadow-sm transition"
                  >
                    <i className="fa-brands fa-whatsapp text-sm"></i>
                    <span>Kirim WA Alert (wazap.id)</span>
                  </button>

                  <div className="flex space-x-2">
                    {alt.status !== 'resolved' ? (
                      <>
                        <Link
                          href="/field-action"
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition"
                        >
                          Form PPL
                        </Link>
                        <button
                          onClick={() => handleResolve(alt.id)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg shadow-sm transition"
                        >
                          Tandai Selesai
                        </button>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <i className="fa-solid fa-circle-check"></i> Selesai
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
