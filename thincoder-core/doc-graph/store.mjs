/**
 * doc-graph/store.mjs — 项目知识图谱 SQLite WAL 缓存与按 mtime 自动懒增量同步。
 *
 * 特点：
 * - 不依赖 `PROJECT-MANIFEST.json` 与台账库，任何 git 仓库或普通代码目录开箱即用；
 * - 落盘位置：`~/.thincoder/graphs/<sha1(normalizeCwd(root))[:16]>.db`（支持 `_setGraphDirForTest` 测试隔离）；
 * - 查询前自动对比全仓文件 `(mtime_ms, size)`，未改动的项目 5–15ms 直返，改过的文件秒级增量重建；
 * - 静态链路不暴露给端壳静态闭包：消费方动态 import 本模块（遵 W8 契约②）。
 */
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs"
import { basename, dirname, join, relative, resolve } from "node:path"
import { DatabaseSync } from "node:sqlite"

import { configDir } from "../config-io.mjs"
import { readManifest } from "../manifest.mjs"
import { normalizeCwd } from "../session-slots.mjs"
import { BUILD_ARTIFACT_DIRS, BUILD_ARTIFACT_DIR_PREFIXES } from "../skip-dirs.mjs"
import {
  CODE_EXTENSIONS,
  DOC_EXTENSIONS,
  detectLang,
  isProcessDocPath,
  isTestFilePath,
  parseCodeFile,
  parseMarkdownDoc,
} from "./code-parsers.mjs"

const GRAPH_SCHEMA_VERSION = 4
const MAX_FILE_BYTES = 2 * 1024 * 1024 // 跳过 >2MB 生成物/大日志
const MAX_SYMBOL_AMBIGUITY = 3 // 仅当导出符号在全仓 <=3 处定义时才建 doc-symbol 边（彻底消除噪音）

const EXTRA_SKIP_DIRS = new Set([
  ".git", ".hg", ".svn", ".idea", ".vscode", ".cursor", ".thincoder",
  "node_modules", "vendor", "third_party", "bin", "obj", "target",
  "dist", "build", "out", "coverage", "__pycache__", ".venv", "venv",
  ".next", ".nuxt", ".turbo", ".cache", "_archive",
])

let graphDir = join(configDir, "graphs")
export function _setGraphDirForTest(dir) { graphDir = dir }
export function _resetGraphDirForTest() { graphDir = join(configDir, "graphs") }

export function graphKey(root) {
  return createHash("sha1").update(normalizeCwd(resolve(root))).digest("hex").slice(0, 16)
}

export function graphDbPath(root) {
  return join(graphDir, `${graphKey(root)}.db`)
}

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
const relOf = (root, abs) => slash(relative(root, abs))

function isSkippedDir(name) {
  if (!name || name.startsWith(".")) return true
  if (EXTRA_SKIP_DIRS.has(name) || BUILD_ARTIFACT_DIRS.has(name)) return true
  if (BUILD_ARTIFACT_DIR_PREFIXES.some((p) => name.startsWith(p))) return true
  return false
}

const DDL = `
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS files (
  path      TEXT PRIMARY KEY,
  kind      TEXT NOT NULL,
  lang      TEXT NOT NULL,
  mtime_ms  REAL NOT NULL,
  size      INTEGER NOT NULL,
  lines     INTEGER NOT NULL,
  namespace TEXT
);
CREATE TABLE IF NOT EXISTS exports (
  file   TEXT NOT NULL,
  symbol TEXT NOT NULL,
  PRIMARY KEY (file, symbol)
);
CREATE INDEX IF NOT EXISTS idx_exports_symbol ON exports(symbol);
CREATE TABLE IF NOT EXISTS raw_refs (
  file   TEXT NOT NULL,
  kind   TEXT NOT NULL,
  raw    TEXT NOT NULL,
  detail TEXT NOT NULL,
  line   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_raw_refs_file ON raw_refs(file);
CREATE TABLE IF NOT EXISTS edges (
  src    TEXT NOT NULL,
  dst    TEXT NOT NULL,
  kind   TEXT NOT NULL,
  detail TEXT NOT NULL,
  line   INTEGER NOT NULL,
  state  TEXT NOT NULL,
  PRIMARY KEY (src, dst, kind, detail)
);
CREATE INDEX IF NOT EXISTS idx_edges_src ON edges(src);
CREATE INDEX IF NOT EXISTS idx_edges_dst ON edges(dst);
CREATE TABLE IF NOT EXISTS headings (
  file  TEXT NOT NULL,
  title TEXT NOT NULL,
  level INTEGER NOT NULL,
  line  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_headings_file ON headings(file);
`

export function openGraphDb(root) {
  mkdirSync(graphDir, { recursive: true })
  const dbPath = graphDbPath(root)
  const db = new DatabaseSync(dbPath)
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000;")
  db.exec(DDL)
  const ver = db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value
  if (String(ver ?? "") !== String(GRAPH_SCHEMA_VERSION)) {
    db.exec("DELETE FROM files; DELETE FROM exports; DELETE FROM raw_refs; DELETE FROM edges; DELETE FROM headings;")
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', ?)").run(String(GRAPH_SCHEMA_VERSION))
  }
  return db
}

function readExcludePrefixes(root) {
  try {
    const man = readManifest(root)
    const raw = man.ok ? man.manifest?.index?.excludePaths : null
    if (!Array.isArray(raw)) return []
    return raw
      .filter((p) => typeof p === "string" && p.trim())
      .map((p) => slash(p.trim()).replace(/^\.\//, "").replace(/\/+$/, "").toLowerCase())
  } catch {
    return []
  }
}

function readGoModulePrefix(root) {
  const goMod = join(root, "go.mod")
  if (!existsSync(goMod)) return null
  try {
    const m = /^\s*module\s+(\S+)/m.exec(readFileSync(goMod, "utf8"))
    return m ? m[1].trim() : null
  } catch {
    return null
  }
}

/** 扫描工作树内受支持的源码与 Markdown 文档，返回 Map<relPath, { abs, kind, lang, mtimeMs, size }>。 */
function walkRepoFiles(root, excludePrefixes) {
  const out = new Map()
  const isExcluded = (rel) => {
    const low = rel.toLowerCase()
    return excludePrefixes.some((ex) => low === ex || low.startsWith(`${ex}/`))
  }
  const walk = (dir) => {
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const ent of entries) {
      if (ent.isSymbolicLink()) continue
      const abs = join(dir, ent.name)
      const rel = relOf(root, abs)
      if (!rel || isExcluded(rel)) continue
      if (ent.isDirectory()) {
        if (isSkippedDir(ent.name)) continue
        walk(abs)
        continue
      }
      if (!ent.isFile()) continue
      const dot = ent.name.lastIndexOf(".")
      if (dot < 0) continue
      const ext = ent.name.slice(dot).toLowerCase()
      const isCode = CODE_EXTENSIONS.has(ext)
      const isDoc = DOC_EXTENSIONS.has(ext)
      if (!isCode && !isDoc) continue
      if (isDoc && isProcessDocPath(rel)) continue
      let st
      try { st = statSync(abs) } catch { continue }
      if (st.size > MAX_FILE_BYTES) continue
      const lang = isDoc ? "md" : detectLang(rel)
      const kind = isDoc ? "doc" : (isTestFilePath(rel) ? "test" : "code")
      out.set(rel, { abs, kind, lang, mtimeMs: st.mtimeMs, size: st.size })
    }
  }
  walk(root)
  return out
}

function countLines(text) {
  if (!text) return 0
  let n = 1
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) n++
  return n
}

/** 构造文件查找索引（精确路径、无扩展名路径、文件名后缀、C# 命名空间、Go 包目录）。 */
function buildFileLookup(files) {
  const exact = new Map()         // lowerRel -> rel
  const noExt = new Map()         // lowerRelWithoutExt -> [rel]
  const byBase = new Map()        // lowerBasename -> [rel]
  const byDir = new Map()         // lowerDir -> [rel]
  const byNamespace = new Map()   // namespace -> [rel]
  const fileExports = new Map()   // rel -> Set<symbol>

  for (const f of files) {
    const low = f.path.toLowerCase()
    exact.set(low, f.path)
    const stripped = low.replace(/\.[a-z0-9]+$/, "")
    if (!noExt.has(stripped)) noExt.set(stripped, [])
    noExt.get(stripped).push(f.path)
    const base = basename(f.path).toLowerCase()
    if (!byBase.has(base)) byBase.set(base, [])
    byBase.get(base).push(f.path)
    const dir = slash(dirname(f.path)).toLowerCase()
    const normDir = dir === "." ? "" : dir
    if (!byDir.has(normDir)) byDir.set(normDir, [])
    byDir.get(normDir).push(f.path)
    if (f.namespace) {
      if (!byNamespace.has(f.namespace)) byNamespace.set(f.namespace, [])
      byNamespace.get(f.namespace).push(f.path)
    }
  }
  return { exact, noExt, byBase, byDir, byNamespace, fileExports }
}

function stripJsonc(raw) {
  return String(raw ?? "")
    .replace(/("(?:\\.|[^"\\])*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m, str) => (str ? str : ""))
    .replace(/,\s*([}\]])/g, "$1")
}

function readJsonLoose(filePath) {
  if (!existsSync(filePath)) return null
  try {
    return JSON.parse(stripJsonc(readFileSync(filePath, "utf8")))
  } catch {
    return null
  }
}

function pickPackageEntry(pkgDirRel, pkgJson) {
  const pickTarget = (val) => {
    if (typeof val === "string") return val
    if (val && typeof val === "object") {
      return pickTarget(val.import ?? val.default ?? val.types ?? val.require ?? Object.values(val)[0])
    }
    return null
  }
  let entry = null
  if (typeof pkgJson.exports === "string") entry = pkgJson.exports
  else if (pkgJson.exports && typeof pkgJson.exports === "object") {
    entry = pickTarget(pkgJson.exports["."])
  }
  if (!entry) entry = pkgJson.module ?? pkgJson.main ?? null
  if (typeof entry !== "string" || !entry.trim()) return null
  return slash(join(pkgDirRel, entry.replace(/^\.\//, ""))).toLowerCase()
}

/**
 * 构建仓内 JS/TS 解析器元数据：
 * 1) Workspace / Monorepo 内部包映射（扫描已索引文件所在目录的祖先 `package.json` 的 `name` + `exports`/`main`）；
 * 2) 根 `tsconfig.json` / `tsconfig.base.json` / `jsconfig.json` 的 `compilerOptions.paths` 与 `baseUrl`。
 */
function buildJsResolver(root, files) {
  const pkgDirs = new Set([""])
  for (const f of files) {
    if (f.lang !== "js" && f.lang !== "ts") continue
    const segs = f.path.split("/")
    // 最多探 3 层包目录（覆盖 root / pkg / packages/<group>/<pkg>）
    for (let d = 1; d <= Math.min(3, segs.length - 1); d++) {
      pkgDirs.add(segs.slice(0, d).join("/"))
    }
  }
  const workspacePkgs = new Map() // pkgName -> { dirRel, entryRel, subpathMap }
  for (const dirRel of pkgDirs) {
    const pkgPath = dirRel ? join(root, dirRel, "package.json") : join(root, "package.json")
    const pkg = readJsonLoose(pkgPath)
    if (!pkg || typeof pkg.name !== "string" || !pkg.name.trim()) continue
    const name = pkg.name.trim()
    const subpathMap = []
    if (pkg.exports && typeof pkg.exports === "object") {
      for (const [k, v] of Object.entries(pkg.exports)) {
        if (!k.startsWith("./")) continue
        const targetStr = typeof v === "string" ? v : (v && typeof v === "object" ? (v.import ?? v.default ?? v.require ?? null) : null)
        if (typeof targetStr === "string") {
          subpathMap.push({ key: k.slice(2), target: targetStr.replace(/^\.\//, "") })
        }
      }
    }
    workspacePkgs.set(name, {
      dirRel,
      entryRel: pickPackageEntry(dirRel, pkg),
      subpathMap,
    })
  }

  const tsPaths = [] // { prefix, suffix, targets: string[] }
  let baseUrl = ""
  for (const cfgName of ["tsconfig.json", "tsconfig.base.json", "jsconfig.json"]) {
    const cfg = readJsonLoose(join(root, cfgName))
    const co = cfg?.compilerOptions
    if (!co) continue
    if (!baseUrl && typeof co.baseUrl === "string") baseUrl = slash(co.baseUrl).replace(/^\.\//, "").replace(/\/+$/, "")
    if (co.paths && typeof co.paths === "object") {
      for (const [pattern, arr] of Object.entries(co.paths)) {
        if (!Array.isArray(arr) || arr.length === 0) continue
        const star = pattern.indexOf("*")
        const prefix = star >= 0 ? pattern.slice(0, star) : pattern
        const suffix = star >= 0 ? pattern.slice(star + 1) : ""
        tsPaths.push({
          prefix,
          suffix,
          hasStar: star >= 0,
          targets: arr.filter((x) => typeof x === "string"),
        })
      }
    }
  }
  // 长前缀优先匹配
  tsPaths.sort((a, b) => b.prefix.length - a.prefix.length)
  return { workspacePkgs, tsPaths, baseUrl }
}

function matchJsCandidate(baseLower, lookup) {
  const clean = baseLower.replace(/^\.\//, "")
  if (lookup.exact.has(clean)) return lookup.exact.get(clean)
  const stripped = clean.replace(/\.(?:m?js|cjs|jsx|tsx?)$/i, "")
  for (const cand of [
    `${stripped}.mjs`, `${stripped}.js`, `${stripped}.ts`, `${stripped}.tsx`, `${stripped}.jsx`, `${stripped}.cjs`,
    `${stripped}/index.mjs`, `${stripped}/index.js`, `${stripped}/index.ts`, `${stripped}/index.tsx`,
    `${stripped}/src/index.ts`, `${stripped}/src/index.mjs`, `${stripped}/src/index.js`,
  ]) {
    if (lookup.exact.has(cand)) return lookup.exact.get(cand)
  }
  return null
}

function resolveJsImport(fromPath, raw, lookup, jsResolver) {
  if (raw.startsWith(".")) {
    const dir = dirname(fromPath)
    const base = slash(join(dir === "." ? "" : dir, raw)).replace(/^\.\//, "").toLowerCase()
    return matchJsCandidate(base, lookup)
  }
  if (!jsResolver) return null

  // 1. tsconfig / jsconfig paths（如 @/*、@deepseek-ai/dsh-*）
  for (const rule of jsResolver.tsPaths) {
    let matched = false
    let wildcard = ""
    if (rule.hasStar) {
      if (raw.startsWith(rule.prefix) && raw.endsWith(rule.suffix) && raw.length >= rule.prefix.length + rule.suffix.length) {
        matched = true
        wildcard = raw.slice(rule.prefix.length, raw.length - rule.suffix.length)
      }
    } else if (raw === rule.prefix) {
      matched = true
    }
    if (!matched) continue
    for (const tpl of rule.targets) {
      const sub = rule.hasStar ? tpl.replace("*", wildcard) : tpl
      const joined = jsResolver.baseUrl ? slash(join(jsResolver.baseUrl, sub)) : slash(sub)
      const hit = matchJsCandidate(joined.toLowerCase(), lookup)
      if (hit) return hit
    }
  }

  // 2. Monorepo / Workspace 内部包名（如 @thincoder/core/agent/planning-step.mjs 或 @deepseek-ai/dsh-shell）
  for (const [pkgName, info] of jsResolver.workspacePkgs) {
    if (raw === pkgName) {
      if (info.entryRel) {
        const hit = matchJsCandidate(info.entryRel, lookup)
        if (hit) return hit
      }
      const fallback = matchJsCandidate(info.dirRel ? info.dirRel.toLowerCase() : "index", lookup)
      if (fallback) return fallback
      continue
    }
    if (raw.startsWith(`${pkgName}/`)) {
      const sub = raw.slice(pkgName.length + 1)
      // 先查 package.json exports 子路径映射
      for (const sm of info.subpathMap) {
        if (sm.key === sub) {
          const hit = matchJsCandidate(slash(join(info.dirRel, sm.target)).toLowerCase(), lookup)
          if (hit) return hit
        } else if (sm.key.endsWith("/*")) {
          const kp = sm.key.slice(0, -1)
          if (sub.startsWith(kp)) {
            const rest = sub.slice(kp.length)
            const mapped = sm.target.replace("*", rest)
            const hit = matchJsCandidate(slash(join(info.dirRel, mapped)).toLowerCase(), lookup)
            if (hit) return hit
          }
        }
      }
      // 直接按包目录 + 子路径解析（覆盖 @thincoder/core/agent/relay-prefix.mjs 与 src/ 子路径）
      const direct = matchJsCandidate(slash(join(info.dirRel, sub)).toLowerCase(), lookup)
      if (direct) return direct
      const viaSrc = matchJsCandidate(slash(join(info.dirRel, "src", sub)).toLowerCase(), lookup)
      if (viaSrc) return viaSrc
    }
  }
  return null
}

function resolvePyImport(fromPath, raw, lookup) {
  const dir = dirname(fromPath)
  let base
  if (raw.startsWith(".")) {
    const dots = raw.match(/^\.+/)[0].length
    const rest = raw.slice(dots).replace(/\./g, "/")
    const up = "../".repeat(Math.max(0, dots - 1))
    base = slash(join(dir === "." ? "" : dir, `${up}${rest}`)).replace(/^\.\//, "").toLowerCase()
  } else {
    base = raw.replace(/\./g, "/").toLowerCase()
  }
  for (const cand of [`${base}.py`, `${base}/__init__.py`]) {
    if (lookup.exact.has(cand)) return lookup.exact.get(cand)
  }
  return null
}

function resolveGoImport(raw, goMod, lookup) {
  let sub = raw
  if (goMod && (raw === goMod || raw.startsWith(`${goMod}/`))) {
    sub = raw.slice(goMod.length).replace(/^\//, "")
  } else if (!raw.startsWith(".")) {
    // 尝试按目录尾段精确匹配本地包目录
    const low = raw.toLowerCase()
    if (!lookup.byDir.has(low)) return []
    sub = raw
  }
  const files = lookup.byDir.get(sub.toLowerCase()) ?? []
  return files.filter((p) => p.endsWith(".go") && !isTestFilePath(p))
}

function resolveRustImport(fromPath, raw, lookup) {
  const dir = dirname(fromPath)
  if (raw.startsWith("mod:")) {
    const name = raw.slice(4).toLowerCase()
    const baseDir = dir === "." ? "" : dir
    for (const cand of [
      slash(join(baseDir, `${name}.rs`)).toLowerCase(),
      slash(join(baseDir, name, "mod.rs")).toLowerCase(),
    ]) {
      if (lookup.exact.has(cand)) return lookup.exact.get(cand)
    }
    return null
  }
  const segs = raw.split("::").map((s) => s.replace(/\{.*$/, "").trim()).filter(Boolean)
  if (segs.length < 2) return null
  let baseDir = ""
  if (segs[0] === "crate") baseDir = fromPath.startsWith("src/") ? "src" : ""
  else if (segs[0] === "self") baseDir = dir === "." ? "" : dir
  else if (segs[0] === "super") baseDir = slash(dirname(dir === "." ? "" : dir)).replace(/^\.$/, "")
  const modSegs = segs.slice(1)
  for (let len = modSegs.length; len >= 1; len--) {
    const sub = modSegs.slice(0, len).join("/").toLowerCase()
    for (const cand of [
      slash(join(baseDir, `${sub}.rs`)).toLowerCase(),
      slash(join(baseDir, sub, "mod.rs")).toLowerCase(),
    ]) {
      if (lookup.exact.has(cand)) return lookup.exact.get(cand)
    }
  }
  return null
}

function resolveDocPath(fromDoc, raw, lookup) {
  const norm = slash(raw).replace(/^\.\//, "").toLowerCase()
  if (lookup.exact.has(norm)) return lookup.exact.get(norm)
  // 相对当前文档目录解析
  const fromDir = dirname(fromDoc)
  if (fromDir && fromDir !== ".") {
    const relJoined = slash(join(fromDir, raw)).replace(/^\.\//, "").toLowerCase()
    if (lookup.exact.has(relJoined)) return lookup.exact.get(relJoined)
  }
  // 后缀唯一匹配（如文档里写 `agent/planning-step.mjs` 匹配 `thincoder-core/agent/planning-step.mjs`）
  if (norm.includes("/")) {
    const suffix = `/${norm}`
    const hits = []
    for (const [k, v] of lookup.exact) {
      if (k.endsWith(suffix)) hits.push(v)
    }
    if (hits.length === 1) return hits[0]
  } else {
    // 裸文件名仅当全仓唯一时匹配（防 README.md 等重名误连）
    const hits = lookup.byBase.get(norm) ?? []
    if (hits.length === 1) return hits[0]
  }
  return null
}

/**
 * 按 `mtime_ms` + `size` 自动懒增量同步知识图谱，并重建受影响边。
 * 未改动项目仅做目录 stat 对比，~5–15ms 返回；改动后只重解析变更文件并原子重建边表。
 */
export function syncGraph(root, { maxColdFiles = 0 } = {}) {
  const absRoot = resolve(root)
  const hadDb = existsSync(graphDbPath(absRoot))
  if (!hadDb && maxColdFiles > 0) {
    const excludePrefixes = readExcludePrefixes(absRoot)
    const diskFiles = walkRepoFiles(absRoot, excludePrefixes)
    if (diskFiles.size > maxColdFiles) {
      return { db: null, skippedCold: true, changedCount: 0, deletedCount: 0, fileCount: diskFiles.size }
    }
  }
  const db = openGraphDb(absRoot)
  try {
    const excludePrefixes = readExcludePrefixes(absRoot)
    const diskFiles = walkRepoFiles(absRoot, excludePrefixes)
    const dbRows = db.prepare("SELECT path, kind, lang, mtime_ms, size, lines, namespace FROM files").all()
    const dbMap = new Map(dbRows.map((r) => [r.path, r]))

    const changed = []
    const deleted = []
    for (const [rel, info] of diskFiles) {
      const prev = dbMap.get(rel)
      if (!prev || prev.mtime_ms !== info.mtimeMs || prev.size !== info.size) {
        changed.push({ rel, info })
      }
    }
    for (const rel of dbMap.keys()) {
      if (!diskFiles.has(rel)) deleted.push(rel)
    }

    if (changed.length === 0 && deleted.length === 0) {
      return { db, changedCount: 0, deletedCount: 0, fileCount: dbRows.length }
    }

    db.exec("BEGIN")
    try {
      const delFile = db.prepare("DELETE FROM files WHERE path = ?")
      const delExp = db.prepare("DELETE FROM exports WHERE file = ?")
      const delRef = db.prepare("DELETE FROM raw_refs WHERE file = ?")
      const delHeading = db.prepare("DELETE FROM headings WHERE file = ?")
      const upsertFile = db.prepare(
        "INSERT OR REPLACE INTO files (path, kind, lang, mtime_ms, size, lines, namespace) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      const insExp = db.prepare("INSERT OR IGNORE INTO exports (file, symbol) VALUES (?, ?)")
      const insRef = db.prepare("INSERT INTO raw_refs (file, kind, raw, detail, line) VALUES (?, ?, ?, ?, ?)")
      const insHeading = db.prepare("INSERT INTO headings (file, title, level, line) VALUES (?, ?, ?, ?)")

      for (const rel of deleted) {
        delFile.run(rel)
        delExp.run(rel)
        delRef.run(rel)
        delHeading.run(rel)
      }

      for (const { rel, info } of changed) {
        let text = ""
        try { text = readFileSync(info.abs, "utf8") } catch { continue }
        const lines = countLines(text)
        delExp.run(rel)
        delRef.run(rel)
        delHeading.run(rel)

        if (info.kind === "doc") {
          upsertFile.run(rel, info.kind, info.lang, info.mtimeMs, info.size, lines, null)
          const parsed = parseMarkdownDoc(text)
          for (const pr of parsed.pathRefs) insRef.run(rel, "doc-path", pr.raw, "", pr.line)
          for (const sc of parsed.symbolCandidates) insRef.run(rel, "doc-sym", sc.symbol, "", sc.line)
          for (const h of parsed.headings) insHeading.run(rel, h.title, h.level, h.line)
        } else {
          const parsed = parseCodeFile(info.lang, text)
          upsertFile.run(rel, info.kind, info.lang, info.mtimeMs, info.size, lines, parsed.namespace ?? null)
          for (const sym of parsed.exports) insExp.run(rel, sym)
          for (const imp of parsed.imports) {
            insRef.run(rel, imp.global ? "cs-global-using" : "code-imp", imp.raw, imp.symbols.join(","), imp.line)
          }
          if (info.lang === "cs" && parsed.refs.length > 0) {
            insRef.run(rel, "cs-refs", "", parsed.refs.join(","), 1)
          }
        }
      }

      // 全量轻量重算 edges（基于内存中的 files + exports + raw_refs，几百个文件 < 15ms，保证跨文件引用零漂移）
      rebuildEdgesInTx(db, absRoot)
      db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('updated_at', ?)").run(new Date().toISOString())
      db.exec("COMMIT")
    } catch (err) {
      try { db.exec("ROLLBACK") } catch { /* ignore */ }
      throw err
    }

    const total = db.prepare("SELECT COUNT(*) AS n FROM files").get().n
    return { db, changedCount: changed.length, deletedCount: deleted.length, fileCount: total }
  } catch (err) {
    try { db.close() } catch { /* ignore */ }
    throw err
  }
}

function rebuildEdgesInTx(db, root) {
  db.exec("DELETE FROM edges")
  const files = db.prepare("SELECT path, kind, lang, lines, namespace FROM files").all()
  const lookup = buildFileLookup(files)
  const fileByPath = new Map(files.map((f) => [f.path, f]))

  // 导出符号 → 定义文件列表（仅统计非测试源码文件，供 doc-symbol 去噪求交集）
  const symbolToFiles = new Map()
  const expRows = db.prepare("SELECT file, symbol FROM exports").all()
  for (const { file, symbol } of expRows) {
    if (!lookup.fileExports.has(file)) lookup.fileExports.set(file, new Set())
    lookup.fileExports.get(file).add(symbol)
    const info = fileByPath.get(file)
    if (info?.kind === "code") {
      if (!symbolToFiles.has(symbol)) symbolToFiles.set(symbol, [])
      symbolToFiles.get(symbol).push(file)
    }
  }

  const goMod = readGoModulePrefix(root)
  const jsResolver = buildJsResolver(root, files)
  const rawRefs = db.prepare("SELECT file, kind, raw, detail, line FROM raw_refs").all()

  // 预收集 C# 文件引用的类型标识与 global using 命名空间（按顶层项目目录作用域归集）
  const csRefMap = new Map()
  const csGlobalUsings = new Map() // projectScope -> Set<namespace>
  const csScopeOf = (relPath) => {
    const idx = relPath.indexOf("/")
    return idx > 0 ? relPath.slice(0, idx).toLowerCase() : ""
  }
  for (const r of rawRefs) {
    if (r.kind === "cs-refs") csRefMap.set(r.file, new Set(r.detail.split(",").filter(Boolean)))
    else if (r.kind === "cs-global-using") {
      const sc = csScopeOf(r.file)
      if (!csGlobalUsings.has(sc)) csGlobalUsings.set(sc, new Set())
      csGlobalUsings.get(sc).add(r.raw)
    }
  }

  const insEdge = db.prepare(
    "INSERT OR IGNORE INTO edges (src, dst, kind, detail, line, state) VALUES (?, ?, ?, ?, ?, ?)",
  )

  for (const r of rawRefs) {
    const srcFile = fileByPath.get(r.file)
    if (!srcFile) continue

    if (r.kind === "code-imp") {
      if (srcFile.lang === "js" || srcFile.lang === "ts") {
        const dst = resolveJsImport(r.file, r.raw, lookup, jsResolver)
        if (dst && dst !== r.file) insEdge.run(r.file, dst, "imports", r.detail, r.line, "ok")
      } else if (srcFile.lang === "py") {
        const dst = resolvePyImport(r.file, r.raw, lookup)
        if (dst && dst !== r.file) insEdge.run(r.file, dst, "imports", r.detail, r.line, "ok")
      } else if (srcFile.lang === "go") {
        for (const dst of resolveGoImport(r.raw, goMod, lookup)) {
          if (dst !== r.file) insEdge.run(r.file, dst, "imports", r.raw, r.line, "ok")
        }
      } else if (srcFile.lang === "rs") {
        const dst = resolveRustImport(r.file, r.raw, lookup)
        if (dst && dst !== r.file) insEdge.run(r.file, dst, "imports", r.detail, r.line, "ok")
      } else if (srcFile.lang === "cs") {
        const candidates = lookup.byNamespace.get(r.raw) ?? []
        const usedIdents = csRefMap.get(r.file) ?? new Set()
        for (const dst of candidates) {
          if (dst === r.file) continue
          const exps = lookup.fileExports.get(dst)
          const matched = exps ? [...exps].filter((s) => usedIdents.has(s)) : []
          if (matched.length > 0 || candidates.length <= 3) {
            insEdge.run(r.file, dst, "imports", matched.join(","), r.line, "ok")
          }
        }
      }
      continue
    }

    if (r.kind === "doc-path") {
      const resolved = resolveDocPath(r.file, r.raw, lookup)
      if (resolved) {
        if (resolved === r.file) continue
        const dstInfo = fileByPath.get(resolved)
        const edgeKind = dstInfo?.kind === "doc" ? "doc-cites" : "doc-covers"
        insEdge.run(r.file, resolved, edgeKind, "", r.line, "ok")
      } else if (r.raw.includes("/")) {
        // 明确带目录路径但盘上不存在，记为断链便于 refs 反查
        const edgeKind = r.raw.toLowerCase().endsWith(".md") ? "doc-cites" : "doc-covers"
        insEdge.run(r.file, slash(r.raw), edgeKind, "", r.line, "missing")
      }
      continue
    }

    if (r.kind === "doc-sym") {
      // 只对「仓内真实导出且低歧义（<=3 处定义）」的符号建边，彻底过滤 v2/docs/open 等噪音
      const defs = symbolToFiles.get(r.raw)
      if (!defs || defs.length === 0 || defs.length > MAX_SYMBOL_AMBIGUITY) continue
      for (const dst of defs) {
        if (dst !== r.file) insEdge.run(r.file, dst, "doc-symbol", r.raw, r.line, "ok")
      }
    }
  }

  // C# 同命名空间互引 + 同项目 global using 命名空间互引
  for (const f of files) {
    if (f.lang !== "cs") continue
    const usedIdents = csRefMap.get(f.path)
    if (!usedIdents || usedIdents.size === 0) continue
    const nsSet = new Set()
    if (f.namespace) nsSet.add(f.namespace)
    const globals = csGlobalUsings.get(csScopeOf(f.path))
    if (globals) for (const g of globals) nsSet.add(g)
    for (const ns of nsSet) {
      const peers = lookup.byNamespace.get(ns) ?? []
      for (const dst of peers) {
        if (dst === f.path) continue
        const exps = lookup.fileExports.get(dst)
        if (!exps) continue
        const matched = [...exps].filter((s) => usedIdents.has(s))
        if (matched.length > 0) insEdge.run(f.path, dst, "imports", matched.join(","), 1, "ok")
      }
    }
  }
}
