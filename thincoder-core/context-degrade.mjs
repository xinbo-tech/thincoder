/**
 * context-degrade.mjs — 确定性降级面（无 LLM 的有损收缩 · 自 `context.mjs` 迁出 · 2026-10-01 core 拆分批 #755 ∥ #786）。
 * 内容 = `pruneStub` ∥ `pruneStaleToolOutputs`（F-CC3 陈旧工具输出清理）∥ `OVERSIZE_CONTENT_LIMIT` ∥
 * `shrinkOversized`（splitHistory 无中间段时的单条超限收缩）——迁出块逐字。
 * 原档 `context.mjs` 经 `export { … } from` 转口保名（消费面 / 单元测试档 import 面零改）；
 * 跨档被引的原私有面（`shrinkOversized`）补 `export` 关键字。
 *
 * 2026-11-17（机读线按轮嵌套 · `docs/core/design/CONTEXT-COMPACTION.md` §1.1「读面」）：两处编辑都量在
 * 拍平视图上、写在结构上——`retentionWindowStart` 给的是位置 `{ turn, msg }`，本档换算一次拍平下标；
 * 命中项直接改那一轮自己的内层元素（外层数组与内层数组的引用都不换）。
 */
import { collectStaleToolOutputs, contextUsage, estimateTokens, rebaseMeasured, tokenRatioOf } from "./token-window.mjs"
// 保护尾跟着**有效窗口**走（`CONTEXT-COMPACTION.md` §2.1 / §4）：档位自 agent 现取，不靠参数透传。
import { resolveWorkMode } from "./config.mjs"
// 保留窗起点（#2431）：prune 的合格集与压缩同一个切点——保留窗内那几轮的工具输出不被选中（§1.2）。
import { retentionWindowStart } from "./agent/turn-projection.mjs"
// 拍平投影与两向换算（写面单点档）：本档只读投影、只改结构。
import { flattenHistory, flatIndexOf } from "./context-push.mjs"

/** prune stub 逐字（§6.16.3）：只给「已清理 + 原长度 + 重跑路径」——prune 是**删**不是摘要，不声称可复原。 */
const pruneStub = (chars) => `[pruned: stale tool output dropped (${chars} chars) — re-run the tool if you need it again.]`

/** 保留窗起点 → 拍平下标（取不到 ⇒ 拍平条数 = 不收紧）。 */
function protectFromOf(agent, flat) {
  const pos = retentionWindowStart(agent)
  return pos ? flatIndexOf(agent.history, pos) : flat.length
}

/** 实测基线覆盖到的拍平下标（`_usageAt` 位置之后的消息从没被量过，减它们就是减错账）。 */
function measuredEndOf(agent, flat) {
  return agent?._usageAt ? flatIndexOf(agent.history, agent._usageAt) : flat.length
}

/**
 * 陈旧工具输出清理（F-CC3 · §6.16.3）：合格集 = `token-window.mjs` 单源（保护尾外 ∧ `role:"tool"` ∧ ≥ 门槛）；
 * 命中项**原位换「内容」**（该轮内层那个元素换成 `{ ...m, content: stub }`——外层数组引用、内层条数、
 * 顺序、`tool_call_id` 全不变 ⇒ 配对**结构上不可能被拆**）。记录面零改（copy-on-write：消息对象与人读线共享）。
 * 基线按 §3.1 **重定，不归零**：原位替换 ⇒ `_usageAt` 位置原样，`_lastPromptTokens` 只扣那一截的估算差。
 * `fixedOverhead` ∥ `ratio` 的来处 = §2.3 表（`contextUsage(agent, agent._ctxBasis?.overhead ?? {}).fixed − .compactionSummary` ·
 * `tokenRatioOf(agent)`）——非对话面的底数只有 `fixed − compactionSummary` 一个。
 * @returns {{pruned:number, freed:number, candidates:number, tailKept:number, belowMin:number}}
 */
export function pruneStaleToolOutputs(agent) {
  const flat = flattenHistory(agent.history)
  // 非对话面底数 = `fixed − compactionSummary`（§2.3 表）：与压缩链、`post` 同一个测度。
  const usage = contextUsage(agent, agent?._ctxBasis?.overhead ?? {})
  const stale = collectStaleToolOutputs(
    flat, agent.provider, resolveWorkMode(agent.config?.agent), protectFromOf(agent, flat),
    usage.fixed - usage.compactionSummary, tokenRatioOf(agent),
  )
  const counts = {
    pruned: stale.indexes.length,
    freed: stale.tokens,
    candidates: stale.candidates,
    tailKept: stale.tailKept,
    belowMin: stale.belowMin,
  }
  if (counts.pruned === 0) return counts
  const measuredEnd = measuredEndOf(agent, flat)
  const hits = new Set(stale.indexes)
  let estBefore = 0
  let estAfter = 0
  let at = 0
  for (const turn of agent.history) {
    const messages = Array.isArray(turn?.messages) ? turn.messages : []
    for (let k = 0; k < messages.length; k++, at++) {
      if (!hits.has(at)) continue
      const m = messages[k]
      const before = at < measuredEnd ? estimateTokens([m]) : 0
      // 多模态 tool 结果（content 数组）整体替换为 stub ⇒ 图像 part 丢弃（不可再取——prune 是删；回执只给重跑路径）
      const chars = typeof m.content === "string" ? m.content.length : JSON.stringify(m.content ?? "").length
      messages[k] = { ...m, content: pruneStub(chars) }
      if (at < measuredEnd) {
        estBefore += before
        estAfter += estimateTokens([messages[k]])
      }
    }
  }
  rebaseMeasured(agent, estBefore, estAfter, { inPlace: true })
  return counts
}

/** Hard truncation limit for a single message body: when exceeded and the splitter can't find a middle section, truncate to a stub (prevents one giant message from blocking compaction) */
const OVERSIZE_CONTENT_LIMIT = 8_000

/**
 * Deterministic shrinking: last resort when splitHistory can't find a middle section (history too short) but threshold is exceeded. No LLM call.
 * Truncates user/tool message bodies exceeding OVERSIZE_CONTENT_LIMIT to a stub (keeps head + tail);
 * does not touch reasoning_content (DeepSeek/Kimi echo protocol) or tool_calls pairing structure — no protocol 400
 * risk from this path (this module's echo-safety face is `applyCompression`: the compaction summary now rides
 * `agent._inject` and never lands on the machine line — D-CC18, 2026-09-16 batch).
 * Only called after compressIfNeeded determines threshold is exceeded. Returns whether any message was truncated.
 *
 * 射程止于保留窗起点之前（`CONTEXT-COMPACTION.md` §1.1 ∥ §4）：`retentionWindowStart(agent)` 之后的
 * 消息一条不改——保留窗承诺的那两轮工具过程原文逐字留着。取不到起点（等于拍平条数）时等于不收紧。
 * 代价写明：那一轮离开前，一条超大消息可能让压缩无事可做，由越窗守卫如实报错（§4 的已知边界）。
 */
export function shrinkOversized(agent, limit = OVERSIZE_CONTENT_LIMIT) {
  const flat = flattenHistory(agent.history)
  const protectFrom = protectFromOf(agent, flat)
  let shrunk = false
  const measuredEnd = measuredEndOf(agent, flat)
  let estBefore = 0
  let estAfter = 0
  // Copy-on-write: replace only truncated entries. pushReal stores the SAME
  // message object in both `agent.history` (machine line) and `agent._fullHistory` (human/persistence
  // line), so in-place `m.content = ...` would ALSO truncate the never-compacted human line and lose
  // the original pasted content on session persist (session.mjs persists _fullHistory). VS Code port
  // already copies (`history.map(m => ({ ...m }))`); this brings CLI to parity.
  let at = 0
  for (const turn of agent.history) {
    const messages = Array.isArray(turn?.messages) ? turn.messages : []
    for (let k = 0; k < messages.length; k++, at++) {
      if (at >= protectFrom) continue
      const m = messages[k]
      if ((m.role !== "user" && m.role !== "tool") || typeof m.content !== "string") continue
      if (m.content.length <= limit) continue
      // Truncate keeping head + tail, insert stub in between; keepHead/keepTail proportional but not exceeding 50%/25% of limit
      const keepHead = Math.min(Math.floor(limit * 0.5), 4000)
      const keepTail = Math.min(Math.floor(limit * 0.25), 2000)
      shrunk = true
      const truncated = {
        ...m,
        content:
          m.content.slice(0, keepHead) +
          `\n[... ${m.content.length - keepHead - keepTail} chars truncated — single message too large for context window ...]\n` +
          m.content.slice(-keepTail),
      }
      if (at < measuredEnd) {
        estBefore += estimateTokens([m])
        estAfter += estimateTokens([truncated])
      }
      messages[k] = truncated
    }
  }
  if (shrunk) {
    // 基线按 §3.1 **重定，不归零**：截断是原位替换（内层条数与顺序不变）⇒ `_usageAt` 位置原样。
    rebaseMeasured(agent, estBefore, estAfter, { inPlace: true })
  }
  return shrunk
}