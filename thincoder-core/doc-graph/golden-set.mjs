/**
 * doc-graph/golden-set.mjs — 知识图谱的 golden set 回归面（P2-10）。
 *
 * 判据只问**行为**，不问规模：每条要么断言「某个已知关系出现在输出里」，要么断言一条不变量。
 * 绝不锁总数、锁行号、锁原文 —— 仓库长大、文档增删都是正常的，锁规模会把正常变化变成红灯。
 *
 * 用途：第 4 批「符号级边」改 `edges` 结构时，先用它确认既有关系一根没断。
 */
import { existsSync } from "node:fs"
import { resolve } from "node:path"

/**
 * @typedef {{id: string, kind: "refs"|"impact"|"context"|"overview"|"invariant",
 *   query?: string, contains?: string[], readingPackIncludes?: string[],
 *   expect?: string}} GoldenQuery
 */

/** @type {GoldenQuery[]} */
export const GOLDEN_QUERIES = [
  {
    id: "code-cite-reaches-design-doc",
    kind: "refs",
    query: "thincoder-core/doc-graph.mjs",
    contains: ["--code-cites-->"],
    expect: "代码头注引的设计档要落成 code-cites 边（P0-2 的可观测面）",
  },
  {
    id: "design-doc-covers-source",
    kind: "refs",
    query: "docs/core/design/REPO-GRAPH.md",
    contains: ["--doc-covers-->"],
    expect: "设计档里写出的源码路径要落成 doc-covers 边",
  },
  {
    id: "context-pairs-requirements-with-design",
    kind: "context",
    query: "REPO-GRAPH.md",
    readingPackIncludes: ["docs/core/requirements/REPO-GRAPH.md"],
    expect: "同主题的需求档要自动配进必读包",
  },
  {
    id: "context-pack-has-target",
    kind: "context",
    query: "thincoder-core/doc-graph/store.mjs",
    readingPackIncludes: ["thincoder-core/doc-graph/store.mjs"],
    expect: "必读包必须含目标档本身（否则模型会漏读正在改的档）",
  },
  {
    id: "impact-lists-authoritative-doc",
    kind: "impact",
    query: "thincoder-core/doc-graph/store.mjs",
    contains: ["受影响权威文档"],
    expect: "impact 必须给出「改这个档要同轮核对哪些文档」这一段",
  },
  {
    id: "overview-lists-hubs",
    kind: "overview",
    contains: ["Top Hub"],
    expect: "overview 必须给出被导入最多的枢纽源码",
  },
  {
    id: "symbol-level-import-edge",
    kind: "refs",
    query: "thincoder-core/doc-graph.mjs",
    // 锁的是「具名导入的边要带出符号」这一行为，不是某个符号名：被导入的符号换名 / 换档时，把这里换成
    // 一个仍然被具名导入的符号即可（`store.mjs` 拆分后改指 `graphDbPath`，`doc-graph.mjs` 拆分后改指 `fmtItem`）。
    contains: ["--imports-->", "[fmtItem]"],
    expect: "具名导入的边要带出符号（P0-1 符号级边的可观测面）",
  },
  {
    id: "no-missing-edge-pointing-at-existing-file",
    kind: "invariant",
    expect: "missing 边不得指向盘上真实存在的档（那是「被排除出图」，不是断链 —— P1-4）",
  },
]

/**
 * 跑整套 golden set。
 * @returns {Promise<{total: number, passed: number, failed: number, results: Array<{id: string, pass: boolean, detail: string}>}>}
 */
export async function runGoldenSet(root) {
  const absRoot = resolve(String(root ?? "."))
  const mod = await import("../doc-graph.mjs")
  const results = []

  for (const item of GOLDEN_QUERIES) {
    let pass = false
    let detail = ""
    try {
      if (item.kind === "refs" || item.kind === "impact") {
        const text = item.kind === "refs"
          ? await mod.queryRefs(absRoot, item.query)
          : await mod.queryImpact(absRoot, item.query)
        const missing = (item.contains ?? []).filter((s) => !text.includes(s))
        pass = missing.length === 0
        detail = pass ? "ok" : `缺：${missing.join(" / ")}`
      } else if (item.kind === "context") {
        const pack = await mod.queryContextPack(absRoot, item.query)
        const paths = (pack?.readingPack ?? []).map((x) => x.path)
        const missing = (item.readingPackIncludes ?? []).filter((p) => !paths.includes(p))
        pass = missing.length === 0
        detail = pass ? "ok" : `必读包缺：${missing.join(" / ")}`
      } else if (item.kind === "overview") {
        const text = await mod.queryOverview(absRoot)
        const missing = (item.contains ?? []).filter((s) => !text.includes(s))
        pass = missing.length === 0
        detail = pass ? "ok" : `缺：${missing.join(" / ")}`
      } else if (item.kind === "invariant") {
        const { openGraphDb } = await import("./store.mjs")
        const db = openGraphDb(absRoot)
        try {
          const rows = db.prepare("SELECT src, dst FROM edges WHERE state = 'missing'").all()
          const bad = rows.filter((r) => existsSync(resolve(absRoot, r.dst)))
          pass = bad.length === 0
          detail = pass
            ? `ok（missing ${rows.length} 条，全部盘上不存在）`
            : `有 ${bad.length} 条 missing 指向盘上存在的档：${bad.slice(0, 3).map((r) => r.dst).join(" / ")}`
        } finally {
          try { db.close() } catch { /* ignore */ }
        }
      }
    } catch (err) {
      pass = false
      detail = `抛错：${String(err?.message ?? err)}`
    }
    results.push({ id: item.id, pass, detail })
  }

  const passed = results.filter((r) => r.pass).length
  return { total: results.length, passed, failed: results.length - passed, results }
}
