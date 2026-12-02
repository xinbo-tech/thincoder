/**
 * panel-turn-stages.mjs — 回合阶段函数面（自 `panel-chat.mjs` 拆出——VSC 四档结构拆分批
 * 2026-09-18 · 设计 `docs/vsc/design/VSC-DEBT.md` §12.2.1）。
 *
 * 迁出段（逐字搬迁 · 既有注释一并随迁 · 控制流翻译按 §12.2.1 契约）：
 *   · 段 A `resolveTurnStage`（原 `runPanelChatImpl`）——provider / 模型解析；
 *   · 收尾 `finalizeTurn`（原 finally 体）——落盘 / 标题 / 忙态归位；
 *   · 段 B `enterSuspensionTurn`——挂起会话接管。
 * 留主档（`panel-chat.mjs`）= 入口守卫段（`ensurePanelAgent` / `ensureMemoryHandle` 同址——
 * 结构机检 = 单元测试档 `docs/batches/2026-09-29-residuals-round2.test.mjs`——W8 契约②判据现载体，单元测试树重建时回迁端侧单元测试档）+ 行加载 / 回调装配段 + 循环调用。
 *
 * 搬运契约（§12.2.1 A-1–A-5 / B-1–B-3）：
 *   · 段 A 三处提前 `return`（impl 内 = 退出并触发 finally）⇒ 判别式回传 `{ done: true }`，
 *     调用侧 `if (stage.done) return` **留在 try 内**（落 try 外 ⇒ finally 不执行 ⇒ 语义变更）；
 *     回传面 = `providerName` / `p` / `slotStamp` / `slotData`（`slotRef` 段内消费尽，不入面）。
 *   · 段 B `runTurn` 闭包原直调 `runPanelChat`⇒ 本档改**注入项** `deps.runChat`（B-2/B-3：
 *     本档零 import 主档——`panel-chat` 之名不出现在本档 import 说明符中——不新增环）。
 *
 * 环安全：`panel-chat → panel-turn-stages` 单向（本档零 import 主档）；`_cwd` 取自主档同源的
 * `panel-messages.mjs`（延迟解引用）。
 */
import { loadRaw, resolveProviders } from "@thincoder/core/config-io.mjs"
import { resolveProviderPlan } from "@thincoder/core/model-ref.mjs"
import { getKey, buildProvider } from "./presets.mjs"
import { specForModel } from "../specs.mjs"
import { t } from "../i18n.mjs"
import { _cwd, pushBusyQueued } from "./panel-messages.mjs"
import { takeQueuedBatchItem } from "@thincoder/core/queued.mjs"
import { suspensionSession, poolLive, backgroundStatus, loadSuspensionCore } from "./suspension.mjs"
import { syncTimerWatch, syncInboxWatch } from "./timer-watch.mjs" // §6.30.11 VSC 空闲面：回合尾武装点（单例惰性建 + 活体重读）
// C-B2-6 细则⑥（busy-injection 批 fix 轮 2026-09-22）：送达侧贴图降级判决（已抽入
// `image-handler.mjs`——本档零 import 主档纪律保持，该档为 leaf 向）。
import { downgradeNonVisionImages } from "./image-handler.mjs"
import { traceStop } from "./stop-trace.mjs"
// MODEL-MERGE-SESSION 模型/stamp 决策纯函数（500 行硬限拆分——turn-model.mjs）
import { resolveTurnModelAndStamp } from "./turn-model.mjs"
import { resolveReasoningMode } from "./reasoning-mode.mjs"

/** 迁出自 `panel-chat.mjs`（本批逐字搬迁——`a.mjs` 段 A）：provider / 模型解析阶段。
 *  契约 A-1：三处早退（无 provider / buildProvider 抛错 / `!p`）回传 `{ done: true }`——
 *  调用侧翻译位必须留在 impl 的 try 内（否则收尾 finally 不执行）。
 *  #841（无效渠道态逻辑归一 · VSC 面）：渠道选择改**核统一解析**（回退序 + 三态——单源 =
 *  `docs/core/design/PROVIDER.md` §6.22）；接入面自建链退场——显式 `providerName` 并入候选，
 *  key 门在核内（KD-841-5）；模型/stamp 决策（MODEL-MERGE-SESSION）零改。 */
export async function resolveTurnStage({ panel, turnSlot, providerName, modelOverride, reasoning }) {
  // ── MODEL-MERGE-SESSION：会话槽复合恒读（F-4 恢复读槽——非仅 providerName 缺席路径）。
  // webview userMessage 恒带 dropdown 复合（send.js echo——dropdown = 会话级选择——selectModel
  // 消息已写槽）——echo == 槽复合 ≠ per-message override（裁定④只约束真·与槽不符的单回合试运行）。
  let slotRef = null // { provider, model|null } | null —— 仅当槽渠道当前可运行（有 key）——
  // keyless 槽不参与复合（运行/播种都自愈到实际渠道——不把无 key 复合钉进会话记录）
  // ——#841：本门 = 复合/stamp 面；渠道选择的 key 门在核内统一解析（下一段）。
  let slotData = null
  try {
    slotData = panel._activeData?.(turnSlot)
    if (slotData?.activeProvider && await getKey(slotData.activeProvider)) {
      slotRef = {
        provider: slotData.activeProvider,
        model: typeof slotData.activeModel === "string" && slotData.activeModel ? slotData.activeModel : null,
      }
    }
  } catch {}
  // ── #841：渠道选择 = 核统一解析（回退序 + 三态——单源 = `docs/core/design/PROVIDER.md` §6.22；
  // 接入面自建链退场）。`slot` = 显式 providerName（dropdown echo——并入候选——KD-841-5）∥ 槽复合；
  // 「持 key」门在核内：槽无 key / 不在册 ⇒ 核内跳过落下一档（不把不可运行渠道钉进运行态）。
  let resolvedName = null
  try {
    const { providers } = resolveProviders()
    const slot = providerName ? { provider: providerName, model: null } : { provider: slotData?.activeProvider ?? null, model: slotData?.activeModel ?? null }
    resolvedName = resolveProviderPlan({ providers, defaultModel: loadRaw()?.defaultModel ?? null, slot }).channel
  } catch { /* config unreadable ⇒ 落下方 needsSetup 径 */ }
  // needsSetup tells the webview to re-open the welcome panel (even if the user
  // previously skipped it) — a send with no configured provider should land the
  // user on the configuration form, not just an error banner.
  if (!resolvedName) { panel._panel?.webview.postMessage({ type: "error", text: t("error.provider"), needsSetup: true }); return { done: true } }
  let p
  try {
    p = await buildProvider(resolvedName)
  } catch (e) {
    console.error("[chat-panel] buildProvider failed:", e.message)
    panel._panel?.webview.postMessage({ type: "error", text: t("error.failedProvider", { name: resolvedName }), needsSetup: true })
    return { done: true }
  }
  if (!p) { panel._panel?.webview.postMessage({ type: "error", text: t("error.failedProvider", { name: resolvedName }), needsSetup: true }); return { done: true } }
  // MODEL-MERGE-SESSION：模型/stamp 决策收敛纯函数（resolveTurnModelAndStamp——导出供单元测试
  // 锚——语义见函数头注释：真 override 单回合不落槽——无 override 落实际运行模型）
  const baseModel = p.model ?? null // 解析值（defaultModel 属该渠道 → 用之；否则 null——清除批：渠道单值模型退场）
  const { runModel, stampProvider, sessionStampModel } = resolveTurnModelAndStamp({ providerName: resolvedName, modelOverride, slotRef, baseModel })
  if (runModel && runModel !== p.model) p = { ...p, model: runModel }
  const slotStamp = { activeProvider: stampProvider, activeModel: sessionStampModel }
  // Reasoning selector → per-call modelParams (settings layer). "off" AND "none" (the effort enum's lowest
  // level, labeled "off" in the UI) are a true thinking toggle — previously "none"
  // fell into the effort branch and left thinking:enabled untouched, so the button
  // never actually disabled thinking. (Endpoints that force thinking server-side —
  // e.g. the Zhipu coding plan — will still emit reasoning regardless.)
  // 2026-12-03 批（台账 #133）：解出的值落**本回合的模型语义参数**（`modelParams`），不再并进
  // provider 克隆——核不读条目上的 `thinking` ∥ `reasoningEffort`，旧形会让选择器静默失效
  // （交付评审 id=24 🔴#1）。下发面 = `hydrateRun` 的 `modelParams`。
  const turnModelParams = reasoning ? resolveReasoningMode(reasoning, p.model, specForModel) : null
  // 回传面（契约 A-2）：resolvedName（核解析入选渠道）/ p / slotStamp / slotData。
  return { done: false, providerName: resolvedName, p, slotStamp, slotData, modelParams: turnModelParams }
}

/** 迁出自 `panel-chat.mjs`（本批逐字搬迁——`b.mjs` 收尾段）：回合收尾——标题 + 落盘 +
 *  忙态归位 + `loading:false`。参数化捕获变量（原 finally 体同函数作用域引用）。
 *  D7（2026-09-21 块标题行对齐批——标题链单源 · `docs/core/design/SESSION.md` §6.7）：序翻为
 *  「先标题后 save」（CLI `runAgentTurnBody` 同序）——标题值并入 extra 后随**整档
 *  save 单写**（无第二写）；写后刷会话列表。A2 分支不变：标题仍在忙态归位前（running 窗口）。 */
export async function finalizeTurn(panel, { history, fullHistory, slotStamp, turnSlot, susp, skipSession }) {
  traceStop("finally: turn complete — UI released", panel._stopClickTs)
  panel._stopClickTs = null
  // 释放窗口守卫（2026-09-02 偏差修复 #2——A2 + INPUT-LOCK-ASYNC 修订）：挂起
  // 决策先于任何释放点登记——归位与回合尾会话接管之间的异步段内消息不得开并发新回合
  // （从磁盘重载 lines 孤儿化池 + abort 池 controller——AC-S2）。窗口 = _turnState==="susp"
  // 且 _susp 空——A2 标题移入下方归位前（running——路由守卫入单槽——C-B2-6）——标题
  // 不再构成此窗口；会话建立与 susp 广播同同步续段（下方块）——入队容器已废弃。
  // C2（F-C2a/b——忙态归位 + 单一广播）：会话内回合（digest/会话用户回合）尾 → susp
  // （先于 loading:false 广播——webview Stop 派生在 digest 间不闪烁）；普通回合尾池仍
  // live → susp（释放窗口——同上）；无池无会话 → idle。计数随广播：会话内回合尾带
  // backgroundStatus（F-C2e——轮尾计数刷新到 host 实际；释放窗口期 webview 未入会话
  // 不显示计数段——计数由会话入口 postSuspension 随带）。
  // D7（§6.7 五环单源）：① 标题先于落盘（源 = 内存人读线 fullHistory——谓词单源 = 核
  // `isRealUserMsg`；触发 = **无标题即尝试**——槽 `title` 在场 ⇒ 端壳短路零触网）；生成失败
  // 静默（返 null ⇒ 不写 title、save 照常）。A2 分支不变：标题上移至此（归位前——_turnState
  // 仍 running——窗口 = busy：Stop 显 + 路由守卫入单槽）；错误不外抛——归位恒执行（评审 #2）。
  // 风险披露：标题 LLM（核超时 10s）前置于整档 save ⇒ 首次标题拍内容落盘最多延后 10s——
  // 与 CLI 同形（该风险 CLI 既有，非本批新引入）。
  let title = null
  try {
    title = await panel._generateTitle(turnSlot, fullHistory)
  } catch (e) {
    console.error("[chat-panel] title generation threw:", e?.message ?? e)
  }
  // 落盘（ContinueError→Stop 路径——runTurnLoop break 跳过 catch 落盘——的唯一落盘点）；
  // CLI agent-turn.mjs finally parity「Save session after every turn (survives crashes)」；
  // 标题值随本整档 save 单写落盘（`extra.title` 支——无第二写）；`seed` 印章（2026-10-04 解锁批 · R4）——槽三键在场 ⇒ 零改写 ∥ 缺 ⇒ 播种。
  try {
    if (fullHistory?.length) panel._saveLines(fullHistory, history, title ? { seed: slotStamp, title } : { seed: slotStamp }, turnSlot)
  } catch (saveErr) {
    console.error("[chat-panel] save in finally failed:", saveErr.message)
  }
  // 写后刷会话列表（标题已随 save 落盘——原 setSlotTitle 后刷新点随写形收归此处）；推送面异常
  // 非致命（标题链纪律：标题面故障不得跳过下方忙态归位——旧形该调用在端壳 try 内被吞）。
  if (title) {
    try { panel._pushSessions() } catch (e) { console.error("[chat-panel] pushSessions after title failed:", e.message) }
  }
  // W8 契约②（2026-09-29 · B1 面修单）：核驱动模块动态装载——释放窗口判据前的预载点（首触 = 真
  // 装载，态 = "running" ⇒ 事件安全；此后 = 已装载 ⇒ 微任务续段）。其后 sync 出口（`poolLive` ∕
  // `backgroundStatus`）读缓存引用（对外语义零变）。判据与现状逐字同（下式子项序 ∕ 短路不变）。
  const prewindow = !skipSession && !susp && !panel._susp && panel._panel
  if (prewindow) await loadSuspensionCore()
  if (prewindow && poolLive(history)) {
    panel._publishTurnState("susp")
  } else if (susp || panel._susp) {
    panel._publishTurnState("susp", backgroundStatus(history))
  } else {
    panel._publishTurnState("idle")
  }
  panel._refreshStatus()
  panel._panel?.webview.postMessage({ type: "loading", loading: false })
  // §6.30.11 VSC 空闲面武装点（忙态归位后·CLI agent-turn.mjs 回合链尾对位）：在途 timer ∧ 开关开
  // ⇒ 闩武装（无在途 / 开关关 ⇒ 撤旧零注册）；挂起会话退出后同点接管（suspension.mjs finally）。
  syncTimerWatch(panel)
  // 跨实例取件闩同点补一拍（MULTI-INSTANCE-COLLAB §5.4 · D-MI31：**幂等补位、零存活职责**——闩自续，
  // 存活不靠本点；回合起点不撤闩）
  syncInboxWatch(panel)
}

/** 迁出自 `panel-chat.mjs`（本批逐字搬迁——段 B）：挂起会话接管（释放窗口判定 + 会话入口）。
 *  契约 B-1：入参面含 `distillSlot`（finally 段清单无此项——本段读）；B-2：`runTurn` 闭包原
 *  直调 `runPanelChat` ⇒ 改注入项 `deps.runChat`（本档零 import 主档）。 */
export async function enterSuspensionTurn(panel, { turnSlot, distillSlot, history, fullHistory, skipSession, susp, runChat }) {
  // 释放窗口接管（偏差修复 #2——A2 修订 + INPUT-LOCK-ASYNC 2026-09-09）：标题
  // 已移 finally 归位前（running——routeUserTurn 入单槽）——入队容器已随排队机制废弃——释放
  // 窗口 = 会话建立的同一续段（susp 广播与 suspensionSession 间零 macrotask 让渡——W8 预载为
  // 已装载缓存的微任务续段，事件窗口不变量保持）；本块只做会话入口判定：池 live + controller
  // 未中止 → 进挂起会话（用户输入优先于 digest——D-S5）；否则忙态归位 idle（防 susp 悬空——
  // Stop 派生/路由守卫以 idle 收敛）。
  // F16（busy-injection 2026-09-21 · `WEBVIEW-INPUT.md` §1 C-B2-6 细则②）：普通回合 busy 期
  // 排队输入（`panel._busyQueued`）在本入口装载两分支——① 池 live 进会话：残项预填
  // `susp.pendingInput`（driver 输入优先消费开用户回合）；② 池空 idle 归位：直接以该消息
  // 续发普通回合（消费清队——不静默丢）。
  // fix 轮（2026-09-22）：两消费点推 `busyQueued { pending:false }`（细则①——webview 镜像消费即清）；
  // 装载①/② 送达前同过 F-1 降级判定（细则⑥——仅带来源标记的排队支降级，纯挂起既有路径零改）。
  const busyQueued = panel._busyQueued ?? []
  const releaseWindow = !skipSession && !susp && !panel._susp
  if (releaseWindow && panel._turnState === "susp") {
    // W8 契约②：核驱动预载（`finalizeTurn` 同源预载点——已装载 ⇒ 微任务级）——其后 sync 出口
    // `poolLive` 与 `suspensionSession` 装配面（`_core.startSuspension`）读缓存引用。预载门与
    // `poolLive` 评估门同形（`panel._panel` 缺席 ⇒ 不评估 ⇒ 免预载）。
    if (panel._panel) await loadSuspensionCore()
    const enter = releaseWindow && panel._panel
      && poolLive(history) && !panel._abortController?.signal.aborted
    if (enter) {
      const cwd = _cwd()
      const runTurn = async ({ text: tText, modelOverride: tModel, reasoning: tReasoning, providerName: tProvider, images: tImages, autoTurn: tAuto, upstreamTurn: tUp, timerTurn: tTimer, fromBusyQueue: tFromQueue, visionReader: tVisionReader }) => {
        // C-B2-6 细则⑥（fix 轮 2026-09-22）：入槽项（来源标记 `fromBusyQueue`）送达前同过 F-1
        // 降级判定——纯挂起既有路径（无标记）零改；窗内 `_turnState` = susp（判决函数静挂面
        // 不置 running——无 Stop 面，受读图 60s 超时约束）。
        let text = tText
        let images = tImages
        let visionAbort = null
        if (tFromQueue) {
          const d = await downgradeNonVisionImages(panel, { text: tText, images: tImages, providerName: tProvider, modelOverride: tModel, cwd, visionReader: tVisionReader })
          text = d.text; images = d.images; visionAbort = d.visionAbort
        }
        await runChat(panel, { text, modelOverride: tModel, reasoning: tReasoning, providerName: tProvider, images, autoTurn: tAuto === true, upstreamTurn: tUp === true, timerTurn: tTimer === true, susp: panel._susp, skipSession: true })
        // A12（随迁）：窗内被 Stop ⇒ 置闩（序 = 调 runChat 之后——newTurnController 消费）。
        if (visionAbort?.signal.aborted) panel._abortRequested = true
      }
      // ① 队内容随会话入口移交（splice 消费——driver 消费清队，避免二次装载）
      // C-B2-6 ⑦（queue-band 批 2026-10-20）：推送先于 splice——快照读迁移前队列（行 ③「带面原样」；splice 后推恒空）。
      if (busyQueued.length > 0) pushBusyQueued(panel)
      const seeded = busyQueued.length > 0 ? busyQueued.splice(0) : null
      await suspensionSession(panel, {
        turnSlot, distillSlot,
        // lines 双键形：driver 用 lines.history/lines.fullHistory；会话内回合（runPanelChat
        // susp 路径）按 activeLines 契约读 loadedLines.contextHistory——缺键会让 in-session
        // 回合的 history=undefined（onComplete 落盘崩 + run-start pending 注入不消费 →
        // digest 死循环；T-S18 全路径回归实证，2026-09-02 偏差修复轮补正）。
        lines: { history, fullHistory, contextHistory: history },
        // D3 (2026-09-08): 不再把入场 engState 快照传入挂起会话——会话内回合每轮从槽新读
        //（settle 落盘后 digest 可见）。suspension.mjs 不再存 susp.engState。
        cwd,
        runTurn,
        // F16：预填（缺省形状零变——suspension.mjs 以空数组回落原行为）
        ...(seeded ? { pendingInput: seeded } : {}),
      })
      // 会话自然退出（驱动 finally）已把忙态置 idle——无额外处理。
    } else {
      // 无会话（池已死 / 已中止）——释放窗口关闭：忙态回 idle（防 susp 悬空）。
      panel._publishTurnState("idle")
      await deliverBusyQueued(panel, busyQueued, runChat) // F16 ②：queued 残项续发普通回合
    }
  } else if (releaseWindow && panel._turnState === "idle") {
    // F16 ②（池空归位——`finalizeTurn` 已广播 idle，本入口此时才达）：queued 残项直接续发
    await deliverBusyQueued(panel, busyQueued, runChat)
  }
}

/** F16（C-B2-6 细则②——池空 idle 归位分支）：`panel._busyQueued` 残项以普通回合续发
 *  （消费清队——不静默丢）；面板已死 / 队空 ⇒ 零动作（消息随面板终止，不开不可见回合）。
 *  queue-visible 批 2026-09-24：按合并计划取批（多批 = 多回合）+ 快照携本批 `merged`（webview 清标 / 合泡）。
 *  C-B2-6 细则⑥（fix 轮 2026-09-22）：送达前同过 F-1 降级判定（判决函数内先置 running 再
 *  await——忙锁不变量：降级窗内拒并发回合）；A12 置闩序 = 调 runChat 之后。 */
async function deliverBusyQueued(panel, busyQueued, runChat) {
  if (!panel._panel || busyQueued.length === 0) return
  const { item, merged } = takeQueuedBatchItem(busyQueued)
  if (!item) return // 空队防御支（首动作恒可消费——环守卫在先）——零动作
  pushBusyQueued(panel, merged ?? undefined) // C-B2-6 细则①：消费即清（webview 镜像 + 标记面）
  const d = await downgradeNonVisionImages(panel, { text: item.text, images: item.images, providerName: item.providerName, modelOverride: item.modelOverride, cwd: _cwd(), visionReader: item.visionReader })
  await runChat(panel, { text: d.text, modelOverride: item.modelOverride, reasoning: item.reasoning, providerName: item.providerName, images: d.images })
  if (d.visionAbort?.signal.aborted) panel._abortRequested = true // A12（随迁）：窗内被 Stop ⇒ 置闩
}
