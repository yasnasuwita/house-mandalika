export const AUTH_COOKIE = "cdm_pin";

export function isValidPin(pin: string): boolean {
  const expected = process.env.APP_PIN;
  if (!expected) return false;
  return pin === expected;
}
