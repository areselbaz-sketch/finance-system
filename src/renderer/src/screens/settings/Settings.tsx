import type { AppState } from "../../../../shared/api";
import { Backup } from "./Backup";
import { Connections } from "./Connections";
import { Security } from "./Security";
import { SettingsHome } from "./SettingsHome";
import { Setup } from "./Setup";
import { Soon } from "./Soon";
import { Version } from "./Version";

/** מחבר בלבד: כל סעיף בקובץ משלו. */
export function Settings({ sub, state, refresh, reopenSetup }: { sub?: string; state: AppState; refresh: () => void; reopenSetup: () => void }) {
  switch (sub) {
    case "security":
      return <Security state={state} refresh={refresh} />;
    case "backup":
      return <Backup />;
    case "connections":
      return <Connections />;
    case "setup":
      return <Setup onReopen={reopenSetup} />;
    case "version":
      return <Version />;
    case "categories":
    case "alerts":
      return <Soon id={sub} />;
    default:
      return <SettingsHome />;
  }
}
