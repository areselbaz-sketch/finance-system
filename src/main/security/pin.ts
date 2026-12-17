import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { AppError } from "../../shared/errors.js";

/**
 * קוד כניסה של המערכת: הגיבוי ל-Windows Hello. נשמר רק כגיבוב scrypt עם מלח, אף פעם לא הקוד עצמו.
 * אחרי 5 ניסיונות שגויים ברצף יש המתנה שגדלה (דקה, 2, 4...).
 */
export interface PinRecord {
  salt: string;
  hash: string;
}

export function weakPin(pin: string): boolean {
  if (!/^\d{6,12}$/.test(pin)) return true;
  if (/^(\d)\1+$/.test(pin)) return true;
  const up = "01234567890123456789";
  const down = "98765432109876543210";
  return up.includes(pin) || down.includes(pin);
}

export function makePin(pin: string): PinRecord {
  if (weakPin(pin)) throw new AppError("PIN_WEAK");
  const salt = randomBytes(16);
  return { salt: salt.toString("base64"), hash: scryptSync(pin, salt, 32).toString("base64") };
}

export function pinMatches(rec: PinRecord, pin: string): boolean {
  const want = Buffer.from(rec.hash, "base64");
  const got = scryptSync(pin, Buffer.from(rec.salt, "base64"), 32);
  return want.length === got.length && timingSafeEqual(want, got);
}

export class PinThrottle {
  private fails = 0;
  private until = 0;

  constructor(private now: () => number = Date.now) {}

  check(): void {
    if (this.now() < this.until) throw new AppError("PIN_LOCKED_OUT");
  }

  failed(): void {
    this.fails++;
    if (this.fails >= 5) this.until = this.now() + 60_000 * 2 ** Math.min(this.fails - 5, 5);
  }

  ok(): void {
    this.fails = 0;
    this.until = 0;
  }
}
