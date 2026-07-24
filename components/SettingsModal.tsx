"use client";

import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DashboardSettings } from "@/types/pc";

interface SettingsModalProps {
  open: boolean;
  settings: DashboardSettings;
  onClose: () => void;
  onSave: (settings: DashboardSettings) => void;
}

function SettingsModalComponent({
  open,
  settings,
  onClose,
  onSave,
}: SettingsModalProps) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close settings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            <h2
              id="settings-title"
              className="text-lg font-semibold text-white"
            >
              Settings
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Preferences are saved locally in your browser.
            </p>

            <form
              className="mt-6 space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                onSave({
                  mqttTopic: String(form.get("mqttTopic") ?? settings.mqttTopic),
                  refreshInterval: Number(form.get("refreshInterval") ?? 2),
                  darkMode: form.get("darkMode") === "on",
                });
                onClose();
              }}
            >
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-slate-400">
                  MQTT Topic
                </span>
                <input
                  name="mqttTopic"
                  defaultValue={settings.mqttTopic}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                />
              </label>

              <label className="block">
                <span className="text-xs uppercase tracking-wider text-slate-400">
                  Refresh interval (seconds)
                </span>
                <input
                  name="refreshInterval"
                  type="number"
                  min={1}
                  max={60}
                  defaultValue={settings.refreshInterval}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-3 py-3">
                <span className="text-sm text-slate-300">Dark mode</span>
                <input
                  name="darkMode"
                  type="checkbox"
                  defaultChecked={settings.darkMode}
                  className="h-4 w-4 rounded border-white/20 bg-black/40 text-blue-500 focus:ring-blue-500/30"
                />
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  Save
                </button>
              </div>
            </form>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export default memo(SettingsModalComponent);
