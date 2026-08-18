import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Device, AlertItem, ProgramKalteng } from '@/types';

export function exportSensorTelemetryExcel(devices: Device[]) {
  const data = devices.map((d) => ({
    'Kode Perangkat': d.device_code,
    'Nama Lahan': d.farm_name,
    'Pemilik / Poktan': d.owner,
    'Kabupaten': d.kabupaten,
    'Kecamatan': d.kecamatan,
    'Komoditas': d.crop,
    'Kelembaban Tanah (%)': d.moisture,
    'Suhu Tanah (°C)': d.temp,
    'Suhu Udara (°C)': d.air_temp ?? '-',
    'Kelembaban Udara (%)': d.air_humidity ?? '-',
    'Nutrisi EC (mS/cm)': d.nutrient,
    'Baterai (%)': d.battery,
    'Tegangan Baterai (V)': d.battery_v ?? '-',
    'Sinyal (dBm)': d.signal,
    'Status': d.status.toUpperCase(),
    'Program': d.program,
    'Waktu Catat': new Date().toLocaleString('id-ID'),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Histori Sensor');

  XLSX.writeFile(workbook, `Laporan_Sensor_SiMONI_TANI_${Date.now()}.xlsx`);
}

export function exportAlertsPdf(alerts: AlertItem[]) {
  const doc = new jsPDF();

  // Header Title
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text('PEMERINTAH PROVINSI KALIMANTAN TENGAH', 105, 15, { align: 'center' });
  doc.setFontSize(11);
  doc.setTextColor(5, 150, 105);
  doc.text('DINAS TANAMAN PANGAN, HORTIKULTURA DAN PETERNAKAN', 105, 22, { align: 'center' });
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Sistem Monitoring Presisi Pertanian Terpadu (SiMONI-TANI KALTENG)', 105, 28, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(14, 32, 196, 32);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('REKAPITULASI INSIDEN & PERINGATAN AMBANG BATAS SENSOR', 14, 40);
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Waktu Unduh: ${new Date().toLocaleString('id-ID')} WIB`, 14, 45);

  const tableBody = alerts.map((a) => [
    a.device_code,
    a.kabupaten,
    a.type,
    a.severity.toUpperCase(),
    a.status.toUpperCase(),
    a.triggered_at,
    a.assigned_to || 'PPL',
  ]);

  autoTable(doc, {
    startY: 50,
    head: [['Kode', 'Wilayah', 'Jenis Alarm', 'Tingkat', 'Status', 'Waktu', 'Petugas PPL']],
    body: tableBody,
    theme: 'grid',
    headStyles: { fillColor: [5, 150, 105], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
  });

  doc.save(`Laporan_Rekap_Alarm_SiMONI_TANI_${Date.now()}.pdf`);
}

export function exportProgramsExcel(programs: ProgramKalteng[]) {
  const data = programs.map((p) => ({
    'Kode Program': p.code,
    'Nama Program Strategis': p.name,
    'Deskripsi': p.desc,
    'Alokasi Stasiun Sensor': `${p.active_devices} Unit`,
    'Target Luasan Lahan': p.target_ha,
    'Alokasi Anggaran': p.budget_allocated || '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Program Bantuan');

  XLSX.writeFile(workbook, `Laporan_Program_Bantuan_Kalteng_${Date.now()}.xlsx`);
}
