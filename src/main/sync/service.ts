import type { SyncStatus } from "../../shared/api.js";
import { restDayName } from "../../shared/restdays.js";
import { activeConnectors } from "../connectors/index.js";
import type { Core } from "../core.js";
import { dailyBackup } from "../backup/service.js";
import { createDailyTask } from "../schedule/task.js";
import { lastSync, runSync } from "./run.js";

export function syncStatus(core: Core): SyncStatus {
  const last = lastSync(core.db);
  return {
    lastAt: last?.at ?? null,
    lastResult: last?.result ?? null,
    scheduled: core.settings.get("syncScheduled", false),
    scheduleError: core.scheduleError,
    restToday: restDayName(new Date()),
  };
}

export async function syncNow(core: Core, trigger: "schedule" | "open" | "manual"): Promise<SyncStatus> {
  await runSync(core.db, trigger, activeConnectors());
  await dailyBackup(core);
  return syncStatus(core);
}

/** קובע את משימת 07:00 ב-Windows. כישלון לא עוצר את המערכת: הסנכרון ירוץ בפתיחה. */
export async function schedule(core: Core, exe: string): Promise<SyncStatus> {
  try {
    await createDailyTask(exe);
    core.settings.set("syncScheduled", true);
    core.scheduleError = null;
  } catch (err) {
    core.scheduleError = `SCHEDULE_FAILED: ${err instanceof Error ? err.message : String(err)}`;
  }
  return syncStatus(core);
}
