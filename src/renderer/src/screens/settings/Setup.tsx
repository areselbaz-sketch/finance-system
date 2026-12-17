import { Loading } from "../../ui/basics";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";
import { useData } from "../../ui/useData";
import { Section } from "./Section";

const STATUS = { done: { label: "בוצע", cls: "ok" }, todo: { label: "ממתין לך", cls: "warn" }, later: { label: "אחר כך", cls: "info" } } as const;

/** לשונית "הפעלה ראשונה": סטטוס לכל שלב, פס התקדמות, וכפתור שמוביל למקום. */
export function Setup({ onReopen }: { onReopen: () => void }) {
  const go = useGo();
  const { data } = useData(() => window.fin.setup.steps());
  if (!data) return <Loading />;
  const now = data.filter((s) => !s.soon);
  const done = now.filter((s) => s.status === "done").length;
  return (
    <Section id="setup">
      <div className="progress-line">
        <span>
          {done} מתוך {now.length} הושלמו
        </span>
        <span className="bar" role="progressbar" aria-label="התקדמות ההפעלה הראשונה" aria-valuenow={done} aria-valuemin={0} aria-valuemax={now.length}>
          <span className="fill" style={{ width: `${(100 * done) / Math.max(1, now.length)}%` }} />
        </span>
        <Tip text="פותח שוב את החלון הצף של ההפעלה הראשונה">
          <button type="button" className="btn ghost" onClick={onReopen}>
            לחלון המדריך
          </button>
        </Tip>
      </div>
      <ul className="steps">
        {data.map((s) => (
          <li key={s.id} className="step-row">
            <Icon name={s.status === "done" ? "check" : s.soon ? "clock" : "flag"} />
            <span className="step-text">
              <b>{s.label}</b>
              <span className="mute small">{s.line}</span>
            </span>
            {s.soon ? <span className="chip soon">בקרוב</span> : <span className={`chip ${STATUS[s.status].cls}`}>{STATUS[s.status].label}</span>}
            {!s.soon && s.status !== "done" && (
              <Tip text={`פותח: ${s.label}`}>
                <button type="button" className="btn primary" onClick={() => go(s.go)}>
                  להגדרה
                </button>
              </Tip>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}
