/**
 * auto-turn-domain-lifetime.test.mjs — 集成用例 CLI 65-1 ∥ CLI 65-2（`test/RTM.md` 故事 65
 * 「自动回合的域文本只活一个请求」；机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6
 * 「自动回合域文本」；需求回指 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」）。
 *
 * 业务可观察结果（用户看到什么）：自动回合的正文不再出现「报告在上方」而上方是空的，
 * 而端 overlay（advisor ∥ consult ∥ escalate 三族的呈递纪律）在同一个 run 的第 2 个及以后请求里仍然在场。
 * 机制形 = 两格分寿：域文本承载这一轮的输入，输入本身（投递物）只活在第一个请求里；overlay 是整个 run
 * 的呈递纪律。域文本进 `turn-domain` 格、按请求清；overlay 进 `run-overlay` 格、只由起跑期写、没有清格方。
 *
 * 交互组件（全走真件）= 起跑期写入（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`，
 * 取基座的门 = 非续跑 ∧ 自动轮族；`setInject` 无条件写，续跑段落 `null`）⟷ 回合头清格
 * （`thincoder-core/agent/turn-loop.mjs` 调 `thincoder-core/agent/turn-domain-text.mjs` 的
 * `clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty`，两者只写 `turn-domain`）⟷ 本机假 OpenAI SSE 端点；
 * 进入口 = CLI 会话里一次自动回合（消化 ∥ 上行 ∥ timer）跑出第二个模型请求，以及撞帽续跑出的第二段。
 *
 * 探针：端壳 `thincoder-vscode/src/agent/setup.mjs` 在门内写回的两键，由端真实组合点
 * `thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 给出（端侧同一实现，
 * 探针不另写副本——核仓集成档引端侧源有先例，见 `test/integration/grep-process-doc-mark.test.mjs`）。
 *
 * 验证层次：判的是**请求体原文**——逐请求读端点收到的请求体。不判 A 段格内部结构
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

import { createAgent, ContinueError, runAgent } from "../../thincoder-core/agent.mjs"
import {
  AUTO_TURN_DIGEST_DOMAIN, // 消化族基座
  UPSTREAM_TURN_DOMAIN, // 上行族基座
  TIMER_TURN_DOMAIN, // timer 族基座
} from "../../thincoder-core/agent/turn-domain-text.mjs"
import { composeTurnDomain, VSC_TURN_OVERLAY } from "../../thincoder-vscode/src/agent/turn-domains.mjs"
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
      // 思考族（本夹具的模型 = deepseek-flash）的工具轮带推理原文：真服务端在思考模式下一定给；
      // 工具轮缺回声是缺陷（`docs/core/design/AGENT-LOOP.md` §5.4），夹具不模拟那一态。
      { choices: [{ delta: { reasoning_content: "queue the pending task through the task tool", tool_calls: toolCalls }, finish_reason: null }] },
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
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [{ messages: [{ role: "user", content: SEED_USER }] }],
  })
  const stub = await providerStub([TOOL_REPLY, DONE_REPLY])
  t.after(() => stub.close())
  agent.provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  return { agent, stub }
}

/** 自动回合跑一次（`autoTurn` 三族共用；上行族另带 `upstreamTurn`，timer 族另带 `timerTurn`）。
 *  每次 run 经 `runAgent` 传端壳在门内写回的两键（`turnDomainText` ∥ `turnOverlayText`），
 *  值取自真实组合点——组合点若不再返回两条、或基座串里又拼回 overlay，本档转红。 */
const endTurnKeys = (opts) => {
  const { domainText, overlayText } = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)
  assert.equal(overlayText, VSC_TURN_OVERLAY, "组合点的 overlayText 逐字等于端 overlay 常量")
  assert.equal(domainText.includes(VSC_TURN_OVERLAY), false, "基座串里不拼 overlay")
  return { turnDomainText: domainText, turnOverlayText: overlayText }
}
const autoRun = (agent, opts) => runAgent(agent, "", {}, { ...endTurnKeys(opts), ...opts })
  .then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }))

/** 请求体原文里有没有这一句话。 */
const carries = (raw, text) => String(raw).includes(text)

/** 请求体原文里这一句话出现几次（A 段块每次请求只贴一处——多份就是同一段被写了两遍）。 */
const countOf = (raw, text) => String(raw).split(text).length - 1

// ---------- 故事 65 行 65-1 ----------

test("CLI 65-1 自动回合的域文本只活一个请求、端 overlay 整个 run 在场；上行族投 0 条时第 1 个请求即不带基座", { timeout: 180_000 }, async (t) => {
  // —— ① 消化与 timer 两族：第 1 个请求带本族基座句，第 2 个请求不带；overlay 第 1 个请求恰一次、之后仍在场 ——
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
    assert.equal(countOf(stub.requests[0], VSC_TURN_OVERLAY), 1,
      `${family.name}族：第 1 个请求体里探针 overlay 句恰出现一次（拼进基座 + 另写一遍就会是两次）`)
    stub.requests.slice(1).forEach((raw, i) => {
      assert.equal(carries(raw, family.domain), false,
        `${family.name}族：第 ${i + 2} 个请求体里检索不到本族域文本基座句（修前此处为真——投递物已离场，域文本还在）`)
      assert.equal(carries(raw, VSC_TURN_OVERLAY), true,
        `${family.name}族：第 ${i + 2} 个请求体里探针 overlay 句仍在场（「run-overlay」格没有清格方）`)
    })
  }

  // —— ② 上行族、drain 投到（投到 ⇒ 第一个请求保留域文本）：第 2 个请求照旧不带基座、overlay 仍在 ——
  {
    const { agent, stub } = await session(t)
    agent._childUpstream = [{ seq: 1, from: "sub-1", kind: "ask", message: "need the decision on the format", ts: Date.now() }]
    const run = await autoRun(agent, { autoTurn: true, upstreamTurn: true })
    assert.equal(run.ok, true, `上行族正常收尾，实读：${run.error?.message ?? run.value}`)
    assert.ok(stub.requests.length >= 2, `上行族至少两个模型请求，实读 ${stub.requests.length}`)
    assert.equal(carries(stub.requests[0], UPSTREAM_TURN_DOMAIN), true, "上行族：第 1 个请求体里有本族域文本基座句（drain 投到了）")
    assert.equal(countOf(stub.requests[0], VSC_TURN_OVERLAY), 1, "上行族：第 1 个请求体里探针 overlay 句恰出现一次")
    stub.requests.slice(1).forEach((raw, i) => {
      assert.equal(carries(raw, UPSTREAM_TURN_DOMAIN), false,
        `上行族：第 ${i + 2} 个请求体里检索不到本族域文本基座句（修前此处为真）`)
    })
    stub.requests.forEach((raw, i) => {
      assert.equal(carries(raw, VSC_TURN_OVERLAY), true, `上行族：第 ${i + 1} 个请求体里探针 overlay 句仍在场`)
    })
  }

  // —— ③ 上行族、drain 投 0 条：第一个请求上域文本即不成立（判据二），overlay 不受影响 ——
  {
    const { agent, stub } = await session(t)
    const run = await autoRun(agent, { autoTurn: true, upstreamTurn: true })
    assert.equal(run.ok, true, `上行族（队列空）正常收尾，实读：${run.error?.message ?? run.value}`)
    assert.ok(stub.requests.length >= 2, `上行族（队列空）至少两个模型请求，实读 ${stub.requests.length}`)
    assert.equal(carries(stub.requests[0], UPSTREAM_TURN_DOMAIN), false,
      "drain 投 0 条 ⇒ 第 1 个请求体里没有 UPSTREAM_TURN_DOMAIN（修前此处为真：起跑期照写）")
    stub.requests.forEach((raw, i) => {
      assert.equal(carries(raw, VSC_TURN_OVERLAY), true,
        `上行族（队列空）：第 ${i + 1} 个请求体里探针 overlay 句仍在场（判据二只清「turn-domain」）`)
    })
  }
})

// ---------- 故事 65 行 65-2 ----------

test("CLI 65-2 撞帽续跑出的第二段不取消化基座、端 overlay 仍在场", { timeout: 180_000 }, async (t) => {
  const { agent, stub } = await session(t)

  // 第一段：帽值 1 ⇒ 只跑 1 个请求；判据一按段内 `turn` 判，从未清格，格内仍是基座
  const first = await autoRun(agent, { maxTurns: 1, autoTurn: true })
  assert.equal(first.ok, false, `帽值 1 的第一段以撞帽收尾，实读：${first.value}`)
  assert.ok(first.error instanceof ContinueError, `第一段抛的是撞帽 ContinueError，实读：${first.error?.name}`)
  assert.equal(stub.requests.length, 1, `第一段只发 1 个请求，实读 ${stub.requests.length}`)
  assert.equal(carries(stub.requests[0], AUTO_TURN_DIGEST_DOMAIN), true, "第一段第 1 个请求体里有消化基座")

  // 第二段：同一 agent 以 resume: true 再起一段，端逐段携带同一串 overlay（`coreOpts` 声明在续跑循环之外）
  const second = await autoRun(agent, { maxTurns: 1, autoTurn: true, resume: true })
  assert.equal(second.ok, true, `续跑段正常收尾，实读：${second.error?.message ?? second.value}`)
  const segment2 = stub.requests.slice(1)
  assert.ok(segment2.length >= 1, `续跑段至少发一个请求，实读 ${segment2.length}`)
  segment2.forEach((raw, i) => {
    assert.equal(carries(raw, AUTO_TURN_DIGEST_DOMAIN), false,
      `续跑段第 ${i + 1} 个请求体里检索不到消化基座（续跑段把 turn-domain 显式写 null；不写就会继承上一段的基座）`)
    assert.equal(carries(raw, VSC_TURN_OVERLAY), true,
      `续跑段第 ${i + 1} 个请求体里探针 overlay 句仍在场（run-overlay 无条件写）`)
  })
})
