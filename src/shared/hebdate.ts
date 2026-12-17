/**
 * תאריך עברי ולועזי יחד (כלל הסטודיו): העברי מודגש כברירת מחדל, ולחיצה מחליפה.
 * החישוב דרך לוח השנה העברי של Intl, והספרות העבריות (גימטריה) כאן.
 */

const ONES = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"];
const TENS = ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"];
const HUNDREDS = ["", "ק", "ר", "ש", "ת", "תק", "תר", "תש", "תת", "תתק"];

/** מספר בין 1 ל-999 באותיות, עם גרש או גרשיים. 15 ו-16 נכתבים ט"ו וט"ז. */
export function hebrewNumeral(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999) return String(n);
  const h = Math.floor(n / 100);
  const rest = n % 100;
  let letters = HUNDREDS[h] ?? "";
  if (rest === 15) letters += "טו";
  else if (rest === 16) letters += "טז";
  else letters += (TENS[Math.floor(rest / 10)] ?? "") + (ONES[rest % 10] ?? "");
  return letters.length === 1 ? `${letters}׳` : `${letters.slice(0, -1)}״${letters.slice(-1)}`;
}

interface HebParts {
  day: number;
  month: string;
  /** שם החודש באנגלית, לזיהוי חגים. */
  monthKey: string;
  year: number;
}

export function hebrewParts(d: Date): HebParts {
  const he = new Intl.DateTimeFormat("he-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jerusalem" }).formatToParts(d);
  const en = new Intl.DateTimeFormat("en-u-ca-hebrew", { month: "long", timeZone: "Asia/Jerusalem" }).format(d);
  const get = (t: string) => he.find((p) => p.type === t)?.value ?? "";
  return { day: Number(get("day")), month: get("month"), monthKey: en, year: Number(get("year")) };
}

/** "כ״ו בכסלו תשפ״ז". */
export function hebrewDate(d: Date): string {
  const p = hebrewParts(d);
  return `${hebrewNumeral(p.day)} ב${p.month} ${hebrewNumeral(p.year % 1000)}`;
}

/** "17.12.2026". */
export function gregorianDate(d: Date): string {
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Asia/Jerusalem" }).format(d);
}
