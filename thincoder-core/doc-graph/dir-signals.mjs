/**
 * dir-signals.mjs — 目录级图谱信号（`tree` 摘要模式的图列）。
 *
 * 为什么住在这里而不在 `tree.mjs`：`tree` 是**磁盘视角**（连没入图的目录也照列规模），
 * 而这三列是**索引视角**的读数。两者必须同源，否则同一个目录在 `tree` 与 `repo_graph(overview)`
 * 里给出两套数——2026-12-01 实测反馈的原话是「三份图三套口径，要靠手工加总」。
 * 所以判据只写一遍（入边按 `DISTINCT src,dst`、环用三色 DFS、入口 = 无仓内上游导入的源码档），
 * 与 `doc-graph.mjs` 的 `queryOverview` 完全一致；本档只多做「按目录聚合到行上」。
 *
 * 不碰磁盘：`tree` 的档数仍由它自己按同一套过滤数出来，图列是**附加**，不是替代。
 */
import { relative } from "node:path"

const parentOf = (dir) => {
  const i = dir.lastIndexOf("/")
  return i < 0 ? "" : dir.slice(0, i)
}

/** `""` 是仓根；每一级祖先都算，含自身。 */
function ancestors(dir) {
  const out = []
  let cur = dir
  for (;;) {
    out.push(cur)
    if (cur === "") break
    cur = parentOf(cur)
  }
  return out
}

const inSubtree = (dir, root) => root === "" || dir === root || dir.startsWith(`${root}/`)

/** 把绝对目录换成仓内相对目录（`/` 分隔）；出仓返回 `null`。 */
export function relDirOf(projectRoot, absDir) {
  const r = relative(projectRoot, absDir).replace(/\\/g, "/")
  if (r === "" || r === ".") return ""
  if (r === ".." || r.startsWith("../")) return null
  return r.replace(/\/+$/, "")
}

/** 多个目录的最长公共前缀（按路径段）。 */
function commonPrefix(dirs) {
  const lists = dirs.map((d) => (d === "" ? [] : d.split("/")))
  const first = lists[0] ?? []
  let n = 0
  while (n < first.length && lists.every((l) => l[n] === first[n])) n += 1
  return first.slice(0, n).join("/")
}

/**
 * 从已建好的图谱库算出四样东西，全部以**仓内相对目录**为键（`""` = 仓根）：
 *  - `crossInbound`：该目录子树被**子树之外**的目录依赖的入边数（目录行上的 `←N`）
 *  - `hub`：子树内被依赖最多的那个源码档（`hub name(N)`，只给 Top1）
 *  - `entries`：子树内没有任何仓内上游导入的源码档数（`入口 N`）
 *  - `cycles`：目录级环，带其公共祖先 `lca` 与可读标签（`⚠环 a↔b`）
 */
export function buildDirSignals(db) {
  const files = db.prepare("SELECT path, kind FROM files").all()
  const byPath = new Map(files.map((f) => [f.path, f]))
  const edges = db.prepare("SELECT DISTINCT src, dst FROM edges WHERE kind = 'imports' AND state = 'ok'").all()

  const inboundOfFile = new Map()
  const dirDeps = new Map()
  const crossPairs = []
  for (const { src, dst } of edges) {
    const sf = byPath.get(src)
    const df = byPath.get(dst)
    // 与 overview 同一条判据：只有 code → code 的导入才算（doc/test 边不进这几列）
    if (!sf || !df || sf.kind !== "code" || df.kind !== "code") continue
    inboundOfFile.set(dst, (inboundOfFile.get(dst) ?? 0) + 1)
    const sd = parentOf(src)
    const dd = parentOf(dst)
    if (sd === dd) continue
    if (!dirDeps.has(sd)) dirDeps.set(sd, new Set())
    dirDeps.get(sd).add(dd)
    crossPairs.push([sd, dd])
  }

  // 跨目录入边按子树累加：一条边 (sd → dd) 对 dd 的每一级祖先 A 都有贡献，
  // 但只当 sd 不在 A 之下时它才是「从外面打进来的」——`A = 仓根` 因此恒不受贡献（根本身没有外面）。
  const crossInbound = new Map()
  for (const [sd, dd] of crossPairs) {
    for (const a of ancestors(dd)) {
      if (inSubtree(sd, a)) continue
      crossInbound.set(a, (crossInbound.get(a) ?? 0) + 1)
    }
  }

  const hub = new Map()
  const entryCount = new Map()
  for (const f of files) {
    if (f.kind !== "code") continue
    const n = inboundOfFile.get(f.path) ?? 0
    const chain = ancestors(parentOf(f.path))
    if (n === 0) {
      for (const a of chain) entryCount.set(a, (entryCount.get(a) ?? 0) + 1)
      continue
    }
    for (const a of chain) {
      const cur = hub.get(a)
      if (!cur || n > cur.count || (n === cur.count && f.path.localeCompare(cur.file) < 0)) {
        hub.set(a, { file: f.path, count: n })
      }
    }
  }

  return { crossInbound, hub, entries: entryCount, cycles: findDirCycles(dirDeps), inboundOfFile }
}

/**
 * 子树内入度最高几个源码档（`hubs: name(492)`）。`ls` 的目录行用 Top2、`tree` 用 Top1；
 * 两处必须同源：数来自 `buildDirSignals` 交回的 `inboundOfFile`（DISTINCT src,dst · code→code），
 * 排序也与 `hub` 那条判据一致（度数降序、同度按路径升序）——否则同一个档在两个工具里写出两个数。
 */
export function topInbound(files, inboundOfFile, n = 2) {
  const out = []
  for (const file of files) {
    const count = inboundOfFile.get(file) ?? 0
    if (count > 0) out.push({ file, count })
  }
  out.sort((a, b) => b.count - a.count || a.file.localeCompare(b.file))
  return out.slice(0, n)
}

/** 目录级环：三色 DFS（与 `doc-graph.mjs` 的 overview 同一实现，方向 = 依赖方向）。 */
function findDirCycles(dirDeps) {
  const WHITE = 0
  const GRAY = 1
  const BLACK = 2
  const color = new Map()
  const raw = []
  const path = []
  const dfs = (node) => {
    color.set(node, GRAY)
    path.push(node)
    for (const nxt of [...(dirDeps.get(node) ?? [])].sort()) {
      const c = color.get(nxt) ?? WHITE
      if (c === WHITE) dfs(nxt)
      else if (c === GRAY) {
        const at = path.indexOf(nxt)
        if (at >= 0) raw.push([...path.slice(at)])
      }
    }
    path.pop()
    color.set(node, BLACK)
  }
  for (const d of [...dirDeps.keys()].sort()) {
    if ((color.get(d) ?? WHITE) === WHITE) dfs(d)
  }

  const out = []
  const seen = new Set()
  for (const nodes of raw) {
    const lca = commonPrefix(nodes)
    // 标签取「LCA 之下第一段」：`case↔doc` 读得出是 v2 下的两个子目录；跨库环则落到仓根，
    // 标签变成 `bms_v2↔bms_op`——那不是失败，是那个环真的横跨两大目录。
    const keys = []
    for (const n of nodes) {
      // LCA 自身也可能是环里的节点（`procedures → v2_acc/… → procedures`）——那样标签若只写
      // 剩下的那一段，读者看不出对端是谁；记 `自身` 才读得出「这层和它下面某层互相依赖」。
      const seg = n === lca ? "自身" : n.slice(lca === "" ? 0 : lca.length + 1).split("/")[0]
      if (seg && !keys.includes(seg)) keys.push(seg)
    }
    const id = `${lca}\u0000${keys.join("\u0000")}`
    if (seen.has(id)) continue
    seen.add(id)
    const shown = keys.slice(0, 3).join("↔")
    out.push({ lca, nodes, label: keys.length > 3 ? `${shown}+${keys.length - 3}` : shown })
  }
  return out
}
