import { useEffect, useRef, useState } from "react";
import type { AppState } from "../../../../shared/api";
import { Icon } from "../../Icons";
import { ErrorBox } from "../../ui/ErrorBox";
import { Secret } from "../../ui/Secret";
import { Tip } from "../../ui/Tip";
import { DateLine } from "../../ui/DateLine";
import { attempt } from "../../ui/useData";

/**
 * מסך הכניסה: Windows Hello קודם (נפתח לבד פעם אחת), וקוד הכניסה כגיבוי.
 * בהפעלה הראשונה, בלי קוד ובלי Hello, כניסה בלחיצה והמסך מבקש להגדיר קוד.
 */
export function Lock({ state, onOpen }: { state: AppState; onOpen: () => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const tried = useRef(false);
  const firstRun = !state.hasPin && !state.helloEnabled;

  const hello = async () => {
    setBusy(true);
    setErr(null);
    if (await attempt(() => window.fin.security.unlockHello(), setErr)) onOpen();
    setBusy(false);
  };
  const byPin = async () => {
    setBusy(true);
    setErr(null);
    if (await attempt(() => window.fin.security.unlockPin(pin), setErr)) onOpen();
    setPin("");
    setBusy(false);
  };

  useEffect(() => {
    if (state.helloEnabled && state.isWindows && !tried.current) {
      tried.current = true;
      void hello();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="lock">
      <div className="lock-card">
        <div className="brand big">
          <span className="logo" aria-hidden="true">
            <Icon name="wallet" size={30} />
          </span>
          <span>
            <b>תוכנה טובה כספים</b>
            <DateLine />
          </span>
        </div>
        <h1>{firstRun ? "ברוכה הבאה" : "כניסה"}</h1>
        {err && <ErrorBox message={err} go={() => setErr(null)} onClose={() => setErr(null)} />}
        {state.helloEnabled && (
          <Tip text="טביעת אצבע, פנים או PIN של Windows">
            <button type="button" className="btn primary wide" disabled={busy} onClick={hello}>
              <Icon name="fingerprint" /> כניסה ב-Windows Hello
            </button>
          </Tip>
        )}
        {state.hasPin && (
          <div className="form-narrow">
            <Secret label="קוד הכניסה" value={pin} onChange={setPin} numeric autoFocus={!state.helloEnabled} onEnter={byPin} />
            <Tip text="כניסה עם קוד הכניסה של המערכת">
              <button type="button" className="btn ghost wide" disabled={busy || pin.length < 6} onClick={byPin}>
                <Icon name="key" /> כניסה בקוד
              </button>
            </Tip>
          </div>
        )}
        {firstRun && (
          <>
            <p className="mute">בכניסה הראשונה מגדירים קוד כניסה, תיקיית גיבוי וקוד שחזור. חלון קטן ילווה אותך.</p>
            <Tip text="פותח את המערכת ואת חלון ההפעלה הראשונה">
              <button type="button" className="btn primary wide" disabled={busy} onClick={byPin}>
                להתחיל
              </button>
            </Tip>
          </>
        )}
        {!state.hasPin && state.helloEnabled && <p className="mute small">אם Windows Hello לא נפתח, אפשר להגדיר קוד כניסה בהגדרות האבטחה אחרי הכניסה.</p>}
      </div>
    </main>
  );
}
