/**
 * CLI 50 — three work modes and tiny knowledge queries. Real command handlers, core run loop,
 * session slots and a local scripted Anthropic endpoint; no external model or network is used.
 * Run from the repository root: node --test test/integration/tiny-mode.test.mjs
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { applySession, loadSlotFile } from "../../thincoder-core/session.mjs"
import { newSlotData, saveSlotData } from "../../thincoder-core/session-slot-write.mjs"
import { _setSessionsDirForTest, _resetSessionsDirForTest } from "../../thincoder-core/session-slots.mjs"
import { assembleBuiltinTools } from "../../thincoder-core/tools/index.mjs"
// 工具描述面（设计 §2「同一包含锚机制覆盖工具描述」）：两面同一个展开器，验收 #5。
import { expandToolDescription } from "../../thincoder-core/tools/shared.mjs"
import { expandKnowledgeTopics, loadKnowledgeTopic, loadSlot } from "../../thincoder-core/prompt-files.mjs"
import { assemblePrompt, SCENARIO_SLOT_FILES } from "../../thincoder-core/prompt-overlays.mjs"
import { knowledgeTool } from "../../thincoder-core/tools/knowledge.mjs"
import { _upsertCodeFile, createMemory, docSync, put } from "../../thincoder-core/memory.mjs"
// 期望值取核的单源算式（`CONTEXT-COMPACTION.md` §2.2 两个预算出口）——本档不手算第二套。
import { policyBudget } from "../../thincoder-core/config.mjs"
import { normalizeOrigin } from "../../thincoder-core/memory/origin.mjs"
import { handleNormalCommand, handleTinyCommand } from "../../thincoder-cli/src/tui/cmd-eng.mjs"
import { buildSpawnChild } from "../../thincoder-core/agent-tools/subagent-spawn.mjs"
import { fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"

const MODEL = "claude-fake-1"
const QUERY = "quixotictinymarker"

function makeProject(tag) {
  const root = mkdtempSync(join(tmpdir(), `tiny-int-${tag}-`))
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1, phase: "initial-dev", docRoot: { design: "docs/design", batches: "docs/batches" } }))
  writeFileSync(join(root, "AGENTS.md"), "PROJECT-RULE-MARKER: keep this rule in every mode.\n")
  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "src"), { recursive: true })
  writeFileSync(join(root, "docs/design/topic.md"), `# Searchable topic\n\n${QUERY} documentation body.\n`)
  writeFileSync(join(root, "src/a.mjs"), "import { b } from './b.mjs'\nexport const a = b\n")
  writeFileSync(join(root, "src/b.mjs"), "export const b = 1\n")
  return root
}

function providerOf(port) {
  return { name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key", model: MODEL }
}

async function agentOf(root, port, { mode = "normal", memory = null } = {}) {
  const provider = providerOf(port)
  const tools = await assembleBuiltinTools({ memory, cwd: root, model: MODEL })
  const agent = createAgent({
    provider, tools, memory, cwd: root,
    config: { agent: { mode, engineering: mode === "engineering", planningNextMoves: false }, modelContext: { [MODEL]: 2000 }, providersList: [provider], defaultModel: `fake-anthropic:${MODEL}` },
  })
  agent.providers = [provider]
  agent.activeProvider = provider.name
  agent.activeModel = MODEL
  return agent
}

function requestText(body) {
  return JSON.stringify(body?.messages ?? [])
}

function toolNames(body) {
  return (body?.tools ?? []).map((t) => t.name ?? t?.function?.name)
}

function count(haystack, needle) {
  return haystack.split(needle).length - 1
}

test("CLI 50-1 mode command changes the next real request, narrows three injections and survives slot restore", { timeout: 180_000 }, async (t) => {
  const root = makeProject("50-1")
  const endpoint = await fakeAnthropic()
  const store = mkdtempSync(join(tmpdir(), "tiny-int-store-"))
  _setSessionsDirForTest(store)
  const memory = createMemory({ dbPath: join(store, "memory.db") })
  memory.codeOrigin = root
  await put(memory, { type: "knowledge", title: QUERY, content: `${QUERY} previous-session memory.` })
  _upsertCodeFile(memory, normalizeOrigin(root), "src/a.mjs", ["import { b } from './b.mjs'", "export const a = b"], "javascript", Date.now())
  _upsertCodeFile(memory, normalizeOrigin(root), "src/b.mjs", ["export const b = 1"], "javascript", Date.now())
  await docSync(memory, root)
  t.after(async () => {
    memory.db.close()
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const agent = await agentOf(root, endpoint.port, { memory })
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))
  await runAgent(agent, QUERY, {}, {})
  const normal = endpoint.requests.at(-1).body
  const normalText = requestText(normal)
  assert.ok(normal.system.includes("## 证据纪律"), "normal uses the full master")
  assert.ok(normal.system.includes("PROJECT-RULE-MARKER"), "project rules stay present")
  assert.ok(toolNames(normal).includes("knowledge"), "normal also provides the shared knowledge tool")
  assert.ok(!normal.system.includes("PURE_QUERY_ONLY_MARKER"), "normal never inlines pure-query topics")
  assert.ok(normal.system.includes("## 知识锚"), "the full master carries the same knowledge query pointer")
  assert.ok(normal.system.includes("独占一行时是知识锚"), "完整档该节写明如何认锚")
  assert.ok(normalText.includes("Relevant documentation"), "normal really injects relevant docs")
  assert.ok(normalText.includes("Relevant memories"), "normal really injects relevant memories")
  assert.ok(normalText.includes("project dependency outline"), "normal really injects the project outline (会话头块里的那一段)")

  const ctx = { agent, pushLine() {}, pushLabel() {} }
  await handleTinyCommand(ctx)
  assert.equal(loadSlotFile(root, 1).mode, "tiny")
  await runAgent(agent, `${QUERY} next`, {}, {})
  const tiny = endpoint.requests.at(-1).body
  const tinyText = requestText(tiny)
  assert.ok(tiny.system.includes("PROJECT-RULE-MARKER"), "tiny keeps project rules")
  assert.ok(!tiny.system.includes("## 证据纪律"), "tiny removes detailed topics")
  assert.ok(toolNames(tiny).includes("knowledge"), "tiny provides the same knowledge tool")
  assert.ok(!tiny.system.includes("PURE_QUERY_ONLY_MARKER"), "tiny never inlines pure-query topics")
  assert.ok(tiny.system.includes("## 知识锚"), "tiny keeps the knowledge query pointer (requirements §9.2)")
  assert.ok(tiny.system.includes("需要正文时用 `knowledge get"), "the pointer tells the model how to query")
  // 行内标记字面是正文：极简档照样装着锚的形态说明本身，装配不因为句子里的 `{{knowledge:<id>}}` 报错。
  assert.ok(tiny.system.includes("独占一行时是知识锚"), "极简档该节写明如何认锚")
  // 判据不拿主题标题与整段正文当 needle（散文锚）；改判结构数据——母版里那些独占一行的知识锚，
  // 就是极简档的主题清单。取 `tiny.system` 里锚行的 id 集合，与母版（本场景槽文件原文）的锚 id
  // 集合比：某个主题若被误内联，它的锚行被正文替换，集合立刻少一个 id；整档退回完整装配时集合
  // 为空，故空集判红、不读成绿。抽样 `knowledge get` 证明正文存在且可取，“极简档里缺席”才是
  // 行为断言而不是空转。锚形读数按 `prompt-files.mjs` 的 `KNOWLEDGE_ANCHOR_LINE_RE` 同一形态（含可省的键段；
  // 那个正则未导出），不新增第二套语法。
  const anchorIds = (text) => new Set(
    String(text ?? "").split("\n")
      .map((line) => line.trim())
      .map((line) => line.match(/^\{\{knowledge:([a-z0-9-]+)(?:[ \t][^{}\n]*)?\}\}$/)?.[1])
      .filter(Boolean),
  )
  const masterAnchorIds = new Set()
  for (const file of SCENARIO_SLOT_FILES.normal) for (const id of anchorIds(loadSlot(file))) masterAnchorIds.add(id)
  assert.ok(masterAnchorIds.size > 0, "母版确有独占一行的知识锚——空集不得读成绿")
  assert.deepEqual(
    [...anchorIds(tiny.system)].sort(), [...masterAnchorIds].sort(),
    "极简档保留的锚行 id 集合与母版相等（某个主题被内联，它的锚行就少一个 id）",
  )
  const sampled = [...masterAnchorIds].sort()
  for (const id of sampled.length > 2 ? [sampled[0], sampled[sampled.length - 1]] : sampled) {
    const body = await knowledgeTool.execute({ action: "get", topic: id })
    assert.ok(typeof body === "string" && body.trim().length > 0, `knowledge get ${id} 取回非空正文（正文存在，极简档里缺席才是行为）`)
  }
  assert.ok(tinyText.includes("mode: tiny"), "the next request sees the new mode")
  // 注入面从机读线搬到 `_pendingInject`（B 段一次性投递）之后，两档的比法换到新面：normal 档真的注∗过∗
  // （先断这一半——没有它，下面那条零量断言在注入整体坏掉时也成立），tiny 档不再产生新的注入。
  // 量的是**以注入头开头的文本块数**（请求面把相邻 user 消息并成一条多段文本消息，段才是注入单位）；
  // 不用全文包含：助手回复会回显上一句注入正文，正文当探针两边都命中。
  const textPieces = (messages) => (messages ?? [])
    .flatMap((m) => (typeof m?.content === "string" ? [m.content]
      : Array.isArray(m?.content) ? m.content.map((p) => p?.text ?? "") : []))
  const injectBlocks = (messages, prefix) => textPieces(messages).filter((t) => t.startsWith(prefix)).length
  // 依赖大纲换载体（本批）：它现在住会话头块里，是块内的一段、不再自成一个以注入头开头的文本块——
  // 数的是「哪几段文本里带这一节」，normal 仍 1、tiny 仍 0（tiny 的会话头块没有大纲那两段）。
  const outlineSections = (messages) => textPieces(messages).filter((t) => t.includes("· project dependency outline:")).length
  assert.equal(injectBlocks(normal.messages, "[Relevant documentation"), 1, "normal 档真的注入了相关文档（这一半缺了，下面那条零量断言就是空转）")
  assert.equal(injectBlocks(normal.messages, "[Relevant memories"), 1, "normal 档真的注入了相关记忆")
  assert.equal(outlineSections(normal.messages), 1, "normal 档的依赖大纲只出现在会话头块那一处（不另成消息）")
  assert.equal(injectBlocks(tiny.messages, "[Relevant documentation"), 0, "切到 tiny 不再产生新的文档注入（前一轮那一条已随回合结束清空）")
  assert.equal(injectBlocks(tiny.messages, "[Relevant memories"), 0, "切到 tiny 不再产生新的记忆注入")
  assert.equal(outlineSections(tiny.messages), 0, "切到 tiny 的会话头块没有大纲那两段")

  const restored = await agentOf(root, endpoint.port, { mode: "normal", memory })
  applySession(restored, loadSlotFile(root, 1))
  assert.equal(restored.config.agent.mode, "tiny")
  await runAgent(restored, QUERY, {}, {})
  const restoredBody = endpoint.requests.at(-1).body
  const restoredText = requestText(restoredBody)
  assert.ok(toolNames(restoredBody).includes("knowledge"))
  assert.ok(!restoredText.includes("Relevant documentation"))
  assert.ok(!restoredText.includes("Relevant memories"))
  assert.ok(!restoredText.includes("project dependency outline"))
  assert.ok(restoredBody.system.includes("PROJECT-RULE-MARKER"))
})

test("CLI 50-2 main and child agents query knowledge through list/search/get with real tool results", { timeout: 180_000 }, async (t) => {
  const root = makeProject("50-2")
  const endpoint = await fakeAnthropic({ calls: [
    { id: "k_list", name: "knowledge", input: { action: "list" } },
    { id: "k_search", name: "knowledge", input: { action: "search", query: "business failure" } },
    { id: "k_get", name: "knowledge", input: { action: "get", topic: "business-gates" } },
  ] })
  t.after(async () => {
    await endpoint.close()
    removeTempDirBestEffort(root)
  })
  const agent = await agentOf(root, endpoint.port, { mode: "tiny" })
  const reply = await runAgent(agent, "Read the business-gates topic", {}, {})
  assert.match(reply, /doc-lookup/)
  assert.match(reply, /business-gates/)
  assert.match(reply, /业务失败必须失败/)
  const first = endpoint.requests[0].body
  const last = endpoint.requests.at(-1).body
  assert.ok(toolNames(first).includes("knowledge"))
  assert.ok(requestText(last).includes("No such") === false, "the real calls returned content rather than a fixture refusal")

  const childEndpoint = await fakeAnthropic({ calls: [
    { id: "child_get", name: "knowledge", input: { action: "get", topic: "doc-lookup" } },
  ] })
  t.after(() => childEndpoint.close())
  const parent = await agentOf(root, childEndpoint.port, { mode: "tiny" })
  parent._subAgentCounter = 0
  const built = buildSpawnChild(parent, { depth: 0, agent: parent, callbacks: {}, onPermissionRequest: async () => true }, {
    role: "explore", goal: "Read the doc lookup topic.", knownFacts: "The topic id is doc-lookup.",
    scope: "Read-only knowledge query; do not edit files.", acceptance: "Return the complete topic reading.",
    reportFormat: "Quote the topic heading.", async: false,
  }, "explore", false, [], [], null)
  const childReply = await runAgent(built.child, built.input, built.childOpts, { ...built.childRunOpts, depth: 1 })
  assert.match(childReply, /问或答之前先查文档/)
  const childBody = childEndpoint.requests[0].body
  assert.ok(childBody.system.includes("## 角色：只读侦察兵"))
  assert.ok(!childBody.system.includes("## 证据纪律"))
  assert.ok(toolNames(childBody).includes("knowledge"), "tiny children receive knowledge too")
})

test("CLI 50-3 startup loads the real TUI module graph without stale session-write imports", async () => {
  // command-interactive 只在 tuiCommand 被调用时才动态 import tui.mjs，测试必须直指真实 TUI 图。
  const entry = join(process.cwd(), "thincoder-cli", "src", "tui.mjs")
  const loaded = await import(pathToFileURL(entry).href)
  assert.equal(typeof loaded.startTUI, "function")
})

/** `context` 工具 stats 回执读回面：stats 文本作为 tool_result 随下一发请求回到端点。 */
function statsTextOf(request) {
  const texts = []
  for (const m of request?.body?.messages ?? []) {
    for (const block of Array.isArray(m?.content) ? m.content : []) {
      if (block?.type === "tool_result") texts.push(String(block.content))
    }
  }
  return texts.filter((t) => t.startsWith("Context ≈")).at(-1) ?? null
}

/** 一发 stats 的窗口读数：首行分母 ∥ 请求预算窗口 ∥ 状态行分母——按 `CONTEXT-COMPACTION.md` §2.5
 *  「显示与判定同基准」，前两处与状态行的**分母**都取 `limit`（用户实际可填的量），窗口只作具名读数。 */
function windowReadings(stats) {
  const missing = stats == null
  return {
    missing,
    occupancy: Number((stats?.match(/of (\d+) fillable limit/) ?? [])[1]),
    budget: Number((stats?.match(/Request budget: window (\d+)/) ?? [])[1]),
    statusLine: Number((stats?.match(/(?:measured|estimated) prompt tokens \/ (\d+) fillable limit/) ?? [])[1]),
    compactionLine: Number((stats?.match(/compaction line (\d+)/) ?? [])[1]),
  }
}

test("CLI 50-6 三档各有上限：切进 tiny 封 512K、回 normal 封 1024K，窗口/分母/压缩线随之变", { timeout: 180_000 }, async (t) => {
  const root = makeProject("50-6")
  // 三发 stats：起会话（normal）· `/tiny` 后 · `/normal` 后——每发工具回合占两次对话请求，故按请求序号派单。
  // 每次调用用**不同**的调用 id：真实上游一次调用一个 id，同 id 重复会让配对面无法区分哪一条结果属于哪次调用
  // （保留窗把上一轮的工具结果留在机读线上之后，同 id 就会把本轮结果挤成占位符）。
  const statsCallAt = (n) => [{ id: `ctx_stats_${n}`, name: "context", input: { action: "stats" } }]
  const endpoint = await fakeAnthropic({ callsAt: { 1: statsCallAt(1), 3: statsCallAt(3), 5: statsCallAt(5) } })
  const store = mkdtempSync(join(tmpdir(), "tiny-int-store-"))
  _setSessionsDirForTest(store)
  t.after(async () => {
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const modelWindow = 2000 * 1000 // modelContext 2000K = 2_048_000（大于三档缺省上限 ⇒ 档位上限是有效窗口；2026-11-30 上限翻倍后夹具同步放大）
  const normalCap = 1024 * 1024 // normal 与 engineering 的缺省上限（agent.contextCaps）
  const tinyCap = 512 * 1024 // tiny 的缺省上限
  const agent = await agentOf(root, endpoint.port, { mode: "normal" })
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))
  const ctx = { agent, pushLine() {}, pushLabel() {} }
  // 期望值从核的单源算式取（不在此手算第二套）：分母 = `limit`，窗口 = 有效窗口 = min(模型窗口, 档位上限)（设计 §2.1 / §2.2）。
  const budget = policyBudget(agent.provider, undefined, undefined, agent.config)

  await runAgent(agent, "read the context window", {}, {})
  const before = windowReadings(statsTextOf(endpoint.requests.at(-1)))
  assert.equal(before.missing, false, "起会话那一发要真的拿到 stats 回执")
  assert.equal(budget.window, normalCap, `夹具前提：normal 档有效窗口 = min(模型窗口 ${modelWindow}, 上限 ${normalCap})`)
  assert.deepEqual([before.occupancy, before.budget, before.statusLine], [budget.limit, normalCap, budget.limit], "normal 档第一/三处读 limit，第二处报窗口")

  await handleTinyCommand(ctx)
  assert.equal(loadSlotFile(root, 1).mode, "tiny")
  await runAgent(agent, "read the context window again", {}, {})
  const tinyRequest = endpoint.requests.at(-1)
  const tiny = windowReadings(statsTextOf(tinyRequest))
  assert.equal(tiny.missing, false)
  // tiny 自 2026-11-28 起按档位封顶（设计 §2.1，2026-11-30 上限翻倍到 512K）：窗口、分母、压缩线三处都换成封顶后的数。
  assert.equal(tiny.budget, tinyCap, `tiny 档窗口封顶 512K（实得 ${tiny.budget}）`)
  // 压缩线 = floor(0.9 × 窗口) − 输出预留（设计 §2.2）；期望值也从核的单源出口取，不在此手算第二套。
  const tinyBudget = policyBudget(agent.provider, undefined, undefined, agent.config)
  assert.equal(tiny.compactionLine, tinyBudget.threshold, `tiny 压缩线读核单源出口（${tinyBudget.threshold}）`)
  assert.ok(tiny.occupancy > 0 && tiny.occupancy <= tiny.budget, "分母 = tiny 档的可填 limit，落在封顶后的窗口之内")
  assert.equal(tiny.statusLine, tiny.occupancy, "两处分母同值")
  assert.notEqual(tiny.budget, before.budget, "切进 tiny 后窗口读数变了（不再与 normal 同值）")
  assert.ok(tiny.compactionLine < before.compactionLine, "压缩线随档下降")

  await handleNormalCommand(ctx)
  assert.equal(loadSlotFile(root, 1).mode, "normal")
  await runAgent(agent, "read the context window once more", {}, {})
  const afterRequest = endpoint.requests.at(-1)
  const back = windowReadings(statsTextOf(afterRequest))
  assert.equal(back.missing, false)
  assert.deepEqual([back.occupancy, back.budget, back.statusLine], [budget.limit, normalCap, budget.limit], "切出 tiny 后三处读数回到 normal 档")
  assert.equal(back.compactionLine, before.compactionLine, "切出后压缩线回到同一条")

  // 切档改窗口与分母，工具面与项目规则块不动：同一份 provider 行、同一个工具集。
  assert.deepEqual(toolNames(tinyRequest.body), toolNames(afterRequest.body), "两档工具面一致")
  assert.ok(toolNames(tinyRequest.body).includes("context"))
  assert.ok(tinyRequest.body.system.includes("PROJECT-RULE-MARKER"), "tiny 档项目规则仍在")
  assert.ok(afterRequest.body.system.includes("PROJECT-RULE-MARKER"), "normal 档项目规则仍在")
})
test("CLI 50-8 母版行内真实标识按正文原样进入两档，独占一行的同一标识才展开", () => {
  // 产品文本里没有「同一真实标识两形同存」的母版：`thincoder-core/prompts` 与 `tool-docs` 的锚都独占一行，
  // 唯一的行内出现是占位符形 `{{knowledge:<id>}}`。这一面只能由夹具造，断的是展开器对两种形态的两个动作。
  const marker = "{{knowledge:doc-lookup}}"
  const body = loadKnowledgeTopic("doc-lookup", { promptOnly: true })
  const master = [
    `Read the topic ${marker} before you answer.`,
    "",
    marker,
    "",
    "Tail line stays.",
  ].join("\n")

  const full = expandKnowledgeTopics(master)
  const tiny = expandKnowledgeTopics(master, { tiny: true })

  assert.ok(full.includes(`Read the topic ${marker} before you answer.`), "完整档：句子里的真实标识按正文原样留着")
  assert.ok(tiny.includes(`Read the topic ${marker} before you answer.`), "极简档：句子里的真实标识也按正文原样留着")
  assert.ok(full.includes(body), "完整档：独占一行的同一标识展开成主题正文")
  assert.equal(full.includes(`\n${marker}\n`), false, "完整档：独占一行的锚字面不留")
  assert.ok(tiny.includes(`\n${marker}\n`), "极简档：独占一行的锚行原样留着")
  assert.equal(tiny.includes(body), false, "极简档：主题正文不在场")
  assert.doesNotThrow(() => expandKnowledgeTopics(master, { tiny: true }), "极简档装配不因保留的锚行抛错")
})
test("CLI 50-10 锚内 `expand=lazy` 装配期不内联，坏键只在完整档点名那一行", () => {
  // 需求 §5 末条（可省键位 `expand=inline|lazy`：不写与 `inline` 等价，lazy 装配期不内联、锚行原样进模型可见文本）与设计档 §2「完整档与知识单源」的锚形句（键名闭集只含 `expand`，取值闭集是 `inline` 与 `lazy`）。
  // 两面（提示词母版与工具描述）跑同一个展开器，所以工具面在这里同样断一遍：验收 #5。
  const body = loadKnowledgeTopic("doc-lookup", { promptOnly: true })
  const lazyLine = "{{knowledge:doc-lookup expand=lazy}}"
  const lazyMaster = ["Top line.", "", lazyLine, "", "Tail line stays."].join("\n")

  assert.doesNotThrow(() => expandKnowledgeTopics(lazyMaster), "完整档残余扫描不把写 expand=lazy 的锚行判成坏锚（设计 §2「完整档与知识单源」：写 `expand=lazy` 的锚不是坏锚）")
  const full = expandKnowledgeTopics(lazyMaster)
  assert.ok(full.includes(lazyLine), "完整档：lazy 锚行逐字在场")
  assert.equal(full.includes(body), false, "完整档：lazy 那一处不内联主题正文")

  const inlineMaster = ["Top line.", "", "{{knowledge:doc-lookup}}", "", "{{knowledge:evidence-discipline expand=inline}}", "", "Tail line stays."].join("\n")
  const inlineFull = expandKnowledgeTopics(inlineMaster)
  const evidenceBody = loadKnowledgeTopic("evidence-discipline", { promptOnly: true })
  assert.equal(count(inlineFull, body), 1, "不写键位的那一行内联主题正文（验收 #1）")
  assert.equal(count(inlineFull, evidenceBody), 1, "`expand=inline` 的那一行同样内联主题正文（验收 #1，与不写键位等价）")
  assert.equal(inlineFull.includes("{{knowledge:"), false, "完整档里这两行都换成了正文，锚字面一处不留")

  for (const [label, line] of [
    ["未知取值 expand=leez", "{{knowledge:doc-lookup expand=leez}}"],
    ["未知键名 bogus=lazy", "{{knowledge:doc-lookup bogus=lazy}}"],
  ]) {
    assert.throws(() => expandKnowledgeTopics(`Top line.\n\n${line}\n`), (error) => {
      assert.ok(error.message.includes(line), `完整档报错点名作者写的那一行（${label}）`)
      return true
    }, `完整档拒绝${label}`)
    const tinyText = expandKnowledgeTopics(`Top line.\n\n${line}\n`, { tiny: true })
    assert.ok(tinyText.includes(line), `极简档把越闭集键的锚行原样交回（${label}）`)
  }

  assert.ok(expandToolDescription(inlineMaster, "normal").includes(body), "工具描述里不带键的锚在完整档内联（验收 #5）")
  assert.ok(expandToolDescription(lazyMaster, "normal").includes(lazyLine), "工具描述里的 lazy 锚行在原档逐字在场")
  assert.equal(expandToolDescription(lazyMaster, "normal").includes(body), false, "工具描述里的 lazy 锚在完整档不内联")
  assert.ok(expandToolDescription(lazyMaster, "tiny").includes(lazyLine), "极简档工具描述里 lazy 锚行也在场")
  assert.throws(() => expandToolDescription("{{knowledge:doc-lookup bogus=lazy}}", "normal"), "坏键在工具描述的完整档装配期同样失败")
  // 键段至多一对：两对各写时点名报错，不静默选边（设计评审第 2 轮第 2 条把键法收窄到一对）。
  assert.throws(() => expandKnowledgeTopics("Top line.\n\n{{knowledge:doc-lookup expand=inline expand=lazy}}\n"), /single key=value pair/, "两对键在完整档点名失败")
  // 标识不合锚文法（大写）又写 lazy 的独占行不是锚行：完整档由残余扫描接住并点名那一行，极简档原样交回。
  const badIdLazy = "{{knowledge:Bad-Id expand=lazy}}"
  assert.throws(() => expandKnowledgeTopics(`Top line.\n\n${badIdLazy}\n`), (error) => {
    assert.ok(error.message.includes(badIdLazy), "完整档点名 id 不合文法的那一行")
    return true
  }, "id 笔误加 lazy 在完整档不再静默通过")
  assert.ok(expandKnowledgeTopics(`Top line.\n\n${badIdLazy}\n`, { tiny: true }).includes(badIdLazy), "极简档把 id 不合文法的锚行原样交回、不报错")
})
test("CLI 50-11 完整档不内联 tool-batch / tool-ledger / tool-manifest，子代理装配也看不到深度 0 写面", () => {
  const batchNeedle = "没有静默的写入。写盘前的拒绝让文件逐字节保持不变"
  const ledgerNeedle = "`action` = add / update / close / query / count。"
  const manifestNeedle = "已存在时被拒绝 —— init 从不覆盖"
  const lazy = [
    "{{knowledge:tool-batch expand=lazy}}",
    "{{knowledge:tool-ledger expand=lazy}}",
    "{{knowledge:tool-manifest expand=lazy}}",
  ]
  for (const scenario of ["engineering", "eng-coder", "eng-designer", "normal"]) {
    const { prompt } = assemblePrompt(scenario, "normal")
    for (const line of lazy) {
      assert.ok(prompt.includes(line), `${scenario} 装配保留 ${line}`)
    }
    assert.equal(prompt.includes(batchNeedle), false, `${scenario} 不内联 tool-batch 正文`)
    assert.equal(prompt.includes(ledgerNeedle), false, `${scenario} 不内联 tool-ledger 正文`)
    assert.equal(prompt.includes(manifestNeedle), false, `${scenario} 不内联 tool-manifest 正文`)
  }
})
