"use client";

import { memo } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import type { ChartPoint } from "@/types/pc";

const ChartsInner = dynamic(() => import("./ChartsInner"), {
  ssr: false,
  loading: () => (
    <div className="h-64 animate-pulse rounded-xl bg-white/5" />
  ),
});

interface ChartsProps {
  cpuHistory: ChartPoint[];
  ramHistory: ChartPoint[];
}

function ChartsComponent({ cpuHistory, ramHistory }: ChartsProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-blue-500/5 backdrop-blur-xl"
    >
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
        Live Charts
      </h2>
      <ChartsInner cpuHistory={cpuHistory} ramHistory={ramHistory} />
    </motion.section>
  );
}

export default memo(ChartsComponent);
