import type { Page } from "@playwright/test";
import type { Route } from "../../src/shared/routes";
import { MOCK_JS } from "./mock";

export async function openRoute(page: Page, r: Route, state = "open") {
  await page.addInitScript(MOCK_JS);
  await page.addInitScript((route) => localStorage.setItem("route", JSON.stringify(route)), r);
  await page.addInitScript(() => localStorage.setItem("setupMin", "1"));
  await page.goto(`/?state=${state}`);
  await page.waitForSelector(state === "open" ? ".content" : ".lock-card");
  await page.waitForFunction(() => !document.querySelector(".loading"));
  await page.evaluate(() => document.fonts.ready);
}

export const routeName = (r: Route) => (r.sub ? `${r.tab}/${r.sub}` : r.tab);
