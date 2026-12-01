/**
 * glob-work-graph.mjs — turn glob's exact file matches into a bounded working graph.
 * Dynamically imported by tools/search.mjs: this module reaches node:sqlite through store.mjs.
 */
import { dirname, isAbsolute, posix, relative, resolve, win32 } from "node:path"

import { processDocPredicate } from "./process-docs.mjs"
import { resolveProjectRootForFile, resolveQueryRoot } from "./roots.mjs"
import { syncGraph } from "./store.mjs"

export const GLOB_WORK_GRAPH_BUDGET = 6000
export const slash = (p) => String(p ?? "").replace(/\\/g, "/")
export const pathKey = (p) => process.platform === "win32"
  ? slash(win32.resolve(p)).toLowerCase()
  : posix.resolve(p)
export const edgeText = (symbols) => symbols.length > 0 ? symbols.slice(0, 6).join(", ") : "side-effect import"

function rootsForHits(args, ctx, hitPaths) {
  const cwd = resolve(String(ctx.cwd ?? ctx.agent?.cwd ?? "."))
  const base = resolve(cwd, String(args.path ?? "."))
  const queryRoot = resolveQueryRoot(base)
  const fallback = queryRoot.ok ? queryRoot.root : base
  const roots = new Map()
  for (const hit of hitPaths) {
    const abs = isAbsolute(hit) ? resolve(hit) : resolve(cwd, hit)
    const root = resolveProjectRootForFile(abs, fallback)
    if (!roots.has(root)) roots.set(root, [])
    roots.get(root).push(abs)
  }
  return roots
}

export function importEdges(db) {
  const rows = db.prepare("SELECT src, dst, symbol FROM edges WHERE kind = 'imports' AND state = 'ok'").all()
  const grouped = new Map()
  for (const row of rows) {
    const key = `${row.src}\u0000${row.dst}`
    if (!grouped.has(key)) grouped.set(key, { src: row.src, dst: row.dst, symbols: new Set() })
    if (row.symbol) grouped.get(key).symbols.add(row.symbol)
  }
  return [...grouped.values()].map((edge) => ({ ...edge, symbols: [...edge.symbols].sort() }))
}

export function selectConnectors(seeds, internal, imports, byPath) {
  const candidates = new Map()
  for (const edge of imports) {
    if (!seeds.has(edge.dst) || seeds.has(edge.src) || byPath.get(edge.src)?.kind !== "code") continue
    if (!candidates.has(edge.src)) candidates.set(edge.src, [])
    candidates.get(edge.src).push(edge)
  }
  const hubs = new Set(internal.map((edge) => edge.src))
  const ranked = [...candidates.entries()]
    .filter(([, edges]) => seeds.size === 1 || edges.length >= 2 || edges.some((edge) => hubs.has(edge.dst)))
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  return { items: ranked.slice(0, 4), omitted: Math.max(0, ranked.length - 4) }
}

export function directDocuments(db, seeds, byPath, isProc) {
  const docs = new Map()
  const rows = db.prepare("SELECT src, dst, line FROM edges WHERE kind = 'doc-covers' AND state = 'ok'").all()
  for (const row of rows) {
    if (!seeds.has(row.dst) || byPath.get(row.src)?.kind !== "doc" || isProc(row.src)) continue
    if (!docs.has(row.src)) docs.set(row.src, { path: row.src, lines: [], seeds: new Set() })
    docs.get(row.src).lines.push(row.line)
    docs.get(row.src).seeds.add(row.dst)
  }
  return [...docs.values()].sort((a, b) => b.seeds.size - a.seeds.size || a.path.localeCompare(b.path))
}

export function directTests(imports, seeds, byPath, isProc) {
  const tests = new Map()
  for (const edge of imports) {
    if (!seeds.has(edge.dst) || byPath.get(edge.src)?.kind !== "test" || isProc(edge.src)) continue
    if (!tests.has(edge.src)) tests.set(edge.src, { path: edge.src, seeds: new Set() })
    tests.get(edge.src).seeds.add(edge.dst)
  }
  return [...tests.values()].sort((a, b) => b.seeds.size - a.seeds.size || a.path.localeCompare(b.path))
}

export function sectionIndex(db) {
  const index = new Map()
  for (const row of db.prepare("SELECT file, title, line FROM headings ORDER BY line").all()) {
    if (!index.has(row.file)) index.set(row.file, [])
    index.get(row.file).push(row)
  }
  return index
}

function documentLine(doc, sections, byPath) {
  const line = Math.min(...doc.lines)
  const section = (sections.get(doc.path) ?? []).filter((item) => item.line <= line).at(-1)
  const location = section ? `${doc.path} §${section.title}:L${line}` : `${doc.path}:L${line}`
  let paired = ""
  const peer = doc.path.includes("/design/")
    ? doc.path.replace("/design/", "/requirements/")
    : doc.path.includes("/requirements/") ? doc.path.replace("/requirements/", "/design/") : ""
  if (peer && byPath.has(peer)) paired = ` — paired: ${peer}`
  return `  - ${location}${paired} · covers ${doc.seeds.size} matched file${doc.seeds.size === 1 ? "" : "s"}`
}

export function addKnowledgeLines(lines, model, sharedOnly = false) {
  const docs = sharedOnly ? model.docs.filter((doc) => doc.seeds.size >= 2) : model.docs
  const tests = sharedOnly ? model.tests.filter((test) => test.seeds.size >= 2) : model.tests
  if (docs.length > 0) {
    lines.push("Contracts:", ...docs.slice(0, 4).map((doc) => documentLine(doc, model.sections, model.byPath)))
    if (docs.length > 4) lines.push(`  … ${docs.length - 4} contract documents omitted`)
  }
  if (tests.length > 0) {
    lines.push("Verification:", ...tests.slice(0, 4).map((test) => `  - ${test.path} · directly imports ${test.seeds.size} matched file${test.seeds.size === 1 ? "" : "s"}`))
    if (tests.length > 4) lines.push(`  … ${tests.length - 4} direct tests omitted`)
  }
}

/** Header counts are totals; a display sample is always called out as `N shown`.
 *  `indexed of M matched` 只在有命中未入图时出现——把入图种子数写成 matched，读者会以为 glob 只命中这么多。 */
const matchedLabel = (seeds, matchedCount) => matchedCount > seeds.size
  ? `${seeds.size} indexed of ${matchedCount} matched`
  : `${seeds.size} matched`

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`
const cellName = (path) => String(path).split("/").pop().replace(/\.[^.]+$/, "")

/** 消费者速记：`basename(覆盖命中数)`；basename 撞车时改写相对路径 —— 与 `ls` 目录行的 hubs 同一条消歧规则。 */
function summariseOrchestrators(connectors, omitted) {
  const entries = connectors.map(([path, edges]) => ({ path, n: new Set(edges.map((edge) => edge.dst)).size }))
  const names = entries.map((entry) => cellName(entry.path))
  const dupes = new Set(names.filter((name, index) => names.indexOf(name) !== index))
  const cells = entries.map((entry, index) => `${dupes.has(names[index]) ? entry.path : names[index]}(${entry.n})`)
  return { total: cells.length + omitted, line: `${cells.join(" · ")}${omitted > 0 ? ` … ${omitted} omitted` : ""}` }
}

/** 契约速记：`path §chapter covers N`，章节取引用行之前最近的标题（与 `ls` 的 Contracts 同一个取法）。 */
function contractCells(model, sharedOnly) {
  const docs = sharedOnly ? model.docs.filter((doc) => doc.seeds.size >= 2) : model.docs
  const cells = docs.slice(0, 4).map((doc) => {
    const line = Math.min(...doc.lines)
    const section = (model.sections.get(doc.path) ?? []).filter((item) => item.line <= line).at(-1)
    return `${doc.path}${section ? ` §${section.title}` : ""} covers ${doc.seeds.size}`
  })
  return { total: docs.length, line: `${cells.join(" · ")}${docs.length > 4 ? ` … ${docs.length - 4} omitted` : ""}` }
}

function testCells(tests) {
  const cells = tests.slice(0, 4).map((test) => `${test.path}(${test.seeds.size})`)
  return `${cells.join(" · ")}${tests.length > 4 ? ` … ${tests.length - 4} omitted` : ""}`
}

function renderSmall(model) {
  const { seeds, connectors, connectorOmitted, docs } = model
  const orc = summariseOrchestrators(connectors, connectorOmitted)
  const con = contractCells(model, false)
  const head = `${matchedLabel(seeds, model.matchedCount)} · ${plural(orc.total, "orchestrator")}${orc.total > connectors.length ? ` (${connectors.length} shown)` : ""} · ${plural(con.total, "contract")}${con.total > 4 ? ` (4 shown)` : ""}`
  const lines = [head]
  if (connectors.length > 0) lines.push(`  消费者: ${orc.line}`)
  if (con.total > 0) lines.push(`  契约: ${con.line}`)
  if (model.tests.length > 0) lines.push(`  测试: ${testCells(model.tests)}`)
  return lines.join("\n")
}

function moduleKey(path) {
  const parts = path.split("/")
  if (parts.length === 1) return "(root)"
  return parts.length === 2 ? parts[0] : parts.slice(0, 2).join("/")
}

function makeClusters(model, architecture) {
  const groups = new Map()
  const membership = new Map()
  const ensure = (key, kind) => {
    if (!groups.has(key)) groups.set(key, { key, kind, paths: new Set() })
    return groups.get(key)
  }
  if (!architecture) {
    for (const [path, edges] of model.connectors) {
      for (const edge of edges) {
        if (membership.has(edge.dst)) continue
        membership.set(edge.dst, path)
        ensure(path, "orchestrator").paths.add(edge.dst)
      }
    }
  }
  for (const path of [...model.seeds].sort()) {
    if (membership.has(path)) continue
    const key = architecture ? moduleKey(path) : dirname(path)
    membership.set(path, key)
    ensure(key, "module").paths.add(path)
  }
  return [...groups.values()].sort((a, b) =>
    Number(a.kind !== "orchestrator") - Number(b.kind !== "orchestrator") ||
    b.paths.size - a.paths.size || a.key.localeCompare(b.key))
}

function renderClusters(model, architecture) {
  const groups = makeClusters(model, architecture)
  const groupOf = new Map()
  for (const group of groups) for (const path of group.paths) groupOf.set(path, group.key)
  const internalCounts = new Map(groups.map((group) => [group.key, 0]))
  for (const edge of model.internal) {
    if (groupOf.get(edge.src) === groupOf.get(edge.dst)) internalCounts.set(groupOf.get(edge.src), (internalCounts.get(groupOf.get(edge.src)) ?? 0) + 1)
  }
  const orc = summariseOrchestrators(model.connectors, model.connectorOmitted)
  const con = contractCells(model, true)
  const lines = [`${matchedLabel(model.seeds, model.matchedCount)} · ${plural(groups.length, "cluster")}${architecture ? " · architecture" : ""}${architecture ? ` · ${plural(orc.total, "orchestrator")}${orc.total > model.connectors.length ? ` (${model.connectors.length} shown)` : ""}` : ""} · ${plural(con.total, "contract")}${con.total > 4 ? " (4 shown)" : ""}`]
  if (architecture && model.connectors.length > 0) lines.push(`  消费者: ${orc.line}`)
  const cells = groups.slice(0, 12).map((group) => `${group.key}${group.kind === "orchestrator" ? "" : "/"}(${group.paths.size} 档, ${internalCounts.get(group.key)} 内部边)`)
  const hidden = groups.slice(12)
  const clusterLine = `${cells.join(" · ")}${hidden.length > 0 ? ` … ${hidden.length} omitted` : ""}`
  lines.push(`  簇: ${clusterLine}`)
  if (con.total > 0) lines.push(`  契约: ${con.line}`)
  return lines.join("\n")
}

export function renderSeedGraph(model) {
  return model.seeds.size <= 12 ? renderSmall(model) : renderClusters(model, model.seeds.size > 100)
}

/** Keep complete lines and an exact omission count; the caller's list is outside this string. */
export function capWorkGraph(text, maxChars = GLOB_WORK_GRAPH_BUDGET, listLabel = "match list") {
  const source = String(text)
  if (source.length <= maxChars) return source
  const lines = source.split("\n")
  const kept = []
  let used = 0
  for (const line of lines) {
    if (used + line.length + 1 > maxChars - 140) break
    kept.push(line)
    used += line.length + 1
  }
  let note = ""
  while (true) {
    const omitted = lines.length - kept.length
    note = `[graph] … ${omitted} summary lines omitted by the ${maxChars}-character budget; ${listLabel} unchanged.`
    if (used + note.length <= maxChars || kept.length === 0) break
    used -= kept.pop().length + 1
  }
  return [...kept, note].join("\n")
}

export function capGlobWorkGraph(text, maxChars = GLOB_WORK_GRAPH_BUDGET) {
  return capWorkGraph(text, maxChars, "match list")
}

function buildRootGraph(root, absoluteHits, sync, sink = null, base = null) {
  const { db, fileCount, skippedCold } = sync(root, { maxColdFiles: 2500 })
  if (skippedCold || !db) return `[graph] Cold graph skipped: ${fileCount} files exceed 2500; match list unchanged. Run repo_graph(action="overview", target=${JSON.stringify(root)}) to build it explicitly.`
  try {
    const files = db.prepare("SELECT path, kind FROM files").all()
    const byPath = new Map(files.map((file) => [file.path, file]))
    const dbKeys = new Map(files.map((file) => [pathKey(file.path), file.path]))
    const seeds = new Set()
    for (const abs of absoluteHits) {
      const rel = slash(relative(root, abs))
      const path = dbKeys.get(pathKey(rel))
      if (path) seeds.add(path)
    }
    if (seeds.size === 0) return `[graph] No matched files are indexed in ${root}; match list unchanged.`
    const isProc = processDocPredicate(root)
    const imports = importEdges(db)
    // 清单行的 `←N` 与建图共用这一次 sync：`syncGraph` 没有进程级缓存，开第二次库会再扫一遍 mtime。
    if (sink && base) fillRowNotes(sink, root, base, absoluteHits, byPath, dbKeys, imports, seeds)
    const internal = imports.filter((edge) => seeds.has(edge.src) && seeds.has(edge.dst))
    const connectorSelection = selectConnectors(seeds, internal, imports, byPath)
    const connectors = connectorSelection.items
    const model = {
      seeds, internal, connectors, imports,
      matchedCount: absoluteHits.length,
      connectorOmitted: connectorSelection.omitted,
      docs: directDocuments(db, seeds, byPath, isProc),
      tests: directTests(imports, seeds, byPath, isProc),
      sections: sectionIndex(db), byPath,
    }
    return renderSeedGraph(model)
  } finally {
    try { db.close() } catch { /* graph cleanup cannot affect matches */ }
  }
}

export function buildGlobWorkGraph({ args = {}, ctx = {}, hitPaths = [], noteSink = null }, sync = syncGraph) {
  const roots = rootsForHits(args, ctx, hitPaths)
  const base = resolve(String(ctx.cwd ?? ctx.agent?.cwd ?? "."), String(args.path ?? "."))
  const sections = []
  for (const [root, hits] of roots) {
    let section
    try { section = buildRootGraph(root, hits, sync, noteSink, base) }
    catch (error) { section = `[graph] ${root}: ${error?.message || String(error)}; match list unchanged.` }
    sections.push(roots.size > 1 ? `Project: ${root}\n${section}` : section)
  }
  return capGlobWorkGraph(sections.join("\n"))
}

export async function appendGlobWorkGraph({ args = {}, ctx = {}, rawResult = "", hitPaths = [] }, sync = syncGraph) {
  const raw = String(rawResult)
  if (hitPaths.length === 0) return raw
  const notes = new Map()
  let graph
  try {
    graph = buildGlobWorkGraph({ args, ctx, hitPaths, noteSink: notes }, sync)
  } catch (error) {
    // 失败面只作用于图：清单与已算出的行注记都保留（`rootsForHits` 阶段就失败时注记还是空的，清单便原样返回），
    // 图的位置换一行降级说明，不让降级说明比它依赖的数据更新。
    return `${annotateMatchRows(raw, notes)}\n[graph] ${error?.message || String(error)}; match list unchanged.`
  }
  const listed = annotateMatchRows(raw, notes)
  return graph ? `${graph}\n\n${listed}` : listed
}

/**
 * 清单行注记（` · ←N`）——`N` = 该档被多少个源码档 import，与 `ls` 文件行、`tree` 的 hub 入度**同源同口径**
 * （`dir-signals` 的 `inboundOfFile`：`kind='imports' AND state='ok'` 的 `DISTINCT src,dst`，两端都是 `kind='code'`）。
 * 这里不另建判据：`importEdges` 已按 `src,dst` 去重，`byPath` 给 kind。
 *
 * 只写 code 行：`←N` 问的是「被源码导入几次」、`→N` 问的是「导入了多少个同一次命中集内的档」，
 * doc/test 行上这两个问题都没有对应读数。
 * 入图的 code 行**一律**写数（含 `0`）——`0` 与「没入图所以没数」是两件事，只写非零会让两者看起来一样；
 * 孤立档就是 `←0 · →0`，所以在行上一眼可见，不再另列孤立段。
 */
function fillRowNotes(sink, root, base, absoluteHits, byPath, dbKeys, imports, seeds) {
  const inDeg = new Map()
  const outDeg = new Map()
  for (const edge of imports) {
    if (byPath.get(edge.src)?.kind !== "code" || byPath.get(edge.dst)?.kind !== "code") continue
    inDeg.set(edge.dst, (inDeg.get(edge.dst) ?? 0) + 1)
    if (seeds.has(edge.src) && seeds.has(edge.dst)) outDeg.set(edge.src, (outDeg.get(edge.src) ?? 0) + 1)
  }
  for (const abs of absoluteHits) {
    const path = dbKeys.get(pathKey(slash(relative(root, abs))))
    if (!path || byPath.get(path)?.kind !== "code") continue
    sink.set(slash(relative(base, abs)), ` · ←${inDeg.get(path) ?? 0} · →${outDeg.get(path) ?? 0}`)
  }
}

/** Append each row's own note; non-row lines (process-doc report, limit notice) carry no note and pass through. */
export function annotateMatchRows(rawResult, notes) {
  if (!notes || notes.size === 0) return String(rawResult)
  return String(rawResult).split("\n").map((line) => {
    const text = line.replace(/^\[[^\]]*\] /, "").trimEnd()
    const note = notes.get(text)
    return note ? `${line}${note}` : line
  }).join("\n")
}
