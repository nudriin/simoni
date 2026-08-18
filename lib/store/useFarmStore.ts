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
} from '@/types';
import { INITIAL_KALTENG_DEVICES, INITIAL_ALERTS, KALTENG_PROGRAMS } from '@/lib/constants/mockData';
import { parseTelemetryPayload } from '@/lib/mqtt/telemetryParser';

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
  selectedDeviceForEdit: Device | null;

  // Chart data
  trendChartData: {
    labels: string[];
    moisture: number[];
    temp: number[];
    distance: number[];
  };

  // Actions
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
  selectedDeviceForEdit: null,

  trendChartData: {
    labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
    moisture: [42, 44, 46, 41, 38, 36, 40, 45.3],
    temp: [26, 25, 27, 31, 34, 33, 29, 29.1],
    distance: [15, 14, 16, 12, 11, 10, 13, 14],
  },

  updateDeviceMetadata: (device_code, updates) => {
    set((state) => ({
      devices: state.devices.map((d) => (d.device_code === device_code ? { ...d, ...updates } : d)),
      ...(state.selectedDeviceForModal && state.selectedDeviceForModal.device_code === device_code
        ? { selectedDeviceForModal: { ...state.selectedDeviceForModal, ...updates } }
        : {}),
    }));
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

      let finalDevices = updatedDevices;
      if (!found) {
        const moistureVal = t.moisture ?? 45.0;
        const tempVal = t.temp ?? 29.1;
        const batteryVal = t.battery ?? 85;
        const batteryVVal = t.battery_v ?? 7.8;

        let newStatus: Device['status'] = 'normal';
        if (moistureVal < 35.0 || tempVal > 35.0 || batteryVal < 20) {
          newStatus = 'critical';
        } else if (moistureVal < 40.0 || tempVal > 33.0 || batteryVal < 35) {
          newStatus = 'warning';
        }

        const newDev: Device = {
          id: Date.now(),
          device_code: devCode,
          farm_name: `Stasiun IoT ${devCode}`,
          owner: 'Kelompok Tani Binaan Dinas',
          kabupaten: 'Kapuas',
          kecamatan: 'Dadahup',
          crop: 'Padi Inpari',
          lat: -2.3333,
          lng: 114.6167,
          moisture: moistureVal,
          temp: tempVal,
          air_temp: t.air_temp ?? 31.0,
          air_humidity: t.air_humidity ?? 60.0,
          nutrient: t.nutrient ?? 1.8,
          battery: batteryVal,
          battery_v: batteryVVal,
          signal: t.signal ?? -75,
          status: newStatus,
          program: 'Food Estate Kapuas 2026',
          last_seen: 'Baru saja',
          firmware_version: t.firmware_version || '1.0.1',
          raw_adc: t.raw_adc,
          distance_cm: t.distance_cm,
        };
        finalDevices = [newDev, ...state.devices];
      }

      // Update Chart points with latest reading
      const lastIdx = state.trendChartData.labels.length - 1;
      const newMoistureArr = [...state.trendChartData.moisture];
      const newTempArr = [...state.trendChartData.temp];
      const newDistArr = [...state.trendChartData.distance];
      if (t.moisture !== undefined) newMoistureArr[lastIdx] = t.moisture;
      if (t.temp !== undefined) newTempArr[lastIdx] = t.temp;
      if (t.distance_cm !== undefined) newDistArr[lastIdx] = t.distance_cm;

      // Real-time Auto-Alert Manager (Create when violated, Auto-Clear when back to normal!)
      let updatedAlerts = [...state.alerts];
      const effectiveDev = finalDevices.find((d) => d.device_code === devCode) || finalDevices[0];

      // 1. Soil Moisture Alert (< 35%)
      const moistureAlertType = 'Peringatan Kelembaban Rendah';
      if (effectiveDev.moisture < 35.0) {
        const existing = updatedAlerts.find(
          (a) => a.device_code === devCode && a.status !== 'resolved' && a.type === moistureAlertType
        );
        if (!existing) {
          const newAlert: AlertItem = {
            id: Date.now(),
            device_code: devCode,
            farm_name: effectiveDev.farm_name,
            kabupaten: effectiveDev.kabupaten,
            type: moistureAlertType,
            severity: effectiveDev.moisture < 30 ? 'critical' : 'warning',
            status: 'new',
            message: `Telemetry live mendeteksi: Kelembaban ${effectiveDev.moisture}% (Min: 35.0%). Membutuhkan irigasi!`,
            triggered_at: new Date().toLocaleTimeString('id-ID') + ' WIB',
            assigned_to: 'Petugas PPL Lapangan',
          };
          updatedAlerts = [newAlert, ...updatedAlerts];
        }
      } else {
        // Moisture back to normal (>= 35%) -> Auto-remove active moisture alert immediately!
        updatedAlerts = updatedAlerts.filter(
          (a) => !(a.device_code === devCode && a.type === moistureAlertType && a.status !== 'resolved')
        );
      }

      // 2. Soil Temperature Alert (> 35°C)
      const tempAlertType = 'Peringatan Suhu Lahan Ekstrem';
      if (effectiveDev.temp > 35.0) {
        const existing = updatedAlerts.find(
          (a) => a.device_code === devCode && a.status !== 'resolved' && a.type === tempAlertType
        );
        if (!existing) {
          const newAlert: AlertItem = {
            id: Date.now() + 1,
            device_code: devCode,
            farm_name: effectiveDev.farm_name,
            kabupaten: effectiveDev.kabupaten,
            type: tempAlertType,
            severity: effectiveDev.temp > 36 ? 'critical' : 'warning',
            status: 'new',
            message: `Telemetry live mendeteksi: Suhu tanah ${effectiveDev.temp}°C (Max: 35.0°C). Suhu panas ekstrem!`,
            triggered_at: new Date().toLocaleTimeString('id-ID') + ' WIB',
            assigned_to: 'Petugas PPL Lapangan',
          };
          updatedAlerts = [newAlert, ...updatedAlerts];
        }
      } else {
        // Temp back to normal (<= 35°C) -> Auto-remove active temp alert immediately!
        updatedAlerts = updatedAlerts.filter(
          (a) => !(a.device_code === devCode && a.type === tempAlertType && a.status !== 'resolved')
        );
      }

      // 3. Battery Alert (< 20%)
      const batteryAlertType = 'Peringatan Daya Baterai Kritis';
      if (effectiveDev.battery < 20) {
        const existing = updatedAlerts.find(
          (a) => a.device_code === devCode && a.status !== 'resolved' && a.type === batteryAlertType
        );
        if (!existing) {
          const newAlert: AlertItem = {
            id: Date.now() + 2,
            device_code: devCode,
            farm_name: effectiveDev.farm_name,
            kabupaten: effectiveDev.kabupaten,
            type: batteryAlertType,
            severity: 'critical',
            status: 'new',
            message: `Tegangan baterai 2S turun ke ${effectiveDev.battery_v}V (${effectiveDev.battery}%). Baterai di bawah ambang aman 20%!`,
            triggered_at: new Date().toLocaleTimeString('id-ID') + ' WIB',
            assigned_to: 'Teknisi IoT Dinas',
          };
          updatedAlerts = [newAlert, ...updatedAlerts];
        }
      } else {
        // Battery back to normal (>= 20%) -> Auto-remove active battery alert immediately!
        updatedAlerts = updatedAlerts.filter(
          (a) => !(a.device_code === devCode && a.type === batteryAlertType && a.status !== 'resolved')
        );
      }

      return {
        devices: finalDevices,
        alerts: updatedAlerts,
        trendChartData: {
          ...state.trendChartData,
          moisture: newMoistureArr,
          temp: newTempArr,
          distance: newDistArr,
        },
      };
    });
  },

  updateDeviceInfo: (rawInfo) => {
    const t = parseTelemetryPayload(rawInfo);
    const devCode = t.device_code;

    set((state) => {
      const updatedDevices = state.devices.map((dev) => {
        if (dev.device_code === devCode) {
          return {
            ...dev,
            ...(t.firmware_version && { firmware_version: t.firmware_version }),
            ...(t.battery !== undefined && { battery: t.battery }),
            ...(t.battery_v !== undefined && { battery_v: t.battery_v }),
            ...(t.status && (t.status === 'normal' || t.status === 'warning' || t.status === 'critical' || t.status === 'offline') && { status: t.status as Device['status'] }),
            last_seen: 'Baru saja',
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
  setSelectedDeviceForEdit: (dev) => set({ selectedDeviceForEdit: dev }),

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
