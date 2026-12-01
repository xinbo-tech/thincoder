/**
 * settings.mjs — provider settings and key management
 * Backed by the shared ~/.thincoder/config.json（W16：读面 = 核 `config-io.mjs`/`config.mjs` 单源；
 * provider 访问层 = `./presets.mjs`）。
 * MCP server config stays in VS Code settings (extension-local concern).
 */

import {
  PRESETS, providerNames, isProviderConfigured, storeProviderKey, removeProviderKey,
  providerLabel, readProviders, sanitizeConsultModels, warnConsultModelsFiltered,
} from "./presets.mjs"
import { loadRaw, resolveProviders, addProviderEntry, removeProviderEntry, conflictError, CONFIG_CONFLICT_HINT } from "@thincoder/core/config-io.mjs"
import { probeTargetOf } from "@thincoder/core/provider-flows.mjs"
import { DEFAULTS, loadConfig, normalizeProxy } from "@thincoder/core/config.mjs"
// 档位上下文上限的逐键归一（CONTEXT-COMPACTION.md §2.1）：手写部分表（只落 tiny 一档）时，读面必须交回三键齐全的整表——
// 不归一的话，快照里 `normal` / `engineering` 是 undefined，面板只能靠视图层的 `?? 512` 掩过去。
import { resolveContextCaps } from "@thincoder/core/window-policy.mjs"
import { loadMcpServers, addMcpServer, updateMcpServer, removeMcpServer } from "../config-mcp.mjs"
import { vscPersistRaw, saveAgentSettingsFromPanel, saveShellSettingsFromPanel } from "./settings-panel-write.mjs"
import { providerContextFields } from "./provider-context.mjs"
import { probeProviderAdmission } from "./provider-flows.mjs"
import { listModels, admissionOf } from "@thincoder/core/provider/list-models.mjs"
import { MASKED } from "@thincoder/core/agent-tools/settings.mjs"
import { effortEnumForModel } from "../specs.mjs"
import { resolveSessionWorkMode, resolveWorkMode } from "@thincoder/core/config-migrate.mjs"
import { loadModelPrefs, loadSlot } from "./session-io.mjs"
import { _probeWindow, _probeBatch, _retryFailed } from "./provider-probe-window.mjs"
import { teamStatus } from "./team.mjs"

/** Agent settings merged view（W16：自 config-io 迁入——本端面板/运行读面）。默认值 = 核
 *  `DEFAULTS.agent`（单一来源）；compactThreshold 保持本端**显示口径**：null = auto
 *  （面板空串清除键 → 读取侧 null → 消费方 auto 推断）。consultModels = F-4 清洗后合法池
 *  （悬挂条目不进面板/运行态——一次性警告）。 */
export function loadAgentSettings() {
  const raw = loadRaw()
  const a = raw.agent
  const d = DEFAULTS.agent
  const { keep, dropped } = sanitizeConsultModels(
    a?.consultModels,
    (Array.isArray(raw.providers) ? raw.providers : []).map((p) => p?.name).filter(Boolean))
  warnConsultModelsFiltered(dropped)
  return {
    maxTurns: a?.maxTurns ?? d.maxTurns,
    subagentTurns: a?.subagentTurns ?? d.subagentTurns,
    subagentModel: a?.subagentModel ?? d.subagentModel,
    subagentModels: a?.subagentModels ?? d.subagentModels,
    compactThreshold: a?.compactThreshold ?? null, // null = auto（本端面板显示口径）
    // 保留窗宽（CONTEXT-COMPACTION.md §1「保留窗与跨轮清理」）：0 ∥ 无键 = 全部轮次保留；
    // 面板首帧拿不到现值就是一个空控件的假象，故读面与 push 快照各补一次。
    keepToolTurns: a?.keepToolTurns ?? null,
    verifyGuard: a?.verifyGuard ?? d.verifyGuard,
    autoThink: a?.autoThink ?? d.autoThink,
    injectProjectRules: a?.injectProjectRules ?? d.injectProjectRules, // #1465（§6.27）：① 项目指令注入独立键
    injectDocs: a?.injectDocs ?? d.injectDocs, // #1420：注入开关（默认 true——判据 `!== false`）
    injectMemories: a?.injectMemories ?? d.injectMemories,
    mode: resolveWorkMode(a),
    consultTurns: a?.consultTurns ?? d.consultTurns,
    consultTimeoutMs: a?.consultTimeoutMs ?? d.consultTimeoutMs,
    advisor: a?.advisor ?? d.advisor,
    consultModels: keep, // F-4：过滤后合法池（未知渠道条目不进面板/运行态）
    poolLimits: a?.poolLimits ?? d.poolLimits,
    // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1 / CONFIG.md §5.6）：逐键回缺省（缺键 ⇒ 256 / 512 / 512），读面恒交三键整表。
    contextCaps: resolveContextCaps({ agent: { contextCaps: a?.contextCaps } }),
    // 规划步（CONFIG.md §5.7）：装载期同一套归一（`false` 简写 = 关，对象局部覆写叠 DEFAULTS），快照恒交整表。
    planningNextMoves: (() => {
      const d = DEFAULTS.agent.planningNextMoves
      const raw = a?.planningNextMoves
      if (raw === false) return { ...d, enabled: false }
      return raw && typeof raw === "object" && !Array.isArray(raw) ? { ...d, ...raw } : { ...d }
    })(),
  }
}

// ─── Shell candidates（B10 S17 收编：候选表 ∕ 探测序 ∕ 超时 ∕ memo 上提**核单源**
// `@thincoder/core/shell-candidates.mjs`（异步非阻塞 ∕ memo+在飞去重 ∕ 绝不抛出 —— 原语义逐点随迁）；
// 本档薄壳 = re-export——消费面零改（`panel-messages-settings.mjs` / `panel-settings-push.mjs` 取件名不动；
// `_setShellDetectForTest` 测试缝随核档同名）────────────────────────────────────────────────────
export { shellCandidates, _setShellDetectForTest } from "@thincoder/core/shell-candidates.mjs"

/**
 * Status snapshot for the settings panel. Shape consumed by webview/settings.js:
 * { providers: { name: { configured, masked, baseURL, isActive, proxy, grounding, format,
 *                       available?, unavailableReason? } }, custom, labels,
 *   presets: [{ name, desc, baseURL }] (not yet added), activeProvider, providerState }.
 * MODEL-SELECTION（2026-10-09 清除批：渠道单值模型退场——渠道不是模型选择单位）：渠道行 ∥ 预设形
 * payload 均不携 `model`（模型身份唯二 = 顶层 `defaultModel` 复合串 ∥ 会话槽选定）；候选面 =
 * 运行期 `/models` 拉取，见 fullStatus。activeProvider = resolveProviders 的 defaultModel
 * 渠道/首渠道回退。`available:false` = M9 配置阶段探针判定该渠道不可用（unavailableReason
 * = 失败消息本体逐字长句；UI 行内标 `不可用`）。
 * `providerState`（#841——无效渠道态逻辑归一）：核统一解析三态（`ok` ∥ `fallback` ∥ `invalid`
 * + invalid 类合成式——单源 = `docs/core/design/PROVIDER.md` §6.22）——`loadConfig()` 三键直读
 * 成载荷 `{ state, channel, model, reason, invalidReason }`（形 = `docs/vsc/design/WEBVIEW.md`
 * §4.8）；配置不可读 ⇒ null（消费面按 invalid 类兜底）。
 * Providers are dynamic (config.json providers[]), so labels travel with the payload.
 * `modelContext` + `modelContextText` + `context`（`docs/core/design/PROVIDER.md` §6.15「读面载荷」）：
 * 首者 = 已声明映射（K 原值，供编辑面回填），次者 = 同键展示串（宿主经核 `formatDeclaredContextK` 出词，
 * 卡面 ∥ current 段只渲染它），末者 = 核 `providerSpec(entry).context`（token，留给用量百分比面）。
 * 渠道条目无 `model` ⇒ `context` 的 L1 永不命中，卡面不拿它当已声明值。
 */
export function providerStatus() {
  const providers = readProviders()
  let activeProvider = ""
  try { ({ activeProvider } = resolveProviders()) } catch { /* config unreadable */ }
  const status = {}
  const labels = {}
  for (const name of providerNames()) {
    const configured = isProviderConfigured(name)
    const entry = providers[name] || {}
    // B1（隐藏判据单源 = `docs/core/design/TEAM.md` §2.4 ∥ `PROVIDER.md` §6.25）：派生条目
    // 无 key ⇒ 从 provider 列表/模型候选面隐藏（四消费面各一处——本端 = 本处）；登录态
    // （有 key）照常在场（key 掩码显示）；手工条目（非 derived）零涉。
    if (entry.derived === true && !configured) continue
    const admission = admissionOf(name)
    status[name] = {
      configured, masked: configured ? MASKED : "",
      baseURL: entry.baseURL,
      isActive: name === activeProvider,
      proxy: entry.proxy === true, // per-provider proxy flag (row checkbox, preset/custom agnostic)
      // Google Search 接地旗（`providers[].grounding`）：行面复选框仅 `format === "google"` 渠道渲染
      // （三端同判据——`google_search` 是 Gemini 服务端内置工具）；`format` 随行下发供该判据。
      grounding: entry.grounding === true,
      format: typeof entry.format === "string" ? entry.format : null,
      ...providerContextFields(entry), // `modelContext`（K 原值，编辑面回填）+ `modelContextText`（核出词，展示面）+ `context`（核解析 token 值）
      ...(admission ? { available: admission.ok === true } : {}),
      // F-W19（`SETTINGS.md` §2.12 / `PROVIDER.md` §6.16 M8/M9 补）：失败分类随行下发——
      // `hostBusy` = 宿主忙证据（非渠道故障——展示面分档 `宿主繁忙`，不渲渠道故障 hint）；
      // `timeout` / `malformed` = 渠道故障（展示面 `不可用` + hint 逐字长句）。
      ...(admission && admission.ok === false ? { unavailableReason: admission.reason, failure: admission.failure } : {}),
    }
    labels[name] = providerLabel(name)
  }
  // Presets not yet added — the panel's [+ Add] form offers these (CLI addProviderFlow parity；
  // 2026-10-09 清除批：预设条目不携模型——投影零 `model` 键）
  const existing = new Set(providerNames())
  const presets = Object.entries(PRESETS)
    .filter(([name]) => !existing.has(name))
    .map(([name, p]) => ({ name, desc: p.desc, baseURL: p.baseURL }))
  const custom = providers.custom && typeof providers.custom === "object" && !Array.isArray(providers.custom)
    ? { baseURL: providers.custom.baseURL || "", hasKey: isProviderConfigured("custom") }
    : null
  // #841：provider 态载荷（三态 + invalid 类合成式——单源 = `docs/core/design/PROVIDER.md` §6.22）：
  // 核 `loadConfig()` 三键直读（providerState ∥ providerStateReason ∥ providerInvalidReason）
  // + 入选渠道面（name/model）；配置不可读 ⇒ null。
  let providerState = null
  try {
    const cfg = loadConfig()
    providerState = {
      state: cfg.providerState,
      channel: cfg.provider?.name ?? null,
      model: cfg.provider?.model ?? null,
      reason: cfg.providerStateReason ?? null,
      invalidReason: cfg.providerInvalidReason ?? null,
    }
  } catch { /* config unreadable —— providerState null（消费面按 invalid 类兜底） */ }
  return { providers: status, custom, labels, presets, activeProvider, providerState }
}

// ─── Panel message handlers (pure persistence, error string or null) ───

// `modelContext` 写面（§6.15 · R31③-VSC）：实现住 `provider-context.mjs`（纯 Node ⇒ 单测可驱动）；
// 本档按设计坐标 re-export——消费面（`panel-messages-settings.mjs`）导入面不变。
export { saveProviderModelContext } from "./provider-context.mjs"

export function handleAddProvider(payload) { return addProviderEntry(payload) }
export function handleRemoveProvider(name) { return removeProviderEntry(name) }

/** Set/clear a provider's per-provider proxy flag (false → delete the field, CLI injectProxy parity).
 *  #695：写结果归一（`conflictError`——mtime 冲突 → 提示串；站点接 `providers` 段失败面）。 */
export function handleSetProviderProxy(name, proxy) {
  return conflictError(vscPersistRaw((raw) => {
    const entry = Array.isArray(raw.providers) ? raw.providers.find((p) => p?.name === name) : null
    if (!entry) return
    if (proxy === true) entry.proxy = true
    else delete entry.proxy
  }))
}

/** Set/clear a provider's Google Search grounding flag (false → delete the field, CLI/desktop parity).
 *  三端同判据、false 删键：`true` 落 `providers[].grounding: true`，`false` 一律删键（不落 `grounding: false`）；
 *  渠道不在盘上 ⇒ 零动作（同 `handleSetProviderProxy`）。**非 Google 格式落盘前拒**（判据与核发送面同源
 *  = `provider.format === "google"`；`google_search` 是 Gemini 服务端内置工具，存了也永远不发）、
 *  桌面 `provider:setGrounding` ∥ CLI `setProviderGroundingFlow` 同拒。#695：写结果归一（冲突 → 提示串）。 */
export function handleSetProviderGrounding(name, on) {
  const entry = loadRaw().providers?.find?.((p) => p?.name === name)
  if (entry && entry.format !== "google") {
    return `Provider "${name}" is not Google-format — Google Search grounding needs format "google"`
  }
  return conflictError(vscPersistRaw((raw) => {
    const row = Array.isArray(raw.providers) ? raw.providers.find((p) => p?.name === name) : null
    if (!row) return
    // 落盘处再判（读写间隙内盘面若被改成非 Google 格式 ⇒ 不写；预检已挡常态路径）。
    if (row.format !== "google") return
    if (on === true) row.grounding = true
    else delete row.grounding
  }))
}

/** Agent/Advisor settings snapshot for the panel (from shared config.json).
 *  `session` ({ cwd, slot }, optional): mode + advisor.guard are session-level.
 *  `mode` reflects the slot; `defaultMode` is the config default for new sessions.
 *  The old engineering boolean is only a read-time migration source. */
export function agentSettings(session) {
  const s = loadAgentSettings()
  // Slot read failure must not break the settings push — fall back to config.
  let slotData = null
  try { slotData = session ? loadSlot(session.cwd, session.slot) : null } catch { /* unreadable slot */ }
  return {
    maxTurns: s.maxTurns,
    subagentTurns: s.subagentTurns,
    subagentModel: s.subagentModel,
    subagentModels: s.subagentModels,
    compactThreshold: s.compactThreshold, // null = auto
    keepToolTurns: s.keepToolTurns, // 0 ∥ null = 全部保留（读链补环——同 autoThink 三键）
    verifyGuard: s.verifyGuard,
    autoThink: s.autoThink, // #17：读链补环（loadAgentSettings 已载；此前 push 快照未携）
    injectProjectRules: s.injectProjectRules, // #1465：读链补环（loadAgentSettings 已载）
    injectDocs: s.injectDocs, // #1420：读链补环（loadAgentSettings 已载）
    injectMemories: s.injectMemories,
    defaultMode: s.mode,
    mode: resolveSessionWorkMode(slotData, { mode: s.mode }),
    consultTurns: s.consultTurns,
    consultTimeoutMs: s.consultTimeoutMs,
    // Guard chain: slot value when the session ever set it (explicit false ≠ unset — an
    // explicit session OFF must not fall through to a config ON, see eng-session.test.mjs),
    // then the config flag coerced to boolean.
    advisor: { ...(s.advisor ?? {}), guard: slotData?.advisor?.guard ?? (s.advisor?.guard === true) },
    consultModels: s.consultModels ?? [],
    poolLimits: s.poolLimits ?? { engCoder: 4, other: 4, advisor: 4 }, // async pool per-role-domain limits + advisor 评审池（面板并发池三域项——回退显 4/4/4）
    // 档位上下文上限：三键随快照下发（读面形 = `loadAgentSettings` 的 `a?.contextCaps ?? d.contextCaps`）。
    contextCaps: s.contextCaps ?? { tiny: 256, normal: 512, engineering: 512 },
    // 规划步（CONFIG.md §5.7）：开关 + 节拍随快照下发（面板首帧不靠 `?? 4` 掩默认值）。
    planningNextMoves: s.planningNextMoves ?? { enabled: true, intervalTurns: 4 },
    // Spec-derived effort enums — offline, always available; the webview's model list
    // (network probe) may not have arrived when the panel opens, and the effort dropdown
    // must not depend on that timing.
    effortEnums: Object.fromEntries(
      [...(s.consultModels ?? []).map((m) => m.model), s.advisor?.model]
        .filter(Boolean)
        .map((id) => [id, effortEnumForModel(id)]) // I7（#677）：未在册名回退全档（对齐 CLI 托底）
        .filter(([, v]) => v)
    ),
  }
}

// Panel persistence lives in settings-panel-write.mjs (pure Node, testable outside the
// extension host) — re-exported here to keep the panel import surface.
export { saveAgentSettingsFromPanel, saveShellSettingsFromPanel }

/** Proxy settings snapshot for the panel (normalized { uri, web } | null). */
export function proxySettings() {
  const raw = loadRaw()
  return normalizeProxy(raw.proxy) ?? null
}

/** Web search (Tavily) snapshot for the panel: { hasKey }. */
export function websearchSettings() {
  const ws = loadRaw().websearch ?? {}
  return { hasKey: !!ws.apiKey }
}

/** Persist the Tavily web-search API key (empty → clear). #695：写结果归一回调用面（`tools` 段失败面）。 */
export function saveWebsearchKeyFromPanel(key) {
  return conflictError(vscPersistRaw((raw) => {
    const ws = raw.websearch ?? {}
    ws.apiKey = key?.trim() || ""
    if (!ws.apiKey) delete ws.apiKey
    raw.websearch = ws
  }))
}

/** Remove the Tavily web-search API key. #695：写结果归一回调用面。 */
export function deleteWebsearchKeyFromPanel() {
  return conflictError(vscPersistRaw((raw) => {
    const ws = raw.websearch ?? {}
    delete ws.apiKey
    raw.websearch = ws
  }))
}

/**
 * Probe a provider's connection by listing its /models. Used by the Add-Provider
 * dialog: validates baseURL+key（渠道校验——2026-10-09 清除批：模型清单只作探通证据 ∥ 计数，
 * 不再喂表单候选——model 件已退场）。
 * `format`（openai/anthropic/google）随表单下发——M1 三格式分派（缺省 = openai）；
 * `proxy`（可选布尔——表单「走 proxy」勾选）随表单下发——③′ 拉取路由随勾选：
 * 勾 ⇒ 探针目标 = 核 `probeTargetOf` 同判定（条目 `proxy === true` ∧ 代理 `uri` 在案 ⇒ `proxyUri`——
 * 逐渠独立、无全局闸，2026-10-08）；未勾 ∥ 缺省 ⇒ 直连（#1026 契约逐字不变）。
 * 代理语义注：`config.proxy.web` 的唯一**活**消费面 = CLI `/config` 的 Test connection
 * 探针；web 工具走逐次 `args.proxy`（`docs/core/design/PROXY.md` §4）。
 * Returns { ok, models } or { ok:false, error }.
 */
export async function testProviderConnection({ baseURL, apiKey, format, proxy }) {
  const url = (baseURL || "").trim().replace(/\/+$/, "")
  if (!url) return { ok: false, error: "baseURL is required" }
  if (!/^https?:\/\//.test(url)) return { ok: false, error: "baseURL must start with http:// or https://" }
  // 目标构造单源 = 核 `probeTargetOf`（判据体逐字复用，零第二份；逐渠判定组成式唯一式 = §2.16 ③′）。
  try {
    const models = await listModels(probeTargetOf({ name: "", baseURL: url, apiKey, format, proxy: proxy === true }))
    return { ok: true, models }
  } catch (e) {
    return { ok: false, error: e.message || String(e) }
  }
}

/** Persist proxy settings from the panel. payload: { uri?, web? } (uri '' = clear).
 *  P2-5（#677 I15）：URI 形态校验前置——缺 scheme ∕ 非 http(s) ⇒ 拒（零写盘），错误串回调用面。 */
export function saveProxySettingsFromPanel(payload) {
  const uri = payload.uri !== undefined ? String(payload.uri).trim() : ""
  if (uri) {
    let parsed = null
    try { parsed = new URL(uri) } catch { /* malformed ⇒ 同拒 */ }
    if (!parsed) return `Invalid proxy URI: "${uri}" — expected http://host:port`
    if (!["http:", "https:"].includes(parsed.protocol)) return `Unsupported proxy protocol: "${parsed.protocol}" — use http:// or https://`
  }
  // 写结果归一（评审 R2 · 同族两写面同式）：并发冲突（mtime-conflict）回调用面——`env` 段失败面承载。
  return conflictError(vscPersistRaw((raw) => {
    const current = normalizeProxy(raw.proxy) ?? { uri: "", web: true }
    const uri = payload.uri !== undefined ? String(payload.uri).trim() : current.uri
    if (!uri) { delete raw.proxy; return }
    raw.proxy = {
      uri,
      web: payload.web !== undefined ? !!payload.web : current.web,
    }
  }))
}

/** Test the proxy connection from the extension host (webview cannot run Node code).
 *  Returns { ok, status } or { ok: false, error }. */
export async function testProxyConnection(uri) {
  const { proxyFetch } = await import("@thincoder/core/proxy.mjs")
  const proxyUri = (uri || "").trim() || null
  // Validate the URI format up front so an empty/blank field isn't tested, and a
  // malformed URI gets a clear message instead of "Invalid URL" from deep inside.
  if (proxyUri) {
    let parsed
    try { parsed = new URL(proxyUri) } catch {
      return { ok: false, error: `Invalid proxy URI: "${proxyUri}" — expected http://host:port` }
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return { ok: false, error: `Unsupported proxy protocol: "${parsed.protocol}" — use http:// or https://` }
    }
  }
  try {
    const res = await Promise.race([
      proxyFetch("https://www.gstatic.com/generate_204", { headers: { "User-Agent": "ThinCoder" } }, proxyUri),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout after 5s")), 5000)),
    ])
    return res.ok ? { ok: true, status: res.status } : { ok: false, status: res.status }
  } catch (e) {
    return { ok: false, error: e.message }
  }
}

/** Store a provider API key (settings provider command face — writes go through the panel write channel). */
export async function saveProviderKey(name, key) {
  // storeProviderKey owns the empty-key guard — the write result passes through（#1073 三态：ok ∕ no-write ∕ conflict）。
  const result = await storeProviderKey(name, key)
  // M9：设 API key = 配置写入面——探一次 GET /models（探不通 → 标不可用 + 不入候选；
  // 不阻断保存——key 已落盘）。探针失败不缓存——下次配置动作重探。
  await probeProviderAdmission(name)
  return result
}

export async function deleteProviderKey(name) {
  const err = await removeProviderKey(name) // #695：主写结果穿透返回（custom 清理 = 次级写——不叠回）
  // A bare "custom" entry with no baseURL is useless — drop it entirely（清除批后判据只余
  // baseURL ∥ apiKey——渠道单值模型退场）
  if (name === "custom") {
    vscPersistRaw((raw) => {
      const entry = Array.isArray(raw.providers) ? raw.providers.find((p) => p?.name === "custom") : null
      if (entry && !entry.baseURL && !entry.apiKey) {
        raw.providers = raw.providers.filter((p) => p?.name !== "custom")
      }
    })
  }
  return err
}

export function getMcpServers() {
  return loadMcpServers()
}

/** Add or update an MCP server (existing name → in-place update). Returns error string or null.
 *  F5/MCP.md §4：面板 [Edit] 复用同一表单——已存在即原位更新（CLI /mcp edit parity，
 *  保持数组序 + token 字段落盘）。分流按存在性判：add 侧失败（含并发冲突）原串上抛（#757）。 */
export function saveMcpServer(name, config) {
  const exists = loadMcpServers().some((s) => s.name === name)
  if (exists) return updateMcpServer(name, config)
  return addMcpServer(name, config)
}

export function deleteMcpServer(name) {
  return removeMcpServer(name)
}

/** 设置面失败面单源（#640 载荷 v2 = `{ type:"providerError", scope, reason }`）：**19 站点**统一经此（既有 9 + #695 批 10——闭集 = `docs/vsc/design/SETTINGS.md` §2.15）。
 *  `CONFIG_CONFLICT_HINT`（核 `conflictError` 的唯一非空返回）⇒ 判定码 `"mtime-conflict"`（webview
 *  词表出词）；其余 ⇒ 原样串直传（表外通道）。 */
export function postProviderError(panel, scope, err) {
  const reason = err === CONFIG_CONFLICT_HINT ? "mtime-conflict" : err
  panel?._panel?.webview.postMessage({ type: "providerError", scope, reason })
}

export function pushStatus(panel) {
  const s = providerStatus()
  // #841：keyOk := 非 invalid 类（= `state !== "invalid"` ∧ `invalidReason` 空——核态派生单判据，
  // 去「有 configured 渠道」第二判据；单源 = `docs/vsc/design/WEBVIEW.md` §4.8）。
  const ps = s.providerState
  const keyOk = !!ps && ps.state !== "invalid" && !ps.invalidReason
  panel?.webview.postMessage({ type: "providerStatus", keyOk, status: s })
}

/** 团队态推送（`docs/vsc/design/SETTINGS.md` §2.20 读面——宿主 → webview）：投影四键直发
 *  `{ loggedIn, server, member, label }`（渲染面只读）；推送点 = 打开/保存拍快照族
 *  （`panel-settings-push.mjs`）+ 登录/退出成拍（`handleTeamLogin` / `handleTeamLogout`）。 */
export function pushTeamStatus(panel) {
  panel?.webview.postMessage({ type: "teamStatus", ...teamStatus() })
}

// MODEL-MERGE-SESSION：最近一次 models 载荷缓存（loadSession 复用既有 "models" 消息把
// 会话槽复合同步给 webview 下拉——F-4 恢复 UI 面——避免空表清下拉；extension 进程内缓存）
let _lastModelsPayload = []
export function lastModelsPayload() { return _lastModelsPayload }

// #883（SESSION.md §6.21 判据句 6 · WEBVIEW.md §4.10）：最近下发 prefs 复合簿记——boot 播种
// 回声门的判零源（无槽复合 ⇒ workspaceState prefs 兜底随 `models` 下发 ⇒ webview 侧
// `applyModels` 命中即自动回写 `selectModel`；写回单点以本簿记判零——系统播种不劫持全局
// 默认）。沿 `_lastModelsPayload` 先例——extension 进程内；无复合（半缺）⇒ null。
let _lastPushedPrefs = null
export function lastPushedPrefs() { return _lastPushedPrefs }

// 渠道准入探针窗口族（F-W19 · §2.12）已外提 `provider-probe-window.mjs`（N-P3 体量拆分）——
// `fullStatus` 经 `_probeWindow` / `_probeBatch` / `_retryFailed` 驱动之；对外缝由本档 re-export。
export { endProbeWindow, _resetProbeWindowsForTest, _setProbeRetryDelayForTest } from "./provider-probe-window.mjs"

/**
 * Full status push: sync snapshot + **运行期模型清单拉取**（MODEL-SELECTION M2/R6——候选面唯一
 * 来源 = `GET /models`，无静态兜底）。每个已配置渠道探一次：
 * - 探通 → 候选行 = 拉取结果（直接可选）；
 * - 探不通 → 该渠道**不可选**（无候选、无 fallback 候选行）+ 失败消息本体随载荷下发
 *   （M8 逐字长句——准入判据）；结果入准入展示态（providerStatus 行 `不可用` / `宿主繁忙`）。
 * 注：本拉取 = 候选面机制本身（R6），非 M9 新增探测点；失败不阻断任何流。
 * F-W19（§2.12）：失败子集在**同窗口**内有界重探（≤ 2 拍 + 宿主忙让位——`_retryFailed`），
 * 成功拍走同一 `flush` ⇒ 准入翻转随载荷生效（② / ③）。
 */
export async function fullStatus(panel, workspaceState, pushSessionsFn, prefsOverride = null) {
  pushStatus(panel)
  const s = providerStatus()
  // #841：无可运行渠道（核态 invalid）⇒ 零探针（去「有 configured 渠道」第二判据——核态派生单判据）。
  // 空表照发 = 已到且空（不推则界面挂着上一份过期候选表，用户点了才失败）；prefs 与簿记同拍同源
  // （`prefsOverride ?? workspaceState`——与下方 `flush` 同式），推了不记等于把 `_lastPushedPrefs` 的判零门拆掉。
  if (!s.providerState || s.providerState.state === "invalid") {
    const prefs = prefsOverride ?? loadModelPrefs(workspaceState)
    _lastModelsPayload = []
    _lastPushedPrefs = typeof prefs?.provider === "string" && prefs.provider && typeof prefs?.model === "string" && prefs.model
      ? `${prefs.provider}:${prefs.model}`
      : null
    panel?.webview.postMessage({ type: "models", models: [], prefs })
    return
  }

  const w = _probeWindow(panel)
  const names = providerNames().filter((n) => s.providers[n]?.configured)
  /** 载荷装配 + 投递（首拍与重试成功拍共用——§2.12 ②）。 */
  const flush = () => {
    const allModels = names.flatMap((n) => w.models.get(n) ?? [])
    const unavailable = names.flatMap((n) => (w.diag.has(n) ? [w.diag.get(n)] : []))
    _lastModelsPayload = allModels
    // MODEL-SELECTION：models push 的 prefs = 会话槽复合优先（调用侧 status() 经
    // prefsOverride 传入——打开/切换后下拉跟随本会话）；无槽复合（新会话）→ 文件夹级
    // workspaceState prefs 兜底（最近使用——/new 沿用当前语义）
    const prefs = prefsOverride ?? loadModelPrefs(workspaceState)
    // #883：簿记本次下发 prefs 复合（boot 播种回声门的判零源——写回单点第三门读值）
    _lastPushedPrefs = typeof prefs?.provider === "string" && prefs.provider && typeof prefs?.model === "string" && prefs.model
      ? `${prefs.provider}:${prefs.model}`
      : null
    pushStatus(panel) // 准入展示态已更新（M9）——状态行重推（webview 按变更重渲染）
    // `unavailable` = 拉取失败渠道的诊断载荷（{ provider, reason }[]）——UI 面失败原因经
    // providerStatus 行（`不可用` / `宿主繁忙` + .prov-hint 渲染失败消息本体）；本字段供测试与排障
    // （provider-admission.test.mjs T24 断言原因随载荷下发）。
    panel?.webview.postMessage({ type: "models", models: allModels, prefs, ...(unavailable.length ? { unavailable } : {}) })
    pushSessionsFn?.()
  }
  await _probeBatch(w, names)
  flush()
  // 有界重试链 fire-and-forget（打开拍不得被子秒级重试拖住）；链内全兜底，绝不向外抛。
  _retryFailed(w, flush).catch(() => { /* unreachable: 链内探针 / 等待均已兜底 */ })
}

