import type { Db } from "./database.js";

/** הגדרות קטנות (מפתח וערך JSON). סודות לא נשמרים כאן, רק בכספת. */
export class Settings {
  constructor(private db: Db) {}

  get<T>(key: string, fallback: T): T {
    const row = this.db.one("SELECT value FROM settings WHERE key = ?", [key]);
    if (!row) return fallback;
    try {
      return JSON.parse(String(row.value)) as T;
    } catch {
      return fallback;
    }
  }

  set(key: string, value: unknown): void {
    this.db.run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [key, JSON.stringify(value)]);
  }
}
