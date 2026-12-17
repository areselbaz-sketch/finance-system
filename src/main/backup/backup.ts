import fs from "node:fs";
import path from "node:path";
import type { BackupFile } from "../../shared/api.js";
import { AppError } from "../../shared/errors.js";
import { decrypt, encrypt, hasMagic } from "../crypto/aes.js";
import { Db } from "../db/database.js";
import { writeAtomic } from "../files.js";

/** סימן קובץ גיבוי. סיומת הקובץ .ttfin */
export const BACKUP_MAGIC = "TTFBK1";
const KEEP = 30;
const NAME = /^finance-(\d{4})-(\d{2})-(\d{2})-(\d{2})(\d{2})\.ttfin$/;

export function backupName(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `finance-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.ttfin`;
}

export function listBackups(folder: string): BackupFile[] {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((n) => NAME.test(n))
    .map((name) => {
      const st = fs.statSync(path.join(folder, name));
      return { name, at: st.mtime.toISOString(), size: st.size };
    })
    .sort((a, b) => b.name.localeCompare(a.name));
}

/** פותח גיבוי ובודק שהוא מסד תקין של המערכת. מחזיר את התוכן הגולמי. */
export async function openBackup(file: string, key: Buffer, wasmPath?: string): Promise<Uint8Array> {
  const raw = fs.readFileSync(file);
  if (!hasMagic(BACKUP_MAGIC, raw)) throw new AppError("RESTORE_BAD_FILE");
  let plain: Buffer;
  try {
    plain = decrypt(BACKUP_MAGIC, key, raw);
  } catch {
    throw new AppError("RESTORE_BAD_CODE");
  }
  const db = await Db.fromBytes(plain, wasmPath);
  try {
    const ok = db.exec("PRAGMA integrity_check")[0]?.values[0]?.[0];
    const hasAudit = db.exec("SELECT name FROM sqlite_master WHERE name = 'audit_log'")[0]?.values.length;
    if (ok !== "ok" || !hasAudit) throw new AppError("RESTORE_BAD_FILE");
  } finally {
    db.close();
  }
  return plain;
}

/**
 * גיבוי: מצפין את המסד במפתח הגיבוי, כותב לתיקייה, פותח שוב לבדיקה, ושומר רק את 30 האחרונים.
 * גיבוי שלא עבר בדיקה נמחק, והקודמים נשארים.
 */
export async function makeBackup(folder: string, key: Buffer, plain: Uint8Array, when = new Date(), wasmPath?: string): Promise<BackupFile> {
  if (!fs.existsSync(folder)) throw new AppError("BACKUP_FOLDER_MISSING");
  const name = backupName(when);
  const file = path.join(folder, name);
  writeAtomic(file, encrypt(BACKUP_MAGIC, key, plain));
  try {
    await openBackup(file, key, wasmPath);
  } catch (err) {
    fs.rmSync(file, { force: true });
    throw new AppError("BACKUP_VERIFY_FAILED", err instanceof Error ? err.message : String(err));
  }
  for (const old of listBackups(folder).slice(KEEP)) fs.rmSync(path.join(folder, old.name), { force: true });
  const st = fs.statSync(file);
  return { name, at: st.mtime.toISOString(), size: st.size };
}

/** האם הגיע הזמן לגיבוי היומי (לא היה גיבוי מוצלח ב-20 השעות האחרונות). */
export function backupDue(lastOkAt: string | null, now = Date.now()): boolean {
  return !lastOkAt || now - Date.parse(lastOkAt) > 20 * 3600_000;
}

export function suggestedFolder(env: NodeJS.ProcessEnv = process.env): string | null {
  const od = env.OneDrive || env.OneDriveConsumer || env.OneDriveCommercial;
  return od ? path.join(od, "גיבוי תוכנה טובה כספים") : null;
}
