import { create } from 'zustand';
import {
  Device,
  AlertItem,
  ProgramKalteng,
  OtaStatusState,
  FirmwarePackage,
  NetworkInterfaceInfo,
  ConsoleLogEntry,
  UserRole,
  FieldActionLog,
  TelemetryPayload,
} from '@/types';
import { INITIAL_KALTENG_DEVICES, INITIAL_ALERTS, KALTENG_PROGRAMS } from '@/lib/constants/mockData';

interface FarmState {
  // Data
  devices: Device[];
  alerts: AlertItem[];
  programs: ProgramKalteng[];
  otaStatus: OtaStatusState;
  firmwareHistory: FirmwarePackage[];
  consoleLogs: ConsoleLogEntry[];
  fieldActionLogs: FieldActionLog[];
  serverIp: string;
  serverPort: number;
  allIps: NetworkInterfaceInfo[];
  mqttConnected: boolean;
  activeRole: UserRole;
  selectedDeviceForModal: Device | null;

  // Chart data
  trendChartData: {
    labels: string[];
    moisture: number[];
    temp: number[];
    distance: number[];
  };

  // Actions
  updateSensorData: (data: TelemetryPayload) => void;
  updateDeviceInfo: (data: Partial<Device>) => void;
  updateOtaStatus: (status: Partial<OtaStatusState>) => void;
  addConsoleLog: (tag: ConsoleLogEntry['tag'], message: string) => void;
  clearConsoleLogs: () => void;
  setMqttConnected: (connected: boolean) => void;
  setActiveRole: (role: UserRole) => void;
  setSelectedDeviceForModal: (dev: Device | null) => void;
  resolveAlert: (id: number, notes?: string) => void;
  updateAlertStatus: (id: number, status: AlertItem['status'], notes?: string) => void;
  addNewAlert: (alert: AlertItem) => void;
  addFieldActionLog: (log: Omit<FieldActionLog, 'id' | 'created_at'>) => void;
  setFirmwareHistory: (history: FirmwarePackage[]) => void;
  setNetworkInfo: (serverIp: string, serverPort: number, allIps: NetworkInterfaceInfo[]) => void;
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
  serverIp: '192.168.18.81',
  serverPort: 3000,
  allIps: [],
  mqttConnected: false,
  activeRole: 'admin_dinas',
  selectedDeviceForModal: null,

  trendChartData: {
    labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
    moisture: [42, 44, 46, 41, 38, 36, 40, 45.3],
    temp: [26, 25, 27, 31, 34, 33, 29, 29.1],
    distance: [15, 14, 16, 12, 11, 10, 13, 14],
  },

  updateSensorData: (data) => {
    const devCode = data.device_code || 'DV-001';
    const moistureVal = parseFloat(String(data.soil_moisture ?? 45));
    const tempVal = data.temperature !== null && data.temperature !== undefined ? parseFloat(String(data.temperature)) : 29.1;

    set((state) => {
      const updatedDevices = state.devices.map((dev) => {
        if (dev.device_code === devCode) {
          // Calculate battery percentage & voltage if available
          let batVal = dev.battery;
          let batV = dev.battery_v;

          if (data.battery_level !== null && data.battery_level !== undefined) {
            batVal = Math.round(Number(data.battery_level));
          }
          if (data.battery_voltage !== null && data.battery_voltage !== undefined) {
            batV = parseFloat(String(data.battery_voltage));
          } else if (data.battery_level !== null && data.battery_level !== undefined) {
            // Est from 6.4V to 8.4V
            batV = parseFloat((6.4 + (batVal / 100.0) * 2.0).toFixed(2));
          }

          let newStatus = dev.status;
          if (moistureVal < 35.0 || tempVal > 35.0 || batVal < 20) {
            newStatus = 'critical';
          } else if (moistureVal < 40.0 || tempVal > 33.0 || batVal < 35) {
            newStatus = 'warning';
          } else {
            newStatus = 'normal';
          }

          return {
            ...dev,
            moisture: moistureVal,
            temp: tempVal,
            ...(data.air_temperature !== undefined && data.air_temperature !== null && { air_temp: Number(data.air_temperature) }),
            ...(data.air_humidity !== undefined && data.air_humidity !== null && { air_humidity: Number(data.air_humidity) }),
            ...(data.nutrient_value !== undefined && data.nutrient_value !== null && { nutrient: Number(data.nutrient_value) }),
            ...(data.raw_value !== undefined && data.raw_value !== null && { raw_adc: Number(data.raw_value) }),
            ...(data.distance_cm !== undefined && data.distance_cm !== null && { distance_cm: Number(data.distance_cm) }),
            battery: batVal,
            battery_v: batV,
            status: newStatus,
            last_seen: 'Baru saja',
          };
        }
        return dev;
      });

      // Update Chart points with latest reading
      const lastIdx = state.trendChartData.labels.length - 1;
      const newMoisture = [...state.trendChartData.moisture];
      const newTemp = [...state.trendChartData.temp];
      const newDist = [...state.trendChartData.distance];
      newMoisture[lastIdx] = moistureVal;
      newTemp[lastIdx] = tempVal;
      if (data.distance_cm !== undefined && data.distance_cm !== null) {
        newDist[lastIdx] = Number(data.distance_cm);
      }

      // Check auto-alert trigger
      let updatedAlerts = state.alerts;
      if (moistureVal < 35.0 || tempVal > 35.0 || (data.battery_level !== null && Number(data.battery_level) < 20)) {
        const targetDev = state.devices.find((d) => d.device_code === devCode) || state.devices[0];
        const alertType =
          moistureVal < 35.0
            ? 'Peringatan Kelembaban Rendah'
            : tempVal > 35.0
            ? 'Peringatan Suhu Lahan Ekstrem'
            : 'Peringatan Daya Baterai Kritis';

        const existing = state.alerts.find(
          (a) => a.device_code === devCode && a.status !== 'resolved' && a.type === alertType
        );

        if (!existing) {
          const newAlert: AlertItem = {
            id: Date.now(),
            device_code: devCode,
            farm_name: targetDev.farm_name,
            kabupaten: targetDev.kabupaten,
            type: alertType,
            severity: moistureVal < 30 || tempVal > 36 ? 'critical' : 'warning',
            status: 'new',
            message: `Telemetry live mendeteksi: Kelembaban ${moistureVal}%, Suhu ${tempVal}°C. Melewati threshold batas aman!`,
            triggered_at: new Date().toLocaleTimeString('id-ID') + ' WIB',
            assigned_to: 'Petugas PPL Lapangan',
          };
          updatedAlerts = [newAlert, ...state.alerts];
        }
      }

      return {
        devices: updatedDevices,
        alerts: updatedAlerts,
        trendChartData: {
          ...state.trendChartData,
          moisture: newMoisture,
          temp: newTemp,
          distance: newDist,
        },
      };
    });
  },

  updateDeviceInfo: (info) => {
    set((state) => {
      const devCode = info.device_code || 'DV-001';
      const updatedDevices = state.devices.map((dev) => {
        if (dev.device_code === devCode) {
          return {
            ...dev,
            ...(info.firmware_version && { firmware_version: info.firmware_version }),
            ...(info.battery !== undefined && { battery: info.battery }),
            ...(info.battery_v !== undefined && { battery_v: info.battery_v }),
          };
        }
        return dev;
      });

      return {
        devices: updatedDevices,
      };
    });
  },

  updateOtaStatus: (status) => {
    set((state) => ({
      otaStatus: {
        ...state.otaStatus,
        ...status,
        timestamp: new Date().toISOString(),
      },
    }));
  },

  addConsoleLog: (tag, message) => {
    set((state) => ({
      consoleLogs: [
        ...state.consoleLogs.slice(-99),
        {
          id: Math.random().toString(36).substring(2, 9),
          time: new Date().toLocaleTimeString('id-ID'),
          tag,
          message,
        },
      ],
    }));
  },

  clearConsoleLogs: () => {
    set({
      consoleLogs: [
        {
          id: 'cleared-1',
          time: new Date().toLocaleTimeString('id-ID'),
          tag: 'INFO',
          message: 'Console log telah dibersihkan.',
        },
      ],
    });
  },

  setMqttConnected: (connected) => set({ mqttConnected: connected }),
  setActiveRole: (role) => set({ activeRole: role }),
  setSelectedDeviceForModal: (dev) => set({ selectedDeviceForModal: dev }),

  resolveAlert: (id, notes) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status: 'resolved', resolution_notes: notes } : a)),
    }));
  },

  updateAlertStatus: (id, status, notes) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, status, resolution_notes: notes } : a)),
    }));
  },

  addNewAlert: (alert) => {
    set((state) => ({
      alerts: [alert, ...state.alerts],
    }));
  },

  addFieldActionLog: (log) => {
    set((state) => ({
      fieldActionLogs: [
        {
          ...log,
          id: Date.now(),
          created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
        },
        ...state.fieldActionLogs,
      ],
    }));
  },

  setFirmwareHistory: (history) => set({ firmwareHistory: history }),
  setNetworkInfo: (serverIp, serverPort, allIps) => set({ serverIp, serverPort, allIps }),
}));
