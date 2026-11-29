/**
 * doc-graph/gc.mjs — 图谱缓存库的保守清理与可选 VACUUM（P2-8）。
 *
 * 清理判据只有一条：库档 mtime 超过 `staleAfterMs` 未被用过（图库是纯缓存，删了下次查询自动重建），
 * 且其 key 不在 `keepKeys`（调用面用当前项目 key 指名，永不删正在用的库）。
 *
 * VACUUM 与删档分开，且只在 `apply: true` 时执行 —— 按 SQLite 官方语义：
 * 「A VACUUM will fail if there is an open transaction on the database connection that is attempting
 * to run the VACUUM... VACUUM (but not VACUUM INTO) is a write operation and so if another database
 * connection is holding a lock that prevents writes, then the VACUUM will fail」，且需要约两倍原库
 * 大小的空闲磁盘（`https://sqlite.org/lang_vacuum.html`）。因此它不适合挂在查询路径上。
 */
import { existsSync, readdirSync, rmSync, statSync } from "node:fs"
import { join } from "node:path"
import { DatabaseSync } from "node:sqlite"

export const STALE_GRAPH_MS = 30 * 24 * 60 * 60 * 1000
export const PRUNE_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000

const WAL_SUFFIXES = ["-wal", "-shm"]
const DB_SUFFIX = ".db"

function sizeOf(path) {
  try { return statSync(path).size } catch { return 0 }
}

function totalSize(dbPath) {
  return sizeOf(dbPath) + WAL_SUFFIXES.reduce((n, s) => n + sizeOf(dbPath + s), 0)
}

/**
 * 清理 / 压实 `~/.thincoder/graphs` 下的图库缓存。
 * @param {object} opts
 * @param {string} opts.dir 图库目录（由调用面传入，测试可用 `_setGraphDirForTest` 的同一目录）
 * @param {string[]} [opts.keepKeys] 永不清理的库 key（当前项目）
 * @param {number} [opts.staleAfterMs] 判旧的空闲阈值，默认 30 天
 * @param {boolean} [opts.vacuum] 是否对保留库跑 `wal_checkpoint(TRUNCATE)` + `VACUUM`（只在 apply 时执行）
 * @param {boolean} [opts.apply] false = 只报告不落盘（默认）
 * @param {number} [opts.now] 当前时间戳（测试注入）
 */
export function graphGc({
  dir,
  keepKeys = [],
  staleAfterMs = STALE_GRAPH_MS,
  vacuum = false,
  apply = false,
  now = Date.now(),
} = {}) {
  const report = { dir: dir ?? null, scanned: 0, stale: [], vacuumed: [], freedBytes: 0, applied: Boolean(apply) }
  if (!dir || !existsSync(dir)) return report
  let names = []
  try { names = readdirSync(dir) } catch { return report }
  const dbNames = names.filter((n) => n.endsWith(DB_SUFFIX))
  const keep = new Set(keepKeys.filter(Boolean))

  for (const name of dbNames) {
    report.scanned++
    const key = name.slice(0, -DB_SUFFIX.length)
    if (keep.has(key)) continue
    const dbPath = join(dir, name)
    let st
    try { st = statSync(dbPath) } catch { continue }
    const ageMs = Math.max(0, now - st.mtimeMs)
    if (ageMs < staleAfterMs) continue
    report.stale.push({ key, path: dbPath, ageMs, bytes: totalSize(dbPath) })
  }

  for (const item of report.stale) report.freedBytes += item.bytes

  if (apply) {
    for (const item of report.stale) {
      let removedBytes = 0
      for (const suffix of ["", ...WAL_SUFFIXES]) {
        const target = item.path + suffix
        const bytes = sizeOf(target)
        try {
          rmSync(target, { force: true })
          removedBytes += bytes
        } catch { /* 单档失败不掩整批；freedBytes 只记真删掉的字节 */ }
      }
      item.freedBytes = removedBytes
    }
    report.freedBytes = report.stale.reduce((n, i) => n + (i.freedBytes ?? 0), 0)
  }

  if (vacuum && apply) {
    for (const name of dbNames) {
      const key = name.slice(0, -DB_SUFFIX.length)
      // `keepKeys` 只约束「不删」，不约束「不压实」—— 当前项目库恰恰是最该压实的那个。
      if (report.stale.some((s) => s.key === key)) continue
      const dbPath = join(dir, name)
      const beforeBytes = totalSize(dbPath)
      let db = null
      try {
        db = new DatabaseSync(dbPath)
        if (db.isTransaction) {
          report.vacuumed.push({ key, path: dbPath, beforeBytes, afterBytes: beforeBytes, skipped: "open-transaction" })
          continue
        }
        db.exec("PRAGMA wal_checkpoint(TRUNCATE)")
        db.exec("VACUUM")
        report.vacuumed.push({ key, path: dbPath, beforeBytes, afterBytes: totalSize(dbPath) })
      } catch (err) {
        report.vacuumed.push({ key, path: dbPath, beforeBytes, afterBytes: beforeBytes, error: String(err?.message ?? err) })
      } finally {
        try { db?.close() } catch { /* ignore */ }
      }
    }
  }

  return report
}
