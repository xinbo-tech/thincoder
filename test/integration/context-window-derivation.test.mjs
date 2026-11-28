/**
 * context-window-derivation.test.mjs — 集成用例 16-2 与 68（`test/RTM.md` CLI 端故事 16「状态行百分比与压缩判据同尺」行 16-2、
 * 故事 68「压缩线随窗口不降、输出预留封顶在『窗口 − 压缩线』、tiny 档窗口不封顶」）。
 * 机制正文 = `docs/core/design/CONTEXT-COMPACTION.md` §2.2（派生链）∥ §2.5（显示与判定同基准）。
 *
 * 业务入口 = 用户在 TUI 把 `providers[].context` 从 1024 改成 320（K 单位 ⇒ 窗口 327,680），再发一条消息。
 * 业务可观察结果：不出现 `context overflow`；状态行百分比的分母是 262,144（可填量）而不是 327,680（窗口），
 * 越过 196,608（= 六成窗口的压缩线）时告警亮起，而请求仍发得出去（硬上限与压线之间还剩 65,536）。
 *
 * 交互组件（全走真件）：`policyBudget`（派生链）→ CLI 渲染缓存 `ctxCacheOf` → 状态行渲染（`renderStatus`）；
 * 发送面 = 本机假 OpenAI SSE 端点（零外网、零付费、零 `globalThis.fetch` 桩）。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { policyBudget } from "../../thincoder-core/config.mjs"
import { contextReading, tokenRatioOf } from "../../thincoder-core/token-window.mjs"
import { ctxCacheOf } from "../../thincoder-cli/src/tui/render-loop.mjs"
import { renderStatus } from "../../thincoder-cli/src/tui/status-line.mjs"
import { C } from "../../thincoder-cli/src/tui/ansi.mjs"

/** 状态行最小状态夹具（渲染只读这些位——与 `context-percent-calibrated.test.mjs` 同形，本档自持）。 */
const statusState = (ctxCache) => ({
  input: [],
  scroll: 0,
  processing: false,
  status: "Ready",
  permission: null,
  question: null,
  picker: null,
  wizard: null,
  teamAsk: null,
  secretPrompt: null,
  tasks: [],
  currentTool: null,
  pendingInput: [],
  attentionAwaiting: false,
  tokens: { prompt: 0, completion: 0, cacheHit: 0, cacheMiss: 0, reasoningTokens: 0 },
  ctxCache,
})

/** 一笔 ≈ `tokens` 的 ASCII 载荷（估算式 = 3 ASCII 字符 / token）。 */
const ascii = (tokens) => "x".repeat(tokens * 3)

/** 本机假 OpenAI SSE 端点：压缩请求回摘要，回合请求回正文。 */
async function stubServer() {
  const requests = []
  const SUMMARIZE_SIG = "The conversation above is our work log so far"
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (c) => (raw += c))
    req.on("end", () => {
      let body = null
      try { body = JSON.parse(raw) } catch { body = null }
      const compress = String(body?.messages?.at(-1)?.content ?? "").startsWith(SUMMARIZE_SIG)
      requests.push({ compress, status: 200 })
      res.writeHead(200, { "content-type": "text/event-stream" })
      const content = compress ? "SUMMARY: earlier work compressed." : "handled"
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.end("data: [DONE]\n\n")
    })
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  return { port: server.address().port, requests, close: () => new Promise((d) => server.close(d)) }
}

test("CLI 16-2 把小窗口设小后，压缩线 = 六成窗口、状态行百分比以可填量为分母", { timeout: 120_000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "ctx-window-derivation-"))
  t.after(() => removeTempDirBestEffort(cwd))
  const stub = await stubServer()
  t.after(() => stub.close())

  // ① 用户的原配置：1024K 窗的模型（档位不参与窗口，有效窗口恒等于模型窗口）
  const provider = { model: "deepseek-flash", modelContext: { "deepseek-flash": 1024 }, baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  const agent = createAgent({ provider, tools: [], config: { agent: { planningNextMoves: false }, traces: { enabled: false } }, cwd, history: [] })
  const wide = policyBudget(agent.provider)
  assert.equal(wide.window, 1_048_576, "改前窗口 = 1024K")

  // ② 用户在 TUI 把 `providers[].context` 改成 320（K 单位 ⇒ 327,680），下一次装配即生效
  provider.modelContext = { "deepseek-flash": 320 }
  const budget = policyBudget(agent.provider)
  assert.equal(budget.window, 327_680, "320K 窗口按 K 单位展开")
  assert.equal(budget.limit, 262_144, "硬上限 = 窗口 − 服务端默认输出预留 65,536")
  assert.equal(budget.threshold, 196_608, "压缩线 = floor(0.6 × 窗口 327,680) ⇒ 单支，不与 limit 取 min")
  assert.equal(budget.limit - budget.threshold, 65_536, "硬上限在压缩线之后 65,536")

  // ③ 用户手上有一段越过压缩线、仍在硬上限之内的历史（230,000 token）：状态行此刻应当告警
  // 机读线按轮嵌套（外层每元素一轮）；本条夹具没有跑过 run ⇒ _ctxBasis 缺位、extras 空。
  // 大段落在**保留窗之外**的轮次（保留窗 = 最后两轮）——窗内的消息按 §1.1 一条不改。
  agent.history = [
    { messages: [{ role: "user", content: ascii(230_000) }] },
    { messages: [{ role: "user", content: "u2" }, { role: "assistant", content: "a2" }] },
    { messages: [{ role: "user", content: "u3" }, { role: "assistant", content: "a3" }] },
  ]
  const cache = ctxCacheOf(agent, null)
  const reading = contextReading(agent, {})
  assert.equal(cache.threshold, 196_608, "状态行拿得到同一条压缩线（同一次读数带出）")
  assert.ok(reading.tokens >= 196_608, `夹具前提：越过压缩线（${reading.tokens} ≥ 196608）`)
  assert.ok(reading.tokens <= 262_144, `夹具前提：仍在硬上限之内（${reading.tokens} ≤ 262144）`)
  // 分母 = 可填量：与「窗口作分母」是两个不同的数，这一条正是本批改的那一格
  assert.equal(reading.pct, Math.round((reading.tokens / 262_144) * 100), "百分比分母是 limit")
  assert.notEqual(reading.pct, Math.round((reading.tokens / 327_680) * 100), "改前用窗口作分母 ⇒ 本条红")
  assert.equal(cache.pct, reading.pct, "缓存读数与核读数同值（端侧零自算式）")

  // 告警判据 = 越过压缩线（不是魔数 80%）：本夹具 88% 亮，70% 不亮——两个读数都在，判据只认 tokens
  const warned = renderStatus(statusState(cache), agent, 120, [])
  assert.ok(warned.includes(`context ${cache.pct}%`), `状态行显示出百分比：${cache.pct}%`)
  assert.ok(warned.includes(`${C.warn}context ${cache.pct}%`), "越过压缩线 ⇒ 该段带告警色")

  // ④ 用户照常发一条消息：不出现 context overflow，请求发得出去
  const answer = await runAgent(agent, "continue", {}, {})
  assert.equal(answer, "handled", "用户拿到答复（不是越窗错误）")
  assert.ok(stub.requests.every((r) => r.status === 200), "零 400")
  assert.ok(stub.requests.some((r) => !r.compress), "回合请求确实发出")
  assert.ok(stub.requests.some((r) => r.compress), "越过压缩线 ⇒ 安全点先压一次再发")
  const sent = cacheFetchGuard(agent)
  assert.ok(sent <= budget.limit, `压后的请求落在硬上限内（${sent} ≤ ${budget.limit}）`)
})

test("CLI 68 压缩线随窗口不降、输出预留封顶在「窗口 − 压缩线」、tiny 档窗口不封顶", { timeout: 120_000 }, async (t) => {
  /** 同一模型、不同窗宽（K 单位）；可选地换输出预留（`maxTokens` = explicit 档）。 */
  const at = (k, maxTokens) => {
    const provider = { model: "deepseek-flash", modelContext: { "deepseek-flash": k } }
    if (maxTokens) provider.maxTokens = maxTokens
    return policyBudget(provider)
  }

  // ① 单调：窗口逐档放大，limit 与压缩线都不下降；压缩线始终不高于 limit（`reserve = window − threshold` 那条窗口上取等）
  let prev = null
  for (const k of [128, 160, 200, 256, 272, 320, 512, 1024]) {
    const b = at(k)
    assert.ok(b.threshold <= b.limit, `K ${k}：压缩线 ${b.threshold} 不得高于 limit ${b.limit}`)
    if (prev) {
      assert.ok(b.limit >= prev.limit, `K ${k}：limit 不得下降（${b.limit} vs ${prev.limit}）`)
      assert.ok(b.threshold >= prev.threshold, `K ${k}：压缩线不得下降（${b.threshold} vs ${prev.threshold}）`)
    }
    prev = b
  }

  // ② 压缩线 = max(96,000, floor(0.6 × window))。128K 窗上比例臂先到（76,800），绝对下限接管 ⇒ 压缩线贴住 limit。
  const small = at(128)
  assert.equal(small.window, 131_072, `夹具前提：小窗口 = ${small.window}`)
  assert.equal(small.threshold, 96_000, "小窗口：压缩线 = max(96,000, floor(0.6 × 131,072)) = 96,000")
  assert.equal(small.limit, 96_000, "小窗口：limit = window − 封顶预留(35,072) = 96,000，压缩线贴住它")

  // ③ 长窗口上 outputReserve = 65,536（服务端默认），limit = window − 65,536，压缩线 = floor(0.6 × window)
  const capped = at(272)
  assert.equal(capped.limit, 212_992, `夹具前提：limit = ${capped.limit}`)
  assert.equal(capped.threshold, 167_116, "压缩线 = floor(0.6 × 278,528)")

  // ④ 压缩线不按输出预留分工：同一个窗口、不同 reserve，threshold 都是 floor(0.6 × window)
  const byRatio = at(320) // reserve = min(65,536, floor(0.4 × 327,680) = 131,072) = 65,536
  const byHeadroom = at(320, 100_000) // reserve = min(100,000, 131,072) = 100,000
  assert.equal(byRatio.window, byHeadroom.window, "两例同一个窗口（327,680）")
  assert.equal(byRatio.threshold, 196_608, "默认预留：压缩线 = floor(0.6 × 327,680)")
  assert.equal(byHeadroom.threshold, 196_608, "换大输出预留：压缩线仍是 floor(0.6 × 327,680)，与预留无关")

  // ⑤ tiny 档不封顶：三档读同一个有效窗口（模型窗口），分母与压缩线都不随档变
  const cwd = mkdtempSync(join(tmpdir(), "ctx-line-monotonic-"))
  t.after(() => removeTempDirBestEffort(cwd))
  const provider = { model: "deepseek-flash", modelContext: { "deepseek-flash": 1024 } }
  for (const mode of ["tiny", "normal", "engineering"]) {
    const agent = createAgent({ provider, tools: [], config: { agent: { mode, planningNextMoves: false }, traces: { enabled: false } }, cwd, history: [] })
    const cache = ctxCacheOf(agent, null)
    assert.equal(cache.window, 1_048_576, `${mode} 档：有效窗口 = 模型窗口（tiny 不再压到 262,144）`)
    assert.equal(cache.limit, 983_040, `${mode} 档：分母 = 模型窗口 − 输出预留`)
    assert.equal(cache.threshold, 629_145, `${mode} 档：压缩线 = floor(0.6 × 1,048,576)`)
  }
})

/** 压后那一段历史按核口径的规模（实测优先；`contextReading` 的单源读数即发送面的量）。 */
function cacheFetchGuard(agent) {
  return contextReading(agent, agent?._ctxBasis?.overhead ?? {}).tokens
}
