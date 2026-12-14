import * as React from "react";
import Fan, { number } from "./Fan";
import { contrast, lettering, parse, validHex, type Ink, type Palette } from "./palette";
import styles from "./styles";

import { useSource } from "pneuma-skills/src/hooks/useSource.js";
import type { Source } from "pneuma-skills/core/types/source.js";
import type {
  ViewerPreviewProps as Props,
  ViewerFileContent,
} from "pneuma-skills/core/types/viewer-contract.js";

const path = "palettes.json";

export default function Preview(props: Props) {
  const { value, status } = useSource(props.sources.files as Source<ViewerFileContent[]>);
  const raw = value?.find((f) => f.path === path)?.content;
  let message = status.lastError
    ? status.lastError.message
    : value === null
      ? "Loading swatches…"
      : "Add palettes.json to open a collection.";
  let content;
  if (raw != null) {
    try {
      const book = parse(raw);
      content = <Collection {...props} raw={raw} palettes={book.palettes} />;
    } catch (e) {
      message = (e as Error).message;
    }
  }
  return (
    <div className="sw-root">
      <style>{styles}</style>
      {content ?? (
        <div className="sw-page sw-empty">
          <Brand />
          <p role="status">{message}</p>
        </div>
      )}
    </div>
  );
}

function Brand() {
  return (
    <div className="sw-brand">
      <svg width="38" height="34" viewBox="0 0 38 34" aria-hidden="true">
        {["#191917", "#3750e9", "#26bca3", "#ffbe15", "#ff4926"].map((color, i) => (
          <rect key={color} x="2" y="3" width="10" height="29" rx="1.8" fill={color}
            stroke="var(--sw-paper)" strokeWidth="1.25" transform={`rotate(${i * 22.5} 7 27)`} />
        ))}
        <circle cx="7" cy="27" r="1.8" fill="#191917" />
      </svg>
      Swatches
    </div>
  );
}

function Icon({ name }: { name: "pencil" | "arrow" | "swap" | "down" | "check" | "cross" | "info" }) {
  const paths = {
    pencil: "M4 15 16.5 2.5a1.7 1.7 0 0 1 2.4 0l2.6 2.6a1.7 1.7 0 0 1 0 2.4L9 20l-6.5 1.5L4 15ZM14 5l5 5M4 15l5 5",
    arrow: "M3 12H21M13.5 4.5 21 12l-7.5 7.5",
    swap: "M3 8h17l-4-4M21 16H4l4 4",
    down: "m6 9 6 6 6-6",
    check: "m4.5 12 5 5 10-11",
    cross: "M6 6l12 12M6 18 18 6",
    info: "M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19M12 11v5M12 7.3v.2",
  };
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none"
      strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

type Edit = { original: string; draft: Palette };
const neutrals = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#FFFFFF" },
];

// Indices in the palette are stable across name and hex edits. Reserve
// negative values for the two additional proof colors, even in duplicates.
function resolve(colors: Ink[], key: number): Ink {
  return key < 0 ? neutrals[-key - 1] : colors[key];
}

function Collection({
  palettes,
  raw,
  fileChannel,
  readonly: replay,
  editing,
  onSelect,
}: Props & { raw: string; palettes: Palette[] }) {
  const readonly = replay || editing === false;
  const [page, go] = React.useState(0);
  const [choice, select] = React.useState<number | null>(null);
  const [paper, setPaper] = React.useState(0);
  const [edit, setEdit] = React.useState<Edit | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failure, setFailure] = React.useState("");
  const index = Math.min(page, palettes.length - 1);
  const current = palettes[index];
  const { colors, name } = current;
  const last = colors.length - 1;
  const selected = Math.min(choice ?? last, last);
  const background = paper > last ? 0 : paper;
  const ink = resolve(colors, selected);
  const stock = resolve(colors, background);
  const pick = (i: number) => {
    select(i);
    if (!readonly)
      onSelect?.(i < 0 ? null : {
        type: "swatch",
        file: path,
        content: JSON.stringify({ ...colors[i], palette: name, index: i }),
      });
  };
  const step = (delta: number) => {
    go((index + delta + palettes.length) % palettes.length);
    select(null);
    setPaper(0);
    if (!readonly) onSelect?.(null);
  };

  async function save() {
    if (!edit || readonly || busy || raw !== edit.original || !fileChannel) return;
    setBusy(true);
    try {
      const book = parse(raw);
      book.palettes[index] = {
        ...edit.draft,
        name: edit.draft.name.trim(),
        colors: edit.draft.colors.map((c) => ({ ...c, name: c.name.trim(), hex: c.hex.toUpperCase() })),
      };
      await fileChannel.write(path, JSON.stringify(book, null, 2) + "\n");
      setEdit(null);
      onSelect?.(null);
    } catch {
      setFailure("Save failed. Your edits are still here. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="sw-page">
      <header className="sw-bar">
        <Brand />
        {!readonly && fileChannel && (
          <button
            className="sw-edit"
            onClick={() => {
              setFailure("");
              setEdit({ original: raw, draft: current });
            }}
          >
            <Icon name="pencil" /> Edit palette
          </button>
        )}
      </header>
      <div className="sw-stage">
        <div className="sw-heading">
          <h1 aria-live="polite" title={name} style={{ fontSize: `${Math.max(3.6, Math.min(6.5, 77 / name.length))}em` }}>
            {name}
          </h1>
          {palettes.length > 1 && (
            <nav aria-label="Palette">
              <span>{number(index)} <b>/ {number(palettes.length - 1)}</b></span>
              {[-1, 1].map((d) => (
                <button key={d} aria-label={d < 0 ? "Previous palette" : "Next palette"} onClick={() => step(d)}>
                  <Icon name="arrow" />
                </button>
              ))}
            </nav>
          )}
        </div>
        <div className="sw-field" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
        <Fan colors={colors} selected={selected} pick={pick} page={index} />
      </div>
      <div className="sw-strip" role="group" aria-label="Choose text color">
        {colors.map((c, i) => (
          <button key={i} aria-pressed={selected === i} onClick={() => pick(i)} title={c.name + " · " + c.hex}
            onKeyDown={e => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const offset = e.key === "ArrowLeft" ? -1 : 1;
              const next = (i + offset + colors.length) % colors.length;
              const buttons = e.currentTarget.parentElement?.querySelectorAll("button");
              buttons?.[next]?.focus();
              pick(next);
            }}>
            <span className="sw-patch" style={{ background: c.hex, color: lettering(c.hex) }}>
              {selected === i && <Icon name="check" />}
            </span>
            <strong>{c.name}</strong>
            <code>{c.hex.toUpperCase()}</code>
          </button>
        ))}
      </div>
      <section className="sw-proof" aria-label="Text contrast">
        <div className="sw-sample" aria-hidden="true" style={{ background: stock.hex, color: ink.hex }}>Aa</div>
        <div className="sw-pair">
          <ColorMenu label="Text color" colors={colors} value={selected} change={pick} />
          <button className="sw-swap" aria-label="Swap text and background colors" disabled={selected === background}
            onClick={() => { pick(background); setPaper(selected); }}>
            <Icon name="swap" />
          </button>
          <ColorMenu label="Background color" colors={colors} value={background} change={setPaper} />
        </div>
        <Readout ink={ink} stock={stock} />
      </section>
      {edit && !readonly && (
        <Editor
          draft={edit.draft}
          update={(draft) => setEdit({ ...edit, draft })}
          cancel={() => setEdit(null)}
          save={save}
          busy={busy}
          failure={failure}
          stale={raw !== edit.original}
          selected={selected}
          background={background}
        />
      )}
    </div>
  );
}

function ColorMenu({ label, colors, value, change }: {
  label: string; colors: Ink[]; value: number; change: (i: number) => void;
}) {
  const color = resolve(colors, value);
  return (
    <label className="sw-menu">
      <span className="sw-label">{label === "Text color" ? label : "Background"}</span>
      <span className="sw-value" aria-hidden="true">
        <i style={{ background: color.hex }} />
        <strong>{color.name}</strong>
        <Icon name="down" />
      </span>
      <select aria-label={label} value={value} onChange={e => change(Number(e.target.value))}>
        {colors.map((c, i) => <option key={i} value={i}>{c.name}</option>)}
        <optgroup label="Neutrals">
          {neutrals.map((c, i) => <option key={i} value={-i - 1}>{c.name}</option>)}
        </optgroup>
      </select>
    </label>
  );
}

function Verdict({ large, ratio }: { large?: boolean; ratio: number }) {
  const pass = ratio >= (large ? 3 : 4.5);
  return (
    <span className="sw-verdict" data-pass={pass}>
      <Icon name={pass ? "check" : "cross"} />
      {large ? "Large text" : "Normal text"}
      <span className="sw-hidden">{pass ? " passes. " : " fails. "}</span>
    </span>
  );
}

// Don't let rounding promote a near miss to a displayed 3.00 or 4.50.
function score(ratio: number) {
  const rounded = Number(ratio.toFixed(2));
  const crosses = (rounded === 3 || rounded === 4.5) && rounded > ratio;
  return (crosses ? rounded - 0.01 : rounded).toFixed(2) + ":1";
}

function Readout({ ink, stock }: { ink: Ink; stock: Ink }) {
  const [help, showHelp] = React.useState(false);
  const helpId = React.useId();
  const ratio = contrast(ink.hex, stock.hex);
  return (
    <div className="sw-results">
      <div className="sw-ratio">
        <span className="sw-label">Contrast ratio</span>
        <strong>{score(ratio)}</strong>
      </div>
      <div className="sw-aa">
        <button className="sw-label" aria-expanded={help} aria-controls={helpId}
          onClick={() => showHelp(!help)} onBlur={() => showHelp(false)}
          onKeyDown={e => { if (e.key === "Escape") showHelp(false); }}>
          WCAG AA <Icon name="info" />
        </button>
        <div className="sw-help" id={helpId} hidden={!help}>
          Normal text needs at least <b>4.5:1</b>. Large text (18 pt regular or 14 pt bold and up) needs <b>3:1</b>.
          This check uses the unrounded sRGB contrast ratio.
        </div>
        <div className="sw-checks" role="status" aria-atomic="true">
          <span className="sw-hidden">{ink.name} on {stock.name}, {score(ratio)}. WCAG AA. </span>
          <Verdict ratio={ratio} />
          <Verdict ratio={ratio} large />
        </div>
      </div>
    </div>
  );
}

function Editor({
  draft, update, cancel, save, busy, failure, stale, selected, background,
}: {
  draft: Palette;
  update: (p: Palette) => void;
  cancel: () => void;
  save: () => void;
  busy: boolean;
  failure: string;
  stale: boolean;
  selected: number;
  background: number;
}) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const valid = draft.name.trim() && draft.colors.every((c) => c.name.trim() && validHex(c.hex));
  const ink = resolve(draft.colors, selected);
  const stock = resolve(draft.colors, background);
  return (
    <dialog
      ref={dialog}
      aria-label="Edit palette"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) cancel();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) save();
        }}
      >
        <h2>Edit palette</h2>
        <fieldset disabled={busy}>
          <label className="sw-label">Palette name
            <input aria-label="Palette name" value={draft.name} aria-invalid={!draft.name.trim()}
              onChange={e => update({ ...draft, name: e.target.value })} />
          </label>
          <div className="sw-row sw-label" aria-hidden="true"><span /><span>Ink name</span><span>Hex</span></div>
          {draft.colors.map((c, i) => {
            const change = (patch: Partial<typeof c>) =>
              update({ ...draft, colors: draft.colors.map((v, j) => (i === j ? { ...v, ...patch } : v)) });
            return (
              <div className="sw-row" key={i}>
                <input aria-label={`Pick color ${i + 1}`} type="color" value={validHex(c.hex) ? c.hex : "#000000"}
                  onChange={(e) => change({ hex: e.target.value.toUpperCase() })} />
                <input aria-label={`Name ${i + 1}`} value={c.name} aria-invalid={!c.name.trim()}
                  onChange={(e) => change({ name: e.target.value })} />
                <input aria-label={`Hex ${i + 1}`} aria-invalid={!validHex(c.hex)} value={c.hex}
                  onChange={(e) => change({ hex: e.target.value })} spellCheck={false} />
              </div>
            );
          })}
        </fieldset>
        <div role="alert">
          {stale
            ? "The file changed. Cancel and reopen to edit the latest version."
            : !valid
              ? "Enter all names and use #RRGGBB for each color."
              : failure}
        </div>
        {valid && !stale && (
          <div className="sw-live">
            <div aria-hidden="true" className="sw-sample" style={{ color: ink.hex, background: stock.hex }}>Aa</div>
            <span>{ink.name} on {stock.name}</span>
            <b>{score(contrast(ink.hex, stock.hex))}</b>
          </div>
        )}
        <footer>
          <button type="button" disabled={busy} onClick={cancel}>Cancel</button>
          <button disabled={busy || !valid || stale}>{busy ? "Saving…" : "Save changes"}</button>
        </footer>
      </form>
    </dialog>
  );
}
