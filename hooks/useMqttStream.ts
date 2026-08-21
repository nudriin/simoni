'use client';

import { useEffect, useRef } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';

export function useMqttStream() {
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    setDevices,
    setAlerts,
    setPrograms,
    setFieldActionLogs,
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
    // 1. Initial fetch for Devices from MySQL
    fetch('/api/devices')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.devices && data.devices.length > 0) {
          setDevices(data.devices);
        }
      })
      .catch((err) => console.warn('Gagal fetch /api/devices:', err));

    // 2. Initial fetch for Alerts from MySQL
    fetch('/api/alerts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.alerts) {
          setAlerts(data.alerts);
        }
      })
      .catch((err) => console.warn('Gagal fetch /api/alerts:', err));

    // 3. Initial fetch for Programs from MySQL
    fetch('/api/programs')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.programs) {
          setPrograms(data.programs);
        }
      })
      .catch((err) => console.warn('Gagal fetch /api/programs:', err));

    // 4. Initial fetch for Field Action Reports from MySQL
    fetch('/api/field-action')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.logs) {
          setFieldActionLogs(data.logs);
        }
      })
      .catch((err) => console.warn('Gagal fetch /api/field-action:', err));

    // 5. Initial fetch for OTA info and network detection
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

    // 6. Connect Real-time SSE Bridge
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
        addConsoleLog('INFO', 'Terhubung ke server Node.js & MQTT Bridge.');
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
            addConsoleLog('MQTT', 'Terhubung ke broker MQTT (broker.emqx.io:1883).');
          } else {
            addConsoleLog('WARN', 'Koneksi ke broker MQTT terputus.');
          }
        } catch {}
      });

      es.addEventListener('sensor_data', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateSensorData(data);
        } catch (err) {
          console.warn('[SSE] Error parsing sensor_data:', err);
        }
      });

      es.addEventListener('device_info', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateDeviceInfo(data);
        } catch (err) {
          console.warn('[SSE] Error parsing device_info:', err);
        }
      });

      es.addEventListener('ota_status', (e) => {
        try {
          const data = JSON.parse(e.data);
          updateOtaStatus(data);
          const status = (data.status || 'STATUS').toUpperCase();
          addConsoleLog(
            status === 'SUCCESS' ? 'SUCCESS' : status === 'FAILED' ? 'ERROR' : 'STATUS',
            `[${status}] ${data.message || 'Proses OTA berlangsung'} (${data.progress || 0}%)`
          );
        } catch {}
      });

      es.addEventListener('ota_command', (e) => {
        try {
          const data = JSON.parse(e.data);
          const devCode = data.device_code || 'DV-001';
          const topic = data.target_topic || `simoni/${devCode}/ota/command`;
          updateOtaStatus({ status: 'COMMAND_SENT', progress: 15, message: `Perintah OTA terkirim ke topik ${topic}` });
          addConsoleLog('MQTT', `Mengirim sinyal perintah OTA (Topic: ${topic}) untuk target v${data.version}...`);
        } catch {}
      });

      es.addEventListener('alert_new', (e) => {
        try {
          const data = JSON.parse(e.data);
          addNewAlert(data);
        } catch {}
      });

      es.onerror = () => {
        console.warn('[SSE] Connection error. Reconnecting in 3s...');
        setMqttConnected(false);
        es.close();
        if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = setTimeout(() => {
          connectSSE();
        }, 3000);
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
    setDevices,
    setAlerts,
    setPrograms,
    setFieldActionLogs,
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
