import { Device, AlertItem, ProgramKalteng } from '@/types';

export interface RegionalHealthItem {
  name: string;
  normal: number;
  critical: number;
  total: number;
}

export const REGIONAL_HEALTH_DATA: RegionalHealthItem[] = [
  { name: 'Kabupaten Kapuas', normal: 1, critical: 0, total: 1 },
  { name: 'Kabupaten Pulang Pisau', normal: 1, critical: 0, total: 1 },
  { name: 'Kota Palangka Raya', normal: 1, critical: 0, total: 1 },
  { name: 'Kabupaten Kotawaringin Timur', normal: 1, critical: 0, total: 1 },
  { name: 'Kabupaten Barito Utara', normal: 1, critical: 0, total: 1 },
];

export const INITIAL_KALTENG_DEVICES: Device[] = [
  {
    id: 1,
    device_code: 'DV-001',
    farm_name: 'Lahan Padi Food Estate Blok A',
    owner: 'Kelompok Tani Harapan Maju',
    kabupaten: 'Kapuas',
    kecamatan: 'Dadahup',
    crop: 'Padi Inpari',
    lat: -2.3333,
    lng: 114.6167,
    moisture: 45.3,
    temp: 29.1,
    air_temp: 31.0,
    air_humidity: 60.0,
    nutrient: 1.8,
    battery: 87,
    battery_v: 7.95,
    signal: -75,
    status: 'normal',
    program: 'Food Estate Kapuas 2026',
    last_seen: 'Menunggu transmisi device...',
    firmware_version: '1.0.1',
    raw_adc: 2048,
    distance_cm: 14,
  },
];

export const INITIAL_ALERTS: AlertItem[] = [];

export const KALTENG_PROGRAMS: ProgramKalteng[] = [
  {
    id: 1,
    code: 'PRG-2026-FE',
    name: 'Program Food Estate Kapuas & Pulang Pisau 2026',
    desc: 'Pemasangan unit stasiun sensor IoT tanah & cuaca terpadu di kawasan Food Estate.',
    active_devices: 1,
    target_ha: '1.000 Ha',
    budget_allocated: 'Rp 1.450.000.000',
    progress_pct: 75,
  },
  {
    id: 2,
    code: 'PRG-2026-HORTI',
    name: 'Bantuan Modernisasi Hortikultura Kalteng',
    desc: 'Penyediaan sensor mikroklimat tanah & fertigasi presisi sentra cabai dan bawang merah.',
    active_devices: 0,
    target_ha: '250 Ha',
    budget_allocated: 'Rp 680.000.000',
    progress_pct: 60,
  },
  {
    id: 3,
    code: 'PRG-2026-SAWIT',
    name: 'IoT Perkebunan Rakyat Kotim & Kobar',
    desc: 'Stasiun monitoring kelengasan tanah gambut dan deteksi dini defisit air sawit swadaya.',
    active_devices: 0,
    target_ha: '200 Ha',
    budget_allocated: 'Rp 520.000.000',
    progress_pct: 45,
  },
];
