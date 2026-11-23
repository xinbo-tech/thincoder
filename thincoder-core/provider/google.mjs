/**
 * provider/google.mjs — Google Gemini API transport
 * Endpoint: POST https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent
 * Docs: https://ai.google.dev/gemini-api/docs
 */

import { proxyFetch } from "../proxy.mjs"
import { withUserAgent } from "../client-identity.mjs"
import { requestWithRetry } from "./retry.mjs"
import { effectiveFetchTimeoutMs, effectiveBodyIdleMs } from "./core.mjs"
import { abortError, timeoutError } from "../abort-provenance.mjs"
import { terminateBody } from "../stream-destroy.mjs"
import { requestBudget } from "../config.mjs"
import { DEFAULT_BODY_IDLE_MS } from "../config-defaults.mjs"
import { assertPromptFits } from "./errors.mjs"
// 推理回声的可空表示与累加（设计 = `docs/core/design/AGENT-LOOP.md` §5.4）——四条 transport 同一口径。
import { appendReasoning } from "./reasoning-echo.mjs"

/** OpenAI 语义 tool_choice → Gemini FunctionCallingConfig（2026-08-31 能力层）。 */
function mapFunctionCallingConfig(choice) {
  if (choice === "auto") return { mode: "AUTO" }
  if (choice === "required") return { mode: "ANY" }
  if (choice === "none") return { mode: "NONE" }
  if (choice && typeof choice === "object" && choice.function?.name) return { mode: "ANY", allowedFunctionNames: [choice.function.name] }
  throw new Error(`Invalid tool_choice for Gemini format: ${JSON.stringify(choice).slice(0, 120)}`)
}


/** Convert OpenAI-format tools to Gemini format */
export function normalizeTools(tools) {
  if (!tools?.length) return null
  return [{
    functionDeclarations: tools.map((t) => ({
      name: t.function.name,
      description: t.function.description || "",
      parameters: t.function.parameters || { type: "object", properties: {} },
    })),
  }]
}

/**
 * Convert OpenAI-format messages to Gemini contents array.
 * Gemini: [{ role: "user"|"model", parts: [{ text } | { functionCall } | { functionResponse }] }]
 * system → systemInstruction (top-level in request body)
 */
export function convertMessages(messages) {
  const contents = []
  for (const m of messages) {
    // system messages are hoisted to systemInstruction by the caller — check the
    // ORIGINAL role (the remapped role below can never be "system")
    if (m.role === "system") continue
    const role = m.role === "assistant" ? "model" : "user"

    const parts = []
    if (typeof m.content === "string" && m.role !== "tool") {
      parts.push({ text: m.content })
    } else if (Array.isArray(m.content)) {
      for (const part of m.content) {
        if (part.type === "text") parts.push({ text: part.text })
        else if (part.type === "image_url") {
          const url = part.image_url?.url || ""
          const mimeMatch = url.match(/^data:([^;]+);base64,(.+)$/)
          if (mimeMatch) {
            parts.push({ inlineData: { mimeType: mimeMatch[1], data: mimeMatch[2] } })
          }
        }
      }
    }
    if (m.role === "assistant") {
      for (const call of m.tool_calls ?? []) {
        let args = {}
        const rawArguments = call.function?.arguments ?? call.arguments
        try { args = JSON.parse(rawArguments || "{}") } catch { /* 与公共工具参数读取一致：畸形参数按空对象投影 */ }
        const part = { functionCall: { name: call.function?.name ?? call.name, args } }
        const thoughtSignature = call.extra_content?.google?.thought_signature
        if (typeof thoughtSignature === "string" && thoughtSignature) part.thoughtSignature = thoughtSignature
        parts.push(part)
      }
    }
    if (m.role === "tool") {
      const callId = String(m.tool_call_id ?? "")
      const name = m.name || (/_\d+$/.test(callId) ? callId.replace(/_\d+$/, "") : "")
      if (!name) throw new Error("Google tool result is missing its function name")
      parts.push({ functionResponse: { name, response: { result: String(m.content ?? "") } } })
    }
    if (parts.length === 0) continue

    // Gemini doesn't allow consecutive same-role messages; merge
    const last = contents[contents.length - 1]
    if (last?.role === role) {
      last.parts.push(...parts)
    } else {
      contents.push({ role, parts })
    }
  }
  return contents
}

/** Build and send a Gemini chat request. Returns the same shape as core.mjs chat.
 *  2026-08-31 会诊 #6：接入 rateGate/recordRate（原实现完全绕过 TPM/RPM 闸门）。 */
export async function chat(provider, { messages, tools, onToken, onReasoning, onWait, signal, toolChoice, logCtx }) {
  const systemMessages = messages.filter((m) => m.role === "system")
  const contents = convertMessages(messages)
  // §2.2 发送面：只读 maxTokens（输出合同）——请求体与发送前净判共用这一个对象，不各算一套。
  const budget = requestBudget(provider)

  const body = {
    contents,
    generationConfig: {
      ...(provider.temperature != null ? { temperature: provider.temperature } : {}),
      // §6.17 发送面同源：显式才发（requestBudget().maxTokens——无显式 ⇒ undefined ⇒ 字段不落）
      ...(budget.maxTokens !== undefined ? { maxOutputTokens: budget.maxTokens } : {}),
      // #1200（MODEL-SPECS.md §18.8）：off 形在场 ⇒ 禁思考形——载荷逐字同标题径先例
      // （`generate-title.mjs` 的 `generateTitle`）；其余值（缺 ∥ on 形 ∥ null）⇒ 零发（误发 none = 反向禁用）。
      ...(provider.thinking?.type === "disabled" ? { thinkingConfig: { thinkingLevel: "none" } } : {}),
    },
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
    ],
  }
  if (systemMessages.length > 0) {
    body.systemInstruction = {
      parts: [{ text: systemMessages.map((m) => m.content).join("\n\n") }],
    }
  }
  if (tools?.length) body.tools = tools
  // 2026-08-31：tool_choice 能力层 → Gemini toolConfig.functionCallingConfig
  if (toolChoice !== undefined) {
    body.toolConfig = { functionCallingConfig: mapFunctionCallingConfig(toolChoice) }
  }

  // Gemini uses API key as query parameter
  const url = `${provider.baseURL}/models/${provider.model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(provider.apiKey)}`

  if (signal?.aborted) throw abortError(signal, "provider", "transport-google")

  // 会诊 #6：TPM/RPM 闸门 + 记账
  const { rateGate, recordRate, estimateRequestTokens } = await import("./rate.mjs")
  // §6.17 发送面净判：估准面补 `tools`（原只投影 messages）；body 用 `maxOutputTokens`、无 `max_tokens` 键 ⇒ 减项恒 0
  const estimated = estimateRequestTokens({ messages, tools })
  const estPrompt = estimated - (body.max_tokens ?? 0)
  assertPromptFits(provider, estPrompt, logCtx, budget)
  await rateGate(provider, estimated, onWait, signal)

  // 2026-08-31：5xx/网络与 OpenAI 格式统一退避重试链（原完全无重试——Gemini 高峰
  // 503 直接抛错崩溃整个 turn）
  const response = await requestWithRetry(
    () => proxyFetch(url, {
      method: "POST",
      headers: { ...withUserAgent(provider.headers), "Content-Type": "application/json" }, // 定制头 + 产品标识头（UA 不可被渠道覆盖——PROVIDER.md §6.17）；内置头在后故同名胜出
      body: JSON.stringify(body),
      // 2026-09-01：同 core.mjs——绝对墙钟废除；响应头阶段 fetchTimeoutMs（600s 默认），body 阶段读侧 idle 管
      signal,
      _headerTimeoutMs: effectiveFetchTimeoutMs(provider),
      _bodyIdleMs: effectiveBodyIdleMs(provider),
    }, provider.proxyUri),
    { signal, onWait, buildMessage: (status, text) => `Gemini API error ${status}: ${text}` },
  )

  const result = await parseGeminiStream(response, { onToken, onReasoning, signal, idleMs: effectiveBodyIdleMs(provider), firstChunkMs: effectiveFetchTimeoutMs(provider) })
  recordRate(provider, estimated, result.usage)

  const usage = result.usage
  if (usage) {
    return {
      content: result.content,
      reasoning: result.reasoning,
      finishReason: result.finishReason ?? null, // §6.31.7 F-DA5（原三 transport 恒 null——字段值收正）
      estimated: estPrompt, // §6.17 自校准采样（den 与净判同口径）
      usage: {
        prompt_tokens: usage.prompt_tokens ?? 0,
        completion_tokens: usage.completion_tokens ?? 0,
        total_tokens: usage.total_tokens ?? 0,
      },
      toolCalls: result.toolCalls,
    }
  }

  return { content: result.content, reasoning: result.reasoning, finishReason: result.finishReason ?? null, estimated: estPrompt, toolCalls: result.toolCalls }
}

/** Gemini `finishReason` ⇒ 核统一 `finishReason`（§6.31.7 F-DA5——归一只喂既有分类；
 *  余者原样透传）。缺席 ⇒ null（缺席支 = agent/run-stages.mjs 同面提醒 + 留痕）。 */
function mapGeminiFinishReason(reason) {
  if (reason === "STOP") return "stop"
  if (reason === "MAX_TOKENS") return "length"
  return reason
}

/**
 * Parse Gemini SSE stream.
 * Format: data: {...}\n\n (each line is a complete JSON object)
 */
export async function parseGeminiStream(response, { onToken, onReasoning, signal, idleMs = DEFAULT_BODY_IDLE_MS, firstChunkMs }) {
  const result = { content: "", reasoning: null, toolCalls: [], usage: null, finishReason: null }
  const decoder = new TextDecoder()
  let buffer = ""

  const processData = (data) => {
    let json
    try { json = JSON.parse(data) } catch { return }
    if (!json) return

    if (json.usageMetadata) {
      result.usage = {
        prompt_tokens: json.usageMetadata.promptTokenCount || 0,
        completion_tokens: json.usageMetadata.candidatesTokenCount || 0,
        total_tokens: json.usageMetadata.totalTokenCount || 0,
      }
    }

    const candidate = json.candidates?.[0]
    if (!candidate) return
    // §6.31.7 F-DA5（#929 · 批 digest-accounting）：`candidate.finishReason` 捕获——缺席 ⇒ 留 null（窄口）
    if (candidate.finishReason) result.finishReason = mapGeminiFinishReason(candidate.finishReason)

    const parts = candidate.content?.parts || []
    for (const part of parts) {
      if (part.thought === true && part.text) {
        result.reasoning = appendReasoning(result.reasoning, part.text)
        onReasoning?.(part.text)
      } else if (part.text) {
        result.content += part.text
        onToken?.(part.text)
      } else if (part.functionCall) {
        let slot = result.toolCalls.find((tc) => tc.name === part.functionCall.name)
        if (!slot) {
          slot = { id: part.functionCall.name + "_" + result.toolCalls.length, name: part.functionCall.name, arguments: JSON.stringify(part.functionCall.args || {}) }
          result.toolCalls.push(slot)
        }
        // Gemini Function Calling 原生签名：字段名 `thoughtSignature`，统一历史中存为 extra_content.google.thought_signature。
        if (typeof part.thoughtSignature === "string" && part.thoughtSignature) {
          slot.extra_content = { google: { thought_signature: part.thoughtSignature } }
        }
      }
    }
  }

  if (!response.body) throw new Error("No stream response body")
  // 2026-09-01 读侧 idle 超时（同 sse.mjs）：body 有数据流动即不超时；连续 `idleMs` 无新 chunk 判死
  // （首 chunk 之前改用首 chunk 窗，见下）
  // 首 chunk 两态臂（TIMEOUT-DIGEST.md §1.2）：首个 body 字节前用 `firstChunkMs`，之后每次重挂用 `idleMs`
  let idleTimer = null
  let idleError = null
  let gotFirstChunk = false
  const armIdle = () => {
    if (idleTimer) clearTimeout(idleTimer)
    // 同 sse.mjs：首挂窗缺省取 `idleMs`，相位文案按态取（未传者仍报既有 `google-sse-idle`）
    const firstArm = !gotFirstChunk
    const ms = firstArm ? (firstChunkMs ?? idleMs) : idleMs
    const firstChunkPhase = firstArm && firstChunkMs != null
    idleTimer = setTimeout(() => {
      // #878：断流单点分流——直连 fetch（web 流）走 `IDLE_ABORT` 内部 abort 通道；
      // proxy 形回落 destroyBody（原契约）。
      idleError = firstChunkPhase
        ? timeoutError(`SSE first-chunk timeout: no data for ${ms / 1000}s`, "provider", "google-sse-first-chunk")
        : timeoutError(`SSE idle timeout: no data for ${ms / 1000}s`, "provider", "google-sse-idle")
      try { terminateBody(response, idleError) } catch { /* already gone */ }
    }, ms)
    idleTimer.unref?.()
  }
  armIdle()
  try {
    for await (const chunk of response.body) {
      gotFirstChunk = true
      armIdle()
      if (signal?.aborted) {
        throw abortError(signal, "provider", "transport-google")
      }
      buffer += decoder.decode(chunk, { stream: true })
      // BOM 剥除（会诊 #12）：首个 chunk 可能带 \uFEFF，否则首个 data 事件静默丢失
      if (buffer.charCodeAt(0) === 0xfeff) buffer = buffer.slice(1)
      const lines = buffer.split("\n")
      buffer = lines.pop()

      for (const line of lines) {
        if (!line.startsWith("data:")) continue
        const data = line.slice(5).trim()
        if (!data || data === "[DONE]") continue
        processData(data)
      }
    }
    buffer += decoder.decode()
    for (const line of buffer.split("\n")) {
      if (!line.startsWith("data:")) continue
      const data = line.slice(5).trim()
      if (!data || data === "[DONE]") continue
      processData(data)
    }
  } catch (e) {
    if (idleTimer) clearTimeout(idleTimer)
    if (e.name === "AbortError" && signal?.reason?.interrupt) {
      result.interrupted = true
      result.interruptMessage = signal.reason.message
      return result
    }
    // #878：看门狗终结两径归一（idleFired）——无内容 ⇒ idle 超时错误；有内容 ⇒ partial
    //（已流出内容保留，不整轮报废）。非 idle 错误照旧走下方 hasPartial 径（原语义零变）。
    if (idleError) {
      if (result.content || result.reasoning || result.toolCalls.length) {
        result.partial = true
        result.networkError = idleError.message ?? String(idleError)
        return result
      }
      throw idleError
    }
    if (hasPartial(e)) {
      result.partial = true
      result.networkError = e.message ?? String(e)
      return result
    }
    throw e
  } finally {
    if (idleTimer) clearTimeout(idleTimer)
  }

  return result
}

/** google.mjs 无 hasChoices 追踪——非 idle 网络错误按文案判 partial（同 sse.mjs 语义的简化版）；
 *  idle 径两分（有内容 ⇒ partial ∥ 无内容 ⇒ 超时错误）归 catch（#878）。 */
function hasPartial(e) {
  return /ECONNRESET|terminated|idle timeout|network/i.test(e?.message ?? "")
}
