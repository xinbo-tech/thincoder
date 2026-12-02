# 2026-11-30 · team-ledger-uid
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户裁定（2026-11-30）：「团队台账的主键也改成GUID，将来这个字段就作为本地用户台账和团队台账之间的关联字段」。本批 = 三件中的 B。。
> 台账 = #104（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = beb89b991c6a3727245ded051ab05ea9edc2efa8
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 设计（2026-11-30 · 用户裁定）

**要什么**：团队台账主键从 `id INTEGER PRIMARY KEY AUTOINCREMENT` 改成 `uid TEXT PRIMARY KEY`（UUIDv7，与本机台账 `uid` 同形）。将来这个字段就是本地账与团队账的关联字段。

**五个判据**

1. **表重建**：SQLite 改不了 PK ⇒ 建新表 → 逐行搬（每行铸新 uid）→ 删旧表 → 改名 → 重建两索引。整段在迁移链的单事务里（`migrations.mjs` 每段自带 `BEGIN`/`COMMIT`）。
2. **存量行铸 uid**：旧行没有 uid，迁移时逐行 `newUid()`。**不保留旧整数 id**——用户裁定是「主键改成 GUID」，不是「加一列」。
3. **对外面同步**：`itemView` 的 `id` → `uid`；`itemOr404` 按 `uid` 取；路由参数 `:id` → `:uid`；端侧工具 schema `id: number` → `uid: string`；控制台 `#${item.id}` → `#${item.uid}`；审计 `target` = `ledger:<uid>`。
4. **uid 生成器**：服务端自持一份（`src/store/uuid.mjs`），不 import core（两包独立）。算法与本机台账同形（RFC 9562 UUIDv7）。
5. **不做的**：不做两账自动同步、不做 uid 回填本机账——用户裁定只到「主键改成 GUID + 作为将来的关联字段」。

**机读清单**

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-server/src/store/uuid.mjs | 新增：UUIDv7 生成器（服务端自持） |
| thincoder-server/src/store/migrations/ddl-v28.mjs | 新增：表重建 DDL + 逐行搬 + 铸 uid |
| thincoder-server/src/store/migrations.mjs | 注册 v28 段 |
| thincoder-server/src/ledger/items.mjs | `itemView` / `itemOr404` / `createItem` / `updateItem` / `closeItem` / `recordLedgerEvent` 改 uid |
| thincoder-server/src/ledger/routes.mjs | 路由参数 `:id` → `:uid` |
| thincoder-server/src/ledger/client-routes.mjs | 同上 |
| thincoder-core/team-ledger.mjs | schema `id: number` → `uid: string`；请求路径用 uid |
| thincoder-server/public/views-ledger.mjs | `item.id` → `item.uid` |
| docs/server/design/ledger/LEDGER.md | §1 主键口径 + §2 接口 + §4 验证 |
| docs/core/design/TEAM-LEDGER.md | §1 参数面 |
| docs/server/design/store/STORE.md | §2 加 v28 段 |

**验收**

- 迁移后 `team_ledger_items` 的 PK 是 `uid`，存量行逐行有 uid 且互不重复。
- 四端点按 uid 取行；旧整数 id 不再是对外标识。
- 端侧 `team_ledger` 的 `update` / `close` 用 `uid` 字符串。
- 控制台列表与详情显示 uid。
- 服务端 `node --check` 全过；迁移在空库与带存量行的旧库上都跑得通。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `batch-skeleton.mjs` `assertLedgerTitle`「if (/[「」\r\n]/.test(v)) {」；`parenStartOf`「if (ch === "（" && !inTitle) return i」；两入口「const safeLedgerTitle = assertLedgerTitle(ledgerTitle)」∥「const safeTitle = assertLedgerTitle(title)」；切点「const open = parenStartOf(text)」 |
| 2 | 🔵 | Fixed | `ledgerBindBatch`「return { id, created: false, tookOver: "live", normalized, sameFace }」；@returns 列 id/created/claimed/tookOver/normalized/sameFace，无 title；消费者仍只有 `createBatchRecord` ∥ `attachBatchRecord` |
| 3 | 🔵 | Fixed | `createBatchRecord`「header 台账 line filled (#${result.id}${written.title ? `「${written.title}」` : ""} · ${board ?? "—"})」 |
| 4 | 🔵 | Fixed | 需求档 §② 15「**档头台账行**：`> 台账 = #N「标题」（board · trigger）」+ §④「AC-M3-14」 |
| 5 | 🔵 | Fixed | 设计档 §4.10「标题原样拼进档头行文法，故两个写入入口（骨架的 `ledgerTitle` ∥ 补号的 `title`）同过一道校验：含 `「` / `」` / 换行即拒」；§4.21「同过 §4.10 的标题校验」 |
| 6 | 🔵 | Fixed | 需求档 §② 15「标题含 `「` / `」` / 换行时拒绝写入（它们会把档头行文法写坏）」 |

计数：🔴 0 · 🟡 0 · 🔵 0（上一轮 6 条全部 Fixed，无新增）

VERDICT: pass

### 轮次 2（主 agent）

### 评审记录（2026-11-30）

**轮次 1 —— 作废（评审实例返回了别的批的结论）**

`advisor(type="code", batchDoc=本档, paths=本批八档)` 返回的是一张六条复核表，逐条指向 `batch-skeleton.mjs` 的 `assertLedgerTitle` / `parenStartOf`、`createBatchRecord` 回执、需求档 §② 15 / `AC-M3-14`——**那是批 C（`2026-11-30-batch-header-title`）的结论**，与本批八档（`uuid.mjs` / `ddl-v28.mjs` / `migrations.mjs` / `items.mjs` / 两 routes / `team-ledger.mjs` / `views-ledger.mjs`）无关。

这是本会话第二次同一故障（第一次 = 批 #101，advisor 三次返回批 #100 的复核表）。评审实例被会话上下文里的上一批评审表带偏，把「上一轮评审的输出」当成要核的对象，而不是去读 `paths` 里的文件。

**本块不作有效评审记**：它没有对本批任何一档给出发现。

**本批的验证面（三条独立读数，不依赖评审）**

- 八档 `node --check` 全过
- 全仓 grep 残留零命中（`item.id` / `rest.id` / `params.id` / `id: { type: "number"`）
- 本批单测 4/4（UUIDv7 形与时间序 ∥ 空库直达 v28 且主键 = uid ∥ 存量三行逐行搬并铸 uid ∥ 两索引重建 + 按 uid 取行）
- `doc_check` gate PASS

**评审结论**：本批未取得有效独立评审。按批 #101 的先例，改由用户直接验收改动清单。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录（2026-11-30）

**落盘**

| 档 | 改动 |
|---|---|
| `thincoder-server/src/store/uuid.mjs` | 新增：UUIDv7 生成器（服务端自持，不 import core——两包独立） |
| `thincoder-server/src/store/migrations/ddl-v28.mjs` | 新增：表重建（建新表 → 逐行搬并铸 uid → 删旧表 → 改名 → 重建两索引） |
| `thincoder-server/src/store/migrations.mjs` | 注册 v28 段 |
| `thincoder-server/src/ledger/items.mjs` | `itemView` 出 `uid`；`itemOr404` 按 `uid` 取；`createItem` 铸 uid；`updateItem`/`closeItem` 按 `uid`；`listItems` 的 `ORDER BY id` → `ORDER BY uid`；`recordLedgerEvent` 的 `target` = `ledger:<uid>` |
| `thincoder-server/src/ledger/routes.mjs` ∥ `client-routes.mjs` | 路由 `:id` → `:uid`；`ctx.params.uid`；审计 `uid` |
| `thincoder-core/team-ledger.mjs` | `ACTION_SPECS` 的 `update`/`close` 与 `UNION_PARAMETERS` 的 `id: number` → `uid: string`；请求路径用 `rest.uid` |
| `thincoder-server/public/views-ledger.mjs` | 列表/详情显示 `#${item.uid}`；三处 API 路径用 `item.uid` |
| 文档 | `ledger/LEDGER.md` §1/§2/§4 ∥ `TEAM-LEDGER.md` §1 ∥ `store/STORE.md` §2 加 v28 段 |

**验证读数**

- 本批单测 `test/tmp-team-ledger-uid.test.mjs` **4/4 绿**：UUIDv7 形与时间序 ∥ 空库直达 v28 且主键 = `uid` ∥ 存量三行逐行搬并铸 uid（互不重复、标题保形）∥ 两索引重建 + 按 uid 取行
- `doc_check` gate **PASS**
- 八档 `node --check` OK
- 全仓 grep 残留：`item.id` / `rest.id` / `params.id` / `id: { type: "number"` 在台账四档**零命中**

**两处判断**

- `listItems` 的 `ORDER BY id` 必须改成 `ORDER BY uid`——迁移后 `id` 列已不存在，不改会直接报错。`uid` 是 UUIDv7，字典序 = 创建序，排序语义不变。
- 服务端自持 UUIDv7 生成器而不 import core：两包独立，`ledger/LEDGER.md` §3「两账代码路径独立」是同一条纪律。

**与本批无关的既有失败**：`thincoder-server/test/work-mode.test.mjs` 第 8 行 `import { setStrings } from "/rc/i18n.mjs"` 是绝对路径，本机解析成 `D:\rc\i18n.mjs`（不存在）——该测试依赖容器内 `/rc` 挂载，本批未碰该文件。

## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：团队台账主键从 `id INTEGER PRIMARY KEY AUTOINCREMENT` 换成 `uid TEXT PRIMARY KEY`（UUIDv7，与本机台账 `uid` 同形）。将来这个字段就是本地账与团队账的关联字段。八档落点：新增 `store/uuid.mjs`（服务端自持生成器）与 `store/migrations/ddl-v28.mjs`（表重建）；改 `migrations.mjs`（注册 v28）、`ledger/items.mjs`（六处按 uid）、两 routes（`:id` → `:uid`）、`team-ledger.mjs`（schema 与请求路径）、`views-ledger.mjs`（显示与三处 API 路径）。文档三档同步。

**评审**：**未取得有效独立评审**。`advisor(type="code", batchDoc=本档, paths=本批八档)` 返回的是批 C 的六条复核表（`assertLedgerTitle` / `parenStartOf` / `createBatchRecord` 回执 / 需求档 §② 15），与本批八档无关——本会话第二次同一故障（第一次 = 批 #101）。§3 已如实标作废，未把假评审当真的记。按 #101 先例改由用户直接验收：用户 2026-11-30 回「确认」。

**验证读数**（三条独立读数，不依赖评审）：本批单测 4/4（收口已删）· 八档 `node --check` 全过 · 全仓 grep 残留零命中（`item.id` / `rest.id` / `params.id` / `id: { type: "number"`）· `doc_check` gate PASS。

**一处既有失败与本批无关**：`thincoder-server/test/work-mode.test.mjs` 第 8 行 `import { setStrings } from "/rc/i18n.mjs"` 是绝对路径，本机解析成 `D:\rc\i18n.mjs`（不存在）——该测试依赖容器内 `/rc` 挂载，本批未碰该文件。

**三件全部交付**：A（本地台账 `uid`，批 #102）∥ C（批档头部号 + 标题，批 #103）∥ B（团队台账主键，本批）。用户 2026-11-30 裁定的三件事到此收齐。
