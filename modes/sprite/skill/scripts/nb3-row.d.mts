import type { SheetDirection } from "./sheet-prompt.mjs";

export type NB3Direction = "S" | "SE" | "E" | "NE" | "N" | "NW" | "W" | "SW";
export type NB3Archetype = "chibi_32" | "cozy_48" | "studio_64" | "heroic_128";
export type NB3Perspective = "iso8" | "topdown4" | "action";

export declare const NB3_FACING: Record<NB3Direction, SheetDirection>;
export declare const NB3_ARCHETYPES: Record<NB3Archetype, { cell: number; footY: number }>;
export declare const NB3_PERSPECTIVES: Record<NB3Perspective, NB3Direction[]>;
export declare const NB3_MIRROR_OF: Partial<Record<NB3Direction, NB3Direction>>;

export interface NB3Row {
  action: string;
  direction: NB3Direction;
  archetype: NB3Archetype;
  perspective: NB3Perspective;
  mirroredFrom?: string;
}

export declare function validateNb3Row(value: unknown): NB3Row;
