import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { bashTool, isBashCodeFragmentCommand } from "../../thincoder-core/tools/bash.mjs"
import {
  isBashCodeFragmentCall,
  isDiagnosticProbeCall,
  createPlanningState,
  recordPlanningTurnOutcome,
  buildPlanningPromptMessage,
  runPlanningStep,
  resolvePlanningConfig,
} from "../../thincoder-core/agent/planning-step.mjs"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "../..")

test("isBashCodeFragmentCommand detects node/python/shell code slicing without false positives", () => {
  // True positives: DeepSeek fragment-slicing patterns
  assert.equal(isBashCodeFragmentCommand(`cd D:\\teamcode\\thincoder; node -e "const fs=require('fs');const t=fs.readFileSync('thincoder-core/agent/planning-step.mjs','utf8');console.log(t.slice(0,4000))"`), true)
  assert.equal(isBashCodeFragmentCommand(`node -e "const fs=require('fs'); console.log(fs.readdirSync('thincoder-core/agent'))"`), true)
  assert.equal(isBashCodeFragmentCommand(`sed -n '120,180p' thincoder-core/agent/turn-loop.mjs`), true)
  assert.equal(isBashCodeFragmentCommand(`Get-Content thincoder-core/agent/planning-step.mjs -TotalCount 60`), true)
  assert.equal(isBashCodeFragmentCommand(`head -n 80 src/app.ts`), true)
  assert.equal(isBashCodeFragmentCommand(`cat thincoder-core/prompts/common.md`), true)
  assert.equal(isBashCodeFragmentCommand(`python3 -c "print(open('foo.py').read()[:2000])"`), true)

  // True negatives: legitimate shell usage
  assert.equal(isBashCodeFragmentCommand(`node --test docs/batches/foo.test.mjs`), false)
  assert.equal(isBashCodeFragmentCommand(`npm test`), false)
  assert.equal(isBashCodeFragmentCommand(`git diff thincoder-core/agent/planning-step.mjs`), false)
  assert.equal(isBashCodeFragmentCommand(`tail -n 100 /tmp/train.log`), false)
  assert.equal(isBashCodeFragmentCommand(`node -e "const fs=require('fs'); fs.writeFileSync('out.json', '{}')"`), false)
  assert.equal(isBashCodeFragmentCommand(`node -e "console.log(process.versions.node)"`), false)
})

test("bash code-fragment reads are excluded from external probeStreak and tracked in bashCodeReadCount", () => {
  const state = createPlanningState()
  const sliceResult = {
    toolCall: {
      name: "bash",
      arguments: JSON.stringify({ command: `node -e "const fs=require('fs'); console.log(fs.readFileSync('a.mjs','utf8').slice(0,500))"` }),
    },
    result: "const x = 1",
    isError: false,
  }
  assert.equal(isBashCodeFragmentCall(sliceResult), true)
  assert.equal(isDiagnosticProbeCall(sliceResult), false)

  // 3 consecutive turns of bash code-fragment slicing should NOT inflate probeStreak
  recordPlanningTurnOutcome(state, { results: [sliceResult] })
  recordPlanningTurnOutcome(state, { results: [sliceResult] })
  recordPlanningTurnOutcome(state, { results: [sliceResult] })
  assert.equal(state.probeStreak, 0)
  assert.equal(state.bashCodeReadCount, 3)

  // Switching to proper `read` clears bashCodeReadCount
  recordPlanningTurnOutcome(state, {
    results: [{
      toolCall: { name: "read", arguments: JSON.stringify({ path: "a.mjs" }) },
      result: "full file content",
      isError: false,
    }],
  })
  assert.equal(state.bashCodeReadCount, 0)
})

test("bashTool.execute appends immediate non-blocking hint when slicing source code via node -e readFileSync", async () => {
  const out = await bashTool.execute(
    { command: `node -e "const fs=require('fs'); console.log(fs.readFileSync('package.json','utf8').slice(0,20))"` },
    { cwd: ROOT, depth: 0, agent: { config: {} } },
  )
  assert.match(out, /\[hint: avoid reading\/slicing source code fragments via bash/)
  assert.match(out, /\{/)
})

test("buildPlanningPromptMessage injects codeReadHint when bashCodeReadCount > 0 and runPlanningStep resets it", async () => {
  const msg = buildPlanningPromptMessage({
    trigger: "interval",
    searched: false,
    preferredSearch: null,
    bashCodeReadCount: 2,
    checklist: "CHECKLIST",
  })
  assert.match(msg, /读码方式纠偏/)
  assert.match(msg, /完整代码文件/)

  const state = createPlanningState()
  state.bashCodeReadCount = 2
  const cfg = resolvePlanningConfig({ agent: { planningNextMoves: { enabled: true } } }, { depth: 0 })
  let seenPrompt = ""
  const fakeAgent = {
    provider: { id: "fake" },
    config: { traces: { enabled: false } },
    history: [{ messages: [{ role: "user", content: "修复规划步问题" }] }],
    tools: [],
    tasks: [],
    _pendingTimers: [],
    _pushInject: () => {},
  }
  await runPlanningStep(fakeAgent, {
    trigger: "interval",
    cfg,
    state,
    systemPrompt: "SYS",
    toolSchemas: [],
    toolByName: new Map(),
    callbacks: {},
    turn: 2,
    chatFn: async (_provider, req) => {
      seenPrompt = req.messages.at(-1)?.content ?? ""
      return { content: "1. 改用 read 读完整文件后再修改。" }
    },
  })
  assert.match(seenPrompt, /读码方式纠偏/)
  assert.equal(state.bashCodeReadCount, 0)
})

test("prompts require full-file read and internal planning note boundary without old fragment-only phrasing", () => {
  const planningMd = fs.readFileSync(path.join(ROOT, "thincoder-core/prompts/planning-next-moves.md"), "utf8")
  assert.match(planningMd, /内部规划笔记/)
  assert.match(planningMd, /严禁写成给用户的道歉/)
  assert.match(planningMd, /原有需求 \+ 原有设计 \+ 目标源码与同类既有实现完整上下游/)

  const commonMd = fs.readFileSync(path.join(ROOT, "thincoder-core/prompts/common.md"), "utf8")
  assert.match(commonMd, /## 读代码要读完整文件，不靠碎片拼凑/)
  assert.match(commonMd, /读碎片不是正确的读代码方式/)
  assert.match(commonMd, /一次读入完整代码文件/)
  assert.match(commonMd, /readFileSync/)

  const toolReadMd = fs.readFileSync(path.join(ROOT, "thincoder-core/prompts/knowledge/tool-read.md"), "utf8")
  assert.match(toolReadMd, /默认不传 `offset` \/ `limit`，一次读入完整代码文件/)
  assert.doesNotMatch(toolReadMd, /再用 `offset` \/ `limit` 读那一段/)

  const toolBashMd = fs.readFileSync(path.join(ROOT, "thincoder-core/prompts/knowledge/tool-bash.md"), "utf8")
  assert.match(toolBashMd, /readFileSync/)
  assert.match(toolBashMd, /一次读入完整代码文件/)

  // No "small/single-step change" or "baseline enough" exemption loophole in planning start, interval, or checklist
  assert.match(planningMd, /无任何豁免/)
  assert.doesNotMatch(planningMd, /基线够用|单步或明确小改动/)
  const startMsg = buildPlanningPromptMessage({ trigger: "start", searched: false, preferredSearch: null, checklist: planningMd })
  assert.match(startMsg, /无任何豁免/)
  assert.doesNotMatch(startMsg, /单步或明确小改动|基线够用/)
  const intervalMsg = buildPlanningPromptMessage({ trigger: "interval", turn: 2, shortCadence: true, searched: false, preferredSearch: null, checklist: planningMd })
  assert.doesNotMatch(intervalMsg, /基线\/侦察够用|基线够用/)

  for (const rel of [
    "thincoder-core/prompts/persona-normal.md",
    "thincoder-core/prompts/discipline-normal.md",
    "thincoder-core/prompts/knowledge/tool-repo-graph.md",
    "thincoder-core/prompts/knowledge/normal-delivery-collaboration.md",
  ]) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8")
    assert.doesNotMatch(content, /只留给.*目标片段|只在即将精确编辑时 `read` 目标片段|才自己 `read` 目标片段/, `${rel} should not discourage full-file read`)
  }
})

test("planning-step tracks keyhole read slices, pre-write understanding gate, and blind-edit red alert", () => {
  const state = createPlanningState()

  // Keyhole read (limit <= 120) on an unread code file increments keyholeReadCount and does NOT mark hasReadCode
  recordPlanningTurnOutcome(state, {
    results: [{
      toolCall: { name: "read", arguments: JSON.stringify({ path: "thincoder-core/agent/planning-step.mjs", offset: 1, limit: 60 }) },
      result: "snippet",
      isError: false,
    }],
  })
  assert.equal(state.keyholeReadCount, 1)
  assert.equal(state.hasReadCode, false)

  // Before any write, readinessHint reminds to read existing requirements/design & full code
  const preWriteMsg = buildPlanningPromptMessage({
    trigger: "interval",
    turn: 2,
    searched: false,
    preferredSearch: null,
    keyholeReadCount: state.keyholeReadCount,
    hasReadDocs: state.hasReadDocs,
    hasReadCode: state.hasReadCode,
    hasMutatedFiles: state.hasMutatedFiles,
    mutatedCodeFiles: state.mutatedCodeFiles,
    checklist: "CHECKLIST",
    shortCadence: true,
  })
  assert.match(preWriteMsg, /read.*小窗口切片 1 轮/)
  assert.match(preWriteMsg, /动笔前理解闸门（当前尚未读原有文档或完整源码）/)

  // Blind edit without full code read triggers red-alert warning
  recordPlanningTurnOutcome(state, {
    results: [{
      toolCall: { name: "edit", arguments: JSON.stringify({ path: "thincoder-core/agent/planning-step.mjs", old_string: "a", new_string: "b" }) },
      result: "ok",
      isError: false,
    }],
  })
  assert.equal(state.hasMutatedFiles, true)
  assert.equal(state.mutatedCodeFiles, true)
  const blindEditMsg = buildPlanningPromptMessage({
    trigger: "interval",
    turn: 4,
    searched: false,
    preferredSearch: null,
    hasReadDocs: state.hasReadDocs,
    hasReadCode: state.hasReadCode,
    hasMutatedFiles: state.hasMutatedFiles,
    mutatedCodeFiles: state.mutatedCodeFiles,
    checklist: "CHECKLIST",
  })
  assert.match(blindEditMsg, /未完整读码即动笔预警/)

  // Editing code after reading code but without reading docs triggers missing-docs reminder
  const noDocEditMsg = buildPlanningPromptMessage({
    trigger: "interval",
    turn: 4,
    searched: false,
    preferredSearch: null,
    hasReadDocs: false,
    hasReadCode: true,
    hasMutatedFiles: true,
    mutatedCodeFiles: true,
    checklist: "CHECKLIST",
  })
  assert.match(noDocEditMsg, /未核原有文档即改源码提醒/)

  // Reading both design doc and full code file satisfies the gate and clears keyholeReadCount
  const state2 = createPlanningState()
  recordPlanningTurnOutcome(state2, {
    results: [
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "docs/core/design/AGENT-LOOP.md" }) }, result: "doc", isError: false },
      { toolCall: { name: "read", arguments: JSON.stringify({ path: "thincoder-core/agent/planning-step.mjs" }) }, result: "full code", isError: false },
    ],
  })
  assert.equal(state2.hasReadDocs, true)
  assert.equal(state2.hasReadCode, true)
  assert.equal(state2.keyholeReadCount, 0)
  const readyMsg = buildPlanningPromptMessage({
    trigger: "interval",
    turn: 2,
    searched: false,
    preferredSearch: null,
    hasReadDocs: state2.hasReadDocs,
    hasReadCode: state2.hasReadCode,
    hasMutatedFiles: state2.hasMutatedFiles,
    mutatedCodeFiles: state2.mutatedCodeFiles,
    checklist: "CHECKLIST",
  })
  assert.doesNotMatch(readyMsg, /动笔前理解闸门/)
  assert.doesNotMatch(readyMsg, /未完整读码即动笔预警/)

  // Pure remote SSH ops does not falsely trigger code readiness gate
  const sshMsg = buildPlanningPromptMessage({
    trigger: "interval",
    turn: 2,
    searched: false,
    preferredSearch: null,
    usedSsh: true,
    hasReadDocs: false,
    hasReadCode: false,
    hasMutatedFiles: false,
    mutatedCodeFiles: false,
    checklist: "CHECKLIST",
  })
  assert.doesNotMatch(sshMsg, /动笔前理解闸门/)
})
