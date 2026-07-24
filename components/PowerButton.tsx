"use client";

import { useState } from "react";
import PinGate from "./PinGate";
import StatusIndicator from "./StatusIndicator";

type PcStatus = "off" | "waking" | "sent";

export default function PowerButton() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<PcStatus>("off");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | "">(
    "",
  );

  function handleUnlock(correctPin: string) {
    setPin(correctPin);
    setUnlocked(true);
  }

  function handleLock() {
    setUnlocked(false);
    setPin("");
    setStatus("off");
    setFeedback("");
    setFeedbackType("");
  }

  async function handleWake() {
    setLoading(true);
    setFeedback("");
    setFeedbackType("");
    setStatus("waking");

    try {
      const response = await fetch("/api/wake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setStatus("off");
        setFeedbackType("error");
        setFeedback(data.message ?? "Failed to send wake signal");
        return;
      }

      setStatus("sent");
      setFeedbackType("success");
      setFeedback("Wake signal sent to your PC");

      setTimeout(() => {
        setStatus("off");
        setFeedback("");
        setFeedbackType("");
      }, 4000);
    } catch {
      setStatus("off");
      setFeedbackType("error");
      setFeedback("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="power-panel">
      <div className="panel-glow" aria-hidden="true" />

      <header className="panel-header">
        <div className="pc-icon" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="12" width="48" height="32" rx="3" stroke="currentColor" strokeWidth="2" />
            <path d="M24 52h16M32 44v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="14" y="18" width="36" height="22" rx="1" fill="currentColor" opacity="0.15" />
          </svg>
        </div>
        <h1 className="panel-title">My PC</h1>
        <p className="panel-subtitle">Remote Wake Control</p>
      </header>

      <StatusIndicator status={status} />

      {!unlocked ? (
        <PinGate onUnlock={handleUnlock} />
      ) : (
        <div className="control-area">
          <button
            type="button"
            className={`btn-power ${loading ? "btn-power-loading" : ""}`}
            onClick={handleWake}
            disabled={loading}
          >
            <span className="btn-power-text">
              {loading ? "Turning on..." : "Turn On Computer"}
            </span>
            {loading ? <span className="btn-spinner" aria-hidden="true" /> : null}
          </button>

          <button type="button" className="btn-lock" onClick={handleLock}>
            Lock
          </button>
        </div>
      )}

      {feedback ? (
        <p className={`feedback feedback-${feedbackType}`} role="status">
          {feedbackType === "success" ? "✓ " : "✕ "}
          {feedback}
        </p>
      ) : null}

      <footer className="panel-footer">
        <span className="footer-dot" aria-hidden="true" />
        ESP32 · MQTT · Wake-on-LAN
      </footer>
    </div>
  );
}
