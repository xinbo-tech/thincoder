/**
 * agent-tools/step.mjs — 分叉上下文微步执行器（`STEP-FORK.md`）。
 *
 * 定位：介于普通机械工具与独立 `subagent` 之间的原生分叉微循环。
 * - 从主 agent 当前实时上下文分叉（`buildForkedAgent`），复原逐字节相同的
 *   `systemPrompt` / `toolSchemas` / `_sessionHead` / `_retained` / `_inject` / `history` 前缀，
 *   以最大化命中模型服务端的 KV Prefix Cache。
 * - 分叉内的所有多轮思考、文件阅读、命令试错只留在分叉自身的 `history` 里，不进入主会话
 *   `history` 或 `_fullHistory`；仅把最终精炼结果作为单条工具返回值送回主会话。
 * - 磁盘变更（`_touchedFiles` / `_mutatedThisRun` / `_mutationSeq` / 归属表）通过
 *   `mergeChildMutations` 回流主 agent，缓存命中与用量统计同样累加入主 agent。
 */
import { DESC } from "../tools/shared.mjs"
import { runTurnLoop } from "../agent/turn-loop.mjs"
import { callModelTurn } from "../agent/chat-call.mjs"
import { ContinueError } from "../agent/helpers.mjs"
import { readonlyActionOf } from "../agent/dispatch-gates.mjs"
import { allocRelay, emitRelayModel, wrapChildCallbacks, emitNestedChildEvent, stripEventTokensForCapture, CAPTURE_CAP_OPTS, TURN_CAP_MARK, STOPPED_MARK } from "../agent/spawn-child.mjs"
import { appendCappedText } from "../text-budget.mjs"
import { mergeChildMutations } from "./subagent-async.mjs"
import { armSyncChildAbort, classifySyncAbort } from "./subagent.mjs"

export const STEP_DEFAULT_MAX_TURNS = 25
export const STEP_HARD_MAX_TURNS = 40

/** 分叉内始终禁调的工具（不改 toolSchemas 字节，靠运行期包装器拦截以保住 KV Prefix Cache）。 */
const FORK_BLOCKED_TOOLS = new Set(["step", "question", "subagent", "advisor", "eng", "plan"])
/** 分叉内禁调的 `batch` 生命周期动作（批档建/关/替归主会话）。 */
const FORK_BLOCKED_BATCH_ACTIONS = new Set(["create", "close", "supersede"])

const STEP_TITLE_MAX = 60

/**
 * 归一 `step` 展示标题：优先取模型提供的 `title`，缺失/空白时从 `goal` 首行截取简短标题，
 * 保证三端工具卡与活动块头栏始终可读（不再只显示裸 `step` / `step-ro#N`）。
 */
export function normalizeStepTitle(rawTitle, goal = "") {
  const explicit = typeof rawTitle === "string" ? rawTitle.replace(/\s+/g, " ").trim() : ""
  if (explicit) return explicit.length > STEP_TITLE_MAX ? explicit.slice(0, STEP_TITLE_MAX - 1) + "…" : explicit
  const firstLine = String(goal ?? "").split(/\r?\n/, 1)[0].replace(/\s+/g, " ").trim()
  if (!firstLine) return ""
  return firstLine.length > 48 ? firstLine.slice(0, 47) + "…" : firstLine
}

function clampMaxTurns(raw) {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 1) return STEP_DEFAULT_MAX_TURNS
  return Math.min(Math.floor(n), STEP_HARD_MAX_TURNS)
}

/**
 * 构造注入到末尾 `role: "tool"` 消息中的分叉指令。
 * 关键不变量：必须以 `role: "tool"` 闭合主会话悬空的 `assistant(tool_calls)`，
 * 绝不追加 `role: "user"` 消息——否则 `assembleRequestMessages` 中的 `turnAt`（最后一条
 * user 消息索引）会后移，导致贴在主会话末尾 user 上的 A 段 9 格搬家并击穿 KV Cache 前缀。
 */
export function buildStepDirective({ goal, verify, readonly, maxTurns }) {
  const lines = [
    `[STEP FORK ACTIVE — you are now INSIDE the isolated step micro-loop; do NOT call step again. Only your final reply returns to the main conversation.]`,
    `Goal: ${goal}`,
  ]
  if (readonly) {
    lines.push(`Mode: READONLY — inspect and gather evidence only; file edits and write commands are blocked.`)
  }
  if (verify) {
    lines.push(`Verification required before finishing: ${verify}`)
  }
  lines.push(
    `Budget: up to ${maxTurns} internal turns (stay scoped to the files/symbols in Goal and wrap up concisely once you have solid evidence — aim for 3–8 turns rather than crawling unrelated modules).`,
    `Instructions:`,
    `- Work directly from the inherited conversation context above; do not re-read files you already saw unless they changed.`,
    `- When done, reply concisely (no further tool calls) with: (1) concrete findings or changes (file:line), (2) verification results, and (3) any remaining risks or next step.`,
  )
  return lines.join("\n")
}

/**
 * 为分叉克隆主会话当前实时快照，保证：
 * 1. `assembleRequestMessages(fork, { systemPrompt, toolsDeclared })` 从第 0 条消息直到
 *    主会话末尾 `assistant(tool_calls)` 与主会话逐字节完全一致（KV Prefix Cache 零断裂）。
 * 2. 闭合该末尾 `assistant(tool_calls)` 下的全部 tool_call_id（当前 step 得指令，同轮其他
 *    并列 tool_call 得简短占位），不产生任何新增 `role: "user"` 消息。
 * 3. 分叉拥有独立的 `history` 数组与轮元素副本、空 `_fullHistory`、`_recordStore = null`，
 *    以及独立的 `_touchedFiles` / `_mutationSeq` / `_cacheHitTokens` / `_cacheMissTokens`。
 */
export function buildForkedAgent(parent, { toolCallId, goal, verify = "", readonly = false, maxTurns = STEP_DEFAULT_MAX_TURNS }) {
  const clonedHistory = Array.isArray(parent.history)
    ? parent.history.map((turn) => ({
        ...turn,
        messages: Array.isArray(turn?.messages) ? [...turn.messages] : [],
      }))
    : []

  const lastTurn = clonedHistory.at(-1)
  const lastMsg = lastTurn?.messages?.at(-1)
  const directive = buildStepDirective({ goal, verify, readonly, maxTurns })

  if (lastMsg?.role === "assistant" && Array.isArray(lastMsg.tool_calls) && lastMsg.tool_calls.length > 0) {
    // 闭合悬空的 tool_calls：精确匹配当前 step 的 tool_call_id 塞入执行指令；
    // 同轮其余并发 tool_call 塞简短占位，保证严校验 provider（OpenAI/DeepSeek/Anthropic）配对合法。
    for (const tc of lastMsg.tool_calls) {
      const id = tc?.id
      if (!id) continue
      lastTurn.messages.push({
        role: "tool",
        tool_call_id: id,
        content: id === toolCallId
          ? directive
          : "[deferred to parent turn — focus only on your active step]",
      })
    }
  } else {
    // 单元测试或合成调用（没有悬空 assistant(tool_calls)）的兜底：仍不移动既有 history。
    clonedHistory.push({
      messages: [{ role: "user", content: directive }],
    })
  }

  return {
    // 共享不可变运行配置与凭证
    provider: parent.provider,
    config: parent.config,
    cwd: parent.cwd,
    tools: parent.tools,
    autoApprove: parent.autoApprove,
    sessionId: parent.sessionId,
    // 不借用 planMode（只读由 tools/dispatch 强制，避免与主会话 plan 槽位状态耦合）；
    // readonly 约束由 buildForkToolMap 在运行期机械强制。
    planMode: false,

    // KV Prefix Cache 冻结面（浅拷贝快照，且 _forkedStep=true 禁止 pushTimeReminder 改写 time 格）
    _forkedStep: true,
    _role: readonly ? "step-ro" : "step",
    _sessionHead: parent._sessionHead,
    _retained: Array.isArray(parent._retained) ? [...parent._retained] : [],
    _inject: Array.isArray(parent._inject) ? [...parent._inject] : [],
    _pendingInject: [],
    _rules: parent._rules,
    _sessionSkill: parent._sessionSkill,
    _batchDoc: parent._batchDoc,
    _upstream: { parent },

    // 隔离的对话历史与记录（永不写回主会话磁盘记录）
    history: clonedHistory,
    _fullHistory: [],
    _recordStore: null,
    _recordCache: null,

    // 独立的变更与统计面（结束后合并回 parent）
    _touchedFiles: [],
    _mutatedThisRun: false,
    _mutationSeq: 0,
    _fileAttribution: new Map(),
    _cacheHitTokens: 0,
    _cacheMissTokens: 0,
    _usageTurns: 0,
    _turnSeq: 0,
    _currentTurn: 0,
    _maxTurns: maxTurns,
    _segmentTurns: 0,
    _zeroWriteTurns: 0,
    _zeroWriteStreak: 0,
    _zeroWriteAlerted: false,
    _emptyRetries: 0,
    _overflowRetried: false,
    // 三者同写同清（`turn-loop.mjs` 不变量）：全存在才整体继承，否则全置 null
    _lastPromptTokens: (parent._lastPromptTokens != null && parent._usageFixedBase != null && parent._usageAt) ? parent._lastPromptTokens : null,
    _usageAt: (parent._lastPromptTokens != null && parent._usageFixedBase != null && parent._usageAt) ? { ...parent._usageAt } : null,
    _usageFixedBase: (parent._lastPromptTokens != null && parent._usageFixedBase != null && parent._usageAt) ? parent._usageFixedBase : null,
    _tokenSamples: Array.isArray(parent._tokenSamples) ? [...parent._tokenSamples] : [],
    // 压缩面读的会话状态（`context.mjs` 的 `compressIfNeeded` ∥ `applyCompression` ∥ `reinjectAfterCompaction`）：
    // 分叉是同一段对话的延续，压缩在分叉里必须看到与主会话同一份状态。
    // - 缺 `tasks`：`reinjectAfterCompaction` 在切完线之后抛（`agent.tasks.length`），压缩被报成摘要失败，
    //   再走一遍 `compressFallback`——第二次切同一条线，并把好摘要换成降级文本。
    // - 缺 `_compactCheckpoint`：分叉的第一次压缩传 `previousSummary: null`，合并摘要丢掉主会话此前压出来的事实（§6.2）。
    // - 缺 `_tok` / `_tokRatio`：估算退回中性值 1，压缩判定比主会话偏晚。
    // 写面全是整体赋值（`agent.tasks = items` ∥ `agent._compactCheckpoint = {…}`），浅拷贝即隔离——分叉的写入不回主会话。
    tasks: Array.isArray(parent.tasks) ? [...parent.tasks] : [],
    goal: parent.goal ? { ...parent.goal } : null,
    _turns: Array.isArray(parent._turns) ? [...parent._turns] : [],
    _compactCheckpoint: parent._compactCheckpoint ?? null,
    _tok: parent._tok ? { ...parent._tok } : null,
    _tokRatio: parent._tokRatio ?? 1,
    // 压缩路径上另读的三个标量：`pushSessionHeadBlock` 的 `agent?._slot`、`compressIfNeeded` 的 `logCtx`
    // 里的 `agent._logId` 与 `agent._sessionStart`。不继承的话，分叉压缩后重写的头块少掉 `· slot: <值>` 一项，
    // 压缩轨迹也丢掉 child / session 关联。三者都是标量，无隔离问题。
    _slot: parent._slot ?? null,
    _logId: parent._logId ?? null,
    _sessionStart: parent._sessionStart ?? null,
    _stepContext: null,
  }
}

/**
 * 包装主会话的 `toolByName`（不修改 `toolSchemas` 字节！），在运行期拦截分叉禁调工具：
 * - 禁递归 `step` 及父级交互/生命周期工具（`question` / `subagent` / `advisor` / `eng` / `plan`）
 * - 禁 `batch` 的 `create` / `close` / `supersede`
 * - `readonly === true` 时禁一切非只读工具调用
 */
export function buildForkToolMap(parentToolByName, { readonly = false } = {}) {
  const map = new Map()
  for (const [name, tool] of parentToolByName.entries()) {
    if (FORK_BLOCKED_TOOLS.has(name)) {
      map.set(name, {
        ...tool,
        readonly: true,
        execute: async () => `Error: tool '${name}' is disabled inside a step fork. Complete this step directly or return control to the main agent.`,
      })
      continue
    }

    if (name === "batch") {
      map.set(name, {
        ...tool,
        execute: async (args, ctx) => {
          if (FORK_BLOCKED_BATCH_ACTIONS.has(args?.action)) {
            return `Error: batch action '${args.action}' is reserved for the main agent; inside a step fork only read/check/append/edit/status are allowed.`
          }
          if (readonly && !readonlyActionOf(tool, "batch", args)) {
            return `Error: this step is readonly=true — batch '${args?.action}' is blocked.`
          }
          return tool.execute(args, ctx)
        },
      })
      continue
    }

    if (readonly && !tool.readonly) {
      map.set(name, {
        ...tool,
        execute: async (args, ctx) => {
          if (readonlyActionOf(tool, name, args)) return tool.execute(args, ctx)
          return `Error: this step is readonly=true — '${name}' is blocked because it may modify files or external state.`
        },
      })
      continue
    }

    map.set(name, tool)
  }
  return map
}

function formatCacheTelemetry(forkAgent) {
  const hit = forkAgent._cacheHitTokens ?? 0
  const miss = forkAgent._cacheMissTokens ?? 0
  const total = hit + miss
  const turns = forkAgent._usageTurns ?? 0
  if (total <= 0) return `turns=${turns}`
  const pct = Math.round((hit / total) * 100)
  return `turns=${turns}, cache=${pct}% (${hit.toLocaleString()} hit / ${miss.toLocaleString()} miss)`
}

function fallbackForkSummary(forkAgent, capturedText, note) {
  const parts = []
  if (note) parts.push(`[step ${note}]`)
  const trimmed = stripEventTokensForCapture(capturedText ?? "").trim()
  if (trimmed) {
    parts.push(trimmed)
  } else {
    // 回退找分叉新增的最后一条非空 assistant 正文
    const lastTurn = forkAgent.history.at(-1)
    const msgs = Array.isArray(lastTurn?.messages) ? lastTurn.messages : []
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (msgs[i]?.role === "assistant" && typeof msgs[i].content === "string" && msgs[i].content.trim()) {
        parts.push(msgs[i].content.trim())
        break
      }
    }
  }
  if (forkAgent._touchedFiles.length > 0) {
    parts.push(`Modified files: ${forkAgent._touchedFiles.join(", ")}`)
  }
  return parts.join("\n\n") || "[step finished with no text output]"
}

async function executeStep(args, ctx, { forceReadonly = false } = {}) {
  const goal = typeof args?.goal === "string" ? args.goal.trim() : ""
  if (!goal) return "Error: step requires a non-empty 'goal'."

  const parent = ctx?.agent
  if (!parent) return "Error: step requires an active agent context."
  if ((ctx?.depth ?? 0) > 0 || parent._forkedStep) {
    return "Error: nested step calls are not allowed (depth > 0)."
  }

  const engLocked = forceReadonly || parent.config?.agent?.engineering === true
  if (engLocked) {
    if (args?.readonly === false) {
      return "Error: engineering mode step is read-only — writes are disabled inside step; use eng-coder for implementation."
    }
    if (typeof args?.verify === "string" && args.verify.trim()) {
      return "Error: engineering mode step is read-only — command verification is disabled inside step; use verify or tester."
    }
  }

  const activeCtx = parent._stepContext
  if (!activeCtx?.systemPrompt || !Array.isArray(activeCtx.toolSchemas) || !activeCtx.toolByName) {
    return "Error: step context snapshot unavailable — active turn loop context missing."
  }

  const readonly = engLocked ? true : args?.readonly === true
  const verify = engLocked ? "" : (typeof args?.verify === "string" ? args.verify.trim() : "")
  const maxTurns = clampMaxTurns(args?.maxTurns)
  const title = normalizeStepTitle(args?.title, goal)

  const forkAgent = buildForkedAgent(parent, {
    toolCallId: ctx._toolCallId,
    goal,
    verify,
    readonly,
    maxTurns,
  })
  const forkToolByName = buildForkToolMap(activeCtx.toolByName, { readonly })

  const relayPrefix = allocRelay(parent, readonly ? "step-ro" : "step")
  const wrapped = wrapChildCallbacks(relayPrefix, ctx.callbacks)
  let captured = ""
  const forkCallbacks = {
    ...ctx.callbacks,
    onToken: (t) => {
      captured = appendCappedText(captured, String(t), CAPTURE_CAP_OPTS)
      wrapped.onToken?.(t)
    },
    onReasoning: wrapped.onReasoning,
    onToolCall: wrapped.onToolCall,
    onToolOutput: wrapped.onToolOutput,
    onUsage: (u) => {
      ctx.callbacks?.onUsage?.(u)
    },
    onAgentTurn: null,
    onTurnEnd: null,
  }

  const syncKey = relayPrefix.replace(/\/$/, "")
  // 透传给 dispatch-run.mjs → onToolResult 第 4 参 subKey，供 TUI/VSC 即时冻结对应 step 活动块
  ctx._subagentKey = syncKey
  const { ctrl, disarm } = armSyncChildAbort(
    parent, syncKey, ctx.signal,
    () => emitRelayModel(ctx.callbacks?.onToken, relayPrefix, forkAgent.provider?.model ?? "", title),
  )

  let content = ""
  let statusNote = ""
  try {
    content = await runTurnLoop(forkAgent, {
      maxTurns,
      threshold: activeCtx.threshold,
      toolSchemas: activeCtx.toolSchemas, // 逐字节复用主会话 toolSchemas
      toolByName: forkToolByName,
      systemPrompt: activeCtx.systemPrompt, // 逐字节复用主会话 systemPrompt
      depth: (ctx.depth ?? 0) + 1,
      signal: ctrl.signal,
      autoTurn: false,
      upstreamTurn: false,
      suspDriven: false,
      streamOutput: true,
      consumeInjected: null,
      consumeQueuedInput: null,
      callbacks: forkCallbacks,
      distillSignal: null,
    })
    emitNestedChildEvent(ctx, relayPrefix, "done")
  } catch (err) {
    if (err instanceof ContinueError) {
      statusNote = `${TURN_CAP_MARK} (${maxTurns})`
      // 撞帽优雅收口：保留已攒全部上下文再调 1 次纯总结（沿用同一 toolSchemas/systemPrompt 命中前缀缓存，
      // 通过 _pendingInject 要求立刻输出最终结论、不再调工具），防止前 25 轮探索白费。
      let wrapUpText = ""
      try {
        forkAgent._pendingInject = [{
          role: "user",
          content: `[step turn budget (${maxTurns}) reached — do NOT call any tools. Immediately write your final concise summary of all concrete findings/changes (with file:line), verification results, and what remains.]`,
        }]
        const wrapResp = await callModelTurn(forkAgent, {
          systemPrompt: activeCtx.systemPrompt,
          toolSchemas: activeCtx.toolSchemas,
          streamOutput: false,
          callbacks: forkCallbacks,
          signal: ctrl.signal,
          streamRuleFired: new Set(),
          autoTurn: false,
          depth: (ctx.depth ?? 0) + 1,
          turn: maxTurns,
        })
        if (wrapResp?.usage) {
          forkCallbacks.onUsage?.(wrapResp.usage)
          forkAgent._cacheHitTokens = (forkAgent._cacheHitTokens ?? 0) + (wrapResp.usage.prompt_cache_hit_tokens ?? 0)
          forkAgent._cacheMissTokens = (forkAgent._cacheMissTokens ?? 0) + (wrapResp.usage.prompt_cache_miss_tokens ?? 0)
          forkAgent._usageTurns = (forkAgent._usageTurns ?? 0) + 1
        }
        wrapUpText = String(wrapResp?.content ?? "").trim()
      } catch { /* 收口调用失败时静默回退到捕获摘要 */ }
      content = wrapUpText
        ? `[step ${statusNote}]\n\n${wrapUpText}${forkAgent._touchedFiles.length ? `\n\nModified files: ${forkAgent._touchedFiles.join(", ")}` : ""}`
        : fallbackForkSummary(forkAgent, captured, statusNote)
      emitNestedChildEvent(ctx, relayPrefix, "done")
    } else {
      const abortKind = classifySyncAbort(ctx.signal, ctx.signal, ctrl.signal, err)
      if (abortKind === "targeted") {
        statusNote = STOPPED_MARK
        content = fallbackForkSummary(forkAgent, captured, statusNote)
        emitNestedChildEvent(ctx, relayPrefix, "stopped")
      } else {
        throw err
      }
    }
  } finally {
    disarm()
    // 合并磁盘写足迹与归属到主 agent（readonly 步通常为空，零副作用）
    mergeChildMutations(parent, forkAgent)
    // 把分叉的缓存统计累加到主 agent 的会话级统计
    parent._cacheHitTokens = (parent._cacheHitTokens ?? 0) + (forkAgent._cacheHitTokens ?? 0)
    parent._cacheMissTokens = (parent._cacheMissTokens ?? 0) + (forkAgent._cacheMissTokens ?? 0)
    parent._usageTurns = (parent._usageTurns ?? 0) + (forkAgent._usageTurns ?? 0)
  }

  const cleanBody = stripEventTokensForCapture(content ?? "").trim() || fallbackForkSummary(forkAgent, captured, statusNote)
  const meta = `[step ${readonly ? "readonly" : "exec"} | ${formatCacheTelemetry(forkAgent)}${forkAgent._touchedFiles.length ? ` | touched=${forkAgent._touchedFiles.length}` : ""}]`
  return `${meta}\n${cleanBody}`
}

export const stepTool = {
  name: "step",
  description: DESC("step"),
  readonly: false,
  isParallelAction: (args) => args?.readonly === true,
  parameters: {
    type: "object",
    properties: {
      title: {
        type: "string",
        description: "Short human-readable title (3-8 words, e.g. 'Inspect config parsing', written in the user's language) displayed in the UI header bar so the user sees what this step is doing at a glance.",
      },
      goal: {
        type: "string",
        description: "Concrete objective for this single micro-step (what to inspect, change, or verify).",
      },
      readonly: {
        type: "boolean",
        description: "Set true for read-only exploration/checking (runs concurrently with other readonly steps and blocks writes); omit or false for steps that modify files (runs serially).",
      },
      verify: {
        type: "string",
        description: "Optional targeted command or check to execute inside this step before returning.",
      },
      maxTurns: {
        type: "integer",
        description: "Optional internal turn cap for this step (default 25, maximum 40).",
      },
    },
    required: ["title", "goal"],
  },
  execute: (args, ctx) => executeStep(args, ctx, { forceReadonly: false }),
}

/** 工程模式主代理专用只读变体：schema 去除写参、机械强制 readonly=true，并发只读不绕写闸。 */
export const stepReadTool = {
  name: "step",
  description: "Fork the current conversation (reusing prefix cache) to run an isolated, read-only multi-turn investigation (contact-surface survey, drift check, or closeout verification) instead of chaining 3+ read/grep/git turns in the main chat; runs concurrently and blocks all writes.",
  readonly: true,
  parallel: true,
  parameters: {
    type: "object",
    properties: {
      title: {
        type: "string",
        description: "Short human-readable title (3-8 words, e.g. 'Survey render-core callers', written in the user's language) displayed in the UI header bar so the user sees what this step is doing at a glance.",
      },
      goal: {
        type: "string",
        description: "Concrete read-only investigation objective for this step (what contact surface, code/doc alignment, or delivery evidence to check).",
      },
      maxTurns: {
        type: "integer",
        description: "Optional internal turn cap for this read-only step (default 25, maximum 40).",
      },
    },
    required: ["title", "goal"],
  },
  execute: (args, ctx) => executeStep(args, ctx, { forceReadonly: true }),
}
