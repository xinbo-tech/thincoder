/**
 * advisor/history.mjs — advisor history extraction: agent response table and conversation background.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"
// 拍平投影与位置换算：机读线按轮嵌套，响应表扫描在拍平视图上做，起点由位置换算一次。
import { flattenHistory, flatIndexOf } from "../context-push.mjs"

export const ADVISOR_MD_PATH = ".thincoder/advisor.md"
const AGENT_RESPONSE_HEADER = "| # | Action | Detail |"

const DEFAULT_CRITERIA = `Review the code changes, focusing on:
1. Correctness: logic errors, edge cases, off-by-one, incomplete modifications
2. Security: unhandled exceptions, null references, resource leaks, race conditions
3. Consistency: alignment with existing project patterns and conventions
4. Completeness: missing callers, imports, or follow-up changes
5. Maintainability: vague naming, missing comments, overly complex logic`

/**
 * Extract the agent's response table (| # | Action | Detail |) — the fix-claims
 * reference for convergence rounds.
 * Semantics: with a delivery watermark, scan FORWARD from it — the review instance passes
 * its delivery watermark (`agent._advisorResponseAnchor`, a line position `{ turn, msg }`),
 * so the table taken is the one written after THIS review's delivery. Without a watermark
 * (legacy direct callers — no watermark), fall back to scanning BACKWARD for the most
 * recent table. The agent response is a focus aid only — format drift falls
 * back to the no-response text and never drives control flow (decision
 * 2026-08-08).
 * 机读线按轮嵌套：本函数收嵌套线，内部拍平一次（`flattenHistory`）；第二参收位置 `{ turn, msg }`
 * （调用点传 `agent._advisorResponseAnchor`）。键那位轮元素已不在线上（位置越过线尾——被摘要切走）
 * ⇒ 起点 0：线上留下的每条都在投递之后。
 * @param {Array} history — 机读线（嵌套轮）
 * @param {{turn:number,msg:number}|number} [since] — 投递水位：从该位置起前向扫（旧数字形照收）
 * @returns {string|null} the response table content, or null
 */
export function extractAgentResponseTable(history, since) {
  const turns = Array.isArray(history) ? history : []
  const entries = flattenHistory(turns)
  let start
  if (since && typeof since === "object") {
    // 位置越过线尾的两种形态都要回落 0：① 那个轮元素已被摘要切走（`since.turn` 越界）；
    // ② 该轮内层因压缩变短（`since.msg` 越界）。只判 turn 不够——`flatIndexOf` 对 msg 越界是
    // 抱错不夹取，一个过时水位就会把评审子代理当场打挂（实测形态：`invalid msg 20 in turn 7 (0..15)`）。
    const turnMsgs = Array.isArray(turns[since.turn]?.messages) ? turns[since.turn].messages.length : 0
    const stale = since.turn >= turns.length || !Number.isInteger(since.msg) || since.msg > turnMsgs
    start = stale ? 0 : flatIndexOf(turns, since)
  } else if (typeof since === "number") {
    start = since
  }
  if (start !== undefined) {
    for (let i = Math.max(0, start); i < entries.length; i++) {
      const m = entries[i]
      if (m.role !== "assistant" || typeof m.content !== "string") continue
      if (m.content.includes(AGENT_RESPONSE_HEADER)) return m.content
    }
    return null
  }
  for (let i = entries.length - 1; i >= 0; i--) {
    const m = entries[i]
    if (m.role !== "assistant" || typeof m.content !== "string") continue
    if (m.content.includes(AGENT_RESPONSE_HEADER)) return m.content
  }
  return null
}

/**
 * Load review criteria: project .thincoder/advisor.md if present,
 * otherwise the built-in defaults.
 */
export function loadAdvisorMd(cwd) {
  try {
    return readFileSync(join(cwd, ADVISOR_MD_PATH), "utf8")
  } catch {
    return DEFAULT_CRITERIA
  }
}

/** Extract recent user↔assistant exchanges (up to maxTurns) for intent context.
 *  第二参调用面不变；`history` 收拍平视图（`flattenHistory(agent.history)`——调用点传）。 */
export function extractConversationBackground(history, maxTurns = 3) {
  const entries = Array.isArray(history) ? history : []
  const lines = []
  let turns = 0
  for (let i = entries.length - 1; i >= 0 && turns < maxTurns; i--) {
    const m = entries[i]
    if (m.role === "tool" || m.role === "system") continue
    if (typeof m.content !== "string") continue
    if (m.content.startsWith("[System reminder:") || m.content.startsWith("[System mode:") || m.content.startsWith("[Relevant memories")) continue
    // ^ [System mode:] is not currently generated anywhere — kept as forward-looking
    // defensive filtering in case convergence messages ever adopt a different prefix.
    if (m.role === "user" || m.role === "assistant") {
      lines.unshift(`${m.role === "user" ? "User" : "Assistant"}: ${m.content.slice(0, 400)}`)
      if (m.role === "user") turns++
    }
  }
  return lines.length > 0 ? lines.join("\n\n") : null
}
