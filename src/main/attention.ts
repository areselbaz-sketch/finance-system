import type { Attention, BackupStatus, SetupStep, SyncStatus } from "../shared/api.js";

/**
 * "צריך אותך עכשיו" במסך הראשי: רשימה אחת לפי דחיפות. אדום לתקלה, ואחריו מה שנשאר להגדיר.
 * כל שורה עם מספר וכפתור שמוביל בדיוק למקום. שורה עם 0 לא מוצגת.
 * מקום חדש שמחכה לפעולה שלה נוסף כאן.
 */
export function attentionList(b: BackupStatus, sync: SyncStatus, steps: SetupStep[]): Attention[] {
  const out: Attention[] = [];
  const backup = { tab: "settings", sub: "backup" } as const;
  if (b.folder && b.lastOk === false)
    out.push({ id: "backup-failed", tone: "red", text: "הגיבוי האחרון נכשל", count: 1, go: backup, action: "לגיבוי" });
  if (sync.scheduleError)
    out.push({ id: "schedule", tone: "red", text: "הסנכרון של 07:00 לא נקבע", count: 1, go: { tab: "settings", sub: "connections" }, action: "לקבוע שוב" });
  const todo = steps.filter((s) => !s.soon && s.status === "todo");
  if (todo.length)
    out.push({ id: "setup", tone: "todo", text: `נשאר להגדיר: ${todo.map((s) => s.label).join(", ")}`, count: todo.length, go: { tab: "settings", sub: "setup" }, action: "להגדרה" });
  return out.filter((a) => a.count > 0);
}
