/**
 * doc-graph/schema.mjs — 图谱库的结构与落盘位置（`openGraphDb` 是唯一建库入口）。
 *
 * 为什么单独一档：库结构（六张表 + 两套 kind 词表）、迁移顺序（补 `symbol` 列**再**建索引）、
 * 版本失配清表、以及 `~/.thincoder/graphs/<sha1(normalizeCwd(root))[:16]>.db` 的路径算法，
 * 原先与「目录扫描 / 导入解析 / 落边 / 增量同步」挤在一档 824 行里。结构改一次要在几个无关话题之间翻。
 *
 * 路径状态只有这一份：`_setGraphDirForTest` 改的是本档的 `graphDir`，`openGraphDb` 读的也是它 ——
 * 测试隔离与生产路径不可能指向两个目录。
 */
import { createHash } from "node:crypto"
import { mkdirSync } from "node:fs"
import { join, resolve } from "node:path"
import { DatabaseSync } from "node:sqlite"

import { configDir } from "../config-io.mjs"
import { normalizeCwd } from "../session-slots.mjs"

export const GRAPH_SCHEMA_VERSION = 5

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
  symbol TEXT NOT NULL DEFAULT '',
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

let graphDir = join(configDir, "graphs")
export function _setGraphDirForTest(dir) { graphDir = dir }
export function _resetGraphDirForTest() { graphDir = join(configDir, "graphs") }
/** 图库目录（`thincoder graph gc` 的唯一取法——不另造第二份路径来源）。 */
export function graphDirPath() { return graphDir }

export function graphKey(root) {
  return createHash("sha1").update(normalizeCwd(resolve(root))).digest("hex").slice(0, 16)
}

export function graphDbPath(root) {
  return join(graphDir, `${graphKey(root)}.db`)
}

/**
 * 唯一建库入口：开库 + DDL + 迁移（补 `symbol` 列 → 建索引 → 版本失配清表），返回裸 `DatabaseSync`。
 * **内部建库面**——只做「打开或建出一张结构最新的空库」，不解析任何源档。
 * 调用方二分：① 同步门面 `store.mjs` 的 `syncGraph` / `rebuildEdgesOnly`（要先解析落库请走它们，
 *  返回形 = `{ db, …读数 }`）；② 已知库新鲜的直调方（`gc-cmd.mjs` 只读、`rebuild-cmd.mjs` 配合重算）。
 */
export function openGraphDb(root) {
  mkdirSync(graphDir, { recursive: true })
  const dbPath = graphDbPath(root)
  const db = new DatabaseSync(dbPath)
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000;")
  db.exec(DDL)
  // P0-1 迁移：`CREATE TABLE IF NOT EXISTS` 不会给既有表补列，旧库（schema 4 及以前）的 `edges`
  // 没有 `symbol`。这里补一列；版本失配路径随后会清空行并由全量重建填回（不依赖行级迁移）。
  const edgeCols = db.prepare("PRAGMA table_info(edges)").all().map((c) => c.name)
  if (!edgeCols.includes("symbol")) {
    db.exec("ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''")
  }
  // 符号索引建在补列之后：旧库若先建索引会因缺列直接抛错（DDL 在迁移前执行）。
  db.exec("CREATE INDEX IF NOT EXISTS idx_edges_symbol ON edges(symbol)")
  const ver = db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value
  if (String(ver ?? "") !== String(GRAPH_SCHEMA_VERSION)) {
    db.exec("DELETE FROM files; DELETE FROM exports; DELETE FROM raw_refs; DELETE FROM edges; DELETE FROM headings;")
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', ?)").run(String(GRAPH_SCHEMA_VERSION))
  }
  return db
}
