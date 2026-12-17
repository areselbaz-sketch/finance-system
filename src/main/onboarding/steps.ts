import type { SetupStep, StepStatus } from "../../shared/api.js";

/**
 * שלבי ההפעלה הראשונה, לפי הסדר. כל שלב יודע אם הוא כבר בוצע לפי המצב האמיתי,
 * ואפשר לסמן "אחר כך". שלב שנבנה בשלב הבא מסומן soon ומחכה לו.
 */
export interface SetupFacts {
  hasPin: boolean;
  backupFolder: boolean;
  recoverySaved: boolean;
  studioToken: boolean;
  marks: Record<string, StepStatus>;
}

const SEC = { tab: "settings", sub: "security" } as const;
const BAK = { tab: "settings", sub: "backup" } as const;
const CON = { tab: "settings", sub: "connections" } as const;

export function setupSteps(f: SetupFacts): SetupStep[] {
  const step = (id: string, label: string, line: string, done: boolean, go: SetupStep["go"], soon = false): SetupStep => ({
    id,
    label,
    line,
    go,
    soon,
    status: done ? "done" : (f.marks[id] ?? "todo"),
  });
  return [
    step("pin", "קוד כניסה", "קוד של 6 ספרות לכניסה כש-Windows Hello לא זמין", f.hasPin, SEC),
    step("backup", "תיקיית גיבוי", "גיבוי יומי מוצפן לתיקייה ב-OneDrive", f.backupFolder, BAK),
    step("recovery", "קוד שחזור", "לשמור במנהל הסיסמאות, לשחזור גם במחשב חדש", f.recoverySaved, BAK),
    step("studio", "חיבור לסטודיו", "סיסמת חיבור אחת: עדכונים, ובהמשך לקוחות ומחירון", f.studioToken, CON),
    step("morning", "מורנינג", "מסמכים, הוצאות ותנועות הפועלים", false, CON, true),
    step("site", "האתר", "תשלומים ופרויקטים", false, CON, true),
    step("mail", "מייל", "חשבוניות וקבלות מהמייל", false, CON, true),
    step("banks", "בנקים וכרטיסים", "מסד וכרטיסי אשראי", false, CON, true),
    step("categories", "אישור קטגוריות", "קטגוריות עסק ומשק בית", false, { tab: "settings", sub: "categories" }, true),
  ];
}
