/**
 * context-caps-config.test.mjs — 集成用例 CLI 67-1 ∥ 67-2 ∥ 67-3（`test/rtm/loop.md`「CLI 67」；
 * 机制正文 = `docs/core/design/CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」∥ §2.2；
 * 需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md` §2「自动压缩」∥ §5「轮次边界的机读历史」∥ §10「验收」）。
 *
 * 业务可观察结果：
 *  · 67-1：两个键都不配 ∥ 都配 0，压缩线是同一个数（且 `compactThresholdAuto === true`）；窗宽 0 时跑过几轮，
 *    最早那轮的工具调用与配对结果仍在机读线上——用户配 0 不删任何东西。
 *  · 67-2：`agent.keepToolTurns` 配 1，跑过 2 轮后最早那轮的调用组整组离开该轮内层，配对结果同数删掉，
 *    该轮其余消息原对象原序仍在。
 *  · 67-3：`/config` 里对两个键依次输 `-1` ∥ `1.5` ∥ `abc`——每次出一行点名该键与规则的错误行、进程不退出，
 *    配置文件逐字不变；随后输合法值 0 照写，盘上出现该键且值等于 0。
 *
 * 交互组件（全走真件）：配置文件（`loadConfig` 装载归一）⟷ CLI 会话（真 `createAgent` + `runAgent`，
 * 模型侧 = 本机假 OpenAI SSE 端点，零外网）⟷ 跨轮成形（`turn-projection.mjs` 的 `registerCompletedTurn`）⟷
 * 状态行读数（`ctxCacheOf` → 核 `contextReading` 的 `threshold`）⟷ `/config` 写面（`handleConfigCommand`）。
 *
 * 67-1 第二程用**同一 cwd 上的新会话**（不复用槽）：判据是这两个键的语义与机读线本身，
 * 会话恢复那条路归 CLI 57，两层不重复断言。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/context-caps-config.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { loadConfig, resolveCompactThreshold } from "../../thincoder-core/config.mjs"
import { _resetConfigPathForTest, _setConfigPathForTest, writeConfigAtomic } from "../../thincoder-core/config-io.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"
import { readTool } from "../../thincoder-core/tools/file.mjs"
import { ctxCacheOf } from "../../thincoder-cli/src/tui/render-loop.mjs"
import { handleConfigCommand } from "../../thincoder-cli/src/tui/cmd-config.mjs"

const MODEL = "deepseek-flash"
const NOTE = "note for the tool rounds\n"

// ---------- 夹具 ----------

/** 假 OpenAI SSE 端点：第 N 次请求按 `script[N]` 回放（越界取末项），并把请求体留档。 */
const sseChunks = (reply) => {
  if (reply.tool) {
    const toolCalls = [{ index: 0, id: `call_${reply.tool}_${Math.random().toString(36).slice(2, 8)}`, type: "function", function: { name: reply.tool, arguments: JSON.stringify(reply.args ?? {}) } }]
    return [
      // 思考族（`MODEL` = deepseek-flash）的工具轮带推理原文：真服务端在思考模式下一定给；
      // 工具轮缺回声是缺陷（`docs/core/design/AGENT-LOOP.md` §5.4），夹具不模拟那一态。
      { choices: [{ delta: { reasoning_content: `call ${reply.tool} and read its result`, tool_calls: toolCalls }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  }
  return [
    { choices: [{ delta: { content: reply.content ?? "" }, finish_reason: null }] },
    { choices: [{ delta: {}, finish_reason: "stop" }] },
  ]
}

const providerStub = (script) => {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      const turn = requests.length
      requests.push(raw)
      const reply = script[turn % script.length]
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      for (const chunk of sseChunks(reply)) res.write(`data: ${JSON.stringify(chunk)}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => done({
      port: server.address().port,
      requests,
      close: () => new Promise((finish) => { server.closeAllConnections?.(); server.close(() => finish()) }),
    }))
  })
}

/** 一个临时项目根 + 一个配置档写入口（`agent` 段与 provider 段按参数给）。 */
function project(t, agentSection = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "ctx-caps-int-"))
  const logs = mkdtempSync(join(tmpdir(), "ctx-caps-int-logs-"))
  const path = join(cwd, "config.json")
  /** 盘上配置：`providers` 指向本机假端点，模型名与真会话同一个——装载期的派生线与状态行才比的是同一扇窗。 */
  const writeConfig = (section, port) => {
    writeFileSync(path, JSON.stringify({
      defaultModel: `local:${MODEL}`,
      providers: [{ name: "local", baseURL: `http://127.0.0.1:${port}`, apiKey: "sk-test" }],
      agent: { ...section, planningNextMoves: false },
    }, null, 2) + "\n", "utf8")
  }
  writeConfig(agentSection, 9) // 占位端口：本函数返回后由 `runSession` 用真端口重写
  writeFileSync(join(cwd, "note.txt"), NOTE, "utf8")
  _setConfigPathForTest(path)
  _setLogsDirForTest(logs)
  t.after(() => {
    _resetConfigPathForTest()
    _resetLogsDirForTest()
    removeTempDirBestEffort(cwd)
    removeTempDirBestEffort(logs)
  })
  return { cwd, path, writeConfig }
}

/** 一轮 = 模型先调 `read`（真工具、真结果），再回一段正文收尾。 */
const TOOL_SCRIPT = [{ tool: "read", args: { path: "note.txt" } }, { content: "done" }]

/** 起一个真会话并在同一 cwd 上跑 `turns` 轮带工具的对话（配置档先写、再装载——两个键在这一步落值）。 */
async function runSession(t, proj, agentSection, turns) {
  const stub = await providerStub(TOOL_SCRIPT)
  t.after(() => stub.close())
  proj.writeConfig(agentSection, stub.port)
  const config = loadConfig()
  const agent = createAgent({ provider: config.provider, tools: [readTool], config, cwd: proj.cwd, history: [] })
  for (let i = 1; i <= turns; i++) await runAgent(agent, `round ${i}: read the note`)
  return { agent, stub }
}

/** 一条轮元素里的工具段条数（调用组 ∥ 配对结果）。 */
const toolCountsOf = (turn) => ({
  calls: (turn?.messages ?? []).filter((m) => m?.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0).length,
  results: (turn?.messages ?? []).filter((m) => m?.role === "tool").length,
})

// ---------- 故事 67 三行 ----------

test("CLI 67-1 两个键都不配 ∥ 都配 0：压缩线同一个数且 auto，窗宽 0 时最早轮的工具调用仍在线上", async (t) => {
  const proj = project(t, {})
  const absent = await runSession(t, proj, {}, 3)
  const absentLine = ctxCacheOf(absent.agent, null).threshold
  assert.equal(absent.agent.config.agent.compactThresholdAuto, true, "不配 ⇒ auto 支")
  assert.equal(resolveCompactThreshold(null, absent.agent.provider, absent.agent.config).value, absentLine, "显示面（读数上现算）= 状态行压缩线")
  assert.ok(absent.stub.requests.length >= 6, `三轮各两次请求，实得 ${absent.stub.requests.length}`)
  for (const [i, turn] of absent.agent.history.entries()) {
    assert.deepEqual(toolCountsOf(turn), { calls: 1, results: 1 }, `第 ${i + 1} 轮的工具段应完整`)
  }
  assert.deepEqual(toolCountsOf(absent.agent.history[0]), { calls: 1, results: 1 }, "最早轮：调用组与配对结果仍在线上")

  // 第二程：同一个 cwd、同一份盘，两个键都写 0（经真实写面 = 配置档本身）
  const w = writeConfigAtomic(proj.path, (raw) => {
    raw.agent ??= {}
    raw.agent.compactThreshold = 0
    raw.agent.keepToolTurns = 0
  })
  assert.equal(w.ok, true, "配置档写入应成功")
  const zero = await runSession(t, proj, { compactThreshold: 0, keepToolTurns: 0 }, 3)
  const zeroLine = ctxCacheOf(zero.agent, null).threshold
  assert.equal(zero.agent.config.agent.compactThresholdAuto, true, "配 0 与留空同义 ⇒ auto 支")
  assert.equal(resolveCompactThreshold(null, zero.agent.provider, zero.agent.config).value, zeroLine)
  assert.equal(zeroLine, absentLine, `两程压缩线应逐字相等：留空 ${absentLine} ∥ 0 ${zeroLine}`)
  for (const [i, turn] of zero.agent.history.entries()) {
    assert.deepEqual(toolCountsOf(turn), { calls: 1, results: 1 }, `配 0 后第 ${i + 1} 轮的工具段应完整`)
  }
  assert.deepEqual(toolCountsOf(zero.agent.history[0]), { calls: 1, results: 1 }, "配 0 ⇒ 一条也不删（窗宽以外的最早轮仍在）")
})

test("CLI 67-2 keepToolTurns = 1：跑过 2 轮后最早轮的调用组整组下线，配对结果同数删掉，其余消息原对象原序仍在", async (t) => {
  const p = project(t, { keepToolTurns: 1 })
  const { agent, stub } = await runSession(t, p, { keepToolTurns: 1 }, 2)
  assert.ok(stub.requests.length >= 4, `两轮各两次请求，实得 ${stub.requests.length}`)
  assert.equal(agent.history.length, 2, "两轮 ⇒ 两个轮元素")

  const firstTurn = agent.history[0]
  const counts = toolCountsOf(firstTurn)
  assert.equal(counts.calls, 0, "最早轮的调用组应离开该轮内层")
  assert.equal(counts.results, 0, "配对结果同数删掉")
  // 该轮其余消息原对象原序仍在：用户请求打头、最终回复收尾，且都是线上原来那两个对象
  assert.equal(firstTurn.messages[0].role, "user")
  assert.match(String(firstTurn.messages[0].content), /round 1/)
  assert.equal(firstTurn.messages.at(-1).role, "assistant")
  assert.equal(firstTurn.messages.at(-1).content, "done")
  assert.equal(firstTurn.messages.length, 2, `该轮只剩两条，实得 ${firstTurn.messages.length}`)
  // 窗内那一轮（第 2 轮）不受影响
  assert.deepEqual(toolCountsOf(agent.history[1]), { calls: 1, results: 1 }, "窗内那一轮一条不少")
})

test("CLI 67-3 /config 输入面：两个键的 -1 ∥ 1.5 ∥ abc 都出点名错误行、配置逐字不变；输 0 照写", async (t) => {
  const p = project(t, {})
  const lines = []
  const agent = { config: loadConfig(), providers: [], provider: {}, activeProvider: "", activeModel: null, cwd: p.cwd }
  const runConfig = async (steps) => {
    let step = 0
    const ctx = {
      agent,
      pushLine: (text) => lines.push(text),
      pushLabel: () => {},
      showPicker: async (_title, entries) => {
        if (step >= steps.length) return null
        return entries.find((e) => e.action === steps[step][0]) ?? null
      },
      askQuestion: async () => {
        const answer = steps[step][1]
        step += 1
        return answer
      },
      persistRaw: async (mutate) => { writeConfigAtomic(p.path, mutate) },
      maskKey: () => "(masked)",
      pickModelForSlot: async () => null,
    }
    await handleConfigCommand(ctx, [])
    return step
  }

  // ① 三个非法值 × 两个键：每次都出点名错误行，进程（命令循环）照常走到下一步
  const before = readFileSync(p.path, "utf8")
  const asked = await runConfig([
    ["agent.compactThreshold", "-1"],
    ["agent.compactThreshold", "1.5"],
    ["agent.compactThreshold", "abc"],
    ["agent.keepToolTurns", "-1"],
    ["agent.keepToolTurns", "1.5"],
    ["agent.keepToolTurns", "abc"],
  ])
  assert.equal(asked, 6, "六个非法值都应被问到（循环没有中途退出）")
  const rejections = lines.filter((line) => line.includes("只收非负整数"))
  assert.equal(rejections.length, 6, `应出六行拒写，实得：${JSON.stringify(lines)}`)
  assert.ok(rejections.some((line) => line.includes("0 = 自动")), "压缩阈值的拒写行应点名规则（0 = 自动）")
  assert.ok(rejections.some((line) => line.includes("0 = 全部保留")), "保留窗宽的拒写行应点名规则（0 = 全部保留）")
  assert.equal(readFileSync(p.path, "utf8"), before, "三个非法值一个字节也不落盘")

  // ② 合法值 0：照写，盘上出现该键且值等于 0
  lines.length = 0
  await runConfig([["agent.compactThreshold", "0"], ["agent.keepToolTurns", "0"]])
  const written = JSON.parse(readFileSync(p.path, "utf8"))
  assert.equal(written.agent.compactThreshold, 0, "压缩阈值 0 照写")
  assert.equal(written.agent.keepToolTurns, 0, "保留窗宽 0 照写")
  assert.ok(lines.some((line) => line.includes("0 = 全部保留")), "输 0 的回显应说明 0 的语义")
})