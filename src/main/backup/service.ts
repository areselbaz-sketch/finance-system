import fs from "node:fs";
import path from "node:path";
import type { BackupStatus } from "../../shared/api.js";
import { AppError, errorCodeOf } from "../../shared/errors.js";
import { encrypt } from "../crypto/aes.js";
import { audit } from "../db/audit.js";
import { DB_MAGIC } from "../db/database.js";
import { writeAtomic } from "../files.js";
import type { Core } from "../core.js";
import { backupDue, listBackups, makeBackup, openBackup, suggestedFolder } from "./backup.js";
import { backupKeyFromCode, newRecoveryCode } from "./recovery.js";

/** בפעם הראשונה: קוד שחזור חדש, ומפתח הגיבוי שנגזר ממנו. הקוד נשמר בכספת רק עד ש"שמרתי". */
export function ensureRecovery(core: Core): void {
  if (core.vault.has("backup-key")) return;
  const code = newRecoveryCode();
  core.vault.set("recovery-code", code);
  core.vault.set("backup-key", backupKeyFromCode(code).toString("base64"));
}

const backupKey = (core: Core) => Buffer.from(core.vault.get("backup-key") ?? "", "base64");

export function backupStatus(core: Core): BackupStatus {
  const folder = core.settings.get<string | null>("backupFolder", null);
  return {
    folder,
    suggested: suggestedFolder(),
    lastAt: core.settings.get<string | null>("backupLastAt", null),
    lastOk: core.settings.get<boolean | null>("backupLastOk", null),
    lastError: core.settings.get<string | null>("backupLastError", null),
    files: folder ? listBackups(folder).slice(0, 10) : [],
    recoveryPending: core.vault.has("recovery-code"),
  };
}

export function setFolder(core: Core, folder: string): void {
  fs.mkdirSync(folder, { recursive: true });
  core.settings.set("backupFolder", folder);
  audit(core.db, "שינוי הגדרה", "תיקיית גיבוי נבחרה");
}

export async function backupNow(core: Core, reason: string): Promise<BackupStatus> {
  const folder = core.settings.get<string | null>("backupFolder", null);
  if (!folder) throw new AppError("BACKUP_NO_FOLDER");
  const at = new Date().toISOString();
  try {
    core.db.saveNow();
    await makeBackup(folder, backupKey(core), core.db.export(), new Date(), core.opts.wasmPath);
    core.settings.set("backupLastOkAt", at);
    core.settings.set("backupLastOk", true);
    core.settings.set("backupLastError", null);
    audit(core.db, "גיבוי", reason);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    core.settings.set("backupLastOk", false);
    core.settings.set("backupLastError", errorCodeOf(msg));
    audit(core.db, "גיבוי נכשל", errorCodeOf(msg));
    throw err;
  } finally {
    core.settings.set("backupLastAt", at);
  }
  return backupStatus(core);
}

/** הגיבוי היומי: בפתיחה, בסנכרון ובבדיקה כל שעה. בלי תיקייה לא עושה כלום. */
export async function dailyBackup(core: Core): Promise<void> {
  if (!core.settings.get<string | null>("backupFolder", null)) return;
  if (!backupDue(core.settings.get<string | null>("backupLastOkAt", null))) return;
  await backupNow(core, "גיבוי יומי").catch(() => undefined);
}

export function revealRecovery(core: Core): string {
  const code = core.vault.get("recovery-code");
  if (!code) throw new Error("UNKNOWN: recovery code already saved");
  audit(core.db, "קוד שחזור הוצג");
  return code;
}

export function confirmRecovery(core: Core): void {
  core.vault.remove("recovery-code");
  audit(core.db, "קוד שחזור נשמר", "הקוד נמחק מהמחשב");
}

/**
 * שחזור: פותח את הגיבוי (בקוד השחזור אם הוקלד, אחרת במפתח הגיבוי של המחשב), בודק אותו,
 * שומר עותק של המצב הנוכחי לצד המסד, ומחליף. היומן ממשיך ברשומה "שחזור מגיבוי".
 */
export async function restore(core: Core, file: string, code?: string): Promise<void> {
  const key = code ? backupKeyFromCode(code) : backupKey(core);
  const folder = core.settings.get<string | null>("backupFolder", null);
  if (!path.isAbsolute(file)) {
    // שם קובץ מרשימת הגיבויים: רק מתוך תיקיית הגיבוי, בלי נתיב.
    if (!folder || path.basename(file) !== file) throw new AppError("RESTORE_BAD_FILE");
    file = path.join(folder, file);
  }
  const plain = await openBackup(file, key, core.opts.wasmPath);
  core.db.close();
  const safety = path.join(core.opts.dataDir, `before-restore-${Date.now()}.ttfdb`);
  if (fs.existsSync(core.dbFile)) fs.copyFileSync(core.dbFile, safety);
  writeAtomic(core.dbFile, encrypt(DB_MAGIC, core.dataKey(), plain));
  await core.reopen();
  if (code) {
    core.vault.set("backup-key", key.toString("base64"));
    core.vault.remove("recovery-code");
  }
  core.settings.set("openOnBackup", false);
  audit(core.db, "שחזור מגיבוי", path.basename(file));
}
