/**
 * deepseek-echo-full-history.test.mjs — 集成用例档：RTM 故事 73「思考模式下正文轮也带回声键」
 *（`test/RTM.md` 故事索引表 CLI 73；分册 = `test/rtm/loop.md` §CLI 73；用例号 = CLI 73-1 ~ 73-4）。
 *
 * 业务可观察结果：模型在思考族上先做工具调用、再给纯正文收尾（服务端没给那轮的推理原文），
 * 用户接着发下一条消息——上游照常受理，不为「回声缺失」把请求打回，且那条正文轮在请求体里带着键。
 * 服务的需求 = `docs/core/requirements/AGENT-LOOP.md` §7「assistant 历史轮必须带 `reasoning_content` 键：
 * 有原文写原文，无原文写空串」；机制正文 = `docs/core/design/AGENT-LOOP.md` §5.4（写面）与 §5.5.5（请求面兜底）。
 *
 * 为什么必须由这个用例守：真机读数——同一具 39 条失败请求体，只把缺失的键补成空串就从 400 变 200；
 * 而旧码的纯文本收尾只 push `content`，那条消息从此缺键，下一次以工具结果结尾的请求必被 400 打回。
 *
 * 读面 = **stub 收到的线上请求体**（`escapeMessages` 会剥本地字段、净化文本，两层可以不等）。
 * 驱动 = 真会话链路（`createAgent` + 两次 `runAgent`），模型侧 = 本机假 OpenAI 兼容端点——零外网、零付费端点。
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { applySession } from "../../thincoder-core/session-lifecycle.mjs"
import { buildCompressMessages } from "../../thincoder-core/compress-form.mjs"
import { specForModel, isThinkingRequest } from "../../thincoder-core/config.mjs"
import { chat } from "../../thincoder-core/provider/core.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

const cwd = mkdtempSync(join(tmpdir(), "deepseek-echo-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "deepseek-echo-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 工具轮的推理原文：无毒序列（无 `\`、无孤立代理）⇒ 线上形与原文逐字相等。 */
const REASONING = "round one: call the probe tool once"
/** 纯正文收尾轮的答复：那一轮服务端不给 reasoning（模拟已记录行为），回声键必须由我们自己补上。 */
const TEXT_ANSWER = "probe done"

const PROBE_TOOL = {
  name: "probe_ping",
  description: "no-op probe (integration fixture)",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  readonly: true,
  execute: async () => "pong",
}

/** 第 1 次：带推理的工具轮；第 2 次：**不带推理**的纯正文收尾；第 3 次起：正文答复。 */
const sseChunks = (round) => {
  if (round === 0) {
    return [
      { choices: [{ delta: { reasoning_content: REASONING }, finish_reason: null }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, id: "call_probe", type: "function", function: { name: "probe_ping", arguments: "{}" } }] }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  }
  if (round === 1) {
    return [
      { choices: [{ delta: { content: TEXT_ANSWER }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "stop" }] },
    ]
  }
  return [
    { choices: [{ delta: { content: "second answer" }, finish_reason: null }] },
    { choices: [{ delta: {}, finish_reason: "stop" }] },
  ]
}

/**
 * 官方口径的校验（比 CLI 71 的 `echoDefectOf` 严一档）：请求带 `tools` 时，
 * **每一条** assistant 都必须带 `reasoning_content` 键——空串合法，缺键才是 400。
 */
const echoKeyDefectOf = (body) => {
  if (!Array.isArray(body.tools) || body.tools.length === 0) return null
  for (const message of Array.isArray(body.messages) ? body.messages : []) {
    if (message?.role !== "assistant") continue
    if (typeof message.reasoning_content === "string") continue
    return message
  }
  return null
}

const emptyAssistantDefectOf = (body) => (Array.isArray(body.messages) ? body.messages : []).find((m) => m?.role === "assistant"
  && !(Array.isArray(m.tool_calls) && m.tool_calls.length > 0)
  && !(typeof m.content === "string" && m.content.trim() !== "")
  && !(typeof m.reasoning_content === "string" && m.reasoning_content !== "")) ?? null

const providerStub = () => {
  const requests = []
  const rejections = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      const round = requests.length
      let body = null
      try { body = JSON.parse(raw) } catch { body = null }
      requests.push(body ?? raw)
      const defect = body === null ? null : echoKeyDefectOf(body)
      const emptyDefect = body === null ? null : emptyAssistantDefectOf(body)
      if (defect !== null || emptyDefect !== null) {
        rejections.push({ round, kind: defect !== null ? "echo-key" : "empty-assistant", content: (defect ?? emptyDefect).content ?? null, toolCalls: (defect ?? emptyDefect).tool_calls?.length ?? 0 })
        res.writeHead(400, { "content-type": "application/json" })
        res.end(JSON.stringify({ error: { message: "The reasoning_content in the thinking mode must be passed back to the API." } }))
        return
      }
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      for (const chunk of sseChunks(round)) res.write(`data: ${JSON.stringify(chunk)}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => done({
      port: server.address().port,
      requests,
      rejections,
      close: () => new Promise((finish) => { server.closeAllConnections?.(); server.close(() => finish()) }),
    }))
  })
}

test("CLI 73-1 正文轮也带回声键：工具轮 + 无推理收尾轮之后，下一轮请求不被 400 打回", { timeout: 60_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())

  const agent = createAgent({
    provider: null,
    tools: [PROBE_TOOL],
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  agent.provider = { name: "deepseek", model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }

  const first = await runAgent(agent, "ping the probe once", {}).then((v) => v, (e) => e)
  assert.equal(first, TEXT_ANSWER, `第 1 轮跑完、用户读到正文答复（实读：${first?.message ?? first}）`)

  // 第 1 轮收尾那条正文轮：机读历史里必须已经带键（写面在 pushReal 那一刻落键）。
  const stored = (agent.history ?? []).flatMap((turn) => (Array.isArray(turn?.messages) ? turn.messages : [turn])).filter((m) => m?.role === "assistant")
  const storedText = stored.find((m) => m.content === TEXT_ANSWER)
  assert.ok(storedText, "机读历史里存下了那条正文轮")
  assert.ok("reasoning_content" in storedText, "正文轮在机读历史里带着 reasoning_content 键（缺键才是 400）")
  assert.equal(storedText.reasoning_content, "", "服务端没给推理 ⇒ 键值空串")

  const second = await runAgent(agent, "continue", {}).then((v) => v, (e) => e)
  assert.equal(second, "second answer", `第 2 轮跑完、用户读到答复（实读：${second?.message ?? second}）`)
  assert.deepEqual(stub.rejections, [], "上游一次也没有以「回声未完整传回」把请求打回（红侧：正文轮缺键）")

  // 判据面 = 第 2 轮首次请求体：那条正文轮带着键上街，且键值是空串而不是伪造原文。
  const body = stub.requests[stub.requests.length - 1]
  const onWire = (body.messages ?? []).filter((m) => m?.role === "assistant" && m.content === TEXT_ANSWER)
  assert.equal(onWire.length, 1, "请求体里那条正文轮在场")
  assert.ok("reasoning_content" in onWire[0], "线上请求体里它也带键")
  assert.equal(onWire[0].reasoning_content, "", "线上键值是空串（没有伪造原文）")
  for (const m of (body.messages ?? []).filter((x) => x?.role === "assistant")) {
    assert.ok("reasoning_content" in m, "请求体里每条 assistant 都带键")
  }
})

test("CLI 73-2 旧会话恢复：恢复出的缺键正文轮在下一轮请求里补上空串", { timeout: 60_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())

  const agent = createAgent({
    provider: null,
    tools: [PROBE_TOOL],
    config: { agent: { maxTurns: 6, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  agent.provider = { name: "deepseek", model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }

  // 旧存档：一条**没有** `reasoning_content` 的正文轮（旧版本写下的形状）+ 一轮工具。
  const oldLine = [
    { role: "user", content: "旧问题" },
    { role: "assistant", content: "旧答复（旧版本写下，没带键）" },
    { role: "assistant", content: null, tool_calls: [{ id: "call_old", type: "function", function: { name: "probe_ping", arguments: "{}" } }] },
    { role: "tool", tool_call_id: "call_old", content: "pong" },
  ]
  applySession(agent, {
    history: [...oldLine, { role: "user", content: "继续" }],
    contextHistory: [{ messages: [...oldLine, { role: "user", content: "继续" }] }],
    activeProvider: "deepseek",
    activeModel: "deepseek-flash",
    sessionStart: null,
  }, {})

  const out = await runAgent(agent, "继续", {}).then((v) => v, (e) => e)
  assert.equal(typeof out, "string", `恢复后这一轮跑完、用户读到答复（实读：${out?.message ?? out}）`)
  assert.deepEqual(stub.rejections, [], "恢复出的缺键轮没有把请求打回")

  const body = stub.requests[stub.requests.length - 1]
  const assistants = (body.messages ?? []).filter((m) => m?.role === "assistant")
  assert.ok(assistants.length >= 1, "恢复的历史确实在请求里")
  for (const m of assistants) assert.ok("reasoning_content" in m, "恢复的历史里每条 assistant 都带键（缺键才是 400）")
})

/** 压缩 ∥ 蒸馏共用的请求体：被摘要中段里一条旧版本写下的缺键正文轮。 */
const compressionLine = () => [
  { role: "user", content: "第一问" },
  { role: "assistant", content: "第一答（旧版本，没带键）" },
  { role: "assistant", content: null, tool_calls: [{ id: "call_old", type: "function", function: { name: "probe_ping", arguments: "{}" } }] },
  { role: "tool", tool_call_id: "call_old", content: "pong" },
  { role: "user", content: "尾部指令" },
]

const WIRE_TOOL = { type: "function", function: { name: "probe_ping", description: "probe", parameters: { type: "object", properties: {} } } }

/** 走真实 `buildCompressMessages` 构造 + 真实 `chat` 发送；`thinking` 由调用点按自己的 provider 算。 */
async function sendCompressionRequest(stub, agentProvider) {
  const spec = specForModel(agentProvider.model)
  const thinkingMode = isThinkingRequest({ ...agentProvider, thinking: null }, spec)
  const messages = buildCompressMessages(compressionLine(), 4, "SYS", "把上文压成摘要", null, agentProvider.name, spec, thinkingMode, true)
  const res = await chat({ ...agentProvider, baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }, {
    messages,
    tools: [WIRE_TOOL],
    signal: AbortSignal.timeout(30_000),
    logCtx: { stage: "compress", kind: "compress", traces: false, cwd },
  })
  return res
}

test("CLI 73-3 压缩请求：被摘要中段里的缺键正文轮补空串后出网", { timeout: 60_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())
  await sendCompressionRequest(stub, { name: "deepseek", model: "deepseek-flash" })
  assert.deepEqual(stub.rejections, [], "压缩请求没有因缺键被打回")
  const body = stub.requests[stub.requests.length - 1]
  for (const m of (body.messages ?? []).filter((x) => x?.role === "assistant")) {
    assert.ok("reasoning_content" in m, "压缩请求体里每条 assistant 都带键")
  }
})

test("CLI 73-4 蒸馏实参下构造的请求体：探索块沿同一判据补键后出网", { timeout: 60_000 }, async (t) => {
  const stub = await providerStub()
  t.after(() => stub.close())
  // 蒸馏调用点的形状：`{ ...provider, thinking: null }` 算模式，`extras.tools` 决定 toolsDeclared。
  await sendCompressionRequest(stub, { name: "deepseek", model: "deepseek-flash", thinking: null })
  assert.deepEqual(stub.rejections, [], "蒸馏请求没有因缺键被打回")
  const body = stub.requests[stub.requests.length - 1]
  for (const m of (body.messages ?? []).filter((x) => x?.role === "assistant")) {
    assert.ok("reasoning_content" in m, "蒸馏请求体里每条 assistant 都带键")
  }
})
