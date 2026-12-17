import { useState } from "react";
import { Btn, Card, Loading } from "../../ui/basics";
import { ErrorBox } from "../../ui/ErrorBox";
import { Secret } from "../../ui/Secret";
import { useGo } from "../../ui/nav";
import { attempt, useData } from "../../ui/useData";
import { Icon } from "../../Icons";
import { Section } from "./Section";

const PLANNED = [
  { icon: "file", label: "מורנינג", line: "מסמכים, הוצאות ותנועות בנק הפועלים", stage: "שלב 2" },
  { icon: "globe", label: "האתר", line: "תשלומים ופרויקטים", stage: "שלב 2" },
  { icon: "bank", label: "בנק מסד", line: "תנועות, כולל קוד SMS כשהבנק מבקש", stage: "שלב 3" },
  { icon: "cards", label: "כרטיסי אשראי", line: "חיובים בכל הכרטיסים", stage: "שלב 3" },
  { icon: "mail", label: "ג'ימייל", line: "חשבוניות וקבלות מהמייל", stage: "שלב 3" },
];

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "עוד לא");

/** חיבורים: כרטיס לכל חיבור עם מצב פשוט, והסנכרון היומי של 07:00. */
export function Connections() {
  const go = useGo();
  const con = useData(() => window.fin.connections.status());
  const sync = useData(() => window.fin.sync.status());
  const [token, setToken] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!con.data || !sync.data) return <Loading />;
  const s = sync.data;
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    await attempt(fn, setErr);
    setBusy(false);
    void con.reload();
    void sync.reload();
  };

  return (
    <Section id="connections">
      {err && <ErrorBox message={err} go={go} onClose={() => setErr(null)} />}
      {s.scheduleError && <ErrorBox message={s.scheduleError} go={go} />}
      <div className="conn-grid">
        <Card title="הסטודיו" icon="studio" right={<span className={`chip ${con.data.studioToken ? "ok" : "warn"}`}>{con.data.studioToken ? "מחובר" : "לא מחובר"}</span>}>
          <p className="small">סיסמת חיבור אחת לשרת של הסטודיו: עדכוני גרסה עכשיו, ובשלב 2 גם לקוחות, מסלולים ומחירון.</p>
          {con.data.studioToken ? (
            <Btn tip="מוחק את הסיסמה מהמחשב. העדכונים ייעצרו עד שתזיני שוב" icon="close" disabled={busy} onClick={() => run(() => window.fin.connections.clearStudioToken())}>
              ניתוק
            </Btn>
          ) : (
            <div className="form-narrow">
              <Secret label="סיסמת החיבור לסטודיו" value={token} onChange={setToken} onEnter={() => run(() => window.fin.connections.setStudioToken(token))} />
              <Btn tip="נשמר מוצפן במחשב בלבד" kind="primary" icon="check" disabled={busy || token.trim().length < 16} onClick={() => run(() => window.fin.connections.setStudioToken(token).then(() => setToken("")))}>
                שמירה
              </Btn>
            </div>
          )}
        </Card>
        <Card title="סנכרון יומי" icon="refresh" right={<span className={`chip ${s.scheduled ? "ok" : "warn"}`}>{s.scheduled ? "כל יום ב-07:00" : "בכל פתיחה"}</span>}>
          <p className="small">
            סנכרון אחרון: <b>{when(s.lastAt)}</b>. בשבת ובחג אין סנכרון{s.restToday ? ` (היום ${s.restToday})` : ""}.
          </p>
          <div className="row">
            <Btn tip="מריץ סנכרון וגיבוי עכשיו" kind="primary" icon="refresh" disabled={busy || Boolean(s.restToday)} onClick={() => run(() => window.fin.sync.runNow())}>
              סנכרון עכשיו
            </Btn>
            {(s.scheduleError || !s.scheduled) && (
              <Btn tip="יוצר שוב את המשימה של 07:00 ב-Windows" icon="clock" disabled={busy} onClick={() => run(() => window.fin.sync.reschedule())}>
                לקבוע שוב
              </Btn>
            )}
          </div>
        </Card>
        {PLANNED.map((p) => (
          <Card key={p.label} title={p.label} icon={p.icon} right={<span className="chip soon">בקרוב: {p.stage}</span>}>
            <p className="small mute">
              <Icon name="info" size={16} /> {p.line}
            </p>
          </Card>
        ))}
      </div>
    </Section>
  );
}
