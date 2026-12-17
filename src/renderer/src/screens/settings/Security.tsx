import { useState } from "react";
import type { AppState } from "../../../../shared/api";
import { Btn, Card, Loading } from "../../ui/basics";
import { ErrorBox } from "../../ui/ErrorBox";
import { Secret } from "../../ui/Secret";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";
import { attempt, useData } from "../../ui/useData";
import { Section } from "./Section";

/** אבטחה: Windows Hello, קוד כניסה, נעילה אוטומטית, ויומן הפעולות הנעול. */
export function Security({ state, refresh }: { state: AppState; refresh: () => void }) {
  const go = useGo();
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const log = useData(() => window.fin.security.audit(50));

  const savePin = async () => {
    if (pin !== pin2) return setErr("PIN_WRONG: mismatch");
    if (await attempt(() => window.fin.security.setPin(pin), setErr)) {
      setPin("");
      setPin2("");
      setSaved("קוד הכניסה נשמר");
      refresh();
      void log.reload();
    }
  };

  return (
    <Section id="security">
      {err && <ErrorBox message={err} go={go} onClose={() => setErr(null)} />}
      <div className="two-col">
        <Card title="כניסה" icon="fingerprint">
          <label className="check">
            <input
              type="checkbox"
              checked={state.helloEnabled}
              onChange={(e) => {
                const on = e.target.checked;
                void attempt(() => window.fin.security.setHello(on), setErr).then(refresh);
              }}
            />
            <span>
              <b>כניסה ב-Windows Hello</b>
              <span className="mute small"> טביעת אצבע, פנים או PIN של Windows</span>
            </span>
          </label>
          <h3 className="sub-title">{state.hasPin ? "החלפת קוד הכניסה" : "קוד כניסה (גיבוי ל-Windows Hello)"}</h3>
          <p className="mute small">לפחות 6 ספרות, לא רצף ולא ספרה חוזרת.</p>
          <div className="form-narrow">
            <Secret label="קוד חדש" value={pin} onChange={setPin} numeric />
            <Secret label="שוב, לאישור" value={pin2} onChange={setPin2} numeric onEnter={savePin} />
            <div className="row">
              <Btn tip="שומר את הקוד. הקוד עצמו לא נשמר, רק גיבוב שלו" kind="primary" icon="key" onClick={savePin} disabled={pin.length < 6}>
                שמירת הקוד
              </Btn>
              {saved && <span className="ok-text">{saved}</span>}
            </div>
          </div>
        </Card>
        <Card title="נעילה" icon="lock">
          <label className="field form-narrow">
            <span>נעילה אחרי חוסר פעילות (דקות)</span>
            <input
              type="number"
              min={1}
              max={60}
              defaultValue={state.lockMinutes}
              onBlur={(e) => void attempt(() => window.fin.security.setLockMinutes(Number(e.target.value)), setErr).then(refresh)}
            />
          </label>
          <Btn tip="נועל את המערכת עכשיו. הנתונים נשארים שמורים" icon="lock" onClick={() => void window.fin.security.lock()}>
            נעילה עכשיו
          </Btn>
          <h3 className="sub-title">יומן פעולות</h3>
          <p className="mute small">נעול: אי אפשר לערוך או למחוק בו שורה.</p>
          {!log.data ? (
            <Loading />
          ) : (
            <div className="scroll-table" tabIndex={0} aria-label="יומן פעולות">
              <table>
                <thead>
                  <tr>
                    <th>מתי</th>
                    <th>פעולה</th>
                    <th>פירוט</th>
                  </tr>
                </thead>
                <tbody>
                  {log.data.map((r) => (
                    <tr key={r.id}>
                      <td>{new Date(r.at).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                      <td>{r.action}</td>
                      <td className="mute">{r.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Tip text="מרענן את היומן">
            <button type="button" className="link-btn" onClick={() => void log.reload()}>
              רענון
            </button>
          </Tip>
        </Card>
      </div>
    </Section>
  );
}
