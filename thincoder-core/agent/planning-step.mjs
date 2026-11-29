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
import { readFileSync } from "node:fs"
import { isAbsolute, join, relative } from "node:path"

import { PROMPTS_DIR } from "../prompt-files.mjs"
import { chat } from "../provider/index.mjs"
import { parseModelRef, DEFAULTS } from "../config.mjs"
import { assembleRequestMessages, flattenHistory, pushInject } from "../context.mjs"
import { FILE_MUTATORS } from "./helpers.mjs"
import { isWebSearchTool, preferredWebSearchTool } from "./setup-reminders.mjs"
import { buildPlanningTaskHint, createTaskSyncStreamFilter, extractAndApplyPlanningTaskSync } from "./task-lifecycle.mjs"
import { isBashCodeFragmentCommand } from "../tools/bash.mjs"

/**
 * 规划步默认值。源单点 = `config-defaults.mjs` 的 `DEFAULTS.agent.planningNextMoves`（经 `config.mjs` re-export）；
 * 此处只做冻结副本，不得再写字面量 —— 两处硬写会分叉。副本防误改共享默认对象。
 */
export const PLANNING_DEFAULTS = Object.freeze({ ...DEFAULTS.agent.planningNextMoves })

/** B 段注入规划结论的最大字符数（以及空正文回退原始思考流时的尾部截断上限，防止数千字草稿灌爆下轮上下文）。 */
export const PLAN_INJECT_MAX_CHARS = 1200
export const PLAN_REASONING_FALLBACK_MAX_CHARS = 900
const DOC_FILE_RE = /(?:^|[\\/])docs[\\/].*\.md$|(?:^|[\\/])(?:AGENTS|CLAUDE|README)\.md$/i
const CODE_FILE_RE = /\.(?:mjs|cjs|js|jsx|ts|tsx|py|rs|go|java|kt|cs|c|h|cc|cpp|hpp|vue|svelte|sh|ps1)\b/i
const KEYHOLE_READ_LIMIT = 120
const MAX_GRAPH_REMIND_PER_PATH = 2

function normalizeRelPath(rawPath, cwd) {
  const s = String(rawPath ?? "").trim()
  if (!s) return ""
  const rel = (cwd && isAbsolute(s)) ? relative(cwd, s) : s
  return rel.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase()
}
/** 单回合执行满该工具轮数后，规划步追加显式偏航核对提醒（防陷入支线技术细节忘掉主任务）；之后每隔若干轮再点一次，不每轮刷屏。 */
export const PLAN_DRIFT_WARN_TURN = 8
const PLAN_DRIFT_WARN_STRIDE = 12

/** 将用户本回合原始诉求压成单行主任务锚点（用于长回合中后段与异步消化轮防偏航）。 */
export function summarizeGoalForAnchor(input, maxChars = 160) {
  const clean = typeof input === "string" ? input.replace(/\s+/g, " ").trim() : ""
  if (!clean) return ""
  return clean.length <= maxChars ? clean : `${clean.slice(0, maxChars - 1)}…`
}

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

const TRIGGER_LABELS = Object.freeze({
  start: "开局规划",
  advisor: "评审结论核实规划",
  engDesigner: "设计席交付后复查",
  milestone: "阶段结果复盘",
  error: "连续报错换向复盘",
  probe: "连续排障探测复盘",
  compaction: "上下文压缩后重定锚",
  interval: "长循环防跑偏复盘",
  queuedInput: "用户插话后重定锚",
})

const TRIGGER_REASONS = Object.freeze({
  start: "动手前先拆清用户的真正目标与隐含约束：凡涉及代码或设计改动（含修 bug、改行为、调配置、加小功能），**无任何豁免**——动笔前必须先充分理解原有需求、原有设计与完整代码，先查项目需求档/设计档，再用 `read` 完整读入目标源码与同类既有实现的上下游调用链（严禁用 `bash` 切片或小段碎片拼凑），看清全貌后沿既有同源机制落盘；凡涉及外部软硬件/框架/模型/引擎问题首轮即并行上网查官方文档与社区一手 issue，再把独立只读取证合并并行发出。",
  timerWake: "定时唤醒已触发：先对照用户主目标确认本轮要检查什么进展或指标、是否达到决策/切换条件；若任务仍在进行且无其他独立可并行动作，核对完最新状态后继续设非阻塞 `timer` 等待，严禁 `sleep` 阻塞干等。",
  advisor: "刚收到文档/代码独立评审（advisor）结论——严禁囫囵吞枣、照单全收，也不要凭印象草率拒收。评审者基于局部上下文发言，可能混杂真实缺陷、看错源码/文档原文的误判、过度设计或越界建议：动手改任何代码或文档前，必须先把每条高优先级发现映射到具体 `file:line` / 权威文档 / 实跑命令逐条核实；区分「已核实确有缺陷 → 精准修复」「尚未查证原文 → 先只读核实再决定」「核实为误判或越界 → 准备带证据的回应而非盲从返工」。",
  engDesigner: "刚收到设计席（eng-designer）交付：推进实现前先审视这份设计有没有过度设计、过度工程——是否多了不必要的抽象层、新档、门禁、开关或冗余状态；能删的层、能并的档、能省的门先写清哪里可以削薄，再决定是精简方案还是直接落地，别把「整齐完备」当成交付。",
  milestone: "刚收回子代理/后台任务/分叉调研的结果：不要照单全收也不要草率略过，先对照主目标、项目文档与实盘核验关键结论、挑出尚未闭环的分歧或遗漏，再定下一步是修偏还是推进。",
  error: "同一方向已连续失败：禁止微调参数盲目重试——先从报错原文判断是前提错了、状态变了还是用法不对；需要时立刻查项目文档核对约束或上网查该报错/工具的一手文档与已知 bug，再换路径推进。",
  probe: "已连续多轮跑本地探针却仍未定根因或改盘——警惕隧道视野！先跳出当前命令链做两件事：① 立刻查本项目相关文档核对前置约定，并上网搜外部软件/引擎/硬件/驱动的已知 issue 与官方文档（不要从零硬猜）；② 设计能一次区分两个竞争假设的对照实验，而不是继续打同类探针。",
  compaction: "上下文刚经过压缩，细节可能已被折叠：先重新对齐用户原始目标、已证伪的死路（避免重踩）以及尚未核查的项目文档或未落盘/未验证挂账，再定接下来最关键的推进动作。",
  interval: "本回合已连续执行多轮工具：先对照用户原始任务检查有没有被支线技术细节带偏，只补会直接推进核心交付的关键缺口，非阻塞旁枝只记备忘不深挖。",
  queuedInput: "用户刚在回合进行中插话（步边界 pickup——非中断通道，那条消息已作为普通用户消息进入上下文，在飞工具未被打断）：先逐字读这条最新用户消息，判断它是补充信息、修正前提，还是改道换目标——补充或修正就并入当前主线继续；改道就先停下旧主线、按新诉求重排下一步。主任务锚点框里仍是本回合起点那条输入，新旧关系由你按内容判断，不要默认新插话是旁枝。",
})

let _cachedChecklist = null
/** 读取 `prompts/planning-next-moves.md` 检查单（允许单测传入覆写路径）。 */
export function loadPlanningChecklist(filePath = join(PROMPTS_DIR, "planning-next-moves.md")) {
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md") && _cachedChecklist !== null) return _cachedChecklist
  const text = readFileSync(filePath, "utf8").trim()
  if (filePath === join(PROMPTS_DIR, "planning-next-moves.md")) _cachedChecklist = text
  return text
}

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
  if (typeof result.output === "string" && /^Error:/i.test(result.output.trim())) return true
  return false
}

/** 判定单条工具执行结果是否属于同步 `advisor`（文档/设计或代码）评审结论返回；返回评审类型（`"design"|"code"|"unknown"`）或 `null`。 */
export function extractAdvisorReviewType(result) {
  if (!result || isToolResultError(result)) return null
  if ((result?.toolCall?.name ?? "") !== "advisor") return null
  if (typeof result.output === "string") {
    if (/^\s*Advisor:\s*(?:launch refused|async is required|async reviews are only available|review failure)/i.test(result.output)) return null
    if (/review started in the background|launched in background/i.test(result.output)) return null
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

function hasSessionFullRead(sessionFullReadFiles, normPath, rawPath, cwd) {
  if (!(sessionFullReadFiles instanceof Set) || sessionFullReadFiles.size === 0) return false
  if (sessionFullReadFiles.has(normPath)) return true
  const normRaw = normalizeRelPath(rawPath, cwd)
  for (const item of sessionFullReadFiles) {
    if (normalizeRelPath(item, cwd) === normRaw) return true
  }
  return false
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
    if (name === "grep" || name === "repo_graph" || name === "code_search") {
      usedProperLookup = true
      const parsed = parseToolArgs(r?.toolCall?.arguments)
      const rawGp = String(parsed?.path ?? (name === "repo_graph" ? parsed?.query : "") ?? "").trim()
      if (rawGp && CODE_FILE_RE.test(rawGp)) {
        const joinedGp = (name === "repo_graph" && parsed?.target && !isAbsolute(rawGp))
          ? join(String(parsed.target), rawGp)
          : rawGp
        const normGp = normalizeRelPath(joinedGp, cwd)
        if (normGp) {
          if (name === "repo_graph") {
            state.primaryTargetFiles.add(normGp)
            state.touchedCodeFiles.add(normGp)
          } else if (!state.guardSuggestedPaths.has(normGp)) {
            state.touchedCodeFiles.add(normGp)
          }
        }
      }
      if (!errored && (name === "grep" || name === "code_search")) {
        const resText = typeof r?.result === "string" ? r.result : ""
        let added = 0
        for (const line of resText.split("\n").slice(0, 40)) {
          const m = /^\s*([A-Za-z0-9_.\-/\\]+\.(?:m?js|cjs|jsx?|tsx?|py|go|rs|cs))(?::\d+|\s|$)/.exec(line)
          if (!m) continue
          const norm = normalizeRelPath(m[1], cwd)
          if (norm && !state.touchedCodeFiles.has(norm) && !state.guardSuggestedPaths.has(norm)) {
            state.touchedCodeFiles.add(norm)
            if (++added >= 2) break
          }
        }
      }
    }
    if (name === "read" && !errored) {
      usedProperLookup = true
      const parsed = parseToolArgs(r?.toolCall?.arguments)
      const rawPath = String(parsed?.path ?? parsed?.filePath ?? "").trim()
      if (rawPath) {
        const normPath = normalizeRelPath(rawPath, cwd)
        if (DOC_FILE_RE.test(rawPath)) {
          state.hasReadDocs = true
          state.fullReadFiles.add(normPath)
        }
        if (CODE_FILE_RE.test(rawPath)) {
          // 防滚雪球 BFS：护栏刚建议顺带补读的上游/同级文件不再反向加入 touchedCodeFiles 触发二次图谱扩散
          const isGuardSuggested = state.guardSuggestedPaths.has(normPath)
          if (!isGuardSuggested && (state.primaryTargetFiles.size === 0 || state.touchedCodeFiles.size < 3)) {
            state.touchedCodeFiles.add(normPath)
          }
          const limitNum = Number(parsed?.limit)
          const alreadyFull = state.fullReadFiles.has(normPath) || hasSessionFullRead(sessionFullReadFiles, normPath, rawPath, cwd)
          const isKeyhole = Number.isFinite(limitNum) && limitNum > 0 && limitNum <= KEYHOLE_READ_LIMIT && !alreadyFull
          if (isKeyhole) {
            usedKeyholeRead = true
          } else {
            state.fullReadFiles.add(normPath)
            state.hasReadCode = true
            usedFullCodeRead = true
          }
        }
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
  if (effort) resolved.reasoningEffort = effort
  return resolved
}

function describeAdvisorScope(types = []) {
  const list = Array.isArray(types) ? types.filter((t) => t === "design" || t === "code") : []
  const hasDesign = list.includes("design")
  const hasCode = list.includes("code")
  if (hasDesign && !hasCode) return { label: "文档/设计评审结论核实规划", scope: "文档/设计评审（advisor type=design）" }
  if (hasCode && !hasDesign) return { label: "代码评审结论核实规划", scope: "代码评审（advisor type=code）" }
  return { label: TRIGGER_LABELS.advisor, scope: "文档/代码评审（advisor）" }
}

/** 构造规划步尾部指令消息（挂在现有对话前缀之后，保前缀缓存）。 */
export function buildPlanningPromptMessage({
  trigger, searched, preferredSearch, canAskUser = false, canSyncTask = false, pendingTimerCount = 0,
  goal = "", turn = 0, tasks = [], turnsSinceTaskUpdate = 0,
  advisorReviewTypes = [], asyncDeliveredRoles = [], autoTurn = false, timerTurn = false,
  bashCodeReadCount = 0, keyholeReadCount = 0,
  hasReadDocs = false, hasReadCode = false, hasMutatedFiles = false, mutatedCodeFiles = false, usedSsh = false,
  graphMissing = null, checklist, everyTurn = false, shortCadence = false, driftWarnDue = null,
}) {
  const reason = (trigger === "interval" && (everyTurn || shortCadence))
    ? "先对照主任务检查自己是在推进核心交付还是被支线细节吸引走；只看自上次规划之后这 1–2 轮刚返回的新结果（严禁复述旧发现或重列已核文档清单）；凡涉及改代码或改设计（含修 bug、小改动），无任何豁免，动笔前必须先核清原有需求、设计档与目标及同类上下游完整源码，未读全先用 `read` 补齐再动笔；非阻塞旁枝只记备忘，不偏离主目标。"
    : (trigger === "start" && timerTurn)
      ? TRIGGER_REASONS.timerWake
      : (TRIGGER_REASONS[trigger] ?? TRIGGER_REASONS.interval)
  const cleanGoal = summarizeGoalForAnchor(goal)
  const showDriftWarn = driftWarnDue === null ? turn >= PLAN_DRIFT_WARN_TURN : Boolean(driftWarnDue)
  const goalHint = cleanGoal && (turn > 0 || autoTurn)
    ? (turn > 0
      ? `\n主任务锚点（本回合已执行 ${turn} 轮工具）：「${cleanGoal}」${showDriftWarn ? "——已运行较多轮，请优先核对是否仍停留在基线复核或支线技术细节里而尚未推进核心交付；非阻塞旁枝只记备忘，立刻回到主线，或用 `question` 让用户决定是否改道。" : ""}`
      : `\n主任务锚点（${timerTurn ? "定时唤醒轮" : "异步消化轮"}）：「${cleanGoal}」——请把刚到达的异步结果/唤醒信号放回该主任务下判断下一步。`)
    : ""
  const advisorHint = trigger === "advisor"
    ? `\n评审核实专项（${describeAdvisorScope(advisorReviewTypes).scope}）：严禁未核原文就直接照评审意见大改！请先在下一步列出每条关键评审意见的实盘核查动作（用 \`read\`/\`grep\`/\`repo_graph\` 或实跑命令核对被指代码行、权威需求/设计档与真实行为），逐条判清「成立（改） / 待核（先查） / 误判或越界（据实反驳不盲改）」，再动手修改或回复评审表。`
    : ""
  const engDesignerHint = trigger === "engDesigner"
    ? "\n防过度设计专项（eng-designer 交付）：动手实现或落盘前，先逐项核查这份设计是否存在过度设计/过度工程（多余抽象层、重复文档、可省的门禁或配置开关、为假想未来做的扩展）；用 1 句写清「哪里可以更薄/直接删掉」，确认方案足够精简后再推进。"
    : ""
  const asyncScopeHint = trigger === "milestone" && Array.isArray(asyncDeliveredRoles) && asyncDeliveredRoles.length > 0
    ? `\n异步消化来源：刚收到后台任务结果（${asyncDeliveredRoles.join(" / ")}）——先核对其中与主目标直接相关的关键发现、报错或未闭环项，再定下一步动作。`
    : ""
  const taskHint = buildPlanningTaskHint(tasks, turnsSinceTaskUpdate, { trigger, canSyncTask })
  const searchHint = !searched && preferredSearch
    ? `\n当前环境可用的首选联网搜索工具为 \`${preferredSearch}\`（如问题涉及外部系统/框架/引擎/工具异常且本轮尚未搜过，请在下一步第 1 项直接指明调用它及具体查询词）。`
    : ""
  const askHint = canAskUser
    ? "\n当前为交互会话且 `question` 工具可用：若缺关键用户业务约束或互斥路线取舍，或发现值得深挖但会明显偏离原目标/耗时较长的支线需要用户拍板要不要切换，可在下一步直接调 `question` 一次表单问清 1–3 个高杠杆分叉问题（每题均自带自由输入），不必盲跑完再反问。"
    : ""
  const timerHint = pendingTimerCount > 0
    ? `\n当前已有 ${pendingTimerCount} 个在途 \`timer\` 定时唤醒：等待长任务结果时应直接以等待态文字收尾让定时器唤醒，严禁用 \`sleep\` 或超长 \`ssh\`/\`bash\` 命令阻塞干等。`
    : ""
  const codeReadHint = (bashCodeReadCount > 0 || keyholeReadCount > 0)
    ? `\n读码方式纠偏：你刚在靠碎片读源码（${[bashCodeReadCount > 0 ? `\`bash\` 切片 ${bashCodeReadCount} 轮` : "", keyholeReadCount > 0 ? `\`read\` 小窗口切片 ${keyholeReadCount} 轮` : ""].filter(Boolean).join("、")}），读碎片会漏掉大量上下文、状态复位与上下游调用链；请立刻停用切片，改用 \`read\`（不传小 \`limit\`）一次读入相关完整代码文件全文后再设计改动。`
    : ""
  let readinessHint = ""
  if (turn > 0 && trigger !== "compaction") {
    if (mutatedCodeFiles && !hasReadCode) {
      readinessHint = "\n⚠️ 未完整读码即动笔预警：本回合已开始改源码，但尚未通过 `read` 完整读入任何代码文件。请立刻停下继续盲改，先用 `read` 完整读清原有需求/设计档、目标源码全文与同类上下游调用链，复核刚写下的改动是否偏离原有机制或造了平行逻辑。"
    } else if (mutatedCodeFiles && !hasReadDocs) {
      readinessHint = "\n⚠️ 未核原有文档即改源码提醒：本回合已开始改源码，但尚未读过项目需求/设计档。请补读拥有该主题的需求与设计档，确认改动未违背原有设计契约并同轮同步受影响文档。"
    } else if (!hasMutatedFiles && !(usedSsh && !hasReadDocs && !hasReadCode)) {
      if (!hasReadDocs && !hasReadCode) {
        readinessHint = "\n动笔前理解闸门（当前尚未读原有文档或完整源码）：若本任务涉及改代码或改设计，动笔前必须先充分理解①原有需求与设计档、②目标源码完整文件、③同类既有实现的上下游链路；未读清前不要急着动笔改盘。"
      } else if (!hasReadDocs && hasReadCode) {
        readinessHint = "\n动笔前理解闸门（已完整读码，但本回合尚未读原有需求/设计档）：动笔改代码前请先核对相关需求档与设计档（`manifest` → `read`），确认原有设计意图、归属与契约后再动笔。"
      } else if (hasReadDocs && !hasReadCode) {
        readinessHint = "\n动笔前理解闸门（已读文档，但本回合尚未整档读入源码）：动笔前请先用 `read` 完整读入目标源码文件与同类既有实现的上下游链路，看清真实代码全貌后再设计改动。"
      }
    }
  }
  let graphHint = ""
  if (graphMissing) {
    const fmt = (arr) => arr.map((x) => `${x.path}${x.lines ? ` (${x.lines}行)` : ""}`).join("、")
    const rows = []
    if (graphMissing.missingDocs?.length) rows.push(`  - 所属需求/设计：${fmt(graphMissing.missingDocs)}`)
    if (graphMissing.missingTargets?.length) rows.push(`  - 目标源码：${fmt(graphMissing.missingTargets)}`)
    if (graphMissing.missingCallers?.length) rows.push(`  - 上游调用方：${fmt(graphMissing.missingCallers)}`)
    if (graphMissing.missingSiblings?.length) rows.push(`  - 同级编排模块：${fmt(graphMissing.missingSiblings)}`)
    if (rows.length > 0) {
      graphHint = `\n图谱必读核对（以下高关联文件本回合尚未整档 read，动笔前请先并发 read 完整读入）：\n${rows.join("\n")}`
    }
  }
  return `[Planning next moves — trigger: ${trigger}]\n场景提示：${reason}${goalHint}${advisorHint}${engDesignerHint}${asyncScopeHint}${codeReadHint}${readinessHint}${graphHint}${taskHint}${searchHint}${askHint}${timerHint}\n\n${checklist}`
}

/** 截断注入 B 段的规划文本，防止过长规划或数千字空正文回退思考灌爆下一轮上下文。 */
export function capPlanTextForInject(text, { fromReasoning = false, maxChars = PLAN_INJECT_MAX_CHARS } = {}) {
  const clean = typeof text === "string" ? text.trim() : ""
  if (!clean) return ""
  const limit = fromReasoning ? Math.min(maxChars, PLAN_REASONING_FALLBACK_MAX_CHARS) : maxChars
  if (clean.length <= limit) return clean
  return fromReasoning
    ? `…（已截断前段思考）\n${clean.slice(-limit)}`
    : `${clean.slice(0, limit)}\n…（已截断）`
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
    explicitGoal || input || agent?._goal?.objective || extractLastRealUserGoal(agent?.history),
  )
  const guide = checklist ?? loadPlanningChecklist()
  let graphMissing = null
  const mergedFullRead = new Set([
    ...(state?.fullReadFiles instanceof Set ? state.fullReadFiles : []),
    ...(agent?._graphFullReadFiles instanceof Set ? agent._graphFullReadFiles : []),
  ])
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
        rawMissing = await getMissingReadingPack(agent.cwd, {
          targetFiles: seedTargets,
          fullReadFiles: mergedFullRead,
          pinnedPack,
        })
      }
      if (rawMissing) {
        // 登记本次建议的辅助路径，后续模型补读后不再反向滚雪球扩散
        for (const item of [...(rawMissing.missingCallers ?? []), ...(rawMissing.missingSiblings ?? [])]) {
          const k = normalizeRelPath(item?.path, agent.cwd)
          if (k) state.guardSuggestedPaths.add(k)
        }
        // 已动笔改码或进入评审修补阶段后，不再催读同级编排模块（仅保留未读文档/目标/直接上游）
        const suppressSiblings = Boolean(state.mutatedCodeFiles || trigger === "advisor")
        const filterCapped = (arr = []) => arr.filter((x) => {
          const k = normalizeRelPath(x?.path, agent.cwd)
          if (!k) return false
          return (state.graphRemindedCounts.get(k) ?? 0) < MAX_GRAPH_REMIND_PER_PATH
        })
        const filtered = {
          missingDocs: filterCapped(rawMissing.missingDocs),
          missingTargets: filterCapped(rawMissing.missingTargets),
          missingCallers: filterCapped(rawMissing.missingCallers),
          missingSiblings: suppressSiblings ? [] : filterCapped(rawMissing.missingSiblings),
        }
        const total = filtered.missingDocs.length + filtered.missingTargets.length + filtered.missingCallers.length + filtered.missingSiblings.length
        if (total > 0) {
          for (const item of [...filtered.missingDocs, ...filtered.missingTargets, ...filtered.missingCallers, ...filtered.missingSiblings]) {
            const k = normalizeRelPath(item?.path, agent.cwd)
            if (k) state.graphRemindedCounts.set(k, (state.graphRemindedCounts.get(k) ?? 0) + 1)
          }
          graphMissing = filtered
        }
      }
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

  emittedHeader = true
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
