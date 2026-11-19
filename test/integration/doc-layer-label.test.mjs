/**
 * doc-layer-label.test.mjs — 集成用例 61-1 / 61-2（RTM CLI 端故事 61
 * 「文档命中自带层标识，改声明就跟着变」）。
 *
 * 业务入口：助手出现在结果里的每一份档都自带它所属的层；把 `docRoot` 的某个根改到别处，
 * 同一次查询的标识跟着变，代码一行不改。
 *
 * 判据单源 = `docs/core/design/DOC-SYSTEM.md` §3.1「层标识」；投影接口 = `docs/core/design/MANIFEST.md` §2.13；
 * 工具面位置 = `docs/core/design/TOOLS.md` §7.1。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/doc-layer-label.test.mjs`
 */
import { test, after } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { removeTempDirBestEffort } from "../teardown.mjs"

import { grepTool, lsTool } from "../../thincoder-core/tools/search.mjs"
import { readTool } from "../../thincoder-core/tools/file.mjs"
import { clearDeclarationCache } from "../../thincoder-core/declaration.mjs"

// 仓根临时目录（`.gitignore` 已忽略）：夹具不脏工作树。
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const SCRATCH = join(ROOT, ".thincoder/tmp")
mkdirSync(SCRATCH, { recursive: true })

const NEEDLE = "zephyrneedle61"
const made = []
after(() => { for (const p of made) removeTempDirBestEffort(p) })

/** 夹具：`modules` 根嵌在 `design` 根之内（最长前缀判归属的判据面）；`specs` 显式 null。 */
function makeProject({ design = "docs/design" } = {}) {
  const root = mkdtempSync(join(SCRATCH, "doc-layer-"))
  made.push(root)
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({
    version: 1,
    phase: "initial-dev",
    docRoot: {
      requirements: "docs/requirements",
      specs: null,
      design,
      modules: "docs/design/modules",
      batches: "docs/batches",
      standards: "docs/standards",
    },
  }, null, 2) + "\n")
  for (const rel of ["docs/design/modules", "docs/batches", "docs/requirements", "docs/standards"]) mkdirSync(join(root, rel), { recursive: true })
  writeFileSync(join(root, "docs/design/topic.md"), `# design\n\n${NEEDLE} 设计层正文\n`)
  writeFileSync(join(root, "docs/design/modules/core.md"), `# module\n\n${NEEDLE} 模块层正文\n`)
  writeFileSync(join(root, "docs/standards/CODE-TIER.md"), `# standard\n\n${NEEDLE} 标准层正文\n`)
  clearDeclarationCache()
  return root
}

const ctxOf = (cwd) => ({ cwd, agent: { cwd, config: {} } })

test("CLI 61-1 命中行、目录条目与 read 正文都带层标识；模块档归 modules 不归 design", async () => {
  const root = makeProject()
  const ctx = ctxOf(root)

  const design = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/design/topic.md") }, ctx)
  assert.ok(design.split("\n")[0].startsWith("[design] "), `设计档标 design：${design}`)
  const module = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/design/modules/core.md") }, ctx)
  assert.ok(module.split("\n")[0].startsWith("[modules] "), `模块档标 modules（最长前缀优先）：${module}`)
  const standard = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/standards") }, ctx)
  assert.ok(standard.split("\n")[0].startsWith("[standards] "), `标准档标 standards：${standard}`)

  // 目录行不带层（目录不是档）；档行带层。
  const ls = await lsTool.execute({ path: join(root, "docs/design") }, ctx)
  assert.ok(ls.includes("modules/"), `目录行无层标识：${ls}`)
  const moduleRow = ls.split("\n").find((l) => l.includes("topic.md"))
  assert.ok(moduleRow.includes("[design]"), `档行带层标识：${moduleRow}`)

  const read = await readTool.execute({ path: join(root, "docs/design/modules/core.md") }, ctx)
  assert.equal(read.split("\n")[0], "[modules]", `read 的编号正文之前单起一行层标识：${read}`)
})

test("CLI 61-2 改 docRoot 的根，同一路径的标识随之变（代码零改）", async () => {
  const root = makeProject()
  const ctx = ctxOf(root)
  const before = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/design/topic.md") }, ctx)
  assert.ok(before.split("\n")[0].startsWith("[design] "), `改前标 design：${before}`)

  // 只改声明：design 根搬到 docs/other-design，那份档从此不落在任何声明根下。
  writeFileSync(join(root, "PROJECT-MANIFEST.json"), JSON.stringify({
    version: 1,
    phase: "initial-dev",
    docRoot: {
      requirements: "docs/requirements",
      specs: null,
      design: "docs/other-design",
      modules: "docs/design/modules",
      batches: "docs/batches",
      standards: "docs/standards",
    },
  }, null, 2) + "\n")
  clearDeclarationCache()

  const after = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/design/topic.md") }, ctx)
  assert.ok(after.split("\n")[0].startsWith("[unlayered] "), `根挪走后标 unlayered：${after}`)
  const read = await readTool.execute({ path: join(root, "docs/design/topic.md") }, ctx)
  assert.equal(read.split("\n")[0], "[unlayered]", `read 同判：${read}`)
  // 同一份声明里 modules 根仍在位 ⇒ 模块档的标识不变（改的是 design，不是 modules）。
  const module = await grepTool.execute({ pattern: NEEDLE, path: join(root, "docs/design/modules/core.md") }, ctx)
  assert.ok(module.split("\n")[0].startsWith("[modules] "), `未动的层不受影响：${module}`)
})
