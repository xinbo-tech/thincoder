/**
 * config-normalize.mjs — load-time normalization: pure functions that wash a dirty disk face
 * into a canonical shape (and the one-time warn flags that report what was dropped). Split out
 * of config.mjs by responsibility (CONTEXT-COMPACTION.md §6.16.9 — C1): defaults (data) ∥ these
 * rules (logic) ∥ request-budget arithmetic. Its only core import is the zero-dependency
 * `config-warn.mjs` (the warn outlet) — every function here is pure (the warn flags are process-level
 * once-only guards), so the module adds no cycle.
 *
 * config.mjs re-exports the four load-bearing ones (`sanitizeSubagentModel` ·
 * `sanitizeSubagentModels` · `normalizeProxy` · `normalizeTeamSection`) — importers keep their
 * path. `sanitizeProviderHeaders` / `sanitizeConsultModels` / `providerDropReason` (+ its admission
 * face `isUsableProviderEntry`) / the two warn helpers are consumed by `loadConfig` only and are not
 * part of the public config.mjs surface — `reloadProviders` shares that one judgement by going through
 * `loadConfig`, it does not import them itself.
 */

import { warnConfig } from "./config-warn.mjs"
import { DEFAULTS } from "./config-defaults.mjs"

/**
 * 规划步配置归一：布尔 `false` 简写 → `{...DEFAULTS, enabled:false}`；对象 → 局部覆写（未写字段继承
 * DEFAULTS）；其余（缺键 ∥ 非法形）→ DEFAULTS。
 *
 * 单源理由（2026-11-30 端差修复）：本规则原内联在 `loadConfig` 里，VSC 端手抄配置面时漏了本键 ⇒
 * `agent.config.agent.planningNextMoves` 恒 undefined ⇒ 核 `resolvePlanningConfig` 返回 null ⇒ 规划步
 * 在 VSC 端整条链路不启动（设置面板能开、能写盘，但 agent 永远读不到）。两端共用本函数。
 */
export function normalizePlanningNextMoves(raw) {
  return raw === false
    ? { ...DEFAULTS.agent.planningNextMoves, enabled: false }
    : raw && typeof raw === "object" && !Array.isArray(raw)
      ? { ...DEFAULTS.agent.planningNextMoves, ...raw }
      : { ...DEFAULTS.agent.planningNextMoves }
}

/** 渠道条目丢弃原因（`docs/core/design/PROVIDER.md` §6.29「丢弃要看得见」）：返回闭集四种之一，
 *  可进使用面 ⇒ `null`。**判据单源**——准入谓词 `isUsableProviderEntry` 就是本函数的 `null` 判定，
 *  所以「收不收」与「记什么原因」永远对着同一处代码判，不会给同一条目判出两种说法。
 *  为什么只出原因、不出条目内容：载体会进日志 ∥ 报错 ∥ 别人的调试输出，而一条「有 apiKey 却缺 name」
 *  的条目若取 JSON，`sk-…` 就原样写进数据层；判据只需要知道「第几条坏了、坏在哪」，条目内容对它零价值。
 *  为什么按 name 认：`name` 是渠道唯一句柄（`findProvider` ∥ `parseModelRef` ∥ 会话槽 ∥ 选择器
 *  全按 name 匹配），无名条目既不可寻址也不可被发送，留着只能让读它的地方失真——而失真点就是
 *  `/model` 的 `${p.name.padEnd(12)}` 抛 `Cannot read properties of undefined (reading 'padEnd')`。
 *  数组不是条目（`typeof [] === "object"`）；空串 name 同样不可寻址 ⇒ 一并拒绝。
 *  「不给无名条目编名字」：编名等于把坏配置伪装成好配置，所以这里只判真伪，不修补。 */
export function providerDropReason(p) {
  if (p === null) return "null"
  if (typeof p !== "object" || Array.isArray(p)) return "not an object"
  if (typeof p.name !== "string") return "no name"
  if (p.name === "") return "empty name"
  return null
}

/** 渠道条目准入判据——本谓词只是 `providerDropReason` 的准入面（`=== null` ⇒ 可引用）。
 *  装载（`thincoder-core/config.mjs` 的 `providers:` 分支）∥ 运行中重读（`reloadProviders`）共用。 */
export function isUsableProviderEntry(p) {
  return providerDropReason(p) === null
}

/** F-4 (IKCDMR) 软失败清洗（D-S1 范式——loadConfig 是 CLI 启动砖点）：consultModels 非法
 *  条目过滤不 throw——非数组 → []、形状非法/未知渠道丢弃、超 5 截断（keep 前 5）。
 *  返回 { keep, dropped }——dropped 供一次性警告；merged.agent.consultModelsFiltered 挂载
 *  供后续首帧引导消费（数据层——本批文件面无消费方——同 providerInvalidReason 载体先例）。 */
export function sanitizeConsultModels(cm, providerNames) {
  if (cm === undefined || cm === null) return { keep: [], dropped: [] }
  if (!Array.isArray(cm)) {
    return { keep: [], dropped: [`agent.consultModels must be an array of { provider, model } entries (got ${typeof cm})`] }
  }
  const names = new Set(providerNames)
  const keep = []
  const dropped = []
  for (const entry of cm) {
    if (keep.length >= 5) { dropped.push(`over the 5-entry cap — dropped ${JSON.stringify(entry)}`); continue }
    if (!entry || typeof entry !== "object" || typeof entry.provider !== "string" || !entry.provider.trim()
        || typeof entry.model !== "string" || !entry.model.trim()) {
      dropped.push(`invalid entry (expected { provider: string, model: string }) — got ${JSON.stringify(entry)}`)
      continue
    }
    if (!names.has(entry.provider)) {
      dropped.push(`entry "${entry.provider}:${entry.model}" references unknown provider "${entry.provider}" (available: ${[...names].join(", ") || "none"})`)
      continue
    }
    keep.push(entry)
  }
  return { keep, dropped }
}

/** F-4：过滤警告——进程级一次性（loadConfig 同进程可多次调用：TUI 启动 + reloadConfig）。 */
let warnedConsultModels = false
export function warnConsultModelsFiltered(dropped, path) {
  if (warnedConsultModels || dropped.length === 0) return
  warnedConsultModels = true
  warnConfig(`[config] agent.consultModels: ${dropped.length} invalid entr${dropped.length === 1 ? "y ignored" : "ies ignored"} (filtered — startup continues; no crash):\n` +
    dropped.map((d) => `  - ${d}`).join("\n") +
    `\n  Fix: clean agent.consultModels in ${path} or use /config → consult/escalate pool menu.`)
}

/** #861（AGENT-LOOP-SUBAGENT.md §6.7.1）：subagent 模型覆盖加载期清洗——单源纯函数（核 loadConfig ∥ VSC 端壳 raw 读点同消费）；非法形态不 throw（`subagentModel` 非法 ⇒ null、`subagentModels` 非对象 ⇒ {}、值非法 ⇒ 剔除该键）。 */
export function sanitizeSubagentModel(v) {
  const ok = typeof v === "string" && v.trim()
  const dropped = ok || v == null ? [] : [`agent.subagentModel must be a non-empty string ("provider:model" | model) — got ${Array.isArray(v) ? "array" : typeof v} — ignored (inherits the parent provider)`]
  return { value: ok ? v : null, dropped }
}
export function sanitizeSubagentModels(v) {
  if (v == null) return { value: {}, dropped: [] }
  if (typeof v !== "object" || Array.isArray(v)) return { value: {}, dropped: [`agent.subagentModels must be an object mapping role → model override — got ${Array.isArray(v) ? "array" : typeof v} — ignored`] }
  const value = {}, dropped = []
  for (const [role, val] of Object.entries(v)) {
    if (typeof val === "string" && val.trim()) { value[role] = val; continue }
    dropped.push(`agent.subagentModels.${role} must be a non-empty string ("provider:model" | model) — got ${Array.isArray(val) ? "array" : typeof val} — dropped`)
  }
  return { value, dropped }
}

let warnedSubagentModels = false // #861：清洗警告——进程级一次性（同 consultModels 先例）
export function warnSubagentModelsFiltered(dropped, path) {
  if (warnedSubagentModels || dropped.length === 0) return
  warnedSubagentModels = true
  warnConfig(`[config] agent.subagentModel/subagentModels: ${dropped.length} invalid entr${dropped.length === 1 ? "y ignored" : "ies ignored"} (filtered — startup continues; no crash):\n` +
    `${dropped.map((d) => `  - ${d}`).join("\n")}\n  Fix: clean it in ${path} — "provider:model" | model.`)
}

/** Normalize proxy config to { uri, web } or undefined (uri/url both accepted; invalid types dropped) */
export function normalizeProxy(proxy) {
  if (typeof proxy === "string") return proxy ? { uri: proxy, web: true } : undefined
  if (!proxy || typeof proxy !== "object" || Array.isArray(proxy)) return undefined
  const uri = proxy.uri || proxy.url || ""
  if (typeof uri !== "string" || !uri) return undefined
  return { uri, web: proxy.web !== false }
}

/** 团队登录段加载归一（B1 批——`docs/core/design/TEAM.md` §2.1 ∥ CONFIG.md §6.4）：非对象 ⇒ null（软失败
 *  不阻启动——沿 proxy 段先例）；键级 = trim 非空字符串（非串 ∥ 空 ⇒ null）；`member` 浅形 `{ username, name }`。
 *  **不入 `DEFAULTS`**（settings 工具面零涉——agent 不可写；`team.token` 经读面到达 = 敏感段词表遮罩）。 */
export function normalizeTeamSection(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null
  const str = (v) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null)
  const raw = value.member
  const member = raw !== null && typeof raw === "object" && !Array.isArray(raw) ? { username: str(raw.username), name: str(raw.name) } : null
  return { server: str(value.server), member, label: str(value.label), token: str(value.token) }
}

/** Keep only { header: "string value" } pairs from a provider's headers field — anything
 *  else (null, arrays, nested objects) is dropped so it can never reach a fetch call.
 *  Authorization is built-in and cannot be overridden from headers (core.mjs spreads first). */
export function sanitizeProviderHeaders(p) {
  if (p.headers == null || typeof p.headers !== "object" || Array.isArray(p.headers)) { delete p.headers; return p }
  const clean = {}
  for (const [k, v] of Object.entries(p.headers)) {
    if (typeof v === "string" && k.toLowerCase() !== "authorization") clean[k] = v
  }
  if (Object.keys(clean).length > 0) p.headers = clean
  else delete p.headers
  return p
}
