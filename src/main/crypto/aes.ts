import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * הצפנת קובץ שלם ב-AES-256-GCM. משמש למסד הנתונים ולגיבויים.
 * מבנה: MAGIC (6 בתים) | iv (12) | tag (16) | תוכן מוצפן. התג מוודא שהקובץ לא שונה ולא נפגם.
 */
const IV = 12;
const TAG = 16;

export function encrypt(magic: string, key: Buffer, plain: Uint8Array): Buffer {
  if (key.length !== 32) throw new Error("key must be 32 bytes");
  const iv = randomBytes(IV);
  const c = createCipheriv("aes-256-gcm", key, iv);
  c.setAAD(Buffer.from(magic));
  const body = Buffer.concat([c.update(plain), c.final()]);
  return Buffer.concat([Buffer.from(magic), iv, c.getAuthTag(), body]);
}

export function hasMagic(magic: string, data: Uint8Array): boolean {
  return data.length > magic.length + IV + TAG && Buffer.from(data.subarray(0, magic.length)).toString() === magic;
}

/** זורק אם המפתח לא נכון או שהקובץ נפגם. */
export function decrypt(magic: string, key: Buffer, data: Uint8Array): Buffer {
  if (!hasMagic(magic, data)) throw new Error("bad file");
  const buf = Buffer.from(data);
  const iv = buf.subarray(magic.length, magic.length + IV);
  const tag = buf.subarray(magic.length + IV, magic.length + IV + TAG);
  const d = createDecipheriv("aes-256-gcm", key, iv);
  d.setAAD(Buffer.from(magic));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(buf.subarray(magic.length + IV + TAG)), d.final()]);
}

export const newKey = () => randomBytes(32);
