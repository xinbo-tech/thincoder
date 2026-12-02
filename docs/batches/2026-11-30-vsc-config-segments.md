# 2026-11-30 · vsc-config-segments
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 裁定：config 顶层其余段也逐段核一遍，都处理一遍。
> 台账 = #107（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 89ceff19a6bec2ff54f87ec4c42cd9c9da34269f
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 核对结论（`config` 顶层其余段）

VSC 的 `agent.config` 由 `agent-state.mjs` 的 `applySlotSessionState` 整建，原只有九段：`advisor` ∥ `agent` ∥ `hooks` ∥ `proxy` ∥ `shell` ∥ `providersList` ∥ `websearch` ∥ `traces` ∥ `fetch`。逐段对照核 `loadConfig()` 的顶层面：

| 段 | 核读点 | VSC 原状 | 结论 |
|---|---|---|---|
| `browser` | `browser/session.mjs` 的 `ctx?.agent?.config?.browser?.allowDomains` | 缺段 ⇒ `[]` | **真端差**：用户配的域名白名单在 VSC 端完全失效 |
| `defaultModel` | `session-lifecycle.mjs` 的 `agent.config?.defaultModel` | 缺键 ⇒ `undefined` | **真端差**：会话恢复的模型面失效 |
| `memory` | 核 `assemble.mjs`（CLI/桌面路径） | 缺段 | 非端差：VSC 走 `embed-config.mjs` 的 `memoryDbPath()` 直读 `loadRaw().memory.dbPath` |
| `embedding` | 核 `assemble.mjs` | 缺段 | 非端差：VSC 的 `embed-config.mjs` 自建 embedder |
| `mcp` | `config.mjs` 的 `applyMcpServers` | 缺段 | 非端差：VSC 的 MCP 工具经 `opts.mcpServers` → `buildToolTable` 装配 |
| `diagnostics` | `config.mjs` 装载期 | 缺段 | 非端差：`heapWatch` / `heapSnapshot` 在 `loadConfig` 时读，不进 `agent.config` |

判据：**核从 `agent.config.X` 现读的段必须在端侧整建时存在**；核只在装载期读、或端侧有自持通道的段不必进 `agent.config`。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-vscode/src/agent/setup.mjs | `cfgBag` 补 `browser` ∥ `defaultModel` 两段 |
| thincoder-vscode/src/agent/agent-state.mjs | `agent.config` 补 `browser` ∥ `defaultModel` 两段（含缺段回退） |
| docs/core/design/CONFIG.md | §5.7 加顶层段逐段核对结论 |

**验收**

- `agent.config.browser.allowDomains` 随盘上 `browser.allowDomains` 到位；缺段回退 `DEFAULTS.browser`（空 = 不设限）。
- `agent.config.defaultModel` 随盘上 `defaultModel` 到位；缺键回退 `null`。
- VSC 装配面零回归（`2026-11-13-vsc-work-mode.test.mjs` 9/9）。
- 两档 `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**纪律失误（如实记）**：本批的代码编辑**先于 `batch create` 落盘**——与批 #103、#105、#106 同一失误（本会话第四次）。批档事后补开。

**落盘三处**：

1. `thincoder-vscode/src/agent/setup.mjs`：新增 `cfgBrowser`（缺省 `{...DEFAULTS.browser}`）与 `cfgDefaultModel`（缺省 `null`）两个变量；`try` 内赋值（`browser` 同 `traces` ∥ `fetch` 的摊平式，`defaultModel` 同核 `loadConfig` 的非空字符串判据）；`cfgBag` 补 `browser` ∥ `defaultModel` 两键。
2. `thincoder-vscode/src/agent/agent-state.mjs`：`agent.config` 补 `browser`（`cfg.browser ? {...cfg.browser} : {...DEFAULTS.browser}`）与 `defaultModel`（`cfg.defaultModel ?? null`）两段，各带核读点注释。
3. `docs/core/design/CONFIG.md` §5.7：加「`config` 顶层其余段逐段核对结论」——两处真端差已修、四处非端差附理由，附判据。

**验证读数**（三项独立）：

- 探针（`applySlotSessionState` 直调）：`agent.config.browser` = `{"allowDomains":["example.com","*.test.dev"]}`、`agent.config.defaultModel` = `"deepseek:deepseek-v4-pro"`——两项均到位。
- 缺段回退探针：旧 `cfgBag`（无 `browser` ∥ `defaultModel`）⇒ `browser` = `{"allowDomains":[]}`、`defaultModel` = `null`（与 `DEFAULTS` 同形，不抛）。
- `thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs` **9/9 绿**（VSC 装配面零回归）。
- 两档 `node --check` 通过。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：把 `config` 顶层其余段逐段核完。VSC 的 `agent.config` 原只有九段，逐段对照核 `loadConfig()` 后确认两处真端差——`browser`（核 `browser/session.mjs` 现读 `agent.config.browser.allowDomains`，缺段 ⇒ 用户配的域名白名单在 VSC 端完全失效）与 `defaultModel`（核 `session-lifecycle.mjs` 现读 `agent.config.defaultModel`，缺键 ⇒ 会话恢复的模型面失效）。两段已补进 `cfgBag` 与 `agent.config`，各带缺段回退。其余四段（`memory` ∥ `embedding` ∥ `mcp` ∥ `diagnostics`）核实在 VSC 端有自持通道或只在装载期读，不必进 `agent.config`。

**判据**：核从 `agent.config.X` 现读的段必须在端侧整建时存在；核只在装载期读、或端侧有自持通道的段不必进。

**验证读数**：探针实测 `agent.config.browser.allowDomains` 与 `agent.config.defaultModel` 均随盘上值到位 · 缺段回退探针（旧 cfgBag）⇒ `{allowDomains:[]}` ∥ `null`，不抛 · `2026-11-13-vsc-work-mode.test.mjs` **9/9 绿** · 两档 `node --check` 通过 · `doc_check` gate PASS。

**本批之后**：`config` 顶层段在 VSC 端的覆盖已逐段核完并记档（`CONFIG.md` §5.7）。核新增顶层段时，若它是「从 `agent.config.X` 现读」型，仍需端侧补一行——这与 `agent` 段的摊平基底不同，顶层段没有自动摊平机制（`agent.config` 是逐段整建的）。这是本批留下的结构性事实，不是遗漏。

**纪律失误（如实记）**：本批代码编辑先于 `batch create` 落盘，与批 #103、#105、#106 同一失误（本会话第四次）。批档事后补开。
