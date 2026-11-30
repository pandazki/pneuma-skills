import type { ViewerFileContent } from "../../../core/types/viewer-contract.js";
import type { Deck } from "../domain.js";

/** Resolve the manifest directory once so every asset uses the displayed deck. */
export function resolveDeckPrefix(deck: Deck | null, requested: string | null): string {
  if (!deck) return requested ?? "";
  const manifests = deck.byContentSet;
  if (requested && Object.hasOwn(manifests, requested)) return requested;
  if (Object.hasOwn(manifests, "")) return "";
  return Object.keys(manifests)[0] ?? requested ?? "";
}

export function findSlideContent(
  files: readonly ViewerFileContent[],
  path: string,
  contentSet?: string | null,
): string {
  const fullPath = contentSet ? `${contentSet}/${path}` : path;
  return files.find((file) => file.path === fullPath)?.content ?? "";
}

export function findSlideTheme(files: readonly ViewerFileContent[], prefix: string): string {
  const path = prefix ? `${prefix}/theme.css` : "theme.css";
  return files.find((file) => file.path === path)?.content
    ?? files.find((file) => file.path === "theme.css")?.content
    ?? "";
}

/** URL-encode individual directories and keep the trailing slash for relative assets. */
export function slideAssetBase(prefix: string): string {
  return prefix ? prefix.split("/").map(encodeURIComponent).join("/") + "/" : "";
}

/** Captures resolve relative images with URL(), which requires an absolute base. */
export function slideAssetHref(contentBase: string): string {
  const origin = import.meta.env.DEV
    ? `http://${location.hostname}:${import.meta.env.VITE_API_PORT || "17007"}`
    : location.origin;
  return `${origin}/content/${contentBase}`;
}
