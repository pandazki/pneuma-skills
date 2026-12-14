/** One direction is one real motion. The compass only changes which id the
 * existing player follows, so downloads, locator cards and the playhead agree. */
import { useMemo } from "react";
import type { CharacterProject, Motion } from "../domain.js";
import { NB3_FACING, NB3_PERSPECTIVES, type NB3Direction, type NB3Row } from "../skill/scripts/nb3-row.mjs";
import { hasGeneratingVideo } from "./metrics.js";
import { atlasGeometry } from "./atlas.js";
import { contentUrl } from "./urls.js";
import type { SpriteStrings } from "./strings.js";

export interface PixelAction {
  id: string;
  row: NB3Row;
  /** Declaration order sets the default facing for a partial group. */
  faces: Map<NB3Direction, Motion>;
}

export function pixelActions(motions: Motion[]): PixelAction[] {
  const actions: PixelAction[] = [];
  for (const motion of motions) {
    const row = motion.nb3;
    if (!row) continue;
    // Two takes of a direction must both remain reachable.
    let action = actions.find(({ row: other, faces }) =>
      row.action === other.action && row.perspective === other.perspective &&
      row.archetype === other.archetype && !faces.has(row.direction));
    if (!action) {
      action = { id: motion.id, row, faces: new Map() };
      actions.push(action);
    }
    action.faces.set(row.direction, motion);
  }
  return actions;
}

const COMPASS = ["NW", "N", "NE", "W", null, "E", "SW", "S", "SE"] as const;
const SHORTCUT: Record<NB3Direction, string> = {
  NW: "Q", N: "W", NE: "E", W: "A", E: "D", SW: "Z", S: "S", SE: "C",
};

export function facingShortcut(event: KeyboardEvent, action: PixelAction): Motion | undefined {
  if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey ||
    event.ctrlKey || event.metaKey || event.shiftKey) return;
  const key = event.key.toUpperCase();
  const direction = COMPASS.find((dir) => dir && SHORTCUT[dir] === key);
  return direction ? action.faces.get(direction) : undefined;
}

function needsAttention(motion: Motion) {
  return !!motion.inspect?.warnings.length && !motion.inspect.acknowledged;
}

export function PixelActionRow({ action, active, selected, onSelect, t }: {
  action: PixelAction;
  active: boolean;
  selected?: NB3Direction;
  onSelect: (id: string) => void;
  t: SpriteStrings;
}) {
  const motions = [...action.faces.values()];
  const target = (selected && action.faces.get(selected)) ?? motions.find((m) => m.status === "ready") ?? motions[0];
  const warn = motions.some(needsAttention);
  const busy = motions.some((m) => m.status === "generating" || m.status === "processing" || hasGeneratingVideo(m));
  const failed = motions.some((m) => m.status === "failed");
  return (
    <li>
      <button
        type="button"
        data-sprite-action={action.row.action}
        aria-pressed={active}
        onClick={() => onSelect(target.id)}
        title={target.label}
        className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
          active ? "border-cc-primary/60 bg-cc-primary/10 text-cc-primary" : "border-cc-border/60 hover:border-cc-muted/60 hover:bg-cc-hover"
        }`}
      >
        <span className="min-w-0 flex-1 truncate font-medium">{t.pixelActions[action.row.action] ?? target.label}</span>
        {failed || warn || busy ? (
          <span className={`size-1.5 shrink-0 rounded-full ${failed ? "bg-cc-error" : warn ? "bg-cc-warning" : "bg-cc-primary motion-safe:animate-pulse"}`} />
        ) : null}
        <span className="text-[10px] tabular-nums text-cc-muted">{t.facingCount(motions.length)}</span>
      </button>
    </li>
  );
}

interface FacingProps {
  project: CharacterProject;
  imageVersion: number;
  action: PixelAction;
  selected: NB3Direction;
  frame: number;
  onTurn: (target: Motion) => void;
  t: SpriteStrings;
  compact?: boolean;
}

export function PixelCompass({ project, imageVersion, action, selected, frame, onTurn, t, compact }: FacingProps) {
  const directions = NB3_PERSPECTIVES[action.row.perspective];
  const slots = compact ? directions : COMPASS;
  const strips = useMemo(() => {
    // A native strip is exactly one packed row. Crop that row in sync with
    // the playhead instead of asking for a different image on every tick.
    const result = new Map<NB3Direction, { url: string; count: number }>();
    for (const [direction, motion] of action.faces) {
      const geometry = atlasGeometry(project, motion);
      const sheet = motion.sheet && project.assetsById.get(motion.sheet);
      if (sheet && sheet.uri && geometry.trusted && geometry.rows === 1 && geometry.cols === motion.frames.length) {
        result.set(direction, { url: contentUrl(project.contentSet, sheet.uri, imageVersion), count: geometry.cols });
      }
    }
    return result;
  }, [action, imageVersion, project]);

  return (
    <section className={compact ? "shrink-0 border-b border-cc-border px-2 py-1" : "shrink-0"}>
      {!compact && (
        <h2 className="flex items-center justify-between px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
          {t.facings}
          <span className="font-mono font-normal tracking-normal" title={t.facingKeys}>{t.pixelPerspective[action.row.perspective]}</span>
        </h2>
      )}
      <div
        role="group"
        aria-label={t.facings}
        className={compact ? "mx-auto flex max-w-md gap-1" : "grid grid-cols-3 gap-1.5"}
      >
        {slots.map((direction) => {
          if (!direction) {
            return (
              <div key="center" className="flex flex-col items-center justify-center text-cc-muted" title={t.facingKeys}>
                <svg viewBox="0 0 24 24" className="mb-1 size-6 text-cc-primary" aria-hidden>
                  <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" opacity=".3" />
                  <g transform={`rotate(${["N", "NE", "E", "SE", "S", "SW", "W", "NW"].indexOf(selected) * 45} 12 12)`}>
                    <path d="M12 3 16 12H8Z" fill="currentColor" />
                    <path d="M12 21 16 12H8Z" fill="currentColor" opacity=".35" />
                  </g>
                </svg>
                <span className="font-mono text-[11px] text-cc-fg">{selected}</span>
              </div>
            );
          }
          if (!directions.includes(direction)) return <div key={direction} />;
          const motion = action.faces.get(direction);
          const active = direction === selected;
          const strip = strips.get(direction);
          const title = [t.directionTitle[NB3_FACING[direction]], motion ? t.status[motion.status] : t.missingAsset,
            motion?.nb3?.mirroredFrom && t.mirroredFrom(motion.nb3.mirroredFrom)].filter(Boolean).join(" · ");
          return (
            <button
              key={direction}
              type="button"
              data-sprite-facing={direction}
              disabled={!motion}
              onClick={() => motion && onTurn(motion)}
              aria-pressed={active}
              aria-label={title}
              aria-keyshortcuts={SHORTCUT[direction]}
              title={`${title} (${SHORTCUT[direction]})`}
              className={`relative flex min-w-0 items-center justify-center overflow-hidden rounded-lg border font-mono text-[10px] transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 disabled:cursor-default disabled:border-dashed disabled:opacity-40 ${
                compact ? "h-8 flex-1 gap-1" : "aspect-square"
              } ${active ? "border-cc-primary bg-cc-primary/10 text-cc-primary" : "border-cc-border bg-cc-bg/50 text-cc-muted enabled:hover:border-cc-primary/60 enabled:hover:text-cc-fg"}`}
            >
              {strip && !compact ? (
                <span className="size-full max-h-16 max-w-16" style={{
                  backgroundImage: `url("${strip.url}")`, backgroundSize: `${strip.count * 100}% 100%`,
                  backgroundPosition: `${100 * (frame % strip.count) / Math.max(1, strip.count - 1)}% 0`,
                  imageRendering: "pixelated",
                }} />
              ) : direction}
              {motion && !compact && strip ? (
                <kbd className="absolute bottom-0.5 left-0.5 rounded-sm bg-cc-bg/80 px-0.5 text-[9px]">{SHORTCUT[direction]}</kbd>
              ) : null}
              {motion && (motion.status !== "ready" || needsAttention(motion) || !strip) ? (
                <span className={`absolute right-1 top-1 size-1.5 rounded-full ${motion.status === "failed" ? "bg-cc-error" : "bg-cc-warning"}`} />
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
