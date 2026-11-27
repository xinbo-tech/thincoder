/**
 * prompt-and-cache-stability.test.mjs — Group A prompt & KV Prefix Cache hardening tests:
 *   1. `time` slot is written once at run start (minute precision) and stays frozen across
 *      inner tool-call turns (`injectTurnReminders`) so multi-turn loops preserve 100% prefix cache;
 *      backfills only when missing, and stays fully frozen on `_forkedStep`.
 *   2. `sortToolsByName` orders tools by UTF-16 code unit deterministically regardless of input order.
 *   3. `filterToolRouting` / `assemblePrompt(..., { tools })` trims unmounted tools from `## 工具路由`
 *      and switches engineering depth-0 to read-only `step` guidance.
 *   4. Three-mode (`tiny` / `normal` / `engineering`) rendered prompt & tool-schema stability invariants.
 */
import { describe, it } from "node:test"
import assert from "node:assert/strict"

import { beginTurn, pushReal, setInject, assembleRequestMessages, INJECT_SLOTS } from "../../thincoder-core/context-push.mjs"
import { pushTimeReminder } from "../../thincoder-core/agent/setup-reminders.mjs"
import { injectTurnReminders } from "../../thincoder-core/agent/run-stages.mjs"
import { sortToolsByName } from "../../thincoder-core/agent/setup.mjs"
import { assemblePrompt, filterToolRouting } from "../../thincoder-core/prompt-overlays.mjs"
import { assembleFamilyTools } from "../../thincoder-core/agent/family-tools.mjs"
import { builtinTools, toOpenAISchema } from "../../thincoder-core/tools/index.mjs"

const TIME_SLOT = INJECT_SLOTS.indexOf("time")

describe("KV Prefix Cache hardening — time slot freeze across inner tool turns", () => {
  it("freezes the time slot across inner tool turns so the user message prefix stays byte-identical", async () => {
    const agent = {
      history: [],
      _fullHistory: [],
      _inject: [],
      _pendingInject: [],
      _retained: [],
      _sessionHead: "[System reminder: session head — cli · mode: normal]",
      config: { agent: { engineering: false } },
      _lastEngState: false,
      planMode: false,
    }
    beginTurn(agent)
    pushReal(agent, { role: "user", content: "Inspect recent changes" })

    // Run start: sets minute-precision time once
    pushTimeReminder(agent)
    const initialTime = agent._inject[TIME_SLOT]?.content
    assert.match(initialTime, /^\[System reminder: current time is \d{4}-\d{2}-\d{2} \d{2}:\d{2} \(local; timezone .+\)\]\.$/)

    // Overwrite with an earlier distinct timestamp to simulate time advancing mid-run
    const earlier = "[System reminder: current time is 2026-11-27 09:00 (local; timezone Asia/Shanghai)]."
    setInject(agent, "time", earlier)

    const turn1Msgs = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })

    // Simulate assistant tool call + tool result (Turn 2 of the same run)
    pushReal(agent, {
      role: "assistant",
      content: null,
      tool_calls: [{ id: "c1", type: "function", function: { name: "peek", arguments: "{}" } }],
    })
    pushReal(agent, { role: "tool", tool_call_id: "c1", content: "peek(outline): scanned 3 file(s)" })

    // Inner turn reminder must NOT overwrite the existing time slot
    await injectTurnReminders(agent, { depth: 0 })
    assert.equal(agent._inject[TIME_SLOT]?.content, earlier)

    const turn2Msgs = assembleRequestMessages(agent, { systemPrompt: "SYS", toolsDeclared: true })
    assert.deepEqual(turn2Msgs.slice(0, turn1Msgs.length), turn1Msgs, "Turn 2 must preserve byte-identical prefix through user turn")
  })

  it("backfills time slot when missing in non-forked runs, and keeps forked steps frozen", async () => {
    const emptyAgent = {
      history: [],
      _inject: [],
      _pendingInject: [],
      _retained: [],
      config: { agent: { engineering: false } },
      _lastEngState: false,
      planMode: false,
    }
    await injectTurnReminders(emptyAgent, { depth: 0 })
    assert.match(emptyAgent._inject[TIME_SLOT]?.content ?? "", /^\[System reminder: current time is \d{4}-\d{2}-\d{2} \d{2}:\d{2} /)

    const forkedEmpty = { ...emptyAgent, _inject: [], _forkedStep: true }
    await injectTurnReminders(forkedEmpty, { depth: 1 })
    assert.equal(forkedEmpty._inject[TIME_SLOT], undefined)
  })
})

describe("Deterministic toolSchemas order & tool-aware routing prompt", () => {
  it("sortToolsByName produces identical UTF-16 code-unit order regardless of registration order", () => {
    const a = [{ name: "websearch" }, { name: "bash" }, { name: "Step" }, { name: "step" }, { name: "peek" }, { name: "read" }]
    const b = [...a].reverse()
    const c = [a[3], a[0], a[5], a[2], a[4], a[1]]

    const expected = ["Step", "bash", "peek", "read", "step", "websearch"]
    assert.deepEqual(sortToolsByName(a).map((t) => t.name), expected)
    assert.deepEqual(sortToolsByName(b).map((t) => t.name), expected)
    assert.deepEqual(sortToolsByName(c).map((t) => t.name), expected)
  })

  it("adapts ## 工具路由 per mounted tool set across normal, engineering, and read-only explore", async () => {
    const normalTools = sortToolsByName([...builtinTools, ...(await assembleFamilyTools({ depth: 0, engineering: false }))])
    const engTools = sortToolsByName([...builtinTools, ...(await assembleFamilyTools({ depth: 0, engineering: true }))])
    const exploreTools = sortToolsByName([
      ...builtinTools.filter((t) => t.readonly),
      ...(await assembleFamilyTools({ depth: 1, role: "explore", engineering: false })),
    ])
    const engCoderTools = sortToolsByName([
      ...builtinTools,
      ...(await assembleFamilyTools({ depth: 1, role: "eng-coder", engineering: true })),
    ])

    const normalPrompt = assemblePrompt("normal", "normal", { tools: normalTools }).prompt
    const engPrompt = assemblePrompt("engineering", "engineering", { tools: engTools }).prompt
    const explorePrompt = assemblePrompt("explore", "normal", { tools: exploreTools }).prompt
    const engCoderPrompt = assemblePrompt("eng-coder", "engineering", { tools: engCoderTools }).prompt

    // Normal depth-0: full step (readonly + verify)
    assert.ok(normalPrompt.includes("- **分叉微步隔离（工具表带 `step` 时）**"))
    assert.ok(normalPrompt.includes("step(goal=..., verify=...)"))

    // Engineering depth-0: read-only step routing, never write/verify step
    assert.ok(engPrompt.includes("- **分叉微步隔离（只读）**"))
    assert.ok(!engPrompt.includes("step(goal=..., verify=...)"), "engineering routing must not tell model to pass verify to step")

    // Subagents (explore / eng-coder): no step routing line at all
    assert.ok(!explorePrompt.includes("分叉微步隔离"), "explore must not see step routing")
    assert.ok(!engCoderPrompt.includes("分叉微步隔离"), "eng-coder must not see step routing")

    // Read-only explore: no write/edit/delete/bash/execute in ## 工具路由
    const exploreRouting = explorePrompt.match(/## 工具路由[\s\S]*?(?=\n\n)/)?.[0] ?? ""
    assert.ok(exploreRouting.includes("`read`") && exploreRouting.includes("`peek`"))
    assert.ok(!exploreRouting.includes("`edit`") && !exploreRouting.includes("`write`") && !exploreRouting.includes("`delete`"))
    assert.ok(!exploreRouting.includes("`bash`") && !exploreRouting.includes("`execute`"))
    assert.ok(!exploreRouting.includes("- **删除与不可逆**"))

    // Without tools option, filterToolRouting is a pure no-op (backward compatible)
    assert.equal(filterToolRouting(normalPrompt, null), normalPrompt)
  })

  it("maintains clean rendered prompt & sorted tool-schema invariants across tiny / normal / engineering", async () => {
    for (const [scenario, mode, engineering] of [
      ["normal", "tiny", false],
      ["normal", "normal", false],
      ["engineering", "engineering", true],
    ]) {
      const tools = sortToolsByName([...builtinTools, ...(await assembleFamilyTools({ depth: 0, engineering }))])
      const schemas = tools.map((t) => toOpenAISchema(t, mode))
      const names = schemas.map((s) => s.function.name)
      const sortedNames = [...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
      assert.deepEqual(names, sortedNames, `${mode} toolSchemas must stay sorted by code unit`)

      const { prompt, warnings } = assemblePrompt(scenario, mode, { tools })
      assert.deepEqual(warnings, [], `${mode} assembly must have zero missing-slot warnings`)
      assert.ok(prompt.length > 500, `${mode} prompt must be non-trivial`)
      if (mode !== "tiny") {
        // Full modes must not leak unexpanded non-lazy knowledge anchors
        assert.ok(!/\{\{knowledge:[a-z0-9-]+\}\}/.test(prompt), `${mode} prompt must have no unexpanded eager anchors`)
      }
    }
  })
})
