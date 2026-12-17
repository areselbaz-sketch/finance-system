import { SETTINGS_SECTIONS } from "../../../../shared/routes";
import { Icon } from "../../Icons";
import { Tip } from "../../ui/Tip";
import { useGo } from "../../ui/nav";

/** הגדרות כאריחים בקבוצות: סמל, שם ושורת הסבר. כל אריח פותח את הסעיף בכתובת משלו. */
export function SettingsHome() {
  const go = useGo();
  const groups = [...new Set(SETTINGS_SECTIONS.map((s) => s.group))];
  return (
    <div className="set-groups">
      {groups.map((g) => (
        <section key={g} className="set-group">
          <h2>{g}</h2>
          <div className="set-tiles">
            {SETTINGS_SECTIONS.filter((s) => s.group === g).map((s) => (
              <Tip key={s.id} text={`פותח: ${s.label}`} block>
                <button type="button" className="set-tile" onClick={() => go({ tab: "settings", sub: s.id })}>
                  <span className="set-icon">
                    <Icon name={s.icon} size={24} />
                  </span>
                  <b>{s.label}</b>
                  <span className="mute small">{s.line}</span>
                </button>
              </Tip>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
