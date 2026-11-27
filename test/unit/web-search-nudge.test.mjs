/**
 * test/unit/web-search-nudge.test.mjs — 排障主动联网检索运行期轻提醒单测。
 */
import test from "node:test"
import assert from "node:assert/strict"

import { isWebSearchTool, preferredWebSearchTool } from "../../thincoder-core/agent/setup-reminders.mjs"
import {
  DIAG_PROBE_NUDGE_AT,
  DIAG_ERROR_NUDGE_AT,
  createWebSearchNudgeState,
  evaluateWebSearchNudge,
  injectPostTurn,
} from "../../thincoder-core/agent/post-turn.mjs"

const MCP_SEARCH = { name: "glm-websearch_web_search_prime", _mcpName: "glm-websearch" }
const MCP_READER = { name: "webReader_webReader", _mcpName: "webReader" }
const BUILTIN_SEARCH = { name: "websearch" }
const SSH_TOOL = { name: "ssh" }
const READ_TOOL = { name: "read" }

const res = (name, ok = true, output = "ok") => ({ toolCall: { name }, ok, output })

test("preferredWebSearchTool prioritizes MCP search over builtin websearch and reader", () => {
  assert.equal(preferredWebSearchTool([BUILTIN_SEARCH, MCP_READER, MCP_SEARCH]), "glm-websearch_web_search_prime")
  assert.equal(preferredWebSearchTool([MCP_READER, BUILTIN_SEARCH]), "websearch")
  assert.equal(preferredWebSearchTool([MCP_READER]), "webReader_webReader")
  assert.equal(preferredWebSearchTool([SSH_TOOL, READ_TOOL]), null)

  assert.equal(isWebSearchTool(MCP_SEARCH), true)
  assert.equal(isWebSearchTool(MCP_READER), true)
  assert.equal(isWebSearchTool(BUILTIN_SEARCH), true)
  assert.equal(isWebSearchTool(SSH_TOOL), false)
})

test("fires once after DIAG_PROBE_NUDGE_AT consecutive probing turns and names preferred MCP tool", () => {
  const state = createWebSearchNudgeState()
  const tools = [SSH_TOOL, BUILTIN_SEARCH, MCP_SEARCH]
  const toolByName = new Map(tools.map((t) => [t.name, t]))

  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("ssh")] }), null)
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("read_history")] }), null)
  const msg = evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("bash")] })
  assert.ok(msg, `should fire on turn ${DIAG_PROBE_NUDGE_AT}`)
  assert.match(msg, /glm-websearch_web_search_prime/)
  assert.match(msg, /3 consecutive turns/)

  // Capped at 1 per run
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("ssh")] }), null)
})

test("normal coding turns (read/edit) and ssh connect/put/get reset probe streak and never false-trigger", () => {
  const state = createWebSearchNudgeState()
  const tools = [SSH_TOOL, READ_TOOL, BUILTIN_SEARCH]
  const toolByName = new Map(tools.map((t) => [t.name, t]))

  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("bash")] }), null)
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("bash")] }), null)
  // Reading or editing code resets probeStreak
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("read"), res("edit")] }), null)
  assert.equal(state.probeStreak, 0)
  // ssh connect / put / get are transport actions, not diagnostic probes
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [{ toolCall: { name: "ssh", arguments: JSON.stringify({ action: "connect" }) }, ok: true, output: "ok" }] }), null)
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [{ toolCall: { name: "ssh", arguments: JSON.stringify({ action: "put" }) }, ok: true, output: "ok" }] }), null)
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [{ toolCall: { name: "ssh", arguments: JSON.stringify({ action: "get" }) }, ok: true, output: "ok" }] }), null)
  assert.equal(state.probeStreak, 0)
  assert.equal(state.sent, false)
})

test("fires once after DIAG_ERROR_NUDGE_AT consecutive failing turns without web search", () => {
  const state = createWebSearchNudgeState()
  const tools = [SSH_TOOL, BUILTIN_SEARCH]
  const toolByName = new Map(tools.map((t) => [t.name, t]))

  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("bash", false, "Error: exit 1")] }), null)
  const msg = evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("ssh", true, "Error: connection refused")] })
  assert.ok(msg, `should fire after ${DIAG_ERROR_NUDGE_AT} failing turns`)
  assert.match(msg, /`websearch`/)
  assert.match(msg, /2 consecutive turns/)
  // Does not fire again
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("bash", false, "Error: exit 1")] }), null)
})

test("calling any web search tool suppresses nudge for the entire run", () => {
  const state = createWebSearchNudgeState()
  const tools = [SSH_TOOL, MCP_SEARCH]
  const toolByName = new Map(tools.map((t) => [t.name, t]))

  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("ssh")] }), null)
  assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res(MCP_SEARCH.name)] }), null)
  assert.equal(state.searched, true)
  for (let i = 0; i < 5; i++) {
    assert.equal(evaluateWebSearchNudge(state, { depth: 0, tools, toolByName, results: [res("ssh", false, "Error: fail")] }), null)
  }
})

test("subagents (depth > 0) and environments without search tools never trigger; injectPostTurn delivers via B-segment", () => {
  const tools = [SSH_TOOL, MCP_SEARCH]
  const toolByName = new Map(tools.map((t) => [t.name, t]))

  // depth > 0 never fires
  const subState = createWebSearchNudgeState()
  for (let i = 0; i < 4; i++) {
    assert.equal(evaluateWebSearchNudge(subState, { depth: 1, tools, toolByName, results: [res("ssh")] }), null)
  }

  // No search tools mounted never fires
  const offlineState = createWebSearchNudgeState()
  const offlineTools = [SSH_TOOL]
  for (let i = 0; i < 4; i++) {
    assert.equal(evaluateWebSearchNudge(offlineState, { depth: 0, tools: offlineTools, toolByName: new Map([[SSH_TOOL.name, SSH_TOOL]]), results: [res("ssh")] }), null)
  }

  // injectPostTurn pushes onto _pendingInject (B-segment) on 3rd probe turn and clears on 4th
  const agent = { _pendingInject: [], tools, history: [] }
  const runState = createWebSearchNudgeState()
  for (let t = 1; t <= 3; t++) {
    injectPostTurn(agent, [res("ssh")], [], {}, t, { depth: 0, toolByName, searchNudgeState: runState })
  }
  assert.equal(agent._pendingInject.length, 1)
  assert.match(agent._pendingInject[0].content, /glm-websearch_web_search_prime/)
  // Next turn clears the ephemeral B-segment reminder and does not re-inject
  injectPostTurn(agent, [res("ssh")], [], {}, 4, { depth: 0, toolByName, searchNudgeState: runState })
  assert.equal(agent._pendingInject.length, 0)
})
