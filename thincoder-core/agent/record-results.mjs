/**
 * record-results.mjs — tool result commit + mutation accounting (split from
 * agent.mjs 2026-08-30, consult P2: the 100-line loop was pure bookkeeping
 * mixed into the run loop; it now lives behind one call).
 *
 * Contract (moved verbatim from the run loop):
 *  - Multimodal tool results ({ text, images }) close the tool pairing with a
 *    tool message, then inject the images as a multimodal user message — but
 *    NEVER between tool messages of parallel calls (strict providers 400 when
 *    a tool message does not immediately follow its assistant tool_calls), so
 *    image injections are DEFERRED until all results are committed.
 *  - Non-vision models get a text-only System-reminder instead of image parts
 *    (image parts 400 on every subsequent request — defense-in-depth).
 *  - FILE_MUTATORS invalidate advisor/verify state (code changed → prior
 *    review/verify is stale); non-mutating side-effect tools (bash/git)
 *    invalidate verify only (user decision 2026-08-08: reviews trigger on
 *    code mutations, not environment changes).
 *  - advisor calls always advance _advisorRound (convergence budget counts
 *    attempts, not successes — 轮次仅作提示词衰减与显示，**无机械上限**). §15 F16 (2026-09-11 第 13 批): the SYNC
 *    called-mark is gated by the single incomplete-tail predicate
 *    (advisorIncompleteMarker) — a truncated-then-settled CODE review must not
 *    count as covered (the guard re-pushes); design reviews keep the mark
 *    (no code face — settle-side `failureVerdict` parity).
 *  - Mutations feed _touchedFiles and fire-and-forget memory reindex.
 */
import { pushReal, pushInject, flattenHistory } from "../context.mjs"
import { logEvent, errText } from "../log.mjs"
import { specForModel } from "../config.mjs"
import { FILE_MUTATORS, toolTouchPaths } from "./helpers.mjs"
import { capHistoryImages } from "../provider/normalize.mjs"
import { resolve } from "node:path"
import { advisorRuns, stripApprovedSuffix } from "../agent-tools/advisor-async.mjs"
import { looksLikeReviewOutput, advisorIncompleteMarker } from "../advisor/run.mjs"
// #949（评审 history 串台面）：同步面投递水印单点（叶档——零环）。
import { noteReviewDelivered } from "../agent-tools/review-facts.mjs"
// #1178：动作级只读分类（settings get ∥ manifest read ∥ 工具自声明 isReadonlyAction）不失效 verify——谓词单源 = dispatch-gates。
import { readonlyActionOf } from "./dispatch-gates.mjs"
// 跨轮投影的**账本采集点**（CONTEXT-COMPACTION.md §1.1 · 台账 #2395）：每一条工具结果入史的同时记一笔
// 运行记账（验证命令与结果摘要）；变更文件面仍走 `_touchedFiles` 既有归集（不另立第二份清单）。
import { noteTurnToolFacts } from "./turn-projection.mjs"
// 归属表（收口取材的判据一）：记账的同时写下「这笔写服务哪一批」——`_touchedFiles` 形状一字不动。
import { recordAttribution } from "./batch-attribution.mjs"

let _reindexFile = null

/** 动作级只读分类的入参（畸形 ⇒ null——谓词自守；解析口径同 dispatch 相位一）。 */
function actionArgsOf(toolCall) {
  try { return JSON.parse(toolCall.arguments || "{}") } catch { return null }
}

export async function recordToolResults(agent, toolByName, results) {
  // Multimodal user messages (injected images / not-injected reminders) must NOT be pushed
  // between tool results of parallel calls — strict providers (DeepSeek) 400 when a tool
  // message does not immediately follow its assistant tool_calls. Defer to after the loop.
  // real: image injections are real messages (pushReal → _fullHistory); reminders go to the pending queue.
  const deferredUserMsgs = []

  for (const { toolCall, result, ok } of results) {
    const tool = toolByName.get(toolCall.name)
    // 运行记账先于三条入史分支（多模态 ∥ 普通 ∥ 非视觉提醒）——一条结果只记一次。
    noteTurnToolFacts(agent._turnLedger, { toolCall, result, ok })
    // Multimodal tools return JSON { text, images } — inject as multimodal user message
    if (tool?.multimodal && ok) {
      try {
        const parsed = JSON.parse(result)
        if (parsed.images?.length) {
          // tool message first — closes the tool_call pairing (OpenAI API requires tool result immediately after assistant with tool_calls)
          pushReal(agent, { role: "tool", tool_call_id: toolCall.id, name: toolCall.name, content: parsed.text })
          if (specForModel(agent.provider.model).multimodal) {
            // then inject multimodal user message with base64 images for the model to actually "see" them on the next turn
            deferredUserMsgs.push({
              real: true,
              msg: {
                role: "user",
                content: [{ type: "text", text: parsed.text }, ...parsed.images],
              },
            })
          } else {
            // Non-vision model: image parts must never enter history — text-only APIs 400 on them on EVERY
            // subsequent request, poisoning the conversation. (read_image itself already refuses; this is defense-in-depth.)
            deferredUserMsgs.push({
              real: false,
              msg: {
                role: "user",
                content: `[System reminder: the image returned by ${toolCall.name} was NOT injected — model ${agent.provider.model} does not support image input. Do not call ${toolCall.name} again under this provider; verify visual output programmatically instead.]`,
              },
            })
          }
          continue
        }
      } catch { /* Parse failure doesn't affect normal tool messages */ }
    }
    pushReal(agent, { role: "tool", tool_call_id: toolCall.id, name: toolCall.name, content: result })
    if (tool && ok) {
      if (FILE_MUTATORS.has(toolCall.name)) {
        // Direct file edit — code was changed. The prior advisor review and
        // verify are stale: a review that ran before the edit no longer
        // covers the current file state.
        // fix A（2026-09-07）：mutation-seq 记账已移到 dispatch
        // runOne 执行成功即刻（唯一记账点——取代本批后段 + agent.mjs 中断分支——不双计）——
        // 此处仅剩 guard 标志失效（顺序语义：批内同消息的 sync advisor 提交仍在其后置位）。
        agent._mutatedThisRun = true
        agent._calledAdvisorThisRun = false
        agent._verifiedThisRun = false
        agent._verifyPassed = undefined
      } else if (!tool.readonly && !readonlyActionOf(tool, toolCall.name, actionArgsOf(toolCall)) && !tool.sideEffectExempt) {
        // Non-mutating side-effect tools (bash, git): do NOT invalidate the
        // advisor review — a review is triggered by CODE MUTATIONS only
        // (user decision 2026-08-08: the guard rule is "review after code
        // changes", not "review after any environment change"; bash is
        // barred from writing files, so it cannot change the reviewed code).
        // Verify IS invalidated: its state snapshot (git diff, file list)
        // may be stale after git/shell operations.
        // #1178：动作级只读（settings get ∥ manifest read 一类）非侧效——verify 保持有效。
        if (agent._verifiedThisRun) {
          agent._verifiedThisRun = false
          agent._verifyPassed = undefined
        }
      }
      if (toolCall.name === "verify") agent._verifiedThisRun = true
      if (toolCall.name === "advisor") {
        // AGENT-LOOP-ASYNC-POOL.md §6.10 D-24b (settle accounting split — fix #2): an ASYNC launch returns an
        // ack and settles later — the settle callback owns its called/round/token
        // accounting. Only the SYNC path (depth>0 / explicit async:false) accounts
        // here — per-review instance round++ (marker-keyed by tool call id) + the
        // legacy mirror._advisorRound_ counter stays for display/back-compat.
        // REFUSED launches (type gate / scope guard / same-scope in flight / launch
        // refusal) count as neither a call nor a completion: no called-mark (the guard
        // must keep pushing until a review really runs), no round advance.
        const refused = agent._advisorRefusals?.has(toolCall.id)
        const asyncAck = agent._advisorAsyncAcks?.has(toolCall.id)
        if (refused) {
          agent._advisorRefusals.delete(toolCall.id)
        } else if (asyncAck) {
          agent._advisorAsyncAcks.delete(toolCall.id)
        } else {
          const reviewId = agent._advisorSyncCalls?.get(toolCall.id)
          const run = reviewId !== undefined ? advisorRuns(agent).get(reviewId) : undefined
          // #949：工具结果已入史（上方 pushReal）⇒ 本评审响应表取件下界落定（run 缺省零写）。
          if (run) noteReviewDelivered(agent, run)
          // F16 同步面（第 13 批——ADVISOR-GUARDS.md §6）：未完成尾 + 非设计面
          // （含类型不可判——run 缺失的 legacy 直调）⇒ 不置「已覆盖」（与 settle 面
          // 逐条 parity；设计评审保持计入——无代码面）。
          const incomplete = advisorIncompleteMarker(String(result))
          // P0-3（F11/§6.2）：两轨同判——不完整评审不计覆盖（design 轨不再例外）；
          // P0-2：陈旧结算同样不计覆盖（run.stale 由同步设计路径置位）。
          if (!incomplete && !run?.stale) {
            agent._calledAdvisorThisRun = true
            // ADVISOR-CONVERGENCE.md §6.4 B 复位点 2（同步面）：评审覆盖成立 ⇒ 本未评审周期结束，
            // 下一周期起于完整预算（未完成尾不计——与覆盖标记同一判据分摊）。
            agent._advisorReminders = 0
            agent._advisorHonestySent = false
          }
          if (reviewId !== undefined) {
            if (run) {
              run.round++
              agent._advisorRound = run.round
              // Prior of round 2+ = the last REVIEW-LOOKING output (run.mjs parity).
              // F2e: the sync settle's engine-approved suffix (stored on the
              // run by settleDesignReview) is stripped with exact truncation — the
              // prior never carries the raw token / designId.
              // #863 关闭点轻量化（父侧批·五裁定㈡——与 settle 面同族守卫）：closed 实例零消费面
              // （续跑仅取 open）——关闭后不写回 priorOutput（否则关闭点释放被覆盖）。
              // P3：不完整报告不作 prior（与 run.mjs / advisor-settle.mjs 同判）。
              if (run.open && looksLikeReviewOutput(result) && advisorIncompleteMarker(String(result)) === null) {
                run.priorOutput = stripApprovedSuffix(result, run.approvedSuffix)
              }
            } else {
              agent._advisorRound++
            }
            agent._advisorSyncCalls.delete(toolCall.id)
          } else {
            // Direct/legacy callers without a resolution marker — plain mirror
            // increment (the per-review registry never saw this call).
            agent._advisorRound++
          }
        }
      }
      if (FILE_MUTATORS.has(toolCall.name)) {
        try {
          const args = JSON.parse(toolCall.arguments)
          const paths = toolTouchPaths(tool, args)
          const touched = []
          for (const p of paths) {
            if (typeof p !== "string" || !p) continue // 非字符串项不拖累合法路径（与 dispatch / VSC 消费面同口径）
            const abs = resolve(agent.cwd, p)
            if (!agent._touchedFiles.includes(abs)) agent._touchedFiles.push(abs)
            touched.push(abs)
            if (agent.memory) {
              // Fire-and-forget: don't block the agent loop on indexing.
              // Reuses a single cached import; a failure is logged, not injected into the
              // conversation (injecting it as a reminder made the model chase an indexer hiccup).
              if (!_reindexFile) {
                const mod = await import("../memory.mjs")
                _reindexFile = mod.reindexFile
              }
              _reindexFile(agent.memory, agent.cwd, abs).catch((e) => {
                logEvent("memory:reindex-failed", { tool: toolCall.name, path: abs, err: errText(e, 200) })
              })
            }
          }
          // 归属与路径同一笔记（`agent._batchDoc` 由 spawn 绑定；未绑定 ⇒ 不入表，收口按本批判）。
          recordAttribution(agent, touched, agent._batchDoc)
        } catch { /* #327：畸形 args（含 null）/ 畸形路径不再裸抛——touchedFiles 尽力而为 */ }
      }
    }
  }

  // All tool results committed — now safe to inject deferred multimodal user messages
  for (const { real, msg } of deferredUserMsgs) {
    if (real) pushReal(agent, msg)
    else pushInject(agent, msg)
  }
  // #853 D-PR32：注入面同函数同预算——history 本体驱逐最老图片（防无界膨胀；发送前另有副本面同函数）。
  // 机读线按轮嵌套：预算作用在拍平视图上，按各轮内层长度切片写回（未命中的消息对象仍是原引用）。
  if (deferredUserMsgs.some((d) => d.real)) {
    const flat = flattenHistory(agent.history)
    const capped = capHistoryImages(flat)
    if (capped !== flat) {
      let at = 0
      agent.history = (Array.isArray(agent.history) ? agent.history : []).map((t) => {
        const n = Array.isArray(t?.messages) ? t.messages.length : 0
        const messages = capped.slice(at, at + n)
        at += n
        return { ...t, messages }
      })
    }
  }
}
