import type { PcMetrics } from "@/types/pc";

let cachedStatus: PcMetrics | null = null;

export function setCachedStatus(metrics: PcMetrics): void {
  cachedStatus = metrics;
}

export function getCachedStatus(): PcMetrics | null {
  return cachedStatus;
}

export function mergeStatus(
  primary: PcMetrics | null,
  fallback: PcMetrics | null,
): PcMetrics {
  return {
    ...(fallback ?? {}),
    ...(primary ?? {}),
  };
}
