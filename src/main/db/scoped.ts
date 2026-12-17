import type { SqlValue } from "sql.js";
import type { Db, Row } from "./database.js";
import { SPACE_TABLES } from "./schema.js";

export type Space = "business" | "home";

/**
 * השכבה האחת שמסננת לפי מרחב. בשלב 7 בני הבית יקבלו רק scoped(db, "home").
 * השאילתה נכתבת עם {where} במקום התנאי, והשכבה מוסיפה "space = ?" לפני שאר התנאים.
 */
export function scoped(db: Db, space: Space) {
  const check = (table: string) => {
    if (!(SPACE_TABLES as readonly string[]).includes(table)) throw new Error(`not a space table: ${table}`);
  };
  return {
    space,
    select(table: string, where = "1=1", params: SqlValue[] = [], tail = ""): Row[] {
      check(table);
      return db.all(`SELECT * FROM ${table} WHERE space = ? AND (${where}) ${tail}`, [space, ...params]);
    },
    count(table: string, where = "1=1", params: SqlValue[] = []): number {
      check(table);
      return Number(db.one(`SELECT COUNT(*) AS n FROM ${table} WHERE space = ? AND (${where})`, [space, ...params])?.n ?? 0);
    },
    insert(table: string, row: Record<string, SqlValue>): void {
      check(table);
      const data = { ...row, space };
      const cols = Object.keys(data);
      db.run(`INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`, Object.values(data));
    },
  };
}
