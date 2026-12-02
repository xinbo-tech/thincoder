/**
 * doc-graph.mjs — 项目知识图谱（Context Graph v2）入口门面：六动作 + 三个护栏接口 + Turn 0 预热。
 *
 * 机制单源 = `docs/core/design/REPO-GRAPH.md`；需求单源 = `docs/core/requirements/REPO-GRAPH.md`。
 * 工具面 = `agent-tools/doc-graph.mjs`（`repo_graph` 六动作：`context` / `impact` / `overview` / `outline` / `refs` / `symbol`，全只读、零手工 scan）。
 *
 * 四层确定性静态边（零向量猜测、零 80% 反引号噪音）：
 *  1. 代码 ↔ 代码（`imports`）：JS/TS/ESM/CJS/动态 import + Python + C# + Go + Rust 全仓依赖与导出表；
 *  2. 文档 ↔ 代码（`doc-covers` / `doc-symbol`）：真实路径引用 + 与仓内导出表求交集（<=3 处定义）的真符号边；
 *  3. 文档 ↔ 文档（`doc-cites`）：需求 ↔ 设计 ↔ 标准的互引与断链（`missing`）；
 *  4. 测试 ↔ 代码（`imports`）：全仓测试文件的导入边自动连到被测源码。
 *
 * 拆分后的分工（本档只留「入口」这一件事，不装自家实现）：
 *  - `doc-graph/roots.mjs`：查哪棵树（`resolveQueryRoot` / 子项目发现）；零 sqlite，被端壳静态引用；
 *  - `doc-graph/target-resolve.mjs`：六级目标解析（末两级为文档候选词与章节标题）与候选排序；
 *  - `doc-graph/context-pack.mjs`：必读包拼装；
 *  - `doc-graph/format.mjs`：输出排版与「截断必报数」口径；
 *  - `doc-graph/output-annotations.mjs`：文档分域、同域判断与唯一迁移候选（纯函数）；
 *  - `doc-graph/store.mjs`（动态）：库与同步，其下再分 `schema` / `walk` / `resolvers` / `edges`。
 *
 * W8 契约②：库面一律动态 import（`store.mjs` 与 `process-docs.mjs` 的静态闭包都达 `node:sqlite`），
 * 端壳静态闭包零命中 `node:sqlite`。本档静态引的五个子档都不碰 sqlite。
 */
import { existsSync } from "node:fs"
import { basename, dirname, isAbsolute, resolve, relative } from "node:path"

import { buildCodeContextPack, buildDocContextPack } from "./doc-graph/context-pack.mjs"
import { edgeLabel, fmtItem, formatAmbiguousNote, formatOtherCandidatesNote, pageNote, truncNote } from "./doc-graph/format.mjs"
import { buildDocDistribution, formatDocDistribution, uniqueMigrationCandidate } from "./doc-graph/output-annotations.mjs"
import { discoverSubProjects, resolveProjectRootForFile, resolveQueryRoot } from "./doc-graph/roots.mjs"
import { normKey, resolveTargetInDb } from "./doc-graph/target-resolve.mjs"

// 消费者（`advisor/run.mjs` 静态引、`rebuild-cmd.mjs`）的导入路径保持不变：判定逻辑住子档，
// 公开符号从这里再导出，拆分对它们是零改动。
export { discoverSubProjects, resolveProjectRootForFile, resolveQueryRoot } from "./doc-graph/roots.mjs"

const slash = (p) => String(p ?? "").replace(/\\/g, "/")

/** One external operation's per-root sync/db lease. Never shared across operations. */
export function createGraphLease(syncGraphImpl = null) {
  const entries = new Map()
  let syncGraph = syncGraphImpl
  return {
    async sync(root, options) {
      const absRoot = resolve(String(root))
      const key = normKey(absRoot)
      if (entries.has(key)) return entries.get(key)
      if (!syncGraph) ({ syncGraph } = await import("./doc-graph/store.mjs"))
      const result = syncGraph(absRoot, options)
      entries.set(key, result)
      return result
    },
    close() {
      for (const result of entries.values()) {
        try { result?.db?.close() } catch { /* graph cleanup cannot affect the answer */ }
      }
      entries.clear()
    },
  }
}

/**
 * 改进点 1（2026-11-30）：2–4 级解析命中多候选时，context / impact / refs 三入口共用的拒绝文。
 * 展开错候选的输出看起来完整、实际查错对象，比多一轮精确重查贵得多（需求 F4 契约修订）。
 */
function ambiguousText(action, query, resolved) {
  const top = resolved.candidates?.[0]
  const retry = top?.path
    ? `重查示例（按排序第 1 的候选，不是替你选）：repo_graph(action="${action}", query="${top.path}")`
    : "请传精确路径或精确符号名重查。"
  return [
    `repo_graph(${action})：${JSON.stringify(query)} 命中多个候选（匹配级别 ${resolved.matchTier}），未替你自动展开。`,
    formatAmbiguousNote(resolved.candidates),
    retry,
  ].join("\n")
}

/**
 * 动作 ① `context`：给定源码文件/符号/文档/关键词，返回「动笔前必读上下文包（Reading Pack）」。
 */
export async function queryContextPack(root, query, { maxColdFiles = 0, graphLease = null } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(context)：target 不存在：${absRoot}`)
  const { processDocPredicate } = await import("./doc-graph/process-docs.mjs")
  const isProc = processDocPredicate(absRoot)
  const ownLease = graphLease ? null : createGraphLease()
  const lease = graphLease ?? ownLease
  try {
    const { db, fileCount, skippedCold } = await lease.sync(absRoot, { maxColdFiles })
    // 冷仓跳过要把档数带出去：降级说明写「? files exceed 2500」等于没说（需求 F8「可见降级说明」）。
    if (skippedCold || !db) return { ok: false, skippedCold: true, fileCount, readingPack: [], text: "" }
    const resolved = resolveTargetInDb(db, query, isProc)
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
    if (resolved.kind === "ambiguous") {
      return { ok: false, ambiguous: true, readingPack: [], text: ambiguousText("context", query, resolved) }
    }

    const { file, byPath, matchedSymbol, matchedHeading, matchedDocToken, otherCandidates } = resolved
    const pack = file.kind === "doc"
      ? buildDocContextPack(db, file, byPath, isProc)
      : buildCodeContextPack(db, file, byPath, matchedSymbol, isProc)
    const notes = []
    if (matchedHeading) notes.push(`> 命中章节：${matchedHeading.title} (L${matchedHeading.line})`)
    // 候选词命中必须自报身份：它答的是「哪份文档谈到这个词」，**不是**「符号定义在这里」。
    // 两者混作一谈会让人拿文档当定义档去改代码。
    if (matchedDocToken) notes.push(`> 命中文档候选词：${matchedDocToken.token}（${file.path} L${matchedDocToken.line}）—— 这是反引号里的候选 token，不是符号定义档`)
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
    ownLease?.close()
  }
}

/**
 * 动作 ② `impact`：改签名、删文件、重构前的全仓 1–2 跳影响面分析（源码 + 文档 + 测试）。
 */
export async function queryImpact(root, query, { depth = 2 } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(impact)：target 不存在：${absRoot}`)
  const maxDepth = Math.max(1, Math.min(4, Number(depth) || 2))
  const { processDocPredicate } = await import("./doc-graph/process-docs.mjs")
  const isProc = processDocPredicate(absRoot)
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db } = syncGraph(absRoot)
  try {
    const resolved = resolveTargetInDb(db, query, isProc)
    if (resolved.kind === "ambiguous") return ambiguousText("impact", query, resolved)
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
        const rev = db.prepare(
          "SELECT src, kind, MAX(detail) AS detail, MIN(line) AS line, group_concat(NULLIF(symbol, ''), ',') AS symbols FROM edges WHERE dst = ? AND state = 'ok' GROUP BY src, kind",
        ).all(cur)
        for (const e of rev) {
          const sf = byPath.get(e.src)
          if (!sf) continue
          if (sf.kind === "doc") {
            if (!isProc(sf.path) && !impactedDocs.has(sf.path)) {
              impactedDocs.set(sf.path, { path: sf.path, lines: sf.lines, hop, via: basename(cur), kind: e.kind })
            }
            continue
          }
          if (visited.has(sf.path)) continue
          visited.add(sf.path)
          if (sf.kind === "test") impactedTests.push({ path: sf.path, lines: sf.lines, hop, via: basename(cur) })
          else {
            impactedCode.push({ path: sf.path, lines: sf.lines, hop, via: basename(cur), detail: e.symbols || e.detail })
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
        ? [
            ...impactedCode.slice(0, 25).map((c) => fmtItem(c, `第${c.hop}跳 ← ${c.via}${c.detail ? ` [${c.detail}]` : ""}`)),
            ...truncNote(impactedCode.length, Math.min(25, impactedCode.length), "受影响源码尚有"),
          ]
        : ["  - （无）"]),
      "",
      "受影响权威文档（同轮核对更新）：",
      ...(impactedDocs.size > 0
        ? [
            ...[...impactedDocs.values()].slice(0, 15).map((d) => fmtItem(d, `第${d.hop}跳 · ${d.kind} ← ${d.via}`)),
            ...truncNote(impactedDocs.size, Math.min(15, impactedDocs.size), "受影响文档尚有"),
          ]
        : ["  - （无）"]),
      "",
      "关联测试（改后定向跑）：",
      ...(impactedTests.length > 0
        ? [
            ...impactedTests.slice(0, 15).map((t) => fmtItem(t, `第${t.hop}跳 ← ${t.via}`)),
            ...truncNote(impactedTests.length, Math.min(15, impactedTests.length), "关联测试尚有"),
          ]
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
  const { processDocPredicate } = await import("./doc-graph/process-docs.mjs")
  const isProc = processDocPredicate(absRoot)
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db, skippedCold } = syncGraph(absRoot, { maxColdFiles })
  if (skippedCold || !db) return ""
  try {
    const files = db.prepare("SELECT path, kind, lang, lines FROM files").all()
    const codeFiles = files.filter((f) => f.kind === "code")
    if (compact && codeFiles.length === 0) return ""
    const testFiles = files.filter((f) => f.kind === "test")
    const docFiles = files.filter((f) => f.kind === "doc" && !isProc(f.path))
    const docDistribution = buildDocDistribution(docFiles)
    const langCounts = new Map()
    for (const f of codeFiles) langCounts.set(f.lang, (langCounts.get(f.lang) ?? 0) + 1)

    const impEdges = db.prepare("SELECT DISTINCT src, dst FROM edges WHERE kind = 'imports' AND state = 'ok'").all()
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

    // 改进点 3（2026-11-30）：目录级循环依赖检测 —— DFS 三色找环（方向 = 依赖方向 src→dst）。
    // 架构审计最便宜的高价值读数：环会随时间悄悄长出来，纯罗列依赖不会指出来。
    const WHITE = 0, GRAY = 1, BLACK = 2
    const color = new Map()
    const cycles = []
    const dfsPath = []
    const dfs = (node) => {
      color.set(node, GRAY)
      dfsPath.push(node)
      for (const nxt of [...(dirDeps.get(node) ?? [])].sort()) {
        const c = color.get(nxt) ?? WHITE
        if (c === WHITE) dfs(nxt)
        else if (c === GRAY) {
          const at = dfsPath.indexOf(nxt)
          if (at >= 0) cycles.push([...dfsPath.slice(at), nxt])
        }
      }
      dfsPath.pop()
      color.set(node, BLACK)
    }
    for (const d of [...dirDeps.keys()].sort()) {
      if ((color.get(d) ?? WHITE) === WHITE) dfs(d)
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
      ...formatDocDistribution(docDistribution),
      "",
      "Top Hub 源码文件（被导入最多）：",
      ...(hubs.length > 0 ? hubs.map((h) => fmtItem(h, `被 ${h.count} 档导入`)) : ["  - （无）"]),
      "",
      "目录级依赖（前 15 组）：",
      ...(dirDeps.size > 0
        ? [...dirDeps.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 15).map(([d, set]) => `  - ${d}/ → ${[...set].sort().slice(0, 6).join("/, ")}/`)
        : ["  - （无跨目录依赖）"]),
      "",
      "循环依赖（目录级）：",
      ...(cycles.length > 0
        ? [
            ...cycles.slice(0, 8).map((c) => `  - ⚠ ${c.join(" → ")}`),
            ...(cycles.length > 8 ? [`  - …（尚有 ${cycles.length - 8} 个环未列出，共 ${cycles.length} 个）`] : []),
          ]
        : ["  - 无（目录依赖有向无环 ✅）"]),
      "",
      "入口文件（无仓内上游导入）：",
      ...(entries.length > 0 ? entries.map((e) => fmtItem(e)) : ["  - （无）"]),
      "",
      "提示：对任意关注文件或符号调用 `repo_graph(action=\"context\", query=\"<路径或符号>\")` 即可拿完整必读上下文包。",
    ]
    if (compact) {
      return [
        `[Repo Overview] 源码 ${codeFiles.length} 档（${langSummary || "无"}）· 测试 ${testFiles.length} 档 · 权威文档 ${docFiles.length} 档`,
        ...formatDocDistribution(docDistribution, { compact: true }),
        ...(hubs.length > 0 ? ["Top Hub：" + hubs.slice(0, 8).map((h) => `${h.path} (${h.count})`).join(", ")] : []),
        ...(dirDeps.size > 0 ? ["目录依赖：" + [...dirDeps.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 8).map(([d, set]) => `${d}/→${[...set].sort().slice(0, 3).join("/")}`).join(" ; ")] : []),
        `循环依赖：${cycles.length === 0 ? "无 ✅" : cycles.slice(0, 3).map((c) => c.join("→")).join(" ; ") + (cycles.length > 3 ? `（共 ${cycles.length} 个）` : "")}`,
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
export async function queryRefs(root, query, { edgeType = "", offset = 0, pageSize = 40 } = {}) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(refs)：target 不存在：${absRoot}`)
  // 改进点 2（2026-11-30）：edgeType 按 kind 过滤 + offset 翻页 —— 大档出边几十条时逐页取全，
  // 不再「报了数却拿不到」。断链是 state 不是 kind，随输出行标注，不设 edgeType=missing。
  const LEGAL_EDGE_TYPES = ["imports", "code-cites", "doc-covers", "doc-cites", "doc-symbol"]
  const wantType = String(edgeType ?? "").trim()
  if (wantType && !LEGAL_EDGE_TYPES.includes(wantType)) {
    throw new Error(`repo_graph(refs)：edgeType 非法（${JSON.stringify(wantType)}）——取值 ∈ {${LEGAL_EDGE_TYPES.join(", ")}}`)
  }
  const pageOffset = Math.max(0, Math.floor(Number(offset) || 0))
  const pageSizeN = Math.max(10, Math.min(200, Math.floor(Number(pageSize) || 40)))
  const { processDocPredicate } = await import("./doc-graph/process-docs.mjs")
  const isProc = processDocPredicate(absRoot)
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db } = syncGraph(absRoot)
  try {
    const resolved = resolveTargetInDb(db, query, isProc)
    if (resolved.kind === "ambiguous") return ambiguousText("refs", query, resolved)
    if (resolved.kind !== "file") {
      return `repo_graph(refs)：未找到与 ${JSON.stringify(query)} 匹配的文件或导出符号。`
    }
    const { file, otherCandidates } = resolved
    const typeSql = wantType ? " AND kind = ?" : ""
    const typeArgs = wantType ? [file.path, wantType] : [file.path]
    const outEdges = db.prepare(`SELECT dst, kind, detail, line, state, symbol FROM edges WHERE src = ?${typeSql} ORDER BY kind, dst`).all(...typeArgs)
    const inEdges = db.prepare(`SELECT src, kind, detail, line, state, symbol FROM edges WHERE dst = ?${typeSql} ORDER BY kind, src`).all(...typeArgs)
    const docFiles = outEdges.some((e) => e.state === "missing")
      ? db.prepare("SELECT path, kind FROM files WHERE kind = 'doc'").all()
      : []
    const note = formatOtherCandidatesNote(otherCandidates)
    const nextHint = (label, list) =>
      list.length > pageOffset + pageSizeN
        ? `续读：offset=${pageOffset + pageSizeN}${wantType ? ` · edgeType=${wantType}` : ""}（${label}）`
        : ""

    const lines = [
      `[Refs] ${file.path} (${file.lines} 行 · 出边 ${outEdges.length} · 入边 ${inEdges.length}${wantType ? ` · edgeType=${wantType}` : ""}${pageOffset > 0 ? ` · offset=${pageOffset}` : ""})`,
      ...(note ? [note] : []),
      "",
      "被谁引用（入边）：",
      ...(inEdges.length === 0
        ? ["  - （无）"]
        : pageOffset >= inEdges.length
          ? [`  - （offset=${pageOffset} 超出入边总数 ${inEdges.length}，调小 offset 回看）`]
          : [
              ...inEdges.slice(pageOffset, pageOffset + pageSizeN).map((e) => `  - ${e.src} (L${e.line}) --${e.kind}--> 本档${edgeLabel(e)}${e.state === "missing" ? " · missing" : ""}`),
              ...pageNote(inEdges.length, Math.min(pageOffset + pageSizeN, inEdges.length), "入边尚有", nextHint("入边", inEdges)),
            ]),
      "",
      "本档引用了谁（出边）：",
      ...(outEdges.length === 0
        ? ["  - （无）"]
        : pageOffset >= outEdges.length
          ? [`  - （offset=${pageOffset} 超出出边总数 ${outEdges.length}，调小 offset 回看）`]
          : [
              ...outEdges.slice(pageOffset, pageOffset + pageSizeN).map((e) => {
                const candidate = e.state === "missing" ? uniqueMigrationCandidate(e.dst, docFiles) : ""
                return `  - 本档 (L${e.line}) --${e.kind}--> ${e.dst}${edgeLabel(e)}${e.state === "missing" ? " · [断链 missing]" : ""}${candidate ? ` · 疑似迁移候选：${candidate}` : ""}`
              }),
              ...pageNote(outEdges.length, Math.min(pageOffset + pageSizeN, outEdges.length), "出边尚有", nextHint("出边", outEdges)),
            ]),
    ]
    return lines.join("\n")
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

/**
 * 动作 ⑥ `symbol`：「谁定义了这个符号、谁在用它」——2026-11-29 与符号级边同批落地。
 *
 * 只查 `edges.symbol` 与 `exports.symbol` 两列（`detail` 是给人读的原文，不作符号查询面）：
 * P0-1 拆行后「谁用了符号 X」正是这条边的形状，而 `refs` 只答到「哪个档引用了哪个档」。
 *
 * 查不到时给子串候选而**不**把候选当成答案：近似名是另一个符号，拿它交付就是把拼写错误
 * 伪装成命中（业务门：前置条件不成立就报不成立，不自动建一条父记录）。
 */
export async function querySymbol(root, query) {
  const absRoot = resolve(String(root ?? "."))
  if (!existsSync(absRoot)) throw new Error(`repo_graph(symbol)：target 不存在：${absRoot}`)
  const name = String(query ?? "").trim()
  if (!name) throw new Error("repo_graph(symbol)：query 缺失 —— 传一个导出符号名（例如 pingParentChannel）")
  const { syncGraph } = await import("./doc-graph/store.mjs")
  const { db } = syncGraph(absRoot)
  try {
    const defs = db.prepare("SELECT file, symbol FROM exports WHERE symbol = ? ORDER BY file").all(name)
    const uses = db.prepare("SELECT src, kind, line, state, symbol FROM edges WHERE symbol = ? ORDER BY kind, src").all(name)
    if (defs.length === 0 && uses.length === 0) {
      const near = db.prepare("SELECT DISTINCT symbol FROM exports WHERE symbol LIKE ? ORDER BY symbol LIMIT 8").all(`%${name}%`)
      return [
        `[Symbol] ${name}：无命中（exports.symbol 与 edges.symbol 都没有这个符号，可能不是本仓导出符号，或拼写不同）。`,
        ...(near.length
          ? [`近似名（子串命中，**不是**同一符号，不当作答案）：${near.map((r) => r.symbol).join(" · ")}`, "确认拼写后再查一次；模糊命中的边不在这里列出，以免被读成「这个符号被这些档用着」。"]
          : ["近似名：无（exports 表里没有含该子串的符号）。"]),
      ].join("\n")
    }
    const importers = uses.filter((e) => e.kind === "imports")
    const docRefs = uses.filter((e) => e.kind.startsWith("doc-"))
    const others = uses.filter((e) => e.kind !== "imports" && !e.kind.startsWith("doc-"))
    const srcFiles = new Set(uses.map((e) => e.src))
    const lines = [
      `[Symbol] ${name}（定义 ${defs.length} 档 · 用到它的档 ${srcFiles.size} · 边 ${uses.length} 条）`,
      "",
      "定义（exports 表）：",
      ...(defs.length > 0 ? defs.slice(0, 20).map((d) => `  - ${d.file}`) : ["  - （未登记为导出符号 —— 只出现在边里）"]),
      ...truncNote(defs.length, Math.min(20, defs.length), "定义档尚有"),
      "",
      "谁在用它（源码导入）：",
      ...(importers.length > 0 ? importers.slice(0, 40).map((e) => `  - ${e.src} (L${e.line})${e.state === "missing" ? " · missing" : ""}`) : ["  - （无）"]),
      ...truncNote(importers.length, Math.min(40, importers.length), "导入方尚有"),
    ]
    if (docRefs.length > 0) {
      lines.push("", "哪些文档提到它：", ...docRefs.slice(0, 20).map((e) => `  - ${e.src} (L${e.line}) --${e.kind}-->`), ...truncNote(docRefs.length, Math.min(20, docRefs.length), "文档尚有"))
    }
    if (others.length > 0) {
      lines.push("", "其他边：", ...others.slice(0, 20).map((e) => `  - ${e.src} (L${e.line}) --${e.kind}--> ${e.dst}`), ...truncNote(others.length, Math.min(20, others.length), "其他边尚有"))
    }
    lines.push("", "改这个符号之前：先读上面每个定义档与导入方（`read` 整档），再用 `repo_graph(action=\"impact\", query=\"<定义档>\")` 看反向影响面。")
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
export async function getMissingReadingPack(root, { targetFiles = [], fullReadFiles = new Set(), pinnedPack = [], graphLease = null, diagnostics = null } = {}) {
  let ownLease = null
  // 诊断出流口（需求 F8「给出可见降级说明」）：`null` 这个返回值同时承担「确实没有关联面」与「图没用成」
  // 两种含义，关心原因的调用方据此分不清两者。传一个对象进来，这里只在**图不可用**时填它（一次同步两个答案，
  // 不让调用方为了问原因再同步一次）。
  const note = (patch) => { if (diagnostics && typeof diagnostics === "object") Object.assign(diagnostics, patch) }
  try {
    if (!root || !existsSync(root)) {
      note({ available: false, reason: "root-missing" })
      return null
    }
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
      const lease = graphLease ?? (ownLease = createGraphLease())
      let skipped = 0
      let coldFileCount = null
      for (const t of targets) {
        const subRoot = resolveProjectRootForFile(t, absRoot)
        const absT = isAbsolute(String(t)) ? resolve(String(t)) : resolve(absRoot, String(t))
        const relInSub = slash(relative(subRoot, absT))
        const q = relInSub && !relInSub.startsWith("..") ? relInSub : t
        const res = await queryContextPack(subRoot, q, { maxColdFiles: 2500, graphLease: lease })
        if (res?.skippedCold) { skipped++; coldFileCount = coldFileCount ?? res.fileCount ?? null; continue }
        if (res?.ok && Array.isArray(res.readingPack)) {
          for (const item of res.readingPack) add(item, subRoot)
        }
      }
      // 全部目标都因冷仓被跳过 ⇒ 图没用成；否则图能用，`null` 就是「确实没有关联面」。
      note(skipped >= targets.length
        ? { available: false, reason: "cold-skipped", fileCount: coldFileCount }
        : { available: true })
    }

    if (merged.size === 0) return null
    const items = [...merged.values()]
    const missingDocs = items.filter((x) => x.role === "doc").slice(0, 3)
    const missingTargets = items.filter((x) => x.role === "target").slice(0, 2)
    const missingCallers = items.filter((x) => x.role === "caller").slice(0, 3)
    const missingSiblings = items.filter((x) => x.role === "sibling").slice(0, 2)
    if (missingDocs.length + missingTargets.length + missingCallers.length + missingSiblings.length === 0) return null
    return { missingDocs, missingTargets, missingCallers, missingSiblings }
  } catch (error) {
    note({ available: false, reason: "error", message: error?.message || String(error) })
    return null
  } finally {
    ownLease?.close()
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
  const lease = createGraphLease()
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

    const matchedAbsPaths = []
    for (const projRoot of searchRoots) {
      if (matchedAbsPaths.length >= 2) break
      const { processDocPredicate } = await import("./doc-graph/process-docs.mjs")
      const isProc = processDocPredicate(projRoot)
      const { db, skippedCold } = await lease.sync(projRoot, { maxColdFiles: 2500 })
      if (skippedCold || !db) continue
      for (const q of candidates) {
        if (matchedAbsPaths.length >= 2) break
        const resolved = resolveTargetInDb(db, q, isProc)
        // Turn 0 仅采纳高置信度命中（exact / suffix / symbol），不采纳宽泛 substring / tokens
        if (resolved.kind === "file" && (resolved.matchTier === "exact" || resolved.matchTier === "suffix" || resolved.matchTier === "symbol") && resolved.file?.path) {
          const absHit = resolve(projRoot, resolved.file.path)
          if (!matchedAbsPaths.includes(absHit)) matchedAbsPaths.push(absHit)
        }
      }
    }
    if (matchedAbsPaths.length === 0) return null
    return await getMissingReadingPack(absRoot, { targetFiles: matchedAbsPaths, fullReadFiles, graphLease: lease })
  } catch {
    return null
  } finally {
    lease.close()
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
