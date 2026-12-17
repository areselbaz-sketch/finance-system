import { restDayName } from "../../shared/restdays.js";
import { audit } from "../db/audit.js";
import type { Db } from "../db/database.js";

/**
 * מנוע הסנכרון. בשלב 1 אין עוד חיבורים: הריצה רק נרשמת, כדי שהתזמון, המגש והיומן ייבדקו כבר עכשיו.
 * החיבורים (src/main/connectors/<שם>/) נכנסים לרשימה בשלב 2 ו-3.
 * בשבת ובחג לא מסנכרנים.
 */
export interface Connector {
  id: string;
  run(): Promise<string>;
}

export async function runSync(db: Db, trigger: "schedule" | "open" | "manual", connectors: Connector[], now = new Date()): Promise<{ result: string; detail: string }> {
  const rest = restDayName(now);
  const started = now.toISOString();
  if (rest) {
    db.run("INSERT INTO sync_runs (started_at, finished_at, trigger, result, detail) VALUES (?, ?, ?, 'rest', ?)", [started, started, trigger, rest]);
    return { result: "rest", detail: rest };
  }
  const parts: string[] = [];
  let failed = false;
  for (const c of connectors) {
    try {
      parts.push(`${c.id}: ${await c.run()}`);
    } catch (err) {
      failed = true;
      parts.push(`${c.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  const result = failed ? "partial" : "ok";
  const detail = parts.join("; ") || "אין עדיין חיבורים";
  db.run("INSERT INTO sync_runs (started_at, finished_at, trigger, result, detail) VALUES (?, ?, ?, ?, ?)", [started, new Date().toISOString(), trigger, result, detail]);
  audit(db, "סנכרון", `${trigger}: ${result}`);
  return { result, detail };
}

export function lastSync(db: Db): { at: string; result: string } | null {
  const r = db.one("SELECT started_at, result FROM sync_runs WHERE result != 'rest' ORDER BY id DESC LIMIT 1");
  return r ? { at: String(r.started_at), result: String(r.result) } : null;
}
