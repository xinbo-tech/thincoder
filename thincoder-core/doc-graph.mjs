/**
 * doc-graph.mjs — 项目知识图谱（Context Graph v2）：四层静态关系 + 自动增量同步 + 动笔前必读上下文包。
 *
 * 机制单源 = `docs/core/design/REPO-GRAPH.md`；需求单源 = `docs/core/requirements/REPO-GRAPH.md`。
 * 工具面 = `agent-tools/doc-graph.mjs`（`repo_graph` 五动作：`context` / `impact` / `overview` / `outline` / `refs`，全只读、零手工 scan）。
 *
 * 四层确定性静态边（零向量猜测、零 80% 反引号噪音）：
 *  1. 代码 ↔ 代码（`imports`）：JS/TS/ESM/CJS/动态 import + Python + C# + Go + Rust 全仓依赖与导出表；
 *  2. 文档 ↔ 代码（`doc-covers` / `doc-symbol`）：真实路径引用 + 与仓内导出表求交集（<=3 处定义）的真符号边；
 *  3. 文档 ↔ 文档（`doc-cites`）：需求 ↔ 设计 ↔ 标准的互引与断链（`missing`）；
 *  4. 测试 ↔ 代码（`imports`）：全仓测试文件的导入边自动连到被测源码。
 *
 * W8 契约②：本档动态 import `./doc-graph/store.mjs`（含 `node:sqlite`），端壳静态闭包零命中 `node:sqlite`。
 */
import { existsSync, readdirSync, statSync } from "node:fs"
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path"
import { isProcessDocPath, isTestFilePath } from "./doc-graph/code-parsers.mjs"

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
const normKey = (p) => slash(p).replace(/^\.\//, "").toLowerCase()

function hasProjectMarker(dir) {
  return existsSync(join(dir, "PROJECT-MANIFEST.json")) || existsSync(join(dir, ".git"))
}

/**
 * 根据目标文件路径向上定位所属项目根（最近的含 `PROJECT-MANIFEST.json` 或 `.git` 的目录）。
 * 在多项目父工作区（如 `D:\teamcode` 下含多个子仓）中自动落到真实子仓根，避免整父目录超阈值或跨仓失焦。
 */
export function resolveProjectRootForFile(filePath, fallbackRoot) {
  const fb = resolve(String(fallbackRoot ?? "."))
  const raw = String(filePath ?? "").trim()
  if (!raw) return fb
  const abs = isAbsolute(raw) ? resolve(raw) : resolve(fb, raw)
  let cur = existsSync(abs) && statSync(abs).isDirectory() ? abs : dirname(abs)
  while (true) {
    if (hasProjectMarker(cur)) return cur
    const parent = dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  return fb
}

/** 若 `dir` 本身无项目标记，则发现其直接子目录中的项目根（优先含 `PROJECT-MANIFEST.json`，其次 `.git`）。 */
export function discoverSubProjects(dir) {
  const abs = resolve(String(dir ?? "."))
  if (!existsSync(abs) || hasProjectMarker(abs)) return []
  let entries
  try { entries = readdirSync(abs, { withFileTypes: true }) } catch { return [] }
  const found = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    if (e.name.startsWith(".") || e.name.startsWith("_") || e.name === "node_modules") continue
    const child = join(abs, e.name)
    const hasManifest = existsSync(join(child, "PROJECT-MANIFEST.json"))
    const hasGit = existsSync(join(child, ".git"))
    if (hasManifest || hasGit) {
      found.push({ name: e.name, root: child, hasManifest })
    }
  }
  return found.sort((a, b) => (Number(b.hasManifest) - Number(a.hasManifest)) || a.name.localeCompare(b.name))
}

function stripNodePrefix(raw) {
  const s = String(raw ?? "").trim()
  const m = /^(?:doc|file|symbol|code):(.+)$/i.exec(s)
  return (m ? m[1] : s).split("#")[0].trim()
}

function docPriorityRank(relPath) {
  const low = relPath.toLowerCase()
  if (/\/design\//.test(low)) return 0
  if (/\/requirements\//.test(low)) return 1
  if (/\/standards\//.test(low)) return 2
  if (/(?:^|\/)(?:agents|claude|readme)\.md$/.test(low)) return 3
  return 4
}

/** 多候选确定性排序：源码 > 设计档 > 需求档 > 标准/其他文档 > 测试 > 过程档；同级取更短路径。 */
function candidateRank(f) {
  if (!f) return 99
  if (isProcessDocPath(f.path)) return 20
  if (f.kind === "code") return 0
  if (f.kind === "doc") return 1 + docPriorityRank(f.path)
  if (f.kind === "test") return 8
  return 10
}

function sortCandidates(list) {
  return [...list].sort((a, b) => {
    const r = candidateRank(a) - candidateRank(b)
    if (r !== 0) return r
    const segA = a.path.split("/").length
    const segB = b.path.split("/").length
    if (segA !== segB) return segA - segB
    if (a.path.length !== b.path.length) return a.path.length - b.path.length
    return a.path.localeCompare(b.path)
  })
}

function formatOtherCandidatesNote(otherCandidates) {
  if (!Array.isArray(otherCandidates) || otherCandidates.length === 0) return ""
  const items = otherCandidates.slice(0, 5).map((c) => `${c.path}${c.symbol ? ` [${c.symbol}]` : ""}${c.lines ? ` (${c.lines}行)` : ""}`)
  return `> 已自动展开最优先候选；其他同名候选（如需查其他项请传精确路径）：${items.join(" · ")}`
}

function resolveTargetInDb(db, rawQuery) {
  const q = stripNodePrefix(rawQuery)
  if (!q) return { kind: "empty", candidates: [] }
  const qNorm = normKey(q)

  const files = db.prepare("SELECT path, kind, lang, lines, namespace FROM files").all()
  const byPath = new Map(files.map((f) => [f.path, f]))

  // 1. 精确路径命中
  for (const f of files) {
    if (normKey(f.path) === qNorm) return { kind: "file", file: f, matchTier: "exact", otherCandidates: [], byPath, files }
  }
  // 2. 路径后缀命中（如 `agent/planning-step.mjs`、`ENGINEERING-MODE-V2.md`）
  const suffixHits = files.filter((f) => {
    const low = normKey(f.path)
    return low.endsWith(`/${qNorm}`) || basename(low) === qNorm
  })
  if (suffixHits.length > 0) {
    const nonProc = suffixHits.filter((f) => !isProcessDocPath(f.path))
    const ranked = sortCandidates(nonProc.length > 0 ? nonProc : suffixHits)
    return {
      kind: "file",
      file: ranked[0],
      matchTier: "suffix",
      otherCandidates: ranked.slice(1, 6).map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })),
      byPath,
      files,
    }
  }

  // 3. 精确导出符号命中（优先非测试源码）
  const exactSyms = db.prepare("SELECT file, symbol FROM exports WHERE symbol = ? OR LOWER(symbol) = ?").all(q, q.toLowerCase())
  if (exactSyms.length > 0) {
    const codeDefs = exactSyms.map((r) => byPath.get(r.file)).filter((f) => f && f.kind === "code")
    const picked = codeDefs.length > 0 ? codeDefs : exactSyms.map((r) => byPath.get(r.file)).filter(Boolean)
    const uniq = sortCandidates([...new Map(picked.map((f) => [f.path, f])).values()])
    if (uniq.length > 0) {
      return {
        kind: "file",
        file: uniq[0],
        matchedSymbol: q,
        matchTier: "symbol",
        otherCandidates: uniq.slice(1, 6).map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })),
        byPath,
        files,
      }
    }
  }

  // 4. 路径或符号子串匹配（自动选排名第 1 候选并附其他候选，零往返浪费）
  const subFiles = sortCandidates(files.filter((f) => !isProcessDocPath(f.path) && normKey(f.path).includes(qNorm)))
  if (subFiles.length > 0) {
    return {
      kind: "file",
      file: subFiles[0],
      matchTier: "substring",
      otherCandidates: subFiles.slice(1, 6).map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })),
      byPath,
      files,
    }
  }
  const subSyms = db.prepare("SELECT DISTINCT file, symbol FROM exports WHERE LOWER(symbol) LIKE ? LIMIT 12").all(`%${q.toLowerCase()}%`)
  const validSubSyms = subSyms.filter((r) => byPath.has(r.file))
  if (validSubSyms.length > 0) {
    const rankedFiles = sortCandidates([...new Map(validSubSyms.map((r) => [r.file, { ...byPath.get(r.file), _sym: r.symbol }])).values()])
    return {
      kind: "file",
      file: rankedFiles[0],
      matchedSymbol: rankedFiles[0]._sym,
      matchTier: "substring",
      otherCandidates: rankedFiles.slice(1, 6).map((f) => ({ path: f.path, symbol: f._sym, lines: f.lines })),
      byPath,
      files,
    }
  }

  // 5. 文档章节标题（headings）与多词 token 综合检索（支持中文功能概念与空格分隔多关键词）
  const headingHit = resolveByHeadingsAndTokens(db, q, files, byPath)
  if (headingHit) return headingHit

  return { kind: "missing", query: q, candidates: [] }
}

const QUERY_SPLIT_RE = /[\s,，、;；:：/|()（）\[\]【】《》「」"'`]+/
const CJK_4PLUS_RE = /^[\u4e00-\u9fff]{4,}$/

function splitQueryTokens(raw) {
  const seen = new Set()
  const out = []
  for (const part of String(raw ?? "").toLowerCase().split(QUERY_SPLIT_RE)) {
    const t = part.trim()
    if (t.length < 2 || seen.has(t)) continue
    seen.add(t)
    out.push(t)
  }
  return out
}

function resolveByHeadingsAndTokens(db, q, files, byPath) {
  const qLow = q.toLowerCase()
  const tokens = splitQueryTokens(q)
  if (tokens.length === 0) return null

  // filePath -> { file, score, matchedTokens: Set<string>, bestHeading: { title, line, score } | null, matchedSym: string | null }
  const scored = new Map()
  const ensure = (file) => {
    let entry = scored.get(file.path)
    if (!entry) {
      entry = { file, score: 0, matchedTokens: new Set(), bestHeading: null, matchedSym: null }
      scored.set(file.path, entry)
    }
    return entry
  }

  // 5a. 扫描文档标题表 headings（排除过程档与测试文档）
  let headingRows = []
  try {
    headingRows = db.prepare("SELECT file, title, level, line FROM headings").all()
  } catch {
    headingRows = []
  }
  for (const row of headingRows) {
    const f = byPath.get(row.file)
    if (!f || isNonAuthDocPath(f.path)) continue
    const titleLow = String(row.title ?? "").toLowerCase()
    let rowScore = 0
    const rowTokens = []
    if (qLow.length >= 2 && titleLow.includes(qLow)) {
      rowScore += 10 + (row.level === 1 ? 3 : row.level === 2 ? 2 : 0)
      rowTokens.push(qLow)
    } else {
      for (const tok of tokens) {
        if (titleLow.includes(tok)) {
          rowScore += 4 + (row.level === 1 ? 2 : row.level === 2 ? 1 : 0)
          rowTokens.push(tok)
        } else if (CJK_4PLUS_RE.test(tok)) {
          const head2 = tok.slice(0, 2)
          const tail2 = tok.slice(-2)
          if (titleLow.includes(head2) || titleLow.includes(tail2)) {
            rowScore += 1
          }
        }
      }
    }
    if (rowScore > 0) {
      const entry = ensure(f)
      entry.score += rowScore
      for (const t of rowTokens) entry.matchedTokens.add(t)
      if (!entry.bestHeading || rowScore > entry.bestHeading.score) {
        entry.bestHeading = { title: row.title, line: row.line, score: rowScore }
      }
    }
  }

  // 5b. 多词查询时补查路径与导出符号（单个词已由第 4 级覆盖）
  if (tokens.length >= 2) {
    for (const f of files) {
      if (isProcessDocPath(f.path)) continue
      const pLow = normKey(f.path)
      let hits = 0
      for (const tok of tokens) {
        if (pLow.includes(tok)) {
          const entry = ensure(f)
          entry.score += 3
          entry.matchedTokens.add(tok)
          hits++
        }
      }
      if (hits >= 2) ensure(f).score += hits * 2
    }
    const symRows = db.prepare("SELECT file, symbol FROM exports").all()
    for (const r of symRows) {
      const f = byPath.get(r.file)
      if (!f || isProcessDocPath(f.path)) continue
      const sLow = String(r.symbol ?? "").toLowerCase()
      for (const tok of tokens) {
        if (tok.length >= 3 && sLow.includes(tok)) {
          const entry = ensure(f)
          entry.score += 2
          entry.matchedTokens.add(tok)
          if (!entry.matchedSym) entry.matchedSym = r.symbol
        }
      }
    }
  }

  const ranked = [...scored.values()]
    .filter((e) => e.score >= 3 || e.matchedTokens.size >= 1)
    .sort((a, b) => {
      if (b.matchedTokens.size !== a.matchedTokens.size) return b.matchedTokens.size - a.matchedTokens.size
      if (b.score !== a.score) return b.score - a.score
      const cr = candidateRank(a.file) - candidateRank(b.file)
      if (cr !== 0) return cr
      return a.file.path.length - b.file.path.length || a.file.path.localeCompare(b.file.path)
    })
  if (ranked.length === 0) return null

  const top = ranked[0]
  return {
    kind: "file",
    file: top.file,
    matchedSymbol: top.matchedSym ?? undefined,
    matchedHeading: top.bestHeading ? { title: top.bestHeading.title, line: top.bestHeading.line } : undefined,
    matchTier: top.bestHeading ? "heading" : "tokens",
    otherCandidates: ranked.slice(1, 6).map((e) => ({
      path: e.file.path,
      symbol: e.bestHeading ? `§${e.bestHeading.title}` : e.matchedSym,
      lines: e.file.lines,
    })),
    byPath,
    files,
  }
}

function isNonAuthDocPath(p) {
  return isProcessDocPath(p) || isTestFilePath(p)
}

function callerPriorityRank(relPath) {
  const low = slash(relPath).toLowerCase()
  if (/(?:^|\/)(?:bench|benchmarks|examples?|demos?|fixtures?)\//.test(low)) return 2
  if (/(?:^|\/)scripts\//.test(low)) return 1
  return 0
}

/** 根据已命中的设计/需求档，顺手拉出同主题配对的需求档或设计档（如 design/X.md ↔ requirements/X.md）；1 跳 doc-cites 仅作信息参考，不进入强制 readingPack 也不反超直接归属档。 */
function expandPairedAuthoritativeDocs(db, seedDocs, byPath) {
  const scored = new Map() // docPath -> { score, reasons: Set, direct: boolean, weak: boolean }
  for (const [p, meta] of seedDocs.entries()) {
    if (isNonAuthDocPath(p) || !byPath.has(p)) continue
    scored.set(p, {
      score: meta.score,
      reasons: new Set(meta.reasons),
      direct: meta.direct !== false,
      weak: Boolean(meta.weak),
    })
  }
  const addDirect = (p, score, reason) => {
    if (isNonAuthDocPath(p) || !byPath.has(p)) return
    const cur = scored.get(p)
    if (cur) {
      cur.score += score
      cur.direct = true
      cur.weak = false
      cur.reasons.add(reason)
    } else {
      scored.set(p, { score, reasons: new Set([reason]), direct: true, weak: false })
    }
  }
  const addCitedOnly = (p, reason) => {
    if (isNonAuthDocPath(p) || !byPath.has(p)) return
    // 已是直接归属种子档的不叠加 doc-cites 分数，防止相邻参考文档借引用加分反超直接归属档
    if (scored.has(p)) return
    scored.set(p, { score: 0.5, reasons: new Set([reason]), direct: false, weak: false })
  }

  for (const [docPath, meta] of [...scored.entries()]) {
    if (!meta.direct || meta.weak) continue
    // 1. 同名需求/设计配对（docs/.../design/FOO.md ↔ docs/.../requirements/FOO.md）
    if (/\/design\//i.test(docPath)) {
      const reqPeer = docPath.replace(/\/design\//i, "/requirements/")
      if (byPath.has(reqPeer)) addDirect(reqPeer, scored.has(reqPeer) ? 1.5 : 2.5, "同主题需求档")
    } else if (/\/requirements\//i.test(docPath)) {
      const desPeer = docPath.replace(/\/requirements\//i, "/design/")
      if (byPath.has(desPeer)) addDirect(desPeer, scored.has(desPeer) ? 1.5 : 2.5, "同主题设计档")
    }
    // 2. 1 跳 doc-cites 指向的需求/设计档（仅参考引用，不进强制 readingPack）
    const cited = db.prepare("SELECT dst FROM edges WHERE src = ? AND kind = 'doc-cites' AND state = 'ok'").all(docPath)
    for (const { dst } of cited) {
      if (/\/(?:requirements|design)\//i.test(dst) && byPath.has(dst)) {
        addCitedOnly(dst, `被 ${basename(docPath)} 引用（参考）`)
      }
    }
  }

  return [...scored.entries()]
    .map(([path, meta]) => ({
      path,
      lines: byPath.get(path)?.lines ?? 0,
      score: meta.score,
      direct: meta.direct,
      weak: meta.weak,
      rank: docPriorityRank(path),
      reason: [...meta.reasons].slice(0, 2).join("；"),
    }))
    .sort((a, b) => {
      if (a.direct !== b.direct) return a.direct ? -1 : 1
      if (a.weak !== b.weak) return a.weak ? 1 : -1
      if (b.score !== a.score) return b.score - a.score
      return a.rank - b.rank || a.path.localeCompare(b.path)
    })
}

const GENERIC_DIR_TOKENS = new Set([
  "src", "lib", "dist", "build", "app", "apps", "packages", "pkg", "core",
  "thincoder-core", "thincoder-cli", "thincoder-vscode",
  "index", "utils", "util", "helpers", "helper", "common", "shared", "internal", "types",
])

/** 评估源码文件路径与权威文档名之间的模块同源亲和分（如 provider/list-models.mjs ↔ PROVIDER.md）。 */
function docModuleAffinity(targetPath, docPath) {
  const docStem = basename(docPath).replace(/\.md$/i, "").toLowerCase()
  if (!docStem || docStem.length < 3) return 0
  const fileStem = basename(targetPath).replace(/\.[^.]+$/, "").toLowerCase()
  const dirParts = slash(dirname(targetPath)).toLowerCase().split("/").filter((s) => s && s !== "." && !GENERIC_DIR_TOKENS.has(s))
  const parentDir = dirParts.at(-1) ?? ""
  const grandDir = dirParts.length >= 2 ? dirParts.at(-2) : ""

  const exactTokens = [fileStem, parentDir, grandDir].filter((t) => t && t.length >= 3 && !GENERIC_DIR_TOKENS.has(t))
  for (const tok of exactTokens) {
    if (docStem === tok) return 4
  }
  for (const tok of exactTokens) {
    if (docStem.startsWith(`${tok}-`) || docStem.endsWith(`-${tok}`) || tok.startsWith(`${docStem}-`)) return 2
  }
  return 0
}

function fmtItem(item, extra = "") {
  const ln = item.lines ? ` (${item.lines} 行)` : ""
  return `  - ${item.path}${ln}${extra ? `  — ${extra}` : ""}`
}

/**
 * 动作 ① `context`：给定源码文件/符号/文档/关键词，返回「动笔前必读上下文包（Reading Pack）」。
 */
export async function queryContextPack(root, query, { maxColdFiles = 0 } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(context)：target 不存在：${absRoot}`)
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db, fileCount, skippedCold } = syncGraph(absRoot, { maxColdFiles })
  if (skippedCold || !db) return { ok: false, skippedCold: true, readingPack: [], text: "" }
  try {
    const resolved = resolveTargetInDb(db, query)
    if (resolved.kind === "empty") {
      throw new Error("repo_graph(context)：query 缺失（请传源码路径、符号名、文档路径或关键词）")
    }
    if (resolved.kind === "missing") {
      return {
        ok: false,
        readingPack: [],
        text: `repo_graph(context)：未在仓库（${fileCount} 档）中找到与 ${JSON.stringify(query)} 匹配的文件或导出符号；可先调 action="overview" 查看全仓骨架。`,
      }
    }

    const { file, byPath, matchedSymbol, matchedHeading, otherCandidates } = resolved
    const pack = file.kind === "doc"
      ? buildDocContextPack(db, file, byPath)
      : buildCodeContextPack(db, file, byPath, matchedSymbol)
    const notes = []
    if (matchedHeading) notes.push(`> 命中章节：${matchedHeading.title} (L${matchedHeading.line})`)
    const candNote = formatOtherCandidatesNote(otherCandidates)
    if (candNote) notes.push(candNote)
    if (notes.length > 0) {
      const nl = pack.text.indexOf("\n")
      const block = notes.join("\n")
      pack.text = nl >= 0 ? `${pack.text.slice(0, nl)}\n${block}${pack.text.slice(nl)}` : `${pack.text}\n${block}`
      if (otherCandidates?.length) pack.otherCandidates = otherCandidates
    }
    return pack
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

function buildCodeContextPack(db, target, byPath, matchedSymbol) {
  // 1. 所属需求与设计档（排除批档/过程档与 test/**/*.md 测试追踪矩阵）
  const docSeed = new Map()
  const addDocSeed = (p, score, reason, { isDirectCover = false } = {}) => {
    if (isNonAuthDocPath(p) || !byPath.has(p)) return
    const cur = docSeed.get(p)
    if (cur) {
      cur.score += score
      cur.reasons.add(reason)
      if (isDirectCover) cur.hasCover = true
    } else {
      docSeed.set(p, { score, reasons: new Set([reason]), hasCover: isDirectCover, direct: true, weak: false })
    }
  }
  const docEdges = db.prepare(
    "SELECT src, kind, detail FROM edges WHERE dst = ? AND kind IN ('doc-covers', 'doc-symbol') AND state = 'ok'",
  ).all(target.path)
  for (const e of docEdges) {
    if (e.kind === "doc-covers") addDocSeed(e.src, 4, "直接提及本文件", { isDirectCover: true })
    else addDocSeed(e.src, 1.5, `引用符号 ${e.detail}`)
  }

  // 2. 直接上游调用方（code）与关联测试（test）
  const inbound = db.prepare(
    "SELECT src, detail FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok'",
  ).all(target.path)
  const callers1 = []
  const directTests = []
  for (const e of inbound) {
    const f = byPath.get(e.src)
    if (!f) continue
    if (f.kind === "test") directTests.push({ path: f.path, lines: f.lines, detail: e.detail })
    else if (f.kind === "code") callers1.push({ path: f.path, lines: f.lines, detail: e.detail, hop: 1 })
  }
  callers1.sort((a, b) => callerPriorityRank(a.path) - callerPriorityRank(b.path) || a.path.localeCompare(b.path))
  directTests.sort((a, b) => a.path.localeCompare(b.path))

  // 2-hop 上游编排者（最多补 4 个，如 turn-loop.mjs -> agent.mjs）
  const callers2 = []
  const seenCaller = new Set([target.path, ...callers1.map((c) => c.path)])
  for (const c1 of callers1.slice(0, 6)) {
    const up2 = db.prepare("SELECT src, detail FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok'").all(c1.path)
    for (const e of up2) {
      if (seenCaller.has(e.src)) continue
      const f = byPath.get(e.src)
      if (!f || f.kind !== "code") continue
      seenCaller.add(e.src)
      callers2.push({ path: f.path, lines: f.lines, via: c1.path, hop: 2 })
    }
  }
  callers2.sort((a, b) => callerPriorityRank(a.path) - callerPriorityRank(b.path) || a.path.localeCompare(b.path))

  // 若目标档本身未被文档直接点名（无 doc-covers），回溯 1 跳上游调用方所属文档补齐上下文
  const hasAnyDirectCover = [...docSeed.values()].some((m) => m.hasCover)
  if (!hasAnyDirectCover) {
    for (const c1 of callers1.slice(0, 3)) {
      const upDocs = db.prepare(
        "SELECT src FROM edges WHERE dst = ? AND kind = 'doc-covers' AND state = 'ok'",
      ).all(c1.path)
      for (const { src } of upDocs) addDocSeed(src, 2, `覆盖上游 ${basename(c1.path)}`, { isDirectCover: true })
    }
  }
  // 模块名同源亲和加权 + 对仅靠单符号碰巧命中的超大综合文档降权（防 1600 行大档压过模块归属档）
  for (const [docPath, meta] of docSeed.entries()) {
    const aff = docModuleAffinity(target.path, docPath)
    if (aff > 0) {
      meta.score += aff
      meta.reasons.add("模块同源归属")
    } else if (!meta.hasCover && (byPath.get(docPath)?.lines ?? 0) > 600) {
      meta.score = Math.min(meta.score, 0.7)
      meta.weak = true
    }
  }
  const allDocs = expandPairedAuthoritativeDocs(db, docSeed, byPath)
  const directDocs = allDocs.filter((d) => d.direct)
  const citedDocs = allDocs.filter((d) => !d.direct).slice(0, Math.max(0, Math.min(2, 6 - directDocs.length)))
  const docs = [...directDocs.slice(0, 6), ...citedDocs].slice(0, 6)

  // 3. 直接下游依赖（我调用谁）
  const outbound = db.prepare(
    "SELECT dst, detail FROM edges WHERE src = ? AND kind = 'imports' AND state = 'ok'",
  ).all(target.path)
  const deps = outbound
    .map((e) => {
      const f = byPath.get(e.dst)
      return f && f.kind === "code" ? { path: f.path, lines: f.lines, detail: e.detail } : null
    })
    .filter(Boolean)
    .sort((a, b) => a.path.localeCompare(b.path))

  // 4. 同级兄弟 / 共享编排点（同上游编排者引入的同目录/同域兄弟模块，专治漏看同类接线！）
  const targetDir = dirname(target.path)
  const excludedSib = new Set([target.path, ...callers1.map((c) => c.path), ...callers2.map((c) => c.path), ...deps.map((d) => d.path)])
  const siblingScores = new Map()
  const orchestrators = [...callers1.slice(0, 4), ...callers2.slice(0, 4)]
  for (const orch of orchestrators) {
    const peerEdges = db.prepare("SELECT dst FROM edges WHERE src = ? AND kind = 'imports' AND state = 'ok'").all(orch.path)
    for (const { dst } of peerEdges) {
      if (excludedSib.has(dst)) continue
      const f = byPath.get(dst)
      if (!f || f.kind !== "code") continue
      const sameDir = dirname(f.path) === targetDir
      const score = (sameDir ? 3 : 1) + (orch.hop === 1 ? 1 : 0.5)
      const cur = siblingScores.get(f.path)
      if (cur) { cur.score += score; cur.via.add(basename(orch.path)) }
      else siblingScores.set(f.path, { path: f.path, lines: f.lines, score, sameDir, via: new Set([basename(orch.path)]) })
    }
  }
  const siblings = [...siblingScores.values()]
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.path.localeCompare(b.path)))
    .slice(0, 6)

  // 5. 关联测试（直接测试不足 6 个时，补 1 跳上游调用方的测试）
  const tests = [...directTests]
  const seenTest = new Set(tests.map((t) => t.path))
  if (tests.length < 6) {
    for (const c1 of callers1.slice(0, 4)) {
      const cTests = db.prepare("SELECT src FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok'").all(c1.path)
      for (const { src } of cTests) {
        if (seenTest.has(src)) continue
        const f = byPath.get(src)
        if (!f || f.kind !== "test") continue
        seenTest.add(src)
        tests.push({ path: f.path, lines: f.lines, via: basename(c1.path) })
      }
    }
  }

  // 构造给 Planning next moves 对账用的核心必读清单（仅收直接归属文档，不把 1 跳参考引用塞进强制必读）
  const readingPack = []
  const pushPack = (path, lines, role) => {
    if (!path || readingPack.some((x) => x.path === path)) return
    readingPack.push({ path, lines: lines ?? 0, role })
  }
  const strongDirectDocs = directDocs.filter((d) => !d.weak)
  const packDocs = strongDirectDocs.length > 0 ? strongDirectDocs.slice(0, 3) : directDocs.slice(0, 1)
  for (const d of packDocs) pushPack(d.path, d.lines, "doc")
  pushPack(target.path, target.lines, "target")
  for (const c of callers1.slice(0, 4)) pushPack(c.path, c.lines, "caller")
  for (const s of siblings.filter((x) => x.sameDir).slice(0, 3)) pushPack(s.path, s.lines, "sibling")

  const lines = [
    `[Context Pack] ${target.path} (${target.lines} 行 · ${target.lang}${matchedSymbol ? ` · 符号 ${matchedSymbol}` : ""})`,
    "",
    "1. 所属需求与设计（动笔前必读）：",
    ...(docs.length > 0 ? docs.map((d) => fmtItem(d, d.reason)) : ["  - （未检测到直接覆盖本文件的需求/设计档；建议用 doc_search 或 manifest 复核）"]),
    "",
    "2. 上游调用方（谁调用本文件）：",
    ...(callers1.length > 0
      ? [
          ...callers1.slice(0, 8).map((c) => fmtItem(c, c.detail ? `imports: ${c.detail}` : "direct import")),
          ...callers2.slice(0, 4).map((c) => fmtItem(c, `2跳上游 via ${basename(c.via)}`)),
        ]
      : ["  - （无仓内直接上游导入方——可能是入口文件或动态加载点）"]),
    "",
    "3. 同级兄弟/共享编排模块（防另起炉灶，核对同类既有实现）：",
    ...(siblings.length > 0
      ? siblings.map((s) => fmtItem(s, `同由 ${[...s.via].slice(0, 2).join(" / ")} 编排`))
      : ["  - （无）"]),
    "",
    "4. 直接下游依赖（本文件调用谁）：",
    ...(deps.length > 0
      ? deps.slice(0, 10).map((d) => fmtItem(d, d.detail ? `imports: ${d.detail}` : ""))
      : ["  - （无仓内相对依赖）"]),
    "",
    "5. 关联测试（改后定向验收）：",
    ...(tests.length > 0
      ? tests.slice(0, 8).map((t) => fmtItem(t, t.via ? `测上游 ${t.via}` : "直接导入本文件"))
      : ["  - （未发现直接导入本文件的测试文件）"]),
    "",
    "下一步建议：并发调用 `read`（不传小 limit）完整读入以上未读的需求/设计档、本文件与关键上下游源码后再设计改动。",
  ]

  return {
    ok: true,
    target: target.path,
    targetInfo: target,
    docs,
    callers: [...callers1, ...callers2],
    siblings,
    deps,
    tests,
    readingPack,
    text: lines.join("\n"),
  }
}

function buildDocContextPack(db, target, byPath) {
  const paired = expandPairedAuthoritativeDocs(db, new Map([[target.path, { score: 10, reasons: new Set(["本档"]) }]]), byPath)
    .filter((d) => d.path !== target.path)
    .slice(0, 6)
  const citedBy = db.prepare("SELECT src, line FROM edges WHERE dst = ? AND kind = 'doc-cites' AND state = 'ok'").all(target.path)
    .filter((r) => !isProcessDocPath(r.src) && byPath.has(r.src))
    .slice(0, 8)
  const covered = db.prepare("SELECT dst, kind, detail FROM edges WHERE src = ? AND kind IN ('doc-covers', 'doc-symbol') AND state = 'ok'").all(target.path)
  const codeMap = new Map()
  for (const e of covered) {
    const f = byPath.get(e.dst)
    if (!f || f.kind === "doc") continue
    const cur = codeMap.get(f.path)
    const tag = e.kind === "doc-covers" ? "路径引用" : `符号 ${e.detail}`
    if (cur) cur.tags.add(tag)
    else codeMap.set(f.path, { path: f.path, lines: f.lines, kind: f.kind, tags: new Set([tag]) })
  }
  const coveredCode = [...codeMap.values()].sort((a, b) => a.path.localeCompare(b.path)).slice(0, 12)
  const missing = db.prepare("SELECT dst, line FROM edges WHERE src = ? AND state = 'missing'").all(target.path)

  const readingPack = [{ path: target.path, lines: target.lines, role: "doc" }]
  for (const d of paired.filter((x) => x.direct).slice(0, 2)) readingPack.push({ path: d.path, lines: d.lines, role: "doc" })
  for (const c of coveredCode.filter((x) => x.kind === "code").slice(0, 4)) readingPack.push({ path: c.path, lines: c.lines, role: "target" })

  const lines = [
    `[Context Pack · Doc] ${target.path} (${target.lines} 行)`,
    "",
    "1. 配对/关联文档：",
    ...(paired.length > 0 ? paired.map((d) => fmtItem(d, d.reason)) : ["  - （无）"]),
    "",
    "2. 被谁引用（非过程档）：",
    ...(citedBy.length > 0 ? citedBy.map((r) => fmtItem({ path: r.src, lines: byPath.get(r.src)?.lines ?? 0 }, `L${r.line}`)) : ["  - （无）"]),
    "",
    "3. 对应源码与测试：",
    ...(coveredCode.length > 0 ? coveredCode.map((c) => fmtItem(c, [...c.tags].slice(0, 3).join(", "))) : ["  - （未检测到直接映射的源码文件）"]),
    ...(missing.length > 0 ? ["", "4. 文档内疑似断链：", ...missing.slice(0, 8).map((m) => `  - ${m.dst} (L${m.line} · missing)`)] : []),
  ]
  return { ok: true, target: target.path, targetInfo: target, docs: paired, coveredCode, readingPack, text: lines.join("\n") }
}

/**
 * 动作 ② `impact`：改签名、删文件、重构前的全仓 1–2 跳影响面分析（源码 + 文档 + 测试）。
 */
export async function queryImpact(root, query, { depth = 2 } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(impact)：target 不存在：${absRoot}`)
  const maxDepth = Math.max(1, Math.min(4, Number(depth) || 2))
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db } = syncGraph(absRoot)
  try {
    const resolved = resolveTargetInDb(db, query)
    if (resolved.kind !== "file") {
      return `repo_graph(impact)：未找到与 ${JSON.stringify(query)} 匹配的文件或导出符号。`
    }
    const { file, byPath, otherCandidates } = resolved
    const visited = new Set([file.path])
    let frontier = [file.path]
    const impactedCode = []
    const impactedTests = []
    const impactedDocs = new Map()

    for (let hop = 1; hop <= maxDepth; hop++) {
      const next = []
      for (const cur of frontier) {
        const rev = db.prepare("SELECT src, kind, detail, line FROM edges WHERE dst = ? AND state = 'ok'").all(cur)
        for (const e of rev) {
          const sf = byPath.get(e.src)
          if (!sf) continue
          if (sf.kind === "doc") {
            if (!isProcessDocPath(sf.path) && !impactedDocs.has(sf.path)) {
              impactedDocs.set(sf.path, { path: sf.path, lines: sf.lines, hop, via: basename(cur), kind: e.kind })
            }
            continue
          }
          if (visited.has(sf.path)) continue
          visited.add(sf.path)
          if (sf.kind === "test") impactedTests.push({ path: sf.path, lines: sf.lines, hop, via: basename(cur) })
          else {
            impactedCode.push({ path: sf.path, lines: sf.lines, hop, via: basename(cur), detail: e.detail })
            next.push(sf.path)
          }
        }
      }
      frontier = next
      if (frontier.length === 0) break
    }

    const note = formatOtherCandidatesNote(otherCandidates)
    const lines = [
      `[Impact · depth=${maxDepth}] ${file.path} (${file.lines} 行)`,
      ...(note ? [note] : []),
      `汇总：受影响源码 ${impactedCode.length} 档 · 受影响文档 ${impactedDocs.size} 档 · 关联测试 ${impactedTests.length} 档`,
      "",
      "受影响源码：",
      ...(impactedCode.length > 0
        ? impactedCode.slice(0, 25).map((c) => fmtItem(c, `第${c.hop}跳 ← ${c.via}${c.detail ? ` [${c.detail}]` : ""}`))
        : ["  - （无）"]),
      "",
      "受影响权威文档（同轮核对更新）：",
      ...(impactedDocs.size > 0
        ? [...impactedDocs.values()].slice(0, 15).map((d) => fmtItem(d, `第${d.hop}跳 · ${d.kind} ← ${d.via}`))
        : ["  - （无）"]),
      "",
      "关联测试（改后定向跑）：",
      ...(impactedTests.length > 0
        ? impactedTests.slice(0, 15).map((t) => fmtItem(t, `第${t.hop}跳 ← ${t.via}`))
        : ["  - （无）"]),
    ]
    return lines.join("\n")
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

/**
 * 动作 ③ `overview`：全仓架构骨架（按语言/类型分布 + 目录依赖 + Top Hub 源码 + 入口文件 + 文档枢纽）。
 */
export async function queryOverview(root, { maxColdFiles = 0, compact = false } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(overview)：target 不存在：${absRoot}`)
  // 多项目父工作区（如 D:\teamcode 下挂多个子仓）：compact 启动大纲直接列子仓清单，避免整父目录超阈值返回空串
  const subs = discoverSubProjects(absRoot)
  if (compact && subs.length > 0) {
    return [
      `[Repo Overview · Multi-Repo Workspace] 当前目录包含 ${subs.length} 个子项目：${subs.map((s) => s.name).join(" · ")}`,
      "查子项目骨架或模块上下文请显式传 `target`：`repo_graph(action=\"overview\"|\"context\"|\"outline\", target=\"<子项目路径>\")`。",
    ].join("\n")
  }
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db, skippedCold } = syncGraph(absRoot, { maxColdFiles })
  if (skippedCold || !db) return ""
  try {
    const files = db.prepare("SELECT path, kind, lang, lines FROM files").all()
    const codeFiles = files.filter((f) => f.kind === "code")
    if (compact && codeFiles.length === 0) return ""
    const testFiles = files.filter((f) => f.kind === "test")
    const docFiles = files.filter((f) => f.kind === "doc" && !isProcessDocPath(f.path))
    const langCounts = new Map()
    for (const f of codeFiles) langCounts.set(f.lang, (langCounts.get(f.lang) ?? 0) + 1)

    const impEdges = db.prepare("SELECT src, dst FROM edges WHERE kind = 'imports' AND state = 'ok'").all()
    const byPath = new Map(files.map((f) => [f.path, f]))
    const inboundCount = new Map()
    const dirDeps = new Map()
    for (const { src, dst } of impEdges) {
      const sf = byPath.get(src)
      const df = byPath.get(dst)
      if (!sf || !df || sf.kind !== "code" || df.kind !== "code") continue
      inboundCount.set(dst, (inboundCount.get(dst) ?? 0) + 1)
      const sd = dirname(src)
      const dd = dirname(dst)
      if (sd !== dd) {
        if (!dirDeps.has(sd)) dirDeps.set(sd, new Set())
        dirDeps.get(sd).add(dd)
      }
    }

    const hubs = [...inboundCount.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([p, n]) => ({ path: p, lines: byPath.get(p)?.lines ?? 0, count: n }))

    const entries = codeFiles
      .filter((f) => !inboundCount.has(f.path))
      .sort((a, b) => a.path.localeCompare(b.path))
      .slice(0, 10)

    const langSummary = [...langCounts.entries()].sort((a, b) => b[1] - a[1]).map(([l, n]) => `${l}:${n}`).join(" · ")
    const lines = [
      `[Repo Overview] 源码 ${codeFiles.length} 档（${langSummary || "无"}）· 测试 ${testFiles.length} 档 · 权威文档 ${docFiles.length} 档`,
      "",
      "Top Hub 源码文件（被导入最多）：",
      ...(hubs.length > 0 ? hubs.map((h) => fmtItem(h, `被 ${h.count} 档导入`)) : ["  - （无）"]),
      "",
      "目录级依赖（前 15 组）：",
      ...(dirDeps.size > 0
        ? [...dirDeps.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 15).map(([d, set]) => `  - ${d}/ → ${[...set].sort().slice(0, 6).join("/, ")}/`)
        : ["  - （无跨目录依赖）"]),
      "",
      "入口文件（无仓内上游导入）：",
      ...(entries.length > 0 ? entries.map((e) => fmtItem(e)) : ["  - （无）"]),
      "",
      "提示：对任意关注文件或符号调用 `repo_graph(action=\"context\", query=\"<路径或符号>\")` 即可拿完整必读上下文包。",
    ]
    if (compact) {
      return [
        `[Repo Overview] 源码 ${codeFiles.length} 档（${langSummary || "无"}）· 测试 ${testFiles.length} 档 · 权威文档 ${docFiles.length} 档`,
        ...(hubs.length > 0 ? ["Top Hub：" + hubs.slice(0, 8).map((h) => `${h.path} (${h.count})`).join(", ")] : []),
        ...(dirDeps.size > 0 ? ["目录依赖：" + [...dirDeps.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 8).map(([d, set]) => `${d}/→${[...set].sort().slice(0, 3).join("/")}`).join(" ; ")] : []),
        "详查任意模块上下文包：`repo_graph(action=\"context\", query=\"<路径或符号>\")`；扫文档章节树：`repo_graph(action=\"outline\", glob=\"docs/**/*.md\")`。",
      ].join("\n")
    }
    return lines.join("\n")
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

/**
 * 动作 ④ `refs`：查看某文件/文档的全部出入引用与断链（替代旧版 forward/reverse）。
 */
export async function queryRefs(root, query) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(refs)：target 不存在：${absRoot}`)
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db } = syncGraph(absRoot)
  try {
    const resolved = resolveTargetInDb(db, query)
    if (resolved.kind !== "file") {
      return `repo_graph(refs)：未找到与 ${JSON.stringify(query)} 匹配的文件或导出符号。`
    }
    const { file, otherCandidates } = resolved
    const outEdges = db.prepare("SELECT dst, kind, detail, line, state FROM edges WHERE src = ? ORDER BY kind, dst").all(file.path)
    const inEdges = db.prepare("SELECT src, kind, detail, line, state FROM edges WHERE dst = ? ORDER BY kind, src").all(file.path)
    const note = formatOtherCandidatesNote(otherCandidates)

    const lines = [
      `[Refs] ${file.path} (${file.lines} 行 · 出边 ${outEdges.length} · 入边 ${inEdges.length})`,
      ...(note ? [note] : []),
      "",
      "被谁引用（入边）：",
      ...(inEdges.length > 0
        ? inEdges.slice(0, 40).map((e) => `  - ${e.src} (L${e.line}) --${e.kind}--> 本档${e.detail ? ` [${e.detail}]` : ""}${e.state === "missing" ? " · missing" : ""}`)
        : ["  - （无）"]),
      "",
      "本档引用了谁（出边）：",
      ...(outEdges.length > 0
        ? outEdges.slice(0, 40).map((e) => `  - 本档 (L${e.line}) --${e.kind}--> ${e.dst}${e.detail ? ` [${e.detail}]` : ""}${e.state === "missing" ? " · [断链 missing]" : ""}`)
        : ["  - （无）"]),
    ]
    return lines.join("\n")
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

/**
 * Harness 主动护栏专用接口（供 `agent/planning-step.mjs` 本地快速调用，~5–15ms，永不抛异常）：
 * 根据本回合已接触的源码文件或 `repo_graph(context)` 登记的必读清单，对照 `fullReadFiles`，
 * 返回尚未整档 `read` 的高关联需求/设计档、上游调用方与同级兄弟模块。
 */
export async function getMissingReadingPack(root, { targetFiles = [], fullReadFiles = new Set(), pinnedPack = [] } = {}) {
  try {
    if (!root || !existsSync(root)) return null
    const absRoot = resolve(String(root))
    const readSet = new Set()
    for (const p of fullReadFiles) {
      const k = normKey(p)
      if (!k) continue
      readSet.add(k)
      const absP = isAbsolute(String(p)) ? resolve(String(p)) : resolve(absRoot, String(p))
      readSet.add(normKey(absP))
    }
    const merged = new Map() // normPath -> { path, lines, role }
    const add = (item, subRoot = absRoot) => {
      if (!item?.path) return
      const absItem = isAbsolute(item.path) ? resolve(item.path) : resolve(subRoot, item.path)
      const displayPath = slash(relative(absRoot, absItem)) || item.path
      const kDisplay = normKey(displayPath)
      const kSub = normKey(item.path)
      const kAbs = normKey(absItem)
      if (readSet.has(kDisplay) || readSet.has(kSub) || readSet.has(kAbs)) return
      if (!merged.has(kDisplay)) merged.set(kDisplay, { path: displayPath, lines: item.lines ?? 0, role: item.role })
    }

    for (const item of pinnedPack) add(item, absRoot)

    const targets = [...new Set(targetFiles.filter(Boolean))].slice(0, 3)
    if (targets.length > 0) {
      for (const t of targets) {
        const subRoot = resolveProjectRootForFile(t, absRoot)
        const absT = isAbsolute(String(t)) ? resolve(String(t)) : resolve(absRoot, String(t))
        const relInSub = slash(relative(subRoot, absT))
        const q = relInSub && !relInSub.startsWith("..") ? relInSub : t
        const res = await queryContextPack(subRoot, q, { maxColdFiles: 2500 })
        if (res?.skippedCold) continue
        if (res?.ok && Array.isArray(res.readingPack)) {
          for (const item of res.readingPack) add(item, subRoot)
        }
      }
    }

    if (merged.size === 0) return null
    const items = [...merged.values()]
    const missingDocs = items.filter((x) => x.role === "doc").slice(0, 3)
    const missingTargets = items.filter((x) => x.role === "target").slice(0, 2)
    const missingCallers = items.filter((x) => x.role === "caller").slice(0, 3)
    const missingSiblings = items.filter((x) => x.role === "sibling").slice(0, 2)
    if (missingDocs.length + missingTargets.length + missingCallers.length + missingSiblings.length === 0) return null
    return { missingDocs, missingTargets, missingCallers, missingSiblings }
  } catch {
    return null
  }
}

const INPUT_PATH_RE = /(?:^|[\s`"'(\[（【：:,，])([A-Za-z0-9_.\-][A-Za-z0-9_.\-/]*\.(?:mjs|cjs|js|jsx|ts|tsx|py|cs|go|rs|md))(?=$|[\s`"')\]）】。，,；;:?])/gu
const INPUT_SYMBOL_RE = /`([A-Za-z_][A-Za-z0-9_]{3,60})`|\b([a-z][a-z0-9]+[A-Z][A-Za-z0-9_]{1,50}|[A-Z][a-z0-9]+[A-Z][A-Za-z0-9_]{1,50}|[a-z][a-z0-9]+_[a-z0-9_]{2,50})\b/g
const INPUT_STOPWORDS = new Set(["true", "false", "null", "undefined", "async", "await", "return", "const", "function", "class", "import", "export"])

/** 从用户输入文本中提取高信噪比的文件路径与代码符号候选（供 Turn 0 开局规划零成本预热图谱）。 */
export function extractGraphQueryCandidates(text) {
  const s = String(text ?? "")
  if (!s.trim()) return []
  const out = []
  const seen = new Set()
  const add = (tok) => {
    const clean = String(tok ?? "").trim().replace(/^\.\//, "")
    if (!clean || clean.length < 3) return
    const key = clean.toLowerCase()
    if (seen.has(key) || INPUT_STOPWORDS.has(key)) return
    seen.add(key)
    out.push(clean)
  }
  INPUT_PATH_RE.lastIndex = 0
  let m
  while ((m = INPUT_PATH_RE.exec(s)) !== null) {
    if (!m[1].startsWith("http:") && !m[1].startsWith("https:")) add(m[1])
  }
  INPUT_SYMBOL_RE.lastIndex = 0
  while ((m = INPUT_SYMBOL_RE.exec(s)) !== null) {
    add(m[1] || m[2])
  }
  return out.slice(0, 6)
}

/**
 * Turn 0 开局规划专用预热接口（永不抛异常）：
 * 从用户输入中提取明确提及的源码路径或导出符号，在本地图谱中解析出 ≤2 个精确命中，
 * 返回尚未读过的必读包（需求/设计档 + 目标源码 + 1跳上游 + 同级兄弟），让模型第 1 轮就能并发整档 `read`。
 */
export async function getTurnZeroGraphPack(root, inputText, fullReadFiles = new Set()) {
  try {
    if (!root || !existsSync(root)) return null
    const absRoot = resolve(String(root))
    const candidates = extractGraphQueryCandidates(inputText)
    if (candidates.length === 0) return null

    // 确定待查项目根：单项目仓查自身；多项目父工作区优先查用户输入点名的子仓（否则取前 3 个子仓）
    const subs = discoverSubProjects(absRoot)
    const inputLow = String(inputText ?? "").toLowerCase()
    const searchRoots = subs.length > 0
      ? (() => {
          const mentioned = subs.filter((s) => inputLow.includes(s.name.toLowerCase()))
          return (mentioned.length > 0 ? mentioned : subs.slice(0, 3)).map((s) => s.root)
        })()
      : [absRoot]

    const { syncGraph } = await import("./doc-graph/store.mjs")
    const matchedAbsPaths = []
    for (const projRoot of searchRoots) {
      if (matchedAbsPaths.length >= 2) break
      const { db, skippedCold } = syncGraph(projRoot, { maxColdFiles: 2500 })
      if (skippedCold || !db) continue
      try {
        for (const q of candidates) {
          if (matchedAbsPaths.length >= 2) break
          const resolved = resolveTargetInDb(db, q)
          // Turn 0 仅采纳高置信度命中（exact / suffix / symbol），不采纳宽泛 substring / tokens
          if (resolved.kind === "file" && (resolved.matchTier === "exact" || resolved.matchTier === "suffix" || resolved.matchTier === "symbol") && resolved.file?.path) {
            const absHit = resolve(projRoot, resolved.file.path)
            if (!matchedAbsPaths.includes(absHit)) matchedAbsPaths.push(absHit)
          }
        }
      } finally {
        try { db.close() } catch { /* ignore */ }
      }
    }
    if (matchedAbsPaths.length === 0) return null
    return await getMissingReadingPack(absRoot, { targetFiles: matchedAbsPaths, fullReadFiles })
  } catch {
    return null
  }
}

/**
 * 工具边界（`edit` / `apply_patch` / `hashline_edit` / `write`）轻量一次性软提示（永不抛异常）：
 * 当模型刚刚修改了仓内源码文件、且存在尚未整档 `read` 的直接关联权威文档或 1 跳上游调用方时，
 * 返回 2–4 行紧凑提示并去重登记（同一路径每会话最多提醒一次），覆盖主代理、所有子代理与短任务。
 */
export async function getEditGraphNote(root, editedFiles = [], fullReadFiles = new Set(), alreadyNoted = new Set()) {
  try {
    if (!root || !existsSync(root) || !Array.isArray(editedFiles) || editedFiles.length === 0) return null
    const missing = await getMissingReadingPack(root, { targetFiles: editedFiles, fullReadFiles })
    if (!missing) return null
    const freshDocs = missing.missingDocs.filter((x) => !alreadyNoted.has(normKey(x.path))).slice(0, 2)
    const freshCallers = missing.missingCallers.filter((x) => !alreadyNoted.has(normKey(x.path))).slice(0, 3)
    if (freshDocs.length === 0 && freshCallers.length === 0) return null
    const notedKeys = []
    const fmt = (arr) => arr.map((x) => `${x.path}${x.lines ? ` (${x.lines}行)` : ""}`).join("、")
    const lines = ["[repo_graph 提醒] 本次修改的源码关联以下尚未整档 `read` 的关键上下文："]
    if (freshDocs.length > 0) {
      lines.push(`  - 所属需求/设计：${fmt(freshDocs)}`)
      for (const x of freshDocs) notedKeys.push(normKey(x.path))
    }
    if (freshCallers.length > 0) {
      lines.push(`  - 直接上游调用方：${fmt(freshCallers)}`)
      for (const x of freshCallers) notedKeys.push(normKey(x.path))
    }
    lines.push("请核对未遗漏调用方或偏离既有设计（可调 `repo_graph(action=\"context\")` 查看完整上下游与测试）。")
    return { text: lines.join("\n"), notedKeys }
  } catch {
    return null
  }
}
