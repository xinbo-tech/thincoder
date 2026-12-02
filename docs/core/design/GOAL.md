# 目标模式（GOAL）· 设计

> 需求 = `docs/core/requirements/GOAL.md`；工具面装配 = `docs/core/design/TOOLS.md` §1；回合环 = `docs/core/design/AGENT-LOOP.md`。

## 1. 状态机

`agent.goal` 是唯一载体，字段：

| 字段 | 含义 |
|---|---|
| `condition` | 目标与判据合一的文本（≤4000 字符） |
| `status` | `active` / `paused` / `complete` / `blocked` |
| `source` | `user`（`/goal`）∥ `model`（`goal` 工具） |
| `startedAt` | 本轮 active 起点（resume 重置） |
| `turnsEvaluated` | 裁判已判轮数（resume 重置） |
| `tokensSpent` | 目标期间累计 token（resume 重置） |
| `lastVerdict` | 最近一次裁判判决 `not_yet` / `met` / `impossible` |
| `lastReason` | 最近一次裁判理由 |
| `judgeFailures` | 连续裁判失败计数 |

迁移表：

| 从 | 动作 | 到 |
|---|---|---|
| 无 | `set` | `active` |
| `active` | `pause` | `paused` |
| `paused` | `resume` | `active`（重置 `startedAt` / `turnsEvaluated` / `tokensSpent`） |
| 任意 | `clear` | 无（`agent.goal = null`） |
| `active` | 裁判 `met` | `complete` |
| `active` | 裁判 `impossible` | `blocked` |
| `active` | 裁判失败达上限 | `paused` |

`set` 覆盖已有目标：先 `clear` 再建，不保留旧字段。

单源 = `thincoder-core/agent/goal-state.mjs`，导出 `setGoal` / `pauseGoal` / `resumeGoal` / `clearGoal` / `goalStatusOf`。`/goal` 命令与 `goal` 工具都调它，不各写一份。

## 2. 裁判

单源 = `thincoder-core/agent/goal-judge.mjs`。

`judgeGoal(agent, { signal })` ⇒ `{ verdict, reason }`。

- 模型 = `agent.config.agent.goalJudgeModel` → `agent.config.agent.subagentModel` → `agent.provider.model`。
- 输入 = 目标条件 + 最近对话记录（assistant 文本 + 工具调用名与结果摘要，截断到窗口内）。
- 不调工具（`tools: []`）。
- 输出契约：首行 `VERDICT: not_yet|met|impossible`，次行起为理由。
- 超时 30 秒；失败抛错，由调用方计数。

为什么独立模型：同一个模型评审自己会偏向「我完成了」。主流四家都用独立裁判。

## 3. 退出点钩子

`turn-loop.mjs` 的 `response.toolCalls.length === 0` 分支，在 `handleCompletion` 之后、`return cr.content` 之前：

```text
if (depth === 0 && agent.goal?.status === "active" && !signal?.aborted) {
  const verdict = await judgeGoal(agent, { signal })
  ...
}
```

- `not_yet` ⇒ `pushInject` 裁判理由 + `continue`（自动开下一轮）。
- `met` ⇒ `agent.goal.status = "complete"` + 记录 `lastVerdict` + `return`。
- `impossible` ⇒ `agent.goal.status = "blocked"` + 记录 + `return`。
- 裁判抛错 ⇒ `judgeFailures += 1`；< 3 ⇒ 注入「裁判不可用」+ `continue`；≥ 3 ⇒ `status = "paused"` + `return` 并报原因。
- 轮数上限：`turnsEvaluated >= goalTurns` ⇒ `status = "paused"` + `return` 并报原因。
- 无进展：连续 3 轮 `not_yet` 且本轮无工具调用 ⇒ `status = "paused"` + `return`。

为什么在退出点：goal mode 的语义是「模型想停时，裁判决定能不能停」。放在 `handleCompletion` 之后，是因为完成守卫（verify / advisor 推回）优先——那些是「活没干完」的硬门，goal 是「目标没达成」的软门。

## 4. 工具面

`goal` 工具（`thincoder-core/agent-tools/goal.mjs`）保留三动作：

- `set`：`condition` 必填，≤4000 字符；写 `agent.goal`（`source: "model"`）；`pushContextNudge`。
- `cancel`：`agent.goal = null`；`pushContextNudge`。
- `view`：返回当前目标全字段。

删 `complete` / `blocked`：裁判权威，模型不自判。

`readonly: true` 保留：只改 agent 内存状态，不改文件系统（同 `task` / `context` 先例）。

`/goal` 命令（`thincoder-cli/src/tui/cmd-goal.mjs`）与工具共用 §1 的单源函数。

## 5. 端面

- CLI：`/goal <condition>` / `/goal pause` / `/goal resume` / `/goal clear` / `/goal`（无参看状态）。
- Desktop：`ev:goal` 载荷 `{ status, condition, startedAt, turnsEvaluated, tokensSpent, lastReason }`；🎯 徽标在 `active` 时显示。
- VSC：`_goal` 是端侧镜像载体，核写 `goal` 后经 `onTurnEnd` 回填 `_goal`，再经 `ev:goal` 回传 webview。

状态词三端统一：`active` / `paused` / `complete` / `blocked`。不再有 `completed` 映射。

## 6. 验证

- 状态机迁移表逐条单测。
- 裁判三判决 + 失败计数 + 超时。
- 退出点钩子：`not_yet` 续跑、`met` 停止、`impossible` 停止、失败 3 次暂停、轮数上限暂停、无进展暂停。
- 两入口同校验：`/goal set` 与 `goal set` 对同一输入给同一结果。
- 端面载荷字段与状态词。

## 7. 配置键

`agent.goalTurns`（默认 200）：轮数上限，消费点 = 退出点钩子，设置 UI = `/config` 菜单项。

`agent.goalJudgeModel`（默认 null = 回落 `subagentModel`）：裁判模型，消费点 = `goal-judge.mjs`，设置 UI = `/config` 菜单项。