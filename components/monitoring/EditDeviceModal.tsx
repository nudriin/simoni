'use client';

import React, { useState, useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { Regency, Commodity, ProgramKalteng } from '@/types';

export const EditDeviceModal: React.FC = () => {
  const { selectedDeviceForEdit, setSelectedDeviceForEdit, updateDeviceMetadata, showToast } = useFarmStore();

  const [farmName, setFarmName] = useState('');
  const [owner, setOwner] = useState('');
  const [kabupaten, setKabupaten] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [crop, setCrop] = useState('');
  const [program, setProgram] = useState('');

  // Dynamic Master Collections
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [programs, setPrograms] = useState<ProgramKalteng[]>([]);

  // Fetch Master Data on mount
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [regRes, comRes, progRes] = await Promise.all([
          fetch('/api/master/regencies'),
          fetch('/api/master/commodities'),
          fetch('/api/programs'),
        ]);

        const [regData, comData, progData] = await Promise.all([
          regRes.json(),
          comRes.json(),
          progRes.json(),
        ]);

        if (regData.success && regData.regencies) setRegencies(regData.regencies);
        if (comData.success && comData.commodities) setCommodities(comData.commodities);
        if (progData.success && progData.programs) setPrograms(progData.programs);
      } catch (err) {
        console.warn('Gagal memuat referensi wilayah di EditDeviceModal:', err);
      }
    };

    fetchMasterData();
  }, []);

  // Helper to extract districts for selected Kabupaten
  const getDistrictsForKabupaten = (kabName: string) => {
    if (!kabName || regencies.length === 0) return [];
    const clean = kabName.replace(/^(Kabupaten|Kota|Kab\.)\s+/i, '').trim().toLowerCase();
    const found = regencies.find(
      (r) =>
        r.name.toLowerCase() === kabName.toLowerCase() ||
        r.name.toLowerCase().includes(clean) ||
        r.code.toLowerCase() === clean
    );
    return found?.districts || [];
  };

  const currentDistricts = getDistrictsForKabupaten(kabupaten);

  useEffect(() => {
    if (selectedDeviceForEdit) {
      setFarmName(selectedDeviceForEdit.farm_name || '');
      setOwner(selectedDeviceForEdit.owner || '');
      const initKab = selectedDeviceForEdit.kabupaten || 'Kabupaten Kapuas';
      setKabupaten(initKab);
      setKecamatan(selectedDeviceForEdit.kecamatan || '');
      setCrop(selectedDeviceForEdit.crop || 'Padi Inpari');
      setProgram(selectedDeviceForEdit.program || 'Program Food Estate Kapuas & Pulang Pisau 2026');
    }
  }, [selectedDeviceForEdit]);

  if (!selectedDeviceForEdit) return null;

  const handleKabupatenChange = (newKab: string) => {
    setKabupaten(newKab);
    const dists = getDistrictsForKabupaten(newKab);
    if (dists.length > 0) {
      setKecamatan(dists[0].name);
    } else {
      setKecamatan('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateDeviceMetadata(selectedDeviceForEdit.device_code, {
      farm_name: farmName,
      owner,
      kabupaten,
      kecamatan: kecamatan || 'Dadahup',
      crop,
      program,
    });

    showToast('Perangkat Diperbarui', `Data ${selectedDeviceForEdit.device_code} berhasil disimpan`, 'success');
    setSelectedDeviceForEdit(null);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg shadow-sm">
              <i className="fa-solid fa-pen-to-square"></i>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Edit Data Perangkat: <span className="font-mono text-emerald-600">{selectedDeviceForEdit.device_code}</span>
              </h3>
              <p className="text-xs text-slate-500">Perbarui identitas lahan, penanggung jawab, wilayah, dan komoditas</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedDeviceForEdit(null)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 flex items-center justify-center transition"
          >
            <i className="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Lahan / Blok Pertanian:
            </label>
            <input
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="Contoh: Lahan Padi Food Estate Blok A"
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Penanggung Jawab / Kelompok Tani (Poktan):
            </label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Contoh: Kelompok Tani Harapan Maju (Bpk. Mulyono)"
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kabupaten / Kota:
              </label>
              <select
                value={kabupaten}
                onChange={(e) => handleKabupatenChange(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
                required
              >
                {regencies.length > 0 ? (
                  regencies.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Kabupaten Kapuas">Kabupaten Kapuas</option>
                    <option value="Kabupaten Pulang Pisau">Kabupaten Pulang Pisau</option>
                    <option value="Kota Palangka Raya">Kota Palangka Raya</option>
                    <option value="Kabupaten Kotawaringin Timur">Kabupaten Kotawaringin Timur</option>
                    <option value="Kabupaten Kotawaringin Barat">Kabupaten Kotawaringin Barat</option>
                    <option value="Kabupaten Sukamara">Kabupaten Sukamara</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kecamatan:
              </label>
              <select
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
                required
              >
                {currentDistricts.length > 0 ? (
                  currentDistricts.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))
                ) : (
                  <option value={kecamatan || ''}>{kecamatan || '(Belum ada kecamatan)'}</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Komoditas Tanaman:
              </label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
                required
              >
                {commodities.length > 0 ? (
                  commodities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.category})
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Padi Inpari">Padi Inpari</option>
                    <option value="Cabai Rawit Merah">Cabai Rawit Merah</option>
                    <option value="Bawang Merah Kalteng">Bawang Merah Kalteng</option>
                    <option value="Kelapa Sawit Rakyat">Kelapa Sawit Rakyat</option>
                    <option value="Jagung Hibrida Bisi">Jagung Hibrida Bisi</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Program Strategis:
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
              >
                {programs.length > 0 ? (
                  programs.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Program Food Estate Kapuas & Pulang Pisau 2026">
                      Food Estate Kapuas & Pulang Pisau
                    </option>
                    <option value="Bantuan Modernisasi Hortikultura Kalteng">
                      Modernisasi Hortikultura
                    </option>
                    <option value="IoT Perkebunan Rakyat Kotim & Kobar">
                      Perkebunan Rakyat Kotim & Kobar
                    </option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={() => setSelectedDeviceForEdit(null)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-floppy-disk text-xs"></i>
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
