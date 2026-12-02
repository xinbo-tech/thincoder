// F-CC4（CONTEXT-COMPACTION.md §6.16.5）：goal 任一状态变更 ⇒ 方向转换轻推（本档只调用；文案/去重单源 = agent-tools/context.mjs）
import { pushContextNudge } from "./context.mjs"
import { DESC } from "../tools/shared.mjs"
import { setGoal, clearGoal, GOAL_CONDITION_MAX } from "../agent/goal-state.mjs"

/**
 * goal tool: 模型代用户设 / 取消 / 查看长期目标。
 * 设计 = `docs/core/design/GOAL.md` §4；需求 = `docs/core/requirements/GOAL.md` §2。
 * 完成判定归独立裁判（`agent/goal-judge.mjs`），本工具不自判完成——`complete` / `blocked` 已退役。
 */
export const goalTool = {
  name: "goal",
  description: DESC("goal"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: ["set", "cancel", "view"], description: "Goal lifecycle action" },
      condition: { type: "string", description: `What counts as done — the goal and its completion criterion in one string (required for 'set', max ${GOAL_CONDITION_MAX} chars)` },
    },
    required: ["action"],
  },
  readonly: true,
  async execute(args, ctx) {
    const agent = ctx.agent
    if (args.action === "view") {
      if (!agent.goal) return "No goal set."
      const g = agent.goal
      return [
        `Goal: ${g.condition}`,
        `Status: ${g.status}`,
        `Source: ${g.source}`,
        `Turns evaluated: ${g.turnsEvaluated ?? 0}`,
        `Tokens spent: ${g.tokensSpent ?? 0}`,
        `Last verdict: ${g.lastVerdict ?? "(none)"}`,
        `Last reason: ${g.lastReason ?? "(none)"}`,
      ].join("\n")
    }
    if (args.action === "cancel") {
      if (!agent.goal) return "No goal to cancel."
      clearGoal(agent)
      if (ctx.depth === 0) pushContextNudge(agent) // F-CC4（depth-0 门）
      return "Goal cleared. The loop stops at the next exit point."
    }
    if (args.action === "set") {
      try {
        setGoal(agent, { condition: args.condition, source: "model" })
      } catch (e) {
        return `Error: ${e.message}`
      }
      if (ctx.depth === 0) pushContextNudge(agent) // F-CC4（depth-0 门）
      return `Goal set: ${agent.goal.condition}\nThe loop keeps running until an independent judge says the condition holds, or the turn budget runs out.`
    }
    return `Error: unknown action '${args.action}'.`
  },
}