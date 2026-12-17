import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { app, BrowserWindow, dialog, safeStorage, shell, type Tray } from "electron";
import { Core } from "./core.js";
import { ensureRecovery, dailyBackup } from "./backup/service.js";
import { audit } from "./db/audit.js";
import { registerBackup } from "./ipc/backup.js";
import { registerSecurity } from "./ipc/security.js";
import { registerSystem } from "./ipc/system.js";
import { missedToday } from "./schedule/task.js";
import { createTray } from "./schedule/tray.js";
import { schedule, syncNow, syncStatus } from "./sync/service.js";
import { Updater } from "./updates/updater.js";

/**
 * נקודת הכניסה: רק מחברת. הלוגיקה בקבצים לפי תחום (security, backup, sync, onboarding, updates).
 * שני מצבים: רגיל (חלון), ושקט (--sync מ-Task Scheduler ב-07:00): סנכרון וגיבוי בלי חלון, ואז יציאה.
 */
const require = createRequire(import.meta.url);
const QUIET = process.argv.includes("--sync");
const TITLE = "תוכנה טובה כספים";

let win: BrowserWindow | null = null;
let tray: Tray | null = null;
let core: Core;
let updater: Updater;
let quitting = false;

const res = (name: string) => (app.isPackaged ? path.join(process.resourcesPath, name) : path.join(import.meta.dirname, "../../build", name));

function createWindow(): void {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
    return;
  }
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 960,
    minHeight: 600,
    title: TITLE,
    backgroundColor: "#f6f8fc",
    icon: res("tray.png"),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(import.meta.dirname, "../preload/index.mjs"), contextIsolation: true, sandbox: false },
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  win.on("closed", () => (win = null));
  if (process.env.ELECTRON_RENDERER_URL) void win.loadURL(process.env.ELECTRON_RENDERER_URL);
  else void win.loadFile(path.join(import.meta.dirname, "../renderer/index.html"));
}

/** המסד לא נפתח: מסבירים, ובהסכמה מעבירים את הקובץ הצידה ומתחילים מסד ריק כדי לשחזר מגיבוי. שום דבר לא נמחק. */
async function openOrRecover(): Promise<boolean> {
  try {
    await core.open();
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (!/DB_DECRYPT_FAILED/.test(msg)) {
      dialog.showErrorBox(TITLE, "ההצפנה של Windows לא זמינה, ולכן הנתונים לא נפתחו.\nנכנסים ל-Windows עם המשתמש הרגיל ופותחים שוב.");
      return false;
    }
    if (QUIET) return false;
    const r = await dialog.showMessageBox({
      type: "warning",
      title: TITLE,
      message: "קובץ הנתונים לא נפתח",
      detail: "הקובץ פגום או הוצפן במפתח אחר. הוא יישמר בצד בלי שינוי, והמערכת תיפתח ריקה כדי שתשחזרי מהגיבוי (הגדרות > גיבוי).",
      buttons: ["לפתוח ולשחזר מגיבוי", "יציאה"],
      defaultId: 0,
      cancelId: 1,
    });
    if (r.response !== 0) return false;
    fs.renameSync(core.dbFile, path.join(core.opts.dataDir, `broken-${Date.now()}.ttfdb`));
    await core.open();
    core.settings.set("openOnBackup", true);
    return true;
  }
}

async function quietSync(): Promise<void> {
  tray = createTray(res("tray.png"), { open: createWindow, sync: () => void syncNow(core, "manual"), quit: () => app.quit() });
  tray.setToolTip(`${TITLE}: מסנכרן...`);
  await syncNow(core, "schedule").catch(() => undefined);
  if (!win) app.quit();
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // עותק שני: אם זה הסנכרון של 07:00, הסנכרון רץ בעותק הפתוח. אחרת רק מציגים את החלון.
  app.on("second-instance", (_e, argv) => {
    if (argv.includes("--sync")) void syncNow(core, "schedule").catch(() => undefined);
    else createWindow();
  });

  void app.whenReady().then(async () => {
    app.setAppUserModelId("com.tochnatova.finance");
    core = new Core({
      dataDir: app.getPath("userData"),
      wasmPath: require.resolve("sql.js/dist/sql-wasm.wasm").replace("app.asar", "app.asar.unpacked"),
      protector: {
        available: () => safeStorage.isEncryptionAvailable(),
        encrypt: (s) => safeStorage.encryptString(s),
        decrypt: (b) => safeStorage.decryptString(b),
      },
      onLock: () => win?.webContents.send("locked"),
    });
    if (!(await openOrRecover())) return app.quit();
    ensureRecovery(core);
    audit(core.db, "פתיחה", QUIET ? "מצב שקט (סנכרון)" : "חלון");

    updater = new Updater(
      () => core.vault.get("studio-token"),
      (s) => win?.webContents.send("update-status", s),
    );
    core.updateStatus = () => updater.get();
    registerSecurity(core, app.getVersion());
    registerBackup(core);
    registerSystem(core, updater, process.execPath);
    core.session.start();

    if (QUIET) return quietSync();

    createWindow();
    tray = createTray(res("tray.png"), { open: createWindow, sync: () => void syncNow(core, "manual"), quit: () => app.quit() });
    updater.start();
    if (app.isPackaged) await schedule(core, process.execPath);
    if (missedToday(syncStatus(core).lastAt)) void syncNow(core, "open").catch(() => undefined);
    void dailyBackup(core);
    setInterval(() => void dailyBackup(core), 3600_000);
  });

  app.on("window-all-closed", () => {
    if (!QUIET) app.quit();
  });

  app.on("before-quit", (e) => {
    if (quitting || !core?.db) return;
    quitting = true;
    try {
      core.db.close();
    } catch {
      /* המסד כבר נשמר בכל שינוי */
    }
    tray?.destroy();
    if (updater?.installOnQuit()) e.preventDefault();
  });
}
