import { useEffect, useState } from "react";
import type { SetupStep } from "../../../../shared/api";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";

/**
 * חלון צף קטן בפינה, שנשאר בזמן מעבר בין מסכים: השלב הנוכחי, הקודם והבא, כמה בוצעו, ומזעור.
 * "לשלב" פותח את המקום, "סיימתי"/"אחר כך" עוברים לבא. הגודל ניתן לשינוי (פינה), ולחיצה כפולה על הכותרת מחזירה לרגיל.
 */
export function SetupFloat({ refreshKey, onClose }: { refreshKey: number; onClose: () => void }) {
  const go = useGo();
  const [steps, setSteps] = useState<SetupStep[] | null>(null);
  const [min, setMin] = useState(() => localStorage.getItem("setupMin") === "1");
  const [size, setSize] = useState(() => localStorage.getItem("setupSize") ?? "");
  const load = () => void window.fin.setup.steps().then(setSteps);
  useEffect(load, [refreshKey]);
  if (!steps) return null;

  const list = steps.filter((s) => !s.soon);
  const doneN = list.filter((s) => s.status === "done").length;
  const idx = list.findIndex((s) => s.status === "todo");
  const cur = idx >= 0 ? list[idx] : undefined;
  const prev = idx > 0 ? list[idx - 1] : undefined;
  const next = idx >= 0 ? list.slice(idx + 1).find((s) => s.status !== "done") : undefined;
  const toggleMin = () => {
    localStorage.setItem("setupMin", min ? "0" : "1");
    setMin(!min);
  };
  const act = async (fn: () => Promise<void>) => {
    await fn();
    load();
  };

  return (
    <aside
      className={`float${min ? " min" : ""}`}
      aria-label="הפעלה ראשונה"
      style={size && !min ? { width: size } : undefined}
      onMouseUp={(e) => {
        const w = (e.currentTarget as HTMLElement).style.width;
        if (w) localStorage.setItem("setupSize", w);
      }}
    >
      <header
        className="float-head"
        onDoubleClick={() => {
          localStorage.removeItem("setupSize");
          setSize("");
        }}
      >
        <Icon name="flag" />
        <b>הפעלה ראשונה</b>
        <span className="mute small">
          {doneN} מתוך {list.length}
        </span>
        <Tip text={min ? "הגדלת החלון" : "מזעור החלון"}>
          <button type="button" className="icon-btn" aria-label={min ? "הגדלה" : "מזעור"} aria-expanded={!min} onClick={toggleMin}>
            <Icon name={min ? "plus" : "minimize"} size={18} />
          </button>
        </Tip>
        <Tip text="סוגר את החלון. אפשר לפתוח שוב בהגדרות > הפעלה ראשונה">
          <button type="button" className="icon-btn" aria-label="סגירה" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </Tip>
      </header>
      {!min && (
        <div className="float-body">
          <span className="bar" role="progressbar" aria-label="התקדמות" aria-valuenow={doneN} aria-valuemin={0} aria-valuemax={list.length}>
            <span className="fill" style={{ width: `${(100 * doneN) / Math.max(1, list.length)}%` }} />
          </span>
          {cur ? (
            <>
              {prev && <p className="mute small">קודם: {prev.label}</p>}
              <div className="float-step">
                <b>{cur.label}</b>
                <span className="small">{cur.line}</span>
              </div>
              <div className="row">
                <Tip text={`פותח את המסך של "${cur.label}"`}>
                  <button type="button" className="btn primary" onClick={() => go(cur.go)}>
                    לשלב
                  </button>
                </Tip>
                <Tip text="מדלג לשלב הבא. השלב נשאר ברשימה">
                  <button type="button" className="btn ghost" onClick={() => void act(() => window.fin.setup.later(cur.id))}>
                    אחר כך
                  </button>
                </Tip>
              </div>
              {next && <p className="mute small">הבא: {next.label}</p>}
            </>
          ) : (
            <p className="ok-text">
              <Icon name="check" /> כל מה שאפשר להגדיר עכשיו הוגדר. מורנינג, האתר, המייל והבנקים יתווספו בשלבים הבאים.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
