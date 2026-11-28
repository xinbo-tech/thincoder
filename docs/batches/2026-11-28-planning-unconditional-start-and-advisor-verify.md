# 批次记录：Planning next moves 全量开局规划 + Advisor 评审结论核实专项节点

- 日期：2026-11-28
- 性质：规划步触发策略与防盲从评审护栏增强

## 1. 需求背景

用户针对 `Planning next moves` 提出两项明确要求：
1. **开局计划不再区分任务复杂度**：取消原 `TRIVIAL_INPUT_RE` / `COMPLEX_START_CUE_RE` / `CONTINUE_INPUT_RE` 启发式筛选，任意非空用户输入在首轮前一律先做开局规划；
2. **文档/代码 `advisor` 评审后的关键节点规划单列**：同步 `advisor` 返回结论与异步 `advisor` 报告投递到消化轮（`autoTurn`）后，不再混入通用 `milestone`，而是单列为最高优先级的 `advisor` 专项规划节点，明确警告模型有囫囵吞枣、照单全收的倾向，要求动盘前先对照真实代码行、权威文档或实跑读数逐条核实评审意见。

## 2. 改动方案

- **`thincoder-core/agent/planning-step.mjs`**：
  - `PLANNING_DEFAULTS` 新增 `onAdvisor: true`；
  - 移除 `CONTINUE_INPUT_RE` / `TRIVIAL_INPUT_RE` / `COMPLEX_START_CUE_RE`，`shouldPlanOnStart(input)` 简化为仅判非空字符串；更新 `TRIGGER_LABELS.start`（`开局规划`）与 `TRIGGER_REASONS.start`（覆盖单步简洁动作与复杂任务完整规划）；
  - 新增 `extractAdvisorReviewType(result)`、`isAdvisorReviewCall(result)`、`describeAdvisorScope(types)`，将 `advisor` 从 `isMilestoneToolCall` 拆出独立记账（`state.advisorReviewTypes`），按 `design` / `code` 动态生成专项标签（`文档/设计评审结论核实规划` / `代码评审结论核实规划`）与专项核实指令（严禁囫囵吞枣、照单全收，先核对源码/权威文档/实跑读数再判「成立 / 待核 / 误判或越界」）；
  - `resolvePlanningConfig` 支持 `hasAdvisorDelivery`：在常规 `autoTurn` 保持关闭的前提下，当本轮投递了异步 `advisor` 评审报告且 `onAdvisor: true` 时以 `advisorOnly: true` 放行；
  - `pickPlanningTrigger` 赋予 `advisor` 最高优先级且不受冷却限制，在 `turn === 0`（异步消化轮）与 `turn > 0`（同步 `advisor` 返回后）均优先触发；`runPlanningStep` 结束后清空 `state.advisorReviewTypes`。
- **`thincoder-core/agent/run-start.mjs`**：
  - `deliverSettledAsync` 在注入 `role === "advisor"` 的异步条目时记录 `agent._deliveredAdvisorReviews`（含 `id` 与 `reviewType`）。
- **`thincoder-core/agent/turn-loop.mjs`**：
  - `runTurnLoopBody` 消费 `agent._deliveredAdvisorReviews`，将 `hasAdvisorDelivery` 传入 `resolvePlanningConfig`、将 `advisorReviewTypes` 传入 `createPlanningState`，并移除不再使用的 `hasHistory` 入参。
- **`thincoder-core/config-defaults.mjs`**：
  - `DEFAULTS.agent.planningNextMoves` 同步补入 `onAdvisor: true`。
- **`thincoder-core/prompts/planning-next-moves.md`**：
  - 第 1 项补充针对文档/代码 `advisor` 评审结论的核实纪律：严禁囫囵吞枣照单全收，先对照代码行/权威文档/实跑读数分类核实再动手。
- **`docs/core/design/AGENT-LOOP.md`**（§7.3）：
  - 同步更新配置默认值（`onAdvisor: true`）、常规 `autoTurn` 放行异步 `advisor` 消化轮、`start` 全量开局与七类触发节点口径。

## 3. 验证

- `node --test docs/batches/2026-11-28-planning-unconditional-start-and-advisor-verify.test.mjs`
- `node scripts/prompt-refs-check.mjs`（基线 17 条不涨）
