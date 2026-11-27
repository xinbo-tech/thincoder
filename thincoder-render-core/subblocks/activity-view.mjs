/**
 * activity-view.js — 活动块呈现叶（2026-09-12 活动区收口——WEBVIEW.md §14 现行机制）。
 * 单一权威：块头/状态词/折叠 tail/⏹ 停止与取消控件（refreshBlock/updateStopButton/
 * noteChunk——语义随各函数 doc）。块生命周期 live → frozen（frozen 上 awaitingDigest
 * 单标志 = 待消化驻留态词）；头词事件驱动（无 1s ticker——elapsed 由 panels `_panelTimer`
 * 2s 同点 refreshLiveHeaders 刷新）；区显隐 = CSS `:empty`、区 pin = ui.js 滚动族
 * （maybeScrollActivity/initScrollFollow）——本叶零参与显隐/pin。
 * **#875（2026-10-04）**：折叠预览行数经 `configureActivityView({ tailLines })` 缝（缺省 3 ∥ 允许 0）。
 * 依赖：`i18n.mjs` + 核 `flow/block.mjs` 的同步尾帧（`flushAdvisorPaint`——摘要读的是渲染后的正文，
 * 读前先让待绘行落地）；不依赖编排层 activity.js。
 */
import { t } from "../i18n.mjs"
import { flushAdvisorPaint } from "../flow/block.mjs"

// Roles whose header carries the sync/async mode word (CLI SUBAGENT_ROLES +
// advisor + step fork parity — consult/escalate 无模式词；模型段 = headerText 单点补携).
export const FAMILY_ROLES = ["explore", "plan", "coder", "eng-coder", "eng-designer", "advisor", "step", "step-ro"]
// Cancelable role set = FAMILY_ROLES ∪ consult/escalate (#673 · 2026-09-29): the ⏹ gate.
// FAMILY_ROLES itself stays untouched — the header-word face keeps its six-role semantics.
export const CANCELABLE_ROLES = Object.freeze([...FAMILY_ROLES, "consult", "escalate"])
const DEFAULT_TAIL_LINES = 3
let _tailLines = DEFAULT_TAIL_LINES

/** 折叠预览行数缝（#875 · 2026-10-04——模块级 setter；沿核 `configure*` 先例）。`tailLines` = 非负整数
 *  （**允许 0** ⇒ 零预览）⇒ 落值；坏值 ∥ 缺键 ⇒ 回缺省 3。消费 = `refreshBlock` 折叠 tail
 *  （端经 VSC `uiPrefs` 应用——`thincoder-vscode/webview/ui-prefs.js`）。 */
export function configureActivityView({ tailLines } = {}) {
  _tailLines = Number.isInteger(tailLines) && tailLines >= 0 ? tailLines : DEFAULT_TAIL_LINES
}

/** Meta word helpers — visible wording rides locale keys (fallback raw). */
const W = {
  async: () => t("sub.async") || "async",
  sync: () => t("sub.sync") || "sync",
  done: () => t("sub.done") || "done",
  stopped: () => t("sub.stopped") || "stopped",
  error: () => t("sub.error") || "error",
  queued: () => t("sub.queued") || "queued",
  waiting: () => t("sub.waiting") || "waiting",
  thinking: () => t("status.thinking") + "…",
}

/** Identity/status header line:
 *  live   → "[▶ eng-coder#3 · async · glm-5.3 · 12s · turn 3/100]" + 状态词
 *  queued → "[⏳ eng-coder#4 · queued|waiting]"（#118 R4：`kind` 判词——CLI `subagent-panel.mjs` 对位）
 *           + 状态区排队信息（C-11②：位置/原因）
 *  frozen → "[✓ eng-coder#3 · async · glm-5.3 · done 15s · turn 4/100]"
 *  awaiting（settled 待消化）→ "[✓ eng-coder#3 · async · glm-5.3 · 15s] done · awaiting digestion"
 *           （C-2：括号去 verb + awaiting 态词）
 *  stopped→ "[⏹ eng-coder#3 · async · glm-5.3 · stopped 12s]"（该面**零注记**——#134 ② 收口：
 *           原因词与 verb 重复 ⇒ relay 不传；CLI 标尺同面零注记）
 *  live 审批 → "[⏸ coder#2 · async · …] 等待审批: write"（§18 C-8——icon 覆盖 ▶）
 *  冻结注记 → 尾接 ` — <note>`（X6/X11：done 停因（turn-cap / stopped-by-user）与 X11 `interrupted`
 *           读 `meta.note`；error 则读 `meta.error`）
 *  Parts are conditional on what the events actually carried（turn 只在真实计数值时）。 */
function headerText(meta, now) {
  const frozen = meta.frozen
  // #118 R4：排队头状态词（判据 = 载荷 `kind`——CLI `subagent-panel.mjs` 同形）：`kind === "slot"`
  // ⇒ queued；其余（含 `kind` 缺省 = 降级态）+ 与 R5 降级形同一判据 ⇒ waiting。
  if (!frozen && meta.status === "queued") {
    return `[⏳ ${meta.label} · ${meta.queueInfo?.kind === "slot" ? W.queued() : W.waiting()}]`
  }
  const sec = Math.max(0, Math.floor(((frozen ? (meta.doneAt ?? now) : now) - (meta.startedAt ?? now)) / 1000))
  let icon = "▶"
  let verb = null
  let note = null
  // §18 C-8（child permission gate）：live 审批态（child ask 在途）→ ⏸ 覆盖 ▶；终态
  // 图标不覆盖（冰冻头词优先——freezeBlock 已清 approval）。
  if (!frozen && meta.approval) icon = "⏸"
  if (frozen) {
    if (meta.status === "cancelled") { icon = "⏹"; verb = W.stopped() }
    else if (meta.status === "error") { icon = "⏹"; verb = W.error(); note = meta.error ? String(meta.error) : null }
    else { icon = "✓"; verb = W.done() }
    // X6/X11（显示面消差批 §2.2 · 收口轮 #134 ②）：注记承面由「仅 error」扩到 done（+ X11 interrupted）
    // ——载体 = `meta.note`（turn-cap / stopped-by-user / interrupted 共用单一字段）；error 面维持 `meta.error`（零回归）。
    if (meta.status !== "error" && meta.note) note = String(meta.note)
  }
  let head = `[${icon} ${meta.label}`
  if (meta.title) head += " · " + meta.title
  // Mode word: family roles only（consult/escalate 无模式词——六员语义不动；模型段另行补携）。
  if (FAMILY_ROLES.includes(meta.role) && meta.pool != null && !meta.queued) {
    head += " · " + (meta.pool ? W.async() : W.sync())
  }
  // 模型段：#677 · I16c（B7 族 `WEBVIEW-PROTOCOL.md` §6.2 裁定）——consult/escalate 同携（端侧键不含
  // 模型段——模型经 `[model]` token 达 `meta.model`；与 CLI 标尺同形）。
  if (meta.model) head += " · " + meta.model
  if (verb && !meta.awaitingDigest) head += ` · ${verb} ${sec}s` // awaiting：括号去 verb（C-2）
  else head += ` · ${sec}s`
  if (meta.maxTurns > 0 && (meta.turn ?? 0) > 0) head += ` · turn ${meta.turn}/${meta.maxTurns}`
  head += "]"
  if (note) {
    const flat = note.replace(/\s+/g, " ").trim()
    if (flat) head += " — " + (flat.length > 140 ? flat.slice(0, 139) + "…" : flat)
  }
  return head
}

/** State word after the bracket:
 *  - awaitingDigest 驻留（C-2）→ `t("sub.awaitingDigest")`（en 逐字 `done · awaiting digestion`）
 *  - approval（C-8）→ `t("sub.awaitingApproval", { tool })`（child ask 在途——最高优先级；
 *    清态（tool:null）即回落）
 *  - queued（C-11②/#118 R5）→ **`kind` 优先**（CLI `thincoder-cli/src/tui/subagent-panel.mjs`
 *    同形）：`kind === "slot"` ⇒ `t("sub.queueSlot", {n: position})`；其余（含 `kind` 缺省）⇒
 *    `reason` 原文零改写；无 `reason` ⇒ 中性回落 `t("sub.queued")`（= CLI `queued.detail || "queued"`）
 *  - live running → 结构化工具行（C-11①：`${name} — ${cmd ≤60}` / 工具名）/ `思考中…`
 *    （取值源闭枚举 + 输出面零写入——`WEBVIEW.md` §5.2） */
function stateWord(meta) {
  if (meta.approval) return t("sub.awaitingApproval", { tool: meta.approval }) || `Awaiting approval: ${meta.approval}`
  if (meta.awaitingDigest) return t("sub.awaitingDigest") || "done · awaiting digestion"
  if (meta.status === "queued" && !meta.frozen) {
    const q = meta.queueInfo
    if (q?.kind === "slot") return t("sub.queueSlot", { n: q.position ?? "?" }) || `queued · position ${q?.position ?? "?"} (slot full)`
    if (q?.reason) return String(q.reason) // wait/depc：detail 原文（CLI 同形——零改写）
    return t("sub.queued") || "queued" // 降级 / 空 detail：中性回落（= CLI `queued.detail || "queued"`）
  }
  return meta.stateWord || W.thinking()
}

/** Last N non-empty content rows (dim folded-context lines). N = 缝值 `_tailLines`（缺省 3；0 ⇒ 零预览）。
 *  先同步尾帧（正文行是帧合并重绘的——不落地就读到空容器），再按行取文。 */
function tailLines(block, n) {
  const content = block.querySelector(".advisor-content")
  if (!content) return []
  flushAdvisorPaint()
  const rows = [...content.children].filter((el) => el.textContent.trim())
  const out = []
  for (let i = rows.length - 1; i >= 0 && out.length < n; i--) {
    const line = tailRowText(rows[i]).replace(/\s+/g, " ").trim()
    if (line) out.push(line.length > 200 ? line.slice(0, 199) + "…" : line)
  }
  return out.reverse()
}

/** 块级元素名（正文渲染结果里这些元素之间要留一个分隔）。 */
const BLOCK_TAGS = new Set([
  "DIV", "P", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "TABLE",
  "THEAD", "TBODY", "TFOOT", "TR", "TD", "TH", "BLOCKQUOTE", "PRE", "HR",
])

/** 渲染结果的纯文本：块级元素边界与 `<br>` 落一个空格，行内元素连写（`strong` ∕ `code` 内是正文的一部分）。 */
function renderedText(node) {
  let out = ""
  for (const child of node.childNodes ?? []) {
    if (child.nodeType === 3) { out += String(child.textContent ?? ""); continue }
    if (child.nodeType !== 1) continue
    const tag = String(child.tagName ?? "").toUpperCase()
    if (tag === "BR") out += " "
    else out += BLOCK_TAGS.has(tag) ? ` ${renderedText(child)} ` : renderedText(child)
  }
  return out
}

/** 行文（摘要面）：`text` 行读正文容器的渲染结果——摘要里不出现 Markdown 标记，块级元素之间不丢字；
 *  `think` ∕ `tool` 行无正文容器，读行元素自身文本（原样）。行首子标在两形里都是行的一部分。 */
function tailRowText(el) {
  const body = el.querySelector(".advisor-md")
  if (!body) return String(el.textContent ?? "")
  let out = ""
  for (const node of el.childNodes) {
    out += node === body ? renderedText(body) : String(node.textContent ?? "")
  }
  return out
}

/** Rebuild the summary: identity header + (folded) tail-N dim lines（N = 缝值 `_tailLines`——缺省 3）。
 *  Safe to call on every chunk/status — ⏹ is a sibling overlay on the details
 *  element, not a summary child. */
export function refreshBlock(block) {
  const meta = block._subMeta
  if (!meta) return
  const summary = block.querySelector("summary")
  if (!summary) return
  summary.replaceChildren()
  const hdr = document.createElement("span")
  hdr.className = "sub-hdr"
  if (meta.frozen && (meta.status === "cancelled" || meta.status === "error")) hdr.classList.add("sub-stopped")
  // Frozen: bracket only (verb inside: done/stopped/error Ns). Live running:
  // bracket + state word (structured tool row / thinking…). Queued: ⏳ bracket only.
  hdr.textContent = headerText(meta, Date.now())
    + (!meta.frozen || meta.awaitingDigest ? " " + stateWord(meta) : "")
  summary.appendChild(hdr)
  // Folded context: tail-N dim lines under the header（N = 缝值 `_tailLines`——缺省 3 ∥ 允许 0；
  // live 折叠态或冻结态——终态折叠后块 = header + tail-N——内容保留可展开——无报告 preview 元素）；
  // 行文 = `│ ` 前缀独立行（CLI `render-segments.mjs` 同形——D4 消：tail-3 行文归一）。
  if (meta.frozen || !block.open) {
    const lines = tailLines(block, _tailLines)
    if (lines.length) {
      const tail = document.createElement("span")
      tail.className = "sub-tail"
      tail.textContent = "\n" + lines.map((l) => "│ " + l).join("\n")
      summary.appendChild(tail)
    }
  }
  updateStopButton(block)
}

/** ⏹ overlay：live + cancelable 角色（`CANCELABLE_ROLES` = 头词六员 ∪ consult ∕ escalate —— #673）
 *  时可见——running+pool（stop）、queued 等待头（cancel queue——F-2 QUEUED-VISIBILITY）或 **running+syncLive**
 *  （X10：宿主确证可中止的 sync 子代理——核 registry 只读判定）时可见。标签区分两动作（sync =停标签同 async）；
 *  title 每次刷新（幂等——queued→running 翻转重挂 title，locale 重设在内）。冻结块随 freeze
 *  移除按钮（无 ⏹）。 */
function updateStopButton(block) {
  const meta = block._subMeta
  let btn = block.querySelector(".sub-stop-btn")
  const cancelingQueued = meta && !meta.frozen && meta.status === "queued"
  const want = meta
    && !meta.frozen
    && ((meta.status === "running" && (meta.pool === true || meta.syncLive === true)) || cancelingQueued)
    && CANCELABLE_ROLES.includes(meta.role)
    && block.isConnected
  if (want) {
    if (!btn) {
      btn = document.createElement("button")
      btn.className = "sub-stop-btn"
      btn.type = "button"
      btn.dataset.subId = String(meta.id)
      btn.dataset.subRole = meta.role
      btn.textContent = "⏹"
      block.appendChild(btn)
    }
    btn.title = cancelingQueued
      ? (t("sub.cancelQueueBtn") || "cancel queue")
      : (t("sub.stopBtn") || "Stop this subagent")
  } else if (btn) {
    btn.remove()
  }
}

/** Chunk-level state-word tracking（状态区取值源 = 闭枚举——`WEBVIEW.md` §5.2）：**写点恰一处**
 *  ——结构化工具行（`${name} — ${cmd ≤60}` / 工具名；嵌套 name = `sub/tool`，CLI
 *  `subagent-blocks.mjs:341` 同构）。**think 不改写已有状态词**（CLI：工具行不被思考顶掉，
 *  `subagent-blocks.mjs:308` / `:323`）；**唯一例外** = 状态词还空且 `sub` 在场时，think 写入
 *  `<sub>/<think 词>`——否则子代理刚起、先思考时标题只剩裸 think 词，名字被吃掉（用户 2026-10-20 16:32 ∥
 *  2026-10-21 17:44 两次裁定）。
 *  **输出面不入状态区**：`face === "toolOutput"` 的 chunk 与无结构化 `tool` 字段的旧形态
 *  不改写状态区（输出 / 结果只进块体行——CLI `currentTool` 语义 §14 C-11①）。
 *  **唯一例外 = 顾问名支**（下支 `toolOutput ∧ tool === "advisor"`）：只写「本块正被 advisor 占用」
 *  这个名字，不写输出文本——名字是事实，正文是内容，两者不进同一个面。 */
export function noteChunk(block, kind, text, m) {
  if (!block?._subMeta || block._subMeta.frozen) return
  const meta = block._subMeta
  if (kind === "tool") {
    // 结构化工具字段（C-11①）：`${name} — ${cmd ≤60}`（无 cmd 仅 name）；label 段 = relay
    // 折出的全路径（`panel-subagent-relay.mjs` `path.inner.join("/")`）。
    if (typeof m?.tool === "string" && m.tool && m.face !== "toolOutput") {
      const name = (typeof m.sub === "string" && m.sub) ? `${m.sub}/${m.tool}` : m.tool
      const cmd = typeof m.cmd === "string" ? m.cmd.replace(/\s+/g, " ").trim() : ""
      meta.stateWord = cmd ? `${name} — ${cmd.length > 60 ? cmd.slice(0, 59) + "…" : cmd}` : name
    } else if (m?.face === "toolOutput" && m?.tool === "advisor") {
      // 顾问评审（子代理内部 `advisor` 工具）的产出以 **toolOutput** 回传（`advisor.mjs:237`
      // `onOutput: ctx.onOutput` ⇒ `onToolOutput`），而输出面从不入状态词 ⇒ 顾问跑着的整段时间
      // 标题停在裸 think 词（用户 2026-10-21 18:01 现象）。这里只写「它现在在跑 advisor」这个名字，
      // 不写输出文本：名字 = 事实（本块正被 advisor 占用），输出仍只进块体行。
      const who = (typeof m.sub === "string" && m.sub) ? `${m.sub}/` : ""
      meta.stateWord = `${who}advisor`
    }
    refreshBlock(block)
  } else if (kind === "think") {
    // think **不改写已有状态词**（CLI 对齐：`currentTool` 只由工具 call 写）。
    // 唯一例外 = 还没有状态词时：由它带上当前干活的嵌套子代理身份（`explore#1/思考中…`）——
    // 否则标题只剩思考词，子代理名被吃掉（用户 2026-10-20 16:32 ∥ 2026-10-21 17:44 两次裁定）。
    if (meta.stateWord == null && typeof m?.sub === "string" && m.sub) {
      meta.stateWord = `${m.sub}/${W.thinking()}`
      refreshBlock(block)
    }
    return
  }
}
