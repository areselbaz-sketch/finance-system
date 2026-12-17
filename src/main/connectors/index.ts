import type { Connector } from "../sync/run.js";

/**
 * רשימת החיבורים שהסנכרון מריץ. כל חיבור בתיקייה משלו (connectors/<שם>/), כדי שאפשר להחליף ספק.
 * שלב 2: מורנינג, הסטודיו, האתר. שלב 3: בנקים, כרטיסים, מיילים.
 */
export function activeConnectors(): Connector[] {
  return [];
}

/** כרטיסי החיבורים במסך, עם השלב שבו כל אחד נבנה. */
export const PLANNED = [
  { id: "morning", label: "מורנינג", stage: 2 },
  { id: "studio", label: "הסטודיו", stage: 2 },
  { id: "site", label: "האתר", stage: 2 },
  { id: "poalim", label: "בנק הפועלים", stage: 3 },
  { id: "massad", label: "בנק מסד", stage: 3 },
  { id: "cards", label: "כרטיסי אשראי", stage: 3 },
  { id: "gmail", label: "ג'ימייל", stage: 3 },
] as const;
