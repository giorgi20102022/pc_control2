type PcStatus = "off" | "waking" | "sent";

const labels: Record<PcStatus, string> = {
  off: "OFF",
  waking: "WAKING...",
  sent: "SIGNAL SENT",
};

const dotClass: Record<PcStatus, string> = {
  off: "status-dot status-dot-off",
  waking: "status-dot status-dot-waking",
  sent: "status-dot status-dot-sent",
};

export default function StatusIndicator({ status }: { status: PcStatus }) {
  return (
    <div className="status-indicator" aria-live="polite">
      <span className={dotClass[status]} aria-hidden="true" />
      <span className="status-label">{labels[status]}</span>
    </div>
  );
}
