/**
 * tree.mjs — directory tree tool (parity with thinworker `repomap`).
 * Renders a repo's directory tree (default depth 3), skipping dotfiles,
 * build/vendor dirs and binary files, so the model can see which modules
 * exist without shelling out to `tree`/`find`.
 *
 * `count: true` 是摘要模式：只出目录行，右列是该目录的**递归**文件数，不列文件名。
 * 深度只限制列出的目录层级，计数始终全递归——目录行远少于文件行，同一 200 条上限
 * 不再把「一个目录几千个档」截成一屏问号（2026-12-01 实测反馈）。
 */
import { DESC, truncate, resolveInCwd } from "./shared.mjs"
import { readdir, stat } from "node:fs/promises"
import { join, basename, extname, relative } from "node:path"
// 排除名单单源（零依赖叶档 `skip-dirs.mjs`——2026-10-27 四份名单合一）：本档不再持本地副本。
// 两项旧值随之退场：`turbo`（无点，笔误——另三份都是 `.turbo`）、`bin`（`thincoder-cli/bin/**`
// 是 CLI 入口、产品代码，不该从任何面上被剪掉）。
import { SKIP_DIRS } from "../skip-dirs.mjs"
// 过程档默认排除 + 层标识（机制 = `docs/core/design/TOOLS.md` §7.1）：只对**档结果**判，目录节点照留。
import { isProcessDocPath, layerLabel, processDocsReport } from "./process-doc-mark.mjs"

const MAX_ENTRIES = 200
const DEFAULT_DEPTH = 3
const BINARY_EXTS = new Set([".exe", ".dll", ".png", ".jpg", ".jpeg", ".gif", ".pdf", ".docx", ".xlsx", ".pptx", ".zip", ".7z", ".mp3", ".mp4", ".woff", ".woff2", ".ico"])

// ─── cwd 归一注入缝（#56——「cwd 归一开关按端注入」，形态参 §2.13.5 注入缝）─────────
/**
 * 根路径解析注入位（**缺省不覆盖** = 核内 `resolveInCwd`——CLI 语义（realpath 归一），
 * 零行为变；端装配层可覆盖为本端归一形态（如 join 式解析）。核内零端名分支（契约 5——
 * 本档只认 `resolve` 函数名）。
 * 契约：`resolve(ctx, p) → string`（p 缺省为 "."）。
 */
let injectedResolve = null
export function configureTreeResolve(impl) {
  injectedResolve = impl && typeof impl.resolve === "function" ? impl.resolve : null
}
/** 撤销注入（测试与端装配生命周期用——缺省态 = 核内 resolveInCwd）。 */
export function resetTreeResolve() { injectedResolve = null }

export const treeTool = {
  name: "tree",
  description: DESC("tree"),
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", description: "Root directory (default cwd)" },
      depth: { type: "integer", description: `Tree depth (default ${DEFAULT_DEPTH}, max 6)` },
      count: { type: "boolean", description: "Summary mode: one row per directory (up to `depth`), right column = that directory's recursive file count — no file names are listed. A row also says how many of its own files it contains and how many process docs were excluded from its count. Counts ignore `depth`; only the listed directory levels do. Each row also carries graph signals when the graph is available: `←N` cross-directory inbound import edges, `hub <file>(N)` the most-imported file in that subtree, `⚠cycle a↔b` directory-level cycles, and `entry N` files with no in-repo importer. When the graph is unavailable all four say `n/a` (never `0`) and the output starts with a line saying why. Omit for the normal tree" },
      includeProcessDocs: { type: "boolean", description: "Include process-layer docs (batch records, archived material) — omitted = excluded by default; true = include them" },
    },
    required: [],
  },
  readonly: true,
  async execute(args, ctx) {
    // cwd 归一开关（#56）：注入面命中 ⇒ 端侧解析；缺省 = 核内 resolveInCwd（CLI 语义）。
    const root = (injectedResolve ?? resolveInCwd)(ctx, args.path ?? ".")
    let st
    try { st = await stat(root) } catch { return `Error: directory not found: ${args.path ?? "."}` }
    if (!st.isDirectory()) return `Error: not a directory: ${args.path ?? "."}`
    const d = Number(args.depth)
    const maxDepth = Number.isInteger(d) && d > 0 ? Math.min(d, 6) : DEFAULT_DEPTH
    // 被排除的档先移出 `items`，再算 `├──` ∥ `└──` 与 `state.count`：末项字形不落在被排除的条目上，
    // 「…（更多项已省略）」也落在存活条目之后。`MAX_ENTRIES` 与 `truncate` 都不变。
    const opts = {
      includeProcessDocs: args.includeProcessDocs === true,
      procCache: new Map(),
      layerCache: new Map(),
    }
    const state = { count: args.count === true ? 0 : 1, capped: false, excluded: 0, included: 0 }
    let body
    if (args.count === true) {
      // 摘要模式：根行也占一条配额。计数在子目录遍历完才齐，行先占位、末尾回填。
      const rows = []
      await countWalk(root, basename(root), 0, maxDepth, "", true, true, rows, state, opts)
      // 图列是**附加**的：磁盘计数不参与它，它也不可能改它（两套数据各出一半）。
      const signals = await loadDirSignals(root)
      const head = signals.available
        ? ""
        : `[graph n/a] ${signals.reason} —— 图列四段（← / hub / 环 / 入口）标 n/a，不是 0。\n`
      body = truncate(head + renderCount(rows, state, signals))
    } else {
      const lines = [basename(root) + "/"]
      await walk(root, 0, maxDepth, "", lines, state, opts)
      body = truncate(lines.join("\n"))
    }
    const n = opts.includeProcessDocs ? state.included : state.excluded
    if (n === 0) return body
    // 摘要模式没有档行：N 说的是「这些计数里没算进去的档」，不是输出行——沿用 `of this output's rows`
    // 那句会在一个只有目录行的输出里指称不存在的行（2026-12-01 实测踩到）。
    if (args.count === true) {
      return `${body}\n${opts.includeProcessDocs
        ? `[process docs: ${n} files in these counts come from process docs — included by request]`
        : `[process docs: ${n} files in these counts come from process docs — excluded from these counts; pass includeProcessDocs=true to include them]`}`
    }
    return `${body}\n${processDocsReport(n, opts.includeProcessDocs)}`
  },
}

async function walk(dir, depth, maxDepth, prefix, lines, state, opts) {
  if (state.capped) return
  let entries
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
  const items = []
  for (const e of entries) {
    if (e.name.startsWith(".")) continue // dotfiles + dotdirs
    const isDir = e.isDirectory()
    if (isDir) { if (SKIP_DIRS.has(e.name)) continue; items.push({ name: e.name, isDir: true }) }
    else if (!BINARY_EXTS.has(extname(e.name).toLowerCase())) items.push({ name: e.name, isDir: false })
  }
  const kept = []
  for (const it of items) {
    if (it.isDir) { kept.push(it); continue }
    const proc = isProcessDocPath(join(dir, it.name), opts.procCache)
    if (proc && !opts.includeProcessDocs) { state.excluded += 1; continue }
    if (proc) state.included += 1
    kept.push(it)
  }
  kept.sort((a, b) => (a.isDir === b.isDir ? a.name.localeCompare(b.name) : a.isDir ? -1 : 1))

  for (let i = 0; i < kept.length; i++) {
    if (state.capped) return
    if (state.count >= MAX_ENTRIES) { state.capped = true; lines.push(prefix + "…（更多项已省略）"); return }
    const { name, isDir } = kept[i]
    const isLast = i === kept.length - 1
    // 层标识跟在条目名之后（本行字形是结构）；目录行不带——目录不是档。
    const lab = isDir ? "" : layerLabel(join(dir, name), opts.layerCache)
    const text = isDir ? name + "/" : (lab ? `${name} ${lab}` : name)
    lines.push(prefix + (isLast ? "└── " : "├── ") + text)
    state.count++
    if (isDir && depth + 1 < maxDepth) {
      await walk(join(dir, name), depth + 1, maxDepth, prefix + (isLast ? "    " : "│   "), lines, state, opts)
    }
  }
}

// ─── 摘要模式（count: true）────────────────────────────────────────────────
// 同一套过滤（点条目、SKIP_DIRS、二进制扩展名、过程档按 includeProcessDocs）在这里复用，
// 所以两模式的「这个目录里有多少档」是同一个数，不是另建一套口径。
const COUNT_SEP = "  "

/** 占一条配额并落一行；配额满 ⇒ 置 capped 并拒收（计数照旧跑完，根行总数才不会谎报）。 */
function pushCountRow(rows, state, row) {
  if (state.capped) return null
  if (state.count >= MAX_ENTRIES) { state.capped = true; return null }
  rows.push(row)
  state.count += 1
  return row
}

/**
 * 目录行 + 递归档数。返回 `{ total, excluded }`：该目录下的递归文件数与其中被排除的过程档数。
 * `depth` 只决定**是否列出**这一层目录；计数永远递归到最底层。
 */
async function countWalk(dir, name, depth, maxDepth, prefix, isLast, isRoot, rows, state, opts) {
  let files = 0
  let ownExcluded = 0
  const dirs = []
  let entries = null
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { /* unreadable — 空目录处理 */ }
  for (const e of entries ?? []) {
    if (e.name.startsWith(".")) continue
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) dirs.push(e.name); continue }
    if (BINARY_EXTS.has(extname(e.name).toLowerCase())) continue
    const proc = isProcessDocPath(join(dir, e.name), opts.procCache)
    if (proc && !opts.includeProcessDocs) { state.excluded += 1; ownExcluded += 1; continue }
    if (proc) state.included += 1
    files += 1
  }
  dirs.sort((a, b) => a.localeCompare(b))

  // 过程档被排除数按**子树**累加，与 `total` 同一遍前序遍历、同一个过滤点——不是另建一套口径。
  // 没有这个数，`0` 就有两种含义（真空 ∥ 全是过程档），三个目录在输出里长得一模一样（2026-12-01 实测反馈）。
  const row = pushCountRow(rows, state, { prefix, name, isLast, isRoot, total: files, own: files, excluded: ownExcluded, dir })
  let total = files
  let excluded = ownExcluded
  const childPrefix = prefix + (isRoot ? "" : isLast ? "    " : "│   ")
  for (let i = 0; i < dirs.length; i++) {
    const childDir = join(dir, dirs[i])
    // 超出列出层级 ⇒ 只数不列（这正是「要形状、不要清单」的那一半）。
    const sub = depth + 1 <= maxDepth
      ? await countWalk(childDir, dirs[i], depth + 1, maxDepth, childPrefix, i === dirs.length - 1, false, rows, state, opts)
      : await countOnly(childDir, opts, state)
    total += sub.total
    excluded += sub.excluded
  }
  if (row) { row.total = total; row.excluded = excluded }
  return { total, excluded }
}

/** 只递归计数、不落行（超出列出层级的子树走这里）。*/
async function countOnly(dir, opts, state) {
  let entries = null
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return { total: 0, excluded: 0 } }
  let total = 0
  let excluded = 0
  for (const e of entries) {
    if (e.name.startsWith(".")) continue
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) {
        const sub = await countOnly(join(dir, e.name), opts, state)
        total += sub.total
        excluded += sub.excluded
      }
      continue
    }
    if (BINARY_EXTS.has(extname(e.name).toLowerCase())) continue
    const proc = isProcessDocPath(join(dir, e.name), opts.procCache)
    if (proc && !opts.includeProcessDocs) { state.excluded += 1; excluded += 1; continue }
    if (proc) state.included += 1
    total += 1
  }
  return { total, excluded }
}

function renderCount(rows, state, signals) {
  const out = rows.map((r) => {
    // 目录行的数**含**它自己这一层的档，所以父行 ≠ 子行加总（2026-12-01 实测反馈：
    // 根行 3323 vs 六个子目录 3319，差的正是根级 4 个非点档）。本级有档就附一句，
    // 否则读者会为差的那几个数去翻根目。没有就不加，不给空行添噪音。
    // 第二段说明这个数里**没算进去**多少过程档：`0` 因此不再有两种含义（真空 ∥ 全是过程档）。
    const parts = []
    if (r.own > 0) parts.push(`含${r.isRoot ? "根" : "本"}级 ${r.own} 个档`)
    if (r.excluded > 0) parts.push(`另有 ${r.excluded} 个过程档被排除`)
    const note = parts.length ? `（${parts.join("；")}）` : ""
    return `${r.prefix}${r.isRoot ? "" : r.isLast ? "└── " : "├── "}${r.name}/${COUNT_SEP}${r.total}${note}${graphColumns(r, signals)}`
  })
  if (state.capped) out.push(`${rows.length ? rows[rows.length - 1].prefix : ""}…（更多项已省略）`)
  return out.join("\n")
}

// ─── 图列（← / hub / ⚠环 / 入口）──────────────────────────────────────────
// 判据与 `repo_graph(overview)` 同源（聚合住 `doc-graph/dir-signals.mjs`，本档只排版）。
// **图不可用绝不写成 0**：四列齐标 n/a，并在输出顶部说明原因——「不知道」长得像「零」
// 比没有这一列更坏（2026-12-01 实测反馈：889 档的 `ddd/` 零入边、40 档的 `case/` 才是全仓核心，
// 只给规模会让人把「最大」读成「最要紧」）。
const GRAPH_NA = " · ←n/a · hub n/a · 环n/a · 入口 n/a"

function graphColumns(r, signals) {
  if (!signals.available) return GRAPH_NA
  const relDir = signals.relDirOf(r.dir)
  if (relDir === null) return GRAPH_NA
  const parts = []
  // 根本身没有「目录之外」可数：`←—` 而不是 `←0`（零会被读成「没人依赖它」）。
  if (relDir === "") {
    parts.push("←—")
  } else {
    const inbound = signals.crossInbound.get(relDir) ?? 0
    parts.push(`←${inbound}`)
    if (inbound > 0) {
      const h = signals.hub.get(relDir)
      if (h) parts.push(`hub ${basename(h.file)}(${h.count})`)
    } else {
      parts.push("无入边")
    }
  }
  const cycles = signals.cycles.filter((c) => c.lca === relDir)
  if (cycles.length > 0) {
    const shown = cycles.slice(0, 2).map((c) => c.label).join("，")
    parts.push(`⚠环 ${shown}${cycles.length > 2 ? ` +${cycles.length - 2}` : ""}`)
  }
  parts.push(`入口 ${signals.entries.get(relDir) ?? 0}`)
  return ` · ${parts.join(" · ")}`
}

/**
 * 建图并聚合图列。**永不抛**：任何一步不成 ⇒ `{available:false, reason}`，由调用方标 n/a。
 * `syncGraph` 走动态 import——`store.mjs` 的静态闭包达 `node:sqlite`，本档被端壳静态引用（W8 契约②）。
 */
async function loadDirSignals(root) {
  let resolved
  try {
    const { resolveQueryRoot } = await import("../doc-graph/roots.mjs")
    resolved = resolveQueryRoot(root)
  } catch (error) {
    return { available: false, reason: `判根失败：${error?.message || String(error)}` }
  }
  if (!resolved.ok) {
    return {
      available: false,
      reason: resolved.reason === "workspace"
        ? "父工作区（多仓），这棵树不是单一项目根"
        : "未找到 PROJECT-MANIFEST.json，判不了属辖仓",
    }
  }
  try {
    // 无属辖声明 ⇒ 不建图：没声明就没法判「这个目录属于哪个项目」，算出来的入口/入边会以
    // 一棵非项目树为界，那个数看着完整、实际不是任何人要的口径。标 n/a 比给一个假边界好。
    const { declarationForTarget } = await import("../declaration.mjs")
    if (!declarationForTarget(resolved.root)) {
      return { available: false, reason: "未找到 PROJECT-MANIFEST.json，判不了属辖仓" }
    }
    const { syncGraph } = await import("../doc-graph/store.mjs")
    const { db, fileCount, skippedCold } = syncGraph(resolved.root, { maxColdFiles: 2500 })
    if (skippedCold || !db) {
      return { available: false, reason: `仓内 ${fileCount} 档超过 2500 的自动建图阈值` }
    }
    try {
      const { buildDirSignals, relDirOf } = await import("../doc-graph/dir-signals.mjs")
      return {
        available: true,
        relDirOf: (abs) => relDirOf(resolved.root, abs),
        ...buildDirSignals(db),
      }
    } finally {
      try { db.close() } catch { /* 库关不掉不影响已取出的数 */ }
    }
  } catch (error) {
    return { available: false, reason: `建图失败：${error?.message || String(error)}` }
  }
}