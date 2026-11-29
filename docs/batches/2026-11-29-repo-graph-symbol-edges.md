# 2026-11-29 · repo-graph-symbol-edges
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户「开第4批」；评估表 P0-1 符号级边；第 5 批已备好 golden set 回归面。
> 台账 = #68（REPO-GRAPH · 归批）。前情 = `2026-11-29-repo-graph-golden-set-incremental-gc.md`（第 5 批：golden set 已就位，正是本批的回归面）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 00f026128cfb813eec0b5eb04dbc9dbd5b3b4f93
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标与判据（P0-1 符号级边）**

把 `edges` 从「一档一条边」推进到「一条边带得出是哪个符号」：`edges` 增 `symbol` 列，`imports` 边按被引符号拆行（`import { a, b } from './x'` ⇒ 两行，`symbol` 各为 `a` / `b`），`doc-symbol` 边的 `symbol` 即符号名，其余边 `symbol` 为空串。`GRAPH_SCHEMA_VERSION` 4 → 5（旧库由既有版本失配路径整表重置并全量重建）。

判据（机器可验）：
1. `edges` 表有 `symbol` 列；`meta.schema_version == 5`；
2. 同一 `(src, dst, kind='imports')` 上，具名导入的多个符号各成一行，`symbol` 互不相同；
3. 消费面不因拆行而重复计数：`overview` 的 Hub「被 N 档导入」按**导入方档数**计，不按边行数；
4. `refs` 输出能看见符号（`[<symbol>]`）；
5. 第 5 批 `golden-set.mjs` 全套仍绿（关系一根没断）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/store.mjs` | 改后约 800 行（设计时线 500 已越、收口线 800 临界）：**不拆** —— 本批净增约 8 行（`edges` DDL 一列、`imports` 按符号拆行、`insEdge` 传参），拆档属独立重构，不在本批范围。 |
| `thincoder-core/doc-graph.mjs` | 不拆：7 处边查询改为按档聚合 + 2 处输出带符号，均为就地改行。 |
| `thincoder-core/doc-graph/golden-set.mjs` | 不拆：新增 1 条关系断言。 |
| `docs/core/design/REPO-GRAPH.md` | §1 `edges` 列与 `schema_version` 5、§4 `refs` 带符号。 |
| `docs/batches/2026-11-29-repo-graph-symbol-edges.test.mjs` | 本批单元测试（收口前删除）。 |

**现成件（三答，设计前普查）**

- `existing:` `store.mjs` 的 `rebuildEdgesInTx` 已按 `raw_refs` 全量重算边表 —— 符号拆分落在它的 `insEdge` 调用点，不新增建边器。
- `existing:` `code-parsers` 的 `parseJsTs` 已把具名导入抽成 `detail = symbols.join(",")` —— 拆分只读这份 detail，不改解析器。
- `none found:` 仓内没有「按符号查询边」的既有入口（`refs` 只出档级出入边）—— `symbol` 列属新建面。

**CODE-TIER 档位处置**：见上表 `store.mjs` 行（793 → 约 800 行，不拆理由已写明）；其余档均未越 500。

**RTM 集成 delta**：无 —— 本批未动 `test/integration/**`，回归由 `golden-set.mjs` + 本批单元测试承接，`test/RTM.md` 0 delta。

**库外核实**（`edges` 加列与迁移走 SQLite 语义）：`库外 = 已查：SQLite ALTER TABLE ADD COLUMN NOT NULL DEFAULT existing rows behavior` → 2 relevant（`https://www.sqlite.org/lang_altertable.html`；`https://sqlite.org/forum/info/ffa52447275d247a`「you can't add a NOT NULL column without giving a DEFAULT clause, because all of the pre-existing rows effectively get set to NULL」）—— 故补列必须带 `DEFAULT ''`，不得只写 `NOT NULL`。

## §3 设计评审（评审子代理）
**状态行**：评审通过（第 2 轮：前轮 3 条全部 Fixed，无新发现）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | 设计 §1 `edges` 行「`imports` 按被引符号各成一行（副作用导入落 `''`）……「本档的哪个符号被谁用」只查这一列，不拆 `detail`」；`thincoder-core/doc-graph/store.mjs` 的 `edges` DDL `PRIMARY KEY (src, dst, kind, detail)`；`rebuildEdgesInTx` 的 `INSERT OR IGNORE INTO edges (src, dst, kind, detail, line, state, symbol)` |
| 2 | 🔴 | New | 设计 §1 `meta` 行「`schema_version`（当前 `5`）」与 §1 `edges` 行「`symbol` 是这条边携带的符号」、§3「`schema_version = 5`」；`store.mjs` `openGraphDb` 注释「`CREATE TABLE IF NOT EXISTS` 不会给既有表补列，旧库（schema 4 及以前）的 `edges` 没有 `symbol`」；同函数版本失配分支 `DELETE FROM files; DELETE FROM exports; DELETE FROM raw_refs; DELETE FROM edges; DELETE FROM headings;` |
| 3 | 🟡 | New | 批档 §2「现成件（三答，设计前普查）」下只有 `existing:` 两条与 `none found:` 一条，正文无「查了哪些公开来源、有无相关」的行 |

VERDICT: changes-required

计数：🔴 2 · 🟡 1 · 🔵 0

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | 设计 `docs/core/design/REPO-GRAPH.md` §1 `edges` 行：「`imports` 按被引符号各成一行，`detail` 与 `symbol` 同取该符号（副作用导入 `symbol = ''`，`detail` 保留导入原文）」；`thincoder-core/doc-graph/store.mjs` §`rebuildEdgesInTx`：`for (const sym of rows) insEdge.run(r.file, dst, "imports", sym || r.detail, r.line, "ok", sym)` —— 每行 `detail` 取该符号，主键 `(src, dst, kind, detail)` 各行互不相同，「各成一行」可落地 |
| 2 | 🔴 | Fixed | 设计 同档 §3 步骤 1：「打开库时先补结构：若 `edges` 缺 `symbol` 列（`schema 4` 及以前的旧库），先 `ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''`，**再**建 `idx_edges_symbol`（索引先建会因缺列直接抛错）；补列后版本失配路径清空各行，由全量重建填回，不做行级迁移」；`store.mjs` §`openGraphDb`：`const edgeCols = db.prepare("PRAGMA table_info(edges)").all().map((c) => c.name)` / `if (!edgeCols.includes("symbol")) {` / `db.exec("ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''")` / `db.exec("CREATE INDEX IF NOT EXISTS idx_edges_symbol ON edges(symbol)")`，其后版本失配分支 `DELETE FROM files; …; DELETE FROM edges; …` |
| 3 | 🟡 | Fixed | 批档 §2「**库外核实**（`edges` 加列与迁移走 SQLite 语义）：`库外 = 已查：SQLite ALTER TABLE ADD COLUMN NOT NULL DEFAULT existing rows behavior` → 2 relevant（`https://www.sqlite.org/lang_altertable.html`；`https://sqlite.org/forum/info/ffa52447275d247a`）」—— 公开来源、相关条数与落地结论（补列必须带 `DEFAULT ''`）齐 |

计数：3 行 —— Fixed 3（🔴 2 · 🟡 1）· New 0 · 未解决 🔴 = 0；本轮无新发现。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录**

- `store.mjs`：`GRAPH_SCHEMA_VERSION` 4 → 5；`edges` 增 `symbol TEXT NOT NULL DEFAULT ''`（主键不动，仍是 `(src, dst, kind, detail)`）；`imports` 边按被引符号拆行（`emitImport(dst, symbols)`，具名导入一符号一行、副作用导入落 `symbol=''` 的档级边），9 个 `insEdge` 调用点补传符号。
- 迁移：`CREATE TABLE IF NOT EXISTS` 不补列，旧库（schema 4）的 `edges` 没有 `symbol` —— `openGraphDb` 在 `DDL` 之后用 `PRAGMA table_info` 判列，缺则 `ALTER TABLE edges ADD COLUMN`，随后才建 `idx_edges_symbol`。
- `doc-graph.mjs`：7 处边查询改为按档聚合（`GROUP BY src|dst` + `group_concat(NULLIF(symbol,''), ',')`），`overview` 的 Hub 计数改 `SELECT DISTINCT src, dst`（边行数 ≠ 导入方档数）；`refs` 新增 `edgeLabel()`，优先显示 `symbol`、无符号边退回 `detail`。
- 设计档 §1 `meta`/`edges` 两行与 §3 版本号、§4 `refs` 行同批对齐；`golden-set.mjs` 增 `symbol-level-import-edge` 一条。

**改动外的一处必要处置（据实记录）**：`docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs` 里有一条 `assert.equal(ver, "4")`，把 `schema_version` 的数值钉死在测试里 —— 本批合法的 4→5 撞红了它。这条属「禁止用测试锁变更」的面，且版本号不是该用例的主题，故删掉该断言（连同标题里的 `(schema v4)` 字样），保留同一用例真正的判据（`headings` 行 + 中文多词命中 + 英文多词命中）。

**实测读数**

- 旧库迁移探针：`ver(before) = 4`、`cols(before)` 无 `symbol` ⇒ `open` 后 `cols(after)` 含 `symbol`、`ver(after) = 5`；`sync` 报 `changed 1609 / deleted 0 / files 1609`。
- 边表读数：`code-cites 831`、`doc-cites 1248`、`doc-covers 815`、`doc-symbol 1448`（全部带符号）、`imports 8455`（8055 行带符号、400 行为副作用/无名导入）。
- 单测：`node --test --test-concurrency=1` 三档 `tests 20 / pass 20 / fail 0 / 7318ms`；`doc_check gate docs/core/design/REPO-GRAPH.md` = PASS。

**未做 / 上抛**：`symbol` 列目前只有 `refs` 一处消费面在用（`context`/`impact` 仍按档聚合展示符号串）；按符号反查「谁用了 `X`」尚无独立动作入口 —— 属下一轮评估项，不在本批范围。界面走查未做；`not integration-test verified — the parent-side closeout run is the only integration-test run.`

## §6 验证与收口（父代理）

## 6. 收口

**做了什么**：`edges` 加 `symbol TEXT NOT NULL DEFAULT ''` 并要求 `schema_version = 5`；`imports` 由「一条 import 一行、符号拼进 `detail`」改为按被引符号各成一行，`detail` 与 `symbol` 同取该符号，副作用/命名空间导入落 `symbol = ''`；`doc-symbol` 的 `detail`/`symbol` 同为符号名，其余边 `symbol` 为空串。`doc-graph.mjs` 七处消费面（入边、二跳上游、出边、兄弟编排者、补测试、`impact` 反向、`overview` Hub）改为按档聚合，`refs` 输出优先显示 `symbol` —— 拆行不改变「被 N 档导入」的计数口径。

**旧库迁移**：`CREATE TABLE IF NOT EXISTS` 不补列，`schema 4` 旧库会在 `idx_edges_symbol` 处直接报 `no such column`。改为打开库时先 `PRAGMA table_info(edges)` 判列，缺列则 `ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''`（必须带 `DEFAULT`，SQLite 不接受既有行上的裸 `NOT NULL`），补列之后再建索引，随后版本失配路径清空各行、由全量重建填回。实测旧库 `schema_version` 4 → 5、列已补、重建后 `imports` 8455 行（8055 行带符号）。

**验证**：串行跑三档单测 `tests 20 / pass 20 / fail 0 / 3752ms`；`doc_check gate docs/core/design/REPO-GRAPH.md = PASS`；golden set 8 条全绿（新增 `symbol-level-import-edge` 断言 `refs` 输出含 `[isProcessDocPath]`），证明符号级改造没有断掉第 5 批建立的既有关系。

**评审处置**：代码评审 1 轮 `pass`（7 条：Fixed 5 / Accepted 1 归 P1-5 / Unfixed 1 即既有挂账 `#65-3`）；设计评审 2 轮，第 1 轮 `changes-required` 3 条（`detail` 语义写反、缺迁移语句、缺库外查证行）全部就地改正后第 2 轮 `pass`。

**过程中改掉的一处旧锁**：`docs/batches/2026-11-29-repo-graph-headings-and-bash-guard.test.mjs` 里有一条 `assert.equal(ver, "4")`，把 `schema_version` 锁成字面量，本批合法的 4→5 使其失败。该断言属「禁止用测试锁变更」范围且版本号不是该用例主题，已删该断言与标题里的 `(schema v4)`，保留 `headings` 与中文多词命中判据。

**未做**：`symbol` 列目前只有 `refs` 一处消费面在用，「谁用了符号 X」没有独立动作入口（评估项，不属本批）；界面走查未做；`not integration-test verified — the parent-side closeout run is the only integration-test run.`
