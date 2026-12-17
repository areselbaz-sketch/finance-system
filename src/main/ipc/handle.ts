import { ipcMain } from "electron";
import type { Core } from "../core.js";
import { requireUnlocked } from "../security/service.js";

/** פעולה לממשק. open=true רק לפעולות שמותרות כשהמערכת נעולה (כניסה, מצב). כל השאר דורשות כניסה. */
export function handle(core: Core, channel: string, fn: (...args: never[]) => unknown, open = false): void {
  ipcMain.handle(channel, async (_e, ...args: unknown[]) => {
    if (!open) requireUnlocked(core);
    if (!open) core.session.touch();
    return (fn as (...a: unknown[]) => unknown)(...args);
  });
}
