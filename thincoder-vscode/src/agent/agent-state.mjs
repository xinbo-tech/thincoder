/**
 * agent/agent-state.mjs — §11.2 agent 状态纯函数层（setup.mjs 拆分——2026-09-08
 * 500 行硬限触碰执行——VSC TODO L15 / CLI TODO L10 同物登记；原注释随函数逐字迁入）：
 * resetRunState（per-run 复位清单 A——`_pendingTimers` 除外：跨 run 存活 · §6.30.11 端差 #445）/
 * reconcileEngDesignTokens（C engDesignTokens 水合）/ applySlotSessionState（槽字段 ↔ hydrate 映射）——
 * 纯函数、无 IO（test/agent-lifecycle-singleton.test.mjs 单元测试锚点）。
 */
// W12（2026-09-15）：原 `../agent-tools/advisor.mjs` 的 token 工具随 advisor 镜像删旧退役——
// 过期判定改指核 `@thincoder/core/token-ttl.mjs`（`tokenExpired`——单一权威；畸形 token 不判过期
// = 核语义：门禁格式拒、不主动删）。`extractTokenUUID` 核无同名导出 ⇒ 本地一行式（uuid 段）。
import { tokenExpired } from "@thincoder/core/token-ttl.mjs"
import { clearPlanMode } from "@thincoder/core/agent-tools/plan.mjs"
import { setInject } from "@thincoder/core/context-push.mjs"
// §6.17.1 链二端面③：校准样本读回面单源 = 核 `restoreTokenSample`（四条校验与 CLI `applySession`
// 同一函数，不分叉；不合格 ⇒ 回到未校准档、不抛——槽档是盘上用户数据）。
import { restoreTokenSample } from "@thincoder/core/token-window.mjs"
// W16：traces 默认值 = 核 DEFAULTS.traces（单一来源——原 config-io TRACES_DEFAULTS 随删旧退场）。
import { DEFAULTS } from "@thincoder/core/config.mjs"
import { resolveSessionWorkMode, resolveWorkMode } from "@thincoder/core/config-migrate.mjs"

/** designId 键 = token 的 uuid 段（原 `advisor.mjs` extractTokenUUID 语义逐字）。 */
const tokenUUID = (token) => String(token).split(":")[0]

/**
 * per-run 复位清单 A —— 现靠重建清零的字段回合边界显式复位——预算/守卫不跨回合
 * 累计——AC6；顺序纪律：hydrateRun 先复位、agent.mjs 的 inheritedGuard 应用在后）。
 * 纯函数（单元测试锚点）。C 类（槽回填源）与 B 类（hydrate 立即重指）不受影响。
 */
export function resetRunState(agent) {
  agent._touchedFiles = []
  agent._verifiedThisRun = false
  agent._verifyPassed = undefined
  agent._verifyRetries = 0
  agent._honestReminderInjected = false
  agent._lastPromptTokens = null
  agent._usageAt = null
  agent._usageFixedBase = null
  agent._compressFailures = 0
  agent._pendingCompact = null // F-CC2（§6.16.2）：模型主动压缩的排队槽回合级（同 _compressFailures 同点——上回合未被安全点消费的请求不得跨回合生效）
  agent._emptyRetries = 0
  agent._turnsSinceTaskUpdate = 0
  agent._advisorRound = 0
  agent._advisorSession = null
  agent._lastAdvisorOutput = null
  agent._calledAdvisorThisRun = false
  agent._mutatedThisRun = false
  agent._inAutoTurn = false
  agent._sessionSignal = null
  // 载体跨多次 run，位置留下、名字换掉（CONTEXT-COMPACTION §1.1 下标表）：它不是条数，就不能叫「长度」。
  // 运行起点 = 本 run 起点 = 当前线尾（外层轮元素数 ∥ msg 0）——在 beginTurn 把这些消息接在链尾之前取。
  agent._runStartAt = { turn: Array.isArray(agent.history) ? agent.history.length : 0, msg: 0 }
  agent._lastCompressInfo = null
  agent._lastEngState = false // eng 进出重通知语义——每 runAgent 重通知（现重建行为逐字对齐）
  agent._pendingInject = []
  // A 段（当前状态）**不每 run 清**：它的格位由各自的写入方覆盖——`time` 每回合、`peer` 每回合、`mode` 由 AUTO 提醒守着，
  // `compaction-summary` ∥ `tasks` ∥ `plan` ∥ `work-state` 在压缩那一刻写。
  // 会话内恒定的八项不在 A 段：它们住 `agent._sessionHead` 一个字符串，由 run 起点与压缩后各重写一次（会话头块）。
  // 每 run 清空会让压缩摘要从第二个 run 起永远缺位（它的写入方不会重写）。
  // 换会话（`applySlotSessionState` 的 restore 支）才清，并与核 `applySession` 同处置（含头块一并清）。
  return agent
}

/**
 * engDesignTokens 水合（纯函数）：Map 永不复位清空——内存未结算项保留
 * （sync advisor 通过后 abort / settle 槽写失败的内存-only token 不因回合边界丢——双载体
 * 漂移根因消除）；槽权威条目合入（TTL 过滤——expired 从不授权）；过期计数回写（D2 触发③）；
 * 单值镜像 engDesignToken 仅 Map 空时一次性迁移读（AC3 唯一镜像读点）。
 * @returns {{ map: Map, droppedExpired: boolean }}
 */
export function reconcileEngDesignTokens(existing, slotTokens, legacyToken) {
  const map = existing instanceof Map ? existing : new Map()
  let droppedExpired = false
  for (const [id, tok] of [...map]) {
    if (typeof tok === "string" && tokenExpired(tok)) { map.delete(id); droppedExpired = true }
  }
  if (slotTokens && typeof slotTokens === "object" && !Array.isArray(slotTokens)) {
    for (const [id, tok] of Object.entries(slotTokens)) {
      if (typeof tok !== "string" || map.has(id)) continue
      if (tokenExpired(tok)) { droppedExpired = true; continue }
      map.set(id, tok)
    }
  }
  // 迁移读（AC3）：Map 空（TTL 清后）且镜像为有效格式 token → 一次性迁入
  if (map.size === 0 && typeof legacyToken === "string" && !tokenExpired(legacyToken)) {
    map.set(tokenUUID(legacyToken), legacyToken)
  }
  return { map, droppedExpired }
}

/**
 * 槽字段 ↔ hydrate 映射（纯函数——单元测试锚点）。槽 = 权威（每轮 apply）：
 * mode/advisor.guard → agent.config（合法槽 mode 优先；旧 engineering 只读迁移；缺席 → engState → cfg）；
 * traces → agent.config.traces（cfg.traces 或核 DEFAULTS.traces 合并——TRACE-STORE-VSC
 * D-TR6——恒有定义——chat 调用点开关读 agent.config.traces.enabled）；
 * planMode → agent._planMode（B 类每轮重指；engineering 真值优先 ⇒ 恒 false——FR31 ③；
 * 非工程态 opts.planMode 覆盖优先）；
 * engDesignTokens → reconcile（C 类永不清空）。restore=true（factory 新建——首轮/destroy
 * 重建同路径）→ 会话级槽字段回填 tasks/goal/pendingReminders（11.2.1/AC3）+ 估算校准样本
 * `slot.estimateSample` 读回（§6.17.1 链二端面③）。
 * @param cfg config.json 解析产物（agent.config 由此整建——AC7 每轮拾取外部变更）。
 * @param provider 第三参对象新增键：样本的 key 同源校验用它（`agent._provider` 在本调用点之后
 *  才落 ⇒ 取不到 agent 上的 provider）；缺省 ⇒ 校验③恒不符 ⇒ 比 1、不抛（退化到未校准档）。
 * @returns {{ mode: string, engineering: boolean, droppedExpired: boolean }}
 */
export function applySlotSessionState(agent, { slot, engState, planModeOverride }, { cfg, restore = false, provider }) {
  const fallback = engState && (engState.mode !== undefined || engState.enabled !== undefined)
    ? (engState.mode !== undefined ? { mode: engState.mode } : { engineering: engState.enabled })
    : (cfg.mode !== undefined ? { mode: cfg.mode } : { engineering: cfg.engineering })
  const mode = resolveSessionWorkMode(slot, fallback)
  const engineering = mode === "engineering"
  const slotGuard = slot?.advisor?.guard
  const engGuard = engState?.advisorGuard
  const guard = slotGuard != null ? slotGuard === true
    : (engGuard != null ? engGuard === true : cfg.advisor?.guard === true)
  agent.config = {
    advisor: { ...(cfg.advisor ?? {}), guard },
    agent: { ...(cfg.agentFields ?? {}), mode, engineering },
    // P2 批 §2.16：hooks 段随 config 整建（`runHooks` 读 `agent.config.hooks[event]`——缺段 = 钩子恒空转）
    hooks: cfg.hooks ?? null,
    proxy: cfg.proxy, shell: cfg.shell, providersList: cfg.providersList, websearch: cfg.websearch,
    // traces（TRACE-STORE-VSC D-TR6——镜像 CLI loadConfig().traces 合并）：cfg.traces 由
    // hydrate cfgBag 携带（raw.traces 合并核 DEFAULTS.traces——默认 off——2026-09-05 发布
    // 隐私裁定）；直呼/旧 cfgBag（缺 traces）→ DEFAULTS.traces（核单源——W16 后无端侧同名件）——agent.config.traces 恒有
    // 定义——chat 调用点 `agent.config.traces.enabled !== false` 反映真实开关（缺省 off，
    // 记录绝不因 cfg 缺键意外开启）。settings 工具 hot-apply（setKeyPath → config 对象）
    // 对 traces.enabled 同键生效。
    traces: cfg.traces ? { ...cfg.traces } : { ...DEFAULTS.traces },
    fetch: cfg.fetch ? { ...cfg.fetch } : { ...DEFAULTS.fetch },
    // 浏览器域名收束（BROWSER-TOOL.md §3.2）：核读点 = `browser/session.mjs` 的
    // `ctx?.agent?.config?.browser?.allowDomains`——缺段 ⇒ 白名单恒空（用户在 config.json 里配的
    // allowDomains 在 VSC 端完全失效）。直呼/旧 cfgBag（缺 browser）→ DEFAULTS.browser（空 = 不设限）。
    browser: cfg.browser ? { ...cfg.browser } : { ...DEFAULTS.browser },
    // 顶层 defaultModel（PROVIDER.md §6.16 M3）：核读点 = `session-lifecycle.mjs` 的
    // `agent.config?.defaultModel`（会话恢复的模型面）——缺键 ⇒ 该段恒 undefined。
    defaultModel: cfg.defaultModel ?? null,
  }
  // ENG-PLAN-EXCLUSION（FR31 ③ / KD10——恢复点②·VSC）：工程模式 ⇒ `_planMode` 恒 false
  // （生效值收正——优先于槽 `planMode` 与 `planModeOverride`）；纯函数面零 IO——槽值回写
  // 归 hydrateRun 水合面（先例 = droppedExpired）。
  agent._planMode = engineering ? false : (planModeOverride !== undefined ? planModeOverride === true : (slot?.planMode === true))
  // engDesignTokens：内存保留 + 槽权威合入（slot 优先；无槽绑定（子代理/直连）回退 opts.engState 载体）
  const rt = reconcileEngDesignTokens(agent._engDesignTokens, slot?.engDesignTokens ?? engState?.engDesignTokens, slot?.engDesignToken ?? engState?.engDesignToken)
  agent._engDesignTokens = rt.map
  if (restore) {
    agent._tasks = Array.isArray(slot?.tasks) ? [...slot.tasks] : []
    agent._goal = slot?.goal ?? null
    // 待发队（B 段）：新键 `pendingInject`；旧键 `pendingReminders` 认一次（旧槽的纯字符串条目升级为消息）。
    const queued = slot?.pendingInject ?? slot?.pendingReminders
    agent._pendingInject = (Array.isArray(queued) ? queued : [])
      .map((m) => (typeof m === "string" ? { role: "user", content: m } : m))
      .filter((m) => m && typeof m === "object" && !Array.isArray(m))
    // 轮记录读回（SESSION §2）：端侧载荷把 `turns` 带出、本切片从槽读回（旧槽无该键 ⇒ 空账，
    // 机读线继续沿 `contextHistory` 回退——旧槽零回归）。活动轮载体不跨进程恢复
    // （异常轮不做跨轮清理）：`_turnLedger` 永不由槽播种；轮元素由 `agent.history` 的外层结构给出。
    agent._turns = Array.isArray(slot?.turns) ? [...slot.turns] : []
    agent._turnLedger = null
    // A 段（当前状态）不跨会话搬：新会话的首请求不得带着上一个会话的压缩摘要 ∥ 任务表 ∥ 工作状态块。
    // 清场之后只播种**这个槽自己**的压缩摘要（与核 `applySession` 同处置）——否则重开一个压过的会话，
    // 模型看到的是从中间开始的对话，没有那条「前面已被摘要」的框定。
    // 槽键新旧两认（旧键 `note` 装回时也认一次，写只写新键——与核 `normalizeCheckpoint` 同判据）。
    agent._inject = []
    const checkpointSummary = slot?.compactCheckpoint?.compactionSummary ?? slot?.compactCheckpoint?.note
    if (typeof checkpointSummary === "string" && checkpointSummary) setInject(agent, "compaction-summary", checkpointSummary)
    // §6.17.1 链二端面③：估算校准样本读回（与 CLI applySession 同函数、同四条校验）——
    // 恢复会话后首请求即按学到的比值判，不再从 1 起步（链二要杀的死锁就在这一面）。
    restoreTokenSample(agent, slot?.estimateSample, provider)
  }
  // ENG-PLAN-EXCLUSION（FR31 ③ / KD10——恢复点②·VSC）：工程模式 ⇒ 单点 `clearPlanMode` 复用
  // （除生效值外，摘除**槽恢复回填的未注入 plan 提示语**——`PLAN_EXIT_REMINDER` 否则会跨模式落地；
  // 纯函数面零 IO——槽值回写归 hydrateRun 水合面，先例 = droppedExpired）。
  if (engineering) clearPlanMode(agent)
  return { mode, engineering, droppedExpired: rt.droppedExpired }
}

/**
 * §3.3（#45——`docs/vsc/design/WEBVIEW-PROTOCOL.md`）工具驱动的模式 / 参数变更 → **端显示同步**
 * cell（纯函数、零 IO——单元测试锚点）：触发面 = 工具批后（`src/agent.mjs` 载体镜像回填块尾）。
 * 判据两条（**读后复位**——快照重推幂等）：
 *  ① **模式分支** —— `agent.config?.agent?.mode` 与 `agent._modeShown`（**已展示基线**；
 *     `hydrateRun` 按槽应用处置值）不等；触发 ⇒ 基线更新 +
 *     `callbacks.onEngMode(新值)`。
 *  ② **参数分支** —— `agent._settingsTouched`（端侧 settings 工具包装 `execute` 返回处置位；
 *     不做「成功」判定）为 true；触发 ⇒ 位复位 + `callbacks.onSettingsChanged()`。
 * 深度 > 0 子代理：其 `callbacks` 无该两键 ⇒ `?.` 调用恒 no-op（零注入、零推送）。
 * @param {object} agent 顶层 agent（读 `config.agent.mode` / 写两状态位）
 * @param {object} [callbacks] runAgent 回调面（单 sink = 面板 `_pushSettingsLight()`）
 * @returns {{eng:boolean, settings:boolean}} 本批实际触发的两路（测试直驱面）
 */
export function syncToolDrivenDisplayState(agent, callbacks) {
  const modeNow = resolveWorkMode(agent?.config?.agent)
  const eng = modeNow !== agent._modeShown
  if (eng) {
    agent._modeShown = modeNow
    callbacks?.onEngMode?.(modeNow)
  }
  const settings = agent?._settingsTouched === true
  if (settings) {
    agent._settingsTouched = false
    callbacks?.onSettingsChanged?.()
  }
  return { eng, settings }
}
