/**
 * digest-empty-round.test.mjs — 集成用例档：RTM 故事 18「一条后台报告只投递一次，到期升级」
 * （`test/RTM.md` 行 CLI 18；用例 18-1 ∥ 18-2 ∥ 18-3；机制权威 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`
 * §8.3 升级 / §9.1 规则 / §9.3 回退与退出；需求回指 = `docs/core/requirements/AGENT-LOOP.md` §4.3）。
 *
 * 业务可观察结果：一条后台报告在会话里出现一次之后**不再被注入**；连续几个空消化轮里它既不丢也不提醒；
 * 升级有两个触发时机、取先到者——积满上限，或会话退出悬挂态时仍未签收——升级那一刻正文再出现一次
 * （终局披露）+ 一条 UNSETTLED 提醒，此后零自动投递。
 * 18-2 钉的是同一件事的边界：模型明写「本轮未处理」（`deferred`）与沉默同判——只计一个未签收轮、
 * 不换第二次投递，积满上限照旧升级（内容靠终局披露回会话，不靠重投）。会话退出时的 idle 清场不把它当残余：
 * 它已经投递过一次，退出路径上不再投一次、也不离容器——账务面不能提前终结。
 * 修前：空回合被记成「读了却没签收」⇒ 每个空回合再推一遍（正文 3 次）、第 3 轮即升级；
 * 而 `deferred` 被记成「已处理」⇒ 第 1 轮就销账，永远走不到升级。
 *
 * 驱动 = 真会话链路（`createAgent` + `runAgent`，一次 `runAgent` = CLI 里一个消化轮）；模型侧 = 本机假
 * OpenAI SSE 端点（先例 = `test/integration/empty-response-retry.test.mjs` 的空响应重试桩）——零外网、零 `fetch` 全局桩。
 * 空回合的现实形 = 恒空提供端（`thincoder-core/agent/completion.mjs` 的空响应重试支：空响应重试两次后抛
 * `LLM returned empty response` ⇒ 该 run 零非空正文 ⇒ `output == null`）。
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
import { DA_MISS_LIMIT, unsettledCount } from "../../thincoder-core/agent/digest-account.mjs"
import { finishSuspension, startSuspension } from "../../thincoder-core/agent/suspension.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "digest-deliver-once-int-"))
const logsDir = mkdtempSync(join(tmpdir(), "digest-deliver-once-int-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 报告正文的可检索标记（断言「正文在会话流里出现几次」= 投递了几次）。 */
const MARK = "background-report-marker-9c1e"

/** 对照侧条目的标记——**不与 `MARK` 共用**：`injections()` 数的是 `MARK`，共用会让残余注入多算一次。 */
const CONTRAST_MARK = "contrast-report-marker-4f7a"

/** 空响应（零正文、零工具调用）⇒ `completion.mjs` 的空响应重试支；连三次即抛。 */
const EMPTY = {}

const sseChunks = (reply) => [
  { choices: [{ delta: { content: reply.content ?? "" }, finish_reason: null }] },
  { choices: [{ delta: {}, finish_reason: "stop" }] },
]

/** 假 OpenAI SSE 端点：每次请求的回复由 `replyFor(state)` 实时决定（不按请求序数猜——轮数会随重试漂移）。 */
const providerStub = (state) => {
  const requests = []
  const server = createServer((req, res) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => {
      requests.push(raw)
      const reply = state.content === null ? EMPTY : { content: state.content }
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

/** 会话夹具：真 `createAgent` + 本机假端点；`_daSession` 置真（会话态——投递账生效）。 */
async function session(t) {
  const agent = createAgent({
    provider: null,
    tools: [],
    config: { agent: { maxTurns: 10, planningNextMoves: false }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  const state = { content: null } // null = 恒空提供端（空回合）；置串 = 恢复出正文
  const stub = await providerStub(state)
  t.after(() => stub.close())
  agent.provider = { model: "deepseek-flash", baseURL: `http://127.0.0.1:${stub.port}`, apiKey: "sk-test" }
  // 一条已 settle、尚未投递的后台报告（首投由第 1 个系统轮自然发生）
  const entry = { id: 26, role: "subagent", report: `${MARK} body`, done: true, status: "done" }
  agent._pendingAsyncResults = [entry]
  agent._daSession = true
  return { agent, stub, entry, state }
}

/** 报告正文在会话流里的出现次数 = 投递次数（首投 + 终局披露）。
 *  读面 = **人读线**（`_fullHistory`：`pushRecord` 的落点，持久记录）；机读线按 §1.1 一条不沾注入。 */
const injections = (agent) => (agent._fullHistory ?? []).filter(
  (m) => typeof m.content === "string" && m.content.includes(MARK),
).length

/** UNSETTLED 提醒条数（升级提醒句锚）。读面同上（人读线）。 */
const reminders = (agent) => (agent._fullHistory ?? []).filter(
  (m) => typeof m.content === "string" && m.content.includes("marked UNSETTLED"),
).length

/** 机读线上注入条数——本批的硬判据：注入一条不落 `agent.history`。 */
const onMachineLine = (agent, needle) => (agent.history ?? [])
  .flatMap((t) => (Array.isArray(t?.messages) ? t.messages : []))
  .filter((m) => typeof m.content === "string" && m.content.includes(needle)).length

/** 一个消化轮（`autoTurn` 系统轮）。空提供端 ⇒ 该轮抛 `LLM returned empty response`，调用面 catch 后继续。 */
async function digestRound(agent) {
  return runAgent(agent, "", {}, { autoTurn: true }).then((v) => ({ ok: true, v }), (e) => ({ ok: false, e }))
}

// ---------- 故事 18 行 18-1 ----------

test("CLI 18-1 一条后台报告只投递一次：连空 3 个消化轮不丢不提醒，第 4 轮升级才终局披露，此后零投递", { timeout: 120_000 }, async (t) => {
  // 前 4 轮 = 恒空提供端（该轮抛错）；第 5 轮起提供端恢复出正文
  const { agent, entry, state } = await session(t)

  // —— 第 1 轮：首投 ——
  const r1 = await digestRound(agent)
  assert.equal(r1.ok, false, "空提供端 ⇒ 该轮抛错（现实形 = 恒空提供端）")
  assert.match(r1.e.message, /LLM returned empty response/, `抛的是空响应错误，实读：${r1.e?.message}`)
  assert.equal(entry._daDelivered, true, "第 1 个系统轮完成首投")
  assert.equal(injections(agent), 1, "首投恰一次——正文在会话流里出现 1 次")
  assert.equal(entry._daMissRounds, 1, "空回合按未签收判一个轮次（修前：`_daFailures` +1 且置重投）")
  assert.ok(agent._pendingAsyncResults.includes(entry), "条留容器（不丢）")
  assert.equal(reminders(agent), 0, "零升级提醒")

  // —— 第 2、3 轮：空回合零投递（修前每轮再推一遍）——
  for (const round of [2, 3]) {
    const r = await digestRound(agent)
    assert.equal(r.ok, false, `第 ${round} 轮空提供端照旧抛错`)
    assert.equal(injections(agent), 1, `第 ${round} 轮零再注入（修前此处 = ${round} 次）`)
    assert.equal(entry._daMissRounds, round, `第 ${round} 轮未签收轮数 = ${round}`)
    assert.ok(agent._pendingAsyncResults.includes(entry), `第 ${round} 轮条仍在容器（高负载窗口不更易丢）`)
    assert.equal(entry.report, `${MARK} body`, `第 ${round} 轮 report 未释放`)
    assert.equal(reminders(agent), 0, `第 ${round} 轮零 UNSETTLED 提醒（修前第 3 轮即提醒）`)
    assert.equal((agent._unsettledDigests ?? []).length, 0, `第 ${round} 轮零升级`)
  }

  // —— 第 4 轮：达上限 ⇒ 升级 + 终局披露 ——
  const r4 = await digestRound(agent)
  assert.equal(r4.ok, false, "第 4 轮仍是空提供端")
  assert.equal(agent._unsettledDigests.length, 1, "升级账本恰一条")
  assert.equal(agent._unsettledDigests[0].id, "26")
  assert.equal(agent._unsettledDigests[0].missRounds, 4, "账本携未签收轮数 = 4")
  assert.equal(reminders(agent), 1, "UNSETTLED 提醒恰一条")
  assert.ok(
    (agent._fullHistory ?? []).some((m) => typeof m.content === "string" && m.content.includes("after 4 digest rounds")),
    "提醒句轮数 = 4",
  )
  assert.equal(onMachineLine(agent, "marked UNSETTLED"), 0, "提醒不上机读线（注入进待发队 + 人读线）")
  assert.equal(injections(agent), 2, "正文出现 2 次：首投 1 + 终局披露 1")
  assert.equal(unsettledCount(agent), 0, "条已离容器 ⇒ 端面残余行清零")
  assert.equal(agent._pendingAsyncResults.includes(entry), false, "升级 ⇒ 离容器")

  // —— 第 5 轮：零新注入（升级即终局）——
  state.content = "background report processed" // 提供端恢复
  const r5 = await digestRound(agent)
  assert.equal(r5.ok, true, `提供端恢复 ⇒ 本轮回正文、正常收尾，实读：${r5.e?.message ?? r5.v}`)
  assert.equal(r5.v, "background report processed", "第 5 轮拿到正文答复（用户可见的业务结果）")
  assert.equal(injections(agent), 2, "零新注入——总数仍 = 首投 1 + 终局披露 1")
  assert.equal(reminders(agent), 1, "零新提醒")
  assert.equal(agent._unsettledDigests.length, 1, "账本不被重写")
})

// ---------- 故事 18 行 18-2 ----------

/** 消化轮的模型正文：明写「本轮未处理」（`deferred`）——与沉默同判：只计一个未签收轮，不换第二次投递（设计 §9.1）。 */
const DEFERRED_REPLY = "[digest-ack #26] deferred — 等附件需求定了再核这一批"

test("CLI 18-2 显式 deferred：不重投、按未签收轮计，积满上限升级后零投递", { timeout: 120_000 }, async (t) => {
  const { agent, entry, state } = await session(t)
  state.content = DEFERRED_REPLY // 每个消化轮的模型正文都是「明说没处理」
  // 退出清场的残余注入器（宿主装配端注入面）：真宿主会把它投进会话流——本用例照此形，
  // 于是「被调过」在调用次数与正文次数两处都看得见。
  const residualCalls = []
  const injectResidual = (e) => {
    residualCalls.push(e.id)
    agent._pendingInject.push({ role: "user", content: `${e.report} (residual re-delivery)` })
  }

  // —— 第 1–3 轮：正文恒 1 次（`deferred` 不换第二次投递），未签收轮数逐轮 +1，条留容器、零升级 ——
  for (const round of [1, 2, 3]) {
    const r = await digestRound(agent)
    assert.equal(r.ok, true, `第 ${round} 轮收到正文，实读：${r.e?.message ?? r.v}`)
    assert.equal(injections(agent), 1, `第 ${round} 轮结束后正文仍只 1 次（deferred 与沉默同判，不重投）`)
    assert.equal(entry._daMissRounds, round, `第 ${round} 轮未签收轮数 = ${round}`)
    assert.ok(agent._pendingAsyncResults.includes(entry), `第 ${round} 轮条仍在容器（不丢）`)
    assert.equal(entry._daDelivered, true, `第 ${round} 轮见账后投递账仍为真（内容已在历史）`)
    assert.equal(entry._daRedeliver, undefined, `第 ${round} 轮不存在重投欠账字段（机制已退场）`)
    assert.equal(reminders(agent), 0, `第 ${round} 轮零 UNSETTLED 提醒`)
    assert.equal((agent._unsettledDigests ?? []).length, 0, `第 ${round} 轮零升级`)

    // —— 会话退出（idle 清场）不把这条条当残余：内容已经在历史里 ⇒ 不再投一次、也不离容器 ——
    // 修前形 = `deferred` 复位投递账 ⇒ 本条落进 `left`、随 `residual.length = kept` 截断离容，
    // 升级面在这条路径上永远走不到（上一批的病灶）。
    // 调用窗照设计档写的样子（`_daSession` 已复位——会话已结束），测完当即复原，下一轮仍走会话态。
    agent._daSession = false
    const flushed = await finishSuspension(agent, { injectResidual })
    agent._daSession = true
    assert.equal(flushed.left.includes(entry), false, `第 ${round} 轮退出清场：已投递条不进 left（内容已在历史）`)
    assert.equal(residualCalls.length, 0, `第 ${round} 轮退出清场：残余注入器零调用（不重复投放）`)
    assert.ok(agent._pendingAsyncResults.includes(entry), `第 ${round} 轮退出清场后条仍留容器（账务面不提前终结）`)
    assert.equal(injections(agent), 1, `第 ${round} 轮退出清场零新注入`)
  }

  // —— 第 4 轮：满 `DA_MISS_LIMIT` ⇒ 升级四步，正文总数 2（首投 1 + 终局披露 1）——
  const r4 = await digestRound(agent)
  assert.equal(r4.ok, true, `第 4 轮收到正文，实读：${r4.e?.message ?? r4.v}`)
  assert.equal(agent._unsettledDigests.length, 1, "升级账本恰一条")
  assert.equal(agent._unsettledDigests[0].id, "26")
  assert.equal(agent._unsettledDigests[0].missRounds, DA_MISS_LIMIT, "账本携未签收轮数 = 上限")
  assert.equal(reminders(agent), 1, "UNSETTLED 提醒恰一条")
  assert.equal(injections(agent), 2, "正文总数 = 首投 1 + 终局披露 1（没有重投可加）")
  assert.equal(agent._pendingAsyncResults.includes(entry), false, "升级 ⇒ 离容器")
  assert.equal(unsettledCount(agent), 0, "端面残余行清零")

  // —— 第 5 轮：条目已离容器 ⇒ 零新投递、零新提醒 ——
  const r5 = await digestRound(agent)
  assert.equal(r5.ok, true, `第 5 轮正常收尾，实读：${r5.e?.message ?? r5.v}`)
  assert.equal(injections(agent), 2, "零新注入（此后不可投）")
  assert.equal(reminders(agent), 1, "零新提醒")
  assert.equal(agent._unsettledDigests.length, 1, "账本不被重写")

  // —— 对照侧：同一条清场路径对**未投递**的条照旧注入一次并离容器 ——
  // 缺这一侧，上面三轮的「零调用 ∥ 不进 left」在一个恒不工作的清场里也会绿——读的是恒空集，不是本条红线。
  const fresh = { id: 27, role: "subagent", report: `${CONTRAST_MARK} fresh body`, done: true, status: "done" }
  agent._pendingAsyncResults.push(fresh)
  const flushedFresh = await finishSuspension(agent, { injectResidual })
  assert.ok(flushedFresh.left.includes(fresh), "对照侧：未投递条进 left（清场确实按投递账分区）")
  assert.deepEqual(residualCalls, [27], "对照侧：残余注入器恰被调一次，投的是未投递条")
  assert.equal(agent._pendingAsyncResults.includes(fresh), false, "对照侧：未投递条随清场离容器")
})

// ---------- 故事 18 行 18-3 ----------

test("CLI 18-3 会话空闲退出时未签收报告照旧升级：不开回合、正文再出现一次", { timeout: 120_000 }, async (t) => {
  // 验的是升级的第二个触发器（设计 §8.3 周期终点支）：会话进入 idle 退出之前仍有「已投递未销账」的条。
  // 这一支存在的理由只有一条——会话沉寂后不再有消化轮，靠「下一轮碰巧发生」才算数的保底等于没有保底。
  const { agent, entry } = await session(t)
  entry._daDelivered = true // 内容已在历史（首投已发生在本夹具之外）
  entry._daMissRounds = 0

  const turns = []
  const handle = startSuspension({
    carrier: agent,
    runTurn: async (text, opts = {}) => { turns.push({ text, opts }) },
  })
  const result = await handle.done

  assert.equal(result.reason, "idle", "会话按 idle 退出")
  assert.equal(turns.length, 0, "升级四步全是机械动作——零回合（修前：容器非空即开一个无历史的空回合）")
  assert.equal(agent._unsettledDigests.length, 1, "① 账本恰一条")
  assert.equal(agent._unsettledDigests[0].id, "26")
  assert.equal(agent._unsettledDigests[0].missRounds, 0, "账本携未签收轮数（沉寂结账时可为 0）")
  const reminded = (agent._fullHistory ?? []).filter(
    (m) => typeof m.content === "string" && m.content.includes("marked UNSETTLED"),
  )
  assert.equal(reminded.length, 1, "② UNSETTLED 提醒恰一条")
  assert.ok(
    reminded[0].content.includes("before this session went idle"),
    `提醒句说的是「会话沉寂」这一支：${reminded[0].content}`,
  )
  assert.equal(reminded[0].content.includes("after 4 digest rounds"), false, "两支措辞不得互换（满上限支的句子在这里不出现）")
  assert.equal(injections(agent), 1, "④ 正文再出现一次 = 终局披露（本例条目预置为已投递，首投不在本夹具内）")
  assert.equal(agent._pendingAsyncResults.includes(entry), false, "③ 升级 ⇒ 离容器")

  // 其后的退出清场对该条零动作：账已经在升级里结掉，清场只处置未投递条。
  const residual = []
  const flushed = await finishSuspension(agent, { injectResidual: (e) => { residual.push(e.id) } })
  assert.deepEqual(flushed.left, [], "清场零残余")
  assert.deepEqual(residual, [], "清场残余注入器零调用")
  assert.equal(injections(agent), 1, "清场零新投递")

  // —— 对照侧：容器只余**未投递**条时升级支零动作，会话按消化轮走 ——
  // 缺这一侧，上面「零动作」在一个恒不工作的末段里也会绿（会在升级支无差别地结账）。
  const second = await session(t)
  const contrastTurns = []
  const contrast = startSuspension({
    carrier: second.agent,
    runTurn: async () => {
      contrastTurns.push(1)
      // 真 run 的两步：起跑投递（置投递账）+ 见账销账（离容器）——否则下一轮判据仍真，用例会自旋。
      second.entry._daDelivered = true
      second.agent._pendingAsyncResults.length = 0
    },
  })
  const contrastResult = await contrast.done
  assert.equal(contrastResult.reason, "idle")
  assert.equal(contrastTurns.length, 1, "对照侧：未投递条是事件 ⇒ 开消化轮恰一次")
  assert.equal((second.agent._unsettledDigests ?? []).length, 0, "对照侧：升级支零动作（无已投递未销账条）")
  assert.equal(reminders(second.agent), 0, "对照侧：零 UNSETTLED 提醒")
})
