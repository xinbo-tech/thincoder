/**
 * 本批单测档（批次 2026-11-17-context-usage-reading · 收口时删除）。
 * 覆盖本切片（槽键面 ∥ 写面单点 ∥ 整量读数 ∥ 压缩结构切点）的可判面：
 *   - 机读线按轮嵌套：`pushReal` 只追加在途轮、外层为空抛出；拍平与两向位置换算；
 *   - 注入三段：A 格位写即覆盖 ∥ B 待发队条目形 ∥ C 按名字替换；请求装配次序 system → C → 对话 → A → B；
 *   - 整量读数 `contextReading`：实测支的后缀只算 `_usageAt` 之后、`threshold` 取本回合判定值、`extras` 必填；
 *   - 口径 A（整量取装配面，设计档 §2.5）：`faceEstimate` 五项单点 ∥ `fixed = 五项之和` ∥ `note` 在 `inject` 里；
 *     注记写进 `_inject.note` 而不发请求 ⇒ 读数立刻变大；真值刷新后同一条注记只算一遍；`fixedFloor`
 *     是压掉全部对话后的下界（注记按预留额计，不跟量到的 `note` 走）；measured 支缺基线就拒；
 *   - 压缩切点按结构：切外层元素 + 截那一轮的内层，注记与三段回注住 A 段格位；
 *   - 槽形态与迁移：旧扁平槽按 `turn` 重组、旧注入按原样装回、旧键 `pendingReminders` 升级为消息。
 */
import test from "node:test"
import assert from "node:assert/strict"

import {
  beginTurn, pushReal, pushInject, setInject, retain, pushRecord,
  flattenHistory, assembleRequestMessages, flatIndexOf, positionOf, INJECT_SLOTS,
} from "../../thincoder-core/context-push.mjs"
import {
  contextUsage, contextReading, rebaseMeasured, faceEstimate, overheadSegments, NOTE_ESTIMATE, tokenRatioOf,
} from "../../thincoder-core/token-window.mjs"
import { applyCompression } from "../../thincoder-core/context.mjs"
import { applySession, sessionReading } from "../../thincoder-core/session-lifecycle.mjs"

const provider = { name: "deepseek", model: "deepseek-chat" }
const newAgent = (extra = {}) => ({
  history: [], _fullHistory: [], _inject: [], _pendingInject: [], _retained: [], _historyWindow: 0,
  provider, config: { agent: { mode: "normal" } }, _lastPromptTokens: null, _usageAt: null, _usageFixedBase: null, ...extra,
})

test("机读线：pushReal 只追加在途轮；外层为空抛出", () => {
  const agent = newAgent()
  assert.throws(() => pushReal(agent, { role: "user", content: "x" }), /no turn element/)
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u1" })
  pushReal(agent, { role: "assistant", content: "a1" })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u2" })
  assert.deepEqual(agent.history.map((t) => t.messages.length), [2, 1])
  assert.deepEqual(flattenHistory(agent.history).map((m) => m.content), ["u1", "a1", "u2"])
  assert.equal(agent._fullHistory.length, 3, "人读线双写：每条真实消息一条")
})

test("位置换算：拍平下标 ↔ { turn, msg }，两端与越界", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "a" })
  pushReal(agent, { role: "assistant", content: "b" })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "c" })
  assert.deepEqual(positionOf(agent.history, 0), { turn: 0, msg: 0 })
  assert.deepEqual(positionOf(agent.history, 2), { turn: 1, msg: 0 }, "轮界归下一轮头")
  assert.deepEqual(positionOf(agent.history, 3), { turn: 2, msg: 0 }, "线尾 = 外层元素数")
  assert.equal(flatIndexOf(agent.history, { turn: 1, msg: 1 }), 3)
  assert.throws(() => positionOf(agent.history, 4), /invalid flat index/)
  assert.throws(() => flatIndexOf(agent.history, { turn: 9, msg: 0 }), /invalid turn/)
})

test("注入三段：A 写即覆盖、B 条目形、C 同名替换；装配次序 system → C → 对话 → A → B", () => {
  const agent = newAgent()
  assert.throws(() => setInject(agent, "nope", "x"), /unknown slot/)
  setInject(agent, "env", "E1")
  setInject(agent, "env", "E2")
  setInject(agent, "time", null)
  assert.equal(agent._inject[INJECT_SLOTS.indexOf("env")].content, "E2")
  assert.equal(agent._inject[INJECT_SLOTS.indexOf("time")], null, "空值 ⇒ 该格清成 null")

  assert.throws(() => pushInject(agent, "bare string"), /message object/)
  pushInject(agent, { content: "B1" })
  assert.deepEqual(agent._pendingInject[0], { role: "user", content: "B1" })

  retain(agent, "skill", "S1")
  retain(agent, "skill", "S2")
  assert.equal(agent._retained.length, 1)
  assert.equal(agent._retained[0].message.content, "S2")

  beginTurn(agent)
  pushReal(agent, { role: "user", content: "U" })
  const req = assembleRequestMessages(agent, { systemPrompt: "SYS" })
  assert.deepEqual(req.map((m) => m.content), ["SYS", "S2", "U", "E2", "B1"])
  assert.equal(req[0].role, "system")
})

test("pushRecord 只写人读线：机读线一条不增", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u" })
  pushRecord(agent, { role: "assistant", content: "record" })
  assert.equal(flattenHistory(agent.history).length, 1)
  assert.equal(agent._fullHistory.length, 2)
})

test("整量读数：无真值 = (对话 + system + tools) × ratio；有真值 = 基线值 + 后缀估算", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "hello world" })
  const est = contextUsage(agent, { systemPrompt: "S".repeat(400) })
  assert.equal(est.basis, "estimated")
  assert.ok(est.total > est.history, "整量含固定开销，不是 history-only")
  assert.ok(est.system > 0)

  agent._lastPromptTokens = 9999
  agent._usageAt = { turn: 0, msg: 1 }
  agent._usageFixedBase = faceEstimate(agent, {}).fixed
  assert.equal(contextUsage(agent, {}).total, 9999, "基线之后没有新消息、非对话面也没变 ⇒ 两项增量都为零")
  pushReal(agent, { role: "assistant", content: "a longer reply body" })
  assert.ok(contextUsage(agent, {}).total > 9999, "基线之后新增的消息按估算补齐")
})

test("contextReading：extras 必填；threshold 取本回合判定值而非 policyBudget", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "hello" })
  assert.throws(() => contextReading(agent), /extras.*required/)
  agent._ctxBasis = { threshold: 12345 }
  const reading = contextReading(agent, {})
  assert.equal(reading.basis, "estimated")
  assert.equal(reading.threshold, 12345)
  assert.equal(typeof reading.limit, "number")
  assert.equal(reading.pct, Math.round((reading.tokens / reading.limit) * 100))
  assert.ok(reading.window >= reading.limit)
})

test("口径 A：非对话面五项一处估算；fixed = 五项之和；note 在 inject 里面，overhead 是它的子集", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u".repeat(120) })
  retain(agent, "skill", "R".repeat(300))
  setInject(agent, "note", "N".repeat(900))
  setInject(agent, "env", "E".repeat(150))
  pushInject(agent, { content: "B".repeat(120) })
  const extras = { systemPrompt: "P".repeat(600), tools: [{ name: "t", description: "d".repeat(300) }] }

  const face = faceEstimate(agent, extras)
  assert.equal(face.fixed, face.system + face.tools + face.retained + face.inject + face.pending, "fixed = 五项之和")
  assert.ok(face.system > 0 && face.tools > 0 && face.retained > 0 && face.pending > 0, "五段各自有量")
  assert.ok(face.note > 0 && face.note < face.inject, "note 是 inject 里那一格，不是另立一段")

  const usage = contextUsage(agent, extras)
  const ratio = tokenRatioOf(agent)
  assert.equal(usage.fixed, face.fixed, "读数与基线同一个估算点")
  assert.equal(usage.overhead, face.system + face.tools, "overhead = system + tools（fixed 的子集，不是同一个量）")
  assert.equal(usage.fixedFloor, Math.round(((face.fixed - face.note) + NOTE_ESTIMATE) * ratio))
  assert.ok(usage.fixedFloor >= Math.round((face.fixed - face.note) * ratio), "下界至少是「非对话面减注记」那一份")
  assert.deepEqual(overheadSegments(usage).map(([name]) => name),
    ["systemPrompt", "tools", "_retained", "_inject", "_pendingInject"])
  assert.throws(() => faceEstimate(agent), /extras.*required/)
  assert.throws(() => contextUsage(agent), /extras.*required/)
})

test("口径 A：注记写进 note 格而不发请求 ⇒ 读数立刻变大；真值刷新后同一条注记只算一遍", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u".repeat(120) })
  const extras = { systemPrompt: "S".repeat(300) }

  // 一次真值落地：基线 = 那一刻的非对话面
  agent._lastPromptTokens = contextUsage(agent, extras).total
  agent._usageAt = { turn: 0, msg: 1 }
  agent._usageFixedBase = faceEstimate(agent, extras).fixed
  const base = contextUsage(agent, extras).total

  setInject(agent, "note", "N".repeat(3000)) // 两轮调用之间只动了非对话面
  const withNote = contextUsage(agent, extras)
  const ratio = tokenRatioOf(agent)
  assert.ok(withNote.total > base, "注记进了装配面 ⇒ 读数变大（改前这一格不在任何读数里）")
  assert.equal(withNote.total - base, Math.round(faceEstimate(agent, extras).note * ratio), "增量 = 注记估算 × ratio")

  // 下一次请求之后：真值已含这条注记 ⇒ 基线与真值一起刷新，同一份只算一遍
  agent._lastPromptTokens = withNote.total
  agent._usageFixedBase = faceEstimate(agent, extras).fixed
  assert.equal(contextUsage(agent, extras).total, withNote.total, "同一条注记不得第二次入账")
})

test("口径 A：fixedFloor 不跟量到的 note 走（注记按预留额计，一份不算两遍）；measured 支缺基线就拒", () => {
  const agent = newAgent()
  const extras = { systemPrompt: "S".repeat(300) }
  const bare = contextUsage(agent, extras)
  assert.ok(bare.fixedFloor > Math.round((bare.system + bare.tools) * tokenRatioOf(agent)), "下界不是 overhead 那把旧尺：它含累积段与待发队，并留注记预留额")
  setInject(agent, "note", "N".repeat(6000))
  const withNote = contextUsage(agent, extras)
  assert.equal(withNote.fixedFloor, bare.fixedFloor, "注记量多大都不进 fixedFloor——压后它能重新生成，只留预留额")

  const noBase = newAgent({ _lastPromptTokens: 900 })
  beginTurn(noBase)
  pushReal(noBase, { role: "user", content: "u" })
  assert.throws(() => contextUsage(noBase, {}), /_usageFixedBase/, "缺基线不许拿 0 顶上（那会把整面再算一遍）")
  noBase._usageFixedBase = 0
  assert.ok(Number.isFinite(contextUsage(noBase, {}).total), "补上基线即恢复读数")
})

test("rebaseMeasured：按身份找回旧前缀尾巴，回填位置；就地替换不动位置", () => {
  const agent = newAgent({ _lastPromptTokens: 1000, _usageAt: { turn: 0, msg: 2 }, _usageFixedBase: 0 })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "a" })
  pushReal(agent, { role: "assistant", content: "b" })
  const before = agent.history.map((t) => ({ messages: [...t.messages] }))
  rebaseMeasured(agent, 100, 10, { before, measuredEnd: 2 })
  assert.deepEqual(agent._usageAt, { turn: 0, msg: 2 })
  rebaseMeasured(agent, 100, 90, { inPlace: true })
  assert.deepEqual(agent._usageAt, { turn: 0, msg: 2 }, "原位替换：位置不变")
})

test("压缩切点按结构：之前的轮整条移出、切点那一轮只留尾段；注记与三段回注住 A 段", () => {
  const agent = newAgent({
    history: [
      { messages: [{ role: "user", content: "u1" }, { role: "assistant", content: "a1" }] },
      { messages: [{ role: "user", content: "u2" }, { role: "assistant", content: "a2" }, { role: "tool", content: "t2" }] },
      { messages: [{ role: "user", content: "u3" }] },
    ],
    tasks: [{ status: "open", title: "T" }], planMode: true, _turns: [], _compactCheckpoint: null,
    _lastPromptTokens: 5000, _usageFixedBase: 0,
  })
  agent._usageAt = { turn: 0, msg: 2 }
  applyCompression(agent, 0, 3, "[Context compacted: summary.]", "WS")
  assert.deepEqual(agent.history, [
    { messages: [{ role: "assistant", content: "a2" }, { role: "tool", content: "t2" }] },
    { messages: [{ role: "user", content: "u3" }] },
  ])
  assert.equal(agent._inject[INJECT_SLOTS.indexOf("note")].content, "[Context compacted: summary.]")
  assert.match(agent._inject[INJECT_SLOTS.indexOf("tasks")].content, /- \[open\] T/)
  assert.ok(agent._inject[INJECT_SLOTS.indexOf("plan")].content.includes("plan mode is active"))
  assert.equal(agent._inject[INJECT_SLOTS.indexOf("work-state")].content, "WS")
  assert.equal(agent._compactCheckpoint.note, "[Context compacted: summary.]")
  // workState = null ⇒ 该格清空（没有值的状态与「从来没过」同形）
  applyCompression(agent, 0, 0, "[n2]", null)
  assert.equal(agent._inject[INJECT_SLOTS.indexOf("work-state")], null)
})

test("槽迁移：旧扁平槽按 turn 重组、旧注入原样装回、旧键 pendingReminders 升级为消息", () => {
  const agent = newAgent({ _turns: [] })
  applySession(agent, {
    history: [{ role: "user", content: "u1" }],
    contextHistory: [
      { role: "user", content: "u1", turn: 0 },
      { role: "assistant", content: "a1", turn: 0 },
      { role: "user", content: "u2", turn: 1 },
      { role: "user", content: "[System reminder: old injection]" },
    ],
    pendingReminders: ["legacy reminder"],
  })
  assert.deepEqual(agent.history.map((t) => t.messages.map((m) => m.content)), [
    ["u1", "a1"],
    ["u2", "[System reminder: old injection]"],
  ])
  assert.equal("turn" in flattenHistory(agent.history)[0], false, "旧字段随之删掉")
  assert.deepEqual(agent._pendingInject, [{ role: "user", content: "legacy reminder" }])
})

test("打开态读数按装回的那条线算：嵌套槽与扁平旧槽读到同一个量", () => {
  const long = "x".repeat(20000)
  const nested = {
    history: [],
    contextHistory: [
      { messages: [{ role: "user", content: long }, { role: "assistant", content: "a1" }] },
      { messages: [{ role: "user", content: "u2" }] },
    ],
  }
  const flat = {
    history: [],
    contextHistory: [{ role: "user", content: long, turn: 0 }, { role: "assistant", content: "a1", turn: 0 }, { role: "user", content: "u2", turn: 1 }],
  }
  const opts = { providers: [provider], fallback: provider, defaultModel: "deepseek-chat", workMode: "normal" }
  assert.ok(sessionReading(nested, opts) > 0, "两万字符的线必须读出非零百分比（不是 0 或 NaN）")
  assert.equal(sessionReading(nested, opts), sessionReading(flat, opts))
})

test("空会话（无历史、`_ctxBasis` 在、无真值）：读数 = (system + tools) × ratio，不为 0", () => {
  const agent = newAgent({ _ctxBasis: { threshold: 60000 } })
  const reading = contextReading(agent, { systemPrompt: "S".repeat(400) })
  assert.equal(agent._lastPromptTokens, null, "没有真值")
  assert.equal(reading.basis, "estimated")
  assert.ok(reading.tokens > 0, "整段仍显示：固定开销本身就是一个非零读数")
  // 与「对话为空 ⇒ history-only 读数 0」区分开：读数的分子不是 history 那一段
  const usage = contextUsage(agent, { systemPrompt: "S".repeat(400) })
  assert.equal(usage.history, 0)
  assert.ok(reading.tokens > usage.history)
})

test("配了显式 compactThreshold：读数里的 threshold = 本回合判定值，不等于 policyBudget().threshold", async () => {
  const { policyBudget } = await import("../../thincoder-core/config.mjs")
  const agent = newAgent({
    config: { agent: { mode: "normal", compactThreshold: 50000 } },
    _ctxBasis: { threshold: 12345 },
  })
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u" })
  const reading = contextReading(agent, {})
  const budget = policyBudget(agent.provider, undefined, "normal")
  assert.equal(reading.threshold, 12345, "显示读的必须是本回合判定那条线")
  assert.notEqual(reading.threshold, budget.threshold, "显式阈值下预算派生值不是压缩线")
  assert.equal(reading.limit, budget.limit, "分母仍是 limit（用户可填量）")
})

// ── 验收 9：跨轮清理按结构 ──
test("跨轮清理：离开保留窗那一轮只删自己内层的调用组，其余消息与其它轮一条不动", async () => {
  const { registerCompletedTurn } = await import("../../thincoder-core/agent/turn-projection.mjs")
  const turn = (ms) => ({ messages: ms })
  const callTurn = () => turn([
    { role: "user", content: "u1" },
    { role: "assistant", content: null, tool_calls: [{ id: "c1", type: "function", function: { name: "read", arguments: "{}" } }] },
    { role: "tool", tool_call_id: "c1", content: "R1" },
    { role: "assistant", content: "a1" },
  ])
  const agent = {
    history: [callTurn(), turn([{ role: "user", content: "u2" }, { role: "assistant", content: "a2" }]), turn([{ role: "user", content: "u3" }])],
    _turnLedger: { mode: "normal" }, _turns: [{}, {}], _usageAt: null, _lastPromptTokens: null,
  }
  registerCompletedTurn(agent)
  assert.deepEqual(agent.history[0].messages.map((m) => m.content), ["u1", "a1"], "调用组与配对结果走了，该轮其余消息原样")
  assert.deepEqual(agent.history[1].messages.map((m) => m.content), ["u2", "a2"], "其它轮一条不动")
  // 内层没有调用组 ⇒ 不删、不改线、不留痕
  const clean = {
    history: [turn([{ role: "user", content: "x" }, { role: "assistant", content: "y" }]), turn([{ role: "user", content: "z" }])],
    _turnLedger: { mode: "normal" }, _turns: [{}, {}], _usageAt: null, _lastPromptTokens: null,
  }
  const before = JSON.stringify(clean.history)
  registerCompletedTurn(clean)
  assert.equal(JSON.stringify(clean.history.slice(0, 2)), before, "没有可删的项就是没有可删的项")
  assert.deepEqual(Object.keys(clean.history[0]), ["messages"], "不留痕")
})

// ── 验收 10：相邻两个 run 各成一个轮元素 ──
test("轮元素由 beginTurn 起：相邻两个 run 各成一个；拍平条数 = 各轮内层之和", () => {
  const agent = newAgent()
  beginTurn(agent) // run A 入口
  pushReal(agent, { role: "user", content: "a-u" })
  pushReal(agent, { role: "assistant", content: "a-a" })
  beginTurn(agent) // run B 入口（非续跑）
  pushReal(agent, { role: "user", content: "b-u" })
  assert.equal(agent.history.length, 2, "两个 run = 两个轮元素")
  assert.equal(flattenHistory(agent.history).length, agent.history.reduce((n, t) => n + t.messages.length, 0))
  assert.equal(agent.history.flatMap((t) => t.messages).some((m) => "turn" in m), false, "消息上不挂轮号")
})

// ── 验收 11：按拍平消息读的几个读数在嵌套线上不漂 ──
test("投递水位：锚点取投递之后那一份响应表；锚点那一轮被摘要切走 ⇒ 从线头扫", async () => {
  const { extractAgentResponseTable } = await import("../../thincoder-core/advisor/history.mjs")
  const { noteReviewDelivered } = await import("../../thincoder-core/agent-tools/review-facts.mjs")
  const OLD = "| # | Action | Detail |\n| 1 | old | o |"
  const NEW = "| # | Action | Detail |\n| 1 | new | n |"
  const agent = newAgent({
    history: [
      { messages: [{ role: "assistant", content: OLD }] },
      { messages: [{ role: "user", content: "delivered report" }, { role: "assistant", content: NEW }] },
    ],
  })
  const run = {}
  agent.history[1].messages.push({ role: "user", content: "x" })
  noteReviewDelivered(agent, run)
  assert.deepEqual(run.historyAnchorIdx, { turn: 1, msg: 3 }, "锚点 = 外层尾元素下标 + 内层长度")
  agent.history[1].messages.push({ role: "assistant", content: NEW })
  assert.equal(extractAgentResponseTable(agent.history, run.historyAnchorIdx), NEW, "取投递之后那份")
  // 压缩把头切掉：锚点位置越过线尾 ⇒ 起点 0（线上留下的每条都在投递之后）
  const cut = { history: [{ messages: [{ role: "assistant", content: "post-delivery table | # | Action | Detail |" }] }] }
  assert.match(extractAgentResponseTable(cut.history, { turn: 5, msg: 0 }), /post-delivery/)
})

test("digest 轮记账与计划提醒水位换位置：同一请求窗口内判同轮，落一条对话即换轮", async () => {
  const { digestBudgetOver, DIGEST_INJECT_BUDGET } = await import("../../thincoder-core/agent-tools/digest-budget.mjs")
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u" })
  assert.equal(digestBudgetOver(agent, DIGEST_INJECT_BUDGET), false, "首条豁免")
  pushInject(agent, { role: "user", content: "async report" }) // 注入不进线 ⇒ 仍是同一窗口
  assert.equal(digestBudgetOver(agent, DIGEST_INJECT_BUDGET + 1), true, "同轮累计超预算")
  pushReal(agent, { role: "assistant", content: "a" }) // 真有对话落线 ⇒ 新窗口
  assert.equal(digestBudgetOver(agent, DIGEST_INJECT_BUDGET + 1), false, "新窗口预算复位")
})

// ── 验收 12：端侧读面取到的是消息、不是轮壳 ──
test("端侧读面：/copy 取最后一条助手回复，转录不含轮壳", async () => {
  const { lastAssistantContent } = await import("../../thincoder-cli/src/tui/cmd-copy.mjs")
  const { historyToTranscript } = await import("../../thincoder-cli/src/distill.mjs")
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "question" })
  pushReal(agent, { role: "assistant", content: "the answer" })
  assert.equal(lastAssistantContent(flattenHistory(agent.history)), "the answer")
  assert.equal(flattenHistory(agent.history).length, 2, "/new 的判空按拍平条数（外层轮数是 1）")
  const transcript = historyToTranscript(flattenHistory(agent.history))
  assert.equal(transcript.includes("messages"), false, "抄本不含 messages 外壳")
  assert.match(transcript, /the answer/)
})

// ── 验收 13：结构三条判据 ──
test("结构判据：四个按拍平下标猜轮的字段名与 pushTurnReal 全仓零命中", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs")
  const { join } = await import("node:path")
  const roots = ["../../thincoder-core", "../../thincoder-cli/src", "../../thincoder-vscode/src", "../../thincoder-desktop/src"]
  const dead = ["_turnStartLen", "_turnResponseEnd", "_runStartHistoryLen", "_usageAtLen", "pushTurnReal"]
  const hits = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === "node_modules" || name === "dist") continue
      const p = join(dir, name)
      const st = statSync(p)
      if (st.isDirectory()) { walk(p); continue }
      if (!/\.(mjs|js)$/.test(name)) continue
      const text = readFileSync(p, "utf8")
      for (const d of dead) if (text.includes(d)) hits.push(`${p} :: ${d}`)
    }
  }
  for (const r of roots) walk(new URL(r, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))
  assert.deepEqual(hits, [], "四个下标字段与 pushTurnReal 一个都不剩（含注释）")
})

// ── 验收 14：五处新签名的缺参在调用点就拒 ──
test("缺参就拒：setInject ∥ pushInject ∥ contextReading ∥ applyCompression ∥ buildDualEndPreview 各自点名参数", async () => {
  const { buildDualEndPreview } = await import("../../thincoder-core/agent/offload.mjs")
  const agent = newAgent()
  assert.throws(() => setInject(agent, undefined, "x"), /unknown slot/)
  assert.throws(() => pushInject(agent, null), /message object/)
  assert.throws(() => contextReading(agent), /extras.*required/)
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u" })
  assert.throws(() => applyCompression(agent, 0, 0, "note", undefined), /workState/)
  assert.throws(() => buildDualEndPreview("text"), /budget.*required/)
})
// ── 验收 15（口径 A 实测支）：基线的位置必须是稳定形，否则「之后新增的消息」永远补不上 ──
// 真值写点（`agent/turn-loop.mjs`）记「最后一个轮元素 + 它此刻的内层长度」。写成 `{ turn: 轮元素数, msg: 0 }`
// 在写入那一刻下标相同，但 `flatIndexOf` 对 `turn === 轮元素数` 是拿各轮内层之和现算的——末轮一长，它就前移，
// 后缀恒空（工具结果、assistant 的 tool_calls 一条都不计入 `total`）。这条用例钉住两种形的差别。
test("实测基线位置：`{ turn: 轮元素数, msg: 0 }` 会随末轮增长前移，稳定形不动", () => {
  const agent = newAgent()
  beginTurn(agent)
  pushReal(agent, { role: "user", content: "u" })
  const unstable = { turn: agent.history.length, msg: 0 }
  const stable = { turn: agent.history.length - 1, msg: agent.history.at(-1).messages.length }
  assert.equal(flatIndexOf(agent.history, unstable), 1, "写入那一刻两形同值")
  assert.equal(flatIndexOf(agent.history, stable), 1)
  pushReal(agent, { role: "assistant", content: "a" })
  assert.equal(flatIndexOf(agent.history, unstable), 2, "不稳定形跟着末轮长到线尾：后缀被吃掉")
  assert.equal(flatIndexOf(agent.history, stable), 1, "稳定形不动：后缀仍从它之后算起")
})