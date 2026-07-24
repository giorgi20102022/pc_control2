"use client";

import { FormEvent, useState } from "react";
import { motion } from "framer-motion";

type PinGateProps = {
  onUnlock: (pin: string) => void;
};

export default function PinGate({ onUnlock }: PinGateProps) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setError(data.message ?? "Incorrect PIN");
        return;
      }

      onUnlock(pin);
    } catch {
      setError("Connection error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.form
      animate={shake ? { x: [0, -8, 8, -8, 8, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-3"
      onSubmit={handleSubmit}
    >
      <label htmlFor="pin" className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
        Enter PIN
      </label>
      <input
        id="pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={8}
        placeholder="••••"
        className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-center text-xl tracking-[0.35em] text-white outline-none transition focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
        value={pin}
        onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !pin}
        className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
      >
        {loading ? "Checking..." : "Unlock"}
      </button>
      {error ? <p className="text-center text-sm text-red-400">{error}</p> : null}
    </motion.form>
  );
}
