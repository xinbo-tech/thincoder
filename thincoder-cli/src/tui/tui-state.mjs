import { makeDimsState } from "./dims.mjs"

/** TUI state 工厂（2026-09-22 structure-debt §2.2 · #159）：state 字面量自 index.mjs startTUI
 *  逐字搬移（仅去包裹）；`dims` 种子以调用侧采样值入参（Cols/Rows 名保持字面量原样），
 *  `tasks` 由 agent 承接（`agent.tasks ?? []` 原地保留）。
 *  @param {{ cols: number, rows: number, agent: object }} deps
 *  @returns {object} TUI state（会话面字段 / dims 单源 / 面板回指位） */
export function createTuiState({ cols, rows, agent }) {
  // 名字桥：字面量内沿用调用侧采样名（逐字搬移所需）
  const startupCols = cols
  const startupRows = rows
  return {
    lines: [], // conversation lines: { text, color }
    streaming: "", // current streaming buffer
    _advisorBlocks: [], // advisor ordered blocks: [{ kind: "think"|"text", text }] — preserves emission order (think ↔ tool interleaving)
    input: [], // input buffer (codepoint array)
    cursor: 0,
    history: [],
    historyIndex: -1,
    _draft: null, // stashed unsent input while navigating history (restored on down past newest)
    scroll: 0, // scroll lines from bottom upward
    _foldScroll: new Map(), // 2026-08-31 块内滚动：foldKey → 窗口 offset（展开块 ▲▼ 翻窗）
    _followTail: true, // 2026-08-31 流式跟随：渲染前 scroll=0；用户上滚暂停、到底/新消息恢复
    processing: false,
    controller: null, // AbortController for current agent run
    permission: null, // { name, args, resolve }
    permissionPreview: [], // content preview lines for permission approval (rendered above input box, without separation)
    question: null, // { text, options, resolve } — agent question tool callback
    picker: null, // active picker (stack top) { title, entries, lines, index, scroll, selectedLine, filter }
    pickerStack: [], // picker 栈：showPicker push，Enter/Esc pop；state.picker 始终指向栈顶
    pendingNotice: null, // 后台更新提示：有 picker 打开时挂起，picker 全部关闭后再弹
    wizard: null, // first-launch config wizard { step, index, scroll, selectedLine, fields, error, lines }——登录面补全批：step="route" 首屏 + 团队三问步（step = server/username/password）+ `team` 字段留存 + `teamFocusBack` 回退行焦点位 + `busy` 提交闸
    teamAsk: null, // 团队问句面（会话内 `/team login`——模态族第三支）: { step, fields, error, busy, scroll, lines }——cmd-team.mjs 持有；overlay 第三支 ∥ 键面序 2b ∥ modalOpen 计入
    secretPrompt: null, // SSH 凭据窗（SSH-SESSION 批 · TOOLS.md §6.22 ⑧——模态族第四支）: { kind, sessionId, host, user, port, keys, fields, index, values, lines, scroll }——secret-prompt.mjs 持有；overlay 第四支 ∥ 键面序 2c；掩码值零留面体态（值只走回调返回路）
    team: { loggedIn: false, member: null, server: null, label: null, verify: null }, // 团队登录态切片（TUI.md §4 状态栏与活动 五键）——写者 = cmd-team.mjs（启动读 ∥ `/team` 成退复读 ∥ 活校验回填）；render-frame 每帧活读零缓存
    tasks: agent.tasks ?? [], // task list from task tool (progress shown in status bar); carried over on session restore, auto-collapsed when all done
    dims: makeDimsState({ cols: startupCols, rows: startupRows }), // terminal dims single source (Windows ConPTY instability, 2026-08-30) — seeded pre-raw-mode, re-sampled by event hooks only (startup retry / resize / idle watchdog)
    tokens: { prompt: 0, completion: 0, cacheHit: 0, cacheMiss: 0, reasoningTokens: 0 }, // cumulative token usage (shown in status bar)
    ctxCache: { len: -1, tokens: 0 }, // context reading cache (core `contextReading`; estimateTokens is O(n)). Invalidation keys = flat message count · ratio · window · _lastPromptTokens · _usageAt · _ctxBasis presence (`ctxCacheOf`, render-loop.mjs); `len: -1` never matches ⇒ the first frame fills ratio / window / pct
    reasoning: "", // thinking stream buffer (dimmed display)
    completion: null, // Tab completion state { candidates, index }

    subTasks: {}, // sub-agent activity blocks (docs/cli/design/TUI-SESSION-VIEW.md §3 生命周期记录): { "coder#1": { key, role, model, started, done, doneAt, blocks: [{kind,text}], currentTool, toolArgs, turn, maxTurns, approval, lastError, dropped, blockEpoch, awaitingDigest（AGENT-LOOP-ASYNC-POOL.md §1 挂起与 digest 挂起中间态）, _freezeAt（冻结锚点）, stopped, children: []（SUBAGENT-TAIL：嵌套子代理**守护载体**——内容行并入本块 blocks——subagent-children.mjs） } } — rendered as collapsible in-conversation blocks; persists across turns (blocks are the child activity's ONLY carrier — child tool calls never enter the parent history); bounded by the N2 500-line per-child ring buffer（SUBAGENT-TAIL 单环：内层行同环计数、单载体最旧先行——TUI.md §2 渲染）
    currentTool: null, // currently executing tool name (shown in status bar)
    processingStarted: 0, // current turn start time (status bar timer)
    lastOutputAt: 0, // 停滞轻显形（TUI.md §4 状态栏与活动 · stall-indicator 批）：最近一次可见输出时刻（静默起算——回合起刻为初始锚；0 = 未起算）
    status: "Ready",
    ledger: { marker: null, warn: false, scannedAt: 0 }, // LEDGER-SURFACE（§2.30.3.4）：L1 标记位——ledger-surface 写 / render-frame 读
    queue: [], // 交接残项单容器 [{ text }]（INPUT-LOCK：submit 不再排队——仅释放窗口兜底/挂起中止残余——回合尾队列循环续发，至多一条）
    interruptPrompt: null, // Ctrl+I inject box（第 31 批——TUI-INPUT-BOX.md §1 状态）: { chars: string[], cursor: number } or null
    attentionAwaiting: false, // 第 33 批（TUI.md §4 状态栏与活动）：回合结束等待输入——链尾置位 / 用户输入清位；不落盘、不进会话
    search: null, // Ctrl+F search mode: { query: "", matches: [{lineIndex, charIndex}], index: 0 } or null
    expandedBlocks: new Set(), // block hashes that are expanded (Enter toggles)
    foldEnabled: true, // global fold toggle — /fold on|off
    exitArmed: false, // Ctrl+C double-confirm: first press arms, second (within window) exits
    // Lazy history window (parity with VS Code): only the latest messages are
    // materialized on restore; PgUp-at-top loads earlier pages via loadOlder.
    _historyLoaded: 0, // messages loaded from the TAIL of _fullHistory
    _historyTotal: 0, // total messages in the restored session
    _hasOlder: false, // more earlier messages remain unloaded
    _linesChars: 0, // TUI-OOM-ROOTCAUSE（TUI-SESSION-VIEW.md §5.2）：state.lines 全部行与载体文本总量（字符账——唯一新增状态位）
    _agent: null, // TUI state → agent 回指挂载点：startTUI 装配时置 agent 引用——
    // ① SYNC-CANCEL ⏹ 门控读 state._agent._syncChildAborts（subagent-panel.mjs，2026-09-09）；
    // ② CLI-ACTIVITY-DEBLOAT F-3（2026-09-10）：agent._tuiState = state 反向挂载——
    // action:"panel" 经 ctx.state（= agent._tuiState）**读时现算**面板块（computePanelBlocks
    // ——subTasks 活值纯推导——单账本）。headless/VS Code 无此装配 = 无面板 → panel 动作
    // 恒降级池视图（CLI-only 完整能力——AC-P4）。
  }
}
