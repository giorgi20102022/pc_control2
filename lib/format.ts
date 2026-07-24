const SETTINGS_KEY = "pc-dashboard-settings";

export function formatUptime(seconds?: number): string {
  if (seconds == null || Number.isNaN(seconds)) return "--";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatPercent(value?: number): string {
  if (value == null || Number.isNaN(value)) return "--";
  return `${Math.round(value)}%`;
}

export function formatMetric(value?: number, suffix = ""): string {
  if (value == null || Number.isNaN(value)) return "--";
  return `${Math.round(value)}${suffix}`;
}

export function formatIp(value?: string): string {
  return value?.trim() ? value : "--";
}

export function formatHeartbeat(timestamp?: number): string {
  if (!timestamp) return "Never";
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function isOnline(heartbeat?: number, timeoutSec = 5): boolean {
  if (!heartbeat) return false;
  return Math.floor(Date.now() / 1000) - heartbeat <= timeoutSec;
}

export function clampPercent(value?: number): number {
  if (value == null || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export { SETTINGS_KEY };
