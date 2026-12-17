import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LAYOUT_CHECK_JS } from "./layout-check";
import { openRoute, routeName } from "./helpers";
import { ROUTES, VIEWPORTS } from "./screens";

/**
 * כל מסך, בכל גודל חלון: נגישות (axe), פריסה (layout-check של הסטודיו), ואורך מסך עד כשני גבהים.
 * ובגודל אחד: לכל דבר לחיץ יש בועת הסבר שבאמת נראית בריחוף ובמיקוד.
 */
const pages = [...ROUTES.map((r) => ({ name: routeName(r), r, state: "open" })), { name: "lock", r: { tab: "home" as const }, state: "locked" }, { name: "first-run", r: { tab: "home" as const }, state: "first" }];

for (const vp of VIEWPORTS) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });
    for (const p of pages) {
      test(`${p.name}: axe, layout, length`, async ({ page }) => {
        await openRoute(page, p.r, p.state);
        const axe = await new AxeBuilder({ page }).analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
        const issues = (await page.evaluate(LAYOUT_CHECK_JS)) as string[][];
        expect(issues.map((i) => i.join(" "))).toEqual([]);
        const scroller = p.state === "open" ? ".content" : ".lock";
        const h = await page.$eval(scroller, (e) => e.scrollHeight);
        expect(h, "screen too long").toBeLessThanOrEqual(vp.height * 2);
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(wide, "sideways scroll").toBeLessThanOrEqual(0);
      });
    }
  });
}

test.describe("tooltips", () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  for (const p of pages) {
    test(`${p.name}: every clickable has a visible tooltip`, async ({ page }) => {
      await openRoute(page, p.r, p.state);
      const ids = await page.$$eval("button, a[href], summary, [role=button]", (els) =>
        els.map((e, i) => {
          e.setAttribute("data-t", String(i));
          return { i, tip: e.getAttribute("data-tip") ?? "", inDev: Boolean(e.closest("details.dev")) };
        }),
      );
      for (const el of ids) {
        if (el.inDev) continue; // "פרטים למפתח" הוא כפתור הטקסט עצמו
        expect(el.tip, `button #${el.i} has no tooltip`).not.toBe("");
        const target = page.locator(`[data-t="${el.i}"]`);
        if (!(await target.isVisible())) continue;
        // כפתור מושבת לא מקבל מיקוד מקלדת, ולכן נבדק רק בריחוף
        const disabled = await target.isDisabled();
        for (const how of disabled ? (["hover"] as const) : (["hover", "focus"] as const)) {
          if (how === "hover") await target.hover();
          else {
            await page.mouse.move(0, 0);
            await target.focus();
          }
          const ok = await target.evaluate((e) => {
            const id = e.getAttribute("aria-describedby");
            const tip = id ? document.getElementById(id) : null;
            if (!tip) return "missing";
            const r = tip.getBoundingClientRect();
            if (r.width < 4 || getComputedStyle(tip).visibility !== "visible") return "hidden";
            if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) return "off-screen";
            // הבועה לא תופסת לחיצות (pointer-events: none), ולכן לבדיקה בלבד היא נעשית "תפיסה" לרגע
            tip.style.pointerEvents = "auto";
            const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            tip.style.pointerEvents = "";
            return at && (at === tip || tip.contains(at)) ? "ok" : "covered";
          });
          expect(ok, `${p.name} #${el.i} (${el.tip}) on ${how}`).toBe("ok");
        }
      }
    });
  }
});
