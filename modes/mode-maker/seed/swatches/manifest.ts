const manifest = {
  name: "swatches",
  displayName: "Swatches",
  version: "1.0.0",
  description: "Fan out a color palette, edit its inks and proof text contrast.",
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="2" width="6" height="19" rx="2"/><path d="m9 10 7-7 4 4L8 20M14 15h8v6H6M3 8h6M3 13h6"/><circle cx="6" cy="18" r=".6"/></svg>',
  skill: {
    sourceDir: "skill",
    installName: "pneuma-swatches",
    mdScene:
      "You and the user are shaping color palettes in Swatches. The printed fan and contrast proof respond to edits in palettes.json, which the user can also change in the viewer.",
  },
  viewer: { watchPatterns: ["palettes.json"], ignorePatterns: [".pneuma/**", ".git/**"] },
  sources: { files: { kind: "file-glob", config: { patterns: ["palettes.json"] } } },
  viewerApi: { workspace: { type: "single", multiFile: false, ordered: false, hasActiveFile: false } },
  init: {
    contentCheckPattern: "palettes.json",
    seedFiles: { "seed/palettes.json": "palettes.json" },
    seeds: [{ id: "inks", sourceKey: "seed/palettes.json", displayName: "Studio inks" }],
  },
};

export default manifest;
