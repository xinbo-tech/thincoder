/**
 * CLI 50-4 — 三档工具描述：极简档只发常驻面，展开面经 `knowledge get` 取回，完整档由常驻面与展开面在锚处拼成。
 * CLI 50-5 — 写门参数面与描述书写口径：两键仍在、`required` 不变、身份句起首后只接本工具差异、
 *            描述面的 CJK 只出现在登记保留面、带 `enum` 的参数不按 enum 顺序连续复列取值。
 * CLI 50-7 — 工程模式主链工具表：既无 task 也无 plan，会诊池非空时 consult_start/stop 入表。
 * 进入口 = 真 CLI 命令（`/tiny` ∥ `/normal` ∥ `/eng` 的命令处理函数）+ 本地脚本化 Anthropic 端点；
 * 档位由命令落槽再掀下一轮，不由测试直接写 config。无外网、无付费端点。
 * 跑法（仓根）：node --test test/integration/tool-description-tiers.test.mjs
 *
 * 对照基准 = 文件本身（设计 PROMPT-SYSTEM §2）：完整档判「常驻面与展开面在锚处拼合、展开面正文逐字等于主题全文」，
 * 不与批起快照的旧文比对——常驻面已按一句用途重写，完整档与拆分前语义等价即可。
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { createAgent, runAgent } from "../../thincoder-core/agent.mjs"
import { assembleBuiltinTools } from "../../thincoder-core/tools/index.mjs"
import { expandToolDescription } from "../../thincoder-core/tools/shared.mjs"
import { LEDGER_PARAM_DESC, PROJECT_PARAM_DESC } from "../../thincoder-core/tools/write-gate-params.mjs"
import { loadKnowledgeTopic, loadToolDoc } from "../../thincoder-core/prompt-files.mjs"
import { _setSessionsDirForTest, _resetSessionsDirForTest } from "../../thincoder-core/session-slots.mjs"
import { newSlotData, saveSlotData } from "../../thincoder-core/session-slot-write.mjs"
import { handleEngCommand, handleTinyCommand, handleNormalCommand } from "../../thincoder-cli/src/tui/cmd-eng.mjs"
import { fakeAnthropic } from "./fixtures/anthropic-endpoint.mjs"

const MODEL = "claude-fake-1"
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..")
const CONSULT_MARK = "independent expert consultants"
/** 极简会话里的 consult 工具面自有一套（无 bash）；取它真带、且本批被拆过的那一档来比。 */
const CONSULT_TOOL = "doc_check"
/** 写门十一把入口工具（`thincoder-core/agent/write-gate-ledger.mjs` 的 `LEDGER_ENTRY_TOOLS`）与其 `required` 现文。 */
const WRITE_GATE_TOOLS = {
  write: ["path", "content"],
  edit: [],
  insert_after: ["path", "content"],
  apply_patch: ["patch"],
  delete: ["path"],
  hashline_edit: ["path", "old_hashes", "new_content"],
  file_ops: ["action", "source", "dest"],
  bash: ["command"],
  execute: [],
  memory: ["action"],
  ssh: ["action"],
}
/** `ssh` 的写门只按 action 判（只有 `get` 落盘）⇒ 它不带 `project` 键：十一把都带 `ledger`，带本地定位参数的十把带 `project`。 */
const PROJECT_KEY_TOOLS = Object.keys(WRITE_GATE_TOOLS).filter((name) => name !== "ssh")
const WRITE_GATE_SECTION = "## Write-gate parameters (`ledger` ∥ `project`)"
const WRITE_GATE_REFUSAL = "a missing key is refused, never defaulted"
/** 本工具差异的句数上限：身份句之外只接这些句（无差异的零句，`ssh` 一句，`memory` 三句）。 */
const LEDGER_SUFFIX_SENTENCE_CAP = { ssh: 1, memory: 3 }
/** 设计 `docs/core/design/TOOLS.md` §1.3 的保留面登记表——逐行照拄，闭集：未登记即红、表内缺失也红。 */
const CJK_PRESERVED = [
  "进行中", "已收口", "设计完成", "评审通过", "实施完成", "**状态行**：", "### 轮次 N（评审子代理）",
  "待讨论", "待设计", "在途", "待核销", "已核销", "已废弃", "收口 <YYYY-MM-DD>：",
  "来源", "编制", "台账", "前情", "无（独立批）", "全仓", "范围 K 档", "旧｜新",
]
const CJK_RUN = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]+/g
/** 同一段描述里两个 enum 取值之间允许的最大间隔；超过它就是逐值讲解，不是复列清单。 */
const ENUM_REPLAY_GAP = 20

function makeProject(tag) {
  const root = mkdtempSync(join(tmpdir(), `tool-desc-${tag}-`))
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({ version: 1, phase: "initial-dev", docRoot: { design: "docs/design", batches: "docs/batches" } }))
  mkdirSync(join(root, "docs/design"), { recursive: true })
  mkdirSync(join(root, "docs/batches"), { recursive: true })
  return root
}

function providerOf(port) {
  return { name: "fake-anthropic", baseURL: `http://127.0.0.1:${port}/v1`, format: "anthropic", apiKey: "test-key", model: MODEL, context: 1000 }
}

async function agentOf(root, port, { mode = "normal", consultModels = [] } = {}) {
  const provider = providerOf(port)
  const tools = await assembleBuiltinTools({ memory: null, cwd: root, model: MODEL })
  const agent = createAgent({
    provider, tools, memory: null, cwd: root,
    config: { agent: { mode, engineering: mode === "engineering", consultModels }, providersList: [provider], defaultModel: `fake-anthropic:${MODEL}` },
  })
  agent.providers = [provider]
  agent.activeProvider = provider.name
  agent.activeModel = MODEL
  return agent
}

/** The tool list a request actually carried (Anthropic Messages shape). */
function toolsOf(body) {
  return body?.tools ?? []
}

function descriptionOf(body, name) {
  const found = toolsOf(body).find((t) => t.name === name)
  assert.ok(found, `请求体里必须有 ${name} 这一档工具`)
  return found.description
}

function schemaOf(body, name) {
  const found = toolsOf(body).find((t) => t.name === name)
  assert.ok(found, `请求体里必须有 ${name} 这一档工具`)
  return found.input_schema
}

/** Every tool_result text a request's history carried — what the model really received. */
function toolResultsOf(body) {
  return (body?.messages ?? []).flatMap((m) => (Array.isArray(m?.content) ? m.content : []))
    .filter((block) => block?.type === "tool_result")
    .map((block) => String(block.content))
}

async function waitFor(predicate, { timeoutMs = 30_000, stepMs = 50 } = {}) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const hit = predicate()
    if (hit) return hit
    await new Promise((resolve) => setTimeout(resolve, stepMs))
  }
  throw new Error("waitFor: condition not met before the deadline")
}

/** 每次跑只采本次新发的请求（不按下标取位）：多发一发重试也不会把断言打到别的请求体上。 */
function collector(endpoint) {
  return async (agent, input, callbacks = {}) => {
    const from = endpoint.requests.length
    await runAgent(agent, input, callbacks, {})
    const fresh = endpoint.requests.slice(from).map((r) => r.body)
    assert.ok(fresh.length > 0, "每次 runAgent 至少发一发请求")
    return fresh
  }
}

test("CLI 50-4 极简档看不到展开面、get 取回同一份正文、完整档由常驻面与展开面拼成、极简会话里的 consult 取完整档", { timeout: 180_000 }, async (t) => {
  const root = makeProject("50-4")
  const store = mkdtempSync(join(tmpdir(), "tool-desc-store-"))
  _setSessionsDirForTest(store)
  // 真 CLI 命令要落会话槽：槽存在，`/tiny` 才切换得动（第 1 发的先例同法）。
  const endpoint = await fakeAnthropic({ callsAt: { 2: [{ id: "k_get", name: "knowledge", input: { action: "get", topic: "tool-bash" } }] } })
  t.after(async () => {
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const master = loadToolDoc("bash")
  const expandedBody = loadKnowledgeTopic("tool-bash", { promptOnly: true })
  const tinyBash = expandToolDescription(master, "tiny")
  const fullBash = expandToolDescription(master, "normal")

  // ── 判据 ③ 的结构面（文件本身）：锚处拼合，展开面逐字等于主题全文 ─────────────────
  // 展开面正文里带 `$\`` 一类的 `$` 序列：替接一律走函数形，否则 String.replace 会把它当替换模式展成原文（假的拼合）。
  assert.equal(fullBash, master.replace("{{knowledge:tool-bash}}", () => expandedBody), "完整档 = 母版在锚处填入展开面正文")
  assert.ok(expandedBody.includes("Output format:"), "展开面正文带输出块（常驻面删掉的正是这一段）")
  assert.ok(expandedBody.includes("There is NO TTY"), "展开面正文带 TTY 背景")
  assert.ok(!expandedBody.includes("{{knowledge:"), "展开面正文自身不含锚")

  // ── ① 完整会话（起始档）：描述由常驻面与展开面拼成 ────────────────────────────
  const agent = await agentOf(root, endpoint.port, { mode: "normal" })
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))
  const ctx = { agent, pushLine() {}, pushLabel() {} }
  const runAndCollect = collector(endpoint)

  const firstRun = await runAndCollect(agent, "What does the bash tool do?")
  const fullBody = firstRun.at(-1)
  assert.equal(descriptionOf(fullBody, "bash"), fullBash, "完整档的 bash 描述 = 常驻面与展开面在锚处拼成的整份描述")
  const fullToolCount = toolsOf(fullBody).length

  // ── ② 真 CLI 命令切到极简档：下一轮只发常驻面 ─────────────────────────────────
  await handleTinyCommand(ctx)
  assert.equal(agent.config.agent.mode, "tiny", "命令把会话档位落到 tiny")
  const tinyRun = await runAndCollect(agent, "And in tiny mode?")
  const tinyBody = tinyRun[0]
  assert.equal(descriptionOf(tinyBody, "bash"), tinyBash, "极简档 = 母版留锚、展开面正文不内联的目标文本")
  assert.ok(descriptionOf(tinyBody, "bash").includes("Execute a shell command and return stdout+stderr."), "常驻面（一句用途）仍在——不是把描述删空")
  assert.ok(!descriptionOf(tinyBody, "bash").includes("Output format:"), "极简档里看不到展开面正文（输出块）")
  assert.ok(!descriptionOf(tinyBody, "bash").includes("There is NO TTY"), "极简档里看不到展开面正文（TTY 背景）")
  assert.ok(descriptionOf(tinyBody, "bash").includes("{{knowledge:tool-bash}}"), "极简档把锚行原样留下——它是这一档唯一看得见的主题清单")
  assert.equal(toolsOf(tinyBody).length, fullToolCount, "切档不裁工具：两档工具数量相同")
  const keySets = (body) => toolsOf(body).map((tool) => `${tool.name}:${Object.keys(tool.input_schema?.properties ?? {}).sort().join(",")}`)
  assert.deepEqual(keySets(tinyBody), keySets(fullBody), "schema 键集不因档位缩水")
  assert.ok(toolsOf(tinyBody).some((tool) => tool.name === "knowledge"), "极简档仍提供 knowledge 入口")

  // ── 判据 ⑥：两档每份工具的 input_schema 逐字相等（含 `action` 枚举取值）────────────
  const fullSchemas = new Map(toolsOf(fullBody).map((tool) => [tool.name, tool.input_schema]))
  for (const tool of toolsOf(tinyBody)) {
    assert.deepEqual(tool.input_schema, fullSchemas.get(tool.name), `${tool.name} 的 input_schema 两档逐字相等（能力面不因档位回退）`)
  }

  // ── ③ 同一份正文经 knowledge get 取回，逐字与展开面相等 ───────────────────────
  const received = await waitFor(() => {
    const hit = endpoint.requests.map((r) => toolResultsOf(r.body)).find((texts) => texts.includes(expandedBody))
    return hit ?? null
  })
  assert.ok(received.includes(expandedBody), "`knowledge get tool-bash` 返回的正文 = 展开面原文（逐字）")

  // ── ④ 命令切回完整档：下一轮又是常驻面与展开面的拼合 ───────────────────────────
  await handleNormalCommand(ctx)
  assert.equal(agent.config.agent.mode, "normal", "命令把会话档位切回 normal")
  const backRun = await runAndCollect(agent, "Back to normal?")
  assert.equal(descriptionOf(backRun.at(-1), "bash"), fullBash, "换档后的下一轮用新档，回到完整档拼合")

  // ── ⑤ 极简会话内起一次 consult 子代理：它的工具描述取完整档 ─────────────────────
  const consultEndpoint = await fakeAnthropic({ calls: [{ id: "consult", name: "consult_start", input: { problem: "Does the consult base carry full tool descriptions?" } }] })
  t.after(() => consultEndpoint.close())
  const parent = await agentOf(root, consultEndpoint.port, { mode: "tiny", consultModels: [{ provider: "fake-anthropic", model: MODEL }] })
  // `consult_start` 是副作用工具，走审批门：这里给的是真端侧那条通道（测试里恒许）。
  await runAgent(parent, "Consult a second opinion about tool descriptions.", { onPermissionRequest: async () => true }, {})
  const consultBody = await waitFor(() => consultEndpoint.requests.map((r) => r.body).find((body) => String(body?.system ?? "").includes(CONSULT_MARK)) ?? null)
  const consultDoc = descriptionOf(consultBody, CONSULT_TOOL)
  assert.equal(consultDoc, expandToolDescription(loadToolDoc(CONSULT_TOOL), "normal"), "极简会话里的 consult 取完整档，不随会话档位变化")
  assert.ok(consultDoc.includes("A batch record is out of the judged set"), "consult 拿得到展开面")
  const parentDoc = descriptionOf(consultEndpoint.requests[0].body, CONSULT_TOOL)
  assert.equal(parentDoc, expandToolDescription(loadToolDoc(CONSULT_TOOL), "tiny"), "同一会话的主链仍是极简档——两处不同档才成立")
  assert.ok(!parentDoc.includes("A batch record is out of the judged set"), "主链看不到展开面")
  assert.ok(toolsOf(consultBody).length > 0, "consult 的工具面非空（只换描述档，不裁工具）")
})

test("CLI 50-5 写门参数面与描述书写口径：两键仍在、身份句起首只接本工具差异、CJK 只出现在登记保留面、带 enum 的参数不连续复列取值", { timeout: 120_000 }, async (t) => {
  const root = makeProject("50-5")
  const store = mkdtempSync(join(tmpdir(), "tool-desc-store-"))
  _setSessionsDirForTest(store)
  const endpoint = await fakeAnthropic()
  t.after(async () => {
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const runAndCollect = collector(endpoint)
  const agent = await agentOf(root, endpoint.port, { mode: "normal" })
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))
  const ctx = { agent, pushLine() {}, pushLabel() {} }

  // 真 CLI 命令落槽：`/eng` 从 normal 进工程档（进入门 = 项目可解析，makeProject 已备 manifest）。
  await handleEngCommand(ctx)
  assert.equal(agent.config.agent.mode, "engineering", "命令把会话档位落到 engineering")
  const body = (await runAndCollect(agent, "Which keys does the write gate need?"))[0]

  // ── 两键仍在、`required` 逐字不变、身份句后只接本工具差异 ─────────────────────
  const sentenceCount = (text) => text.split(/(?<=[.!?])\s+/).filter(Boolean).length
  for (const [name, required] of Object.entries(WRITE_GATE_TOOLS)) {
    const schema = schemaOf(body, name)
    const props = schema?.properties ?? {}
    assert.ok("ledger" in props, `${name} 仍带 ledger 键`)
    assert.deepEqual(schema.required, required, `${name} 的 required 逐字不变`)
    const ledgerDesc = props.ledger.description
    assert.equal(ledgerDesc === LEDGER_PARAM_DESC || ledgerDesc.startsWith(LEDGER_PARAM_DESC + "; "), true,
      `${name} 的 ledger 说明以身份句起首，差异句用 "; " 接在它后面`)
    const suffix = ledgerDesc === LEDGER_PARAM_DESC ? "" : ledgerDesc.slice(LEDGER_PARAM_DESC.length + 2)
    assert.ok(sentenceCount(suffix) <= (LEDGER_SUFFIX_SENTENCE_CAP[name] ?? 0),
      `${name} 的 ledger 差异句不超过 ${LEDGER_SUFFIX_SENTENCE_CAP[name] ?? 0} 句（不重述完整口径）`)
  }
  for (const name of PROJECT_KEY_TOOLS) {
    assert.ok("project" in schemaOf(body, name).properties, `${name} 仍带 project 键`)
    assert.equal(schemaOf(body, name).properties.project.description, PROJECT_PARAM_DESC, `${name} 的 project 说明 = 身份句`)
  }
  // `ssh` 只对 `get` 要号，schema 里不带 `project`——它不是缺键，是写门按 action 判（设计 TOOLS §1.2）。
  assert.equal("project" in schemaOf(body, "ssh").properties, false, "ssh 不带 project 键（写门只按 get 判）")

  // ── 身份句里不再带口径：完整口径（哪档生效 ∥ 哪些工具必带 ∥ 缺什么被拒）只在工程纪律段 ──────
  for (const name of Object.keys(WRITE_GATE_TOOLS)) {
    const props = schemaOf(body, name).properties
    for (const key of ["ledger", "project"]) {
      const description = props[key]?.description ?? ""
      assert.ok(!description.includes("eleven entry tools"), `${name}.${key} 不重述入口工具集`)
      assert.ok(!description.includes(WRITE_GATE_REFUSAL), `${name}.${key} 不重述被拒口径`)
    }
  }
  const system = String(body?.system ?? "")
  const occurrences = (haystack, needle) => haystack.split(needle).length - 1
  assert.equal(occurrences(system, WRITE_GATE_SECTION), 1, "工程纪律段里写门参数一节只出现一处")
  assert.ok(system.includes(WRITE_GATE_REFUSAL), "工程纪律段讲缺什么怎么被拒")
  for (const name of Object.keys(WRITE_GATE_TOOLS)) {
    assert.ok(!descriptionOf(body, name).includes(WRITE_GATE_REFUSAL), `${name} 的工具描述不重述写门口径`)
  }

  // ── 写门十一把的 schema 不因档位或模式改写：normal 与 engineering 两档请求体里逐字相等 ──────
  //    只判写门入口集——`subagent` 的 role 枚举本来就按模式 advertise（工程档挂 eng-coder /
  //    eng-designer），那是另一条既有设计面，不是「档位改 schema」。
  await handleNormalCommand(ctx)
  assert.equal(agent.config.agent.mode, "normal", "命令把会话档位切回 normal")
  const normalBody = (await runAndCollect(agent, "And in normal mode?"))[0]
  for (const name of Object.keys(WRITE_GATE_TOOLS)) {
    const normalSchema = schemaOf(normalBody, name)
    const engineeringSchema = schemaOf(body, name)
    assert.deepEqual(normalSchema, engineeringSchema, `${name} 的 input_schema 不因档位改写`)
  }

  // ── 描述面的 CJK 只出现在登记保留面（判域 = 工具描述母版 + schema 参数行）──────────
  //    展开面正文另有一批判据，不在这一条里判；母版取自 `toOpenAISchema` 的极简档（锚行原样留下）。
  const judged = []
  for (const tool of toolsOf(body)) {
    let master = null
    try { master = expandToolDescription(loadToolDoc(tool.name), "tiny") } catch { master = null }
    if (master !== null) judged.push({ where: `${tool.name} 母版`, text: master })
    for (const [key, prop] of Object.entries(tool.input_schema?.properties ?? {})) {
      if (typeof prop?.description === "string") judged.push({ where: `${tool.name}.${key}`, text: prop.description })
      if (typeof prop?.items?.description === "string") judged.push({ where: `${tool.name}.${key}.items`, text: prop.items.description })
    }
  }
  assert.ok(judged.length > 0, "判域非空：母版与参数行都取得到")
  for (const entry of judged) {
    let stripped = entry.text
    for (const literal of CJK_PRESERVED) stripped = stripped.split(literal).join("")
    const stray = stripped.match(CJK_RUN)
    assert.equal(stray, null, `${entry.where} 的 CJK 只许是登记保留面，实得 ${JSON.stringify(stray)}`)
  }
  const corpus = judged.map((entry) => entry.text).join("\n")
  for (const literal of CJK_PRESERVED) assert.ok(corpus.includes(literal), `登记的保留面 ${literal} 必须在渲染面真出现`)

  // ── 带 enum 的参数不按 enum 顺序连续复列取值 ─────────────────────────────────
  for (const tool of toolsOf(body)) {
    for (const [key, prop] of Object.entries(tool.input_schema?.properties ?? {})) {
      const values = prop?.enum
      const text = prop?.description
      if (!Array.isArray(values) || values.length < 3 || typeof text !== "string") continue
      const indexOf = (value) => {
        const token = String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const hit = new RegExp(`(?<![A-Za-z0-9_-])${token}(?![A-Za-z0-9_-])`).exec(text)
        return hit ? hit.index : -1
      }
      let longest = 0
      for (let start = 0; start < values.length; start += 1) {
        let run = 0
        let last = -1
        for (let i = start; i < values.length; i += 1) {
          const at = indexOf(values[i])
          if (at < 0) break
          if (last >= 0 && (at <= last || at - last > ENUM_REPLAY_GAP)) break
          last = at
          run += 1
        }
        longest = Math.max(longest, run)
      }
      assert.ok(longest < 3, `${tool.name}.${key} 不按 enum 顺序连续复列取值（最长连续段 ${longest}）`)
    }
  }
})

test("CLI 50-7 工程模式主链工具表既无 task 也无 plan，会诊池非空时带 consult_start/stop", { timeout: 120_000 }, async (t) => {
  const root = makeProject("50-7")
  const store = mkdtempSync(join(tmpdir(), "tool-desc-store-"))
  _setSessionsDirForTest(store)
  const endpoint = await fakeAnthropic()
  t.after(async () => {
    _resetSessionsDirForTest()
    await endpoint.close()
    removeTempDirBestEffort(root)
    removeTempDirBestEffort(store)
  })

  const runAndCollect = collector(endpoint)
  const agent = await agentOf(root, endpoint.port, { mode: "normal" })
  agent._slot = 1
  saveSlotData(root, 1, newSlotData(root))
  const ctx = { agent, pushLine() {}, pushLabel() {} }
  const namesOf = (body) => toolsOf(body).map((tool) => tool.name)

  // 真 CLI 命令落槽：`/eng` 从 normal 进工程档（进入门 = 项目可解析，makeProject 已备 manifest）。
  await handleEngCommand(ctx)
  assert.equal(agent.config.agent.mode, "engineering", "命令把会话档位落到 engineering")
  assert.equal(agent.config.agent.engineering, true, "工程位随档位派生为真（装配读的就是它）")

  // ── 空池：主链既无 task 也无 plan，会诊面两个名字都不在表内 ────────────────────
  const emptyPoolNames = namesOf((await runAndCollect(agent, "Which tools does this session carry?"))[0])
  assert.ok(!emptyPoolNames.includes("task"), "工程模式主链不带 task（需求 TOOLS §3）")
  assert.ok(!emptyPoolNames.includes("plan"), "工程模式主链不带 plan（需求 TOOLS §3）")
  assert.ok(!emptyPoolNames.includes("consult_start"), "空池不注册 consult_start")
  assert.ok(!emptyPoolNames.includes("consult_stop"), "空池不注册 consult_stop")

  // ── 同一会话配上会诊池：两工具入表，task 与 plan 仍都不在表内 ───────────────────
  agent.config.agent.consultModels = [{ provider: "fake-anthropic", model: MODEL }]
  const poolNames = namesOf((await runAndCollect(agent, "And with a consult pool configured?"))[0])
  assert.ok(poolNames.includes("consult_start"), "池非空时 consult_start 入表（工程模式不因模式位隐藏会诊面）")
  assert.ok(poolNames.includes("consult_stop"), "池非空时 consult_stop 入表")
  assert.ok(!poolNames.includes("task"), "池非空也不带 task")
  assert.ok(!poolNames.includes("plan"), "池非空也不带 plan")
})
