/**
 * budget-contradiction-startup.test.mjs — 集成用例 CLI 58（`test/RTM.md` 故事 58「配置矛盾的模型：进程照常起」，
 * 行 58-1 正常 ∥ 58-2 错误）。
 *
 * 生产问题起例：一条真实会话启动即退——provider 的 `maxTokens` 不小于模型窗口（现场形 = 未登记模型名落在回落
 * 规格上 + 显式 `maxTokens: 262144`），派生链无解。改前：装载期抛，用户进不去 UI，也改不了配置。
 * 改后：进程起得来、告警点名 window ∥ reserve ∥ 差值，首条发送仍被可读的配置拒绝挡下。
 *
 * 机制正文 = `docs/core/design/CONTEXT-COMPACTION.md` §2.4（派生不成立：响一声、夹住、放行）
 *          ∥ `docs/core/design/MODEL-SPECS.md` §3（回落规格 256K）。
 * 交互组件 = 装载期派生（`thincoder-core/window-policy.mjs` 的 `budgetOf`）⟷ run 装配预判 ∥ 发送前守卫
 * （`thincoder-core/agent/run-stages.mjs` 的 `preflightWindowFit` ∥ `enforceContextFit`）⟷ 状态行读数
 * （`thincoder-cli/src/tui/render-loop.mjs` 的 `ctxCacheOf`）；发送面 = 本机假 OpenAI SSE 端点（零外网）。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdtempSync, existsSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { _setLogsDirForTest, _resetLogsDirForTest, todayLogPath } from "../../thincoder-core/log.mjs"
import { ctxCacheOf } from "../../thincoder-cli/src/tui/render-loop.mjs"

/** 本机假 OpenAI SSE 端点：任何请求都回一段正文（58-2 里一次也不该被敲到）。 */
async function stubServer() {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (c) => (raw += c))
    req.on("end", () => {
      requests.push({ url: req.url, body: raw.slice(0, 200) })
      res.writeHead(200, { "content-type": "text/event-stream" })
      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: "handled" }, finish_reason: null }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }] })}\n\n`)
      res.end("data: [DONE]\n\n")
    })
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  return { port: server.address().port, requests, close: () => new Promise((d) => server.close(d)) }
}

/** 现场形：未登记模型名（回落规格 262,144）+ 显式 `maxTokens`。 */
const providerOf = (port, maxTokens) => ({
  name: "contradiction", model: "unlisted-model-x", maxTokens,
  baseURL: `http://127.0.0.1:${port}`, apiKey: "sk-test",
})

/** 状态行读到的压缩线（端侧读数面 = `ctxCacheOf`，零自算式）；夹住态上 = 地板 1 ⇒ 越线告警恒亮。 */
const startedThreshold = (agent) => ctxCacheOf(agent, null).threshold

/** 核日志里 `budget:contradiction` 的行数（读数面 = 日志文件本身）。 */
const contradictionLines = () => {
  const p = todayLogPath()
  return existsSync(p) ? readFileSync(p, "utf8").split("\n").filter((l) => l.includes('"ev":"budget:contradiction"')) : []
}

test("CLI 58-1 回落窗下同一份输出预留照样发得出请求（进程起、请求出、零矛盾）", { timeout: 120_000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "budget-contradiction-ok-"))
  const logs = mkdtempSync(join(tmpdir(), "budget-contradiction-ok-logs-"))
  t.after(() => { _resetLogsDirForTest(); removeTempDirBestEffort(cwd); removeTempDirBestEffort(logs) })
  _setLogsDirForTest(logs)
  const stub = await stubServer()
  t.after(() => stub.close())

  // 回落窗 262,144 + 常见输出预留 131,072：改前（128K 回落窗）这一份预留算出负的输入窗口，一条请求都发不出
  const agent = createAgent({
    provider: providerOf(stub.port, 131_072), tools: [],
    config: { agent: {}, traces: { enabled: false } }, cwd, history: [],
  })
  const answer = await runAgent(agent, "hello there", {}, {})
  assert.equal(answer, "handled", "用户拿到答复")
  assert.ok(stub.requests.length >= 1, "请求真的发到了端点")
  assert.deepEqual(contradictionLines(), [], "正常档不响矛盾")
  const pending = agent._pendingInject.filter((m) => String(m.content).startsWith("[System reminder: budget contradiction"))
  assert.deepEqual(pending, [], "B 段提醒不出现")
  // 状态行读到的两条线仍分离（同一次读数带出；判据在核内）
  const cache = ctxCacheOf(agent, null)
  assert.equal(cache.threshold, 98_304, "压缩线 = min(limit 131,072 − floor(0.25 × limit) 32,768, 窗口六成 157,286) = 98,304")
})

test("CLI 58-2 配置矛盾：进程照常起、告警点名三数、首条发送被可读的配置拒绝", { timeout: 120_000 }, async (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "budget-contradiction-bad-"))
  const logs = mkdtempSync(join(tmpdir(), "budget-contradiction-bad-logs-"))
  t.after(() => { _resetLogsDirForTest(); removeTempDirBestEffort(cwd); removeTempDirBestEffort(logs) })
  _setLogsDirForTest(logs)
  const stub = await stubServer()
  t.after(() => stub.close())

  const agent = createAgent({
    provider: providerOf(stub.port, 262_144), tools: [],
    config: { agent: {}, traces: { enabled: false } }, cwd, history: [],
  })

  // ① 装载期 + 首条发送（走真入口 `runAgent`）：装配照常完成、响一声、首条发送被拒
  let err = null
  try { await runAgent(agent, "hello there", {}, {}) } catch (e) { err = e }
  assert.ok(err, "首条发送被拒（矛盾未解前该渠道一条请求都不发）")
  assert.equal(agent._runSeq, 1, "装配真的跑完了（run 标识 +1）——改前这里就抛，用户见不到 UI")
  // 响一声的核日志面（B 段提醒文本由单测档判——核在回合收尾清空 `_pendingInject`，集成面只能读日志）
  const lines = contradictionLines()
  assert.equal(lines.length, 1, "同一条矛盾只响一次（核日志一行）")
  assert.ok(lines[0].includes("\"window\":262144"), "日志带 window")
  assert.ok(lines[0].includes("\"reserve\":262144"), "日志带 reserve")
  assert.ok(lines[0].includes("\"delta\":0"), "日志带差值")

  // ② 拒发报文：点三个数与三条出路，不把配置矛盾说成会话内容问题
  assert.equal(err.kind, "context_overflow", "同一种条件一个 kind（端侧不必多认一类）")
  assert.equal(err.reason, "budget_contradiction", "报的是矛盾，不是固定开销、不是会话内容")
  assert.notEqual(err.reason, "overhead_exceeds_limit")
  assert.ok(err.message.includes("262144"), "报文点 window")
  assert.ok(err.message.includes("reserve 262144"), "报文点 reserve")
  assert.ok(!/reduce the conversation|compact or prune/.test(err.message), "不指向会话内容的出路")
  assert.deepEqual(stub.requests, [], "零出网：一条请求都没发")
  assert.equal(startedThreshold(agent), 1, "压缩线夹到地板（状态行越线告警因此恒亮）")
})