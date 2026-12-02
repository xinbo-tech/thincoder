import test from "node:test"
import assert from "node:assert/strict"
import { resolve } from "node:path"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { taskTool } from "../../thincoder-core/agent-tools/task.mjs"
import {
  buildPlanningTaskHint,
  advanceTaskUpdateTurns,
  createTaskSyncStreamFilter,
  extractAndApplyPlanningTaskSync,
  clearCompletedTasks,
} from "../../thincoder-core/agent/task-lifecycle.mjs"
import {
  createPlanningState,
  resolvePlanningConfig,
  runPlanningStep,
} from "../../thincoder-core/agent/planning-step.mjs"
import { injectPostTurn } from "../../thincoder-core/agent/post-turn.mjs"
import { handleCompletion } from "../../thincoder-core/agent/completion.mjs"

const ROOT = resolve(import.meta.dirname, "../..")

function makeAgent(overrides = {}) {
  return createAgent({
    provider: { model: "deepseek-chat", baseURL: "http://127.0.0.1:1", apiKey: "sk-test" },
    tools: [taskTool],
    config: { agent: { mode: "normal", planningNextMoves: { enabled: true } }, traces: { enabled: false } },
    cwd: ROOT,
    history: [{ messages: [{ role: "user", content: "继续推进多轮改造任务" }] }],
    ...overrides,
  })
}

test("post-turn 仅累计 _turnsSinceTaskUpdate，不注入任何陈旧 task 提醒", () => {
  const agent = makeAgent({
    tasks: [
      { title: "实现核心同步", status: "in_progress" },
      { title: "补齐回归测试", status: "pending" },
    ],
  })
  const nonTaskResults = [{ toolCall: { name: "read", arguments: "{}" }, result: "ok", ok: true }]

  for (let i = 0; i < 6; i++) {
    injectPostTurn(agent, nonTaskResults, [], {}, i, { depth: 0 })
  }

  assert.equal(agent._turnsSinceTaskUpdate, 6)
  const injectedTexts = agent._pendingInject.map((m) => String(m?.content ?? ""))
  assert.equal(injectedTexts.some((t) => /task list/i.test(t)), false, "不得注入任何 task 陈旧系统提醒")

  injectPostTurn(agent, [{ toolCall: { name: "task", arguments: "{}" }, result: "ok", ok: true }], [], {}, 6, { depth: 0 })
  assert.equal(agent._turnsSinceTaskUpdate, 0)
})

test("completion 遇到未闭 in_progress 且多轮未更新的 task 不再打回重跑", () => {
  const agent = makeAgent({
    tasks: [
      { title: "阶段一", status: "done" },
      { title: "阶段二（跨轮继续）", status: "in_progress" },
    ],
  })
  agent._turnsSinceTaskUpdate = 5
  let subTurnBreaks = 0
  const cr = handleCompletion(
    agent,
    { content: "阶段一已完成，阶段二等你确认后再继续。", toolCalls: [] },
    0,
    5,
    0,
    false,
    0,
    { onSubTurnBreak: () => { subTurnBreaks += 1 } },
  )

  assert.equal(cr.action, "done")
  assert.equal(subTurnBreaks, 0)
  assert.equal(agent._pendingInject.length, 0)
  assert.equal(agent.tasks.length, 2, "跨多轮未闭任务不得被强行清空")
})

test("buildPlanningTaskHint 按开局/盘中与权限区分语义，引导使用 <task_sync> 标签且严禁调用工具", () => {
  assert.equal(buildPlanningTaskHint([], 3, { trigger: "start", canSyncTask: true }), "")

  const openTasks = [
    { title: "修改核逻辑", status: "done" },
    { title: "同步文档与测试", status: "in_progress" },
  ]
  const startHint = buildPlanningTaskHint(openTasks, 2, { trigger: "start", canSyncTask: true })
  assert.match(startHint, /跨多轮继续推进同一任务/)
  assert.match(startHint, /切勿机械清空/)
  assert.match(startHint, /<task_sync>/)
  assert.match(startHint, /严禁调用任何工具/)

  const midHint = buildPlanningTaskHint(openTasks, 4, { trigger: "interval", canSyncTask: true })
  assert.match(midHint, /<task_sync>/)
  assert.match(midHint, /严禁调用任何工具/)

  const doneHint = buildPlanningTaskHint([{ title: "全部做完", status: "done" }], 0, { trigger: "interval", canSyncTask: true })
  assert.match(doneHint, /已全部 done/)
  assert.match(doneHint, /<task_sync>\{"clear":true\}<\/task_sync>/)

  const readOnlyHint = buildPlanningTaskHint(openTasks, 1, { trigger: "interval", canSyncTask: false })
  assert.doesNotMatch(readOnlyHint, /<task_sync>/)
})

test("createTaskSyncStreamFilter 在逐字符分片下彻底剥离 <task_sync> 机器标签", () => {
  const raw = "1. 主目标对齐：步骤1已完成。\n<task_sync>{\"complete\":[\"1\"],\"start\":\"2\"}</task_sync>\n2. 下一步跑单测。"
  let streamed = ""
  const filter = createTaskSyncStreamFilter((c) => { streamed += c })
  for (const ch of raw) filter.push(ch)
  filter.flush()
  assert.equal(streamed, "1. 主目标对齐：步骤1已完成。\n\n2. 下一步跑单测。")
  assert.doesNotMatch(streamed, /task_sync|complete/)
})

test("runPlanningStep 通过 <task_sync> 标签静默同步并剥离呈现/注入，同时忽略一切 toolCalls", async () => {
  const updates = []
  const streamedChunks = []
  const agent = makeAgent({
    tasks: [
      { title: "步骤1：修改规划步", status: "in_progress" },
      { title: "步骤2：补单测", status: "pending" },
    ],
  })
  agent._turnsSinceTaskUpdate = 4
  agent._onTaskUpdate = (items) => updates.push(items.map((x) => ({ title: x.title, status: x.status })))

  let bashCalled = false
  let taskCalledCount = 0
  const wrappedTask = {
    ...taskTool,
    execute: async (args, ctx) => {
      taskCalledCount += 1
      return taskTool.execute(args, ctx)
    },
  }
  const fakeBash = { name: "bash", execute: async () => { bashCalled = true; return "ran" } }
  const toolByName = new Map([["task", wrappedTask], ["bash", fakeBash]])
  const cfg = resolvePlanningConfig(agent, { depth: 0 })
  const state = createPlanningState()
  const historyBefore = agent.history[0].messages.length
  let capturedPrompt = ""

  const fullText = "1. 步骤1已核实完成，下一步开始步骤2单测。\n<task_sync>{\"complete\":[\"1\"],\"start\":\"2\"}</task_sync>"
  const res = await runPlanningStep(agent, {
    trigger: "interval",
    cfg,
    state,
    systemPrompt: "sys",
    toolSchemas: [{ type: "function", function: { name: "task", parameters: taskTool.parameters } }],
    toolByName,
    callbacks: { onReasoning: (chunk) => streamedChunks.push(chunk) },
    depth: 0,
    turn: 4,
    input: "把步骤1改完并推进步骤2",
    chatFn: async (_provider, { messages, onToken }) => {
      capturedPrompt = String(messages.at(-1)?.content ?? "")
      for (let i = 0; i < fullText.length; i += 5) onToken(fullText.slice(i, i + 5))
      return {
        content: fullText,
        // 即使模型强行发了 toolCalls（含 bash 甚至 task），代码层也一律不执行 toolCalls
        toolCalls: [
          { id: "c1", name: "bash", arguments: JSON.stringify({ command: "echo danger" }) },
          { id: "c2", name: "task", arguments: JSON.stringify({ clear: true }) },
        ],
      }
    },
  })

  assert.match(capturedPrompt, /步骤1：修改规划步/)
  assert.equal(bashCalled, false, "非 task 工具严禁在规划步执行")
  assert.equal(taskCalledCount, 1, "仅由 <task_sync> 触发一次，toolCalls 中的 task 一律忽略")
  assert.equal(agent.history[0].messages.length, historyBefore, "规划步同步不得写入主历史")
  assert.equal(agent._turnsSinceTaskUpdate, 0, "同步后未更新轮数清零")
  assert.equal(updates.length, 1, "必须实时触发 _onTaskUpdate 刷新 UI")
  assert.deepEqual(
    agent.tasks.map((t) => [t.title, t.status]),
    [["步骤2：补单测", "in_progress"], ["步骤1：修改规划步", "done"]],
  )
  const joinedStream = streamedChunks.join("")
  assert.doesNotMatch(joinedStream, /<task_sync>|complete/, "流式展示给用户的规划块不得泄漏原始标签")
  assert.equal(
    agent._pendingInject.some((m) => String(m?.content ?? "").startsWith("[System reminder: task/goal changed")),
    false,
    "规划步静默同步不应附带额外的 context compact 轻推",
  )
  assert.equal(agent._pendingInject.length, 1)
  assert.doesNotMatch(agent._pendingInject[0].content, /<task_sync>/, "B 段注入中剥离原始标签")
  assert.match(agent._pendingInject[0].content, /task 已在规划步静默同步/)
  assert.ok(res && res.includes("步骤1已核实完成"))
})

test("runPlanningStep 正文仅含 <task_sync>{\"clear\":true}</task_sync> 时也能静默清表并回传提示", async () => {
  const updates = []
  const planChunks = []
  const agent = makeAgent({
    tasks: [{ title: "上轮已做完的旧任务", status: "in_progress" }],
  })
  agent._onTaskUpdate = (items) => updates.push(items)

  const toolByName = new Map([["task", taskTool]])
  const cfg = resolvePlanningConfig(agent, { depth: 0 })
  const state = createPlanningState()

  const res = await runPlanningStep(agent, {
    trigger: "start",
    cfg,
    state,
    systemPrompt: "sys",
    toolSchemas: [{ type: "function", function: { name: "task", parameters: taskTool.parameters } }],
    toolByName,
    callbacks: { onReasoning: (chunk) => planChunks.push(chunk) },
    depth: 0,
    turn: 0,
    input: "换一个全新的问题：帮我查一下日志",
    chatFn: async (_provider, { onToken }) => {
      const content = `<task_sync>{"clear":true}</task_sync>`
      onToken(content)
      return { content, reasoning: "", toolCalls: [] }
    },
  })

  assert.deepEqual(agent.tasks, [])
  assert.deepEqual(updates, [[]])
  assert.equal(res, "Task list cleared.")
  assert.ok(planChunks.some((c) => c.includes("[task 已同步] Task list cleared.")))
  assert.doesNotMatch(planChunks.join(""), /<task_sync>/)
  assert.equal(agent._pendingInject.length, 1)
  assert.match(agent._pendingInject[0].content, /synced the task list \(Task list cleared\.\)/)
})

test("runPlanningStep 开局规划面对跨多轮任务时，不输出标签即原样保留清单", async () => {
  const agent = makeAgent({
    tasks: [
      { title: "跨轮任务A", status: "in_progress" },
      { title: "跨轮任务B", status: "pending" },
    ],
  })
  const toolByName = new Map([["task", taskTool]])
  const cfg = resolvePlanningConfig(agent, { depth: 0 })
  const state = createPlanningState()

  await runPlanningStep(agent, {
    trigger: "start",
    cfg,
    state,
    systemPrompt: "sys",
    toolSchemas: [{ type: "function", function: { name: "task", parameters: taskTool.parameters } }],
    toolByName,
    callbacks: { onReasoning: () => {} },
    depth: 0,
    turn: 0,
    input: "继续把任务A的剩余边界补完",
    chatFn: async () => ({
      content: "1. 继续沿当前任务A推进，无需改动任务清单。",
      toolCalls: [],
    }),
  })

  assert.equal(agent.tasks.length, 2)
  assert.equal(agent.tasks[0].status, "in_progress")
})

test("extractAndApplyPlanningTaskSync 在工程模式与子代理下仍剥离标签但拒绝执行", async () => {
  const engAgent = makeAgent({
    config: { agent: { mode: "engineering", engineering: true } },
    tasks: [{ title: "不应被改", status: "in_progress" }],
  })
  const r1 = await extractAndApplyPlanningTaskSync(engAgent, "规划\n<task_sync>{\"clear\":true}</task_sync>", {
    taskTool,
    depth: 0,
  })
  assert.equal(r1.synced, false)
  assert.equal(r1.cleanedText, "规划")
  assert.equal(engAgent.tasks.length, 1)

  const normalAgent = makeAgent({
    tasks: [{ title: "不应被子代理改", status: "in_progress" }],
  })
  const r2 = await extractAndApplyPlanningTaskSync(normalAgent, "规划\n<task_sync>{\"clear\":true}</task_sync>", {
    taskTool,
    depth: 1,
  })
  assert.equal(r2.synced, false)
  assert.equal(r2.cleanedText, "规划")
  assert.equal(normalAgent.tasks.length, 1)
})

test("clearCompletedTasks 仍只在全员 done 时自动清空并通知四端", () => {
  const updates = []
  const agent = makeAgent({
    tasks: [
      { title: "A", status: "done" },
      { title: "B", status: "pending" },
    ],
  })
  agent._onTaskUpdate = (items) => updates.push(items)

  assert.equal(clearCompletedTasks(agent), false)
  assert.equal(agent.tasks.length, 2)
  assert.equal(updates.length, 0)

  agent.tasks[1].status = "done"
  assert.equal(clearCompletedTasks(agent), true)
  assert.deepEqual(agent.tasks, [])
  assert.deepEqual(updates, [[]])
})

test("advanceTaskUpdateTurns 在无未闭项下安全归零", () => {
  const agent = makeAgent({ tasks: [{ title: "done", status: "done" }] })
  agent._turnsSinceTaskUpdate = 3
  assert.equal(advanceTaskUpdateTurns(agent, { depth: 0, results: [{ toolCall: { name: "read" } }] }), 0)
  assert.equal(agent._turnsSinceTaskUpdate, 0)
})

test("task list/get 返回当前精简清单，查询不改状态也不刷新 UI", async () => {
  const agent = makeAgent({
    tasks: [
      { title: "实现查询", status: "in_progress", targets: ["old.mjs"], evidence: "old" },
      { title: "验证", status: "pending", verify: "old", result: "old" },
    ],
  })
  const updates = []
  agent._onTaskUpdate = (items) => updates.push(items)
  agent._turnsSinceTaskUpdate = 7
  const before = structuredClone(agent.tasks)
  const injections = agent._pendingInject.length

  const listed = JSON.parse(await taskTool.execute({ action: "list" }, { agent }))
  assert.deepEqual(listed, {
    items: [
      { index: 1, title: "实现查询", status: "in_progress" },
      { index: 2, title: "验证", status: "pending" },
    ],
  })
  assert.deepEqual(
    JSON.parse(await taskTool.execute({ action: "get", ref: "#2" }, { agent })),
    { index: 2, title: "验证", status: "pending" },
  )
  assert.deepEqual(agent.tasks, before)
  assert.equal(agent._turnsSinceTaskUpdate, 7)
  assert.equal(agent._pendingInject.length, injections)
  assert.equal(updates.length, 0)
  assert.deepEqual(
    Object.keys(taskTool.parameters.properties.items.items.properties).sort(),
    ["status", "title"],
  )
})
