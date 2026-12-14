/**
 * DocPreview — Content viewer component for Doc Mode.
 *
 * Implements ViewerContract's PreviewComponent.
 * Receives ViewerPreviewProps; data is obtained via props, not by reading the store directly.
 *
 * Migrated from src/components/MarkdownPreview.tsx.
 */

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { ViewerPreviewProps, ViewerSelectionContext, ViewerFileContent } from "../../../core/types/viewer-contract.js";
import type { Source, FileChannel } from "../../../core/types/source.js";
import { useSource } from "../../../src/hooks/useSource.js";

// v1.0: DocPreview still references the store to control previewMode toggle.
// This is a pragmatic coupling that can be decoupled via an onModeChange callback in the future.
import { useStore } from "../../../src/store.js";
import { generateDocScaffold, type DocFileSpec, type ScaffoldFile } from "./scaffold.js";
import ScaffoldConfirm from "../../../src/components/ScaffoldConfirm.js";
import type { Annotation } from "../../../src/types.js";

type PreviewTheme = "dark" | "light";

/** Rewrite relative image paths to go through the /content/ endpoint */
function rewriteImageSrc(src: string | undefined, filePath: string, cacheBust?: number): string {
  if (!src) return "";
  if (/^(https?:|data:)/.test(src)) return src;
  let url: string;
  if (src.startsWith("/content/")) url = src;
  else if (src.startsWith("/")) url = `/content${src}`;
  else {
    const dir = filePath.includes("/") ? filePath.replace(/\/[^/]+$/, "") : "";
    const resolved = dir ? `${dir}/${src}` : src;
    url = `/content/${resolved}`;
  }
  if (cacheBust) url += `?v=${cacheBust}`;
  return url;
}

/** Build react-markdown components with data-selectable attributes + line numbers */
function buildSelectableComponents(filePath: string, imageTick?: number) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wrapBlock = (tag: string, type: ViewerSelectionContext["type"], level?: number): any => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ({ children, node, ...props }: any) => {
      const attrs: Record<string, string | number> = {
        "data-selectable": "",
        "data-type": type,
      };
      if (level) attrs["data-level"] = level;
      // Inject source line numbers from remark/rehype AST position
      if (node?.position) {
        attrs["data-line-start"] = node.position.start.line;
        attrs["data-line-end"] = node.position.end.line;
      }
      switch (tag) {
        case "h1": return <h1 {...attrs} {...props}>{children}</h1>;
        case "h2": return <h2 {...attrs} {...props}>{children}</h2>;
        case "h3": return <h3 {...attrs} {...props}>{children}</h3>;
        case "h4": return <h4 {...attrs} {...props}>{children}</h4>;
        case "h5": return <h5 {...attrs} {...props}>{children}</h5>;
        case "h6": return <h6 {...attrs} {...props}>{children}</h6>;
        case "p": return <p {...attrs} {...props}>{children}</p>;
        case "ul": return <ul {...attrs} {...props}>{children}</ul>;
        case "ol": return <ol {...attrs} {...props}>{children}</ol>;
        case "pre": return <pre {...attrs} {...props}>{children}</pre>;
        case "blockquote": return <blockquote {...attrs} {...props}>{children}</blockquote>;
        case "table": return <table {...attrs} {...props}>{children}</table>;
        default: return <div {...attrs} {...props}>{children}</div>;
      }
    };
  };

  return {
    h1: wrapBlock("h1", "heading", 1),
    h2: wrapBlock("h2", "heading", 2),
    h3: wrapBlock("h3", "heading", 3),
    h4: wrapBlock("h4", "heading", 4),
    h5: wrapBlock("h5", "heading", 5),
    h6: wrapBlock("h6", "heading", 6),
    p: wrapBlock("p", "paragraph"),
    ul: wrapBlock("ul", "list"),
    ol: wrapBlock("ol", "list"),
    pre: wrapBlock("pre", "code"),
    blockquote: wrapBlock("blockquote", "blockquote"),
    table: wrapBlock("table", "table"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    img: ({ src, alt, node, ...props }: any) => {
      const rewritten = rewriteImageSrc(src, filePath, imageTick);
      return (
        <span
          className="inline-block max-w-full"
          data-selectable=""
          data-type="image"
          data-src={src || ""}
        >
          <img
            src={rewritten}
            alt={alt || ""}
            className="max-w-full rounded"
            {...props}
          />
        </span>
      );
    },
  };
}

/** Build default (non-selectable) react-markdown components with line numbers */
function buildDefaultComponents(filePath: string, imageTick?: number) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const wrapDefault = (tag: string): any => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ({ children, node, ...props }: any) => {
      const attrs: Record<string, string | number> = {};
      if (node?.position) {
        attrs["data-line-start"] = node.position.start.line;
        attrs["data-line-end"] = node.position.end.line;
      }
      switch (tag) {
        case "h1": return <h1 {...attrs} {...props}>{children}</h1>;
        case "h2": return <h2 {...attrs} {...props}>{children}</h2>;
        case "h3": return <h3 {...attrs} {...props}>{children}</h3>;
        case "h4": return <h4 {...attrs} {...props}>{children}</h4>;
        case "h5": return <h5 {...attrs} {...props}>{children}</h5>;
        case "h6": return <h6 {...attrs} {...props}>{children}</h6>;
        case "p": return <p {...attrs} {...props}>{children}</p>;
        case "ul": return <ul {...attrs} {...props}>{children}</ul>;
        case "ol": return <ol {...attrs} {...props}>{children}</ol>;
        case "pre": return <pre {...attrs} {...props}>{children}</pre>;
        case "blockquote": return <blockquote {...attrs} {...props}>{children}</blockquote>;
        case "table": return <table {...attrs} {...props}>{children}</table>;
        default: return <div {...attrs} {...props}>{children}</div>;
      }
    };
  };

  return {
    h1: wrapDefault("h1"),
    h2: wrapDefault("h2"),
    h3: wrapDefault("h3"),
    h4: wrapDefault("h4"),
    h5: wrapDefault("h5"),
    h6: wrapDefault("h6"),
    p: wrapDefault("p"),
    ul: wrapDefault("ul"),
    ol: wrapDefault("ol"),
    pre: wrapDefault("pre"),
    blockquote: wrapDefault("blockquote"),
    table: wrapDefault("table"),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    img: ({ src, alt, node, ...props }: any) => (
      <img
        src={rewriteImageSrc(src, filePath, imageTick)}
        alt={alt || ""}
        className="max-w-full rounded"
        {...props}
      />
    ),
  };
}

/** Build a CSS selector path for a DOM element up to the [data-file] container */
function buildSelectorPath(el: HTMLElement): string {
  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && !cur.hasAttribute("data-file")) {
    const tag = cur.tagName.toLowerCase();
    const parent: HTMLElement | null = cur.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter((c) => (c as HTMLElement).tagName === cur!.tagName);
      if (siblings.length > 1) {
        const idx = siblings.indexOf(cur) + 1;
        parts.unshift(`${tag}:nth-of-type(${idx})`);
      } else {
        parts.unshift(tag);
      }
    } else {
      parts.unshift(tag);
    }
    cur = parent;
  }
  return parts.join(" > ");
}

/** Build a human-readable label for a DOM element */
function buildLabel(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent || "").trim().slice(0, 40);
  if (/^h[1-6]$/.test(tag)) return `${tag} "${text}"`;
  if (tag === "p") return text ? `paragraph "${text}"` : "paragraph";
  if (tag === "pre") return "code block";
  if (tag === "ul" || tag === "ol") return `${tag === "ul" ? "unordered" : "ordered"} list`;
  if (tag === "blockquote") return text ? `blockquote "${text}"` : "blockquote";
  if (tag === "table") return "table";
  if (tag === "span" && el.dataset.type === "image") return `image "${el.querySelector("img")?.alt || ""}"`;
  return text ? `${tag} "${text}"` : tag;
}

/** Get nearby sibling text for context */
function buildNearbyText(el: HTMLElement): string {
  const parts: string[] = [];
  const prev = el.previousElementSibling;
  const next = el.nextElementSibling;
  if (prev) parts.push(`[before: "${(prev.textContent || "").trim().slice(0, 30)}"]`);
  if (next) parts.push(`[after: "${(next.textContent || "").trim().slice(0, 30)}"]`);
  return parts.join(" ");
}

export default function DocPreview({
  theme: shellTheme,
  sources,
  fileChannel,
  selection,
  onSelect: rawOnSelect,
  mode: rawPreviewMode,
  imageVersion,
  actionRequest,
  onActionResult,
  onViewportChange,
  onActiveFileChange,
  workspaceItems,
  activeFile,
  navigateRequest,
  onNavigateComplete,
  readonly,
}: ViewerPreviewProps) {
  // Derive files from sources.files
  const filesSource = sources.files as Source<ViewerFileContent[]>;
  const { value: filesValue, status: filesStatus } = useSource(filesSource);
  const files: ViewerFileContent[] = filesValue ?? [];

  // Readonly mode: force view, suppress selection
  const previewMode = readonly ? "view" : rawPreviewMode;
  const onSelect = readonly ? (() => {}) : rawOnSelect;

  // Notify framework of initial active file when files arrive and nothing selected
  useEffect(() => {
    if (files.length > 0 && !activeFile) {
      onActiveFileChange?.(files[0].path);
    }
  }, [files]);

  // ── Locator / address navigation from chat cards ────────────────────────
  // Consumes a ViewerAddress: `file` names the target document. `heading` /
  // `lineRange` are fine handles carried by the address but not navigated to
  // here (doc navigation resolves only to the file level).
  useEffect(() => {
    if (!navigateRequest) return;
    const { address } = navigateRequest;
    if (address.file) {
      onActiveFileChange?.(address.file as string);
    }
    onNavigateComplete?.();
  }, [navigateRequest]);

  const activeFiles = activeFile && files.length > 1
    ? files.filter((f) => f.path === activeFile)
    : files;
  // v1.0: setPreviewMode is still controlled via store (toolbar toggle)
  const setPreviewMode = useStore((s) => s.setPreviewMode);
  const pushUserAction = useStore((s) => s.pushUserAction);
  const annotations = useStore((s) => s.annotations);
  const addAnnotation = useStore((s) => s.addAnnotation);

  // Pending annotation popover state
  const [pendingAnnotation, setPendingAnnotation] = useState<{
    selection: ViewerSelectionContext;
    file: string;
    rect: DOMRect;
  } | null>(null);

  // Scaffold state
  const [scaffoldPending, setScaffoldPending] = useState<{
    files: ScaffoldFile[];
    clearPatterns: string[];
    resolve: (result: { success: boolean; message?: string }) => void;
    source: "agent" | "user";
  } | null>(null);

  const executeScaffold = useCallback(async (
    scaffoldFiles: ScaffoldFile[],
    clearPatterns: string[],
  ): Promise<{ success: boolean; message?: string }> => {
    const baseUrl = import.meta.env.DEV ? `http://${location.hostname}:${import.meta.env.VITE_API_PORT || "17007"}` : "";
    try {
      const res = await fetch(`${baseUrl}/api/workspace/scaffold`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clear: clearPatterns, files: scaffoldFiles }),
      });
      const data = await res.json();
      if (data.success) {
        return { success: true, message: `Created ${data.filesWritten} files` };
      }
      return { success: false, message: data.message || "Scaffold failed" };
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : "Network error" };
    }
  }, []);

  const handleScaffoldConfirm = useCallback(async () => {
    if (!scaffoldPending) return;
    const { files: sFiles, clearPatterns, resolve, source } = scaffoldPending;
    setScaffoldPending(null);
    const result = await executeScaffold(sFiles, clearPatterns);
    resolve(result);
    if (result.success && source === "user") {
      pushUserAction({
        timestamp: Date.now(),
        actionId: "scaffold",
        description: `Initialized workspace with ${sFiles.length} markdown files`,
      });
    }
  }, [scaffoldPending, executeScaffold, pushUserAction]);

  const handleScaffoldCancel = useCallback(() => {
    if (!scaffoldPending) return;
    scaffoldPending.resolve({ success: false, message: "Cancelled by user" });
    setScaffoldPending(null);
  }, [scaffoldPending]);

  // Handle viewer action requests from agent
  useEffect(() => {
    if (!actionRequest) return;

    switch (actionRequest.actionId) {
      case "scaffold": {
        const filesParam = actionRequest.params?.files as string | undefined;
        let fileSpecs: DocFileSpec[] | undefined;
        if (filesParam) {
          try {
            fileSpecs = JSON.parse(filesParam);
          } catch {
            onActionResult?.(actionRequest.requestId, {
              success: false,
              message: "files param must be valid JSON array",
            });
            return;
          }
        }
        const scaffoldFiles = generateDocScaffold(fileSpecs);
        // Scope clear to what the viewer is showing:
        // - If a single file is active, only clear that file
        // - Otherwise clear all viewed markdown files
        const clearPatterns = activeFile
          ? [activeFile]
          : activeFiles.map((f) => f.path);
        const reqId = actionRequest.requestId;
        setScaffoldPending({
          files: scaffoldFiles,
          clearPatterns,
          source: "agent",
          resolve: (result) => {
            onActionResult?.(reqId, result);
          },
        });
        break;
      }
      default:
        onActionResult?.(actionRequest.requestId, {
          success: false,
          message: `Unknown action: ${actionRequest.actionId}`,
        });
    }
  }, [actionRequest]);

  const containerRef = useRef<HTMLDivElement>(null);
  const selectedElRef = useRef<HTMLElement | null>(null);

  const [override, setOverride] = useState<PreviewTheme | null>(() => {
    const saved = localStorage.getItem("pneuma-preview-theme");
    return saved === "light" || saved === "dark" ? saved : null;
  });
  const theme = override ?? shellTheme;

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setOverride(next);
    localStorage.setItem("pneuma-preview-theme", next);
  };

  const isSelectMode = previewMode === "select" || previewMode === "annotate";

  // Annotation highlight CSS class names for annotated elements
  const annotatedSelectors = useMemo(() => {
    return annotations
      .filter((a) => a.element.selector)
      .map((a) => ({ file: a.slideFile, selector: a.element.selector! }));
  }, [annotations]);

  // Apply annotation highlights
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // Clear previous
    container.querySelectorAll(".element-annotated").forEach((el) => {
      el.classList.remove("element-annotated");
    });
    // Apply
    for (const { file, selector } of annotatedSelectors) {
      const fileEl = container.querySelector(`[data-file="${file}"]`);
      if (!fileEl) continue;
      try {
        const el = fileEl.querySelector(selector);
        if (el) el.classList.add("element-annotated");
      } catch {}
    }
  }, [annotatedSelectors, files]);

  // Re-apply selection highlight after content re-renders or selection changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear previous highlight
    if (selectedElRef.current) {
      selectedElRef.current.classList.remove("element-selected");
      selectedElRef.current = null;
    }

    if (!selection) return;

    // Find matching element by type + content
    const fileEl = container.querySelector(`[data-file="${selection.file}"]`);
    if (!fileEl) return;

    const selector = `[data-selectable][data-type="${selection.type}"]${
      selection.level ? `[data-level="${selection.level}"]` : ""
    }`;
    const candidates = fileEl.querySelectorAll(selector);

    for (const el of candidates) {
      let match = false;
      if (selection.type === "image") {
        match = (el as HTMLElement).dataset.src === selection.content;
      } else {
        const text = (el.textContent || "").trim().slice(0, 200);
        match = text === selection.content || text.startsWith(selection.content.slice(0, 50));
      }
      if (match) {
        el.classList.add("element-selected");
        selectedElRef.current = el as HTMLElement;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  }, [selection, files]);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (previewMode === "annotate" && pendingAnnotation) {
          setPendingAnnotation(null);
        } else if (previewMode === "annotate" || previewMode === "edit") {
          setPreviewMode("view");
        } else if (previewMode === "select") {
          if (selection) {
            onSelect(null);
          } else {
            setPreviewMode("view");
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewMode, pendingAnnotation, selection, onSelect, setPreviewMode]);

  // Viewport scroll tracking — detect visible line range and heading
  const updateViewport = useCallback(() => {
    const container = containerRef.current;
    if (!container || !onViewportChange) return;
    const rect = container.getBoundingClientRect();
    const elements = container.querySelectorAll("[data-line-start]");
    let firstLine = Infinity;
    let lastLine = 0;
    let visibleFile = "";
    let firstHeading = "";
    for (const el of elements) {
      const elRect = el.getBoundingClientRect();
      if (elRect.bottom > rect.top && elRect.top < rect.bottom) {
        const start = Number((el as HTMLElement).dataset.lineStart);
        const end = Number((el as HTMLElement).dataset.lineEnd);
        if (start < firstLine) firstLine = start;
        if (end > lastLine) lastLine = end;
        if (!visibleFile) {
          visibleFile = el.closest("[data-file]")?.getAttribute("data-file") || "";
        }
        // Track first visible heading
        if (!firstHeading && /^H[1-6]$/.test(el.tagName)) {
          firstHeading = (el.textContent || "").trim();
        }
      }
    }
    if (firstLine < Infinity) {
      onViewportChange({
        file: visibleFile,
        startLine: firstLine,
        endLine: lastLine,
        heading: firstHeading || undefined,
      });
    }
  }, [onViewportChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !onViewportChange) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handler = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(updateViewport, 200);
    };
    container.addEventListener("scroll", handler, { passive: true });
    // Initial viewport report after render
    updateViewport();
    return () => {
      container.removeEventListener("scroll", handler);
      if (timer) clearTimeout(timer);
    };
  }, [onViewportChange, updateViewport, files]);

  // Click handler for element selection (event delegation)
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (!isSelectMode) return;

      const target = (e.target as HTMLElement).closest("[data-selectable]") as HTMLElement | null;

      if (!target) {
        if (selectedElRef.current) {
          selectedElRef.current.classList.remove("element-selected");
          selectedElRef.current = null;
        }
        if (previewMode === "annotate") {
          setPendingAnnotation(null);
        } else {
          onSelect(null);
        }
        return;
      }

      const fileEl = target.closest("[data-file]") as HTMLElement | null;
      const file = fileEl?.dataset.file || "";
      const type = (target.dataset.type || "paragraph") as ViewerSelectionContext["type"];
      const level = target.dataset.level ? Number(target.dataset.level) : undefined;
      const content = type === "image"
        ? (target.dataset.src || target.querySelector("img")?.getAttribute("alt") || "image")
        : (target.textContent || "").trim().slice(0, 200);

      // Build rich context
      const selector = buildSelectorPath(target);
      const label = buildLabel(target);
      const nearbyText = buildNearbyText(target);
      const tag = target.tagName.toLowerCase();

      // ViewerAddress — the round-trippable handle for this object.
      // Coarse: the document file; fine: the source line range, plus the
      // heading text when the selected element is itself a heading.
      const lineStart = target.dataset.lineStart ? Number(target.dataset.lineStart) : undefined;
      const lineEnd = target.dataset.lineEnd ? Number(target.dataset.lineEnd) : undefined;
      const heading = type === "heading" ? content : undefined;
      const address: ViewerSelectionContext["address"] = {
        file,
        ...(heading ? { heading } : {}),
        ...(lineStart !== undefined && lineEnd !== undefined
          ? { lineRange: [lineStart, lineEnd] }
          : {}),
      };

      const sel: ViewerSelectionContext = {
        file, type, content, level,
        selector, label, nearbyText, tag, address,
      };

      if (selectedElRef.current) {
        selectedElRef.current.classList.remove("element-selected");
      }
      target.classList.add("element-selected");
      selectedElRef.current = target;

      if (previewMode === "annotate") {
        const rect = target.getBoundingClientRect();
        setPendingAnnotation({ selection: sel, file, rect });
      } else {
        onSelect(sel);
      }
    },
    [isSelectMode, previewMode, onSelect],
  );

  // Text range selection via mouseup
  const handleMouseUp = useCallback(() => {
    if (!isSelectMode) return;

    const sel = window.getSelection();
    if (!sel || !sel.toString().trim()) return;

    const text = sel.toString().trim();
    if (text.length < 2) return;

    const anchor = sel.anchorNode;
    const fileEl =
      (anchor as Element)?.closest?.("[data-file]") ||
      anchor?.parentElement?.closest("[data-file]");
    const file = (fileEl as HTMLElement)?.dataset?.file || "";

    if (selectedElRef.current) {
      selectedElRef.current.classList.remove("element-selected");
      selectedElRef.current = null;
    }

    // ViewerAddress — coarse only: a text-range selection has no stable
    // element-level handle, so the address names just the document file.
    onSelect({
      file,
      type: "text-range",
      content: text.slice(0, 300),
      address: { file },
    });
  }, [isSelectMode, onSelect]);

  // Confirm pending annotation with comment
  const confirmAnnotation = useCallback(
    (comment: string) => {
      if (!pendingAnnotation) return;
      const { selection: sel, file } = pendingAnnotation;
      addAnnotation({
        id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        slideFile: file,
        element: {
          file,
          type: sel.type as import("../../../src/types.js").SelectionType,
          content: sel.content,
          level: sel.level,
          tag: sel.tag,
          classes: sel.classes,
          selector: sel.selector,
          label: sel.label,
          nearbyText: sel.nearbyText,
          accessibility: sel.accessibility,
        },
        comment,
      });
      setPendingAnnotation(null);
    },
    [pendingAnnotation, addAnnotation],
  );

  // Compute popover position for annotation
  const popoverStyle = useMemo((): React.CSSProperties => {
    if (!pendingAnnotation || !containerRef.current) return {};
    const containerRect = containerRef.current.getBoundingClientRect();
    const { rect } = pendingAnnotation;
    return {
      position: "absolute",
      top: rect.bottom - containerRect.top + containerRef.current.scrollTop + 8,
      left: Math.max(8, rect.left - containerRect.left),
      zIndex: 50,
      width: 280,
    };
  }, [pendingAnnotation]);

  const isDark = theme === "dark";

  if (files.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <PreviewToolbar
          theme={theme}
          onToggleTheme={toggleTheme}
          previewMode={previewMode}
          onSetPreviewMode={setPreviewMode}
          readonly={readonly}
        />
        <div className="flex items-center justify-center flex-1 text-neutral-500">
          No markdown files in workspace
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <PreviewToolbar
        theme={theme}
        onToggleTheme={toggleTheme}
        previewMode={previewMode}
        onSetPreviewMode={setPreviewMode}
        readonly={readonly}
      />
      {previewMode === "edit" ? (
        <div
          className="flex-1 overflow-y-auto transition-colors duration-200 bg-cc-bg"
        >
          {activeFiles.map((file) => (
            <MarkdownEditor
              key={file.path}
              file={file}
              isDark={isDark}
              fileChannel={fileChannel}
              lastOrigin={filesStatus.lastOrigin}
            />
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          onClick={handleClick}
          onMouseUp={handleMouseUp}
          className={`flex-1 overflow-y-auto p-6 transition-colors duration-200 relative ${theme === shellTheme ? "bg-cc-bg text-cc-fg" : "bg-cc-fg text-cc-bg"} ${isSelectMode ? "select-mode" : ""}`}
        >
          {activeFiles.map((file) => (
            <div key={file.path} className="mb-8" data-file={file.path}>
              {!activeFile && files.length > 1 && (
                <div className="text-xs mb-2 font-mono text-cc-muted">
                  {file.path}
                </div>
              )}
              <div className={`prose max-w-none ${isDark ? "prose-invert prose-neutral" : "prose-neutral"}`}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={
                    isSelectMode ? buildSelectableComponents(file.path, imageVersion) : buildDefaultComponents(file.path, imageVersion)
                  }
                >
                  {file.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
          {pendingAnnotation && (
            <AnnotationPopover
              style={popoverStyle}
              label={pendingAnnotation.selection.label}
              onConfirm={confirmAnnotation}
              onCancel={() => setPendingAnnotation(null)}
            />
          )}
        </div>
      )}
      {scaffoldPending && createPortal(
        <ScaffoldConfirm
          clearPatterns={scaffoldPending.clearPatterns}
          files={scaffoldPending.files}
          onConfirm={handleScaffoldConfirm}
          onCancel={handleScaffoldCancel}
        />,
        document.body,
      )}
    </div>
  );
}

// ── Markdown Editor (Edit mode) ─────────────────────────────────────────────

function MarkdownEditor({
  file,
  isDark,
  fileChannel,
  lastOrigin,
}: {
  file: { path: string; content: string };
  isDark: boolean;
  fileChannel: FileChannel;
  lastOrigin: "initial" | "self" | "external" | null;
}) {
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedForActionRef = useRef(file.content);
  const pushUserAction = useStore((s) => s.pushUserAction);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (lastOrigin === "self") return;
    if (el.value !== file.content) {
      el.value = file.content;
      lastSavedForActionRef.current = file.content;
    }
  }, [file.content, lastOrigin]);

  const scheduleSave = useCallback((content: string) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        await fileChannel.write(file.path, content);
      } catch (err) {
        console.error("[doc] save failed", err);
      }
      setSaving(false);

      // Generate user action with line-level diff summary
      const before = lastSavedForActionRef.current;
      lastSavedForActionRef.current = content;
      const bLines = before.split("\n");
      const aLines = content.split("\n");
      const changes: string[] = [];
      const maxLen = Math.max(bLines.length, aLines.length);
      for (let i = 0; i < maxLen && changes.length < 5; i++) {
        const bL = bLines[i] ?? "";
        const aL = aLines[i] ?? "";
        if (bL !== aL) {
          if (bL && aL) {
            changes.push(`  L${i + 1}: "${bL.trim().slice(0, 40)}" → "${aL.trim().slice(0, 40)}"`);
          } else if (!bL) {
            changes.push(`  L${i + 1}: + "${aL.trim().slice(0, 40)}"`);
          } else {
            changes.push(`  L${i + 1}: - "${bL.trim().slice(0, 40)}"`);
          }
        }
      }
      if (changes.length > 0) {
        pushUserAction({
          timestamp: Date.now(),
          actionId: "edit-text",
          description: `Edited "${file.path}":\n${changes.join("\n")}`,
        });
      }
    }, 800);
  }, [file.path, fileChannel, pushUserAction]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current && textareaRef.current) {
        clearTimeout(saveTimerRef.current);
        fileChannel.write(file.path, textareaRef.current.value).catch((err) => {
          console.error("[doc] save failed", err);
        });
      }
    };
  }, [file.path, fileChannel]);

  const handleInput = () => {
    const el = textareaRef.current;
    if (el) scheduleSave(el.value);
  };

  const insertMarkdown = (before: string, after: string = "") => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = el.value.slice(start, end);
    const inner = selected || "text";
    const replacement = `${before}${inner}${after}`;

    el.setSelectionRange(start, end);
    document.execCommand("insertText", false, replacement);

    const cursorPos = start + before.length;
    el.setSelectionRange(cursorPos, cursorPos + inner.length);

    scheduleSave(el.value);
  };

  const insertLine = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    const start = el.selectionStart;
    const lineStart = el.value.lastIndexOf("\n", start - 1) + 1;

    el.setSelectionRange(lineStart, lineStart);
    document.execCommand("insertText", false, prefix);

    const newCursor = start + prefix.length;
    el.setSelectionRange(newCursor, newCursor);

    scheduleSave(el.value);
  };

  const lineCount = (textareaRef.current?.value || file.content).split("\n").length;

  return (
    <div className="border-b border-cc-border/30 last:border-b-0">
      <div className="flex items-center justify-between px-4 py-1.5 bg-cc-card/50">
        <span className="text-xs font-mono text-cc-muted">
          {file.path}
        </span>
        <span className={`text-[10px] ${saving ? "text-cc-warning" : "text-cc-muted/50"}`}>
          {saving ? "saving..." : "auto-save"}
        </span>
      </div>
      <div className="flex items-center gap-0.5 px-3 py-1 border-b border-cc-border/30 bg-cc-card/30">
        <EditorButton title="Bold (⌘B)" onClick={() => insertMarkdown("**", "**")}>
          <BoldIcon />
        </EditorButton>
        <EditorButton title="Italic (⌘I)" onClick={() => insertMarkdown("*", "*")}>
          <ItalicIcon />
        </EditorButton>
        <EditorButton title="Strikethrough" onClick={() => insertMarkdown("~~", "~~")}>
          <StrikethroughIcon />
        </EditorButton>
        <ToolbarDivider isDark={isDark} />
        <EditorButton title="Heading 1" onClick={() => insertLine("# ")}>
          <span className="text-[10px] font-bold">H1</span>
        </EditorButton>
        <EditorButton title="Heading 2" onClick={() => insertLine("## ")}>
          <span className="text-[10px] font-bold">H2</span>
        </EditorButton>
        <EditorButton title="Heading 3" onClick={() => insertLine("### ")}>
          <span className="text-[10px] font-bold">H3</span>
        </EditorButton>
        <ToolbarDivider isDark={isDark} />
        <EditorButton title="Inline code" onClick={() => insertMarkdown("`", "`")}>
          <CodeIcon />
        </EditorButton>
        <EditorButton title="Code block" onClick={() => insertMarkdown("```\n", "\n```")}>
          <CodeBlockIcon />
        </EditorButton>
        <ToolbarDivider isDark={isDark} />
        <EditorButton title="Bullet list" onClick={() => insertLine("- ")}>
          <ListIcon />
        </EditorButton>
        <EditorButton title="Numbered list" onClick={() => insertLine("1. ")}>
          <OrderedListIcon />
        </EditorButton>
        <EditorButton title="Blockquote" onClick={() => insertLine("> ")}>
          <QuoteIcon />
        </EditorButton>
        <ToolbarDivider isDark={isDark} />
        <EditorButton title="Link" onClick={() => insertMarkdown("[", "](url)")}>
          <LinkIcon />
        </EditorButton>
        <EditorButton title="Image" onClick={() => insertMarkdown("![alt](", ")")}>
          <ImageIcon />
        </EditorButton>
        <EditorButton title="Horizontal rule" onClick={() => insertLine("---\n")}>
          <HrIcon />
        </EditorButton>
      </div>
      <textarea
        ref={textareaRef}
        defaultValue={file.content}
        onInput={handleInput}
        spellCheck={false}
        className="w-full min-h-[300px] p-4 text-sm font-mono-code resize-y focus:outline-none bg-cc-bg text-cc-fg caret-cc-primary"
        style={{ height: `${Math.max(300, lineCount * 22 + 40)}px` }}
      />
    </div>
  );
}

// ── Editor Button ────────────────────────────────────────────────────────────

function EditorButton({ title, onClick, children }: { title: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex items-center justify-center w-7 h-7 rounded text-cc-muted hover:text-cc-fg hover:bg-cc-hover transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
}

function ToolbarDivider({ isDark }: { isDark: boolean }) {
  return <div className="w-px h-4 mx-0.5 bg-cc-border" />;
}

// ── Toolbar ──────────────────────────────────────────────────────────────────

type PreviewMode = "view" | "edit" | "select" | "annotate";

function PreviewToolbar({
  theme,
  onToggleTheme,
  previewMode,
  onSetPreviewMode,
  readonly,
}: {
  theme: PreviewTheme;
  onToggleTheme: () => void;
  previewMode: PreviewMode;
  onSetPreviewMode: (mode: PreviewMode) => void;
  readonly?: boolean;
}) {
  const isDark = theme === "dark";

  const modes: { value: PreviewMode; label: string; icon: React.ReactNode }[] = [
    { value: "view", label: "View", icon: <EyeIcon /> },
    { value: "edit", label: "Edit", icon: <PencilIcon /> },
    { value: "select", label: "Select", icon: <CursorIcon /> },
    { value: "annotate", label: "Annotate", icon: <AnnotateIcon /> },
  ];

  return (
    <div className="flex items-center justify-end gap-1.5 px-3 py-1.5 border-b border-cc-border bg-cc-card/50 shrink-0">
      {!readonly && <div className="flex items-center bg-cc-bg/60 rounded-md p-0.5">
        {modes.map((m) => (
          <button
            key={m.value}
            onClick={() => onSetPreviewMode(m.value)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors cursor-pointer ${
              previewMode === m.value
                ? "bg-cc-primary/20 text-cc-primary"
                : "text-cc-muted hover:text-cc-fg"
            }`}
            title={
              m.value === "view" ? "Read-only view"
                : m.value === "edit" ? "Edit markdown directly"
                : m.value === "annotate" ? "Annotate elements (Esc to exit)"
                : "Select elements (Esc to exit)"
            }
          >
            {m.icon}
            <span>{m.label}</span>
          </button>
        ))}
      </div>}
      {!readonly && <div className="w-px h-4 bg-cc-border mx-0.5" />}
      <button
        onClick={onToggleTheme}
        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-cc-muted hover:text-cc-fg hover:bg-cc-hover transition-colors cursor-pointer"
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
        <span>{isDark ? "Light" : "Dark"}</span>
      </button>
    </div>
  );
}

// ── Icons ────────────────────────────────────────────────────────────────────

function EyeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M11.5 1.5l3 3-9 9H2.5v-3l9-9z" strokeLinejoin="round" />
      <path d="M9 4l3 3" />
    </svg>
  );
}

function CursorIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M3 2l4 12 2-5 5-2L3 2z" strokeLinejoin="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M13.5 8.5a5.5 5.5 0 01-7-7 5.5 5.5 0 107 7z" />
    </svg>
  );
}

function BoldIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <path d="M4 2h5a3 3 0 011.5 5.6A3.5 3.5 0 019.5 14H4V2zm2 5h3a1 1 0 000-2H6v2zm0 2v3h3.5a1.5 1.5 0 000-3H6z" />
    </svg>
  );
}

function ItalicIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <path d="M6 2h6v2h-2.2l-2.6 8H9v2H3v-2h2.2l2.6-8H6V2z" />
    </svg>
  );
}

function StrikethroughIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <path d="M2 8h12v1.5H2V8zM5.5 3H11v2H8v1h3v1H5V6h1V5H5.5V3zM8 11h3v2H5.5v-2H8z" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CodeBlockIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <rect x="1.5" y="2" width="13" height="12" rx="2" />
      <path d="M5 6L3 8l2 2M8 6l2 2-2 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <circle cx="3" cy="4" r="1.2" />
      <circle cx="3" cy="8" r="1.2" />
      <circle cx="3" cy="12" r="1.2" />
      <rect x="6" y="3" width="8" height="2" rx="0.5" />
      <rect x="6" y="7" width="8" height="2" rx="0.5" />
      <rect x="6" y="11" width="8" height="2" rx="0.5" />
    </svg>
  );
}

function OrderedListIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <text x="1.5" y="5.5" fontSize="5" fontWeight="600">1</text>
      <text x="1.5" y="9.5" fontSize="5" fontWeight="600">2</text>
      <text x="1.5" y="13.5" fontSize="5" fontWeight="600">3</text>
      <rect x="6" y="3" width="8" height="2" rx="0.5" />
      <rect x="6" y="7" width="8" height="2" rx="0.5" />
      <rect x="6" y="11" width="8" height="2" rx="0.5" />
    </svg>
  );
}

function QuoteIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <path d="M3 3h2.5L4 7.5C5.5 7.5 6.5 8.5 6.5 10s-1 2.5-2.5 2.5S1.5 11.5 1.5 10c0-.7.2-1.5.5-2.2L3 3zm7 0h2.5L11 7.5c1.5 0 2.5 1 2.5 2.5s-1 2.5-2.5 2.5S8.5 11.5 8.5 10c0-.7.2-1.5.5-2.2L10 3z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M6.5 9.5a3 3 0 004 .5l2-2a3 3 0 00-4.2-4.2l-1.2 1.1" strokeLinecap="round" />
      <path d="M9.5 6.5a3 3 0 00-4-.5l-2 2a3 3 0 004.2 4.2l1.1-1.1" strokeLinecap="round" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
      <circle cx="5" cy="6" r="1.5" />
      <path d="M1.5 11l3-3 2 2 3-3 5 5" strokeLinejoin="round" />
    </svg>
  );
}

function HrIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
      <rect x="1" y="7" width="14" height="2" rx="1" />
    </svg>
  );
}

function AnnotateIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
      <path d="M2 2h12v9H6l-4 3V2z" strokeLinejoin="round" />
      <circle cx="5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="8" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="11" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ── Annotation Popover ──────────────────────────────────────────────────────

function AnnotationPopover({
  style,
  label,
  onConfirm,
  onCancel,
}: {
  style: React.CSSProperties;
  label?: string;
  onConfirm: (comment: string) => void;
  onCancel: () => void;
}) {
  const [comment, setComment] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onConfirm(comment);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onCancel();
    }
  };

  return (
    <div
      style={style}
      className="bg-cc-card border border-cc-border rounded-lg shadow-xl p-3 text-sm"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-2 mb-2 min-w-0">
        <span className="text-cc-fg truncate text-xs">{label || "Element"}</span>
      </div>
      <input
        ref={inputRef}
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add comment (optional)..."
        className="w-full bg-cc-bg border border-cc-border rounded px-2 py-1.5 text-sm text-cc-fg placeholder-cc-muted outline-none focus:border-cc-primary"
      />
      <div className="flex justify-end gap-2 mt-2">
        <button
          onClick={onCancel}
          className="px-2.5 py-1 text-xs text-cc-muted hover:text-cc-fg rounded hover:bg-cc-hover transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => onConfirm(comment)}
          className="px-2.5 py-1 text-xs text-white bg-blue-600 hover:bg-blue-500 rounded transition-colors"
        >
          Add
        </button>
      </div>
    </div>
  );
}
