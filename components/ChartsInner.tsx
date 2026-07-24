"use client";

import { memo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartPoint } from "@/types/pc";

interface ChartsInnerProps {
  cpuHistory: ChartPoint[];
  ramHistory: ChartPoint[];
}

function MiniChart({
  title,
  color,
  data,
}: {
  title: string;
  color: string;
  data: ChartPoint[];
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">
        {title}
      </p>
      <div className="h-48 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Waiting for data...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: "#64748b", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#64748b", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(15, 23, 42, 0.95)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "0.75rem",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [`${value}%`, title]}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive
                animationDuration={400}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function ChartsInnerComponent({ cpuHistory, ramHistory }: ChartsInnerProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MiniChart title="CPU Usage" color="#3b82f6" data={cpuHistory} />
      <MiniChart title="RAM Usage" color="#60a5fa" data={ramHistory} />
    </div>
  );
}

export default memo(ChartsInnerComponent);
