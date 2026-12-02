/**
 * provider/google.mjs — Google Gemini API transport
 * Endpoint: POST https://generativelanguage.googleapis.com/v1beta/models/{model}:streamGenerateContent
 * Docs: https://ai.google.dev/gemini-api/docs
 */

import { proxyFetch } from "../proxy.mjs"
import { withUserAgent } from "../client-identity.mjs"
import { requestWithRetry } from "./retry.mjs"
import { effectiveFetchTimeoutMs, effectiveBodyIdleMs } from "./core.mjs"
import { abortError, timeoutError, isUserInterrupt, markInterrupted } from "../abort-provenance.mjs"
import { terminateBody } from "../stream-destroy.mjs"
import { requestBudget, policyBudget } from "../config.mjs"
import { providerSpec } from "../model-specs.mjs"
import { googleThinkingOff } from "../think-off.mjs"
import { DEFAULT_BODY_IDLE_MS } from "../config-defaults.mjs"
import { assertPromptFits } from "./errors.mjs"
// 推理回声的可空表示与累加（设计 = `docs/core/design/AGENT-LOOP.md` §5.4）——四条 transport 同一口径。
import { appendReasoning } from "./reasoning-echo.mjs"
import { logEvent } from "../log.mjs"

/** OpenAI 语义 tool_choice → Gemini FunctionCallingConfig（2026-08-31 能力层）。 */
function mapFunctionCallingConfig(choice) {
  if (choice === "auto") return { mode: "AUTO" }
  if (choice === "required") return { mode: "ANY" }
  if (choice === "none") return { mode: "NONE" }
  if (choice && typeof choice === "object" && choice.function?.name) return { mode: "ANY", allowedFunctionNames: [choice.function.name] }
  throw new Error(`Invalid tool_choice for Gemini format: ${JSON.stringify(choice).slice(0, 120)}`)
}


/**
 * Gemini v1beta `Schema` 已实测可接受的字段集（白名单；未列出的键一律不发——它们在那份 proto 里没有位置）。
 * 2026-12-01 对 gemini-4-neon 逐项实测（同一 key）：
 * 纯文本请求 200，工具声明里带下列任一被剥离的键即 400 INVALID_ARGUMENT「Unknown name … Cannot find field」
 * （实测被拒：$schema ∥ $id ∥ $comment ∥ $ref ∥ additionalProperties ∥ propertyNames ∥ patternProperties ∥
 *  definitions ∥ $defs ∥ dependencies ∥ const ∥ examples ∥ readOnly ∥ writeOnly ∥ deprecated ∥
 *  exclusiveMinimum ∥ exclusiveMaximum ∥ multipleOf ∥ contains ∥ prefixItems ∥ unevaluatedProperties ∥
 *  if ∥ then ∥ else ∥ uniqueItems）。工具声明来自本机工具与外部 MCP 服务器，形态不受本仓控制，
 *  所以投影发生在发送面而不是各工具定义处。
 */
const GEMINI_SCHEMA_KEYS = new Set([
  "type", "format", "title", "description", "nullable", "default", "enum", "example",
  "pattern", "minimum", "maximum", "minLength", "maxLength", "propertyOrdering",
  "properties", "required", "items", "minItems", "maxItems", "anyOf", "oneOf", "allOf", "not",
])
/** `Schema.type` 的合法枚举（实测：数组形与 `"string|null"` 简写均 400——proto 字段非 repeating）。 */
const GEMINI_SCHEMA_TYPES = new Set(["object", "array", "string", "number", "integer", "boolean", "null"])
/** 递归上限：`$ref` 环 ∥ 病态深 schema 的兜底（越过即降级空 schema，请求照发）。 */
const MAX_SCHEMA_DEPTH = 24
/** 节点预算（一次投影整体计数）：`$ref` 组成的**无环** DAG 在一个深度上限内也能展开成指数级节点——
 *  深度墙拦不住它，而展开跑在请求装配路径上。耗尽即降级空 schema（形态降级、请求照发）。 */
const MAX_SCHEMA_NODES = 2000
/** 标量键的值型（实测：`format: 5` ∥ `description: 5` ∥ `pattern: {}` → 400 TYPE_STRING）。 */
const SCHEMA_STRING_KEYS = new Set(["format", "title", "description", "pattern"])
/** 整数键的值型（实测：`maxLength: true` → 400 TYPE_INT64）。 */
const SCHEMA_NUMBER_KEYS = new Set(["minimum", "maximum", "minLength", "maxLength", "minItems", "maxItems"])

function isSchemaObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v)
}

/** 放宽形 `type`（数组 ∥ `"a|null"`）→ 单个枚举值 + nullable 标记；归不出唯一值 ⇒ 不落 `type`。 */
function normalizeSchemaType(raw) {
  const names = Array.isArray(raw) ? raw.filter((t) => typeof t === "string") : typeof raw === "string" ? [raw] : []
  const concrete = names.filter((t) => GEMINI_SCHEMA_TYPES.has(t) && t !== "null")
  return { type: concrete.length === 1 ? concrete[0] : undefined, nullable: names.includes("null") }
}

/** 本地 JSON Pointer（`#/definitions/<k>` ∥ `#/$defs/<k>`）；远程 ∥ 外部引用一律不解析。 */
function localSchemaRef(ref, root) {
  if (typeof ref !== "string" || !ref.startsWith("#/")) return null
  let node = root
  for (const raw of ref.slice(2).split("/")) {
    const key = raw.replace(/~1/g, "/").replace(/~0/g, "~")
    if (!isSchemaObject(node)) return null
    node = node[key]
    if (node === undefined) return null
  }
  return isSchemaObject(node) ? node : null
}

/**
 * JSON Schema → Gemini `Schema` 的白名单投影（生产面唯一调用方 = `normalizeTools`；导出是给直取的单测用）。
 * 降级原则：形态不认识就删该键或折成空 schema，不抛错——工具仍可调用，整轮不因声明形态 400。
 * 只作用于这一次请求的 `parameters` 副本：工具定义与历史零改动。
 */
export function sanitizeSchema(node, root = node, depth = 0, refChain = new Set(), budget = { left: MAX_SCHEMA_NODES }) {
  if (depth >= MAX_SCHEMA_DEPTH || budget.left <= 0) return {}
  budget.left--
  // 布尔 schema（`true` / `false`）在 proto 里无对应表达（实测 400）⇒ 折成「任意」= `{}`
  if (!isSchemaObject(node)) return {}
  if (typeof node.$ref === "string") {
    const target = localSchemaRef(node.$ref, root)
    if (!target || refChain.has(node.$ref)) return {}   // 解析不到 ∥ 递归定义 ⇒ 降级
    const resolved = sanitizeSchema(target, root, depth + 1, new Set(refChain).add(node.$ref), budget)
    // `$ref` 的兄弟键（`description` ∥ `default` ∥ `nullable` …）在 2020-12 里有意义，
    // 而 proto 里 `$ref` 本身不能发——兄弟键按同一投影并回，同键以兄弟为准。
    const { $ref: _dropped, ...siblings } = node
    if (Object.keys(siblings).length === 0) return resolved
    const merged = { ...resolved, ...sanitizeSchema(siblings, root, depth + 1, refChain, budget) }
    // 兄弟支自己没有 `properties`，它带到合并步的 `required` 在那边已被跳过——合并后统一裁一次。
    if (merged.properties && Array.isArray(node.required)) {
      const names = node.required.filter((v) => typeof v === "string" && Object.hasOwn(merged.properties, v))
      if (names.length) merged.required = names
      else delete merged.required
    }
    return merged
  }
  const out = {}
  const { type, nullable } = normalizeSchemaType(node.type)
  if (type) out.type = type
  if (nullable || node.nullable === true) out.nullable = true
  for (const key of GEMINI_SCHEMA_KEYS) {
    if (key === "type" || key === "nullable" || key === "required" || !(key in node)) continue
    const value = node[key]
    if (key === "properties") {
      if (!isSchemaObject(value)) continue
      out.properties = {}
      for (const [name, sub] of Object.entries(value)) out.properties[name] = sanitizeSchema(sub, root, depth + 1, refChain, budget)
    } else if (key === "items") {
      out.items = sanitizeSchema(Array.isArray(value) ? value[0] : value, root, depth + 1, refChain, budget)
    } else if (key === "anyOf" || key === "oneOf" || key === "allOf") {
      if (!Array.isArray(value)) continue
      out[key] = value.map((sub) => sanitizeSchema(sub, root, depth + 1, refChain, budget))
    } else if (key === "not") {
      out.not = sanitizeSchema(value, root, depth + 1, refChain, budget)
    } else if (key === "enum") {
      // proto 侧是 `repeated string`（实测：数字枚举 ∥ 混合枚举 → 400 TYPE_STRING）⇒
      // 只发全字符串枚举；含非字符串就整键丢弃（不把数字改写成字符串——那会换掉工具参数的值型）。
      if (Array.isArray(value) && value.every((v) => typeof v === "string")) out.enum = value
    } else if (SCHEMA_STRING_KEYS.has(key)) {
      // 值型也得守（实测：`format: 5` ∥ `description: 5` ∥ `pattern: {}` 均 400）
      if (typeof value === "string") out[key] = value
    } else if (SCHEMA_NUMBER_KEYS.has(key)) {
      // 实测：`maxLength: true` 400（TYPE_INT64）
      if (Number.isFinite(value)) out[key] = value
    } else if (key === "propertyOrdering") {
      if (Array.isArray(value) && value.every((v) => typeof v === "string")) out[key] = value
    } else if (key === "default" || key === "example") {
      out[key] = value   // 任意 JSON（实测对象亦可）
    }
  }
  // `required` 只能点名留在 `properties` 里的键（$ref 解析后属性表可能已被重塑）。放在循环之后：
  // 不依赖白名单字面量的迭代次序——按字母序整理白名单时这一支不能静默失效。
  if (out.properties && Array.isArray(node.required)) {
    const names = node.required.filter((v) => typeof v === "string" && Object.hasOwn(out.properties, v))
    if (names.length) out.required = names
  }
  return out
}

/** Convert OpenAI-format tools to Gemini format（`parameters` 过发送面投影——见 `sanitizeSchema`） */
export function normalizeTools(tools) {
  if (!tools?.length) return null
  return [{
    functionDeclarations: tools.map((t) => ({
      name: t.function.name,
      description: t.function.description || "",
      parameters: sanitizeSchema(t.function.parameters || { type: "object", properties: {} }),
    })),
  }]
}

/**
 * Convert OpenAI-format messages to Gemini contents array.
 * Gemini: [{ role: "user"|"model", parts: [{ text } | { functionCall } | { functionResponse }] }]
 * system → systemInstruction (top-level in request body)
 *
 * 思考签名（`PROVIDER.md` §6.24）：Gemini 3 起**当前回合内每一步的首个 `functionCall`**必须带
 * `thoughtSignature`，缺则 400 `Function call … is missing a thought_signature`。签名只存在于
 * Gemini 产出的轮里：换 provider 续跑、会话被截断压缩、或历史由别的模型写成时，手里没有真签名。
 * 这种缺口用官方哨兵 `skip_thought_signature_validator` 补上（文档原文：there is no other way to
 * skip validation——它不伪造推理，只是让请求合法）；同一 message 内的后续并行调用保持不带字段
 * （官方示例同形：并行调用只有首个 part 带签名）。
 */
export const SKIP_THOUGHT_SIGNATURE = "skip_thought_signature_validator"

export function convertMessages(messages) {
  const contents = []
  // tool 结果名解析表：assistant 声明过的 `tool_call.id → 工具名`。旧会话与异 provider 历史的
  // `tool` 消息常缺 `name`，id 也不是 `<name>_<N>` 约定形——声明面才是权威。
  const declaredNames = new Map()
  for (const m of messages) {
    if (m.role !== "assistant") continue
    for (const call of m.tool_calls ?? []) {
      const id = call?.id ?? call?.tool_call_id
      const name = call?.function?.name ?? call?.name
      if (typeof id === "string" && id && typeof name === "string" && name) declaredNames.set(id, name)
    }
  }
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
      let firstCall = true
      for (const call of m.tool_calls ?? []) {
        let args = {}
        const rawArguments = call.function?.arguments ?? call.arguments
        try { args = JSON.parse(rawArguments || "{}") } catch { /* 与公共工具参数读取一致：畸形参数按空对象投影 */ }
        const part = { functionCall: { name: call.function?.name ?? call.name, args } }
        const thoughtSignature = call.extra_content?.google?.thought_signature
        if (typeof thoughtSignature === "string" && thoughtSignature) part.thoughtSignature = thoughtSignature
        else if (firstCall) part.thoughtSignature = SKIP_THOUGHT_SIGNATURE // 本步首个调用缺签名 ⇒ 官方哨兵；后续并行调用保持不带
        firstCall = false
        parts.push(part)
      }
    }
    if (m.role === "tool") {
      const callId = String(m.tool_call_id ?? "")
      const name = m.name || declaredNames.get(callId) || (/_[0-9]+$/.test(callId) ? callId.replace(/_[0-9]+$/, "") : "")
      if (!name) {
        // 名字三面（消息 `name` ∥ 声明面 id 表 ∥ `<name>_<N>` 约定）都取不到 = 该结果在 Gemini 协议里
        // 无法表达（`functionResponse.name` 是必填字段）。丢掉一条结果 vs 整轮 400 失败：选前者并留痕——
        // 现场读数（2026-12-01 gemini-4-neon）是后者把整个会话卡死在重试提示上。
        logEvent("google:unmatched-tool-result", { toolCallId: callId })
        continue
      }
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

/**
 * 内置工具声明：`providers[].grounding === true` 的 Google 渠道每轮带上 `google_search`。
 * 官方实测（2026-12-01，gemini-4-neon）：它与 `functionDeclarations` 并存时 **必须**同时发
 * `toolConfig.includeServerSideToolInvocations: true`，否则 400「Please enable tool_config.
 * include_server_side_tool_invocations to use Built-in tools with Function calling」。
 * 只在渠道为 Google 格式时生效——其它格式的服务端没有这个工具。
 */
export const GOOGLE_SEARCH_TOOL = { google_search: {} }

/** 请求的 `tools` 数组：工具声明 + （接地开启时）内置搜索工具。全空 ⇒ null（字段不落）。
 *  单源给 `chat` 与单测用——`chat` 里不再另拼一遍列表。 */
export function buildToolList(tools, grounding) {
  const list = [...(tools ?? [])]
  if (grounding === true) list.push(GOOGLE_SEARCH_TOOL)
  return list.length ? list : null
}

/** 请求的 `toolConfig`：`tool_choice` 与接地的两个必然项合成一个对象。
 *  - 只给 `toolChoice` ⇒ 仅 `functionCallingConfig`（原行为零变）；
 *  - 只开接地 ⇒ 仅 `includeServerSideToolInvocations`（实测：与 functionDeclarations 同发时不带它即 400）；
 *  - 两样都无 ⇒ null（字段不落）。 */
export function buildToolConfig(toolChoice, grounding) {
  const withChoice = toolChoice !== undefined
  const withGrounding = grounding === true
  if (!withChoice && !withGrounding) return null
  return {
    ...(withChoice ? { functionCallingConfig: mapFunctionCallingConfig(toolChoice) } : {}),
    ...(withGrounding ? { includeServerSideToolInvocations: true } : {}),
  }
}

/** Build and send a Gemini chat request. Returns the same shape as core.mjs chat.
 *  2026-08-31 会诊 #6：接入 rateGate/recordRate（原实现完全绕过 TPM/RPM 闸门）。 */
export async function chat(provider, { messages, tools, onToken, onReasoning, onWait, signal, toolChoice, logCtx, measuredPrompt, reserveTokens, modelParams, settings }) {
  const systemMessages = messages.filter((m) => m.role === "system")
  const contents = convertMessages(messages)
  // §2.2 发送面：只读 maxTokens（输出合同）——请求体与发送前净判共用这一个对象，不各算一套。
  const budget = requestBudget(provider, undefined, reserveTokens, settings)

  // off 形只在调用方**显式要求关思考**时发（`thinking.type === "disabled"`）；形态与「该族到底有没有
  // 有效 off 路径」一律引核单源（`googleThinkingOff` / `specForModel` 系——本档零副本，`MODEL-SPECS.md` §4）。
  const offCfg = modelParams?.thinking?.type === "disabled" ? googleThinkingOff(providerSpec(provider, settings)) : null

  const body = {
    contents,
    generationConfig: {
      ...(modelParams?.temperature != null ? { temperature: modelParams?.temperature } : {}),
      // §2.2 发送面同源：maxTokens = reserve（**恒有值**——输出预留三档都发它；用户侧已无渠道级覆盖可设）
      ...(budget.maxTokens !== undefined ? { maxOutputTokens: budget.maxTokens } : {}),
      // off 形：只有规格**未**声明 `thinkAlwaysOn === true` 的族才发，且发上游合法形 `thinkingBudget: 0`。
      // 2026-12-01 真实上游实测：`thinkingLevel:"none"` ⇒ 400 INVALID_ARGUMENT（枚举无 none，全部受测模型同判）；
      // `"minimal"` ⇒ 400 该模型不支持；`low`/`high` 合法；`thinkingBudget:0` ⇒ 200 但**不关闭**（仍花 thought token，
      // 开 includeThoughts 还回思考正文）⇒ 服务端强制族零发：关闭是 no-op，与 `thinkOffPath` 不给 UI 假 off 同源。
      ...(offCfg ? { thinkingConfig: offCfg } : {}),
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
  // 接地（`providers[].grounding`）与工具声明同发时需要 `includeServerSideToolInvocations`
  // （见 GOOGLE_SEARCH_TOOL 注释里的实测报错）；两段合成全走导出的纯函数。
  const grounding = provider.grounding === true
  const toolList = buildToolList(tools, grounding)
  if (toolList) body.tools = toolList
  // 2026-08-31：tool_choice 能力层 → Gemini toolConfig.functionCallingConfig
  const toolConfig = buildToolConfig(toolChoice, grounding)
  if (toolConfig) body.toolConfig = toolConfig

  // Gemini uses API key as query parameter
  const url = `${provider.baseURL}/models/${provider.model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(provider.apiKey)}`

  if (signal?.aborted) throw abortError(signal, "provider", "transport-google")

  // 会诊 #6：TPM/RPM 闸门 + 记账
  const { rateGate, recordRate, estimateRequestTokens } = await import("./rate.mjs")
  // §6.17 发送面净判：估准面补 `tools`（原只投影 messages）；body 用 `maxOutputTokens`、无 `max_tokens` 键 ⇒ 减项恒 0
  const estimated = estimateRequestTokens({ messages, tools })
  const estPrompt = estimated - (body.max_tokens ?? 0)
  // 预算面 = 体那一处已算好的同一个对象（§2.2）；判据优先取整量实测（§2.5）——不另算第二份。
  assertPromptFits(provider, estPrompt, logCtx, budget, measuredPrompt)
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

  // 返回面保留 transport 标记（`partial` ∥ `networkError` ∥ `interrupted`）：原实现用字面量重建，
  // 把这些标记静默吞掉——idle ∥ 网络断流且已有内容的轮会被当成完整响应（2026-12-01 评审 #3）。
  const out = { ...result, finishReason: result.finishReason ?? null, estimated: estPrompt }
  const usage = result.usage
  if (usage) {
    // §6.31.7 F-DA5：usage 归一为核统一三字段（与另三条 transport 同形）。
    out.usage = {
      prompt_tokens: usage.prompt_tokens ?? 0,
      completion_tokens: usage.completion_tokens ?? 0,
      total_tokens: usage.total_tokens ?? 0,
    }
  }
  return out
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
  const result = { content: "", reasoning: null, toolCalls: [], usage: null, finishReason: null, grounding: null }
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
    // 接地来源（`providers[].grounding`）：`groundingMetadata` 按流分块到达，按 URL 去重累积。
    // 三段各有用处：`webSearchQueries` = 模型实际发出去的查询（计费按条数），`groundingChunks[].web` =
    // 来源（uri + title），`groundingSupports` = 哪段话由哪几条来源支持（segment 位置在本轮 text 里）。
    if (candidate.groundingMetadata) {
      const gm = candidate.groundingMetadata
      result.grounding ??= { queries: [], sources: [], supports: [] }
      for (const q of gm.webSearchQueries ?? []) {
        if (typeof q === "string" && q && !result.grounding.queries.includes(q)) result.grounding.queries.push(q)
      }
      for (const chunk of gm.groundingChunks ?? []) {
        const web = chunk?.web
        if (!web?.uri) continue
        if (result.grounding.sources.some((s) => s.uri === web.uri)) continue
        result.grounding.sources.push({ uri: web.uri, title: typeof web.title === "string" ? web.title : "" })
      }
      for (const sup of gm.groundingSupports ?? []) {
        const seg = sup?.segment
        if (typeof seg?.text !== "string") continue
        result.grounding.supports.push({ text: seg.text, startIndex: seg.startIndex ?? null, endIndex: seg.endIndex ?? null, chunkIndices: sup.groundingChunkIndices ?? [] })
      }
    }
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
    if (isUserInterrupt(signal)) return markInterrupted(result, signal)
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
