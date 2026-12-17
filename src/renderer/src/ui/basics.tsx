import type { ReactNode } from "react";
import { Icon } from "../Icons";
import { Tip } from "./Tip";

/** טעינה: פס זז, לא "טוען...". */
export function Loading({ label = "רגע, מביאים את הנתונים" }: { label?: string }) {
  return (
    <div className="loading" role="status">
      <span className="loading-bar" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** רשימה או מסך ריק: אייקון, כותרת, משפט, וכפתור לצעד הבא כשיש. */
export function EmptyState({ icon, title, line, soon, action }: { icon: string; title: string; line: string; soon?: string; action?: { label: string; tip: string; onClick: () => void } }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon name={icon} size={30} />
      </span>
      <h2>
        {title} {soon && <span className="chip soon">בקרוב: {soon}</span>}
      </h2>
      <p className="mute">{line}</p>
      {action && (
        <Tip text={action.tip}>
          <button type="button" className="btn primary" onClick={action.onClick}>
            {action.label}
          </button>
        </Tip>
      )}
    </div>
  );
}

export function Card({ title, icon, children, right }: { title: string; icon?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="card">
      <header className="card-head">
        <h2>
          {icon && <Icon name={icon} />} {title}
        </h2>
        {right && <div className="row">{right}</div>}
      </header>
      {children}
    </section>
  );
}

/** כפתור עם בועה. כל כפתור במערכת עובר כאן או דרך Tip. */
export function Btn({ tip, kind = "ghost", icon, children, onClick, disabled, side }: { tip: string; kind?: "primary" | "ghost" | "danger"; icon?: string; children: ReactNode; onClick: () => void; disabled?: boolean; side?: "top" | "bottom" }) {
  return (
    <Tip text={tip} side={side}>
      <button type="button" className={`btn ${kind}`} onClick={onClick} disabled={disabled}>
        {icon && <Icon name={icon} size={18} />}
        {children}
      </button>
    </Tip>
  );
}
