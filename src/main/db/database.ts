import fs from "node:fs";
import initSqlJs, { type Database, type SqlValue } from "sql.js";
import { decrypt, encrypt, hasMagic } from "../crypto/aes.js";
import { AppError } from "../../shared/errors.js";
import { writeAtomic } from "../files.js";
import { MIGRATIONS } from "./schema.js";

/** סימן הקובץ של המסד המוצפן. */
export const DB_MAGIC = "TTFDB1";

export type Row = Record<string, SqlValue>;

/**
 * המסד המקומי: SQLite ב-WebAssembly (sql.js, בלי רכיבים מקומיים ל-Windows), שנשמר בקובץ מוצפן בלבד.
 * המסד חי בזיכרון, ובכל שמירה כל הקובץ מוצפן ונכתב מחדש. המפתח מהכספת (safeStorage).
 */
export class Db {
  private timer?: ReturnType<typeof setTimeout>;

  private constructor(private db: Database, private file: string, private key: Buffer) {}

  static async open(file: string, key: Buffer, wasmPath?: string): Promise<Db> {
    const SQL = await initSqlJs(wasmPath ? { locateFile: () => wasmPath } : undefined);
    let db: Database;
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file);
      if (!hasMagic(DB_MAGIC, raw)) throw new AppError("DB_DECRYPT_FAILED", "not encrypted");
      let plain: Buffer;
      try {
        plain = decrypt(DB_MAGIC, key, raw);
      } catch {
        throw new AppError("DB_DECRYPT_FAILED");
      }
      db = new SQL.Database(plain);
    } else {
      db = new SQL.Database();
    }
    db.run("PRAGMA foreign_keys = ON");
    const store = new Db(db, file, key);
    store.migrate();
    return store;
  }

  /** פותח מסד מתוך תוכן גולמי (לבדיקת גיבוי), בלי קובץ. */
  static async fromBytes(bytes: Uint8Array, wasmPath?: string): Promise<Database> {
    const SQL = await initSqlJs(wasmPath ? { locateFile: () => wasmPath } : undefined);
    return new SQL.Database(bytes);
  }

  private migrate() {
    this.db.run("CREATE TABLE IF NOT EXISTS schema_version (v INTEGER NOT NULL)");
    const cur = (this.one("SELECT v FROM schema_version")?.v as number | undefined) ?? 0;
    if (cur === 0) this.db.run("INSERT INTO schema_version (v) VALUES (0)");
    for (let i = cur; i < MIGRATIONS.length; i++) {
      this.db.run("BEGIN");
      try {
        this.db.run(MIGRATIONS[i]!);
        this.db.run("UPDATE schema_version SET v = ?", [i + 1]);
        this.db.run("COMMIT");
      } catch (err) {
        this.db.run("ROLLBACK");
        throw err;
      }
    }
    if (cur < MIGRATIONS.length || !fs.existsSync(this.file)) this.saveNow();
  }

  all(sql: string, params: SqlValue[] = []): Row[] {
    const st = this.db.prepare(sql);
    try {
      st.bind(params);
      const out: Row[] = [];
      while (st.step()) out.push(st.getAsObject());
      return out;
    } finally {
      st.free();
    }
  }

  one(sql: string, params: SqlValue[] = []): Row | undefined {
    return this.all(sql, params)[0];
  }

  run(sql: string, params: SqlValue[] = []): void {
    this.db.run(sql, params);
    this.scheduleSave();
  }

  /** התוכן הגולמי (לא מוצפן) של המסד, לגיבוי. */
  export(): Uint8Array {
    return this.db.export();
  }

  private scheduleSave() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.saveNow(), 300);
  }

  saveNow(): void {
    clearTimeout(this.timer);
    writeAtomic(this.file, encrypt(DB_MAGIC, this.key, this.db.export()));
  }

  close(): void {
    this.saveNow();
    this.db.close();
  }
}
