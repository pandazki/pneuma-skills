// src/replay-engine.ts
import { useStore } from "./store/index";
import type { ChatMessage } from "./types";
import {
  ServerReplayProvider,
  StaticPackageProvider,
  type PackageWatch,
  type ReplayDataProvider,
} from "./replay/provider";

let playbackTimer: ReturnType<typeof setTimeout> | null = null;

/** Active data source for the current replay session (server or static package). */
let activeProvider: ReplayDataProvider | null = null;

/** Navigate viewer to the file being edited in a tool_use message */
function navigateToEditedFile(msg: any) {
  const content = msg.message?.content || msg.content || [];
  const toolUseBlocks = content.filter((b: any) => b.type === "tool_use");
  for (const tool of toolUseBlocks) {
    const rawPath = tool.input?.file_path || tool.input?.path;
    if (rawPath && typeof rawPath === "string") {
      const s = useStore.getState();
      // Match content set — handle both relative and absolute paths
      const matchingCs = s.contentSets.find((cs: any) =>
        rawPath.startsWith(cs.prefix + "/") || rawPath.includes("/" + cs.prefix + "/")
      );
      if (matchingCs && s.activeContentSet !== matchingCs.prefix) {
        s.setActiveContentSet(matchingCs.prefix);
      }
      // Extract relative file path within content set
      let itemPath = rawPath;
      if (matchingCs) {
        const csIdx = rawPath.indexOf(matchingCs.prefix + "/");
        if (csIdx >= 0) {
          itemPath = rawPath.slice(csIdx + matchingCs.prefix.length + 1);
        }
      }
      const matchingItem = s.workspaceItems.find((item: any) =>
        item.path === itemPath || rawPath.endsWith("/" + item.path)
      );
      if (matchingItem) {
        s.setActiveFile(matchingItem.path);
      }
      break;
    }
  }
}

export function startPlayback() {
  const store = useStore.getState();
  if (!store.replayMode || store.isPlaying) return;
  store.setIsPlaying(true);
  scheduleNext();
}

export function stopPlayback() {
  if (playbackTimer) {
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
  useStore.getState().setIsPlaying(false);
}

async function scheduleNext() {
  const store = useStore.getState();
  if (!store.isPlaying || !store.replayMode) return;

  const { replayMessages, currentSeq, playbackSpeed } = store;
  if (currentSeq >= replayMessages.length) {
    // End of replay — ensure last checkpoint is loaded
    const checkpoints = store.replayCheckpoints as any[];
    if (checkpoints.length > 0) {
      const lastCp = checkpoints[checkpoints.length - 1];
      await checkoutCheckpoint(lastCp.hash);
      store.setActiveCheckpoint(lastCp.hash);
    }
    stopPlayback();
    return;
  }

  const msg = replayMessages[currentSeq];
  displayMessage(msg);

  // Switch checkpoint when an assistant message contains Edit/Write tool_use
  // This makes files change as the agent describes its edits, not after
  const checkpoints = store.replayCheckpoints as any[];
  let checkpointSwitched = false;
  if (checkpoints.length > 0 && msg.type === "assistant") {
    const hasFileEdit = (msg as any).message?.content?.some((b: any) =>
      b.type === "tool_use" && (b.name === "Edit" || b.name === "Write" || b.name === "NotebookEdit")
    );
    if (hasFileEdit) {
      // Count how many file-editing assistant messages we've seen
      let editCount = 0;
      for (let i = 0; i <= currentSeq; i++) {
        const m = replayMessages[i] as any;
        if (m.type === "assistant" && m.message?.content?.some((b: any) =>
          b.type === "tool_use" && (b.name === "Edit" || b.name === "Write" || b.name === "NotebookEdit")
        )) {
          editCount++;
        }
      }
      const cpIdx = Math.min(editCount - 1, checkpoints.length - 1);
      if (cpIdx >= 0) {
        const targetCp = checkpoints[cpIdx];
        if (targetCp && store.activeCheckpointHash !== targetCp.hash) {
          await checkoutCheckpoint(targetCp.hash);
          store.setActiveCheckpoint(targetCp.hash);
          checkpointSwitched = true;
        }
      }
    }
  }

  // Auto-navigate to edited file AFTER checkpoint loads (content sets need to be current)
  if (checkpointSwitched && msg.type === "assistant") {
    navigateToEditedFile(msg);
  }

  store.setCurrentSeq(currentSeq + 1);

  // Fixed-rhythm delay — skip real time gaps (user thinking time is irrelevant)
  const baseDelay = msg.type === "user_message" ? 400
    : msg.type === "assistant" ? 600
    : 150; // system events, results — quick
  const delay = baseDelay / playbackSpeed;

  playbackTimer = setTimeout(scheduleNext, delay);
}

/** Strip internal XML blocks injected by the system (viewer-context, user-actions, etc.) */
function stripInternalTags(content: string): string {
  return content
    .replace(/<viewer-context[\s\S]*?<\/viewer-context>\s*/g, "")
    .replace(/<user-actions[\s\S]*?<\/user-actions>\s*/g, "")
    .replace(/<system-reminder[\s\S]*?<\/system-reminder>\s*/g, "")
    .replace(/<context[\s\S]*?<\/context>\s*/g, "")
    .trim();
}

function displayMessage(raw: any) {
  const store = useStore.getState();

  if (raw.type === "user_message") {
    const cleanContent = stripInternalTags(raw.content || "");
    if (!cleanContent) return; // Skip empty messages (context-only)
    const chatMsg: ChatMessage = {
      id: raw.id || `replay-user-${Date.now()}-${Math.random()}`,
      role: "user",
      content: cleanContent,
      timestamp: raw.timestamp || Date.now(),
    };
    store.appendMessage(chatMsg);
  } else if (raw.type === "assistant") {
    const msg = raw.message;
    if (!msg) return;
    const textBlocks = (msg.content || []).filter((b: any) => b.type === "text");
    const text = textBlocks.map((b: any) => b.text || "").join("\n");
    if (!text && !(msg.content || []).some((b: any) => b.type === "tool_use")) return; // Skip empty
    const chatMsg: ChatMessage = {
      id: msg.id || `replay-assistant-${Date.now()}-${Math.random()}`,
      role: "assistant",
      content: text,
      contentBlocks: msg.content,
      timestamp: raw.timestamp || Date.now(),
      parentToolUseId: raw.parent_tool_use_id || null,
      model: msg.model,
      stopReason: msg.stop_reason,
    };
    store.appendMessage(chatMsg);

    // Note: auto-navigation to edited files is done in scheduleNext() AFTER checkpoint loads,
    // so content sets are up-to-date when we try to match paths.
  } else if (raw.type === "subagent_update" && raw.agent) {
    // Roster snapshot — replay, export, and the online player all rebuild the
    // same cards from it (§3.2). `assistant` already carries the attribution.
    store.upsertSubagent(raw.agent, raw.timestamp || Date.now());
  } else if (raw.type === "content_update" && raw.files) {
    // File updates — push to viewer
    store.updateFiles(raw.files);
  }
  // Skip: result, stream_event, system_event, command_output, etc.
}

async function checkoutCheckpoint(hash: string) {
  if (!activeProvider) return;
  try {
    const { files } = await activeProvider.checkout(hash);
    if (files) {
      const store = useStore.getState();
      // Use setFiles (replace all) not updateFiles (merge) — checkpoint is a complete state
      store.setFiles(files);

      // Auto-select first content set and first file so viewer shows content
      setTimeout(() => {
        const s = useStore.getState();
        if (s.contentSets.length > 0 && !s.activeContentSet) {
          s.setActiveContentSet(s.contentSets[0].prefix);
        }
        if (s.workspaceItems.length > 0 && !s.activeFile) {
          s.setActiveFile(s.workspaceItems[0].path);
        }
      }, 50);
    }
  } catch (err) {
    console.warn("[replay] checkpoint checkout failed:", err);
  }
}

/** Choose which checkpoint reflects the workspace at message position `targetSeq`.
 *
 *  Prefers each checkpoint's recorded `messageSeqRange` — a direct message→state
 *  mapping that holds for ANY mode, including ones that generate files by running
 *  a script via Bash (cosmos's projection workflow, remotion renders) rather than
 *  the Edit/Write tools. The old heuristic counted Edit/Write/NotebookEdit calls,
 *  so a script-driven session had `editCount === 0` and pinned the view to the
 *  FIRST checkpoint — which, in a multi-turn session, predates the generated file
 *  and renders an empty viewer ("No cosmos yet"). Seeking to/past the end always
 *  lands on the final checkpoint (the static player's final-state-first default).
 *  Falls back to the Edit/Write count only for legacy packages without ranges. */
function pickCheckpointForSeq(checkpoints: any[], targetSeq: number, messages: any[]): any {
  if (targetSeq >= messages.length) return checkpoints[checkpoints.length - 1];

  const haveRanges = checkpoints.some((c) => Array.isArray(c.messageSeqRange));
  if (haveRanges) {
    let best = checkpoints[0];
    for (const cp of checkpoints) {
      const start = cp.messageSeqRange?.[0];
      if (typeof start === "number" && start <= targetSeq) best = cp;
    }
    return best;
  }

  let editCount = 0;
  for (let i = 0; i < targetSeq && i < messages.length; i++) {
    const m = messages[i];
    if (m.type === "assistant" && m.message?.content?.some((b: any) =>
      b.type === "tool_use" && (b.name === "Edit" || b.name === "Write" || b.name === "NotebookEdit")
    )) {
      editCount++;
    }
  }
  const cpIdx = Math.max(0, Math.min(editCount - 1, checkpoints.length - 1));
  return editCount === 0 ? checkpoints[0] : checkpoints[cpIdx];
}

/** Seek to a specific position — displays all messages up to that point instantly */
export function seekTo(targetSeq: number) {
  const store = useStore.getState();
  const wasPlaying = store.isPlaying;
  if (wasPlaying) stopPlayback();

  // Clear existing messages — and everything derived from them. The roster,
  // the open agent view and the unread flag are a projection of the messages
  // that have been folded so far, so scrubbing back has to drop them too or
  // the rebuilt conversation keeps cards for agents it has not spawned yet
  // (orphan cards, since their anchors are gone with the messages).
  store.setMessages([]);
  store.resetSubagents();

  // Display all messages up to targetSeq instantly
  for (let i = 0; i < targetSeq && i < store.replayMessages.length; i++) {
    displayMessage(store.replayMessages[i]);
  }

  store.setCurrentSeq(targetSeq);

  const checkpoints = store.replayCheckpoints as any[];
  if (checkpoints.length > 0) {
    const bestCp = pickCheckpointForSeq(checkpoints, targetSeq, store.replayMessages as any[]);
    checkoutCheckpoint(bestCp.hash);
    store.setActiveCheckpoint(bestCp.hash);
  }
}

/** Shared replay bootstrap: load via the active provider, enter replay mode,
 *  then position playback. */
async function beginReplay(opts: { autoplay: boolean; startAtEnd: boolean }) {
  if (!activeProvider) return;

  const { manifest, messages } = await activeProvider.load();

  // Sort checkpoints by timestamp to ensure chronological order
  const sortedCheckpoints = [...manifest.checkpoints].sort(
    (a: any, b: any) => a.timestamp - b.timestamp
  );

  useStore.getState().enterReplayMode({
    messages,
    checkpoints: sortedCheckpoints,
    metadata: {
      title: manifest.metadata.title,
      mode: manifest.metadata.mode,
      totalTurns: manifest.metadata.totalTurns,
      duration: manifest.metadata.duration,
    },
    summary: manifest.summary,
  });

  if (opts.startAtEnd) {
    // Final-state-first: render the finished result + full history; user can
    // scrub back through earlier turns. seekTo lands on the last checkpoint.
    seekTo(messages.length);
  } else if (sortedCheckpoints.length > 0) {
    await checkoutCheckpoint(sortedCheckpoints[0].hash);
    useStore.getState().setActiveCheckpoint(sortedCheckpoints[0].hash);
  }

  if (opts.autoplay) startPlayback();
}

/** Load a replay package from the local Bun server (tar.gz path or extracted
 *  directory). Plays from the beginning — the original `--replay` behavior. */
export async function loadReplay(packagePath: string) {
  useStore.getState().setStaticPlayer(false);
  activeProvider = new ServerReplayProvider(packagePath);
  await beginReplay({ autoplay: true, startAtEnd: false });
}

/** Load a materialized play package from its base URL into the hosted player.
 *  Opens on the finished result with full history available to scrub. */
export async function loadStaticReplay(baseUrl: string, watch?: PackageWatch) {
  useStore.getState().setStaticPlayer(true);
  activeProvider = new StaticPackageProvider(baseUrl, watch);
  await beginReplay({ autoplay: false, startAtEnd: true });
}
