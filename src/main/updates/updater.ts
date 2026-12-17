import { app } from "electron";
import electronUpdater from "electron-updater";
import type { UpdateStatus } from "../../shared/api.js";

const { autoUpdater } = electronUpdater;

/** השרת של הסטודיו. המאגר פרטי, ולכן הגרסאות עוברות דרכו עם סיסמת החיבור (כמו בסטודיו). */
export const STUDIO_URL = "https://gss-forms.gss-d97fd47d.workers.dev";
const CHECK_EVERY_MS = 4 * 3600_000;

/**
 * עדכון אוטומטי: בדיקה בכל פתיחה וכל 4 שעות. גרסה שירדה מותקנת בשקט בסגירה,
 * וכשהמערכת פתוחה מופיעה שורה קטנה למעלה עם "עדכון עכשיו".
 */
export class Updater {
  private status: UpdateStatus = { version: app.getVersion(), state: app.isPackaged ? "idle" : "off" };
  private ready = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor(
    private token: () => string | null,
    private emit: (s: UpdateStatus) => void,
  ) {
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = false;
    autoUpdater.disableDifferentialDownload = true;
    autoUpdater.on("checking-for-update", () => this.set({ state: "checking", error: undefined }));
    autoUpdater.on("update-not-available", () => this.set({ state: "idle", checkedAt: new Date().toISOString() }));
    autoUpdater.on("update-available", (i) => this.set({ state: "downloading", newVersion: i.version, percent: 0 }));
    autoUpdater.on("download-progress", (p) => this.set({ state: "downloading", percent: Math.round(p.percent) }));
    autoUpdater.on("update-downloaded", (i) => {
      this.ready = true;
      this.set({ state: "ready", newVersion: i.version, percent: 100, checkedAt: new Date().toISOString() });
    });
    autoUpdater.on("error", (e) => this.set({ state: "error", error: e instanceof Error ? e.message : String(e) }));
  }

  private set(patch: Partial<UpdateStatus>) {
    this.status = { ...this.status, ...patch };
    this.emit(this.status);
  }

  get(): UpdateStatus {
    if (app.isPackaged && !this.token() && this.status.state === "idle") return { ...this.status, state: "not-connected" };
    return this.status;
  }

  start(): void {
    void this.check();
    this.timer = setInterval(() => void this.check(), CHECK_EVERY_MS);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  async check(): Promise<UpdateStatus> {
    if (!app.isPackaged) return this.status;
    const token = this.token();
    if (!token) return this.get();
    autoUpdater.setFeedURL({ provider: "generic", url: `${STUDIO_URL}/api/updates/finance` });
    autoUpdater.requestHeaders = { authorization: `Bearer ${token}` };
    try {
      await autoUpdater.checkForUpdates();
    } catch (e) {
      this.set({ state: "error", error: e instanceof Error ? e.message : String(e) });
    }
    return this.status;
  }

  /** "עדכון עכשיו": סגירה, התקנה ופתיחה מחדש. */
  installNow(): void {
    if (this.ready) autoUpdater.quitAndInstall(false, true);
  }

  /** בסגירה: התקנה שקטה, בלי חלון ובלי פתיחה מחדש. */
  installOnQuit(): boolean {
    if (!this.ready) return false;
    autoUpdater.quitAndInstall(true, false);
    return true;
  }
}
