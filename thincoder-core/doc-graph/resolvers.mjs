/**
 * doc-graph/resolvers.mjs — 跨档引用的解析：把一条 raw 引用落到仓内真实路径。
 *
 * 五种语言各一支（JS/TS 含 monorepo 与 tsconfig paths、Python、Go、Rust、C# 命名空间由调用方处理），
 * 加文档路径（后缀唯一 / 裸名唯一）与文件查找索引 `buildFileLookup`。
 *
 * 全是纯函数：进 raw 串、出绝对仓内相对路径，不碰库、不落边 —— 落边在 `edges.mjs`。
 */
import { existsSync, readFileSync } from "node:fs"
import { basename, dirname, join } from "node:path"

import { isTestFilePath } from "./code-parsers.mjs"

const slash = (p) => String(p ?? "").replace(/\\/g, "/")

/** 构造文件查找索引（精确路径、无扩展名路径、文件名后缀、C# 命名空间、Go 包目录）。 */
export function buildFileLookup(files) {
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

export function readGoModulePrefix(root) {
  const goMod = join(root, "go.mod")
  if (!existsSync(goMod)) return null
  try {
    const m = /^\s*module\s+(\S+)/m.exec(readFileSync(goMod, "utf8"))
    return m ? m[1].trim() : null
  } catch {
    return null
  }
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
export function buildJsResolver(root, files) {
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

export function matchJsCandidate(baseLower, lookup) {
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

export function resolveJsImport(fromPath, raw, lookup, jsResolver) {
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

export function resolvePyImport(fromPath, raw, lookup) {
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

export function resolveGoImport(raw, goMod, lookup) {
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

export function resolveRustImport(fromPath, raw, lookup) {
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

export function resolveDocPath(fromDoc, raw, lookup) {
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
