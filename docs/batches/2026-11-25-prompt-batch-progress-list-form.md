# 2026-11-25 · prompt-batch-progress-list-form
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-25 · 来源 = 用户逐字（2026-11-25 04:35）「本批进展现在那个表很难看，要不就不要让它用表格的形式了，用列表会不会好看一点？」，追问（04:37）「你也没把需求发给设计啊！」—— 要求：本批进展改字段列表（落提示词正文，不只落我的回复）。。
> 台账 = #15（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-25（被取代）
- **自动推进**：未授权（结束原因 = 2026-11-25 04:38 用户纠正「咋又开了一批！不是有一批在再改报两表的事儿吗！」——本批是重复开批，要求已并回 #14，本批不续发；批档随后 supersede 为被 #14 取代）· 范围 = 「本批进展以带字段名的字段列表呈现、不画网格表」一句，落 `thincoder-core/prompts/discipline-engineering.md` 与 `discipline-normal.md` 两张表一节，并同轮把首句「two tables / each column's own」与列表形相容地写通 · 起于 2026-11-25 04:37 · 用户逐字「本批进展现在那个表很难看，要不就不要让它用表格的形式了，用列表会不会好看一点？」（追问「你也没把需求发给设计啊！」）
批起 sha = 5575e39a8df289aedaa7e4df675d7b8f82eb2a27
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 设计内容（主 agent 供，eng-coder 落，逐字不改）

### 甲句（本批进展的呈现形＝字段列表）

插入点：两张表一节 `**本批进展** — …` 定义块之**后**、`**会话总账**` 定义之**前**，新起一段。逐字：

> **本批进展以带字段名的字段列表呈现，不画网格表：每条需求点一块，字段名与栏序照旧——`Ledger row` ∥ `Batch record` ∥ `Content` ∥ `Status` ∥ `Result` ∥ `Your action`。会话总账仍用表。**

### 乙句（首句相容）

同一节首段现文：`The final reply to a finished user instruction carries two tables, each column's own, in this column order, beside a short account of what changed, …`。**本批进展既然改为列表，「two tables」这句必须同轮写通，二择一、写明理由、逐字落：**

- ①**改首句**：`carries two report faces — 本批进展 as a labeled field list, 会话总账 as a table — each column's own, in this column order, …`；
- ②**留首句、加注**：`two tables` 之后就地加一句 `(本批进展 renders its columns as labeled fields, not as a grid; see below)`。

二择由本席定，**不许两择并存**。

### 判据（可机判，收口时我跑）

1. `grep -c "本批进展以带字段名的字段列表呈现，不画网格表" thincoder-core/prompts/discipline-engineering.md thincoder-core/prompts/discipline-normal.md` → **各 = 1**。
2. `grep -c "Ledger row.*Batch record.*Content.*Status.*Result.*Your action" thincoder-core/prompts/discipline-engineering.md thincoder-core/prompts/discipline-normal.md` → **各 ≥ 1**（字段名与栏序都在）。
3. 首句的相容写法**二择其一**已落（= 修改 diff 里**不会两择并存**）；乙择中已落的那一形在 §6 收口读数面留逐字。
4. 两档 `git diff --stat` 只显示本节这两处改动（甲句插入 + 首句相容/加注），不带别的行。
5. 会话总账仍为表。

### 边界（forbidden）

不动本批两项以外的任何字节；不动 `prompt-fixture`（#13 的交办）；不动 #14 甲/乙句的字节；不把「本批进展」改成 CSV 或脚本产物；不在本批 bump 任何版本轴；不重写「本批进展」的栏定义（只加甲句与首句相容句）。

### 设计席交 §2 的方向

§2 只写：甲句与乙句落点、逐字内容、乙择选定理由、判据 1–4 与 §6 收口读数面。引用用节句名，不用行号。

**取代记录**：2026-11-25 · 由 D:\teamcode\thincoder\docs\batches\2026-11-25-prompt-two-table-mandate.md 取代 · 本批无实施记录（§5 未写）· §3/§4/§6 未补写 · 结算 0 行 · 改挂条件 1 行 · 操作者 = 主 agent
## §2 批次任务与设计（eng-designer）
**状态行**：（eng-designer 写入时更新）

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
