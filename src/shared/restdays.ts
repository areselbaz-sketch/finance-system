import { hebrewParts } from "./hebdate.js";

/**
 * שבת וחג בישראל: המערכת לא מסנכרנת ולא שולחת מייל בימים האלה.
 * הסנכרון היומי רץ ב-07:00, ולכן מספיק לבדוק את היום עצמו (לא כניסת שבת בערב).
 */
const HOLIDAYS: Record<string, number[]> = {
  Tishri: [1, 2, 10, 15, 22],
  Nisan: [15, 21],
  Sivan: [6],
};

export function restDayName(d: Date): string | null {
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Jerusalem" }).format(d);
  if (weekday === "Sat") return "שבת";
  const p = hebrewParts(d);
  if (HOLIDAYS[p.monthKey]?.includes(p.day)) return "חג";
  return null;
}

export const isRestDay = (d: Date) => restDayName(d) !== null;
