"use client";

import { useCallback, useState } from "react";
import type { PcAction } from "@/types/pc";
import { useToast } from "@/hooks/useToast";

const ACTION_ENDPOINTS: Record<PcAction, string> = {
  wake: "/api/wake",
  shutdown: "/api/shutdown",
  restart: "/api/restart",
  sleep: "/api/sleep",
  lock: "/api/lock",
};

const ACTION_MESSAGES: Record<PcAction, string> = {
  wake: "Wake signal sent",
  shutdown: "Shutdown command sent",
  restart: "Restart command sent",
  sleep: "Sleep command sent",
  lock: "Lock command sent",
};

export function usePcActions(pin: string) {
  const { toast } = useToast();
  const [activeAction, setActiveAction] = useState<PcAction | null>(null);

  const runAction = useCallback(
    async (action: PcAction) => {
      setActiveAction(action);
      try {
        const response = await fetch(ACTION_ENDPOINTS[action], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
          toast(data.message ?? "Action failed", "error");
          return false;
        }

        toast(ACTION_MESSAGES[action], "success");
        return true;
      } catch {
        toast("Network error. Try again.", "error");
        return false;
      } finally {
        setActiveAction(null);
      }
    },
    [pin, toast],
  );

  return { runAction, activeAction };
}
