import path from "node:path";
import { describe, expect, it } from "vitest";
import { attentionList } from "../src/main/attention";
import { setupSteps } from "../src/main/onboarding/steps";
import { runSync, lastSync } from "../src/main/sync/run";
import { newKey } from "../src/main/crypto/aes";
import { Db } from "../src/main/db/database";
import { ERROR_HELP, errorCodeOf } from "../src/shared/errors";
import { SETTINGS_SECTIONS, TABS } from "../src/shared/routes";
import { tmpDir } from "./helpers";

const facts = { hasPin: false, backupFolder: false, recoverySaved: false, studioToken: false, marks: {} };
const backup = { folder: null, suggested: null, lastAt: null, lastOk: null, lastError: null, files: [], recoveryPending: true };
const sync = { lastAt: null, lastResult: null, scheduled: true, scheduleError: null, restToday: null };

describe("first run steps", () => {
  it("follows the real state and marks", () => {
    const s = setupSteps({ ...facts, hasPin: true, marks: { backup: "later" } });
    expect(s.find((x) => x.id === "pin")?.status).toBe("done");
    expect(s.find((x) => x.id === "backup")?.status).toBe("later");
    expect(s.filter((x) => x.soon).map((x) => x.id)).toEqual(["morning", "site", "mail", "banks", "categories"]);
  });
});

describe("attention", () => {
  it("lists red problems first and hides zero rows", () => {
    const rows = attentionList({ ...backup, folder: "x", lastOk: false }, { ...sync, scheduleError: "SCHEDULE_FAILED" }, setupSteps(facts));
    expect(rows.map((r) => r.tone)).toEqual(["red", "red", "todo"]);
    const none = attentionList(backup, sync, setupSteps({ ...facts, hasPin: true, backupFolder: true, recoverySaved: true, studioToken: true }));
    expect(none).toEqual([]);
  });
});

describe("sync", () => {
  it("does not run on Shabbat and records runs", async () => {
    const db = await Db.open(path.join(tmpDir(), "d.ttfdb"), newKey());
    expect((await runSync(db, "schedule", [], new Date("2026-12-19T07:00:00+02:00"))).result).toBe("rest");
    expect(lastSync(db)).toBeNull();
    const r = await runSync(db, "manual", [{ id: "x", run: async () => "3" }, { id: "y", run: async () => { throw new Error("boom"); } }], new Date("2026-12-17T07:00:00+02:00"));
    expect(r.result).toBe("partial");
    expect(lastSync(db)?.result).toBe("partial");
  });
});

describe("errors and navigation", () => {
  it("explains codes from IPC messages, and every action leads to a real screen", () => {
    expect(errorCodeOf("Error invoking remote method 'bk:now': Error: BACKUP_NO_FOLDER")).toBe("BACKUP_NO_FOLDER");
    expect(errorCodeOf("EBUSY: resource busy")).toBe("FILE_BUSY");
    expect(errorCodeOf("whatever")).toBe("UNKNOWN");
    const subs = new Set(SETTINGS_SECTIONS.map((s) => s.id));
    for (const h of Object.values(ERROR_HELP)) {
      if (!h.action) continue;
      expect(TABS.some((t) => t.id === h.action!.go.tab)).toBe(true);
      if (h.action.go.tab === "settings") expect(subs.has(h.action.go.sub!)).toBe(true);
    }
  });
});
