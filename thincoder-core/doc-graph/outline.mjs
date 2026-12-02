/**
 * doc-graph/outline.mjs — 批量文档章节大纲 / 按标题抽节 / 文件顶层结构大纲（收编自原 `peek` 精华）。
 *
 * 定位：
 * - Markdown 文档：毫秒级批量输出 H1–H4 目录树 + 表格头 + 导语，或带 `query` 时按节标题抽取原文（不烧整档 read token）；
 * - 源码文件：输出文件头注 + 顶层声明/导出签名清单（附总行数，明确不切函数体碎片——看实现请用 `read` 整档读入）。
 *
 * 零 `node:sqlite`、零第三方依赖，可被 `repo_graph(action="outline")` 直接调用。
 */
import { readFile, readdir, stat } from "node:fs/promises"
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path"
import {
  truncate,
  firstAbsoluteGlobPattern,
  absoluteGlobRejection,
  looksLikeGlob,
  splitGlobPatterns,
  compileGlobMatchers,
  normalizeEOL,
} from "../tools/shared.mjs"
import { SKIP_DIRS } from "../skip-dirs.mjs"
import { isProcessDocPath, docLayerName, processDocsReport } from "../tools/process-doc-mark.mjs"

const MAX_FILE_BYTES = 2_000_000
const DEFAULT_PER_FILE_CHARS = 4500

const MARKDOWN_EXTS = new Set([".md", ".mdx", ".markdown"])
const CODE_EXTS = new Set([
  ".mjs", ".cjs", ".js", ".jsx", ".ts", ".tsx", ".mts", ".cts",
  ".py", ".pyi", ".cs", ".java", ".kt", ".go", ".rs", ".c", ".h", ".cpp", ".hpp",
  ".rb", ".php", ".sh", ".ps1",
])

async function* walkFiles(dir, rel = "") {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    if (e.isSymbolicLink()) continue
    if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue
    const relPath = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) yield* walkFiles(join(dir, e.name), relPath)
    else yield relPath
  }
}

function parseMarkdownSections(lines) {
  const sections = []
  let fence = null
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const fm = line.match(/^\s*(`{3,}|~{3,})/)
    if (fm) {
      if (!fence) fence = fm[1][0]
      else if (line.trimStart().startsWith(fence.repeat(3))) fence = null
      continue
    }
    if (fence) continue
    const hm = line.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/)
    if (!hm) continue
    sections.push({ level: hm[1].length, title: hm[2].trim(), startIdx: i, endIdx: lines.length })
  }
  for (let i = 0; i < sections.length; i++) {
    sections[i].nextHeadingIdx = i + 1 < sections.length ? sections[i + 1].startIdx : lines.length
    let end = lines.length
    for (let j = i + 1; j < sections.length; j++) {
      if (sections[j].level <= sections[i].level) {
        end = sections[j].startIdx
        break
      }
    }
    sections[i].endIdx = end
  }
  return sections
}

/** 提取 Markdown 紧凑大纲（支持 `maxLevel` 1–4 与批量紧凑模式 `compact`）。 */
export function outlineMarkdown(content, { maxHeadings = 45, maxLevel = 4, compact = false } = {}) {
  const lines = normalizeEOL(content).split("\n")
  const allSections = parseMarkdownSections(lines)
  const sections = allSections.filter((s) => s.level <= maxLevel)
  const out = []

  if (!compact) {
    const metaLimit = allSections.length > 0 ? Math.min(allSections[0].startIdx, 8) : Math.min(lines.length, 8)
    for (let i = 0; i < metaLimit; i++) {
      const t = lines[i].trim()
      if (t && (t.startsWith(">") || /^(status|状态|版本|aliases|owner|权威)/i.test(t))) {
        out.push(`  ${t.slice(0, 140)}`)
      }
    }
  }

  if (sections.length === 0) {
    const preview = lines.map((l) => l.trim()).filter(Boolean).slice(0, compact ? 2 : 4).join(" / ").slice(0, compact ? 100 : 220)
    out.push(`  (${lines.length} lines, no headings)${preview ? ` — ${preview}` : ""}`)
    return out.join("\n")
  }

  const shown = sections.slice(0, maxHeadings)
  for (const s of shown) {
    const spanLines = s.endIdx - s.startIdx
    const indent = "  ".repeat(s.level - 1)
    if (compact) {
      out.push(`${indent}${"#".repeat(s.level)} ${s.title} (${spanLines}L)`)
      continue
    }
    const bodyStart = s.startIdx + 1
    const bodyEnd = s.nextHeadingIdx
    let lead = ""
    let tableHeader = ""
    let inCode = false
    for (let i = bodyStart; i < bodyEnd; i++) {
      const t = lines[i].trim()
      if (!t) continue
      if (t.startsWith("```") || t.startsWith("~~~")) { inCode = !inCode; continue }
      if (inCode) continue
      if (!tableHeader && t.startsWith("|") && t.endsWith("|") && !/^\|[\s:-]+\|$/.test(t)) {
        tableHeader = t.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()).filter(Boolean).slice(0, 6).join(" | ")
        continue
      }
      if (!lead && !t.startsWith("|") && !t.startsWith("---")) {
        lead = t.replace(/^[-*>\s]+/, "").slice(0, 100)
      }
      if (lead && tableHeader) break
    }
    const meta = [`${spanLines}L`]
    if (tableHeader) meta.push(`table: ${tableHeader}`)
    const suffix = lead ? ` — ${lead}` : ""
    out.push(`${indent}${"#".repeat(s.level)} ${s.title} (${meta.join("; ")})${suffix}`)
  }
  if (sections.length > maxHeadings) {
    out.push(`  ... (+${sections.length - maxHeadings} more headings)`)
  }
  return out.join("\n")
}

/** 按标题关键词从 Markdown 中精准抽取匹配章节原文（不重抽子节）。 */
export function extractMarkdownSections(content, query, { maxChars = DEFAULT_PER_FILE_CHARS } = {}) {
  const terms = String(query ?? "").split(/[,|]/).map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (terms.length === 0) return null
  const lines = normalizeEOL(content).split("\n")
  const sections = parseMarkdownSections(lines)
  const matched = []
  let coveredEnd = -1
  for (const s of sections) {
    const titleLc = s.title.toLowerCase()
    if (!terms.some((t) => titleLc.includes(t))) continue
    if (s.startIdx < coveredEnd) continue
    coveredEnd = s.endIdx
    const block = lines.slice(s.startIdx, s.endIdx).join("\n").trimEnd()
    matched.push(block)
  }
  if (matched.length === 0) return null
  const joined = matched.join("\n\n")
  return joined.length > maxChars ? `${joined.slice(0, maxChars)}\n... (truncated, ${joined.length} chars total)` : joined
}

const CODE_SYMBOL_PATTERNS = [
  { re: /^(export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*).*)/, nameIdx: 2 },
  { re: /^((?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)\s*\(.*)/, nameIdx: 2 },
  { re: /^(class\s+([A-Za-z_$][\w$]*).*)/, nameIdx: 2 },
  { re: /^((?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(.*)/, nameIdx: 2 },
  { re: /^(func\s+(?:\([^)]+\)\s*)?([A-Za-z_]\w*)\s*\(.*)/, nameIdx: 2 },
  { re: /^(type\s+([A-Za-z_]\w*)\s+(?:struct|interface)\b.*)/, nameIdx: 2 },
  { re: /^((?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:fn|struct|enum|trait|type)\s+([A-Za-z_]\w*).*)/, nameIdx: 2 },
  { re: /^(\s*(?:public|internal|protected|private)\s+(?:static\s+|abstract\s+|sealed\s+|partial\s+|async\s+|virtual\s+|override\s+)*(?:class|interface|record|struct|enum|delegate\s+[\w.<>,[\]\s?]+|[\w<>[\]?.,\s]+)\s+([A-Za-z_]\w*)\s*(?:\(|[:{<]|$).*)/, nameIdx: 2 },
]

/** 提取源码文件顶层声明签名大纲（仅大纲不切函数体，引导用 `read` 整档读实现）。 */
export function outlineCode(content, { maxSymbols = 50 } = {}) {
  const lines = normalizeEOL(content).split("\n")
  const out = []
  for (let i = 0; i < Math.min(lines.length, 12); i++) {
    const t = lines[i].trim()
    if (!t || t === "/**" || t === "/*" || t === "*/") continue
    if (t.startsWith("//") || t.startsWith("*") || t.startsWith("#!")) {
      const cleaned = t.replace(/^(\/\/|\*|#!)\s*/, "").trim()
      if (cleaned && !cleaned.startsWith("/usr/bin/env")) {
        out.push(`  // ${cleaned.slice(0, 140)}`)
        break
      }
    } else {
      break
    }
  }
  const found = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim() || /^\s*(\/\/|\/\*|\*|#)/.test(line)) continue
    for (const { re, nameIdx } of CODE_SYMBOL_PATTERNS) {
      const m = line.match(re)
      if (m) {
        found.push({ name: m[nameIdx], lineIdx: i, signature: m[1].trim().replace(/\s*\{\s*$/, "").slice(0, 120) })
        break
      }
    }
  }
  if (found.length === 0) {
    out.push(`  (${lines.length} lines, no top-level symbols matched)`)
    return out.join("\n")
  }
  for (const s of found.slice(0, maxSymbols)) {
    out.push(`  L${s.lineIdx + 1}: ${s.signature}`)
  }
  if (found.length > maxSymbols) {
    out.push(`  ... (+${found.length - maxSymbols} more symbols)`)
  }
  return out.join("\n")
}

function resolvePathInRoot(root, p) {
  const s = String(p ?? "").trim()
  if (!s) return resolve(root)
  return isAbsolute(s) ? resolve(s) : resolve(root, s)
}

/**
 * 动作 `outline`：批量文档章节树 / 按标题抽节 / 源码顶层签名大纲。
 * - 传 `paths`（数组）或 `glob`（模式）时批量扫描；若未传 `paths`/`glob` 但传了 `query` 且其为盘上路径/目录，则自动把 `query` 作为目标路径；
 * - 当同时传了 `paths`/`glob` 且传了 `query` 时，对 Markdown 按章节标题精准抽取原文（类似原 `peek(mode="sections")`）。
 */
export async function queryOutline(root, { paths, glob, query = "", depth, includeProcessDocs = false } = {}) {
  const absRoot = resolve(String(root ?? "."))
  // 归属判据 = 包含关系：本根只报本根**之下**的档。绝对形、`../` 逃逸形与指向根外的目录目标都经此收敛 ——
  // 父工作区扇出时同一个绝对档只有包含它的那个子仓收得进，其余子仓自然空仓过滤；显示形也就永不出现 `../`。
  const rootKey = process.platform === "win32" ? absRoot.toLowerCase() : absRoot
  const rootPrefix = rootKey.endsWith(sep) ? rootKey : `${rootKey}${sep}`
  const underRoot = (abs) => {
    const k = process.platform === "win32" ? String(abs).toLowerCase() : String(abs)
    return k === rootKey || k.startsWith(rootPrefix)
  }
  const procCache = new Map()
  const layerCache = new Map()
  const targets = []
  const seen = new Set()
  let excluded = 0
  let includedProc = 0

  const isProc = (abs, display) =>
    isProcessDocPath(abs, procCache) || /(^|\/)(docs\/batches\/|batches\/|_archive\/|CHANGELOG\.md$)/i.test(display)

  const addFile = (abs, display, explicit = false) => {
    if (!underRoot(abs)) return
    const key = process.platform === "win32" ? abs.toLowerCase() : abs
    if (seen.has(key)) return
    seen.add(key)
    const proc = isProc(abs, display)
    if (!explicit && !includeProcessDocs && proc) {
      excluded += 1
      return
    }
    if (proc && includeProcessDocs) includedProc += 1
    targets.push({ abs, display })
  }

  let effectivePaths = Array.isArray(paths) ? paths.filter((p) => typeof p === "string" && p.trim()) : []
  let sectionQuery = typeof query === "string" ? query.trim() : ""

  // 便捷路由：未传 paths 与 glob 时，允许直接用 query 传文件/目录路径（或 glob 模式）
  let effectiveGlob = typeof glob === "string" ? glob.trim() : ""
  if (effectivePaths.length === 0 && !effectiveGlob && sectionQuery) {
    if (looksLikeGlob(sectionQuery)) {
      effectiveGlob = sectionQuery
      sectionQuery = ""
    } else {
      const candAbs = resolvePathInRoot(absRoot, sectionQuery)
      const st = await stat(candAbs).catch(() => null)
      if (st) {
        effectivePaths = [sectionQuery]
        sectionQuery = ""
      }
    }
  }

  if (effectivePaths.length === 0 && !effectiveGlob) {
    throw new Error("repo_graph(outline)：请提供 `glob`（如 `docs/core/design/*.md`）、`paths`（文件/目录数组）或指向文件/目录的 `query`")
  }

  for (const p of effectivePaths) {
    const abs = resolvePathInRoot(absRoot, p)
    const st = await stat(abs).catch(() => null)
    if (!st) continue
    if (st.isDirectory()) {
      for await (const rel of walkFiles(abs)) {
        const childAbs = join(abs, rel)
        addFile(childAbs, relative(absRoot, childAbs).replace(/\\/g, "/"), false)
      }
    } else if (st.isFile()) {
      addFile(abs, relative(absRoot, abs).replace(/\\/g, "/") || p, true)
    }
  }

  if (effectiveGlob) {
    const parts = splitGlobPatterns(effectiveGlob)
    if (parts.length === 0) throw new Error(`repo_graph(outline)：非法 glob：${effectiveGlob}`)
    // glob 匹配的是根内 rel 路径：绝对模式永远匹配不上任何 rel，只会静默零匹配 —— 明确拒绝，不把「用错了」说成「没有」。
    const absPart = firstAbsoluteGlobPattern(effectiveGlob)
    if (absPart) throw absoluteGlobRejection(absPart)
    let match
    try {
      match = compileGlobMatchers(parts).test
    } catch (e) {
      throw new Error(`repo_graph(outline)：非法 glob "${effectiveGlob}"：${e.message}`)
    }
    for await (const rel of walkFiles(absRoot)) {
      if (!match(rel)) continue
      addFile(join(absRoot, rel), rel, false)
    }
  }

  if (targets.length === 0) {
    if (excluded > 0) {
      return `[Outline] 未匹配到任何可判文件：匹配 ${excluded} 档，均为过程档并已默认过滤；传 includeProcessDocs=true 可取回。`
    }
    return "[Outline] 未匹配到任何文件。"
  }

  // 标题层级与紧凑度：显式传 depth (1–4) 时按指定深度；否则按扫描档数自适应防爆上下文
  const explicitDepth = Number.isFinite(Number(depth)) && Number(depth) >= 1
    ? Math.max(1, Math.min(4, Math.floor(Number(depth))))
    : null
  const mdMaxLevel = explicitDepth ?? (targets.length <= 5 ? 4 : 2)
  const mdCompact = explicitDepth !== null ? (explicitDepth <= 2 && targets.length > 12) : targets.length > 15
  const mdMaxHeadings = mdCompact ? 18 : (targets.length > 5 ? 25 : 45)

  const blocks = []
  let hitCount = 0
  let skippedBinary = 0
  for (const t of targets) {
    const st = await stat(t.abs).catch(() => null)
    if (!st || st.size > MAX_FILE_BYTES) continue
    let buf
    try { buf = await readFile(t.abs) } catch { continue }
    if (buf.subarray(0, 512).includes(0)) { skippedBinary++; continue }
    const content = buf.toString("utf8")
    const ext = extname(t.display).toLowerCase()
    const isMd = MARKDOWN_EXTS.has(ext)
    const lineCount = normalizeEOL(content).split("\n").length
    const layer = docLayerName(t.abs, layerCache)
    const tag = layer && layer !== "unlayered" ? ` [${layer}]` : ""

    let body = null
    if (sectionQuery) {
      if (isMd) body = extractMarkdownSections(content, sectionQuery)
      else continue
    } else if (isMd) {
      body = outlineMarkdown(content, { maxLevel: mdMaxLevel, compact: mdCompact, maxHeadings: mdMaxHeadings })
    } else if (CODE_EXTS.has(ext)) {
      body = outlineCode(content, { maxSymbols: targets.length > 15 ? 20 : 50 })
    } else {
      const head = normalizeEOL(content).split("\n").slice(0, 6).map((l) => `  ${l.slice(0, 120)}`).join("\n")
      body = `  (${lineCount} lines)\n${head}`
    }

    if (body) {
      hitCount++
      blocks.push(`=== ${t.display} (${lineCount} 行)${tag} ===\n${body}`)
    }
  }

  const modeLabel = sectionQuery ? `sections /${sectionQuery}/` : `outline · H1-H${mdMaxLevel}${mdCompact ? " 紧凑" : ""}`
  const metaParts = [`扫描 ${targets.length} 档`]
  if (sectionQuery) metaParts.push(`命中 ${hitCount} 档`)
  if (skippedBinary > 0) metaParts.push(`跳过 ${skippedBinary} 个二进制文件`)
  const procCount = includeProcessDocs ? includedProc : excluded
  if (procCount > 0) metaParts.push(processDocsReport(procCount, includeProcessDocs))

  const head = `[Outline · ${modeLabel}] ${metaParts.join(" · ")}`
  const foot = blocks.length > 0
    ? "\n\n提示：源码实现理解或修改请直接用 `read` 整档读入目标文件；查模块上下游依赖与所属文档用 `repo_graph(action=\"context\")`。"
    : ""
  return truncate(`${head}\n\n${blocks.join("\n\n") || "（无匹配内容）"}${foot}`)
}
