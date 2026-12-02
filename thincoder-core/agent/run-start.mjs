/**
 * agent/run-start.mjs — runAgent 起跑前段（2026-09-29 P2 三拆：agent.mjs runAgent 段 1
 * verbatim 迁入——distill 等待 ∥ pendingAsync 注入 ∥ prepareRun ∥ 复位块 ∥ 域文本 ∥ 授权注释块）。
 * 2026-11-17 context-usage-reading 批：一个函数体装六件事 >> 折成五个具名步骤 + 一个编排体
 * （`docs/core/design/CONTEXT-COMPACTION.md` §1.1「结构：留 ∥ 合 ∥ 删 ∥ 换」）。
 * 接口 = beginRun(agent, input, callbacks, opts) → 主循环装配面（`tools` 死绑定去——KD-8）。
 *
 * 七个函数内 `await import` 原样留在步骤内部：它们是真环，不是懒加载——`agent-tools/consult.mjs`
 * 的 `import { createAgent, runAgent, excludeSubagentTools } from "../agent.mjs"` 经
 * `agent.mjs → agent/run-start.mjs` 回到本档，提到档头就是静态环。
 */
import { prepareRun } from "./setup.mjs"
// 轮元素起点（CONTEXT-COMPACTION §1.1）：外层每个元素是一轮，起点由本档在 run 入口起——
// 与建账同一个位置、同一个条件，但写仍然走 `context-push.mjs` 的单点。
import { beginTurn, pushInject, setInject } from "../context.mjs"
import { clearCompletedTasks } from "./task-lifecycle.mjs"
import { classifyDeliveredAsync } from "./planning-step.mjs"
// 轮记录的装配面（CONTEXT-COMPACTION.md §1.1：账本 ∥ 轮边界起点 ∥ 完成登记）：本档只用账本一个符号，
// 跨轮清理挂在 `registerCompletedTurn`（轮完成登记那一刻，`agent.mjs`）。
import { createTurnLedger } from "./turn-projection.mjs"
// 域文本替换留痕（§8.6「写出来的那一份域文本不得为空」）：空域文本取轮型基座这条路径要落一条事件。
import { logEvent } from "../log.mjs"
import {
  restoreGuard, // digest D-S6 读侧单点（AGENT-LOOP-ASYNC-POOL.md §1「挂起与 digest」；P2 机制层端差批 §2.18——键清单归核）
  AUTO_TURN_DIGEST_DOMAIN, // AGENT-LOOP-ASYNC-POOL.md §8.6：消化轮基座（一族一版，两档共取）
  UPSTREAM_TURN_DOMAIN, // AGENT-LOOP-UPSTREAM.md §6.27.12.8：上行唤醒轮域文本（ask 轮不沿用 digest 域文本）
  TIMER_TURN_DOMAIN, // AGENT-LOOP-ASYNC-POOL.md §8.6 ∥ §7「timer」：timer 唤醒轮域文本（第三变体——到期 timer 自动开轮）
} from "./helpers.mjs"

/** 步骤一：上一轮的异步探索蒸馏必须落地，再推本轮输入（SEND-STALL-DISTILL §2.2 N1）——
 *  不 await 就会在 prepareRun 推输入之后被历史替换抹掉。 */
async function settlePendingDistill(agent) {
  if (!agent._pendingDistill) return
  const p = agent._pendingDistill
  agent._pendingDistill = null
  await p
}

/** 步骤二：轮元素起点 ∥ 轮账本——轮界与账界是同一件事（同一个位置、同一个条件）。
 *  新回合起一个轮元素；续跑沿用链上那一个；续跑而外层为空 ⇒ 入口同样起一个。
 *  自动 / 上行 / 定时轮不伪造用户请求（设计 §2；三类均无用户输入），账本照建。 */
function beginTurnRecord(agent, input, { resume, autoTurn }) {
  if (!resume || !Array.isArray(agent.history) || agent.history.length === 0) beginTurn(agent)
  if (!resume) {
    agent._turnLedger = createTurnLedger({ input, autoTurn, goal: agent.goal ?? null })
  }
}

/** 步骤三：已结算异步结果的投递（AGENT-LOOP-ASYNC-POOL.md §9「两种投递时点」 D-S3——每次 run 的 prepareRun 之前；
 *  用户轮与自动轮同判）。 */
async function deliverSettledAsync(agent, { autoTurn, upstreamTurn, timerTurn }) {
  // 本回合真正投递给模型的异步结果清单（含上回合尾 non-suspDriven 注入结转项），供 planning-step 触发专项规划
  const carried = Array.isArray(agent._carriedAsyncDeliveries) ? agent._carriedAsyncDeliveries : []
  agent._carriedAsyncDeliveries = []
  agent._deliveredAsyncItems = [...carried]
  agent._deliveredAdvisorReviews = []
  const recordDelivered = (e) => {
    const item = classifyDeliveredAsync(e)
    if (!item) return
    agent._deliveredAsyncItems.push(item)
    if (item.kind === "advisor") agent._deliveredAdvisorReviews.push({ id: e.id, reviewType: item.reviewType })
  }
  // ASYNC-RESULT-CONTAINER.md D2 (2026-09-08)：pending 单容器 `_pendingAsyncResults`
  // +role——四族（subagent/advisor/escalate/consult）统一停靠；注入器按 role 分发
  // （consult → injectConsultResult；其余 → injectAsyncResult——族分支同 CONSULTATION.md §6.2 D-R17a/b）
  // ——单容器一处清，不再逐族三段。
  // §6.31 消化账务（批 digest-accounting · 2026-10-05 · 台账 #930）：**投递 ≠ 销账**——
  // 会话态（`_daSession`）投递留容器（覆盖才离容器 / 未见账计一个未签收轮、达 `DA_MISS_LIMIT` 升级——
  // 投递恒一次，无重投回路：批 digest-retry-amplify · 台账 #1850；`deferred` 与沉默同判——只计未签收轮、
  // 不换第二次投递，内容靠满上限的升级终局披露回会话（§9.1））；fallback
  // （headless / 直连 runAgent）缺省条逐字沿用取尽语义（先离容后注入 ∥ `releaseSettledEntry` 面；
  // 零账目动作——不销账 / 不重投），已投递未销账条同判据跳过且留容器（§6.31 出口缝② · 父侧裁定 2026-10-05）。
  const pendingAsync = agent._pendingAsyncResults
  const { carrierField, releaseChildHold, releaseSettledEntry } = await import("../agent-tools/async-settle.mjs")
  if (carrierField(agent, "_daSession") === true) {
    const { armAccountRound, isDigestRound, shouldDeliverEntry, digestAccountRequirement } = await import("./digest-account.mjs")
    armAccountRound(agent) // §6.31.5 落痕清位：会话态起跑即清（缺痕 ⇒ 该轮按未签收判一个轮次）
    if (pendingAsync?.length) {
      const { injectAsyncResult } = await import("../agent-tools/subagent.mjs")
      const { injectConsultResult } = await import("../agent-tools/consult.mjs")
      const digestRound = isDigestRound({ autoTurn, upstreamTurn, timerTurn })
      // 投递门控单门（§6.31.4 · 投递恒一次）：首投**仅系统轮**（`autoTurn`——用户回合零注入），
      // 已投递的条恒跳过；注入后**留容器**（不 splice）。
      // 注入抛错 ⇒ 未投条目（`_daDelivered` 未置）留容器待下轮——
      // 收窄既有「splice 先取尽」的丢失窗。
      for (const e of [...pendingAsync]) {
        if (!shouldDeliverEntry(e, autoTurn)) continue
        if (e.role === "consult") await injectConsultResult(agent, e)
        else await injectAsyncResult(agent, e)
        recordDelivered(e)
        e._daDelivered = true
        releaseChildHold(e) // 仅释放 `childAgent`——`report` 保留至销账 / 升级（升级终局披露需原文）
      }
      // 账目要求行（§6.31.3）：仅会话态消化轮且未销账清单非空时注入（先投递后拼清单——
      // 含本回合首投）；两档同发（手动 / AUTO）；B 段一次性事件（进待发队，不落机读线）。
      if (digestRound) {
        const ids = pendingAsync.filter((e) => e._daDelivered === true).map((e) => e.id)
        if (ids.length > 0) {
          pushInject(agent, { role: "user", content: digestAccountRequirement(ids) })
        }
      }
    }
  } else if (pendingAsync?.length) {
    const { injectAsyncResult } = await import("../agent-tools/subagent.mjs")
    const { injectConsultResult } = await import("../agent-tools/consult.mjs")
    // TUI-OOM-ROOTCAUSE（AGENT-LOOP.md §9 消费点②——run 起始 pending 注入）：
    // 注入完成后释放条目对子代理对象的持有（childAgent/report 置空——幂等 helper）。
    // §6.31 出口缝②（#44 披露①扩散面 · 父侧裁定 2026-10-05）：fallback 支同判据延伸——
    // 注入前按投递账分区：已投递未销账条（`_daDelivered === true`——内容已在历史）不注入且
    // 留容器（与 idle 清场同义——防重复 / 条目不离账务面）；`_daDelivered` 缺省条逐字沿用
    // （先离容后注入的取尽窗 ∥ 注入顺序 ∥ `releaseSettledEntry` 面）。
    const taken = []
    let kept = 0
    for (const e of pendingAsync) {
      if (e?._daDelivered === true) pendingAsync[kept++] = e
      else taken.push(e)
    }
    pendingAsync.length = kept
    for (const e of taken) {
      if (e.role === "consult") await injectConsultResult(agent, e)
      else await injectAsyncResult(agent, e)
      recordDelivered(e)
      releaseSettledEntry(e)
    }
  }
}

/** 步骤四：域文本与端 overlay 写 A 段两格——run 入口**无条件写一次**，两条 `setInject` 都执行，
 *  差别只在取值（上一轮自动回合的两格不得原文跟到这一轮）。
 *  AGENT-LOOP-ASYNC-POOL.md §8.6: 域文本 = 本轮的输入（为什么开始、接着做什么）——一族一版、两档共取，
 *  档位只决定审批如何呈递，不进文本选择。
 *  AGENT-LOOP-UPSTREAM.md §6.27.12.4 ②: an up-stream wake turn answers a RUNNING subagent waiting for
 *  the reply — it states its own trigger source, not the digest turn's.
 *  AGENT-LOOP-ASYNC-POOL.md §8.6 ∥ §7「timer」: timer wake turn (third auto-turn variant) —— 到期 timer
 *  自动开轮，仅作域文本选择（`upstreamTurn` 优先不回归：ask 轮是「有人在等回复」，比 timer 轮更紧）。 */
async function pushTurnDomainText(agent, { autoTurn, upstreamTurn, timerTurn, turnDomainText, turnOverlayText, resume }) {
  // 取基座的门 = 非续跑 ∧ 自动轮族（AGENT-LOOP-ASYNC-POOL.md §8.6「起跑期的门」）。
  // 它决定的是「取不取基座」，不是「写不写这一格」：`setInject` 在下面无条件执行，门关写 null。
  let text = null
  if ((autoTurn || upstreamTurn) && !resume) {
    // AGENT-LOOP-ASYNC-POOL.md §8.6「组合点」与「唯一调用点」两段：端壳经 `opts.turnDomainText` 供
    // 域文本（组合点 = 端 `turn-domains.mjs` composeTurnDomain；端 overlay 另住 `run-overlay` 格）；
    // 缺省（null）⇒ 核基座逐字零变（选择序不变）。AUTO 档同取。
    const domainBase = upstreamTurn ? UPSTREAM_TURN_DOMAIN : timerTurn ? TIMER_TURN_DOMAIN : AUTO_TURN_DIGEST_DOMAIN
    // §8.6「写出来的那一份域文本不得为空」：核侧不依赖端壳自觉——空串 / 纯空白域文本取同轮型基座并留痕。
    // 替换被记录，不是静默默认；现行三个生产来源都不传空串，这一支是规则自己落点上的防御面。
    if (typeof turnDomainText === "string" && turnDomainText.trim() === "") {
      const turnType = upstreamTurn ? "upstream" : timerTurn ? "timer" : "digest"
      logEvent("ev:turn-domain-empty-text", { turnType })
      text = domainBase
    } else {
      text = turnDomainText ?? domainBase
    }
  }
  setInject(agent, "turn-domain", text)
  // 端 overlay 住另一格、不看上面那道门：它描述「结果拿到之后怎么呈递」，整个 run 都成立。
  // 端给了非空串就写它（续跑段端逐段携带同一串，写与不写同值）；端不供（CLI ∥ 桌面 ∥ 用户回合）写 null。
  setInject(agent, "run-overlay", typeof turnOverlayText === "string" && turnOverlayText.length > 0 ? turnOverlayText : null)
}

/** 步骤五：每 run 记账复位——PRESERVED on `resume` (ContinueError continuation):
 *  mutation/guard continuity and the convergence budget must survive a continuation. */
function resetRunBookkeeping(agent, { resume, autoTurn, upstreamTurn, timerTurn }) {
  // §2.3 链内段数（TURN-CAP-CONTINUE.md §4）：首段 1、每次续跑 +1——复位条件同 `_turnSeq`
  // （链起点复位、续跑不回退）；消费面 = 检查点 ask 载荷 / 池条目留痕二元。
  agent._continueSegments = resume ? (agent._continueSegments ?? 1) + 1 : 1
  // #417（撞帽载荷「本段零落盘轮数」——只报数：零阈值常量 / 零自动动作）：段起点复位（首段 /
  // 续跑新段——与 `_continueSegments` 同点）；段内累加，采集点在回合环（与 `_turnSeq` 同源面）。
  agent._zeroWriteTurns = 0
  agent._segmentTurns = 0 // #934 B 面读数分母（§6.32.4）：同点复位——同段同源（分子 ≤ 分母）
  if (resume) return
  // 第 19 批（TURN-ACROSS-SEGMENTS——设计 TURN-CAP-CONTINUE.md §4）：链内累计编号
  // 只在链起点复位——续跑（resume:true）不重置、不回退（编号帧公式见 helpers.mjs
  // turnFrame）。与下方 mutation/guard 复位同条件同点（全档唯一复位点）。
  agent._turnSeq = 0
  // §7.4（AGENT-LOOP.md）：task 未更新轮数在链起点复位（续跑保留）；
  // 新用户回合起点顺手清扫已全员 `done` 的旧清单（例如会话恢复或自动回合遗留）。
  agent._turnsSinceTaskUpdate = 0
  if (!(autoTurn || upstreamTurn || timerTurn)) {
    clearCompletedTasks(agent)
  }
  agent._mutatedThisRun = false
  agent._verifiedThisRun = false
  agent._verifyPassed = undefined
  agent._calledAdvisorThisRun = false
  agent._touchedFiles = []
  // #934（零落笔看门狗——AGENT-LOOP-UPSTREAM.md §6.32.6 载体重置）：streak / 闩与
  // `_touchedFiles = []`（本块）同点复位——链起点；续跑（resume）不执行 ⇒ 「连续」
  // 跨段存活（锚与分支差别注见 §6.32.2 ①）。
  agent._zeroWriteStreak = 0
  agent._zeroWriteAlerted = false
  agent._verifyRetries = 0
  agent._advisorRound = 0
  // ADVISOR-CONVERGENCE.md §6.4 B 复位点 1（穷举两处之一）：新用户回合起点 · 无继承时——回到完整预算。
  // 「非自动回合」合取：digest / timer / upstream 三类自动回合同样不带 `resume`（同样进本块），
  // 但它们落在周期中间而非起点——不清零，否则「用户回合 → 自动回合 → 用户回合」每段重新拿满 5 条，
  // 上限被自动回合吃掉。自动回合留下的值经 `INHERITED_GUARD_KEYS` 回填（下方 `if (g)` 支）。
  if (!(autoTurn || upstreamTurn || timerTurn)) {
    agent._advisorReminders = 0
    agent._advisorHonestySent = false
  }
  agent._advisorSession = null // advisor session is per-run: discard when the task ends, next task starts fresh
  agent._emptyRetries = 0 // empty-response retry budget is per-run: a fresh user turn restarts from zero
  agent._compressFailures = 0 // compaction summary-failure counter is per-run: a fresh user turn restarts from zero
  // §7.1（AGENT-LOOP.md）两个载体与 `_emptyRetries` 同点复位（链起点）：`wrote` 判据（`_batchWrites`）与注入帽计数
  // （`_designTurnNotices`）均按整流累计读——续跑不重置，否则「已落过盘」与「已告知过」的痕迹会被抹掉。
  agent._batchWrites = 0
  agent._designTurnNotices = 0
  // F-CC2（§6.16.2）：模型主动压缩的排队槽也是回合级——上一回合末尾未被安全点消费的请求不得跨回合生效
  agent._pendingCompact = null
  agent._graphReadingPack = []
  agent._planningRunState = null
  // AGENT-LOOP-ASYNC-POOL.md §8.8「清扫判据与合法差异」: an auto-turn's guard marks are inherited by the next USER run (not
  // reset) so auto-turn changes never escape the guard silently.
  // 先完成全部 per-run 私有字段复位，再覆盖回填继承的护栏键——防止早退漏掉 _emptyRetries / _zeroWriteStreak /
  // _pendingCompact / _batchWrites / _planningRunState 等非继承字段。
  const g = agent._inheritedGuard
  if (g) {
    restoreGuard(agent, g)
    agent._inheritedGuard = null
  }
}

export async function beginRun(agent, input, callbacks, opts = {}) {
  const {
    depth = 0, signal, overrideTurns, resume = false, autoTurn = false, upstreamTurn = false, timerTurn = false,
    extraTools = null, injections = null, turnDomainText = null, turnOverlayText = null, toolDecorate = undefined,
  } = opts
  // ── 编排体：五步依次，先后在这里一眼读得出 ─────────────────────────────
  await settlePendingDistill(agent)
  beginTurnRecord(agent, input, { resume, autoTurn: autoTurn || upstreamTurn || timerTurn })
  await deliverSettledAsync(agent, { autoTurn, upstreamTurn, timerTurn })
  agent._inAutoTurn = autoTurn // 显示与轨迹标记（AGENT-LOOP-ASYNC-POOL.md §8.7——不参与任何准入判定；上行唤醒轮同持 autoTurn——§6.27.12.4 ①）
  const { maxTurns, threshold, toolSchemas, toolByName, systemPrompt } = await prepareRun(
    // G1/G2（施工②）：prompt 装配收口 prepareRun 内部（assemblePrompt——prompt-overlays.mjs
    // 槽位常量，与子代理角色常量同源——单一权威锚 D1）；本调用不再携带 prompt 常量。
    agent, input, callbacks,
    { depth, signal, overrideTurns, resume: resume || autoTurn, extraTools, injections, toolDecorate },
  )
  // Exploration-distillation boundary (CONTEXT-COMPACTION §5): prepareRun already pushed input +
  // injections — appended from here counts as "this run's" work。核侧不另立起点载体（§1.1）：
  // 一次 run 就是外层最后一个轮元素，探索蒸馏的射程 = 那个元素的内层。
  // 跨轮机读投影的段起点：本轮 = 外层最后一个轮元素（`registerCompletedTurn` 现读结构）——轮的位置由结构给出，
  // 不另存一个下标载体。
  resetRunBookkeeping(agent, { resume, autoTurn, upstreamTurn, timerTurn })
  await pushTurnDomainText(agent, { autoTurn, upstreamTurn, timerTurn, turnDomainText, turnOverlayText, resume })
  // eng-coder authorization (_engDesignReviewed) is eng-coder-only: set by subagent-spawn.mjs
  // (spawn gate) / design-token.mjs (design review pass) BEFORE the child runAgent — the
  // depth-0 parent never reads or writes it (the parent gate reads anyLiveDesignSlot; the
  // depth-0 per-turn reset was removed 2026-09-08, ENG-SESSION-PROVIDER-CLEANUP D1.3).
  // Design slots (_engDesignTokens Map) survive across turns (design review → approval →
  // eng-coder spawn) — persisted to the session slot at settle time (DESIGN-TOKEN-
  // SETTLEMENT D1); lifecycle: issued on a passing review, consumed by consume-design / TTL.
  return { maxTurns, threshold, toolSchemas, toolByName, systemPrompt }
}