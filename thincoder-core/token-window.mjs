/**
 * token-window.mjs — token 计量 / 窗口 / 切割族（自 `context.mjs` **逐字迁出**）+ 上下文用量单源
 * （CONTEXT-COMPACTION.md §6.16.3 / §6.16.4 / §6.16.8 · context-tool 批 2026-09-21）。
 * 迁出三族（语义零改——原档越限在即，本批按 §6.16.8 拆出）：① 计量面（IMAGE_TOKEN_ESTIMATE + `estimateTokens`）；
 * ② 尾族（KEEP_HEAD 头注 + SUMMARY_TOKEN_ESTIMATE / TAIL_FLOOR_MESSAGES + `keepTailSize` + `tailBudgetTokens`）；
 * ③ 切分与配对修复族（`splitHistory` + `repairedTailStart` + `tightenTailByBudget`）。
 * 新增族：`faceEstimate`（非对话面六项与对话面的**唯一**估算点，§2.5）· `contextUsage`（整量：装配面六段，
 * 与 `compressIfNeeded` 的 token 判定**同一函数**）· `contextReading`（整量读数单点：状态行 ∥ stats ∥ Desktop ∥
 * VSC 四个有 agent 的面全读它）· `historyReading` / `historyPercent`（仅对话那一段的估算，
 * 消费面只剩打开态与无 agent 转口）· `overheadSegments`（非对话面六项的分段读法，越线报文两处共用）·
 * `collectStaleToolOutputs`（陈旧工具输出合格集）+ 门槛常量 `PRUNE_MIN_TOKENS`（**与合格集同住本档** ⇒ 消费方单向取用、零回指）·
 * `rebaseMeasured`（结构编辑后的实测基线重定，§3.1）。
 * 窗口面（2026-11-14 · tiny 档上限批；2026-11-21 批；2026-11-28 档位上下文上限批）：本档一切窗口读数取**有效窗口**
 * `effectiveWindow`（`window-policy.mjs` §2.1）= min(模型窗口, 档位上限×1024)，不再直读 `providerSpec().context`。
 * 档位自 2026-11-28 起是入参（用户裁决：tiny 缺省 512K ∥ normal·engineering 1024K，2026-11-30 翻倍），本档消费的四个窗口入口
 * （`keepTailSize` ∥ `tailBudgetTokens` ∥ `historyReading` ∥ `historyPercent`；`collectStaleToolOutputs` 同形）都收 provider + **尾参 `settings`**。
 * 2026-12-03 批（用户裁定）：模型窗口声明 ∥ 档位上限表均住设置层（`settings.modelContext` ∥ `settings.agent.contextCaps`），
 * 不再挂到 provider 形状的对象上——provider 只留会话档位 `mode`；必填清单的单一出处 = §2.3）。
 * 保留窗面（2026-11-14 · tool-output-retention 批）：`splitHistory` 的第四参 `protectFrom` 必填、无缺省——尾起点不晚于
 * 保留窗起点，压缩中段 ∥ prune 合格集 ∥ 尾部预算三面同源受益（`CONTEXT-COMPACTION.md` §1.2）；起点由 `agent` 面的
 * `retentionWindowStart` 按消息身份当刻解析，本档只收这个下标（纯函数面不读 agent 状态）。
 * 尾预算面（2026-11-15 · window-reserve-and-baseline 批）：`tailBudgetTokens` 由窗口比例改为**可用容量减法链**（§4）——
 * 尾的宽度从压缩线倒推，不取窗口的比例。
 * 依赖面 = `provider/rate.mjs`（`estimateText` / `ESTIMATOR_VERSION`）+ `config.mjs`（有效窗口 ∥
 * 预算族转口）+ `context-push.mjs`（拍平投影与位置换算两向）——`context-push.mjs` 不回头 import 本档，
 * **零 import 环**（压缩摘要不再带固定文本，本档因此不再 import `context-echo.mjs`）。
 */
import { estimateText, ESTIMATOR_VERSION } from "./provider/rate.mjs"
import { effectiveWindow, resolveCompactThreshold, policyBudget } from "./config.mjs"
// 拍平投影与位置换算（两向同住一档）——本档的读数、切点与基线重定都在拍平视图上算，位置只在结构上取。
import { flattenHistory, flatIndexOf, positionOf, INJECT_SLOTS } from "./context-push.mjs"

const IMAGE_TOKEN_ESTIMATE = 2000 // rough estimate for image content tokens (CLI legacy 256 underestimated real image costs, delaying compaction)

/** Rough token count for a list of messages (body + reasoning + tool_calls params) */
export function estimateTokens(messages) {
  let tokens = 0
  for (const m of messages) {
    if (typeof m.content === "string") tokens += estimateText(m.content)
    else if (Array.isArray(m.content)) {
      for (const part of m.content) {
        if (part.type === "text") tokens += estimateText(part.text)
        else if (part.type === "image_url") tokens += IMAGE_TOKEN_ESTIMATE
      }
    }
    if (typeof m.reasoning_content === "string") tokens += estimateText(m.reasoning_content)
    for (const tc of m.tool_calls ?? []) {
      tokens += estimateText(tc.function?.name ?? "") + estimateText(tc.function?.arguments ?? "")
    }
  }
  return tokens
}

const KEEP_HEAD = 0 // No dedicated head: earliest messages may be a COMPLETED earlier task in multi-task
// sessions — keeping them verbatim anchored attention on stale work. Everything before the tail is
// summarized (the summary itself distinguishes completed vs in-progress work; see SUMMARIZE_PROMPT).
// Tail count formula (D4): window-adaptive (~30 msgs per 100K — old fixed 10 too thin on 1M), capped
// at 40% of history; §6.4④ D-T1/D-T2 make the count only a CANDIDATE — the token budget
// (`tailBudgetTokens`, §4) tightens it over pair-safe boundaries when compaction runs, never below
// TAIL_FLOOR_MESSAGES; ordinary sessions never reach it (D-T4: the trigger line is §2.2's).
export const SUMMARY_TOKEN_ESTIMATE = 1000 // §6.9: summary output target ~1K tokens —— 压缩摘要的预留额同取本常量
const TAIL_FLOOR_MESSAGES = 10 // §6.4④ D-T2: the tail keeps ≥10 verbatim messages — floor beats budget

/** 压缩摘要的估算（§4 减法链的末项，也是可达性门的 `compactionSummary` 项）：只剩摘要正文这一项，取值即
 *  `SUMMARY_TOKEN_ESTIMATE`（§6.9 的 ~1K 目标）。两个量说的是两件事——摘要写多长 · 压缩摘要在请求面上占多少，
 *  只是当前取值重合（设计档 §6.1「压缩摘要的文本 = 摘要正文本身」：成功路径的压缩摘要不带任何固定文本）。 */
export const COMPACTION_SUMMARY_TOKEN_ESTIMATE = SUMMARY_TOKEN_ESTIMATE

/** 必填数值参数（§2.3 缺参即拒）：无缺省，非法值在入口拒绝并点名参数。
 *  `fixedOverhead` 缺省等于把「这份 run 的固定开销」静默定成 0，尾会按一个装不下的量去切；
 *  `ratio` 缺省等于把校准后的阈值和未校准的估算放进同一次减法。 */
function assertTailArgs(fnName, fixedOverhead, ratio) {
  if (!Number.isFinite(fixedOverhead) || fixedOverhead < 0) {
    throw new Error(`${fnName}: \`fixedOverhead\` is required (the non-conversation face minus the compaction-summary slot, i.e. \`fixed − compactionSummary\`, no default) — got ${JSON.stringify(fixedOverhead)}`)
  }
  if (!Number.isFinite(ratio) || ratio <= 0) {
    throw new Error(`${fnName}: \`ratio\` is required (the calibration ratio from tokenRatioOf, no default) — got ${JSON.stringify(ratio)}`)
  }
}

export function keepTailSize(provider, historyLen, settings) {
  // provider is guaranteed at every call site (runAgent always builds one); the window below
  // degrades to DEFAULT_SPEC (256K) only if provider is somehow absent — acceptable
  // because the 40% history cap still bounds the tail. The modelContext override
  // (K units) is honored here (PROVIDER.md §6.15: tail formula follows the window).
  // 窗口 = **有效窗口**（§2.1/§4）= min(模型窗口, 档位上限)——它是尾预算的输入，档位参与。
  // `settings` = 整份 config（读 `modelContext` ∥ `agent.contextCaps`）——2026-12-03 批起从会话源取，不读 provider 条目。
  // 它是**条数上限**，不是预算：一条消息的体量跨三个数量级，条数推不出容量（§4）。
  const ctxWindow = effectiveWindow(provider, settings)
  return Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))
}

/**
 * 尾预算（§4）——可用容量倒推，不由窗口比例决定：
 *
 * ```text
 * tailBudgetTokens(provider, fixedOverhead, ratio)
 *   = max(0, floor(threshold / ratio) − fixedOverhead − SUMMARY_TOKEN_ESTIMATE)
 * ```
 *
 * `threshold` 取 §2.2 的压缩线（有效窗口上现推），`fixedOverhead` = 非对话面六项扣掉压缩摘要格（`fixed − compactionSummary`），
 * `ratio` = 校准比（`tokenRatioOf`）。减掉的这一项就是压缩摘要：成功路径的它不带固定文本（§6.1），
 * 只剩摘要正文一项，取值即 `SUMMARY_TOKEN_ESTIMATE`；`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 仍供 `post` 与 `fixedFloor` 用（§2.5）。
 * 减法链把「压完之后落在 `threshold` 以下」写成构造而不是事后检查：压后的量是
 * `(tail + 压缩摘要 + 固定开销) × ratio`，尾按上式取，它就落在 `threshold` 以内。
 * 乘除 `ratio` 是必需的：`threshold` 是校准后的量，尾的估算要换到同一把尺上才可比。
 * `fixedOverhead` ∥ `ratio` 都必填无缺省（§2.3）。
 */
export function tailBudgetTokens(provider, fixedOverhead, ratio, thresholdOverride = null, settings) {
  assertTailArgs("tailBudgetTokens", fixedOverhead, ratio)
  const threshold = Number.isFinite(thresholdOverride) && thresholdOverride > 0
    ? thresholdOverride
    : policyBudget(provider, undefined, undefined, settings).threshold
  return Math.max(0, Math.floor(threshold / ratio) - fixedOverhead - SUMMARY_TOKEN_ESTIMATE)
}

/**
 * Split history into head / middle (to be summarized) / tail; return null if no middle to compress.
 * head is normally empty (KEEP_HEAD = 0 — earliest messages go into the summary); the tool_calls-extension logic below is defensive for future KEEP_HEAD > 0.
 * The tail boundary must include any assistant whose tool results are in the tail — if the assistant is in the middle, the summary swallows it, leaving orphan tool results → protocol 400.
 * `budgetTokens` (optional, §6.4④ D-T1): when the candidate's estimate exceeds it, the boundary moves
 * forward until the tail fits — never below the D-T2 floor (10 msgs, or the candidate itself when
 * the 40% cap made it < 10 — short history).
 * `protectFrom` (REQUIRED, no default — `CONTEXT-COMPACTION.md` §1.2 保留窗与保护尾): an index the tail
 * must never start after, so the tool-process retention window always sits inside the protected tail.
 * The relation is structural, not arithmetic — it holds for every window size and call-group count.
 * No retention window ⇒ the caller passes `history.length` (== no tightening). A default here would
 * decide the caller's protection amount for it, the very silent trade-off §1.2 removes.
 */
export function splitHistory(history, keepTail, budgetTokens = null, protectFrom) {
  if (!Number.isInteger(protectFrom) || protectFrom < 0) {
    throw new Error(`splitHistory: \`protectFrom\` is required (a history index, no default) — pass the retention-window start, or history.length when there is no retention window; got ${JSON.stringify(protectFrom)}`)
  }
  if (history.length <= KEEP_HEAD + keepTail + 1) return null
  let headEnd = KEEP_HEAD
  // head must not end with dangling tool_calls: when assistant declares tool_calls, all its tool results must stay in head.
  // Parallel calls: one assistant followed by multiple tool messages — accepting only one still causes 400, must collect all
  if (history[headEnd - 1]?.role === "assistant" && history[headEnd - 1].tool_calls?.length) {
    while (headEnd < history.length && history[headEnd].role === "tool") headEnd++
  }
  const candidate = repairedTailStart(history, headEnd, history.length - keepTail)
  if (candidate <= headEnd) return null
  let tailStart = candidate
  // §6.4④ D-T1: tighten only above the floor — a candidate ≤ 10 IS the floor (short history under the 40% cap must not tighten further, review #5); the floor is D5-repaired too.
  if (budgetTokens > 0 && keepTail > TAIL_FLOOR_MESSAGES) {
    const floor = repairedTailStart(history, headEnd, history.length - TAIL_FLOOR_MESSAGES)
    if (floor > candidate) tailStart = tightenTailByBudget(history, candidate, floor, budgetTokens)
  }
  // 保留窗结构保护（§1.2）：切点一处收紧，压缩中段、prune 合格集与尾部预算三面同源受益。
  // 收紧后仍走一遍配对修复：修得对了它会把起点**往前挪**（成组的 assistant 被拉进尾，尾变长），
  // 但遇上孤立的 `tool` 消息（前面找不到 owner）时它会把起点往后跨过去——那是尾变短的方向。
  // 保留窗起点落在这种位置上不可能：折叠按组成对进出，切片里不会有孤立结果（§1.1）。
  tailStart = repairedTailStart(history, headEnd, Math.min(tailStart, protectFrom))
  // 保护尾吃掉全部中段 ⇒ 无可压（与「历史太短」同一支：全史即保护尾，见 `collectStaleToolOutputs`）
  if (tailStart <= headEnd) return null
  return { headEnd, tailStart }
}

/**
 * D5 tail-side pairing repair for a raw cut at history.length − tailCount: pull into the tail any
 * assistant whose tool results are in the tail (the summary swallowing the owner leaves orphan tool
 * results → protocol 400), then skip orphan tool messages at the new boundary. Single-assistant
 * assumption (nearest owner only — a tail spans at most one assistant→tools cycle); bounds-guarded.
 */
function repairedTailStart(history, headEnd, tailStart) {
  const tailToolIds = new Set()
  for (let i = tailStart; i < history.length; i++) {
    if (history[i].role === "tool") tailToolIds.add(history[i].tool_call_id)
  }
  for (let i = tailStart - 1; i > headEnd; i--) {
    const m = history[i]
    if (m.role === "assistant" && m.tool_calls?.some((tc) => tailToolIds.has(tc.id))) {
      tailStart = i
      break
    }
  }
  while (tailStart < history.length && tailStart > headEnd && history[tailStart].role === "tool") {
    tailStart++
  }
  return tailStart
}

/**
 * §6.4④ D-T1 budget tightening (pair-safe, review #2): walk the boundary FORWARD (fewer tail messages —
 * the rest joins the summary) while the tail's estimated tokens exceed the budget. Only pair-safe
 * positions may stop the walk: a boundary ON a tool message would orphan its owner assistant into the
 * middle (D5); pairing is contiguous in the machine line (§6.4③) — every non-tool boundary is safe.
 * No fit before the floor → keep the floor, accept the overrun.
 */
function tightenTailByBudget(history, start, floorStart, budgetTokens) {
  const suffixTokens = new Array(history.length + 1)
  suffixTokens[history.length] = 0
  for (let i = history.length - 1; i >= 0; i--) suffixTokens[i] = suffixTokens[i + 1] + estimateTokens([history[i]])
  if (suffixTokens[start] <= budgetTokens) return start // already fits — ordinary sessions stay untouched (D-T2)
  for (let p = start + 1; p <= floorStart; p++) { // first fit keeps the most recent verbatim context
    if (history[p].role !== "tool" && suffixTokens[p] <= budgetTokens) return p
  }
  return floorStart
}

/**
 * 基线位置 → 拍平下标（实测支的后缀起点）。位置不成立（结构编辑漏了重定 §3.1）⇒ 取线尾，
 * 与「基线为 null」同形：宁可少算后缀，也不把已计进真值的那一段再加一遍。
 */
function usageBaselineIndex(agent, flat) {
  const pos = agent?._usageAt
  if (!pos || typeof pos !== "object") return flat.length
  try {
    return flatIndexOf(agent.history, pos)
  } catch {
    return flat.length
  }
}

/**
 * 真值那一刻的非对话面估算（`_usageFixedBase`）的读侧唯一一处。
 * 它与 `_lastPromptTokens` 同一个写点（`agent/turn-loop.mjs` 写真值的那一支）、同一批置 null 点；
 * measured 支下缺它只可能是那个写点漏了，此时抛出并点名——不拿 0 顶上：拿 0 会把整个非对话面
 * 再加一遍，正是 §2.5 要消灭的重复计数。
 */
function usageFixedBaseOf(agent) {
  const base = agent?._usageFixedBase
  if (!Number.isFinite(base)) {
    throw new Error("contextUsage: `_usageFixedBase` is missing while `_lastPromptTokens` is set — both are written at the same point (agent/turn-loop.mjs), and every null point clears both")
  }
  return base
}

/**
 * 装配面六段里非对话面六项与对话面的**唯一**估算点（`CONTEXT-COMPACTION.md` §2.5）——
 * 读数（`contextUsage`）与真值基线（`_usageFixedBase`）都从它取，不各自累加：
 *
 * ```text
 * system  = extras.systemPrompt 的估算          retained = agent._retained 各条目 message 的估算
 * tools   = extras.tools 的估算                 inject   = agent._inject 十格全部内容（compactionSummary 在它里面）
 * pending = agent._pendingInject 的估算         sessionHead = agent._sessionHead 那一个字符串（未写过记 0）
 * fixed    = system + tools + retained + inject + sessionHead + pending
 * history = 拍平线（对话面）的估算
 * ```
 *
 * 五段（`retained` ∥ `inject` ∥ `sessionHead` ∥ `pending` ∥ `history`）由本函数自己从 agent 读，不经 extras；`extras` 必填、
 * 无缺省——忘传即少算系统提示词与工具声明两段，读数偏低而看起来完全正常（与 §2.3 同一条纪律）。
 * `compactionSummary` 是 `inject` 里压缩摘要那一格：压缩链先减掉它、再按 `COMPACTION_SUMMARY_TOKEN_ESTIMATE`
 * 加回预留额，同一份不算两遍（§4 ∥ §5）。
 */
export function faceEstimate(agent, extras) {
  if (extras === undefined) {
    throw new Error("faceEstimate: `extras` is required (no default) — pass agent?._ctxBasis?.overhead ?? {}")
  }
  const system = extras.systemPrompt ? estimateText(extras.systemPrompt) : 0
  const tools = extras.tools ? estimateText(JSON.stringify(extras.tools)) : 0
  const retained = estimateTokens(
    (Array.isArray(agent?._retained) ? agent._retained : []).map((e) => e?.message).filter(Boolean),
  )
  const slots = Array.isArray(agent?._inject) ? agent._inject : []
  const inject = estimateTokens(slots.filter(Boolean))
  const summarySlot = slots[INJECT_SLOTS.indexOf("compaction-summary")]
  const compactionSummary = summarySlot ? estimateTokens([summarySlot]) : 0
  const pending = estimateTokens((Array.isArray(agent?._pendingInject) ? agent._pendingInject : []).filter(Boolean))
  // 会话头块（§2.5）：不在 `_inject` 也不在 `_pendingInject`，却每条请求都在⇒不单算就是
  // 「请求里在、读数里不在」（压缩判定偏晚、越窗守卫少算、状态行少报）。
  const sessionHead = typeof agent?._sessionHead === "string" && agent._sessionHead ? estimateText(agent._sessionHead) : 0
  const history = estimateTokens(flattenHistory(Array.isArray(agent?.history) ? agent.history : []))
  return {
    system,
    tools,
    retained,
    inject,
    compactionSummary,
    pending,
    sessionHead,
    fixed: system + tools + retained + inject + sessionHead + pending,
    history,
  }
}

/**
 * 非对话面六项的分段读法（`CONTEXT-COMPACTION.md` §2.5 的次序）：越线报文两处共用——发送前守卫的 typed error
 * （`provider/errors.mjs`）与 `context compact` 的 no-op 回执（`agent-tools/context.mjs`）。
 * 六项的名字就是各自那一格的名字；`fixed` 是它们的和，不是第七段。字段缺了不补 0——报文里会印出
 * `undefined`，比一个看起来正常的 0 更容易被发现。
 */
export function overheadSegments(usage) {
  return [
    ["systemPrompt", usage?.system],
    ["tools", usage?.tools],
    ["_retained", usage?.retained],
    ["_inject", usage?.inject],
    ["_sessionHead", usage?.sessionHead],
    ["_pendingInject", usage?.pending],
  ]
}

/**
 * 上下文用量单源（§2.5「显示与判定同基准」）——与 `compressIfNeeded` 的 token 判定**同一函数**：
 *
 * ```text
 * 实测支 total = _lastPromptTokens
 *              + round(estimateTokens(_usageAt 之后的拍平线) × ratio)
 *              + round((fixed − _usageFixedBase) × ratio)
 * 估算支 total = round((fixed + history) × ratio)
 * fixedFloor   = round(((fixed − compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE) × ratio)
 * ```
 *
 * 整量 = 本回合请求的装配面（`faceEstimate` 的六段），与 `assembleRequestMessages` 拼出的那一条同面。
 * 实测支的第二项补对话增量、第三项补非对话增量：压缩摘要落 `_inject` 的 `compaction-summary` 格、待发队进条目、编辑器上下文刷新，
 * 改的都只是非对话面，不补就是读数比真实请求小一个量级；反过来无条件把 `fixed` 加上去，会把已含在真值里
 * 的那一份算第二遍（常驻的压缩摘要接近一倍）。差可正可负。
 * `fixedFloor` = 压掉全部对话后 `total` 的下界：压后非对话面 = `(fixed − compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE`，换成估算尺
 * 即上式。§5.1 的 ②⑤⑦ 三道门、§4 的尾预算与 §5 的 `post` 都读这一个测度（定义只在 §2.5）。
 * 压缩摘要按预留额计、不跟量到的 `compactionSummary` 走：那一格在「本会话还没压过」时为空、压过之后非空（重开一个压过的
 * 会话时由槽里的检查点补回），两种状态都要为同一条压缩摘要留出同一份空间。
 * 机读线按轮嵌套：一切计量在拍平视图上算（外层条数是轮数，不是消息数）；基线位置是 `{ turn, msg }`。
 * `threshold` = 该回合判定所用值（`agent._ctxBasis.threshold`——核 `agent.mjs` / VSC `checkAndCompact` 各一处暂存）；
 * 缺省回退 `resolveCompactThreshold`（退化面①）。
 * `window` = **有效窗口** `effectiveWindow(agent.provider)`（§2.1）= min(模型窗口, 档位上限)，
 * 而这个值就是 stats 首行百分比的分母（agent 在场，不靠参数透传）。
 * `overhead` = `system + tools`（`fixed` 的子集，模型与参数预判面读它）；压缩链读 `fixed − compactionSummary`，不读它。
 * @returns {{basis:"measured"|"estimated", total, history, system, tools, retained, inject, compactionSummary, sessionHead, pending, fixed, overhead, fixedFloor, threshold, window}}
 */
export function contextUsage(agent, extras) {
  if (extras === undefined) {
    throw new Error("contextUsage: `extras` is required (no default) — pass agent?._ctxBasis?.overhead ?? {}")
  }
  const face = faceEstimate(agent, extras)
  // §6.3 / §6.17 估算自校准：估算值乘 `_tokRatio`；`_lastPromptTokens` 是服务端真值，不乘。
  const ratio = tokenRatioOf(agent) // 取比单源（同下 `historyReading` 的第三参来源）
  const measured = agent?._lastPromptTokens != null
  let total
  if (measured) {
    const flat = flattenHistory(Array.isArray(agent?.history) ? agent.history : [])
    const suffix = estimateTokens(flat.slice(usageBaselineIndex(agent, flat)))
    total = agent._lastPromptTokens
      + Math.round(suffix * ratio)
      + Math.round((face.fixed - usageFixedBaseOf(agent)) * ratio)
  } else {
    total = Math.round((face.fixed + face.history) * ratio)
  }
  return {
    basis: measured ? "measured" : "estimated",
    total,
    history: face.history,
    system: face.system,
    tools: face.tools,
    retained: face.retained,
    inject: face.inject,
    compactionSummary: face.compactionSummary,
    pending: face.pending,
    sessionHead: face.sessionHead,
    fixed: face.fixed,
    overhead: face.system + face.tools,
    fixedFloor: Math.round(((face.fixed - face.compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE) * ratio),
    threshold: agent?._ctxBasis?.threshold
      ?? resolveCompactThreshold(agent?.config?.agent?.compactThreshold, agent?.provider, agent?.config).value,
    window: effectiveWindow(agent?.provider, agent?.config),
  }
}

/** 估算样本键（§6.17.1 链二校验③单源）：`format:model`——采样面与恢复面同一判据（切模型自清）。 */
export function tokenKey(provider) {
  return `${provider?.format ?? "openai"}:${provider?.model ?? ""}`
}

/** 校准比下界（`CONTEXT-COMPACTION.md` §3，2026-12-03 越窗守卫统一测度批）：偏差方向不预设，样本自己说话。
 *  下界只挡退化样本（比 ≈ 0 会把全部估算支清零），不挡样本给出的纠偏方向：本机实测样本
 *  `num 4,710,952 ÷ den 5,617,511 ≈ 0.839`（估算**偏高**），旧下界 1 把这个方向整个关掉，
 *  于是守卫按偏高的估算判、把装得下的请求拦在本地。±2 倍的带足以容下该实测值与各模型的真实偏差。 */
export const TOKEN_RATIO_MIN = 0.5

/** 校准比的钳位（两处共用）：`num` / `den` 由 `validSample` 保证有限且 `den > 0`；
 *  钳位只在下界侧——上界侧（估算偏低 ⇒ 比 > 1）方向安全（早压），不设帽。 */
function clampRatio(ratio) {
  return Number.isFinite(ratio) && ratio > TOKEN_RATIO_MIN ? ratio : TOKEN_RATIO_MIN
}

/**
 * 估算自校准采样（§6.17「估算自校准」）——池化比：`num += usage.prompt_tokens`、`den += estPrompt`
 * （分子分母同取输入侧口径；`estPrompt` 由发送面随 result 带回，与净判同一个值）。
 * `tokenKey()` 变 ⇒ 归零重采（切模型自清，不接四个刷新点）；`_tok` / `_tokRatio` 的**采样侧**只由本函数写
 * （恢复侧 = `restoreTokenSample`，清空 = `/new`——`session-lifecycle.mjs`）；run 装配**不复位**
 * （池化比要跨消息累计，见 `agent/setup.mjs`）。
 * 无样本 ⇒ 比 = 1（估算维持原口径）。作用面 = `contextUsage` 两支承（§6.3）；实测基线 `_lastPromptTokens` 不乘。
 * 落槽形见 §6.17.1 链二：`est` = 估算口径版本位，跨进程恢复时与本值不符的样本不复用。
 */
export function recordTokenSample(agent, provider, estPrompt, usage) {
  const prompt = Number(usage?.prompt_tokens)
  if (!agent || !(prompt > 0) || !(estPrompt > 0)) return
  const key = tokenKey(provider)
  if (agent._tok?.key !== key) agent._tok = { key, num: 0, den: 0, est: ESTIMATOR_VERSION }
  agent._tok.num += prompt
  agent._tok.den += estPrompt
  // 钳位到下界（`TOKEN_RATIO_MIN`）：旧下界 1 假定估算偏低，而实测方向相反——那个下界把纠偏通道关掉，
  // 全部估算支虚高、把装得下的请求拦在本地。方向交回样本，只留 ±2 倍的退化保护。
  agent._tokRatio = clampRatio(agent._tok.num / agent._tok.den)
}

/**
 * 样本写出面（§6.17.1 链二写面）：会话槽 `estimateSample` 的值——`agent._tok` 为空 ⇒ `null`
 * （落 null，不造空对象）；`est` 缺省补当前口径版本（老进程内的样本对象无该位）。
 */
export function tokenSampleOf(agent) {
  const tok = agent?._tok
  if (!tok || typeof tok.key !== "string") return null
  return { key: tok.key, num: tok.num, den: tok.den, est: tok.est ?? ESTIMATOR_VERSION }
}

/**
 * 样本读回面（§6.17.1 链二）：槽里是盘上用户数据 ⇒ 判定走 `validSample`（同一份校验，不在此复述），
 * 不过则回到未校准档（`_tok = null` / `_tokRatio = 1`，不抛——坏样本不得拦住会话恢复）。
 * 返回是否复用了样本。
 */
export function restoreTokenSample(agent, sample, provider) {
  const ok = validSample(sample, provider)
  agent._tok = ok
  agent._tokRatio = ok ? clampRatio(ok.num / ok.den) : 1
  return ok !== null
}

/**
 * 样本判定（§6.17.1 链二四条校验——**唯一实现面**）：形状与数值域（`num` / `den` / `est` 有限、`den > 0`）·
 * 口径版本（`est === ESTIMATOR_VERSION`——口径变了，旧样本的 `den` 与新估算不同量纲）· 键匹配
 * （`key === tokenKey(provider)`——恢复后模型已换 ⇒ 不复用）。全过 ⇒ `{ key, num, den, est }`；任一不过 ⇒ `null`
 * （回到未校准档，不抛——坏样本不得拦住会话恢复 / 读数）。恢复面 `restoreTokenSample` 与读数面 `sampleRatio`
 * 同取本函数：同一判定，不写第二份。比值的钳位不在本函数——由 `clampRatio` 在下界处兜底。
 */
function validSample(sample, provider) {
  if (!sample || typeof sample !== "object" || Array.isArray(sample)) return null
  const { key, num, den, est } = sample
  if (typeof key !== "string" || !Number.isFinite(num) || !Number.isFinite(den) || !Number.isFinite(est) || !(den > 0)) return null
  if (est !== ESTIMATOR_VERSION) return null
  if (key !== tokenKey(provider)) return null
  return { key, num, den, est }
}

/**
 * 核读数（§6.16.4「与状态行 ctx% 的单源关系」）——**只量对话那一段**的行史估算，`.pct` 的消费面只剩两处（§2.5）：
 * 打开态读数（经 `historyPercent`）与无 agent 转口（VSC `specs.mjs` 的 `ctxUsageForHistory`）。
 * 有 agent 的四个面（CLI 状态行 ∥ stats 第 6 行 ∥ Desktop `ev:usage` ∥ VSC 的 agent 面）一律读 `contextReading`——
 * 它才是「整条请求」的量；本函数从此只回答「对话那一段大概多少」，不是状态行的分子。
 * 一次读数出五个值：`tokens` = 校准后的历史估算 `round(estimateTokens(history) × ratio)`；`window` / `limit` /
 * `threshold` = 同一份 `policyBudget` 的三个字段（有效窗口那一边）；`pct` = `round(tokens / limit × 100)`——
 * **分母 = `limit`**（用户实际可填的量）：`window` 含输出预留，拿它当分母时 100% 永远到不了。
 * `threshold` 随读带出，状态行的告警判据读它（`tokens >= threshold`），端侧不各发明一档阈值。
 * `ratio` **无缺省**：忘传 ⇒ `estimateTokens × undefined` = `NaN` ⇒ `tokens` / `pct` 皆 `NaN`。三面显示门
 * 都把非正值读作「不显示」（CLI `ctxPct > 0` · VSC 分子为假回 `null` · 桌面 `usageFrameWanted` 不发帧）
 * ⇒ 读数**缺席**（不会是错数）；给缺省 1 则相反——忘传处静默显示未校准读数，看着完全正常而差一整个校准比。
 * 两种形状里只有后者会被当作事实读走，所以宁可缺席。
 * 档位经 `settings`（会话源）参与窗口（§2.1）：分母取自 min(模型窗口, 上限×1024)。
 * 空历史 ⇒ 0（状态行的 `ctxPct > 0` 显示门在端侧，不入本函数面）。
 */
export function historyReading(history, provider, ratio, settings) {
  const budget = policyBudget(provider, undefined, undefined, settings)
  const tokens = Math.round(estimateTokens(history ?? []) * ratio)
  return {
    tokens,
    pct: Math.round((tokens / budget.limit) * 100),
    window: budget.window,
    limit: budget.limit,
    threshold: budget.threshold,
  }
}
/**
 * 整量读数单点（§2.5「显示与判定同基准」）——状态行 `context N% NNk` 的分子、stats 首行与第 6 行、
 * 桌面 `ev:usage`、VSC 的 agent 面全读它一处：
 *
 * ```text
 * tokens    = contextUsage(agent, extras).total     // 装配面六段：非对话面六项 + 对话面，实测优先
 * pct       = round(tokens / limit × 100)
 * window ∥ limit = policyBudget(provider) 的两个字段
 * threshold = contextUsage(agent, extras).threshold  // 本回合判定所用的那条线
 * basis     = "measured" | "estimated"
 * fixed     = contextUsage(agent, extras).fixed       // 非对话面六项（§5.1 ② 的门读 fixedFloor）
 * compactionSummary = contextUsage(agent, extras).compactionSummary   // 压缩摘要格当前内容（压缩链减掉它再加预留额）
 * ```
 *
 * `threshold` 取 `contextUsage` 的那一个而不是 `policyBudget().threshold`：会话配了显式 `compactThreshold`
 * 时后者是预算派生值、不是压缩线——显示与判定各读一条线，「同基准」当场破。
 * 读数不封顶（`pct` 可大于 100）：夹住就把「已越线多少」这个信息抹掉，而用户要判断的正是这件事。
 *
 * `extras` 必填、无缺省（同理 §2.3）：忘传即静默退回仅对话的估算——正是本函数要消灭的那个量，
 * 而它看起来完全正常。四个面都传 `agent?._ctxBasis?.overhead ?? {}`（`agent/turn-loop.mjs` 每回合暂存）。
 * 例外两个：打开态（无 agent，走 `historyPercent`）与本进程还没跑过 run（空 extras + 无真值 ⇒ 仅对话的估算）。
 */
export function contextReading(agent, extras) {
  if (extras === undefined) {
    throw new Error("contextReading: `extras` is required (no default) — pass agent?._ctxBasis?.overhead ?? {}")
  }
  const usage = contextUsage(agent, extras)
  const budget = policyBudget(agent?.provider, undefined, undefined, agent?.config)
  return {
    tokens: usage.total,
    pct: Math.round((usage.total / budget.limit) * 100),
    window: budget.window,
    limit: budget.limit,
    threshold: usage.threshold,
    basis: usage.basis,
    fixed: usage.fixed,
    compactionSummary: usage.compactionSummary,
  }
}

/** 状态行百分比薄转口（名面与 export 不变）：`historyReading` 的 `pct`——打开态读数（`sessionReading`）
 * 与无 agent 转口两处用；有 agent 的四个面（CLI 状态行 ∥ stats ∥ Desktop ∥ VSC agent 面）一律读 `contextReading`。
 * 第三参 `ratio` 同 `historyReading`：无缺省；第四参 `settings` = 整份 config（会话源，读 `contextCaps`）——2026-12-03 批。 */
export function historyPercent(history, provider, ratio, settings) {
  return historyReading(history, provider, ratio, settings).pct
}

/** 估算校准比（§6.17）——`agent._tokRatio` 的**唯一**读出点（中性值 1 的唯一出处）：
 * 无样本 ⇒ 1。合法的 1 只有两种：新会话无样本（`_tok` 为 `null`）· 打开态槽无 `estimateSample`；
 * agent 不在场（`undefined` / `null`）也回 1，该档 = 未校准读数，由消费面显式断言，不靠默认值蒙过。 */
export function tokenRatioOf(agent) {
  return agent?._tokRatio ?? 1
}

/** 槽样本 ⇒ 校准比（§6.17.1 链二读数面）：判定与 `restoreTokenSample`（恢复面）同一份 `validSample`，
 * 好样本 ⇒ `clampRatio(num / den)`，坏样本 ⇒ `1`（钳位与 `recordTokenSample` 同——见 `TOKEN_RATIO_MIN`）。 */
export function sampleRatio(sample, provider) {
  const s = validSample(sample, provider)
  return s ? clampRatio(s.num / s.den) : 1
}

/** 陈旧工具输出门槛（§6.16.3 判据③）：低于门槛的替换是净增 token（stub 本身有长度）——常量与合格集同住本档。 */
export const PRUNE_MIN_TOKENS = 200

/**
 * 陈旧工具输出合格集（§6.16.3——三条件合取，单源实现）：① `role === "tool"`；② **保护尾之外**（复用 `splitHistory` 的同一 `tailStart`——不新增第二处切割判据）；③ 估算 ≥ `PRUNE_MIN_TOKENS`。
 * 返回逐条计数面（prune 回执 + stats 两处消费）：`indexes` 合格索引（升序）· `tokens` 合格集估算和 · `candidates` 全史 tool 结果数 · `tailKept` 保护尾内保留数 · `belowMin` 门槛下跳过数 · `tailCount` 保护尾消息数。
 * **短历史（无中段）⇒ 合格集为空**（no-op——§6.16.3 边界）。
 * 档位经 `settings`（会话源）参与窗口（§2.1）：保护尾与压缩面同取有效窗口 = min(模型窗口, 档位上限)。
 * `protectFrom` 无缺省（`CONTEXT-COMPACTION.md` §1.2）：保留窗起点，原样转给 `splitHistory` 的第四参。
 * 拿不到保留窗的调用方传 `history.length`（= 不收紧）；留一个缺省就是把「保留窗内该不该被清」
 * 静默定给调用方——这一档正是本批要保护的格。
 * `fixedOverhead` ∥ `ratio` 无缺省（§2.3）：尾预算的减法链要用它们；四个消费点各自算好再传（§2.3 表）。
 */
export function collectStaleToolOutputs(history, provider, protectFrom, fixedOverhead, ratio, settings) {
  const h = Array.isArray(history) ? history : []
  const split = splitHistory(h, keepTailSize(provider, h.length, settings), tailBudgetTokens(provider, fixedOverhead, ratio, null, settings), protectFrom)
  // 无中段（短历史）⇒ 可摘要面为空 ⇒ **全史即保护尾**（tailStart = 0——合格集必为空，同压缩面 no-op）
  const tailStart = split ? split.tailStart : 0
  const r = { indexes: [], tokens: 0, candidates: 0, tailKept: 0, belowMin: 0, tailCount: h.length - tailStart }
  for (let i = 0; i < h.length; i++) {
    if (h[i]?.role !== "tool") continue
    r.candidates++
    if (i >= tailStart) { r.tailKept++; continue }
    const est = estimateTokens([h[i]])
    if (est < PRUNE_MIN_TOKENS) { r.belowMin++; continue }
    r.indexes.push(i)
    r.tokens += est
  }
  return r
}

/**
 * 结构编辑后的实测基线重定（§3.1）——prune ∥ shrink ∥ 压缩 ∥ 蒸馏四处只改动机读线的一部分，
 * 前缀因此对不上旧真值：**不能沿用，也不必归零**，改掉那一段的估算差就是它在实测尺上的差。
 *
 * ```text
 * _lastPromptTokens' = _lastPromptTokens − round((estBefore − estAfter) × ratio)
 * _usageAt'          = 剪切后仍属于旧前缀的那些消息之后的位置（就地替换 ⇒ 不变）
 * _usageFixedBase'   = 原样
 * ```
 *
 * `estBefore` / `estAfter` = 旧前缀里被改动的那一段、与它在编辑后对应的那一段，各取 `estimateTokens`。
 * 乘 `ratio` 与实测支对后缀的换算同一把尺：整条读数 = 「前缀的实测值」+「后缀的估算值 × ratio」。
 * 减到非正 ⇒ 基线不再描述任何东西，退回 `null`（与归零同形，但只在算不出来时走）；两个真值字段一起退回。
 * `_usageFixedBase` 在正常路径上原样，理由不是「结构编辑只改对话面」：非对话面同样会动（压缩摘要重写、
 * 待发队进出、编辑器上下文刷新）。它不动是因为那份变化已有承接方——实测支的第三项
 * `(fixed − _usageFixedBase) × ratio` 量的就是非对话面与基线之差，重定基线等于把同一份变化扣两次。
 *
 * @param {object} agent
 * @param {number} estBefore 被改那一段的旧估算
 * @param {number} estAfter  它在编辑后对应那一段的估算
 * @param {{inPlace?: boolean, before?: object[], measuredEnd?: number}} [opts]
 *   `inPlace` = 结构不变（prune ∥ shrink 的原位替换）⇒ `_usageAt` 原样：被替换那条仍在
 *   前缀里，它的新估算已经由上面那笔减法折进基线，再进后缀就是重复计一次。
 *   `before` = 编辑前的机读线（嵌套）；`measuredEnd` = 它被量到的拍平下标（剪切类编辑按身份找回旧前缀的尾巴）。
 */
export function rebaseMeasured(agent, estBefore, estAfter, { inPlace = false, before = null, measuredEnd = null } = {}) {
  if (agent?._lastPromptTokens == null) return
  const ratio = tokenRatioOf(agent)
  const next = agent._lastPromptTokens - Math.round((estBefore - estAfter) * ratio)
  if (!(next > 0)) {
    agent._lastPromptTokens = null
    agent._usageAt = null
    agent._usageFixedBase = null
    return
  }
  agent._lastPromptTokens = next
  if (inPlace) return
  const history = Array.isArray(agent.history) ? agent.history : []
  const source = Array.isArray(before) ? before : history
  const limit = Number.isInteger(measuredEnd) ? measuredEnd : flatLengthOf(source)
  // 旧前缀的成员按**身份**取：压缩重建数组后下标会漂、身份不漂（与在途段起点同一条重定规则，§1.1）。
  const kept = new Set()
  let seen = 0
  for (const turn of source) {
    for (const m of Array.isArray(turn?.messages) ? turn.messages : []) {
      if (seen >= limit) break
      kept.add(m)
      seen++
    }
    if (seen >= limit) break
  }
  agent._usageAt = endPositionOf(history, kept)
}

/** 嵌套线的拍平条数（外层条数是轮数，不是消息数）。 */
function flatLengthOf(history) {
  let n = 0
  for (const turn of Array.isArray(history) ? history : []) {
    n += Array.isArray(turn?.messages) ? turn.messages.length : 0
  }
  return n
}

/** 旧前缀最后一条仍在线上那一条之后的位置（找不到 ⇒ 线头）。 */
function endPositionOf(history, kept) {
  for (let t = history.length - 1; t >= 0; t--) {
    const messages = Array.isArray(history[t]?.messages) ? history[t].messages : []
    for (let m = messages.length - 1; m >= 0; m--) {
      if (kept.has(messages[m])) return { turn: t, msg: m + 1 }
    }
  }
  return { turn: 0, msg: 0 }
}
