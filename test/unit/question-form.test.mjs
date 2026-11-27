import test from "node:test"
import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { pathToFileURL } from "node:url"
import { resolve } from "node:path"
import { readFileSync } from "node:fs"

import {
  questionTool,
  formatMultiQuestionAnswers,
  MAX_QUESTION_CHARS,
  MAX_OPTIONS_PER_QUESTION,
  MAX_QUESTIONS_PER_BATCH,
} from "../../thincoder-core/tools/question.mjs"
import { buildPlanningPromptMessage } from "../../thincoder-core/agent/planning-step.mjs"
import { renderQuestionCard } from "../../thincoder-render-core/cards/question.mjs"
import { createInteraction, QUESTION_CUSTOM } from "../../thincoder-cli/src/tui/interaction.mjs"
import { handleQuestionMode } from "../../thincoder-cli/src/tui/key-modes.mjs"
import { renderStatus } from "../../thincoder-cli/src/tui/status-line.mjs"
import { createGates } from "../../thincoder-desktop/src/main/suspensions.mjs"

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("/rc/")) {
      const target = resolve(process.cwd(), "thincoder-render-core", specifier.slice(4))
      return { url: pathToFileURL(target).href, shortCircuit: true }
    }
    return nextResolve(specifier, context)
  },
})

const { onQuestion } = await import("../../thincoder-desktop/renderer/questions.mjs")
const { questionCardNode } = await import("../../thincoder-desktop/renderer/views/question.mjs")

/** 极简 DOM 桩（仅够驱动 renderQuestionCard 单测，零第三方依赖）。 */
function makeFakeDocument() {
  class FakeClassList {
    constructor(el) { this._el = el; this._set = new Set() }
    add(...names) { for (const n of names) if (n) this._set.add(n); this._sync() }
    remove(...names) { for (const n of names) this._set.delete(n); this._sync() }
    contains(name) { return this._set.has(name) }
    _sync() { this._el._className = [...this._set].join(" ") }
    _reset(str) {
      this._set = new Set(String(str ?? "").split(/\s+/).filter(Boolean))
      this._el._className = [...this._set].join(" ")
    }
  }
  class FakeEl {
    constructor(tag) {
      this.tagName = tag.toUpperCase()
      this.children = []
      this.attrs = new Map()
      this.dataset = {}
      this.listeners = new Map()
      this._className = ""
      this.classList = new FakeClassList(this)
      this._textContent = ""
      this._innerHTML = ""
      this.value = ""
      this.disabled = false
      this.focused = false
    }
    get className() { return this._className }
    set className(v) { this.classList._reset(v) }
    get textContent() {
      if (this.children.length === 0) return this._textContent || this._innerHTML.replace(/<[^>]+>/g, "")
      return this.children.map((c) => c.textContent).join("")
    }
    set textContent(v) { this._textContent = String(v ?? ""); this.children = [] }
    get innerHTML() { return this._innerHTML }
    set innerHTML(v) { this._innerHTML = String(v ?? ""); this.children = [] }
    setAttribute(k, v) { this.attrs.set(k, String(v)) }
    getAttribute(k) { return this.attrs.get(k) ?? null }
    appendChild(child) { this.children.push(child); return child }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, [])
      this.listeners.get(type).push(fn)
    }
    dispatch(type, ev = {}) {
      for (const fn of this.listeners.get(type) ?? []) fn(ev)
    }
    click() {
      if (this.disabled) return
      this.dispatch("click", {})
    }
    focus() { this.focused = true }
    querySelectorAll(sel) {
      const out = []
      const match = (node) => {
        if (sel.startsWith(".")) return node.classList.contains(sel.slice(1))
        return node.tagName.toLowerCase() === sel.toLowerCase()
      }
      const walk = (node) => {
        for (const c of node.children) {
          if (match(c)) out.push(c)
          walk(c)
        }
      }
      walk(this)
      return out
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null }
  }
  return { createElement: (tag) => new FakeEl(tag) }
}

test("questionTool validates single and batched multi-question inputs and delegates cleanly", async () => {
  const calls = []
  const ctx = {
    onQuestion: async (q, opts, meta) => {
      calls.push({ q, opts, meta })
      return "ok"
    },
  }

  // Single question unchanged
  assert.equal(await questionTool.execute({ question: "部署方式？", options: ["纯内网", "云端"] }, ctx), "ok")
  assert.deepEqual(calls.at(-1), { q: "部署方式？", opts: ["纯内网", "云端"], meta: undefined })

  // Single-question mechanical caps preserved
  const tooLong = await questionTool.execute({ question: "x".repeat(MAX_QUESTION_CHARS + 1) }, ctx)
  assert.match(tooLong, /too long/)
  const tooManyOpts = await questionTool.execute({ question: "选一个", options: ["1", "2", "3", "4", "5"] }, ctx)
  assert.match(tooManyOpts, /too many options/)

  // 1-item questions delegates to single-question flow (no extra submit step)
  assert.equal(await questionTool.execute({ questions: [{ question: "需要 GPU 吗？", options: ["是", "否"] }] }, ctx), "ok")
  assert.deepEqual(calls.at(-1), { q: "需要 GPU 吗？", opts: ["是", "否"], meta: undefined })

  // 2-4 questions passes summary + meta.questions
  const batchRes = await questionTool.execute({
    questions: [
      { question: "数据能否出内网？", options: ["必须纯内网", "可调云 API"] },
      { question: "月单证量级？", options: [{ label: "<1万" }, { text: "1-10万" }] },
      { question: "补充要求（可自由填写）" },
    ],
  }, ctx)
  assert.equal(batchRes, "ok")
  const last = calls.at(-1)
  assert.match(last.q, /1\. 数据能否出内网？/)
  assert.deepEqual(last.opts, [])
  assert.equal(last.meta.questions.length, 3)
  assert.deepEqual(last.meta.questions[1].options, ["<1万", "1-10万"])
  assert.deepEqual(last.meta.questions[2].options, [])

  // Batch mechanical limits
  assert.match(await questionTool.execute({ questions: [] }, ctx), /must not be empty/)
  assert.match(
    await questionTool.execute({
      questions: Array.from({ length: MAX_QUESTIONS_PER_BATCH + 1 }, (_, i) => ({ question: `Q${i + 1}` })),
    }, ctx),
    /too many questions/,
  )
  assert.match(
    await questionTool.execute({
      questions: [{ question: "Q1" }, { question: "Q2", options: Array.from({ length: MAX_OPTIONS_PER_QUESTION + 1 }, String) }],
    }, ctx),
    /question #2 has too many options/,
  )
})

test("renderQuestionCard multi-question form supports preset + custom free input and keeps submit text invariant", () => {
  const prevDoc = globalThis.document
  globalThis.document = makeFakeDocument()
  try {
    const emitted = []
    const t = (k) => ({
      "question.label": "提问",
      "question.mark": "❯",
      "question.submit": "发送",
      "question.customPlaceholder": "或输入你自己的回答…",
      "question.placeholder": "输入你的回答…",
      "question.cancel": "取消",
    }[k] ?? k)

    const el = renderQuestionCard({
      promptId: "p-42",
      questions: [
        { question: "数据能否出内网？", options: ["必须纯内网", "允许云 API"] },
        { question: "主要单证类型？", options: ["提单/装箱单", "增值税发票"] },
        { question: "其他约束" },
      ],
    }, {
      t,
      emit: (type, payload) => emitted.push({ type, payload }),
    })

    const initialTextContent = el.textContent
    const items = el.querySelectorAll(".question-item")
    assert.equal(items.length, 3)

    // Every single question item has a free-text input
    for (const item of items) {
      assert.ok(item.querySelector(".question-input"), "each item must expose a free-text input")
    }

    const submitBtn = el.querySelector(".question-submit")
    assert.equal(submitBtn.disabled, true)

    // Pick preset option on Q1
    const q1Btns = items[0].querySelectorAll(".question-option")
    q1Btns[0].click()
    assert.equal(q1Btns[0].classList.contains("selected"), true)
    assert.equal(submitBtn.disabled, false)

    // Type custom answer on Q2 (overrides options!)
    const q2Btns = items[1].querySelectorAll(".question-option")
    q2Btns[1].click()
    assert.equal(q2Btns[1].classList.contains("selected"), true)
    const q2Input = items[1].querySelector(".question-input")
    q2Input.value = "手写医疗票据 + 海运提单"
    q2Input.dispatch("input")
    assert.equal(q2Btns[1].classList.contains("selected"), false)
    assert.equal(q2Input.classList.contains("selected"), true)

    // IME composition Enter must not submit
    const q3Input = items[2].querySelector(".question-input")
    q3Input.value = "月处理约 5 万页"
    q3Input.dispatch("input")
    q3Input.dispatch("keydown", { key: "Enter", isComposing: true })
    assert.equal(emitted.length, 0)

    // Text content stayed invariant so Desktop mountCards signature never resets live drafts
    assert.equal(el.textContent, initialTextContent)

    // Submit via button
    submitBtn.click()
    assert.equal(emitted.length, 1)
    assert.equal(emitted[0].type, "questionResponse")
    assert.equal(emitted[0].payload.promptId, "p-42")
    assert.equal(
      emitted[0].payload.answer,
      formatMultiQuestionAnswers(
        [
          { question: "数据能否出内网？" },
          { question: "主要单证类型？" },
          { question: "其他约束" },
        ],
        ["必须纯内网", "手写医疗票据 + 海运提单", "月处理约 5 万页"],
      ),
    )

    // Cancel emits answer: null
    const cancelBtn = el.querySelector(".deny")
    cancelBtn.click()
    assert.equal(emitted.length, 2)
    assert.equal(emitted[1].payload.answer, null)
  } finally {
    globalThis.document = prevDoc
  }
})

test("CLI TUI multi-question stepper supports preset choice, custom free input, back-step, and formatted resolve", async () => {
  const lines = []
  const state = {
    question: null,
    status: "Ready",
    input: [],
    scroll: 0,
    tasks: [],
    tokens: { prompt: 0, completion: 0, reasoningTokens: 0, cacheHit: 0, cacheMiss: 0 },
    ctxCache: { pct: 0, tokens: 0, threshold: 0 },
  }
  const agent = { config: {}, history: [], _currentTurn: 0, _maxTurns: 0 }
  const pushLine = (text) => lines.push(text)
  const pushLabel = (text) => lines.push(text)
  const render = () => {}
  const { askQuestion } = createInteraction({ agent, state, pushLine, pushLabel, render, summarize: () => "" })

  const p = askQuestion("1. Q1\n2. Q2\n3. Q3", [], {
    questions: [
      { question: "数据能否出内网？", options: ["纯内网", "云 API"] },
      { question: "单证类型？", options: ["发票", "提单"] },
      { question: "补充备注" },
    ],
  })

  // Step 1/3 starts in options mode with QUESTION_CUSTOM appended
  assert.equal(state.question.index, 0)
  assert.equal(state.question.options.at(-1), QUESTION_CUSTOM)
  assert.match(renderStatus(state, agent, 120, []), /\[1\/3\]/)

  // Pick option 0 ("纯内网") → advances to step 2/3
  handleQuestionMode("", { name: "return" }, { state, pushLine, render })
  assert.equal(state.question.index, 1)
  assert.match(renderStatus(state, agent, 120, []), /\[2\/3\]/)

  // Step back to 1/3 with left arrow, then forward again
  handleQuestionMode("", { name: "left" }, { state, pushLine, render })
  assert.equal(state.question.index, 0)
  handleQuestionMode("", { name: "return" }, { state, pushLine, render })
  assert.equal(state.question.index, 1)

  // On step 2/3, navigate to QUESTION_CUSTOM ("✍ Custom answer…") and switch to free text
  handleQuestionMode("", { name: "down" }, { state, pushLine, render })
  handleQuestionMode("", { name: "down" }, { state, pushLine, render })
  assert.equal(state.question.options[state.question.selected], QUESTION_CUSTOM)
  handleQuestionMode("", { name: "return" }, { state, pushLine, render })
  assert.equal(state.question.options.length, 0)
  handleQuestionMode("海关报关单", {}, { state, pushLine, render })
  handleQuestionMode("", { name: "return" }, { state, pushLine, render })

  // Step 3/3 is pure free-text
  assert.equal(state.question.index, 2)
  assert.equal(state.question.options.length, 0)
  handleQuestionMode("日均 500 份", {}, { state, pushLine, render })
  handleQuestionMode("", { name: "return" }, { state, pushLine, render })

  const answer = await p
  assert.equal(state.question, null)
  assert.equal(
    answer,
    "1. 数据能否出内网？\n   → 纯内网\n2. 单证类型？\n   → 海关报关单\n3. 补充备注\n   → 日均 500 份",
  )
})

test("Desktop suspensions and renderer/questions preserve questions batch payload", async () => {
  const posted = []
  const gates = createGates({
    post: (channel, payload) => posted.push({ channel, payload }),
    agents: new Map(),
  })

  const questions = [
    { question: "能否出内网？", options: ["纯内网", "云端"] },
    { question: "月页数？", options: [] },
  ]
  const pending = gates.askQuestion("sess-1", "1. 能否出内网？\n2. 月页数？", [], { questions })
  assert.equal(posted.length, 1)
  assert.equal(posted[0].channel, "ev:question")
  assert.deepEqual(posted[0].payload.questions, questions)

  const reduced = onQuestion({}, posted[0].payload)
  assert.deepEqual(reduced.questions["sess-1"].questions, questions)

  // Desktop views/question.mjs forwards questions into renderQuestionCard
  const prevDoc = globalThis.document
  globalThis.document = makeFakeDocument()
  try {
    const answers = []
    const card = questionCardNode(reduced.questions["sess-1"], {
      onAnswer: (id, ans) => answers.push({ id, ans }),
    })
    assert.equal(card.getAttribute("data-card"), "question")
    assert.equal(card.querySelectorAll(".question-item").length, 2)
    card.querySelectorAll(".question-option")[0].click()
    card.querySelector(".question-submit").click()
    assert.equal(answers.length, 1)
    assert.equal(answers[0].id, posted[0].payload.promptId)
    assert.match(answers[0].ans, /1\. 能否出内网？\n   → 纯内网/)
  } finally {
    globalThis.document = prevDoc
  }

  const receipt = gates.respond({ promptId: posted[0].payload.promptId, answer: "1. 能否出内网？\n   → 纯内网" })
  assert.deepEqual(receipt, { ok: true })
  assert.equal(await pending, "1. 能否出内网？\n   → 纯内网")
})

test("buildPlanningPromptMessage gates mid-run question hint on interactive canAskUser", () => {
  const interactive = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    canAskUser: true,
    checklist: "checklist",
    shortCadence: true,
  })
  assert.match(interactive, /question/)
  assert.match(interactive, /自由输入/)

  const headless = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    canAskUser: false,
    checklist: "checklist",
    shortCadence: true,
  })
  assert.doesNotMatch(headless, /question/)
})

test("engineering, normal, tool-operations, doc-lookup, and tool-question prompts align on multi-question form without stale single-question bans", () => {
  const promptFiles = [
    "thincoder-core/prompts/persona-engineering.md",
    "thincoder-core/prompts/persona-normal.md",
    "thincoder-core/prompts/knowledge/tool-operations.md",
    "thincoder-core/prompts/knowledge/doc-lookup.md",
    "thincoder-core/prompts/knowledge/tool-question.md",
    "thincoder-core/prompts/planning-next-moves.md",
  ]
  for (const rel of promptFiles) {
    const text = readFileSync(resolve(process.cwd(), rel), "utf8")
    assert.doesNotMatch(text, /一次一问|一次一个问题|一条问题规矩/, `${rel} still contains stale single-question rule`)
    assert.match(text, /questions/, `${rel} should document batched questions form`)
    assert.match(text, /自由输入/, `${rel} should mention free-text custom input`)
  }
})
