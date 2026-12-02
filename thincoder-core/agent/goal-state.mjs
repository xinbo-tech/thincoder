/**
 * agent/goal-state.mjs — goal mode 状态机单源
 * 设计 = `docs/core/design/GOAL.md` §1；需求 = `docs/core/requirements/GOAL.md` §3。
 * `/goal` 命令与 `goal` 工具都调本档，不各写一份规则。
 */

export const GOAL_CONDITION_MAX = 4000
export const GOAL_STATUSES = Object.freeze(["active", "paused", "complete", "blocked"])

/** 设目标（覆盖已有目标：先清再建，不保留旧字段）。条件即判据。 */
export function setGoal(agent, { condition, source = "user" } = {}) {
  const text = String(condition ?? "").trim()
  if (!text) throw new Error("goal: condition is required — write what counts as done")
  if (text.length > GOAL_CONDITION_MAX) {
    throw new Error(`goal: condition is ${text.length} chars, over the ${GOAL_CONDITION_MAX} limit`)
  }
  agent.goal = {
    condition: text,
    status: "active",
    source,
    startedAt: Date.now(),
    turnsEvaluated: 0,
    tokensSpent: 0,
    lastVerdict: null,
    lastReason: null,
    judgeFailures: 0,
    noProgressTurns: 0,
  }
  return agent.goal
}

/** 暂停：只从 active。 */
export function pauseGoal(agent, reason = null) {
  if (agent.goal?.status !== "active") {
    throw new Error(`goal: cannot pause (current: ${agent.goal?.status ?? "none"})`)
  }
  agent.goal.status = "paused"
  if (reason) agent.goal.lastReason = reason
  return agent.goal
}

/** 恢复：只从 paused；重置计时 / 轮数 / token 基线。 */
export function resumeGoal(agent) {
  if (agent.goal?.status !== "paused") {
    throw new Error(`goal: cannot resume (current: ${agent.goal?.status ?? "none"})`)
  }
  agent.goal.status = "active"
  agent.goal.startedAt = Date.now()
  agent.goal.turnsEvaluated = 0
  agent.goal.tokensSpent = 0
  agent.goal.judgeFailures = 0
  agent.goal.noProgressTurns = 0
  return agent.goal
}

/** 清除：任意状态。 */
export function clearGoal(agent) {
  agent.goal = null
}

/** 状态词（无目标 ⇒ null）。 */
export function goalStatusOf(agent) {
  return agent.goal?.status ?? null
}

/** 裁判判决落账（单源——退出点钩子与工具面共用）。成功落账即清零连续失败计数。 */
export function recordVerdict(agent, { verdict, reason }) {
  if (!agent.goal) return null
  agent.goal.lastVerdict = verdict
  agent.goal.lastReason = reason ?? null
  agent.goal.turnsEvaluated = (agent.goal.turnsEvaluated ?? 0) + 1
  agent.goal.judgeFailures = 0
  if (verdict === "not_yet") agent.goal.noProgressTurns = (agent.goal.noProgressTurns ?? 0) + 1
  else agent.goal.noProgressTurns = 0
  if (verdict === "met") agent.goal.status = "complete"
  else if (verdict === "impossible") agent.goal.status = "blocked"
  return agent.goal
}

/** 裁判失败计数（不放行：达上限 ⇒ paused）。 */
export function recordJudgeFailure(agent, { limit = 3, reason = null } = {}) {
  if (!agent.goal) return null
  agent.goal.judgeFailures = (agent.goal.judgeFailures ?? 0) + 1
  if (agent.goal.judgeFailures >= limit) {
    agent.goal.status = "paused"
    agent.goal.lastReason = reason ?? `judge unavailable ${agent.goal.judgeFailures} times`
  }
  return agent.goal
}

/** 目标期间累计 token（退出点钩子每轮调一次）。 */
export function addGoalTokens(agent, usage) {
  if (!agent.goal || !usage) return
  const n = Number(usage.prompt_tokens ?? 0) + Number(usage.completion_tokens ?? 0)
  if (Number.isFinite(n) && n > 0) agent.goal.tokensSpent = (agent.goal.tokensSpent ?? 0) + n
}