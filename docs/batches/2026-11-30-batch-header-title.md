# 2026-11-30 · batch-header-title
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户裁定（2026-11-30）：「C可以也先做起来」——批档头部台账行写「号 + 标题」，让跨机引用可认（`#N` 只在建它的那台机器的库里成立）。本批 = 三件中的 C。。
> 台账 = #103（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 76a57bf0f27acc7b90837efa0f895dc3e9bc1721
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 设计（2026-11-30 · 用户裁定）

**要什么**：批档头部台账行写「号 + 标题」——`> 台账 = #103「batch-header-title」（core · 归批）`。理由：`#N` 只在建它的那台机器的库里成立，跨机读档的人看到一个号无从得知它指的是哪件事；标题让号与事对上。

**四个判据**

1. **形态**：编号后紧跟 `「标题」`，括注组（`board · trigger`）位置不动。编号枚正则改 `/#(\d+)(?:「[^」]*」)?/g`——**捕获组 1 = 纯数字**，取号一律读 `m[1]`（读 `m[0]` 会得 `NaN`）。
2. **标题来源**：`ledgerBindBatch` 把行标题交给写档回调（`writeRecord(id, rowTitle)`）——新开行 = `title` 参数，接手/认领 = 行上现成的 `row.title`。回调缺标题时 `create` 退回 `topic`。
3. **向后兼容**：旧档头行没有 `「标题」` 照旧解析（正则里那一段可选）；`appendLedgerNoToHeader` 追加新号时带标题，已在列表则零写。
4. **不写进台账**：标题是档头行的展示面，不是台账字段——台账行的 `title` 早已存在，本批只是把它搬到档头。

**纪律失误（如实记）**：本批的代码、测试与设计档改动**先于 `batch create` 落盘**，批档 #103 是事后补开的。这违反「无在途批档不改盘」——不是「先做后补」的合法路径，不粉饰成正常流程。后续批次回到正序。

**机读清单**

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/batch-skeleton.mjs | `batchSkeleton` 加 `ledgerTitle`；`LEDGER_NO_RE` 改带标题形；`readLedgerHeaderNumbers` / `appendLedgerNoToHeader` 改读 `m[1]` 并接受 `title` |
| thincoder-core/agent-tools/batch-ledger-bind.mjs | `writeRecord` / `writeHeader` 回调接 `rowTitle` |
| thincoder-core/ledger-write-ops.mjs | `ledgerBindBatch` 把行标题交给回调，返回形加 `title` |
| docs/core/design/BATCH-RECORD.md | §4.10 档头行形态 + §4.21.3 attach 带标题 |
| test/integration/batch-ledger-bind.test.mjs | 13-1 断言号 + 标题；13-5 两处容忍可选标题 |
| test/integration/batch-gates-reanchor.test.mjs | 14-13 改号正则容忍标题 |

**验收**

- `create` 建出的档头行形如 `> 台账 = #N「topic」（board · 归批）`。
- 旧档（无标题）照旧解析出号集；`appendLedgerNoToHeader` 追加新号带标题。
- 接手 / 认领路径的标题取行上现成值。
- 既有批次回归全绿。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `batch-skeleton.mjs` 的 `ledgerNumberMatches`「const open = text.indexOf("（")」+ `appendLedgerNoToHeader`「next = `${pre.slice(0, after)} · #${no}${suffix}${pre.slice(after)}${text.slice(preEnd)}`」；`batch-ledger-bind.mjs` 的 `attachBatchRecord`「if (title && /\r?\n/.test(title)) {」 |
| 2 | 🔵 | New | `ledger-write-ops.mjs` 的 `ledgerBindBatch` 返回形「return { id, title: row.title ?? title ?? "", created: false, tookOver: "live", normalized, sameFace }」 |
| 3 | 🔵 | New | `batch-ledger-bind.mjs` 的 `createBatchRecord` 回执「header 台账 line filled (#${result.id} · ${board ?? "—"})」 |
| 4 | 🔵 | New | `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-BATCH-SEGMENT.md` §② 功能点与 §④ 验收表（「标题」零命中） |

VERDICT: changes-required
计数：🔴 0 · 🟡 1 · 🔵 3

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `batch-skeleton.mjs` 的 `parenStartOf`「if (ch === "（" && !inTitle) return i」+ `assertLedgerTitle`「if (/[「」\r\n]/.test(v)) {」；两个入口同过它：`batchSkeleton`「const safeLedgerTitle = assertLedgerTitle(ledgerTitle)」、`appendLedgerNoToHeader`「const safeTitle = assertLedgerTitle(title)」 |
| 2 | 🔵 | Fixed | `ledgerBindBatch` 两处 return 已无 `title` 字段（「return { id, created: false, tookOver: "live", normalized, sameFace }」），JSDoc @returns 亦无 `title:string` |
| 3 | 🔵 | Fixed | `createBatchRecord` 回执「header 台账 line filled (#${result.id}${written.title ? `「${written.title}」` : ""} · ${board ?? "—"})」 |
| 4 | 🔵 | Fixed | 需求档 §② 15「**档头台账行**：`> 台账 = #N「标题」（board · trigger）」+ §④「AC-M3-14」 |
| 5 | 🔵 | New | 设计档 §4.10「档头台账行支持单行多编号，每枚编号可带行标题」——未记「标题含 `「` / `」` / 换行即拒」这条判据（该判据只住需求档 §② 15 与代码） |
| 6 | 🔵 | New | 需求档 §② 15「标题含 `「` / `」` / 换行时拒绕写入」——「拒绕写入」不成词 |

计数：🔴 0 · 🟡 0 · 🔵 2（新增，均可选）

VERDICT: pass

## §4 用户批准（主 agent）

用户原话（2026-11-30）：「C可以也先做起来。」

本批 = 三件中的 C（批档头部写「号 + 标题」）。A（本地台账 `uid`）已收口（#102）；B（团队台账主键 → `uid`）另批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录（2026-11-30）

**落盘**

| 档 | 改动 |
|---|---|
| `thincoder-core/agent-tools/batch-skeleton.mjs` | `batchSkeleton` 加 `ledgerTitle` 形参并渲染 `#N「title」`；`LEDGER_NO_RE` → `/#(\d+)(?:「[^」]*」)?/g`；`readLedgerHeaderNumbers` 与 `appendLedgerNoToHeader` 改读 `m[1]`；后者加 `title` 形参 |
| `thincoder-core/agent-tools/batch-ledger-bind.mjs` | `writeRecord(id, rowTitle)` 与 `writeHeader(id, rowTitle)` 接标题；`create` 缺标题时退回 `topic` |
| `thincoder-core/ledger-write-ops.mjs` | `ledgerBindBatch` 两处 `writeRecord(id, row.title ?? title ?? "")`；两个 return 加 `title` 字段 |
| `docs/core/design/BATCH-RECORD.md` | §4.10 档头行形态（含跨机理由）+ §4.21.3 attach 带标题 |
| `test/integration/batch-ledger-bind.test.mjs` | 13-1 断言改为号 + 标题；13-5 两处改容忍可选标题 |
| `test/integration/batch-gates-reanchor.test.mjs` | 14-13 改号正则容忍标题 |

**验证读数**

- `batch-ledger-bind` **6/6** · `batch-gates-reanchor` **9/9** · `batch-edit-spec-section` **2/2** · `batch-status-auto-set` **3/3** · `batch-close-token-consume` **3/3**
- `doc_check` gate **PASS**
- 三档 `node --check` OK
- `writeRecord` 调用点核实：仅 `ledgerBindBatch` 两处（接手支 ∥ 步 3），无第三处消费者

**一处判断**：`ledgerBindBatch` 的返回形加 `title` 字段——`attach` 的写档回调在事务内就要标题，而那时 `result` 还不存在；把标题交给回调（`writeRecord(id, rowTitle)`）比让调用方事后猜更直接。

### 评审轮 1 修复（2026-11-30）

| # | 严重度 | 修复 |
|---|---|---|
| 1 | 🟡 | 标题原样拼进档头行文法会写坏行：`ledgerNumberMatches` 用 `text.indexOf("（")` 切号列表，标题含 `（` 时切点落进标题内部，追加新号插进标题中间。**两处修**：① 新增 `parenStartOf`（第一个**不在 `「…」` 内**的 `（`），`ledgerNumberMatches` 与 `appendLedgerNoToHeader` 同用它；② 新增 `assertLedgerTitle`（拒 `「` / `」` / 换行，**放行 `（` `）`**），`batchSkeleton` 与 `appendLedgerNoToHeader` 两个入口同过它 |
| 2 | 🔵 | `ledgerBindBatch` 返回形的 `title` 字段无消费者（标题已经 `writeRecord(id, rowTitle)` 交给回调）——删字段与 JSDoc |
| 3 | 🔵 | `create` 回执与档头新形不一致——改为 `header 台账 line filled (#N「title」 · board)`，与 `attach` 回显同形 |
| 4 | 🔵 | 需求档未登记本批功能点——§② 加第 15 条、§④ 加 `AC-M3-14` |

**新增单测** `test/tmp-batch-header-title.test.mjs` **4/4 绿**：标题校验（`（` 放行、`「」` 与换行拒）∥ 标题含 `（` 时追加新号不插进标题中间 ∥ 旧档无标题照旧解析且追加带标题 ∥ 骨架渲染两形。

**回归**：`batch-ledger-bind` 6/6 · `batch-gates-reanchor` 9/9 · `doc_check` gate PASS。

## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：批档头部台账行写「号 + 标题」——`> 台账 = #103「batch-header-title」（core · 归批）`。跨机读档的人看到一个号无从得知它指的是哪件事，标题让号与事对上。三处落点：`batch-skeleton.mjs`（骨架渲染 + 号枚正则带标题 + `parenStartOf` + `assertLedgerTitle`）、`batch-ledger-bind.mjs`（两个写回调接标题 + create 回执回显）、`ledger-write-ops.mjs`（`ledgerBindBatch` 把行标题交给回调）。

**评审**：两轮收敛。轮 1 changes-required（1🟡·3🔵）→ 轮 2 pass（4 Fixed + 2 New 可选，均已修）。最有价值的一条 🟡：标题原样拼进档头行文法会写坏行——`ledgerNumberMatches` 用 `text.indexOf("（")` 切号列表，标题含 `（` 时切点落进标题内部，追加新号插进标题中间，而号集仍解得开、没有任何门报出。修法两处：`parenStartOf` 只认「不在 `「…」` 内的 `（`」；`assertLedgerTitle` 拒 `「`/`」`/换行、放行 `（`。

**验证读数**：本批单测 4/4（收口已删）· `batch-ledger-bind` 6/6 · `batch-gates-reanchor` 9/9 · `batch-edit-spec-section` 2/2 · `batch-status-auto-set` 3/3 · `batch-close-token-consume` 3/3 · `doc_check` gate PASS · 三档 `node --check` OK。

**纪律失误（如实记）**：本批的代码、测试与设计档改动**先于 `batch create` 落盘**，批档 #103 是事后补开的。这违反「无在途批档不改盘」——不是「先做后补」的合法路径，不粉饰成正常流程。后续批次回到正序。

**未做**：B（团队台账主键 → `uid`）另批——本批只交付用户裁定三件中的 C。
