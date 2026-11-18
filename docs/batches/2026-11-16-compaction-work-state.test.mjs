/**
 * 2026-11-16-compaction-work-state.test.mjs — 本批单测（与批档同名同目录；收口删除）。
 *
 * 判的是什么：压缩后回注的「在飞工作状态」块（设计单源 = `docs/core/design/CONTEXT-COMPACTION.md` §6.1）——
 * 块的内容与落点、有界、四种读面形态（成功 ∥ 空账 ∥ 零条 ∥ 读失败）、两条不作降级的反面读数、契约与日志。
 *
 * 复跑（cwd = 仓根）：`node --test docs/batches/2026-11-16-compaction-work-state.test.mjs`
 *
 * 夹具：项目根 ∥ 批档 ∥ 台账库目录 ∥ 日志目录各在临时目录（`_setLedgerDirForTest` ∥ `_setLogsDirForTest`
 * 隔离，不碰真实用户目录）。台账行直接落库——块验的是**读面**，落行不是本批要验的写面。
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

import { removeTempDirBestEffort } from "../../test/teardown.mjs"

import { createAgent } from "../../thincoder-core/agent.mjs"
import { COMPACTION_PREFIX } from "../../thincoder-core/context-echo.mjs"
import { SUMMARIZE_PROMPT, applyCompression, compressFallback } from "../../thincoder-core/context.mjs"
import {
  WORK_STATE_LINE_CHARS, WORK_STATE_MAX_CHARS, WORK_STATE_REINJECT_PREFIX,
  stripWorkStateReinjection, workStateBlock,
} from "../../thincoder-core/compaction-work-state.mjs"
import { _resetLogsDirForTest, _setLogsDirForTest, todayLogPath } from "../../thincoder-core/log.mjs"

// W8 契约②：`node:sqlite` 链只经动态 import 进入（ledger-db.mjs 静态引它）。
const { _resetLedgerDirForTest, _setLedgerDirForTest, ledgerDbPath, openLedger } =
  await import("../../thincoder-core/ledger-db.mjs")

const NOW = "2026-11-16T10:00:00.000Z"
const TASK_PREFIX = "[System reminder: your current task list after compaction:"
const PLAN_PREFIX = "[System reminder: plan mode is active."
const SKIP_EVENT = "\"ev\":\"compaction:work-state-skip\""

/** 日志目录：整档一片（`logEvent` 是进程级单例）——逐案按增量读，不按绝对值。 */
const logsDir = mkdtempSync(join(tmpdir(), "ws-block-logs-"))
_setLogsDirForTest(logsDir)
after(() => {
  _resetLogsDirForTest()
  removeTempDirBestEffort(logsDir)
})

const MANIFEST = JSON.stringify({
  version: "0.0.0-test",
  phase: "test",
  docRoot: {
    requirements: "docs/core/requirements",
    specs: "docs/core/specs",
    design: "docs/core/design",
    modules: "docs/core/modules",
    batches: "docs/batches",
  },
  codePaths: ["src"],
  index: { publicRepos: [] },
}, null, 2)

/** 在飞批档夹具：`§1` 段头区一条「进行中」状态行 + N 条已定决定（形 = 提示词层面写死的那一行）。 */
function openRecord(rulings = ["决定一", "决定二"]) {
  const lines = rulings.map((r) => `- **已定决定**：${r} · 用户原话：「go」· 时间：10:00`)
  return `# 示例批档\n\n## §1 讨论与结论（主 agent）\n\n**状态行**：进行中（示例）\n\n${lines.join("\n")}\n\n## §2 批次任务与设计（eng-designer）\n\n- 示例\n`
}

/** 已收口批档夹具：`readBatchStatusLine` 应读成 `closed`（块不收它）。 */
const CLOSED_RECORD = "# 旧批档\n\n## §1 讨论与结论（主 agent）\n\n**状态行**：已收口（示例）\n\n- **已定决定**：旧决定 · 用户原话：「x」· 时间：09:00\n\n## §2 批次任务与设计\n\n- 无\n"

/** 项目根夹具。`manifest` 传 `null` = 不落档（推不出项目根那一环）。 */
function makeProject(t, { manifest = MANIFEST, records = null, batchesDir = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), "ws-block-root-"))
  t.after(() => removeTempDirBestEffort(root))
  if (manifest !== null) writeFileSync(join(root, "PROJECT-MANIFEST.json"), manifest)
  if (batchesDir) mkdirSync(join(root, "docs", "batches"), { recursive: true })
  for (const [name, src] of Object.entries(records ?? {})) writeFileSync(join(root, "docs", "batches", name), src)
  return root
}

/** 台账库目录夹具（`_setLedgerDirForTest` 覆盖 ⇒ 夹具根外零写）。 */
function makeLedgerDir(t) {
  const dir = mkdtempSync(join(tmpdir(), "ws-block-ledger-"))
  mkdirSync(dir, { recursive: true })
  _setLedgerDirForTest(dir)
  t.after(() => {
    _resetLedgerDirForTest()
    removeTempDirBestEffort(dir)
  })
  return dir
}

/** 落台账行（夹具面）：`在途` ∥ `待核销` 两态在库层面就要求 `task_book` 非空。 */
function seedLedger(root, rows) {
  const db = openLedger(root, { create: true, boundary: root })
  assert.ok(db, "夹具：台账库应可在项目根上建/开")
  const insert = db.prepare(
    "INSERT INTO items (kind, status, title, board, req_doc, task_book, evidence, trigger, executor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  )
  for (const row of rows) {
    insert.run(row.kind ?? "tech_todo", row.status ?? "待讨论", row.title, null, null, row.task_book ?? null, null, row.trigger ?? null, null, NOW, NOW)
  }
  db.close()
}

/** 建库但零行（= 库在盘、空账的对照面）。 */
function touchLedger(root) {
  const db = openLedger(root, { create: true, boundary: root })
  assert.ok(db, "夹具：台账库应可建")
  db.close()
}

/** 一条真会话（假 provider，不发请求）：`compressFallback` / `applyCompression` 只吃 agent 结构。 */
function makeAgent(root, history) {
  return createAgent({
    provider: { model: "deepseek-flash", baseURL: "http://127.0.0.1:9", apiKey: "sk-test" },
    tools: [],
    config: { agent: {}, traces: { enabled: false } },
    cwd: root,
    history,
  })
}

/** 压缩前的机读线：40 条里塞一条巨块（中段一定有东西可压）。 */
function bigHistory(giantChars = 24000) {
  const history = []
  for (let i = 0; i < 40; i++) {
    history.push({ role: i % 2 === 0 ? "user" : "assistant", content: i === 5 ? "g".repeat(giantChars) : `消息 ${i}：继续干活。` })
  }
  return history
}

const entryLines = (block) => block.split("\n").slice(1, -1)
const ledgerLines = (block) => entryLines(block).filter((l) => l.startsWith("· ledger "))
const batchLines = (block) => entryLines(block).filter((l) => l.startsWith("· batch "))
const skipLines = () => {
  const path = todayLogPath()
  if (!existsSync(path)) return []
  return readFileSync(path, "utf8").split("\n").filter((l) => l.includes(SKIP_EVENT))
}

/** 三环各跑一次 ⇒ 三条痕。空账 / 零条 / 两条反面读数一律零条（反面那一半见各案自己的读数）。 */
function assertSkipDelta(before, reason) {
  const lines = skipLines()
  assert.equal(lines.length, before + 1, `应恰好多一行 compaction:work-state-skip，实际新增 ${lines.length - before}`)
  assert.ok(lines.at(-1).includes(`"reason":"${reason}"`), `原因应对应该环：${lines.at(-1)}`)
}

// ─── 验收 1（B）：摘要指令两处逐字 = 设计 §6.1「摘要指令的改法」 ─────────────────────────────

test("验收 1：SUMMARIZE_PROMPT 的两段英文与设计 §6.1 逐字一致，且新增句钉住三项与「不许编」", () => {
  // 设计档就是这条判据的对象：判「代码与设计逐字一致」，所以夹具取设计档原文（改任一侧即红）。
  const design = readFileSync(new URL("../../docs/core/design/CONTEXT-COMPACTION.md", import.meta.url), "utf8").split(/\r?\n/)
  const rewritten = design.filter((l) => l.startsWith("- The user's most recent request defines the current task") && l.includes("may already be completed"))
  const added = design.filter((l) => l.startsWith("- WORK STILL IN FLIGHT:"))
  assert.equal(rewritten.length, 1, "设计 §6.1 应有且只有一句改写后的原句")
  assert.equal(added.length, 1, "设计 §6.1 应有且只有一句新增的 WORK STILL IN FLIGHT 句")

  const prompt = SUMMARIZE_PROMPT.split("\n")
  assert.equal(prompt.filter((l) => l === rewritten[0]).length, 1, "改写句应与设计逐字一致（差异一处即未落）")
  const hit = prompt.filter((l) => l === added[0])
  assert.equal(hit.length, 1, "新增句应与设计逐字一致（差异一处即未落）")
  // 新增句要求的三项 + 两条禁令（只列见过的、不许编路径与编号）
  for (const must of ["project-root-relative path", "#<row>", "left undecided or undone"]) {
    assert.ok(hit[0].includes(must), `新增句应点名「${must}」`)
  }
  assert.match(hit[0], /List only what you have actually seen in this log/, "应限定只列本段对话里实际见过的")
  assert.match(hit[0], /never invent a path or a row number/, "应明写不许编路径与编号")
  // 改掉的那句不许还留着（旧口径「likely already completed」= 在飞任务会被压成已完成）
  assert.ok(!SUMMARIZE_PROMPT.includes("likely already completed"), "旧的「likely already completed」口径应已被改写")
})

// ─── 验收 6（伴随面）：压缩注记的尾句 ──────────────────────────────────────────────

test("验收 6：COMPACTION_PREFIX 尾句与设计 §6.1「压缩注记的尾句」逐字相同，且不再把 memory 当查找指向", () => {
  const design = readFileSync(new URL("../../docs/core/design/CONTEXT-COMPACTION.md", import.meta.url), "utf8").split(/\r?\n/)
  const tail = design.filter((l) => l.startsWith("Check the batch record's §1 decided rulings"))
  assert.equal(tail.length, 1, "设计 §6.1 应有且只有一句新尾句")
  assert.ok(COMPACTION_PREFIX.includes(tail[0]), "尾句应与设计逐字相同（差异一处即未落）")
  assert.ok(!COMPACTION_PREFIX.includes("Check memory search"), "旧尾句把模型指向 memory，应已删")
})

// ─── 验收 2（C）：块的内容、落点、指针形 ───────────────────────────────────────────

test("验收 2：块列出在飞批档（路径 + §1 已定决定摘录）与台账四态行，已归档行不列", async (t) => {
  const root = makeProject(t, {
    records: {
      "2026-11-16-open.md": openRecord(["决定甲", "决定乙", "决定丙"]),
      "2026-11-15-closed.md": CLOSED_RECORD,
    },
  })
  makeLedgerDir(t)
  seedLedger(root, [
    { title: "待讨论的活", status: "待讨论" },
    { title: "待设计的活", status: "待设计" },
    { title: "在途的活", status: "在途", task_book: "docs/batches/2026-11-16-open.md" },
    { title: "待核销的活", status: "待核销", task_book: "docs/batches/2026-11-16-open.md" },
    { title: "已核销的旧活", status: "已核销", task_book: "docs/batches/2026-11-16-open.md" },
    { title: "已废弃的旧活", status: "已废弃", task_book: "docs/batches/2026-11-16-open.md" },
  ])

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(typeof block, "string", "读得通就该出块")
  assert.ok(block.startsWith(WORK_STATE_REINJECT_PREFIX), `块首行应是前缀，实际首行：${block.split("\n")[0]}`)
  assert.ok(block.endsWith("]"), "块尾应有收尾方括号")

  const batch = batchLines(block)
  assert.equal(batch.length, 1, `只收在飞批档，实际：${JSON.stringify(batch)}`)
  assert.ok(batch[0].includes("docs/batches/2026-11-16-open.md"), "块内批档行应是项目根相对路径")
  assert.ok(!block.includes("2026-11-15-closed.md"), "已收口批档不收")
  assert.ok(batch[0].includes("决定甲") && batch[0].includes("决定乙"), "带两条已定决定摘录")
  assert.ok(!batch[0].includes("决定丙"), "只带最多两条")
  assert.ok(batch[0].includes("另 1 条读档"), "被省的决定条数要写出来（零静默省略）")
  // 取到 `·` 之前：夹具每条决定后面都跟着「· 用户原话 · 时间」，块里不该出现它们
  assert.ok(!batch[0].includes("用户原话") && !batch[0].includes("时间："), `决定只取到 \`·\` 之前（块不放原话与时间），实际：${batch[0]}`)

  const ledger = ledgerLines(block)
  assert.equal(ledger.length, 4, `台账取四态（待讨论 ∥ 待设计 ∥ 在途 ∥ 待核销），实际 ${ledger.length} 条`)
  for (const status of ["待讨论", "待设计", "在途", "待核销"]) {
    assert.ok(ledger.some((l) => l.includes(`[${status}]`)), `应含 ${status} 那一行`)
  }
  assert.ok(!block.includes("已核销的旧活") && !block.includes("已废弃的旧活"), "归档两态不列")
  assert.ok(ledger.some((l) => l.includes("— batch docs/batches/2026-11-16-open.md")), "行挂哪本批档取 task_book 列")
  assert.ok(ledger.some((l) => l.includes("— batch 无批档")), "无 task_book 的行写「无批档」")
})

test("验收 2：注入点在机读线末尾；planMode 会话里块仍压在 plan 提醒之后（压两次只剩一份）", async (t) => {
  const root = makeProject(t, { records: { "2026-11-16-open.md": openRecord(["决定甲"]) } })
  makeLedgerDir(t)
  seedLedger(root, [{ title: "在途的活", status: "在途", task_book: "docs/batches/2026-11-16-open.md" }])
  const block = await workStateBlock({ cwd: root, boundary: root })

  const agent = makeAgent(root, bigHistory())
  agent.tasks = [{ status: "running", title: "示例任务" }]
  agent.planMode = true
  assert.equal(compressFallback(agent, block), true, "压缩应照常落地")
  const tail3 = agent.history.slice(-3).map((m) => String(m.content))
  assert.ok(tail3[0].startsWith(TASK_PREFIX), `倒数第三条应是任务表回注，实际：${tail3[0].slice(0, 40)}`)
  assert.ok(tail3[1].startsWith(PLAN_PREFIX), `倒数第二条应是 plan 提醒，实际：${tail3[1].slice(0, 40)}`)
  assert.equal(tail3[2], block, "块压在 plan 提醒之后、仍是机读线末尾")
  assert.equal(agent.history.filter((m) => String(m.content).startsWith(WORK_STATE_REINJECT_PREFIX)).length, 1, "一次压缩只留一份")

  // 同一会话再压一次（新长出来的中段）：旧块被滤掉，仍只有一份、仍在末尾
  for (let i = 0; i < 12; i++) agent.history.push({ role: i % 2 === 0 ? "user" : "assistant", content: `后续 ${i}：${"z".repeat(9000)}` })
  assert.equal(compressFallback(agent, block), true, "第二次压缩应照常落地")
  const blocks = agent.history.filter((m) => String(m.content).startsWith(WORK_STATE_REINJECT_PREFIX))
  assert.equal(blocks.length, 1, `压两次只留一份，实际 ${blocks.length} 份`)
  assert.equal(agent.history.at(-1), blocks[0], "留下的那一份在机读线末尾")
})

test("验收 2：零条（三环全可读、台账零行、无在飞批档）⇒ 块照出，条目区为空，且不作任何「无在飞任务」断言", async (t) => {
  const root = makeProject(t)
  makeLedgerDir(t)
  touchLedger(root)

  const before = skipLines().length
  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(typeof block, "string", "零条不等于读失败：块照出")
  assert.equal(entryLines(block).length, 0, `零条时条目区应为空，实际：${JSON.stringify(entryLines(block))}`)
  assert.equal(block, [WORK_STATE_REINJECT_PREFIX, "Continue from where you left off; read the batch record before acting on these.]"].join("\n"), "零条时正文只有首行与尾句")
  assert.ok(!/no (in-flight|open) (task|work)/i.test(block), "块内不得出现「无在飞任务」一类断言")
  assert.equal(skipLines().length, before, "零条零痕")
})

// ─── 验收 3（有界）─────────────────────────────────────────────────────────

test("验收 3：50 条未结行 ⇒ 整块 ≤ 上界、被砍条数写在块里、每条台账行 ≤ 单行界", async (t) => {
  const root = makeProject(t)
  makeLedgerDir(t)
  const rows = Array.from({ length: 50 }, (_, i) => ({
    title: `第 ${i + 1} 条很长的待办标题${"·说明".repeat(30)}`,
    status: "在途",
    task_book: "docs/batches/2026-11-16-open.md",
  }))
  seedLedger(root, rows)

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.ok(block.length <= WORK_STATE_MAX_CHARS, `整块应在 ${WORK_STATE_MAX_CHARS} 字符内，实际 ${block.length}`)
  for (const line of ledgerLines(block)) {
    assert.ok(line.length <= WORK_STATE_LINE_CHARS, `台账行应 ≤ ${WORK_STATE_LINE_CHARS} 字符，实际 ${line.length}：${line.slice(0, 60)}…`)
  }
  const omitted = /· … 另省略 (\d+) 条/.exec(block)
  assert.ok(omitted, `被砍的条目数要写进块里（零静默截断），实际块尾：${block.split("\n").slice(-2)[0]}`)
  const kept = ledgerLines(block).length
  assert.equal(kept + Number(omitted[1]), 50, "留下的 + 省略的应等于总条数")
  assert.ok(kept > 0, "收紧到最紧仍应留得下条目")
  // 第三档收紧（只留批档与台账号）：标题整条让位，但每一行都看得出「被收紧了」
  for (const line of ledgerLines(block)) {
    assert.ok(line.includes("…"), `第三档收紧后每行应留截断标记，实际：${line}`)
  }
})

test("验收 3：单行界管条目行，不管带已定决定的批档行；决定本身各受单行界", async (t) => {
  const root = makeProject(t)
  makeLedgerDir(t)
  seedLedger(root, [{ title: "长标题" + "·尾".repeat(200), status: "待讨论" }])
  const longName = `${"很长的批档名".repeat(30)}.md`
  writeFileSync(join(root, "docs", "batches", longName), openRecord([]))
  writeFileSync(join(root, "docs", "batches", "2026-11-16-long.md"), openRecord(["甲".repeat(300), "乙".repeat(300)]))

  const block = await workStateBlock({ cwd: root, boundary: root })
  const ledgerLine = ledgerLines(block)[0]
  assert.ok(ledgerLine.length <= WORK_STATE_LINE_CHARS, `台账行应截到单行界内，实际 ${ledgerLine.length}`)
  assert.ok(ledgerLine.includes("— batch "), `让位的是标题、不是路径（继续点不被行界切掉），实际：${ledgerLine}`)
  assert.ok(ledgerLine.includes("…"), "标题被收短要带标记")
  const withoutRulings = batchLines(block).find((l) => l.includes(longName))
  assert.ok(withoutRulings, `无已定决定的那本批档也应列出来，实际：${JSON.stringify(batchLines(block))}`)
  assert.ok(withoutRulings.length <= WORK_STATE_LINE_CHARS, `无决定的批档行同样受单行界，实际 ${withoutRulings.length}`)
  const batchLine = batchLines(block).find((l) => l.includes("2026-11-16-long.md"))
  assert.ok(batchLine.length > WORK_STATE_LINE_CHARS, `带决定的批档行不受单行界管，实际 ${batchLine.length}`)
  assert.ok(batchLine.includes("…"), "每条决定各自超界时也要带截断标记")
  assert.ok(block.length <= WORK_STATE_MAX_CHARS, `整块仍受整块界，实际 ${block.length}`)
})

// ─── 验收 4（降级三环）与验收 5（空账）───────────────────────────────────────────

test("验收 4 ①：推不出项目根（manifest 不在盘）⇒ 块 null、压缩照常完成、返回值一致、一行痕", async (t) => {
  const root = makeProject(t, { manifest: null, batchesDir: false })
  makeLedgerDir(t)
  const before = skipLines().length

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(block, null, "推不出项目根 ⇒ 整块不出现")
  assertSkipDelta(before, "no-project-root")

  // 压缩照常完成：同一条机读线在 `null` 与「有块」两种输入下返回值一致，差别只在那一格
  const withNull = makeAgent(root, bigHistory())
  assert.equal(compressFallback(withNull, block), true, "压缩照常完成（降级不拦压缩）")
  assert.ok(!withNull.history.some((m) => String(m.content).startsWith(WORK_STATE_REINJECT_PREFIX)), "降级时整块不出现")
  const withBlock = makeAgent(root, bigHistory())
  assert.equal(compressFallback(withBlock, "· 示例块"), true, "有块时同样返回 true")
  assert.equal(withBlock.history.length, withNull.history.length + 1, "两形只差那一格")
})

test("验收 4 ②：库档在盘但读不开（openLedger 抛）⇒ 块 null、压缩照常完成、一行痕", async (t) => {
  const root = makeProject(t, { records: { "2026-11-16-open.md": openRecord(["决定甲"]) } })
  const ledgerDir = makeLedgerDir(t)
  mkdirSync(ledgerDir, { recursive: true })
  writeFileSync(ledgerDbPath(root, root), "这不是一个 sqlite 库")
  const before = skipLines().length

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(block, null, "台账面读失败 ⇒ 整块不出现（不是「少几行」）")
  assertSkipDelta(before, "ledger-open-failed")

  const agent = makeAgent(root, bigHistory())
  assert.equal(compressFallback(agent, block), true, "压缩照常完成")
  assert.ok(!agent.history.some((m) => String(m.content).startsWith(WORK_STATE_REINJECT_PREFIX)), "降级时整块不出现")
  // 返回值与无该机制时一致：同一机读线两形（降级 ∥ 有块）各压一次，只有那一格不同
  const withBlock = makeAgent(root, bigHistory())
  assert.equal(compressFallback(withBlock, "· 示例块"), true, "有块时同样返回 true")
  assert.equal(withBlock.history.length, agent.history.length + 1, "两形只差那一格")
})

test("验收 4 ③：node:sqlite 动态 import 失败 ⇒ 块 null、一行痕（子进程 + 解析钩子把该内建模块挡掉）", async (t) => {
  const root = makeProject(t, { records: { "2026-11-16-open.md": openRecord(["决定甲"]) } })
  makeLedgerDir(t)
  const box = mkdtempSync(join(tmpdir(), "ws-block-nosqlite-"))
  t.after(() => removeTempDirBestEffort(box))
  const core = new URL("../../thincoder-core/", import.meta.url)
  const asUrl = (p) => pathToFileURL(p).href

  writeFileSync(join(box, "loader.mjs"), [
    "export async function resolve(specifier, context, next) {",
    "  if (specifier === \"node:sqlite\") throw new Error(\"blocked-for-test: node:sqlite unavailable\")",
    "  return next(specifier, context)",
    "}",
    "",
  ].join("\n"))
  writeFileSync(join(box, "register.mjs"), `import { register } from "node:module"\nregister(${JSON.stringify(asUrl(join(box, "loader.mjs")))})\n`)
  writeFileSync(join(box, "child.mjs"), [
    `import { _setLogsDirForTest } from ${JSON.stringify(new URL("log.mjs", core).href)}`,
    "_setLogsDirForTest(process.argv[2])",
    `const { workStateBlock } = await import(${JSON.stringify(new URL("compaction-work-state.mjs", core).href)})`,
    // 本环下 `agent.mjs` 的静态链也会撞上被挡掉的内建模块；压缩面只吃 agent 结构，故用结构体
    `const { compressFallback } = await import(${JSON.stringify(new URL("context.mjs", core).href)})`,
    "const cwd = process.argv[3]",
    "const history = () => Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? \"assistant\" : \"user\", content: i === 20 ? \"x\".repeat(24000) : (\"m\" + i) }))",
    "const make = () => ({ history: history(), provider: { model: \"deepseek-flash\" }, config: { agent: {} }, cwd, tasks: [], planMode: false })",
    "const block = await workStateBlock({ cwd, boundary: cwd })",
    "const degraded = make()",
    "const normal = make()",
    "const withNull = compressFallback(degraded, block)",
    "const withBlock = compressFallback(normal, \"· 示例块\")",
    "const prefixed = degraded.history.filter((m) => String(m.content).startsWith(\"[System reminder: work in flight at the moment of compaction:\")).length",
    "console.log(JSON.stringify({ block, withNull, withBlock, degradedLen: degraded.history.length, normalLen: normal.history.length, prefixed }))",
    "",
  ].join("\n"))

  const out = spawnSync(process.execPath, ["--no-warnings", "--import", asUrl(join(box, "register.mjs")), join(box, "child.mjs"), logsDir, root], { encoding: "utf8", timeout: 60_000 })
  assert.equal(out.status, 0, `子进程应正常退出：${out.stderr}`)
  const parsed = JSON.parse(out.stdout.trim().split("\n").at(-1))
  assert.equal(parsed.block, null, "sqlite import 失败 ⇒ 整块不出现")
  assert.equal(parsed.withNull, true, "该环下压缩照常完成")
  assert.equal(parsed.prefixed, 0, "降级时机读线上没有块")
  assert.equal(parsed.withBlock, true, "有块时同样返回 true（返回值与无该机制时一致）")
  assert.equal(parsed.normalLen, parsed.degradedLen + 1, "两形只差那一格")

  const lines = skipLines().filter((l) => l.includes("\"reason\":\"sqlite-import-failed\""))
  assert.ok(lines.length >= 1, "该环应留下一行 compaction:work-state-skip（reason = sqlite-import-failed）")
})

test("验收 5（空账）：库档不在盘 ⇒ 块照出、台账行为零、批档行照列（与读失败两形可分辨）", async (t) => {
  const root = makeProject(t, { records: { "2026-11-16-open.md": openRecord(["决定甲"]) } })
  makeLedgerDir(t) // 目录在、库档不在 ⇒ 空账
  const before = skipLines().length

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(typeof block, "string", "空账不是失败：块照出")
  assert.equal(ledgerLines(block).length, 0, "空账 ⇒ 台账行为零")
  assert.equal(batchLines(block).length, 1, "空账时批档行照列")
  assert.equal(skipLines().length, before, "空账零痕（与读失败那一行互为反面）")

  const agent = makeAgent(root, bigHistory())
  assert.equal(compressFallback(agent, block), true, "压缩返回值不变")
})

// ─── 两条不作降级的反面读数 ────────────────────────────────────────────────

test("反面读数 A：manifest 在盘但读不出 ⇒ 块照出、批档行按约定目录 docs/batches 算", async (t) => {
  const root = makeProject(t, { manifest: "{ 这不是 JSON", records: { "2026-11-16-open.md": openRecord(["决定甲"]) } })
  makeLedgerDir(t)
  const before = skipLines().length

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(typeof block, "string", "声明面坏掉不作降级：块照出")
  assert.ok(batchLines(block).some((l) => l.includes("docs/batches/2026-11-16-open.md")), `批档行应按约定目录算，实际：${JSON.stringify(batchLines(block))}`)
  assert.equal(skipLines().length, before, "不作降级 ⇒ 零痕")
})

test("反面读数 B：批档目录读不到 ⇒ 块照出、只少批档行", async (t) => {
  const root = makeProject(t, { batchesDir: false })
  makeLedgerDir(t)
  seedLedger(root, [{ title: "在途的活", status: "在途", task_book: "docs/batches/x.md" }])
  const before = skipLines().length

  const block = await workStateBlock({ cwd: root, boundary: root })
  assert.equal(typeof block, "string", "批档面读不到不作降级：块照出")
  assert.equal(batchLines(block).length, 0, "少的就是批档行")
  assert.equal(ledgerLines(block).length, 1, "台账行照列")
  assert.equal(skipLines().length, before, "不作降级 ⇒ 零痕")
})

// ─── 验收 7（契约）与滤旧 ──────────────────────────────────────────────────

test("验收 7：applyCompression ∥ compressFallback 缺传 workState ⇒ 抛且报文点名该参数", (t) => {
  const root = makeProject(t)
  const agent = makeAgent(root, bigHistory())
  for (const [name, call] of [
    ["applyCompression", () => applyCompression(agent, 0, 30, "注记")],
    ["compressFallback", () => compressFallback(agent)],
  ]) {
    assert.throws(call, (err) => {
      const msg = String(err?.message ?? err)
      assert.ok(msg.includes(name), `报文应点名函数，实际：${msg}`)
      assert.ok(msg.includes("workState"), `报文应点名该参数，实际：${msg}`)
      return true
    }, `${name} 缺传 workState 应抛`)
    assert.throws(() => (name === "applyCompression" ? applyCompression(agent, 0, 30, "注记", 42) : compressFallback(agent, 42)),
      (err) => String(err?.message ?? err).includes("workState"), "非字符串且非 null 同判")
  }
  // `null` 是合法输入（= 读失败那一格），不抛
  assert.doesNotThrow(() => applyCompression(agent, 0, 30, "注记", null))
})

test("滤旧：只摘同前缀的 user 消息，别的一字不动", () => {
  const history = [
    { role: "user", content: "普通提问" },
    { role: "user", content: `${WORK_STATE_REINJECT_PREFIX}\n· batch docs/batches/x.md\n尾句]` },
    { role: "assistant", content: `${WORK_STATE_REINJECT_PREFIX} 出现在助手消息里`, },
    { role: "user", content: `${TASK_PREFIX}\n- [running] x\nContinue from where you left off.]` },
  ]
  const kept = stripWorkStateReinjection(history)
  assert.equal(kept.length, 3, "只摘掉那一条同前缀 user 消息")
  assert.ok(kept.includes(history[0]) && kept.includes(history[2]) && kept.includes(history[3]), "其余三条原样在")
  assert.equal(stripWorkStateReinjection(null), null, "非数组原样返回")
})