/**
 * process-doc-default-exclusion.test.mjs — 集成用例 60-1 / 60-2（RTM CLI 端故事 60
 * 「检索与浏览默认不给过程档，取回时说清排除了多少」）。
 *
 * 业务入口：用户在会话里让助手查一个词、列一个目录、看一眼目录树 —— 过程层（批档、归档件）的正文
 * 默认不进结果集；真要它时显式取回，输出说清这一批被排除或被取回多少。点名读某一份档是显式请求，
 * 照常读到（N5：不存在「只能被排除、读不到」的档）。
 *
 * 判据单源 = `docs/core/design/DOC-SYSTEM.md` §3.2；工具面形态 = `docs/core/design/TOOLS.md` §7.1。
 * 四个工具各跑一次默认与一次取回，两式报数文案逐字硬编码在本档（常量改了口径，本档当场变红）。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/process-doc-default-exclusion.test.mjs`
 */
import { test, after } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { grepTool, globTool, lsTool } from "../../thincoder-core/tools/search.mjs"
import { treeTool } from "../../thincoder-core/tools/tree.mjs"
import { readTool } from "../../thincoder-core/tools/file.mjs"
import { clearDeclarationCache } from "../../thincoder-core/declaration.mjs"

// 仓根临时目录（`.gitignore` 已忽略）：夹具不脏工作树。
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const SCRATCH = join(ROOT, ".thincoder/tmp")
mkdirSync(SCRATCH, { recursive: true })

const NEEDLE = "zephyrneedle60"
const MARK = "[process doc: not a design basis]"
const EXCLUDED_RE = /^\[process docs: (\d+) of this output's rows come from process docs — excluded by default; pass includeProcessDocs=true to include them\]$/
const INCLUDED_RE = /^\[process docs: (\d+) of this output's rows come from process docs — included by request\]$/

const made = []
after(() => { for (const p of made) removeTempDirBestEffort(p) })

/** 夹具：设计档与批档同含一个只属于它们的词；另有一份只由批档组成、目录名仍可取到的过程层目录。 */
function makeProject() {
  const root = mkdtempSync(join(SCRATCH, "proc-excl-"))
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
  for (const rel of ["docs/design", "docs/batches", "docs/requirements", "docs/standards"]) mkdirSync(join(root, rel), { recursive: true })
  writeFileSync(join(root, "docs/design/topic.md"), `# design\n\n${NEEDLE} 设计层正文\n`)
  writeFileSync(join(root, "docs/batches/old.md"), `# batch\n\n${NEEDLE} 批档旧话\n`)
  clearDeclarationCache()
  return root
}

const reportOf = (text, re) => {
  const m = re.exec(text.split("\n").at(-1) ?? "")
  return m ? Number(m[1]) : null
}
const reportInOutput = (text, re) => {
  const row = text.split("\n").find((line) => re.test(line))
  const m = row ? re.exec(row) : null
  return m ? Number(m[1]) : null
}

test("CLI 60-1 四个检索与浏览工具默认不给过程档，取回时命中带既有前缀、末行说清数量", async (t) => {
  const root = makeProject()
  const ctx = { cwd: root, agent: { cwd: root, config: {} } }

  await t.test("grep：默认无批档正文、报排除量；取回后正文在、行首带过程档前缀", async () => {
    const blocked = await grepTool.execute({ pattern: NEEDLE, path: root }, ctx)
    assert.ok(!blocked.includes("批档旧话"), `默认输出不含过程档正文：${blocked}`)
    assert.ok(blocked.includes("设计层正文"), "设计层命中照常出现")
    assert.ok(blocked.split("\n")[0].startsWith("[design] "), `档行以层标识起首：${blocked}`)
    assert.equal(reportOf(blocked, EXCLUDED_RE), 1, "末行报被排除的行数")

    const got = await grepTool.execute({ pattern: NEEDLE, path: root, includeProcessDocs: true }, ctx)
    const batchLine = got.split("\n").find((l) => l.includes("批档旧话"))
    assert.ok(batchLine.startsWith(`${MARK} [batches] `), `既有前缀在前、层标识紧随：${batchLine}`)
    assert.equal(reportOf(got, INCLUDED_RE), 1, "取回模式末行报包含量")
    // N5：同一轮里就能取回并读到正文——不是只能被排除的档。
    assert.ok(got.includes("批档旧话"))
  })

  await t.test("glob：默认不给批档路径、报排除量；取回后路径带层标识", async () => {
    const blocked = await globTool.execute({ pattern: "*.md", path: join(root, "docs/batches") }, ctx)
    assert.ok(blocked.startsWith("(no matches)"), `默认不给过程档：${blocked}`)
    assert.equal(reportInOutput(blocked, EXCLUDED_RE), 1)

    const got = await globTool.execute({ pattern: "*.md", path: join(root, "docs/batches"), includeProcessDocs: true }, ctx)
    assert.ok(got.includes("[batches] old.md"), `取回后行首带层标识：${got}`)
    assert.equal(reportInOutput(got, INCLUDED_RE), 1)
  })

  await t.test("ls：默认不给批档条目、报排除量；取回后条目名后带层标识；目录节点照留", async () => {
    const blocked = await lsTool.execute({ path: join(root, "docs/batches") }, ctx)
    assert.ok(!blocked.includes("old.md"), `默认不给过程档条目：${blocked}`)
    assert.equal(reportInOutput(blocked, EXCLUDED_RE), 1)

    const got = await lsTool.execute({ path: join(root, "docs/batches"), includeProcessDocs: true }, ctx)
    assert.ok(got.includes("old.md [batches]"), `条目名后带层标识：${got}`)
    assert.equal(reportInOutput(got, INCLUDED_RE), 1)

    // 目录节点不判排除：过程层目录自身仍在上一级列表里，否则再无可达入口。
    const up = await lsTool.execute({ path: join(root, "docs") }, ctx)
    assert.ok(up.includes("batches/"), `过程层目录仍在上一级：${up}`)
    assert.equal(reportInOutput(up, EXCLUDED_RE), null, "目录行不产生报数")
  })

  await t.test("tree：默认不给批档条目、报排除量；取回后条目名后带层标识", async () => {
    const blocked = await treeTool.execute({ path: join(root, "docs"), depth: 2 }, ctx)
    assert.ok(!blocked.includes("old.md"), `默认不给过程档条目：${blocked}`)
    assert.ok(blocked.includes("batches/"), "过程层目录照留在树里")
    assert.equal(reportOf(blocked, EXCLUDED_RE), 1)

    const got = await treeTool.execute({ path: join(root, "docs"), depth: 2, includeProcessDocs: true }, ctx)
    assert.ok(got.includes("old.md [batches]"), `条目名后带层标识：${got}`)
    assert.equal(reportOf(got, INCLUDED_RE), 1)
  })
})

test("CLI 60-2 点名读过程档是显式请求：按名读到正文，且带层标识", async () => {
  const root = makeProject()
  const ctx = { cwd: root, agent: { cwd: root, config: {} } }
  const out = await readTool.execute({ path: join(root, "docs/batches/old.md") }, ctx)
  const lines = out.split("\n")
  assert.equal(lines[0], "[batches]", `层标识单起一行：${out}`)
  assert.ok(out.includes("批档旧话"), `点名读直接读到正文：${out}`)
  assert.ok(!out.includes("[process docs:"), "`read` 不产生报数行（它不参与默认排除）")
  const design = await readTool.execute({ path: join(root, "docs/design/topic.md") }, ctx)
  assert.equal(design.split("\n")[0], "[design]", "同一命令在设计层给 design")
})
