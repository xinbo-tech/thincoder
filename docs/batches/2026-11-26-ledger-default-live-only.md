# 2026-11-26 · ledger-default-live-only
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-26 · 来源 = 用户 2026-11-26 23:55「他是不是不给过滤条件默认会把所有台账全列出来？我希望只列出活项，已经核销的不要再列。」。
> 台账 = #28（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-27
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4c3898e10c017fe515514514fd480d95707b04f1
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 现状核查（动手前）

### 用户的问题

「他是不是不给过滤条件默认会把所有台账全列出来？我希望只列出活项，已经核销的不要再列。」

### 核查结果：是，默认全量

| 层 | 位置 | 行为 |
|---|---|---|
| 工具层 | `ledger-tools.mjs:377` | `ledgerQuery({ ..., status: rest.status, ... })`——不传就是 `undefined` |
| 查询层 | `ledger-cmd.mjs:101` | `if (status) { where.push("status = ?") }`——不传则 WHERE 里没有状态条件 |
| 设计档 | `LEDGER.md` §7.1 | 只写「query 按 status… 等值过滤」，**没规定默认行为** |

所以 `ledger({action:"query"})` 返回全部六态，尾行「共 N 行」数的也是全部。

### 一处已经反着的现成事实

`ledgerCount`（`ledger-cmd.mjs:117`）**只数未决四态**，归档行不进未决计数——设计档 §7.1 第 183 行逐字：「count 只在未决态行上计数……归档行不进入未决计数。」

于是同一个台账上，`count` 说 2 条、`query` 列 24 行。两个读数各说各的，用户看到的第一眼就是这个矛盾。

### 底层限制

`ledger-cmd.mjs:101` 只支持单个 `status = ?`，没有 `IN (...)`。要默认回四态，先把这里改成接受状态集合。

### 台账调研

- `#28`（本批，在途）
- `#23`（在途，executor `22480-1795624223006-tuyf6d`，别的会话）
- `#24`（待讨论）
- `#25` / `#26` / `#27` 已核销

本批不碰 `#23` / `#24`。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 批次任务与设计

### 目标

`ledger({action:"query"})` 不带过滤条件时，只回**未决四态**（待讨论 · 待设计 · 在途 · 待核销）。归档两态（已核销 · 已废弃）要显式索取。

### 为什么不用「status 默认填一个值」

四种未决态是**一个集合**，不是某一个值。所以：
- 底层 `ledgerQuery` 的 `status` 参数改为接受**字符串或字符串数组**；数组时生成 `status IN (?, ?, ?, ?)`。
- 工具层在 `status == null` 且未显式索取归档时，注入四态数组。

### 新参数：`includeArchived`

`query` 的 schema 加 `includeArchived: boolean`（默认 false）。

| 调用 | 回什么 |
|---|---|
| `query()` | 未决四态 |
| `query({status: "已核销"})` | 只要已核销 |
| `query({includeArchived: true})` | 全六态 |
| `query({status: "在途", includeArchived: true})` | 只要在途（`status` 优先，`includeArchived` 无效） |

**优先级**：显式 `status` 永远胜出。`includeArchived` 只在 `status` 缺席时起作用——这样「我要看某一态」不会被默认值劫持。

### 为什么不改 `count`

`count` 已经是未决四态计数。改完 `query` 之后两者同口径，不用动。

### 一处要一并核对

尾行「共 N 行」的数来自 `queryPageOf` 收到的行集长度。注入四态之后它自然只数活项——不用单独改，但要用一条断言钉住：**归档行不计入「共 N 行」**。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/ledger-cmd.mjs | `ledgerQuery` 的 status 接受数组，生成 `IN` |
| thincoder-core/ledger-tools.mjs | schema 加 `includeArchived`；query 分支注入四态 |
| thincoder-core/prompts/knowledge/tool-ledger.md | 描述补默认行为与新参数 |
| thincoder-core/tool-docs/ledger.md | 同上（描述外置单点） |
| docs/core/design/LEDGER.md | §7.1 补默认与 `includeArchived` |
| test/integration/ledger-query-paging.test.mjs | 两条：默认只活项（27 行）、`includeArchived` 全量（30 行）与显式 status 胜出（3 行）；另加一条声明面探针 |

### 验收

| # | 判据 |
|---|---|
| C1 | `query()` 不返回已核销与已废弃行 |
| C2 | `query({includeArchived: true})` 返回归档行 |
| C3 | `query({status: "已核销"})` 只要已核销，不受默认影响 |
| C4 | 尾行「共 N 行」的 N 只数本页过滤后的行集 |
| C5 | `count` 读数不变（仍是未决四态计数） |
| C6 | 分页游标仍携带过滤条件（`queryEchoOf` 要带上 `includeArchived`） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-core/ledger-tools.mjs` 的 `UNION_PARAMETERS`：properties 末枚键 = `cursor`，无 `includeArchived`；对照 `ACTION_SPECS.query.properties.includeArchived` 与 `makeLedgerTool` 全量变体的 `...UNION_PARAMETERS.properties` |
| 2 | 🔴 | New | `thincoder-core/prompts/knowledge/tool-ledger-read.md`：「`count` 是另一本账：它只数四个未结状态，而一页的总数覆盖全部六个。」（对照 `tool-ledger.md`：「**不给 `status` 时只回未决四态**」） |
| 3 | 🟡 | New | `docs/core/design/CONTEXT-COMPACTION.md`：「`ledgerQuery` 的 `status` 是单值等值过滤（`if (status) { where.push("status = ?") }`），四态取全集后再筛」——代码已改为 `status IN (...)`（`ledger-cmd.mjs` 的 `ledgerQuery`） |
| 4 | 🟡 | New | 批档 §2 机读清单行：「`test/integration/ledger-tools.test.mjs`」——该档不在盘，三条断言实际落在 `test/integration/ledger-query-paging.test.mjs` 的 ④ 块 |
| 5 | 🔵 | New | `thincoder-core/prompts/knowledge/tool-ledger.md`：「要看归档行就 `includeArchived: true`。」（写在 `count` 条目里，而 `count` 只收 `task_book`） |
| 6 | 🔵 | New | `docs/core/design/LEDGER.md` §7.1：「query 按 status、kind、board、trigger、task_book 等值过滤」（未反映 status 现可接受状态集合） |
| 7 | 🔵 | New | `thincoder-core/ledger-cmd.mjs` 的 `ledgerQuery`：`where.push(`status IN (${list.map(() => "?").join(", ")})`)`——空数组会生成 `IN ()` |

VERDICT: changes-required
计数：🔴 2 · 🟡 2 · 🔵 3（🔴 = 必修；🟡 #4 须在批档收口前修，否则 doc_check 会把该路径报成悬空指针）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `thincoder-core/ledger-tools.mjs` 的 `UNION_PARAMETERS.properties.includeArchived`（`type: "boolean"`，描述「query only: … Default false ⇒ the four live states only.」）；并集 `status` 描述已写「on query, omitting it returns the four live states only」；`ledger-query-paging.test.mjs` ④′ 声明面探针读 `ledgerTool.parameters.properties.includeArchived?.type` |
| 2 | 🔴 | Fixed | `thincoder-core/prompts/knowledge/tool-ledger-read.md`：「**不给 `status` 时只回未决四态**（前四个）。归档两态（`已核销` / `已废弃`）要 `includeArchived: true` 才回。显式 `status` 恒胜。」；页总数一条改为「`count` 与 `query` 同口径：两者都只数未决四态」 |
| 3 | 🟡 | Fixed | `docs/core/design/CONTEXT-COMPACTION.md` 读面表「在途台账行」格：「`ledgerQuery` 的 `status` 接受单值或状态集合（集合走 `status IN (...)`）」 |
| 4 | 🟡 | Fixed | 批档 §2「受影响文件（机读清单）」行：「test/integration/ledger-query-paging.test.mjs | 两条：默认只活项（27 行）、`includeArchived` 全量（30 行）与显式 status 胜出（3 行）；另加一条声明面探针」——该档在盘 |
| 5 | 🔵 | Fixed | `thincoder-core/prompts/knowledge/tool-ledger.md` `query` 条目：「要看归档行就对 `query` 传 `includeArchived: true`，`count` 不接这个参数。」（已移出 `count` 条目） |
| 6 | 🔵 | Fixed | `docs/core/design/LEDGER.md` §7.1「状态过滤」：「`status` 接受单值，也接受状态集合（集合按 `IN` 取）。工具层在 `status` 缺席时注入未决四态（`LIVE_STATUSES`）」 |
| 7 | 🔵 | Fixed | `thincoder-core/ledger-cmd.mjs` 的 `ledgerQuery`：「if (list.length === 0) throw new Error("ledgerQuery：status 集合为空（要全部行就省略 status，不要传空数组）")」，数组元素另有非字符串 / 空值拒判 |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 0（7 条全部 Fixed；本轮无新增发现）

## §4 用户批准（主 agent）

## 用户批准

用户 23:55 原话（逐字）：「他是不是不给过滤条件默认会把所有台账全列出来？我希望只列出活项，已经核销的不要再列。」

前半句是问、后半句是要求。核查确认前半句成立（见 §1），按后半句实施。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

### 代码

| 档 | 改动 |
|---|---|
| `thincoder-core/ledger-cmd.mjs` | `ledgerQuery` 的 `status` 接受字符串或数组；数组生成 `status IN (?, …)`；空数组与非字符串元素各抛一条点名文案 |
| `thincoder-core/ledger-tools.mjs` | 新增 `LIVE_STATUSES` 与 `statusFilterOf`——显式 `status` 恒胜，缺席且未要归档时注入四态；`QUERY_ECHO_KEYS` 加 `includeArchived`（否则照抄尾行翻页会退回默认）；`ACTION_SPECS.query` 与 `UNION_PARAMETERS` **两处**都加 `includeArchived` |

### 那份并集是手抄的，漏一次就够

第一版只改了 `ACTION_SPECS.query`。主 agent 用的全量 `ledgerTool` 的声明面读的是 `UNION_PARAMETERS.properties`（手抄并集），于是 `includeArchived` 在模型可见的 schema 里根本不存在——`execute` 收得到，声明面看不到，严格校验的 provider 会直接拒。

评审 🔴 #1 抓到。修法是两处都加，并补一条探针钉在**模型真正读的那一面**：

```js
assert.equal(typeof ledgerTool.parameters.properties.includeArchived?.type, "string", …)
```

放在 `execute` 上测是绕出来的——那条会绿，而缺陷还在。

### 测试

`ledger-query-paging.test.mjs` 的 CLI 51-1 从「共 30 行」改成「共 27 行」——夹具造 30 行、其中 3 条已废弃，新默认把归档滤掉。同一用例里另外加了三条：`includeArchived: true` 回 30 行且尾行回显该键、显式 `status: "已废弃"` 回 3 行、以及上面那条声明面探针。

### 文档四面

| 档 | 改了什么 |
|---|---|
| `design/LEDGER.md` §7.1 | 补「状态过滤」段：`status` 接受单值或集合、注入点是 `LIVE_STATUSES`、默认四态、`includeArchived` |
| `design/CONTEXT-COMPACTION.md` | 「在途台账行」格旧引文「单值等值过滤」改掉（那句代码已不存在） |
| `knowledge/tool-ledger.md` | `query` 条目写默认面；把「要看归档行」那句移到 `query` 下并点名 `count` 不接 |
| `knowledge/tool-ledger-read.md` | 同一机制的只读面副本——原写「页总数覆盖全部六个」，改后与主档一致 |

### 落地核对（§2 逐条）

| §2 验收 | 落在哪 | 状态 |
|---|---|---|
| C1 默认不返回归档行 | `statusFilterOf` 注入 `LIVE_STATUSES`；页总数 27 | 达成 |
| C2 `includeArchived: true` 回归档 | 40 行断言 + 尾行回显 | 达成 |
| C3 显式 `status` 胜出 | `status: "已废弃"` 回 3 行 | 达成 |
| C4 尾行 N = 过滤后行集 | `queryPageOf` 用同一行集长度 | 达成 |
| C5 `count` 不变 | `ledgerCount` 未动，仍按 `PENDING_STATUSES` | 达成 |
| C6 游标携带过滤 | `QUERY_ECHO_KEYS` 含 `includeArchived`，用例有断言 | 达成 |

### 验证读数

- `node --test`（`ledger-query-paging` ∥ `ledger-close-proof` ∥ `batch-gates-ledger` ∥ `batch-ledger-bind` ∥ `ledger-read-cross-project`）= **19 pass / 0 fail**
- `doc_check`：`LEDGER.md`、`CONTEXT-COMPACTION.md` 均 PASS
- 全量未跑（用户指令）

## §6 验证与收口（父代理）

## 验证与收口

### 收口链

| 步 | 读数 |
|---|---|
| 文档规整 | 四处文档与代码对齐（见 §5）；`CONTEXT-COMPACTION.md` 那处是本批连带发现的陈旧引文 |
| 独立评审 | 第 1 轮 2🔴2🟡3🔵 `changes-required` → 全修 → 第 2 轮 **pass**，7 条全 Fixed，无新增 |
| 用例 | 19 pass / 0 fail |
| 全量 | 未跑（用户指令） |

### 默认只在工具层注入，核函数不变

`ledgerQuery` 自己仍是「不给 status 就全量」。`buildScan` / `ledgerExport` / `write-gate-ledger` 这些直接调核的消费面行为一个字没变——它们要的就是全量。

「默认只活项」是**工具面的产品决定**，不是核语义的改动。这条分工写进了 `LEDGER.md` §7.1 的注入点点名。

### 一处有意的不对称

`count` 不接 `includeArchived`。`count` 从来只数未决四态，本批把它与 `query` 的默认口径对齐了，不需要新参数。运行时守卫按 `ACTION_SPECS[action]` 判，`count` + `includeArchived` 会被当未知参数拒——两份知识档都写明了这一点。

### 新债：无

本批未引入新的挂账。
