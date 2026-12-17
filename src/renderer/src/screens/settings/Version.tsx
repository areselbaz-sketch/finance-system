import { useEffect, useState } from "react";
import type { UpdateStatus } from "../../../../shared/api";
import { Btn, Card, Loading } from "../../ui/basics";
import { ErrorBox } from "../../ui/ErrorBox";
import { useGo } from "../../ui/nav";
import { Section } from "./Section";

const STATE: Record<UpdateStatus["state"], string> = {
  off: "גרסת פיתוח: אין עדכונים",
  "not-connected": "העדכונים עוד לא מחוברים",
  idle: "יש לך את הגרסה האחרונה",
  checking: "בודק...",
  downloading: "מוריד גרסה חדשה",
  ready: "גרסה חדשה מוכנה",
  error: "הבדיקה האחרונה נכשלה",
};

export function Version() {
  const go = useGo();
  const [s, setS] = useState<UpdateStatus | null>(null);
  useEffect(() => {
    void window.fin.updates.status().then(setS);
    return window.fin.updates.onStatus(setS);
  }, []);
  if (!s) return <Loading />;
  return (
    <Section id="version">
      {s.state === "not-connected" && <ErrorBox message="UPDATE_NOT_CONNECTED" go={go} />}
      {s.state === "error" && <ErrorBox message={`UPDATE_FAILED: ${s.error ?? ""}`} go={go} />}
      <Card title="גרסה ועדכונים" icon="refresh">
        <p>
          הגרסה שלך: <b dir="ltr">{s.version}</b>
        </p>
        <p>
          {STATE[s.state]}
          {s.newVersion && s.state !== "idle" ? ` (${s.newVersion}${s.state === "downloading" ? `, ${s.percent ?? 0}%` : ""})` : ""}
        </p>
        {s.checkedAt && <p className="mute small">נבדק: {new Date(s.checkedAt).toLocaleString("he-IL")}</p>}
        <p className="mute small">המערכת בודקת בכל פתיחה. גרסה שירדה מותקנת בשקט כשסוגרים.</p>
        <div className="row">
          <Btn tip="בודק עכשיו אם יש גרסה חדשה" icon="refresh" onClick={() => void window.fin.updates.check().then(setS)}>
            בדיקה עכשיו
          </Btn>
          {s.state === "ready" && (
            <Btn tip="סוגר, מתקין ופותח מחדש" kind="primary" icon="arrowIn" onClick={() => void window.fin.updates.install()}>
              עדכון עכשיו
            </Btn>
          )}
        </div>
      </Card>
    </Section>
  );
}
