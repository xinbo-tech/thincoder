# 2026-12-01 · tree-dir-graph-signals
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户本轮原话「tree 那个 count 也做了吧」+「规模不等于重要」：889 档的 ddd/ 全仓最边缘、40 档的 case/ 才是核心，只给规模会让人把最大读成最要紧。
> 台账 = #127「tree-dir-graph-signals」（core · 归批）。前情 = 承接 2026-12-01-repo-graph-output-clarity 的 glob/ls 融合式路线，把同一批图读数搬到目录规模面上。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 541db2dc35fa3a647a0dae0b3cd77977409c5e95
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论

用户在第 162 轮提出：`tree count` 每行只有规模一个数，「最大」会被读成「最要紧」——真仓实测 `bms/procedures/ddd/  889 · ←0 · 无入边` 是全仓最边缘的一堆，而 `bms_v2/tables/case/  40 · ←1317` 才是核心。要求每行补四段图信号：`←被依赖` · `hub Top1 · ⚠环 · 入口`。

## 决定

- **四信号同源**：聚合住新档 `doc-graph/dir-signals.mjs`，判据与 `repo_graph(overview)` 逐条对齐（入边 `DISTINCT src,dst`、三色 DFS 找环、入口 = `!inboundCount` 的源码档）。`tree` 只排版，不另建口径——否则同一条读数在两个工具里会是两个数。
- **图不可用标 `n/a`，绝不标 `0`**：四条降级触发写进实现（未建索引/缺 `PROJECT-MANIFEST.json`、索引滞后、超 2500 档自动建图阈值、建图失败），四列齐标 `n/a` 且顶部一行说明原因。「不知道」长得像「零」，比没有这一列更坏。
- **`←0` 与 `无入边` 都保留**：`←0` 是真的零，`无入边` 是形状提示；根行写 `←—`——根根本没有「目录之外」可数，写 `0` 会被读成「没人依赖它」。
- **明确不做**（用户原话）：只给 Top1 hub、不给多 hub 名字；图不可用不静默降成 `0`；不自动排序、不给「推荐先看哪个」。
- **环标签退化修正**：公共祖先自身在环里时（`procedures → v2_acc/… → procedures`）标签只写剩下的 `v2_acc` 看不出对端，改记 `自身↔v2_acc`。
- 图列**只加不改**磁盘计数：行上的档数与无图时逐字相同。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 机制

`doc-graph/dir-signals.mjs`（新建）导出 `loadDirSignals(root)` 与 `relDirOf()`：

- 输入 = `syncGraph` 之后的边集与档集；输出按目录给出 `{ inbound, hub, cycles, entries }`。
- **跨目录入边语义**：一条边 `(sd→dd)` 对 `dd` 的每级祖先 `A` 贡献一次，仅当 `sd` 不在 `A` 之下（同目录内部的边不算）。仓根恒为 `←—`，不进这个集合。
- **环**：三色 DFS 找出目录级环，标在每个环的 LCA 行；标签取「LCA 之下第一段」，跨库环因此落仓根成 `bms_v2↔bms_op`，LCA 自身也在环里时该段记 `自身`。
- **入口**：子树内 `!inboundCount` 的源码档计数（不数文档、不数测试）。
- **store.mjs 必须动态 import**（W8 契约②：静态闭包会达 `node:sqlite`，`tree` 被端壳静态引用）。`loadDirSignals` 永不抛——任何失败都折成 `{ available:false, reason }`。
- 无属辖声明（`declarationForTarget` 为空）⇒ 直接 `n/a`：以一棵非项目树为界算出来的入口/入边看着完整，实际不是任何人要的口径。

工具面：`tree.mjs` 目录行附 `dir`，`renderCount` 调 `graphColumns()`；schema 描述（英文，CJK 不许进 schema）说明四段与 `n/a`；`prompts/knowledge/tool-tree.md` 给模型面用法（「规模不等于重要」）；`tool-docs/tree.md` 常驻面一句话带图信号。设计档 = `docs/core/design/TOOLS.md` §7.1 新两条 + `REPO-GRAPH.md` §4.1 一段（磁盘视角 + 同源说明）；需求档 = `docs/core/requirements/TOOLS.md` §7 新增验收条。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 用户批准

- 「这发现了个大问题，sql对我们来说是核心语言，这个是必须入图的，这个要补上。」（SQL 入图，已完成）
- 「别评审了，模型太慢，评审不完。」⇒ 本批不跑 `advisor`。
- 「tree 那个 count 也做了吧」⇒ 本批范围。
- 明确不做的三条（多 hub、静默降 0、自动排序）均按原话守住。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

改动文件：

- `thincoder-core/doc-graph/dir-signals.mjs`（新建，~150 行）：四信号聚合 + `relDirOf` + `findDirCycles`。
- `thincoder-core/tools/tree.mjs`：目录行带 `dir`、`graphColumns()`、`loadDirSignals()`（永不抛）、`GRAPH_NA` 四列、n/a 顶行、schema 描述。
- `thincoder-core/tools/search.mjs`、`doc-graph/ls-work-graph.mjs`（前几轮 `byDirectory`/`recursive`）。
- `docs/core/design/TOOLS.md` §7.1、`docs/core/design/REPO-GRAPH.md` §4.1、`docs/core/requirements/TOOLS.md` §7、`prompts/knowledge/tool-tree.md`、`tool-docs/tree.md`。

随批单测（已删）：`test/tmp-tree-dir-signals.test.mjs` 3 条 —— 图可用（跨目录入边/Top1/入口落在对应目录行）、无 manifest（四列 `n/a` + 顶部说明 + 全文无 `←0`）、普通树模式不带图列。删前 3/3 绿。

## §6 验证与收口（父代理）

## 验证

- 随批单测 3/3 绿（跑完即删）。
- 常驻集成 11/11 绿（`tool-description-tiers` / `process-doc-default-exclusion` / `doc-layer-label`）：修了两处真回归——schema 里 `⚠环`/`入口` 的 CJK（改为 `⚠cycle`/`entry`，CJK 只许在登记保留面）、`GRAPH_NA` 补齐 `hub n/a` 让四列齐齐降级。
- `lint` OK；`doc_check` gate PASS（三份文档）。
- 真仓 `D:/repos/database` depth=3：167 行零截断；`bms_v2/tables/case/  40（含本级 9 个档）· ←1317 · hub case_main.sql(492) · 入口 0`、`bms/procedures/ddd/  889 · ←0 · 无入边 · 入口 847`；四个环（根 `bms_v2↔bms_op`、`case↔doc`、`自身↔v2_acc`、`TMAgreement↔technical`）全部出现。
- 交叉校验：`overview` 报 `源码 3109（sql:3109）· 测试 76`，与 `ls byDirectory` 分项（5+1640+112+546+806 = 3109；75+1 = 76）逐项对上。

## 未做 / 留着

- **冷仓阈值路径未实测**：>2500 档触发自动跳过建图的分支只有代码路径，没有真仓跑过，标 `unverified`。
- `depth=5` 在真仓撞 200 行上限是设计如此（上限只吃目录行）。
- 过程档报数行在 `count` 模式下沿用 `in these counts` 指称，未改。
- 未跑集成回归之外的收口全量；代码未提交（工作区 223 项既有改动未动）。
