/**
 * settings-panel-write.mjs — ChatPanel 面板写面（MODEL-MERGE-SESSION 拆分产物）+
 * VSC 端写盘通道（W16：`$schema` 注入缝供值)。
 * 纯 Node——无 vscode import——单元测试可在 extension host 外运行。
 * 面板写面 = saveAgentSettingsFromPanel（`agent.*` 单写通道——载荷 `defaultModel` 支随设置面「默认模型」行撤场净删，消费面归零）+
 * saveShellSettingsFromPanel；
 * 会话选定写回单点 = carryoverDefaultModel（SESSION.md §6.21 判据句 6——选定实变 ⇒ defaultModel
 * 同拍写回；端侧契约 = WEBVIEW.md §4.10）；
 * 写盘通道 = `vscPersistRaw`（核 persistRaw + 本端 `$schema` 指针注入——CORE-UNIFICATION
 * §2.13.3 `opts.schema` 缝；本端直写面统一经此）。
 */
import { persistRaw, conflictError, loadRaw } from "@thincoder/core/config-io.mjs"
import { applyAdvisorEffort } from "@thincoder/core/think-off.mjs"
import { probeTargetOf } from "@thincoder/core/provider-flows.mjs"
import { sanitizeConsultModels } from "./presets.mjs"
import { probeChannelModels } from "@thincoder/core/provider/list-models.mjs"
import { overrideAdmissionIfHostBusy } from "./loop-sampler.mjs"
import { specForModel } from "../specs.mjs"
import { WORK_MODES } from "@thincoder/core/config-migrate.mjs"
// 计数值配置键的取值域谓词（单源 = 核 `window-policy.mjs` ∥ `CONTEXT-COMPACTION.md` §1 三端通道表）：
// 本端是纯 Node 档、已直引核模块，判定走同一份谓词——不在这里另写一个 if。
import { nonNegativeIntValue, positiveIntValue, resolveCompactThreshold } from "@thincoder/core/window-policy.mjs"
import { loadConfig } from "@thincoder/core/config.mjs"

/** VSC 端 `$schema` 指针（§2.5 #80 端差——本端写盘注入；CLI 不注入）。 */
export const VSC_CONFIG_SCHEMA = "https://thincoder.dev/schemas/config.json"

/** VSC 端写盘通道：核单一写盘执行体 + 本端 `$schema` 指针注入（CORE-UNIFICATION §2.13.3
 *  `opts.schema` 缝——未注入 ⇒ 无 `$schema` 键；注入 ⇒ 键在场且值 = 注入值）。
 *  本端各直写面（面板写面 / MCP 段 / 迁移写回 / eng 镜像）统一经此。 */
export function vscPersistRaw(mutate) {
  return persistRaw(mutate, { schema: VSC_CONFIG_SCHEMA })
}

/** 单写通道：agent.* 键合并语义 = config-io saveAgentSettings（delete on
 *  undefined/null/""/空对象）——同文件内联执行（一次落盘——防两次写间 mtime 窗）。 */
function applyAgentPatch(raw, patch) {
  raw.agent = raw.agent && typeof raw.agent === "object" ? raw.agent : {}
  for (const [k, v] of Object.entries(patch ?? {})) {
    if (v === undefined || v === null || v === "") delete raw.agent[k]
    else if (typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0) delete raw.agent[k]
    else raw.agent[k] = v
  }
}

/** M9：设默认模型的配置写入面——对复合渠道探一次 `GET /models`（复用 M1 实现）。
 *  本写面为同步契约（调用方不 await）→ 探针 fire-and-forget（内部全捕获，绝不 reject）；
 *  失败结果入准入展示态（providerStatus 行 `不可用` + 失败消息本体）——不阻断写；
 *  失败不缓存——下次配置动作重探。 */
function probeDefaultModelChannel(dm) {
  const value = typeof dm === "string" ? dm.trim() : ""
  const sep = value.indexOf(":")
  if (sep <= 0 || !value.slice(sep + 1)) return
  const name = value.slice(0, sep)
  void (async () => {
    const raw = loadRaw()
    const entry = (Array.isArray(raw.providers) ? raw.providers : []).find((p) => p?.name === name)
    if (!entry) return
    const r = await probeChannelModels(name, probeTargetOf(entry))
    // F-W19（`SETTINGS.md` §2.12）：宿主忙 = 端侧证据 ⇒ 覆盖核落账分类（`reason` 逐字不动）。
    // 写面同步契约零改——探针仍 fire-and-forget（本链已全兜底）。
    if (!r.ok) overrideAdmissionIfHostBusy(name, r.error)
  })().catch(() => { /* 探针绝不阻断写面 */ })
}

/** Panel persistence: build the agent.* patch from a webview payload (CLI-parity field names).
 *  语义 verbatim（单写通道——所有字段经一次 persistRaw——冲突提示同 saveAgentSettings）。 */
export function saveAgentSettingsFromPanel(payload) {
  // 非法 mode 整载荷零写；合法写入同时退役旧 engineering 布尔。
  if (payload.mode !== undefined && !WORK_MODES.includes(payload.mode)) return `Invalid agent.mode: ${JSON.stringify(payload.mode)}`
  const patch = {}
  if (payload.mode !== undefined) {
    patch.mode = payload.mode
    patch.engineering = undefined
  }
  if (payload.maxTurns != null) patch.maxTurns = Number(payload.maxTurns) || undefined
  if (payload.subagentTurns != null) patch.subagentTurns = Number(payload.subagentTurns) || undefined
  // "in payload" guards let explicit undefined (cleared field) flow through as deletion
  if ("subagentModel" in payload) patch.subagentModel = payload.subagentModel || undefined
  if ("subagentModels" in payload) {
    // Per-type overrides: only non-empty values kept; empty object deletes the whole key
    const m = {}
    for (const [role, v] of Object.entries(payload.subagentModels ?? {})) {
      if (v && typeof v === "string" && v.trim()) m[role] = v.trim()
    }
    patch.subagentModels = Object.keys(m).length > 0 ? m : undefined
  }
  // 两个计数值键（CONTEXT-COMPACTION.md §1 三端通道表 ∥ §2.2）：取值域 = 核谓词一问。
  // 空串 ∥ null = 删键（回缺省语义），合法值照写——0 写 0，不靠 falsy 巧合把它当未配置；
  // 其余 ⇒ 整载荷零写并回一句点名该键与规则的报文（先例 = 本函数对 `agent.mode` 非法值的零写）。
  for (const [field, key] of [["compactThreshold", "agent.compactThreshold"], ["keepToolTurns", "agent.keepToolTurns"]]) {
    const raw = payload[field]
    if (raw === undefined) continue
    const text = raw === null ? "" : typeof raw === "number" || typeof raw === "string" ? String(raw).trim() : null
    if (text === null) return `${key} must be a non-negative integer`
    if (text === "") { patch[field] = undefined; continue }
    const value = nonNegativeIntValue(text)
    if (value === null) return `${key} must be a non-negative integer`
    // ⑥（CONTEXT-COMPACTION.md §2.2）：显式压缩线高过当前输入上限 ⇒ 整载荷零写并点名上限。
    // 那条线永远不会触发（请求先撞 limit）——写下去等于把压缩关掉。判据 = 核 `resolveCompactThreshold`。
    if (field === "compactThreshold" && value > 0) {
      const over = resolveCompactThreshold(value, loadConfig().provider).overLimit
      if (over) return `${key} must be at most ${over.limit} (the input limit for the current window — a line above it never triggers)`
    }
    patch[field] = value
  }
  // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1）：值是正整数 K。空 control = 不回写；逐键非法 ⇒ 整载荷零写并点名该键（先例 = `agent.mode` 非法值的零写）。
  if ("contextCaps" in payload) {
    const caps = payload.contextCaps
    if (caps === null || caps === undefined) {
      patch.contextCaps = undefined
    } else if (typeof caps !== "object" || Array.isArray(caps)) {
      return "agent.contextCaps expects an object { tiny, normal, engineering } of positive integers in K"
    } else {
      // 键集闭集 = `WORK_MODES`：表外档名整载荷零写（与桌面端 `_checkContextCapsTable` 同判）。
      for (const key of Object.keys(caps)) {
        if (!WORK_MODES.includes(key)) return `agent.contextCaps.${key} must be a mode key (${WORK_MODES.join(" / ")})`
      }
      const clean = {}
      for (const key of WORK_MODES) {
        const raw = caps[key]
        if (raw === undefined || raw === null || raw === "") continue
        const value = positiveIntValue(raw)
        if (value === null) return `agent.contextCaps.${key} must be a positive integer K (e.g. 256 = 256K) — got ${JSON.stringify(raw)}`
        clean[key] = value
      }
      patch.contextCaps = clean
    }
  }
  if (payload.verifyGuard !== undefined) patch.verifyGuard = !!payload.verifyGuard
  if (payload.autoThink !== undefined) patch.autoThink = !!payload.autoThink // 显式布尔写（false 亦写——同 verifyGuard 式）
  // #1420 #1465（PROMPT-SYSTEM.md §6.24 §6.27）：注入开关三键——显式布尔写（false 亦写；默认 true）
  if (payload.injectProjectRules !== undefined) patch.injectProjectRules = !!payload.injectProjectRules
  if (payload.injectDocs !== undefined) patch.injectDocs = !!payload.injectDocs
  if (payload.injectMemories !== undefined) patch.injectMemories = !!payload.injectMemories
  // 规划步（CONFIG.md §5.7 / AGENT-LOOP.md §7.3）：enabled 与 intervalTurns 两键。
  // 空控件 = 不回写（键不落盘 = 缺省生效）。值域 = 核谓词 `positiveIntValue`，非正整 ⇒ 整载荷零写并点名该键。
  // 盘上 `false` 简写（=关）的播种不在这里做：`prev` 在写窗口内取（见下方 `vscPersistRaw`），两次读之间不丢对端写。
  if (payload.planningNextMoves !== undefined) {
    const pn = payload.planningNextMoves
    if (pn === null || typeof pn !== "object" || Array.isArray(pn)) {
      return "agent.planningNextMoves expects an object { enabled, intervalTurns }"
    }
    const fields = {}
    if (typeof pn.enabled === "boolean") fields.enabled = pn.enabled
    const rawTurns = typeof pn.intervalTurns === "number" || typeof pn.intervalTurns === "string" ? String(pn.intervalTurns).trim() : ""
    if (rawTurns !== "") {
      const turns = positiveIntValue(rawTurns)
      if (turns === null) return "agent.planningNextMoves.intervalTurns must be a positive integer"
      fields.intervalTurns = turns
    }
    patch.planningNextMoves = fields
  }
  if (payload.consultTurns != null) patch.consultTurns = Number(payload.consultTurns) || undefined
  if (payload.consultTimeoutMs != null) patch.consultTimeoutMs = Number(payload.consultTimeoutMs) || undefined
  // Consultation models (CONSULTATION.md): array of {provider, model}, ≤5, validated.
  // F-4 (IKCDMR)：写路径清洗对齐 CLI loadConfig 读规则（双端锁步——共享 config）——形状非法/
  // 未知渠道条目在保存时丢弃（面板 consult 行只可能引用已配置渠道——全悬挂保存 = 删键）。
  if (payload.consultModels !== undefined) {
    const arr = Array.isArray(payload.consultModels) ? payload.consultModels : []
    const raw = loadRaw()
    const names = (Array.isArray(raw.providers) ? raw.providers : []).map((p) => p?.name).filter(Boolean)
    const clean = sanitizeConsultModels(arr, names).keep
      .map((m) => ({
        provider: m.provider.trim(),
        model: m.model.trim(),
        ...(typeof m.effort === "string" && m.effort.trim() ? { effort: m.effort.trim() } : { effort: null }),
      }))
    patch.consultModels = clean.length > 0 ? clean : undefined
  }
  // §11.1/§11.2（R14/R13——POOL-CONFIG-UNIFIED 2026-09-09）：并发池三域容量（面板写
  // 同一键）。逐键正整数 ≥1；非法键丢弃（空对象/全非法 → 删整键——运行期回退默认
  // 4/4/4 + 文案）。
  if ("poolLimits" in payload) {
    const pl = {}
    for (const key of ["engCoder", "other", "advisor"]) {
      const v = payload.poolLimits?.[key]
      if (Number.isInteger(v) && v >= 1) pl[key] = v
    }
    patch.poolLimits = Object.keys(pl).length > 0 ? pl : undefined
  }
  if (payload.advisor !== undefined) {
    // Merge semantics (GitHub #3, 2026-08-29): the panel payload only carries the fields
    // the panel owns. A MISSING key backfills from config.json — the CLI may have written
    // advisor.provider/model/thinking/reasoningEffort that must survive a panel save
    // (the old "in"-guard merge treated a missing key as "don't merge", so
    // saveAgentSettings replaced the whole object and silently wiped them). An explicit
    // null / '' / undefined in the payload is a CLEARED field and deletes the key
    // (the webview sends null because postMessage JSON serialization drops undefined
    // keys — "slot missing" and "explicitly cleared" must stay distinguishable on the wire).
    // advisor.enabled is deprecated (2026-08-21) — never written (nor is guard — see below).
    const adv = payload.advisor ?? {}
    const current = loadRaw().agent?.advisor ?? {}
    // Seed from disk: every scalar/plain-object advisor key survives the merge.
    // Arrays (and functions, which JSON files can't have) are never written by either
    // side — don't resurrect them.
    // §15.4-5 null carve-out（只 `thinking` 一键）：该键的 `null` = **有意义值**（NF1 显式 off）——
    // 不穿透种子循环则下一次任意面板保存（恒携 advisor 载荷）就静默删掉 off 形；其余键维持
    // 「null = 清空、不复活」。
    const merged = {}
    for (const [k, v] of Object.entries(current)) {
      if (v === null && k !== "thinking") continue
      if (Array.isArray(v)) continue
      merged[k] = v
    }
    // Payload wins where it speaks (timeoutMs / reasoningEffort / provider / model).
    // `guard` is NOT a payload field on this face: the slot write path (`setSlotAdvisorGuard`)
    // is its only writer, so seed-loop survival above is the whole of its generic-save
    // treatment (a `null` on disk is a cleared field and stays absent — no `?? false` default).
    // timeoutMs passthrough (AGENT-PARAMS-TUNING, P4): the panel has no timeoutMs
    // input — an explicit valid payload value wins, otherwise the hand-written
    // config.json value survives a panel save (never silently dropped, never stored invalid).
    if (typeof adv.timeoutMs === "number" && adv.timeoutMs > 0) merged.timeoutMs = adv.timeoutMs
    if (!Number.isFinite(merged.timeoutMs) || merged.timeoutMs <= 0) delete merged.timeoutMs
    // §15.4-6（台账 #331——死键接线）：写键 = `advisor.reasoningEffort`（单源 = 核读取键
    // `resolveAdvisorProvider`——as-of 本批实施，与 CLI `/advisor` 菜单同键）。三态写语义
    // = **核单源** `applyAdvisorEffort`（B10 S11 上提：none ⇒ 族别 off 形 + 删键；档 ⇒ 字面值 + 清 off 形
    // 残记；空 ⇒ 删键 + 清 off 形残记 —— 桌面主侧同引，跨端零副本）。spec 取形源 = payload 内 `adv.model`
    // （off 档只在 select 已渲染时可达 ⇒ spec 可解；未给名 ⇒ 查表兜底 DEFAULT_SPEC）。
    if ("reasoningEffort" in adv) {
      applyAdvisorEffort(merged, adv.reasoningEffort, specForModel(adv.model ?? ""))
    }
    // legacy `advisor.effort`（写而无人读的死键）——保存即删，不迁移值（静默激活历史死值）、不复活。
    delete merged.effort
    for (const key of ["provider", "model"]) {
      if (key in adv) {
        if (typeof adv[key] === "string" && adv[key].trim()) merged[key] = adv[key].trim()
        else delete merged[key] // explicit null / '' / undefined = CLEARED slot
      }
    }
    delete merged.enabled // deprecated 2026-08-21 — never resurrect a stale key
    patch.advisor = merged
  }
  const r = vscPersistRaw((raw) => {
    // 规划步单键播种（评审 R1 🔵 #4；与 #57 的 R1 同类路径）：盘上 `false` 简写 = 关。prev 在写窗口内取，两次读之间不丢对端写；整对象覆盖会顶掉 enabled 标记。
    if (patch.planningNextMoves !== undefined) {
      const current = raw.agent?.planningNextMoves
      const prev = current === false ? { enabled: false } : current && typeof current === "object" && !Array.isArray(current) ? current : {}
      applyAgentPatch(raw, { ...patch, planningNextMoves: { ...prev, ...patch.planningNextMoves } })
      return
    }
    applyAgentPatch(raw, patch)
  })
  return conflictError(r)
}

/** Persist shell setting from the panel. value: string path/command, '' or null = system default.
 *  F5b 冲突提示同 saveAgentSettings。 */
export function saveShellSettingsFromPanel(value) {
  const v = typeof value === "string" ? value.trim() : ""
  const r = vscPersistRaw((raw) => {
    if (!v) delete raw.shell
    else raw.shell = v
  })
  return conflictError(r)
}

/** 会话选定写回单点（VSC 端；判据单源 = SESSION.md §6.21 判据句 6；端侧契约 = WEBVIEW.md §4.10）。
 *  门内聚于本单点（KD-883-1——call-site 零判据、零复合串）：
 *  ① 槽面实变门：slotBefore 复合串 = 选定复合 ⇒ 零写（回声 ∕ 重选——系统同步不劫持全局默认）；
 *  ② 播种回声门：槽基线档缺 ∧ 选定复合命中宿主簿记（`lastPushedPrefs` = 最近下发 prefs 复合——
 *     推送点 `settings.mjs` 记录）⇒ 零写回（boot 播种自动回写不劫持全局默认）；
 *  ③ 等值门：现值 `loadRaw().defaultModel` 同串 ⇒ 零写（防盘面抖动 ∥ 探针空转）。
 *  写经 `vscPersistRaw`（`$schema` 注入保持）；写后探复用 `probeDefaultModelChannel`（M9 同律）；
 *  失败不反扑槽写、绝不抛出——畸形档 ∥ 写错误 ⇒ `{ ok:false, reason }`。返回 `{ ok:true, written:boolean }`。 */
export function carryoverDefaultModel({ provider, model, slotBefore = null, lastPushedPrefs = null } = {}) {
  const composite = compositeOf(provider, model)
  if (composite === null) return { ok: false, reason: "invalid model reference — expected provider:model" }
  try {
    const before = compositeOf(slotBefore?.activeProvider, slotBefore?.activeModel)
    if (before === composite) return { ok: true, written: false } // ① 槽面实变门（档缺 ⇒ null ⇒ 判真）
    if (before === null && lastPushedPrefs === composite) return { ok: true, written: false } // ② 播种回声门
    if (loadRaw().defaultModel === composite) return { ok: true, written: false } // ③ 等值门
    const r = vscPersistRaw((raw) => { raw.defaultModel = composite })
    if (!r.ok) return { ok: false, reason: r.reason }
    probeDefaultModelChannel(composite)
    return { ok: true, written: true }
  } catch (error) {
    return { ok: false, reason: error?.message ?? String(error) }
  }
}

/** 复合串（比较单元构造单源——首冒号分割语义 = parseModelRef 同族）：双段非空 ⇒
 *  "provider:model"；档缺 ∕ 半缺 ⇒ null（无基线——不参与相等判定）。 */
function compositeOf(provider, model) {
  const p = typeof provider === "string" && provider ? provider : null
  const m = typeof model === "string" && model ? model : null
  return p && m ? `${p}:${m}` : null
}
