/**
 * Batch unit & end-to-end tests for:
 * 1. Full async digest turn & timer wake turn planning support (no advisorOnly lock, real user goal anchoring)
 * 2. Dedicated `engDesigner` anti-over-design / anti-over-engineering planning trigger (async delivery + sync tool return)
 * 3. Scoped trigger flag clearing (concurrent advisor + engDesigner don't swallow each other)
 */
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import http from "node:http"
import {
  resolvePlanningConfig,
  classifyDeliveredAsync,
  isEngDesignerToolCall,
  isMilestoneToolCall,
  extractLastRealUserGoal,
  createPlanningState,
  recordPlanningTurnOutcome,
  pickPlanningTrigger,
  buildPlanningPromptMessage,
  runPlanningStep,
} from "../../thincoder-core/agent/planning-step.mjs"
import { runTurnLoop } from "../../thincoder-core/agent/turn-loop.mjs"
import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"

const mkResult = (name, args, output = "ok", ok = true) => ({
  toolCall: { name, arguments: typeof args === "string" ? args : JSON.stringify(args ?? {}) },
  ok,
  output,
})

async function withMockOpenAI(replies, fn) {
  const seenRequests = []
  let idx = 0
  const server = http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    seenRequests.push(JSON.parse(Buffer.concat(chunks).toString("utf8")))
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

describe("1. Delivery classification, sync eng-designer detection & real-user goal anchor", () => {
  it("classifyDeliveredAsync separates advisor, eng-designer, generic async, and skips cancelled", () => {
    assert.deepEqual(
      classifyDeliveredAsync({ role: "advisor", reviewType: "design", report: "## 评审\n..." }),
      { kind: "advisor", role: "advisor", reviewType: "design" },
    )
    assert.deepEqual(
      classifyDeliveredAsync({ role: "advisor", reviewType: "code", report: "Advisor: review failure — ..." }),
      { kind: "async", role: "advisor", ok: false },
    )
    assert.deepEqual(
      classifyDeliveredAsync({ role: "eng-designer", report: "## 设计方案\n..." }),
      { kind: "engDesigner", role: "eng-designer" },
    )
    assert.deepEqual(
      classifyDeliveredAsync({ role: "eng-designer", error: "timeout" }),
      { kind: "async", role: "eng-designer", ok: false },
    )
    assert.equal(classifyDeliveredAsync({ role: "eng-designer", cancelled: true }), null)
    assert.deepEqual(
      classifyDeliveredAsync({ role: "explore", report: "found 3 files" }),
      { kind: "async", role: "explore", ok: true },
    )
    assert.deepEqual(
      classifyDeliveredAsync({ role: "consult", report: "consensus" }),
      { kind: "async", role: "consult", ok: true },
    )
  })

  it("isEngDesignerToolCall separates sync eng-designer from generic milestone tools", () => {
    const syncDesigner = mkResult("subagent", { action: "spawn", role: "eng-designer", async: false }, "design ready")
    const asyncDesigner = mkResult("subagent", { action: "spawn", role: "eng-designer", async: true }, "launched")
    const errDesigner = mkResult("subagent", { action: "spawn", role: "eng-designer", async: false }, "Error: fail", false)
    const syncCoder = mkResult("subagent", { action: "spawn", role: "eng-coder", async: false }, "coded")

    assert.equal(isEngDesignerToolCall(syncDesigner), true)
    assert.equal(isMilestoneToolCall(syncDesigner), false)
    assert.equal(isEngDesignerToolCall(asyncDesigner), false)
    assert.equal(isEngDesignerToolCall(errDesigner), false)
    assert.equal(isEngDesignerToolCall(syncCoder), false)
    assert.equal(isMilestoneToolCall(syncCoder), true)
  })

  it("extractLastRealUserGoal skips assistant turns and synthetic system/async user messages", () => {
    const history = [
      { messages: [{ role: "user", content: "把任务清单的自动收口逻辑重构精简" }, { role: "assistant", content: "先派 eng-designer 设计。" }] },
      { messages: [{ role: "user", content: "[System reminder: async subagent #1 (eng-designer) finished]\n..." }, { role: "assistant", content: "收到" }] },
    ]
    assert.equal(extractLastRealUserGoal(history), "把任务清单的自动收口逻辑重构精简")
  })
})

describe("2. Async digest & timer wake trigger policy and scoped flag clearing", () => {
  const mkAgent = (overrides = {}) => ({
    config: { agent: { mode: "normal", planningNextMoves: { enabled: true, ...overrides } } },
  })

  it("resolvePlanningConfig enables non-upstream autoTurn & timerTurn while keeping upstreamTurn off", () => {
    const agent = mkAgent()
    assert.equal(resolvePlanningConfig(agent, { depth: 0, autoTurn: true, upstreamTurn: true }), null)

    const digestCfg = resolvePlanningConfig(agent, { depth: 0, autoTurn: true, upstreamTurn: false, timerTurn: false })
    assert.ok(digestCfg)
    assert.equal(digestCfg.autoTurn, true)
    assert.equal(digestCfg.timerTurn, false)

    const timerCfg = resolvePlanningConfig(agent, { depth: 0, autoTurn: true, upstreamTurn: false, timerTurn: true })
    assert.ok(timerCfg)
    assert.equal(timerCfg.autoTurn, true)
    assert.equal(timerCfg.timerTurn, true)
  })

  it("pickPlanningTrigger routes turn 0 correctly across digest types and skips empty retry digest turns", () => {
    const digestCfg = resolvePlanningConfig(mkAgent(), { depth: 0, autoTurn: true, timerTurn: false })
    const timerCfg = resolvePlanningConfig(mkAgent(), { depth: 0, autoTurn: true, timerTurn: true })

    assert.equal(
      pickPlanningTrigger(createPlanningState({ deliveredAsync: [{ kind: "advisor", reviewType: "code" }] }), digestCfg, { turn: 0 }),
      "advisor",
    )
    assert.equal(
      pickPlanningTrigger(createPlanningState({ deliveredAsync: [{ kind: "engDesigner", role: "eng-designer" }] }), digestCfg, { turn: 0 }),
      "engDesigner",
    )
    assert.equal(
      pickPlanningTrigger(createPlanningState({ deliveredAsync: [{ kind: "async", role: "explore", ok: true }] }), digestCfg, { turn: 0 }),
      "milestone",
    )
    // Empty retry digest turn (0 delivered items, not timerTurn) skips turn 0 planning
    assert.equal(pickPlanningTrigger(createPlanningState(), digestCfg, { turn: 0, input: "" }), null)
    // Timer wake turn gets start planning on turn 0
    assert.equal(pickPlanningTrigger(createPlanningState(), timerCfg, { turn: 0, input: "" }), "start")
  })

  it("buildPlanningPromptMessage includes anti-over-design guidance for engDesigner and goal anchor on autoTurn turn 0", () => {
    const msg = buildPlanningPromptMessage({
      trigger: "engDesigner",
      turn: 0,
      autoTurn: true,
      goal: "实现轻量缓存刷新",
      checklist: "CHECKLIST",
    })
    assert.match(msg, /过度设计/)
    assert.match(msg, /过度工程/)
    assert.match(msg, /主任务锚点（异步消化轮）：「实现轻量缓存刷新」/)

    const timerMsg = buildPlanningPromptMessage({
      trigger: "start",
      turn: 0,
      autoTurn: true,
      timerTurn: true,
      goal: "跑完 GPU 吞吐压测并挑出最优参数",
      checklist: "CHECKLIST",
    })
    assert.match(timerMsg, /定时唤醒已触发/)
    assert.match(timerMsg, /主任务锚点（定时唤醒轮）：「跑完 GPU 吞吐压测并挑出最优参数」/)
  })

  it("concurrent advisor + engDesigner deliveries fire in order without swallowing engDesigner", async () => {
    await withMockOpenAI(
      [
        { content: "1. 先核实评审意见对应行号。" },
        { content: "1. 削薄 eng-designer 方案里的多余适配层。" },
      ],
      async ({ provider }) => {
        const headers = []
        const agent = {
          history: [{ messages: [{ role: "user", content: "精简连接池设计" }, { role: "assistant", content: "等待后台结果。" }] }],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true } }, traces: { enabled: false } },
          provider,
          _pendingTimers: [],
          tasks: [],
        }
        const cfg = resolvePlanningConfig(agent, { depth: 0, autoTurn: true })
        const state = createPlanningState({
          deliveredAsync: [
            { kind: "advisor", role: "advisor", reviewType: "design" },
            { kind: "engDesigner", role: "eng-designer" },
          ],
        })
        const callbacks = {
          onReasoning: (text, meta) => {
            if (meta?.phase === "planning" && text.startsWith("**[")) headers.push([meta.trigger, text.trim()])
          },
        }

        const t0 = pickPlanningTrigger(state, cfg, { turn: 0 })
        assert.equal(t0, "advisor")
        await runPlanningStep(agent, { trigger: t0, cfg, state, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks, depth: 0, turn: 0 })
        // advisor consumed, engDesigner STILL preserved!
        assert.equal(state.advisorReviewTypes.length, 0)
        assert.equal(state.engDesignerHit, true)

        const t1 = pickPlanningTrigger(state, cfg, { turn: 1 })
        assert.equal(t1, "engDesigner")
        await runPlanningStep(agent, { trigger: t1, cfg, state, systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), callbacks, depth: 0, turn: 1 })
        assert.equal(state.engDesignerHit, false)
        assert.deepEqual(headers, [
          ["advisor", "**[文档/设计评审结论核实规划]**"],
          ["engDesigner", "**[设计席交付后复查]**"],
        ])
      },
    )
  })
})

describe("3. End-to-end async digest & sync eng-designer runs", () => {
  it("runAgent(autoTurn:true) delivers suspended eng-designer from _pendingAsyncResults (already out of _asyncSubagents) and fires engDesigner planning", async () => {
    await withMockOpenAI(
      [
        { content: "1. 方案里多了一层 Manager 抽象和两个冗余开关，可以削薄成单函数再实现。" },
        { content: "已审视设计并精简冗余抽象，准备按最薄方案实现。" },
      ],
      async ({ provider, seenRequests }) => {
        const planningHeaders = []
        const agent = createAgent({
          provider,
          tools: [],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true }, maxTurns: 3 }, traces: { enabled: false } },
          cwd: process.cwd(),
          history: [
            { messages: [{ role: "user", content: "给缓存模块设计一套最小可用的失效策略" }, { role: "assistant", content: "已派出 eng-designer，等待返回。" }] },
          ],
        })
        // Simulate suspended settle: entry already deleted from _asyncSubagents and parked in _pendingAsyncResults
        agent._asyncSubagents = new Map()
        agent._pendingAsyncResults = [
          { id: "sub-ed-1", role: "eng-designer", done: true, report: "## 设计方案\n新增 CachePolicyManager + PolicyRegistry + 3 个配置开关" },
        ]

        const out = await runAgent(
          agent,
          "",
          {
            onReasoning: (text, meta) => {
              if (meta?.phase === "planning" && text.startsWith("**[")) planningHeaders.push([meta.trigger, text.trim()])
            },
          },
          { autoTurn: true },
        )

        assert.equal(seenRequests.length, 2)
        assert.deepEqual(planningHeaders, [["engDesigner", "**[设计席交付后复查]**"]])
        const planPrompt = seenRequests[0].messages.at(-1).content
        assert.match(planPrompt, /过度设计/)
        assert.match(planPrompt, /给缓存模块设计一套最小可用的失效策略/)
        assert.equal(out, "已审视设计并精简冗余抽象，准备按最薄方案实现。")
      },
    )
  })

  it("async advisor digest turn continues running interval planning on turn > 0 (advisorOnly lock removed)", async () => {
    await withMockOpenAI(
      [
        { content: "1. 先用 read 核实评审意见第 1 条。" },
        { content: "", toolCalls: [{ id: "tc1", name: "dummy_read", arguments: "{}" }] },
        { content: "", toolCalls: [{ id: "tc2", name: "dummy_read", arguments: "{}" }] },
        { content: "1. 已连跑 2 轮工具，回到主目标直接收口修复。" },
        { content: "核实完毕并已精准修复。" },
      ],
      async ({ provider, seenRequests }) => {
        const planningHeaders = []
        const dummyRead = { name: "dummy_read", execute: async () => "file content ok" }
        const agent = {
          history: [{ messages: [{ role: "user", content: "修复鉴权超时竞态" }, { role: "assistant", content: "已发 code advisor，等待结论。" }] }],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true, intervalTurns: 2 }, maxTurns: 5 }, traces: { enabled: false } },
          provider,
          _deliveredAsyncItems: [{ kind: "advisor", role: "advisor", reviewType: "code" }],
          _pendingTimers: [],
          _pendingAsyncResults: [],
          tasks: [],
          _advisorRound: 0,
          _totalUsage: { promptTokens: 0, completionTokens: 0 },
          _lastContextTokens: 0,
          _compactCount: 0,
          _emptyResponseRetries: 0,
          _contextBudget: { limit: 128000 },
        }

        const out = await runTurnLoop(agent, {
          systemPrompt: "sys",
          toolSchemas: [{ type: "function", function: { name: "dummy_read", description: "read", parameters: { type: "object", properties: {} } } }],
          toolByName: new Map([["dummy_read", dummyRead]]),
          maxTurns: 5,
          threshold: 100000,
          streamOutput: false,
          callbacks: {
            onPermissionRequest: async () => true,
            onReasoning: (text, meta) => {
              if (meta?.phase === "planning" && text.startsWith("**[")) planningHeaders.push([meta.trigger, text.trim()])
            },
          },
          depth: 0,
          autoTurn: true,
          upstreamTurn: false,
          timerTurn: false,
        })

        assert.equal(seenRequests.length, 5)
        assert.deepEqual(planningHeaders, [
          ["advisor", "**[代码评审结论核实规划]**"],
          ["interval", "**[下一步规划]**"],
        ])
        assert.match(seenRequests[3].messages.at(-1).content, /修复鉴权超时竞态/)
        assert.equal(out, "核实完毕并已精准修复。")
      },
    )
  })

  it("async explore digest turn triggers milestone planning with role scope, timerTurn triggers timerWake planning, and upstreamTurn skips planning", async () => {
    await withMockOpenAI(
      [
        { content: "1. 消化 explore 返回的文件清单，推进下一步。" },
        { content: "已消化 explore 结论。" },
        { content: "1. 定时唤醒：检查远程日志进展。" },
        { content: "已检查远程任务。" },
        { content: "给子代理的简短答复。" },
      ],
      async ({ provider, seenRequests }) => {
        const headers = []
        const mkLoopAgent = (deliveredAsync = []) => ({
          history: [{ messages: [{ role: "user", content: "优化索引构建吞吐" }, { role: "assistant", content: "已派出后台任务。" }] }],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true }, maxTurns: 3 }, traces: { enabled: false } },
          provider,
          _deliveredAsyncItems: deliveredAsync,
          _pendingTimers: [],
          _pendingAsyncResults: [],
          tasks: [],
          _advisorRound: 0,
          _totalUsage: { promptTokens: 0, completionTokens: 0 },
          _lastContextTokens: 0,
          _compactCount: 0,
          _emptyResponseRetries: 0,
          _contextBudget: { limit: 128000 },
        })
        const callbacks = {
          onReasoning: (text, meta) => {
            if (meta?.phase === "planning" && text.startsWith("**[")) headers.push([meta.trigger, text.trim()])
          },
        }

        // 1) Async explore digest turn
        await runTurnLoop(mkLoopAgent([{ kind: "async", role: "explore", ok: true }]), {
          systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), maxTurns: 3, threshold: 100000,
          streamOutput: false, callbacks, depth: 0, autoTurn: true, upstreamTurn: false, timerTurn: false,
        })
        assert.match(seenRequests[0].messages.at(-1).content, /explore/)
        assert.match(seenRequests[0].messages.at(-1).content, /优化索引构建吞吐/)

        // 2) Timer wake turn
        await runTurnLoop(mkLoopAgent([]), {
          systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), maxTurns: 3, threshold: 100000,
          streamOutput: false, callbacks, depth: 0, autoTurn: true, upstreamTurn: false, timerTurn: true,
        })
        assert.match(seenRequests[2].messages.at(-1).content, /定时唤醒已触发/)
        assert.match(seenRequests[2].messages.at(-1).content, /优化索引构建吞吐/)

        // 3) Upstream ask turn -> NO planning step
        await runTurnLoop(mkLoopAgent([]), {
          systemPrompt: "sys", toolSchemas: [], toolByName: new Map(), maxTurns: 3, threshold: 100000,
          streamOutput: false, callbacks, depth: 0, autoTurn: true, upstreamTurn: true, timerTurn: false,
        })

        assert.equal(seenRequests.length, 5)
        assert.deepEqual(headers, [
          ["milestone", "**[异步结果消化复盘]**"],
          ["start", "**[定时唤醒规划]**"],
        ])
      },
    )
  })

  it("sync subagent(role='eng-designer', async=false) triggers engDesigner planning on the following turn", async () => {
    await withMockOpenAI(
      [
        { content: "1. 开局先让 eng-designer 出方案。" },
        { content: "", toolCalls: [{ id: "tc1", name: "subagent", arguments: JSON.stringify({ action: "spawn", role: "eng-designer", async: false }) }] },
        { content: "1. 检查方案是否过度设计，删掉多余中间层后再动手。" },
        { content: "已核查并精简设计。" },
      ],
      async ({ provider, seenRequests }) => {
        const headers = []
        const subagentTool = { name: "subagent", execute: async () => "设计完成：新增三层适配" }
        const agent = {
          history: [{ messages: [{ role: "user", content: "设计新的日志归档方案" }] }],
          config: { agent: { mode: "normal", planningNextMoves: { enabled: true }, maxTurns: 4 }, traces: { enabled: false } },
          provider,
          _pendingTimers: [],
          _pendingAsyncResults: [],
          tasks: [],
          _advisorRound: 0,
          _totalUsage: { promptTokens: 0, completionTokens: 0 },
          _lastContextTokens: 0,
          _compactCount: 0,
          _emptyResponseRetries: 0,
          _contextBudget: { limit: 128000 },
        }

        const out = await runTurnLoop(agent, {
          systemPrompt: "sys",
          toolSchemas: [{ type: "function", function: { name: "subagent", description: "subagent", parameters: { type: "object", properties: {} } } }],
          toolByName: new Map([["subagent", subagentTool]]),
          maxTurns: 4,
          threshold: 100000,
          streamOutput: false,
          callbacks: {
            onPermissionRequest: async () => true,
            onReasoning: (text, meta) => {
              if (meta?.phase === "planning" && text.startsWith("**[")) headers.push([meta.trigger, text.trim()])
            },
          },
          depth: 0,
          autoTurn: false,
          upstreamTurn: false,
          timerTurn: false,
        })

        assert.equal(seenRequests.length, 4)
        assert.deepEqual(headers, [
          ["start", "**[开局规划]**"],
          ["engDesigner", "**[设计席交付后复查]**"],
        ])
        assert.match(seenRequests[2].messages.at(-1).content, /过度设计/)
        assert.equal(out, "已核查并精简设计。")
      },
    )
  })
})
