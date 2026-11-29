# 2026-11-28 · planning-step-task-sync

## 背景与决策

旧版 `task` 清单治理在执行期（`post-turn.mjs` 满 5 轮经 B 段注入 `[System reminder: task list has not been updated...]`）与交卷前（`completion.mjs` `shouldPushbackUnclosedTasks` 强制打回重来一轮）插入系统提醒：
- TUI 会把 `onTurnEnd` 时的末条 `[System reminder:...]` 以警告色印进对话流，交卷打回还会让用户看到模型说完最终回答后突然多出二次收尾回复，明显破坏观感；
- 单纯口头提醒仍依赖模型在执行轮自觉调用 `task`，未必奏效。

本批改为**与周期性独立规划步协同**（用户拍板方案 A，且明确跨多轮任务不一定清空、须视情况决定）：
1. 撤除执行期陈旧提醒（`evaluateTaskStaleNudge`）与交卷前未闭任务回推（`shouldPushbackUnclosedTasks`）；
2. 在独立规划步（含开局 `start` 与周期/拐点规划）中展示当前任务清单与未更新轮数，代码层严格白名单仅放行主会话普通模式的 `task` 工具调用（纯内存更新 + `_onTaskUpdate` 实时刷新四端 UI，不写入 `agent.history`、跳过 `pushContextNudge`、忽略其余任何工具调用）；
3. 开局与盘中提示明确区分「跨多轮继续推进则保留或更新状态」与「已完结或切题再清空/重置」，绝不机械清空；
4. 保留全员 `done` 时的正常收尾与新用户回合起点自动清表（`clearCompletedTasks`）。

## 受影响文件

- `thincoder-core/agent/task-lifecycle.mjs`：移除 `evaluateTaskStaleNudge` / `shouldPushbackUnclosedTasks` 及旧常量；新增 `advanceTaskUpdateTurns`（纯计数不注入）与 `applyPlanningTaskCalls`（白名单静默执行 `task`）；扩展 `buildPlanningTaskHint` 区分开局/盘中与权限语义。
- `thincoder-core/agent/planning-step.mjs`：解析主会话普通模式 `taskTool` 并透传 `canSyncTask`；在 `runPlanningStep` 调用 `applyPlanningTaskCalls` 执行白名单 `task` 同步并在 B 段附简短同步回执（空正文仅调 `task` 时向规划块输出 `[task 已同步]`）。
- `thincoder-core/agent/post-turn.mjs`：改调 `advanceTaskUpdateTurns`，不再向 B 段注入陈旧提醒。
- `thincoder-core/agent/completion.mjs`：移除 `shouldPushbackUnclosedTasks` 交卷回推。
- `thincoder-core/agent-tools/task.mjs`：支持 `ctx.fromPlanning` 跳过 `pushContextNudge`，清理 `_taskStaleNudgeSent`。
- `thincoder-core/agent.mjs`、`thincoder-core/agent/run-start.mjs`、`thincoder-vscode/src/agent/setup.mjs`、`thincoder-vscode/src/agent/agent-state.mjs`：清理退役状态字段 `_taskStaleNudgeSent` 与 `_taskClosePushbacks`，保留 `_turnsSinceTaskUpdate`。
- `thincoder-core/prompts/planning-next-moves.md`、`thincoder-core/prompts/knowledge/tool-task.md`：同步提示词口径。
- `docs/core/requirements/AGENT-LOOP.md`、`docs/core/design/AGENT-LOOP.md`、`docs/core/design/TOOLS.md`：同轮更新需求与设计档。
- `docs/batches/2026-11-28-planning-step-task-sync.test.mjs`：覆盖无打扰记账、零交卷回推、规划步白名单执行 `task`、拒绝非 `task` 工具、空正文清表、跨多轮保留、工程模式/子代理拦截与全员 `done` 自动清表。

## 验证记录

- `node --test docs/batches/2026-11-28-planning-step-task-sync.test.mjs test/integration/pending-task-no-pushback.test.mjs docs/batches/2026-11-28-planning-full-read-and-arch-align.test.mjs docs/batches/2026-11-28-planning-async-digest-and-eng-designer.test.mjs docs/batches/2026-11-28-doc-graph-v2-context-pack.test.mjs`：**39/39 PASS**（含无打扰计数、零交卷回推、规划步白名单执行 `task`、非 `task` 工具拦截、空正文清表、跨多轮保留、工程模式/子代理拒绝、全员 `done` 自动清表与 CLI 59-1 集成用例）。
- `node scripts/prompt-refs-check.mjs`：命中数保持基线 **17**，零新增命中。
