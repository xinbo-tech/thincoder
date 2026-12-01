/**
 * doc-graph/store.mjs — 图谱库同步门面：按 `(mtime_ms, size)` 懒增量同步 + 只重建边表的轻路径。
 *
 * 拆分后的职责边界（本档只留「什么时候重算」这一件事，其余各归其档）：
 * - `schema.mjs`：库结构、迁移顺序、图库路径与 `openGraphDb`；
 * - `walk.mjs`：哪些档入图（目录剪枝与过程档判据）；
 * - `resolvers.mjs`：一条 raw 引用落到仓内哪个真实路径（五语言 + 文档路径）；
 * - `edges.mjs`：从 `files`/`exports`/`raw_refs` 重算 `edges`。
 *
 * 对外签名不变：`openGraphDb` / `graphDbPath` / `graphKey` / `graphDirPath` / `_setGraphDirForTest` /
 * `_resetGraphDirForTest` 由本档原样再导出，既有消费方（`golden-set.mjs`、`gc-cmd.mjs`、
 * `rebuild-cmd.mjs`、两份集成档）一行不改照样 import 得动。
 *
 * 静态链路不暴露给端壳静态闭包：消费方动态 import 本模块（遵 W8 契约②）。
 */
import { createHash } from "node:crypto"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

import { parseCodeFile, parseMarkdownDoc } from "./code-parsers.mjs"
import { rebuildEdgesInTx } from "./edges.mjs"
import { PRUNE_INTERVAL_MS, STALE_GRAPH_MS, graphGc } from "./gc.mjs"
import { graphDbPath, graphDirPath, graphKey, openGraphDb } from "./schema.mjs"
import { countLines, walkRepoFiles } from "./walk.mjs"

export {
  _resetGraphDirForTest,
  _setGraphDirForTest,
  graphDbPath,
  graphDirPath,
  graphKey,
  openGraphDb,
} from "./schema.mjs"

// P2-9 增量：解析器签名 = 参与解析/扫档/落边的模块档的**内容**摘要。
// 早先用 `(mtime_ms, size)`：同尺寸同 mtime 的改写（复制保时、构建还原）判不出变化。
// 内容哈希补上这一层；拆分后凡影响「什么档入图 / 边怎么落」的子档一律在列 —— 漏掉一档就等于
// 改了判据却复用旧图（`#65-2` 的原始病灶）。
const PARSER_SOURCES = [
  "code-parsers.mjs",
  "process-docs.mjs",
  "walk.mjs",
  "resolvers.mjs",
  "edges.mjs",
  "store.mjs",
]

/**
 * 一组源档的内容摘要。仓内两个消费面：`parserSignature`（签名接线）与常驻集成用例
 * `test/integration/doc-anchor-graph.test.mjs` 的 43-7（判摘要本身对同尺寸同 mtime 改写敏感）。
 * @param {string} dir 目录绝对路径
 * @param {string[]} names 目录内的档名
 * @returns {string} 16 位 hex
 */
export function hashSourceFiles(dir, names) {
  const h = createHash("sha1")
  for (const name of names) {
    let body = null
    try { body = readFileSync(join(dir, name)) } catch { body = null }
    h.update(`${name}:`)
    h.update(body ?? "absent")
    h.update("|")
  }
  return h.digest("hex").slice(0, 16)
}

function parserSignature() {
  return hashSourceFiles(dirname(fileURLToPath(import.meta.url)), PARSER_SOURCES)
}

/**
 * 按 `mtime_ms` + `size` 自动懒增量同步知识图谱，并重建受影响边。
 * 未改动项目仅做目录 stat 对比，~5–15ms 返回；改动后只重解析变更文件并原子重建边表。
 * **对外建议入口**：内部经 `openGraphDb`（裸库面，`schema.mjs`）开库——不解析只开库的直调请走那边；
 * 返回形 `{ db, changedCount, deletedCount, fileCount }`（冷仓限额命中 ⇒ `{ db: null, skippedCold: true, … }`）。
 */
export function syncGraph(root, { maxColdFiles = 0, forceRebuild = false } = {}) {
  const absRoot = resolve(root)
  const hadDb = existsSync(graphDbPath(absRoot))
  if (!hadDb && maxColdFiles > 0) {
    const diskFiles = walkRepoFiles(absRoot)
    if (diskFiles.size > maxColdFiles) {
      return { db: null, skippedCold: true, changedCount: 0, deletedCount: 0, fileCount: diskFiles.size }
    }
  }
  const db = openGraphDb(absRoot)
  try {
    // P2-9：解析器签名变了（含首次建库 / 升级后首跑）⇒ 本次按全量重抽走一次，然后把新签名写回。
    const parserSig = parserSignature()
    const prevSig = db.prepare("SELECT value FROM meta WHERE key = 'parser_sig'").get()?.value ?? null
    const rebuildAll = forceRebuild || prevSig !== parserSig
    const diskFiles = walkRepoFiles(absRoot)
    const dbRows = db.prepare("SELECT path, kind, lang, mtime_ms, size, lines, namespace FROM files").all()
    const dbMap = new Map(dbRows.map((r) => [r.path, r]))

    const changed = []
    const deleted = []
    for (const [rel, info] of diskFiles) {
      const prev = dbMap.get(rel)
      // forceRebuild 语义 = 全量重抽：解析器 / store 改了但源档 mtime 未变时，增量检测看不到这层变化，只能强制重抽（P0-2 的边源在这里；下一次真改源码时自动落）。
      if (rebuildAll || !prev || prev.mtime_ms !== info.mtimeMs || prev.size !== info.size) {
        changed.push({ rel, info })
      }
    }
    for (const rel of dbMap.keys()) {
      if (!diskFiles.has(rel)) deleted.push(rel)
    }

    if (changed.length === 0 && deleted.length === 0 && !rebuildAll) {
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
            insRef.run(rel, imp.global ? "cs-global-using" : "code-imp", imp.raw, imp.detail ?? imp.symbols.join(","), imp.line)
          }
          // 定义面（SQL 专用）：裸名引用 `FROM t` / `CALL p` 在落边时要知道「谁声明了这个名字」。
          // 表与视图是 `FROM` 的两个合法目标，而它们的定义档名不一定是对象名（`bms/tables/sys/chart/sys_chart_of_account.sql`
          // 是视图、不是表），所以按 **声明** 记名，不按文件名猜。
          for (const t of parsed.tables ?? []) insRef.run(rel, "sql-table", t, "", 0)
          for (const v of parsed.views ?? []) insRef.run(rel, "sql-view", v, "", 0)
          // P0-2 源面（落边面见 edges.mjs）：代码头注 / 行注释引 `docs/**/*.md` 的设计档指路，落成 `code-cite` raw_ref。
          for (const dc of parsed.docCites ?? []) {
            insRef.run(rel, "code-cite", dc.raw, "", dc.line)
          }
          if (info.lang === "cs" && parsed.refs.length > 0) {
            insRef.run(rel, "cs-refs", "", parsed.refs.join(","), 1)
          }
        }
      }

      // 全量轻量重算 edges（基于内存中的 files + exports + raw_refs，几百个文件 < 15ms，保证跨文件引用零漂移）
      rebuildEdgesInTx(db, absRoot)
      db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('parser_sig', ?)").run(parserSig)
      db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('updated_at', ?)").run(new Date().toISOString())
      db.exec("COMMIT")
    } catch (err) {
      try { db.exec("ROLLBACK") } catch { /* ignore */ }
      throw err
    }

    const total = db.prepare("SELECT COUNT(*) AS n FROM files").get().n
    pruneStaleGraphsIfDue(db, absRoot)
    return { db, changedCount: changed.length, deletedCount: deleted.length, fileCount: total }
  } catch (err) {
    try { db.close() } catch { /* ignore */ }
    throw err
  }
}

/**
 * 只重建边表（`#65-4` 轻路径）：从**已落库的** `files` / `exports` / `raw_refs` 重算 `edges`，不重读源档。
 * 用途 = 边语义改动后、或 `edges` 与 raw 面漂了的时候；源档改了仍要 `syncGraph`（只有它会重解析）。
 * @param {string} root 项目根
 * @returns {{ok: boolean, edges: number, files: number, ms: number}}
 */
export function rebuildEdgesOnly(root) {
  const absRoot = resolve(String(root ?? "."))
  const started = Date.now()
  const db = openGraphDb(absRoot)
  try {
    db.exec("BEGIN")
    try {
      rebuildEdgesInTx(db, absRoot)
      db.exec("COMMIT")
    } catch (err) {
      try { db.exec("ROLLBACK") } catch { /* ignore */ }
      throw err
    }
    const edges = db.prepare("SELECT COUNT(*) AS n FROM edges").get().n
    const files = db.prepare("SELECT COUNT(*) AS n FROM files").get().n
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('updated_at', ?)").run(new Date().toISOString())

    return { ok: true, edges, files, ms: Date.now() - started }
  } finally {
    try { db.close() } catch { /* ignore */ }
  }
}

/**
 * P2-8 保守清理：每 `PRUNE_INTERVAL_MS` 最多跑一次，只删长期未用的图库档，不做 VACUUM。
 * 该不该跑由这里决定，判据（多久算旧、删谁）单源在 `gc.mjs`；`keepKeys` 永远含当前项目，绝不删正在用的库。
 * 失败绝不打断查询 —— 图库是纯缓存，清理出错下次再说。
 */
function pruneStaleGraphsIfDue(db, absRoot) {
  try {
    const now = Date.now()
    const last = Number(db.prepare("SELECT value FROM meta WHERE key = 'last_prune'").get()?.value ?? 0)
    if (last > 0 && now - last < PRUNE_INTERVAL_MS) return
    graphGc({ dir: graphDirPath(), keepKeys: [graphKey(absRoot)], staleAfterMs: STALE_GRAPH_MS, apply: true })
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('last_prune', ?)").run(String(now))
  } catch { /* 清理失败不影响查询 */ }
}
