# 🌾 Product Requirements Document (PRD)
# Platform IoT SiMONI-TANI KALTENG (Smart Precision Farming)

---

## 1. Executive Summary & Visi Produk

**SiMONI-TANI KALTENG** (*Sistem Monitoring Presisi Pertanian Terpadu Kalimantan Tengah*) adalah platform IoT end-to-end berbasis web yang dirancang untuk memantau kondisi mikroklimat tanah, cuaca mikro, status daya perangkat, serta manajemen pembaruan firmware Over-The-Air (OTA) pada lahan pertanian, khususnya kawasan Food Estate dan perkebunan rakyat di wilayah Provinsi Kalimantan Tengah.

Dokumen ini merupakan spesifikasi kebutuhan produk resmi (*Product Requirements Document*) sebagai panduan arsitektural dan fungsional bagi **AI Coding Agent** untuk memigrasikan dan meningkatkan (*upgrade*) arsitektur monolitis lama (`server.js` + `iot-dinas.html`) menjadi aplikasi modern berbasis **Next.js (App Router), TypeScript, Tailwind CSS, dan Next.js API Routes / WebSockets**.

---

## 2. Target Pengguna & Persona

| Persona | Peran / Posisi | Kebutuhan Utama |
| :--- | :--- | :--- |
| **Pimpinan Dinas / Eksekutif** | Kepala Dinas Pertanian Kalteng | Dashboard ringkasan KPI tingkat provinsi, sebaran kesehatan lahan, rekapitulasi program Food Estate, dan ekspor laporan PDF/Excel. |
| **Petugas PPL Lapangan** | Penyuluh Pertanian Lapangan | Notifikasi alarm kritis real-time (kekeringan lahan, suhu ekstrem, baterai drop), form tindak lanjut inspeksi lahan (*field report*). |
| **Teknisi IoT & Admin Sistem** | IoT Hardware & System Engineer | Monitoring kesehatan konektivitas perangkat (RSSI, IP, Heap), telemetri baterai 2S 18650, pipeline OTA update firmware (.bin), dan debugging via Simulator Ingest. |
| **Petani / Kelompok Tani (Poktan)** | Pengelola Lahan Binaan | Data kondisi kelembaban tanah dan rekomendasi penyiraman/pemupukan. |

---

## 3. Fitur Utama & Spesifikasi Fungsional

Aplikasi Next.js yang akan dibangun harus memiliki **10 modul fungsional utama**:

### 3.1. Modul 1: Dashboard Eksekutif & Ringkasan KPI (`/dashboard`)
* **KPI Header Cards**:
  * Total Titik Sensor Aktif (Online / Offline counter).
  * Rata-rata Kelembaban Tanah Provinsi (%).
  * Rata-rata Suhu Lahan (°C).
  * Status Alarm Kritis Aktif (Jumlah peringatan yang belum terselesaikan).
* **Tren Sensor Real-Time**:
  * Grafik multi-line dinamis (Kelembaban Tanah, Suhu Lahan, Kelembaban Udara, Suhu Lingkungan) dengan pembaruan instan (*real-time chart update* tanpa flicker).
* **Mini Peta Spasial**:
  * Peta interaktif ringkas menampilkan sebaran perangkat dengan indikator warna status (Hijau = Normal, Kuning = Warning, Merah = Kritis, Abu-abu = Offline).
* **Feed Alarm Terbaru**:
  * Daftar 5 insiden/peringatan anomali lahan terbaru dengan tombol aksi cepat *Investigasi*.

### 3.2. Modul 2: Monitoring Lahan & Tabel Status Perangkat (`/monitoring`)
* **Tabel Perangkat Interaktif**:
  * Filter pencarian cepat (berdasarkan Kode Device, Nama Lahan, Pemilik, Kabupaten, atau Komoditas).
  * Kolom Informasi:
    1. `Kode Perangkat` (contoh: `DV-001`).
    2. `Nama Lahan & Pemilik` (contoh: *Lahan Padi Food Estate Blok A - Poktan Harapan Maju*).
    3. `Wilayah Administratif` (Kabupaten & Kecamatan, e.g., Kapuas / Dadahup).
    4. `Komoditas Tanaman` (Padi Inpari, Cabai, Jagung Hibrida, Kelapa Sawit).
    5. `Kelembaban` (Tanah % & Udara %).
    6. `Suhu` (Tanah °C & Udara °C).
    7. `Nutrisi Tanah (EC)` ($mS/cm$).
    8. `Daya Baterai & Sinyal`: Persentase kapasitas ($0-100\%$), Voltase aktual ($V_{\text{bat}}$), Ikon dinamis (Full, 3/4, Half, 1/4, Empty, Pulse Red), dan RSSI ($dBm$).
    9. `Status Badge`: NORMAL (Hijau), WARNING (Kuning), KRITIS (Merah), OFFLINE (Abu-abu).
    10. `Tombol Aksi`: Modal Detail Sensor.
* **Modal Detail Sensor & Ambang Batas**:
  * Gauge visual Kelembaban Tanah, Suhu Lahan, EC Nutrisi, dan Baterai 2S (Level % + Voltase).
  * Konfigurasi ambang batas batas aman (*thresholds*).

### 3.3. Modul 3: Peta Spasial Interaktif GIS (`/map`)
* Menggunakan **Leaflet / React-Leaflet** atau **Mapbox GL**.
* Pusat koordinat default: Kalimantan Tengah (`-1.5°`, `113.8°`).
* Custom Marker Icon berbasis status perangkat:
  * Hijau (Normal: Kelembaban $\ge 40\%$).
  * Kuning (Warning: Kelembaban $35\% - 40\%$).
  * Merah (Kritis: Kelembaban $< 35\%$ atau Suhu $> 35^\circ\text{C}$).
  * Abu-abu (Offline).
* Popup interaktif menampilkan cuplikan telemetri lengkap dan tombol pintas ke Modal Detail.

### 3.4. Modul 4: Analisis & Tren Agronomi (`/analytics`)
* Grafik histori data sensor multi-rentang (24 Jam Terakhir, 7 Hari, 30 Hari).
* Fitur komparasi antar kabupaten (Kapuas, Pulang Pisau, Barito Utara, Kotawaringin Timur, Palangka Raya).
* Indikator korelasi kelembaban vs suhu udara untuk estimasi tingkat evapotranspirasi tanah.

### 3.5. Modul 5: Pusat Peringatan & Insiden (*Alert Center*) (`/alerts`)
* **Logika Pemicu Peringatan Otomatis**:
  * **Kekeringan Kritis**: Kelembaban Tanah $< 35.0\%$.
  * **Suhu Ekstrem**: Suhu Lahan $> 35.0^\circ\text{C}$.
  * **Baterai Kritis**: Daya Baterai $< 20.0\%$ (atau $V_{\text{bat}} < 6.8\text{V}$).
  * **Perangkat Offline**: Tidak ada paket telemetri diterima $> 15\text{ menit}$.
* **Alur Status Tiket Insiden**: `Baru (New)` $\rightarrow$ `Dalam Penanganan (In Progress)` $\rightarrow$ `Terselesaikan (Resolved)`.
* Penugasan petugas PPL lapangan dan pencatatan riwayat tindakan.

### 3.6. Modul 6: Tindak Lanjut Lapangan PPL (`/field-action`)
* Formulir inspeksi lapangan digital:
  * Pemilihan ID Alert / Device terkait.
  * Catatan tindakan agronomis (Pemberian irigasi pompa, pemupukan susulan, perbaikan modul surya/baterai).
  * Unggah dokumentasi foto lapangan (opsional).
  * Penutupan status tiket alarm.

### 3.7. Modul 7: Manajemen Program Ketahanan Pangan (`/programs`)
* Katalog program strategis dinas (e.g., *Program Food Estate Kapuas & Pulang Pisau 2026*, *Modernisasi Hortikultura*, dll.).
* Target luasan lahan (Ha), jumlah alokasi unit stasiun IoT, dan persentase utilisasi aktif.

### 3.8. Modul 8: Simulator API & Pengujian Ingest Payload (`/simulator`)
* Generator payload JSON instan untuk pengujian jaringan tanpa perangkat keras fisik.
* Field uji coba: Device Code, Soil Moisture, Raw Analog ADC, Ground Temp, DHT Temp, DHT Humidity, Battery Level, Battery Voltage.
* Live JSON preview dan server response simulation.

### 3.9. Modul 9: Ekspor Laporan & Rekapitulasi (`/reports`)
* Ekspor laporan pembacaan histori sensor dalam format Excel (`.xlsx`) dan PDF.
* Laporan performa kesehatan perangkat dan rekap log insiden bulanan.

### 3.10. Modul 10: Manajemen OTA Firmware ESP32 (`/ota`)
* **Upload Firmware Binary**:
  * Menerima berkas kompilasi `.bin` (Maksimal 10 MB).
  * Input Versi Target (e.g., `1.0.1`), Target Device Code (`DV-001` / All), Catatan Rilis / Changelog, dan Host/IP Server download.
* **Pipeline Tracker Visual (5-Tahap Real-Time)**:
  1. `1. Upload`: Pengunggahan file binary ke penyimpanan server.
  2. `2. Sinyal MQTT`: Pengiriman perintah eksekusi ke topik `nudriin/ota/command`.
  3. `3. Stream HTTP`: ESP32 melakukan download stream binary via HTTP.
  4. `4. Flash Memori`: Penulisan binary ke partisi OTA ESP32 ($0\% - 100\%$).
  5. `5. Reboot & Online`: ESP32 melakukan auto-reboot dan mengirim data identitas versi baru.
* **Terminal Konsol Gelap (Live Console Log)**:
  * Menampilkan feed log real-time dari WebSocket (`INFO`, `WARN`, `ERROR`, `SUCCESS`, `MQTT`, `FILE`).
* **Repositori Firmware Tersimpan**:
  * Tabel riwayat binary: Versi, Nama File, Ukuran (KB), Catatan Rilis, Waktu Upload.
  * **Tombol Aksi Flash OTA**: Memulai deployment OTA ke ESP32.
  * **Tombol Aksi Hapus**: Menghapus file binary fisik dari server beserta riwayatnya.

---

## 4. Spesifikasi Logika Telemetri & Formula Baterai

### 4.1. Formula Rangkaian Pembagi Tegangan Baterai (Voltage Divider)
* **Konfigurasi Hardware**:
  * ESP32 Pin: **GPIO 35 (ADC1_CH7)**.
  * Resistor Seri Atas ($R_1$): $30.000\,\Omega$ ($3\times 10\text{k}\Omega$ seri ke kutub positif baterai).
  * Resistor Bawah ($R_2$): $10.000\,\Omega$ ($1\times 10\text{k}\Omega$ ke GND).
  * Rasio Pembagi ($\text{Divider Ratio}$):
    $$\text{Ratio} = \frac{R_1 + R_2}{R_2} = \frac{30\text{k} + 10\text{k}}{10\text{k}} = 4.0$$
* **Konversi ADC ke Tegangan Baterai**:
  $$V_{\text{pin}} = \left(\frac{\text{rawADC}}{4095.0}\right) \times 3.3\,\text{V}$$
  $$V_{\text{bat}} = V_{\text{pin}} \times 4.0$$
* **Persentase Kapasitas 2S 18650 ($6.4\text{V} - 8.4\text{V}$)**:
  $$\text{Percentage} = \left(\frac{V_{\text{bat}} - 6.4}{8.4 - 6.4}\right) \times 100\%$$
  $$\text{Percentage} = \text{constrain}(\text{Percentage}, 0.0, 100.0)$$

### 4.2. Logika Icon & State Baterai Dashboard
| Rentang Persentase | Level Icon FontAwesome | Warna Status | Kelas Animasi |
| :--- | :--- | :--- | :--- |
| $> 85\%$ | `fa-battery-full` | Emerald (`#059669`) | Standar |
| $61\% - 85\%$ | `fa-battery-three-quarters`| Emerald (`#059669`) | Standar |
| $31\% - 60\%$ | `fa-battery-half` | Amber (`#d97706`) | Standar |
| $16\% - 30\%$ | `fa-battery-quarter` | Rose/Red (`#e11d48`) | Bold |
| $\le 15\%$ | `fa-battery-empty` | Red (`#dc2626`) | `animate-pulse` (Kritis) |

---

## 5. Kebutuhan Non-Fungsional (NFR)

1. **Performance & Latency**:
   * Latensi update WebSocket / MQTT $\le 500\text{ ms}$ dari pembacaan sensor ke pembaruan UI.
   * Render grafik tanpa lagging dengan throttled rendering (maksimal 1 update per detik untuk chart).
2. **Mobile First & Responsive**:
   * Seluruh tampilan harus dapat diakses secara sempurna pada smartphone (PPL di lapangan), tablet, dan layar desktop Command Center.
3. **Resiliency & Offline Detection**:
   * Jika ESP32 tidak mengirimkan data selama 15 menit berturut-turut, status otomatis berubah menjadi `OFFLINE`.
4. **Clean Code & Modular Architecture**:
   * Menggunakan TypeScript dengan *strict type checking*.
   * Mengadopsi arsitektur komponen modular berbasis Next.js App Router (`/app`).
