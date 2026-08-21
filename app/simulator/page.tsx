'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFarmStore } from '@/lib/store/useFarmStore';

export default function SimulatorPage() {
  const router = useRouter();
  const { devices, updateSensorData, addConsoleLog, showAlertModal } = useFarmStore();

  const [selectedCode, setSelectedCode] = useState('DV-001');
  const [moisture, setMoisture] = useState(28.5);
  const [temp, setTemp] = useState(38.2);
  const [nutrient, setNutrient] = useState(1.8);
  const [battery, setBattery] = useState(85);
  const [distanceCm, setDistanceCm] = useState(14);
  const [jsonResponse, setJsonResponse] = useState<string>('Belum ada request dikirim...');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const dev = devices.find((d) => d.device_code === selectedCode);
    if (dev) {
      setMoisture(dev.moisture);
      setTemp(dev.temp);
      setNutrient(dev.nutrient);
      setBattery(dev.battery);
      if (dev.distance_cm) setDistanceCm(dev.distance_cm);
    }
  }, [selectedCode, devices]);

  const computedVoltage = parseFloat((6.4 + (battery / 100.0) * 2.0).toFixed(2));
  const rawAdc = Math.round(((computedVoltage / 4.0) / 3.3) * 4095);

  const payloadPreview = {
    device_code: selectedCode,
    recorded_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
    soil_moisture: moisture,
    temperature: temp,
    air_temperature: parseFloat((temp + 2.1).toFixed(1)),
    air_humidity: parseFloat(Math.max(30, 80 - moisture * 0.8).toFixed(1)),
    nutrient_value: nutrient,
    battery_level: battery,
    battery_voltage: computedVoltage,
    raw_adc: rawAdc,
    distance_cm: distanceCm,
    signal_strength: -75,
  };

  const handleSendPayload = async () => {
    setIsSending(true);
    try {
      const res = await fetch('/api/telemetry/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device_code: selectedCode,
          soil_moisture: moisture,
          temperature: temp,
          nutrient_value: nutrient,
          battery_level: battery,
          battery_voltage: computedVoltage,
          raw_value: rawAdc,
          distance_cm: distanceCm,
        }),
      });

      const data = await res.json();
      setJsonResponse(JSON.stringify(data, null, 2));

      // Direct client-side state update for instant responsive feel
      updateSensorData({
        device_code: selectedCode,
        soil_moisture: moisture,
        temperature: temp,
        nutrient_value: nutrient,
        battery_level: battery,
        battery_voltage: computedVoltage,
        distance_cm: distanceCm,
        raw_value: rawAdc,
      });

      addConsoleLog('STATUS', `Simulasi Ingest: ${selectedCode} | Moist: ${moisture}% | Temp: ${temp}°C`);

      const hasAlert = moisture < 35.0 || temp > 35.0 || battery < 20;

      showAlertModal({
        type: hasAlert ? 'warning' : 'success',
        title: 'Simulasi Ingest Berhasil (HTTP 200)',
        subtitle: `Paket Telemetri ${selectedCode} Diterima & Disimpan ke MySQL`,
        badge: selectedCode,
        message: 'Data sensor dan tegangan baterai telah disiarkan ke SSE Bridge dan masuk ke database.',
        details: [
          { label: 'Kode Perangkat', value: selectedCode, color: 'cyan' },
          {
            label: 'Kelembaban Tanah',
            value: `${moisture}%`,
            color: moisture < 35 ? 'red' : 'emerald',
            highlight: moisture < 35,
          },
          {
            label: 'Suhu Lahan',
            value: `${temp} °C`,
            color: temp > 35 ? 'red' : 'emerald',
            highlight: temp > 35,
          },
          {
            label: 'Daya Baterai 2S',
            value: `${battery}% (${computedVoltage}V)`,
            color: battery < 20 ? 'red' : 'emerald',
            highlight: battery < 20,
          },
          { label: 'Nutrisi Tanah (EC)', value: `${nutrient} mS/cm`, color: 'slate' },
          {
            label: 'Status Peringatan',
            value: hasAlert ? '🚨 ALARM AKTIF' : '✅ KONDISI NORMAL',
            color: hasAlert ? 'red' : 'emerald',
            highlight: hasAlert,
          },
        ],
        primaryAction: {
          label: 'Lihat di Monitoring',
          onClick: () => router.push('/monitoring'),
        },
        secondaryAction: {
          label: 'Tutup',
        },
      });
    } catch (err: any) {
      setJsonResponse(JSON.stringify({ error: err.message }, null, 2));
      showAlertModal({
        type: 'error',
        title: 'Simulasi Ingest Gagal',
        subtitle: 'Terjadi Kesalahan Jaringan / Server',
        message: err.message || 'Gagal mengirimkan payload simulasi.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const applyPreset = (type: 'dry' | 'hot' | 'lowbat' | 'ideal') => {
    if (type === 'dry') {
      setMoisture(24.5);
      setTemp(32.0);
      setBattery(80);
    } else if (type === 'hot') {
      setMoisture(38.0);
      setTemp(38.5);
      setBattery(75);
    } else if (type === 'lowbat') {
      setMoisture(45.0);
      setTemp(29.0);
      setBattery(14);
    } else if (type === 'ideal') {
      setMoisture(48.5);
      setTemp(28.5);
      setBattery(90);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-lg border border-slate-800">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-mono font-bold text-sm">
            API
          </div>
          <div>
            <h3 className="font-bold text-base text-white">
              Simulator & Live Ingest Testbed Sensor IoT ESP32
            </h3>
            <p className="text-xs text-slate-400">
              Pengujian aliran data telemetri, pemicu alarm batas aman, dan formula baterai 2S tanpa hardware fisik
            </p>
          </div>
        </div>

        {/* Preset Scenarios */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold mr-1">Preset Skenario Uji:</span>
          <button
            onClick={() => applyPreset('dry')}
            className="px-2.5 py-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 rounded-lg transition"
          >
            🔥 Kekeringan Lahan (&lt; 35%)
          </button>
          <button
            onClick={() => applyPreset('hot')}
            className="px-2.5 py-1 bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 rounded-lg transition"
          >
            ☀️ Suhu Ekstrem (&gt; 35°C)
          </button>
          <button
            onClick={() => applyPreset('lowbat')}
            className="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded-lg transition"
          >
            🪫 Baterai Kritis (&lt; 20%)
          </button>
          <button
            onClick={() => applyPreset('ideal')}
            className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg transition"
          >
            🌱 Kondisi Ideal
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
          {/* Controls Form */}
          <div className="space-y-3.5 bg-slate-800/60 p-4 rounded-xl border border-slate-700">
            <div className="font-bold text-xs text-indigo-300 uppercase tracking-wider">
              Form Parameter Telemetri
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Pilih Perangkat IoT Target:
              </label>
              <select
                value={selectedCode}
                onChange={(e) => setSelectedCode(e.target.value)}
                className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.device_code}>
                    {d.device_code} - {d.farm_name} ({d.kabupaten})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Kelembaban Tanah (%):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={moisture}
                  onChange={(e) => setMoisture(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="text-[10px] text-amber-400">Batas Min: 35.0%</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Suhu Tanah (°C):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={temp}
                  onChange={(e) => setTemp(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="text-[10px] text-red-400">Batas Max: 35.0°C</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Nutrisi EC (mS/cm):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={nutrient}
                  onChange={(e) => setNutrient(parseFloat(e.target.value) || 0)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Baterai 2S (%):
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={battery}
                  onChange={(e) => setBattery(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none font-mono"
                />
                <span className="text-[10px] text-indigo-300 font-mono">≈ {computedVoltage}V</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Ultrasonik (cm):
                </label>
                <input
                  type="number"
                  value={distanceCm}
                  onChange={(e) => setDistanceCm(parseInt(e.target.value, 10) || 0)}
                  className="w-full text-xs bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none font-mono"
                />
              </div>
            </div>

            <button
              onClick={handleSendPayload}
              disabled={isSending}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 font-bold text-xs text-white rounded-lg shadow-md transition flex items-center justify-center space-x-2"
            >
              {isSending ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>Mengirimkan ke Server...</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-paper-plane"></i>
                  <span>Kirim Payload API (Simulasi Ingest)</span>
                </>
              )}
            </button>
          </div>

          {/* JSON Terminal Preview */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-bold text-emerald-400 mb-2 flex items-center justify-between">
                <span>JSON Request Payload:</span>
                <span className="text-[10px] text-slate-500 font-mono">Header: X-Device-Token</span>
              </div>
              <pre className="text-amber-300 overflow-x-auto bg-slate-900/90 p-3 rounded-lg border border-slate-800 text-[11px] max-h-48 custom-scrollbar">
                {JSON.stringify(payloadPreview, null, 2)}
              </pre>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="text-[11px] font-bold text-sky-400 mb-1">Server Response (HTTP API):</div>
              <pre className="text-emerald-400 font-mono text-[11px] max-h-28 overflow-x-auto bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                {jsonResponse}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
