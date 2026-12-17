import { contextBridge, ipcRenderer } from "electron";
import type { FinanceApi, UpdateStatus } from "../shared/api.js";

const call = (ch: string, ...args: unknown[]) => ipcRenderer.invoke(ch, ...args);

const api: FinanceApi = {
  app: {
    state: () => call("app:state"),
    activity: () => ipcRenderer.send("app:activity"),
    onLocked: (cb) => {
      const fn = () => cb();
      ipcRenderer.on("locked", fn);
      return () => ipcRenderer.off("locked", fn);
    },
  },
  security: {
    unlockHello: () => call("sec:unlockHello"),
    unlockPin: (pin) => call("sec:unlockPin", pin),
    lock: () => call("sec:lock"),
    setPin: (pin) => call("sec:setPin", pin),
    setHello: (on) => call("sec:setHello", on),
    setLockMinutes: (n) => call("sec:setLockMinutes", n),
    audit: (limit) => call("sec:audit", limit),
  },
  backup: {
    status: () => call("bk:status"),
    chooseFolder: () => call("bk:chooseFolder"),
    useSuggested: () => call("bk:useSuggested"),
    now: () => call("bk:now"),
    revealRecovery: () => call("bk:revealRecovery"),
    confirmRecovery: () => call("bk:confirmRecovery"),
    restore: (file, code) => call("bk:restore", file, code),
    chooseRestoreFile: () => call("bk:chooseRestoreFile"),
  },
  setup: {
    steps: () => call("setup:steps"),
    done: (id) => call("setup:done", id),
    later: (id) => call("setup:later", id),
    dismissed: () => call("setup:dismissed"),
    dismiss: (on) => call("setup:dismiss", on),
  },
  sync: { status: () => call("sync:status"), runNow: () => call("sync:run"), reschedule: () => call("sync:schedule") },
  updates: {
    status: () => call("upd:status"),
    check: () => call("upd:check"),
    install: () => call("upd:install"),
    onStatus: (cb) => {
      const fn = (_e: unknown, s: UpdateStatus) => cb(s);
      ipcRenderer.on("update-status", fn);
      return () => ipcRenderer.off("update-status", fn);
    },
  },
  connections: {
    status: () => call("con:status"),
    setStudioToken: (t) => call("con:setStudioToken", t),
    clearStudioToken: () => call("con:clearStudioToken"),
  },
  attention: () => call("attention"),
};

contextBridge.exposeInMainWorld("fin", api);
