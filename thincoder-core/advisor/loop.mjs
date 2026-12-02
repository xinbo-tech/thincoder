/**
 * advisor/loop.mjs — advisor tool loop: chat → execute tools → repeat, plus the
 * review timeline (split out of advisor/run.mjs, 第 11 批 — run.mjs was 498/500
 * 硬帽；拆分保持既有 import 面：run.mjs 继续 re-export 本文件导出）。
 * 自本档再拆（advisor-loop-split 批）：时间线记录面 ⇒ `advisor/timeline.mjs`；压缩协作面 ⇒ `advisor/compaction.mjs`（`compactContextIfNeeded`）。
 *
 * 第 11 批（F15/`ADVISOR-GUARDS.md §4`）：每次 chat 调用携带硬墙信号（`AbortSignal.any([signal,
 * AbortSignal.timeout(remaining)])`；墙判定绑信号状态——抛错 / partial 两形态同判），
 * 并按 0.75 一次性预算提示 + 结构化超时尾收尾；守卫与限额函数在 compaction.mjs。
 */
import { chat } from "../provider/core.mjs"
import { providerSpec, assistantEchoMessage, isThinkingRequest } from "../config.mjs"
import { toOpenAISchema } from "../tools/index.mjs"
import { truncateAdvisorResult } from "./truncate.mjs"
import { batchTool } from "../agent-tools/batch.mjs"
// 文档与项目图谱工具面（`docs/core/design/AGENT-LOOP-SUBAGENT.md` · 需求 `docs/core/requirements/REPO-GRAPH.md`）：
// 评审段拿到两件只读工具：`doc_check` 本体 ∥ `repo_graph`（六动作全只读）。
// **工具在场 ≠ 义务**：评审的判据来自文档本体（读那一节、与代码和需求对出来），机检的 PASS 只说明锚点与段长
// 合规、`repo_graph` 只回答「谁引了谁」——两者都不是判据面。拿到它们是为了「核一个锚在不在盘」这类局部事实时
// 不必上抛，而不是给它一条结论捷径；没有机制禁止它调用，也不该有。静态 import（同 `batchTool` 那条）：
// `doc-graph.mjs` 的静态闭包不达 `node:sqlite`（机制档只在 execute 里动态 import）；`doc-check.mjs` 的静态闭包
// 经 `doc-check/index.mjs → declaration.mjs → memory/file-walk.mjs` 到达 `node:sqlite`。而本档**原有**的 `batchTool`
// 静态链早已同达（可逐跳核到的一条：`agent-tools/batch.mjs → batch-paths.mjs → path-resolve.mjs →
// declared-repos.mjs → declaration.mjs → memory/file-walk.mjs → memory/schema.mjs`）⇒ 本条不是本批新引入的
// 通路；本批只按同一条静态 import 先例接入，模块域零新增 TLA（两档都不是 TLA import）。
import { docCheckTool } from "../agent-tools/doc-check.mjs"
import { docGraphReadTool } from "../agent-tools/doc-graph.mjs"
// `manifest` 只读变体：`common.md` 的「先问 `manifest`」与「## 项目状态用 `manifest` 工具」两节都点名它，
// 而 `common.md` 自本批起装配进评审系统提示词——按 `PROMPT-SYSTEM.md` §8.2，提示词点名的工具必须在表内。
// 取只读变体（`manifestReadTool`，action 枚举只剩 `read`）：评审不改项目声明。
import { manifestReadTool } from "../agent-tools/manifest.mjs"
// `knowledge`（只读主题库）：`common.md` 写着「需要正文时用 `knowledge get <id>` 取回」，而 `common.md` 自
// 本批起装配进评审系统提示词——按 `PROMPT-SYSTEM.md` §8.2，提示词要求读者做一件只有某个工具能做的事时，
// 读这段文字的每个读者都必须有这个工具。它的 `expand=lazy` 锚行因此是**主题清单**，不是死文本。
// 静态 import：`tools/knowledge.mjs → prompt-files.mjs ∥ tools/shared.mjs`，两条都不达 `node:sqlite`。
import { knowledgeTool } from "../tools/knowledge.mjs"
import {
  shouldBudgetNudge, budgetNudgeText, timeoutTail, renderTimeline, compactContextIfNeeded,
  stripProcessNarration,
  MAX_ADVISOR_TURNS, advisorContextBudget, TOOL_TIMEOUT_MS, REVIEW_TIMEOUT_MS, MAX_RESULT_CHARS,
  ADVISOR_THINKING_PLACEHOLDER,
} from "./compaction.mjs"
import { createTimelineRecorder } from "./timeline.mjs"
// 判轨谓词 = `messages.mjs` 的 `reviewHoldsBatchWrite`（挂载判据与 Approval Signal 措辞两面共用）：同一
// 事实各写一份就是两个版本、改一处漏一处的形状。工具面的执法半句另有——`agent-tools/batch-segment-vocab.mjs`
// 的 `reviewWritableSegment`（判可写段号、不含绑定），改轨判据时两处都要看。
import { reviewHoldsBatchWrite } from "./messages.mjs"

const { readTool, globTool, grepTool, lsTool } = await import("../tools/index.mjs")
const { lspTool } = await import("../tools/lsp.mjs")
const { codeSearchTool } = await import("../memory/code-sync.mjs")

/**
 * Advisor tool set — ZERO git, every round：十件只读工具（`read` / `glob` / `grep` / `ls` / `lsp` /
 * `code_search` / `knowledge` / `manifest` / `doc_check` / `repo_graph`）
 * + 绑定档时追加 `batch`（写面限 `§3`；工程设计轨不追加——`BATCH-RECORD.md` §4.3）。
 * The change surface comes from the
 * review scope (paths / _touchedFiles injected by the caller), never from git: git output misled
 * reviews (committed fixes never show in `git diff HEAD`, so "no changes" was read as "not
 * fixed") and the user mandate is full decoupling (7d49a52 + d3be613). The reviewer reads files
 * and searches code; it never touches git. No round parameter — the set is
 * constant across all rounds. 检索面**恒在**（与索引绑定解耦）：`code_search` 永远在集内，
 * 未绑定索引的会话在**执行面**降级为一句端中立说明（不崩、不伪造结果）——工具清单恒定。
 * @param {Object} agent — 索引面载体（`agent.memory`）；缺省时执行面降级。
 */
function advisorCodeSearchTool(agent) {
  return agent?.memory
    ? codeSearchTool(agent.memory)
    : { ...codeSearchTool(undefined), async execute() { return "(code index not available in this session)" } }
}

/**
 * 评审侧工具表（纯函数）。
 * @param {Object} agent — 索引面载体（`agent.memory`）+ 模式位（`agent.config.agent.engineering`）。
 * @param {string} reviewType — 本评审实例的**评审轨**（`"design"` ∥ `"code"`）——挂载判据的一半
 *   （`docs/core/design/BATCH-RECORD.md` §4.3）。**不给默认值**：模式 × 评审轨两项缺一即判不出，
 *   用默认值顶替就等于替调用方选了一条路。
 * @param {string|null} [batchDoc] — 本评审逐笔绑定的批次档（绝对路径）；非空 ⇒ 按下方判据追加 `batch`（写面限 `§3`）。
 * @returns {{schemas: object[], byName: Map<string, object>}}
 */
function advisorToolsFor(agent, reviewType, batchDoc = null) {
  const tools = [readTool, globTool, grepTool, lsTool, lspTool, advisorCodeSearchTool(agent), docCheckTool, docGraphReadTool, knowledgeTool, manifestReadTool]
  // BATCH-RECORD.md §4.3：挂载判据 = 绑定 ∧ ¬（工程模式 ∧ 设计轨）——具名谓词在 `messages.mjs`
  // （`reviewHoldsBatchWrite`，同一事实也决定运行期 Approval Signal 说哪一支）。工程设计轨的 §3 对一切
  // 工具通道只读、轮次块由结算写，工具给了它也只会收到一条拒——不发（fail-closed）。代码轨与普通模式照旧
  // 追加：那两条路没有设计结算可代写，而收口门读的是 §3 的段级状态行（工具面批走代码轨，评审员要写 §3
  // 就靠这一条）。未绑定 → 不挂载（fail-closed）。
  if (reviewHoldsBatchWrite(agent, reviewType, batchDoc)) tools.push(batchTool(batchDoc, { review: true, reviewType }))
  // 工具描述取完整档（设计 TOOLS §1）：评审是独立基底，不随会话 mode 变化（requirements §9.1）。
  const ordered = [...tools].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
  return { schemas: ordered.map((tool) => toOpenAISchema(tool, "normal")), byName: new Map(ordered.map((t) => [t.name, t])) }
}
// Test seam: the tool set is pure（恒在十件只读工具 + 批次档绑定條件）。
export { advisorToolsFor, advisorToolsFor as _advisorToolsFor }

/**
 * Run the advisor's tool loop: chat → execute tools → repeat.
 * Stops when the model produces text without tool calls.
 *
 * Progress lines (→ tool args) are emitted via onOutput between model bursts so
 * the panel keeps moving while the advisor explores — otherwise the panel sits
 * frozen through every tool-call phase and the review appears to have stalled.
 *
 * @param {string|null} [pinned] — 第 11 批：压缩定锚简报（评审参数构建——F13/`ADVISOR-GUARDS.md §2` #3）。
 * @param {{now?: Function, chat?: Function, describeArgs?: Function, onUsage?: Function}} [seams] — 测试缝 + ④ 端差注入点
 *   （默认 Date.now / chat / 无进度行——生产调用不传时进度行由端装配层补齐）。
 *   `seams.onUsage(usage)` 是同一注入面：每轮模型响应一到就交一次，供状态行按整会话读数（docs/cli/design/TUI.md §4）。
 *   缺省零行为（headless 嵌入没有这个读者）。
 */
async function runAdvisorToolLoop(provider, messages, onOutput, signal, agent, cwd, toolsOverride = null, reviewType, batchDoc = null, pinned = null, seams = {}) {
  const now = seams.now ?? Date.now
  const chatCall = seams.chat ?? chat
  const onUsage = seams.onUsage ?? null
  // ④ 端差注入点（CORE-UNIFICATION §2.5 #109「进度行按端注入」）：工具进度行的参数摘要
  // 是**展示面**（单源 = 核 `tool-args.mjs` `describeToolArgs`（B7 1a）；CLI 取核件转口，VSC = 卡片头），不进核。
  // 未注入 ⇒ 不发进度行（核内零端名分支——契约 5 / 10）。端在装配层传入自己的格式化器。
  const describeArgs = seams.describeArgs ?? (() => "")
  // 第 11 批硬墙 / 预算 / 尾：实现注解见下方各点；守卫函数与 renderTimeline 在 compaction.mjs。
  const { timeline, onThink, onText, onTool } = createTimelineRecorder(onOutput)
  // toolsOverride = test seam (T-TS8/9): the real advisor tool set, or a mock
  // set with controllable timing/errors.
  const { schemas: toolSchemas, byName: toolByName } = toolsOverride ?? advisorToolsFor(agent, reviewType, batchDoc)
  let turns = 0
  let toolCallCount = 0
  let reviewTextProduced = false
  let budgetNudged = false
  // #934（零落笔看门狗——§6.32.2 ②）：连续无文本产出轮计数（循环局部——单次评审运行内计数，
  // 修复轮 = 新运行 ⇒ 重新计数）+ 单次运行通报闩（文本产出后不再触发——「连续无产出」条件不回头）
  // + 本轮有无文本标记（轮顶结上一轮用）。
  let silentRounds = 0
  let stallAlerted = false
  let roundHadText = false
  const startTime = now()
  // 第 25 批（`ADVISOR-GUARDS.md §8`）：上下文预算跟随评审模型窗口——`providerSpec`（模型规格表 × provider 级
  // context 覆盖）派生；函数体内、while 轮次外一次性（provider 全场不变），两档消费见下守卫。
  const budget = advisorContextBudget(provider, agent?.config)
  // #934（零落笔看门狗——AGENT-LOOP-UPSTREAM.md §6.32.2 ②）：阈值单源（叶档 agent-tools/zero-write-watch.mjs）——
  // 函数域动态 import：模块域会与既有环（叶 → parent-channel → async-settle ↔ advisor-async → 本档）
  // 互锁（加载期 TLA 死锁）；函数运行时图已就绪，模块缓存 ⇒ 每次评审一次代价。
  const { ZERO_WRITE_ALERT_ROUNDS } = await import("../agent-tools/zero-write-watch.mjs")

  while (true) {
    // Interrupted (Ctrl+I) — stop immediately instead of spinning a fresh uncancellable signal
    if (signal?.aborted) return renderTimeline(timeline, "Advisor: interrupted.")
    
    // Check review timeout (10 minutes by default; agent.advisor.timeoutMs overrides)
    // 运行时校验（设计评审 #1，2026-08-24）：手写 config.json 的非法值（0/负数/字符串）
    // 不得静默禁用或立即触发超时——非法一律回退默认。
    const cfg = agent.config?.advisor?.timeoutMs
    const timeoutMs = (Number.isFinite(cfg) && cfg > 0) ? cfg : REVIEW_TIMEOUT_MS
    const elapsed = now() - startTime
    const remaining = timeoutMs - elapsed
    // 硬墙（`ADVISOR-GUARDS.md §4` #1）：预算用尽 → 结构化超时尾（首行 = 判定族 timeout 前缀）。
    if (remaining <= 0) {
      return renderTimeline(timeline, timeoutTail(timeoutMs, turns, toolCallCount, reviewTextProduced))
    }
    // 0.75 一次性预算提示（`ADVISOR-GUARDS.md §4` #2——同一检查点、每场评审至多一次）：注入一条 user 消息
    // 促模型在墙前收敛产出（不改语义判据、不碰提示词面）。
    if (shouldBudgetNudge(elapsed, timeoutMs, budgetNudged)) {
      budgetNudged = true
      messages.push({ role: "user", content: budgetNudgeText(elapsed, timeoutMs) })
    }
    
    if (++turns > MAX_ADVISOR_TURNS) {
      return renderTimeline(timeline, "Advisor: stopped after " + MAX_ADVISOR_TURNS + " tool rounds — the review appears to be looping. You may retry with a narrower scope.")
    }

    // #934（零落笔看门狗——§6.32.2 ② / §6.32.6 触发接线②）：轮顶结上一轮（首轮无上一轮可结）——
    // 上一轮无文本 ⇒ silentRounds += 1；越阈且未通报 ⇒ 恰一次通报（可选钩子——缺省零行为；
    // 钩子恒零抛：抛错不得上抛为评审 failed 面——实现面兜底捕获兑现）。
    if (turns > 1) {
      if (!roundHadText) silentRounds += 1
      roundHadText = false
      if (!stallAlerted && silentRounds >= ZERO_WRITE_ALERT_ROUNDS) {
        stallAlerted = true
        try { seams.onStallRound?.(silentRounds) } catch { /* #934：恒零抛 */ }
      }
    }
    
    // 压缩协作（迁出 compaction.mjs `compactContextIfNeeded`）：超限尾 ⇒ 收尾
    const contextTail = compactContextIfNeeded(messages, budget, pinned, onText)
    if (contextTail) return renderTimeline(timeline, contextTail)
    
    // LLM generation silence: the reasoning phase produces no SSE bytes for
    // seconds to tens of seconds (server-side prefill on large contexts, per
    // tool-round LLM return). A placeholder keeps the panel visibly working.
    // kind "think" (NOT "text"): the placeholder must land in the SAME buffer
    // and position as the upcoming reasoning — a "text"-kind placeholder
    // rendered BELOW the think block, and the reasoning stream appeared ABOVE
    // it ("the stream runs back to the front"). Same buffer = same spot; the
    // reasoning continues right where the placeholder sits.
    onOutput?.({ kind: "think", text: ADVISOR_THINKING_PLACEHOLDER })

    // 硬墙（`ADVISOR-GUARDS.md §4` #1）：单次请求信号 = 用户信号 × 本调用 deadline（remaining）。复合信号
    // 无条件传入（上层检查与本调用之间的中止仍必须取消请求——已 aborted 的 composite 使请求
    // 立即失败）；此处改正了原指向 provider/core.mjs 组合 AbortSignal 的陈旧注释。
    const callSignal = signal
      ? AbortSignal.any([signal, AbortSignal.timeout(remaining)])
      : AbortSignal.timeout(remaining)
    let response
    try {
      response = await chatCall(provider, {
        messages,
        tools: toolSchemas,
        signal: callSignal,
        // 模型语义参数（2026-12-03 批，台账 #133）：advisor 的 thinking ∥ reasoningEffort 经 `config.advisor`
        // 算出、由 `run.mjs` 经 `seams.modelParams` 透传——不再挂在 provider 克隆上。
        modelParams: seams.modelParams,
        // 会话设置（模型窗口声明 ∥ 档位上限）——评审窗口封顶与会话同源（2026-12-03 批）。
        settings: agent?.config,
        onToken: (t) => { if (String(t ?? "").trim()) { reviewTextProduced = true; silentRounds = 0; roundHadText = true } onText(t) },
        onReasoning: onThink,
        // LOGGING（vscode advisor/run.mjs parity——按 stage 可 grep）
        // TRACES.md §6.1 D-TR4：轨迹元数据增补——kind=advisor（评审独立于子代理——T-TR2）；role
        // 透出调用方角色（eng-coder 内嵌评审时为 "eng-coder"）；session/cwd 供轨迹对回；
        // traces 开关沿 agent.config（D-TR6）。
        logCtx: {
          stage: "advisor",
          role: agent?._role ?? null,
          kind: "advisor",
          session: agent?._sessionStart ?? null,
          cwd,
          traces: agent?.config?.traces?.enabled !== false,
        },
      })
    } catch (e) {
      // 墙判定绑信号状态（`ADVISOR-GUARDS.md §4` #1——非异常名）：① 用户信号已中止 ⇒ 原样上抛（中断语义
      // 零变）；② 复合信号已中止（墙触发）而用户信号未中止 ⇒ 结构化超时尾（形态①：抛错；
      // AbortError / TimeoutError 两名兜底——AbortSignal.timeout 的 reason 是 TimeoutError
      // DOMException）；③ 其余错误原样上抛（runAdvisorReview 的失败分类不变）。
      if (signal?.aborted) throw e
      if (callSignal.aborted || e?.name === "AbortError" || e?.name === "TimeoutError") {
        return renderTimeline(timeline, timeoutTail(timeoutMs, turns, toolCallCount, reviewTextProduced))
      }
      throw e
    }
    if (signal?.aborted) return renderTimeline(timeline, "Advisor: interrupted.")
    // 形态②（`ADVISOR-GUARDS.md §4` #1）：不抛错而返回 partial（流已有内容时中断以 partial:true 透传）——
    // 不得按普通结果收尾：墙触发（复合信号已中止）同判。
    if (callSignal.aborted && response?.partial) {
      return renderTimeline(timeline, timeoutTail(timeoutMs, turns, toolCallCount, reviewTextProduced))
    }

    // 状态行整会话总流量（docs/cli/design/TUI.md §4，用户 2026-11-28 23:21）：评审是主会话里跑得最久的一族模型会话，
    // 它不交 usage，状态行标着「整会话」而读数少了它。转发挂在「响应已拿到、尚未分派」这一点上：工具轮与收尾轮各算一 resp；
    // 缺 usage（夹具 / 旧 provider）就不交，不造一个 0（TUI.md §4「所有读数缺失时不伪造」）。
    if (response?.usage) {
      try { onUsage?.(response.usage) } catch { /* 读数转发不得把一次评审上抛成 failed 面 */ }
    }

    // No tool calls — this is the final review text. The report is this round's
    // own output, shaped through the same report-defining strip; the timeline
    // (every earlier round's exploration) is only the fallback when this round
    // produced no text (`ADVISOR-CONVERGENCE.md` §4.4).
    if (!response.toolCalls?.length) {
      const conclusion = stripProcessNarration(response.content?.trim() || "")
      // A rescued partial stream (network error after the first bytes, no signal
      // abort) is an exception path, not this round's conclusion: its report
      // stays the timeline and the partial text only backs it up. Same value as
      // before this change (batch §1 criterion C).
      const report = response.partial ? renderTimeline(timeline) || conclusion : conclusion || renderTimeline(timeline)
      return report || "Advisor: empty response — review was inconclusive"
    }

    // Push assistant message with tool calls. reasoning_content ECHO is
    // mandatory for reasoningEcho:"required" providers (deepseek/kimi): the
    // server stops returning reasoning_content on later rounds when the
    // tool-call assistant history lacks it — the observed "reasoning stops
    // after the first tool call, returns only at the final answer" symptom.
    // Mirrors the main agent's push (agent.mjs).
    const echoSpec = providerSpec(provider, agent?.config)
    messages.push(assistantEchoMessage(response, echoSpec, isThinkingRequest(seams.modelParams ?? null, echoSpec), provider ?? null))

    // B1: the SAME LLM reply's multiple read-only
    // tool calls run in PARALLEL (Promise.all) — results are backfilled in
    // toolCalls order (Promise.all preserves the input order → tool_call_id
    // never mismatches); each tool's timeout/error is captured independently
    // (the existing TOOL_TIMEOUT stays — one failing tool does not block the
    // others); progress lines are emitted in toolCalls order. The read-only
    // tool set has no side effects — no sequencing/serialization needed.
    // Scope note (round1 review #10): B1 is ONLY in-loop tool parallelism — it
    // does NOT solve the TODO "platform execution: advisor parallel calls are
    // actually serial" mystery (docs/TODO.md — LOGGING evidence item), which
    // concerns multiple advisor CALLS observed as serial, not one reply's
    // tool calls.
    const parsed = response.toolCalls.map((tc) => {
      const tool = toolByName.get(tc.name)
      let args = {}
      let parseError = null
      try {
        args = JSON.parse(tc.arguments || "{}")
      } catch (e) {
        parseError = `Error: invalid JSON in tool arguments: ${e.message}\nRaw arguments: ${(tc.arguments || "").slice(0, 200)}`
      }
      return { tc, tool, args, parseError }
    })
    toolCallCount += parsed.length
    // Progress lines first, in toolCalls order (emitted before the parallel
    // run — display order is independent of completion order).
    for (const p of parsed) {
      if (p.parseError) continue // parse-error tools get no progress line (legacy behavior)
      const argsLine = describeArgs(p.tc.name, p.args)
      onTool(`\n→ ${p.tc.name}${argsLine ? " " + argsLine : ""}\n`)
    }
    // Every tool runs CONCURRENTLY; each result/error lands in its own slot —
    // Promise.all preserves input order, so index i always matches parsed[i].
    const executed = await Promise.all(parsed.map(async (p) => {
      // Parse failure → error to model immediately (no execution)
      if (p.parseError) return p.parseError
      if (!p.tool) return `Error: unknown tool "${p.tc.name}". Available: ${[...toolByName.keys()].join(", ")}`
      // Execute with timeout (clear the timer when the tool wins the race —
      // otherwise up to MAX_ADVISOR_TURNS dangling timers accumulate)
      try {
        let timeoutId
        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error(`tool timeout after ${TOOL_TIMEOUT_MS}ms`)), TOOL_TIMEOUT_MS)
        })
        let toolPromise
        try {
          // 归一成 Promise（设计单源 = `docs/core/design/ADVISOR-CONVERGENCE.md` §18）：工具的 `execute` 允许同步
          // 返回（`doc_check` 就是一个），而下面 `finally` 里要给同一返回值挂 `.catch`——同步值上没有 `.catch`，
          // 收尾句抱 `TypeError` 盖过竞速结果，一次成功的工具调用被归成 `: "execution_error"`。
          // **别以为评审的工具集特殊**：主代理侧是 `await item.tool.execute(...)`，`await` 对同步值与 Promise 同判，
          // 那里不产生 `.catch`；评审循环是唯一在 `finally` 里挂 `.catch` 的地方，于是只有它撞。
          toolPromise = Promise.resolve(p.tool.execute(p.args, { cwd, agent, onOutput, signal }))
          return await Promise.race([toolPromise, timeoutPromise])
        } finally {
          clearTimeout(timeoutId)
          // Timeout won → toolPromise is still pending; a later rejection
          // would surface as an unhandled rejection. The race already
          // consumed the result/error in the normal path, so this no-op
          // catch only fires for the abandoned-tool case.
          toolPromise?.catch(() => {})
        }
      } catch (e) {
        const errorType = e.message.includes("timeout") ? "timeout"
          : e.message.includes("ENOENT") ? "file_not_found"
          : e.message.includes("permission") ? "permission_denied"
          : "execution_error"
        return `Error (${errorType}): ${e.message}`
      }
    }))

    // Backfill in toolCalls order (executed[i] ↔ parsed[i]); per-result
    // non-string serialization + dual-end line-aware truncation stay per-tool
    // (DUAL-END-TRUNCATION F-2 — truncate.mjs: head ≈60% + tail ≈40% — keep the
    // tail verdicts; ≤ MAX_RESULT_CHARS results pass through untouched).
    for (let i = 0; i < parsed.length; i++) {
      let result = executed[i]
      if (typeof result !== "string") result = JSON.stringify(result)

      result = truncateAdvisorResult(result, MAX_RESULT_CHARS)

      messages.push({ role: "tool", tool_call_id: parsed[i].tc.id, content: result })
    }
  }
}
// Test seam (T-TS8/9): the tool loop itself — toolsOverride injects a mock tool
// set with controllable timing/errors (the real set comes from advisorToolsFor).
export { runAdvisorToolLoop, runAdvisorToolLoop as _runAdvisorToolLoop }
