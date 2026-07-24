"use client";

import { memo } from "react";
import { motion } from "framer-motion";

interface TopBarProps {
  pcName: string;
  onOpenSettings: () => void;
  onLock: () => void;
}

function TopBarComponent({ pcName, onOpenSettings, onLock }: TopBarProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-wrap items-center justify-between gap-4"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-blue-400">
          Remote PC Dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {pcName}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-500/30 hover:bg-blue-500/10"
        >
          Settings
        </button>
        <button
          type="button"
          onClick={onLock}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-red-500/30 hover:bg-red-500/10"
        >
          Lock
        </button>
      </div>
    </motion.header>
  );
}

export default memo(TopBarComponent);
