/**
 * escalate-async.mjs — async 飞刀 runner (ESCALATE.md §5 — R17, 2026-09-06).
 *
 * The subagent action:"escalate" is DEFAULT-async at depth 0 (decision ③: the
 * depth-0-only escalate flips to async like every other background family;
 * `async: false` keeps the legacy synchronous flight). An async escalate runs in
 * the SHARED "other" pool domain (decision Q2 🅰 — the entry lives in
 * `_asyncSubagents` with role "escalate"/_pool "other", so it shares the 4-slot
 * other domain with explore/plan/coder spawns — capacity, queueing, refill,
 * status and cancel all come from the generic machinery):
 * - launch → ack {id, role:"escalate", status:"running"|"queued"[, position]};
 *   the turn ends naturally, the session suspends (poolLive counts the entry).
 * - settle THREE-WAY classification (review #4): done → merge-all mutations back
 *   into the parent's bookkeeping + overlap warning appended to the report
 *   (report-level, not a gate — round2 #4); error (child failure / turn cap) →
 *   partial mutations merged ONLY when the parent did not touch overlapping
 *   files since launch (overlap → no merge + differences listed in the report);
 *   cancelled → never reaches the digest stream (D-M6 — no merge, stopped
 *   reminder).
 * - the classified report lands in `_pendingAsyncResults`（pending 单容器 +role——
 *   ASYNC-RESULT-CONTAINER.md D2——挂起期 settle 移交）when the settle happens in a
 *   suspension, or stays pooled for the turn-end collection otherwise;
 *   injectAsyncResult's escalate
 *   role branch delivers the digest ("报告已 merge——可继续处置" — the action
 *   domain still follows the consuming turn's tier — no family exception).
 */
import { relative, isAbsolute } from "node:path"
import { runAgent, createAgent, DEFAULT_SUBAGENT_TURNS, excludeSubagentTools } from "../agent.mjs"
import { runWithContinue, TURN_CAP_MARK, wrapChildCallbacks } from "../agent/spawn-child.mjs"
// TUI-OOM-ROOTCAUSE·AGENT-LOOP.md §9.2：子代理人读线窗口常量（单源——store 零依赖）。
import { RECORD_WINDOW_MESSAGES } from "../session-store.mjs"
import { logEvent } from "../log.mjs"
import { deathLine } from "../abort-provenance.mjs"
import {
  mergeChildMutations, runningPoolCount, poolDomainOf, poolLimitsFor, ASYNC_POOL_LIMITS, enqueueAsk,
} from "./subagent-async.mjs"
import { refreshQueuedTokens, nextSubagentId, consumeSubagentToken, assertPoolKeyFree } from "./subagent-scheduler.mjs"
import { mutationSeqOf } from "./advisor-async.mjs"
// ASYNC-RESULT-CONTAINER.md D3/D6：settle 公共收尾单点 + child signal 构建单点
import { bindChildController, buildChildSignal, settleAsyncEntry } from "./async-settle.mjs"
import { registerTurnCapCheckpoint } from "./checkpoint.mjs"
import { drainInjectedQueue } from "./subagent-run.mjs"
// SSH-TO-CODER T3（batch 2026-11-26-ssh-to-coder）：飞刀结清时排空它自己的 ssh 池
import { discardSshSessions } from "./ssh-session.mjs"

/** Parent-side mutations (absolute paths) committed AFTER the escalate launch —
 *  the overlap scan feeds the settle classification (review #4/round2 #4: the
 *  parent may have edited files while the flight ran). */
function parentMutationsSince(parent, launchSeq) {
  const out = []
  for (const m of parent?._mutLog ?? []) {
    if (m.seq <= (launchSeq ?? -1)) continue
    for (const p of m.paths ?? []) if (!out.includes(p)) out.push(p)
  }
  return out
}

/** Files BOTH sides touched since launch (case-insensitive key on win32 —
 *  filesOverlap precedent). */
function overlapPaths(parent, launchSeq, childTouched) {
  const since = parentMutationsSince(parent, launchSeq)
  if (since.length === 0 || !childTouched?.length) return []
  const key = (p) => (process.platform === "win32" ? String(p).toLowerCase() : String(p))
  const sinceKeys = new Set(since.map(key))
  const hits = childTouched.filter((p) => sinceKeys.has(key(p)))
  // relative display form (touchedFilesNote precedent)
  const cwd = parent?.cwd
  return hits.map((p) => {
    const r = relative(cwd, p)
    return r && !r.startsWith("..") && !isAbsolute(r) ? r : p
  })
}

/** Escalate-side touched files, relative display (or a placeholder). */
function childTouchedDisplay(child, cwd) {
  const touched = child?._touchedFiles ?? []
  if (touched.length === 0) return "(none recorded)"
  const shown = touched.map((f) => {
    const r = relative(cwd, f)
    return r && !r.startsWith("..") && !isAbsolute(r) ? r : f
  })
  return shown.join(", ")
}

/** Relative touched-file list (mirror of the sync path's note). */
function touchedFilesNote(child, cwd) {
  const touched = child?._touchedFiles ?? []
  if (touched.length === 0) return ""
  const shown = touched.map((f) => {
    const r = relative(cwd, f)
    return r && !r.startsWith("..") && !isAbsolute(r) ? r : f
  })
  return `\nTouched files: ${shown.join(", ")}`
}

/**
 * Async escalate settle — three-way classification (ESCALATE.md §5 D-R17b review #4):
 *  - done: merge ALL mutations (the escalation's changes are the parent's —
 *    verify/advisor guards must see them) + overlap warning into the report
 *    (report-level hint — not a gate — round2 #4);
 *  - error (child failure / turn cap): partial mutations merge ONLY without a
 *    parent-side overlap — overlap → NO merge + differences listed (the report
 *    carries both sides so the model can decide);
 *  - cancelled: nothing merges, never reaches pending (D-M6 — stopped reminder).
 * Runs BEFORE the pending transfer / digest injection. Mutates entry.report /
 * entry.error into the FINAL digest body (the family wording rides
 * injectAsyncResult's escalate branch).
 */
export function classifyEscalateSettle(parent, entry) {
  if (entry.cancelled) return { cancelled: true }
  // AGENT-LOOP-ASYNC-POOL.md §4（TUI-OOM-ROOTCAUSE）——childAgent 语义面：settle 分类（touched 摘要/partial
  // merge）与 status/observe 摘要的读取源；**消化注入完成后释放**（池内未消化窗口不释放——表 2 候选 2 否决）；
  // fallback 面（无 `_daSession`）由 `releaseSettledEntry`（async-settle.mjs）置 null（逐字沿用）；会话态
  // （`_daSession`）注入后改调 `releaseChildHold`（仅释放 `childAgent`——`report` 保留至销账 / 升级；
  // §6.31.4 ∥ KD-DA7）。
  const child = entry.childAgent
  const touched = child?._touchedFiles ?? []
  const overlap = overlapPaths(parent, entry.launchSeq, touched)
  const hasError = entry.error != null
  const raw = hasError ? entry.error : entry.report
  if (hasError) {
    // error branch (child failure / turn cap — review #4): partial mutations
    // merge ONLY when the parent did not touch overlapping files since launch.
    // childAgent may be null when the flight died before child creation (advisor
    // 复评 🟡2——防御：无 child 即无 partial mutations——不 merge 不崩）。
    const merged = child != null && overlap.length === 0 && mergeChildMutations(parent, child)
    let decision = ""
    if (merged) {
      decision = `\nPartial changes merged into the parent's bookkeeping (no parent-side overlap since launch).`
    } else if (overlap.length > 0) {
      decision = `\nPartial changes NOT merged — the parent changed overlapping files while this escalate ran: ${overlap.join(", ")}. Escalate-side changes: ${childTouchedDisplay(child, parent?.cwd)}. Review the conflict and decide what to keep (report-level — not a gate).`
    }
    // (nothing to merge + no overlap → the plain error report stands alone)
    entry.error = `${raw}${decision}`
    entry.report = null
    return { cancelled: false, merged, overlap }
  }
  // done — merge-all + overlap warning into the report (report-level — not a gate)
  const merged = mergeChildMutations(parent, child)
  const overlapNote = overlap.length > 0
    ? `\n⚠ Overlapping writes: the parent changed ${overlap.join(", ")} while this escalate ran — mutations merged all the same; review those files before building on the report (report-level warning — not a gate).`
    : ""
  entry.report = `${raw}${overlapNote}`
  return { cancelled: false, merged, overlap }
}

/**
 * Launch the async escalate (preflights already passed in executeEscalateAction):
 * pool admission into the shared OTHER domain → entry in `_asyncSubagents`
 * (generic queue/refill/status/cancel machinery) → ack. The flight starts on
 * entry.start() (immediately, or later via maybeRefillAsync when a slot frees).
 */
export function launchEscalateAsync(parent, ctx, launch) {
  const { task, provider, tag, effortNote, modelParams } = launch
  parent._asyncSubagents ??= new Map()
  parent._asyncQueue ??= []
  // Async id allocation (AGENT-LOOP-SUBAGENT.md §6.7.3 precedent): reserve the relay
  // counter at launch — the returned id stays stable while the entry sits queued.
  // The [model] token (TUI block creation) is DEFERRED to actual start so queued
  // flights don't paint an empty panel block (subagent-parity).
  // SUBAGENT-ID-COUNTER-AGENT（2026-09-09）：取号统一走 nextSubagentId（池活续号
  // 兜底——counter 载体= agent 本体 _subAgentCounter——跨 run/跨压缩存活）。
  const id = nextSubagentId(parent)
  // ED-5（AGENT-LOOP-SUBAGENT.md §6.21）一次性取号令牌消费（同步配对——本函数内取号 →
  // 消费无 await 间隙）；断言通过即置 undefined（防同一令牌跨站点复用）。
  consumeSubagentToken(parent, id, "escalate launch", "escalate")
  const relayPrefix = `escalate#${id}/`
  const entry = {
    id, role: "escalate", relayPrefix,
    _pool: poolDomainOf("escalate"), // other — shares the domain with explore/plan/coder (AGENT-LOOP-ASYNC-POOL.md §6.10 D-24a)
    status: "queued",
    position: undefined,
    report: null, error: null, done: false, cancelled: false,
    promise: null, _settle: null, _settleSeq: 0,
    model: provider.model ?? null,
    startedAt: null,
    turn: 0, maxTurns: 0,
    controller: null,
    _files: undefined, _dependsOn: undefined,
    childAgent: null,
    tag, effortNote, launchSeq: mutationSeqOf(parent),
  }
  const limits = poolLimitsFor(parent)
  entry.status = runningPoolCount(parent, entry._pool) >= (limits[entry._pool] ?? ASYNC_POOL_LIMITS[entry._pool])
    ? "queued" : "running"
  entry.promise = new Promise((res) => { entry._settle = res })
  const ctrl = new AbortController()
  entry.controller = ctrl
  // D6 buildChildSignal 单点（ASYNC-RESULT-CONTAINER.md——D5 同款：_sessionSignal 兜底）·
  // #98 链结单点（interrupt 豁免面——Ctrl+I 不逐链中止池内子代理）。
  bindChildController(ctrl, buildChildSignal(parent, ctx))
  // Turn mirror (⟦ev⟧turn from the child runAgent → entry.turn/maxTurns — status parity).
  const flight = async () => {
    entry.status = "running"
    entry.position = undefined
    entry.startedAt = Date.now()
    ctx.callbacks?.onToken?.(relayPrefix + "⟦ev⟧async\x1e")
    ctx.callbacks?.onToken?.(relayPrefix + "[model]" + (provider.model ?? ""))
    const child = createAgent({
      provider,
      tools: excludeSubagentTools(parent.tools), // TOOLS.md §6.4：子代面按面排除（行内改——本档 Δ±0）
      config: parent.config,
      cwd: parent.cwd,
      memory: parent.memory,
      // G3（施工②）：overlay 摘除——coder 人格槽由 assemblePrompt 场景表承载（G3 映射）。
      role: "coder",
    })
    entry.childAgent = child // settle 分类/status touched 摘要绑定（start 时刻）
    // 2026-12-03 批（台账 #133）：escalate 池的 effort 覆盖（已钳制）住子 agent 会话视图
    //（`modelParams` 不再是 provider 条目属性；不传 ⇒ 沿用 `createAgent` 给的父会话视图）。
    if (modelParams) child.modelParams = modelParams
    child._historyWindow = RECORD_WINDOW_MESSAGES // TUI-OOM-ROOTCAUSE·AGENT-LOOP.md §9.2：子代理人读线窗口（四处创建点同置）
    child._logId = relayPrefix.slice(0, -1)
    // SUBAGENT-UPSTREAM-CHANNEL（§6.27.4 W3——escalate **async**：工具返回注走异步形）。
    child._upstream = { parent, label: relayPrefix.slice(0, -1), sync: false }
    logEvent("child:spawn", { role: "escalate", id: child._logId, kind: "async", status: "running", ms: 0 })
    const childCallbacks = wrapChildCallbacks(relayPrefix, ctx.callbacks ?? {})
    const relayOnToken = childCallbacks.onToken
    if (relayOnToken) {
      childCallbacks.onToken = (t) => {
        const ev = String(t).match(/^⟦ev⟧turn\x1e(\d+)\x1e(\d+)\x1e/)
        if (ev) {
          entry.turn = Number(ev[1]) || 0
          entry.maxTurns = Number(ev[2]) || 0
        }
        return relayOnToken(t)
      }
    }
    const runner = ctx.runAgent ?? runAgent
    const runOpts = {
      depth: 1,
      maxTurns: parent.config?.agent?.subagentTurns ?? DEFAULT_SUBAGENT_TURNS,
      signal: entry.controller.signal,
      // §2.5 #78 并入：escalate 子代理输出流式（VSC subagent-escalate-async 同款豁免）。
      streamOutput: true,
      // SUBAGENT-OBSERVE-SEND 缺口补配（`docs/core/design/TURN-CAP-CONTINUE.md` §3.1「兑现后的消费路径」）：send 注入队列
      // 回合边界消费（否则续段文本静默丢弃）。空队列 no-op。
      consumeInjected: (ag) => { drainInjectedQueue(entry, ag ?? child) },
    }
    // 权限按 async 子代理同款装配：AUTO 直放行；手动档经父 _permQueue（并行子代理
    // 审批不叠弹窗）——背景飞行撞门时无 handler → denied 不悬挂（D-S7 同规则）。
    const childPermission = parent.autoApprove
      ? async () => true
      : async (name, toolArgs) => {
          if (!ctx.onPermissionRequest) return false
          // 残环批（2026-09-16）：询问名携归属键（`escalate#<id>/<tool>`——端侧键形解析的
          // 输入契约；原裸 `escalate/${tool}` 无 id ⇒ 并行条目归属歧义）
          const ask = () => ctx.onPermissionRequest(`${entry.relayPrefix.slice(0, -1)}/${name}`, toolArgs)
          return enqueueAsk(parent, "_permQueue", ask)
        }
    const report = await runWithContinue(
      (childAgent, input, cbs, opts) => runner(childAgent, input, cbs, opts),
      child, task,
      { ...childCallbacks, onPermissionRequest: childPermission },
      runOpts,
      {
        // F8（TURN-CAP-CONTINUE.md §1 #7）：撞帽 ⇒ 父代理检查点（同池、同载具——send 兑现 /
        // cancel 走既有 abort ⇒ partial + TURN_CAP_MARK）；原 AUTO 自动 resume 由 #7 取代。
        askContinue: (e) => registerTurnCapCheckpoint(child, entry, { turn: e.turn, signal: entry.controller.signal }),
        onDeclined: (e, output) => `escalate (${tag})${entry.effortNote} ${TURN_CAP_MARK} (${e.turn} turns) — work may be partial; review recent_changes before deciding next steps.\nPartial output: ${output.slice(0, 2000)}`,
      },
    )
    // done: compose the post-op body (the settle classification appends the
    // overlap warning / merge notes afterwards)
    return `escalate (${tag})${entry.effortNote} post-op report:\n${report || (child._capturedOutput ?? "").slice(0, 4000)}${touchedFilesNote(child, parent.cwd)}`
  }
  entry.start = () => {
    flight()
      .then((report) => {
        // Turn-cap partial (runWithContinue auto-declined) classifies as the ERROR
        // branch (design: 撞 turn cap = error — partial-merge decision applies):
        // move it to entry.error so the classification + error digest wording fire.
        if (String(report).includes(TURN_CAP_MARK)) entry.error = report
        else entry.report = report
      })
      .catch((e) => {
        // 运行失败/中止：错误文本落 entry.error（子代理同款——cancel 分支忽略它；
        // Ctrl+I 中止的残条目由收尾消化带错误文本——不落空 "(no report)" digest）。
        const child = entry.childAgent
        // AGENT-LOOP-SUBAGENT.md §6.12 第 3 条合成器（第 24 批）：原 message 前缀逐字保留 + 来源后缀
        entry.error = `escalate (${tag}) error: ${deathLine(e, entry.controller?.signal)}\nPartial output: ${(child?._capturedOutput ?? "").slice(0, 2000)}`
      })
      .finally(() => {
        // SSH-TO-CODER T3：飞刀子代理退出即清它自己的 ssh 池（撞帽挂起那段除外——
        // `_turnCapRec` 在场表示暂停可续跑，那时清池会让续跑段拿到墓碑）。
        // 用 `entry.childAgent`：`child` 是 `flight` 内的 const，本闭包看不见它（见评审 🔴 N）。
        if (!entry._turnCapRec && entry.childAgent) discardSshSessions(entry.childAgent)
        // settle 公共收尾单点（ASYNC-RESULT-CONTAINER.md D3——settleAsyncEntry）：日志三连
        // /cancelled 分支（出池+墓碑+⟦ev⟧stopped+提醒）/挂起分流（pending 单容器+出池——
        // 统一守卫 !parentAborted——D4）/公共尾部（settleSeq/_settle/唤醒 waiter + 腾槽补位
        // ——helper 尾部恒补）统一走共享 helper。族特有 hook = 三分类 merge 决策
        // （classifyEscalateSettle——done/error 分类；cancelled 不经此——helper cancelled
        // 分支先行）。
        settleAsyncEntry(parent, entry, {
          pool: parent._asyncSubagents,
          ctx,
          onAccounting: () => {
            // Three-way settle classification (done/error/cancelled — review #4)：
            // done → merge-all + 重叠警告；error → 无父侧重叠才 partial merge；
            // cancelled 不经此（helper cancelled 分支先行）。
            void classifyEscalateSettle(parent, entry)
          },
        })
      })
  }
  // ED-5（§6.21）入池键守卫：同 id 二次入池 = 覆写（静默丢报告 + status/cancel 错址）⇒ 抛错。
  assertPoolKeyFree(parent._asyncSubagents, id, "escalate")
  parent._asyncSubagents.set(String(id), entry)
  logEvent("child:spawn", { role: "escalate", id: `escalate#${id}`, kind: "async", status: entry.status, ms: 0 })
  if (entry.status === "queued") {
    parent._asyncQueue.push(entry)
    entry.position = parent._asyncQueue.length
    refreshQueuedTokens(parent, ctx.callbacks?.onToken)
    return JSON.stringify({ id: String(id), role: "escalate", status: "queued", position: entry.position })
  }
  entry.start()
  return JSON.stringify({ id: String(id), role: "escalate", status: "running" })
}
