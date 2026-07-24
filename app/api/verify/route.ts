import { NextResponse } from "next/server";
import { isValidPin, verifyPin } from "@/lib/auth";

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

    const valid = verifyPin(pin);
    if (!valid) {
      return NextResponse.json(
        { success: false, message: "Incorrect PIN" },
        { status: 401 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Verification failed";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
