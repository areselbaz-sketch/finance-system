/**
 * כל שגיאה במערכת: מה קרה ומה עושים במילים פשוטות, וכפתור שמוביל למקום הטיפול (כלל הסטודיו, 16.12.2026).
 * הצד הראשי זורק AppError עם קוד. המסך מציג את ההסבר מכאן. שגיאה חדשה שחוזרת מקבלת קוד כאן.
 */
import type { Route } from "./routes.js";

export type ErrorCode =
  | "KEY_UNAVAILABLE"
  | "DB_DECRYPT_FAILED"
  | "HELLO_UNAVAILABLE"
  | "HELLO_CANCELED"
  | "PIN_WRONG"
  | "PIN_LOCKED_OUT"
  | "PIN_WEAK"
  | "BACKUP_NO_FOLDER"
  | "BACKUP_FOLDER_MISSING"
  | "BACKUP_VERIFY_FAILED"
  | "RESTORE_BAD_CODE"
  | "RESTORE_BAD_FILE"
  | "SCHEDULE_FAILED"
  | "UPDATE_NOT_CONNECTED"
  | "UPDATE_FAILED"
  | "FILE_BUSY"
  | "FILE_DENIED"
  | "UNKNOWN";

export interface ErrorHelp {
  title: string;
  why: string;
  todo: string;
  action?: { label: string; go: Route };
}

const SECURITY: Route = { tab: "settings", sub: "security" };
const BACKUP: Route = { tab: "settings", sub: "backup" };
const CONNECT: Route = { tab: "settings", sub: "connections" };
const VERSION: Route = { tab: "settings", sub: "version" };

export const ERROR_HELP: Record<ErrorCode, ErrorHelp> = {
  KEY_UNAVAILABLE: {
    title: "ההצפנה של Windows לא זמינה",
    why: "המערכת שומרת את מפתח ההצפנה בכספת של Windows, והכספת לא נפתחה.",
    todo: "נכנסים ל-Windows עם המשתמש הרגיל שלך ופותחים שוב. אם זה חוזר, משחזרים מגיבוי עם קוד השחזור.",
    action: { label: "לגיבוי ושחזור", go: BACKUP },
  },
  DB_DECRYPT_FAILED: {
    title: "קובץ הנתונים לא נפתח",
    why: "הקובץ פגום או הוצפן במפתח אחר (למשל הועתק ממחשב אחר).",
    todo: "משחזרים מהגיבוי האחרון. שום דבר לא נמחק.",
    action: { label: "לשחזור מגיבוי", go: BACKUP },
  },
  HELLO_UNAVAILABLE: {
    title: "Windows Hello לא זמין במחשב",
    why: "לא הוגדרו במחשב טביעת אצבע, זיהוי פנים או קוד PIN של Windows.",
    todo: "נכנסים עם קוד הכניסה של המערכת. אפשר להגדיר Windows Hello בהגדרות של Windows ולהפעיל כאן שוב.",
    action: { label: "להגדרות האבטחה", go: SECURITY },
  },
  HELLO_CANCELED: {
    title: "הכניסה בוטלה",
    why: "חלון Windows Hello נסגר לפני האימות.",
    todo: "לוחצים שוב על \"כניסה\", או נכנסים עם קוד הכניסה.",
  },
  PIN_WRONG: { title: "הקוד לא נכון", why: "הקוד שהוקלד לא תואם לקוד שהגדרת.", todo: "מקלידים שוב. אחרי 5 ניסיונות יש המתנה קצרה." },
  PIN_LOCKED_OUT: {
    title: "יותר מדי ניסיונות",
    why: "הוקלד קוד לא נכון כמה פעמים ברצף, ולכן הכניסה נעצרה לזמן קצר.",
    todo: "מחכים דקה ומנסים שוב, או נכנסים ב-Windows Hello.",
  },
  PIN_WEAK: { title: "הקוד קצר מדי", why: "קוד כניסה צריך לפחות 6 ספרות, ולא ספרות זהות או רצף.", todo: "בוחרים קוד אחר ושומרים." },
  BACKUP_NO_FOLDER: {
    title: "עוד לא נבחרה תיקיית גיבוי",
    why: "הגיבוי היומי נשמר בתיקייה ב-OneDrive שבוחרים פעם אחת.",
    todo: "בוחרים תיקייה, והגיבוי הראשון נוצר מיד.",
    action: { label: "לבחירת תיקייה", go: BACKUP },
  },
  BACKUP_FOLDER_MISSING: {
    title: "תיקיית הגיבוי לא נמצאה",
    why: "התיקייה נמחקה, הועברה, או ש-OneDrive לא מחובר כרגע.",
    todo: "בודקים ש-OneDrive פועל, או בוחרים תיקייה אחרת.",
    action: { label: "להגדרות הגיבוי", go: BACKUP },
  },
  BACKUP_VERIFY_FAILED: {
    title: "הגיבוי נשמר אבל לא נפתח בבדיקה",
    why: "אחרי כל גיבוי המערכת פותחת אותו לבדיקה, והפעם הבדיקה נכשלה. ייתכן ש-OneDrive נעל את הקובץ באמצע.",
    todo: "לוחצים \"גיבוי עכשיו\" שוב. הגיבויים הקודמים נשארים.",
    action: { label: "להגדרות הגיבוי", go: BACKUP },
  },
  RESTORE_BAD_CODE: { title: "קוד השחזור לא מתאים לקובץ", why: "הגיבוי הוצפן בקוד שחזור אחר.", todo: "בודקים את הקוד ששמרת במנהל הסיסמאות ומקלידים שוב." },
  RESTORE_BAD_FILE: { title: "זה לא קובץ גיבוי של המערכת", why: "הקובץ שנבחר לא נוצר בגיבוי של תוכנה טובה כספים.", todo: "בוחרים קובץ שמסתיים ב-.ttfin מתיקיית הגיבוי." },
  SCHEDULE_FAILED: {
    title: "הסנכרון של 07:00 לא נקבע",
    why: "Windows לא אישר ליצור משימה מתוזמנת.",
    todo: "לוחצים \"לקבוע שוב\". אם זה חוזר, הסנכרון ירוץ בכל פתיחה של המערכת.",
    action: { label: "להגדרות הסנכרון", go: { tab: "settings", sub: "connections" } },
  },
  UPDATE_NOT_CONNECTED: {
    title: "העדכונים עוד לא מחוברים",
    why: "העדכונים מגיעים דרך השרת של הסטודיו, וצריך להזין פעם אחת את סיסמת החיבור.",
    todo: "מזינים את סיסמת החיבור לסטודיו בכרטיס \"הסטודיו\".",
    action: { label: "לחיבורים", go: CONNECT },
  },
  UPDATE_FAILED: {
    title: "בדיקת העדכון נכשלה",
    why: "אין אינטרנט כרגע, או שהשרת לא ענה.",
    todo: "המערכת תבדוק שוב בפתיחה הבאה. אפשר ללחוץ \"בדיקה עכשיו\".",
    action: { label: "לגרסה ועדכונים", go: VERSION },
  },
  FILE_BUSY: { title: "קובץ תפוס", why: "תוכנה אחרת (לרוב OneDrive) משתמשת בקובץ כרגע.", todo: "מחכים כמה שניות ומנסים שוב." },
  FILE_DENIED: { title: "אין גישה לתיקייה", why: "Windows לא נותן לכתוב בתיקייה שנבחרה.", todo: "בוחרים תיקייה אחרת, למשל בתוך OneDrive שלך.", action: { label: "להגדרות הגיבוי", go: BACKUP } },
  UNKNOWN: { title: "משהו השתבש", why: "קרתה תקלה לא צפויה.", todo: "מנסים שוב. אם זה חוזר, הקוד שלמטה עוזר לצוות לבדוק." },
};

/** שגיאה עם קוד, כדי שהמסך ידע מה להסביר. הטקסט הגולמי נשמר רק לפרטים למפתח. */
export class AppError extends Error {
  constructor(public code: ErrorCode, detail?: string) {
    super(detail ? `${code}: ${detail}` : code);
  }
}

/** מזהה קוד מתוך הודעת שגיאה שעברה בין התהליכים (Electron מעביר רק את הטקסט). */
export function errorCodeOf(message: string): ErrorCode {
  const m = /\b([A-Z_]{4,})\b/.exec(message);
  if (m && m[1] && m[1] in ERROR_HELP) return m[1] as ErrorCode;
  if (/EBUSY/.test(message)) return "FILE_BUSY";
  if (/EPERM|EACCES/.test(message)) return "FILE_DENIED";
  return "UNKNOWN";
}
