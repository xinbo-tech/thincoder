/**
 * advisor/run.mjs — advisor execution: provider resolution and the review entry
 * point. Message building lives in advisor.mjs; the tool loop lives in loop.mjs
 * and the context/limit/tail guards in compaction.mjs（第 11 批硬帽拆分——
 * run.mjs 原 498/500；既有 import 面经 re-export 保持不变）。
 */
import { existsSync } from "node:fs"
import { isAbsolute, resolve } from "node:path"
import { findProvider } from "../config.mjs"
import { prepareAdvisorMessages } from "../advisor.mjs"
import { buildObjectDeclarationBlock, buildDesignApprovalBlock, reviewHoldsBatchWrite } from "./messages.mjs"
import { appendCitationReport } from "./citations.mjs"
import { findProjectContextRoot } from "./project-context.mjs"
import { runAdvisorToolLoop } from "./loop.mjs"
import { estimateTokens, advisorIncompleteMarker } from "./compaction.mjs"
import { batchDocForReview } from "../agent-tools/batch.mjs"
import { buildBatchBrief } from "../agent-tools/batch-read.mjs"
import { projectRootView } from "../manifest-discovery.mjs"
import { resolveProjectRootForFile } from "../doc-graph.mjs"

/**
 * 多项目父工作区下对齐 advisor 工作锚：
 * - 单项目仓（`projectRootView(anchorCwd).state !== "workspace"`）恒原样返回 `anchorCwd`；
 * - 多项目父工作区（如 `D:\teamcode`）下，若 `boundBatchDoc` / `documents` / `paths` 全部落入同一个子仓根，
 *   则把 `advisorCwd` 对齐到该子仓根，避免评审员用仓内相对路径 `read` 时报 `ENOENT`。
 */
export function resolveAdvisorCwd(anchorCwd, { boundBatchDoc = null, documents = null, paths = null } = {}) {
  if (!anchorCwd) return anchorCwd
  const absAnchor = resolve(anchorCwd)
  try {
    if (projectRootView(absAnchor).state !== "workspace") return anchorCwd
    const candidates = [
      boundBatchDoc,
      ...(Array.isArray(documents) ? documents : []),
      ...(Array.isArray(paths) ? paths : []),
    ].filter((p) => typeof p === "string" && p.trim())
    if (candidates.length === 0) return anchorCwd
    const roots = new Set()
    for (const raw of candidates) {
      const abs = isAbsolute(raw) ? resolve(raw) : resolve(absAnchor, raw)
      if (!existsSync(abs)) continue
      const subRoot = resolveProjectRootForFile(abs, absAnchor)
      if (subRoot && resolve(subRoot) !== absAnchor) roots.add(resolve(subRoot))
    }
    return roots.size === 1 ? [...roots][0] : anchorCwd
  } catch {
    return anchorCwd
  }
}

// 拆分后 import 面（既有导出名逐一保面——re-export；谓词为本批新增）。
export { ADVISOR_THINKING_PLACEHOLDER, MAX_RESULT_CHARS, renderTimeline as _renderTimeline } from "./compaction.mjs"
export { advisorToolsFor, advisorToolsFor as _advisorToolsFor } from "./loop.mjs"
export { runAdvisorToolLoop as _runAdvisorToolLoop } from "./loop.mjs"
export { advisorIncompleteMarker } from "./compaction.mjs"

/** B 启动拒绝前缀（`ADVISOR-GUARDS.md §2` #2）——稳定契约单源（三消费点同串）：run.mjs 生成；同步工具面
 *  据此登记 `_advisorRefusals`；异步结算面据此不置 `_calledAdvisorThisRun`。 */
export const ADVISOR_LAUNCH_REFUSAL_PREFIX = "Advisor: design review launch refused"

/** Resolve the advisor's provider: cfg.provider/model when set, otherwise the main agent's provider */
export function resolveAdvisorProvider(agent) {
  const cfg = agent.config?.advisor
  if (cfg?.provider) {
    try {
      // F-1 (ISSUE-FIX-BATCH): children carry no agent.providers (spawn childConfig copies the
      // parent config) — fall back to config.providersList (.length: [] must not skip the list).
      const provider = findProvider(agent.providers?.length ? agent.providers : agent.config?.providersList ?? [agent.provider], cfg.provider)
      // F-2a (MODEL-400-FIX)：无 cfg.model 时渠道克隆须重派生 model——渠道裸克隆会丢 model 键
      // → 无 model 请求 → serde 400。
      // 2026-10-09 清除批（与 CLI `cmd-advisor` 同族收正）：模型面 = **父解析单档**——渠条目不携
      // 模型（渠道单值模型退场）⇒ 无 cfg.model 取父运行模型 `agent.provider?.model`；两者皆无 →
      // chat 前 `assertProviderModel` fail-fast（不静默）。
      const result = cfg.model ? { ...provider, model: cfg.model } : { ...provider, model: agent.provider?.model }
      // 2026-12-03 批（台账 #133）：模型语义参数（thinking ∥ reasoningEffort）**不再写到本克隆上**——
      // 它们由 `resolveAdvisorModelParams(agent)` 单独算出，逐调用经 `chat(provider, { modelParams })` 下发
      //（用户裁定「不应该有任何 provider 级别的模型参数」）。
      return result
    } catch (e) {
      // Provider not found or lookup failed — fall back to main provider, but surface the reason
      console.warn(`[advisor] resolveAdvisorProvider: ${e.message}`)
    }
  }
  const provider = { ...agent.provider }
  if (cfg?.model) provider.model = cfg.model
  // 2026-12-03 批（台账 #133）：模型语义参数不再写在 provider 克隆上——见 `resolveAdvisorModelParams`。
  return provider
}

/** Advisor 的模型语义参数（2026-12-03 批，台账 #133）：住**调用方设置对象** `agent.config.advisor`
 *（`cfg.thinking` ∥ `cfg.reasoningEffort`），逐调用经 `chat(provider, { modelParams })` 下发，**不再写到
 * provider 克隆上**（用户裁定「不应该有任何 provider 级别的模型参数」）。
 * 台账 #329 / `MODEL-SPECS.md §15.4-3`：off 形须**活着到达载荷层**——载荷层 off 门首款 =
 * `modelParams.thinking === null`（`provider/core.mjs` 的 `chatImpl`）；归一为 `undefined` 会让该门永不开
 * （effort 族 advisor 关思考静默失效）。显式 off 同清**继承档**（会话 `reasoningEffort` 不得随行——随行则
 * 显式档支先命中、off 意图作废）。`false`（非法原值）仍归一「不设」（零变）。 */
export function resolveAdvisorModelParams(agent) {
  const cfg = agent?.config?.advisor
  const out = { ...(agent?.modelParams ?? {}) }
  if (cfg?.thinking === null) {
    out.thinking = null
    delete out.reasoningEffort
  } else if (cfg?.thinking === false) delete out.thinking // invalid raw value — normalized away
  else if (cfg?.thinking !== undefined) out.thinking = cfg.thinking
  if (cfg?.reasoningEffort !== undefined) out.reasoningEffort = cfg.reasoningEffort
  return out
}

/** Review-looking guard (async settle parity): a markdown table row or ≥200 chars of prose counts as a prior. */
export function looksLikeReviewOutput(text) {
  const trimmed = String(text ?? "").trim()
  return /\|.*\|.*\|/.test(trimmed) || trimmed.length >= 200
}

/**
 * 压缩定锚简报（F13/`ADVISOR-GUARDS.md §2` #3）——**由评审参数构建**（非模型输出）：对象声明 / 文档清单 /
 * 批档简报（§2.5——与用户消息同一段文本）/ Approval Signal 三锚；重内容（项目指南 / 方法论 / 文档地图）不入 pin
 * （压缩的意义所在）。
 * 形态逐字见 `ADVISOR-GUARDS.md §2` #3（首行为机械化重挂说明）。
 * `batchBrief` 不给默认值：它与用户消息那一段必须逐字同值（同一次发起、一处算），默认值就是第二处。
 */
function buildPinnedBrief(reviewType, documents, batchBrief, object, designToken, designId, writesSection3) {
  const docList = Array.isArray(documents) ? documents.filter((d) => typeof d === "string" && d.trim()) : []
  const parts = ["[review brief — re-attached after context compaction; the original review request is no longer in the context]"]
  const declaration = buildObjectDeclarationBlock(object)
  if (declaration) parts.push(declaration.trimEnd())
  if (batchBrief) parts.push(batchBrief.trimEnd())
  if (docList.length > 0) {
    parts.push("## Documents to Review")
    parts.push(docList.map((d) => `- ${d} — Read this file in full`).join("\n"))
  }
  if (reviewType === "design" && designToken) parts.push(buildDesignApprovalBlock(designToken, designId, writesSection3))
  return parts.join("\n\n")
}

/**
 * Run an advisor review. reviewType: "code" or "design" (the top-level type is validated at the tool gate — F30; this entry point consumes the already-decided value). Returns review text or null when skipped.
 * @param {string|null} [designToken] — injected into the design-review prompt; the advisor echoes it only on approval.
 * @param {string[]|null} [documents] — design review only: explicit list of doc paths to review; passed through to the message builder.
 * @param {string[]|null} [paths] — code review only: explicit list of file/dir paths to review.
 * @param {Object|null} [object] — review-object declaration (AGENT-LOOP-ASYNC-POOL.md §6.18 D-OA1/D-OA3): { type, target, status, reason, exclude }; absent → legacy behavior (no injection).
 * @param {string|null} [designId] — F2a: injected next to the design token in
 *   the Approval Signal (passed through to the message builders).
 */
export async function runAdvisorReview(agent, reviewType, callbacks, designToken = null, documents = null, paths = null, object = null, designId = null) {
  const onOutput = callbacks?.onOutput
  const signal = callbacks?.signal
  // 整会话 usage（docs/cli/design/TUI.md §4）：带回调的调用方（同步 tool 与异步评审池）把父会话 onUsage 传进来，读数进状态行；本身不消费 usage。
  const onUsage = callbacks?.onUsage ?? null
  const startTime = Date.now()

  // Advisor reviews are ALWAYS available (2026-08-21 semantic refactor): the
  // former advisor.enabled gate is removed — review capability has no off
  // switch; only the guard (completion pushback) is opt-in via advisor.guard.

  // 撤 cap / 撤计数据（2026-09-18 用户裁定——ADVISOR-CONVERGENCE.md §3.1）：本执行体**无任何按计数
  // 拒发预检**（原 cap 内防线 + 同 doc-set 连败停止内防线整体退场；轮次仅作提示词衰减与显示）。
  // 失败路径的出口 = 失败结论块（`advisor-settle.mjs` 结算出口，两轨共用——ADVISOR-GUARDS.md §7）。
  const provider = resolveAdvisorProvider(agent)
  // BATCH-RECORD.md §4.3 批次档写通道的绑定——**与评审轨无关**：携了可读 `batchDoc` 即绑定
  // （判据单源 = `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.15）。同步路径 = 调用方（advisor
  // 工具）传入的 callbacks.batchDoc（本笔发起时点的绑定值）；异步路径 = 池条目 `entry.start()` 传入的
  // 同一逐笔快照（条目字段 `batchDoc`，不读活的实例字段）。
  // 工具面批走代码轨，评审员靠这一绑定才拿得到写 §3 的手；按轨截断 ⇒ 那一轨永远没有写通道，
  // `§3` 只能编或永远挂着（用户 2026-11-01 11:43 否掉的那件事）。
  // 绑定先于消息构建算一次：用户消息与定锚简报喂的是同一个判轨值，不是各算一次。
  const boundBatchDoc = batchDocForReview(agent, documents, callbacks)
  // 单仓恒取 agent.cwd；多项目父工作区下若批档/评审路径落于同一子仓，自动对齐子仓根防相对路径 ENOENT。
  const advisorCwd = resolveAdvisorCwd(agent.cwd, { boundBatchDoc, documents, paths })
  const writesSection3 = reviewHoldsBatchWrite(agent, reviewType, boundBatchDoc)
  // 批档简报（`ADVISOR-GUARDS.md` §2.5）：**一次算、两处消费**（与 `boundBatchDoc` ∥ `writesSection3` 同款）——
  // 用户消息与压缩定锚简报喂同一个值；未绑定 ⇒ 空串（块不出现，这是调用方算出来的结果，不是签名替他选的默认）。
  const batchBrief = buildBatchBrief(boundBatchDoc, advisorCwd)

  const messages = prepareAdvisorMessages(agent, reviewType, designToken, documents, batchBrief, paths, null, object, designId, writesSection3, advisorCwd)

  // B 启动断言（fail-closed——`ADVISOR-GUARDS.md §2` #2）：设计评审请求内**必须**携带与本次签发 token 精确
  // 对应的 Approval Signal——构建面补不上就拒绝启动（不发"请回显一个不存在的 token"的请求）。
  // 拒绝报告前缀 `Advisor: design review launch refused` = 稳定契约（同步工具面据此登记
  // _advisorRefusals；异步结算面据此不置 _calledAdvisorThisRun）。工具路径恒签发 token ⇒
  // 该拒绝为直接调用方兜底（防御纵深——正常链不可达，如实注）。
  if (reviewType === "design") {
    const missing = !designToken
      ? "no design token was minted"
      : (messages.some((m) => m.role === "user" && String(m.content ?? "").includes(`[DESIGN-TOKEN:${designToken}`))
        ? null
        : "the request does not carry the approval signal")
    if (missing) {
      return `${ADVISOR_LAUNCH_REFUSAL_PREFIX} — ${missing}. Nothing was sent: a request that asks the reviewer to echo a token it cannot see would break the credential chain. Re-run advisor(type='design') to mint a fresh token.`
    }
  }

  // BATCH-RECORD.md §4.3 批次档写通道（上方的 `boundBatchDoc` ∥ `writesSection3`——本条与用户消息同值）。
  // F13/`ADVISOR-GUARDS.md §2` #3：压缩定锚简报（评审参数构建——压缩触发时由 compaction 重挂）。
  const pinned = buildPinnedBrief(reviewType, documents, batchBrief, object, designToken, designId, writesSection3)

  try {
    // #934（零落笔看门狗——§6.32.6 触发接线②）：评审族闸位钩子转发（callbacks 不供 `onStall` ⇒
    // `onStallRound: undefined` ⇒ 环路零行为——同步径（advisor 工具）不供钩子）。
    const result = await runAdvisorToolLoop(provider, messages, onOutput, signal, agent, advisorCwd, null, reviewType, boundBatchDoc, pinned, {
      onStallRound: callbacks?.onStall,
      // 模型语义参数（2026-12-03 批，台账 #133）：advisor 的 thinking ∥ reasoningEffort 住 `config.advisor`，
      // 逐调用经 `chat(provider, { modelParams })` 下发（不再写到 provider 克隆上）。
      modelParams: resolveAdvisorModelParams(agent),
      // 整会话 usage：评审的模型轮也计进状态行（docs/cli/design/TUI.md §4）。
      // 调用方没传 onUsage（headless / 直调）⇒ loop 内不交，不吞读数也不造 0。
      onUsage,
    })

    // Host-verified citations (decision d698434): mechanically check every
    // `file:line: content` reference in the review against the CURRENT file
    // state. LLMs cannot self-enforce the evidence rule — the model may quote
    // the prior table instead of re-reading (three consecutive false reports
    // cited pre-fix line content). Unverified citations must not support a
    // push-back; the parent agent sees the verification report.
    // F14/`ADVISOR-GUARDS.md §3`：解析候选 = cwd + 评审对象声明范围派生根（scope = documents + paths）。
    let final = result
    if (!result.trimStart().startsWith("Advisor:")) {
      // P2-8：引文围栏 = 被审档的归属项目根（不是 advisorCwd）——workspace 锚未对齐时，
      // advisorCwd 是 workspace 根，围栏会放过同 workspace 另一个项目的文件。
      const scope = [...(documents ?? []), ...(paths ?? [])]
      const citationBase = findProjectContextRoot(advisorCwd, scope) ?? advisorCwd
      // scope 转绝对（相对 advisorCwd）——围栏基准换成归属项目根后，派生根必须按原锚解析，
      // 否则 `resolve(base, 相对路径)` 会双重拼接。
      const scopeAbs = scope.map((p) => (typeof p === "string" && p.trim() ? resolve(advisorCwd, p) : p))
      final = appendCitationReport(result, citationBase, { scope: scopeAbs })
      // Success path: keep the FULL review output for convergence rounds —
      // round 2+ injects this verbatim and the model understands it (decision
      // 2026-08-08: prior-table hard parsing removed; no phrase/header matching).
      // Guard: only store outputs that actually carry a review — a markdown
      // table row (`| a | b | c |`) or substantial prose (>200 chars). An
      // empty or tool-progress-only reply must not become the "prior review"
      // of round 2+.
      // P3：不完整报告不作 prior——含超时尾的表格输出形态上是评审，内容残缺；
      // 下一轮从它起算会让收敛从一份不完整清单开始。
      const looksLikeReview = looksLikeReviewOutput(final) && advisorIncompleteMarker(final) === null
      if (looksLikeReview) {
        agent._lastAdvisorOutput = final
      }
    }

    // Log review statistics for observability
    const elapsed = Math.round((Date.now() - startTime) / 1000)
    const toolCallCount = messages.filter((m) => m.role === "tool").length
    const tokensUsed = estimateTokens(messages)
    onOutput?.({
      kind: "text",
      text: `\n[advisor] Review completed: ${elapsed}s, ${toolCallCount} tool calls, ~${Math.round(tokensUsed / 1000)}k tokens\n`,
    })
    return final
  } catch (e) {
    if (e.name === "AbortError" && signal?.reason?.interrupt) throw e
    
    // 细化错误类型
    const errorType = e.message.includes("rate limit") || e.message.includes("429") ? "rate limit"
      : e.message.includes("timeout") ? "timeout"
      : e.message.includes("network") || e.message.includes("ECONNREFUSED") ? "network"
      : e.message.includes("context length") ? "context_too_long"
      : "unknown"
    
    const retryAdvice = errorType === "rate limit"
      ? "Wait a moment and retry. Consider using a cheaper model for advisor."
      : errorType === "timeout"
        ? "The model took too long. Try with a narrower scope."
        : errorType === "context_too_long"
          ? "Reduce the scope (fewer files/paths) or use a model with larger context window."
          : "You may retry or proceed to verify manually."
    
    return `Advisor: review failed (${errorType}) — ${e.message || "unknown error"}. ${retryAdvice}`
  }
}
// Host-verified citations — moved to citations.mjs (kept re-exported here for
// import compatibility: tests and callers import from run.mjs).
export { extractCitations, verifyCitations, appendCitationReport } from "./citations.mjs"
