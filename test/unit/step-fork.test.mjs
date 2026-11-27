/**
 * test/unit/step-fork.test.mjs — `step` 分叉上下文微步执行器单测（`STEP-FORK.md`）。
 *
 * 覆盖：
 *   1. KV Prefix Cache 逐字节前缀等价（含 `_sessionHead` / `_retained` / `_inject` / `turnAt` 不偏移 / 多并发 tool_calls 闭合）
 *   2. 跨分钟 `injectTurnReminders` 不覆写分叉 `time` 格
 *   3. 运行期护栏（禁嵌套 `step` / 父级控制工具 / `batch` 生命周期 / `readonly=true` 写拦截）
 *   4. `isReadonlyAction` + `isParallelAction` 分类与 `assembleFamilyTools` 模式/深度装配边界
 *   5. 主会话历史隔离 + 磁盘写足迹回流（`mergeChildMutations`）
 */
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { assembleRequestMessages, setInject, INJECT_SLOTS } from "../../thincoder-core/context-push.mjs"
import { injectTurnReminders } from "../../thincoder-core/agent/run-stages.mjs"
import { isReadonlyAction } from "../../thincoder-core/agent/dispatch-gates.mjs"
import { assembleFamilyTools } from "../../thincoder-core/agent/family-tools.mjs"
import { describeToolArgs } from "../../thincoder-core/tool-args.mjs"
import { emitRelayModel } from "../../thincoder-core/agent/spawn-child.mjs"
import { SUBAGENT_ROLES, routeSubToken } from "../../thincoder-cli/src/tui/subagent-blocks.mjs"
import { renderSubagentPanel } from "../../thincoder-cli/src/tui/subagent-panel.mjs"
import { frozenSubSeg } from "../../thincoder-cli/src/tui/render-segments.mjs"
import { subagentRecord, synthSubTask } from "../../thincoder-cli/src/tui/lifecycle-records.mjs"
import { formatToolSummary as formatCliSummary } from "../../thincoder-cli/src/tui/tool-summaries.mjs"
import { FAMILY_ROLES, CANCELABLE_ROLES } from "../../thincoder-render-core/subblocks/activity-view.mjs"
import { createRelayScope, relayEventToSubPatch } from "../../thincoder-render-core/subblocks/relay.mjs"
import { subBlocksReduce } from "../../thincoder-render-core/subblocks/state.mjs"
import { formatCardArgs } from "../../thincoder-render-core/flow/tool-card.mjs"
import { parseChannel } from "../../thincoder-render-core/subblocks/channel.mjs"
import { formatToolSummary as formatRcSummary } from "../../thincoder-render-core/tool-summary.mjs"
import { mergeChildMutations } from "../../thincoder-core/agent-tools/subagent-async.mjs"
import {
  stepTool,
  stepReadTool,
  normalizeStepTitle,
  buildForkedAgent,
  buildForkToolMap,
  STEP_DEFAULT_MAX_TURNS,
} from "../../thincoder-core/agent-tools/step.mjs"

function makeParentAgent() {
  const parent = {
    provider: { provider: "mock", model: "deepseek-chat", apiKey: "test" },
    config: { agent: { engineering: false } },
    cwd: process.cwd(),
    tools: [],
    autoApprove: true,
    planMode: false,
    sessionId: "sess-1",
    _sessionHead: "[System reminder: session head — cli · mode: normal]",
    _retained: [{ role: "user", content: "[retained fact]" }],
    _inject: [],
    _pendingInject: [],
    _rules: { scoped: [] },
    _sessionSkill: null,
    _batchDoc: null,
    _touchedFiles: [],
    _mutatedThisRun: false,
    _mutationSeq: 0,
    _fileAttribution: new Map(),
    _cacheHitTokens: 1000,
    _cacheMissTokens: 200,
    _usageTurns: 1,
    _fullHistory: [{ role: "user", content: "initial" }],
    history: [
      {
        messages: [
          { role: "user", content: "First user turn" },
          { role: "assistant", content: "First reply" },
        ],
      },
      {
        messages: [
          { role: "user", content: "Please inspect module A and module B" },
          {
            role: "assistant",
            content: "Running two readonly steps in parallel.",
            tool_calls: [
              { id: "call_step_1", type: "function", function: { name: "step", arguments: '{"goal":"inspect A","readonly":true}' } },
              { id: "call_step_2", type: "function", function: { name: "step", arguments: '{"goal":"inspect B","readonly":true}' } },
            ],
          },
        ],
      },
    ],
  }
  setInject(parent, "time", "[System reminder: current time is 2026-11-27 12:00 (local)].")
  setInject(parent, "tasks", "[System reminder: active task #1]")
  return parent
}

describe("step fork — KV Prefix Cache & isolation", () => {
  it("preserves byte-identical prefix through parent assistant(tool_calls) without shifting turnAt", () => {
    const parent = makeParentAgent()
    const systemPrompt = "SYSTEM_PROMPT_EXACT_BYTES"

    const parentReq = assembleRequestMessages(parent, { systemPrompt, toolsDeclared: true })
    const fork = buildForkedAgent(parent, {
      toolCallId: "call_step_1",
      goal: "inspect module A",
      verify: "node --test a.test.mjs",
      readonly: true,
      maxTurns: STEP_DEFAULT_MAX_TURNS,
    })
    const forkReq = assembleRequestMessages(fork, { systemPrompt, toolsDeclared: true })

    // 关键铁律：从第 0 条消息直到主会话末尾 assistant(tool_calls)，逐条逐字节完全相等！
    assert.equal(forkReq.length, parentReq.length + 2)
    for (let i = 0; i < parentReq.length; i++) {
      assert.deepEqual(forkReq[i], parentReq[i], `message[${i}] diverged from parent prefix`)
    }

    // 末尾两条均为 role:"tool"（无新增 role:"user"），精配两个悬空 tool_call_id
    const t1 = forkReq[parentReq.length]
    const t2 = forkReq[parentReq.length + 1]
    assert.equal(t1.role, "tool")
    assert.equal(t1.tool_call_id, "call_step_1")
    assert.match(t1.content, /\[STEP FORK ACTIVE/i)
    assert.match(t1.content, /Goal: inspect module A/)
    assert.match(t1.content, /Mode: READONLY/)
    assert.match(t1.content, /Verification required before finishing: node --test a\.test\.mjs/)

    assert.equal(t2.role, "tool")
    assert.equal(t2.tool_call_id, "call_step_2")
    assert.match(t2.content, /deferred to parent turn/)

    // 后续分叉再推进多轮 tool_calls + tool，父前缀区段依旧纹丝不动
    fork.history.at(-1).messages.push(
      { role: "assistant", content: "", tool_calls: [{ id: "fork_tc_1", type: "function", function: { name: "read", arguments: '{"path":"a.mjs"}' } }] },
      { role: "tool", tool_call_id: "fork_tc_1", content: "export const a = 1" },
    )
    const forkReqTurn2 = assembleRequestMessages(fork, { systemPrompt, toolsDeclared: true })
    for (let i = 0; i < parentReq.length; i++) {
      assert.deepEqual(forkReqTurn2[i], parentReq[i], `turn 2 message[${i}] diverged from parent prefix`)
    }
  })

  it("freezes the time slot under injectTurnReminders so minute rollover never breaks prefix cache", async () => {
    const parent = makeParentAgent()
    const fork = buildForkedAgent(parent, { toolCallId: "call_step_1", goal: "check", readonly: true })
    const timeIdx = INJECT_SLOTS.indexOf("time")
    const beforeTime = fork._inject[timeIdx]?.content
    assert.equal(beforeTime, "[System reminder: current time is 2026-11-27 12:00 (local)].")

    await injectTurnReminders(fork, { depth: 1 })
    const afterTime = fork._inject[timeIdx]?.content
    assert.equal(afterTime, beforeTime)
  })

  it("isolates parent history & record store while merging file mutations back via mergeChildMutations", () => {
    const parent = makeParentAgent()
    const parentTurnLen = parent.history.at(-1).messages.length
    const parentFullLen = parent._fullHistory.length

    const fork = buildForkedAgent(parent, { toolCallId: "call_step_1", goal: "edit x.mjs", readonly: false })
    assert.equal(fork._recordStore, null)
    assert.deepEqual(fork._fullHistory, [])

    fork.history.at(-1).messages.push({ role: "assistant", content: "done editing" })
    fork._touchedFiles.push("d:/fake/x.mjs")
    fork._mutatedThisRun = true
    fork._mutationSeq = 1

    // 父历史与完整持久化记录零污染
    assert.equal(parent.history.at(-1).messages.length, parentTurnLen)
    assert.equal(parent._fullHistory.length, parentFullLen)

    // 写足迹正确回流父 agent
    mergeChildMutations(parent, fork)
    assert.ok(parent._touchedFiles.includes("d:/fake/x.mjs"))
    assert.equal(parent._mutatedThisRun, true)
    assert.equal(parent._mutationSeq, 1)
  })
})

describe("step fork — runtime tool guards, concurrency & assembly", () => {
  it("blocks nested step, parent-only tools, batch lifecycle actions, and writes in readonly mode", async () => {
    const executed = []
    const parentMap = new Map([
      ["step", { name: "step", readonly: false, execute: async () => "STEP_OK" }],
      ["question", { name: "question", readonly: true, execute: async () => "Q_OK" }],
      ["subagent", { name: "subagent", readonly: false, execute: async () => "SUB_OK" }],
      ["read", { name: "read", readonly: true, execute: async () => { executed.push("read"); return "READ_OK" } }],
      ["edit", { name: "edit", readonly: false, execute: async () => { executed.push("edit"); return "EDIT_OK" } }],
      ["memory", { name: "memory", readonly: false, execute: async (a) => { executed.push(`memory:${a.action}`); return "MEM_OK" } }],
      ["batch", { name: "batch", readonly: false, execute: async (a) => { executed.push(`batch:${a.action}`); return "BATCH_OK" } }],
    ])

    // readonly=false：允许 read/edit/batch(append)，禁止 step/question/subagent/batch(close)
    const rwMap = buildForkToolMap(parentMap, { readonly: false })
    assert.match(await rwMap.get("step").execute({}, {}), /Error: tool 'step' is disabled/)
    assert.match(await rwMap.get("question").execute({}, {}), /Error: tool 'question' is disabled/)
    assert.match(await rwMap.get("subagent").execute({}, {}), /Error: tool 'subagent' is disabled/)
    assert.match(await rwMap.get("batch").execute({ action: "close" }, {}), /Error: batch action 'close' is reserved/)
    assert.equal(await rwMap.get("batch").execute({ action: "append" }, {}), "BATCH_OK")
    assert.equal(await rwMap.get("edit").execute({}, {}), "EDIT_OK")

    // readonly=true：允许 read 和动作级只读（memory search / batch status），拦截 edit 和 memory put
    const roMap = buildForkToolMap(parentMap, { readonly: true })
    assert.equal(await roMap.get("read").execute({}, {}), "READ_OK")
    assert.equal(await roMap.get("memory").execute({ action: "search" }, {}), "MEM_OK")
    assert.equal(await roMap.get("batch").execute({ action: "status" }, {}), "BATCH_OK")
    assert.match(await roMap.get("edit").execute({}, {}), /Error: this step is readonly=true/)
    assert.match(await roMap.get("memory").execute({ action: "put" }, {}), /Error: this step is readonly=true/)
    assert.match(await roMap.get("batch").execute({ action: "append" }, {}), /Error: this step is readonly=true/)
  })

  it("classifies readonly=true as readonly & parallel and mounts stepTool in normal / stepReadTool in engineering depth-0", async () => {
    assert.equal(isReadonlyAction("step", { readonly: true }), true)
    assert.equal(isReadonlyAction("step", { readonly: false }), false)
    assert.equal(isReadonlyAction("step", {}), false)
    assert.equal(stepTool.isParallelAction({ readonly: true }), true)
    assert.equal(stepTool.isParallelAction({ readonly: false }), false)
    assert.equal(stepTool.isParallelAction({}), false)

    const normalMain = await assembleFamilyTools({ depth: 0, engineering: false })
    const engMain = await assembleFamilyTools({ depth: 0, engineering: true })
    const childCoder = await assembleFamilyTools({ depth: 1, role: "coder", engineering: false })
    const childDesigner = await assembleFamilyTools({ depth: 1, role: "eng-designer", engineering: true })
    const childEngCoder = await assembleFamilyTools({ depth: 1, role: "eng-coder", engineering: true })

    const normalStep = normalMain.find((t) => t.name === "step")
    const engStep = engMain.find((t) => t.name === "step")

    assert.ok(normalStep, "normal depth-0 should register full stepTool")
    assert.equal(normalStep.readonly, false)
    assert.ok("readonly" in normalStep.parameters.properties)
    assert.ok("verify" in normalStep.parameters.properties)

    assert.ok(engStep, "engineering depth-0 should register read-only stepReadTool")
    assert.equal(engStep, stepReadTool)
    assert.equal(engStep.readonly, true)
    assert.equal(engStep.parallel, true)
    assert.deepEqual(Object.keys(engStep.parameters.properties).sort(), ["goal", "maxTurns", "title"])

    // 运行期硬锁：工程模式传 readonly=false 或 verify 一律拒绝（fail-closed）
    const fakeEngParent = { config: { agent: { engineering: true } }, _stepContext: null }
    assert.match(
      await stepTool.execute({ goal: "try write", readonly: false }, { agent: fakeEngParent, depth: 0 }),
      /Error: engineering mode step is read-only/,
    )
    assert.match(
      await stepReadTool.execute({ goal: "try verify", verify: "npm test" }, { agent: fakeEngParent, depth: 0 }),
      /Error: engineering mode step is read-only/,
    )

    assert.ok(!childCoder.some((t) => t.name === "step"), "normal depth>0 children must NOT register step")
    assert.ok(!childDesigner.some((t) => t.name === "step"), "eng-designer must NOT register step")
    assert.ok(!childEngCoder.some((t) => t.name === "step"), "eng-coder must NOT register step")
  })

  it("keeps CLI / VS Code / Desktop presentation contracts aligned for step and peek", () => {
    // 1. 活动块角色表 & 取消门控三端一致
    for (const role of ["step", "step-ro"]) {
      assert.ok(SUBAGENT_ROLES.includes(role), `CLI SUBAGENT_ROLES must include ${role}`)
      assert.ok(FAMILY_ROLES.includes(role), `render-core FAMILY_ROLES must include ${role}`)
      assert.ok(CANCELABLE_ROLES.includes(role), `render-core CANCELABLE_ROLES must include ${role}`)
    }
    assert.deepEqual(parseChannel("sub:step-ro#1"), { channel: "sub:step-ro#1", label: "step-ro#1", role: "step-ro", id: 1, model: null })
    assert.deepEqual(parseChannel("sub:step#3"), { channel: "sub:step#3", label: "step#3", role: "step", id: 3, model: null })

    // 2. tool-args 单行参数摘要（CLI + Desktop 共用单源）与 render-core 卡头格式（VSC + Desktop 恢复）
    assert.deepEqual(stepTool.parameters.required, ["title", "goal"])
    assert.deepEqual(stepReadTool.parameters.required, ["title", "goal"])
    assert.equal(normalizeStepTitle("  检查配置解析  ", "long goal"), "检查配置解析")
    assert.equal(normalizeStepTitle("", "First line goal\nSecond line"), "First line goal")
    assert.equal(
      describeToolArgs("step", { title: "检查配置解析", goal: "Read config.mjs and trace defaults", readonly: true }),
      "[ro] 检查配置解析",
    )
    assert.equal(
      describeToolArgs("step", { goal: "Inspect recent commits", readonly: true }),
      "[ro] Inspect recent commits",
    )
    assert.equal(
      describeToolArgs("step", { title: "修复解析器", goal: "Patch parser", verify: "node --test parser.test.mjs" }),
      "修复解析器 · verify: node --test parser.test.mjs",
    )
    assert.equal(
      formatCardArgs("step", JSON.stringify({ title: "检查配置解析", goal: "Read config.mjs", readonly: true }, null, 2)),
      "[ro] 检查配置解析",
    )
    assert.equal(
      describeToolArgs("peek", { mode: "outline", glob: "src/**/*.mjs", query: "export" }),
      "outline src/**/*.mjs · /export/",
    )

    // 2b. relay [model] 携带可选 \x1e<title> 在 CLI 与 render-core 两侧贯通，无 title 时逐字节不变
    const emitted = []
    emitRelayModel((t) => emitted.push(t), "explore#1/", "deepseek-chat")
    emitRelayModel((t) => emitted.push(t), "step-ro#2/", "deepseek-chat", "检查配置解析")
    assert.equal(emitted[0], "explore#1/[model]deepseek-chat")
    assert.equal(emitted[1], "step-ro#2/[model]deepseek-chat\x1e检查配置解析")

    const scope = createRelayScope()
    const plainPatch = relayEventToSubPatch(emitted[0], scope, { now: () => 1000 })
    assert.equal("title" in plainPatch, false)
    const titledPatch = relayEventToSubPatch(emitted[1], scope, { now: () => 2000 })
    assert.equal(titledPatch.model, "deepseek-chat")
    assert.equal(titledPatch.title, "检查配置解析")

    const rcList = []
    subBlocksReduce(rcList, titledPatch, { now: () => 2000 })
    assert.equal(rcList[0].title, "检查配置解析")

    const cliState = { lines: [], subTasks: {} }
    routeSubToken(cliState, emitted[1], () => {})
    assert.equal(cliState.subTasks["step-ro#2"].model, "deepseek-chat")
    assert.equal(cliState.subTasks["step-ro#2"].title, "检查配置解析")
    const panelLines = renderSubagentPanel(cliState, 120, 10)
    assert.ok(panelLines.some((l) => l.text.includes("step-ro#2 · 检查配置解析")), `CLI live panel should display step title: ${JSON.stringify(panelLines)}`)

    const frozenRec = subagentRecord({ ...cliState.subTasks["step-ro#2"], done: true, doneAt: Date.now() })
    assert.equal(frozenRec.meta.title, "检查配置解析")
    const restoredSub = synthSubTask(frozenRec)
    assert.equal(restoredSub.title, "检查配置解析")
    const frozenRows = frozenSubSeg(cliState, { _frozenSubTask: restoredSub }, 0, 120, 20)
    assert.ok(frozenRows.some((r) => r.text.includes("step-ro#2 · 检查配置解析")), `CLI frozen header should display step title: ${JSON.stringify(frozenRows)}`)

    // 3. formatToolSummary 三端逐字等值（CLI tool-summaries.mjs === render-core tool-summary.mjs）
    const cases = [
      ["step", "[step readonly | turns=2, cache=97% (143,616 hit / 4,677 miss)]\nFindings here", "step(ro): 2 turns · cache 97%"],
      ["step", "[step exec | turns=1 | touched=1]\nFixed bug", "step: 1 turn · 1 file"],
      ["step", "[step exec | turns=4, cache=88% (50,000 hit / 6,800 miss) | touched=3]\nDone", "step: 4 turns · cache 88% · 3 files"],
      ["step", "Error: goal is required for step()", "step: Error: goal is required for step()"],
      ["peek", "peek(outline): scanned 5 file(s)\n### a.mjs", "peek(outline): 5 files"],
      ["peek", "peek(sections): scanned 1 file(s)\n### doc.md", "peek(sections): 1 file"],
    ]
    for (const [name, out, expected] of cases) {
      assert.equal(formatCliSummary(name, out), expected, `CLI summary mismatch for ${name}`)
      assert.equal(formatRcSummary(name, out), expected, `render-core summary mismatch for ${name}`)
    }
  })
})
