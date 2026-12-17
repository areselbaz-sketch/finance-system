import type { ReactNode } from "react";
import { SETTINGS_SECTIONS } from "../../../../shared/routes";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";

/** מסגרת לסעיף הגדרות: כותרת עם סמל, וקישור "כל ההגדרות". */
export function Section({ id, children }: { id: string; children: ReactNode }) {
  const go = useGo();
  const s = SETTINGS_SECTIONS.find((x) => x.id === id);
  return (
    <div className="section">
      <div className="section-head">
        <h2 className="section-title">
          <Icon name={s?.icon ?? "gear"} size={24} /> {s?.label}
        </h2>
        <Tip text="חזרה לכל אריחי ההגדרות">
          <button type="button" className="link-btn" onClick={() => go({ tab: "settings" })}>
            <Icon name="chevronLeft" size={16} /> כל ההגדרות
          </button>
        </Tip>
      </div>
      {children}
    </div>
  );
}
