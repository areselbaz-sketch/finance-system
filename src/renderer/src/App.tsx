import { useCallback, useEffect, useState } from "react";
import type { AppState, UpdateStatus } from "../../shared/api";
import { SETTINGS_SECTIONS, TABS, type Route, type TabId } from "../../shared/routes";
import { Icon } from "./Icons";
import { Loading } from "./ui/basics";
import { DateLine } from "./ui/DateLine";
import { NavContext } from "./ui/nav";
import { Tip } from "./ui/Tip";
import { Documents } from "./screens/documents/Documents";
import { Home } from "./screens/home/Home";
import { Lock } from "./screens/lock/Lock";
import { SetupFloat } from "./screens/onboarding/SetupFloat";
import { Reports } from "./screens/reports/Reports";
import { Settings } from "./screens/settings/Settings";
import { Transactions } from "./screens/transactions/Transactions";

function savedRoute(): Route {
  try {
    const r = JSON.parse(localStorage.getItem("route") ?? "") as Route;
    if (TABS.some((t) => t.id === r.tab)) return r;
  } catch {
    /* ברירת מחדל */
  }
  return { tab: "home" };
}

/** שורת לשוניות ראשית ושורת לשוניות משנה (עד שתי רמות), כותרת עם תאריך ונעילה, והחלון הצף. */
export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [route, setRoute] = useState<Route>(savedRoute);
  const [floatOn, setFloatOn] = useState(false);
  const [tick, setTick] = useState(0);
  const [update, setUpdate] = useState<UpdateStatus | null>(null);

  const refresh = useCallback(() => void window.fin.app.state().then(setState), []);
  useEffect(() => {
    refresh();
    const off = window.fin.app.onLocked(refresh);
    const offU = window.fin.updates.onStatus(setUpdate);
    return () => {
      off();
      offU();
    };
  }, [refresh]);

  // פעילות (עכבר ומקלדת) דוחה את הנעילה האוטומטית. נשלחת לכל היותר פעם ב-20 שניות.
  useEffect(() => {
    let last = 0;
    const on = () => {
      if (Date.now() - last > 20_000) {
        last = Date.now();
        window.fin.app.activity();
      }
    };
    window.addEventListener("pointerdown", on);
    window.addEventListener("keydown", on);
    window.addEventListener("pointermove", on);
    return () => {
      window.removeEventListener("pointerdown", on);
      window.removeEventListener("keydown", on);
      window.removeEventListener("pointermove", on);
    };
  }, []);

  const go = useCallback((r: Route) => {
    const tab = TABS.find((t) => t.id === r.tab)!;
    const next = { tab: r.tab, sub: r.sub ?? tab.subs[0]?.id };
    localStorage.setItem("route", JSON.stringify(next));
    setRoute(next);
    setTick((n) => n + 1);
  }, []);

  const opened = useCallback(async () => {
    refresh();
    setFloatOn(!(await window.fin.setup.dismissed()));
    if (state?.startAt) go(state.startAt);
  }, [refresh, go, state]);

  if (!state) return <Loading />;
  if (state.locked) return <Lock state={state} onOpen={() => void opened()} />;

  const tab = TABS.find((t) => t.id === route.tab) ?? TABS[0]!;
  const sub = route.sub ?? tab.subs[0]?.id;
  const screen = (id: TabId) => {
    switch (id) {
      case "transactions":
        return <Transactions sub={sub ?? "assign"} />;
      case "documents":
        return <Documents sub={sub ?? "mail"} />;
      case "reports":
        return <Reports sub={sub ?? "snapshot"} />;
      case "settings":
        return <Settings key={`${route.sub}-${tick}`} sub={route.sub} state={state} refresh={refresh} reopenSetup={() => { void window.fin.setup.dismiss(false); setFloatOn(true); }} />;
      default:
        return <Home key={tick} />;
    }
  };

  return (
    <NavContext.Provider value={go}>
      <div className="app">
        <header className="top">
          <div className="brand">
            <span className="logo" aria-hidden="true">
              <Icon name="wallet" size={22} />
            </span>
            <b>תוכנה טובה כספים</b>
          </div>
          <nav className="tabs" aria-label="לשוניות ראשיות">
            {TABS.map((t) => (
              <Tip key={t.id} text={t.tip}>
                <button type="button" className={`tab${t.id === tab.id ? " on" : ""}`} aria-current={t.id === tab.id ? "page" : undefined} onClick={() => go({ tab: t.id })}>
                  <Icon name={t.icon} size={18} />
                  {t.label}
                </button>
              </Tip>
            ))}
          </nav>
          <div className="top-end">
            <DateLine />
            <Tip text="נעילה עכשיו. הכניסה הבאה ב-Windows Hello או בקוד">
              <button type="button" className="icon-btn" aria-label="נעילה" onClick={() => void window.fin.security.lock()}>
                <Icon name="lock" />
              </button>
            </Tip>
          </div>
        </header>
        {update?.state === "ready" && (
          <div className="update-bar" role="status">
            <Icon name="arrowIn" /> גרסה {update.newVersion} מוכנה. היא תותקן לבד כשתסגרי, או עכשיו:
            <Tip text="סוגר, מתקין ופותח מחדש">
              <button type="button" className="btn primary" onClick={() => void window.fin.updates.install()}>
                עדכון עכשיו
              </button>
            </Tip>
          </div>
        )}
        {tab.subs.length > 0 && (
          <nav className="subtabs" aria-label={`חלקים ב${tab.label}`}>
            {tab.subs.map((s) => (
              <Tip key={s.id} text={s.tip}>
                <button type="button" className={`subtab${s.id === sub ? " on" : ""}`} aria-current={s.id === sub ? "page" : undefined} onClick={() => go({ tab: tab.id, sub: s.id })}>
                  {s.label}
                </button>
              </Tip>
            ))}
          </nav>
        )}
        <main className="content" data-screen={`${tab.id}${sub ? `/${sub}` : ""}`}>
          <h1 className="sr-only">{[tab.label, tab.subs.find((s) => s.id === sub)?.label ?? SETTINGS_SECTIONS.find((s) => s.id === route.sub)?.label].filter(Boolean).join(": ")}</h1>
          {screen(tab.id)}
        </main>
        {floatOn && (
          <SetupFloat
            refreshKey={tick}
            onClose={() => {
              void window.fin.setup.dismiss(true);
              setFloatOn(false);
            }}
          />
        )}
      </div>
    </NavContext.Provider>
  );
}
