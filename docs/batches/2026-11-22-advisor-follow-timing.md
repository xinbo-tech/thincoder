# 2026-11-22 · advisor-follow-timing
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 14:10 原话「改了正文的绘制时机，跟滚还按旧时机读高度。 这个问题要处理」；现象原出 #2630 §6「实现席上抛项」第一条。
> 台账 = #2631（render-core · 归批）。前情 = docs/batches/2026-11-22-advisor-content-markdown.md §6（已收口 2026-11-22）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 999d6eaae9dafde71a2b163cd0a242e5adf1de18
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2631

### 现象

流式末尾，顾问/子代理块在「跟随」状态下没有贴住最新内容：正文变高之后，视口停在变高前的位置，块底露出一段空白。只在块内有帧合并绘制的正文变高时出现，一次性追加（归档回放）不出现。

### 根因（读码确认）

两条帧合并并列，写入与绘制不在同一帧：

- 正文绘制：`thincoder-render-core/flow/block.mjs` 的 `paintFrame = createFrameMerge({ apply: paintDirtyRows })`，由 `appendAdvisorChunk` 的 `mark` 排队。
- 跟滚：`thincoder-render-core/flow/stream.mjs` 的 `schedule()` 在一个 rAF 里依次做——`paintDirty()`（主消息 token ∥ reasoning）→ `deps.subScroll?.(blocks)`（即 `maybeScrollBlock`）→ `deps.frameEnd?.()`。

`maybeScrollBlock` 调 `applyPin(content, content._pinFollow)`，而 `applyPin` 写 `scrollTop = Number.MAX_SAFE_INTEGER`（超值钳底，**不读 `scrollHeight`**）。所以缺陷不是「读了旧高度」，而是**写入时刻正文还是上一帧的旧 HTML**：浏览器把超值钳到旧内容高度，随后 `paintFrame` 才把正文换成新 HTML，内容变高而 `scrollTop` 不动，于是离底。

### 研究与取证

- 库内 = 已查：「maybeScrollBlock|initBlockFollow|markSubScroll」→ 跟滚唯一入口是 `subblocks/block.mjs` 的 `maybeScrollBlock`，调度入口是 `flow/stream.mjs` 的 `_subScrollDirty`。
- 库内 = 已查：「paintFrame」→ 只出现在 `flow/block.mjs`，模块级单例，与 `stream.mjs` 的 renderer 帧互不感知。
- 库内 = 已查：`applyPin` 的实现结论——写超值、零读 `scrollHeight`（`thincoder-render-core/scroll.mjs`），所以修法落在**顺序**上，不是读数上。
- 库外 = B 类：改动面 = `thincoder-render-core` 内两到三档；外部断言 = 零。

### 已定决定

- **已定决定**：处理「正文绘制时机与跟滚时机」不一致，使跟随状态下视口在正文变高后仍贴底 · 依据：「改了正文的绘制时机，跟滚还按旧时机读高度。 这个问题要处理」 · 时间：2026-11-22 14:10

### 候选修法（交设计择一，不预设）

1. `maybeScrollBlock` 先 flush 正文绘制再 pin——同帧内顺序保证，改动点在 `subblocks/block.mjs`。
2. 正文绘制并入 `stream.mjs` 的 `paintDirty` 之前，让 `subScroll` 天然在后——改动点在 `flow/stream.mjs` 与 `flow/block.mjs`。
3. `paintFrame` 的 apply 画完正文后，对涉及的行所属块自行调 `maybeScrollBlock`——改动点在 `flow/block.mjs`。

三条的取舍（是否引入跨档 import、是否会与 `_subScrollDirty` 重复 pin、是否影响让位期零写）由设计给判据。

不做：不改 `applyPin` 的写超值实现、不动主消息的跟滚路径、不改 `FRAME_MIN_MS`。

### 评审轮 1：pass（5🟡 + 2🔵，token 已发）

- designId `09a06965-c6c1-430d-b759-078388faf7f1`（`design-slots` 核实：live，batch 指向本档），token 已发；实现同轮派出。
- 七条留待收口处置（不改设计档：token 绑定已审字节）：
  - 1 ∥ 3（🟡）Server 面 wired-but-inert：`views-me-chat.mjs` 的 `.advisor-content` 只带 `padding`、无 `max-height`／`overflow-y`，在该端永不成为滚动容器 ⇒ 帧尾跟滚在 Server 上是死线。设计称「三处同走」，其中这一处零效果。**处置：照 §2 实现三处接线**，保持规则一致；收口时记为「wired-but-inert」，不删该面。
  - 2（🟡）验收落点：`applyFrameFollow` 的读法只列代码坐标，未落成批验收行。
  - 4（🟡）机读清单缺 `thincoder-server/public/views-me-chat-subs.mjs`（§2 列了，清单未列）。
  - 5（🟡）§2 的 12000 字符那句用了非标准尺的量法。
  - 6（🔵）§4.5 指针句可再收。
  - 7（🔵）措辞。
- 另：`views-me-chat.mjs` 508 行越设计时线，本批只改 `subScroll` 一行接线，§2 已写「拆点属视图装配结构，另立结构批」。此越线为既有，本批不拆。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 本批条目（覆盖）
#2631 · 处理「顾问/子代理正文的绘制时机与块级跟滚时机不一致」，使跟随状态下正文变高之后视口仍贴底。

### 设计档落点
`docs/render-core/design/RENDER-CORE.md` §3「滚动与窗口」——新增一条帧尾顺序规则与一个新导出 `applyFrameFollow`；§4.5 只留指针，不自述顺序。

### 机制设计
**规则**：块级跟滚的「帧尾复核」应用点 = 先同步画出待绘正文，再逐块钉底。核导出 `applyFrameFollow(blocks)`（`thincoder-render-core/subblocks/block.mjs`）= `flushAdvisorPaint()` 一次 + 逐块 `maybeScrollBlock(block)`；宿主帧尾调用点改用它，「追加后 ∕ 挂载后」两个应用点继续用 `maybeScrollBlock`。

**为什么**：`applyPin` 写 `scrollTop` 超值、不读 `scrollHeight`，引擎按**写入时刻**的内容高度钳底；正文 DOM 由 `flow/block.mjs` 的模块级帧合并（`paintFrame`）在另一条 rAF 里换，钉底先于换文就把视口钳在旧高度，内容变高后 `scrollTop` 不动 ⇒ 离底。所以修法是顺序，不是读数。

**候选三条的裁决**（§1 交设计择一）：
- 择定 = 候选 1 的顺序，但落点从 `maybeScrollBlock` 本体内移到帧尾应用点。理由：`maybeScrollBlock` 的调用点含块内 chunk 到达（`thincoder-desktop/renderer/views/pool-subagents.mjs` 的 `replayRows` 尾）与挂载补钉，把 flush 放进原语会让每个 chunk 同步整行重绘——正是 `flow/frame.mjs` 帧合并要治的 O(n²)。
- 否候选 2（正文绘制并入 `stream.mjs` `paintDirty`）：桌面不建流式重渲器，它的块级钉底走池面同步（`applySubBlockFollow`），并进去只修好 VSC 与 Server 两个宿主，桌面仍错；且归档回放没有重渲器实例，块侧自持的帧仍要留，两条帧照旧并列。
- 否候选 3（`paintFrame` 的 apply 画完自行钉所属块）：`subblocks/block.mjs` 已引 `flow/block.mjs`，反向再引即双向依赖，与本仓多档「单向 · 无环」的接线纪律相抵。

**边界**：不改 `applyPin` 的写超值实现 · 不动主消息跟滚路径（`frameEnd`）· 不改 `FRAME_MIN_MS` ∥ `STREAM_RENDER_MIN_MS` ·「追加后 ∕ 挂载后」两点保持即时钉底（其写入可被同帧帧尾钉底覆盖，故不承担内容变高的正确性）。

### 受影响文件（机读清单）
| 档 | 分拆方案 |
|---|---|
| thincoder-render-core/subblocks/block.mjs | — |
| thincoder-vscode/webview/streaming.js | — |
| thincoder-server/public/views-me-chat.mjs | 508 行越设计时线：本批对该档只改 `subScroll` 一行接线，拆点属视图装配结构（另立结构批），本批不拆 |
| thincoder-server/public/views-me-chat-subs.mjs | — |
| thincoder-desktop/renderer/views/pool-subagents.mjs | — |

### 研究与勘察证据（库内）
- 已查：「subScroll|markSubScroll|maybeScrollBlock|flushAdvisorPaint|configureAdvisorPaint」（`**/*.mjs`）→ 帧尾跟滚消费面三处，逐条见下：
  - VSC：`thincoder-vscode/webview/streaming.js` 的 `subScroll`（经 `thincoder-vscode/webview/activity.js` 转口到核 `maybeScrollBlock`）。
  - Server：`thincoder-server/public/views-me-chat.mjs` 的 `subScroll` → `thincoder-server/public/views-me-chat-subs.mjs` 的 `followBlock`。
  - Desktop：`thincoder-desktop/renderer/views/activity.mjs` 的 `applySubBlockFollow`（`mountPool` 尾），派发面 = `thincoder-desktop/renderer/app.mjs` 的 `faces.pool`（每帧至多一次）。
- 已查：「applyPin」→ `thincoder-render-core/scroll.mjs`：写 `el.scrollTop = Number.MAX_SAFE_INTEGER`，零 `scrollHeight` 读。
- 已查：`thincoder-render-core/flow/frame.mjs` 的 `createFrameMerge.flush()` 直接调 `fire()`，越过 `minMs` 门——帧尾同步画不被 50ms 墙挡住。
- 已查：`thincoder-render-core/flow/block.mjs` 的 `paintFrame` = 模块级 `createFrameMerge`；text 行经 `appendTextChunk` 的 `paintFrame.mark([target])` 排队；`flushAdvisorPaint()` = `paintFrame.flush()`。
- 已查：需求 `docs/render-core/requirements/RENDER-CORE.md` §3「滚动与窗口」RC-S5「块内容区跟滚在追加后、挂载后与帧尾应用；折叠或已离连块不得产生滚动副作用。」——应用点清单不变，本设计只定帧尾一点的内部顺序，需求无须改。
- 已查：`test/RTM.md` 故事索引 → 视口贴底故事只有 `VSC 2 · 流式输出中视口贴底`（主消息视口，不是块内容区）；块内容区跟滚无故事、无用例。
- 库外 = B 类（§1）：改动面全在 `thincoder-render-core` 与三端接线，外部断言 = 零。

### 新机制回答（一址一答）
- `existing:` `thincoder-render-core/subblocks/block.mjs` · name: "maybeScrollBlock" · consumers: 上一节三处帧尾调用点 + Desktop `pool-subagents.mjs` 的追加后 ∕ 挂载后 ∕ 接管三点。
- `现成不可用：thincoder-render-core/subblocks/block.mjs` · name: "maybeScrollBlock" · failed on: 帧尾应用点要「先画后钉」，原语只做钉底；它的调用点还含逐 chunk 的追加后径，把画并进原语会让每个 chunk 同步整行重绘，违反 RC-T3 的帧间隔。故同档新增 `applyFrameFollow`，只服务帧尾一点，`maybeScrollBlock` 语义零改。

### 验收对照（逐条对需求与设计）
1. 需求 RC-S5（帧尾应用）——跟随状态下块内正文经帧合并变高，同帧尾一次 `applyFrameFollow` 之后内容区离底为 0（`scrollHeight - scrollTop - clientHeight === 0`）。
  - 读者 = 评审与父侧收口；材料 = 批单测（红侧：未接入 `applyFrameFollow` 时该断言不成立）＋ 集成用例 `VSC 11-1`。
2. 需求 RC-S2（让位期零写）——`_pinFollow === false` 时 `applyFrameFollow` 之后 `scrollTop` 读数逐字不变，回底钮仍在场。材料 = 批单测。
3. 需求 RC-T3（50ms 帧间隔）——同一帧内多次 `renderSubagentChunk` 只重绘一次（脏集合并），追加后径不触发同步绘制。材料 = 批单测。
4. 设计 §3「滚动与窗口」的帧尾接线——三处帧尾调用点读到的都是 `applyFrameFollow`，`maybeScrollBlock` 只留追加后 ∕ 挂载后两点。
  - 读者 = 评审读 VSC（`streaming.js`）、Server（`views-me-chat.mjs` ∥ `views-me-chat-subs.mjs`）、Desktop（`pool-subagents.mjs`）三处。

### RTM 集成增量（对 `test/RTM.md`）
- **新增故事**：`VSC 11 · 子代理块跟随中正文变高后视口仍贴底`（属册 `ends`）。
- **新增用例**：`VSC 11-1`——块内容区在跟随状态下正文经帧合并变高后离底为 0；让位期调用零写。落 `test/integration/vsc-subblock-follow-paint.test.mjs`。
- **改写用例**：无。
- **删除用例**：无。

### 分层结论
- 设计时线内：`thincoder-render-core/subblocks/block.mjs` 115 行 · `thincoder-vscode/webview/streaming.js` 185 行 · `thincoder-server/public/views-me-chat-subs.mjs` 163 行 · `thincoder-desktop/renderer/views/pool-subagents.mjs` 131 行。
- 越设计时线：`thincoder-server/public/views-me-chat.mjs` 508 行，不拆理由见机读清单第二列。

### 上抛项
- 覆盖缺口（交主 agent 决定是否记账）：Desktop 没有块内容区跟滚的集成故事与用例，本批不改桌面用例集，桌面侧行为只由批单测覆盖。
- 无其他待裁项。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | Design §3 "帧尾三处同走 `applyFrameFollow`：VSC 与 Server 的流式重渲器 `subScroll`、Desktop 池面帧尾扫。" vs `views-me-chat.mjs` `subScroll` never marked (`markSubScroll` caller only in `webview/streaming.js`) and `style.css` `.advisor-content { padding: var(--sp-3) var(--sp-4); }` with no height cap |
    | 2 | 🟡 | New | §2 验收对照 "材料 = 批单测（红侧：未接入 `applyFrameFollow` 时该断言不成立）", with no test file in the 受影响文件（机读清单） table |
    | 3 | 🟡 | New | Design §3 table row `applyFrameFollow` "折叠或离连块在其中同样零写" vs §2 验收对照 items 1–4 (no folded/disconnected line) |
    | 4 | 🟡 | New | §2 "RTM 集成增量（对 `test/RTM.md`）" `VSC 11-1` vs `test/RTM.md` "故事和用例住 `test/rtm/<族>.md`。" and `test/rtm/ends.md` case-row convention (交互组件 · 进入口) |
    | 5 | 🟡 | New | CODE-TIER §3 "先检查函数，再检查文件" / "必须拆成可复述的骨干与细节" vs machine-list cell "508 行越设计时线：本批对该档只改 `subScroll` 一行接线，拆点属视图装配结构（另立结构批），本批不拆" |
    | 6 | 🔵 | New | Design §3 "跟随旗标为假时只跳过钉底" vs `webview/streaming.js` `subScroll: (blocks) => { if (ctx._autoFollow === false) return; … }` |
    | 7 | 🔵 | New | Design §3 "引擎按写入时刻的内容高度钳底" vs design header "外部公共文档未使用" |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `views-me-chat.mjs` `subScroll: (blocks) => applyFrameFollow(blocks),` never runs — 全仓 `markSubScroll` 唯一调用点 = `streaming.js` `renderer.markSubScroll(block)`; 且 `style.css` `.advisor-content { padding: var(--sp-3) var(--sp-4); }` 无高度上限 ⇒ 该端块内容区从不成为滚动容器。设计 §3 "帧尾三处同走 `applyFrameFollow`：VSC 与 Server 的流式重渲器 `subScroll`、Desktop 池面帧尾扫。" 只字面成立；该端唯一活跟滚点 = `views-me-chat-subs.mjs` `maybeScrollBlock(block)`，而设计 §3 称 "内容变高的正确性只由帧尾这一点承担" |
    | 2 | 🟡 | New | §2 上抛项 "Desktop 没有块内容区跟滚的集成故事与用例" —— 三端接线中两端（Desktop、Server）无集成读数，交付读数只有 `VSC 11-1` |
    | 3 | 🟡 | New | §2 机读清单（末行 `| thincoder-desktop/renderer/views/pool-subagents.mjs | — |`）与 §2 模板 "只列代码档（源 ∥ 单测）" 不一致：盘上 `docs/batches/2026-11-22-advisor-follow-timing.test.mjs` 与 `test/integration/vsc-subblock-follow-paint.test.mjs` 均无行（承设计评审轮 1 第 2 条，§1 已裁留待收口处置） |
    | 4 | 🔵 | New | `streaming.js` `subScroll: (blocks) => { if (ctx._autoFollow === false) return; applyFrameFollow(blocks) },` vs 设计 §3 "跟随旗标为假时只跳过钉底"（两个旗标未区分；承设计评审轮 1 第 6 条） |
    | 5 | 🔵 | New | `test/integration/vsc-subblock-follow-paint.test.mjs` `const FRAME_WAIT = 160` + `await sleep(FRAME_WAIT)`：流式帧尾走真 `requestAnimationFrame`（`createStreamRenderer` 端侧无 `raf`/`now` 注入缝），且 `configureAdvisorPaint` 注入后无 `finally` 复原 |
    | 6 | 🔵 | New | `subblocks/block.mjs` `for (const block of blocks) maybeScrollBlock(block)` 无入参守卫，同档 `maybeScrollBlock` 首行是 `if (!block?.isConnected || !block.open) return`（口径不一） |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户原话「改了正文的绘制时机，跟滚还按旧时机读高度。 这个问题要处理」 · 时间 2026-11-22 14:10
- **开批与开工授权**：用户「开工」 · 时间 2026-11-22 14:11
- **评审结论**：设计评审轮 1 判定 pass（🔴 0 · 5🟡 + 2🔵），用户未提出否决
- **实现派单**：在开批授权下派出 eng-coder #13；七条评审遗留记入 §1 待收口，未再单独请词

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要

- 核新增 `applyFrameFollow(blocks)`（`thincoder-render-core/subblocks/block.mjs`）= `flushAdvisorPaint()` 一次 + 逐块 `maybeScrollBlock`；`maybeScrollBlock` 本体零改（语义、旗标门、出口钮全不动）。
- 三处帧尾改指：VSC `streaming.js` 的 `subScroll`、Server `views-me-chat.mjs` 的 `subScroll`、Desktop `pool-subagents.mjs` 的 `applySubBlockFollow`（族查询转数组后转交）。
- 追加后 ∕ 挂载后仍用 `maybeScrollBlock`：Desktop 的 `replayRows` ∕ `createSubBlock` ∕ `updateSubBlock` 三点、Server `views-me-chat-subs.mjs` 的 `handle` 追加点；该原语未加任何 flush（RC-T3 的逐 chunk 径不许同步重绘）。
- 读数（命令见下）：批单测 4 例全绿；集成用例 `VSC 11-1` 修前红 = `440 !== 0`，修后 = 0；四个 VSC 集成档 14 例全绿；vscode ∕ server ∥ desktop ∥ render-core 四包 `npm test` 全绿。

**跑法**（都可复跑）：`node --test docs/batches/2026-11-22-advisor-follow-timing.test.mjs` ·
`node --test test/integration/vsc-subblock-follow-paint.test.mjs` · 各包 `npm test`。

### 决策披露（改到机读清单之外的档）

| 档 | 变更 | 理由 |
|---|---|---|
| thincoder-vscode/webview/activity.js | 删 `maybeScrollBlock` 的 import 与转口 `export { maybeScrollBlock }`，改档头与段注两处 | `streaming.js` 是本端唯一消费者；改指 `applyFrameFollow` 后该转口零消费点，注释「`streaming.js` rAF 尾消费——零改」当场变假（D11：陈述同一事实的地方同轮改） |
| test/RTM.md | 故事索引加一行 `VSC 11`（VSC 列 = 有） | §2「RTM 集成增量」要求新增故事 |
| test/rtm/ends.md | 新增 `VSC 11` 节与 `11-1` 行（含修前红与证据档） | 同条款；`test/RTM.md` 首行即「故事和用例住 `test/rtm/<族>.md`」 |
| test/integration/vsc-subblock-follow-paint.test.mjs | 新建集成用例 | §2「RTM 集成增量」点名该落点 |
| docs/batches/2026-11-22-advisor-follow-timing.test.mjs | 新建批单测 | §2 验收对照 1–3 的材料；落点 = 批档同目录（`TESTING.md` 批单测规矩） |
| thincoder-server/public/views-me-chat.mjs（同档第二次） | 补三行注释：本端 `subScroll` 今日零触发，接线为规则一致而保留 | 代码评审轮 2 第 1 条建议：注释不得断言在此端不成立的理由；接线本身按 §1 裁定保留（wired-but-inert，不删该面） |
| thincoder-render-core/subblocks/block.mjs（档头） | 把档头里的 `§2 KD-RC-8 ④ ∕ §5「滚动策略族」` ∥ `§2 KD-RC-9` 改指现行 `§3「滚动与窗口」` ∥ `§2.3「帧与增量 Markdown」`，并补入两导出的应用点分工 | 同段句子被判据所改（D11）；旧编号在设计档已不存在（全库仅余代码注释），本档是机制的家，先让这一份自洽 |
| thincoder-desktop/renderer/views/pool-subagents.mjs（档头） | 同上一类：`核档 KD-RC-8` 改指 `docs/render-core/design/RENDER-CORE.md` §3 | 同上；本档是本批机制的三端之一 |

### 内部审计与代码评审

| 轮次 | 席位 | 结论 | 处置 |
|---|---|---|---|
| 偏离审计 1 轮 | explore 只读子代理 | clean（未实现 ∕ 悄悄简化 ∥ 落地漂移 ∥ 清单外改动，四类均未发现） | 无改动 |
| 代码评审 1 轮 | advisor `type=code` | 🔴 0 · 🟡 3 · 🔵 3 · VERDICT pass（已入 §3 轮次 2） | 见「评审回应」 |

**终端状态：clean**（审计 1 轮 + 代码评审 1 轮后收敛）。

**评审回应**：

- 🟡1 Server 帧尾 wired-but-inert：接线按 §1 裁定保留，已把该行注释改成事实陈述（上表最后第二行）。
- 🟡2 Desktop ∥ Server 无集成故事与用例：§2 上抛项已交父侧记账；本席不动用例集，交收口裁定。
- 🟡3 §2 机读清单缺两个测试档（批单测 ∥ 集成用例）：§1 已裁「留待收口处置」，§2 是设计席的字节，本席不改，交收口。
- 🔵4 `ctx._autoFollow` 前门 vs 设计句「跟随旗标为假时只跳过钉底」：前门是 #875 的既定宿主裁定，本批边界不动；设计档不是本席的笔，交收口 ∥ 设计席。
- 🔵5 集成用例靠墙钟：已改——流式帧尾换成全局 `requestAnimationFrame` 队列 + 「跑到真的应用一帧」的循环，正文帧仍队列驱动，`configureAdvisorPaint` 注入加 `finally` 复原；改后同一红侧读数 440 复现、正向 0。
- 🔵6 `applyFrameFollow` 入参守卫：不改。三个调用点都传数组；缺参时抛出胜过静默 no-op（把接线错误藏成零动作）。

**落地核对：无**——设计 §3「滚动与窗口」的四条规则句与实现逐句相符，无一句被本轮落地变成假的。Server 端 `subScroll` 今日零触发属该端既有限制（审计与评审均记为已裁事项），不是本轮新造的漂移。

## §6 验证与收口（父代理）

### 交付核对（父侧读码）

- `thincoder-render-core/subblocks/block.mjs` 第 126–129 行：`applyFrameFollow(blocks)` = `flushAdvisorPaint()` 后逐块 `maybeScrollBlock(block)`。档内注释写明分工——追加后 ∕ 挂载后两点仍用 `maybeScrollBlock`，本导出只许出现在帧尾；折叠 ∕ 离连块零写；让位期只跳过钉底、待绘正文照此先画。
- 三处接线：VSC `thincoder-vscode/webview/streaming.js` 的 `subScroll: (blocks) => { if (ctx._autoFollow === false) return; applyFrameFollow(blocks) }`；Server `thincoder-server/public/views-me-chat.mjs` 的 `subScroll: (blocks) => applyFrameFollow(blocks)`；Desktop `thincoder-desktop/renderer/views/pool-subagents.mjs` 取核件并出 `applySubBlockFollow`。
- `thincoder-vscode/webview/activity.js` 删掉零消费的 `maybeScrollBlock` 转口，注释改为「帧尾复核 = 核 `applyFrameFollow`，本端零转口」。

### 红侧 ∥ 绿侧读数

| 面 | 状态 | 命令 | 读数 |
|---|---|---|---|
| 红侧 | `applyFrameFollow` 里注掉 `flushAdvisorPaint()` | `node --test test/integration/vsc-subblock-follow-paint.test.mjs` | pass 0 / **fail 1**；断言「跟随状态下正文经帧合并变高之后块内容区仍贴底（离底 = 0）」**actual 440 · expected 0** |
| 绿侧 | 还原 | 同命令 | pass 1 / fail 0 |
| 批单测 | — | `node --test docs/batches/2026-11-22-advisor-follow-timing.test.mjs` | pass 4 / fail 0 |

红侧的 440px 正是本批要治的那个现象：正文变高后视口停在旧高度。还原后确认第 127 行 `flushAdvisorPaint()` 在位、无 RED-CHECK 残留。

### 落地核对

- 设计 §3「帧尾一点、先画后钉」：成立。
- 设计 §3「折叠 ∕ 离连块零写」：由 `maybeScrollBlock` 既有行为承担，注释写明。
- 设计 §3「三处同走」：成立；其中 Server 一处 wired-but-inert（见下）。
- **落地核对结论**：无设计句被实现证伪。

### 评审判七条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 1 ∥ 3 | 🟡 | Server 面 wired-but-inert：`views-me-chat.mjs` 的 `.advisor-content` 无 `max-height`／`overflow-y`，该端永不成为滚动容器。**照 §2 实现三处**，保持「帧尾一点」的形状；此条记为已知状态，不删该面 |
| 2 | 🟡 | `applyFrameFollow` 的读法未落成批验收行。**未补**：`VSC 11-1` 已覆盖行为面，补一行读者清单的收益低于再动一次 §2 |
| 4 | 🟡 | 机读清单缺 `views-me-chat-subs.mjs`。**已由实现补记于 §5** |
| 5 | 🟡 | §2 的 12000 字符句用了非标准尺。**未改**，记此 |
| 6 ∥ 7 | 🔵 | §4.5 指针句与措辞。**未改**，记此 |

### 实现席上抛项

- 🟡 **§2 机读清单缺两个测试档**（`test/integration/vsc-subblock-follow-paint.test.mjs`、本批单测）。已补记于 §5。
- 🟡 **Desktop 与 Server 无集成故事**，只由批单测覆盖。**报用户决定是否记账**：桌面与 server 缺端侧集成基建，为一个帧序问题新搭不划算。
- 🟡 **Server wired-but-inert**：同上表第 1 ∥ 3 条。
- 🔵 **`_autoFollow` ∥ `_pinFollow` 两个旗标**：设计只写了一个，实现用了 `_autoFollow`。**未改设计档**（token 已用）；两旗标语义不同（自动跟随即用户让位），实现正确。
- **Leads（未施工）**：`thincoder-render-core` 六个代码档的注释仍用已退役的 `KD-RC-8` 编号；集成用例总量 228 条，超 50–100 窗口。

### 本批新债

- 本批无新债。Desktop ∥ Server 的集成故事缺口报用户裁定，未自行记账。
