import type { BackupStatus, SyncStatus } from "../../../../shared/api";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "עוד לא");

/** מצב המערכת: גיבוי אחרון וסנכרון אחרון, עם קישור לכל אחד. */
export function Health({ backup, sync }: { backup: BackupStatus; sync: SyncStatus }) {
  const go = useGo();
  const items = [
    { icon: "shield", label: "גיבוי אחרון", value: backup.folder ? `${when(backup.lastAt)}${backup.lastOk === false ? " (נכשל)" : ""}` : "לא נבחרה תיקייה", bad: !backup.folder || backup.lastOk === false, to: { tab: "settings", sub: "backup" } as const, tip: "פותח את הגדרות הגיבוי" },
    { icon: "refresh", label: "סנכרון אחרון", value: sync.restToday ? `היום ${sync.restToday}, בלי סנכרון` : when(sync.lastAt), bad: Boolean(sync.scheduleError), to: { tab: "settings", sub: "connections" } as const, tip: "פותח את החיבורים והסנכרון" },
  ];
  return (
    <div className="health">
      {items.map((i) => (
        <Tip key={i.label} text={i.tip} block>
          <button type="button" className={`health-item${i.bad ? " bad" : ""}`} onClick={() => go(i.to)}>
            <Icon name={i.icon} />
            <span className="mute">{i.label}</span>
            <b>{i.value}</b>
          </button>
        </Tip>
      ))}
    </div>
  );
}
