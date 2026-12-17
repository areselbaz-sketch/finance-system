/** החוזה בין המסכים לצד הראשי (preload). כל פעולה בקובץ התחום שלה ב-src/main/ipc/. */
import type { Route } from "./routes.js";

export interface AppState {
  version: string;
  locked: boolean;
  hasPin: boolean;
  helloEnabled: boolean;
  isWindows: boolean;
  lockMinutes: number;
  /** אחרי מסד שלא נפתח: המסך נפתח בגיבוי, לשחזור. */
  startAt?: Route;
}

export interface AuditRow {
  id: number;
  at: string;
  action: string;
  detail: string;
}

export interface BackupFile {
  name: string;
  at: string;
  size: number;
}

export interface BackupStatus {
  folder: string | null;
  suggested: string | null;
  lastAt: string | null;
  lastOk: boolean | null;
  lastError: string | null;
  files: BackupFile[];
  /** קוד השחזור עוד לא סומן "שמרתי". */
  recoveryPending: boolean;
}

export type StepStatus = "done" | "todo" | "later";

export interface SetupStep {
  id: string;
  label: string;
  line: string;
  status: StepStatus;
  go: Route;
  /** נבנה בשלב הבא: מוצג עם תג "בקרוב" ואפשר לדלג. */
  soon: boolean;
}

export interface SyncStatus {
  lastAt: string | null;
  lastResult: string | null;
  scheduled: boolean;
  scheduleError: string | null;
  restToday: string | null;
}

export interface UpdateStatus {
  version: string;
  state: "off" | "not-connected" | "idle" | "checking" | "downloading" | "ready" | "error";
  newVersion?: string;
  percent?: number;
  checkedAt?: string;
  error?: string;
}

export interface Attention {
  id: string;
  tone: "red" | "todo";
  text: string;
  count: number;
  go: Route;
  action: string;
}

export interface ConnectionsStatus {
  studioToken: boolean;
}

export interface FinanceApi {
  app: { state(): Promise<AppState>; activity(): void; onLocked(cb: () => void): () => void };
  security: {
    unlockHello(): Promise<void>;
    unlockPin(pin: string): Promise<void>;
    lock(): Promise<void>;
    setPin(pin: string): Promise<void>;
    setHello(on: boolean): Promise<void>;
    setLockMinutes(n: number): Promise<void>;
    audit(limit: number): Promise<AuditRow[]>;
  };
  backup: {
    status(): Promise<BackupStatus>;
    chooseFolder(): Promise<BackupStatus>;
    useSuggested(): Promise<BackupStatus>;
    now(): Promise<BackupStatus>;
    revealRecovery(): Promise<string>;
    confirmRecovery(): Promise<void>;
    restore(file: string, code?: string): Promise<void>;
    chooseRestoreFile(): Promise<string | null>;
  };
  setup: { steps(): Promise<SetupStep[]>; done(id: string): Promise<void>; later(id: string): Promise<void>; dismissed(): Promise<boolean>; dismiss(on: boolean): Promise<void> };
  sync: { status(): Promise<SyncStatus>; runNow(): Promise<SyncStatus>; reschedule(): Promise<SyncStatus> };
  updates: { status(): Promise<UpdateStatus>; check(): Promise<UpdateStatus>; install(): Promise<void>; onStatus(cb: (s: UpdateStatus) => void): () => void };
  connections: { status(): Promise<ConnectionsStatus>; setStudioToken(token: string): Promise<void>; clearStudioToken(): Promise<void> };
  attention(): Promise<Attention[]>;
}

declare global {
  interface Window {
    fin: FinanceApi;
  }
}
