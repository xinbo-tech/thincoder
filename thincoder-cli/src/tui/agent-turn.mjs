/**
 * agent-turn.mjs — runAgentTurn：一个用户回合的驱动器（submit / 队列递归入口）。
 *
 * 2026-08-30 拆分（回回 500 行硬限）：回合生命周期（状态复位 → runAgent 循环 →
 * 错误/Continue/中断处理 → finally 收尾 → 队列）留在这里；工具事件 → TUI 状态的
 * 回调装配（onToken/onReasoning/onToolCall/onToolResult/onToolOutput/onTurnEnd 等
 * + flushStream）在 tool-events.mjs buildToolCallbacks；子agent 区块缓冲与完成冻结
 * （routeSub* / finishSubTask / freeze*SubTasks）在 subagent-blocks.mjs；标题生成
 * 在 generate-title.mjs ensureSessionTitle。
 *
 * 2026-09-05 module-split：AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest 挂起会话段（suspensionSession/digestTurn/poolLive/
 * poolCounts 等——agent-turn.mjs 535 > 500 硬限）verbatim 迁至 suspension-drive.mjs——
 * 本文件回合尾经 suspensionSession 进入驱动器；驱动器内 digest/用户回合经 runAgentTurn
 * 递归回本文件（函数级静态环——模块求值期无顶层调用，环安全——session-slots ↔
 * session.mjs 同款先例）。
 */
import { runAgent } from "@thincoder/core/agent.mjs"
import { saveSession } from "@thincoder/core/session.mjs"
import { t } from "@thincoder/core/i18n.mjs" // 回合停止行词面单源（SESSION.md §6.26）：键 status.stopped
import { continueDecision } from "@thincoder/core/agent/continue-decision.mjs" // #677 · I10 续跑判定单源（#127 ④ 双写退役）
import { ContinueError } from "@thincoder/core/agent.mjs" // 撞帽类（cap 记录只在撞帽续跑 ∥ 撞帽收口两格落）
import { ansi, C } from "./ansi.mjs"
// retry 三键族的第三态（用户 2026-11-30 要求）：`m` = 换模型——键面判据单源 `interaction.mjs`
import { RETRY_SWITCH_MODEL, RETRY_NO_SWITCH_MODAL } from "./interaction.mjs"
import { buildToolCallbacks, sweepToolBlocks } from "./tool-events.mjs"
import { freezeAllSubTasks } from "./subagent-blocks.mjs" // freezeReclaimDigestedBlocks 随 AGENT-LOOP-ASYNC-POOL.md §8.1 三阶段 段迁 suspension-drive.mjs
import { ensureSessionTitle } from "@thincoder/core/generate-title.mjs"
import { logEvent, errText } from "@thincoder/core/log.mjs"
import { pushRecord } from "@thincoder/core/context.mjs"
import { suspensionSession, poolLive } from "./suspension-drive.mjs"
// #726 写点②：cap 行 ∥ cap 记录同点双动作（文案/形 = lifecycle-records 单一实现）
import { digestCapRecord, digestTraceLines, recordCarrier } from "./lifecycle-records.mjs"
import { timerWakeArmed } from "./timer-watch.mjs" // §7 timer 门三件③：在途 timer ∧ 开关开 ⇒ 唤醒会武装
import { planQueuedInput } from "./queued-merge.mjs"
import { pickupQueuedAtStepBoundary } from "./queued-pickup.mjs"

/** Exit-flush bound for the async end-of-run distillation (SEND-STALL-DISTILL §2.5):
 *  wait at most this long for the in-flight distill before the final session save —
 *  never let shutdown hang on the background summary call. */
const DISTILL_FLUSH_TIMEOUT_MS = 5000

/** Provider 失败面 URL 脱敏（X8——判据与 VSC `panel-turn-loop.mjs` 的 `e.message` 首行脱敏处同式；两端各自持有
 *  字面 = 双写登记——单源化须动 VSC/核写域，出本批射程）。 */
const PROVIDER_URL_RE = /https?:\/\/[^\s,)"]+/g

/**
 * 第 33 批（TUI.md §4 状态栏与活动——纯函数，供测试直驱）：回合链尾「需要用户」谓词——agent 已停
 * 且无自动续跑 ⇒ 置 attention 位。排除项语义（F13）：`skipSession`（digest / 会话内回合
 *  ——由外层链尾统一置位）· 挂起两态 / 池 live / 队列非空（自动续跑中——不由用户接手）·
 *  processing（回合在跑）· **在途 timer ∧ 唤醒会武装**（`docs/cli/design/TUI.md` §4 状态栏与活动 awaiting
 *  行除外 / §4 状态栏与活动 置位谓词——自动续跑在途 ⇒ 不计 awaiting；机判 = T-TW13；timer-wake 批 2026-09-27）。
 *  @returns {boolean}
 */
export function userNeededAtTurnEnd(state, agent, skipSession) {
  return !skipSession && !state.suspended && !state._suspPending && !poolLive(agent)
    && state.queue.length === 0 && !state.processing && !timerWakeArmed(agent)
}

/**
 * LOGGING（docs/design/LOGGING.md）包装：回合骨架事件（turn:start/turn:end——kind
 * user/auto；result ok/stopped/error）。内层经 _logOutcome 载具回传终止原因（中止/
 * turn-cap 拒绝/错误 vs 正常完成）——嵌套回合（队列递归/挂起会话内 digest 轮）各自
 * 新开载具（每次包装调用独立），互不串扰。err:internal = 逃出内层的未分类异常。
 * @returns {Promise<"ok"|"stopped"|"error">} 本回合终态（同一载具外化——X9 消化轮
 *  收尾可见行的 ok/aborted 判据；VSC digest end ok 旗标同口径）。
 */
export async function runAgentTurn(ctx, text, opts = {}) {
  const kind = opts?.autoTurn ? "auto" : "user"
  const runOpts = { ...(opts ?? {}) }
  delete runOpts._logOutcome
  const carrier = {}
  runOpts._logOutcome = carrier
  const t0 = Date.now()
  logEvent("turn:start", { kind })
  try {
    await runAgentTurnInner(ctx, text, runOpts)
    return carrier.result ?? "ok"
  } catch (e) {
    carrier.result = "error"
    logEvent("err:internal", { msg: errText(e, 200), where: "runAgentTurn" })
    throw e
  } finally {
    logEvent("turn:end", { kind, ms: Date.now() - t0, result: carrier.result ?? "ok" })
  }
}

/** #448② 重武装守卫（KD-6「异常径重武装——会话停 ∕ 显式撤销除外」）：**粘滞位 `_timerRearmRevoked`**
 *  = 主线（两实落点：Ctrl+C 全停 `{abortTrigger:"stop"}` 中止分支 ∕ 挂起会话中止（`_suspAborted`）复位前捕获；
 *  链头复位 ⇒ 下一链正常重入）。余两分支为**防御面**（仅在正文异常早退、控制器尚未置空时可达）：
 *  `_suspAborted` 未及复位 ∥ 本链控制器 stop 语义在场 ∥ 会话 abort 句柄已中止。 */
function timerRearmBlocked(state, agent) {
  return state?._timerRearmRevoked === true
    || state?._suspAborted === true
    || state?.controller?.signal?.reason?.abortTrigger === "stop"
    || agent?._sessionAbort?.signal?.aborted === true
}

/** runAgentTurn 本体（LOGGING 包装之外——见上方包装器）：**链尾收口层**——正文（`runAgentTurnBody`）
 *  之后收「链尾闩重同步」（§7 timer 载体②武装点——履行原正文内同点调用；#448②：入 `finally` ⇒
 *  异常 ∕ 中止逃逸的回合同样重武装；守卫 = `timerRearmBlocked`）。attention 仍在正文链尾原位
 *  （谓词读 `_pendingTimers`、不读闩状态 ⇒ 与 sync 无相对序依赖）。
 *  **跨实例取件闩**（MULTI-INSTANCE-COLLAB §5.4 · D-MI31）：**回合起点不撤**（自续闩——撤闩 =
 *  「要靠别人再把你叫醒」，而那个「别人」正是会漏掉叫醒的地方）；链尾 `sync()` 为**幂等补位**（换的是
 *  「轮尾 ≤ 1 ms 取件」而非「≤ 1 s」），**不进 `timerRearmBlocked` 守卫**——那道守卫管的是「要不要无人自动
 *  开一轮」，管不着「门还能不能开」（闩哑掉不会让守卫少开一轮，只会让消息躺在盘上没人取）。 */
async function runAgentTurnInner(ctx, text, opts) {
  try {
    await runAgentTurnBody(ctx, text, opts)
  } finally {
    if (!timerRearmBlocked(ctx?.state, ctx?.agent)) ctx?.timerWatch?.sync()
    ctx?.inboxWatch?.sync() // 补位点（幂等 · 零存活职责）——守卫只管 timer 面
  }
}

/** runAgentTurn 正文（原 `runAgentTurnInner` 逐字——唯一改动 = 链尾 `sync()` 上收收口层 `finally`）。 */
async function runAgentTurnBody(ctx, text, opts) {
  const { autoTurn = false, skipSession = false, upstreamTurn = false, timerTurn = false } = opts ?? {} // upstreamTurn / timerTurn：系统轮旗标（§8.6 自动回合域文本 D/I · §7 timer D-TW4）——透传核 `runAgent`，仅供域文本选择
  const { agent, state, pushLine, pushLabel, render, scheduleRender, ensureAssistantLabel, askPermission, askBatchPermission, askQuestion, askSecretInput, handleSlash } = ctx
  // 可注入覆盖（测试用）；默认走真实实现
  const runAgentImpl = ctx.runAgent ?? runAgent
  const saveSessionImpl = ctx.saveSession ?? saveSession
  // F16 步边界 pickup（queue-visible 批 fix 轮 2026-09-24——TUI.md §5 队列与历史数值 消费时机①）：用户回合在飞 ⇒
  // 核循环头投递回调（不中断——下一步生效，参照系 = 子代理 `send`）；系统轮不传（分流——两者轮不参与）
  const consumeQueuedInput = autoTurn ? null : () => pickupQueuedAtStepBoundary(ctx)
  // autoTurn（消化轮）：无用户输入——不画 "❯ You:"（系统驱动回合，AGENT-LOOP-ASYNC-POOL.md §8.6 自动回合域文本 D-S6）
  if (!autoTurn) {
    pushLabel(`❯ You:`, ansi.bold + C.user)
    pushLine(text, C.text)
  }

  ctx.assistantLabeled = false
  state.processing = true
  state.status = "Processing..."
  // AGENT-LOOP-ASYNC-POOL.md §9.2 空闲与竞态（advisor round2 🟡）：回合启动即解除空闲退出武装——exitArmed 只属于空闲态
  // 双确认，跨回合残留会让"停回合后的 armed 落空穿透 + 陈旧 exitArmed"组合把一次
  // 意图为全停/退出的按下变成无二次确认的即时退出（key-handler 落空分支落回空闲
  // 分支时 `!state.exitArmed` 判假即 exit）；计时一并清（key-handler 空闲分支按
  // ctx.exitArmTimer 有无决定是否重建——陈旧 timer 残留会在回合中途复位新武装）。
  state.exitArmed = false
  if (ctx.exitArmTimer) {
    clearTimeout(ctx.exitArmTimer)
    ctx.exitArmTimer = null
  }
  state.streaming = ""
  state.reasoning = ""
  state._reasoningPhase = null
  state._reasoningStartedAt = null
  state._advisorBlocks = []
  // NOTE (docs/cli/design/TUI-SESSION-VIEW.md §3 生命周期记录): state.subTasks is intentionally NOT reset here — subagent
  // activity blocks persist across turns (the user can still expand a finished
  // child's block from a previous turn). Child tool calls never enter the parent
  // history, so the blocks are the only trace of child activity; memory is
  // bounded by the N2 per-child 500-line ring buffer.
  state.currentTool = null
  state.processingStarted = Date.now()
  // 停滞轻显形（docs/cli/design/TUI.md §4 状态栏与活动 · stall-indicator 批 2026-09-29）：静默起算初始锚 =
  // 回合起刻（此后三类可见输出重置——流式 ∕ 工具面 ∕ 子代理面，见 tool-events ∕ subagent-blocks）。
  state.lastOutputAt = Date.now()
  // AGENT-LOOP-ASYNC-POOL.md §6 中止丢弃 偏差修复 #3（会话 abort 全覆盖）：回合链 controller 登记。链头 = 非挂起会话内
  // 且非释放窗口期（suspended/_suspPending 均 false）开启的回合——登记表清零；队列
  // 递归回合（_suspPending 置位期）与会话内回合（suspended=true）继续累积。链条内每次
  // 重建（Ctrl+I 中断续跑 ∕ 撞帽续跑——核 `continueDecision` 两续跑格）都登记——挂起会话的 abort 集合
  // （_sessionAbortAll）必须在会话建立时覆盖进入会话以来的全部 controller：只 abort
  // 最后一个会让旧 controller 下 spawn 的 async children 逃逸中止（偏差 #3）。
  // 链头同时清掉上一链条残留的会话句柄（上一链 pool 先 live 后耗尽、未进入会话即结束
  // 时 _sessionAbort 会滞留——不清理则下一链的会话 signal 指向旧 controller，Ctrl+C
  // 中止集合漏掉会话期 spawn 的 children）。
  if (!state.suspended && !state._suspPending) {
    state._turnControllers = []
    agent._sessionAbort = null
    agent._sessionAbortAll = null
    // 链头复位「重武装撤销」粘滞位（#448② KD-6——上一链的显式停止只约束到下一链头；新链
    // 正常重入 ⇒ 链尾照常重武装）。会话内回合不在此列（suspended）——链条内标志始终有效。
    state._timerRearmRevoked = false
  }
  state._turnControllers ??= []
  const makeController = () => {
    const c = new AbortController()
    state._turnControllers.push(c)
    return c
  }
  state.controller = makeController()
  state.interruptPrompt = null
  // Refresh status bar every second during processing; also refresh when any
  // subagent block is still running so its header elapsed ticks (docs/cli/design/TUI.md §2 渲染 —
  // no new timer, the existing ticker carries it). Blocks stay visible after
  // the turn ends, but frozen headers don't need 1s refreshes.
  const subRunning = () => Object.values(state.subTasks ?? {}).some((s) => !s.done)
  const ticker = setInterval(() => {
    if (state.processing || subRunning()) render()
  }, 1000)
  render()

  const { callbacks, flushStream } = buildToolCallbacks({
    agent, state, pushLine, render, scheduleRender, ensureAssistantLabel, askPermission, askBatchPermission, askQuestion, askSecretInput, saveSessionImpl,
  })

  // try/finally: every exit path — including an unexpected throw inside the catch
  // block (e.g. the continue-permission UI) — must stop the ticker and reset state,
  // otherwise the 1s render interval leaks and keeps firing forever.
  try {
    for (let resume = false; ; resume = true) {
      try {
        await runAgentImpl(agent, text, callbacks, { signal: state.controller.signal, resume, autoTurn, upstreamTurn, timerTurn, suspDriven: true, consumeQueuedInput })
        flushStream()
        break // Normal completion, exit loop
      } catch (error) {
        flushStream()
        // 续跑判定 = 核单源（#677 · I10——continueDecision；本端零第二分支——#127 ④ 双写退役）。
        // reason = 回合 controller 的 `signal.reason`（中止面语义原源——D-C1 两义同式）。
        const reason = state.controller?.signal?.reason
        const decision = continueDecision(error, { autoApprove: agent.autoApprove, reason })
        if (decision === "resume") {
          // AGENT-LOOP-ASYNC-POOL.md §6 中止丢弃 D-C1（round1 #1 区分机制——2026-09-03）：interrupt 有 message
          // （Ctrl+I 注入——key-modes handleInterruptMode）⇒ 重建 controller 续跑（agent loop 已把消息注入
          // history，中止的 signal 不能重试）。
          // TURN-CAP-CONTINUE.md §2 D-TC20：AUTO 档撞帽也走本格——续跑前先落 `mode:"auto"` 的 cap 记录
          // （读面按 `rec.mode` 取 `digest.capAuto`），续期不再询问。
          if (error instanceof ContinueError) {
            const capRec = digestCapRecord("auto", error.turn)
            for (const l of digestTraceLines(capRec)) pushLine(l.text, l.color)
            pushRecord(recordCarrier(state, agent), capRec)
          }
          state.controller = makeController()
          resume = true
          continue
        }
        if (decision === "stop") {
          if (reason?.interrupt) {
            // 无 message interrupt 的注入副作用回滚（Ctrl+C 首按停回合——key-handler abort({ interrupt: true })
            // 不带 message；中断提示现在走待发队（B 段，`[User interrupt: <msg>]`），线上不会有它 ⇒
            // 回滚 = 从待发队摘掉那条，不碰机读线（在线上摘会丢掉整个轮元素）。
            const q = Array.isArray(agent._pendingInject) ? agent._pendingInject : null
            // 无 message 形 = `[User interrupt]`（核 turn-loop 现形）；`…: undefined` 是旧形（在飞会话兼容）。
            const bad = (m) => m?.role === "user" && (
              String(m?.content ?? "").trim() === "[User interrupt]"
              || (String(m?.content ?? "").startsWith("[User interrupt:") && String(m.content).includes("undefined"))
            )
            if (q) agent._pendingInject = q.filter((m) => !bad(m))
          }
          pushLine(t("status.stopped"), C.warn)
          // #448② KD-6「显式撤销」：Ctrl+C 全停（`{ abortTrigger: "stop" }`——key-handler 二按语义）
          // ⇒ 落粘滞位：链尾闩不重武装（链头复位后新链恢复——见 `timerRearmBlocked`）。
          if (reason?.abortTrigger === "stop") state._timerRearmRevoked = true
          if (opts?._logOutcome) opts._logOutcome.result = "stopped"
          break
        }
        if (decision === "ask") {
          // TURN-CAP-CONTINUE.md §6.1 ∕ §6.4（D-TC10）：撞帽提示给两个数——
          // seg = 本段轮数（`ContinueError.turn`，撞帽点 ≡ 本段预算）、total = 链内累计（`_turnSeq` 计数器本身）。
          // 直读 `agent._turnSeq`，不加 `?? 0`：缺值印 0 会把「未跟踪」读作「零消耗」（§6.1）。
          // 上限不印（§6.2）：撞帽点本段上限 ≡ 本段轮数、累计上限 ≡ 累计轮数，印出来只有重复。
          const seg = error.turn
          const total = agent._turnSeq
          pushLabel(`❯ Continue`, ansi.bold + C.warn)
          pushLine(`Ran ${seg} turns — ${total} turns total. Continue?`, C.warn)
          // Pause to ask: reuse permission mechanism
          const willContinue = await new Promise((resolve) => {
            state.permission = {
              name: "continue",
              args: { turns: error.turn },
              resolve,
            }
            state.status = `Continue after ${seg} turns (${total} total)?`
            render()
          })
          state.permission = null
          if (!willContinue) {
            pushLine("[continue cancelled]", C.warn)
            // TURN-CAP-CONTINUE.md §2 D-TC20：手动档撞帽被拒 ⇒ 部分成果 + `mode:"stop"` 的 cap 记录
            // （写点与读面同走 lifecycle-records——live 与重建同一实现）。
            const capRec = digestCapRecord("stop", error.turn)
            for (const l of digestTraceLines(capRec)) pushLine(l.text, l.color)
            pushRecord(recordCarrier(state, agent), capRec)
            if (opts?._logOutcome) opts._logOutcome.result = "stopped"
            break
          }
          pushLine("[continuing…]", C.tool)
          // Recreate AbortController: once aborted, resume immediately fails (defensive; current path unreachable but tightly coupled)
          state.controller = makeController()
          continue
        }
        // decision === "error"：其余异常 —— provider 失败面（X8 原语义）——
        // X8（2026-09-20 端差·显示面消差批）：provider 失败面 = 友好首行（判据同 VSC
        // panel-turn-loop.mjs：原文首行 + URL 脱敏）+ 诊断两行（Provider/Model）+ Retry
        // 询问（复用 permission 机制——同意 ⇒ 重建 controller + resume 重入，与 ContinueError
        // 同法；拒绝 ⇒ 现状 break，[error] 行保留）。
        const rawMsg = error?.message || String(error)
        const errLine = rawMsg.split("\n")[0].replace(PROVIDER_URL_RE, "[endpoint]")
        // X8 跟进②（用户 2026-09-20 裁定）：原文余行 = **log-only**（表面零膨胀——不增 UI 行）。
        // `head` 与 `err` **同过脱敏管道**（PROVIDER_URL_RE ⇒ `[endpoint]`——LOGGING.md §6.3
        // D-LG4「URL 不入事件」）**先脱敏后截断**（防截断留 URL 残段），自限 ≤200（`err` 200 +
        // `head` 200 + 固定字段 < 512——log.mjs NF-L2）；无余行 ⇒ 传 `null`（勿传空串）。
        const restRaw = rawMsg.split("\n").slice(1).map((l) => l.trim()).filter(Boolean).join(" / ")
        const restSan = restRaw.replace(PROVIDER_URL_RE, "[endpoint]")
        logEvent("err:provider", { err: errLine, head: restSan ? (restSan.length > 200 ? restSan.slice(0, 199) + "…" : restSan) : null })
        pushLine(`[error] ${errLine}`, C.error)
        pushLine(`→ Provider: ${agent.provider?.baseURL}`, C.dim)
        pushLine(`→ Model: ${agent.provider?.model}`, C.dim)
        // 2026-11-30 用户要求：除 `y` / `n` 外可 `m` 换模型——错误恢复的目的就是把这一回合跑完，
        // 所以换完**直接重试**（不退回输入框）。选择面复用 `/model` 的 `ctx.openModelPicker`
        // （`model-picker.mjs` selectModel：只写会话槽，**不写回** `config.defaultModel`——
        // 2026-11-30 用户裁定）——不另造第二套切模型写面。Esc 取消换模型 ⇒ **回到同一提示**
        // （permission 模态每次重开都构造新 promise，不复用旧 resolve）。
        let retryAction = "stop"
        if (typeof ctx.openModelPicker !== "function") {
          // 选择面缺席（测试直呼 ∥ 端未装配）⇒ 用 y/n-only 模态名（`retry-noswitch`）：键面只给
          // y/n，`m` 被吞——绝不进 loop（`m` 无面可开，重开提示只会空转）。
          const ok = await new Promise((resolve) => {
            state.permission = { name: RETRY_NO_SWITCH_MODAL, args: { message: errLine }, resolve }
            state.status = "Retry after provider error?"
            render()
          })
          state.permission = null
          retryAction = ok ? "retry" : "stop"
        } else {
          for (;;) {
            const choice = await new Promise((resolve) => {
              state.permission = { name: "retry", args: { message: errLine }, resolve }
              state.status = "Retry after provider error?"
              render()
            })
            state.permission = null
            if (choice !== RETRY_SWITCH_MODEL) { retryAction = choice ? "retry" : "stop"; break }
            const before = `${agent.activeProvider}:${agent.activeModel}`
            try {
              await ctx.openModelPicker()
            } catch (e) {
              pushLine(`[error] ${e?.message ?? e}`, C.error)
            }
            const after = `${agent.activeProvider}:${agent.activeModel}`
            if (after !== before) {
              pushLine(`[model] ${after} — retrying`, C.tool)
              retryAction = "retry"
              break
            }
            pushLine(`[model] unchanged (${after})`, C.dim)
            // 未换模型（Esc ∥ 选了同一个）⇒ 回到同一个 retry 提示
          }
        }
        if (retryAction === "retry") {
          state.controller = makeController()
          continue
        }
        if (opts?._logOutcome) opts._logOutcome.result = "error"
        break
      }
    }
  } finally {
    clearInterval(ticker)
    state.processing = false
    state._advisorBlocks = []
    // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest D-S1/D-S8：回合正常结束且后台池仍 live → 挂起会话：子agent 区块保持 live
    // （不冻结——冻结落消费窗：起跑窗 ∥ reclaim ∥ 退出兜底），本次回合 controller 交会话层作 abort 句柄
    // （挂起期 Ctrl+C 中止全部后台子代理）；池空 / 中断 / 错误 → 现状 freezeAllSubTasks
    // （中断态块标 interrupted；正常态块已在消费窗各自冻结）。
    const willSuspend = poolLive(agent)
    // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest：挂起会话内回合（digest/会话内用户回合——skipSession 且 suspended）的
    // 收尾**不冻结驻留块**——已消化（pinned 且条目已注入）块由 suspensionSession 在
    // run 返回后 freezeReclaimDigestedBlocks 逐条回收（settle 锚点 splice——digest 总览文本
    // 之前——round1 #1 裁定，不等池空）；
    // 未消化残项由会话退出 freezeAllSubTasks 兜底。若无此例外，池空的 digest 回合会在
    // finally 抢先按 settle 锚点冻结（旧池空补发语义）——回收时序被抢占（T-S6）。
    const inSessionTurn = skipSession && state.suspended
    if (!willSuspend && !inSessionTurn) {
      // Interrupted runs (Ctrl+C abort / error mid-turn): still-running child blocks
      // would linger as pinned ghosts above the input box — freeze them like normal
      // completions so the trace scrolls away with the conversation (2026-08-30).
      freezeAllSubTasks(state)
    } else if (!agent._sessionAbort) {
      agent._sessionAbort = state.controller // 会话 abort 句柄（children 共享此 signal）
    }
    // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest 偏差修复 #1（回合释放窗口守卫）：willSuspend 判定后、进入任何 await 之前置位
    // 挂起待定标志。suspensionSession 真正启动前还有真实 await（ensureSessionTitle /
    // distill flush ≤5s / saveSession），其间 processing=false 且 suspended 尚未置位——
    // 无此标志 key-handler Enter 会走 submit 并发开第二个 runAgentTurn（双驱动器竞态：
    // 两个 runAgent 循环同时 pushReal 同一 agent.history，工具配对/上下文交错）。标志
    // 有效区间 = 释放窗口（suspensionSession 启动即清除）；会话内回合（skipSession）
    // 由 state.suspended 覆盖；_suspAborted 时挂起会话不会启动（下方会话入口同条件）。
    state._suspPending = willSuspend && !skipSession && !state._suspAborted
    // AGENT-LOOP-ASYNC-POOL.md §6 中止丢弃 偏差修复 #3（会话 abort 全覆盖）：abort 集合快照 = 本链条内全部 controller
    // （含 Ctrl+I/ContinueError 重建的旧 controller——其下 spawn 的 async children 持旧
    // signal，Ctrl+C 只 abort 最后一个会让它们跑完整个 turn 预算，正常完成后仍
    // mergeChildMutations 写父 guard 标记，绕过 advisor/verify 门）。会话内回合的 finally
    // 会重复快照（链条累积），幂等。
    if (willSuspend) agent._sessionAbortAll = [...(state._turnControllers ?? [])]
    // Tool-block carriers get the same sweep (P0-2, 2026-08-30 consult): without
    // an onToolResult their header would say "running" forever; ticks are cleared
    // so no stale start time leaks into the next turn.
    sweepToolBlocks(state)
    state.controller = null
    state.status = "Ready"
    // FR1: status bar must recover immediately — the awaits below (title-gen, distill flush,
    // save) may take seconds and the 1s ticker is already stopped, so render NOW or the bar
    // keeps showing the stale "Processing..." until the turn function fully unwinds.
    render()
    // Auto-collapse todo panel when all tasks done (matching kimi-code TUI; agent.tasks are preserved)
    if (state.tasks.length > 0 && state.tasks.every((t) => t.status === "done")) {
      state.tasks = []
    }
    // Auto-generate session title from the first user message (once per session)
    await ensureSessionTitle(agent)
    // Exit flush (SEND-STALL-DISTILL §2.5): the round-end distillation runs async — before
    // the final save, give it a bounded window to land the compressed history on disk.
    // The next turn's runAgent would await it anyway; this covers the real exit path
    // (no next turn). Bounded: never let shutdown wait longer than the timeout.
    // NOTE: the promise is NOT detached (no `agent._pendingDistill = null` here) — a submit
    // during this window starts the next runAgentTurn concurrently, and its runAgent start
    // MUST still see the in-flight distill to await it BEFORE pushing input (N1). If the
    // flush times out, the next runAgent's start-await takes over — safe by construction.
    if (agent._pendingDistill) {
      await Promise.race([agent._pendingDistill, new Promise((r) => setTimeout(r, ctx.distillFlushTimeoutMs ?? DISTILL_FLUSH_TIMEOUT_MS))])
    }
    // Save session after every turn (survives crashes)
    try {
      saveSessionImpl(agent, state.lines)
    } catch {
      // Save failure doesn't interrupt usage
    }
    render()
  }

  // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest 偏差 #1 兜底 + queue-visible 批（2026-09-24）收正：末步入队的排队消息（本 run 无后续
  // 步边界 ⇒ 步边界 pickup 触不到）——按合并计划取批转 state.queue，队列 while 续发新回合；
  // 池非空时挂起会话先消费 pendingInput（D-S5 输入优先），无需此处处理。超一批者截批先行
  // （余下留待下批——仍在队列 ⇒ 待发送块可见，零丢失）。
  if (!skipSession && !state._suspAborted && (state.pendingInput?.length ?? 0) > 0 && !poolLive(agent)) {
    const action = planQueuedInput(state.pendingInput)[0]
    state.pendingInput.splice(0, action.count)
    state.queue.push({ text: action.text })
  }

  // 交接消息自动续发（queue-visible 批 2026-09-24——R15 攒批恢复）：state.queue 条目 = 合并计划
  // 的动作（残项：释放窗口兜底 / 挂起中止残余——零丢失承诺）——逐条直发；斜杠命令直接执行
  // （保序）；回合后的续发由递归层同循环续取。
  while (state.queue.length > 0 && !state.processing) {
    const head = state.queue.shift()
    // F16（TUI.md §5 队列与历史数值）：消费回执——queued dim 行（消费事实的可见锚；对位 [continuing…]）
    pushLine("[sending queued message]", C.tool)
    // 残项斜杠命令直接执行——保序、绝不合并
    if (head.text.startsWith("/")) {
      await handleSlash(head.text)
      render()
      continue
    }
    await runAgentTurn(ctx, head.text)
    return
  }

  // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest D-S2: 回合尾后台池非空 → 挂起会话（D-S9 状态机——输入放开、settle 驱动
  // auto-turn 消化、池空自然退出回 idle）。skipSession：会话内回合（消化轮/会话内
  // 用户回合）由 suspensionSession 统一调度，不再递归进入新会话。
  if (!skipSession && poolLive(agent) && !state._suspAborted) {
    await suspensionSession(ctx)
    // AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest round2 偏差 #1（_suspAborted 粘滞，code review round2 #1）：挂起会话退出
    // （自然耗尽或 Ctrl+C 中止）即复位中止标志——中止 unwind 已完成、池已清空/耗尽，
    // 复位不会误触发重入。不清则 _suspPending 守卫与下方会话入口被同一标志永久门控：
    // 中止后用户再 spawn async、回合尾池再 live 时永不再次进入挂起态（suspensionSession
    // 首行复位成死代码）——子代理结果退化到"下个回合尾才注入"、状态行/自动消化/区块
    // 驻留全消失；释放窗口守卫同步失效（Enter 并发开第二个 runAgentTurn——双驱动器
    // 竞态复现）。
    if (state._suspAborted) state._timerRearmRevoked = true // #448② KD-6「会话停」：链尾闩不重武装（粘滞位——复位前捕获）
    state._suspAborted = false
  }

  // §7 timer 载体②武装点（回合链尾「无人自动接手」判据**邻位**）：已上收收口层 `finally`
  // （#448② 异常径重武装 —— 见 `runAgentTurnInner`；本处零注册 ∕ 零动作）。

  // 第 33 批（TUI.md §4 状态栏与活动）：顶层链尾（队列续发循环与挂起会话退出**之后**）——无人自动
  // 接手 ⇒ 置 attention 位（渲染层实时派生 blocked/awaiting；用户任意输入清位）。D-AT6：
  // 不放在回合末 finally——那之后还有队列续发 / 挂起会话（digest 自动消费），不是「需要用户」。
  // timer-wake 批：谓词内新增「在途 timer ∧ 唤醒会武装」除外（§4 状态栏与活动 awaiting 行限定）。
  if (userNeededAtTurnEnd(state, agent, skipSession)) {
    state.attentionAwaiting = true
    render()
  }
}
