# 批次记录：Planning next moves 完整异步消化轮支持 + `eng-designer` 防过度设计复查节点

- 日期：2026-11-28
- 性质：规划步异步消化轮闭环与设计席交付防过度工程专项节点

## 1. 根因与需求背景

1. **异步消化轮缺口**：原实现仅对投递了异步 `advisor` 的消化轮以 `advisorOnly: true` 放行首轮，导致：
   - 非 `advisor` 异步消化轮（`eng-designer` / `explore` / `eng-coder` / `escalate` / `consult` / `bg` / `browser`）与 `timerTurn` 定时唤醒轮全程无规划；
   - `advisor` 消化轮在首轮后被 `advisorOnly` 锁死，后续多轮查改代码、连错或压缩均无规划兜底；
   - 消化轮与定时唤醒轮没有新用户输入，导致主任务锚点（`goal`）为空。
2. **`eng-designer` 防过度设计/过度工程专项节点**：在 `eng-designer` 完成交付（无论异步投递进消化轮、回合尾非挂起结转、还是同步阻塞返回）进入模型上下文那一刻，单列触发 `engDesigner` 规划步，提醒在实现前先审视并削薄多余抽象层、新档、门禁或配置开关。

## 2. 改动方案

- **`thincoder-core/agent/planning-step.mjs`**：
  - 新增 `classifyDeliveredAsync(entry)` 单源分类真正投递进上下文的异步条目（`advisor` / `engDesigner` / `async`，排除取消与报错/评审失败）；
  - 新增 `isEngDesignerToolCall(result)` 识别同步阻塞 `subagent(role="eng-designer", async=false)`，并从 `isMilestoneToolCall` 拆出；
  - 新增 `extractLastRealUserGoal(history)` 逆向回溯最近一条真实用户消息（跳过系统提醒/异步注入），供异步消化轮与定时唤醒轮锚定主目标；
  - `resolvePlanningConfig` 接收 `timerTurn`，除 `upstreamTurn`（阻塞中的子代理上行问询轮）外，对全部非上行 `autoTurn` 异步消化轮与 `timerTurn` 定时唤醒轮完整放行（移除 `advisorOnly` 封锁）；
  - `createPlanningState` 从 `deliveredAsync` 初始化 `advisorReviewTypes` / `engDesignerHit` / `asyncDeliveredRoles`（兼容旧 `advisorReviewTypes` 入参）；
  - `pickPlanningTrigger`：首轮按 `advisor` → `engDesigner` → 异步 `milestone` → `timerTurn` 开局 → 用户轮开局序触发（零投递空重试消化轮首轮返回 `null`）；`turn > 0` 完整开放压缩、`engDesigner`、里程碑、连错、连探针与周期规划；
  - `buildPlanningPromptMessage` 与 `runPlanningStep`：新增 `engDesigner`（`设计席交付后复查`）、`timerTurn` 首轮（`定时唤醒规划`）与异步消化 `milestone`（`异步结果消化复盘`）场景提示与锚点；成功时**仅清除本次实际消费的触发位**，避免同批并发到达的 `advisor` + `engDesigner` 互相吞掉。
- **`thincoder-core/agent/run-start.mjs` & `thincoder-core/agent/run-stages.mjs`**：
  - `deliverSettledAsync`（消费挂起/pending 投递）与 `collectSettledAsync`（非挂起回合尾注入结转 `_carriedAsyncDeliveries`）统一通过 `classifyDeliveredAsync` 记入 `agent._deliveredAsyncItems`，确保只在报告实际进入模型上下文时触发（不在未投递前提前扫池，也不因出池丢事件）。
- **`thincoder-core/agent.mjs` & `thincoder-core/agent/turn-loop.mjs`**：
  - 透传 `timerTurn`；`runTurnLoopBody` 消费 `agent._deliveredAsyncItems` 并计算 `anchorGoal`（用户输入 → `_goal.objective` → `extractLastRealUserGoal(agent.history)`）传入 `runPlanningStep`。
- **`thincoder-core/prompts/planning-next-moves.md`**：第 1 项追加 1 句针对 `eng-designer` 交付的防过度设计/过度工程自查纪律。
- **`docs/core/design/AGENT-LOOP.md`**（§7.3）：同轮同步异步消化轮/定时唤醒轮放行口径、八类触发节点（含 `engDesigner`）、按投递触发、单触发位复位与真实用户目标回溯。

## 3. 验证

- `node --test docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs`
- `node --test test/integration/advisor-guard-reminder-cap.test.mjs test/integration/digest-empty-round.test.mjs test/integration/auto-turn-domain-lifetime.test.mjs`
- `node scripts/prompt-refs-check.mjs`（维持基线 17 条不涨）
