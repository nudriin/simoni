'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { ProgramKalteng } from '@/types';

export default function ProgramsPage() {
  const { programs: storePrograms, setPrograms: setStorePrograms } = useFarmStore();
  const [livePrograms, setLivePrograms] = useState<ProgramKalteng[]>(storePrograms);

  useEffect(() => {
    fetch('/api/programs')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.programs) {
          setLivePrograms(data.programs);
          setStorePrograms(data.programs);
        }
      })
      .catch((err) => console.warn('Gagal load programs:', err));
  }, [setStorePrograms]);

  const displayPrograms = livePrograms.length > 0 ? livePrograms : storePrograms;

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-lg">
              <i className="fa-solid fa-hand-holding-hand"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Rekap Program Bantuan IoT Pertanian</h3>
              <p className="text-xs text-slate-500">
                Daftar alokasi perangkat sensor dan bantuan sarpras per kelompok tani Prov. Kalteng
              </p>
            </div>
          </div>

          <Link
            href="/master-data"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs rounded-xl border border-slate-200 transition shadow-2xs self-start sm:self-auto"
          >
            <i className="fa-solid fa-sliders text-xs"></i>
            <span>Kelola di Master Data</span>
          </Link>
        </div>

        <div className="space-y-3 mt-4">
          {displayPrograms.map((p: ProgramKalteng) => (
            <div
              key={p.id}
              className="p-5 border border-slate-200 rounded-2xl bg-slate-50 hover:bg-white hover:border-emerald-500 hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-slate-200 text-slate-700 font-bold font-mono text-[10px] rounded">
                    {p.code}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    APBD / APBN 2026
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{p.name}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                {p.budget_allocated && (
                  <div className="text-[11px] text-slate-500 pt-1">
                    Alokasi Anggaran: <strong className="text-slate-800">{p.budget_allocated}</strong>
                  </div>
                )}
              </div>

              <div className="flex flex-row md:flex-col justify-between items-end gap-2 text-right">
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <i className="fa-solid fa-microchip mr-1"></i> {p.active_devices} Stasiun Sensor
                </div>
                <div className="text-xs text-slate-500">
                  Target Lahan: <strong className="text-slate-800 font-bold">{p.target_ha}</strong>
                </div>
                {p.progress_pct !== undefined && (
                  <div className="w-32 bg-slate-200 h-2 rounded-full overflow-hidden mt-1 hidden md:block">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{ width: `${p.progress_pct}%` }}
                    ></div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
