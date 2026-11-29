/**
 * agent/task-lifecycle.mjs — 任务清单规划步协同同步与完工清理的单源纯逻辑。
 *
 * 四项职责（零外部 import，供 `planning-step.mjs` / `post-turn.mjs` / `turn-loop.mjs` / `run-start.mjs` / `agent-tools/task.mjs` 共用）：
 * 1. 未更新轮数记账：`advanceTaskUpdateTurns`（仅维护 `agent._turnsSinceTaskUpdate` 供规划步判断是否陈旧，不向消息流注入任何打扰提醒）；
 * 2. 规划步协同同步：`buildPlanningTaskHint` + `createTaskSyncStreamFilter` + `extractAndApplyPlanningTaskSync`
 *    （规划步全程禁止调用任何工具；清单非空时由模型按需在规划文本末尾附 `<task_sync>{...}</task_sync>`，
 *    流式渲染与注入均自动剥离该标签并静默调用 `task` 更新内存态与四端 UI，跨多轮任务可视情况保留或继续，绝不机械清空）；
 * 3. 完工自动清理：`clearCompletedTasks`（全员 `done` 时于正常收尾或新用户回合起点清空 `agent.tasks` 并经 `_onTaskUpdate([])` 同步四端）；
 * 4. 收尾自检：`buildTaskSweepReminder`（清单还有未闭项时构造一次提醒，交 `turn-loop.mjs` 收尾段注入并多给一轮，
 *    由模型自己判断「真没干完」还是「干完了状态没跟上」——上一条只盖得住「已全员 done」，这一条盖「状态没跟上」）。
 */

export const MAX_PLANNING_TASK_CALLS = 3

const OPEN_TAG = "<task_sync>"
const CLOSE_TAG = "</task_sync>"
const TASK_SYNC_BLOCK_RE = /<task_sync>\s*([\s\S]*?)\s*<\/task_sync>/gi
const TASK_SYNC_DANGLING_RE = /<task_sync>[\s\S]*$/i

function clipTitle(title, maxLen = 60) {
  const s = String(title ?? "").replace(/\s+/g, " ").trim()
  if (s.length <= maxLen) return s
  return `${s.slice(0, maxLen - 1)}…`
}

function parseTaskSyncPayload(raw) {
  let s = String(raw ?? "").trim()
  if (!s) return null
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(s)
  if (fenced) s = fenced[1].trim()
  try {
    const parsed = JSON.parse(s)
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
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

/**
 * 构造规划步尾注中的当前任务清单提示行；清单为空时返回空串。
 * - 当 `canSyncTask` 为真（主会话普通模式且活工具表含 `task`）时，引导规划步在末尾按需附 `<task_sync>{...}</task_sync>` 标签，
 *   严禁通过工具调用发射任何 tool_calls；
 * - 强调跨多轮任务可继续保留或推进、仅在确实完结或切题时清空/重置，绝不机械清空。
 */
export function buildPlanningTaskHint(tasks, turnsSinceTaskUpdate = 0, { trigger = "", canSyncTask = false } = {}) {
  const info = summarizeTaskList(tasks)
  if (info.total === 0) return ""
  const stale = Math.max(0, Number(turnsSinceTaskUpdate) || 0)
  const staleNote = stale > 0 ? `，距上次更新已过 ${stale} 轮` : ""

  if (info.allDone) {
    if (!canSyncTask) return ""
    return `\n当前任务清单（${info.done}/${info.total} 已全部 done）：若无后续延续步骤，可在规划笔记末尾另起一行输出 \`<task_sync>{"clear":true}</task_sync>\` 静默清空（仍禁止调用任何工具）；若要展开新一阶段，可输出 \`<task_sync>{"items":[...]}\</task_sync>\`。`
  }

  if (!canSyncTask) {
    return `\n当前任务清单（${info.done}/${info.total} done${staleNote}）：${info.summary}。`
  }

  if (trigger === "start") {
    return `\n当前任务清单（${info.done}/${info.total} done${staleNote}）：${info.summary} —— 请结合本轮用户输入视情况决定：若是跨多轮继续推进同一任务，可保持不动或在规划笔记末尾另起一行附 \`<task_sync>{"complete":["1"],"start":"2"}</task_sync>\` 同步进度；若旧清单已完结或本轮切换为无关新任务，可附 \`<task_sync>{"clear":true}</task_sync>\` 清空或 \`{"items":[...]}\` 重建（切勿机械清空未完成的跨轮任务，且严禁调用任何工具）。`
  }

  return `\n当前任务清单（${info.done}/${info.total} done${staleNote}）：${info.summary} —— 若某步已完成、状态落后于实际进展或全部完工，可在规划笔记末尾另起一行附 \`<task_sync>{"complete":["1"],"start":"2"}</task_sync>\` 或 \`<task_sync>{"clear":true}</task_sync>\` 静默同步（支持 \`complete\`/\`start\`/\`items\`/\`clear\`/\`result\`，严禁调用任何工具）；若任务尚在进行且状态准确，则不输出该标签。`
}

/**
 * 每工具轮末维护 `agent._turnsSinceTaskUpdate`（纯状态记账，不注入任何系统提醒）。
 * 供下一次规划步感知清单多久未更新；无未闭项或本轮已调 `task` 时清零。
 */
export function advanceTaskUpdateTurns(agent, { depth = 0, results = [] } = {}) {
  if (!agent || depth !== 0 || agent.config?.agent?.engineering === true) return 0
  const info = summarizeTaskList(agent.tasks)
  if (info.open === 0) {
    agent._turnsSinceTaskUpdate = 0
    return 0
  }
  const list = Array.isArray(results) ? results : []
  if (list.length === 0) return agent._turnsSinceTaskUpdate ?? 0
  if (list.some((r) => r?.toolCall?.name === "task")) {
    agent._turnsSinceTaskUpdate = 0
    return 0
  }
  const turns = (agent._turnsSinceTaskUpdate ?? 0) + 1
  agent._turnsSinceTaskUpdate = turns
  return turns
}

/**
 * 流式过滤规划步正文中的 `<task_sync>...</task_sync>` 机器标签，避免原始 JSON 闪现到三端规划块。
 * 任意分片粒度（含单字符分片）均安全；未闭合尾部在 `flush()` 时丢弃。
 */
export function createTaskSyncStreamFilter(emit) {
  let inTag = false
  let buf = ""

  return {
    push(chunk) {
      if (!chunk) return
      buf += chunk
      while (buf.length > 0) {
        if (!inTag) {
          const idx = buf.toLowerCase().indexOf(OPEN_TAG)
          if (idx !== -1) {
            if (idx > 0) emit(buf.slice(0, idx))
            buf = buf.slice(idx + OPEN_TAG.length)
            inTag = true
            continue
          }
          const lastLt = buf.lastIndexOf("<")
          if (lastLt !== -1 && buf.length - lastLt < OPEN_TAG.length && OPEN_TAG.startsWith(buf.slice(lastLt).toLowerCase())) {
            if (lastLt > 0) emit(buf.slice(0, lastLt))
            buf = buf.slice(lastLt)
            break
          }
          emit(buf)
          buf = ""
          break
        } else {
          const idx = buf.toLowerCase().indexOf(CLOSE_TAG)
          if (idx !== -1) {
            buf = buf.slice(idx + CLOSE_TAG.length)
            inTag = false
            continue
          }
          if (buf.length >= CLOSE_TAG.length) {
            buf = buf.slice(-(CLOSE_TAG.length - 1))
          }
          break
        }
      }
    },
    flush() {
      if (!inTag && buf) emit(buf)
      buf = ""
    },
  }
}

/**
 * 从规划步文本中剥离 `<task_sync>...</task_sync>` 标签，并在主会话普通模式下静默调用 `taskTool.execute` 同步状态。
 * - 不写入 `agent.history`，传 `fromPlanning: true` 跳过 `pushContextNudge`；
 * - 工程模式、子代理或无 `taskTool` 时仍剥离标签但不执行任何状态变更；
 * - 解析失败或执行异常优雅降级，不阻断规划步与主循环。
 * @returns {Promise<{ cleanedText: string, synced: boolean, applied: number, ignored: number, receipt: string }>}
 */
export async function extractAndApplyPlanningTaskSync(agent, text, { taskTool = null, depth = 0, signal } = {}) {
  const raw = typeof text === "string" ? text : ""
  const payloads = []
  let cleaned = raw.replace(TASK_SYNC_BLOCK_RE, (_m, inner) => {
    payloads.push(inner)
    return ""
  })
  cleaned = cleaned.replace(TASK_SYNC_DANGLING_RE, "").trim()

  const canExec = Boolean(
    agent
    && taskTool
    && typeof taskTool.execute === "function"
    && depth === 0
    && agent.config?.agent?.engineering !== true,
  )
  if (!canExec || payloads.length === 0) {
    return { cleanedText: cleaned, synced: false, applied: 0, ignored: payloads.length, receipt: "" }
  }

  let applied = 0
  let ignored = 0
  let lastReceipt = ""

  for (const rawInner of payloads) {
    if (applied >= MAX_PLANNING_TASK_CALLS) {
      ignored += 1
      continue
    }
    const args = parseTaskSyncPayload(rawInner)
    if (!args) {
      ignored += 1
      continue
    }
    try {
      const out = await taskTool.execute(args, {
        agent,
        depth,
        signal,
        cwd: agent.cwd,
        fromPlanning: true,
      })
      const msg = typeof out === "string" ? out.trim() : ""
      if (msg && !msg.startsWith("Error:")) {
        applied += 1
        lastReceipt = msg.split("\n")[0].trim()
      } else {
        ignored += 1
      }
    } catch {
      ignored += 1
    }
  }

  return { cleanedText: cleaned, synced: applied > 0, applied, ignored, receipt: lastReceipt }
}

/**
 * 收尾自检提醒：清单还有未闭项时构造一次，交给收尾段注入。
 * 判据不是「谁做完了」而是「清单状态跟没跟上」——只有模型答得了，本函数只把问题摆清楚。
 * 三条出口都给：状态落后 ⇒ `complete` 结清；全部做完 ⇒ `clear` 清表；确实没做完 ⇒ 不动清单、在交付里说明。
 * 空清单与全员 `done` 都返回空串：前者无事可做，后者该走 `clearCompletedTasks` 的自动清表，不该拿它去问模型。
 * 末行是诚实边界：留着陈旧清单可以补救，标错状态会把没做的活记成做完。
 * @param {Array<{title?:string, status?:string}>} tasks
 * @returns {string}
 */
export function buildTaskSweepReminder(tasks) {
  const info = summarizeTaskList(tasks)
  if (info.total === 0 || info.open === 0) return ""
  return [
    "[Task list sweep: 任务清单还有未闭项]",
    `当前清单 ${info.done}/${info.total} done，未闭：${info.summary}。`,
    "本回合即将收尾，请对照上面每一行判断它到底做完没有：",
    "① 已经做完、只是状态没跟上 ⇒ 用 `task({ complete: [\"N\"] })` 结清（可同时带 `start` / `result`）；",
    "② 全部做完 ⇒ `task({ clear: true })` 清掉整张表；",
    "③ 确实没做完、要跨轮继续 ⇒ 不要动清单，在交付回复里说明剩余项与下一步。",
    "不要为了清表把没做的项标成 done —— 留着一张陈旧清单可以补救，标错状态会把没做的活记成做完。",
  ].join("\n")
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
  agent._onTaskUpdate?.([])
  return true
}
