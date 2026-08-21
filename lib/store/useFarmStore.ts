import { create } from 'zustand';
import {
  Device,
  AlertItem,
  FirmwarePackage,
  OtaStatusState,
  ProgramKalteng,
  FieldActionLog,
  ConsoleLogEntry,
  NetworkInterfaceInfo,
  UserRole,
  AlertModalData,
  ToastItem,
  NotificationType,
} from '@/types';
import {
  INITIAL_KALTENG_DEVICES,
  INITIAL_ALERTS,
  KALTENG_PROGRAMS,
} from '@/lib/constants/mockData';
import { parseTelemetryPayload } from '@/lib/mqtt/telemetryParser';

interface FarmState {
  // Data Collections
  devices: Device[];
  alerts: AlertItem[];
  programs: ProgramKalteng[];
  firmwareHistory: FirmwarePackage[];
  fieldActionLogs: FieldActionLog[];
  consoleLogs: ConsoleLogEntry[];

  // Real-time Status
  otaStatus: OtaStatusState;
  mqttConnected: boolean;
  serverIp: string;
  serverPort: number;
  allIps: NetworkInterfaceInfo[];

  // App UI State
  activeRole: UserRole;
  selectedDeviceForModal: Device | null;
  selectedDeviceForEdit: Device | null;

  // Custom Alert Modal & Toast System
  alertModalData: AlertModalData | null;
  toasts: ToastItem[];

  // Real-time Charts Data (last 8 points buffer)
  trendChartData: {
    labels: string[];
    moisture: number[];
    temp: number[];
    distance: number[];
  };

  // Actions
  setDevices: (devices: Device[]) => void;
  setAlerts: (alerts: AlertItem[]) => void;
  setPrograms: (programs: ProgramKalteng[]) => void;
  setFieldActionLogs: (logs: FieldActionLog[]) => void;
  updateSensorData: (data: any) => void;
  updateDeviceInfo: (data: any) => void;
  updateDeviceMetadata: (device_code: string, updates: Partial<Device>) => void;
  updateOtaStatus: (status: Partial<OtaStatusState>) => void;
  addConsoleLog: (tag: ConsoleLogEntry['tag'], message: string) => void;
  clearConsoleLogs: () => void;
  setMqttConnected: (connected: boolean) => void;
  setActiveRole: (role: UserRole) => void;
  setSelectedDeviceForModal: (dev: Device | null) => void;
  setSelectedDeviceForEdit: (dev: Device | null) => void;
  resolveAlert: (id: number, notes?: string) => void;
  updateAlertStatus: (id: number, status: AlertItem['status'], notes?: string) => void;
  addNewAlert: (alert: AlertItem) => void;
  addFieldActionLog: (log: Omit<FieldActionLog, 'id' | 'created_at'>) => void;
  setFirmwareHistory: (history: FirmwarePackage[]) => void;
  setNetworkInfo: (serverIp: string, serverPort: number, allIps: NetworkInterfaceInfo[]) => void;

  // Alert Modal & Toast Actions
  showAlertModal: (data: AlertModalData) => void;
  closeAlertModal: () => void;
  showToast: (title: string, message?: string, type?: NotificationType, duration?: number) => void;
  removeToast: (id: string) => void;
}

export const useFarmStore = create<FarmState>((set, get) => ({
  devices: INITIAL_KALTENG_DEVICES,
  alerts: INITIAL_ALERTS,
  programs: KALTENG_PROGRAMS,
  otaStatus: {
    status: 'IDLE',
    progress: 0,
    message: 'OTA Engine standby & siap menerima binary',
    version: '1.0.1',
    timestamp: new Date().toISOString(),
  },
  firmwareHistory: [],
  consoleLogs: [
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString('id-ID'),
      tag: 'INFO',
      message: 'SiMONI-TANI KALTENG IoT Monitor Engine siap.',
    },
  ],
  fieldActionLogs: [
    {
      id: 1,
      alert_id: 104,
      device_code: 'DV-003',
      officer_name: 'Budi Santoso, S.TP (PPL Kab. Kapuas)',
      checklist: { irigasi: true, sensor_clean: true, pupuk: false },
      notes: 'Pompa irigasi dinyalakan selama 45 menit untuk menaikkan kelembaban tanah.',
      status: 'resolved',
      created_at: '2026-08-18 09:30:00',
    },
  ],

  serverIp: '192.168.1.20',
  serverPort: 3000,
  allIps: [],
  mqttConnected: false,
  activeRole: 'admin_dinas',
  selectedDeviceForModal: null,
  selectedDeviceForEdit: null,

  alertModalData: null,
  toasts: [],

  trendChartData: {
    labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
    moisture: [42, 44, 46, 41, 38, 36, 40, 45.3],
    temp: [26, 25, 27, 31, 34, 33, 29, 29.1],
    distance: [15, 14, 16, 12, 11, 10, 13, 14],
  },

  showAlertModal: (alertModalData) => set({ alertModalData }),
  closeAlertModal: () => set({ alertModalData: null }),

  showToast: (title, message, type = 'info', duration = 4000) => {
    const id = `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastItem = { id, title, message, type, duration };
    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  setDevices: (devices) => set({ devices }),
  setAlerts: (alerts) => set({ alerts }),
  setPrograms: (programs) => set({ programs }),
  setFieldActionLogs: (fieldActionLogs) => set({ fieldActionLogs }),

  updateDeviceMetadata: (device_code, updates) => {
    set((state) => ({
      devices: state.devices.map((d) => (d.device_code === device_code ? { ...d, ...updates } : d)),
      ...(state.selectedDeviceForModal && state.selectedDeviceForModal.device_code === device_code
        ? { selectedDeviceForModal: { ...state.selectedDeviceForModal, ...updates } }
        : {}),
    }));

    // Async save to MySQL
    fetch('/api/devices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_code, ...updates }),
    }).catch((err) => console.warn('Failed to update device metadata in MySQL:', err));
  },

  updateSensorData: (rawPayload) => {
    const t = parseTelemetryPayload(rawPayload);
    const devCode = t.device_code;

    set((state) => {
      let found = false;
      const updatedDevices = state.devices.map((dev) => {
        if (dev.device_code === devCode) {
          found = true;

          const newMoisture = t.moisture !== undefined ? t.moisture : dev.moisture;
          const newTemp = t.temp !== undefined ? t.temp : dev.temp;
          const newAirTemp = t.air_temp !== undefined ? t.air_temp : dev.air_temp;
          const newAirHum = t.air_humidity !== undefined ? t.air_humidity : dev.air_humidity;
          const newBattery = t.battery !== undefined ? t.battery : dev.battery;
          const newBatteryV = t.battery_v !== undefined ? t.battery_v : dev.battery_v;
          const newNutrient = t.nutrient !== undefined ? t.nutrient : dev.nutrient;
          const newSignal = t.signal !== undefined ? t.signal : dev.signal;
          const newRawAdc = t.raw_adc !== undefined ? t.raw_adc : dev.raw_adc;
          const newDist = t.distance_cm !== undefined ? t.distance_cm : dev.distance_cm;

          let newStatus: Device['status'] = 'normal';
          if (newMoisture < 35.0 || newTemp > 35.0 || newBattery < 20) {
            newStatus = 'critical';
          } else if (newMoisture < 40.0 || newTemp > 33.0 || newBattery < 35) {
            newStatus = 'warning';
          }

          return {
            ...dev,
            moisture: newMoisture,
            temp: newTemp,
            ...(newAirTemp !== undefined && { air_temp: newAirTemp }),
            ...(newAirHum !== undefined && { air_humidity: newAirHum }),
            ...(newRawAdc !== undefined && { raw_adc: newRawAdc }),
            ...(newDist !== undefined && { distance_cm: newDist }),
            ...(t.firmware_version && { firmware_version: t.firmware_version }),
            battery: newBattery,
            battery_v: newBatteryV,
            nutrient: newNutrient,
            signal: newSignal,
            status: newStatus,
            last_seen: 'Baru saja',
          };
        }
        return dev;
      });

      if (!found && devCode) {
        const newMoisture = t.moisture ?? 0;
        const newTemp = t.temp ?? 0;
        const newBattery = t.battery ?? 0;

        let newStatus: Device['status'] = 'normal';
        if (newMoisture < 35.0 || newTemp > 35.0 || newBattery < 20) {
          newStatus = 'critical';
        } else if (newMoisture < 40.0 || newTemp > 33.0 || newBattery < 35) {
          newStatus = 'warning';
        }

        updatedDevices.push({
          id: Date.now(),
          device_code: devCode,
          farm_name: `Stasiun IoT ${devCode}`,
          owner: 'Kelompok Tani Binaan',
          kabupaten: 'Kapuas',
          kecamatan: 'Dadahup',
          crop: 'Padi Inpari',
          lat: -2.3333,
          lng: 114.6167,
          moisture: newMoisture,
          temp: newTemp,
          air_temp: t.air_temp,
          air_humidity: t.air_humidity,
          nutrient: t.nutrient ?? 1.8,
          battery: newBattery,
          battery_v: t.battery_v,
          signal: t.signal ?? -65,
          raw_adc: t.raw_adc,
          distance_cm: t.distance_cm,
          status: newStatus,
          program: 'Food Estate Kapuas 2026',
          last_seen: 'Baru saja',
          firmware_version: t.firmware_version || '1.0.1',
        });
      }

      // Live alert evaluation
      let currentAlerts = [...state.alerts];
      const targetDev = updatedDevices.find((d) => d.device_code === devCode);

      if (targetDev && targetDev.moisture !== undefined) {
        const moistureAlertIndex = currentAlerts.findIndex(
          (a) => a.device_code === devCode && a.type.includes('Kelembaban') && a.status !== 'resolved'
        );

        if (targetDev.moisture < 35.0) {
          if (moistureAlertIndex === -1) {
            currentAlerts.unshift({
              id: Date.now(),
              device_code: devCode,
              farm_name: targetDev.farm_name,
              kabupaten: targetDev.kabupaten,
              type: 'Peringatan Kelembaban Rendah',
              severity: targetDev.moisture < 30 ? 'critical' : 'warning',
              status: 'new',
              message: `Telemetry live mendeteksi: Kelembaban ${targetDev.moisture}% (Batas Aman: >= 35.0%). Membutuhkan irigasi!`,
              triggered_at: new Date().toLocaleTimeString('id-ID'),
              assigned_to: 'Petugas PPL Lapangan',
            });
          } else {
            currentAlerts[moistureAlertIndex] = {
              ...currentAlerts[moistureAlertIndex],
              message: `Telemetry live mendeteksi: Kelembaban ${targetDev.moisture}% (Batas Aman: >= 35.0%). Membutuhkan irigasi!`,
              severity: targetDev.moisture < 30 ? 'critical' : 'warning',
            };
          }
        } else {
          if (moistureAlertIndex !== -1) {
            currentAlerts.splice(moistureAlertIndex, 1);
          }
        }
      }

      // Update Trend Chart Data
      const newLabels = [...state.trendChartData.labels.slice(1), new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })];
      const newMoistureArr = [...state.trendChartData.moisture.slice(1), t.moisture !== undefined ? t.moisture : (state.trendChartData.moisture.at(-1) ?? 45)];
      const newTempArr = [...state.trendChartData.temp.slice(1), t.temp !== undefined ? t.temp : (state.trendChartData.temp.at(-1) ?? 29)];
      const newDistArr = [...state.trendChartData.distance.slice(1), t.distance_cm !== undefined ? t.distance_cm : (state.trendChartData.distance.at(-1) ?? 14)];

      const updatedModal =
        state.selectedDeviceForModal && state.selectedDeviceForModal.device_code === devCode
          ? updatedDevices.find((d) => d.device_code === devCode) || state.selectedDeviceForModal
          : state.selectedDeviceForModal;

      return {
        devices: updatedDevices,
        alerts: currentAlerts,
        selectedDeviceForModal: updatedModal,
        trendChartData: {
          labels: newLabels,
          moisture: newMoistureArr,
          temp: newTempArr,
          distance: newDistArr,
        },
      };
    });
  },

  updateDeviceInfo: (data) => {
    const t = parseTelemetryPayload(data);
    const devCode = t.device_code;

    set((state) => {
      const updatedDevices = state.devices.map((dev) => {
        if (dev.device_code === devCode) {
          return {
            ...dev,
            ...(t.firmware_version && { firmware_version: t.firmware_version }),
            ...(t.battery !== undefined && { battery: t.battery }),
            ...(t.battery_v !== undefined && { battery_v: t.battery_v }),
            last_seen: 'Baru saja',
          };
        }
        return dev;
      });

      return { devices: updatedDevices };
    });
  },

  updateOtaStatus: (newStatus) => {
    set((state) => ({
      otaStatus: {
        ...state.otaStatus,
        ...newStatus,
        timestamp: new Date().toISOString(),
      },
    }));
  },

  addConsoleLog: (tag, message) => {
    const newEntry: ConsoleLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      time: new Date().toLocaleTimeString('id-ID'),
      tag,
      message,
    };

    set((state) => ({
      consoleLogs: [newEntry, ...state.consoleLogs.slice(0, 99)], // keep last 100 entries
    }));
  },

  clearConsoleLogs: () => set({ consoleLogs: [] }),

  setMqttConnected: (mqttConnected) => set({ mqttConnected }),

  setActiveRole: (activeRole) => set({ activeRole }),

  setSelectedDeviceForModal: (selectedDeviceForModal) => set({ selectedDeviceForModal }),

  setSelectedDeviceForEdit: (selectedDeviceForEdit) => set({ selectedDeviceForEdit }),

  resolveAlert: (id, notes) => {
    get().updateAlertStatus(id, 'resolved', notes);
  },

  updateAlertStatus: (id, status, notes) => {
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              ...(notes ? { resolution_notes: notes } : {}),
            }
          : a
      ),
    }));

    // Async save to MySQL
    fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, resolution_notes: notes }),
    }).catch((err) => console.warn('Failed to update alert in MySQL:', err));
  },

  addNewAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts.filter((a) => a.id !== alert.id)],
    }));
  },

  addFieldActionLog: (log) => {
    const newLog: FieldActionLog = {
      ...log,
      id: Date.now(),
      created_at: new Date().toLocaleString('id-ID'),
    };

    set((state) => ({
      fieldActionLogs: [newLog, ...state.fieldActionLogs],
    }));

    // Async save to MySQL
    fetch('/api/field-action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(log),
    }).catch((err) => console.warn('Failed to save field action in MySQL:', err));
  },

  setFirmwareHistory: (firmwareHistory) => set({ firmwareHistory }),

  setNetworkInfo: (serverIp, serverPort, allIps) => set({ serverIp, serverPort, allIps }),
}));
