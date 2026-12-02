/**
 * advisor-settle.mjs — advisor settle accounting + mutation log + stale / freeze
 * determination（2026-09-11 第 11 批自 advisor-async.mjs 拆出；
 * 既有 import 面经 advisor-async.mjs **re-export 保持不变**
 * （noteMutations / mutationSeqOf / reviewIsStale / settleAdvisorRun）。
 *
 * 内容 = 迁入（逐字搬移含注释）+ 本批两处接线：
 *  - `settleAdvisorRun` —— 记账本体零改（轮次 / 陈旧 / token D1 落盘 / prior）；A 族
 *    未完成判定改用单谓词 `advisorIncompleteMarker`（ADVISOR-GUARDS.md §1 消费点 1/2）：design 结算经
 *    `settleDesignReview(…, { incomplete })` 未完成即不签发；code 完成守卫同谓词
 *    （旧 `^` 锚首行失败正则退役——六形态语义零丢，含 review_failed 字符串
 *    resolve 形态）；
 *  - `inflightDesignReviewConflict` —— E 族（F17/ADVISOR-GUARDS.md §5）D5 冻结窗口冲突检测：与
 *    `reviewIsStale` 同族（同 docAbs / 同 normAbs）、仅扫 running 且未取消的设计条目
 *    （dispatch Phase-1 预闸消费）。
 *
 * 第 33 批（2026-09-11——评审失败护栏）：`normAbs` 本体迁 `review-facts.mjs`
 * （原处 re-export 保面）；**2026-09-18 顾问面治理批**：计数落账（`designReviewOutcome` →
 * `noteDesignReviewOutcome`）随会话级计数器整体退场——改治**失败结论**：结算出口按
 * `settlementCriterion`（纯函数单源，`advisor/notice.mjs`）追加结论块（**两轨共用**——
 * ADVISOR-GUARDS.md §7）。记账本体 / 陈旧判定 / 轮次 / token 落盘零改。
 */
import { persistEngTokens } from "../token-ttl.mjs"
import { settleDesignReview, stripDesignTokenEcho, stripApprovedSuffix } from "./design-token.mjs"
import { looksLikeReviewOutput, advisorIncompleteMarker, ADVISOR_LAUNCH_REFUSAL_PREFIX } from "../advisor/run.mjs"
import { isCodePath, loadProjectDeclaration } from "../conventions.mjs"
import { logEvent } from "../log.mjs"
// 第 33 批（评审失败护栏）：`normAbs` 迁 `review-facts.mjs`（中立模块——陈旧判定与事实面共用同一归一）；
// 2026-09-18：结算分类 / 结论文案单源迁 `advisor/notice.mjs`（纯函数、零状态、零计数载体）。
import { normAbs } from "./review-facts.mjs"
import { settlementCriterion, buildSettlementConclusion, scopeSummary } from "../advisor/notice.mjs"

// ─────────────────────────────────────────────────────────────────────────────
// Mutation log (stale-review determination — fix #2: FILE_MUTATORS after the
// review launch make the settle stale: no called-mark, no token, guard re-pushes)
// ─────────────────────────────────────────────────────────────────────────────

export function mutationSeqOf(agent) {
  return agent._mutationSeq ?? 0
}

/** Record a file-mutation commit — bounded ring feeding the stale scan. paths = ABSOLUTE.
 *  唯一记账点（fix A）：dispatch runOne 写执行成功即刻调用（取代批后段 + 中断分支——
 *  不双计）；mergeChildMutations（子代理合入）是独立事件面。 */
export function noteMutations(agent, paths) {
  const list = (paths ?? []).filter((p) => typeof p === "string" && p.length > 0)
  if (list.length === 0) return
  agent._mutationSeq = (agent._mutationSeq ?? 0) + 1
  const log = agent._mutLog ??= []
  log.push({ seq: agent._mutationSeq, paths: [...new Set(list)] })
  if (log.length > 200) log.splice(0, log.length - 200)
}

// 第 33 批（评审失败护栏）：`normAbs` 本体迁 `review-facts.mjs`；原处 re-export 保既有 import 面
// （advisor-async / 测试）零变。
export { normAbs } from "./review-facts.mjs"

/** Stale = a mutation committed after the launch touched the review's face:
 *  code reviews judge the CODE face; design reviews judge their OWN documents. */
export function reviewIsStale(agent, entry) {
  const log = agent?._mutLog
  if (!Array.isArray(log) || log.length === 0) return false
  const since = log.filter((m) => m.seq > (entry.launchSeq ?? -1))
  if (since.length === 0) return false
  if (entry.reviewType === "design") {
    const scope = (entry.docAbs ?? []).map((p) => normAbs(p, agent?.cwd))
    if (scope.length === 0) return false // no explicit doc scope — nothing to judge stale
    const set = new Set(scope)
    return since.some((m) => (m.paths ?? []).some((p) => set.has(normAbs(p, agent?.cwd))))
  }
  // Code face = the shared classifier (thincoder-core/conventions.mjs) — one authority with
  // the design gate and the mutation guard (PORTABILITY FR12 / PO-10).
  const conv = loadProjectDeclaration(agent?.cwd)
  return since.some((m) => (m.paths ?? []).some((p) => isCodePath(normAbs(p, agent?.cwd), conv)))
}

/**
 * E 族（F17/ADVISOR-GUARDS.md §5 E-3d）——D5 冻结窗口写前拦截的冲突检测：设计评审**在途**（点火 → 结算）
 * 期间，父侧对被审文件集（`docAbs` = 声明文档集，含批次档）的写入会被 dispatch 预闸拒绝。
 * 判据与 `reviewIsStale` **同源**（同一 docAbs / 同一 normAbs）；仅扫 **running 且未取消**
 * 的设计条目（已结算 / 已取消条目不拦——结算后写不再致 stale、取消的结算早退不判）。
 * 保守残余（如实注）：回合中止后池清前的窗口可能拒一笔不致 stale 的写（保守方向）。
 * @param {Object} agent
 * @param {string[]} absPaths — 本次写将触碰的路径（ABS——调用方 resolve(agent.cwd, p)）
 * @returns {{id: string, path: string}|null} 命中评审 id + 冲突路径（ABS），无冲突 null
 */
export function inflightDesignReviewConflict(agent, absPaths) {
  // P0-2：同步轨与异步轨同判——同步设计评审登记在 `_syncAdvisors`（同形条目），
  // 冻结窗必须两池都扫，否则 `async:false` 的在途评审护不住被审档。
  const pools = [agent?._asyncAdvisors, agent?._syncAdvisors]
  const wanted = (absPaths ?? [])
    .filter((p) => typeof p === "string" && p.length > 0)
    .map((p) => normAbs(p, agent?.cwd))
  if (wanted.length === 0) return null
  for (const pool of pools) {
    if (!(pool instanceof Map) || pool.size === 0) continue
    for (const entry of pool.values()) {
      if (!entry || entry.reviewType !== "design") continue
      if (entry.status !== "running" || entry.cancelled || entry.done) continue
      const scope = (entry.docAbs ?? []).map((p) => normAbs(p, agent?.cwd))
      if (scope.length === 0) continue
      const set = new Set(scope)
      for (const p of wanted) if (set.has(p)) return { id: String(entry.id), path: p }
    }
  }
  return null
}

/**
 * Settle accounting (fix #2/#4 — runs when a non-cancelled review settles,
 * BEFORE the pending transfer / digest injection):
 *  1. round++ (attempts count — parity with the legacy _advisorRound++ budget);
 *  2. stale determination — mutated targets since launch → no called-mark, no token;
 *  3. non-stale: code review → _calledAdvisorThisRun = true; design review →
 *     token echo check (settleDesignReview: slot + instance close; single-value
 *     mirror retired per DESIGN-TOKEN-SETTLEMENT D3) + D1 settle-time slot persist
 *     (persistEngTokens — write failure = settle failure: no registration, no
 *     Approved echo, re-review — 评审 #1);
 *     **轮次块与状态行同成一笔，再与落盘同成败**（先写块、后落盘；落盘失败 ⇒ 档字节回写写前原文
 *     ⇒ 块与状态行一并撤销 + 槽 Map 回 `preMap`）
 *     —— 一笔的范围、顺序与回退 = `docs/core/design/BATCH-RECORD.md` §4.23。
 *  4. fix B — branch-shaped report output (the caller writes it back to
 *     entry.report; digest injects the CLEANED form): pass → stripped +
 *     Approved/designId suffix (sync 参照形态); persist-failed → stripped +
 *     "D1: …token could NOT be durably written…" re-review notice (no Approved
 *     suffix — never an unregistered token); stale → echo stripped +
 *     "评审目标已变更——token 未签发" prefix — never an unregistered token.
 * 第 11 批增补（A/F11）：`incomplete` = 宿主尾族判定（单谓词）——design 结算未完成即不
 * 签发（`settleDesignReview` 的 `opts.incomplete`）；code 完成守卫的失败判定改用同谓词
 * （六形态语义零丢——旧 `^` 锚正则退役）。
 * 第 33 批增补（评审失败护栏）：design 结算按分类单源落账到会话级护栏——**2026-09-18 撤**（零载体）。
 * 现行：结算出口按判据名单源（`settlementCriterion`）追加失败结论块（两轨共用；F28/F29）——
 * 判据名非空 ⇒ 块在位（块首行 = 对象标识行）；可用判决 / 中断 / 拒发 ⇒ 零噪声（无块）。
 * Cancelled / parent-aborted reviews consume nothing (the user dropped the
 * attempt — the retry must not lose budget).
 * @returns {{cancelled: boolean, stale: boolean, passed: boolean, report: string|null}}
 */
export function settleAdvisorRun(agent, entry) {
  if (entry.cancelled) return { cancelled: true, stale: false, passed: false, report: null }
  const run = entry.run
  if (!run) return { cancelled: false, stale: false, passed: false, report: entry.report ?? null }
  const result = entry.report ?? null
  run.round++
  agent._advisorRound = run.round
  const stale = reviewIsStale(agent, entry)
  run.stale = stale
  let report = result
  let passed = false
  let persistFailed = false
  // 宿主尾族判定（单谓词——design 结算与 code 守卫共用；ADVISOR-GUARDS.md §1 消费点 1/2）。
  const incomplete = result != null ? advisorIncompleteMarker(String(result)) : null
  // 启动拒绝报告（未发起请求——无评审产出）：第 33 批上移为本结算段**单点**——消费 = ① design
  // 失败分类（neutral——无尝试发生；`ADVISOR-GUARDS.md` §7 失败结算表行 1）② code 守卫 failureVerdict（既有语义零变）。
  const launchRefused = result != null && String(result).startsWith(ADVISOR_LAUNCH_REFUSAL_PREFIX)
  if (!stale) {
    if (run.reviewType === "design" && entry.designToken && result) {
      // 结算面只认本笔快照（判据单源 = `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.15）：`run` 是
      // 实例级对象，排队窗口里 `batchDoc` 被同一实例的后一笔发起覆盖过 ⇒ 不写回的话，本轮块会落进别人的档、
      // token 归属也落到别人的档。
      run.batchDoc = entry.batchDoc
      // settle 前 Map 快照——落盘失败时回滚用（settle 失败 = 结算未发生，不留半结算态：
      // 重评覆盖旧槽的边角（F2h 复用 designId）也原样恢复旧 token——内存与盘一致）。
      const preMap = agent._engDesignTokens instanceof Map
        ? new Map(agent._engDesignTokens)
        : null
      const settled = settleDesignReview(agent, run, entry.designToken, result, { incomplete })
      if (settled.passed) {
        // DESIGN-TOKEN-SETTLEMENT D1（2026-09-08）：settle 是唯一结算点——settle 当场
        // 同步落盘 token 字段到槽文件（persistEngTokens = engTokenSlotFields 序列化 +
        // session 安全写/轮转——勿裸写文件），不等下个回合尾 saveSession（消除"settle→
        // 下个 saveSession"间的重启丢 token 窗口）。
        // 写失败即 settle 失败（评审 #1）：token 不注册（Map 回滚到 settle 前快照）、无
        // Approved 回显、可重评——不静默吞错、不产生"内存有盘上无"态（宁可结算失败
        // 可重评，不留半结算态）。
        let durable = false
        try {
          durable = persistEngTokens(agent)
        } catch (e) {
          logEvent("advisor:error", { id: `advisor#${entry.id}`, err: `engDesignTokens slot persist threw: ${e?.message ?? String(e)}` })
        }
        if (durable) {
          passed = true
          report = settled.output
        } else {
          if (preMap) agent._engDesignTokens = preMap
          else delete agent._engDesignTokens
          run.approvedSuffix = null
          persistFailed = true
          // §4.23 ③（回退两处）：档字节写回**写前原文**——只回退 Map 会在档上留一块没有 token 的轮次块，
          // 下一轮读 §3 以为本轮已评过（轮次计数也虚增一块）。回退写也失败 ⇒ 两处并报、不静默
          // （token 才是 spawn 的凭据，残留的块不授予假授权）。
          // 范围如实 = **两处**（档字节 ∥ 槽 Map）：`settleDesignReview` 同拍翻的实例态（`run.open` ∥
          // `priorOutput`）不回退 ⇒ 失败后重跑是全新一轮评审，不是同一实例重评（同档 §4.23 ③ 的两处口径）。
          let rollbackErr = null
          if (settled.sign) {
            try {
              settled.sign.rollback()
            } catch (e) {
              rollbackErr = e?.message ?? String(e)
            }
          }
          logEvent("advisor:error", { id: `advisor#${entry.id}`, err: "engDesignTokens slot persist failed — settle failed (re-review)" })
          const stripped = stripDesignTokenEcho(String(result), entry.designToken).trim()
          const rollbackNote = rollbackErr
            ? `\n\n并报：块回写也失败了——批档 §3 上留着一条没有 token 的评审记录 (the block rollback failed too; the record keeps a round block that grants no authorization; reason: ${rollbackErr})。直接重跑评审即可。`
            : ""
          report = `${stripped}\n\nD1: the design review passed but the token could NOT be durably written to the session ledger (slot persist failed) — re-run advisor(type='design') to re-issue; no eng-coder spawn is authorized for this review (评审通过但 token 未能持久化——需重评；整笔未签发)。${rollbackNote}`.trim()
        }
      } else {
        report = settled.output
      }
    }
    // A completed review covers the code face ONLY when it actually produced a
    // verdict: a mechanical-failure settle ("Advisor: review failed/timeout/…" —
    // run.mjs resolves with the failure text, it never throws) must not satisfy
    // the guard silently — the digest shows the failure and the guard pushes
    // back for a retry (fix #2 anti-silent-skip intent; attempts still consume
    // the per-review round budget, so repeated failures stay bounded by the
    // cap). An error settle (rejection path — report null with an error) has no
    // verdict either — same exclusion (advisor 复评补边).
    // 第 11 批（F16/A3）：失败判定 = 单谓词六 kind（含 review_failed 字符串 resolve 形态）
    // ——旧 `^` 锚正则只认首行形态，漏「时间线 + 尾」；语义零丢（六形态全覆盖）。
    // P0-3（F11/§6.2）：两轨同判——不完整评审不计覆盖（design 轨不再例外；与同步面
    // `record-results.mjs` 的 `!incomplete && !run?.stale` 同判）。
    // 另：设计评审的**启动拒绝报告**（未发起请求——无评审产出）同样不得计为评审覆盖
    // （异步结算面判据；与同步工具面 _advisorRefusals 同源前缀；正常链不可达＝防御纵深）
    // ——判定已上移为本结算段单点（launchRefused，上方）。
    const failureVerdict = incomplete !== null || (result == null && entry.error != null) || launchRefused
    if (!failureVerdict) {
      agent._calledAdvisorThisRun = true
      // ADVISOR-CONVERGENCE.md §6.4 B 复位点 2（异步面）：非陈旧且非失败结算 ⇒ 评审真的覆盖了这份代码
      // ⇒ 本未评审周期结束，下一周期起于完整预算。
      agent._advisorReminders = 0
      agent._advisorHonestySent = false
    }
  } else if (run.reviewType === "design" && entry.designToken && result != null) {
    // fix B（stale 分支）：陈旧评审不签发——digest 不得展示未注册 token——先剥
    // token 回显（单源三形）+ 前置 "评审目标已变更——token 未签发"（不变式——两分支都清洗）。
    const stripped = stripDesignTokenEcho(String(result), entry.designToken).trim()
    report = `评审目标已变更——token 未签发 (review target changed after launch — this review judged a stale state; no design token was issued — re-run the review on the current state)\n\n${stripped}`.trim()
  }
  // Prior of round 2+ = the last REVIEW-LOOKING output (mirror of run.mjs's guard).
  // F2e: strip the engine-approved suffix FIRST — the prior must never
  // carry the raw token / designId (exact truncation — zero collateral).
  // 结论块（下方）刻意晚于 prior 归一：prior 只承载评审正文，不携带机制文案。
  // #863 关闭点轻量化（父侧批·五裁定——§2.3 表外追加）：closed 实例零消费面（续跑仅取 open）——
  // 关闭后不再写回 priorOutput（否则 settleDesignReview 关闭点的释放被覆盖）。
  // P3：不完整报告不作 prior（与 run.mjs / record-results.mjs 同判）。
  if (run.open && report && looksLikeReviewOutput(report) && advisorIncompleteMarker(String(report)) === null) {
    run.priorOutput = stripApprovedSuffix(report, run.approvedSuffix)
  }
  // F28/F29 失败结论（2026-09-18 顾问面治理批——**两轨共用**，ADVISOR-GUARDS.md §7 契约二）：
  // 判据名非空 ⇒ 结算出口追加结论块（块首行 = 对象标识行 + 既有正文逐字 + 本次尝试单行 +
  // 选项三值）。**零会话级计数载体 / 零封禁**——下一次发起照常受理（cap / 连败停止预检已撤除）。
  const criterion = settlementCriterion({ launchRefused, stale, hasResult: result != null, incomplete, persistFailed })
  if (criterion) {
    report = buildSettlementConclusion({
      type: run.reviewType,
      scope: scopeSummary(entry.documents?.length ? entry.documents : entry.paths),
      round: run.round,
      criterion,
      body: report,
    })
  }
  return { cancelled: false, stale, passed, report }
}
