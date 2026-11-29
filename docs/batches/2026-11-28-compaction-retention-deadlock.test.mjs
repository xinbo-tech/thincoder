import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../../test/teardown.mjs"
import { createAgent } from "../../thincoder-core/agent.mjs"
import { compressIfNeeded } from "../../thincoder-core/context.mjs"
import { flattenHistory } from "../../thincoder-core/context-push.mjs"
import { contextUsage, tailBudgetTokens } from "../../thincoder-core/token-window.mjs"
import { ASCII_CHARS_PER_TOKEN } from "../../thincoder-core/provider/rate.mjs"

const asciiTokens = (n) => "a".repeat(n * ASCII_CHARS_PER_TOKEN)

function startSummaryStub(summaryText = "SUMMARY: compacted earlier steps.") {
  let calls = 0
  const server = createServer((req, res) => {
    req.resume()
    req.on("end", () => {
      calls += 1
      res.writeHead(200, { "content-type": "text/event-stream" })
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: summaryText }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.end("data: [DONE]\n\n")
    })
  })
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({
      port: server.address().port,
      get calls() { return calls },
      close: () => new Promise((done) => { server.closeAllConnections?.(); server.close(done) }),
    }))
  })
}

function makeToolTurn(userText, toolPairs, tokensPerTool) {
  const messages = [{ role: "user", content: userText }]
  for (let i = 0; i < toolPairs; i++) {
    const id = `call_${userText.slice(0, 6)}_${i}`
    messages.push({
      role: "assistant",
      content: null,
      reasoning_content: `step ${i}`,
      tool_calls: [{ id, type: "function", function: { name: "read", arguments: JSON.stringify({ path: `f${i}.mjs` }) } }],
    })
    messages.push({ role: "tool", tool_call_id: id, content: asciiTokens(tokensPerTool) })
  }
  return { messages }
}

test("压缩回归：keepToolTurns=2 在 2 轮长任务与 3 轮超载保留窗下不再锁死压缩，且正常多轮仍保护保留窗", async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "compact-retention-fix-"))
  t.after(() => removeTempDirBestEffort(cwd))
  const stub = await startSummaryStub()
  t.after(() => stub.close())

  const makeAgent = (history, { keepToolTurns = 2, compactThreshold = 0 } = {}) => createAgent({
    provider: { model: "deepseek-v4.1-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" },
    tools: [],
    config: { agent: { keepToolTurns, compactThreshold, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history,
  })

  // 1. 复现 slot 97 现场：keepToolTurns=2 且 history.length === 2（单轮长工具链超过 314,572）
  {
    const agent = makeAgent([
      makeToolTurn("turn0", 30, 4000),
      makeToolTurn("turn1", 60, 4000),
    ])
    const before = contextUsage(agent, {}).total
    assert.ok(before > 314_572, `前提：2 轮长任务应超压缩线，实为 ${before}`)
    const compacted = await compressIfNeeded(agent, 314_572, {}, {})
    assert.equal(compacted, true, "history.length === keepToolTurns=2 时必须能放宽保留窗并触发压缩")
    const after = contextUsage(agent, {}).total
    assert.ok(after < 314_572, `压后应显著落回压缩线以下，实为 ${after}`)
    assert.equal(agent._lastCompressInfo?.mode, "summary", "应走 LLM 摘要压缩")
  }

  // 2. 3 轮场景：第 0 轮很小，第 1~2 轮保留窗自身超 314,572 ⇒ 放宽保留窗压回线下
  {
    const agent = makeAgent([
      { messages: [{ role: "user", content: "hi" }, { role: "assistant", content: "hello" }] },
      makeToolTurn("turn1", 40, 4500),
      makeToolTurn("turn2", 45, 4500),
    ])
    const before = contextUsage(agent, {}).total
    assert.ok(before > 314_572, `前提：3 轮场景应超线，实为 ${before}`)
    const compacted = await compressIfNeeded(agent, 314_572, {}, {})
    assert.equal(compacted, true, "保留窗自身超载时不得被可达性门永久锁死")
    assert.ok(contextUsage(agent, {}).total < 314_572, "压后应落回压缩线以下")
  }

  // 3. 正常多轮场景：前面 8 轮长正文（非 tool 输出，不走 prune 提前退出）、最近 2 轮保留窗很小 ⇒ 走 LLM 摘要且 100% 保护最近 2 轮
  {
    const history = []
    for (let i = 0; i < 8; i++) {
      history.push({
        messages: [
          { role: "user", content: `old-question-${i}` },
          { role: "assistant", content: asciiTokens(45_000) },
        ],
      })
    }
    history.push(makeToolTurn("recentA", 2, 500))
    history.push(makeToolTurn("recentB", 2, 500))
    const agent = makeAgent(history)
    const compacted = await compressIfNeeded(agent, 314_572, {}, {})
    assert.equal(compacted, true, "正常多轮超线应触发 LLM 摘要压缩")
    const flatAfter = flattenHistory(agent.history)
    assert.ok(flatAfter.some((m) => m.content === "recentA"), "保留窗倒数第 2 轮应完整保留")
    assert.ok(flatAfter.some((m) => m.content === "recentB"), "保留窗最新轮应完整保留")
    assert.ok(flatAfter.some((m) => m.role === "tool" && String(m.tool_call_id).includes("recent")), "保留窗工具结果原文应完整保留")
  }

  // 4. 显式 compactThreshold 低于自动线：tailBudgetTokens 跟随显式线收紧尾部并准时压缩
  {
    const history = Array.from({ length: 16 }, (_, i) => ({
      messages: [
        { role: "user", content: `q-${i}` },
        { role: "assistant", content: asciiTokens(8_000) },
      ],
    }))
    // 16 轮 × 8K = 128K 对话 + 65K systemPrompt = 193K > 显式线 120K；
    // 未按显式线收紧时 keepTail=12 条（6 轮 = 48K）+ 65K + 1K = 114K，若每条 10K 则未收紧尾 = 60K + 65K + 1K = 126K > 120K 会被可达性门拦截
    for (const turn of history) turn.messages[1].content = asciiTokens(10_000)
    const agent = makeAgent(history, { keepToolTurns: 2, compactThreshold: 120_000 })
    assert.ok(
      tailBudgetTokens(agent.provider, 65_000, 1, 120_000) < tailBudgetTokens(agent.provider, 65_000, 1),
      "tailBudgetTokens 传入显式 thresholdOverride 时应按显式线收紧尾预算",
    )
    const compacted = await compressIfNeeded(agent, 120_000, {}, { systemPrompt: asciiTokens(65_000) })
    assert.equal(compacted, true, "显式较低 compactThreshold 应按显式线收紧尾部并准时触发压缩")
    assert.ok(
      contextUsage(agent, { systemPrompt: asciiTokens(65_000) }).total <= 120_000,
      `压后应落回显式线 120000 以下，实为 ${contextUsage(agent, { systemPrompt: asciiTokens(65_000) }).total}`,
    )
  }

  // 5. 单轮单条巨消息且 keepToolTurns=1：无中段时 shrinkOversized 放宽保留窗截断，不死锁
  {
    const agent = makeAgent([{ messages: [{ role: "user", content: asciiTokens(20_000) }] }], { keepToolTurns: 1 })
    const compacted = await compressIfNeeded(agent, 5_000, {}, {})
    assert.equal(compacted, true, "单轮巨消息即使在保留窗内也应触发 shrinkOversized 兜底")
    assert.match(String(flattenHistory(agent.history)[0]?.content ?? ""), /chars truncated/)
  }

  // 6. 固定开销本身超线（CLI 11-6 保护）：即使放宽保留窗，可达性门仍拦截、零摘要请求
  {
    const callsBefore = stub.calls
    const agent = makeAgent([
      makeToolTurn("tiny0", 1, 20),
      makeToolTurn("tiny1", 1, 20),
    ], { keepToolTurns: 2 })
    const compacted = await compressIfNeeded(agent, 50_000, {}, { systemPrompt: asciiTokens(60_000) })
    assert.equal(compacted, false, "固定开销单独超线时可达性门仍应拦截")
    assert.equal(stub.calls, callsBefore, "固定开销超线不得白发摘要请求")
  }
})
