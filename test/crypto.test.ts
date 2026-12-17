import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { decrypt, encrypt, hasMagic, newKey } from "../src/main/crypto/aes";
import { Vault } from "../src/main/crypto/vault";
import { fakeProtector, tmpDir } from "./helpers";

describe("aes", () => {
  it("round-trips and rejects a wrong key or a changed byte", () => {
    const k = newKey();
    const enc = encrypt("TEST01", k, Buffer.from("שלום"));
    expect(hasMagic("TEST01", enc)).toBe(true);
    expect(decrypt("TEST01", k, enc).toString()).toBe("שלום");
    expect(() => decrypt("TEST01", newKey(), enc)).toThrow();
    const bad = Buffer.from(enc);
    bad[bad.length - 1]! ^= 1;
    expect(() => decrypt("TEST01", k, bad)).toThrow();
  });
});

describe("vault", () => {
  it("keeps secrets only in protected files", () => {
    const dir = tmpDir();
    const v = new Vault(dir, fakeProtector());
    v.set("studio-token", "secret-value-123");
    expect(v.get("studio-token")).toBe("secret-value-123");
    expect(fs.readFileSync(path.join(dir, "studio-token.bin")).toString()).not.toContain("secret-value");
    const k1 = v.key("data-key", newKey);
    expect(v.key("data-key", newKey).equals(k1)).toBe(true);
    v.remove("studio-token");
    expect(v.has("studio-token")).toBe(false);
  });

  it("reports KEY_UNAVAILABLE when Windows encryption is off", () => {
    const v = new Vault(tmpDir(), fakeProtector(false));
    expect(() => v.set("x", "y")).toThrow(/KEY_UNAVAILABLE/);
  });

  it("rejects odd secret names", () => {
    expect(() => new Vault(tmpDir(), fakeProtector()).get("../x")).toThrow();
  });
});
