export type Ink = { name: string; hex: string };
export type Palette = { name: string; colors: Ink[] };
export type Book = { palettes: Palette[] };

export const validHex = (s: string) => /^#[0-9a-f]{6}$/i.test(s);
const named = (item: any) => typeof item?.name === "string" && item.name.trim();

export function parse(raw: string): Book {
  let book;
  try {
    book = JSON.parse(raw);
  } catch {
    throw Error("Check the JSON syntax in palettes.json.");
  }
  if (!Array.isArray(book?.palettes) || !book.palettes.length)
    throw Error("Add a palette to the palettes array in palettes.json.");
  for (const [index, p] of book.palettes.entries()) {
    if (!named(p) || !Array.isArray(p.colors) || p.colors.length < 2 || p.colors.length > 8)
      throw Error(`Palette ${index + 1} needs a name and 2–8 colors.`);
    for (const [i, c] of p.colors.entries())
      if (!named(c) || typeof c.hex !== "string" || !validHex(c.hex))
        throw Error(`Palette ${index + 1}, color ${i + 1} needs a name and a #RRGGBB value.`);
  }
  return book;
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const lettering = (hex: string) =>
  contrast(hex, "#000000") >= contrast(hex, "#FFFFFF") ? "#000000" : "#FFFFFF";
