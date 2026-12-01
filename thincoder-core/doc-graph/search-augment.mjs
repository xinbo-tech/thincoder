/**
 * search-augment.mjs — grep 结果后的 repo_graph 知识推荐（glob / ls 已切到各自的工作图模块）。
 *
 * 只由 tools/search.mjs 动态导入：本档静态闭包经 store.mjs 达 node:sqlite，
 * 不得被端壳或工具门面前置静态引用。文件系统结果由调用方先完成；这里只追加文本。
 */
import { existsSync } from "node:fs"
import { basename, dirname, isAbsolute, posix, relative, resolve, sep, win32 } from "node:path"

import { buildCodeContextPack, buildDocContextPack } from "./context-pack.mjs"
import { processDocPredicate } from "./process-docs.mjs"
import { discoverSubProjects, resolveProjectRootForFile, resolveQueryRoot } from "./roots.mjs"
import { syncGraph } from "./store.mjs"
import { resolveTargetInDb } from "./target-resolve.mjs"

export const KNOWLEDGE_PAGE_SIZE = 8
export const KNOWLEDGE_COLD_FILE_LIMIT = 2500
const MAX_QUERY_TERMS = 6
const MAX_ANCHORS_PER_ROOT = 3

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

function makeCollector(root, isProc, excludedPaths) {
  const candidates = new Map()
  const add = (item, { rank, role, reason }) => {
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
      reason: String(reason ?? "图谱关联"),
    }
    const prev = candidates.get(key)
    if (!prev || rank < prev.rank) candidates.set(key, next)
  }
  return { candidates, add }
}

function addPackCandidates(pack, add) {
  for (const doc of pack.docs ?? []) {
    add(doc, {
      rank: doc.direct === false ? 1 : 0,
      role: doc.direct === false ? "配对文档" : "需求/设计",
      reason: doc.reason || "归属文档",
    })
  }
  for (const test of pack.tests ?? []) add(test, { rank: 2, role: "测试", reason: test.via ? `关联上游 ${test.via}` : "直接关联测试" })
  for (const [items, label] of [[pack.callers, "上游调用方"], [pack.siblings, "同级模块"], [pack.deps, "下游依赖"]]) {
    for (const item of items ?? []) add(item, { rank: 3, role: label, reason: item.via ? `经由 ${item.via}` : "高影响关系" })
  }
  // 文档向 context-pack 把对应源码/测试放在 coveredCode，而非 tests/deps。
  for (const item of pack.coveredCode ?? []) {
    add(item, item.kind === "test"
      ? { rank: 2, role: "测试", reason: "文档覆盖的测试" }
      : { rank: 3, role: "对应源码", reason: "文档路径或符号引用" })
  }
}

function expandResolved(db, resolved, term, add, expanded, isProc) {
  // 与 repo_graph(context) 同一边界：多候选需要调用方精化，不能把排序前几名冒充相关知识。
  if (resolved.kind === "ambiguous") return
  if (resolved.kind !== "file" || !resolved.file) return
  const file = resolved.file
  if (file.kind === "doc") add(file, { rank: 0, role: "需求/设计", reason: `搜索词或章节命中：${term}` })
  else add(file, { rank: file.kind === "test" ? 2 : 3, role: file.kind === "test" ? "测试" : "命中源码", reason: `搜索词或路径命中：${term}` })
  if (expanded.has(file.path)) return
  expanded.add(file.path)
  const pack = file.kind === "doc"
    ? buildDocContextPack(db, file, resolved.byPath, isProc)
    : buildCodeContextPack(db, file, resolved.byPath, resolved.matchedSymbol, isProc)
  addPackCandidates(pack, add)
}

function buildRootKnowledge(root, { terms, hitPaths, excludedPaths }, sync = syncGraph) {
  const { db, fileCount, skippedCold } = sync(root, { maxColdFiles: KNOWLEDGE_COLD_FILE_LIMIT })
  if (skippedCold || !db) {
    return {
      candidates: [],
      notes: [`冷仓共 ${fileCount} 档，超过 ${KNOWLEDGE_COLD_FILE_LIMIT}，已跳过自动建图；需要时显式调用 repo_graph(action="overview", target=${JSON.stringify(root)}, maxColdFiles=${fileCount})。`],
    }
  }
  try {
    const isProc = processDocPredicate(root)
    const { candidates, add } = makeCollector(root, isProc, excludedPaths)
    const expanded = new Set()
    const seenAnchors = new Set()
    const anchors = []
    for (const p of hitPaths) {
      const abs = absPath(p, root)
      if (pathKey(resolveProjectRootForFile(abs, root)) !== pathKey(root)) continue
      const key = pathKey(abs)
      if (seenAnchors.has(key)) continue
      seenAnchors.add(key)
      anchors.push(abs)
      if (anchors.length >= MAX_ANCHORS_PER_ROOT) break
    }
    for (const abs of anchors) {
      const rel = slash(relative(root, abs))
      const resolved = resolveTargetInDb(db, rel, isProc)
      expandResolved(db, resolved, rel, add, expanded, isProc)
    }
    for (const term of terms) {
      const resolved = resolveTargetInDb(db, term, isProc)
      expandResolved(db, resolved, term, add, expanded, isProc)
    }
    return { candidates: [...candidates.values()], notes: [] }
  } finally {
    try { db.close() } catch { /* 缓存库关闭失败不影响原始结果 */ }
  }
}

function formatCandidate(item, multipleRoots) {
  const location = multipleRoots ? `${basename(item.root)}:${item.path}` : item.path
  const lines = item.lines > 0 ? ` (${item.lines}行)` : ""
  return `  - [${item.role}] ${location}${lines} — ${item.reason}`
}

/** 返回完整知识段；没有候选且没有降级事项时返回空串。 */
export function formatKnowledgeSection(candidates, notes = [], offset = 0, rootCount = 1) {
  const lines = []
  const sorted = [...candidates].sort((a, b) => a.rank - b.rank || a.path.localeCompare(b.path) || a.root.localeCompare(b.root))
  if (sorted.length > 0) {
    if (offset >= sorted.length) {
      lines.push(`[Knowledge · repo_graph] knowledgeOffset=${offset} 超出知识总数 ${sorted.length}；调小 offset 回看。`)
    } else {
      const page = sorted.slice(offset, offset + KNOWLEDGE_PAGE_SIZE)
      lines.push(`[Knowledge · repo_graph] 相关知识 ${sorted.length} 条（推荐，未读；原始结果未改动${offset > 0 ? `；offset=${offset}` : ""}）：`)
      for (const item of page) lines.push(formatCandidate(item, rootCount > 1))
      if (offset + page.length < sorted.length) {
        lines.push(`  - …（知识尚有 ${sorted.length - offset - page.length} 条；同一调用参数加 knowledgeOffset=${offset + page.length} 续读）`)
      }
    }
  }
  for (const note of notes) lines.push(`[Knowledge · repo_graph] ${note}`)
  return lines.join("\n")
}

/** 可注入 sync 的内部测试面；生产调用只传第一个参数。 */
export function buildSearchKnowledge({ tool, args = {}, ctx = {}, hitPaths = [] }, sync = syncGraph) {
  const roots = knowledgeRootsForCall(args, ctx, hitPaths, tool)
  const excludedPaths = new Set(hitPaths.map((p) => pathKey(absPath(p, ctx.cwd ?? ctx.agent?.cwd ?? "."))))
  const terms = extractKnowledgeTerms(tool, args)
  const candidates = new Map()
  const notes = []
  for (const root of roots) {
    try {
      const result = buildRootKnowledge(root, { terms, hitPaths, excludedPaths }, sync)
      for (const item of result.candidates) {
        const key = pathKey(item.abs)
        const prev = candidates.get(key)
        if (!prev || item.rank < prev.rank) candidates.set(key, item)
      }
      notes.push(...result.notes)
    } catch (error) {
      notes.push(`项目 ${root} 自动增强失败：${error?.message || String(error)}；原始文件系统结果不受影响。`)
    }
  }
  const offset = Math.max(0, Math.floor(Number(args.knowledgeOffset) || 0))
  return formatKnowledgeSection([...candidates.values()], notes, offset, roots.length)
}

/** 工具主径唯一入口：任何异常都降级成追加说明，永不替换或截断原结果。 */
export async function appendSearchKnowledge({ tool, args = {}, ctx = {}, rawResult = "", hitPaths = [] }) {
  const raw = String(rawResult)
  if (args.knowledge === "off" || /^(?:grep|glob) error:/.test(raw)) return raw
  try {
    const section = buildSearchKnowledge({ tool, args, ctx, hitPaths })
    return section ? `${raw}\n${section}` : raw
  } catch (error) {
    return `${raw}\n[Knowledge · repo_graph] 自动增强失败：${error?.message || String(error)}；原始文件系统结果不受影响。`
  }
}
