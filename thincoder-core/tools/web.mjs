import { DESC, truncate, stripTags, htmlToText, isPrivateHost } from "./shared.mjs";
import { URL } from "node:url";
import { proxyFetch } from "../proxy.mjs";
import { resolveEnvRefs } from "../env-ref.mjs";
import { backendMode, deepseekSearch, deepseekFetch } from "./web-deepseek.mjs";

export const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
const FETCH_TIMEOUT = 15_000
// D-TF3：网络失败错误文本追加 proxy 提示——纯文本提示，不自动路由（2026-08-31 裁定：proxy 显式传不自动应用）
const PROXY_HINT = "network failure — retry with proxy: 'http://host:port' if the target is blocked"
// WEB-BACKEND-DEEPSEEK（TOOLS.md §6.23 ④）：DeepSeek 未出结果 ⇒ 回落腿承接后结果末尾恰一行（按返回态分叉）。
// fetch 腿两态零提示（D-WB6）；`unavailable` ∥ `local` 零提示（零回归）。
const deepseekNote = (status, leg) => status === "empty"
  ? `(deepseek returned no results — results from ${leg})`
  : `(deepseek backend unavailable — results from ${leg})`

// ── Web search (Bing; direct by default, through proxy when configured and web toggle on) ──

function extractBing(html) {
  const results = []
  // RSS format: <item><title>..</title><link>..</link><description>..</description></item>
  for (const m of html.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const block = m[1]
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""
    const href = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? ""
    const snippet = block.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? ""
    if (!href) continue
    results.push({ href, title: stripTags(title), snippet: stripTags(snippet) })
  }
  // Fallback: HTML b_algo blocks (older server-rendered pages)
  if (results.length === 0) {
    const blocks = html.split('<li class="b_algo"').slice(1)
    for (const block of blocks) {
      const link = block.match(/<h2[^>]*><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/)
      if (!link) continue
      const snippet = block.match(/<p[^>]*>([\s\S]*?)<\/p>/)
      results.push({ href: link[1], title: stripTags(link[2]), snippet: snippet ? stripTags(snippet[1]) : "" })
    }
  }
  return results
}

function bingUrl(query, page) {
  let u = `https://www.bing.com/search?q=${encodeURIComponent(query)}&format=rss&setlang=en`
  if (page > 1) u += `&first=${(page - 1) * 10 + 1}`
  return u
}

const ENGINES = [{ name: "bing", label: "Bing", url: bingUrl, extract: extractBing, ua: UA }]
const ENGINE_NAMES = ENGINES.map(e => e.name)

/** Structured search via Tavily (optional — config.websearch.apiKey). Returns
 *  { engine, results } or null to fall back to Bing HTML scraping.
 *  proxyUri: explicit per-call proxy (args.proxy) — never the config.json one. */
async function fetchTavily(query, limit, ctx, proxyUri) {
  // #57（provider-config-family 批）：值位 `${env:VAR}` 消费侧解析（CONFIG.md §6.3）——未设 ∕ 空串 ∕
  // 畸形 ⇒ 抛错（不静默字面透传）；未配置 key 仍走 Bing 回落。
  const apiKey = resolveEnvRefs(ctx?.agent?.config?.websearch?.apiKey)
  if (!apiKey) return null
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT)
  try {
    const response = await proxyFetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({ query, search_depth: "basic", max_results: limit, include_answer: false, include_raw_content: false }),
      signal: ctrl.signal,
    }, proxyUri)
    if (!response.ok) return null
    const data = await response.json()
    const results = (Array.isArray(data.results) ? data.results : []).map((r) => ({
      href: r.url, title: r.title ?? "", snippet: r.content ?? "", _engine: "tavily",
    }))
    return { engine: "tavily", results }
  } catch { return null }
  finally { clearTimeout(timer) }
}

async function fetchEngine(engine, query, page, proxyUri) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT)
  try {
    const response = await proxyFetch(engine.url(query, page), {
      headers: { "User-Agent": engine.ua, "Accept-Language": "en-US,en;q=0.9,zh-CN;q=0.8" },
      signal: ctrl.signal,
    }, proxyUri)
    if (!response.ok) return null
    const html = await response.text()
    const results = engine.extract(html)
    return { engine: engine.name, results }
  } catch { return null }
  finally { clearTimeout(timer) }
}

export const websearchTool = {
  name: "websearch",
  description: DESC("websearch"),
  parameters: {
    type: "object",
    properties: {
      query: { type: "string", description: "Search query" },
      limit: { type: "number", description: "Max results (default 8, max 20)" },
      engine: { type: "string", enum: ENGINE_NAMES, description: "Specific engine — \"bing\" (Bing). Omit to search all engines concurrently." },
      page: { type: "number", description: "Page number for pagination (1-based, default 1). Only used when engine is specified." },
      proxy: { type: "string", description: "`http://host:port` explicit proxy. Use ONLY when passed; no proxy = direct. config.json's proxy is NOT auto-applied — pick per target (github and foreign sites usually need one, domestic ones do not)." },
    },
    required: ["query"],
  },
  readonly: true,
  async execute(args, ctx) {
    const limit = Math.min(args.limit ?? 8, 20)
    const page = Math.max(1, args.page ?? 1)
    // 2026-08-31 ruling: proxy is a PER-CALL decision (args.proxy), never the config.json
    // fixed configuration. Model picks by target: github/foreign → pass proxy; gitee/domestic → omit.
    const proxyUri = args.proxy ?? null
    // DeepSeek first when a qualifying provider is configured (TOOLS.md §6.23 ②) — `local`,
    // no channel, or a query over 128 chars ⇒ zero calls, and the chain below runs verbatim.
    let dsNote = null
    if (backendMode(ctx?.agent?.config, "websearch") !== "local"
      && typeof args.query === "string" && args.query.length <= 128) {
      const ds = await deepseekSearch({ cfg: ctx?.agent?.config, query: args.query, limit, proxy: proxyUri, agent: ctx?.agent })
      if (ds.status === "ok") return ds.text
      if (ds.status === "empty" || ds.status === "failed") dsNote = ds.status
    }
    // A DeepSeek outcome only adds a line once a fallback leg actually carries results.
    const withNote = (text, leg) => (dsNote ? `${text}\n\n${deepseekNote(dsNote, leg)}` : text)
    // Structured search first when a Tavily key is configured — stable, dated,
    // no HTML scraping. Falls back to Bing silently.
    const tavily = await fetchTavily(args.query, limit, ctx, proxyUri)
    if (tavily && tavily.results.length > 0) {
      return withNote(truncate(tavily.results.slice(0, limit).map((r, i) => `${i + 1}. [tavily] ${r.title}\n   ${r.href}\n   ${r.snippet}`).join("\n\n")), "tavily")
    }
    if (args.engine) {
      const engine = ENGINES.find(e => e.name === args.engine)
      if (!engine) return `Unknown engine '${args.engine}'. Available: ${ENGINE_NAMES.join(", ")}`
      const fetched = await fetchEngine(engine, args.query, page, proxyUri)
      if (!fetched || fetched.results.length === 0) return "(no results)"
      return withNote(truncate(fetched.results.slice(0, limit).map((r, i) => `${i + 1}. [${engine.label}] ${r.title}\n   ${r.href}\n   ${r.snippet}`).join("\n\n")), engine.name)
    }
    const promises = ENGINES.map(e => fetchEngine(e, args.query, 1, proxyUri))
    const fetched = (await Promise.all(promises)).filter(Boolean)
    if (fetched.length === 0) return "(no results)"
    const merged = [], indexes = fetched.map(() => 0)
    let done = false
    while (!done && merged.length < limit) {
      done = true
      for (let i = 0; i < fetched.length; i++) {
        if (indexes[i] < fetched[i].results.length) {
          merged.push({ ...fetched[i].results[indexes[i]], _engine: fetched[i].engine })
          indexes[i]++; done = false
          if (merged.length >= limit) break
        }
      }
    }
    // Note only when a leg actually carried results — an empty merge keeps today's output.
    const mergedText = truncate(merged.slice(0, limit).map((r, i) => `${i + 1}. [${r._engine}] ${r.title}\n   ${r.href}\n   ${r.snippet}`).join("\n\n"))
    return merged.length > 0 ? withNote(mergedText, fetched[0].engine) : mergedText
  },
}

// ── Fetch tool (with proxy support) ──────

function isPrivateUrl(urlStr) {
  let u; try { u = new URL(urlStr) } catch { return true }
  return isPrivateHost(u.hostname)
}

// proxyFetch returns a native Response (Headers object, needs .get()) without proxy,
// but a Response-like with a plain lowercase-keyed Record through the CONNECT tunnel — handle both.
function headerOf(res, name) {
  const h = res.headers
  if (!h) return null
  if (typeof h.get === "function") return h.get(name)
  return h[name.toLowerCase()] ?? null
}

/** Validate a redirect target: resolve relative → absolute, http/https only, and
 *  SSRF-checked. Returns { target } on success or { error } (never follows into a
 *  private host — the redirect SSRF bypass). */
export function resolveRedirectTarget(loc, baseUrl) {
  let target
  try { target = new URL(loc, baseUrl).toString() } catch { return { error: "invalid redirect location" } }
  if (!/^https?:\/\//.test(target)) return { error: "redirect target must be http/https" }
  if (isPrivateUrl(target)) return { error: "redirect target is internal/private/metadata" }
  return { target }
}

/** Heuristic: a fetch result that is a near-empty shell or a region-block page hides
 *  the real content. Flags the pattern so the model switches strategy instead of
 *  re-fetching blind (2026-08-31: 21-char MiniMax SPA shell + "App unavailable in
 *  region" Claude page both wasted an hour of round trips). */
export function detectSparseHtml(html, text) {
  if (text.length >= 300) return ""
  if (/unavailable in (your )?region|not available in (your )?region|app-unavailable|enable.?javascript|just a moment|attention required|cf-browser-verification/i.test(html)) {
    return "\n\n[fetch hint: page looks region-blocked or JS-gated (body <300 chars). Try a search MCP tool (configured provider) or the site's .md/raw/mirror endpoint]"
  }
  if (/<div[^>]+id="(app|root)"[^>]*>\s*<\/div>|id="app"|id="root"/i.test(html)) {
    return "\n\n[fetch hint: page is a JS-rendered SPA shell (body <300 chars) — content loads client-side. Try a search MCP tool or the site's .md/API endpoint]"
  }
  return ""
}

export const fetchTool = {
  name: "fetch",
  description: DESC("fetch"),
  parameters: {
    type: "object",
    properties: {
      url: { type: "string", description: "http/https URL" },
      proxy: { type: "string", description: "`http://host:port` explicit proxy. Use ONLY when passed; no proxy = direct. config.json's proxy is NOT auto-applied — pick per target (github and foreign sites usually need one, domestic ones do not)." },
    },
    required: ["url"],
  },
  readonly: true,
  async execute(args, ctx) {
    if (!/^https?:\/\//.test(args.url)) throw new Error("url must start with http:// or https://")
    if (isPrivateUrl(args.url)) throw new Error("fetch blocked: internal/private/metadata addresses are not allowed")
    // DeepSeek returns Markdown (W3); `empty` ∥ `failed` fall through to the local fetch,
    // both without a result note (D-WB6 — the content face stays verbatim).
    if (backendMode(ctx?.agent?.config, "fetch") !== "local") {
      const ds = await deepseekFetch({ cfg: ctx?.agent?.config, url: args.url, proxy: args.proxy ?? null, agent: ctx?.agent })
      if (ds.status === "ok") return ds.text
    }
    try {
      // 2026-08-31 ruling: per-call decision — args.proxy when passed, direct otherwise.
      const proxyUri = args.proxy ?? null
      const response = await proxyFetch(args.url, { headers: { "User-Agent": UA } }, proxyUri)
      if (!response.ok) {
        if ([301, 302, 307, 308].includes(response.status)) {
          const loc = headerOf(response, "location")
          if (loc) {
            // SSRF-check the redirect target (resolve relative → absolute) before
            // following — a 3xx must not bounce a public URL into a private host.
            const r = resolveRedirectTarget(loc, args.url)
            if (r.error) throw new Error(`fetch failed: ${r.error}`)
            const r2 = await proxyFetch(r.target, { headers: { "User-Agent": UA } }, proxyUri)
            if (!r2.ok) throw new Error(`fetch failed: HTTP ${r2.status}\n${PROXY_HINT}`)
            const ct2 = headerOf(r2, "content-type") ?? ""
            const b2 = await r2.text()
            if (ct2.includes("text/html")) { const t = htmlToText(b2); return truncate(t + detectSparseHtml(b2, t)) }
            return truncate(b2)
          }
        }
        throw new Error(`fetch failed: HTTP ${response.status}\n${PROXY_HINT}`)
      }
      const ct = headerOf(response, "content-type") ?? ""
      const body = await response.text()
      if (ct.includes("text/html")) { const t = htmlToText(body); return truncate(t + detectSparseHtml(body, t)) }
      return truncate(body)
    } catch (e) { throw new Error(`fetch failed: ${e.cause?.code ?? e.message}\n${PROXY_HINT}`, { cause: e }) }
  },
}
