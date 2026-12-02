import { ansi, C } from "./ansi.mjs"
import { embeddingPatch, poolCur, compactThresholdSuffix, compactThresholdHint } from "./config-helpers.mjs"
// 四子菜单（代理 ∥ 会诊池 ∥ 并发池 ∥ 默认模型）已迁 `cmd-config-menus.mjs`（§6.16.9 —— C2）
import { createProxyMenu, createConsultMenu, createPoolMenu, createDefaultModelMenu } from "./cmd-config-menus.mjs"
import { bindProviderContextPolicy, resolveWorkMode, setConfigWorkMode, resolveCompactThreshold } from "@thincoder/core/config.mjs"
// 两个计数值配置键的取值域谓词（单源 = 核 `window-policy.mjs` ∥ `CONTEXT-COMPACTION.md` §1 三端通道表）：
// 本端只采集与展示，取值域不在这里重写一份。
import { nonNegativeIntValue, positiveIntValue } from "@thincoder/core/window-policy.mjs"

/** /config command: view and set agent/embedding/proxy config. */
export async function handleConfigCommand(ctx, args = []) {
  const { agent, pushLine, pushLabel, showPicker, askQuestion, persistRaw, maskKey, pickModelForSlot } = ctx
  const { configPath, DEFAULTS, loadConfig } = await import("@thincoder/core/config.mjs")
  let defaultMode = loadConfig().agent.mode
  let ac = agent.config?.agent ?? {}
  let ec = agent.config?.embedding ?? {}
  let tc = agent.config?.traces ?? {}
  let dc = agent.config?.diagnostics ?? {}

  // agent.config.proxy 已被 loadConfig 归一化为 { uri, web } | undefined
  function proxySummary() {
    const pc = agent.config?.proxy
    if (!pc) return "not configured"
    return `${pc.uri} web:${pc.web ? "on" : "off"}`
  }

  async function setEmbedKey() {
    const embKey = await askQuestion("Enter embedding API key (default: SiliconFlow bge-m3):")
    if (!embKey) return false
    // D-F5b 语义先盘后存（embeddingPatch 在磁盘 fresh raw 上合并——冲突放弃不留 ghost）
    await persistRaw((raw) => { raw.embedding = embeddingPatch(raw, embKey, DEFAULTS.embedding) })
    agent.config.embedding ??= {}
    agent.config.embedding.apiKey = embKey
    if (agent.memory) {
      const { createEmbedder } = await import("@thincoder/core/embedding.mjs")
      agent.memory.embedder = createEmbedder(agent.config.embedding)
    }
    pushLabel("❯ Config", ansi.bold + C.tool)
    pushLine("Embedding key saved, vector search enabled", C.tool)
    return true
  }

  /** 保存后的公共重载：loadConfig → injectProxy → 恢复运行时 provider 选择。
   *  MODEL-MERGE-SESSION 三支改写（cfg 无 active*）：运行时由「会话槽复合仍在 providers 中 →
   *  保持槽值」或「config defaultModel（新会话起点）」决定（渠道条目不携模型——2026-10-09 清除批）。 */
  async function reloadConfig() {
    const sessionMode = resolveWorkMode(agent.config?.agent)
    const { injectProxy } = await import("@thincoder/core/proxy.mjs")
    const cfg = loadConfig()
    defaultMode = cfg.agent.mode
    injectProxy(cfg.providersList, cfg)
    const sessionName = agent.activeProvider
    const sessionModel = agent.activeModel
    agent.providers = cfg.providersList
    agent.config = cfg
    agent.config.agent ??= {}
    // agent.mode in config.json seeds new sessions; reloading settings must not switch this slot.
    setConfigWorkMode(agent.config, sessionMode)
    const keep = sessionName ? cfg.providersList.find((p) => p.name === sessionName) : null
    if (keep) {
      // 会话 provider 仍存在 → 会话复合优先（槽值——不看 cfg 默认；模型空时落默认复合；
      // 渠道侧无模型可回落——单值退场 2026-10-09 清除批：缺 ⇒ 明示未设置）
      const dm = cfg.provider.name ? cfg.provider : null
      const model = sessionModel ?? (dm && dm.name === sessionName ? dm.model : "")
      agent.activeProvider = keep.name
      agent.activeModel = model || null
      agent.provider = { ...keep }
      agent.provider.model = model
    } else {
      // 会话 provider 没了（D-S3 静默保留处置）/尚未选 → 采纳 config defaultModel 运行时
      agent.activeProvider = cfg.provider.name ?? ""
      agent.activeModel = cfg.provider.model ?? null
      agent.provider = cfg.provider.name ? { ...cfg.provider } : {}
    }
    // 运行时重建后同步注入结果（cfg.provider 系 loadConfig 内建——injectProxy 后建）
    // 派生视图（CONTEXT-COMPACTION.md §2.1 档位上限）：reload 之后 provider 是新的拷贝，档位与档位上限表随它重绑。
    bindProviderContextPolicy(agent.provider, agent.config)
    agent.provider.proxyUri = cfg.providersList.find((p) => p.name === agent.activeProvider)?.proxyUri
    // §2.2：auto 派生值永不回写 agent.compactThreshold——判定阈值每 run 现算，`/config` 显示面也现算
    // （核 `resolveCompactThreshold` 一问，端侧零自算式）。显示面不设缓存：档位切换只重绑 provider，
    // 缓存会停在旧档那条线上，`/config` 与状态行于是报两个数。
  }

  /** 保存 config（mutate 改 raw）→ reloadConfig（provider 代理无需重启即生效）。
   *  D-F5b：磁盘新鲜读 → mutate → 写前 mtime 门控（writeConfigAtomic——冲突放弃 +
   *  .bak 留现场）；冲突时先 reloadConfig 采纳磁盘新值再 throw——调用方 try/catch
   *  统一展示 "Save failed: config changed on disk concurrently — retry"。
   *  写链走 ctx.persistRaw（与 TUI 其余 config 写点同源——createConfigHelpers 的
   *  configPath 测试注入缝随之生效；生产 = 同一 writeConfigAtomic 调用）。 */
  async function saveProxy(mutate) {
    let failure = null
    try { await persistRaw(mutate) } catch (e) { failure = e }
    await reloadConfig()
    if (failure) throw failure
  }

  // ── 四子菜单（代理 ∥ 会诊池 ∥ 并发池 ∥ 默认模型）已迁 `cmd-config-menus.mjs`（§6.16.9 —— C2）：
  // 工厂形接收 ctx 袋——saveProxy 在本处已建好，四个菜单各建一次、主循环复用（行为零变）──
  const menuCtx = { agent, DEFAULTS, showPicker, askQuestion, pushLine, pushLabel, saveProxy, pickModelForSlot }
  /** 盘上 `agent.planningNextMoves` 两种盘形的摊开面（两个 handler 共用单函数，不各写一份）：
   *  对象 ⇒ 原样渡开（含 `enabled` 与其余键）；`false` 简写 ⇒ `{ enabled: false }`（装载期同读法：简写 = 关）。
   *  不把简写摊成 `{}` —— 那会让 `{ intervalTurns: N }` 落盘后被装载期补上 `enabled: true`，把「关」静默改成「开」。 */
  const spreadPlan = (prev) => ({
    ...(prev === false ? { enabled: false } : prev && typeof prev === "object" && !Array.isArray(prev) ? prev : {}),
  })
  const proxyMenu = createProxyMenu(menuCtx)
  const consultMenu = createConsultMenu(menuCtx)
  const poolMenu = createPoolMenu(menuCtx)
  const defaultModelMenu = createDefaultModelMenu(menuCtx)

  // Direct args: /config embedkey
  const sub = args[0]?.toLowerCase()
  if (sub === "embedkey") {
    await setEmbedKey()
    return
  }
  if (sub) { pushLine("Usage: /config [embedkey]", C.error); return }

  // ── Main config loop ──
  let running = true
  let mainIdx = 0 // 记住上次选中位置，改完一项回主菜单时恢复
  while (running) {
    // 每轮刷新——保存分支经 reloadConfig 替换了 agent.config 对象——回菜单显示新值
    ac = agent.config?.agent ?? {}
    ec = agent.config?.embedding ?? {}
    tc = agent.config?.traces ?? {}
    dc = agent.config?.diagnostics ?? {}
    /** 档位上限现值串（主菜单、子菜单、view 三处同源）：非法或键缺 ⇒ DEFAULTS 的同键，与核 resolveContextCaps 同一种回退。 */
    const capsK = (mode) => {
      const k = agent.config?.agent?.contextCaps?.[mode]
      return Number.isInteger(k) && k > 0 ? `${k}K` : `${DEFAULTS.agent.contextCaps[mode]}K`
    }
    const consultCount = (ac.consultModels ?? []).length
    const pl = ac.poolLimits ?? {}
    const cur = poolCur(pl, DEFAULTS)
    // §2.2 显示面（一处助手，四处共用）：数值按在用 provider 现算——auto 档 = 派生线（窗口 × 0.9 减输出预留），
    // 显式档 = 该显式值；算式只在核 `resolveCompactThreshold` 里，端侧不重写。auto 旗 ⇒ 缀 ` (auto)`。
    // 不缓存：档位切换（`/tiny` ∥ `/eng`）只重绑 provider，缓存会停在旧档那条线上。
    const ctExplicit = ac.compactThresholdAuto === true ? null : nonNegativeIntValue(ac.compactThreshold)
    const ctValue = resolveCompactThreshold(ctExplicit, agent.provider, agent.config).value
    const ctDisplay = String(ctValue)
    const ctSuffix = compactThresholdSuffix(ac.compactThresholdAuto)
    // 保留窗宽（§1「保留窗与跨轮清理」）：0 ∥ 缺省 = 全部轮次保留——显示面用 `(all)` 说这件事，
    // 不显示一个 0（0 在界面上读不出「不删」这层意思）。值经同一个谓词取，读面不重判规则。
    const keepValue = nonNegativeIntValue(ac.keepToolTurns) ?? 0
    const keepDisplay = keepValue === 0 ? "(all)" : `${keepValue} 轮`
    const mainEntries = [
      { type: "header", text: `proxy=${proxySummary()} | maxTurns=${ac.maxTurns ?? 200} | compactThreshold=${ctDisplay}${ctSuffix} | verifyGuard=${ac.verifyGuard === true ? "on" : "off"} | consult=${consultCount} model(s) | embedding=${agent.memory?.embedder ? "on" : "off"} | traces=${tc.enabled === false ? "off" : "on"}` },
      { type: "item", text: `agent.maxTurns = ${ac.maxTurns ?? 200}`, action: "agent.maxTurns" },
      { type: "item", text: `agent.subagentTurns = ${ac.subagentTurns ?? 100}`, action: "agent.subagentTurns" },
      { type: "item", text: `agent.goalTurns = ${ac.goalTurns ?? 200}（goal mode 轮数上限）`, action: "agent.goalTurns" },
      { type: "item", text: `agent.goalJudgeModel = ${ac.goalJudgeModel ?? "(inherit subagentModel)"}（goal 裁判模型）`, action: "agent.goalJudgeModel" },
      { type: "item", text: `并发池 agent.poolLimits = engCoder ${cur("engCoder")} / other ${cur("other")} / advisor ${cur("advisor")}（async 分域上限）`, action: "pool" },
      { type: "item", text: `agent.compactThreshold = ${ctDisplay}${ctSuffix}`, action: "agent.compactThreshold" },
      { type: "item", text: `agent.keepToolTurns = ${keepDisplay}`, action: "agent.keepToolTurns" },
      { type: "item", text: `agent.contextCaps = tiny ${capsK("tiny")} / normal ${capsK("normal")} / engineering ${capsK("engineering")}（档位上下文上限——模型窗口大于它时按它算）`, action: "contextCaps" },
      { type: "item", text: `config.defaultModel = ${agent.config?.defaultModel ?? "(未设置 — 新会话起点)"}`, action: "defaultModel" },
      { type: "item", text: `agent.mode = ${defaultMode}（新会话默认工作模式；当前会话 ${ac.mode ?? "normal"}）`, action: "agent.mode" },
      { type: "item", text: `agent.verifyGuard = ${ac.verifyGuard === true ? "on" : "off"}`, action: "agent.verifyGuard" },
      { type: "item", text: `agent.planningNextMoves.enabled = ${ac.planningNextMoves?.enabled === true ? "on" : "off"}（规划步——独立规划模型轮，触发面：开局 / 评审后 / 里程碑 / 压缩后）`, action: "agent.planningNextMoves" },
      { type: "item", text: `agent.planningNextMoves.intervalTurns = ${ac.planningNextMoves?.intervalTurns ?? DEFAULTS.agent.planningNextMoves.intervalTurns} 轮（距上次规划满节拍即插入一次规划轮）`, action: "agent.planningNextMoves.intervalTurns" },
      { type: "item", text: `traces.enabled = ${tc.enabled === false ? "off" : "on"}（轨迹存档——发布默认关——隐私）`, action: "traces.enabled" },
      { type: "item", text: `traces.retentionHours = ${tc.retentionHours ?? 24} h（超期文件启动时清理）`, action: "traces.retentionHours" },
      { type: "item", text: `diagnostics.heapSnapshot = ${dc.heapSnapshot === true ? "on" : "off"}（堆快照采集——默认关——桌面会话即时生效）`, action: "diagnostics.heapSnapshot" },
      { type: "item", text: `agent.injectProjectRules = ${ac.injectProjectRules !== false ? "on" : "off"}（项目指令注入——AGENTS.md / project_rules.md——默认开）`, action: "agent.injectProjectRules" },
      { type: "item", text: `agent.injectDocs = ${ac.injectDocs !== false ? "on" : "off"}（文档注入——相关文档自动检索——默认开）`, action: "agent.injectDocs" },
      { type: "item", text: `agent.injectMemories = ${ac.injectMemories !== false ? "on" : "off"}（记忆注入——往期相关记忆召回——默认开）`, action: "agent.injectMemories" },
      { type: "item", text: `agent.consultModels = ${consultCount} model(s)${consultCount ? ` (${(ac.consultModels ?? []).map((m) => m.provider + ":" + m.model).join(", ")})` : ""}`, action: "consult" },
      { type: "item", text: `agent.consultTurns = ${ac.consultTurns ?? 40}`, action: "agent.consultTurns" },
      { type: "item", text: `agent.consultTimeoutMs = ${Math.round((ac.consultTimeoutMs ?? 600000) / 60000)} min`, action: "agent.consultTimeoutMs" },
      { type: "item", text: "Set embedding API key", action: "embedkey" },
      { type: "item", text: `proxy = ${proxySummary()}`, action: "proxy" },
      { type: "item", text: "View full config", action: "view" },
    ]

    const choice = await showPicker("Config", mainEntries, { defaultIndex: mainIdx })
    if (!choice) { running = false; continue } // Esc
    mainIdx = Math.max(0, mainEntries.filter((e) => e.type === "item").indexOf(choice))

    if (choice.action === "view") {
      pushLabel("❯ Config", ansi.bold + C.tool)
      pushLine(`Session model: ${agent.activeProvider ? `${agent.activeProvider}:${agent.activeModel ?? ""}` : "(none)"}`, C.dim)
      pushLine(`defaultModel (config): ${agent.config?.defaultModel ?? "(not set — 新会话起点)"}`, C.dim)
      pushLine(`Key:    ${maskKey(agent.provider.apiKey)}`, C.dim)
      pushLine(`agent.mode (new-session default): ${defaultMode}`, C.dim)
      pushLine(`agent.maxTurns: ${ac.maxTurns ?? 200}`, C.dim)
      pushLine(`agent.subagentTurns: ${ac.subagentTurns ?? 100}`, C.dim)
      pushLine(`agent.goalTurns: ${ac.goalTurns ?? 200}（goal mode 轮数上限）`, C.dim)
      pushLine(`agent.goalJudgeModel: ${ac.goalJudgeModel ?? "(inherit subagentModel)"}（goal 裁判模型）`, C.dim)
      pushLine(`agent.compactThreshold: ${ctDisplay}${ctSuffix}`, C.dim)
      pushLine(`agent.keepToolTurns: ${keepDisplay}（保留窗宽——0 或缺省 = 全部轮次保留）`, C.dim)
      pushLine(`agent.contextCaps: tiny ${capsK("tiny")} / normal ${capsK("normal")} / engineering ${capsK("engineering")}（请求窗口 = min(模型窗口, 上限)；模型窗口小于上限时用模型窗口）`, C.dim)
      pushLine(`agent.verifyGuard: ${ac.verifyGuard === true ? "on" : "off"}`, C.dim)
      pushLine(`agent.planningNextMoves: ${ac.planningNextMoves?.enabled === true ? "on" : "off"}（间隔 ${ac.planningNextMoves?.intervalTurns ?? DEFAULTS.agent.planningNextMoves.intervalTurns} 轮 · 独立规划模型轮 · 模型档 ${ac.planningNextMoves?.model ?? "继承会话"}）`, C.dim)
      pushLine(`traces.enabled: ${tc.enabled === false ? "off" : "on"}（默认 off——发布隐私——本地分析可开）`, C.dim)
      pushLine(`traces.retentionHours: ${tc.retentionHours ?? 24}（超期文件启动清理——D-TR10）`, C.dim)
      pushLine(`diagnostics.heapSnapshot: ${dc.heapSnapshot === true ? "on" : "off"}（堆快照采集——默认关——桌面会话即时生效）`, C.dim)
      pushLine(`agent.injectProjectRules: ${ac.injectProjectRules !== false ? "on" : "off"}（项目指令注入——AGENTS.md / project_rules.md——默认开）`, C.dim)
      pushLine(`agent.injectDocs: ${ac.injectDocs !== false ? "on" : "off"}（文档注入——相关文档自动检索——默认开）`, C.dim)
      pushLine(`agent.injectMemories: ${ac.injectMemories !== false ? "on" : "off"}（记忆注入——往期相关记忆召回——默认开）`, C.dim)
      pushLine(`agent.consultModels: ${(ac.consultModels ?? []).map((m) => `${m.provider}:${m.model}${m.effort ? ` (${m.effort})` : ""}`).join(", ") || "(none)"}`, C.dim)
      pushLine(`agent.poolLimits: { engCoder: ${cur("engCoder")}, other: ${cur("other")}, advisor: ${cur("advisor")} }（async 分域上限——默认 4/4/4——agent.poolLimits 可配）`, C.dim)
      pushLine(`agent.consultTurns: ${ac.consultTurns ?? 40}`, C.dim)
      pushLine(`agent.consultTimeoutMs: ${Math.round((ac.consultTimeoutMs ?? 600000) / 60000)} min`, C.dim)
      pushLine(`embedding: ${agent.memory?.embedder ? `enabled (${ec.model ?? ""})` : "disabled (FTS only)"}`, C.dim)
      pushLine(`proxy: ${proxySummary()}`, C.dim)
      pushLine(`Config file: ${configPath}`, C.dim)
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "proxy") {
      await proxyMenu()
      continue
    }

    if (choice.action === "consult") {
      await consultMenu()
      continue
    }

    if (choice.action === "pool") {
      await poolMenu()
      continue
    }

    if (choice.action === "defaultModel") {
      await defaultModelMenu()
      continue
    }

    if (choice.action === "embedkey") {
      await setEmbedKey() // 保存成功/取消都回主菜单（Esc 退出）
      continue
    }

    if (choice.action === "agent.mode") {
      const selected = await showPicker("New-session work mode", [
        { type: "item", text: "tiny — compact prompts with on-demand knowledge", action: "tiny" },
        { type: "item", text: "normal — full normal workflow", action: "normal" },
        { type: "item", text: "engineering — design-first engineering workflow", action: "engineering" },
      ])
      if (selected) {
        try {
          await saveProxy((raw) => { raw.agent ??= {}; raw.agent.mode = selected.action })
          pushLabel("❯ Config", ansi.bold + C.tool)
          pushLine(`agent.mode = ${selected.action}（新会话默认；当前会话不变）`, C.tool)
        } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      }
      continue
    }

    if (choice.action === "agent.goalJudgeModel") {
      // goal 裁判模型（设计 = docs/core/design/GOAL.md §7）：空 = 回落 subagentModel → 会话模型。
      const val = await askQuestion(`agent.goalJudgeModel (current: ${ac.goalJudgeModel ?? "(inherit subagentModel)"}；输入 inherit 回落 subagentModel):`)
      if (!val) continue
      const rawVal = String(val).trim()
      const model = /^(inherit|default|-)$/i.test(rawVal) ? null : rawVal
      try {
        await saveProxy((cfg) => {
          cfg.agent ??= {}
          if (model) cfg.agent.goalJudgeModel = model
          else delete cfg.agent.goalJudgeModel
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`agent.goalJudgeModel = ${model || "(inherit subagentModel)"}`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue
    }

    if (choice.action === "agent.verifyGuard") {
      const newVal = ac.verifyGuard !== true
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          raw.agent.verifyGuard = newVal
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`agent.verifyGuard = ${newVal ? "on" : "off"}`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "agent.planningNextMoves") {
      // 规划步开关（AGENT-LOOP.md §7.3）；键面 = DEFAULTS.agent.planningNextMoves.enabled，默认 true。
      // 判据与 turn-loop 同向：`enabled === false` 才是关（缺键 / 对象里未写 enabled 都算开）。
      const plan = ac.planningNextMoves ?? {}
      const newVal = plan.enabled === false // 现为关 ⇒ 写 true；现为开（含缺省）⇒ 写 false
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          // 盘上两种盘形（对象 / `false` 简写）过同一摊开面：简写视为「关」，不被摊成空对象。
          // 只写 enabled，其余 11 键（触发面 / 模型 / 思考力度 / 上限）交装载期 DEFAULTS 补齐，不一并覆写。
          raw.agent.planningNextMoves = { ...spreadPlan(raw.agent.planningNextMoves), enabled: newVal }
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`agent.planningNextMoves.enabled = ${newVal ? "on" : "off"}（下一轮主循环生效；关掉后主循环业务结果不变）`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "agent.planningNextMoves.intervalTurns") {
      // 节拍：距上次规划满这么多轮就插一次规划轮。值域 = 正整数（三端同一谓词 `positiveIntValue`，不在本端重写一份）。
      const plan = ac.planningNextMoves ?? {}
      const curTurns = Number.isInteger(plan.intervalTurns) && plan.intervalTurns > 0
        ? plan.intervalTurns
        : DEFAULTS.agent.planningNextMoves.intervalTurns
      const val = await askQuestion(`agent.planningNextMoves.intervalTurns (current: ${curTurns} 轮；只收正整数——例 4 = 每 4 轮):`)
      if (!val) continue
      const turns = positiveIntValue(String(val).trim())
      if (turns === null) {
        pushLine("只收正整数（例：4 = 每 4 轮）——0、负数、小数与非数字都不落盘", C.error)
        continue
      }
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          // 盘上两种盘形过同一摊开面（`spreadPlan`）：`false` 简写保留为「关」；否则改一次节拍就会把开关改成开。
          raw.agent.planningNextMoves = { ...spreadPlan(raw.agent.planningNextMoves), intervalTurns: turns }
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`agent.planningNextMoves.intervalTurns = ${turns} 轮（下次主循环生效）`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "traces.enabled") {
      const newVal = tc.enabled === false // 显式写布尔（默认 off——DEFAULTS 合并后必有值）
      try {
        await saveProxy((raw) => {
          raw.traces = { ...(raw.traces ?? {}), enabled: newVal }
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`traces.enabled = ${newVal ? "on" : "off"}${newVal ? "（轨迹落盘 ~/.thincoder/traces/——保留 " + (tc.retentionHours ?? 24) + "h）" : ""}`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "diagnostics.heapSnapshot") {
      const newVal = dc.heapSnapshot !== true // 显式写布尔（默认关——fail-closed 显示判定同向）
      try {
        await saveProxy((raw) => {
          raw.diagnostics = { ...(raw.diagnostics ?? {}), heapSnapshot: newVal }
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`diagnostics.heapSnapshot = ${newVal ? "on" : "off"}（桌面会话即时生效 ∕ 本进程下次启动）`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "agent.injectProjectRules" || choice.action === "agent.injectDocs" || choice.action === "agent.injectMemories") {
      // 注入开关（PROMPT-SYSTEM.md §6.24 §6.27 · 台账 #1420 #1465）：判据 `!== false`（缺省 = 开）——三键共用一支；
      // 保存经 saveProxy（写盘 + reloadConfig 即热——下一次提示词组装生效，无「重启」注）。
      const key = choice.action.slice("agent.".length)
      const newVal = ac[key] === false // 现为关 ⇒ 写 true；现为开（含缺省）⇒ 写 false
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          raw.agent[key] = newVal
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine(`${choice.action} = ${newVal ? "on" : "off"}（即热——下一次提示词组装生效）`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue // 回主菜单（Esc 退出）
    }

    if (choice.action === "contextCaps") {
      const mode = await showPicker("Context cap per work mode (K)", [
        { type: "header", text: "请求窗口 = min(模型窗口, 上限) —— 上限不是模型规格，改它不动模型表" },
        { type: "item", text: `tiny — ${capsK("tiny")}`, action: "tiny" },
        { type: "item", text: `normal — ${capsK("normal")}`, action: "normal" },
        { type: "item", text: `engineering — ${capsK("engineering")}`, action: "engineering" },
      ])
      if (!mode) continue
      const input = await askQuestion(`agent.contextCaps.${mode.action} (current: ${capsK(mode.action)} — positive K, e.g. 256 = 256K):`)
      if (!input) continue
      const k = positiveIntValue(input)
      if (k === null) {
        pushLine("\u53ea\u6536\u6b63\u6574\u6570 K\uff08\u4f8b\uff1a256 = 256K\uff09\u2014\u2014 0\u3001\u8d1f\u6570\u3001\u5c0f\u6570\u4e0e\u975e\u6570\u5b57\u90fd\u4e0d\u843d\u76d8", C.error)
        continue
      }
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          raw.agent.contextCaps = { ...(raw.agent.contextCaps ?? {}), [mode.action]: k }
        })
        pushLabel("\u275e Config", ansi.bold + C.tool)
        pushLine(`agent.contextCaps.${mode.action} = ${k}K\uff08\u8bf7\u6c42\u7a97\u53e3 = min(\u6a21\u578b\u7a97\u53e3, ${k}K)\uff09`, C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue
    }

    // Embedding model is fixed (BAAI/bge-m3, SiliconFlow) — no picker; it's over-engineering
    // to expose model choice when the vector index format assumes one embedding space.

    // Numeric config items
    const label = choice.action
    const isTimeout = label === "agent.consultTimeoutMs"
    const isCompact = label === "agent.compactThreshold"
    const isKeep = label === "agent.keepToolTurns"
    const isGoalTurns = label === "agent.goalTurns"
    const current = label === "agent.maxTurns" ? (ac.maxTurns ?? 200)
      : label === "agent.subagentTurns" ? (ac.subagentTurns ?? 100)
      : label === "agent.goalTurns" ? (ac.goalTurns ?? 200)
      // §2.2 编辑初值 = 显示面同一个数（现算，与上面 ctValue 同一出处）
      : label === "agent.compactThreshold" ? ctValue
      : isKeep ? keepValue
      : label === "agent.consultTurns" ? (ac.consultTurns ?? 40)
      : label === "traces.retentionHours" ? (tc.retentionHours ?? 24)
      : isTimeout ? Math.round((ac.consultTimeoutMs ?? 600000) / 60000)
      : ""
    // §2.2 提问行后缀（两档互斥文案）：compact 项按 auto 旗二选一，非 compact 项传 null ⇒ 空串
    // （台账 `#1679`——auto 档学「数值会锁死派生线」、显式档学「怎么回 auto」）。
    // 保留窗宽项自带一条不变的取值域说明：它没有第二档，规则只有「非负整数 + 0 = 全部保留」。
    const hint = isKeep ? "（只收非负整数——0 = 全部保留）" : compactThresholdHint(isCompact ? ac.compactThresholdAuto === true : null)
    const val = await askQuestion(`${label} (current: ${current}${isTimeout ? " min" : ""}${hint}):`)
    if (!val) continue
    // §2.2 写回面：输入 auto（大小写不敏感、去首尾空白）⇒ 删键回 auto（仅 `agent.compactThreshold`
    // 认该形；其余数值项照旧走数值判，空输入仍 = 取消）。
    if (isCompact && String(val).trim().toLowerCase() === "auto") {
      try {
        await saveProxy((raw) => { if (raw.agent) delete raw.agent.compactThreshold })
        pushLabel("❯ Config", ansi.bold + C.tool)
        pushLine("agent.compactThreshold = (auto)（键已删除——压缩线按当前窗口与输出预留现算，每轮现算）", C.tool)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue
    }
    // 两个计数值键的取值域 = 核谓词一问（§1 三端通道表 ∥ §2.2）：给 `null` ⇒ 报一行点名规则、不落盘。
    // 0 是合法值，原样写盘——这里不把 0 改写成删键（磁盘上两种同义状态，读的人分不出来）。
    if (isCompact || isKeep || isGoalTurns) {
      const value = isGoalTurns ? positiveIntValue(String(val).trim()) : nonNegativeIntValue(String(val).trim())
      if (value === null) {
        pushLine(isGoalTurns ? "只收正整数（goal mode 轮数上限）" : isKeep ? "只收非负整数（0 = 全部保留）" : "只收非负整数（0 = 自动——压缩线按当前窗口与输出预留现算）", C.error)
        continue
      }
      // ⑥（§2.2）：显式线高过当前输入上限 ⇒ 拒写并点名上限。那条线永远不会触发（请求先撞 limit），
      // 写下去等于把压缩关掉——不是「更早压」，是「不压」。判据 = 核 `resolveCompactThreshold` 的 overLimit。
      if (isCompact && value > 0) {
        const over = resolveCompactThreshold(value, agent.provider, agent.config).overLimit
        if (over) {
          pushLine(`压缩阈值 ${value} 高过当前输入上限 ${over.limit}——那样的线永远不会触发（请求先撞上限）；请填不超过 ${over.limit} 的值，或 0 = 自动`, C.error)
          continue
        }
      }
      try {
        await saveProxy((raw) => {
          raw.agent ??= {}
          raw.agent[isGoalTurns ? "goalTurns" : isKeep ? "keepToolTurns" : "compactThreshold"] = value
        })
        pushLabel("❯ Config", ansi.bold + C.tool)
         pushLine(`${label} = ${value}${value === 0 && !isGoalTurns ? (isKeep ? "（0 = 全部保留——一条工具过程也不删）" : "（0 = 自动——压缩线按当前窗口与输出预留现算）") : ""}`, C.tool)
        if (isCompact && value > 0) pushLine("显式阈值——auto 派生线不再生效（压缩线改按该显式值判定）", C.dim)
        pushLine("(restart to apply)", C.dim)
      } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
      continue
    }
    try {
      const num = Number(val)
      if (isNaN(num)) {
        // 两个计数值键已在上面的谓词闸里处置完（`auto` 子句同在那里），能到这里的只剩其余数值项。
        pushLine("Value must be a number", C.error)
        continue
      }
      const stored = isTimeout ? Math.round(num * 60000) : num
      await saveProxy((raw) => {
        const keys = label.split(".")
        let obj = raw
        for (let i = 0; i < keys.length - 1; i++) { obj[keys[i]] ??= {}; obj = obj[keys[i]] }
        obj[keys[keys.length - 1]] = stored
      })
      pushLabel("❯ Config", ansi.bold + C.tool)
      pushLine(`${label} = ${isTimeout ? `${val} min (${stored} ms)` : val}`, C.tool)
      pushLine("(restart to apply)", C.dim)
    } catch (error) { pushLine(`Save failed: ${error.message}`, C.error) }
    // 回主菜单（Esc 退出）——数值输入 Enter 空值也已 continue 于此
  }
}
