import { createHash } from "node:crypto";

/** The path segment in pneuma://session/<key>, derived from the persisted registry id. */
export function sessionLinkKey(registryId: string): string {
  return createHash("sha256").update(registryId, "utf8").digest("hex");
}
