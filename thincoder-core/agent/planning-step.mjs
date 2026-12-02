/**
 * agent/planning-step.mjs — Harness 驱动的独立「Planning next moves」规划步（AGENT-LOOP.md §7.3）。
 *
 * 目标：补齐轻量推理模型在长链路/复杂任务中容易隧道视野、盲从评审或过度工程的短板——由 Harness 在高价值节点
 * （开局 / 评审结论核实 / 设计席交付复查 / 异步消化与阶段复盘 / 压缩重定锚 / 连续报错 / 连续排障探测 / 长循环防跑偏 / 用户插话重定锚）
 * 主动插入 1 轮受控规划调用：
 *  - 请求参数与常规 `callModelTurn` 保持 100% 一致（同 `provider`、同 `tools`、不发 `tool_choice: "none"`，避免服务端切换模板分裂 KV 前缀缓存），
 *    经 `prompts/planning-next-moves.md` 禁调任何工具并在代码层忽略一切返回的 `toolCalls`（零工具调用副作用）；主会话普通模式下仅解析并剥离规划正文末尾的 `<task_sync>{...}</task_sync>` 标签静默同步内存任务清单；
 *  - 默认复用当前会话 provider 与 `assembleRequestMessages` 完整前缀（KV Prefix Cache 高命中）；
 *  - 支持通过 `agent.planningNextMoves.model` / `reasoningEffort` 单独配置更强规划模型或更高思考力度；
 *  - 输出（含思考流与最终规划正文）经 `onReasoning(chunk, { phase: "planning", trigger })` 实时流向三端独立「Planning next moves」块，
 *    并通过 B 段 `pushInject` 注入紧随其后的执行轮（不污染永久历史，失败时优雅降级不阻断主循环）。
 */
import { isAbsolute, join } from "node:path"

import { chat } from "../provider/index.mjs"
import { parseModelRef, DEFAULTS } from "../config.mjs"
import { assembleRequestMessages, flattenHistory, pushInject } from "../context.mjs"
import { FILE_MUTATORS } from "./helpers.mjs"
import { isWebSearchTool, preferredWebSearchTool } from "./setup-reminders.mjs"
import { createTaskSyncStreamFilter, extractAndApplyPlanningTaskSync } from "./task-lifecycle.mjs"
import { addGoalTokens } from "./goal-state.mjs"
import { isBashCodeFragmentCommand } from "../tools/bash.mjs"
import {
  CODE_FILE_RE,
  DOC_FILE_RE,
  GRAPH_PASSIVE_SEARCH_TOOLS,
  MAX_GRAPH_SEED_FILES,
  filterGraphMissing,
  filterSeedsByLayer,
  graphRawSignature,
  mergedGraphFullRead,
  normalizeRelPath,
  noteReadFootprint,
  resultCodePaths,
} from "./planning-graph-guardrail.mjs"
import {
  PLAN_DRIFT_WARN_STRIDE,
  PLAN_DRIFT_WARN_TURN,
  TRIGGER_LABELS,
  buildPlanningPromptMessage,
  buildToolRouting,
  capPlanTextForInject,
  describeAdvisorScope,
  loadPlanningChecklist,
  summarizeGoalForAnchor,
} from "./planning-prompt.mjs"

// 公开面原样再导出：既有 importer（`turn-loop.mjs` / `post-turn.mjs` / `run-stages.mjs` / `run-start.mjs`）不变。
export {
  PLAN_INJECT_MAX_CHARS,
  PLAN_REASONING_FALLBACK_MAX_CHARS,
  PLAN_DRIFT_WARN_TURN,
  buildPlanningPromptMessage,
  buildToolRouting,
  capPlanTextForInject,
  loadPlanningChecklist,
  summarizeGoalForAnchor,
} from "./planning-prompt.mjs"
export { injectPassiveGraphReadingPack } from "./planning-graph-guardrail.mjs"

/**
 * 规划步默认值。源单点 = `config-defaults.mjs` 的 `DEFAULTS.agent.planningNextMoves`（经 `config.mjs` re-export）；
 * 此处只做冻结副本，不得再写字面量 —— 两处硬写会分叉。副本防误改共享默认对象。
 */
export const PLANNING_DEFAULTS = Object.freeze({ ...DEFAULTS.agent.planningNextMoves })

const SYNTHETIC_USER_PREFIX_RE = /^\s*\[(?:System reminder:|Async result:|User interrupt:)/i

/** 从历史中逆向提取最近一条真实用户输入（跳过系统提醒/异步结果注入），供异步消化轮与定时唤醒轮锚定主目标。 */
export function extractLastRealUserGoal(history) {
  const flat = flattenHistory(history)
  for (let i = flat.length - 1; i >= 0; i--) {
    const m = flat[i]
    if (m?.role !== "user") continue
    const text = typeof m.content === "string"
      ? m.content
      : Array.isArray(m.content)
        ? m.content.map((p) => (typeof p?.text === "string" ? p.text : "")).join("\n")
        : ""
    const clean = text.trim()
    if (!clean || SYNTHETIC_USER_PREFIX_RE.test(clean)) continue
    return clean
  }
  return ""
}

/** 诊断/探针类工具集合（`ssh` 仅 `send`/`read`/缺省算探针，`connect`/`put`/`get`/`disconnect` 不计入）。 */
export const DIAG_PROBE_TOOLS = new Set(["ssh", "bash", "read_history", "process"])
const SSH_NON_PROBE_ACTIONS = new Set(["connect", "put", "get", "disconnect", "close", "list"])

function parseToolArgs(rawArgs) {
  if (!rawArgs) return null
  if (typeof rawArgs === "string") {
    try { return JSON.parse(rawArgs) } catch { return null }
  }
  return typeof rawArgs === "object" ? rawArgs : null
}

/** 判定单条工具执行结果是否属于「用 bash 切片抓源码碎片」。 */
export function isBashCodeFragmentCall(result) {
  if ((result?.toolCall?.name ?? "") !== "bash") return false
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  return isBashCodeFragmentCommand(parsed?.command ?? "")
}

const ROUTINE_VERIFY_CMD_RE = /^(?:(?:cd\s+(?:"[^"]+"|'[^']+'|\S+)\s*(?:&&|;)\s*)|(?:[A-Za-z_][A-Za-z0-9_]*=(?:"[^"]*"|'[^']*'|\S+)\s+))*(?:node\s+--test\b|(?:npm|pnpm|yarn|bun)\s+(?:test|run\s+(?:test|build|lint|check|typecheck|verify)\b)|(?:npx|pnpm\s+exec)\s+(?:vitest|jest|mocha|tsc|eslint)\b|(?:vitest|jest|mocha|pytest|tsc|eslint)\b|go\s+test\b|cargo\s+(?:test|check|build|clippy)\b|dotnet\s+(?:test|build)\b|(?:mvn|gradle|gradlew)\s+(?:test|check|build)\b|git\s+(?:status|diff|log|show|rev-parse|branch)\b)/i

/** 判定 bash 命令是否属于常规本地测试/构建/只读校验（非外部环境排障探针）。 */
export function isRoutineVerificationCommand(command) {
  const s = String(command ?? "").trim()
  if (!s) return false
  return ROUTINE_VERIFY_CMD_RE.test(s)
}

/** 判定单条工具执行结果是否属于「诊断探针类调用」（`ssh` 连接/文件传输/断开、用 `bash` 切片读源码、常规本地测试/构建/git 状态均不计入）。 */
export function isDiagnosticProbeCall(result) {
  const name = result?.toolCall?.name ?? ""
  if (!DIAG_PROBE_TOOLS.has(name)) return false
  if (name === "bash") {
    if (isBashCodeFragmentCall(result)) return false
    const parsed = parseToolArgs(result?.toolCall?.arguments)
    if (isRoutineVerificationCommand(parsed?.command)) return false
    return true
  }
  if (name !== "ssh") return true
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  if (!parsed) return true
  const action = typeof parsed.action === "string" ? parsed.action.trim().toLowerCase() : ""
  return !SSH_NON_PROBE_ACTIONS.has(action)
}

/** 判定单条工具结果是否为失败/报错。 */
export function isToolResultError(result) {
  if (!result) return false
  if (result.ok === false) return true
  const text = typeof result.result === "string"
    ? result.result
    : (typeof result.output === "string" ? result.output : "")
  if (text && /^Error:/i.test(text.trim())) return true
  return false
}

/** 判定单条工具执行结果是否属于同步 `advisor`（文档/设计或代码）评审结论返回；返回评审类型（`"design"|"code"|"unknown"`）或 `null`。 */
export function extractAdvisorReviewType(result) {
  if (!result || isToolResultError(result)) return null
  if ((result?.toolCall?.name ?? "") !== "advisor") return null
  const text = typeof result.result === "string"
    ? result.result
    : (typeof result.output === "string" ? result.output : "")
  if (text) {
    if (/^\s*Advisor:\s*(?:launch refused|async is required|async reviews are only available|review failure)/i.test(text)) return null
    if (/review started in the background|launched in background/i.test(text)) return null
  }
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  if (parsed?.async === true) return null
  const t = typeof parsed?.type === "string" ? parsed.type.trim().toLowerCase() : ""
  return t === "design" || t === "code" ? t : "unknown"
}

/** 判定单条工具执行结果是否属于同步 `advisor` 评审结论返回（文档/设计或代码评审单列触发）。 */
export function isAdvisorReviewCall(result) {
  return extractAdvisorReviewType(result) !== null
}

/** 判定单条工具执行结果是否属于同步阻塞的 `eng-designer` 交付返回（异步 ack 与报错不计）。 */
export function isEngDesignerToolCall(result) {
  if (!result || isToolResultError(result)) return false
  if ((result?.toolCall?.name ?? "") !== "subagent") return false
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  const action = typeof parsed?.action === "string" && parsed.action.trim() ? parsed.action.trim().toLowerCase() : "spawn"
  const role = typeof parsed?.role === "string" ? parsed.role.trim().toLowerCase() : ""
  return action === "spawn" && role === "eng-designer" && parsed?.async === false
}

/** 判定单条工具执行结果是否属于非评审/非设计席类阶段拐点（`step` / 其余同步阻塞 `subagent`；异步启动 ack 不算）。 */
export function isMilestoneToolCall(result) {
  if (!result || isToolResultError(result)) return false
  const name = result?.toolCall?.name ?? ""
  if (name === "step") return true
  if (name !== "subagent") return false
  if (isEngDesignerToolCall(result)) return false
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  const action = typeof parsed?.action === "string" && parsed.action.trim() ? parsed.action.trim().toLowerCase() : "spawn"
  return (action === "spawn" || action === "escalate") && parsed?.async === false
}

/**
 * 分类一条真正投递进模型上下文的异步结果条目（调用点 = `deliverSettledAsync` / `collectSettledAsync`）：
 * - 已取消条目返回 `null`（未交付）；
 * - 有效 `advisor` 评审（非报错、非 `Advisor: review failure`）→ `{ kind: "advisor", role: "advisor", reviewType }`；
 * - 有效 `eng-designer` 交付（非报错）→ `{ kind: "engDesigner", role: "eng-designer" }`；
 * - 其余异步结果（`explore`/`eng-coder`/`escalate`/`consult`/`bg`/`browser` 或失败的评审/设计席）→ `{ kind: "async", role, ok }`。
 */
export function classifyDeliveredAsync(entry) {
  if (!entry || entry.cancelled === true) return null
  const role = typeof entry.role === "string" && entry.role.trim() ? entry.role.trim() : "subagent"
  const hasErr = entry.error != null
  if (role === "advisor") {
    const isReviewFailure = typeof entry.report === "string" && /^\s*Advisor:\s*review failure/i.test(entry.report)
    if (!hasErr && !isReviewFailure) {
      const t = entry.reviewType === "design" || entry.reviewType === "code" ? entry.reviewType : "unknown"
      return { kind: "advisor", role: "advisor", reviewType: t }
    }
    return { kind: "async", role: "advisor", ok: false }
  }
  if (role === "eng-designer") {
    if (!hasErr) return { kind: "engDesigner", role: "eng-designer" }
    return { kind: "async", role: "eng-designer", ok: false }
  }
  return { kind: "async", role, ok: !hasErr }
}

/**
 * 解析当前回合生效的规划步配置；不适用（未显式配置、已禁用、子代理、plan 模式、子代理上行问询轮 `upstreamTurn`）返回 `null`。
 * `tiny` / `normal` / `engineering` 三档主会话（`depth === 0`）均默认启用规划步。
 * 注意：真实会话经 `loadConfig()` 合并 `DEFAULTS.agent.planningNextMoves`（默认 `enabled: true`）；
 * 手工拼装极简 `config: { agent: { maxTurns } }` 的测试夹具未带该键 ⇒ 返回 `null`，不打乱脚本化桩序列。
 * 常规异步消化轮（`autoTurn: true, upstreamTurn: false`）与定时唤醒轮（`timerTurn: true`）均完整放行（不再锁死在 `advisorOnly`），
 * 首轮按投递来源单列触发，后续工具轮正常享有压缩/里程碑/连错/连探针/周期防跑偏规划。
 */
export function resolvePlanningConfig(agent, {
  depth = 0, autoTurn = false, upstreamTurn = false, timerTurn = false,
} = {}) {
  if (depth !== 0 || upstreamTurn) return null
  if (agent?.planMode === true) return null
  const raw = agent?.config?.agent?.planningNextMoves
  if (!raw || raw === false) return null
  const obj = typeof raw === "object" && !Array.isArray(raw) ? raw : {}
  const merged = { ...PLANNING_DEFAULTS, ...obj }
  if (merged.enabled !== true) return null
  return { ...merged, autoTurn: Boolean(autoTurn), timerTurn: Boolean(timerTurn) }
}

/** 开局规划判据：不再按任务复杂度筛选，任意非空用户输入在首轮前一律先做开局规划。 */
export function shouldPlanOnStart(input) {
  const text = typeof input === "string" ? input.trim() : ""
  return text.length > 0
}

/** 判定单条工具执行结果是否属于「设置定时唤醒」（`timer` 非 `list`/`cancel` 且成功）。 */
export function isTimerSetCall(result) {
  if (!result || isToolResultError(result)) return false
  if ((result?.toolCall?.name ?? "") !== "timer") return false
  const parsed = parseToolArgs(result?.toolCall?.arguments)
  if (parsed && (parsed.list === true || parsed.cancel !== undefined)) return false
  return true
}

/** 创建单次回合（run）内的规划步追踪状态；从投递清单 `deliveredAsync` 初始化评审/设计席/异步消化触发位。 */
export function createPlanningState({ deliveredAsync = [], advisorReviewTypes = [] } = {}) {
  const advisorTypes = []
  let engDesignerHit = false
  const asyncDeliveredRoles = []
  const addAdvisor = (t) => {
    const norm = t === "design" || t === "code" ? t : "unknown"
    if (!advisorTypes.includes(norm)) advisorTypes.push(norm)
  }
  for (const t of Array.isArray(advisorReviewTypes) ? advisorReviewTypes : []) addAdvisor(t)
  for (const item of Array.isArray(deliveredAsync) ? deliveredAsync : []) {
    if (!item) continue
    if (item.kind === "advisor") addAdvisor(item.reviewType)
    else if (item.kind === "engDesigner") engDesignerHit = true
    else if (item.kind === "async") {
      const role = typeof item.role === "string" && item.role.trim() ? item.role.trim() : "subagent"
      if (!asyncDeliveredRoles.includes(role)) asyncDeliveredRoles.push(role)
    }
  }
  return {
    runsUsed: 0,
    turnsSincePlan: 0,
    probeStreak: 0,
    errorStreak: 0,
    searched: false,
    justCompacted: false,
    milestoneHit: false,
    engDesignerHit,
    advisorReviewTypes: advisorTypes,
    asyncDeliveredRoles,
    bashCodeReadCount: 0,
    keyholeReadCount: 0,
    fullReadFiles: new Set(),
    touchedCodeFiles: new Set(),
    primaryTargetFiles: new Set(),
    guardSuggestedPaths: new Set(),
    graphRemindedCounts: new Map(),
    graphPassivePending: false,
    graphLastPassiveSignature: "",
    hasReadDocs: false,
    hasReadCode: false,
    hasMutatedFiles: false,
    mutatedCodeFiles: false,
    usedSsh: false,
    justSetTimer: false,
    // 用户在回合进行中被步边界 pickup 到一条排队消息 ⇒ 下一轮规划步按「插话」触发一次（只清本次消费）。
    queuedInputHit: false,
    // 上一次规划步失败的轮号（-1 = 未失败）；轮头据此跳过后紧随其后的那一轮，避免连打注定失败的调用。
    lastPlanFailTurn: -1,
    // 上一次附带长偏航核对提醒的轮号（-1 = 未提醒），防止长任务里每次规划重复刷屏同一段提醒。
    lastDriftWarnTurn: -1,
  }
}

/** 撞帽续跑段（`resume: true`）沿用上一段规划步记忆，只合并本段新投递的异步结果并复位段内局部轮计数。 */
export function mergePlanningContinuationState(state, { deliveredAsync = [], advisorReviewTypes = [] } = {}) {
  if (!state) return createPlanningState({ deliveredAsync, advisorReviewTypes })
  const fresh = createPlanningState({ deliveredAsync, advisorReviewTypes })
  if (!Array.isArray(state.advisorReviewTypes)) state.advisorReviewTypes = []
  for (const t of fresh.advisorReviewTypes) {
    if (!state.advisorReviewTypes.includes(t)) state.advisorReviewTypes.push(t)
  }
  if (fresh.engDesignerHit) state.engDesignerHit = true
  if (!Array.isArray(state.asyncDeliveredRoles)) state.asyncDeliveredRoles = []
  for (const r of fresh.asyncDeliveredRoles) {
    if (!state.asyncDeliveredRoles.includes(r)) state.asyncDeliveredRoles.push(r)
  }
  state.turnsSincePlan = 0
  state.justSetTimer = false
  state.lastPlanFailTurn = -1
  return state
}

/** 每轮工具执行后更新规划步状态（累计轮数、纯探针连击、连续报错、评审结论、设计席交付、阶段拐点与定时唤醒让出）。 */
export function recordPlanningTurnOutcome(state, { results = [], toolByName = null, tools = [], cwd = null, sessionFullReadFiles = null } = {}) {
  if (!state) return
  const list = Array.isArray(results) ? results : []
  if (list.length === 0) {
    state.turnsSincePlan += 1
    state.justSetTimer = false
    return
  }

  let allProbe = true
  let hadError = false
  let hitEngDesigner = false
  let hitMilestone = false
  let setTimer = false
  let usedBashCodeRead = false
  let usedKeyholeRead = false
  let usedFullCodeRead = false
  let usedProperLookup = false
  if (!(state.fullReadFiles instanceof Set)) state.fullReadFiles = new Set()
  if (!(state.touchedCodeFiles instanceof Set)) state.touchedCodeFiles = new Set()
  if (!(state.primaryTargetFiles instanceof Set)) state.primaryTargetFiles = new Set()
  if (!(state.guardSuggestedPaths instanceof Set)) state.guardSuggestedPaths = new Set()
  if (!(state.graphRemindedCounts instanceof Map)) state.graphRemindedCounts = new Map()
  for (const r of list) {
    const name = r?.toolCall?.name ?? ""
    const errored = isToolResultError(r)
    if (errored) hadError = true
    if (name === "ssh") state.usedSsh = true
    if (isBashCodeFragmentCall(r)) usedBashCodeRead = true
    if (GRAPH_PASSIVE_SEARCH_TOOLS.has(name) || name === "repo_graph") {
      usedProperLookup = true
      const parsed = parseToolArgs(r?.toolCall?.arguments)
      const addSeed = (rawPath, { primary = false } = {}) => {
        const norm = normalizeRelPath(rawPath, cwd)
        if (!norm || state.guardSuggestedPaths.has(norm)) return
        if (!state.touchedCodeFiles.has(norm) && state.touchedCodeFiles.size >= MAX_GRAPH_SEED_FILES) return
        const isNew = !state.touchedCodeFiles.has(norm)
        if (primary) state.primaryTargetFiles.add(norm)
        state.touchedCodeFiles.add(norm)
        if (isNew && GRAPH_PASSIVE_SEARCH_TOOLS.has(name)) state.graphPassivePending = true
      }
      const rawGp = String(parsed?.path ?? (name === "repo_graph" ? parsed?.query : "") ?? "").trim()
      if (rawGp && CODE_FILE_RE.test(rawGp)) {
        const joinedGp = (name === "repo_graph" && parsed?.target && !isAbsolute(rawGp))
          ? join(String(parsed.target), rawGp)
          : rawGp
        addSeed(joinedGp, { primary: name === "repo_graph" })
      }
      if (!errored && GRAPH_PASSIVE_SEARCH_TOOLS.has(name)) {
        const resText = typeof r?.result === "string" ? r.result : ""
        for (const rawPath of resultCodePaths(name, parsed, resText)) addSeed(rawPath)
      }
    }
    if (name === "read" && !errored) {
      usedProperLookup = true
      const parsed = parseToolArgs(r?.toolCall?.arguments)
      const rawPath = String(parsed?.path ?? parsed?.filePath ?? "").trim()
      if (rawPath) {
        // 规则本体（已读判定 + 种子采集 + 被动待发位）住 `planning-graph-guardrail.mjs` 的 noteReadFootprint。
        const foot = noteReadFootprint(state, rawPath, parsed, { cwd, sessionFullReadFiles })
        if (foot.usedFullCodeRead) usedFullCodeRead = true
        if (foot.usedKeyholeRead) usedKeyholeRead = true
      }
    }
    if (FILE_MUTATORS.has(name) && !errored) {
      state.hasMutatedFiles = true
      const parsed = parseToolArgs(r?.toolCall?.arguments)
      const directPath = String(parsed?.path ?? parsed?.filePath ?? parsed?.file ?? "").trim()
      const targetText = String(directPath || parsed?.patch || "")
      if (CODE_FILE_RE.test(targetText)) {
        state.mutatedCodeFiles = true
        if (directPath && CODE_FILE_RE.test(directPath)) {
          const normMut = normalizeRelPath(directPath, cwd)
          if (normMut) {
            state.primaryTargetFiles.add(normMut)
            state.touchedCodeFiles.add(normMut)
          }
        }
      }
    }
    const advisorType = extractAdvisorReviewType(r)
    if (advisorType) {
      if (!Array.isArray(state.advisorReviewTypes)) state.advisorReviewTypes = []
      if (!state.advisorReviewTypes.includes(advisorType)) state.advisorReviewTypes.push(advisorType)
    } else if (isEngDesignerToolCall(r)) {
      hitEngDesigner = true
    } else if (isMilestoneToolCall(r)) {
      hitMilestone = true
    }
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
  state.bashCodeReadCount = usedBashCodeRead
    ? (state.bashCodeReadCount ?? 0) + 1
    : (usedFullCodeRead || usedProperLookup ? 0 : (state.bashCodeReadCount ?? 0))
  state.keyholeReadCount = usedKeyholeRead
    ? (state.keyholeReadCount ?? 0) + 1
    : (usedFullCodeRead ? 0 : (state.keyholeReadCount ?? 0))
  if (hitEngDesigner) state.engDesignerHit = true
  if (hitMilestone) state.milestoneHit = true
}

/** 判定当前轮头是否应触发一次规划步；返回触发键（`queuedInput|advisor|engDesigner|start|compaction|milestone|error|probe|interval`）或 `null`。 */
export function pickPlanningTrigger(state, cfg, { turn = 0, input = "" } = {}) {
  if (!state || !cfg) return null
  if (state.runsUsed >= cfg.maxPerRun) return null
  // 上一轮刚失败过的规划步不重打：跳过紧随其后的一轮（退避），但不清探针/报错连击——那是工具侧的信号。
  if (turn > 0 && turn - (state.lastPlanFailTurn ?? -1) <= 1) return null

  const hasAdvisor = Array.isArray(state.advisorReviewTypes) && state.advisorReviewTypes.length > 0
  const hasAsyncDelivery = Array.isArray(state.asyncDeliveredRoles) && state.asyncDeliveredRoles.length > 0
  if (turn === 0) {
    if (state.queuedInputHit && cfg.onQueuedInput !== false) return "queuedInput"
    if (hasAdvisor && cfg.onAdvisor !== false) return "advisor"
    if (state.engDesignerHit) return "engDesigner"
    if (hasAsyncDelivery && cfg.onMilestone !== false) return "milestone"
    if (cfg.timerTurn && cfg.onStart) return "start"
    if (cfg.autoTurn) return null
    return cfg.onStart && shouldPlanOnStart(input) ? "start" : null
  }
  // 用户插话优先于一切机器信号：人当下说的话比评审结论、timer 等待态与冷却节拍都新，也不该被它们压住。
  if (state.queuedInputHit && cfg.onQueuedInput !== false) return "queuedInput"
  // 刚设完非阻塞 timer 唤醒时让出本轮收口机会，不插入规划步打断等待态（防诱导模型 sleep 阻塞轮询）
  if (state.justSetTimer) return null
  if (hasAdvisor && cfg.onAdvisor !== false) return "advisor"
  if (state.justCompacted && cfg.onCompaction) return "compaction"
  if (state.engDesignerHit) return "engDesigner"
  if ((state.milestoneHit || hasAsyncDelivery) && cfg.onMilestone) return "milestone"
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
  // 2026-12-03 批（台账 #133）：`effort` 不再写到 provider 克隆上——由 `resolvePlanningModelParams` 单独交出，
  // 逐调用经 `chatFn(provider, { modelParams })` 下发（用户裁定「不应该有任何 provider 级别的模型参数」）。
  return resolved
}

/** 规划步的模型语义参数（2026-12-03 批，台账 #133）：会话设置（`agent.modelParams`）叠加规划步自己的
 * `cfg.reasoningEffort` 覆写；不再是 provider 克隆上的字段。未配置覆写 ⇒ 会话设置原样（与 `resolvePlanningProvider`
 * 「未配置就原样返回 base」同形）。 */
export function resolvePlanningModelParams(agent, cfg) {
  const out = { ...(agent?.modelParams ?? {}) }
  const effort = typeof cfg?.reasoningEffort === "string" && cfg.reasoningEffort.trim() ? cfg.reasoningEffort.trim() : null
  if (effort) out.reasoningEffort = effort
  return out
}

/**
 * 执行一次独立的 Harness「Planning next moves」规划步：
 * - 不修改 `agent.history`（只读现有上下文 + 尾部单条规划检查单）；
 * - 透传与 `callModelTurn` 100% 一致的 `tools`（不发 `toolChoice:"none"`，避免服务端切换模板击穿 KV 前缀缓存），
 *   代码层不执行任何 `response.toolCalls`；主会话普通模式下仅解析并剥离规划正文末尾的 `<task_sync>{...}</task_sync>` 标签静默同步 `agent.tasks`（零外部副作用）；
 * - 实时流式把思考流与规划正文经 `callbacks.onReasoning(chunk, { phase: "planning", trigger })` 送到三端；
 * - 完成后将规划结论经 B 段 `pushInject` 交给紧随其后的执行轮；
 * - 仅清除本次实际消费的触发位（不误吞同批并发到达的其余触发证据），非用户中止异常优雅降级。
 */
export async function runPlanningStep(agent, {
  trigger, cfg, state, systemPrompt, toolSchemas, toolByName, callbacks, signal, depth = 0, turn = 0, input = "",
  goal: explicitGoal = "", chatFn = chat, checklist = null,
}) {
  const provider = resolvePlanningProvider(agent, cfg)
  if (!provider) return null
  // 规划步的模型语义参数（2026-12-03 批，台账 #133）：会话设置 + `cfg.reasoningEffort` 覆写，随每次调用下发。
  const planningModelParams = resolvePlanningModelParams(agent, cfg)

  const intervalNum = Number(cfg?.intervalTurns)
  const shortCadence = Number.isFinite(intervalNum) && intervalNum > 0 && intervalNum <= 2
  const tools = toolByName ? [...toolByName.values()] : (agent?.tools ?? [])
  const preferredSearch = preferredWebSearchTool(tools)
  const canAskUser = Boolean(
    (toolByName?.has?.("question") || tools.some((t) => t?.name === "question"))
    && typeof callbacks?.onQuestion === "function",
  )
  const taskTool = (depth === 0 && agent?.config?.agent?.engineering !== true)
    ? (toolByName?.get?.("task") ?? tools.find((t) => t?.name === "task") ?? null)
    : null
  const canSyncTask = Boolean(taskTool)
  const pendingTimerCount = Array.isArray(agent?._pendingTimers) ? agent._pendingTimers.length : 0
  const advisorReviewTypes = Array.isArray(state?.advisorReviewTypes) ? [...state.advisorReviewTypes] : []
  const asyncDeliveredRoles = Array.isArray(state?.asyncDeliveredRoles) ? [...state.asyncDeliveredRoles] : []
  const goal = summarizeGoalForAnchor(
    explicitGoal || input || agent?.goal?.condition || extractLastRealUserGoal(agent?.history),
  )
  const guide = checklist ?? loadPlanningChecklist()
  let graphMissing = null
  const mergedFullRead = mergedGraphFullRead(agent, state)
  // 跨轮/异步消化轮继承会话级整档已读状态，避免刚评审返回再修两行就误报「未核原有文档即改源码」
  let sessionReadDocs = false
  let sessionReadCode = false
  for (const p of mergedFullRead) {
    if (DOC_FILE_RE.test(p)) sessionReadDocs = true
    if (CODE_FILE_RE.test(p)) sessionReadCode = true
  }
  const effectiveHasReadDocs = Boolean(state.hasReadDocs || sessionReadDocs)
  const effectiveHasReadCode = Boolean(state.hasReadCode || sessionReadCode)

  if (!(state.guardSuggestedPaths instanceof Set)) state.guardSuggestedPaths = new Set()
  if (!(state.graphRemindedCounts instanceof Map)) state.graphRemindedCounts = new Map()
  const pinnedPack = Array.isArray(agent?._graphReadingPack) ? agent._graphReadingPack : []
  for (const item of pinnedPack) {
    if ((item?.role === "caller" || item?.role === "sibling") && item?.path) {
      const k = normalizeRelPath(item.path, agent?.cwd)
      if (k) state.guardSuggestedPaths.add(k)
    }
  }
  const seedTargets = [
    ...(state?.primaryTargetFiles instanceof Set ? state.primaryTargetFiles : []),
    ...(state?.touchedCodeFiles instanceof Set ? state.touchedCodeFiles : []),
  ]
  const hasGraphSeed = seedTargets.length > 0 || pinnedPack.length > 0
  if (agent?.cwd && trigger !== "compaction") {
    try {
      let rawMissing = null
      if (turn === 0 && trigger === "start") {
        const rawInput = explicitGoal || input || goal
        if (rawInput) {
          const { getTurnZeroGraphPack } = await import("../doc-graph.mjs")
          rawMissing = await getTurnZeroGraphPack(agent.cwd, rawInput, mergedFullRead)
        }
      } else if (turn > 0 && hasGraphSeed) {
        const { getMissingReadingPack } = await import("../doc-graph.mjs")
        // 与注入侧同一道层标识闸（Q4 裁定）：规划步的「图谱必读核对」也不能把 unlayered 文档当档来算。
        rawMissing = await getMissingReadingPack(agent.cwd, {
          targetFiles: await filterSeedsByLayer(seedTargets, agent.cwd),
          fullReadFiles: mergedFullRead,
          pinnedPack,
        })
      }
      // 搜索后的确定性注入已覆盖同一份原始清单时，规划步不再重复消费每路径提醒预算。
      if (rawMissing && turn > 0 && graphRawSignature(rawMissing) === state.graphLastPassiveSignature) rawMissing = null
      graphMissing = filterGraphMissing(agent, state, rawMissing, {
        suppressSiblings: Boolean(state.mutatedCodeFiles || trigger === "advisor"),
      })
    } catch { /* 图谱护栏尽力而为，不阻断规划步 */ }
  }
  const lastDrift = Number.isFinite(state.lastDriftWarnTurn) ? state.lastDriftWarnTurn : -1
  const driftWarnDue = turn >= PLAN_DRIFT_WARN_TURN && (lastDrift < 0 || turn - lastDrift >= PLAN_DRIFT_WARN_STRIDE)
  if (driftWarnDue) state.lastDriftWarnTurn = turn
  const promptMsg = buildPlanningPromptMessage({
    trigger, searched: state.searched, preferredSearch, canAskUser, canSyncTask, pendingTimerCount,
    goal, turn, tasks: agent?.tasks ?? [], turnsSinceTaskUpdate: agent?._turnsSinceTaskUpdate ?? 0,
    advisorReviewTypes, asyncDeliveredRoles, autoTurn: Boolean(cfg?.autoTurn), timerTurn: Boolean(cfg?.timerTurn),
    bashCodeReadCount: state.bashCodeReadCount ?? 0,
    keyholeReadCount: state.keyholeReadCount ?? 0,
    hasReadDocs: effectiveHasReadDocs,
    hasReadCode: effectiveHasReadCode,
    hasMutatedFiles: Boolean(state.hasMutatedFiles),
    mutatedCodeFiles: Boolean(state.mutatedCodeFiles),
    usedSsh: Boolean(state.usedSsh),
    graphMissing, checklist: guide, shortCadence, driftWarnDue,
    toolRouting: buildToolRouting(toolSchemas),
  })
  const toolsDeclared = Array.isArray(toolSchemas) && toolSchemas.length > 0
  const baseMessages = assembleRequestMessages(agent, { systemPrompt, toolsDeclared })
  const messages = [...baseMessages, { role: "user", content: promptMsg }]

  const label = trigger === "advisor"
    ? describeAdvisorScope(advisorReviewTypes).label
    : (trigger === "start" && cfg?.timerTurn)
      ? "定时唤醒规划"
      : (trigger === "milestone" && asyncDeliveredRoles.length > 0)
        ? "异步结果消化复盘"
        : (trigger === "interval" && shortCadence) ? "下一步规划" : (TRIGGER_LABELS[trigger] ?? trigger)
  const meta = { phase: "planning", trigger }
  let streamedReasoning = false
  let streamedContent = false
  const emitPlanChunk = (chunk) => {
    if (!chunk) return
    callbacks?.onReasoning?.(chunk, meta)
  }

  callbacks?.onReasoning?.(`**[${label}]**\n`, meta)

  const tokenFilter = createTaskSyncStreamFilter((chunk) => {
    if (!chunk) return
    if (streamedReasoning && !streamedContent) emitPlanChunk("\n\n")
    streamedContent = true
    emitPlanChunk(chunk)
  })

  let response
  try {
    response = await chatFn(provider, {
      // 规划步的模型语义参数（2026-12-03 批，台账 #133）——不再是 provider 克隆上的字段。
      modelParams: planningModelParams,
      messages,
      tools: toolSchemas,
      onToken: (tok) => {
        if (!tok) return
        tokenFilter.push(tok)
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
    state.turnsSincePlan = 0
    state.lastPlanFailTurn = turn
    return null
  }
  tokenFilter.flush()

  // 规划步真实消耗同样计入 usage、缓存统计与 goal token 预算（不改 `_lastPromptTokens`/`_usageAt`：
  // 规划步额外追加了一条规划指令，不覆盖主执行轮的上下文窗口基线）。
  if (response?.usage) {
    callbacks?.onUsage?.(response.usage)
    agent._cacheHitTokens = (agent._cacheHitTokens ?? 0) + (response.usage.prompt_cache_hit_tokens ?? 0)
    agent._cacheMissTokens = (agent._cacheMissTokens ?? 0) + (response.usage.prompt_cache_miss_tokens ?? 0)
    if (agent.goal?.status === "active") addGoalTokens(agent, response.usage)
  }

  const rawContent = typeof response?.content === "string" ? response.content : ""
  const taskSync = await extractAndApplyPlanningTaskSync(agent, rawContent, { taskTool, depth, signal })

  let planText = taskSync.cleanedText
  let fromReasoning = false
  if (!planText && typeof response?.reasoning === "string" && response.reasoning.trim()) {
    fromReasoning = true
    planText = response.reasoning.trim()
    if (!streamedReasoning) emitPlanChunk(planText)
  }
  if (!planText && taskSync.synced && !streamedReasoning) {
    emitPlanChunk(`[task 已同步] ${taskSync.receipt}`)
  }

  state.runsUsed += 1
  state.turnsSincePlan = 0
  state.lastPlanFailTurn = -1
  // 仅清除本次实际消费掉的触发位，避免并发到达的其他高优证据（如 advisor + engDesigner）被误吞
  if (trigger === "advisor") state.advisorReviewTypes = []
  else if (trigger === "engDesigner") state.engDesignerHit = false
  else if (trigger === "compaction") state.justCompacted = false
  else if (trigger === "milestone") { state.milestoneHit = false; state.asyncDeliveredRoles = [] }
  else if (trigger === "queuedInput") state.queuedInputHit = false
  else if (trigger === "probe") state.probeStreak = 0
  else if (trigger === "error") state.errorStreak = 0
  state.bashCodeReadCount = 0
  state.keyholeReadCount = 0

  const injectText = capPlanTextForInject(planText, { fromReasoning })
  const taskSyncPassthrough = taskSync.synced
    ? `\n[task 已在规划步静默同步：${taskSync.receipt}；主循环无需重复执行相同 task 更新]`
    : ""
  if (injectText) {
    // 直透高关联未读文件清单，避免规划模型压缩总结时把精确文件路径和行数转述丢掉
    let graphPassthrough = ""
    if (graphMissing) {
      const fmtMissing = (arr) => arr
        .filter((x) => x?.path && !injectText.includes(x.path))
        .map((x) => `${x.path}${x.lines ? ` (${x.lines}行)` : ""}`)
      const docsPart = fmtMissing(graphMissing.missingDocs ?? []).slice(0, 2)
      const targetsPart = fmtMissing(graphMissing.missingTargets ?? []).slice(0, 2)
      const callersPart = fmtMissing(graphMissing.missingCallers ?? []).slice(0, 2)
      const segs = []
      if (docsPart.length) segs.push(`需求/设计：${docsPart.join("、")}`)
      if (targetsPart.length) segs.push(`目标源码：${targetsPart.join("、")}`)
      if (callersPart.length) segs.push(`直接上游：${callersPart.join("、")}`)
      if (segs.length) {
        graphPassthrough = `\n[图谱未读必读清单（请先并发整档 read）：${segs.join("；")}]`
      }
    }
    pushInject(agent, {
      role: "user",
      content: `[System reminder: Planning next moves (${trigger}) completed — follow the concrete next moves below directly (do not mention any checkpoint/planning step or repeat the preamble to the user):\n${injectText}${graphPassthrough}${taskSyncPassthrough}]`,
    })
  } else if (taskSync.synced) {
    pushInject(agent, {
      role: "user",
      content: `[System reminder: Planning next moves (${trigger}) synced the task list (${taskSync.receipt}) — continue executing directly without repeating the same task update or mentioning any planning step.]`,
    })
  }
  return injectText || (taskSync.synced ? taskSync.receipt : null)
}
