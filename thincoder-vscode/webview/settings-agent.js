/**
 * settings-agent.js — agent + consult/advisor cards (split out of settings.js):
 * card HTML, CHANGE-TO-SAVE payload building and binding.
 */
import { escHtml } from "./ui.js"
import { t } from "./i18n.js"
import { SS, effortSelectView, advisorEffortCurrent, advisorEffortPayloadValue } from "./settings-state.js"
import { readConsultRowsFromDom, collectConsultRows, mountModelMenus, bindConsultRows } from "./settings-models.js"

/** Agent card HTML (run parameters + subagent model assignments). */
export function agentCardHtml() {
  let html = ""
  // ─── Agent card (run parameters + subagent model assignments) ───
  const as = SS.agentSettings || {}
  html += `<section class="settings-card"><h4 class="settings-card-title">${t("settings.agentSection")}</h4><div class="settings-card-body">`
  const defaultMode = ["tiny", "normal", "engineering"].includes(as.defaultMode) ? as.defaultMode : "normal"
  html += `<div class="key-field"><label title="${t("settings.agent.modeHelp")}">${t("settings.agent.mode")}</label><select id="ag-mode">${["tiny", "normal", "engineering"].map((mode) => `<option value="${mode}" ${defaultMode === mode ? "selected" : ""}>${t(`settings.agent.mode${mode[0].toUpperCase()}${mode.slice(1)}`)}</option>`).join("")}</select></div>`
  html += `<div class="key-field"><label title="${t("settings.maxTurnsHelp")}">${t("settings.maxTurns")}</label><input id="ag-maxturns" type="number" min="1" value="${as.maxTurns ?? 200}"></div>`
  html += `<div class="key-field"><label title="${t("settings.subagentTurnsHelp")}">${t("settings.subagentTurns")}</label><input id="ag-subturns" type="number" min="1" value="${as.subagentTurns ?? 100}"></div>`
  // §11.1/§11.2（R14/R13——POOL-CONFIG-UNIFIED 2026-09-09）：并发池三域容量
  // （eng-coder/other/advisor——默认 4/4/4——面板逐键回退 ?? 4）
  const pool = as.poolLimits || {}
  html += `<div class="key-field"><label title="${t("settings.poolEngHelp")}">${t("settings.poolEng")}</label><input id="ag-pool-engcoder" type="number" min="1" value="${pool.engCoder ?? 4}"></div>`
  html += `<div class="key-field"><label title="${t("settings.poolOtherHelp")}">${t("settings.poolOther")}</label><input id="ag-pool-other" type="number" min="1" value="${pool.other ?? 4}"></div>`
  html += `<div class="key-field"><label title="${t("settings.poolAdvisorHelp")}">${t("settings.poolAdvisor")}</label><input id="ag-pool-advisor" type="number" min="1" value="${pool.advisor ?? 4}"></div>`
  html += `<div class="key-field"><label title="${t("settings.compactThresholdHelp")}">${t("settings.compactThreshold")}</label><input id="ag-compact" type="number" min="0" step="1" placeholder="auto" value="${as.compactThreshold ?? ""}"></div>`
   // 保留窗宽（CONTEXT-COMPACTION.md §1「保留窗与跨轮清理」）：0 ∥ 留空 = 全部轮次保留。
   // 取值域判定在扩展侧写面（`saveAgentSettingsFromPanel` 拿核谓词判）——本档只采集，不判规则。
   // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1 / CONFIG.md §5.6）：单位 K，缺省 512 / 1024 / 1024。
  // 本档只采集原始文本，值域判在写面（`positiveIntValue`）——采集层折成 null 会把用户手写的键当「没填」删掉。
  // 缺省值不在这里抄第二份：快照恒交三键整表，缺键即空控件（禁假造）。
  const caps = as.contextCaps || {}
  html += `<div class="key-field"><label title="${t("settings.contextCapsHelp")}">${t("settings.contextCapsTiny")}</label><input id="ag-cap-tiny" type="number" min="1" step="1" value="${caps.tiny ?? ""}"></div>`
  html += `<div class="key-field"><label title="${t("settings.contextCapsHelp")}">${t("settings.contextCapsNormal")}</label><input id="ag-cap-normal" type="number" min="1" step="1" value="${caps.normal ?? ""}"></div>`
  html += `<div class="key-field"><label title="${t("settings.contextCapsHelp")}">${t("settings.contextCapsEngineering")}</label><input id="ag-cap-eng" type="number" min="1" step="1" value="${caps.engineering ?? ""}"></div>`
  html += `<div class="key-field"><label title="${t("settings.keepToolTurns")}">${t("settings.keepToolTurns")}</label><input id="ag-keeptoolturns" type="number" min="0" step="1" value="${as.keepToolTurns ?? ""}"></div>`
  html += `<label class="switch" title="${t("settings.verifyGuardHelp")}"><input type="checkbox" id="ag-verifyguard" ${as.verifyGuard ? "checked" : ""}> ${t("settings.verifyGuard")}</label>`
  // #17：autoThink 档位开关（verifyGuard 后位；两态 = `SS.agentSettings.autoThink` 驱动——键面 ∕ 控型与桌面同）
  html += `<label class="switch"><input type="checkbox" id="ag-autothink" ${as.autoThink ? "checked" : ""}> ${t("settings.agent.autoThink")}</label>`
  // #1420 #1465 注入开关（PROMPT-SYSTEM.md §6.24 §6.27——全局；默认开 ⇒ 判勾 `!== false`）
  html += `<label class="switch" title="${t("settings.injectProjectRulesHelp")}"><input type="checkbox" id="ag-injectprojectrules" ${as.injectProjectRules !== false ? "checked" : ""}> ${t("settings.injectProjectRules")}</label>`
  html += `<label class="switch" title="${t("settings.injectDocsHelp")}"><input type="checkbox" id="ag-injectdocs" ${as.injectDocs !== false ? "checked" : ""}> ${t("settings.injectDocs")}</label>`
  html += `<label class="switch" title="${t("settings.injectMemoriesHelp")}"><input type="checkbox" id="ag-injectmemories" ${as.injectMemories !== false ? "checked" : ""}> ${t("settings.injectMemories")}</label>`
  // 规划步（CONFIG.md §5.7）：总开关 + 节拍两控件。勾选态判据与运行同向：`enabled !== true` 即不跑。
  html += `<label class="switch" title="${t("settings.planningNextMovesHelp")}"><input type="checkbox" id="ag-planning" ${as.planningNextMoves?.enabled === true ? "checked" : ""}> ${t("settings.planningNextMoves")}</label>`
  html += `<div class="key-field"><label title="${t("settings.planningIntervalTurnsHelp")}">${t("settings.planningIntervalTurns")}</label><input id="ag-planning-interval" type="number" min="1" step="1" value="${as.planningNextMoves?.intervalTurns ?? 4}"></div>`
  html += `<div class="settings-subtitle">${t("settings.submodelSection")}</div>`
  html += `<div class="key-field"><label title="${t("settings.submodelHelp")}">${t("settings.submodelGlobal")}</label><span id="submodel-slot-global" class="submodel-slot" data-value="${escHtml(as.subagentModel || "")}"></span></div>`
  html += `${["explore", "plan", "coder", "eng-coder", "eng-designer"].map((role) => `
    <div class="key-field"><label title="${t("settings.submodelHelp")}">${role}</label><span id="submodel-slot-${role}" class="submodel-slot" data-value="${escHtml(as.subagentModels?.[role] || "")}"></span></div>`).join("")}`
  html += `</div></section>`
  return html
}

/** Consult & Advisor card HTML. */
export function consultAdvisorCardHtml() {
  let html = ""
  // ─── Consult & Advisor card ───
  const as = SS.agentSettings || {}
  const adv = as.advisor || {}
  html += `<section class="settings-card"><h4 class="settings-card-title">${t("settings.consultAdvisorSection")}</h4><div class="settings-card-body">`
  html += `<div class="settings-subtitle" title="${t("settings.consultHelp")}">${t("settings.consultSection")}</div>`
  html += `<div id="consult-rows">`
  const liveRows = readConsultRowsFromDom()
  const consultRows = liveRows.length > 0 ? liveRows
    : (Array.isArray(as.consultModels) ? as.consultModels : [])
  for (const cm of consultRows) {
    const effortView = effortSelectView(cm?.model, cm?.effort)
    html += `<div class="key-field consult-row" data-provider="${escHtml(cm?.provider || "")}" data-model="${escHtml(cm?.model || "")}">`
    html += `<span class="consult-model-slot"></span>`
    html += effortView ? `<select class="consult-effort">${effortView.levels.map((e) => `<option value="${escHtml(e)}" ${effortView.selected === e ? "selected" : ""}>${escHtml(e)}</option>`).join("")}</select>` : ""
    html += `<button class="consult-del" title="${t("settings.consultRemove")}">✕</button></div>`
  }
  html += `</div>`
  html += `<div id="consult-status" class="consult-status">${Array.isArray(as.consultModels) && as.consultModels.length > 0 ? t("settings.consultActive", { n: as.consultModels.length }) : t("settings.consultInactive")}</div>`
  html += `<div id="agent-saved-badge" class="agent-saved-badge"></div>`
  html += `<button id="consult-add" class="key-btn" style="margin-top:4px">${t("settings.consultAdd")}</button>`
  html += `<div class="settings-subtitle">${t("settings.advisorSection")}</div>`
  html += `<label class="switch" title="${t("settings.advisorGuardHelp")}"><input type="checkbox" id="adv-guard" ${adv.guard === true ? "checked" : ""}> ${t("settings.advisorGuard")}</label>`
  const advProvider = adv.provider || ""
  html += `<div class="key-field"><label title="${t("settings.advisorProviderHelp")}">${t("settings.advisorProvider")}</label><span id="adv-model-slot" class="adv-model-slot" data-provider="${escHtml(advProvider)}" data-model="${escHtml(adv.model || "")}"></span></div>`
  {
    // 读面（读面优先级单源 = §15.4-4）：`thinking` off 形 ⇒ 预选 `none` > `reasoningEffort` > legacy `effort`
    // > 「—」——旧 `effort` 键只作读回兜底（保存即删，写面见 `settings-panel-write.mjs`）。
    const advEffortView = effortSelectView(adv.model, advisorEffortCurrent(adv))
    if (advEffortView) html += `<div class="key-field"><label title="${t("settings.advisorEffortHelp")}">${t("settings.advisorEffort")}</label><select id="adv-effort">${advEffortView.levels.map((e) => `<option value="${escHtml(e)}" ${advEffortView.selected === e ? "selected" : ""}>${escHtml(e)}</option>`).join("")}</select></div>`
  }
  html += `<div class="settings-subtitle">${t("settings.consultBudgetSection")}</div>`
  html += `<div class="key-field"><label title="${t("settings.consultTurnsHelp")}">${t("settings.consultTurns")}</label><input id="consult-turns" type="number" min="1" value="${as.consultTurns ?? 40}"></div>`
  html += `<div class="key-field"><label title="${t("settings.consultTimeoutHelp")}">${t("settings.consultTimeout")}</label><input id="consult-timeout" type="number" min="1" value="${Math.round((as.consultTimeoutMs ?? 600000) / 60000)}"></div>`
  html += `</div></section>`
  return html
}

/** Bind the agent/consult/advisor controls: CHANGE-TO-SAVE (no submit button), then
 *  mount model-menu triggers into their slots + wire consult interactions. */
export function bindAgentControls() {
  // Agent/Advisor/Consult settings: CHANGE-TO-SAVE (no submit button).
  // Every control mutates → saveAgentSettings immediately (local config write, no debounce).
  const agCard = document.getElementById("ag-maxturns")?.closest(".settings-card")
  const buildAgentPayload = () => {
    const get = (id) => document.getElementById(id)?.value?.trim()
    const chk = (id) => document.getElementById(id)?.checked ?? false
    const compactRaw = get("ag-compact")
    // 保留窗宽：空串 ⇒ "" 原样上送（写面据它删键——回「全部保留」）；0 照送 "0"（falsy 巧合不当未配置）
    const keepRaw = get("ag-keeptoolturns")
    const advEffortEl = document.getElementById("adv-effort") // select 未渲染 ⇒ null（载荷不发该字段）
    const subModels = {}
    for (const role of ["explore", "plan", "coder", "eng-coder", "eng-designer"]) {
      const v = document.getElementById(`submodel-slot-${role}`)?.dataset.value || ""
      if (v) subModels[role] = v
    }
    const models = collectConsultRows()
    return {
      settings: {
        mode: get("ag-mode") || undefined,
        maxTurns: get("ag-maxturns") || undefined,
        subagentTurns: get("ag-subturns") || undefined,
        // §11.1/§11.2（R14/R13——POOL-CONFIG-UNIFIED 2026-09-09）：并发池三域容量——
        // null（未填/清空）→ 删键（回退默认 4/4/4）
        poolLimits: (() => {
          const eng = get("ag-pool-engcoder")
          const other = get("ag-pool-other")
          const adv = get("ag-pool-advisor")
          const pl = {}
          const n = (v) => { const x = Number(v); return Number.isInteger(x) && x >= 1 ? x : null }
          const en = n(eng)
          const ot = n(other)
          const ad = n(adv)
          if (en !== null) pl.engCoder = en
          if (ot !== null) pl.other = ot
          if (ad !== null) pl.advisor = ad
          return Object.keys(pl).length > 0 ? pl : null
        })(),
        // 档位上下文上限（CONTEXT-COMPACTION.md §2.1）：采集层只做一件事 —— 控件空则 omit（键不落盘 = 缺省生效）；
        // **非空原值上送**（数字或原串），值域与拒绝句全交给写面 `saveAgentSettingsFromPanel` 的 `positiveIntValue` 判。
        // 不在这里折成 null：折掉的话，0 / 1.5 / "1e3" 会被当成「未填」而静默删键，用户手写的 128 就没了。
        contextCaps: (() => {
          const cap = {}
          const put = (key, id) => { const raw = document.getElementById(id)?.value?.trim(); if (raw === undefined || raw === "") return; cap[key] = raw }
          put("tiny", "ag-cap-tiny")
          put("normal", "ag-cap-normal")
          put("engineering", "ag-cap-eng")
          return Object.keys(cap).length > 0 ? cap : null
        })(),
        // null (not undefined): postMessage JSON-serializes and DROPS undefined keys — a
        // cleared value must reach the extension as an explicit null to delete it. Same
        // rule for the advisor slots below: config-io now BACKFILLS missing advisor keys
        // from disk (GitHub #3), so a dropped key would silently resurrect the old value.
        subagentModel: document.getElementById("submodel-slot-global")?.dataset.value || null,
        subagentModels: subModels,
        compactThreshold: compactRaw === "" ? "" : (compactRaw || undefined),
        keepToolTurns: keepRaw === "" ? "" : (keepRaw || undefined),
        consultTurns: get("consult-turns") || undefined,
        consultTimeoutMs: (() => { const m = get("consult-timeout"); return m ? String(Math.round(Number(m) * 60000)) : undefined })(),
        verifyGuard: chk("ag-verifyguard"),
        autoThink: chk("ag-autothink"),
        // #1420 #1465 注入开关（恒携布尔——默认开）
        injectProjectRules: chk("ag-injectprojectrules"),
        injectDocs: chk("ag-injectdocs"),
        injectMemories: chk("ag-injectmemories"),
        // 规划步（CONFIG.md §5.7）：enabled 显式布尔；intervalTurns 采集原串，空串 = 不回写，值域由写面 `positiveIntValue` 判。
        planningNextMoves: {
          enabled: chk("ag-planning"),
          intervalTurns: get("ag-planning-interval") ?? "",
        },
        advisor: {
          // null (not undefined) for empty slots: JSON serialization drops undefined
          // keys, so "slot missing" and "explicitly cleared" would arrive identical —
          // missing now BACKFILLS from config.json (GitHub #3), only null clears.
          provider: document.getElementById("adv-model-slot")?.dataset.provider || null,
          model: document.getElementById("adv-model-slot")?.dataset.model || null,
          // §15.4-6 / §2.13：写键 = `advisor.reasoningEffort`（单源 = 核读取键；旧 `effort` 键退场——写面删）。
          // 三态：「—」/ 空 ⇒ null（写面删键，不动 thinking）/ `none`（关思考）原样上送（写面按族取 off 形）/
          // 其余档 = 字面值。select 未渲染（枚举空）⇒ **不发**该字段（缺席 ≠ 清空——手写键存活）。
          ...(advEffortEl ? { reasoningEffort: advisorEffortPayloadValue(advEffortEl.value) } : {}),
        },
        consultModels: models,
      },
    }
  }
  // Direct save on change — the payload writes a few KB to config.json (local IO);
  // change events fire once per completed interaction, so no debounce is needed.
  // The consult-echo race is handled by the shadow merge below, not by timing.
  // P2-3（#677 I15）：差异提交——change 只发被编辑控件所属字段（未编辑字段不入载荷 ⇒ 默认值不物化）；
  // `fields === null`（无主控件路径）⇒ 全量兜底；池 ∕ 槽 ∕ consult 组 = 其载荷字段（写面原子单位）。
  const EDIT_FIELDS = {
    "ag-mode": ["mode"],
    "ag-maxturns": ["maxTurns"], "ag-subturns": ["subagentTurns"], "ag-compact": ["compactThreshold"],
     "ag-keeptoolturns": ["keepToolTurns"],
    "ag-verifyguard": ["verifyGuard"], "ag-autothink": ["autoThink"], "ag-pool-engcoder": ["poolLimits"],
    "ag-injectprojectrules": ["injectProjectRules"],
    "ag-injectdocs": ["injectDocs"], "ag-injectmemories": ["injectMemories"],
    // 规划步两控件（CONFIG.md §5.7）：同类字段组提交 —— 只发 `planningNextMoves` 这一组。
    "ag-planning": ["planningNextMoves"], "ag-planning-interval": ["planningNextMoves"],
    "ag-pool-other": ["poolLimits"], "ag-pool-advisor": ["poolLimits"],
    // 档位上下文上限三键（CONTEXT-COMPACTION.md §2.1）：改动只发该组字段（buildAgentPayload 已收三键）。
    "ag-cap-tiny": ["contextCaps"], "ag-cap-normal": ["contextCaps"], "ag-cap-eng": ["contextCaps"],
    "consult-turns": ["consultTurns"], "consult-timeout": ["consultTimeoutMs"], "adv-effort": ["advisor"],
  }
  const SLOT_FIELDS = ["subagentModel", "subagentModels", "advisor", "consultModels"]
  const autoSaveAgent = (fields = null) => {
    try {
      const { settings } = buildAgentPayload()
      const send = fields === null ? settings : Object.fromEntries(fields.map((f) => [f, settings[f]]))
      // Optimistic merge: the shadow IS what we just saved — merge the whole payload so
      // push echoes and later rebuilds never resurrect a value the user just cleared.
      SS.agentSettings = { ...(SS.agentSettings || {}), ...send }
      window._vscode.postMessage({ type: "saveAgentSettings", settings: send })
      // The status line renders once at panel build; the panel no longer rebuilds on push
      // (by design) — sync it here so adding the first consult model flips OFF → active.
      const status = document.getElementById("consult-status")
      if (status) {
        const n = SS.agentSettings?.consultModels?.length ?? 0
        status.textContent = n > 0 ? t("settings.consultActive", { n }) : t("settings.consultInactive")
      }
      const badge = document.getElementById("agent-saved-badge")
      if (badge) { badge.textContent = t("settings.autoSaved"); badge.classList.add("visible"); setTimeout(() => badge.classList.remove("visible"), 1200) }
    } catch (e) { console.error("[settings] agent auto-save failed:", e) }
  }
  agCard.querySelectorAll("input, select").forEach((el) => el.addEventListener("change", (ev) => autoSaveAgent(EDIT_FIELDS[ev.target.id] ?? null)))
  // Consult & Advisor is a SEPARATE card since the reorg — its static controls live outside
  // agCard and must be bound explicitly. Consult rows and the advisor model slot already save
  // via fireAgentSave/consult-rows-changed, so only these two need the generic save binding here.
  for (const id of ["consult-turns", "consult-timeout"]) {
    document.getElementById(id)?.addEventListener("change", () => autoSaveAgent(EDIT_FIELDS[id] ?? null))
  }
  // adv-guard is NOT part of the generic agent save: its value is a session-slot flag, not a
  // config field — it posts its own message instead (`setAdvisorGuard` = slot write + push).
  document.getElementById("adv-guard")?.addEventListener("change", (e) => {
    window._vscode.postMessage({ type: "setAdvisorGuard", value: !!e.target.checked })
  })
  // 交付评审 🔴（GitHub #3 batch, 2026-08-29）：静态渲染的 effort select（adv-effort + 各
  // consult 行的 .consult-effort）由 innerHTML 生成、不在上面任何绑定路径里——只有 model
  // pick 后 refreshAdvisorEffort/refreshRowEffort 替换出的 select 才带监听。用户只改档位
  // 不碰 model → 静默不保存（split 遗留的同类断链）。绑定 build 时存在的
  // 全部 effort select；替换件自带监听，这里不会重复。
  document.getElementById("adv-effort")?.addEventListener("change", () => autoSaveAgent(EDIT_FIELDS["adv-effort"]))
  document.querySelectorAll("#consult-rows .consult-effort").forEach((el) => el.addEventListener("change", () => autoSaveAgent(["consultModels"])))
  document.getElementById("consult-rows")?.addEventListener("consult-rows-changed", () => autoSaveAgent(SLOT_FIELDS))
  // Mount model-menu triggers into their slots + wire consult interactions
  try { mountModelMenus(); bindConsultRows() } catch (e) { console.error("[settings] model-menu mount failed:", e) }
}

export function updateAgentSettings(settings) {
  SS.agentSettings = { ...(SS.agentSettings || {}), ...settings }
}
