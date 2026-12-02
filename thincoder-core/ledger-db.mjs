/**
 * ledger-db.mjs — 台账 SQLite 连接 / DDL / 枚举常量（M2 模块拆分件——机制正文现住
 * docs/core/design/LEDGER.md，拆分计划已随旧模块档退役）。
 *
 * items 表 + 三 CHECK 枚举（kind / status / trigger）+ task_book 咬合 CHECK——枚举机械锁死
 * 靠 DDL（AC-M2-2），不靠应用层 if。归档 = 软删除（状态值，无物理 DELETE——KD-M2-4）。
 * 同库第二张表 `doc_edges`（文档锚点图的边）—— 同一 `db.exec`、同一文件，不新建第二个库。
 * 本档静态 import node:sqlite ⇒ 消费侧一律动态 import 本模块链（W8 契约②——KD-M2-3）。
 *
 * 项目根推导单源（`resolveLedgerRoot` = 判据本体 `owningProject` 的 `basis` 形状包装）+ 同级枚举
 * （`ledgerChildren`）居本档——键 / 库位 / 根同源（设计档 `LEDGER.md` §2.1「根解析面」/ §3.8）：
 * 读写同一判据（档在盘——项目 = 带 manifest 的目录；库在盘不算项目，台账无第二定义）。
 *
 * 落点（2026-09-17 用户裁定收正）：台账库**不在项目目录**——住用户数据目录
 * `~/.thincoder/ledger/<sha1(normalizeCwd(项目根绝对路径))[:16]>.db`（工作树外、天然不进 git；
 * 同区先例 = configDir 的 memory.db / tool-results）。项目根仅作**关联键**，不在项目内留任何文件。
 * 键归一（2026-09-25 批 ledger-key-normalize · 台账 #286）：盘符大写契约直引 `session-slots.mjs`
 * `normalizeCwd`——与 session / checkpoint / traces / peers 同契约，跨端同 cwd 同键同库。
 */
import { createHash, randomBytes } from "node:crypto"
import { existsSync, mkdirSync, opendirSync } from "node:fs"
import { join, resolve } from "node:path"
import { DatabaseSync } from "node:sqlite"

import { configDir } from "./config-io.mjs"
import { MANIFEST_REL, owningProject } from "./manifest.mjs"
// 无根报明面的候选来源 = 统一解析层（`docs/core/design/PATH-RESOLUTION.md` §2.3——本档不自持候选枚举）。
import { resolvePathTarget } from "./path-resolve.mjs"
// 归一步单源（KD-LN1——直引，不抽新 util：先例 = peer-domains.mjs / traces/trace-store.mjs）。
import { normalizeCwd } from "./session-slots.mjs"

/** 行身份（跨机唯一——**与整数 `id` 两件事**：`id` 给人读（`#102`、批档头部、对话引用），`uid` 给机器认
 *  （将来本地账 ↔ 团队账的关联字段）。UUIDv7（RFC 9562：48 位毫秒时间戳 + 4 位版本 7 + 12 位 rand_a +
 *  2 位变体 + 62 位 rand_b）——选 v7 不选 v4 的理由：时间前缀让字典序 = 创建序，将来按 `uid` 排序或做
 *  keyset 游标不需要额外列。
 *  @param {number} [now] 毫秒时间戳（注入缝——确定性用例）
 *  @returns {string} 36 字符 UUIDv7 文本形 */
export function newUid(now = Date.now()) {
  const b = Buffer.alloc(16)
  b.writeUIntBE(now, 0, 6) // 48 位毫秒时间戳（大端）——2^48 ms ≈ 公元 10889 年
  randomBytes(10).copy(b, 6) // 其余 80 位随机
  b[6] = (b[6] & 0x0f) | 0x70 // 版本 7
  b[8] = (b[8] & 0x3f) | 0x80 // 变体 10xx
  const h = b.toString("hex")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

/** 台账库目录（默认 = 用户数据目录；测试注入面 `_setLedgerDirForTest` 覆盖）。 */
let ledgerDir = join(configDir, "ledger")

/** 测试注入：覆盖台账库目录（同 `_setConfigPathForTest` 先例——测试不碰真实用户目录）。 */
export function _setLedgerDirForTest(dir) { ledgerDir = dir }
export function _resetLedgerDirForTest() { ledgerDir = join(configDir, "ledger") }

/** 台账库目录读数（设计档 §7.1 导出面）：键控库住它；迁移 / 审计面默认根 = 本值——备份 /
 *  回收目录取它的**兄弟位**（同派生于可覆盖基⇒ `_setLedgerDirForTest` 覆盖后三者同随）。 */
export function ledgerDirPath() { return ledgerDir }

/** 项目根 → 库键（**键式单源**——设计档 `LEDGER.md` §2.1：键只在**本函数**一处生成）：
 *  `sha1(normalizeCwd(root))` 取前 16 位——`normalizeCwd`（盘符统一大写）是唯一补丁面：`resolve()`
 *  已覆盖分隔符 / 点段 / 尾斜杠；非盘符段大小写**不折叠**（§2.1 不做段）。
 *  @param {string} root 项目根绝对路径
 *  @returns {string} 16 位十六进制键 */
export function ledgerKey(root) {
  return createHash("sha1").update(normalizeCwd(root)).digest("hex").slice(0, 16)
}

/** 键控库文件路径（根 → 库位）——**内部形**：族枚举 / 库路径解析内部构造库位时用它，**不得经
 *  `ledgerDbPath`**（互指即环，设计档 §3.8「无自指」）。库目录 = `ledgerDir`（`_setLedgerDirForTest` 覆盖 ⇒ 夹具根外零写）。 */
const keyedDbFile = (root) => join(ledgerDir, `${ledgerKey(root)}.db`)

/** 「已注册」判据（**唯一**事实）：该目录带项目声明档 `PROJECT-MANIFEST.json`。
 *  项目 = 带 manifest 的目录（`docs/core/requirements/ENGINEERING-MODE-V2-SPEC-MANIFEST.md` 的「解析模型与作用定位」节）——
 *  台账没有自己的「项目」定义：台账根 = 项目根，一个判据。 */
function isRegistered(dir) {
  return existsSync(join(dir, MANIFEST_REL))
}

/** 同级枚举上限（成本有界：父目录超此规模 = 缓存 / 临时等非仓族形态 → 退化空集）。
 *  2026-10-16 批 ledger-root-derivation 自 `ledger.mjs` 随迁（同级枚举：族发现单一消费面）。 */
export const MAX_SIBLING_SCAN = 100

/** 目录下**已注册**（档在盘——§2.1 单谓词）的直接子目录（目录名升序；不可读 ∥ 超限 ⇒ 空集；
 *  **惰性枚举 + 上限**——大目录零全量扫描）。消费面 = 族发现（`thincoder-core/ledger.mjs`）。
 *  `ledger` = 该子目录根的键控库路径（推算值 ⇒ 可能尚未在盘）。2026-10-16 批自 `ledger.mjs` 随迁。 */
export function ledgerChildren(dir) {
  const out = []
  let handle
  try { handle = opendirSync(dir) } catch { return out }
  try {
    let n = 0
    for (;;) {
      const ent = handle.readSync()
      if (!ent) break
      if (++n > MAX_SIBLING_SCAN) return []
      if (!ent.isDirectory()) continue
      const root = join(dir, ent.name)
      if (!isRegistered(root)) continue
      out.push({ root, ledger: keyedDbFile(root) })
    }
  } catch { /* 读中断 → 已得子集（尽力而为） */ }
  finally { try { handle.closeSync() } catch { /* 已关 */ } }
  return out.sort((a, b) => (a.root < b.root ? -1 : a.root > b.root ? 1 : 0))
}

/** 项目根推导**单源**（设计档 §2.1「根解析面」/ §3.8——读写同一判据、同一实现）：**判据本体的形状包装**
 *  = `owningProject(target, boundary)`（祖先链上溯的唯一实现——本档零自持上溯）+ `basis`。
 *  起点 = `target`（动作目标路径：目录 = 自身，文件 = 其所在目录）；界 = **会话锚**（越界即停——
 *  不越出工作目录去挂外层项目，也不向下找、不猜）；`basis` = `self`（目标自身即带档目录）∥
 *  `ancestor`（最近带档祖先）。「项目根报明 / 建档」由用点决定。
 *  **无自指**：本档不判库在盘（台账无第二定义——库在盘不算项目）。
 *  @param {string} [target] 动作目标路径（目录 | 文件则取其所在目录）
 *  @param {string} boundary 上溯上界（会话锚——**必传**；缺则该值缺失即失败，不落 `process.cwd()`）
 *  @returns {{root: string, basis: 'self'|'ancestor'}|null} 项目根 + 判据来源 / 无根（`null`） */
export function resolveLedgerRoot(target, boundary) {
  const start = resolve(target ?? ".")
  const edge = resolve(boundary)
  const root = owningProject(start, edge)
  return root ? { root, basis: root === start ? "self" : "ancestor" } : null
}

/** 无根文案（单源——`openLedger` 写面 ∥ `ledgerDbPath` ∥ 工具面读面（`ledger-tools.mjs`）共用同一句）：
 *  **只陈述事实**——起点 + 上溯上界（界内无项目根），不写「祖先链无已注册项目」这类越界断言：
 *  归属根可能就在界**之上**（界外）——那一格该句为假，读它会教人误判层级。
 *  锚态 = 工作区时追报下辖候选（报明面读数 = 统一解析层的 `ambiguous.candidates`——
 *  **只供报明，不参与取根**：取根仍以会话锚为界，`resolveLedgerRoot` 零改）。
 *  @param {string} start 起点（动作目标路径）
 *  @param {string} boundary 上溯上界（会话锚——**必传**）——与 `resolveLedgerRoot` 同一口径 */
export const noRootMessage = (start, boundary) => {
  const picked = resolvePathTarget(start, undefined, { kind: "dir", order: "root-first" })
  const edge = resolve(boundary)
  const tail = picked.state === "ambiguous" ? `；下辖候选项目：${picked.candidates.join(" ∥ ")}` : ""
  return `台账：自 ${start} 未找到项目根（向上找到 ${edge} 为止）${tail}`
}

/** 项目根 → 库路径（稳定键 = `ledgerKey` 前 16 位——路径唯一标识，不含分隔符）。
 *  **归单源**（2026-10-16 批 ledger-root-derivation）：根 = `resolveLedgerRoot(cwd, boundary)`——与读面 / 写面
 *  同一推导；无根 ⇒ 抛**同一**无根文案（键需根，不产第二答案）。
 *  `boundary` = 上溯上界（**会话锚**——设计档 §3.8「界（单源）」）：由调用方指名（**必传**）；
 *  进程工作目录不是界（CLI 的锚只是端 adapter 在装配期写入 `agent.cwd` 的取值）。
 *  v2 键归一（2026-09-25 批）：盘符本大写（CLI）⇒ 键恒等零变；小写盘符（VSC `uri.fsPath`）
 *  并入同键 ⇒ 同项目两端同库（收正前 = 同项目两键两库）。
 *  @param {string} [cwd] 动作目标路径
 *  @param {string} boundary 上溯上界（会话锚——**必传**） */
export function ledgerDbPath(cwd, boundary) {
  const start = resolve(cwd ?? ".")
  const derived = resolveLedgerRoot(start, boundary)
  if (!derived) throw new Error(noRootMessage(start, boundary))
  return keyedDbFile(derived.root)
}

/** 未决四态（「活条目」口径 = 计数单源 WHERE 集；已核销 / 已废弃 = 归档态）。 */
export const PENDING_STATUSES = ["待讨论", "待设计", "在途", "待核销"]

/** 老化阈值（天——口径 = 需求档；消费面 = `buildScan`（展示，`days` 可覆盖）+ `ledgerQuery` 逐行
 *  `aged`（查询面，`now` 可注入））。2026-10-07 批 ledger-tool：自 `ledger.mjs` 迁入（枚举常量档单源
 *  ——`ledgerQuery` 计算面直引本档，消 `ledger-cmd ↔ ledger.mjs` 新环；`ledger.mjs` 同名 re-export
 *  保公共面零变——LEDGER.md §13.4）。 */
export const AGING_DAYS = 30

/** `evidence` 判为太长的上限（字——设计档 `LEDGER.md` §5 P4 读数面单源）：过了这条线即判为太长，
 *  但**只出读数，不拒写**（读数非闸门——用户裁定「无限机检反感」；读数面 = `query` 逐行
 *  `evidenceTooLong` ∥ `count` 回报）。 */
export const EVIDENCE_TOO_LONG_MAX = 300

/** `query` 工具面每页行数（设计档 `LEDGER.md` §7.2「常量单源」）：分页在工具面做（核仍全量），
 *  带不带过滤条件都是这个数。**本档 = 唯一字面**——工具面取本常量；描述面两档（`tool-docs/ledger.md`
 *  ∥ `ledger-read.md`）写死该数字（模型读不到常量），同步判据 = 文案数字恒等 `String(QUERY_PAGE_SIZE)`。 */
export const QUERY_PAGE_SIZE = 10


/** 台账库结构版本（N2 标记**单源**——`PRAGMA user_version` 落标：写面开库 `v < 本值 ⇒ 置`；
 *  读面如实回读（旧库未标 = 0）；结构变更（新列 / 新表）同步升号——2026-10-03 read-data-interface 批。
 *  2 = `resume_when` 可空列（设计档 §3.4 P5）。
 *  3 = 同库第二张表 `doc_edges` 与两条索引（文档锚点图 · 机制单源 = `docs/core/design/LEDGER.md` §2
 *  ——边表与台账行住同一个 SQLite 文件，不新建第二个库；历史兼容面，现役图设计归 `docs/core/design/REPO-GRAPH.md`）。
 *  4 = `items.uid` 跨机唯一行身份（UUIDv7——设计档 §2「行身份」；整数 `id` 原样不动）。 */
export const LEDGER_SCHEMA_VERSION = 4

/** 六态允许迁移表（ledgerUpdate 迁移前判，不在表内 → 拒）。
 *  `待讨论 → 在途` 是建档点火边；`在途 / 待核销 → 待讨论` 是未完成行的退回边；
 *  `待核销 → 在途` 是重开或手工回退边。`已核销 / 已废弃` 都是终态，没有出边。 */
export const ALLOWED_MIGRATIONS = {
  "待讨论": ["待设计", "在途", "已废弃"],
  "待设计": ["在途", "已废弃"],
  "在途": ["待核销", "待讨论", "已废弃"],
  "待核销": ["已核销", "在途", "待讨论", "已废弃"],
  "已核销": [],
  "已废弃": [],
}

/** `doc_edges.kind` 的闭集（历史兼容边表 · 机制归属 = `docs/core/design/LEDGER.md` §2「同库保留历史
 *  `doc_edges` 表结构」；本常量即闭集单源，不另指设计档小节）。
 *  **一份闭集、两个消费面**：本档 DDL 的 CHECK 由它生成；查询面的 `kind` 收窄入参也按它校验
 *  （`doc-graph.mjs` 动态 import 本常量）——两边不各持一份字面，两份一漂就是「能存不能查」。 */
export const DOC_EDGE_KINDS = ["cites", "cites-req", "mentions-case", "case-file", "cites-symbol", "imports"]

/** 建表 DDL（幂等——设计档 §2.2 逐字；CHECK 字符串用单引号——KD7 实核）。
 *  两张表同一个 `db.exec`、同一个文件：`items`（台账行）∥ `doc_edges`（文档锚点图的边——机制单源 =
 *  `docs/core/design/LEDGER.md` §2「同库保留历史 `doc_edges` 表结构」）。边表的三值 `state` 与本档台账的
 *  六态无关：它是「目标在不在盘」的三态（`ok` ∥ `目标不在盘` ∥ `判不了存在性`），与 `doc_check` 的
 *  `档缺` / `unverified` 同义不同词。 */
const DDL = `
CREATE TABLE IF NOT EXISTS items (
  id         INTEGER PRIMARY KEY,
  uid        TEXT,                              -- 跨机唯一行身份（UUIDv7——§2「行身份」；老库回填，见 openLedger）
  kind       TEXT NOT NULL CHECK(kind IN ('requirement','tech_todo')),
  status     TEXT NOT NULL CHECK(status IN ('待讨论','待设计','在途','待核销','已核销','已废弃')),
  title      TEXT NOT NULL,
  board      TEXT,
  req_doc    TEXT,
  task_book  TEXT,
  evidence   TEXT,
  trigger    TEXT CHECK(trigger IN ('归批','条件','认账不排期') OR trigger IS NULL),
  executor   TEXT,
  created_at TEXT,
  updated_at TEXT,
  closed_at  TEXT,
  resume_when TEXT,
  CHECK (status NOT IN ('在途','待核销') OR (task_book IS NOT NULL AND task_book <> ''))
);
CREATE TABLE IF NOT EXISTS doc_edges (
  id         INTEGER PRIMARY KEY,
  src        TEXT NOT NULL,
  src_label  TEXT,
  kind       TEXT NOT NULL CHECK(kind IN (${DOC_EDGE_KINDS.map((k) => `'${k}'`).join(",")})),
  dst        TEXT NOT NULL,
  dst_label  TEXT,
  evidence   TEXT NOT NULL,
  state      TEXT NOT NULL CHECK(state IN ('ok','目标不在盘','判不了存在性')),
  scope      TEXT NOT NULL,
  scanned_at TEXT NOT NULL,
  UNIQUE(src, kind, dst, evidence)
);
CREATE INDEX IF NOT EXISTS doc_edges_dst ON doc_edges(dst);
CREATE INDEX IF NOT EXISTS doc_edges_scope ON doc_edges(scope);
`

/** 老库幂等迁移共件：items 表缺该可空列 ⇒ ALTER 补列（`executor` ∥ `resume_when` ∥ `uid` 三列共用一份
 *  「复判列在否」逻辑——设计档 §3.4 ∥ §2「行身份」）。判据 = PRAGMA table_info 实查（不猜版本号）；ALTER
 *  duplicate column 竞争 → 复核列在吞 / 不在抛真错。列存在性谓词抽成单元（param exists），
 *  便于并发竞争拍直测。K-LX5：老库零删改、零重建。 */
export function ensureColumn(db, name, { exists } = {}) {
  const columnExists = exists
    ?? (() => db.prepare("SELECT 1 FROM pragma_table_info('items') WHERE name = ?").get(name) !== undefined)
  if (columnExists()) return false
  try {
    db.exec(`ALTER TABLE items ADD COLUMN ${name} TEXT`)
    return true
  } catch (e) {
    if (columnExists()) return false // 并发竞争——另一连接已加列：吞
    throw new Error(`台账库 ${name} 列迁移失败：${e.message}`)
  }
}

/** `executor` 列补列（F-LX1——共件别名，公共面形零改）。 */
export const ensureExecutorColumn = (db, opts) => ensureColumn(db, "executor", opts)

/** 老库 `uid` 回填（设计档 §2「行身份」判据 2）：对 `uid IS NULL` 的行逐行补生成 UUIDv7。
 *  **只在写面开库跑**（读面 `readOnly` 零 DDL / 零 ALTER / 零回填——与「读面不建库」同一条纪律）。
 *  幂等：无 NULL 行时只是一次空 SELECT（自愈式——任何一次写面开库都把漏网行补齐）。
 *  @returns {number} 本笔回填行数（0 = 无待补） */
function backfillUids(db) {
  const rows = db.prepare("SELECT id FROM items WHERE uid IS NULL").all()
  if (rows.length === 0) return 0
  const upd = db.prepare("UPDATE items SET uid = ? WHERE id = ?")
  for (const r of rows) upd.run(newUid(), r.id)
  return rows.length
}

/** 只读态开库（read-data-interface 批 FR2③——readOnly 句柄 + **零 DDL / 零 ALTER**；先例 = 本包
 *  `ledger-migrate.mjs` 的 `openRead`）：文件必已在盘；items 表缺失探针 ⇒ 视同空账返回 null
 *  （非台账库的 SQLite 档 / 空档——观测面保持「空集」，文件零触）。不可开（坏档 / 非 SQLite）⇒
 *  抛（调用方按面处置：单范围 = 读错；族范围 = 不可读跳过）。 */
function openReadOnly(file) {
  let db
  try {
    db = new DatabaseSync(file, { readOnly: true })
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'items'").get() === undefined) {
      db.close()
      return null // 无 items 表 ⇒ 非台账库 ⇒ 空账（探针零写）
    }
    return db
  } catch (e) {
    try { db?.close() } catch { /* 已关 / 未开 */ }
    throw new Error(`台账库打开失败：${file}（${e.message}）`)
  }
}

/** 写面落标（N2）：`user_version` < 常量 ⇒ 置；≥ 常量不动（未来版本零回退）。只在写面开库调用。 */
function markSchemaVersion(db) {
  const v = Number(db.prepare("PRAGMA user_version").get().user_version ?? 0)
  if (v < LEDGER_SCHEMA_VERSION) db.exec(`PRAGMA user_version = ${LEDGER_SCHEMA_VERSION}`)
}

/** 开库（cwd = 「动作目标路径」；`boundary` = 上溯上界 / 会话锚）→ DatabaseSync 句柄 + 幂等建表 + 老库幂等迁移（executor 列）。
 *  **根推导**（设计档 §2.1 / §3.8）：项目根 = `resolveLedgerRoot(cwd, boundary)`——读写同一判据；嵌套取近者、
 *  容器锚不向下取根（无根 ⇒ 报明）。**无根（`null`）**：写面（`create:true`）抛（fail-loud、零落盘零建库）；读面空账
 *  （`null`——与「库不在 = 空账」同形）。
 *  读面（create=false）：库文件不存在 → 返回 null（读面不建库、无副作用）。
 *  写面（create=true）：库文件不存在自动建（台账目录随之创建）。
 *  **只读态**（readOnly=true——读面专用）：只读句柄 + 零 DDL / ALTER + items 探针（见 openReadOnly）；
 *  如实副作用：旧库（缺 executor 列）**读**不再自动补列——补列归写面开库；读出行缺列按 null 归一。
 *  「目录不存在」的真错照抛（fail-loud——先于推导，文案逐字零改）。
 *  `boundary` = 上溯上界（**会话锚**——设计档 §3.8「界（单源）」）：工具面传 `ctx.agent.cwd`（**必传**；
 *  缺则该值缺失即失败，不落 `process.cwd()`——进程工作目录不是界）。 */
export function openLedger(cwd, { create = false, readOnly = false, boundary } = {}) {
  const start = resolve(cwd ?? ".")
  if (!existsSync(start)) {
    throw new Error(`项目目录不存在：${start}——cwd 请给存在的项目根（相对路径按当前工作目录解析；缺省 = 会话项目根）`)
  }
  const derived = resolveLedgerRoot(start, boundary)
  if (!derived) {
    if (create) throw new Error(noRootMessage(start, boundary)) // 写面抛——零落盘零建库
    return null // 读面空账（两类同形：未注册目录 ∥ 目标落在界外的已注册项目——后者见 §3.8「界」；读面不抛）
  }
  const file = keyedDbFile(derived.root)
  if (!existsSync(file) && !create) return null
  if (readOnly) return openReadOnly(file)
  try { mkdirSync(ledgerDir, { recursive: true }) } catch { /* 已存在 / 并发建目录竞争——忽略 */ }
  const db = new DatabaseSync(file)
  try {
    db.exec(DDL)
    ensureColumn(db, "executor")
    ensureColumn(db, "resume_when")
    ensureColumn(db, "uid")
    backfillUids(db)
    // 部分唯一索引：回填前允许 NULL 并存（老库过渡态），回填后自然唯一。
    db.exec("CREATE UNIQUE INDEX IF NOT EXISTS items_uid ON items(uid) WHERE uid IS NOT NULL")
    markSchemaVersion(db)
  } catch (e) {
    db.close()
    throw new Error(`台账库打开失败：${file}（${e.message}）`)
  }
  return db
}

/** 时间戳统一口径（ISO 字符串——行龄源 = 时间戳差值，KD-M2-6）。 */
export const nowIso = () => new Date().toISOString()
