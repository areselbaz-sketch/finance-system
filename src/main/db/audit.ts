import type { AuditRow } from "../../shared/api.js";
import type { Db } from "./database.js";

/**
 * יומן פעולות נעול: רק הוספה. טריגר במסד חוסם עריכה ומחיקה.
 * נרשמים: כניסה ונעילה, גיבוי ושחזור, שינוי הגדרה, סנכרון, ובהמשך שיוך, רישום במורנינג וייצוא דוח.
 * בלי סודות ובלי פרטים אישיים בפירוט.
 */
export function audit(db: Db, action: string, detail = ""): void {
  db.run("INSERT INTO audit_log (at, action, detail) VALUES (?, ?, ?)", [new Date().toISOString(), action, detail.slice(0, 300)]);
}

export function auditRows(db: Db, limit: number): AuditRow[] {
  return db.all("SELECT id, at, action, detail FROM audit_log ORDER BY id DESC LIMIT ?", [Math.min(Math.max(1, limit), 500)]).map((r) => ({
    id: Number(r.id),
    at: String(r.at),
    action: String(r.action),
    detail: String(r.detail),
  }));
}
