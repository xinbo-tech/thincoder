/**
 * list-models.mjs — provider 模型清单拉取（GET /models，按 provider.format 分派——PROVIDER.md §16 M1）。
 *
 * 2026-09-10 自 core.mjs 迁出（原实现仅 OpenAI 形状）+ 扩 anthropic / google 两分支：
 * - openai（缺省/未知 format——与 chat 分派缺省一致）：`GET {baseURL}/models` + Bearer；解析 `data[].id`
 * - anthropic：`GET {baseURL}/models?limit=1000` + `x-api-key` / `anthropic-version`；`has_more` 时以
 *   `last_id` 作 `after_id` 翻页跟随（≤10 页——防死循环）
 * - google：`GET {baseURL}/models?key=…&pageSize=1000`；剥 `models/` 前缀；`nextPageToken` 翻页跟随（≤10 页）
 *
 * URL 组合 = `{baseURL}` + 相对路径，与 chat 各 transport 同构——baseURL 自带版本段
 * （claude 预设 `…/v1` → `…/v1/models`；gemini 预设 `…/v1beta` → `…/v1beta/models`）。
 * 超时制度沿用原实现（整体 15s + header 15s + body idle 15s；翻页时逐页各自计时；调用方可传
 * `signal` 短路）。HTTP 非 2xx / 网络失败 / **载荷形状读不出**一律**抛出**（需求 §2：明确报错，不返回伪空清单）。
 * 解析保持防御性（数组内字段缺失即跳过该项；形状读不出是另一回事，判在 `requireRows`）。候选不过滤非对话模型（embedding 等——§16.6 #14）。
 */
import { proxyFetch } from "../proxy.mjs"
import { withUserAgent } from "../client-identity.mjs"
import { resolveProviderSecrets } from "../env-ref.mjs"
import { positiveInt, recordListedContext } from "../model-context.mjs"

const LIST_TIMEOUT_MS = 15_000
/** 翻页上限（cursor loop 防死循环——任一分页失败即整体抛出，不部分返回）。
 *  打到上限而 `has_more` / `nextPageToken` 仍真时，**归 ``return out`` 返回已收集**（截断，不报错）——两件事分开判。 */
const MAX_PAGES = 10
const ANTHROPIC_VERSION = "2023-06-01"

/** 单页 GET + JSON 解析（非 2xx → throw；非 JSON 响应 → throw——§2.5 #115 并入 VSC 明确报错）。
 *  载荷读取失败（断流 ∥ idle 超时 ∥ 网络）⇒ 原错误直抛（#1068——不吞根因；`non-JSON` 文案只给真非 JSON）。
 *  **载荷形状**（`data[]` / `models[]` 是否数组）判在调用方 `requireRows`，不在本函数：这里是「拿到了什么字节」。 */
async function fetchJson(provider, url, headers, signal) {
  const opts = {
    headers,
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(LIST_TIMEOUT_MS)]) : AbortSignal.timeout(LIST_TIMEOUT_MS),
    _headerTimeoutMs: LIST_TIMEOUT_MS,
    _bodyIdleMs: LIST_TIMEOUT_MS,
  }
  const response = await (provider.proxyUri ? proxyFetch(url, opts, provider.proxyUri) : fetch(url, opts))
  if (!response.ok) {
    const text = await response.text().catch(() => "")
    const e = new Error(`GET /models failed ${response.status}: ${text.slice(0, 200)}`)
    e.status = response.status // 展示面可判「不可用」
    throw e
  }
  const rawText = await response.text()
  try {
    return JSON.parse(rawText)
  } catch {
    // 网关/代理返回 HTML 等非 JSON——拉不到清单（明确报错，不静默空清单）
    throw new Error("GET /models failed: non-JSON response")
  }
}

/** 载荷形状门（需求 §2 逐字：「list-models 网络/HTTP/解析失败明确报错，不返回伪空清单」）：
 *  形状读得出来（数组）才收集；读不出 ⇒ **明确抛出**，绝不降级成零模型清单。
 *  「渠道如实报零个模型」（数组、空）是合法事实，与「载荷读不出」是两件事，不得同判。
 *  抛出的错误走既有失败面：`channelUnavailableMessage` 出「该渠道不提供模型列表」，`classifyProbeFailure` 落 `malformed`。 */
function requireRows(rows, shape) {
  if (!Array.isArray(rows)) throw new Error(`unexpected payload shape (${shape})`)
  return rows
}

/** 防御性收集（射程 = 数组内部）：字段缺失/非字符串项跳过。**形状**不在这里判，那是 `requireRows` 的门。 */
function collect(rows, pick) {
  const out = []
  for (const row of rows) {
    const v = pick(row)
    if (typeof v === "string" && v) out.push(v)
  }
  return out
}

/** 列表窗口三字段名（取用序 = `context_window` > `context_length` > `max_model_len`）。
 *  只从 openai 形态（`data[]`）取：anthropic / google 两分支不取（零实测——需求 §4.8 边界）。 */
const LISTED_CONTEXT_FIELDS = ["context_window", "context_length", "max_model_len"]

/** 三字段按序取第一个合法值（不是「取首字段」）：字段缺失 ∥ 值非法 ⇒ 跳下一个；
 *  都不可得 ⇒ `null`（L3 缺席——R26 与字段缺席逐字同判）。 */
function listedWindowOf(row) {
  for (const field of LISTED_CONTEXT_FIELDS) {
    const value = positiveInt(row?.[field])
    if (value !== null) return value
  }
  return null
}

/** 列表输出上限字段名（取用序 = `max_output_tokens` > `max_completion_tokens`）。
 *  与窗口三字段分表：两者是不同的量——窗口 = prompt + output 的总预算，输出上限 = 单次回答的天花板；
 *  端报一个不代偿另一个。sglang / vLLM 报 `max_output_tokens`；`max_completion_tokens` 是 OpenAI 的请求
 *  参数名（`root_max_completion_tokens` 是 vLLM 的**配置上限**，语义更脏），故取序在后。 */
const LISTED_OUTPUT_FIELDS = ["max_output_tokens", "max_completion_tokens"]

/** 输出上限按序取第一个合法值；皆不可得 ⇒ `null`（该模型未报输出上限，落回静态表档）。 */
function listedOutputOf(row) {
  for (const field of LISTED_OUTPUT_FIELDS) {
    const value = positiveInt(row?.[field])
    if (value !== null) return value
  }
  return null
}

async function listOpenai(provider, signal) {
  const url = `${provider.baseURL}/models`
  const data = await fetchJson(provider, url, { ...withUserAgent(provider.headers), Authorization: `Bearer ${provider.apiKey ?? ""}` }, signal)
  // 形状门（需求 §2 逐字）：`data[]` 读得出来才建表；读不出 ⇒ 明确抛出
  //（不返回伪空清单，也不静默清空上次成功值）。
  const rows = requireRows(data?.data, "data[]")
  // L3 写面的收集段（PROVIDER.md §6.15）：解析 `data[]` 时顺带收 `id → 窗口`——三字段按序取
  // 第一个**合法**值（R25 ∥ R26），非法相当于该字段缺席；三字段都不可得 = 该模型列表未报（不进表）。
  const ids = []
  const windows = new Map()
  const outputs = new Map()
  for (const m of rows) {
    const id = m?.id
    if (typeof id !== "string" || !id) continue
    ids.push(id)
    const tokens = listedWindowOf(m)
    if (tokens !== null) windows.set(id, tokens)
    const outputTokens = listedOutputOf(m)
    if (outputTokens !== null) outputs.set(id, outputTokens)
  }
  return { ids, windows, outputs }
}

async function listAnthropic(provider, signal) {
  const headers = { ...withUserAgent(provider.headers), "x-api-key": provider.apiKey ?? "", "anthropic-version": ANTHROPIC_VERSION }
  const base = `${provider.baseURL}/models?limit=1000`
  const out = []
  let afterId = null
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = afterId ? `${base}&after_id=${encodeURIComponent(afterId)}` : base
    const data = await fetchJson(provider, url, headers, signal)
    // 形状门（每页各判）：`data[]` 读不出 ⇒ 明确抛出，不把「读不到」拼成翻页结束。
    out.push(...collect(requireRows(data?.data, "data[]"), (m) => m?.id))
    if (!data?.has_more) return out
    afterId = typeof data?.last_id === "string" && data.last_id ? data.last_id : null
    if (!afterId) return out // has_more 但无游标——无法继续，避免死循环
  }
  return out
}

async function listGoogle(provider, signal) {
  const headers = { ...withUserAgent(provider.headers) }
  const base = `${provider.baseURL}/models?key=${encodeURIComponent(provider.apiKey ?? "")}&pageSize=1000`
  const out = []
  let pageToken = null
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = pageToken ? `${base}&pageToken=${encodeURIComponent(pageToken)}` : base
    const data = await fetchJson(provider, url, headers, signal)
    // 形状门（每页各判）：`models[]` 读不出 ⇒ 明确抛出。
    out.push(...collect(requireRows(data?.models, "models[]"), (m) => (typeof m?.name === "string" ? m.name.replace(/^models\//, "") : null)))
    if (typeof data?.nextPageToken !== "string" || !data.nextPageToken) return out
    pageToken = data.nextPageToken
  }
  return out
}

/** List available model IDs from the provider's /models endpoint (format 分派——M1)。
 *  返回形态仍是 `string[]`（六个消费面只吃 id——零改）；`openai` 分支在返回前把
 *  `id → 自报窗口` 写进核缓存（L3 写面——零新增请求）。
 *  形状读不出（载荷不是数组）⇒ **明确抛出**（需求 §2 逐字），不返回伪空清单。 */
export async function listModels(provider, { signal } = {}) {
  // #57（provider-config-family 批）：清单拉取入口凭据值位解析（CONFIG.md §6.3）——三 format 分支共享。
  provider = resolveProviderSecrets(provider)
  const base = String(provider?.baseURL ?? "").replace(/\/+$/, "")
  if (!base) throw new Error("GET /models failed: baseURL is missing") // §2.5 #115 并入（VSC 明确报错）
  const format = provider?.format
  const collected = format === "anthropic" ? { ids: await listAnthropic(provider, signal) }
    : format === "google" ? { ids: await listGoogle(provider, signal) }
      : await listOpenai(provider, signal)
  // L3 写面：成功拉取后才写（失败照旧抛出、不清空上次成功值——上次自报比静态表更接近事实）。
  if (collected.windows || collected.outputs) recordListedContext(base, collected.windows, collected.outputs)
  // §2.5 #115 并入（VSC 排序）：返回前本端排序——UI 确定性。
  return collected.ids.filter((id) => typeof id === "string" && id).sort()
}

/** 渠道准入失败消息（§2.5 #115 / VSC M8 并入——逐字长句 = 消息本体；状态标签由 UI 层组合）。
 *  {状态} = HTTP 状态或网络错误摘要。 */
export function channelUnavailableMessage(error) {
  const status = Number.isInteger(error?.status) ? String(error.status) : String(error?.message || error)
  return `该渠道不提供模型列表（GET /models ${status}）——无法选择模型，请改用其他渠道`
}

// ─── 渠道准入展示态 + 探针（§2.5 #115 / VSC M9 并入）─────────────────────────
// 记录 = 「最近一次探测的展示结果」，不是阻断缓存：任何配置动作/面板候选拉取都会重探，
// 失败也绝不阻止重探（失败不缓存语义）。
// F-W19（`PROVIDER.md` §6.16 M8/M9 补）：落账形态 = 成功 `{ ok: true, ts }` /
// 失败 `{ ok: false, reason, failure, ts }`——`failure` ∈ { timeout, malformed, hostBusy }。
const _admission = new Map() // name → { ok: true, ts } | { ok: false, reason, failure, ts }

/** 探针失败分类（核侧两档——`PROVIDER.md` §6.16 M8/M9 补）：
 *  `timeout` = 超时族（`AbortSignal.timeout` 的 TimeoutError / 代理读侧 abort `trigger"timeout"` /
 *  消息含 timeout / AbortError）；其余（HTTP 非 2xx / 载荷畸形 / 连接类）一律 `malformed`。
 *  `hostBusy` 不由核判（核零宿主事件循环观测）——端侧采样器以证据覆盖（`SETTINGS.md` §2.12）。 */
export function classifyProbeFailure(error) {
  if (error?.name === "TimeoutError" || error?.name === "AbortError") return "timeout"
  if (error?.abortInfo?.trigger === "timeout") return "timeout"
  return /timeout/i.test(String(error?.message ?? "")) ? "timeout" : "malformed"
}

/** 记录一次渠道准入探测结果（统一盖落账时间 `ts`——调用方显式给定则尊重：测试缝注入）。 */
export function recordAdmission(name, result) {
  if (!name) return
  const rec = { ...(result ?? {}) }
  if (!Number.isFinite(rec.ts)) rec.ts = Date.now()
  _admission.set(name, rec)
}

/** 读取渠道准入展示态（未探过 → null）。 */
export function admissionOf(name) {
  return _admission.get(name) ?? null
}

// 测试缝（先例 rate.mjs `_rateHooks`）：探针实现可注入——缺省 = 真探。
let _probeImpl = null
export function _setProbeImplForTest(fn) { _probeImpl = fn }
export function _resetAdmissionForTest() { _admission.clear(); _probeImpl = null }

/** 配置阶段准入探针：对目标渠道探一次 GET /models 并记录结果。
 *  探通 → 渠道可用（探得候选可直接用）；探不通 → 记录失败 + 返回失败消息。
 *  **绝不抛出**（不阻断任何配置写）；失败不缓存——下次配置动作重探。 */
export async function probeChannelModels(name, provider) {
  if (_probeImpl) return _probeImpl(name, provider)
  try {
    const models = await listModels(provider)
    recordAdmission(name, { ok: true })
    return { ok: true, models }
  } catch (e) {
    const error = channelUnavailableMessage(e)
    recordAdmission(name, { ok: false, reason: error, failure: classifyProbeFailure(e) })
    return { ok: false, error }
  }
}
