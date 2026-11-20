/**
 * agent-tools/context.mjs — `context` 工具（CONTEXT-COMPACTION.md §6.16 · context-tool 批 2026-09-21）。
 * 单一工具三操作（用户定形 F-CC5）：`stats`（感知 F-CC1）· `prune`（噪声清理 F-CC3）· `compact`（主动压缩 F-CC2，携 focus + 自动附任务/目标 + 可回查锚——裁令 A/D）。
 * 描述外置（tool-docs/context.md——#15 统一面：文本单点 = tool-docs，DESC 加载）；装配面 = 登记册 `agent-tools.mjs`（#83）+ `agent/family-tools.mjs` 的 depth-0 段（`depthOnly`）——两端自动同表；**depth>0 不给**（§6.16.6）。
 * 本档同时是**注记文案 / 轻推行 / 回执文案的单源**（核与 VSC 的 run-stages 消费点经动态 import 取用——零新增静态边）。
 * 机械面：`stats` 不新增第三口径（首行主口径 = 可填量占用 total / `limit`，窗口与压缩线各以具名数值呈现；状态行行（第 6 行）走核 `contextReading`——与 CLI ∥ VSC 同源：一个实现点，端侧零自算式）；`prune` = 合格集（`token-window.mjs` 单源）+「原位换内容」应用面（`context-degrade.mjs`）；`compact` **当次零执行**（只登记 `agent._pendingCompact`，由下一安全点消费——§6.16.2）。
 */
import { contextUsage, estimateTokens, collectStaleToolOutputs, contextReading, overheadSegments, tokenRatioOf, PRUNE_MIN_TOKENS } from "../token-window.mjs"
// 预算面 = **有效窗口**（`CONTEXT-COMPACTION.md` §2.2：stats ∥ 守卫 ∥ 压缩同一个预算对象）
import { policyBudget, resolveWorkMode, INJECT_HEADROOM_TOKENS } from "../config.mjs"
import { pruneStaleToolOutputs } from "../context.mjs"
import { flattenHistory, flatIndexOf, pushInject } from "../context.mjs"
// 保留窗起点（#2431）：stats 的 prunable 读数与 prune 本体同一个合格集——两处传同一值，不自成第二套（§1.2）。
import { retentionWindowStart } from "../agent/turn-projection.mjs"
import { slotPath } from "../session-slots.mjs"
// #15 描述外置：描述文本单点 = tool-docs/context.md（DESC 单解析面，缺档抛错语义不变）
import { DESC } from "../tools/shared.mjs"

/** 轻推行前缀（单活体去重判据——§6.16.5「同前缀旧行先滤」）。 */
export const CONTEXT_NUDGE_PREFIX = "[System reminder: task/goal changed —"

/** 压缩结果注记前缀（机器行族——同 `[System reminder:` 门：既有 `isRealUserMsg` / plan 节律等消费方按该族识别机器行）——成功**不落**注记。 */
export const CONTEXT_NOTE_PREFIX = "[System reminder: context compact"

/** 压缩 no-op 注记（§6.16.2 回执面②——强制面无可压：短历史无中段）。 */
export function compactNoopNote() {
  return `${CONTEXT_NOTE_PREFIX} did nothing right now (no middle section — the history is too short to summarize). The context is unchanged.]`
}

/** 压缩 no-op 注记——非对话面单独越线（`CONTEXT-COMPACTION.md` §5）：与守卫抛出的 typed error **同一个原因**，
 *  回执里带 `reason`、六项分段（`systemPrompt` ∥ `tools` ∥ `_retained` ∥ `_inject` ∥ `_sessionHead` ∥ `_pendingInject`，并点名最大那一段）、
 *  `fixedFloor`、limit 与 window，并说清压缩解不了——不把方向指到会话内容上。
 *  `usage` = `contextUsage(...)` 的返回面（六项与 `fixedFloor` 都从它取，本函数不自己累加）。
 */
export function compactOverheadNote(usage, limit, window) {
  const segments = overheadSegments(usage)
  const listed = segments.map(([name, tokens]) => `${name} ${tokens}`).join(" · ")
  const [largest, largestTokens] = segments.reduce((a, b) => (b[1] > a[1] ? b : a))
  return `${CONTEXT_NOTE_PREFIX} did nothing right now: the non-conversation face alone ~${usage.fixedFloor} tokens` +
    ` exceeds the limit ${limit} (window ${window}) — reason: overhead_exceeds_limit.` +
    ` Segments ~: ${listed} — largest is ${largest} (${largestTokens}).` +
    ` Compaction cannot help (that face stays after the history is summarized): lower max_tokens,` +
    ` switch to a larger-window model, or trim ${largest}.]`
}

/** 压缩 no-op 注记——配置矛盾（`CONTEXT-COMPACTION.md` §2.4）：与守卫抛出的 typed error **同一个原因**，
 *  回执带 `reason: budget_contradiction` 与矛盾三数，并把方向指到配置上（不指向会话内容——那个方向是错的）。
 *  `contradiction` = 预算对象上的 `{ window, reserve, usable, threshold }`（`window-policy.mjs` 的 `budgetOf` 夹点时算出的那四个数）。
 */
export function compactContradictionNote(contradiction) {
  const c = contradiction ?? {}
  const numbers = (c.usable ?? 0) <= 0
    ? `window ${c.window} · reserve ${c.reserve} · difference ${c.usable}`
    : `window ${c.window} · reserve ${c.reserve} · injection headroom ${INJECT_HEADROOM_TOKENS}`
  return `${CONTEXT_NOTE_PREFIX} did nothing right now: this channel's configuration has no solution — ${numbers} —` +
    ` reason: budget_contradiction. Compaction cannot help: no request can be sent until the configuration changes` +
    ` (raise the window via providers[].modelContext / a larger-context model, lower provider.maxTokens,` +
    ` or use a model whose maxOutput is smaller than its window). The context is unchanged.]`
}

/** 压缩失败注记（§6.16.2 回执面②——模型面告知缺口）。§5.1 之后**没有「第 N 次 / 共 3 次」**：摘要在失败当次
 *  就转确定性丢弃，计数不再是一道降级门的输入。这条注记只在整条链没留下任何产物时才落（摘要失败且无中段可丢），
 *  所以它说的是「这一次没压成」，不是「已经压过一次」。 */
export function compactFailureNote(message, attempt) {
  return `${CONTEXT_NOTE_PREFIX} failed (attempt ${attempt}): ${message} — the context is unchanged: the summary call failed and there was no middle section to drop.]`
}

/** 轻推锚（§6.16.5）：active goal 目标 ⇒ in_progress 任务标题 ⇒ 首个 pending 标题 ⇒ `(none set)`。 */
function nudgeAnchor(agent) {
  if (agent?.goal?.status === "active" && agent.goal.objective) return agent.goal.objective
  const tasks = agent?.tasks ?? []
  const inProgress = tasks.find((t) => t.status === "in_progress")
  if (inProgress) return inProgress.title
  const pending = tasks.find((t) => t.status === "pending")
  if (pending) return pending.title
  return "(none set)"
}

/**
 * 方向转换轻推（F-CC4 · §6.16.5）：task/goal 变更后直推**一行**机器行（`transient: true`，非命令）。
 * 去重 = **单活体行**：同前缀旧条先从待发队（B 段）摘掉再推一行 ⇒ 任意次数变更后恒**恰一行**。
 * 深度门由调用方落（`ctx.depth === 0`——子代理拿不到 `context`，提示它拿不到的工具即噪音）。
 */
export function pushContextNudge(agent) {
  const queue = Array.isArray(agent._pendingInject) ? agent._pendingInject : []
  agent._pendingInject = queue.filter(
    (m) => !(m?.role === "user" && typeof m.content === "string" && m.content.startsWith(CONTEXT_NUDGE_PREFIX)),
  )
  pushInject(agent, {
    role: "user",
    content: `${CONTEXT_NUDGE_PREFIX} current objective: ${nudgeAnchor(agent)}. ` +
      `If the earlier context no longer serves this direction, you may compact it (context tool, action="compact" with a focus) — the decision is yours.]`,
  })
}

/** stats 报面（§6.16.4 逐行定稿——机判可解析；三段 / 工具输出小计 / 状态行百分比 / 压缩履历）。 */
function statsReport(agent) {
  // 档位自 agent 现取（§2.3 握有 agent 的面自取）：本档三处读数（有效窗口预算 ∥ 保护尾 ∥ 状态行分母）同取它。
  const workMode = resolveWorkMode(agent?.config?.agent)
  const usage = contextUsage(agent, agent?._ctxBasis?.overhead ?? {})
  const flat = flattenHistory(agent?.history ?? [])
  const protectFrom = retentionWindowStart(agent)
  // 合格集与 prune 本体同一组实参（§2.3 表）：`fixedOverhead` ∥ `ratio` 都当场现算，没有一处落盘。
  const stale = collectStaleToolOutputs(
    flat, agent?.provider, workMode, protectFrom ? flatIndexOf(agent.history, protectFrom) : flat.length,
    usage.fixed - usage.compactionSummary, tokenRatioOf(agent),
  )
  let toolOut = 0
  let toolCount = 0
  for (const m of flat) {
    if (m?.role !== "tool") continue
    toolCount++
    toolOut += estimateTokens([m])
  }
  // 预算取一次，全行共用（§7.1「从同一 contextUsage ∥ policyBudget ∥ historyReading 取数，各自具名，不混用分母」）。
  const budget = policyBudget(agent?.provider, undefined, workMode)
  // 分母 = `limit`（用户实际可填的量，§2.5 / §7.1）：与状态行第 6 行同一个数，`window` 只作具名读数出现。
  const pct = Math.round((usage.total / budget.limit) * 100)
  const toGo = Math.max(0, usage.threshold - usage.total) // 已越阈值 ⇒ 0（自动压缩将在下一安全点接手）
  const info = agent?._lastCompressInfo
  const compaction = !info ? "none"
    : info.mode === "summary" ? `last summary freed ${info.tokensFreed} tokens`
      : `last fallback discard: dropped ${info.discardedMessages ?? 0} msg / ${info.discardedTurns ?? 0} turn(s), kept ${info.tailMessages ?? 0} tail msg`
  // Cache line (batch 2026-10-18-context-cache-visibility): the provider reports
  // prompt_cache_hit/miss per response; the core now tallies them so the question
  // "is the prefix cache actually helping?" is answered by a reading, not a guess.
  const cacheHit = agent?._cacheHitTokens ?? 0
  const cacheMiss = agent?._cacheMissTokens ?? 0
  const cacheTurns = agent?._usageTurns ?? 0
  const cacheTotal = cacheHit + cacheMiss
  const cacheLine = cacheTurns === 0
    ? "Cache: no provider usage readings yet (hit/miss arrive with the first response)"
    : `Cache: hit ${cacheHit} · miss ${cacheMiss} tokens (${Math.round((cacheHit / cacheTotal) * 100)}% hit) across ${cacheTurns} response(s)`
  // 第 6 行 = 核整量读数的投影（§7.1）：与状态行同一个 `contextReading`——同屏两值同尺；
  // 括号内的口径词按 `basis` 取（`measured` / `estimated`），`calibrated history estimate` 随之退场——
  // 声称「状态行的投影」却报另一个量，就是一句不实的话。
  const statusReading = contextReading(agent, agent?._ctxBasis?.overhead ?? {})
  return [
    `Context ≈${usage.total} tokens (${pct}% of ${budget.limit} fillable limit; window ${usage.window}, compaction line ${usage.threshold} (${toGo} to the line))`,
    // §6.16.4 字面单源（该行为唯一字面，逐字；预算面同源 policyBudget——不自算第二套）:
    // window {window} ({modelContext|provider-override|list|spec|default}) · max_tokens {maxTokens|not sent} ({explicit|spec|absent})
    // · prompt {total} · to compaction line {threshold − total} · to window limit {limit − total}
    // 两距离带符号（负 = 已越）；maxTokens 未发写 not sent、来源写 absent。
    (() => {
      const mt = budget.maxTokens === undefined ? "not sent" : String(budget.maxTokens)
      return `Request budget: window ${budget.window} (${budget.windowSource}) · max_tokens ${mt} (${budget.maxTokensSource})`
        + ` · input limit ${budget.limit} (window − reserve ${budget.reserve})`
        + ` · prompt ${usage.total} · to compaction line ${usage.threshold - usage.total}`
        + ` · to window limit ${budget.limit - usage.total}`
    })(),
    `Segments ≈: system ${usage.system} · tools ${usage.tools} · history ${usage.history} (basis: ${usage.basis})`,
    `History: tool outputs ${toolOut} tokens in ${toolCount} msgs · prunable stale ${stale.tokens} tokens in ${stale.indexes.length} msgs · protected tail ${stale.tailCount} msgs`,
    cacheLine,
    `Status line: context ${statusReading.pct}% (${statusReading.tokens} ${statusReading.basis === "measured" ? "measured" : "estimated"} prompt tokens / ${statusReading.limit} fillable limit, compaction line ${statusReading.threshold})`,
    `Compaction so far: ${compaction} · failed attempts ${agent?._compressFailures ?? 0}`,
  ].join("\n")
}

/** prune 回执（§6.16.3：计数 + 扫过候选 / 保护尾内保留 / 门槛下跳过 + 记录面零改）。
 *  可回查面（`CONTEXT-COMPACTION.md` §7.2）：只报释放量与跳过项、请模型需要时重跑工具，**不指向任何回查位置**——
 *  落盘的只有人读线那一份、且长工具结果只留 slim 后的前段（射程见 `SESSION.md` §5），写「全文仍在盘上」是一句
 *  兑现不了的话；内存里的全史随进程走，重启之后没有第二条通道。 */
function pruneReceipt(agent) {
  const r = pruneStaleToolOutputs(agent)
  const scan = `(scanned ${r.candidates} tool result(s): ${r.tailKept} inside the protected tail, ${r.belowMin} below the ${PRUNE_MIN_TOKENS}-token floor)`
  if (r.pruned === 0) {
    return `Nothing to prune — no stale tool output matched ${scan}. The context and the session record are unchanged.`
  }
  return `Pruned ${r.pruned} stale tool output(s) ≈${r.freed} tokens freed ${scan}. ` +
    `Tool pairing is intact and the session record is unchanged. The record keeps only the front segment of a long tool result, ` +
    `so this text is not retrievable from it — re-run the tool if you need that output again.`
}

/**
 * 可回查锚（父侧裁令 A · §6.16.7 两分支逐字）：回执尾段给出「压掉的可一步取回」的坐标与调用形。
 * 取回面 = `read_history` 既有 `path=`（**不新建通道**）；未绑定槽（会话首次保存前——CLI；VSC 恒绑定、不落本支——§6.16.7）
 * ⇒ `cwd:` 发现面（等效取回——`cwd` 缺省时字面 `cwd:undefined` 的降级形，工具内不抛）。
 */
function retrievabilityAnchor(agent) {
  const slot = agent?._slot
  // 已绑定槽分支需 cwd 才能给槽文件坐标（cwd 缺省 ⇒ 退 cwd 发现面——工具内不抛）
  if (slot != null && agent?.cwd) {
    const file = slotPath(agent.cwd, slot)
    return `Full record (never compacted): ${file} — read it back with: read_history path="${file}" (add keyword / since / role filters to target it).`
  }
  return `Full record: this session's file is created on first save — list this project's sessions with: read_history path="cwd:${agent.cwd}", then copy the listed path into path= to query it.`
}

/** compact 回执（§6.16.2 回执面①：排队事实 + 替换明示 + focus 回显 + 落点说明 + 可回查锚）。 */
function compactReceipt(agent, focus, replaced) {
  return [
    `Compaction queued${replaced ? " (replaces the request queued earlier — only the latest focus is used)" : ""} — ` +
      `it runs at the next safe point, before the next request; the current exchange is never cut mid-flight.`,
    `Focus: ${focus}`,
    `The summary is weighted toward that focus; the current task list and goal are attached automatically. ` +
      `Same summary chain, same panel, same failure handling as the automatic compaction.`,
    retrievabilityAnchor(agent),
  ].join("\n")
}

export const contextTool = {
  name: "context",
  description: DESC("context"),
  parameters: {
    type: "object",
    properties: {
      action: { type: "string", enum: ["stats", "prune", "compact"], description: "stats — usage report; prune — drop stale tool-output content; compact — summarize the earlier conversation now." },
      focus: { type: "string", description: "compact only (required): what the upcoming work needs — 1–3 sentences. The summary is weighted toward it." },
    },
    required: ["action"],
  },
  readonly: true, // 只动机内状态（同 task / goal 先例）——planMode 放行、只读角色过滤放行、无权限问询
  async execute(args, ctx) {
    const agent = ctx.agent
    const action = args?.action
    if (action === "stats") return statsReport(agent)
    if (action === "prune") return pruneReceipt(agent)
    if (action === "compact") {
      const focus = typeof args?.focus === "string" ? args.focus.trim() : ""
      // fail-closed（§6.16.1 参数面）：schema 层 `focus` 非 required ⇒ 运行期判——不排队、零副作用
      if (!focus) {
        return "Error: 'focus' is required for action='compact' — write 1–3 sentences on what the upcoming work needs " +
          "(the goal, the files, the constraints that must survive). Nothing was queued."
      }
      const replaced = agent._pendingCompact != null
      agent._pendingCompact = { focus, at: Date.now() } // 单槽：重复调用后者覆盖前者（回执明示）
      return compactReceipt(agent, focus, replaced)
    }
    return `Error: unknown action '${action}' — valid actions: stats | prune | compact`
  },
}
