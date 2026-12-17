import type { Attention as Row } from "../../../../shared/api";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";

/** "צריך אותך עכשיו": אדום לתקלה, ואחריו מה שנשאר. כל שורה עם מספר וכפתור למקום המדויק. */
export function Attention({ rows }: { rows: Row[] }) {
  const go = useGo();
  if (!rows.length)
    return (
      <div className="all-clear">
        <Icon name="check" /> אין כרגע משהו שמחכה לך
      </div>
    );
  return (
    <ul className="attention" aria-label="צריך אותך עכשיו">
      {rows.map((r) => (
        <li key={r.id} className={`att att-${r.tone}`}>
          <span className="att-count">{r.count}</span>
          <span className="att-text">{r.text}</span>
          <Tip text={`פותח: ${r.action}`}>
            <button type="button" className={`btn ${r.tone === "red" ? "danger" : "primary"}`} onClick={() => go(r.go)}>
              {r.action}
            </button>
          </Tip>
        </li>
      ))}
    </ul>
  );
}
