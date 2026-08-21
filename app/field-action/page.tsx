'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { FieldChecklistItem } from '@/types';

export default function FieldActionPage() {
  const router = useRouter();
  const { alerts, fieldActionLogs, addFieldActionLog, updateAlertStatus, showAlertModal } = useFarmStore();

  const [selectedAlertId, setSelectedAlertId] = useState<string>('');
  const [officerName, setOfficerName] = useState('Budi Santoso, S.TP (PPL Kab. Kapuas)');
  const [checklistItems, setChecklistItems] = useState<FieldChecklistItem[]>([]);
  const [checkedState, setCheckedState] = useState<Record<string, boolean>>({});
  const [actionNote, setActionNote] = useState('');
  const [targetStatus, setTargetStatus] = useState<'resolved' | 'acknowledged'>('resolved');

  // Load Master Checklist Items
  useEffect(() => {
    fetch('/api/master/checklists')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.checklists) {
          const active = data.checklists.filter((item: FieldChecklistItem) => item.is_active);
          setChecklistItems(active);
          const initial: Record<string, boolean> = {};
          active.forEach((item: FieldChecklistItem) => {
            initial[item.code] = item.is_required || false;
          });
          setCheckedState(initial);
        }
      })
      .catch((err) => console.warn('Gagal memuat master checklist:', err));
  }, []);

  const activeAlerts = alerts.filter((a) => a.status !== 'resolved');

  const handleToggleChecklist = (code: string) => {
    setCheckedState((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let devCode = 'DV-001';
    let alertIdNum: number | undefined = undefined;

    if (selectedAlertId && selectedAlertId !== 'general') {
      alertIdNum = parseInt(selectedAlertId, 10);
      const targetAlert = alerts.find((a) => a.id === alertIdNum);
      if (targetAlert) {
        devCode = targetAlert.device_code;
        updateAlertStatus(alertIdNum, targetStatus, actionNote);
      }
    }

    // Prepare checklist summary for display
    const completedItems = checklistItems
      .filter((item) => checkedState[item.code])
      .map((item) => item.name);

    addFieldActionLog({
      alert_id: alertIdNum,
      device_code: devCode,
      officer_name: officerName,
      checklist: checkedState,
      notes: actionNote,
      status: targetStatus,
    });

    showAlertModal({
      type: 'success',
      title: 'Laporan Lapangan Tersimpan',
      subtitle: 'Buku Log Resmi Petugas PPL Dinas TPHP',
      badge: devCode,
      message: 'Laporan tindakan korektif fisik telah berhasil diverifikasi dan disimpan ke database MySQL.',
      details: [
        { label: 'Petugas Penanggung Jawab', value: officerName, color: 'emerald' },
        { label: 'Perangkat Sasaran', value: devCode, color: 'cyan' },
        { label: 'Tindakan Terlaksana', value: `${completedItems.length} dari ${checklistItems.length} Prosedur`, color: 'emerald' },
        { label: 'Status Penanganan', value: targetStatus.toUpperCase(), color: 'emerald' },
        { label: 'Catatan Tindakan', value: actionNote || 'Tindakan selesai.', color: 'slate' },
      ],
      primaryAction: {
        label: 'Kembali ke Pusat Alarm',
        onClick: () => router.push('/alerts'),
      },
    });

    setActionNote('');
  };

  return (
    <div className="space-y-6">
      {/* Workflow Form */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full uppercase tracking-wider">
              Modul Petugas Lapangan
            </span>
            <h3 className="font-bold text-slate-800 text-base mt-1">
              Checklist & Tindak Lanjut Kunjungan Lahan
            </h3>
            <p className="text-xs text-slate-500">
              Form verifikasi fisik kondisi sensor, irigasi, dan pemupukan di lapangan berbasis master checklist terpadu
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih Alarm / Perangkat Tugas:
              </label>
              <select
                value={selectedAlertId}
                onChange={(e) => setSelectedAlertId(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-emerald-500 cursor-pointer"
                required
              >
                <option value="">-- Pilih Insiden Terkait --</option>
                {activeAlerts.map((alt) => (
                  <option key={alt.id} value={alt.id}>
                    {alt.device_code} - {alt.farm_name} ({alt.type})
                  </option>
                ))}
                <option value="general">Laporan Rutin Mandiri (Tanpa Alarm)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Petugas Penanggung Jawab:
              </label>
              <input
                type="text"
                value={officerName}
                onChange={(e) => setOfficerName(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-emerald-500 font-medium"
                required
              />
            </div>
          </div>

          {/* DYNAMIC CHECKLIST SECTION */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-700">
                Checklist Kunjungan Lapangan (Master Prosedur):
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {checklistItems.filter((item) => checkedState[item.code]).length} / {checklistItems.length} Checklist Terpilih
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {checklistItems.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-start p-3 rounded-xl border transition cursor-pointer select-none ${
                    checkedState[item.code]
                      ? 'bg-emerald-50/70 border-emerald-400 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!!checkedState[item.code]}
                    onChange={() => handleToggleChecklist(item.code)}
                    className="w-4 h-4 text-emerald-600 rounded mr-2.5 mt-0.5 accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 line-clamp-1">{item.name}</span>
                      {item.is_required && (
                        <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 text-[9px] font-bold rounded flex-shrink-0">
                          Wajib
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                      {item.description || item.category}
                    </p>
                  </div>
                </label>
              ))}

              {checklistItems.length === 0 && (
                <div className="col-span-full p-4 text-center text-slate-400 text-xs italic">
                  Sedang memuat daftar checklist kunjungan lapangan...
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan Tindak Lanjut Lapangan:
            </label>
            <textarea
              rows={3}
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              placeholder="Tuliskan rincian tindakan korektif yang dilakukan di lahan (contoh: Mengaktifkan irigasi 45 menit, membersihkan probe sensor tanah dari kerak lumpur, menambah pupuk NPK)..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-emerald-500"
              required
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Foto Bukti Lapangan (Simulasi Upload):
              </label>
              <input
                type="file"
                accept="image/*"
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ubah Status Alarm Menjadi:
              </label>
              <select
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as any)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 font-bold text-emerald-700 focus:outline-none cursor-pointer"
              >
                <option value="resolved">RESOLVED (Masalah Selesai Ditangani)</option>
                <option value="acknowledged">ACKNOWLEDGED (Sedang Dalam Pemantauan)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-2"
          >
            <i className="fa-solid fa-paper-plane"></i>
            <span>Simpan Tindak Lanjut & Perbarui Status</span>
          </button>
        </form>
      </div>

      {/* History Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <i className="fa-solid fa-clock-rotate-left text-emerald-600"></i>
            <h4 className="font-bold text-slate-800 text-sm">Riwayat Tindak Lanjut Lapangan PPL</h4>
          </div>
          <span className="text-xs text-slate-500 font-mono">{fieldActionLogs.length} Laporan Tercatat</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-3">Waktu</th>
                <th className="p-3">Perangkat</th>
                <th className="p-3">Petugas</th>
                <th className="p-3">Checklist Terlaksana</th>
                <th className="p-3">Catatan Lapangan</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fieldActionLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 text-slate-500 font-mono text-[11px]">{log.created_at}</td>
                  <td className="p-3 font-bold font-mono text-emerald-700">{log.device_code}</td>
                  <td className="p-3 font-semibold text-slate-800">{log.officer_name}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {Object.entries(log.checklist || {}).map(([key, val]) =>
                        val ? (
                          <span
                            key={key}
                            className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-medium"
                          >
                            {key.replace(/^chk-?/i, '').replace(/_/g, ' ')}
                          </span>
                        ) : null
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-slate-700">{log.notes}</td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-full">
                      RESOLVED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
