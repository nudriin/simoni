'use client';

import React, { useState, useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { Device } from '@/types';

export const EditDeviceModal: React.FC = () => {
  const { selectedDeviceForEdit, setSelectedDeviceForEdit, updateDeviceMetadata } = useFarmStore();

  const [farmName, setFarmName] = useState('');
  const [owner, setOwner] = useState('');
  const [kabupaten, setKabupaten] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [crop, setCrop] = useState('');
  const [program, setProgram] = useState('');

  useEffect(() => {
    if (selectedDeviceForEdit) {
      setFarmName(selectedDeviceForEdit.farm_name || '');
      setOwner(selectedDeviceForEdit.owner || '');
      setKabupaten(selectedDeviceForEdit.kabupaten || 'Kapuas');
      setKecamatan(selectedDeviceForEdit.kecamatan || '');
      setCrop(selectedDeviceForEdit.crop || 'Padi Inpari');
      setProgram(selectedDeviceForEdit.program || 'Food Estate Kapuas 2026');
    }
  }, [selectedDeviceForEdit]);

  if (!selectedDeviceForEdit) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    updateDeviceMetadata(selectedDeviceForEdit.device_code, {
      farm_name: farmName,
      owner,
      kabupaten,
      kecamatan,
      crop,
      program,
    });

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
                onChange={(e) => setKabupaten(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer"
                required
              >
                <option value="Kapuas">Kab. Kapuas</option>
                <option value="Pulang Pisau">Kab. Pulang Pisau</option>
                <option value="Palangka Raya">Kota Palangka Raya</option>
                <option value="Kotawaringin Timur">Kab. Kotawaringin Timur</option>
                <option value="Kotawaringin Barat">Kab. Kotawaringin Barat</option>
                <option value="Barito Utara">Kab. Barito Utara</option>
                <option value="Barito Selatan">Kab. Barito Selatan</option>
                <option value="Barito Timur">Kab. Barito Timur</option>
                <option value="Murung Raya">Kab. Murung Raya</option>
                <option value="Katingan">Kab. Katingan</option>
                <option value="Seruyan">Kab. Seruyan</option>
                <option value="Sukamara">Kab. Sukamara</option>
                <option value="Lamandau">Kab. Lamandau</option>
                <option value="Gunung Mas">Kab. Gunung Mas</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Kecamatan / Desa:
              </label>
              <input
                type="text"
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                placeholder="Contoh: Dadahup / Belanti Siam"
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Komoditas Tanaman:
              </label>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="Contoh: Padi Inpari / Cabai Rawit"
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Program Strategis:
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="Food Estate Kapuas 2026">Food Estate Kapuas 2026</option>
                <option value="Modernisasi Hortikultura Kalteng">Modernisasi Hortikultura</option>
                <option value="IoT Perkebunan Rakyat Kotim">Sawit & Perkebunan Rakyat</option>
                <option value="Mandiri Benih & Pangan">Mandiri Benih & Pangan</option>
                <option value="Riset Pertanian Lahan Gambut">Riset Lahan Gambut</option>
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
