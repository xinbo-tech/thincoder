# 2026-11-28 · task-lifecycle-nudge-and-closeout

> 编制：主 agent · 2026-11-28 · 来源 = 用户反馈「模型会创建 task，但在执行过程中总是不记得更新状态，所有工作都完成了也经常忘了清 task 列表」，并选定「三层一起上」方案。

## 1. 背景与目标

- **根因**：① 正常执行期 `agent.tasks` 仅在压缩后回注，规划步与 `post-turn` 均不展示活任务或提示陈旧；② `task` 仅支持整表覆写 `items`，推进单步或完工清表摩擦高；③ `completion.mjs` 无未闭陈旧任务收尾检查，且全 `done` 仅由 CLI 局部收起，跨端（VSC/Desktop/Server）与持久化易留陈旧面板。
- **目标**：在不破坏 KV Prefix Cache（全部走 B 段动态注入与规划步尾注）且保留「刚记录纯 `pending` 刻意交接不推回（CLI 59-1）」的前提下，落地三层 Harness 治理。

## 2. 改动清单

### 核侧实现
- **新建 `thincoder-core/agent/task-lifecycle.mjs`**（零外部 import 单源叶模块）：
  - `summarizeTaskList`（1-based `#1`/`#2` 紧凑摘要）
  - `buildPlanningTaskHint`（规划步尾注活任务带单 + 未更新轮数）
  - `evaluateTaskStaleNudge`（`TASK_STALE_NUDGE_AT = 5`：有未闭项且连续 5 轮工具未更新 `task` 时经 B 段发 1 条一次性提醒，更新后重臂）
  - `shouldPushbackUnclosedTasks`（`MAX_TASK_CLOSE_PUSHBACKS = 1`：仅 `depth === 0`、非工程模式、非自动回合、异步池空闲、无在途 `timer`，且仍有 `in_progress` 或 `_turnsSinceTaskUpdate > 0` 时至多推回 1 次同步/清空；刚记录纯 `pending` 项直接放行）
  - `clearCompletedTasks`（全员 `done` 时清空 `agent.tasks = []` 并经 `_onTaskUpdate([])` 同步四端）
- **`thincoder-core/agent-tools/task.mjs`**：向后兼容整表 `items`，新增低摩擦增量字段 `complete`（1 起编号 `"1"`、标题子串或 `"all"`）、`start`、顶层 `result` 与 `clear: true`；拒绝空参 `{}` 防误清；更新时复位 `_turnsSinceTaskUpdate` 与 `_taskStaleNudgeSent`，回执附紧凑未闭编号列表。
- **`thincoder-core/agent/planning-step.mjs`**：`buildPlanningPromptMessage` / `runPlanningStep` 在存在未闭任务时拼入 `buildPlanningTaskHint`。
- **`thincoder-core/agent/post-turn.mjs`**：`injectPostTurn` 接入 `evaluateTaskStaleNudge`，经 B 段 `pushInject` 投递。
- **`thincoder-core/agent/completion.mjs`**：在 verify/advisor 守卫后接入 `shouldPushbackUnclosedTasks`（至多 1 次/run）。
- **`thincoder-core/agent/turn-loop.mjs`、`run-start.mjs`、`agent.mjs`**：`depth === 0` 正常收尾与新用户回合起点调用 `clearCompletedTasks`；初始化与按链起点复位 `_turnsSinceTaskUpdate` / `_taskStaleNudgeSent` / `_taskClosePushbacks`（续跑保留）。

### 端壳同步
- **`thincoder-vscode/src/agent/setup.mjs`、`agent-state.mjs`、`src/extension/panel-turn-loop.mjs`**：镜像初始化与复位三个计数/标志位，并于 `runAgent` 正常返回后同步 `agent._tasks = agent.tasks` 使完工自动清表落入持久化槽。
- **`thincoder-cli/src/tui/tool-events.mjs`**：`onTaskUpdate([])` 在清空非空列表时打印 `  [task] cleared` 而非 `0/0`，冗余空清静默。

### 提示词与权威文档同轮更新
- `thincoder-core/prompts/knowledge/tool-task.md`
- `thincoder-core/prompts/discipline-normal.md`
- `docs/core/requirements/AGENT-LOOP.md`（§2.3、§8 第 9 条）
- `docs/core/design/AGENT-LOOP.md`（§6、§7.3、§7.4）
- `docs/core/design/TOOLS.md`（§1、§7.2）

## 3. 验证读数

- `node --test test/unit/task-lifecycle.test.mjs test/unit/task-microstep.test.mjs test/unit/planning-next-move.test.mjs test/integration/pending-task-no-pushback.test.mjs`：**30/30 PASS**（含 CLI 59-1 刻意 pending 交接零推回、增量 `complete`/`start`/`clear`、陈旧轻推与重臂、规划步带单、交卷至多 1 次推回与全员 `done` 完工自动清表端到端验证）。
- `node --test test/integration/tool-description-tiers.test.mjs`：**3/3 PASS**（工具参数描述口径与 CJK/enum 纪律全绿）。
- `node --test thincoder-vscode/test/2026-11-06-vsc-turn-save-slots.test.mjs`：**5/5 PASS**。
- `node scripts/prompt-refs-check.mjs`：命中保持既有基线 **17**（零新增）。
