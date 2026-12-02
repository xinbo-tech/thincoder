/**
 * Pure glob cluster calculation. The caller owns indexing, rendering and truncation.
 * No database or filesystem state is read here.
 */
import { dirname } from "node:path"

function moduleKey(path) {
  const parts = path.split("/")
  if (parts.length === 1) return "(root)"
  return parts.length === 2 ? parts[0] : parts.slice(0, 2).join("/")
}

function makeClusters(model, architecture) {
  const groups = new Map()
  const membership = new Map()
  const ensure = (key, kind) => {
    if (!groups.has(key)) groups.set(key, { key, kind, paths: new Set() })
    return groups.get(key)
  }
  if (!architecture) {
    for (const [path, edges] of model.connectors) {
      for (const edge of edges) {
        if (membership.has(edge.dst)) continue
        membership.set(edge.dst, path)
        ensure(path, "orchestrator").paths.add(edge.dst)
      }
    }
  }
  for (const path of [...model.seeds].sort()) {
    if (membership.has(path)) continue
    const key = architecture ? moduleKey(path) : dirname(path)
    membership.set(path, key)
    ensure(key, "module").paths.add(path)
  }
  return [...groups.values()].sort((a, b) =>
    Number(a.kind !== "orchestrator") - Number(b.kind !== "orchestrator") ||
    b.paths.size - a.paths.size || a.key.localeCompare(b.key))
}

export function clusterGraph(model, architecture) {
  const groups = makeClusters(model, architecture)
  const groupOf = new Map()
  for (const group of groups) for (const path of group.paths) groupOf.set(path, group.key)
  const internalCounts = new Map(groups.map((group) => [group.key, 0]))
  for (const edge of model.internal) {
    if (groupOf.get(edge.src) === groupOf.get(edge.dst)) internalCounts.set(groupOf.get(edge.src), (internalCounts.get(groupOf.get(edge.src)) ?? 0) + 1)
  }
  return { groups, internalCounts }
}
