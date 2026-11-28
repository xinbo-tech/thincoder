/**
 * compaction-work-state-block.test.mjs — 集成用例 CLI 56-1 / 56-2（`test/RTM.md` 的 `CLI 56`，属册 `loop`）。
 * 用例设计 = 批次档 §2「集成增量」；机制正文 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1。
 *
 * 目的：压缩之后模型仍知道有哪些活在飞、去哪儿读它们。
 * 业务入口 = CLI 会话跨过压缩线**自动压一次**（`runCompactionCheck` 安全点——与回合环同序，`agent/turn-loop.mjs`；
 * 该行设计的交互组件 = 「压缩面 → 机读线」，故不进会话层）∥ 同一会话**再压一次**。
 * 模型侧 = `node:http` 本机假 OpenAI SSE 端点 + 请求体留档（零外网、零付费端点）。
 * 断言口径 = 用户看到什么：压缩出没出（面板事件 + 摘要请求计数）、压完之后模型机读线上多了哪一条消息。
 * 不断言内部函数返回值，不断言块的字节全文。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { runCompactionCheck } from "../../thincoder-core/agent/run-stages.mjs"
import { WORK_STATE_REINJECT_PREFIX } from "../../thincoder-core/compaction-work-state.mjs"
import { INJECT_SLOTS, assembleRequestMessages } from "../../thincoder-core/context-push.mjs"
import { ASCII_CHARS_PER_TOKEN } from "../../thincoder-core/provider/rate.mjs"

// W8 契约②：`node:sqlite` 链只经动态 import 进入。
const { _resetLedgerDirForTest, _setLedgerDirForTest, ledgerDbPath, openLedger } =
  await import("../../thincoder-core/ledger-db.mjs")

const NOW = "2026-11-16T10:00:00.000Z"
const BATCH_PATH = "docs/batches/2026-11-16-demo.md"
const SUMMARIZE_SIG = "The conversation above is our work log so far"
/** 夹具回给摘要请求的正文 = 本次压缩的摘要；压缩摘要判据就绑它（不再绑任何常量）。 */
const SUMMARY_BODY = "SUMMARY: 压缩完成。"

const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: {
    requirements: "docs/core/requirements",
    specs: "docs/core/specs",
    design: "docs/core/design",
    modules: "docs/core/modules",
    batches: "docs/batches",
  },
  codePaths: ["src"],
  index: { publicRepos: [] },
}, null, 2)

/** 在飞批档：`§1` 段头区一条「进行中」状态行 + 两条已定决定（形 = 提示词层面写死的那一行）。 */
const OPEN_RECORD = [
  "# 示例批档",
  "",
  "## §1 讨论与结论（主 agent）",
  "",
  "**状态行**：进行中（示例）",
  "",
  "- **已定决定**：先做回注再做收口 · 依据：「照设计做」· 时间：10:00",
  "- **已定决定**：台账取四态 · 依据：「别缩」· 时间：10:01",
  "",
  "## §2 批次任务与设计（eng-designer）",
  "",
  "- 示例",
  "",
].join("\n")

const asciiTokens = (n) => "x".repeat(n * ASCII_CHARS_PER_TOKEN)

/** 20 轮 × 2 条的短历史 + 一条巨消息落在中段（第 10 轮内层第 1 条）：摘掉中段即落到压缩线之下。
 *  机读线按轮嵌套（外层每元素一轮）；巨消息落在保留窗（最后两轮）之外。 */
function historyWithGiant(tokens, { giantTurn = 10, turns = 20 } = {}) {
  const history = Array.from({ length: turns }, (_, i) => ({
    messages: [
      { role: "user", content: `m${i * 2}` },
      { role: "assistant", content: `m${i * 2 + 1}` },
    ],
  }))
  history[giantTurn].messages[1] = { role: "assistant", content: asciiTokens(tokens) }
  return history
}

const isCompressRequest = (body) => String(body?.messages?.at(-1)?.content ?? "").startsWith(SUMMARIZE_SIG)
/** 工作状态块住 A 段 `work-state` 格（注入不进机读线）：返回那一个消息或空数组。 */
const blockMessages = (agent) => {
  const slot = agent._inject?.[INJECT_SLOTS.indexOf("work-state")]
  return slot ? [slot] : []
}
const entryLines = (block) => String(block).split("\n").slice(1, -1)
const ledgerLines = (block) => entryLines(block).filter((l) => l.startsWith("· ledger "))
const batchLines = (block) => entryLines(block).filter((l) => l.startsWith("· batch "))

/** 假 OpenAI 端点：压缩请求回摘要文本，回合请求回一句普通回复；每个请求留档。 */
async function providerStub() {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      let body = null
      try { body = JSON.parse(raw) } catch { body = null }
      const compress = isCompressRequest(body)
      requests.push({ compress, body })
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: compress ? SUMMARY_BODY : "handled" }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  const port = await new Promise((done) => server.listen(0, "127.0.0.1", () => done(server.address().port)))
  return {
    baseURL: `http://127.0.0.1:${port}`,
    compressCalls: () => requests.filter((r) => r.compress).length,
    close: () => new Promise((done) => { server.closeAllConnections?.(); server.close(() => done()) }),
  }
}

/** 项目根夹具：manifest + 一本在飞批档（块的两份事实源之一）。 */
function fixtureProject(t) {
  const root = mkdtempSync(join(tmpdir(), "ws-block-int-root-"))
  t.after(() => removeTempDirBestEffort(root))
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), MANIFEST)
  mkdirSync(join(root, "docs", "batches"), { recursive: true })
  writeFileSync(join(root, BATCH_PATH), OPEN_RECORD)
  return root
}

/** 台账库目录夹具 + 四态各一行（块的事实源之二）。 */
function fixtureLedger(t, root) {
  const dir = mkdtempSync(join(tmpdir(), "ws-block-int-ledger-"))
  mkdirSync(dir, { recursive: true })
  _setLedgerDirForTest(dir)
  t.after(() => {
    _resetLedgerDirForTest()
    removeTempDirBestEffort(dir)
  })
  const db = openLedger(root, { create: true, boundary: root })
  assert.ok(db, "夹具：台账库应可建")
  const insert = db.prepare(
    "INSERT INTO items (kind, status, title, board, req_doc, task_book, evidence, trigger, executor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  )
  const rows = [
    ["待讨论的活", "待讨论", null],
    ["待设计的活", "待设计", null],
    ["在途的活", "在途", BATCH_PATH],
    ["待核销的活", "待核销", BATCH_PATH],
  ]
  for (const [title, status, taskBook] of rows) insert.run("tech_todo", status, title, null, null, taskBook, null, null, null, NOW, NOW)
  db.close()
  return dir
}

/** 一条真会话（假 provider + `createAgent`；`deepseek-flash` 无 `maxTokens` ⇒ absent 档）。 */
function makeSession(t, stub, root) {
  const agent = createAgent({
    provider: { model: "deepseek-flash", baseURL: stub.baseURL, apiKey: "sk-test" },
    tools: [],
    config: { agent: { planningNextMoves: false }, traces: { enabled: false } },
    cwd: root,
    history: historyWithGiant(120_000),
  })
  const events = { compress: [], start: [], fail: [] }
  const callbacks = {
    onCompress: (info) => events.compress.push(info),
    onCompressStart: (info) => events.start.push(info),
    onCompressFail: (error) => events.fail.push(String(error?.message ?? error)),
  }
  return { agent, events, callbacks }
}

/** 安全点的调用形（与 `agent/turn-loop.mjs` 同序同参）。 */
const safetyPoint = (agent, callbacks, threshold) =>
  runCompactionCheck(agent, { threshold, callbacks, compactionOverhead: {}, signal: undefined, recentCallSigs: [] })

test("CLI 56-1 压缩后带得回在飞工作状态：内容随首请求的 A 块贴在本轮用户消息的副本上（不另占消息位）、台账四态行齐、压两次只留一份", { timeout: 120_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())
  const root = fixtureProject(t)
  fixtureLedger(t, root)
  const { agent, events, callbacks } = makeSession(t, stub, root)

  // 第一次压缩：会话跨过压缩线，自动压一次
  await safetyPoint(agent, callbacks, 50_000)
  assert.deepEqual(events.fail, [], "不应有压缩失败")
  assert.equal(stub.compressCalls(), 1, "摘要请求真发出一次（压缩确由摘要路走通）")
  assert.equal(events.compress.length, 1, "压缩面板事件一次")

  const first = blockMessages(agent)
  assert.equal(first.length, 1, `压完应恰有一份工作状态块（A 段 work-state 格），实际 ${first.length}`)
  const lastFlat = agent.history.at(-1)?.messages?.at(-1)
  assert.equal(String(lastFlat?.content ?? "").startsWith(WORK_STATE_REINJECT_PREFIX), false, "块不上机读线（末尾仍是对话）")
  const block = String(first[0].content)
  assert.equal(batchLines(block).length, 1, `在飞批档应列一行，实际：${JSON.stringify(entryLines(block))}`)
  assert.ok(batchLines(block)[0].includes(BATCH_PATH), "批档行给项目根相对路径")
  assert.ok(batchLines(block)[0].includes("先做回注再做收口"), "批档行带 §1 已定决定摘录（继续点）")
  assert.equal(ledgerLines(block).length, 4, `台账四态各一行，实际 ${ledgerLines(block).length} 条`)
  for (const status of ["待讨论", "待设计", "在途", "待核销"]) {
    assert.ok(ledgerLines(block).some((l) => l.includes(`[${status}]`)), `应含 ${status} 那一行`)
  }

  // 贴法（本批）：A 段其余九格并成一块，贴在本轮用户消息的副本上——不另占消息位；
  // `compaction-summary` 仍在对话之前（它仍是装配在这条前缀里的一格）。
  const assembled = assembleRequestMessages(agent, { systemPrompt: "S", toolsDeclared: false })
  const standalone = (m) => typeof m.content === "string" && m.content.startsWith(WORK_STATE_REINJECT_PREFIX)
  assert.ok(assembled.some((m) => m.role === "user" && String(m.content).includes(WORK_STATE_REINJECT_PREFIX)), "工作状态块的内容落在一条用户消息里（贴副本）")
  assert.equal(assembled.filter(standalone).length, 0, "A 段不另占消息位")
  assert.ok(String(assembled[1]?.content ?? "").includes(SUMMARY_BODY), "压缩摘要仍排在对话之前、system 之后")

  // 第二次压缩：同一会话继续长出新的中段再压一次 ⇒ 旧块被覆掉，仍只有一份
  for (let i = 0; i < 15; i++) {
    agent.history.push({
      messages: [
        { role: "user", content: i === 5 ? asciiTokens(120_000) : `后续 ${i}：继续。` },
        { role: "assistant", content: `后续 ${i}：好。` },
      ],
    })
  }
  await safetyPoint(agent, callbacks, 50_000)
  assert.equal(stub.compressCalls(), 2, "第二次压缩也应真走摘要路")
  const second = blockMessages(agent)
  assert.equal(second.length, 1, `压两次只留一份，实际 ${second.length} 份`)
  assert.ok(String(second[0].content).startsWith(WORK_STATE_REINJECT_PREFIX), "留下的那一份仍带块头")
})

test("CLI 56-2 台账库档在盘但读不开 ⇒ 压缩照常完成、块不出现", { timeout: 120_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())
  const root = fixtureProject(t)
  fixtureLedger(t, root)
  // 库档在盘、内容不是库 ⇒ 「读不开」那一环（不是空账，也不是推不出项目根）
  writeFileSync(ledgerDbPath(root, root), "这不是一个 sqlite 库")
  const { agent, events, callbacks } = makeSession(t, stub, root)

  await safetyPoint(agent, callbacks, 50_000)

  assert.deepEqual(events.fail, [], "压缩不因该块读不到而失败")
  assert.equal(stub.compressCalls(), 1, "压缩照常完成（降级不拦压缩）")
  assert.equal(events.compress.length, 1, "压缩面板事件照出")
  assert.equal(agent._compactCheckpoint?.compactionSummary, SUMMARY_BODY, "压缩摘要 = 本次摘要正文本身（压缩确实发生了）")
  assert.equal(agent._inject?.[INJECT_SLOTS.indexOf("compaction-summary")]?.content, SUMMARY_BODY, "压缩摘要格与检查点同值（两处都是本次摘要正文）")
  assert.equal(blockMessages(agent).length, 0, "读台账这一面失败 ⇒ 整块不出现")
})