import { useState } from "react";
import { gregorianDate, hebrewDate } from "../../../shared/hebdate";
import { Tip } from "./Tip";

/** תאריך עברי ולועזי יחד, העברי מודגש. לחיצה מחליפה איזה מודגש, והבחירה נשמרת. */
export function DateLine({ date = new Date() }: { date?: Date }) {
  const [heb, setHeb] = useState(() => localStorage.getItem("datePrimary") !== "greg");
  const flip = () => {
    localStorage.setItem("datePrimary", heb ? "greg" : "heb");
    setHeb(!heb);
  };
  const a = heb ? hebrewDate(date) : gregorianDate(date);
  const b = heb ? gregorianDate(date) : hebrewDate(date);
  return (
    <Tip text="לחיצה מחליפה בין התאריך העברי ללועזי">
      <button type="button" className="dateline" onClick={flip}>
        <b>{a}</b> <span className="mute">{b}</span>
      </button>
    </Tip>
  );
}
