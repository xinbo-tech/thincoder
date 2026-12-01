/**
 * repo_graph 输出归属注解：文档分域、同域判断与断链迁移候选。
 * 纯路径/集合计算，不读盘、不碰 sqlite；真实文件集合由查询入口提供。
 */

const slash = (p) => String(p ?? "").replace(/\\/g, "/")
const DOC_LAYER_DIRS = new Set(["requirements", "design", "standards", "manuals"])

/** 文档根认到声明层目录（如 docs/core/design）；域是其直接子目录，根级文件单列。 */
export function docLocation(path) {
  const parts = slash(path).split("/").filter((p) => p && p !== ".")
  if (parts.length <= 1) return { root: ".", domain: "根级" }
  const layerIdx = parts.findIndex((p) => DOC_LAYER_DIRS.has(p.toLowerCase()))
  let rootEnd
  if (layerIdx >= 0) rootEnd = layerIdx + 1
  else rootEnd = parts.length - 1
  const root = parts.slice(0, rootEnd).join("/") || "."
  const rest = parts.slice(rootEnd)
  return { root, domain: rest.length > 1 ? rest[0] : "根级" }
}

export function sameDocDomain(a, b) {
  const da = docLocation(a)
  const db = docLocation(b)
  if (da.domain === "根级" || db.domain === "根级") {
    return da.root === db.root && da.domain === db.domain
  }
  return da.domain === db.domain
}

export function buildDocDistribution(docFiles) {
  const roots = new Map()
  for (const file of docFiles) {
    const { root, domain } = docLocation(file.path)
    if (!roots.has(root)) roots.set(root, { root, total: 0, domains: new Map() })
    const item = roots.get(root)
    item.total += 1
    item.domains.set(domain, (item.domains.get(domain) ?? 0) + 1)
  }
  return [...roots.values()]
    .map((item) => ({
      root: item.root,
      total: item.total,
      domains: [...item.domains.entries()]
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => a.root.localeCompare(b.root))
}

export function uniqueMigrationCandidate(missingPath, files) {
  const missing = slash(missingPath)
  const parts = missing.split("/")
  if (!parts.some((p) => DOC_LAYER_DIRS.has(p.toLowerCase()))) return ""
  const name = parts.at(-1)
  const extAt = name.lastIndexOf(".")
  if (!name || extAt <= 0) return ""
  const ext = name.slice(extAt)
  const sourceRoot = docLocation(missing).root
  const candidates = files.filter((file) => {
    if (file.kind !== "doc") return false
    const candidate = slash(file.path)
    const candidateName = candidate.split("/").at(-1)
    return candidate !== missing
      && candidateName === name
      && candidateName.slice(candidateName.lastIndexOf(".")) === ext
      && docLocation(candidate).root === sourceRoot
  })
  return candidates.length === 1 ? slash(candidates[0].path) : ""
}

export function formatDocDistribution(distribution, { compact = false } = {}) {
  if (distribution.length === 0) return compact ? [] : ["文档层分布：", "  - （无权威文档）"]
  const domainCap = compact ? 3 : 8
  const rows = distribution.map((root) => {
    const shown = root.domains.slice(0, domainCap)
    const rest = root.domains.length - shown.length
    const domains = shown.map((d) => `${d.name} ${d.count}`).join(" / ")
    const rootLabel = root.root === "." ? "根级文档" : `${root.root}/`
    return `  - ${rootLabel} ${root.total} 档 · ${domains}${rest > 0 ? ` / …（尚有 ${rest} 域）` : ""}`
  })
  return compact
    ? rows.map((row) => row.trimStart())
    : ["文档层分布（全部已入图非过程文档）：", ...rows]
}
