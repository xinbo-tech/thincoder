/**
 * doc-graph/rebuild-cmd.mjs — `thincoder graph rebuild` 的命令面（`#65-4` 的显式入口）。
 *
 * 为什么需要它：`edges` 是从 `files` / `exports` / `raw_refs` 重建出来的派生态。边语义改过之后、
 * 或 `edges` 与 raw 面漂了的时候，原先唯一的重算入口是 `syncGraph(..., { forceRebuild: true })`
 * ——那是**全档重抽**（重读并重解析每一个源档），代价远大于一次边重建。
 *
 * 界线说清：本命令只从**已落库的 `raw_refs`** 重算边，不读源档。源档改过（新增 / 删掉一条头注）
 * 仍要让一次查询触发 `syncGraph` 重新解析 —— 回执与设计档同此口径，不写成「改了源档跑一下就好」。
 *
 * 判根：`--root` 缺省时按 cwd 上溯（`resolveQueryRoot`）；判不出项目根就不猜 —— 在对的仓上重建是维护，
 * 在对的仓之外重建是白改一个缓存库。库不存在（还没查过图谱）也直接报错，不去凭空建一个空库。
 */
import { existsSync } from "node:fs"
import { resolve } from "node:path"

const USAGE = "Usage: thincoder graph rebuild [--root <dir>]"

/**
 * 只重建边表。
 * @param {string[]} args `graph rebuild` 之后的参数
 * @returns {Promise<number>} 进程退出码（0 成 ∥ 1 参数错 / 判根失败 / 库不存在）
 */
export async function runGraphRebuild(args = []) {
  const argv = Array.isArray(args) ? args.slice() : []
  let root = null

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--root") {
      const d = argv[++i]
      if (!d) {
        console.error(`[graph rebuild] --root 需要一个路径\n${USAGE}`)
        return 1
      }
      root = resolve(d)
      continue
    }
    console.error(`[graph rebuild] 未知参数 ${JSON.stringify(a)}\n${USAGE}`)
    return 1
  }

  let target = root
  if (!target) {
    try {
      const mod = await import("../doc-graph.mjs")
      const r = mod.resolveQueryRoot(process.cwd())
      if (!r.ok) {
        console.error(`[graph rebuild] 判不出项目根（${r.reason === "missing" ? "cwd 不存在" : "多项目父工作区"}）—— 传 --root <dir> 指名\n${USAGE}`)
        return 1
      }
      target = r.root
    } catch (err) {
      console.error(`[graph rebuild] 判根失败：${String(err?.message ?? err)}\n${USAGE}`)
      return 1
    }
  }

  const { graphDbPath, rebuildEdgesOnly } = await import("./store.mjs")
  if (!existsSync(graphDbPath(target))) {
    console.error(`[graph rebuild] ${target} 还没有图谱库 —— 先对这个仓调一次 repo_graph（任意动作）建库，再重建边表`)
    return 1
  }

  const out = rebuildEdgesOnly(target)
  if (out.files === 0) {
    // 库档在、但 raw 面是空的：典型来路是旧 schema（`openGraphDb` 已按版本清表）或半途留下的空库。
    // 这不是「重建成功」，而是这张库没有可重建的原料 —— 按失败报，否则用户会把 `档 0 · 边 0` 读成做完了。
    console.error(`[graph rebuild] ${target} 的图谱库没有可用 raw 面（0 档）—— 先对这个仓调一次 repo_graph 重建库，再谈边表`)
    return 1
  }
  console.log(`[graph rebuild] ${target} · 档 ${out.files} · 边 ${out.edges} · ${out.ms}ms`)
  console.log("[graph rebuild] 只从已落库的 raw_refs 重算边，未重读源档；源档改过请先查询一次触发 sync")
  return 0
}
