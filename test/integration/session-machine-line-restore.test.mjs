/**
 * session-machine-line-restore.test.mjs — 集成场景 CLI 57-1 ∥ CLI 57-2（`test/rtm/loop.md`「CLI 57」；
 * 机制正文 = `docs/core/design/SESSION.md` §2「槽 JSON 与恢复」与 `docs/core/design/CONTEXT-COMPACTION.md`
 * §6「摘要与恢复」）。
 *
 * 业务入口 = 真 CLI 子进程 `node bin/thincoder.mjs acp`：真 CLI 里让上下文压过一次、关进程重开同一会话再问一句
 * （夹具 `test/integration/fixtures/acp-cli.mjs`；模型侧 = 本地脚本化假 Anthropic 端点，零外网、零付费端点）。
 * 两个用例共用同一次场景（同一条压缩过的槽、同一次重开）——夹具只跑一遍，结果两读。
 *
 * 可观察结果（57-1）：退出前那条机读线整条在槽里；重开后第一条请求的头部是压缩摘要、被摘要那一轮不再回来、
 * 保留窗内的轮仍在；重开这一程落盘之后，槽里 `contextHistory` 的前段与退出前那条逐条同内容。
 * 可观察结果（57-2）：重开后的状态行百分比取自装回的那条线（读数面与 CLI 16 同一个：`ctxCacheOf` →
 * `renderStatus`）——槽里多一条只存在于 `turns` 的轮记录，读数不变；读数低于同一槽按未压缩全史算出的高度。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/session-machine-line-restore.test.mjs`
 */
import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
// 收尾尽力面单源（`docs/core/design/TESTING.md` §4.6）：清理失败不判红整档，但要可见。
import { removeTempDirBestEffort } from "../teardown.mjs"

import { fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"
import { openSession, say, startCli } from "./fixtures/acp-cli.mjs"
import { _resetSessionsDirForTest, _setSessionsDirForTest, slotPath } from "../../thincoder-core/session-slots.mjs"
import { applySession, sessionReading } from "../../thincoder-core/session-lifecycle.mjs"
import { createAgent } from "../../thincoder-core/agent.mjs"
import { contextReading, tokenRatioOf } from "../../thincoder-core/token-window.mjs"
import { resolveWorkMode } from "../../thincoder-core/config.mjs"
import { ctxCacheOf } from "../../thincoder-cli/src/tui/render-loop.mjs"
import { renderStatus } from "../../thincoder-cli/src/tui/status-line.mjs"

// ─── 端侧（VSC）回退线夹具的宿主壳：`vscode` 包的桩 + 它自己的临时项目根 ───────────────
// 57-1 ∥ 57-2 走真子进程，不需要壳；57-3 判的是端侧面板的两个函数（`activeLines` → `saveLines`），
// 它们静态 import `vscode`，故只给这一个模块说明符装桩（先例 = `test/integration/vsc-work-mode.test.mjs`）。
const vscRoot = mkdtempSync(join(tmpdir(), "tc-int-vsc-line-57-"))
const VSC_PROJ = join(vscRoot, "proj")
mkdirSync(VSC_PROJ, { recursive: true })
const vscStubPath = join(vscRoot, "vscode-stub.mjs")
writeFileSync(vscStubPath, `export const window = { showInformationMessage: async () => undefined, showErrorMessage: () => undefined, showWarningMessage: async () => undefined, onDidChangeActiveTextEditor: () => ({ dispose() {} }), createOutputChannel: () => ({ appendLine() {}, dispose() {}, show() {} }), createStatusBarItem: () => ({ show() {}, hide() {}, dispose() {} }) }
export const workspace = { workspaceFolders: [{ uri: { fsPath: ${JSON.stringify(VSC_PROJ)} }, name: "proj", index: 0 }], getConfiguration: () => ({ get: (_k, d) => d, update: async () => {} }), onDidChangeConfiguration: () => ({ dispose() {} }), onDidChangeWorkspaceFolders: () => ({ dispose() {} }), getWorkspaceFolder: () => null, findFiles: async () => [], fs: {} }
export const commands = { registerCommand: () => ({ dispose() {} }), executeCommand: async () => undefined }
export const env = { clipboard: { readText: async () => "" } }
export const languages = { getDiagnostics: () => [] }
export const extensions = { all: [], getExtension: () => undefined }
export const Uri = { file: (p) => ({ fsPath: p, toString: () => String(p) }), parse: (p) => ({ fsPath: p, toString: () => p }), joinPath: (...a) => ({ fsPath: a.join("/"), toString: () => a.join("/") }) }
export const EventEmitter = class { constructor() { this.event = () => ({ dispose() {} }) } fire() {} dispose() {} }
export const Disposable = class { constructor(f) { this.dispose = f ?? (() => {}) } static from() { return { dispose() {} } } }
export const Position = class { constructor(l, c) { this.line = l; this.character = c } }
export const Range = class { constructor(a, b) { this.start = a; this.end = b } }
export const ThemeIcon = class { constructor(id) { this.id = id } }
export const ViewColumn = { One: 1, Two: 2, Active: -1, Beside: -2 }
export const ConfigurationTarget = { Global: 1, Workspace: 2 }
export const ProgressLocation = { Notification: 15 }
export const StatusBarAlignment = { Left: 1, Right: 2 }
export const TreeItemCollapsibleState = { None: 0 }
export const CancellationTokenSource = class { constructor() { this.token = { isCancellationRequested: false, onCancellationRequested: () => ({ dispose() {} }) } } cancel() {} dispose() {} }
`)
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "vscode") return { url: pathToFileURL(vscStubPath).href, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})
after(() => removeTempDirBestEffort(vscRoot))

const SCENE_TIMEOUT_MS = 240_000
const MODEL = "claude-sonnet-5"
const PROVIDER = { name: "fake-anthropic", format: "anthropic", model: MODEL, apiKey: "test-key" }
const NOTE_BODY = "PINEAPPLE-57"
const SUMMARY_NOTE = "SUMMARY: earlier work compressed."
/** 被摘要那一轮的用户请求：唯一探针 + 够长的正文。
 *  各问句带一段 CJK 正文的理由 = 读数要看得见：状态行的 `context N%` 在 0% 时不显示（零值不显示门在端侧），
 *  而压缩收益是「装回的线比未压缩全史小一截」——两边都得有可比的 token 量，那条差才落成一个百分比。 */
const SUMMARIZED_PROBE = "ALPHA-57"
const FIRST_QUESTION = `${SUMMARIZED_PROBE} 先读 note.txt 再把它讲的几件事按条目复述一遍：${"按条目复述的内容。".repeat(1200)}`
const SECOND_QUESTION = `Anything else I should know before we move on? ${"保留窗里的背景。".repeat(600)}`
const THIRD_QUESTION = `One more thing: what should we do next? ${"保留窗里的下一步。".repeat(600)}`
const COMPACT_QUESTION = `Now compact what we have before we go on. ${"压缩前的最后一段记录。".repeat(1000)}`
const REOPEN_QUESTION = "What did we decide about the note?"

/** 假家目录 config（两程共用一个 home——同一个会话槽要在同一处被读到）。
 *  `MODEL` 取大窗格模型：本仓当前固定开销（system + 工具 schema）已超过 128K 窗格模型的请求上限，
 *  而本例要验的是机读线的落槽与装回，不是窗格——夹具选大窗模型，场景才真的跑得到业务行为。 */
function writeConfig(home, port) {
  mkdirSync(join(home, ".thincoder"), { recursive: true })
  writeFileSync(join(home, ".thincoder", "config.json"), JSON.stringify({
    defaultModel: `fake-anthropic:${MODEL}`,
    providers: [{ name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key" }],
  }, null, 2))
}

/** 一条消息的全部文本块（Anthropic 形：`content` 可能是串，也可能是 text 块数组）。 */
const textBlocks = (messages) => (messages ?? []).flatMap((m) => {
  const parts = Array.isArray(m?.content) ? m.content : [{ type: "text", text: m?.content }]
  return parts.filter((b) => b?.type === "text").map((b) => String(b.text ?? ""))
})

/** 盘上那份槽 JSON 原文（判据取盘面，不取内存态）：子进程的会话目录 = `<home>/.thincoder/sessions`。 */
function readSlot(home, cwd, sessionId) {
  _setSessionsDirForTest(join(home, ".thincoder", "sessions"))
  try {
    return JSON.parse(readFileSync(slotPath(cwd, Number(sessionId)), "utf8"))
  } finally {
    _resetSessionsDirForTest()
  }
}

const summaryCalls = (ep) => ep.requests.filter((r) => r.summary).length

/**
 * 一次场景 = 两程进程：第一程四轮对话（第 1 轮带工具），第 4 轮请模型主动压缩，随后关进程；
 * 第二程 `session/load` 同一会话再问一句。两个用例共读这一份结果。
 */
async function runScene() {
  const home = mkdtempSync(join(tmpdir(), "tc-int-home-57-"))
  const cwd = mkdtempSync(join(tmpdir(), "tc-int-cwd-57-"))
  writeFileSync(join(cwd, "note.txt"), `${NOTE_BODY}\n`)
  const children = []
  const endpoints = []
  const cleanup = async () => {
    for (const cli of children) await cli.stop()
    for (const ep of endpoints) await ep.close()
    removeTempDirBestEffort(home)
    removeTempDirBestEffort(cwd)
  }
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
  try {
    // ── 第一程：真 CLI 里四轮对话，第 4 轮请求模型主动压缩（`context` 工具）──
    // 自动阈值触发在本套件不可达（压缩线 600K 在固定开销与短对话之上）；可走的真支 = 模型主动压缩，
    // 它走同一条 `applyCompression` ⇒ 同一条落槽 ∥ 恢复路。四轮是为了让保留窗（最近 2 轮）之外的第 1 轮
    // 真的被摘要吞掉——保留窗停在压缩切点之前，三轮之后第 1 轮才落进中段。
    const first = await endpointFor({
      callsAt: {
        1: [{ id: "toolu_57_read", name: "read", input: { path: "note.txt" } }],
        5: [{ id: "toolu_57_compact", name: "context", input: { action: "compact", focus: "keep the note facts for the work coming next" } }],
      },
    })
    const cli1 = launch()
    const sessionId = await openSession(cli1, cwd)
    assert.match(await say(cli1, sessionId, FIRST_QUESTION), new RegExp(NOTE_BODY), "第 1 轮回复应引用工具结果")
    await say(cli1, sessionId, SECOND_QUESTION)
    await say(cli1, sessionId, THIRD_QUESTION)
    await say(cli1, sessionId, COMPACT_QUESTION)
    assert.equal(summaryCalls(first), 1, `第一程应恰好压过一次（真摘要），实读 ${summaryCalls(first)}`)
    await cli1.stop()
    const exitSlot = readSlot(home, cwd, sessionId)

    // ── 第二程：关进程重开同一会话再问一句 ──
    const second = await endpointFor({ calls: [{ id: "toolu_57_hist", name: "read_history", input: { tool: "read", limit: 5 } }] })
    const cli2 = launch()
    const init = await cli2.request("initialize", { protocolVersion: 1, clientCapabilities: {} })
    assert.equal(init.error, undefined, `第二程 initialize 被拒：${JSON.stringify(init.error)}`)
    const loaded = await cli2.request("session/load", { sessionId })
    assert.equal(loaded.error, undefined, `装载同一会话失败：${JSON.stringify(loaded.error)}｜stderr: ${cli2.stderr.slice(-2000)}`)
    const reply = await say(cli2, sessionId, REOPEN_QUESTION)
    await cli2.stop()
    const restartedSlot = readSlot(home, cwd, sessionId)

    return { cwd, home, sessionId, first, second, exitSlot, restartedSlot, reply, cleanup }
  } catch (error) {
    await cleanup()
    throw error
  }
}

let shared = null
before(async () => { shared = await runScene() }, { timeout: SCENE_TIMEOUT_MS })
after(async () => { await shared?.cleanup() })

test("CLI 57-1 正常：重开后装回的机读线与退出前逐条一致，被摘要的轮不再回来", { timeout: SCENE_TIMEOUT_MS }, async () => {
  const { exitSlot, restartedSlot, first, second } = shared
  const exitLine = exitSlot.contextHistory

  // ① 退出前的机读线整条在槽里（存的就是那条线本身）
  assert.ok(Array.isArray(exitLine) && exitLine.length > 0, "退出前槽里那条机读线在场")
  assert.equal(Object.hasOwn(exitSlot, "activeRaw"), false, "槽里不再有只喂被删恢复面的 activeRaw 键")
  assert.equal(JSON.stringify(exitLine).includes(SUMMARIZED_PROBE), false, "前置：第 1 轮已被摘要吞出机读线")

  // ② 重开后首条请求的头部就是压缩摘要——它住 A 段 `compaction-summary` 格，装配序
  //    `system → C → 压缩摘要 → 对话（头块贴首条真实用户消息、A 其余 9 格并成一块贴最后一条用户消息）→ B`
  //    （§1「压缩摘要的位置」）；本场景累积段为空，所以它排在 `messages` 的第一条、对话首条之前。
  const opened = second.requests.map((r) => r.body)
  assert.ok(opened.length >= 1, "第二程确实发了请求")
  const openedTexts = textBlocks(opened[0].messages)
  const openedText = openedTexts.join("\n")
  assert.equal(openedText.includes(SUMMARY_NOTE), true, `重开后请求里应带压缩摘要，实际：${openedText.slice(0, 200)}`)
  const summaryAt = opened[0].messages.findIndex((m) => textBlocks([m]).includes(SUMMARY_NOTE))
  assert.equal(summaryAt, 0, `压缩摘要应排在对话首条之前（累积段为空时紧随 system），实得下标 ${summaryAt}：${openedText.slice(0, 300)}`)

  // ②b 重开后那一条请求里会话头块**恰 1 处**：装回的机读线上没有它（它不落线），run 起点重算重存一次，
  //     落在第一条真实用户消息的副本里，不叠加第二处，也不另占消息位。
  const headAt = openedTexts.filter((t) => t.includes("[System reminder: session head")).length
  assert.equal(headAt, 1, `重开后会话头块应恰一处，实得 ${headAt}：${openedText.slice(0, 300)}`)
  assert.equal(openedTexts.filter((t) => t.startsWith("[System reminder: session head")).length, 0, "头块不另成一条注入消息（贴在本条用户消息的副本上）")

  // ③ 被摘要那一轮不回来：用户请求与它的工具调用 ∥ 结果都不在线上
  assert.equal(openedText.includes(SUMMARIZED_PROBE), false, `被摘要轮的用户请求不得再装回来：${openedText.slice(0, 2000)}`)
  assert.equal(JSON.stringify(opened[0].messages).includes("toolu_57_read"), false, "被摘要轮的工具调用与结果不得再装回来")

  // ④ 保留窗内的轮仍在线上（压缩只吞中段）
  assert.equal(openedText.includes(COMPACT_QUESTION), true, `保留窗内的轮应仍在线上：${openedText.slice(0, 2000)}`)

  // ⑤ 逐条一致：重开这一程落盘之后，槽里那条线的前段 = 退出前那条（后段是本回合新长出来的消息）
  assert.ok(restartedSlot.contextHistory.length > exitLine.length, "重开这一程落盘后线上多出本回合的消息")
  assert.deepEqual(
    restartedSlot.contextHistory.slice(0, exitLine.length),
    exitLine,
    "退出前那条机读线整条装回（逐条同内容、同序）",
  )

  // ⑥ 上游无 role 类 400
  assert.equal(first.rejections.length, 0, `第一程上游无 role 类 400：${first.rejections.join("｜")}`)
  assert.equal(second.rejections.length, 0, `第二程上游无 role 类 400：${second.rejections.join("｜")}`)
})

test("CLI 57-2 正常：状态行百分比取自装回的那条线，不回到压缩前的高度", { timeout: SCENE_TIMEOUT_MS }, async () => {
  const { cwd, restartedSlot } = shared
  const data = restartedSlot
  const opts = { providers: [PROVIDER], fallback: PROVIDER, defaultModel: `fake-anthropic:${MODEL}`, workMode: resolveWorkMode(undefined) }

  // ① 恢复后的读数面（CLI 16 那一个）：状态行 `context X%` = 核整量读数
  const agent = createAgent({ cwd, provider: PROVIDER })
  applySession(agent, data)
  const coreReading = contextReading(agent, agent?._ctxBasis?.overhead ?? {}).pct
  const statusPct = renderStatus(statusState(ctxCacheOf(agent, null)), agent, 120, []).match(/context (\d+)%/)?.[1]
  assert.notEqual(statusPct, undefined, `状态行没画出 context 段（读数为 0 时端侧不显示）——本例靠问句正文撑出非零读数：${coreReading}%`)
  assert.equal(Number(statusPct), coreReading, `状态行百分比应等于核读数，实际 ${statusPct} vs ${coreReading}%`)

  // ② 打开态读数与恢复后读数**两个口径**：打开态没有 agent、从未发过请求 ⇒ 无真值、也无 system ∥ tools 两段，
  //    仍是仅 history 的估算；恢复后的状态行是整量、实测优先。本场景两者都还没跑过 run（extras 空），
  //    所以数值可以相等——它们相等不等于同源，一旦有过一次请求，整量读数 ≥ 仅 history 估算。
  const opening = sessionReading(data, opts)
  assert.ok(opening <= coreReading, `打开态（仅 history 估算）${opening}% 不得超过恢复后整量读数 ${coreReading}%`)

  // ③ 只存在于 `turns` 的轮不参与读数（不按轮记录重投影）
  const ghost = { userRequest: `GHOST-57 ${"x".repeat(20_000)}`, finalResponse: "GHOST-57", taskState: null }
  assert.equal(sessionReading({ ...data, turns: [...(data.turns ?? []), ghost] }, opts), opening, "turns 里多一条不在线上的轮记录，读数不变")

  // ④ 不回到压缩前的高度：同一槽按未压缩全史（`history` 回退）读出的值更高
  const uncompacted = sessionReading({ ...data, contextHistory: [] }, opts)
  assert.ok(opening < uncompacted, `读数不得回到压缩前的高度：装回线 ${opening}% vs 未压缩全史 ${uncompacted}%`)
})

/** 状态行最小状态夹具（渲染只读这些位；与 CLI 16 同一份读数面）。 */
function statusState(ctxCache) {
  return {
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
  }
}
// ─── CLI 57-3：端侧回退线（槽里没有 `contextHistory`）───────────────────────────────────

/** 旧槽 ∥ 迁移前槽的人读线：两条真实消息，机读线一项也没有。 */
const FALLBACK_MESSAGES = [
  { role: "user", content: "FALLBACK-57 先读 note.txt 再复述" },
  { role: "assistant", content: "FALLBACK-57 note 讲的是三件事" },
]

/**
 * 判据（端侧回退线）：槽里**没有** `contextHistory` ⇒ 打开后第一次保存不抛，落盘的 `contextHistory`
 * 是外层轮数组、原消息逐条还在。
 * 驱动面 = 端侧面板的两个真函数（`panel-session.mjs` 的 `activeLines` → `saveLines`），槽写面用的是
 * 端壳同一套 `session-io`；不构造 `ChatPanel`（两个函数都收 `slotOverride`，传了就不读面板状态）。
 * 红侧读数 = 把 `activeLines` 的回退支改回扁平形 ⇒ `saveLines` 抛 `contextHistory element 0 is not a turn`。
 */
test("CLI 57-3 端侧回退线：槽里没有 contextHistory，打开后第一次保存不抛，落盘仍是外层轮数组", async () => {
  const sessionIo = await import("../../thincoder-vscode/src/extension/session-io.mjs")
  const { activeLines, saveLines } = await import("../../thincoder-vscode/src/extension/panel-session.mjs")
  const sessions = join(vscRoot, "sessions")
  mkdirSync(sessions, { recursive: true })
  sessionIo._setSessionsDirForTest(sessions)
  try {
    // 夹具前提 = 迁移前槽：有人读线，**没有** `contextHistory` 这一项（不是空数组，是根本没有）。
    sessionIo.saveSessionToSlot(VSC_PROJ, 1, {
      version: 2, cwd: VSC_PROJ, title: "", history: FALLBACK_MESSAGES,
      tasks: [], planMode: false, goal: null, autoApprove: false, advisor: null,
    })
    assert.ok(sessionIo.loadSlot(VSC_PROJ, 1), "夹具前提：槽已落盘且可读")

    // 打开 = `panel._activeLines()`
    const panel = {}
    const lines = activeLines(panel, 1)
    // 打开后第一次保存：**不包 try**——红侧读数就是这里抛出的那行 TypeError 原文
    saveLines(panel, lines.fullHistory, lines.contextHistory, {}, 1)

    // 落盘的机读线 = 外层轮数组，原消息逐条还在、同序
    const saved = sessionIo.loadSlot(VSC_PROJ, 1)
    assert.ok(Array.isArray(saved.contextHistory) && saved.contextHistory.length > 0,
      `落盘的 contextHistory 是一条非空的机读线：${JSON.stringify(saved.contextHistory)?.slice(0, 400)}`)
    assert.ok(saved.contextHistory.every((turn) => Array.isArray(turn?.messages)),
      `外层每个元素是一轮 { messages }：${JSON.stringify(saved.contextHistory).slice(0, 400)}`)
    assert.deepEqual(
      saved.contextHistory.flatMap((turn) => turn.messages.map((m) => m.content)),
      FALLBACK_MESSAGES.map((m) => m.content),
      "原消息逐条还在（同序、同内容）",
    )
  } finally {
    sessionIo._resetSessionsDirForTest()
  }
})
