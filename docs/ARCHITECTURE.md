# 🏛️ Arsitektur Sistem & Blueprint Migrasi Next.js
# SiMONI-TANI KALTENG (Smart Precision Farming)

Dokumen ini mendefinisikan arsitektur sistem menyeluruh (*end-to-end*), struktur folder, kontrak data, dan panduan teknis bagi **AI Coding Agent** untuk mengonversi arsitektur lama (*Express.js monolitis*) ke **Next.js (App Router) + TypeScript**.

---

## 1. Diagram Arsitektur Menyeluruh (End-to-End)

```mermaid
flowchart TD
    subgraph Hardware_Layer ["1. Hardware & Edge Layer (ESP32)"]
        S1["Sensor Tanah (Analog Soil AO)"] --> ESP32["ESP32 NodeMCU-32S"]
        S2["Sensor Suhu Tanah (DS18B20)"] --> ESP32
        S3["Sensor Udara (DHT11)"] --> ESP32
        S4["Baterai 2S 18650 (Divider 30k/10k)"] -->|GPIO 35| ESP32
        ESP32 -->|Wi-Fi / TCP| MQTT_BROKER[("MQTT Broker: broker.emqx.io")]
    end

    subgraph Communication_Layer ["2. MQTT Message Bus"]
        MQTT_BROKER -->|Topic: nudriin/sensor| TOPIC_S["Data Telemetri Sensor"]
        MQTT_BROKER -->|Topic: nudriin/device/info| TOPIC_D["Identitas & Heap Device"]
        MQTT_BROKER -->|Topic: nudriin/ota/status| TOPIC_O["Progres & Status OTA"]
        TOPIC_C["Topic: nudriin/ota/command"] -->|Kirim Perintah OTA| MQTT_BROKER
    end

    subgraph Nextjs_Backend ["3. Next.js Server & Backend Services"]
        MQTT_SERVICE["MQTT Ingestion Service (Singleton Client)"] <--> MQTT_BROKER
        WS_SSE["WebSocket / SSE Real-time Gateway"]
        MQTT_SERVICE --> WS_SSE
        
        API_OTA["/api/ota/* (Upload, Deploy, Delete, Info)"]
        API_TELEMETRY["/api/telemetry (Ingest & Historical Query)"]
        API_ALERTS["/api/alerts (Threshold Engine & Ticketing)"]
        API_REPORTS["/api/reports (Excel & PDF Generator)"]
        
        STORAGE[("Local Storage / public/firmware/")]
        DB[("Database: SQLite / PostgreSQL / Prisma")]
        
        API_OTA --> STORAGE
        API_TELEMETRY --> DB
        API_ALERTS --> DB
    end

    subgraph Frontend_Layer ["4. Next.js App Router (React UI)"]
        DASHBOARD["/dashboard (Executive Summary & KPIs)"]
        MONITORING["/monitoring (Real-time Grid & Device Modal)"]
        MAP_VIEW["/map (Interactive GIS Leaflet)"]
        ANALYTICS["/analytics (Historical Agronomy Trends)"]
        ALERT_CENTER["/alerts (Incident Management)"]
        FIELD_ACTION["/field-action (PPL Inspection Form)"]
        OTA_VIEW["/ota (5-Stage Visual Firmware Pipeline)"]
        SIMULATOR["/simulator (API Testbed)"]
    end

    WS_SSE -.->|Real-time Stream| Frontend_Layer
    Frontend_Layer -->|REST & Server Actions| Nextjs_Backend
```

---

## 2. Struktur Direktori Proyek Next.js Target

Struktur folder modular berbasis **Next.js 14/15 App Router** dengan TypeScript dan Tailwind CSS:

```text
FarmMonitor-Next/
├── app/
│   ├── layout.tsx                     # Root Layout (Sidebar, Top Navigation, Providers)
│   ├── page.tsx                       # Redirect or Landing Page -> /dashboard
│   ├── globals.css                    # Design Tokens, Glassmorphism, Custom Scrollbars
│   ├── dashboard/
│   │   └── page.tsx                   # View 1: Dashboard Eksekutif & Ringkasan KPI
│   ├── monitoring/
│   │   └── page.tsx                   # View 2: Tabel Monitoring & Modal Sensor
│   ├── map/
│   │   └── page.tsx                   # View 3: Peta Spasial Interaktif GIS
│   ├── analytics/
│   │   └── page.tsx                   # View 4: Analisis & Grafik Tren Agronomi
│   ├── alerts/
│   │   └── page.tsx                   # View 5: Pusat Peringatan & Manajemen Insiden
│   ├── field-action/
│   │   └── page.tsx                   # View 6: Form Laporan Tindak Lanjut PPL
│   ├── programs/
│   │   └── page.tsx                   # View 7: Katalog Program Ketahanan Pangan
│   ├── simulator/
│   │   └── page.tsx                   # View 8: Ingest API Simulator
│   ├── reports/
│   │   └── page.tsx                   # View 9: Ekspor Rekapitulasi Data
│   ├── ota/
│   │   └── page.tsx                   # View 10: Manajemen OTA Firmware & Repository
│   └── api/
│       ├── ota/
│       │   ├── upload/route.ts        # POST: Upload .bin binary firmware
│       │   ├── deploy/route.ts        # POST: Publish perintah OTA via MQTT
│       │   ├── delete/route.ts        # POST/DELETE: Hapus file binary dari server
│       │   └── info/route.ts          # GET: Status OTA & history repository
│       ├── telemetry/
│       │   └── route.ts               # GET: Histori telemetri, POST: Ingest simulasi
│       ├── alerts/
│       │   └── route.ts               # GET & PATCH: Kelola status tiket alert
│       └── sse/
│           └── route.ts               # GET: Server-Sent Events real-time telemetri stream
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx                # Navigasi utama dengan 10 modul
│   │   ├── Header.tsx                 # Status koneksi MQTT, Quick KPI, Role switcher
│   │   └── RoleBadge.tsx              # Eksekutif / Pengawas / Admin switcher
│   ├── dashboard/
│   │   ├── KpiCard.tsx                # Card metrik KPI (Kelembaban, Suhu, Online)
│   │   ├── LiveTrendChart.tsx         # Grafik garis real-time (Chart.js / Recharts)
│   │   └── QuickAlertFeed.tsx         # List insiden terbaru
│   ├── monitoring/
│   │   ├── DeviceTable.tsx            # Tabel perangkat dengan filter & search
│   │   ├── BatteryIndicator.tsx       # Ikon & persentase baterai dinamis
│   │   └── DeviceDetailModal.tsx      # Modal 4-gauge sensor (Moisture, Temp, EC, Bat)
│   ├── map/
│   │   ├── MapContainer.tsx           # Wrapper peta interaktif Kalteng (Leaflet)
│   │   └── DeviceMapMarker.tsx        # Custom marker dengan popup telemetri
│   ├── ota/
│   │   ├── OtaUploadForm.tsx          # Form upload .bin & input host IP
│   │   ├── OtaPipelineTracker.tsx     # 5-Stage visual pipeline tracker
│   │   ├── OtaConsoleTerminal.tsx     # Terminal log gelap (Dark Console)
│   │   └── FirmwareHistoryTable.tsx   # Repositori firmware dengan tombol Flash & Hapus
│   └── ui/                            # Atomic UI (Button, Dialog, Badge, Input, Card)
│
├── lib/
│   ├── mqtt/
│   │   ├── mqttClient.ts              # Singleton client MQTT (EMQX Broker)
│   │   └── mqttTopics.ts              # Konstanta topic matrix
│   ├── network/
│   │   └── ipDetector.ts              # Fungsi deteksi IP Wi-Fi lokal PC (Anti-VirtualBox)
│   ├── storage/
│   │   └── firmwareStorage.ts         # File system handler untuk penyimpanan .bin
│   └── constants/
│       └── mockData.ts                # Dataset awal perangkat & program Kalteng
│
├── hooks/
│   ├── useMqttStream.ts               # Custom hook untuk mendengarkan real-time SSE/WS
│   ├── useDeviceData.ts               # Hook data state perangkat & filter
│   └── useOtaManager.ts               # Hook alur upload, deploy, log OTA
│
├── types/
│   ├── device.ts                      # Tipe data Device, Telemetry, SensorData
│   ├── alert.ts                       # Tipe data AlertItem, IncidentStatus
│   └── ota.ts                         # Tipe data OtaStatus, FirmwarePackage
│
├── public/
│   └── firmware/                      # Direktori statis unduhan binary firmware (.bin)
│
└── package.json
```

---

## 3. Strategi Jembatan Real-Time (*Real-Time Ingestion Bridge*)

### 3.1. Arsitektur Komunikasi Server-to-Client
Dalam Next.js, telemetri real-time dari MQTT broker disalurkan ke frontend menggunakan **Server-Sent Events (SSE)** atau **WebSocket Gateway**:

1. **Singleton MQTT Worker (`lib/mqtt/mqttClient.ts`)**:
   * Server Next.js menginisialisasi satu instance client MQTT ke broker `mqtt://broker.emqx.io`.
   * Melakukan `subscribe` ke:
     * `nudriin/sensor`: Data pembacaan sensor tanah, suhu, kelembaban, dan baterai.
     * `nudriin/ota/status`: Laporan progres penulisan flash ($0\% - 100\%$) dari ESP32.
     * `nudriin/device/info`: Status boot, heap memori, dan versi firmware.
2. **SSE Route Handler (`app/api/sse/route.ts`)**:
   * Membuka koneksi stream HTTP `text/event-stream` ke browser klien.
   * Setiap kali MQTT menerima payload baru, event langsung dipancarkan (*broadcast*) ke semua tab browser yang terbuka.
3. **Klien Hook (`hooks/useMqttStream.ts`)**:
   * Browser mendengarkan event via `EventSource('/api/sse')`.
   * Otomatis mengupdate *global state* Zustand / React State tanpa me-refresh halaman.

---

## 4. Spesifikasi Kontrak API Routes (*Backend Endpoints*)

### 4.1. OTA Firmware Management
* **`POST /api/ota/upload`**:
  * Menerima `FormData` (`firmware`: File `.bin`, `version`: string, `description`: string, `server_ip`: string).
  * Menyimpan file ke `public/firmware/[timestamp]_[filename].bin`.
  * Mengembalikan JSON metadata file tersimpan.
* **`POST /api/ota/deploy`**:
  * Request Body: `{ filename: string, version: string, device_code: string, server_host: string }`.
  * Membentuk URL binary: `http://${server_host}/firmware/${filename}`.
  * Mem-publish payload perintah OTA ke topik MQTT `nudriin/ota/command`:
    ```json
    {
      "action": "ota_update",
      "url": "http://192.168.18.81:3000/firmware/FarmMonitor_v1.0.1.bin",
      "version": "1.0.1",
      "device_code": "DV-001",
      "timestamp": 1771234567890
    }
    ```
* **`POST /api/ota/delete`**:
  * Request Body: `{ filename: string }`.
  * Menghapus file `.bin` dari disk server (`public/firmware/`) dan menghapus entri dari riwayat.
* **`GET /api/ota/info`**:
  * Mengembalikan status OTA terkini, info device, riwayat firmware, dan daftar IP antarmuka jaringan lokal PC.

### 4.2. Telemetri & Ingestion Simulator
* **`GET /api/telemetry`**:
  * Query parameters: `device_code`, `limit`, `timeframe`.
  * Mengembalikan array riwayat log telemetri sensor.
* **`POST /api/telemetry/simulate`**:
  * Menerima simulasi payload sensor dari Modul 8 dan meneruskannya ke state global / SSE stream.

---

## 5. UI/UX Design System & Estetika Modern

Aplikasi Next.js harus mengusung desain yang **Modern, Premium, dan Dinamis (Smart Agriculture Executive Theme)**:
* **Palet Warna Utama**:
  * Background: Slate Dark / Modern Minimalist Light (`#0f172a` / `#f8fafc`).
  * Primary Emerald: `#059669` / `#10b981` (Pertanian Modern & Kesuburan).
  * Accent Cyan: `#0891b2` / `#06b6d4` (Teknologi & OTA Pipeline).
  * Warning Amber: `#d97706` / `#f59e0b` (Peringatan Dini).
  * Danger Rose: `#e11d48` / `#ef4444` (Alarm Kritis & Low Battery).
* **Komponen & Visual**:
  * Card dengan efek *Glassmorphism* (`backdrop-blur-md`, border tipis).
  * Micro-animations (*smooth transitions*, *pulsing alerts* saat status kritis).
  * Typography: Modern Google Font (**Inter** / **Plus Jakarta Sans**).
