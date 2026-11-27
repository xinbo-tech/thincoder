/**
 * plan-mode.test.mjs — 锤炼后的 PLAN 模式单测：
 *  1. 稳态单槽 `agent._inject["plan"]`（`syncPlanSlot` 幂等写入，零 `_pendingInject` 周期轰炸，分叉 step 冻结不写）。
 *  2. `plan(action="exit", plan="# Title\n...")` 审批闭环：校验 `# 标题`、无 UI 安全失败、三端 `onQuestion` 批准/继续规划/自定义意见/取消分流、`onOutput` 先吐全文。
 *  3. 工程模式互斥与 `clearPlanMode` 全清理（含旧 `_pendingInject` 残留）。
 *  4. Desktop `agent-bridge.mjs` 在 `plan` 工具结算时即时推送 `ev:flags` 刷新工具栏状态。
 */
import test from "node:test"
import assert from "node:assert/strict"

import {
  planTool,
  PLAN_MODE_POLICY,
  PLAN_APPROVE_OPTION,
  PLAN_REVISE_OPTION,
  PLAN_ENGINEERING_REFUSED,
  syncPlanSlot,
  clearPlanMode,
} from "../../thincoder-core/agent-tools/plan.mjs"
import { INJECT_SLOTS } from "../../thincoder-core/context-push.mjs"
import { injectTurnReminders } from "../../thincoder-core/agent/run-stages.mjs"
import { createBridge } from "../../thincoder-desktop/src/main/agent-bridge.mjs"

const PLAN_SLOT_INDEX = INJECT_SLOTS.indexOf("plan")
const VALID_PLAN = "# Upgrade plan mode\n\n## Steps\n1. Update `plan.mjs`\n2. Run `node --test test/unit/plan-mode.test.mjs`"

function makeAgent(overrides = {}) {
  return {
    cwd: process.cwd(),
    config: { agent: { mode: "normal", engineering: false } },
    planMode: false,
    autoApprove: false,
    history: [{ messages: [{ role: "user", content: "plan this task" }] }],
    _inject: new Array(INJECT_SLOTS.length).fill(null),
    _pendingInject: [],
    ...overrides,
  }
}

test("plan(action='enter') activates steady-state plan slot and refuses engineering mode", async () => {
  const agent = makeAgent()
  const out = await planTool.execute({ action: "enter" }, { agent })
  assert.match(out, /Plan mode activated/)
  assert.equal(agent.planMode, true)
  assert.equal(agent._inject[PLAN_SLOT_INDEX]?.content, PLAN_MODE_POLICY)
  assert.equal(agent._pendingInject.length, 0, "no periodic/one-shot reminder spam in _pendingInject")

  const engAgent = makeAgent({ config: { agent: { mode: "engineering", engineering: true } } })
  const refused = await planTool.execute({ action: "enter" }, { agent: engAgent })
  assert.ok(refused.includes(PLAN_ENGINEERING_REFUSED))
  assert.equal(engAgent.planMode, false)
  assert.equal(engAgent._inject[PLAN_SLOT_INDEX], null)
})

test("plan(action='exit') rejects missing/untitled plan and fails safe when no UI is present", async () => {
  const agent = makeAgent({ planMode: true })
  syncPlanSlot(agent)

  let asked = false
  const missing = await planTool.execute({ action: "exit" }, { agent, onQuestion: async () => { asked = true; return PLAN_APPROVE_OPTION } })
  assert.match(missing, /requires a non-empty Markdown/)
  assert.equal(agent.planMode, true)
  assert.equal(asked, false)

  const noHeading = await planTool.execute({ action: "exit", plan: "Just bullets without heading" }, { agent, onQuestion: async () => { asked = true; return PLAN_APPROVE_OPTION } })
  assert.match(noHeading, /requires a non-empty Markdown/)
  assert.equal(agent.planMode, true)
  assert.equal(asked, false)

  const headless = await planTool.execute({ action: "exit", plan: VALID_PLAN }, { agent })
  assert.match(headless, /No interactive review UI/)
  assert.equal(agent.planMode, true, "headless exit must NOT unlock writes without user approval")
})

test("plan(action='exit') streams full plan, exits on approval, and stays read-only on revise/feedback/dismiss", async () => {
  const agent = makeAgent({ planMode: true })
  syncPlanSlot(agent)

  // 1) Keep planning option → stays in plan mode
  const outputs = []
  let capturedPrompt = ""
  let capturedOptions = null
  const reviseRes = await planTool.execute(
    { action: "exit", plan: VALID_PLAN },
    {
      agent,
      onOutput: (chunk) => outputs.push(chunk),
      onQuestion: async (q, opts) => {
        capturedPrompt = q
        capturedOptions = opts
        return PLAN_REVISE_OPTION
      },
    },
  )
  assert.equal(outputs[0], VALID_PLAN, "full plan must stream to output before approval")
  assert.match(capturedPrompt, /Upgrade plan mode/)
  assert.deepEqual(capturedOptions, [PLAN_APPROVE_OPTION, PLAN_REVISE_OPTION])
  assert.equal(agent.planMode, true)
  assert.match(reviseRes, /keep planning/i)

  // 2) Custom revision feedback → stays in plan mode and echoes feedback
  const feedbackRes = await planTool.execute(
    { action: "exit", plan: VALID_PLAN },
    { agent, onQuestion: async () => "Also cover Desktop ev:flags sync" },
  )
  assert.equal(agent.planMode, true)
  assert.match(feedbackRes, /Also cover Desktop ev:flags sync/)

  // 3) Dismissed / cancelled (null, empty string, "(user cancelled)") → stays in plan mode
  for (const dismissed of [null, "", "(user cancelled)"]) {
    const dismissRes = await planTool.execute(
      { action: "exit", plan: VALID_PLAN },
      { agent, onQuestion: async () => dismissed },
    )
    assert.equal(agent.planMode, true)
    assert.match(dismissRes, /dismissed by user/i)
  }

  // 4) Explicit approval → exits plan mode, clears plan slot, records last approved plan
  const approveRes = await planTool.execute(
    { action: "exit", plan: VALID_PLAN },
    { agent, onQuestion: async () => PLAN_APPROVE_OPTION },
  )
  assert.equal(agent.planMode, false)
  assert.equal(agent._inject[PLAN_SLOT_INDEX], null)
  assert.equal(agent._lastApprovedPlan, VALID_PLAN)
  assert.match(approveRes, /Plan approved/)
})

test("injectTurnReminders keeps steady plan slot across turns, skips forked steps, and clearPlanMode cleans everything", async () => {
  const agent = makeAgent({ planMode: true })

  await injectTurnReminders(agent, { depth: 0 })
  await injectTurnReminders(agent, { depth: 0 })
  await injectTurnReminders(agent, { depth: 0 })

  assert.equal(agent._inject[PLAN_SLOT_INDEX]?.content, PLAN_MODE_POLICY)
  assert.equal(
    agent._pendingInject.filter((m) => /plan mode/i.test(m.content)).length,
    0,
    "multiple turns must not append repeated plan reminders",
  )

  // Forked step must not mutate _inject["plan"]
  const forked = makeAgent({ planMode: true, _forkedStep: true })
  await injectTurnReminders(forked, { depth: 0 })
  assert.equal(forked._inject[PLAN_SLOT_INDEX], null)

  // clearPlanMode clears flag, plan slot, and legacy _pendingInject entries
  agent._pendingInject = [
    { role: "user", content: "[System reminder: plan mode is now OFF. Present your plan...]" },
    { role: "user", content: "[System reminder: keep unrelated notice]" },
  ]
  assert.equal(clearPlanMode(agent), true)
  assert.equal(agent.planMode, false)
  assert.equal(agent._inject[PLAN_SLOT_INDEX], null)
  assert.equal(agent._pendingInject.length, 1)
  assert.match(agent._pendingInject[0].content, /keep unrelated notice/)
})

test("Desktop agent-bridge emits ev:flags when plan tool settles so PLAN badge updates live", () => {
  const posted = []
  let liveFlags = { planMode: true, autoApprove: false, advisorGuard: false, mode: "normal" }
  const bridge = createBridge({
    post: (channel, payload) => posted.push({ channel, payload }),
    askSingle: async () => false,
    askBatch: async () => "deny",
    askQuestion: async () => "",
    askSecret: async () => null,
    tokensOf: () => ({}),
    flagsOf: () => liveFlags,
  })
  const cbs = bridge("s1")
  cbs.onToolResult("plan", "Plan mode activated (read-only).", "call-1")
  const flagEv = posted.find((e) => e.channel === "ev:flags")
  assert.ok(flagEv, "ev:flags must be emitted on plan tool settlement")
  assert.deepEqual(flagEv.payload, { key: "s1", flags: liveFlags })

  // Tool failure must not emit spurious ev:flags
  posted.length = 0
  cbs.onToolResult("plan", "Error: unknown action", "call-2")
  assert.equal(posted.some((e) => e.channel === "ev:flags"), false)
})
