import { BrowserWindow, dialog } from "electron";
import type { Core } from "../core.js";
import * as bk from "../backup/service.js";
import { suggestedFolder } from "../backup/backup.js";
import { handle } from "./handle.js";

export function registerBackup(core: Core): void {
  handle(core, "bk:status", () => bk.backupStatus(core));
  handle(core, "bk:chooseFolder", async () => {
    const win = BrowserWindow.getFocusedWindow();
    const r = await dialog.showOpenDialog(win!, { title: "בחירת תיקיית גיבוי", properties: ["openDirectory", "createDirectory"], defaultPath: suggestedFolder() ?? undefined });
    if (!r.canceled && r.filePaths[0]) {
      bk.setFolder(core, r.filePaths[0]);
      await bk.backupNow(core, "גיבוי ראשון").catch(() => undefined);
    }
    return bk.backupStatus(core);
  });
  handle(core, "bk:useSuggested", async () => {
    const f = suggestedFolder();
    if (f) {
      bk.setFolder(core, f);
      await bk.backupNow(core, "גיבוי ראשון").catch(() => undefined);
    }
    return bk.backupStatus(core);
  });
  handle(core, "bk:now", () => bk.backupNow(core, "גיבוי ידני"));
  handle(core, "bk:revealRecovery", () => bk.revealRecovery(core));
  handle(core, "bk:confirmRecovery", () => bk.confirmRecovery(core));
  handle(core, "bk:chooseRestoreFile", async () => {
    const win = BrowserWindow.getFocusedWindow();
    const folder = core.settings.get<string | null>("backupFolder", null);
    const r = await dialog.showOpenDialog(win!, { title: "בחירת קובץ גיבוי", properties: ["openFile"], defaultPath: folder ?? suggestedFolder() ?? undefined, filters: [{ name: "גיבוי", extensions: ["ttfin"] }] });
    return r.canceled ? null : (r.filePaths[0] ?? null);
  });
  handle(core, "bk:restore", (file: string, code?: string) => bk.restore(core, String(file), code ? String(code) : undefined));
}
