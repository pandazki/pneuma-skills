import { expect, test } from "bun:test";
import { loadDeck } from "../domain.js";
import { findSlideContent, findSlideTheme, resolveDeckPrefix, slideAssetBase } from "../viewer/deck-files.js";

const slide = "slides/one.html";
function filesFor(prefix: string) {
  const base = prefix ? prefix + "/" : "";
  return [
    {
      path: base + "manifest.json",
      content: JSON.stringify({ title: prefix, slides: [{ file: slide, title: "One" }] }),
    },
    { path: base + slide, content: `<img alt="${prefix}" src="assets/one.jpg">` },
  ];
}

test("a restored deck resolves its slide HTML and relative images before content-set selection", () => {
  const files = [...filesFor("exhibition #1"), ...filesFor("second")];
  const deck = loadDeck(files);
  const prefix = resolveDeckPrefix(deck, null);
  expect(findSlideContent(files, slide, prefix)).toContain('alt="exhibition #1"');
  const base = new URL("/content/" + slideAssetBase(prefix), "http://localhost");
  expect(new URL("assets/one.jpg", base).pathname).toBe("/content/exhibition%20%231/assets/one.jpg");

  expect(resolveDeckPrefix(deck, "second")).toBe("second");
  expect(resolveDeckPrefix(deck, "removed")).toBe(prefix);
  expect(findSlideContent(files, slide, "")).toBe("");
});

test("root and selected manifests keep their own files when relative names overlap", () => {
  const files = [...filesFor("nested/deck"), ...filesFor("")];
  const deck = loadDeck(files);
  const root = resolveDeckPrefix(deck, null);
  expect(root).toBe("");
  expect(slideAssetBase(root)).toBe("");
  expect(findSlideContent(files, slide, root)).toContain('alt=""');
  expect(resolveDeckPrefix(deck, "removed")).toBe(root);
  const nested = resolveDeckPrefix(deck, "nested/deck");
  expect(slideAssetBase(nested)).toBe("nested/deck/");
  expect(findSlideContent(files, slide, nested)).toContain('alt="nested/deck"');
  expect(resolveDeckPrefix(null, "nested/deck")).toBe("nested/deck");
});

test("a deck without a theme can share the root theme without borrowing a sibling's", () => {
  const sibling = { path: "second/theme.css", content: ".second {}" };
  const root = { path: "theme.css", content: ".shared {}" };
  expect(findSlideTheme([sibling], "first")).toBe("");
  expect(findSlideTheme([sibling, root], "first")).toBe(root.content);
  expect(findSlideTheme([sibling, root], "")).toBe(root.content);
  expect(findSlideTheme([sibling, root], "second")).toBe(sibling.content);
});
