import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { backupDue, backupName, listBackups, makeBackup, openBackup, suggestedFolder } from "../src/main/backup/backup";
import { backupKeyFromCode, newRecoveryCode, normalizeCode } from "../src/main/backup/recovery";
import { newKey } from "../src/main/crypto/aes";
import { audit } from "../src/main/db/audit";
import { Db } from "../src/main/db/database";
import { tmpDir } from "./helpers";

async function sampleDb() {
  const db = await Db.open(path.join(tmpDir(), "d.ttfdb"), newKey());
  audit(db, "בדיקה");
  return db;
}

describe("recovery code", () => {
  it("is 32 readable characters and tolerant to typing", () => {
    const code = newRecoveryCode();
    expect(code).toMatch(/^([0-9A-Z]{4}-){7}[0-9A-Z]{4}$/);
    expect(code).not.toMatch(/[ILOU]/);
    expect(backupKeyFromCode(code.toLowerCase().replace(/-/g, " ")).equals(backupKeyFromCode(code))).toBe(true);
    expect(normalizeCode("ab-lo")).toBe("AB10");
    expect(newRecoveryCode()).not.toBe(code);
  });
});

describe("backup", () => {
  it("writes an encrypted backup, verifies it, and opens it only with the right code", async () => {
    const folder = tmpDir();
    const code = newRecoveryCode();
    const db = await sampleDb();
    const f = await makeBackup(folder, backupKeyFromCode(code), db.export(), new Date(2026, 11, 17, 7, 0));
    expect(f.name).toBe("finance-2026-12-17-0700.ttfin");
    const raw = fs.readFileSync(path.join(folder, f.name));
    expect(raw.includes(Buffer.from("SQLite format"))).toBe(false);
    const plain = await openBackup(path.join(folder, f.name), backupKeyFromCode(code));
    expect(plain.length).toBeGreaterThan(0);
    await expect(openBackup(path.join(folder, f.name), backupKeyFromCode(newRecoveryCode()))).rejects.toThrow(/RESTORE_BAD_CODE/);
  });

  it("rejects a file that is not a backup", async () => {
    const f = path.join(tmpDir(), "x.ttfin");
    fs.writeFileSync(f, "hello");
    await expect(openBackup(f, newKey())).rejects.toThrow(/RESTORE_BAD_FILE/);
  });

  it("keeps the 30 newest backups", async () => {
    const folder = tmpDir();
    const key = newKey();
    const db = await sampleDb();
    for (let i = 0; i < 33; i++) await makeBackup(folder, key, db.export(), new Date(2026, 0, 1 + i, 7, 0));
    const list = listBackups(folder);
    expect(list).toHaveLength(30);
    expect(list[0]?.name).toBe(backupName(new Date(2026, 0, 33, 7, 0)));
  });

  it("explains a missing folder", async () => {
    const db = await sampleDb();
    await expect(makeBackup(path.join(tmpDir(), "nope"), newKey(), db.export())).rejects.toThrow(/BACKUP_FOLDER_MISSING/);
  });

  it("is due once a day", () => {
    const now = Date.parse("2026-12-17T07:00:00Z");
    expect(backupDue(null, now)).toBe(true);
    expect(backupDue("2026-12-17T01:00:00Z", now)).toBe(false);
    expect(backupDue("2026-12-16T07:00:00Z", now)).toBe(true);
  });

  it("suggests a folder inside OneDrive", () => {
    expect(suggestedFolder({ OneDrive: "C:\\Users\\x\\OneDrive" })).toContain("גיבוי תוכנה טובה כספים");
    expect(suggestedFolder({})).toBeNull();
  });
});
