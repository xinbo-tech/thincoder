/**
 * doc-graph/target-resolve.mjs — 「用户这句话指的是仓里哪个档」的六级解析。
 *
 * 级别从硬到软，命中即停，每级都带 `matchTier` 让调用面能分辨置信度（Turn 0 只采纳前三档）：
 *  1. 精确路径 → 2. 路径后缀 → 3. 精确导出符号 → 4. 路径/符号子串 → 5. 文档候选词（反引号标识符与点分属性路径） → 6. 文档章节标题与多词 token。
 *
 * 改进点 1（2026-11-30，需求 F4 契约修订）：2–4 级命中多个候选时不再自动展开第 1 候选 ——
 * 返回 `kind = 'ambiguous'` 并携带排序后的候选清单，由调用面拒绝展开（自动挑错候选会产出
 * 看似完整、实际查错对象的影响面/必读包，比多一轮精确重查贵得多）。单候选仍直接命中；
 * 5/6 级是模糊检索面，保持自动展开最优先候选。
 *
 * 第 5 级服务配置键 / 字段路径这一类字面量：它们既不是导出符号也不是章节标题，前面四级必然落空。
 *
 * 同一级里多候选一律走 `sortCandidates`：过程档垫底、源码 > 设计 > 需求 > 标准 > 测试、
 * 同级取更短路径 —— 排序是确定性的，同一次查询两次跑必须给同一个答案。
 */
import { basename } from "node:path"

import { isTestFilePath } from "./code-parsers.mjs"

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
export const normKey = (p) => slash(p).replace(/^\.\//, "").toLowerCase()

function stripNodePrefix(raw) {
  const s = String(raw ?? "").trim()
  const m = /^(?:doc|file|symbol|code):(.+)$/i.exec(s)
  return (m ? m[1] : s).split("#")[0].trim()
}

export function docPriorityRank(relPath) {
  const low = relPath.toLowerCase()
  if (/\/design\//.test(low)) return 0
  if (/\/requirements\//.test(low)) return 1
  if (/\/standards\//.test(low)) return 2
  if (/(?:^|\/)(?:agents|claude|readme)\.md$/.test(low)) return 3
  return 4
}

/** 多候选确定性排序：源码 > 设计档 > 需求档 > 标准/其他文档 > 测试 > 过程档；同级取更短路径。 */
function candidateRank(f, isProc) {
  if (!f) return 99
  if (isProc(f.path)) return 20
  if (f.kind === "code") return 0
  if (f.kind === "doc") return 1 + docPriorityRank(f.path)
  if (f.kind === "test") return 8
  return 10
}

function sortCandidates(list, isProc) {
  return [...list].sort((a, b) => {
    const r = candidateRank(a, isProc) - candidateRank(b, isProc)
    if (r !== 0) return r
    const segA = a.path.split("/").length
    const segB = b.path.split("/").length
    if (segA !== segB) return segA - segB
    if (a.path.length !== b.path.length) return a.path.length - b.path.length
    return a.path.localeCompare(b.path)
  })
}

export function isNonAuthDocPath(p, isProc) {
  return isProc(p) || isTestFilePath(p)
}

export function resolveTargetInDb(db, rawQuery, isProc) {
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
    const nonProc = suffixHits.filter((f) => !isProc(f.path))
    const ranked = sortCandidates(nonProc.length > 0 ? nonProc : suffixHits, isProc)
    if (ranked.length > 1) {
      return { kind: "ambiguous", matchTier: "suffix", query: q, candidates: ranked.map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })) }
    }
    return {
      kind: "file",
      file: ranked[0],
      matchTier: "suffix",
      otherCandidates: [],
      byPath,
      files,
    }
  }

  // 3. 精确导出符号命中（优先非测试源码）
  const exactSyms = db.prepare("SELECT file, symbol FROM exports WHERE symbol = ? OR LOWER(symbol) = ?").all(q, q.toLowerCase())
  if (exactSyms.length > 0) {
    const codeDefs = exactSyms.map((r) => byPath.get(r.file)).filter((f) => f && f.kind === "code")
    const picked = codeDefs.length > 0 ? codeDefs : exactSyms.map((r) => byPath.get(r.file)).filter(Boolean)
    const uniq = sortCandidates([...new Map(picked.map((f) => [f.path, f])).values()], isProc)
    if (uniq.length > 1) {
      return { kind: "ambiguous", matchTier: "symbol", query: q, candidates: uniq.map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })) }
    }
    if (uniq.length > 0) {
      return {
        kind: "file",
        file: uniq[0],
        matchedSymbol: q,
        matchTier: "symbol",
        otherCandidates: [],
        byPath,
        files,
      }
    }
  }

  // 4. 路径或符号子串匹配（改进点 1：多候选拒绝自动展开 —— 子串命中天然多候选，是
  // 「看似命中、实际查错对象」的高发区，如 `existence.mjs` 同时命中 doc-check 与 chat-compact）
  const subFiles = sortCandidates(files.filter((f) => !isProc(f.path) && normKey(f.path).includes(qNorm)), isProc)
  if (subFiles.length > 0) {
    if (subFiles.length > 1) {
      return { kind: "ambiguous", matchTier: "substring", query: q, candidates: subFiles.map((f) => ({ path: f.path, lines: f.lines, kind: f.kind })) }
    }
    return {
      kind: "file",
      file: subFiles[0],
      matchTier: "substring",
      otherCandidates: [],
      byPath,
      files,
    }
  }
  const subSyms = db.prepare("SELECT DISTINCT file, symbol FROM exports WHERE LOWER(symbol) LIKE ? LIMIT 12").all(`%${q.toLowerCase()}%`)
  const validSubSyms = subSyms.filter((r) => byPath.has(r.file))
  if (validSubSyms.length > 0) {
    const rankedFiles = sortCandidates([...new Map(validSubSyms.map((r) => [r.file, { ...byPath.get(r.file), _sym: r.symbol }])).values()], isProc)
    // 评审修正（2026-11-30）：与 3 级对齐 —— 同一符号的多个定义档同样是多候选，
    // 只要 rankedFiles 多于一个就拒绝展开，不再额外要求符号名也多于一个。
    if (rankedFiles.length > 1) {
      return { kind: "ambiguous", matchTier: "substring", query: q, candidates: rankedFiles.map((f) => ({ path: f.path, symbol: f._sym, lines: f.lines })) }
    }
    return {
      kind: "file",
      file: rankedFiles[0],
      matchedSymbol: rankedFiles[0]._sym,
      matchTier: "substring",
      otherCandidates: [],
      byPath,
      files,
    }
  }

  // 5. 文档候选面命中（`raw_refs.kind = 'doc-sym'`）：反引号里的标识符与点分属性路径
  // （`planningNextMoves` / `agent.planningNextMoves.enabled` …）。配置键、字段路径、常量名
  // 既不是导出符号也不是章节标题，前四级一律落空 —— 这条是它们唯一的检索面（设计 §4）。
  const docTokenHit = resolveByDocTokens(db, q, byPath, isProc)
  if (docTokenHit) return docTokenHit

  // 6. 文档章节标题（headings）与多词 token 综合检索（支持中文功能概念与空格分隔多关键词）
  const headingHit = resolveByHeadingsAndTokens(db, q, files, byPath, isProc)
  if (headingHit) return headingHit

  return { kind: "missing", query: q, candidates: [] }
}

const QUERY_SPLIT_RE = /[\s,，、;；:：/|()（）\[\]【】《》「」"'`]+/
const CJK_4PLUS_RE = /^[\u4e00-\u9fff]{4,}$/

/**
 * 文档候选面（`raw_refs.kind = 'doc-sym'`）按词形命中：反引号里的标识符与点分属性路径。
 *
 * 它服务的正是「配置键 / 字段路径查不到」这个缺口 —— `planningNextMoves` 既不是导出符号（`exports`）
 * 也不是章节标题（`headings`），前几级必然落空。候选行在构建时已由 `parseMarkdownDoc` 从反引号抽取
 * 并落库（`store.mjs`），本支只负责把它变成「哪个档在谈这个词」。
 *
 * 只认 `.` 分段边界：`raw = q` ∥ `q.…` ∥ `….q` ∥ `….q.…`。**不做无限子串** —— 「含这个子串」会把
 * `planningNextMovesXyz` 也算命中，那等于把拼写错误当成答案交付。
 *
 * 命中多个文档时沿用全局 `sortCandidates`（设计档 > 需求档 > 标准 > 其他，同级取更短路径），
 * 不另行发明一套排序。
 */
function resolveByDocTokens(db, q, byPath, isProc) {
  const qLow = q.toLowerCase()
  let rows = []
  try {
    rows = db.prepare(
      "SELECT file, line, raw FROM raw_refs WHERE kind = 'doc-sym' " +
      "AND (LOWER(raw) = ? OR LOWER(raw) LIKE ? || '.%' OR LOWER(raw) LIKE '%.' || ? OR LOWER(raw) LIKE '%.' || ? || '.%')",
    ).all(qLow, qLow, qLow, qLow)
  } catch {
    return null
  }
  if (rows.length === 0) return null

  // 同档多行取最早那行：提示里的行号要对得上人翻档第一眼看到的位置。
  const byFile = new Map()
  for (const r of rows) {
    const f = byPath.get(r.file)
    if (!f || isNonAuthDocPath(f.path, isProc)) continue
    const cur = byFile.get(f.path)
    if (!cur || r.line < cur.line) byFile.set(f.path, { file: f, line: r.line, raw: r.raw })
  }
  const ranked = sortCandidates([...byFile.values()].map((x) => x.file), isProc)
  if (ranked.length === 0) return null

  const top = ranked[0]
  const topHit = byFile.get(top.path)
  return {
    kind: "file",
    file: top,
    matchTier: "doctoken",
    matchedDocToken: topHit ? { token: topHit.raw, line: topHit.line } : undefined,
    otherCandidates: ranked.slice(1, 6).map((f) => ({
      path: f.path,
      lines: f.lines,
      symbol: byFile.get(f.path)?.raw,
    })),
    byPath,
    files: [...byPath.values()],
  }
}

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

function resolveByHeadingsAndTokens(db, q, files, byPath, isProc) {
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

  // 6a. 扫描文档标题表 headings（排除过程档与测试文档）
  let headingRows = []
  try {
    headingRows = db.prepare("SELECT file, title, level, line FROM headings").all()
  } catch {
    headingRows = []
  }
  for (const row of headingRows) {
    const f = byPath.get(row.file)
    if (!f || isNonAuthDocPath(f.path, isProc)) continue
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

  // 6b. 多词查询时补查路径与导出符号（单个词已由第 4 级覆盖）
  if (tokens.length >= 2) {
    for (const f of files) {
      if (isProc(f.path)) continue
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
      if (!f || isProc(f.path)) continue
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
      const cr = candidateRank(a.file, isProc) - candidateRank(b.file, isProc)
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
