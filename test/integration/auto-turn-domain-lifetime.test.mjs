/**
 * auto-turn-domain-lifetime.test.mjs — 集成用例 CLI 65-1（`test/RTM.md` 故事 65「自动回合的域文本只活一个请求」；
 * 机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」；
 * 需求回指 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」）。
 *
 * 业务可观察结果（用户看到什么）：自动回合的正文不再出现「报告在上方」而上方是空的。
 * 机制形 = 域文本承载这一轮的输入，而输入本身（投递物）只活在第一个请求里：投递物进 B 段、第一个请求之后
 * 就离场，域文本进 A 段格、整 run 每个请求都在场。三族（消化 ∥ 上行 ∥ timer）从第二个请求起都必须清掉它。
 *
 * 交互组件（全走真件）= 起跑期写入（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`）
 * ⟷ 回合头清格（`thincoder-core/agent/turn-loop.mjs` 调 `thincoder-core/agent/turn-domain-text.mjs` 的
 * `clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty`）⟷ 本机假 OpenAI SSE 端点；
 * 进入口 = CLI 会话里一次自动回合（消化 ∥ 上行 ∥ timer）跑出第二个模型请求。
 *
 * 验证层次：判的是**请求体原文**——三族各一次 run，逐请求读端点收到的请求体。不判 A 段格内部结构
 * （那是本批单元用例的面），两层不重复断言。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/auto-turn-domain-lifetime.test.mjs`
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
import {
  AUTO_TURN_DIGEST_DOMAIN, // 消化族基座
  UPSTREAM_TURN_DOMAIN, // 上行族基座
  TIMER_TURN_DOMAIN, // timer 族基座
} from "../../thincoder-core/agent/turn-domain-text.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "turn-domain-lifetime-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "turn-domain-lifetime-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 种子用户历史：A 段块贴在**最后一条用户消息的副本**上（`thincoder-core/context-push.mjs` 的
 *  `assembleRequestMessages`）；自动回合不推新的用户消息（`prepareRun` 的 `if (!resume)` 支），
 *  所以没有种子历史时域文本没有锚点可贴，三族都测不到——这一条是夹具的必要条件，不是装饰。 */
const SEED_USER = "seed user message — give me a hand with the report"

/** 第一个请求的模型响应：一次 `task` 工具调用（`task` 是内置工具，夹具不注册任何自定义工具）。 */
const TOOL_REPLY = { tool: true }

/** 第二个请求的模型响应：纯正文收尾（零工具调用即收束本 run）。 */
const DONE_REPLY = { content: "carry on with the in-flight work" }

const sseChunks = (reply) => {
  if (reply.tool) {
    const toolCalls = [{
      index: 0,
      id: "call_task_1",
      type: "function",
      function: { name: "task", arguments: JSON.stringify({ items: [{ title: "接着做在办的事", status: "pending" }] }) },
    }]
    return [
      { choices: [{ delta: { tool_calls: toolCalls }, finish_reason: null }] },
      { choices: [{ delta: {}, finish_reason: "tool_calls" }] },
    ]
  }
  return [
    { choices: [{ delta: { content: reply.content ?? "" }, finish_reason: null }] },
    { choices: [{ delta: {}, finish_reason: "stop" }] },
  ]
}

/** 假 OpenAI SSE 端点：第 N 次请求按 `script[N]` 回放（越界取末项），并把请求体原文留档。 */
const providerStub = (script) => {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      const turn = requests.length
      requests.push(raw)
      const reply = script[Math.min(turn, script.length - 1)]
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" })
      for (const chunk of sseChunks(reply)) res.write(`data: ${JSON.stringify(chunk)}\n\n`)
      res.write("data: [DONE]\n\n")
      res.end()
    })
  })
  return new Promise((done) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address()
      done({
        port,
        requests,
        close: () => new Promise((finish) => { server.closeAllConnections?.(); server.close(() => finish()) }),
      })
    })
  })
}

/** 一次自动回合会话：真 `createAgent` + 种子用户历史 + 本机假端点。 */
async function session(t) {
  const agent = createAgent({
    provider: null,
    tools: [],
    config: { agent: { maxTurns: 10 }, traces: { enabled: false } },
    cwd,
    history: [{ messages: [{ role: "user", content: SEED_USER }] }],
  })
  const stub = await providerStub([TOOL_REPLY, DONE_REPLY])
  t.after(() => stub.close())
  agent.provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  return { agent, stub }
}

/** 自动回合跑一次（`autoTurn` 三族共用；上行族另带 `upstreamTurn`，timer 族另带 `timerTurn`）。 */
const autoRun = (agent, opts) => runAgent(agent, "", {}, opts)
  .then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }))

/** 请求体原文里有没有这一族基座的那句话。 */
const carries = (raw, domain) => String(raw).includes(domain)

// ---------- 故事 65 行 65-1 ----------

test("CLI 65-1 自动回合的域文本只活一个请求：第 2 个请求起三族都不带，上行族投 0 条时第 1 个请求即不带", { timeout: 180_000 }, async (t) => {
  // —— ① 消化与 timer 两族：第 1 个请求带本族基座句，第 2 个请求不带 ——
  const families = [
    { name: "消化", opts: { autoTurn: true }, domain: AUTO_TURN_DIGEST_DOMAIN },
    { name: "timer", opts: { autoTurn: true, timerTurn: true }, domain: TIMER_TURN_DOMAIN },
  ]

  for (const family of families) {
    const { agent, stub } = await session(t)
    const run = await autoRun(agent, family.opts)
    assert.equal(run.ok, true, `${family.name}族：自动回合正常收尾，实读：${run.error?.message ?? run.value}`)
    assert.ok(stub.requests.length >= 2,
      `${family.name}族：至少两个模型请求（工具轮 + 收尾轮），实读 ${stub.requests.length}`)
    assert.equal(carries(stub.requests[0], family.domain), true,
      `${family.name}族：第 1 个请求体里有本族域文本基座句`)
    stub.requests.slice(1).forEach((raw, i) => {
      assert.equal(carries(raw, family.domain), false,
        `${family.name}族：第 ${i + 2} 个请求体里检索不到本族域文本基座句（修前此处为真——投递物已离场，域文本还在）`)
    })
  }

  // —— ② 上行族、drain 投到（投到 ⇒ 第一个请求保留域文本）：第 2 个请求照旧不带 ——
  {
    const { agent, stub } = await session(t)
    agent._childUpstream = [{ seq: 1, from: "sub-1", kind: "ask", message: "need the decision on the format", ts: Date.now() }]
    const run = await autoRun(agent, { autoTurn: true, upstreamTurn: true })
    assert.equal(run.ok, true, `上行族正常收尾，实读：${run.error?.message ?? run.value}`)
    assert.ok(stub.requests.length >= 2, `上行族至少两个模型请求，实读 ${stub.requests.length}`)
    assert.equal(carries(stub.requests[0], UPSTREAM_TURN_DOMAIN), true, "上行族：第 1 个请求体里有本族域文本基座句（drain 投到了）")
    stub.requests.slice(1).forEach((raw, i) => {
      assert.equal(carries(raw, UPSTREAM_TURN_DOMAIN), false,
        `上行族：第 ${i + 2} 个请求体里检索不到本族域文本基座句（修前此处为真）`)
    })
  }

  // —— ③ 上行族、drain 投 0 条：第一个请求上域文本即不成立（判据二） ——
  {
    const { agent, stub } = await session(t)
    const run = await autoRun(agent, { autoTurn: true, upstreamTurn: true })
    assert.equal(run.ok, true, `上行族（队列空）正常收尾，实读：${run.error?.message ?? run.value}`)
    assert.ok(stub.requests.length >= 2, `上行族（队列空）至少两个模型请求，实读 ${stub.requests.length}`)
    assert.equal(carries(stub.requests[0], UPSTREAM_TURN_DOMAIN), false,
      "drain 投 0 条 ⇒ 第 1 个请求体里没有 UPSTREAM_TURN_DOMAIN（修前此处为真：起跑期照写）")
  }
})