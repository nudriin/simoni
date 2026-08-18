'use client';

import { useEffect, useRef } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';

export function useMqttStream() {
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    updateSensorData,
    updateDeviceInfo,
    updateOtaStatus,
    addConsoleLog,
    setMqttConnected,
    addNewAlert,
    setNetworkInfo,
    setFirmwareHistory,
  } = useFarmStore();

  useEffect(() => {
    // Initial fetch for OTA info and network detection
    fetch('/api/ota/info')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          if (data.server_ip && data.server_port) {
            setNetworkInfo(data.server_ip, data.server_port, data.all_ips || []);
          }
          if (data.history) {
            setFirmwareHistory(data.history);
          }
          if (data.device_info) {
            updateDeviceInfo(data.device_info);
          }
          if (data.latest_ota_status) {
            updateOtaStatus(data.latest_ota_status);
          }
        }
      })
      .catch((err) => console.warn('Gagal fetch initial /api/ota/info:', err));

    function connectSSE() {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      console.log('[SSE] Connecting to /api/sse stream...');
      const es = new EventSource('/api/sse');
      eventSourceRef.current = es;

      es.onopen = () => {
        console.log('[SSE] Connected to real-time bridge');
        setMqttConnected(true);
        addConsoleLog('INFO', 'Terhubung ke server Server-Sent Events (SSE) & MQTT Bridge.');
      };

      es.addEventListener('init', (e) => {
        try {
          const data = JSON.parse(e.data);
          setMqttConnected(data.mqttConnected);
        } catch {}
      });

      es.addEventListener('mqtt_status', (e) => {
        try {
          const data = JSON.parse(e.data);
          setMqttConnected(data.connected);
          if (data.connected) {
            addConsoleLog('MQTT', 'Koneksi ke MQTT Broker (broker.emqx.io) Aktif.');
          } else {
            addConsoleLog('WARN', 'Koneksi ke MQTT Broker terputus.');
          }
        } catch {}
      });

      es.addEventListener('sensor_data', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateSensorData(data);
          addConsoleLog(
            'STATUS',
            `Data Sensor Masuk (${data.device_code || 'DV-001'}): Kelembaban ${data.soil_moisture}%, Suhu ${data.temperature ?? '-'}°C, Baterai ${data.battery_level ?? data.battery_pct ?? '-'}%`
          );
        } catch {}
      });

      es.addEventListener('device_info', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateDeviceInfo(data);
          addConsoleLog(
            'INFO',
            `Identitas Device: ${data.device_code || 'DV-001'} | Firmware v${data.firmware_version || '1.0.1'} | IP: ${data.ip || '-'}`
          );
        } catch {}
      });

      es.addEventListener('ota_status', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateOtaStatus(data);
          const status = (data.status || 'STATUS').toUpperCase();
          addConsoleLog(
            status === 'SUCCESS' ? 'SUCCESS' : status === 'FAILED' ? 'ERROR' : 'STATUS',
            `[OTA Status] ${data.message || status} (${data.progress || 0}%)`
          );
        } catch {}
      });

      es.addEventListener('ota_command', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateOtaStatus({ status: 'COMMAND_SENT', progress: 15, message: 'Perintah OTA terkirim ke MQTT' });
          addConsoleLog('MQTT', `Perintah OTA dikirim ke topik nudriin/ota/command untuk target v${data.version}`);
        } catch {}
      });

      es.addEventListener('alert_new', (e) => {
        try {
          const data = JSON.parse(e.data);
          addNewAlert(data);
          addConsoleLog('WARN', `🚨 ALARM BARU: ${data.type} pada ${data.device_code} (${data.farm_name})`);
        } catch {}
      });

      es.onerror = () => {
        console.warn('[SSE] Connection error. Reconnecting in 5s...');
        setMqttConnected(false);
        es.close();

        if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          connectSSE();
        }, 5000);
      };
    }

    connectSSE();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [
    updateSensorData,
    updateDeviceInfo,
    updateOtaStatus,
    addConsoleLog,
    setMqttConnected,
    addNewAlert,
    setNetworkInfo,
    setFirmwareHistory,
  ]);
}
