"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ActionPanel from "@/components/ActionPanel";
import Charts from "@/components/Charts";
import FutureMetrics from "@/components/FutureMetrics";
import PinGate from "@/components/PinGate";
import SettingsModal from "@/components/SettingsModal";
import StatCard from "@/components/StatCard";
import StatusCard from "@/components/StatusCard";
import TopBar from "@/components/TopBar";
import { usePcActions } from "@/hooks/usePcActions";
import { usePcStatus } from "@/hooks/usePcStatus";
import { useSettings } from "@/hooks/useSettings";
import { useToast } from "@/hooks/useToast";
import { formatUptime } from "@/lib/format";
import type { DashboardSettings } from "@/types/pc";

function CpuIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m14 0h2M3 15h2m14 0h2M7 7h10v10H7V7z" />
    </svg>
  );
}

function RamIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16v10H4V7zm3 3v4m4-4v4m4-4v4" />
    </svg>
  );
}

function DiskIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16v12H4V6zm0 4h16" />
    </svg>
  );
}

function UptimeIcon() {
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
    </svg>
  );
}

export default function Dashboard() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings, updateSettings, loaded } = useSettings();
  const { toast } = useToast();

  const { metrics, connection, cpuHistory, ramHistory } = usePcStatus(
    settings.refreshInterval,
  );

  const { runAction, activeAction } = usePcActions(pin);
  const prevConnection = useRef(connection);
  const skipConnectionToast = useRef(true);

  useEffect(() => {
    if (skipConnectionToast.current) {
      skipConnectionToast.current = false;
      prevConnection.current = connection;
      return;
    }

    if (prevConnection.current !== connection) {
      if (connection === "offline") {
        toast("Connection lost", "error");
      } else {
        toast("Connection restored", "success");
      }
      prevConnection.current = connection;
    }
  }, [connection, toast]);

  function handleUnlock(correctPin: string) {
    setPin(correctPin);
    setUnlocked(true);
  }

  function handleLock() {
    setUnlocked(false);
    setPin("");
  }

  function handleSaveSettings(next: DashboardSettings) {
    updateSettings(next);
    toast("Settings saved", "success");
  }

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-500/30 border-t-blue-500" />
      </div>
    );
  }

  const pcName = metrics.pcName ?? "My PC";

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 top-0 h-72 w-72 animate-[float_8s_ease-in-out_infinite] rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 animate-[float_10s_ease-in-out_infinite_reverse] rounded-full bg-blue-400/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(circle_at_center,black,transparent_80%)]" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-6">
        <TopBar
          pcName={pcName}
          onOpenSettings={() => setSettingsOpen(true)}
          onLock={handleLock}
        />

        {!unlocked ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl"
          >
            <div className="mb-6 text-center">
              <h2 className="text-xl font-semibold text-white">Unlock Dashboard</h2>
              <p className="mt-1 text-sm text-slate-400">
                Enter your PIN to control this PC
              </p>
            </div>
            <PinGate onUnlock={handleUnlock} />
          </motion.div>
        ) : (
          <>
            <StatusCard
              connection={connection}
              lastHeartbeat={metrics.heartbeat}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="CPU Usage"
                subtitle="Live"
                value={metrics.cpu}
                icon={<CpuIcon />}
                index={0}
              />
              <StatCard
                title="RAM Usage"
                subtitle="Live"
                value={metrics.ram}
                icon={<RamIcon />}
                index={1}
              />
              <StatCard
                title="Disk Usage"
                subtitle="Live"
                value={metrics.disk}
                icon={<DiskIcon />}
                index={2}
              />
              <StatCard
                title="Uptime"
                subtitle="System"
                value={metrics.uptime}
                icon={<UptimeIcon />}
                formatter={formatUptime}
                showProgress={false}
                index={3}
              />
            </div>

            <Charts cpuHistory={cpuHistory} ramHistory={ramHistory} />

            <ActionPanel
              connection={connection}
              activeAction={activeAction}
              onAction={runAction}
            />

            <FutureMetrics metrics={metrics} />
          </>
        )}
      </div>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}
