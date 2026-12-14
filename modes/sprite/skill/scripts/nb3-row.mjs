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

/**
 * Resolve row ownership both before overwriting any files and when admitting
 * a saved run into project.json. A mirror is derived frame for frame from an
 * existing motion, never directly from that motion's paid source images.
 */
export function nb3RowPlan(doc, name, row, inputs, fps) {
  const nb3 = validateNb3Row(row);
  const { cell, footY } = NB3_ARCHETYPES[nb3.archetype];
  const count = nb3.perspective === "action" ? 4 : 8;
  const motion = doc.sprite.motions.find(m => m.id === name);
  if (!motion || motion.kind) throw Error("add a sprite motion first for " + name);
  if (motion.direction && motion.direction !== NB3_FACING[nb3.direction]) {
    throw Error(name + " faces " + motion.direction + ", expected " + NB3_FACING[nb3.direction]);
  }
  if (!Number.isFinite(fps) || fps < 1) throw Error("a positive frame rate is required");
  if (nb3.mirroredFrom) {
    if (inputs !== undefined) throw Error("use --mirrored-from alone, without --inputs");
    if (doc.sprite.character?.asymmetric) throw Error("cannot mirror an asymmetric character, draw this facing separately");
    const source = doc.sprite.motions.find(m => m.id === nb3.mirroredFrom);
    if (!source || source.id === name || source.status !== "ready" || source.frames?.length !== count ||
        source.nb3?.direction !== NB3_MIRROR_OF[nb3.direction] || source.nb3.mirroredFrom ||
        source.nb3.action !== nb3.action || source.nb3.archetype !== nb3.archetype ||
        source.nb3.perspective !== nb3.perspective || source.fps !== fps || !source.loop) {
      throw Error("expected an existing matching " + NB3_MIRROR_OF[nb3.direction] + " motion to mirror at " + fps + " fps");
    }
    // Frame IDs are reused when reimporting. A saved mirror report must
    // still describe this generation of its source at registration time.
    const sourceStamps = source.frames.map(id => doc.assets.find(a => a.id === id)?.createdAt);
    if (!sourceStamps.every(Number.isFinite)) throw Error("missing registered source frames for " + source.id);
    return { nb3, cell, footY, count, source, sourceStamps };
  }
  if (!Array.isArray(inputs) || !inputs.length || inputs.length > 2 || new Set(inputs).size !== inputs.length) {
    throw Error("--inputs needs the raw image asset ID or two distinct half-strip IDs");
  }
  for (const id of inputs) {
    const asset = doc.assets.find(a => a.id === id);
    if (!asset || asset.type !== "image" || (asset.status && asset.status !== "ready") || !asset.uri ||
        motion.frames?.includes(id) || [motion.sheet, motion.sheetAlpha, motion.gif, motion.webp].includes(id)) {
      throw Error("expected a ready input image asset, got '" + id + "'");
    }
  }
  return { nb3, cell, footY, count };
}
