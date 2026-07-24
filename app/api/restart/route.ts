import { NextResponse } from "next/server";
import { isValidPin, verifyPin } from "@/lib/auth";
import { publishControlSignal } from "@/lib/mqtt";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pin = body?.pin;

    if (!isValidPin(pin)) {
      return NextResponse.json(
        { success: false, message: "Invalid PIN format" },
        { status: 400 },
      );
    }

    if (!verifyPin(pin)) {
      return NextResponse.json(
        { success: false, message: "Incorrect PIN" },
        { status: 401 },
      );
    }

    await publishControlSignal("RESTART");

    return NextResponse.json({
      success: true,
      message: "Restart command sent",
    });
  } catch (error) {
    console.error("API POST /api/restart error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to send restart command";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
