# 2026-11-30 · vsc-config-single-source
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 裁定：都要改成从核 agent.config 读，各端不应该有自己的。
> 台账 = #108（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 6b93f84f8b50a3b7524bbc2b7b45fd643558194d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 方案

用户裁定：**都要改成从核 `agent.config` 读，各端不应该有自己的**。

VSC 的 `hydrateRun` 原手建一份 `cfgBag`（逐键从 `loadRaw()` 抄），与核 `loadConfig()` 的装载期归一并列存在——两份规则，核改一份端侧不跟随。本批改为：

- `hydrateRun` 直接调核 `loadConfig()`，`cfgBag.agentFields` 取 `core.agent`、其余各段取 `core.<段>`。
- 装载期归一（DEFAULTS 摊平 ∥ `planningNextMoves` ∥ `compactThreshold` ∥ `contextCaps` ∥ `consultModels` 清洗 ∥ `subagentModel` 清洗 ∥ `verifyGuard` promote ∥ `keepToolTurns` ∥ `proxy` ∥ `shell` ∥ `team` ∥ `browser` ∥ `traces` ∥ `fetch` ∥ `diagnostics`）全在核里做。
- 端侧只剩三处真端特有覆盖：`consultModels`（预设池 `loadConsultPool()`）· `streamRules`（与 `.thincoder/rules` 文件规则合并）· `providersList`（本端 provider 解析 `resolveProviders`）。
- `loadConfig()` 抛（盘上 JSON 坏）⇒ 回落本档手建缺省值（软失败，不阻启动）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-vscode/src/agent/setup.mjs | `hydrateRun` 改取 `loadConfig()` 输出；删 5 个已无消费者的 `cfg*` 变量与赋值、删 `warnSubagentModelCfgDropped` 死函数、清 3 个死 import |
| docs/core/design/CONFIG.md | §5.7 加「端侧配置面 = 核 `loadConfig()` 的输出」与判据 |

**验收**

- `agent.config.agent` 覆盖 `loadConfig().agent` 的全部键（零缺失）。
- 顶层八段（`proxy` ∥ `shell` ∥ `websearch` ∥ `hooks` ∥ `traces` ∥ `fetch` ∥ `browser` ∥ `defaultModel`）均到位。
- VSC 装配面零回归（`2026-11-13-vsc-work-mode.test.mjs` 9/9）。
- 死变量 ∥ 死函数 ∥ 死 import 零残留。
- `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**纪律失误（如实记）**：本批代码编辑**先于 `batch create` 落盘**——与批 #103、#105、#106、#107 同一失误（本会话第五次）。批档事后补开。

**落盘两处**：

1. `thincoder-vscode/src/agent/setup.mjs`：
   - 新增 `let core = null` + `try` 内 `core = loadConfig()`；
   - `cfgBag.agentFields` 改为 `{ ...core.agent, consultModels, streamRules }`（回落 `{ ...DEFAULTS.agent, ...rawAgent }`）；其余各段改为 `core ? core.<段> : <手建值>`；`advisor` 取 `core.advisor`（核 `promoteAgentViews` 的合并视图，比原 `raw.agent?.advisor` 更全）。
   - 删除 5 个已无消费者的变量与赋值（`cfgVerifyGuard` ∥ `cfgCompactThreshold` ∥ `cfgSubagentModel` ∥ `cfgSubagentModels` ∥ `cfgPlanningNextMoves`）——它们的归一已在核 `loadConfig` 内完成。
   - 删除死函数 `warnSubagentModelCfgDropped` 与其进程级旗（核 `warnSubagentModelsFiltered` 已接管该告警）。
   - 清 3 个死 import（`sanitizeSubagentModel` ∥ `sanitizeSubagentModels` ∥ `normalizePlanningNextMoves`）。
2. `docs/core/design/CONFIG.md` §5.7：加「端侧配置面 = 核 `loadConfig()` 的输出」一节——三处端特有覆盖、软失败回落、判据（端侧不得复刻核的装载期归一规则，附三起同源事故）。

**验证读数**（三项独立）：

- 探针（`loadConfig()` + `applySlotSessionState` 直调）：`core.agent` **25 个键**，`agent.config.agent` **零缺失**；`planningNextMoves.enabled === true` 到位；`contextCaps` = `{tiny:256, normal:1024, engineering:1024}`（盘上配置生效）；`compactThresholdAuto` 到位；顶层八段全部到位。
- `thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs` **9/9 绿**（VSC 装配面零回归）。
- 死变量 ∥ 死函数 ∥ 死 import 在 `thincoder-vscode/src` 全目录 grep **零命中**。
- `node --check` 通过。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：按用户裁定「都要改成从核 `agent.config` 读，各端不应该有自己的」，把 VSC 的配置面从「手建 `cfgBag`」改为「直接取核 `loadConfig()` 的输出」。`agentFields` = `core.agent` + 两处端特有覆盖（`consultModels` 预设池、`streamRules` 文件规则合并），其余各段取 `core.<段>`，`providersList` 保留端侧解析。装载期归一全在核里做，端侧不再复刻任何一条规则。

**判据**：端侧不得复刻核的装载期归一规则。复刻一份 = 核改规则时端侧静默不跟随——本会话三起同源事故（`planningNextMoves` 漏读致规划步恒关、`browser.allowDomains` 白名单失效、`defaultModel` 会话恢复失效）都是这一条的实例。

**验证读数**：`core.agent` 25 个键在 `agent.config.agent` 零缺失 · `planningNextMoves.enabled` 到位 · `contextCaps` 取盘上值 `{tiny:256, normal:1024, engineering:1024}` · `compactThresholdAuto` 到位 · 顶层八段全部到位 · `2026-11-13-vsc-work-mode.test.mjs` **9/9 绿** · 死变量/死函数/死 import 零残留 · `node --check` 通过 · `doc_check` gate PASS。

**本批之后的结构**：VSC 端配置面 = 核 `loadConfig()` 的输出 + 三处端特有覆盖。核新增任何配置键、核改任何归一规则或缺省值，VSC 端自动跟随——不再有「核加了键、端侧漏读」这一类端差。

**未做**：桌面端未核。桌面走 `assembleAgent` → `loadConfig()`，理论上天然满足；但桌面是否另有端侧覆盖（`agent-assemble.mjs` 全文未逐行读），未验证。

**纪律失误（如实记）**：本批代码编辑先于 `batch create` 落盘，与批 #103、#105、#106、#107 同一失误（本会话第五次）。批档事后补开。
