/**
 * model-picker.mjs — /model two-level picker + provider management + session-slot model
 * selection（MODEL-MERGE-SESSION 拆分产物——/model 两级面自 pickers.mjs 迁出）。
 *
 * 语义（2026-09-10 MODEL-SELECTION v2）：selectModel 写**会话槽**（agent 内存态 + saveSession）；
 * 会话级模型面**实变** ⇒ 同拍写回 config.defaultModel（判据句 6——写面单点 = `config-helpers.mjs`
 * `carryoverDefaultModel`；等值 ∕ 回声零写）。候选 = **运行期拉取**（`GET /models`——M2；
 * 拉到的行直接可选）；显式 `provider:model` 一律放行（M4——仅[空值/裸值/未知 provider]无效）。
 * 切换成功回显规格来源（M6）；渠道条目不携模型（单值 `providers[].model` 退场——2026-10-09 清除批；
 * 渠道行显示回退 = 渠道 note 的 `baseURL`）。
 * 配置写入面（加渠道 / 设 key）探一次 `/models`（M9——探不通标「不可用」+ 明示原因，不阻断保存）。
 * 渠道管理流（add/remove/key/model-context）是 provider 级 config 写——语义不变；2026-09-29 结构拆分起
 * 各流居 provider-admin.mjs（本档装配 ∥ 尾同名再出口）。F-4 (ISSUE-FIX-BATCH)：removeProviderFlow
 * 级联清理悬挂引用（cascadeRemoveProvider——定义同在 provider-admin.mjs）。
 * 2026-10-23（PROVIDER.md §6.15 写面）：L1 管理项 = `Set context window (K)…` → `action:"model-context"`
 * ——写面 `setModelContextFlow`（按模型写 `modelContext`，单位 K）；旧键 `providers[].context` 的
 * K 编辑项退役。渠道行的窗口回显统一取已声明值（`declaredContextText`——与写面行、VSC / 桌面同串）；
 * `formatContextK` 仍用于 token 值面（切模型的规格回显）；那两栏各读自己的单一出口——`ctx` ←
 * `policyBudget().window`（有效窗口）、`out` ← `requestBudget().maxTokens`（实发预留），口径单源 =
 * `docs/core/design/PROVIDER.md` §7「回显基准」。
 * ctx: { agent, state, render, ansi, C, pushLine, persistRaw, askQuestion, maskKey, showPicker,
 *      closePicker, renderPickerLines, confirmDelete }（后四者为 pickers.mjs 通用 picker 绑定——闭包入参，环安全）。
 */
import { sliceByWidth } from "./render.mjs"
import { bindProviderContextPolicy, providerSpec, specMatch, resolveCompactThreshold, formatContextK, reloadProviders, configPath, requestBudget, policyBudget } from "@thincoder/core/config.mjs"
import { saveSession, loadSlotFile } from "@thincoder/core/session.mjs"
import { carryoverDefaultModel } from "./config-helpers.mjs"
import { getProviderModels, modelListFailureText, dedupeModels } from "./model-catalog.mjs"
import { createProviderAdmin, isDerivedProviderHidden, declaredContextText } from "./provider-admin.mjs"
// L1 列表行构建（崩溃点所在——从本档闭包搬出成可 import 的纯函数；`docs/core/design/PROVIDER.md` §6.29）
import { buildProviderEntries } from "./provider-entries.mjs"

/** 切换回显的一行（`docs/core/design/PROVIDER.md` §7「回显基准」）：两栏各读自己的单一出口。
 *  `ctx` ← `policyBudget().window` = 有效窗口（min(模型窗口, 档位上限)，`CONTEXT-COMPACTION.md` §2.1）；
 *  `out` ← `requestBudget().maxTokens` = 本次实发 `max_tokens`（§2.2，已过半窗封顶）。
 *  封顶生效时两栏都连封顶前的数一并写出（`1M→256K`、`102K (capped from 128K)`）：只报小了的那个数，
 *  读的人会以为模型本来就这么大。等比缩过的输出再附一句 `scaled from <基准>`（§2.2 的比例层）：
 *  缩过的值不是模型能力，不报基准就与 `capped from` 混为一谈。
 *  未封顶的 `out` 附来源词 `explicit∥reported∥spec∥absent`（§2.2.3 四档）。
 *  `spec.maxOutput` 不上这一行——它是模型**最多能**输出多少，不是这次请求会输出多少（§2.2.1）。
 *  「封顶前」那一栅也走单一出口：`providerSpec(provider).context`（与两个 budget 同一份解析链），
 *  不从入参 `spec` 取——调用方漏传会让箭头静默消失，退化成「只报封顶后那个数」的原缺陷。
 *  导出 = 用例可直测（先例 `provider-entries.mjs` 的 `buildProviderEntries`：口径点搬出闭包）。 */
export function modelEchoText({ providerName, modelName, matched, provider, spec }) {
  const policy = policyBudget(provider, spec)
  const outBudget = requestBudget(provider, spec)
  const outRequested = outBudget.requested
  const modelWindow = providerSpec(provider).context
  const ctxText = policy.window < modelWindow
    ? `${formatContextK(modelWindow)}→${formatContextK(policy.window)}`
    : formatContextK(policy.window)
  // 等比缩过的基值单独报一次：`requested` 已经是缩过的数，拿 `outputReserve` 返回值当“能力”会报成未缩的样子。
  const scaledNote = outBudget.scaledFrom && outBudget.scaledFrom !== outRequested
    ? `, scaled from ${formatContextK(outBudget.scaledFrom)}`
    : ""
  const outText = outRequested > outBudget.maxTokens
    ? `${formatContextK(outBudget.maxTokens)} (capped from ${formatContextK(outRequested)}${scaledNote})`
    : `${formatContextK(outBudget.maxTokens)} (${outBudget.maxTokensSource}${scaledNote})`
  return matched
    ? `Model: ${providerName}:${modelName} — spec found (ctx ${ctxText} / out ${outText})`
    // 未命中支不写「default」二字：窗口可能来自解析链的 L1（用户已声明的 `modelContext`），
    // 那时它不是缺省值；来源词直报 `windowSource`，`/config` 提示只在真的落到缺省层时出现。
    : `Model: ${providerName}:${modelName} — spec not found in MODEL_SPECS — window ${ctxText} (from ${policy.windowSource}) / out ${outText}`
      + (policy.windowSource === "default" ? "; set context in /config to override" : "")
}

/** createModelPicker(ctx) → { openModelPicker, selectModel, setProviderKey, setModelContextFlow, pickModelForSlot } */
export function createModelPicker(ctx) {
  const { agent, state, pushLine, persistRaw, askQuestion, maskKey, showPicker, closePicker, renderPickerLines, confirmDelete = () => { throw new Error("ctx.confirmDelete missing — deletion refused (fail-closed)") } } = ctx
  const { ansi, C } = ctx
  // 渠道管理流 + 级联清理（provider-admin.mjs——structure-split-2 迁出：本档装配 ∥ 尾同名再出口）
  const admin = createProviderAdmin({ agent, pushLine, persistRaw, askQuestion, maskKey, showPicker, confirmDelete, C })

  /** entry 唯一标识：异步更新 entries 后按它恢复选中项 */
  function entryKey(e) {
    if (!e) return null
    return e.action === "switch" ? `switch:${e.provider}:${e.model}` : `action:${e.action}`
  }

  /** Get API key for a provider (config.json only — env vars are not a key source) */
  function getApiKey(providerConfig) {
    return providerConfig.apiKey
  }

  /** 异步更新 entries 后的选中项恢复（selKey 命中则回原位，否则钳位）。 */
  function restoreSelection(entries, selKey) {
    const pk = state.picker
    if (!pk) return
    const itemRows = entries.filter((e) => e.type === "item")
    const restored = selKey ? itemRows.findIndex((e) => entryKey(e) === selKey) : -1
    pk.index = restored >= 0 ? restored : Math.min(pk.index, Math.max(0, itemRows.length - 1))
  }

  /** Level 1: provider list（/model 入口——session 复合两级面）。
   *  打开即重读盘上渠道（`docs/core/design/PROVIDER.md` §7 模型选择）：列表是盘上现况，不是启动时那份——
   *  盘上改完的渠道不必重启就能看见。读失败 ⇒ 出一行错误且**不打开列表**：拿旧表当现况正是
   *  「盘上改了不生效」的形状，开一张盘上不存在的表只是换了个错。 */
  async function openModelPicker() {
    const reload = reloadProviders(agent)
    if (reload.ok !== true) {
      pushLine(`[model] cannot re-read config: ${reload.error} (file: ${configPath})`, C.error)
      return
    }
    for (;;) {
      const entries = buildProviderEntries({
        providers: agent.providers,
        activeProvider: agent.activeProvider,
        activeModel: agent.activeModel,
        dropped: agent.config?.providersDropped,
        isHidden: isDerivedProviderHidden,
        ctxText: declaredContextText,
      })
      const items = entries.filter((e) => e.type === "item")
      const current = items.findIndex(
        (e) => e.action === "open-models" && e.provider === agent.activeProvider)
      const picked = showPicker("Models & Providers", entries, { defaultIndex: Math.max(0, current) })
      const e = await picked
      if (!e) return
      if (e.action === "open-models") {
        const modelSelected = await openModelListForProvider(e.provider)
        if (modelSelected) return // model selected, close picker
        // Esc from model list → return to provider list
      } else if (e.action === "add") {
        await admin.addProviderFlow()
      } else if (e.action === "remove") {
        await admin.removeProviderFlow()
      } else if (e.action === "key") {
        await admin.setKeyFlow()
      } else if (e.action === "model-context") {
        await admin.setModelContextFlow()
      }
    }
  }

  /** Level 2: model list for a specific provider（M2——候选 = 运行期拉取）。返回 true = 已选定模型。 */
  async function openModelListForProvider(providerName) {
    const providerConfig = agent.providers.find((p) => p.name === providerName)
    if (!providerConfig) return false

    const entries = buildModelEntriesForProvider(providerName, providerConfig)
    const items = entries.filter((e) => e.type === "item")
    const sessionProvider = providerName === agent.activeProvider
    const currentModel = sessionProvider ? agent.activeModel : null
    const current = currentModel ? items.findIndex((e) => e.model === currentModel) : -1
    const picked = showPicker(`${providerName} models`, entries, { defaultIndex: Math.max(0, current) })

    // 进入 L2 即触发拉取（会话缓存 TTL 60s——失败不缓存；失败态在 header + 提示行展示）
    loadSessionModels(providerName, providerConfig, entries)
      .catch((err) => pushLine(`[model] fetch models failed: ${err.message}`, C.error))

    const e = await picked
    if (!e) return false // Esc → back to provider list
    if (e.action === "switch") {
      await selectModel(e).catch((err) => pushLine(`[error] ${err.message}`, C.error))
      return true
    }
    if (e.action === "keep") return true // 当前会话模型行——保持（无写）
    return false
  }

  // L1 列表行构建已迁 `thincoder-cli/src/tui/provider-entries.mjs` 的 `buildProviderEntries`
  // （`docs/core/design/PROVIDER.md` §6.29「可见面」）——搬出闭包的唯一目的是让崩溃点
  // `${p.name.padEnd(12)}` 可被用例 import 直测；L1 与用例共用同一个函数。
  // 2026-10-09 清除批：渠道条目不携模型——模型段只显**会话槽**值（仅当前会话渠道），
  // 其余显示回退 = 行 note 的 `baseURL`。

  /** Level 2 entries（/model 会话面——候选运行期拉取）：当前会话行 + 候选区（拉取填充）。
   *  占位行必须存在：showPicker 对 0 item **立即 resolve(null)**（picker 不打开、entries 不可达）——
   *  非会话渠道/空槽渠道的候选区在拉取落地前不能是空的。 */
  function buildModelEntriesForProvider(providerName, providerConfig) {
    const entries = []
    const sessionProvider = providerName === agent.activeProvider
    const sessionModel = sessionProvider ? agent.activeModel : null
    if (sessionModel) {
      entries.push({ type: "header", text: `Current (session): ${sessionModel}` })
      entries.push({ type: "item", text: `${sessionModel}  ← keep`, action: "keep", provider: providerName, model: sessionModel })
    }
    entries.push({ type: "header", text: "Available models (loading…)" })
    entries.push(loadingRow())
    return entries
  }

  /** 拉取期占位行——选中该行视为返回上一级（action:"none" → 非 switch/keep → `return false`；
   *  拉取后台继续、缓存照写——通用 picker 无禁用项概念）；拉取落地后由 loader 移除。 */
  function loadingRow() {
    return { type: "item", text: "(loading…)", action: "none", placeholder: true }
  }

  /** 清占位行 + 在 `Available models` header 后填行（空结果/失败也给一条不可选行——
   *  picker 已打开，0 item 列表不可交互）。 */
  function fillAvailableModels(entries, rows, emptyText) {
    const phIdx = entries.findIndex((e) => e.placeholder)
    if (phIdx >= 0) entries.splice(phIdx, 1)
    const headerIdx = entries.findIndex((e) => e.type === "header" && e.text.startsWith("Available models"))
    if (headerIdx < 0) return
    entries[headerIdx].text = rows.length ? `Available models (${rows.length} — type to filter)` : "Available models (none)"
    if (rows.length) entries.splice(headerIdx + 1, 0, ...rows)
    else entries.splice(headerIdx + 1, 0, { type: "item", text: emptyText, action: "none" })
  }

  /** 会话面拉取（M2）：候选 = 拉取结果直接可选（会话面提升到槽位面语义）；归并后并入。
   *  失败：header 标 `(fetch failed: …)` + 一行失败消息本体（M8 长句——该渠道不可选）。 */
  async function loadSessionModels(providerName, providerConfig, entries) {
    let selKey = null
    try {
      const models = await getProviderModels(providerConfig)
      if (state.picker?.entries !== entries) return // picker closed or changed
      const itemRows = entries.filter((e) => e.type === "item" && !e.placeholder)
      selKey = itemRows[state.picker.index] ? entryKey(itemRows[state.picker.index]) : null
      const listed = new Set(itemRows.map((e) => e.model).filter(Boolean))
      const rows = dedupeModels(models).filter((m) => !listed.has(m))
      fillAvailableModels(entries, rows.map((m) => ({
        type: "item", text: m, action: "switch", provider: providerName, model: m,
      })), "(no models)")
    } catch (error) {
      if (state.picker?.entries !== entries) return
      const phIdx = entries.findIndex((e) => e.placeholder)
      if (phIdx >= 0) entries.splice(phIdx, 1)
      const headerIdx = entries.findIndex((e) => e.type === "header" && e.text.startsWith("Available models"))
      if (headerIdx >= 0) entries[headerIdx].text = `Available models (fetch failed: ${sliceByWidth(error.message, 30)})`
      entries.splice(headerIdx + 1, 0, { type: "item", text: "(no models — 该渠道不可用)", action: "none" })
      pushLine(modelListFailureText(error), C.error)
    }
    restoreSelection(entries, selKey)
    renderPickerLines()
  }

  /** Level 2 entries（槽位面——/submodel + /config consult 池——advisor/subagent 覆盖语义
   *  独立不受清单约束——红线零改）：当前行 + 拉取建议可直接选（写 agent.* 自由串）。
   *  占位行同会话面：候选区在拉取落地前不能为空（showPicker 0 item = 不打开）。 */
  function buildSlotEntriesForProvider(providerName, providerConfig) {
    const entries = []
    const sessionProvider = providerName === agent.activeProvider
    const fallback = providerConfig.model ?? ""
    const currentModel = sessionProvider ? (agent.activeModel || fallback) : fallback
    entries.push({ type: "header", text: "Current model" })
    if (currentModel) {
      entries.push({ type: "item", text: currentModel, action: "switch", provider: providerName, model: currentModel })
    }
    entries.push({ type: "header", text: "Available models (loading…)" })
    entries.push(loadingRow())
    return entries
  }

  /** F-3 /model 会话级：写槽（agent 内存态 + saveSession）；选定实变 ⇒ 同拍写回
   *  config.defaultModel（判据句 6——新会话起点随动；等值 ∕ 回声零写；写回失败不反扑会话写、记错零静默）。
   *  放行语义（M4）：仅未知 provider 拒——显式 p:m 一律放行（候选外/多冒号不再拒）。 */
  async function selectModel(item) {
    closePicker()
    const target = agent.providers.find((pp) => pp.name === item.provider)
    if (!target) {
      throw new Error(`Unknown provider: ${item.provider}`)
    }
    if (!item.model) {
      throw new Error(`Missing model name for provider: ${item.provider}`)
    }
    // 写前读：槽复合基线（判据句 6 实变单元——档缺 ⇒ null；`_slot` 未钉 ⇒ 无槽面）
    const slotBefore = agent._slot == null ? null : loadSlotFile(agent.cwd, agent._slot)
    // 内存态（agent 会话运行时）——config 写仅经写回单点（下方实变节）
    agent.activeProvider = target.name
    agent.activeModel = item.model
    agent.provider = { ...target }
    agent.provider.model = item.model
    // 派生视图（CONTEXT-COMPACTION.md §2.1 档位上限）：换 provider 是一次拷贝，档位与档位上限表随拷贝重绑。
    bindProviderContextPolicy(agent.provider, agent.config)
    // §6.17：auto 派生线随模型跟手——只刷新显示面 compactThresholdResolved，显式键 agent.compactThreshold 永不被改写
    // （档位取本会话当前档：切模型不换模式，但阈值要按当前档的有效窗口算，否则显示面与实际压缩线分家）
    if (agent.config?.agent?.compactThresholdAuto) {
      agent.config.agent.compactThresholdResolved = resolveCompactThreshold(null, agent.provider).value
    }
    // 写会话槽（saveSession——槽双字段恒非空）——写回单点在其后（槽先配置后）
    saveSession(agent)
    // 选定写回（判据句 6——定序槽先配置后；失败不反扑会话写、记错零静默）
    const carried = await carryoverDefaultModel({ provider: target.name, model: item.model, slotBefore })
    if (carried.ok !== true) console.error(`[model] default model carryover failed: ${carried.reason}`)
    else if (carried.written === true && agent.config) agent.config.defaultModel = `${target.name}:${item.model}` // 内存镜像（/config 显示面新鲜——wizard.mjs 先例）
    // M6 切换回显：规格来源一行（DEFAULT 兜底 → 警示色 + /config 提示）
    const { matched } = specMatch(agent.provider.model)
    const spec = providerSpec(agent.provider)
    pushLine(
      modelEchoText({ providerName: item.provider, modelName: item.model, matched, provider: agent.provider, spec }),
      matched ? C.tool : C.error,
    )
    if (!agent.provider.apiKey) {
      const selKey = await askQuestion(`Enter API key for ${item.provider} (leave empty to skip):`)
      if (selKey) await admin.setProviderKey(item.provider, selKey)
    }
  }

  /** Slot-bound picker（/submodel + consult 池——红线：subagent/advisor 覆盖语义独立不受清单
   *  约束）：两级 provider → model——fetch 建议可直接选（写 agent.* 自由串——provider:model
   *  或自由值——与 subagent 工具 model 参数同语义）。返回 { provider, model } 或 null。 */
  async function pickModelForSlot() {
    for (;;) {
      const providers = agent.providers.filter((p) => !isDerivedProviderHidden(p)) // 派生无 key ⇒ 隐藏（TEAM.md §2.4——槽位面同判据）
      if (!providers.length) return null
      const e = await showPicker("Select provider", providers.map((p) => ({
        type: "item",
        text: `${p.name.padEnd(12)} ${p.baseURL}`,
        action: "open-models",
        provider: p.name,
      })))
      if (!e?.provider) return null
      const providerConfig = providers.find((p) => p.name === e.provider)
      if (!providerConfig) return null
      const entries = buildSlotEntriesForProvider(e.provider, providerConfig)
      fetchSlotModels(e.provider, providerConfig, entries).catch((err) => {
        pushLine(`[model] fetch models failed: ${err.message}`, C.error)
      })
      const me = await showPicker(`${e.provider} models`, entries)
      if (!me?.model) continue // Esc from model list → back to provider list
      return { provider: e.provider, model: me.model }
    }
  }

  /** Slot 面 fetch：模型直接并入可选行（旧 pickModelForSlot 语义——自由面；槽位面零改——
   *  仅随 M1 获得三 format 支持 + 占位行（同会话面：0 item 的 picker 不会打开））。 */
  async function fetchSlotModels(providerName, providerConfig, entries) {
    const { listModels } = await import("@thincoder/core/provider/index.mjs")
    let selKey = null
    try {
      const models = await listModels(
        { baseURL: providerConfig.baseURL, apiKey: getApiKey(providerConfig) ?? "", format: providerConfig.format },
        { signal: AbortSignal.timeout(10000) }
      )
      if (state.picker?.entries !== entries) return
      const itemRows = entries.filter((e) => e.type === "item" && !e.placeholder)
      selKey = itemRows[state.picker.index] ? entryKey(itemRows[state.picker.index]) : null
      const deduped = dedupeModels(models).filter((m) => !itemRows.some((en) => en.model === m))
      fillAvailableModels(entries, deduped.map((m) => ({
        type: "item", text: m, action: "switch", provider: providerName, model: m,
      })), "(no models)")
    } catch (error) {
      if (state.picker?.entries !== entries) return
      const phIdx = entries.findIndex((e) => e.placeholder)
      if (phIdx >= 0) entries.splice(phIdx, 1)
      const headerIdx = entries.findIndex((e) => e.type === "header" && e.text.startsWith("Available models"))
      if (headerIdx >= 0) entries[headerIdx].text = `Available models (fetch failed: ${sliceByWidth(error.message, 30)})`
      entries.splice(headerIdx + 1, 0, { type: "item", text: "(no models)", action: "none" })
    }
    restoreSelection(entries, selKey)
    renderPickerLines()
  }

  return { openModelPicker, selectModel, setProviderKey: admin.setProviderKey, setModelContextFlow: admin.setModelContextFlow, pickModelForSlot }
}

export { cascadeRemoveProvider, isDerivedProviderHidden } from "./provider-admin.mjs"
