/**
 * doc-anchor-graph.test.mjs — 集成用例（REPO-GRAPH v2 上下文知识图谱）。
 *
 * 业务入口 = 真工具调用 `repo_graph`（`agent-tools/doc-graph.mjs` 的 `execute`）：
 * 自动按 `mtime`/`size` 增量同步（无需手工 `scan`）→ `context` / `impact` / `overview` / `outline` / `refs` / `symbol` 六只读动作。
 *
 * 夹具纪律：图谱缓存目录一律 `_setGraphDirForTest(<临时域>)` 覆盖，`after()` 恒复原。
 *
 * 43-6 / 43-7 是本档新增的两条**硬约束回归面**（来源 = `docs/batches/2026-11-29-graph-w8-and-signature-resident-tests.md`）：
 * ① W8 契约② —— `doc-graph.mjs` 的静态 import 闭包不得达 `node:sqlite`（触及端壳打包面，只有跑起来才看得见）；
 * ② 解析器签名用内容哈希 —— 同尺寸同 `mtime` 改写内容，摘要必须变（`#65-2` 那个病的反回归）。
 *
 * 编号从 43-6 起以对齐 RTM 号段；43-5 号段留空（原 v1 `doc_graph(scan/forward/reverse/chain)` 场景已随
 * `repo_graph` 六动作换代退场，无新用例承接该号）。分册重写与这两行登记已在
 * `docs/batches/2026-11-29-rtm-cli43-repo-graph-rewrite.md` 一并完成。
 *
 * 这两条锁的是行为与结构性质，不锁行数；但 43-6 确实钉住了五个子档名（否则探针可在空集上通过），
 * 分拆再变一层时请连同本条一起改。
 *
 * 复跑（cwd = 仓根）：`node --test test/integration/doc-anchor-graph.test.mjs`
 */
import { after, test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative, resolve } from "node:path"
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

// 静态边两形都要跟：具名/命名空间 `from` 形，与纯副作用形 `import "./x.mjs"`。
// 命中判定同理 —— `import "node:sqlite"` 也是静态链入，只是不带 `from`。
const STATIC_EDGE_RES = [
  /^\s*(?:import|export)\s[^;]*?from\s+["'](\.[^"']+)["']/gm,
  /^\s*import\s+["'](\.[^"']+)["']/gm,
]
const reachesSqlite = (src) => /(?:from\s+|^\s*import\s+)["']node:sqlite["']/m.test(src)

/**
 * 从某档出发沿静态 import / re-export 跟到底，返回它触及的档集与命中 `node:sqlite` 的档。
 * 只看静态边：动态 `import()` 不在闭包内，那正是 W8 契约② 允许的入口形态。
 */
function staticClosure(entry) {
  const seen = new Set()
  const hits = []
  const stack = [entry]
  while (stack.length > 0) {
    const file = stack.pop()
    if (seen.has(file)) continue
    seen.add(file)
    let src
    try { src = readFileSync(file, "utf8") } catch { continue }
    if (reachesSqlite(src)) hits.push(relative(REPO, file).replace(/\\/g, "/"))
    for (const re of STATIC_EDGE_RES) {
      re.lastIndex = 0
      let m
      while ((m = re.exec(src)) !== null) stack.push(resolve(dirname(file), m[1]))
    }
  }
  return { seen, hits }
}

test("CLI 43-6 边界 · W8 契约②：doc-graph.mjs 的静态 import 闭包不达 node:sqlite", async () => {
  const facade = resolve(REPO, "thincoder-core/doc-graph.mjs")
  assert.equal(existsSync(facade), true, `门面档须在盘上：${facade}`)
  const { seen, hits } = staticClosure(facade)

  assert.deepEqual(hits, [], `端壳静态引 doc-graph.mjs 后不得再达 node:sqlite，实际命中：${hits.join(" · ")}`)
  // 防退化：门面必须真静态引了 §6 点名的五个子档，否则「零命中」可能只是探针没走到东西。
  for (const sub of ["roots.mjs", "target-resolve.mjs", "context-pack.mjs", "format.mjs", "output-annotations.mjs"]) {
    assert.ok(
      seen.has(resolve(REPO, "thincoder-core/doc-graph", sub)),
      `静态闭包缺 ${sub}：门面改成了动态 import，或该子档被拆并——两种情形都要重设计探针，不能让它继续绿`,
    )
  }

  // 先见红 ①：同一探针从库面入口出发**必须**看得到 node:sqlite（证明它真能看见，而不是永远空）。
  const storeProbe = staticClosure(resolve(REPO, "thincoder-core/doc-graph/store.mjs"))
  assert.ok(storeProbe.hits.length > 0, `探针本身须有效：从 store.mjs 出发应命中 node:sqlite 面（实得 ${storeProbe.hits.length} 档）`)

  // 先见红 ②：两种静态写法（具名 from / 纯副作用）的边与命中都得看得见 —— 否则守不住将来。
  const probeRoot = mkdtempSync(join(tmpdir(), "dag-v2-closure-"))
  tempRoots.push(probeRoot)
  const entryPath = join(probeRoot, "entry.mjs")
  const sidePath = join(probeRoot, "side.mjs")
  writeFileSync(entryPath, "import './side.mjs'\nexport const x = 1\n")
  writeFileSync(sidePath, "import 'node:sqlite'\n")
  const probe = staticClosure(entryPath)
  assert.ok(probe.seen.has(sidePath), "纯副作用形静态 import（import './side.mjs'）须入闭包")
  assert.deepEqual(probe.hits.length, 1, `纯副作用形链入 node:sqlite 须被看见，实得 ${probe.hits.length} 档：${probe.hits.join(" · ")}`)
  // 夹具在系统临时目录（可能与仓不同盘，跨盘时 relative() 会退回绝对路径）——按档名判，不按相对路径判。
  assert.ok(probe.hits[0].endsWith("side.mjs"), `命中的须是 side.mjs，实得：${probe.hits[0]}`)
})

test("CLI 43-7 边界 · 解析器签名用内容哈希：同尺寸同 mtime 改写内容，摘要必须变", async () => {
  const { hashSourceFiles } = await import("../../thincoder-core/doc-graph/store.mjs")
  const dir = mkdtempSync(join(tmpdir(), "dag-v2-sig-"))
  tempRoots.push(dir)
  const aPath = join(dir, "a.mjs")
  const bPath = join(dir, "b.mjs")
  const names = ["a.mjs", "b.mjs"]
  writeFileSync(aPath, "export const alpha = 1\n")
  writeFileSync(bPath, "export const beta = 2\n")
  const stamp = new Date(Date.now() - 120_000)
  utimesSync(aPath, stamp, stamp)
  utimesSync(bPath, stamp, stamp)

  const first = hashSourceFiles(dir, names)
  assert.equal(hashSourceFiles(dir, names), first, "同一内容两次摘要须相同（纯函数，无隐藏状态）")

  const beforeStat = statSync(aPath)
  writeFileSync(aPath, "export const alpha = 9\n")
  utimesSync(aPath, stamp, stamp)
  const afterStat = statSync(aPath)
  assert.equal(afterStat.size, beforeStat.size, `本用例的前提是同尺寸改写，实际尺寸变了（${beforeStat.size} → ${afterStat.size}）`)
  assert.equal(Math.round(afterStat.mtimeMs), Math.round(beforeStat.mtimeMs), "本用例的前提是 mtime 被拔回原值")

  const second = hashSourceFiles(dir, names)
  assert.notEqual(second, first, "同尺寸同 mtime 改内容 ⇒ 摘要必须变 —— 本用例锁的是摘要判据本身；若有人把它改回 (mtime,size) 或改回按单档 stat 而不读内容，这条会红")

  const withAbsent = hashSourceFiles(dir, [...names, "absent.mjs"])
  assert.notEqual(withAbsent, first, "档名缺席也要进摘要（否则删/增判据档时复用旧图）")
})
