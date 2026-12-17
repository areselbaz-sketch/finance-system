import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Protector } from "../src/main/crypto/vault";

export const tmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), "ttfin-"));

/** כספת לבדיקות: "מצפינה" בהיפוך בתים, כדי לוודא שהקובץ לא נשמר כטקסט גלוי. */
export const fakeProtector = (available = true): Protector => ({
  available: () => available,
  encrypt: (s) => Buffer.from(Buffer.from(s, "utf8").reverse()),
  decrypt: (b) => Buffer.from(b).reverse().toString("utf8"),
});
