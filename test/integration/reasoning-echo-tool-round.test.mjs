/**
 * reasoning-echo-tool-round.test.mjs — 集成用例档：RTM 故事 71「思考族的工具轮之后，下一轮请求不再被 400 打回」
 * （`test/RTM.md` 故事索引表 CLI 71；分册 = `test/rtm/loop.md` §CLI 71；用例号 = CLI 71-1）。
 *
 * 业务可观察结果：模型在思考族上做了一次工具调用之后，下一轮请求照常拿到答复——上游不为「回声缺失」把请求打回。
 * 服务的需求 = `docs/core/requirements/AGENT-LOOP.md` §7「reasoningEcho=required 族的工具轮 assistant 消息必须带上
 * 服务端给出的 `reasoning_content` 原文」；机制正文 = `docs/core/design/AGENT-LOOP.md` §5.4。
 *
 * 读面 = **stub 收到的线上请求体**，不是构造点产物：发送前的 `escapeMessages` 会改写 `reasoning_content`
 * （`thincoder-core/escape.mjs` 的 `sanitizeText`），两层可以不等。本档的推理原文取无毒序列（无字面 hex 转义、
 * 无孤立代理），故线上形与原文逐字相等。
 *
 * 驱动 = 真会话链路（`createAgent` + `runAgent`，一次 `runAgent` = CLI 里发一条消息 ⇒ 同一 run），
 * 模型侧 = 本机假 OpenAI 兼容端点（先例 `test/integration/empty-response-retry.test.mjs`）——零外网、零付费端点。
 * 工具面取真装配：探针工具注册在 `agent.tools` 上，它进请求体的 schema 就是产品自己发的那一份。
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "reasoning-echo-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "reasoning-echo-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 思考族的推理原文：无毒序列（无 `\`、无孤立代理）⇒ 线上形与原文逐字相等（见档头）。 */
const REASONING = "first round: the user wants a probe ping, call the probe tool once"

/** 探针工具：真装配（`agent.tools` 的 schema 就是它），执行只回一个串，不碰磁盘。 */
const PROBE_TOOL = {
  name: "probe_ping",
  description: "no-op probe (integration fixture)",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  readonly: true,
  execute: async () => "pong",
}

/** 第 1 轮：带推理 + 工具调用；第 2 轮：纯正文收尾。 */
const sseChunks = (round) => (round === 0
  ? [
      { choices: [{ delta: { reasoning_content: REASONING }, finish_reason: null }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, id: "call_probe", type: "function", function: { name: "probe_ping", arguments: "{}" } }] }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  : [
      { choices: [{ delta: { content: "second answer" }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "stop" }] },
    ])

/** 官方口径的校验（真端点对带 `tools` 的请求就这么判）：任一工具轮 assistant 的 `reasoning_content`
 *  不是非空原文 ⇒ 400「The reasoning_content in the thinking mode must be passed back」。 */
const echoDefectOf = (body) => {
  if (!Array.isArray(body.tools) || body.tools.length === 0) return null
  for (const message of Array.isArray(body.messages) ? body.messages : []) {
    if (message?.role !== "assistant") continue
    if (!Array.isArray(message.tool_calls) || message.tool_calls.length === 0) continue
    if (typeof message.reasoning_content === "string" && message.reasoning_content !== "") continue
    return message
  }
  return null
}

/** 假上游：第 N 次请求按 `sseChunks(N)` 回放；先按官方口径校验，不合法即以 400 打回。 */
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
      const defect = body === null ? null : echoDefectOf(body)
      if (defect !== null) {
        rejections.push({ round, toolCalls: defect.tool_calls?.length ?? 0, reasoning: defect.reasoning_content ?? null })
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

// ---------- 故事 71 一行 ----------

test("CLI 71-1 思考族工具轮之后，下一轮请求带着原文回声发出去：两轮跑完，用户读到第二轮答复", { timeout: 60_000 }, async (t) => {
  const agent = createAgent({
    provider: null,
    tools: [PROBE_TOOL],
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  const stub = await providerStub()
  t.after(() => stub.close())
  // 思考族声明（`reasoningEcho: "required"` 的行 = deepseek / kimi / mimo）——模型名决定规格，本档取 deepseek-flash。
  agent.provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }

  const answer = await runAgent(agent, "ping the probe once", {}).then((v) => v, (e) => e)

  assert.equal(answer, "second answer", `两轮跑完、用户读到第二轮答复（实读：${answer?.message ?? answer}）`)
  assert.deepEqual(stub.rejections, [], "上游一次都没有以「回声未完整回传」把请求打回")
  assert.equal(stub.requests.length, 2, "恰两次模型调用：工具轮 + 收尾轮（第二轮说明第一轮的产物被上游受理）")

  // 前提不空：这两发请求真的带着工具 schema（不带 `tools` 的上游不会做回声校验，全绿也说明不了本故事）
  assert.ok(Array.isArray(stub.requests[0].tools) && stub.requests[0].tools.length > 0, "第 1 轮请求带真工具 schema")

  // 判据面 = stub 收到的第 2 轮请求体：那条工具轮 assistant 的 `reasoning_content` 逐字等于第 1 轮给出的原文。
  const toolRound = stub.requests[1].messages.filter(
    (m) => m?.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0,
  )
  assert.equal(toolRound.length, 1, "第 2 轮请求里恰有一条工具轮 assistant")
  assert.equal(toolRound[0].reasoning_content, REASONING, "线上形与原文逐字相等（推理取无毒序列，无净化改写）")
  assert.equal(toolRound[0].tool_calls[0].id, "call_probe", "工具调用与它的回声同一条消息")
})