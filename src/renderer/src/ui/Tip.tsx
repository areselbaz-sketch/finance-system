import { cloneElement, useId, useRef, type ReactElement } from "react";

/**
 * בועת הסבר לכל דבר לחיץ: מופיעה בריחוף ובמיקוד מקלדת, ומחוברת ב-aria-describedby.
 * לפני שהיא מופיעה היא נמדדת: אם היא יוצאת מהחלון או מאזור הגלילה, היא זזה פנימה או עוברת למעלה.
 * block עוטף אריח ברשת.
 */
export function Tip({ text, children, side = "bottom", block = false }: { text: string; children: ReactElement<Record<string, unknown>>; side?: "bottom" | "top"; block?: boolean }) {
  const id = useId();
  const tip = useRef<HTMLSpanElement>(null);
  const place = () => {
    const t = tip.current;
    if (!t) return;
    t.style.setProperty("--tip-shift", "0px");
    t.classList.remove("tip-top", "tip-bottom");
    t.classList.add(`tip-${side}`);
    const box = scrollBox(t);
    let r = t.getBoundingClientRect();
    const minX = Math.max(8, box.left + 4);
    const maxX = Math.min(window.innerWidth - 8, box.right - 4);
    const shift = r.right > maxX ? maxX - r.right : r.left < minX ? minX - r.left : 0;
    t.style.setProperty("--tip-shift", `${shift}px`);
    r = t.getBoundingClientRect();
    if (side === "bottom" && r.bottom > Math.min(window.innerHeight - 8, box.bottom - 4)) t.classList.replace("tip-bottom", "tip-top");
    else if (side === "top" && r.top < Math.max(8, box.top + 4)) t.classList.replace("tip-top", "tip-bottom");
  };
  return (
    <span className={`tip-wrap${block ? " block" : ""}`} onPointerEnter={place} onFocus={place}>
      {cloneElement(children, { "aria-describedby": id, "data-tip": text })}
      <span ref={tip} role="tooltip" id={id} className={`tip tip-${side}`}>
        {text}
      </span>
    </span>
  );
}

/** אזור הגלילה הקרוב (שבו הבועה עלולה להיחתך), או החלון. */
function scrollBox(el: HTMLElement): { left: number; right: number; top: number; bottom: number } {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll|hidden)/.test(s.overflowY + s.overflowX) && p !== document.body && p !== document.documentElement && !p.classList.contains("app")) return p.getBoundingClientRect();
  }
  return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
}
