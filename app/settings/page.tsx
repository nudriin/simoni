'use client';

import React, { useState, useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { NetworkInterfaceInfo } from '@/types';

type SettingsTab = 'mqtt' | 'network' | 'operational' | 'database';

export default function SettingsPage() {
  const { showToast, showAlertModal } = useFarmStore();

  const [activeTab, setActiveTab] = useState<SettingsTab>('mqtt');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingMqtt, setTestingMqtt] = useState(false);
  const [mqttTestResult, setMqttTestResult] = useState<{ success: boolean; message: string; latency_ms?: number } | null>(null);

  // MQTT Settings State
  const [mqttProtocol, setMqttProtocol] = useState('mqtt');
  const [mqttHost, setMqttHost] = useState('broker.emqx.io');
  const [mqttPort, setMqttPort] = useState('1883');
  const [mqttUsername, setMqttUsername] = useState('');
  const [mqttPassword, setMqttPassword] = useState('');
  const [mqttClientPrefix, setMqttClientPrefix] = useState('simoni_server_');
  const [mqttRootTopic, setMqttRootTopic] = useState('simoni/');
  const [liveMqttStatus, setLiveMqttStatus] = useState<{ connected: boolean; current_broker: string }>({
    connected: false,
    current_broker: 'mqtt://broker.emqx.io:1883',
  });

  // Server & Network Settings State
  const [serverPublicUrl, setServerPublicUrl] = useState('');
  const [serverLanIp, setServerLanIp] = useState('192.168.1.20');
  const [serverPort, setServerPort] = useState('3000');
  const [networkInterfaces, setNetworkInterfaces] = useState<NetworkInterfaceInfo[]>([]);

  // Operational Settings State
  const [offlineTimeoutMinutes, setOfflineTimeoutMinutes] = useState('15');
  const [criticalBatteryThreshold, setCriticalBatteryThreshold] = useState('20');
  const [whatsappGatewayUrl, setWhatsappGatewayUrl] = useState('https://api.wazap.id/v1/send');
  const [whatsappApiKey, setWhatsappApiKey] = useState('');

  // Load Settings from API
  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();

      if (data.success && data.settings) {
        const s = data.settings;
        if (s.mqtt_protocol) setMqttProtocol(s.mqtt_protocol);
        if (s.mqtt_host) setMqttHost(s.mqtt_host);
        if (s.mqtt_port) setMqttPort(s.mqtt_port);
        if (s.mqtt_username !== undefined) setMqttUsername(s.mqtt_username);
        if (s.mqtt_password !== undefined) setMqttPassword(s.mqtt_password);
        if (s.mqtt_client_prefix) setMqttClientPrefix(s.mqtt_client_prefix);
        if (s.mqtt_root_topic) setMqttRootTopic(s.mqtt_root_topic);

        if (s.server_public_url !== undefined) setServerPublicUrl(s.server_public_url);
        if (s.server_lan_ip) setServerLanIp(s.server_lan_ip);
        if (s.server_port) setServerPort(s.server_port);

        if (s.offline_timeout_minutes) setOfflineTimeoutMinutes(s.offline_timeout_minutes);
        if (s.critical_battery_threshold) setCriticalBatteryThreshold(s.critical_battery_threshold);
        if (s.whatsapp_gateway_url) setWhatsappGatewayUrl(s.whatsapp_gateway_url);
        if (s.whatsapp_api_key !== undefined) setWhatsappApiKey(s.whatsapp_api_key);

        if (data.mqtt_status) setLiveMqttStatus(data.mqtt_status);
        if (data.network_interfaces) setNetworkInterfaces(data.network_interfaces);
      }
    } catch (err) {
      console.warn('Gagal memuat pengaturan:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const fullBrokerUrl = `${mqttProtocol}://${mqttHost}:${mqttPort}`;

  // Test MQTT Connection
  const handleTestMqtt = async () => {
    setTestingMqtt(true);
    setMqttTestResult(null);
    try {
      const res = await fetch('/api/mqtt/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          broker_url: fullBrokerUrl,
          username: mqttUsername || undefined,
          password: mqttPassword || undefined,
        }),
      });
      const data = await res.json();
      setMqttTestResult(data);
      if (data.success) {
        showToast('Koneksi MQTT Sukses', data.message, 'success');
      } else {
        showToast('Koneksi MQTT Gagal', data.message, 'error');
      }
    } catch (err: any) {
      const errRes = { success: false, message: err.message || 'Error saat menghubungi server penguji' };
      setMqttTestResult(errRes);
      showToast('Error', errRes.message, 'error');
    } finally {
      setTestingMqtt(false);
    }
  };

  // Auto-detect public URL from browser origin
  const handleDetectCurrentOrigin = () => {
    if (typeof window !== 'undefined') {
      const origin = window.location.origin;
      setServerPublicUrl(origin);
      showToast('Domain Terdeteksi', `URL Publik disetel ke ${origin}`, 'info');
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        settings: {
          mqtt_broker_url: fullBrokerUrl,
          mqtt_protocol: mqttProtocol,
          mqtt_host: mqttHost,
          mqtt_port: mqttPort,
          mqtt_username: mqttUsername,
          mqtt_password: mqttPassword,
          mqtt_client_prefix: mqttClientPrefix,
          mqtt_root_topic: mqttRootTopic,
          server_public_url: serverPublicUrl.trim(),
          server_lan_ip: serverLanIp,
          server_port: serverPort,
          offline_timeout_minutes: offlineTimeoutMinutes,
          critical_battery_threshold: criticalBatteryThreshold,
          whatsapp_gateway_url: whatsappGatewayUrl,
          whatsapp_api_key: whatsappApiKey,
        },
      };

      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Pengaturan Disimpan', data.message, 'success');
        showAlertModal({
          type: 'success',
          title: 'Pengaturan Berhasil Disimpan',
          subtitle: 'Konfigurasi Sistem SiMONI-TANI',
          badge: 'Aktif',
          message: 'Konfigurasi MQTT, jaringan VPS server, dan ambang batas telemetri berhasil diperbarui dan diselaraskan ke database MySQL.',
          details: [
            { label: 'MQTT Broker Target', value: fullBrokerUrl, color: 'emerald' },
            { label: 'Public VPS URL', value: serverPublicUrl || `http://${serverLanIp}:${serverPort}`, color: 'cyan' },
            { label: 'Prefix Topik', value: mqttRootTopic, color: 'slate' },
          ],
        });
        loadSettings();
      } else {
        showToast('Gagal Menyimpan', data.message, 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // Preset Handlers
  const applyPreset = (preset: 'emqx' | 'mosquitto' | 'hivemq' | 'localhost') => {
    if (preset === 'emqx') {
      setMqttProtocol('mqtt');
      setMqttHost('broker.emqx.io');
      setMqttPort('1883');
    } else if (preset === 'mosquitto') {
      setMqttProtocol('mqtt');
      setMqttHost('test.mosquitto.org');
      setMqttPort('1883');
    } else if (preset === 'hivemq') {
      setMqttProtocol('mqtt');
      setMqttHost('broker.hivemq.com');
      setMqttPort('1883');
    } else if (preset === 'localhost') {
      setMqttProtocol('mqtt');
      setMqttHost('127.0.0.1');
      setMqttPort('1883');
    }
    showToast('Preset Diterapkan', `Broker disetel ke ${preset.toUpperCase()}`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-5 rounded-2xl text-white shadow-lg border border-slate-700/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-2xl border border-indigo-500/30">
            <i className="fa-solid fa-gears"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold">Pusat Konfigurasi & Pengaturan Sistem</h2>
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold rounded-full border border-indigo-500/30">
                System Engine
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Kelola server MQTT Broker, IP/Domain VPS Gateway OTA, interval telemetri, dan parameter operasional
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-3 text-xs">
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-left">
            <span className="text-[10px] text-slate-400 block">Koneksi MQTT Engine:</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  liveMqttStatus.connected ? 'bg-emerald-400 animate-ping' : 'bg-rose-400'
                }`}
              ></span>
              <span className="font-bold text-slate-200">
                {liveMqttStatus.connected ? 'TERHUBUNG' : 'OFFLINE / RECONNECTING'}
              </span>
            </div>
          </div>
          <div className="bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700/80 text-left">
            <span className="text-[10px] text-slate-400 block">Database Storage:</span>
            <span className="font-bold text-emerald-400 text-xs">MySQL (Active)</span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setActiveTab('mqtt')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${
            activeTab === 'mqtt'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <i className="fa-solid fa-tower-broadcast"></i>
          <span>1. Server MQTT Broker</span>
        </button>

        <button
          onClick={() => setActiveTab('network')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${
            activeTab === 'network'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <i className="fa-solid fa-network-wired"></i>
          <span>2. Jaringan & VPS Gateway OTA</span>
        </button>

        <button
          onClick={() => setActiveTab('operational')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${
            activeTab === 'operational'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <i className="fa-solid fa-sliders"></i>
          <span>3. Ambang Batas & Notifikasi</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 ${
            activeTab === 'database'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <i className="fa-solid fa-database"></i>
          <span>4. Status Basis Data</span>
        </button>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-5">
        {/* ================= TAB 1: MQTT BROKER SETTINGS ================= */}
        {activeTab === 'mqtt' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Konfigurasi Server Broker MQTT</h3>
                <p className="text-xs text-slate-500">
                  Pengaturan broker pengirim telemetri stasiun sensor IoT dan jalur sinyal OTA Firmware
                </p>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">Preset:</span>
                <button
                  type="button"
                  onClick={() => applyPreset('emqx')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-lg text-[11px] font-semibold border border-slate-200 transition"
                >
                  EMQX Public
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('mosquitto')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-lg text-[11px] font-semibold border border-slate-200 transition"
                >
                  Mosquitto
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('hivemq')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-lg text-[11px] font-semibold border border-slate-200 transition"
                >
                  HiveMQ
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('localhost')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-lg text-[11px] font-semibold border border-slate-200 transition"
                >
                  Localhost
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Protokol Komunikasi:
                </label>
                <select
                  value={mqttProtocol}
                  onChange={(e) => setMqttProtocol(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-semibold"
                >
                  <option value="mqtt">mqtt:// (Standard TCP)</option>
                  <option value="mqtts">mqtts:// (SSL / TLS Secure)</option>
                  <option value="ws">ws:// (WebSocket)</option>
                  <option value="wss">wss:// (WebSocket Secure)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Hostname / IP Broker:
                </label>
                <input
                  type="text"
                  value={mqttHost}
                  onChange={(e) => setMqttHost(e.target.value)}
                  placeholder="broker.emqx.io"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Port Broker:
                </label>
                <input
                  type="number"
                  value={mqttPort}
                  onChange={(e) => setMqttPort(e.target.value)}
                  placeholder="1883"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Username Autentikasi (Opsional):
                </label>
                <input
                  type="text"
                  value={mqttUsername}
                  onChange={(e) => setMqttUsername(e.target.value)}
                  placeholder="Kosongkan jika broker publik"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password Autentikasi (Opsional):
                </label>
                <input
                  type="password"
                  value={mqttPassword}
                  onChange={(e) => setMqttPassword(e.target.value)}
                  placeholder="Kosongkan jika tanpa password"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Client ID Prefix:
                </label>
                <input
                  type="text"
                  value={mqttClientPrefix}
                  onChange={(e) => setMqttClientPrefix(e.target.value)}
                  placeholder="simoni_server_"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Root Topic Prefix:
                </label>
                <input
                  type="text"
                  value={mqttRootTopic}
                  onChange={(e) => setMqttRootTopic(e.target.value)}
                  placeholder="simoni/"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Test Connection Banner & Button */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-800">Uji Koneksi Real-Time ke Broker</div>
                <p className="text-[11px] text-slate-500">
                  Target: <span className="font-mono font-bold text-indigo-700">{fullBrokerUrl}</span>
                </p>
                {mqttTestResult && (
                  <div
                    className={`mt-2 text-xs font-bold flex items-center gap-1.5 ${
                      mqttTestResult.success ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    <i
                      className={`fa-solid ${
                        mqttTestResult.success ? 'fa-circle-check' : 'fa-triangle-exclamation'
                      }`}
                    ></i>
                    <span>{mqttTestResult.message}</span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleTestMqtt}
                disabled={testingMqtt}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 self-start sm:self-auto disabled:opacity-50"
              >
                <i className={`fa-solid ${testingMqtt ? 'fa-spinner fa-spin' : 'fa-plug-circle-bolt'}`}></i>
                <span>{testingMqtt ? 'Menguji Koneksi...' : 'Tes Koneksi Broker'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= TAB 2: NETWORK & VPS OTA GATEWAY ================= */}
        {activeTab === 'network' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-800 text-base">Konfigurasi Jaringan VPS & Gateway OTA</h3>
              <p className="text-xs text-slate-500">
                Tentukan domain publik atau alamat IP server agar perangkat ESP32 di lahan dapat mengunduh firmware `.bin` melalui internet
              </p>
            </div>

            {/* Public VPS Domain / URL Option */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Alamat Domain Publik / IP VPS (Rekomendasi untuk Deploy VPS):
                </label>
                <button
                  type="button"
                  onClick={handleDetectCurrentOrigin}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <i className="fa-solid fa-crosshairs text-[10px]"></i>
                  <span>Gunakan URL Browser Saat Ini</span>
                </button>
              </div>
              <input
                type="text"
                value={serverPublicUrl}
                onChange={(e) => setServerPublicUrl(e.target.value)}
                placeholder="Contoh: https://simoni.kalteng.go.id atau http://103.123.45.67:3000"
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono font-semibold text-slate-800"
              />
              <p className="text-[11px] text-slate-500">
                *Jika diisi, URL ini akan otomatis dikirimkan ke ESP32 saat deploy OTA. Kosongkan jika ingin sistem mendeteksi secara otomatis dari IP lokal LAN di bawah.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Pilihan Fallback IP Host Lokal (Development / LAN):
                </label>
                <select
                  value={serverLanIp}
                  onChange={(e) => setServerLanIp(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono font-bold text-indigo-700"
                >
                  {networkInterfaces.map((net, idx) => (
                    <option key={idx} value={net.address}>
                      {net.address} ({net.name} {net.isWifi ? '- Wi-Fi' : ''})
                    </option>
                  ))}
                  <option value="192.168.1.20">192.168.1.20 (Custom LAN)</option>
                  <option value="localhost">localhost (127.0.0.1)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Port Server HTTP (Next.js):
                </label>
                <input
                  type="number"
                  value={serverPort}
                  onChange={(e) => setServerPort(e.target.value)}
                  placeholder="3000"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
              </div>
            </div>

            {/* Live Preview Box */}
            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200">
              <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider block mb-1">
                Preview URL Unduhan Firmware yang Diterima ESP32:
              </span>
              <code className="text-xs font-mono text-indigo-900 font-bold bg-white px-3 py-2 rounded-lg border border-indigo-200 block truncate">
                {serverPublicUrl.trim()
                  ? `${serverPublicUrl.trim().replace(/\/+$/, '')}/firmware/[TIMESTAMP]_FarmMonitor.bin`
                  : `http://${serverLanIp}:${serverPort}/firmware/[TIMESTAMP]_FarmMonitor.bin`}
              </code>
              <p className="text-[11px] text-indigo-700 mt-1.5">
                Pastikan perangkat ESP32 dapat mengakses URL ini melalui jaringan internet seluler / Wi-Fi lapangan.
              </p>
            </div>
          </div>
        )}

        {/* ================= TAB 3: OPERATIONAL & ALERTS ================= */}
        {activeTab === 'operational' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-800 text-base">Ambang Batas & Notifikasi Otomatis</h3>
              <p className="text-xs text-slate-500">
                Aturan pemicu alarm status offline perangkat dan integrasi gateway WhatsApp PPL
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Batas Waktu Status Offline (Inactivity Timeout):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={offlineTimeoutMinutes}
                    onChange={(e) => setOfflineTimeoutMinutes(e.target.value)}
                    placeholder="15"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                    required
                  />
                  <span className="text-xs font-semibold text-slate-500 flex-shrink-0">Menit</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Perangkat ditandai offline jika tidak mengirim telemetri melebihi waktu ini.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ambang Peringatan Baterai Kritis (%):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={criticalBatteryThreshold}
                    onChange={(e) => setCriticalBatteryThreshold(e.target.value)}
                    placeholder="20"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                    required
                  />
                  <span className="text-xs font-semibold text-slate-500 flex-shrink-0">%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Memicu peringatan tegangan baterai rendah ke buku log PPL.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  WhatsApp API Gateway Endpoint (Wazap.id / Fonnte):
                </label>
                <input
                  type="text"
                  value={whatsappGatewayUrl}
                  onChange={(e) => setWhatsappGatewayUrl(e.target.value)}
                  placeholder="https://api.wazap.id/v1/send"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  API Key / Token Notifikasi WhatsApp:
                </label>
                <input
                  type="password"
                  value={whatsappApiKey}
                  onChange={(e) => setWhatsappApiKey(e.target.value)}
                  placeholder="Token otorisasi API WhatsApp"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: DATABASE & STATUS ================= */}
        {activeTab === 'database' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-800 text-base">Status Koneksi Basis Data & Sinkronisasi</h3>
              <p className="text-xs text-slate-500">
                Pemeriksaan konektivitas engine database MySQL dan relasi entitas Prisma ORM
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Database Server</span>
                <span className="text-sm font-bold text-slate-900 mt-1 block">MySQL 8.x / Laragon</span>
                <span className="text-[10px] text-emerald-600 font-mono font-bold mt-0.5 block">localhost:3306</span>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Database Name</span>
                <span className="text-sm font-bold text-slate-900 mt-1 block font-mono">simoni</span>
                <span className="text-[10px] text-slate-500 mt-0.5 block">User: root (tanpa password)</span>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ORM Layer</span>
                <span className="text-sm font-bold text-emerald-700 mt-1 block font-mono">Prisma Client v6.4</span>
                <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">Synced & Generated</span>
              </div>
            </div>
          </div>
        )}

        {/* Global Save Button Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Perubahan akan langsung diterapkan ke server Next.js & basis data MySQL.
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={loadSettings}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
            >
              Batal / Reset Form
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
            >
              <i className={`fa-solid ${saving ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`}></i>
              <span>{saving ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
