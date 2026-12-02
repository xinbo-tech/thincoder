/**
 * ddl-v28.mjs — v28 段（团队台账主键 `id` → `uid` — 跨机唯一行身份；语义单源 = store/STORE.md §2 v28 段）。
 *
 * 为什么改主键：`id INTEGER PRIMARY KEY AUTOINCREMENT` 是**服务端本地**的全局自增号——它只在那一台服务器
 * 的库里成立。用户裁定（2026-11-30）把主键改成 UUIDv7，让团队账的行身份与本机账的 `uid` 同形，将来这个
 * 字段就是两账之间的关联字段。
 *
 * 为什么是表重建：SQLite 改不了既有表的主键。步序 = 建新表 → 逐行搬（每行铸新 uid）→ 删旧表 → 改名 →
 * 重建两索引。整段跑在 `migrations.mjs` 的单事务里（每段自带 `BEGIN`/`COMMIT`），中途抛错整段回滚。
 *
 * 旧整数 id **不保留**：用户裁定是「主键改成 GUID」，不是「加一列」。存量行的 uid 在迁移时逐行铸出。
 */
import { newUid } from "../uuid.mjs"

/** 新表 DDL（主键 = `uid`；其余列与 v20 逐字同形）。 */
const CREATE_V28 = `
CREATE TABLE team_ledger_items_v28 (
  uid        TEXT PRIMARY KEY,                  -- 跨机唯一行身份（UUIDv7——与本机台账 uid 同形）
  repo       TEXT NOT NULL,                     -- 仓标记（归一形 \`host[:port]/path\`；非 FK——项目删除不级联，KD-SV-147）
  status     TEXT NOT NULL CHECK(status IN ('待讨论','待设计','在途','待核销','已核销','已废弃')),
  title      TEXT NOT NULL,                     -- 标题（≤200——应用层校验）
  detail     TEXT,                              -- 正文/说明（≤4000；追认核销须非空）
  owner      TEXT NOT NULL,                     -- 负责人（统一用户名键——不要求现存账号）
  created_by TEXT NOT NULL,                     -- 写入者（用户名）
  created_at TEXT NOT NULL,
  updated_at TEXT,                              -- 老化行龄源 = updated_at ?? created_at（未决态 ∧ >30 天 ⇒ aged）
  closed_at  TEXT
);`

/** 收尾 DDL（删旧表 → 改名 → 重建两索引——索引名与 v20 逐字同）。 */
const FINISH_V28 = `
DROP TABLE team_ledger_items;
ALTER TABLE team_ledger_items_v28 RENAME TO team_ledger_items;
CREATE INDEX IF NOT EXISTS idx_team_ledger_repo_status ON team_ledger_items(repo, status);
CREATE INDEX IF NOT EXISTS idx_team_ledger_owner ON team_ledger_items(owner);
`

/**
 * v28 段本体（迁移链 `up(db)` 的形）：建新表 → 逐行搬并铸 uid → 删旧表改名重建索引。
 * 旧行按 `id` 升序搬（保持原创建序——uid 的时间前缀是铸的那一刻，不是原行的创建时刻）。
 * @param {import("node:sqlite").DatabaseSync} db
 */
export function migrateTeamLedgerToUid(db) {
  db.exec(CREATE_V28)
  const rows = db.prepare("SELECT * FROM team_ledger_items ORDER BY id").all()
  const ins = db.prepare(`INSERT INTO team_ledger_items_v28
    (uid, repo, status, title, detail, owner, created_by, created_at, updated_at, closed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  for (const r of rows) {
    ins.run(newUid(), r.repo, r.status, r.title, r.detail ?? null, r.owner, r.created_by, r.created_at, r.updated_at ?? null, r.closed_at ?? null)
  }
  db.exec(FINISH_V28)
}