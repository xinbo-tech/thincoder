/**
 * advisor/messages.mjs — advisor user-message building (buildAdvisorUserMessage).
 * Split out of advisor.mjs to keep it under the 300-line advisory threshold
 * (.thincoder/advisor.md). System prompts live in advisor.mjs / prompts/.
 * Project-context discovery/injection lives in project-context.mjs (the D-1 registration,
 * ENGINEERING-MODE.md §2.26.3); the pre-split surface is re-exported below.
 */
import { join, relative, sep } from "node:path"
import { findReviewRepos, collectRepoSnapshots, collectChangedFiles } from "./repos.mjs"
import { buildConvergenceBody, buildConvergenceInstructions, buildPriorReviewBlock } from "./convergence.mjs"
import { loadAdvisorMd, extractConversationBackground, extractAgentResponseTable } from "./history.mjs"
import { injectProjectGuide, injectDocumentMap, injectProjectStandards, NO_GIT_NOTICE } from "./project-context.mjs"
// 拍平投影：背景段收拍平视图（响应表由 `extractAgentResponseTable` 自己拍平）。
import { flattenHistory } from "../context-push.mjs"

// Structural split (not an authority migration): the moved helpers stay reachable here.
export { findGuideRoot, injectProjectGuide } from "./project-context.mjs"

/**
 * Build the mechanical review-object declaration block (AGENT-LOOP-ASYNC-POOL.md §6.18
 * — English anchored form). Injected at the START of the review user
 * message every round: round 1 (design + code), the legacy convergence path,
 * and the round-2+ follow-up (see buildAdvisorFollowUp) — the reviewer must
 * not re-derive "who is being reviewed / why" from the documents (T-OA2:
 * every round stays anchored). Absent object → "" (legacy calls degrade to
 * the current behavior — T-OA3).
 * @param {Object|null} [object] — { type, target, status, reason, exclude }
 *   (strings; `exclude` may also be a list — joined with ", ")
 * @returns {string} the declaration block (empty when no object)
 */
export function buildObjectDeclarationBlock(object = null) {
  if (!object || typeof object !== "object" || Array.isArray(object)) return ""
  const field = (v) => (Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v))
  return [
    "## Review-object declaration (mechanical — do not infer)",
    `Review type: ${field(object.type)} | Target: ${field(object.target)} | Object state: ${field(object.status)} | Trigger: ${field(object.reason)}`,
    `Excluded (not in this review): ${field(object.exclude)}`,
    "Follow this declaration — do not infer the review target from the documents.",
    "",
  ].join("\n")
}

/**
 * 判轨谓词：挂载判据与 Approval Signal 措辞两面共用的那一半。
 * 绑定是前置条件，与「模式 × 评审轨」写在同一句合取里——判据见 `docs/core/design/BATCH-RECORD.md` §4.3：
 * 工程模式 ∧ 设计轨的轮次块由结算写，该轨的评审席没有 `batch` 工具；代码轨与普通模式照旧由绑定评审席位写。
 * 假侧含「未绑定」：工具面对无 `batchDoc` 的设计评审直接拒发（`agent-tools/advisor.mjs` 的账链门），
 * 故假侧在工具面可达的读者恒为工程设计轨；直接 API 调用方绕过工具面时，锁在假侧的那句话所说的结算与
 * 批档都不存在——那一条路不走本谓词的两支措辞。
 * 工具面的执法半句另有：`agent-tools/batch-segment-vocab.mjs` 的 `reviewWritableSegment`（判可写段号，
 * 不含绑定）——改轨判据时两处都要看，它不是本谓词的射程。
 * 三参都不给默认值：缺一即判不出，一个默认值等于替调用方选一条轨，而错的那条不报错。
 * 消费者 = `advisor/loop.mjs` 的挂载判据（拿不拿得到）与 `advisor/run.mjs` 经本档两处出口的措辞（怎么用）。
 * @param {Object} agent — 模式位载体（`agent.config.agent.engineering`）
 * @param {string} reviewType — 评审轨（`"design"` ∥ `"code"`）
 * @param {string|null} batchDoc — 本评审逐笔绑定的批次档（null/undefined = 未绑定）
 * @returns {boolean} true = 该实例持有 `§3` 写通道
 */
export function reviewHoldsBatchWrite(agent, reviewType, batchDoc) {
  const engineering = !!agent?.config?.agent?.engineering
  return !!batchDoc && !(engineering && reviewType !== "code")
}

/**
 * Approval-signal block for design reviews (round 1 and round 2+ — AGENT-LOOP-ASYNC-POOL.md §6.10 D-24b:
 * an async fix-round continuation must be able to re-approve, so the token is
 * injected into EVERY design round; the reviewer echoes it only on a clean pass).
 * §29.1 F2a (2026-09-07): BOTH values are injected — the token AND the designId
 * (anchor sentence verbatim — Copy BOTH values). designId null (legacy direct
 * callers without a resolved instance) degrades to the token-only form.
 *
 * `writesSection3`（`reviewHoldsBatchWrite` 的取值）决定 §3 那一句指向谁：持有 `batch` 工具的轨
 * 照它 `append`，落档失败要报；无写通道那一支的块由结算按报告里的 VERDICT 行写，句内只叫它把
 * VERDICT 行写进报告（工具面可达的读者 = 工程设计轨，见 `reviewHoldsBatchWrite` 的假侧说明）。
 * 两支持并存、各管一个读者——这一面随每一次设计评审发出，判不了读者，只能把两支写进句子本身
 * （`docs/core/design/BATCH-RECORD.md` §4.5 第七面）。缺省即抛：默认值会替调用方选一条轨，
 * 错的那条不报错，只把一个评审席不该看到的写口送到它手里。
 * @param {string} designToken — 本次签发的设计凭证
 * @param {string|null} designId — 设计槽 id（null → 只回显 token 的降级形）
 * @param {boolean} writesSection3 — 该评审实例是否持有 `§3` 写通道（`reviewHoldsBatchWrite(...)` 的取值）
 * @returns {string} the Approval Signal block
 */
export function buildDesignApprovalBlock(designToken, designId, writesSection3) {
  if (typeof writesSection3 !== "boolean") {
    throw new TypeError("buildDesignApprovalBlock: writesSection3 must be a boolean from reviewHoldsBatchWrite(agent, reviewType, batchDoc) — the track decides whether this instance holds a `batch` tool, so it is never defaulted")
  }
  const echo = designId
    ? `If — and ONLY if — no unresolved 🔴 (Critical) issue remains, end your reply with this exact token: [DESIGN-TOKEN:${designToken}] and this exact designId: ${designId}. Copy BOTH values verbatim — every character, including the colon and the digits after the uuid inside the token brackets; a shortened echo is flagged as truncated.`
    : `If — and ONLY if — no unresolved 🔴 (Critical) issue remains, end your reply with this exact token: [DESIGN-TOKEN:${designToken}]. Copy it verbatim — every character, including the colon and the digits after the uuid; a shortened echo is flagged as truncated.`
  const section3Line = writesSection3
    ? "Put that same verdict line on its own line inside the text you append to the batch record's §3 (`batch append`): the §3 write itself is checked the same way, and a §3 append that states no verdict — or states both — is refused before anything lands."
    : "Put that same verdict line on a line of its own in your report: the settlement reads it and writes the round block into the batch record's §3 once the report lands, and the verdict line inside that block is the one you state here. A report that states no verdict still lands its block — the verdict line is then the constant explanation line 本轮无裁定行（评审未给出 VERDICT 行）; a report that states both lands it just the same."
  return [
    "## Approval Signal",
    echo,
    "The verdict line is checked mechanically: without a `VERDICT: pass` line, or with a `VERDICT: changes-required` line, no token is issued even when the token is echoed.",
    section3Line,
    "🟡 (Advisory) and 🔵 (Note) findings do NOT block approval — list them if present, but still include the token. If any 🔴 (Critical) issue remains unresolved, do NOT include the token. A reasoned non-fix accepted by the reviewer does not block (🔴 only — 🟡/🔵 never block approval); anything else stays unresolved.",
  ].join("\n")
}

/**
 * `batchBrief` 的形状判据（两个构建面共用一句）：签名不给默认值，非字符串即抛并点名它。
 * 一个默认值等于替调用方决定「没有简报」，而空串只能是调用方算出来的结果——未绑定的评审传空串，
 * 块就不出现（`docs/core/design/ADVISOR-GUARDS.md` §2.5「参数面」）。
 * @param {string} batchBrief — 调用方算好的一段（`buildBatchBrief(...)` 的返回值 ∥ 空串）
 * @param {string} caller — 抛错点名用（两个构建函数各报自己）
 * @returns {string} 原值
 */
function requireBatchBrief(batchBrief, caller) {
  if (typeof batchBrief !== "string") {
    throw new TypeError(`${caller}: batchBrief must be a string — the caller computes it with buildBatchBrief(boundBatchDoc, cwd) and passes "" when no batch record is bound (an unbound review carries no ## Batch record block). It is never defaulted here: a default would pick that block for the caller.`)
  }
  return batchBrief
}

/**
 * Build the user message for an advisor review session.
 * @param {Object} agent — the parent agent
 * @param {Object|null} [prior] — prior issue table
 * @param {string} [reviewType] — "design" or "code" (已由工具层类型门定轨——此处无缺省；F30)
 * @param {string|null} [designToken] — token injected into the design-review prompt; the advisor echoes it only on approval
 * @param {string[]|null} [documents] — design review only: explicit list of doc paths to review (requirements + design + referenced docs).
 *   When set, the review input is built from this list ONLY — no git-diff change-set collection.
 *   When absent, the legacy git-diff-based scope is kept (backward compatible).
 * @param {string} batchBrief — the bound batch record's briefing block (`ADVISOR-GUARDS.md` §2.5), built by
 *   `buildBatchBrief`; "" when no record is bound (the block then does not appear). Required — no default.
 * @param {string[]|null} [paths] — code review only: explicit list of file/dir paths to review (deduped; shown under Review Scope)
 * @param {Object|null} [object] — review-object declaration (AGENT-LOOP-ASYNC-POOL.md §6.18 D-OA1/D-OA3):
 *   { type, target, status, reason, exclude } — mechanically injected at the
 *   start of the user message; absent → no injection (legacy calls unchanged).
 * @param {string|null} [designId] — F2a: injected next to the token in the
 *   Approval Signal (both values — the reviewer copies both verbatim); null →
 *   token-only degradation (legacy direct callers).
 * @param {boolean} writesSection3 — 本评审实例是否持有 `§3` 写通道（`reviewHoldsBatchWrite` 的取值，由
 *   `run.mjs` 算一次传进来）。**不给默认值**：绑定值在本档手里没有，就地判只能写成常量。
 * @returns {string} the user message
 */
export function buildAdvisorUserMessage(agent, prior, reviewType, designToken = null, documents = null, batchBrief, paths = null, object = null, designId = null, writesSection3) {
  requireBatchBrief(batchBrief, "buildAdvisorUserMessage")
  const body = buildAdvisorUserMessageInner(agent, prior, reviewType, designToken, documents, batchBrief, paths, object, designId, writesSection3)
  // B 构建自愈（F12/`ADVISOR-GUARDS.md §2` #1）：design + token 且输出不含逐字信号 ⇒ 尾包补齐 Approval Signal。
  // 覆盖所有出口（含 code 形态分支降级态与 legacy 收敛分支）——既有分支语义零改：已在分支内
  // 注入过的路径因 `[DESIGN-TOKEN:{token}` 逐字在场而不重复追加（幂等）。
  if (reviewType !== "design" || !designToken) return body
  if (body.includes(`[DESIGN-TOKEN:${designToken}`)) return body
  return `${body}\n\n${buildDesignApprovalBlock(designToken, designId, writesSection3)}`
}

/** 内层构建（无自愈尾包）。设计评审每轮走这里：首轮无 prior 参考块，轮 2+ 带 prior 参考块，其余消息形态相同。 */
function buildAdvisorUserMessageInner(agent, prior, reviewType, designToken = null, documents = null, batchBrief, paths = null, object = null, designId = null, writesSection3) {
  requireBatchBrief(batchBrief, "buildAdvisorUserMessageInner")
  // prior = the full prior review output (string) when a convergence round is
  // being built (decision 2026-08-08 — verbatim injection, model understands it).
  // Deterministic: only _advisorRound > 0 with stored output counts.
  const p = prior ?? ((agent._advisorRound || 0) > 0 ? agent._lastAdvisorOutput : null)

  const parts = []
  // Review-object declaration FIRST — D-OA1: at the start of the user message
  // (after the system prompt, before the review content). Covers every design
  // round and code round 1 here; the code-review round-2+ path prepends it in
  // buildAdvisorFollowUp (T-OA2 — every round stays anchored).
  const declaration = buildObjectDeclarationBlock(object)
  if (declaration) parts.push(declaration)
  // 批档简报（`ADVISOR-GUARDS.md` §2.5）：位次 = 对象声明之后、`## Design Review` ∥ `## Review Scope` 之前
  // ——读者先拿到任务书与裁定的所在（§1），再读到被判的对象正文。空串 = 未绑定，块不出现。
  if (batchBrief) parts.push(batchBrief)
  const docList = Array.isArray(documents) ? documents.filter((d) => typeof d === "string" && d.trim()) : []
  const pathList = Array.isArray(paths) ? [...new Set(paths.filter((p) => typeof p === "string" && p.trim()))] : []
  // 评审范围项 = 指南 ∥ 标准层 ∥ 文档地图共用的**同一份操作数**（序 = 喂给 `findGuideRoot` 的那个序）。
  // 只算一处：两条 base 推导同源的前提是三个调用点拿到的确实是同一份列表。
  const scopeFiles = [...pathList, ...docList]

  // Project guide FIRST in EVERY review path (code AND design): the map
  // to the requirements docs is needed for design reviews too (design must fit
  // the requirements, not just the methodology). The design branch early-returns
  // below — the guide must be injected before that return. Project root is
  // discovered from the review scope (code paths AND design-doc paths, so a
  // documents-only design review still finds the subproject guide).
  const guideRoot = injectProjectGuide(agent, parts, scopeFiles)

  // Design review — EVERY round (decision 2026-11-16: no convergence decay; each
  // round re-reads the whole scope against the complete criteria). Round 2+ adds
  // the prior review output as a REFERENCE block below.
  if (reviewType === "design") {
    const repos = findReviewRepos(agent)
    parts.push("## Design Review")
    // FR15/P8: no git → change-set context is unavailable. Say it (never silent).
    if (repos.length === 0) {
      parts.push(NO_GIT_NOTICE)
      parts.push("")
    }
    if (docList.length > 0) {
      // Explicit review scope (engineering mode, FR2): the caller hands over the
      // doc list — the advisor reviews ONLY these. No git-diff change-set
      // collection: diff-based discovery reviewed unrelated files, and untracked
      // design docs were invisible to git diff anyway (ENGINEERING-MODE.md §2.4).
      parts.push("The documents below are the review scope — the review target is these documents only. Do not scan git diff; reading other files is allowed where a criterion needs it (feasibility, affected-file size), but findings outside these documents are out of scope.")
      parts.push("")
      parts.push("## Documents to Review")
      parts.push(docList.map((d) => `- ${d} — Read this file in full`).join("\n"))
      parts.push("")
    } else {
      // Backward-compatible fallback (no documents): discover docs via git status/diff.
      parts.push("The following changes are a design document. Review it against the project's methodology.")
      parts.push("")

      // List changed file paths explicitly — new design docs are untracked,
      // so git diff HEAD won't show their content; the advisor must read the file itself
      const changedFiles = collectChangedFiles(repos, agent.cwd)
      if (changedFiles.length > 0) {
        parts.push("## Changed Files")
        parts.push(changedFiles.map((f) => `- ${f}`).join("\n"))
        parts.push("")
        parts.push("Read each changed file in full — untracked files are not shown in the diff below.")
        parts.push("")
      }

      // Pre-collected changes — the design doc diff.
      const snapshots = collectRepoSnapshots(repos, agent.cwd)
      if (snapshots.length > 0) {
        parts.push("## Design Document (git diff)")
        parts.push(...snapshots)
        parts.push("")
      }
    }

    // Engineering mode: the project standards section — read from the project's own
    // declaration (`docRoot.standards`); three states, each machine-distinguishable:
    // undeclared / declared-but-unreadable / injected. Never a probed convention name (PO-2).
    // The base is derived inside the injector from this review's scope (the owning project of
    // those paths) — NOT from `guideRoot`: the guide's root is the nearest AGENTS.md, which is a
    // different question, and under a workspace anchor it is the anchor (no manifest ⇒ state 1).
    if (agent.config?.agent?.engineering) {
      injectProjectStandards(agent, parts, scopeFiles)
    }

    // Document map: derived from the manifest `docRoot` (declared roots' README, then their common
    // ancestor); neither → explicit degradation sentence (never a silent skip). Same base as the
    // standards face (one derivation, two consumers).
    injectDocumentMap(agent, parts, scopeFiles)

    parts.push("## Instructions")
    if (docList.length > 0) {
      parts.push("1. Read every document in the Documents to Review list in full — review ONLY those files.")
    } else {
      parts.push("1. Read the design document fully.")
    }
    parts.push("2. Review against: completeness (all requirements covered?), feasibility (can this be built?), methodology compliance (does it follow the project's standards as provided?), clarity (specific enough?), acceptance criteria (verifiable?), scope (appropriate?).")
    parts.push("3. If the ## Project Guide (AGENTS.md) section above is present, also check requirement fit: does the design match what the requirements documents it points to actually ask for?")
    parts.push("4. Do NOT run git diff or look for code changes — there are none at this stage.")
    parts.push("5. If you find issues, produce your review table with the format: | # | Category | Severity | Issue | Suggestion |. If the design passes, no table is needed.")
    // Round 2+: the prior review output and the agent's fix claims travel as
    // REFERENCE — they keep the reviewer from re-reporting what is already fixed,
    // and they are explicitly NOT the verification list (this round is a full
    // review at the same standard as the first).
    if (p && (agent._advisorRound || 0) > 0) {
      const response = extractAgentResponseTable(agent.history, agent._advisorResponseAnchor ?? undefined)
        || "(Agent did not provide a response table — report every issue the current file state shows)"
      parts.push("")
      parts.push(buildPriorReviewBlock(p, response))
    }
    if (designToken) {
      parts.push("")
      parts.push(buildDesignApprovalBlock(designToken, designId, writesSection3))
    }
    return parts.join("\n")
  }

  // Convergence data (round 2+). LEGACY COMPATIBILITY PATH: the normal code-review
  // flow routes convergence rounds through buildAdvisorFollowUp (fresh session,
  // decision d698434); a design review never reaches here (it returns above, every round).
  // This block only fires for direct external callers of buildAdvisorUserMessage
  // with a stored prior review output. Kept to avoid breaking those. Same rule as buildAdvisorFollowUp: the FULL prior review
  // output is injected verbatim (decision 2026-08-08 — the model understands it;
  // no table/header/phrase parsing).
  // NOTE: this legacy path does NOT apply escapeLiteralEscapes (that lives in
  // advisor.mjs and importing it here would create a top-level module cycle).
  // Direct callers must escape the injected output themselves if the parent
  // conversation can quote literal "\x"/"\u" sequences (server 400 risk).
  if (p && (agent._advisorRound || 0) > 0) {
    const scopeFiles = resolveScopeFiles(agent, paths)
    const response = extractAgentResponseTable(agent.history, agent._advisorResponseAnchor ?? undefined)
      || (scopeFiles?.length
        ? "(Agent did not provide a response table — perform a fresh review of: " + scopeFiles.slice(0, 10).join(", ") + ")"
        : "(Agent did not provide a response table — perform a fresh review of the files named in the system prompt context)")
    const round = (agent._advisorRound || 0) + 1
    parts.push(buildConvergenceBody(p, response, round, scopeFiles))
    parts.push("")
    parts.push("---")
    parts.push("")
  }

  if (pathList.length > 0 || docList.length > 0) {
    parts.push("## Review Scope")
  }
  if (pathList.length > 0) {
    parts.push("Review these code files/directories — read them in full for context:")
    parts.push("")
    parts.push(pathList.map((p) => `- ${p}`).join("\n"))
    parts.push("")
  }
  if (docList.length > 0) {
    // Code-review path only — a design review returns inside its own branch above.
    parts.push("The documents below define acceptance criteria and review context. Read them for context, then read the code files specified in the review scope. Judge the implementation against these documents.")
    parts.push("")
    parts.push("## Documents to Review")
    parts.push(docList.map((d) => `- ${d} — Read this file in full`).join("\n"))
    parts.push("")
  }

  // Conversation background — recent user↔assistant exchanges for intent context
  const background = extractConversationBackground(flattenHistory(agent.history))
  if (background) {
    parts.push("## Conversation Background (recent turns)")
    parts.push(background)
    parts.push("")
  }

  // Review criteria
  const criteria = loadAdvisorMd(agent.cwd)
  parts.push("## Review Criteria")
  parts.push(criteria)
  if (guideRoot) {
    // Requirement-fit is a first-class dimension when the project guide was
    // found — the criteria file (advisor.md) may not mention it (legacy).
    parts.push("")
    parts.push("Additional criterion: **requirement fit** — does the implementation match what the requirements documents (referenced by the Project Guide above) actually ask for?")
  }
  parts.push("")

  // Engineering mode: project standards (declaration-only, same helper as the
  // design path) — undeclared degrades visibly (PO-2). Base = this review's scope's owning
  // project (same derivation as the document map), not `guideRoot`.
  if (agent.config?.agent?.engineering) {
    injectProjectStandards(agent, parts, scopeFiles)
  }

  // Instructions — round-aware: re-reviews skip convention discovery entirely.
  // These are SUPPLEMENTARY reminders to the system prompt's numbered workflow —
  // deliberately not renumbered as a competing sequence.
  const isReReview = p && (agent._advisorRound || 0) > 0
  parts.push("## Instructions")
  parts.push("1. IMPORTANT: the review scope lists the files under review — always verify current file state with `read` before judging. Never decide based on earlier snapshots alone.")
  if (isReReview) {
    const round = (agent._advisorRound || 0) + 1
    parts.push(...buildConvergenceInstructions(round, pathList))
  } else {
    parts.push("2. " + (guideRoot
      ? "The `## Project Guide (AGENTS.md)` section above maps the project — read the requirements/design documents it points to (they are the primary reference for requirement-fit). Use `read` to load those documents."
      : "No AGENTS.md was found at the project root — rely on the conversation background for the user's requirements. If the requirements are unclear, state so explicitly."))
    parts.push("3. `read` the files in the Review Scope in full — they define exactly what to inspect. Batch independent reads/greps in a single reply instead of one call per round-trip.")
    parts.push("4. Use `grep` or `lsp` to trace callers, imports, and dependencies — only where the diff leaves genuine doubt.")
    parts.push("5. Produce your review table based on the review criteria above. Do not re-read content you already have.")
    parts.push("6. You may also flag other issues: crashes, data loss, logic errors — anything obvious. This is the convergence protocol: round 1 is the full review, later rounds only re-verify.")
  }
  parts.push("")
  parts.push("Return your review as a markdown table (or a clear statement that everything is fine).")

  return parts.join("\n")
}

/**
 * Resolve the review surface for the convergence fallback: explicit `paths`
 * win; otherwise the runtime mutation record (_touchedFiles, ABSOLUTE) is
 * normalized to cwd-relative so the fallback list matches the relative-path
 * norm the reviewer sees everywhere else. Paths outside cwd are relativized
 * with path.relative — never a mixed absolute/relative list.
 */
export function resolveScopeFiles(agent, paths) {
  const normalize = (p) => {
    // sep-guarded prefix check — /proj vs /project-other must not collide
    const abs = p === agent.cwd || p.startsWith(agent.cwd + sep) ? p : join(agent.cwd, p)
    return relative(agent.cwd, abs)
  }
  if (Array.isArray(paths)) return [...new Set(paths.map(normalize))]
  if (agent._touchedFiles?.length) {
    return [...new Set(agent._touchedFiles.map(normalize))]
  }
  return null
}

