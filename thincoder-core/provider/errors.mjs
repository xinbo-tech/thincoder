/**
 * provider/errors.mjs — 错误分类与流规则编译族（2026-09-05 module-split：core.mjs
 * 557 > 500 硬限——parseRetryAfter/isNonRetryableError/betaBaseURL/compileStreamRules
 * verbatim 迁入，语义零变；core.mjs import 回（chat 调用点零改）。
 * 注：retry.mjs（anthropic/google/responses 通道）自 2026-09-08 起导入本文件的
 * parseRetryAfter/isNonRetryableError（ENG-SESSION-PROVIDER-CLEANUP D2.2/D2.4 去重——
 * 单实现；早先的"循环依赖回避"复制已随依赖方向实测消解）。
 */

import { RETRYABLE_STATUS, RATE_LIMIT_BACKOFF_MS } from "./rate.mjs"
// 非对话面六项的分段读法（`CONTEXT-COMPACTION.md` §2.5）——越线的 typed error 与 `context compact` 的回执
// 共用它一处；`token-window.mjs` 不回头 import 本档，零 import 环。
import { overheadSegments } from "../token-window.mjs"

/** Parse Retry-After: 秒数 or HTTP-date；上限 300s（会诊 #11）— 异常头不得让 CLI 睡数小时。
 *  header 缺失/非法时退回指数退避表（rateLimitHits 计数取档）。 */
export function parseRetryAfter(header, rateLimitHits = 0) {
  const fallback = RATE_LIMIT_BACKOFF_MS[Math.min(rateLimitHits, RATE_LIMIT_BACKOFF_MS.length - 1)]
  if (header == null) return fallback
  let waitMs = 0
  const numeric = Number(header.trim())
  if (Number.isFinite(numeric) && numeric >= 0) waitMs = numeric * 1000
  else {
    const date = Date.parse(header.trim())
    if (Number.isFinite(date)) waitMs = Math.max(0, date - Date.now())
  }
  if (waitMs <= 0) return fallback
  return Math.min(waitMs, 300_000)
}

/**
 * Detect errors that should NOT be retried — quota, billing, auth, invalid params.
 * Different providers use wildly different error formats. Check body text for known patterns.
 */
export function isNonRetryableError(status, text) {
  // Auth errors: never retry
  if (status === 401 || status === 403) return true
  // 400-level non-429: usually invalid params
  if (status >= 400 && status < 500 && status !== 429 && !RETRYABLE_STATUS.has(status)) return true
  // For 429, check if it's actually a billing/quota error (not rate limit)
  if (status === 429) {
    const lower = text.toLowerCase()
    // Chinese providers often return 429 for billing issues
    if (lower.includes("余额不足") || lower.includes("余额") || lower.includes("充值")) return true
    if (lower.includes("insufficient") && (lower.includes("balance") || lower.includes("quota") || lower.includes("credit"))) return true
    if (lower.includes("quota") && (lower.includes("exceeded") || lower.includes("insufficient"))) return true
    // Standard OpenAI billing error (error.type === "insufficient_quota" or similar)
    try {
      const j = JSON.parse(text)
      const errType = j?.error?.type || ""
      if (typeof errType === "string" && (errType.includes("quota") || errType.includes("billing") || errType.includes("insufficient") || errType.includes("balance"))) return true
      const errCode = j?.error?.code || ""
      if (typeof errCode === "string" && (errCode === "1113" || errCode === "1114")) return true // GLM billing codes
    } catch {}
  }
  return false
}

/** 图像语义拒绝词表（PROVIDER.md §6.26——词表可扩 = 一处改）。 */
export const IMAGE_REJECTION_RE = /image|图片|图像|视觉|vision|multimodal/i

/** 错误文本具图像语义否（§6.26 T1 判据件——纯函数；未知文本 ⇒ false）。 */
export function looksLikeImageRejection(text) {
  return IMAGE_REJECTION_RE.test(String(text ?? ""))
}

export function betaBaseURL(baseURL) {
  // DeepSeek prefix continuation uses /beta endpoint; only handle /v1 suffix, append /beta when /v1 is missing
  if (/\/v1$/.test(baseURL)) return baseURL.replace(/\/v1$/, "/beta")
  return baseURL.endsWith("/") ? baseURL + "beta" : baseURL + "/beta"
}

/**
 * Compile stream rules from config format (string patterns) to executable RegExp objects.
 * Rules format: { pattern: "regex source", message: "reminder text", action: "abort"|"warn" }
 */
export function compileStreamRules(rules) {
  if (!rules?.length) return null
  return rules.map((r) => {
    try {
      return { ...r, _regex: new RegExp(r.pattern, r.flags ?? "") }
    } catch {
      // Invalid regex — skip silently so one bad rule doesn't break the whole pipeline
      return null
    }
  }).filter(Boolean)
}

/**
 * Provider-level pre-flight error (MODEL-400-FIX F-1 — 请求体组装前断言): carries the
 * provider identity so a fail-fast throw is readable ("which provider + what to fix")
 * instead of a wire-time serde 400 or a bare message without context.
 */
export class ProviderError extends Error {
  constructor(provider, message) {
    super(`provider "${provider?.name ?? provider?.model ?? "unknown"}": ${message}`)
    this.name = "ProviderError"
  }
}

/**
 * F-1 (MODEL-400-FIX) 根因兜底——请求体组装前断言：渠道裸克隆（`{...渠道}`——渠道条目不携
 * 模型，克隆链未重派生 `.model` 时）provider.model 为 undefined/null——
 * JSON.stringify 会丢 undefined 键 → 无 model 请求 → serde 400。
 * fail-fast 报可读错误（带 provider 名 + 修复线索），不发病体。core.mjs chatImpl openai body 组装
 * 前调用（单行——core.mjs 500 行硬限）。
 * 2026-10-09 清除批（R3）：指引收正——模型身份唯二 = 顶层 `defaultModel` 复合串 ∥ 会话槽选定
 * （渠道单值模型退场，不再作指引）。
 */
export function assertProviderModel(provider) {
  if (!provider.model) {
    throw new ProviderError(provider, "model is undefined — provider cloned without model re-derivation (set the default model (provider:model) or the session slot model)")
  }
}

/**
 * #907-D8：Responses 流内错误码 → 分类（最小集五码）。宿主 = 本文件（分类族单源——与
 * parseRetryAfter / isNonRetryableError 同族）；消费面 = responses.mjs 流内错误出口
 * （response.failed onFailed ∥ type:"error" 帧处置）。HTTP 级分类（isNonRetryableError）
 * 零改——本函数只服务流内错误面。未列码 → null（不发明分类，服务端消息原样透传）。
 * retryable 是信息位：本批不接自动重试（无流内重试消费面），仅供上层展示/上报。
 */
export function classifyResponsesErrorCode(code) {
  switch (code) {
    case "context_length_exceeded":
      return { kind: "context_overflow", retryable: false, hint: "上下文超限——/compact 压缩历史后重试" }
    case "insufficient_quota":
      return { kind: "quota", retryable: false, hint: "配额/计费不足——检查 provider 余额或套餐额度" }
    case "invalid_prompt":
      return { kind: "invalid_request", retryable: false, hint: null }
    case "server_is_overloaded":
    case "server_error":
      return { kind: "server", retryable: true, hint: null }
    default:
      return null
  }
}

/** 越窗报文特征（§6.17 HTTP 400 分类——三个渠道的逐字形态；词表就这一处）。 */
const CONTEXT_OVERFLOW_PHRASES = ["maximum context length", "context_length_exceeded", "prompt is too long"]

/** 越窗 typed 错误（§6.17）：三实数逐字带出（prompt / max_tokens / 窗口，另附 limit）；kind / retryable
 *  复用同族既有词表（`classifyResponsesErrorCode("context_length_exceeded")`），零新词。
 *  `basis` = 被判那个数的口径（`"measured"` ∥ `"estimated"`，§2.5）：A 之后这个数可能来自整量实测、
 *  也可能来自发送面估算，两个口径的数不同量——不标口径，读者拿它跟状态行比对时分不出比的是哪一个。
 *  词表与 stats 面同两条（§2.5「按 `basis` 取两种，不做第三种」）；缺省按估算（两条来路都显式传）。 */
export function contextOverflowError(provider, prompt, budget, remedy, basis) {
  const cls = classifyResponsesErrorCode("context_length_exceeded")
  const word = basis === "measured" ? "measured" : "estimated"
  const err = new Error(
    `context overflow: ${word} prompt ~${prompt} tokens · max_tokens ${budget.maxTokens ?? "not sent"}` +
    ` · window ${budget.window} (limit ${budget.limit}) — ${remedy} [model ${provider?.model ?? "unknown"}]`,
  )
  err.kind = cls.kind
  err.retryable = cls.retryable
  return err
}

/**
 * 非对话面（六项，§2.5 的 `fixed`）单独越线的 typed 错误（`CONTEXT-COMPACTION.md` §5.2）：history 归零、
 * 压缩摘要按预留额计，压后 `total` 仍等于 `fixedFloor` ⇒ 压缩无解。
 * `kind` 仍取 `context_overflow`（同一种条件一个 kind——CLI ∥ VSC ∥ Desktop 三处渲染面不必多认一类），
 * `reason` 把处置分开：这一格不可通过压缩解决。
 * 报文按 §2.5 的六项分段各给一个量（`systemPrompt` ∥ `tools` ∥ `_retained` ∥ `_inject` ∥ `_sessionHead` ∥ `_pendingInject`）
 * 并点名最大的那一段，再给 `fixedFloor`、`limit`、`window` 三数；出路三条写清。
 * `usage` = `contextUsage(...)` 的返回面——六项与 `fixedFloor` 都从它取，本函数不自己累加。
 */
export function overheadOverflowError(provider, budget, usage) {
  const cls = classifyResponsesErrorCode("context_length_exceeded")
  const segments = overheadSegments(usage)
  const listed = segments.map(([name, tokens]) => `${name} ${tokens}`).join(" · ")
  const [largest, largestTokens] = segments.reduce((a, b) => (b[1] > a[1] ? b : a))
  const err = new Error(
    `context overflow: the non-conversation face alone ~${usage.fixedFloor} tokens exceeds the limit` +
    ` ${budget?.limit} (window ${budget?.window}) — compaction cannot help: that face stays after the history is summarized.` +
    ` Segments ~: ${listed} — largest is ${largest} (${largestTokens}).` +
    ` Lower max_tokens, switch to a larger-window model, or trim ${largest}.` +
    ` [model ${provider?.model ?? "unknown"}]`,
  )
  err.kind = cls.kind
  err.retryable = cls.retryable
  err.reason = "overhead_exceeds_limit"
  return err
}

/** 发送面净判（`CONTEXT-COMPACTION.md` §2.5 的第二道，四个装配面同形一次调用）：判据 = **整量测度的实测值**
 *  `measuredPrompt`（= `contextUsage(agent, …).total`，压缩判定与状态行读的**同一个数**）；调用方拿不到
 *  整量读数时（非会话链路：标题、蒸馏、顾问、独立基准）退回发送面估算 `estPrompt`
 *  （= `estimateRequestTokens(X) − (body.max_tokens ?? 0)`，四面同一定义——不减会把输出预算白扣一份）。
 *  为什么必须以实测为主：只判未校准估算时，校准比 < 1 的长会话（估算比实测高）会被**假越窗**拦在本地——
 *  服务端一次都没收到，而会话本身装得下。
 *  内部阶段豁免：`compress` / `distill` / 续写本身就是越线后用来把上下文降下来的那次调用，
 *  判它 = 判掉止血动作本身（标签已存在，零新增机制）。
 *  `budget` = **调用方已算好的预算对象**——守卫读**有效窗口**那一支 `policyBudget`（§2.2：压缩阈值、
 *  stats、发送前守卫读它）；本档不自己重算一次预算（§2.2「stats、守卫和压缩使用同一预算对象」）：
 *  重算一处就会与调用方那处按不同窗口算，报文里的 limit 与它拿来判的 limit 成了两个数。
 *  缺参即拒，不给默认值：漏传时 `estPrompt > undefined` 恒为假 ⇒ 守卫静默放行（比不守更贵）。 */
export function assertPromptFits(provider, estPrompt, logCtx, budget, measuredPrompt) {
  const stage = logCtx?.stage
  if (stage === "compress" || stage === "distill" || logCtx?.isContinuation === true) return
  if (!budget || typeof budget.limit !== "number") {
    throw new Error(`assertPromptFits: budget is required (the budget object shared by this call's body and guard) — got ${JSON.stringify(budget)}; a missing budget would silently disable the pre-send guard`)
  }
  // 判据优先级：整量实测 > 发送面估算。两个数都是「输入侧」口径（应答的输出预留不在其中），
  // 与 `budget.limit`（= 有效窗口 − 输出预留）同面 ⇒ 可直接比。
  // 口径只在这里判**一次**：`judged` 与报文的 `basis` 都从同一个布尔取——旧写法用 `judged === measuredPrompt`
  // 反推来源，可达情形下结论虽对，但那是值相等碰对的，不是分支决定的。
  const hasMeasured = Number.isFinite(measuredPrompt) && measuredPrompt > 0
  // 两个数都不可用 ⇒ 抛，与 `budget` 那条同形。本档文档自己写着「漏传时守卫静默放行（**比不守更贵**）」——
  // 那条纪律适用于 `budget`，就同样适用于被判的那个数：`NaN > limit` 恒为假，守卫会一声不响地全放行。
  if (!hasMeasured && !Number.isFinite(estPrompt)) {
    throw new Error(`assertPromptFits: no usable prompt measurement (measuredPrompt=${measuredPrompt}, estPrompt=${estPrompt}) — a non-finite judge silently passes every request (worse than not guarding)`)
  }
  const judged = hasMeasured ? measuredPrompt : estPrompt
  if (!(judged > budget.limit)) return
  throw contextOverflowError(
    provider, judged, budget,
    "the request was not sent; reduce the conversation (/compact or prune) before retrying",
    hasMeasured ? "measured" : "estimated",
  )
}

/** HTTP 400 越窗报文 ⇒ typed 错误（§6.17）；未命中 ⇒ 原样返回入参错误（不发明分类）。 */
export function markContextOverflow(error, status, text) {
  if (status !== 400) return error
  const lower = String(text ?? "").toLowerCase()
  if (!CONTEXT_OVERFLOW_PHRASES.some((p) => lower.includes(p))) return error
  const cls = classifyResponsesErrorCode("context_length_exceeded")
  error.kind = cls.kind
  error.retryable = cls.retryable
  if (cls.hint) error.message += `（${cls.hint}）`
  return error
}
