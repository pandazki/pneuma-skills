/**
 * The left rail: who this character is made of.
 *
 * Two lists, both in DECLARED order — the sidecar's order is the agent's
 * order, and sorting either one here would quietly disagree with every
 * `<viewer-locator>` card and every "the third motion" in the conversation.
 *
 * The rail is also where a motion's trouble is visible without opening it:
 * the status chip, a "video" chip when the frames were sampled out of a clip
 * rather than drawn as a sheet, a dot while a clip of it is still rendering,
 * and — when `motion.inspect` came back with something to say — an amber
 * warning mark. That report is the cheap deterministic channel: the user
 * should not have to play a motion to find out the pipeline flagged it.
 * A warning the agent ACKNOWLEDGED is dimmed rather than dropped: the numbers
 * stay true, but a mark that stays loud after somebody looked at it and gave
 * a reason is how three sessions in a row ended with an agent saying "not a
 * defect" beside an alarm nobody could turn off.
 *
 * Transitions — the clips between loops, made for the `.riv` — are a third
 * list after the motions (`railGroups` says why), each named by the two loops
 * it joins, and an end that does not land is marked the way an open seam is.
 */

import { Fragment } from "react";

import type { CharacterProject, Motion, MotionStatus } from "../domain.js";
import { resolveAssetUri } from "../domain.js";
import { BreathIcon, BridgeIcon, FilmIcon, LoopIcon, WarnIcon } from "./icons.js";
import { hasGeneratingVideo, joinVerdict } from "./metrics.js";
import { labelNamesDirection, motionLabel, railGroups } from "./panel.js";
import { PixelActionRow, type PixelAction } from "./PixelDirections.js";
import type { Look } from "./showpieces.js";
import type { SpriteStrings } from "./strings.js";
import { contentUrl } from "./urls.js";

const STATUS_STYLE: Record<MotionStatus, string> = {
  planned: "border-cc-border text-cc-muted",
  generating: "border-cc-primary/40 text-cc-primary",
  processing: "border-cc-primary/40 text-cc-primary",
  ready: "border-cc-success/40 text-cc-success",
  failed: "border-cc-error/50 text-cc-error",
};

export function StatusChip({
  status,
  t,
}: {
  status: MotionStatus;
  t: SpriteStrings;
}) {
  const pulsing = status === "generating" || status === "processing";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide ${STATUS_STYLE[status]}`}
    >
      {pulsing ? (
        <span className="h-1 w-1 rounded-full bg-current motion-safe:animate-pulse" />
      ) : null}
      {t.status[status]}
    </span>
  );
}

/** A transparent asset needs a backing pattern or it reads as missing. */
const CHECKER_STYLE = {
  backgroundImage:
    "linear-gradient(45deg, rgba(128,128,128,0.18) 25%, transparent 25%, transparent 75%, rgba(128,128,128,0.18) 75%), linear-gradient(45deg, rgba(128,128,128,0.18) 25%, transparent 25%, transparent 75%, rgba(128,128,128,0.18) 75%)",
  backgroundSize: "12px 12px",
  backgroundPosition: "0 0, 6px 6px",
};

export interface MotionRailProps {
  project: CharacterProject;
  imageVersion: number;
  selectedMotionId: string | null;
  selectedRefId: string | null;
  /** The character's looks — its original and variants (empty: none). */
  family?: Look[];
  actions: PixelAction[];
  compass?: React.ReactNode;
  modelSelected?: boolean;
  onSelectModel?: () => void;
  onSelectLook?: (contentSet: string) => void;
  t: SpriteStrings;
  onSelectMotion: (motionId: string) => void;
  onSelectRef: (refId: string) => void;
}

export function MotionRail({
  project,
  imageVersion,
  selectedMotionId,
  selectedRefId,
  family = [],
  actions,
  compass,
  modelSelected = false,
  onSelectModel,
  onSelectLook,
  t,
  onSelectMotion,
  onSelectRef,
}: MotionRailProps) {
  const { refs, motions } = project.sprite;
  const items = project.sprite.items ?? [];
  const groups = railGroups(project);
  const selected = selectedMotionId && !selectedRefId ? motions.find((m) => m.id === selectedMotionId) : null;
  const singleRef = actions.length > 0 && refs.length === 1;
  const ordinary = groups.motions.filter((motion) => !motion.nb3);

  return (
    <nav className="flex h-full w-60 shrink-0 flex-col gap-4 overflow-y-auto border-r border-cc-border bg-cc-surface/30 px-3 py-3">
      {compass}
      {actions.length > 0 && (
        <section className="shrink-0">
          <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
            {t.motions}
          </h2>
          <ul className="flex flex-col gap-1.5">
            {actions.map((action) => (
              <PixelActionRow
                key={action.id}
                action={action}
                selected={selected?.nb3?.direction}
                active={!!selected?.nb3 && action.faces.get(selected.nb3.direction) === selected}
                t={t}
                onSelect={onSelectMotion}
              />
            ))}
          </ul>
        </section>
      )}
      {family.length > 1 ? (
        <section>
          <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
            {t.looks}
          </h2>
          <ul className="flex gap-1.5 overflow-x-auto pb-1">
            {family.map((look) => {
              const active = look.contentSet === project.contentSet;
              return (
                <li key={look.contentSet} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectLook?.(look.contentSet)}
                    title={look.note ? t.variantOf(family[0].name, look.note) : look.name}
                    className={`flex w-14 flex-col items-center gap-0.5 rounded-lg border p-1 transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
                      active ? "border-cc-primary/60 bg-cc-primary/10" : "border-cc-border bg-cc-bg/40 hover:border-cc-primary/40"
                    }`}
                  >
                    <span className="flex h-12 w-full items-center justify-center overflow-hidden rounded" style={CHECKER_STYLE}>
                      {look.image ? <img src={look.image} alt="" className="max-h-12 max-w-full object-contain" draggable={false} /> : null}
                    </span>
                    <span className="w-full truncate text-center text-[9px] text-cc-fg">{look.note ? look.name : t.originalLook}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      {project.sprite.model && onSelectModel ? (
        <section>
          <button
            type="button"
            onClick={onSelectModel}
            title={t.model3dTitle}
            className={`flex w-full items-center gap-2 rounded-lg border p-1.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
              modelSelected ? "border-cc-primary/60 bg-cc-primary/10" : "border-cc-border bg-cc-bg/40 hover:border-cc-primary/40"
            }`}
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded" style={CHECKER_STYLE}>
              {project.sprite.model.thumbnail && resolveAssetUri(project, project.sprite.model.thumbnail) ? (
                <img src={contentUrl(project.contentSet, resolveAssetUri(project, project.sprite.model.thumbnail)!, imageVersion)} alt="" className="max-h-12 max-w-full object-contain" draggable={false} />
              ) : (
                <span className="text-[10px] text-cc-muted">{t.model3dBadge}</span>
              )}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[12px] text-cc-fg">{t.model3d}</span>
              <span className="truncate text-[10px] text-cc-muted">{project.sprite.model.animations.map((a) => a.label).join(" · ")}</span>
            </span>
          </button>
        </section>
      ) : null}
      {project.sprite.set === "props" ? (
        <section>
          <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
            {t.items}
          </h2>
          {items.length === 0 ? (
            <p className="px-1 text-xs leading-relaxed text-cc-muted">{t.noItems}</p>
          ) : (
            <ul className="grid grid-cols-3 gap-1.5">
              {items.map((item) => {
                const uri = resolveAssetUri(project, item.image);
                const loop = item.loop ? motions.find((m) => m.id === item.loop && m.status === "ready") : undefined;
                const active = loop
                  ? selectedMotionId === loop.id && !selectedRefId
                  : selectedRefId === `item:${item.id}`;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => (loop ? onSelectMotion(loop.id) : onSelectRef(`item:${item.id}`))}
                      title={loop ? `${item.label} · ${t.itemAnimated}` : item.label}
                      className={`relative flex w-full flex-col items-center gap-0.5 rounded-lg border p-1 transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
                        active
                          ? "border-cc-primary/60 bg-cc-primary/10"
                          : "border-cc-border bg-cc-bg/40 hover:border-cc-primary/40"
                      }`}
                    >
                      <span className="flex h-12 w-full items-center justify-center overflow-hidden rounded" style={CHECKER_STYLE}>
                        {uri ? (
                          <img
                            src={contentUrl(project.contentSet, uri, imageVersion)}
                            alt={item.label}
                            className="max-h-12 max-w-full object-contain"
                            draggable={false}
                          />
                        ) : (
                          <span className="text-[10px] text-cc-muted">{t.missingAsset}</span>
                        )}
                      </span>
                      <span className="w-full truncate text-center text-[10px] text-cc-fg">{item.label}</span>
                      {loop ? (
                        <span className="absolute right-1 top-1 text-cc-primary" aria-hidden>
                          <LoopIcon size={9} />
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}
      {project.sprite.set === "props" && refs.length === 0 ? null : (
      <section>
        <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
          {t.references}
        </h2>
        {refs.length === 0 ? (
          <p className="px-1 text-xs leading-relaxed text-cc-muted">
            {t.noReferences}
          </p>
        ) : (
          <ul className={singleRef ? "block" : "grid grid-cols-2 gap-2"}>
            {refs.map((ref) => {
              const uri = resolveAssetUri(project, ref.asset);
              const active = selectedRefId === ref.id;
              return (
                <li key={ref.id}>
                  <button
                    type="button"
                    onClick={() => onSelectRef(ref.id)}
                    title={t.referenceTitle(
                      ref.label,
                      ref.direction
                        ? `${t.refRole[ref.role]} · ${t.direction[ref.direction]}`
                        : t.refRole[ref.role],
                    )}
                    className={`group flex w-full ${singleRef ? "items-center gap-2" : "flex-col gap-1"} rounded-lg border p-1 text-left transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
                      active
                        ? "border-cc-primary/60 bg-cc-primary/10"
                        : "border-cc-border bg-cc-bg/40 hover:border-cc-primary/40"
                    }`}
                  >
                    <span
                      className={`flex h-16 ${singleRef ? "w-16 shrink-0" : "w-full"} items-center justify-center overflow-hidden rounded`}
                      style={CHECKER_STYLE}
                    >
                      {uri ? (
                        <img
                          src={contentUrl(project.contentSet, uri, imageVersion)}
                          alt={ref.label}
                          className="max-h-16 max-w-full object-contain"
                          style={{ imageRendering: "pixelated" }}
                          draggable={false}
                        />
                      ) : (
                        <span className="text-[10px] text-cc-muted">
                          {t.missingAsset}
                        </span>
                      )}
                    </span>
                    <span className="truncate px-0.5 text-[11px] text-cc-fg">
                      {ref.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      )}

      {/* The rail scrolls as a whole; its sections keep their height. A
          section allowed to shrink (min-h-0) in this column let its rows
          overflow onto the next section's. */}
      {(!actions.length || ordinary.length > 0) && (
        <section className="shrink-0">
          <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
            {t.motions}
          </h2>
          {motions.length === 0 ? (
            <p className="px-1 text-xs leading-relaxed text-cc-muted">
              {t.noMotions(project.sprite.character.purpose ?? null)}
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {ordinary.map((motion) => (
                <Fragment key={motion.id}>
                  <MotionRow
                    motion={motion}
                    label={motion.label}
                    frameCount={groups.cells[motion.id] ? Math.max(0, ...groups.cells[motion.id].map((c) => c.frames.length)) : undefined}
                    t={t}
                    active={selectedMotionId === motion.id && !selectedRefId}
                    onSelect={() => onSelectMotion(motion.id)}
                  />
                  {groups.cells[motion.id]?.length ? (
                    <PackCells
                      cells={groups.cells[motion.id]}
                      selectedMotionId={selectedRefId ? null : selectedMotionId}
                      onSelect={onSelectMotion}
                      t={t}
                    />
                  ) : null}
                </Fragment>
              ))}
            </ul>
          )}
        </section>
      )}
      {groups.transitions.length > 0 ? (
        <section className="shrink-0">
          <h2 className="px-1 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cc-muted">
            {t.transitions}
          </h2>
          <ul className="flex flex-col gap-1">
            {groups.transitions.map((motion) => (
              <MotionRow
                key={motion.id}
                motion={motion}
                label={motionLabel(project, motion)}
                t={t}
                active={selectedMotionId === motion.id && !selectedRefId}
                onSelect={() => onSelectMotion(motion.id)}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </nav>
  );
}

/** The compass arrow a facing reads as, on a pack's cell chips. */
const DIRECTION_ARROW: Record<string, string> = {
  front: "↓", back: "↑", left: "←", right: "→",
  "front-left": "↙", "front-right": "↘", "back-left": "↖", "back-right": "↗",
};

/**
 * A pack's cell motions, one chip each, under the pack's row: the arrow it
 * faces and its status at a glance. Pressing one puts that one direction on
 * the stage alone — its own frames, atlas and exports.
 */
function PackCells({
  cells,
  selectedMotionId,
  onSelect,
  t,
}: {
  cells: Motion[];
  selectedMotionId: string | null;
  onSelect: (id: string) => void;
  t: SpriteStrings;
}) {
  return (
    <li className="-mt-0.5 mb-1 flex flex-wrap gap-1 pl-3">
      {cells.map((cell) => {
        const active = cell.id === selectedMotionId;
        const warn = (cell.inspect?.warnings?.length ?? 0) > 0 && !cell.inspect?.acknowledged;
        return (
          <button
            key={cell.id}
            type="button"
            onClick={() => onSelect(cell.id)}
            title={`${cell.label}${cell.direction ? ` — ${t.directionTitle[cell.direction]}` : ""} · ${t.status[cell.status]}`}
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
              active
                ? "border-cc-primary/60 bg-cc-primary/10 text-cc-primary"
                : "border-cc-border text-cc-muted hover:bg-cc-hover hover:text-cc-fg"
            }`}
          >
            <span aria-hidden>{cell.direction ? DIRECTION_ARROW[cell.direction] ?? "·" : "·"}</span>
            <span>{cell.direction ? t.direction[cell.direction] : cell.label}</span>
            {cell.status !== "ready" ? <span className="h-1 w-1 rounded-full bg-current opacity-60" /> : null}
            {warn ? <span className="h-1 w-1 rounded-full bg-cc-warning" /> : null}
          </button>
        );
      })}
    </li>
  );
}

function MotionRow({
  motion,
  label,
  frameCount,
  active,
  t,
  onSelect,
}: {
  motion: Motion;
  /** A pack's frames are its cells': the count the row says. */
  frameCount?: number;
  /** What the row is called: a transition is named by its two loops. */
  label: string;
  active: boolean;
  t: SpriteStrings;
  onSelect: () => void;
}) {
  const inspect = motion.inspect;
  const warnings = inspect?.warnings ?? [];
  const acknowledged = inspect?.acknowledged ?? null;
  const rendering = hasGeneratingVideo(motion);
  const transition = motion.kind === "transition";
  // An end that does not land is marked in the row, like an open seam: the
  // file would jump there.
  const joins = transition && inspect ? joinVerdict(inspect) : null;
  const offEnd = joins && (joins.start.over || joins.end.over);
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`flex w-full flex-col gap-1 rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-cc-primary/60 ${
          active
            ? "border-cc-primary/60 bg-cc-primary/10"
            : "border-transparent hover:border-cc-border hover:bg-cc-hover"
        }`}
      >
        <span className="flex items-center gap-1.5">
          <span className="flex-1 truncate text-[13px] text-cc-fg" title={label}>
            {label}
          </span>
          {rendering ? (
            <span
              className="flex items-center text-cc-primary"
              title={t.renderingVideoTitle([motion.label])}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse" />
            </span>
          ) : null}
          {/* A loop is ALSO cut from a clip, so the two chips would both fire;
              the loop one is the stronger statement — it says what the motion
              is for, not just where its pixels came from — and it replaces the
              video chip rather than stacking beside it. */}
          {transition ? null : motion.kind === "loop" ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cc-primary/40 px-1.5 py-px text-[10px] text-cc-primary"
              title={t.loopSourceTitle}
            >
              <LoopIcon size={9} />
              {t.loopSource}
            </span>
          ) : motion.source === "video" ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cc-border px-1.5 py-px text-[10px] text-cc-muted"
              title={t.videoSourceTitle}
            >
              <FilmIcon size={9} />
              {t.videoSource}
            </span>
          ) : motion.source === "breathe" ? (
            // Warped out of one picture for free: the chip says so, and its
            // title says which way the pixels moved — the one setting that
            // is wrong for the other kind of art.
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cc-border px-1.5 py-px text-[10px] text-cc-muted"
              title={t.breatheSourceTitle(motion.breathe?.mode ?? null)}
            >
              <BreathIcon size={9} />
              {t.breatheSource}
            </span>
          ) : null}
          {warnings.length > 0 ? (
            <span
              className={acknowledged ? "text-cc-warning/40" : "text-cc-warning"}
              title={
                acknowledged
                  ? `${warnings.join("\n")}\n${t.acknowledgedTitle(acknowledged.reason)}`
                  : warnings.join("\n")
              }
            >
              <WarnIcon size={12} />
            </span>
          ) : null}
          <StatusChip status={motion.status} t={t} />
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-cc-muted">
          {/* A transition's chip rides on this line: its name — two loops and
              an arrow — needs the first line's width. */}
          {transition ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cc-primary/40 px-1.5 py-px text-[10px] text-cc-primary"
              title={motion.reverseOf ? `${t.transitionChipTitle}\n${t.reverseTitle(motion.reverseOf)}` : t.transitionChipTitle}
            >
              <BridgeIcon size={9} />
              {t.transitionChip}
            </span>
          ) : null}
          <span className="min-w-0 truncate">
          {/* The way it faces, first on the line — `walk-left` and
              `walk-right` are one state twice, and the label the agent wrote
              may not say which. When it does ("Attack · right"), once is
              enough. */}
          {motion.direction && !labelNamesDirection(label, motion.direction, t.direction[motion.direction]) ? (
            <>
              <span
                className="text-cc-fg/80"
                title={t.directionTitle[motion.direction]}
              >
                {t.direction[motion.direction]}
              </span>
              {" · "}
            </>
          ) : null}
          {/* A loop's grid is the 1×1 `register-run` writes because the
              sidecar has the field, not because anything is 1×1 — printing
              it puts a number nobody can act on in front of the two that
              matter. The chip above already says this is a loop. */}
          {t.motionMeta({
            cols: motion.kind === "loop" || transition ? null : motion.grid.cols,
            rows: motion.kind === "loop" || transition ? null : motion.grid.rows,
            frames: frameCount ?? motion.frames.length,
            fps: motion.fps,
            loop: motion.loop && !transition,
          })}
          {joins && offEnd ? (
            <span className="text-cc-warning">
              {(["start", "end"] as const)
                .filter((end) => joins[end].over)
                .map((end) => ` · ${t.joinOff(end)}`)
                .join("")}
            </span>
          ) : null}
          </span>
        </span>
      </button>
    </li>
  );
}
