import { EmptyState } from "../../ui/basics";
import { useGo } from "../../ui/nav";

const TEXT: Record<string, { title: string; line: string; stage: string }> = {
  mail: { title: "אין מסמכים חדשים מהמייל", line: "חשבוניות וקבלות שיימצאו בג'ימייל יופיעו כאן לאישור, עם תצוגה של הקובץ.", stage: "שלב 3" },
  missing: { title: "אין הוצאות בלי קבלה", line: "הוצאת עסק שאין לה מסמך אחרי 14 יום תופיע כאן, כדי לבקש קבלה.", stage: "שלב 3" },
  expenses: { title: "עוד אין הוצאות ממורנינג", line: "ההוצאות שנרשמו במורנינג יופיעו כאן אחרי החיבור.", stage: "שלב 2" },
  income: { title: "עוד אין הכנסות ממורנינג", line: "החשבוניות והקבלות ללקוחות יופיעו כאן אחרי החיבור.", stage: "שלב 2" },
};

export function Documents({ sub }: { sub: string }) {
  const go = useGo();
  const t = TEXT[sub] ?? TEXT.mail!;
  return <EmptyState icon="file" title={t.title} line={t.line} soon={t.stage} action={{ label: "לחיבורים", tip: "פותח את מסך החיבורים", onClick: () => go({ tab: "settings", sub: "connections" }) }} />;
}
