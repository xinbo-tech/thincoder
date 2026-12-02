/**
 * search-augment.mjs — grep 命中行上的图谱注解（glob / ls 已切到各自的工作图模块）。
 *
 * 两件事在同一次建图里算完，且都落在**命中行自己身上**，不再另起一段「另一批文件」的清单：
 *  - 每个命中档的首行缀 ` · ←N`（该档被多少个源码档 import）与本结果集内最大者的 `（本结果集最多）`
 *  - 该档的引用方名单 `↳ 引用者:`、直接/展开的设计与配对文档及直接导入测试（写整档阅读提示），都是首行之下的缩进行
 * 为什么不是另起一段：一次 grep 的命中有几十上百行，模型读完清单就到终点；「还有哪些文档像相关」
 * 讲的是另一批文件，和「这个词在哪」不是一个问题，挪位置、压数字都不解决。注解挂在展开自的那个命中档下面，
 * 读那一行就同时拿到了「它被几次 import」「它的设计档与测试在哪」。
 *
 * 只有被展开过的命中档才有 `↳` 行（每根至多 `MAX_ANCHORS_PER_ROOT` 个）。`rank 3`（上游调用方/同级/下游）
 * 不回注——它回答的不是「这个档的设计档是什么」，仍留在末尾知识段里（首屏 8 条 + 剩余条数）。
 *
 * 只由 tools/search.mjs 动态导入：本档静态闭包经 store.mjs 达 node:sqlite，
 * 不得被端壳或工具门面前置静态引用。文件系统结果由调用方先完成；这里只加注记与追加段。
 */
import { existsSync } from "node:fs"
import { basename, dirname, isAbsolute, posix, relative, resolve, sep, win32 } from "node:path"

import { buildCodeContextPack, buildDocContextPack } from "./context-pack.mjs"
import { fileInboundWithRefs } from "./dir-signals.mjs"
import { processDocPredicate } from "./process-docs.mjs"
import { discoverSubProjects, resolveProjectRootForFile, resolveQueryRoot } from "./roots.mjs"
import { syncGraph } from "./store.mjs"
import { resolveTargetInDb } from "./target-resolve.mjs"

export const KNOWLEDGE_COLD_FILE_LIMIT = 2500
const MAX_QUERY_TERMS = 6
const MAX_ANCHORS_PER_ROOT = 3
/** 注解行每组最多列几个名字：超过就写 `… +N`，一行注解不得长成一段话。 */
const REC_SHOW = 2
/** `↳ 引用者:` 列前几个：`←43` 列 43 个名字与列 43 条推荐同罪，数本身已在 `←N` 里。 */
const REFS_SHOW = 3

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
const absPath = (p, base) => resolve(isAbsolute(String(p)) ? String(p) : resolve(base, String(p)))
/** 文件身份不等于大小写不敏感的查询词：仅 Windows 默认折叠大小写。 */
export const pathKey = (p, platform = process.platform) => {
  if (platform !== "win32") return posix.resolve(p)
  return slash(win32.resolve(p)).toLowerCase()
}

/** 搜索词只提供图谱定位线索；正则运算符与 glob 通配符不进入查询。 */
export function extractKnowledgeTerms(tool, args = {}) {
  let source = tool === "grep" || tool === "glob" ? String(args.pattern ?? "") : ""
  if (!source.trim()) return []
  if (tool === "glob") {
    // `*.mjs` / `*.{js,mjs}` 只是文件过滤条件，不是“查找 mjs/js 主题”。
    source = source
      .replace(/(?:^|\s)!\S+/g, " ")
      .replace(/\*?\.\{[^}\s]*\}/g, " ")
      .replace(/\*\.[\p{L}\p{N}_]+/gu, " ")
  } else if (tool === "grep" && args.literal !== true) {
    source = source
      .replace(/\\\./g, "\u0000")
      .replace(/\\[sSdDwWbB]/g, " ")
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/[.*+?^${}()|[\]\\]/g, " ")
      .replace(/\u0000/g, ".")
  }
  const seen = new Set()
  const out = []
  for (const match of source.matchAll(/[\p{L}\p{N}_][\p{L}\p{N}_.-]*/gu)) {
    const term = match[0].trim().replace(/^[.-]+|[.-]+$/g, "")
    const key = term.toLowerCase()
    if (term.length < 2 || seen.has(key)) continue
    seen.add(key)
    out.push(term)
    if (out.length >= MAX_QUERY_TERMS) break
  }
  return out
}

function targetPaths(args, cwd, tool) {
  const raw = Array.isArray(args.paths) && args.paths.length > 0
    ? args.paths
    : typeof args.path === "string" && args.path.trim()
      ? [args.path]
      : [cwd]
  const cleaned = raw.map((p) => String(p).trim()).filter(Boolean)
  // 与 grep 主径一致：完整现存路径优先；只有单个不存在目标才尝试逗号多目标。
  if (tool === "grep" && cleaned.length === 1 && cleaned[0].includes(",") && !existsSync(absPath(cleaned[0], cwd))) {
    const split = cleaned[0].split(",").map((p) => p.trim()).filter(Boolean)
    if (split.length > 1) return split.map((p) => absPath(p, cwd))
  }
  return cleaned.map((p) => absPath(p, cwd))
}

function containsPath(target, file) {
  const rel = relative(target, file)
  return rel === "" || (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`))
}

function fallbackRootForHit(hit, targets, cwd) {
  const target = targets
    .filter((candidate) => containsPath(candidate, hit))
    .sort((a, b) => b.length - a.length)[0]
  if (!target) return dirname(hit)
  const resolved = resolveQueryRoot(target)
  // workspace 命中有标记时仍由 resolveProjectRootForFile 落真实子仓；无标记才回到搜索目标。
  return resolved.ok ? resolved.root : target
}

/** 有真实命中时按命中落子仓；零命中时按搜索目标判根，父工作区逐直接子仓处理。 */
export function knowledgeRootsForCall(args = {}, ctx = {}, hitPaths = [], tool = "grep") {
  const cwd = resolve(String(ctx.cwd ?? ctx.agent?.cwd ?? "."))
  const targets = targetPaths(args, cwd, tool)
  const roots = new Map()
  const add = (root) => { if (root) roots.set(pathKey(root), resolve(root)) }
  if (hitPaths.length > 0) {
    for (const p of hitPaths) {
      const abs = absPath(p, cwd)
      add(resolveProjectRootForFile(abs, fallbackRootForHit(abs, targets, cwd)))
    }
    return [...roots.values()]
  }
  for (const target of targets) {
    const resolved = resolveQueryRoot(target)
    if (resolved.ok) add(resolved.root)
    else if (resolved.reason === "workspace") {
      for (const sub of discoverSubProjects(target)) add(sub.root)
    }
  }
  return [...roots.values()]
}

/**
 * 候选池。`anchor` 记「这条推荐是从哪个命中档展开出来的」——注解行靠它归位。
 * 同一个候选被多个锚点展开时归 rank 最小的那个（同 rank 归先入者，锚点按命中顺序进），
 * 这就是旧的跨命中去重口径，不变。
 */
function makeCollector(root, isProc, excludedPaths) {
  const candidates = new Map()
  const add = (item, { rank, role, reason }, anchor = null) => {
    if (!item?.path) return
    const abs = isAbsolute(item.path) ? resolve(item.path) : resolve(root, item.path)
    const key = pathKey(abs)
    if (excludedPaths.has(key)) return
    const rel = slash(relative(root, abs))
    if (!rel || rel.startsWith("../") || rel === "..") return
    if (isProc(rel)) return
    const next = {
      root,
      abs,
      path: rel,
      lines: Number(item.lines) || 0,
      rank,
      role,
      anchor,
      reason: String(reason ?? "图谱关联"),
    }
    const prev = candidates.get(key)
    if (!prev || rank < prev.rank) candidates.set(key, next)
  }
  return { candidates, add }
}

/** `via` 在 context-pack 里有两种形状：字符串（测试的编排者）与 Set（同级模块的编排者集合）。
 *  直接模板插值 Set 会写出 `[object Set]`——一句没有任何信息量的 reason，所以统一先成文本。 */
const viaText = (v) => (v instanceof Set ? [...v].slice(0, 2).join(" / ") : String(v ?? ""))

function addPackCandidates(pack, add, anchor) {
  for (const doc of pack.docs ?? []) {
    add(doc, {
      rank: doc.direct === false ? 1 : 0,
      role: doc.direct === false ? "配对文档" : "需求/设计",
      reason: doc.reason || "归属文档",
    }, anchor)
  }
  // 这组回注只承诺直接导入；上游关联测试仍归 repo_graph(context)，不在这里换名冒充直接测试。
  for (const test of pack.tests ?? []) {
    if (test.via) continue
    add(test, { rank: 2, role: "直接导入测试", reason: "直接导入命中档" }, anchor)
  }
  for (const [items, label] of [[pack.callers, "上游调用方"], [pack.siblings, "同级模块"], [pack.deps, "下游依赖"]]) {
    for (const item of items ?? []) add(item, { rank: 3, role: label, reason: item.via ? `经由 ${viaText(item.via)}` : "高影响关系" }, anchor)
  }
  // 文档向 context-pack 把对应源码/测试放在 coveredCode，而非 tests/deps。
  for (const item of pack.coveredCode ?? []) {
    // 文档覆盖的测试不必然 import 当前命中档；只回注对应源码，测试留给精确 context 判读。
    if (item.kind === "test") continue
    add(item, { rank: 3, role: "对应源码", reason: "文档路径或符号引用" }, anchor)
  }
}

function expandResolved(db, resolved, term, add, expanded, isProc, anchor = null) {
  // 与 repo_graph(context) 同一边界：多候选需要调用方精化，不能把排序前几名冒充相关知识。
  if (resolved.kind === "ambiguous") return
  if (resolved.kind !== "file" || !resolved.file) return
  const file = resolved.file
  if (file.kind === "doc") add(file, { rank: 0, role: "需求/设计", reason: `搜索词或章节命中：${term}` }, anchor)
  else add(file, { rank: file.kind === "test" ? 2 : 3, role: file.kind === "test" ? "测试" : "命中源码", reason: `搜索词或路径命中：${term}` }, anchor)
  if (expanded.has(file.path)) return
  expanded.add(file.path)
  const pack = file.kind === "doc"
    ? buildDocContextPack(db, file, resolved.byPath, isProc)
    : buildCodeContextPack(db, file, resolved.byPath, resolved.matchedSymbol, isProc)
  addPackCandidates(pack, add, anchor)
}

/**
 * 一根的候选与该根命中档的行注记。
 * `rowNotes` 覆盖**全部**命中档（不只是展开过的那几个）：`←N` 是档属性，问的是「谁 import 了它」，
 * 与「有没有被展开」无关。一次 `fileInbound` 取全表，不按档逐次查库。
 */
function buildRootKnowledge(root, { terms, hitPaths, excludedPaths }, sync = syncGraph) {
  const { db, fileCount, skippedCold } = sync(root, { maxColdFiles: KNOWLEDGE_COLD_FILE_LIMIT })
  if (skippedCold || !db) {
    return {
      candidates: [],
      rowNotes: new Map(),
      docAnchors: [],
      notes: [`冷仓共 ${fileCount} 档，超过 ${KNOWLEDGE_COLD_FILE_LIMIT}，已跳过自动建图；需要时显式调用 repo_graph(action="overview", target=${JSON.stringify(root)})。`],
    }
  }
  try {
    const isProc = processDocPredicate(root)
    const { candidates, add } = makeCollector(root, isProc, excludedPaths)
    const expanded = new Set()
    const seenAnchors = new Set()
    const rootHits = []
    for (const p of hitPaths) {
      const abs = absPath(p, root)
      if (pathKey(resolveProjectRootForFile(abs, root)) !== pathKey(root)) continue
      const key = pathKey(abs)
      if (seenAnchors.has(key)) continue
      seenAnchors.add(key)
      rootHits.push(abs)
    }
    const byPath = new Map(db.prepare("SELECT path, kind, lines FROM files").all().map((f) => [f.path, f]))
    const directRecs = new Map()
    // 完整展开仍只走前三个命中档；直接权威文档、配对档与直接测试则覆盖全部命中档，且不按文档跨档去重。
    for (const abs of rootHits) {
      const rel = slash(relative(root, abs))
      if (!byPath.has(rel) || byPath.get(rel).kind === "doc") continue
      const items = []
      const seen = new Set()
      const addDirect = (path, rank, role, reason) => {
        const f = byPath.get(path)
        const key = `${rank}\0${path}`
        if (!f || isProc(path) || seen.has(key)) return
        seen.add(key)
        items.push({ path, lines: f.lines ?? 0, rank, role, reason })
      }
      const docEdges = db.prepare(
        "SELECT DISTINCT src FROM edges WHERE dst = ? AND kind IN ('doc-covers', 'doc-symbol') AND state = 'ok'",
      ).all(rel)
      for (const { src } of docEdges) {
        addDirect(src, 0, "需求/设计", "直接归属")
        const peer = /\/design\//i.test(src)
          ? src.replace(/\/design\//i, "/requirements/")
          : /\/requirements\//i.test(src) ? src.replace(/\/requirements\//i, "/design/") : null
        if (peer) addDirect(peer, 0, "需求/设计", "同主题配对")
      }
      const testEdges = db.prepare(
        "SELECT DISTINCT src FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok'",
      ).all(rel)
      for (const { src } of testEdges) {
        if (byPath.get(src)?.kind === "test") addDirect(src, 2, "直接导入测试", "直接导入命中档")
      }
      items.sort((a, b) => a.rank - b.rank || a.path.localeCompare(b.path))
      directRecs.set(pathKey(abs), items)
    }
    for (const abs of rootHits.slice(0, MAX_ANCHORS_PER_ROOT)) {
      const rel = slash(relative(root, abs))
      const resolved = resolveTargetInDb(db, rel, isProc)
      expandResolved(db, resolved, rel, add, expanded, isProc, pathKey(abs))
    }
    for (const term of terms) {
      const resolved = resolveTargetInDb(db, term, isProc)
      expandResolved(db, resolved, term, add, expanded, isProc, null)
    }
    const rowNotes = new Map()
    const docAnchors = []
    if (rootHits.length > 0) {
      // 数与前几个引用方同一次扫描取回（同一批 `edges`，不是第二趟查库）。
      const inbound = fileInboundWithRefs(db, REFS_SHOW)
      for (const abs of rootHits) {
        const rel = slash(relative(root, abs))
        const kind = byPath.get(rel)?.kind ?? null
        // 只有入图的源码档带数：文档行已有层标签，再缀一个入度会把两种语义搅在一起；
        // 没入图的档不写数——「没入图」与「←0」是两件事。
        rowNotes.set(pathKey(abs), kind === "code" ? (inbound.get(rel) ?? { count: 0, refs: [] }) : null)
        // 文档档的 `↳` 行探的是 `doc-cites`（被谁引用/引用了谁），不是「本档的设计规格」——
        // 下游要靠这个标志换标签，否则把「相关文档」说成「设计」。
        if (kind === "doc") docAnchors.push(pathKey(abs))
      }
    }
    return { candidates: [...candidates.values()], rowNotes, docAnchors, directRecs, notes: [] }
  } finally {
    try { db.close() } catch { /* 缓存库关闭失败不影响原始结果 */ }
  }
}

/**
 * 可注入 sync 的内部测试面；生产调用只传第一个参数。
 * 返回的候选同时带着 `anchor`，调用方据此把 rank ≤2 的推荐散回各自命中档。
 */
export function buildSearchKnowledge({ tool, args = {}, ctx = {}, hitPaths = [] }, sync = syncGraph) {
  const roots = knowledgeRootsForCall(args, ctx, hitPaths, tool)
  const excludedPaths = new Set(hitPaths.map((p) => pathKey(absPath(p, ctx.cwd ?? ctx.agent?.cwd ?? "."))))
  const terms = extractKnowledgeTerms(tool, args)
  const candidates = new Map()
  const rowNotes = new Map()
  const docAnchors = new Set()
  const directRecs = new Map()
  const notes = []
  for (const root of roots) {
    try {
      const result = buildRootKnowledge(root, { terms, hitPaths, excludedPaths }, sync)
      for (const item of result.candidates) {
        const key = pathKey(item.abs)
        const prev = candidates.get(key)
        if (!prev || item.rank < prev.rank) candidates.set(key, item)
      }
      for (const [key, value] of result.rowNotes) if (!rowNotes.has(key)) rowNotes.set(key, value)
      for (const key of result.docAnchors) docAnchors.add(key)
      for (const [key, value] of result.directRecs ?? []) if (!directRecs.has(key)) directRecs.set(key, value)
      notes.push(...result.notes)
    } catch (error) {
      notes.push(`项目 ${root} 自动增强失败：${error?.message || String(error)}；原始文件系统结果不受影响。`)
    }
  }
  return { candidates: [...candidates.values()], rowNotes, docAnchors, directRecs, notes, rootCount: roots.length }
}

/** 挂在某个命中档下的推荐；`rank ≤ 2` 才回注（rank 3 归 `repo_graph(context)`，不回注也不另列）。 */
function recsByAnchor(candidates) {
  const map = new Map()
  for (const item of candidates) {
    if (!item.anchor || item.rank > 2) continue
    if (!map.has(item.anchor)) map.set(item.anchor, [])
    map.get(item.anchor).push(item)
  }
  for (const list of map.values()) list.sort((a, b) => a.rank - b.rank || a.path.localeCompare(b.path))
  return map
}

/** 名字用基名；同组里基名撞车时改用仓内相对路径（两行同名只能被读成重复，与 `ls` 的 hub 同一条理由）。 */
function shortLabels(items, { keepPaths = false } = {}) {
  if (keepPaths) return items.map((item) => item.path)
  const count = new Map()
  for (const item of items) {
    const base = basename(item.path)
    count.set(base, (count.get(base) ?? 0) + 1)
  }
  return items.map((item) => (count.get(basename(item.path)) > 1 ? item.path : basename(item.path)))
}

/** 引用方名单：只列文件名。`↳ 引用者:` 回答的是「这个位置要不要去读？」，目录聚合回答的是
 *  「这个仓怎么分层」——那是另一个问题，另一个位置。 */
function renderRefs(refs, count) {
  const shown = shortLabels(refs.slice(0, REFS_SHOW).map((path) => ({ path })))
  const rest = count - shown.length
  return `${shown.join(" · ")}${rest > 0 ? ` … +${rest}` : ""}`
}

function renderRecLine(items, docAnchor = false) {
  const group = (list, label, { keepPaths = false } = {}) => {
    if (list.length === 0) return ""
    const shown = shortLabels(list.slice(0, REC_SHOW), { keepPaths }).join(" · ")
    const rest = list.length - REC_SHOW
    return `${label}: ${shown}${rest > 0 ? ` … +${rest}` : ""}`
  }
  return [
    // 文档档上这组是 `doc-cites` 的邻档（被本档引用），不是它的设计规格。
    group(items.filter((item) => item.rank <= 1), docAnchor ? "相关文档" : "设计（修改前整档 read）", { keepPaths: true }),
    group(items.filter((item) => item.rank === 2), "直接导入测试", { keepPaths: true }),
  ].filter(Boolean).join(" ｜ ")
}

/**
 * grep 的注解入口：输入原始命中行（`{ file, text }`，输出顺序），返回加了注记的行与末尾知识段。
 * 行文本的 `path:line: text` 不动，注记只缀行尾；同一档只在**首条**命中行上标一次。
 * 任何异常都退回原行 + 一行降级说明，绝不改写或丢行。
 */
export async function annotateGrepRows({ args = {}, ctx = {}, hitPaths = [], rows = [] }, sync = syncGraph) {
  const plain = rows.map((row) => row.text)
  try {
    const built = buildSearchKnowledge({ tool: "grep", args, ctx, hitPaths }, sync)
    const recs = recsByAnchor(built.candidates)
    // 末尾不再列推荐：`rank 3` 上下游与按词展开的候选是半个 `repo_graph(context)`，比它差一档却撑出第二段。
    // 只剩降级事项——那必须说：图谱没加载成，得让人知道注记为什么不在。
    const section = built.notes.map((note) => `[Knowledge · repo_graph] ${note}`).join("\n")
    const lines = []
    const seen = new Set()
    // 「本结果集最多」跨**全部命中档**算一次（不只是被展开的那 3 个锚点）：`←N` 是档属性，
    // 比大小也在这批档之间比。并列第一全部标注——同一张表两个副本同是 `←43` 时挑一个是编的；
    // 全批都是 0 时谁也不是「最多」，`←0` 已把「没人用」说完了。
    let maxInbound = 0
    for (const note of built.rowNotes.values()) {
      if (typeof note?.count === "number" && note.count > maxInbound) maxInbound = note.count
    }
    for (const row of rows) {
      const key = pathKey(row.file)
      const first = !seen.has(key)
      if (first) seen.add(key)
      const note = first ? built.rowNotes.get(key) : undefined
      const inbound = typeof note?.count === "number" ? note.count : null
      const top = inbound !== null && inbound > 0 && inbound === maxInbound ? "（本结果集最多）" : ""
      lines.push(inbound === null ? row.text : `${row.text} · ←${inbound}${top}`)
      // `←0` 不出名单行：没有引用者这件事 `←0` 已经说完了，再写一行是噪声。
      if (inbound !== null && inbound > 0 && note.refs?.length) {
        lines.push(`   ↳ 引用者: ${renderRefs(note.refs, inbound)}`)
      }
      const list = first ? [...(built.directRecs.get(key) ?? []), ...(recs.get(key) ?? [])] : []
      if (list.length > 0) {
        const unique = [...new Map(list.map((item) => [`${item.rank}\0${item.path}`, item])).values()]
          .sort((a, b) => a.rank - b.rank || a.path.localeCompare(b.path))
        const text = renderRecLine(unique, built.docAnchors.has(key))
        if (text) lines.push(`   ↳ ${text}`)
      }
    }
    return { lines, section }
  } catch (error) {
    return { lines: plain, section: `[Knowledge · repo_graph] 自动增强失败：${error?.message || String(error)}；原始文件系统结果不受影响。` }
  }
}
