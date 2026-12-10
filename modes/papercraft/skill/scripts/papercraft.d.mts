/**
 * Types for `papercraft.mjs` — the project scaffold, its checks and the kit pin.
 */
export declare const KIT: Readonly<{ upstream: string; version: string; commit: string; bridge: number }>;
export declare const KINDS: readonly ["3d", "2d"];
export declare const HARNESS: Readonly<Record<"3d" | "2d", { file: string; template: string }>>;
/** "W:H" or an exact "WxH" size; domain.ts holds the same rule. */
export declare const FORMAT_RE: RegExp;
/** Problems with a parsed papercraft.json; empty when it is valid. */
export declare function validateProjectJson(json: unknown): string[];
/** What index.html must contain for the viewer to drive it. Returns problems. */
export declare function checkIndexHtml(html: string, kind: "3d" | "2d"): string[];
