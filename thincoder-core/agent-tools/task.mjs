import { DESC } from "../tools/shared.mjs"
import { summarizeTaskList } from "../agent/task-lifecycle.mjs"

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

function queryTasks(agent, action, ref) {
  const list = Array.isArray(agent?.tasks) ? agent.tasks : []
  const view = (it, index) => ({
    index: index + 1,
    title: String(it?.title ?? ""),
    status: it?.status ?? "pending",
  })
  if (action === "list") return JSON.stringify({ items: list.map(view) })
  if (!String(ref ?? "").trim()) return "Error: action:'get' requires ref (1-based number or title substring)."
  const index = resolveTaskMatchIndex(list, ref)
  if (index === -1) return `Error: no task matched "${String(ref ?? "").trim()}"`
  return JSON.stringify(view(list[index], index))
}

function normalizeCompleteRefs(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x ?? "").trim()).filter(Boolean)
  if (typeof raw === "string") {
    const s = raw.trim()
    if (!s) return []
    if (s.startsWith("[")) {
      try {
        const parsed = JSON.parse(s)
        if (Array.isArray(parsed)) return parsed.map((x) => String(x ?? "").trim()).filter(Boolean)
      } catch { /* fall back to literal single ref */ }
    }
    return [s]
  }
  return []
}

function normalizeItemsArg(raw) {
  if (Array.isArray(raw)) return raw
  if (typeof raw === "string") {
    const s = raw.trim()
    if (s.startsWith("[")) {
      try {
        const parsed = JSON.parse(s)
        if (Array.isArray(parsed)) return parsed
      } catch { /* ignore invalid JSON string */ }
    }
  }
  return null
}

function resolveTaskMatchIndex(list, rawRef) {
  const ref = String(rawRef ?? "").trim()
  if (!ref) return -1
  if (/^#?\d+$/.test(ref)) {
    const idx = Number(ref.replace(/^#/, "")) - 1
    return idx >= 0 && idx < list.length ? idx : -1
  }
  const needle = ref.toLowerCase()
  const exact = list.findIndex((it) => String(it?.title ?? "").trim().toLowerCase() === needle)
  if (exact !== -1) return exact
  const openSub = list.findIndex((it) => it?.status !== "done" && String(it?.title ?? "").toLowerCase().includes(needle))
  if (openSub !== -1) return openSub
  return list.findIndex((it) => String(it?.title ?? "").toLowerCase().includes(needle))
}

function applyIncrementalUpdates(list, { complete, start, warnings }) {
  if (Array.isArray(complete) && complete.length > 0) {
    const markAll = complete.some((r) => {
      const s = String(r ?? "").trim().toLowerCase()
      return s === "all" || s === "*"
    })
    if (markAll) {
      for (const it of list) {
        if (it.status !== "done") it.status = "done"
      }
    } else {
      for (const ref of complete) {
        const idx = resolveTaskMatchIndex(list, ref)
        if (idx === -1) {
          warnings.push(`no task matched "${String(ref ?? "").trim()}"`)
          continue
        }
        list[idx].status = "done"
      }
    }
  }
  if (start !== undefined && start !== null && String(start).trim() !== "") {
    const idx = resolveTaskMatchIndex(list, start)
    if (idx === -1) {
      warnings.push(`no task matched "${String(start).trim()}"`)
    } else {
      list[idx].status = "in_progress"
    }
  }
}

/**
 * task tool: micro-step planning and progress tracking (whole-list replace,
 * incremental complete/start transitions, and explicit clear).
 * 描述面 = `tool-docs/task.md`（DESC() 加载）；仅改 agent 内部状态（readonly）；ctx.agent 由 runAgent 注入。
 */
export const taskTool = {
  name: "task",
  description: DESC("task"),
  parameters: {
    type: "object",
    properties: {
      action: {
        type: "string",
        enum: ["list", "get"],
        description: "Read current tasks without changing state. Use get with ref.",
      },
      ref: {
        type: "string",
        description: "1-based task number or title substring for action:'get'.",
      },
      items: {
        type: "array",
        description: "Full replacement list of tasks; pass [] to clear. Omit when using clear, complete, or start.",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "Short summary of this micro-step." },
            status: { type: "string", enum: ["pending", "in_progress", "done"] },
          },
          required: ["title", "status"],
        },
      },
      clear: {
        type: "boolean",
        description: "Set true to clear the entire task list once all work is finished.",
      },
      complete: {
        type: "array",
        items: { type: "string" },
        description: "1-based task numbers (e.g. \"1\"), title substrings, or \"all\" to mark done without resending items.",
      },
      start: {
        type: "string",
        description: "1-based task number (e.g. \"2\") or title substring to mark in_progress without resending items.",
      },
    },
  },
  readonly: true,
  async execute(args = {}, ctx) {
    const action = typeof args.action === "string" ? args.action.trim().toLowerCase() : ""
    if (action) {
      if (action !== "list" && action !== "get") return `Error: unsupported action "${action}"`
      if (["items", "clear", "complete", "start"].some((key) => args[key] !== undefined)) {
        return "Error: action:'list'/'get' cannot be combined with task updates."
      }
      return queryTasks(ctx.agent, action, args.ref)
    }

    const parsedItems = normalizeItemsArg(args.items)
    const completeRefs = normalizeCompleteRefs(args.complete)
    const hasItems = Array.isArray(parsedItems)
    const hasComplete = completeRefs.length > 0
    const hasStart = args.start !== undefined && args.start !== null && String(args.start).trim() !== ""
    const wantsClear = args.clear === true || (hasItems && parsedItems.length === 0 && !hasComplete && !hasStart)

    if (!wantsClear && !hasItems && !hasComplete && !hasStart) {
      return "Error: pass items (full list), clear: true, or complete/start to update tasks."
    }

    if (wantsClear) {
      ctx.agent.tasks = []
      ctx.agent._turnsSinceTaskUpdate = 0
      ctx.agent._onTaskUpdate?.([])
      return "Task list cleared."
    }

    // Keep only non-done items + the 3 most recently completed (for context reference), max 20 to prevent accumulation
    const warnings = []
    let working
    if (hasItems) {
      working = parsedItems.map((it) => {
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
        return {
          title,
          status: normalized ?? "pending",
        }
      }).filter((t) => t.title.length > 0)
    } else {
      working = (Array.isArray(ctx.agent.tasks) ? ctx.agent.tasks : []).map((it) => ({
        title: it?.title,
        status: it?.status,
      }))
    }

    if (hasComplete || hasStart) {
      applyIncrementalUpdates(working, {
        complete: completeRefs,
        start: args.start,
        warnings,
      })
    }

    const pending = working.filter((t) => t.status !== "done")
    const recentDone = working.filter((t) => t.status === "done").slice(-3)
    const items = [...pending, ...recentDone].slice(0, 20)
    ctx.agent.tasks = items
    ctx.agent._turnsSinceTaskUpdate = 0
    ctx.agent._onTaskUpdate?.(items)
    const info = summarizeTaskList(items, { maxOpen: 6 })
    const active = items.filter((i) => i.status === "in_progress")
    if (active.length > 1) {
      warnings.push(`${active.length} items are in_progress — prefer 1 micro-step slice at a time`)
    }
    const openLine = info.open > 0 ? `\nOpen: ${info.summary}` : ""
    const warningText = warnings.length > 0 ? ` ⚠️ ${warnings.join("; ")}` : ""
    return `Task list updated: ${info.done}/${items.length} done` +
      (info.open > 0 ? ` — ${info.open} item(s) still open.` : " — all done.") + warningText + openLine
  },
}
