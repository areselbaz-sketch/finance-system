import { useState } from "react";
import { Icon } from "../Icons";
import { Tip } from "./Tip";

/** שדה סיסמה או קוד, עם עינית להצגה והסתרה (כלל הסטודיו). */
export function Secret({ label, value, onChange, numeric, autoFocus, onEnter }: { label: string; value: string; onChange: (v: string) => void; numeric?: boolean; autoFocus?: boolean; onEnter?: () => void }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">
      <span>{label}</span>
      <span className="secret">
        <input
          type={show ? "text" : "password"}
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
          dir="ltr"
        />
        <Tip text={show ? "הסתרה" : "הצגה"}>
          <button type="button" className="icon-btn" aria-label={show ? "הסתרה" : "הצגה"} aria-pressed={show} onClick={() => setShow(!show)}>
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        </Tip>
      </span>
    </label>
  );
}
