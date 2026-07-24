export interface PcMetrics {
  heartbeat?: number;
  pcName?: string;
  cpu?: number;
  ram?: number;
  disk?: number;
  uptime?: number;
  cpuTemp?: number;
  gpuTemp?: number;
  gpuUsage?: number;
  vramUsage?: number;
  gpuFanSpeed?: number;
  internetSpeed?: number;
  networkPing?: number;
  publicIp?: string;
  privateIp?: string;
}

export interface ChartPoint {
  time: string;
  value: number;
}

export type ConnectionState = "online" | "offline";

export type PcAction = "wake" | "shutdown" | "restart" | "sleep" | "lock";

export interface DashboardSettings {
  mqttTopic: string;
  refreshInterval: number;
  darkMode: boolean;
}

export const DEFAULT_SETTINGS: DashboardSettings = {
  mqttTopic: "pc/wol",
  refreshInterval: 2,
  darkMode: true,
};

export const HEARTBEAT_TIMEOUT_SEC = 5;
export const HISTORY_LENGTH = 60;
