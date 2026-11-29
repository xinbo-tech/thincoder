/**
 * doc-injection-authority-slots.test.mjs — 集成用例 62-1（RTM CLI 端故事 62
 * 「权威层在注入里有保底名额，过程层挤不掉」）。
 *
 * 业务入口：用户问一句只在设计层有大量命中的话，起一次会话看注入块 —— 权威层（标准 ∥ 需求 ∥ 设计）
 * 各自至少露一条，每条注入行带自己的层标识，总行数不超过单次取数上限；过程层（批档）一条都不进注入。
 *
 * 判据单源 = `docs/core/design/AGENT-LOOP.md` §4.2「注入面」；权威层成员 = `docs/core/design/DOC-SYSTEM.md` §3.1。
 * 真入口 = `createAgent` + `runAgent`（真装配、真检索），模型面用本地脚本化假端点（零外网）。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/doc-injection-authority-slots.test.mjs`
 */
import { test, after } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { assembleBuiltinTools } from "../../thincoder-core/tools/index.mjs"
import { createMemory, docSync } from "../../thincoder-core/memory.mjs"
import { _setSessionsDirForTest, _resetSessionsDirForTest } from "../../thincoder-core/session-slots.mjs"
import { newSlotData, saveSlotData } from "../../thincoder-core/session-slot-write.mjs"
import { fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"

const MODEL = "claude-fake-1"
const QUERY = "zephyrneedle62"
/** 单次取数上限（`thincoder-core/agent/setup.mjs` 的 `DOC_SEARCH_LIMIT`）——逐字硬编码，改了口径本档变红。 */
const DOC_SEARCH_LIMIT = 5

const made = []
after(() => { for (const p of made) removeTempDirBestEffort(p) })

const write = (root, rel, text) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true })
  writeFileSync(join(root, rel), text)
}

/** 夹具：设计层 8 段短命中（BM25 上更靠前），标准层与需求层各一份长档（命中一处、排名靠后），批档同含该词。
 * 夹具落在 `os.tmpdir()`（仓外、无 git 祖先）：`docSync` 走 walk 列面，不被动到仓的 `.gitignore` 口径。 */
function makeProject() {
  const root = mkdtempSync(join(tmpdir(), "authority-slots-"))
  made.push(root)
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({
    version: 1,
    phase: "initial-dev",
    docRoot: {
      requirements: "docs/requirements",
      specs: null,
      design: "docs/design",
      modules: "docs/design/modules",
      batches: "docs/batches",
      standards: "docs/standards",
    },
  }, null, 2) + "\n")
  const design = Array.from({ length: 8 }, (_, i) => `## section ${i + 1}\n\n${QUERY} 设计层的第 ${i + 1} 段。\n`).join("\n")
  write(root, "docs/design/many.md", `# design\n\n${design}`)
  const filler = Array.from({ length: 120 }, (_, i) => `第 ${i + 1} 行无关键字的填充文本，用来把这个段落拉长。`).join("\n")
  write(root, "docs/standards/CODE-TIER.md", `# standard\n\n${filler}\n${QUERY} 标准层只提一次。\n`)
  write(root, "docs/requirements/DOC-SYSTEM.md", `# requirement\n\n${filler}\n${QUERY} 需求层只提一次。\n`)
  write(root, "docs/batches/old.md", `# batch\n\n${QUERY} 批档旧话\n`)
  return root
}

function providerOf(port) {
  return { name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key", model: MODEL, modelContext: { [MODEL]: 1000 } }
}

/** 注入块正文（请求体里那段 `[Relevant documentation…]`；模型面别处不会产生这个头）。 */
function injectionBlock(body) {
  const texts = (body?.messages ?? []).flatMap((m) => (Array.isArray(m?.content)
    ? m.content.filter((b) => b?.type === "text").map((b) => String(b.text))
    : [String(m?.content ?? "")]))
  return texts.find((t) => t.includes("[Relevant documentation")) ?? ""
}

test("CLI 62-1 只在设计层命中时，注入块仍含其他权威层的条目、每行带层标识、总行数不超过上限", { timeout: 180_000 }, async () => {
  const root = makeProject()
  const store = mkdtempSync(join(tmpdir(), "slots-store-"))
  made.push(store)
  _setSessionsDirForTest(store)
  const memory = createMemory({ dbPath: join(store, "memory.db") })
  memory.codeOrigin = root
  const endpoint = await fakeAnthropic()
  after(async () => {
    memory.db.close()
    _resetSessionsDirForTest()
    await endpoint.close()
  })
  await docSync(memory, root)

  const provider = providerOf(endpoint.port)
  const tools = await assembleBuiltinTools({ memory, cwd: root, model: MODEL })
  const agent = createAgent({
    provider, tools, memory, cwd: root,
    config: { agent: { mode: "normal", engineering: false, planningNextMoves: false }, providersList: [provider], defaultModel: `fake-anthropic:${MODEL}` },
  })
  agent.providers = [provider]
  agent.activeProvider = provider.name
  agent.activeModel = MODEL
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))

  await runAgent(agent, QUERY, {}, {})
  const block = injectionBlock(endpoint.requests.at(-1)?.body)
  assert.ok(block.startsWith("[Relevant documentation"), `注入块在请求里：${block}`)

  const entries = block.split("\n").filter((l) => l.startsWith("- ["))
  assert.ok(entries.length > 0, `注入块里有条目：${block}`)
  assert.ok(entries.length <= DOC_SEARCH_LIMIT, `总行数不超过单次取数上限：${entries.length} 条\n${block}`)

  // 每一条都带自己的层标识（层名逐字取 docRoot 键名）。
  for (const line of entries) assert.match(line, /^- \[(requirements|specs|design|modules|batches|standards|unlayered)\] /, `每条注入行带层标识：${line}`)

  // 保底：设计层挤满候选后，标准层与需求层仍各有一条（它们在语料里确有命中）。
  assert.ok(entries.some((l) => l.startsWith("- [design] ")), `设计层命中在：${block}`)
  assert.ok(entries.some((l) => l.startsWith("- [standards] ")), `标准层没被挤掉：${block}`)
  assert.ok(entries.some((l) => l.startsWith("- [requirements] ")), `需求层没被挤掉：${block}`)

  // 注入面不取回过程档：批档从未进语料，注入块里一条都没有。
  assert.ok(!entries.some((l) => l.startsWith("- [batches] ")), `过程层不进注入：${block}`)
})
