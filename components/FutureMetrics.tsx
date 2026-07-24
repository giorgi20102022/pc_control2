"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import {
  formatIp,
  formatMetric,
  formatUptime,
} from "@/lib/format";
import type { PcMetrics } from "@/types/pc";

interface FutureMetricsProps {
  metrics: PcMetrics;
}

const ITEMS = [
  { key: "cpuTemp" as const, label: "CPU Temperature", suffix: "°C" },
  { key: "gpuTemp" as const, label: "GPU Temperature", suffix: "°C" },
  { key: "gpuUsage" as const, label: "GPU Usage", suffix: "%" },
  { key: "vramUsage" as const, label: "VRAM Usage", suffix: "%" },
  { key: "gpuFanSpeed" as const, label: "GPU Fan Speed", suffix: " RPM" },
  { key: "internetSpeed" as const, label: "Internet Speed", suffix: " Mbps" },
  { key: "networkPing" as const, label: "Network Ping", suffix: " ms" },
];

function FutureMetricsComponent({ metrics }: FutureMetricsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-blue-500/5 backdrop-blur-xl"
    >
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
        Extended Metrics
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ITEMS.map((item, index) => (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="rounded-xl border border-white/5 bg-black/20 px-4 py-3"
          >
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="mt-1 font-mono text-lg text-slate-200">
              {formatMetric(metrics[item.key], item.suffix)}
            </p>
          </motion.div>
        ))}

        <div className="rounded-xl border border-white/5 bg-black/20 px-4 py-3">
          <p className="text-xs text-slate-500">Public IP</p>
          <p className="mt-1 font-mono text-lg text-slate-200">
            {formatIp(metrics.publicIp)}
          </p>
        </div>
        <div className="rounded-xl border border-white/5 bg-black/20 px-4 py-3">
          <p className="text-xs text-slate-500">Private IP</p>
          <p className="mt-1 font-mono text-lg text-slate-200">
            {formatIp(metrics.privateIp)}
          </p>
        </div>
      </div>
    </motion.section>
  );
}

export default memo(FutureMetricsComponent);
