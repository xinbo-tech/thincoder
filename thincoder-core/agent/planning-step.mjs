/**
 * agent/planning-step.mjs — Harness 驱动的独立「Planning next moves」规划步（AGENT-LOOP.md §7.3）。
 *
 * 目标：补齐轻量推理模型在长链路/复杂任务中容易隧道视野或潦草跳步的短板——由 Harness 在高价值节点
 * （复杂任务开局 / 连续排障探测 / 连续报错 / 长循环防跑偏 / 压缩后重定锚）主动插入 1 轮受控规划调用：
 *  - 经 `toolChoice: "none"` 机械禁调工具，强制按 `prompts/planning-next-moves.md` 检查单逐项作答；
 *  - 默认复用当前会话 provider 与 `assembleRequestMessages` 完整前缀（KV Prefix Cache 高命中）；
 *  - 支持通过 `agent.planningNextMoves.model` / `reasoningEffort` 单独配置更强规划模型或更高思考力度；
 *  - 输出经 `onReasoning(chunk, { phase: "planning", trigger })` 流向三端独立「Planning next moves」块，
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
  intervalTurns: 5,
  probeThreshold: 3,
  errorThreshold: 2,
  onCompaction: true,
  maxPerRun: 4,
  minCooldownTurns: 2,
  nudgeInterval: 2,
  nudgeCooldownTurns: 2,
  maxNudgesPerRun: 6,
  model: null,
  reasoningEffort: null,
})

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
  start: "新任务/长会话续跑开局：先在动工具前理清已知事实、外部查证需求、仓内边界与首批并行动作。",
  milestone: "上一轮刚完成评审/子代理/分叉微步等阶段性工作：先吸收返回结果、判断需要修正还是收口，再定下一步动作。",
  error: "已连续多轮出现工具报错或失败：先停下来判断原假设是否已证伪、是否该上网查已知 bug/文档，再换向执行。",
  probe: "已连续多轮执行本地探测/排障且尚未改文件或上网检索：先跳出来核对是否属于外部软件/框架/引擎已知问题，避免盲打探针。",
  compaction: "上下文刚刚完成压缩：重新对齐当前目标、已证实事实与接下来 1–3 步最关键的动作。",
  interval: "本回合已连续执行多轮工具：短暂抬头核对进展、检查是否偏离目标，再收敛下一步。",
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
    turnsSinceNudge: 99,
    nudgesSent: 0,
  }
}

/** 每轮工具执行后更新规划步状态（模型主动调用 `plan_next` 成功时联动复位防跑偏/盲探/连错/拐点计数，不消耗 Harness 安全网 `maxPerRun` 额度）。 */
export function recordPlanningTurnOutcome(state, { results = [], toolByName = null, tools = [] } = {}) {
  if (!state) return
  const list = Array.isArray(results) ? results : []
  if (list.length === 0) {
    state.turnsSincePlan += 1
    state.turnsSinceNudge = (state.turnsSinceNudge ?? 99) + 1
    return
  }

  let allProbe = true
  let hadError = false
  let usedPlanNext = false
  let hitMilestone = false
  for (const r of list) {
    const name = r?.toolCall?.name ?? ""
    const err = isToolResultError(r)
    if (err) hadError = true
    if (name === "plan_next") {
      allProbe = false
      if (!err) usedPlanNext = true
      continue
    }
    if (isMilestoneToolCall(r)) hitMilestone = true
    const tool = toolByName?.get?.(name) ?? (Array.isArray(tools) ? tools.find((t) => t?.name === name) : null) ?? { name }
    if (isWebSearchTool(tool)) {
      state.searched = true
      allProbe = false
    } else if (FILE_MUTATORS.has(name) || !isDiagnosticProbeCall(r)) {
      allProbe = false
    }
  }

  if (usedPlanNext) {
    state.turnsSincePlan = 0
    state.probeStreak = 0
    state.justCompacted = false
    state.milestoneHit = false
    state.errorStreak = hadError ? 1 : 0
    state.turnsSinceNudge = 99
    return
  }

  state.turnsSincePlan += 1
  state.turnsSinceNudge = (state.turnsSinceNudge ?? 99) + 1
  state.probeStreak = allProbe ? state.probeStreak + 1 : 0
  state.errorStreak = hadError ? state.errorStreak + 1 : 0
  if (hitMilestone) state.milestoneHit = true
}

/**
 * 评估本工具轮后是否注入 1 行轻量 `[System reminder:]` 唤醒 `plan_next`（零额外 LLM 轮次，B 段一次性投递）。
 * 与 Harness 独立规划步严格错峰：若下一轮（`turn + 1`）已命中 `pickPlanningTrigger`，直接静默避免双重提醒。
 */
export function evaluatePlanNextNudge(state, cfg, { turn = 0 } = {}) {
  if (!state || !cfg) return null
  const interval = Number(cfg.nudgeInterval ?? PLANNING_DEFAULTS.nudgeInterval)
  const cooldown = Number(cfg.nudgeCooldownTurns ?? PLANNING_DEFAULTS.nudgeCooldownTurns)
  const maxNudges = Number(cfg.maxNudgesPerRun ?? PLANNING_DEFAULTS.maxNudgesPerRun)
  if (!Number.isFinite(interval) || interval <= 0 || !Number.isFinite(maxNudges) || maxNudges <= 0) return null
  if ((state.nudgesSent ?? 0) >= maxNudges) return null
  if (state.turnsSincePlan <= 0) return null
  if (pickPlanningTrigger(state, cfg, { turn: turn + 1 })) return null
  if ((state.turnsSinceNudge ?? 99) < cooldown) return null

  if (state.errorStreak === 1) {
    state.turnsSinceNudge = 0
    state.nudgesSent = (state.nudgesSent ?? 0) + 1
    return "[System reminder: a tool failed or returned an error in the previous turn. Before retrying or switching approach, call `plan_next` (set `pivot: true` if changing direction) in parallel with your next tool calls to verify what failed, whether external docs/web search is needed, and your adjusted next move.]"
  }

  if (state.turnsSincePlan >= interval) {
    state.turnsSinceNudge = 0
    state.nudgesSent = (state.nudgesSent ?? 0) + 1
    return `[System reminder: phase checkpoint (${state.turnsSincePlan} tool turns since last plan). If you are about to invoke more tools (for example switching from exploration to edits/commands, or moving to verification/next phase), call \`plan_next\` in parallel with your next tool calls (zero extra round-trip) to record confirmed facts, gaps/web-search need, and next 1-3 moves. Skip \`plan_next\` if you are ready to deliver the final answer directly.]`
  }

  return null
}

/** 判定当前轮头是否应触发一次规划步；返回触发键（`start|compaction|milestone|error|probe|interval`）或 `null`。 */
export function pickPlanningTrigger(state, cfg, { turn = 0, input = "", hasHistory = false } = {}) {
  if (!state || !cfg) return null
  if (state.runsUsed >= cfg.maxPerRun) return null

  if (turn === 0) {
    return cfg.onStart && shouldPlanOnStart(input, { hasHistory }) ? "start" : null
  }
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
export function buildPlanningPromptMessage({ trigger, searched, preferredSearch, checklist, everyTurn = false }) {
  const reason = (trigger === "interval" && everyTurn)
    ? "上一轮工具已返回结果：快速核对刚拿到的新事实、是否还缺外部检索，并收敛下一步动作；若证据已齐直接写「停止探测，直接组织最终答复」。"
    : (TRIGGER_REASONS[trigger] ?? TRIGGER_REASONS.interval)
  const searchHint = !searched && preferredSearch
    ? `\n当前环境可用的首选联网搜索工具为 \`${preferredSearch}\`（如问题涉及外部系统/框架/引擎/工具异常且本轮尚未搜过，请在下一步第 1 项直接指明调用它及具体查询词）。`
    : ""
  return `[Planning next moves checkpoint — trigger: ${trigger}]\n触发原因：${reason}${searchHint}\n\n${checklist}`
}

/**
 * 执行一次独立的 Harness「Planning next moves」规划步：
 * - 不修改 `agent.history`（只读现有上下文 + 尾部单条规划检查单）；
 * - 经 `toolChoice: "none"` 禁止本步调工具；
 * - 流式把结构化规划正文经 `callbacks.onReasoning(chunk, { phase: "planning", trigger })` 送到三端；
 * - 完成后将规划结论经 B 段 `pushInject` 交给紧随其后的执行轮；
 * - 非用户中止异常优雅降级（不阻断主循环）。
 */
export async function runPlanningStep(agent, {
  trigger, cfg, state, systemPrompt, toolSchemas, toolByName, callbacks, signal, depth = 0, turn = 0,
  chatFn = chat, checklist = null,
}) {
  const provider = resolvePlanningProvider(agent, cfg)
  if (!provider) return null

  const everyTurn = Number(cfg?.intervalTurns) === 1
  const tools = toolByName ? [...toolByName.values()] : (agent?.tools ?? [])
  const preferredSearch = preferredWebSearchTool(tools)
  const guide = checklist ?? loadPlanningChecklist()
  const promptMsg = buildPlanningPromptMessage({ trigger, searched: state.searched, preferredSearch, checklist: guide, everyTurn })
  const toolsDeclared = Array.isArray(toolSchemas) && toolSchemas.length > 0
  const baseMessages = assembleRequestMessages(agent, { systemPrompt, toolsDeclared })
  const messages = [...baseMessages, { role: "user", content: promptMsg }]

  const label = (trigger === "interval" && everyTurn) ? "下一步规划" : (TRIGGER_LABELS[trigger] ?? trigger)
  const meta = { phase: "planning", trigger }
  let emittedHeader = false
  const emitPlanChunk = (chunk) => {
    if (!chunk) return
    if (!emittedHeader) {
      emittedHeader = true
      callbacks?.onReasoning?.(`**[${label}]**\n`, meta)
    }
    callbacks?.onReasoning?.(chunk, meta)
  }

  // 立即点亮三端「Planning next moves…」态，不等首 token 到达（思考模型通常有 1–3s 静默推理期）
  emittedHeader = true
  callbacks?.onReasoning?.(`**[${label}]**\n`, meta)

  let response
  try {
    response = await chatFn(provider, {
      messages,
      tools: toolSchemas,
      toolChoice: "none",
      onToken: (tok) => emitPlanChunk(tok),
      onReasoning: () => {},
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
  if (!planText && typeof response?.reasoning === "string" && response.reasoning.trim()) {
    planText = response.reasoning.trim()
    emitPlanChunk(planText)
  }

  state.runsUsed += 1
  state.turnsSincePlan = 0
  state.probeStreak = 0
  state.errorStreak = 0
  state.justCompacted = false
  state.milestoneHit = false
  state.turnsSinceNudge = 99

  if (planText) {
    pushInject(agent, {
      role: "user",
      content: `[System reminder: Planning next moves (${trigger}) completed — execute the concrete next moves below directly (do not repeat the planning preamble to the user):\n${planText}]`,
    })
  }
  return planText || null
}
