import fs from "node:fs";
import path from "node:path";
import { AppError } from "../../shared/errors.js";
import { writeAtomic } from "../files.js";

/**
 * הכספת: סודות ומפתחות נשמרים רק מוצפנים ב-safeStorage של Electron (DPAPI של המשתמש ב-Windows).
 * כל סוד בקובץ משלו בתיקיית keys. אף סוד לא נכתב בקוד, במסד, בגיבוי או ביומן.
 */
export interface Protector {
  available(): boolean;
  encrypt(plain: string): Buffer;
  decrypt(data: Buffer): string;
}

export class Vault {
  constructor(private dir: string, private protector: Protector) {}

  private file(name: string) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error("bad secret name");
    return path.join(this.dir, `${name}.bin`);
  }

  has(name: string): boolean {
    return fs.existsSync(this.file(name));
  }

  get(name: string): string | null {
    const f = this.file(name);
    if (!fs.existsSync(f)) return null;
    if (!this.protector.available()) throw new AppError("KEY_UNAVAILABLE");
    try {
      return this.protector.decrypt(fs.readFileSync(f));
    } catch {
      throw new AppError("KEY_UNAVAILABLE", name);
    }
  }

  set(name: string, value: string): void {
    if (!this.protector.available()) throw new AppError("KEY_UNAVAILABLE");
    fs.mkdirSync(this.dir, { recursive: true });
    writeAtomic(this.file(name), this.protector.encrypt(value));
  }

  remove(name: string): void {
    fs.rmSync(this.file(name), { force: true });
  }

  /** מפתח של 32 בתים: נוצר בפעם הראשונה ונשמר בכספת. */
  key(name: string, create: () => Buffer): Buffer {
    const v = this.get(name);
    if (v) return Buffer.from(v, "base64");
    const k = create();
    this.set(name, k.toString("base64"));
    return k;
  }
}
