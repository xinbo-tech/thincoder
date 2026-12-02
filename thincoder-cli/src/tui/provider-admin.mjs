/**
 * provider-admin.mjs — 渠道管理流 + 级联清理出档（structure-split-2 · 2026-09-29）：自
 * `model-picker.mjs` 迁出〔probeChannelFlow ∥ addProviderFlow ∥ removeProviderFlow ∥
 * setKeyFlow ∥ setProviderKey ∥ setProviderProxyFlow ∥ setProviderGroundingFlow + cascadeRemoveProvider〕——
 * 结构拆分零语义（面不变 ∕ 判据不变，只换宿主档）；切点 ∕ 缝单源 = 批档
 * `docs/batches/2026-09-29-structure-split-2.md` §2.2-A。
 *
 * 装配 = `createProviderAdmin(ctx)`（ctx = `{ agent, showPicker, askQuestion, pushLine, persistRaw,
 * maskKey, confirmDelete, C }`）→ `{ addProviderFlow, removeProviderFlow, setKeyFlow, setProviderKey,
 * setProviderProxyFlow, setProviderGroundingFlow }`；`cascadeRemoveProvider` 模块级导出（宿主 `model-picker.mjs` 尾同名再出口——
 * 历史导出面零改）。零环：本档不 import 主档（宿主 → 本档单向）。
 * 语义（迁出原文照录）：渠道管理流 = provider 级 config 写——M9 配置阶段准入探一次 `/models`（不阻断保存）
 * ∥ F-4 (IKCDMR)：removeProviderFlow 级联清理悬挂引用（consultModels ∕ subagentModels ∕ advisor.provider）。
 * 2026-10-07 三端对齐批（#1027）：添加流两支 +走 proxy 问句（写同一键 `providers[].proxy`）；
 * 三端探针目标构造收敛核 `probeTargetOf`（③′）。
 * 2026-10-23（`PROVIDER.md` §6.15 写面 · R31）：旧键 `providers[].context`（K）的编辑流退役
 * （本端不再写旧键）；同批替代 = `setModelContextFlow`——按模型写 `providers[].modelContext`
 * （**该替代已于 2026-12-03 退役**——窗口声明搬出渠道条目，见下行 2026-12-03 段），
 * 单位仍是 K（输入 ∥ 存储 ∥ 提示 ∥ 回显四处同口径；端侧零 ×1024——唯一乘点在核）。
 *
 * 2026-12-03 批（用户裁定）：模型窗口声明搬出渠道条目——`setModelContextFlow` 与其键匹配 ∕ 回显
 * 辅助（`matchingContextKeys` ∥ `declaredContextOf` ∥ `declaredContextText` ∥ `applyModelContext` ∥
 * `diskDeclaredKeys`）整流退役：声明现在住**设置层顶层** `config.modelContext`，经 `settings` 工具 ∕
 * `config.json` 编辑，不再按渠道编辑（渠道粒度本来就没有模型窗口）。
 */
import { PROVIDER_PRESETS as PRESETS, normalizeProxy } from "@thincoder/core/config.mjs"
import { hasKey } from "@thincoder/core/model-ref.mjs"
import { probeTargetOf } from "@thincoder/core/provider-flows.mjs"
import { probeChannelModels, getProviderModels, modelListFailureText } from "./model-catalog.mjs"

/** 派生条目隐藏判据（TEAM.md §2.4 ∥ PROVIDER.md §6.25）：`derived === true` ∧ 无 key ⇒ 列表/候选面
 *  隐藏（四消费面各一处过滤——CLI 模型候选 ∥ CLI provider-admin ∥ VSC ∥ 桌面）；登录态（有 key）在场。
 *  「持 key」判据单源 = 核 `model-ref.mjs` `hasKey`（PROVIDER.md §6.22——trim 非空）。 */
export function isDerivedProviderHidden(provider) {
  return provider?.derived === true && !hasKey(provider)
}

/** createProviderAdmin(ctx) → { addProviderFlow, removeProviderFlow, setKeyFlow, setProviderKey, setProviderProxyFlow, setProviderGroundingFlow } */
export function createProviderAdmin(ctx) {
  const { agent, showPicker, askQuestion, pushLine, persistRaw, maskKey, confirmDelete, C } = ctx

  // ═══ 渠道管理流（provider 级 config 写——语义不变——与 /model 会话选择分离）═══

  /** M9 配置阶段准入探：探通 → 清标记；探不通 → 会话内存标「不可用」+ 明示原因（绝不落 config；
   *  不阻断保存——条目已保存，仅标注）。 */
  async function probeChannelFlow(cfg, label) {
    const r = await probeChannelModels(probeTargetOf(cfg)) // 探针目标构造收敛核判据（③′——三端同判定；执行体零改）
    if (r.ok) {
      delete cfg._unavailable
      pushLine(`${label}: /models 可用（${r.list.length} 个模型可候选）`, C.tool)
    } else {
      cfg._unavailable = true
      pushLine(`${label} 不可用 — ${r.message}`, C.error)
    }
    return r
  }

  async function addProviderFlow() {
    const entries = [
      { type: "header", text: "Select a preset provider" },
      ...Object.entries(PRESETS).filter(([name]) => !agent.providers.some((p) => p.name === name))
        .map(([name, p]) => ({ type: "item", text: `${name.padEnd(10)} ${p.desc ?? ""}`, name, kind: "preset" })),
      { type: "header", text: "Other" },
      { type: "item", text: "Custom (manual config)", name: "__custom__", kind: "custom" },
    ]
    const se = await showPicker("Add Provider", entries)
    if (!se) return // Esc → 返回上级（openModelPicker 循环会重开主菜单）
    if (se.kind === "custom") {
      const name = await askQuestion("Enter provider name:")
      if (!name) return
      if (agent.providers.some((p) => p.name === name)) return
      const baseURL = (await askQuestion("Enter baseURL:")).replace(/\/+$/, "")
      if (!baseURL) return
      const format = await showPicker("API format", [
        { type: "item", text: "openai", name: "openai" },
        { type: "item", text: "anthropic", name: "anthropic" },
        { type: "item", text: "google", name: "google" },
      ])
      if (!format) return // Esc/取消 → 中止流程
      const cfg = { name, baseURL } // 2026-10-09 清除批：渠道条目不携 `model`（表单不设 model 输入件）
      if (format.name === "anthropic" || format.name === "google") cfg.format = format.name
      else if (format.name !== "openai") return // 防御：未知格式（理论不可达——picker 枚举）
      await persistRaw((raw) => { raw.providers ??= []; raw.providers.push(cfg) }) // D-F5a 先盘后存
      agent.providers.push(cfg)
      const key = await askQuestion(`Enter API key for ${name} (skip if none):`)
      if (key) await setProviderKey(name, key, { probe: false }) // 探统一在流尾（M9——精确一次）
      // #1027 走 proxy 问句（key 后、流尾探针前——写同一键 providers[].proxy；No/Esc ⇒ 零键零写）
      const route = await showPicker("Route this provider's model requests through the proxy", [
        { type: "item", text: "No (direct)", name: "no" },
        { type: "item", text: "Yes (proxy)", name: "yes" },
      ])
      if (route?.name === "yes") {
        await persistRaw((raw) => { // D-F5a 先盘后存（代理单键补丁——不取内存 providers 整数组）
          raw.providers ??= []
          const t = raw.providers.find((p) => p?.name === name)
          if (t) t.proxy = true
        })
        cfg.proxy = true // 会话内存镜像（cfg = agent.providers 内同一对象）
      }
      await probeChannelFlow(cfg, name) // M9 准入探（加渠道配置写入面；保存已落——不阻断）
      return
    }
    const preset = PRESETS[se.name]
    if (!preset || agent.providers.some((p) => p.name === se.name)) return
    const cfg = { name: se.name, baseURL: preset.baseURL } // 2026-10-09 清除批：渠道条目不携 `model`（零播种）
    // 2026-12-03 批（台账 #133）：模型语义参数不再是渠道属性——预设不再带 `thinking` ∥ `reasoningEffort`，
    // 本面也不再把它们写进条目（用户裁定「不应该有任何 provider 级别的模型参数」）。
    if (preset.chatPath) cfg.chatPath = preset.chatPath
    if (preset.format) cfg.format = preset.format
    await persistRaw((raw) => { raw.providers ??= []; raw.providers.push(cfg) }) // D-F5a 先盘后存
    agent.providers.push(cfg)
    const key = await askQuestion(`Enter API key for ${se.name} (skip if none):`)
    if (key) await setProviderKey(se.name, key, { probe: false }) // 探统一在流尾（M9——精确一次）
    // #1027 走 proxy 问句（key 后、流尾探针前——写同一键 providers[].proxy；No/Esc ⇒ 零键零写）
    const route = await showPicker("Route this provider's model requests through the proxy", [
      { type: "item", text: "No (direct)", name: "no" },
      { type: "item", text: "Yes (proxy)", name: "yes" },
    ])
    if (route?.name === "yes") {
      await persistRaw((raw) => { // D-F5a 先盘后存（代理单键补丁——不取内存 providers 整数组）
        raw.providers ??= []
        const t = raw.providers.find((p) => p?.name === se.name)
        if (t) t.proxy = true
      })
      cfg.proxy = true // 会话内存镜像（cfg = agent.providers 内同一对象）
    }
    await probeChannelFlow(cfg, se.name) // M9 准入探（加渠道配置写入面；保存已落——不阻断）
  }

  async function removeProviderFlow() {
    const candidates = agent.providers.filter((p) => p.name !== agent.activeProvider && !isDerivedProviderHidden(p)) // 派生无 key ⇒ 隐藏（TEAM.md §2.4）
    if (!candidates.length) return
    const se = await showPicker("Remove Provider", [
      { type: "header", text: "Select provider to remove" },
      ...candidates.map((p) => ({ type: "item", text: `${p.name} (${p.baseURL})`, name: p.name })),
    ])
    if (!se) return
    if (!(await confirmDelete(`Remove provider ${se.name}?`))) return
    await persistRaw((raw) => {
      raw.providers ??= []
      const idx = raw.providers.findIndex((p) => p?.name === se.name)
      if (idx !== -1) raw.providers.splice(idx, 1)
      // F-4 级联（IKCDMR——AC-4）：同盘清 consultModels/subagentModels/advisor.provider 悬挂引用
      cascadeRemoveProvider(raw, se.name)
    })
    agent.providers.splice(agent.providers.findIndex((p) => p.name === se.name), 1)
    // 会话内存镜像同清（agent.config = loadConfig 产物——consult/escalate 同会话读
    // agent.config.agent.*；merged.advisor 为 agent.advisor 的提升拷贝——双处清理）
    if (agent.config) {
      cascadeRemoveProvider(agent.config, se.name)
      if (agent.config.advisor?.provider === se.name) delete agent.config.advisor.provider
    }
  }

  /** 设 ∥ 改 API key。`providerName` 给了就跳过选渠道（名词优先：L1 选完渠道再进本流）。 */
  async function setKeyFlow(providerName = null) {
    let name = providerName
    if (!name) {
      const se = await showPicker("Configure API Key", [
        { type: "header", text: "Select provider" },
        ...agent.providers.filter((p) => !isDerivedProviderHidden(p)).map((p) => ({ type: "item", text: `${p.name} ${p.apiKey ? `(has key: ${maskKey(p.apiKey)})` : "(no key)"}`, name: p.name })),
      ])
      if (!se) return
      name = se.name
    }
    const key = await askQuestion(`Enter API key for ${name}:`)
    if (key) await setProviderKey(name, key)
  }

  /** 设 API key（可以来自渠道管理流 / 加渠道流内的 key 步）：写盘 + 内存镜像；
   *  M9：设 key 属配置写入面——默认探一次 `/models`（不阻断——key 已保存）；
   *  加渠道流内调用传 `{ probe: false }`（探由该流尾部统一执行——精确一次）。 */
  async function setProviderKey(name, key, { probe = true } = {}) {
    const target = agent.providers.find((p) => p.name === name)
    if (!target) return
    await persistRaw((raw) => {
      raw.providers ??= []
      const t = raw.providers.find((p) => p?.name === name)
      if (t) t.apiKey = key
    })
    target.apiKey = key
    if (name === agent.activeProvider) agent.provider.apiKey = key
    if (probe) await probeChannelFlow(target, name)
  }

  /** 设 ∥ 清渠道的 per-provider proxy 旗（`PROXY.md` §1：`providers[].proxy: true` ∧ `proxy.uri` 在案 ⇒ 该渠模型请求走代理；默认直连）。
   *  **三端同判据**：VSC `handleSetProviderProxy`（`true` 写 ∥ `false` 删键）、桌面 `provider:setProxy`（同形）——本流是 CLI 面。
   *  为何需要本流：`addProviderFlow` 只在**加渠道时**问一次，加完就再无入口改——用户要改只能删了重加。
   *  写面 = D-F5a 先盘后存（盘面 fresh raw 上单键补丁，不取内存 providers 整数组）；内存镜像就地改同一对象
   *  （`agent.provider = { ...target }` 是浅拷贝——整替换会失配）。 */
  async function setProviderProxyFlow(providerName = null) {
    let name = providerName
    if (!name) {
      const candidates = agent.providers.filter((p) => !isDerivedProviderHidden(p))
      if (!candidates.length) return
      const se = await showPicker("Set Provider Proxy", [
        { type: "header", text: "Select provider" },
        ...candidates.map((p) => ({
          type: "item",
          text: `${p.name} ${p.proxy === true ? "(proxy)" : "(direct)"}`,
          name: p.name,
        })),
      ])
      if (!se?.name) return // Esc
      name = se.name
    }
    const target = agent.providers.find((p) => p.name === name)
    if (!target) return
    const route = await showPicker(`Route ${name}'s model requests through the proxy`, [
      { type: "item", text: "No (direct)", name: "no" },
      { type: "item", text: "Yes (proxy)", name: "yes" },
    ])
    if (!route) return // Esc ⇒ 盘上零变
    const next = route.name === "yes"
    let diskMissing = false
    await persistRaw((raw) => {
      raw.providers ??= []
      const t = raw.providers.find((p) => p?.name === name)
      if (!t) { diskMissing = true; return }
      if (next) t.proxy = true
      else delete t.proxy // false ⇒ 删键（与 VSC ∥ 桌面同判据——不落 `proxy: false`）
    })
    if (diskMissing) {
      pushLine(`Provider "${name}" no longer exists in the config file — nothing saved`, C.error)
      return
    }
    // 内存镜像就地改（浅拷贝约束：`agent.provider` 是浅拷贝，整替换会失配）
    if (next) target.proxy = true
    else delete target.proxy
    // 派生值重算（**本流的关键一步**）：请求实际读的是 `provider.proxyUri`，不是 `provider.proxy`——
    // `proxy.mjs` 的 `injectProxy` 写 `p.proxyUri = p.proxy && uri ? uri : undefined`，
    // `provider/core.mjs` 发 `proxyFetch(url, opts, provider.proxyUri)`。只改旗不改派生值 = 本会话
    // 路由不变，而回显却说变了（开 ⇒ 说走了实际直连；关 ⇒ 说直连了实际还穿旧代理）。
    // uri 取盘面而非会话快照：`openModelPicker` 的 `reloadProviders` 只刷 providers，不刷 `config.proxy`。
    let uri
    try { uri = normalizeProxy(loadRaw()?.proxy)?.uri } catch { uri = agent.config?.proxy?.uri }
    const nextUri = next && uri ? uri : undefined
    target.proxyUri = nextUri
    if (name === agent.activeProvider && agent.provider) agent.provider.proxyUri = nextUri
    // 回显：代理旗生效还要求 `proxy.uri` 在案（`PROXY.md` §1）——只开旗不开 uri 是静默直连，必须点名
    pushLine(
      next
        ? (nextUri
          ? `Proxy enabled for ${name} (via ${nextUri})`
          : `Proxy enabled for ${name} — but no proxy URI is set; requests stay direct until you set one in /config → proxy`)
        : `Proxy disabled for ${name} (direct)`,
      next && !nextUri ? C.warn : C.tool,
    )
  }

  /** 设 ∥ 清渠道的 Google Search 接地旗（`providers[].grounding: true` ∧ 渠道 `format: "google"` ⇒ 该渠每轮请求带 `google_search` 内置工具；默认不发）。
   *  **三端同判据**：VSC 行面复选框、桌面 `provider:setGrounding`——本流是 CLI 面。
   *  写面同 `setProviderProxyFlow` 的 D-F5a 先盘后存：盘面 fresh raw 上单键补丁（`true` 写 ∥ `false` 删键），
   *  内存镜像就地改同一对象。接地无派生值（请求直接读 `provider.grounding`）。 */
  async function setProviderGroundingFlow(providerName = null) {
    let name = providerName
    if (!name) {
      const candidates = agent.providers.filter((p) => !isDerivedProviderHidden(p) && supportsGrounding(p))
      if (!candidates.length) {
        pushLine("No Google-format provider to configure — Google Search grounding is a Gemini built-in tool", C.warn)
        return
      }
      const se = await showPicker("Set Google Search Grounding", [
        { type: "header", text: "Select provider" },
        ...candidates.map((p) => ({
          type: "item",
          text: `${p.name} ${p.grounding === true ? "(grounding on)" : "(grounding off)"}`,
          name: p.name,
        })),
      ])
      if (!se?.name) return // Esc
      name = se.name
    }
    const target = agent.providers.find((p) => p.name === name)
    if (!target) return
    // 非 Google 格式即拒（与桌面 `provider:setGrounding` ∥ VSC `handleSetProviderGrounding` 同拒）：
    // 菜单入口已滤（只给 `supportsGrounding` 的行），这里是显式 providerName 径的防御面。
    if (!supportsGrounding(target)) {
      pushLine(`${name} is not a Google-format provider — Google Search grounding needs format "google"`, C.warn)
      return
    }
    const route = await showPicker(`Let ${name} search Google while it answers`, [
      { type: "item", text: "No", name: "no" },
      { type: "item", text: "Yes (billed per search query)", name: "yes" },
    ])
    if (!route) return // Esc ⇒ 盘上零变
    const next = route.name === "yes"
    let diskMissing = false
    let notGoogle = false
    await persistRaw((raw) => {
      raw.providers ??= []
      const t = raw.providers.find((p) => p?.name === name)
      if (!t) { diskMissing = true; return }
      // 落盘处再判（读写间隙内盘面若被改成非 Google 格式 ⇒ 不写并点名）。
      if (!supportsGrounding(t)) { notGoogle = true; return }
      if (next) t.grounding = true
      else delete t.grounding // false ⇒ 删键（与 VSC ∥ 桌面同判据——不落 `grounding: false`）
    })
    if (diskMissing) {
      pushLine(`Provider "${name}" no longer exists in the config file — nothing saved`, C.error)
      return
    }
    if (notGoogle) {
      pushLine(`${name} is not a Google-format provider — Google Search grounding needs format "google"`, C.warn)
      return
    }
    // 内存镜像就地改（浅拷贝约束：`agent.provider` 是浅拷贝，整替换会失配）
    if (next) target.grounding = true
    else delete target.grounding
    // 当前渠道对象是浅拷贝 ⇒ 同步镜像；否则本会话请求读不到新旗
    if (name === agent.activeProvider && agent.provider) {
      if (next) agent.provider.grounding = true
      else delete agent.provider.grounding
    }
    pushLine(
      next
        ? `Google Search grounding enabled for ${name} — every turn may issue searches (billed per query)`
        : `Google Search grounding disabled for ${name}`,
      C.tool,
    )
  }

  return { addProviderFlow, removeProviderFlow, setKeyFlow, setProviderKey, setProviderProxyFlow, setProviderGroundingFlow }
}

/** 接地只对 Google 格式渠道有意义（`google_search` 是 Gemini 服务端内置工具）；其它格式的服务端没有这个工具，
 *  给它们存旗只会得到一个永远不发出去的键。判据与核 `google.mjs` 的发送条件同源（`provider.grounding === true`）。 */
export function supportsGrounding(provider) {
  return provider?.format === "google"
}

/** F-4 (IKCDMR) 级联清理（删渠道共享写点）：raw/merged config 移除 name 渠道后清悬挂引用——
 *  agent.consultModels 条目 / agent.subagentModels 角色值（=== name 或 "name:…" 前缀——
 *  角色值是 "provider:model" | 裸渠道名（遗留值——清除批起解析层拒） | 裸模型名）/ agent.advisor.provider。
 *  纯 mutate（removeProviderFlow persistRaw 的 D-F5 新鲜 raw 上调用；agent.config 内存镜像
 *  子树与 raw.agent 同构可复用）。空数组/空对象键删除（规范形态）。 */
export function cascadeRemoveProvider(raw, name) {
  const a = raw?.agent
  if (!a || typeof a !== "object" || Array.isArray(a)) return
  if (Array.isArray(a.consultModels)) {
    const keep = a.consultModels.filter((m) => m?.provider !== name)
    if (keep.length) a.consultModels = keep
    else delete a.consultModels
  }
  if (a.subagentModels && typeof a.subagentModels === "object" && !Array.isArray(a.subagentModels)) {
    for (const role of Object.keys(a.subagentModels)) {
      const v = a.subagentModels[role]
      if (typeof v === "string" && (v === name || v.startsWith(`${name}:`))) delete a.subagentModels[role]
    }
    if (Object.keys(a.subagentModels).length === 0) delete a.subagentModels
  }
  if (a.advisor && typeof a.advisor === "object" && !Array.isArray(a.advisor) && a.advisor.provider === name) {
    delete a.advisor.provider
  }
}
