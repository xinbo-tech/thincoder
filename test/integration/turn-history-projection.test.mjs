/**
 * turn-history-projection.test.mjs — 集成场景 CLI 1-5 ∥ 1-6（`test/rtm/tooling.md`「CLI 1」；机制正文 =
 * `docs/core/design/CONTEXT-COMPACTION.md` §1.1 ∥ §6 与 `docs/core/design/SESSION.md` §2）。
 *
 * 业务入口 = 真 CLI 子进程 `node bin/thincoder.mjs acp`：本仓 CLI 里唯一同时具备「会话流」「多轮」
 * 「进程重开 + 历史从盘上回放」三项的用户入口；本档扮演 ACP 客户端（NDJSON JSON-RPC，夹具
 * `test/integration/fixtures/acp-cli.mjs`）。
 *
 * 1-5 业务可观察结果：重开后的请求带每一轮的用户消息与助手文本、最近两轮的工具过程（第 3 轮起不再带工具段）；
 * 线上没有任务状态行（不出现机制合成的消息）；**未登记那一段**（在途 ∥ 异常段）的原文；调用与结果逐条配对；
 * 恢复后经 `read_history` 仍可取回更早轮的工具结果。
 * 1-6 业务可观察结果：压缩后重开，压缩摘要排在 `system` 与累积段之后、对话首条之前（其后紧跟对话首条——
 * A 段与会话头块都不产生独立消息），其后只装切割点之后的轮记录、
 * 不含被摘要轮的原文；压缩不重做（重开那一程零摘要请求）；被摘要轮仍可从 `read_history` 取回。
 *
 * 模型侧 = 本地脚本化假 Anthropic 端点（零外网、零付费端点，夹具
 * `test/integration/fixtures/anthropic-endpoint.mjs`）：它在回复里回显本进程实际收到的
 * tool_result 文本，因此「`read_history` 取回了什么」落在回复文本上，断言不必窥探内部形态。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/turn-history-projection.test.mjs`
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { SUMMARY_TEXT, fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"
import { openSession, say, startCli } from "./fixtures/acp-cli.mjs"

const SCENE_TIMEOUT_MS = 240_000
const MODEL = "claude-sonnet-5"
const NOTE_BODY = "PINEAPPLE-42"
const NOTE2_BODY = "MANGO-77"
const FIRST_QUESTION = "Read note.txt and tell me what it says."
const SECOND_QUESTION = "What does note2.txt say?"
const THIRD_QUESTION = "Summarize what we know so far."
const FOURTH_QUESTION = "What does note4.txt say? (this turn will be cut off by the upstream)"
const REOPEN_QUESTION = "What did you need the file for earlier?"

/** 假家目录 config（同一 home 可在两程之间改指向另一个假端点——两程必须连同一个会话槽）。
 *  `MODEL` 取大窗格模型：本仓当前固定开销（system + 工具 schema）已超过 128K 窗格模型的请求上限，
 *  而本档要验的是**历史投影**与**压缩检查点恢复**，不是窗格——夹具选大窗模型，场景才真的跑得到业务行为。 */
function writeConfig(home, port) {
  mkdirSync(join(home, ".thincoder"), { recursive: true })
  writeFileSync(join(home, ".thincoder", "config.json"), JSON.stringify({
    defaultModel: `fake-anthropic:${MODEL}`,
    providers: [{ name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key" }],
  }, null, 2))
}

/** 请求体里的工具块原文（Anthropic 形：assistant 的 `tool_use` ∥ user 的 `tool_result`）。 */
const wireText = (body) => JSON.stringify(body?.messages ?? [])

/** 一条消息的全部文本块（跳过 `[System reminder:` 一类机器注入）。 */
const textBlocks = (messages) => (messages ?? []).flatMap((m) => {
  const parts = Array.isArray(m?.content) ? m.content : [{ type: "text", text: m?.content }]
  return parts.filter((b) => b?.type === "text").map((b) => String(b.text ?? ""))
})

/** 请求体里 tool_use ∥ tool_result 的 id 集（配对判据面：两集合必须相等——机读线上每次调用都应该有结果；
 *  发送面对两种半边也有归一，但补出来的不是原始结果）。 */
const wireToolIds = (messages) => {
  const uses = new Set()
  const results = new Set()
  for (const m of messages ?? []) {
    const blocks = Array.isArray(m?.content) ? m.content : []
    for (const b of blocks) {
      if (b?.type === "tool_use" && b.id) uses.add(b.id)
      if (b?.type === "tool_result" && b.tool_use_id) results.add(b.tool_use_id)
    }
  }
  return { uses, results }
}

/** 一程的公共夹具：临时家目录 + 临时工作目录 + 进程与端点清单（`t.after` 统一收尾）。 */
function scene(t) {
  const home = mkdtempSync(join(tmpdir(), "tc-int-proj-home-"))
  const cwd = mkdtempSync(join(tmpdir(), "tc-int-proj-cwd-"))
  writeFileSync(join(cwd, "note.txt"), `${NOTE_BODY}\n`)
  writeFileSync(join(cwd, "note2.txt"), `${NOTE2_BODY}\n`)
  const children = []
  const endpoints = []
  t.after(async () => {
    for (const cli of children) await cli.stop()
    for (const ep of endpoints) await ep.close()
    removeTempDirBestEffort(home)
    removeTempDirBestEffort(cwd)
  })
  const launch = () => {
    const cli = startCli({ home, cwd })
    children.push(cli)
    return cli
  }
  const endpointFor = async (opts) => {
    const ep = await fakeAnthropic(opts)
    endpoints.push(ep)
    writeConfig(home, ep.port)
    return ep
  }
  return { home, cwd, launch, endpointFor }
}

/** 摘要请求数（`summary: true` 那一族——压缩链路的唯一载荷）。 */
const summaryCalls = (ep) => ep.requests.filter((r) => r.summary).length

test("CLI 1-5 正常：跨轮成形——最近两轮的工具过程带上、第 3 轮起不再带；每一轮的用户消息与助手文本都在，线上没有任务状态行；未登记那一段的原文重开后仍在，恢复后 read_history 仍可回查", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)
  writeFileSync(join(cwd, "note3.txt"), "CHARLIE-33\n")
  writeFileSync(join(cwd, "note4.txt"), "DELTA-44\n")

  // ── 第一程：三轮正常对话（每轮一次工具调用），第四轮的工具结果已入线、随后那次模型请求被上游拒
  //    ⇒ 该轮**不登记**，那一段留在途/异常面；三轮已登记 ⇒ 第 1 轮的工具段被保留窗挤出去 ──
  const first = await endpointFor({
    callsAt: {
      1: [{ id: "toolu_a", name: "read", input: { path: "note.txt" } }],
      3: [{ id: "toolu_b", name: "read", input: { path: "note2.txt" } }],
      5: [{ id: "toolu_c", name: "read", input: { path: "note3.txt" } }],
      7: [{ id: "toolu_d", name: "read", input: { path: "note4.txt" } }],
    },
    failAt: 8,
  })
  const cli1 = launch()
  const sessionId = await openSession(cli1, cwd)
  const firstReply = await say(cli1, sessionId, FIRST_QUESTION)
  assert.match(firstReply, new RegExp(NOTE_BODY), `第一轮回复应引用工具结果，实际：${firstReply}`)
  assert.match(await say(cli1, sessionId, SECOND_QUESTION), new RegExp(NOTE2_BODY), "第二轮回复应引用工具结果")
  assert.match(await say(cli1, sessionId, THIRD_QUESTION), new RegExp("CHARLIE-33"), "第三轮回复应引用工具结果")
  const firstRequests = first.requests.filter((r) => !r.summary)
  assert.match(JSON.stringify(firstRequests.at(-1).body.messages), new RegExp("CHARLIE-33"), "本轮机读线在轮内保留完整工具结果（1-1 的语义不变）")

  const cut = await cli1.request("session/prompt", { sessionId, prompt: [{ type: "text", text: FOURTH_QUESTION }] })
  assert.ok(cut.error, `被上游拒的那一轮应以错误收尾（不登记轮记录），实读：${JSON.stringify(cut.result ?? cut.error)}`)
  await cli1.stop()

  // ── 第二程：重开同一会话（历史从盘上回放），再问一句，并要求模型用 read_history 回查原始结果 ──
  const second = await endpointFor({ calls: [{ id: "toolu_hist", name: "read_history", input: { keyword: NOTE_BODY, limit: 10 } }] })
  const cli2 = launch()
  const init = await cli2.request("initialize", { protocolVersion: 1, clientCapabilities: {} })
  assert.equal(init.error, undefined, `第二程 initialize 被拒：${JSON.stringify(init.error)}`)
  const loaded = await cli2.request("session/load", { sessionId })
  assert.equal(loaded.error, undefined, `装载同一会话失败：${JSON.stringify(loaded.error)}｜stderr: ${cli2.stderr.slice(-2000)}`)
  const reply = await say(cli2, sessionId, REOPEN_QUESTION)

  const opened = second.requests.map((r) => r.body)
  assert.ok(opened.length >= 1, "第二程确实发了请求")
  const openedWire = wireText(opened[0])
  const openedText = textBlocks(opened[0].messages).join("\n")

  // ① 保留窗：最近两轮（第 2、3 轮）的工具过程重开后仍在；第 3 轮及更早不再是旧规则——
  //    第 1 轮的工具调用与结果都不在（按调用 id 判：工具结果正文会在后续回复里被回显，不能当探针）
  assert.equal(openedWire.includes("toolu_a"), false, `保留窗外的第 1 轮工具调用不得再装：${openedWire.slice(0, 1200)}`)
  assert.ok(openedWire.includes("toolu_b"), `第 2 轮的工具调用应在保留窗里：${openedWire.slice(0, 1600)}`)
  assert.ok(openedWire.includes("toolu_c"), `第 3 轮的工具调用应在保留窗里：${openedWire.slice(0, 1600)}`)
  assert.ok(openedText.includes(NOTE2_BODY) || openedWire.includes(NOTE2_BODY), "第 2 轮的工具结果原文在")
  // ② 每一轮的用户消息与助手文本仍在（第 1 轮也在——只丢工具段，不丢轮），线上没有任何任务状态行
  assert.ok(openedText.includes(FIRST_QUESTION), `重开后的请求应带上一轮用户请求，实际：${openedText.slice(0, 1500)}`)
  assert.ok(openedText.includes("Answer to"), `重开后的请求应带上一轮的助手文本，实际：${openedText.slice(0, 1500)}`)
  assert.equal(openedText.includes("[Task state]"), false, `线上不得出现任务状态行，实际：${openedText.slice(0, 1500)}`)
  // ③ 未登记那一段（在途 ∥ 异常段）的原文也在——改造前整段消失（`turns` 非空即短路）
  assert.ok(openedText.includes(FOURTH_QUESTION), `未登记那一段的用户请求原文应仍在，实际：${openedText.slice(0, 2000)}`)
  assert.ok(openedWire.includes("toolu_d"), `未登记那一段的工具调用原文应仍在，实际：${openedWire.slice(0, 2000)}`)
  assert.ok(openedWire.includes("DELTA-44"), `未登记那一段的工具结果原文应仍在，实际：${openedWire.slice(0, 2000)}`)
  // ④ 配对：每一条 tool_use 都有对应的 tool_result，反之亦然（孤立配对的首个请求必 400）
  const { uses, results } = wireToolIds(opened[0].messages)
  assert.deepEqual([...results].sort(), [...uses].sort(), `机读线上有孤立配对：uses=${[...uses]} results=${[...results]}`)
  // ⑤ 保留窗外那轮的工具结果仍可从人读线回查（它的工具结果被回显进最终回复）
  assert.match(reply, new RegExp(NOTE_BODY), `恢复后 read_history 应仍能取回更早轮的工具结果，实际回复：${reply}`)
  assert.equal(second.rejections.length, 0, `上游无 role 类 400：${second.rejections.join("｜")}`)
  assert.equal(first.rejections.length, 0, `第一程上游无 role 类 400：${first.rejections.join("｜")}`)
})

test("CLI 1-6 正常：压缩检查点恢复——压缩摘要排在 `system` 与累积段之后、对话首条之前，只装切割点之后的轮记录，压缩不重做", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)

  // ── 第一程：三轮正常对话（第 1 轮带工具），第 4 轮请求模型主动压缩（`context` 工具）──
  // 自动阈值触发在**本套件不可达**：压缩线（1M 窗格的 600K）在本套件固定开销（system + tools）与两轮
  // 对话的历史之上，短对话长不到那条线（与夹具档头同一说法）。可走的真支 = 模型主动压缩（force），
  // 它走的是同一条 `applyCompression` ⇒ 同一条检查点落槽 / 恢复路（批档 §5 记这一处差别）。
  // 为何要三轮：保留窗（最近 2 轮）落在与 prune 同一个保护尾里（`CONTEXT-COMPACTION.md` §1.2），
  // 压缩的中段停在保留窗起点——只有前两轮之后再多一轮，第 1 轮才真的会被摘要吞掉。
  const first = await endpointFor({
    callsAt: {
      1: [{ id: "toolu_1_6", name: "read", input: { path: "note.txt" } }],
      5: [{ id: "toolu_compact", name: "context", input: { action: "compact", focus: "keep the note facts for the work coming next" } }],
    },
  })
  const cli1 = launch()
  const sessionId = await openSession(cli1, cwd)
  const firstReply = await say(cli1, sessionId, FIRST_QUESTION)
  assert.match(firstReply, new RegExp(NOTE_BODY), `第 1 轮回复应引用工具结果，实际：${firstReply}`)
  await say(cli1, sessionId, THIRD_QUESTION)
  await say(cli1, sessionId, "Anything else I should know before we move on?")
  await say(cli1, sessionId, "Now compact what we have before we go on.")
  assert.equal(summaryCalls(first), 1, `第一程应恰好压过一次（真摘要），实读 ${summaryCalls(first)}`)
  // 压缩后那一次对话请求的 system ∥ tools 前缀（RTM 1-6「前缀同形」的对照面）
  const postCompact = first.requests.filter((r) => !r.summary).at(-1).body
  await cli1.stop()

  // ── 第二程：重开同一会话再问一句——压缩不重做，压缩摘要排在会话历史流的头部 ──
  const second = await endpointFor({ calls: [{ id: "toolu_hist2", name: "read_history", input: { tool: "read", limit: 5 } }] })
  const cli2 = launch()
  const init = await cli2.request("initialize", { protocolVersion: 1, clientCapabilities: {} })
  assert.equal(init.error, undefined, `第二程 initialize 被拒：${JSON.stringify(init.error)}`)
  const loaded = await cli2.request("session/load", { sessionId })
  assert.equal(loaded.error, undefined, `装载同一会话失败：${JSON.stringify(loaded.error)}｜stderr: ${cli2.stderr.slice(-2000)}`)
  const reply = await say(cli2, sessionId, REOPEN_QUESTION)

  const opened = second.requests.map((r) => r.body)
  assert.ok(opened.length >= 1, "第二程确实发了请求")
  const openedText = textBlocks(opened[0].messages).join("\n")
  const openedWire = wireText(opened[0])

  // ① 压缩摘要在请求里，且排在会话历史流的头部（§1「压缩摘要的位置」）：system → 累积段 → 压缩摘要 → 对话首条。
  //   本形把 `system` 提到请求顶层（③ 拿 `opened[0].system` 对照），本场景累积段为空 ⇒ 该格就是 `messages` 的第一条；
  //   块本身是本次摘要正文逐字（夹具回给摘要请求的那一句），整条请求里恰好一份。
  const summaryBlocks = textBlocks(opened[0].messages).filter((t) => t === SUMMARY_TEXT)
  assert.equal(summaryBlocks.length, 1, `重开后首请求应带一份压缩摘要（= 本次摘要正文逐字），实读 ${summaryBlocks.length} 份：${openedText.slice(0, 1500)}`)
  const summaryAt = opened[0].messages.findIndex((m) => textBlocks([m]).includes(SUMMARY_TEXT))
  assert.equal(summaryAt, 0, `压缩摘要应排在对话首条之前（累积段为空时紧随 system），实得下标 ${summaryAt}：${openedText.slice(0, 1500)}`)
  assert.ok(opened[0].messages.length > 1, "摘要之后还有对话本体")
  // ①b 本批：重开后的那一发请求里，A 段与会话头块都不产生独立消息——压缩摘要之后紧跟对话首条；
  //     头块落在一条用户消息的副本里（装回的线上没有它，run 起点重算一次）。
  assert.notEqual(String(opened[0].messages[summaryAt + 1]?.content ?? "").startsWith("[System reminder:"), true, "压缩摘要之后紧跟对话首条（中间没有独立注入消息）")
  assert.equal(opened[0].messages.filter((m) => typeof m.content === "string" && m.content.startsWith("[System reminder: session head")).length, 0, "会话头块不另成一条注入消息")
  const headHits = textBlocks(opened[0].messages).filter((t) => t.includes("[System reminder: session head")).length
  assert.equal(headHits, 1, `重开后会话头块应恰一处，实读 ${headHits}：${openedText.slice(0, 1500)}`)
  // ② 不含被摘要轮的原文（第 1 轮的用户请求与它的工具过程都不该再被投影回来）——
  //     工具那一侧按**调用 id** 判：后续轮次的回复会回显窗内工具结果的正文，正文不能当探针；
  //     而保留窗内那一轮自己的工具结果（`toolu_compact`）本来就该在，所以不能整面判 `tool_result`。
  assert.equal(openedText.includes(FIRST_QUESTION), false, `被摘要轮的用户请求不得再装：${openedText.slice(0, 2000)}`)
  assert.equal(openedWire.includes("toolu_1_6"), false, `被摘要轮的工具调用与结果不得再装：${openedWire.slice(0, 1500)}`)
  // ③ 压缩不重做（重开那一程零摘要请求，且 system ∥ tools 前缀与压缩后那一次同形）
  assert.equal(summaryCalls(second), 0, `重开那一程不得再发摘要请求，实读 ${summaryCalls(second)}`)
  assert.deepEqual(opened[0].tools, postCompact.tools, "重开后首请求的 tools 声明与压缩后那一次同形（没重做前缀）")
  assert.deepEqual(opened[0].system, postCompact.system, "重开后首请求的 system 与压缩后那一次同形")
  // ④ 被摘要轮仍可从 read_history 取回
  assert.match(reply, new RegExp(NOTE_BODY), `被摘要轮的原始工具结果应仍可取回，实际回复：${reply}`)
  assert.equal(second.rejections.length, 0, `上游无 role 类 400：${second.rejections.join("｜")}`)
})
