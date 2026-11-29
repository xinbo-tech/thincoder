import {
  DESC,
  truncate,
  resolveInCwd,
  globToRegex,
  splitGlobPatterns,
  compileGlobMatchers,
  normalizeEOL,
} from "./shared.mjs";
// 排除名单单源（零依赖叶档 `../skip-dirs.mjs`——2026-10-27 四份名单合一）：旧名 `IGNORED_DIRS`
// 退场，本档三处直接引 `SKIP_DIRS`（一词一物）。
import { SKIP_DIRS } from "../skip-dirs.mjs";
// 过程档标记 + 文档层标识（机制 = `docs/core/design/TOOLS.md` §7.1）：命中行的**档**在索引排除集内 ⇒ 行首逐字前缀；
// 每行再带它自己的层标识。只加可读信息，不改命中集。
import { PROCESS_DOC_MARK, isProcessDocPath, docLayerName, processDocsReport } from "./process-doc-mark.mjs";
import { readFile, readdir, stat, lstat } from "node:fs/promises";
import { join } from "node:path";

/** Escape a string for literal regex matching (grep literal=true). */
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** 四个检索与浏览工具的同一个参数：省略即排除、`true` 取回。schema 上**不写 `default` 键**——
 *  省略即排除是规则的语义，不是代码替调用方选值（`docs/core/design/TOOL-PARAM-ZERO-DEFAULTS.md` §1）。
 *  `description` 的最短语义是 tiny 档唯一的参数面（那里看不见知识主题）。 */
const INCLUDE_PROCESS_DOCS_DESC = "Include process-layer docs (batch records, archived material) — omitted = excluded by default; true = include them"

// ---------------------------------------------------------------- glob

export const globTool = {
  name: "glob",
  description: DESC("glob"),
  parameters: {
    type: "object",
    properties: {
      pattern: { type: "string", description: "Glob pattern — supports **, *, ?, [..], {a,b} braces, and space-separated exclusion (\"**/*.js !test/**\")" },
      path: { type: "string", description: "Directory to search in (default cwd)" },
      includeProcessDocs: { type: "boolean", description: INCLUDE_PROCESS_DOCS_DESC },
    },
    required: ["pattern"],
  },
  readonly: true,
  async execute(args, ctx) {
    const base = resolveInCwd(ctx, args.path ?? ".")
    const includeProcessDocs = args.includeProcessDocs === true
    // TOOLS.md §6.7 调用侧拆分（评审 #5 职责分层）：空格分隔 include !exclude 多模式在这里拆；
    // globToRegex 只收单个模式（数组由 compileGlobMatchers 收）。
    let match
    try {
      const parts = splitGlobPatterns(args.pattern)
      if (parts.length === 0) return "Error: pattern is required"
      match = compileGlobMatchers(parts).test
    } catch (e) {
      return `glob error: invalid pattern "${args.pattern}": ${e.message}`
    }
    const results = []
    const procCache = new Map()
    const layerCache = new Map()
    let excluded = 0
    // §2.5 #65 并入（VSC「路径不存在明确报错」）：目标路径缺失不再静默空清单。
    try {
      await stat(base)
    } catch {
      return `glob error: path not found: ${base}`
    }
    for await (const relPath of walkFiles(base)) {
      if (!match(relPath)) continue
      // 默认排除在截断之前生效：被排除的档不占 1000 条配额（否则只堆过程档的目录会把输出挤成空）。
      if (!includeProcessDocs && isProcessDocPath(join(base, relPath), procCache)) { excluded += 1; continue }
      results.push(relPath)
      if (results.length >= 1000) break
    }
    const n = includeProcessDocs ? results.filter((p) => isProcessDocPath(join(base, p), procCache)).length : excluded
    const body = results.length === 0
      ? "(no matches)"
      : truncate(results.sort().map((p) => `[${docLayerName(join(base, p), layerCache)}] ${p}`).join("\n"))
    return n > 0 ? `${body}\n${processDocsReport(n, includeProcessDocs)}` : body
  },
}

/** Recursively traverse files, yield relative paths (skip SKIP_DIRS) */
async function* walkFiles(dir, rel = "") {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const e of entries) {
    // Skip ignored dirs AND symbolic links (symlinks to directories would cause infinite loops)
    if (e.isSymbolicLink()) continue
    if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue
    const relPath = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) {
      yield* walkFiles(join(dir, e.name), relPath)
    } else {
      yield relPath
    }
  }
}

// ---------------------------------------------------------------- grep

export const grepTool = {
  name: "grep",
  description: DESC("grep"),
  parameters: {
    type: "object",
    properties: {
      pattern: { type: "string", description: "Regular expression, or a literal string when literal=true" },
      path: { type: "string", description: "Directory or file to search (default cwd)" },
      paths: { type: "array", items: { type: "string" }, description: "Multiple files or directories to search in one call (overrides path when non-empty)" },
      glob: { type: "string", description: "Only search files matching this glob — supports **, *, ?, [..], {a,b} braces and space-separated exclusion (\"**/*.js !test/**\")" },
      ignoreCase: { type: "boolean", description: "Case-insensitive match (default false)" },
      literal: { type: "boolean", description: "Literal string match — no regex interpretation (default false)" },
      before: { type: "integer", description: "Lines of context to show before each match (grep -B). Default 0" },
      after: { type: "integer", description: "Lines of context to show after each match (grep -A). Default 0" },
      limit: { type: "integer", description: "Max matching lines to return (default 200, capped at 200)" },
      includeProcessDocs: { type: "boolean", description: INCLUDE_PROCESS_DOCS_DESC },
    },
    required: ["pattern"],
  },
  readonly: true,
  async execute(args, ctx) {
    let rawTargets = Array.isArray(args.paths) && args.paths.length > 0
      ? args.paths.map((p) => String(p ?? "").trim()).filter(Boolean)
      : [args.path ?? "."]
    let regex
    try {
      const pat = args.literal ? escapeRegExp(String(args.pattern)) : args.pattern
      regex = new RegExp(pat, args.ignoreCase ? "i" : "")
    } catch (e) {
      throw new Error(`grep pattern /${args.pattern}/ is not a valid regex: ${e.message}`, { cause: e })
    }
    // 兼容单字符串内逗号分隔多目标（仅当原串本身不是现存路径时才按逗号拆）
    if (rawTargets.length === 1 && typeof rawTargets[0] === "string" && rawTargets[0].includes(",")) {
      const whole = resolveInCwd(ctx, rawTargets[0])
      let existsWhole = false
      try { await lstat(whole); existsWhole = true } catch { existsWhole = false }
      if (!existsWhole) {
        const split = rawTargets[0].split(",").map((s) => s.trim()).filter(Boolean)
        if (split.length > 1) rawTargets = split
      }
    }
    const bases = rawTargets.map((t) => resolveInCwd(ctx, t))
    // §2.5 #65 并入（VSC「路径不存在明确报错」）：任一目标路径缺失不再静默 "(no matches)"。
    for (const base of bases) {
      try {
        await lstat(base)
      } catch {
        return `grep error: path not found: ${base}`
      }
    }
    // TOOLS.md §6.7 调用侧拆分：glob 参数支持空格分隔 include !exclude 多模式（include/exclude 求交）。
    let fileTest = null
    if (args.glob) {
      try {
        const parts = splitGlobPatterns(args.glob)
        if (parts.length > 0) fileTest = compileGlobMatchers(parts).test
      } catch (e) {
        throw new Error(`grep glob /${args.glob}/ is invalid: ${e.message}`, { cause: e })
      }
    }
    const before = Math.max(0, Math.floor(args.before ?? 0))
    const after = Math.max(0, Math.floor(args.after ?? 0))
    const maxHits = Number.isFinite(args.limit) && args.limit > 0 ? Math.min(200, Math.floor(args.limit)) : 200
    const wantCtx = before > 0 || after > 0
    const includeProcessDocs = args.includeProcessDocs === true
    const hits = [] // { file, line(1-based), text }
    const fileLines = new Map() // file -> string[] (cached only when context lines requested)
    const procCache = new Map() // 档 → 是否过程档（一次调用一个记忆表）
    let excludedRows = 0 // 被默认排除的命中行数（报数用；N = 0 不加行）

    async function search(file) {
      let content
      try {
        // Large file guard: skip files over 10MB to prevent OOM
        const fst = await stat(file)
        if (fst.size > 10_000_000) return
        content = normalizeEOL(await readFile(file, "utf8"))
      } catch {
        return // Skip unreadable files; binary files will be read as UTF-8 and searched (may produce garbled matches)
      }
      // 默认排除在**命中处**生效：被排除的档不占配额，也不进上下文区。
      // 首次命中时才判定（整仓 grep 不必为每个扫到的档付一次属辖声明探测）。
      let skipProcess = null
      const lines = content.split("\n")
      if (wantCtx) fileLines.set(file, lines)
      for (let i = 0; i < lines.length; i++) {
        if (!regex.test(lines[i])) continue
        if (skipProcess === null) skipProcess = !includeProcessDocs && isProcessDocPath(file, procCache)
        if (skipProcess) { excludedRows += 1; continue }
        hits.push({ file, line: i + 1, text: lines[i] })
        if (hits.length >= maxHits) break
      }
    }

    async function walk(target, rel) {
      if (hits.length >= maxHits) return
      // Use lstat to avoid following symlinks — prevents ./evil → /etc from making grep scan the entire system
      let s
      try { s = await lstat(target) } catch { return }
      if (!s.isDirectory()) {
        // rel 为相对搜索基的路径（排除前缀如 !test/** 必须按目录路径作用——不能用裸文件名）；
        // 单文件目标（path 指向文件）时 rel 为空 → 退化为按文件名过滤（既有语义）。
        if (!fileTest || fileTest(rel || target.split(/[\\/]/).pop())) await search(target)
        return
      }
      let entries
      try {
        entries = await readdir(target, { withFileTypes: true })
      } catch {
        return
      }
      for (const e of entries) {
        if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue
        await walk(join(target, e.name), rel ? `${rel}/${e.name}` : e.name)
      }
    }

    for (const base of bases) {
      if (hits.length >= maxHits) break
      await walk(base, "")
    }

    // §7.1：一次调用一个档记忆表；命中行与上下文行都在原有文案前镀前缀（判据是**档**不是行——
    // 不标则同一档的上下文行读起来像普通档的内容）。层标识紧随既有过程档前缀之后：
    // `[process doc: not a design basis] [design] path:line: text`。打标在 `truncate` 之前，不新增截断点。
    const markCache = new Map()
    const layerCache = new Map()
    const mark = (f) => (isProcessDocPath(f, markCache) ? `${PROCESS_DOC_MARK} ` : "")
    const lead = (f) => `${mark(f)}[${docLayerName(f, layerCache)}] `
    // 报数 N = 本次输出里被判为过程档的行（排除模式 = 被排掉的行；取回模式 = 进来的行）。
    const reported = includeProcessDocs ? hits.filter((h) => isProcessDocPath(h.file, markCache)).length : excludedRows
    const withReport = (body) => (reported > 0 ? `${body}\n${processDocsReport(reported, includeProcessDocs)}` : body)
    if (hits.length === 0) return withReport("(no matches)")

    // No context: one line per hit — layer label first, then the original path:line: content shape.
    if (!wantCtx) {
      return withReport(truncate(hits.map((h) => `${lead(h.file)}${h.file}:${h.line}: ${h.text}`).join("\n")))
    }

    // With context: matching lines use ':', context lines use '-' (like ripgrep); overlapping ranges in same file are merged and de-duplicated
    const fileMatched = new Map() // file -> Set<line>
    for (const h of hits) {
      if (!fileMatched.has(h.file)) fileMatched.set(h.file, new Set())
      fileMatched.get(h.file).add(h.line)
    }
    const out = []
    for (const [file, matchedLines] of fileMatched) {
      const lines = fileLines.get(file) ?? []
      const lineSet = new Set()
      for (const ml of matchedLines) {
        for (let l = Math.max(1, ml - before); l <= Math.min(lines.length, ml + after); l++) lineSet.add(l)
      }
      for (const l of [...lineSet].sort((a, b) => a - b)) {
        const sep = matchedLines.has(l) ? ":" : "-"
        out.push(`${lead(file)}${file}${sep}${l}${sep} ${lines[l - 1]}`)
      }
    }
    return withReport(truncate(out.join("\n")))
  },
}

export const lsTool = {
  name: "ls",
  description: DESC("ls"),
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", description: "Directory path (default cwd)" },
      filter: { type: "string", description: "Only list entries matching this glob (e.g. '*.mjs', '*test*')" },
      includeProcessDocs: { type: "boolean", description: INCLUDE_PROCESS_DOCS_DESC },
    },
  },
  readonly: true,
  async execute(args, ctx) {
    const abs = resolveInCwd(ctx, args.path ?? ".")
    const filterRe = args.filter ? globToRegex(args.filter) : null
    let entries
    try {
      entries = await readdir(abs, { withFileTypes: true })
    } catch (e) {
      if (e.code === "ENOENT" || e.code === "ENOTDIR") throw new Error(`ls: ${args.path ?? "."} — ${e.code === "ENOTDIR" ? "not a directory" : "not found"}`, { cause: e })
      throw e
    }
    // 默认排除只判**档结果**、不判目录节点（目录不是档；否则过程层目录自身从上一级列表消失）。
    // 名额窗口 = 能渲染到的那 500 条：扫到第 500 条就停，两种模式因此在**同一批条目**上计数——
    // 否则排除式数全目录、取回式只数前 500，报数字描述的就不是同一批条目。
    const includeProcessDocs = args.includeProcessDocs === true
    const procCache = new Map()
    const layerCache = new Map()
    let excluded = 0
    const kept = []
    for (const e of entries) {
      if (filterRe && !filterRe.test(e.name)) continue
      if (kept.length >= 500) break
      if (!includeProcessDocs && !e.isDirectory() && isProcessDocPath(join(abs, e.name), procCache)) { excluded += 1; continue }
      kept.push(e)
    }
    const rows = await Promise.all(
      kept.map(async (e) => {
        const s = await stat(join(abs, e.name)).catch(() => null)
        const isDir = e.isDirectory()
        const proc = isDir ? false : isProcessDocPath(join(abs, e.name), procCache)
        // 层标识跟在条目名之后——本行的字形与列宽本身是结构，行首留给 `d`/`-` 与尺寸列。
        const label = isDir ? "" : ` [${docLayerName(join(abs, e.name), layerCache)}]`
        return {
          dir: isDir,
          proc,
          name: e.name + (isDir ? "/" : "") + label,
          size: s?.size ?? 0,
          mtime: s ? s.mtime.toISOString().slice(0, 16).replace("T", " ") : "?",
        }
      }),
    )
    rows.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1))
    // 报数 N = 本次输出里被判为过程档的条目（排除模式 = 被排掉的条目；取回模式 = 进来的条目）。
    const reported = includeProcessDocs ? rows.filter((r) => r.proc).length : excluded
    if (rows.length === 0) return reported > 0 ? `(no entries)\n${processDocsReport(reported, includeProcessDocs)}` : "(no entries)"
    const out = rows.map((r) => `${r.dir ? "d" : "-"}  ${r.name.padEnd(40)} ${String(r.size).padStart(10)}  ${r.mtime}`)
    const body = truncate(out.join("\n"))
    return reported > 0 ? `${body}\n${processDocsReport(reported, includeProcessDocs)}` : body
  },
}
