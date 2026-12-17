import { describe, expect, it } from "vitest";
import { helloScript, parseHello } from "../src/main/security/hello";
import { makePin, PinThrottle, pinMatches, weakPin } from "../src/main/security/pin";
import { Session } from "../src/main/security/session";

describe("pin", () => {
  it("stores only a salted hash and checks it", () => {
    const rec = makePin("284913");
    expect(JSON.stringify(rec)).not.toContain("284913");
    expect(pinMatches(rec, "284913")).toBe(true);
    expect(pinMatches(rec, "284914")).toBe(false);
  });

  it("rejects weak codes", () => {
    for (const p of ["12345", "111111", "123456", "987654", "12a456"]) expect(weakPin(p)).toBe(true);
    expect(weakPin("284913")).toBe(false);
    expect(() => makePin("000000")).toThrow(/PIN_WEAK/);
  });

  it("waits after 5 wrong tries", () => {
    let t = 0;
    const th = new PinThrottle(() => t);
    for (let i = 0; i < 5; i++) th.failed();
    expect(() => th.check()).toThrow(/PIN_LOCKED_OUT/);
    t += 61_000;
    expect(() => th.check()).not.toThrow();
  });
});

describe("session", () => {
  it("starts locked and locks after inactivity", () => {
    let t = 0;
    let locks = 0;
    const s = new Session(() => 10, () => locks++, () => t);
    expect(s.isLocked()).toBe(true);
    s.unlock();
    t += 9 * 60_000;
    s.tick();
    expect(s.isLocked()).toBe(false);
    s.touch();
    t += 11 * 60_000;
    s.tick();
    expect(s.isLocked()).toBe(true);
    expect(locks).toBe(1);
  });
});

describe("windows hello", () => {
  it("reads the PowerShell result", () => {
    expect(parseHello("result:Verified")).toBe("ok");
    expect(parseHello("result:Canceled")).toBe("canceled");
    expect(parseHello("unavailable:NotConfiguredForUser")).toBe("unavailable");
  });

  it("escapes the message", () => {
    expect(helloScript("it's")).toContain("'it''s'");
    expect(helloScript("x")).toContain("UserConsentVerifier");
  });
});
