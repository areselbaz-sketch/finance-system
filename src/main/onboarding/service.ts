import type { SetupStep, StepStatus } from "../../shared/api.js";
import { audit } from "../db/audit.js";
import type { Core } from "../core.js";
import { setupSteps } from "./steps.js";

export function steps(core: Core): SetupStep[] {
  return setupSteps({
    hasPin: Boolean(core.settings.get("pin", null)),
    backupFolder: Boolean(core.settings.get("backupFolder", null)),
    recoverySaved: !core.vault.has("recovery-code"),
    studioToken: core.vault.has("studio-token"),
    marks: core.settings.get<Record<string, StepStatus>>("setupMarks", {}),
  });
}

export function mark(core: Core, id: string, status: StepStatus): void {
  const marks = core.settings.get<Record<string, StepStatus>>("setupMarks", {});
  core.settings.set("setupMarks", { ...marks, [id]: status });
  audit(core.db, "הפעלה ראשונה", `${id}: ${status}`);
}
