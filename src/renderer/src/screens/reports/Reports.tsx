import { EmptyState } from "../../ui/basics";

const TEXT: Record<string, { title: string; line: string; stage: string; icon: string }> = {
  snapshot: { title: "תמונת מצב חודשית", line: "מה נכנס ומה יצא בכל חודש, לפי עסק ומשק בית ולפי מטבע.", stage: "שלב 2", icon: "chart" },
  accountant: { title: "חבילה חודשית לרו\"ח", line: "קובץ אחד לכל חודש: טבלה וכל הקבלות והחשבוניות, מוכן לשליחה בלחיצה שלך.", stage: "שלב 4", icon: "file" },
  profit: { title: "רווחיות לפי לקוח ושירות", line: "כמה הכניס כל לקוח וכל שירות, פחות ההוצאות שקשורות אליו.", stage: "שלב 5", icon: "target" },
  forecast: { title: "תחזית תזרים", line: "מה צפוי להיכנס ולצאת בחודשים הקרובים: תחזוקה קבועה, חשבוניות פתוחות ומנויים.", stage: "שלב 5", icon: "history" },
};

export function Reports({ sub }: { sub: string }) {
  const t = TEXT[sub] ?? TEXT.snapshot!;
  return <EmptyState icon={t.icon} title={t.title} line={t.line} soon={t.stage} />;
}
