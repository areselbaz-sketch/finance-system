import { EmptyState } from "../../ui/basics";
import { Section } from "./Section";

const TEXT: Record<string, { title: string; line: string; stage: string; icon: string }> = {
  categories: { title: "קטגוריות וכללים", line: "קטגוריות ותתי קטגוריות לעסק ולמשק הבית, \"+ קטגוריה חדשה\" בתוך כל רשימה, וכללי שיוך שנלמדים מכל שיוך שלך.", stage: "שלב 3", icon: "tag" },
  alerts: { title: "התראות", line: "חיוב חריג, חשבונית שלא שולמה, תקרת עוסק פטור וחיבור שנכשל: בראשי, ומייל בוקר אחד רק כשיש משהו.", stage: "שלב 2", icon: "bell" },
};

export function Soon({ id }: { id: string }) {
  const t = TEXT[id] ?? TEXT.alerts!;
  return (
    <Section id={id}>
      <EmptyState icon={t.icon} title={t.title} line={t.line} soon={t.stage} />
    </Section>
  );
}
