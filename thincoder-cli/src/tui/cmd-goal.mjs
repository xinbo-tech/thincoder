import { C } from "./ansi.mjs"
import { setGoal, pauseGoal, resumeGoal, clearGoal, GOAL_CONDITION_MAX } from "@thincoder/core/agent/goal-state.mjs"

/** /goal command: goal mode（设计 = docs/core/design/GOAL.md §5；需求 = docs/core/requirements/GOAL.md §2）。
 *  `/goal <condition>` 设目标并立即开一轮；`pause` / `resume` / `clear` / `view` 四动作；无参看状态。
 *  与 `goal` 工具共用 `agent/goal-state.mjs` 的状态机——两入口同一套校验与迁移。
 *  ctx: { agent, pushLine, pushLabel, showPicker, askQuestion } */
export async function handleGoalCommand(ctx, args = []) {
  const { agent, pushLine, showPicker, askQuestion } = ctx

  function viewGoal() {
    const g = agent.goal
    if (!g) { pushLine("No goal set", C.dim); return }
    const elapsed = g.startedAt ? Math.round((Date.now() - g.startedAt) / 1000) : 0
    pushLine(`Goal: ${g.condition}`, C.tool)
    pushLine(`  Status: ${g.status} │ Source: ${g.source} │ Elapsed: ${elapsed}s │ Evaluated: ${g.turnsEvaluated ?? 0} │ Tokens: ${g.tokensSpent ?? 0}`, C.dim)
    if (g.lastVerdict) pushLine(`  Last verdict: ${g.lastVerdict}${g.lastReason ? ` — ${g.lastReason}` : ""}`, C.dim)
  }

  function trySet(condition) {
    try {
      setGoal(agent, { condition, source: "user" })
      return true
    } catch (e) {
      pushLine(e.message, C.error)
      return false
    }
  }

  const sub = args[0]?.toLowerCase()
  if (sub === "pause") {
    try { pauseGoal(agent); pushLine("Goal paused", C.tool) } catch (e) { pushLine(e.message, C.error) }
    return
  }
  if (sub === "resume") {
    try { resumeGoal(agent); pushLine("Goal resumed", C.tool) } catch (e) { pushLine(e.message, C.error) }
    return
  }
  if (sub === "clear" || sub === "cancel") {
    if (!agent.goal) { pushLine("No goal set", C.dim); return }
    clearGoal(agent)
    pushLine("Goal cleared", C.tool)
    return
  }
  if (sub === "view") { viewGoal(); return }
  if (sub === "set") {
    const condition = args.slice(1).join(" ").trim()
    if (!condition) { pushLine(`Usage: /goal <condition>  (max ${GOAL_CONDITION_MAX} chars)`, C.error); return }
    if (trySet(condition)) { pushLine(`Goal set: ${agent.goal.condition}`, C.tool); return { startTurn: agent.goal.condition } }
    return
  }
  if (sub) {
    // 无子命令 ⇒ 整串当 condition（主流形：`/goal <condition>`）
    const condition = args.join(" ").trim()
    if (trySet(condition)) { pushLine(`Goal set: ${agent.goal.condition}`, C.tool); return { startTurn: agent.goal.condition } }
    return
  }

  // 无参：显示状态 + picker
  if (agent.goal) viewGoal()
  const entries = [
    { type: "header", text: agent.goal ? `Current goal: ${agent.goal.condition.slice(0, 60)}` : "Actions" },
    { type: "item", text: "Set new goal", action: "set" },
  ]
  if (agent.goal?.status === "active") entries.push({ type: "item", text: "Pause goal", action: "pause" })
  if (agent.goal?.status === "paused") entries.push({ type: "item", text: "Resume goal", action: "resume" })
  if (agent.goal) entries.push({ type: "item", text: "Clear goal", action: "clear" })
  const e = await showPicker("Goal", entries)
  if (!e) return
  if (e.action === "pause") { try { pauseGoal(agent); pushLine("Goal paused", C.tool) } catch (err) { pushLine(err.message, C.error) } return }
  if (e.action === "resume") { try { resumeGoal(agent); pushLine("Goal resumed", C.tool) } catch (err) { pushLine(err.message, C.error) } return }
  if (e.action === "clear") { clearGoal(agent); pushLine("Goal cleared", C.tool); return }
  const condition = await askQuestion(`Enter goal condition (what counts as done, max ${GOAL_CONDITION_MAX} chars):`)
  if (!condition) return
  if (trySet(condition)) { pushLine(`Goal set: ${agent.goal.condition}`, C.tool); return { startTurn: agent.goal.condition } }
}