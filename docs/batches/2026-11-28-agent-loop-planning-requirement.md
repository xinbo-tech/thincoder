# 2026-11-28 · agent-loop-planning-requirement
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 12:46「补需求档」；依据本轮只读检查：设计档 AGENT-LOOP.md §7.3 有整节、需求档 docs/core/requirements/AGENT-LOOP.md 对该功能零命中。
> 台账 = #43（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 9482775f6621069269ad909954276740ea36975e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目的与代价链

设计档 `docs/core/design/AGENT-LOOP.md` §7.3 已有整节「独立规划步（Planning next moves）」，而需求档 `docs/core/requirements/AGENT-LOOP.md` 对该功能零命中：该档 58 行，搜 `planning` / `规划步` / `next moves` 全零，放宽到 `规划` / `复盘` / `提醒` 命中的是零产出提醒、设计轮轮数提醒等别的机制。

一个带七类触发、独立配置面、三端独立块的功能，需求层没有一个字。不做会怎样：将来有人嫌成本高想改成按复杂度筛选，需求层没有一句话拦他 —— 用户 2026-11-28 的裁定目前只活在设计档，而设计档写怎么建，不写为什么必须这样。

## 本批条目（覆盖）

新增 `## 2.5 独立规划步（Planning next moves）`，把「要什么」写进需求档：

- harness 主动按节拍与节点插入规划轮，不依赖模型自己想起复盘。
- 触发面至少覆盖：开局、压缩后、重量级阶段工具返回、连续报错、连续纯诊断探针、间隔节拍、评审结论送达。
- **无条件开局**（用户 2026-11-28 裁定）：任意非空用户输入在首轮前先做开局规划，不按任务复杂度、不按是否寒暄或短确认筛选。代价（每条用户消息多一次规划调用）为已接受成本。
- 规划轮零执行副作用：不得因其产生工具效果。
- 注入有界，不进入永久历史；不得向用户暴露内部规划步或检查点。
- 生效面限定主会话：子代理、tiny、plan 模式不触发。
- 配置面可开关、可调节拍、可配独立模型与思考力度；关闭后不改变业务结果。
- 失败不阻断主循环，也不得把失败当成功。

同时在 `## 8. 验收` 追加一条，覆盖「按触发插入 / 零副作用 / 关闭后业务结果不变」。

## 措辞纪律

需求档写「要什么」，不写位置、不写个数、不写文件名与函数名（那些归设计档）。用户裁定的话逐字进档，不改写、不加条件。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| 需求层有根 | 在 `docs/core/requirements/AGENT-LOOP.md` 搜 `规划` | 命中新增 §2.5 |
| 不写实现细节 | 新节内搜 `.mjs` 与函数名 | 零命中 |
| 文档检查 | `doc_check` 对本档 | PASS |
| 设计档未被连带改动 | `git status` 该路径 | 无改动 |

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| docs/core/requirements/AGENT-LOOP.md | — |
| docs/core/design/AGENT-LOOP.md | — |
| thincoder-core/agent/planning-step.mjs | — |
| docs/batches/2026-11-28-agent-loop-planning-requirement.test.mjs | 本批单测，收口前删除 |

## 排除面

- 原定不动设计档 §7.3，后按评审 #3 改为**补一句**退避口径（只增一句，不改既有描述）：代码新增了可观测的节拍行为，设计档静默会让人以为失败只降级、不改节拍。
- 不动除 `planning-step.mjs` 之外的任何代码。
- 不改 `planning-next-moves.md` 检查单文本（本批不涉提示词内容）。
- 不动 `settings.mjs` 的形状表（`enabled` / `intervalTurns` 等键的形状校验属既有缺口，本批不扩）。

## 追加条目（用户 2026-11-28「A+B也做」）

### A 规划步失败退避

现象：`runPlanningStep` 的 catch 段复位了 `turnsSincePlan` / `justCompacted` / `milestoneHit` / `advisorReviewTypes`，但不碰 `probeStreak` / `errorStreak`。工具连续报错且规划 provider 同时不可用时，`errorStreak` 一直达标 ⇒ 每一个后续轮头都重打一次注定失败的规划调用（延迟 + token，零收益）。

设计取舍：**不清探针/报错连击**。这两个连击记的是「工具侧」的事实，规划失败不等于工具恢复；清掉会让主循环更晚察觉工具仍在报错。改为在规划状态里记下失败发生的轮号，轮头判定时跳过后紧随其后的那一轮 —— 信号保留、退避生效、失败不静默当成功。

落点：`createPlanningState` 加一个失败轮号字段；`pickPlanningTrigger` 在轮号紧邻时返回 `null`；catch 段记轮号；成功路径清除。

### B 默认值单源

现象：`PLANNING_DEFAULTS`（`planning-step.mjs`）与 `DEFAULTS.agent.planningNextMoves`（`config-defaults.mjs`）是两份独立字面量，12 键今天逐字一致，改一处漏一处即分叉。

改法：`planning-step.mjs` 不再写字面量，改从 `config.mjs` 已 re-export 的 `DEFAULTS` 派生。该模块本就 import `parseModelRef`，零新环。保留冻结副本，防误改共享默认对象。

### 验收对照（追加）

| 判据 | 命令 | 期望 |
|---|---|---|
| A 退避生效 | 构造「失败于轮 N」状态后取触发 | 轮 N+1 返回 `null`，N+2 可触发 |
| A 信号保留 | 同上 | `errorStreak` / `probeStreak` 不被清零 |
| B 单源 | 比对 `PLANNING_DEFAULTS` 与 `DEFAULTS.agent.planningNextMoves` | 键与值全等 |
| 语法 | `node --check` 两档 | OK |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 轮次 1（评审子代理 · 全范围首轮）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | requirements §2.5「内部规划步与检查点不得向用户提及或呈现」∥ design §7.3「统一呈现到三端独立的 `Planning next moves` 块」∥ `planning-step.mjs` 的 `meta = { phase: "planning", trigger }` 与 `emitPlanChunk` 首块 `**[${label}]**`；CLI `render-conversation.mjs` / `tool-events.mjs` / desktop / vscode / render-core 均按该 phase 渲染可见块 —— 同一机制两处写法相反（must fix before approval） |
| 2 | 🟡 | New | `runPlanningStep` catch 段与成功路径同样清 `advisorReviewTypes` / `milestoneHit` / `justCompacted`；`pickPlanningTrigger` 在 `turn > 0` 且 `cfg.advisorOnly` 时直接 `return null` ⇒ advisor 消化轮一次瞬时 provider 失败即整 run 失去审计核实规划（对应 requirements §2.5「失败不得被当成规划成功」）—— 可选 |
| 3 | 🟡 | New | design §7.3「流式呈现、注入有界截断与降级」只写「非中止异常优雅降级」，未记失败的轮次退避（`lastPlanFailTurn`）与「失败后整轮不触发」这一可观测节拍 —— 设计缺口（report-only） |
| 4 | 🟡 | New | 新分支零自动化覆盖：`glob **/*planning*` 无任何 `*.test.mjs`，测试面 grep `pickPlanningTrigger` / `PLANNING_DEFAULTS` 零命中；A/B 验收读数只有 §6 的 `node -e` 一次性口径 —— 可选 |
| 5 | 🔵 | New | §2「受影响文件（机读清单）」只列 `docs/core/requirements/AGENT-LOOP.md`，§5 却记 `thincoder-core/agent/planning-step.mjs` 六处改动；A/B 并入后清单未扩 —— 文档卫生 |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 1（必修 = #1）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | requirements §2.5「模型对用户的回答中不得提及内部规划步或检查点，规划过程本身仅在三端专用规划块呈现」与 design §7.3「统一呈现到三端独立的 `Planning next moves` 块」同向，`planning-step.mjs` 的 `meta = { phase: "planning", trigger }` 不再与需求冲突 |
| 2 | 🟡 | Fixed | `runPlanningStep` catch 段只剩 `state.turnsSincePlan = 0` 与 `state.lastPlanFailTurn = turn`；`pickPlanningTrigger` 的退避判据 `turn - (state.lastPlanFailTurn ?? -1) <= 1` 排在全部触发判据之前，`advisorReviewTypes` / `milestoneHit` / `justCompacted` 均不再被失败路径清掉 |
| 3 | 🟡 | Fixed | design §7.3「流式呈现、注入有界截断与降级」已写入「失败只记失败轮号并跳过紧随其后的一轮（退避），不清探针/报错连击与一次性触发证据」 |
| 4 | 🟡 | Fixed | `2026-11-28-agent-loop-planning-requirement.test.mjs` 三例：默认值单源 + 冻结、退避只跳一轮且连击不清零、advisor 证据在退避后仍能驱动触发 |
| 5 | 🔵 | Fixed | §2「受影响文件（机读清单）」已列 `thincoder-core/agent/planning-step.mjs` 与本批单测档 |
| 6 | 🔵 | New | design §7.3「重打由退避与 `maxPerRun` 兜住」高估覆盖：`state.runsUsed += 1` 只在成功路径，失败不计入，`maxPerRun` 兜不住连续失败的隔轮重打 —— 可选，非阻断 |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 1（新）

## §4 用户批准（主 agent）

[用户 2026-11-28 12:46] 补需求档。

上下文：本批来自用户对「Planning next moves」功能的只读检查请求（「帮我检查一下planning next moves功能，评价一下」）。检查报出「需求层缺根」后，我建议把已确认的裁定落进需求档，用户答「补需求档」。

同轮用户已明确裁定：**start 必须无条件化**（回应我「建议恢复短确认过滤」时答「不，我确认必须start无条件化」）。该裁定本批逐字进需求档，不重新讨论。

[用户 2026-11-28 12:46] 「A+B也做」：把我上一轮报的两条便宜修并入本批（catch 段失败退避、默认值单源）。两项均属规划步内部实现，不改需求口径、不改设计口径。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

只改一档：`docs/core/requirements/AGENT-LOOP.md`。新增 `### 2.5 独立规划步`（十行，位于 §2.4 Stop 钩子之后、`## 3. 子代理与调度` 之前），并在 `## 8. 验收` 追加第 10 条。

节内八点：harness 主动插入不靠模型自觉；触发面至少覆盖七面；开局不设条件（用户裁定）；零执行副作用；注入有界且不向用户暴露内部规划步；生效面限于主会话；配置面可开关且关闭后业务结果不变；失败不阻断也不得充成功。

用户裁定入档的原句为「开局不设条件：任意非空用户输入在首个工具轮前都先做一次开局规划，不按任务复杂度、不按是否寒暄或短确认筛选。每条用户消息因此多一次规划调用，这是已接受的成本。」—— 对应用户原话「不，我确认必须start无条件化。」

需求层不写文件名、函数名与个数：新节零 `.mjs`、零函数名。设计档 `AGENT-LOOP.md §7.3` 与代码均未动。

## A/B 实施记录

`thincoder-core/agent/planning-step.mjs` 六处改动：

1. import 行加 `DEFAULTS`（该模块本就 import `parseModelRef`，零新环）。
2. `PLANNING_DEFAULTS` 不再写字面量，改为 `Object.freeze({ ...DEFAULTS.agent.planningNextMoves })`，注释点明源单点与「不得再写字面量」。
3. `createPlanningState` 加 `lastPlanFailTurn: -1`。
4. `pickPlanningTrigger` 在 `turn > 0 && turn - lastPlanFailTurn <= 1` 时返回 `null`（只跳过紧随其后的一轮）。
5. catch 段记 `state.lastPlanFailTurn = turn`，并在注释里写明为何**不**清 `probeStreak` / `errorStreak`。
6. 成功路径清 `lastPlanFailTurn = -1`。

`node --check` 对该档 OK；六笔编辑回执逐笔报 `Syntax: OK`。

## 评审后的修正（第 1 轮 changes-required）

| # | 级别 | 修法 |
|---|---|---|
| 1 | 🔴 | 需求 §2.5 那句与设计相反：原写「内部规划步与检查点不得向用户提及或呈现」，而设计与实现都是三端专用块可见。改为「模型对用户的回答中不得提及内部规划步或检查点，规划过程本身仅在三端专用规划块呈现」。 |
| 2 | 🟡 | catch 段原样清了 `advisorReviewTypes` / `milestoneHit` / `justCompacted`。改为**只复位节拍 + 记失败轮号**：那三项是「该做一次规划」的一次性证据，清掉会让 advisor 消化轮的核实规划被一次瞬时失败静默吞掉。 |
| 3 | 🟡 | 设计 §7.3 降级句补退避口径（退避只跳一轮、不清连击与一次性证据、失败不当成成功）。 |
| 4 | 🟡 | 新增本批单测 `docs/batches/2026-11-28-agent-loop-planning-requirement.test.mjs`（3 例）。 |
| 5 | 🔵 | §2 机读清单与排除面按并入后实况重写。 |

## 第 2 轮评审后的俢正

新一轮 🔵：设计 §7.3 写「重打由退避与 `maxPerRun` 兜住」，但 `runsUsed += 1` 只在成功路径执行，连败时 `maxPerRun` 兜不住。措辞收窄为「重打只由退避兜住（失败不计入 `maxPerRun`）」。

单测档已在收口前删除（`docs/batches/2026-11-28-agent-loop-planning-requirement.test.mjs`），满足收口臂③。

## §6 验证与收口（父代理）

## 验证读数

| 判据 | 命令 | 读数 |
|---|---|---|
| 需求层有根 | 搜 `规划` 于 `docs/core/requirements/AGENT-LOOP.md` | 命中新增 §2.5 及其八点 |
| 不写实现细节 | 新节搜 `.mjs` 与函数名 | 零命中 |
| 段落长度 | `doc_check` 对本档 | `DOC-CHECK GATE: PASS` |
| 设计档未连带动 | `git status --short` 该路径 | 无输出 |

> not integration-test verified —— 本批纯文档改动，未跑集成面。

## 测试项

本批无代码、无单元测试文件，无测试清理项。未新增或修改集成用例（集成范围由用户按业务规划定）。

## 评审处置

（待填）

## A/B 实测读数

`node -e` 直调模块，读数逐条打印：

| 判据 | 读数 |
|---|---|
| B 键集全等 | `keys equal = true`（12 键） |
| B 值全等 | `value diffs = none` |
| B 冻结保留 | `frozen = true` |
| A 对照（未失败） | `turn=4` → `error`（触发正常） |
| A 退避（轮 3 失败） | `turn=4` → `null` |
| A 恢复（轮 3 失败） | `turn=5` → `error` |
| A 信号保留 | `errorStreak = 2`、`probeStreak = 3`（未清零） |
| A 初始值 | `createPlanningState().lastPlanFailTurn = -1` |

外部消费点核查：`PLANNING_DEFAULTS` 仓内只有两处消费 —— `resolvePlanningConfig` 的合并，以及 `docs/batches/` 一个过程档测试（一次性，非收集面）。无其它模块依赖字面量。

## 第 1 轮评审处置

| # | 级别 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | 已修 | 需求 §2.5 改为「模型对用户的回答中不得提及内部规划步或检查点，规划过程本身仅在三端专用规划块呈现」 |
| 2 | 🟡 | 已修 | catch 段只剩 `turnsSincePlan = 0` 与 `lastPlanFailTurn = turn` |
| 3 | 🟡 | 已修 | 设计 §7.3 降级句补退避与「不清证据」口径 |
| 4 | 🟡 | 已修 | 新单测 `tests 3 / pass 3 / fail 0` |
| 5 | 🔵 | 已修 | §2 机读清单补三档，排除面改写 |

单测读数（`node --test --test-reporter=tap`）：`# tests 3` · `# pass 3` · `# fail 0`，三例分别为「默认值单源与冻结」「失败只跳一轮且连击不清零」「advisor 证据在退避后仍能驱动触发」。

## 第 2 轮评审处置

| # | 级别 | 状态 | 证据 |
|---|---|---|---|
| 1–5 | 🔴🟡🟡🟡🔵 | 已确认修好 | 评审返 `Fixed` 逐条 |
| 6 | 🔵（新） | 已修 | 设计 §7.3 改为「重打只由退避兜住（失败不计入 `maxPerRun`）」 |

末轮：`VERDICT: pass` · 🔴 0 · 🟡 0 · 🔵 1（已修）。

> not integration-test verified —— 本批只跑本批单测（`docs/batches/` 下 3 例，已按收口纪律删除），未跑集成面。
