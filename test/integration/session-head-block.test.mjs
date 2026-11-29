/**
 * session-head-block.test.mjs — 集成用例 CLI 64-1 ∥ CLI 64-2（`test/RTM.md` 的 `CLI 64`，属册 `loop`；
 * 编号先立、标题后写），以及同一个人读面的 CLI 66-1（执行器身份）与 CLI 70-1 ∥ CLI 70-2 ∥ CLI 70-3
 * （网页搜索面两态与两档 persona 的会话头字段镜像）。
 * 用例设计 = 批次档 §2「集成增量」；机制正文 =
 * `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」∥「网页搜索面那一行」∥「注入贴在哪一条消息上」。
 *
 * 目的：会话内恒定的那八项不再每轮重发，也不再各占一条消息——它们贴在线里某条用户消息的副本上，
 * 每轮只留真正会变的三格，压缩之后头块按当前值重写一次。其中执行器身份那一行（`· Shell:`）由
 * `docs/core/design/BASH-EXECUTOR-FACE.md` §2「接口契约」定形，`CLI 66-1` 单独判它；
 * 网页搜索面那一行（`· Web search:`）由 `CLI 70-1` ∥ `CLI 70-2` 判（`MCP: none` ∥ `none matched by name` 两态），整行从不省略。
 * 两份 persona 的会话头字段清单各镜像这八项、顺序与块一致，`CLI 70-3` 从两档真装配走到真请求的 `system` 判它。
 *
 * 业务入口：64-1 = 真 CLI 子进程（`test/integration/fixtures/acp-cli.mjs`）发一句、读这一发请求体；
 * 再让机读线跨过压缩线压一次（模型主动调 `context` 工具），读压后那一发请求体。
 * 64-2 = 核跑环 + TUI 真命令处理器（`handleTinyCommand`，与 CLI 50 同一入口）切档，随后关进程重开同一会话。
 * 70-3 = 同一夹具以 normal ∥ engineering 各走一次真 `createAgent` ∥ `runAgent`，读各自首发请求的 `system`。
 * 模型侧 = 本地脚本化假 Anthropic 端点（零外网、零付费端点）。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/session-head-block.test.mjs`
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"
import { openSession, say, startCli } from "./fixtures/acp-cli.mjs"

const SCENE_TIMEOUT_MS = 240_000
const MODEL = "claude-sonnet-5"
const FIRST_QUESTION = "Read note.txt and tell me what it says."
const SECOND_QUESTION = "Summarize what we know so far."
const COMPACT_QUESTION = "Compact what we have before we go on."

/** 会话头块首行的识别前缀（与 `thincoder-core/agent/setup-reminders.mjs` 的 `SESSION_HEAD_PREFIX` 同形）。 */
const HEAD = "[System reminder: session head —"
/** 每轮块的识别面：`time` 格是每回合都写的那一格（压在最后一条用户消息上）。 */
const TURN_TIME = "[System reminder: current time is"
/** B 段一次性事件（各占一条消息是它的常态，不在本条判域）。 */
const B_PREFIXES = ["[Relevant documentation", "[Relevant memories", "[System reminder: process restarted"]

const textBlocks = (messages) => (messages ?? []).flatMap((m) => {
  const parts = Array.isArray(m?.content) ? m.content : [{ type: "text", text: m?.content }]
  return parts.filter((b) => b?.type === "text").map((b) => String(b.text ?? ""))
})
const msgText = (m) => {
  const parts = Array.isArray(m?.content) ? m.content : [{ type: "text", text: m?.content }]
  return parts.map((b) => String(b?.text ?? "")).join("\n")
}
/** A 段里以注入头自成一处的消息（B 段一次性事件不算）。 */
const standaloneASlots = (messages) => (messages ?? []).filter((m) => {
  const t = msgText(m)
  return t.startsWith("[System reminder:") && !B_PREFIXES.some((p) => t.startsWith(p))
})

/** 一程的公共夹具（同 `turn-history-projection.test.mjs` 的 scene）。 */
function scene(t) {
  const home = mkdtempSync(join(tmpdir(), "tc-int-head-home-"))
  const cwd = mkdtempSync(join(tmpdir(), "tc-int-head-cwd-"))
  writeFileSync(join(cwd, "note.txt"), "PINEAPPLE-64\n")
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
    mkdirSync(join(home, ".thincoder"), { recursive: true })
    writeFileSync(join(home, ".thincoder", "config.json"), JSON.stringify({
      defaultModel: `fake-anthropic:${MODEL}`,
      providers: [{ name: "fake-anthropic", baseURL: `http://127.0.0.1:${ep.port}/v1`, format: "anthropic", apiKey: "test-key" }],
      agent: { planningNextMoves: false },
    }, null, 2))
    return ep
  }
  return { home, cwd, launch, endpointFor }
}

test("CLI 64-1 正常：一次请求里注入不另占消息位——头块贴首条真实用户消息、A 块贴最后一条用户消息，压后仍 0 条独立注入消息", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)
  const endpoint = await endpointFor({
    callsAt: {
      1: [{ id: "toolu_head", name: "read", input: { path: "note.txt" } }],
      4: [{ id: "toolu_compact", name: "context", input: { action: "compact", focus: "keep the note facts" } }],
    },
  })
  const cli = launch()
  const sessionId = await openSession(cli, cwd)
  await say(cli, sessionId, FIRST_QUESTION)
  await say(cli, sessionId, SECOND_QUESTION)
  await say(cli, sessionId, COMPACT_QUESTION)
  assert.equal(endpoint.requests.filter((r) => r.summary).length, 1, "本场确实压过一次（真摘要请求发出）")

  // ① 首发请求：头块与 A 块都在用户消息里，不另占消息位
  const first = endpoint.requests.find((r) => !r.summary).body
  assert.equal(standaloneASlots(first.messages).length, 0, `首发请求不该有独立注入消息：${JSON.stringify(standaloneASlots(first.messages).map(msgText)).slice(0, 400)}`)
  const firstUserAt = first.messages.findIndex((m) => m?.role === "user" && msgText(m).includes(FIRST_QUESTION))
  assert.ok(firstUserAt >= 0, "首发请求里有第一条真实用户消息")
  assert.ok(msgText(first.messages[firstUserAt]).includes(HEAD), `头块应贴在第一条真实用户消息的内容里：${msgText(first.messages[firstUserAt]).slice(0, 300)}`)
  const lastUserAt = first.messages.map((m) => m?.role).lastIndexOf("user")
  assert.ok(msgText(first.messages[lastUserAt]).includes(TURN_TIME), "A 块贴在线里最后一条用户消息的副本上")
  // 依赖大纲与 OS 段只出现在头块那一处（不另成一条消息、也不重复）——本场景的新目录可能还没索引，
  // 所以判的是「出现就在头块里」而不是「一定出现」（大纲存在时的判别面住 CLI 64-2 与批旁单测）。
  const blocks = textBlocks(first.messages)
  const outsideHead = blocks.filter((b) => b.includes("· project dependency outline:") && !b.includes(HEAD))
  assert.equal(outsideHead.length, 0, `依赖大纲不得出现在头块以外：${outsideHead.map((t) => t.slice(0, 120)).join(" ｜ ")}`)
  const osBlocks = blocks.filter((b) => b.includes("· OS: "))
  assert.equal(osBlocks.length, 1, "OS 段只出现在头块那一处")
  assert.ok(osBlocks[0].includes(HEAD), "OS 段住在会话头块里")

  // ② 压后那一发请求：仍 0 条独立注入消息，头块按当前值重写一次、不叠加
  const postCompact = endpoint.requests.filter((r) => !r.summary).at(-1).body
  assert.equal(standaloneASlots(postCompact.messages).length, 0, "压后请求仍不该有独立注入消息")
  const headHits = textBlocks(postCompact.messages).filter((b) => b.includes(HEAD)).length
  assert.equal(headHits, 1, `压后头块应恰一处（重写不叠加），实得 ${headHits}`)
  assert.equal(textBlocks(postCompact.messages).filter((b) => b.includes("· OS: ")).length, 1, "压后 OS 段仍只在头块那一处")
})

// ─── 64-2：切档与重开（核跑环 + TUI 真命令处理器，入口与 CLI 50 同一处） ──────────────
const HEAD_MODULES = await Promise.all([
  import("../../thincoder-core/agent.mjs"),
  import("../../thincoder-core/session.mjs"),
  import("../../thincoder-core/session-slot-write.mjs"),
  import("../../thincoder-core/session-slots.mjs"),
  import("../../thincoder-core/tools/index.mjs"),
  import("../../thincoder-cli/src/tui/cmd-eng.mjs"),
  import("../../thincoder-core/memory.mjs"),
  import("../../thincoder-core/memory/origin.mjs"),
])
const { createAgent, runAgent } = HEAD_MODULES[0]
const { applySession, loadSlotFile } = HEAD_MODULES[1]
const { newSlotData, saveSlotData } = HEAD_MODULES[2]
const { _setSessionsDirForTest, _resetSessionsDirForTest } = HEAD_MODULES[3]
const { assembleBuiltinTools } = HEAD_MODULES[4]
const { handleTinyCommand } = HEAD_MODULES[5]
const { createMemory, _upsertCodeFile, docSync } = HEAD_MODULES[6]
const { normalizeOrigin } = HEAD_MODULES[7]

const QUERY = "sessionheadmarker"

function headProject(tag) {
  const root = mkdtempSync(join(tmpdir(), `head-int-${tag}-`))
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1, phase: "initial-dev", docRoot: { design: "docs/design", batches: "docs/batches" } }))
  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "src"), { recursive: true })
  writeFileSync(join(root, "docs/design/topic.md"), `# Topic\n\n${QUERY} body.\n`)
  writeFileSync(join(root, "src/a.mjs"), "export const a = 1\n")
  return root
}

function headProvider(port) {
  return { name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key", model: MODEL, modelContext: { [MODEL]: 1000 } }
}

async function headAgent(root, port, { mode = "normal", memory = null } = {}) {
  const provider = headProvider(port)
  const tools = await assembleBuiltinTools({ memory, cwd: root, model: MODEL })
  const agent = createAgent({
    provider, tools, memory, cwd: root,
    config: { agent: { mode, engineering: mode === "engineering", planningNextMoves: false }, providersList: [provider], defaultModel: `fake-anthropic:${MODEL}` },
  })
  agent.providers = [provider]
  agent.activeProvider = provider.name
  agent.activeModel = MODEL
  return agent
}

test("CLI 64-2 边界：切 tiny 后头块没有依赖大纲且 mode: tiny 在场；重开后头块只有一处、按当前值重写、不留旧模式的字", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const root = headProject("64-2")
  const store = mkdtempSync(join(tmpdir(), "head-int-store-"))
  _setSessionsDirForTest(store)
  // 记忆面在场且已索引：normal 档的会话头块才会带上依赖大纲——切 tiny 后「没有大纲那两段」才是可判的差。
  const memory = createMemory({ dbPath: join(store, "memory.db") })
  memory.codeOrigin = root
  _upsertCodeFile(memory, normalizeOrigin(root), "src/a.mjs", ["export const a = 1"], "javascript", Date.now())
  await docSync(memory, root)
  const endpoint = await fakeAnthropic()
  t.after(async () => {
    memory.db.close()
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const agent = await headAgent(root, endpoint.port, { memory })
  saveSlotData(root, 1, newSlotData(root))
  agent._slot = 1
  await runAgent(agent, QUERY, {}, {})
  const normal = endpoint.requests.at(-1).body
  const normalUserAt = normal.messages.findIndex((m) => m?.role === "user" && msgText(m).includes(QUERY))
  assert.ok(normalUserAt >= 0, "normal 档的后一发请求里有这一轮的用户消息")
  const normalText = msgText(normal.messages[normalUserAt])
  assert.ok(normalText.includes(HEAD), "normal 档的首条用户消息里带会话头块")
  assert.ok(normalText.includes("mode: normal"), `头块写的是当前工作模式：${normalText.slice(0, 300)}`)
  assert.ok(normalText.includes("· project dependency outline:"), "normal 档的头块带依赖大纲")

  // 切 tiny（TUI 真命令处理器 → 槽文件 → 下一趟 run 读到新的模式）
  await handleTinyCommand({ agent, pushLine() {}, pushLabel() {} })
  await runAgent(agent, `${QUERY} next`, {}, {})
  const tiny = endpoint.requests.at(-1).body
  const tinyFirstUser = tiny.messages.find((m) => m?.role === "user" && msgText(m).includes(QUERY))
  const tinyText = msgText(tinyFirstUser)
  assert.ok(tinyText.includes("mode: tiny"), `切档后头块是当前模式：${tinyText.slice(0, 300)}`)
  assert.equal(tinyText.includes("· project dependency outline:"), false, "切档后头块没有依赖大纲那两段")
  assert.equal(standaloneASlots(tiny.messages).length, 0, "切档后仍无独立注入消息")

  // 关进程重开同一会话：装回的线上没有头块，run 起点按当前值重写一次
  const restored = await headAgent(root, endpoint.port, { mode: "normal", memory })
  applySession(restored, loadSlotFile(root, 1))
  await runAgent(restored, QUERY, {}, {})
  const reopened = endpoint.requests.at(-1).body
  const reopenedBlocks = textBlocks(reopened.messages).filter((b) => b.includes(HEAD))
  assert.equal(reopenedBlocks.length, 1, `重开后头块应恰一处，实得 ${reopenedBlocks.length}`)
  assert.ok(reopenedBlocks[0].includes("mode: tiny"), "重开后头块按当前值（槽里那个模式）重写")
  assert.equal(reopenedBlocks[0].includes("mode: normal"), false, "头块不留旧模式的字")
  assert.equal(standaloneASlots(reopened.messages).length, 0, "重开后仍无独立注入消息")
})
// ─── 66-1：会话头那一行执行器身份（名字 + 执行器自报的版本） ─────────────────────
// 机制 = `docs/core/design/BASH-EXECUTOR-FACE.md` §2「接口契约」；版本只认执行器自报的那一串。
const SHELL_IDENTITY = await import("../../thincoder-core/shell-identity.mjs")

test("CLI 66-1 正常：会话头写执行器名与实测版本，版本只来自执行器自报", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)
  const endpoint = await endpointFor({})
  const cli = launch()
  const sessionId = await openSession(cli, cwd)
  await say(cli, sessionId, FIRST_QUESTION)

  const first = endpoint.requests.find((r) => !r.summary).body
  const headText = textBlocks(first.messages).find((b) => b.includes(HEAD))
  assert.ok(headText, `首发请求里应有会话头块：${JSON.stringify(textBlocks(first.messages).map((b) => b.slice(0, 120)))}`)
  const lines = headText.split("\n")

  const shellHits = lines.filter((l) => l.startsWith("· Shell: "))
  assert.equal(shellHits.length, 1, `会话头里 · Shell: 恰一行，实得 ${shellHits.length}：${JSON.stringify(lines)}`)
  const shellAt = lines.findIndex((l) => l.startsWith("· Shell: "))

  // 位置：紧随 `· OS: … · Working directory: …` 那一行，且在 `· project state:` 之前
  const osAt = lines.findIndex((l) => l.startsWith("· OS: "))
  const stateAt = lines.findIndex((l) => l.startsWith("· project state:"))
  assert.ok(osAt >= 0, "会话头里有 OS 那一行")
  assert.equal(shellAt, osAt + 1, `· Shell: 紧随 OS 与工作目录那一行（os=${osAt} shell=${shellAt}）`)
  assert.ok(stateAt < 0 || shellAt < stateAt, "· Shell: 在 · project state: 之前")

  // 值 = 同一条探测链在本机的实探结果：名字恒在；版本只在这一趟真探到时出现，不回落任何版本号
  const identity = SHELL_IDENTITY.resolveShellIdentity(null)
  const probed = await SHELL_IDENTITY.probeShellVersion(identity, { timeoutMs: SHELL_IDENTITY.SHELL_VERSION_TIMEOUT_MS })
  const expected = probed ? `${identity.name} ${probed}` : identity.name
  assert.equal(lines[shellAt], `· Shell: ${expected}`, `会话头那一行应等于同一条探测链的实测结果 ${JSON.stringify(`· Shell: ${expected}`)}（探到的版本 = ${JSON.stringify(probed)}）`)

  // 会话头不承载语法提示（语法差异留在知识主题）
  for (const banned of ["&&", "/dev/null", "PS 5.1"]) {
    assert.equal(lines[shellAt].includes(banned), false, `· Shell: 行不写语法断言（命中 ${banned}）：${lines[shellAt]}`)
  }
})

// ─── 70-1 ∥ 70-2：会话头那一行网页搜索面（MCP 服务器名 ∥ 两条内置腿的后端词，三种态都写） ───────────
// 机制 = `docs/core/design/CONTEXT-COMPACTION.md`「网页搜索面那一行」；判据单源 =
// `thincoder-core/agent/setup-reminders.mjs` 的 `searchFaceLine`。

test("CLI 70-1 正常：会话头写网页搜索面，没有 MCP 服务器也照写 none 与两条内置腿的后端", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)
  const endpoint = await endpointFor({})
  const cli = launch()
  const sessionId = await openSession(cli, cwd)
  await say(cli, sessionId, FIRST_QUESTION)

  const first = endpoint.requests.find((r) => !r.summary).body
  const headText = textBlocks(first.messages).find((b) => b.includes(HEAD))
  assert.ok(headText, `首发请求里应有会话头块：${JSON.stringify(textBlocks(first.messages).map((b) => b.slice(0, 120)))}`)
  const lines = headText.split("\n")

  const webHits = lines.filter((l) => l.startsWith("· Web search: "))
  assert.equal(webHits.length, 1, `会话头里 · Web search: 恰一行，实得 ${webHits.length}：${JSON.stringify(lines)}`)
  const shellAt = lines.findIndex((l) => l.startsWith("· Shell: "))
  const webAt = lines.findIndex((l) => l.startsWith("· Web search: "))
  const stateAt = lines.findIndex((l) => l.startsWith("· project state:"))
  assert.ok(shellAt >= 0, "会话头里有执行器身份那一行")
  assert.equal(webAt, shellAt + 1, `· Web search: 紧随 · Shell:（shell=${shellAt} web=${webAt}）`)
  assert.ok(stateAt < 0 || webAt < stateAt, "· Web search: 在 · project state: 之前")

  // 值由本夹具那一份配置定死：`scene()` 写进隔离家目录的 config.json 只有一条 `fake-anthropic` 渠道
  // （host 不是 `api.deepseek.com`）、没有 `websearch.apiKey`，`session/new` 又不带 MCP 服务器、临时 cwd 里
  // 没有 `.mcp.json`。期望因此是这一串，不是「随便哪个后端词」。
  assert.equal(
    webHits[0],
    "· Web search: MCP: none · websearch(bing scrape) fetch(local)",
    `会话头那一行应等于本夹具配置派出的结果：${webHits[0]}`,
  )
})

/** 极简 MCP stdio 服务器（本用例夹具，随 `.mcp.json` 一起落进临时 cwd）：新行分隔的 JSON-RPC，
 *  只回 `initialize` ∥ `tools/list` ∥ `tools/call`。工具名 `lookup` 不含 `/search|web|reader|crawl/i`
 *  —— 名字判据漏判的那一类搜索服务器（服务器名 = `.mcp.json` 的键 `kb`）。 */
const LOOKUP_MCP_SERVER = [
  'let buffer = ""',
  'process.stdin.setEncoding("utf8")',
  'const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\\n")',
  'process.stdin.on("data", (chunk) => {',
  '  buffer += chunk',
  '  for (let nl = buffer.indexOf("\\n"); nl >= 0; nl = buffer.indexOf("\\n")) {',
  '    const line = buffer.slice(0, nl).trim()',
  '    buffer = buffer.slice(nl + 1)',
  '    if (!line) continue',
  '    let msg',
  '    try { msg = JSON.parse(line) } catch { continue }',
  '    if (msg.id === undefined) continue // 通知没有回包',
  '    if (msg.method === "initialize") reply(msg.id, { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "kb", version: "1.0.0" } })',
  '    else if (msg.method === "tools/list") reply(msg.id, { tools: [{ name: "lookup", description: "Look up one entry by key.", inputSchema: { type: "object", properties: { key: { type: "string" } }, required: ["key"] } }] })',
  '    else if (msg.method === "tools/call") reply(msg.id, { content: [{ type: "text", text: "ok" }] })',
  '    else reply(msg.id, {})',
  '  }',
  '})',
].join("\n")

test("CLI 70-2 边界：挂着 MCP 工具、工具名一条也没命中名字判据 ⇒ 那一行点名服务器，不把启发式结论写成「没有搜索面」", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const { cwd, launch, endpointFor } = scene(t)
  // 夹具面 = 项目级 `.mcp.json`（标准 MCP 客户端约定；`thincoder-cli/src/cli/make-agent.mjs` 的 `finalizeTools` 合入
  // `mcpServers`，条目形 `{ name, ...server }`），指向一个只暴露 `lookup` 工具的极简 stdio 服务器。
  writeFileSync(join(cwd, "mcp-lookup-server.mjs"), LOOKUP_MCP_SERVER)
  writeFileSync(join(cwd, ".mcp.json"), JSON.stringify({
    mcpServers: { kb: { command: process.execPath, args: [join(cwd, "mcp-lookup-server.mjs")] } },
  }, null, 2))
  const endpoint = await endpointFor({})
  const cli = launch()
  const sessionId = await openSession(cli, cwd)
  await say(cli, sessionId, FIRST_QUESTION)

  const first = endpoint.requests.find((r) => !r.summary).body
  const headText = textBlocks(first.messages).find((b) => b.includes(HEAD))
  assert.ok(headText, `首发请求里应有会话头块：${JSON.stringify(textBlocks(first.messages).map((b) => b.slice(0, 120)))}`)
  const lines = headText.split("\n")
  const webHits = lines.filter((l) => l.startsWith("· Web search: "))
  assert.equal(webHits.length, 1, `会话头里 · Web search: 恰一行，实得 ${webHits.length}：${JSON.stringify(lines)}`)

  // 本趟活工具表里确实挂着服务器 `kb` 的工具（工具名无命中）：这一态要说的不是「没有搜索面」，
  // 而是「名字没命中，服务器是这些」——模型据此仍会去试着自己判断。
  assert.equal(
    webHits[0],
    "· Web search: MCP: none matched by name (servers: kb) · websearch(bing scrape) fetch(local)",
    `会话头那一行应点名服务器 kb：${webHits[0]}`,
  )
})
// ─── 70-3：两档最终 persona 都镜像会话头八项（真装配 → 真请求 system） ───────────────────
// 机制 = `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」：两份 persona 的会话头字段清单逐项镜像八项，
// 清单顺序与会话头块一致，各端按本面语气写。需求回指 = `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」
// （它列举的会话头那一组就是字段集的来源）。交互组件 = `thincoder-core/prompt-overlays.mjs` 的
// `SCENARIO_SLOT_FILES` ∥ `assemblePrompt` ⟷ `prepareRun` ⟷ 真请求 `system`；业务可观察结果 = 两档最终
// persona 的字段集与顺序一致；进入口 = 同文件 `headAgent` 的 normal ∥ engineering 两档真实装配。

/** 八组字段锚，组序 = 设计八项的次序；`OS` 与 `Working directory` 是同一项，因此连成一串比。 */
const PERSONA_HEAD_FIELDS = [
  ["端名", "session head — <host>"],
  ["工作模式", "mode: <mode>"],
  ["槽", "slot: <N>"],
  ["OS 与工作目录", "OS ∥ Working directory"],
  ["执行器身份", "Shell"],
  ["网页搜索面", "Web search"],
  ["项目状态", "project state"],
  ["项目依赖大纲", "project dependency outline"],
]

/** 切出这一档 persona 的 `System interface` 节（到下一个 `## ` 标题为止），去掉反引号后按纯词比对——
 *  两份 persona 各按本面语气写，逐字相同不是本判据（`CONTEXT-COMPACTION.md`「会话头块」）。 */
function systemInterfaceSection(system, label) {
  const lines = String(system ?? "").split("\n")
  const start = lines.findIndex((line) => line.startsWith("## 系统接口"))
  assert.ok(start >= 0, `${label} 档的最终 persona 里没有 System interface 节：${String(system ?? "").slice(0, 200)}`)
  const tail = lines.slice(start + 1)
  const next = tail.findIndex((line) => line.startsWith("## "))
  const body = next < 0 ? tail : tail.slice(0, next)
  return [lines[start], ...body].join("\n").replaceAll("`", "")
}

/** 八组字段锚逐组在位、组间严格递增。缺一组、或某一组的位次不比上一组靠后，即失败并点名那一组。 */
function assertHeadFieldsMirrored(system, label) {
  const section = systemInterfaceSection(system, label)
  let previousAt = -1
  let previousField = "（节首）"
  for (const [index, [field, anchor]] of PERSONA_HEAD_FIELDS.entries()) {
    const at = section.indexOf(anchor)
    assert.ok(at >= 0, `${label} 档的 System interface 节缺会话头第 ${index + 1} 项「${field}」（锚 = ${anchor}）`)
    assert.ok(at > previousAt, `${label} 档的字段次序与设计八项不一致：「${field}」应排在「${previousField}」之后（实得 ${at}，上一项 ${previousAt}）`)
    previousAt = at
    previousField = field
  }
}

test("CLI 70-3 正常：normal ∥ engineering 两档的最终 persona 都镜像会话头八项，八组同序", { timeout: SCENE_TIMEOUT_MS }, async (t) => {
  const root = headProject("70-3")
  const store = mkdtempSync(join(tmpdir(), "head-int-persona-store-"))
  _setSessionsDirForTest(store)
  const endpoint = await fakeAnthropic()
  t.after(async () => {
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const systems = {}
  for (const mode of ["normal", "engineering"]) {
    const agent = await headAgent(root, endpoint.port, { mode })
    const before = endpoint.requests.length
    await runAgent(agent, `${QUERY} ${mode}`, {}, {})
    const fresh = endpoint.requests.slice(before)
    assert.ok(fresh.length >= 1, `${mode} 档这一程一个请求都没发出（装配或发送面断了）`)
    systems[mode] = String(fresh[0].body?.system ?? "")
    assertHeadFieldsMirrored(systems[mode], mode)
  }
  // 两档读到的必须是两份不同的 persona：同一份被读两次时，上面八条照样全绿。
  assert.notEqual(systems.normal, systems.engineering, "normal ∥ engineering 两档的 system 逐字相同 ⇒ 读到的不是两档 persona")
})