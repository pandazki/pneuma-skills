import manifest from "./manifest";
import Preview from "./viewer/Preview";

export default {
  manifest,
  viewer: {
    PreviewComponent: Preview,
    workspace: manifest.viewerApi.workspace,
    updateStrategy: "incremental",
    extractContext(selection: { content?: string } | null) {
      if (!selection?.content) return "";
      const text = selection.content.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return `<viewer-context file="palettes.json">\n${text}\n</viewer-context>`;
    },
  },
};
