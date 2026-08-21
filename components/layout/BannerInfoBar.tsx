'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useFarmStore } from '@/lib/store/useFarmStore';

export const BannerInfoBar: React.FC = () => {
  const [espIp, setEspIp] = useState('http://192.168.1.32');
  const [isEspPolling, setIsEspPolling] = useState(false);
  const [espStatus, setEspStatus] = useState<'standby' | 'connecting' | 'connected' | 'error'>('standby');
  const [espMessage, setEspMessage] = useState('Standby');
  const pollingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { devices, updateSensorData, addConsoleLog, showAlertModal } = useFarmStore();
  const onlineCount = devices.filter((d) => d.status !== 'offline').length;

  const sanitizeEspUrl = (input: string) => {
    let str = input.trim();
    str = str.replace(/^http\/\//i, 'http://');
    str = str.replace(/^https\/\//i, 'https://');
    if (!str.startsWith('http://') && !str.startsWith('https://')) {
      str = 'http://' + str;
    }
    try {
      const parsed = new URL(str);
      return parsed.origin;
    } catch {
      return str.replace(/\/$/, '');
    }
  };

  const fetchEspMoisture = (baseUrl: string, isInitial: boolean) => {
    const endpoint = baseUrl + '/api/moisture';
    const startTime = performance.now();

    fetch(endpoint, { mode: 'cors', cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} (${res.statusText})`);
        return res.json();
      })
      .then((data) => {
        const latency = Math.round(performance.now() - startTime);
        setIsEspPolling(true);
        setEspStatus('connected');
        setEspMessage(`${data.soil_moisture}% (A0: ${data.raw_value || '-'} | ${latency}ms)`);

        updateSensorData({
          device_code: data.device_code || 'DV-001',
          soil_moisture: data.soil_moisture,
          raw_value: data.raw_value,
          temperature: data.temperature,
          battery_level: data.battery_level ?? data.battery,
          battery_voltage: data.battery_voltage,
          distance_cm: data.distance_cm,
        });

        if (isInitial) {
          addConsoleLog('SUCCESS', `ESP Direct HTTP Connected: ${endpoint}`);
        }
      })
      .catch((err) => {
        if (isInitial) {
          stopEspPolling();
          showAlertModal({
            type: 'warning',
            title: 'Gagal Koneksi ke Hardware ESP',
            subtitle: `Target Host: ${baseUrl}`,
            message: `Tidak dapat menghubungi endpoint ${endpoint}. Error: ${err.message}`,
            details: [
              { label: 'Target URL', value: baseUrl, color: 'amber' },
              { label: 'Status Jaringan', value: 'Connection Refused / Unreachable', color: 'red' },
              { label: 'Solusi 1', value: 'Pastikan PC & ESP di Wi-Fi sama', color: 'slate' },
              { label: 'Solusi 2', value: 'Gunakan Test Ingest IoT Simulator', color: 'cyan' },
            ],
            primaryAction: {
              label: 'Buka Simulator Ingest',
              onClick: () => {
                window.location.href = '/simulator';
              },
            },
            secondaryAction: {
              label: 'Tutup',
            },
          });
        } else {
          setEspStatus('error');
          setEspMessage('Koneksi Terputus...');
        }
      });
  };

  const toggleEsp = () => {
    if (isEspPolling) {
      stopEspPolling();
    } else {
      startEspPolling();
    }
  };

  const startEspPolling = () => {
    const cleanUrl = sanitizeEspUrl(espIp);
    setEspIp(cleanUrl);
    setEspStatus('connecting');
    setEspMessage('Menghubungkan...');
    setIsEspPolling(true);

    fetchEspMoisture(cleanUrl, true);

    if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
    pollingTimerRef.current = setInterval(() => {
      fetchEspMoisture(cleanUrl, false);
    }, 2500);
  };

  const stopEspPolling = () => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
    setIsEspPolling(false);
    setEspStatus('standby');
    setEspMessage('Standby');
  };

  const handleDiagnose = () => {
    const cleanUrl = sanitizeEspUrl(espIp);
    const endpoint = cleanUrl + '/api/moisture';
    const startTime = performance.now();

    fetch(endpoint, { mode: 'cors', cache: 'no-store' })
      .then((res) => res.json().then((json) => ({ status: res.status, json, latency: Math.round(performance.now() - startTime) })))
      .then((resData) => {
        showAlertModal({
          type: 'success',
          title: 'Diagnosa Hardware ESP Berhasil',
          subtitle: `HTTP ${resData.status} - Sinkronisasi 100% Valid`,
          badge: `${resData.latency} ms`,
          message: 'Koneksi lokal ESP32 langsung terhubung dan mengirim data mikroklimat.',
          details: [
            { label: 'Device Code', value: resData.json.device_code || 'DV-001', color: 'cyan' },
            { label: 'Latency Respons', value: `${resData.latency} ms`, color: 'emerald' },
            { label: 'Kelembaban Tanah', value: `${resData.json.soil_moisture}%`, color: 'emerald' },
            { label: 'Raw ADC (A0)', value: resData.json.raw_value || '-', color: 'slate' },
          ],
          primaryAction: {
            label: 'Mulai Live Polling',
            onClick: () => startEspPolling(),
          },
          secondaryAction: {
            label: 'Tutup',
          },
        });
      })
      .catch((err) => {
        showAlertModal({
          type: 'error',
          title: 'Diagnosa Hardware Gagal',
          subtitle: 'Koneksi HTTP Tidak Dapat Terbuka',
          message: `Gagal mengakses ${endpoint}. Pastikan IP benar atau gunakan mode MQTT / Simulator. Error: ${err.message}`,
        });
      });
  };

  return (
    <div className="mb-5 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 rounded-2xl p-4 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-700/50">
      <div className="flex items-center space-x-3">
        <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
          <i className="fa-solid fa-tower-cell text-2xl"></i>
        </div>
        <div>
          <h2 className="text-sm sm:text-base font-bold">
            Sistem Monitoring Terpadu Lahan Pertanian Prov. Kalteng
          </h2>
          <p className="text-xs text-slate-300">
            Terhubung dengan <span className="font-bold text-emerald-400">{onlineCount} / {devices.length} Perangkat Sensor IoT</span> di 14 Kabupaten/Kota Kalteng.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {/* Direct ESP HTTP Panel */}
        <div className="flex items-center bg-slate-900/90 border border-slate-700 rounded-xl p-1.5 space-x-2 shadow-inner">
          <i className="fa-solid fa-microchip text-emerald-400 text-sm ml-1"></i>
          <input
            type="text"
            value={espIp}
            onChange={(e) => setEspIp(e.target.value)}
            placeholder="http://192.168.1.32"
            className="bg-slate-800 text-emerald-300 text-xs px-2.5 py-1 rounded-lg font-mono border border-slate-700 focus:outline-none w-36 sm:w-44"
          />
          <button
            onClick={toggleEsp}
            className={`px-3 py-1 font-bold rounded-lg transition text-xs flex items-center gap-1 shadow-md text-white ${
              isEspPolling ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            <i className="fa-solid fa-plug text-[10px]"></i>
            <span>{isEspPolling ? 'Putus' : 'Konek ESP'}</span>
          </button>
          <button
            onClick={handleDiagnose}
            className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition text-xs flex items-center gap-1 shadow-md"
          >
            <i className="fa-solid fa-stethoscope text-[10px]"></i>
            <span>Diagnosa</span>
          </button>
        </div>

        {/* ESP Status Badge */}
        <span
          className={`px-3 py-1 rounded-lg border flex items-center gap-1.5 ${
            espStatus === 'connected'
              ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
              : espStatus === 'connecting'
              ? 'bg-amber-950 text-amber-300 border-amber-700'
              : espStatus === 'error'
              ? 'bg-red-950 text-red-300 border-red-700'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              espStatus === 'connected'
                ? 'bg-emerald-400 animate-pulse'
                : espStatus === 'connecting'
                ? 'bg-amber-400 animate-ping'
                : espStatus === 'error'
                ? 'bg-red-500'
                : 'bg-slate-500'
            }`}
          ></span>
          <span>ESP: <strong>{espMessage}</strong></span>
        </span>

        {/* Quick Simulator link */}
        <Link
          href="/simulator"
          className="px-3 py-1 bg-amber-500 hover:bg-amber-600 font-bold text-slate-900 rounded-lg transition flex items-center gap-1 shadow-sm"
        >
          <i className="fa-solid fa-vial"></i>
          <span>Test Ingest IoT</span>
        </Link>
      </div>
    </div>
  );
};
