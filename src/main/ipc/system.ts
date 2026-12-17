import type { Core } from "../core.js";
import { attentionList } from "../attention.js";
import { backupStatus } from "../backup/service.js";
import { mark, steps } from "../onboarding/service.js";
import { schedule, syncNow, syncStatus } from "../sync/service.js";
import { audit } from "../db/audit.js";
import type { Updater } from "../updates/updater.js";
import { handle } from "./handle.js";

/** הפעלה ראשונה, סנכרון, עדכונים, חיבורים ו"צריך אותך עכשיו". */
export function registerSystem(core: Core, updater: Updater, exe: string): void {
  handle(core, "setup:steps", () => steps(core));
  handle(core, "setup:done", (id: string) => mark(core, String(id), "done"));
  handle(core, "setup:later", (id: string) => mark(core, String(id), "later"));
  handle(core, "setup:dismissed", () => core.settings.get("setupDismissed", false));
  handle(core, "setup:dismiss", (on: boolean) => core.settings.set("setupDismissed", Boolean(on)));

  handle(core, "sync:status", () => syncStatus(core));
  handle(core, "sync:run", () => syncNow(core, "manual"));
  handle(core, "sync:schedule", () => schedule(core, exe));

  handle(core, "upd:status", () => updater.get());
  handle(core, "upd:check", () => updater.check());
  handle(core, "upd:install", () => updater.installNow());

  handle(core, "con:status", () => ({ studioToken: core.vault.has("studio-token") }));
  handle(core, "con:setStudioToken", (t: string) => {
    const v = String(t).trim();
    if (v.length < 16) throw new Error("UNKNOWN: token too short");
    core.vault.set("studio-token", v);
    audit(core.db, "חיבור", "סיסמת החיבור לסטודיו נשמרה");
    void updater.check();
  });
  handle(core, "con:clearStudioToken", () => {
    core.vault.remove("studio-token");
    audit(core.db, "חיבור", "החיבור לסטודיו נותק");
  });

  handle(core, "attention", () => attentionList(backupStatus(core), syncStatus(core), steps(core)));
}
