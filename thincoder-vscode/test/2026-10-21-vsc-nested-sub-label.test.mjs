/**
 * 2026-10-21-vsc-nested-sub-label.test.mjs — 子代理行首子标（批 `2026-10-21-nested-sub-label`）。
 *
 * 宿主 = happy-dom `Window`（与 `test/integration` 同源）：`text` 行的正文改由 Markdown 渲染结果承载
 * （行元素 = 可选 `span.advisor-sub` + `div.advisor-md`），手写 DOM 桩覆盖不了 `querySelector` ∕
 * `childNodes` ∕ `dataset` 这一组读点。
 * 行形单源 = `docs/render-core/design/RENDER-CORE.md §4.5`「正文 Markdown 渲染」。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { Window } from "../node_modules/happy-dom/lib/index.js"

const window = new Window()
globalThis.window = window
globalThis.document = window.document
// 帧调度缺省 = 浏览器 `requestAnimationFrame`（webview 有它）；node 里由 happy-dom 的 window 顶上。
globalThis.requestAnimationFrame = window.requestAnimationFrame.bind(window)

const { appendAdvisorChunk, flushAdvisorPaint } = await import("../../thincoder-render-core/flow/block.mjs")

/** 真块（`.advisor-content` 内容区——`appendAdvisorChunk` 的落点）。 */
function blockContent() {
  const block = document.createElement("details")
  block.className = "advisor-block"
  const content = document.createElement("div")
  content.className = "advisor-content"
  block.appendChild(content)
  return { block, content }
}

test("N1 嵌套工具行：行首 dim 子标 `explore#1 · ` + 正文", () => {
  const { block, content } = blockContent()
  appendAdvisorChunk(block, "tool", "read — src/x.mjs", "explore#1", { face: "tool", tool: "read" })
  const line = content.children[0]
  assert.equal(line.className, "advisor-tool-line")
  assert.equal(line.dataset.sub, "explore#1")
  assert.equal(line.children[0].className, "advisor-sub", "行首子标是独立 span（可着色）")
  assert.equal(line.children[0].textContent, "explore#1 · ")
  assert.equal(line.textContent, "explore#1 · read — src/x.mjs")
})

test("N2 嵌套文本/思考行：子标一份；文本行正文由 Markdown 容器承载", () => {
  const { block, content } = blockContent()
  appendAdvisorChunk(block, "text", "正在核对文档面", "advisor#1", {})
  appendAdvisorChunk(block, "think", "先看 §5.2", "advisor#1", {})
  const [textRow, thinkRow] = content.children
  // 文本行：`data-kind` 判形 + 原文读面 + 正文容器（正文按帧合并重绘，同步尾帧后行全文才齐）
  assert.equal(textRow.dataset.kind, "text")
  assert.equal(textRow.dataset.sub, "advisor#1")
  assert.equal(textRow.children[0].className, "advisor-sub")
  assert.equal(textRow.querySelector(".advisor-md").className, "advisor-md content")
  assert.equal(textRow._mdRaw, "正在核对文档面", "行元素持原文（重放源）")
  // 思考行：纯文本写法不动
  assert.equal(thinkRow.className.includes("advisor-think"), true)
  assert.equal(thinkRow.dataset.kind, "think")
  flushAdvisorPaint()
  assert.equal(textRow.textContent, "advisor#1 · 正在核对文档面", "子标一份 + 正文渲染结果")
  assert.equal(thinkRow.textContent, "advisor#1 · 先看 §5.2")
})

test("N3 无 sub（父自己）行：零子标、零 span", () => {
  const { block, content } = blockContent()
  appendAdvisorChunk(block, "tool", "bash — npm test", null, { face: "tool", tool: "bash" })
  const line = content.children[0]
  assert.equal(line.children.length, 0, "无子标 ⇒ 不建 span")
  assert.equal(line.textContent, "bash — npm test")
})

test("N4 续写（toolOutput 合并）：正文并入末文本节点，子标只出现一次", () => {
  const { block, content } = blockContent()
  appendAdvisorChunk(block, "tool", "line1", "explore#1", { face: "toolOutput", tool: "read" })
  appendAdvisorChunk(block, "tool", "line2", "explore#1", { face: "toolOutput", tool: "read" })
  const line = content.children[0]
  assert.equal(content.children.length, 1, "合并成一行")
  assert.equal(line.textContent, "explore#1 · line1line2", "子标一份，正文 RAW 拼接")
})

test("N5 CSS：两端各有一条 .advisor-sub 规则（VSC ∥ 桌面）", () => {
  for (const p of ["../webview/chat.css", "../../thincoder-desktop/renderer/core.css"]) {
    const css = readFileSync(new URL(p, import.meta.url), "utf8")
    assert.equal(/\.advisor-sub\s*\{/.test(css), true, `${p} 含 .advisor-sub`)
  }
})