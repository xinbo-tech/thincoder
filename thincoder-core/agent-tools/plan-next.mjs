/**
 * agent-tools/plan-next.mjs — Structured phase-transition planning tool (`plan_next`, AGENT-LOOP.md §7.3).
 *
 * Dual-layer fusion with `agent/planning-step.mjs`:
 * - Normal cadence: when the model finishes a batch of tool calls and prepares to summarize
 *   progress / switch to the next phase (or pivot away from a disproved hypothesis), it calls
 *   `plan_next` (alone or in parallel with the next tools). Required JSON schema fields force
 *   structured reflection on confirmed facts, unverified gaps / web-search need, and concrete
 *   next moves with verification criteria.
 * - Unified three-face UI: `uiPhase: "planning"` instructs `dispatch.mjs` to emit the formatted
 *   block directly into `callbacks.onReasoning(..., { phase: "planning" })` in call order (before
 *   any subsequent parallel tools) without opening a duplicate tool card.
 * - Safety-net reset: a successful `plan_next` call resets the Harness `planningState` counters
 *   (`turnsSincePlan`, `probeStreak`, `errorStreak`, `justCompacted`) without consuming `maxPerRun`.
 */
import { DESC } from "../tools/shared.mjs"

function cleanText(val, max = 500) {
  if (typeof val !== "string") return ""
  return val.trim().replace(/\r\n/g, "\n").slice(0, max)
}

function normalizeMoves(raw) {
  if (Array.isArray(raw)) {
    return raw.map((m) => cleanText(typeof m === "string" ? m : String(m ?? ""), 300)).filter(Boolean).slice(0, 4)
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim().split(/\r?\n/).map((s) => s.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean).slice(0, 4)
  }
  return []
}

/** Format `plan_next` arguments into a compact Markdown block for the unified Planning next moves UI. */
export function formatPlanNextBlock(args = {}) {
  const facts = cleanText(args?.facts)
  const gaps = cleanText(args?.gaps_and_search)
  const moves = normalizeMoves(args?.next_moves)
  const label = args?.pivot === true ? "换向复盘" : "阶段换档规划"
  const lines = [`**[${label}]**`]
  if (facts) lines.push(`- **已证实事实**：${facts}`)
  if (gaps) lines.push(`- **待证假设与检索**：${gaps}`)
  if (moves.length > 0) {
    lines.push("- **下一步**：")
    for (let i = 0; i < moves.length; i++) {
      lines.push(`  ${i + 1}. ${moves[i]}`)
    }
  }
  return `${lines.join("\n")}\n`
}

/** Emit the formatted `plan_next` block into the unified `phase: "planning"` reasoning channel. */
export function emitPlanNextUi(args, callbacks) {
  if (!callbacks?.onReasoning) return
  const trigger = args?.pivot === true ? "pivot" : "self"
  callbacks.onReasoning(formatPlanNextBlock(args), { phase: "planning", trigger, source: "plan_next" })
}

export const planNextTool = {
  name: "plan_next",
  description: DESC("plan_next"),
  parameters: {
    type: "object",
    properties: {
      facts: {
        type: "string",
        description: "Confirmed facts observed so far (files, symbols, commands, or errors).",
      },
      gaps_and_search: {
        type: "string",
        description: "Unverified hypotheses or blind spots; state whether external docs or web search is needed before further probing.",
      },
      next_moves: {
        type: "array",
        items: { type: "string" },
        minItems: 1,
        maxItems: 4,
        description: "Concrete next 1-3 actions with verification criteria, or why it is time to deliver the final answer.",
      },
      pivot: {
        type: "boolean",
        description: "Optional. Set true when abandoning a disproved hypothesis or changing direction.",
      },
    },
    required: ["facts", "gaps_and_search", "next_moves"],
  },
  readonly: true,
  parallel: true,
  uiPhase: "planning",
  emitUi: emitPlanNextUi,
  async execute(args, ctx) {
    const facts = cleanText(args?.facts)
    const gaps = cleanText(args?.gaps_and_search)
    const moves = normalizeMoves(args?.next_moves)
    if (!facts && !gaps && moves.length === 0) {
      return "Error: plan_next requires non-empty facts, gaps_and_search, and next_moves."
    }
    if (!ctx?._uiEmitted) {
      emitPlanNextUi(args, ctx?.callbacks)
    }
    const n = moves.length
    const pivotTag = args?.pivot === true ? " (pivot)" : ""
    return `Plan recorded${pivotTag} (${n} next move${n === 1 ? "" : "s"}). Proceed directly.`
  },
}
