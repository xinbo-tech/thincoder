/**
 * 2026-11-16-digest-redeliver-marker.test.mjs — 本批单测档（收口删除）。
 *
 * 判什么 = 批次档 §2「验收对照」四行：`deferred` 记欠账与下一系统轮清欠 / 不丢件（idle 清场）/
 * 沉默零重投 / 到期升级四步。机制权威 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.2 ∥ §9.1 ∥ §9.3；
 * 需求回指 = `docs/core/requirements/AGENT-LOOP.md` §4.3。
 *
 * 两条事实分住两个字段：`_daDelivered` 只说「内容已在历史」，`_daRedeliver` 只说「还欠一次投递」——
 * 收到 `deferred` 后前者保持为真、后者置真；投成才清后者。
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../../test/teardown.mjs"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { beginRun } from "../../thincoder-core/agent/run-start.mjs"
import { DA_MISS_LIMIT, accountDigestRound, shouldDeliverEntry } from "../../thincoder-core/agent/digest-account.mjs"
import { finishSuspension } from "../../thincoder-core/agent/suspension.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest } from "../../thincoder-core/log.mjs"

// ---------- 夹具 ----------

const cwd = mkdtempSync(join(tmpdir(), "digest-redeliver-unit-"))
const logsDir = mkdtempSync(join(tmpdir(), "digest-redeliver-unit-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(cwd)
  removeTempDirBestEffort(logsDir)
})

/** 报告正文的可检索标记（断言「正文在会话流里出现几次」= 投递了几次）。 */
const MARK = "background-report-marker-7b2d"

/** 会话夹具：真 `createAgent` + `_daSession` 置真（投递账生效）；provider 只备形状——本档零请求。 */
function makeAgent(entry) {
  const agent = createAgent({
    provider: null,
    tools: [],
    config: { agent: { maxTurns: 10 }, traces: { enabled: false } },
    cwd,
    history: [],
  })
  agent.provider = { model: "deepseek-flash", baseURL: "http://127.0.0.1:1", apiKey: "sk-test" }
  agent._pendingAsyncResults = [entry]
  agent._daSession = true
  return agent
}

/** 一条已 settle 的后台报告；`extra` 用来摆出「已投递 ∥ 欠账」等入场态。 */
const settledEntry = (extra = {}) => ({
  id: 26, role: "subagent", report: `${MARK} body`, done: true, status: "done", ...extra,
})

const injections = (agent) => agent.history.filter(
  (m) => typeof m.content === "string" && m.content.includes(MARK),
).length

const reminders = (agent) => agent.history.filter(
  (m) => typeof m.content === "string" && m.content.includes("marked UNSETTLED"),
).length

// ---------- 验收对照第 1 行 ----------

test("deferred 记欠账：投递账保持为真，下一系统轮投成即清欠，再下一轮零重投", async () => {
  const entry = settledEntry({ _daDelivered: true })
  const agent = makeAgent(entry)
  agent._lastRunOutput = "[digest-ack #26] deferred — 等附件需求定了再核这一批"

  const r = await accountDigestRound(agent)
  assert.equal(r.covered, 0, "deferred 不算覆盖")
  assert.equal(entry._daDelivered, true, "投递账不复位——内容已在历史")
  assert.equal(entry._daRedeliver, true, "记一次重投欠账")
  assert.equal(entry._daMissRounds, 1, "deferred 仍计一个未签收轮")
  assert.ok(agent._pendingAsyncResults.includes(entry), "条留容器（不丢）")
  assert.equal(injections(agent), 0, "见账 pass 本身零投递")
  assert.equal(shouldDeliverEntry(entry, true), true, "欠账未清 ⇒ 下一系统轮投")
  assert.equal(shouldDeliverEntry(entry, false), false, "用户回合仍零投递")

  await beginRun(agent, "", {}, { autoTurn: true })
  assert.equal(entry._daRedeliver, false, "投成才清欠")
  assert.equal(entry._daDelivered, true, "投递账仍为真")
  assert.equal(injections(agent), 1, "欠账兑现恰一次")
  assert.ok(agent._pendingAsyncResults.includes(entry), "投递后仍留容器（至销账 / 升级）")

  await beginRun(agent, "", {}, { autoTurn: true })
  assert.equal(injections(agent), 1, "欠账已清 ⇒ 再下一系统轮零重投（同一报告不反复重投）")
})

// ---------- 验收对照第 2 行（红线：不丢件） ----------

test("不丢件：idle 清场里欠账未清的条不注入、不离容器（对照：未投递条照旧注入并离容）", async () => {
  const kept = settledEntry({ _daDelivered: true, _daRedeliver: true })
  const agent = makeAgent(kept)
  const injected = []
  const out = await finishSuspension(agent, { injectResidual: (e) => { injected.push(e) } })
  assert.equal(out.left.length, 0, "欠账条不进 left（离容集）")
  assert.equal(injected.length, 0, "injectResidual 零调用（不重复投放）")
  assert.ok(agent._pendingAsyncResults.includes(kept), "条仍留 _pendingAsyncResults（状态面照旧可见）")

  // 对照侧：同一判据下未投递条照旧注入并离容——证明上面三行不是在读一个恒空的集。
  const fresh = settledEntry({ id: 27 })
  const agent2 = makeAgent(fresh)
  const injected2 = []
  const out2 = await finishSuspension(agent2, { injectResidual: (e) => { injected2.push(e) } })
  assert.equal(out2.left.length, 1, "对照：未投递条进 left")
  assert.equal(injected2.length, 1, "对照：未投递条注入一次")
  assert.equal(agent2._pendingAsyncResults.length, 0, "对照：未投递条离容器")
})

// ---------- 验收对照第 3 行 ----------

test("沉默零重投：无处置词的条欠账保持假，下一系统轮不投", async () => {
  const entry = settledEntry({ _daDelivered: true })
  const agent = makeAgent(entry)
  agent._lastRunOutput = "这一轮正文里没有任何 digest-ack 标记"

  await accountDigestRound(agent)
  assert.equal(entry._daMissRounds, 1, "无处置词计一个未签收轮")
  assert.ok(!entry._daRedeliver, "欠账不记（沉默不触发重投）")
  assert.equal(entry._daDelivered, true, "投递账不动")
  assert.equal(shouldDeliverEntry(entry, true), false, "下一系统轮不投")

  await beginRun(agent, "", {}, { autoTurn: true })
  assert.equal(injections(agent), 0, "系统轮实际零注入")
})

// ---------- 验收对照第 4 行 ----------

test("到期升级四步照旧：达上限升级、提醒一条、终局披露一次、离容器", async () => {
  const entry = settledEntry({ _daDelivered: true, _daRedeliver: true, _daMissRounds: DA_MISS_LIMIT - 1 })
  const agent = makeAgent(entry)
  agent._lastRunOutput = "[digest-ack #26] deferred — 还是没核"

  const r = await accountDigestRound(agent)
  assert.equal(r.unsettled, 1, "达上限 ⇒ 升级")
  assert.equal(agent._unsettledDigests.length, 1, "账本恰一条")
  assert.equal(agent._unsettledDigests[0].id, "26", "账本携 id")
  assert.equal(agent._unsettledDigests[0].missRounds, DA_MISS_LIMIT, "账本携未签收轮数 = 上限")
  assert.equal(reminders(agent), 1, "UNSETTLED 提醒恰一条")
  assert.equal(injections(agent), 1, "终局披露正文一次")
  assert.equal(agent._pendingAsyncResults.includes(entry), false, "离容器——欠账随离容器失效")
})