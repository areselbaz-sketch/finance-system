import { SETTINGS_SECTIONS, TABS, type Route } from "../../src/shared/routes";

/** כל המסכים: כל לשונית ולשונית משנה, אריחי ההגדרות וכל סעיף. */
export const ROUTES: Route[] = [
  ...TABS.flatMap((t) => (t.subs.length ? t.subs.map((s) => ({ tab: t.id, sub: s.id })) : [{ tab: t.id }])),
  ...SETTINGS_SECTIONS.map((s) => ({ tab: "settings" as const, sub: s.id })),
];

/** גדלי חלון: המינימום של האפליקציה (960x600), מחשב נייד, מסך רגיל ומסך רחב. החלון לא קטן מ-960, ולכן בלי טלפון. */
export const VIEWPORTS = [
  { width: 960, height: 600 },
  { width: 1080, height: 600 },
  { width: 1366, height: 768 },
  { width: 1920, height: 1080 },
];
