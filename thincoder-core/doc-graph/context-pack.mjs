/**
 * doc-graph/context-pack.mjs — 「动笔前必读上下文包」的拼装（源码向 + 文档向两支）。
 *
 * 只做一件事：给定一个已解析的目标档 + 一个已打开的 db，按四层静态边拼出必读清单并排版。
 * 取库、开库、关库、判定过程档都在调用方 —— 本档不 import 任何带 `node:sqlite` 的模块，
 * 端壳静态闭包因此可以安全地静态引它（W8 契约②）。
 *
 * 两个关键取舍留在这里，不要挪到别处：
 *  - `expandPairedAuthoritativeDocs` 把「1 跳 doc-cites 引用的需求/设计档」只作参考（`direct: false`），
 *    不进强制 readingPack，也不许借引用加分反超直接归属档；
 *  - 未被任何档直接点名的源码，回溯 1 跳上游调用方所属文档补齐上下文，否则必读包会空；
 *    同时用模块同源亲和给「碰巧被一个大综合文档提到一次」的档降权。
 */
import { basename, dirname } from "node:path"

import { fmtItem, truncNote } from "./format.mjs"
import { docLocation, sameDocDomain } from "./output-annotations.mjs"
import { docPriorityRank, isNonAuthDocPath } from "./target-resolve.mjs"

const slash = (p) => String(p ?? "").replace(/\\/g, "/")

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

function callerPriorityRank(relPath) {
  const low = slash(relPath).toLowerCase()
  if (/(?:^|\/)(?:bench|benchmarks|examples?|demos?|fixtures?)\//.test(low)) return 2
  if (/(?:^|\/)scripts\//.test(low)) return 1
  return 0
}

/** 根据已命中的设计/需求档，顺手拉出同主题配对的需求档或设计档（如 design/X.md ↔ requirements/X.md）；1 跳 doc-cites 仅作信息参考，不进入强制 readingPack 也不反超直接归属档。 */
function expandPairedAuthoritativeDocs(db, seedDocs, byPath, isProc) {
  const scored = new Map() // docPath -> { score, reasons: Set, direct: boolean, weak: boolean }
  for (const [p, meta] of seedDocs.entries()) {
    if (isNonAuthDocPath(p, isProc) || !byPath.has(p)) continue
    scored.set(p, {
      score: meta.score,
      reasons: new Set(meta.reasons),
      direct: meta.direct !== false,
      weak: Boolean(meta.weak),
    })
  }
  const addDirect = (p, score, reason) => {
    if (isNonAuthDocPath(p, isProc) || !byPath.has(p)) return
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
    if (isNonAuthDocPath(p, isProc) || !byPath.has(p)) return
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

export function buildCodeContextPack(db, target, byPath, matchedSymbol, isProc) {
  // 1. 所属需求与设计档（排除批档/过程档与 test/**/*.md 测试追踪矩阵）
  const docSeed = new Map()
  const addDocSeed = (p, score, reason, { isDirectCover = false } = {}) => {
    if (isNonAuthDocPath(p, isProc) || !byPath.has(p)) return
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
    "SELECT src, group_concat(NULLIF(symbol, ''), ',') AS detail FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok' GROUP BY src",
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
    const up2 = db.prepare("SELECT src, group_concat(NULLIF(symbol, ''), ',') AS detail FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok' GROUP BY src").all(c1.path)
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
  const allDocs = expandPairedAuthoritativeDocs(db, docSeed, byPath, isProc)
  const directDocs = allDocs.filter((d) => d.direct)
  const directDocsAll = directDocs.length
  const citedDocs = allDocs.filter((d) => !d.direct).slice(0, Math.max(0, Math.min(2, 6 - directDocs.length)))
  const docs = [...directDocs.slice(0, 6), ...citedDocs].slice(0, 6)

  // 3. 直接下游依赖（我调用谁）
  const outbound = db.prepare(
    "SELECT dst, group_concat(NULLIF(symbol, ''), ',') AS detail FROM edges WHERE src = ? AND kind = 'imports' AND state = 'ok' GROUP BY dst",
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
    const peerEdges = db.prepare("SELECT DISTINCT dst FROM edges WHERE src = ? AND kind = 'imports' AND state = 'ok'").all(orch.path)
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
      const cTests = db.prepare("SELECT DISTINCT src FROM edges WHERE dst = ? AND kind = 'imports' AND state = 'ok'").all(c1.path)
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
    ...(docs.length > 0
      ? [
          ...docs.map((d) => fmtItem(d, d.reason)),
          ...truncNote(directDocsAll, docs.length, "所属文档尚有"),
        ]
      : ["  - （未检测到直接覆盖本文件的需求/设计档；建议用 doc_search 或 manifest 复核）"]),
    "",
    "2. 上游调用方（谁调用本文件）：",
    ...(callers1.length > 0
      ? [
          ...callers1.slice(0, 8).map((c) => fmtItem(c, c.detail ? `imports: ${c.detail}` : "direct import")),
          ...callers2.slice(0, 4).map((c) => fmtItem(c, `2跳上游 via ${basename(c.via)}`)),
          ...truncNote(callers1.length, Math.min(8, callers1.length), "1跳上游尚有"),
          ...truncNote(callers2.length, Math.min(4, callers2.length), "2跳上游尚有"),
        ]
      : ["  - （无仓内直接上游导入方——可能是入口文件或动态加载点）"]),
    "",
    "3. 同级兄弟/共享编排模块（防另起炉灶，核对同类既有实现）：",
    ...(siblings.length > 0
      ? [
          ...siblings.map((s) => fmtItem(s, `同由 ${[...s.via].slice(0, 2).join(" / ")} 编排`)),
          ...truncNote(siblingScores.size, siblings.length, "同级兄弟尚有"),
        ]
      : ["  - （无）"]),
    "",
    "4. 直接下游依赖（本文件调用谁）：",
    ...(deps.length > 0
      ? [
          ...deps.slice(0, 10).map((d) => fmtItem(d, d.detail ? `imports: ${d.detail}` : "")),
          ...truncNote(deps.length, Math.min(10, deps.length), "下游依赖尚有"),
        ]
      : ["  - （无仓内相对依赖）"]),
    "",
    "5. 关联测试（改后定向验收）：",
    ...(tests.length > 0
      ? [
          ...tests.slice(0, 8).map((t) => fmtItem(t, t.via ? `测上游 ${t.via}` : "直接导入本文件")),
          ...truncNote(tests.length, Math.min(8, tests.length), "关联测试尚有"),
        ]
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

export function buildDocContextPack(db, target, byPath, isProc) {
  const pairedAll = expandPairedAuthoritativeDocs(db, new Map([[target.path, { score: 10, reasons: new Set(["本档"]) }]]), byPath, isProc)
    .filter((d) => d.path !== target.path)
  const paired = pairedAll.slice(0, 6)
  const citedByAll = db.prepare("SELECT src, line FROM edges WHERE dst = ? AND kind = 'doc-cites' AND state = 'ok'").all(target.path)
    .filter((r) => !isProc(r.src) && byPath.has(r.src))
  const citedBy = citedByAll.slice(0, 8)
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
  const coveredCodeAll = [...codeMap.values()].sort((a, b) => a.path.localeCompare(b.path))
  const coveredCode = coveredCodeAll.slice(0, 12)
  const missing = db.prepare("SELECT dst, line FROM edges WHERE src = ? AND state = 'missing'").all(target.path)

  const readingPack = [{ path: target.path, lines: target.lines, role: "doc" }]
  for (const d of paired.filter((x) => x.direct).slice(0, 2)) readingPack.push({ path: d.path, lines: d.lines, role: "doc" })
  for (const c of coveredCode.filter((x) => x.kind === "code").slice(0, 4)) readingPack.push({ path: c.path, lines: c.lines, role: "target" })

  const targetLocation = docLocation(target.path)
  const hasCrossDomain = pairedAll.some((d) => !sameDocDomain(target.path, d.path))
  const sameDomain = paired.filter((d) => sameDocDomain(target.path, d.path))
  const crossDomain = paired.filter((d) => !sameDocDomain(target.path, d.path))
  const pairedLines = !hasCrossDomain
    ? paired.map((d) => fmtItem(d, d.reason))
    : [
        ...(sameDomain.length > 0 ? [`  同域 ${targetLocation.root} · ${targetLocation.domain}（${sameDomain.length} 档）：`, ...sameDomain.map((d) => fmtItem(d, d.reason))] : []),
        ...(crossDomain.length > 0 ? [`  跨域（${crossDomain.length} 档）：`, ...crossDomain.map((d) => fmtItem(d, d.reason))] : []),
      ]

  const lines = [
    `[Context Pack · Doc] ${target.path} (${target.lines} 行)`,
    `引用面总览：配对 ${pairedAll.length} · 被引 ${citedByAll.length} · 覆盖源码 ${coveredCodeAll.length} · 断链 ${missing.length}`,
    "",
    "1. 配对/关联文档：",
    ...(paired.length > 0
      ? [
          ...pairedLines,
          ...truncNote(pairedAll.length, paired.length, "配对文档尚有"),
        ]
      : ["  - （无）"]),
    "",
    "2. 被谁引用（非过程档）：",
    ...(citedBy.length > 0
      ? [
          ...citedBy.map((r) => fmtItem({ path: r.src, lines: byPath.get(r.src)?.lines ?? 0 }, `L${r.line}`)),
          ...truncNote(citedByAll.length, citedBy.length, "被引尚有"),
        ]
      : ["  - （无）"]),
    "",
    "3. 对应源码与测试：",
    ...(coveredCode.length > 0
      ? [
          ...coveredCode.map((c) => fmtItem(c, [...c.tags].slice(0, 3).join(", "))),
          ...truncNote(coveredCodeAll.length, coveredCode.length, "覆盖源码尚有"),
        ]
      : ["  - （未检测到直接映射的源码文件）"]),
    ...(missing.length > 0 ? ["", "4. 文档内疑似断链：", ...missing.slice(0, 8).map((m) => `  - ${m.dst} (L${m.line} · missing)`), ...truncNote(missing.length, Math.min(8, missing.length), "断链尚有")] : []),
  ]
  return { ok: true, target: target.path, targetInfo: target, docs: paired, coveredCode, readingPack, text: lines.join("\n") }
}
