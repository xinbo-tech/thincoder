/**
 * turn-cap-auto-resume.test.mjs — 集成场景 25-3（RTM 故事 25「撞帽了，用户看得见自己转了多久」）
 *
 * 业务入口：撞帽那一刻，用户看到什么、任务停不停。
 * 交互组件：核 [`ContinueError` 抛点 ∥ `_turnSeq` 每轮递增 ∥ `continueDecision`（判据 = 批准档）]
 *          ⟷ CLI 撞帽分支（`thincoder-cli/src/tui/agent-turn.mjs` 的 resume ∥ ask 两格）。
 *
 * 只断两件业务可观察结果：
 *   ① AUTO 档（`autoApprove` 真）撞帽：不弹「Continue?」卡、直接续跑到下一段，会话历史里落下 `mode:"auto"` 的 cap 行；
 *   ② 手动档（`autoApprove` 假）撞帽：弹「Continue?」卡并停在待答。
 *
 * 核侧联动是用真的（`ContinueError` ∥ `continueDecision` 都从核模块导入）；模拟的只有 `_turnSeq` 的推进
 * （真实推进在核循环 `thincoder-core/agent/turn-loop.mjs`）。
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { runAgentTurn } from "../../thincoder-cli/src/tui/agent-turn.mjs"
import { ContinueError } from "../../thincoder-core/agent/helpers.mjs"
import { t } from "../../thincoder-core/i18n.mjs"

const SEG = 3

/**
 * 起一个能跑撞帽分支的最小 ctx：真 CLI 回合体 + 桩 `runAgent`。
 * `segments` = 每次进入时「本段跑了几轮」的序列；最后一段正常返回（不抛）。
 */
function makeHarness(segments, { autoApprove, answers = [] }) {
  const lines = []
  const statuses = []
  const asked = []
  const agent = {
    _turnSeq: 0,
    history: [],
    _fullHistory: [],
    provider: { baseURL: "https://example.invalid", model: "stub" },
    autoApprove,
  }
  const state = { subTasks: {}, tasks: [], queue: [], pendingInput: [] }
  let segIndex = 0
  let answerIndex = 0

  const ctx = {
    agent,
    state,
    pushLine: (text) => lines.push(String(text)),
    pushLabel: () => {},
    scheduleRender: () => {},
    ensureAssistantLabel: () => {},
    askPermission: async () => true,
    askBatchPermission: async () => true,
    askQuestion: async () => "Continue",
    askSecretInput: async () => "",
    handleSlash: async () => false,
    saveSession: async () => {},
    render: () => {
      statuses.push(state.status)
      const perm = state.permission
      if (perm && !perm.__answered) {
        perm.__answered = true
        asked.push(perm.name) // 卡面在场 = 停在待答（没有作答就不 resolve）
        const answer = answers[answerIndex++] ?? false
        queueMicrotask(() => perm.resolve(answer))
      }
    },
    // 桩：本段跑满 SEG 轮后撞帽（累计推进照核循环的规则）；最后一段正常返回
    runAgent: async () => {
      agent._turnSeq += SEG
      const last = segIndex === segments.length - 1
      segIndex += 1
      if (last) return
      throw new ContinueError(SEG)
    },
  }
  return { ctx, lines, statuses, asked, agent }
}

const capRecords = (agent) => (agent._fullHistory ?? []).filter((r) => r?.kind === "digest" && r?.status === "cap")

test("CLI 25-3 AUTO 档撞帽：不弹卡、直接续跑，历史落下 mode:\"auto\" 的 cap 行", async () => {
  const h = makeHarness([SEG, SEG], { autoApprove: true })
  await runAgentTurn(h.ctx, "长任务", {})

  const cards = h.lines.filter((l) => l.startsWith("Ran "))
  assert.equal(cards.length, 0, `AUTO 档不该弹「Continue?」卡：${JSON.stringify(cards)}`)
  assert.equal(h.asked.length, 0, `AUTO 档不该问出续期卡：${JSON.stringify(h.asked)}`)
  assert.ok(
    !h.statuses.some((s) => typeof s === "string" && s.startsWith("Continue after")),
    `AUTO 档不该停在待答：${JSON.stringify(h.statuses.filter((s) => s && s.startsWith("Continue after")))}`,
  )

  // 续跑发生了：两段都跑过（累计 = 2 × SEG）
  assert.equal(h.agent._turnSeq, SEG * 2, `应续跑到第二段：累计轮数 ${h.agent._turnSeq}`)

  const caps = capRecords(h.agent)
  assert.equal(caps.length, 1, `历史里应有一条 cap 记录：${JSON.stringify(caps)}`)
  assert.equal(caps[0].mode, "auto")
  assert.equal(caps[0].turns, SEG)
  // cap 行的用户可见文案 = 两档读取面共用的 capAuto 键（不是「停止」）
  assert.ok(h.lines.includes(t("digest.capAuto")), `会话里应出现 capAuto 行：${JSON.stringify(h.lines)}`)
})

test("CLI 25-3 手动档撞帽：弹「Continue?」卡并停在待答", async () => {
  const h = makeHarness([SEG, SEG], { autoApprove: false, answers: [false] }) // 撞帽 ⇒ 卡面 ⇒ 选 Stop
  await runAgentTurn(h.ctx, "长任务", {})

  const cards = h.lines.filter((l) => l.startsWith("Ran "))
  assert.equal(cards.length, 1, `手动档应弹一张「Continue?」卡：${JSON.stringify(cards)}`)
  assert.equal(cards[0], "Ran 3 turns — 3 turns total. Continue?")
  assert.deepEqual(h.asked, ["continue"]) // 卡面在场、等人作答
  assert.ok(
    h.statuses.includes("Continue after 3 turns (3 total)?"),
    `待答状态行缺失：${JSON.stringify(h.statuses.filter((s) => s && s.startsWith("Continue after")))}`,
  )
  // 未作答 ⇒ 不续跑（停在本段），部分成果落 `mode:"stop"` 的 cap 行
  assert.equal(h.agent._turnSeq, SEG, `未作答不该续跑：累计轮数 ${h.agent._turnSeq}`)
  const caps = capRecords(h.agent)
  assert.equal(caps.length, 1, `历史里应有一条 cap 记录：${JSON.stringify(caps)}`)
  assert.equal(caps[0].mode, "stop")
})