import { createHash } from "node:crypto";

/** The key in pneuma://session/<key>[.<createdAt>], derived from the persisted registry id. */
export function sessionLinkKey(registryId: string): string {
  return createHash("sha256").update(registryId, "utf8").digest("hex");
}

/** Plain keys address legacy registrations. A timestamp pins a specific generation at that location. */
export function parseSessionLinkTarget(target: string): { key: string; createdAt: number | null } | null {
  const match = /^([a-f0-9]{64})(?:\.([1-9][0-9]{0,15}))?$/.exec(target);
  if (!match) return null;
  const createdAt = match[2] === undefined ? null : Number(match[2]);
  if (createdAt !== null && !Number.isSafeInteger(createdAt)) return null;
  return { key: match[1]!, createdAt };
}
