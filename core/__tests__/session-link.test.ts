import { expect, test } from "bun:test";
import { parseSessionLinkTarget, sessionLinkKey } from "../types/session-link.js";

test("session links hash the exact UTF-8 registry id, including non-ASCII characters", () => {
  expect(sessionLinkKey("/作品/a b::slide")).toBe("a37bacefac5cda7ea49c2fb2cf4c1c8637565fa017a57582774f60f2400f9366");
});

test("session generations are optional positive decimal millisecond values", () => {
  const key = sessionLinkKey("/abc::doc");
  expect(parseSessionLinkTarget(key)).toEqual({ key, createdAt: null });
  expect(parseSessionLinkTarget(key + ".1743633467123")).toEqual({ key, createdAt: 1743633467123 });
  for (const suffix of [".0", ".01", ".-1", ".1.5", ".9007199254740992", "/1", "?t=1"]) {
    expect(parseSessionLinkTarget(key + suffix)).toBeNull();
  }
});
