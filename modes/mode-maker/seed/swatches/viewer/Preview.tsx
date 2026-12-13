import * as React from "react";
import Fan, { number, Sun } from "./Fan";
import { contrast, parse, validHex, type Palette } from "./palette";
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
        <div className="sw-page" role="status">
          {message}
        </div>
      )}
    </div>
  );
}

type Edit = { original: string; draft: Palette };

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
  const [choice, select] = React.useState(-1);
  const [paper, setPaper] = React.useState("#000000");
  const [edit, setEdit] = React.useState<Edit | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [failure, setFailure] = React.useState("");
  const index = Math.min(page, palettes.length - 1);
  const current = palettes[index];
  const { colors, name } = current;
  const selected = choice < 0 ? colors.length - 1 : Math.min(choice, colors.length - 1);
  const ink = colors[selected];
  const background = colors[Number(paper)]?.hex ?? (paper === "#FFFFFF" ? paper : "#000000");
  const ratio = contrast(ink.hex, background);
  const pick = (i: number) => {
    select(i);
    if (!readonly)
      onSelect?.({
        type: "swatch",
        file: path,
        content: JSON.stringify({ palette: name, index: i, ...colors[i] }),
      });
  };
  const step = (delta: number) => {
    go((index + delta + palettes.length) % palettes.length);
    select(-1);
    setPaper("#000000");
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
      <header>
        <div className="sw-brand">
          <svg width="30" height="30" viewBox="-56 -56 112 112">
            <Sun />
          </svg>
          Swatches
        </div>
        {!readonly && fileChannel && (
          <button
            className="sw-edit"
            onClick={() => {
              setFailure("");
              setEdit({ original: raw, draft: current });
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path d="M3 13 14 2l4 4L7 17l-5 1zM11 5l4 4" />
            </svg>
            Edit palette
          </button>
        )}
      </header>
      <div className="sw-heading">
        <h1 aria-live="polite">{name}</h1>
        {palettes.length > 1 && (
          <nav aria-label="Palette">
            <span>
              {number(index)} <b>/ {number(palettes.length - 1)}</b>
            </span>
            {[-1, 1].map((d) => (
              <button
                key={d}
                aria-label={d < 0 ? "Previous palette" : "Next palette"}
                onClick={() => step(d)}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  style={{ transform: d < 0 ? "rotate(180deg)" : "" }}
                >
                  <path d="M2 10H18M11 3l7 7-7 7" />
                </svg>
              </button>
            ))}
          </nav>
        )}
      </div>
      <div className="sw-stage">
        <i />
        <i />
        <i />
        <i />
        <Fan colors={colors} selected={selected} pick={pick} />
      </div>
      <div className="sw-strip" role="group" aria-label="Choose text color">
        {colors.map((c, i) => (
          <button key={i} aria-pressed={selected === i} onClick={() => pick(i)}>
            <span style={{ background: c.hex }} />
            <strong>{c.name}</strong>
            <code>{c.hex.toUpperCase()}</code>
          </button>
        ))}
      </div>
      <section aria-label="Text contrast">
        <div className="sw-sample" style={{ background, color: ink.hex }}>
          Aa
        </div>
        <div className="sw-pair">
          <small>Contrast</small>
          <div>
            <strong>{ink.name}</strong> on
            <select aria-label="Background color" value={paper} onChange={(e) => setPaper(e.target.value)}>
              <option value="#000000">Black</option>
              <option value="#FFFFFF">White</option>
              {colors.map((c, i) => (
                <option key={i} value={i}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="sw-score" role="status">
          <strong>{(Math.floor(ratio * 100) / 100).toFixed(2)}:1</strong>
          <div>
            <small>WCAG AA</small>
            <span>{ratio >= 4.5 ? "Pass" : ratio >= 3 ? "Large text only" : "Fail"}</span>
          </div>
        </div>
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
        />
      )}
    </div>
  );
}

function Editor({
  draft,
  update,
  cancel,
  save,
  busy,
  failure,
  stale,
}: {
  draft: Palette;
  update: (p: Palette) => void;
  cancel: () => void;
  save: () => void;
  busy: boolean;
  failure: string;
  stale: boolean;
}) {
  const dialog = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const valid = draft.name.trim() && draft.colors.every((c) => c.name.trim() && validHex(c.hex));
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
          <input
            aria-label="Palette name"
            value={draft.name}
            onChange={(e) => update({ ...draft, name: e.target.value })}
          />
          {draft.colors.map((c, i) => {
            const change = (patch: Partial<typeof c>) =>
              update({ ...draft, colors: draft.colors.map((v, j) => (i === j ? { ...v, ...patch } : v)) });
            return (
              <div className="sw-row" key={i}>
                <input
                  aria-label={`Pick color ${i + 1}`}
                  type="color"
                  value={validHex(c.hex) ? c.hex : "#000000"}
                  onChange={(e) => change({ hex: e.target.value.toUpperCase() })}
                />
                <input
                  aria-label={`Name ${i + 1}`}
                  value={c.name}
                  onChange={(e) => change({ name: e.target.value })}
                />
                <input
                  aria-label={`Hex ${i + 1}`}
                  aria-invalid={!validHex(c.hex)}
                  value={c.hex}
                  onChange={(e) => change({ hex: e.target.value })}
                />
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
        <footer>
          <button type="button" disabled={busy} onClick={cancel}>
            Cancel
          </button>
          <button disabled={busy || !valid || stale}>{busy ? "Saving…" : "Save changes"}</button>
        </footer>
      </form>
    </dialog>
  );
}
