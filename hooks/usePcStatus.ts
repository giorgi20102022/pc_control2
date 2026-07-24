"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChartPoint, ConnectionState, PcMetrics } from "@/types/pc";
import { HEARTBEAT_TIMEOUT_SEC, HISTORY_LENGTH } from "@/types/pc";
import { isOnline } from "@/lib/format";

function pushHistory(prev: ChartPoint[], value?: number): ChartPoint[] {
  if (value == null || Number.isNaN(value)) return prev;
  const next = [
    ...prev,
    {
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      value: Math.round(value),
    },
  ];
  return next.slice(-HISTORY_LENGTH);
}

export function usePcStatus(refreshIntervalSec: number) {
  const [metrics, setMetrics] = useState<PcMetrics>({});
  const [connection, setConnection] = useState<ConnectionState>("offline");
  const [cpuHistory, setCpuHistory] = useState<ChartPoint[]>([]);
  const [ramHistory, setRamHistory] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) {
        setConnection("offline");
        return;
      }

      const data: PcMetrics = await response.json();
      setMetrics(data);

      const online = isOnline(data.heartbeat, HEARTBEAT_TIMEOUT_SEC);
      setConnection(online ? "online" : "offline");

      if (online) {
        setCpuHistory((prev) => pushHistory(prev, data.cpu));
        setRamHistory((prev) => pushHistory(prev, data.ram));
      }
    } catch {
      setConnection("offline");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const intervalMs = Math.max(refreshIntervalSec, 1) * 1000;
    const id = window.setInterval(fetchStatus, intervalMs);
    return () => window.clearInterval(id);
  }, [fetchStatus, refreshIntervalSec]);

  useEffect(() => {
    if (!metrics.heartbeat) return;
    const id = window.setInterval(() => {
      const online = isOnline(metrics.heartbeat, HEARTBEAT_TIMEOUT_SEC);
      setConnection(online ? "online" : "offline");
    }, 1000);
    return () => window.clearInterval(id);
  }, [metrics.heartbeat]);

  return {
    metrics,
    connection,
    cpuHistory,
    ramHistory,
    loading,
    refresh: fetchStatus,
  };
}
