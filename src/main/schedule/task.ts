import { execFile } from "node:child_process";

/**
 * הסנכרון היומי ב-07:00: משימה ב-Task Scheduler של Windows שמפעילה את האפליקציה במצב שקט (--sync).
 * אם המחשב היה כבוי ב-07:00, הסנכרון רץ בפתיחה הבאה (missedToday).
 */
export const TASK_NAME = "TochnaTova Finance Sync";

export function schtasksArgs(exe: string, time = "07:00"): string[] {
  return ["/Create", "/F", "/SC", "DAILY", "/ST", time, "/TN", TASK_NAME, "/TR", `"${exe}" --sync`];
}

export function createDailyTask(exe: string): Promise<void> {
  if (process.platform !== "win32") return Promise.resolve();
  return new Promise((resolve, reject) =>
    execFile("schtasks.exe", schtasksArgs(exe), { windowsHide: true, timeout: 20_000 }, (err) => (err ? reject(err) : resolve())),
  );
}

/** היום עוד לא היה סנכרון, וכבר אחרי 07:00 (שעון ישראל במחשב). */
export function missedToday(lastAt: string | null, now = new Date()): boolean {
  if (now.getHours() < 7) return false;
  if (!lastAt) return true;
  const last = new Date(lastAt);
  return last.toDateString() !== now.toDateString() || last.getHours() < 7;
}
