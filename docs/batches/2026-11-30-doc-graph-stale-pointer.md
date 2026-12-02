# 2026-11-30 · doc-graph-stale-pointer
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户指出「doc-graph 是旧称呼，你提到它说明文档或提示词没修订干净」；grep 全仓核实残留分布后按归属映射清理。
> 台账 = #93（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4ca6a7bf348d2912a64a969e979e46d14fe8158b
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/ledger-close.mjs | 注释 1 处：DOC-GRAPH.md §3 行数档位 → CODE-TIER.md（纯注释，零代码行增量） |
| thincoder-core/ledger-consistency.mjs | 注释 1 处：同上 |
| thincoder-core/ledger-db.mjs | 注释 3 处：§2.3 同库机制 → LEDGER.md §2「同库保留历史 doc_edges」；§2.2 六类闭集 → 同 §2（闭集本体 DOC_EDGE_KINDS 即单源） |
| thincoder-core/agent-tools/ssh-transport.mjs | 注释 1 处：行数档位 → CODE-TIER.md |
| thincoder-core/doc-graph/anchors.mjs | 注释 1 处：§2.6 边旁挂面 → REPO-GRAPH.md 末尾注（该模块的机制归属） |
| thincoder-desktop/renderer/settings.css | CSS 头注 1 处：行数档位 → CODE-TIER.md |
| thincoder-render-core/composer/composer.css | CSS 头注 1 处：行数档位 → CODE-TIER.md |
| test/rtm/tooling.md | 2 处：F7 → requirements/REPO-GRAPH.md F4/F6；工具面 → design/REPO-GRAPH.md |
| test/integration/batch-edit-spec-section.test.mjs | 夹具占位档名：视模板散文核实结果决定改或保留 |

判据原文（动笔前已读）：CODE-TIER.md「§2 文件档位与两个时点」∥ LEDGER.md §2「同库保留历史 doc_edges 表结构以兼容旧库；现役项目知识图谱（repo_graph）……归 docs/core/design/REPO-GRAPH.md」∥ REPO-GRAPH.md 末尾「thincoder-core/doc-graph/anchors.mjs 等旧文档锚点模块继续服务 doc_check……保持独立不动」。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

**改动 1（源码注释悬空指针 → 归属映射替换，8 档 11 处，全部纯注释零行为改动）**：
- `ledger-close.mjs` / `ledger-consistency.mjs` / `ssh-transport.mjs`：拆档判据指针 DOC-GRAPH §3 → `docs/core/standards/CODE-TIER.md`「文件档位与两个时点」（归属已整档核实）。
- `ledger-db.mjs` 3 处：doc_edges 同库机制与 kind 闭集 → `docs/core/design/LEDGER.md` §2「同库保留历史 doc_edges 表结构」；并补「现役图设计归 REPO-GRAPH.md」一句；闭集本体 DOC_EDGE_KINDS 即单源，不再指档。
- `doc-graph/anchors.mjs` 2 处：onEdge 机制归属 → REPO-GRAPH.md 末尾注「旧文档锚点模块」；回执名 doc_graph → repo_graph（v1 已退役）。
- CSS 头注 2 处（settings.css / composer.css）：拆分判定口径 → CODE-TIER.md。

**改动 2（RTM 指针）**：`test/rtm/tooling.md` L71 节注——需求侧 DOC-GRAPH.md F7 → REPO-GRAPH.md F4/F6；设计侧 DOC-GRAPH.md「工具面」→ REPO-GRAPH.md。

**改动 3（测试夹具死占位清除）**：`batch-edit-spec-section.test.mjs` 删除 DOC-GRAPH.md 夹具占位档及其写入——核实结论：现行 batchSkeleton 模板零点名该档（grep 证实），注释里「模板散文里点名它」已失真；两断言均不依赖该档。删除后夹具注释同步修正。

**范围外备案（不处理，纪律 = 范围外发现不记台账不扩批）**：`docs-audit/thincoder-doc-system-assessment.md` L81-82 两处 DOC-GRAPH 引用——该档是文档体系评估报告的历史快照，非现役文档面，不改。

**验证读数**：
- 全仓 `DOC-GRAPH` grep 零命中（process docs 排除后主仓无残留；docs-audit 快照备案除外）。
- `batch-edit-spec-section.test.mjs` 2/2 绿（夹具改动后）。
- `doc-anchor-graph.test.mjs` 既有回归 6/6 绿（43-1~43-7 含 W8 契约②，图谱链路未受影响）。
- lint 全部 Syntax OK。

## 评审修复补记（2026-11-30 · 代码评审 9 条全部处置）

独立代码评审报 1 🔴 + 6 🟡 + 2 🔵，逐条核实后修复（每条均先对照被引档标题树重验）：
- 🔴#1 头注悬空档指针（ENGINEERING-MODE-V2-MODULE-LEDGER.md 不存在）：`ledger.mjs` / `ledger-db.mjs` 头注改指 `LEDGER.md`（机制正文现住处）。
- 🟡#2 `ledger-close.mjs` 节号漂移：§4.18-D → §4.18「收口分流」（BATCH-RECORD.md 无 §4.18-D）；写序单源 §2.17 → §2.19「写序与补偿」。
- 🟡#3 `ledger-consistency.mjs` 三处：§4.18-D → §4.18；出路句单源声明改为「实现侧持有」（§2.17 只列类名无出路列）；全归档判据 §11.2 → §11.3「补关」。
- 🟡#4 `doc-graph/anchors.mjs` 节号重锚全套：DOC-DISCIPLINE §3.20/3.24/3.25/3.29（现行档无编号小节）→ 节名锚「机器那一面在哪」；DOC-CHECK §2.6/2.8/2.10/2.11 → §2/§3/§4/§6.3 现行标题；PATH-RESOLUTION §2.7/§2.8 逐字核实存在、保留。
- 🟡#5 `ssh-transport.mjs` §6.22（TOOLS.md 无此节）→ §6「SSH」全档统一重锚（头注 + 15 处内联）；D-TO17/18/21/22 编号（TOOLS.md 零命中）随之移除。
- 🟡#6 `settings.css` UI.md §1 锚加节名「布局与状态」。
- 🟡#7 `test/rtm/tooling.md` 30-2 / 49-2 从已退役 v1 `doc_graph`（forward/reverse/chain）改写为现行 `repo_graph` 六动作口径（逐字对照 tester-role.test.mjs L264-297 / tool-role-fitting.test.mjs L185-203 实测断言）。
- 🔵#8 测试头注回指：保留（修必本批范围外），已在 §6 裁决记录。
- 🔵#9 anchors.mjs 分段重构：不属本批（指名清理），不改。

修复中我自己的两笔过渡性编辑失误（重复行 / 漏行）已当轮发现并修复，修复后 anchors.mjs 头注经整档重读核对零重复、零丢行。

验证：`batch-edit-spec-section` 2/2 绿 · `doc-anchor-graph` 6/6 绿 · doc_check gate PASS · lint 全部 Syntax OK。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

## 收口结论（2026-11-30）

本批 = 指名清理批：`DOC-GRAPH.md`（已退役设计档）在源码注释 / RTM / 测试夹具的 11+ 处悬空指针全部按归属映射重锚（行数档位 → CODE-TIER.md；doc_edges 历史兼容 → LEDGER.md §2；anchors 机制 → REPO-GRAPH.md 末尾注；F7 工具面 → REPO-GRAPH.md F4/F6），另修掉评审带出的 6 处同类节号/档名漂移与 1 处已退役工具名（RTM 30-2/49-2 换代为 repo_graph 六动作口径）。全部为注释/指针/文档改动，零行为变更。

裁决留档：
- 🔵#8（测试头注「设计档 §4.19『规范段就地改』∥ §4.8 BR-77 · BR-78 ∥ 台账 #1990」回指漂移）：不修——该锚在测试文件头注，属测试夹具自身的历史陈述，改它超出本批「DOC-GRAPH 旧称呼清理」的指名范围；留待该测试下次被实质修改时顺带。
- 🔵#9（anchors.mjs checkAnchors 约 220 行可分段）：既有结构债，非本批引入，不改。
- 范围外备案：`docs-audit/thincoder-doc-system-assessment.md` 两处 DOC-GRAPH 引用 = 历史评估快照，不改。

验证汇总：全仓 `DOC-GRAPH` grep 零命中（主仓）· `batch-edit-spec-section` 2/2 · `doc-anchor-graph` 6/6 · doc_check gate PASS · lint Syntax OK 全部档。
