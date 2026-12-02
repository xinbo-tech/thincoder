# 2026-11-30 · desktop-config-parity
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 指令：桌面端也核。
> 台账 = #110（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 678373e1c12e79f39b01f6e698d2fd8ccf781533
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 方案

用户指令：桌面端也核。目标 = 确认桌面端是否存在端特有配置覆盖（即端侧复刻核的装载期归一规则）。

核查面：

- `thincoder-desktop/src/main/agent-assemble.mjs` 整档（145 行）——装配面。
- `thincoder-desktop/src` 递归 grep `loadConfig` ∥ `DEFAULTS.` ∥ `config: {` ∥ `agentFields` ∥ `assembleFor` ∥ `coreAssemble` ∥ `assembleAgent`。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/core/design/CONFIG.md | §5.7 补「三端现状」表（CLI ∥ 桌面 ∥ VSC 的装配路径与端特有覆盖数） |

**验收**

- 桌面端装配路径与端特有覆盖数有源码依据。
- `doc_check` gate PASS。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**本批为只读核查 + 设计档记一句结论，无源码改动。**

**核查读数**：

- `agent-assemble.mjs` 整档读入：`assembleFor({ cwd, slot, deps })` → `coreAssemble({ cwd, deps, toolsFinalize })`——**不建 config 字面量、不调 `loadConfig`、无 `agentFields`**。端壳只做四件事：`cwd` 注入、`_slot`、MCP 合入缝（`toolsFinalize`）、M1 钩子（`attachManifest`）+ `validateProvider`。
- 递归 grep `thincoder-desktop/src`：`loadConfig` 命中 20+ 处，**全部是只读消费面**——`settings.mjs`（面板读写）、`ipc.mjs`（`config:read`）、`main.mjs`（locale ∥ diagnostics）、`window.mjs`（菜单词面）、`providers.mjs`（provider 列表）、`session-slots.mjs`（槽面）、`mcp-servers.mjs`（MCP 列表）、`index-status.mjs`（索引状态）、`settings-env.mjs` / `settings-tools.mjs` / `session-flags.mjs`。无一处参与 `agent.config` 构造。
- `DEFAULTS.` 命中两处：`settings-tools.mjs`（`DEFAULTS.embedding` 作面板缺省种子）、`settings.mjs`（`DEFAULTS.agent.planningNextMoves` 作面板缺省种子）——**面板缺省种子，不是 agent 配置覆盖**；两者都 import 核 `DEFAULTS`，核改缺省时面板自动跟随。
- `agentFields` 命中：`settings-values.mjs` 的 `agentFields(config)` 是**面板字段投影函数**（读 config 出展示形），与 VSC 的 `cfgBag.agentFields` 同名不同物。

**结论**：桌面端**零端特有覆盖**。它走 `assembleAgent` → `loadConfig(cwd)`，与 CLI 同路径。

**落盘一处**：`docs/core/design/CONFIG.md` §5.7 补「三端现状」表（CLI ∥ 桌面 ∥ VSC 的装配路径与端特有覆盖数）+ 桌面端 `DEFAULTS` 用法的定性。

**验证**：`doc_check` gate PASS。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：只读核查桌面端是否存在端特有配置覆盖，结论写进 `CONFIG.md` §5.7 的「三端现状」表。无源码改动。

**结论**：桌面端**零端特有覆盖**。`agent-assemble.mjs` 是核装配的薄壳——`assembleFor` → `coreAssemble({ cwd, deps, toolsFinalize })` → 核 `loadConfig(cwd)`，自己不建 config 字面量、不调 `loadConfig`、无 `agentFields`。端壳只做四件事：`cwd` 注入、`_slot`、MCP 合入缝、M1 钩子 + `validateProvider`。

**两处易误判的点（已定性）**：

- `settings-tools.mjs` 与 `settings.mjs` 里的 `DEFAULTS.embedding` / `DEFAULTS.agent.planningNextMoves` 是**面板缺省种子**（键缺席时展示什么），不是 agent 配置覆盖——两者都 import 核 `DEFAULTS`，核改缺省时面板自动跟随。
- `settings-values.mjs` 的 `agentFields(config)` 是**面板字段投影函数**（读 config 出展示形），与 VSC 的 `cfgBag.agentFields` 同名不同物，不参与 `agent.config` 构造。

**三端最终状态**：CLI ∥ 桌面 ∥ VSC 的端特有覆盖数均为**零**，配置面统一 = 核 `loadConfig(cwd)` 的输出。

**验证**：`doc_check` gate PASS。

**未做**：无。端差排查到此覆盖完 `agent` 段、`config` 顶层全部段、以及三端装配路径。
