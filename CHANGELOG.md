# Changelog

All notable changes to this project will be documented in this file.

## [3.68.1] - 2026-12-18

### Fixed

- **Draw and other downloaded modes** — Pneuma now uses the viewer included in each download. An unnecessary rebuild could leave the Draw canvas unable to open on Windows ([#178](https://github.com/pandazki/pneuma-skills/issues/178)).

## [3.68.0] - 2026-12-15

### Added

- **Pixel characters in Sprite** — Start with your own drawing or one of 14 style starters. Review a playable direction before Nano Banana 3 draws the rest. Build four-way or eight-way walk, run and idle cycles at 32, 48, 64 or 128 pixels, plus 14 everyday gestures at 64 pixels. Use OpenRouter or bring back images from the web app.
- **Six editable Tidepost characters** — Follow the postwoman around the island or stop at the teahouse. The five new gallery films use the same 248 frames you can open, adjust and export with Aseprite JSON.

### Improved

- **Compare the same step from every side** — Pause a pixel animation, turn with the compass or keyboard, and inspect each footfall against its pivot. Redraw one direction and its mirror while keeping the other drawings, timing and previews.

### Fixed

- **Local galleries** — Opening a first-party mode directly from its checkout directory now finds the same packaged examples as opening it by name.

## [3.67.0] - 2026-12-14

### Added

- **23 editable examples across 19 modes** — Open a gallery project to explore its source and make it your own. Guide a knight through a rainy abbey, watch a paper harbour light up, read an illustrated newspaper or explore database indexes with three different audiences.
- **Codex in Remotion** — Start a Remotion session with Codex, edit the animation and preview it frame by frame. Try the new eight-second Bass in Print poster.

### Fixed

- **Document preview** — The reading pane follows the app theme until you choose your own, keeping the text and background legible when switching themes.
- **Gridboard backgrounds** — Updating the board colour preserves the background image and grid.

### Improved

- **Launcher previews** — Webcraft, Slide and Remotion now feature Night Mail, In Orbit and Bass in Print.
- **Authoring guidance** — Webcraft shows how to register a single page, Cosmos explains how to keep project files portable, and Mode Maker demonstrates the current viewer API.
- **Chat prompts** — Selection and connection messages work across agent backends.

## [3.66.0] - 2026-12-10

### Added

- **Papercraft mode** — Build pop-up paper worlds for any subject: printed cardstock pieces that fold up from a page, with soft shadows, a tilt-shift lens and paper sounds. The viewer plays the world live; you can scrub a film frame by frame, fold and replay it, switch between 16:9, 9:16, 1:1 and 4:5 frames and golden, dusk or night light, and point at a spot to give the agent its world coordinates. Export renders the film as an MP4 in the browser, frame-exact, with its sound mixed in. It starts from an original Lantern Harbour film or a countryside example, and shared sessions play in the online player.
- **Mode export pages** — A mode can ship its own export tool as one page in its package; it opens from the Export button and the desktop export window like the built-in exports.

### Fixed

- **Shared sessions with several projects** — The online player has a project picker in its header, so every project in a shared session can be opened, not only the first.
- **Images in shared sessions** — Viewers that list images from the workspace, such as saved review frames, show them in the online player as they do in a live session.
- **Saved API keys** — Keys saved in the launcher under a different home folder, for example after copying `~/.pneuma` from another account or machine, are now shown as not set instead of being passed on as unreadable text that failed with an authentication error. Enter them again once to fix them.

## [3.65.0] - 2026-12-09

### Added

- **Sprite example characters** — The empty Sprite workspace now offers the showcase characters as ready-made examples: Pip in eight directions with a 3D model and three outfits, a props set, Kael's move set and cutscene, and Mira's storyboarded ritual. Each card shows its download size, and a character is downloaded only when you pick it.
- **Downloaded seed content** — A mode can keep large example content on the CDN instead of in its package. A picked example is verified against a pinned size and checksum before anything is copied, then reused by later sessions without downloading again.

### Fixed

- **Sprite motion removal** — Removing a motion also removes the clip it borrowed its movement from and its storyboard keyframes, instead of leaving them behind with nothing using them.
- **Sprite 3D view** — Compressed 3D models load in the viewer.

## [3.64.0] - 2026-12-01

### Added

- **Desktop session links** let you return from a collected work in Pneuma Base to its original Skills session. An already running session comes to the front. The link checks the session's creation time so a replacement at the same path opens only from its own link.

### Fixed

- **Restored slide decks** load slides, themes, relative images and thumbnails from the selected deck when a workspace contains multiple decks. Preview and capture also resolve folder names containing spaces or `#`.
- **Shared session links** open the hosted player at `/s/<id>`.

## [3.63.5] - 2026-11-30

### Improved

- **Webcraft design reviews** check right-to-left layouts, keyboard and hover states, and reduced-motion behavior. The updated Impeccable guidance also covers aligning control labels by eye and generating transparent cutouts.
- **Kami paper layouts** choose Chinese type by script and publication purpose, align table edges with body text, and put a portfolio introduction or an investment thesis where readers first look for it.
- **Illustrate mascot batches** use the same lower-left composition across candidates by default, making changes in shape, expression and color easier to compare.
- **Slide planning** distinguishes a live talk from a deck people will read on their own. Outlines reserve spoken detail for the presenter and keep the evidence a reader needs alongside each chart.
- **Cosmos guided tours** introduce concepts before their first use and ground each stop in the selected node's source material.
- **Remotion authoring** identifies which features work in the built-in player and which need standalone Studio or the CLI. Examples cover frame-rate-aware animation, accurate media trims and reading metadata from local files.
- **Sprite transition reviews** check movement on both sides of an exported Rive transition. This catches an abrupt reversal or extra pause even when the first and last poses match.

## [3.63.4] - 2026-11-23

### Improved

- **Faster desktop launcher** — The home page loads its own interface and language on demand. In 32 local Electron starts per version, the English home page loaded 54% less JavaScript and its 90th-percentile time to become browsable fell from 1.04 seconds to 0.73 seconds.
- **Agent checks on demand** — Browse projects, open saved sessions for viewing and watch replays with every agent CLI idle. Starting an editing session checks the chosen backend. Kimi’s capability check now runs asynchronously, so the project list stays responsive while Kimi is being checked.

## [3.63.3] - 2026-11-17

### Fixed
- **Session window flicker while content scrolls** — The session shell no longer redraws the whole window on every frame. The dark theme's background glows are static gradients instead of blurred shapes with an endless pulse, and the large frosted-glass layers behind the card, the in-window agent chat and its input are gone. These made the window flicker while pages or long chats scrolled, until the chat was torn off into its own window. The look is unchanged apart from the glow no longer pulsing; GPU work while scrolling drops by about two thirds, and an idle session draws nothing.
- **Fewer background re-renders** — The 5-second collaboration status check no longer re-renders the open mode viewer when nothing changed.
- **Windows desktop builds** — The launcher skeleton page now builds on Windows (3.63.2's Windows installers were rebuilt with this fix after release).

## [3.63.2] - 2026-11-17

### Improved
- **Startup shows the launcher's shape right away** — The desktop app no longer opens a small splash window. Its launcher window appears at once, in your saved theme, with a skeleton of the launcher's layout, and the same window fills in when the service is ready. In a browser the launcher's first paint is that same skeleton. The "Loading agents… / Loading local modes…" lines are gone: each section keeps its own placeholder until its data arrives, so recent sessions no longer wait for the mode list. Load failures still show an error with Retry.
- **Launcher data starts loading sooner** — The launcher no longer waits behind a loading placeholder before requesting its data, so its first requests go out about 300 ms earlier.

## [3.63.1] - 2026-11-16

### Fixed
- **Collaboration setup re-check appears only when it can help** — The setup guide no longer shows an always-on "Check again" link. It appears only after the status could not be read, or while Temporary internet or Own domain still waits for cloudflared, as a small refresh icon that spins while it checks. Same network shows just "Ready. No tunnel needed."
- **Setup guide spacing in the Session collaboration panel** — The panel's own paragraph and heading styles no longer override the guide's layout, so the description no longer touches the connection choices and the status line sits level with its control.

## [3.63.0] - 2026-11-08

### Added
- **Sticker Pack mode (表情包)** — Turn one photo or original character into a pack of animated chat stickers. The character is redrawn once as a flat, outlined sticker figure, then each sticker is one GPT Image 2.6 GIF drawn from that picture, with its caption lettered in and a white die-cut border so it reads on dark chats too. Rights are asked first, and every paid step is quoted and waits for a yes.
- **A panel that plays what ships** — Every take loops on the light and dark chat backgrounds at chat size and can be stepped frame by frame; trimming a loop plays the trimmed frames. A phone-width chat preview sends the whole pack in order, and earlier takes stay one click away.
- **One export per store, checked against its rules** — 240-pixel GIFs with cover, icon, banner and reward art for WeChat; 512-pixel VP9 video stickers with a thumbnail for Telegram; APNGs with main and tab images for LINE. Loops are fitted to each store's size and length limits, and each platform tab shows a checklist from its official rules, the listing text to paste and an upload zip. Rules no official source confirms show as warnings, not passes.
- **Seed pack 打工牛马** — Eight office-life stickers of the Toon Series mascot, redrawn flat and ready to export. Sticker packs also open in the hosted player.

### Improved
- **Generated GIFs survive a slow CDN** — GIF downloads from fal.ai retry for about 90 seconds before failing, and a sticker whose download failed can be fetched again from its recorded request at no new cost (Sprite's GIF source gains the same retries).
- **Agent screenshots show the whole object** — A mode can capture an addressed object drawn whole rather than the visible viewport, or refuse with a reason, instead of returning a picture of something else.

## [3.62.0] - 2026-11-06

### Added
- **Sprite review tools** report drawing changes, holds and alpha changes with timing tied to the actual artifact. Optional edge-protected alpha cleanup writes a separate copy. Final PNG, atlas and GIF comparison produces pixel evidence and playback metadata without replacing the original or claiming artistic improvement.

### Improved
- **Sprite subjects beyond characters** use their descriptions and actions for structure, materials and motion. Prompts support people, animals, props, icons, effects and abstract animation, including requested trails, translucency and disappearance, while preserving recorded generation requests.

## [3.61.1] - 2026-11-05

### Changed
- **Current models everywhere: Claude 5.5 and the GPT-6 tiers** — Nothing older than Claude Opus / Sonnet / Haiku 5.5 or GPT-6 Luna, GPT-6.1 Terra, GPT-6.1 Sol and GPT-6 Astra is chosen by default any more:
  - WordTaste's hosted writer defaults to Claude Sonnet 5.5 (was Sonnet 5).
  - Plotwise writes its screenplay, detour and question scenes and narration checks with GPT-6 Luna, at half the token price of GPT 5.6 Luna; in a side-by-side run on the seed course it kept every clip within its speech budget where GPT 5.6 Luna left three over it.
  - Brand's vector assets always use the measured defaults (Sunburst, medium quality, GPT-6.1 Terra as the author), and the script refuses SVG authors before GPT-6, which broke or collapsed icon sets in measured runs.
  - The WebCraft console seed lists the current models at their list prices.

### Improved
- **Lucid prices GPT-6 sessions** — The cost panel prices sessions run on GPT-6 Sol, Terra and Luna instead of showing them as unpriced; older GPT 5.6 sessions stay priced.

## [3.61.0] - 2026-11-05

### Added
- **Sprite motions from one animated GIF** — Sprite gains a fifth way to make a motion: GPT Image 2.6 draws the whole animation as a GIF from the character's references in about 20 seconds, with every frame already in register and on a transparent background. Frames are cut one per drawing at the GIF's own timing, scaled to the height of the character's other motions, then aligned, packed and inspected like any other motion. It suits outlined and cel-shaded characters best (GIF edges are hard and the palette is limited); sheets and clips remain for soft styles and pixel art. Every take is kept with its request, so a retake never replaces a paid one.
- **Brand vector assets** — Brand Studio can generate real SVG icon sets, pictograms and simple geometric marks with GPT Image 2.6 on fal.ai. Each file is checked before it is recorded: whether it is pure vector, whether it uses text or colours outside the palette, and whether it carries anything active that must not be distributed. Wordmarks stay in real type, and an SVG is a new drawing that cannot trace an approved raster mark. Defaults were chosen by repeated comparison (Sunburst, medium quality, GPT-6.1 Terra as the vector author); a set takes about a minute.

### Improved
- **GPT Image 2.6 in every image workflow** — All image-generating modes move from GPT Image 2.5 to 2.6 on OpenRouter: Flare for new images, Sunburst for edits, about 50% faster at the same token prices. Both can now return a real transparent background. Recorded 2.5 calls can still be retried by name.
- **Transparent artwork is legible in Brand Studio** — Image works sit on a light ground in the workbench, detail and compare views, so dark-ink icons and cut-out characters no longer disappear against the dark card.
- **Brand Studio states the wait before a paid call** — The agent says what a generation makes and how long it takes before it runs, keeps its working renders inside the project where the chat can show them, and checks legibility at the size it claims.

### Fixed
- **Sprite no longer mis-samples GIFs as video** — Clip commands used the frame rate ffprobe guesses for a GIF and could repeat early frames and drop the end of the motion. Every clip command now refuses a GIF and points to the GIF source, which cuts each frame exactly once.
- **Sprite viewer actions refuse a misplaced address** — Navigating, playing or reading playback with the address outside `params.address` used to report success while the stage stayed where it was. The action now refuses and shows the correct shape.
- **Brand links to a work render as cards** — Brand Studio now teaches the locator tag's format, so a link to a work arrives as a clickable card instead of raw text.

## [3.60.4] - 2026-11-03

### Fixed
- **Toon Series launches after download** — Starting a downloaded Toon Series session no longer fails with "Cannot find module '../_shared/scripts/craft-project.mjs'". Installed catalog modes now get the package's shared scripts beside them, as they have in a source checkout.
- **WordTaste no longer downloads a parser at launch** — The Markdown parser that WordTaste's draft view needs now ships inside its download. Launching works offline and always uses the tested version; before, Bun fetched whatever version was newest from npm when the mode loaded, and the mode could not start without it.
- **Catalog releases check what an installed mode can load** — Publishing refuses a catalog mode whose manifest needs code an installed copy cannot reach, and the test suite loads every catalog mode from its installed layout.

## [3.60.3] - 2026-11-03

### Fixed
- **Sprite showcase previews** — Opening Sprite now displays its animations correctly instead of broken images. The previews use silent WebM loops with no player controls in both the launch dialog and mode gallery.

## [3.60.2] - 2026-11-02

### Improved
- **Faster desktop startup** — The launcher prepares alongside its local service and reuses one asynchronous shell environment lookup. Opening the app no longer waits for a Claude-only version check.
- **Local browsing stays responsive** — Modes, sessions, and projects load independently of backend checks and the community directory. Community loading and failures have visible status and retry controls, while the last successful results remain available.

### Fixed
- **Smoother launcher handover** — The splash stays visible until the launcher appears, and reopening a minimized launcher restores it correctly. Session creation still waits for an available backend.
- **Startup handoffs stay queued** — Multiple handoff links received while the app starts are all processed; a later request no longer replaces earlier work.
- **Agent setup recovers without a reload** — Returning to the launcher rechecks installed agents, and enabling or hiding a backend in Settings immediately updates session launch availability.

## [3.60.1] - 2026-11-02

### Added
- **Kami charts from data** — Bar, line, horizontal bar, donut, candlestick, and waterfall charts are generated from a JSON spec instead of drawn by hand, and a check fails any chart whose marks were edited afterwards. The generator follows tw93/kami V1.18.0 and draws the same marks as upstream for the same data.

### Improved
- **Kami follows tw93/kami V1.18.0** — Derived figures stay beside the numbers they come from, headings lose decorative labels, slides use a larger type scale, a resume without enough material for two pages reports the gap instead of padding, and visual repair stops after three rounds.
- **Webcraft follows Impeccable.style skill v4.8.0** — Each visitor mode limits how far a design direction reaches: working screens keep standard controls, documentation keeps a calm reading column, and landing pages show their main action in working form. App screens and docs are built from code rather than an image mock, and the typography, hardening, and audit guidance follow the latest upstream text.
- **Webcraft command bar starts collapsed** — The Impeccable command sidebar opens as a narrow icon rail, leaving more room for the preview; every command is still one click away and the toggle expands the labelled list.

## [3.60.0] - 2026-10-30

### Added
- **Sprite becomes a game asset pipeline** — From one character: a whole move set booked at one quoted price (idle, walk, run, jump, attack, hurt, death, cast, guard, victory), props and icons drawn in one visual language and animated together, outfit and skin variants, and a rigged 3D model with animations from Meshy's library, turned and played on the stage.
- **Eight directions from one clip** — The character is drawn once per facing on a 3×3 sheet and each state is one clip of all eight moving in sync, cut into a motion per facing on one shared loop window. Every facing is checked against its drawing before anything is cut, and a take that turned or swapped its copies is refused. Walk and idle hold all eight; a fast run is offered four ways.
- **Borrowed and directed motion** — Drive a character through a filmed performance from the motion library, your own video or another character's motion (Kling v3 Motion Control, Wan 2.2 Animate), give an existing motion a new look frame for frame, storyboard a custom move as timed beats with keyframes, and shoot cutscenes with your cast.

### Improved
- **Video showcases in the launcher** — A mode's showcase highlights can be recorded videos; Sprite's nine are rendered from assets the mode really made.

## [3.59.0] - 2026-10-29

### Added
- **Toon Series mode (动画单元剧)** — Lock a cast of original characters once, then make a recurring no-dialogue comedy series one episode at a time. The series bible (character look, design sheets, style lock) is the single source every storyboard and Seedance 2.5 prompt is assembled from, so the protagonists keep looking like themselves across episodes. Episodes record the bible version they were shot under and are flagged when a character changes later.
- **A creation canvas built around consistency** — The cast wall stays beside every decision, the shot strip is the storyboard, the shot list and the timeline at once, and each picture is stamped with the sheets and model that made it. Frame-sampled review compares every shot with the sheets (matches, drifted, not in shot), and a single panel or a span of shots can be redrawn or re-shot and spliced into the final on its real cuts.
- **Honest spend for generated media** — Every paid image or video call is recorded before it is sent and priced before you approve it; a cancelled or timed-out request is shown as possibly billed, never as free. Without API keys the mode prints prompts ready to paste into Jimeng / Dreamina.
- **Seed series 光和牛马** — Pneuma's two soul-form mascots, with a real 30-second first episode, shot and checked. Inspired by 10291124jcjc-dotcom/ai-anime-series; see the mode's NOTICE.

### Improved
- **Shared record for generated media** — Modes can now record AIGC assets, their lineage and their cost through one shared craft project layer instead of each keeping its own ledger.
- **Agent screenshots land on the right object** — Capturing a scene or a character first navigates to it (this also corrects Backlot's script-scene and bible-character captures).

## [3.58.2] - 2026-10-27

### Fixed
- **Viewer links preserve the conversation** — Links opened in a new window from a desktop viewer now go to the system browser, including local preview URLs. Closing the opened page no longer stops the original session.
- **Explicit app window routing** — Session, project, background-session, and export controls retain their desktop windows and report opening failures. Detached chat and export windows follow the same browser-link behavior without taking ownership of the session.

## [3.58.1] - 2026-10-15

### Improved
- **Simpler Collaboration Beta controls** — Start on your local network with your name, then use Share, Comments, and Chat. The settings gear groups public access, members, and references, with advanced connection and management controls collapsed until needed.
- **Clearer invitations and setup** — Choose View only or Comment & chat, create a link with a one-hour default, and expand expiry or link management when needed. Setup guidance follows the new navigation and retains a complete request to copy into Claude Code or Codex.

### Fixed
- **Accurate sharing status** — Distinguish a ready workspace from one still opening, sharing turned off, or an offline host, and offer invitations only when the shared room is ready.
- **Reliable link-copy feedback** — Report success or failure for the current link; an earlier copy operation can no longer overwrite feedback after the Project URL changes.

## [3.58.0] - 2026-10-15

### Added
- **Collaboration Beta** — Share Webcraft workspaces over LAN or optional Internet access. Invite Project members or room guests with viewing or commenting access, follow another participant's view, see shared pointers, and discuss the work in room chat.
- **Anchored feedback and Send to AI** — Control-click an element to start an anchored comment with a preview when available. Hosts can stage comment threads or chat messages in the private AI composer, including captured comment locations, before adding instructions and sending.
- **Collaboration setup guidance** — Settings explains connection options in all seven interface languages, checks local prerequisites, and provides a setup request to copy into Claude Code or Codex.

### Improved
- **Shared presence and image previews** — Keep pointers and following aligned through viewer navigation and reconnects, and capture selected images for comment previews while retaining the selected location if an image cannot be captured.
- **Safe viewer upgrades** — Republish current content as a new viewer revision while retaining rooms, members, invitations, comments, chat, and pinned-reference metadata. Retired viewer revisions report their unavailability, and active collaboration sessions defer authority replacement until they close.

## [3.57.3] - 2026-10-13

### Fixed
- **Smart Handoff backend selection** — New project sessions now start with the backend you selected, including Codex, instead of falling back to Claude Code. The confirmation card shows that choice, and retries preserve it while the source agent prepares the brief.
- **Backend choices survive refreshes** — Refreshing project details or checking a new workspace no longer resets your selected agent. Results for a previously selected directory cannot change the current launch; existing sessions retain their original backend.

## [3.57.2] - 2026-10-13

### Fixed
- **Recognizable session windows** — Windows, Dock entries and browser tabs show the current session title and project name, with detached chat windows marked “Chat”. Titles follow refinements and renames while preserving manually chosen names.

### Improved
- **Media checks follow media changes** — Shared application changes retain all module and backend checks without reprocessing unrelated video pipelines. Dependency, test-environment and unknown changes still receive full coverage.

## [3.57.1] - 2026-10-12

### Fixed
- **Image model defaults** — New images now use GPT Image 2.5 Flare through OpenRouter, while edits use Sunburst. Reference images alone no longer switch a new generation to the editing model; ClipCraft variants and Backlot frame edits explicitly select Sunburst.
- **Consistent image providers** — Brand Studio and Lucid now prefer the shared OpenRouter image tools, matching the other image-enabled modes and removing Lucid's requirement for a native image-generation tool.
- **Lucid image costs** — The cost panel and status command read actual OpenRouter usage receipts, keep costs scoped to their project, and identify requests without reported prices instead of assuming a fixed per-image charge.

### Improved
- **Tests follow release changes** — Release checks compare against the previous release and run common contracts plus affected modes. Expensive media processing runs only for relevant runtime changes or a conservative full fallback; ordinary tests omit it, while `test:media` and `test:all` remain available explicitly.
- **Optional Sunburst generation** — Upgrade a new image with `--model sunburst`, or use `--image-model sunburst` in Plotwise's sample and playback scripts. Style-sample caches now distinguish image models.
- **Image workflow guidance** — Mode skills, showcase generators and new-mode templates follow the same provider and model policy; historical asset provenance stays intact.

## [3.57.0] - 2026-10-09

### Added
- **Brand book PDF and PNG export** — Save a brand book as a paginated landscape A4 PDF with selectable text and page numbers, or capture the complete book as a PNG image.

### Improved
- **A shared export workbench** — Brand Studio now uses WebCraft's viewport previews, HTML and source-ZIP downloads, and existing deployment options. Both workbenches offer Print / Save PDF, wait for images and fonts, and report capture failures instead of saving partial output.

## [3.56.1] - 2026-10-08

### Improved
- **Public mode documentation** — The catalog omits the internal evolution mode, and the onboarding overview no longer quotes an outdated mode count.

## [3.56.0] - 2026-10-08

### Added
- **Brand Studio** — Develop a coherent brand through visual rules, reusable core assets and representative application examples. Browse by context, inspect reference comparisons and share a brand book that downstream makers can build on.
- **Brand sharing and publishing** — View brand projects in the read-only online player, or export a self-contained brand book for download and deployment through Vercel or Cloudflare Pages. Includes the original Morrow example brand and launcher showcase.

### Fixed
- **Accurate history playback** — Moving to an earlier checkpoint now removes projects and files that did not exist yet, keeping viewers in sync with the selected version.
- **External modes reopen from recent sessions.** Installed GitHub modes resolve from their local cache when a session resumes.
- **Viewer failures can recover without losing your work.** Dependency downloads retry transient network and certificate errors with TLS verification intact. A failed viewer shows its error and a retry button while the conversation and agent stay connected.
- **Incomplete viewer builds are rebuilt.** Partial installs and bundles no longer leave a session stuck loading or return an HTML page as a JavaScript module.

## [3.55.1] - 2026-09-28

### Improved
- **Sprite's agent opens the Export tab itself.** It now looks at the tab and captures it before handing off, instead of reading the file list. `navigate-to` takes an optional `tab`.
- **Every paid video helper says what it cost.** Video background removal, frame interpolation and H3 video now print a cost line, like cut-outs and Seedance already did. When a price can't be established, the line says why instead of guessing. The green-screen matte price follows fal's current list, $0.025 per 30 frames.

### Fixed
- **A motion keeps its edge-fringe measurement.** `keyFringe` now reaches the project record, and the Inspect panel shows it next to the plate-colour residue against the same thresholds the scripts use.

## [3.55.0] - 2026-09-27

### Added
- **Sprite follows what you are making.** There are four routes: a move set for a game, your own picture brought to life, a looping animation for a page, or a mascot for an app. The route decides the few plain questions the agent asks, which motions it offers and where it stops. The stage header shows what each route needs.
- **Bring a picture to life.** Upload a still and it breathes within seconds, with no model call. The body swells along a row you can see, the head rises and falls with each breath, and the motion records how far.
- **Pixel art that stays pixel art.** Every sheet snaps to a true pixel grid at the height you chose, and one palette covers all motions. A sheet drawn at a different size is corrected or refused before anything is written. Colourways, such as a red team and a blue team, come as extra downloads.
- **Four-direction characters.** One reference per facing keeps every sheet on-model. The other side is mirrored for free, or drawn separately when something is on one side only. For each facing, the prompt says which of the character's hands is nearer the viewer.
- **Game-engine export.**
  - An Aseprite-format sheet (PNG + JSON) of one motion or the whole character loads in Phaser with one call.
  - Atlases carry the `anchor` that PixiJS uses to stand a sprite on its feet.
  - A ground shadow is optional.
- **Measured sizes.** `sizes` compares a character's standing height across its motions, so "they're all the same size" is a measurement, not a guess.

### Improved
- **Cleaner green-screen edges.**
  - The keyer removes the plate colour from every edge pixel, reading each one against the character's own colours, so warm hair and fur no longer keep a yellow-green rim.
  - The keyer removes floor shadows painted by the video model.
  - `keyFringe` measures what is left.
- **Sheets are cut along the drawing.** When a generated sheet's poses cross its grid lines, each frame is found by the pixels it covers and repacked. On a real attack sheet, clipped frames went from 8 of 16 to 0.
- **Jumps keep their height** when drawn on a baseline or shot with room, and the motion records how high it lifts.
- **Clips are read more accurately.** A walk's full stride, a one-off action and a clip that never repeats are told apart, and near-still loops are no longer padded with extra frames.
- **The agent works in the open.**
  - It states the price and the wait before each paid call, and cut-out and Seedance calls print what they cost.
  - It writes every progress note in your language.
  - It watches each motion on the stage before saying it is done, and looks again when you say something is wrong.
- **Credits.** Methods ported from [aldegad/sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0), and the perfectpixel-studio work behind them, are credited in the mode's `NOTICE.md`.

### Fixed
- **Mirrored motions keep their source's timing.** A mirrored looping idle had played once, at the planned rate.
- **Motions sampled from a video take the frame grid and frame rate of the run** instead of the planned ones.
- **The Sprite stage shows the right things for each route.** A picture brought to life no longer shows a declared size and facing, all of a character's motions share one scale, and a reference registered a moment ago is waited for instead of refused.

## [3.54.0] - 2026-09-25

### Added
- **Sprite exports.** Every ready motion has an Export tab.
  - **Video:** MP4 on a background colour you pick, MOV (ProRes 4444, keeps transparency, for editing software) and WebM with transparency.
  - **Frame animation:** APNG, Lottie and a PNG sequence zip with an `animation.json`.
  - **Rive:** covered below.
  - The formats Sprite already made (GIF, WebP, sheet + atlas and the loop files) show there as ready. A format that hasn't been made yet has a Generate button that asks the agent to export it.
- **Sprite characters as Rive files.** One `.riv` holds the whole character, and its state machine switches between motions.
  - **Preview:** the file plays in the viewer with Rive's official runtime, with one button per motion.
  - **Format:** frames are embedded as WebP (lossless for pixel art), which took a ten-loop character from 81 MB to 13 MB.
  - **Limits:** the frames are raster, so the file plays in every Rive runtime but can't be opened in the Rive editor. Opening it decodes every frame, and the export reports how much memory that takes.
- **Connected Sprite motions.** A transition clip is shot from the idle pose to a loop's first pose, and its reverse serves as the way back.
  - **Measured joins:** both ends of each clip are measured against the loops they join.
  - **Routing:** the Rive file goes through the idle loop at cycle boundaries instead of cutting mid-pose.
  - **Choosing:** `lineup` shows which loops start too far from idle to switch directly.

### Fixed
- **File changes reach the viewer on macOS.** The file watcher opened one watch per file. Under Bun on macOS that dropped changes in large workspaces: a replaced `edl.json` never refreshed Backlot's viewer. It also kept a large workspace from answering for up to 40 s while it started. It now opens one watch per workspace. It is ready in under 0.1 s on a 14,000-file project and delivered every change in end-to-end tests, including edits made while it starts. Linux and Windows keep chokidar. `PNEUMA_WATCHER=chokidar` switches macOS back.
- **Sprite loops keep one size in a Rive file.** Each loop had been cropped and scaled on its own, so switching states made the character 15–40% bigger or smaller. Loops now record their crop and scale, older loops are measured against their clip, and every state draws at the clip's scale.
- **Viewing-only sessions hide request buttons.** A `--viewing` session showed Generate and Regenerate in Sprite, Backlot and Lucid, with no agent to receive them.
- **A mode's viewer is rebuilt when its source changes.** Running from a checkout reused the first compiled viewer indefinitely.
- **A failed start says so.** When every port was taken, Pneuma still printed "ready" and then crashed on shutdown. It now exits with "No free port". A port that another program holds only on 127.0.0.1 or ::1 is also skipped, where before `localhost` quietly reached the other program. The dev server's Vite start fails loudly when Vite exits.
- **`/api/session` reports the session id in viewing sessions.**

### Improved
- **`/api/session` reports watcher health:** the backend, whether it is ready, whether it degraded, and the time of the last event.

## [3.53.2] - 2026-09-24

### Added
- **Backlot registers a finished film.** Some films need more than the cut makes, which is straight cuts with voice-over and one music bed. Titles, captions, UI laid over the picture, dissolves, slowed shots or a re-timed mix are now a finishing pass that the agent builds over the assembly and registers with `cut --finish`. The Cut stage plays that film, says what the pass added and keeps the plain assembly it was made over. Registration refuses when the assembly is stale, when a take is not the one its shot has selected, and when the film's timing has changed but no edit list says how. The skill now asks the agent to assemble, finish, register and look at the Cut stage before delivering. A film copied into `cut/` by hand, which is how a finished film once left the stage reading "nothing yet", is listed by `status` as unregistered.

### Fixed
- **Backlot's cut strip puts voice-over marks at the right second.** Every mark after the first shot was drawn at its second of the shot rather than of the film.
- **Voice-over cut off at the end of a film is reported.** A line still speaking when the picture ends now appears as clipped, with the seconds it loses. Before, it was cut off mid-word without a warning.
- **The frames at each join in a trimmed cut** come from the range the film actually plays.
- **A finish's end card is not labelled as the last take.** When a new film arrives in the Cut stage, the playhead stays where it was.

## [3.53.1] - 2026-09-24

### Fixed
- **Backlot's shot rail shows your free shots.** A free shot never renders a greybox, but the rail and the shot plan pointed its card at the contact sheet that a render would have written, so every card came out black. A card now shows the best picture the shot actually has (the greybox render, reference clip, key frame, rendered sheet or board, and otherwise a frame of its current take). It falls through on a load error, and says "not rendered" only when there is nothing to show. For a free shot, the Previz lane reads "Not needed".

## [3.53.0] - 2026-09-24

### Added
- **New WebCraft seeds.** The brand landing, the Gazette broadsheet and the Carbon Park console are rebuilt from cold-start Opus 5.5 sessions and polished. The landing has an orange identity, a live agent-and-viewer demo and a runnable install command. The Gazette is a full front page and article with seven engravings. The console is a working dashboard: filters, sorting, search, paging, a Usage page and a modal drawer on phones. Together the seeds are 2.9 MB, down from 4.9 MB.
- **New Slide seeds.** The English and Chinese decks, each in dark and light, are rebuilt the same way. They explain the workflow through a file tree, a live-build timeline, an element address and a diff. Small text meets 4.5:1 contrast in every theme, and the Chinese lines break deliberately.
- **Edits that cannot be saved say so.** When WebCraft cannot map an in-preview text edit to exactly one element in the source, or the write fails, the viewer shows a persistent "Edit not saved" notice. The notice names the page, gives the reason and shows your text, with Copy, Retry and Discard.

### Fixed
- **Draw and ClipCraft open again.** In 3.52.x both stayed on "Loading…": the host's React shim exported a hand-picked set of names, and Excalidraw needs `version` while ClipCraft's dependencies need `useInsertionEffect`. The shims now re-export the host packages' full export surface, and a mode build fails when it imports a name the host does not provide. Existing catalog archives work again with this core.
- **Large Sprite projects open in seconds.** A character with thousands of frames never rendered and left a black screen. The workspace snapshot sent every image and video to the page as text (1.89 GB for one project), and the watcher spent 25–40 s registering one watch per frame. Binaries now travel as paths only, for every mode, and Sprite no longer watches its frame directories. The same project renders in under 5 s.
- **WebCraft links keep their query and hash.** Pages now load at their real `/content/<set>/<page>?q#h` address, served by the server, the dev proxy and the online player's service worker. Deep links, section anchors, nested and directory links, and a page's own reload all behave as they do on a deployed site. Shared webcraft links in the online player load their styles, images and fonts.
- **Saving an in-preview edit no longer damages the page.** The whole rendered body used to be written back, which dropped authored scripts and turned prices like `$3.73` into a duplicated page. The edited element is now changed in the source, per page, after its identity is verified.
- **Agent captures are reliable.** An addressed capture waits for the page to actually arrive. It fails clearly when a newer navigation supersedes it or the page does not exist, survives a background tab and a reload mid-capture, and keeps `lang` so text hyphenates as it does on screen.
- **Asset-only changes refresh the WebCraft preview.** A change to a page's CSS, JS or image reloads the page, including one that lands while the page is still loading.
- **Backlot's Cut view no longer widens the whole page.** A long transition strip now scrolls on its own, and the player and header stay in view.
- **Slide PDF export has no trailing blank page.**
- **`/borrow` and `/handoff` work from the npm package.** Their command templates were missing from the published files.

### Security
- **Workspace file access is contained everywhere.** One fail-closed check decides whether a path is inside the workspace. It works on whole path components, resolves symlinks and has no depth limit. Every route that reads, writes or deletes workspace files now uses it: content, the file APIs, exports, seed installation, content-set deletion, scaffold, the file watcher and asset listings. A symlink that points outside the workspace is no longer served or followed.
- **Git calls cannot be steered outside the workspace or given options.** Diff and status paths are literal pathspecs relative to the workspace, run without a shell. Replay checkout hashes must be object ids, and GitHub mode refs are validated before `git fetch`.

## [3.52.2] - 2026-09-23

### Improved
- **A new Pneuma intro in Remotion, in English and Chinese.** The remotion mode's seed gallery now offers the intro film twice, one card per language, rebuilt from a cold-start Opus 5.5 session and refined. It shows one file seen two ways: the agent writes, the viewer renders, you point and it edits. The Chinese version is set in LXGW WenKai and the English in Fraunces and DM Sans, and every face loads before a frame renders. A new mode-catalog scene piles the modes onto a shelf with a small deterministic physics solver, so a preview, a full render and an isolated still show the same pixels. The old matter.js scene disagreed between render contexts. Scene handoffs never leave an empty frame, and the seed's images shrink from 14 MB to 1.4 MB.

## [3.52.1] - 2026-09-23

### Improved
- **Kami follows upstream tw93/kami V1.16.0.** Pages are quieter: decorative brand bars, eyebrow marks, cover rules and card accents are gone — a line now has to separate regions, show state or carry data. Tables get one neutral recipe, a half-empty page is merged with its neighbour instead of padded, bullets no longer need a figure each, and diagrams gain a relationship-geometry check. The three seeds and their gallery images are redrawn to match; a manifest test keeps the old side bars from coming back.
- **WebCraft follows upstream Impeccable.style skill v4.3.1.** The direction contract moves into the page's surface brief so it never ships inside an exported page; `document` confirms an existing DESIGN.md instead of rewriting it; the craft floor bans many-vertex `clip-path` silhouettes and images buried under near-opaque washes; adapt, audit and harden check touch gestures by reading handlers and asking for a device try; workflow questions get advice without edits; `palette.mjs` takes upstream's seed data without the SaaS brand roll-call.

## [3.52.0] - 2026-09-23

### Added
- **Most modes now arrive on first use.** The package ships the starred modes and the framework's own modes; every other mode keeps only its preview images and introduction in the package and is downloaded from the CDN the first time it is opened. Its launcher card, Quick Start tile and the project panel's "Start in any mode" show the download size, a progress bar while it installs, the server's own reason plus a retry if it fails, and behave exactly like a built-in mode once installed. Which modes ship built in is a property of the release (`modes/distribution.json`), not of the mode.
- **Catalog modes are released with the core, by version.** `bun run publish:modes --version X.Y.Z` rebuilds every catalog mode from the release commit and uploads the archives under `official/vX.Y.Z/`, pinned by size and SHA-256 in the packaged `modes/catalog.json`. A prebuilt viewer only runs on the core that built it, so an install from an older release is shown as stale and re-downloads. CI checks that the published catalog covers every catalog mode in the checkout and that every archive is present before it tags or publishes.

### Improved
- **The package is a third smaller.** 187 MB → 128 MB packed, 238 MB → 158 MB unpacked, 2294 → 1199 files — well clear of the npm 413 ceiling the last few releases were brushing against.
- **One bundle builder and one declared host ABI.** Mode viewers built outside the package borrow the host's React, store, i18next and styles through a declared set of globals and vendor shims; `snapshot/mode-build.ts` is the only builder.

### Fixed
- **External modes no longer get a second store.** The launch-time build for an external mode inlined its own copy of the host's Zustand store, so the viewer and the shell silently disagreed about state; it now shares the host's, and each bundle is about 171 KB smaller.
- **Stars survive the split.** A favorite saved before this release under a mode that is now downloaded is moved to the right bucket instead of disappearing.
- **The installer treats an archive as untrusted input.** Absolute paths, `..`, links, devices and a forged install record are refused before anything lands, the archive's core stamp must match the release, and the install record is written last so a half-finished install is never mistaken for a complete one.

## [3.51.0] - 2026-09-22

### Added
- **Backlot mode (片场).** A creator flow from an idea to a finished short film — idea → script → bible → boards → previz → takes → sound → cut — with the creator approving every stage before the next one starts. Previz is a greybox blocked out in headless Blender (`previz_kit.py`: pawns, camera moves, tempo, lens keys, and coloured named landmarks the video model can read); each shot then becomes a Seedance 2.5 take conditioned on the block, on sheets alone, or both, from a prompt pack generated out of the shot record; spoken lines are rendered with voice references and checked by transcript, and `backlot.mjs cut --final` mixes music and VO into the reel. Stage state is derived, never stored, so paid commands gate on approval and `gates open` runs unattended. The viewer carries a stage rail, script / bible / boards / sound / cut views, a greybox player with a 3D inspection lane, lineup, checks and a cost panel. Ships with the `one-inch-of-wind` seed (a wuxia duel); the greybox approach is adapted from modengsir/blender-video-workflows (MIT). Known gap: the idea and script stages have no quality criteria yet, so an unattended run makes a flat film.
- **Sprite seamless loops.** A seamless loop is now a kind of motion: one keyframe → a Seedance 2.5 first-last clip shot with the same image at both ends → optional interpolation (Topaz by default, RIFE or ffmpeg `minterpolate` on request) → green-screen matting → `sprite-sheet.mjs loop`, which cuts every frame and exports `loop.webp`, `loop.apng`, `loop.webm` (VP9 alpha) and `loop.json` (Lottie). The seam is measured against the median frame step and, when nearly closed, filled with in-between frames at the wrap. A brief gate records the user's duration, width and interpolator before any paid clip, and `retime` is a real derived clip with provenance. The viewer gains a Loop tab (animated WebP, seam verdict, sized downloads) and the keyframe on stage. Two shared scripts arrive with it: `remove-video-background.mjs` (VEED / Bria) and `interpolate-video.mjs` (Topaz / RIFE).

### Fixed
- **Sprite previews no longer ghost.** Every animated WebP preview was encoded through ffmpeg's `libwebp` instead of `libwebp_anim`; seed previews are re-rendered. `probeLastFrameTime` was also off by one frame on 24 fps clips.
- **Skill text that contradicted the code it describes.** A repo-wide prompt audit fixed the drift: kami's fit loop reads the report the viewer actually writes (`delta_safe_mm`, five statuses including `loose` and `bleed`); slide's `{{slideWidth-128}}` placeholders were never substituted and are now real `contentWidth` / `contentHeight` params; clipcraft's image-reference cap is the 9 its script enforces rather than 4, and a nonexistent `--generate-audio` flag is gone; cosmos's lens catalog uses the live `steps[]` shape; webcraft's overdrive command no longer demands browser automation the mode forbids; the handoff template's Bun floor and mode list are current.
- **Seed files decide "binary" in one place.** `pneuma init` used its own extension regex, so a seed file with a binary type outside that list was read and rewritten as UTF-8; it now shares `isBinarySeedFile` with the gallery copy path.

### Improved
- **Mode skills say what is true now.** The same audit removed version archaeology across bansho, plotwise, sprite, wordtaste, cosmos, clipcraft, kami, illustrate, eli5, mode-maker and project-evolve — rules written as changes from earlier versions, incident stories whose rule now stands alone, `MUST` / `CRITICAL` emphasis and one-line reply clamps — and moved the server rule's incident records into `.claude/references/server-gotchas.md`. Nineteen mode skills carry a patch bump with changelog entries so the launcher offers the update.
- **One roster agent per role.** `pneuma-impl-fable` and `pneuma-amender-fable` are gone; the engine is a per-call `model` override on `pneuma-impl` / `pneuma-amender`, and the dev-master orchestrator passes it.

## [3.50.0] - 2026-09-17

### Added
- **Lucid mode.** Describe a scene and the agent dreams one target screenshot with its image tool, locks it, and builds a static Three.js scene toward it round by round; every round is captured through the scene's own renderer and scored by a judge with a fresh context on composition, lighting, materials and details, and the loop stops itself — a gap named in three verdicts running calls for a rethink, a rethink that gains less than a full point is `stalled`, a spent budget is reported, and a pause is credited back to the clock. Codex only (image generation and subagents come with it), high reasoning effort by default. Inspired by achimala/dream-loop (MIT, credited in the mode's NOTICE).
- **An asset ladder that is used, not described.** Image-to-3D on fal (Tripo H3.1 for heroes, Trellis for props) from cut-outs of the target, headless Blender through a kit of twenty primitives with a one-pass `prep` (ground, size by one dimension, merge, single-side) and six-view orientation sheets, generated albedos with derived normal, roughness and ORM maps, and a starter loader that scales models by one dimension and clones rigs. Every model is recorded in a ledger with its rung and state.
- **The look pass in the starter.** Every new scene opens as a low-key study — ACES tone mapping, bloom on the practicals, fog, vignette — over a vendored post chain, captured through the same passes the user sees; the workflow lights the blockout before any model lands.
- **A cost panel for lucid.** Every fal job priced per endpoint and option, every image generation and the session's tokens at public list price, in total and per round, labelled as the estimate it is; `lucid.mjs status` prints the same fal bill.
- **The agent view.** A subagent's output no longer merges into the main conversation on any backend: a card where the spawn call sits (label, status, elapsed, latest activity, context), a strip of alive agents at the top of the chat, and a read-only view of each agent's conversation with a breadcrumb over its parent chain.
- **Session token usage.** The context panel shows the session's cumulative tokens (input, cached, output) when the backend reports them; Codex does, from its own usage notifications, unpriced.

### Fixed
- **Subagent turns no longer end the root turn.** On Codex a child thread's completion used to synthesize a root result, bump the turn count, retarget interrupts and overwrite the context gauge; on Claude Code the frontend never read the attribution the wire already carried. Both attribute by the spawning call's id now.
- **Multi-block Claude messages survive a reload.** The history kept only the last content block of a message, which is how the spawning `Task` card vanished on every reload.
- **The status pill stays "running" through a Claude turn.** Claude Code 2.1.273 reports a `requesting` status at the start of every API request; the bridge now folds it into running / idle instead of showing idle.

### Improved
- **A mode can ask for a reasoning effort.** `ModeManifest.agent.reasoningEffort` travels through the launch options to the Codex adapter, which sends it on every turn; unset keeps the backend's own default.
- **Codex image generation shows in the transcript.** Image-generation and image-view items render as tool calls with the saved file, like any other tool.
- **Full-viewport captures honour the mode.** A mode's `captureViewport` decides what a full capture shoots, and `round` is a coarse address key.

## [3.49.0] - 2026-09-14

### Added
- **The desktop app updates itself quietly.** It checks for a new release 15 seconds after launch, every four hours, and after waking from sleep, downloads it in the background with no dialog, and only then says so: a badge on the app icon, a ↑ in the tray with a "Restart to Update" item, and one notification. Clicking any of them restarts into the new version. "Check for Updates…" still answers with a dialog when asked.

### Improved
- **Sprite's clip workflow measured on its own seed character.** A green-screen walk of Lumi shot the way the skill asks: the loop window `contact` finds closes in one frame step, where sampling the whole clip left a two-step seam. Recorded in the skill's reference; mode 0.2.1.
- **Desktop code is under test.** The test runner had excluded all of `desktop/`; it now skips only vendored dependencies and build output, and the updater's schedule and state table ship with tests that run in `bun run test`.

## [3.48.0] - 2026-09-14

### Added
- **Sprite looks at a clip before cutting it.** `sprite-sheet.mjs contact` tiles a timestamped contact sheet of a motion clip and measures, with no model call, how long the opening pose holds, where the closing hold begins, and which window loops cleanly (start, end, period, and the seam against a normal frame step). Motions from video now sample one cycle instead of the whole clip. Measured on a real image-to-video walk: even sampling across the clip spent two frames on the opening hold and crammed two and a half strides into a 4 fps loop; the detected cycle gave sixteen evenly moving frames at 12 fps.
- **Hand-picked sample times.** `from-video --at t1,t2,…` samples the exact timestamps read off the contact sheet, for motions whose beats are not evenly spaced; the run summary records which schedule was used.
- **Start from your own character image.** A drawing or design sheet the user brings is registered as an upload, and a pose cropped out of it as a derivation, with no invented model or prompt; the project summary reports where each reference came from, and the sprite skill's new workflow validates, crops and registers the image instead of redrawing it.

### Improved
- **Unified product and engineering guidance.** The startup guide states the product philosophy and engineering judgment in one place, the domain rules are trimmed to current constraints, and the reference documents are back in line with the code.

### Fixed
- **Sprite's video test fixture actually moves.** ffmpeg 8 evaluates `drawbox` position expressions once, so the clip the video tests sampled was a still image with a duration; the fixture now animates through `overlay`, and the rule is recorded for other fixtures.

## [3.47.3] - 2026-09-10

### Improved
- **WordTaste slop cleanup.** Adds a lightweight pass for common model-shaped filler, unsupported attribution, decorative formatting, and portable generic sentences while preserving distinctive Chinese voice and making only the minimum effective edit.

## [3.47.2] - 2026-09-10

### Fixed
- **Mode skills load in Codex.** Added missing discovery metadata to six mode skills and corrected Bansho's YAML description. Script examples resolve the installed skill directory instead of assuming a Claude-only path, and shared session guidance reads the active backend's instructions file.

### Improved
- **Shared Claude Code and Codex development guidance.** Mode creation, development review, releases, showcases and ADRs now use one set of skill instructions with native entry points for both harnesses. Development roles share the same implementation and verification discipline, with an ordinary-tool workflow for hosts without Claude's Workflow runner.
- **Complete startup guidance within Codex's instruction budget.** The root guide now routes to shared domain rules and on-demand architecture references, keeping release and development instructions visible. A guidance check validates skill metadata, entry-point consistency and the startup document size before releases.

## [3.47.1] - 2026-09-10

### Improved
- **Sprite motion planning.** Each action gets its own phases, contact points, follow-through and ending. Sheet and video prompts preserve character identity while allowing deliberate crouching, turning and movement; loops, one-shot actions and pose transitions have distinct ending guidance.
- **Sprite motion review.** The skill checks geometric warnings against the intended action before recommending a redraw or alignment change, and calls for visual checks of identity, phase transitions and loop seams. It also explains the current limits of vertical alignment and uniform frame timing.

## [3.47.0] - 2026-09-10

### Added
- **Sprite mode.** Design a character once, then produce consistent motion sheets and reference frames from it. Every sheet is generated with the character's turnaround and portrait attached, keyed, sliced, aligned so the feet land on the same pixel, and packed into `sheet.png` plus a TexturePacker-style `atlas.json` that Phaser and PixiJS read as-is, with GIF and WebP previews. The viewer is a motion stage: frame playback at the motion's fps, a scrubbable frame strip, onion skin, an inspect panel with thresholds, and GIF / Video / Atlas tabs. Ships with the Lumi seed character and a five-image showcase.
- **Two motion sources, the user's choice.** A motion can come from one drawn sheet (GPT Image 2.5, cheap and instant, best for idle and other micro motions) or from a short Seedance 2.5 clip shot on chroma green and sampled into frames (smoother in-betweens, about a dollar and five to seven minutes). The skill asks before spending; both paths end on the same frames and atlas.
- **Video previews from the stage.** A "Render video preview" button lets the user pick Seedance 2.5 or MiniMax H3 Max and an image-to-video, first-to-last, or reference mode; clips land in the Video tab beside the GIF.
- **Shared scripts.** `seedance-video.mjs` (Seedance 2.5 text, image, and reference endpoints on the fal queue), `remove-background.mjs` (BiRefNet matting), and a `--background` flag on the image generator.
- **Hosted player support for sprite.** Shared sprite sessions play read-only on the online player, verified against the seed package.

### Fixed
- **Shared links no longer go blank after a pause.** The player's content service worker lost its checkout map when the browser recycled the worker after ~30 s idle, so any asset fetched later answered 404. The map now survives worker restarts.
- **Non-interactive launches see globally stored API keys.** `--no-prompt` sessions backfill keys by parameter name as well as env-var name, matching what the launcher form already did.

### Improved
- **Manifest parsing tolerates comments with apostrophes.** The regex manifest reader no longer loses a localized field when a `//` comment inside it contains a quote; the launcher registry also derives `hasInitParams` from the manifest instead of a hardcoded mode list.
- **Capture pre-navigates on `motion` and `ref` addresses**, so an agent can screenshot a specific animation frame.

## [3.46.4] - 2026-09-09

### Improved
- **GPT Image 2.5 across every image workflow.** New images use Sunburst; edits, reference-based generations, character sheets, and Clipcraft variants use Flare. Both run through OpenRouter, with one shared adapter for generation, annotated edits, storyboards, and project welcome images. Local reference files are accepted directly, generated files keep their actual format, and Clipcraft records the model that produced each asset.
- **One API key for image tools.** Image-enabled modes now ask for an OpenRouter key, and their skill updates carry the new commands and model defaults into existing sessions. Modes that also produce video or speech retain their fal.ai key for those tools.
- **Illustrate's gallery shows the new models at work.** Four refreshed showcase images follow one creative brief through visual directions, a finished poster, and a real Flare edit. The edit preview shows the actual original and result; its copy describes reference-guided editing without promising pixel-perfect preservation.

## [3.46.3] - 2026-09-08

### Fixed
- **Recent sessions open without a long pause.** Opening a session could leave the project panel visible for more than 30 seconds while background watchers scanned content, captures, and dependency directories across registered projects. Project-list watchers now observe only session metadata, history, and thumbnails, skipping content trees and symlink targets. In a local reproduction with 19 registered projects, the same session's initial page response fell from 37.7 seconds to 0.74 seconds. Session renames, activity, thumbnails, and session creation/removal still update automatically.

## [3.46.2] - 2026-09-07

### Fixed
- **`/compact` works in Codex sessions, and every backend marks the boundary in the chat.** Codex app-server has no slash-command surface, so `/compact` used to reach the model as a two-word prompt: the composer menu never listed it and nothing compacted. The Codex adapter now answers the bare command with the native `thread/compact/start` call and advertises `compact` in the menu next to the skills. Codex runs the compaction as a turn of its own (probed on codex-cli 0.154: `turn/started` → `contextCompaction` → `turn/completed`), so the composer returns to idle when it ends, and the token-usage update inside that turn already reports the compacted size (20,716 → 5,750 in the probe), so the "before" figure is captured when the compaction starts and the context gauge keeps Codex's own reading. Every compaction, on Claude Code and Codex alike, now leaves a marker in the chat — "Context compacted · /compact · 22k tokens before", or "automatic" when the agent compacted on its own — live and after a reload, in all seven UI languages.
- **Codex errors say what went wrong instead of "Unknown error".** The v2 `error` notification nests its text under `error.message` and flags retries with `willRetry`; the adapter read only the legacy top-level fields, so every modern error rendered as the same two-word divider — the two that bracketed a `/compact` on 0.154 were transient stream errors around a perfectly good turn. The real message is shown now, with "(retrying)" when Codex is about to retry by itself.
- **A slash command is never wrapped in context.** The first user message after opening a session carries the queued `<pneuma:env>` tag, and messages sent with a selection carry `<viewer-context>` / `<user-actions>`; both were prepended to slash commands too, and every backend resolves commands by the first characters of the turn — so a `/compact` typed right after opening reached the agent as `<pneuma:env …/>` followed by the command and was answered as a question about its context. Commands with no attachments now travel bare on both the browser and the server side, and the held-back context rides the next ordinary message.

## [3.46.1] - 2026-09-05

### Fixed
- **Desktop windows no longer wait on Google Fonts before they appear.** A new session window in the desktop app stayed hidden for as long as Google Fonts took to answer — more than ten seconds on a slow link — because the entry HTML loaded a render-blocking remote stylesheet and Electron shows a window only after its first paint; `font-display: swap` never helped, since it governs the font files, not the stylesheet that names them. The four UI faces (DM Sans, Fraunces, Lora, Playfair Display) now ship with the app as 25 unmodified WOFF2 files, 759 KiB in all, declared through the shared application CSS with the same weights, italics, variable axes and Unicode subsets as before, so a page still downloads only the subsets it uses. Measured on an Electron 41 production build: a simulated 12-second font response reproduced a 12.18-second hidden window; with the bundled fonts and every external request blocked, the window reached `ready-to-show` in 79 ms with zero network font requests. The upstream OFL 1.1 licenses, copyright notices, source URLs and SHA-256 checksums travel with the files, and both the app and the hosted player entry use them.
- **The hosted player deploy ships the bundled fonts.** `scripts/deploy-player.sh` stages an explicit list of build outputs rather than the whole `dist-player/`, so the fonts the player CSS now asks for at `/fonts/*` would have fallen through to the landing page's catch-all, and every shared link would have rendered in system faces. The stage now carries `fonts/`, cached as immutable since the filenames are versioned.

## [3.46.0] - 2026-09-04

### Added
- **Plotwise shoots montages, not talking illustrations (skill 0.6.0).** Every prompt used to open with "One continuous shot, no cuts" — and the courses looked like it. A scene is now 1–3 montage clips of up to 15 s; inside a clip the model cuts by itself across a time-coded shot list of 3–9 cuts, each a composed picture with its own camera move and a change of scale, with the narration distributed across the timeline. The reproduction that decided it: the community's published H3 prompts come back at their published quality on fal's H3 Max at 480P in about ten seconds, and a voiceover inside one is spoken verbatim — the model was never the ceiling.
- **The writer is a director, and the plan hands it something to film.** Luna's brief is the community's grammar — the visual device first, then the four blocks — and every outline beat now carries a style-agnostic `device` (a coin that buds a second coin, then both bud again, climbing a band that steepens) plus a visual bible for the course: motifs, and what it never draws. Measured on 2026-09-04: the same model on the same topic in the same style returns montages of a different league once it is handed a device instead of a concept. Prompt craft stays out of the agent's hands: `h3-prompt.mjs` assembles the four blocks and numbers the reference bindings at the shoot.
- **The style board is art direction.** All eighteen recipes are rewritten as director's briefs — palette with intent and hex, material, light, how the camera behaves across cuts, the look's own graphic devices, and a sharpened "teaches best / never for" (a three-colour casino poster does not teach compound interest). The anchor is a composed key frame of the topic's device rather than an empty set, and the sample the learner confirms is the hook's first montage clip, written and assembled exactly as a real scene is.
- **One narrator and one look on every clip, without a frame chain.** Every clip is shot reference-to-video with the style anchor as Image 1, the character sheet for a speaker on screen, that clip's figures bound to the cut they appear in, and the confirmed sample's narration as Audio 1 (from 0.5.0's continuity kit). The image-to-video frame chain and its `Continuity` init param are retired — the chain bought a seamless join at the price of the voice reference and of every cut inside a shot. Courses shot before 0.6 still play: the viewer reads a legacy `shots[]` as one-cut clips.
- **The H3 practice lives in scripts and is measured.** `references/h3-best-practices.md` is rewritten around the four blocks with the evidence — the reproduction, the writer trial, the re-shoot that proved seed variance beats prompt wording on a single shot, and the narration-density band found in the first live end-to-end run: in a 15 s clip, under about 50 Chinese characters the model pads the silence with a repeated line or invented speech (first take clean 1 of 4), 50–89 pass (6 of 8), 118 swallows a stretch (0 of 2). The validator reports a floor and a ceiling, and the writer is re-asked once with those notes — the one place a model is re-asked — after which the trial course's three clips all passed their transcript gate first take.

### Fixed
- **A detour no longer dies when the writer answers with two JSON objects.** Luna occasionally sends `{"device": …}` and `{"clips": […]}` separately; a greedy match over the whole completion then parsed as neither and the learner's detour was never written. Balanced objects are now parsed one by one and merged.
- **A montage whose cuts are all the same distance is refused at the brief.** A sample whose five cuts were all mid-overheads lost the one thing its own anchor did best; every clip now needs at least one wide cut and one close.
- **The manager never fails to start on a stale flag.** A session resumed with the 0.5 skill text still passes `--continuity`; it is accepted and ignored instead of leaving the learner on "等待开拍".

## [3.45.2] - 2026-09-03

### Fixed
- **Plotwise has its showcase images.** 3.45.0 and 3.45.1 shipped `showcase.json` pointing at five images that did not exist, so the launcher card and the launch dialog showed a broken image where the hero belongs. The five are now in place, in the gallery's dark-mockup style and drawn from real captures of the viewer on a finished trial course: the stage ending on its choice cards, a scene end offering the spine, the detour and the learner's own question, the evidence panel beside the figure the shoot reproduced, the style board holding a sample for confirmation, and the course map with the travelled path.

## [3.45.1] - 2026-09-03

### Fixed
- **The npm package fits the registry again.** 3.45.0 was tagged and released on GitHub but never reached npm: the publish answered `413 Payload Too Large` at 202.5 MB packed / 249.4 MB unpacked, four megabytes past where 3.44.1 had squeezed through. The weight was not the new mode (4.5 MB) but the launcher's marketing art — 94 showcase and seed-gallery PNGs, 87 MB between them. They are now palette-quantized (pngquant, quality floor 85; 30 gradient-heavy files that could not meet it are untouched) to 40 MB, with no filename or code change. Install `pneuma-skills@3.45.1` for everything 3.45.0 announced.

## [3.45.0] - 2026-09-03

### Added
- **Plotwise — a learning studio that shoots your custom course while you choose the plot.** Name something you want to learn. The agent plans a grounded outline — every beat carries its evidence: code-rendered figures, pinned citations, verification runs — while you settle the look on a style board (a preset, a recommendation, or your own description) by confirming a five-second sample shot about your topic. The course is then written as a screenplay, one scene per beat, each a run of 1–6 chained 5–15 s narrated shots on MiniMax H3 Max via fal.ai, and a play-manager process shoots it ahead of you like a visual novel: at the end of every scene you continue along the spine, take the one detour written for that scene, or ask your own question, which comes back as a grounded scene. What you do not choose is pruned and cancelled at the queue; no model runs on the click path. The video model is never trusted with facts — knowledge visuals reach it only as code-rendered references it must reproduce, and every shot's narration is transcribed back and checked word for word before you hear it. The stage holds an interlude between scenes (the last frame, a recap of what was just said, what comes next, shot progress), a rail of your main line, the course map, and an evidence panel per scene. Three blind trials on Codex at 480P: the opening ready about a minute after the manager starts, a 40 s scene 50–100 s after it is queued, choices in under 4 s, a question turned into a finished scene in about two minutes. Needs a fal.ai key and an OpenRouter key.
- **A shared fal.ai queue client (`modes/_shared/scripts/fal-queue.mjs`).** Every fal-backed script submits through the queue endpoint instead of holding a socket open for the whole render: status is polled, the job is cancelled remotely when the caller aborts, when its deadline passes or when its status can no longer be read, and a submit is retried only when the failure proves no job was created — fal has no idempotency key, so a request that left and lost its answer is reported rather than sent twice. `generate-video.mjs` moved onto it, and every clip it returns is loudness-normalized to −16 LUFS in one audio format, with out-of-range reference images letterboxed and downloads timed by idle rather than total length. `transcribe.mjs` joins the shared scripts.

### Fixed
- **Bun 1.3.14 is now the floor, and the reason is stated.** Bun ≤ 1.3.13 deadlocks the whole server on macOS arm64 under a churning workspace — main thread and file-watcher thread parked on one lock, every route and the WebSocket dead (oven-sh/bun#26762, fixed upstream by the mimalloc v3 upgrade). CI and the desktop bundle run 1.4.0; the too-old message says what breaks instead of "terminal features may not work".
- **`/content/*` Range responses no longer send the whole file.** On Bun 1.4.0 `.stream()` on a sliced `Bun.file()` yields every byte, and the CORS layer in front of the route re-wraps the body as a stream — so a 206 whose body contradicted its Content-Range reached the browser, which refused the media outright. The byte window is now a Node read stream, and a range past the end answers 416.
- **The file watcher ignores Python environments.** A grounding agent once built a 12,704-file virtualenv inside a workspace; the watcher swallowed the flood and went silent for the rest of the session, and the next server start spent minutes stat-ing the tree. `.venv`, `site-packages`, `__pycache__` and the usual caches are excluded, mirroring shadow-git.
- **The browser re-reads the workspace after a WebSocket reconnect.** Anything the watcher broadcast while the tab was away was gone for good; a `session_init` after the first hydration now fetches the file listing again, and an empty listing is applied like any other.

## [3.44.1] - 2026-09-01

### Fixed
- **ClipCraft's playhead snaps to clip boundaries, like every other timeline gesture.** Clip drag, edge resize and the split tool all snapped to nearby edges within 5px; the playhead — the cursor you move most — was the one gesture that didn't, so it landed on whatever sub-frame value the pixel produced. That is not only untidy: split-at-playhead lands exactly where the playhead is, so a 5.973s playhead left a 27ms sliver of a clip, nearly invisible on the timeline and enough to break first-/last-frame anchoring downstream. Ruler clicks and handle drags now snap to clip starts and ends across every track plus `t=0`; Shift bypasses the magnet for the frame you really meant, and can be pressed or released mid-drag. Programmatic seeks — Home / End, the transport, locator navigation, hover-scrub restore — stay exact and never snap.
- **Pressing Play at the end of a ClipCraft composition starts a new pass instead of doing nothing.** The playhead parked at the end left the transport inert: you had to click Skip-to-Start first. The cause was upstream — `@pneuma-craft/video`'s engine paused itself the moment its loop saw `time >= duration`, and its clock resumed from wherever it was paused, so `play()` ran for exactly one frame and re-paused. Reported as pandazki/pneuma-craft#3 and fixed in the engine, which now rewinds when it is at the end, in one clean `paused → playing` transition. Space behaves the same, because both go through the engine. Mid-composition Play still resumes in place.
- **A viewer no longer rebuilds everything it owns four times on every session start.** `setFiles` delivers a snapshot — the initial workspace load, a replay checkpoint, a seed application — but it announced that snapshot to the source layer as `origin: "external"`, unconditionally, even when not a single byte had changed. `external` means "someone other than this viewer changed the world", and viewers act on it: ClipCraft tears down and rebuilds its entire craft store, re-decoding every video and audio asset. A plain load calls `setFiles` four times with byte-identical content, so that happened four times before the user touched anything. The publish now carries only files whose content actually changed. A value event has to mean the value changed.
- **Workspace assets are no longer re-downloaded in full by every consumer that wants them.** `/content/*` served no `ETag`, no `Last-Modified` and no `Cache-Control`, so nothing a browser already held could be reused. On one ClipCraft session start — five media files, 6.5 MB distinct — the server sent **42.67 MB across 30 responses**, because the playback engine's audio decode, the waveform, the frame strip, the 3D view and the preview each fetch the same URL independently. The route now sends a strong ETag (weak validators cannot validate a Range request, and media is fetched almost entirely by range) plus `Last-Modified`, and answers a matching `If-None-Match` with a 304. The same load is now **17.75 MB, with 21 of 31 requests answered 304**; a warm reload transfers nothing. `no-cache` rather than a max-age is deliberate: an agent can regenerate an asset at any moment, so the bytes are bought back with a revalidation, never with a window in which the viewer shows something stale.

### Changed
- **`@pneuma-craft/react` 0.5.0.** Store teardown is no longer reported as a playback failure: work abandoned because the store was destroyed used to log `[PneumaCraft] Failed to seek: Error: Store destroyed` through the same channel and wording as a real failure, 1-3 times per page load under React StrictMode alone (pandazki/pneuma-craft#6). A new exported `StoreDestroyedError` / `isStoreDestroyedError` marks the cancellation for callers that want to branch on it. Worth naming: that console line was the only outward sign of the redundant remount fixed above, so the two changes had to land together — silencing it alone would have made the waste invisible.
- `/content/*` moves into an exported `mountContentRoute`, mirroring the existing `mountFileRoute`, so its behaviour can be tested against a bare Hono app instead of a booted server.

## [3.44.0] - 2026-08-28

### Improved
- **WebCraft's design intelligence now tracks Impeccable v4 — and the headline is deletion.** Upstream cut its always-loaded core to a fraction of its length, on the finding that current models follow short structured instruction better than long insistent prose, and that a heavy core turned "tighten this button" into a full product interview. The skill follows: the quality floor, the ban list and the AI Slop Test move into a reference the agent loads immediately before editing UI and not at all while planning, and every command upstream consolidated is far shorter here too. The brand/product register is retired for four **visitor modes** — Persuade, Operate, Read, Experience — decided per surface from what the visitor came to do, so a tool's landing page is still Persuade and a fashion house's docs are still Read. New work now names its job kind before anything else, because a blank slate, a page inside an existing product, a section added to a working page, a redesign and a scoped refinement each earn a different amount of freedom; getting that wrong is what restyles a product around one new section, or polishes the look you asked to be rid of. Every build writes a five-block statement of intent before code and ends on a reviewed verdict of rebuild, fix, or ship — judged from screenshots of the live preview by a reviewer that never saw the build thread. Pages remember their own strategy between sessions. All 22 commands keep their names, so open workspaces need no migration.
- **Kami tracks tw93/Kami V1.13.0.** All 18 diagram templates now name their own typeface instead of inheriting one, which is what keeps a diagram intact once you lift its `<svg>` into a document: a two-character Chinese label can no longer come back drawn in two different faces. Two brand tints that the design docs described but nothing declared are now real tokens — one of them was silently resolving to nothing in every diagram that used it — and the documented letter-spacing finally matches what the stylesheet has always shipped. Cards and code blocks drop their hairline borders in favour of fill, a new deck pre-flight asks the six questions worth settling before a slide gets drafted, and three upstream release principles land as working rules: name the page target and the checks before layout, keep a visual fix inside the area you were asked about, and stop hidden text or an unresolvable image from satisfying a check.
- **The logo & mascot playbook tracks its upstream again, and now records which commit.** It had none, so nobody could tell what it had been synced against. Composition relaxes to a dominant corner — the subject fills most of the square out of an assigned side, and a batch splits evenly between the two so every direction is seen from each. Depth is asked for in one sentence rather than a percentage, because a number invites the model to hit it. And generation prompts stop naming the deliverable: the words "logo", "app icon" and "opaque" pull image models toward badges, frames and cut-outs, so the prompt describes an image and the logo is what you make of it afterwards.
- **Cosmos borrows two ideas from Understand-Anything v2.9.0.** A projection's merge step now reports what each partition actually contributed, and a slice that comes back empty is re-dispatched once before being reported as a hole; a slice whose nodes were all claimed elsewhere is named as an overlap rather than looking like one that found nothing. Dropped edges leave with the id that went missing, which names a node the projection is short of. There is also a new node vocabulary for design systems — component, instance, token — carrying the relationships that projecting a component library as ordinary code flattens into "imports".

### Fixed
- **A dead partition can no longer vanish from a cosmos projection, and a skipped stage can no longer take the whole run down.** A subagent that dies resolves to nothing rather than failing, so a whole partition could disappear between extraction and merge without leaving a line behind — and four stages guarded that case with a fallback that never fired, which meant the next property access ended the run with a type error instead.
- **`/handoff` and `/borrow` survive a session resumed on its current skill version.** Both commands were installed as part of the mode skill, so every reason to skip that install — resuming with "keep current skill version", replay, view-only — took them down with it. A session resumed that way had the entire handoff machinery mounted and no way for its agent to reach it, which for a quick session meant no way to learn the two primitives existed at all. They ship with Pneuma, not with the mode skill, so they are now installed on that path too.

## [3.43.0] - 2026-08-27

### Added
- **A quick session can hand its work to another mode.** Asking for a handoff outside a project drew the review card and then failed on confirm, so the only working route was a CLI nothing in the session mentioned. Confirming now hands the workspace to a new session in the target mode, with the brief already in its first turn. No project is created and nothing is migrated: the two sessions are unrelated, which is the point — sessions that need to share preferences, files and a panel are what a project is for. The card says what confirming will do to the workspace before you press it.
- **`/handoff` is a command you can type, next to `/borrow`.** Both are installed in every Claude Code session, quick or project. Handing off used to be explained only in the project-scoped skill, so the one kind of session that most needed it had no way to know it existed.

### Fixed
- **Opening a second mode in a workspace no longer continues the first one's conversation.** A quick session's state lives in the workspace's single `.pneuma/`, and nothing compared modes before resuming — so a mode started on top of another picked up its agent session, then overwrote its record. A session started by a handoff now starts clean, and does not inherit the previous session's title or description either.

## [3.42.0] - 2026-08-27

### Added
- **A WordTaste piece can have parts.** A long essay was a title and an unbroken run of paragraphs, because the writer's constraints banned every heading. It can now break into sections at one level — where a section opens is decided in the plan you approve at the layout gate, and what the heading says is written by the writer, in the same Chinese as the prose around it. Use them sparingly on purpose: a heading above every unit turns an essay back into an outline, which is the shape this mode exists to avoid.
- **A piece can ask for what a sentence cannot be.** Where a draft needs a diagram, a photograph, a screenshot, a clip, WordTaste writes it down instead of making it: an asset block says what belongs there and, one line each, the exact words that thing has to carry. The draft draws it as a card rather than as source, and the block is written to be read later as a brief — by you, or by whichever agent ends up building the thing.

### Fixed
- **The Codex context gauge stops reporting impossible numbers.** A session showed "ctx 5851%". Codex reports two token counts and the gauge was dividing the wrong one by the window: the session's cumulative spend, which re-counts the whole prompt on every request, instead of the most recent request — the only part that actually occupies the window. On a real long session that was 9,024% where the honest answer was 49%. The reading is now taken from the last request and can no longer exceed 100%.
- **Every backend now declares that it reports context usage.** All three transports have always reported it — Claude by parsing `/context`, Codex and Kimi by pushing it — but only Claude said so, leaving the capability under-declared for anything that gates on it.

## [3.41.2] - 2026-08-27

### Improved
- **A failed steer explains itself in the language the session is running in.** The message read "插入引导失败：There is no active agent turn to steer." — a Chinese sentence with an English one inside it, because only the frame around the reason had ever been translated. `steer_result` now names the cause as well as describing it, so the two refusals Pneuma decides for itself are worded by the browser in all seven locales; text a transport actually threw is still shown verbatim, since that was never ours to translate. The other system messages in the chat stream — errors and authentication failures — went through the same door.
- **Debug mode shows what a steered message carried.** Every other user message can be opened to see the enriched payload that went over the wire. A steered one could not, because it has no optimistic bubble to attach it to; the payload now waits for the acknowledgement that mints the bubble.
- **The steer capability table stops promising more than the transport can keep.** Codex names the turn it is aiming at, so the app-server refuses a steer meant for a turn that has ended. Claude Code's streaming input carries no turn id, so the same guarantee rests on a pre-write check — which covers the window that matters but cannot close a turn boundary. The reference, the backend notes, and the code all say so now instead of implying a symmetry that does not exist.

### Fixed
- **One session can no longer rewrite a backend's declared capabilities.** `getBackendCapabilities` handed every session the manifest's own object, so a single write to `session.state.agent_capabilities` would have changed what that backend claims to support for every other session in the process.

## [3.41.1] - 2026-08-26

### Fixed
- **A queued message can always be taken back, steer in flight or not.** The row's remove button was disabled while its steer-in waited for an acknowledgement, and the pending marker that pauses the queue was never cleared by removal — so an acknowledgement that never arrived left the row spinning and every message behind it stuck, with no way out but a reload. Removal now clears the marker, and the server answers a repeated steer whose original already reached durable history instead of dropping it in silence.
- **The steer control reads capabilities defensively again.** It was the one capability-gated component reaching through `agent_capabilities` without a guard, in exactly the spot the Codex backend notes warn about — a session broadcast that omits the field would have taken the composer down with it.

## [3.41.0] - 2026-08-26

### Added
- **Queued guidance can join the turn already in progress.** Every queued user message now has its own steer-in control: Claude Code receives it through streaming input and Codex through native `turn/steer`, without stopping the agent or opening a second turn. The selected row stays put until the backend accepts it, remains retryable after a race or transport failure, and reconciles exactly once after reconnects; attachments and viewer context travel with it too.

### Improved
- **Unsupported means visibly unavailable, not approximately emulated.** Kimi's current ACP connection has no in-flight steer method, so its queue control is deliberately disabled with an explanatory tooltip instead of cancelling and resending. The same control explains disconnected and idle states, shows progress while an acknowledgement is pending, and keeps a visible keyboard-focus ring.

## [3.40.0] - 2026-08-25

### Added
- **Launch parameters get controls that match what they are.** A mode can now declare that a parameter's choices are discovered at launch time rather than listed in its manifest, and that more than one may be picked. WordTaste's primer libraries stop being a text box you had to type `all` into: the launch sheet shows the presets and every library actually present on the machine, each with its own name and description, and picking a specific one drops the preset because "everything, plus this" is not a thing. The stored value is byte-identical to what the old text box produced, so nothing downstream noticed.

### Improved
- **ELI5 designs for the reader, not for a costume.** The skill used to say the analogy domain was the lever and the reader's field was its source — so a page for a music student arrived built out of orchestras, with the reader's identity louder than the subject. Now a comparison is chosen because its structure matches the idea, and an audience descriptor is read for what that person already knows and how they read. A page's look and its argument are both derived: the look from the printed matter that reader already trusts, the argument from what would actually convince them — worked cases for a humanities reader, an exact mechanism and its edge cases for an engineer, a procedure in the order a shift needs it for a practitioner. Restraint stops being an identity and has to say what the space it saves is for.

### Fixed
- **WebCraft downloads the whole site, not its first page.** The export's Download HTML button never told the server which page it wanted, so a multi-page project silently handed back page one under the project's name. Each page now downloads under its own file name, which also keeps the links between them working once the files sit in a folder together.
- **Export previews line up with their own toolbar.** The page column was 240px narrower than the chrome above it in both the WebCraft and ELI5 exports, so wide page designs were squeezed and the two edges never met.
- **An ELI5 rung that has no page yet stops looking broken.** The white belonging to a finished document was painted on the frame instead, so the not-yet-written state washed out into a pale slab with unreadable text on it.

## [3.39.0] - 2026-08-25

### Added
- **Kimi sessions finally show their context meter, and tell the truth about their mode.** Kimi Code 0.38.0 emits three session updates the adapter did not know; two of them carried real information Pneuma was displaying as zeros. The "ctx N%" readout, permanently blank for Kimi, now fills from the agent's own occupancy report, and the permission mode shown for a session is the mode it is actually running in rather than a hardcoded default. The third update restates the session title from the first prompt and is deliberately ignored — adopting it would overwrite a name the user or the session-refine agent chose with a worse default.

### Improved
- **The routine test suite stops waiting for things that cannot happen.** `bun run test` runs in ~64s instead of ~77s, unchanged in what it asserts: deadline-proving tests now use deadlines proportional to what they prove (a hang test does not need to wait three seconds to show a timeout fires), sampling tests that spawn the same script repeatedly run those spawns concurrently, and tests that drive a real external binary moved into a live tier the release gate still runs in full. Skipped tiers announce themselves by name instead of vanishing into a bare skip count.

### Fixed
- **`bun test backends/<name>` no longer fails on a module it never finished loading.** The registry read its backend modules while its own module body was still evaluating, so entering the import graph from a single backend's test file hit a temporal dead zone and crashed collection — which meant that filter had been silently skipping the Kimi lifecycle suite entirely, not running it. The registry now resolves modules at call time; the previously-dead tests run.
- **A resume test that graded the model's inner monologue.** The backend lifecycle harness asserted on the first assistant envelope of a resumed turn, and Kimi streams its thinking as its own envelope — so the test passed only when the model happened to mention the remembered word while reasoning, and failed about half the time otherwise. It now waits for the turn to end and reads everything the turn said.

## [3.38.0] - 2026-08-25

### Added
- **Bansho and WordTaste play in the browser.** A shared lecture now runs in the hosted player with its progressive reveal, timeline seek, chalk hands, chart layers, formulas and narration intact; a shared WordTaste piece renders its typeset math, plan table and paper/slate surfaces. Links shared before today light up too — a package's support flag is frozen at export, so the player now widens a stale "unsupported" stamp against the modes it can actually render.
- **Cloud viewing is a question the mode's author answers first.** The `create-mode` skill asks about the hosted player and artifact deploy during discovery, records the answer in the design brief, and treats the player whitelist and the deploy plugins as a conditional fourth registration — with browser verification stated as the price of a whitelist entry. The new `references/cloud-surfaces.md` carries the compatibility checklist, the webcraft static-page fast path, and the disqualifiers.

### Fixed
- **The static player stops calling a server that isn't there.** Viewer-state persistence, user locale and theme sync each fired against a backend the hosted player does not have, 404ing on every content-set switch. Each seam is now opt-out, and only the player opts out.

## [3.37.0] - 2026-08-25

### Added
- **ELI5 — explain anything to anyone.** New builtin mode adapted from [DreambigOu/ELI5](https://github.com/DreambigOu/ELI5) (MIT; pinned commit and borrowed/adapted/dropped tables in `modes/eli5/NOTICE.md`): one topic becomes an **audience ladder** — one self-contained HTML page per audience, ordered simplest to most technical, each page's typography and layout designed for its reader rather than merely reworded. The viewer is a player: a numbered audience rail, sandboxed srcdoc iframes with base-href asset resolution, side-by-side compare with per-pane pickers, scroll-to-anchor with an honest verdict channel (the timeout measures the in-document search, not the network), and capture / locator navigation over the `{contentSet, audience, anchor}` address vocabulary. The skill adapts the upstream audience taxonomy and extends it with a visual-register table mapping each audience to a page design language; two finished seed topics ship ("What is a database index?" in English, 「大语言模型是怎么工作的？」 in Chinese) alongside generated showcase imagery. Topic directories resolve as neutral content sets — a topic named `dark-matter` is not a theme variant.
- **ELI5 explainers share and deploy.** A shared eli5 session now renders as a live read-only ladder in the hosted player instead of falling back to the local client, and the mode joins the export/deploy path webcraft and slide use: `/export/eli5` previews every rung, downloads one page self-contained or the whole topic as a ZIP, and deploys to Vercel or Cloudflare Pages in one click. The deployed artifact is the ladder as a small site — a landing page listing the rungs in order, and a JavaScript-free pill on every page that names the current level and expands to the rest, so no deployed explainer is a dead end.
- **A chrome rule learned on first user contact.** Native form-control styling is now banned from every user-facing surface (`.claude/rules/frontend.md`, mirrored in the create-mode skill's viewer patterns): controls are either fully restyled with the design tokens or built as custom components — eli5's compare pickers shipped as native `<select>` elements for exactly one demo before becoming the rule's first precedent.

## [3.36.0] - 2026-08-24

### Added
- **WordTaste writes from prompts no machine composed.** The writing pipeline is rebuilt around a plan JSON with a verbatim guard — every Chinese sentence a writer reads is the author's own material, human-written reference prose, or the accepted draft itself; the orchestrator's Chinese never enters a prompt. Prompts are assembled by code from one English scaffolding file, the writer runs over OpenRouter (`anthropic/claude-sonnet-5` by default) with probe-gated fallback to the session's CLI harness, the checker stays in the other model family, and the bash-era skill scripts are now TypeScript on Bun.
- **A writer with a charter.** Writer and repair calls carry a proper system/user split: the system message states the mode's design philosophy, the writer's place in the pipeline, and how to treat each material type; the task message carries only this section's materials and ends on the draft-so-far with an explicit continue-from-here instruction. OpenRouter gets a real system role, the claude CLI fallback replaces its default preamble via `--system-prompt-file`, codex and the Workflow path prepend.
- **Creation mode.** `from-idea` sessions run intake as an interview and archive the user's answers verbatim in `materials/notes.md` — the user's own chat Chinese becomes the material. The charter switches to a creation posture: named facts and judgments bind exactly, development (reasoning, transitions, examples) is expected, and factual claims the material does not support stay out.
- **A primer before writing.** Writers read a few randomly-windowed passages of public-domain Chinese prose before dispatch (bundled library under the skill; private libraries under `~/.pneuma/primers/`), framed as texture, never content.
- **WordTaste viewer: math, selection, and a paper surface.** Draft, candidate, and material views render KaTeX math with graceful degradation for bad TeX; selecting a sentence that crosses a formula, inline code, bold, or a link resolves to the exact source-form span (rebuilt from KaTeX's own TeX annotations and the markdown constructs); and a light/dark writing-surface toggle joins the existing font/theme axis — warm paper by choice, the Pneuma dark theme by default, remembered per session.

### Fixed
- **Globally configured API keys reach CLI-launched sessions.** The main launch path never consulted `~/.pneuma/api-keys.json` when resolving init params — only the replay Continue-Work path did — so `--no-prompt` launches (and sessions resuming on their cached config) ran without keys the launcher had stored. Empty envMapping-bound params now backfill from the global store at every launch.

## [3.35.0] - 2026-08-20

### Added
- **IP mascots — a starting point made by the playbook it demonstrates.** Illustrate's seed gallery gains a fourth template: six mascot-logo candidates from one identity brief — three directions (ember spirit, breath ghost, visor robot), two takes each, one row per direction — generated end-to-end with the logo playbook's own workflow and prompt skeleton, full prompts preserved in the manifest for re-generation.

### Fixed
- **Every documented `<viewer-locator>` variant renders as a card.** The chat renderer demanded a `label` and a self-closing tag, while several mode skills teach label-less examples with a paired closing tag — an agent following its own skill verbatim got raw text in chat instead of a clickable card, and the one click that would have set the active content set never became clickable. The label is now optional (the card derives its button text from the address values), both closing forms parse, and the legacy `data=` attribute keeps working.
- **Illustrate's canvas builds image URLs from the content set it actually renders.** With no active content set yet — a fresh session where the agent minted the first set and no locator was clicked — the viewer fell back to the first manifest for rendering but kept building image URLs with the null active set, dropping the directory prefix: a whole six-candidate batch 404'd and read "Not yet generated" while the files and a fully-updated manifest sat correct on disk. Reproduced live on a fresh seed, fixed, and verified against the same canvas.
- **A transiently failed image load heals itself.** One failed fetch used to stick a card on "Not yet generated" forever — the global cache-buster only bumps on a *later* image write, which never comes for the last image of a batch. An errored card now retries with backoff before admitting defeat.

## [3.34.0] - 2026-08-20

### Added
- **Illustrate learns the logo trade.** A new genre playbook (`references/logo-mascot.md`) teaches identity work as its own craft: a logo first and a character second — 6–10 rounded shapes in one continuous silhouette, exactly two IP colors over one solid background, readable at 32 × 32, emerging from a lower corner at 75–85% of the canvas, with only a breath (8–12%) of internal modeling — plus a fill-in prompt skeleton that carries all of it into every call. Inspired by [ip-as-logo](https://github.com/s1dashu/ip-as-logo-skill) by @s1dashu.
- **Identity batches propose before they spend.** An open-ended "make me a logo" now mines product context first — in a project session, the project atlas and README — then puts up three directions (subject — product connection — defining silhouette) and waits for a nod before generating six labeled candidates: two per direction across all three (A1–C2), or six controlled variants of a chosen one (A1–A6). One row per direction, so the canvas reads as the comparison. Simple one-off generations stay confirmation-free as ever.
- **Every candidate is judged, and the judging is honest.** After a batch lands the agent inspects each image against the playbook's rubric — reads-as-illustration, color count, fragile contours, cropped paired features, backgrounds that became scenes — and says which candidates it recommends and why. Non-recommended results stay in their row with the exact findings; nothing is silently filtered, repaired, or retried.

### Improved
- **Large batches fan out; the manifest keeps one writer.** Illustrate batch generation may now run calls concurrently — one candidate per call, never a contact sheet or grid — while `manifest.json` is only ever written by the agent, serially, as each result lands.

## [3.33.0] - 2026-08-19

### Added
- **The room moves, it does not cut.** Only board-to-board walks used to glide; the pen's chase down a board, the hand-back after a scripted camera move, the Live return and locator jumps all snapped instantly, and a reader watching a real lecture lost the thread on it. Every displacement now animates, on the director's own path and duration law — near nudges quick, cross-room walks slow, one motion vocabulary. Scrubbing the timeline still cuts, deliberately: a dragged camera must track your hand, not chase it.
- **A `@turn` lands with air.** The camera stands back as it arrives at a new board, so the board's frame, the gap and a sliver of its neighbour are in shot — the cue that you have moved somewhere, which a flush landing never gave. How far back varies, seeded from the step's own identity, so no two turns land alike and the same lecture always lands the same way.
- **Figures are drawn in the same chalk as the words.** On slate themes the graph boxes, rules, chart axes and the labels inside figures now carry the grain the prose has always had. One board, one material.
- **The board's corner sorted by what persists and who it affects.** `Board | Notes` and the status chips stay out; the look folds into one panel whose entry point is the current theme's own name, with two labelled groups — what is written into this lecture's files for everyone, and what is only on your screen right now.

### Fixed
- **Nothing invisible is clickable, and the shell owns the top 12px.** A transparent full-width bar held the viewing layout's Edit button in front of every viewer's own controls, so a real click on the board's theme button flipped the session to editing, spawned an agent inside a `--viewing` session, and set it looking for the lecture to rewrite. The shell's edge is now one published line that binds in both directions — the band that reveals the button is the line it may not draw past — so a viewer can put chrome below it and rely on that.
- **The settings panel leaves the top bar.** A `z-index: 10000` lost to a `z-30` because z only argues with siblings: the bar's whole subtree competed as one, and the number inside it never entered the comparison. The panel is portaled to the document, which fixes it against every viewer rather than the one that happened to be looked at.
- **A leg in flight is never abandoned mid-stride.** Camera moves were being replaced mid-flight and restarted from zero velocity — measured as five restarts inside 800ms — which read as animations fighting each other and stalling. The automatic follow now absorbs a target that arrives mid-move and takes over at arrival; an explicit navigation still supersedes, because "take me there" must not walk somewhere else first.
- **A short move is still a move.** A move that lasted 70ms was a cut wearing an easing curve — and the fastest of them was the step-in that threw away the 1.2s walk that had just delivered the turn's air. Host moves now have a floor, scaled by playback rate, above a displacement where a settle should keep its snap.
- **Live walks again, and returning from Notes arrives instead of travelling.** Live had regressed into a 953px single-frame jump; returning from the notes projection panned a second and a half from the wall's corner to reach the board you were already reading.
- **A strike through a line is not a line running off the board.** The board's own marks tripped its overflow check — an `@strike` overlay is re-parented inside its target so its ink lands in panel coordinates, and the check counted it — so any lecture that underlined or struck a paragraph got a warning about writing that was never cut off. Too-tall steps were also told they ran off the *right* edge, and the notification dropped the finding's sentence entirely, leaving an agent with an address and nothing to act on.

### Improved
- **A board finding now says what a fix needs.** How far over, in board pixels; which part did it — a quoted unbreakable token, an inline formula, a named figure; and the lever for that case. When the check cannot name the culprit it says so and keeps the finding, rather than guessing or going quiet.

## [3.32.1] - 2026-08-17

### Fixed
- **The board warned about fonts it was drawing perfectly, because the check could not tell one Chinese face from another.** Han characters are full-width — exactly one em — in essentially every CJK font, so comparing how *wide* a Chinese sample comes out carries no information about which face drew it: an installed face, a missing one, and a deliberately bogus name all measure identically. Three separate things sat on that one primitive, and two were lying on screen: the theme picker announced "not on this machine: Xingkai SC" while Xingkai SC was writing every character, and a chip called all 312 Chinese characters of a lecture "fallen back". The probe now compares what the candidates actually *draw* — it rasterises the sample and hashes the ink — and refuses to answer at all when the canvas gives it nothing readable, rather than reporting a confident wrong answer.
- **When a face really is missing, the picker now says what replaced it.** "Xingkai SC → Zhi Mang Xing" rather than "the board will fall back": getting 行草 in place of 行楷 is a substitution most people would accept, and getting a printed face is one they would not, and the old sentence read the same either way. The name on the right is measured on the reader's own machine — never read off the order the stack lists, since that order says nothing about which face covers the script.

## [3.32.0] - 2026-08-17

### Added
- **A bansho board chooses its look, and the picker shows you the board.** Three themes ship — 牛皮纸 (paper and pen), 绿板·行楷 (slate, running script, chalk) and 可爱·奶油 (cream, rounded) — and selecting one renders the real board in it rather than a name beside a colour swatch. Picking writes the content set's own `theme.css`, so a lecture keeps carrying its look with it; nothing becomes a viewer-level setting that overrides what a lecture chose.
- **Two faces ship with the mode, so a board is the same board on every machine.** The cream theme's face covers Chinese and Latin in *one family*, which is why its two scripts finally read as one hand. And the slate theme falls back to a bundled 行书 rather than to something printed — `Xingkai SC` turns out to be an **optional** macOS download, so the theme was chosen on a machine that had it and a stock install would not. Availability is measured, not guessed: `document.fonts.check()` answers true for any name the fallback can draw, which is how a font that was not installed once led a ranking here.
- **The slate board writes in chalk, and a hand wipes it.** The ink carries grain, and an erase is an arc that takes most of the chalk and leaves a little — residue is information, it says something was here. Every "random" mark is seeded from the erase's own identity, so scrubbing back and forth shows the same smear forever and the canonical byte-for-byte gate still passes with chalk on.
- **The wall has an outside.** Dragging past the edge leaves a margin of room beyond the boards instead of stopping dead at the content. The give is a slice of the window rather than a fixed number of pixels, so it feels the same zoomed in on one board or out across four.

### Fixed
- **Chalk texture and the wipe together blew the frame budget; separately neither did.** Measured before shipping: the ink filter alone and the mask sweep alone both stayed clean, and the combination spent 29 frames over 33 ms with a worst of 58 ms — a stutter at exactly the moment a lecture erases. The wipe now lifts the per-word texture on the run it is erasing (nobody reads grain on a word being wiped away), which closes it structurally: worst frame 31.8 ms, none over budget. A paper board never enters any of it.

## [3.31.1] - 2026-08-15

### Fixed
- **Placing the pen right after turning to a new board threw the view back at the board you just left.** `@turn` then `@at <region>` sent the camera to the first board for over a second before it corrected itself; the writing was on the right board the whole time, so only the view was ever wrong. The cause was an absence read as a location: the camera's hand-back takes the pen's board from the active step's own layout assignment, and a placement is not a box, so it has none — and "no board" is spelled the same way a single-strip lecture spells it, whose rest position is `x = 0`. On a wall of boards, `x = 0` is the first one. A wall that cannot name the pen's board now moves the camera nowhere, which is also the truth: the pen did not move either.

## [3.31.0] - 2026-08-14

### Fixed
- **Seeking sent the voice back to the opening word, every time.** Scrubbing the timeline placed the pen correctly and the narration not at all. The board was asking for the right position — the *server* was the problem: `/api/file` answered every request with the whole file, no `Accept-Ranges`, no `Content-Length`, `Range` ignored. Chromium marks such a response streaming, and for a streaming source of finite duration `seekable` is `[0, 0]` — so the HTML seek algorithm silently clamped every `currentTime` write to zero. Measured: asked 111.638, got 0, with `readyState 4` and 42 s already buffered. The route speaks byte ranges now (206 + `Content-Range`, 416 past EOF), and the voice lands where the pen does. The same clamp is the likeliest cause of the stutter people heard at changed playback rates: every drift-repair seek was landing at zero too.
- **A graph never grew into the room it was given.** Its svg carried `width: 100%` *and* a `max-width` of whatever its own boxes happened to need, so it could only ever shrink: a three-box Chinese chain drew at 452px on a 1242px board — a postage stamp beside 34px handwriting — and its lettering was a fixed 24px however much room it had. Both now derive from the board: a graph fills its region, and is written in a hand you can read from the back of the room. Nothing gets smaller anywhere; in the shrink case the two changes cancel exactly.
- **The eraser could reach across the room, and the example lecture taught it to.** A quoted `@erase` resolves to the nearest earlier match, which may live on another board — so under space pressure it became a way to grab room: clear a board you are not standing at, then move in. That is now three conditions (the pen's own board, content the talk has finished with, and the lecture says so before it wipes). The technical seeds did exactly the banned move, and a test pinned that shape with the opposite rationale; both are corrected. A seed is few-shot material, and it was teaching this louder than the prose forbade it.

### Added
- **The voice has an off switch, and it steps aside outside 1x–1.5x.** Muting releases the audio rather than silencing a still-running element, and no file is fetched at all while the voice is off or the rate is outside the band. In both cases the lecture is unchanged — the same pacing, the same schedule, the pen still waiting for a long line — because the conductor keeps the clip's own time as a silent metronome. Three states read differently: sounding, you turned it off, and the rate turned it off.
- **A figure is looked at before it is left alone, and the voice is offered rather than forgotten.** A picture's size is the one thing about it that cannot be read back from the file, so seeing it is now part of drawing it. And narration has a definite place — an optional finishing pass once the content is settled, which the board offers when it is done instead of quietly skipping it or spending on it unasked.

## [3.30.0] - 2026-08-13

### Added
- **A bansho lecture can carry a figure the board cannot draw itself.** Charts, graphs and the ink on the words are the board's own and are drawn a line at a time in front of the audience — but a neuron, a cross-section, a thing whose likeness *is* the meaning had no answer, so lectures that needed one went without. There are two tiers now, and both are decided in `plan.md` **before the first board step**: sayable with `chart` / `graph` / ink → tier 1; needs real hand-drawing ability → tier 2, ordered from an outside hand. Every tier-2 picture is ordered in ONE batch the moment the design is settled — never mid-lecture, because each is real money and the better part of a minute, and a wait that lands between two sentences is paid by the person watching. The agent carries nothing extra while writing, which was the whole requirement.
- **The skill owns the look; the agent fills in the subject only.** The prompt's opening is fixed and quoted verbatim — chalk on a blackboard, line art, no shading, no lettering — so a figure arrives in the board's own hand instead of whatever a generator felt like. **No text labels** is load-bearing twice over: generated lettering is unreliable, and a label baked into a picture is in the wrong hand, since every other word on that board was written by the pen. Labels go on the board, beside the picture.
- **One asset serves both themes.** Chalk is bright and slate is dark, so the picture's own luminance is the mask and the board paints its *own* ink through it — chalk on slate in the dark theme, ink on plaster in the light one, with nothing regenerated when the theme flips. The box is sized from a **declared** aspect in `illustrations/manifest.json`, never measured off the file, so the same lecture still folds identically at every window size.
- **The board's voice is ByteDance Seed-Speech, and the shared TTS CLI now carries two voices.** Seed-Speech reads a bilingual lecture the way a bilingual person does — 「阿姆达尔定律」 and "NVIDIA" in one breath with no language flag set at all — which is what a board asks for constantly. `gemini-3.1-flash-tts` remains the CLI default (clipcraft's voice does not move) and is one flag away for inline expressive tags or a WAV.
- **The narration is fused into one track, so no sentence ever starts cold.** Every clip used to be a fresh `src` on one shared `<audio>` element, which means every clip began at `readyState 0` with nothing buffered — measured on 4 of 4 starts. That is the hitch a listener hears as a swallowed first syllable. The clips are now mixed once, at authoring time, into a single continuous file: decoded to PCM, laid by **sample index** rather than by floating-point seconds, and encoded exactly once, because concatenating already-encoded MP3s accumulates each one's encoder delay until the voice drifts off the pen. One `src`, set once. The track is laid in **wall time**, not the board's canonical time — the canonical clock deliberately pins at a pen-down while a long clip finishes, and playback does not, so every earlier hold is added back in. The per-clip path stays as the fallback.
- **The board checks the track against itself instead of trusting it.** A single track is globally aligned: after the first second there is no per-step resync, so a layout computed against a stale document would let the voice and the pen part company in public and look like a scheduling bug. The track therefore ships an ordered hash-and-offset manifest, and the board recomputes the layout from the live document at load and refuses one that has moved — `staleTrack` names the reason and the board falls back rather than playing something out of step. Editing one sentence shifts every later position, so the same check is what catches a track that needs remixing.
- **The voice has an off switch.** A mute control sits beside the playback rate in the transport. It silences the output stage only — it never pauses the element, so the pacing, the schedule and where the pen is are untouched: a muted lecture is the same lecture. It works on both narration paths, survives a mid-lecture fallback, and is remembered per browser (whether sound plays is a fact about the room you are in, not about the lecture, so it deliberately stays out of the session and the preference files the agent reads). A browser that blocks autoplay still says so — but not while you are the one who asked for quiet.
- **MP3 length is measured, not estimated.** Seed-Speech returns no WAV at all, and a narration manifest cannot record a clip without its `seconds` — so the CLI now reads an MP3's real length from its frame header (a Xing/Info frame count where the stream carries one, otherwise the CBR bitrate over the audio bytes with ID3 tags excluded). Verified against real clips: identical to `afinfo` on every one, and to the browser's own decode.

### Fixed
- **An image in a lecture used to parse, hold its place and draw nothing.** `![…](…)` was a step the board silently skipped with an `unsupportedStep` badge — a hole in the middle of a talk. It is drawn now, participates in the room like everything else (fold, collision, `check-board`), and when it cannot be drawn it says which picture and why instead of leaving a gap.
- **Every figure was drawn at the full board width and hung off the edge.** A half-width column figure came out 1242px wide in a 1242px board — over half the picture outside it. A percentage width on an absolutely positioned box resolves against the containing block, not against the insets the mount had just written, so the region arithmetic reached the node and did nothing. The size now comes from the region's own rectangle through the declared aspect: fit, not fill, centred in its region, still pure arithmetic on canonical coordinates with nothing measured.
- **The picture probe re-ran on every keystroke.** The effect keyed on the manifest *object*, which the aggregate source mints fresh on every watched-file emit — one per `board.md` append while the agent live-writes — so a burst of typing fired a fetch per picture on the hot file-watch path. It keys on a fingerprint string now, the way the voice layer's probe already did.
- **A format or language a vendor cannot accept is refused before the request.** Asking a voice with no WAV for a `.wav` path used to write MPEG bytes into a file with the wrong name, after which the length could not be read and the manifest recorded a clip it could not pace — every step looking like it worked. A language spelled the other vendor's way cost a paid request and returned no audio. Both are caught locally now.

## [3.29.1] - 2026-08-13

### Fixed
- **The npm package no longer exceeds the registry's size limit.** 3.29.0 was tagged and released on GitHub but never reached npm: bansho's `harness/screenshots/` — the evidence frames each visual decision was argued from — is 166 MB, which pushed the tarball to 346 MB and `npm publish` returned `413 Payload Too Large`. Because publish is the *last* CI step, the release looked successful from every surface except the registry. Development harnesses are now excluded by a negation in `package.json`'s `files` (159 MB packed, 1502 files). `.npmignore` could not do it: `files` is a whitelist and wins, so the first attempt shrank the tarball by zero bytes — that trap is now written into the release checklist.

## [3.29.0] - 2026-08-13

### Added
- **Bansho — a board-writing explainer mode.** Write plain markdown; the board writes itself out in handwriting on a wall of blackboards, draws its charts and diagrams stroke by stroke as the talk reaches them, keeps a camera on the pen, and lets a reader scrub back through everything ever written. The whole engine rests on one abstraction — `Revealable { naturalDuration, kind, seek(p) }`, where `seek` is a **pure mapping from progress to appearance**, never a `play()` — so one lecture answers to a clock, a scrub bar, a 16× skim and a frame-by-frame export with no second code path. Gestures degrade along one chain (stroke → wipe → fade), and one pen holds the surface at a time: write, strike, erase, move the camera, move a board are five mutually exclusive acts on one axis.
- **The room is physical, and fixed.** A board is 1242 × 894 on every screen — a gate captures the canonical layout at 1280 and at 1990 and the two files are byte-identical, so a lecture is the same lecture on every reader's screen. Two to four boards stand in a room (not a filmstrip); a face fills in **columns**, the way a hand fills a wide blackboard. Erasing is something the teacher says rather than cleanup: history keeps every word, the board is its projection, and the room never retires anything for you. An append lands at the tail and moves nothing already standing (property-tested).
- **The agent designs before it writes.** It lays the lecture out in `plan.md` first — which passage is a picture, how much of the board it gets, roughly how long — then writes against that design and checks the real board through `glance-board` / `check-board` / `capture` rather than imagining it. Claude Code additionally gets a workflow that makes that order unskippable, installed through a new `BackendModule.workflowsDir` seam (gated on the field, no backend conditionals); every other backend gets the same strategy as prose.
- **Recorded narration, end to end.** Voice clips re-pace the board to the speech, the clock gate holds the pen for a long clip and releases it, subtitles export timed off the voice, and above 4× the voice steps aside so a skim never deadlocks behind a clip.

### Fixed
- **A chart's y axis silently dropped its lower bound** — `y: -3 .. 3` pinned the floor at zero, so on the shipped `fourier` seed the waveform's entire negative half drew off the bottom of the picture and over the prose below it. `lo === 0` stays byte-identical, so no other seed re-bases.
- **`@turn` was missing from the parser's directive table** — written without a blank line above it, the characters `@turn` were handwritten onto the board in front of the audience and the room never turned, with no warning possible (a swallowed turn is valid prose to `check-board`).
- **Ink was positioned from the line box instead of the baseline** — a box centre sits `(ascent − descent) / 2` above the baseline, so every highlight, underline and circle rode ~3.6px high. Latin hid it (x-height ink under a taller band); CJK ink is as tall as the band, so the error landed on every glyph's foot and an underline drew *through* the writing.
- **`[pneuma] ready` printed the wrong port** — Vite colourises its banner inside the tokens, so the port parser never matched, timed out after 10s and reported the port it had *asked* for. When 17996 was taken, the URL handed to the user pointed at somebody else's workspace.

## [3.28.2] - 2026-08-05

### Fixed
- **Slide viewer no longer flickers at random** — the file watcher's entire ignore list has been dead code since v0.0.1: chokidar v4 removed glob support, so string patterns like `**/.pneuma/**` were compared with strict equality and matched nothing. Every session-state write leaked into `content_update` broadcasts, and one leak was self-sustaining: the periodic session-thumbnail capture wrote `.pneuma/thumbnail.png`, the watcher broadcast it as an image change, the browser bumped `imageVersion` and reloaded the *entire* slide iframe pool (a visible flash), which scheduled the next capture — an irregular capture → write → broadcast → reload feedback loop with no errors anywhere. The ignore globs are now compiled (Bun.Glob) into a function matcher over workspace-relative paths, with session-state exclusion derived from topology exactly like shadow-git's exclude rules: a nested state dir (quick sessions' `.pneuma/`) is ignored as a subtree, while project sessions (state dir *is* the workspace) ignore only root-anchored plumbing files so same-named files in content folders stay live. Directory-shaped patterns also prune the directory itself, so the watcher no longer descends into `node_modules/` or shadow-git object stores — a quiet performance win for every mode, not just Slide.

## [3.28.1] - 2026-07-30

### Fixed
- **The Chinese WordTaste blurbs now read like Chinese** — 「面向中文长文的人在环写作流程」 ran the human-in-the-loop calque straight into a noun pile that no Chinese reader parses on first pass (it can even mis-read as 「长文的人 · 在环写作」). The launcher-card descriptions in the mode manifest (`zh-CN` / `zh-TW`) and both `README.zh.md` surfaces now say 「人机协作的中文长文写作」 and describe the loop in plain language. Metadata-only — the skill stays at 0.3.0, so installed users get no spurious update prompt.

## [3.28.0] - 2026-07-30

### Changed
- **WordTaste rebuilt around the upstream long-form writing workflow (skill 0.1.0 → 0.3.0)** — the mode now runs the full stage contract: intake, layout, sequential unit writing in isolated contexts, fresh-family review, finite repair with blocked / neutral human-review exits, finalization, and distillation. Each writing unit is planned by function before length, rhythm, or emphasis are derived. The Gemini path is replaced with isolated Claude Code and Codex leaf adapters behind a private check-cycle projection, with explicit no-leak boundaries (rung numbers, symptom codes, model provenance, raw prompts and reports never reach user-facing surfaces) and stopped leaf processes reaped instead of orphaned. The viewer is simplified to human-facing writing gates, both entry seeds and the showcase assets are refreshed, and the selected-text action menu now light-dismisses on outside click. Both READMEs' mode descriptions are updated to match.

### Fixed
- **Launcher Galaxy background degrades cleanly when WebGL is unavailable** — a failed WebGL context previously blanked the app; the background now falls back instead of taking the launcher down with it.

## [3.27.0] - 2026-07-30

### Added
- **Long pastes become file attachments** — pasting more than 500 characters into the chat composer now creates a `pasted-N.txt` attachment (mirroring the Claude desktop client) instead of dumping the text inline. Huge pastes previously landed in the chat stream as an enormous user bubble that made the transcript laggy to scroll. Only the paste event is intercepted — typed input is never converted, no matter how long — and the attachment rides the existing upload pipeline (saved to `.pneuma/uploads/`, text ≤32 KB inlined for the agent), so the server needed no changes. Image pastes behave exactly as before.

### Improved
- **Auto-scroll follows the conversation only while you're at the bottom** — scrolling up (wheel or scrollbar) unpins the view and shows a floating jump-to-bottom button, so streaming output no longer yanks the transcript down while you read earlier messages. Returning to the bottom band or clicking the button re-pins and resumes following, and sending a message re-anchors the view to the tail. Auto-follow is deliberately instant rather than smooth so its own scroll events land inside the bottom band and can never be mistaken for a user scroll-away. The jump button label ships in all seven locales.

## [3.26.3] - 2026-07-27

### Fixed
- **The Claude model picker listed models that no longer exist, and switching between them did nothing.** Two independent defects that presented as one broken control:
  - **The list was a hardcoded manifest constant.** `backends/claude-code/manifest.ts` pinned `claude-opus-4-7` / `claude-sonnet-4-6`, so the picker still offered Opus 4.7 long after Opus 5 and Fable shipped. Codex fills `available_models` from its `model/list` RPC and Kimi from ACP; claude-code never filled it at all, so the switcher always fell through to that static list. The CLI *does* expose its own list — `control_request { subtype: "initialize" }` answers with `models[]`, the same source the Agent SDK's `query.supportedModels()` reads — and the bridge now fires that probe when the CLI transport attaches, publishing the result through the very same `available_models` field the other two backends use. `system.init` does not carry the list (only the single active model), so this is the only route.
  - **`set_model` was a no-op.** A top-level `{"type":"set_model"}` frame is accepted by the stream-json reader, silently discarded, and the next turn runs on the old model anyway; only the control-request form takes effect. Measured on Claude Code 2.1.220 with one prompt: the top-level frame billed to `claude-opus-5`, the control request to `claude-haiku-4-5-20251001`. The bridge's optimistic UI update is what hid this for so long — the label changed, the billed model didn't. A rejected switch now snaps the picker back instead of leaving it naming a model the session isn't running.

### Changed
- **`available_models` entries carry an optional `resolvedId`** — Claude Code lists aliases (`default`, `opus[1m]`) that are many-to-one with concrete models, so "which row is active?" has to resolve to a single winner rather than run a predicate per row. The manifest's `defaultModels` survives only as a fallback for CLIs too old to answer the probe, and is now expressed as aliases (`opus` / `sonnet` / `haiku`) rather than pinned ids — an alias tracks whatever the installed CLI treats as current, so it cannot rot the way the pinned trio did.

### Notes
- `backends/claude-code/README.md` had documented the wrong wire shape for `set_model` and asserted that Claude Code has no model-discovery endpoint; both are corrected, and `.claude/rules/backends.md` records the two traps.

## [3.26.2] - 2026-07-21

### Fixed
- **Agent CLIs installed outside the conventional bin dirs were invisible to the desktop app** — Kimi showed "not found" in a GUI-launched Pneuma while `which kimi` resolved fine in a terminal. Three independent defects compounded into that one symptom:
  - **The login-shell PATH capture never worked, on any shell.** `path-resolver.ts` interpolated its sentinel as `"___PATH_START___$PATH___PATH_END___"`. Underscores are legal identifier characters, so bash, zsh *and* fish all parsed that as a single variable named `PATH___PATH_END___` — always empty. The marker regex never matched and `captureUserShellPath()` silently returned `buildFallbackPath()` every single time. Markers now sit on their own lines.
  - **The desktop-side copy had a second, fish-specific bug.** `desktop/src/main/bun-process.ts` read the value with `echo $PATH`, but fish stores PATH as a list and joins it with spaces rather than colons. Combined with `-i` loading interactive rc files, shell greeters (fastfetch et al.) wrote ANSI art into the same stdout, all of which was `.trim()`ed straight into PATH. Both copies now use `printenv PATH`, strip ANSI, and validate that the captured value contains at least one real directory before accepting it.
  - **`~/.kimi-code/bin` was absent from the fallback dir list.** This is why only Kimi went red: `claude` and `codex` live in `~/.local/bin`, which the hardcoded list already covered, so they stayed green despite the two capture bugs. Kimi Code moved there from `~/.local/bin` when it rebranded — hence "it broke after I updated".
  
  The defects were mutually masking: a terminal-launched process already has a correct `process.env.PATH`, and the fallback list covered the usual locations, so the failure needed *both* a GUI launch (minimal OS-supplied PATH) *and* a binary outside the list. `getEnrichedPath()` now also appends the fallback dirs unconditionally at lowest precedence, so a thin-but-successful capture can no longer hide an installed CLI. `resolveBinary` was verified to agree with the user's shell for `claude` / `codex` / `kimi` / `gh` / `bun`, and to resolve all three agent CLIs under a simulated GUI environment. The desktop copy is a deliberate duplicate — `desktop/tsconfig.json` pins `rootDir: "src"` — and the two now cross-reference each other.

### Notes
- `.claude/rules/server.md` records both traps, plus a reminder that `backends/*/__tests__/lifecycle.test.ts` runs against live CLIs and models: a single failing run is not evidence of a regression. During this fix one flaky codex run briefly pointed the wrong way before a re-run came back clean.

## [3.26.1] - 2026-07-21

### Fixed
- **Chinese README caught up with the English one** — `README.zh.md` had drifted about two months behind. It was missing the `wordtaste` mode from both the mode table and the CLI mode list, missing the entire `library` subcommand family (`init` / `link` / `list` / `sync` / `publish` / `push` / `unlink`), missing `cosmos` from the CLI mode list, still described `mode add` as single-mode-only, and still documented the Kimi backend as `kimi --print …` stream-json — an invocation the current binary no longer accepts. The release checklist in `AGENTS.md` now names `README.zh.md` explicitly, since nothing else guards it and that omission is why it drifted.

### Improved
- **Cosmos's NOTICE reframed as provenance, not a sync baseline** — the file previously read as if the pinned upstream commit were a sync target, which invites mistaking upstream's own development pace for Pneuma debt. Cosmos borrowed a schema shape, a tech-stack choice, and a UI concept, then diverged deliberately; no source file was copied. The "what we dropped" bullets are also refreshed against reality at 0.4.1: the multi-agent-pipeline bullet no longer claims Pneuma needs no such machinery (it now runs its own Workflow-backed projection on Claude Code), and the stale "v0.1 / v0.2" roadmap language is replaced with what is actually true today — still Dagre, still no tree-sitter — plus a pointer to upstream's ELK-with-containers work as an idea worth revisiting if graph sizes grow.
- **Codex README documents the unhandled-notification surface** — the adapter logs and drops notifications it doesn't recognise (unlike requests, which are auto-declined). As of codex-cli 0.144.6 that includes `warning`, `remoteControl/status/changed`, and `thread/goal/cleared`. Nothing depends on them and all six lifecycle scenarios pass; the note exists so the next person wiring a codex capability knows where to look. The existing `v0.114` / `v0.128` references in that README are deliberate historical anchors for specific breaking changes and are left alone.
- **`AGENTS.md` project tree names `vendor/`, `scripts/`, `public/` and `dist-player/`** — all four exist on disk with no mention anywhere in the document.

## [3.26.0] - 2026-07-21

### Improved
- **WebCraft skill synced to Impeccable skill-v3.9.1** — the mode skill jumps eight minor versions from upstream `skill-v3.1.1`, resetting all command and topic references against the upstream tag and re-adapting them to Pneuma's iframe paper-canvas runtime. `teach` is renamed `init` (the old name still works as an alias) and now closes by recommending your next commands; new projects draw their palette from a curated brand seed color; the deep topic references fold into the commands that own them (typography → `typeset`, color → `colorize`, spacing → `layout`, motion → `animate`, responsive → `adapt`, UX writing → `clarify`, scoring and personas → `critique`); `bolder` now amplifies within your existing design system instead of inventing new colors unasked; and the anti-pattern ban list grows (cream default backgrounds, numbered section markers, decorative grid backgrounds, ghost cards, over-rounded corners, image hover zoom). The command set stays at 22 with no ID changes, so existing workspaces need no migration. Upstream's Live mode and Codex-native image paths remain unadopted for the documented reasons. WebCraft's mode version bumps to **1.5.0**, so open workspaces see a skill-update prompt.
- **Kami design references synced to upstream tw93/kami V1.10.0** — five releases of upstream work (Grounded Resumes / Mermaid Diagrams / Print Ready / Living Diagrams / Reliable Documents) land in the mode's diagrams and reference docs. Four new diagram templates (sequence, class, ER, and a report-scale architecture board, bringing the set to 18), an opt-in white-paper print recipe that flips one document to white for home printers, resume guidance gaining source-and-truth and pre-ship recruiter passes, a post-fill fact check that re-verifies names, numbers, dates and images before handing back, and diagram lifecycle rules encoding shipped / in-build / future maturity. Upstream's WeasyPrint, Marp and python-pptx rendering paths stay unsynced — Pneuma's medium is an iframe paper canvas — with reasons recorded in `NOTICE.md`. Kami's mode version bumps to **1.5.0**.

## [3.25.0] - 2026-07-21

### Changed
- **Kimi backend rewritten onto the Kimi Code ACP protocol** — Moonshot replaced the Python `kimi-cli` with **Kimi Code**, a different product with a different CLI surface, so every flag the old backend spawned with (`--print`, `--input-format`, `--output-format`, `--work-dir`, `-r`) is gone and Kimi sessions died at argv parsing. The backend now speaks ACP (Agent Client Protocol) JSON-RPC over stdio via `kimi acp`, on a new id-correlated transport layer. Note the rebrand moved the version *backwards* (`1.41.0` → `0.26.0`), so `checkRequirements()` probes for the `acp` subcommand rather than comparing semver — a version comparison would conclude the exact opposite. Old `kimi-cli` is no longer supported; the failure message points at `kimi upgrade`.
- **Kimi skills install to `.kimi-code/skills/`** — Kimi Code no longer discovers the legacy `.kimi/skills/` directory, so mode skills silently failed to load even once the transport was fixed. The manifest's `skillsDir` and the matching watcher / shadow-git / evolution path rules all move to `.kimi-code/`. `AGENTS.md` remains Kimi's instructions file. Leftover `.kimi/` directories in pre-existing sessions become visible to the file watcher once (harmless one-time noise).

### Added
- **Kimi gains real permission and tool-progress support** — ACP exposes a blocking `session/request_permission` round trip and `tool_call` / `tool_call_update` status transitions carrying structured `rawInput` / `rawOutput`, so the backend's `permissions` and `toolProgress` capabilities are now genuinely `true` instead of declared-false. Modes that ask for approval (`permissionMode: "default"`) get the same approval flow as Claude Code; the builtin modes all declare `bypassPermissions`, which maps to ACP's `yolo` and preserves today's behaviour exactly.
- **Kimi model switching and interruption go through the protocol** — the model list arrives with `session/new`'s `configOptions` (no static fallback), switching uses `session/set_model`, and interrupt is now the `session/cancel` notification instead of an out-of-band SIGINT.

## [3.24.2] - 2026-07-03

### Improved
- **WordTaste adapts to wide and changing editor surfaces** — the reading measure, stage padding, and annotation column now respond to the available viewer width instead of holding the default-window layout. Closing side views or widening the app gives the draft more usable room without pushing notes into the prose.
- **WordTaste can run a representative three-style trial before the full draft** — the new `Try three styles first` command picks a representative passage, writes A/B/C directions to `taste/style-trial.md`, records the user's pick into taste artifacts, and only then writes `draft.md`. The default taste profile now also treats formulaic contrast pivots such as "不是 X，而是 Y" / "not X but Y" as AI-slop unless the contrast is concrete and earned.

### Fixed
- **Codex-backed viewer commands reach the active backend** — viewer notifications now route directly into streaming backends instead of falling through to the legacy CLI queue, so WordTaste commands such as the three-style trial actually reach Codex sessions.

## [3.24.1] - 2026-07-03

### Fixed
- **Content-set dropdowns render above viewers** — the TopBar content-set selector now portals its menu to the document body with fixed positioning, viewport clamping, and theme inheritance, so modes with their own high chrome (including Wordtaste) no longer clip or cover the dropdown.

## [3.24.0] - 2026-06-26

### Added
- **`/borrow` slash command** — borrow is now triggerable straight from the in-session chat input. Type `/borrow <mode> <intent>` (e.g. `/borrow wordtaste polish this hero copy`) and the agent parses it, prepares a bounded brief, dispatches the borrow, stays live, and folds the returned result back in. Backed by a session-scoped `.claude/commands/borrow.md` that Claude Code surfaces as a native slash command, gated by a new optional `commandsDir` convention on `BackendModule` (Claude Code only; Codex/Kimi skip it — no hardcoded backend check). Works in any Claude Code session, quick or project. Completes the borrow trigger surface from 3.23.0, which shipped the CLI + agent guidance but no user-facing entry point.

## [3.23.0] - 2026-06-25

### Added
- **wordtaste mode** (Taste Writing Studio) — a goal-driven writing studio that de-AIs prose and learns your voice as you write. Cross-family generation (Claude / codex / gemini), block-addressed draft with kernel-freeze, span-select rewrite directions, disruption ladder, and distillation of every judgment into plain-text taste artifacts (no model trained). Three-zone viewer (materials · draft · taste) with independent reading-font and color-theme axes (霞鹭文楷 / Newsreader), block-aligned annotation column, markdown export, and showcase. (Evolved from the internal `palate` prototype.)
- **borrow** — peer / round-trip cross-mode handoff ([ADR-015](docs/adr/adr-015-borrow-peer-handoff.md)). Unlike a handoff (a goto that abandons the current mode), a *borrow* lets a live session borrow another mode's capability for one bounded sub-task in the background and fold the result back, without leaving. `pneuma borrow` / `pneuma borrow-return`, `core/types/borrow.ts`, server dispatch/return routes with turn-boundary notification, sub-session marking, and caller/borrowed skill guidance.

## [3.22.7] - 2026-06-16

### Fixed

- **Shadow-git no longer snapshots itself into a multi-gigabyte runaway** — in a project session the checkpoint work-tree IS the per-session state dir (`.pneuma/sessions/<id>/`), which physically holds `shadow.git/` along with `history.json`, `.claude/`, and the rest of pneuma's bookkeeping. The exclude rules only knew the quick-session layout (a single `.pneuma` token), so nothing matched at the project work-tree root: every turn re-committed the shadow repo's own ever-growing object store, and git's periodic repack rolled that into ~1.5 GB packs that were themselves re-committed — an O(N²) disk blowup (one observed 37-turn session reached 27 GB, of which 99.96% was the shadow repo snapshotting its own pack files). Exclude rules are now topology-aware: project sessions additionally drop the root-anchored session bookkeeping (`/session.json`, `/.claude/`, `/CLAUDE.md`, `/captures/`, …), and every session drops `shadow.git`, `checkpoints.jsonl`, and heavy ephemerals (`.venv`, `__pycache__`, `.mypy_cache`, …). Resuming a pre-existing session now rewrites its exclude file and untracks already-committed plumbing, so in-flight sessions self-heal on next launch; a 100 MB per-file cap keeps any single oversized artifact out of checkpoints. Already-bloated shadow repos are reclaimed by deleting `shadow.git` + `checkpoints.jsonl` (work-tree deliverables untouched) — they rebuild cleanly on next launch.

## [3.22.6] - 2026-06-15

### Fixed

- **Kami export preview no longer clips the bottom of each sheet** — the export page renders each paper sheet by loading the full document into a fixed-height, `overflow:hidden` frame and hiding the other `.page` divs, but it still applied the document's own on-desk layout: a `var(--desk-inset)` (48px) body padding plus a `.page + .page` inter-sheet margin. So every sheet sat 48px below its frame top and lost the bottom 48px, and because `display:none` on the hidden sibling doesn't break the `.page + .page` adjacency, page 2 and beyond inherited the inter-sheet margin on top of that (≈72px pushed down and clipped). The single-sheet early-return also skipped the reset, so one-pagers lost their bottom 48px too. Each sheet's frame now resets the body padding/margin and the page margin-top so it sits flush at the top and fills the frame exactly, regardless of sheet count. The Download HTML and Screenshot PNG paths were already correct.

## [3.22.5] - 2026-06-15

### Fixed

- **Refined session titles survive resume** — reopening a session reverted its launcher "Recent sessions" row (and ProjectPanel row) to the mode default ("WebCraft session") plus the first-message preview, discarding the semantic title and one-line summary the agent had written via `pneuma session refine`. Two write paths rebuilt the session metadata from scratch on every launch — the global `~/.pneuma/sessions.json` entry and the canonical `session.json` — preserving a manual `sessionName` but dropping the refined `displayName` / `description` / `refinedAt` trio. Both now merge-preserve the refined fields (registry via `pickRefinedMeta`, `session.json` via `preserveRefinedSessionMeta`), as does the project-import path. Sessions that already reverted before this fix need a one-time re-refine; going forward they hold.

## [3.22.4] - 2026-06-15

### Improved

- **Kami mode synced to upstream tw93/kami V1.5.0 → V1.7.3** — Kami's typesetting design language now tracks upstream's "Markdown Stage", "Korean Paper", "Cleaner Resumes", and "Wider Gallery" releases, taking in the parts that fit Pneuma's iframe paper-canvas model. Korean joins Chinese / English / Japanese as a best-effort language (Source Han Serif K → system Myeongjo serif fallback, one serif per page, visual QA); the anti-patterns reference gains image-generation and slide failure categories (decide the image slot before generating, preserve real screenshots over redrawn mockups, build a deck as an argument rather than a topic list); resume guidance picks up upstream's quieter two-page visual rhythm (warm bottom-rule headers, borderless project rows, single-line metric labels); and overflow handling is sharpened to delete-or-merge-first, never shrinking the locked typography. Screen-first / build-pipeline items upstream added — the Marp and WeasyPrint slide-rendering paths, the landing-page genre with its multilingual SEO companions, and the brand-profile mechanism — stay intentionally out of scope for a paper-only medium and are recorded as such in the mode's NOTICE. Mode skill version 1.3.0 → 1.4.0.

## [3.22.3] - 2026-06-12

### Fixed

- **Internal one-shot sessions no longer clutter project surfaces** — sessions spawned by Pneuma's own machinery (project onboarding, session tidy, evolution) showed up alongside the user's actual work: they padded the project panel's "Recent sessions" list, inflated the session count and mode breakdown on launcher project cards, and could even win a project card's quick-resume as the "most recent" session — dropping the user back into a finished tidy run instead of what they were making. Sessions of any mode whose manifest declares `hidden: true` are now stamped `internal` at scan time (manifest-driven — third-party hidden modes get the same treatment) and filtered out of all three surfaces. The sessions themselves stay on disk and remain resumable by id.

## [3.22.2] - 2026-06-10

### Fixed

- **Codex sessions no longer fumble their first skill reads** — on Codex, a session's opening turns routinely burned several failed `sed`/`cat` attempts reading `SKILL.md` from Codex's global plugin cache (`~/.codex/plugins/cache/…`) before recovering to the real location. Root cause: Codex (0.137) presents skills to the model as an alias-compressed roots table (`r0`…`rN`) the model must expand itself, and with ~10 roots the expansion misfires — our skills were listed correctly but read from the wrong root. The injected instructions file now spells out the concrete cwd-relative path for the mode skill (e.g. `.agents/skills/pneuma-webcraft/SKILL.md`) plus a path rule covering every `pneuma-*` skill (preferences, project, session), giving the model a route that never goes through the alias table. Applies to all backends with their respective skills dirs; takes effect on the next skill install.

## [3.22.1] - 2026-06-09

### Improved

- **Launcher settings — clearer backend section** — the top of the settings panel stacked five equally-weighted bordered cards (three backend cards, each with a nested `/handoff-pneuma` install row, plus separate auto-update and CLI-symlink cards), scattering orange toggles and green chips with no visual hierarchy. Backends now collapse into a single grouped card with divided rows (status dot + name + description + toggle), and all the one-time agent-command setup — per-backend `/handoff-pneuma` install state, auto-update, and the pneuma-CLI-on-PATH symlink — folds into a collapsed "Agent commands" disclosure whose header dot surfaces attention (update available / CLI missing / not yet installed). The backend choice is the focus again; advanced setup is one click away.

## [3.22.0] - 2026-06-09

### Added

- **Cloudflare Pages custom-domain deploy targets** — configure a list of base domains in the Cloudflare Pages plugin settings (one per line, e.g. `deepaste.ai`), then pick one from a dropdown next to the project name in the deploy dialog to publish at `<project>.<domain>` instead of `<project>.pages.dev`. On deploy, Pneuma attaches the domain to the project **and** creates the proxied `CNAME → <project>.pages.dev` record (the Pages "add domain" API doesn't, so without it the domain would stay pending and never resolve). Requires an API token with Pages:Edit + the zone's DNS:Edit, with the zone in the same Cloudflare account; if the zone isn't found or a step fails, it falls back to `pages.dev` with a warning rather than returning a dead URL. The dropdown only appears when API credentials are configured (wrangler can't manage custom domains).

## [3.21.1] - 2026-06-09

### Fixed

- **Queued chat messages no longer get stuck with the composer frozen on "Stop"** — when a queued message flushed during a brief WS reconnect window, the send was silently dropped (the socket wasn't open) yet the message had already been pulled from the queue and the turn marked busy, so the composer froze on a phantom turn that never produced a reply — recoverable only by reopening the session. The flush now only commits when the connection can actually carry the message, leaves it queued and auto-retries on reconnect otherwise, requeues it if the socket drops mid-send, and settles back to idle (instead of freezing) if a send throws. Sends also no longer flip the UI to "busy" unless the message actually went out.

## [3.21.0] - 2026-06-08

### Added

- **AskUserQuestion multi-select** — questions marked `multiSelect` now render as togglable checkboxes (instead of single-select radios), require an explicit submit, and pass every picked label back to the agent. Claude Code only (Codex/Kimi don't emit AskUserQuestion).
- **Cosmos excerpt images open in a lightbox** — the excerpt thumbnail on a node was a cover-cropped 144×88 with no way to see the full extract. Clicking it now opens the full image in a zoom/pan lightbox (Esc/Close/backdrop to dismiss); the text side of the card still opens the underlying source. A small magnifier badge marks the thumbnail as zoomable.

### Fixed

- **Cosmos source links no longer error in the shared web player** — in the hosted online player there's no backend, so clicking a node's file/passage source (excerpt card, quote card, or chip) failed on every click. Those affordances now render inert in the static player; `url` sources still open, directly in a new tab. The excerpt image lightbox keeps working since it's pure frontend.
- **`/api/file` resolves workspace-relative paths against the workspace** — it previously resolved them against the server's working directory, which isn't the workspace (only the agent backend is launched there). A workspace-relative cosmos excerpt path like `.cosmos-assets/<id>/x.png` therefore only loaded when the two happened to coincide. Relative paths now anchor to the workspace root (absolute paths unchanged), matching how the shared player's service worker resolves them.

## [3.20.3] - 2026-06-08

### Fixed

- **Cosmos no longer mixes up the two tour shapes** — the cosmos skill repeatedly produced a broken guided tour because `tour[]` and `perspectives[].steps[]` both call their beats "steps" but use different fields (`tour[]` → `{ step, nodeId, narrative }`, perspectives → `{ focus, narrative }`), and only the perspective shape was shown inline in SKILL.md. The agent would copy `focus` into the tour, so step numbers wouldn't render and clicking a step wouldn't navigate. SKILL.md now shows the `tour[]` shape inline at Pass 3, adds a contrast table in the Perspective-tours chapter, and warns on the Workflow-backed path (where the workflow's perspective `focus` shape sits right beside the tour in the same file) — no more hand-correcting the structure each session.

## [3.20.2] - 2026-06-08

### Fixed

- **`handoff-pneuma` now actually shows up in Codex** — Codex couldn't find it because we installed a *custom prompt* at `~/.codex/prompts/handoff-pneuma.md`, but OpenAI deprecated custom prompts and they silently stop appearing in the slash menu (openai/codex#15941) — and even when they work they surface as `/prompts:handoff-pneuma`, never `/handoff-pneuma`. Codex now gets `handoff-pneuma` as a proper **skill** at `~/.agents/skills/handoff-pneuma/SKILL.md` (the user-level Agent Skills location Codex scans), invokable via `/skills`, `$handoff-pneuma`, or implicitly from its description. Installing also migrates away any stale prompt we previously wrote. Claude Code is unchanged (`/handoff-pneuma` slash command). Verified end-to-end against Codex 0.137.0.

## [3.20.1] - 2026-06-08

### Improved

- **The ProjectPanel sparkle is now "Spark" (灵光)** — reworded the AI menu so its copy keeps up with what it does: the trigger reads 灵光 / Spark, and the two items describe project-level work in plainer, more deliberate terms — **演化项目** distills the through-lines and consensus scattered across sessions into the briefing every mode reads at startup, **整理会话** re-titles and summarizes the sessions still on a default name so Recent Sessions reads at a glance. All seven locales updated.

## [3.20.0] - 2026-06-08

### Added

- **Tidy Sessions — batch re-title the whole Recent Sessions list** — a new internal `project-tidy` mode, launched from the ProjectPanel's AI (sparkle) menu, that sweeps every session still on a default name (`"WebCraft session"`, `"文档 会话"`, …) and rewrites its title + one-line summary in one pass, instead of relying on each session to refine itself from the inside. It reads each sibling session's conversation, skips the ones a user manually named or that are too thin to title (no fabricated topics), and applies each refine directly to disk. A live progress viewer shows each row's old title struck through beside the freshly-written one, with a done/skipped tally.
- **Sibling session refine** — `pneuma session refine --target-session <id>` and a `targetSessionId` field on `POST /api/session/refine` let an agent refine another session under the same project (path-guarded, project-scoped), the mechanism the tidy sweep runs on.

### Improved

- **ProjectPanel — Recent Sessions list scrolls internally and shows its count** — a long session list no longer stretches the panel taller and taller; it's capped with its own scrollbar so the mode picker and toolbar stay put, and the 最近会话 heading now shows the total session count at a glance.
- **The ProjectPanel sparkle is now a menu** — the ✨ action groups the two project-level agents under one trigger: **Evolve project** (seed/refresh the atlas + shared preferences) and **Tidy sessions** (the new batch re-title).

## [3.19.1] - 2026-06-06

### Fixed

- **AskUserQuestion now genuinely pauses the agent** — in headless mode the Claude Code SDK auto-denies the AskUserQuestion tool (it can't gate it interactively) and the model would auto-continue the turn, executing tool calls and writing files on a *guess* before you ever picked an option — then course-correct once your answer arrived. The WS bridge now sends an `interrupt` the moment the picker appears, aborting that reactionary turn (verified to land ~30ms after the tool call, before any work runs); your selection resumes the agent as a clean follow-up turn. Also suppresses the stray "the tool didn't pop up…" bubbles that could leak into chat and swallows the aborted turn's phantom result.
- **"Open project in editor" no longer crashes Cursor** — opening a project root through the bundled `cursor` CLI hands the folder to the running instance over its `cli.js` IPC path, which recent Cursor crashes on ("AgentPanel failed to render — Cannot read properties of undefined (reading 'trim')"); Antigravity and other forks without that panel were unaffected. Folder/project targets now open via `open -a` (the LaunchServices path Finder uses) so the workspace opens/focuses reliably; file opens keep the CLI path for line-jump + project-window focus + reveal.

## [3.19.0] - 2026-06-05

### Added

- **Hosted online player** — share a finished session as a link that opens in any browser, no Pneuma install required. The player is the same `src/` frontend in a read-only, no-agent state, fed by a materialized "play package" on R2 (content-addressed per-checkpoint blobs + history). Opens on the finished result with a scrubbable timeline, and a one-click "Open in app" handoff back to the desktop client. Nine modes render in-browser (doc, webcraft, slide, draw, illustrate, kami, diagram, remotion, cosmos); unsupported/custom modes show an "open in desktop app" fallback. A content service worker serves `/content/*` + `/api/file` from the package so iframe-based viewers work statically.

### Fixed

- **Player no longer opens script-generated modes on an empty checkpoint** — the player chose which checkpoint to display by counting `Edit`/`Write` tool calls, but modes that generate files by running a script via Bash (cosmos's projection workflow, remotion renders) have no such calls, so a multi-turn session opened on the *first* checkpoint — before the file existed — and rendered an empty viewer ("No cosmos yet"). Checkpoint selection now maps the seek position by each checkpoint's recorded message range and always lands on the final checkpoint at end-of-history.
- **Kami sheets render with their margin everywhere** — the desk margin around a paper sheet was painted by the viewer container, so it vanished in the hosted player, exports, or a bare browser tab. The margin now lives in the content (`--desk-inset` in the shared stylesheet) so a sheet is self-sufficiently "paper on a desk"; focus/book paging overlays still center on the container desk.
- **Share dropdown renders above the chat panel** — it was trapped in the top bar's stacking context and hidden behind the floating Agent Surface. It now portals to `<body>` so it always sits on top, with an explicit close (× / Esc) and no close-on-outside-click (sharing is slow and low-frequency, so an accidental outside click no longer discards an in-progress share).

### Improved

- **Reliable share uploads** — per-file timeout + retry + adjustable concurrency on the play-package upload, so a single stalled blob can never hang a share. Demo packages can pin a stable id for permanent player links.

## [3.18.1] - 2026-06-05

### Fixed

- **"Open in editor" no longer crashes Cursor** — when Pneuma runs from a VS Code / Cursor integrated terminal (or desktop Electron) it inherited `VSCODE_IPC_HOOK_CLI` / `VSCODE_GIT_*` / `GIT_ASKPASS` / `ELECTRON_RUN_AS_NODE`, which routed the bundled `cursor` launcher through a remote-IPC path that recent Cursor crashes on (“AgentPanel failed to render — Cannot read properties of undefined (reading 'trim')”). The editor bridge now strips that family of injected vars before spawning, so the launcher does a clean local open.
- **Kami live preview no longer blank after loading a seed content set** — the preview iframe is remounted on the first layout measurement (when `containerSize` goes 0 → measured and the render switches iframe branches); `srcdoc` was only re-assigned on content/viewport changes, so that remount left the new iframe empty while the content still loaded and print worked. The document is now assigned from a callback ref, so every (re)mount receives it.

### Improved

- **"Open in editor" focuses the project window and reveals the file** — instead of spawning a bare single-file window, the editor bridge hands the editor the file's enclosing project folder (auto-detected from the nearest `.git`/`.pneuma`/`package.json` marker, or passed explicitly) so VS Code / Cursor / Zed / Sublime focus an already-open window, reveal the file in the tree, and jump to the relevant line. Cosmos source chips open at the exact passage.

## [3.18.0] - 2026-06-04

### Added

- **Cosmos isolate (subgraph) view** — a new canvas control lifts the active selection's neighborhood (a selected node plus its direct neighbors, or a focused layer's nodes) onto a clean canvas with its own compact dagre re-layout, so a dense cluster can be read and rearranged in isolation. A top-center chip shows the isolated count and returns to the full graph in one click; the button disables when nothing is selected and auto-clears on leaving the detail level.

### Improved

- **Cosmos selection-aware fit** — the crosshair fit button, the `F` key, and the agent `fit-view` action now frame the active selection (a selected node + its neighbors, or a focused layer's nodes) instead of always fitting the whole graph, falling back to fit-all when nothing is picked.

### Fixed

- **Reliable "open in editor" across modes** — the editor bridge now resolves each editor's bundled or on-PATH CLI launcher and opens files through it instead of `open -a "<App>" <file>`, which surfaced an error dialog in Cursor and merely launched (without opening the file) for other Electron forks. Antigravity now targets the real "Antigravity IDE" editor app rather than the agents-first "Antigravity" app, which can't open files. Native editors without a CLI still fall back to `open -a`.

## [3.17.0] - 2026-06-03

### Added

- **Workflow-backed cosmos projection** — on Claude Code, projecting a codebase now hands off to a multi-agent Workflow (Path A): each subsystem is read in its own fresh context (so coverage is no longer capped by one agent's context window), cross-partition edges are resolved, every node is **verified against its cited sources** by an adversarial skeptic, a completeness critic loops until coverage runs dry, and candidate perspectives are filtered by a judge panel. Codex / Kimi backends and small inputs gracefully fall back to the in-context passes (Path B). Adds `modes/cosmos/schema.ts` (zod as the structured-output truth + derived JSON Schema the workflow inlines), `skill/references/projection.workflow.js`, and a survey→handoff recipe in the cosmos SKILL.
- **Cosmos trust badges** — every projected node carries a `trust` verdict (verified / weak / unverifiable) from the verify pass; the viewer renders it as a colored badge in the NodeDrawer header and hover tooltip, so solidly-grounded nodes are distinguishable from inferences at a glance.

### Fixed

- **Cosmos node card overflow + overlapping layout** — long unbroken node names (e.g. `FACET_DIFF_APPLY_REGISTRY`) now wrap inside the fixed-width card, and the graph layout is density-aware: per-node card heights are estimated per persona and fed into dagre, with positions recomputed on a persona change so cards stop overlapping.
- **Cosmos source files routed to Xcode** — source-chip clicks now open in the user's chosen / first-detected code editor before falling back to the OS open handler.

### Improved

- **Collapsible chat status pill** — the floating status pill collapses to just the status dot + state label by default; click to expand model / cost / context, click again to collapse. Preference persists in `localStorage` (all 7 locales).

## [3.16.1] - 2026-06-02

### Fixed

- **Same-mode Smart Handoff** — handing off from a session to a fresh session of the *same* mode (e.g. webcraft → webcraft) is now allowed. The mode picker always showed the current mode's tile, but selecting it silently dropped the "从当前会话智能接力" toggle; the `canHandoff` guard no longer excludes the current mode.
- **Black SVG charts in screenshots / exports** — area and line charts (and any SVG using `fill="url(#gradient)"` or `var()` fills) rasterized as solid black in WebCraft's "Screenshot PNG" export, the slide Image-mode export, slide thumbnails, slide region capture, and the agent's `capture` action. Cause: the outer-window snapdom couldn't resolve paint servers, CSS variables, or `@font-face` that live inside a same-origin iframe, so fills collapsed to SVG's default black. All affected paths now run snapdom *inside* the iframe (the approach kami's PDF/PNG export already used), via a new shared `snapdomFor()` helper.

## [3.16.0] - 2026-05-29

### Added — Agent Surface: relocatable, session-scoped chat

The agent conversation is no longer nailed to the right split-panel or to a manifest-locked layout. It becomes a relocatable **Agent Surface** — the same `ChatPanel` instance presented in one of three forms, with silky morphs between them:

- **Docked** — the familiar right rail (default for editor-layout modes).
- **Floating** — a draggable / resizable glass panel over the viewer; drag the header, resize the corner, release near a screen edge to snap.
- **Collapsed** — a bubble in the corner; the viewer goes full-bleed.
- **Tear-off (desktop)** — pop the conversation into its own OS window you can drag to another screen.

Form switches morph via CSS box transitions (ease-out-quart, gated off during drag/resize so the pointer never lags) and the `ChatPanel` never unmounts — scroll position, streaming, and the WS connection survive every relocation. The chosen form + floating rect persist as a per-mode habit (global fallback) in `localStorage`; the conversation itself stays session-owned (the agent session *is* the runtime session — never lifted to app/launcher scope).

Chat is also split out of the right-panel tab bar: the dev/inspection tools (editor, diff, terminal, processes, context, schedules) become a deselectable left dock, and chat owns the right as its relocatable home. App-layout modes (e.g. gridboard) route through the editor layout and default to the collapsed bubble.

Desktop tear-off lifecycle: the floating surface gains an "open in new window" control; while torn off, the main window shows a placeholder bubble that focuses the child window (no duplicate chat), and closing the child window re-docks the conversation to the sidebar.

New: `agent-surface-slice` + `agent-surface-persistence`, `AgentSurfaceLayer` / `AgentSurfaceControls` / `AgentBubble` / `ToolDock` components, `agent-surface` i18n namespace (7 locales), and desktop `openChatWindow` / `focusChatWindow` / `onChatWindowClosed` IPC.

## [3.15.8] - 2026-05-29

### Added — TypeScript typecheck gate in CI

`tsc --noEmit` is now a `bun run typecheck` script and a CI step in `release.yml` (before tests). Build (vite/esbuild) and test (bun) both strip types without checking them, so this is the only step that enforces the strict contract layer. The repo previously carried 62 type errors across 30 files — all now resolved (production code + test files), with two ambient declarations added (`@babel/standalone`, the untyped `storyboard.mjs`).

### Fixed — Codex backend never propagated process death on the production path

The Codex adapter only wired `disconnectCb` in the test (`Subprocess`) branch; the production `StdioTransport.fromNodeStreams` path left it unwired, so on a clean Codex process exit the browser never received `cli_disconnected` and pending permission prompts were not cancelled. Added `onClose` to the transport and wired it in the production branch, mirroring the Kimi adapter. Also fixed a latent `tool_progress` shape mismatch (the adapter emitted `{ progress }` while the frontend reads `{ tool_name, elapsed_time_seconds }`).

### Fixed — Windows path containment, project-registry growth, atomic-write races

- `projects-routes.ts` containment checks used a hardcoded `/`; now use `path.sep` so project file-preview and session-delete work on Windows (matches the `/api/file` route).
- `upsertProject` now caps the registry at 200 (mirrors `upsertSession`); projects were previously unbounded.
- `agent-command-installer` atomic writes now use a `pid+random` tmp suffix (matches `library-registry`) so concurrent launcher boots can't rename a half-written file into place.

### Changed — Contract-layer cleanup

- The vestigial `AgentProtocolAdapter` interface is marked `@deprecated`/reserved with a pointer to the real `BridgeBackend` seam; the misleading "Core Contracts" table row is corrected.
- The duplicated glob matcher in `file-glob.ts` / `aggregate-file.ts` is lifted to a shared `core/sources/glob.ts`.
- `mode-resolver`'s `BUILTIN_MODES` set completed (7 → 15) to match the registry.
- Doc accuracy: session/project registry caps (`200`, not `50 + 50`) and store slice count (`10`, not `9`).

## [3.15.7] - 2026-05-28

### Fixed — Cosmos source chips: relative paths now resolve against the source root, not the session dir

A cosmos source card pointing at `index.html L1140-1152` showed a red "Path does not exist" chip even though `index.html` was right there at the project root. Cause: the viewer was POSTing the raw ref path to `/api/system/open`, where the server resolves relative inputs against the agent's workspace (= `<projectRoot>/.pneuma/sessions/<id>/`) — and source material almost never lives inside the session dir.

`openSourceRef` now resolves relative paths client-side, in this order:
1. **Absolute path** → pass through.
2. **`cosmos.project.sourceRoot` set** (agent following the contract) → prepend it.
3. **Project session fallback** — `projectContext.projectRoot` from the store (sourced from the session's `PNEUMA_PROJECT_ROOT`). Lets the common "agent forgot to set sourceRoot in a project session, but sources live under the project root" case just work, instead of looking broken.
4. None of the above → send the raw path; server's session-relative resolution still runs, just for niche cases with no root at all.

Cosmos SKILL.md now spells the contract out — `cosmos.project.sourceRoot` is the source-resolution anchor (not just the "Open in editor" affordance), and bare relative paths without sourceRoot are an error.

`modes/cosmos/manifest.ts::version` 0.2.0 → 0.3.0 so existing cosmos sessions are prompted to reinstall the skill via the in-app update banner.

## [3.15.6] - 2026-05-28

### Improved — Remotion: canonical skeleton inlined in SKILL.md

Gallery refactor side-effect users surfaced: with `init.seedFiles` no longer auto-copied on session boot (3.15.0), agents lost the implicit best-practice anchor they used to read off the workspace's pre-populated seed. The result felt "random" — agents reinvented the file layout, hard-coded literals where tokens belonged, sometimes scattered `<Composition>` declarations outside `Root.tsx`.

`modes/remotion/skill/SKILL.md` now ships a **Canonical skeleton** section right under the existing Project Structure table — a minimal `index.ts` + `Root.tsx` + `Intro.tsx` triplet inlined as code blocks, plus a five-bullet "non-negotiables" list (only-Root.tsx-is-scanned, integer durationInFrames + fps, one composition per file, tokens at the top, public/ for assets via `staticFile()`). Agents see it on first SKILL.md read regardless of whether the user picks a gallery seed.

Skeleton is intentionally minimal — `AbsoluteFill` + two `Sequence` beats + one `spring` + one `interpolate` — so agents anchor on **idioms**, not on an aesthetic that may not fit the user's project. When the user picks a gallery seed, the same shape is there but with richer motion + typography to read off.

`modes/remotion/manifest.ts::version` 0.1.0 → 0.2.0 so existing Remotion sessions are prompted to reinstall the skill via the in-app update banner.

## [3.15.5] - 2026-05-28

### Fixed — Remotion: `inFrame` out-of-bounds on locator clicks crashed the whole viewer

A locator card emitted by the agent with an `inFrame` larger than the active composition's `durationInFrames - 1` threw Remotion's `inFrame must be less than (durationInFrames - 1), but is N` runtime error. Symptom: the entire preview pane flipped to a red runtime-error panel even though the composition rendered fine before the click. Common trigger: agents emit locator addresses with absolute timeline frames (frame 1740 of a 159s video) while the active composition is a short chapter card (~600 frames). Pre-existing since 3.11.0 — the `outFrame` bound was clamped but `inFrame` was passed raw.

`RemotionPreview` now clamps **both** bounds to `[0, durationInFrames - 1]` at the navigateRequest handler AND at the `Player` props edge — defense in depth so out-of-range values from any source (chat card, future viewer-action) can't crash the viewer.

## [3.15.4] - 2026-05-28

### Fixed — Remotion no longer renders a red "Compilation Error" before the first composition exists

The gallery refactor in 3.15.0 (no more auto-copying the seed on session boot) left a UX hole for Remotion: any session that opened without a `src/Root.tsx` — fresh sessions before the user picks a seed, Smart Handoff target sessions where the agent hasn't written scaffolding yet, recovered sessions whose workspace files were lost — rendered an angry red **Compilation Error** panel reading `Root.tsx not found` / `No <Composition> declarations found in Root.tsx`. It made every Remotion handoff look broken on first paint, and it spammed the chat pending queue with `compilation-error` notifications on every recompile pass against the empty workspace.

`useRemotionCompiler` now classifies "no `src/Root.tsx`" and "Root.tsx exists but has zero `<Composition>` declarations" as pre-setup states rather than build errors — `errors[]` stays empty, the viewer falls through to the existing "No Compositions" empty state (which already explains what's needed: *Define compositions in `src/Root.tsx` using `<Composition>` to see a preview*), and no `compilation-error` notification gets queued. Real syntax / import / runtime errors still surface as the red Compilation Error panel with the Retry button shipped in 3.15.2.

## [3.15.3] - 2026-05-28

### Fixed — ProjectPanel session delete: 404 ghost rows + clipped error message

Two failure modes converged on the same user-visible symptom: clicking **删除** in a project's Recent Sessions row "did nothing."

- **404 was refused instead of resolved.** When the SWR projects-cache returned a row whose underlying session was already gone from disk *and* from `~/.pneuma/sessions.json` (another window deleted it, an out-of-band `rm -rf`, a registry compaction), the DELETE returned `404 session not found` — and the panel refused to drop the row, holding the user in a confirm state that couldn't progress. Now treated as success: the row goes away so the panel converges with disk reality.
- **Error text rendered below the scroll fold.** Genuine delete failures wrote to the panel-bottom `launchError` slot, which is easy to miss when the sessions list is long enough to push the error past the panel's `max-h-[80vh]` overflow. Errors now surface inline next to the confirm row that triggered them, with a `title` tooltip for the full message. Cancel clears it.
- **Console logs on failure.** Both `res.status !== ok` and fetch-throw paths now log to `console.error` with the sessionId so users with devtools open can self-diagnose.

## [3.15.2] - 2026-05-28

### Fixed — Remotion: stale "Build error" notification survived a recovered recompile

After the agent fixed a broken composition, the Remotion viewer's chat queue kept the prior `compilation-error` notification — visually indistinguishable from "viewer stuck in error state" since the only way to drop it was a hard browser refresh. Two bugs combined:

- **Dedup ref never reset.** `RemotionPreview` tracked the last-seen error key to avoid re-spamming the agent, but the ref was only cleared when a *different* error fired. After a successful recompile, an identical error later in the session would be silently dropped.
- **Pending queue retained the warning past recovery.** Even after the viewer rendered the Player cleanly, the queued `compilation-error` pending message was waiting to flush as a stale "build broke" system message on the next idle.

### Added — `ViewerNotification.replaces?: string[]` (contract addition, opt-in)

A notification can now declare which prior pending notifications it cancels. When the new notification is `severity: "info"` and `replaces` is non-empty, the chat slice treats it as a pure clear signal — it purges matching pending entries and does NOT enqueue itself. Backwards-compatible: existing viewers that don't set `replaces` are unaffected.

`RemotionPreview` uses this to emit `{ type: "compilation-recovered", severity: "info", replaces: ["compilation-error"] }` whenever errors drop back to zero. Locked in with 4 unit tests in `src/store/__tests__/chat-slice.test.ts`.

### Added — User-facing **Retry** button on the Remotion compile-error panel

`useRemotionCompiler` now returns a `recompile()` callback (bumps an internal tick + clears the content-hash cache) and the error UI exposes it as a small **Retry** button. Escape hatch for the rare case where the viewer ever lags the workspace state — clicking forces a fresh compile against current files instead of requiring a full page refresh.

## [3.15.1] - 2026-05-28

### Fixed — Re-release: gallery feature now actually shipped

`v3.15.0` was tagged off the version-bump commit before the gallery PR squash-merge landed on `main`, so the released npm package + GitHub Release contained the bumped version markers + changelog but **none of the 64 files / 2393 lines** that implement the empty-state gallery, no-seed overlay, ViewerErrorBoundary, seed installer, 21 thumbnails, or the i18n surfaces. CI's "skip if tag exists" check then suppressed the catch-up release when the PR finally landed. This patch republishes off the merge commit so `bunx pneuma-skills@3.15.1` (and the desktop auto-updater) actually carries the feature.

See `[3.15.0]` below for the full feature description.

## [3.15.0] - 2026-05-28

### Added — Empty-state gallery: the workspace's first surface is yours to pick

Before this release Pneuma auto-copied a mode's seed content the moment a session opened against an empty workspace — and then the agent often misread "tell me about Q3" as "rewrite this sample deck". Every mode that wanted a clean starting point either swallowed that footgun or shipped without seeds at all. This release replaces the auto-copy with a gallery the user actively picks from, plus a dismissable onboard sidebar for modes whose UI _is_ the entry point.

- **Gallery as the viewer's empty state.** When a session opens with no agent-authored content and the mode declares user-pickable seeds, the preview pane renders `GalleryEmptyState` — an editorial split with mode intro on the left and thumbnail cards on the right. Each card is one `init.seeds[]` descriptor (id + sourceKey + displayName + description + thumbnail). Click → server copies just that one seed → file watcher pushes the new files → gallery unmounts naturally. No auto-copy on session boot.
- **No-seed onboard overlay.** Modes whose `seedFiles` only carry framework setup (e.g. `invoice-organization`'s `profile.json`) keep the viewer mounted as the action surface — `NoSeedOnboardOverlay` slides in from the left with mode identity and a "describe what you want →" prompt that the user can dismiss with a × or a bottom link. Interactive modes no longer need to fake a gallery.
- **Explicit dismiss alongside auto-dismiss.** The "或直接开始对话 →" subtitle on the gallery is now a real button — clicking it sets a session-local `galleryDismissedByUser` flag. Auto-dismiss-on-content still fires when files arrive, so the gallery clears naturally after either a seed pick or an agent file write; the new button covers the case where the user just wants the chat without picking anything.
- **Content-set delete with inline confirm.** `ContentSetSelector` now exposes a per-row × that morphs into "Delete? Cancel / Confirm" in place — same pattern as `ProjectPanel`'s archive flow, no modal. Backed by `POST /api/contentsets/delete` with workspace-containment checks.
- **`ViewerErrorBoundary` wraps the viewer.** Crashes inside any mode's `PreviewComponent` now surface as a friendly fallback (with a migration hint when the trace mentions `props.files.find`) instead of taking down the chat panel and TopBar. The session stays usable; the user can pick another mode.
- **Backwards-compat `files` snapshot.** `ViewerPreviewProps.files` is back as a `@deprecated` field populated from the store — pre-2.29 external modes that read `props.files.find(...)` work without their author migrating. JSDoc points at the 2.29 migration guide.
- **21 thumbnails across 12 builtins.** Slide × 4 (EN/ZH × Dark/Light deck covers), illustrate × 3 (composed from real generated assets via ImageMagick montage), webcraft × 3 (landing / Gazette editorial / dashboard), kami × 3 (cropped to first A4 page), one each for cosmos / clipcraft / diagram / draw / gridboard / mode-maker / remotion / doc. Stored under `modes/<name>/seed-gallery/`, served via `GET /api/mode/seed-gallery/*`.

### Added — Server endpoints + seed installer helper

- **`GET /api/seeds/list`** — returns the catalog of user-pickable seeds for the current mode plus a `modeIntro` (display name, description, tagline, hero URL, icon) for the gallery's left pane.
- **`POST /api/seeds/apply`** — body `{ sourceKey: string | string[] }`. Copies one or many `init.seedFiles` entries into the workspace, tags writes as self-originated, and runs `bun install` when a root `package.json` is among them. Compound `sourceKey` arrays make multi-file bundles (e.g. clipcraft's demo) feel like one card.
- **`POST /api/contentsets/delete`** — body `{ prefix: string }`. Removes a content-set subdir under the workspace with traversal + `_`-prefix guards.
- **`GET /api/mode/seed-gallery/*`** — serves thumbnail assets bundled with the current mode (path-containment checked).
- **`server/seed-installer.ts`** — reusable `copySeedEntry` + `resolveSeedCatalog` helpers extracted from the deleted `bin/pneuma.ts` auto-copy block. Auto-derive falls back to **directory-shaped** entries only — single-file seedFiles are framework setup, not user-pickable templates.

### Added — Defaults + ordering

- **Cosmos joins the default favorites.** `core/favorites.ts::DEFAULT_FAVORITES` now seeds `builtin::cosmos` alongside webcraft / slide / diagram / illustrate / remotion / kami for first-launch users.
- **"全部模式" overlay sorts favorites first.** `Launcher.tsx` runs `sortFavoritesFirst` over the full `allModes` array before `ModeGallery` splits by source, so favorited modes lead each group (Built-in / Local / Libraries / Published) — stable sort preserves the within-group ordering.

### Improved — Mode attribution chips

`inspiredBy` added to **kami** (`tw93/kami`) and **webcraft** (`impeccable.style`); they now surface a "灵感来自" chip next to the title in launcher cards alongside cosmos (`Lum1104/Understand-Anything`) and remotion (`troyhua/claude-code-remotion`).

### Fixed — `updateFiles` honours chokidar unlink events

`workspace-slice.ts::updateFiles` was adding files with empty content on chokidar unlinks instead of removing them. Deleting a content set briefly worked via the optimistic store trim, then ghost files snuck back in via the file-watcher echo and `resolveContentSets` re-surfaced the empty prefix. The reducer now drops entries with `deleted: true`; `ws.ts`'s `content_update` handler passes the flag through.

### Fixed — Pre-2.29 manifests no longer throw uncaught from `useSourceInstances`

`SourceRegistry.effectiveSources(manifest)` was throwing inside a `useEffect`, surfacing as an uncaught error in DevTools. The hook now `try`/`catch`s — pre-2.29 manifests log a single warning and degrade to empty sources so the `ViewerErrorBoundary` can take over from there.

### Fixed — Single-content-set workspaces auto-select properly

App.tsx's content-set selection effect gated on `contentSets.length > 1`, leaving freshly applied trait-bearing seeds (slide's `en-dark`, kami's `pneuma-one-pager`) with `activeContentSet === null`. Gate widened to `>= 1`; `selectBestContentSet` already returned the lone set unchanged in that case.



### Added — Cosmos visual anchoring: every node deserves a way home

Cosmos used to render rich relationship graphs whose nodes were impressive in shape but hard to verify — clicking a node opened an inline INFO panel that competed with the left-side context, and the only grounding affordance was a chip-strip of source links. You had to leave the viewer to confirm any claim against its actual source.

- **NodeDrawer replaces the inline INFO surface.** A right-side drawer slides in on selection and out on deselect / `Escape`; the left panel keeps project + layer context untouched, while the drawer owns one-node context. The previous node stays rendered during the close animation so transitions don't blink.
- **New EXCERPTS section above the SOURCES strip.** Renders `excerpt.path` images as image-cards (real cropped extracts from the source — a PDF page region, a video keyframe, a screenshot of the referenced UI) and `quote` strings as quote-cards. The agent now answers "where did this come from?" visually before the user has to click through.
- **Schema additions (purely additive).** Every `CosmosSourceRef` gains optional `locator?: string` (open-ended hint — `"p.23"`, `"5:32"`, `"bottom-left"`, `"verse 14"` — for domains the existing typed fields don't cover) and `excerpt?: { path, caption? }`. `CosmosEdge` gains optional `sources?: CosmosSourceRef[]` so the relationship claim itself can be grounded. `normalizeCosmos` untouched — existing cosmoses keep loading byte-identical.
- **SKILL chapter "Visual anchoring — every node deserves a way home".** Hard rule that `excerpt.path` files MUST be real source extracts, never AI-generated illustrations; per-domain guidance (code / fiction / research / video / image); shell recipes (`sips`, `pdftoppm`, `ffmpeg`) so the agent populates excerpts without leaving the conversation.

### Changed — Cosmos i18n: `passage` source-kind chip reads `PASSAGE`, not `PASS`

The truncated `PASS` chip read as pass/fail in every Latin-script locale. The chip now spells `PASSAGE` across `en` / `de` / `es`; `ja` / `ko` / `zh-CN` / `zh-TW` keep their already-unambiguous translations. New `info.excerpts_label` key added in all seven locales.

## [3.13.3] - 2026-05-27

### Fixed — Chat-bar file uploads now reach the agent on Codex + Kimi sessions

Dragging or attaching a file into the chat composer used to be a silent no-op on the Codex and Kimi-cli backends — the file landed on disk in the browser composer, the WebSocket envelope carried `files: [...]`, but the per-backend bridge handlers dropped the field entirely on its way to the adapter. The agent never saw any indication of an upload and the user got no error. Only the legacy Claude Code path did the right thing.

- **`BridgeBackendDeps.prepareIncomingUserMessage` is the new single funnel.** All three backends (Claude / Codex / Kimi) now call into `WsBridge.prepareIncomingUserMessage` for every browser-originated `user_message`: it saves uploaded files + images to `.pneuma/uploads/`, drains any queued `<pneuma:env>` tags, pushes the history entry with attachment metadata, and returns `{ textContent, inlineImages }` for the bridge to dispatch in its protocol-specific shape. The `<uploaded-files>` notification block that prefixes the agent's prompt is now uniform across backends.
- **Backends declare their multimodal capability instead of duplicating logic.** Claude and Codex pass `inlineImagesSupported: true` (their adapters accept inline image blocks / data URLs); Kimi passes `false`, so its uploads land on disk and the agent picks them up via Read tool calls — with the upload notification marking each image `large="true"` + a Read hint so the agent knows where to look.
- **Free side-fix: `pendingEnvContext` drains on every backend.** The env-tag queue used to only flush on the legacy Claude path; Codex and Kimi sessions silently never folded session-lineage / locale / handoff tags into the user's first turn. The shared prepare step now drains them uniformly.

### Fixed — `pneuma-session` SKILL.md no longer tells the agent to invoke a non-PATH binary

The shared `pneuma-session` skill (drives "整理一下会话信息" / session-meta refines) used the literal `pneuma session refine ...` in its three code snippets and explicitly claimed "the `pneuma` CLI is on PATH inside every session". In practice the binary is rarely on the agent sandbox's `PATH`; the launcher exports a `$PNEUMA_CLI` env var (resolving to `bun /path/to/pneuma.ts`) precisely for this case — the parallel `pneuma-project` skill already used it.

- All three call sites switched to `$PNEUMA_CLI session refine`, with a short note explaining why and confirming Bash word-splits unquoted `$PNEUMA_CLI` correctly.
- The misleading "is on PATH" sentence is gone; the skill now matches the established `$PNEUMA_CLI`-first convention.

### Improved — Chat thumbnail previews + Lightbox zoom

Two interaction polish items reported on a webcraft session that batched two `Read` of screenshot PNGs and then opened a tall capture.

- **Grouped `Read` of images now show their thumbnails.** When the chat collapses consecutive `Read` tool_uses into a `Read File N` group, image entries (`.png` / `.jpg` / …) now render their inline `FilePreview` per item — and the group is default-expanded if any item is image-previewable, matching the single-`ToolBlock` behavior. Before, batching two screenshot reads hid both thumbnails behind a path-only list.
- **`ImageLightbox` supports zoom + pan.** Mouse-wheel zooms cursor-anchored (0.25× – 8×); drag pans when zoomed past fit; double-click toggles 1× ↔ 2×. A floating toolbar in the top-right exposes `−` / current-scale-as-reset / `+` / close. Keyboard shortcuts: `+` / `=` zoom in, `-` zoom out, `0` reset, `Esc` close. Pans that end on the backdrop no longer close the lightbox mid-gesture. Long screenshots that don't fit the viewport are now inspectable at pixel detail instead of being squished to `object-contain` at 100%.

### Fixed — Codex shell-output corruption in the assistant text bubble

Codex's `commandExecution` item streams per-chunk stdout via `outputDelta` events. The adapter was forwarding each chunk as a `content_block_delta` text delta, intending it to render as live in-tool progress. The frontend's stream handler doesn't honor `parent_tool_use_id` on text deltas, though, so every chunk got appended to the assistant's streaming-text buffer and Markdown-parsed. Aligned `sed` columns collapsed to spaceless run-on; underscored fragments (`_e1_`, `_e3_`) rendered as italics in the prose bubble; multi-line outputs lost their newlines entirely.

The adapter no longer forwards `outputDelta` chunks at all. Live progress is still surfaced via the `tool_progress` "Running… Xs" indicator from `item/updated`, and the complete output appears in the tool_result block (a real `<pre>` with `whitespace-pre-wrap`) once the command finishes. No corruption left in the chat stream.

### Improved — Codex `WebSearch` cards no longer render with stub placeholders

Codex's `webSearch` item routinely arrives without a `query` field and without an `output` body — the protocol suppresses the actual search terms / hits. The adapter used to fill the blanks with `query: ""` + a `"Search completed"` tool_result, producing two empty panels per call (one expanded JSON dump of `{"query":""}`, one stub result). A turn with three web searches stacked six near-empty cards in the chat.

- The adapter now omits the `query` field entirely when Codex didn't supply one, and skips the tool_result emission altogether when there's no output body — so each empty search collapses to a single compact "Web Search" / "网页搜索" tile.
- `ToolBlock` adds a dedicated `WebSearch` detail view: when input has no usable `query`, the expanded panel shows a one-line "Codex didn't expose the search query for this call." in the user's locale, instead of the raw `{"query":""}` JSON dump.

### Added — Image-path thumbnails for tool results

When the agent shells out and the command's stdout contains an absolute path to a workspace-resident image (typical pattern: a `curl` POST to a `capture` viewer action returns `{"path":"/…/captures/foo.png", …}`), the chat now renders an inline thumbnail under the tool result instead of leaving the user to paste the path elsewhere.

- New `tool_result.fileRefs` field on the content-block contract: workspace-scoped image paths mined out of the result body, stamped server-side by `stampFileRefs`.
- `stampFileRefs` now takes an optional `workspace` argument and, when provided, scans `tool_result.content` text for absolute image paths inside the workspace. Two guards keep the chat honest: paths must live under the session's workspace (so foreign URLs and `/etc/...` mentions don't leak a system-open affordance), and the file must exist on disk (so the agent's hypothetical or stale paths don't render as broken `<img>` placeholders).
- All three bridges (claude / codex / kimi) thread the workspace through. `ToolResultBlock` renders a `FilePreview` per ref under the body text — same lightbox-enabled preview the `Read` of an image already triggers.

## [3.13.2] - 2026-05-26

### Fixed — Region `capture` no longer returns a backgroundless screenshot

Calling the `capture` viewer action with a CSS selector on a themed webcraft / kami page (parchment, dark, anything other than default white) brought back a PNG of the element painted onto transparency — the agent then saw the capture as "broken" and could not visually QA the section against the rest of the page.

- **Electron-first for region captures that fit the viewport.** When the desktop app is available and the scrolled-into-view target fits inside the iframe's visible area, the runtime now takes a real OS-level screenshot of the rectangle (which trivially picks up every inherited paint — body bg, paper grain, sibling overlays). snapdom remains the fallback path for taller-than-viewport targets, since only it can stitch the full content height.
- **snapdom captures now carry the inherited background.** Walking the ancestor chain (target → body → html) for the first opaque `backgroundColor`, applying it as an inline style on the target before snapshot and passing it as snapdom's `backgroundColor` option. Sub-element captures on parchment pages now match what the user sees in the viewer.

## [3.13.1] - 2026-05-26

### Fixed — Slide `contentFitCheck` stops false-positive flapping on italic serif headings

The slide mode's auto content-fit check kept flagging perfectly fine slides as overflowing and re-notifying the agent each round, prompting an endless loop of "fix the overflow" edits.

- **Per-child `scrollHeight > clientHeight` check removed.** It fired on any element whose font ink protruded slightly past its line-box — exactly what italic Spectral CJK glyphs do (descenders extend 5–10px below the box). `.slide` itself is `overflow: hidden` + `height: 100%`, so a real "content taller than viewport" condition still surfaces via the slide-level check that remains. No more 6px / 10px false alarms on every `<em>` in a serif heading.
- **Wait for `document.fonts.ready` before measuring.** Web fonts swap in asynchronously; an early measurement reports fallback metrics, a later one reports real metrics, and the verdict flips fit↔overflow round to round. The iframe-side handler now awaits `document.fonts.ready` so the measurement is stable.
- **Parent-side `prevOverflowRef` preserves prior verdicts for non-responding iframes.** A partial round (an iframe still loading, a message dropped, fonts not yet ready) used to overwrite the previous overflow set wholesale, which made the same overflow re-fire as a "new" one on the next round. The set now starts from the previous state and only updates entries for iframes that actually responded.

### Fixed — `/handoff-pneuma` slash command refuses to run inside a Pneuma session

The slash command is for **external** Claude Code / Codex sessions handing work INTO Pneuma. When a Pneuma-internal agent (e.g. slide mode) invoked it in response to a Smart Handoff `<pneuma:request-handoff>` tag, the command spawned a brand-new external session — leaving the source session alive in "thinking" forever and confusing the user with a second window.

The template now checks `PNEUMA_SESSION_ID` up front. If set, the command bails immediately with a one-line message telling the agent to wait for the Smart Handoff tag and call `$PNEUMA_CLI handoff` instead. The agent ends the turn cleanly; no hanging "思考中" spinner, no duplicate session.

Installed `/handoff-pneuma` files auto-update on the next launcher boot.

## [3.13.0] - 2026-05-25

### Added — Cosmos mode: structured projection for any content

A new built-in mode that turns any content the user drops into the workspace — a codebase, a short story, a research paper, a business workflow — into an interactive knowledge graph (a *cosmos*). The agent reads the content, picks a domain vocabulary, writes `cosmos.json`, and the viewer renders it live. The first session opens a bootstrap: pneuma-skills projecting itself (56 nodes / 66 edges / 6 layers / 7-step tour / 6 perspective tours).

- **Open schema, any domain** — `node.type` and `edge.type` are open strings the agent picks per content. A code domain might use `file` / `function` / `class` + `imports` / `calls`; a fiction domain uses `character` / `event` / `clue` + `discovers` / `vanished_near`. `references/node-type-vocabularies.md` catalogs starting vocabularies for code, fiction, research, business, mixed.
- **Two-level navigation** — Project (one card per layer with aggregate complexity + node counts) ↔ Detail (concrete nodes). Three persona densities (overview / learn / deep-dive). Layer focus filter, category chips (CODE / CONFIG / DOCS / …), fuzzy search across name / summary / tags / type.
- **Selection focus mode** — clicking a node lights up its first-degree neighbors, dims everything else, and animates touching edges with directional flow.
- **Source references** — every node carries `sources[]` with six kinds (`file` / `url` / `passage` / `image` / `audio` / `video`). The INFO panel renders kind-tinted chips that open via the OS or a chosen editor (Cursor / VS Code / Sublime — auto-detected). For codebase cosmoses, set `project.sourceRoot` to enable an "Open project root in editor" affordance that lights up the project overview card.
- **Perspective tours** — variant walks through the same cosmos framed by design lenses (`orthogonality`, `cybernetic-loop`, `tension`, `convergence`, `self-similarity`, `paradigm-shift`, …). Each perspective has a thesis + ordered `steps[]`, where every step has its own multi-node `focus` (the canvas lights up the cluster together) and its own narrative beat.
- **User-driven drill-down** — shift+click multi-select on the canvas, click the floating Drill CTA, edit the prompt in a modal, send. Anchor nodes pulse while the agent generates; new subgraph lands in the DRILLS sidebar tab; the agent's locator card swaps the canvas into a focused subgraph view with a breadcrumb back to parent. Recursive — drill inside a drill via `parentSubgraphId`.
- **Bilingual seed** — locale-aware `{{_locale}}` token in `init.seedFiles` (framework-level). Ships `seed/en/` and `seed/zh-CN/` with full prose translation (56 nodes, 7 tour steps, 6 × 3-4 perspective step narratives, README). Other locales fall back to `en/`; adding a new locale means dropping a sibling directory — no framework change.
- **Full viewer i18n** — new `cosmos` namespace with 110+ keys in `en` + `zh-CN`. Every chrome surface (tabs, view controls, modals, empty states, source chips, tour stepper, drill modal, onboarding, help) goes through `useTranslation("cosmos")`. The default drill prompt is locale-aware too.
- **Schema with auto-migration** — `normalizeCosmos()` reads older files transparently: legacy `cosmos.tao[]` → `cosmos.perspectives[]`, entry `type` → `lens`, flat `manifestsIn[]` → synthesized `steps[]`, single `node.source: string` → `sources[0]` as file or url ref. Old files keep rendering; new files should write the new shape.
- **Inspired by [Lum1104/Understand-Anything](https://github.com/Lum1104/Understand-Anything)** (MIT) — schema shape and dashboard tech-stack borrow from upstream; core mechanics (sources / perspectives / drill-down / locale-aware seed) are Pneuma-native. See `modes/cosmos/NOTICE.md`.

### Improved — `create-mode` skill closes the silent-registration trap

A new mode has to be registered in **three** separate files for the runtime to surface it correctly — `core/mode-loader.ts` (frontend dynamic import), `server/index.ts builtinNames` (launcher gallery), and `CLAUDE.md` + `AGENTS.md` + `README.md` (docs). Missing the second one is the exact failure that bit Cosmos during this release: `bun run dev cosmos` worked, but the launcher gallery showed nothing. `create-mode`'s Step 3 is now an explicit three-part checklist with code snippets per file, and Step 5's sanity check probes `/api/registry` to verify registration *before* declaring the mode done. The skill also adds the "Launcher surface: public vs hidden + featured-eligible" question to the design brief template.

### Improved — Launcher gallery surfaces every builtin mode

`server/index.ts builtinNames` adds `"cosmos"` — the launcher's `/api/registry` route reads from this hardcoded array (separate from the frontend's `core/mode-loader.ts builtinModes`), and missing entries fail silently. The dual registration is documented in `create-mode` going forward.

## [3.12.2] - 2026-05-22

### Improved — Recent Projects mirrors Recent Sessions

The launcher's Recent Projects section showed every project inline — three featured cards followed by an unbounded list of compact rows. With enough projects that list ran on indefinitely, pushing everything below it off-screen.

It now follows the same three-tier shape as the Continue (sessions) section:

- **Top 3 as cards, next 5 as compact rows** — the section no longer grows unbounded with the project count.
- **All Projects overlay** — once there are more than eight projects, an "All Projects" button in the section header opens a full-screen, searchable list of every project, mirroring the existing "All Sessions" overlay.
- The redundant "All Projects" sub-heading between the cards and rows is gone, and the top-3 cards are now simply the three most recent (the previous 14-day "featured" cutoff is dropped).

## [3.12.1] - 2026-05-21

### Improved — `/handoff-pneuma` skips the redundant Project/Quick question

When the `/handoff-pneuma` slash command ran in a directory that was *already* a Pneuma Project, it still asked whether to initialize the folder as a Project or start a quick session — a question with only one correct answer. Worse, picking "Quick" there would scatter loose session state into an existing project root.

- **Project detection** — the slash-command template now probes `<cwd>/.pneuma/project.json` before asking. An already-initialized project skips the question and always runs as a project session; only genuinely un-initialized folders still get the prompt. An explicit `--quick` in a project root is overridden, since sessions inside a project must be project sessions.

Installed `/handoff-pneuma` files auto-update to this template on the next launcher boot after a desktop-app update — no manual reinstall needed.

## [3.12.0] - 2026-05-20

### Added — Background Mode: external handoffs run invisibly until they're done

`/handoff-pneuma` from Claude Code or Codex spun up a Pneuma session and immediately threw a full window at the user — mid-task, unasked. But a handoff is often fire-and-forget: "make me a finance dashboard" doesn't need supervision, it needs a result. The window was an interruption, not a help.

Background mode makes that the default for desktop-received `pneuma://handoff` deep links. The session runs in a hidden Electron window — fully WebSocket-connected and rendering, just `show: false`. On a cold start there's no splash, no launcher window, no dock icon: the handoff is invisible. The only signal is an animated tray spinner while the agent works. When the agent backend goes idle, the window auto-reveals — the finished result, instantly, because it was rendering hidden all along. A system notification fires alongside as a secondary cue.

- The hidden window's renderer relays turn status to the main process over a new `pneuma:session-status` IPC channel — no server changes, no polling. The window is created with `backgroundThrottling: false` so an offscreen renderer keeps processing WebSocket messages.
- The tray gains a status glyph + tooltip and a "Background Sessions" section — every running/ready background session is one click from the foreground even if the notification is missed.
- Resilience: a watchdog reveals the window if the session never starts, `loadURL` retries cover the session server still binding its port right after spawn, and a renderer crash surfaces the window — a broken background session can never strand the user.
- Escape hatch: `pneuma://handoff?…&background=0` opens a normal foreground window as before.

## [3.11.0] - 2026-05-20

### Added — `ViewerAddress`: one contract for "which object in the viewer"

The agent and the viewer ask each other "which object?" constantly — but it was answered five different ways: a `ViewerLocator`'s location data, a `navigate-to` action's params, the `capture` action's selector, a selection's `selector`/`file`, the current `<viewer-context>` position. Five payload shapes for one concept. The agent had to learn a different addressing vocabulary per feature, and the shapes didn't interoperate — you couldn't take the address of a thing the user selected and feed it back to `capture` or a locator card.

`ViewerAddress` promotes object-addressing to a first-class protocol noun: one mode-defined, framework-opaque shape that **every** agent↔viewer verb consumes or produces:

- a `<viewer-locator>` card points the user at an address,
- the `capture` action screenshots one,
- navigation moves the viewer to one,
- a selection reports the one the user picked — now surfaced as a machine-readable `Address:` line in `<viewer-context>`.

Because the same shape is produced and consumed, the select → view → point round-trip is finally expressible: the user clicks an element, the agent receives its address, and feeds it straight back into `capture` or a locator. The contract fixes the *slot*; each mode owns the *vocabulary and granularity* — slide addresses a slide, webcraft a page-plus-DOM-region, doc a heading or line range, diagram a node id. The agent learns one invariant interaction pattern instead of N feature-specific ones.

### Changed — address-driven `capture`, and the contract rename

- The `capture` viewer action now takes a `ViewerAddress` (`params.address`) instead of a bare `params.selector`. Capturing an address that names a non-active object **navigates the viewer there first, then screenshots** (navigate-then-shoot) — composed from the existing `navigateRequest` channel, with no new per-mode plumbing.
- `ViewerLocator.data` → `ViewerLocator.address`; `ViewerSelectionContext` gains an `address` machine handle alongside its existing descriptors. The `<viewer-locator>` chat tag's canonical attribute is now `address='{…}'`; the legacy `data='{…}'` is still parsed, so locator cards in resumed sessions keep rendering.
- All eleven content modes — webcraft, slide, kami, doc, draw, diagram, illustrate, remotion, gridboard, clipcraft, mode-maker — migrated to declare and consume their own address vocabulary. Each mode's skill documents its address keys (a coarse "where" plus an optional fine "within").

## [3.10.13] - 2026-05-20

### Added — `capture` viewer action: visual self-QA without an external browser

After finishing web work, coding agents reflexively spawn an external browser (or the chrome-devtools MCP) to "verify" the result. Two problems: it's redundant — the user is already watching the live Pneuma viewer — and it's misleading. Web-based modes apply rendering rules the raw files don't carry on their own: slide renders HTML *fragments* with a viewer-injected `theme.css`, kami renders a locked-size paper sheet, webcraft resolves content-set asset/proxy paths. Open a file directly in a browser and you see something the user never will.

New framework-level `capture` viewer action closes the QA loop inside Pneuma:

- `POST $PNEUMA_API/api/viewer/action {"actionId":"capture"}` screenshots the live viewer; `params.selector` captures a region. The runtime renders the viewer to a PNG, persists it under `<sessionDir>/.pneuma/captures/`, and returns the file path — the agent `Read`s it to see exactly what the user sees.
- Environment-adaptive with fallback: Electron `capturePage` (real window screenshot) → same-origin iframe snapshot via `snapdom` → viewer `captureViewport()` → DOM. Full-page captures first scroll-prime the iframe so `IntersectionObserver` entrance reveals fire (defeating CSS `scroll-behavior: smooth`) — a long page is no longer blank below the fold.
- Surfaced to every mode through the viewer-API instructions block; the `webcraft` / `kami` / `slide` skills gain a "Verifying your work" section that bans external-browser verification and points at `capture`.

Slide overflow keeps a separate, measurement-based check. A slide canvas is `overflow: hidden`, so a screenshot *cannot* reveal clipped content — it shows a clean slide with content silently missing. Slide already measured overflow geometrically (`checkContentFit`, via `postMessage` to its sandboxed iframes), but the action was undeclared and the skill still pointed at the chrome-devtools MCP. `checkContentFit` is now a declared agent-invocable action; slide's "Layout Verification" guidance uses it for overflow QA and reserves `capture` for visual judgement. The obsolete `layout_check.js` script is removed.

## [3.10.12] - 2026-05-20

### Added — handoff carries the source-conversation language

`<pneuma:env reason="handed-off">` already emitted `user_locale="..."`, but that's Pneuma's UI locale — a global setting. A user whose Pneuma is in English but who's been talking with Claude Code in 中文 would see the spawned Pneuma agent reply in English regardless of the conversation context. Annoying and unstable: language sometimes "right", sometimes not, depending on what the target agent decided to weigh.

New `--language <BCP47>` flag threads through every layer end-to-end:

- `pneuma handoff-from-external --language zh-CN …` (CLI)
- `pneuma://handoff?…&language=zh-CN` (URL scheme — Electron parses + forwards)
- `POST /api/handoffs/external` body field `language`
- `InboundHandoffPayload.language` → CLAUDE.md handoff section renders **Reply language**: zh-CN with explicit instruction to use it for chat replies AND user-visible content (page text / slide body / etc.)
- `<pneuma:env reason="handed-off" … language="zh-CN" />` so agents that skip CLAUDE.md still see it

The `/handoff-pneuma` slash template gains a fourth context step (LANGUAGE) alongside SUMMARY / FILES / SOURCE_TRANSCRIPT. The source agent auto-detects from its own conversation and only asks the user as a tie-breaker. Distinct from `user_locale` — both attributes ride along on the env tag now; downstream readers can pick whichever matches their scope.

When unset, behaviour is unchanged — target agent picks based on UI locale and the user's first message style, same as today.

## [3.10.11] - 2026-05-19

### Changed — `/handoff-pneuma` slash command prefers the desktop app over the CLI

Two related template fixes:

- **Detection block.** The template documented Path A (CLI), Path B (URL scheme via desktop app), and Path C (neither) but only spelled out the *CLI* detection command. For Path B it just said "the Pneuma desktop app is installed" and left the source agent to figure out the check itself. Predictably, agents tried `mdfind -name "Pneuma.app"` — which returns nothing because the actual bundle is `Pneuma Skills.app` (with a space). Conclusion "no desktop app", silent fall-through to Path A, "command not found: pneuma", confused user. Template now ships both checks side-by-side: `[ "$(uname)" = "Darwin" ] && [ -d "/Applications/Pneuma Skills.app" ]` for the desktop side (bundle path is more reliable than `mdfind` / `lsregister`).

- **Path priority flipped to desktop-first.** Previous order was "CLI if present, else desktop, else neither". When both are installed (common in dev) the agent picked the CLI, which spawns a detached process + browser tab; users with the desktop app installed would much rather get a native Pneuma window. New order: desktop → CLI → neither. The agent only falls back to the CLI when there's no desktop app (Linux, CI, SSH'd terminals).

Also added a "don't silently fall back if a path errors — surface it" guardrail so a one-off `open` failure doesn't fork into two staged handoffs across both paths.

## [3.10.10] - 2026-05-19

### Fixed — handoff `<pneuma:env reason="handed-off">` actually woke the agent

Final root cause of the "spawned Pneuma stays Idle / no model until you type something" issue. Wasn't a timing race — it was a semantic mismatch in `WsBridge.enqueueEnvContext`.

The dispatch path was:

1. `dispatchEnvTag` built `<pneuma:env reason="handed-off" inbound_path="..." />`
2. `wsBridge.enqueueEnvContext` recorded the tag in `messageHistory`, broadcast it to browsers as a timeline banner, and **queued it as pending context** — to be prepended to the next real user message, not dispatched on its own.

That pending-context model is correct for `reason="opened"` / `reason="resumed"` (you don't want the agent firing a spurious "welcome back" reply at a user who hasn't even asked anything yet). But for handoff it's a deadlock: the source agent has already supplied intent / summary / files / transcript via `inbound-handoff.json` + the `pneuma:handoff` CLAUDE.md block; the target should start work immediately. Worse, on Claude Code the CLI subprocess uses `--print --input-format stream-json`, which never emits `system.init` until it receives at least one stdin event — so the model picker in the chat header stayed at "no model" indefinitely until the user typed something, at which point the queued env + new message hit the CLI together.

Fix: `enqueueEnvContext` gains an `{ immediate?: boolean }` option. When `true`, the tag goes through `sendUserMessage` (same path browser-originated messages take) — recorded once, broadcast once, delivered to the CLI. `dispatchEnvTag` in `bin/pneuma.ts` sets `immediate: true` when an inbound handoff payload OR a `fromSessionId` is present (i.e. either external handoff or intra-pneuma Smart Handoff). `opened` and `resumed` keep the pending-queue semantics — nothing changes for non-handoff spawns.

After this, the spawned session boots, the `handed-off` env tag flows straight to the CLI, `system.init` fires, the model picker resolves, and the agent's first reply acknowledges the handoff and starts the work. No user nudge required.

## [3.10.9] - 2026-05-19

### Fixed — Quick-session handoff actually reached the agent (path mismatch)

Even after 3.10.5 dropped the "project-only" guards on `readInboundHandoff` and the handoff-section injection, the spawned Quick session still booted with a fresh `<pneuma:env reason="opened">` and no acknowledgement of the inbound. Filesystem trace explains why:

- `runHandoffFromExternal` was writing the inbound at `<workspace>/.pneuma/.pneuma/inbound-handoff.json` (double `.pneuma/`)
- `readInboundHandoff(sessionDir)` was reading from `<workspace>/.pneuma/inbound-handoff.json` (single `.pneuma/`)

Root cause: I assumed `sessionDir` for Quick was `<workspace>/.pneuma`, which would have made the double-nest mirror Project's layout. It isn't. `resolveSessionPaths` (and the no-op `workspace = sessionDir` reassignment at `bin/pneuma.ts:1961`) make Quick's `sessionDir == workspace` — i.e. the workspace root itself. So `<sessionDir>/.pneuma/` *is* the right and only `.pneuma/`; the second one I was creating was orphaned, and the file never got read.

Fixed by collapsing the CLI's Quick path to `<cwd>/.pneuma/inbound-handoff.json` (matching what the reader actually expects). Added a regression test that writes the inbound via `runHandoffFromExternal` and reads it back via `readInboundHandoff` for both Quick + Project, asserting the payload survives. The skill-installer then injects the `<!-- pneuma:handoff -->` block into the Quick session's CLAUDE.md (which lives at `<workspace>/CLAUDE.md`, not under `.pneuma/`), and the agent's first turn finally sees the intent.

### Also bundled (3.10.8, never shipped — cancelled mid-CI for this fix)

- `pneuma <mode>` spawned by `runHandoffFromExternal` now passes `--no-open` so the user doesn't get two windows (the spawned child's stray browser tab on top of our Electron mode window).
- CLI polls `http://127.0.0.1:<port>/` after spawn for up to ~12 s before returning the URL, so Electron's `createModeWindow` doesn't load on a not-yet-bound port and end up on a permanently-black `chrome-error://chromewebdata` frame.

## [3.10.7] - 2026-05-19

### Changed — Backends settings card now owns the whole per-backend lifecycle

Reworked the launcher Settings → BACKENDS section so each backend card carries every knob that applies to it, instead of spreading the controls across multiple sections.

Each card now shows:
- **Status + enable/disable toggle** (new) — flipping the orange switch hides the backend from session-creation pickers but keeps it visible in Settings, so the user can re-enable later without re-detection. Persisted via `POST /api/backends/:type/disabled` → `~/.pneuma/settings.json` `backends` key.
- **`/handoff-pneuma` install row** — install / reinstall / update / uninstall buttons rendered inline for backends that support the slash command (Claude Code, Codex). Kimi just shows status + the toggle; no slash-command row.

Underneath the cards, a shared two-column strip carries the global controls:
- **Auto-update on launch** — toggle for the silent re-stamp pass on launcher boot.
- **pneuma CLI on PATH** — detection status + one-click symlink to `~/.local/bin/pneuma-skills`, with shell-rc hint when the dir isn't on PATH yet.

The standalone "Manage agent commands…" link in the small `AppSettings` popover is gone — it duplicated the BACKENDS surface for the same backends. Old `BackendOption` callers automatically pick up the new `disabled` field; session-creation pickers filter `disabled: true` entries out unless they're the backend an existing-session resume is bound to.

### Added — `POST /api/backends/:type/disabled` route + `core/backend-prefs.ts`

Persists per-user backend disable flags as `{ backends: { [type]: { disabled: boolean } } }` under `~/.pneuma/settings.json`. Standalone from `SettingsManager` (which is plugin-focused) so the schema can grow per-backend without touching plugin code.

## [3.10.5] - 2026-05-19

### Fixed — `/handoff-pneuma` carries conversation context now, and works for Quick sessions

Two problems compounded into a target agent that had no idea what to do with a non-trivial intent like "做个工作汇报":

- **Quick sessions silently dropped the inbound payload.** `runHandoffFromExternal` correctly wrote `inbound-handoff.json` for both Quick and Project sessions, but the launcher boot path (`bin/pneuma.ts`) had a `startup.kind === "project"` guard around `readInboundHandoff` — and `installSkill` had a parallel `projectRoot && sessionId` guard around the handoff section injection. Both were legacy from intra-pneuma Smart Handoff (where the source was always a project session); external handoffs from CC/Codex are valid regardless of target shape. Dropped both guards. Quick sessions now surface the inbound payload exactly like project sessions do.

- **Slash template didn't tell the agent to bridge conversation context.** The CLI / URL scheme only carried `intent` (the literal slash argument) — for "build a counter webpage" that's enough, but for "做个工作汇报" the target needed to know what was just done. Extended the template with a new "Step 4: Bridge the conversation context" that instructs the source agent to compose a 2-4 sentence `SUMMARY`, list `FILES` worth reading first, and (Claude Code only) find the source transcript at `~/.claude/projects/<encoded-cwd>/<sid>.jsonl` so the target can read the verbatim exchange when the summary isn't enough.

### Added — `--summary`, `--file`/`--files`, `--decision`, `--open-question`, `--source-transcript` flags

- `pneuma handoff-from-external` now accepts the full context payload (the schema already had these fields for intra-pneuma handoffs; the external CLI just didn't expose them).
- `POST /api/handoffs/external` accepts the same fields as JSON body keys (`summary`, `suggestedFiles`, `keyDecisions`, `openQuestions`, `sourceTranscript`).
- `pneuma://handoff` URL scheme accepts them as query params (`?summary=…&files=a,b,c&source-transcript=…`); the Electron handler in `desktop/src/main/index.ts` parses them through.
- `InboundHandoffPayload` gains an optional `source_transcript` field; `buildHandoffSection` renders it in the agent's first-turn prompt with explicit guidance to read it when the summary is insufficient.

## [3.10.4] - 2026-05-19

### Fixed — `/handoff-pneuma` install failed inside `/Applications/Pneuma Skills.app/` (spaces in path)

- **`loadBundledTemplate` left URL escapes in the resolved file path.** The function used `new URL(import.meta.url).pathname` to find its own directory and join `../templates/agent-commands/handoff-pneuma.md`. That `pathname` keeps URL escapes (e.g. `%20` for spaces), and `readFileSync` does not decode them — so on any install path containing a space (the default macOS app bundle `/Applications/Pneuma Skills.app/...` qualifies), the install endpoint threw `ENOENT: no such file or directory, open '/Applications/Pneuma%20Skills.app/...'` and the launcher's first-run banner surfaced that as a red inline error. Switched to `fileURLToPath(import.meta.url)` (the standard cross-platform decoder) so the resolved path matches what's actually on disk.

  No dev test or CI tmp path contained a space, which is why this slipped 3.10.0–3.10.3. Added a regression test that copies the package skeleton into a tmp dir whose name intentionally contains a space, dynamic-imports the copied installer, and asserts `loadBundledTemplate()` returns the template body.

## [3.10.3] - 2026-05-19

### Changed — desktop binary version unified with npm package version

- **`desktop/package.json` jumps 2.20.2 → 3.10.3.** From this release the Electron desktop binary, the npm `pneuma-skills` package, and the `**Version:**` line in `CLAUDE.md` all carry the same number. Bumping only one is now a release-process bug — CLAUDE.md's "Version Bump Checklist" was updated in 95365a8 to make this explicit.

  Why this matters: between 3.9.0 and 3.10.2 only the npm `package.json` got bumped each release; `desktop/package.json` sat at 2.19.1 from May 2024 through 3.10.0. `electron-updater` reads `desktop/package.json`'s version when comparing the running app to the latest release — so on every 3.9.x release the auto-update prompt never fired and users had to manually re-download. Fixed silently in 3.10.0 by bumping both, now unified here so the version field on the auto-updater dialog matches the GitHub Release tag and the changelog.

  Existing 2.20.2 users will see "v3.10.3 available" in the auto-updater dialog — that's a normal forward semver bump, no special handling needed on the user side.

## [3.10.2] - 2026-05-19

### Fixed — first-run "Install" banner silently failed on the Electron desktop build

- **`templates/` directory was missing from the desktop bundle.** `core/agent-command-installer.ts::loadBundledTemplate` resolves `../templates/agent-commands/handoff-pneuma.md` relative to its own location. The launcher's per-session and bundled-pneuma file tree (`/Applications/Pneuma Skills.app/Contents/Resources/pneuma/`) carries `bin/`, `core/`, `server/`, etc. but `desktop/electron-builder.yml`'s `extraResources` list never copied `templates/`. Result: every `POST /api/agent-commands/:backend/install` from inside the Electron app threw `ENOENT` and returned 500. Added the missing copy clause; the npm package was never affected (it bundles the whole repo).

- **`<AgentCommandBanner />` dismissed the prompt even when install failed.** The banner's `handleInstall` called `dismissPrompt()` unconditionally after iterating backends. Combined with the bundle bug above, one click left users in a stuck state — `promptDismissed: true`, `installed: {}`, no banner, no way to retry without manually editing `~/.pneuma/agent-commands.json`. The hook now returns a per-call success boolean and the banner only dismisses when every selected backend installed cleanly; failures render a red inline error and keep the banner up so retry is one click away.

## [3.10.1] - 2026-05-19

### Fixed — `pneuma://handoff` / `pneuma handoff-from-external` opened a black window

- **Missing session + mode query params in the spawned-session URL.** `runHandoffFromExternal` was returning a bare `http://localhost:<port>` after spawning the per-session pneuma server. The session backend bound and rendered correctly (project.json, history.json, viewer-state.json all written; the agent even produced first-turn output in `gazette/index.html`), but the frontend mounts only when it sees `?session=<id>&mode=<name>` in the URL — without those params the launcher renders an empty state, which the Electron mode window surfaced as a fully black window.

  Fixed by mirroring the URL builder in the regular `pneuma <mode>` boot path: the CLI and `/api/handoffs/external` now return `http://localhost:<port>?session=<sessionId>&mode=<mode>`. The Electron `pneuma://handoff` handler picks up the corrected URL via `createModeWindow`, so no Electron-side change was needed.

## [3.10.0] - 2026-05-19

### Added — `/handoff-pneuma` slash command for external code agents

Drop into a Pneuma session from Claude Code, Codex, or the desktop app without ever opening the launcher manually. The agent in your terminal runs `/handoff-pneuma "make a finance dashboard"`, picks a mode, and Pneuma spins up the right session in the current directory with the intent already staged via the existing Smart Handoff `inbound-handoff.json` plumbing.

- **`pneuma://handoff` URL scheme — primary path for desktop users.** The Pneuma Skills desktop app is already registered as the `pneuma://` URL handler (since the import/mode schemes). New `handoff` case in `desktop/src/main/index.ts::handlePneumaUrl` parses `intent`, `mode`, `cwd`, `init-project`, `source-agent`, POSTs the same body to the launcher's `/api/handoffs/external`, then opens a new mode window on the spawned session. No CLI install required — `open "pneuma://handoff?..."` is all the agent needs. Cold-start path (URL arrives before `app.whenReady`) covered via `pendingPneumaUrl`; Windows/Linux receive it through `second-instance`.

- **`pneuma handoff-from-external` CLI — for terminal-only / SSH / CI workflows.** `pneuma handoff-from-external --intent "..." --mode <name> [--init-project|--quick] [--cwd <path>] [--source-agent claude-code|codex]` validates the mode, optionally writes `<cwd>/.pneuma/project.json`, mints a session id, stages `inbound-handoff.json` under `<sessionDir>/.pneuma/`, picks a free port via `node:net listen 0`, and spawns `pneuma <mode> --no-prompt --project <cwd> --session-id <id> --port <p>` detached. Prints the URL on its last stdout line.

- **`pneuma agent-command` CLI** — `status|install|uninstall|update`, scriptable JSON output, per-backend or `--backend all`. Refuses to overwrite a user-authored file at the same path without `--force`. Auto-update re-stamps installed files on launcher boot.

- **`pneuma mode list --local [--json]`** — local-launchable modes (builtins + `~/.pneuma/modes/` + activated library modes) the slash command uses to drive its mode picker. Filters hidden modes. Distinct from the existing R2-published listing.

- **Launcher first-run banner** — `<AgentCommandBanner />` mounts on the launcher when neither backend has the command installed and the user hasn't dismissed the prompt. Per-backend checkboxes; one click installs both.

- **Settings → Manage agent commands** — full panel reachable from the `AppSettings` popover. Per-backend status (installed / out-of-date / conflict), install/uninstall/update, auto-update toggle, **one-click symlink to `~/.local/bin/pneuma-skills`** for desktop users who never ran `bun add -g pneuma-skills`, plus a shell-rc snippet (fish/zsh/bash detected from `$SHELL`) when that dir isn't on PATH.

### Install paths

- Claude Code: `~/.claude/commands/handoff-pneuma.md` → `/handoff-pneuma`
- Codex: `~/.codex/prompts/handoff-pneuma.md` → `/handoff-pneuma`

Source template: `templates/agent-commands/handoff-pneuma.md`. Carries a `<!-- pneuma:agent-command version="X" backend="..." -->` marker *below* the YAML frontmatter (line 1 stays as `---` so frontmatter parsers don't break). Absence of the marker = user-authored = never overwritten without `--force`. Registry at `~/.pneuma/agent-commands.json`.

### Internals worth knowing

- Machine-readable subcommands (`agent-command`, `mode list --local`, `handoff-from-external`) dispatch *before* `p.intro()` in `bin/pneuma.ts::main()`, so stdout is parseable JSON for the agent.
- Bun's `os.homedir()` is process-start-cached. `core/agent-command-installer.ts` reads `process.env.HOME ?? USERPROFILE ?? homedir()` so tests can override.
- Spawn uses `--no-prompt` — detached children can't read stdin, so clack's optional `init.params` prompts (webcraft's fal.ai key, etc.) would block forever. Defaults are silently applied; user can configure inside the running session.

### Tests

38 new tests across `core/__tests__/agent-command-installer.test.ts`, `core/__tests__/local-modes.test.ts`, `bin/__tests__/agent-command-cli.test.ts`, `bin/__tests__/handoff-from-external-cli.test.ts`.

## [3.9.1] - 2026-05-19

### Fixed — Electron client hangs on non-English locales (regression from 3.8.0)

- **Backward-compat launcher ready marker.** The 3.8.0 i18n PR localized the launcher's "Marketplace ready" stdout line (e.g. `模式画廊 → http://...` for zh-CN, `マーケットプレイス → ...` for ja), but the Electron desktop wrapper's `bun-process.ts` was matching the English literal `Marketplace → <url>` to know the launcher had booted. Non-English users saw the window stuck on "loading" for 30 seconds and then timeout.

  Hotfix: the launcher now also prints a stable English marker line `Marketplace → <url>` *immediately after* the localized line. Every shipped desktop wrapper version's regex matches it — no coordinated wrapper upgrade required, and the i18n behavior for the human-facing line is preserved.

- **Desktop wrapper regex hardened (defense in depth).** `desktop/src/main/bun-process.ts` now falls back to a locale-agnostic `→\s+(https?:\/\/\S+)` pattern after the English match fails. Future i18n additions to the launcher's startup output won't re-break the desktop client. Doesn't help users *currently* stuck on a pre-3.9.1 wrapper (auto-updater can't run if the app can't start), but matters for any future cold install of an older wrapper or out-of-band rebuilds.

### Workaround for users currently stuck on 3.9.0

Until your desktop client auto-updates to 3.9.1, the immediate unstick is one line:

```bash
# macOS / Linux
sed -i '' 's/"locale": "zh-CN"/"locale": "en"/' ~/.pneuma/settings.json   # macOS
# (Linux uses `sed -i` without the empty string after -i)
```

After editing, open the desktop app — the launcher boots in English. From there, the auto-updater picks up 3.9.1, restarts, and you can switch the locale back from Settings.

## [3.9.0] - 2026-05-19

### Added — Pneuma version compatibility

External mode authors can now declare which Pneuma runtime range they target, and the launcher surfaces incompatibility up-front so users see why a stale mode shouldn't be launched.

- **`pneumaVersion` field on `ModeManifest`** (optional, semver range — e.g. `"^3.8.0"`, `">=3.7.0 <4.0.0"`, `"*"`). Same field on `LibraryManifest` as a library-wide fallback, propagated through `InstalledLibrary` / `InstalledLibraryMode` sidecar caches so the launcher renders without re-parsing every manifest. Resolution precedence: per-mode > sidecar cache > library-level fallback.
- **`core/version-compat.ts` utility** — `checkCompat(declared, runtime) → { level, declared, runtime, reason? }`. Levels: `match` / `minor-drift` / `major-drift` / `unknown`. Lean implementation, no `semver` npm dependency; handles exact / caret / tilde / `>=` `<` / compound / wildcard / pre-release. 19 tests in `core/__tests__/version-compat.test.ts`.
- **`/api/registry` response** carries top-level `runtimeVersion` plus optional per-entry `compat` + `pneumaVersion`. Builtins never receive a compat field — they ship with the runtime by construction.
- **Launcher incompatibility UI** — `GalleryModeCard` dims to 60% opacity, prepends a red "Incompatible" chip next to the display name, and switches the launch button to a destructive red variant with a confirm-before-launch prompt (major drift). `QuickStartTile` dims and gains a small bottom-right red dot with the same confirm-on-click guard. Modes that don't declare `pneumaVersion` render exactly as before — the check is opt-in by design.

### Design notes

- **`pneuma library upgrade` (sketch)** — `docs/design/pneuma-library-upgrade.md` captures the planned CLI that will consume these declarations to walk library authors through major-version migrations. Two strategies (guided manual / agent-driven with the `create-mode` skill), per-version migration doc format, sidecar bookkeeping, rollout phases. Not implemented in this release.

### Companion: `pneuma-mode-gallery`

- The new [`pneuma-mode-gallery`](https://github.com/pandazki/pneuma-mode-gallery) library ships a `create-mode` skill that scaffolds new Pneuma modes (three archetype templates, `bin/dev.ts` with version-compat probe + seedFiles preflight) and stamps `pneumaVersion` on every template manifest — so consumers of the gallery automatically declare runtime targeting from day one.

## [3.8.0] - 2026-05-18

### Added — full-stack i18n + theme propagation

The chat is now multilingual end-to-end and every mode can dress for the user's chosen colour scheme.

#### UI / CLI / metadata i18n (en / zh-CN / ja)

- **Browser**: react-i18next over per-component namespaces, ~940 keys across 36 JSON files per locale. Locale picker promoted from Settings panel into the launcher header (`A / 中 / あ` typographic glyphs, no SVG globe), order Language → Theme → Settings → GitHub. Locale-parity tests assert identical key trees across en/zh-CN/ja (36 tests).
- **CLI**: `bin/i18n.ts` mirrors the browser stack with `fs.readFileSync` (no Vite at runtime). Every user-facing CLI log line now flows through `t(…)`.
- **Mode metadata**: `LocalizedString = string | { en, "zh-CN", ja }` added to `ModeManifest.displayName`/`description` and showcase highlights. `resolveLocalized(value, locale)` is the canonical reader; `core/utils/manifest-parser.ts::findTopLevelField` anchors via line-start + 2-space indent to stop nested `params[].description` from leaking into top-level extraction.
- **Persistence**: `~/.pneuma/settings.json` keeps a top-level `locale` field next to `theme`. `SettingsManager.save()` merges so plugin writes can't clobber it.
- **Server**: `/api/registry` carries a per-locale SWR cache. `/api/user-locale` / `/api/user-theme` mounted on launcher + every per-session server.

#### Workspace theme protocol

- **Hoisted `useTheme` → `src/hooks/useAppTheme.ts`** so the session shell (`App.tsx`, `EmptyShell.tsx`) shares one source of truth with the launcher. The `.launcher-light` design-token override is split into scope-agnostic `.cc-theme-light` (mounted by all session containers) + launcher-specific child rules.
- **Session shell light refinement**: dark-mode atmospherics (orange + purple mesh blobs, orange glow shadow, `cc-surface/40` glass `::before`) suppressed under `.cc-theme-light`. Replaced with a three-stop warm-tinted elevation stack and a neutral hairline border — matches the `launcher-card-elevated` vocabulary. Same treatment for `ChatInput` and `AgentBubble`'s floating panel.
- **`ViewerPreviewProps` gained `theme: "light" | "dark"` + `locale: string`** required fields. `useViewerProps` threads them from `useSystemPreferences` (the single Pneuma-overrides + browser-defaults merger). Viewers can opt in to re-skin / localize their own chrome.
- **Per-mode light support**: every builtin viewer audited and swapped. `illustrate`'s 1600-LOC `COLORS` constant became a theme-aware `getColors(theme)` helper threaded as props (and through React-Flow node `data` for the canvas tiles). `webcraft`'s 50+ inline `rgba`/`hex` literals swapped to `var(--color-cc-*)` references (iframe user content untouched). `kami`'s parchment letterbox (`#d9d6ca`) intentionally stays fixed — that's the product identity, not chrome. Plus the smaller swaps in `slide` / `doc` / `draw` / `diagram` / `remotion` / `gridboard` / `mode-maker` / `evolve` / `project-evolve` / `project-onboard`. `clipcraft` skipped — refactor pending separately.
- **Mode-maker CodeMirror theme** now follows the user's resolved theme via `theme={theme}` instead of the hard-coded `"dark"`.
- **Right-panel chrome polish** for light mode: `ModelSwitcher` dropdown, `ProcessPanel` scan button, `SchedulePanel` refresh, `DiffPanel` / `DiffViewer` / `SlashMenu` / `MessageBubble` token-bar / `ContextPanel` status dots — all swapped from `neutral-*` to `cc-*`. Terminal canvas + xterm chrome intentionally stay dark.

#### Agent-side propagation

- **`PNEUMA_USER_LOCALE` / `PNEUMA_USER_THEME` env vars** injected into every spawned agent process for skill / script / tool-call programmatic access.
- **`<pneuma:env user_locale="…">` attribute** carried on the first-turn env tag — agent's response language locks to the user's preference without the user having to repeat it.
- **Greeting is now single-language.** Each mode's manifest greeting gets folded with a `user-locale` attribute inside its existing `<system-info>` envelope (not appended as a separate tag — separate tags produce two assistant bubbles). The agent emits exactly one greeting matching the user's locale.

### Fixed — chat-stream rough edges

- **Ghost duplicate of the last reply with a blinking cursor on initial connect.** Server's replay buffer kept `stream_event` partials but the matching terminator `assistant`/`result` events were filtered out by `isHistoryBackedEvent` (already in `message_history`). Browser's `streaming` state replayed those partials and never got a terminator. `stream_event` removed from `shouldBufferForReplay`; browser also clears `streaming` defensively on every `message_history` arrival.
- **Redundant "welcome back" bubble next to fresh greeting.** `<pneuma:env>` tags are no longer delivered to the agent as standalone user turns. New `enqueueEnvContext()` records the tag in `messageHistory` (so the chat banner persists) and broadcasts it (so it renders live), but the agent doesn't see it until the user actually types — the next `handleUserMessage` prepends the queued tags as a one-shot prefix and clears the buffer. Consecutive same-reason banners collapse to the last in `ChatPanel` (the launcher / edit-toggle / reload paths each re-enqueue an "opened" tag; only the latest is informative).
- **"User ignored the question" reaction with the AskUserQuestion picker still on screen.** Claude Code 2.x's SDK auto-denies the `AskUserQuestion` tool internally (returns an `is_error` `tool_result` before the user can click); the model reads the denial and emits a reactionary assistant turn. We now flag `Session.suppressingPostAskq = true` after delivering an assistant message that *contained* the AskUserQuestion, and drop the *next* assistant turn + its `stream_event` partials. The flag clears when the user submits a real answer (resolving the synthetic permission) or when the CLI / browser cancels — the agent's response to the actual answer flows through normally.
- **Cancel button collapsed to a vertical CJK column** in `ConfirmButton` — flex `min-width: auto` defaults to the intrinsic minimum on CJK glyphs. `whitespace-nowrap` fixes it.

### Misc

- `useSystemPreferences` stops using a `useRef` to dedupe its fetch — that ref dead-locked inside StrictMode's mount → cleanup → mount cycle (first run set the ref + got cancelled, second run gated out, `ready` stuck false). The `cancelled` flag inside the effect closure is the proper guard.
- `pneuma-session` skill installed globally for every session — teaches `pneuma session refine` for late-binding display name + description.

## [3.7.2] - 2026-05-17

### Fixed

- **`gh` probe inside the packaged Electron app.** Settings → GitHub reported `GitHub CLI not installed` in the .app even when `gh` was at `/opt/homebrew/bin/gh` — macOS GUI apps inherit the launchd PATH (`/usr/bin:/bin:/usr/sbin:/sbin` only), which doesn't include Homebrew on Apple Silicon. The `Bun.spawn(["gh", …])` calls in `core/github-cli.ts` ran with that minimal env and silently ENOENT'd. The backend CLIs (claude / codex / kimi) already route through `server/path-resolver.ts` for the same reason; `gh` is now wired up the same way — `resolveBinary("gh")` finds the absolute path via the user's interactive shell PATH, and every spawn passes `env: { ...process.env, PATH: getEnrichedPath() }`. Dev (`bun run dev`) was unaffected because it inherits the user's shell PATH directly.

## [3.7.1] - 2026-05-17

### Improved — kami and webcraft upstream skill syncs

Pure skill-content release: both upstream-tracked modes pull in their latest design intelligence. No platform code changes — modes/* only.

#### Kami: tw93/kami V1.4.1 → V1.5.0 "Live Paper"

The substantive sync of the release cycle. Two stacked PRs (drop-in references first, prose + font second) bring kami to upstream-parity for everything that fits Pneuma's iframe paper-canvas model. The WeasyPrint runtime, `build.py` / `ensure-fonts.sh` pipeline, Claude Code plugin marketplace path, `llms.txt` / sitemap / JSON-LD landing-page assets, and the `~/.config/kami/brand.md` profile loader remain explicitly non-adopted per `modes/kami/NOTICE.md`.

- **Two new skill references.** `anti-patterns.md` is a six-category quality checklist (Emptiness / Fabrication / Mimicry / Excess / Source gaps / Tone) that any kami session can consult before drafting. `resume-writing.md` extracts the three-part bullet structure (Role / Actions / Impact) with explicit per-language char/word limits and metric layout rules — content that used to live inline inside `writing.md` and is now its own first-class doc to mirror upstream.
- **`design.md` gains Pygments-style syntax highlighting guidance** reframed for client-side highlighters (highlight.js / Prism, same five token-to-CSS-var bindings: `Keyword → --brand`, `Comment → --stone`, etc.). Plus a slide-caption floor, a CJK-screen-body line-height row, a cascading-break-inside browser-print note, and tightened sparse-slide handling cells in the Deck Recipe table ("merge with neighbor first; shrink page size last").
- **`writing.md` gains two new core principles.** #7 "Term annotation half-life" governs when a parenthetical English gloss after a CJK term can drop on subsequent appearances. #8 "English-term density in CJK text" sets a per-paragraph ceiling so prose stays readable.
- **`diagrams.md` adds a slide-section sizing rule.** SVG diagrams now fill ≥65% of slide area — keeps diagrams from looking lost on a 1280×720 paper.
- **`SKILL.md` grows by 179 net lines.** A new doc-type genre map covers 8 supported genres (one-pager, long-doc, letter, portfolio, resume, slides, equity-report, changelog — `landing-page` stays deferred while we decide whether kami or `webcraft` owns it). An "Auto-select charts from data" decision tree maps data shape to the right chart type. Per-page density rules — items-per-page hard floors per template — are reframed against the existing `kami-fit.json sparse` status + `<div class="page">` / `.co` callout vocabulary. A new three-step "When the user hands over raw content" subflow runs source/material pass → layout note → content-set creation before any code lands. A single-line Note defers output format selection to the viewer's Export menu so agent-side and UI-side selection can't fight.
- **Headings now ship in TsangerJinKai02-W05 (500-weight) alongside W04 body.** New 18.9 MB `seed/_shared/assets/fonts/TsangerJinKai02-W05.ttf` joins the existing W04 ttf. `styles.css` replaces the previous single-face `font-weight: 400 500` synthetic-interpolation declaration with two fixed-weight `@font-face` blocks (W04 at 400, W05 at 500) — upstream-faithful, avoids engines fabricating a synthetic 500 when both faces ARE present. The Tsanger commercial-use caveat in `NOTICE.md` now applies to both faces.
- **Manifest skill version 1.1.0 → 1.3.0** (two minor bumps in one release cycle): 1.2.0 captures the drop-in references, 1.3.0 closes the prose + font sync.

#### WebCraft: pbakaus/impeccable skill-v3.1.0 → skill-v3.1.1

Pure bookkeeping. The 3.1.0 → 3.1.1 upstream diff is a Windows path fix in `cli/.../critique-storage.mjs` (CLI-only — Pneuma doesn't ship the upstream CLI), an antipattern-detector tweak in `cli/engine/detect-antipatterns.mjs` (also CLI engine), and the SKILL.md frontmatter `version:` line. The skill body, every `references/cmd-*.md` verb file, every `references/*.md` topic file, and every adaptation in `NOTICE.md` are byte-identical to 3.1.0.

- **NOTICE.md tracked-version line** moves to `impeccable skill-v3.1.1 (May 14, 2026)`.
- **Manifest skill version 1.4.0 → 1.4.1** (patch — no content delta, just the tracking pin honesty).

### Process note — stacked-PR pitfall caught and patched

The kami sync shipped as two stacked PRs (#109 drop-in references, #110 prose + font). When #109 squash-merged to `main`, its branch was auto-deleted; GitHub then "merged" #110 into the orphaned branch and the merge commit landed nowhere reachable from `main`. Caught during the bump pass — `ls modes/kami/seed/_shared/assets/fonts/` showed no W05 file despite #110's status reporting `MERGED`. Recovered by cherry-picking the original PR-2 commit onto a fresh branch from current `main` and re-opening as #111 (the diff was exactly the 5 expected files, no merge conflicts). Going forward: for stacked PRs, use merge commits on the base PR (not squash) so dependent PRs can rebase cleanly, or manually rebase the dependent PR onto `main` after the base PR squash-merges.

## [3.7.0] - 2026-05-16

### Added — Mode Libraries: ship N modes from one GitHub repo, pin favorites to the front

A single GitHub repo can now host many Pneuma modes as a library. `pneuma mode add github:<user>/<repo>` detects the shape at install time, drops a multi-mode repo into `~/.pneuma/libraries/<id>/` with a `.library.json` sidecar tracking per-mode activation + last-synced sha, and surfaces the contained modes in the Mode Gallery alongside Built-in / Local / Published. Author side adds init / publish / push so anyone can run a personal community library on their own GitHub account — same flow that the launcher uses to install other people's libraries. The launcher also gains a favorites layer: a small persistent list of pinned modes that bubble to the front of Quick Start and the project mode-tile picker.

#### Multi-mode library distribution

- **New `~/.pneuma/libraries/<id>/` layout** keyed by `<user>-<repo>` for github sources. Each library carries a `.library.json` sidecar with the source URL/ref, the git sha observed on last sync, and per-mode rows `{ name, manifestVersion, activated, installedVersion }`. Activation is local-only — every contained mode lives on disk after the initial clone; toggling visibility is a zero-cost sidecar flip.
- **Auto-detect at install time.** `core/mode-resolver.ts` clones into the single-mode cache as before, then inspects the layout: root `manifest.ts` → single-mode (legacy path unchanged); root `pneuma.library.json` or N subdirs with manifests → library. Library shape moves the clone into `~/.pneuma/libraries/<id>/` atomically and writes the sidecar; the legacy `resolveMode()` path throws a friendly error for library specifiers so the launch flow stays single-mode-only.
- **New `pneuma library` CLI family** mirroring the existing mode/plugin subcommand rhythm: `init [--github user/repo] [--private]`, `link <source>`, `list`, `sync <id>`, `publish <mode> [--to id] [--as name] [--push]`, `push <id>`, `unlink <id>`, `activate <id> <mode>`, `deactivate <id> <mode>`. `--to` auto-infers when exactly one library is linked.
- **Author flow.** `core/library-publish.ts` adds `initLocalLibrary` (scaffolds dir + git init + initial commit), `publishModeToLibrary` (copies a mode in, updates the repo-side `pneuma.library.json` idempotently, syncs the consume-side sidecar, optionally pushes), and `pushLibrary`. Repo creation uses the local `gh` binary via `core/github-cli.ts` — `gh repo create --source --push` in one shot. No PAT fallback in v1; the launcher's Settings → GitHub card surfaces install + sign-in hints when `gh` is missing or unauthenticated.

#### Server surface

- **`/api/libraries/*` route family** mounted launcher-scope: `GET /api/libraries`, `POST /api/libraries/link`, `POST /api/libraries/init`, sync / activate / deactivate / accept-update / publish / push / delete, plus `GET /api/github/status`. Every mutation broadcasts a `libraries_updated` WS event via new `WsBridge.broadcastAll` so connected browsers refresh without polling — and invalidates the launcher's `/api/registry` SWR cache so the Quick Start grid picks up newly activated library modes in the same tick instead of after a 60s TTL.
- **`/api/registry`'s `local[]`** gets two optional fields per entry: `librarySource: { id, name, displayName? }` and `updateAvailable: boolean`. Library-activated modes surface through the existing local-mode plumbing; the gallery uses `librarySource` to group them under their library headers.

#### Mode Gallery v2

- **Libraries section sits as a peer of Built-in / Local / Published** between Local and Published — "yours trending toward public". Each linked library renders as a sub-group: an identity strip (display name, source URL chip, last-synced timestamp) with inline Sync / + Publish / Unlink actions, then the existing `GalleryModeCard` for activated modes (visual aesthetic preserved verbatim), then a collapsible "N inactive modes" footer with per-mode Activate buttons. Library management is now contextually right next to the modes it owns — no separate panel cluttering the gallery, no second click to reach Sync.
- **Library provenance band** appears at the bottom of an expanded library mode card showing `From <displayName> · <source.url> · synced <ts>`. The Quick Start tile's corner chip carries this as a tooltip; the gallery card has room to spell it out.
- **Add Library / Publish dialog entry points** moved from the launcher main page into the gallery's Libraries section header (`+ Add library`) and each library's `+ Publish` action. Launcher main is back to "Quick Start grid + Mode Maker hero" — the dedicated Mode Libraries section + unused LibraryCard / LibraryIcon helpers (~330 lines) were removed.

#### Quick Start favorites

- **Persistent favorites at `~/.pneuma/favorites.json`** — atomic write, graceful fallback to a curated default set (`webcraft`, `slide`, `diagram`, `illustrate`, `remotion`, `kami`) when the file is missing or malformed.
- **`useFavorites()` hook** with optimistic-toggle + a write-sequence guard so a slow earlier POST can't clobber a later state once it lands. Exposes `favorites`, `isFavorite`, `toggle`.
- **Quick Start tile gets a small filled-star top-left when favorited**; pairs with the existing library link glyph (top-right) without colliding. Toggling happens in the gallery card header (next to Evolve / Edit) — Quick Start is for fast launch, not management.
- **ProjectPanel's mode-tile picker re-orders** by the same favorites list: favorites in their persisted order, then used-in-this-project modes by recency, then the rest by builtin priority. The inline favorite glyph rides next to the title.

### Fixed

- **Tile descriptions actually clamp now.** The `block` Tailwind utility was clobbering `line-clamp-2`'s `display: -webkit-box` in source order, silently disabling the clamp and letting Guizang Ppt's marathon description balloon QuickStartTiles to ~10 lines while neighbors stayed at 2. Removed `block`; the clamp's own display rule handles it.
- **Library origin chip no longer dominates the tile.** The previous full pill (`from E2E Library Roundtrip`) competed with the mode title and varied wildly with library name length. Replaced with a 12px corner link glyph; the full library name lives in the tooltip.
- **Quick Start grid React keys.** `key={mode.name}` collided whenever multiple modes manifested the same name (the builtin `slide` plus each `slide-evolved-*` fork all say `name: "slide"`). React was warning about duplicate keys and the favorite badge appeared on only one of the colliding tiles per render. Composite key `${source}::${path || name}` restores per-tile stability.

### Changed

- **Launcher main page no longer carries a Mode Libraries section.** Quick Start grid (with favorites pinned + library-sourced tiles inline-merged via `/api/registry`) sits above the Mode Maker hero, and that's it. Library management lives in the gallery's Libraries group.

## [3.6.0] - 2026-05-15

### Added — `pneuma session refine`: the agent can rewrite a session's UI identity

A session's row in the launcher / ProjectPanel used to read `"<Mode> session"` plus the first user-message preview, which for project sessions is the synthetic `<pneuma:env reason="opened">` tag — pure placeholder. Three sessions of the same mode were indistinguishable except by thumbnail and timestamp memory. This release gives the agent the ability to rewrite both fields once the conversation has produced enough substance, mirroring the existing "refine project meta / generate atlas" pattern but scoped down to a single session and run inline (no separate evolve mode, no separate process).

#### Layer 1 — preview no longer says `<pneuma:env>`

- **`extractPreviewFromHistory` walks past synthetic pneuma tags.** The first user message in a project session is always a server-emitted `<pneuma:env reason="opened" />` (or `<pneuma:request-handoff>`, `<pneuma:handoff-cancelled>`, `<pneuma:askq-answer>`) — these ride the user-message channel for the agent's benefit but carry zero information for a human scanning the panel. The preview computation now skips any message whose trimmed content begins with `<pneuma:` and surfaces the first real user prompt instead. Pure server-side; no agent involvement.

#### Layers 2 + 3 — schema + agent CLI + server route + WS broadcast

- **`<sessionDir>/session.json` gains optional `displayName`, `description`, `refinedAt` fields** alongside the existing `sessionId` / `agentSessionId` / `mode` / `backendType` / `createdAt`. The `ProjectSessionRegistryEntry` and `QuickSessionRegistryEntry` in `~/.pneuma/sessions.json` mirror `description` + `refinedAt` so the launcher's flat list-fetch doesn't have to crack open every session file.
- **New `pneuma session refine --json '<json>'` CLI subcommand** (in `bin/session-cli.ts`, modeled directly on `pneuma handoff`). Reads JSON inline or from stdin, validates that at least one of `displayName` (≤40 chars) / `description` (≤280 chars) is present, POSTs to `${PNEUMA_SERVER_URL}/api/session/refine`. Single-shot, no retries.
- **New `POST /api/session/refine` server route** atomically rewrites the session-local `session.json`, syncs the corresponding registry entry (refined `displayName` only overrides the resolved row title when no explicit user `sessionName` is set — manual rename still wins), and broadcasts `session_meta_updated` over WS so any open browsers refresh the affected row in place.
- **`BrowserIncomingMessage` gets a `session_meta_updated` member** + a new `sessionMetaTick` counter on the store. Components that list sessions (currently ProjectPanel) bump-tick to re-fetch instead of mutating local state — keeps the data path single-source.

#### Layer 4 — `pneuma-session` skill (global, mode-agnostic)

- **New `modes/_shared/skills/pneuma-session/`** installed automatically for every session alongside `pneuma-preferences`. Teaches the agent: (a) when to refine — user asks ("整理一下会话信息", "rename this session", etc.) or substantive progress (15+ user turns + the default title still in place + a clear topic has emerged); (b) what makes a good title and description — describe the session's topic, not the work done, in the user's language; (c) to launch a Task subagent for proactive refines so the main turn doesn't stall; (d) a soft cadence cap (≈once per 20 turns) so the row doesn't flicker between titles.

#### UI — mode icon next to the refined title, live row updates

- **A small mode-icon chip sits next to every session-row title in ProjectPanel.** Since the refined `displayName` replaces "WebCraft session" wholesale, the mode used to disappear from view. The chip restores it at a glance and exposes the full mode name via `title=` / `aria-label` on hover.
- **The row prefers `description` over the history-derived `preview`** — refined summaries are higher-signal. Both are line-clamped to one row with the full text in a hover tooltip.
- **The panel re-fetches its session list when `sessionMetaTick` advances** (driven by the WS `session_meta_updated` broadcast from the active server). Manual refresh is no longer required for the row that just refined.

#### Documentation

- **`CLAUDE.md` gains a "Session-meta refine (3.6.0)" subsection** describing the CLI / route / WS / skill / UI surface, and the per-session-files table now notes the optional `displayName` / `description` / `refinedAt` fields on `session.json`.

## [3.5.6] - 2026-05-14

### Fixed — Chinese export names, restored chat attachments

Two small but visible bugs that surfaced from project-mode sessions with non-ASCII content.

#### Export name no longer collapses on CJK titles

- **Webcraft / slides / remotion export filenames now fall back to the content-set directory when the title is non-ASCII.** The slug regex `/[^\w\s.-]/g` was stripping CJK to underscore runs (a pure-Chinese manifest title like "我的作品集" became "____.zip"), and the hardcoded fallbacks never fired because the slug was technically non-empty. A new shared `safeDownloadName(rawTitle, contentSet, fallback)` helper picks: (1) the slug if it keeps at least one word char ("Kaku 作品集" → "Kaku"), (2) the content-set directory name (always Latin/kebab-case by SKILL.md + scaffold convention), (3) the hardcoded literal.
- **Two related drive-by fixes.** `/export/slides/download` had a malformed `Content-Disposition` header (stray spaces in `filename = "..."; filename *= UTF - 8''...`) that fell back to URL-derived filenames; the ZIP route only set the ASCII `filename=` form. Both now use the proper `filename="<ascii>"; filename*=UTF-8''<utf8>` pair so modern browsers display the readable name.

#### Chat-attached files restore on session reopen

- **User-message attachments survive the persist/rehydrate round trip.** `WsBridge.handleUserMessage` saved uploaded files + images to disk but persisted only `content`, `timestamp`, `id` into `session.messageHistory`. On reopen the chat bubble re-rendered as text-only — the original files still on disk, invisible. The history entry now carries optional `images: { media_type, path }[]` and `files: { name, size, path? }[]`; `history.json` stays small (path only, no base64); the browser fetches image bytes through the existing `/api/file?path=<abs>` route. `MessageBubble` renders `data` (fresh send) or `path` (rehydrated) — same look either way.
- **Scope:** fix lands on the Claude Code bridge (the default backend). The Codex and kimi-cli bridges have their own `handleBrowserUserMessage` that drop the same metadata; they'll get the matching treatment in a follow-up that extracts the `saveImageToDisk` / `saveFileToDisk` helpers behind a shared module so the three bridges don't fork on disk-save logic.

## [3.5.5] - 2026-05-14

### Fixed — packaged app finally ships its builtin deploy plugins

The desktop app silently shipped without any builtin plugins, so a workspace with valid Vercel / CF Pages config detected no providers and the deploy UI showed nothing — even though running the same workspace under `bun run dev` worked. Now:

- **`plugins/` is bundled into the .app's extraResources** — mirroring the existing `../modes -> pneuma/modes` clause in `desktop/electron-builder.yml`. `PluginRegistry` resolves the builtin directory as `join(import.meta.dir, "..", "plugins")` relative to `server/`, which is `pneuma/plugins/` in the packaged layout; the missing clause meant `existsSync(dir)` returned false and discovery silently exited with zero manifests. vercel-deploy, cf-pages-deploy, and obsidian-memory now load in production builds the same way they always loaded in dev.

## [3.5.4] - 2026-05-14

### Improved — WebCraft skill resynced to Impeccable v3.1.0; backend picker in the project launcher

Two unrelated touch-ups in one release: the WebCraft mode's skill content jumps from upstream Impeccable v3.0.1 to v3.1.0 (the upstream "Skill 3.1.0" tag), and the project-launcher mode-tile drawer finally gets the Agent (backend) picker it had been quietly missing.

#### WebCraft skill — synced to Impeccable v3.1.0

- **The mode skill jumps from Impeccable v3.0.1 to v3.1.0** — all 22 verb command references (`cmd-craft.md`, `cmd-shape.md`, `cmd-critique.md`, …) and all 12 topic references (`brand.md`, `typography.md`, `spatial-design.md`, …) are reset against the upstream `skill-v3.1.0` tag, then re-adapted to Pneuma's iframe paper-canvas runtime. `NOTICE.md` tracks the new version + nine adaptation rows. The webcraft mode's manifest version bumps to **1.4.0**, so existing workspaces see a skill-update prompt on next open.
- **`craft` enforces explicit gates again.** Four STOP markers between shape and code (direction questions, palette generation, mock generation, mock approval), plus a new mock-fidelity inventory and image gate before any HTML is written. A compact shape's "confirm or override" no longer reads as code-green by accident.
- **`critique` writes a snapshot; `polish` reads it.** Each critique persists to `.impeccable/critique/<YYYYMMDD-HHMMSS>__<slug>.md` (YAML frontmatter carries `total_score` / `p0_count` / `p1_count`); `polish` pulls the latest snapshot for the same target as additional signal, so backlogs aren't re-derived from scratch. A user-curated `.impeccable/critique/ignore.md` is honored — flagged-but-intentional deviations stop re-raising.
- **New anti-patterns in `SKILL.md`'s catalog.** Italic-serif display heroes (Fraunces, Recoleta, Newsreader, Playfair, Cormorant, Tiempos as primary hero h1), uppercase letter-spaced hero eyebrow chips (incl. the 999px-radius pill variant), body text running to the absolute viewport edge, and a two-altitude category-reflex check that catches both first-order ("observability → dark blue") and second-order ("AI tool that isn't SaaS-cream → editorial-typographic") training-data tells.
- **Image-led brand surfaces can't degrade into abstract panels.** Travel, editorial, portfolio, venue, product showcase, entertainment, and education work needs credible imagery (generated plates, illustrations, maps, renders, destination scenes) when the approved mock or subject matter calls for it — a tasteful gradient is a missing-asset defect, not a stylistic choice.
- **Live mode and Codex's native image-gen path stay unadopted.** Pneuma's iframe preview already provides the live surface upstream's `live` command wraps around; image generation continues to flow through `scripts/generate_image.mjs` / `edit_image.mjs` taught in `SKILL.md`. `reference/codex.md`, `skill/agents/impeccable-asset-producer.md`, and the `skill/scripts/live-*` family are intentionally not ported (documented in `NOTICE.md`).

#### Project launcher — Agent picker in the mode-tile drawer

- **A mode-tile click in `ProjectPanel` now lets you pick the backend** — Claude Code / Codex / Kimi — before confirming. Mirrors the picker in the standalone-launcher's `BackendLaunchDialog` (same 3-button layout, "Soon" / "N/A" badges for unavailable backends), defaults to the server's `defaultBackendType`, and only ships in the `/api/launch` payload for fresh sessions; resuming a session still reads the persisted `backendType` from its `session.json`. The launcher's `BackendType` / `BackendOption` / `FALLBACK_BACKENDS` / `BackendLogo` / `backendLabel` are now exported so the picker doesn't fork.

## [3.5.3] - 2026-05-12

### Fixed — no more un-closable "running" sessions

After 3.5.1 surfaced *all* running sessions in the launcher's "Continue" (not just children the launcher spawned), an orphaned session — e.g. a Smart Handoff target whose spawning server already exited, reparented to init, and not honoring SIGTERM — showed up as a "running" card that "Stop" couldn't kill. Now:

- **The kill endpoint escalates** — `POST /api/processes/children/:pid/kill` sends SIGTERM, then SIGKILL after a short grace if the process is still alive, and drops the registry entry. SIGKILL can't be caught, so a wedged session always goes down; the dead-PID prune on the next `/api/running` read clears the card. Works for sessions spawned by *any* server, not just the launcher's own children.
- **Session shutdown can't wedge** — `bin/pneuma.ts`'s SIGTERM/SIGINT handler now has a force-exit fuse (and a re-entry guard), so a hung cleanup (unresponsive agent backend, stuck `server.stop`) can't keep the process alive.
- **Closing a mode window tears down everything it hosted** — a desktop window tracks every URL it navigates through (project shell → onboard → handoff target) and, on close, kills all those session servers (matched by port via the system-wide running registry — so a handoff target spawned by a different server is covered too), rather than only the URL the window was first opened with. This is what was leaving orphans behind in the first place.

## [3.5.2] - 2026-05-12

### Fixed — selection cards restored from history no longer look broken

When a session reopens and the chat reloads from `history.json`, a viewer-selection card used to degrade to a generic `paragraph in file.html` header followed by an empty `""` — the only thing recovered from the persisted `<viewer-context>` block was the `file` attribute. Now:

- **The locator card recovers what the persisted block actually carries** — the CSS locator path, element label, tag, classes, and nearby text — so a restored card shows the real `▷ div.shell > main > section.metrics in index.html`, not `paragraph`. For text-style selections (`heading (level 2) "Title"`, etc.) the type/level/excerpt are recovered too, since those *are* in the block. (The element's text excerpt isn't emitted for selector-based selections and the inline-SVG widget thumbnail isn't persisted at all — those stay absent, by design.)
- **An empty excerpt is dropped, not rendered** — the card omits the `"…"` line entirely when there's no text, rather than showing `""`.
- **No phantom cards** — a pure "viewing"-context message (no element selected) no longer synthesizes a locator card on reload.

## [3.5.1] - 2026-05-12

### Fixed — session thumbnails, launcher "Continue" staleness, chat file actions

A polish wave across the launcher and chat surfaces.

#### Session thumbnails — real captures, settled frames, project sessions

- **Desktop builds capture a real window screenshot** — `webContents.capturePage(rect)` via a new `pneuma:capture-page` IPC, instead of serializing the DOM with snapdom. So iframe-based viewers (WebCraft, mode-maker Play), web fonts, and full-window (`layout: app`) viewers finally get a faithful thumbnail. Browser-only dev keeps the snapdom fallback (no iframe contents — accepted). Capture priority: viewer-supplied `captureViewport()` → `capturePage` → snapdom-family fallback.
- **Capture waits for the render to settle** — a short minimum delay, then until no finite CSS animations/transitions are running in the viewer subtree (entry/appear animations no longer get caught mid-frame), then a couple of rAFs + idle.
- **Escalating + debounced passes** — a few passes after the viewer mounts (≈1.5s / 5s / 14s — covers short-lived sessions that close before file activity) plus a 6s debounce after any file change; each pass overwrites the previous one.
- **Near-uniform frames are rejected** — an all-white / all-dark capture is dropped rather than uploaded, so a blank frame never replaces a good thumbnail. (An iframe viewer whose snapdom capture comes out blank now falls back to its mode icon instead of a white rectangle.)
- **`GET /api/running` carries `thumbnailUrl`** — so the launcher's "Continue" cards show a thumbnail for project sessions too, not just quick sessions.

#### Launcher "Continue" — system-wide running sessions, no stale modes

- **New shared running-session registry** — `~/.pneuma/running/`, one pid-file per live `pneuma <mode>` process, written on startup and removed on exit; readers prune dead PIDs. `GET /api/running` returns *all* running sessions system-wide, each carrying that process's *current* mode. "Continue" now sources its running items from here instead of the launcher's own `childProcesses` map — so a project that switched modes internally (a Smart Handoff target, or a `project-onboard` "apply task" target — spawned by a *different* session server, previously invisible to the launcher) shows its current mode, not a stale one. A workspace with more than one running session collapses to the most-recent.
- **Stop works on any running session** — the kill endpoint will signal a known running session even when it isn't one of this launcher's own children.

#### Launcher — opening a Project opens a new window

- **Clicking a Project card** (and the meta-row quick-resume, "Create & discover", and replay-a-recent-session) opens a **new window** (`window.open` → Electron's `setWindowOpenHandler` → a fresh mode window) instead of navigating the launcher window itself — the launcher keeps its main-window role. In a browser it's a new tab. In-project navigation (picking a session in `ProjectPanel`, `EmptyShell`'s auto-onboard) is unchanged — those stay within the project's own window.

#### Chat — file tool-call action row

- **"Open" / "Reveal" work on files outside the session workspace** — `/api/system/open` and `/api/system/reveal` no longer require the path to live inside the workspace (matching `/api/system/open-in-editor`, which never did); they just require the path to exist. Agents routinely `Read`/`Edit` files in sibling projects, docs, and configs — the affordance now opens *that* file.
- **The "Editor" picker dropdown is no longer clipped** — it renders in a portal anchored to the split-button (flips above / clamps to the viewport, repositions on scroll), so the tool block's `overflow: hidden` and the chat scroller no longer eat it.

## [3.5.0] - 2026-05-11

### Added — scene-type preview + system-open actions for file tool calls

The chat now surfaces what the agent touches. A `Read` of an image renders an inline thumbnail (the tool block defaults to expanded; click the thumbnail for a full-screen lightbox), and every file-touching tool call (`Read` / `Write` / `Edit` / `NotebookEdit`, plus whatever the active backend normalizes to those — Codex's `fileChange` lands as `Edit`) gets a one-click action row: open with the OS default app, open in a detected code editor (split-button, remembers your choice), reveal in Finder/Explorer.

- **Backend-agnostic by construction.** Backend tool-naming differences live in a new optional `BackendModule.toolFileRef(toolName, input)` pure resolver (a shared `defaultToolFileRef` covers the Claude-shaped `Read`/`Write`/`Edit`/`NotebookEdit` + `file_path` convention, used verbatim by claude-code and codex; kimi-cli layers a generic `path`/`file_path` fallback). A `stampFileRefs` helper, called on every assistant-message broadcast in all three backend bridges, stamps a normalized `fileRef: { path, kind }` onto `tool_use` blocks. The chat UI reads `block.fileRef` only — no tool-name strings, no `if (backend === …)` branching.
- **`GET /api/file?path=<abs>`** — a workspace-contained file server (strict `resolve` + workspace-root prefix check) so the chat's `<img>` can point at any file the agent read.
- **New mode-agnostic chat components** — `FilePreview` (image thumbnail v1; the file-type dispatch leaves a clean seam for markdown/JSON/video/audio/PDF later), `ToolFileActions` (the open/editor/reveal row; shares the editor-picker `localStorage` key with `EditorPickerButton`), `ImageLightbox` (full-screen overlay, Esc/backdrop close, focus-trap), and `src/hooks/useFocusTrap` (lifted from `modes/clipcraft/`).

#### Known limitations / follow-ups

- Inline preview is images only in v1; other types fall through to the existing code-block rendering.
- Grouped tool blocks (`ToolGroupBlock` — several `Read`s collapsed into one row) don't show per-item thumbnails/actions; only standalone tool blocks do.
- `ToolFileActions` and `EditorPickerButton` are separate components that now share the remembered-editor `localStorage` key but not the UI; unifying them is a future cleanup.

## [3.4.0] - 2026-05-11

### Changed — Project lifecycle simplified

The launcher's "Recent Projects" list is now a single source of truth: `~/.pneuma/sessions.json`. No more startup scans, no more silent recovery. The previous design walked `~/pneuma-projects/` on every launcher boot to re-add Projects whose registry rows had vanished, which had two failure modes that drove the user nuts:

1. Projects living outside `~/pneuma-projects/` could never be recovered (the scan only knew about one folder).
2. The scan made it impossible to actually *delete* a Project — every boot resurrected whatever it found on disk.

The new shape:

- **Startup auto-scan removed.** `reconcileSessionsRegistry()` and the `pneuma sessions rebuild` subcommand are gone. The launcher reads `~/.pneuma/sessions.json` as-is.
- **`POST /api/projects` is now Open-or-Create.** Three branches depending on the chosen path:
  - **Fresh path** (no `.pneuma/`): scaffold a new Project as before — Onboard fires unless the caller passed `skipOnboard`.
  - **Existing `.pneuma/project.json`**: load it. The on-disk manifest is the source of truth for identity (`name` / `displayName` / `description` / `createdAt` / `founderSessionId`); the dialog's typed values are ignored. `onboardedAt` is preserved or freshly stamped so `EmptyShell`'s auto-trigger doesn't re-run `project-onboard` on a set-up project. Registry row upserted.
  - **`.pneuma/sessions/` exists but no manifest**: synthesize a minimal manifest from the dialog's `name` / `displayName`, stamp `onboardedAt`, upsert. Recovers Projects whose `project.json` was lost while the sessions/ tree survived.
- **Response carries `migrated: boolean`** so the dialog (or any future caller) can distinguish a fresh create from an "I opened an existing path" outcome.
- **`pneuma project add <path>` CLI.** Same Open-or-Create logic exposed as a one-line CLI for users who want to bulk-recover from a backup, register a Project that lives outside the default folder, or otherwise script their setup. Replaces the implicit auto-scan.

#### Server / CLI

- `server/projects-routes.ts` POST `/api/projects` — branch on `.pneuma/project.json` + `.pneuma/sessions/` presence; preserve existing manifest fields on migrate; idempotent registry upsert.
- `bin/pneuma.ts` — `reconcileSessionsRegistry()` (~160 lines), its startup call, and the `pneuma sessions rebuild` subcommand removed. New `pneuma project add <path>` subcommand added.
- `server/__tests__/projects-routes.test.ts` — old 409-on-existing test replaced with four tests covering the three Open-or-Create branches plus `onboardedAt` preservation.

#### Migration notes

- Existing `~/.pneuma/sessions.json` files keep working unchanged. The schema is the same.
- Anyone who relied on `pneuma sessions rebuild` to rehydrate their registry: run `pneuma project add <path>` for each Project root instead, or just click *Create Project* on each path in the launcher.
- Anyone who relied on the implicit scan finding their Projects under `~/pneuma-projects/`: same — use either entry point above.

### Fixed — CI test step could hang for hours

- **`server/__tests__/projects-routes.test.ts` leaked chokidar watchers.** `POST /api/projects` (and archive / restore / delete) call `primeProjectCache` / `revalidateProjectCache`, which start persistent watchers; the test's `afterEach` removed the tmp dir but never tore the watchers down, so `bun test` couldn't drain its event loop and the CI "Run tests" step would stall for hours instead of finishing in minutes. Added `await shutdownProjectCache()` to the `afterEach`, mirroring `projects-cache.test.ts`.
- **CI hardening.** `release.yml` gains `timeout-minutes: 25` on the test/build job (and `45` on the desktop matrix) so a wedged step fails fast instead of burning a runner; `bun test --timeout 60000` caps any single test; bun pinned `1.3.10 → 1.3.11` to match local dev.

## [3.3.4] - 2026-05-11

### Fixed — ClipCraft Setup tab dialog a11y + markdown rendering

Follow-ups to the post-merge code review on ClipCraft 0.9.0 setup tab:

- **Focus-trap + focus-restore on both lightboxes.** `AssetLightbox` and the new `CardLightbox` opened modal dialogs but never trapped Tab focus inside them, so keyboard users could Tab into the underlying chat / timeline behind the backdrop. Extracted a shared `useFocusTrap` hook (`modes/clipcraft/viewer/hooks/useFocusTrap.ts`) that (a) moves focus to the first focusable inside the dialog on open, (b) cycles Tab / Shift+Tab between the first and last focusable so focus stays inside, and (c) restores focus to the previously-active element on close. Wired into both lightboxes so they stay in parity. Inner modal container also gains `role="dialog"` + `aria-modal` + `aria-label` so assistive tech announces the dialog correctly.
- **Dropped `rehypeRaw` from the setup-tab markdown renderers.** `BibleSection` and `CardLightbox` rendered agent-authored markdown via `react-markdown` + `rehype-raw`, which (1) opens an XSS sink the moment any external template or snapshot is ever imported into a project, and (2) actively breaks the angle-bracket placeholder syntax the bible / character-card templates use (`TITLE: <project name>`, `FLOW INTENTION: <one-sentence emotional metaphor>`, etc.) by trying to parse those as HTML tags. With `rehype-raw` removed, react-markdown's default escapes those placeholders to literal text so the template reads correctly, and there's no surface for raw HTML to land. `doc` and `mode-maker` modes keep `rehype-raw` — different threat model (the user authors that content directly).

## [3.3.3] - 2026-05-10

### Fixed — review-driven hardening across the chat bridge, ClipCraft preview track, and storyboard tooling

Follow-ups to the recent ClipCraft 0.8.0 / 0.9.0 + AskUserQuestion bridge work, addressing the high-confidence findings from the post-merge code review:

- **`<pneuma:*>` marker dedup regex was too greedy.** The pattern `/^<pneuma:[a-z-]+\b[^>]*>[\s\S]*<\/pneuma:[a-z-]+>$/i` had no backreference between open and close tag names and used a greedy body, so a user message of the shape `<pneuma:env … />\nplease continue\n<pneuma:askq-answer>…</pneuma:askq-answer>` was mis-classified as a single non-meaningful marker — letting the resume-dedup walk-back overwrite legitimate distinct assistant turns. Fix: extracted a single `isPneumaMarkerOnly` helper to `core/utils/pneuma-markers.ts` (with bun:test coverage) backreferencing the tag name and forbidding any nested `</pneuma:` in the body, so two adjacent markers never collapse into one. Wired into all three dedup sites: `server/ws-bridge.ts` (messageHistory), `src/store/chat-slice.ts` (appendMessage), and `src/ws.ts` (history-replay loader). Single source of truth — no more drift across the server / browser bundles.
- **`isInternalDiagnosticError` swallowed user-stop signals.** `"Request was aborted"` is the legitimate signal Claude Code emits when the user hits Stop or a network blip ends a turn early; users need to see it. Removed from the filter; the `[ede_diagnostic]` and `ensureToolResultPairing` self-repair messages remain filtered.
- **`AskUserQuestion` follow-up `tool_use_id` now escaped.** `buildAskUserQuestionFollowupMessage` interpolated the upstream-supplied `tool_use_id` into a `<pneuma:askq-answer tool_use_id="…">` attribute without escaping. Cheap insurance: now escapes `&`, `<`, and `"` before string-interpolation so an unusual id from a future CLI can't corrupt the wrapper.
- **`computePreviewSegments` defensive sort.** The helper assumed ascending-time order — true for upstream-sorted programmatic writes, but a hand-crafted `project.json` could feed unsorted previews and silently drop segments via `naturalEnd <= naturalStart`. Sorts internally now (O(N log N) for tiny N) and caps the trailing segment at composition `duration` so a preview past the end doesn't blow past the timeline. Two new test cases lock the contract — unsorted input round-trips, and trailing duration cap.
- **`Export draft` now disabled when there's nothing to draft.** Already disabled `Export video` when no clips existed (avoiding a 4-second black mp4); same trap exists for `Export draft` if neither clips nor preview frames are present. Disabled with an explanatory tooltip.
- **`storyboard.mjs` ffmpeg argv hardening.** `spawnSync` is argv-based (no shell injection), but a `--name "-foo"` would produce an output filename starting with `-` that ffmpeg would parse as a flag. Now passes the output path after `--` so it's always treated as a positional.
- **Setup-listing route safety polish.** `stdout.json` reads now cap at 1 MB (previously unbounded — a pathologically large file would block the event loop on a sync read). `findCardImage` now matches extensions case-insensitively, consistent with the inner-directory scan in `detectCardsIn`, so `KIRA.PNG` resolves on case-sensitive filesystems.

## [3.3.2] - 2026-05-10

### Fixed — chat polish around the AskUserQuestion shim

Three follow-up fixes layered on the 3.3.1 AskUserQuestion bridge:

- **Suppress CLI internal diagnostic noise.** Claude Code 2.x raises `[ede_diagnostic] result_type=user … stop_reason=tool_use` and `ensureToolResultPairing: repaired …` warnings on turns where it self-repaired tool_result pairing — typical when the AskUserQuestion follow-up arrives after the auto-deny. The repair already happened, so the diagnostic only confused users. Filtered out at `src/ws.ts` via a new `isInternalDiagnosticError` helper applied to both live `result.errors` and the history-replay path.
- **Dedup resume-induced assistant duplicates.** Claude Code 2.x re-emits the last assistant message with a fresh `message.id` on every `--resume`, and Pneuma also redispatches an `<pneuma:env reason="opened">` envelope every reopen, so the chat used to render the same greeting twice (once from history, once from the live re-emit). Now deduped at three layers — server-side `messageHistory` (`server/ws-bridge.ts`), browser `appendMessage` (`src/store/chat-slice.ts`), and the history-replay loader (`src/ws.ts`). Each walks back over `<pneuma:*>` markers and system events; if the previous *real* assistant turn has the same trimmed text content, the new message overwrites it instead of appending.

## [3.3.1] - 2026-05-10

### Fixed — AskUserQuestion picker round-trip on Claude Code 2.x

Restores the in-chat picker for Claude Code 2.1.x, which stopped sending a `can_use_tool` permission gate for `AskUserQuestion` and instead auto-denies the tool with an `is_error: true` tool_result whose content is the tool's `checkPermissions().message` ("Answer questions?"). Symptom: the picker either showed `Waiting for question...` forever, or — once the synthetic-perm shim landed — the agent saw the auto-deny first and reported "tool errored, please retry by text".

The bridge now (a) fabricates a synthetic `PermissionRequest` when an `AskUserQuestion` `tool_use` arrives so the existing browser picker still renders, and (b) on user submit, sends the answer back as a plain `<pneuma:askq-answer>` user message rather than a `tool_result` (the auto-deny already won the `tool_use_id` race). The agent reads the natural-language follow-up after seeing the auto-deny and continues with the user's selection. UX residual: the auto-deny tool_result is briefly visible in chat — cosmetic, not functional.

- `server/ws-bridge.ts` — synthetic-perm fabrication in `handleAssistantMessage` for `tool_name === "AskUserQuestion"`.
- `server/ws-bridge-browser.ts` — `handlePermissionResponse` detects `synthetic:` request_ids and dispatches `buildAskUserQuestionFollowupMessage`, which writes a `user` message wrapped in `<pneuma:askq-answer tool_use_id="...">…</pneuma:askq-answer>` to the CLI's stdin. The auto-deny is acknowledged inline so the agent ignores it.
- No browser changes — picker UI and `recordAnsweredQuestion` Q&A summary continue to work as in 0.9.0.

## [3.3.0] - 2026-05-09

### ClipCraft 0.8.0 — Storyboard preview track

Progressive-fidelity planning on the timeline before any expensive seedance generation. Backed by the upstream `PreviewFrame` capability in `@pneuma-craft/timeline ≥ 0.4.0` and `@pneuma-craft/video ≥ 0.5.0` (currently consumed via local `bun link`; production-version cutover is a follow-up commit once upstream publishes).

- **Three planning layers on the same track** — sketches (cheap line-art `gpt-image-2` overlay across the whole timeline), then anchors (photoreal first/last frames at gen boundaries), then real video clips. Auto-fallback per upstream's half-open interval rule: clip wins where covered, else the most recent preview frame, else nothing. Preview-frame data stays in `track.previewFrames` even after a clip lands — useful for audit / undo / revisit.
- **Persistence migration** — `project.json` carries a new optional `track.previewFrames: { id, trackId, time, assetId }[]`. Legacy files without the field parse unchanged. Round-trip preserved byte-identically.
- **Timeline preview strip** — new `PreviewFrameStrip` component renders thumbnails in regions not covered by clips. Sketch fidelity (`asset.metadata.fidelity === "sketch"`) gets a dashed border + 70% opacity; anchor / absent gets solid + full opacity. Pending / failed / missing assets render explicit SVG placeholders.
- **`previewFrameId` locator card** — agents can emit `<viewer-locator data='{"previewFrameId":"pf-04"}'>panel 4 — opening sketch</viewer-locator>` to land users on a specific anchor / sketch on the timeline. Click selects the referenced asset, seeks the playhead, and flashes the strip thumbnail. The id is stable across move / rebind so the locator survives re-pacing.
- **`<preview-frames>` viewer-context** — `extractContext` parses `project.json` and emits a `<preview-frames total="N">` summary with per-track counts inside the existing `<viewer-context>`. Agents see the planning layer's scale every turn.
- **Export draft** toolbar button — produces an MP4 with sketches + anchors baked in for review before committing to expensive seedance generation. Uses `useExportVideo({ includePreviewFrames: true })` against the upstream `createExportEngine` flag. Manifest exposes `export-draft` viewerApi command id alongside the existing `export-video`.
- **`generate_image.mjs --style sketch | photo`** — sketch mode appends a fixed line-art prompt suffix and drops `--quality` to `low` (unless explicitly set) for cheap stage-1 storyboard generation. Photo mode (default) preserves the existing behaviour.
- **`references/storyboard-workflow.md`** — agent-facing playbook covering the three-stage progressive-fidelity flow, density / pacing recipes, the Path B single-clip multi-beat long-form gen, move semantics, locator card usage, and known pitfalls. SKILL.md and `mdScene` cite it.

#### Known limitations / deferred follow-ups

- **`@pneuma-craft/react` doesn't expose `playbackEngineOptions`** on `PneumaCraftProvider` / `PneumaCraftStoreOptions` yet, so we can't explicitly set `includePreviewFrames` through the React provider. Functionally fine — upstream `PlaybackEngineOptions.includePreviewFrames` defaults to `true`, and ClipCraft documents the gap at the provider mount site. Push upstream when convenient.
- **Lightweight dive integration deferred.** The dive canvas selects its root asset from the active clip at the playhead, not the global craft selection. Clicking a preview frame strip thumbnail correctly selects the referenced image asset, but dive doesn't see it because there's no clip at that time. Deeper integration (preview-frame fallback or selection-priority root) is a separate design pass.
- **Selection-aware `<preview-frame />` element in `<viewer-context>` deferred** — would require bridging the craft `Selection` enum (`asset / clip / track / time-range / none`) with the protocol-level `ViewerSelectionContext`. Out of scope for this release; the `<preview-frames>` summary still gives the agent useful planning-layer awareness.
- **Production cutover** for `@pneuma-craft/{timeline,video,core,react}` — currently consumed via `bun link` from `~/Codes/pneuma-craft`. Final commit (`bun unlink` + bump `package.json` constraints) lands once upstream publishes `0.4.0` / `0.5.0`.

## [3.1.0] - 2026-05-08

### Added — kimi-cli as a third agent backend

- **Kimi CLI backend** (`--backend kimi-cli`) — Pneuma now drives [Moonshot AI's Kimi Code CLI](https://github.com/MoonshotAI/kimi-cli) alongside Claude Code and Codex. Same launcher backend picker, same project / session lifecycle, same skill installation surface. Spawn shape: `kimi --print --input-format stream-json --output-format stream-json -y --work-dir <cwd> -r <agent-session-id>` over `node:child_process` stdio, with the Pneuma-side session UUID pre-allocated as kimi's own session id (kimi's `kimi -r <id>` resume token) so reconnect / resume round-trips through the existing session.json `agentSessionId` plumbing. Capabilities matrix declares `streaming: true, resume: true, permissions: false, toolProgress: false, modelSwitch: true`.
- **Backend-aware skill installer** — kimi-cli writes its skills under `.kimi/skills/` and its project-level instructions into `AGENTS.md` (kimi explicitly reads `AGENTS.md` per `kimi_cli/soul/agent.py:88-132`; it does NOT read `CLAUDE.md`). Refactored the installer's per-backend file-layout decision into a `BackendInstallHandler` registry (`server/skill-installer-backend.ts`) — adding a new backend means adding a registry entry, not threading new `if (backendType === "...")` branches through `skill-installer.ts`. Codex still installs to `.agents/skills/` + `AGENTS.md`; Claude Code stays at `.claude/skills/` + `CLAUDE.md`.
- **kimi protocol synthesis layer** — kimi's stream-json doesn't emit `system.init` (no model field), `result` (no turn-end signal), or `stream_event:message_start` (no thinking indicator) the way Claude's CLI does, so the chat panel sat silent during multi-second reasoning turns and the input stayed locked behind a "Running" pill that never cleared. The new `KimiBridge` (`server/ws-bridge-kimi.ts`) synthesises all three at the right lifecycle points; the existing chat-panel state machine then renders kimi sessions identically to Claude/Codex sessions (header model badge populated, "thinking" activity lights up at turn start, input unlocks on result envelope).
- **Tool-result metadata extraction** — kimi prepends agent-facing `<system>...</system>` markers to every tool result (per `kimi_cli/agents/default/system.md` — they're meant to be LLM-readable status hints, not human-visible text). The kimi protocol module now lifts those markers out of the body into a new optional `tool_result.metadata` field on `ContentBlock`; the chat panel renders metadata as a small status header above the result body. Claude / Codex don't set the field and their UI is unchanged.
- **`stream_event:message_start` thinking indicator** — every kimi-bound user message (browser, server-injected greeting, queued flush) now fires a synthetic `message_start` so the frontend's existing `activity={phase:"thinking"}` indicator activates immediately. Claude emits this natively; kimi doesn't. Stays on until the synthesised `result` envelope at turn yield.

### Added — `BridgeBackend` lifecycle architecture

- **Per-backend bridge handler interface** (`server/ws-bridge-backend.ts`) — `WsBridge` no longer carries parallel `Map<sessionId, XAdapter>` fields and inline `if (backendType === "...")` branches at every routing site. A single `streamingBackends: Map<sessionId, BridgeBackend>` plus `attach()` / `injectUserMessage()` / `routeBrowserMessage()` / `disconnect()` lifecycle methods replaces them. `KimiBridge` and `CodexBridge` each own their backend's quirks (envelope synthesis, unsupported-message drops, interrupt handling) inside their own files; the bridge's main routing code stays backend-agnostic. Adding a fourth backend is now a new `BridgeBackend` class plus a registry entry — not a sweep through `ws-bridge.ts`.

### Improved — chat block visual consistency

- **Tamed chat block chrome.** `ToolBlock`, `ThinkingBlock`, and `BashResultBlock` had drifted into a maximalist orange-tinted aesthetic — orange borders + orange shadow glows + scanline overlays + `backdrop-blur` on tool calls; orange border + orange glow + orange-gradient hover on reasoning blocks. Per `.impeccable.md`'s "purposeful orange — never decorative" principle, all three drop the orange chrome for a neutral `border-cc-border/60 rounded-lg bg-cc-card/50` style. Tool-result rendering unified into a single `ToolResultBlock` component (Bash → tail-N preview, anything else → head-N preview; same chrome, same toggle position). The `CronTriggerBubble` drops its unsanctioned amber tint for the same neutral surface.
- **Tool-result preview defaults shrunk to 6 lines** across the board (was 20-line tail for Bash, 6-line head for everything else). Multi-shell-call codex turns no longer stretch the chat panel; "Show full (+N lines)" is one click away when the remaining lines actually matter.
- **`tool_result` blocks now ride the `assistant` envelope** (matches Codex's pattern) so the chat panel pairs them with their `tool_use` ancestor by `tool_use_id` and renders the result as a compact `BashResultBlock` / scrollable card — instead of the previous wall-of-text user bubble where a 100-line file read or kimi's `<system>...</system>` status would dominate the chat.

### Fixed

- **Kimi sessions with managed `kimi-code` subscription provider** — when thinking is enabled, kimi emits assistant `content` as a JSON array `[{type:"think",...}, {type:"text",...}]` instead of a plain string. The translator now handles both shapes; `think` parts get translated into Pneuma's canonical `thinking` content block, so kimi reasoning is actually visible in the chat (the OpenRouter provider keeps it hidden, but the managed provider's stream surfaces it). Without the fix, `kimiToPneumaMessages` crashed on `(msg.content ?? "").trim()` and every assistant message silently dropped — the symptom was "kimi session won't connect", chat sat empty.
- **Kimi adapter / launcher polish** — pre-allocated session UUID at launch (kimi only prints its `kimi -r <uuid>` resume hint on process exit, so the previous regex-on-stderr scheme never fired during multi-turn sessions), late-subscriber replay for `onSessionId` so the bridge gets the resume token even if it attaches after the launcher has already seeded it, idempotent adapter cleanup in `launcher.kill()`, and explicit drop (with debug log) for browser-outgoing message types kimi-cli doesn't support — `permission_response`, `set_model`, `end_session`, `update_environment_variables`, `stop_task` — so they don't queue indefinitely in `pendingMessages`.
- **Kimi Stop button** — `interrupt` now sends `SIGINT` to the kimi process (kimi's print-mode signal handler aborts the in-flight step but keeps the process alive for the next user message), and the bridge pushes a `cli_busy: false` snapshot so the input unlocks immediately rather than waiting for whatever wrap-up assistant turn kimi might emit on its way out.

## [3.0.3] - 2026-05-07

### Fixed — TopBar buttons clickable in launcher-reused windows

- **TopBar pill buttons (chip selectors, Chat/Editor/Diffs/Terminal/Processes tabs, share/edit) had their upper edge silently swallowed by macOS's title-bar drag region.** Repro: open a project / recent session from the launcher (which navigates the launcher window via `window.location.href` instead of spawning a new mode window). The launcher window keeps its `titleBarStyle: "hiddenInset"` + `trafficLightPosition: { y: 18 }`; macOS Sequoia extends the OS-managed drag inset down to roughly y≈56 to fit the lowered traffic lights, which sits a few pixels into the TopBar pills (`pt-4` only buys 16px of safe zone, not the ~20px the lowered traffic lights need). Confirmed via `elementFromPoint` — React DOM said the button was on top, but the click event never reached the renderer; the docked DevTools panel showed the same blocked band, ruling out any React/CSS occluder. Fix mirrors the Launcher header's existing pattern: TopBar root is `WebkitAppRegion: "drag"` so the bar still moves the window, and the three pill sub-containers (left chip strip, center tabs, right share/edit + replay-badge variant) are `WebkitAppRegion: "no-drag"` so every button is reachable. No-op in non-hiddenInset windows.

## [3.0.2] - 2026-05-06

### Improved — Kami mode synced to upstream V1.4.1

- **Kami mode synced to tw93/kami V1.4.1 ("Steadier Hand")**, last tracked at V1.2.0. All 14 SVG diagrams re-normalized per upstream's tightened invariants (`font-weight 500`, no italic, every `rgba(...)` fill replaced with solid hex pre-blended onto parchment so colors render identically across viewers). Reference docs (`design.md`, `diagrams.md`, `writing.md`) refreshed to V1.4.1 with our 6-line attribution header preserved. A side benefit of catching up: upstream V1.4.1 absorbed our former Pneuma-only sections verbatim ("Icon style" in diagrams, "Diagrams and infographics" in writing, the "Third-party figures" bullet) — we no longer carry divergent reference content. Kami mode manifest version bumped to `1.1.0`. WeasyPrint runtime, `build.py` / `ensure-fonts.sh` build pipeline, Claude Code plugin marketplace, `llms.txt` / sitemap / JSON-LD assets, and the `~/.config/kami/brand.md` brand profile are intentionally not synced — they don't apply to Pneuma's iframe paper-canvas / browser-print model. NOTICE.md now pins the tracked upstream version and lists what we deliberately skip.

## [3.0.1] - 2026-05-01

### Fixed — three post-3.0 dogfood findings

- **Auto-spawn / handoff-target / mid-turn refresh UI showed "Idle" while the agent was streaming.** A browser joining a session that was already mid-turn hard-coded `sessionStatus="idle"` on `session_init`, and `turnInProgress` only flipped on via the user-send path or the synthetic-user-message broadcast — neither fires for a joining browser. The chat input stayed enabled (race-prone) and the top-right read "Idle" while the agent produced text behind the scenes. `SessionState` (the wire shape) now carries an optional `cli_busy` field, computed at every `session_init` / `session_update` broadcast as `!session.cliIdle`. The browser hydrates `sessionStatus` + `turnInProgress` from it. Live transitions (assistant → running, result → idle) keep working as before; the new code only matters at the moment a browser connects to a session that's already running.
- **Webcraft scaffold timed out on the first turn of a freshly-spawned session.** `VIEWER_ACTION_TIMEOUT_MS` was 15s, which broke a real scenario: a Smart Handoff spawned a fresh webcraft session and the agent's first turn included `scaffold` while the browser was still navigating to the new per-session URL + loading the mode bundle + reconnecting WS. The 15s window often closed before the viewer could even register the action handler, even though the actual work was milliseconds. Bumped to 60s — most viewer actions are sub-second; the timeout is a safety net for hung browsers, not a real upper bound on legitimate work.
- **OnboardPreview's "Discovering your project…" status pill** now uses a sonar-style ping (steady center + two staggered concentric rings) instead of a single orange pulse-dot. Reads as active scanning, matching the verb in the copy. 1.6s cycle paced calmly so it doesn't compete with the carousel's wipe.

## [3.0.0] - 2026-05-01

### 3.0 — Projects Are First-Class

The Project layer that landed in 2.41.0 has its loop closed. Pneuma now greets you on the way into a fresh project, walks you through what it is on the way to the first session, and hands you two concrete next moves on the way out. Bumping to 3.0 marks the moment "open a directory and start co-creating in five minutes" stops being aspirational.

### Added — fresh-project onboarding

- **Hidden `project-onboard` mode** that auto-runs the first time you enter a project that has no sessions and no `onboardedAt` stamp. The agent reads README, package manifest, and visual assets, then writes a Discovery Report — anchors with citations, two open questions, and two concrete first-task recommendations tuned to whatever API keys you actually have configured.
- **One-click Apply + Handoff** — clicking a task card lands the writes (`project.json` with `onboardedAt`, `project-atlas.md`, optional cover) and spawns the target session with the task's brief pre-staged in its CLAUDE.md, all in one round-trip. No HandoffCard interrupt because the user already confirmed by clicking the card.
- **10-frame intro carousel** that fills the discovery wait time (~30–60s) instead of a generic spinner. Soft diagonal mask wipe + warm orange glow band. Each frame is a 16:9 marketing-grade illustration in the existing Ethereal Tech aesthetic — files-as-canvas, twelve-modes-one-shell, project layer, click-to-locate, evolution, replay, etc.
- **Welcome egg** for sparse projects (a stub `test.txt`, an empty README) — the agent draws a small atmospheric image (paper lantern in the dusk, notebook with constellations being sketched, etc.) plus a short tone-matched greeting. Not persisted; lives in the session as a one-time meet-cute moment.
- **Auto-cover** for content-rich-but-logo-less projects — minimal monogram + single orange accent line, matching Pneuma's launcher placeholder aesthetic. Wired through the existing `coverSource` field; apply route persists it like any found cover.
- **Split-button "Create & discover"** on the Create Project dialog. Primary action navigates straight into the new project so the auto-trigger fires; chevron menu offers "Create without discovery" (server stamps `onboardedAt: now` to suppress the auto-trigger).
- **Re-discover affordance** on `ProjectPanel` for already-onboarded projects that want a fresh take.
- **`hidden: true`** field on `ModeManifest`. Internal modes (`evolve`, `project-evolve`, `project-onboard`) are filtered from launcher grids + ProjectPanel mode picker via `/api/registry`. Source of truth is the manifest field; the omission-from-a-curated-list pattern is fragile by comparison.
- **`onboardedAt?: number`** field on `ProjectManifest`. Auto-trigger gate is one boolean: `!project.onboardedAt && sessions.length === 0`.
- **`POST /api/projects/onboard/apply`** route that lands the proposal's writes and (when `chosenTask` is set) mints a target session, stages `inbound-handoff.json`, and spawns the target mode in one round-trip.
- **`/api/projects/:id/file?path=<rel>`** route — generic project-rooted file fetch (manifest gate + path containment) for the cover preview, since per-session `/content/*` resolves to the session dir, not the project root.
- **Cover route accepts `.png/.jpg/.jpeg/.webp/.svg`** — SVG logos stay vector with the right content-type instead of being force-renamed to `.png`.

### Added — internationalization

- **`README.zh.md`** — Chinese mirror of the English README. Both READMEs cross-link from a header language toggle. Voice tuned for casual Chinese tech reading rather than a literal translation.

### Changed — documentation alignment

- **`AGENTS.md`** is now a synced mirror of `CLAUDE.md` (Codex's convention; same project guidance for the same agent role, just read by a different runtime). The abandoned `AGENT.md` stub is deleted.
- **README**: new "First Run — Pneuma Walks You Through It" section between modes table and Getting Started; Projects (3.0) section expanded with Smart Handoff narrative + project-scoped preferences + first-run cross-link; Built-in Modes table gains `remotion` + `gridboard`; CLI Usage block adds the 3.0 flags (`--project / --session-id / --session-name / --viewing`) and the subcommands shipped over recent minor versions (`plugin`, `history`, `sessions rebuild`).
- Six 3.0-era design docs moved from `docs/design/` to `docs/archive/proposals/` now that they're shipped: shadow-git checkpoints, user-preference analysis, project layer, project UX pivot, handoff tool-call protocol, and fresh-project onboarding.

### Compatibility

- 2.x quick sessions (workspace without `project.json`) keep all prior behavior.
- Projects without `onboardedAt` are treated as "fresh" — opening one for the first time after upgrading auto-launches the welcome flow. Use `project-onboard`'s "Apply only" if you want to mark a project as onboarded without picking a task.
- `~/.pneuma/sessions.json` schema stays at the 3.0 shape (auto-upgraded from 2.x array on read).

## [2.41.0] - 2026-04-28

### Added — 3.0 Project Layer + UX pivot

**Project layer** (organizational tier above sessions, opt-in):
- A project is any user directory marked by `<root>/.pneuma/project.json`. Multiple sessions across modes share preferences and coordinate via handoff files. Quick (project-less) sessions remain fully supported.
- Cross-mode handoff protocol: source agent writes `<projectRoot>/.pneuma/handoffs/<id>.md`; Pneuma surfaces a Handoff Card; user confirms; target session launches and consumes (deletes) the file.
- Project-scoped preferences at `<projectRoot>/.pneuma/preferences/` — orthogonal to `~/.pneuma/preferences/`. Both inject into CLAUDE.md (`pneuma:project` and `pneuma:preferences` blocks).
- Shared skill `pneuma-project` auto-installed in project sessions; teaches handoff write/consume protocol.
- New CLI flags `--project <path>`, `--session-id <id>`.
- New env vars `PNEUMA_SESSION_DIR`, `PNEUMA_HOME_ROOT`, `PNEUMA_PROJECT_ROOT`, `PNEUMA_SESSION_ID`.
- Project-scope evolve: scans all session histories under the project, writes to `<projectRoot>/.pneuma/preferences/`.

**UX pivot** (Project as in-shell component, not a separate route):
- `EmptyShell` render path for `?project=<root>` URLs — TopBar without tabs/share/edit, panel auto-opens.
- `ProjectChip` + `ProjectPanel` mounted in TopBar; replaces the prior `ProjectPage` detour.
- Three-chip identity strip `[Pneuma] | [Project ▾] | [Mode ▾] | [Session ▾]` with thin vertical dividers.
- Soft archive: registry field + `/archive` and `/restore` endpoints; panel inline confirm; launcher Archived bucket; Restore action on archived `ProjectCard`.
- Quick-resume hot zone on launcher cards — clicking the SessionMeta line skips empty-shell and lands directly in the latest session.
- Mode switcher dropdown in project session header emits `<pneuma:request-handoff>` chat tag.

### Changed
- `~/.pneuma/sessions.json` schema upgraded to `{ projects: [...], sessions: [...] }`. Legacy array format auto-upgraded on read.
- `installSkill` accepts an `InstallSkillOptions` object (was 7 positional params); 43 caller sites migrated.
- All state file paths (session.json, history.json, shadow.git, checkpoints.jsonl, evolution/, deploy.json, etc.) parameterized by `stateDir`. For project sessions: `<project>/.pneuma/sessions/{id}/`. Quick sessions unchanged.
- `scanProjectSessions` surfaces `backendType`, `displayName`, `lastAccessed` so the panel renders real session names + relative time, and non-default-backend project sessions resume correctly.
- Plugin skill installer threads `sessionDir` so project sessions get plugin skills under `<sessionDir>/.claude/skills/` (was wrongly landing in `<workspace>/.claude/`).
- Project session identity: `<projectRoot>/.pneuma/sessions/<id>/session.json` stores `startup.sessionId` as the canonical id; backend's protocol id stored separately in `agentSessionId`. Reopening / handoff routing both use the project session id.
- Quick session resume preserves the registry's existing `sessionName` when launched without `--session-name` (no-arg resume no longer drops user renames).
- Internal: extracted `parseHandoffMarkdown` helper in `server/handoff-parser.ts`, replacing three near-identical YAML readers; extracted `ProjectCover.tsx` (cover image + session meta) for reuse between launcher card and panel.

### Compatibility
- Quick sessions (workspace without `project.json`) keep all 2.x behavior.
- Old `sessions.json` arrays read transparently; first write upgrades the shape.
- Old workspaces are not auto-migrated. Users opt in via launcher's "Create Project" with optional "Initialize from existing session" copy.

### Known limitations
- Handoff confirm cannot kill its own session (source survives until tab closes).
- Session display names fall back to truncated 8-char hex when `session.json` doesn't carry a `displayName` field; the panel and route are wired, write path is incremental work.

## [2.40.0] - 2026-04-28

### Changed
- **Claude Code backend re-architected onto stdio stream-json** — replaces the `--sdk-url ws://localhost` WebSocket bridge that Anthropic locked behind a host whitelist in CC 2.1.118. The launcher now spawns `claude --print --output-format stream-json --input-format stream-json --include-partial-messages --include-hook-events --verbose --permission-mode bypassPermissions [--resume <id>]` and pipes stdin/stdout directly into the bridge. The user's `~/.claude/.credentials.json` flows through unchanged, so Pro/Max subscription auth keeps working — the headless CLI is Anthropic's officially-supported entry point for scripted automation, unaffected by the OpenClaw third-party-OAuth ban. Same shape Crystal, Conductor, and opcode all converged on.
- **`Session.cliSocket` retyped to a duck-typed `CLITransport`** with just `send(line)` and `close()`. The legacy WebSocket path wraps a real `ServerWebSocket` in this interface; the new stdio path wraps the launcher's stdin pipe. The bridge gained `attachCLITransport`, `detachCLITransport`, and `feedCLIMessage` so both transports share the existing `routeCLIMessage` pipeline unchanged.
- **Default backend reverts to `claude-code`** — the v2.39.0 codex-default flip was the right move while we thought `--sdk-url` was permanently broken; the stdio transport works on every public CC version, so the original happy path is restored.

### Removed
- **Claude Code version-compatibility gate** — `backends/claude-code/version.ts` and its test are deleted. The probe was correct for `--sdk-url`'s host whitelist but is moot under the stdio transport, which works on every public CC version. Backend availability is now back to a plain "binary on PATH" check.

### Fixed
- **Pneuma's claude-code backend works again on Claude Code 2.1.118 and later** — the CC versions where `--sdk-url ws://localhost` is rejected with `"host \"localhost\" is not an approved Anthropic endpoint"`. Verified end-to-end on 2.1.121 with a Pro/Max account: `apiKeySource: "none"` in the system/init confirms subscription billing flows through, streaming text deltas / tool_use / hook events / cumulative usage / `--resume` all work.

## [2.39.0] - 2026-04-28

### Added
- **Claude Code backend now version-checks before reporting available** — Anthropic removed the hidden `--sdk-url` transport in CC 2.1.118 (PR #28334), which is the WebSocket bridge the `claude-code` backend relies on. `detectBackendAvailability()` probes `claude --version`, compares against the break point, and disables the option in the launcher with a "Claude Code vX.Y.Z removed --sdk-url" explanation when the installed CLI is too new. Probe failure (no version line, exotic install) defaults to allow rather than block.

### Changed
- **Default backend switched from `claude-code` to `codex`** — keeps the happy path working for users on current Claude Code without forcing them through the picker. New CLI launches and the launcher landing both honor the new default. Sessions persisted before the `backendType` field existed still backfill to `claude-code` via a separate constant, so legacy resumes keep targeting the agent they were originally launched with.

## [2.38.0] - 2026-04-27

### Added
- **`clipcraft` rebuilt as a builtin mode on the `@pneuma-craft` engine** — AIGC video production with a domain-modelled `project.json` (Assets, Composition with Tracks/Clips, Provenance DAG, Scenes) projecting an event-sourced craft store; file edits auto-rehydrate the viewer with no reload. Canvas preview + canvas-rendered subtitles (pixel-identical between preview and export). Asset Panel + Asset Manager modal showing the union of `assets/` filesystem and `project.json.assets[]` with transfer-list import / unregister, delete-to-OS-trash, per-type filters with media previews. Timeline collapses to a flat track view and expands to a 3D layered carousel with camera presets (front / side / exploded) and per-clip dive panels. Generation scripts for images (fal.ai nano-banana-2 / shared GPT-Image-2), video (seedance-2.0 with t2v / from-image / reference subcommands; veo3.1 fallback), TTS (gemini-3.1-flash-tts), and BGM (lyria-3-pro), plus a character-sheet recovery tool that defeats seedance's image-side filter. Replaces the prior `clipcraft-legacy` prototype, which is removed along with its server-side ffmpeg export route — export now runs in-browser against the live composition.
- **Pneuma self-intro seed for ClipCraft** — first-launch workspace ships a project that introduces Pneuma itself, so new users have a working timeline to inspect instead of an empty canvas.
- **`/api/assets/fs-listing` and `/api/assets/trash` server routes** — symlink-safe walk of `workspace/assets/**` with media-extension filter, plus OS-trash deletion via the `trash` package.
- **`server/ffmpeg.ts` audio probe utilities** — local waveform peaks and duration extraction for the Asset Panel's audio previews.

### Removed
- **`clipcraft-legacy` prototype mode and its server surface** — 74-file mode plus `server/domain-api.ts`, the legacy `/api/export*` ffmpeg routes, and the corresponding `core/mode-loader.ts` registration. The new mode replaces it end-to-end.

### Changed
- **CLAUDE.md, README, and the launcher mode list now reflect `clipcraft` as a builtin** — the mode table gains a clipcraft row; the CLI `Modes:` section gains a clipcraft line.

## [2.37.1] - 2026-04-27

### Fixed
- **Codex bash output rendered as a bare tile instead of a collapsible "Output" card** — `MessageBubble`'s tool-name lookup was per-message, but the Codex backend emits `tool_use` and `tool_result` in two separate assistant messages (`msg-{id}` and `result-{id}`), so the result fell through to the generic plain-text fallback and lost the BashResultBlock styling (header + Show full / Show tail toggle). `ChatPanel` now builds a single `globalToolUseById` map across the whole conversation and passes it down, so cross-message linkage works for any backend that splits the two events.

## [2.37.0] - 2026-04-27

### Added
- **WebCraft synced to Impeccable.style v3.0.1** — brand vs product register split, color-strategy ladder (restrained → committed → full palette → drenched), absolute-bans list (no side-stripe borders, gradient text, glassmorphism, em dashes), category-reflex check. Two new commands — `Document` (generate `DESIGN.md` in Stitch format) and `Onboard` (first-run flows + empty states + activation moments) — bring the total to 22.
- **Pneuma Console seed** — product-register companion to the existing brand-register pneuma seed. Sessions dashboard + settings form + a shared placeholder page for unfinished sections, all in restrained system-font product UI. Switch content sets in the launcher to compare brand vs product register side by side.
- **Skill update prompts now show changelog highlights** — `ModeManifest.changelog` (semver → bullet list) feeds the launcher prompt, which extracts entries for the version range between installed and current. SessionCard renders them inline; CompactSessionRow exposes a `What's new ▼` toggle. Both link out to the project CHANGELOG on GitHub.
- **Content set resolver gained a `priority` option** — explicit ordering wins over alphabetical for the default-selection candidate, so webcraft keeps pneuma as the default seed even with the new console companion installed.

### Fixed
- **Internal page links inside webcraft seeds no longer 404 in the iframe preview** — the link interceptor now `preventDefault()`s on `href="#"` before bailing (previously the browser navigated to `<base>#` and 404'd against the dev server) and accepts navigation to any `.html` file in the active content set, not just manifest-declared pages. The PageNavigator tab strip stays clean — internal targets like the new shared placeholder reach via sidebar links without showing up as a top-level page.
- **Pneuma seed dropped gradient text + glassmorphism nav** — aligns with v3.0.1's "absolute bans" guidance; the brand register now demonstrates restraint instead of every effect at once.

### Changed
- **WebCraft skill bumped 1.2.0 → 1.3.0** with corresponding `changelog` entries so existing workspaces see what's new in their resume prompt before applying the update.

## [2.36.2] - 2026-04-27

### Fixed
- **Desktop app still hit "Failed to load PPTX library" after 2.36.1** — fixing the `package.json` `files` array only patched the npm-published package; the Electron build has its own allowlist in `desktop/electron-builder.yml` `extraResources` that explicitly enumerates which directories get copied into the app bundle. `vendor/` was never on that list, so the desktop app at `/Applications/Pneuma Skills.app/Contents/Resources/pneuma/` shipped without `dom-to-pptx.bundle.js` even on 2.36.1. Added `vendor/` to extraResources.

## [2.36.1] - 2026-04-27

### Fixed
- **Slide PPTX export failed with "Failed to load PPTX library" on every published install** — the `dom-to-pptx.bundle.js` was added under `vendor/` in v2.17.0 but the `package.json` `files` array was never updated to include it. Every npm-published version since then has shipped without the bundle, so the `/vendor/dom-to-pptx.bundle.js` route 404s and the script-tag `onerror` triggers the alert. Verified by inspecting `~/.bun/install/cache/pneuma-skills/2.34.0@@@1/` — no `vendor/` directory. Local dev was unaffected because the file lives in the repo. Fix: add `"vendor/"` to the `files` array.

## [2.36.0] - 2026-04-27

### Added
- **Kami diagram catalog grows from 3 to 14** — synced with upstream tw93/kami v1.2.0. New templates in `seed/_shared/assets/diagrams/`: `bar-chart`, `candlestick`, `donut-chart`, `layer-stack`, `line-chart`, `state-machine`, `swimlane`, `timeline`, `tree`, `venn`, `waterfall`. The agent picks the right diagram from data context (proportion → donut, time series → line, decomposition → waterfall) without waiting for the user to ask.
- **NVDA equity-report seed** — third demo content set in kami showing the new equity-research doc type. Two A4 pages with header + metric strip + thesis + inline candlestick + financial table on page 1, then revenue stacked-bar + comp table + risk grid + analyst summary on page 2. Inline SVG charts demonstrate the diagram-embed pattern.

### Changed
- **Kami typography moves to single-serif-per-page** — matches upstream v1.2.0. `--sans` aliases `--serif`, body uses `var(--serif)`, Chinese body letter-spacing 0.3pt to compensate for TsangerJinKai02's natural density. Charter (system-bundled) joins the EN fallback chain.
- **Kami reference docs collapsed to one English source of truth** — `references/design.md`, `diagrams.md`, `writing.md` now match upstream verbatim; the `.en.md` siblings are deleted. The agent reads one authoritative spec and translates concepts in CN context as needed.
- **Kami color tokens migrated** — `--olive: #504e49` (was `#5e5d59`), `--stone: #6b6a64` (was `#87867f`); `--border` consolidates the previous `--border-cream`/`--border-warm`. Existing 3 diagrams + both old seed templates updated.

### Removed
- **Inter and Newsreader font files dropped from the kami seed** — saves ~170KB per install. Active stack uses TsangerJinKai02 + system serifs (Charter / Songti / Source Han). Existing user workspaces keep their copy; only new workspaces are affected.

## [2.35.6] - 2026-04-25

### Fixed
- **LaunchDialog header could slide under the Electron title-bar buttons** — desktop uses `titleBarStyle: "hiddenInset"`, so the macOS traffic-light buttons draw over the top ~38px of the content area. When LaunchDialog content hit its max-height, the centered card's top (mode icon + title) could fall into that zone and look visually clipped. The overlay now has `py-12` (48px top/bottom safe zone) and the card caps at `max-h-full`, so it can only fill the padded region — the top is guaranteed to be clear of the traffic-light area. Plain-browser users get the extra breathing room harmlessly.

## [2.35.5] - 2026-04-25

### Fixed
- **Published modes had a parallel Zustand store, breaking cross-boundary state** — the mode-maker Play route's `// Bun.build would duplicate src/store.ts` comment warned about this but the publish path never got the same fix. Every published mode that imported `useStore` (all of them, transitively through the viewer's slice subscriptions) had its own parallel store instance; writes from the mode (content set switching, active file, selection) went to that parallel copy and the host never saw them. Fixed by keeping `pneuma-skills/src/store.(ts|js)` external from the publish bundle, adding a `/vendor/pneuma-store.js` shim that re-exports `window.__PNEUMA_STORE__`, and wiring the host to expose its single `useStore` reference on that global. Modes published before 2.35.5 still have the inlined store — they need a republish to pick up the fix. Bundle size drops ~12% as a side effect of the de-duplication.

## [2.35.4] - 2026-04-25

### Fixed
- **Long mode descriptions clipped the LaunchDialog title** — 2.35.3 capped the dialog height and scrolled the form area, but description still lived inside the pinned header. A description of 5+ lines (guizang-ppt) made the header taller than the available viewport; since the header has `shrink-0` and the outer card `overflow-hidden`, the TOP of the header — mode icon + title — got cropped. Description now lives at the top of the scrollable body; pinned header is icon + title only.

## [2.35.3] - 2026-04-25

### Fixed
- **LaunchDialog overflowed the viewport on tall mode init panes** — modes with a long description plus multiple init params (guizang-ppt has 4 params + 2 API-key fields) in the compact dialog layout stretched the whole dialog past the window, putting Cancel / Launch offscreen. The outer card now caps at `calc(100vh - 4rem)` and the compact body became a flex column with a scrollable middle region, matching how the wide (showcase) layout already worked. No change for modes that do have showcase content.

## [2.35.2] - 2026-04-25

### Fixed
- **Pre-2.35.1 published modes still crashed with the `import.meta.env.DEV` error** — 2.35.1's `Bun.build` `define` fix only helps bundles produced going forward; already-published tarballs contain literal `import.meta.env.*` tokens in `.build/*.js` and the host runtime can't polyfill them (import.meta isn't a writable object per-module). `ensureUrlMode` in `core/mode-resolver.ts` now does a one-time regex sweep of the extracted `.build/` tree right after tar extraction, substituting the Vite env tokens with the same static values the new `Bun.build` `define` produces. Pre-existing published modes start working again on next install without the author having to re-bundle.

## [2.35.1] - 2026-04-25

### Fixed
- **Published viewers crashed with `Cannot read properties of undefined (reading 'DEV')`** — many mode viewers branch on `import.meta.env.DEV` to pick between a dev-time API origin and a prod same-origin path. Vite substitutes `import.meta.env.*` in dev, but `Bun.build` at publish time wasn't substituting them, so the bundle shipped with literal `import.meta.env` accesses. At load time `import.meta.env` is `undefined` in the host's runtime and the first `.DEV` access threw before the viewer mounted. `snapshot/mode-build.ts` now passes a `define` map that replaces `import.meta.env.DEV` / `.PROD` / `.MODE` with static values (DEV=false, PROD=true), making the "production" branch (same-origin relative fetches) the one that survives — which is correct for bundles served from the host's `/mode-assets/` route.

## [2.35.0] - 2026-04-24

### Added
- **`forkSource` URL contract for mode-maker** — the launcher's Gallery "Edit" button now carries the source mode identity through `?forkSource=<builtin>` (or `?forkSourcePath=<path>` for local modes) when it navigates to mode-maker. The viewer auto-forks on first mount, so Edit → pick workspace → see the source mode's code now works in one click. Previously Edit on a builtin fell through to an empty seed, and Edit on a local mode pointed mode-maker at the cached install dir (editing it in place).
- **`pneuma-skills/*` bare-specifier contract** — the fork route emits portable `pneuma-skills/core/...` and `pneuma-skills/src/...` imports instead of machine-specific relative paths. The Vite dev resolver and a new Bun.build plugin in `snapshot/mode-build.ts` both understand the form, so forked sources work identically on any disk layout and survive publish with no absolute paths baked in.

### Fixed
- **Published modes couldn't import from react-dom at all** — `/vendor/react-dom.js` shim read `window.__PNEUMA_REACT_DOM__` but nothing was ever setting that global. Every published mode that imported anything from `react-dom` (e.g. any viewer using `@dnd-kit`, which imports `unstable_batchedUpdates`) crashed at module load with a destructure-undefined error surfaced as `SyntaxError: ... does not provide an export named 'unstable_batchedUpdates'`. The shim was broken since it shipped; simple modes that didn't touch react-dom masked it. `src/main.tsx` now exposes the full react-dom namespace + `createRoot`/`hydrateRoot` from `react-dom/client`; the shim re-exports `unstable_batchedUpdates` (with an identity fallback since React 18+ auto-batches) and `version`.
- **Fork → Play rendered empty** — the fork chain had five compounding issues: (1) fork left seed files (`viewer/Preview.tsx`) alongside the new mode's files because `copyDirRecursive` merged instead of replacing; (2) `init.seedFiles` kept pointing at `modes/<sourceMode>/seed/...` paths that only resolved from the source mode's original install location, so Play's tmp workspace stayed empty; (3) the forked workspace had no `package.json`, so `bun install` didn't run and Bun.build at publish time couldn't resolve `@dnd-kit/core`, `@zumer/snapdom`, etc.; (4) the Vite workspace-resolve plugin returned filesystem paths with `.js` extension for `.ts` files, and on the first-time request Vite's URL-to-file fallback didn't remap, serving Vite's SPA HTML instead and crashing the mode loader; (5) published modes' machine-specific `../../Codes/pneuma-skills/...` imports broke as soon as the author moved their workspace. All five fixed together; fork now produces a portable, publish-ready mode package.
- **Fork UX flip-flopped across two confusing clicks** — the old flow required click Import → read amber warning → click the same button again, and most users cancelled after the first click. The warning now renders up front based on the current workspace file count, and a single click with `overwrite: true` finishes the fork.
- **Reasoning block looked broken on Claude Code 2.1.119** — adaptive thinking sends `{type:"thinking", thinking:"", signature:"<encrypted>"}`, but the UI rendered the empty-string fallback ("0 chars / No thinking text captured") as if the reasoning pipeline had failed. The block now shows "Reasoning · hidden by Anthropic (adaptive thinking)" when only the signature is present.
- **Publish returned an opaque "Bundle failed"** — `Bun.build` was throwing on errors instead of setting `success: false`, so the publish route's error-collection branch never ran and the outer catch swallowed every failure into one uninformative message. `throw: false` now lets the actual failing import name propagate to the UI.
- **Play returned a fabricated URL on timeout** — the play route used to resolve with `http://localhost:${PLAY_VITE_PORT}?mode=...` whenever the child failed to become ready in 30s or exited early, so the user opened a dead URL and saw `ERR_CONNECTION_REFUSED` with no signal as to why. The response is now a structured `{ success: false, message: "..." }` including the last 5 lines of the child's stderr.

### Changed
- **Mode-maker's skill gained a "Read the mode's own skill first" note** — when the agent is editing a forked mode, the workspace's own `skill/SKILL.md` holds the domain vocabulary (slide design, kami paper discipline, webcraft Impeccable.style). Mode-maker's own skill teaches how to *build* modes; the target mode's skill teaches what the mode is *for*. The new section tells the agent to consult it before editing, so it doesn't rebuild domain knowledge from external sources on every session.
- **Contract docs reflect the current `sources` requirement** — `core/types/mode-manifest.ts`, `skill/references/manifest-reference.md`, and `skill/references/viewer-guide.md` no longer claim `sources` is optional with a default synthesis (the runtime has rejected manifests without it since 2.29.0), and the `ModeDefinition` shape example in the viewer guide is corrected to the nested `{ manifest, viewer: { ... } }` form rather than a flat object.

## [2.34.0] - 2026-04-24

### Fixed
- **Fresh mode-maker forks crashed on mount** — the seed template's `viewer/Preview.tsx` destructured a `files` prop that had been removed when the Source abstraction landed, so every mode forked from the seed threw `Cannot read properties of undefined (reading '0')` inside its viewer before rendering anything. The seed now subscribes to `sources.files` via the `useSource` hook, matching how the builtin modes read files today.

### Changed
- **Upgraded mode-maker's agent reference docs to the current contracts** — `skill/references/viewer-guide.md` and `skill/references/manifest-reference.md` had drifted several refactors behind and were actively misleading the agent. The viewer guide now covers the full `ViewerPreviewProps` shape (sources, fileChannel, readonly, all the action/navigation props), with worked examples for reading via `useSource`, writing via a `json-file` source, and writing via `fileChannel`. The manifest reference now documents the `sources` field with examples for each built-in provider kind (file-glob, json-file, aggregate-file, memory), the `"select"` init-param type, `deriveParams`, evolution config, and `sharedScripts`. SKILL.md's mode-examples table was refreshed against the current lineup (doc/kami/slide/webcraft/draw/gridboard) and gained a short Source-abstraction primer in the development workflow section. The Play button is surfaced in Testing as the fastest feedback loop.

## [2.33.3] - 2026-04-24

### Fixed
- **Mode-maker "Play" opened a black window in packaged desktop builds** — Play spawns a child pneuma process with `--dev` (Vite dedup is required because `Bun.build` would duplicate the Zustand store), but the packaged app's `extraResources` shipped only the built `dist/`, not the sources Vite needs to serve in dev mode (`src/`, `vite.config.ts`, `public/`, `tsconfig.json`). Vite booted with nothing to serve, never printed its ready signal, the 30s timeout fired, the launcher fell back to a hardcoded URL, and the user saw `ERR_CONNECTION_REFUSED` in the new log viewer. Packaging now ships the missing sources.

## [2.33.2] - 2026-04-24

### Fixed
- **Auto-restore the Continue list for users hit by the pre-2.33.1 Play pollution bug** — users who updated from a version where mode-maker Play was silently pushing real workspaces out of the 50-entry registry cap would open the new launcher to an empty Continue list, with no obvious sign that their project files were still safe under `~/pneuma-projects/`. The launcher now scans that directory on boot and re-registers any `.pneuma/session.json` it finds but that the registry has lost — purely additive, dedupes by the same `${workspace}::${mode}` key `recordSession` uses, preserves existing entries' `sessionName`, and derives `lastAccessed` from the latest mtime across `session.json`/`history.json`/`thumbnail.png` so the list sorts by last-worked-on. Also exposed as `pneuma sessions rebuild` for users who want to trigger it manually.

## [2.33.1] - 2026-04-24

### Fixed
- **Mode-maker Play no longer pollutes the session registry** — every click of Play created a fresh UUID temp workspace under `os.tmpdir()` (e.g. `/var/folders/.../T/pneuma-play-<uuid>`) and wrote a new session record for it. Power users who iterated quickly on a mode could push 50+ legit workspace records out of the 50-entry cap in a single session, making their real sessions vanish from the launcher's Continue list. `recordSession()` now skips workspaces inside `os.tmpdir()` — the Play sandbox was never resumable (it's deleted when the play child exits), so it never belonged in the registry. The cap was also raised from 50 to 200 so users with many projects don't silently lose history.

## [2.33.0] - 2026-04-24

### Added
- **Install remote modes from the launcher UI** — previously the only way to install a mode from a URL or github repo was the CLI (`pneuma mode add <url>`). The launcher Import modal now has a **Session / Mode** tab toggle, and the Mode Gallery's Local section renders a **"+ Add from URL"** button next to its heading (visible even when empty so first-time users have an obvious entry point). Both feed a new `POST /api/modes/install` endpoint that reuses the CLI's `resolveMode()` code path, so the CLI, modal tab, and gallery button all drop bits in `~/.pneuma/modes/<name>/` identically. On success the modal shows the installed display name + description with a one-click Launch.
- **`pneuma://mode/{encodedUrl}` URL schema** — the desktop app now handles mode-install deeplinks alongside the existing `pneuma://open` and `pneuma://import` schemes. The landing page gains a matching `?action=mode&url=<tarball>` branch, so `https://pneuma.deepaste.ai/?action=mode&url=<tarball>` yields a one-click install button for anyone with the desktop app installed. The launcher reads a new `?installModeUrl=...` query parameter and auto-opens the Import modal on the Mode tab with the URL pre-filled.

## [2.32.2] - 2026-04-24

### Added
- **Centralized desktop log collection + in-app viewer** — one sink captures main-process `console.*`, bun launcher stdout/stderr (including every session-child line the launcher forwards), and every renderer's console + error events. Writes JSONL to `<userData>/logs/pneuma-<YYYY-MM-DD>.log` with 7-day retention, keeps a 5000-entry in-memory ring, and exposes it via **View → Show Logs** (`Cmd+Opt+L`), **View → Reveal Log File**, and the tray. The viewer is a plain BrowserWindow with live tail, level filter, substring search, and pause — no extra React bundle.
- **Mode-maker Play debug logging** — `POST /api/mode-maker/play` now logs spawn args, every stdout/stderr line from the play child (stderr was previously discarded entirely), the ready-signal match or timeout fallback, and the child's exit code. Makes the "Play hangs with no UI feedback" failure mode visible for the first time.

### Fixed
- **Mode-maker Play could hang past the 30s timeout** — the play route set `stderr: "pipe"` but never read it, so a child that produced enough stderr to fill the OS pipe buffer would block indefinitely. The route now drains both streams and settles the ready promise on early child exit too, so a crashing child no longer costs a full 30s wait.

## [2.32.1] - 2026-04-24

### Fixed
- **Desktop port collision with terminal `bun run dev`** — the packaged desktop app hardcoded `17996` for its launcher, which fought with a parallel dev Vite server (also 17996) and with any prior packaged instance still shutting down. Packaged builds now ask the OS for a free ephemeral port at launch; the dev desktop keeps `17996` for predictable logs. Downstream callers already read the launcher URL from stdout, so no call sites change.

## [2.32.0] - 2026-04-23

### Added
- **Shared image-generation scripts across modes** — `generate_image.mjs` and `edit_image.mjs` now live once at `modes/_shared/scripts/`. Modes opt in via a new `SkillConfig.sharedScripts: string[]` field; at install time the installer copies the listed scripts into each mode's own `.claude/skills/<mode>/scripts/` alongside the mode's `.env`. Each mode keeps its own SKILL.md guidance inline (model picking, aesthetic rules, workflow) — no cross-skill references for the agent to chase, single source of truth for the script itself. (#79)
- **GPT-Image-2 (OpenAI) via fal.ai as the default model** — ported the full contextual-illustrator capability into the zero-dep `.mjs` stack. New flags: `--model gpt-image-2|gemini-3-pro`, `--quality low|medium|high`, `--image-size` (fal.ai preset name or `WxH`), `--image-urls` + `--mask-url` to switch `generate_image.mjs` into the `openai/gpt-image-2/edit` endpoint for precise URL+mask edits. GPT-Image-2 is especially strong at **legible typography, labels, signage, UI mockups with real copy, wordmark logos, and diagrams with text** — the things mode authors reach for constantly. The existing Gemini 3 Pro flags (`--resolution`, `--safety-tolerance`, `--seed`) still apply when opting back in with `--model gemini-3-pro`; Gemini runs on fal.ai or OpenRouter, GPT-Image-2 is fal.ai only.
- **webcraft image-gen** — new init params for `FAL_KEY` / `OPENROUTER_API_KEY`, sharedScripts opt-in, and a dedicated **Image Generation** section in the webcraft skill. The guidance centers on a webcraft-specific "Image Slop Test" that rejects the generic AI-hero aesthetic (glowing orbs, purple/cyan gradients, flat-vector dashboard heroes, waxy AI people) and a brand-word-anchored prompt discipline that extends webcraft's existing `<font_selection_procedure>` pattern into imagery: name the project's 3 brand words first, translate them into medium/palette/composition, reject the training-data reflex, then write the prompt.
- **kami image-gen** — new init params, sharedScripts opt-in (generate only — kami has no highlighter flow), and a paper-first image section in the kami skill. Includes a kami-flavored slop test (reject saturated HDR, neon, drop-shadow-inside-image, stock handshakes), palette-anchored prompt patterns (parchment ground + single ink-blue accent + editorial composition, with explicit no-fly clauses baked into each prompt), two worked examples (duotone portrait + 19th-century ink schematic), flag guidance in paper terms, and a reminder to re-read `.pneuma/kami-fit.json` after embedding because images change page height and can tip a previously-fitting page into overflow.

### Changed
- **illustrate + slide** now declare `sharedScripts` instead of carrying their own script copies. Their local `skill/scripts/` directories were removed; `SKILL.md` files kept full per-mode aesthetic/workflow guidance and were updated to document `gpt-image-2` as the new default model with the full flag surface. Kami's showcase `generate.sh` and `prompts.md` were repointed at the new shared script path.

## [2.31.1] - 2026-04-23

### Fixed
- **README kami row** — reflected kami's actual feature set after the 2.31.0 polish pass: two demo layouts (pneuma-one-pager + kaku-portfolio), Scroll / Focus / Book views, fit-discipline feedback loop, and the three-artifact export pipeline (PDF / PNG-ZIP / self-contained HTML). The 2.31.0 row had described the initial cut ("three demo layouts, Print-to-PDF") which no longer matched what shipped.

## [2.31.0] - 2026-04-22

### Added
- **`kami` mode** — new builtin for paper-canvas web design. Fixed paper surface (viewport-centered, non-scrolling) replaces the infinite-scroll webcraft assumption — the session picks a paper size at creation and locks it for the entire workspace, mirroring how you'd choose A4 portrait before starting a print layout. Ships with **3 demo content sets** ported from [tw93/kami](https://github.com/tw93/kami) (MIT) — Tesla, Musk profile, Kaku — showcasing three distinct paper-layout idioms (timeline, bento grid, mixed editorial), plus **1 blank starter** for fresh work. **5 paper sizes (A3/A4/A5/Letter/Legal) × 2 orientations (portrait/landscape)** selectable at session creation; the choice is persisted in `.pneuma/config.json` and surfaced to the viewer as CSS custom properties. Includes a condensed `pneuma-kami` skill with paper-canvas design principles, allowed CSS patterns, and layout playbooks.
- **`InitParam.type = "select"`** — core-level addition to the init param contract. Previous types were `"number" | "string"`; now `"select"` joins them with an `options: string[]` field. Launcher renders it as a native `<select>` populated from the options array; the interactive CLI resolver uses `@clack/prompts` `p.select` against the same list; `defaultValue` must be one of the options. Additive change — existing `"number"` / `"string"` param declarations are untouched.
- **Bundled typefaces in `modes/kami/`** — Newsreader, Inter, and JetBrains Mono (all OFL 1.1) ship as self-hosted WOFF2 assets so paper layouts don't depend on Google Fonts CDN. TsangerJinKai02 (仓耳今楷02) is bundled under personal-use license — commercial use requires a license from the foundry. Full attribution in `modes/kami/NOTICE.md`.

### Fixed
- **`bin/pneuma.ts` saveConfig ordering** — init params resolved after session init (paper size, orientation, etc.) weren't making it into `.pneuma/config.json` because the save was happening before derived params were merged. Reordered so every derived param lands in the on-disk config; viewers that read from the config source (including kami's paper-size CSS vars) now see the fully-resolved values on first load.

## [2.30.1] - 2026-04-20

### Fixed
- **Queued chat messages now keep their attachments** — submitting a message while the agent was busy silently dropped images, files, element selection, and annotations; the auto-dequeue also only forwarded text to the backend. The pending queue now carries the full payload and round-trips every field when the turn flushes. Attachment-only messages (previously blocked from queuing) also go through. (#76)
- **IME-safe chat submit + textarea scrollbar** — moved `ChatInput` submission onto native form submit so CJK composition no longer sends mid-IME, and tuned the textarea to hide the scrollbar unless the content exceeds the max height. (#77)

## [2.30.0] - 2026-04-18

### Added
- **webcraft mode bumped to 1.2.0** — synced with Impeccable.style 2.1.7
- **Two new commands**: `shape` (discovery interview that produces a design brief before any code) and `craft` (shape-then-build flow in one pass). New "Plan" category added to the command toolbar
- **New principles in the pneuma-webcraft skill**:
  - `<absolute_bans>` — strict CSS pattern bans for side-stripe borders and gradient text (the two most recognizable AI design tells)
  - `<font_selection_procedure>` — forces a 4-step procedure before naming any font, with an explicit `<reflex_fonts_to_reject>` list (Inter, Fraunces, DM Sans, Plus Jakarta Sans, etc.) that breaks training-data monoculture
  - `<theme_selection>` — derives light vs dark from audience/context instead of defaulting
  - OKLCH-first color guidance (replacing HSL), 4pt spacing scale, formalized 60-30-10 rule
- **Critique sub-references**: `cognitive-load.md`, `heuristics-scoring.md`, `personas.md` — ported from impeccable 2.1.7 as companion refs to `cmd-critique.md`
- **`cmd-layout.md`** — the `layout` command (renames `arrange`, content refreshed to 2.1.7)
- **`cmd-teach.md`** — the `teach` command (renames `teach-impeccable`, aligned with impeccable's new teach flow)

### Changed
- **webcraft command set** went from 20 (with `teach-impeccable`, `normalize`, `arrange`, `onboard`) to 20 (with `teach`, `shape`, `craft`, `layout`). `normalize` folded into `polish` (Design System Discovery); `onboard` folded into `harden` (empty states, onboarding flows). Command IDs changed — see upgrade path below
- **`server/skill-installer.ts`** — installer now purges the target skill directory before copying, preventing stale files from prior skill versions (e.g. `cmd-arrange.md`) from lingering after an upgrade. Applies to both mode skills and skill dependencies

### Upgrade path for existing webcraft workspaces

When a workspace resumes, the launcher detects the webcraft version change (1.1.0 → 1.2.0) and shows an inline "Skill update" prompt.

- **Accept the update**: the installer purges the old `.claude/skills/pneuma-webcraft/` directory and reinstalls fresh — old `cmd-teach-impeccable.md` / `cmd-arrange.md` / `cmd-normalize.md` / `cmd-onboard.md` are removed, new `cmd-shape.md` / `cmd-craft.md` / `cmd-layout.md` / `cmd-teach.md` are added. CLAUDE.md is re-injected with the new Impeccable section
- **Skip**: your workspace keeps the 1.1.0 skill indefinitely; the prompt won't reappear for this version. Toolbar will still show the new 20-command set from the runtime manifest, but clicking `shape` / `craft` / `layout` / `teach` won't find a matching reference file until you update
- **`.impeccable.md` files** from prior `teach-impeccable` runs remain valid — the design-context structure is unchanged

## [2.29.0] - 2026-04-13

### Added
- **`Source<T>` data-channel abstraction** — viewer-contract-layer infrastructure that realizes the "viewer is the whole app UI" vision from `docs/archive/proposals/2026-03-12-pneuma-3.0-design.md`. Every mode viewer now consumes typed, origin-aware, subscription-shaped data channels via `props.sources` instead of a raw `files: ViewerFileContent[]` prop
- **Four built-in source providers** in `core/sources/`:
  - `memory` — ephemeral in-process state
  - `file-glob` — multi-file aggregate read (domain is files)
  - `json-file` — single structured file with parse/serialize + self-echo drop
  - `aggregate-file` — multi-file domain aggregate with user-supplied `load(files) → T` + `save(T, current) → { writes, deletes }` pure functions
- **`BaseSource` abstract class** enforcing four invariants via TDD: single writer (Promise queue serialization), change-read-via-subscription, time-locked write Promises (await returns only after the `origin: "self"` event has been delivered to all subscribers), origin-tagged events. 46 bun:test cases pin the contract
- **Server-side origin tagging** — `pendingSelfWrites` + `pendingSelfDeletes` TTL maps in `server/file-watcher.ts` identify self-origin chokidar echoes at the source. The only place self/external origin is determined; viewers never reverse-engineer it
- **`DELETE /api/files?path=...`** route — symmetric with POST, wired to `pendingSelfDeletes` so unlink events are origin-tagged
- **`BrowserFileChannel`** in `src/runtime/file-channel.ts` — bridges the Zustand store + WebSocket + `/api/files` into the `FileChannel` interface that providers consume via `SourceContext.files`
- **`SourceRegistry`** + **`useSourceInstances`** React hook — builds `{sources, fileChannel}` per active mode with proper lifecycle cleanup on mode switch
- **`useSource<T>`** React hook wrapping `useSyncExternalStore` — returns `{value, write, status}` with `status.lastOrigin` tracking. StrictMode-safe
- **`PluginManifest.sources`** — extension point for third-party source providers; `PluginRegistry.collectSourceProviders()` flattens them
- **Domain types for Pattern C modes** — `modes/slide/domain.ts` defining `Deck`, `modes/webcraft/domain.ts` defining `Site`, `modes/illustrate/domain.ts` defining `Studio`. Each ships with `load`/`save` pure functions that the aggregate-file provider calls. Viewers consume `Source<Deck>` / `Source<Site>` / `Source<Studio>` directly — zero `files.find()` or inline JSON.stringify in viewer code
- **Migration documentation**:
  - `docs/migration/2.29-source-abstraction.md` — decision tree + 4 patterns (A read-only, B headless opt-out, C typed aggregate, D dynamic write target) + common pitfalls + escape hatch for staying on 2.28.x
  - `docs/superpowers/plans/2026-04-13-source-abstraction.md` — 5768-line implementation plan
  - `docs/superpowers/plans/clipcraft-source-migration.md` — focused guide for the ClipCraft mode author
  - `docs/reference/viewer-agent-protocol.md` gained a new "Sources — Viewer 的数据通道" section + design principle 7 "Files 归 agent, Domain 归 viewer" + new `基本立场` three-layer framing (Layer 1 = files for agents, Layer 2 = runtime transport, Layer 3 = `Source<T>` for viewers)
- **`viewer-as-player` framing pass** across README, CLAUDE.md, viewer-agent-protocol.md, pneuma-3.0-design.md, ADR-007

### Changed — ⚠️ Breaking for external mode authors
- **`ViewerPreviewProps.files` is removed.** Every viewer now receives `props.sources: Record<string, Source<unknown>>` + `props.fileChannel: FileChannel` instead. Viewers destructure `sources` and derive their file list via `useSource(sources.files as Source<ViewerFileContent[]>)`. Local variable `files` inside the component works identically to the old prop after one line of setup.
- **`ModeManifest.sources` is required.** Every manifest must declare a `sources` field (possibly `{}` for headless modes like evolve). The synthesis fallback that auto-generated a `sources.files` file-glob from `viewer.watchPatterns` has been removed. Any external mode without a `sources` field will throw on load with a clear error message pointing at the migration guide.
- **Error message for pre-2.29 modes** is extensively self-documenting: it prints which mode is broken, shows the 4-line fix inline, points at `docs/migration/2.29-source-abstraction.md` for the full guide, and tells users how to pin to `pneuma-skills@2.28` as an escape hatch. No guessing required.
- **`FileUpdate` (server-side)** gained required `origin: "self" | "external"` and optional `deleted?: boolean` fields. The WebSocket `content_update` message shape is unchanged at the protocol level but the per-file entries now carry `origin`
- **All 10 in-repo builtin modes migrated** to the new contract. 29-file diff across `modes/doc/`, `modes/diagram/`, `modes/draw/`, `modes/evolve/`, `modes/gridboard/`, `modes/illustrate/`, `modes/mode-maker/`, `modes/remotion/`, `modes/slide/`, `modes/webcraft/`. Deleted echo-detection refs: `lastExternalRef` (doc), `lastSavedContentRef` + `isUpdatingFromFileRef` + load-bearing ref-before-fetch ordering (draw), `lastFileContentRef` + `currentFilePathRef` skip-guard (diagram). Deleted 6 inline `saveFile` helpers + ~8 inline `fetch('/api/files')` call sites.
- **CLAUDE.md builtin modes list** no longer mentions `clipcraft` (it was stale — clipcraft lives in the `feat/clipcraft-by-pneuma-craft` branch, not as a builtin)

### Migration path for external mode authors

If you maintain a mode that's installed via `pneuma mode add github:...` or similar, you have three options:

1. **Migrate (recommended).** Follow `docs/migration/2.29-source-abstraction.md`. 4–15 minutes for most modes. Add a `sources` field to your manifest, destructure `sources` instead of `files` in your viewer, optionally use `fileChannel.write` for dynamic-target saves.
2. **Pin to 2.28.x.** `npm install -g pneuma-skills@2.28` or download the last 2.28.x desktop installer. Your mode keeps working unchanged. 2.28 is the last release with the pre-Source contract.
3. **For ClipCraft-class modes** (typed single-file aggregate with echo-loop concerns): follow `docs/superpowers/plans/clipcraft-source-migration.md` — it covers the three-ref dance → single `json-file` source migration with before/after code.

No intermediate compat layer ships — the new contract is the only contract going forward. The error message at `SourceRegistry.effectiveSources` walks you through the fix the first time it fires.

## [2.28.0] - 2026-04-08

### Added
- **Plugin system** — extensible plugin architecture with hooks, slots, routes, settings, and skills. Plugins choose their injection points; soft error everywhere
- **Builtin deploy plugins** — Vercel and Cloudflare Pages refactored as builtin plugins with dynamic provider loading, `/api/deploy` orchestrator, and `deploy:before/after` hooks
- **Slot system** — declarative form injection into deploy modal via `deploy:pre-publish` slot, plus custom React component dynamic import via `/@fs/`
- **Hook lifecycle** — `deploy:before/after`, `session:start/end`, `export:before/after`, `preferences:build` hooks with waterfall execution
- **MemorySource protocol** — standard search/read/write contract for external knowledge stores
- **Obsidian Memory plugin** — builtin plugin (disabled by default) connecting to Obsidian vaults via Local REST API. Provides independent skill for agent-driven search + preference memory source registration. User-customizable skill description and guidance
- **Plugin CLI** — `pneuma plugin add <path|github|url>`, `pneuma plugin list`, `pneuma plugin remove <name>` with manifest-based name resolution
- **Launcher plugin management** — Settings panel with enable/disable toggles, auto-rendered forms from plugin settings schema, CLI connection status for deploy plugins
- **Plugin skill injection** — plugins can ship independent skills installed to `.claude/skills/` with template params from user settings

### Improved
- **Deploy dropdown** — dynamically loaded from plugin registry; disabled plugins hidden; provider-scoped pre-publish forms
- **Vercel CLI debug logs** — demoted from stderr to stdout to avoid `[launcher:err]` noise

## [2.27.2] - 2026-04-07

### Fixed
- **Slide first-page black screen** — force a visibility transition on the first slide's iframe to trigger Chromium paint inside the transform:scale() container
- **Webcraft iframe scrollbar** — inject thin semi-transparent scrollbar styles into iframe srcdoc to match the app's dark theme

## [2.27.1] - 2026-04-07

### Fixed
- **Vercel deploy in Electron** — add missing HOME environment variable to Vercel CLI deploy spawn, fixing auth/config lookup failures in packaged Electron app (checkVercelCli was fixed in 2.26.1 but deployViaCli was missed)

## [2.27.0] - 2026-04-06

### Added
- **Diagram mode** — new builtin mode for creating draw.io diagrams via natural language. Powered by draw.io's `viewer-static.min.js` (Apache 2.0) with rough.js for sketch/hand-drawn style support
- **Diagram viewer** — offscreen mxGraph renderer with tight SVG extraction, center-based CSS transform pan/zoom, multi-page tab switching, hover highlights, and element selection for contextual editing
- **Diagram streaming** — real-time incremental XML merge renders shapes and connections as the agent generates them, with edge resolution for out-of-order cell creation
- **Diagram skill** — agent skill with draw.io XML/style references, color palette, shape library guide, and layout best practices

## [2.26.2] - 2026-04-02

### Improved
- **File watcher ignore list consolidation** — expanded `DEFAULT_IGNORE` in `file-watcher.ts` to cover agent config files (`CLAUDE.md`, `AGENTS.md`), environment/secrets (`.env*`), log files, framework build directories (`.next`, `.nuxt`, `.svelte-kit`, `.output`, `.parcel-cache`, `.turbo`), test coverage output, and TypeScript build info. Removed redundant per-mode `ignorePatterns` that duplicated defaults — modes now only declare mode-specific exclusions
- **File watcher error handling** — added `watcher.on("error")` handler to gracefully log permission errors (`EACCES`/`EPERM`) during directory traversal instead of emitting unhandled warnings

## [2.26.1] - 2026-04-01

### Fixed
- **Electron CLI deploy environment** — ensure HOME is set when spawning Vercel/Wrangler CLI in packaged Electron app, where launchd provides a minimal process environment
- **CLAUDE.md injection cleanup** — removed accidentally committed skill prompt, viewer API, and endpoint tables that were injected by running Pneuma in its own project directory

### Improved
- **Single-page webcraft deploy** — skip the aggregation index page when deploying a single-page webcraft site; deploy the content directly as `index.html`
- **CLAUDE.md optimization** — slimmed from 614 to 300 lines; replaced exhaustive API tables with source pointers, condensed flowcharts, consolidated related gotchas

## [2.26.0] - 2026-04-01

### Added
- **Claude Code protocol sync** — new message types for streamlined text, streamlined tool use summaries, prompt suggestions, and permission cancel requests. Enriched permission request fields (title, display name, blocked path, decision reason). System init now carries prompt suggestion and agent progress summary capabilities
- **Preference skill CC memory insights** — file size discipline (~2KB), auto-detection of critical constraints from absolute user language, reverse verification when corrections conflict with recorded preferences, optimistic concurrency for multi-session safety, and evolution mode integration for background "dreaming" style preference refresh

## [2.25.0] - 2026-03-31

### Added
- **User Preference Analysis** — all modes now ship with a `pneuma-preferences` global skill that gives agents persistent memory of user aesthetics, collaboration style, and per-mode habits. Preferences are stored in `~/.pneuma/preferences/` as agent-managed Markdown, with critical constraints auto-injected at session startup. Includes three-layer preference model, living-document philosophy, and incremental refresh via changelog tracking
- **Preference file scaffolding** — first launch auto-creates `profile.md` and `mode-{name}.md` with empty `pneuma-critical` and `changelog` markers, so agents naturally fill in the structure

### Fixed
- **Webcraft viewport switch white screen** — switching between Full and Device viewport presets unmounted the iframe but the srcdoc effect didn't re-fire because its dependency list missed the viewport state change
- **Webcraft export blank content** — scroll-reveal elements (IntersectionObserver-triggered fade-ins) stayed invisible in export iframes because there's no scrolling to trigger them. Export now forces animations to their end state and adds common reveal classes
- **Webcraft export excessive whitespace** — pages with `min-height: 100vh` hero sections caused oversized iframes in export. Export now scans iframe stylesheets and overrides vh-based height rules to auto
- **Deploy CLI resolution** — Vercel/Wrangler CLI detection and slide image inlining fixes

## [2.24.3] - 2026-03-31

### Fixed
- **Desktop CLI detection** — Vercel and Wrangler CLIs were not detected in the Electron desktop app because `checkVercelCli()` / `checkWranglerCli()` used bare `which` with the limited GUI process PATH. Now uses `resolveBinary()` and enriched PATH from `path-resolver.ts`, which captures the user's shell PATH and probes common install directories

## [2.24.2] - 2026-03-30

### Fixed
- **Slide export text reflow** — snapdom's foreignObject produced slightly wider text when capturing visible iframes, causing unexpected line breaks in slides with tight text (CJK + Latin mixed with letter-spacing). Fixed by hiding the capture iframe before snapdom runs, forcing CSS computed values instead of live layout metrics
- **Slide thumbnail overflow crop** — decorative elements with negative offsets (e.g. glow effects at `right: -200px`) caused snapdom to capture beyond the slide bounds. Captured images are now cropped to the expected slide dimensions
- **Export page font timing** — added `document.fonts.ready` wait before snapdom capture in both thumbnail and export paths to prevent text reflow from incomplete font rendering
- **Export image oversize** — removed redundant `scale:2` from export snapdom capture; on Retina displays this produced 4x images (5120×2880) instead of the expected 2x (2560×1440)

### Improved
- **snapdom upgrade** — `@zumer/snapdom` 2.0.2 → 2.7.0 (plugin system, font stylesheet domains, Safari warmup, debug mode)
- **Export page default mode** — export page now defaults to HTML mode instead of auto-converting to Image on load, avoiding stale captures from early rendering state

## [2.24.0] - 2026-03-30

### Added
- **Slide Inspiration Pool** — opt-in style preset browser in the slide viewer toolbar. 8 curated styles (Bold Signal, Electric Studio, Creative Voltage, Dark Botanical, Notebook Tabs, Neon Cyber, Swiss Modern, Paper & Ink) with live iframe preview. Presets serve as design starting points — the agent adapts them to the user's content

### Fixed
- **Notification queue flush** — viewer notifications (e.g. preset selection) were stuck unsent on fresh sessions. Root cause: `cli_connected` didn't restore `sessionStatus` to `"idle"` after `cli_disconnected` set it to `null`

## [2.23.3] - 2026-03-30

### Improved
- **Slide export isolation** — replaced shadow DOM with iframe-based rendering for export page slides. Each slide renders in its own `<iframe srcdoc>`, providing complete CSS/JS isolation and better snapdom compatibility for image capture
- **Image mode caching** — captured PNG is cached in `<img>` elements; switching between HTML/Image modes no longer re-captures
- **Print flow** — dedicated `printSlides()` with `createMaterializedSlides()` materializes iframe content for printing; `beforeprint`/`afterprint` event handling for automatic cleanup
- **PPTX export** — refactored to async/await with proper materialization from iframe content

## [2.23.2] - 2026-03-29

### Fixed
- **Slide export CSS isolation (player)** — player page slides render inside shadow DOM boundaries, preventing inline `<style>` blocks from polluting the player chrome
- **Image mode pseudo-elements** — `::before`/`::after` elements (e.g. decorative bars) were lost during snapdom capture inside shadow DOM. Fixed by flattening shadow content into a hidden iframe before capture
- **Body attribute preservation** — `<body style>` and `<body class>` attributes from slide HTML are now propagated into shadow DOM `:host` styles and host element classes

### Improved
- **Player slide switching** — uses `visibility`/`z-index` instead of `display:none/block` for smoother transitions
- **CSS selector rewriting** — `adaptCssForShadow` regex hardened with negative lookahead to avoid matching identifiers like `body-text`

## [2.23.1] - 2026-03-28

### Added
- **Import local archives** — launcher import dialog now supports selecting local `.tar.gz` files alongside share URLs. New `POST /api/import/upload` endpoint for multipart file upload

## [2.23.0] - 2026-03-28

### Added
- **Slide presentation player** — new `/export/slides/player` route generates a self-contained interactive player for deployed slides. Single-slide view with auto-fit scaling, outline panel (left/hidden), keyboard navigation (arrows/Home/End), zoom controls (50-200% + Fit), and auto-hiding bottom bar for immersive viewing
- **Theme-adaptive player chrome** — player auto-detects light/dark mode from `theme.css` (`--color-bg` luminance) and adapts all UI colors. Accent color from `--color-primary`. Each deck gets its own visual style
- **Preview in deploy dropdown** — slides export page deploy menu includes Preview button to open player in new tab before publishing
- **Deploy dropdown preview support** — `getDeployToolbarHTML()` accepts optional `previewUrl` for mode-specific preview pages

### Improved
- **Deploy dropdown** — auto-fit width, linked project name shown inline

## [2.22.1] - 2026-03-27

### Improved
- **Deploy dropdown** — show linked project name inline (right-aligned, truncated), auto-fit width (min 200px, max 360px)

## [2.22.0] - 2026-03-27

### Added
- **Vercel deployment** — deploy projects to Vercel directly from export pages. CLI (`vercel deploy`) prioritized, API token as fallback. Config in Launcher settings, deploy binding per contentSet in `.pneuma/deploy.json`
- **Cloudflare Pages deployment** — deploy to CF Pages via Wrangler CLI or Direct Upload API. Multipart form with SHA-256 manifest for file deduplication. Compatible with wrangler < 4.78 (auto-creates project)
- **Shared deploy UI** — `server/routes/deploy-ui.ts` provides reusable CSS, toolbar button (cloud icon + provider dropdown), modal (form/progress log/result/error), and deploy script. Modes only implement `collectDeployFiles()`
- **Deploy on all export pages** — webcraft (multi-page site with aggregation index), slides (single inline HTML), and remotion (standalone player HTML) all support both Vercel and Cloudflare Pages
- **Deploy log** — real-time progress output during deployment (collecting files, uploading, result)
- **Deploy binding per contentSet** — each contentSet deploys to its own project independently, stored as `vercel[contentSet]` and `cfPages[contentSet]` in `.pneuma/deploy.json`
- **Launcher settings** — Vercel (token + team) and Cloudflare Pages (API token + account ID) configuration sections

## [2.21.0] - 2026-03-26

### Added
- **Native bridge** — generic Electron API bridge at `/api/native/:module/:method`. Dynamic module-level proxy auto-discovers methods from Electron modules (clipboard, shell, app, screen, nativeTheme) with override map for special cases (NativeImage serialization, os/process, BrowserWindow, Notification). Web environments gracefully return `{ available: false }`
- **Native bridge agent awareness** — skill-installer auto-injects native API docs into CLAUDE.md with discovery endpoint. Agent calls `GET /api/native` to list capabilities, then invokes methods via REST
- **Clipboard image support** — `clipboard.readImage` returns base64 PNG, `clipboard.writeImage` accepts base64 PNG

## [2.20.0] - 2026-03-26

### Added
- **Editing state** — protocol-level `editing: boolean` toggle for creating vs consuming. When `editing: false`, Agent stops, Viewer hides editing UI (drag/resize/grid/gallery), content interactions preserved. Modes opt in via `editing: { supported: true }` in manifest
- **Editing toggle in TopBar** — eye/pencil icon + "View"/"Edit" label, left of share button. Only appears for modes that support editing state
- **App settings popover** — gear icon in TopBar opens settings for window size and resizable toggle, persisted per-workspace in `.pneuma/app-settings.json`
- **Viewing layout** — `layout: "app"` modes with `editing: false` render full-screen viewer with hover-reveal Edit button (zero visual footprint until mouse approaches top edge)
- **`--viewing` CLI flag** — cold-start in viewing mode (skips skill install + agent spawn)
- **`POST /api/session/editing`** — toggle editing state with agent lifecycle management (launch on true, kill on false)
- **`GET/POST /api/app-settings`** — per-workspace app window configuration
- **Launcher "My Apps" section** — filters `editing: false` sessions, auto-starts them on launcher boot
- **Electron window IPC** — `pneuma:set-editing` switches between maximized (editing) and fixed-size centered (viewing)
- **GridBoard app mode** — `layout: "app"` + `editing: { supported: true }` in manifest; viewing mode fills board to container, no scrollbars

### Improved
- **Viewer-Agent protocol docs** — new "Editing state" section documenting three-party behavior, data flow, and opt-in mechanism

## [2.19.1] - 2026-03-26

### Improved
- **GridBoard seed redesign** — new onboarding layout: intro card (8x3 with shimmer title, contextual illustration, 4-tier responsive) + small weather tile that triggers agent redesign on resize, teaching the core interaction
- **Design philosophy in SKILL.md** — "Small tiles show data, large tiles show craft" resize philosophy; visual toolkit guidance (inline SVG, data-driven color, typography contrast); anti-slop rules
- **Design references** — `references/tile-visual-design.md` and `references/resize-adaptation.md` following webcraft's skill organization pattern
- **Weather auto-detect** — weather tile defaults to IP-based geolocation instead of hardcoded Tokyo

### Fixed
- **Error boundary reset** — tile error boundary now resets on recompilation so fixed code renders immediately instead of staying stuck on the error screen
- **Locked tile error suppression** — compilation and render errors are suppressed while a tile is locked (agent mid-edit), eliminating noisy intermediate-state notifications
- **Locator gallery leak** — `scrollIntoView()` was scrolling ancestor containers, exposing the hidden gallery panel; replaced with scoped scroll calculation
- **Locator open-gallery action** — navigate request handler now processes `action:"open-gallery"` locators correctly

### Added
- **JSX tag limitation docs** — documented that locally-defined components cannot be used as JSX tags in tiles (runtime scope limitation); added to SKILL.md constraints and CLAUDE.md gotchas

## [2.19.0] - 2026-03-26

### Added
- **Workspace proxy** — reverse proxy middleware at `/proxy/<name>/*` solves CORS issues when viewer components fetch external APIs. Mode authors declare routes in `manifest.proxy`; agents/users can add more at runtime via `proxy.json` (hot-reloaded, no restart needed)
- **Proxy header injection** — proxy routes support `headers` config with `{{ENV_VAR}}` template syntax for auth tokens, User-Agent, and other request headers
- **Proxy agent awareness** — skill installer auto-generates proxy docs in CLAUDE.md; gridboard SKILL.md includes decision rules and patterns; mode-maker skill + manifest reference document the proxy field
- **Bilibili Hot tile** — new gridboard seed tile showcasing proxy header injection (Bilibili API requires browser User-Agent)

### Changed
- **Crypto ticker tile** — switched from CoinGecko (unreachable in many regions) to CryptoCompare free API

## [2.18.0] - 2026-03-26

### Added
- **GridBoard mode** — interactive dashboard builder with draggable tile grid on a fixed-size canvas (8×8 default). Tiles are React components defined via `defineTile()` protocol, compiled JIT in the browser with @babel/standalone
- **10 built-in seed tiles** — clock, weather (wttr.in), todo, AI news (HN Algolia), crypto ticker (CoinGecko), pomodoro, countdown, quotes, world clock, habit tracker
- **Shadow DOM tile isolation** — each tile renders in its own Shadow DOM; CSS custom properties penetrate for theming
- **Smart resize** — tiles declare `isOptimizedFor()` size breakpoints; resizing beyond them captures a snapdom screenshot and notifies the agent for visual optimization
- **Tile Gallery** — slide-in panel showing available and disabled tiles with live mini-previews and "Create New Tile" with inline description input
- **Capture viewer actions** — `capture-tile` and `capture-board` actions take snapdom screenshots, save to `.pneuma/captures/`, and return the path to the agent
- **Viewer notification queue** — user messages and viewer notifications share a unified pending queue with store-subscriber auto-flush; ws-bridge queues notifications when CLI is busy

### Improved
- **Gallery create flow** — "Create New Tile" now prompts for a description inline before sending to the agent, eliminating the agent round-trip question
- **Optimistic tile operations** — drag positions, resize sizes, and tile removals update the UI immediately before file save completes

### Fixed
- **Data fetch interval stability** — tile refresh intervals no longer reset on every recompilation; uses stable dependency key derived from active tile set
- **Crypto ticker API** — switched from Binance (blocked in some regions) to CoinGecko free API

## [2.17.0] - 2026-03-25

### Added
- **PPTX export for Slide mode** — "Download PPTX" button in the slide export toolbar; uses `dom-to-pptx` (PptxGenJS) in-browser to convert slides into an editable PowerPoint file, no external server needed
- **SVG preprocessing for PPTX** — inline SVGs are converted to data URI images with CSS variable resolution, `currentColor` expansion, and `getBBox`-based viewBox fitting for accurate positioning
- **PPTX CSS compatibility layer** — export preprocessor resolves CSS custom properties, converts `display: grid` to flexbox, bakes `opacity` into color alpha channels, and strips unsupported `backdrop-filter`

## [2.16.1] - 2026-03-25

### Improved
- **Evolution dual analysis** — evolve agent now detects stale skill instructions to prune (not just add), with confidence ratings (high/medium/low) on each proposed change
- **Evolution fork naming** — fork dialog now requires a custom name and optional description instead of auto-generating opaque directory names
- **Visual verification convention** — CLAUDE.md now instructs using chrome-devtools-mcp to screenshot-verify frontend changes before reporting completion

### Fixed
- **Slide scaffold content set scoping** — scaffold action now accepts a `contentSet` parameter; creating a new deck no longer clears the active seed content set

## [2.16.0] - 2026-03-25

### Added
- **Inspired by attribution** — modes can declare an `inspiredBy` field with name + URL; displayed as a small tag with GitHub/X.com icon in the launcher (gallery, featured header, launch dialog)
- **Remotion attribution** — credits `troyhua/claude-code-remotion` as inspiration

## [2.15.2] - 2026-03-24

### Fixed
- **Import deep link with existing launcher** — `pneuma://import` now works when the launcher window is already open, navigating to the import URL instead of just focusing

## [2.15.1] - 2026-03-24

### Added
- **Remotion showcase** — launcher gallery images for Remotion mode (hero, live preview, frame-perfect animation, export to video)
- **`/showcase` command** — reusable slash command for generating mode showcase materials with contextual illustration

## [2.15.0] - 2026-03-24

### Added
- **`pneuma://import` deep link** — one-click import of shared workspaces via URL scheme; landing page supports `?action=import&url=...` to show "Import in Pneuma" button

### Fixed
- **Result share mode detection** — shared result packages now include `.pneuma-snapshot.json` with mode metadata, fixing incorrect fallback to webcraft on import
- **Import URL encoding** — share URLs in `pneuma://import/` are properly `encodeURIComponent`'d to prevent URL parsing errors

## [2.14.0] - 2026-03-24

### Added
- **Landing page** — standalone static site at `web/` introducing Pneuma Skills with OS-specific download buttons, CLI install snippet, and deep link support; deployed to Cloudflare Pages
- **`pneuma://` URL scheme** — desktop client registers custom protocol handler for deep linking; supports `pneuma://open` and `pneuma://open/{mode}` routes with cold-launch queuing on macOS
- **Deep link landing UX** — landing page accepts `?action=open&mode=webcraft` query params to show an "Open in Pneuma" button alongside download CTA

## [2.13.1] - 2026-03-24

### Fixed
- **Download HTML is pure player** — standalone HTML export now hides all toolbar controls (composition selector, export buttons, format/quality options), showing only the player with playback bar
- **Compiler flash on startup** — skip compilation when files haven't loaded yet, preventing brief "Root.tsx not found" error

### Improved
- **Remotion seed updated** — replaced PneumaSkills demo with PneumaIntro (60s, 9 scenes) featuring editorial typography, illustration reveals, and matter.js physics; 14 curated public assets

## [2.13.0] - 2026-03-24

### Added
- **Remotion export page** — standalone HTML export with embedded player, MP4/WebM video export via `@remotion/web-renderer` (WebCodecs API), format and quality selectors, custom playback controls
- **Remotion viewer export button** — one-click export of the currently selected composition from the preview info bar

### Improved
- **Remotion skill rewrite** — restructured as a content-first workflow guide (Research → Motion Intent → Design Outline) instead of a system prompt, following skill best practices

### Fixed
- **Remotion asset refresh** — preview now auto-refreshes when `public/` images are replaced (content hash includes asset paths + cache-busting on `staticFile()` URLs)
- **Export composition filtering** — export page receives the selected composition from viewer, no redundant selector
- **Autoplay button state** — play/pause button now correctly reflects autoplay-on-load state

## [2.12.2] - 2026-03-24

### Fixed
- **Auto-update asset check** — desktop app now verifies platform-specific update artifact exists before checking for updates, preventing 404 errors during CI build window

## [2.12.1] - 2026-03-24

### Fixed
- **Viewer action abort** — viewer-triggered agent commands now set `turnInProgress`, enabling the Stop button during agent response

## [2.12.0] - 2026-03-24

### Added
- **Remotion mode** — new built-in mode for programmatic video creation with React; JIT compilation via `@remotion/player` + `@babel/standalone` with live preview
- **Custom playback controls** — timeline scrubber, play/pause, speed selector (0.5–2×), fullscreen; keyboard shortcuts (Space, [, ], I, O, L, arrows)
- **Loop range markers** — set in/out points on timeline for section loop playback; locator cards support frame ranges (`{"file":"X","inFrame":0,"outFrame":90}`)
- **Remotion content sets** — multiple Remotion projects detected by `src/Root.tsx`; compositions appear as workspace items in TopBar
- **Resolution init params** — `compositionWidth`/`compositionHeight` choosable at launch (default 1280×720)
- **Impeccable.style design references** — 5 reference files (typography, color, spatial, motion, ux-writing) guide agent toward high-quality video aesthetics
- **37 Remotion API rule files** — official Remotion skill rules for animations, timing, transitions, audio, 3D, charts, and more
- **PneumaSkills seed** — demo composition (45s, 8 scenes) with 4 image assets as starter template

### Fixed
- **Shadow-git init ordering** — move `initShadowGit()` after seed + bun install so initial checkpoint includes seed files (affects all modes' replay)
- **Rev-parse stdout fallback** — read git ref file directly when `Bun.spawn` stdout pipe returns empty (prevents empty checkpoint hashes)
- **Launcher number input** — hide browser-default spinner arrows on number type inputs in init params

## [2.11.0] - 2026-03-22

### Added
- **Session naming** — sessions can be given custom names at creation time (default: `{mode}-{timeTag}`); names are stored in `sessionName` field on `SessionRecord`, independent of mode `displayName`
- **Session rename** — inline rename via pencil icon on hover in both card and compact session views; `PATCH /api/sessions/:id` endpoint; Enter/blur to save, Escape to cancel
- **Session search** — search bar in All Sessions overlay; filters by session name, mode name, and workspace path (case-insensitive)
- **`--session-name` CLI flag** — pass custom session name when launching from CLI or launcher

### Fixed
- **Webcraft viewer state normalization** — fix viewer state not being properly normalized on load

## [2.10.0] - 2026-03-21

### Added
- **Shadow-git checkpoints** — auto-snapshot workspace at each agent turn via isolated `.pneuma/shadow.git` bare repo; serial queue prevents git lock conflicts; graceful degradation if git unavailable
- **History export** — bundle messages + checkpoints into shareable `.tar.gz` packages (`pneuma history export`); mechanical session summary generation (overview, key decisions, recent conversation)
- **History sharing** — upload process packages to R2 (`pneuma history share`); download and import from URL via Launcher import dialog with custom workspace picker
- **Replay player** — time-travel playback with progress bar, checkpoint dots, speed control (1x/2x/4x/8x); auto-navigate to edited files after checkpoint loads
- **Two-phase replay session** — replay is a phase within a normal session; "Continue Work" applies final checkpoint, installs skill, restores API keys from global storage, launches agent (irreversible transition)
- **Viewer readonly mode** — all 5 mode viewers (webcraft/doc/slide/draw/illustrate) suppress editing, selection, and annotation when `readonly` prop is true; navigation (scroll, zoom, page switch) preserved
- **Replay tab restrictions** — all TopBar tabs except Chat disabled during replay; auto-switch to Chat on replay entry
- **Launcher replay button** — sessions with shadow-git data show a replay icon on hover; launches replay in the session's workspace
- **CLI history commands** — `pneuma history export`, `pneuma history share`, `pneuma history open <path-or-url>`
- **CLI replay flags** — `--replay <path>` loads a replay package; `--replay-source <path>` replays from an existing workspace's shadow-git

### Fixed
- **Share dropdown z-index** — ChatPanel status bar no longer overlaps the Share dropdown menu
- **Replay progress bar overflow** — removed `backdrop-blur` (containing block gotcha), clamped progress to 0–100%
- **Replay content set navigation** — auto-navigate runs after checkpoint loads so newly created content sets are matched correctly

## [2.9.3] - 2026-03-20

### Fixed
- **Codex protocol compatibility** — handle 6 breaking changes in codex-cli 0.114+: `thread/status/changed` object format, `turn/completed` restructured payload, `initialize` response, MCP field renames, token usage format, new server request types
- **Codex session resume** — fall back to new thread when `thread/resume` fails (e.g. rollout not found after CLI upgrade), instead of crashing
- **Codex browser connection** — fix `cli_disconnected` being sent on browser connect for Codex sessions (uses stdio, not WebSocket), which prevented the UI from sending messages
- **Codex session routing** — `getActiveSessionId` now recognizes Codex adapter sessions, fixing viewer actions and other features that depend on finding the active session
- **Bun subprocess stdout bug** — Codex launcher switched from `Bun.spawn` to `node:child_process` to work around Bun's `ReadableStream` from `proc.stdout` closing prematurely while the process is still alive

### Improved
- **Codex security** — unknown JSON-RPC request types now default to decline instead of auto-accept; added explicit handlers for `item/permissions/requestApproval`, `item/tool/requestUserInput`, `mcpServer/elicitation/request`
- **Codex model tracking** — handle `model/rerouted` notification to update active model; parse version from new `userAgent` response format

## [2.9.2] - 2026-03-20

### Fixed
- **Electron export kill-on-close** — opening export pages (slide/webcraft) in Electron no longer kills the session process when the export window is closed; `/export/` paths now open in a lightweight window without the kill-on-close handler
- **Slide export CSS broken** — `@import` regex now correctly handles `url()` containing semicolons (e.g. Google Fonts `wght@300;400;500`), which previously truncated the import and invalidated the entire `<style>` block
- **Slide snapdom conversion hang** — added try-catch around each slide capture so an `EncodingError` on one slide no longer freezes the entire conversion loop at "Converting X/Y..."
- **Slide snapdom CDN dependency** — replaced external unpkg CDN reference with local `/vendor/snapdom.js` for reliability in iframe and offline contexts

### Improved
- **Electron export window** — export pages now open maximized for a full-screen experience

### Removed
- **WebCraft Print / Save PDF button** — removed from webcraft export page due to unreliable behavior in multi-page contexts; slide export retains its Print button

## [2.9.0] - 2026-03-19

### Added
- **App layout mode** — new `layout: "app"` option in ModeManifest renders the viewer fullscreen with a floating agent bubble instead of the default split-panel editor layout; existing modes unaffected (default `"editor"`)

### Fixed
- **Security: path traversal & command injection** — patched thumbnail endpoint validation, showcase asset path resolution, and process kill to prevent path traversal (C1-C2) and command injection (C3); added 15 security tests

### Improved
- **Zustand store architecture** — split monolithic 681-line store into 7 protocol-aligned slices (session, chat, workspace, viewer, mode, agent-data, ui) with zero consumer-facing changes
- **Server decomposition** — extracted export routes (1275 lines) into `server/routes/export.ts` and shared utilities into `server/utils.ts`, halving `server/index.ts`
- **Code deduplication** — consolidated `getApiBase()` (10 copies → 1 in `src/utils/api.ts`) and `startViteDev()` (3 copies → 1 in `bin/pneuma-cli-helpers.ts`)
- **Test discovery** — added `bunfig.toml` to exclude `desktop/` from test runner, preventing false failures from vendored modules

## [2.8.1] - 2026-03-18

### Fixed
- **File watcher flooding** — added `node_modules`, `dist`, `.vite`, and `build` to the default ignore list so chokidar doesn't push irrelevant file changes to the browser
- **Thumbnail capture OOM** — snapdom now scales to thumbnail dimensions instead of device pixel ratio, and skips DOM cloning entirely for fullscreen/near-fullscreen viewers

## [2.8.0] - 2026-03-18

### Added
- **3 new Impeccable commands** — `typeset` (typography), `arrange` (layout & spacing), `overdrive` (technically ambitious implementations) — WebCraft now has 20 design commands
- **Action/Command protocol separation** — new `ViewerCommandDescriptor` type for User → Agent commands, distinct from `ViewerActionDescriptor` (Agent → Viewer actions); manifest gains `viewerApi.commands[]` field
- **Viewer-Agent Protocol doc** — `docs/reference/viewer-agent-protocol.md` documenting the 6 communication directions between User, Viewer, and Agent with architectural diagrams

### Improved
- **Impeccable v1.5 sync** — updated 13 existing command references and design principles from upstream; typography reference now distinguishes fixed type scales (app UI) from fluid typography (marketing pages)
- **Viewer decoupled from manifest** — WebCraft viewer reads commands from `props.commands` (runtime-injected) instead of importing manifest directly; sidebar built via `useMemo` from props
- **Richer design anti-patterns** — DON'T guidelines now include explanations (e.g. "modals are lazy", "hero metric layout template"), Context Gathering Protocol added for design work

## [2.7.4] - 2026-03-17

### Fixed
- **Slide thumbnail misalignment** — full-bleed background images (`position: absolute`) caused snapdom to produce shifted thumbnails; now hidden via CSS during capture so foreground content renders correctly
- **Slide export CSS scoping** — theme CSS in exported slides no longer pollutes toolbar/UI styles
- **Large file attachment crash** — prevented oversized file attachments from crashing the CLI WebSocket connection
- **CORS for `/content/*`** — added CORS headers to workspace file serving, enabling cross-origin image inlining for thumbnail capture in dev mode

### Improved
- **Slide layout guidance** — strengthened vertical centering as the default; `.slide` (centered) is now the clear default for light/medium content, with heading-top + body-centered pattern reserved for dense slides only
- **Slide image generation guidance** — rewritten to encourage proactive AI image generation instead of CSS-first default; design outline template now includes image planning tips
- **Slide thumbnail image handling** — external images are pre-fetched and inlined as data URLs before snapdom capture, working around srcdoc iframe cross-origin limitations

## [2.7.3] - 2026-03-17

### Fixed
- **Content set persistence** — reopening a session now correctly restores the last active content set; fixed a race condition where files loaded before the mode viewer, causing `resolveContentSets` to return empty and skipping the saved state restore

## [2.7.2] - 2026-03-17

### Fixed
- **Slide export subdirectory images** — export page and downloaded HTML now correctly resolve image paths for content sets in subdirectories (same root cause as 2.7.1 viewer fix, applied to server-side export with `<base href>` and inline data URI resolution)

## [2.7.1] - 2026-03-16

### Fixed
- **Slide subdirectory image paths** — images in content sets stored in subdirectories (e.g. `sop-report/assets/`) now resolve correctly; `<base href>` uses the active content set prefix from the store instead of deriving it from the (already-stripped) manifest path

## [2.7.0] - 2026-03-16

### Added
- **Message queue** — users can type and submit messages while the agent is working; messages appear as pending pills above the input and auto-send one-at-a-time when each turn completes
- **Reconnect button** — status pill shows a clickable ↻ icon when WebSocket is disconnected, allowing manual reconnection instead of waiting for auto-retry

## [2.6.11] - 2026-03-16

### Fixed
- **WebCraft multi-page tabs** — page navigator now accepts both `pages`/`files` array keys and `file`/`path` entry keys in `manifest.json`, so AI-generated manifests in either format are correctly parsed

### Improved
- **WebCraft skill guidance** — added "Multi-Page Sites" section to SKILL.md with explicit `manifest.json` format example, preventing AI from using incompatible key names

## [2.6.10] - 2026-03-16

### Fixed
- **Tray "Check for Updates" freeze (for real)** — when no windows exist, a temporary hidden window is created as the dialog parent, preventing macOS app-modal dialog from freezing the process

## [2.6.9] - 2026-03-16

### Fixed
- **WebCraft scroll preservation** — iframe no longer resets scroll position when unrelated file changes occur; `srcDoc` React prop removed in favor of imperative-only updates with content equality check
- **File watcher noise** — added default ignore list for OS junk (`.DS_Store`, `Thumbs.db`), editor swap files (`*.swp`, `*~`, `#*#`), VCS directories (`.git/`), IDE metadata (`.idea/`, `.vscode/`), and Pneuma internals (`.pneuma/`, `.claude/`, `.agents/`)

### Improved
- **ResizeObserver efficiency** — container size updates are rounded and deduplicated, preventing unnecessary re-renders from sub-pixel changes

## [2.6.8] - 2026-03-16

### Fixed
- **Tray "Check for Updates" freeze** — update dialogs now attach to a visible parent window; if launcher is hidden it's shown first, preventing macOS app-modal dialog from freezing the process

## [2.6.7] - 2026-03-16

### Fixed
- **Desktop auto-update 404** — release artifact filenames now use consistent `Pneuma-Skills` naming (no spaces/dots) so `latest-mac.yml` URLs match actual GitHub Release assets

## [2.6.6] - 2026-03-16

### Fixed
- **WebCraft hash anchor navigation** — clicking `href="#section"` links in preview iframe no longer triggers "MacOS does not support sending non-regular files" error; anchor links now scroll in-place via injected `scrollIntoView` handler instead of navigating away from srcdoc
- **Content route resilience** — `/content/*` endpoint now rejects empty paths and non-regular files (directories) with 404 instead of crashing

## [2.6.5] - 2026-03-15

### Fixed
- **Auto-updater silent failures** — download errors were silently swallowed because `isCheckingForUpdates` was reset before download completed; now properly shows error dialog on download failure
- **Auto-updater logging** — enabled `electron-updater` console logging for diagnosing update issues

### Added
- **Tray download progress** — tray icon shows download percentage (`↓ 42%`) during update download, and "Update ready" tooltip when complete

## [2.6.4] - 2026-03-15

### Added
- **WebCraft screenshot export** — "Screenshot PNG" button on the export page captures all pages as full-height images via snapdom, stitches them vertically, and downloads as a single long PNG
- **Local snapdom vendor route** — `/vendor/snapdom.js` serves snapdom from node_modules, eliminating CDN dependency for export pages

## [2.6.3] - 2026-03-12

### Fixed
- **Light mode scrollbars** — scrollbar colors now properly follow light/dark theme switching across all child elements

### Added
- **macOS code signing & notarization** — desktop builds are now signed with Developer ID and notarized with Apple, eliminating Gatekeeper warnings
- **CI signing pipeline** — GitHub Actions workflow imports signing certificate and notarizes macOS builds automatically

## [2.6.2] - 2026-03-12

### Improved
- **Documentation hierarchy** — restructured `docs/` into `design/`, `reference/`, `adr/`, and `archive/` with clear lifecycle rules
- **CLAUDE.md accuracy** — fixed stale content: missing builtin modes (webcraft, illustrate), outdated "dual WebSocket" references, missing API endpoints, chokidar version
- **Root file roles** — clarified `CLAUDE.md` (Claude Code) vs `AGENT.md` (Codex/other agents) as same-role files for different backends
- **3.0 design document** — initial design for AI-native micro-app platform with app layout and agent bubble

## [2.6.1] - 2026-03-12

### Fixed
- **CI test failures** — updated test expectations for Codex `modelSwitch: true` and backend-aware skill install (no `CLAUDE.md` for Codex sessions)

## [2.6.0] - 2026-03-12

### Added
- **Codex agent backend** — full OpenAI Codex integration via `app-server` stdio JSON-RPC transport, including session lifecycle, streaming, permission approval, and file change tracking
- **Dynamic model switching for Codex** — fetches available models from Codex `model/list` API, applies selected model per-turn via `turn/start` params
- **Codex slash commands** — fetches skills from Codex `skills/list` API and populates the composer's "/" menu dynamically
- **Backend availability detection** — launcher checks if CLI binaries (`claude`/`codex`) exist on PATH and grays out unavailable backends in session cards and launch dialog
- **Backend-aware skill installation** — skills install to `.agents/skills/` with `AGENTS.md` for Codex, `.claude/skills/` with `CLAUDE.md` for Claude Code

### Fixed
- **Codex session crash** — adapter's partial session state (missing `agent_capabilities`) was broadcast directly to browser, causing React crash in ModelSwitcher; now merges with server's full state before broadcasting
- **Cross-platform PATH delimiter** — Codex CLI launcher now uses `node:path` delimiter instead of hardcoded `:`

### Improved
- **ModelSwitcher** — rewritten to be backend-agnostic with dynamic model list support from `SessionState.available_models`
- **Launcher backend picker** — compact pill-style buttons with backend logos, auto-selects first available backend
- **Session cards** — show unavailable overlay with reason when backend CLI is not found

## [2.5.5] - 2026-03-11

### Improved
- **Dependency upgrades** — Electron 35→41, Vite 6→7, chokidar 4→5, @vitejs/plugin-react 4→5, electron-builder and electron-updater to latest
- **Thumbnail capture quality** — rewrote image capture strategy to use high-resolution source images (e.g. slide thumbnails at native 2560×1440) instead of compositing from small display sizes

### Fixed
- **Evolve mode fails to launch** — launcher now passes `targetMode` via initParams so the evolve CLI knows which mode to analyze
- **Vite 7 HMR** — updated `server.ws.send` to `server.hot.send` for workspace file change notifications

## [2.5.4] - 2026-03-11

### Fixed
- **Windows ARM64 desktop build** — electron-builder config listed both x64 and arm64 under one target, causing the x64 CI job to build both archs and the ARM64 job to fail on duplicate asset upload; each CI job now builds only its own arch

## [2.5.3] - 2026-03-11

### Fixed
- **Desktop app fails to start** — CLI update checker blocked Electron startup with an interactive prompt; now skipped in non-interactive mode (`--no-prompt`)

## [2.5.2] - 2026-03-11

### Improved
- **CI actions** — upgraded `actions/checkout` and `actions/setup-node` from v4 to v5 for Node.js 24 compatibility

## [2.5.1] - 2026-03-11

### Added
- **Desktop frameless launcher** — hidden title bar with macOS traffic lights, custom drag region on header
- **Tray icon redesign** — logo intaglio (white circle + logo cutout), high visibility on both light and dark menu bars
- **Tray session switcher** — live running session list fetched from launcher API, click to activate window
- **Close window → kill session** — closing a mode window in Electron automatically kills the corresponding session process
- **Window reuse** — opening the same session URL reuses the existing window instead of creating duplicates
- **Splash loading screen** — solid-background splash with animated logo while launcher starts

### Fixed
- **Production image 404** — SPA fallback was intercepting `/content/*` requests, returning `index.html` instead of workspace files; added path exclusions for `/content/`, `/api/`, `/ws/`, `/export/`
- **Production logo 404** — static file catch-all now serves all `dist/` files, not just `/assets/*`
- **Desktop tray icons missing in packaged app** — added tray icon files to `extraResources` in electron-builder config

### Improved
- **Tray menu** — left-click and right-click both show menu (previously left-click opened launcher directly)
- **Desktop icons** — regenerated all icons (icns, ico, png, tray) from new logo

## [2.5.0] - 2026-03-11

### Added
- **Launcher redesign** — editorial layout with mode showcase system (carousel images per mode), light/dark theme toggle, sticky header with animated close button
- **Smart thumbnail capture** — generic 3-tier strategy (canvas → img elements → snapdom) eliminates per-viewer captureViewport implementations; works for Excalidraw, React Flow, and DOM-based viewers automatically
- **Session card animations** — framer-motion powered transitions for running/recent state changes in Continue section
- **Mode showcase system** — `showcase/` directories with curated images for each builtin mode, displayed in LaunchDialog carousel

### Improved
- **Gallery card expand/collapse** — replaced janky grid-template-rows with height-based animation using RAF measurement for silky smooth transitions
- **LaunchDialog** — theme-aware showcase captions, vertically centered form layout, streamlined button styling
- **Overlay system** — Gallery and AllSessions render below sticky header with Escape key dismissal and animated header close button; removed redundant per-overlay close buttons
- **Thumbnail refresh** — debounce reduced from 30s to 10s with dedup (skip upload if identical to last capture)
- **UI polish** — globally disabled image dragging, focus outlines, and logo text selection; light/dark aware running badge; compact header with centered content

## [2.4.10] - 2026-03-10

### Improved
- **Slide skill reference restructuring** — merged `style_reference.md` and `aesthetics.md` into a single `references/design-guide.md` following progressive disclosure pattern; extracted refinement practices into `references/refinement.md`; moved `layout_patterns.md` and `design_outline_template.md` into `references/` for consistency
- **Slide SKILL.md** — rewritten Supporting Reference Documents section with clear "when to read" guidance for each reference file; all internal cross-references updated to new paths

### Removed
- **Redundant slide skill files** — deleted `style_reference.md`, `references/aesthetics.md`, top-level `layout_patterns.md`, and `design_outline_template.md` (content merged into new reference structure)

## [2.4.9] - 2026-03-10

### Added
- **Slide mode aesthetics guide** — new `references/aesthetics.md` with design thinking for typography selection, OKLCH color theory, visual hierarchy, presentation writing, and AI image usage (conditionally loaded when image generation is enabled)
- **Slide refinement workflow** — six refinement practices (critique, polish, distill, bolder, quieter, colorize) adapted for the fixed-viewport slide context, triggered by natural language requests

### Improved
- **Slide style reference** — default color palettes and font stacks now reference the aesthetics guide for intentional customization; design philosophy reframed from prescriptive ("Apple HIG minimalism") to principle-based ("intentional and coherent")
- **Slide core principles** — added "Design with intention" as a first-class principle with link to aesthetics reference

## [2.4.8] - 2026-03-10

### Fixed
- **Mode Maker play on `bunx`** — seed `package.json` Vite toolchain moved to `dependencies` (not devDeps) so they're installed; `vite.config.ts` React alias uses `require.resolve` for hoisted node_modules; all frontend deps restored to root `dependencies` (Vite dev mode needs them at runtime)
- **macOS desktop build** — switched from universal to arm64-only; universal merge fails with native binaries (esbuild) because `prepare-deps` runs on a single architecture; also removed `.bin/` symlinks from bundled node_modules
- **macOS desktop build failure** — `prepare-deps.mjs` recursively removes all `.bin/` directories from production node_modules; broken symlinks in nested `.bin/` crashed electron-builder's universal merge
- **Desktop `.gitignore` typo** — removed duplicate trailing slash in `pneuma-node-modules//`

## [2.4.4] - 2026-03-10

### Fixed
- **Mode Maker play crash on `bunx`** — `vite.config.ts` React alias used hardcoded `node_modules/react` path which doesn't exist when dependencies are hoisted; switched to `require.resolve` for correct resolution in any install layout

## [2.4.3] - 2026-03-10

### Fixed
- **Mode Maker play/test 404 on `bunx`** — moved Vite toolchain from `devDependencies` to `dependencies` in seed `package.json` so they're actually installed when creating a new mode; added `src/` and `vite.config.ts` to npm `files` array so Vite dev server can resolve the entry point
- **Desktop `.gitignore` typo** — removed duplicate trailing slash in `pneuma-node-modules//`

### Improved
- **Dependency hygiene** — moved mode-specific deps (`@xyflow/react`, `@excalidraw/excalidraw`, `@dnd-kit/*`, `@zumer/snapdom`, `@tailwindcss/typography`) from root `dependencies` to `devDependencies`; they're bundled into `dist/` at publish time and don't need runtime installation

## [2.4.2] - 2026-03-10

### Added
- **Windows ARM64 desktop build** — NSIS installer for Windows on ARM (Snapdragon laptops etc.)

## [2.4.1] - 2026-03-10

### Fixed
- **Illustrate skill not activating** — updated SKILL.md description to use the "Use for ANY task in this workspace" trigger pattern, so Claude Code's skill matching loads it on first interaction
- **Illustrate claudeMdSection too thin** — added Architecture and AI Image Generation sections with command reference so the agent has enough context even without the skill loaded

### Improved
- **Blog-heroes seed images** — regenerated all 5 images with cinematic Pneuma aesthetic (dark background, orange particles, glassmorphism, volumetric lighting)

## [2.4.0] - 2026-03-10

### Added
- **Illustrate mode** — new builtin mode with React Flow canvas viewer, AI image generation skill (OpenRouter/fal.ai), 3 seed content sets (pneuma-brand, feature-cards, blog-heroes) with 16 generated images
- **Viewer locator system** — `<viewer-locator>` tags in agent messages render as clickable navigation cards; supports cross-content-set navigation with auto-detection and prefix stripping
- **Resilient manifest parsing** — `useResilientParse` hook catches JSON parse errors and notifies agent instead of crashing viewer
- **Debug locator payload** — collapsible JSON payload display under locator cards in `--debug` mode

### Fixed
- **Binary seed file corruption** — seed copy now skips UTF-8 template param processing for image/font/media files
- **Illustrate image error handling** — shows "Not yet generated" placeholder instead of infinite "Loading..." when images are missing
- **Slide context fallback** — `extractContext` falls back to first slide when no selection exists
- **Content set context filtering** — `ws.ts` filters files by active content set and strips prefixes before passing to viewer

### Improved
- **Desktop setup wizard** — larger window (720x600), platform-specific install instructions
- **React Flow fitView** — `requestAnimationFrame` wrapper ensures internal store sync before `fitView` calls

## [2.3.9] - 2026-03-10

### Added
- **Content set context** — active content set (label + prefix) is now injected into `<viewer-context>` for all modes, so the agent knows which content variant the user is viewing

## [2.3.8] - 2026-03-10

### Fixed
- **Mode Maker fork** — builtin mode import now rewrites escaping relative imports (`../../../src/store.js`) to correct paths, so forked viewers resolve correctly
- **Mode Maker play** — always use Vite dev mode to prevent Zustand store duplication from Bun.build bundling `src/store.ts` separately
- **External mode resolve** — Vite plugin and Bun.build plugin now redirect both `/src/` and `/core/` imports to pneuma project root (previously only `/core/`)
- **react-dom vendor shim** — export `createPortal`, `flushSync`, `createRoot`, `hydrateRoot` as named exports for production external mode bundles
- **Mode name validation** — sanitize input to only allow lowercase letters, numbers, and hyphens

## [2.3.7] - 2026-03-10

### Fixed
- **macOS code signing** — set `identity: null` to skip code signing in CI (no Apple Developer certificate)

## [2.3.6] - 2026-03-10

### Fixed
- **Desktop version sync** — `prepare-deps` script now auto-syncs root `package.json` version into desktop `package.json`, ensuring local and CI builds use the correct version

## [2.3.5] - 2026-03-10

### Fixed
- **Windows desktop build** — replaced `renameSync` with `copyFileSync` in Bun download script to avoid `EXDEV` cross-device error on CI
- **Linux deb package** — added required `author` and `homepage` fields to desktop `package.json`

## [2.3.4] - 2026-03-10

### Fixed
- **Desktop CI** — added missing `tsup` build step to compile Electron main/preload TypeScript before packaging

## [2.3.3] - 2026-03-10

### Fixed
- **Desktop production build** — pruned node_modules to production-only dependencies (8 packages / 5MB instead of 551 / 230MB), fixing missing transitive deps and bloated DMG size
- **App icons** — added proper icon set (icns/ico/png) and tray icons generated from helix logo

## [2.3.2] - 2026-03-09

### Fixed
- **macOS desktop build** — replaced deprecated `macos-13` runner with universal build on `macos-latest` (single DMG for both ARM64 and Intel)

## [2.3.1] - 2026-03-09

### Fixed
- **Desktop CI** — merged desktop build into `release.yml` as a dependent job (GitHub Actions tokens can't trigger cross-workflow events)

## [2.3.0] - 2026-03-09

### Added
- **Electron desktop client** — cross-platform native app wrapping the full Pneuma runtime
  - Bundles Bun binary per platform — no runtime install required for end users
  - Claude CLI detection with guided setup wizard
  - System tray app: left-click opens launcher, right-click shows sessions/updates/quit menu
  - Launcher window (80% screen) + maximized mode session windows
  - Native OS folder picker for workspace selection (Electron), fallback to in-page browser (web)
  - macOS app menu with About dialog and GitHub link
  - Auto-updater via `electron-updater` + GitHub Releases (download progress bar, restart prompt)
- **Desktop CI workflow** — `desktop.yml` builds on GitHub Release for macOS arm64/x64, Windows x64, Linux x64
  - DMG + ZIP (macOS), NSIS installer (Windows), AppImage + deb (Linux)
  - Artifacts uploaded to the same GitHub Release as the npm package

## [2.2.1] - 2026-03-09

### Fixed
- **Export white screen** — `</script>` in page HTML no longer breaks the export preview's JSON script block
- **Download HTML** — returns the original page with inlined assets instead of the export wrapper
- **Vite proxy for `/export`** — export routes now correctly proxied in dev mode

### Added
- **Viewer position persistence** — `activeContentSet` + `activeFile` saved to `.pneuma/viewer-state.json` and restored on session resume

## [2.2.0] - 2026-03-09

### Added
- **WebCraft Mode** — new builtin mode for live web development with [Impeccable.style](https://impeccable.style) AI design intelligence
  - 17 AI design commands: Audit, Critique, Polish, Bolder, Colorize, Animate, Distill, Clarify, Optimize, Harden, Delight, Extract, Adapt, Onboard, Normalize, Quieter, Teach Impeccable
  - Responsive viewport presets (Mobile/Tablet/Desktop/Full), element selection, annotation mode
  - Export: Download HTML (self-contained with inlined assets), Download ZIP, Print/PDF
  - Two seed sites: Pneuma project showcase (dark/light toggle, parallax, scroll-reveal) and The Gazette (newspaper editorial with AI-generated illustrations)
- **Centralized viewer context enrichment** — all message paths to CLI agent auto-prepend `<viewer-context>` with active content set, file, and viewport info
- **Content set import guidance** — agent instructions for webcraft & slide: imported content always goes into a new content set to preserve seeds and enable switching/comparison

### Fixed
- False "Scheduled task" labels on history page reload
- Content set ordering now preserves filesystem discovery order (not alphabetical)
- Impeccable commands now include viewer context (content set + active file)
- Annotate mode in WebCraft works correctly (popover UI for contextual comments)

### Improved
- Launcher widened to 4 cards per row, builtins reordered: webcraft > slide > doc > draw
- Updated all mode descriptions to highlight key features and positioning
- Unread indicator on content set selector when files change in inactive sets

## [2.1.1] - 2026-03-09

### Added
- **Schedules tab** — view and manage cron/loop scheduled tasks from a dedicated top-level tab
  - Job list with prompt, schedule, recurring/one-shot/durable badges
  - Cancel and refresh buttons (agent-mediated)
  - Badge count on tab header
- **Cron trigger visual indicator** — "SCHEDULED TASK" bubble before each cron-triggered turn showing the job's prompt
- **Claude Code version check** — warns in Schedules tab if CC version is below 2.1.0 (cron minimum)
- **Cron protocol documentation** — full reverse-engineered docs for CronCreate/CronDelete/CronList

### Fixed
- **Cron job extraction** — use optimistic tool_use extraction since SDK stream does not forward tool_result blocks

## [2.1.0] - 2026-03-09

### Improved
- **Skill effectiveness optimization** — all 5 builtin skills refined based on Anthropic skill-creator best practices
  - Added Pneuma identity to claudeMdSection (doc/draw/slide) for co-creation workspace context
  - `<system-info>` tag in greetings for natural skill association at session start
  - Trimmed generic knowledge from SKILL.md bodies, extracted heavy references to `references/` files
  - Added "why" explanations to constraints for better LLM compliance
  - Broadened SKILL.md descriptions for wider trigger coverage
- **Slide content set workflow** — new presentation tasks create a new top-level directory instead of overwriting seed content
- **Evolution agent** — embeds current skill content in system prompt, briefing-first interaction protocol, installs target mode skill in evolve workspace

## [2.0.0] - 2026-03-06

### Added
- **Evolution Agent** — AI-native continuous skill learning system. Analyzes cross-session conversation history to extract user preferences, generates proposals with evidence citations, and augments skill files. Modes declare an `evolution.directive` in their manifest to guide the analysis direction.
  - `pneuma evolve <mode>` CLI command to launch the evolution agent
  - Evolve Mode (`modes/evolve/`) with dashboard viewer for proposal review
  - Proposal lifecycle: pending → apply/rollback/discard/fork
  - Fork proposals into standalone custom modes (`~/.pneuma/modes/<name>-evolved-<date>/`)
  - Automatic CLAUDE.md sync — "Learned Preferences" section injected on apply, removed on rollback
  - Session analysis tools: list sessions, search messages, session digest, tool flow extraction
  - Evolution API routes (`/api/evolve/*`) for proposal management
- **`EvolutionConfig`** contract — new optional `evolution` field on `ModeManifest` with `directive` and `tools`
- **Skill effectiveness optimization** — standardized `claudeMdSection` across all built-in modes following Anthropic best practices (identity → skill reference → core rules pattern)
- **YAML frontmatter** on doc and draw SKILL.md files for Claude Code native skill discovery
- **Mode-maker seed improvements** — expanded skill template with structured sections, YAML frontmatter placeholders, and claudeMdSection best practices guidance

### Changed
- Slide mode claudeMdSection directs agent to use native skill tool instead of file path reference
- Doc mode SKILL.md expanded from 24 to ~95 lines with workflow patterns and markdown conventions

## [1.18.9] - 2026-03-06

### Fixed
- **Chat input IME conflict**: Enter key now checks `isComposing` to avoid sending messages while selecting Chinese/Japanese/Korean IME candidates

## [1.18.8] - 2026-03-06

### Fixed
- **Bun.build resolve plugin bundles React**: The `onResolve` plugin with `/.+/` filter was resolving React/ReactDOM to file paths via `require.resolve`, bypassing the `external` option and bundling them into the output (89KB → 34KB)

## [1.18.7] - 2026-03-06

### Added
- **Third-party dependency support for custom modes**: Modes can now use any npm package; dependencies auto-installed on seed and inlined at publish via `Bun.build()`
- **Mode build pipeline** (`snapshot/mode-build.ts`): Shared build module used by both UI publish and CLI publish to produce self-contained bundles
- **CSS support in production mode serving**: Compiled mode bundles can include CSS files, served with correct content type and injected via `<link>` tags
- **Network topology documentation** (`docs/network-topology.md`): Comprehensive developer reference for ports, scenarios, and connection diagrams
- **Seed `package.json`** for mode-maker: New modes start with `react-markdown` and `remark-gfm` as default dependencies

### Fixed
- **Production mode-maker Play**: Play subprocess no longer forces `--dev` in production; uses `Bun.build()` compilation instead of Vite when parent is not in dev mode
- **Bun.build resolve plugin**: Handles macOS `/tmp` → `/private/tmp` symlinks via `realpathSync`, uses `/.+/` filter for reliable bare specifier matching, and resolves imports from both mode workspace and project `node_modules`
- **Pre-built bundle detection**: Skips recompilation when `.build/pneuma-mode.js` already exists (published modes)
- **Publish pre-build step**: Both UI and CLI publish now build viewer bundle before creating archive, then clean `.build/` from workspace

### Improved
- **Protected directories**: `.build/` added to mode-maker's protected dirs to prevent accidental deletion
- **Mode-maker skill docs**: Added "Third-Party Dependencies" section explaining npm package usage in modes

## [1.18.6] - 2026-03-06

### Fixed
- **External mode import resolution in Vite**: `pneumaWorkspaceResolve` plugin now handles `PNEUMA_EXTERNAL_MODE_PATH` in addition to mode-maker workspace, fixing white screen when Play loads external mode files with relative `core/` imports

## [1.18.5] - 2026-03-06

### Fixed
- **Mode-maker Play port collision**: Play subprocess now uses dedicated ports (backend 18997, Vite 18996) to avoid conflicts with the parent instance
- **Play subprocess hang**: Added `--no-prompt` flag to prevent interactive prompt blocking when stdout is piped
- **Play fallback URL**: Fixed fallback URL to use Vite port instead of backend port

### Improved
- **Launcher dialog**: Added explicit close button, timestamp in default workspace path, auto-sync displayName from modeName
- **Vite dev watcher**: Excluded `.claude/worktrees/` from file watching to prevent spurious reloads

## [1.18.4] - 2026-03-05

### Fixed
- **Viewer action curl uses `$PNEUMA_API` env var**: no more hardcoded port in CLAUDE.md; base URL injected at agent launch time, works across port changes and session resume
- **Scaffold scoped to current view**: doc mode only clears viewed files, draw mode only clears active canvas (not all files matching glob)
- **Scaffold protects system files**: `.claude/`, `.pneuma/`, `CLAUDE.md`, `.gitignore`, `.mcp.json` are never deleted by scaffold clear
- **Scaffold content set support**: optional `contentSet` param scopes clear and file writes to a subdirectory (slide mode passes `activeContentSet`)
- **Doc mode hardcoded port**: `saveFile` and scaffold API calls use `VITE_API_PORT` instead of `localhost:17007`

## [1.18.3] - 2026-03-05

### Fixed
- **ScaffoldConfirm not visible in launcher**: use `createPortal` to `document.body` in slide/draw/doc modes to escape `backdrop-filter` containing block
- **Slide navigator crash**: remove leftover `getSrcdoc` reference from vertical layout (pre-existing bug from Safari fallback cleanup)
- **Duplicate React key warnings**: deduplicate assistant messages in server `messageHistory` to prevent duplicate entries on page load/reconnect
- **Doc mode edit not saving in launcher**: use `VITE_API_PORT` instead of hardcoded `17007` for `saveFile` and scaffold API calls

## [1.18.2] - 2026-03-05

### Fixed
- **Slide export 404 in launcher**: use `VITE_API_PORT` instead of hardcoded `17007` so child processes resolve the correct backend port
- **Slide export trailing blank page**: add `break-after: auto` on last slide to prevent extra page when printing
- **Slide export print guard**: disable Print button while image conversion is in progress
- **Debug payload display**: replace modal with inline collapsible panel to avoid `backdrop-filter` containing block issue

## [1.18.1] - 2026-03-05

### Added
- **Launcher: Mode Maker card** — special full-width card with shimmer border animation between built-in and local modes
- **Launcher: GitHub link** — repo link in header area
- **Launcher: Directory browser** — Browse button on workspace path inputs with inline directory navigator (breadcrumbs, dir list, Select)
- **Launcher: Existing workspace detection** — auto-loads config params and locks them read-only when selecting a directory with `.pneuma/session.json`
- **Launcher: "Open in Mode Maker" button** — local mode cards have a wrench icon to open in Mode Maker
- **Mode Maker: Import dialog upgrade** — card-based UI with icons and source badges, Modes + URL tabs
- **Mode Maker: URL import** — download tar.gz from URL, extract to `~/.pneuma/modes/`, and fork into workspace
- **Server: `GET /api/browse-dirs`** — filesystem directory browsing for workspace path picker
- **Server: `GET /api/workspace-check`** — detect existing sessions and load config

### Changed
- **Mode Maker seed templates** — synced with latest architecture: icon placeholder, serveDir, topBarNavigation, resolveItems, createEmpty
- **Mode Maker SKILL.md** — added icon format docs, workspace model section, supportsContentSets, updated mode examples
- **Mode Maker import** — `GET /api/mode-maker/modes` now scans both builtin and `~/.pneuma/modes/` local modes
- **Mode Maker version** — bumped to 1.1.0 with icon

### Fixed
- **Local mode workspace path** — extract mode name from path instead of using full absolute path
- **LaunchDialog init params** — hidden when defaultWorkspace is provided (existing content won't be re-seeded)

## [1.17.0] - 2026-03-05

### Added
- **Inline AskUserQuestion** — moved from floating overlay into the chat message stream; interactive picker when pending, collapsed `<details>` summary when answered, with per-question-answer pair rendering
- **Mode icons as manifest property** — `icon` field on `ModeManifest` (inline SVG string), parsed via `extractBacktickString()` in manifest-parser, served through `/api/registry`; Launcher renders data-driven icons via `ModeIcon` component
- **Custom Warm Craft CodeMirror theme** — editor panel uses project design tokens instead of default dark theme

### Changed
- **TopBar redesign** — floating pills layout, agent status indicator moved to chat area
- **Launcher visual overhaul** — gradient animations, glassmorphism cards, hover micro-interactions
- **Registry endpoint refactored** — builtins now dynamically parsed from manifest.ts files instead of hardcoded metadata
- **README refresh** — updated positioning, built-in modes table, screenshot

### Fixed
- **Slide seed overflow** — dark/light theme h1 line-height, slide-02 content trimming across all 4 variants (en/zh × light/dark)
- **Curly quote sanitization** — smart quotes in HTML attributes sanitized at render time
- **Slide export with content sets** — correct workspace resolution for content set directories
- **Print CSS Chrome hang** — strip expensive CSS effects (box-shadow/filter) that caused Chrome print renderer to hang; softer fallback preserving glass effects
- **Doc mode gray icon** — key mismatch `"document"` vs `"doc"` caused fallback; now driven by manifest data
- **Launcher --dev/--debug passthrough** — child processes spawned by launcher inherit dev mode and debug flags
- **AskUserQuestion stale replay** — prevent ghost questions on page refresh, hide empty assistant bubbles

## [1.16.0] - 2026-03-05

### Added
- **Launcher process management** — track child pneuma processes spawned by `/api/launch`; new `GET /api/processes/children` and `POST /api/processes/children/:pid/kill` endpoints; launcher SIGINT/SIGTERM handlers kill all tracked children (no more orphaned processes)
- **Running panel** — launcher UI shows running instances alongside recent sessions in a side-by-side grid layout, with RunningCard component (green pulse indicator, Open/Stop actions, 3s polling)

### Changed
- **Next-gen visual design** — darker zinc palette (`#09090b` bg), neon orange primary (`#f97316`), glassmorphism surfaces with backdrop-blur, mesh gradient backgrounds, refined animations across all components
- **Visual design spec** — added `docs/visual-design-spec.md` documenting the new design system

### Fixed
- **AskUserQuestion bypass** — `AskUserQuestion` now always requires user interaction even in `bypassPermissions` mode

## [1.15.0] - 2026-03-05

### Added
- **Content Set system** — directory-based workspace variants (e.g. slide decks in `en-dark`/`zh-light`), auto-selected by user locale/theme preferences, switchable via TopBar dropdown
- **Unified TopBar navigation** — workspace items and content sets rendered in TopBar left side, driven by each viewer's `topBarNavigation` flag; Doc mode's internal FileTabBar removed
- **`createEmpty` protocol** — "+" button in TopBar creates new content per mode: new file (doc/draw) or new deck directory (slide, inherits theme from existing deck)
- **Draw mode multi-file** — upgraded from single-file to multi-file workspace with file selector and "+" support
- **Slide seed content sets** — seed restructured into 4 variants: en-dark, en-light, zh-dark, zh-light

### Fixed
- **Windows: launcher default path** — use absolute `homeDir` instead of `~/` which Windows shells can't expand
- **Windows: slide blank screen** — normalize file paths to forward slashes at server source points (`path.relative()` and `Bun.Glob` return backslashes on Windows); all frontend path matching silently failed
- **File watcher missed .json/.css** — `extractWatchExtensions` now correctly handles glob patterns like `**/manifest.json`
- **Hidden dirs in content sets** — content set resolver skips `.`-prefixed directories (`.pneuma`, `.claude`)

## [1.14.3] - 2026-03-04

### Fixed
- **Windows compatibility** — added `win32` platform branches across 9 core files: PATH resolution (`delimiter`, `where`, Windows candidate dirs), terminal shell (`COMSPEC`/`cmd.exe`), browser opener (`cmd /c start`), process management (graceful degrade), path security checks (case-insensitive), `/dev/null` → `NUL`, `basename()` for cross-platform path extraction

## [1.14.2] - 2026-03-04

### Fixed
- **Launcher default URL** — bare URL (`http://localhost:17996/`) now opens the Launcher directly, no `?launcher=1` param needed
- **Launch in new tab** — launching a mode from Launcher opens it in a new tab instead of navigating away, keeping the Launcher available
- **"Launching..." state stuck** — SessionCard now properly resets its loading state after launch completes
- **Frontend deps moved to devDependencies** — reduced `bunx` install from ~500 packages to ~7 (all frontend code already bundled in `dist/`)

## [1.14.1] - 2026-03-04

### Fixed
- **Slide auto-fit zoom** — slide viewer now defaults to continuous auto-fit mode, adapting zoom to container size via ResizeObserver. Fixes horizontal scrollbar on small screens (#28)
- **Panel ratio** — adjusted default split to 65/35 (viewer/chat) for more preview space

## [1.14.0] - 2026-03-04

### Added
- **Mode Marketplace Launcher** — running `pneuma` with no arguments opens a browsable UI for discovering and launching modes from the registry
- **`--no-prompt` CLI flag** — skip interactive prompts, used internally by the marketplace launcher to streamline mode launch
- **Registry index auto-update** — `pneuma mode publish` now automatically updates `registry/index.json` with the published mode metadata
- **Launcher server routes** — new `/api/registry`, `/api/launch/prepare`, `/api/launch` endpoints for marketplace browsing and mode launch orchestration
- **Launcher UI component** — `Launcher.tsx` marketplace interface with search, mode cards, and launch configuration dialog
- **Local mode management** — scan `~/.pneuma/modes/` and display user-installed modes in Launcher with inline delete
- **`pneuma mode add <url>`** — CLI command to download and install remote modes locally
- **Session history** — track launched sessions in `~/.pneuma/sessions.json`, display "Recent Sessions" in Launcher with one-click resume
- **Skill update detection** — on session resume, detect mode version changes and prompt for skill update (with dismiss/skip support)
- **`--skip-skill` CLI flag** — skip skill installation on launch, used when resuming sessions with dismissed skill updates
- **Warm Craft design theme** — updated UI with warm copper/sand palette, rounded corners, and refined typography

## [1.13.2] - 2026-03-03

### Fixed
- **JSX dev runtime shim** — Bun.build v1.3+ emits `jsxDEV` (dev runtime) even in production builds. The vendor shim now maps `jsxDEV` to `jsx` from the production runtime, fixing "jsxDEV is not a function" errors in external mode viewers.
- **Dev mode compatibility** — added Vite plugin to mark `/mode-assets/` and `/vendor/` URLs as external during dev transforms, preventing import analysis errors.

## [1.13.1] - 2026-03-03

### Fixed
- **Production external mode loading** — viewer no longer shows "Loading" forever when running published modes via `bunx`. External mode viewer components are now pre-compiled with `Bun.build()` at startup, served as ES modules with React resolved via import maps and vendor shims.

## [1.13.0] - 2026-03-03

### Added
- **Mode publish API** — `POST /api/mode-maker/publish` endpoint with structured error codes (VALIDATION_ERROR, NO_CREDENTIALS, VERSION_EXISTS)
- **CLI mode subcommands** — `mode publish` and `mode list` for publishing and listing mode packages on R2
- **URL mode resolution** — run published modes via `https://*.tar.gz` specifier
- **Mode archive utility** — `createModeArchive()` for packaging mode source files

### Changed
- **Overview tab redesign** — AI-native Package Structure cards with content-aware summaries, expandable detail panels (Manifest fields, Mode Definition bindings, Skill heading outline), and click-to-navigate (Viewer → Preview, Seed → Preview)
- Default workspace path in run command: `~/pneuma-projects/{mode-name}-workspace`
- Publish success UI shows copyable run command instead of raw URL

## [1.12.0] - 2026-03-03

### Added
- **Mode Maker** — builtin mode for creating new Pneuma modes, with live dashboard viewer, skill reference, seed templates, and Vite workspace resolve plugin
- **MCP server declarations** — modes can declare MCP tool servers in manifest; auto-installed to workspace `.mcp.json` with idempotent managed-entry tracking
- **Skill dependencies** — modes can bundle external skills; auto-copied to `.claude/skills/` with template params and CLAUDE.md injection
- **File attachments** — chat input accepts any file type (not just images); files saved to `.pneuma/uploads/`, small text files inlined in agent message
- **System Bridge API** — `/api/system/open`, `/api/system/open-url`, `/api/system/reveal` endpoints for viewer-triggered OS operations with path traversal protection
- **Smart init defaults** — derive `modeName`/`displayName` from workspace directory name
- **Agent env mapping** — pass `envMapping` init param values as agent process environment variables

### Changed
- CLI parses Vite stdout for actual port instead of assuming fixed port
- Snapshot archive excludes `.mcp.json` (regenerated on startup)

## [1.11.0] - 2026-03-03

### Added
- **Doc annotate mode** — popover-based comment UX for markdown elements with CSS selector path, human-readable label, and nearby text context
- **Doc user action tracking** — line-level diff tracking for markdown editor edits (additions, deletions, changes)
- **Draw annotate mode** — select Excalidraw elements to add comments via popover, with element thumbnail capture
- **Draw user action tracking** — element-level diff tracking for canvas edits (additions, deletions, text changes)
- **Draw richer select context** — human-readable labels for selected Excalidraw elements

### Fixed
- **Draw view mode** — use Excalidraw native `viewModeEnabled` for proper pan/zoom (was blocked by overlay div)

### Changed
- Doc and draw `extractContext` updated with annotation and label-based context support
- All three built-in modes (slide, doc, draw) now have consistent View / Edit / Select / Annotate modes

## [1.10.0] - 2026-03-03

### Added
- **Workspace scaffold actions** — modes can declare initialization actions (e.g. "Create slide deck"), with confirmation UI and template-based workspace creation
- **User action event stream** — user operations (text edits, slide reorder, deletions) tracked via `pushUserAction()` and injected as `<user-actions>` XML into agent messages
- **Viewer → agent notification channel** — viewer can proactively push notifications to the agent (e.g. content overflow warnings) via WebSocket bridge
- **Slide auto-fit** — automatic CSS transform scaling when slide content overflows the viewport
- **Slide select mode** — click elements in iframe to get rich context (tag, classes, CSS selector, thumbnail, nearby text, accessibility info)
- **Slide annotate mode** — popover-based comment UX for marking up elements across multiple slides, structured annotation extraction for agent context
- **Slide edit mode** — inline contentEditable text editing inside iframes, debounced save with diff-formatted action descriptions, two-click slide deletion pattern
- **`--dev` CLI flag** — force dev mode even when `dist/` exists, avoiding stale build issues
- **Shared iframe selection module** (`core/iframe-selection/`) — modular selection script with classify, identify, selector, thumbnail, context, and message-handler sections

### Changed
- `ViewerSelectionContext` extended with `annotations`, `selector`, `label`, `nearbyText`, `accessibility` fields
- Slide mode `extractContext` generates structured context for select, annotate, and viewing modes

## [1.9.1] - 2026-03-02

### Fixed
- Suppress React 19 peer dependency warnings via `overrides` in package.json

## [1.9.0] - 2026-03-02

### Added
- Auto-update check on startup — queries npm registry for latest version, prompts to update when major/minor differs, re-executes via `bunx pneuma-skills@{version}` on confirmation (3s timeout, silent skip on network failure)

## [1.8.0] - 2026-03-02

### Changed
- Upgraded CLI TUI from raw console.log/readline to @clack/prompts — modern terminal UI with styled intro/outro, step indicators, confirm/text prompts, and graceful cancel handling

## [1.7.3] - 2026-03-02

### Fixed
- Release workflow changelog extraction — awk regex treated `[x.y.z]` as character class; switched to `index()` for literal matching

## [1.7.2] - 2026-03-02

### Added
- GitHub Actions CI workflow for automated releases (GitHub Release + npm publish via OIDC Trusted Publishing)
- `repository`, `homepage`, `bugs` fields in package.json

## [1.7.1] - 2026-03-02

### Fixed
- Draw mode text rendering — replace `updateScene` with key-based remount to prevent Excalidraw Virgil font initialization issues
- Draw mode seed content switched to English (Virgil font lacks CJK glyph support)
- Draw mode viewing card and seed content font alignment

## [1.7.0] - 2026-03-02

### Added
- **ViewerContract v2** — Agent-Human alignment protocol with perception alignment (`<viewer-context>` XML enrichment, viewport tracking, selection screenshots) and capability alignment (ViewerActionDescriptor, bidirectional action execution channel)
- **File workspace model** — `FileWorkspaceModel` standardizes how modes organize files ("all"/"manifest"/"single"), with `WorkspaceItem` navigation and `resolveItems` runtime resolver
- **Viewer action protocol** — `ws-bridge-viewer.ts` routes action requests from agent to viewer and responses back; `POST /api/viewer/action` HTTP endpoint
- **Skill template engine** — `{{viewerCapabilities}}` auto-injects Viewer self-description into skill prompts; dual CLAUDE.md markers for skill and viewer-api sections
- **CLI debug mode** — `--debug` flag enables payload inspection; each user message shows a `{ }` icon to view enriched content + images sent to Claude Code
- **Draw mode selection screenshots** — selected elements exported as PNG via `exportToBlob`, including bound text, excluding connected arrows

### Fixed
- **Draw mode text vanishing** — skip redundant first `updateScene` that disrupted Excalidraw's Virgil font initialization
- **Draw mode view/edit/select** — CSS overlay for view mode instead of toggling `viewModeEnabled` prop; auto-switch to selection tool on entering Select mode

## [1.6.2] - 2026-03-02

### Added
- Server layer test coverage: `skill-installer`, `file-watcher`, `ws-bridge-replay`, `ws-bridge-controls`, `ws-bridge-browser` (105 new tests, 186 total)

### Fixed
- Added `@vite-ignore` to dynamic imports in `core/mode-loader.ts` to suppress Vite warnings for external mode loading
- Added 30s timeout to `runGit()` in `core/mode-resolver.ts` to prevent GitHub clone commands from hanging indefinitely

## [1.6.1] - 2026-03-01

### Changed
- Slide skill workflow: scaffold all empty slides + manifest first so the viewer shows the full deck structure immediately, then fill content slide-by-slide
- Updated CLAUDE.md, README.md with draw mode, mode-resolver, snapshot module, and accurate component/test counts

### Fixed
- Draw mode not registered in builtin mode tables (`mode-loader.ts` and `mode-resolver.ts`)

## [1.6.0] - 2026-03-01

### Added
- **Draw Mode** — Excalidraw whiteboard mode for `.excalidraw` file editing with live preview
- Remote mode loading — load custom modes from local paths (`pneuma /path/to/mode`) or GitHub repositories (`pneuma github:user/repo#branch`)
- New `core/mode-resolver.ts` for mode source resolution and GitHub clone caching (`~/.pneuma/modes/`)
- External mode registration in `core/mode-loader.ts` with support for both Bun backend and browser frontend (Vite `/@fs/` imports)
- `/api/mode-info` server endpoint for frontend external mode discovery
- Vite config `server.fs.allow` support for external mode directories
- AskUserQuestion interactive UI with option cards in PermissionBanner

### Changed
- Slide image generation script rewritten from Python (`generate_image.py`) to Node.js (`generate_image.mjs`) — zero external dependencies

### Fixed
- Slide sandboxed iframe image reload — uses meta tag injection instead of `location.reload()`

## [1.5.0] - 2026-02-28

### Added
- Self-contained HTML download for slide export — "Download HTML" button inlines all local assets (images, CSS, fonts) as base64 data URIs for fully offline viewing

### Fixed
- Export page slides not centered in viewport — body width moved to `@media print` only
- Export download failing with non-ASCII titles — RFC 5987 Content-Disposition encoding

## [1.4.1] - 2026-02-28

### Fixed
- Slide navigator thumbnails not showing images — proper URL resolution and base64 inlining for SVG foreignObject (#10)
- Grid view selected slide ring extending beyond thumbnail — removed redundant ring wrapper (#12)
- Export page losing styles: preserves `<head>` resources, `<body>` attributes, and theme background colors (#15)
- Export/print CJK text invisible — inject explicit CJK system fonts (PingFang SC, Noto Sans CJK SC, Microsoft YaHei) into `--font-sans` before `sans-serif`
- Export print missing backgrounds — add `print-color-adjust: exact` and `break-inside: avoid` for slides

### Changed
- Slide skill font guidance: `style_reference.md` and `SKILL.md` now require CJK system fonts in `--font-sans`

## [1.4.0] - 2026-02-28

### Added
- Element thumbnail capture: selected elements shown as SVG snapshots in ChatInput chip and SelectionCard
- CSS selector displayed in selection UI labels (replaces `<tag.class>` format)
- SVG icons directly selectable (added to semantic element list)

### Changed
- Simplified context sent to Claude Code: just `[User selected: <css-selector>]` instead of verbose 4-line format
- Selection bubble-up threshold lowered from 150×80 to 40×40 for better small element selection

### Fixed
- Clicking X on selection chip now clears highlight in viewer iframe (#13)
- `selector` field properly passed through full chain (iframe → store → extractContext)
- Selection with CSS selector but empty text content no longer silently dropped

## [1.3.2] - 2026-02-28

### Fixed
- Slide thumbnails missing viewport meta and base href, causing lost padding and broken assets

## [1.3.1] - 2026-02-28

### Fixed
- Default slide outline position to bottom for narrow screens (was left sidebar)
- Chat panel narrowed to 40% (from 45%), preview widened to 60%
- Arrow keys no longer captured by slide navigation when typing in input fields (#7, #8)

## [1.3.0] - 2026-02-28

### Added
- `pneuma snapshot push/pull/list` commands for workspace distribution via Cloudflare R2
- `--include-skills` flag to optionally bundle `.claude/skills/` in snapshots
- `InitParam.sensitive` field in ModeManifest — sensitive config values stripped on snapshot push
- Pull prompts before overwriting existing directory
- Pull offers to launch immediately after extraction
- Auto port retry on EADDRINUSE (up to 10 consecutive ports)
- Skill editing workflow: scope determination step (deck-wide vs single slide)

### Changed
- Slide API key params (`openrouterApiKey`, `falApiKey`) marked as `sensitive: true`
- CLI hint commands now use `bunx pneuma-skills` prefix
