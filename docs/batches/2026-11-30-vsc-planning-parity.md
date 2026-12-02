# 2026-11-30 · vsc-planning-parity
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 裁定：VSC/桌面端是不是没有规划步，排查并统一三端 agent 循环，不要有端差。
> 台账 = #105（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4851633ee86947e3d70c487141b49caab2f77775
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 排查结论（三端装配路径）

| 端 | 装配路径 | 规划步 |
|---|---|---|
| CLI | `thincoder-core/agent/assemble.mjs` `assembleAgent` → `loadConfig()` | 有 |
| 桌面 | 同一个 `assembleAgent`（`thincoder-desktop/src/main/agent-assemble.mjs` L18 `import { assembleAgent as coreAssemble }`） | 有 |
| VSC | 自己手搓：`buildTopLevelAgent()` + `hydrateRun()` 逐键读 config | **无** |

**根因链**：`hydrateRun` 把盘上 `raw.agent` 逐键抄进 `cfgBag.agentFields`（原 L197-206，19 个键），**没有 `planningNextMoves`** → `applySlotSessionState` 的 `agent: { ...cfg.agentFields, mode, engineering }` 因此不含该键 → 核 `resolvePlanningConfig` 的 `const raw = agent?.config?.agent?.planningNextMoves; if (!raw || raw === false) return null` 返回 null → `pickPlanningTrigger` 恒不触发。

**空转配置**：VSC 设置面板确实暴露该开关（`extension/settings.mjs` 读 `DEFAULTS.agent.planningNextMoves` 并回填、`extension/settings-panel-write.mjs` 校验并写 `patch.planningNextMoves`）——用户能开、能写盘，但 agent 永远读不到。

**端差的结构成因**：CLI/桌面走 `loadConfig()` 一次拿全量（含 DEFAULTS 合并）；VSC 为槽 reconcile / per-run 复位 / 面板单例这些端特有需求，手抄了一份 config 读取——每加一个核配置键就得手动补一行，漏一个就静默失效。同类事故已有先例：`setup.mjs` L119-121 注释记着「本端原本一个键都没读——有效窗口因此恒等于模型裸窗口」。

## 修法（C：治本）

1. 核 `config-normalize.mjs` 新增 `normalizePlanningNextMoves(raw)`（原规则内联在 `loadConfig` 里），`config.mjs` 改为调用它并 re-export——**两端共用同一份归一**。
2. VSC `hydrateRun` 的 `agentFields` 改为「`...DEFAULTS.agent` 摊平 + `...rawAgent` 盘上覆盖 + 本端归一覆盖」——核新增的 agent 配置键自动流到本端，不再靠手抄清单。
3. `planningNextMoves` 显式走核单源归一后覆盖。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/config-normalize.mjs | 新增 `normalizePlanningNextMoves` + import DEFAULTS |
| thincoder-core/config.mjs | `loadConfig` 改调单源 + re-export |
| thincoder-vscode/src/agent/setup.mjs | `agentFields` 摊平基底 + `planningNextMoves` 读取与归一 |
| docs/core/design/AGENT-LOOP.md | §7.3 记三端配置面同源判据 |

**验收**

- `normalizePlanningNextMoves` 四形（缺键 / `false` / 局部覆写 / 非法形）取值符合 DEFAULTS 语义。
- 核判据链：`agent.config.agent` 无该键 ⇒ `resolvePlanningConfig` 返回 null；带归一缺省 ⇒ 非 null；带 `enabled:false` ⇒ null。
- VSC 装配面零回归（`2026-11-13-vsc-work-mode.test.mjs` 9/9）。
- 三档 `node --check` 通过。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**纪律失误（如实记）**：本批的代码编辑**先于 `batch create` 落盘**——与批 #103（batch-header-title）同一失误。批档事后补开，未粉饰成正常流程。

**落盘四处**：

1. `thincoder-core/config-normalize.mjs`：`import { DEFAULTS } from "./config-defaults.mjs"` + 新增导出 `normalizePlanningNextMoves(raw)`（布尔 `false` → `{...DEFAULTS, enabled:false}`；对象 → 局部覆写；其余 → DEFAULTS）。
2. `thincoder-core/config.mjs`：`loadConfig` 的六行内联归一改为 `merged.agent.planningNextMoves = normalizePlanningNextMoves(config.agent?.planningNextMoves)`；import 与 re-export 补该符号。
3. `thincoder-vscode/src/agent/setup.mjs`：import 补 `normalizePlanningNextMoves`；新增 `cfgPlanningNextMoves`（缺省 = DEFAULTS 拷贝）与 `rawAgent`（盘上 agent 段原文）；`try` 内赋值两者；`agentFields` 改为 `...DEFAULTS.agent` + `...rawAgent` 摊平基底，其上保留原 19 个本端归一键作覆盖，并显式加 `planningNextMoves: cfgPlanningNextMoves`。

**验证读数**：

- `normalizePlanningNextMoves` 四形实测：缺键 → `enabled=true intervalTurns=4 onStart=true`；`false` → `enabled=false`；`{enabled:true, intervalTurns:2}` → `intervalTurns=2`；字符串 `"yes"` → 回落 DEFAULTS。
- 核判据链实测：无该键 → `resolvePlanningConfig` 返回 **null**（改前 VSC 状态）；带归一缺省 → **非 null**（改后）；带 `enabled:false` → **null**（用户显式关仍生效）。
- `thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs` **9/9 绿**（VSC 装配面零回归）。
- 三档 `node --check` 全过。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：修 VSC 端规划步恒关的端差。核 `config-normalize.mjs` 新增 `normalizePlanningNextMoves(raw)`（原规则内联在 `loadConfig` 里），`config.mjs` 改调单源并 re-export；VSC `setup.mjs` 的 `agentFields` 基底改为 `...DEFAULTS.agent` 摊平 + `...rawAgent` 盘上覆盖，本端归一与核不同的键在其上覆盖，并显式加 `planningNextMoves`。设计档 `AGENT-LOOP.md` §7.3 新增「三端配置面同源」一条，记下判据（键缺失与用户关闭在 `resolvePlanningConfig` 眼里同形）与两条修法。

**根因**：VSC 不走 `loadConfig()`，手抄一份 19 键的 `agentFields`，漏了 `planningNextMoves` ⇒ `agent.config.agent.planningNextMoves` 恒 undefined ⇒ `resolvePlanningConfig` 返回 null ⇒ 规划步整条链路不启动。设置面板能开、能写盘，但 agent 永远读不到（空转配置）。

**验证读数**（三条独立读数）：`normalizePlanningNextMoves` 四形实测符合 DEFAULTS 语义（缺键 → `enabled=true intervalTurns=4`；`false` → `enabled=false`；局部覆写 → `intervalTurns=2`；非法形 → 回落 DEFAULTS）· 核判据链实测（无键 → null ∥ 归一缺省 → 非 null ∥ `enabled:false` → null）· `2026-11-13-vsc-work-mode.test.mjs` **9/9 绿** · 三档 `node --check` 全过 · `doc_check` gate PASS。

**未做**：本批只修 `planningNextMoves` 这一条链并把它变成「核新增键自动流到 VSC」的结构。VSC 端是否还有别的核配置键被手抄清单漏掉，未逐键普查——本批的摊平基底已让这类漏键不再静默失效（新键自动进 `agentFields`），但既有 19 个覆盖键与核 `loadConfig` 的取值语义是否逐一同义，未逐条核对。

**纪律失误（如实记）**：本批代码编辑先于 `batch create` 落盘，与批 #103 同一失误。批档事后补开。
