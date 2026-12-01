/**
 * panel-messages.mjs — ChatPanel webview message router (split out of chat-panel.mjs).
 * Every `case` dispatches to a ChatPanel method or a settings/provider helper.
 */
import * as vscode from "vscode"
import { loadLocaleStrings } from "../i18n.mjs"
import { saveModelPrefs, loadSlot } from "./session-io.mjs"
import { agentSettings, lastPushedPrefs } from "./settings.mjs"
import { carryoverDefaultModel } from "./settings-panel-write.mjs"
import { openSessionContent } from "./panel-session.mjs"
// B2（SESSION-FLOW-B——2026-09-09）：panel-messages ↔ panel-session 环 import（panel-session
// 头部 import 本文件 _cwd）——openSessionContent 只在 webviewReady case 函数体内使用（延迟
// 解引用）——环安全（两模块均无顶层跨环读取）。
// D-3（VSC-DEBT 批 7）：会话族六 case（newSession/switchSession/deleteSession/renameSession/
// setProject/loadOlder）handler 迁出至 panel-messages-session.mjs——分发表仍按同名 case 标签
// 分发（缝保持：本档既有导出与调用点零改）。环 import 同 B2 形态（该档回 import 本档 `_cwd`
// ——仅在该档 handler 体内解引用——两模块均无顶层跨环读取——环安全）。
import { handleNewSession, handleSwitchSession, handleDeleteSession, handleRenameSession, handleSetProject, handleLoadOlder } from "./panel-messages-session.mjs"
// 四档拆分批（2026-09-18 · VSC-DEBT §12.2.2）：回合交互族 10 case / 设置族 28 case 的 handler 迁出
// ——本档分发表按**同名 case 标签**转发行分发（case 标签集合零变化；两新档名带 `panel-messages`
// 前缀以落在 reverse 机检的 `HOST_DISPATCH` 扫描域内）。
import { handleAbort, handleCancelSubagent, handleInterrupt, handleOpenFile, handleOpenDiff, handleQuestionResponse, handleSecretInputResponse, handleSetAutoApprove, handleAtComplete, handlePermissionResponse, handleBatchPermissionResponse } from "./panel-messages-turn.mjs"
import { handleSaveProviderKey, handleDeleteProviderKey, handleSaveMcpServer, handleDeleteMcpServer, handleReconnectMcp, handleEditMcp, handleTestMcp, handleAddProvider, handleRemoveProvider, handleSetProviderProxy, handleSetProviderGrounding, handleSaveProviderModelContext, handleSetKey, handleSaveEmbedKey, handleDeleteEmbedKey, handleSaveWebsearchKey, handleDeleteWebsearchKey, handleTestProvider, handleBuildIndex, handleGetMcpStatus, handleMcpTools, handleSaveAgentSettings, handleGetAgentSettings, handleSetAdvisorGuard, handleSetMode, handleSetPlanMode, handleGetShellCandidates, handleSaveShellSettings, handleSaveProxySettings, handleTestProxy, handleTeamLogin, handleTeamLogout, handleTeamRotate } from "./panel-messages-settings.mjs"
// C-B2-6 细则⑥（busy-injection 批 fix 轮 2026-09-22）：F-1 降级判决函数已迁 `image-handler.mjs`
// ——本档只留触发（`downgradeNonVisionImages` + `visionReader` per-call 缝）。
import { savePastedImages, downgradeNonVisionImages } from "./image-handler.mjs"
// queue-visible 批（2026-09-24 · 台账 #249）：队容量单源 = `queued-merge.mjs`（与 CLI 同名同值）
import { QUEUED_MAX_ITEMS } from "./queued-merge.mjs"
import { logEvent } from "@thincoder/core/log.mjs"
// #726（2026-10-01 · 跨端消化面恢复批）：留档记录写缝（核口——`pushReal` 双胞；机制单源 = SESSION.md §6.26）。
import { pushRecord } from "@thincoder/core/context.mjs"
import { createLiveBeat, LIVE_HEARTBEAT_MS as CORE_LIVE_HEARTBEAT_MS } from "@thincoder/core/agent/live-beat.mjs"
import { backgroundStatus, reassertLiveChildren } from "./suspension.mjs"
// 无工作区守卫（2026-09-21 批 · `PROJECT-SWITCHER.md` §4.1）：② 回合入口守卫（leaf——无环）
import { blockOnNoWorkspace } from "./workspace-guard.mjs"
// 2026-09-11 第 10 批（§5.1.4 第 1/2 条）：任务可见性族投递通道（队列 flush 拍——webviewReady case）
// （W15 事件中继面 + AGENT-LOOP-SUBAGENT.md §6.7.6 C-5/C-6 permissionResponse 释放面随回合交互族迁出——见 panel-messages-turn.mjs）
import { flushSubagentOutbox } from "./panel-callbacks.mjs"
// #875（2026-10-04 issue 修复批·三 · 协议 §3.2 行 23）：视图偏好三键——webviewReady 握手重推
import { pushUiPrefs } from "./ui-prefs.mjs"

/** Current workspace folder (or process cwd) — shared with chat-panel. */
let _cwdOverride = null
export const _cwd = () => _cwdOverride ?? (vscode.workspace.workspaceFolders?.[0]?.uri?.fsPath || process.cwd())

/** 未选定判据（#1101㈠ (a)——2026-10-10 vsc-consistency 批）：「没选过不猜」面单点。
 *  无活 override ⇒ 当前锚 = 无根兜底（`folders[0]`）——UI 面据此显未选定标记（多根才显）。 */
export function hasProjectOverride() {
  return _cwdOverride !== null
}

// ─── 出生自愈心跳（D-W20/D-W21——§5.3）──────────────────────────────
// 拍体 = `reassertLiveChildren` 本体（单一存活投影）；起 = `webviewReady` case；止 = panel dispose。
// 两前置：未就绪不拍（不向队列堆重复出生事件）；空拍零留痕（n 变化即记 + 每 30 拍兜底）。
// parity-b4 W1：间隔 ∕ 起 ∕ 停 ∕ 幂等 ∕ unref 取核 `live-beat.mjs`（`createLiveBeat`）；两门前置留端。
export const LIVE_HEARTBEAT_MS = CORE_LIVE_HEARTBEAT_MS
const _beats = new WeakMap() // panel → createLiveBeat 实例（拍体闭包本面板）
const _hbState = new WeakMap() // panel → { beats, last }

/** 单拍（返回本拍重发条数——测试直驱面）。 */
export function liveHeartbeatBeat(panel) {
  if (panel._wvReady !== true) return 0 // 未就绪：就绪拍已覆盖该窗口——不堆事件
  const n = reassertLiveChildren(panel)
  const s = _hbState.get(panel) ?? { beats: 0, last: -1 }
  _hbState.set(panel, s)
  s.beats += 1
  if ((n > 0 && n !== s.last) || s.beats % 30 === 0) logEvent("ev:subreassert", { n, beats: s.beats })
  s.last = n
  return n
}

/** 起拍（幂等：核 `start` 单拍幂等 ∕ 返句柄）/ 停拍（panel dispose；未起 = 零动作）。 */
export function startLiveHeartbeat(panel) {
  if (!_beats.has(panel)) _beats.set(panel, createLiveBeat({ beat: () => liveHeartbeatBeat(panel) }))
  return _beats.get(panel).start()
}

export function stopLiveHeartbeat(panel) {
  _beats.get(panel)?.stop()
  _beats.delete(panel)
}

/**
 * Switch the "current project" (agent cwd) in a multi-root workspace.
 * fsPath must be one of workspaceFolders — anything else is rejected.
 * Returns { ok } or { ok:false, error }.
 */
export function setProjectFolder(fsPath) {
  const folders = vscode.workspace.workspaceFolders ?? []
  if (!folders.some((f) => f.uri.fsPath === fsPath)) {
    return { ok: false, error: `Not a workspace folder: ${fsPath}` }
  }
  _cwdOverride = fsPath
  return { ok: true }
}

/** Drop the override — _cwd() falls back to workspaceFolders[0] again. */
export function clearProjectOverride() {
  _cwdOverride = null
}

/**
 * C-B2-6 细则①⑦（busy-injection 批 fix 轮 2026-09-22 · busy-extend 2026-09-22 · queue-band 批
 * 2026-10-20）：busy 队列快照推送——webview 二次提交守卫判据源 + 待发送带（输入区上沿派生面：
 * `items` 全量重绘 / `merged` 消费出块）；判据 = host 队列实况——**两载体合计**（无会话
 * `_busyQueued` ∪ 会话在飞 `susp.pendingInput`，权威面）；推送点 = 受理 / **五个消费点**
 * （步边界 pickup · driver 步骤 1 · 装载① 预填 splice · 装载② 归位 shift · 会话退出残余直发循环）/
 * 忙分支判决（count 实况）与 `webviewReady` 握手重推（Reload 冷启重建——幂等快照；字段面 =
 * `WEBVIEW-PROTOCOL.md` §3.2 行 17：`{ pending, count, items, merged? }`——`text` 已退役）。
 * @param {object} panel 面板（两载体）
 * @param {string} [merged] 本批消费文本（仅消费推送携——webview 恰一枚 user 块之源；单条 = 原文，多条 = 合并文本）
 */
export function pushBusyQueued(panel, merged) {
  const items = busyQueueItems(panel)
  panel._panel?.webview.postMessage({
    type: "busyQueued",
    pending: items.length > 0,
    count: items.length,
    items: items.map((q) => String(q?.text ?? "")),
    ...(merged !== undefined ? { merged } : {}),
  })
}

/** 两载体条目合计（容量判据 / 快照单源——无会话 `_busyQueued` ∪ 会话在飞 `susp.pendingInput`）。 */
function busyQueueItems(panel) {
  return [...(panel._busyQueued ?? []), ...(panel._susp?.pendingInput ?? [])]
}

/** 留档记录出站处理体（#726 · 协议 §3.2 行 22 `recordAppend`；VSC 承接细则 = `WEBVIEW.md` §5.7）：
 *  webview 归档派生点上行（`{ record: {kind:"subagent", meta, rows} }`）⇒ 取**当前会话活行载体**人读线
 *  （`panel._liveLines ?? panel._susp?.lines`——`saveLines` 所写 `history` 槽字段之源）经核 `pushRecord`
 *  追加；**不绑记录存储**（记录走槽 JSON 投影——VSC 兼容红线）；fail-soft——载体缺位（无活跃会话）⇒
 *  零动作 + 日志一行（零抛）。 */
export function handleRecordAppend(panel, msg) {
  const record = msg?.record
  if (!record || typeof record !== "object") return
  const lines = panel?._liveLines ?? panel?._susp?.lines
  if (!lines?.fullHistory) { logEvent("ev:recordappend", { ok: false, reason: "no-live-lines" }); return }
  pushRecord({ _fullHistory: lines.fullHistory, history: [] }, record)
}

/**
 * C1（SESSION-FLOW-C F-C1e——retry 并入 userMessage 同入口——修 H-F 守卫双份）：userMessage 与
 * retry 共用同一路由——busy 队列受理（C-B2-6 两载体）与挂起分流（_chat 内 susp 守卫）全走一套
 * 判断——retry 不再绕过路由直呼 _chat（并发新回合竞态——AC-S2 同款）。savePastedImages 同步落盘；
 * F-1 降级分支在 await 前先置 running（C' 忙锁不变量）；A1（F-A1——修 R6 残留）：sendMessage
 * 命令直发（chat-panel.mjs）并入同入口——running ⇒ 队列受理（回显由宿主先决）。
 */
export async function routeUserTurn(panel, { text, modelOverride, reasoning, providerName, images, visionReader = null }) {
  // #221（hygiene-sweep 批 · C-B2-6 细则①「归位受理路径同推队列实况」**前移**至此）：
  // 入口即推一次（含无工作区早退口与下方降级 await **之前**）——`pushBusyQueued` 恒读 host
  // 实况、幂等 ⇒ 前移零语义风险；原后置位（降级 await 之后）在挂起期镜像停在旧态（窗口内提交
  // 被守卫误拒——窄竞态）。补因改挂：镜像 = host 快照如实镜像（端侧零本地增量——提交受理时不改写）——
  // 快照幂等 ⇒ 入口即推零副作用；镜像滞后窗 ⇒ 早推免挂起期守卫误拒；推文须含归位路径（正常队空 ⇒ `count:0`；有残项 ⇒ 实况）。同点推的前移使原 :170 推冗余 ⇒ 删。
  pushBusyQueued(panel)
  // ② 无工作区守卫（**先于** busy 与 `savePastedImages`——图片不落 `<cwd>/.thincoder/tmp/`）：
  // webview 发消息 / retry 共用本入口 ⇒ 无文件夹窗口里一律拒（提示明示——不静默丢）。
  if (blockOnNoWorkspace(panel)) return
  // INPUT-LOCK-ASYNC（C'——2026-09-09——F-1/F-3）→ C-B2-6 busy 排队（busy-injection 2026-09-21 ·
  // busy-extend 2026-09-22 扩面 · queue-visible 批 2026-09-24 容量 8）：busy（`_turnState === "running"`
  // ——回合含 digest/标题窗口——单一判据）一律排队——队列载体两态（容量 8）：① 会话在飞（`panel._susp`）
  // ⇒ 走既有 `_chat` susp 分支入 `susp.pendingInput`（满队守卫 / 唤醒同款——入队项携来源标记，细则⑥）；
  // ② 无会话 ⇒ 入 `_busyQueued`（满队 = 拒收 + 提示，队内既有不被覆盖）——回合尾由
  // `enterSuspensionTurn` 装载两分支送达。susp 等待态（纯后台池跑——主空闲）→ _chat 上游分流
  // （pendingInput 队列——D-S5 唤醒）；idle 直发。
  if (panel._turnState === "running") {
    // C-B2-6 细则①（queue-visible 批 2026-09-24——容量 8）：满队（第 9 条——两载体合计）⇒ 拒收 +
    // 提示（外部入口兜底；webview 侧守卫 = `send.js` 不出泡 / 不清框 / toast）；队内既有消息不被覆盖。
    if (busyQueueItems(panel).length >= QUEUED_MAX_ITEMS) {
      pushBusyQueued(panel)
      vscode.window.showWarningMessage("ThinCoder: a task is running — wait for it to finish before sending.")
      return
    }
    if (panel._susp) { // 会话在飞：同队列受理（拒面收敛四 = 空/满队/组合期与中断模态/无工作区）
      const inSess = Array.isArray(images) && images.length > 0 ? savePastedImages(images, _cwd()).paths : undefined
      await panel._chat(text, modelOverride, reasoning, providerName, inSess, true, visionReader)
      pushBusyQueued(panel) // 判决后推实际占用（受理 / 满队拒收同式——两载体实况）
      return
    }
    const busySaved = Array.isArray(images) && images.length > 0 ? savePastedImages(images, _cwd()).paths : undefined
    // 入队项携来源标记（`fromBusyQueue`——装载① `runTurn` 闭包据此只对排队支降级，纯挂起既有
    // 路径零改）与 `visionReader` per-call 缝（C-B2-6 细则⑥：送达侧判决与 idle 面同判定同注入形态）。
    ;(panel._busyQueued ??= []).push({ text, modelOverride, reasoning, providerName, images: busySaved, fromBusyQueue: true, visionReader })
    pushBusyQueued(panel) // 入队 ⇒ count:true（受理即反馈——webview 守卫判据源 + 待发送标记）
    return
  }
  // Plan B (GitHub thincoder#3): the webview sends pasted images as base64
  // dataURLs; the EXTENSION saves them to <cwd>/.thincoder/tmp/paste-*.<ext>
  // and passes absolute PATHS downstream. The field stays `images` (wire
  // compat), but from here on it carries paths — setupAgentRun appends the
  // "[Attached images: ...]" pointer and the model views them via read_image.
  // F-1（IMAGE-DOWNGRADE-VISION——2026-09-09——评审 #1 定稿 appendImagePointer 零动）：本入口 =
  // depth-0 主回合面——非视觉主模型贴图（webview echo）→ 视觉渠道一次性子代理读图（成功：描述
  // 注入 text（[图片 <路径> 描述: <描述>]）+ images 清空；无渠道/spawn 失败/超时/空返/异常 → 原样
  // 下发（主回合 setup 现报错文案——可读不静默丢）。susp 等待态不降级（排队回合走现路径——
  // depth>0 子代理无此入口——边界明示）。
  // C-B2-6 细则⑥（2026-09-22 fix 轮）：判决 / 读图 / 忙锁（await 窗前先置 running）已抽入
  // `image-handler.mjs` 的 `downgradeNonVisionImages`（三调用点共用同一判定——本调用点保留
  // `_turnState !== "susp"` 门）。
  let saved = Array.isArray(images) && images.length > 0
    ? savePastedImages(images, _cwd()).paths
    : undefined
  let visionAbort = null
  if (saved?.length && modelOverride && panel._turnState !== "susp") {
    const d = await downgradeNonVisionImages(panel, { text, images: saved, providerName, modelOverride, cwd: _cwd(), visionReader })
    text = d.text
    saved = d.images
    visionAbort = d.visionAbort
  }
  // C-B2-6 细则①（fix 轮收敛补全——判据源不变式「host 推送权威收敛」不留死角）：入口复位推已
  // **前移**至本函数入口（见上——含降级 await 前；跨工作区早退口）。
  panel._chat(text, modelOverride, reasoning, providerName, saved)
  // C-B2-6 ⑦（queue-band 批 2026-10-20）：挂起窗受理补推——`_chat` 的会话在飞分支已把本条放入
  // `susp.pendingInput`（driver 步骤 1 消费）；此处立推快照 ⇒ 待发送带即时可见。idle 直发面照推
  // （队空 ⇒ `count:0`——幂等零副作用）。
  pushBusyQueued(panel)
  // C-MA12-4（停止语义 = 启动即中止）：窗内被 Stop → 用户消息照常入 history（at-most-half-
  // a-turn）但回合建立即 abort——置位序必须在 _chat 调用**之后**（其入口清陈旧闩，置前
  // 会被清掉）；newTurnController 消费。
  if (visionAbort?.signal.aborted) panel._abortRequested = true
}

/**
 * Handle one webview message. `panel` is the ChatPanel instance — its methods
 * (session mgmt, chat, settings push) stay in the class; this router only switches.
 */
export async function handlePanelMessage(panel, msg) {
  switch (msg.type) {
    case "userMessage":
      routeUserTurn(panel, { text: msg.text || "", modelOverride: msg.model, reasoning: msg.reasoning, providerName: msg.provider, images: msg.images })
      break
    case "queuedUserMessage":
      // C-B2-6（busy-injection 2026-09-21 · queue-band 2026-10-20）：普通回合 busy 面排队上行——同入口
      // 同判据同槽（webview 忙态零本地气泡——可见面 = 待发送带；此处只做 host 侧装载，消费点出块）。
      routeUserTurn(panel, { text: msg.text || "", modelOverride: msg.model, reasoning: msg.reasoning, providerName: msg.provider, images: msg.images })
      break
    case "selectModel": {
      // MODEL-SELECTION：模型选择 = 会话级——workspaceState prefs 保留 UI 态 + 写当前
      // 会话槽（saveLines 通道带 activeModel——槽播种——CLI resume/下回合恢复读槽——F-4）。
      // 选定实变（槽面复合变化）⇒ 同拍写回 config.defaultModel（判据句 6——写面单点 =
      // `settings-panel-write.mjs` `carryoverDefaultModel`；等值 ∥ 回声零写；失败不反扑）。
      // 旧 selectProviderModel 路径不复活。会话槽模型双端自由（applySession 槽值权威）；
      // 候选行 = 运行期 `/models` 拉取（settings.mjs fullStatus——无静态候选；显式 p:m 一律放行——R4）。
      const prefs = panel._loadModelPrefs()
      prefs.model = msg.model
      prefs.provider = msg.provider || ""
      saveModelPrefs(panel._context.workspaceState, prefs)
      if (msg.provider && msg.model) {
        try {
          const slot = panel._ensureSlot()
          // F-MI7 空槽短路（§6.15 零探测冷路径）：未解析窗口 ⇒ 跳过槽写——prefs 已写 ✓，
          // 会话槽的 activeProvider/activeModel 播种随下次 ensureSlot 收敛后经 saveLines 落盘
          // （无槽面 ⇒ 选定写回同判零——边界表「槽写未发生」行）。
          if (slot == null) break
          const cwd = _cwd()
          const slotBefore = loadSlot(cwd, slot) // 写前读：槽复合基线（判据句 6 实变单元；档缺 ⇒ null）
          const data = slotBefore ?? { history: [], contextHistory: [] }
          // 全量保存通道（saveLines——existing 往返字段保全）——只翻 activeProvider/activeModel
          panel._saveLines(data.history ?? [], data.contextHistory ?? [], { activeProvider: msg.provider, activeModel: msg.model }, slot)
          // 选定写回（定序 = 槽先配置后；宿主簿记入播种回声门；失败不反扑槽写、记错零静默）
          const carried = carryoverDefaultModel({ provider: msg.provider, model: msg.model, slotBefore, lastPushedPrefs: lastPushedPrefs() })
          if (carried.ok !== true) console.error(`[chat-panel] default model carryover failed: ${carried.reason}`)
          else if (carried.written === true) panel._pushStatus() // 第四刷新点：providerStatus 重推（fallback 横幅即时退场——#841 同判）
          panel._pushSessions() // 会话列表摘要（p:m）随选随新
        } catch (e) {
          console.error("[chat-panel] selectModel slot write failed:", e.message)
        }
      }
      break
    }
    case "selectReasoning": {
      const prefs = panel._loadModelPrefs()
      prefs.reasoning = msg.reasoning
      saveModelPrefs(panel._context.workspaceState, prefs)
      break
    }
    // 会话族（D-3 迁出——handler 住 panel-messages-session.mjs；case 标签与分发零改——缝保持）
    case "newSession": await handleNewSession(panel); break
    case "switchSession": await handleSwitchSession(panel, msg); await panel._pushSettingsLight(); break
    case "deleteSession": await handleDeleteSession(panel, msg); await panel._pushSettingsLight(); break
    case "renameSession": await handleRenameSession(panel, msg); break
    case "setProject": await handleSetProject(panel, msg); break
    case "retry": {
      // C1（F-C1e——H-F）+ INPUT-LOCK（C'）：retry 与 userMessage 同入口（routeUserTurn）——
      // 回合中（running）retry 不直开并发回合（C-B2-6 单槽受理——会话在飞入会话槽）；idle/susp 直发。
      const history = panel._activeHistory()
      const lastUser = [...history].reverse().find((m) => (m.type ?? m.role) === "user")
      if (lastUser) routeUserTurn(panel, { text: lastUser.content, modelOverride: undefined, reasoning: undefined, providerName: lastUser.provider })
      break
    }
    // 回合交互族（本批迁出——handler 住 panel-messages-turn.mjs；case 标签与分发零改——缝保持）
    case "abort": handleAbort(panel); break
    case "cancelSubagent": await handleCancelSubagent(panel, msg); break
    case "interrupt": handleInterrupt(panel, msg); break
    case "openFile": await handleOpenFile(panel, msg); break
    case "openDiff": await handleOpenDiff(panel, msg); break
    case "loadOlder": await handleLoadOlder(panel, msg); break
    case "questionResponse": handleQuestionResponse(panel, msg); break
    // 凭据 / 秘密输入卡应答径（ssh-session 批 · VSC 腿——`questionResponse` 同构；handler 住 panel-messages-turn.mjs）
    case "secretInputResponse": handleSecretInputResponse(panel, msg); break
    case "setAutoApprove": await handleSetAutoApprove(panel, msg); break
    case "atComplete": await handleAtComplete(panel, msg); break
    case "permissionResponse": await handlePermissionResponse(panel, msg); break
    case "batchPermissionResponse": handleBatchPermissionResponse(panel, msg); break
    // 留档记录出站（#726 · 协议 §3.2 行 22——webview → host；处理体落活行载体人读线）
    case "recordAppend": handleRecordAppend(panel, msg); break
    // 设置族（本批迁出——handler 住 panel-messages-settings.mjs；case 标签与分发零改——缝保持）
    case "saveProviderKey": await handleSaveProviderKey(panel, msg); break
    case "deleteProviderKey": await handleDeleteProviderKey(panel, msg); break
    case "saveMcpServer": await handleSaveMcpServer(panel, msg); break
    case "deleteMcpServer": await handleDeleteMcpServer(panel, msg); break
    case "reconnectMcp": await handleReconnectMcp(panel, msg); break
    case "editMcp": handleEditMcp(panel, msg); break
    case "testMcp": await handleTestMcp(panel, msg); break
    case "addProvider": await handleAddProvider(panel, msg); break
    case "removeProvider": await handleRemoveProvider(panel, msg); break
    case "setProviderProxy": handleSetProviderProxy(panel, msg); break
    case "setProviderGrounding": handleSetProviderGrounding(panel, msg); break
    case "saveProviderModelContext": handleSaveProviderModelContext(panel, msg); break
    case "setKey": await handleSetKey(panel); break
    case "saveEmbedKey": await handleSaveEmbedKey(panel, msg); break
    case "deleteEmbedKey": await handleDeleteEmbedKey(panel); break
    case "saveWebsearchKey": handleSaveWebsearchKey(panel, msg); break
    case "deleteWebsearchKey": handleDeleteWebsearchKey(panel); break
    case "testProvider": await handleTestProvider(panel, msg); break
    case "buildIndex": await handleBuildIndex(panel); break
    case "getMcpStatus": handleGetMcpStatus(panel); break
    case "mcpTools": await handleMcpTools(panel, msg); break
    case "saveAgentSettings": handleSaveAgentSettings(panel, msg); break
    case "getAgentSettings": await handleGetAgentSettings(panel); break
    case "webviewReady": {
      // The webview finished loading — now it's safe to push initial state.
      // resolveWebviewView pushed i18n right after setting webview.html, which
      // races the async load and is DROPPED on Reload Window (labels showed raw
      // keys like "msg.user"). Re-push here, plus the settings the toolbar needs.
      // providerStatus rides along (2026-09-05 真机走查：它同样经 async status()
      // 推送——Reload Window 竞态会丢——欢迎条两态文案/配置横幅随之失配——
      // webviewReady 是唯一可靠握手点——i18n 同机制）。
      // C2（F-C2b）：忙态随握手重推（Reload Window 后 webview 冷启为 idle——正在执行的
      // 回合/挂起会话的派生态（Stop/thinking）需以此恢复——单一广播的幂等直发）。
      // 2026-09-11 第 10 批（§5.1.4 第 1 条）：_wvReady 开闩——任务可见性族消息自此直投
      // （此前投递入队——暗窗口零丢失）。
      panel._wvReady = true
      panel._panel?.webview.postMessage({ type: "turnState", state: panel._turnState ?? "idle", ...(panel._susp ? { counts: backgroundStatus(panel._susp.lines.history) } : {}) })
      panel._panel?.webview.postMessage({ type: "i18n", strings: loadLocaleStrings(vscode.env.language) })
      panel._panel?.webview.postMessage({ type: "agentSettings", settings: agentSettings(panel._agentSettingsSession?.() ?? null) })
      pushUiPrefs(panel, vscode) // #875：视图偏好三键（Reload 冷启重同步——幂等；变更重推 = chat-panel 订阅）
      panel._pushStatus()
      // C-B2-6 ⑦（queue-band 批 2026-10-20）：Reload 冷启的带面重推不在此处——`openSessionContent`
      // 内含 `clearMessages`（webview 带面复位），先推必被抹掉（重推点在该段之后）。
      // #219（hygiene-sweep 批）：冷启镜像补推——挂起会话在场 ⇒ `suspension{active:true}` 重推
      // （webview `handleSuspensionMessage` = `_suspended` 唯一驱动源；Reload 冷启动镜像恒 false ⇒
      // 提交守卫 / 状态行误判为普通 idle）。webview 零改（复用既有消息族）；`_susp` 缺席 ⇒ 零推。
      if (panel._susp) panel._panel?.webview.postMessage({ type: "suspension", active: true, ...backgroundStatus(panel._susp.lines.history) })
      // B2（SESSION-FLOW-B F-B2a/F-B2b——2026-09-09）：握手后接快段 openSessionContent——
      // 会话打开**单向 boot**：内容（pushProject → loadSession 内部序 autoApprove → planMode
      // → clearMessages → historyPage → sessions）只在 webviewReady 后落定——resolve 期
      // webview 未加载，此刻发内容即丢（Reload 后对话区空缺陷的静态根因）。sessions 同
      // tick 恰一次（N2——loadSession 尾单发——F-B2c——异步第三发在 status() 慢段 fullStatus
      // cb——不同 tick 保留）。槽绑定随之顺延至此——webviewReady 前无 slot 读者（安全）。
      // F-MI7：快段 = async（认领束 awaited——本 case 已 async ✓）
      await openSessionContent(panel)
      // 槽在快段才绑定；绑定后重推同一快照链，旧槽 mode 才能覆盖握手前的配置默认。
      await panel._pushSettingsLight()
      // C-B2-6 ⑦（queue-band 批 2026-10-20）：Reload 冷启按 `items` 重建带面——推点必须在上面这拍
      // **之后**：`openSessionContent` 内的 `clearMessages` 会复位带面（`chat-messages.js` 清屏分支）。
      pushBusyQueued(panel)
      // 2026-09-11 第 10 批（§5.1.4 第 2 条——两拍，排在 openSessionContent 之后）：
      // ① flush 暗窗口队列（保持入队序）→ ② 再断言存活（存活投影——只发 running/queued）。
      // 后置理由：openSessionContent 内部含 clearMessages（抹块 + resetActivity 清簿记）——
      // 先投的出生事件必被清屏抹掉；两拍后块恒落流尾。序固定：flush 终态先落，再补活着——
      // 投影本不含已终态者，故不重复。
      flushSubagentOutbox(panel)
      reassertLiveChildren(panel)
      startLiveHeartbeat(panel) // 出生自愈心跳起拍（D-W20——止于 panel dispose）
      break
    }
    case "panelDiag": {
      // §3.2 行 8（webview → host 诊断上行）：痕迹批 → 主侧日志一行（`ev:subtrace`——NFR-A2：与
      // `ev:subdeliver` 合读「host 投了没 × webview 收了做什么」）。
      const entries = Array.isArray(msg.entries) ? msg.entries : []
      logEvent("ev:subtrace", {
        kind: msg.kind ?? null,
        n: entries.length,
        kinds: [...new Set(entries.map((e) => e?.kind).filter(Boolean))].join(","),
        ch: entries.map((e) => e?.channel).filter(Boolean).slice(-3).join(","),
      })
      break
    }
    case "setAdvisorGuard": handleSetAdvisorGuard(panel, msg); break
    case "setMode": await handleSetMode(panel, msg); break
    case "setPlanMode": await handleSetPlanMode(panel, msg); break
    case "getShellCandidates": await handleGetShellCandidates(panel); break
    case "saveShellSettings": handleSaveShellSettings(panel, msg); break
    case "saveProxySettings": handleSaveProxySettings(panel, msg); break
    case "testProxy": await handleTestProxy(panel, msg); break
    // B1（团队族——登录 ∥ 退出；handler 住 panel-messages-settings.mjs——case 标签与分发沿既有缝；
    // 读面 = `teamStatus` 推送（无上行请求——推送点 = 快照族 + 登录/退出成拍））
    case "teamLogin": await handleTeamLogin(panel, msg); break
    case "teamLogout": await handleTeamLogout(panel); break
    case "teamRotate": await handleTeamRotate(panel); break
  }
}
