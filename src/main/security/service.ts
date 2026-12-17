import type { AppState } from "../../shared/api.js";
import { AppError } from "../../shared/errors.js";
import { audit, auditRows } from "../db/audit.js";
import type { Core } from "../core.js";
import { verifyHello } from "./hello.js";
import { makePin, PinThrottle, pinMatches, type PinRecord } from "./pin.js";

const throttle = new PinThrottle();

export function appState(core: Core, version: string): AppState {
  return {
    version,
    locked: core.session.isLocked(),
    hasPin: Boolean(core.settings.get<PinRecord | null>("pin", null)),
    helloEnabled: core.settings.get("helloEnabled", process.platform === "win32"),
    isWindows: process.platform === "win32",
    lockMinutes: core.settings.get("lockMinutes", 10),
    startAt: core.settings.get("openOnBackup", false) ? { tab: "settings", sub: "backup" } : undefined,
  };
}

/** בלי קוד כניסה ובלי Windows Hello (הפעלה ראשונה): הכניסה פתוחה, והמסך מבקש להגדיר קוד. */
export function canOpenWithoutAuth(core: Core): boolean {
  return !core.settings.get<PinRecord | null>("pin", null) && !core.settings.get("helloEnabled", process.platform === "win32");
}

export async function unlockHello(core: Core): Promise<void> {
  const r = await verifyHello("כניסה לתוכנה טובה כספים");
  if (r === "unavailable") throw new AppError("HELLO_UNAVAILABLE");
  if (r === "canceled") throw new AppError("HELLO_CANCELED");
  core.session.unlock();
  audit(core.db, "כניסה", "Windows Hello");
}

export function unlockPin(core: Core, pin: string): void {
  throttle.check();
  const rec = core.settings.get<PinRecord | null>("pin", null);
  if (!rec && canOpenWithoutAuth(core)) {
    core.session.unlock();
    audit(core.db, "כניסה", "הפעלה ראשונה, בלי קוד");
    return;
  }
  if (!rec || !pinMatches(rec, pin)) {
    throttle.failed();
    audit(core.db, "כניסה נכשלה", "קוד שגוי");
    throw new AppError("PIN_WRONG");
  }
  throttle.ok();
  core.session.unlock();
  audit(core.db, "כניסה", "קוד כניסה");
}

export function requireUnlocked(core: Core): void {
  if (core.session.isLocked()) throw new Error("LOCKED");
}

export function setPin(core: Core, pin: string): void {
  core.settings.set("pin", makePin(pin));
  audit(core.db, "שינוי הגדרה", "קוד כניסה הוגדר");
}

export function setHello(core: Core, on: boolean): void {
  core.settings.set("helloEnabled", on);
  audit(core.db, "שינוי הגדרה", `Windows Hello ${on ? "פועל" : "כבוי"}`);
}

export function setLockMinutes(core: Core, n: number): void {
  const v = Math.min(60, Math.max(1, Math.round(n)));
  core.settings.set("lockMinutes", v);
  audit(core.db, "שינוי הגדרה", `נעילה אחרי ${v} דקות`);
}

export const auditLog = (core: Core, limit: number) => auditRows(core.db, limit);
