import { useState } from "react";
import { Btn, Card, Loading } from "../../ui/basics";
import { ErrorBox } from "../../ui/ErrorBox";
import { Secret } from "../../ui/Secret";
import { useGo } from "../../ui/nav";
import { attempt, useData } from "../../ui/useData";
import { Section } from "./Section";

const when = (iso: string) => new Date(iso).toLocaleString("he-IL", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** גיבוי: תיקייה ב-OneDrive, גיבוי עכשיו, קוד שחזור (פעם אחת), ושחזור מקובץ. */
export function Backup() {
  const go = useGo();
  const { data: b, reload } = useData(() => window.fin.backup.status());
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [restoreFile, setRestoreFile] = useState<string | null>(null);
  const [restoreCode, setRestoreCode] = useState("");
  const [done, setDone] = useState("");

  if (!b) return <Loading />;
  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    setErr(null);
    if (await attempt(fn, setErr)) ok && setDone(ok);
    setBusy(false);
    void reload();
  };

  return (
    <Section id="backup">
      {err && <ErrorBox message={err} go={go} onClose={() => setErr(null)} />}
      <div className="two-col">
        <Card title="גיבוי יומי מוצפן" icon="shield">
          {b.folder ? (
            <>
              <p className="mute small">התיקייה:</p>
              <p className="path" dir="ltr">
                {b.folder}
              </p>
              <p>
                גיבוי אחרון: <b>{b.lastAt ? when(b.lastAt) : "עוד לא"}</b> {b.lastOk === false && <span className="chip err">נכשל</span>}
                {b.lastOk && <span className="chip ok">נבדק ונפתח</span>}
              </p>
            </>
          ) : (
            <p>עוד לא נבחרה תיקייה. הגיבוי נשמר מוצפן, כך שגם מי שרואה את התיקייה לא יכול לקרוא אותו.</p>
          )}
          <div className="row">
            {!b.folder && b.suggested && (
              <Btn tip={`יוצר את התיקייה ${b.suggested} ומגבה אליה עכשיו`} kind="primary" icon="folder" disabled={busy} onClick={() => run(() => window.fin.backup.useSuggested(), "התיקייה נבחרה והגיבוי הראשון נשמר")}>
                לגבות ל-OneDrive
              </Btn>
            )}
            <Btn tip="פותח חלון לבחירת תיקייה" icon="folder" disabled={busy} onClick={() => run(() => window.fin.backup.chooseFolder())}>
              {b.folder ? "החלפת תיקייה" : "בחירת תיקייה"}
            </Btn>
            {b.folder && (
              <Btn tip="שומר גיבוי עכשיו ובודק שהוא נפתח" kind="primary" icon="upload" disabled={busy} onClick={() => run(() => window.fin.backup.now(), "הגיבוי נשמר ונבדק")}>
                גיבוי עכשיו
              </Btn>
            )}
          </div>
          {done && <p className="ok-text">{done}</p>}
          {b.files.length > 0 && (
            <div className="scroll-table short" tabIndex={0} aria-label="גיבויים אחרונים">
              <table>
                <thead>
                  <tr>
                    <th>גיבוי</th>
                    <th>גודל</th>
                    <th>שחזור</th>
                  </tr>
                </thead>
                <tbody>
                  {b.files.map((f) => (
                    <tr key={f.name}>
                      <td>{when(f.at)}</td>
                      <td>{Math.max(1, Math.round(f.size / 1024))} KB</td>
                      <td>
                        <Btn tip="בוחר את הגיבוי הזה לשחזור. הנתונים של עכשיו נשמרים בצד" disabled={busy} onClick={() => setRestoreFile(f.name)}>
                          לשחזר
                        </Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="קוד שחזור" icon="key">
          {b.recoveryPending ? (
            <>
              <p>קוד אחד שפותח את הגיבויים גם במחשב חדש. שומרים אותו במנהל הסיסמאות, ואחרי "שמרתי" הוא נמחק מהמחשב.</p>
              {code ? (
                <p className="code-box" dir="ltr">
                  {code}
                </p>
              ) : (
                <Btn tip="מציג את הקוד על המסך. כדאי שאף אחד לא יראה" icon="eye" onClick={() => run(async () => setCode(await window.fin.backup.revealRecovery()))}>
                  הצגת הקוד
                </Btn>
              )}
              {code && (
                <Btn tip="מוחק את הקוד מהמחשב. בלי הקוד אפשר לשחזר רק במחשב הזה" kind="primary" icon="check" onClick={() => run(() => window.fin.backup.confirmRecovery(), "הקוד נמחק מהמחשב. הוא שמור אצלך").then(() => setCode(null))}>
                  שמרתי
                </Btn>
              )}
            </>
          ) : (
            <p>
              <span className="chip ok">שמור אצלך</span> הקוד לא נשמר במחשב. הוא נדרש רק לשחזור במחשב חדש.
            </p>
          )}
          <h3 className="sub-title">שחזור מקובץ</h3>
          <div className="row">
            <Btn tip="פותח חלון לבחירת קובץ גיבוי (.ttfin)" icon="restore" disabled={busy} onClick={() => run(async () => setRestoreFile(await window.fin.backup.chooseRestoreFile()))}>
              בחירת קובץ גיבוי
            </Btn>
          </div>
          {restoreFile && (
            <div className="confirm-box">
              <p>
                לשחזר מ-<b dir="ltr">{restoreFile.split(/[\\/]/).pop()}</b>? הנתונים של עכשיו נשמרים בצד, ולא נמחקים.
              </p>
              <Secret label="קוד שחזור (רק במחשב חדש)" value={restoreCode} onChange={setRestoreCode} />
              <div className="row">
                <Btn tip="מחליף את הנתונים בנתונים מהגיבוי" kind="danger" icon="restore" disabled={busy} onClick={() => run(() => window.fin.backup.restore(restoreFile, restoreCode || undefined), "השחזור הושלם").then(() => setRestoreFile(null))}>
                  לשחזר עכשיו
                </Btn>
                <Btn tip="סוגר בלי לשחזר" onClick={() => setRestoreFile(null)}>
                  ביטול
                </Btn>
              </div>
            </div>
          )}
        </Card>
      </div>
    </Section>
  );
}
