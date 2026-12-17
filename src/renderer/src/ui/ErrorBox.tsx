import { ERROR_HELP, errorCodeOf } from "../../../shared/errors";
import type { Route } from "../../../shared/routes";
import { Icon } from "../Icons";
import { Tip } from "./Tip";

/**
 * שגיאה: מה קרה, מה עושים, וכפתור לטיפול (כלל הסטודיו). הקוד הגולמי מקופל תחת "פרטים למפתח".
 */
export function ErrorBox({ message, go, onClose }: { message: string; go: (r: Route) => void; onClose?: () => void }) {
  const code = errorCodeOf(message);
  const h = ERROR_HELP[code];
  return (
    <div className="errorbox" role="alert">
      <div className="errorbox-head">
        <Icon name="alert" />
        <b>{h.title}</b>
        {onClose && (
          <Tip text="סגירת ההודעה">
            <button type="button" className="icon-btn" aria-label="סגירה" onClick={onClose}>
              <Icon name="close" size={18} />
            </button>
          </Tip>
        )}
      </div>
      <p>
        <span className="mute">מה קרה: </span>
        {h.why}
      </p>
      <p>
        <span className="mute">מה עושים: </span>
        {h.todo}
      </p>
      <div className="row">
        {h.action && (
          <Tip text="פותח את המקום שבו מטפלים בזה">
            <button type="button" className="btn primary" onClick={() => go(h.action!.go)}>
              {h.action.label}
            </button>
          </Tip>
        )}
        <details className="dev">
          <summary>פרטים למפתח</summary>
          <code>{message}</code>
        </details>
      </div>
    </div>
  );
}
