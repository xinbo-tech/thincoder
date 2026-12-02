/**
 * agent/suspension.mjs — 挂起 / 唤醒驱动（核内形态——AGENT-LOOP.md §9.1 载体字段 #184 定案；机制面 = AGENT-LOOP-ASYNC-POOL.md §6.8）。
 *
 * 语义（两端同源，逐字承两端现行挂起驱动——CLI 侧 tui 面 / VSC 侧 extension 面，同语义移植）：
 * 回合尾后台池仍 live → 挂起会话——池项 settle → 入 pending；**存在未投递的已结算结果**（已投递未
 * 销账的条不是开轮源——那是账务状态，由 §8 的销账面消费）**或存在未 drain 的上行 ask**
 * （`upstreamWaiting`——F-UC7 / §6.27.12.4 ①）→ 合并消化轮 / 唤醒轮（auto-turn；旗标
 * `upstreamTurn` 仅供域文本选择）；挂起空闲用户输入优先于消化轮。池空 + 无未投递条 + 无待处理
 * 输入 → 自然退出（idle）。退出清场：abort = 清池不注入（陈旧结果不注入）；idle = 残余直注入
 * （结果零丢失；已投递未销账条按投递账过滤——留容器不注入，§6.31 出口缝），且 idle 退出前容器内
 * 已投递未销账条由升级的周期终点支结账（§8.3——四步机械动作，不开任何回合）。
 *
 * 载体注入（端差面 = 池 / pending / 标志挂谁）：`ctx.carrier` = 字段集按核内异步面
 * 现行口径的对象（`_asyncSubagents` · `_asyncAdvisors` · `_consultSessions` ·
 * `_pendingAsyncResults` · `_suspended`；#9 后台 bash 任务池 `_bgTasks` ∥ 批 browser-async-fix 池 `_browserTasks` 同列；
 * 消化账务批 · 2026-10-05 同列 `_daSession`（挂起会话标记——置位 / 复位单点）与
 * `_unsettledDigests`（升级账本——中止清场））
 * ——CLI 形 = `agent` 对象；VSC 形 = depth-0
 * `history` 数组（附加属性不污染会话文件）。机制对载体零预设（空字段一律 `?.` 读）。
 *
 * 核内零文案、零渲染、零端名分支（契约 5 / 10）：状态行文本 / 提示行 / 消息族全在宿主侧，
 * 本模块只发结构化计数（hooks.onCounts）与消化轮边界（hooks.onDigest）。
 *
 * ctx 接口（注入面）：
 *   - carrier           池 / pending / 标志载体（见上）
 *   - runTurn(text, opts)  回合执行器（digest = `("", { autoTurn: true })`；上行唤醒轮 =
 *                          `("", { autoTurn: true, upstreamTurn: true })`；timer 轮 =
 *                          `("", { autoTurn: true, timerTurn: true })`——旗标仅供域文本选择）
 *   - inputQueue        **opt-in** 宿主既有输入队列数组（增补 C）：驱动就地消费该数组——宿主
 *                       其余入队 ∕ 读取面与驱动同一数组（零同步面）；缺省核内新建（既有宿主零变）
 *   - takeInput(queue)  **opt-in** 取项缝（增补 C）：批次策略（富条目 / 合并批 / 消费回执行）
 *                       归宿主；缺省 `shift`；返回 null/undefined ⇒ 本步零动作、落第 2 步
 *                       （首动作不可消费的防御面——条目不消费留队）。可异步（宿主取项含动态 import）
 *   - abortSignal       会话中止信号（兜底监听 + abort 清场判据）
 *   - hooks.onCounts(counts)      计数变化通知（{ running, queued, pending, done }）
 *   - hooks.onDigest(phase, counts) 消化轮边界（start / end）
 *   - hooks.reclaim(consumed)     回收（消化完成 ∥ 残差离容 ∥ 丢弃三类离容逐条补发 done——
 *                                  恒达窗：正常 ∥ Abort-continue ∥ 异常 ∥ 退出残差四窗同达）
 *   - hooks.freezeAll()           退出冻结（兜底残项）
 *   - injectResidual(entry)       残余注入面（idle 退出清场；宿主装配端注入器——CLI =
 *                                 逐族注入分发 / VSC = pending 单容器注入器）
 *   - timerFace        **opt-in** timer 面（§6.30.10）：`{ deadline(), deliver() }`——`deadline()`
 *                      每轮步骤 4 现算（number|null；缺省 / null ⇒ 零注册，等待仍三态）；
 *                      `deliver()` 到期兑现面（返回布尔 = 是否已交付；交付真 ⇒ timer 轮）。
 *                      缺省不传 ⇒ 既有行为逐字等价（现宿主零传）。
 *   - timer / clear    等待原语注入缝（缺省 `setTimeout` / `clearTimeout`——用例零真实等待）
 */

import { parkAsyncPending } from "../agent-tools/async-settle.mjs"
import { upstreamWaiting } from "../agent-tools/parent-channel.mjs"
// 开轮判据与投递门控同源（AGENT-LOOP-ASYNC-POOL.md §1「挂起与 digest」）：容器里「有未投递条」
// 就是 `shouldDeliverEntry` 判要投的那条；升级四步（§8.3）两支共用同一实现。
import { shouldDeliverEntry, escalateUndigested } from "./digest-account.mjs"
import { MAX_TIMEOUT_MS } from "./timers.mjs"

/** 运行中 consult children（非 stopped 会话的在飞子调用数——挂起活度/计数同源）。 */
function consultRunningChildren(carrier) {
  let n = 0
  for (const s of carrier?._consultSessions?.values() ?? []) {
    if (!s.stopped) n += Math.max(0, s.pending ?? 0)
  }
  return n
}

/** 未投递的已结算结果判据（AGENT-LOOP-ASYNC-POOL.md §1「开轮的起因是一个事件」——开轮与退出读同一
 *  处实现）：容器里存在一条门控会投的条（`shouldDeliverEntry`，`autoTurn` 传真是问「系统轮有没有东西
 *  要投」），才算事件。已投递未销账的条不在此列：它只剩账务意义，由 §8 的销账面与 §8.3 的升级消费。
 *  载体零预设：容器不是数组 ⇒ 没有可投的条（不抛——「没有容器」不等于「会话崩」）。 */
function hasUndeliveredEntry(carrier) {
  const pending = carrier?._pendingAsyncResults
  if (!Array.isArray(pending)) return false
  return pending.some((e) => shouldDeliverEntry(e, true))
}

/** 后台池存活判据（D-S2/F5 口径——CLI 为准）：running/queued 的池条目，或存在未投递条（判据
 * 同开轮 = `hasUndeliveredEntry`——已投递未销账的条不算活，那是账务状态不是事件），或运行中
 * consult children（会诊跨回合）。回合尾与每次轮末都评估退出。**#9 三域并入**：`_bgTasks`（后台 bash 任务）在途亦为 live——settle 经
 * pending 停靠驱动消化轮（`bash-async.mjs` 恒停靠）；**批 browser-async-fix 第四域**：
 * `_browserTasks` 同判（`browser-async.mjs` 恒停靠）。 */
export function poolLive(carrier) {
  const sub = carrier?._asyncSubagents
  const adv = carrier?._asyncAdvisors
  const bg = carrier?._bgTasks
  const br = carrier?._browserTasks
  return (sub && sub.size > 0) || (adv && adv.size > 0) || (bg && bg.size > 0) || (br && br.size > 0)
    || hasUndeliveredEntry(carrier)
    || consultRunningChildren(carrier) > 0
}

/** D-S3 ③ 记账清扫：回合边界竞态落下的已 settle 项（settle 回调未及移交——发生在回合刚结束、
 * `_suspended` 尚未置位的窗口）补入 pending。幂等：`parkAsyncPending` 置 `_inPending` 防重复，
 * 键按条目实际 key 删除（两端 key 形态不同——对载体零预设）。覆盖全部四池（subagent / advisor / bg / browser）。 */
export function sweepSettledToPending(carrier) {
  for (const key of ["_asyncSubagents", "_asyncAdvisors", "_bgTasks", "_browserTasks"]) {
    const map = carrier?.[key]
    if (!(map instanceof Map) || map.size === 0) continue
    for (const [k, e] of [...map.entries()]) {
      if (e.done && !e._inPending) {
        parkAsyncPending(carrier, e)
        map.delete(k)
      }
    }
  }
}

/** 后台计数（D-S8——宿主状态行 / 消息族的数据面）：{ running, queued, pending, done }。
 *  `done` = 回合尾留池的 settled 未消费项（挂起首轮 sweep 前的可见窗口）。
 *  口径与 `poolLive` 一致：涵盖 subagent / advisor / bg / browser 四池与 consult。 */
export function backgroundCounts(carrier) {
  const entries = []
  for (const key of ["_asyncSubagents", "_asyncAdvisors", "_bgTasks", "_browserTasks"]) {
    const map = carrier?.[key]
    if (map instanceof Map) entries.push(...map.values())
  }
  return {
    running: entries.filter((e) => e.status === "running").length + consultLiveCount(carrier),
    queued: entries.filter((e) => e.status === "queued").length,
    pending: carrier?._pendingAsyncResults?.length ?? 0,
    done: entries.filter((e) => e.done).length,
  }
}

/** running 会诊会话计数（会话级——计数面同 poolLive 口径）。 */
function consultLiveCount(carrier) {
  let n = 0
  for (const s of carrier?._consultSessions?.values() ?? []) {
    if (!s.stopped) n += 1
  }
  return n
}

/**
 * 退出清场（单点——驱动 finally 与单元测试共用）：
 *  - abort：**只清已死**（§6.20 口径——增补 D：`discardAbortedPool` ∕ `discardAbortedAdvisors`
 *    单点，与核 run-stages 回合尾中止同式；存活 ∕ 已 settle 条目留池——settled 报告沿后续
 *    回合边界注入到达，不静默丢）+ pending 单容器清 + 会诊会话清理标记；
 *  - idle：残余直注入（极端竞态残项——结果零丢失；注入器由宿主注入，缺省 no-op 保残项）；
 *    **已投递未销账条（`_daDelivered === true`）按投递账过滤**——内容已在历史（投递起跑窗）：
 *    不注入且留容器（消化账务批出口缝 · #41 披露① · 父侧裁定 2026-10-05——状态面可见 / 可续账）。
 *
 * 返回 `{ injected, left, error }`（子代理面板批 · 2026-10-04 —— `hooks.reclaim` 恒达窗的退出半；
 *  消化账务批出口缝——`left` = **注入集离容全量**（离容全取——注入失败条不缩水；已投递未销账
 *  跳过条不取、留容器），供调用点 `reclaim(left)` 补发（「消费 ⇒ 必发 done」不变量——C2 零发射口；
 *  跳过条未消费、其 done 已在投递起跑窗落——不入补发面）；注入循环 try/catch 收口 ⇒ `injected` =
 *  成功前缀、`error` = 首错（调用点补发毕后重抛——fail-loud 保持）；abort ∥ 无注入器 ∥ 无残差 ⇒ 三键空值。
 *  既有 C3/C4 快照径（中止冻结快照）零改。
 */
export async function finishSuspension(carrier, { aborted = false, injectResidual = null } = {}) {
  if (aborted) {
    const { discardAbortedPool, discardAbortedAdvisors, discardAbortedBgTasks, discardAbortedBrowserTasks, discardAbortedSshSessions } = await import("../agent-tools/async-discard.mjs")
    discardAbortedPool(carrier)
    discardAbortedAdvisors(carrier)
    discardAbortedBgTasks(carrier) // #9 收尾档②：后台 bash 任务逐条杀树 + 出池 + 墓碑（杀 ⟺ 控制器已中止）
    discardAbortedBrowserTasks(carrier) // 批 browser-async-fix：后台浏览器动作同面（在飞中止 + 出池 + 墓碑——不杀浏览器）
    discardAbortedSshSessions(carrier) // 批 ssh-session：SSH 会话同面（逐条杀树 + 出池 + 墓碑）
    carrier._pendingAsyncResults = []
    carrier._unsettledDigests = [] // §6.31.5 清账面（消化账务批）：会话中止 ⇒ 升级账本随 pending 一并清（旧账不续）
    if (carrier._consultSessions instanceof Map) {
      const { cleanupConsultSessions } = await import("../agent-tools/consult.mjs")
      cleanupConsultSessions(carrier)
    }
    return { injected: [], left: [], error: null }
  }
  const residual = carrier._pendingAsyncResults
  if (!residual?.length || typeof injectResidual !== "function") return { injected: [], left: [], error: null }
  // §6.31 出口缝（#41 披露① · 父侧裁定 2026-10-05）：清场按投递账过滤——已投递未销账条
  // （`_daDelivered === true`——内容已在历史）**不注入且不动容器**（状态面可见 / 可续账——防重复）；
  // 判据 = 条目既有字段（调用窗 `_daSession` 已复位——不以其为门）；其余条逐字沿用。
  // 单遍分区写法（#44 披露④ · 父侧裁定 2026-10-05）：一次遍历同出 `left`（离容集）与留容器集——
  // 消除 `indexOf` 未命中 ⇒ `splice(-1,1)` 静默删尾的失败类；离容顺序 ∥ `left` 语义不缩水。
  const left = []
  let kept = 0
  for (const e of residual) {
    if (e?._daDelivered === true) residual[kept++] = e
    else left.push(e)
  }
  residual.length = kept
  const injected = []
  for (const e of left) {
    try { await injectResidual(e) } catch (error) { return { injected, left, error } } // 首错收口（前缀 = injected）
    injected.push(e)
  }
  return { injected, left, error: null }
}

/** 等待下一次 settle（池 waiter——核内异步面 settle 尾部唤醒）/ 宿主唤醒（wake——用户输入）/
 *  **timer 到期**（opt-in——§6.30.10 等待第四态，与 settle / wake 同槽先到先得）。
 *  `deadline != null` ⇒ 一次性注册（`unref()` 尽力——不阻断宿主退出）；缺省 / null ⇒ 三态逐字等价。
 *  cleanup 摘除全部注册（含未触发句柄——尽力清）；到期兑现交循环支（本原语零交付语义）。 */
function waitForSettleOrWake(carrier, abortSignal, latch, { deadline = null, timer = setTimeout, clear = clearTimeout } = {}) {
  return new Promise((resolve) => {
    let finished = false
    let handle = null
    const cleanup = () => {
      latch.wake = null
      const h = handle
      handle = null
      if (h !== null) { try { clear(h) } catch { /* 已触发 / 不可清——尽力面 */ } }
      const i = (carrier._asyncWaiters ?? []).indexOf(onSettle)
      if (i >= 0) carrier._asyncWaiters.splice(i, 1)
      abortSignal?.removeEventListener("abort", onAbort)
    }
    const finish = (why) => {
      if (finished) return
      finished = true
      cleanup()
      resolve(why)
    }
    const onSettle = () => finish("settle")
    const onAbort = () => finish("aborted")
    const onTimer = () => finish("timer")
    ;(carrier._asyncWaiters ??= []).push(onSettle)
    latch.wake = () => finish("wake")
    // opt-in deadline（§6.30.10 等待第四态）：无在途 / 未传 ⇒ 零注册（等待仍三态）。
    // 超过 Node.js 32 位 setTimeout 上限时分段接力，防止溢出成 1ms 立刻误触发。
    const armTimer = () => {
      if (finished || deadline == null) return
      const delay = Math.max(0, deadline - Date.now())
      handle = delay > MAX_TIMEOUT_MS
        ? timer(() => { handle = null; armTimer() }, MAX_TIMEOUT_MS)
        : timer(onTimer, delay)
      try { handle?.unref?.() } catch { /* unref 失败不阻断 */ }
    }
    if (deadline != null) armTimer()
    if (abortSignal?.aborted) { onAbort(); return }
    abortSignal?.addEventListener("abort", onAbort, { once: true })
  })
}

/**
 * 启动挂起会话（同步返回句柄；宿主 `await handle.done` ⇒ `{ reason, residualInput }`）。
 *
 * 状态机行表（承 AGENT-LOOP-ASYNC-POOL.md §6.8 行表）：
 * 1. 用户输入优先（D-S5）：pendingInput 非空 → 以该消息开普通回合（`_suspended=false`）；
 * 2. 存在未投递条 或 存在未 drain 的 ask（`upstreamWaiting`）→ 合并消化轮 / 唤醒轮（auto-turn；
 *    注入由宿主 runTurn 首行完成——单注入点）；
 * 3. 池空（无 running / queued / 未投递条）→ 自然退出；
 * 4. 等下一 settle / 宿主唤醒（handle.wake）/ timer 到期（opt-in——兑现真 ⇒ timer 轮）。
 * 每轮消化 / 用户回合后：hooks.reclaim(consumed) 逐条回收（不等池空）——恒达窗形（子代理面板批 ·
 * 2026-10-04）：正常 ∥ Abort-continue ∥ 异常抛三径同达，退出残差另经 `finishSuspension` 返回面补发
 * （「消费 ⇒ 必发 done」不变量；发射不去重，归档/记录恰一次住幂等层）。
 */
export function startSuspension(ctx) {
  const {
    carrier, runTurn, abortSignal = null, hooks = {}, injectResidual = null,
    timerFace = null, timer = setTimeout, clear = clearTimeout,
    inputQueue = null, takeInput = null,
  } = ctx
  // 输入队列（增补 C）：宿主既有数组（VSC ∕ CLI 形——宿主其余读者与驱动同一数组）优先；
  // 缺省核内新建（desktop 形——经 `pushInput` 入槽）。
  const pendingInput = Array.isArray(inputQueue) ? inputQueue : []
  const latch = { wake: null }
  let finished = false

  const consumedByRun = () => {
    const before = [...(carrier._pendingAsyncResults ?? [])]
    return () => {
      const after = new Set(carrier._pendingAsyncResults ?? [])
      return before.filter((e) => !after.has(e))
    }
  }

  const done = (async () => {
    carrier._suspended = true
    // §6.31.2 会话标记（消化账务批 · 2026-10-05 · 台账 #930）：挂起会话期 true——投递留容器 /
    // 见账的唯一判据；退出（finally）置 false ⇒ 会话外回 fallback 语义。
    carrier._daSession = true
    hooks.onCounts?.(backgroundCounts(carrier))
    let aborted = false
    let failed = false
    try {
      while (true) {
        if (abortSignal?.aborted) { aborted = true; break }
        sweepSettledToPending(carrier)
        // 1. 用户输入优先（D-S5）：队列非空 → 取项缝（增补 C——缺省 `shift`；富条目 ∕ 合并批
        //    由宿主 `takeInput` 实现）开普通回合（`_suspended=false`）；首动作不可消费
        //    （`takeInput ⇒ null`）⇒ 本步零动作、条目不消费，落第 2 步。
        if (pendingInput.length > 0) {
          const item = takeInput ? await takeInput(pendingInput) : pendingInput.shift()
          if (item != null) {
            const afterRun = consumedByRun()
            carrier._suspended = false // 用户回合 = 普通回合语义（settle 即冻结 + 回合尾直注入）
            try {
              await runTurn(item)
            } finally {
              carrier._suspended = true
              // 回收恒达窗（子代理面板批 · 2026-10-04 · §2.2）：正常 ∥ 异常 ∥ 中止三径同达
              // （「消费 ⇒ 必发 done」不变量）。
              hooks.reclaim?.(afterRun())
            }
            hooks.onCounts?.(backgroundCounts(carrier))
            continue
          }
        }
        // 2. 存在未投递条 或 未 drain 的 ask → 合并消化轮 / 上行唤醒轮（单注入点由 runTurn
        //    首行完成：pending 经 run 起始注入器，ask 经回合头 `drainChildUpstream`）。
        //    判据 = `hasUndeliveredEntry`（与投递门控同源、与第 3 步退出判据同一处实现）：容器里只余
        //    已投递未销账条不开轮——那是账务状态，不是事件。
        const upstream = upstreamWaiting(carrier) // §6.27.12.4 ①：第二开轮源（谓词必须先于第 3 步退出判）
        if (hasUndeliveredEntry(carrier) || upstream) {
          const afterRun = consumedByRun()
          hooks.onDigest?.("start", backgroundCounts(carrier))
          let digestEnded = false
          const endDigest = () => {
            if (digestEnded) return
            digestEnded = true
            hooks.onDigest?.("end", backgroundCounts(carrier))
          }
          try {
            await runTurn("", { autoTurn: true, upstreamTurn: upstream })
          } catch (e) {
            // 消化轮自身的回合级中止不是会话停止——记边界后重入循环（池空 / 无未投递条自然退出）。
            if (e?.name === "AbortError" && !abortSignal?.aborted) {
              endDigest()
              continue
            }
            throw e
          } finally {
            // 回收恒达窗（子代理面板批 · 2026-10-04 · §2.2）：正常 ∥ Abort-continue ∥ 异常抛三径同达；
            // 中止径 catch 的 `onDigest("end")` 先行，普通异常径也在此成对关闭 digest 边界。
            hooks.reclaim?.(afterRun())
            endDigest()
          }
          hooks.onCounts?.(backgroundCounts(carrier))
          continue
        }
        // 3. 池空 → 自然退出。
        if (!poolLive(carrier)) break
        // 4. 等下一 settle / 宿主唤醒 / timer 到期（opt-in——§6.30.10 等待第四态；deadline 每轮现算）。
        const why = await waitForSettleOrWake(carrier, abortSignal, latch, {
          deadline: timerFace?.deadline?.() ?? null, timer, clear,
        })
        if (why === "aborted") { aborted = true; break }
        // 4b. 窗内到期兑现（§6.30.10 循环兑现支）：交付真 ⇒ timer 轮（轮后序同消化轮形 = reclaim +
        //     onCounts 两钩，不发 digest 边界）；交付面契约 = 同步 · 严格布尔（`=== true`——非布尔返值
        //     即静默零轮）；池空窗退交宿主空闲闩（到期件已出列——零重复投递）；交付假 ⇒ 循环重入。
        if (why === "timer" && timerFace?.deliver?.() === true) {
          const afterRun = consumedByRun()
          try {
            await runTurn("", { autoTurn: true, timerTurn: true })
          } catch (e) {
            // timer 轮自身的回合级中止不是会话停止——容纳并重入循环（timer 轮不发 digest 边界 ⇒
            // 中止路径零边界、不补发轮后序钩子；池空 / 无未投递条自然退出——与消化支同判，§6.30.10）。
            if (e?.name === "AbortError" && !abortSignal?.aborted) continue
            throw e
          } finally {
            // 回收恒达窗（子代理面板批 · 2026-10-04 · §2.2）：正常 ∥ Abort-continue ∥ 异常抛三径同达。
            hooks.reclaim?.(afterRun())
          }
          hooks.onCounts?.(backgroundCounts(carrier))
          continue
        }
      }
    } catch (e) {
      failed = true
      throw e
    } finally {
      if (!finished) {
        finished = true
        carrier._suspended = false
        carrier._daSession = false // §6.31.2 会话标记复位（退出即回 fallback 语义）
        latch.wake = null
        // §2.3 退出清场：abort 判定与实时信号合并（两端同式——Stop 落在 runTurn 内时
        // abort 以 AbortError 抛出、循环顶检查不会再执行——不合并会把清场误走 idle 注入）。
        const abortedNow = aborted || Boolean(abortSignal?.aborted)
        aborted = abortedNow
        // §8.3 周期终点支（账务周期的终点）：仅真正正常 idle 退出前把容器里已投递未销账的条结账——
        // 非中止异常退出（如网络错 / 鉴权错）不属于 idle 周期终点，不误触发 idle 升级，保留容器待恢复。
        if (!abortedNow && !failed) {
          const pendingNow = carrier._pendingAsyncResults
          await escalateUndigested(
            carrier,
            "idle",
            Array.isArray(pendingNow) ? pendingNow.filter((e) => e?._daDelivered === true) : [],
          )
        }
        if (abortedNow || !failed) {
          const flushed = await finishSuspension(carrier, { aborted: abortedNow, injectResidual })
          // 残差离容补发（子代理面板批 · 2026-10-04 · §2.2——C2 零发射口）：补发面 = 离容全量
          // （抛错径同覆）；与 freezeAll 双探针幂等（归档/记录恰一次住幂等层）。
          hooks.reclaim?.(flushed.left)
          hooks.freezeAll?.()
          // 注入器首错重抛（fail-loud 保持——清场两探针已行毕）。
          if (flushed.error != null) throw flushed.error
        } else {
          hooks.freezeAll?.()
        }
      }
    }
    return { reason: aborted ? "aborted" : "idle", residualInput: pendingInput.splice(0) }
  })()

  return {
    /** 挂起空闲期入槽（宿主 busy 期拒收——条数策略归宿主）。**保留原值**（增补 C：富条目
     *  ——VSC ∕ CLI 载体对象；消费面 = 宿主 `takeInput`；`String()` 化归宿主需要时自做）。 */
    pushInput(msg) { pendingInput.push(msg) },
    /** 宿主唤醒（用户输入落槽后 / 宿主 settle 回调路径——settle 由池 waiter 另一路唤醒）。 */
    wake() { latch.wake?.() },
    done,
  }
}
