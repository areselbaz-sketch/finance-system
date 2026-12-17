import { Icon } from "../../Icons";

/** אריחי תמונת המצב. המספרים מגיעים בשלב 2 (מורנינג) ושלב 3 (בנקים). עד אז: תג "בקרוב". */
const TILES = [
  { icon: "arrowIn", label: "נכנס החודש", stage: "שלב 2" },
  { icon: "arrowOut", label: "יצא החודש", stage: "שלב 3" },
  { icon: "clock", label: "ממתין לתשלום", stage: "שלב 2" },
  { icon: "bank", label: "יתרות בנקים", stage: "שלב 3" },
  { icon: "target", label: "נשאר עד תקרת עוסק פטור", stage: "שלב 2" },
];

export function Tiles() {
  return (
    <div className="tiles" aria-label="תמונת מצב">
      {TILES.map((t, i) => (
        <div key={t.label} className={`tile soft-${(i % 3) + 1}`}>
          <Icon name={t.icon} size={24} />
          <span className="tile-label">{t.label}</span>
          <b className="tile-num">—</b>
          <span className="chip soon">בקרוב: {t.stage}</span>
        </div>
      ))}
    </div>
  );
}
