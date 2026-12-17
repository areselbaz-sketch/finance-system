import path from "node:path";
import type { UpdateStatus } from "../shared/api.js";
import { newKey } from "./crypto/aes.js";
import { Vault, type Protector } from "./crypto/vault.js";
import { audit } from "./db/audit.js";
import { Db } from "./db/database.js";
import { Settings } from "./db/settings.js";
import { Session } from "./security/session.js";

/**
 * כל מה שהצד הראשי מחזיק: הכספת, המסד, ההגדרות והנעילה. השירותים (security, backup, sync, onboarding)
 * הם פונקציות בקבצים נפרדים שמקבלות את Core. index.ts רק מחבר.
 */
export interface CoreOptions {
  dataDir: string;
  protector: Protector;
  wasmPath?: string;
  onLock: () => void;
}

export const DATA_FILE = "data.ttfdb";

export class Core {
  vault: Vault;
  db!: Db;
  settings!: Settings;
  session: Session;
  /** שגיאת תזמון הסנכרון האחרונה (לא נשמרת: נבדקת שוב בכל פתיחה). */
  scheduleError: string | null = null;
  updateStatus: () => UpdateStatus = () => ({ version: "0.0.0", state: "off" });

  constructor(public opts: CoreOptions) {
    this.vault = new Vault(path.join(opts.dataDir, "keys"), opts.protector);
    this.session = new Session(() => this.settings?.get("lockMinutes", 10) ?? 10, () => {
      if (this.db) audit(this.db, "נעילה", "חוסר פעילות או לחיצה");
      opts.onLock();
    });
  }

  get dbFile(): string {
    return path.join(this.opts.dataDir, DATA_FILE);
  }

  dataKey(): Buffer {
    return this.vault.key("data-key", newKey);
  }

  async open(): Promise<void> {
    this.db = await Db.open(this.dbFile, this.dataKey(), this.opts.wasmPath);
    this.settings = new Settings(this.db);
  }

  /** אחרי שחזור: סוגר ופותח מחדש את המסד מהקובץ החדש. */
  async reopen(): Promise<void> {
    await this.open();
  }
}
