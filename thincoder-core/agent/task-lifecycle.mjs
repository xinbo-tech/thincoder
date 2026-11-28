/**
 * agent/task-lifecycle.mjs — 任务清单运行期提醒、收尾闭环与完工清理的单源纯逻辑。
 *
 * 三层治理（零外部 import，供 `planning-step.mjs` / `post-turn.mjs` / `completion.mjs` / `turn-loop.mjs` / `run-start.mjs` 共用）：
 * 1. 执行期可见性与陈旧轻推：`buildPlanningTaskHint` + `evaluateTaskStaleNudge`（连续 N 轮未更新且有未闭项 ⇒ B 段一次性轻推，更新后重臂）；
 * 2. 交卷前有界收尾推回：`shouldPushbackUnclosedTasks`（至多 1 次/run；仅当存在 `in_progress` 或更新后又推进过工具轮时触发，
 *    允许刻意记录 `pending` 后立即交接，不打断在途异步池 / timer 等待态）；
 * 3. 完工自动清理：`clearCompletedTasks`（全员 `done` 时于正常收尾或新用户回合起点清空 `agent.tasks` 并经 `_onTaskUpdate([])` 同步四端）。
 */

export const TASK_STALE_NUDGE_AT = 5
export const MAX_TASK_CLOSE_PUSHBACKS = 1

function clipTitle(title, maxLen = 60) {
  const s = String(title ?? "").replace(/\s+/g, " ").trim()
  if (s.length <= maxLen) return s
  return `${s.slice(0, maxLen - 1)}…`
}

/**
 * 汇总任务清单计数与紧凑未闭项摘要（1-based 编号与 `task` 工具的 `complete`/`start` 对齐）。
 * @param {Array<{title?:string, status?:string}>} tasks
 * @param {{maxOpen?:number}} [opts]
 */
export function summarizeTaskList(tasks, { maxOpen = 4 } = {}) {
  const list = Array.isArray(tasks) ? tasks : []
  let done = 0
  let inProgress = 0
  let pending = 0
  const openParts = []

  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const status = item?.status ?? "pending"
    if (status === "done") {
      done += 1
      continue
    }
    if (status === "in_progress") inProgress += 1
    else pending += 1
    if (openParts.length < maxOpen) {
      openParts.push(`#${i + 1} [${status}] ${clipTitle(item?.title)}`)
    }
  }

  const open = inProgress + pending
  const hidden = open - openParts.length
  const summary = hidden > 0
    ? `${openParts.join("; ")}; …+${hidden} more`
    : openParts.join("; ")

  return {
    total: list.length,
    done,
    open,
    inProgress,
    pending,
    allDone: list.length > 0 && open === 0,
    summary,
  }
}

/** 构造规划步尾注中的当前任务清单提示行；无未闭项时返回空串。 */
export function buildPlanningTaskHint(tasks, turnsSinceTaskUpdate = 0) {
  const info = summarizeTaskList(tasks)
  if (info.open === 0) return ""
  const stale = Math.max(0, Number(turnsSinceTaskUpdate) || 0)
  const staleNote = stale > 0 ? `，距上次更新已过 ${stale} 轮` : ""
  return `\n当前任务清单（${info.done}/${info.total} done${staleNote}）：${info.summary} —— 若某步已完成或即将收尾，请在下一步顺手用 \`task\` 同步状态（\`complete\`/\`start\`）或 \`task({ clear: true })\` 清空。`
}

/**
 * 每工具轮末评估是否注入一次任务清单陈旧轻推（纯状态更新 + 返回注入串 | `null`）。
 * 规则：仅 `depth === 0` 且非工程模式；有未闭项且连续 `threshold` 轮未调 `task` 时发 1 条，
 * 发后静默直至下一次 `task` 更新或清单清空后重臂。
 */
export function evaluateTaskStaleNudge(agent, { depth = 0, results = [], threshold = TASK_STALE_NUDGE_AT } = {}) {
  if (!agent || depth !== 0 || agent.config?.agent?.engineering === true) return null
  const info = summarizeTaskList(agent.tasks)
  if (info.open === 0) {
    agent._turnsSinceTaskUpdate = 0
    agent._taskStaleNudgeSent = false
    return null
  }
  const list = Array.isArray(results) ? results : []
  if (list.length === 0) return null
  if (list.some((r) => r?.toolCall?.name === "task")) {
    agent._turnsSinceTaskUpdate = 0
    agent._taskStaleNudgeSent = false
    return null
  }

  const turns = (agent._turnsSinceTaskUpdate ?? 0) + 1
  agent._turnsSinceTaskUpdate = turns
  if (agent._taskStaleNudgeSent || turns < threshold) return null

  agent._taskStaleNudgeSent = true
  return `[System reminder: task list has not been updated for ${turns} tool turns (${info.done}/${info.total} done, ${info.open} open: ${info.summary}). Sync progress now if the active step finished or shifted — e.g. \`task({ complete: ["1"], start: "2" })\`, or \`task({ clear: true })\` once all work is done.]`
}

/**
 * 交卷前检查是否仍有未闭且已陈旧的任务清单，决定是否做一次有界收尾推回（每 run 至多 1 次）。
 * 不触发面：`depth > 0` / 工程模式 / 自动回合 / 异步池在飞 / 存在在途 `timer` / 刚用 `task` 刻意留下的纯 `pending` 交接清单。
 */
export function shouldPushbackUnclosedTasks(agent, { depth = 0, taskPushbacks = 0, poolActive = false } = {}) {
  if (!agent || depth !== 0 || agent.config?.agent?.engineering === true || agent._inAutoTurn === true) {
    return { pushback: false, reminder: null }
  }
  if (taskPushbacks >= MAX_TASK_CLOSE_PUSHBACKS) {
    return { pushback: false, reminder: null }
  }
  if (poolActive || (Array.isArray(agent._pendingTimers) && agent._pendingTimers.length > 0)) {
    return { pushback: false, reminder: null }
  }

  const info = summarizeTaskList(agent.tasks)
  if (info.open === 0) {
    return { pushback: false, reminder: null }
  }
  // 允许刚调完 `task` 且仅留 `pending` 项（无 `in_progress`、之后未再跑工具轮）的刻意交接，不额外拖轮次。
  if (info.inProgress === 0 && (agent._turnsSinceTaskUpdate ?? 0) === 0) {
    return { pushback: false, reminder: null }
  }

  return {
    pushback: true,
    reminder:
      `[System reminder: your task list still has ${info.open} unclosed item(s) (${info.summary}). ` +
      `Before finishing: if all work is done, clear the list with \`task({ clear: true })\` or mark completed items \`done\`; ` +
      `if any item is genuinely unfinished or blocked, update its status accurately and state what remains in your reply.]`,
  }
}

/**
 * 若任务清单全部为 `done`，清空 `agent.tasks` 并经 `_onTaskUpdate([])` 同步四端面板与徽标。
 * @returns {boolean} 是否实际执行了清理
 */
export function clearCompletedTasks(agent) {
  if (!agent || !Array.isArray(agent.tasks) || agent.tasks.length === 0) return false
  if (!agent.tasks.every((t) => t?.status === "done")) return false
  agent.tasks = []
  agent._turnsSinceTaskUpdate = 0
  agent._taskStaleNudgeSent = false
  agent._onTaskUpdate?.([])
  return true
}
