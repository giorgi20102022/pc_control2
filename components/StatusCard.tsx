"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { ConnectionState } from "@/types/pc";
import { formatHeartbeat } from "@/lib/format";

interface StatusCardProps {
  connection: ConnectionState;
  lastHeartbeat?: number;
}

function StatusCardComponent({ connection, lastHeartbeat }: StatusCardProps) {
  const online = connection === "online";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-blue-500/5 backdrop-blur-xl"
    >
      <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
        Connection Status
      </p>

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="relative flex h-5 w-5">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                online ? "animate-ping bg-emerald-400" : "animate-ping bg-red-400"
              }`}
            />
            <span
              className={`relative inline-flex h-5 w-5 rounded-full ${
                online ? "bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.8)]" : "bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.8)]"
              }`}
            />
          </span>
          <div>
            <p className="text-2xl font-bold tracking-tight text-white">
              {online ? "Online" : "Offline"}
            </p>
            <p className="text-sm text-slate-400">
              {online ? "PC is responding" : "No recent heartbeat"}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-center sm:text-right">
          <p className="text-xs uppercase tracking-wider text-slate-500">
            Last heartbeat
          </p>
          <p className="mt-1 font-mono text-sm text-slate-200">
            {formatHeartbeat(lastHeartbeat)}
          </p>
        </div>
      </div>
    </motion.section>
  );
}

export default memo(StatusCardComponent);
