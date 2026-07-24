"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import type { ConnectionState, PcAction } from "@/types/pc";

interface ActionPanelProps {
  connection: ConnectionState;
  activeAction: PcAction | null;
  onAction: (action: PcAction) => void;
}

const ACTIONS: {
  id: PcAction;
  label: string;
  icon: string;
  variant: "primary" | "danger" | "default";
}[] = [
  { id: "wake", label: "Wake PC", icon: "⚡", variant: "primary" },
  { id: "shutdown", label: "Shutdown", icon: "⏻", variant: "danger" },
  { id: "restart", label: "Restart", icon: "↻", variant: "default" },
  { id: "sleep", label: "Sleep", icon: "🌙", variant: "default" },
  { id: "lock", label: "Lock", icon: "🔒", variant: "default" },
];

function ActionPanelComponent({
  connection,
  activeAction,
  onAction,
}: ActionPanelProps) {
  const online = connection === "online";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-blue-500/5 backdrop-blur-xl"
    >
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
        Actions
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ACTIONS.map((action) => {
          const isWake = action.id === "wake";
          const disabled =
            activeAction !== null || (!isWake && !online);
          const loading = activeAction === action.id;

          let buttonClass =
            "group relative overflow-hidden rounded-xl border px-4 py-4 text-left transition-all duration-200 ";

          if (action.variant === "primary") {
            buttonClass +=
              "border-blue-500/40 bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 hover:shadow-blue-500/40 ";
          } else if (action.variant === "danger") {
            buttonClass +=
              "border-red-500/30 bg-red-500/10 text-red-100 hover:-translate-y-0.5 hover:bg-red-500/20 hover:shadow-lg hover:shadow-red-500/10 ";
          } else {
            buttonClass +=
              "border-white/10 bg-white/5 text-slate-200 hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-blue-500/10 hover:shadow-lg hover:shadow-blue-500/10 ";
          }

          if (disabled) {
            buttonClass += "cursor-not-allowed opacity-45 hover:translate-y-0 hover:shadow-none ";
          }

          return (
            <button
              key={action.id}
              type="button"
              disabled={disabled}
              onClick={() => onAction(action.id)}
              className={buttonClass}
            >
              <span className="mb-2 block text-xl">{action.icon}</span>
              <span className="block font-semibold">
                {loading ? "Sending..." : action.label}
              </span>
              {!isWake && !online ? (
                <span className="mt-1 block text-xs text-slate-500">
                  Requires online PC
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}

export default memo(ActionPanelComponent);
