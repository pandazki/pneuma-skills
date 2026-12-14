<p align="center">
  <img src="docs/images/pneuma-logo-helix_2.png" alt="Pneuma" width="120" />
</p>

<h1 align="center">Pneuma Skills</h1>
<p align="center"><strong>面向人类与代码 Agent 的协同创作基础设施</strong></p>
<p align="center">视觉环境、技能体系、持续学习、分发能力 —— <br>把人和 agent 协作时所需的所有东西，做成一层共享底座。</p>

<p align="center"><strong>支持的 Coding Agent</strong></p>
<table align="center"><tr>
  <td align="center" width="160">
    <a href="https://docs.anthropic.com/en/docs/claude-code">
      <img src="docs/images/backends/claude-code.png" alt="Claude Code" width="72" height="72" />
      <br /><strong>Claude Code</strong>
    </a>
    <br /><sub>Anthropic 出品</sub>
  </td>
  <td align="center" width="160">
    <a href="https://github.com/openai/codex">
      <img src="docs/images/backends/codex.png" alt="Codex" width="72" height="72" />
      <br /><strong>Codex</strong>
    </a>
    <br /><sub>OpenAI 出品</sub>
  </td>
  <td align="center" width="160">
    <a href="https://moonshotai.github.io/kimi-code/">
      <img src="docs/images/backends/kimi.png" alt="Kimi" width="72" height="72" />
      <br /><strong>Kimi</strong>
    </a>
    <br /><sub>月之暗面 出品</sub>
  </td>
</tr></table>

<p align="center">
  <a href="https://www.npmjs.com/package/pneuma-skills"><img src="https://img.shields.io/npm/v/pneuma-skills.svg" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/pneuma-skills"><img src="https://img.shields.io/npm/dm/pneuma-skills.svg" alt="npm downloads" /></a>
  <a href="https://github.com/pandazki/pneuma-skills/releases"><img src="https://img.shields.io/github/v/release/pandazki/pneuma-skills?label=desktop" alt="Desktop release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="#内置-modes">Modes</a> · <a href="#上手">上手</a> · <a href="#projects-30">Projects</a> · <a href="#pneuma-base">Pneuma Base</a>
</p>

<p align="center">
  <img src="docs/images/slide-mode-screenshot.png" alt="Pneuma Slide Mode" width="800" />
</p>

<pre align="center">bunx pneuma-skills slide --workspace ./my-first-pneuma-slide</pre>

---

> **"pneuma"** —— 希腊语，意为灵魂、呼吸、生命之气。

人和代码 agent 一起做内容这件事，光有一个聊天窗远远不够 —— 双方需要一层共享的基础设施。Pneuma 的判断很简单：**真正干活的工具其实早就有了（agent 已经能在你的目录里动文件），缺的是一种让人能够看到 agent 在做什么、并且在合适的时机参与进来的方式**。Agent 的母语就是磁盘上的文件，我们不试图在它和文件之间塞一层抽象。我们做的是给每一类任务配一个"现场播放器"（live player），让 agent 的产出按它本来的样子被渲染出来 —— 一份幻灯片、一块仪表盘、一个项目 —— 让你既能看着它工作，也能直接在 UI 里改、或者用结构化的指令推它一把。这是 Pneuma 的四根柱子，搭在主流的 code agent 之上。启动会话时可选择 Claude Code、Codex 或 Kimi Code；各后端通过共享运行时提供其支持的能力。

| 支柱 | 它做什么 |
|------|------|
| **视觉环境** | Agent 直接在磁盘上的文件里干活 —— 那是它的本土。Viewer 是它产出的现场播放器，按领域语言渲染，必要时人可以直接在 UI 里改 |
| **技能** | 每个 mode 注入对应领域的知识 + 种子模板。会话跨次持久化 —— agent 接着上次的进度继续 |
| **持续学习** | 持久化偏好让审美、合作方式和各 mode 的习惯跨会话留存；Evolution Agent 提出有证据支持的技能指引增补与删减，由用户评审后应用 |
| **分发** | Mode Maker 让你和 AI 一起做新 mode，发布到市场，用 `pneuma mode add` 一键安装别人的 |

## Pneuma Base

**我们心目中，Pneuma Base 是最好的 Agent 制品管理工具。** 拿「月面来信」摄影展来说，Codex 分四个 Skills 会话做了六页策展提案、两个网站和三段循环动画。打开 Base，这些作品就在同一个项目目录里。隔一周想改「地出」那页，找到幻灯片，就能顺着它回到当时的对话。

1. **选要收的作品。** 在 Base 的「设置 → Pneuma Skills」里，关注整个项目就会收录已有作品，并跟进这个项目的新会话。也可以只挑一个会话。每个资料库默认关闭收录。
2. **在库里直接看。** 单击策展提案就能翻完六页。点网站，可以切换展厅、观测手册和各自的页面。点动效，可以逐个播放三段循环。

![Pneuma Base 在同一目录展示影展作品，右侧可翻看幻灯片并打开原 Skills 会话](docs/images/base-project-preview.webp)

3. **从作品回到创作现场。** 鼠标移到工具栏的小图标上，点「在 Pneuma Skills 中继续」就能回到这份提案的原会话。有 Codex 对话记录的作品，还能点「在 Codex 中打开原对话」。在 Skills 里改好保存，打开着的 Base 资料库就会收进新版。

![同一份影展提案回到 Pneuma Skills 的原会话，可以继续与 Codex 协作](docs/images/skills-original-session.webp)

[去 GitHub 看 Pneuma Base](https://github.com/pandazki/pneuma-base)

## 内置 Modes

在空工作区里，从示例库选一个项目就能打开可编辑的副本。试试 Papercraft 的《灯火港湾 · 归航》，播放一段 12 秒的纸艺短片。也可以打开 ELI5 的《寻找红恐龙》，看看同一个数据库索引概念怎么讲给三种读者听。

| Mode | 它做什么 |
|------|------|
| **webcraft** | 实时网页开发，搭载 [Impeccable](https://impeccable.style) 的 AI 设计能力 —— 22 条设计指令、四种访客模式、响应式预览、导出 |
| **clipcraft** | 基于 [@pneuma-craft](https://github.com/pandazki/pneuma-craft) 的 AIGC 视频流水线 —— 资产、Track/Clip 组合、来源 DAG、Scene 划分；Canvas 预览 + 3D 时间线 + 单 clip 钻入面板；图像/视频/TTS/BGM 生成脚本一应俱全 |
| **kami** | 纸张画布排版 —— 锁纸张尺寸（A4/A5/A3/Letter/Legal × 横/竖）、Scroll/Focus/Book 三种视图、留白纪律反馈、PDF/PNG/HTML 导出。设计语言改编自 [tw93/kami](https://github.com/tw93/kami) |
| **slide** | HTML 幻灯片 —— 多内容集、拖拽排序、演讲者模式、PDF/图片导出。Skill 设计参考了 [frontend-slides](https://github.com/zarazhangrui/frontend-slides) |
| **doc** | 带实时预览的 Markdown —— 最简洁的 mode，也是 mode 系统的最小示例 |
| **draw** | 在 [Excalidraw](https://excalidraw.com) 画布上做图与可视化思考 |
| **diagram** | 专业级 [draw.io](https://www.drawio.com) 图 —— 流程图、架构、UML、ER，支持流式渲染与手绘风格 |
| **illustrate** | AI 插画工坊 —— 在分行画布上生成和整理图像，也可以用相同构图对比一组吉祥物候选图 |
| **brand** | 品牌视觉系统 —— 定义品牌规范、核心资产（包括可任意缩放的 SVG 图标组和简单标志图形）与应用示例，导出分页 PDF 或 PNG 品牌手册，支持分享与部署，供后续使用方二次加工 |
| **remotion** | 用 Codex 或 Claude Code 编写 [Remotion](https://www.remotion.dev) 动画，实时预览、逐帧检查，通过 WebCodecs 导出 MP4/WebM |
| **gridboard** | 交互式仪表盘 —— 固定画布上的可拖拽磁贴网格，通过 `defineTile()` 协议定义 React 磁贴，浏览器端 JIT 编译 |
| **cosmos** | 把任何内容——代码、小说、研究、商业流程——投影成一张结构化的星图：让内在脉络以可交互图谱的方式显形。schema 与 dashboard 技术借鉴自 [Lum1104/Understand-Anything](https://github.com/Lum1104/Understand-Anything)（MIT） |
| **wordtaste** | 人机协作的中文长文写作 —— 计划落成逐字校验的 JSON，所有提示词由代码拼装、写手读到的中文全部出自人手（默认 OpenRouter sonnet 执笔，无 key 回落本机 CLI），逐段续写成文，换一个模型家族交叉检查，有限轮修复后由你把关收尾 |
| **bansho** | 板书式讲解 —— 用普通 Markdown 写一份讲稿，板子自己演出来：手写一笔一笔浮现，强调的地方变成手绘的圈和荧光，讲到哪就把图表和公式画到哪，还能像回看直播一样拖时间轴 |
| **eli5** | 把任何东西讲给任何人听 —— 同一个主题爬一架「受众阶梯」，从五岁孩子一路讲到随时待命的工程师，每一级都是单独一页，字号、用词、节奏全按读它的人来调。受众分级参考 [DreambigOu/ELI5](https://github.com/DreambigOu/ELI5)（MIT） |
| **plotwise** | 量身定制的学习片场 —— 用 MiniMax H3 Max 提前一场一场拍出来的剧情式课程：继续、走支线、或提问，每个知识点都由代码渲染的图、可查的引用和逐字核对的口播兜底 |
| **sprite** | 人物、动物、道具、图标、特效与抽象动画素材，按你要做的东西分成几条路线：从一个角色做出一整套游戏素材、让你自己的一张图动起来、给网页做一段循环动画，或者给 App 做个吉祥物。做游戏时：一整套动作先报总价再生成；一张朝向图加一段视频出 8 个方向（切帧前逐格对照原画检查朝向）；同一画风的道具；换装变体；从动作库或你自己的视频借动作（Kling Motion Control），或者保持动作逐帧换造型；按节拍分镜的自定义动作；过场动画；以及带骨骼、配好动作库动画的 3D 模型（Meshy）。角色只定一次（也可以直接用你的图），每个动作再从带着角色参考图生成的精灵图、在纯绿背景上拍的视频里取帧，或者直接生成一段动图（约 20 秒出图，逐帧已经对齐，最适合描边和赛璐璐风格的角色）：按人物实际画到的位置切帧，让脚踩在同一个点上（跳跃保留起跳高度），用解混合抠像去掉绿边，最后打包成 Phaser、PixiJS 直接能读的 `atlas.json` 或 Aseprite 格式的帧表。动作诊断只报告测量结果；可选的边缘保护透明度清理与最终 PNG／图集／GIF 对比会单独输出证据，不自动替换素材。一张静态图就能做出呼吸待机，不调用模型；像素画对齐到像素网格、锁定调色板，还能换出几套配色；四个朝向的角色可以镜像出另一侧，也可以单独画。界面循环动画导出 WebP、APNG、WebM 和 Lottie，任何动作都能导出 MP4、MOV、WebM、APNG、Lottie 或 PNG 序列，整个角色能导成一个 Rive 文件。空白工作区里可以直接打开 showcase 里的几个角色当示例，选中哪个才下载哪个。抠像、循环检测、像素网格、切帧和呼吸动画的方法移植自 [aldegad/sprite-gen](https://github.com/aldegad/sprite-gen) |
| **lucid** | 一场画面与程序之间的闭环 —— agent 先用图像生成把成品截图「梦」出来并锁死，再用 Three.js 静态场景一轮轮往那张图上追；每一轮都由一个没看过前情的评审按构图、光照、材质、细节打分，直到实时画面真的对上；素材阶梯上还有 Blender 与图生 3D。移植自 [achimala/dream-loop](https://github.com/achimala/dream-loop)（MIT） |
| **papercraft** | 任何题材都能做成立体纸艺世界 —— 印花卡纸在印花地面上沿折痕立起，移轴微距镜头俯看其中，阴影带着世界自己的颜色，折页动作克制，纸声轻柔。agent 在固定的 three.js 或 Canvas 2D 底座上写出世界；舞台实时播放，可逐帧拖动时钟（拖到哪一帧，导出的就是哪一帧），切换 16:9 / 9:16 / 1:1 / 4:5 画幅与黄金时刻 / 黄昏 / 夜晚光照，点一下画面就把那里的世界坐标交给 agent。导出在浏览器里把短片渲染成 MP4，纸声与配乐一并混入。移植自 [xikhar/papercraft](https://github.com/xikhar/papercraft)（MIT） |
| **backlot** | 片场 —— 从一个念头拍到成片：剧本、人物与场景设定、分镜画稿、3D 白模预演、模型渲染的镜头、台词与配乐；每一道工序都要你点头才进下一道。白模那一关先把空间、动作和运镜定死，再让视频模型在它之上把质感画出来。做法改编自 [modengsir/blender-video-workflows](https://github.com/modengsir/blender-video-workflows)（MIT） |
| **anime-series** | 动画单元剧：拍到第十集，主角还是那两个主角 —— 左边一面钉死的设定墙（角色、群体、场景、画风，各带设定图和锁定版本），右边一集一张桌子，镜头条同时是故事板、镜头表和时间轴。故事板宫格和 Seedance 视频的提示词都由脚本从设定集拼出来，不手写；成片抽帧后逐镜对照设定图检查，哪几秒跑偏就单独补拍那几秒，不用整集重拍。方法改编自 [10291124jcjc-dotcom/ai-anime-series](https://github.com/10291124jcjc-dotcom/ai-anime-series) |
| **sticker** | 一张照片或一个角色，做成一整套动态聊天表情 —— 角色先重画成一个扁平描边的表情形象，之后每一张表情都是照着这张图、由 GPT Image 2.6 一次画出的 GIF，字直接写在画里，外面一圈白色贴纸描边，深色聊天里也看得清。表情面板在浅色和深色聊天背景上播放每一次出图，需要时逐帧看，还能在聊天预览里看整套的实际效果。导出一次，每个平台要的东西就齐了：微信是 240 像素的 GIF 加封面、图标和横幅，Telegram 是 512 像素的 VP9 视频表情，LINE 是带主图和标签图的 APNG；每个平台一张按官方规范核对的检查清单，附上可以直接粘贴的上架文案和上传用的压缩包。花钱之前先确认形象的使用权；提交上架由你自己来 |
| **mode-maker** | 用 AI 做自定义 mode —— fork、Play 试跑、发布 |

> 每个 mode 独立版本号 —— 在 launcher 和 mode 市场处呈现，不在 README 里重复以避免与代码漂移。

> 其中少数几个随安装包一起发布，其余的第一次用到时才下载。launcher 的卡片上写着下载体积，点开就先取回来、再照常启动。哪些随包、哪些按需，是这一版发布的安排（`modes/distribution.json`），不是 mode 自己的属性 —— 一个 mode 在两边挪动，对使用的人来说没有任何差别。

各 mode 的图像工具统一通过 OpenRouter 使用 GPT Image 2.6：Flare 默认生图（包括参考图引导的新图生成），Sunburst 默认改图，两者都能直接出透明背景。`generate_image.mjs --model sunburst` 可升级生图模型；`edit_image.mjs` 默认使用 Sunburst。配置 OpenRouter API key 即可启用。sprite 和 sticker 的动图、brand 的 SVG 矢量素材走 fal.ai 上的 GPT Image 2.6；用到这两项，或者用到视频、语音、抠图、图生 3D 工具的 mode，还需要 fal.ai key。

## 第一次进项目时，Pneuma 会带着你走一遍

新建项目，Pneuma 会主动迎接你。一个隐藏的 `project-onboard` mode 会在你第一次进入空项目时自动启动 —— 它读你的 README、包清单、视觉资产，然后给你一份"发现报告"：项目是什么、里面有什么、下一步可以做的两件具体事情，每一件都能一键开始。

<p align="center">
  <img src="modes/project-onboard/viewer/illustrations/04-auto-discovery.png" alt="Pneuma 在读取一个新项目，证据卡正在被填出来" width="720" />
</p>

agent 干活的 30–60 秒里，loading 槽位会变成一段 10 帧的 carousel，把 Pneuma 的核心讲给你听 —— agent 在真实文件里做事、不同 mode 共用同一界面、多个会话共享同一个项目大脑。等报告渲染完，你脑子里已经有了地图。

如果你的项目几乎是空的（只有一个 `test.txt` 或一个 stub README），agent 会顺手画一张**见面礼**插画 —— 暮色里的天灯、笔记本上正被画出的星座 —— 再写一句符合你语气的问候。如果项目有内容但没有 logo，它会主动生成一张极简单 monogram 封面，免得 launcher 的项目卡老是显示点状字母占位符。这两件事都需要 OpenRouter API key 才会触发，没有的话报告照样出，只是少了那点小礼物。

想自己来？Create Project 对话框右侧有个 chevron，里面藏着 **"Create without discovery"** —— 你可以晚些再用 ProjectPanel 上的 **Re-discover** 触发同样的发现流程。

## 上手

### 桌面应用（推荐）

会话窗口和浏览器标签页会显示当前会话标题与项目名称，独立聊天窗口另带 “Chat” 标识。会话整理或重命名后，标题会自动更新，并优先保留手动命名。

Viewer 中以新窗口打开的链接会交给系统浏览器，包括本地预览 URL。会话、项目和导出入口仍使用桌面窗口；关闭预览链接不会终止对话。

其他应用可以用 `pneuma://session/<key>.<createdAt>` 打开这台电脑上已登记的 Skills 会话。会话正在运行时，会直接唤起原窗口。[会话链接格式](docs/reference/project-guide.md#desktop-window-navigation)

按平台下载最新 release：

| 平台 | 下载 |
|------|------|
| macOS（Apple Silicon） | [`.dmg`](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Windows x64 | [`.exe`](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Windows ARM64 | [`.exe`](https://github.com/pandazki/pneuma-skills/releases/latest) |
| Linux x64 | [`.AppImage`](https://github.com/pandazki/pneuma-skills/releases/latest) / [`.deb`](https://github.com/pandazki/pneuma-skills/releases/latest) |

桌面应用自带 Bun。安装 Agent CLI 前就可以浏览项目、只读打开已保存的会话和观看回放。开始编辑时，Pneuma 才会检查选中的 Claude Code、Codex 或 Moonshot Kimi 后端。

### 命令行

```bash
# 前置：Bun >= 1.3.14，及以下任一 CLI：Claude Code CLI / Codex CLI / Kimi CLI

# 打开 Launcher（市场化 UI）
bunx pneuma-skills

# 用一个全新工作区起一个 mode
bunx pneuma-skills slide --workspace ./my-first-pneuma-slide

# 启动期显式选后端
bunx pneuma-skills doc --backend claude-code

# 也可以直接用当前目录
bunx pneuma-skills doc
```

<details>
<summary><strong>从源码安装</strong></summary>

```bash
git clone https://github.com/pandazki/pneuma-skills.git
cd pneuma-skills
bun install
bun run dev doc --workspace ~/my-notes
```

</details>

## CLI 用法

```
pneuma-skills [mode] [options]

Modes:
  (无参数)                     打开 Launcher（市场化 UI）
  webcraft                     基于 Impeccable.style 的网页设计
  clipcraft                    AIGC 视频流水线
  kami                         纸张画布排版
  slide                        HTML 幻灯片
  doc                          带实时预览的 Markdown
  draw                         Excalidraw 画布
  diagram                      draw.io 图
  illustrate                   AI 插画工坊
  brand                        品牌视觉系统与应用示例
  remotion                     代码驱动的视频合成
  gridboard                    交互式磁贴仪表盘
  cosmos                       把任何内容投影成结构化星图
  wordtaste                    人机协作的中文长文写作
  bansho                       板书式讲解
  eli5                         把任何东西讲给任何人听
  plotwise                     量身定制的学习片场
  sprite                       游戏角色动作、让图动起来、界面循环动画与 Rive 吉祥物
  lucid                        梦出目标截图，用 Three.js 追着建
  backlot                      从一个念头拍到成片
  anime-series                 动画单元剧，拍到第十集角色也不走样
  sticker                      动态表情包，微信、Telegram、LINE 都能上架
  papercraft                   立体纸艺世界、模型与短片
  mode-maker                   用 AI 做自定义 mode
  evolve                       启动 Evolution Agent
  /path/to/mode                从本地目录加载
  github:user/repo             从 GitHub 加载
  https://...tar.gz            从 URL 加载

Options:
  --workspace <path>   工作区目录（默认：cwd）
  --port <number>      服务端口（默认：17996）
  --backend <type>     启动期选后端（claude-code | codex | kimi-cli）
  --project <path>     作为该项目的会话运行
  --session-id <id>    按 id 恢复一个项目内会话（与 --project 配合）
  --session-name <s>   自定义会话显示名
  --viewing            观看模式（不启动 agent，不装 skill）
  --no-open            不自动打开浏览器
  --no-prompt          跳过交互式提示
  --skip-skill         跳过 skill 安装（静默 resume）
  --debug              调试模式
  --dev                强制 dev 模式（Vite）

Environment:
  PNEUMA_WATCHER=native|chokidar   文件监听后端（默认：macOS 用 native，其余平台用 chokidar）

Subcommands:
  mode add <url>           安装远端 mode（单 mode → ~/.pneuma/modes/；library → ~/.pneuma/libraries/）
  mode list                列出 R2 上已发布的 mode
  mode publish             把当前工作区作为 mode 发布
  library init <name>      在本地初始化一个 mode library；--github user/repo 会建仓并推送
  library link <source>    源是 library 时，等价于 `mode add`
  library list             列出已链接的 library
  library sync <id>        从源刷新某个 library
  library publish <mode>   把本地 mode 复制进已链接的 library；--to <id> --push
  library push <id>        把 library 的本地克隆推到远端
  library unlink <id>      移除 library 及其本地克隆
  evolve <mode>            分析历史、提出 skill 改进
  plugin add <source>      安装插件（路径 / GitHub / URL）
  plugin list              列出内置 + 外部插件
  plugin remove <name>     卸载外部插件
  history export [--out]   把当前会话导出为可分享的 .tar.gz
  history share [--title]  导出 + 上传 R2，返回链接
  history open <path|url>  下载 / 准备一个 replay 包
  project add <path>       把已有项目登记进 session registry
  snapshot push / pull     上传 / 下载工作区快照
```

安装在 `~/.pneuma/modes/` 下的外部 mode 可以从最近会话重新打开。Viewer 依赖下载遇到临时网络错误时，Pneuma 最多尝试三次；持续失败会在预览区域显示原因和「重试加载预览」按钮。恢复过程中保留智能体会话和聊天草稿，始终开启 TLS 证书校验。

## 架构

```
┌─────────────────────────────────────────────────────────┐
│  Desktop / Launcher                                     │
│  浏览 → 发现 → 启动 → 恢复                              │
├─────────────────────────────────────────────────────────┤
│  Layer 4: Mode Protocol                                 │
│  ModeManifest —— skill + viewer 配置 + agent 偏好       │
├─────────────────────────────────────────────────────────┤
│  Layer 3: Content Viewer                                │
│  ViewerContract —— 渲染、选区、agent 可调用的 actions   │
├─────────────────────────────────────────────────────────┤
│  Layer 2: Agent Runtime                                 │
│  后端注册表 + 协议桥 + 标准化 session state             │
├─────────────────────────────────────────────────────────┤
│  Layer 1: Runtime Shell                                 │
│  HTTP / WebSocket / PTY / 文件监听 / 前端                │
└─────────────────────────────────────────────────────────┘
```

`core/types/` 里有三个核心契约：

| 契约 | 它的责任 | 拿来扩展... |
|------|------|------|
| **ModeManifest** | Skill、viewer 配置、agent 偏好、初始化种子 | 新 mode（mindmap、canvas 等） |
| **ViewerContract** | Preview 组件、上下文抽取、action 协议 | 自定义渲染器、视口跟踪 |
| **AgentBackend** | 启动、恢复、终止、能力声明 | 接其它 agent（Aider 之类） |

后端契约故意做了双层：

- **进程生命周期**：`AgentBackend` 负责启动、恢复、退出、能力声明
- **会话/UI 契约**：浏览器消费的是标准化的 session 状态（`backend_type` / `agent_capabilities` / `agent_version`），不直接看后端的协议细节

也就是说，后端特有的协议留在 `backends/<name>/`，UI 和大部分 server 代码只依赖一个稳定的 session 模型。

## 用户偏好

Pneuma 的 agent 记得你是谁。每个 mode 都自带一份偏好 skill，让 agent 持续维护一份关于你的画像：

```
~/.pneuma/preferences/
├── profile.md        ← 跨 mode：审美、语言、合作方式
├── mode-slide.md     ← slide 专属：版面密度、配色倾向、字体偏好
├── mode-webcraft.md  ← webcraft 专属：设计模式、组件偏好
└── ...
```

**怎么运作：**

- 在做设计或风格决定之前，agent 会先读你的偏好 —— 安静地，不问你
- 当它注意到一个稳定模式、或者你明确表态时，它会更新这些文件 —— 安静地，不通知你
- 硬约束（比如"绝对不要深色背景"）会被标成 **critical**，每次会话启动时自动注入到 prompt 里
- 文件末尾的 changelog 让 agent 可以做增量刷新，而不是每次重新分析全部历史

**三层理解：**

1. **可观察的** —— 语言、审美、合作方式（几次会话就能看出来）
2. **深层画像** —— 价值锚点、潜在模式、矛盾点（多次会话，需要证据）
3. **每个 mode 的** —— 在这个 mode 里的具体习惯，明确区分"用户陈述"和"agent 观察"

偏好文件是活文档 —— 整体重写，不是 append-only 日志。矛盾会被保留，不会被强行调和。所有内容都可删除。Agent 是在时间维度上慢慢搭建理解，不是在堆标签数据库。

**冷启动小窍门：** 如果你已经用 Claude Code 干过不少活，可以在任何 mode 里跟 agent 说："*把我所有的会话历史扫一遍，做一次完整的偏好刷新。*" agent 会扫过你过去的 Pneuma 会话，把模式和偏好抽出来，一次性给你画好画像 —— 你可能会被它注意到的东西惊到。Claude Code、Codex、Kimi 后端都支持。

## Projects (3.0)

Pneuma 支持在 session 之上的可选 Project 层 —— 用来锚定**一件正在进行的事**，让多个 mode 的多次会话围绕它展开，共享偏好和项目简报。

<p align="center">
  <img src="modes/project-onboard/viewer/illustrations/06-project-layer.png" alt="项目核心被多 mode session 环绕，所有人共享一个大脑" width="720" />
</p>

任何带 `<root>/.pneuma/project.json` 标记的目录就是一个项目。在项目内你可以：

- **在不同 mode 里跑多个 session**（doc + webcraft + kami + …），都指向同一个项目根，共享同一份 atlas 和 preferences
- **跨 mode 的 Smart Handoff** —— 选择目标 mode 和 agent 后端，由源 agent 准备交接简报；卡片展示意图、建议文件、关键决定和所选后端。确认后，新 session 使用该后端启动，并在启动指令中收到简报
- **项目级偏好**位于 `<root>/.pneuma/preferences/`，与全局 `~/.pneuma/preferences/` 正交 —— 两套都会注入到每个会话的启动 prompt
- **首次进入自动 onboarding**（见上方"[第一次进项目时](#第一次进项目时pneuma-会带着你走一遍)"）

不开项目（也就是 quick session）依然完整支持 —— project 层是**可选**的。从 launcher 的 "+ Create Project" 按钮新建。完整设计见 [`docs/archive/proposals/2026-04-27-pneuma-projects-design.md`](docs/archive/proposals/2026-04-27-pneuma-projects-design.md)（3.0 项目层）和 [`2026-04-28-handoff-tool-call.md`](docs/archive/proposals/2026-04-28-handoff-tool-call.md)（handoff 协议）。

## 技术栈

| 层 | 技术 |
|------|------|
| Runtime | [Bun](https://bun.sh) >= 1.3.14 |
| Server | [Hono](https://hono.dev) 4.7 |
| Frontend | React 19 + [Vite](https://vite.dev) 7 + [Tailwind CSS](https://tailwindcss.com) 4 + [Zustand](https://zustand.docs.pmnd.rs) 5 |
| Desktop | [Electron](https://www.electronjs.org) 41 + electron-builder + electron-updater |
| Terminal | [xterm.js](https://xtermjs.org) 6 + Bun 原生 PTY |
| 画布 | [Excalidraw](https://excalidraw.com) 0.18 |
| 图表 | [draw.io](https://www.drawio.com) viewer-static (CDN) + [rough.js](https://roughjs.com) 4.6 |
| 视频 | [Remotion](https://www.remotion.dev) 4.0 + @remotion/player + @babel/standalone |
| 节点画布 | [@xyflow/react](https://reactflow.dev) 12（Illustrate mode） |
| 文件监听 | 每个工作区根目录一个监听:macOS 用 Bun 的递归 `fs.watch`,Linux 与 Windows 用 [chokidar](https://github.com/paulmillr/chokidar) 5 |
| Agent | Claude Code CLI 走 stdio stream-json（`-p --input-format/--output-format stream-json`）；Codex CLI 走 app-server stdio JSON-RPC；Moonshot Kimi Code CLI 走 ACP JSON-RPC over stdio（`kimi acp`） |

## 后端模型

- 后端在启动时通过 `--backend` 或 launcher 弹窗一次性选定。
- 所选后端持久化到 `<workspace>/.pneuma/session.json` 与 `~/.pneuma/sessions.json`。
- 已有的工作区**锁定**到当时选的后端 —— Pneuma 会用同一个后端 resume，不允许中途切换。
- 前端按 session state 里的 `agent_capabilities` 做能力门控。Schedules、后端上报的会话费用统计等 Claude 独有能力对其它后端会自动隐藏。Mode 自身的素材费用（例如 Lucid 的 OpenRouter 图片回执）独立统计。
- Agent 正在工作时，只要当前后端支持 steering，排队中的用户消息就能直接加入这一轮，而不用先打断它。Claude Code 与 Codex 目前支持；Kimi 的 ACP 连接会禁用这个控件，不用“取消后重发”来近似模拟。

## 项目协作（Beta）

协作功能目前处于 Beta，首批支持 Webcraft。可分享工作区进行实时查看和反馈，
每个人仍保留自己的文件和私有 Agent 对话。

**设置 → 协作配置** 提供局域网、临时公网和自有域名的完整配置引导，检测本机
`cloudflared`，并可一键复制配置请求给 Claude Code 或 Codex。请求会带上随客户端
提供的操作说明；复制不会自动开启分享或发送 AI 消息。协作面板内也能打开同一份引导。

在 Project 内打开 Webcraft Session，点击 **Collaborate → Share**，填写姓名后选择
**Start collaboration**，默认使用局域网，再点击 **Share this workspace** 发布当前站点。
在 Share 中选择 **View only** 或 **Comment & chat** 并创建邀请；链接默认 1 小时后过期，
过期时间和链接管理可按需展开。通过 **Comments** 和 **Chat** 参与讨论；共享 viewer 支持
独立浏览、跟随、指针和定位批注。齿轮按钮打开 **Collaboration settings**，集中管理公网访问、
成员权限和引用；**Advanced** 中提供云端连接和重新连接控制。加入已有 Project 时，
可在 Share 中展开 **Join with a link**。管理员管理成员，只读成员不能修改共享状态；
访客链接只授予一个房间的访问权限。

分享期间，View、Select 和 Annotate 显示最近完整发布的快照，图片和样式也使用该版本；
本地修改发布完成后才会出现。**Edit locally** 切换到本地文件，暂停共享评论和实时指针、跟随，
返回 View、Select 或 Annotate 后恢复；访客仍可查看已发布的版本。已有讨论仍可发送给私有 AI。

按住 **Control** 并点击 viewer 中的元素即可开始评论，松开后恢复原来的工具。
评论引用会在可用时显示捕获的预览，点击即可定位并高亮目标。主持人的 Session 中，
**Send to AI** 会将聊天消息或整个评论线程挂到私有 Agent 输入框上方；可以追加说明，
也可以直接发送反馈。添加引用本身不会自动发给 Agent。

定位批注始终关联创建时捕获的版本。后续修改可能使原目标无法定位，不会自动将批注
重新锚定到新内容。升级时应保留原有 Project 和协作状态，让评论、聊天、成员、
邀请和引用继续可用。

本机托管的项目可以通过 **Collaboration settings → Public access** 同时提供局域网和公网入口。
默认使用免费的 Cloudflare 临时隧道，也可配置自己已有的命名隧道；本机需要安装 `cloudflared`。
公网可手动关闭，连续 10 分钟没有公网参与者连接时也会自动关闭，设置页面关闭后计时仍然有效，
服务重启后默认关闭。局域网访问继续保留。临时链接重新开启后会变化，Quick Tunnel 不保证可用性；
托管电脑和共享工作区仍需保持在线。
临时地址变化后，已加入的成员可将主持人提供的新项目 URL 粘贴到
**Collaboration settings → Advanced → Reconnect to Project**，继续使用原有身份和工作区。

**Collaboration settings → References** 将其他工作区的发布地址和版本固定下来。
打开引用仍需当前访问权限和源主持人在线；
**Import a local copy** 会明确创建带来源信息的本地副本，供自己的 Agent 继续处理。
主持人的 Session 页面和同步服务必须同时在线；断线后参与者需要主动重新加入，项目里的其他房间可继续在线。

首批支持 Webcraft，局域网与云端使用同一个 mode viewer 和协作协议。
云端目前需要独立配置 Cloudflare 部署，并使用预先发放的成员凭证；尚不包含账号登录和托管 SaaS 服务。
契约见[协作服务说明](docs/reference/project-collaboration-authority.md)和[导入行为](docs/reference/collaboration-reference-import.md)。
独立的 `bun run dev:collab`、`dev:collab:cloud` 实验入口仍保留，配置和测量方法见
[实验说明](docs/reference/project-collaboration-experiment.md)。

## 用 Claude Code 或 Codex 开发

在任一 Harness 中打开仓库，从 [AGENTS.md](AGENTS.md) 开始。
两边读取同一份领域规则与 [.agents/skills/](.agents/skills/) 中的开发流程。
Claude 保留 `/create-mode`、`/dev-workflow`、`/bump`、`/showcase`、`/create-adr`；
Codex 对应使用 `$create-mode`、`$dev-workflow`、`$bump`、`$showcase`、`$create-adr`，
也可从 `/skills` 选择。

修改指导文件后运行 `bun run check:guidance`，检查元数据、共享入口和启动指令体积。
架构详情放在 [Project Guide](docs/reference/project-guide.md)，按任务需要读取。

`bun run test` 运行普通检查，默认不跑耗时的媒体流水线和真实后端调用。
发布使用 `bun run test:release`，根据上次发布以来的改动选择公共检查和相关 mode；
加 `--dry-run` 可先查看选择结果。媒体流水线可单独运行
`bun run test:media --timeout 60000`，所有层级可用
`bun run test:all --timeout 60000`。选择规则和保守回退条件见
[测试规则](.claude/rules/testing.md)。

## License

[MIT](LICENSE)
