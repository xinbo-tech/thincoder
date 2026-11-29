/**
 * compress-form.mjs — compression request form（CONTEXT-COMPACTION.md §6.14 / D-CC20 ·
 * 批次档 2026-09-18-compression-continuation §2.2）：会话续写形态。
 *
 * 压缩请求复用同会话回合请求的消息前缀（同一个 system + 中段「真身」消息），尾部附加指令一条；
 * 压缩面另把上一次摘要插在 system 之后（§6.2），蒸馏面传 null 不带。
 * 消费点（两处同形 · 同一构造）：① 压缩 = `context.mjs`（中段切点 = `splitHistory.tailStart`）；
 * ② 蒸馏 = `explore-distill.mjs`（切点 = 本 run 末块 `end` → §6.15）——两处均按引用携带未改中段，
 * 均不持声明面（`tools` / `systemPrompt` 由调用点经 extras 随带）。
 *
 * 累积摘要（§6.2）：上一次摘要作为**独立一条 `user` 消息**插在 `system` 之后、中段第一条之前——
 * 中段因此逐字不动（并进中段首条就得改写它：`tool` 结果会破坏配对，`assistant` 会把「这是上一次
 * 摘要」与一条被引用的历史混成同一条消息）。`null` = 首次压缩，不插这一条。`systemPrompt` 缺省/空串
 * （退化面 1）时摘要即请求首条消息——它仍在中段之前，位置语义不变。它只增加摘要调用这一次
 * 的输入，不进压缩链的任何预算算式。上一份摘要没有说明前缀：格里就是摘要正文本身（§6.1）。
 *
 * ⚠️ 缓存命中口径（v2 探针复测 2026-09-18 · 批次档 §5）：压缩形态**首现复用回合所建前缀**的条件 = 带 tools 声明
 * （**不带** `tool_choice`）且 `reasoning_effort` 同值——8 格 84–98%；不带 tools / 带 `tool_choice:"none"`（该参数使
 * 服务端丢弃 tools 区）/ effort 异值 ⇒ 首现 0%（自建项复跑命中为例外）。v2（设计档 §6.14 备选②）由**调用点**
 * （context.mjs）随带与回合请求同一数组的 `tools`；本模块只构消息序，不持声明面。
 *
 * 纯函数面（不替调用方补默认、零网络调用；隔离读数为零时不写事件，`logEvent` 静默降级）：指令文本由实参传入
 * （`SUMMARIZE_PROMPT` 住 context.mjs——不反向 import，免成环）。本档的 import 只到 `origin-guard.mjs` 这个叶子档
 * （跨 provider 历史的判据单源 = `quarantineForeignOrigin` / `logOriginQuarantine`；见 `docs/core/design/AGENT-LOOP.md` §5.5.4 读点）。
 * 中段经完整历史隔离后有正文保留、纯工具空轮退出；未改消息按引用带入。切点与摘要段同源（split.tailStart）。
 *
 * 来源面（§5.5.4 读（压缩 ∥ 蒸馏请求）行）：`providerName`、`spec`、`thinkingMode` 与 `toolsDeclared` 由调用点
 * 按实际请求显式传入，本档不替调用方补默认。名字不可得时显式传 `undefined`，两个模式判据必须是布尔值。
 */
import { logOriginQuarantine, quarantineForeignOrigin } from "./origin-guard.mjs"
import { appendBlock, isSessionHeadAnchor } from "./context-push.mjs"

/**
 * 构造压缩 / 蒸馏续写请求消息序：
 * `system → C(_retained) → previousSummary(compaction-summary) → middle(首条真实 user 副本贴 sessionHead、若完整历史末条 user 落于中段则贴 turnBlock) → instruction`。
 * 可选第 10 参 `prefixExtras = { sessionHead?, retained?, turnBlock? }` 与 `assembleRequestMessages` 逐字节对齐前缀，
 * 避免二次压缩或收尾蒸馏在首条/末条用户消息（或已装技能段）处击穿 KV Prefix Cache。
 */
export function buildCompressMessages(history, tailStart, systemPrompt, instruction, previousSummary, providerName, spec, thinkingMode, toolsDeclared, prefixExtras = null) {
  if (arguments.length < 6) throw new Error("buildCompressMessages：providerName 必填（无默认）——不可得时显式传 undefined")
  if (providerName !== undefined && (typeof providerName !== "string" || providerName === "")) {
    throw new Error(`buildCompressMessages：providerName 必须是当前 provider 名（非空字符串）或 undefined（不可得），无默认——实收 ${JSON.stringify(providerName)}`)
  }
  if (spec === undefined) {
    throw new Error("buildCompressMessages：spec 必填（当下 provider 的 spec，无默认）——未声明族传 null，省略不是「未声明」")
  }
  if (typeof thinkingMode !== "boolean") {
    throw new Error(`buildCompressMessages：thinkingMode 必填且必须是布尔值——实收 ${JSON.stringify(thinkingMode)}`)
  }
  if (typeof toolsDeclared !== "boolean") {
    throw new Error(`buildCompressMessages：toolsDeclared 必填且必须是布尔值——实收 ${JSON.stringify(toolsDeclared)}`)
  }
  if (previousSummary !== null && typeof previousSummary !== "string") {
    const got = previousSummary === undefined ? "undefined（缺传）" : Array.isArray(previousSummary) ? "array" : typeof previousSummary
    throw new Error(`buildCompressMessages：previousSummary 必填（string | null，无默认）——上一次摘要全文由调用点给，首次压缩传 null；实收 ${got}`)
  }
  const messages = []
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt }) // 缺省（undefined）/ 空串 ⇒ 不带头（退化面 1）
  // 累积内容段 C（如已加载技能）：排在 system 之后、压缩摘要之前，与 assembleRequestMessages 严格同序。
  for (const entry of Array.isArray(prefixExtras?.retained) ? prefixExtras.retained : []) {
    if (entry?.message) messages.push(entry.message)
  }
  // 上一次摘要：紧跟 `system`（及 C 段）、在被摘要的中段之前（§6.2 位置，需求 §4 定死）。
  if (previousSummary !== null) messages.push({ role: "user", content: previousSummary })
  const { messages: middle, reading } = quarantineForeignOrigin(history.slice(0, tailStart), { providerName, spec, thinkingMode, toolsDeclared })
  const sessionHead = typeof prefixExtras?.sessionHead === "string" && prefixExtras.sessionHead ? prefixExtras.sessionHead : ""
  const turnBlock = typeof prefixExtras?.turnBlock === "string" && prefixExtras.turnBlock ? prefixExtras.turnBlock : ""
  const headAt = sessionHead ? middle.findIndex(isSessionHeadAnchor) : -1
  // 仅当完整 `history` 的最后一条 `user` 消息本身落入被摘要中段 `0..tailStart-1` 时才贴 `turnBlock`
  // （如收尾蒸馏或单轮超长压缩）；常规多轮压缩里末条 `user` 在 `tail` 中，不得误贴到中段旧 `user` 上。
  const fullTurnIdx = turnBlock ? history.findLastIndex((m) => m?.role === "user") : -1
  const fullTurnMsg = fullTurnIdx >= 0 && fullTurnIdx < tailStart ? history[fullTurnIdx] : null
  const turnAt = fullTurnMsg ? middle.lastIndexOf(fullTurnMsg) : -1
  for (let i = 0; i < middle.length; i++) {
    const m = middle[i]
    if (i !== headAt && i !== turnAt) { messages.push(m); continue }
    messages.push({
      ...m,
      content: appendBlock(appendBlock(m.content, i === headAt ? sessionHead : ""), i === turnAt ? turnBlock : ""),
    })
  }
  messages.push({ role: "user", content: instruction })
  logOriginQuarantine({ site: "compress-form", providerName, reading })
  return messages
}
