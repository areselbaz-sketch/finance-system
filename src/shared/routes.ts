/** לשוניות ראשיות ולשוניות משנה (עד שתי רמות). המקור האחד לניווט, לכפתורי "לטיפול" ולבדיקות המסכים. */
export type TabId = "home" | "transactions" | "documents" | "reports" | "settings";

export interface Route {
  tab: TabId;
  sub?: string;
}

export interface SubTab {
  id: string;
  label: string;
  tip: string;
}

export interface TabDef {
  id: TabId;
  label: string;
  icon: string;
  tip: string;
  subs: SubTab[];
}

export const TABS: TabDef[] = [
  { id: "home", label: "ראשי", icon: "home", tip: "מה צריך אותך עכשיו ותמונת מצב", subs: [] },
  {
    id: "transactions",
    label: "תנועות",
    icon: "list",
    tip: "תנועות מהבנקים ומהכרטיסים",
    subs: [
      { id: "assign", label: "לשיוך", tip: "תנועות שעוד לא שויכו לעסק או למשק הבית" },
      { id: "all", label: "הכל", tip: "כל התנועות" },
      { id: "business", label: "עסק", tip: "רק תנועות של העסק" },
      { id: "home", label: "משק בית", tip: "רק תנועות של משק הבית" },
    ],
  },
  {
    id: "documents",
    label: "מסמכים",
    icon: "file",
    tip: "חשבוניות וקבלות",
    subs: [
      { id: "mail", label: "מהמיילים", tip: "חשבוניות וקבלות שנמצאו במייל ומחכות לאישור" },
      { id: "missing", label: "חסרה קבלה", tip: "הוצאות עסק בלי מסמך אחרי 14 יום" },
      { id: "expenses", label: "הוצאות במורנינג", tip: "הוצאות שנרשמו במורנינג" },
      { id: "income", label: "הכנסות", tip: "חשבוניות וקבלות ללקוחות ממורנינג" },
    ],
  },
  {
    id: "reports",
    label: "דוחות",
    icon: "chart",
    tip: "דוחות ותחזית",
    subs: [
      { id: "snapshot", label: "תמונת מצב", tip: "מה נכנס ומה יצא החודש" },
      { id: "accountant", label: "חודשי לרו\"ח", tip: "חבילה חודשית לרואה החשבון" },
      { id: "profit", label: "רווחיות", tip: "רווחיות לפי לקוח ושירות" },
      { id: "forecast", label: "תחזית תזרים", tip: "מה צפוי להיכנס ולצאת" },
    ],
  },
  { id: "settings", label: "הגדרות", icon: "gear", tip: "חיבורים, אבטחה, גיבוי והפעלה ראשונה", subs: [] },
];

export const SETTINGS_SECTIONS: { id: string; label: string; icon: string; line: string; group: string }[] = [
  { id: "connections", label: "חיבורים", icon: "plug", line: "מורנינג, בנקים, מייל, הסטודיו והאתר", group: "נתונים" },
  { id: "categories", label: "קטגוריות וכללים", icon: "tag", line: "קטגוריות עסק ומשק בית, ושיוך אוטומטי", group: "נתונים" },
  { id: "alerts", label: "התראות", icon: "bell", line: "מה מופיע בראשי ומתי נשלח מייל בוקר", group: "נתונים" },
  { id: "security", label: "אבטחה", icon: "lock", line: "כניסה, נעילה אוטומטית ויומן פעולות", group: "הגנה" },
  { id: "backup", label: "גיבוי", icon: "shield", line: "גיבוי יומי מוצפן, קוד שחזור ושחזור", group: "הגנה" },
  { id: "setup", label: "הפעלה ראשונה", icon: "flag", line: "השלבים שנשארו להגדיר", group: "מערכת" },
  { id: "version", label: "גרסה ועדכונים", icon: "refresh", line: "הגרסה שלך ובדיקת עדכון", group: "מערכת" },
];

export function routeKey(r: Route): string {
  return r.sub ? `${r.tab}/${r.sub}` : r.tab;
}
