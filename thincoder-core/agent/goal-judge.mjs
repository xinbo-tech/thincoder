/**
 * agent/goal-judge.mjs — goal mode 独立裁判
 * 设计 = `docs/core/design/GOAL.md` §2；需求 = `docs/core/requirements/GOAL.md` §4。
 * 裁判独立于被评模型：单独配置的模型，只看对话记录，不调工具。
 */
import { flattenHistory } from "../context.mjs"

export const GOAL_JUDGE_TIMEOUT_MS = 30_000
export const GOAL_JUDGE_VERDICTS = Object.freeze(["not_yet", "met", "impossible"])

/** 裁判模型名：goalJudgeModel → subagentModel → null（= 会话模型）。 */
export function resolveJudgeModelName(agent) {
  const cfg = agent.config?.agent ?? {}
  return cfg.goalJudgeModel ?? cfg.subagentModel ?? null
}

/** 裁判 provider：与子代理同一套模型解析（`"provider:model"` / 裸模型名 / `default` 别名）。
 *  单源 = `agent-tools/subagent-async.mjs` 的 `resolveChildProvider`——动态 import 避开 `agent → agent-tools` 静态环。 */
export async function resolveJudgeProvider(agent) {
  const { resolveChildProvider } = await import("../agent-tools/subagent-async.mjs")
  return resolveChildProvider(agent, resolveJudgeModelName(agent))
}

/** 最近对话记录（用户真实指示 + assistant 文本 + 工具调用名与结果摘要，截断到窗口内）。 */
function transcriptOf(agent, { maxChars = 12_000 } = {}) {
  const flat = flattenHistory(agent.history)
  const lines = []
  for (const m of flat) {
    if (m.role === "user") {
      const raw = typeof m.content === "string"
        ? m.content
        : Array.isArray(m.content)
          ? m.content.map((p) => (typeof p?.text === "string" ? p.text : "")).filter(Boolean).join("\n")
          : ""
      const text = raw.trim()
      if (text && !/^\[System reminder:/i.test(text)) lines.push(`user: ${text.slice(0, 1000)}`)
    } else if (m.role === "assistant") {
      const text = typeof m.content === "string" ? m.content : ""
      if (text) lines.push(`assistant: ${text.slice(0, 1500)}`)
      for (const tc of m.tool_calls ?? []) {
        const name = tc.function?.name ?? tc.name ?? "?"
        const args = String(tc.function?.arguments ?? tc.arguments ?? "").slice(0, 200)
        lines.push(`tool-call: ${name} ${args}`)
      }
    } else if (m.role === "tool") {
      const text = typeof m.content === "string" ? m.content : ""
      lines.push(`tool-result: ${text.slice(0, 400)}`)
    }
  }
  const joined = lines.join("\n")
  return joined.length > maxChars ? joined.slice(-maxChars) : joined
}

/** 判一次：`{ verdict, reason }`；失败抛错（调用方计数，不放行）。 */
export async function judgeGoal(agent, { signal } = {}) {
  const goal = agent.goal
  if (!goal) throw new Error("goal-judge: no goal")
  const { chat } = await import("../provider/index.mjs")
  const provider = await resolveJudgeProvider(agent)
  const timeout = AbortSignal.timeout(GOAL_JUDGE_TIMEOUT_MS)
  const sig = signal ? AbortSignal.any([signal, timeout]) : timeout
  const res = await chat(provider, {
    // 模型语义参数（2026-12-03 批，台账 #133）：判官调用的会话设置（不再是 provider 条目属性）。
    modelParams: agent.modelParams,
    // 会话设置（模型窗口声明 ∥ 档位上限）——判官调用的窗口封顶与会话同源（2026-12-03 批）。
    settings: agent.config,
    messages: [{
      role: "user",
      content: `You are an independent goal judge. Decide whether this goal's condition holds, based only on the transcript below.

Goal condition (what counts as done):
${goal.condition}

Transcript (most recent last):
${transcriptOf(agent) || "(no activity recorded)"}

Answer with exactly one verdict line, then one sentence of reason:
VERDICT: not_yet | met | impossible

- met: the condition's check has actually run and passed, and the transcript shows it.
- impossible: the goal cannot be reached (missing permission, contradictory requirement, external blocker).
- not_yet: anything else, including "looks close" or "planned but not run".`,
    }],
    tools: [],
    signal: sig,
    logCtx: {
      stage: "goal", kind: "goal-judge",
      role: agent._role ?? null, depth: 0,
      session: agent._sessionStart ?? null, cwd: agent.cwd,
      traces: agent.config?.traces?.enabled !== false,
    },
  })
  const text = String(res.content ?? "").trim()
  const m = /VERDICT:\s*(not_yet|met|impossible)/i.exec(text)
  if (!m) throw new Error(`goal-judge: unparseable verdict "${text.slice(0, 200)}"`)
  const verdict = m[1].toLowerCase()
  const reason = text.slice(m.index + m[0].length).replace(/^[\s:—-]+/, "").trim() || null
  return { verdict, reason }
}