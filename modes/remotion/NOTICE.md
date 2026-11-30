# Remotion mode sources

The mode credits [troyhua/claude-code-remotion](https://github.com/troyhua/claude-code-remotion) for the original example workflow. Its example repository was reviewed through [`1136ee0`](https://github.com/troyhua/claude-code-remotion/commit/1136ee0).

## Remotion authoring rules

The original 37 Markdown rules and three TSX examples in `skill/rules/` match
the Git blobs in [remotion-dev/skills at `d5d3955`](https://github.com/remotion-dev/skills/tree/d5d395582c6227249cec74f53ab79aca77a4ff16/skills/remotion/rules),
package version 4.0.437. Remotion maintains these materials in
[`packages/skills`](https://github.com/remotion-dev/remotion/tree/v4.0.438/packages/skills)
under the [upstream license](https://github.com/remotion-dev/remotion/blob/v4.0.438/LICENSE.md).

The 0.3.1 skill was checked against the rules at the installed runtime tag
`v4.0.438` and the [official skills at `a3f4098`](https://github.com/remotion-dev/skills/tree/a3f4098a2afd0e13f6a6f8c8760e275f75457ea9/skills)
(4.0.547). Its timing, media preparation, font loading and component
examples reflect the APIs available in the host and seed. Newer Studio
timeline editing, canvas elements and effects depend on later releases.
The standalone render, deployment and Studio setup skills have separate
entry points upstream. Pneuma supplies its own player and export workflow.
