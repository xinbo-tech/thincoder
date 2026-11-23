/**
 * vsc-advisor-body-md.test.mjs — 集成场景 10-1（RTM 故事 10「子代理块正文按 Markdown 出结构，
 * 思考行与工具行仍是纯文本」）。
 *
 * 业务入口：VSC 聊天面板里跑一个带子代理的回合 → 展开该块读正文；再 reload 窗口读同一块。
 *
 * 交互组件（跨组件，不是单件）：核 `appendAdvisorChunk` 的帧合并 ⟷ VSC `subagentChunk`
 * （`renderSubagentChunk` 块侧构图）⟷ 归档派生 `rowsOf` → 快照 `rows` ⟷ 重开径
 * （`record-restore.js` `restoreRecordEls` → 核 `renderSubagentChunk` 重放）。
 *
 * 断言只落用户面：正文行出对应结构元素；思考行与工具行零结构元素且逐字保留——一个用例覆盖活流与重开两段。
 *
 * 机制单源 = `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」；
 * 回指 = `docs/render-core/requirements/RENDER-CORE.md §2` RC-T5 与同档 §6「验收边界」。本档不复制判据。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { Window } from "../../thincoder-vscode/node_modules/happy-dom/lib/index.js"

const window = new Window()
globalThis.window = window
globalThis.document = window.document
// 帧调度缺省 = 浏览器 `requestAnimationFrame`（webview 有它）；node 里由 happy-dom 的 window 顶上。
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window)
globalThis.acquireVsCodeApi = () => ({ postMessage: () => {}, getState: () => undefined, setState: () => {} })

const { renderSubBlock, renderSubagentChunk } = await import("../../thincoder-render-core/subblocks/block.mjs")
const { flushAdvisorPaint } = await import("../../thincoder-render-core/flow/block.mjs")
const { rowsOf, boundRows } = await import("../../thincoder-vscode/webview/record-rows.js")
const { restoreRecordEls } = await import("../../thincoder-vscode/webview/record-restore.js")

/** 正文（模型写的那段）：标题 ∥ 加粗 ∥ 行内码 ∥ 列表 ∥ 表格 五类结构。 */
const BODY = [
  "## 修轮复述", "", "**要建成什么**：把 `md()` 接进正文。", "", "- 第一条", "- 第二条", "",
  "| 档 | 结论 |", "|---|---|", "| 核 | 已改 |", "",
].join("\n")
const THINK = "先看 §5.2：**这里的星号不该变粗**"
const TOOL = "read — src/x.mjs"
const SUB = "advisor#1"

/** 活块（核 `renderSubBlock`——VSC `ensureBlock` 的同一块形）。 */
function liveBlock() {
  return renderSubBlock({
    key: `sub:${SUB}`, label: SUB, role: "advisor", id: 1,
    startedAt: Date.now(), status: "running", pool: false, maxTurns: 0,
  })
}

/** 跑一段子代理块内容（VSC `subagentChunk` 转发给核的三条 chunk）。 */
function feed(block) {
  renderSubagentChunk(block, { role: "advisor", id: 1, kind: "text", text: BODY, sub: SUB })
  renderSubagentChunk(block, { role: "advisor", id: 1, kind: "think", text: THINK, sub: SUB, face: "think" })
  renderSubagentChunk(block, { role: "advisor", id: 1, kind: "tool", text: TOOL, sub: SUB, face: "tool", tool: "read" })
}

/** 内容行（`.advisor-content` 子元素）。 */
function rowsOfBlock(block) {
  return [...block.querySelector(".advisor-content").children]
}

/** 正文行 ∥ 思考行 ∥ 工具行（按 `kind` 分——判据取 `kind` 而不是容器形状）。 */
function kinds(block) {
  const rows = rowsOfBlock(block)
  return {
    text: rows.find((el) => el.dataset.kind === "text"),
    think: rows.find((el) => el.dataset.kind === "think"),
    tool: rows.find((el) => el.classList.contains("advisor-tool-line")),
  }
}

/** 结构断言面：正文容器里出这五个元素，思考 ∥ 工具行零结构元素且逐字保留。 */
function assertBodyStructure(block, where) {
  const { text, think, tool } = kinds(block)
  assert.ok(text, `${where}：有正文行`)
  const body = text.querySelector(".advisor-md")
  assert.ok(body, `${where}：正文行走 Markdown 容器`)
  for (const sel of ["h2", "strong", "code", "ul", "table"]) {
    assert.ok(body.querySelector(sel), `${where}：正文容器内有 ${sel}`)
  }
  assert.equal(body.textContent.includes("## "), false, `${where}：标题标记不入正文`)
  assert.equal(body.textContent.includes("**"), false, `${where}：加粗标记不入正文`)
  assert.equal(think.querySelector(".advisor-md"), null, `${where}：思考行无正文容器`)
  assert.equal(think.querySelector("strong"), null, `${where}：思考行零加粗元素`)
  assert.equal(think.textContent, `${SUB} · ${THINK}`, `${where}：思考行文本逐字保留`)
  assert.equal(tool.querySelector("strong"), null, `${where}：工具行零加粗元素`)
  assert.equal(tool.textContent, `${SUB} · ${TOOL}`, `${where}：工具行文本逐字保留`)
}

// ─── 10-1 活流段 ────────────────────────────────────────────────────────

test("VSC 10-1 活流：正文行按 Markdown 出结构，思考行与工具行仍是纯文本", () => {
  const block = liveBlock()
  feed(block)
  flushAdvisorPaint() // 正文按帧合并重绘——读 DOM 前同步尾帧（导出即为此）
  assertBodyStructure(block, "活流")
})

test("VSC 10-1 归档：归档行派生取原文（重放才把结构再渲染出来）", () => {
  const block = liveBlock()
  feed(block)
  const rows = boundRows(rowsOf(block))
  const textRow = rows.find((row) => row.kind === "text")
  assert.equal(textRow.text, BODY, "归档行携 Markdown 原文")
  assert.equal(textRow.sub, SUB)
  assert.equal(rows.find((row) => row.kind === "think").text, THINK, "思考行原文逐字")
  assert.equal(rows.find((row) => row.kind === "tool").text, TOOL, "工具行原文逐字")
})

// ─── 10-1 重开段（reload 后按记录重建同一块）────────────────────────────

test("VSC 10-1 重开：reload 后重建的归档块正文仍出结构，行全文与活流逐字一致", () => {
  const block = liveBlock()
  feed(block)
  flushAdvisorPaint()
  const liveLines = rowsOfBlock(block).map((el) => el.textContent) // 活流面用户看到的那几行
  const record = {
    kind: "subagent",
    idx: 7,
    meta: { key: `sub:${SUB}`, role: "advisor", startedAt: 1, doneAt: 2, status: "done", pool: false },
    rows: boundRows(rowsOf(block)),
  }
  const ctx = { messagesEl: document.createElement("div") }
  const [restored] = restoreRecordEls(ctx, record, null)
  assert.ok(restored, "reload 后按记录重建出归档块")
  restored.open = true // 用户展开归档块读正文
  flushAdvisorPaint()
  assertBodyStructure(restored, "重开")
  assert.deepEqual(rowsOfBlock(restored).map((el) => el.textContent), liveLines, "重开后行全文与活流逐字一致")
})