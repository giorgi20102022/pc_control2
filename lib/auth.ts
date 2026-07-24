export function isValidPin(pin: unknown): pin is string {
  return typeof pin === "string" && /^\d{4,8}$/.test(pin);
}

export function verifyPin(pin: string): boolean {
  const expected = process.env.WAKE_PIN;
  if (!expected) {
    throw new Error("WAKE_PIN is not configured");
  }
  return pin === expected;
}
