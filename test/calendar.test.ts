import { describe, expect, it } from "vitest";
import { gregorianDate, hebrewDate, hebrewNumeral } from "../src/shared/hebdate";
import { restDayName } from "../src/shared/restdays";
import { missedToday, schtasksArgs, TASK_NAME } from "../src/main/schedule/task";

describe("hebrew date", () => {
  it("writes numbers in letters", () => {
    expect(hebrewNumeral(1)).toBe("א׳");
    expect(hebrewNumeral(15)).toBe("ט״ו");
    expect(hebrewNumeral(16)).toBe("ט״ז");
    expect(hebrewNumeral(26)).toBe("כ״ו");
    expect(hebrewNumeral(787)).toBe("תשפ״ז");
  });

  it("shows both calendars", () => {
    const d = new Date("2026-12-17T10:00:00Z");
    expect(hebrewDate(d)).toMatch(/בטבת תשפ״ז$/);
    expect(gregorianDate(d)).toBe("17.12.2026");
  });
});

describe("rest days", () => {
  it("knows Shabbat and holidays (Israel)", () => {
    expect(restDayName(new Date("2026-12-19T07:00:00+02:00"))).toBe("שבת");
    expect(restDayName(new Date("2026-12-17T07:00:00+02:00"))).toBeNull();
    // ראש השנה תשפ"ז: 12.9.2026, יום כיפור: 21.9.2026
    expect(restDayName(new Date("2026-09-21T07:00:00+03:00"))).toBe("חג");
    // פסח תשפ"ז: 22.4.2027
    expect(restDayName(new Date("2027-04-22T07:00:00+03:00"))).toBe("חג");
    // חול המועד אינו חג
    expect(restDayName(new Date("2027-04-25T07:00:00+03:00"))).toBeNull();
  });
});

describe("daily task", () => {
  it("builds the schtasks command", () => {
    const a = schtasksArgs("C:\\Program Files\\x\\app.exe");
    expect(a).toContain(TASK_NAME);
    expect(a.at(-1)).toBe('"C:\\Program Files\\x\\app.exe" --sync');
    expect(a).toContain("07:00");
  });

  it("knows when today's sync was missed", () => {
    const now = new Date(2026, 11, 17, 9, 0);
    expect(missedToday(null, now)).toBe(true);
    expect(missedToday(new Date(2026, 11, 17, 7, 1).toISOString(), now)).toBe(false);
    expect(missedToday(new Date(2026, 11, 16, 7, 1).toISOString(), now)).toBe(true);
    expect(missedToday(null, new Date(2026, 11, 17, 6, 0))).toBe(false);
  });
});
