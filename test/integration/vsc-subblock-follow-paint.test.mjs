/**
 * vsc-subblock-follow-paint.test.mjs — 集成用例 `VSC 11-1`（RTM 故事「VSC 11 · 子代理块跟随中正文变高后视口仍贴底」，
 * 属册 `ends`）。
 *
 * 业务入口：VSC 聊天面板里跑一个带子代理的回合——块跟着出字、用户不动；块内容区应一直贴住最新一行。
 * 再让一次（用户上滚让位）：此后帧尾零写视口，块头留回底钮。
 *
 * 交互组件（跨组件，不是单件）：VSC 子代理 chunk 转发（`thincoder-vscode/webview/streaming.js` 的 `subagentChunk`
 * ⟶ 核 `renderSubagentChunk`）× 流式重渲器帧尾（核 `flow/stream.mjs` 的 `subScroll`）× 块侧正文帧合并
 * （核 `flow/block.mjs` 的 `paintFrame` —— 正文在另一条帧里换新）× 钉底写口（核 `scroll.mjs` 的 `applyPin`，
 * 写 `scrollTop` 超值、不读 `scrollHeight`）。
 *
 * 断言只落用户面：跟随状态下正文变高之后块内容区离底为 0；让位期帧尾调用零写。
 * 修前红：帧尾只钉底 ⇒ 钉在写入时刻的旧内容高度，正文换新后离底 = 增量。
 *
 * 几何在本层可观测：真 webview 模块 + 自带 `scrollHeight` ∥ `scrollTop` ∥ `clientHeight` 读数的元素即足
 * （happy-dom 不排版，真元素 `clientHeight` 恒 0）；高度只随**已绘正文**变，`scrollTop` 写超值钳到底——引擎行为。
 * 两条帧都由用例推进，不靠墙钟：正文帧 = `configureAdvisorPaint` 注入的队列；流式帧尾 = 全局 `requestAnimationFrame`
 * 换成队列（核 `createStreamRenderer` 的缺省 `raf` 调的就是这个全局）。
 *
 * 机制单源 = `docs/render-core/design/RENDER-CORE.md` §3「滚动与窗口」；
 * 回指 = `docs/render-core/requirements/RENDER-CORE.md` §3 的 RC-S5 ∥ RC-S2。本档不复制判据。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { Window } from "../../thincoder-vscode/node_modules/happy-dom/lib/index.js"

const window = new Window()
globalThis.window = window
globalThis.document = window.document
const domRaf = window.requestAnimationFrame.bind(window)
globalThis.requestAnimationFrame = domRaf
globalThis.acquireVsCodeApi = () => ({ postMessage: () => {}, getState: () => undefined, setState: () => {} })

// webview 装配在 import 时刻读 DOM（`state.js` 取 `#messages` / `#subagent-activity`；输入面板核件按
// `#toolbar` 宿主自建整段）——先立宿主再取件。
const messagesEl = document.createElement("div")
messagesEl.id = "messages"
document.body.appendChild(messagesEl)
const activityEl = document.createElement("div")
activityEl.id = "subagent-activity"
document.body.appendChild(activityEl)
const toolbarEl = document.createElement("div")
toolbarEl.id = "toolbar"
document.body.appendChild(toolbarEl)

const { subagentChunk } = await import("../../thincoder-vscode/webview/streaming.js")
const { configureAdvisorPaint, flushAdvisorPaint } = await import(
  "../../thincoder-vscode/node_modules/@thincoder/render-core/flow/block.mjs"
)

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const VIEW = 240
const SENTENCE = "子代理块的正文一句话。"
const OPENING = SENTENCE.repeat(30) // 首绘就撑出滚动（基线可贴底）
const GROWTH = SENTENCE.repeat(40) // 变高的一截：足以让「钳在旧高度」读出正离底
const SUB = "advisor#1"

/** 内容区装上排版读数（见档头）：高度 = 底 40 + 已绘正文的 HTML 长度。 */
function layOut(content) {
  const state = { top: 0 }
  const painted = () => {
    let n = 0
    for (const body of content.querySelectorAll(".advisor-md")) n += body.innerHTML.length
    return n
  }
  const maxTop = () => Math.max(0, content.scrollHeight - VIEW)
  Object.defineProperty(content, "clientHeight", { get: () => VIEW, configurable: true })
  Object.defineProperty(content, "scrollHeight", { get: () => 40 + painted(), configurable: true })
  Object.defineProperty(content, "scrollTop", {
    get: () => state.top,
    set: (value) => { state.top = Math.max(0, Math.min(Number(value) || 0, maxTop())) },
    configurable: true,
  })
  return {
    pinToBottom() { state.top = maxTop() },
    get top() { return state.top },
    get gap() { return content.scrollHeight - state.top - VIEW },
    get scrollable() { return content.scrollHeight > VIEW },
  }
}

test("VSC 11-1 跟随中正文经帧合并变高后块内容区仍贴底；让位期帧尾零写", async () => {
  // 流的帧队列：核降频墙（50ms）未过时它会自己重排，故「跑到真的应用一帧」才返回。
  const streamFrames = []
  globalThis.requestAnimationFrame = (cb) => streamFrames.push(cb)
  const runStreamFrame = async () => {
    for (let i = 0; i < 200; i++) {
      for (const cb of streamFrames.splice(0)) cb()
      if (streamFrames.length === 0) return // 刚跑的就是应用帧（脏集已清，核不再重排）
      await sleep(10) // 降频墙未过：等真实时间越过它再跑核重排的那一帧
    }
    throw new Error("流式帧尾在 2s 内没有应用一帧")
  }

  // 正文帧队列：排队的回调由 `runPaintFrame` 在帧尾**之后**才跑——真浏览器里它就是紧随的下一帧。
  let paintClock = 0
  const heldPaint = []
  configureAdvisorPaint({ raf: (cb) => heldPaint.push(cb), now: () => paintClock })
  const runPaintFrame = () => { paintClock += 1000; for (const cb of heldPaint.splice(0)) cb() }

  try {
    // ① 子代理出第一段：块出生进活动区，正文进入块侧帧合并队列；同步尾帧先把首段落定（基线读数）。
    subagentChunk({ name: `sub:${SUB}`, role: "advisor", id: 1, kind: "text", text: OPENING })
    const block = activityEl.querySelector(".sub-block")
    assert.ok(block, "子代理块出生在活动区（用户看得见）")
    const content = block.querySelector(".advisor-content")
    assert.ok(content, "块有内容区")
    const layout = layOut(content) // 装上滚动读数（真浏览器由引擎给）
    flushAdvisorPaint() // 首段落地（帧合并的同步尾帧导出）
    runPaintFrame() // 跑掉排队的那一帧（脏集已空 ⇒ 零重绘）：单飞标记复位，后两段才有自己的帧
    layout.pinToBottom() // 用户在底部：跟随即钉底
    assert.ok(layout.scrollable, "基线：正文已撑出滚动（读数是「已绘正文」的高度）")
    assert.equal(layout.gap, 0, "基线：跟随中已贴底")

    // ② 正文变高一截：chunk 只入队；流式帧尾先到，正文帧后到。
    subagentChunk({ name: `sub:${SUB}`, role: "advisor", id: 1, kind: "text", text: GROWTH })
    await runStreamFrame()
    runPaintFrame()
    assert.equal(layout.gap, 0, "跟随状态下正文经帧合并变高之后块内容区仍贴底（离底为 0）")

    // ③ 让位：用户上滚（pin 观察置假）后帧尾零写视口，回底钮仍在场。
    content._pinFollow = false
    const yieldedTop = layout.top
    subagentChunk({ name: `sub:${SUB}`, role: "advisor", id: 1, kind: "text", text: GROWTH })
    await runStreamFrame()
    runPaintFrame()
    assert.equal(layout.top, yieldedTop, "让位期帧尾零写：scrollTop 逐字不变")
    assert.ok(layout.gap > 0, "内容变高而视口不动 ⇒ 离底变大（不夺阅读位）")
    assert.ok(block.querySelector(".sub-follow-btn"), "回底钮仍在场")
  } finally {
    configureAdvisorPaint() // 复原模块级帧合并（注入不留到用例之外）
    globalThis.requestAnimationFrame = domRaf
  }
})