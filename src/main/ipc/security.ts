import { ipcMain } from "electron";
import type { Core } from "../core.js";
import * as sec from "../security/service.js";
import { handle } from "./handle.js";

export function registerSecurity(core: Core, version: string): void {
  handle(core, "app:state", () => sec.appState(core, version), true);
  ipcMain.on("app:activity", () => core.session.touch());
  handle(core, "sec:unlockHello", () => sec.unlockHello(core), true);
  handle(core, "sec:unlockPin", (pin: string) => sec.unlockPin(core, String(pin)), true);
  handle(core, "sec:lock", () => core.session.lock(), true);
  handle(core, "sec:setPin", (pin: string) => sec.setPin(core, String(pin)));
  handle(core, "sec:setHello", (on: boolean) => sec.setHello(core, Boolean(on)));
  handle(core, "sec:setLockMinutes", (n: number) => sec.setLockMinutes(core, Number(n)));
  handle(core, "sec:audit", (limit: number) => sec.auditLog(core, Number(limit)));
}
