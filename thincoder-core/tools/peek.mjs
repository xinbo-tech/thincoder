/**
 * tools/peek.mjs — Lightweight local batch structural inspection tool (`peek`).
 *
 * Pure local Node.js (~30–80ms, 0 LLM calls): extracts markdown outlines/sections
 * and code symbol outlines/definitions across multiple files so the main agent can
 * run fast Explore → Plan → Act → Verify micro-loops without spawning heavy
 * explore subagents just to scan file structure.
 */
import { readFile, readdir, stat } from "node:fs/promises"
import { extname, join, relative } from "node:path"
import {
  DESC,
  truncate,
  resolveInCwd,
  splitGlobPatterns,
  compileGlobMatchers,
  normalizeEOL,
} from "./shared.mjs"
import { SKIP_DIRS } from "../skip-dirs.mjs"
import { isProcessDocPath, docLayerName, processDocsReport } from "./process-doc-mark.mjs"

const INCLUDE_PROCESS_DOCS_DESC =
  "Include process-layer docs (batch records, archived material) — omitted = excluded by default; true = include them"

const DEFAULT_MAX_FILES = 30
const HARD_MAX_FILES = 80
const MAX_FILE_BYTES = 2_000_000
const DEFAULT_PER_FILE_CHARS = 4500

const MARKDOWN_EXTS = new Set([".md", ".mdx", ".markdown"])
const PYTHON_EXTS = new Set([".py", ".pyi"])
const CODE_EXTS = new Set([
  ".mjs", ".cjs", ".js", ".jsx", ".ts", ".tsx", ".mts", ".cts",
  ".py", ".pyi", ".cs", ".java", ".kt", ".go", ".rs", ".c", ".h", ".cpp", ".hpp",
  ".rb", ".php", ".sh", ".ps1",
])

/** Walk directory recursively while skipping SKIP_DIRS and symlinks. */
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

/** Parse markdown heading blocks while ignoring headings inside fenced code blocks. */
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

/** Extract compact markdown outline: top note + H1–H4 tree with line counts and brief lead. */
export function peekMarkdownOutline(content, { maxHeadings = 45 } = {}) {
  const lines = normalizeEOL(content).split("\n")
  const sections = parseMarkdownSections(lines)
  const out = []

  // Capture leading metadata / quote lines before first heading (or first 8 lines)
  const metaLimit = sections.length > 0 ? Math.min(sections[0].startIdx, 8) : Math.min(lines.length, 8)
  for (let i = 0; i < metaLimit; i++) {
    const t = lines[i].trim()
    if (t && (t.startsWith(">") || /^(status|状态|版本|aliases|owner|权威)/i.test(t))) {
      out.push(`  ${t.slice(0, 140)}`)
    }
  }

  if (sections.length === 0) {
    const preview = lines.map((l) => l.trim()).filter(Boolean).slice(0, 4).join(" / ").slice(0, 220)
    out.push(`  (${lines.length} lines, no headings)${preview ? ` — ${preview}` : ""}`)
    return out.join("\n")
  }

  const shown = sections.slice(0, maxHeadings)
  for (const s of shown) {
    const bodyStart = s.startIdx + 1
    const bodyEnd = s.nextHeadingIdx
    const spanLines = s.endIdx - s.startIdx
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
    const indent = "  ".repeat(s.level - 1)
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

/** Extract markdown sections matching query terms (case-insensitive substring match). */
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
    // Avoid duplicating child sections already included inside a matched parent section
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
  // JS / TS exports and top-level declarations
  { re: /^(export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*).*)/, nameIdx: 2 },
  { re: /^((?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)\s*\(.*)/, nameIdx: 2 },
  { re: /^(class\s+([A-Za-z_$][\w$]*).*)/, nameIdx: 2 },
  // Python
  { re: /^((?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(.*)/, nameIdx: 2 },
  // Go
  { re: /^(func\s+(?:\([^)]+\)\s*)?([A-Za-z_]\w*)\s*\(.*)/, nameIdx: 2 },
  { re: /^(type\s+([A-Za-z_]\w*)\s+(?:struct|interface)\b.*)/, nameIdx: 2 },
  // Rust
  { re: /^((?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:fn|struct|enum|trait|type)\s+([A-Za-z_]\w*).*)/, nameIdx: 2 },
  // C# / Java
  { re: /^(\s*(?:public|internal|protected|private)\s+(?:static\s+|abstract\s+|sealed\s+|partial\s+|async\s+|virtual\s+|override\s+)*(?:class|interface|record|struct|enum|[\w<>[\]?.,\s]+)\s+([A-Za-z_]\w*)\s*(?:\(|[:{<]|$).*)/, nameIdx: 2 },
]

function scanCodeSymbols(lines) {
  const found = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!line.trim() || /^\s*(\/\/|\/\*|\*|#)/.test(line)) continue
    for (const { re, nameIdx } of CODE_SYMBOL_PATTERNS) {
      const m = line.match(re)
      if (m) {
        const sig = m[1].trim().replace(/\s*\{\s*$/, "").slice(0, 120)
        found.push({ name: m[nameIdx], lineIdx: i, signature: sig })
        break
      }
    }
  }
  return found
}

/** Extract compact code outline: leading comment + exported/top-level declarations. */
export function peekCodeOutline(content, ext = ".mjs", { maxSymbols = 50 } = {}) {
  const lines = normalizeEOL(content).split("\n")
  const out = []

  // First meaningful header comment line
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

  const symbols = scanCodeSymbols(lines)
  if (symbols.length === 0) {
    out.push(`  (${lines.length} lines, no top-level symbols matched)`)
    return out.join("\n")
  }
  for (const s of symbols.slice(0, maxSymbols)) {
    out.push(`  L${s.lineIdx + 1}: ${s.signature}`)
  }
  if (symbols.length > maxSymbols) {
    out.push(`  ... (+${symbols.length - maxSymbols} more symbols)`)
  }
  return out.join("\n")
}

/** Extract definition bodies for matching code symbols. */
export function extractCodeSymbols(content, query, ext = ".mjs", { maxChars = DEFAULT_PER_FILE_CHARS, maxLinesPerSymbol = 80 } = {}) {
  const terms = String(query ?? "").split(/[,|\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (terms.length === 0) return null
  const lines = normalizeEOL(content).split("\n")
  const symbols = scanCodeSymbols(lines)
  const isPy = PYTHON_EXTS.has(ext.toLowerCase())
  const blocks = []

  for (const s of symbols) {
    const nameLc = s.name.toLowerCase()
    if (!terms.some((t) => nameLc === t || nameLc.includes(t))) continue
    const start = s.lineIdx
    let end = Math.min(lines.length, start + maxLinesPerSymbol)

    if (isPy) {
      const baseIndent = (lines[start].match(/^(\s*)/)?.[1] ?? "").length
      for (let i = start + 1; i < end; i++) {
        const l = lines[i]
        if (!l.trim()) continue
        const ind = (l.match(/^(\s*)/)?.[1] ?? "").length
        if (ind <= baseIndent) { end = i; break }
      }
    } else {
      let depth = 0
      let opened = false
      for (let i = start; i < end; i++) {
        for (const ch of lines[i]) {
          if (ch === "{") { depth++; opened = true }
          else if (ch === "}") { depth-- }
        }
        if (opened && depth <= 0) { end = i + 1; break }
        if (!opened && i > start && /;\s*$/.test(lines[i - 1])) { end = i; break }
      }
    }

    const body = lines.slice(start, end).map((l, idx) => `${start + idx + 1}\t${l}`).join("\n")
    blocks.push(body)
  }

  if (blocks.length === 0) return null
  const joined = blocks.join("\n---\n")
  return joined.length > maxChars ? `${joined.slice(0, maxChars)}\n... (truncated, ${joined.length} chars total)` : joined
}

/** Pure single-file dispatcher shared by peekTool and eval sandboxes. */
export function peekContent(relPath, content, { mode = "outline", query = "", maxChars = DEFAULT_PER_FILE_CHARS } = {}) {
  const ext = extname(relPath).toLowerCase()
  const isMd = MARKDOWN_EXTS.has(ext)
  if (mode === "sections") {
    if (!isMd) return null
    return extractMarkdownSections(content, query, { maxChars })
  }
  if (mode === "symbols") {
    if (isMd) return extractMarkdownSections(content, query, { maxChars })
    return extractCodeSymbols(content, query, ext, { maxChars })
  }
  if (isMd) return peekMarkdownOutline(content)
  if (CODE_EXTS.has(ext)) return peekCodeOutline(content, ext)
  const lines = normalizeEOL(content).split("\n")
  const head = lines.slice(0, 6).map((l) => `  ${l.slice(0, 120)}`).join("\n")
  return `  (${lines.length} lines)\n${head}`
}

async function collectTargets(args, ctx) {
  const includeProcessDocs = args.includeProcessDocs === true
  const maxFiles = Math.max(1, Math.min(Number(args.maxFiles) || DEFAULT_MAX_FILES, HARD_MAX_FILES))
  const procCache = new Map()
  const targets = []
  const seen = new Set()
  let excluded = 0

  const addFile = (abs, display, explicit = false) => {
    const key = process.platform === "win32" ? abs.toLowerCase() : abs
    if (seen.has(key)) return
    if (!explicit && !includeProcessDocs && isProcessDocPath(abs, procCache)) {
      excluded += 1
      return
    }
    seen.add(key)
    targets.push({ abs, display })
  }

  if (Array.isArray(args.paths) && args.paths.length > 0) {
    for (const p of args.paths) {
      if (targets.length >= maxFiles) break
      const abs = resolveInCwd(ctx, p)
      const st = await stat(abs).catch(() => null)
      if (!st) continue
      if (st.isDirectory()) {
        for await (const rel of walkFiles(abs)) {
          if (targets.length >= maxFiles) break
          addFile(join(abs, rel), relative(ctx.cwd, join(abs, rel)).replace(/\\/g, "/"), false)
        }
      } else if (st.isFile()) {
        addFile(abs, relative(ctx.cwd, abs).replace(/\\/g, "/") || p, true)
      }
    }
  }

  if (args.glob) {
    const base = resolveInCwd(ctx, args.path ?? ".")
    const st = await stat(base).catch(() => null)
    if (!st) return { error: `peek error: path not found: ${base}` }
    const parts = splitGlobPatterns(args.glob)
    if (parts.length === 0) return { error: "peek error: invalid glob pattern" }
    let match
    try {
      match = compileGlobMatchers(parts).test
    } catch (e) {
      return { error: `peek error: invalid glob "${args.glob}": ${e.message}` }
    }
    for await (const rel of walkFiles(base)) {
      if (targets.length >= maxFiles) break
      if (!match(rel)) continue
      const abs = join(base, rel)
      addFile(abs, relative(ctx.cwd, abs).replace(/\\/g, "/") || rel, false)
    }
  } else if ((!args.paths || args.paths.length === 0) && args.path) {
    const abs = resolveInCwd(ctx, args.path)
    const st = await stat(abs).catch(() => null)
    if (!st) return { error: `peek error: path not found: ${abs}` }
    if (st.isFile()) {
      addFile(abs, relative(ctx.cwd, abs).replace(/\\/g, "/") || args.path, true)
    } else if (st.isDirectory()) {
      for await (const rel of walkFiles(abs)) {
        if (targets.length >= maxFiles) break
        addFile(join(abs, rel), relative(ctx.cwd, join(abs, rel)).replace(/\\/g, "/"), false)
      }
    }
  }

  return { targets, excluded, includeProcessDocs, maxFiles }
}

export const peekTool = {
  name: "peek",
  description: DESC("peek"),
  parameters: {
    type: "object",
    properties: {
      paths: {
        type: "array",
        items: { type: "string" },
        description: "Explicit file or directory paths to inspect.",
      },
      glob: {
        type: "string",
        description: "Glob pattern for batch inspection (supports **, {a,b}, and space-separated !exclude).",
      },
      path: {
        type: "string",
        description: "Single file or base directory for glob (defaults to cwd).",
      },
      mode: {
        type: "string",
        enum: ["outline", "sections", "symbols"],
        description: "Inspection shape: defaults to structural summary; pick heading extraction for markdown bodies or definition extraction for code.",
      },
      query: {
        type: "string",
        description: "Comma-separated heading keywords (section mode) or symbol names (symbol mode). Required outside outline mode.",
      },
      maxFiles: {
        type: "integer",
        description: `Max files to inspect in one call (default ${DEFAULT_MAX_FILES}, cap ${HARD_MAX_FILES}).`,
      },
      includeProcessDocs: {
        type: "boolean",
        description: INCLUDE_PROCESS_DOCS_DESC,
      },
    },
  },
  readonly: true,
  async execute(args, ctx) {
    const mode = args.mode || "outline"
    if (mode !== "outline" && !String(args.query ?? "").trim()) {
      return `peek error: query is required when mode="${mode}".`
    }
    if (!args.glob && !args.path && (!Array.isArray(args.paths) || args.paths.length === 0)) {
      return "peek error: provide paths, glob, or path."
    }

    const collected = await collectTargets(args, ctx)
    if (collected.error) return collected.error
    const { targets, excluded, includeProcessDocs, maxFiles } = collected
    if (targets.length === 0) {
      return excluded > 0
        ? `(no matching files)\n${processDocsReport(excluded, includeProcessDocs)}`
        : "(no matching files)"
    }

    const layerCache = new Map()
    const blocks = []
    let matchedCount = 0
    for (const { abs, display } of targets) {
      const st = await stat(abs).catch(() => null)
      if (!st || !st.isFile()) continue
      if (st.size > MAX_FILE_BYTES) {
        blocks.push(`=== [${docLayerName(abs, layerCache)}] ${display} ===\n  (skipped: ${Math.round(st.size / 1024)}KB > limit)`)
        continue
      }
      const raw = await readFile(abs, "utf8").catch(() => null)
      if (raw === null) continue
      const piece = peekContent(display, raw, { mode, query: args.query ?? "" })
      if (!piece) continue
      matchedCount += 1
      blocks.push(`=== [${docLayerName(abs, layerCache)}] ${display} ===\n${piece}`)
    }

    const header = `peek(${mode}): scanned ${targets.length} file(s)` +
      (mode !== "outline" ? `, ${matchedCount} matched "${args.query}"` : "") +
      (targets.length >= maxFiles ? ` (capped at maxFiles=${maxFiles})` : "")
    const body = blocks.length > 0 ? `${header}\n\n${blocks.join("\n\n")}` : `${header}\n(no matches)`
    const suffix = excluded > 0 ? `\n${processDocsReport(excluded, includeProcessDocs)}` : ""
    return truncate(body + suffix)
  },
}
