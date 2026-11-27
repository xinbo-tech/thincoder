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
import { DEFAULTS } from "../../thincoder-core/config.mjs"
import {
  PLANNING_DEFAULTS,
  PLAN_INJECT_MAX_CHARS,
  PLAN_REASONING_FALLBACK_MAX_CHARS,
  PLAN_DRIFT_WARN_TURN,
  summarizeGoalForAnchor,
  loadPlanningChecklist,
  isDiagnosticProbeCall,
  isMilestoneToolCall,
  isTimerSetCall,
  resolvePlanningConfig,
  shouldPlanOnStart,
  createPlanningState,
  recordPlanningTurnOutcome,
  pickPlanningTrigger,
  buildPlanningPromptMessage,
  capPlanTextForInject,
  resolvePlanningProvider,
  runPlanningStep,
} from "../../thincoder-core/agent/planning-step.mjs"
import { reasoningSummaryText, renderReasoning } from "../../thincoder-render-core/flow/reasoning.mjs"
import { onReasoning as desktopOnReasoning, onToolCall as desktopOnToolCall, onToken as desktopOnToken } from "../../thincoder-desktop/renderer/events-blocks.mjs"
import { buildToolCallbacks } from "../../thincoder-cli/src/tui/tool-events.mjs"
import { buildConvLines } from "../../thincoder-cli/src/tui/render-conversation.mjs"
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

test("prompts/planning-next-moves.md and common.md load non-empty planning guidance", () => {
  const checklist = loadPlanningChecklist()
  assert.ok(checklist.length > 40)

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

  // Built-in DEFAULTS enables 2-turn cadence planningNextMoves (isolated from ~/.thincoder/config.json)
  assert.equal(DEFAULTS.agent.planningNextMoves.enabled, true)
  assert.equal(DEFAULTS.agent.planningNextMoves.onStart, true)
  assert.equal(DEFAULTS.agent.planningNextMoves.onMilestone, true)
  assert.equal(DEFAULTS.agent.planningNextMoves.intervalTurns, 2)
  assert.equal(DEFAULTS.agent.planningNextMoves.minCooldownTurns, 0)
  assert.equal(DEFAULTS.agent.planningNextMoves.maxPerRun, 50)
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

test("runPlanningStep keeps wire-level prefix parity (no toolChoice), streams reasoning+content live, injects plan to B-segment, and degrades safely", async () => {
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
    opts.onReasoning?.("checking known SGLang issues...")
    opts.onToken?.("1. 事实：收到错字反馈\n2. 外部检索：立刻用 glm-websearch_web_search_prime 查 SGLang DSPARK issue")
    // Even if the model tries to return a toolCall, runPlanningStep never executes it
    return {
      reasoning: "checking known SGLang issues...",
      content: "1. 事实：收到错字反馈\n2. 外部检索：立刻用 glm-websearch_web_search_prime 查 SGLang DSPARK issue",
      toolCalls: [{ id: "ignored_1", name: "ssh", arguments: "{}" }],
    }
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
  assert.equal(capturedCall.opts.toolChoice, undefined)
  assert.equal(capturedCall.opts.messages[0].role, "system")
  assert.equal(capturedCall.opts.messages[0].content, "SYS")
  assert.match(capturedCall.opts.messages.at(-1).content, /glm-websearch_web_search_prime/)
  assert.ok(reasoningEvents.some((e) => e.text.includes("checking known SGLang issues")))
  assert.ok(reasoningEvents.some((e) => e.text === "\n\n"))
  assert.ok(reasoningEvents.every((e) => e.meta?.phase === "planning" && e.meta?.trigger === "start"))
  assert.equal(state.runsUsed, 1)
  assert.equal(agent._pendingInject.length, 1)
  assert.match(agent._pendingInject[0].content, /Planning next moves \(start\) completed/)
  assert.ok(plan.includes("glm-websearch_web_search_prime"))

  // Reasoning-only response (empty content) streams once without duplicate fallback emission
  const reasoningOnlyEvents = []
  const rOnlyPlan = await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { ...PLANNING_DEFAULTS, intervalTurns: 1 },
    state,
    systemPrompt: "SYS",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: { onReasoning: (text, meta) => reasoningOnlyEvents.push({ text, meta }) },
    chatFn: async (_prov, opts) => {
      opts.onReasoning?.("reasoning only plan")
      return { reasoning: "reasoning only plan", content: "", toolCalls: [] }
    },
  })
  assert.equal(rOnlyPlan, "reasoning only plan")
  assert.equal(reasoningOnlyEvents.filter((e) => e.text.includes("reasoning only plan")).length, 1)
  assert.match(reasoningOnlyEvents[0].text, /下一步规划/)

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

test("short-cadence planning (intervalTurns=1) preserves probe and error streak upgrades across turns", async () => {
  const cfg = { ...PLANNING_DEFAULTS, intervalTurns: 1 }
  const state = createPlanningState()
  const agent = {
    cwd: process.cwd(),
    provider: { name: "h20x8", model: "deepseek-v4.1-flash" },
    tools: [{ name: "ssh" }],
    history: [{ messages: [{ role: "user", content: "debug" }] }],
    _pendingInject: [],
    config: { agent: { planningNextMoves: cfg }, traces: { enabled: false } },
  }
  const fakeChat = async () => ({ content: "1. ok", toolCalls: [] })
  const sshSend = { toolCall: { name: "ssh", arguments: JSON.stringify({ action: "send", command: "ls" }) }, ok: true, output: "ok" }
  const bashErr = { toolCall: { name: "bash", arguments: "{}" }, ok: false, output: "Error: exit 1" }

  // Turn 1: first probe → interval; probeStreak preserved (1)
  recordPlanningTurnOutcome(state, { results: [sshSend] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 1 }), "interval")
  await runPlanningStep(agent, { trigger: "interval", cfg, state, systemPrompt: "S", toolSchemas: [], toolByName: new Map(), callbacks: {}, chatFn: fakeChat })
  assert.equal(state.probeStreak, 1)

  // Turn 2: second probe → interval; probeStreak preserved (2)
  recordPlanningTurnOutcome(state, { results: [sshSend] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 2 }), "interval")
  await runPlanningStep(agent, { trigger: "interval", cfg, state, systemPrompt: "S", toolSchemas: [], toolByName: new Map(), callbacks: {}, chatFn: fakeChat })
  assert.equal(state.probeStreak, 2)

  // Turn 3: third consecutive probe → upgrades to "probe" and resets probeStreak to 0
  recordPlanningTurnOutcome(state, { results: [sshSend] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 3 }), "probe")
  await runPlanningStep(agent, { trigger: "probe", cfg, state, systemPrompt: "S", toolSchemas: [], toolByName: new Map(), callbacks: {}, chatFn: fakeChat })
  assert.equal(state.probeStreak, 0)

  // Consecutive tool errors upgrade to "error" on the 2nd failing turn even with intervalTurns=1
  recordPlanningTurnOutcome(state, { results: [bashErr] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 4 }), "interval")
  await runPlanningStep(agent, { trigger: "interval", cfg, state, systemPrompt: "S", toolSchemas: [], toolByName: new Map(), callbacks: {}, chatFn: fakeChat })
  assert.equal(state.errorStreak, 1)

  recordPlanningTurnOutcome(state, { results: [bashErr] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 5 }), "error")
  await runPlanningStep(agent, { trigger: "error", cfg, state, systemPrompt: "S", toolSchemas: [], toolByName: new Map(), callbacks: {}, chatFn: fakeChat })
  assert.equal(state.errorStreak, 0)
})

test("buildPlanningPromptMessage tailors per-trigger guidance without premature-stop slogans", () => {
  const checklist = loadPlanningChecklist()
  const everyTurnMsg = buildPlanningPromptMessage({ trigger: "interval", searched: false, preferredSearch: "glm-websearch_web_search_prime", checklist, everyTurn: true })
  const probeMsg = buildPlanningPromptMessage({ trigger: "probe", searched: false, preferredSearch: "glm-websearch_web_search_prime", checklist, everyTurn: true })
  const errorMsg = buildPlanningPromptMessage({ trigger: "error", searched: true, preferredSearch: null, checklist, everyTurn: true })

  assert.notEqual(everyTurnMsg, probeMsg)
  assert.notEqual(probeMsg, errorMsg)
  assert.equal(everyTurnMsg.includes("停止探测，直接"), false)
  assert.ok(everyTurnMsg.includes("glm-websearch_web_search_prime"))
  assert.equal(errorMsg.includes("首选联网搜索工具"), false)
})

test("capPlanTextForInject bounds long content from head and empty-content reasoning fallback from tail", async () => {
  const longPlan = "HEAD_MARK " + "a".repeat(PLAN_INJECT_MAX_CHARS + 500) + " TAIL_MARK"
  const cappedContent = capPlanTextForInject(longPlan, { fromReasoning: false })
  assert.ok(cappedContent.startsWith("HEAD_MARK "))
  assert.ok(!cappedContent.includes("TAIL_MARK"))
  assert.ok(cappedContent.length <= PLAN_INJECT_MAX_CHARS + 20)

  const longReasoning = "EARLY_DRAFT " + "r".repeat(8000) + " FINAL_CONCLUSION"
  const cappedReasoning = capPlanTextForInject(longReasoning, { fromReasoning: true })
  assert.ok(cappedReasoning.endsWith("FINAL_CONCLUSION"))
  assert.ok(!cappedReasoning.includes("EARLY_DRAFT"))
  assert.ok(cappedReasoning.length <= PLAN_REASONING_FALLBACK_MAX_CHARS + 30)

  // Integration through runPlanningStep: empty content + 8000-char reasoning never dumps full draft into B-segment
  const agent = {
    cwd: process.cwd(),
    provider: { name: "h20x8", model: "deepseek-v4.1-flash" },
    tools: [],
    history: [{ messages: [{ role: "user", content: "q" }] }],
    _pendingInject: [],
    config: { agent: { planningNextMoves: { ...PLANNING_DEFAULTS } }, traces: { enabled: false } },
  }
  const state = createPlanningState()
  const injected = await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { ...PLANNING_DEFAULTS },
    state,
    systemPrompt: "SYS",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    chatFn: async () => ({ content: "", reasoning: longReasoning, toolCalls: [] }),
  })
  assert.ok(injected.endsWith("FINAL_CONCLUSION"))
  assert.ok(agent._pendingInject[0].content.length < 1300)
})

test("setting a non-blocking timer suppresses the immediate next planning step and pending timers add anti-sleep guard", () => {
  assert.equal(isTimerSetCall({ ok: true, toolCall: { name: "timer", arguments: JSON.stringify({ seconds: 600, message: "check" }) } }), true)
  assert.equal(isTimerSetCall({ ok: true, toolCall: { name: "timer", arguments: JSON.stringify({ list: true }) } }), false)
  assert.equal(isTimerSetCall({ ok: true, toolCall: { name: "timer", arguments: JSON.stringify({ cancel: "t1" }) } }), false)
  assert.equal(isTimerSetCall({ ok: false, toolCall: { name: "timer", arguments: JSON.stringify({ seconds: 600 }) } }), false)

  const cfg = { ...PLANNING_DEFAULTS, intervalTurns: 2, minCooldownTurns: 0 }
  const state = createPlanningState()
  // Turn 1: normal read
  recordPlanningTurnOutcome(state, { results: [{ ok: true, toolCall: { name: "read", arguments: "{}" } }] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 1 }), null)
  // Turn 2: sets a non-blocking timer (would otherwise hit intervalTurns=2!)
  recordPlanningTurnOutcome(state, {
    results: [{ ok: true, toolCall: { name: "timer", arguments: JSON.stringify({ seconds: 700, message: "read log" }) } }],
  })
  assert.equal(state.justSetTimer, true)
  assert.equal(state.turnsSincePlan, 0)
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 2 }), null)

  // Subsequent non-timer turns resume normal cadence
  recordPlanningTurnOutcome(state, { results: [{ ok: true, toolCall: { name: "read", arguments: "{}" } }] })
  assert.equal(state.justSetTimer, false)
  recordPlanningTurnOutcome(state, { results: [{ ok: true, toolCall: { name: "read", arguments: "{}" } }] })
  assert.equal(pickPlanningTrigger(state, cfg, { turn: 4 }), "interval")

  // Pending timers inject anti-sleep guardrail; strict delta wording bans repeating old discoveries
  const checklist = loadPlanningChecklist()
  const msgWithTimer = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    pendingTimerCount: 1,
    checklist,
    shortCadence: true,
  })
  assert.match(msgWithTimer, /严禁用 `sleep`/)
  assert.match(msgWithTimer, /无新增/)
  assert.match(msgWithTimer, /禁复述旧发现/)

  const msgNoTimer = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    pendingTimerCount: 0,
    checklist,
    shortCadence: true,
  })
  assert.doesNotMatch(msgNoTimer, /当前已有 .* 个在途 `timer`/)
})

test("mid-run planning anchors the user's primary goal and warns against side-quest drift", async () => {
  const checklist = loadPlanningChecklist()
  assert.match(checklist, /主目标对齐与防偏航/)
  assert.match(checklist, /非阻塞旁枝/)

  assert.equal(summarizeGoalForAnchor("  做岛1\n性能调优  "), "做岛1 性能调优")
  assert.equal(summarizeGoalForAnchor("a".repeat(200), 20).length, 20)

  // turn === 0 does not redundantly echo goal anchor (user message is immediately above)
  const startMsg = buildPlanningPromptMessage({
    trigger: "start",
    searched: false,
    preferredSearch: null,
    goal: "做岛1性能调优",
    turn: 0,
    checklist,
  })
  assert.doesNotMatch(startMsg, /主任务锚点/)

  // turn > 0 (< PLAN_DRIFT_WARN_TURN) injects concise goal anchor without heavy drift warning
  const earlyMidMsg = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    goal: "做岛1性能调优",
    turn: 4,
    checklist,
    shortCadence: true,
  })
  assert.match(earlyMidMsg, /主任务锚点（本回合已执行 4 轮工具）：「做岛1性能调优」/)
  assert.doesNotMatch(earlyMidMsg, /已运行较多轮/)

  // turn >= PLAN_DRIFT_WARN_TURN adds explicit anti-drift warning
  const lateMidMsg = buildPlanningPromptMessage({
    trigger: "interval",
    searched: true,
    preferredSearch: null,
    goal: "做岛1性能调优",
    turn: PLAN_DRIFT_WARN_TURN,
    checklist,
    shortCadence: true,
  })
  assert.match(lateMidMsg, /已运行较多轮/)
  assert.match(lateMidMsg, /支线技术细节/)

  // End-to-end runPlanningStep passes `input` through as the goal anchor
  let seenTail = ""
  const agent = {
    cwd: process.cwd(),
    provider: { name: "h20x8", model: "deepseek-v4.1-flash" },
    tools: [],
    history: [{ messages: [{ role: "user", content: "做岛1性能调优" }] }],
    _pendingInject: [],
    config: { agent: { planningNextMoves: { ...PLANNING_DEFAULTS } }, traces: { enabled: false } },
  }
  await runPlanningStep(agent, {
    trigger: "interval",
    cfg: { ...PLANNING_DEFAULTS },
    state: createPlanningState(),
    systemPrompt: "SYS",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 10,
    input: "做岛1性能调优",
    chatFn: async (_p, req) => {
      seenTail = req.messages.at(-1)?.content ?? ""
      return { content: "1. 回到主目标", toolCalls: [] }
    },
  })
  assert.match(seenTail, /主任务锚点（本回合已执行 10 轮工具）：「做岛1性能调优」/)
  assert.match(seenTail, /已运行较多轮/)
})
