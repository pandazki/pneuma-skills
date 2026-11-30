import { expect, test } from "bun:test";
import { sessionLinkKey } from "../types/session-link.js";

test("session links hash the exact UTF-8 registry id, including non-ASCII characters", () => {
  expect(sessionLinkKey("/作品/a b::slide")).toBe("a37bacefac5cda7ea49c2fb2cf4c1c8637565fa017a57582774f60f2400f9366");
});
