import { NextResponse } from "next/server";
import { isValidPin, verifyPin } from "@/lib/auth";
import { publishWakeSignal } from "@/lib/mqtt";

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

    await publishWakeSignal();

    return NextResponse.json({
      success: true,
      message: "Wake signal sent",
    });
  } catch (error) {
    console.error("API POST /api/wake error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to send wake signal";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
