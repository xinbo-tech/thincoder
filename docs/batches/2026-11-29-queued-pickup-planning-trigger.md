# 2026-11-29 · queued-pickup-planning-trigger
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 会话指令：「busy 时排队，步边界 pickup 这个时间点我希望也触发规划步」。
> 台账 = #77（AGENT-LOOP · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 3458bbaa25fff501a083e3340fe4340995d3428e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目标

用户指令：busy 时排队、在步边界被 pickup 到的那条消息，也要触发一次规划步。改动前 `pickPlanningTrigger` 的八类触发里没有任何一项读「本轮 pickup 到用户消息」——插话只作为普通 `user` 消息进历史，规划步只在既有触发位命中时顺带覆盖它。

## 设计决策

1. **触发键 `queuedInput`，标签「用户插话后重定锚」**。选这个名而不是 `interrupt`：本通道与 Ctrl+I 中断严格不同（零 abort、零 `[User interrupt:]`），叫 interrupt 会与既有中断语义混淆。
2. **优先级压在包括 `advisor` 在内的全部触发之上，且不受 `minCooldownTurns` 与 `justSetTimer` 让出约束**。理由：用户当下说的话比评审结论、timer 等待态与节拍冷却都新；`justSetTimer` 让出原本是为了不打断等待态诱导 `sleep`，但人主动插话正是要打断等待。`maxPerRun` 与失败退避仍在其上（防无界与连打注定失败的调用）。
3. **清位粒度沿用既有哲学**：`runPlanningStep` 成功时只清本次消费的 `queuedInputHit`，同轮到达的 `advisorReviewTypes` / `engDesignerHit` 等保留到下一轮各自触发——插话规划不会吞掉评审证据。
4. **端侧契约 = 返回值，不新增回调面**。两个 `pickupQueuedAtStepBoundary` 在成功消费处 `return true`，早退（空队列 / 斜杠首动作 / 贴图让位）保持裸 `return`。核循环头 `if (consumeQueuedInput?.(agent)) planningState.queuedInputHit = true`。旧端壳闭包无返回值 ⇒ 不置位，行为与改动前一致（向后兼容）。核内不猜「历史长度是否增长」——那是隐式契约。
5. **主任务锚点不替换**。`initialUserInput` / `anchorGoal` 仍在 run 起点算一次；插话不覆盖它。理由：插话可能是「顺便看下 X」的补充，直接替换锚点会让主线漂走。改为在场景提示里给判据——判清补充 / 修正 / 改道，由模型按内容决定，机制不替用户裁定。此点已写进 `TRIGGER_REASONS.queuedInput` 与设计档 §7.3。
6. **配置键 `onQueuedInput`（缺省 `true`）**，与 `onStart` / `onAdvisor` / `onMilestone` / `onCompaction` 同族对齐。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/planning-step.mjs | 加 `queuedInput` 触发键、`queuedInputHit` 状态位、两处优先级判定与清位分派 |
| thincoder-core/agent/turn-loop.mjs | 循环头读 pickup 返回值置位 |
| thincoder-core/config-defaults.mjs | 加 `onQueuedInput: true` 默认键 |
| thincoder-cli/src/tui/queued-pickup.mjs | 消费成功 `return true` + JSDoc |
| thincoder-vscode/src/extension/queued-pickup.mjs | 消费成功 `return true` + JSDoc |
| docs/core/requirements/AGENT-LOOP.md | §2.5 触发面清单加一项 |
| docs/core/design/AGENT-LOOP.md | §7.3 八类→九类、配置默认值、advisor 优先级措辞 |
| docs/core/design/AGENT-LOOP-ASYNC-POOL.md | §2 步边界 pickup 补置位数语义 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §7.3「空队列、斜杠首动作与贴图让位不置位」 vs `thincoder-vscode/src/extension/queued-pickup.mjs` `pickupQueuedAtStepBoundary`（无 kind 守卫即 `return true`）与 `thincoder-desktop/src/main/turn-chain.mjs` `stepBoundaryPickup`（`queue.plan` 首动作即 `return true`，档内注明 slash 首动作即消费） |
| 2 | 🟡 | New | `planning-step.mjs` 全文越 `docs/core/standards/CODE-TIER.md` §2.2 收口 800 线；§2「受影响文件（机读清单）」planning-step.mjs 行的第二列只写改动，无收口线正向形方案 |
| 3 | 🔵 | New | `agent/turn-loop.mjs` 调 `resolvePlanningConfig(agent, { depth, autoTurn, upstreamTurn, timerTurn, mode: … })` vs `agent/planning-step.mjs` `resolvePlanningConfig` 形参表只收四键 |
| 4 | 🔵 | New | `TRIGGER_REASONS.queuedInput`「用户刚在回合进行中插话」 vs `thincoder-cli/src/tui/timer-watch.mjs` `createInboxTake`「state.pendingInput.push(text)」（跨实例件回填同一队列；是否抢在 driver 输入优先之前未核 = unverified） |
| 5 | 🔵 | New | §2「受影响文件（机读清单）」八行未含本批新建单测档 `docs/batches/2026-11-29-queued-pickup-planning-trigger.test.mjs` |
| 6 | 🔵 | New | §5「单元测试读数」只列「CLI 步边界 pickup 消费成功返回 true」，`thincoder-vscode/src/extension/queued-pickup.mjs` 新增的 `return true` 无用例覆盖 |

VERDICT: changes-required
计数：🔴 0 · 🟡 2（其中 1 项必修：#1）· 🔵 4

### 轮次 2（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 必修 | 已修 | 文档把 CLI 特例写成三端通例。实测：CLI `pickupQueuedAtStepBoundary` 有 `if (action.kind !== "turn") return` ⇒ 斜杠不消费、返 `undefined`；VSC 同名函数只判贴图 ⇒ 斜杠照常消费并 `return true`；desktop `turn-chain.mjs` `stepBoundaryPickup` 同判 ⇒ 斜杠消费。已改设计档 §7.3 与 ASYNC-POOL §2 按端分列，VSC 档 JSDoc 补一行差异说明。 |
| 2 | 提示 | 已验证 | 与第 1 条同一处证据；三份文本现均按端分别陈述，不再有「斜杠三端一律不置位」的断言。 |
| 3 | 提示 | 已修 | desktop 未消费回布尔 `false`（`turn-chain.mjs` 的 `if (plan === null \|\| plan.images.length > 0) return false`、`suspension-window-turn.mjs` 的 `if (!entry) return false`），非 `undefined`。两份设计档已写明「CLI / VSC 为 `undefined`，desktop 为 `false`，核只按真值判定」。 |
| 4 | 可选 | 无需改 | 建议去掉清位处的 cfg 分支，但 `planning-step.mjs` 清位段实为 `else if (trigger === "queuedInput") state.queuedInputHit = false`，本就无 cfg 分支；`pickPlanningTrigger` 内的 `cfg.onQueuedInput !== false` 是开关判定，必需。 |
| 5 | 提示 | 无需改 | 先清位后注入抛出的顺序与 §7.3 既有描述一致（`runsUsed` 与清位同在成功路径末尾），失败退避沿用既有 `lastPlanFailTurn`。 |
| 6 | 提示 | 已补 | ①「在飞工具未被打断」经三端档头注核实成立（`turn-chain.mjs`「不中断：在飞工具 ∕ signal 零触碰」、`suspension-window-turn.mjs`「非中断通道」）；评审引的 KD-40 坐标在 `docs/desktop/design/PROJECT.md` 已无该编号（仅存于 2026-11-14 批档），故不据此改文案。② 补 desktop 真模块用例：直接 import `createTurnChain`，空队回布尔 `false` 不置位、有队回 `true` 置位。 |

VERDICT: pass

计数：6 条（必修 1 · 提示 4 · 可选 1）；已修 2、已验证 1、已补 1、无需改 2；未修 0。验证读数：本批单测 9/9 绿，`doc_check(gate)` PASS。

## §4 用户批准（主 agent）

用户 2026-11-29 原话：「busy 时排队，步边界 pickup 这个时间点我希望也触发规划步」。需求即批准，本批按此实施，未扩大范围：未改 `initialUserInput` / 锚点语义，未新增界面，未改 `tiny` 装配口径。

同日追加裁定（原话）：「tiny模式要开」。据此把需求 §2.5 的生效面改为三档主会话全开，与实现及设计 §7.3 对齐；代码零改动。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

六份源码/配置文件按 §2 清单落地，三份权威文档同轮同步。

### 单元测试读数

新增 `docs/batches/2026-11-29-queued-pickup-planning-trigger.test.mjs`，8 条用例全部通过：

- `createPlanningState` 初始无插话触发位
- stepwise pickup 到消息 ⇒ turn > 0 立即出 `queuedInput`，压过 advisor 与 timer 让出
- 无触发位时既有优先级逐字不变（`justSetTimer` 仍压在 advisor 之前）
- `onQueuedInput` 关闭 ⇒ 不产生规划
- turn 0 有触发位时先于开局规划判定
- `maxPerRun` 上限与失败退避仍压过插话触发
- `queuedInput` 规划成功后清掉本位、`advisorReviewTypes` 不动
- CLI 步边界 pickup 消费成功返回 `true`，空队列返回 falsy

`node --test docs/batches/2026-11-29-queued-pickup-planning-trigger.test.mjs` → `pass 8 / fail 0`。

### 回归

- `docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs` → `pass 11 / fail 0`。
- `docs/batches/2026-11-28-planning-unconditional-start-and-advisor-verify.test.mjs` → 失败 1 条（`resolvePlanningConfig skips normal autoTurn ... advisorOnly mode`）。核查为**陈旧债**：该用例断言 `advisorOnly` 契约与「normal autoTurn 返回 null」，而现行 `resolvePlanningConfig` 已无 `advisorOnly`（全仓源码仅剩注释里「不再锁死在 `advisorOnly`」一处），改前即失败，与本批无关，未在本批修。

### 文档闸

`doc_check(mode="gate", target=thincoder)` → `DOC-CHECK GATE: PASS`。

### 未覆盖面

- 端到端「真在 TUI/VSC 里 busy 打字⇒pickup⇒规划块出现」未跑真机；本轮验证到单测级（判定 + 置位 + 返回值契约三段），未做 `not integration-test verified`。
- 既有口径冲突已裁定（用户 2026-11-29 原话「tiny模式要开」）：需求 §2.5 原写「子代理、**tiny 模式**、计划模式不触发」，与实现（`resolvePlanningConfig` 只判 `depth` / `upstreamTurn` / `planMode`，无 mode 分支）及设计档 §7.3 的三档全开相反。已改需求 §2.5 为「子代理与计划模式不触发；`tiny` / `normal` / `engineering` 三档主会话均开启」，三处现一致。

## §6 验证与收口（父代理）

**做了什么**：`queuedInput` 触发键全链落地 —— `planning-step.mjs`（标签 / 场景文案 / `queuedInputHit` 状态位 / `turn === 0` 与 `turn > 0` 两处判定 / 成功只清本位 / JSDoc）、`turn-loop.mjs`（pickup 返回值置位）、CLI 与 VSC 的 `queued-pickup.mjs`（消费成功 `return true`）、`config-defaults.mjs`（`onQueuedInput: true`）。三份权威文档同轮同步：需求 §2.5 触发面清单与生效面（按用户裁定改三档全开）、设计 §7.3「八类→九类」与配置默认值、ASYNC-POOL §2 置位语义。

**验证读数**：本批单测 9/9 绿（含 desktop `createTurnChain` 真模块用例：空队回布尔 `false` 不置位、有队回 `true` 置位）；`2026-11-28-planning-async-digest-and-eng-designer.test.mjs` 11/11 绿；`doc_check(mode=gate)` 两次 PASS；独立代码评审 6 条全部核实并回应，`VERDICT: pass`。

**未覆盖与已知边界**：① 端到端真机（TUI / VSC / desktop 内 busy 打字 → 步边界 pickup → 规划块出现）未跑，验证到单测级 —— `not integration-test verified`；② 斜杠首动作三端行为不统一（CLI 不消费、VSC 与 desktop 消费），本批不统一该差异，只在文档如实分列；③ `2026-11-28-planning-unconditional-start-and-advisor-verify.test.mjs` 有一条 `advisorOnly` 旧用例改前即红（该契约在源码中已退役），与本批无关，未修。
