import { NextResponse } from "next/server";
import { fetchStatusFromMqtt, normalizeMetrics } from "@/lib/mqtt";
import {
  getCachedStatus,
  mergeStatus,
  setCachedStatus,
} from "@/lib/status-store";
import type { PcMetrics } from "@/types/pc";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const fromMqtt = await fetchStatusFromMqtt();
    const cached = getCachedStatus();
    const metrics = mergeStatus(fromMqtt, cached);

    if (fromMqtt?.heartbeat) {
      setCachedStatus(metrics);
    }

    return NextResponse.json(metrics);
  } catch (error) {
    console.error("API GET /api/status error:", error);
    const cached = getCachedStatus();
    if (cached) {
      return NextResponse.json(cached);
    }

    const message =
      error instanceof Error ? error.message : "Failed to fetch PC status";
    return NextResponse.json({ heartbeat: undefined, error: message } satisfies PcMetrics & { error?: string });
  }
}

export async function POST(request: Request) {
  try {
    const secret = process.env.STATUS_SECRET;
    if (secret) {
      const auth = request.headers.get("authorization");
      if (auth !== `Bearer ${secret}`) {
        return NextResponse.json({ success: false }, { status: 401 });
      }
    }

    const body = await request.json();
    const metrics = normalizeMetrics(body as Record<string, unknown>);

    if (!metrics.heartbeat) {
      metrics.heartbeat = Math.floor(Date.now() / 1000);
    }

    setCachedStatus(metrics);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
