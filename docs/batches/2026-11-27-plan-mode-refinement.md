# 批档：PLAN 模式深度锤炼（稳态单槽策略 + 结构化审批退出闭环）

- 日期：2026-11-27
- 范围：`thincoder-core/agent-tools/plan.mjs`、`agent/run-stages.mjs`、`context.mjs`、`agent-tools/step.mjs`、`tool-docs/plan.md`、`prompts/knowledge/tool-plan.md`、`thincoder-desktop/src/main/agent-bridge.mjs`、`agent-host.mjs`、`test/unit/plan-mode.test.mjs`。

## 1. 背景与问题

原有 `PLAN` 模式停留在早期原型，存在四个短板：
1. `plan(action="exit")` 无计划正文参数，调用即裸关 `planMode = false`，缺乏用户审批闸；
2. 每 2/5 轮往 `_pendingInject` 周期刷 reminder（且残留不存在的 `the current plan file exempt` 幽灵句），既污染上下文又影响前缀缓存；
3. 规划策略单薄，未吸收四步只读查证、决策完备要求与「口头确认≠批准」防线；
4. Desktop 端在模型自行调用 `plan` 工具翻转 `planMode` 后未即时推送 `ev:flags` 刷新工具栏徽标。

## 2. 改动方案

1. **稳态单槽策略（`PLAN_MODE_POLICY` + `syncPlanSlot`）**：
   - 将高密度规划规则（口头确认不算批准、四步只读查证、禁止在规划期写盘或预填 `task`、决策完备 Markdown 计划、单一 `plan(action="exit", plan=...)` 出口）收编为 `PLAN_MODE_POLICY`，统一写入 A 段 `agent._inject["plan"]` 格位；
   - `run-stages.mjs` 回合头（非 `_forkedStep`）与 `context.mjs` 压缩回注共用 `syncPlanSlot(agent)`，彻底移除 2/5 轮周期 reminder 轰炸；
   - `clearPlanMode(agent)` 同步清空 `plan` 格与历史 `_pendingInject` 残留。
2. **`plan(action="exit", plan="# Title\n...")` 审批闭环**：
   - 校验 `plan` 为非空 Markdown 且含 `# <Title>` 标题，否则保持 `planMode = true` 返回可操作错误；
   - 无交互 `ctx.onQuestion` 通道时安全失败（保持 `planMode = true` 不擅自解禁写权）；
   - 有交互通道时先通过 `ctx.onOutput?.(planText)` 将全文送入运行中工具输出面，再调用 `ctx.onQuestion` 弹出 `Approve & implement` / `Keep planning (revise)`（三端原生自带自由修订意见与取消）；仅用户明确批准才置 `planMode = false` 并清槽，其余路径一律留在规划态并将反馈回流模型继续修订。
3. **Desktop 实时旗标同步**：
   - `thincoder-desktop/src/main/agent-bridge.mjs` 与 `agent-host.mjs` 注入 `flagsOf`，在 `plan` / `eng` 工具成功结算后即时发出 `ev:flags` 刷新工具栏 PLAN 徽标。

## 3. 同步更新的状态档

- `docs/core/design/TOOLS.md` §1：补记普通模式 `plan` 工具稳态槽、结构化审批闭环与端侧旗标同步契约。
- `docs/core/design/CONTEXT-COMPACTION.md` §1.1：将 `plan` 格写入方更新为 `agent-tools/plan.mjs` 的 `syncPlanSlot`。
- `docs/core/design/STEP-FORK.md` §2.4：同步分叉跳过 `syncPlanSlot(agent)` 与 `pushTimeReminder(agent)` 的说明。

## 4. 验收

- 新增单测：`test/unit/plan-mode.test.mjs`
- 回归测试：`test/unit/prompt-and-cache-stability.test.mjs`、`test/unit/step-fork.test.mjs`、`test/unit/tool-description-tiers.test.mjs`、`test/integration/tiny-mode.test.mjs`、`thincoder-desktop` `npm test`、`thincoder-vscode/test/2026-11-13-vsc-work-mode.test.mjs`
- 文档门禁：`doc_check(mode="gate")` + `node scripts/prompt-refs-check.mjs`（基线 17 不上升）。
