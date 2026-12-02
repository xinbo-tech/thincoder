/**
 * provider/core.mjs — LLM call core
 * chat / createProvider / requestWithRetry
 * SSE parsing → provider/sse.mjs
 */

import { providerSpec, requestBudget, policyBudget, resolveEnableThinking } from "../config.mjs"
import { DEFAULT_BODY_IDLE_MS } from "../config-defaults.mjs"
import { resolveProviderSecrets } from "../env-ref.mjs"
import { proxyFetch } from "../proxy.mjs"
import { withUserAgent } from "../client-identity.mjs"
import { escapeMessages, stripLocalMessageFields } from "../escape.mjs"
import { logEvent, errText, classifyErr, headText } from "../log.mjs"
import { abortError, annotateAbort, deathLine, isUserInterrupt, markInterrupted } from "../abort-provenance.mjs"
import { recordChatTrace } from "../traces/trace-store.mjs"
import { readSSE } from "./sse.mjs"
export { readSSE } from "./sse.mjs"
// 推理回声的可空拼接（设计 = `docs/core/design/AGENT-LOOP.md` §5.4）：续写 ∥ 重试拼接同一口径。
import { appendReasoning } from "./reasoning-echo.mjs"
import {
  RETRYABLE_STATUS, MAX_RETRIES, MAX_CONTINUATIONS,
  RATE_LIMIT_BACKOFF_MS, _rateHooks,
  estimateRequestTokens, rateGate, recordRate,
} from "./rate.mjs"
// 2026-09-05 module-split：错误分类/流规则族迁 provider/errors.mjs（core.mjs 557 > 500 硬限）
import { parseRetryAfter, isNonRetryableError, betaBaseURL, compileStreamRules, assertProviderModel, assertPromptFits, markContextOverflow } from "./errors.mjs"
// 测试 import 面（provider-stream/stream-rules）——core 曾直接 export 这两个
export { parseRetryAfter, compileStreamRules } from "./errors.mjs"

// 2026-09-01：FETCH_TIMEOUT_MS 常量退役（绝对墙钟语义废除）——fetchTimeoutMs 现为每调用从 provider 读（config 归一化），见 effectiveFetchTimeoutMs。

/** 可中断 sleep（会诊 #5）——retry.mjs 同用（2026-09-08 ENG-SESSION-PROVIDER-CLEANUP D2.3 去重——单实现，retry.mjs 导入）。 */
export async function sleepInterruptible(ms, signal) {
  if (!signal) return _rateHooks.sleep(ms)
  if (signal.aborted) throw abortError(signal, "provider", "sleep")
  return new Promise((resolve, reject) => {
    const onAbort = () => { signal.removeEventListener("abort", onAbort); reject(abortError(signal, "provider", "sleep")) }
    signal.addEventListener("abort", onAbort, { once: true })
    _rateHooks.sleep(ms).then(
      () => { signal.removeEventListener("abort", onAbort); resolve() },
      (e) => { signal.removeEventListener("abort", onAbort); reject(e) },
    )
  })
}

/** Create a validated provider config object from raw config */
export function createProvider(config) {
  if (!config?.baseURL) throw new Error("provider config: baseURL is required — configure providers in ~/.thincoder/config.json")
  if (!config?.apiKey) throw new Error("provider config: apiKey is required — configure it in ~/.thincoder/config.json")
  if (!config?.model) throw new Error("provider config: model is required — configure in ~/.thincoder/config.json")
  return {
    baseURL: config.baseURL.replace(/\/+$/, ""),
    apiKey: config.apiKey,
    model: config.model,
    tpm: config.tpm,
    rpm: config.rpm,
    format: config.format,
    chatPath: config.chatPath,
    proxy: config.proxy,
    proxyUri: config.proxyUri,
    // 派生运行视图（CONTEXT-COMPACTION.md §2.1 档位上限）：会话档位随这次白名单拷贝走（数据来源 = `bindProviderContextPolicy` 落的 `mode`）。
    // 2026-12-03 批：不再拷贝 `contextCaps`——档位上限表与模型窗口声明住设置层
    // （`config.agent.contextCaps` ∥ `config.modelContext`），由读面经 `chat(provider, { settings })` 带过去，
    // provider 形状的对象上不得再有这两个键。
    ...(config.mode !== undefined ? { mode: config.mode } : {}),
  }
}

/** Send a streaming chat completion request with automatic continuation on truncation */
// 2026-09-01 根因修复：600s 绝对墙钟曾腰斩长上下文子代理（eng-coder TTFB>10min 即死）——TTFB 阶段改用
// fetchTimeoutMs（默认 600s，agent.fetchTimeoutMs 可配），body 阶段 idle 超时（agent.bodyIdleTimeoutMs 可配，无新数据才断）。
/** §6.14 设计值：prefix 续写只保留最近 8 条非工具文本（截断点语境足够，N 以测试锁定） */
const PREFIX_CONTINUATION_KEEP = 8

/** 2026-09-01：响应头阶段超时（默认 600s，agent.fetchTimeoutMs 可配）——anthropic/responses transport 共用 */
export function effectiveFetchTimeoutMs(provider) {
  return Number.isFinite(provider?.fetchTimeoutMs) && provider.fetchTimeoutMs > 0 ? provider.fetchTimeoutMs : 600_000
}

/** body 阶段读侧空闲超时（TIMEOUT-DIGEST.md §1.1 —— 唯一解析点，各消费点同读本函数）：
 *  键 `agent.bodyIdleTimeoutMs` 经 loadConfig 提升为 `provider.bodyIdleTimeoutMs`；
 *  非法 ∥ 缺省 ⇒ 回退 DEFAULT_BODY_IDLE_MS（不抛错、不解释成「禁用」）。 */
export function effectiveBodyIdleMs(provider) {
  return Number.isFinite(provider?.bodyIdleTimeoutMs) && provider.bodyIdleTimeoutMs > 0
    ? provider.bodyIdleTimeoutMs : DEFAULT_BODY_IDLE_MS
}

/** 流收尾后的中断判定（2026-12-01 批 interrupt-after-stream）——**唯一判定点**，四条 transport 同覆盖。
 *
 *  为什么不能只在各 transport 的 catch 里判：abort 会把响应体直接终结（socket 被销毁 ∥ 流被解绑），
 *  而 `for await (const chunk of response.body)` 在这种情况下会**正常收尾而不抛错** ⇒ catch 里的
 *  `if (e.name === "AbortError" && signal?.reason?.interrupt)` 根本进不去（循环体内那次 `signal.aborted`
 *  检查要有「下一个 chunk」才走得到，abort 后就没有下一个了）。实测（2026-12-01，真实上游）：
 *  gemini 返回 `interrupted=undefined` 且 `partial=undefined`，OpenAI 形落 `partial=true`、同样无 `interrupted`。
 *
 *  判据（两支同守「完整响应不动」：`finishReason != null` 即已有终态，abort 晚到不得把成功改成失败）：
 *  - `reason.interrupt === true` ⇒ 标 `interrupted`（+ 有 message 时带 `interruptMessage`，无 message 时
 *    不造假文案——CLI Ctrl+C 首按的「停回合」就是这个形）。已收内容原样保留；`agent/turn-loop.mjs`
 *    的 `if (response.interrupted)` 分支据此提交部分输出、注入 `[User interrupt…]` 并抛 AbortError 续跑。
 *  - 其余任何已中止信号（timeout ∥ stop ∥ cancel ∥ **无 reason 的裸 `abort()`**）⇒ 按 `abortError`
 *    抛出：截断的响应不得冒充完成（需求 §6.3「未知要显式」同向——裸 abort 走这一支，`deathLine`
 *    会把它标成 `abort(unknown@provider:…)`）。`partial` **不**豁免：socket 断连是底层表象，发起者是中止方。
 * @param {object} result — transport 返回的统一结果
 * @param {AbortSignal|undefined} signal
 * @returns {object} 同一个 result（必要时就地补字段）
 */
export function settleAbortAfterStream(result, signal) {
  if (!result || !signal?.aborted) return result
  // 完整收尾的响应不动：abort 晚到（响应已完）不得把成功改成失败。两支同守。
  if (result.finishReason != null) return result
  if (isUserInterrupt(signal)) {
    if (!result.interrupted) markInterrupted(result, signal)
    return result
  }
  // 已知非用户中止（stop ∥ cancel ∥ timeout）或 reason 缺失的裸 abort：本轮被中止，
  // 截断的结果不得冒充完成——即使 transport 已因 socket 断连判成 `partial`。
  throw abortError(signal, "provider", "post-stream")
}

export async function chat(provider, opts = {}) {
  // LOGGING（docs/design/LOGGING.md）：llm:* 事件统一在此落点——所有 chat 调用
  // （主回合/消化轮/compress/distill/advisor/子代理/auto-think/consult）都经本函数，
  // 格式分派（anthropic/google/responses）在内部——单点覆盖即 llm:* 全覆盖。
  // 续写/重试各自为独立 HTTP 请求——续写递归（下方 chatImpl 内）会再包一层（嵌套
  // llm:start/done 对——每请求一事件）；重试在 requestWithRetry 内部不可见。
  // 完整轨迹存档（TRACES.md §6.1——权威句 D-TR1）：采集点唯一=
  // 本函数出口——所有 chat 调用（主回合/消化轮/compress/distill/advisor/子代理/
  // auto-think/consult）都经本函数；续写/重试在出口已合并——reasoning 全量才完整。
  const logCtx = opts.logCtx ?? {}
  const t0 = Date.now()
  const pname = provider?.name ?? provider?.model ?? "unknown"
  logEvent("llm:start", { provider: pname, model: provider?.model ?? "", stage: logCtx.stage, turn: logCtx.turn, auto: logCtx.auto === true, child: logCtx.child })
  try {
    // 出口补一步中断判定：abort 可能让流循环正常收尾（见 settleAbortAfterStream 档头）。
    const result = settleAbortAfterStream(await chatImpl(provider, opts), opts.signal)
    logEvent("llm:done", {
      provider: pname, model: provider?.model ?? "",
      ms: Date.now() - t0,
      stage: logCtx.stage, turn: logCtx.turn, auto: logCtx.auto === true, child: logCtx.child,
      head: headText(result?.content ?? "", 300, { paragraph: true }),
      len: String(result?.content ?? "").length,
      finish: result?.finishReason ?? null,
      tools: Array.isArray(result?.toolCalls) ? result.toolCalls.length : 0,
    })
    // TRACES.md §6.1 D-TR1/D-TR5：出口收集——成功路径轨迹（含 content/reasoning 全文/toolCalls）
    recordChatTrace(provider, opts, result, null)
    return result
  } catch (e) {
    logEvent("llm:error", {
      provider: pname, model: provider?.model ?? "",
      ms: Date.now() - t0,
      stage: logCtx.stage, turn: logCtx.turn, auto: logCtx.auto === true, child: logCtx.child,
      err: errText(deathLine(e, opts.signal), 200),
      kind: classifyErr(e, opts.signal),
    })
    // TRACES.md §6.1 D-TR5：失败路径也落盘——error（errText 截断 + 类别）+ finishReason:null
    recordChatTrace(provider, opts, null, e)
    throw e
  }
}

/** chat 本体（LOG(LLM) 事件包装之外——见上方 chat 包装器）。 */
async function chatImpl(provider, { messages, tools, onToken, onReasoning, onWait, signal, streamRules, firedPatterns, toolChoice, parallelToolCalls, logCtx, measuredPrompt, reserveTokens, modelParams, settings }) {
  // #57（provider-config-family 批）：凭据值位 `${env:VAR}` 消费侧解析——单源 `../env-ref.mjs`
  // （CONFIG.md §6.3）。格式分派之前：四 transport ∕ 续写 ∕ advisor ∕ 子代理 ∕ 压缩同享；
  // 未设 ∕ 空串 ∕ 畸形 ⇒ 此处抛错（点名变量，无回退）。
  provider = resolveProviderSecrets(provider)
  // #1063（PROVIDER.md §6.23）：缺钥前置守卫——trim 空 ⇒ 可读错误 + **零请求**（先于 rateGate ∥
  // 全部 fetch）。单点覆盖四 transport（openai ∥ anthropic ∥ google ∥ responses）与续写 ∕ advisor ∕
  // 子代理 ∕ consult 全链；四档凭据位不各自加守卫（避判据增殖）。
  const apiKey = typeof provider?.apiKey === "string" ? provider.apiKey.trim() : ""
  if (!apiKey) throw new Error(`API key missing for provider "${provider?.name ?? provider?.model ?? "unknown"}" — configure it in Settings (Providers) or ~/.thincoder/config.json`)
  // Sanitize BEFORE format dispatch — image poisoning bricks anthropic/google sessions
  // the same way it bricks OpenAI-format ones (all raster-only).
  // providerSpec: spec with the context resolution chain (PROVIDER.md §6.15) — the
  // window/clamping logic below reads the resolved value where it matters. 2026-12-03 批：
  // 模型窗口声明住设置层顶层（`settings.modelContext`），经 `opts.settings` 传入，不读 provider 条目。
  const spec = providerSpec(provider, settings)
  messages = stripImagesForTextModel(messages, spec)
  // #853 D-PR32：历史图片累计字节预算——发送前对消息副本累计驱逐（最老先弃；history 本体零触）。
  messages = capHistoryImages(messages)
  // SESSION.md §6.9 T-S3: local-only message fields (ts/transient) never reach the wire.
  // Stripped BEFORE format dispatch — anthropic/responses transports pass whole message
  // objects through verbatim (only the OpenAI path ran escapeMessages). Copy-on-write:
  // history keeps the fields, the request never sees them.
  messages = stripLocalMessageFields(messages)

  // Format dispatch: delegate to non-OpenAI transports
  if (provider.format === "anthropic") {
    const { chat: anthropicChat } = await import("./anthropic.mjs")
    const { normalizeTools } = await import("./anthropic.mjs")
    // §6.27：配对归一见转换前（缺回执的 tool_call 会变成孤儿 tool_use，上游同样拒收）——复用 OpenAI 径同一函数
    messages = normalizeToolPairing(messages)
    const result = await anthropicChat(provider, {
      messages,
      tools: tools?.length ? normalizeTools(tools) : null,
      onToken, onReasoning, onWait, signal, toolChoice, reserveTokens, modelParams,
      // §6.17 豁免面：内部阶段标签（compress / distill / 续写）需传到发送面净判
      logCtx,
      measuredPrompt,
      settings,
    })
    return result
  }
  if (provider.format === "google") {
    const { chat: geminiChat } = await import("./google.mjs")
    const { normalizeTools } = await import("./google.mjs")
    const result = await geminiChat(provider, {
      messages,
      tools: tools?.length ? normalizeTools(tools) : null,
      onToken, onReasoning, onWait, signal, toolChoice, reserveTokens, modelParams,
      // §6.17 豁免面：内部阶段标签（compress / distill / 续写）需传到发送面净判
      logCtx,
      measuredPrompt,
      settings,
    })
    return result
  }
  if (provider.format === "responses") {
    // 2026-08-31：Responses API transport（PROVIDER.md §6.13）——双轨链在 transport 内部
    // 自行管理（provider._responsesChain），agent 层零改动。
    // round3 #3：配对归一化必须在此分派前（压缩/中断遗留的孤儿 tool 消息发向严格服务端会 400）
    messages = normalizeToolPairing(messages)
    const { chat: responsesChat } = await import("./responses.mjs")
    return responsesChat(provider, {
      messages,
      tools,
      onToken, onReasoning, onWait, signal, toolChoice, reserveTokens, modelParams,
      logCtx, // §6.17 豁免面（compress / distill / 续写）
      measuredPrompt,
      settings,
    })
  }

  messages = normalizeToolPairing(messages)
  // 中和服务端的非标二次转义：会话里若出现字面 "\x"/"\u"（如讨论转义、grep 到含
  // 转义的代码），Kimi 等会把它们当 hex escape 再解析 → "unexpected end of hex escape" 400。
  // 发送前统一 double 掉会形成非法转义的序列（合法 \xNN/\uNNNN 不受影响）。
  messages = escapeMessages(messages)
  // Compile string-pattern rules to RegExp at call time
  const rules = compileStreamRules(streamRules)
  // F-1 (MODEL-400-FIX)：请求体组装前断言 model 恒有值——见 errors.mjs assertProviderModel
  assertProviderModel(provider)
  const body = {
    model: provider.model,
    messages,
    stream: true,
  }
  // 保守抑制（非能力断言）：带 `noUsageStream` 的行 = 核不主动发 stream_options.include_usage（glm 族已实测带该参数全 200）；逐族等级 = MODEL-SPECS.md §15.2
  if (!spec.noUsageStream) body.stream_options = { include_usage: true }
  // §2.2 发送面同源：max_tokens = requestBudget().maxTokens = reserve（**恒有值**——输出预留三档都发出它；
  // 「服务端不发时自己会留多少」那三档已于 2026-11-29 退役，用户侧已无渠道级覆盖可设）。
  // 同一个预算对象也交给发送前净判（§2.2「stats、守卫和压缩使用同一预算对象」）——**体与守卫共用它**：
  // 守卫因此不再另算一份，`reserveTokens` 只需在一处接上，两处分家在结构上不可能。
  const budget = requestBudget(provider, spec, reserveTokens, settings)
  if (budget.maxTokens !== undefined) body.max_tokens = budget.maxTokens
  if (modelParams?.temperature != null) {
    let t = modelParams?.temperature
    if (spec.tempRange) {
      t = Math.min(spec.tempRange[1], Math.max(spec.tempRange[0], t))
      t = Math.round(t * 100) / 100
    }
    body.temperature = t
  }
  if (modelParams?.thinking) body.thinking = modelParams?.thinking
  // reasoning_effort is a provider-native parameter — routers/proxies (model ID with "/"
  // prefix like kimi/kimi-k3) may misinterpret it, causing empty responses or 400s.
  const isRouter = provider.model.includes("/")
  if (modelParams?.reasoningEffort && !isRouter && provider.format !== "anthropic" && provider.format !== "google") {
    if (spec.reasoningEffortEnum && !spec.reasoningEffortEnum.includes(modelParams?.reasoningEffort)) {
      throw new Error(
        `reasoning_effort "${modelParams?.reasoningEffort}" not supported by model "${provider.model}"; ` +
        `valid values: ${spec.reasoningEffortEnum.join(", ")}`
      )
    }
    body.reasoning_effort = modelParams?.reasoningEffort
  } else if (
    // D-14（MODEL-SPECS §9.6 · 批 2026-09-20-channel-onboarding）：effort 族非百炼渠道的
    // 「off 静默失效」——两端「关思考」发的是 `thinking:null` 标记（CLI cmd-think.mjs / VSC
    // reasoning-mode.mjs），该标记在 `if (modelParams?.thinking) body.thinking = …` 那支被 falsy 跳过 ⇒ 服务端默认想 on、不发任何思考字段
    // = UI 显 OFF 实际在想（假告知，同 PROVIDER.md §6.12 先例）。`reasoning_effort:"none"` 是
    // 实测唯一有效 off 路径（hy3 / seed：tok=0、rc 消失）。五 guard 面（MODEL-SPECS §9.9 B-5）：
    // 无枚举行（hy4-preview）透传不变 / 显式档优先只携该档（上支）/ 百炼 flash 同义多携 /
    // 枚举不含 "none" 者（kimi-k3）不发 / 含 "/" 路由形态名不发（复用 isRouter）。
    modelParams?.thinking === null &&
    spec.thinkApi === "effort" &&
    spec.reasoningEffortEnum?.includes("none") &&
    modelParams?.reasoningEffort == null &&
    !isRouter
  ) {
    body.reasoning_effort = "none"
  }
  // enable_thinking — Bailian hybrid-thinking switch (PROVIDER.md §6.12): qwen3.x defaults to
  // thinking ON, so an explicit off must send enable_thinking:false or the server keeps thinking.
  // NOT gated by isRouter: the whitelist keys on model prefix + Bailian host, not the model-ID slash.
  const enableThinking = resolveEnableThinking(provider, spec, modelParams)
  if (enableThinking !== undefined) body.enable_thinking = enableThinking
  if (tools?.length) body.tools = tools
  // 2026-08-31：tool_choice 能力层（透传 OpenAI 语义）；
  // parallel_tool_calls 仅显式 true 时发送（默认不发=不改变现有行为）
  if (toolChoice !== undefined) body.tool_choice = toolChoice
  if (parallelToolCalls === true) body.parallel_tool_calls = true

  const estimated = estimateRequestTokens(body)
  // §2.5 发送面净判（第二道）：`estPrompt` = 输入侧估算——不减掉 `max_tokens` 会把输出预算白扣一份。
  // 判据优先取整量实测 `measuredPrompt`（压缩判定读的同一个数）；预算面 = 上面体那一处已算好的**同一个
  // 对象** `budget`（两出口在本档逐位相等，已实测）——体与守卫同源，`reserveTokens` 只在一处接上。
  const estPrompt = estimated - (body.max_tokens ?? 0)
  assertPromptFits(provider, estPrompt, logCtx, budget, measuredPrompt)
  await rateGate(provider, estimated, onWait, signal)

  const response = await requestWithRetry(provider, body, signal, onWait)
  const result = await readSSE(response, { onToken, onReasoning, rules, signal, firedPatterns, idleMs: effectiveBodyIdleMs(provider), firstChunkMs: effectiveFetchTimeoutMs(provider) })
  // §6.17 自校准采样：同一个 estPrompt 随 result 返回（den 与净判同口径）
  result.estimated = estPrompt
  recordRate(provider, estimated, result.usage)

  // Stream rule triggered, user interrupted, or network partial — return immediately.
  // 2026-08-31 会诊 #2：partial（网络错误中断但已有内容）与 interrupted 同级透传，
  // 不再让上层把已收内容当整轮失败重试（重试从零开始浪费已流出的成本）。
  if (result.ruleTriggered) return result
  if (result.interrupted) return result
  if (result.partial) return result

  // Retry on transient server overload (DeepSeek: insufficient_system_resource)
  const MAX_OVERLOAD_RETRIES = 1
  for (let r = 0; result.finishReason === "insufficient_system_resource" && r <= MAX_OVERLOAD_RETRIES; r++) {
    if (r > 0) {
      onWait?.({ phase: "overloaded", seconds: 3 })
      await sleepInterruptible(3000, signal)
    }
    const retryResponse = await requestWithRetry(provider, body, signal, onWait)
    const retryResult = await readSSE(retryResponse, { onToken, onReasoning, idleMs: effectiveBodyIdleMs(provider), firstChunkMs: effectiveFetchTimeoutMs(provider) })
    recordRate(provider, estimated, retryResult.usage)
    if (retryResult.finishReason !== "insufficient_system_resource") {
      // Merge any partial content from the failed attempt (streaming already showed it)
      result.content += retryResult.content
      result.reasoning = appendReasoning(result.reasoning, retryResult.reasoning)
      mergeRetryToolCalls(result, retryResult.toolCalls)
      result.finishReason = retryResult.finishReason
      if (retryResult.usage) result.usage = retryResult.usage
      break
    }
    // Retry exhausted — keep the partial result with insufficient_system_resource finish_reason
  }

  if (!spec.partialMode && !spec.prefixMode) return result
  let continuationRuns = 0
  for (let n = 0; result.finishReason === "length" && result.content && n < MAX_CONTINUATIONS; n++) {
    let continued
    try {
      continued = await chat(spec.prefixMode ? { ...provider, baseURL: betaBaseURL(provider.baseURL) } : provider, {
        messages: buildContinuationMessages(messages, result, spec),
        tools,
        onToken,
        onReasoning,
        onWait,
        signal,
        // 输出预算随本次调用下传（与首次同档）：续写是同一逻辑调用的子请求，预算换档会让
        // 「守卫读的数」与「续写那条请求实发的数」分家。
        reserveTokens,
        modelParams,
        settings,
        // TRACES.md §6.1：续写是同一逻辑调用的子请求——logCtx 原样透传（元数据与门控
        // traces.enabled 对续写调用同样生效，不在出口静默越过开关）
        // fix round1（D-TR1）：续写子请求标记 isContinuation:true（T-TR14——true =
        // 该调用是续写链的一环；外层新调用 false）——分析"纠结"时区分续写/重试链。
        logCtx: { ...logCtx, isContinuation: true },
      })
    } catch (error) {
      // §6.14 失败可见性：续写失败注入 _warnings（agent 机读线可见）不整轮飞出；中断透传
      if (error?.name === "AbortError" || signal?.aborted) throw error
      result._warnings ??= []
      result._warnings.push({ name: "continuation-failed", message: `output continuation failed: ${error.message}` })
      break
    }
    result.content += continued.content
    result.reasoning = appendReasoning(result.reasoning, continued.reasoning)
    mergeRetryToolCalls(result, continued.toolCalls)
    continuationRuns++
    result.finishReason = continued.finishReason
    if (continued.usage) {
      const sum = (k) => (result.usage?.[k] ?? 0) + (continued.usage[k] ?? 0)
      result.usage = {
        prompt_tokens: sum("prompt_tokens"),
        completion_tokens: sum("completion_tokens"),
        total_tokens: sum("total_tokens"),
        prompt_cache_hit_tokens: sum("prompt_cache_hit_tokens"),
        prompt_cache_miss_tokens: sum("prompt_cache_miss_tokens"),
      }
    }
  }
  // §6.17 自校准口径：续写链把 `usage.prompt_tokens` 累加了 N 份，而 `estimated` 只有一份输入侧估算
  // ⇒ 这一轮不采样（否则池化比被抬成 ~N 倍，全部估算支虚高、提前压缩）
  if (continuationRuns > 0) result.estimated = undefined
  return result
}

/** 续写消息构造（§6.14）：prefix 精简历史（deepseek /beta 网关对含工具链历史必 400，真机矩阵）；partial 保持现状 */
export function buildContinuationMessages(messages, result, spec) {
  const tail = (extra) => ({ role: "assistant", content: result.content, ...extra, ...(result.reasoning ? { reasoning_content: result.reasoning } : {}) })
  if (!spec.prefixMode) return [...messages, tail({ partial: true })]
  const slim = messages.filter((m) => m.role !== "tool" && !(m.role === "assistant" && m.tool_calls?.length))
  return [...slim.filter((m) => m.role === "system"), ...slim.filter((m) => m.role !== "system").slice(-PREFIX_CONTINUATION_KEEP), tail({ prefix: true })]
}

/**
 * Replace image parts with text placeholders when they would 400 the request:
 * - the model has no vision support at all (history may carry image_url parts from a
 *   session resumed after switching from a vision model — text-only APIs like DeepSeek
 *   reject the ENTIRE request, bricking the conversation);
 * - the model IS vision-capable but the data URL is not a raster format it can ingest
 *   (Kimi/Anthropic/OpenAI/Gemini are all raster-only — Kimi 400s "unsupported image
 *   format" on EVERY subsequent request once an svg/bmp part sits in history).
 * Sanitize at send time — history itself is left untouched, so switching back to a
 * capable model/format restores the images. Non-data-URL image refs (http) pass through.
 */
// Pre-send payload normalization lives in normalize.mjs (2026-08-31 extract,
// TODO #2); re-exported so provider/index.mjs and tool-pairing.test.mjs keep
// their import paths.
import { stripImagesForTextModel, normalizeToolPairing, capHistoryImages } from "./normalize.mjs"
export { stripImagesForTextModel, normalizeToolPairing }
/** Merge tool calls from a retry/continuation into the accumulated result.
 *  2026-08-31 会诊 #7/#17：readSSE 输出的 tc 已 finalize（无 index 字段），
 *  原实现恒 append（重试里 provider 重发完整 tc → tool 名 "get_weatherget_weather"、
 *  arguments 重复）。改按 id 定位已有槽位、无 id 才追加；name 只设一次。 */
function mergeRetryToolCalls(result, toolCalls) {
  for (const tc of toolCalls ?? []) {
    if (!tc) continue
    let s
    if (tc.id) {
      s = result.toolCalls.find((x) => x && x.id === tc.id)
    }
    if (!s) {
      // 无 id（synthetic call_N 在重试间不稳定）或未命中：按 name 找同 slot（重试语义
      // 是"同一批工具调用重新执行"，同名合并最稳）；仍找不到才追加。
      s = tc.name ? result.toolCalls.find((x) => x && x.name === tc.name) : undefined
    }
    if (!s) {
      s = { id: "", name: "", arguments: "" }
      result.toolCalls.push(s)
    }
    if (tc.id && !s.id) s.id = tc.id
    if (tc.name && !s.name) s.name = tc.name
    if (tc.extra_content && !s.extra_content) s.extra_content = tc.extra_content // §6.24：签名合并保真（首见胜）
    s.arguments += tc.arguments ?? ""
  }
}

// listModels 已迁 provider/list-models.mjs（PROVIDER.md §6.16 M1——按 format 分派）：2026-09-10
// 模型选择面重构——原 OpenAI-only 实现在此，迁出并扩 anthropic / google 两分支；
// provider/index.mjs re-export 改指新文件——调用点零改。

async function requestWithRetry(provider, body, signal, onWait) {
  let lastError
  let lastStatus = 0
  let lastWas429 = false
  let rateLimitHits = 0
  const totalAttempts = MAX_RETRIES + 1
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0 && !lastWas429) await sleepInterruptible(2 ** (attempt - 1) * 1000, signal)
    lastWas429 = false

    let response
    try {
      const url = `${provider.baseURL}${provider.chatPath ?? "/chat/completions"}`
      const opts = {
        method: "POST",
        headers: {
          ...withUserAgent(provider.headers), // 定制头 + 产品标识头（UA 不可被渠道覆盖——PROVIDER.md §6.17）
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`,
        },
        body: JSON.stringify(body),
        // 2026-09-01 根因修复：原 600s 绝对墙钟会腰斩长上下文子代理（TTFB/首 token >10min 即死）。
        // 拆分语义：响应头阶段仍用 fetchTimeoutMs（600s，覆盖网关排队）；body 阶段由读侧 idle 超时管
        // （sse.mjs idleMs——effectiveBodyIdleMs 传入，无新数据才断）。signal 只保留用户取消链，不再叠加绝对墙钟。
        signal,
        // 2026-08-31 会诊 #4：代理路径响应头超时对齐直连语义（原 15s 与直连 600s 割裂，
        // DeepSeek 排队 TTFB>15s 即误报）— 仅 _ 前缀内部字段，proxyFetch 消费
        _headerTimeoutMs: effectiveFetchTimeoutMs(provider),
        _bodyIdleMs: effectiveBodyIdleMs(provider),
      }
      // #878 D-PX8：请求调用点收口——恒走 `proxyFetch`（无 proxyUri 即直连分支，内部 abort 通道单点建设；
      // 原 call-site 分叉删除）。
      response = await proxyFetch(url, opts, provider.proxyUri)
    } catch (error) {
      // 中断面：信号是权威（同 `isUserInterrupt` 的档头）——非 `AbortError` 形态的中止不得被当成
      // 可重试网络错误推进重试链。§6.12 站点 #2：fetch 拒否面补标来源。
      if (error.name === "AbortError" || isUserInterrupt(signal)) throw annotateAbort(error, signal, "provider", "request")
      lastError = error
      continue
    }

    if (response.ok) return response

    const text = await response.text().catch(() => "")
    let message = `LLM API error ${response.status}: ${text}`
    // #853 D-PR32：413 可操作化——长会话图片累积的高频形态，从裸 HTTP 码变为可执行指引。
    if (response.status === 413) {
      message += " — request body too large (HTTP 413): run /compact to compress the conversation history, or remove historical images."
    }
    // 401 双平台提示 + 诊断回显（2026-08-31 会诊 #15）：
    // Kimi 双平台 key 不互通的提示保留；通用加 baseURL host + key 前 6 位掩码，
    // 帮用户快速分辨"配错平台还是配错账号"。
    if (response.status === 401 || response.status === 403) {
      const key = String(provider.apiKey ?? "").trim()
      const base = String(provider.baseURL ?? "").toLowerCase()
      const kimiCodeKey = /^sk-kimi-/i.test(key)
      const kimiCodeUrl = base.includes("api.kimi.com")
      if (kimiCodeKey || kimiCodeUrl) {
        message += " — tip: Kimi has two separate platforms with NON-interchangeable API keys: Moonshot (api.moonshot.cn/v1, sk-...) and Kimi For Coding (api.kimi.com/coding/v1, sk-kimi-...). Your key or baseURL looks mismatched — check which platform issued it."
      }
      const host = (() => { try { return new URL(provider.baseURL).host } catch { return provider.baseURL ?? "(unknown)" } })()
      const masked = key.length > 8 ? key.slice(0, 6) + "…" + key.slice(-4) : (key ? key.slice(0, 4) + "…" : "(empty)")
      message += ` [auth diag: baseURL=${host} key=${masked} status=${response.status}]`
    }
    lastStatus = response.status
    if (isNonRetryableError(response.status, text)) throw markContextOverflow(new Error(message), response.status, text)
    if (response.status === 429) {
      const waitMs = parseRetryAfter(response.headers.get("retry-after"), rateLimitHits)
      rateLimitHits++
      lastError = new Error(message)
      lastWas429 = true
      if (attempt < MAX_RETRIES) {
        onWait?.({ phase: "retry", seconds: Math.ceil(waitMs / 1000) })
        await sleepInterruptible(waitMs, signal)
      }
      continue
    }
    if (RETRYABLE_STATUS.has(response.status)) {
      lastError = new Error(message)
      continue
    }
    throw new Error(message)
  }
  // All retries exhausted — build a descriptive error
  const verb = lastWas429 ? "Rate limit not resolved"
    : lastStatus >= 500 ? "Server error persisted"
    : lastStatus > 0 ? "Request failed"
    : "Network error"
  // 会诊 #8：undici "fetch failed" 真因（ENOTFOUND/TLS/DNS/代理）藏在 error.cause —
  // 拼进去，全链路同一文案不再掩盖根因
  const causeText = lastError?.cause
    ? ` (${lastError.cause.code ?? lastError.cause.message ?? String(lastError.cause)})`
    : ""
  throw new Error(`${verb} after ${totalAttempts} attempts${lastStatus ? ` (${lastStatus})` : ""}: ${lastError?.message ?? "unknown"}${causeText}`)
}
