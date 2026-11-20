/**
 * turn-face.mjs — 宿主**单回合执行面**出档（桌面空闲唤醒批：自 `agent-host.mjs` 提取 —— 该档触 300 行顾问线，
 * 在册预案「回合执行面再出档」落形；`docs/desktop/design/PROJECT.md` §4.2 本批行 · KD-34）。
 * 单源面（`send` ∕ 挂起驱动**同源**调用）：① 在飞表占位（单驱动器 ⇒ 禁双 `runAgent`）② 起跑（`suspDriven: true`
 * = 已 settle **留池等消化** —— 撤回合尾直注入兜底，消化由回合尾挂起接管承担）③ 三径结算（落盘 → 读数 →
 * 终局事件：done / stopped / error）④ 释放在飞 + 附件清理；**步边界取批缝**（「回合中插入」批 —— 用户回合传
 * `consumeQueuedInput` ∕ 消化轮不传 —— 取批策略住 `turn-chain.mjs`）。
 * **会话标题接线（#517 · KD-41）**：回合尾结算收**单实现** `settleTurn`（标题生成 → 落盘 → **施加顺延**；成功 ∕ 失败两径同源，
 * 落盘前两查位同源）——**标题先于落盘**（渲染面回合尾刷新读到即新值）；核件 `generate-title.mjs` 只接不改。
 * **点修轮（U-6 ∕ U-7）**：回合起跑落**回合代次**（`turnGate.stamp`）· 回合尾落盘前查位（`turnGate.revoked` ——
 * 会话中止径 ⇒ 零写：已删会话不得被回合尾落盘复活）；两查位同源 = 回合驱动族 `turn-driver.mjs` 中止墓碑单点。
 * **#782（本批）**：边界轮 `cap` 分支同源查位（`!revokedTurn` —— 帧 ∥ 记录同抑制；判据沿 `emitDigestEnd` 同源单点）。
 * 失败**抛回调用面**：`send` 径自吞（终局事件已出）；驱动径消费核件 catch 语义（AbortError = 回合级 ⇒ 核件循环重入）。
 * **输入逻辑收正轮（Ctrl+I 同上下文续跑）**：`run` 调用收进内层续跑循环 —— 中止携 `signal.reason.interrupt + message`
 * （宿主 `interrupt` 的核 abort 面 / VSC `handleCancelSubagent`）⇒ 换代 controller 并 `resume: true` 重入
 * （核已提交部分输出 + `[User interrupt: …]` 已落历史 —— VSC `bindPanelAgent` ∕ CLI `runAgentTurn` 同式）。
 * 提示面档①（用户回合完成）**不在本档**：判据在调用面（`!autoTurn` 且成功径 —— VSC `buildPanelCallbacks` 同源）。
 * 零宿主依赖（注入面清单见工厂注）⇒ 平 node 直测。
 * **对齐第三批（`docs/desktop/design/UI.md` §1 本批注项 9 / KD-37）**：错误径 `ev:error` 携 `techInfo`
 * （宿主 `err.stack` —— 缺 ⇒ 键缺席；错误横幅 `details` 载波）；落点说明 = 结算三径实现体住本档
 * （自 `agent-host.mjs` 提取后为 `ev:error` 唯一出站点）。
 * **R3（#505 · 撞帽续跑 —— KD-T8）**：续跑循环接纳**撞帽三径**（核 `ContinueError`；
 * 抛出点 `runAgent`），归宿只看**批准档**（TURN-CAP-CONTINUE.md §2 · D-TC20；判定单源 = 核 `continueDecision`）：
 * `agent.autoApprove` 真（AUTO 档）⇒ 直接续跑，续跑前出 `ev:digest { status:"cap", mode:"auto", turns }`
 * 帧 + 同值留档记录（推进可见，续期不再询问）；假（手动档）⇒ **「继续？」薄形询问**
 * （`askContinue` 注入面 —— 载体 = 既有待决门，不造第二交互面）⇒ 同意 = 重建 controller + `resume: true`
 * 重入同回合（历史已在 ⇒ 不重推用户消息）∕ 拒绝（∥ 缺注入 ∥ 会话已中止墓碑命中）⇒ `mode:"stop"` 的
 * cap 记录 + `stopped` 结算（同中止三径序：落盘 → 读数 → 终局事件）。轮型不进判据；帧与记录同受墓碑查位。
 * **#543（裁定 A · 用户输入零丢失）**：撞帽询问**待答期携消息**中断（`interrupt` ⇒ `abort({ interrupt, message })`
 * + `denyGates` ⇒ 询问按取消结算）⇒ 拒结算处读本代 `signal.reason`，携消息 ⇒ 经注入缝 `onCapCancelled(key, message)`
 * 交宿主**核结算通知**（#656 · KD-52 ④：入队单点已前移至 `interrupt` 入口 —— 本缝零二次入队；缺省 ⇒ 零动作；
 * 裸停 —— reason 无消息 —— 零变）。
 * **留档批 · #719（修复轮 3 · 写点前移）**：边界轮（`autoTurn ∧ ¬timerTurn` —— 与挂起驱动 `boundary` 同判）
 * 收尾 `end`（记录 ∥ 发帧同点双动作 —— 先例 = cap 记录：撞帽径，先于落盘同序）出在本档**结算序前**（两径 `settleTurn`
 * 之前）：`end` 随槽落盘 ⇒ 收束后即时重载末轮痕可重建；挂起驱动 `driveTurn` 收尾半随移出（净简化）。
 */
import { ContinueError } from "@thincoder/core/agent.mjs"
import { continueDecision } from "@thincoder/core/agent/continue-decision.mjs" // 撞帽归宿判定单源（三端同式）
// 消化账务批 · 2026-10-05 · 台账 #930（§6.31.6）：残余行判据单源（核件 `unsettledCount`）
import { unsettledCount } from "@thincoder/core/agent/digest-account.mjs"
import { ensureSessionTitle } from "@thincoder/core/generate-title.mjs"
import { cleanupTurn } from "./attachments.mjs"
import { appendRecord, applyPendingPrefs, saveAgentSlot } from "./session-io.mjs"

/** 错误详情载波（「对齐第三批」项 9 · KD-37）：`techInfo` = 宿主 `err.stack` —— 缺 ∥ 非串 ∥ 空串 ⇒ **键缺席**
 *  （错误横幅 `details` 面据此在场；载荷形单源 = `docs/desktop/design/IPC.md` §1 `ev:error` 行）。纯函数、零抛。 */
function techInfoOf(err) {
  const stack = err?.stack
  return typeof stack === "string" && stack !== "" ? { techInfo: stack } : {}
}

/** 单回合执行面工厂：`post(channel, payload)` = 出站面 · `run(agent, text, callbacks, opts)` = 回合运行器 ·
 *  `bridge(key)` = 回调桥取值面 · `postUsage(key, agent)` = 回合尾读数（`agent-host.mjs` 单源）·
 *  `flights` = 在飞表（key → AbortController —— 单驱动器不变量）·
 *  `queuedPickup(key)` = 步边界取批缝供面（「回合中插入」批 —— 返回核 `consumeQueuedInput` 回调 ∥ `null`；缺省 ⇒ 不接缝）·
 *  `turnGate` = 回合代次面（`{ stamp(key, agent), revoked(key, agent) }` —— 中止墓碑两查位同源；缺省 ⇒ 零落位 ∥ 恒不判失）·
 *  `askContinue(key, turn, total)` = 撞帽询问缝（R3 · #505 —— `turn` = 本段轮数、`total` = 链内累计（两数入提示）；
 *  返回是否同意续跑；缺省 ∥ 非函数 ⇒ 视为拒绝：收口零静默续）·
 *  `onCapCancelled(key, message)` = 撞帽拒径携文**核结算通知**（#543 裁定 A ∕ #656 · KD-52 ④ —— 询问按取消结算且本代 reason 携消息时单点消费；
 *  入队单点已前移至 `interrupt` 入口 ⇒ 本缝零二次入队；缺省 ⇒ 零动作）·
 *  `injectUserText(text)` = 用户文本注入缝（#632 · @ 文件引用对齐 —— 用户回合起跑前单点；缺省 ∥ 非函数 ⇒ 原样，向后兼容）。
 *  返回 `{ executeTurn }`。 */
export function createTurnFace({ post, run, bridge, postUsage, flights, queuedPickup = null, turnGate = null, askContinue = null, injectUserText = null, onCapCancelled = null }) {
  /** 中止墓碑查位（U-7）：本回合代次 ≠ 当前代次 ⇒ 会话中止径（`dispose` ∕ 切项目）⇒ 落盘零写；
   *  `turnGate` 缺省 ∥ 代理未落代次 ⇒ 恒假（零回归）。 */
  const revokedTurn = (key, agent) => turnGate?.revoked?.(key, agent) === true
  /** 撞帽询问（R3 · #505 —— `askContinue` 注入面转口）：缺注入 ⇒ 视为拒绝（收口不静默续）；
   *  返回是否同意续跑（**严格布尔** —— 作答串比对住注入面 `turn-driver.mjs`）。 */
  const consentOf = async (key, turn, total) => (typeof askContinue === "function" ? (await askContinue(key, turn, total)) === true : false)
  /** 回合尾结算（#517 · KD-41）：标题生成 → 落盘 → **施加顺延**（`applyPendingPrefs`——2026-10-04 解锁批 · R3）；
   *  单实现（成功 ∕ 失败两径同源；两查位同源 = 回合代次面）。标题先于落盘 ⇒ 渲染面回合尾刷新读到即新值；
   *  等界 = 核件自持 10s（非致命，自吞错不在本档承担）。 */
  async function settleTurn(key, agent) {
    if (revokedTurn(key, agent)) return // ① 已故会话（dispose ∕ 切项目）⇒ 零标题 ∕ 零写（省一次网络）
    await ensureSessionTitle(agent) // ② 核件自守卫（title 在场 ⇒ 短路零网）+ 非致命（自吞错 —— 回合链零承担）
    if (revokedTurn(key, agent)) return // ③ 标题等待窗内中止 ⇒ 零写（U-7 零复活不因新增 await 破口）
    saveAgentSlot(agent) // ④ 落盘（原判据位不变）
    // ⑤ 在飞选定施加顺延（2026-10-04 解锁批 · R3）：落盘之后（槽三键已由 `prefsSeedOnly` 保全）⇒ 重载槽
    //（内存=盘，取忙期选定新值）⇒ 下一回合起跑即新复合；无位 ⇒ 零动作（位住 agent 对象——中止径随弃）。
    applyPendingPrefs(agent)
  }
  /** 单回合执行（调用面不 await 亦可 —— 结算自吞；拒绝向调用面抛回，见档头）。
   *  `sessionSignal` 在场（窗内回合）⇒ 会话中止逐链中止本回合（`dispose` / 切项目级联 —— 已中止则即时中止）。 */
  async function executeTurn(key, agent, text, opts = {}) {
    const controller = new AbortController()
    flights.set(key, controller)
    turnGate?.stamp?.(key, agent) // 回合代次落位（U-6 ∕ U-7 两查位同源 —— 缺省 ⇒ 零动作）
    const sessionSignal = opts.sessionSignal ?? null
    /** 会话级中止绑定（**逐代同绑** —— 中断续跑换代后旧绑定随旧 controller 作废；不重绑则续跑段逃逸会话中止）：
     *  已中止 ⇒ 即时中止本代；未中止 ⇒ 挂 once 监听。返 `target`（链式取用）。 */
    const bindSession = (target) => {
      if (sessionSignal === null) return target
      if (sessionSignal.aborted) target.abort()
      else sessionSignal.addEventListener("abort", () => target.abort(), { once: true })
      return target
    }
    bindSession(controller)
    /** **现代** controller（中断续跑换代 ⇒ 此处同换）——结算判据 / 释放在飞两查位同读。 */
    let live = controller
    const attached = opts.attached ?? null
    // 留档批 · #719（**修复轮 3** · 写点前移）：边界轮 `end`（记录 ∥ 发帧同点双动作；先例 = `runWithResume`
    // 撞帽径 cap 记录 —— 先于落盘同序）出在**本档结算序前**（两径 `settleTurn` 之前 ⇒ `end` 随槽落盘）；
    // 判据与挂起驱动 `driveTurn` 同判（`autoTurn ∧ ¬timerTurn` —— timer 轮不冒充消化边界）；`started` = 该发计时锚。
    const boundary = opts.autoTurn === true && opts.timerTurn !== true
    const started = Date.now()
    // 步边界取批缝（「回合中插入」批 · KD-40 ②）：**用户回合传 ∕ 消化轮（`autoTurn`）不传**
    //（沿 VSC 分流 `panel-turn-loop.mjs` —— `autoTurn ? null : …`；系统轮不接步边界 pickup）。
    const pickup = opts.autoTurn === true || typeof queuedPickup !== "function" ? null : queuedPickup(key)
    // #632（缺面族批补 · @ 文件引用对齐）：用户回合 ⇒ 起跑前单点注入（**恰一次**——`body` 住循环外，
    // resume 复用同一 body；核 `resume` 不重推用户消息 `prepareRun`）；系统轮（`autoTurn`）不扫
    //（判据同上「pickup 分流」）；缺缝 ⇒ 原样（向后兼容）。
    const body = opts.autoTurn === true || typeof injectUserText !== "function" ? text : injectUserText(text)
    /** 续跑循环（内层 —— 两族同环：Ctrl+I 同上下文续跑 ∕ 撞帽续跑）：判据源 = **本代 controller 的
     *  `signal.reason`**（核 `annotateAbort` 不保 `err.reason` ⇒ 以信号面为准 —— CLI `runAgentTurn` 同取法）；
     *  `interrupt` 真 ∧ `message` 非空串 ⇒ 换代（新 controller 重绑会话信号 + 落 `flights`）并
     *  `resume: true` 重入（核已提交部分输出 + 注入消息已落历史 —— 输入不重推）。其余中止（普通 stop ∕
     *  会话中止）与一切错误照旧上抛 —— 结算径零变。**返回结算态** `"done"` ∥ `"stopped"`（撞帽收口两径 —— R3）。 */
    const runWithResume = async () => {
      for (let resume = false; ; resume = true) {
        try {
          await run(agent, body, bridge(key), {
            signal: live.signal,
            resume,
            autoTurn: opts.autoTurn === true,
            upstreamTurn: opts.upstreamTurn === true,
            timerTurn: opts.timerTurn === true, // 旗标仅供域文本选择（核 opts 四件 ⇒ 五件 —— §6.30.11 透传）
            suspDriven: true,
            ...(pickup === null ? {} : { consumeQueuedInput: pickup }), // 核循环头缝（核 `runAgent` —— 只接不改）
          })
          return "done"
        } catch (err) {
          const reason = live.signal.reason
          if (err?.name === "AbortError" && reason?.interrupt === true) {
            if (typeof reason.message !== "string" || reason.message === "") throw err // 无 message 的 interrupt = 停回合不续跑
            live = bindSession(new AbortController())
            flights.set(key, live) // 换代（后续 Stop ∕ 会话中止命中新代 —— 单在飞表不变量保位）
            continue
          }
          // 撞帽归宿（R3 · #505 —— 核 `ContinueError(maxTurns)` 抛出点 `runAgent`）：判定单源 = 核 `continueDecision`，
          // 只供一个事实 = 本端批准档（TURN-CAP-CONTINUE.md §2 · D-TC20）——轮型不进判据。
          if (err instanceof ContinueError) {
            const decision = continueDecision(err, { autoApprove: agent.autoApprove === true })
            if (decision === "resume") {
              // AUTO 档：续跑前落 `mode:"auto"` 的 cap 帧 + 记录（同点双动作 —— 对位 VSC `postDigestCap`）。
              // #782：墓碑查位（记录分支自带门 —— 与 `emitDigestEnd` 同源判据）——已撤销 ∥ 已删会话 ⇒ 帧 ∥ 记录同抑制。
              if (!revokedTurn(key, agent)) {
                post("ev:digest", { key, status: "cap", mode: "auto", turns: err.turn })
                appendRecord(agent, { kind: "digest", status: "cap", mode: "auto", turns: err.turn })
              }
              live = bindSession(new AbortController()) // 续跑换代（同 Ctrl+I 换代式：终局同释新代）
              flights.set(key, live)
              continue
            }
            // 两个数（TURN-CAP-CONTINUE.md §6.1）：`err.turn` = 本段轮数、`agent._turnSeq` = 链内累计
            // （直读计数器本身，不加 `?? 0` 兜底）；累计值只在本函数域可取 ⇒ 于此传参。
            const consent = await consentOf(key, err.turn, agent._turnSeq)
            if (consent !== true || revokedTurn(key, agent)) { // 拒绝 ∥ 会话已中止（墓碑命中）⇒ stopped 结算
              // #543（裁定 A · 用户输入零丢失）∥ #656（KD-52 ④）：待答期携消息的 Ctrl+I（`interrupt` ⇒ `abort({ interrupt,
              // message })` + `denyGates` ⇒ 本询问按取消结算）—— 本代 `signal.reason` 携消息 ⇒ 经注入缝作**核结算通知**
              // （入队单点已前移至 `interrupt` 入口 —— 本处零二次入队；缺省 ⇒ 零动作）；裸停（reason 无消息）零变。
              // 消费 = 下一回合边界（忙态径同律）。
              const capReason = live.signal.reason
              const capMessage = capReason?.interrupt === true && typeof capReason.message === "string" ? capReason.message : ""
              if (capMessage !== "" && typeof onCapCancelled === "function") onCapCancelled(key, capMessage)
              // 手动档的部分收口落 `mode:"stop"` 的 cap 帧 + 记录（部分成果留在历史；墓碑查位同上）。
              if (!revokedTurn(key, agent)) {
                post("ev:digest", { key, status: "cap", mode: "stop", turns: err.turn })
                appendRecord(agent, { kind: "digest", status: "cap", mode: "stop", turns: err.turn })
              }
              return "stopped"
            }
            live = bindSession(new AbortController()) // 同意 ⇒ 重建 controller（同 Ctrl+I 换代式：终局同释新代）
            flights.set(key, live)
            continue // 重入同回合（核 `runAgent`：resume 不重推用户消息）
          }
          throw err
        }
      }
    }
    /** 边界轮 `end` 出站（#719 · 修复轮 3 · 写点前移；**恰一次** —— 成功径先发 ⇒ 失败径零重发，防双份）：
     *  `ms` 单算式 ⇒ 记录 ∥ 发帧同值；非边界轮零动作（`boundary` 假 —— timer 轮 ∥ 非 autoTurn 两径；**上行轮属边界**）。
     *  **查**回合墓碑（`revokedTurn`）：记录分支不经 `settleTurn` 门（`end` 先于结算落盘）⇒ 自带门 —— 已撤销 ∥
     *  已删会话 ⇒ 零帧 ∥ 零记录（`endEmitted` 不置 —— U-7 不破）。
     *  **消化账务批（2026-10-05 · 台账 #930 · §6.31.6）**：> 0 才携 `unsettled`（残余行载荷——
     *  帧 ∥ 记录同源同点；判据单源 = 核 `unsettledCount`）。 */
    let endEmitted = false
    const emitDigestEnd = (ok) => {
      if (!boundary || endEmitted) return
      if (revokedTurn(key, agent)) return // 墓碑查位（记录分支自带门 —— 已撤销 ∥ 已删会话零帧零记录）
      endEmitted = true
      const ms = Date.now() - started
      const unsettled = unsettledCount(agent) // 账目读数是账的状态（AGENT-LOOP-ASYNC-POOL.md §8.8——边界帧恒携）
      const extra = unsettled > 0 ? { unsettled } : {}
      post("ev:digest", { key, status: "end", ok, ms, ...extra }) // 边界帧（同点双动作 —— 发帧 ∥ 记录）
      appendRecord(agent, { kind: "digest", status: "end", ok, ms, ...extra }) // 留档记录（#719 —— 人读线半，机器线零触；复列承接）
    }
    try {
      const outcome = await runWithResume()
      emitDigestEnd(true) // #719 修复轮 3：`end` 写点前移（先于结算落盘 —— 末轮痕随槽落盘）
      await settleTurn(key, agent) // 结算：标题 → 落盘（先于终局事件 —— §1.14 ②；中止径零写 —— U-7）
      postUsage(key, agent) // 回合尾读数（同点：落盘后 · 终局事件前）
      post("ev:activity", { key, event: outcome === "stopped" ? "stopped" : "done" }) // 收口两径同序：done ∕ stopped（R3）
    } catch (err) {
      emitDigestEnd(false) // 失败径同出（非 Abort 失败径同样出 `end` —— 同先于结算落盘；恰一次）
      await settleTurn(key, agent) // 三路同序（CLI 先例 = 回合 finally 尾部保存；中止径零写 —— U-7）
      postUsage(key, agent) // 三径同点（中断 / 错误同样出本回合读数）
      if (live.signal.aborted) post("ev:activity", { key, event: "stopped" })
      else post("ev:error", { key, text: String(err?.message ?? err), ...techInfoOf(err) })
      throw err
    } finally {
      if (flights.get(key) === live) flights.delete(key) // 先释放在飞（**现代** —— 中断续跑换代后同释）—— 清理自吞错（`cleanupTurn` 出口零抛 —— 回合驱动零承担）
      cleanupTurn(attached?.paths ?? [])
    }
    return { ok: true }
  }
  return { executeTurn }
}
