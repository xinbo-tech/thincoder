/**
 * lib/client.mjs — 调模型（复用核 provider 路径，KD-1）+ 工具环 + per-call 计时（设计 §2.9）。
 *
 * provider 条目构造面（2026-12-03 裁定后）：调用方**克隆用户 config 条目 + 覆写 `.model`**（请求体模型名取
 * 条目）——核不再从条目读任何模型参数。输出预算与模型参数都是**每调用参数**：本档把 bench 自己的键
 * `_benchReserveTokens` / `_benchModelParams` 抬成 `chat()` 的 `opts.reserveTokens` / `opts.modelParams`
 * （provider 上不得有任何模型侧的核读字段——用户裁定：「不应该有任何 provider 级别的模型参数！」）。
 *
 * 计时口径（§1.3-3）：TTFT = 首个**非空** delta（onToken / onReasoning 先到者）− 调用发起——核的流读面
 * 只在非空 delta 时回调（`handleEvent`）。工具回合的 assistant 消息按 `assistantEchoMessage`
 * 构造（reasoning 回显策略随核规格）。失败调用亦落 `totalMs` = 发起 → 失败墙钟（成功 = 传输面实测；
 * `ttftMs` / `tokens` 照实缺记 `null`）——失败执行也是执行（KD-30）。失败路径的记录式与成功路径**同源单点**
 * （`toCallRecord` 单形状函数）；`throttled` 失败观测通道 = `markFailureObservation`（§2.9-4 / KD-47② / KD-48）。
 *
 * 传输面参数化：`liveTransport` = 核 chat（真实运行）；`fixtureTransport` = dry-run / 测试的固定响应表
 * （`bench/run.mjs` 内联夹具经此消费——不触网）。
 */

import { assistantEchoMessage, specForModel, isThinkingRequest } from "../../thincoder-core/config.mjs"
import { chat } from "../../thincoder-core/provider/index.mjs"
import { usageTokens } from "./metrics.mjs"
import { executeToolCall } from "./tools.mjs"

/** 单回合工具环上限（防模型无限调用；超限即按已得数据判分）。 */
export const MAX_TOOL_ROUNDS = 5

/** 失败路径观测挂载（§2.9-4 / KD-48）：true ∧ 对象 ∧ 可扩展才挂 `throttled: true`（原始值 / 冻结对象原样返回、错误本体零改）。 */
export function markFailureObservation(err, throttled) {
  if (throttled === true && err !== null && typeof err === "object" && Object.isExtensible(err)) err.throttled = true
  return err
}

/** bench 自己的键 → `chat()` 每调用参数的抬升（**单源**；导出以便检查能断言这道抬升真发生，
 *  而不是靠读注释）：`_benchReserveTokens` → `opts.reserveTokens` · `_benchModelParams` → `opts.modelParams`。
 *  核从不读这两个键——provider 上不得有任何模型侧的核读字段（用户 2026-12-03 裁定）。 */
export function benchCallParams(provider) {
  return {
    ...(Number.isFinite(provider?._benchReserveTokens) ? { reserveTokens: provider._benchReserveTokens } : {}),
    ...(provider?._benchModelParams ? { modelParams: provider._benchModelParams } : {}),
  }
}

/** 真实传输：核 provider 路径（请求构造 / 重试 / 续写 / 限流门全随核）。 */
export const liveTransport = {
  async call({ provider, messages, tools, parallelToolCalls, signal }) {
    let firstDeltaAt = null
    let throttled = false
    const t0 = Date.now()
    const opts = {
      messages,
      // 输出预算与模型参数都走**每调用参数**——抬升单源在 `benchCallParams`（bench 自己的键 → opts）。
      ...benchCallParams(provider),
      ...(tools?.length ? { tools } : {}),
      onToken: () => { if (firstDeltaAt == null) firstDeltaAt = Date.now() },
      onReasoning: () => { if (firstDeltaAt == null) firstDeltaAt = Date.now() },
      onWait: (w) => { if (w?.phase && w.phase !== "warn") throttled = true }, // 记 = 非 “warn” 相位（gate / quota / retry / overloaded）——谓词口径；“warn” 相位不等待 ⇒ 不记（§2.9-4）
      signal,
      ...(parallelToolCalls ? { parallelToolCalls: true } : {}),
    }
    let response
    try {
      response = await chat(provider, opts)
    } catch (e) {
      throw markFailureObservation(e, throttled) // 失败路径观测出洞（§2.9-4 / KD-48）
    }
    const totalMs = Date.now() - t0
    return { response, ttftMs: firstDeltaAt == null ? null : firstDeltaAt - t0, totalMs, throttled }
  },
}

/** 夹具传输：按脚本顺序回放固定响应（dry-run 用；零网络、指标取自夹具 ⇒ 完全确定）。 */
export function fixtureTransport(script) {
  let i = 0
  return {
    async call() {
      const entry = script[i++]
      if (!entry) throw new Error("dry-run 夹具响应耗尽（脚本长度 < 实际调用数）")
      return {
        response: {
          content: entry.text ?? "",
          reasoning: entry.reasoning ?? "",
          toolCalls: entry.toolCalls ?? [],
          usage: entry.tokens
            ? {
              prompt_tokens: entry.tokens.prompt,
              completion_tokens: entry.tokens.completion,
              prompt_cache_hit_tokens: entry.tokens.cached,
            }
            : null,
          finishReason: entry.finishReason ?? "stop",
        },
        ttftMs: typeof entry.ttftMs === "number" ? entry.ttftMs : null,
        totalMs: typeof entry.totalMs === "number" ? entry.totalMs : null,
        throttled: entry.throttled === true,
      }
    },
  }
}

/** 判官 / 复核夹具传输（§5.13 测试策略①：不触网）：按位次（`slot` = A / B / C / review）回放固定裁决脚本。
 *  脚本条目 = `{ text, tokens?, finishReason?, totalMs?, fail?: "throw" }`；逐位独立游标（同一位可多次调用）。
 *  dry-run 夹具与 `bench/check/judge.check.mjs` 桩传输共用本函数。 */
export function fixtureSlotTransport(scripts) {
  const cursors = {}
  return {
    async call({ slot }) {
      const list = scripts?.[slot] ?? []
      const i = cursors[slot] ?? 0
      cursors[slot] = i + 1
      const entry = list[i]
      if (!entry) throw new Error(`判官夹具脚本耗尽（位 ${slot}，第 ${i + 1} 次调用）`)
      if (entry.fail === "throw") throw Object.assign(new Error(entry.message ?? "夹具：调用失败"), { name: entry.name ?? "Error" })
      return {
        response: {
          content: entry.text ?? "",
          reasoning: "",
          toolCalls: [],
          usage: entry.tokens
            ? { prompt_tokens: entry.tokens.prompt, completion_tokens: entry.tokens.completion, prompt_cache_hit_tokens: entry.tokens.cached }
            : null,
          finishReason: entry.finishReason ?? "stop",
        },
        ttftMs: null,
        totalMs: typeof entry.totalMs === "number" ? entry.totalMs : 500,
        throttled: false,
      }
    },
  }
}

/** 单 call → 账目记录（§2.2 calls[]；token 只认 usage，缺即 null——映射单源 = metrics.usageTokens；成功 / 失败两路径**同过本函数** · KD-47②）。 */
function toCallRecord(round, call = {}) {
  const tokens = usageTokens(call.response?.usage)
  return {
    round,
    ttftMs: typeof call.ttftMs === "number" ? call.ttftMs : null,
    totalMs: typeof call.totalMs === "number" ? call.totalMs : null,
    tokens,
    toolNames: (call.response?.toolCalls ?? []).map((t) => t?.name).filter(Boolean),
    finishReason: call.response?.finishReason ?? null,
    throttled: call.throttled === true,
  }
}

/**
 * 跑一个用例（或一条人工 lane 记录）：逐用户轮 → 工具环 → per-call 计时。
 * `timeoutMs` = **单次调用**墙钟上限（§2.1）——每次 transport.call 各自取一份预算，不跨调用累计。
 * 返回 { error, turns, calls }：`error` 非 null = 基建/接口错误（该 run 判 error，§2.2-3）。
 */
export async function runCase({ caseObj, providerEntry, transport, signal, timeoutMs = null, maxRounds = MAX_TOOL_ROUNDS }) {
  const spec = specForModel(providerEntry?.model ?? "")
  const built = typeof caseObj.build === "function"
    ? caseObj.build()
    : { messages: [{ role: "user", content: caseObj.prompt }] }
  const messages = [...(built.messages ?? [])]
  const followUps = built.followUps ?? []
  const tools = caseObj.callOpts?.tools ?? null
  const parallelToolCalls = caseObj.callOpts?.parallelToolCalls === true
  const turns = []
  const calls = []
  let error = null

  for (let ti = 0; ti <= followUps.length; ti++) {
    const turn = { text: "", reasoning: "", toolCalls: [], steps: [], calls: [] }
    for (let round = 1; round <= maxRounds; round++) {
      const callSignal = timeoutMs == null
        ? signal
        : AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(timeoutMs)])
      const callT0 = Date.now() // call 尝试点（墙钟起点）——失败路径据其记「发起 → 失败」耗时（§1.3-3 / KD-30）
      let call
      try {
        call = await transport.call({ provider: providerEntry, messages, tools, parallelToolCalls, signal: callSignal })
      } catch (e) {
        const rec = toCallRecord(round, { totalMs: Date.now() - callT0, throttled: e?.throttled === true })
        calls.push(rec)
        turn.calls.push(rec)
        turn.steps.push({ text: "", reasoning: "", toolCalls: [], call: rec })
        error = `${e?.name ?? "Error"}: ${e?.message ?? String(e)}`
        break
      }
      const rec = toCallRecord(round, call)
      calls.push(rec)
      turn.calls.push(rec)
      const resp = call.response
      turn.text = String(resp?.content ?? "")
      turn.reasoning = String(resp?.reasoning ?? "")
      turn.toolCalls = resp?.toolCalls ?? []
      turn.steps.push({ text: turn.text, reasoning: turn.reasoning, toolCalls: turn.toolCalls, call: rec })
      if (turn.toolCalls.length === 0) break
      // 构造点的回声缺陷按本函数既有契约收场（`error` 非 null = 基建/接口错误，该 run 判 error）：
      // 抛在 try 之外的调用会逃出 `runCase`，把一次可读的失败变成整个 run 的异常。
      try {
        // 首参 = **模型语义参数面**（档位住 bench 自己的键 `_benchModelParams`——2026-12-03 批，台账 #133）；
        // 缺位口径与上一行 `specForModel(providerEntry?.model ?? "")` 一致：没有它 ⇒ `null`（没有 off 证据，不判成非思考）。
        messages.push(assistantEchoMessage(resp, spec, isThinkingRequest(providerEntry?._benchModelParams ?? null, spec), providerEntry ?? null))
      } catch (e) {
        error = `${e?.name ?? "Error"}: ${e?.message ?? String(e)}`
        break
      }
      for (const tc of turn.toolCalls) {
        const ex = executeToolCall(tc)
        messages.push({ role: "tool", tool_call_id: tc.id, name: tc.name, content: ex.result })
      }
    }
    turns.push(turn)
    if (error) break
    if (ti < followUps.length) messages.push({ role: "user", content: followUps[ti] })
  }
  return { error, turns, calls }
}

/** 判分视角的用例结果视图（`grade(result, ctx)` 的 result 参数）。
 *  `turns[i]` = 第 i 个用户轮；`turns[i].steps[j]` = 该轮第 j 次模型调用（工具环一步，含其 toolCalls）。 */
export function caseResultView(turns) {
  const last = turns[turns.length - 1] ?? { text: "", reasoning: "", toolCalls: [] }
  return {
    text: last.text ?? "",
    reasoning: last.reasoning ?? "",
    toolCalls: last.toolCalls ?? [],
    turns,
    allToolCalls: turns.flatMap((t) => (t.steps ?? []).flatMap((s) => s.toolCalls ?? [])),
  }
}
