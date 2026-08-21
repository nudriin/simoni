'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import {
  Regency,
  Commodity,
  CommodityCategory,
  FarmerGroup,
  Device,
  District,
  ProgramKalteng,
  FieldChecklistItem,
} from '@/types';

type MasterTab = 'wilayah' | 'komoditas' | 'kategori' | 'checklist' | 'program' | 'perangkat' | 'poktan';

export default function MasterDataPage() {
  const [activeTab, setActiveTab] = useState<MasterTab>('wilayah');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Master Data Collections
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [commodityCategories, setCommodityCategories] = useState<CommodityCategory[]>([]);
  const [checklists, setChecklists] = useState<FieldChecklistItem[]>([]);
  const [farmerGroups, setFarmerGroups] = useState<FarmerGroup[]>([]);
  const [masterPrograms, setMasterPrograms] = useState<ProgramKalteng[]>([]);
  const { devices, setDevices, showAlertModal, showToast, setSelectedDeviceForEdit } = useFarmStore();

  // Modals for Regency
  const [showRegencyModal, setShowRegencyModal] = useState(false);
  const [editRegency, setEditRegency] = useState<Regency | null>(null);
  const [regCode, setRegCode] = useState('');
  const [regName, setRegName] = useState('');
  const [regType, setRegType] = useState('Kabupaten');
  const [regLat, setRegLat] = useState('-2.3333');
  const [regLng, setRegLng] = useState('114.6167');
  const [regArea, setRegArea] = useState('');
  const [newDistrictName, setNewDistrictName] = useState('');

  // Modals for District (Kecamatan)
  const [showDistrictModal, setShowDistrictModal] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);
  const [districtInputName, setDistrictInputName] = useState('');
  const [targetRegencyForDistrict, setTargetRegencyForDistrict] = useState<Regency | null>(null);

  // Modals for Commodity Category
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editCategory, setEditCategory] = useState<CommodityCategory | null>(null);
  const [catCode, setCatCode] = useState('');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('fa-seedling');

  // Modals for Commodity
  const [showCommodityModal, setShowCommodityModal] = useState(false);
  const [editCommodity, setEditCommodity] = useState<Commodity | null>(null);
  const [comCode, setComCode] = useState('');
  const [comName, setComName] = useState('');
  const [comCategory, setComCategory] = useState('Tanaman Pangan');
  const [comCategoryId, setComCategoryId] = useState<number | undefined>(undefined);
  const [comMinMoist, setComMinMoist] = useState('40.0');
  const [comMaxMoist, setComMaxMoist] = useState('70.0');
  const [comMaxTemp, setComMaxTemp] = useState('33.0');
  const [comIdealEc, setComIdealEc] = useState('1.8');
  const [comIcon, setComIcon] = useState('fa-seedling');

  // Modals for Checklist Kunjungan Lapangan
  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const [editChecklist, setEditChecklist] = useState<FieldChecklistItem | null>(null);
  const [chkCode, setChkCode] = useState('');
  const [chkName, setChkName] = useState('');
  const [chkCategory, setChkCategory] = useState('Hardware & Sensor');
  const [chkDesc, setChkDesc] = useState('');
  const [chkIcon, setChkIcon] = useState('fa-square-check');
  const [chkIsRequired, setChkIsRequired] = useState(false);
  const [chkIsActive, setChkIsActive] = useState(true);

  // Modals for Program Bantuan & Strategis
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [editProgram, setEditProgram] = useState<ProgramKalteng | null>(null);
  const [progCode, setProgCode] = useState('');
  const [progName, setProgName] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [progTargetHa, setProgTargetHa] = useState('');
  const [progBudget, setProgBudget] = useState('');
  const [progProgressPct, setProgProgressPct] = useState('0');

  // Modals for Device
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [devFarmName, setDevFarmName] = useState('');
  const [devOwner, setDevOwner] = useState('');
  const [devKab, setDevKab] = useState('Kabupaten Kapuas');
  const [devKec, setDevKec] = useState('Dadahup');
  const [devCrop, setDevCrop] = useState('Padi Inpari');
  const [devLat, setDevLat] = useState('-2.3333');
  const [devLng, setDevLng] = useState('114.6167');

  // Modals for Poktan
  const [showPoktanModal, setShowPoktanModal] = useState(false);
  const [editPoktan, setEditPoktan] = useState<FarmerGroup | null>(null);
  const [poktanName, setPoktanName] = useState('');
  const [poktanLeader, setPoktanLeader] = useState('');
  const [poktanPhone, setPoktanPhone] = useState('');
  const [poktanKab, setPoktanKab] = useState('Kabupaten Kapuas');
  const [poktanKec, setPoktanKec] = useState('Dadahup');
  const [poktanMembers, setPoktanMembers] = useState('15');

  // Helper function to find districts for any given kabupaten name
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

  // Load all master collections
  const loadMasterData = useCallback(async () => {
    setLoading(true);
    try {
      const [regRes, comRes, catRes, chkRes, fgRes, progRes, devRes] = await Promise.all([
        fetch('/api/master/regencies'),
        fetch('/api/master/commodities'),
        fetch('/api/master/commodity-categories'),
        fetch('/api/master/checklists'),
        fetch('/api/master/farmer-groups'),
        fetch('/api/programs'),
        fetch('/api/devices'),
      ]);

      const [regData, comData, catData, chkData, fgData, progData, devData] = await Promise.all([
        regRes.json(),
        comRes.json(),
        catRes.json(),
        chkRes.json(),
        fgRes.json(),
        progRes.json(),
        devRes.json(),
      ]);

      if (regData.success && regData.regencies) setRegencies(regData.regencies);
      if (comData.success && comData.commodities) setCommodities(comData.commodities);
      if (catData.success && catData.categories) setCommodityCategories(catData.categories);
      if (chkData.success && chkData.checklists) setChecklists(chkData.checklists);
      if (fgData.success && fgData.farmer_groups) setFarmerGroups(fgData.farmer_groups);
      if (progData.success && progData.programs) setMasterPrograms(progData.programs);
      if (devData.success && devData.devices) setDevices(devData.devices);
    } catch (err) {
      console.warn('Gagal load master data:', err);
    } finally {
      setLoading(false);
    }
  }, [setDevices]);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

  // ================= CRUD HANDLERS: WILAYAH (REGENCY) =================
  const handleSaveRegency = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editRegency;
      const res = await fetch('/api/master/regencies', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editRegency?.id,
          code: regCode,
          name: regName,
          type: regType,
          lat: parseFloat(regLat),
          lng: parseFloat(regLng),
          total_area_ha: regArea,
          new_district: newDistrictName || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowRegencyModal(false);
        setEditRegency(null);
        setNewDistrictName('');
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteRegency = (r: Regency) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Wilayah?',
      subtitle: r.name,
      message: `Apakah Anda yakin ingin menghapus data wilayah ${r.name} beserta seluruh kecamatannya?`,
      primaryAction: {
        label: 'Ya, Hapus',
        onClick: async () => {
          const res = await fetch(`/api/master/regencies?id=${r.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Wilayah Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: KECAMATAN (DISTRICT) =================
  const handleOpenAddDistrict = (reg: Regency) => {
    setSelectedDistrict(null);
    setTargetRegencyForDistrict(reg);
    setDistrictInputName('');
    setShowDistrictModal(true);
  };

  const handleOpenEditDistrict = (reg: Regency, dist: District) => {
    setSelectedDistrict(dist);
    setTargetRegencyForDistrict(reg);
    setDistrictInputName(dist.name);
    setShowDistrictModal(true);
  };

  const handleSaveDistrict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!districtInputName.trim() || !targetRegencyForDistrict) return;

    try {
      const isEdit = !!selectedDistrict;
      const res = await fetch('/api/master/districts', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedDistrict?.id,
          regency_id: targetRegencyForDistrict.id,
          name: districtInputName.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowDistrictModal(false);
        setSelectedDistrict(null);
        setDistrictInputName('');
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteDistrict = (dist: District, regName?: string) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Kecamatan?',
      subtitle: `${dist.name} (${regName || 'Wilayah'})`,
      message: `Apakah Anda yakin ingin menghapus kecamatan "${dist.name}"?`,
      primaryAction: {
        label: 'Ya, Hapus Kecamatan',
        onClick: async () => {
          try {
            const res = await fetch(`/api/master/districts?id=${dist.id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
              showToast('Kecamatan Dihapus', data.message, 'info');
              setShowDistrictModal(false);
              setSelectedDistrict(null);
              loadMasterData();
            } else {
              showToast('Gagal', data.message, 'error');
            }
          } catch (err: any) {
            showToast('Error', err.message, 'error');
          }
        },
      },
    });
  };

  const handleAddDistrictInModal = async () => {
    if (!newDistrictName.trim() || !editRegency) return;
    try {
      const res = await fetch('/api/master/districts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regency_id: editRegency.id,
          name: newDistrictName.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Kecamatan Ditambahkan', data.message, 'success');
        setNewDistrictName('');
        const regRes = await fetch('/api/master/regencies');
        const regData = await regRes.json();
        if (regData.success && regData.regencies) {
          setRegencies(regData.regencies);
          const current = regData.regencies.find((r: Regency) => r.id === editRegency.id);
          if (current) setEditRegency(current);
        }
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  // ================= CRUD HANDLERS: KATEGORI KOMODITAS =================
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editCategory;
      const res = await fetch('/api/master/commodity-categories', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editCategory?.id,
          code: catCode,
          name: catName,
          description: catDesc,
          icon: catIcon,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowCategoryModal(false);
        setEditCategory(null);
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteCategory = (cat: CommodityCategory) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Kategori Komoditas?',
      subtitle: cat.name,
      message: `Apakah Anda yakin ingin menghapus kategori "${cat.name}"? Komoditas yang terhubung akan beralih ke tanpa kategori.`,
      primaryAction: {
        label: 'Ya, Hapus Kategori',
        onClick: async () => {
          const res = await fetch(`/api/master/commodity-categories?id=${cat.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Kategori Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: KOMODITAS =================
  const handleSaveCommodity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editCommodity;
      const res = await fetch('/api/master/commodities', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editCommodity?.id,
          code: comCode,
          name: comName,
          category: comCategory,
          category_id: comCategoryId,
          min_moisture_ideal: parseFloat(comMinMoist),
          max_moisture_ideal: parseFloat(comMaxMoist),
          max_temp_ideal: parseFloat(comMaxTemp),
          ideal_ec_nutrient: parseFloat(comIdealEc),
          icon: comIcon,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowCommodityModal(false);
        setEditCommodity(null);
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteCommodity = (c: Commodity) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Komoditas?',
      subtitle: c.name,
      message: `Apakah Anda yakin ingin menghapus komoditas ${c.name}?`,
      primaryAction: {
        label: 'Ya, Hapus',
        onClick: async () => {
          const res = await fetch(`/api/master/commodities?id=${c.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Komoditas Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: CHECKLIST LAPANGAN =================
  const handleSaveChecklist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editChecklist;
      const res = await fetch('/api/master/checklists', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editChecklist?.id,
          code: chkCode,
          name: chkName,
          category: chkCategory,
          description: chkDesc,
          icon: chkIcon,
          is_required: chkIsRequired,
          is_active: chkIsActive,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowChecklistModal(false);
        setEditChecklist(null);
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteChecklist = (chk: FieldChecklistItem) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Item Checklist?',
      subtitle: chk.name,
      message: `Apakah Anda yakin ingin menghapus item checklist "${chk.name}"?`,
      primaryAction: {
        label: 'Ya, Hapus Checklist',
        onClick: async () => {
          const res = await fetch(`/api/master/checklists?id=${chk.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Checklist Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: PROGRAM BANTUAN =================
  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editProgram;
      const res = await fetch('/api/programs', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editProgram?.id,
          code: progCode,
          name: progName,
          description: progDesc,
          target_ha: progTargetHa,
          budget_allocated: progBudget,
          progress_pct: parseFloat(progProgressPct || '0'),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowProgramModal(false);
        setEditProgram(null);
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteProgram = (p: ProgramKalteng) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Program Bantuan?',
      subtitle: p.name,
      message: `Apakah Anda yakin ingin menghapus program "${p.name}"? Perangkat yang terhubung akan dilepaskan dari alokasi program ini.`,
      primaryAction: {
        label: 'Ya, Hapus Program',
        onClick: async () => {
          const res = await fetch(`/api/programs?id=${p.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Program Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: PERANGKAT =================
  const handleSaveDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/devices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_code: devCode,
          farm_name: devFarmName,
          owner: devOwner,
          kabupaten: devKab,
          kecamatan: devKec,
          crop: devCrop,
          lat: parseFloat(devLat),
          lng: parseFloat(devLng),
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Perangkat Ditambahkan', data.message, 'success');
        setShowDeviceModal(false);
        setDevCode('');
        setDevFarmName('');
        setDevOwner('');
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteDevice = (d: Device) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Perangkat Sensor?',
      subtitle: `${d.device_code} - ${d.farm_name}`,
      message: `Apakah Anda yakin ingin menghapus perangkat ${d.device_code} dari inventaris sistem?`,
      primaryAction: {
        label: 'Ya, Hapus Perangkat',
        onClick: async () => {
          const res = await fetch(`/api/devices?device_code=${d.device_code}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Perangkat Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // ================= CRUD HANDLERS: POKTAN =================
  const handleSavePoktan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const isEdit = !!editPoktan;
      const res = await fetch('/api/master/farmer-groups', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editPoktan?.id,
          name: poktanName,
          leader_name: poktanLeader,
          phone: poktanPhone,
          kabupaten: poktanKab,
          kecamatan: poktanKec,
          total_members: poktanMembers,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Berhasil', data.message, 'success');
        setShowPoktanModal(false);
        setEditPoktan(null);
        loadMasterData();
      } else {
        showToast('Gagal', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeletePoktan = (fg: FarmerGroup) => {
    showAlertModal({
      type: 'warning',
      title: 'Hapus Kelompok Tani?',
      subtitle: fg.name,
      message: `Apakah Anda yakin ingin menghapus data ${fg.name}?`,
      primaryAction: {
        label: 'Ya, Hapus',
        onClick: async () => {
          const res = await fetch(`/api/master/farmer-groups?id=${fg.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showToast('Poktan Dihapus', data.message, 'info');
            loadMasterData();
          }
        },
      },
    });
  };

  // Filtered queries
  const filteredRegencies = regencies.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.districts?.some((d) => d.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredCategories = commodityCategories.filter(
    (cat) =>
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredCommodities = commodities.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredChecklists = checklists.filter(
    (chk) =>
      chk.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chk.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chk.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (chk.description && chk.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredPrograms = masterPrograms.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDevices = devices.filter(
    (d) =>
      d.device_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.farm_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.kabupaten.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.crop.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFarmerGroups = farmerGroups.filter(
    (fg) =>
      fg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fg.leader_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fg.kabupaten.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dynamic districts based on selected Kabupaten in form modals
  const availablePoktanDistricts = getDistrictsForKabupaten(poktanKab);
  const availableDevDistricts = getDistrictsForKabupaten(devKab);

  return (
    <div className="space-y-5">
      {/* Executive Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-5 rounded-2xl text-white shadow-lg border border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-2xl border border-emerald-500/30">
            <i className="fa-solid fa-database"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold">Pusat Pengelolaan Master Data Terpadu</h2>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold rounded-full border border-emerald-500/30">
                MySQL DB
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Administrasi wilayah Kalteng, komoditas, checklist kunjungan lapangan, program bantuan, inventaris IoT, dan poktan
            </p>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="flex items-center gap-3 text-xs">
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-center">
            <span className="text-[10px] text-slate-400 block">Wilayah</span>
            <span className="font-bold text-emerald-400 text-sm">{regencies.length} Kab/Kota</span>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-center">
            <span className="text-[10px] text-slate-400 block">Checklist</span>
            <span className="font-bold text-blue-400 text-sm">{checklists.length} Item</span>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-center">
            <span className="text-[10px] text-slate-400 block">Komoditas</span>
            <span className="font-bold text-cyan-400 text-sm">{commodities.length} Jenis</span>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-center">
            <span className="text-[10px] text-slate-400 block">Perangkat</span>
            <span className="font-bold text-emerald-400 text-sm">{devices.length} Unit</span>
          </div>
        </div>
      </div>

      {/* Tabs & Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => {
              setActiveTab('wilayah');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'wilayah'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-map-location-dot"></i>
            <span>1. Wilayah ({regencies.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('komoditas');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'komoditas'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-seedling"></i>
            <span>2. Komoditas ({commodities.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('kategori');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'kategori'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-tags text-purple-600"></i>
            <span>3. Kategori ({commodityCategories.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('checklist');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'checklist'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-list-check text-blue-600"></i>
            <span>4. Checklist Lapangan ({checklists.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('program');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'program'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-hand-holding-hand text-amber-600"></i>
            <span>5. Program ({masterPrograms.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('perangkat');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'perangkat'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-microchip"></i>
            <span>6. Perangkat ({devices.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('poktan');
              setSearchQuery('');
            }}
            className={`px-3 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5 ${
              activeTab === 'poktan'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <i className="fa-solid fa-users"></i>
            <span>7. Poktan ({farmerGroups.length})</span>
          </button>
        </div>

        {/* Search & Add Action */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari data..."
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg pl-3 pr-8 py-2 w-36 sm:w-48 focus:outline-none focus:border-emerald-500"
            />
            <i className="fa-solid fa-magnifying-glass absolute right-2.5 top-2.5 text-xs text-slate-400"></i>
          </div>

          {activeTab === 'wilayah' && (
            <button
              onClick={() => {
                setEditRegency(null);
                setRegCode('');
                setRegName('');
                setRegType('Kabupaten');
                setRegLat('-2.3333');
                setRegLng('114.6167');
                setRegArea('');
                setNewDistrictName('');
                setShowRegencyModal(true);
              }}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Wilayah</span>
            </button>
          )}

          {activeTab === 'komoditas' && (
            <button
              onClick={() => {
                setEditCommodity(null);
                setComCode('');
                setComName('');
                const defaultCat = commodityCategories[0]?.name || 'Tanaman Pangan';
                setComCategory(defaultCat);
                setComCategoryId(commodityCategories[0]?.id);
                setComMinMoist('40.0');
                setComMaxMoist('70.0');
                setComMaxTemp('33.0');
                setComIdealEc('1.8');
                setComIcon('fa-seedling');
                setShowCommodityModal(true);
              }}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Komoditas</span>
            </button>
          )}

          {activeTab === 'kategori' && (
            <button
              onClick={() => {
                setEditCategory(null);
                setCatCode('');
                setCatName('');
                setCatDesc('');
                setCatIcon('fa-seedling');
                setShowCategoryModal(true);
              }}
              className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Kategori</span>
            </button>
          )}

          {activeTab === 'checklist' && (
            <button
              onClick={() => {
                setEditChecklist(null);
                setChkCode(`CHK-0${checklists.length + 1}`);
                setChkName('');
                setChkCategory('Hardware & Sensor');
                setChkDesc('');
                setChkIcon('fa-square-check');
                setChkIsRequired(false);
                setChkIsActive(true);
                setShowChecklistModal(true);
              }}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Checklist</span>
            </button>
          )}

          {activeTab === 'program' && (
            <button
              onClick={() => {
                setEditProgram(null);
                setProgCode(`PRG-${new Date().getFullYear()}-0${masterPrograms.length + 1}`);
                setProgName('');
                setProgDesc('');
                setProgTargetHa('500 Ha');
                setProgBudget('Rp 750.000.000');
                setProgProgressPct('50');
                setShowProgramModal(true);
              }}
              className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Program</span>
            </button>
          )}

          {activeTab === 'perangkat' && (
            <button
              onClick={() => {
                const initKab = regencies[0]?.name || 'Kabupaten Kapuas';
                const dists = getDistrictsForKabupaten(initKab);
                setDevCode(`DV-${String(devices.length + 1).padStart(3, '0')}`);
                setDevFarmName('');
                setDevOwner('Kelompok Tani Binaan');
                setDevKab(initKab);
                setDevKec(dists[0]?.name || 'Dadahup');
                setDevCrop('Padi Inpari');
                setDevLat(String(regencies[0]?.lat ?? -2.3333));
                setDevLng(String(regencies[0]?.lng ?? 114.6167));
                setShowDeviceModal(true);
              }}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Daftar Perangkat Baru</span>
            </button>
          )}

          {activeTab === 'poktan' && (
            <button
              onClick={() => {
                const initKab = regencies[0]?.name || 'Kabupaten Kapuas';
                const dists = getDistrictsForKabupaten(initKab);
                setEditPoktan(null);
                setPoktanName('');
                setPoktanLeader('');
                setPoktanPhone('');
                setPoktanKab(initKab);
                setPoktanKec(dists[0]?.name || 'Dadahup');
                setPoktanMembers('15');
                setShowPoktanModal(true);
              }}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <i className="fa-solid fa-plus text-[10px]"></i>
              <span>Tambah Poktan</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= TAB 1: WILAYAH ADMINISTRATIF & KECAMATAN ================= */}
      {activeTab === 'wilayah' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode</th>
                  <th className="p-3">Nama Kabupaten / Kota</th>
                  <th className="p-3">Tipe</th>
                  <th className="p-3">Koordinat GIS</th>
                  <th className="p-3">Luas Wilayah</th>
                  <th className="p-3">
                    <div className="flex items-center justify-between">
                      <span>Daftar Kecamatan Binaan (Klik untuk Edit)</span>
                      <span className="text-[9px] font-normal text-slate-500 lowercase">
                        *klik chip untuk ubah nama/hapus
                      </span>
                    </div>
                  </th>
                  <th className="p-3 text-center">Stasiun IoT</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRegencies.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      Tidak ada wilayah yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredRegencies.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-emerald-700">{r.code}</td>
                      <td className="p-3 font-bold text-slate-900">{r.name}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-semibold border border-slate-200">
                          {r.type}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                      </td>
                      <td className="p-3 text-slate-600 font-medium">{r.total_area_ha || '-'}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-1.5 max-w-md">
                          {r.districts && r.districts.length > 0 ? (
                            r.districts.map((d) => (
                              <button
                                key={d.id}
                                onClick={() => handleOpenEditDistrict(r, d)}
                                title="Klik untuk edit/hapus nama kecamatan ini"
                                className="group px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 hover:border-emerald-500 rounded-lg text-[11px] font-medium transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
                              >
                                <span>{d.name}</span>
                                <i className="fa-solid fa-pen text-[9px] text-emerald-600 opacity-60 group-hover:opacity-100"></i>
                              </button>
                            ))
                          ) : (
                            <span className="text-slate-400 italic text-[10px]">Belum ada kecamatan</span>
                          )}

                          <button
                            onClick={() => handleOpenAddDistrict(r)}
                            title={`Tambah kecamatan baru ke ${r.name}`}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-emerald-600 text-slate-600 hover:text-white border border-dashed border-slate-300 hover:border-emerald-600 rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <i className="fa-solid fa-plus text-[8px]"></i>
                            <span>Tambah</span>
                          </button>
                        </div>
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-emerald-700">
                        {r.device_count || 0} Unit
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditRegency(r);
                              setRegCode(r.code);
                              setRegName(r.name);
                              setRegType(r.type);
                              setRegLat(String(r.lat));
                              setRegLng(String(r.lng));
                              setRegArea(r.total_area_ha || '');
                              setNewDistrictName('');
                              setShowRegencyModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteRegency(r)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: KOMODITAS PERTANIAN ================= */}
      {activeTab === 'komoditas' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode</th>
                  <th className="p-3">Nama Komoditas</th>
                  <th className="p-3">Kategori Master</th>
                  <th className="p-3 text-center">Kelembaban Ideal (%)</th>
                  <th className="p-3 text-center">Suhu Max Peringatan (°C)</th>
                  <th className="p-3 text-center">Target EC Nutrisi</th>
                  <th className="p-3 text-center">Jumlah Lahan</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCommodities.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      Tidak ada komoditas yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredCommodities.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-cyan-700">{c.code}</td>
                      <td className="p-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <i className={`fa-solid ${c.icon || 'fa-seedling'} text-emerald-600`}></i>
                          <span>{c.name}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-purple-50 text-purple-800 rounded text-[10px] font-semibold border border-purple-200">
                          {c.category}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-emerald-700">
                        {c.min_moisture_ideal}% - {c.max_moisture_ideal}%
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-amber-700">
                        &lt; {c.max_temp_ideal} °C
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-sky-700">
                        {c.ideal_ec_nutrient} mS/cm
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-slate-800">
                        {c.device_count || 0} Titik
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditCommodity(c);
                              setComCode(c.code);
                              setComName(c.name);
                              setComCategory(c.category);
                              setComCategoryId(c.category_id || undefined);
                              setComMinMoist(String(c.min_moisture_ideal));
                              setComMaxMoist(String(c.max_moisture_ideal));
                              setComMaxTemp(String(c.max_temp_ideal));
                              setComIdealEc(String(c.ideal_ec_nutrient));
                              setComIcon(c.icon || 'fa-seedling');
                              setShowCommodityModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCommodity(c)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: KATEGORI KOMODITAS ================= */}
      {activeTab === 'kategori' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode Kategori</th>
                  <th className="p-3">Nama Kategori</th>
                  <th className="p-3">Ikon</th>
                  <th className="p-3">Deskripsi / Ruang Lingkup</th>
                  <th className="p-3 text-center">Komoditas Terdaftar</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      Tidak ada kategori komoditas yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-purple-700">{cat.code}</td>
                      <td className="p-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center text-xs">
                            <i className={`fa-solid ${cat.icon || 'fa-seedling'}`}></i>
                          </span>
                          <span>{cat.name}</span>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        <code>{cat.icon || 'fa-seedling'}</code>
                      </td>
                      <td className="p-3 text-slate-600 max-w-md">{cat.description || '-'}</td>
                      <td className="p-3 text-center font-bold font-mono text-purple-700">
                        {cat.commodity_count || 0} Jenis Tanaman
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditCategory(cat);
                              setCatCode(cat.code);
                              setCatName(cat.name);
                              setCatDesc(cat.description || '');
                              setCatIcon(cat.icon || 'fa-seedling');
                              setShowCategoryModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: CHECKLIST LAPANGAN (BARU!) ================= */}
      {activeTab === 'checklist' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode</th>
                  <th className="p-3">Nama Tindakan Checklist</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Deskripsi Prosedur</th>
                  <th className="p-3 text-center">Wajib?</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredChecklists.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      Tidak ada item checklist yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredChecklists.map((chk) => (
                    <tr key={chk.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-blue-700">{chk.code}</td>
                      <td className="p-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center text-xs">
                            <i className={`fa-solid ${chk.icon || 'fa-square-check'}`}></i>
                          </span>
                          <span>{chk.name}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-semibold border border-slate-200">
                          {chk.category}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600 max-w-md">{chk.description || '-'}</td>
                      <td className="p-3 text-center">
                        {chk.is_required ? (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px] font-bold">
                            Mandatori
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px]">
                            Opsional
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                            chk.is_active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {chk.is_active ? 'AKTIF' : 'NON-AKTIF'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditChecklist(chk);
                              setChkCode(chk.code);
                              setChkName(chk.name);
                              setChkCategory(chk.category);
                              setChkDesc(chk.description || '');
                              setChkIcon(chk.icon || 'fa-square-check');
                              setChkIsRequired(chk.is_required);
                              setChkIsActive(chk.is_active);
                              setShowChecklistModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteChecklist(chk)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 5: PROGRAM BANTUAN ================= */}
      {activeTab === 'program' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode Program</th>
                  <th className="p-3">Nama Agenda / Program Bantuan</th>
                  <th className="p-3">Target Lahan</th>
                  <th className="p-3">Pagu Anggaran</th>
                  <th className="p-3">Realisasi Progress</th>
                  <th className="p-3 text-center">Stasiun IoT</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPrograms.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      Tidak ada program bantuan yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredPrograms.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-amber-700">{p.code}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-500 max-w-md line-clamp-1">{p.desc}</div>
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{p.target_ha}</td>
                      <td className="p-3 font-mono font-bold text-emerald-700">
                        {p.budget_allocated || '-'}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full"
                              style={{ width: `${p.progress_pct || 0}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-bold font-mono text-slate-700">
                            {p.progress_pct || 0}%
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-emerald-700">
                        {p.active_devices || 0} Stasiun
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              setEditProgram(p);
                              setProgCode(p.code);
                              setProgName(p.name);
                              setProgDesc(p.desc);
                              setProgTargetHa(p.target_ha || '');
                              setProgBudget(p.budget_allocated || '');
                              setProgProgressPct(String(p.progress_pct || 0));
                              setShowProgramModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProgram(p)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 6: INVENTARIS PERANGKAT IOT ================= */}
      {activeTab === 'perangkat' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Kode Device</th>
                  <th className="p-3">Nama Lahan & Poktan</th>
                  <th className="p-3">Wilayah (Kab / Kec)</th>
                  <th className="p-3">Komoditas</th>
                  <th className="p-3">Koordinat GIS</th>
                  <th className="p-3">Versi Firmware</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDevices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      Tidak ada perangkat yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredDevices.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-mono font-bold text-emerald-700">{d.device_code}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{d.farm_name}</div>
                        <div className="text-[10px] text-slate-400">{d.owner}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">{d.kabupaten}</div>
                        <div className="text-[10px] text-slate-400">{d.kecamatan}</div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] border border-slate-200 font-medium">
                          {d.crop}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-[11px] text-slate-500">
                        {d.lat.toFixed(4)}, {d.lng.toFixed(4)}
                      </td>
                      <td className="p-3 font-mono text-[11px] font-bold text-cyan-700">
                        v{d.firmware_version || '1.0.1'}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2.5 py-1 font-bold text-[10px] rounded-full ${
                            d.status === 'normal'
                              ? 'bg-emerald-100 text-emerald-700'
                              : d.status === 'warning'
                              ? 'bg-amber-100 text-amber-700'
                              : d.status === 'critical'
                              ? 'bg-red-100 text-red-700 animate-pulse'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {d.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setSelectedDeviceForEdit(d)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteDevice(d)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 7: KELOMPOK TANI ================= */}
      {activeTab === 'poktan' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-3">Nama Kelompok Tani</th>
                  <th className="p-3">Ketua Penanggung Jawab</th>
                  <th className="p-3">Kontak WhatsApp</th>
                  <th className="p-3">Wilayah Kabupaten / Kecamatan</th>
                  <th className="p-3 text-center">Jumlah Anggota</th>
                  <th className="p-3 text-center">Stasiun IoT</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFarmerGroups.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      Tidak ada kelompok tani yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredFarmerGroups.map((fg) => (
                    <tr key={fg.id} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <i className="fa-solid fa-users text-emerald-600"></i>
                          <span>{fg.name}</span>
                        </div>
                      </td>
                      <td className="p-3 font-medium text-slate-800">{fg.leader_name}</td>
                      <td className="p-3 font-mono font-bold text-emerald-700">
                        {fg.phone ? (
                          <span className="flex items-center gap-1">
                            <i className="fa-brands fa-whatsapp text-emerald-600"></i>
                            <span>{fg.phone}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800">{fg.kabupaten}</div>
                        <div className="text-[10px] text-slate-400">{fg.kecamatan || '-'}</div>
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-slate-800">
                        {fg.total_members} Petani
                      </td>
                      <td className="p-3 text-center font-bold font-mono text-emerald-700">
                        {fg.device_count || 0} Unit
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => {
                              const targetKab = fg.kabupaten || regencies[0]?.name || 'Kabupaten Kapuas';
                              const dists = getDistrictsForKabupaten(targetKab);
                              setEditPoktan(fg);
                              setPoktanName(fg.name);
                              setPoktanLeader(fg.leader_name);
                              setPoktanPhone(fg.phone || '');
                              setPoktanKab(targetKab);
                              setPoktanKec(fg.kecamatan || dists[0]?.name || '');
                              setPoktanMembers(String(fg.total_members));
                              setShowPoktanModal(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-semibold text-[10px] rounded-lg border border-slate-200 transition"
                          >
                            <i className="fa-solid fa-pen-to-square mr-1"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDeletePoktan(fg)}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white font-semibold text-[10px] rounded-lg border border-rose-200 transition"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM CHECKLIST LAPANGAN (BARU!) ================= */}
      {showChecklistModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editChecklist ? 'Edit Item Checklist Lapangan' : 'Tambah Checklist Lapangan Baru'}
              </h3>
              <button
                onClick={() => setShowChecklistModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveChecklist} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode:</label>
                  <input
                    type="text"
                    value={chkCode}
                    onChange={(e) => setChkCode(e.target.value)}
                    placeholder="CHK-01"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-blue-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Tindakan:</label>
                  <input
                    type="text"
                    value={chkName}
                    onChange={(e) => setChkName(e.target.value)}
                    placeholder="Pemeriksaan Pompa Irigasi"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kategori:</label>
                  <select
                    value={chkCategory}
                    onChange={(e) => setChkCategory(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="Hardware & Sensor">Hardware & Sensor</option>
                    <option value="Irigasi & Air">Irigasi & Air</option>
                    <option value="Agronomi & Nutrisi">Agronomi & Nutrisi</option>
                    <option value="Proteksi Tanaman">Proteksi Tanaman</option>
                    <option value="Infrastruktur Lahan">Infrastruktur Lahan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Ikon FontAwesome:</label>
                  <input
                    type="text"
                    value={chkIcon}
                    onChange={(e) => setChkIcon(e.target.value)}
                    placeholder="fa-square-check"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Deskripsi & Prosedur:</label>
                <textarea
                  rows={2}
                  value={chkDesc}
                  onChange={(e) => setChkDesc(e.target.value)}
                  placeholder="Petunjuk tindakan fisik yang harus dilakukan petugas PPL..."
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex items-center p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={chkIsRequired}
                    onChange={(e) => setChkIsRequired(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded mr-2"
                  />
                  <span className="font-semibold text-slate-800">Wajib Diisi (Mandatori)</span>
                </label>

                <label className="flex items-center p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={chkIsActive}
                    onChange={(e) => setChkIsActive(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded mr-2"
                  />
                  <span className="font-semibold text-slate-800">Status Aktif</span>
                </label>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowChecklistModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Checklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM PROGRAM BANTUAN ================= */}
      {showProgramModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editProgram ? 'Edit Program Bantuan' : 'Tambah Program Bantuan Baru'}
              </h3>
              <button
                onClick={() => setShowProgramModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveProgram} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode Program:</label>
                  <input
                    type="text"
                    value={progCode}
                    onChange={(e) => setProgCode(e.target.value)}
                    placeholder="PRG-2026-FE"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-amber-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Agenda Program:</label>
                  <input
                    type="text"
                    value={progName}
                    onChange={(e) => setProgName(e.target.value)}
                    placeholder="Program Food Estate Kapuas & Pulpis"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Deskripsi Ruang Lingkup:</label>
                <textarea
                  rows={2}
                  value={progDesc}
                  onChange={(e) => setProgDesc(e.target.value)}
                  placeholder="Penjelasan sasaran bantuan, alokasi stasiun IoT, dll..."
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Target Luas Lahan:</label>
                  <input
                    type="text"
                    value={progTargetHa}
                    onChange={(e) => setProgTargetHa(e.target.value)}
                    placeholder="1.000 Ha"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Pagu Anggaran:</label>
                  <input
                    type="text"
                    value={progBudget}
                    onChange={(e) => setProgBudget(e.target.value)}
                    placeholder="Rp 1.450.000.000"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Progress Realisasi:
                  </label>
                  <span className="font-mono text-xs font-bold text-emerald-700">{progProgressPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progProgressPct}
                  onChange={(e) => setProgProgressPct(e.target.value)}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowProgramModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM KATEGORI KOMODITAS ================= */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editCategory ? 'Edit Kategori Komoditas' : 'Tambah Kategori Komoditas Baru'}
              </h3>
              <button
                onClick={() => setShowCategoryModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode:</label>
                  <input
                    type="text"
                    value={catCode}
                    onChange={(e) => setCatCode(e.target.value)}
                    placeholder="HORTI"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-purple-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Kategori:</label>
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Hortikultura / Tanaman Pangan"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Ikon FontAwesome (CSS Class):
                </label>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center text-sm flex-shrink-0">
                    <i className={`fa-solid ${catIcon || 'fa-seedling'}`}></i>
                  </span>
                  <input
                    type="text"
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    placeholder="fa-pepper-hot / fa-tree / fa-bowl-rice"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Deskripsi & Ruang Lingkup:</label>
                <textarea
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Penjelasan komoditas apa saja yang termasuk dalam kategori ini..."
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                ></textarea>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL QUICK EDIT / TAMBAH KECAMATAN ================= */}
      {showDistrictModal && targetRegencyForDistrict && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {selectedDistrict ? 'Edit Nama Kecamatan' : 'Tambah Kecamatan Baru'}
                </h3>
                <p className="text-[11px] text-emerald-700 font-semibold">
                  Wilayah: {targetRegencyForDistrict.name}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDistrictModal(false);
                  setSelectedDistrict(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveDistrict} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Kecamatan:
                </label>
                <input
                  type="text"
                  value={districtInputName}
                  onChange={(e) => setDistrictInputName(e.target.value)}
                  placeholder="Contoh: Dadahup / Basarang"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2.5 focus:outline-none focus:border-emerald-500 font-medium"
                  autoFocus
                  required
                />
                {selectedDistrict?.code && (
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    Kode: {selectedDistrict.code}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                {selectedDistrict ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteDistrict(selectedDistrict, targetRegencyForDistrict.name)}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white text-xs rounded-xl font-bold transition flex items-center gap-1"
                  >
                    <i className="fa-solid fa-trash-can text-[10px]"></i>
                    <span>Hapus</span>
                  </button>
                ) : (
                  <div></div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDistrictModal(false);
                      setSelectedDistrict(null);
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl font-semibold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold shadow-md transition"
                  >
                    {selectedDistrict ? 'Simpan Perubahan' : 'Tambah Kecamatan'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM WILAYAH ================= */}
      {showRegencyModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editRegency ? `Edit Wilayah: ${editRegency.name}` : 'Tambah Kabupaten / Kota Baru'}
              </h3>
              <button
                onClick={() => setShowRegencyModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveRegency} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode:</label>
                  <input
                    type="text"
                    value={regCode}
                    onChange={(e) => setRegCode(e.target.value)}
                    placeholder="PLK"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-emerald-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Wilayah:</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Kabupaten Kapuas"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold text-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tipe:</label>
                  <select
                    value={regType}
                    onChange={(e) => setRegType(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  >
                    <option value="Kabupaten">Kabupaten</option>
                    <option value="Kota">Kota</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Luas Wilayah:</label>
                  <input
                    type="text"
                    value={regArea}
                    onChange={(e) => setRegArea(e.target.value)}
                    placeholder="1.499.900 Ha"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Latitude:</label>
                  <input
                    type="text"
                    value={regLat}
                    onChange={(e) => setRegLat(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Longitude:</label>
                  <input
                    type="text"
                    value={regLng}
                    onChange={(e) => setRegLng(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              {/* Tag Manager Kecamatan */}
              {editRegency && (
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-slate-800">
                      <i className="fa-solid fa-list-check text-emerald-600 mr-1.5"></i>
                      Kelola Daftar Kecamatan Binaan:
                    </label>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {editRegency.districts?.length || 0} Kecamatan
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1.5 bg-white rounded-xl border border-slate-200 custom-scrollbar">
                    {editRegency.districts && editRegency.districts.length > 0 ? (
                      editRegency.districts.map((d) => (
                        <div
                          key={d.id}
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-medium"
                        >
                          <span
                            onClick={() => {
                              setShowRegencyModal(false);
                              handleOpenEditDistrict(editRegency, d);
                            }}
                            className="cursor-pointer hover:underline"
                            title="Klik untuk rename nama kecamatan"
                          >
                            {d.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteDistrict(d, editRegency.name)}
                            title={`Hapus kecamatan ${d.name}`}
                            className="w-4 h-4 rounded-full flex items-center justify-center text-emerald-600 hover:text-white hover:bg-rose-500 transition text-[10px]"
                          >
                            &times;
                          </button>
                        </div>
                      ))
                    ) : (
                      <span className="text-slate-400 text-xs italic p-1">Belum ada kecamatan binaan.</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newDistrictName}
                      onChange={(e) => setNewDistrictName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDistrictInModal();
                        }
                      }}
                      placeholder="Ketik nama kecamatan baru..."
                      className="flex-1 text-xs bg-white border border-slate-300 rounded-xl p-2 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddDistrictInModal}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1"
                    >
                      <i className="fa-solid fa-plus text-[10px]"></i>
                      <span>Tambah</span>
                    </button>
                  </div>
                </div>
              )}

              {!editRegency && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tambah Kecamatan Pertama (Opsional):
                  </label>
                  <input
                    type="text"
                    value={newDistrictName}
                    onChange={(e) => setNewDistrictName(e.target.value)}
                    placeholder="Nama Kecamatan (contoh: Dadahup)"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  />
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowRegencyModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Wilayah
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM KOMODITAS ================= */}
      {showCommodityModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editCommodity ? 'Edit Komoditas' : 'Tambah Komoditas Pertanian Baru'}
              </h3>
              <button
                onClick={() => setShowCommodityModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveCommodity} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode:</label>
                  <input
                    type="text"
                    value={comCode}
                    onChange={(e) => setComCode(e.target.value)}
                    placeholder="PADI-01"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-cyan-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Tanaman:</label>
                  <input
                    type="text"
                    value={comName}
                    onChange={(e) => setComName(e.target.value)}
                    placeholder="Padi Inpari 32"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Kategori Komoditas:
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCommodityModal(false);
                      setEditCategory(null);
                      setCatCode('');
                      setCatName('');
                      setCatDesc('');
                      setCatIcon('fa-seedling');
                      setShowCategoryModal(true);
                    }}
                    className="text-[10px] text-purple-600 hover:text-purple-800 font-bold flex items-center gap-1"
                  >
                    <i className="fa-solid fa-plus text-[8px]"></i>
                    <span>Tambah Kategori Baru</span>
                  </button>
                </div>
                <select
                  value={comCategory}
                  onChange={(e) => {
                    setComCategory(e.target.value);
                    const selected = commodityCategories.find((cat) => cat.name === e.target.value);
                    setComCategoryId(selected?.id);
                  }}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {commodityCategories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name} ({cat.code})
                    </option>
                  ))}
                  {commodityCategories.length === 0 && (
                    <>
                      <option value="Tanaman Pangan">Tanaman Pangan</option>
                      <option value="Hortikultura">Hortikultura</option>
                      <option value="Perkebunan Rakyat">Perkebunan Rakyat</option>
                      <option value="Palawija">Palawija</option>
                    </>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kelembaban Min (%):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={comMinMoist}
                    onChange={(e) => setComMinMoist(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kelembaban Max (%):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={comMaxMoist}
                    onChange={(e) => setComMaxMoist(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Suhu Max Peringatan (°C):</label>
                  <input
                    type="number"
                    step="0.1"
                    value={comMaxTemp}
                    onChange={(e) => setComMaxTemp(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Target EC Nutrisi:</label>
                  <input
                    type="number"
                    step="0.1"
                    value={comIdealEc}
                    onChange={(e) => setComIdealEc(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Ikon FontAwesome:</label>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-sm flex-shrink-0">
                    <i className={`fa-solid ${comIcon || 'fa-seedling'}`}></i>
                  </span>
                  <input
                    type="text"
                    value={comIcon}
                    onChange={(e) => setComIcon(e.target.value)}
                    placeholder="fa-seedling / fa-wheat-awn / fa-pepper-hot"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowCommodityModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Komoditas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM DAFTAR PERANGKAT ================= */}
      {showDeviceModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Pendaftaran Perangkat Sensor IoT Baru</h3>
              <button
                onClick={() => setShowDeviceModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSaveDevice} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kode Device:</label>
                  <input
                    type="text"
                    value={devCode}
                    onChange={(e) => setDevCode(e.target.value)}
                    placeholder="DV-002"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono uppercase font-bold text-emerald-700"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Lahan:</label>
                  <input
                    type="text"
                    value={devFarmName}
                    onChange={(e) => setDevFarmName(e.target.value)}
                    placeholder="Lahan Food Estate Blok B"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Penanggung Jawab / Kelompok Tani:
                </label>
                <input
                  type="text"
                  value={devOwner}
                  onChange={(e) => setDevOwner(e.target.value)}
                  placeholder="Kelompok Tani Harapan Maju"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kabupaten:</label>
                  <select
                    value={devKab}
                    onChange={(e) => {
                      const newKab = e.target.value;
                      setDevKab(newKab);
                      const dists = getDistrictsForKabupaten(newKab);
                      setDevKec(dists[0]?.name || '');
                      const matchedReg = regencies.find((r) => r.name === newKab);
                      if (matchedReg) {
                        setDevLat(String(matchedReg.lat));
                        setDevLng(String(matchedReg.lng));
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium cursor-pointer"
                  >
                    {regencies.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kecamatan:</label>
                  <select
                    value={devKec}
                    onChange={(e) => setDevKec(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium cursor-pointer"
                    required
                  >
                    {availableDevDistricts.length > 0 ? (
                      availableDevDistricts.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))
                    ) : (
                      <option value="">(Belum ada kecamatan)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Komoditas Tanaman:</label>
                <select
                  value={devCrop}
                  onChange={(e) => setDevCrop(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                >
                  {commodities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Latitude:</label>
                  <input
                    type="text"
                    value={devLat}
                    onChange={(e) => setDevLat(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Longitude:</label>
                  <input
                    type="text"
                    value={devLng}
                    onChange={(e) => setDevLng(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowDeviceModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold"
                >
                  Daftarkan Perangkat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL FORM POKTAN ================= */}
      {showPoktanModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                {editPoktan ? 'Edit Kelompok Tani' : 'Tambah Kelompok Tani Binaan Baru'}
              </h3>
              <button
                onClick={() => setShowPoktanModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSavePoktan} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Kelompok Tani:</label>
                <input
                  type="text"
                  value={poktanName}
                  onChange={(e) => setPoktanName(e.target.value)}
                  placeholder="Kelompok Tani Harapan Maju"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Nama Ketua Poktan:</label>
                  <input
                    type="text"
                    value={poktanLeader}
                    onChange={(e) => setPoktanLeader(e.target.value)}
                    placeholder="Suparman"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">No. WhatsApp / HP:</label>
                  <input
                    type="text"
                    value={poktanPhone}
                    onChange={(e) => setPoktanPhone(e.target.value)}
                    placeholder="+628123456789"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kabupaten:</label>
                  <select
                    value={poktanKab}
                    onChange={(e) => {
                      const newKab = e.target.value;
                      setPoktanKab(newKab);
                      const dists = getDistrictsForKabupaten(newKab);
                      setPoktanKec(dists[0]?.name || '');
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium cursor-pointer"
                  >
                    {regencies.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Kecamatan:</label>
                  <select
                    value={poktanKec}
                    onChange={(e) => setPoktanKec(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium cursor-pointer"
                    required
                  >
                    {availablePoktanDistricts.length > 0 ? (
                      availablePoktanDistricts.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))
                    ) : (
                      <option value="">(Belum ada kecamatan)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Jumlah Anggota Petani:</label>
                <input
                  type="number"
                  value={poktanMembers}
                  onChange={(e) => setPoktanMembers(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2 font-mono"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowPoktanModal(false)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 text-xs rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl font-bold"
                >
                  Simpan Poktan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
