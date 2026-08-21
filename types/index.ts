// ================= MASTER DATA TYPES =================
export interface District {
  id: number;
  regency_id: number;
  name: string;
  code?: string | null;
}

export interface Regency {
  id: number;
  code: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  total_area_ha?: string | null;
  districts?: District[];
  device_count?: number;
}

export interface CommodityCategory {
  id: number;
  code: string;
  name: string;
  description?: string | null;
  icon?: string | null;
  commodity_count?: number;
}

export interface Commodity {
  id: number;
  code: string;
  name: string;
  category: string;
  category_id?: number | null;
  min_moisture_ideal: number;
  max_moisture_ideal: number;
  max_temp_ideal: number;
  ideal_ec_nutrient: number;
  icon?: string | null;
  device_count?: number;
}

export interface FarmerGroup {
  id: number;
  name: string;
  leader_name: string;
  phone?: string | null;
  kabupaten: string;
  kecamatan?: string | null;
  total_members: number;
  device_count?: number;
}

export interface FieldChecklistItem {
  id: number;
  code: string;
  name: string;
  category: string;
  description?: string | null;
  icon?: string | null;
  is_required: boolean;
  is_active: boolean;
}

// ================= DEVICE & TELEMETRY TYPES =================
export type DeviceStatus = 'normal' | 'warning' | 'critical' | 'offline';

export interface Device {
  id: number;
  device_code: string;
  farm_name: string;
  owner: string;
  kabupaten: string;
  kecamatan: string;
  crop: string;
  lat: number;
  lng: number;
  moisture: number;          // Kelembaban Tanah (%)
  temp: number;              // Suhu Tanah DS18B20 (°C)
  air_temp?: number;         // Suhu Udara DHT11 (°C)
  air_humidity?: number;     // Kelembaban Udara DHT11 (%)
  nutrient: number;          // EC Nutrisi (mS/cm)
  battery: number;           // Persentase Baterai 2S (0 - 100%)
  battery_v?: number;        // Tegangan Aktual Baterai (6.4V - 8.4V)
  signal: number;            // RSSI (dBm)
  status: DeviceStatus;
  program: string;
  last_seen: string;
  firmware_version?: string;
  raw_adc?: number;
  distance_cm?: number;
  ip?: string;
  free_heap?: number;
  regency_id?: number | null;
  district_id?: number | null;
  commodity_id?: number | null;
  farmer_group_id?: number | null;
}

export interface TelemetryPayload {
  device_code: string;
  soil_moisture: number;
  raw_value?: number;
  temperature?: number | null;
  air_temperature?: number | null;
  air_humidity?: number | null;
  battery_voltage?: number | null;
  battery_level?: number | null;
  nutrient_value?: number | null;
  distance_cm?: number;
  timestamp?: string;
}

// ================= ALERT & INCIDENT TYPES =================
export type AlertSeverity = 'critical' | 'warning' | 'info';
export type IncidentStatus = 'new' | 'acknowledged' | 'in_progress' | 'resolved';

export interface AlertItem {
  id: number;
  device_code: string;
  farm_name: string;
  kabupaten: string;
  type: string;
  severity: AlertSeverity;
  status: IncidentStatus;
  message: string;
  triggered_at: string;
  assigned_to?: string;
  resolution_notes?: string;
}

// ================= NOTIFICATION & MODAL TYPES =================
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface AlertDetailItem {
  label: string;
  value: string | number;
  highlight?: boolean;
  color?: 'emerald' | 'amber' | 'red' | 'cyan' | 'slate';
}

export interface AlertModalData {
  type: NotificationType;
  title: string;
  subtitle?: string;
  message?: string;
  badge?: string;
  details?: AlertDetailItem[];
  primaryAction?: {
    label: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick?: () => void;
  };
}

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: NotificationType;
  duration?: number;
}

// ================= OTA MANAGEMENT TYPES =================
export interface FirmwarePackage {
  id: number;
  filename: string;
  originalname: string;
  version: string;
  description: string;
  size: number;
  download_url: string;
  uploaded_at: string;
}

export type OtaPipelineStatus =
  | 'IDLE'
  | 'UPLOADING'
  | 'COMMAND_SENT'
  | 'DOWNLOADING'
  | 'FLASHING'
  | 'SUCCESS'
  | 'FAILED'
  | 'NO_UPDATES';

export interface OtaStatusState {
  status: OtaPipelineStatus;
  progress: number;
  message: string;
  version?: string;
  device_code?: string;
  timestamp?: string;
}

export interface NetworkInterfaceInfo {
  name: string;
  address: string;
  isWifi: boolean;
  isVirtual: boolean;
}

export interface OtaInfoResponse {
  success: boolean;
  device_info: Partial<Device>;
  latest_ota_status: OtaStatusState;
  history: FirmwarePackage[];
  server_ip: string;
  all_ips: NetworkInterfaceInfo[];
  server_port: number;
}

// ================= PROGRAM & FIELD ACTION TYPES =================
export interface ProgramKalteng {
  id: number;
  code: string;
  name: string;
  desc: string;
  active_devices: number;
  target_ha: string;
  budget_allocated?: string;
  progress_pct?: number;
}

export interface FieldActionLog {
  id: number;
  alert_id?: number;
  device_code: string;
  officer_name: string;
  checklist: Record<string, boolean>;
  notes: string;
  status: IncidentStatus;
  photo_url?: string;
  created_at: string;
}

export interface ConsoleLogEntry {
  id: string;
  time: string;
  tag: 'INFO' | 'SUCCESS' | 'ERROR' | 'MQTT' | 'UPLOAD' | 'STATUS' | 'WARN' | 'FILE';
  message: string;
}

export type UserRole = 'admin_dinas' | 'super_admin' | 'petugas' | 'pimpinan';
