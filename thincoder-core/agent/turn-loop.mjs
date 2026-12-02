/**
 * agent/turn-loop.mjs — runAgent 回合环（2026-09-29 P2 三拆：agent.mjs runAgent 段 2 ∕ 3 ∕ 5 ∕ 6
 * verbatim 迁入——循环局部 ∕ `_ctxBasis` ∕ drainChildUpstream ∕ for 循环本体 ∕ 零落盘结账 +
 * ContinueError；模型调用段经 callModelTurn 外提 agent/chat-call.mjs）。
 * 接口 = runTurnLoop(agent, ctx)；控制流零转换（`continue` ∕ `return cr.content` ∕ `throw` 全留环内）。
 */
import { resolve } from "node:path"
import { pushReal, pushInject, pushRecord, flattenHistory, summarizeRunExplorations } from "../context.mjs"
import { abortError, annotateAbort, interruptLine } from "../abort-provenance.mjs"
import { specForModel, assistantEchoMessage, assistantTextMessage, isThinkingRequest } from "../config.mjs"
import { executeToolCalls } from "./dispatch.mjs"
import { recordToolResults } from "./record-results.mjs"
/** 正文收尾入线（#2647）：回声键在写历史那一刻落键——有原文写原文，无原文在思考模式下写空串。 */
function pushAssistantText(agent, response) {
  const spec = specForModel(agent.provider?.model)
  pushReal(agent, assistantTextMessage(response, spec, isThinkingRequest(agent.modelParams ?? null, spec), agent.provider ?? null))
}
// 归属表（收口取材的判据一）：中断分支的记账点与常路同笔——两处 `_touchedFiles.push` 都写归属。
import { recordAttribution } from "./batch-attribution.mjs"
import { injectPostTurn, createWebSearchNudgeState } from "./post-turn.mjs"
import {
  resolvePlanningConfig,
  createPlanningState,
  mergePlanningContinuationState,
  pickPlanningTrigger,
  recordPlanningTurnOutcome,
  injectPassiveGraphReadingPack,
  runPlanningStep,
  extractLastRealUserGoal,
} from "./planning-step.mjs"
import { clearTurnDomainIfEmpty, clearUpstreamDomainIfEmpty } from "./turn-domain-text.mjs"
import { handleCompletion, isSubstantiveResponse } from "./completion.mjs"
import { clearCompletedTasks } from "./task-lifecycle.mjs"
import { runCompactionCheck, enforceContextFit, preflightWindowFit, injectTurnReminders, injectResponseReminders } from "./run-stages.mjs"
import { recordTokenSample, faceEstimate } from "../token-window.mjs"
import { callModelTurn } from "./chat-call.mjs"
import {
  turnFrame, // 第 19 批（TURN-ACROSS-SEGMENTS）：跨段累计编号帧（设计 TURN-CAP-CONTINUE.md §4）
  ContinueError,
  FILE_MUTATORS, toolTouchPaths,
  wroteSince, // #934（§6.32.2 ① 判据式）：写序是否推进——轮顶 ∥ 撞帽收尾 ∥ advisor 预算复位（§6.4 A）三处判据点共用
  DEFAULT_GOAL_TURNS,
} from "./helpers.mjs"
// goal mode 退出点钩子（设计 = docs/core/design/GOAL.md §3）：裁判单源 + 状态机单源。
import { judgeGoal } from "./goal-judge.mjs"
import { pauseGoal, recordVerdict, recordJudgeFailure, addGoalTokens } from "./goal-state.mjs"

export async function runTurnLoop(agent, {
  maxTurns, threshold, toolSchemas, toolByName, systemPrompt,
  depth, signal, autoTurn, upstreamTurn, timerTurn = false, suspDriven, streamOutput,
  consumeInjected, consumeQueuedInput, callbacks, distillSignal,
}) {
  // Compaction overhead for the pure-estimation path: system prompt + tools schema are
  // in every request but not in history — without them the first-turn/just-compacted
  // estimate under-counts and may never trigger. Measured path already includes both.
  const compactionOverhead = {
    systemPrompt,
    tools: toolSchemas,
    // TRACES.md §6.1 D-TR4：compress 轨迹 depth 元数据（runAgent 的 depth 在此作用域——
    // context.mjs compressIfNeeded 经 extras 透出到 logCtx）
    traceDepth: depth,
  }
  // F-CC1（§6.16.4 阈值单源接线）：本回合压缩判定所用的阈值 + 固定开销面暂存——
  // `context` 工具的 stats 报**同一口径**（不自行重算第二口径；VSC checkAndCompact 同款暂存）。
  agent._ctxBasis = { threshold, overhead: compactionOverhead }

  // `step` 分叉微步上下文快照（`STEP-FORK.md` §2.1）：在环运行期间暴露当轮字节级一致的
  // `systemPrompt` / `toolSchemas` / `toolByName` / `threshold` 引用，环退出时无条件还原。
  const prevStepCtx = agent._stepContext
  agent._stepContext = { systemPrompt, toolSchemas, toolByName, threshold }
  try {
    return await runTurnLoopBody(agent, {
      maxTurns, threshold, toolSchemas, toolByName, systemPrompt,
      depth, signal, autoTurn, upstreamTurn, timerTurn, suspDriven, streamOutput,
      consumeInjected, consumeQueuedInput, callbacks, distillSignal,
      compactionOverhead,
    })
  } finally {
    agent._stepContext = prevStepCtx
  }
}

async function runTurnLoopBody(agent, {
  maxTurns, threshold, toolSchemas, toolByName, systemPrompt,
  depth, signal, autoTurn, upstreamTurn, timerTurn = false, suspDriven, streamOutput,
  consumeInjected, consumeQueuedInput, callbacks, distillSignal,
  compactionOverhead,
}) {
  let guardPushbacks = 0
  let advisorPushbacks = 0
  let honestReminderInjected = false
  const recentCallSigs = []
  const streamRuleFired = new Set()
  const searchNudgeState = createWebSearchNudgeState()
  const deliveredAsync = Array.isArray(agent._deliveredAsyncItems) ? [...agent._deliveredAsyncItems] : []
  const legacyAdvisorTypes = Array.isArray(agent._deliveredAdvisorReviews)
    ? agent._deliveredAdvisorReviews.map((r) => (r?.reviewType === "design" || r?.reviewType === "code" ? r.reviewType : "unknown"))
    : []
  agent._deliveredAsyncItems = []
  agent._deliveredAdvisorReviews = []
  // 三档主会话（tiny/normal/engineering）一律生效，不再按 mode 特判；子代理 / plan 模式 / 上行问询轮
  // 分别由 depth、agent.planMode、upstreamTurn 排除。曾经传过的 `mode` 实参已随特判拆除而删除（形参从未接收它）。
  const planningCfg = resolvePlanningConfig(agent, {
    depth, autoTurn, upstreamTurn, timerTurn,
  })
  // 撞帽续跑段（`resume: true`）：`run-start.mjs` 在非续跑链起点才清 `agent._planningRunState`，
  // 续跑段直接沿用上一段已读/护栏/修改记忆，防止第 2 段失忆误报切片读码或重启图谱催读。
  const planningState = agent._planningRunState
    ? mergePlanningContinuationState(agent._planningRunState, { deliveredAsync, advisorReviewTypes: legacyAdvisorTypes })
    : (agent._planningRunState = createPlanningState({ deliveredAsync, advisorReviewTypes: legacyAdvisorTypes }))
  const lastInitial = flattenHistory(agent.history).at(-1)
  const initialUserInput = !autoTurn && lastInitial?.role === "user"
    ? (typeof lastInitial.content === "string"
      ? lastInitial.content
      : Array.isArray(lastInitial.content)
        ? lastInitial.content.map((p) => (typeof p?.text === "string" ? p.text : "")).join("\n")
        : "")
    : ""
  const anchorGoal = initialUserInput || agent?.goal?.condition || extractLastRealUserGoal(agent.history)

  // 切换预判（`CONTEXT-COMPACTION.md` §5.2）：run 装配之后、第一个回合之前——模型切换 ∥ `modelContext`
  // 调小 ∥ `reasoningEffort` 变更这三条来路都让 `limit` 变小，而 `agent.history` 一条没少。预判点因此就是
  // 装备点（参数按 run 现算），一处覆盖三条来路，不必为每条各立钩子。越线 ⇒ 跑与安全点同一条处置链。
  await preflightWindowFit(agent, { threshold, callbacks, compactionOverhead, recentCallSigs, signal })

  // §6.17.1 链三（越窗 400 自适应）：单回合调用外包一层 catch——服务端说越窗 ⇒ 强制压一次 + 重试同一回合一次。
  // 排除面：`stage ∈ {compress, distill}` 的请求**不经本函数**（压缩机与蒸馏各自直调 `chat`，续写子请求的
  // 失败已在 `provider/core.mjs` 折进 `_warnings`）⇒ 本 catch 只接回合请求的 typed 越窗，不存在「已流出再重放」。
  const callTurn = async (turnCtx) => {
    try {
      return await callModelTurn(agent, turnCtx)
    } catch (e) {
      if (e?.kind !== "context_overflow") throw e
      // 死循环守卫（批档 D6）：额度 = **每回合一次**——环头（CONTEXT-COMPACTION.md §5.2）复位，已用过 ⇒ 原 typed 错误透传
      // （三实数 + `/compact` 提示已在报文体里）；同一回合内第二次独立越窗不再自愈，用户 `/compact` 后可继续。
      if (agent._overflowRetried) throw e
      agent._overflowRetried = true
      // 越窗 typed 错误有两个出口（同 kind，§6.17）：HTTP 400 分类 ∥ 本地发送面净判——两面都归本链处理，
      // 故估算不再作门（估算恰恰低估才有本链），整压一次；压后仍超 ⇒ 抛三实数、不再压。
      await enforceContextFit(
        agent, { threshold, callbacks, compactionOverhead, recentCallSigs, signal }, { forceCompact: true },
      )
      // 重试恰一次：此行不在 try 内——二次越窗的 typed 错误原样上抛（不截断、不静默）
      return await callModelTurn(agent, turnCtx)
    }
  }

  // SUBAGENT-UPSTREAM-CHANNEL（AGENT-LOOP-UPSTREAM.md §6.27.4 消费点）：子 → 父在飞消息的
  // 回合边界注入单点取用一次（模块缓存 ⇒ 每 run 一次代价）；动态 import = 零新增静态边
  // （同款先例 = `run-start.mjs` 的 `injectAsyncResult` 动态 import）。
  const { drainChildUpstream } = await import("../agent-tools/parent-channel.mjs")
  // #934（零落笔看门狗——AGENT-LOOP-UPSTREAM.md §6.32）：连续零写越阈 ⇒ 自动上行提醒（只推——
  // 不杀 / 不转向）；单源叶 = zero-write-watch.mjs，动态 import 沿上条同款（零新增静态边）。
  const { maybeZeroWriteAlert } = await import("../agent-tools/zero-write-watch.mjs")
  // §6.31.5 落痕写点门（#939）：载体吸收经 `carrierField` 单点（§6.31.4 同式）；动态 import = 零新增静态边（沿上方两条同款）。
  const { carrierField } = await import("../agent-tools/async-settle.mjs")

  // #417（撞帽载荷「本段零落盘轮数」——只报数：零阈值 / 零自动动作）∥ #934（零落笔看门狗）：计数基线——
  // 判据物 = 写序（每次写事件 +1，不去重）；`_touchedFiles` 是去重路径集，同档重写长度不变 ⇒ 旧判据在
  // 此读成零落笔（本收正要消除的误报方向）。环内逐轮结账、撞帽收尾轮在环外单结（同一谓词）。
  agent._mutSeqMark = agent._mutationSeq

  for (let turn = 0; turn < maxTurns; turn++) {
    // #793（核面小修批——AGENT-LOOP.md §3 环边界中止前置 ∥ 需求 F5）：环头检查点——中止恒以
    // AbortError 收束、不开启新轮（环头注入族 / 压缩 / 模型调用零触）。
    if (signal?.aborted) throw abortError(signal, "agent", "turn-head")
    // 越窗自愈额度（CONTEXT-COMPACTION.md §5.2）：**每回合一次**——本行是唯一复位点（run 起点的
    // `setup.mjs` 复位仍在，管本 run 的首回合）。run 级一次会让一次误报在第二个回合直接升级成硬错误；
    // 每回合一次把额度还给真正需要它的那一回合，同时仍限住「一回合内恰一次强压 + 一次重试」。
    agent._overflowRetried = false
    // 第 19 批（TURN-ACROSS-SEGMENTS——设计 TURN-CAP-CONTINUE.md §4）：编号帧——
    // `_turnSeq` 每轮 +1（跨段累计，仅 `!resume` 链起点复位）；面向消费面的两字段
    // （状态行 + ⟦ev⟧turn / ⟦ev⟧approval 事件共用）在此同点赋值（编号唯一权威；帧
    // 公式 = helpers.mjs turnFrame）。段内帽判定不读帧（下行循环条件只读段内
    // turn / maxTurns——N6）。
    const frame = turnFrame(++agent._turnSeq, turn, maxTurns)
    agent._currentTurn = frame.turn
    agent._maxTurns = frame.maxTurns
    // #934 B 面读数分母（§6.32.4）：本段轮数逐轮 +1——段起点复位见 run-start.mjs（与零落笔计数同点）。
    agent._segmentTurns = (agent._segmentTurns ?? 0) + 1
    // #417（撞帽载荷「本段零落盘轮数」——采集点与 `_turnSeq` 同源面）：上一轮至今写序未推进
    // ⇒ 上一轮零落笔，计数 +1；写序标每轮前移（撞帽收尾轮在环外结账——见下方 ContinueError 前）。
    // #934（零落笔看门狗——§6.32.2 ① 单点采集）：streak 与越阈判定同点——上轮零落笔 ⇒ +1 并判越阈；
    // 有落笔 ⇒ streak 归零 + 清闩（写后重臂——每连续零落笔段恰一条）。#417 计数与 streak 同源同谓词。
    if (turn > 0) {
      if (!wroteSince(agent, agent._mutSeqMark)) {
        agent._zeroWriteTurns += 1
        agent._zeroWriteStreak += 1
        maybeZeroWriteAlert(agent) // #934：连续零落笔越阈 ⇒ 自动上行提醒（只推——§6.32）
      } else {
        agent._zeroWriteStreak = 0
        agent._zeroWriteAlerted = false // 写后重臂
      }
    }
    agent._mutSeqMark = agent._mutationSeq
    // D2 (AGENT-LOOP-SUBAGENT.md §6.7.2): depth>0 children emit a ⟦ev⟧turn progress token each turn —
    // single emit point covering all three spawn tools; phase=llm (tool/done progress rides
    // the onToolCall/onToolResult relay — no token for those). 第 19 批：载荷取上方帧值
    // （agent._currentTurn / _maxTurns——字段形态 / 字段数 / phase 零变化，N5）。
    if (depth > 0 && callbacks.onToken) {
      callbacks.onToken(`⟦ev⟧turn\x1e${agent._currentTurn}\x1e${agent._maxTurns}\x1ellm\x1e`)
    }
    // §2.5 #78 并入（VSC 帧回调）：每轮帧另经结构化回调发出（池条目 entry.turn 的
    // VSC 等价通道——⟦ev⟧turn token 解析的宿主面随时可用；签名扩展向后兼容）。
    callbacks.onAgentTurn?.(frame.turn, frame.maxTurns)

    // SUBAGENT-OBSERVE-SEND D2: 子代理回合边界消费点——每轮开头把父侧经 subagent
    // action:'send' 注入队列（entry._injected）的消息按普通 user 回合推入子历史
    // （pushReal → 下一轮 chat 即含该指令）。由 executeAsyncSpawn 经 childRunOpts 贯通的
    // consumeInjected 回调承载（异步子代理专属——缺省 null：主会话/阻塞子代理零开销）。
    consumeInjected?.(agent)
    // 子代理在飞消息（子 → 父；§6.27）：空队列 no-op；非空 ⇒ 恰一条合并 user 消息注入。
    // 批 async-delivery-formalize（§6.34.2 行 2）：驱动面收窄「交付轮轮首」（`turn === 0` ∧ `autoTurn`——
    // 用户回合零 drain）；回退面（`!suspDriven`）逐字保持（每轮每步）。
    // 域文本那一格的存活期 = 它描述的那一次投递（`AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」）：
    // 投递物进 B 段、第一个请求之后即离场；域文本进 A 段格、每个请求都在场。两条判据在同一个回合头
    // 各判一件事，只清不写（写仍在起跑期一处）——输入不同的两条判据因此不成一条。
    // 判据一（三族一律，只读 `turn`）：从第二个请求起清格，投递物那时已经不在了。
    // 判据二（上行族独有，只读 `delivered`）：第一个请求 drain 投 0 条清格；投到的保留 run 起点那一份（端域文本 ∥ 核基座，
    // 端 overlay 另住 `run-overlay` 格、不在本条射程内）——上行域文本与它描述的投递同寿（`AGENT-LOOP-UPSTREAM.md` §5.1）。
    const delivered = (!suspDriven || (turn === 0 && autoTurn === true)) ? drainChildUpstream(agent) : 0
    if (autoTurn) clearTurnDomainIfEmpty(agent, turn)
    if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)
    // ③ 用户 → 主会话投递（步边界 pickup——queue-visible 批 fix 轮 2026-09-24 · F16）：循环头
    // 回合边界缝（核只给缝、不给策略——取批 / pushReal / 呈现归端侧闭包）；缺省 null，系统轮不传
    // （`AGENT-LOOP-ASYNC-POOL.md` §6.8「步边界 pickup」· 适用面 = 用户回合）。
    // 闭包真值返回 = 本步真取到了一条排队消息（端侧只在消费成功时 `return true`；空队列 / 斜杠首动作 /
    // 贴图让位都返回 falsy）⇒ 置插话触发位，紧接其后的规划步据此出一次「用户插话后重定锚」。
    // 旧端壳回调无返回值 ⇒ 不置位（向后兼容，行为与改动前一致）。
    if (consumeQueuedInput?.(agent)) planningState.queuedInputHit = true

    const lastRole = flattenHistory(agent.history).at(-1)?.role
    if (lastRole === "user" || lastRole === "tool") {
      // 2026-09-05 实践轮：压缩检查/降级计数提为 runCompactionCheck（agent/run-stages.mjs——
      // CLI 对位 VS run-stages）——循环骨架此处只剩检查调用（recentCallSigs 对象引用回流）。
      const compacted = await runCompactionCheck(agent, { threshold, callbacks, compactionOverhead, signal, recentCallSigs })
      if (compacted) planningState.justCompacted = true
    }

    // 2026-09-05 实践轮：plan cadence + eng 状态注入提为 injectTurnReminders（run-stages）
    await injectTurnReminders(agent, { depth })

    // Harness 独立「Planning next moves」规划步（AGENT-LOOP.md §7.3）：按触发节点插入 1 轮受控规划，
    // 默认复用前缀缓存 + 不设 toolChoice:"none"，输出流向三端 Planning next moves 块并经 B 段注入下轮执行。
    const planTrigger = pickPlanningTrigger(planningState, planningCfg, { turn, input: initialUserInput })
    if (planTrigger) {
      await runPlanningStep(agent, {
        trigger: planTrigger, cfg: planningCfg, state: planningState,
        systemPrompt, toolSchemas, toolByName, callbacks, signal, depth, turn, input: initialUserInput, goal: anchorGoal,
      })
    }

    const response = await callTurn({
      systemPrompt, toolSchemas, streamOutput, callbacks, signal, streamRuleFired, autoTurn, depth, turn,
    })

    // 空响应预算复位（AGENT-LOOP.md §6 完成守卫 · D-AL28）：本轮响应**有实质** ⇒ 计数清 0（实质 = 有正文
    // 或带工具调用；判据单源 = completion.mjs `isSubstantiveResponse`）。落位 = 本轮响应存在的第一处、
    // 也是四支路（下方流规则 abort ∥ 用户中断 ∥ 工具批 ∥ 零工具）发散前的最后一处——落进任一分支都会漏其余三支。
    // 与下方工具批执行处的推回预算复位分工：那处复位 verify ∥ advisor 两面——verify 面看「有工具批」、
    // advisor 面看「本批写序推进」（§6.4 A：成功的文件写 ∥ 子代理合并才算进展，读文件不算）；
    // 本处复位空响应预算、看「有实质」——正文本身已是实质，不必等工具批。
    if (isSubstantiveResponse(response)) agent._emptyRetries = 0

    // §6.31.5 落痕（消化账务批 · 2026-10-05 · 台账 #930 ∥ #939 收正）：本 run 内**逐轮追加**——
    // 每模型轮返回即写（会话态）；首轮签收不为收口轮覆盖（见账取件读累积痕）。
    // 落父字段（抗 `history` 整体替换——`context.mjs` `applyCompression`）；非会话零动作。
    if (carrierField(agent, "_daSession") === true && response.content) {
      agent._lastRunOutput = `${agent._lastRunOutput ?? ""}${response.content}\n`
    }

    if (response.usage) {
      callbacks.onUsage?.(response.usage)
      // Core-side cumulative cache tally (batch 2026-10-18-context-cache-visibility):
      // every agent (parent or child) keeps its own hit/miss so `context` can report
      // cache efficiency instead of the terminal faces being the only tally holders.
      agent._cacheHitTokens = (agent._cacheHitTokens ?? 0) + (response.usage.prompt_cache_hit_tokens ?? 0)
      agent._cacheMissTokens = (agent._cacheMissTokens ?? 0) + (response.usage.prompt_cache_miss_tokens ?? 0)
      agent._usageTurns = (agent._usageTurns ?? 0) + 1
      if (response.usage.prompt_tokens != null) {
        agent._lastPromptTokens = response.usage.prompt_tokens
        // 基线位置 = 真值覆盖到的**最后一个位置**，写成「最后一个轮元素 + 它此刻的内层长度」。
        // 放在 builtinToolResults / assistant 入线之前，确保基线位置精确对应本次请求发送时的历史尾。
        const lastTurn = Array.isArray(agent.history) ? agent.history.at(-1) : null
        agent._usageAt = lastTurn
          ? { turn: agent.history.length - 1, msg: Array.isArray(lastTurn.messages) ? lastTurn.messages.length : 0 }
          : { turn: 0, msg: 0 }
        // 真值那一刻的非对话面（§2.5）：与 `_lastPromptTokens` 同一个写点、同一个条件——两个字段
        // 一起写、一起置 null。此刹 `_retained` ∥ `_inject` ∥ `_pendingInject` 仍是那条请求发出去时的样子
        // （清待发队在回合结束时），所以这个基线就是真值里已含的非对话面，`fixed` 与它的差就是这段时间的增量。
        agent._usageFixedBase = faceEstimate(agent, agent._ctxBasis?.overhead ?? compactionOverhead).fixed
      }
      // §6.17 估算自校准：服务端真值 ÷ 输入侧估算（`estimated` = 发送面净判同一个 estPrompt）
      recordTokenSample(agent, agent.provider, response.estimated, response.usage)
      // goal mode 的 token 账（设计 = docs/core/design/GOAL.md §1 `tokensSpent`）：只在目标在跑时累加。
      if (agent.goal?.status === "active") addGoalTokens(agent, response.usage)
    }

    // Google 搜索接地（`PROVIDER.md` §10.1）：本回合模型自行发起过 Google 搜索 ⇒ 端面一行读数。
    // **只转发不落历史**：元数据是「这次回答怎么来的」的读音，不是对话内容（故不进 `agent.history`，
    // 也不会被回放进下一次请求）；无接地渠/接地关时 `grounding` 为 null ⇒ 零回调零开销。
    if (response.grounding) callbacks.onGrounding?.(response.grounding)

    // Stream rule triggered mid-generation (action: "abort"): halt, inject the rule's
    // message as a reminder, retry from the same context (skip orphan builtinToolResults).
    if (response.ruleTriggered) {
      if (response.content) {
        pushAssistantText(agent, response)
      }
      const label = response.ruleName ? ` — stream rule "${response.ruleName}"` : ""
      pushInject(agent, {
        role: "user",
        content: `[System reminder${label}: ${response.ruleMessage}]`,
      })
      callbacks.onTurnEnd?.(agent, turn)
      continue
    }

    // Stream rule warnings / finish-reason 警告（2026-09-05 实践轮——提为
    // injectResponseReminders，agent/run-stages.mjs——verbatim，语义零变）
    injectResponseReminders(agent, response)

    // User interrupted mid-generation (Ctrl+I): commit partial output + inject the
    // message, then signal the outer loop to recreate the controller and resume.
    if (response.interrupted) {
      if (response.content) {
        pushAssistantText(agent, response)
      }
      // 消费本轮已随请求发出的 B 段旧副本，避免它们与中断提醒一起重投。
      if (Array.isArray(agent._pendingInject) && agent._sentInjectRefs instanceof Set) {
        agent._pendingInject = agent._pendingInject.filter((m) => !agent._sentInjectRefs.has(m))
      }
      agent._sentInjectRefs = null
      // 两种中断形（CLI TUI.md 的判据）：有 message = Ctrl+I（重建 controller 续跑）；无 message =
      // Ctrl+C 首按停回合。文案拼装单源 = `interruptLine`（不写 `[User interrupt: undefined]`）。
      const line = interruptLine(response.interruptMessage)
      pushInject(agent, {
        role: "user",
        content: line,
      })
      pushRecord(agent, {
        role: "user",
        content: line,
      })
      // AGENT-LOOP-SUBAGENT.md §6.12 站点 #8（第 24 批）：错误对象已自带 name/message——只补来源标注（缺 abortInfo 才补）
      throw annotateAbort(Object.assign(new Error("User interrupted"), { name: "AbortError" }), signal, "agent", "interrupted-response")
    }

    // 内置工具（Responses web_search）结果本地化：服务端已执行——入历史为 tool 消息；
    // 置于 ruleTriggered / interrupted 之后，避免流中止/中断时遗留孤儿 tool 消息。
    // 服务端 item id 是 msg_xxx 非 web_search_call_ 前缀——必须合成前缀（toItems 识别锚点），
    // 原始 id 存入 content（真机冒烟 2026-08-31 验证）。
    for (const btr of response.builtinToolResults ?? []) {
      if (!btr?.id) continue
      pushReal(agent, {
        role: "tool",
        tool_call_id: `web_search_call_${btr.id}`,
        content: JSON.stringify({ id: btr.id, query: btr.query ?? "", sources: btr.sources ?? [], status: btr.status ?? "completed" }),
      })
    }

    // Warn on abnormal finish reasons — the response may be incomplete/truncated.
    // 2026-09-05 实践轮：finish-reason 注入随流规则警告提为 injectResponseReminders。

    if (response.toolCalls.length === 0) {
      const cr = handleCompletion(agent, response, depth, turn, guardPushbacks, honestReminderInjected, advisorPushbacks, callbacks)
      guardPushbacks = cr.guardPushbacks
      honestReminderInjected = cr.honestReminderInjected
      advisorPushbacks = cr.advisorPushbacks
      if (cr.action === "continue") continue
      if (depth === 0) {
        // 正常收尾结账（§7.4 + 蒸馏）：goal 的停止支与普通收尾共用同一段——否则目标跑完时
        // 已完成清单不清、本次 run 的探索蒸馏不产出。未闭 task 只保留状态，不为清表再开模型轮。
        const finishRun = (text) => {
          // §7.4（AGENT-LOOP.md）：正常收尾时全员 `done` 的任务清单自动清空并经 `_onTaskUpdate([])` 同步四端，不留陈旧面板。
          clearCompletedTasks(agent)
          // End-of-run exploration distillation (CONTEXT-COMPACTION §5 + SEND-STALL-DISTILL
          // §2.1): async — the promise hangs on _pendingDistill, settling at the next run's
          // start or the TUI exit flush. Silent (N3): failure never blocks return/history.
          // TRACES.md §6.1 D-TR4：depth 透传（distill 轨迹元数据——与 compress 同通道）；extras = 会话续写前缀面（§6.15）
          // §2.5-B（P4-I）：端壳经 `opts.distillSignal` 供蒸馏专用中止信号（与运行 signal 分离——
          // 运行 controller 重建不杀蒸馏）；缺省（null）⇒ `signal` 逐字零变。
          const distill = summarizeRunExplorations(agent, callbacks, distillSignal ?? signal, depth,
            { systemPrompt, tools: toolSchemas }).catch(() => {}) // 与回合请求同源（无第二构造点）
          agent._pendingDistill = distill
          return text
        }
        // goal mode 退出点钩子（设计 = docs/core/design/GOAL.md §3）：模型想停时，裁判决定能不能停。
        // 放在完成守卫与 task sweep 之后——那些是「活没干完」的硬门，goal 是「目标没达成」的软门。
        if (agent.goal?.status === "active" && !signal?.aborted) {
          const goalTurns = agent.config?.agent?.goalTurns ?? DEFAULT_GOAL_TURNS
          if ((agent.goal.turnsEvaluated ?? 0) >= goalTurns) {
            pauseGoal(agent, `turn budget exhausted (${goalTurns} evaluated turns)`)
            return finishRun(`${cr.content}\n\n[goal paused: turn budget exhausted (${goalTurns} evaluated turns) — /goal resume to continue, /goal clear to drop it]`)
          }
          let verdict = null
          try {
            verdict = await judgeGoal(agent, { signal })
          } catch (e) {
            if (signal?.aborted) throw e
            recordJudgeFailure(agent, { limit: 3, reason: `judge error: ${e?.message ?? e}` })
            if (agent.goal.status === "paused") {
              return finishRun(`${cr.content}\n\n[goal paused: judge unavailable 3 times (${e?.message ?? e}) — /goal resume to retry, /goal clear to drop it]`)
            }
            pushInject(agent, { role: "user", content: `[System reminder: goal judge unavailable (${e?.message ?? e}). The goal is NOT complete — keep working, or report blocked if this is a true impasse.]` })
            callbacks.onTurnEnd?.(agent, turn)
            continue
          }
          recordVerdict(agent, verdict)
          if (verdict.verdict === "not_yet") {
            if ((agent.goal.noProgressTurns ?? 0) >= 3) {
              pauseGoal(agent, "no progress for 3 evaluated turns")
              return finishRun(`${cr.content}\n\n[goal paused: no progress for 3 evaluated turns — /goal resume to continue, /goal clear to drop it]`)
            }
            pushInject(agent, { role: "user", content: `[System reminder: goal judge says NOT YET — ${verdict.reason ?? "the condition does not hold yet"}. Keep working toward the goal condition; do not stop until it holds.]` })
            callbacks.onTurnEnd?.(agent, turn)
            continue
          }
          if (verdict.verdict === "met") {
            return finishRun(`${cr.content}\n\n[goal complete: ${verdict.reason ?? "condition met"}]`)
          }
          return finishRun(`${cr.content}\n\n[goal blocked: ${verdict.reason ?? "judge says the condition cannot be reached"}]`)
        }
        return finishRun(cr.content)
      }
      return cr.content
    }

    // abort after chat completes, before committing history: don't commit a half-finished turn
    if (signal?.aborted) throw abortError(signal, "agent", "post-chat")

    // 回声键的写法归构造点，模式归 `isThinkingRequest`（单源 = think-off.mjs）：调用点只把两者交给它。
    const echoSpec = specForModel(agent.provider.model)
    pushReal(agent, assistantEchoMessage(response, echoSpec, isThinkingRequest(agent.modelParams ?? null, echoSpec), agent.provider ?? null))

    const results = await executeToolCalls(agent, toolByName, response.toolCalls, callbacks, depth, signal)

    // Ctrl+I interrupt during tool execution: skip committing partial results — inject
    // the interrupt and retry (placeholder results keep strict providers pairable).
    if (signal?.reason?.interrupt) {
      // 中断变更记账（2026-08-31 评审 #4）：此分支的工具已全部执行完成（磁盘已变，execute 已完成），
      // 真实结果按语义不进历史（placeholder 替代）——但变更必须记账：否则 guard 看到
      // "本轮未改代码" 放行，评审/verify 门禁被绕过（文件改了却没评审）。
      // §29 fix A（2026-09-07）：mutation-seq 记账已收敛到 dispatch runOne 执行成功即刻
      // （唯一记账点——本分支不再 noteMutations——不双计——中断+同批 launch seq 单计
      // 回归断言见 §29 T-A1i）；此处仅剩 guard 标志 + touchedFiles 记账。
      for (const { toolCall, ok } of results) {
        const tool = toolByName.get(toolCall.name)
        if (!ok || !tool || !FILE_MUTATORS.has(toolCall.name)) continue
        agent._mutatedThisRun = true
        agent._calledAdvisorThisRun = false
        agent._verifiedThisRun = false
        agent._verifyPassed = undefined
        try {
          const args = JSON.parse(toolCall.arguments)
          const paths = toolTouchPaths(tool, args)
          const touched = []
          for (const p of paths) {
            const abs = resolve(agent.cwd, p)
            if (!agent._touchedFiles.includes(abs)) agent._touchedFiles.push(abs)
            touched.push(abs)
          }
          recordAttribution(agent, touched, agent._batchDoc)
        } catch { /* 畸形 args 不影响记账（touchedFiles 尽力而为） */ }
      }
      // 中断占位 `tool` 结果不入线：它们是配对占位，由发送层 `normalizeToolPairing` 按结构补
      // （§1.1 注入三段：机制合成的消息一条都不落 `agent.history`）。
      // 消费掉本轮发出请求时已携带的 B 段旧副本，避免它们与中断提醒一起重复发送。
      if (Array.isArray(agent._pendingInject) && agent._sentInjectRefs instanceof Set) {
        agent._pendingInject = agent._pendingInject.filter((m) => !agent._sentInjectRefs.has(m))
      }
      agent._sentInjectRefs = null
      pushInject(agent, {
        role: "user",
        content: interruptLine(signal?.reason?.message),
      })
      pushRecord(agent, {
        role: "user",
        content: interruptLine(signal?.reason?.message),
      })
      callbacks.onTurnEnd?.(agent, turn)
      continue
    }

    // Model is executing tools.
    // verify 面：任一工具批即回满（`guardPushbacks = 0` 字面与行为逐字不变——批失败时同样清零，本批未动）。
    guardPushbacks = 0
    // advisor 面（ADVISOR-CONVERGENCE.md §6.4 A）：预算只在被审对象真的变了时回满——判据 = 本批写序
    // 推进了（`wroteSince`，与零落笔看门狗同源；`_mutSeqMark` 轮头前移、此处批后比一次）。写序唯一推进面
    // = `noteMutations`，两个写者：成功的文件写工具（`dispatch-gates.mjs` 的 `noteExecutedMutation`，带
    // 非 `Error:` 前缀门）与子代理代码合并（`mergeChildMutations`）——故合入也算进展，不另立判据。
    // 读文件 / 查代码 / bash / git 一概不复位：它们对被审代码零改变，复位就把「同一条提醒给 N 次机会」
    // 变成无限次（实测形态 = 模型读一次文件、提醒来一条，无限重复）。
    // 到顶诚实提醒的一次性位与本预算同点复位（两行手拉手——§1 20:39 裁定）：有新进展 ⇒ 该次交付重新需要
    // 一句诚实声明；若在这里只复位预算、不复位位，则「发过诚实提醒 → 又改代码 → 再收尾」会静默放行
    // （未评审即交付不吭声），而那正是本批要堵的形状。`agent._advisorReminders` **不**随进展复位——
    // 它是未评审周期的上限计数（层 2 的 5 条），复位它等于把周期上限取消。
    if (wroteSince(agent, agent._mutSeqMark)) {
      advisorPushbacks = 0
      agent._advisorHonestySent = false
    }

    // Commit tool results (pairing, multimodal deferral, mutation accounting, reindex)
    await recordToolResults(agent, toolByName, results)
    // 有工具调用 ⇒ 有进展：goal 无进展计数归零（设计 = docs/core/design/GOAL.md §3「无进展」）。
    if (agent.goal?.status === "active") agent.goal.noProgressTurns = 0

    const passiveGraphGuard = depth === 0 && !upstreamTurn && !agent.planMode
    if (planningCfg || passiveGraphGuard) {
      recordPlanningTurnOutcome(planningState, {
        results, toolByName, cwd: agent.cwd, sessionFullReadFiles: agent._graphFullReadFiles,
      })
    }
    if (passiveGraphGuard) await injectPassiveGraphReadingPack(agent, planningState)
    injectPostTurn(agent, results, recentCallSigs, callbacks, turn, {
      suspDriven, depth, toolByName, searchNudgeState: planningCfg ? null : searchNudgeState,
    })
  }

  // #417（撞帽载荷「本段零落盘轮数」）：收尾轮（撞帽轮）单结——与环内同一谓词（不另作 alert ∥ streak
  // 判定，链尾无下一轮可推报）；轮顶计数只覆盖到倒数第二轮（maxTurns ≤ 0 时环未跑，不虚计）。
  if (maxTurns > 0 && !wroteSince(agent, agent._mutSeqMark)) agent._zeroWriteTurns += 1
  // #793（核面小修批——AGENT-LOOP.md §3 环边界中止前置 ∥ 需求 F5）：环尾检查点——中止恒以
  // AbortError 收束（不落 ContinueError——用户 Stop 优先于继续提示；消费契约 = 外层按 reason 判定）。
  if (signal?.aborted) throw abortError(signal, "agent", "turn-tail")
  throw new ContinueError(maxTurns)
}
