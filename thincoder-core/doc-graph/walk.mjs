/**
 * doc-graph/walk.mjs — 工作树扫描：决定「哪些档入图」。
 *
 * 判据全部从这里出，别处不再另存一份：目录剪枝 `excludedDirPredicate`（`index.excludePaths` 前缀）、
 * 档过滤 `processDocPredicate`（过程档判据单源，住 `process-docs.mjs`）、构建产物/依赖树黑名单
 * （`skip-dirs.mjs` + 本档 `EXTRA_SKIP_DIRS`）、`>2MB` 大档跳过。
 *
 * 两把谓词分家的理由写在同一行旁边：过程档目录里可以有要入图的活测试，整棵剪掉会静默丢节点。
 */
import { readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

import { BUILD_ARTIFACT_DIRS, BUILD_ARTIFACT_DIR_PREFIXES } from "../skip-dirs.mjs"
import {
  CODE_EXTENSIONS,
  DOC_EXTENSIONS,
  detectLang,
  isTestFilePath,
} from "./code-parsers.mjs"
import { excludedDirPredicate, processDocPredicate } from "./process-docs.mjs"

const MAX_FILE_BYTES = 2 * 1024 * 1024 // 跳过 >2MB 生成物/大日志

const EXTRA_SKIP_DIRS = new Set([
  ".git", ".hg", ".svn", ".idea", ".vscode", ".cursor", ".thincoder",
  "node_modules", "vendor", "third_party", "bin", "obj", "target",
  "dist", "build", "out", "coverage", "__pycache__", ".venv", "venv",
  ".next", ".nuxt", ".turbo", ".cache", "_archive",
])

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
const relOf = (root, abs) => slash(relative(root, abs))

function isSkippedDir(name) {
  if (!name || name.startsWith(".")) return true
  if (EXTRA_SKIP_DIRS.has(name) || BUILD_ARTIFACT_DIRS.has(name)) return true
  if (BUILD_ARTIFACT_DIR_PREFIXES.some((p) => name.startsWith(p))) return true
  return false
}

/** 扫描工作树内受支持的源码与 Markdown 文档，返回 Map<relPath, { abs, kind, lang, mtimeMs, size }>。 */
export function walkRepoFiles(root) {
  const out = new Map()
  // 排除与过程档判据各一把，且两把都从 `declaration` 取（不另读 manifest，也不再持一份前缀比较）：
  // 目录剪枝只认 `index.excludePaths` 前缀（`excludedDirPredicate`），档过滤走完整过程档判据
  // （`processDocPredicate`）。两把分家是因为过程档目录里可以有要入图的活测试，整棵剪掉会静默丢节点。
  const isProcessDocInRepo = processDocPredicate(root)
  const skipDir = excludedDirPredicate(root)
  const walk = (dir) => {
    let entries
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const ent of entries) {
      if (ent.isSymbolicLink()) continue
      const abs = join(dir, ent.name)
      const rel = relOf(root, abs)
      if (!rel) continue
      if (ent.isDirectory()) {
        if (isSkippedDir(ent.name) || skipDir(rel)) continue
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
      if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue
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

export function countLines(text) {
  if (!text) return 0
  let n = 1
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) n++
  return n
}
