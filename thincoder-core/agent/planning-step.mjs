/**
 * agent/planning-step.mjs — Harness 驱动的独立「Planning next moves」规划步（AGENT-LOOP.md §7.3）。
 *
 * 目标：补齐轻量推理模型在长链路/复杂任务中容易隧道视野或潦草跳步的短板——由 Harness 在高价值节点
 * （复杂任务开局 / 连续排障探测 / 连续报错 / 长循环防跑偏 / 压缩后重定锚）主动插入 1 轮受控规划调用：
 *  - 请求参数与常规 `callModelTurn` 保持 100% 一致（同 `provider`、同 `tools`、不发 `tool_choice: "none"`，避免服务端切换模板分裂 KV 前缀缓存），
 *    经 `prompts/planning-next-moves.md` 禁调工具并在代码层忽略任何返回的 `toolCalls`（零执行副作用）；
 *  - 默认复用当前会话 provider 与 `assembleRequestMessages` 完整前缀（KV Prefix Cache 高命中）；
 *  - 支持通过 `agent.planningNextMoves.model` / `reasoningEffort` 单独配置更强规划模型或更高思考力度；
 *  - 输出（含思考流与最终规划正文）经 `onReasoning(chunk, { phase: "planning", trigger })` 实时流向三端独立「Planning next moves」块，
 *    并通过 B 段 `pushInject` 注入紧随其后的执行轮（不污染永久历史，失败时优雅降级不阻断主循环）。
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { PROMPTS_DIR } from "../prompt-files.mjs"
import { chat } from "../provider/index.mjs"
import { parseModelRef } from "../config.mjs"
import { assembleRequestMessages, pushInject } from "../context.mjs"
import { FILE_MUTATORS } from "./helpers.mjs"
import { isWebSearchTool, preferredWebSearchTool } from "./setup-reminders.mjs"

export const PLANNING_DEFAULTS = Object.freeze({
  enabled: true,
  onStart: true,
  onMilestone: true,
  intervalTurns: 2,
  probeThreshold: 3,
  errorThreshold: 2,
  onCompaction: true,
  maxPerRun: 50,
  minCooldownTurns: 0,
  model: null,
  reasoningEffort: null,
})

/** B 段注入规划结论的最大字符数（以及空正文回退原始思考流时的尾部截断上限，防止数千字草稿灌爆下轮上下文）。 */
export const PLAN_INJECT_MAX_CHARS = 1200
export const PLAN_REASONING_FALLBACK_MAX_CHARS = 900
/** 单回合执行满该工具轮数后，规划步追加显式偏航核对提醒（防陷入支线技术细节忘掉主任务）。 */
export const PLAN_DRIFT_WARN_TURN = 8

/** 将用户本回合原始诉求压成单行主任务锚点（用于长回合中后段防偏航）。 */
export function summarizeGoalForAnchor(input, maxChars = 160) {
  const clean = typeof input === "string" ? input.replace(/\s+/g, " ").trim() : ""
  if (!clean) return ""
  return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars - 1)}…`
}

/** 诊断/探针类工具集合（`ssh` 仅 `send`/`read`/缺省算探针，`connect`/`put`/`get`/`disconnect` 不计入）。 */
export const DIAG_PROBE_TOOLS = new Set(["ssh", "bash", "read_history", "process"])
const SSH_NON_PROBE_ACTIONS = new Set(["connect", "put", "get", "disconnect", "close", "list"])

const CONTINUE_INPUT_RE = /^(continue|go|go\s+on|next|proceed|继续|继续吧|接着|接着做|往下|下一步)[。！!？?.…\s]*$/i
const TRIVIAL_INPUT_RE = /^(ok|okay|yes|no|y|n|thanks|thx|hi|hello|continue|go|done|好|好的|行|可以|继续|继续吧|确认|是的|对|谢谢|你好|您好|签入|提交|先签入|你先签入|[a-d1-4](\s*[+/&,，、]\s*[a-d1-4])?)[。！!？?.…\s]*$/i
const COMPLEX_START_CUE_RE = /(排查|报错|错误|异常|失败|为什么|怎么解决|怎么回事|原因|慢|卡|超时|静默|错字|bug|error|exception|crash|fail|slow|timeout|hang|设计|方案|架构|重构|实现|新增|改造|迁移|优化|部署|调优|分析|对比|调研|检查一下|看一下|review|refactor|design|deploy|investigate|debug)/i

const TRIGGER_LABELS = Object.freeze({
  start: "复杂任务开局规划",
  milestone: "阶段结果复盘",
  error: "连续报错换向复盘",
  probe: "连续排障探测复盘",
  compaction: "上下文压缩后重定锚",
  interval: "长循环防跑偏复盘",
})

const TRIGGER_REASONS = Object.freeze({
  start: "动手前先拆清用户的真正目标与隐含约束：凡涉及本项目规则/设计/部署先查项目文档，凡涉及外部软硬件/框架/模型/引擎问题首轮即并行上网查官方文档与社区一手 issue（不要靠记忆猜），再把独立只读取证合并并行发出。",
  milestone: "上一轮刚收回评审/子代理/分叉调研的结果：不要照单全收也不要草率略过，先对照原目标、项目文档与实盘核验关键结论、挑出尚未闭环的分歧或遗漏，再定下一步是修偏还是推进。",
  error: "同一方向已连续失败：禁止微调参数盲目重试——先从报错原文判断是前提错了、状态变了还是用法不对；需要时立刻查项目文档核对约束或上网查该报错/工具的一手文档与已知 bug，再换路径推进。",
  probe: "已连续多轮跑本地探针却仍未定根因或改盘——警惕隧道视野！先跳出当前命令链做两件事：① 立刻查本项目相关文档核对前置约定，并上网搜外部软件/引擎/硬件/驱动的已知 issue 与官方文档（不要从零硬猜）；② 设计能一次区分两个竞争假设的对照实验，而不是继续打同类探针。",
  compaction: "上下文刚经过压缩，细节可能已被折叠：先重新对齐用户原始目标、已证伪的死路（避免重踩）以及尚未核查的项目文档或未落盘/未验证挂账，再定接下来最关键的推进动作。",
  interval: "本回合已连续执行多轮工具：先对照用户原始任务检查有没有被支线技术细节带偏，只补会直接推进核心交付的关键缺口，非阻塞旁枝只记备忘不深挖。",
})

let _cachedChecklist = null
/** 读取 `prompts/planning-next-moves.md` 检查单（允许单测传入覆写路径）。 */
export function loadPlanningChecklist(filePath = join(PROMPTS_DIR, "planning-next-moves.md")) {
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md") && _cachedChecklist !== null) return _cachedChecklist
  const text = readFileSync(filePath, "utf8").trim()
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md")) _cachedChecklist = text
  return text
}

/** 判定单条工具执行结果是否属于「诊断探针类调用」（`ssh` 连接/文件传输/断开不计入）。 */
export function isDiagnosticProbeCall(result) {
  const name = result?.toolCall?.name ?? ""
  if (!DIAG_PROBE_TOOLS.has(name)) return false
  if (name !== "ssh") return true
  const rawArgs = result?.toolCall?.arguments
  if (!rawArgs) return true
  let parsed = rawArgs
  if (typeof rawArgs === "string") {
    try { parsed = JSON.parse(rawArgs) } catch { return true }
  }
  const action = typeof parsed?.action === "string" ? parsed.action.trim().toLowerCase() : ""
  return !SSH_NON_PROBE_ACTIONS.has(action)
}

/** 判定单条工具结果是否为失败/报错。 */
export function isToolResultError(result) {
  if (!result) return false
  if (result.ok === false) return true
  if (typeof result.output === "string" && /^Error:/i.test(result.output.trim())) return true
  return false
}

/** 判定单条工具执行结果是否属于重量级阶段拐点（同步 `advisor` / `step` / 同步阻塞 `subagent` 返回结论；异步启动 ack 不算）。 */
export function isMilestoneToolCall(result) {
  if (!result || isToolResultError(result)) return false
  const name = result?.toolCall?.name ?? ""
  if (name === "step") return true
  if (name !== "advisor" && name !== "subagent") return false
  const rawArgs = result?.toolCall?.arguments
  let parsed = rawArgs
  if (typeof rawArgs === "string") {
    try { parsed = JSON.parse(rawArgs) } catch { parsed = null }
  }
  if (name === "advisor") return parsed?.async !== true
  const action = typeof parsed?.action === "string" && parsed.action.trim() ? parsed.action.trim().toLowerCase() : "spawn"
  return (action === "spawn" || action === "escalate") && parsed?.async === false
}

/**
 * 解析当前回合生效的规划步配置；不适用（未显式配置、已禁用、子代理、tiny 模式、自动回合、plan 模式）返回 `null`。
 * 注意：真实会话经 `loadConfig()` 合并 `DEFAULTS.agent.planningNextMoves`（默认 `enabled: true`）；
 * 手工拼装极简 `config: { agent: { maxTurns } }` 的测试夹具未带该键 ⇒ 返回 `null`，不打乱脚本化桩序列。
 */
export function resolvePlanningConfig(agent, { depth = 0, autoTurn = false, upstreamTurn = false, mode = "normal" } = {}) {
  if (depth !== 0 || autoTurn || upstreamTurn) return null
  if (mode === "tiny" || agent?.planMode === true) return null
  const raw = agent?.config?.agent?.planningNextMoves
  if (!raw || raw === false) return null
  const obj = typeof raw === "object" && !Array.isArray(raw) ? raw : {}
  const merged = { ...PLANNING_DEFAULTS, ...obj }
  if (merged.enabled !== true) return null
  return merged
}

/** 复杂任务开局判据（跳过问候、短确认、单字母选项与简单单步请求；长会话里说「继续/continue」视作开启下一批任务，命中复杂任务/排障/设计/多步需求在首轮前触发）。 */
export function shouldPlanOnStart(input, { hasHistory = false } = {}) {
  const text = typeof input === "string" ? input.trim() : ""
  if (!text) return false
  if (hasHistory && CONTINUE_INPUT_RE.test(text)) return true
  if (TRIVIAL_INPUT_RE.test(text)) return false
  if (text.length >= 12 && COMPLEX_START_CUE_RE.test(text)) return true
  if (text.includes("\n") && text.length >= 24) return true
  const cjkCount = (text.match(/[\u4e00-\u9fff]/g) ?? []).length
  if (cjkCount >= 40) return true
  if (text.length >= 80) return true
  return false
}

/** 判定单条工具执行结果是否属于「设置定时唤醒」（`timer` 非 `list`/`cancel` 且成功）。 */
export function isTimerSetCall(result) {
  if (!result || isToolResultError(result)) return false
  if ((result?.toolCall?.name ?? "") !== "timer") return false
  const rawArgs = result?.toolCall?.arguments
  let parsed = rawArgs
  if (typeof rawArgs === "string") {
    try { parsed = JSON.parse(rawArgs) } catch { parsed = null }
  }
  if (parsed && (parsed.list === true || parsed.cancel !== undefined)) return false
  return true
}

/** 创建单次用户回合（run）内的规划步追踪状态。 */
export function createPlanningState() {
  return {
    runsUsed: 0,
    turnsSincePlan: 0,
    probeStreak: 0,
    errorStreak: 0,
    searched: false,
    justCompacted: false,
    milestoneHit: false,
    justSetTimer: false,
  }
}

/** 每轮工具执行后更新规划步状态（累计轮数、纯探针连击、连续报错、阶段拐点与定时唤醒让出）。 */
export function recordPlanningTurnOutcome(state, { results = [], toolByName = null, tools = [] } = {}) {
  if (!state) return
  const list = Array.isArray(results) ? results : []
  if (list.length === 0) {
    state.turnsSincePlan += 1
    state.justSetTimer = false
    return
  }

  let allProbe = true
  let hadError = false
  let hitMilestone = false
  let setTimer = false
  for (const r of list) {
    const name = r?.toolCall?.name ?? ""
    if (isToolResultError(r)) hadError = true
    if (isMilestoneToolCall(r)) hitMilestone = true
    if (isTimerSetCall(r)) setTimer = true
    const tool = toolByName?.get?.(name) ?? (Array.isArray(tools) ? tools.find((t) => t?.name === name) : null) ?? { name }
    if (isWebSearchTool(tool)) {
      state.searched = true
      allProbe = false
    } else if (FILE_MUTATORS.has(name) || !isDiagnosticProbeCall(r)) {
      allProbe = false
    }
  }

  state.justSetTimer = setTimer
  state.turnsSincePlan = setTimer ? 0 : state.turnsSincePlan + 1
  state.probeStreak = allProbe ? state.probeStreak + 1 : 0
  state.errorStreak = hadError ? state.errorStreak + 1 : 0
  if (hitMilestone) state.milestoneHit = true
}

/** 判定当前轮头是否应触发一次规划步；返回触发键（`start|compaction|milestone|error|probe|interval`）或 `null`。 */
export function pickPlanningTrigger(state, cfg, { turn = 0, input = "", hasHistory = false } = {}) {
  if (!state || !cfg) return null
  if (state.runsUsed >= cfg.maxPerRun) return null

  if (turn === 0) {
    return cfg.onStart && shouldPlanOnStart(input, { hasHistory }) ? "start" : null
  }
  // 刚设完非阻塞 timer 唤醒时让出本轮收口机会，不插入规划步打断等待态（防诱导模型 sleep 阻塞轮询）
  if (state.justSetTimer) return null
  if (state.justCompacted && cfg.onCompaction) return "compaction"
  if (state.milestoneHit && cfg.onMilestone) return "milestone"
  if (state.turnsSincePlan < cfg.minCooldownTurns) return null
  if (cfg.errorThreshold > 0 && state.errorStreak >= cfg.errorThreshold) return "error"
  if (cfg.probeThreshold > 0 && !state.searched && state.probeStreak >= cfg.probeThreshold) return "probe"
  if (cfg.intervalTurns > 0 && state.turnsSincePlan >= cfg.intervalTurns) return "interval"
  return null
}

/** 解析规划步使用的 provider：未配置覆写时原样返回 `agent.provider`（保前缀缓存）；支持 `"provider:model"` 或仅 `reasoningEffort`。 */
export function resolvePlanningProvider(agent, cfg) {
  const base = agent?.provider
  if (!base) return null
  const rawModel = typeof cfg?.model === "string" && cfg.model.trim() ? cfg.model.trim() : null
  const effort = typeof cfg?.reasoningEffort === "string" && cfg.reasoningEffort.trim() ? cfg.reasoningEffort.trim() : null
  if (!rawModel && !effort) return base

  let resolved = { ...base }
  if (rawModel) {
    const list = agent.providers?.length ? agent.providers : agent.config?.providersList ?? [base]
    const parsed = parseModelRef(rawModel, list)
    if (parsed.ok) resolved = { ...parsed.provider, model: parsed.model }
    else resolved = { ...base, model: rawModel }
  }
  if (effort) resolved.reasoningEffort = effort
  return resolved
}

/** 构造规划步尾部指令消息（挂在现有对话前缀之后，保前缀缓存）。 */
export function buildPlanningPromptMessage({
  trigger, searched, preferredSearch, canAskUser = false, pendingTimerCount = 0,
  goal = "", turn = 0, checklist, everyTurn = false, shortCadence = false,
}) {
  const reason = (trigger === "interval" && (everyTurn || shortCadence))
    ? "先对照主任务检查自己是在推进核心交付还是被支线细节吸引走；只看自上次规划之后这 1–2 轮刚返回的新结果（严禁复述旧发现或重列已核文档清单），非阻塞旁枝只记备忘，基线/侦察够用即切入实质行动。"
    : (TRIGGER_REASONS[trigger] ?? TRIGGER_REASONS.interval)
  const cleanGoal = summarizeGoalForAnchor(goal)
  const goalHint = turn > 0 && cleanGoal
    ? `\n主任务锚点（本回合已执行 ${turn} 轮工具）：「${cleanGoal}」${turn >= PLAN_DRIFT_WARN_TURN ? "——已运行较多轮，请优先核对是否仍停留在基线复核或支线技术细节里而尚未推进核心交付；非阻塞旁枝只记备忘，立刻回到主线，或用 `question` 让用户决定是否改道。" : ""}`
    : ""
  const searchHint = !searched && preferredSearch
    ? `\n当前环境可用的首选联网搜索工具为 \`${preferredSearch}\`（如问题涉及外部系统/框架/引擎/工具异常且本轮尚未搜过，请在下一步第 1 项直接指明调用它及具体查询词）。`
    : ""
  const askHint = canAskUser
    ? "\n当前为交互会话且 `question` 工具可用：若缺关键用户业务约束或互斥路线取舍，或发现值得深挖但会明显偏离原目标/耗时较长的支线需要用户拍板要不要切换，可在下一步直接调 `question` 一次表单问清 1–3 个高杠杆分叉问题（每题均自带自由输入），不必盲跑完再反问。"
    : ""
  const timerHint = pendingTimerCount > 0
    ? `\n当前已有 ${pendingTimerCount} 个在途 \`timer\` 定时唤醒：等待长任务结果时应直接以等待态文字收尾让定时器唤醒，严禁用 \`sleep\` 或超长 \`ssh\`/\`bash\` 命令阻塞干等。`
    : ""
  return `[Planning next moves — trigger: ${trigger}]\n场景提示：${reason}${goalHint}${searchHint}${askHint}${timerHint}\n\n${checklist}`
}

/** 截断注入 B 段的规划文本，防止过长规划或数千字空正文回退思考灌爆下一轮上下文。 */
export function capPlanTextForInject(text, { fromReasoning = false, maxChars = PLAN_INJECT_MAX_CHARS } = {}) {
  const clean = typeof text === "string" ? text.trim() : ""
  if (!clean) return ""
  const limit = fromReasoning ? Math.min(maxChars, PLAN_REASONING_FALLBACK_MAX_CHARS) : maxChars
  if (clean.length <= limit) return clean
  // 原始思考流保留尾部（结论通常在尾段），正式规划正文保留头部核心条目
  return fromReasoning
    ? `…（已截断前段思考）\n${clean.slice(-limit)}`
    : `${clean.slice(0, limit)}\n…（已截断）`
}

/**
 * 执行一次独立的 Harness「Planning next moves」规划步：
 * - 不修改 `agent.history`（只读现有上下文 + 尾部单条规划检查单）；
 * - 透传与 `callModelTurn` 100% 一致的 `tools`（不发 `toolChoice:"none"`，避免服务端切换模板击穿 KV 前缀缓存），
 *   代码层不执行任何 `response.toolCalls`（零副作用）；
 * - 实时流式把思考流与规划正文经 `callbacks.onReasoning(chunk, { phase: "planning", trigger })` 送到三端（消除静默等待卡顿）；
 * - 完成后将规划结论经 B 段 `pushInject` 交给紧随其后的执行轮；
 * - 非用户中止异常优雅降级（不阻断主循环）。
 */
export async function runPlanningStep(agent, {
  trigger, cfg, state, systemPrompt, toolSchemas, toolByName, callbacks, signal, depth = 0, turn = 0, input = "",
  chatFn = chat, checklist = null,
}) {
  const provider = resolvePlanningProvider(agent, cfg)
  if (!provider) return null

  const intervalNum = Number(cfg?.intervalTurns)
  const shortCadence = Number.isFinite(intervalNum) && intervalNum > 0 && intervalNum <= 2
  const tools = toolByName ? [...toolByName.values()] : (agent?.tools ?? [])
  const preferredSearch = preferredWebSearchTool(tools)
  const canAskUser = Boolean(
    (toolByName?.has?.("question") || tools.some((t) => t?.name === "question"))
    && typeof callbacks?.onQuestion === "function",
  )
  const pendingTimerCount = Array.isArray(agent?._pendingTimers) ? agent._pendingTimers.length : 0
  const goal = summarizeGoalForAnchor(input || agent?._goal?.objective || "")
  const guide = checklist ?? loadPlanningChecklist()
  const promptMsg = buildPlanningPromptMessage({
    trigger, searched: state.searched, preferredSearch, canAskUser, pendingTimerCount,
    goal, turn, checklist: guide, shortCadence,
  })
  const toolsDeclared = Array.isArray(toolSchemas) && toolSchemas.length > 0
  const baseMessages = assembleRequestMessages(agent, { systemPrompt, toolsDeclared })
  const messages = [...baseMessages, { role: "user", content: promptMsg }]

  const label = (trigger === "interval" && shortCadence) ? "下一步规划" : (TRIGGER_LABELS[trigger] ?? trigger)
  const meta = { phase: "planning", trigger }
  let emittedHeader = false
  let streamedReasoning = false
  let streamedContent = false
  const emitPlanChunk = (chunk) => {
    if (!chunk) return
    if (!emittedHeader) {
      emittedHeader = true
      callbacks?.onReasoning?.(`**[${label}]**\n`, meta)
    }
    callbacks?.onReasoning?.(chunk, meta)
  }

  // 立即点亮三端「Planning next moves…」态，并实时透传思考流与正文，避免静默卡顿
  emittedHeader = true
  callbacks?.onReasoning?.(`**[${label}]**\n`, meta)

  let response
  try {
    response = await chatFn(provider, {
      messages,
      tools: toolSchemas,
      onToken: (tok) => {
        if (!tok) return
        if (streamedReasoning && !streamedContent) emitPlanChunk("\n\n")
        streamedContent = true
        emitPlanChunk(tok)
      },
      onReasoning: (r) => {
        if (!r) return
        streamedReasoning = true
        emitPlanChunk(r)
      },
      onWait: callbacks?.onWait,
      signal,
      logCtx: {
        stage: "planning",
        trigger,
        turn: turn + 1,
        depth,
        kind: "planning",
        session: agent._sessionStart ?? null,
        cwd: agent.cwd,
        traces: agent.config?.traces?.enabled !== false,
      },
    })
  } catch (err) {
    if (err?.name === "AbortError" || signal?.aborted) throw err
    // 规划步自身非中止异常优雅降级，不阻断主任务执行
    state.turnsSincePlan = 0
    state.justCompacted = false
    state.milestoneHit = false
    return null
  }

  let planText = typeof response?.content === "string" ? response.content.trim() : ""
  let fromReasoning = false
  if (!planText && typeof response?.reasoning === "string" && response.reasoning.trim()) {
    fromReasoning = true
    planText = response.reasoning.trim()
    if (!streamedReasoning) emitPlanChunk(planText)
  }

  state.runsUsed += 1
  state.turnsSincePlan = 0
  if (trigger === "probe") state.probeStreak = 0
  if (trigger === "error") state.errorStreak = 0
  state.justCompacted = false
  state.milestoneHit = false

  const injectText = capPlanTextForInject(planText, { fromReasoning })
  if (injectText) {
    pushInject(agent, {
      role: "user",
      content: `[System reminder: Planning next moves (${trigger}) completed — follow the concrete next moves below directly (do not mention any checkpoint/planning step or repeat the preamble to the user):\n${injectText}]`,
    })
  }
  return injectText || null
}
