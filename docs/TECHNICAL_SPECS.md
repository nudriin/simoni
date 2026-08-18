# 🛠️ Spesifikasi Teknis & Panduan Eksekusi AI Agent
# SiMONI-TANI KALTENG (Smart Precision Farming)

Dokumen ini berisi spesifikasi teknis lengkap mencakup alokasi pin hardware ESP32, kontrak JSON MQTT, definisi antarmuka TypeScript (*Type Definitions*), serta panduan langkah demi langkah (*Step-by-Step AI Agent Migration Plan*) untuk membangun aplikasi Next.js.

---

## 1. Spesifikasi Perangkat Keras & Alokasi Pin ESP32

| Komponen / Sensor | Pin ESP32 | Tipe Sinyal | Keterangan Sirkuit & Konfigurasi |
| :--- | :--- | :--- | :--- |
| **Sensor Baterai 2S (18650)** | `GPIO 35` | Analog (ADC1_CH7) | Pembagi tegangan $R_1 = 30\text{k}\Omega$, $R_2 = 10\text{k}\Omega$ (Rasio 4.0). Multi-sampling 30x + Filter EMA. |
| **Sensor Kelembaban Tanah** | `GPIO 32` | Analog (ADC1_CH4) | Modul Soil Moisture Analog ($A_0$). Kalibrasi: Udara $\approx 3100$, Air $\approx 1100$. |
| **Sensor Suhu Tanah (DS18B20)**| `GPIO 5` | Digital (OneWire) | Kabel Waterproof dengan resistor pull-up $4.7\text{k}\Omega$ ke 3.3V. |
| **Sensor Udara (DHT11)** | `GPIO 4` | Digital (DHT Bus) | Membaca Suhu Udara (°C) dan Kelembaban Relatif Udara (%). |
| **Status LED Indikator** | `GPIO 2` | Digital Output | Onboard Blue LED (indikator transmisi data & mode AP). |
| **Jack DC Daya Utama** | `DC 6.5V - 16V`| Power Input | Menerima daya dari 2x Baterai 18650 seri ($6.4\text{V} - 8.4\text{V}$) via IO Expansion Shield. |

---

## 2. Matriks Topik MQTT & Kontrak JSON Payload

* **Default MQTT Broker**: `mqtt://broker.emqx.io:1883` (atau konfigurasi custom via WiFiManager).
* **QoS**: Level 1 (At least once).

### 2.1. Topik `nudriin/sensor` (Publikasi Telemetri ESP32 $\rightarrow$ Server)
Dipublikasikan secara berkala setiap 5 detik:
```json
{
  "device_code": "DV-001",
  "suhu": "29.1",
  "raw_adc": 2048,
  "kelembapan": 45,
  "suhu_dht": "31.2",
  "kelembapan_dht": "60.5",
  "battery_v": "7.95",
  "battery_pct": "87.0"
}
```

### 2.2. Topik `nudriin/device/info` (Status Identitas & Boot ESP32 $\rightarrow$ Server)
Dipublikasikan saat boot/reconnect pertama kali dan setelah reboot OTA:
```json
{
  "device_code": "DV-001",
  "firmware_version": "1.0.1",
  "ip": "192.168.18.52",
  "free_heap": 234120,
  "battery_v": "7.95",
  "battery_pct": "87.0",
  "status": "online"
}
```

### 2.3. Topik `nudriin/ota/command` (Perintah Update Server $\rightarrow$ ESP32)
Dikirim oleh backend server saat admin melakukan deploy firmware:
```json
{
  "action": "ota_update",
  "url": "http://192.168.18.81:3000/firmware/FarmMonitor_v1.0.1.bin",
  "version": "1.0.1",
  "device_code": "DV-001",
  "timestamp": 1771234567890
}
```

### 2.4. Topik `nudriin/ota/status` (Laporan Progres ESP32 $\rightarrow$ Server)
Dipublikasikan oleh ESP32 selama proses pengunduhan dan penulisan flash:
```json
{
  "device_code": "DV-001",
  "status": "FLASHING",
  "progress": 70,
  "message": "Mengunduh & Flashing Firmware: 70%",
  "version": "1.0.1"
}
```
*Daftar Status Valid*: `COMMAND_SENT`, `DOWNLOADING`, `FLASHING`, `SUCCESS`, `FAILED`, `NO_UPDATES`.

---

## 3. Definisi Tipe TypeScript (*TypeScript Interfaces*)

Simpan file ini di `types/index.ts` pada proyek Next.js:

```typescript
// ================= DEVICE & TELEMETRY TYPES =================
export interface Device {
  id: number;
  device_code: string;
  farm_name: string;
  owner: string;
  kabupaten: string;
  kecamatan: string;
  crop: string;
  lat: number;
  lng: number;
  moisture: number;          // Kelembaban Tanah (%)
  temp: number;              // Suhu Tanah DS18B20 (°C)
  air_temp?: number;         // Suhu Udara DHT11 (°C)
  air_humidity?: number;     // Kelembaban Udara DHT11 (%)
  nutrient: number;          // EC Nutrisi (mS/cm)
  battery: number;           // Persentase Baterai 2S (0 - 100%)
  battery_v?: number;        // Tegangan Aktual Baterai (6.4V - 8.4V)
  signal: number;            // RSSI (dBm)
  status: 'normal' | 'warning' | 'critical' | 'offline';
  program: string;
  last_seen: string;
  firmware_version?: string;
}

export interface TelemetryPayload {
  device_code: string;
  soil_moisture: number;
  raw_value: number;
  temperature: number | null;
  air_temperature: number | null;
  air_humidity: number | null;
  battery_voltage: number | null;
  battery_level: number | null;
  timestamp: string;
}

// ================= ALERT & INCIDENT TYPES =================
export interface AlertItem {
  id: number;
  device_code: string;
  farm_name: string;
  kabupaten: string;
  type: string;
  severity: 'critical' | 'warning' | 'info';
  status: 'new' | 'in_progress' | 'resolved';
  message: string;
  triggered_at: string;
  assigned_to?: string;
  resolution_notes?: string;
}

// ================= OTA MANAGEMENT TYPES =================
export interface FirmwarePackage {
  id: number;
  filename: string;
  originalname: string;
  version: string;
  description: string;
  size: number;
  download_url: string;
  uploaded_at: string;
}

export interface OtaStatusState {
  status: 'IDLE' | 'COMMAND_SENT' | 'DOWNLOADING' | 'FLASHING' | 'SUCCESS' | 'FAILED' | 'NO_UPDATES';
  progress: number;
  message: string;
  version?: string;
  timestamp: string;
}

export interface OtaInfoResponse {
  success: boolean;
  device_info: Partial<Device>;
  latest_ota_status: OtaStatusState;
  history: FirmwarePackage[];
  server_ip: string;
  all_ips: { name: string; address: string; isWifi: boolean; isVirtual: boolean }[];
  server_port: number;
}
```

---

## 4. Panduan Eksekusi AI Agent: Rencana Migrasi Bertahap

Bagi **AI Agent** yang bertugas membuat aplikasi Next.js baru, ikuti urutan fase berikut secara sistematis:

```mermaid
graph LR
    Fase1["Fase 1: Init Project & Design System"] --> Fase2["Fase 2: State & Real-time Bridge"]
    Fase2 --> Fase3["Fase 3: Core Dashboard & Table"]
    Fase3 --> Fase4["Fase 4: GIS Map & Agronomy Trends"]
    Fase4 --> Fase5["Fase 5: OTA Firmware Management"]
    Fase5 --> Fase6["Fase 6: Ingest Simulator & Export"]
```

### 📋 Fase 1: Inisialisasi Proyek & Design System
1. Inisialisasi Next.js 14/15 dengan App Router dan TypeScript:
   ```bash
   npx create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
   ```
2. Instal dependensi esensial:
   ```bash
   npm install mqtt socket.io-client lucide-react clsx tailwind-merge zustand leaflet react-leaflet chart.js react-chartjs-2
   npm install -D @types/leaflet
   ```
3. Buat `globals.css` dengan token warna Smart Agriculture (Emerald `#059669`, Cyan `#0891b2`, Amber `#d97706`, Rose `#e11d48`) dan styling scrollbar kustom.
4. Buat komponen layout: `Sidebar.tsx` dan `Header.tsx` yang responsif.

### 📋 Fase 2: Service Real-Time & Global State
1. Buat `lib/mqtt/mqttClient.ts` untuk menangani koneksi background ke `broker.emqx.io`.
2. Buat endpoint SSE `/api/sse/route.ts` atau WebSocket adapter.
3. Buat hook `hooks/useMqttStream.ts` dan store Zustand `lib/store/useFarmStore.ts` untuk menyimpan array `devices`, `alerts`, dan `otaStatus`.

### 📋 Fase 3: Dashboard Eksekutif & Tabel Monitoring
1. Implementasikan halaman `/dashboard` dengan kartu KPI, grafik tren instan, dan daftar alert cepat.
2. Implementasikan halaman `/monitoring` dengan tabel pencarian, filter komoditas, indikator baterai dinamis (`BatteryIndicator.tsx`), dan modal detail 4-gauge sensor (`DeviceDetailModal.tsx`).

### 📋 Fase 4: Peta Spasial GIS & Analisis
1. Implementasikan halaman `/map` dengan `react-leaflet` yang memuat peta Kalimantan Tengah dan custom pin marker berdasarkan status kesehatan sensor.
2. Implementasikan halaman `/analytics` dengan grafik komparasi antar kabupaten dan histori sensor.

### 📋 Fase 5: Modul Manajemen OTA Firmware
1. Buat API Route `/api/ota/upload` (menyimpan `.bin` ke disk lokal).
2. Buat API Route `/api/ota/deploy` (mengirim perintah via MQTT).
3. Buat API Route `/api/ota/delete` (menghapus file dari disk dan riwayat).
4. Implementasikan halaman `/ota` dengan:
   * Form upload `.bin` dan input IP Host PC.
   * Visual 5-Stage Pipeline Tracker.
   * Live Dark Console Terminal.
   * Tabel Repositori Firmware dengan tombol aksi *Flash OTA* dan *Hapus*.

### 📋 Fase 6: Simulator Ingest & Laporan
1. Implementasikan halaman `/simulator` untuk menguji payload JSON dan threshold testing.
2. Implementasikan halaman `/reports` untuk ekspor rekapitulasi data.
3. Lakukan verifikasi menyeluruh (*end-to-end*) bahwa telemetri dari ESP32 masuk dan di-render secara mulus tanpa error.
