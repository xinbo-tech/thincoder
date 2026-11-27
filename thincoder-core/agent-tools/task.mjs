// F-CC4（CONTEXT-COMPACTION.md §6.16.5）：task 列表变更 ⇒ 方向转换轻推（本档只调用；文案/去重单源 = agent-tools/context.mjs）
import { pushContextNudge } from "./context.mjs"
import { DESC } from "../tools/shared.mjs"

/** Common synonyms LLMs tend to use — normalize to canonical values */
const STATUS_ALIASES = {
  completed: "done",
  finished: "done",
  complete: "done",
  done: "done",
  pending: "pending",
  todo: "pending",
  open: "pending",
  waiting: "pending",
  in_progress: "in_progress",
  inprogress: "in_progress",
  active: "in_progress",
  running: "in_progress",
  working: "in_progress",
}

function normalizeStatus(raw) {
  if (!raw) return "pending"
  const key = String(raw).toLowerCase().replace(/[\s_-]+/g, "")
  return STATUS_ALIASES[key] ?? STATUS_ALIASES[raw] ?? null
}

function normalizeTargets(raw) {
  if (!Array.isArray(raw)) return []
  return raw.map((t) => String(t ?? "").trim()).filter(Boolean).slice(0, 12)
}

/**
 * task tool: micro-step planning and progress tracking (Claude Code's todo mode +
 * lightweight per-slice targets/evidence/verify/result fields; zero write gates, zero reminders).
 * 描述面 = `tool-docs/task.md`（DESC() 加载）；仅改 agent 内部状态（readonly）；ctx.agent 由 runAgent 注入。
 */
export const taskTool = {
  name: "task",
  description: DESC("task"),
  parameters: {
    type: "object",
    properties: {
      items: {
        type: "array",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "Short summary of this micro-step." },
            status: { type: "string", enum: ["pending", "in_progress", "done"] },
            targets: {
              type: "array",
              items: { type: "string" },
              description: "Optional file paths touched in this micro-step slice (ideally 1-3).",
            },
            evidence: {
              type: "string",
              description: "Optional verified facts or anchors read before editing this step.",
            },
            verify: {
              type: "string",
              description: "Optional targeted check to run right after completing this step.",
            },
            result: {
              type: "string",
              description: "Optional observed verification reading recorded when marking this step done.",
            },
          },
          required: ["title", "status"],
        },
      },
    },
    required: ["items"],
  },
  readonly: true,
  async execute(args, ctx) {
    // Keep only non-done items + the 3 most recently completed (for context reference), max 20 to prevent accumulation
    const warnings = []
    const raw = (args.items ?? []).map((it) => {
      const normalized = normalizeStatus(it.status)
      if (normalized && normalized !== it.status) {
        warnings.push(`status "${it.status}" normalized to "${normalized}"`)
      } else if (!normalized) {
        warnings.push(`"${it.status}" is not valid (use: pending | in_progress | done)`)
      }
      const title = String(it.title ?? "").trim()
      if (!title) {
        warnings.push(`empty title skipped (item was: ${JSON.stringify(it).slice(0, 100)})`)
      }
      const entry = {
        title,
        status: normalized ?? "pending",
      }
      const targets = normalizeTargets(it.targets)
      if (targets.length > 0) entry.targets = targets
      const evidence = typeof it.evidence === "string" ? it.evidence.trim() : ""
      if (evidence) entry.evidence = evidence.slice(0, 300)
      const verify = typeof it.verify === "string" ? it.verify.trim() : ""
      if (verify) entry.verify = verify.slice(0, 240)
      const result = typeof it.result === "string" ? it.result.trim() : ""
      if (result) entry.result = result.slice(0, 240)
      return entry
    }).filter((t) => t.title.length > 0)
    const pending = raw.filter((t) => t.status !== "done")
    const recentDone = raw.filter((t) => t.status === "done").slice(-3)
    const items = [...pending, ...recentDone].slice(0, 20)
    ctx.agent.tasks = items
    ctx.agent._onTaskUpdate?.(items)
    if (ctx.depth === 0) pushContextNudge(ctx.agent) // F-CC4 轻推（§6.16.5——depth-0 门：子代理拿不到 context 工具）
    const done = items.filter((i) => i.status === "done").length
    const open = items.length - done
    const active = items.filter((i) => i.status === "in_progress")
    if (active.length > 1) {
      warnings.push(`${active.length} items are in_progress — prefer 1 micro-step slice at a time`)
    }
    const activeLine = active.length === 1
      ? (() => {
          const cur = active[0]
          const parts = [`Active step: ${cur.title}`]
          if (cur.targets?.length) parts.push(`targets: ${cur.targets.join(", ")}`)
          if (cur.verify) parts.push(`verify: ${cur.verify}`)
          return `\n${parts.join(" | ")}`
        })()
      : ""
    const warningText = warnings.length > 0 ? ` ⚠️ ${warnings.join("; ")}` : ""
    return `Task list updated: ${done}/${items.length} done` +
      (open > 0 ? ` — ${open} item(s) still open.` : " — all done.") + warningText + activeLine
  },
}
