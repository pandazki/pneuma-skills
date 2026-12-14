/**
 * The native strips use nb3-pixel-character-craft's engine coordinates.
 * All directions in Sprite's sidecar still use the regular facing names.
 * This module is also read by the viewer, so keep it independent of disk.
 */
export const NB3_FACING = {
  S: "front", SE: "front-right", E: "right", NE: "back-right",
  N: "back", NW: "back-left", W: "left", SW: "front-left",
};

export const NB3_ARCHETYPES = {
  chibi_32: { cell: 32, footY: 27 },
  cozy_48: { cell: 48, footY: 40 },
  studio_64: { cell: 64, footY: 58 },
  heroic_128: { cell: 128, footY: 110 },
};

export const NB3_PERSPECTIVES = {
  iso8: Object.keys(NB3_FACING),
  topdown4: ["S", "E", "N", "W"],
  action: ["SE", "SW", "NE", "NW"],
};

/** The westward views which the assembler can derive for free. */
export const NB3_MIRROR_OF = { NW: "NE", W: "E", SW: "SE" };

export function validateNb3Row(value) {
  const { action, direction, perspective, archetype, mirroredFrom } = value ?? {};
  if (typeof archetype !== "string" || !Object.hasOwn(NB3_ARCHETYPES, archetype)) {
    throw Error("expected a Nano Banana 3 archetype (" + Object.keys(NB3_ARCHETYPES).join(", ") + ")");
  }
  if (typeof perspective !== "string" || !Object.hasOwn(NB3_PERSPECTIVES, perspective)) {
    throw Error("expected a perspective of iso8, topdown4 or action");
  }
  if (!NB3_PERSPECTIVES[perspective].includes(direction)) {
    throw Error("invalid direction for " + perspective + ", expected " + NB3_PERSPECTIVES[perspective].join(", "));
  }
  if (perspective === "action") {
    if (archetype !== "studio_64" || typeof action !== "string" || !/^uni_[a-z0-9_]+$/.test(action)) {
      throw Error("an everyday action needs studio_64 and a uni_ action ID");
    }
  } else if (!["idle", "walk", "run"].includes(action)) {
    throw Error("expected an action of idle, walk or run");
  }
  if (mirroredFrom !== undefined && (!NB3_MIRROR_OF[direction] || typeof mirroredFrom !== "string" || !mirroredFrom.trim())) {
    throw Error("only NW, W or SW can be mirrored from a canonical motion");
  }
  return { action, direction, perspective, archetype, ...(mirroredFrom ? { mirroredFrom } : {}) };
}
