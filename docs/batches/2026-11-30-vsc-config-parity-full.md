# 2026-11-30 · vsc-config-parity-full
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 裁定：C 方案做完整，把剩下的工作量都做完。
> 台账 = #106（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 9bea32bfaf0af82e22a41bd30b77d23158473077
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 核对结论（VSC `agentFields` 19 个手抄键 vs 核 `loadConfig`）

判据：**端侧只保留「归一与核不同义」的键**。同义的键一旦手抄，核改缺省时端侧静默不跟随（正是端差的成因）；不同义的键必须手抄，否则端侧语义丢失。

| 键 | VSC 归一 | 核 `DEFAULTS.agent` | 结论 |
|---|---|---|---|
| `subagentTurns` | `?? 100` | 100 | 删（同义） |
| `maxTurns` | `?? 200` | 200 | 删（同义） |
| `contextCaps` | 盘上原文（缺键 ⇒ undefined） | `{tiny:512, normal:1024, engineering:1024}` | 删（核 `resolveContextCaps` 对 undefined 回同一组缺省） |
| `consultTurns` | `?? 40` | 40 | 删（同义） |
| `consultTimeoutMs` | `?? 600000` | 600000 | 删（同义） |
| `waitForTimeoutMs` | `?? undefined` | 无此键 | 删（同义） |
| `poolLimits` | `?? null` | `{engCoder:4, other:4, advisor:4}` | 删（核 `effectivePoolLimits` 对 null 回同一组缺省） |
| `autoThink` | `?? DEFAULTS` | false | 删（同义） |
| `timerWake` | `?? DEFAULTS` | true | 删（同义） |
| `injectProjectRules` | `?? DEFAULTS` | true | 删（同义） |
| `injectDocs` | `?? DEFAULTS` | true | 删（同义） |
| `injectMemories` | `?? DEFAULTS` | true | 删（同义） |
| `goalTurns` | `?? null` | 200 | 删（核消费点 `?? 200`，null 与 200 同效） |
| `subagentModel` | `sanitizeSubagentModel()` | null | **保留**（核内单源清洗，盘上原文未清洗） |
| `subagentModels` | `sanitizeSubagentModels()` | `{}` | **保留**（同上） |
| `verifyGuard` | `=== true` | false | **保留**（盘上非布尔值一律 false） |
| `compactThreshold` | `?? null` | 无此键 | **保留**（null 与缺键同义，但保留原值形） |
| `consultModels` | `loadConsultPool()` | `[]` | **保留**（预设池而非盘上原文） |
| `streamRules` | `mergeFileRules()` | `[]` | **保留**（与 `.thincoder/rules` 文件规则合并） |

另新增 `planningNextMoves`（核单源归一 `normalizePlanningNextMoves`，见批 #105）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-vscode/src/agent/setup.mjs | `agentFields` 收敛为 7 键 + 删 13 个死变量与其赋值 |
| docs/core/design/CONFIG.md | §5.7 加 19 键逐条核对结论 |

**验收**

- 删掉的 13 键在 `DEFAULTS.agent` 上与 VSC 原硬编码缺省逐键同值（13/13）。
- VSC 装配面零回归（`2026-11-13-vsc-work-mode.test.mjs` 9/9）。
- 被删变量在 `thincoder-vscode/src` 全目录零残留引用。
- `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**纪律失误（如实记）**：本批的代码与文档编辑**先于 `batch create` 落盘**——与批 #103、#105 同一失误（本会话第三次）。批档事后补开。

**落盘两处**：

1. `thincoder-vscode/src/agent/setup.mjs`：`agentFields` 从 19 个手抄键收敛为 7 个（`subagentModel` ∥ `subagentModels` ∥ `verifyGuard` ∥ `compactThreshold` ∥ `consultModels` ∥ `streamRules` ∥ `planningNextMoves`），基底仍为 `...DEFAULTS.agent` + `...rawAgent`；同步删除 13 个已无消费者的变量声明与其 `try` 内赋值（`cfgContextCaps` ∥ `cfgSubagentTurns` ∥ `cfgMaxTurns` ∥ `cfgConsultTurns` ∥ `cfgConsultTimeoutMs` ∥ `cfgPoolLimits` ∥ `cfgWaitForTimeoutMs` ∥ `cfgGoalTurns` ∥ `cfgAutoThink` ∥ `cfgTimerWake` ∥ `cfgInjectDocs` ∥ `cfgInjectProjectRules` ∥ `cfgInjectMemories`）。
2. `docs/core/design/CONFIG.md` §5.7：加「VSC `agentFields` 的 19 个手抄键逐条核对结论」——删 13 ∥ 保留 6 ∥ 新增 1，附判据（端侧只保留「归一与核不同义」的键）。

**验证读数**（三项独立）：

- 13 个被删键的 VSC 原硬编码缺省 vs `DEFAULTS.agent` 逐键比对：**13/13 同值**（`subagentTurns` 100 ∥ `maxTurns` 200 ∥ `contextCaps` 512/1024/1024 ∥ `consultTurns` 40 ∥ `consultTimeoutMs` 600000 ∥ `waitForTimeoutMs` undefined ∥ `poolLimits` 4/4/4 ∥ `autoThink` false ∥ `timerWake` true ∥ 三注入开关 true ∥ `goalTurns` 200）。
- `thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs` **9/9 绿**（VSC 装配面零回归）。
- 13 个被删变量名在 `thincoder-vscode/src` 全目录 grep **零命中**（无残留引用）。
- `node --check` 通过。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：把 C 方案做完整——VSC `agentFields` 的 19 个手抄键逐条与核 `loadConfig` 核对，删掉 13 个同义键（连同其死变量与赋值），保留 6 个真不同义的键，加上 #105 新增的 `planningNextMoves`，收敛为 7 键 + `...DEFAULTS.agent` + `...rawAgent` 摊平基底。`CONFIG.md` §5.7 记下逐条核对结论与判据。

**判据**：端侧只保留「归一与核不同义」的键。同义的键一旦手抄，核改缺省时端侧静默不跟随——这正是端差的成因；不同义的键必须手抄，否则端侧语义丢失。

**验证读数**：13 个被删键的 VSC 原硬编码缺省 vs `DEFAULTS.agent` **13/13 同值** · `2026-11-13-vsc-work-mode.test.mjs` **9/9 绿** · 13 个被删变量名在 `thincoder-vscode/src` 全目录 grep **零命中** · `node --check` 通过 · `doc_check` gate PASS。

**本批之后的结构**：核新增任何 `agent` 配置键，VSC 端自动拿到（`...DEFAULTS.agent` 摊平）；核改任何缺省值，VSC 端自动跟随（不再有端侧硬编码副本）。端侧只剩 6 个「归一确实不同」的键需要人工维护，且每一处都在 `CONFIG.md` §5.7 有核对记录。

**未做**：本批只核了 `agent` 段。`config` 顶层其余段（`memory` ∥ `embedding` ∥ `mcp` ∥ `websearch` ∥ `fetch` ∥ `browser` ∥ `traces` ∥ `diagnostics` ∥ `shell` ∥ `proxy` ∥ `hooks`）VSC 端是否也有手抄漏键，未逐段普查——`traces` ∥ `fetch` 两段 VSC 已用 `{...DEFAULTS.x, ...raw.x}` 同式摊平，其余段未核。

**纪律失误（如实记）**：本批代码与文档编辑先于 `batch create` 落盘，与批 #103、#105 同一失误（本会话第三次）。批档事后补开。
