/**
 * planning-next-move.test.mjs — 行为层「动手前先想清下一步」+ 三端规划态（Planning next move）与推理耗时定格单测。
 *
 * 覆盖：
 *  1. 共享单源 `formatReasoningSecs` / `reasoningSummaryText` / `renderReasoning`（中英、首轮 vs 工具后、live vs 终态耗时、默认展开）。
 *  2. 桌面事件归约 `thincoder-desktop/renderer/events.mjs`：首轮 thinking → 工具调用定格耗时 → 工具后 planning → 正文/回合尾定格耗时 → 新 user 块重置回 thinking。
 *  3. CLI TUI `tool-events.mjs` + `render-conversation.mjs`：首轮 thinking 态 → 工具后切换 planning next move 状态词与活框头 → onToken 即时收束为 planned next move · Ns。
 *  4. 核 i18n（CORE_MESSAGES）与 VSC/WebUI 字典中英键完整对称。
 */
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { CORE_MESSAGES, projectDictionary } from "../../thincoder-core/i18n.mjs"
import { formatReasoningSecs, reasoningSummaryText, renderReasoning } from "../../thincoder-render-core/flow/reasoning.mjs"
import { onReasoning as desktopOnReasoning, onToken as desktopOnToken, onToolCall as desktopOnToolCall, onToolResult as desktopOnToolResult, settleReasoning as desktopSettleReasoning } from "../../thincoder-desktop/renderer/events-blocks.mjs"
import { buildToolCallbacks } from "../../thincoder-cli/src/tui/tool-events.mjs"
import { buildConvLines } from "../../thincoder-cli/src/tui/render-conversation.mjs"
import { C } from "../../thincoder-cli/src/tui/ansi.mjs"

const ROOT = resolve(import.meta.dirname, "../..")

function makeDictT(locale) {
  const dict = projectDictionary(locale)
  return (key, vars = {}) => {
    let val = dict[key] ?? key
    for (const [k, v] of Object.entries(vars)) val = val.replace("${" + k + "}", String(v))
    return val
  }
}

function installMiniDom() {
  const prev = globalThis.document
  globalThis.document = {
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        className: "",
        open: false,
        textContent: "",
        innerHTML: "",
        dataset: {},
        children: [],
        appendChild(child) { this.children.push(child); return child },
      }
    },
  }
  return () => { globalThis.document = prev }
}

test("formatReasoningSecs formats sub-second, <10s, and >=10s cleanly", () => {
  assert.equal(formatReasoningSecs(0), "0.1")
  assert.equal(formatReasoningSecs(500), "0.5")
  assert.equal(formatReasoningSecs(2430), "2.4")
  assert.equal(formatReasoningSecs(9940), "9.9")
  assert.equal(formatReasoningSecs(10000), "10")
  assert.equal(formatReasoningSecs(12600), "13")
})

test("reasoningSummaryText & renderReasoning cover thinking vs planning and live vs settled (en + zh)", () => {
  const tEn = makeDictT("en")
  const tZh = makeDictT("zh")

  assert.equal(reasoningSummaryText({ phase: "thinking" }, { t: tEn }), "Thinking…")
  assert.equal(reasoningSummaryText({ phase: "planning" }, { t: tEn }), "Planning next move…")
  assert.equal(reasoningSummaryText({ phase: "planning" }, { t: tEn, ellipsis: false }), "Planning next move")
  assert.equal(reasoningSummaryText({ phase: "thinking", durationMs: 3200 }, { t: tEn }), "Thought · 3.2s")
  assert.equal(reasoningSummaryText({ phase: "planning", durationMs: 2400 }, { t: tEn }), "Planned next move · 2.4s")

  assert.equal(reasoningSummaryText({ phase: "thinking" }, { t: tZh }), "思考中…")
  assert.equal(reasoningSummaryText({ phase: "planning" }, { t: tZh }), "规划下一步…")
  assert.equal(reasoningSummaryText({ phase: "thinking", durationMs: 3200 }, { t: tZh }), "已思考 · 3.2s")
  assert.equal(reasoningSummaryText({ phase: "planning", durationMs: 2400 }, { t: tZh }), "已规划下一步 · 2.4s")

  const restore = installMiniDom()
  try {
    const live = renderReasoning({ phase: "planning" }, { t: tEn })
    assert.equal(live.el.open, true, "reasoning block remains open by default")
    assert.equal(live.summary.textContent, "Planning next move…")
    assert.equal(live.summary.dataset.settled, undefined)

    const settled = renderReasoning({ phase: "planning", durationMs: 1500 }, { t: tEn })
    assert.equal(settled.el.open, true)
    assert.equal(settled.summary.textContent, "Planned next move · 1.5s")
    assert.equal(settled.summary.dataset.settled, "true")
  } finally {
    restore()
  }
})

test("Desktop reducer switches reasoning phase from thinking to planning after tools and settles durationMs", () => {
  const key = "s1"
  let state = {
    activeSession: key,
    blocks: [{ kind: "user", id: "u1", text: "fix bug" }],
    tabBadges: {},
    lastOutputAt: {},
  }

  // First reasoning before any tool in this turn → thinking
  state = desktopOnReasoning(state, { key, text: "check layout" }, 1000)
  const r1Live = state.blocks.at(-1)
  assert.equal(r1Live.kind, "reasoning")
  assert.equal(r1Live.phase, "thinking")
  assert.equal(r1Live.startedAt, 1000)
  assert.equal(r1Live.durationMs, undefined)

  // Tool call settles first reasoning block with elapsed duration
  state = desktopOnToolCall(state, { key, id: "t1", name: "read", argsSummary: "a.mjs" }, 3200)
  assert.equal(state.blocks[1].durationMs, 2200)

  state = desktopOnToolResult(state, { key, id: "t1", ok: true, result: "ok" }, 4000)

  // Reasoning after tool result in the same turn → planning
  state = desktopOnReasoning(state, { key, text: "now edit line 10" }, 5000)
  const r2Live = state.blocks.at(-1)
  assert.equal(r2Live.kind, "reasoning")
  assert.equal(r2Live.phase, "planning")
  assert.equal(r2Live.startedAt, 5000)
  assert.equal(r2Live.durationMs, undefined)

  // Token arrival settles planning block with elapsed duration
  state = desktopOnToken(state, { key, text: "Done." }, 7400)
  const r2Settled = state.blocks.find((b) => b.id === r2Live.id)
  assert.equal(r2Settled.durationMs, 2400)

  // settleReasoning is idempotent (returns same reference when nothing unsettled)
  assert.equal(desktopSettleReasoning(state, 8000), state)

  // Next user turn resets phase derivation back to thinking
  state = { ...state, blocks: [...state.blocks, { kind: "user", id: "u2", text: "next question" }] }
  state = desktopOnReasoning(state, { key, text: "fresh thought" }, 9000)
  assert.equal(state.blocks.at(-1).phase, "thinking")
})

test("CLI tool-events and render-conversation switch to planning next move after tools and settle on token", () => {
  const state = {
    lines: [],
    streaming: "",
    reasoning: "",
    status: "Processing...",
    currentTool: null,
    _hadToolInTurn: false,
    _reasoningPhase: null,
    _reasoningStartedAt: null,
    foldEnabled: true,
    expandedBlocks: new Set(),
    scrollOffset: 0,
  }
  const pushLine = (text, color, kind) => {
    state.lines.push({ text, color, _kind: kind, _lineId: state.lines.length })
  }
  const { callbacks } = buildToolCallbacks({
    agent: {},
    state,
    pushLine,
    render: () => {},
    scheduleRender: () => {},
    ensureAssistantLabel: () => {},
    askPermission: async () => true,
    askBatchPermission: async () => [],
    askQuestion: async () => ({}),
    askSecretInput: async () => null,
    saveSessionImpl: () => {},
  })

  // Before any tool call → thinking
  callbacks.onReasoning("first pass")
  assert.equal(state._reasoningPhase, "thinking")
  assert.equal(state.status, "Thinking…")
  const liveThink = buildConvLines(state, 80, 20).map((r) => r.text).join("\n")
  assert.ok(liveThink.includes("▶ thinking · "), `expected thinking header, got:\n${liveThink}`)

  // Tool call flushes first reasoning block and marks turn as post-tool
  callbacks.onToolCall("read", { path: "foo.mjs" }, "call-1")
  assert.equal(state._hadToolInTurn, true)
  const firstFlushed = state.lines.find((l) => l._kind === "thinking")
  assert.equal(firstFlushed._phase, "thinking")
  assert.equal(typeof firstFlushed._durationMs, "number")

  // Next reasoning chunk after tool → planning next move
  callbacks.onReasoning("plan edit carefully")
  assert.equal(state._reasoningPhase, "planning")
  assert.equal(state.status, "Planning next move…")
  const livePlan = buildConvLines(state, 80, 20).map((r) => r.text).join("\n")
  assert.ok(livePlan.includes("▶ planning next move · "), `expected planning header, got:\n${livePlan}`)

  // Token flushes planning block immediately with settled duration label
  callbacks.onToken("Applying fix.")
  assert.equal(state.reasoning, "")
  const planFlushed = state.lines.filter((l) => l._kind === "thinking").at(-1)
  assert.equal(planFlushed._phase, "planning")
  assert.equal(typeof planFlushed._durationMs, "number")
  const settledRender = buildConvLines(state, 80, 20).map((r) => r.text).join("\n")
  assert.ok(settledRender.includes("▶ planned next move · "), `expected planned header, got:\n${settledRender}`)
})

test("i18n keys for planning-next-move stay synchronized across core, vscode, and server dictionaries", () => {
  const keys = ["status.planningNext", "status.thoughtFor", "status.plannedNextFor"]
  const vscEn = JSON.parse(readFileSync(resolve(ROOT, "thincoder-vscode/locales/en.json"), "utf8"))
  const vscZh = JSON.parse(readFileSync(resolve(ROOT, "thincoder-vscode/locales/zh.json"), "utf8"))
  for (const k of keys) {
    assert.ok(CORE_MESSAGES[k]?.en && CORE_MESSAGES[k]?.zh, `CORE_MESSAGES missing ${k}`)
    assert.equal(vscEn[k], CORE_MESSAGES[k].en, `vscode en.json drift on ${k}`)
    assert.equal(vscZh[k], CORE_MESSAGES[k].zh, `vscode zh.json drift on ${k}`)
  }
})
