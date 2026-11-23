/**
 * block.mjs — 会话流块构件面（核化 `webview/ui.js` 的块容器 / 恢复帧 / 错误横幅 / 顾问块内容
 * 四面——判定表 §3 行 51「拆」）。ctx / S 装配、滚动族（scrollDown / trimOldMessages /
 * initScrollFollow）、欢迎条与横幅留端。
 *
 * 端注入面（核不持句柄）：`deps = { emit(type, payload), t, now? }`——出站一律经 emit
 * （VSC 绑 postMessage / 桌面绑 invoke）；t 缺省 = 核 i18n `t`（端经 `setStrings` 注入口径）。
 * 类名 / 结构逐字承源档（KD-RC-7）。
 *
 * 顾问正文的 Markdown 面（单源 = `docs/render-core/design/RENDER-CORE.md` §4.5「正文 Markdown 渲染」）：
 * `text` 行正文按 Markdown 渲染并按帧合并整行重绘（与单目标流式渲染同一最小帧间隔），`think` ∕ `tool` 行
 * 保持纯文本；行元素持 `_mdRaw`（本行原文）。同步尾帧与帧调度注入 = 本档两个公开导出
 * `flushAdvisorPaint` ∕ `configureAdvisorPaint`。
 */
import { md, mdInline, esc as escHtml } from "../md.mjs"
import { fmtTime } from "../lib.mjs"
import { t as coreT } from "../i18n.mjs"
import { createFrameMerge } from "./frame.mjs"
import { buildFinishedToolCard } from "./tool-card-restore.mjs"
import { renderToolHistory } from "./tool-card.mjs"

// ─── 顾问块（advisor / 子代理块共用的块容器与内容面）──

/** 顾问 / 子代理块容器（承 `ui.js` 逐字）：`details.advisor-block[open]` + summary + `.advisor-content`。 */
export function buildAdvisorBlock(roundLabel) {
  const details = document.createElement("details")
  details.className = "advisor-block"
  details.open = true
  const summary = document.createElement("summary")
  summary.textContent = roundLabel
  const content = document.createElement("div")
  content.className = "advisor-content"
  details.appendChild(summary)
  details.appendChild(content)
  return details
}

/** 续写并入末文本节点：末子为文本节点 ⇒ `appendData`（原地并写，文本节点 ∕ 行 O(1)）；末子非文本
 *  节点 ⇒ 维持新建文本节点（兜底——既不丢串、也不改写他节点）。两处续写支共用（RAW 拼接零分隔符）。 */
function appendIntoLastTextNode(parent, str) {
  const tail = parent.lastChild
  if (tail?.nodeType === 3) tail.appendData(str)
  else parent.appendChild(document.createTextNode(str))
}

// ─── 顾问正文的帧合并（RC-T3：多面帧合并与单目标流式渲染的最小帧间隔同为 50ms）──

/** 正文整行重绘：源 = 行元素 `_mdRaw`，落点 = 正文容器（子标与 `data-*` 不动）。
 *  chunk 只追加不替换 ⇒ 重绘恒为前缀扩展，无分支。异常留痕三件（不得静默降级）：正文退回原文、
 *  容器标记 `data-md-error="1"`、控制台一条错误；成功重绘即撤标记（标记读作「当前正文是原文回退」）。 */
function paintAdvisorRow(row) {
  const body = row.querySelector(".advisor-md")
  if (!body) return
  const raw = typeof row._mdRaw === "string" ? row._mdRaw : ""
  try {
    body.innerHTML = md(raw)
    delete body.dataset.mdError
  } catch (err) {
    body.dataset.mdError = "1"
    body.textContent = raw
    console.error("[render-core] advisor 正文 Markdown 渲染失败：", err)
  }
}

/** 帧应用器：脏键 = 行元素，帧内每行至多绘一次。 */
function paintDirtyRows(rows) {
  for (const row of rows) paintAdvisorRow(row)
}

/** 帧合并实例（模块级——脏集与帧调度归核，端零改动；最小帧间隔缺省 = `flow/frame.mjs` 的 `FRAME_MIN_MS`）。 */
let paintFrame = createFrameMerge({ apply: paintDirtyRows })

/** 同步尾帧：立即画出全部待绘行（折叠 ∕ 冻结 ∕ 测试要读到已绘正文时用）。 */
export function flushAdvisorPaint() {
  paintFrame.flush()
}

/** 替换帧调度（先例 = `configureActivityView` 的模块级 setter）：`raf` ∕ `now` ∕ `minMs` 可注入；
 *  坏值（非函数 ∕ 非有限数）回缺省——缺省 = 浏览器 `requestAnimationFrame` + `Date.now` + `FRAME_MIN_MS`。 */
export function configureAdvisorPaint({ raf, now, minMs } = {}) {
  paintFrame = createFrameMerge({
    apply: paintDirtyRows,
    raf: typeof raf === "function" ? raf : undefined,
    now: typeof now === "function" ? now : undefined,
    minMs: Number.isFinite(minMs) ? minMs : undefined,
  })
}

/** 顾问块内容追加（承 `ui.js` 逐字——合并判据 / 冻结守卫 / §5.6 toolOutput RAW 拼接语义全同）。
 *  `block` = 块元素（含 `.advisor-content`）；返回零值（DOM 原地追加）。
 *  `text` 行正文按 Markdown 渲染并持 `_mdRaw`（RC-T5，见上「顾问正文的帧合并」）；`think` ∕ `tool` 行
 *  沿用纯文本写法（`appendLineText` ∕ `appendIntoLastTextNode`）——三者同住 `.advisor-text`，只有 `kind` 分得开。 */
export function appendAdvisorChunk(block, kind, text, sub, meta) {
  // §27.1 F3（缺陷①）: 冻结块不接受追加（advisor 块无 _subMeta——不受影响）
  if (block._subMeta?.frozen) return
  const content = block.querySelector(".advisor-content")
  if (!content) return
  const str = String(text ?? "")
  if (!str) return
  const subLabel = typeof sub === "string" && sub ? sub : null
  if (kind === "tool") {
    const face = typeof meta?.face === "string" ? meta.face : null, tool = typeof meta?.tool === "string" && meta.tool ? meta.tool : null
    const last = content.lastElementChild
    // §5.6 合并路径（CLI pushBlock 判据）：末子行 ∧ 面 = toolOutput ∧ tool 同 ∧ sub 同 ⇒ RAW 拼接
    // （零分隔符）；不满足（调用行 / 旧形无 face·tool / 不同 sub）⇒ 恒新行。
    if (face === "toolOutput" && tool && last?.classList.contains("advisor-tool-line")
      && last.dataset.face === "toolOutput" && last.dataset.tool === tool && (last.dataset.sub ?? "") === (subLabel ?? "")) {
      appendIntoLastTextNode(last, str); return
    }
    const line = document.createElement("div")
    line.className = "advisor-tool-line"
    if (face) line.dataset.face = face; if (tool) line.dataset.tool = tool
    if (subLabel) line.dataset.sub = subLabel
    appendLineText(line, str, subLabel)
    content.appendChild(line)
    return
  }
  const k = kind ?? "text"
  const last = content.lastElementChild
  const sameRow = last && last.classList.contains("advisor-text")
    && last.dataset.kind === k && (last.dataset.sub ?? "") === (subLabel ?? "")
  if (k === "text") { appendTextChunk(content, sameRow ? last : null, str, subLabel); return }
  if (sameRow) {
    // 续写 = 并入末文本节点（chunk RAW 拼接零分隔符——文本节点 ∕ 行 O(1)；首行 `textContent = str` 同效）
    appendIntoLastTextNode(last, str)
  } else {
    const div = document.createElement("div")
    div.className = "advisor-text" + (k === "think" ? " advisor-think" : "")
    div.dataset.kind = k
    if (subLabel) div.dataset.sub = subLabel
    appendLineText(div, str, subLabel)
    content.appendChild(div)
  }
}

/** Markdown 正文行追加（`text` 行——判据取 `kind`：`think` 行与 `text` 行同住 `.advisor-text`，只有它分得开）。
 *  行元素持 `_mdRaw` = 本行已收到的原文（chunk 零分隔符续接，与主消息 `currentRaw` 同义；它同时是该行原文的
 *  读面——重放要把结构再渲染出来，取渲染后的纯文本就只剩纯文本）；正文容器 `div.advisor-md.content` 由帧合并
 *  重绘，子标 span 与 `data-*` 只建不重绘。 */
function appendTextChunk(content, row, str, subLabel) {
  let target = row
  if (!target) {
    target = document.createElement("div")
    target.className = "advisor-text"
    target.dataset.kind = "text"
    if (subLabel) {
      target.dataset.sub = subLabel
      appendSubTag(target, subLabel)
    }
    const body = document.createElement("div")
    body.className = "advisor-md content"
    target.appendChild(body)
    target._mdRaw = ""
    content.appendChild(target)
  }
  target._mdRaw += str
  paintFrame.mark([target])
}

/** 行内容写入：嵌套子代理行（`sub` 在场）⇒ 行首 dim 子标 `<sub> · ` + 正文；无子标行 ⇒ 纯文本。
 *  子标形 = 2026-09-07 用户批准的「块内子标」（`explore#1 · read — …`）：块头 = 父的，身份挂行；
 *  子标只影响首段，后续续写走 `appendIntoLastTextNode`（末子即正文文本节点）。 */
function appendLineText(el, str, subLabel) {
  if (!subLabel) { el.textContent = str; return }
  appendSubTag(el, subLabel)
  el.appendChild(document.createTextNode(str))
}

/** 行首 dim 子标（`<sub> · `）：子标是身份、正文是内容，两者分装两个位置。 */
function appendSubTag(el, subLabel) {
  const tag = document.createElement("span")
  tag.className = "advisor-sub"
  tag.textContent = `${subLabel} · `
  el.appendChild(tag)
}

// ─── 消息块（user / assistant 帧 / 恢复面）──

/** 历史用户消息气泡（承 `ui.js`；`ctx` 入参未用——去参）。时间只显真实 ts
 *  （缺失不显示——无 `fmtTime(new Date())` 误导回退）；`dataset.raw` = 待发送标记面锚定源。 */
export function buildUserMessage(text, timestamp, idx) {
  const el = document.createElement("div")
  el.className = "message user"
  el.dataset.raw = String(text) // 待发送标记 ∕ 带面锚定源（原文逐字——快照按原文匹配）
  const ts = timestamp ? fmtTime(new Date(timestamp)) : ""
  if (timestamp) el.dataset.ts = String(timestamp) // 清标重建标签行用（无 ts 不显示纪律保持）
  if (idx !== undefined) el.dataset.idx = String(idx)
  el.innerHTML = `<div class="msg-label">❯ ${coreT("msg.user")}:${ts ? ` <span class="msg-time">${ts}</span>` : ""}</div><div class="bubble">${mdInline(text)}</div>` // mdInline escapes raw text — single escape point
  return el
}

/** 恢复助手帧容器（承 `ui.js`——live-DOM parity：label（turnStart 才画）→ thinking 块
 *  → content bubble → 嵌套工具卡 ×n；data-idx = 帧原始全局 idx——分页锚只外层消息）。
 *  推理块默认展开（2026-10-19 用户裁定：折叠态看不出模型在跑还是在卡——携 `open`，与 live 径同拍；推翻 #875 · 2026-10-04，仅作 as-of 出处）。 */
export function buildAssistantRestore(msg) {
  const el = document.createElement("div")
  el.className = "message assistant"
  if (msg.idx !== undefined) el.dataset.idx = String(msg.idx)
  let html = ""
  if (msg.turnStart) html += `<div class="msg-label">❯ ${coreT("msg.assistant")}:</div>`
  if (msg.reasoning) html += `<details class="reasoning-block" open><summary>${escHtml(coreT("status.thinking"))}...</summary><div class="reasoning-content">${md(msg.reasoning)}</div></details>`
  if (typeof msg.text === "string" && msg.text.trim() !== "") html += `<div class="bubble content">${md(msg.text)}</div>`
  el.innerHTML = html
  for (const tc of msg.tools || []) {
    const card = buildFinishedToolCard(tc)
    if (card) el.appendChild(card)
  }
  return el
}

/** 空助手块容器（承 `ui.js` newBlock 的 DOM 面——`withLabel` = 本回合首块（未画过 label）；
 *  `_nextIdx` 分配、`assistantLabeled` 翻转、append 与窗口裁剪留端）。 */
export function renderBlock({ idx, withLabel = false } = {}) {
  const block = document.createElement("div")
  block.className = "message assistant"
  if (idx !== undefined) block.dataset.idx = String(idx) // 窗口裁剪：live 块补全局 idx，供 loadOlder 锚回
  // One "❯ ThinCoder:" per turn (CLI ensureAssistantLabel parity)
  if (withLabel) block.innerHTML = `<div class="msg-label">❯ ${coreT("msg.assistant")}:</div>`
  return block
}

/** 懒加载历史元素分派（承 `ui.js`；返回 null = 该 kind 不渲）。 */
export function buildHistoryMessage(msg) {
  if (!msg) return null
  if (msg.kind === "user") return buildUserMessage(msg.text, msg.timestamp, msg.idx)
  if (msg.kind === "assistant") return buildAssistantRestore(msg)
  if (msg.kind === "tool") return renderToolHistory(msg.name ?? "tool", msg.text, msg.idx)
  return null
}

// ─── 错误横幅 ──────────────────────────────────

/** 错误横幅（承 `ui.js`；唯一出站 `retry` 经 `deps.emit("retry", {})` 注入；
 *  `currentBlock` 建块与 scrollDown 留端）。 */
export function renderErrorBanner(text, techInfo, deps = {}) {
  const t = deps.t ?? coreT
  const err = document.createElement("div")
  err.className = "error-banner"
  let html = `<div class="error-text">${escHtml(text)}</div>`
  if (techInfo) html += `<details class="error-details"><summary>Details</summary><pre>${escHtml(techInfo)}</pre></details>`
  html += `<button class="error-retry-btn">${t("error.retry")}</button>`
  err.innerHTML = html
  err.querySelector(".error-retry-btn").addEventListener("click", () => {
    deps.emit?.("retry", {})
  })
  return err
}
