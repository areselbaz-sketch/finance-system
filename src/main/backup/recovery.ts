import { createHash, randomBytes } from "node:crypto";

/**
 * קוד השחזור: מוצג לאסתר פעם אחת כדי לשמור במנהל הסיסמאות. ממנו נגזר מפתח הגיבויים,
 * כך שאפשר לשחזר גם במחשב חדש (מפתח המסד עצמו קשור למשתמש Windows ולא עובר מחשב).
 * 32 תווים בקבוצות של 4, בלי אותיות שמתבלבלות (I, L, O, U).
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export function newRecoveryCode(): string {
  const bytes = randomBytes(20);
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  return out.match(/.{4}/g)!.join("-");
}

/** מנקה רווחים ומקפים ומתקן אותיות שמתבלבלות, כדי שהקלדה ידנית תעבוד. */
export function normalizeCode(code: string): string {
  return code
    .toUpperCase()
    .replace(/[\s-]/g, "")
    .replace(/[IL]/g, "1")
    .replace(/O/g, "0");
}

export function backupKeyFromCode(code: string): Buffer {
  return createHash("sha256").update(`ttfin-backup|${normalizeCode(code)}`).digest();
}
