/**
 * tui.mjs — bare ANSI terminal UI
 * Zero dependencies: raw mode keyboard input, ANSI escape rendering, custom wide-char wrapping.
 * Layout: header / conversation (scrollable) / todo panel (when tasks exist) / input box / status bar.
 *
 * Large logic blocks extracted to independent modules:
 *   agent-turn.mjs    — agent loop + callback construction
 *   render-loop.mjs  — frame scheduler + incremental panel rendering
 *   startup.mjs       — startup screen + session restore + background indexing
 *   interaction.mjs   — permission approval + Q&A
 *   pickers.mjs       — generic list picker + model picker
 *   wizard.mjs        — first-launch config wizard
 *   slash-commands.mjs — slash command dispatch
 *   config-helpers.mjs — persistRaw / syncProviderField / maskKey + /config value & display helpers
 *   cmd-config.mjs    — /config command spine；cmd-config-menus.mjs — its four sub-menus
 *   clipboard.mjs     — clipboard image paste
 *   distill-cmd.mjs   — /distill command
 *   mouse.mjs         — SGR mouse parsing + dispatch assembly (createMouseDispatch)
 *   update-notice.mjs — background update notice + startup check
 *   tui-state.mjs     — TUI state literal factory（structure-debt #159）
 *   input-face.mjs    — 输入面：stdin 流 + data 处理器 + 键盘/鼠标后置挂载入口（二段接口）
 *   conversation-writer.mjs — 对话写入面：pushLine / pushLabel / assistant 标签位
 *   turn-face.mjs     — 回合面：submit / interaction / 粘贴 / turnCtx / turn
 */

import { saveSession } from "@thincoder/core/session.mjs"
import { closeAllMcp } from "@thincoder/core/mcp.mjs"
import { createRenderLoop } from "./render-loop.mjs"
import { ansi, C } from "./ansi.mjs"
import { SLASH_COMMANDS, createSlashCommands } from "./slash-commands.mjs"
import { createWizard } from "./wizard.mjs"
import { createExitCleanup } from "./tui-lifecycle.mjs"
import { createPickers } from "./pickers.mjs"
import { runDistill as runDistillImpl } from "./distill-cmd.mjs"
// F-XR1 退出释放（EXIT-CLAIM-RELEASE · SESSION.md §6.18）：核薄函数——/exit 与 Ctrl+C×2
// 同一退出语义双入口；退出恒达（永不抛出）；零触碰 marker 面（F-XR2 路标保留）。
import { releaseClaimsAll } from "@thincoder/core/session-slots-manifest.mjs"
import { showStartup, backgroundIndex, createLoadOlder } from "./startup.mjs"
import { createConfigHelpers } from "./config-helpers.mjs"
import { createUpdateNotice, pendingNoticeReady } from "./update-notice.mjs"
import { startLedgerSurface } from "./ledger-surface.mjs"
import { createTuiState } from "./tui-state.mjs"
import { createInputFace } from "./input-face.mjs"
import { createConversationWriter } from "./conversation-writer.mjs"
import { createTurnFace } from "./turn-face.mjs"
import { createTimerWatch, fireTimerWake, createInboxWatch, createInboxTake, inboxBlockedLine, registerInstance, unregisterInstance } from "./timer-watch.mjs"
import { initTeamState, teamAskCancel, teamAskSubmit } from "./cmd-team.mjs"

export { upgradeFailureText, pendingNoticeReady } from "./update-notice.mjs"

/**
 * SESSION.md §2 槽 JSON 与恢复 — TUI 启动首帧前的 provider 分流（判据单源 = PROVIDER.md §6.22）：
 * · **invalid 类**（`state === "invalid"` ∨ `providerInvalidReason` 非空——核「provider 不完整面」
 *   快照的合成式）→ 先弹模型选择 picker（复用 openModelPicker，展示当前可用 providers）；
 *   用户选定后继续正常启动。选择取消（Esc）→ 仍进入 TUI，推送提示行（措辞指渠道 ∕ 密钥——
 *   绝不因无 provider 拒绝进入）。
 * · **`fallback`**（无有效 defaultModel 但可运行）→ **不弹 picker**（不打断）+ 提示行明示
 *   （「尚未设置默认模型：本次使用 `<渠道>[:<模型>]`——…」；`model` 缺省 ⇒ 仅渠道名）。
 * 返回 true 表示弹过选择流程。
 */
export async function promptProviderIfInvalid(agent, openModelPicker, pushLine) {
  const cfg = agent.config ?? {}
  // invalid 类（合成式——单源 = PROVIDER.md §6.22）：`state === "invalid"` ∨ `providerInvalidReason`
  // 非空（核 provider 不完整面快照）；`!agent.provider`（`{}` 已被上游清成 null）同判。
  // 结构不全（缺 baseURL 等）不在本门——归发送失败面（#840 `provider` 类词）；负向锁 = PROVIDER.md §6.22。
  const invalidClass = cfg.providerState === "invalid"
    || (typeof cfg.providerInvalidReason === "string" && cfg.providerInvalidReason !== "")
    || !agent.provider
  if (invalidClass) {
    await openModelPicker()
    if (!agent.provider) {
      // D-S2 取消提示（#841 措辞收正 = 渠道 ∕ 密钥——配置入口 /config）
      pushLine("未配置有效渠道（渠道 ∥ 密钥缺位）：/config 设置渠道与密钥；/model 只改当前会话的模型", C.warn)
    }
    return true
  }
  if (cfg.providerState === "fallback") {
    const name = agent.provider?.name
    if (name) {
      const model = typeof agent.provider.model === "string" && agent.provider.model ? agent.provider.model : null
      pushLine(`尚未设置默认模型：本次使用 \`${name}${model ? `:${model}` : ""}\`——/config → 默认模型 设置一次（/model 只改当前会话）`, C.warn)
    }
    return false
  }
  return false
}

/**
 * Start the TUI, taking over the terminal until exit.
 * agent: return value of createAgent
 * opts: { projectDir?, team?, author? } — used by /distill when writing to project/team layers
 */
export async function startTUI(agent, opts = {}) {
  if (!process.stdin.isTTY) {
    throw new Error("TUI requires a TTY; use 'thincoder chat' for non-interactive use")
  }

  const distillOpts = opts

  // Capture terminal dimensions BEFORE raw mode & alt buffer switch as the
  // state.dims seed (ConPTY reads are unstable: falsy at startup, stale-small
  // during output activity). Refresh happens ONLY in event hooks — startup
  // convergence retry, the 300ms delayed resample, resize events, the idle
  // watchdog, agent-turn finally — never in the render path (2026-08-30).
  const startupCols = process.stdout.columns || 80
  const startupRows = process.stdout.rows || 24
  const state = createTuiState({ cols: startupCols, rows: startupRows, agent })
  state._agent = agent
  agent._tuiState = state // F-3：面板视图现算通道（替代退役的手工面板镜像）

  // On session restore, if all tasks are completed, auto-collapse the todo panel (match runtime behavior)
  if (state.tasks.length > 0 && state.tasks.every((t) => t.status === "done")) {
    state.tasks = []
  }

  // 输入面（input-face.mjs，原址 :153 早挂载）：stdin 流过滤 / raw mode / 启动序列 / 解码器 +
  // data 处理器整块；render / pushLine / loadOlder 以惰性取值器承接（晚定义名——TDZ 语义保持），
  // 键盘 ③ 与鼠标 ④ 后置挂载入口在命令层之后按原址调用（构造期读值面——见 invariant §2.2）。
  const inputFace = createInputFace({
    state,
    get render() { return render },
    get pushLine() { return pushLine },
    get loadOlder() { return loadOlder },
  })

  const cleanup = createExitCleanup({ agent, saveSession, closeAllMcp })
  process.on("exit", cleanup)

  // 对话写入面（conversation-writer.mjs，原址 :293）：行额度单点 + 消息标签 + assistant 标签位
  // （render 以惰性转发承接——renderLoop 于下方装配）
  const conversation = createConversationWriter({ state, render: () => render() })
  const { pushLine, pushLabel, ensureAssistantLabel } = conversation

  // ---------------------------------------------------------- Render

  const renderLoop = createRenderLoop(state, agent,
    { startupDims: { cols: startupCols, rows: startupRows }, SLASH_COMMANDS,
      pendingNoticeReady, get showUpdateNotice() { return showUpdateNotice } },
    pushLine)
  const { render, scheduleRender } = renderLoop

  // 懒加载更早历史（startup.mjs createLoadOlder——D-S1b）：滚轮/PgUp 到顶自动加载；
  // 声明在此（render 已可用）——data 回调（滚轮分支）与 createKeyHandler ctx（PgUp）共用。
  const loadOlder = createLoadOlder({ agent, state, render })

  // TUI-OOM-ROOTCAUSE（CRASH-REPORTS.md §8.3 订阅接线）：堆预警行入对话流（pushLine 已 render）——
  // 不新增 TUI 定时器（采样定时器住 heap-watch 模块，bin 入口武装）；订阅失败不影响启动。
  try {
    const { onHeapWarn } = await import("../heap-watch.mjs")
    onHeapWarn((line) => pushLine(line, C.warn))
  } catch { /* 尽力面 */ }

  // Resize events are genuine dimension changes on every terminal (2026-08-31
  // simplification: the earlier settle-timer/double-confirm machinery was built
  // on the misdiagnosed ConPTY-stale hypothesis and even stalled drag-shrink).
  // Any sane sample — larger or smaller — is accepted immediately; the cache
  // self-corrects on the next real resize.
  process.stdout.on("resize", () => {
    try { state.dims.refresh(); render() } catch { /* resize error — ignore */ }
  })

  // 回合面（turn-face.mjs，原址 :366）：submit / interaction（权限 + 提问）/ 图片粘贴 / turnCtx / turn
  const { submit, turn, turnCtx, askPermission, askQuestion, pasteClipboardImage } = createTurnFace({
    agent, state, pushLine, pushLabel, render, ensureAssistantLabel, summarize, conversation,
    handleSlash: (t) => handleSlash(t),
  })
  // timer 空闲自唤醒闩（AGENT-LOOP-ASYNC-POOL.md §7 timer 载体②）：装配点 = 回合面之后（`turn` 已就绪）；
  // 触发 ⇒ 到期批送达 + 开 timer 轮（顶层链——`{ autoTurn: true, timerTurn: true }`）；
  // 开关关（`agent.timerWake` false）⇒ 闩惰性（sync 内判——零注册）。
  turnCtx.timerWatch = createTimerWatch({
    agent,
    // 火面异常兜底（先例 = key-handler `submit().catch(...)`）：无人值守的空闲轮报错不得走
    // 进程级 `unhandledRejection`（闩已自撤）——落错误行 + 重同步（在途项仍在 ⇒ 链尾/此处再武装）。
    onFire: () => fireTimerWake(turnCtx, { runTurn: turn }).catch((e) => {
      pushLine(`[error] ${e?.message ?? e}`, C.error)
      turnCtx.timerWatch?.sync()
    }),
  })
  // #448①「关闭后补评估」（KD-6）：用户自发模态（picker ∕ wizard）全部退场 ⇒ 闩重武装——模态期被
  // 抑制的到期件即达（无在途 / 开关关 ⇒ `sync()` 自判零注册——幂等）。两关闭点（picker 栈空 ∕
  // wizard 退场）同注本回调；抑制本体 = `timer-watch.mjs` `fireTimerWake` 模态门（同谓词 `modalOpen`）。
  // 跨实例取件闩同点补一次（幂等 —— 自续闩存活不靠它；它换的是「模态关后 ≤ 1 ms 取件」而非「≤ 1 s」）。
  const reevalTimerWake = () => { turnCtx.timerWatch?.sync(); turnCtx.inboxWatch?.sync() }

  // 跨实例投递面取件闩（MULTI-INSTANCE-COLLAB「取件闩」「消息落法」· D-MI28 · D-MI31 · D-MI34）：**会话起点**武装 + 登记名册；
  // 闩**自续**（先重臂再试取件）⇒ 回合起点不撤、回合链尾与模态关闭两处 `sync()` 只是幂等补位；
  // 退出删名册条目。两个谓词各答一件事（住本档转口 `timer-watch.mjs`：`isBusy` = `state.processing`，`ready` =
  // 无面板在场）；取件后的开轮面 = `createInboxTake` 的两条去路：**有活挂起窗 ⇒ 入窗队列 + 唤醒**，否则开
  // **普通用户回合**（`autoTurn` 缺省 false——手动态照常走审批面；**恒不带 `resume`**——走 resume 时那一串
  // 不落成 user 消息而消息已离盘 = 静默丢）。
  // `onTake` 的 promise 契约（交接：失败单源 = reject）：开轮侧读到 `state.processing` 为真 = 已登记为在飞
  // （resolve）；入窗侧消息已进活窗口输入队列（resolve）；两者皆否 = 开轮没成（reject）⇒ 核记
  // `ev:inbox-watch-take-lost` + 丢失单源、端壳出逐字丢失行。**拿 `isBusy()` 的一次读数判死是禁止形**
  // （短轮 / 审批悬挂会被误报成丢失）。
  // `onPending(n)` = 待取条数常驻面：本端有一轮在飞且 inbox 有未取消息 ⇒ 状态栏出一段条数（`status-line.mjs`），
  // 归零即摘除；与 `onBlocked` 那条一次性受阻行不是一件事（后者仍由核拼串）。
  turnCtx.inboxWatch = createInboxWatch({
    state,
    onTake: createInboxTake({ state, turn, pushLine }),
    onBlocked: (ms, pending) => pushLine(inboxBlockedLine(ms, pending), C.warn), // D-MI33：门开不了要出声
    onPending: (n) => { // 待取条数→状态面；值未变不重绘（零注入：没变化就不打扰）
      if (state.inboxPending === n) return
      state.inboxPending = n
      render()
    },
  })
  registerInstance({ cwd: process.cwd() })
  turnCtx.inboxWatch.sync()
  // 正常退出撤闩 + 删名册条目（D-MI28 · 设计「取件闩」CLI 行）：退出途多路（/exit · Ctrl+C×2 · 关终端），
  // `exit` 钩子一处全覆盖且恒达（闩是一次性 `unref` 定时器——进程走它也走；此处是本点的字面形态）。
  process.on("exit", () => { turnCtx.inboxWatch?.disarm(); unregisterInstance() })

  // ---------------------------------------------------------- Slash Commands

  // Config helpers: implemented in config-helpers.mjs
  const { persistRaw, syncProviderField, syncModelParam, maskKey } = createConfigHelpers(agent)

  // Model picker + generic picker: implemented in pickers.mjs
  const { closePicker, showPicker, popPicker, renderPickerLines, openModelPicker, selectModel, setProviderKey, pickModelForSlot, confirmDelete } = createPickers({
    agent, state, render, ansi, C, pushLine, pushLabel, persistRaw, askQuestion, maskKey,
    onModalClose: reevalTimerWake, // #448①「关闭后补评估」（picker 栈空点）
  })

  // First-launch config wizard: implemented in wizard.mjs, closure deps passed via ctx
  // （登录面补全批：新增三个转口——route 屏两件 + 回退行一件——键面 ctx 同源）
  const { startWizard, renderWizard, wizardChooseProvider, wizardSubmitText, cancelWizard, wizardProviderItems,
          wizardRouteItems, wizardChooseRoute, wizardBackToRoute } = createWizard({
    agent, state, pushLine, pushLabel, render, persistRaw,
    showPicker, // #1049 补步：向导末问「走 proxy」picker（装配处注入——随 openModelPicker 先例）
    openModelPicker: () => openModelPicker(),
    onModalClose: reevalTimerWake, // #448①「关闭后补评估」（wizard 退场点）
  })

  // /distill: impl in distill-cmd.mjs, ctx-passed
  const runDistill = () => runDistillImpl({ agent, state, pushLine, render, askPermission, distillOpts })

  // Slash command dispatch + Tab completion: implemented in slash-commands.mjs, closure deps passed via ctx
  const { handleSlash, completions, handleTab } = createSlashCommands({
    agent, state, distillOpts,
    pushLine, pushLabel, render,
    showPicker, closePicker, askQuestion, askPermission, confirmDelete,
    persistRaw, syncProviderField, syncModelParam, maskKey,
    openModelPicker: () => openModelPicker(),
    selectModel,
    setProviderKey,
    pickModelForSlot,
    runDistill,
    onModalClose: reevalTimerWake, // `/team login` 问句面退场 ⇒ 闩重武装（#448①——模态族第三支）
    exit: () => {
      cleanup()
      // F-XR1 退出释放（EXIT-CLAIM-RELEASE · SESSION.md §6.18）：同 key-handler 退出分支——
      // 先释放（同步完成）后定时器注册（D-SE42——100ms 窗零竞态）。
      releaseClaimsAll(process.cwd())
      setTimeout(() => process.exit(0), 100)
    },
  })
  // handleSlash is referenced by turnCtx (circular dep: submit → turn → handleSlash), backfilled here
  turnCtx.handleSlash = handleSlash
  // retry 三键族的 `m`（换模型——用户 2026-11-30）：选择面在命令层后建（`createPickers`），
  // 同 `handleSlash` 惰性回填法——`agent-turn.mjs` 的错误分支拿它开 `/model` 那套两级面。
  turnCtx.openModelPicker = () => openModelPicker()

  // ---------------------------------------------------------- Keyboard / Mouse

  const teamCtx = { agent, state, pushLine, render, openModelPicker: () => openModelPicker(), onModalClose: reevalTimerWake }

  inputFace.mountKeys({
    agent, state, render, popPicker, renderPickerLines,
    handleSlash, handleTab, submit, pasteClipboardImage,
    wizardChooseProvider, wizardSubmitText, cancelWizard, wizardProviderItems,
    wizardRouteItems, wizardChooseRoute, wizardBackToRoute,
    teamAskSubmit: () => teamAskSubmit(teamCtx), teamAskCancel: () => teamAskCancel(teamCtx),
    renderWizard, pushLine, cleanup, showPicker, loadOlder,
  })

  // 鼠标点击/滚轮 ctx 装配（mouse.mjs createMouseDispatch——D-S1a：cancelSubagent/onMouseClick/mouseCtx）
  inputFace.mountMouse({ agent, state, pushLine, render, popPicker })

  // ---------------------------------------------------------- Startup screen + background indexing

  // SESSION.md §2 槽 JSON 与恢复：startTUI 首帧前——按核统一态分流（单源 = PROVIDER.md §6.22）：
  // invalid 类 → 先弹模型选择 picker（keyStream 已挂 keypress，Esc/Enter 可用）；Esc → 提示行，仍进 TUI；
  // fallback → 不弹 picker + 提示行明示（本次使用 `<渠道>[:<模型>]`）
  await promptProviderIfInvalid(agent, () => openModelPicker(), pushLine)

  showStartup({ agent, state, opts, pushLine, pushLabel, render, startWizard })
  // 团队登录态切片（登录面补全批 · TUI.md §4 状态栏与活动 写者①+③）：启动读（`teamStatus`——随装）+ token
  // 在场 ⇒ `teamVerify()` 异步回填（零阻塞）
  initTeamState({ state, render })
  // LEDGER-SURFACE：台账可见面——首扫（setImmediate）+ 周期；dispose 挂进程退出（同 cleanup 先例）
  const ledgerSurface = startLedgerSurface({ state, agent, render })
  // 端壳契约 = **恒同步返回 `{ dispose }`**（K-LX3 归核后与核形一致——核句柄异步就绪后桥接；
  // 载入失败 ⇒ 空句柄）⇒ 退钩同步 `.dispose()`（零 TypeError）。
  process.on("exit", () => ledgerSurface.dispose())
  backgroundIndex({ agent, state, render, pushLine })

  // Check for updates (non-blocking, after startup screen)——实现 update-notice.mjs
  // （D-S1c）：有 picker 打开时不硬抢——挂到 state.pendingNotice，picker 全部关闭后由
  // doRender 弹出（showUpdateNotice 经 renderLoop ctx getter 懒引用）。
  const { showUpdateNotice, checkUpdates } = createUpdateNotice({ state, showPicker, pushLine, pushLabel, render })
  checkUpdates()
}

function summarize(obj) {
  const s = JSON.stringify(obj)
  if (s === "{}") return "" // no-arg tools (advisor/verify/…) — don't render empty braces
  return s.length > 80 ? s.slice(0, 80) + "…" : s
}
