/**
 * generate-title.mjs — LLM-generated session titles
 * Called after the first user message to auto-title the session.
 *
 * §2.5 #163 并入：按 `provider.format` 三格式分派（VSC 侧能力归位）——openai 兼容（缺省/
 * 未知）/ anthropic / google；各格式的 thinking 禁用形态与响应提取各自适配（IK9UZ8：
 * thinking 模型会把输出预算烧在 reasoning 上、content 为空——标题静默失败）。
 * 定制头（`provider.headers`）与代理路径（`proxyUri`）为 CLI 侧口径，三格式共用。
 */

import { proxyFetch } from "./proxy.mjs"
import { withUserAgent } from "./client-identity.mjs"
import { resolveProviderSecrets } from "./env-ref.mjs"
// D7（2026-09-21 块标题行对齐批——标题链单源）：首条真实 user 消息谓词收核单源
// （`isRealUserMsg`——纯函数零依赖，无环）。
import { isRealUserMsg } from "./history-window.mjs"
// #632（缺面族批补 · @ 文件引用对齐 · 2026-09-29）：标题源剥离单源——注入形不得进标题请求（核件
// `file-refs.mjs`；CLI 无注入 ⇒ 零动作；VSC 同位转口 = `panel-session-write.mjs` 的 `generateTitle`）。
import { stripAtRefs } from "./file-refs.mjs"
// #363③（off 形族单源——MODEL-SPECS.md §16.2 / §16.4）：禁思考形与「是否可禁」一律引核
// （`thinkOffShape` / `thinkOffPath`——本档零副本）；spec 查表同单源（`specForModel`）。
import { specForModel } from "./model-specs.mjs"
import { thinkOffShape, thinkOffPath } from "./think-off.mjs"
// §2.4 矛盾格：预算带 `contradiction` 时一条请求也不发（同一句「矛盾未解前该渠道一律不发请求」的第五个落点）。
// 取模型窗口出口 `requestBudget`：与策略出口同一次派生、不需 `workMode` ⇒ CLI ∥ 桌面 ∥ VSC 三端共用一处。
import { requestBudget } from "./window-policy.mjs"
// 拍平投影（回退支读机读线时用）：机读线按轮嵌套。
import { flattenHistory } from "./context-push.mjs"

// Test seam (_-prefix, mirrors run.mjs seams): lets the proxy-branch regression
// test swap the proxy fetch. The branch it exercises used to carry a dynamic
// import("../proxy.mjs") that silently resolved to the REPO ROOT from src/ —
// the thrown ERR_MODULE_NOT_FOUND vanished into the catch, and proxy users
// lost session titles with zero test coverage (2026-08-30 review).
export const _deps = { proxyFetchImpl: proxyFetch }

const MAX_TITLE_TOKENS = 100

/** Generate a session title from the first user message using an LLM. Returns title string or null. */
export async function generateTitle(userContent, provider) {
  // Extract text even from multimodal content (array of parts)
  const userText = Array.isArray(userContent)
    ? userContent.find((p) => p.type === "text")?.text || ""
    : userContent
  if (typeof userText !== "string" || userText.length < 10) return null
  if (!provider?.apiKey || !provider?.baseURL || !provider?.model) return null
  // 配置矛盾上一条请求都不发（`CONTEXT-COMPACTION.md` §2.4）：标题回退由调用方取首条真实用户消息，
  // 本格因此只是「少一个网络往返」，不新增失败路径（下游本来就 `catch` ⇒ `null`）。
  if (requestBudget(provider).contradiction) return null

  // #363③：禁思考形（三格式支共用）——off 取形与可宣称性引核单源：`thinkOffPath` 假
  // （thinkAlwaysOn 族）或 `thinkOffShape` 为 `null`（effort 族——`null` 形是核载荷门的
  // 约定，本档无门）⇒ 不发禁形（假标记：被服务端拒 / 静默失效）。
  const spec = specForModel(provider.model)
  const offShape = thinkOffPath(spec) ? thinkOffShape(spec) : null

  try {
    // #57（provider-config-family 批）：凭据值位 `${env:VAR}` 消费侧解析（CONFIG.md §6.3）——解析抛错
    // 落本函数既有非致命兜底（下方 catch ⇒ 标题回落 null——不破坏回合，与「无 key 不生成标题」同形）。
    provider = resolveProviderSecrets(provider)
    const system = "Generate a concise title (max 40 chars, no quotes) for this conversation. Reply ONLY with the title."
    const text = userText.slice(0, 200)
    let url, body, extract
    if (provider.format === "anthropic") {
      url = `${provider.baseURL.replace(/\/+$/, "")}/messages`
      body = JSON.stringify({
        model: provider.model,
        system,
        messages: [{ role: "user", content: text }],
        max_tokens: MAX_TITLE_TOKENS,
        stream: false,
        ...(offShape !== null ? { thinking: offShape } : {}), // IK9UZ8：不让 reasoning 吃掉输出预算
      })
      extract = (data) => data.content?.map((b) => b.text || "").join("")
    } else if (provider.format === "google") {
      url = `${provider.baseURL.replace(/\/+$/, "")}/models/${encodeURIComponent(provider.model)}:generateContent?key=${encodeURIComponent(provider.apiKey)}`
      body = JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: {
          maxOutputTokens: MAX_TITLE_TOKENS,
          // google 格式自身的关思考形（wire 原生——非族别取形副本）；无有效 off 路径 ⇒ 零发
          ...(offShape !== null ? { thinkingConfig: { thinkingLevel: "none" } } : {}),
        }, // IK9UZ8
      })
      extract = (data) => data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("")
    } else {
      const bodyObj = {
        model: provider.model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
        // Disable thinking so reasoning_content doesn't consume the whole output budget and
        // leave content empty (IK9UZ8). Providers that don't accept the field ignore it
        // (OpenAI-compatible convention). A 40-char title wants ~60–80 tokens, so 100 is
        // ~2.5x headroom (design decision — docs/core/design/SESSION.md §6.7).
        // #363③：形自核单源（`thinkOffShape`——type 族 = `{type:"disabled"}`；无有效 off 路径
        // 族不发——见上方 offShape 取形）。
        ...(offShape !== null ? { thinking: offShape } : {}),
        max_tokens: MAX_TITLE_TOKENS,
        stream: false,
      }
      const chatPath = provider.chatPath ?? "/chat/completions"
      url = `${provider.baseURL.replace(/\/+$/, "")}${chatPath}`
      body = JSON.stringify(bodyObj)
      extract = (data) => data.choices?.[0]?.message?.content
    }
    // 定制头 + 产品标识头（UA 不可被渠道覆盖——PROVIDER.md §6.17）——定制头在前、内置头在后：内置头胜出；三格式各自内置头。
    const headers = { ...withUserAgent(provider.headers), "Content-Type": "application/json" }
    if (provider.format === "anthropic") {
      headers["x-api-key"] = provider.apiKey
      headers["anthropic-version"] = "2023-06-01"
    } else if (provider.format !== "google") {
      headers.Authorization = `Bearer ${provider.apiKey}` // google 走 URL key
    }
    const opts = {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(10000),
    }
    const res = provider.proxyUri
      ? await _deps.proxyFetchImpl(url, opts, provider.proxyUri)
      : await fetch(url, opts)
    if (!res.ok) return null
    const data = await res.json()
    const title = extract(data)?.trim().slice(0, 40)
    return title || null
  } catch {
    return null
  }
}

/** Derive + assign the session title from the first user message (once per session).
 *  Extracted from agent-turn.mjs's finally block (2026-08-30): the lookup + call +
 *  assign belongs beside generateTitle, not in the turn driver. Non-fatal on
 *  failure — title generation must never break the turn. Returns the title (or null). */
export async function ensureSessionTitle(agent) {
  if (agent.title) return agent.title
  try {
    // TUI-OOM-ROOTCAUSE 批（SESSION.md §6.14）：绑定态首条 user 消息在记录存储（段 1）——
    // 内存窗口可能已滑过它（store.firstUserMessage 首扫一次并缓存）；未绑定回退内存查找
    // （谓词单源 = `isRealUserMsg`——与 VSC 端壳同判据）。
    let firstUser = agent._recordStore?.firstUserMessage?.() ?? null
    // 人读线在 ⇒ 原样；回退那一支传拍平视图（机读线按轮嵌套）。
    if (!firstUser) firstUser = (Array.isArray(agent._fullHistory) ? agent._fullHistory : flattenHistory(agent.history)).find(isRealUserMsg)
    if (firstUser) {
      // #632：读源处剥离（注入形不得入标题请求——与恢复面同读一函数，零第二实现）
      const title = await generateTitle(stripAtRefs(firstUser.content), agent.provider)
      if (title) agent.title = title
    }
  } catch {
    // Title generation failure is non-fatal
  }
  return agent.title ?? null
}