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
import { PROCESS_DOC_MARK, isProcessDocPath, layerLabel, processDocsReport } from "./process-doc-mark.mjs";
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

/** grep 的注解：命中行加 ` · ←N`（及 `↳ 引用者:` / `↳ 设计/测试` 缩进行），其余推荐仍以知识段追加在后。
 *  **没有开关**：注记是清单的一部分，不是模型选不选的功能——`ls` / `tree` / `glob` 也都没有开关。
 *  任何失败都退回原行 + 一行降级说明——注记不得让清单少一行、换一行。 */
async function withGrepAnnotations(args, ctx, rows, hitPaths) {
  const plain = rows.map((row) => row.text)
  try {
    const { annotateGrepRows } = await import("../doc-graph/search-augment.mjs")
    return await annotateGrepRows({ args, ctx, hitPaths, rows })
  } catch (error) {
    return { lines: plain, section: `[Knowledge · repo_graph] 自动增强加载失败：${error?.message || String(error)}；原始文件系统结果不受影响。` }
  }
}

async function withGlobWorkGraph(args, ctx, rawResult, hitPaths) {
  if (hitPaths.length === 0) return rawResult
  try {
    const { appendGlobWorkGraph } = await import("../doc-graph/glob-work-graph.mjs")
    return await appendGlobWorkGraph({ args, ctx, rawResult, hitPaths })
  } catch (error) {
    return `${rawResult}\n[graph] ${error?.message || String(error)}; match list unchanged.`
  }
}

async function withLsWorkGraph(args, ctx, rawResult, targetDir, hitFiles, hitDirs, rowPaths = []) {
  if (hitFiles.length === 0 && hitDirs.length === 0) return rawResult
  try {
    const { appendLsWorkGraph } = await import("../doc-graph/ls-work-graph.mjs")
    return await appendLsWorkGraph({ args, ctx, rawResult, targetDir, hitFiles, hitDirs, rowPaths })
  } catch (error) {
    return `${rawResult}\nRelations: ${error?.message || String(error)}; entry list unchanged.`
  }
}

// ---------------------------------------------------------------- glob

export const globTool = {
  name: "glob",
  description: DESC("glob"),
  parameters: {
    type: "object",
    properties: {
      pattern: { type: "string", description: "Glob pattern — supports **, *, ?, [..], {a,b} braces, and space-separated exclusion (\"**/*.js !test/**\"). A single word with no wildcard (e.g. case_field_acl) matches any file whose name contains it" },
      path: { type: "string", description: "Directory to search in (default cwd)" },
      ignoreCase: { type: "boolean", description: "Case-insensitive pattern match (default false)" },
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
    // 本工具开启裸词便捷匹配（无通配符的词 = `**/*word*`）与 ignoreCase；grep/`repo_graph(outline)` 的
    // glob 过滤参数不开启，保持纯 glob 语义。
    let match
    try {
      const parts = splitGlobPatterns(args.pattern)
      if (parts.length === 0) return "Error: pattern is required"
      match = compileGlobMatchers(parts, { ignoreCase: args.ignoreCase === true, bareWord: true }).test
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
      : results.sort().map((p) => { const lab = layerLabel(join(base, p), layerCache); return lab ? `${lab} ${p}` : p }).join("\n")
    const withProcessReport = n > 0 ? `${body}\n${processDocsReport(n, includeProcessDocs)}` : body
    const rawResult = results.length >= 1000
      ? `${withProcessReport}\n[glob: result limit 1000 reached; additional matches may be omitted]`
      : withProcessReport
    return withGlobWorkGraph(args, ctx, rawResult, results.map((p) => join(base, p)))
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
    const lead = (f) => { const lab = layerLabel(f, layerCache); return `${mark(f)}${lab ? `${lab} ` : ""}` }
    // 报数 N = 本次输出里被判为过程档的行（排除模式 = 被排掉的行；取回模式 = 进来的行）。
    const reported = includeProcessDocs ? hits.filter((h) => isProcessDocPath(h.file, markCache)).length : excludedRows
    const withReport = (body) => (reported > 0 ? `${body}\n${processDocsReport(reported, includeProcessDocs)}` : body)
    // 命中行先按 { file, text } 收起来：注解要缀在**每个档的首行**上，得知道哪行属于哪个档。
    // 顺序不变：注解只是在首行后插入一行缩进行，路径、行号、文本、次序一字未动，也不删行。
    const finish = async (rows) => {
      const { lines, section } = await withGrepAnnotations(args, ctx, rows, hits.map((h) => h.file))
      const body = rows.length === 0 ? "(no matches)" : truncate(lines.join("\n"))
      const reported = withReport(body)
      return section ? `${reported}\n${section}` : reported
    }
    if (hits.length === 0) return finish([])

    // No context: one line per hit — layer label first, then the original path:line: content shape.
    if (!wantCtx) {
      return finish(hits.map((h) => ({ file: h.file, text: `${lead(h.file)}${h.file}:${h.line}: ${h.text}` })))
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
        out.push({ file, text: `${lead(file)}${file}${sep}${l}${sep} ${lines[l - 1]}` })
      }
    }
    return finish(out)
  },
}

export const lsTool = {
  name: "ls",
  description: DESC("ls"),
  parameters: {
    type: "object",
    properties: {
      path: { type: "string", description: "Directory path (default cwd)" },
      filter: { type: "string", description: "Only list entries matching this glob (e.g. '*.mjs', '*test*') — applied at every listed level" },
      recursive: { type: "integer", minimum: 1, maximum: 3, description: "Descend this many directory levels (1-3). Only directories are expanded — file rows stay at the top level, because recursing into files would blow the entry limit on a real repo. Omit for a flat one-level listing" },
      byDirectory: { type: "boolean", description: "Drop file rows and put the recursive code/doc/test counts on each directory row — the per-directory summary of what a tree holds. Directory rows carry the size summary, cross-directory inbound edges (←), internal edges (⟳), top hubs with inbound counts and, where process docs were excluded, how many. Omit to list files as usual" },
      includeProcessDocs: { type: "boolean", description: INCLUDE_PROCESS_DOCS_DESC },
    },
  },
  readonly: true,
  async execute(args, ctx) {
    const abs = resolveInCwd(ctx, args.path ?? ".")
    const filterRe = args.filter ? globToRegex(args.filter) : null
    // `recursive` 只下钻**目录**：递归列文件在真实仓里（1500+ 档一个目录）立刻撞 500 条上限，
    // 列文件是 glob 的路，计数是 `tree count` 的路。两个参数都不改上限与图谱形态。
    const recursive = Number.isInteger(args.recursive) && args.recursive > 0 ? Math.min(args.recursive, 3) : 0
    const byDirectory = args.byDirectory === true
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
    let limitReached = false
    const kept = [] // { entry, absPath, depth } —— 顺序即输出的前序顺序
    const firstLevel = []
    for (const e of entries) {
      if (filterRe && !filterRe.test(e.name)) continue
      if (!includeProcessDocs && !e.isDirectory() && isProcessDocPath(join(abs, e.name), procCache)) {
        if (kept.length < 500) excluded += 1
        continue
      }
      firstLevel.push(e)
    }
    // 前序遍历：每个目录行后面紧跟它的子层（缩进两格），文件仍**只**在第 0 层、且排在目录之后——
    // 逐层排序仍是「目录在前、文件在后」，既有单层输出一个字不变（depth 恒为 0）。
    async function collect(list, dir, depth) {
      const dirs = list.filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))
      const files = byDirectory || depth > 0 ? [] : list.filter((e) => !e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))
      for (const e of dirs) {
        if (kept.length >= 500) { limitReached = true; return }
        kept.push({ entry: e, absPath: join(dir, e.name), depth })
        // 递归不展开点目录与 SKIP_DIRS：`.git/objects/…` 这类子层不是「这个仓长什么样」，
        // 一层几十上百条子目录会把要看的形状挤出窗口。行照留（单层清单历来就列它们），只是不下钻。
        const opaque = e.name.startsWith(".") || SKIP_DIRS.has(e.name)
        if (!opaque && depth + 1 <= recursive) {
          let sub = null
          try { sub = await readdir(join(dir, e.name), { withFileTypes: true }) } catch { sub = null }
          if (sub) await collect(filterRe ? sub.filter((s) => filterRe.test(s.name)) : sub, join(dir, e.name), depth + 1)
        }
      }
      for (const e of files) {
        if (kept.length >= 500) { limitReached = true; return }
        kept.push({ entry: e, absPath: join(dir, e.name), depth })
      }
    }
    await collect(firstLevel, abs, 0)
    const rows = await Promise.all(
      kept.map(async ({ entry, absPath, depth }) => {
        const s = await stat(absPath).catch(() => null)
        const isDir = entry.isDirectory()
        const proc = isDir ? false : isProcessDocPath(absPath, procCache)
        // 层标识跟在条目名之后——本行的字形与列宽本身是结构，行首留给 `d`/`-` 与尺寸列。
        const lab = isDir ? "" : layerLabel(absPath, layerCache)
        const label = lab ? ` ${lab}` : ""
        return {
          dir: isDir,
          proc,
          name: "  ".repeat(depth) + entry.name + (isDir ? "/" : "") + label,
          size: s?.size ?? 0,
          mtime: s ? s.mtime.toISOString().slice(0, 16).replace("T", " ") : "?",
        }
      }),
    )
    // 报数 N = 本次输出里被判为过程档的条目（排除模式 = 被排掉的条目；取回模式 = 进来的条目）。
    // 摘要模式没有档行，报数行会指称不存在的条目 ⇒ 不加行（摘要里的计数本身已按入图档算，过程档不计入）。
    const reported = byDirectory ? 0 : includeProcessDocs ? rows.filter((r) => r.proc).length : excluded
    if (rows.length === 0) {
      return reported > 0 ? `(no entries)\n${processDocsReport(reported, includeProcessDocs)}` : "(no entries)"
    }
    // 目录没有字节大小：目录行尺寸格写 `-`。写 `0` 会与「空目录」撞车（同一个 `0` 两种意思），
    // 也不该因尺寸列恒定而让人以为目录被算成了 0 字节。宽度不变，列不漂。
    const sizeCell = (r) => (r.dir ? "-" : String(r.size)).padStart(10)
    const out = rows.map((r) => `${r.dir ? "d" : "-"}  ${r.name.padEnd(40)} ${sizeCell(r)}  ${r.mtime}`)
    const body = out.join("\n")
    const withProcessReport = reported > 0 ? `${body}\n${processDocsReport(reported, includeProcessDocs)}` : body
    const rawResult = limitReached
      ? `${withProcessReport}\n[ls: result limit 500 reached; additional entries may be omitted]`
      : withProcessReport
    const hitFiles = kept.filter((k) => !k.entry.isDirectory()).map((k) => k.absPath)
    const hitDirs = kept.filter((k) => k.entry.isDirectory()).map((k) => k.absPath)
    // 递归行的名字前面带缩进，不能再靠名字还原绝对路径：按输出顺序交出每条行的路径。
    return withLsWorkGraph(args, ctx, rawResult, abs, hitFiles, hitDirs, kept.map((k) => k.absPath))
  },
}
