/**
 * planning-next-move.test.mjs — Harness 独立「Planning next moves」规划步 + 三端诚实渲染与复数文案单测。
 *
 * 覆盖：
 *  1. `shouldPlanOnStart` / `resolvePlanningConfig` / `isDiagnosticProbeCall`：复杂任务开局门、琐碎输入跳过、ssh 连接/传输不误计探针；
 *  2. `pickPlanningTrigger` / `recordPlanningTurnOutcome`：start / compaction / error / probe / interval、冷却、每 run 上限、搜网后静默探针触发；
 *  3. `resolvePlanningProvider` & `runPlanningStep`：默认复用父 provider（保前缀缓存）+ `toolChoice: "none"` + 独立模型/思考力度覆写 + 流式 `phase:"planning"` + B 段注入 + 非中止异常优雅降级；
 *  4. 三端诚实呈现 + 复数文案（render-core / Desktop / CLI / i18n）：普通工具后思考保持 `thinking` / `Thought`，仅 Harness 显式 `phase: "planning"` 才显示 `Planning next moves` / `Planned next moves · Ns`，相位切换自动独立收束。
 */
import test from "node:test"
import assert from "node:assert/strict"

import { loadSlot } from "../../thincoder-core/prompt-files.mjs"
import { CORE_MESSAGES } from "../../thincoder-core/i18n.mjs"
import { loadConfig } from "../../thincoder-core/config.mjs"
import {
  PLANNING_DEFAULTS,
  loadPlanningChecklist,
  isDiagnosticProbeCall,
  isMilestoneToolCall,
  resolvePlanningConfig,
  shouldPlanOnStart,
  createPlanningState,
  recordPlanningTurnOutcome,
  pickPlanningTrigger,
  evaluatePlanNextNudge,
  resolvePlanningProvider,
  runPlanningStep,
} from "../../thincoder-core/agent/planning-step.mjs"
import { injectPostTurn } from "../../thincoder-core/agent/post-turn.mjs"
import { reasoningSummaryText, renderReasoning } from "../../thincoder-render-core/flow/reasoning.mjs"
import { onReasoning as desktopOnReasoning, onToolCall as desktopOnToolCall, onToken as desktopOnToken } from "../../thincoder-desktop/renderer/events-blocks.mjs"
import { buildToolCallbacks } from "../../thincoder-cli/src/tui/tool-events.mjs"
import { buildConvLines } from "../../thincoder-cli/src/tui/render-conversation.mjs"
import { planNextTool, formatPlanNextBlock } from "../../thincoder-core/agent-tools/plan-next.mjs"
import { executeToolCalls } from "../../thincoder-core/agent/dispatch.mjs"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

function makeFakeDom() {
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

const res = (name, { ok = true, output = "ok", args = null } = {}) => ({
  toolCall: { name, arguments: args ? JSON.stringify(args) : "{}" },
  ok,
  output,
})

test("prompts/planning-next-moves.md and common.md carry planning guidance", () => {
  const checklist = loadPlanningChecklist()
  assert.ok(checklist.includes("已证实事实"))
  assert.ok(checklist.includes("外部检索检查"))
  assert.ok(checklist.includes("下一步动作"))

  const common = loadSlot("common.md")
  assert.ok(common.includes("## 动手前先想清下一步"))
})

test("shouldPlanOnStart skips trivial confirmations and triggers on complex tasks or long-session continuations", () => {
  for (const trivial of ["", "你好", "ok", "继续", "A", "A+b", "你先签入", "谢谢"]) {
    assert.equal(shouldPlanOnStart(trivial), false, `expected skip on fresh session for ${JSON.stringify(trivial)}`)
  }
  // Long-session continuation ("继续" / "continue" / "接着做") triggers planning when prior history exists,
  // while pure gratitude / commit instructions still skip.
  assert.equal(shouldPlanOnStart("继续", { hasHistory: true }), true)
  assert.equal(shouldPlanOnStart("continue", { hasHistory: true }), true)
  assert.equal(shouldPlanOnStart("接着做", { hasHistory: true }), true)
  assert.equal(shouldPlanOnStart("谢谢", { hasHistory: true }), false)
  assert.equal(shouldPlanOnStart("你先签入", { hasHistory: true }), false)

  assert.equal(shouldPlanOnStart("Read note.txt and tell me what it says."), false)
  assert.equal(shouldPlanOnStart("h20上的deepseek还是会输出错字，排查一下为什么"), true)
  assert.equal(shouldPlanOnStart("请帮我重构登录鉴权模块并补齐所有调用方的单元测试和文档说明"), true)
  assert.equal(shouldPlanOnStart("修复报错：\nError: ECONNRESET"), true)
})

test("resolvePlanningConfig respects defaults, mode, depth, planMode, and disables on bare test configs", () => {
  assert.equal(resolvePlanningConfig({ config: { agent: { maxTurns: 10 } } }), null)
  assert.equal(resolvePlanningConfig({ config: { agent: { planningNextMoves: { enabled: false } } } }), null)
  assert.equal(resolvePlanningConfig({ config: { agent: { planningNextMoves: false } } }), null)

  const enabledAgent = { config: { agent: { planningNextMoves: { ...PLANNING_DEFAULTS } } } }
  assert.ok(resolvePlanningConfig(enabledAgent, { depth: 0, mode: "normal" }))
  assert.ok(resolvePlanningConfig(enabledAgent, { depth: 0, mode: "engineering" }))
  assert.equal(resolvePlanningConfig(enabledAgent, { depth: 0, mode: "tiny" }), null)
  assert.equal(resolvePlanningConfig(enabledAgent, { depth: 1, mode: "normal" }), null)
  assert.equal(resolvePlanningConfig(enabledAgent, { depth: 0, autoTurn: true }), null)
  assert.equal(resolvePlanningConfig({ ...enabledAgent, planMode: true }, { depth: 0 }), null)

  // Real loadConfig() enables planningNextMoves by default with tuned triggers
  const loaded = loadConfig()
  assert.equal(loaded.agent.planningNextMoves.enabled, true)
  assert.equal(loaded.agent.planningNextMoves.onStart, true)
  assert.equal(loaded.agent.planningNextMoves.onMilestone, true)
  assert.equal(loaded.agent.planningNextMoves.intervalTurns, 5)
})

test("isMilestoneToolCall identifies sync advisor/step/subagent returns and skips async launch acks", () => {
  assert.equal(isMilestoneToolCall(res("advisor", { args: { async: false } })), true)
  assert.equal(isMilestoneToolCall(res("advisor", { args: {} })), true)
  assert.equal(isMilestoneToolCall(res("advisor", { args: { async: true } })), false)
  assert.equal(isMilestoneToolCall(res("advisor", { ok: false, output: "Error: bad path", args: { async: false } })), false)
  assert.equal(isMilestoneToolCall(res("step", { args: { title: "Survey", goal: "g" } })), true)
  assert.equal(isMilestoneToolCall(res("subagent", { args: { action: "spawn", async: false } })), true)
  assert.equal(isMilestoneToolCall(res("subagent", { args: { action: "spawn", async: true } })), false)
  assert.equal(isMilestoneToolCall(res("subagent", { args: { action: "status" } })), false)
  assert.equal(isMilestoneToolCall(res("read")), false)
})

test("isDiagnosticProbeCall filters ssh connect/put/get/disconnect from diagnostic probes", () => {
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "send", data: "ps aux" } })), true)
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "read", id: "ssh#1" } })), true)
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "connect", host: "10.0.1.1" } })), false)
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "put", localPath: "a", remotePath: "b" } })), false)
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "get", remotePath: "a", localPath: "b" } })), false)
  assert.equal(isDiagnosticProbeCall(res("ssh", { args: { action: "disconnect", id: "ssh#1" } })), false)
  assert.equal(isDiagnosticProbeCall(res("bash")), true)
  assert.equal(isDiagnosticProbeCall(res("read_history")), true)
  assert.equal(isDiagnosticProbeCall(res("read")), false)
})

test("pickPlanningTrigger handles start, probe, error, compaction, interval, cooldown, and maxPerRun", () => {
  const cfg = { ...PLANNING_DEFAULTS, probeThreshold: 3, errorThreshold: 2, intervalTurns: 6, minCooldownTurns: 2, maxPerRun: 3 }
  const state = createPlanningState()

  // Turn 0 complex start + long-session continuation
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "排查 SGLang 静默中止的原因" }), "start")
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "继续", hasHistory: false }), null)
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 0, input: "继续", hasHistory: true }), "start")

  // Sync advisor / step milestone bypasses cooldown
  recordPlanningTurnOutcome(state, { results: [res("advisor", { args: { async: false } })] })
  assert.equal(state.milestoneHit, true)
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 1 }), "milestone")
  state.milestoneHit = false
  state.turnsSincePlan = 0

  // ssh connect + send + send = only 2 probes (not 3)
  recordPlanningTurnOutcome(state, { results: [res("ssh", { args: { action: "connect" } })] })
  recordPlanningTurnOutcome(state, { results: [res("ssh", { args: { action: "send" } })] })
  recordPlanningTurnOutcome(state, { results: [res("ssh", { args: { action: "send" } })] })
  assert.equal(state.probeStreak, 2)
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 3 }), null)

  // 3rd probe triggers "probe"
  recordPlanningTurnOutcome(state, { results: [res("ssh", { args: { action: "send" } })] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 4 }), "probe")

  // Once a web search runs, probe trigger is suppressed
  recordPlanningTurnOutcome(state, { results: [res("glm-websearch_web_search_prime")], tools: [{ name: "glm-websearch_web_search_prime", _mcpName: "glm-websearch" }] })
  assert.equal(state.searched, true)
  state.probeStreak = 5
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 5 }), null)

  // Consecutive errors trigger "error"
  recordPlanningTurnOutcome(state, { results: [res("bash", { ok: false, output: "Error: fail 1" })] })
  recordPlanningTurnOutcome(state, { results: [res("bash", { ok: false, output: "Error: fail 2" })] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 7 }), "error")

  // Compaction bypasses cooldown
  state.turnsSincePlan = 0
  state.justCompacted = true
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 8 }), "compaction")

  // Cap at maxPerRun
  state.runsUsed = cfg.maxPerRun
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 9 }), null)
})

test("resolvePlanningProvider preserves parent reference by default and supports model/effort override", () => {
  const parentProvider = { name: "h20x8", model: "deepseek-v4.1-flash", baseURL: "http://10.0.1.162:8000/v1" }
  const strongProvider = { name: "anthropic", model: "claude-opus-4-6", apiKey: "k" }
  const agent = { provider: parentProvider, providers: [parentProvider, strongProvider], config: {} }

  assert.equal(resolvePlanningProvider(agent, { ...PLANNING_DEFAULTS }), parentProvider)

  const withEffort = resolvePlanningProvider(agent, { ...PLANNING_DEFAULTS, reasoningEffort: "high" })
  assert.notEqual(withEffort, parentProvider)
  assert.equal(withEffort.model, "deepseek-v4.1-flash")
  assert.equal(withEffort.reasoningEffort, "high")

  const withModel = resolvePlanningProvider(agent, { ...PLANNING_DEFAULTS, model: "anthropic:claude-opus-4-6", reasoningEffort: "xhigh" })
  assert.equal(withModel.name, "anthropic")
  assert.equal(withModel.model, "claude-opus-4-6")
  assert.equal(withModel.reasoningEffort, "xhigh")
})

test("runPlanningStep uses toolChoice:none, streams phase:planning, injects plan to B-segment, and degrades safely", async () => {
  const provider = { name: "h20x8", model: "deepseek-v4.1-flash" }
  const agent = {
    cwd: process.cwd(),
    provider,
    tools: [{ name: "glm-websearch_web_search_prime", _mcpName: "glm-websearch" }, { name: "ssh" }],
    history: [{ messages: [{ role: "user", content: "排查 SGLang 错字问题" }] }],
    _pendingInject: [],
    config: { agent: { planningNextMoves: { ...PLANNING_DEFAULTS } }, traces: { enabled: false } },
  }
  const state = createPlanningState()
  const reasoningEvents = []
  let capturedCall = null

  const fakeChat = async (prov, opts) => {
    capturedCall = { prov, opts }
    opts.onToken?.("1. 事实：收到错字反馈\n2. 外部检索：立刻用 glm-websearch_web_search_prime 查 SGLang DSPARK issue")
    return { content: "1. 事实：收到错字反馈\n2. 外部检索：立刻用 glm-websearch_web_search_prime 查 SGLang DSPARK issue", toolCalls: [] }
  }

  const plan = await runPlanningStep(agent, {
    trigger: "start",
    cfg: { ...PLANNING_DEFAULTS },
    state,
    systemPrompt: "SYS",
    toolSchemas: [{ type: "function", function: { name: "ssh" } }],
    toolByName: new Map(agent.tools.map((t) => [t.name, t])),
    callbacks: { onReasoning: (text, meta) => reasoningEvents.push({ text, meta }) },
    chatFn: fakeChat,
  })

  assert.equal(capturedCall.prov, provider)
  assert.equal(capturedCall.opts.toolChoice, "none")
  assert.equal(capturedCall.opts.messages[0].role, "system")
  assert.equal(capturedCall.opts.messages[0].content, "SYS")
  assert.match(capturedCall.opts.messages.at(-1).content, /glm-websearch_web_search_prime/)
  assert.ok(reasoningEvents.length >= 2)
  assert.ok(reasoningEvents.every((e) => e.meta?.phase === "planning" && e.meta?.trigger === "start"))
  assert.equal(state.runsUsed, 1)
  assert.equal(agent._pendingInject.length, 1)
  assert.match(agent._pendingInject[0].content, /Planning next moves \(start\) completed/)
  assert.ok(plan.includes("glm-websearch_web_search_prime"))

  // Graceful degradation on non-abort error
  const failRes = await runPlanningStep(agent, {
    trigger: "error",
    cfg: { ...PLANNING_DEFAULTS },
    state,
    systemPrompt: "SYS",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    chatFn: async () => { throw new Error("transient network error") },
  })
  assert.equal(failRes, null)
})

test("render-core uses plural Planning next moves / Planned next moves", () => {
  const tEn = (k, vars = {}) => {
    let s = CORE_MESSAGES[k]?.en ?? k
    for (const [vk, vv] of Object.entries(vars)) s = s.replaceAll(`\${${vk}}`, String(vv))
    return s
  }
  assert.equal(reasoningSummaryText({ phase: "thinking" }, { t: tEn }), "Thinking…")
  assert.equal(reasoningSummaryText({ phase: "planning" }, { t: tEn }), "Planning next moves…")
  assert.equal(reasoningSummaryText({ phase: "planning" }, { t: tEn, ellipsis: false }), "Planning next moves")
  assert.equal(reasoningSummaryText({ phase: "thinking", durationMs: 1400 }, { t: tEn }), "Thought · 1.4s")
  assert.equal(reasoningSummaryText({ phase: "planning", durationMs: 2600 }, { t: tEn }), "Planned next moves · 2.6s")

  const restoreDom = makeFakeDom()
  try {
    const live = renderReasoning({ phase: "planning" }, { t: tEn })
    assert.equal(live.summary.textContent, "Planning next moves…")
    const done = renderReasoning({ phase: "planning", durationMs: 2600 }, { t: tEn })
    assert.equal(done.summary.textContent, "Planned next moves · 2.6s")
    assert.equal(done.summary.dataset.settled, "true")
  } finally {
    restoreDom()
  }
})

test("Desktop events-blocks only marks explicit phase:planning as planning and splits cleanly from thinking", () => {
  const key = "s1"
  let state = { activeSession: key, blocks: [{ kind: "user", id: "u1", text: "debug" }] }

  // Explicit planning step
  state = desktopOnReasoning(state, { key, text: "**[复杂任务开局规划]**\n1. 先查外网", phase: "planning" }, 1000)
  assert.equal(state.blocks.at(-1).phase, "planning")
  assert.equal(state.blocks.at(-1).durationMs, undefined)

  // Switching to normal thinking settles the planning block and starts a separate thinking block
  state = desktopOnReasoning(state, { key, text: "Calling search..." }, 2500)
  assert.equal(state.blocks.length, 3)
  assert.equal(state.blocks[1].phase, "planning")
  assert.equal(state.blocks[1].durationMs, 1500)
  assert.equal(state.blocks[2].phase, "thinking")

  // Tool call settles thinking block
  state = desktopOnToolCall(state, { key, id: "t1", name: "ssh", argsSummary: "ls" }, 3000)
  assert.equal(state.blocks[2].durationMs, 500)

  // Reasoning after a tool call stays honest "thinking" unless Harness explicitly runs a planning step
  state = desktopOnReasoning(state, { key, text: "Let me write the answer." }, 4000)
  assert.equal(state.blocks.at(-1).phase, "thinking")

  state = desktopOnToken(state, { key, text: "Done." }, 5200)
  assert.equal(state.blocks[4].durationMs, 1200)
})

test("CLI tool-events renders Planning next moves only on explicit phase:planning and splits cleanly", () => {
  const state = {
    lines: [],
    streaming: "",
    reasoning: "",
    status: "Thinking…",
    currentTool: null,
    lastOutputAt: 0,
    expandedBlocks: new Set(),
    foldEnabled: true,
    _nextLineId: 1,
  }
  const pushLine = (text, color, kind) => {
    state.lines.push({ text, color, _kind: kind, _lineId: state._nextLineId++ })
  }
  const { callbacks: cb } = buildToolCallbacks({
    state,
    agent: { config: {} },
    pushLine,
    ensureAssistantLabel: () => {},
    scheduleRender: () => {},
  })

  // Explicit Harness planning step
  cb.onReasoning("**[复杂任务开局规划]**\n1. 先查 issue\n2. 再打探针\n3. 核验\n4. 收口", { phase: "planning", trigger: "start" })
  assert.equal(state.status, "Planning next moves…")
  const livePlan = buildConvLines(state, 100, 40).map((s) => s.text).join("\n")
  assert.ok(livePlan.includes("▶ planning next moves · "), `expected plural planning header, got:\n${livePlan}`)

  // Switching to normal thinking flushes the planning block with settled duration and starts a fresh thinking block
  cb.onReasoning("normal thinking line 1\nline 2\nline 3\nline 4\nline 5")
  assert.equal(state.status, "Thinking…")
  const settledPlanLine = state.lines.find((l) => l._kind === "thinking" && l._phase === "planning")
  assert.ok(settledPlanLine, "planning block should be flushed on phase switch")
  assert.equal(typeof settledPlanLine._durationMs, "number")

  // After a tool call, ordinary reasoning stays "Thinking…" (never falsely labeled Planning next moves)
  cb.onToolCall("read", { path: "a.mjs" }, "c1")
  cb.onReasoning("post-tool thinking")
  assert.equal(state.status, "Thinking…")
  assert.equal(state._reasoningPhase, "thinking")
})

test("i18n keys for Planning next moves stay synchronized across core, vscode, and server dictionaries", () => {
  const vscEn = JSON.parse(readFileSync(resolve("thincoder-vscode/locales/en.json"), "utf8"))
  const srvEn = readFileSync(resolve("thincoder-server/public/i18n-en-core.mjs"), "utf8")
  assert.equal(CORE_MESSAGES["status.planningNext"].en, "Planning next moves")
  assert.equal(CORE_MESSAGES["status.plannedNextFor"].en, "Planned next moves · ${sec}s")
  assert.equal(vscEn["status.planningNext"], "Planning next moves")
  assert.equal(vscEn["status.plannedNextFor"], "Planned next moves · ${sec}s")
  assert.ok(srvEn.includes('"status.planningNext": "Planning next moves"'))
  assert.ok(srvEn.includes('"status.plannedNextFor": "Planned next moves · ${sec}s"'))
})

test("plan_next emits unified phase:planning UI before parallel tools without duplicate tool cards", async () => {
  const timeline = []
  const fakeRead = {
    name: "read",
    readonly: true,
    parallel: true,
    async execute(args) {
      return `contents of ${args.path}`
    },
  }
  const toolByName = new Map([
    ["plan_next", planNextTool],
    ["read", fakeRead],
  ])
  const agent = { cwd: process.cwd(), config: {} }
  const toolCalls = [
    {
      id: "call_plan",
      name: "plan_next",
      arguments: JSON.stringify({
        facts: "Read turn-loop.mjs and found dual-layer hook point",
        gaps_and_search: "No external dependency involved; check dispatch.mjs Phase 1 ordering",
        next_moves: ["Read dispatch.mjs", "Run unit test"],
      }),
    },
    {
      id: "call_read",
      name: "read",
      arguments: JSON.stringify({ path: "dispatch.mjs" }),
    },
  ]
  const callbacks = {
    onReasoning: (text, meta) => timeline.push({ kind: "reasoning", text, meta }),
    onToolCall: (name, args, id) => timeline.push({ kind: "toolCall", name, id }),
    onToolResult: (name, result, id) => timeline.push({ kind: "toolResult", name, id }),
  }

  const results = await executeToolCalls(agent, toolByName, toolCalls, callbacks, 0)
  assert.equal(results.length, 2)
  assert.equal(results[0].ok, true)
  assert.match(results[0].result, /Plan recorded \(2 next moves\)/)
  assert.equal(results[1].ok, true)

  // Order invariant: planning reasoning fires BEFORE subsequent parallel toolCall,
  // and plan_next produces ZERO onToolCall / onToolResult cards
  assert.equal(timeline[0].kind, "reasoning")
  assert.equal(timeline[0].meta?.phase, "planning")
  assert.equal(timeline[0].meta?.source, "plan_next")
  assert.match(timeline[0].text, /阶段换档规划/)
  assert.match(timeline[0].text, /1\. Read dispatch\.mjs/)
  assert.equal(timeline[1].kind, "toolCall")
  assert.equal(timeline[1].name, "read")
  assert.equal(timeline[2].kind, "toolResult")
  assert.equal(timeline[2].name, "read")
  assert.equal(timeline.filter((e) => e.name === "plan_next").length, 0)

  // Pivot formatting check
  const pivotMd = formatPlanNextBlock({
    facts: "Hypothesis A disproved",
    gaps_and_search: "Need web search for upstream bug",
    next_moves: ["Search issue tracker"],
    pivot: true,
  })
  assert.match(pivotMd, /换向复盘/)
})

test("plan_next resets Harness safety-net counters without consuming maxPerRun budget", () => {
  const cfg = { ...PLANNING_DEFAULTS, intervalTurns: 6, probeThreshold: 3, errorThreshold: 2, minCooldownTurns: 2, maxPerRun: 4 }
  const state = createPlanningState()
  const sshSend = { toolCall: { name: "ssh", arguments: JSON.stringify({ action: "send", command: "dmesg" }) }, ok: true, output: "ok" }

  // 2 diagnostic probe turns accumulate counters
  recordPlanningTurnOutcome(state, { results: [sshSend] })
  recordPlanningTurnOutcome(state, { results: [sshSend] })
  assert.equal(state.turnsSincePlan, 2)
  assert.equal(state.probeStreak, 2)

  // Model self-plans via plan_next at a natural phase boundary → resets counters, runsUsed stays 0
  const planOk = { toolCall: { name: "plan_next", arguments: "{}" }, ok: true, output: "Plan recorded (1 next move)." }
  recordPlanningTurnOutcome(state, { results: [planOk, sshSend] })
  assert.equal(state.turnsSincePlan, 0)
  assert.equal(state.probeStreak, 0)
  assert.equal(state.errorStreak, 0)
  assert.equal(state.runsUsed, 0)
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 3 }), null)

  // If another tool in the SAME batch errored, errorStreak is capped at 1 (no immediate error trigger)
  const badTool = { toolCall: { name: "bash", arguments: "{}" }, ok: false, output: "Error: exit 1" }
  recordPlanningTurnOutcome(state, { results: [planOk, badTool] })
  assert.equal(state.turnsSincePlan, 0)
  assert.equal(state.errorStreak, 1)
  assert.equal(state.runsUsed, 0)
})

test("evaluatePlanNextNudge fires on phase cadence and single-turn error, deconflicts with Harness safety net, and respects cooldown/reset", () => {
  const cfg = { ...PLANNING_DEFAULTS, intervalTurns: 5, probeThreshold: 3, errorThreshold: 2, nudgeInterval: 2, nudgeCooldownTurns: 2, maxNudgesPerRun: 3 }
  const state = createPlanningState()
  const readOk = { toolCall: { name: "read", arguments: "{}" }, ok: true, output: "content" }
  const bashErr = { toolCall: { name: "bash", arguments: "{}" }, ok: false, output: "Error: boom" }
  const planOk = { toolCall: { name: "plan_next", arguments: "{}" }, ok: true, output: "Plan recorded (1 next move)." }
  const advisorOk = { toolCall: { name: "advisor", arguments: JSON.stringify({ question: "review" }) }, ok: true, output: "ok" }

  // Turn 0: 1 read turn → not at cadence yet
  recordPlanningTurnOutcome(state, { results: [readOk] })
  assert.equal(evaluatePlanNextNudge(state, cfg, { turn: 0 }), null)

  // Turn 1: 2 read turns → phase-checkpoint nudge fires (parallel plan_next, skip if ready to answer)
  recordPlanningTurnOutcome(state, { results: [readOk] })
  const cadenceMsg = evaluatePlanNextNudge(state, cfg, { turn: 1 })
  assert.ok(cadenceMsg && cadenceMsg.includes("plan_next") && cadenceMsg.includes("Skip"))
  assert.equal(state.nudgesSent, 1)

  // Turn 2: model ignores nudge → cooldown blocks back-to-back reminder
  recordPlanningTurnOutcome(state, { results: [readOk] })
  assert.equal(evaluatePlanNextNudge(state, cfg, { turn: 2 }), null)

  // Turn 3: model obeys and calls plan_next → resets turnsSincePlan & re-arms cooldown
  recordPlanningTurnOutcome(state, { results: [planOk, readOk] })
  assert.equal(evaluatePlanNextNudge(state, cfg, { turn: 3 }), null)

  // Turn 4: single-turn tool failure → error nudge fires immediately (before errorThreshold=2)
  recordPlanningTurnOutcome(state, { results: [bashErr] })
  const errMsg = evaluatePlanNextNudge(state, cfg, { turn: 4 })
  assert.ok(errMsg && errMsg.includes("pivot: true"))
  assert.equal(state.nudgesSent, 2)

  // Deconflict: when next turn hits Harness safety-net (milestone or errorThreshold=2), nudge stays silent
  recordPlanningTurnOutcome(state, { results: [planOk] })
  recordPlanningTurnOutcome(state, { results: [advisorOk] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 7 }), "milestone")
  assert.equal(evaluatePlanNextNudge(state, cfg, { turn: 6 }), null)

  // Disabled via nudgeInterval: 0
  const s2 = createPlanningState()
  recordPlanningTurnOutcome(s2, { results: [readOk] })
  recordPlanningTurnOutcome(s2, { results: [readOk] })
  assert.equal(evaluatePlanNextNudge(s2, { ...cfg, nudgeInterval: 0 }, { turn: 1 }), null)

  // Every-turn fixed planning mode (Route 2: intervalTurns: 1, minCooldownTurns: 0) triggers every turn and suppresses nudge
  const fixedCfg = { ...PLANNING_DEFAULTS, intervalTurns: 1, minCooldownTurns: 0, maxPerRun: 50, nudgeInterval: 0 }
  const s3 = createPlanningState()
  recordPlanningTurnOutcome(s3, { results: [readOk] })
  assert.equal(pickPlanningTrigger(s3, fixedCfg, { turn: 1 }), "interval")
  assert.equal(evaluatePlanNextNudge(s3, fixedCfg, { turn: 0 }), null)
})

test("injectPostTurn pushes plan_next reminder into B-segment only at depth 0 when plan_next is mounted", () => {
  const cfg = { ...PLANNING_DEFAULTS, nudgeInterval: 2 }
  const state = createPlanningState()
  const readOk = { toolCall: { name: "read", arguments: "{}" }, ok: true, output: "content" }
  recordPlanningTurnOutcome(state, { results: [readOk] })
  recordPlanningTurnOutcome(state, { results: [readOk] })

  // Without plan_next in toolByName → silent
  const agentNoTool = { config: {}, _pendingInject: [] }
  injectPostTurn(agentNoTool, [readOk], [], {}, 1, {
    depth: 0, toolByName: new Map([["read", { name: "read" }]]), planningCfg: cfg, planningState: state,
  })
  assert.equal(agentNoTool._pendingInject.length, 0)

  // depth > 0 (subagent) → silent even if plan_next were present
  const agentSub = { config: {}, _pendingInject: [] }
  injectPostTurn(agentSub, [readOk], [], {}, 1, {
    depth: 1, toolByName: new Map([["plan_next", planNextTool]]), planningCfg: cfg, planningState: state,
  })
  assert.equal(agentSub._pendingInject.length, 0)

  // depth 0 + plan_next mounted → pushes 1 B-segment [System reminder:]
  const agentMain = { config: {}, _pendingInject: [] }
  injectPostTurn(agentMain, [readOk], [], {}, 1, {
    depth: 0, toolByName: new Map([["plan_next", planNextTool], ["read", { name: "read" }]]), planningCfg: cfg, planningState: state,
  })
  assert.equal(agentMain._pendingInject.length, 1)
  assert.match(agentMain._pendingInject[0].content, /plan_next/)
})
