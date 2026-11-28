/**
 * provider-origin-guard.test.mjs — 集成用例档：RTM 故事 72「换 provider 继续同一会话，旧历史里的异 provider 工具轮退成纯文本轮」
 *（`test/RTM.md` 故事索引表 CLI 72；分册 = `test/rtm/loop.md` §CLI 72；用例号 = CLI 72-1）。
 *
 * 业务可观察结果：用户在同一会话里先让 qwen 中转做出一次工具调用，再切到 deepseek 直连继续发话——deepseek 端照常受理这一轮请求，
 * 并且旧历史里那条 qwen 工具轮在请求里已不带 `tool_calls`、不带 `reasoning_content`（一条纯文本 assistant 轮）。
 *
 * 服务的需求 = `docs/core/requirements/AGENT-LOOP.md` §7（跨 provider 混跑导致 400 的取证与防护）；机制正文 =
 * `docs/core/design/AGENT-LOOP.md` §5.5「跨 provider 历史来源」——写点 `pushReal` 打 `originProvider`，读点
 * `assembleRequestMessages` / `buildCompressMessages` 按来源隔离，出线前 `stripLocalMessageFields` 剥掉标记。
 *
 * 读面 = **stub 收到的线上请求体**，不是构造点产物：发送前的 `escapeMessages` 会剥本地字段并净化文本，两层可以不等。
 * 驱动 = 真会话链路（`createAgent` + 两次 `runAgent`：第 1 段 qwen 产出工具轮，第 2 段同一 agent 换到 deepseek 直连），
 * 两个本机假 OpenAI 兼容端点（先例 = `test/integration/reasoning-echo-tool-round.test.mjs`）——零外网、零付费端点。
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "provider-origin-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "provider-origin-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 推理原文：无毒序列（无 `\`、无孤立代理）⇒ 线上形与原文逐字相等。 */
const REASONING = "qwen round: the user wants a probe ping, call the probe tool once"

/** 探针工具：真装配（`agent.tools` 的 schema 就是它），执行只回一个串。 */
const PROBE_TOOL = {
  name: "probe_ping",
  description: "no-op probe (integration fixture)",
  parameters: { type: "object", properties: {}, additionalProperties: false },
  readonly: true,
  execute: async () => "pong",
}

/** 第 1 段（qwen 中转）：第 1 次带推理 + 工具调用，第 2 次收尾。 */
const qwenChunks = (round) => (round === 0
  ? [
      { choices: [{ delta: { reasoning_content: REASONING }, finish_reason: null }] },
      { choices: [{ delta: { tool_calls: [{ index: 0, id: "call_probe", type: "function", function: { name: "probe_ping", arguments: "{}" } }] }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  : [
      { choices: [{ delta: { content: "qwen answer" }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "stop" }] },
    ])

/** 第 2 段（deepseek 直连，思考族 required）：纯正文收尾。 */
const deepseekChunks = () => [
  { choices: [{ delta: { content: "deepseek answer" }, finish_reason: null }] },
  { choices: [{ delta: {}, finish_reason: "stop" }] },
]

/** 官方口径的回声校验（真端点对带 `tools` 的请求就这么判）：任一工具轮 assistant 的 `reasoning_content` 不是非空原文
 *  ⇒ 400「The reasoning_content in the thinking mode must be passed back」。本故事的红侧读数从这里来。 */
const echoDefectOf = (body) => {
  if (!Array.isArray(body?.tools) || body.tools.length === 0) return null
  for (const message of Array.isArray(body.messages) ? body.messages : []) {
    if (message?.role !== "assistant") continue
    if (!Array.isArray(message.tool_calls) || message.tool_calls.length === 0) continue
    if (typeof message.reasoning_content === "string" && message.reasoning_content !== "") continue
    return message
  }
  return null
}

/** 假上游：第 N 次请求按 `chunks(N)` 回放；先按官方口径校验，不合法即以 400 打回。 */
const providerStub = (chunks) => {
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
      const echoDefect = body === null ? null : echoDefectOf(body)
      const emptyDefect = body === null ? null : (Array.isArray(body.messages) ? body.messages : []).find((m) => m?.role === "assistant"
        && !(Array.isArray(m.tool_calls) && m.tool_calls.length > 0)
        && !(typeof m.content === "string" && m.content.trim() !== "")
        && !(typeof m.reasoning_content === "string" && m.reasoning_content !== "")) ?? null
      const defect = echoDefect ?? emptyDefect
      if (defect !== null) {
        rejections.push({ round, kind: echoDefect !== null ? "echo-key" : "empty-assistant", toolCalls: defect.tool_calls?.length ?? 0, reasoning: defect.reasoning_content ?? null })
        res.writeHead(400, { "content-type": "application/json" })
        res.end(JSON.stringify({ error: { message: echoDefect !== null ? "The reasoning_content in the thinking mode must be passed back to the API." : "assistant must not be empty" } }))
        return
      }
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      for (const chunk of chunks(round)) res.write(`data: ${JSON.stringify(chunk)}\n\n`)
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

const assistantToolRounds = (body) => (Array.isArray(body?.messages) ? body.messages : []).filter(
  (m) => m?.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0,
)

// ---------- 故事 72 一行 ----------

test("CLI 72-1 跨 provider 历史：来源不同的工具轮退成纯文本轮", { timeout: 60_000 }, async (t) => {
  const stubQwen = await providerStub(qwenChunks)
  const stubDeepseek = await providerStub(deepseekChunks)
  t.after(() => Promise.all([stubQwen.close(), stubDeepseek.close()]))

  const agent = createAgent({
    provider: null,
    tools: [PROBE_TOOL],
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })

  // 第 1 段：qwen 中转（中转模型本身属 deepseek 思考族 = 回声 required；它产出的工具轮带推理原文）。
  agent.provider = { name: "qwen", model: "deepseek-flash", baseURL: `http://127.0.0.1:${stubQwen.port}`, apiKey: "sk-test" }
  const first = await runAgent(agent, "ping the probe once", {}).then((v) => v, (e) => e)
  assert.equal(first, "qwen answer", `第 1 段跑完、用户读到 qwen 答复（实读：${first?.message ?? first}）`)
  assert.deepEqual(stubQwen.rejections, [], "qwen 自己那一段零 400")
  assert.equal(stubQwen.requests.length, 2, "第 1 段恰两次模型调用（工具轮 + 收尾轮）")

  // 前提不空：第 1 段第 2 次请求里那条工具轮带着推理原文（历史里确有可被隔离的异来源回声）。
  const qwenRounds = assistantToolRounds(stubQwen.requests[1])
  assert.equal(qwenRounds.length, 1, "第 1 段第 2 次请求里恰有一条工具轮 assistant（前提）")
  assert.equal(qwenRounds[0].reasoning_content, REASONING, "那条工具轮带着 qwen 给出的推理原文（前提）")

  // 第 2 段：同一个 agent 换到 deepseek 直连（同一会话、同一段历史）继续发话。
  agent.provider = { name: "deepseek", model: "deepseek-flash", baseURL: `http://127.0.0.1:${stubDeepseek.port}`, apiKey: "sk-test" }
  const second = await runAgent(agent, "continue", {}).then((v) => v, (e) => e)

  assert.equal(second, "deepseek answer", `第 2 段用户读到 deepseek 答复（实读：${second?.message ?? second}）`)
  assert.deepEqual(stubDeepseek.rejections, [], "deepseek 端一次也没有以「回声未完整传回」把请求打回（红侧：qwen 那条工具轮原样带着 tool_calls 发出去）")

  const firstDeepseekBody = stubDeepseek.requests[0]
  assert.ok(firstDeepseekBody && Array.isArray(firstDeepseekBody.messages), "第 2 段第 1 次请求体可读（前提）")
  assert.ok(Array.isArray(firstDeepseekBody.tools) && firstDeepseekBody.tools.length > 0, "该请求带真工具 schema（不带 tools 的上游不做回声校验，全绿也说明不了本故事）")

  // 判据面 = 第 2 段请求体：
  // ① 历史里的 qwen 工具轮已退成纯文本轮（请求里一条 assistant tool round 都没有）；
  // ② 没有任何 assistant 带异来源的（非空）reasoning_content；退轮留下的正文轮由 #2647 补空串——缺键才是 400。
  // ③ 同一段历史确实带过来了（qwen 那段用户消息与答复都在场）。
  assert.equal(assistantToolRounds(firstDeepseekBody).length, 0, "来源不同的 qwen 工具轮退成纯文本轮：请求里没有 assistant tool round")
  const echoBearing = firstDeepseekBody.messages.filter((m) => m?.role === "assistant" && typeof m.reasoning_content === "string" && m.reasoning_content !== "")
  assert.deepEqual(echoBearing, [], "异来源回声已隔离：没有 assistant 带非空 reasoning_content")
  const keyBearing = firstDeepseekBody.messages.filter((m) => m?.role === "assistant" && "reasoning_content" in m)
  for (const m of keyBearing) assert.equal(m.reasoning_content, "", "补上的回声是空串，不是异来源原文")
  // 本地字段不外发（设计 §5.5.3「它是仅本地字段，与 `ts` 同级，出线前剥掉」）：判据架在本档而不是只架在收口即删的批单测上——
  // 请求体里没有任何消息（含锚点副本）带 originProvider，严格 provider 的「消息级未知 key ⇒ 400」没有可达面。
  const originMarked = firstDeepseekBody.messages.filter((m) => m && typeof m === "object" && "originProvider" in m)
  assert.deepEqual(originMarked, [], "本地字段不外发：出线请求体里没有 originProvider")
  // 请求里的用户消息带着本轮注入块（副本末尾追加了块），所以按「内容包含」判，不按逐字相等判。
  const contents = firstDeepseekBody.messages.map((m) => m?.content)
  const says = (needle) => contents.some((c) => (typeof c === "string" ? c.includes(needle) : Array.isArray(c) && c.some((p) => typeof p?.text === "string" && p.text.includes(needle))))
  assert.ok(says("ping the probe once"), "同一段历史带过来了（qwen 那段的用户消息在场）")
  assert.ok(says("qwen answer"), "同一段历史带过来了（qwen 那段的答复在场）")
})
