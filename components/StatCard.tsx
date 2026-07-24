"use client";

import { memo, type ReactNode } from "react";
import { motion } from "framer-motion";
import { clampPercent, formatPercent } from "@/lib/format";

interface StatCardProps {
  title: string;
  subtitle: string;
  value?: number;
  icon: ReactNode;
  formatter?: (value?: number) => string;
  showProgress?: boolean;
  index?: number;
}

function StatCardComponent({
  title,
  subtitle,
  value,
  icon,
  formatter = formatPercent,
  showProgress = true,
  index = 0,
}: StatCardProps) {
  const display = formatter(value);
  const progress = showProgress ? clampPercent(value) : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="rounded-xl bg-blue-500/15 p-2.5 text-blue-400">{icon}</div>
        <span className="text-xs uppercase tracking-wider text-slate-500">
          {subtitle}
        </span>
      </div>

      <p className="text-sm font-medium text-slate-400">{title}</p>
      <motion.p
        key={display}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="mt-1 text-3xl font-bold tracking-tight text-white"
      >
        {display}
      </motion.p>

      {showProgress ? (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
        </div>
      ) : null}
    </motion.article>
  );
}

export default memo(StatCardComponent);
