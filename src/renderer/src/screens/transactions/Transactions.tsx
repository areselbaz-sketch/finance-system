import { EmptyState } from "../../ui/basics";
import { useGo } from "../../ui/nav";

const TEXT: Record<string, { title: string; line: string }> = {
  assign: { title: "אין תנועות לשיוך", line: "אחרי חיבור הבנקים והכרטיסים, כל תנועה חדשה תופיע כאן לשיוך לעסק או למשק הבית בלחיצה." },
  all: { title: "עוד אין תנועות", line: "התנועות מכל הבנקים והכרטיסים יופיעו כאן בטבלה אחת עם חיפוש." },
  business: { title: "עוד אין תנועות עסק", line: "תנועות שסומנו \"עסק\" יופיעו כאן, עם קטגוריה ומסמך מותאם." },
  home: { title: "עוד אין תנועות משק בית", line: "תנועות שסומנו \"משק בית\" יופיעו כאן, עם קטגוריה." },
};

export function Transactions({ sub }: { sub: string }) {
  const go = useGo();
  const t = TEXT[sub] ?? TEXT.all!;
  return <EmptyState icon="list" title={t.title} line={t.line} soon="שלב 3" action={{ label: "לחיבורים", tip: "פותח את מסך החיבורים", onClick: () => go({ tab: "settings", sub: "connections" }) }} />;
}
