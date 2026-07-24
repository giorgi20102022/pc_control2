"use client";

import { FormEvent, useState } from "react";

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
    <form
      className={`pin-gate ${shake ? "pin-gate-shake" : ""}`}
      onSubmit={handleSubmit}
    >
      <label htmlFor="pin" className="pin-label">
        Enter PIN
      </label>
      <input
        id="pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={8}
        placeholder="••••"
        className="pin-input"
        value={pin}
        onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
        disabled={loading}
      />
      <button type="submit" className="btn-unlock" disabled={loading || !pin}>
        {loading ? "Checking..." : "Unlock"}
      </button>
      {error ? <p className="pin-error">{error}</p> : null}
    </form>
  );
}
