/**
 * context.mjs — Context management and compaction
 * When no measured token count is available, use estimation as fallback (ASCII/4 + non-ASCII/1, no tokenizer dependency).
 * When a measured value exists (response usage.prompt_tokens), trust it — estimation underestimates CJK by 3-4x and relying solely on it may never trigger compaction.
 * Compaction strategy: summarize everything before the tail into one LLM summary, keep the latest N messages verbatim.
 * NOTE: no dedicated head is kept (KEEP_HEAD = 0) — in multi-task sessions the earliest messages are
 * typically a COMPLETED earlier task; preserving them verbatim anchored the model's attention on stale
 * work after compaction. The earliest messages now go into the summary (which distinguishes completed
 * vs in-progress work), so the post-compaction context anchors on the current task (recent tail) only.
 *
 * 2026-09-21（context-tool 批 · CONTEXT-COMPACTION.md §6.16.8）：计量 / 尾族 / 切分三族**逐字迁出** `token-window.mjs`（495 → ≈428——硬限 500 内）；`estimateTokens` 经本档**再导出**保既有 import 面；新增面 = 模型主动压缩接线（`force` / `focus` + 焦点块 + anchor）与 prune 应用面。
 */

import { chat } from "./provider/index.mjs"
import { buildCompressMessages } from "./compress-form.mjs"
import { contextUsage, estimateTokens, keepTailSize, splitHistory, COMPACTION_SUMMARY_TOKEN_ESTIMATE, rebaseMeasured, tailBudgetTokens, tokenRatioOf } from "./token-window.mjs"
// 写面单点（机器线按轮嵌套）：压缩只做结构编辑，消息怎么进线归 `context-push.mjs`；三段回注住 A 段格位。
import { flattenHistory, flatIndexOf, positionOf, setInject, turnBlockOf } from "./context-push.mjs"
// 会话头块的两个单点（`CONTEXT-COMPACTION.md` §1.1「会话头块」）：写入方 = `pushSessionHeadBlock`，
// 大纲正文 = `sessionOutlineOf`。压缩是本批的第二个刷新点——切走第一条真实用户消息所在轮之后重算一次，
// 下一次装配就贴到压缩边界后的新锚点上。
import { pushSessionHeadBlock, sessionOutlineOf } from "./agent/setup-reminders.mjs"
import { syncPlanSlot } from "./agent-tools/plan.mjs"
// 降级留痕（头块写入失败那一支）——核日志单一通道。
import { logEvent } from "./log.mjs"
// 压缩后回注的工作状态块（§6.1「工作状态的找回」）：块怎么生成住 `compaction-work-state.mjs`；
// 本档只负责「注在哪」——三段回注的唯一落点是下面的 `reinjectAfterCompaction`。
import { collectWorkStateHintPaths, workStateBlock } from "./compaction-work-state.mjs"
import { pruneStaleToolOutputs, shrinkOversized } from "./context-degrade.mjs"
// 固定开销越线判据的另一半（#2398）：`limit` 单源 = `policyBudget`（有效窗口——与守卫面同一个数）。
import { policyBudget } from "./config.mjs"
// 覆盖条数（#2399）：按切点算——一层元素全在切点之前才算覆盖，一轮被切开不记（单源 = `turn-projection.mjs`）。
// 保留窗起点（#2431）：`splitHistory` 的必填第四参——切点一处收紧，压缩与 prune 同源受益（§1.2）。
import { coveredTurnCount, retentionWindowStart } from "./agent/turn-projection.mjs"
// 压缩请求形的来源面（AGENT-LOOP.md §5.5.4 读（压缩 ∥ 蒸馏请求）行）：当前 provider 的 spec 由调用点解出——
// `specForModel(agent.provider?.model)` 与本档其它 spec 读面同源，不另写族别表。
import { specForModel } from "./model-specs.mjs"
import { isThinkingRequest } from "./think-off.mjs"


/**
 * 保留窗起点 → `splitHistory` 的第四参（拍平下标）。
 * 起点按外层轮元素位置取（`{ turn, msg }`）；取不到（轮元素不足窗宽）⇒ 传拍平条数 = 不收紧。
 * 整数守卫在 `splitHistory` 里，本函数只做一次两向换算。
 */
function protectFromOf(agent, flat) {
  const pos = retentionWindowStart(agent)
  return pos ? flatIndexOf(agent.history, pos) : flat.length
}

export const SUMMARIZE_PROMPT = `The conversation above is our work log so far — summarize it into a compact summary for use as context in the ongoing conversation.
Requirements:
- Write in first person, present tense — these are "my" handover notes, continuing my own train of thought
- Most important: preserve design decisions and their reasons — architecture choices, API contracts, naming conventions, trade-off rationale. These are the anchors the subsequent code must not deviate from
- Preserve the user's explicit constraints as their own bullet, quoting the user's own words: forbidden scopes (what the user said not to do or not to touch), allowed scopes (what the user explicitly permitted), priority order (what the user said to do first), and deferred items (what the user said to postpone). Do not rewrite them as design decisions and do not fold them into unresolved issues
- Distinguish COMPLETED vs IN-PROGRESS work: completed tasks get a ONE-LINE recap each (what was done, key outcome); spend the detail budget on unresolved issues, next steps, and the CURRENT task
- The user's most recent request defines the current task — anchor on it. Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity
- My previous handover note is attached above as a message of its own. When it is attached, fold its facts into this new note and produce ONE merged summary covering everything compacted so far: no fact from it may be dropped, and the old note is not repeated beside the new one. The note is not one of those earlier requests — what is still live in it must survive, and "completed ⇒ one-line recap" applies only to work that is actually finished
- Explicitly list FILES CHANGED: every modified file path plus a one-line "why" — so post-compaction work can re-locate what was edited and where
- Explicitly list UNRESOLVED ISSUES / TODOs: anything still open plus the next steps — so post-compaction recovery knows where to resume
- Drop: pleasantries, repetition, fine-grained tool output details
- Honestly mark uncertain items: anything not actually verified must say "unverified"; do not present guesses as facts
- Use bullet-point output. Stay under ~1K tokens (≈1000 Chinese chars / 4000 ASCII chars) — a hard target. An oversized summary wastes window and dilutes the tail; the old unbounded-length guidance is deprecated. When over budget, trim in this order: completed recaps to one line; FILES CHANGED why-notes to bare paths; in-progress prose tightened. NEVER cut design anchors, UNRESOLVED ISSUES/TODOs, or user constraints — recovery depends on them.
`

// 压缩摘要的估算（可达性门的 `compactionSummary` 项 ∥ §4 减法链的末项）住 `token-window.mjs` 的
// `COMPACTION_SUMMARY_TOKEN_ESTIMATE`——尾预算也要用它，而本档 import 那一档（反向就会成环）。
// 压缩摘要的文本就是摘要正文本身（§6.1）——本档不为它拼任何固定文本；回声明占位已退场，本值不再为它留预算。
// 残余方向：真实摘要超 1K 时本值低估 `post`（门可能放行一次压不到线下的压缩），不会反向误拦——守卫面仍抛三实数。
// 压完之后任务表回注、plan 提醒与工作状态块住 `_inject` 的三个格，会话头块住 `agent._sessionHead`——
// 它们不靠本值计，而在 `fixed` 里（§2.5 六项之一）。

/** Task re-injection reminder prefix (after compaction, clear old versions from history first for a single source of truth) */
const TASK_REINJECT_PREFIX = "[System reminder: your current task list after compaction:"

/** Truncation fallback summary (deterministic discard, no LLM call — §5.1 第 ⑥ 步) */
const FALLBACK_COMPACTION_SUMMARY =
  "[Context was truncated because summarization failed. " +
  "The middle portion of earlier work was dropped WITHOUT a summary. " +
  "Re-verify any state you need with tools before relying on it.]\n\n"

/**
 * focus 指令块（F-CC2 · §6.16.2）：模型主动压缩时追加在摘要指令**尾段**——摘要按它加权取舍。`anchor` = task/goal 状态行；
 * `anchor == null`（无 task 且无 goal）⇒ **anchor 段省略**，focus 正文恒保留（不产空标题）。
 */
const focusBlock = (focus, anchor) =>
  `\n\nThis compaction happens at my own request and is weighted toward the work coming next:\n${focus}\n\n` +
  `Keep what that work needs at full fidelity — files, decisions, constraints, open threads; compress ` +
  `everything else harder.` +
  (anchor ? ` Current task/goal state (attached automatically):\n${anchor}` : "")

/**
 * anchor 取值（§6.16.2「自动附任务 / 目标（F-CC2 明文）」）：取值源 = **工具面单源**——`task` / `goal` 工具写入的
 * `agent.tasks` / `agent.goal`，不新增第二份状态；行格式沿用既有任务重注入形态（`- [status] title` + goal 一行）。两者皆空 ⇒ null（anchor 段整体省略）。
 */
function anchorText(agent) {
  const lines = []
  const g = agent?.goal
  if (g?.condition) lines.push(`- goal [${g.status}] ${g.condition}`)
  for (const t of agent?.tasks ?? []) lines.push(`- [${t.status}] ${t.title}`)
  return lines.length > 0 ? lines.join("\n") : null
}

/**
 * 压缩后三段回注的**唯一落点**（CONTEXT-COMPACTION.md §6.1「注在哪里」）：顺序写死为
 * 「任务表 → plan 提醒 → 工作状态块」，各写 A 段自己那一格。
 * 三个格位写即覆盖旧值——**不再扫线摘旧版本**：任务表 / plan 提示 / 工作状态块都不是线上消息（§1.1 注入三段）。
 * `null` 或空串 ⇒ 该格清空（没有值的状态与「这一格从来没过」在装配面上同形）。
 * 它不读盘：`workState` 是调用方给的那个值（`applyCompression` 的同名参数），与它同源。
 * @param {object} agent
 * @param {string|null} workState — 已生成的工作状态块；`null` = 台账面读失败 ⇒ 整块不出现
 */
function reinjectAfterCompaction(agent, workState) {
  // `tasks` 按同档既有约定读（`agent/turn-projection.mjs` 的 `buildTurnRecord` 同形）：缺字段的 agent 就是
  // 没有任务表，列表的空值是 `[]`——这不是「读失败」，也不是把失败的门变成成功（`tasks` 不是业务门）。
  // 直接读 `.length` 会让一个缺字段的 agent 在切完线之后抛，而那一步的错会被读成「摘要失败」（见 `applyCompression`）。
  const tasks = Array.isArray(agent.tasks) ? agent.tasks : []
  setInject(agent, "tasks", tasks.length > 0
    ? `${TASK_REINJECT_PREFIX}\n${tasks.map((t) => `- [${t.status}] ${t.title}`).join("\n")}\nContinue from where you left off.]`
    : null)
  syncPlanSlot(agent)
  setInject(agent, "work-state", workState)
}

/**
 * 按结构切一刀（§1.1「压缩的切点」）：`from` 之前的轮元素整条移出外层，`to` 之前的消息进摘要，
 * `(to.turn, to.msg)` 起的原文原样留下。`from.turn === to.turn` 时同一轮里切两刀（头段与尾段各留一段）。
 * 切完为空的轮元素整条丢掉——一轮的消息全离开机读线时，它的轮元素就移出外层。
 */
function cutTurns(history, from, to) {
  const out = []
  for (let t = 0; t < history.length; t++) {
    const messages = Array.isArray(history[t]?.messages) ? history[t].messages : []
    let kept
    if (t < from.turn || t > to.turn) kept = messages
    else if (t === to.turn) kept = [...(t === from.turn ? messages.slice(0, from.msg) : []), ...messages.slice(to.msg)]
    else if (t === from.turn) kept = messages.slice(0, from.msg)
    else kept = []
    if (kept.length > 0) out.push({ messages: kept })
  }
  return out
}

/**
 * 摘要支与丢弃支共用的 `workState` 契约（§6.1「契约」）：必填、无默认。
 * 默认值等于替调用方决定「这一格要不要指针」——与「压缩面一处拼装」相反；缺传当场抛并点名该参数。
 */
function assertWorkState(fnName, workState) {
  if (workState !== null && typeof workState !== "string") {
    const got = workState === undefined ? "undefined（缺传）" : Array.isArray(workState) ? "array" : typeof workState
    throw new Error(`${fnName}：workState 必填（string | null，无默认）——压缩后回注的工作状态块由调用方给，实收 ${got}`)
  }
}

/**
 * 两个压缩出口共用的 `outline` 契约（§1.1「会话头块」）：必填、无默认，本趟没有大纲就传空串。
 * 它在这里先拦一次，让人读到的错点名 `applyCompression` ∥ `compressFallback` 与 `outline` 本身，
 * 而不是下一层写入方 `pushSessionHeadBlock` 报的同一件事。
 */
function assertOutline(fnName, outline) {
  if (typeof outline !== "string") {
    const got = outline === undefined ? "undefined（缺传）" : Array.isArray(outline) ? "array" : typeof outline
    throw new Error(`${fnName}：outline 必填（string，无默认）——本趟的大纲正文由调用方给，没有就传空串；实收 ${got}`)
  }
}

/** Replace middle with the compaction summary, then re-inject task/plan/work-state pointers (shared by LLM summary and truncation fallback).
 * `outline` = 本次压缩后重建的依赖大纲正文（必填、无默认：没有就传空串——`pushSessionHeadBlock` 据此省掉大纲那两段）。
 * 它由调用方构好传进来，因为本函数是同步的，而大纲要读库与源文件。 */
export function applyCompression(agent, headEnd, tailStart, compactionSummary, workState, outline) {
  assertWorkState("applyCompression", workState)
  assertOutline("applyCompression", outline)
  // 切点 = `{ turn, msg }`（§1.1）：两个整数下标在函数体开头换算一次，此后只碰结构。
  const from = positionOf(agent.history, headEnd)
  const to = positionOf(agent.history, tailStart)
  // 覆盖条数（#2399）：按切点算——该轮元素全在切点之前才算覆盖（一轮被切开不记）。
  const turnsCovered = coveredTurnCount(agent, to)
  // 结构编辑后的实测基线（§3.1「形态」）：压缩是**整段删除**——被摘要覆盖的轮元素整条移出外层，
  // 压缩摘要写 `_compactCheckpoint`、由装配拼进 `_inject` 而不落线，所以线上不存在「中段换成压缩摘要」
  // 的替换：被改的那一段就是整段中段，`estAfter` 取 0。位置落在被移出那一段时 `_usageAt` 落到线头。
  const before = agent.history
  const beforeFlat = flattenHistory(before)
  const measuredEnd = agent._usageAt ? flatIndexOf(before, agent._usageAt) : beforeFlat.length
  const estBefore = estimateTokens(beforeFlat.slice(headEnd, tailStart))
  const estAfter = 0
  // _fullHistory already holds every real message (written at the source via pushReal),
  // so compaction only shrinks the machine line — nothing to preserve here.
  // head is normally empty (KEEP_HEAD = 0): with no dedicated head the summary covers every
  // earlier turn, and the post-compaction context anchors on the current task, not on
  // possibly-completed earlier requests.
  //
  // 压缩摘要不落机读线（§1「压缩摘要的位置」）：它住 `_inject` 的 `compaction-summary` 格，装配时排在对话之前。
  // 合成占位（`COMPACTION_PLACEHOLDER`）随之退场——没有相邻 assistant 要它隔开了；压缩后的首个
  // 非 system 消息因此是累积段或压缩摘要本身，不会是 assistant（原 tail[0] 的角色）。
  agent.history = cutTurns(before, from, to)
  setInject(agent, "compaction-summary", compactionSummary)
  // 三段回注（任务表 → plan 提醒 → 工作状态块）：顺序与落点在 `reinjectAfterCompaction` 一处。
  // 与下面头块同一条纪律：它是压缩后的注入写入，不是压缩本体——它抛了只记一行日志。线已经切完，
  // 此刻把错抛出去会被 `compressIfNeeded` 读成「摘要失败」，再走一遍 `compressFallback`：第二次切同一条线，
  // 并把刚写好的摘要换成降级文本（实测形态 = 第二次切时 `_usageAt` 还停在切前的线上 ⇒ `flatIndexOf: invalid msg …`）。
  try {
    reinjectAfterCompaction(agent, workState)
  } catch (err) {
    logEvent("compaction:reinject-skip", { reason: err?.message ?? String(err) })
  }
  // 会话头块（§1.1「会话头块」）：切完元素、`compaction-summary` 格也已写好——第一条真实用户消息所在轮
  // 刚被切走，重算重存一次，下一次装配就贴到压缩边界后的新锚点上（不叠加第二处：整段替换）。
  // 它是可选注入的写入，不是压缩本体：它抛了只记一行日志——不让一次头块写入失败把一次已成功的压缩
  // 报成摘要失败（那条路会再走一遍 `compressFallback`，把好摘要换成降级摘要）。
  try {
    pushSessionHeadBlock(agent, { outline })
  } catch (err) {
    logEvent("session-head:write-skip", { reason: err?.message ?? String(err) })
  }
  // 压缩成果落内存载体（#2399）：槽保存取它、恢复播种取它（SESSION.md §2 ∥ CONTEXT-COMPACTION.md §6）。
  agent._compactCheckpoint = { compactionSummary, turnsCovered }
  // §3.1 基线重定（结构已定形）：中段被摘要取走，`measuredEnd` 之后的消息从没被量过，故只按身份找
  // 「旧前缀最后一个还在线上的消息」，其后第一个位置就是新的 `_usageAt`。
  rebaseMeasured(agent, estBefore, estAfter, { before, measuredEnd })
}

/**
 * 可达性门（CONTEXT-COMPACTION.md §6.17「压缩触发判据（可达性门）」）：压完之后 `total` 能不能落到阈值之下。
 * `post` 按 §2.5 的同一个测度估：对话面只留 tail、非对话面是 `fixed − compactionSummary` 加压缩摘要预留额。`middle` = 本次会摘掉的
 * 那段（与本次压缩同一次 `splitHistory` 产出）。压缩后 `_lastPromptTokens` 失效 ⇒ 只有估算支可比，故走 estimated 支
 * 并乘同一 `_tokRatio`（与 `contextUsage` 的估算支同尺）。
 * 为什么要有它：非对话面是固定开销、压不掉，把它算进判据左侧会让「固定开销本身逼近阈值」的会话反复触发压缩却
 * 压不出任何东西——每触发一次白付一次摘要请求（台账 `#1833`）。
 */
function postCompactionTotal(agent, usage, middle) {
  const ratio = tokenRatioOf(agent)
  return Math.round((usage.history - estimateTokens(middle) + COMPACTION_SUMMARY_TOKEN_ESTIMATE + (usage.fixed - usage.compactionSummary)) * ratio)
}

/**
 * 压缩切分选点（保留窗优先、容量硬边界兜底）：
 * 1. 先按 `protectFrom`（`keepToolTurns` 保留窗起点）切分，保留窗未超载时完整保护最近 N 轮工具过程；
 * 2. 若保留窗本身吃掉全部中段（如 `history.length === keep` 导致 `protectFrom === 0` → `split === null`），
 *    或只压保留窗之前仍压不回 `threshold`（`post > threshold`），说明保留窗自身已撑爆压缩线；
 *    此时放宽 `protectFrom = flat.length`，按 `keepTail` + `tailBudget` 切分，避免保留窗锁死压缩导致爆窗。
 */
function selectCompactionSplit(agent, flat, keepTail, tailBudget, usage, threshold) {
  const protectFrom = protectFromOf(agent, flat)
  const split = splitHistory(flat, keepTail, tailBudget, protectFrom)
  if (protectFrom >= flat.length) return split
  const blockedByRetention = !split
    || postCompactionTotal(agent, usage, flat.slice(split.headEnd, split.tailStart)) > threshold
  if (!blockedByRetention) return split
  const relaxed = splitHistory(flat, keepTail, tailBudget, flat.length)
  if (!split) return relaxed
  return relaxed && relaxed.tailStart > split.tailStart ? relaxed : split
}

/**
 * 压缩链（`CONTEXT-COMPACTION.md` §5.1）：越线不等于要付一次摘要请求——越线之后先做一次零成本、
 * 确定性的 prune，再重测。裁 → 摘要 → 丢弃，三步串联，每步之后重测，够则停：
 *
 * ```text
 * ① 阈值早退（total ≤ threshold，force 跳过）
 * ② 固定开销越线门（force 跳不过）
 * ③ prune 一次 → 重定基线（§3.1）→ 重测 contextUsage
 * ④ 未 force 且重测后 total ≤ threshold ⇒ 停（零摘要请求）
 * ⑤ splitHistory（尾预算 = §4 的减法链）→ 可达性门 → 摘要请求 → 重测
 * ⑥ 摘要失败，或压后 total 仍 > threshold ⇒ compressFallback（丢弃，零网络）→ 重测
 * ⑦ 压后 total 仍 > limit ⇒ 守卫抛三实数（`enforceContextFit`，本链之外的同一个原子）
 * ```
 *
 * `force` 面也 prune，但不因 prune 就早退，也不因 ④ 就停：`/compact` 与越窗自愈要的是一次真实的压缩动作，
 * prune 只让中段变小、摘要请求更省。第 ③ 步的射程：合格集非空的只有 §7.2 列的那三类状态（已登记轮不足窗宽∥
 * 本批之前的旧槽——消息上没有 `turn` ∥ 窗内那几轮在线上一条不剩）；其余状态下 `tool` 消息全在保留窗内、因而全在保护尾里，prune 返回
 * 0 条——③ 是一步 no-op，常见路径的成本落在 ⑤。
 *
 * 返回是否发生了压缩（摘要成功 ∥ 弃真的发生）。摘要失败一次就走到丢弃，不等连续失败——「一次网络抖动换一个
 * 死会话」正是这条链要避开的结局；只有在丢弃也无中段可丢时才把那个错抛出去（调用点照既有失败链记一行回执）。
 * 摘要请求是 SILENT 的（从不转 onToken/onReasoning——压缩是内部机制，不是模型回复）；`onCompressStart` 在
 * 摘要请求发出前触发（§6.8 D-C1 生命周期可见）。只在安全点调用（history 以完整交换结尾）。
 * @param {object} agent
 * @param {number} threshold - compaction threshold in tokens
 * @param {object} callbacks - { onCompress, onCompressStart, onCompressFail }
 * @param {object} extras - { systemPrompt?, tools?, force?, focus? } — 固定开销面（system + tools 估计）+
 *   模型主动压缩面（§6.16.2）：`force` **跳过阈值面的全部早退判据**（`total <= threshold`、第 ④ 步与 §6.17
 *   可达性门的 `post > threshold`），其余全同（同切分 / 同尾部预算 / 同摘要链 / 同回注 / 同基线重定）；
 *   `focus` 追加在摘要指令尾段。
 */
export async function compressIfNeeded(agent, threshold, callbacks, extras, signal) {
  // `extras` 必填、无缺省（§2.3 的同一纪律）：本函数的每一次读数与每一条门都按 `fixed` 算，
  // 缺这一段即 system ∥ tools 两段记 0——读数偏低而看起来正常。缺参在 `contextUsage` 那里抛出并点名。
  // 窗口 = 有效窗口（= min(模型窗口, 档位上限)，§2.1）——守卫、尾预算、固定开销判据都从它派生。
  const ratio = tokenRatioOf(agent)
  // 单源（§6.16.4）：total 与 stats 面同一函数（既有内联式改调 contextUsage，判定语义零改）。
  // ① 阈值早退（force 跳过）
  let usage = contextUsage(agent, extras)
  if (!extras.force && usage.total <= threshold) return false
  // ② 固定开销单独越线（#2398 · §5）：history 归零后 `total` 仍等于固定开销 ⇒ 压缩无解。强压面也不放行
  // （压一次白付一次摘要请求，压完仍抛同一个错）。判据是 `fixedFloor > limit`（有效窗口的装填上限）。
  // `budgetOf` 把 `reserve` 封在半窗（`floor(window ÷ 2)`）以下 ⇒ `limit ≥ threshold`，这道门与压缩线同源同面，
  // 不再「先于压缩线开火」。算式的唯一实现是 `window-policy.mjs` 的 `compactLineOf`，这里不重写第二份。
  if (usage.fixedFloor > policyBudget(agent.provider, undefined, undefined, agent.config).limit) return false
  // ③ prune 一次 → 基线按 §3.1 重定（在 prune 内部）→ 重测
  if (pruneStaleToolOutputs(agent).pruned > 0) usage = contextUsage(agent, extras)
  // ④ 未 force 且重测后已够 ⇒ 停：prune 换来的线下，不必再付一次摘要请求
  if (!extras.force && usage.total <= threshold) return false
  const tokens = usage.total

  // 切点在拍平视图上算（配对修复与 `suffixTokens` 都在拍平序），保留窗优先、超载时放宽避免锁死压缩。
  const flat = flattenHistory(agent.history)
  const keepTail = keepTailSize(agent.provider, flat.length, agent.config)
  const tailBudget = tailBudgetTokens(agent.provider, usage.fixed - usage.compactionSummary, ratio, threshold, agent.config)
  const split = selectCompactionSplit(agent, flat, keepTail, tailBudget, usage, threshold)
  if (!split) {
    // History is too short (≤KEEP_HEAD+keepTail+1 messages) to find a middle section, but tokens exceed threshold — typically a single giant message
    // (large paste / huge injection). When summarization has no room even after relaxing retention, degrade to deterministic shrinking to ensure context always reduces
    return shrinkOversized(agent, undefined, { ignoreRetention: true })
  }

  const middle = flat.slice(split.headEnd, split.tailStart)
  // 可达性门（§6.17）：压完落不到线下 ⇒ 不压——不为一次没有净减的摘要白付请求。`force` 全文豁免（模型主动压缩 ∥
  // 守卫强压：模型判定优先于阈值，压后仍超由守卫面抛三实数）。到不了线下的格仍由守卫 `enforceContextFit` 兜住。
  // 判据的输入是 prune 之后的 `usage` 与 prune 之后的 `middle`（同一次 `splitHistory` 产出），判据本身零改。
  if (!extras.force && postCompactionTotal(agent, usage, middle) > threshold) return false

  // 工作状态块（§6.1「消费者表」）：计算点绑在可达性门之后、摘要请求之前——没压缩的回合零 I/O，
  // 一次压缩只读一次盘、开一次库。第 ⑥ 步转 `compressFallback` 复用这个值，不重读；它不抛（降级给 `null`）。
  // 多项目父工作区下透传本会话触达路径 `hintPaths`，在 `boundary` 内定位活跃子仓根，避免误跳 `no-project-root`。
  const workState = await workStateBlock({
    cwd: agent.cwd,
    boundary: agent.cwd,
    hintPaths: collectWorkStateHintPaths(agent, flat),
  })
  // 会话头块的依赖大纲同在这一刻重建（与 workState 同一处 I/O 面：压缩之后才付这份成本）。
  const outline = await sessionOutlineOf(agent)

  // Compression request form v2/v3 (§6.14 / D-CC20): continuation — same system + same tools declaration (the turn's own
  // array) + the previous summary right after system (§6.2) + the middle's verbatim messages + one tail instruction. 首现即复用回合所建前缀 ⟺ 带 tools 声明（无 tool_choice）
  // 且 `reasoning_effort` 与回合侧同值——v2 探针复测：8 格 84–98%（读数详表见批次档 §5）；不带 tools / 带 tool_choice:"none" / effort 异值 ⇒ 首现 0%（自建项复跑例外）；无 extras.tools ⇒ 不发 tools。
  // ⚠️ **不带 `tool_choice`**（设计 §6.14 备选② · 预注册判定规则「S3 <0.9 且 S4 ≥0.9 ⇒ 采纳 v2 减 tool_choice」启用——实测该参数使服务端丢弃 tools 区 ⇒ 首现命中 0%）。
  // ⚠️ v3（父侧 2026-09-18 裁定）：**随带与回合请求同源的 `reasoning_effort`**——下行不再覆盖会话设置
  //（回合调用 `chat(agent.provider, { modelParams: agent.modelParams })` 同源；2026-12-03 批：模型语义参数
  // 搬下 provider 克隆，改经 `opts.modelParams` 携带——本处克隆只改 `thinking` 一处，其余逐位继承会话设置）。
  // 不硬编码、未配置 ⇒ 缺省同修前。实证：deepseek 同值 95.69% / 异值首现 0%；族差/窗差：百炼 qwen 另有 `enable_thinking` 派生差、autoThink 的 turn 0 有改写窗口——登记见批次档 §5 上抛）。
  // Silent by design (D11): no onToken/onReasoning — the compaction process must not stream to the frontend.
  // signal propagates user cancellation (Ctrl+C) to the in-flight summary call.
  // Compression visibility (CONTEXT-COMPACTION.md §6.8 D-C1/D-C2): the frontend learns the compression
  // STARTED right before the summary LLM call ("Compressing context… / summarizing N messages" panel) — only
  // the lifecycle is surfaced, never the summary body. N = the number of history messages being summarized.
  callbacks?.onCompressStart?.({ messages: middle.length })
  const startedAt = performance.now()
  // F-CC2 焦点块（§6.16.2）：仅模型主动面携带——追加在**指令末条尾段**（焦点块不改写 `SUMMARIZE_PROMPT` 本身，
  // 只追加在指令末条；无 focus ⇒ 末条就是 `SUMMARIZE_PROMPT` 原文）。
  // 累积摘要（§6.2）：上一次摘要紧随 `system`、在被摘要的中段之前；首次压缩（尚无检查点）传 null，不插这一条。
  // 检查点里可能是降级文本（`FALLBACK_COMPACTION_SUMMARY`）——照给、不分支（§6.2 D-3）：那句说的是「那段没有摘要」，
  // 是这段历史的真话；丢掉就既无原文也无交代。
  // 来源面（AGENT-LOOP.md §5.5.4 读（压缩 ∥ 蒸馏请求）行）：当前 provider 名与当下 spec 由本调用点显式传入，构造器不补默认。
  const spec = specForModel(agent.provider?.model)
  const messages = buildCompressMessages(
    flat,
    split.tailStart,
    extras?.systemPrompt,
    SUMMARIZE_PROMPT,
    agent._compactCheckpoint?.compactionSummary ?? null,
    agent.provider?.name,
    spec,
    isThinkingRequest({ ...(agent.modelParams ?? {}), thinking: null }, spec),
    Array.isArray(extras?.tools) && extras.tools.length > 0,
    { sessionHead: agent._sessionHead, retained: agent._retained, turnBlock: turnBlockOf(agent) },
  )
  if (extras.focus) {
    const last = messages.at(-1)
    messages[messages.length - 1] = { ...last, content: last.content + focusBlock(String(extras.focus), anchorText(agent)) }
  }
  // ⑤ 摘要请求。失败不抛给上游（除用户中止）：单次失败即发 `onCompressFail`，随后走 ⑥ 的丢弃。
  let summarized = false
  let summaryError = null
  try {
    const summary = await chat({ ...agent.provider }, {
      messages,
      tools: extras?.tools,
      signal,
      // 会话设置（模型窗口声明 ∥ 档位上限）随调用传——2026-12-03 批：不再拷到 provider 克隆上。
      settings: agent.config,
      // 压缩下行的模型语义参数（2026-12-03 批，台账 #133）：逐位继承会话设置，仅强制 `thinking: null`
      //（族别 off 标记；effort 族由载荷门补发 `reasoning_effort:"none"`）——不再是 provider 克隆上的字段。
      modelParams: { ...(agent.modelParams ?? {}), thinking: null },
      // TRACES.md §6.1 D-TR4：轨迹元数据增补——kind=compress（上下文构建面——agent 元数据透出；
      // depth 经 extras.traceDepth——agent.mjs 主作用域传入——compress 调用点补齐）
      logCtx: {
        stage: "compress", child: agent._logId, kind: "compress",
        role: agent._role ?? null, depth: extras?.traceDepth ?? null,
        session: agent._sessionStart ?? null, cwd: agent.cwd,
        traces: agent.config?.traces?.enabled !== false,
      },
    })
    // Blank-summary guard (§6.14 退化面 3): a blank summary would land in applyCompression as
    // "middle dropped + empty compaction summary" and still count as success — treat it as this call failing.
    if (!summary.content?.trim()) throw new Error("compaction summary is empty")
    applyCompression(agent, split.headEnd, split.tailStart, summary.content, workState, outline)
    // Completion info for the compression panel (D-C2): tokens freed = the pre-compression prompt
    // estimate (`tokens` — the value that tripped the threshold, incl. system/tools overhead on the
    // pure-estimation path) minus the post-compression estimate on the SAME basis (`contextUsage`
    // — a bare `estimateTokens` sum would skip the §6.17 `_tokRatio` and overstate the freed tokens).
    // Elapsed = the summary call + splice duration. agent.mjs forwards this to onCompress unchanged.
    agent._lastCompressInfo = {
      mode: "summary",
      tokensFreed: Math.max(0, Math.round(tokens - contextUsage(agent, extras).total)),
      elapsedMs: performance.now() - startedAt,
    }
    summarized = true
  } catch (e) {
    // 用户中止不是压缩失败：原样透传（调用点据此不记账、不降级）。
    if (e?.name === "AbortError" || signal?.aborted) throw e
    summaryError = e
    callbacks?.onCompressFail?.(e)
  }
  // ⑥ 摘要失败，或压后仍在线上一档之上 ⇒ 丢弃（零网络、确定性），再重测。
  const after = contextUsage(agent, extras)
  if (!summarized || after.total > threshold) {
    if (compressFallback(agent, workState, outline)) return true
    // 没有中段可丢：无摘要产物，把摘要那个错交回调用点（既有失败链记一行回执）。
    if (summaryError) throw summaryError
  }
  return summarized
}

/**
 * Deterministic truncation fallback（§5.1 第 ⑥ 步）：dropped without a summary, no network call.
 * Drops the middle so the task can continue. Returns whether truncation happened.
 * 丢弃要报量（§5.1）：`discardedMessages` = 被丢弃的消息条数；`discardedTurns` = 其中全部记录消息都落在
 * 该区间的轮次数（与 §6 的覆盖账同一本）；`tailMessages` = 留下的尾部条数——只报留下的条数，读的人推不出丢了什么。
 */
export function compressFallback(agent, workState, outline) {
  assertWorkState("compressFallback", workState)
  assertOutline("compressFallback", outline)
  const ratio = tokenRatioOf(agent)
  // 非对话面底数 = `fixed − compactionSummary`（§2.3 表 ∥ §4）：压缩摘要格那一份先减掉、尾预算再按预留额加回来。
  // 本函数没有 extras 形参（调用点只有同档的 `compressIfNeeded`），非对话面就取本回合暂存那一份。
  const usage = contextUsage(agent, agent?._ctxBasis?.overhead ?? {})
  const flat = flattenHistory(agent.history)
  const keepTail = keepTailSize(agent.provider, flat.length, agent.config)
  const tailBudget = tailBudgetTokens(agent.provider, usage.fixed - usage.compactionSummary, ratio, usage.threshold, agent.config)
  const split = selectCompactionSplit(agent, flat, keepTail, tailBudget, usage, usage.threshold)
  if (!split) return false
  const tailMessages = flat.length - split.tailStart
  const discardedMessages = split.tailStart - split.headEnd
  const discardedTurns = coveredTurnCount(agent, positionOf(agent.history, split.tailStart))
  applyCompression(agent, split.headEnd, split.tailStart, FALLBACK_COMPACTION_SUMMARY, workState, outline)
  // Fallback completion info (D-C2): mode marks the deterministic-discard path — the panel shows the
  // degradation summary on the same callback, distinguished by `mode === "fallback"` alone.
  agent._lastCompressInfo = { mode: "fallback", discardedMessages, discardedTurns, tailMessages }
  return true
}

// ─── 迁出面（import 面保持：TUI / verify-compress / VSC 对拍经本档取——先例 = 下方 explore-distill 再导出）──
export { estimateTokens }
// ─── 拆分转口（2026-10-01 拆分批 · #755 ∥ #786）：写缝 ∥ 回声 ∥ 降级三面外提——消费面 / 单元测试档 import 面零改 ───
// 机读线按轮嵌套（2026-11-17）：写面与装配面的全部入口经本档转出，调用方不必另记一道路径。
export {
  beginTurn, pushReal, pushInject, setInject, setSessionHead, retain, pushRecord,
  flattenHistory, assembleRequestMessages, flatIndexOf, positionOf, INJECT_SLOTS,
} from "./context-push.mjs"
export { isAssistantEchoPair, mergeAdjacentAssistantEchoes } from "./context-echo.mjs"
export { pruneStaleToolOutputs } from "./context-degrade.mjs"
// ─── End-of-run exploration distillation（2026-09-05 module-split：524 > 500 硬限——verbatim
// 迁至 explore-distill.mjs，语义零变——VS Code compact.mjs 同款联动；cross-repo parity 锚改指
// explore-distill.mjs——消费方 import 面不变（re-export））───────────────────────

export { summarizeRunExplorations, EXPLORE_TOOLS, EXPLORE_SUMMARY_PROMPT } from "./explore-distill.mjs"
