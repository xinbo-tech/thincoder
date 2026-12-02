# 2026-11-30 · ledger-uid
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户裁定（2026-11-30）：「加一个GUID字段，这样团队台账还没启用的时候也能保证唯一性，团队台账的主键也改成GUID，将来这个字段就作为本地用户台账和团队台账之间的关联字段……C可以也先做起来。原有的本地台账ID不变了。」本批 = 三件中的 A（本地台账 uid 列）。。
> 台账 = #102（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 8b9236897a23a04d2f1ff6847dc38a79ad4fc380
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 设计（2026-11-30 · 用户裁定）

**要什么**：本地台账每行有一个**跨机唯一**的标识 `uid`，整数 `id` 原样不动。`uid` 是将来本地账与团队账的关联字段——团队账未启用时它也已存在，故唯一性不依赖服务端。

**四个判据**

1. **生成时机**：行创建时生成，UUIDv7（RFC 9562：48 位毫秒时间戳 + 4 位版本 7 + 12 位 rand_a + 2 位变体 + 62 位 rand_b）。选 v7 不选 v4 的理由：时间前缀让 `uid` 的字典序 = 创建序，将来按 `uid` 排序或做 keyset 游标不需要额外列。
2. **老库回填**：写面开库时对 `uid IS NULL` 的行逐行补生成。读面（`readOnly`）零 DDL / 零 ALTER / 零回填——与既有「读面不建库」同一条纪律。
3. **迁移保形**：`uid` 进 `DATA_COLUMNS`（迁移时逐字复制），并进 `TOLERATED_MISSING`（旧源库无该列 ⇒ 按 NULL 迁入，随后由回填补上）。**不保形就等于每次迁移换一批身份**，跨机链接当场断。
4. **唯一索引**：`items(uid)` 部分唯一索引（`WHERE uid IS NOT NULL`）——老库回填前允许 NULL 并存，回填后自然唯一。

**为什么整数 `id` 不动**：`id` 是给人读的（`#102`、批档头部、对话里的引用），`uid` 是给机器认的。两者职责不同，替换任何一个都会伤到另一面。

**机读清单**

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/ledger-db.mjs | 加 `newUid()` 生成器、DDL 加 `uid TEXT`、schema 版本 3→4、`ensureColumn` 补列、回填、部分唯一索引 |
| thincoder-core/ledger-cmd.mjs | `ledgerAdd` 的 INSERT 补 `uid` |
| thincoder-core/ledger-write-ops.mjs | `ledgerBindBatch` 的 INSERT 补 `uid` |
| thincoder-core/ledger-migrate.mjs | `DATA_COLUMNS` 加 `uid`、`TOLERATED_MISSING` 加 `uid` |
| docs/core/design/LEDGER.md | §2 持久字段加 `uid` 并写明四个判据 |
| docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md | ②1 字段表加 `uid`、④ 加一条验收 |
| test/tmp-ledger-uid.test.mjs | 本批单元测试（收口删除） |

**验收**

- 老库（无 `uid` 列）写面开库后：列存在、全行 `uid` 非空、互不重复。
- 新行（`ledgerAdd` ∥ `ledgerBindBatch`）落库即有 `uid`。
- 迁移后 `uid` 逐行不变（源库**有** `uid` 时）。
- 迁移后逐行有 `uid`（源库**无** `uid` 时当场生成、不留 NULL、互不重复）。
- 读面开库零 ALTER（旧库读后列仍不存在）。
- `node --check` 五档通过。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `docs/core/design/LEDGER.md` §2.2「容忍集是两列 `TOLERATED_MISSING = executor ∥ resume_when`」∥ 同档 §2「`uid` 进 `DATA_COLUMNS` 与 `TOLERATED_MISSING`」 |
| 2 | 🟡 | New | `thincoder-core/ledger-migrate.mjs` `runLedgerMigrate`（`openLedger` 回填先于 INSERT 循环）∥ `TOLERATED_MISSING` 注释「缺则迁入 NULL，由写面开库的回填补上」 |
| 3 | 🟡 | New | `test/rtm/batch-ledger.md` 21-1「`schemaVersion` = 3（现行结构的载荷值）」∥ `test/integration/ledger-read-cross-project.test.mjs`「assert.equal(p.schemaVersion, 4,」 |
| 4 | 🟡 | New | `docs/batches/2026-11-30-ledger-uid.md` §4 下的「### 实施记录（2026-11-30）」 |
| 5 | 🔵 | New | `thincoder-core/ledger-migrate.mjs`「13 数据列逐字复制（不含 id）+ id 重发」∥ 同档 `DATA_COLUMNS`「14 数据列」 |
| 6 | 🔵 | New | `test/tmp-ledger-uid.test.mjs`「夹具须在带盘符的路径上（win32）」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 2

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `docs/core/design/LEDGER.md` §2.2「容忍集是三列 `TOLERATED_MISSING = executor ∥ resume_when ∥ uid`」——与同档 §2「行身份」「`uid` 进 `DATA_COLUMNS` 与 `TOLERATED_MISSING`」同口径 |
| 2 | 🟡 | Fixed | `thincoder-core/ledger-migrate.mjs` `readRows`「缺 `uid` 的旧源：**当场生成**而不是留 NULL」——迁入行不再以 NULL 落库 |
| 3 | 🟡 | Fixed | `test/rtm/batch-ledger.md` 21-1「`schemaVersion` = 4（现行结构的载荷值）」——与 `ledger-read-cross-project.test.mjs` 的 `assert.equal(p.schemaVersion, 4,` 一致 |
| 4 | 🟡 | Fixed | `docs/batches/2026-11-30-ledger-uid.md` §4 落用户原话、§5 落「### 实施记录（2026-11-30）」；§6 无正文 |
| 5 | 🔵 | Fixed | `thincoder-core/ledger-migrate.mjs`「14 数据列逐字复制（不含 id）+ id 重发」∥ `ledger-read.mjs`「`id` + 14 数据列」∥ `ensureColumn`「三列共用一份」 |
| 6 | 🔵 | Fixed | `test/tmp-ledger-uid.test.mjs`「skip: process.platform !== "win32" ? "变体键由盘符翻转拼写生成，仅 win32 有盘符" : false」 |
| 7 | 🟡 | New | `docs/core/design/LEDGER.md` §2.2「缺的列全落在集内 ⇒ 按 NULL 映射照迁」∥ `thincoder-core/ledger-migrate.mjs` `TOLERATED_MISSING` 注释「缺则迁入 NULL，由写面开库的回填补上」——与同档 `readRows`「当场生成」相反；父侧修，不阻断（R7e 报并放行） |
| 8 | 🔵 | New | `test/tmp-ledger-uid.test.mjs`「行身份：迁移保形——源库有 uid 时逐行不变」——无「无 `uid` 旧源迁入」用例 |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 1

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `docs/core/design/LEDGER.md` §2.2「容忍集是三列 `TOLERATED_MISSING = executor ∥ resume_when ∥ uid`」——与同档 §2「行身份」「`uid` 进 `DATA_COLUMNS` 与 `TOLERATED_MISSING`」同口径 |
| 2 | 🟡 | Fixed | `thincoder-core/ledger-migrate.mjs` `readRows`「缺 `uid` 的旧源：**当场生成**而不是留 NULL」+ 代码 `values: DATA_COLUMNS.map((c) => (missing.includes(c) ? (c === "uid" ? newUid() : null) : r[c] ?? null))` |
| 3 | 🟡 | Fixed | `test/rtm/batch-ledger.md` 21-1「`schemaVersion` = 4（现行结构的载荷值）」 |
| 4 | 🟡 | Fixed | `docs/batches/2026-11-30-ledger-uid.md` §5「### 实施记录（2026-11-30）」；§4 只装用户原话与批次范围；§6 无正文 |
| 5 | 🔵 | Fixed | `thincoder-core/ledger-migrate.mjs`「14 数据列逐字复制（不含 id）+ id 重发」∥ `ledger-read.mjs`「`id` + 14 数据列」∥ `ensureColumn`「`executor` ∥ `resume_when` ∥ `uid` 三列共用一份」 |
| 6 | 🔵 | Fixed | `test/tmp-ledger-uid.test.mjs`「skip: process.platform !== "win32" ? "变体键由盘符翻转拼写生成，仅 win32 有盘符" : false」 |
| 7 | 🟡 | Fixed | `docs/core/design/LEDGER.md` §2.2「`uid` **当场生成**——留 NULL 会让迁入行在下次写面开库前无身份」∥ `TOLERATED_MISSING` 注释「前两列按 NULL 映射，`uid` **当场生成**」——两处已同口径 |
| 8 | 🔵 | Fixed | `test/tmp-ledger-uid.test.mjs`「行身份：无 uid 的旧源迁入后逐行有身份（不留 NULL）」——`--from` 显式指名，跨平台可跑；§2 验收清单同笔补「源库**无** `uid` 时当场生成、不留 NULL、互不重复」 |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 0

## §4 用户批准（主 agent）

用户原话（2026-11-30）：「我的观点是加一个GUID字段，这样团队台账还没启用的时候也能保证唯一性，团队台账的主键也改成GUID，将来这个字段就作为本地用户台账和团队台账之间的关联字段，这样现阶段也可以开始给团队台账建设打下基础。C可以也先做起来。原有的本地台账ID不变了。」

本批 = 三件中的 A（本地台账 `uid` 列）。B（团队台账主键）与 C（批档书写约定）另批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录（2026-11-30）

**落盘**

| 档 | 改动 |
|---|---|
| `thincoder-core/ledger-db.mjs` | 新增 `newUid()`（UUIDv7：`writeUIntBE(now,0,6)` + `randomBytes(10)` + 版本位 `0x70` + 变体位 `0x80`）；DDL `items` 加 `uid TEXT`；`LEDGER_SCHEMA_VERSION` 3→4；`openLedger` 写面加 `ensureColumn(db,"uid")` + `backfillUids(db)` + 部分唯一索引 `items_uid ... WHERE uid IS NOT NULL` |
| `thincoder-core/ledger-cmd.mjs` | `ledgerAdd` 的 INSERT 补 `uid` 列与 `newUid()` 值 |
| `thincoder-core/ledger-write-ops.mjs` | `ledgerBindBatch` 的 INSERT 补 `uid` 列与 `newUid()` 值 |
| `thincoder-core/ledger-migrate.mjs` | `DATA_COLUMNS` 末尾加 `uid`；`TOLERATED_MISSING` 加 `uid`；`readRows` 对缺 `uid` 的旧源当场生成（不留 NULL）；新增 `dedupSig`（去重签名不含 `uid`，等值核验仍用全列 `sig`） |
| `thincoder-core/ledger-read.mjs` | 载荷注释 12 数据列 → 14 |
| `docs/core/design/LEDGER.md` §2 ∥ §2.2 | 持久字段表加 `uid`；新增「行身份」四条判据；容忍集两列 → 三列 |
| `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md` | ②1 加 `uid`；④ 加 `AC-M2-43` |
| `test/integration/ledger-read-cross-project.test.mjs` | 21-1 的 `schemaVersion` 期望 3→4 |
| `test/rtm/batch-ledger.md` | 21-1 判据的载荷值 3→4 |

**验证读数**

- 本批单测 `test/tmp-ledger-uid.test.mjs` **4/4 绿**：UUIDv7 形与时间序 ∥ 老库写面补列回填 + 读面零 ALTER ∥ 新行落库即有 uid ∥ 迁移逐行保形
- 既有回归：`ledger-query-paging` **1/1** · `ledger-close-proof` **2/2** · `ledger-read-cross-project` **4/4**
- `doc_check` gate **PASS**
- 五档 `node --check` OK

**两处判断**

- `uid` 在 `DATA_COLUMNS` 里放**末尾**而不是紧跟 `id`：`writeGateFlag(values, projectRoot)` 按位置取 `values[1]`（status）与 `values[5]`（task_book），插在中间会让写门判错列且零报错。
- 迁移时缺 `uid` 的旧源**当场生成**而不是留 NULL：留 NULL 会让迁入行在下次写面开库前一直无身份，读面回 `uid: null`，与 `AC-M2-43` 不符。配套把去重签名与 `uid` 解耦（`dedupSig`），否则「同内容两行」不再去重。

## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：本地台账 `items` 加 `uid` 列（UUIDv7，跨机唯一行身份），整数 `id` 原样不动。四处落点：`ledger-db.mjs` 的生成器 + DDL + 写面回填 + 部分唯一索引；`ledger-cmd.mjs` / `ledger-write-ops.mjs` 两处 INSERT 补 `uid`；`ledger-migrate.mjs` 的 `DATA_COLUMNS` / `TOLERATED_MISSING` / `readRows` / `dedupSig`。

**评审**：三轮收敛。轮 1 changes-required（1🔴·4🟡·2🔵）→ 轮 2 pass（6 Fixed + 2 New）→ 轮 3 全 8 条 Fixed、无 Unfixed、无新发现。最有价值的两条：🔴「设计档 §2.2 容忍集仍写两列，与 §2 行身份第 4 条打架」——照 §2.2 实现会把本批要容忍的旧源判成拒跑；🟡「迁移时缺 `uid` 的旧源留 NULL，迁入行在下次写面开库前无身份」——与 `AC-M2-43` 不符，改为当场生成并配套 `dedupSig` 解耦去重。

**验证读数**：本批单测 5/5（收口已删）· `ledger-query-paging` 1/1 · `ledger-close-proof` 2/2 · `ledger-read-cross-project` 4/4 · `doc_check` gate PASS · 五档 `node --check` OK。

**未做**：B（团队台账主键 → `uid`）与 C（批档书写约定 `#N「title」`）另批——本批只交付用户裁定三件中的 A。
