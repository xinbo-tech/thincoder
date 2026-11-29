/**
 * doc-anchor-graph.test.mjs — 集成用例（REPO-GRAPH v2 上下文知识图谱）。
 *
 * 业务入口 = 真工具调用 `repo_graph`（`agent-tools/doc-graph.mjs` 的 `execute`）：
 * 自动按 `mtime`/`size` 增量同步（无需手工 `scan`）→ `context` / `impact` / `overview` / `outline` / `refs` 五只读动作。
 *
 * 夹具纪律：图谱缓存目录一律 `_setGraphDirForTest(<临时域>)` 覆盖，`after()` 恒复原。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/doc-anchor-graph.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, utimesSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { removeTempDirBestEffort } from "../teardown.mjs"

const REPO = resolve(import.meta.dirname, "../..")

const graphDir = mkdtempSync(join(tmpdir(), "dag-v2-graph-"))
const { _setGraphDirForTest, _resetGraphDirForTest } = await import("../../thincoder-core/doc-graph/store.mjs")
_setGraphDirForTest(graphDir)
const { repoGraphTool } = await import("../../thincoder-core/agent-tools/doc-graph.mjs")

const tempRoots = [graphDir]
after(() => {
  _resetGraphDirForTest()
  for (const p of tempRoots) removeTempDirBestEffort(p)
})

const ctx = { agent: { cwd: REPO } }
const call = (args) => repoGraphTool.execute(args, ctx)

test("CLI 43-1 正常 · 无需手工 scan：直接查本仓 planning-step.mjs 的 context，自动命中所属需求/设计、上游调用方与同级编排", async () => {
  assert.equal(repoGraphTool.name, "repo_graph")
  const out = await call({ action: "context", target: REPO, query: "planning-step.mjs" })
  assert.match(out, /^\[Context Pack\] thincoder-core\/agent\/planning-step\.mjs \(\d+ 行 · js\)/)
  assert.ok(out.includes("docs/core/design/AGENT-LOOP.md"), `须命中设计档：${out}`)
  assert.ok(out.includes("docs/core/requirements/AGENT-LOOP.md"), `须自动配对需求档：${out}`)
  assert.ok(out.includes("thincoder-core/agent/turn-loop.mjs"), `须命中上游调用方 turn-loop.mjs：${out}`)
  assert.ok(out.includes("thincoder-core/agent/run-start.mjs"), `须命中上游调用方 run-start.mjs：${out}`)
  assert.ok(out.includes("下一步建议：并发调用 `read`"), "输出须附带整档 read 引导")
})

test("CLI 43-2 正常 · impact 反向追溯与 overview 骨架", async () => {
  const impact = await call({ action: "impact", target: REPO, query: "thincoder-core/agent/planning-step.mjs", depth: 2 })
  assert.match(impact, /^\[Impact · depth=2\] thincoder-core\/agent\/planning-step\.mjs \(\d+ 行\)/)
  assert.ok(impact.includes("thincoder-core/agent/turn-loop.mjs"), `impact 须含直接上游：${impact}`)
  assert.ok(impact.includes("docs/core/design/AGENT-LOOP.md"), `impact 须含受影响权威文档：${impact}`)

  const overview = await call({ action: "overview", target: REPO })
  assert.match(overview, /^\[Repo Overview\] 源码 \d+ 档/)
  assert.ok(overview.includes("Top Hub 源码文件"), `overview 须含核心 Hub 源码：${overview}`)
  assert.ok(overview.includes("目录级依赖"), `overview 须含目录级依赖：${overview}`)
})

test("CLI 43-3 边界 · 目标档移走后无需手工 scan：下次 refs 自动增量更新并标断链", async () => {
  const root = mkdtempSync(join(tmpdir(), "dag-v2-fx-"))
  tempRoots.push(root)
  mkdirSync(join(root, "docs/design"), { recursive: true })
  writeFileSync(join(root, "docs/design/CITE.md"), "# CITE\n\n参见 `docs/design/GONE.md`。\n")
  writeFileSync(join(root, "docs/design/GONE.md"), "# GONE\n\n正文。\n")

  const fx = { agent: { cwd: root } }
  const before = await repoGraphTool.execute({ action: "refs", target: root, query: "docs/design/CITE.md" }, fx)
  assert.ok(before.includes("docs/design/GONE.md"), `首次查须有出边：${before}`)
  assert.ok(!before.includes("[断链 missing]"), `首次查不应判为断链：${before}`)

  removeTempDirBestEffort(join(root, "docs/design/GONE.md"))
  assert.equal(existsSync(join(root, "docs/design/GONE.md")), false)

  const afterOut = await repoGraphTool.execute({ action: "refs", target: root, query: "docs/design/CITE.md" }, fx)
  assert.ok(afterOut.includes("[断链 missing]"), `移走目标档后须自动标断链：${afterOut}`)
  assert.ok(afterOut.includes("docs/design/GONE.md"), `须点名丢失目标：${afterOut}`)
})

test("CLI 43-4 边界 · 自引用不入边、新增依赖无需手工 scan 自动可见", async () => {
  const root = mkdtempSync(join(tmpdir(), "dag-v2-fresh-"))
  tempRoots.push(root)
  mkdirSync(join(root, "src"), { recursive: true })
  const aPath = join(root, "src/a.mjs")
  const bPath = join(root, "src/b.mjs")
  writeFileSync(bPath, "export function helperB() { return 1 }\n")
  writeFileSync(aPath, "export function runA() { return 0 }\n")
  const past = new Date(Date.now() - 60_000)
  utimesSync(aPath, past, past)
  utimesSync(bPath, past, past)

  const fx = { agent: { cwd: root } }
  const first = await repoGraphTool.execute({ action: "context", target: root, query: "src/b.mjs" }, fx)
  assert.ok(!first.includes("src/a.mjs"), `初次 a 未引用 b：${first}`)

  writeFileSync(aPath, "import { helperB } from './b.mjs'\nexport function runA() { return helperB() }\n")
  const later = new Date(Date.now() + 5_000)
  utimesSync(aPath, later, later)

  const second = await repoGraphTool.execute({ action: "context", target: root, query: "src/b.mjs" }, fx)
  assert.ok(second.includes("src/a.mjs"), `修改 a.mjs 后无需手工 scan 须自动发现新上游：${second}`)
})
