# 2026-11-28 · status-usage-refresh
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户报告 2026-11-28：「thincoder cli 状态行里的上下行流量和缓存命中率更新不是事实的，希望每个 turn 模型返回数据以后就及时更新。」。
> 台账 = #55（TUI · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 46833622a8a7a8f1cf1d48463c84653753c30ecc
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本批条目

- 状态行 usage 段（↑prompt ↓completion 与 cache hit%）的刷新点：从「别的可见事件顺带重绘」改为「每个模型响应后即排一帧」。
- 未做：不修改计数口径（子代理用量仍记在各自 agent 的 `_cacheHitTokens` 上，不进主状态行）。本批只动刷新点。

## 关键判据（机械读数详 §5）

- `onUsage` 回调内 `scheduleRender()` 被调用（spy 读数：一次响应 = 一次排帧）。
- 既有状态行用例零回归：`context-window-derivation` / `context-percent-calibrated` / `session-machine-line-restore` 与新增用例合计 9 pass / 0 fail。

**授权**：用户 2026-11-28 23:01 普通对话下令（AUTO 模式），无批级授权行。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 2. 设计与微步

**判据（真值面）**

1. `thincoder-cli/src/tui/tool-events.mjs` 的 `onUsage`：累加四类 token 后调 `scheduleRender()`。回调拿到的是 `turn-face.mjs` 注入的排帧口（`scheduleRender: render`），不是直接写屏；`render-loop.mjs` 的 16ms 行 diff 照旧。
2. `docs/cli/design/TUI.md` §4「状态栏与活动」：明写 usage 段刷新点 = 每模型响应后一帧，并写清旧行为的失效路径。

**微步**

| # | 做 | 读数 |
|---|---|---|
| 1 | `onUsage` 接排帧口 | spy：一次响应一次排帧，两次响应两次 |
| 2 | 状态行既有用例复跑 | 4 套 9 pass / 0 fail |
| 3 | TUI.md §4 补刷新节奏 + 文档门 | `doc_check mode=gate` PASS |

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-cli/src/tui/tool-events.mjs` | 增量 6 行（累加后 `scheduleRender()` + 4 行注释）；501 行，仍在硬限口径内 |
| `test/integration/status-usage-refresh.test.mjs` | 新增单元用例 2 条，随批档用毕即删（`docs/core/design/TESTING.md` §3.5） |
| `docs/cli/design/TUI.md` §4 | 补刷新节奏两段（旧行为失效路径 + 排帧口名） |

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/cli/design/TUI.md` §4「usage 段的刷新点」句「回合结束后 ticker 已停，最后一次用量可能永不上屏」与实现不符：旧行为已有 1s ticker（`agent-turn.mjs` 的 `if (state.processing || subRunning()) render()`）与回合收尾 `render()` 兜底，滞后 ≤1 拍。改述为「最多滞后一个 ticker 拍」，删「永不上屏」。 |
| 2 | 🟡 must fix before approval | New | `test/integration/status-usage-refresh.test.mjs` 落在常驻收集面：`test/run.mjs` 报头「`docs/batches/`、`node --test <档>` 直达，不进本收集面，也不进任何门（F5）」；`TESTING.md` §2「单元测试是批次本地文件，用毕即删，不进入常驻集合。」；`batch-unit-test-gate.mjs` 选档形「本批单元测试档的形态（§3.1 ①：`docs/batches/*.test.mjs`）」且只扫批档所在目录。移到 `docs/batches/2026-11-28-status-usage-refresh.test.mjs` 名下（或收口前删除）；留在 `test/integration/` 则进 `npm test` 收集面，且收口门看不见它。 |
| 3 | 🔵 | New | `TUI.md` §4「排帧口是 `render-loop.mjs` 的 `scheduleRender`（行 diff、16ms 节流）」∥ `turn-face.mjs` 的 `scheduleRender: render`——名字与实值错位；句里点名「回调名 `scheduleRender` 实绑 `render`」。 |
| 4 | 🔵 | New | 定向用例① spy 掉排帧口，只证「排帧口被调用一次」，不证「帧里读数已变」。`createRenderLoop` 的 `write` 注入口（JSDoc「injectable for tests」）可补一条帧读法。 |
| 5 | 🔵 | New | `TUI.md` §4「所有读数缺失时不伪造」未写 usage 段口径：值 = 当前 agent 累计（turn-loop「every agent (parent or child) keeps its own hit/miss」），spawn 子代理不入主状态行（批档 §1「未做」；`step.mjs` 的 `onUsage` 转父）。补一句口径。 |

计数：🔴 0 · 🟡 2（其中 #2 为 must fix before approval）· 🔵 3。`onUsage` 本体核读通过：`turnCtx.scheduleRender === render`，排帧经 render-loop 的 16ms 节流与行 diff，`isTuiActive()` 抑制与 ticker 兜底均在位；「每个模型响应后即排一帧」的需求面达成。

VERDICT: changes-required

## §4 用户批准（主 agent）

## 4. 评审与批准

**授权行**：本批无批级授权行（用户 2026-11-28 23:01 普通对话下令，AUTO 模式；见 §1）。

**独立代码评审（code review，async:false，绑定本档）：** 结论 changes-required，5 条（🟡2 · 🔵3，无 🔴）。逐条响应：

| # | 严重度 | 评审原文要点 | 响应 |
|---|---|---|---|
| 1 | 🟡 | TUI.md §4 的旧行为失效路径写成「回合结束后 ticker 已停，最后一次用量可能永不上屏」，与 1s ticker 兜底（`agent-turn.mjs` 的 `if (state.processing || subRunning()) render()`）不符 | 改述：旧行为最多滞后一个 ticker 拍（≤1s），刷新点不在 usage 到达时刻。删去「永不上屏」半句。**已改**（TUI.md §4） |
| 2 | 🟡 must-fix | 批内单测放在 `test/integration/`，收口隔离结构看不见它，`npm test` 每轮都跑到，违反单元测试批次本地纪律（`TESTING.md` §3.5） | 档改名入批档目录 `docs/batches/2026-11-28-status-usage-refresh.test.mjs`，收口前删除。**已动**（file_ops move 回执） |
| 3 | 🔵 | 「排帧口」指成 render-loop 的 `scheduleRender`，但 turn-face 注入的是 `scheduleRender: render`；render-loop 的 `scheduleRender` 在 `renderRequested` 为假时静默返回 | §4 正文点名「回调名 `scheduleRender` 实绑 `render`」 | 
| 4 | 🔵 | spy 读的是「排帧口被调用」，不是「帧落屏后读数已变」。盘上现成读法：`createRenderLoop(..., write)` 的 JSDoc 写着 injectable for tests | 补一条真 render-loop 帧读法（注入 write，断言帧内含 `↑1.2k ↓340 hit75%`），与 spy 读数并列。**已补**（用例③） |
| 5 | 🔵 | §4 未写 usage 段口径（当前 agent 累计；spawn 子代理自成账；step 分叉 usage 经 `step.mjs` 转父 callbacks 单计） | §4 补口径句。**已补** |

**核读通过（评审原文）**：`onUsage` 四类累加后调排帧（16ms 节流 + 行 diff）；`turn-face.mjs` 的 `scheduleRender: render` ⇒ 一次调用 = 一次真排帧；`turn-loop.mjs` 在 `response.usage` 处直接调 `callbacks.onUsage`，`_usageAt`/`_lastPromptTokens` 同同步段晚于排帧定时器 ⇒ 帧里读到新失效键，无陈旧读数；`step.mjs` 的 `onUsage` 只向父 callbacks 发一次，fork 自身 `_cacheHitTokens` 在 `finally` 合入父，无双计；未新增定时器（N9 不破）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落盘面**

| 档 | 改了什么 |
|---|---|
| `thincoder-cli/src/tui/tool-events.mjs` | `onUsage` 累加四类 token 后补 `scheduleRender()`，注释点名旧行为（只累加、不排帧）与失效路径（回合结束后 ticker 停，最后一次用量不上屏）。 |
| `docs/cli/design/TUI.md` §4 | 新增句：usage 刷新点 = 每模型响应后一帧；排帧口 = `render-loop.mjs` 的 `scheduleRender`（16ms 行 diff）；旧行为失效路径写清。 |
| `test/integration/status-usage-refresh.test.mjs` | 批内单元用例 2 条：①一次响应 = 一次排帧且四类读数落 state；②两次响应 = 两次排帧，读数累加不合并。 |

**实测读数（机械跑出）**

- `node --test test/integration/status-usage-refresh.test.mjs` → 2 pass / 0 fail。
- 复跑既有三套状态行用例：`node --test ...status-usage-refresh.test.mjs context-window-derivation.test.mjs context-percent-calibrated.test.mjs session-machine-line-restore.test.mjs` → 9 pass / 0 fail（含 CLI 68B 档位上下文上限用例）。
- 首跑红一条（已修）：新用例初版导到 ↑`test/src/tui/...`（相对路径少一级）→ `ERR_MODULE_NOT_FOUND`；改 `../../thincoder-cli/src/...` 后绿。

**未做 / 说清**

- 没有把子代理用量并进主状态行：口径是「各自 agent 自己记账」（`turn-loop.mjs` 注释），改口径是另一件活；没在本批拿。
- 真 TTY 点击/滚动未跑（无头环境），验收面 = 回调层排帧读数 + 既有集成用例。

**补读（评审响应后的收口跑）**

- 批内用例档落在 `docs/batches/2026-11-28-status-usage-refresh.test.mjs`（评审 #2：不进 `test/integration/` 常驻面，`node --test <档>` 直达），三条：① spy 排帧一次；② 两次响应两次排帧；③ 真 render-loop 注入 write，帧文含 `↑1.2k ↓340 hit75%`（初始稿拿到零字节帧，因 `bareAgent` 缺 `agent.cwd` ∥ `agent.provider`，补测桩后绿）。
- 基线复跑（含批内档）：`node --test docs/batches/2026-11-28-status-usage-refresh.test.mjs test/integration/context-window-derivation.test.mjs test/integration/context-percent-calibrated.test.mjs test/integration/session-machine-line-restore.test.mjs` → **10 pass / 0 fail**。
- 文档门：`doc_check mode=gate` 对 `docs/cli/design/TUI.md`（改动区间）→ PASS。
- 收口后批内用例档已离盘（TUI.md §3.5 用毕即删）；读数以本节为准。

## §6 验证与收口（父代理）

**收口（2026-11-28）**：状态行 usage 段从「顺带重绘」改为「每模型响应即排帧」。

- **改了什么**：`thincoder-cli/src/tui/tool-events.mjs` 的 `onUsage` 累加四类 token 后调 `scheduleRender()`（`turn-face.mjs` 的 `scheduleRender: render` 是排帧口，16ms 行 diff）；`docs/cli/design/TUI.md` §4 明写刷新点、口径与旧行为滞后上界（≤一个 ticker 拍）。
- **为什么**：用户 2026-11-28 报告「上下行流量与缓存命中率更新不及时」。核心 `turn-loop.mjs` 本来就每轮响应调 `onUsage`，缺的只是回调层的排帧。
- **验证**：批内单测 3/3；既有状态行三套与批内档合跑 10/10 pass。真 TTY 点击/滚动未跑（无头）。
- **未做**：子代理用量口径不变（各自 agent 自成账，`step` 分叉经 `onUsage` 转父单计）；若日后要把“整会话总流量”做进状态行，那是统计口径变更，另立批。
- **评审**：代码轨一轮，changes-required（🟡2 🔵3）→ 5 条全响应（档改名、真帧读法、文档口径、排帧口名、旧行为上界），收口前闭环。
