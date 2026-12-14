// The pose card fixes both the camera and the virtual grid. Keep prompt,
// budget, references and extraction filenames on the same shot list.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

export const root = fileURLToPath(new URL("../nb3/", import.meta.url));
export const MODEL = "google/gemini-nano-banana-3";
const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
export const { archetypes } = read("mannequins/MANNEQUIN_CATALOG.json");
export const { actions } = read("mannequins/actions/ACTIONS_CATALOG.json");
const { starters } = read("starters/STARTER_CATALOG.json");
const styles = starters.map(({ archetype, style, nb3Card }) => ({ archetype, style, nb3Card }));
for (const style of ["cn_xianxia_maple", "cn_xianxia_sister"]) {
  styles.push({ archetype: "studio_64", style, nb3Card: "starters/studio_64/" + style + "_nb3_card.png" });
}
export const catalog = { styles, actions: actions.map(({ id, enLabel, dirs, propScope }) => ({ id, enLabel, dirs, propScope })) };
const profiles = {
  chibi_32: "1.8 heads, 23-26 blocks tall, head about 11 blocks wide",
  cozy_48: "2.2 heads, 34-38 blocks tall, head about 13 blocks wide",
  studio_64: "2.7 heads, 54-59 blocks tall, head 17-19 blocks wide",
  heroic_128: "3.7 heads, 86-90 blocks tall, head about 21 blocks wide",
};
const face = (arch) => arch === "heroic_128" ? "Refined HD pixel eyes, delicate brows and subtle expression."
  : arch === "studio_64" ? "Jewel 2x3 coloured eyes with a single white catchlight pixel, cheek locks, no cartoon mouth or heavy eyebrows. Never dot eyes."
  : "Dark 1x2 vertical eyes, optional single pixel blush. No sclera, eyebrows or mouth.";
const plate = "Flat solid pure #FF00FF magenta background. Hard square pixel blocks, closed one-pixel coloured outlines, three or four flat tones per material. No blur, shadows on ground, text, grid lines, magenta accents, anti-aliasing, gradients or halo.";

export function designShot(arch, starter, brief) {
  const entry = styles.find((s) => s.archetype === arch && s.style === starter);
  if (!entry || !brief?.trim()) throw Error("Choose a matching --arch and --starter from catalog and give a --brief");
  return { card: join(root, entry.nb3Card), aspect: "1:1", resolution: "1K", name: "design",
    prompt: [
      "Redesign Image 1 as one original full-body pixel RPG character. Match its precise block size, silhouette scale, shading craft, stance and camera. Replace the entire costume, hair, colours and identity.",
      brief, profiles[arch], face(arch), plate,
    ].join("\n") };
}

const views = { S: "south, front towards camera", SE: "southeast, front-right three-quarter", E: "east, strict right profile",
  NE: "northeast, back-right three-quarter", N: "north, straight away" };
const prop = { uni_toast_tea: "small tea cup", uni_eat_bowl: "small bowl", uni_snack: "tiny snack" };

export function plan({ arch = "studio_64", action = "walk", perspective, note }) {
  if (!Object.hasOwn(archetypes, arch)) throw Error("Unknown --arch");
  const npc = actions.find((a) => a.id === action);
  if (!npc && !["walk", "idle", "run"].includes(action)) throw Error("Unknown --action. See catalog.");
  if (npc && arch !== "studio_64") throw Error("Everyday actions require studio_64");
  perspective ??= npc ? "action" : "iso8";
  if (npc ? perspective !== "action" : !["iso8", "topdown4"].includes(perspective)) throw Error("Incompatible --perspective and --action");
  const directions = npc ? (npc.dirs === 2 ? ["SE"] : ["SE", "NE"]) : perspective === "iso8" ? ["SE", "S", "E", "NE", "N"] : ["S", "E", "N"];
  const body = archetypes[arch];
  const parts = npc ? ["action"] : body.nb3Grid2x4 ? ["2x4"] : ["h0", "h1"];
  const shots = [];
  for (const direction of directions) for (const part of parts) {
    const card = join(root, npc ? npc["ref2Card" + direction] :
      ["mannequins", arch, perspective, "cards", "ref2_" + [action, direction, part].join("_") + ".png"].join("/"));
    if (!existsSync(card)) throw Error("Missing pose card " + card);
    const full = part === "2x4";
    const aspect = full ? "4:3" : "16:9";
    const grid = npc ? [128, 72] : full ? body.nb3Grid2x4 : body.nb3Grid;
    const previous = part === "h1" ? direction + "_h0" : undefined;
    const prompt = [
      previous ? "Continue Image 1 with frames 5-8 in the opposite stride shown by Image 2. Match the first half's exact scale, colours, clothing and pixel density." :
        "Dress every grey mannequin pose in Image 2 as the exact same character from Image 1. Copy identity and costume from Image 1, all positions, limb angles, scale, posture and foot contacts from Image 2.",
      (npc?.enLabel ?? action) + ", " + (perspective === "topdown4" ? "three-quarter top-down" : "2:1 isometric") + ", facing " + views[direction] + ".",
      full ? "Exactly 8 poses, 2 rows of 4. Read left to right, frames 1-4 above 5-8. Follow the second row's opposite stride." : "Exactly four poses in one horizontal row.",
      "Output " + aspect + " on Image 2's EXACT coarse " + grid.join("x") + " virtual grid. " + (npc ? "Use the mannequin's own height and hand gesture." : profiles[arch]) + ". Keep clear magenta gutters. Each pose stays in its own slot.",
      "Bright silver marks the character's right limbs and deep slate the left. Follow their swap. Animate head, shoulders, neck and hair as a connected spine following the weight shift. Let coat hems part at the leading knee. Contrast ankles, boots and hem.",
      npc && "Draw only the character" + (npc.propScope === "handheld" ? " holding only a " + prop[action] : " without any props") + ". No scenery, beds, tables, seats or other furniture.",
      direction.startsWith("N") ? "BACK VIEW ONLY. Back of hair and clothing. ZERO eyes, ZERO face." : face(arch),
      plate, note,
    ].filter(Boolean).join("\n");
    shots.push({ name: direction + "_" + part, part, direction, previous, card, prompt, resolution: "2K", aspect });
  }
  return { model: MODEL, arch, perspective, action, pilot: directions[0], directions, shots, fps: ({ walk: 9, idle: 6, run: 12 })[action] ?? 5 };
}
