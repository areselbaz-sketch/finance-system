import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newKey } from "../src/main/crypto/aes";
import { audit, auditRows } from "../src/main/db/audit";
import { Db, DB_MAGIC } from "../src/main/db/database";
import { scoped } from "../src/main/db/scoped";
import { Settings } from "../src/main/db/settings";
import { tmpDir } from "./helpers";

describe("encrypted database", () => {
  it("is never written as plain SQLite and reopens with the same key only", async () => {
    const file = path.join(tmpDir(), "data.ttfdb");
    const key = newKey();
    const db = await Db.open(file, key);
    new Settings(db).set("hello", "עולם");
    db.close();
    const raw = fs.readFileSync(file);
    expect(raw.subarray(0, 6).toString()).toBe(DB_MAGIC);
    expect(raw.includes(Buffer.from("SQLite format"))).toBe(false);
    expect(raw.includes(Buffer.from("עולם"))).toBe(false);
    const again = await Db.open(file, key);
    expect(new Settings(again).get("hello", "")).toBe("עולם");
    await expect(Db.open(file, newKey())).rejects.toThrow(/DB_DECRYPT_FAILED/);
  });

  it("refuses a plain (unencrypted) file", async () => {
    const file = path.join(tmpDir(), "data.ttfdb");
    fs.writeFileSync(file, "SQLite format 3\0");
    await expect(Db.open(file, newKey())).rejects.toThrow(/DB_DECRYPT_FAILED/);
  });
});

describe("audit log", () => {
  it("is append-only", async () => {
    const db = await Db.open(path.join(tmpDir(), "d.ttfdb"), newKey());
    audit(db, "כניסה", "קוד");
    expect(auditRows(db, 10)[0]?.action).toBe("כניסה");
    expect(() => db.run("UPDATE audit_log SET action = 'x'")).toThrow(/append-only/);
    expect(() => db.run("DELETE FROM audit_log")).toThrow(/append-only/);
  });
});

describe("scoped", () => {
  it("filters every query by space and only for space tables", async () => {
    const db = await Db.open(path.join(tmpDir(), "d.ttfdb"), newKey());
    const biz = scoped(db, "business");
    const home = scoped(db, "home");
    biz.insert("alerts", { kind: "x", text: "עסק", created_at: "2026-12-17" });
    home.insert("alerts", { kind: "x", text: "בית", created_at: "2026-12-17" });
    expect(biz.select("alerts").map((r) => r.text)).toEqual(["עסק"]);
    expect(home.count("alerts")).toBe(1);
    // ניסיון לעקוף את המרחב דרך התנאי לא מחזיר שורות של המרחב השני
    expect(home.select("alerts", "1=1 OR 1=1").map((r) => r.text)).toEqual(["בית"]);
    expect(() => biz.select("settings")).toThrow();
  });

  it("keeps money with its currency", async () => {
    const db = await Db.open(path.join(tmpDir(), "d.ttfdb"), newKey());
    const biz = scoped(db, "business");
    biz.insert("accounts", { id: "a1", institution: "poalim", last4: "1234", kind: "bank", source: "morning", created_at: "x" });
    expect(() => biz.insert("accounts", { id: "a2", institution: "x", last4: "123456", kind: "bank", source: "file", created_at: "x" })).toThrow();
    biz.insert("transactions", { id: "t1", account_id: "a1", date: "2026-12-17", amount_minor: 1000, currency: "USD", description: "d", source: "morning", external_id: "e1", created_at: "x" });
    expect(() => biz.insert("transactions", { id: "t2", account_id: "a1", date: "2026-12-17", amount_minor: 1000, currency: "USD", description: "d", source: "morning", external_id: "e1", created_at: "x" })).toThrow();
  });
});
