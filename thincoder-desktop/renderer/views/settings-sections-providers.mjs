/**
 * settings-sections-providers.mjs — 设置面渠道段体 + 渠道行族（D37 · 设置面样式收正批 · 2026-10-02 · 台账 #812；
 * **先拆后改**：渠道族自 `renderer/views/settings-sections.mjs` 命名面出档 —— 本档 = 单一 owner，
 * 原档 re-export ⇒ 分派面零改）。
 *
 * 行形（单源 = `docs/desktop/design/PROJECT.md` §2 KD-66 ∥ `docs/desktop/design/UI.md` §1
 * 「本批注（设置面样式收正 · D37 · 2026-10-02）」项 2；值源 = VSC 实读
 * `updateProviderStatus`）：
 *  ① **两行卡**（`[data-provider]` 行根纵排）：**主行**（`.settings-row-main`）= 名 + 钥面（masked ∥ 未设词）+ 已声明上下文回显 +
 *     当前标 + 动作簇（修改 ∥ ✕ 删钥 ∥ **`Context…` 上下文 ∥ 校验 ∥ 移除名 —— 五件、序恒定 = 现盘序**）；**副行**（`.settings-row-sub`）
 *     = `baseURL`（2026-10-09 清除批：渠道条目不携模型——原 `模型 · baseURL` 两段式收为单段）+ 不可用标 + 行尾代理开关；**第三行**（条件）=
 *     不可用原因句（`!hostBusy` 时 —— S3 分档保持；锚 `[data-unavailable-reason]`）。
 *  ② **编辑态**（钥行编辑中，`deps.edit` = 本行名）= 主行换形：名 + 钥面 + 输入（伸缩）+ 存 ∥ 消；
 *     代理 ∥ 移除 ∥ 校验暂撤（取消即回 —— 沿既有 `providerRowNode` 换形；输入种子 = `deps.keyDraft`）。
 * ③ **校验反馈就地化（轮六 · 2026-10-02 · 轻通道 · 台账 #819）**：`verify` 结果携行名（`name`）——匹配行 ⇒ **本行呈现**
 *    （校验按钮态短形（`okShort` ∥ `failShort`）+ 结果明细行 = `verifyNode` 形）；段末仅作**无行渲出结果**回退（名不在列表 ∥ kind 表外——向导径等）。
 * **首启保存面收正批（2026-10-11 · 台账 #1278）**：`verifyNode` 出导出面 —— 向导步 1 校验明细行**同源复用**（`views/onboarding.mjs`，
 *    非复制）；`fallbackVerifyNode` 仅供段末回退（无行域绑定 —— 向导径不用）。零行为改。
 * 段内按钮（锚名 ∕ 可及名 ∕ 词面三处同源；缺 handler ⇒ `wire` 落 `disabled` —— 诚实非死控）。
 * **三端对齐批增（2026-10-07 · 台账 #1027–#1029 · KD-75 ②）**：段体 = 行族 + 校验回退 + **添加钮**（词键新
 * `settings.addProvider`；原两形常显表单退场 ⇒ 添加入口 = `settings:addProvider` 开专用弹窗）；单表改供
 * **添加弹窗体**（`providerAddBody` —— 形状 ∥ 暂存值 ∥ 候选三源同住 `providers` 切片；`views/settings.mjs`
 * `providerAdd` 支消费）。
 * 纪律：零 DOM（描述符树）；文案一律经 `t()`；零 `node:` ∕ 零裸包 ∕ 零 `store.mjs` import；新增词键仅同域内增（轮六 2 键：`okShort` ∥ `failShort`；三端对齐批 1 键：`addProvider`；上下文写面批 6 键：`context*`；Google 搜索接地批 2 键：`groundingRow` ∥ `groundingRowTitle`——字面登记 = `renderer/i18n-settings.mjs`）。
 * **上下文写面批（2026-10-23 · 台账 #1739 · `PROVIDER.md` §6.15「写面」）**：渠道行增 `Context…` 钮 + 卡面上下文回显
 * （父裁：逐条 `模型: NK`；单条即 `NK`；无声明 ⇒ `未声明`——**不显示 `providerSpec().context`**：渠道粒度没有模型窗口）；
 * 弹窗体 = `providerContextBody`（渠道行已定 → 模型 → K 值；空值 = 清除）。候选源 = 渲染面既有
 * `settings.model.models` 切片（零新增请求——父裁 A）；该渠无候选 ⇒ 手填模型 ID（`contextNoCandidates` 词）。
 * **Google 搜索接地批（2026-12-01）**：Google 格式渠道行尾增「Google 搜索接地」复选（`groundingNode`——仅
 * `row.format === "google"` 渲出；缺 handler ⇒ `disabled`，与 `proxyNode` 同形）；写面 = `provider:setGrounding`
 * （`true` 写 ∥ `false` 删键；三端同判据，发送面单源 = 核 `google.mjs` `provider.grounding === true`）。
 */
import { t } from "../i18n.mjs"
import { wire } from "./chat-tool.mjs"

/** 列表切片：缺 / 非数组 ⇒ 空表（零节点 —— 禁假数据）。 */
const listOf = (value) => (Array.isArray(value) ? value : [])

/** 键面回显：已配 ⇒ 遮罩值（主侧出口直传，**明文零下发**）；未配 ⇒ 无密钥词。 */
function keyFaceNode(row) {
  const word = row.hasKey === true ? String(row.maskedKey ?? "") : t("settings.providers.noKey")
  return { tag: "span", props: { class: "settings-key", "data-key": row.hasKey === true ? "masked" : "none" }, children: [word] }
}

/** 校验结果节点（两态词键；核错误串经 `deps.reasonWord` —— 表内码出词、表外原样）——**导出面**（首启保存面收正批 · #1278：向导步 1 明细行同源复用，零行为改）。 */
export function verifyNode(verify, deps) {
  if (verify === null) return null
  const word = verify.kind === "ok"
    ? t("settings.providers.verify.ok", { count: Number.isFinite(verify.count) ? verify.count : 0 })
    : t("settings.providers.verify.fail", { reason: deps.reasonWord(verify.reason) ?? "" })
  return { tag: "div", props: { class: "settings-verify", "data-verify": verify.kind === "ok" ? "ok" : "fail" }, children: [word] }
}

/** 段级回退（轮六）：**无行渲出结果**（名不在列表 ∥ kind 表外；如向导径结果）⇒ 段末渲；有行渲出 ⇒ `null`（本行已渲）。 */
function fallbackVerifyNode(section, deps) {
  const verify = section.verify ?? null
  if (verify === null) return null
  return section.rows.some((row) => row.name === verify.name && (verify.kind === "ok" || verify.kind === "fail")) ? null : verifyNode(verify, deps)
}

/** 段内按钮（锚名 ∕ 可及名 ∕ 词面三处同源；缺 handler ⇒ `wire` 落 `disabled` —— 诚实非死控）。 */
function rowButton(action, name, word, aria, handler) {
  return {
    tag: "button",
    props: wire({ class: "settings-row-action", type: "button", "data-action": action, "data-name": name, "aria-label": aria }, handler),
    children: [word],
  }
}

/** 副行串（D37 项 2 · 2026-10-09 清除批）：`baseURL` 单段（渠道条目不携模型——原 `模型 · baseURL` 两段式收为单段）；
 *  空 ⇒ `null`（零节点 —— 禁假造）。 */
function subLineWord(row) {
  const baseURL = typeof row?.baseURL === "string" && row.baseURL !== "" ? row.baseURL : null
  return baseURL
}

/** 副行节点：串（省略中段）+ 不可用标 + 行尾代理 ∥ 接地（仅 Google 格式）开关（编辑态由调用面抽去开关；三段皆空 ⇒ 零节点）。
 *  **S3 分档（#673 · 2026-09-29 —— 消）**：`failure === "hostBusy"` ⇒ 状态词「宿主繁忙」（≠ 渠道故障词）+
 *  **抑制渠道故障句**（载体为宿主忙，不得渲渠道故障文案 —— 载具 = `data-failure` 机检锚 + 词键分档；
 *  判据同 VSC `updateProviderStatus`；单源 = `docs/vsc/design/SETTINGS.md` §2.12 展示面分档）。 */
function subRowNode(row, handlers, editing) {
  const unavailable = row?.available === false
  const hostBusy = unavailable && row?.failure === "hostBusy"
  const line = subLineWord(row)
  const failure = typeof row?.failure === "string" && row.failure !== "" ? row.failure : undefined
  const children = [
    line === null ? null : { tag: "span", props: { class: "settings-row-value" }, children: [line] },
    unavailable
      ? { tag: "span", props: { class: "settings-mark", "data-available": "false", "data-failure": failure }, children: [t(hostBusy ? "settings.reason.hostBusy" : "settings.reason.unavailable")] }
      : null,
    ...(editing ? [] : [proxyNode(row, handlers), groundingNode(row, handlers)]),
  ]
  if (children.every((child) => child === null)) return null
  return { tag: "div", props: { class: "settings-row-sub" }, children }
}

/** 第三行（条件）= 不可用原因句：`!hostBusy` 且原因非空才显（禁假造；空 ⇒ 零节点，两行卡收束）。 */
function reasonNode(row) {
  const unavailable = row?.available === false
  const hostBusy = unavailable && row?.failure === "hostBusy"
  const reason = typeof row?.unavailableReason === "string" && row.unavailableReason !== "" ? row.unavailableReason : ""
  if (!unavailable || hostBusy || reason === "") return null
  return { tag: "span", props: { class: "settings-row-value", "data-unavailable-reason": "" }, children: [reason] }
}

/** 已声明展示串投影（**展示面**）：读主侧回执 `modelContextText`（已经核 `formatDeclaredContextK` 出词 —— 渲染面零拼串）；
 *  非法值条目不在展示表里（设计 §6.15「确认行 current 段回 Not declared」）。 */
function declaredEntries(row) {
  const table = row?.modelContextText
  if (table === null || typeof table !== "object" || Array.isArray(table)) return []
  return Object.entries(table).filter(([, text]) => typeof text === "string" && text !== "")
}

/** 卡面上下文回显（父裁 B）：逐条 `模型: NK`；单条即 `NK`；无声明 ⇒ 未声明词。
 *  **不读 `context` 解析值**（渠道条目无 `model` ⇒ 该值只能落 L5 默认——显示它 = 假读数）；
 *  展示串 = 主侧 `modelContextText`（核 `formatDeclaredContextK` 单源 —— 1024K 出 `1M`，渲染面不拼串）。 */
function contextFaceNode(row) {
  const entries = declaredEntries(row)
  if (entries.length === 0) {
    return { tag: "span", props: { class: "settings-mark", "data-model-context": "none" }, children: [t("settings.providers.contextNotDeclared")] }
  }
  const word = entries.length === 1 ? entries[0][1] : entries.map(([model, text]) => `${model}: ${text}`).join(" · ")
  return { tag: "span", props: { class: "settings-mark", "data-model-context": "declared" }, children: [word] }
}

/** 渠级代理复选（S5）：`change-to-save`（值 ⇒ `onSetProxy(name, checked)`）；缺 handler ⇒ `disabled`（沿段内先例）。 */
function proxyNode(row, handlers) {
  const props = { type: "checkbox", class: "settings-field", "data-provider-proxy": "", checked: row.proxy === true ? true : undefined }
  if (typeof handlers?.onSetProxy === "function") props.onChange = (event) => handlers.onSetProxy(row.name, event?.target?.checked === true)
  else props.disabled = true
  return {
    tag: "label",
    props: { class: "settings-field-label", title: t("settings.proxyRowTitle") },
    children: [{ tag: "input", props }, t("settings.proxyRow")],
  }
}

/** 渠级接地复选（Google 搜索接地批）：仅 `format === "google"` 的渠道渲出（`google_search` 是 Gemini 服务端
 *  内置工具，其它格式服务端没有该工具——判据与核发送面 `google.mjs` `provider.grounding === true` 同源）；
 *  `change-to-save`（值 ⇒ `onSetGrounding(name, checked)`）；缺 handler ⇒ `disabled`（与 `proxyNode` 同形）。
 *  三端同判据：CLI `setProviderGroundingFlow` ∥ VSC 行面复选框 ∥ 桌面本控件。 */
function groundingNode(row, handlers) {
  if (row?.format !== "google") return null
  const props = { type: "checkbox", class: "settings-field", "data-provider-grounding": "", checked: row.grounding === true ? true : undefined }
  if (typeof handlers?.onSetGrounding === "function") props.onChange = (event) => handlers.onSetGrounding(row.name, event?.target?.checked === true)
  else props.disabled = true
  return {
    tag: "label",
    props: { class: "settings-field-label", title: t("settings.groundingRowTitle") },
    children: [{ tag: "input", props }, t("settings.groundingRow")],
  }
}

/** 钥控件两态（S1）：静止 = 设 ∕ 改钥（已配 ⇒ 兼出删钥；两删除门经出口前置确认）；编辑中 = 密码输入 + 存 ∕ 消。
 *  **#615②**：编辑态输入以 `deps.keyDraft`（`{ name, value }` —— 本行名对上才回填）为种子 —— 失败径重挂不丢键入。
 *  **#652**：编辑态输入携 `[data-draft]`（无 `id` ⇒ 标记取值作显式键 = 行名）＋作用域 `key:<名>`（写成功径失效声明自读件取值）。 */
function keyControls(row, handlers, editing, deps) {
  if (editing) {
    const draft = deps?.keyDraft ?? null
    const seed = draft !== null && draft.name === row.name && typeof draft.value === "string" ? draft.value : undefined
    const save = typeof handlers?.onProviderKeySave === "function" ? () => handlers.onProviderKeySave(row.name) : undefined
    const cancel = typeof handlers?.onProviderKeyCancel === "function" ? () => handlers.onProviderKeyCancel() : undefined
    return [
      { tag: "input", props: { class: "settings-field", type: "password", "data-provider-key-input": row.name, "data-draft": row.name,
        "data-draft-scope": `key:${row.name}`, placeholder: "sk-...", "aria-label": t("settings.providers.keyLabel"), value: seed } },
      rowButton("settings:providerKeySave", row.name, t("settings.save"), t("settings.save"), save),
      rowButton("settings:providerKeyCancel", row.name, t("settings.cancel"), t("settings.cancel"), cancel),
    ]
  }
  const word = t(row.hasKey === true ? "settings.changeKey" : "settings.addKey")
  const edit = typeof handlers?.onProviderKeyEdit === "function" ? () => handlers.onProviderKeyEdit(row.name) : undefined
  const controls = [rowButton("settings:providerKeyEdit", row.name, word, word, edit)]
  if (row.hasKey === true) {
    const del = typeof handlers?.onProviderKeyDelete === "function" ? () => handlers.onProviderKeyDelete(row.name) : undefined
    controls.push(rowButton("settings:providerKeyDelete", row.name, t("settings.keyDelete"), t("settings.deleteKey"), del))
  }
  return controls
}

/** 渠道行（D37 两行卡）：主行 + 副行 + 条件第三行；编辑态 = 主行换形 [名 + 钥面 + 输入 + 存 ∥ 消]
 *  （代理 ∥ 移除 ∥ 校验暂撤 —— 取消即回；见档头 ②）。 */
function providerRowNode(row, handlers, deps, verify = null) {
  const editing = typeof deps?.edit === "string" && deps.edit !== "" && deps.edit === row.name
  /** 本行校验态（轮六）：结果行名对上 ⇒ `"ok"` ∥ `"fail"`；否则 `null`（按钮原词）。 */
  const verifyState = verify !== null && verify.name === row.name && (verify.kind === "ok" || verify.kind === "fail") ? verify.kind : null
  const onRemove = typeof handlers?.onRemoveProvider === "function" ? () => handlers.onRemoveProvider(row.name) : undefined
  const remove = rowButton(
    "settings:removeProvider", row.name, t("settings.providers.remove", { name: row.name }),
    t("settings.providers.remove", { name: row.name }), onRemove,
  )
  return {
    tag: "div",
    props: {
      class: "settings-row", "data-provider": row.name,
      "data-active": row.active === true ? "" : undefined, "data-edit": editing ? "" : undefined,
    },
    children: [
      {
        tag: "div",
        props: { class: "settings-row-main" },
        children: [
          { tag: "span", props: { class: "settings-row-name" }, children: [row.name] },
          keyFaceNode(row),
          contextFaceNode(row),
          row.active === true ? { tag: "span", props: { class: "settings-mark", "data-active": "" }, children: [t("settings.providers.active")] } : null,
          ...keyControls(row, handlers, editing, deps),
          ...(editing ? [] : [contextButton(row, handlers), deps.verifyControl(row.name, handlers, verifyState), remove]),
        ],
      },
      subRowNode(row, handlers, editing),
      reasonNode(row),
      verifyState === null || editing ? null : verifyNode(verify, deps),
    ],
  }
}

/** 上下文入口钮（同一行动作簇；锚名 `settings:providerContextEdit`）——缺 handler ⇒ `wire` 落 `disabled`。 */
function contextButton(row, handlers) {
  const word = t("settings.providers.context")
  const onEdit = typeof handlers?.onProviderContextEdit === "function" ? () => handlers.onProviderContextEdit(row.name) : undefined
  return rowButton("settings:providerContextEdit", row.name, word, word, onEdit)
}

/** 拉取模型状态面（S2）：三态词 —— 探期 ∕ 探通（计数 = 候选数）∥ 探不通（`reason` 经 `deps.reasonWord`
 *  直传，缺 ⇒ `settings.connFailed`）；无探 ⇒ `null`（零节点 —— 禁假造）。 */
function probeFace(probe, deps) {
  const state = probe !== null && typeof probe?.state === "string" ? probe.state : null
  if (state === "running") return { state, word: t("settings.connecting") }
  if (state === "ok") return { state, word: t("settings.connOk", { count: listOf(probe?.models).length }) }
  if (state === "fail") return { state, word: deps.reasonWord(probe.reason) ?? t("settings.reason.probeFailed") }
  return null
}

/** 添加入口钮（KD-75 ②）：原双表单（常显内联）退场 ⇒ 段尾唯一添加入口；开径 = `settings:addProvider` 出口
 *  （`mount-settings-exits.mjs` ⇒ 专用弹窗）。缺 handler ⇒ `wire` 落 `disabled`（诚实非死控）。 */
function addProviderButton(handlers) {
  const onAdd = typeof handlers?.onAddProvider === "function" ? () => handlers.onAddProvider() : undefined
  return {
    tag: "button",
    props: wire({ class: "settings-submit", type: "button", "data-action": "settings:addProvider" }, onAdd),
    children: [t("settings.addProvider")],
  }
}

/** 渠道段体（KD-75 ②）：渠道行（校验结果**就地**在本行——轮六；无行渲出结果 ⇒ 段末回退）+ 添加钮。
 *  **三端对齐批**：两形表单退场（`loading` 期零表单的旧闸随表单同退——钮面恒在场，读链不遮入口）。 */
export function providersBody(section, handlers, deps) {
  return [
    ...section.rows.map((row) => providerRowNode(row, handlers, deps, section.verify ?? null)),
    fallbackVerifyNode(section, deps),
    addProviderButton(handlers),
  ]
}

/** 添加弹窗体（KD-75 ①｜体唯一内容面——失败串 ∥ 段态词归宿主体装配）：单表（`channelFormTree`）。
 *  三源皆住 `providers` 切片：形状 = `addShape`（选中回环）· 暂存值 = `draft`（探果重挂回填）· 探果 = `probe`
 *  （`probeFace` 出词——弹窗面与渠行段面同形；候选 `datalist` 随 2026-10-09 清除批退场 ⇒ 探果不再入表单）。 */
export function providerAddBody(section, handlers, deps) {
  return [deps.channelForm({
    shape: section?.addShape, presets: section?.presets, formats: deps.formats,
    probe: probeFace(section?.probe ?? null, deps), draft: section?.draft ?? null,
  }, handlers)]
}

/** 上下文编辑弹窗体（`PROVIDER.md` §6.15「写面」同形：渠道行 → 模型 → K 值；空值 = 清除）。
 *  状态切片 = `providers.context`：`{ name, models, model, currentText, value, error }`（开径写；选中模型改写）。
 *  候选 = 渲染面既有 `settings.model.models` 切片（父裁 A：零新增请求）；该渠无候选 ⇒ 手填模型 ID。
 *  展示串 = 主侧回执 `modelContextText`（核 `formatDeclaredContextK` 单源）；非法值行 = `context.error` 按码分流。 */
export function providerContextBody(section, handlers) {
  const context = section?.context !== null && typeof section?.context === "object" ? section.context : null
  if (context === null) return [] // 开径必先写切片；缺 ⇒ 零体（防御档 —— 禁假造）
  const models = listOf(context.models).filter((id) => typeof id === "string" && id !== "")
  const model = typeof context.model === "string" ? context.model : ""
  const selectedModel = model !== "" ? model : models[0] ?? ""
  const declared = declaredEntries(listOf(section?.rows).find((row) => row?.name === context.name) ?? null)
  const declaredWord = declared.length === 0
    ? t("settings.providers.contextNotDeclared")
    : declared.map(([id, text]) => `${id}: ${text}`).join(" · ")
  const current = typeof context.currentText === "string" && context.currentText !== ""
    ? context.currentText
    : t("settings.providers.contextNotDeclared")
  const onModel = typeof handlers?.onProviderContextModel === "function"
    ? (event) => handlers.onProviderContextModel(event?.target?.value)
    : undefined
  const modelField = models.length > 0
    ? {
      tag: "select",
      props: { class: "settings-field", id: "provider-context-model", name: "model", "data-context-model": "", ...(onModel === undefined ? {} : { onChange: onModel }) },
      children: models.map((id) => ({ tag: "option", props: id === selectedModel ? { value: id, selected: true } : { value: id }, children: [id] })),
    }
    : {
      tag: "input",
      props: { class: "settings-field", id: "provider-context-model", type: "text", name: "model", "data-context-model": "", value: model === "" ? undefined : model, placeholder: t("settings.providers.modelLabel") },
    }
  const onSave = typeof handlers?.onProviderContextSave === "function" ? handlers.onProviderContextSave : undefined
  // 反馈行（单点分流）：非法值 → `contextInvalid`；未声明空提交 → `contextNothingToClear`（清除确认批 · 台账 #1739）。
  const feedback = (() => {
    const error = context.error
    if (error === null || typeof error !== "object") return null
    if (error.code === "invalid-value") {
      return { tag: "div", props: { class: "settings-verify", "data-context-error": "invalid-value" }, children: [t("settings.providers.contextInvalid", { value: String(error.value ?? "") })] }
    }
    if (error.code === "nothing-to-clear") {
      return { tag: "div", props: { class: "settings-row-value", "data-context-notice": "nothing-to-clear" }, children: [t("settings.providers.contextNothingToClear", { model: String(error.model ?? "") })] }
    }
    return null
  })()
  return [{
    tag: "form",
    props: { class: "settings-form", "data-context": String(context.name ?? "") },
    children: [
      { tag: "div", props: { class: "settings-row" }, children: [
        { tag: "span", props: { class: "settings-row-name" }, children: [String(context.name ?? "")] },
        { tag: "span", props: { class: "settings-row-value", "data-context-declared": "" }, children: [declaredWord] },
      ] },
      { tag: "label", props: { class: "settings-field-label", for: "provider-context-model" }, children: [t("settings.providers.modelLabel")] },
      modelField,
      models.length > 0
        ? null
        : { tag: "div", props: { class: "settings-row-value", "data-context-no-candidates": "" }, children: [t("settings.providers.contextNoCandidates")] },
      { tag: "div", props: { class: "settings-row-value", "data-context-prompt": "" }, children: [t("settings.providers.contextPrompt", { provider: String(context.name ?? ""), model: selectedModel === "" ? "—" : selectedModel, current })] },
      { tag: "input", props: { class: "settings-field", id: "provider-context-k", name: "k", type: "text", inputMode: "numeric", "aria-label": t("settings.providers.context"), value: typeof context.value === "string" && context.value !== "" ? context.value : undefined, placeholder: "128" } },
      feedback,
      { tag: "button", props: wire({ class: "settings-submit", type: "button", "data-action": "settings:providerContextSave" }, onSave), children: [t("settings.save")] },
    ],
  }]
}
