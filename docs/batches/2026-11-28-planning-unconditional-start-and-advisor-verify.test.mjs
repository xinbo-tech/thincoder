/**
 * Batch unit/integration tests for:
 * 1. Unconditional start planning (no complexity/triviality filtering)
 * 2. Dedicated `advisor` review verification planning trigger (both sync tool return & async digest delivery)
 */
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import {
  PLANNING_DEFAULTS,
  resolvePlanningConfig,
  shouldPlanOnStart,
  extractAdvisorReviewType,
  isAdvisorReviewCall,
  isMilestoneToolCall,
  createPlanningState,
  recordPlanningTurnOutcome,
  pickPlanningTrigger,
  buildPlanningPromptMessage,
  runPlanningStep,
} from "../../thincoder-core/agent/planning-step.mjs"
import { DEFAULTS } from "../../thincoder-core/config-defaults.mjs"
import { runTurnLoop } from "../../thincoder-core/agent/turn-loop.mjs"

const mkResult = (name, args, output = "ok", ok = true) => ({
  toolCall: { name, arguments: typeof args === "string" ? args : JSON.stringify(args ?? {}) },
  ok,
  output,
})

/** Start a tiny OpenAI-compatible SSE mock server that replays scripted replies in order. */
async function withMockOpenAI(replies, fn) {
  const seenRequests = []
  let idx = 0
  const server = http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"))
    seenRequests.push(body)
    const spec = replies[Math.min(idx++, replies.length - 1)]
    res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8" })
    const delta = {}
    if (spec.content) delta.content = spec.content
    if (spec.toolCalls) {
      delta.tool_calls = spec.toolCalls.map((tc, i) => ({
        index: i,
        id: tc.id,
        type: "function",
        function: { name: tc.name, arguments: tc.arguments },
      }))
    }
    res.write(`data: ${JSON.stringify({ id: "cmpl-1", choices: [{ index: 0, delta, finish_reason: null }] })}\n\n`)
    res.write(`data: ${JSON.stringify({ id: "cmpl-1", choices: [{ index: 0, delta: {}, finish_reason: spec.toolCalls ? "tool_calls" : "stop" }] })}\n\n`)
    res.write("data: [DONE]\n\n")
    res.end()
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  const { port } = server.address()
  const provider = {
    name: "mock-openai",
    api: "openai",
    baseURL: `http://127.0.0.1:${port}/v1`,
    apiKey: "test-key",
    model: "gpt-4o-mini",
  }
  try {
    return await fn({ provider, seenRequests })
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
}

describe("1. Unconditional start planning (no task complexity gating)", () => {
  it("shouldPlanOnStart returns true for every non-empty user input regardless of complexity", () => {
    const inputs = [
      "你好",
      "hi",
      "好的",
      "继续",
      "A",
      "读一下 README.md",
      "修一个 typo",
      "重构整个认证系统并补齐端到端测试",
    ]
    for (const input of inputs) {
      assert.equal(shouldPlanOnStart(input), true, `expected true for ${JSON.stringify(input)}`)
    }
  })

  it("shouldPlanOnStart returns false only for empty/whitespace/non-string input", () => {
    assert.equal(shouldPlanOnStart(""), false)
    assert.equal(shouldPlanOnStart("   \n\t "), false)
    assert.equal(shouldPlanOnStart(null), false)
    assert.equal(shouldPlanOnStart(undefined), false)
  })

  it("pickPlanningTrigger emits 'start' on turn 0 even for trivial single-word inputs", () => {
    const cfg = { ...PLANNING_DEFAULTS, enabled: true }
    const state = createPlanningState()
    assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "你好" }), "start")
    assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "继续" }), "start")
    assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "帮我改一行注释" }), "start")
    assert.equal(pickPlanningTrigger(state, { ...cfg, onStart: false }, { turn: 0, input: "重构" }), null)
  })
})

describe("2. Dedicated advisor review planning trigger & anti-rubber-stamping guidance", () => {
  it("PLANNING_DEFAULTS and config-defaults both enable onAdvisor by default", () => {
    assert.equal(PLANNING_DEFAULTS.onAdvisor, true)
    assert.equal(DEFAULTS.agent.planningNextMoves.onAdvisor, true)
  })

  it("extractAdvisorReviewType / isAdvisorReviewCall classify sync design & code advisor reviews cleanly", () => {
    const designSync = mkResult("advisor", { type: "design", async: false }, "## 评审结论\n1. ...")
    const codeSync = mkResult("advisor", { type: "code", async: false }, "## Code Review\n...")
    const unknownSync = mkResult("advisor", { async: false }, "ok")
    const asyncAck = mkResult("advisor", { type: "code", async: true }, "review started in the background")
    const asyncTextAck = mkResult("advisor", { type: "design" }, "Advisor (adv-2) launched in background. Continue working.")
    const refused = mkResult("advisor", { type: "code", async: false }, "Advisor: launch refused — another advisor is active")
    const missingAsync = mkResult("advisor", { type: "code" }, "Advisor: async is required — pass true or false.")
    const failure = mkResult("advisor", { type: "design", async: false }, "Advisor: review failure — 本轮未产出可用结论")
    const errored = mkResult("advisor", { type: "code", async: false }, "Error: failed", false)

    assert.equal(extractAdvisorReviewType(designSync), "design")
    assert.equal(extractAdvisorReviewType(codeSync), "code")
    assert.equal(extractAdvisorReviewType(unknownSync), "unknown")
    assert.equal(extractAdvisorReviewType(asyncAck), null)
    assert.equal(extractAdvisorReviewType(asyncTextAck), null)
    assert.equal(extractAdvisorReviewType(refused), null)
    assert.equal(extractAdvisorReviewType(missingAsync), null)
    assert.equal(extractAdvisorReviewType(failure), null)
    assert.equal(extractAdvisorReviewType(errored), null)

    assert.equal(isAdvisorReviewCall(designSync), true)
    assert.equal(isAdvisorReviewCall(codeSync), true)
    assert.equal(isAdvisorReviewCall(asyncAck), false)
    assert.equal(isAdvisorReviewCall(refused), false)
  })

  it("isMilestoneToolCall no longer absorbs advisor, while keeping step and sync subagent", () => {
    assert.equal(isMilestoneToolCall(mkResult("advisor", { type: "code", async: false }, "review")), false)
    assert.equal(isMilestoneToolCall(mkResult("step", {}, "done")), true)
    assert.equal(isMilestoneToolCall(mkResult("subagent", { action: "spawn", async: false }, "done")), true)
    assert.equal(isMilestoneToolCall(mkResult("subagent", { action: "spawn", async: true }, "launched")), false)
  })

  it("recordPlanningTurnOutcome + pickPlanningTrigger gives advisor top priority over compaction/milestone and bypasses cooldown", () => {
    const cfg = { ...PLANNING_DEFAULTS, enabled: true, minCooldownTurns: 5 }
    const state = createPlanningState()
    state.lastPlanTurn = 1
    state.justCompacted = true

    recordPlanningTurnOutcome(state, {
      results: [
        mkResult("advisor", { type: "design", async: false }, "评审建议：..."),
        mkResult("step", {}, "step done"),
      ],
    })

    assert.deepEqual(state.advisorReviewTypes, ["design"])
    assert.equal(pickPlanningTrigger(state, cfg, { turn: 2 }), "advisor")
    assert.equal(pickPlanningTrigger(state, { ...cfg, onAdvisor: false }, { turn: 2 }), "compaction")
  })

  it("resolvePlanningConfig skips normal autoTurn, but enables advisorOnly mode when async advisor digest is delivered", () => {
    const agent = { config: { agent: { mode: "normal", planningNextMoves: { enabled: true } } } }

    const normalAuto = resolvePlanningConfig(agent, { depth: 0, autoTurn: true, hasAdvisorDelivery: false })
    assert.equal(normalAuto, null)

    const advisorAuto = resolvePlanningConfig(agent, { depth: 0, autoTurn: true, hasAdvisorDelivery: true })
    assert.ok(advisorAuto)
    assert.equal(advisorAuto.enabled, true)
    assert.equal(advisorAuto.advisorOnly, true)

    const state = createPlanningState({ advisorReviewTypes: ["code"] })
    assert.equal(pickPlanningTrigger(state, advisorAuto, { turn: 0, input: "" }), "advisor")

    // After advisor verification runs, advisorOnly mode does not fire start or interval triggers
    state.advisorReviewTypes = []
    state.turnsSincePlan = 5
    assert.equal(pickPlanningTrigger(state, advisorAuto, { turn: 0, input: "something" }), null)
    assert.equal(pickPlanningTrigger(state, advisorAuto, { turn: 3 }), null)

    // Respects explicit onAdvisor: false even on async advisor delivery
    const disabledAdvisorAgent = { config: { agent: { mode: "normal", planningNextMoves: { enabled: true, onAdvisor: false } } } }
    assert.equal(resolvePlanningConfig(disabledAdvisorAgent, { depth: 0, autoTurn: true, hasAdvisorDelivery: true }), null)
  })

  it("buildPlanningPromptMessage warns against swallowing advisor findings whole and names design/code scope", () => {
    const designPrompt = buildPlanningPromptMessage({
      trigger: "advisor",
      turn: 3,
      advisorReviewTypes: ["design"],
      goal: "完成方案设计",
      checklist: "CHECKLIST",
    })
    assert.match(designPrompt, /文档\/设计评审/)
    assert.match(designPrompt, /严禁囫囵吞枣/)
    assert.match(designPrompt, /核实/)
    assert.match(designPrompt, /误判或越界/)

    const codePrompt = buildPlanningPromptMessage({
      trigger: "advisor",
      turn: 0,
      advisorReviewTypes: ["code"],
      goal: "修复并发竞态",
      checklist: "CHECKLIST",
    })
    assert.match(codePrompt, /代码评审/)
    assert.match(codePrompt, /严禁囫囵吞枣/)
    assert.match(codePrompt, /核实/)
  })

  it("runPlanningStep emits dynamic scope label via onReasoning(phase:'planning') and clears advisorReviewTypes after running", async () => {
    await withMockOpenAI(
      [{ content: "1. 评审意见 A 对应 foo.mjs:12，先 read 核实后再决定是否改动。\n2. 评审意见 B 与现状不符，需核实后据实反驳。" }],
      async ({ provider, seenRequests }) => {
        const chunks = []
        const agent = {
          history: [{ messages: [{ role: "user", content: "检查本次架构变更" }] }],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true } }, traces: { enabled: false } },
          provider,
          _pendingTimers: [],
          _tasks: [],
        }
        const cfg = resolvePlanningConfig(agent, { depth: 0, autoTurn: true, hasAdvisorDelivery: true })
        const state = createPlanningState({ advisorReviewTypes: ["design"] })

        const res = await runPlanningStep(agent, {
          trigger: "advisor",
          cfg,
          state,
          systemPrompt: "sys",
          toolSchemas: [],
          toolByName: new Map(),
          callbacks: {
            onReasoning: (text, meta) => chunks.push({ text, meta }),
          },
          depth: 0,
          turn: 0,
          input: "",
        })

        assert.ok(res)
        assert.equal(state.advisorReviewTypes.length, 0)
        assert.equal(chunks[0].meta.phase, "planning")
        assert.equal(chunks[0].meta.trigger, "advisor")
        assert.equal(chunks[0].text, "**[文档/设计评审结论核实规划]**\n")
        assert.match(seenRequests[0].messages.at(-1).content, /文档\/设计评审/)
        assert.match(seenRequests[0].messages.at(-1).content, /严禁囫囵吞枣/)
      },
    )
  })

  it("runTurnLoop consumes agent._deliveredAdvisorReviews on async autoTurn and runs advisor planning before answering", async () => {
    await withMockOpenAI(
      [
        { content: "1. 先用 read 核实 advisor 提到的代码位置，不盲目删除。" },
        { content: "已先核实代码现状再做处理。" },
      ],
      async ({ provider, seenRequests }) => {
        const planningHeaders = []
        const agent = {
          history: [{ messages: [{ role: "user", content: "[Async result: advisor (adv-9, code)]\n建议立刻删除整个模块" }] }],
          config: {
            agent: { mode: "normal", planningNextMoves: { enabled: true }, maxTurns: 3 },
            traces: { enabled: false },
          },
          provider,
          _deliveredAdvisorReviews: [{ id: "adv-9", reviewType: "code" }],
          _pendingTimers: [],
          _pendingAsyncResults: [],
          _tasks: [],
          _advisorRound: 0,
          _totalUsage: { promptTokens: 0, completionTokens: 0 },
          _lastContextTokens: 0,
          _compactCount: 0,
          _emptyResponseRetries: 0,
          _contextBudget: { limit: 128000 },
        }

        const out = await runTurnLoop(agent, {
          systemPrompt: "sys",
          toolSchemas: [],
          toolByName: new Map(),
          maxTurns: 3,
          threshold: 100000,
          streamOutput: false,
          callbacks: {
            onReasoning: (text, meta) => {
              if (meta?.phase === "planning" && text.startsWith("**[")) {
                planningHeaders.push({ trigger: meta.trigger, text: text.trim() })
              }
            },
          },
          signal: undefined,
          depth: 0,
          autoTurn: true,
          upstreamTurn: false,
        })

        assert.equal(agent._deliveredAdvisorReviews.length, 0)
        assert.equal(seenRequests.length, 2)
        assert.deepEqual(planningHeaders, [{ trigger: "advisor", text: "**[代码评审结论核实规划]**" }])
        assert.match(seenRequests[0].messages.at(-1).content, /代码评审/)
        assert.match(seenRequests[0].messages.at(-1).content, /严禁囫囵吞枣/)
        assert.equal(out, "已先核实代码现状再做处理。")
      },
    )
  })

  it("runTurnLoop triggers unconditional start planning (even for 'hi') AND sync advisor verification planning in sequence", async () => {
    await withMockOpenAI(
      [
        { content: "1. 开局规划：先调用同步 code advisor。" },
        { content: "", toolCalls: [{ id: "tc1", name: "advisor", arguments: JSON.stringify({ type: "code", async: false }) }] },
        { content: "1. 核实评审意见：先 read 查 line 42 确认是否真有竞态，切勿囫囵吞枣重写。" },
        { content: "已核实完毕，完成回复。" },
      ],
      async ({ provider, seenRequests }) => {
        const planningHeaders = []
        const advisorTool = {
          name: "advisor",
          readOnly: true,
          execute: async () => "## 代码评审意见\n1. line 42 存在潜在竞态，请重写整个锁管理器。",
        }
        const agent = {
          history: [{ messages: [{ role: "user", content: "hi" }] }],
          config: {
            agent: { mode: "normal", planningNextMoves: { enabled: true }, maxTurns: 4 },
            traces: { enabled: false },
          },
          provider,
          _pendingTimers: [],
          _pendingAsyncResults: [],
          _tasks: [],
          _advisorRound: 0,
          _totalUsage: { promptTokens: 0, completionTokens: 0 },
          _lastContextTokens: 0,
          _compactCount: 0,
          _emptyResponseRetries: 0,
          _contextBudget: { limit: 128000 },
        }

        const out = await runTurnLoop(agent, {
          systemPrompt: "sys",
          toolSchemas: [{ type: "function", function: { name: "advisor", description: "advisor", parameters: { type: "object", properties: {} } } }],
          toolByName: new Map([["advisor", advisorTool]]),
          maxTurns: 4,
          threshold: 100000,
          streamOutput: false,
          callbacks: {
            onPermissionRequest: async () => true,
            onReasoning: (text, meta) => {
              if (meta?.phase === "planning" && text.startsWith("**[")) {
                planningHeaders.push({ trigger: meta.trigger, text: text.trim() })
              }
            },
          },
          signal: undefined,
          depth: 0,
          autoTurn: false,
          upstreamTurn: false,
        })

        assert.equal(seenRequests.length, 4, `headers=${JSON.stringify(planningHeaders)} reqCount=${seenRequests.length} lastMsgs=${JSON.stringify(seenRequests.at(-1)?.messages?.slice(-3))}`)
        assert.deepEqual(planningHeaders, [
          { trigger: "start", text: "**[开局规划]**" },
          { trigger: "advisor", text: "**[代码评审结论核实规划]**" },
        ])
        assert.match(seenRequests[2].messages.at(-1).content, /代码评审/)
        assert.match(seenRequests[2].messages.at(-1).content, /严禁囫囵吞枣/)
        assert.equal(out, "已核实完毕，完成回复。")
      },
    )
  })
})
