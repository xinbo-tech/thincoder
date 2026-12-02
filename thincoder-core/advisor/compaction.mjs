/**
 * advisor/compaction.mjs — advisor review support (split out of advisor/run.mjs,
 * 第 11 批 — run.mjs was 498/500 硬帽): context trimming + the review's resource
 * limits + the terminal-state guards + the review-text assembler.
 *
 * estimateTokens / compactMessages moved VERBATIM (the only edit is the `pinned`
 * re-attach — F13/`ADVISOR-GUARDS.md §2` #3); renderTimeline lives here too — it assembles the
 * timeline and shapes the report through `stripProcessNarration` (`ADVISOR-CONVERGENCE.md` §4.4),
 * so the tail GENERATOR and the tail CLASSIFIER stay in one file with the assembler they
 * feed (`ADVISOR-GUARDS.md §1` 谓词 ↔ §4 结构化尾——同族单源)。拆分线 = 行数硬帽实测（见批次档 §5）。
 * advisor-loop-split 批：loop 的压缩检查点归位本档（`compactContextIfNeeded`——`context_limit` 尾串生成点同迁；时间线面 ⇒ `advisor/timeline.mjs`）。
 */

import { policyBudget } from "../config.mjs" // 预算派生单源（`providerSpec` ∥ `outputReserve` ∥ `usableWindow` 都经 `budgetOf` 这一处合流）；`policyBudget` = 主链同一个出口（有效窗口 + `threshold`），评审席不自带比例
// B4（群 B 批，ADVISOR-GUARDS.md §9——F32）：CJK 加权单源（provider/rate.mjs 叶子向无环）
import { estimateText } from "../provider/rate.mjs"

export const MAX_ADVISOR_TURNS = 100
// NOTE: prompts/advisor-round{1,2,3}.md encourage the model to finish within
// ~30 tool turns — a prompt-level efficiency target, DISTINCT from the
// 100-turn mechanical hard cap (MAX_ADVISOR_TURNS above; pure runaway-loop
// guard). They serve different purposes; do NOT synchronize them.

// Context window limits
// 上下文预算（第 25 批——120K 硬编码退场）：预算跟随评审模型窗口（providerSpec：
// 模型规格表 × provider 级 context 覆盖）**扣完成预留**（2026-10-06 裁定——预留坐在窗口里 ⇒
// 压缩先行、不判死；基数 = 可用窗口，见 advisorContextBudget）。头寸用途 = chars/4 估算误差 +
// 响应/协议开销（内存不构成约束——`ADVISOR-GUARDS.md §8`）；判死线 = 物理上限，服务端窗口约束不变。
//
// 2026-11-30 用户裁定「一个窗口只能有一条压缩线」：原 `CONTEXT_LIMIT_RATIO` / `COMPACT_TRIGGER_RATIO`
// 两颗 0.8 退役（第 25 批把 120K 硬编码换成跟随模型窗口时原样留下的「既有关系零改」——既非裁定、
// 也无测试，结果是同一模型在主会话 559,718 才压、在评审席 425,328 就压）。两个数现在直接取
// `policyBudget`：判死线 = `limit`、压缩触发 = `threshold`，与主链逐位相同。

/** 评审上下文预算（纯函数——两档阈值可机测；provider 为 null 时退化默认规格）。
 *  **与主链同一组数**：两个出口都取 `policyBudget(provider)`（`window-policy.mjs` 单源，
 *  `CONTEXT-COMPACTION.md` §2.2）——`limit` = 窗口 − 完成预留 = 物理上限，`compactAt` = 主链压缩线。
 *  基数 = **可用窗口 = 窗口 − 完成预留**（#975／用户 2026-10-06 裁定——预留坐在窗口里 ⇒
 *  先压缩、不许 provider 先拒：provider 口径 = 输入 + max_tokens ≤ 窗口；预留 = `outputReserve`）。
 *  派生链没有无解格（`reserve` 已封在半窗以下），`limit` 恒为正，评审面按正常预算判。 */
export function advisorContextBudget(provider, settings) {
  const { limit, threshold } = policyBudget(provider, undefined, undefined, settings)
  return { limit, compactAt: threshold }
}

export const TOOL_TIMEOUT_MS = 30_000 // single tool timeout
export const REVIEW_TIMEOUT_MS = 600_000 // whole review timeout (10 minutes)
export const MAX_RESULT_CHARS = 64 * 1024 // tool result truncation (line-aware; 64K, aligned with main offload limit)
const MAX_KEY_FILES_IN_COMPACTION = 5 // files named in the compaction summary

/** Estimate token count from messages（B4——群 B 批 ADVISOR-GUARDS.md §9：扁平 chars/4 改 `estimateText`
 *  加权式——ASCII/4 + 非 ASCII/1；纯 ASCII 与旧式逐值相等；CJK 低估 ~3-4× 修正；
 *  walker（content / tool_calls 两源）与计数口径零改）。 */
export function estimateTokens(messages) {
  return messages.reduce((sum, msg) => {
    const content = typeof msg.content === "string" ? msg.content : JSON.stringify(msg.content || "")
    const toolCalls = msg.tool_calls ? JSON.stringify(msg.tool_calls) : ""
    return sum + estimateText(content + toolCalls)
  }, 0)
}

/** Compact early messages when context grows too large — LOCAL trimming only
 *  (no LLM summarization). MUTATES in place (splice) so the caller's array
 *  reference stays valid — a reassignment would leave the caller's logging
 *  (tool-call count, token estimate) reading a stale array. */
export function compactMessages(messages, pinned = null) {
  // Keep: system prompt, last 20 messages (≈ 10 assistant+tool exchanges),
  // user message — the rest is summarized.
  if (messages.length <= 20) return

  const system = messages[0]
  const recent = messages.slice(-20)
  const old = messages.slice(1, -20)

  // Count actual tool messages (old.length counts user/assistant rows too)
  const toolCount = old.filter((m) => m.role === "tool").length
  const keyFiles = old
    .filter((m) => m.role === "tool")
    .map((m) => m.content?.split("\n")[0]?.slice(0, 50)) // first line of tool results typically names the file that was read/grepped
    .filter(Boolean)
    .slice(0, MAX_KEY_FILES_IN_COMPACTION)
  const filesPart = keyFiles.length > 0 ? ` Key files examined: ${keyFiles.join(", ")}` : ""
  const summary = `Earlier exploration: ${toolCount} tool calls completed.${filesPart}`

  // F13（第 11 批 · `ADVISOR-GUARDS.md §2` #3）：压缩丢掉的正是**首条 user 消息**（评审简报，含 token）——
  // pinned 由评审参数构建（非模型输出），在本次压缩动作内作为一条 user 消息重挂（幂等可读：
  // 重复压缩允许重复挂回，不做存在性判定）。
  const pin = pinned ? [{ role: "user", content: pinned }] : []
  messages.splice(0, messages.length,
    system,
    { role: "user", content: `[Context compacted] ${summary}` },
    ...pin,
    ...recent)
}

/** 压缩检查点（自 advisor/loop.mjs 迁出——advisor-loop-split 批）：超 `budget.compactAt` ⇒ `onText` 通知 +
 *  `compactMessages` 原地重写（F13 pinned 重挂随它）；重写后仍超 `budget.limit` ⇒ 返回上下文超限尾串
 *  （调用点收尾——`context_limit` 生成点），否则 `null`。 */
export function compactContextIfNeeded(messages, budget, pinned, onText) {
  // Check context window and compact if needed
  const currentTokens = estimateTokens(messages)
  if (currentTokens > budget.compactAt) {
    onText(`\n[Context compacted: ${currentTokens} tokens → reducing to fit window]\n`)
    compactMessages(messages, pinned)
    if (estimateTokens(messages) > budget.limit) {
      // Report the POST-compaction count — the pre-compaction currentTokens
      // is stale by the time compaction has run.
      return `Advisor: context window limit reached (${estimateTokens(messages)} tokens). Review incomplete — too many tool calls. Try a narrower scope.`
    }
  }
  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// 不完整判定族（A / F16 共用单谓词——`ADVISOR-GUARDS.md §1`；六 kind = 宿主尾族）
// ─────────────────────────────────────────────────────────────────────────────

/** 宿主尾族六 kind 的块首行逐字前缀（`ADVISOR-GUARDS.md §1` 表）。变量段（token 数 / 秒数 / 工具轮数）
 *  不入前缀——取各尾的固定字面部分；`review_failed` = run.mjs catch 的字符串 resolve
 *  形态（不 throw）；`context_limit` 生成点 = 本档 `compactContextIfNeeded`，其余四条 = renderTimeline 尾（loop.mjs）。 */
const ADVISOR_INCOMPLETE_PREFIXES = [
  ["context_limit", "Advisor: context window limit"],
  ["turn_cap", "Advisor: stopped after"],
  ["timeout", "Advisor: review timeout"],
  ["empty", "Advisor: empty response"],
  ["interrupted", "Advisor: interrupted."],
  ["review_failed", "Advisor: review failed"],
]

/** 单谓词（三消费点同源：design 结算 / code 完成守卫 / 报告提示）——**块首行扫描**（按空行
 *  分块，逐块取首行 trim 后测前缀；时间线与尾以空行相接，六条尾均以块首行形态落地）。
 *  负向精度（`ADVISOR-GUARDS.md §1` 修正轮）：引文中同串的**非块首形态**（围栏内行 / 表格行 / 引用行）不判
 *  incomplete；块首裸行引用同串的残余误报方向安全（fail-closed——多付一轮重跑，如实登记）。
 *  @returns {string|null} kind 或 null */
export function advisorIncompleteMarker(text) {
  for (const block of String(text ?? "").split(/\n\s*\n/)) {
    const first = block.split("\n").find((l) => l.trim() !== "")
    if (!first) continue
    const line = first.trim()
    for (const [kind, prefix] of ADVISOR_INCOMPLETE_PREFIXES) {
      if (line.startsWith(prefix)) return kind
    }
  }
  return null
}

// ─────────────────────────────────────────────────────────────────────────────
// 预算提示 + 结构化超时尾（D / F15——`ADVISOR-GUARDS.md §4` #2/#3）
// ─────────────────────────────────────────────────────────────────────────────

/** 0.75 一次性预算提示判定（纯函数——阈值两侧可机测；每场评审至多一次）。 */
export function shouldBudgetNudge(elapsedMs, budgetMs, nudged) {
  return !nudged && Number.isFinite(budgetMs) && budgetMs > 0 && elapsedMs >= budgetMs * 0.75
}

/** 预算提示文案（逐字——`ADVISOR-GUARDS.md §4` #2；由循环注入一条 user 消息）。 */
export function budgetNudgeText(elapsedMs, budgetMs) {
  const secs = (ms) => Math.round(ms / 100) / 10
  const pct = Math.round((elapsedMs / budgetMs) * 100)
  return `⏳ review budget: ~${pct}% consumed (${secs(elapsedMs)}s of ${secs(budgetMs)}s). Converge now: emit your findings table for the evidence you have verified, mark anything you could not verify explicitly as \`unverified\` (unverified evidence must not support a pass), and emit your verdict line.`
}

/** 结构化超时尾（`ADVISOR-GUARDS.md §4` #3）：族前缀 `Advisor: review timeout after {S}s.` 逐字保持
 *  （判定族字面依赖）；其后 = 机读统计（rounds / tool calls / review text produced）
 *  + 可执行恢复指引（narrower scope / 调预算）。 */
export function timeoutTail(timeoutMs, rounds, toolCalls, producedText) {
  const s = Math.round(timeoutMs / 1000)
  return [
    `Advisor: review timeout after ${s}s. Review incomplete — the wall-clock budget was exhausted; partial findings (if any) are above.`,
    `- rounds: ${rounds} · tool calls: ${toolCalls} · review text produced: ${producedText ? "yes" : "no"}`,
    `- budget: ${s}s (agent.advisor.timeoutMs) — re-run with a narrower scope (split the review across fewer documents) or raise the budget.`,
  ].join("\n")
}

// ─────────────────────────────────────────────────────────────────────────────
// 评审文本装配（loop 的尾经此与时间线合流——与尾族同文件：生成 / 判定 / 装配单源）
// ─────────────────────────────────────────────────────────────────────────────

// The live "[thinking…]" wait indicator shares its exact text with the TUI
// cleanup regex (agent-turn.mjs strips it before flushing to history) — keep
// them in lockstep.
export const ADVISOR_THINKING_PLACEHOLDER = "\n[thinking…]\n"

/** 结论锚点（闭集——`ADVISOR-CONVERGENCE.md` §4.4）：行首 `|`（结论表头行）· 行首 `VERDICT:`（判词行）·
 *  宿主尾族前缀。宿主尾前缀表复用 `ADVISOR_INCOMPLETE_PREFIXES`（不另立第二份）。 */
function isConclusionAnchor(line) {
  if (line.startsWith("|")) return true
  if (line.startsWith("VERDICT:")) return true
  return ADVISOR_INCOMPLETE_PREFIXES.some(([, prefix]) => line.startsWith(prefix))
}

/**
 * 报告定形（`ADVISOR-CONVERGENCE.md` §4.4）：剥掉首个结论锚点之前的过程流水，报告自锚点起原文返回
 * （去尾空白）；锚点就在首行或整篇无锚点 ⇒ 原样返回——没有可锚的结论就不猜切口。
 * 锚点按行扫描、围栏内的行不参与、且只在块首行成立（首行或上一行为空行）。纯函数、零状态；
 * 宿主在定形之后追加的文案不过这一关（只剥一次）。
 * @param {string} report — 装配器合流后的报告正文
 * @returns {string} 定形后的报告正文
 */
export function stripProcessNarration(report) {
  const text = String(report ?? "")
  const lines = text.split("\n")
  let fenced = false
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith("```")) { fenced = !fenced; continue }
    if (fenced || (i > 0 && lines[i - 1].trim() !== "")) continue
    if (!isConclusionAnchor(lines[i])) continue
    return i === 0 ? text : lines.slice(i).join("\n").trimEnd()
  }
  return text
}

/**
 * Render the ordered review timeline and define the report: thinking / tool
 * progress / final text are assembled in emission order, then
 * `stripProcessNarration` drops everything before the first conclusion anchor,
 * so the report handed to the digest and the tool receipt carries the
 * conclusion face only (`ADVISOR-CONVERGENCE.md` §4.4). The live "[thinking…]"
 * placeholder is stripped (wait indicator, not content).
 */
export function renderTimeline(timeline, tail = "") {
  const body = timeline
    .map((b) => b.text.replaceAll(ADVISOR_THINKING_PLACEHOLDER, "").trim())
    .filter(Boolean)
    .join("\n\n")
  return stripProcessNarration([body, tail].filter(Boolean).join("\n\n"))
}
