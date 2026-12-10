import { describe, expect, test } from "bun:test";
import { decodeApiKeys, encodeApiKeys } from "../share.js";

// The store's obfuscation key is derived from the home directory path, so a
// store written under one home and read under another must be reported, not
// decoded into garbage that then passes for a key (seen 2026-12-10: every key in
// a real store decoded to 69-73 bytes of binary, which the launcher showed as
// set and launches backfilled into workspaces, ending in a 401).

const HOME = "/Users/someone";
const OTHER_HOME = "/Users/someone-else";
const KEYS = {
  OPENROUTER_API_KEY: `sk-or-v1-${"0123456789abcdef".repeat(4)}`,
  FAL_KEY: "a1b2c3d4-e5f6-4711-8899-aabbccddeeff:0123456789abcdef0123456789abcdef",
};

describe("api key store", () => {
  test("keys written under a home read back under the same home", () => {
    const { keys, unreadable } = decodeApiKeys(encodeApiKeys(KEYS, HOME), HOME);
    expect(keys).toEqual(KEYS);
    expect(unreadable).toEqual([]);
  });

  test("the stored form is not the key itself", () => {
    const stored = encodeApiKeys(KEYS, HOME);
    expect(stored.OPENROUTER_API_KEY).not.toContain("sk-or");
  });

  test("keys written under another home are unreadable, not garbage", () => {
    const { keys, unreadable } = decodeApiKeys(encodeApiKeys(KEYS, OTHER_HOME), HOME);
    expect(keys).toEqual({});
    expect(unreadable.sort()).toEqual(["FAL_KEY", "OPENROUTER_API_KEY"]);
  });

  test("one unreadable entry leaves the readable ones alone", () => {
    const stored = { ...encodeApiKeys({ FAL_KEY: KEYS.FAL_KEY }, HOME), ...encodeApiKeys({ OPENROUTER_API_KEY: KEYS.OPENROUTER_API_KEY }, OTHER_HOME) };
    const { keys, unreadable } = decodeApiKeys(stored, HOME);
    expect(keys).toEqual({ FAL_KEY: KEYS.FAL_KEY });
    expect(unreadable).toEqual(["OPENROUTER_API_KEY"]);
  });

  test("entries that are not strings, or decode to nothing, are unreadable", () => {
    const { keys, unreadable } = decodeApiKeys({ A: 42, B: null, C: "" }, HOME);
    expect(keys).toEqual({});
    expect(unreadable).toEqual(["A", "B", "C"]);
  });

  test("non-ASCII text survives the round trip", () => {
    const { keys } = decodeApiKeys(encodeApiKeys({ NOTE: "clé-ключ-鍵" }, HOME), HOME);
    expect(keys.NOTE).toBe("clé-ключ-鍵");
  });
});
