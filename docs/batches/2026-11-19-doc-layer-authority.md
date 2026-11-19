# 2026-11-19 · doc-layer-authority

> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 对话：模型把所有文档同等对待，标准规范与需求设计不能很好执行，常被过程档干扰；要求充分利用 PROJECT-MANIFEST 的层语义。
> 台账 = #2571（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19

批起 sha = 6a42962a（本批开工前 HEAD）。本批条目 = FR9 层标识（A）· FR10 过程档默认排除（D）· FR13 权威层保底名额（C）。

边界 = 不做 FR11/FR12（B，单独后做）· 不扩 manifest schema 键（E，缓办）· 不改检索排序算法 · 不改 `doc_check` 三件判据 · 不改批档六段与台账状态机。授权口径 = 用户逐个裁定，非批量放行。

### 用户原话

- 「我想研究一下如何充分利用project-manifest的问题，目前模型总是把所有文档都当作同等来看待，导致标准规范与需求设计不能很好的执行，经常被乱七八糟的东西干扰。」
- 「批档/归档文件干扰最严重。标准根本就没读。」
- 「我觉得ABCD」
- 「都得做，E可以慢」
- 「specs目前在这个仓里没有，现在的值不该有。」
- 「1，甲 2，你得解释下文档地图是指manifest部分吗？3. 推荐接受。」
- 「提示词面要避一下，我等会儿等那边停了再开这边。」
- 「我的意图不是说避开提示词面，是避开跟另一个实例的冲突。」
- 「可以，B单独后做。」
- 「那边干完了，你这边可以开工了。」

### 已定决定

- **已定决定**：ABCD 四条都做，E（manifest 扩层角色键）缓办。 · 用户原话：「都得做，E可以慢」 · 时间：2026-11-19 22:51
- **已定决定**：FR10 取「甲」——过程档在检索与浏览类工具输出中默认不进入结果集，显式参数取回，输出报排除量。 · 用户原话：「1，甲」 · 时间：2026-11-19 22:51
- **已定决定**：权威层 = 标准 + 需求 + 设计，享受检索注入保底名额。 · 用户原话：「3. 推荐接受。」 · 时间：2026-11-19 22:51
- **已定决定**：本仓不声明 `specs` 层，`docRoot.specs` 取 `null`；本批已落 manifest。 · 用户原话：「specs目前在这个仓里没有，现在的值不该有。」 · 时间：2026-11-19 22:51
- **已定决定**：B 单独后做，本批范围 = A + C + D，即 FR9 + FR10 + FR13；FR11/FR12 留在需求档不进本批。 · 用户原话：「可以，B单独后做。」 · 时间：2026-11-19 22:51
- **已定决定**：「避开提示词面」的真实含义是避开与另一实例的文件冲突，不是禁止改提示词面。 · 用户原话：「我的意图不是说避开提示词面，是避开跟另一个实例的冲突。」 · 时间：2026-11-19 22:51

### 库内调研

`库内 = 已查：`

- `doc_search` 查「文档层 权威级 标准层注入 过程档 检索 配额」→ 命中 `docs/core/design/DOC-SYSTEM.md` §2 声明模型表与 §3 文档层表（层语义目前只是文档约定，运行期零强制）；`docs/core/design/MANIFEST.md` §2.9 消费面表（六面，无一面承担层优先级）与 §2.12（标准层进 `REVIEW_ROOT_KEYS`）；`docs/core/design/AGENT-LOOP.md` §4.2（本仓与声明源分别取配额，既有保底名额先例）。
- `doc_search` 查「PROJECT-MANIFEST docRoot 注入 主会话」→ 零命中「主会话注入标准层或文档地图」的记载。
- `grep` 查 `injectProjectStandards|injectDocumentMap|injectProjectGuide` 于 `thincoder-core/` → 调用点全在 `thincoder-core/advisor/messages.mjs`，主会话零调用。
- `grep` 查 `PROCESS_DOC_MARK|isProcessDocPath|markProcessDocLines` 于 `thincoder-core/` → 消费方仅 `tools/search.mjs`、`tools/bash.mjs`、`tools/bash-async.mjs`、`tools/execute.mjs`。
- `grep` 查 `entryDocPaths` 于 `thincoder-core/declaration.mjs` → 六键合并为单一前缀集，层身份在此丢失。

### 库外调研

`库外 = B 类：外部断言 = 零`

- 改动面 = `thincoder-core/declaration.mjs`
- 改动面 = `thincoder-core/tools/process-doc-mark.mjs`
- 改动面 = `thincoder-core/tools/search.mjs` · `thincoder-core/tools/file.mjs` · `thincoder-core/tools/tree.mjs`
- 改动面 = `thincoder-core/memory/docs.mjs` · `thincoder-core/memory/read-gate.mjs`
- 改动面 = `thincoder-core/agent/setup.mjs`
- 改动面 = `thincoder-core/prompts/knowledge/tool-grep.md` · `tool-ls.md` · `tool-glob.md` · `tool-tree.md` · `tool-read.md` · `tool-doc-search.md`
- 改动面 = `docs/core/design/DOC-SYSTEM.md` · `docs/core/design/MANIFEST.md` · `docs/core/design/AGENT-LOOP.md`

### 本批已落的前置件

- `PROJECT-MANIFEST.json` 的 `docRoot.specs` 已由 `docs/core/requirements` 改为 `null`，读回确认；`fillDefaults` 的 `if (sub in src)` 分支保留显式 null，不会被默认值补回。
- 需求档 `docs/core/requirements/DOC-SYSTEM.md` 已新增 FR9–FR13 + N5 + 两条边界，`doc_check mode:report` = PASS。

### 已知待改

- `docs/core/design/DOC-SYSTEM.md` §2 声明模型表仍写着 `docRoot.specs` 的旧值，现为假陈述，由本批设计轮改正。
- 工具描述有两个面：`thincoder-core/tool-docs/*.md`（77 份摘要）与 `thincoder-core/prompts/knowledge/tool-*.md`（76 份运行时面）。

改工具行为时该动哪些、谁消费 `tool-docs/`，设计席须先判明再落笔，不得两处各写一份。

### 过程说明

- `batch create` 在本会话不可用：预留台账行的 `task_book` 按会话 cwd 解析，而工作区锚下建档必须给绝对路径，两种形式无法互相认领，形成死锁。
- 本记录的六段骨架由主 agent 按既有批档格式手写，台账 #2571 绑定不变。此为工具面缺陷，另记。

### 合并扫描

- `core` 板 `待讨论` 共 41 行，分 5 页全量读过：无一行与本批改动面相交，无合并对象。
- 这些行的 `resume_when` 所指文件为 `batch-tier-gate.mjs`、`batch-attribution.mjs`、`subagent-spawn.mjs`、`turn-projection.mjs`、`turn-task-state.mjs`、`token-window.mjs`、`window-policy.mjs`、`batch-record-write.mjs`、`doc-check.mjs`、`panel-messages.mjs`、`prompt-fixture/materialize.mjs`、`CONTEXT-COMPACTION.md`、`DOC-CHECK.md`、`DOC-DISCIPLINE.md`、`PROMPT-SYSTEM.md`、`ADVISOR-GUARDS.md`、`BATCH-RECORD.md`、`SESSION.md`、`AGENT-LOOP-ASYNC-POOL.md`、`test/rtm/loop.md`、`bench/check`，以及 SSRF 与 smoke 两条网络面，均不在本批库外改动面内。
- `kind = requirement` 的 `待讨论` 行 = 0，无需求点重复。
- 它不是合并对象但构成约束：`#2483` 记 `thincoder-core` 注释里的 `TOOLS.md` 旧节号指针残留。本批若在这些档新增注释，不得复制旧节号指针。

### 修复轮派单（2026-11-19 23:04）

- §3 轮次 1 的 12 条全部**采纳**，逐条修；另加本席自查第 13 条。无保留项、无驳回项。
- 「建议」列是评审意见，由设计席执行，裁决权在本席；本席已逐条判定为采纳。
- 回报格式 = 发现号 → 改了什么（档路径 + 逐字原文），号从 1 到 13。
- 本轮**不做**：不改需求档（主 agent 笔）；不改任何代码；不扩 manifest schema（E 缓办）；不动 `docs/core/design/LEDGER.md`（#2572 的笔）；不做 FR11/FR12（B 单独后做）。

| # | 采纳 | 落点要求 |
|---|---|---|
| 1 | 修 | `doc_search` 上 FR10/N5 不可实现：`memory/file-list.mjs` 在 sync 期排除、read-gate 二次隐去。§2.5 机读清单补 `file-list.mjs`；该工具的处理须与 FR10 措辞对齐，要么去掉它的 `includeProcessDocs`，要么写明它在检索侧不适用 |
| 2 | 修 | 工具描述面判法错：`tool-docs/grep.md` 是薄壳，含 `{{knowledge:tool-grep}}` 锚，full 档展开自 knowledge 面。§2.5 的「删那一段」改为在 knowledge 面改，不得删掉模型可见的参数文档 |
| 3 | 修 | FR13 保底不可推导：单一过滤 `docSearch` 的 top-N 无法保证三层齐全。须给出可判定的取法与 `DOC_SEARCH_AUTHORITY_SLOTS` 的定值来源 |
| 4 | 修 | `docLayers` / `docLayerOf` 不可实现：`loadProjectDeclaration` 回执无 `docRoot`，而 §2 又禁二次取 manifest。接口的数据来源须自洽 |
| 5 | 修 | §2.7 集成增量补四元（交互 / 可观察结果 / 服务需求 / 入口）与 RTM 故事节归属 |
| 6 | 修 | §2.6 补可跑检查：测试档 + `node --test` 命令、零命中用例、红侧触发条件 |
| 7 | 修 | §2.9 补公共档调查行 |
| 8 | 修 | §2.5 补档级结论的测量命令；新测试档补「改动前」体量 |
| 9 | 修 | `DOC-SYSTEM` §3.2 自称复述却复述了 `TOOLS` §7.1 的形态内容，二选一消除重复 |
| 10 | 修 | FR9 覆盖面窄于需求：注入块（`agent/setup.mjs`）无层标识 |
| 11 | 修 | `conventions.mjs` 补进 §2.5 机读清单 |
| 12 | 修 | `tree` 的过程档标记与字形 / `MAX_ENTRIES` 交互须写明 |
| 13 | 修 | 本席自查：FR9 原文含「工具输出中的文档」，`read` 的输出即一份文档，而 §2.2 只覆盖五个工具，`read` 的层标识缺失。与 #10 的注入块是两个面，一并补 |

### 评审轮 1 裁定（12 条 + 自查 1 条）

裁定口径：本席逐条判，不照抄评审意见；能实证的先实证。

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | **成立，已实证**。`memory/file-list.mjs` 档头逐字「准入 = 排除（§6.14 面①∪面⑥——git 列面筛行 ∥ walk 剪枝）」，`memory/docs.mjs` 走 `listProjectFiles(dir, indexExtensions(dir).doc)` ⇒ 过程档在索引语料期即被排除，`doc_search` 上 `includeProcessDocs` 必为空操作。修复轮已按此改 |
| 2 | Fixed | **成立，已实证**。`thincoder-core/tool-docs/grep.md` 全文三行，第三行即 `{{knowledge:tool-grep}}` 锚 ⇒ 薄壳 + 展开面。修复轮已改在 knowledge 面落散文，不动锚与首行 |
| 3 | Fixed | **成立**。单次过滤 top-N 无法保证三层同时出场，属逻辑缺陷。修复轮补了取法与定值来源 |
| 4 | Fixed | **成立**。`loadProjectDeclaration` 回执不含 `docRoot`，而 §2 又禁二次取 manifest，接口数据来源自相矛盾。修复轮已改 |
| 5–12 | Fixed | 形式与覆盖面要求，修复轮已逐条按号落实进 §2。**本席未逐条复核 §2 现值**，收口前补读 |

自查第 13 条（`read` 输出无层标识）已并入修复轮。

### 评审轮 2 裁定（10 条）

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | 成立。权威遍若取满 5 条 `design`，补位行的 `standards`／`requirements` 落在第 6–7 位被截掉。修法改为**按层预留**而非按遍预留：三个权威层各保底 1 格，余 2 格按分数给，截断发生在成表之后。`AGENT-LOOP.md` §4.2 同一句同改 |
| 2 | Fixed | 成立。§2.9「层过滤在结果成形之后」与 §2.4「`limit: 1`」自相矛盾：先截 1 条再过滤，可产出 0 条。须写明层过滤在哪一侧生效，或删掉该 `limit` |
| 3 | Fixed | 成立。`docLayerOf` 按 `decl.root` 折根相对，而 `setup.mjs` 的 origins 已剔除项目源，公共仓命中拿不到同一根。须写明公共仓命中的层判定口径 |
| 4 | Fixed | 成立。`AUTHORITY_LAYERS` 是新名且无出处，若为字面量即权威层集合的第三份副本。须由 `docLayers(decl)` 的 `authority` 标志派生 |
| 5 | Fixed | 成立。已复读 `docs/core/standards/CODE-TIER.md` §2.2 逐字：「行数不写进过程记录，由收口面自己读盘量。」§2.5 的「改动前读数」删数值，只留处置 |
| 6 | Fixed | 成立。`CODE-TIER.md` §3 的 50–100 档要求「审视是否应拆出独立概念」，§2.5 只判了 ≥300。`prepareRun` 落在该档，须补判断 |
| 7 | Fixed | 成立。`MANIFEST.md` §2.13 自称权威层集合住在 `DOC-SYSTEM.md` §3.1，`AGENT-LOOP.md` §4.2 又复述一遍，属 D2 双源 |
| 8 | Fixed | 成立。§2.7「入口（用例档落点）」缺实际落点 |
| 9 | Fixed | 成立。§2.3 的 `tree` 字形与 `state.count` 交互、以及 `search.mjs` 的 500 截断交互未写明 |
| 10 | Fixed | 成立。§2.6「可跑检查（发现 6）」四格不完整 |

三条判定说明：

- 第 1 条是本轮唯一的机制缺陷，其余九条为自证与形式类。修法必须是「按层预留」，不是「把权威遍的 limit 调小」——后者仍会被其余遍的分数挤掉。
- 第 5 条属实的依据是标准原文，不是我的记忆。同一档 §2.1 要求写的是「处置」，不是数值。
- 第 3 条与第 4 条都指向同一件事：层判定的输入面。两条须一并看，否则修完仍会多出一个只对项目源有效的判定。

### 修复轮派单（第 2 轮）

- 评审 `建议` 列由设计席执行，裁决权在本席；本席已逐条判定为采纳，无保留项。
- 按编号 1..10 逐条修，回报格式 = 号 → 改了什么（档路径 + 逐字原文）。
- 本轮**不做**：不改需求档（主 agent 笔）；不改代码；不动 #2572 的 `docs/core/design/LEDGER.md`；不做 FR11／FR12（B 单独后做）；不新增第三条长度阈值。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



## 2.1 本批条目（覆盖）

| # | 条目 | 出处 | 本批落点 |
|---|---|---|---|
| 1 | FR9 文档层标识由 `docRoot` 派生，改声明即改标签 | `docs/core/requirements/DOC-SYSTEM.md` §2 FR9 | 设计 `docs/core/design/DOC-SYSTEM.md` §3.1 · `docs/core/design/MANIFEST.md` §2.13 · 码 `thincoder-core/declaration.mjs` |
| 2 | FR10 过程层默认不进检索与浏览结果、可显式取回、输出报排除量 | 同上档 §2 FR10 | 设计 `docs/core/design/DOC-SYSTEM.md` §3.2 · `docs/core/design/TOOLS.md` §7.1 · 码 `thincoder-core/tools/process-doc-mark.mjs` 与四个浏览工具 |
| 3 | FR13 检索注入为权威层保底名额 | 同上档 §2 FR13 | 设计 `docs/core/design/AGENT-LOOP.md` §4.2 · 码 `thincoder-core/memory/docs.mjs` · `thincoder-core/agent/setup.mjs` |
| 4 | N5 过程层默认排除可逆 | 同上档 §3 N5 | 设计 `docs/core/design/DOC-SYSTEM.md` §3.2「取回」条 · 验收第 4 行 |

**不覆盖（§1 已定）**：FR11 ∥ FR12（B 组，单独后做）· manifest 扩层角色键（E，缓办）· 检索排序算法 · `doc_check` 三件判据 · 批档六段与台账状态机。
FR11 的「标准层进主会话上下文」不因本批任何一处改动生效：本批不写它、不验它、不为它预留实现位。

## 2.2 FR9 层标识

单源 = `docRoot` 声明派生，投影住在 `thincoder-core/declaration.mjs`。代码不写死任何目录名，也不建第二份层表。

- **层词汇** = `docRoot` 的键名逐字：`requirements` · `specs` · `design` · `modules` · `batches` · `standards`；不落在任何声明根下的路径 = `unlayered`（显式一档，不是空串）。
- **归属判法** = 最长声明根前缀优先。理由：`docRoot.modules`（`docs/core/design/modules`）住在 `docRoot.design` 根之内，按声明序或按最短前缀判，模块档会变成设计档，而模块层不是权威层。
- **`specs: null`** ⇒ 本仓无 `specs` 层，该键不进层词汇表，不产出空的 `specs` 标签（§1 已定决定四）。
- **权威集** = `standards` ∪ `requirements` ∪ `design`（§1 已定决定三；正文单源 = 设计 `docs/core/design/DOC-SYSTEM.md` §3.1）；`modules` · `batches` · `unlayered` 非权威。代码里不出现这个集合的字面量，一律由 `docLayers(decl)` 的 `authority` 标志派生（§2.4）。
- **数据来源（发现 4）**：`loadProjectDeclaration` 的回执加一档 `docRoot`——每个键一张根相对路径表，`null` 原样保留为 `null`。`buildDeclaration` 用既有的 `docRootPaths` 展开，投影只发生一次；`scopeEntryOf` 原先那次独立的 `readManifest` 同时退场，索引范围面与层投影吃同一张表。没有第二次读 manifest 的入口。
- **接口**：`docLayers(decl)` → 有序 `[{ layer, authority, roots }]`（序 = `docRoot` 键序）；`docLayerOf(absPath, decl)` → `{ layer, authority }`，`absPath` 按 `decl.root` 折成根相对、按最长声明根前缀判，出辖或未落入声明根 ⇒ `{ layer: "unlayered", authority: false }`。
- **第二参是谁（发现 3 的判法）**：`decl` = 该路径的**属辖声明**，由 `declarationForTarget(absPath)` 取（沿祖先链最近的项目 manifest，按档记忆——与 `isProcessDocPath` 同一形，不新建机制）；取不到 ⇒ 直接 `{ layer: "unlayered", authority: false }`，不进本函数。声明公共源的命中因此按那个仓自己的 `docRoot` 判层，不借会话项目的根。判法正文住设计 `docs/core/design/DOC-SYSTEM.md` §3.1，签名住设计 `docs/core/design/MANIFEST.md` §2.13。

**输出形态（发现 10、12、13：三处交付面都要带层）**：

- 工具档结果行：`grep` · `glob` · `doc_search` 行首 `[<layer>]`；`ls` 与 `tree` 的标识跟在条目标名之后（`DOC-SYSTEM.md [design]`），因为这两行的字形与列宽本身是结构。目录行不带层（目录不是档）。
- `grep` 行首已是 `[process doc: not a design basis]` 时，层标识紧随其后——那一句是 CLI 31 断言的逐字文案，本批不动它的形态与位置。
- `read` 读到正文时，编号正文之前单独一行 `[<layer>]`；图片、二进制与失败输出没有这一行（自查第 13 条：`read` 的输出就是一份文档）。
- **层的算点只有一处**：`docSearch` 在候选准入处（与 `rowHidden` 同一处）按属辖声明判层，回执每行带 `origin` · `layer` · `authority`（`fetchChunk` 的 SELECT 要补 `origin` 列）。工具行、`doc_search` 与注入块都读这三个字段，不各自再算一遍。合并去重键 = `origin|path|line_start`。

## 2.3 FR10 过程层默认排除

**判据单源** = `declaration.mjs` 的 `isExcludedRelPath(path, decl, base)`（面① `index.excludePaths` 前缀 ∪ 面⑥ batches 段序列）。

依据 `thincoder-core/tools/process-doc-mark.mjs`「判据单源 = `../declaration.mjs` 的 `isExcludedRelPath`（面① 前缀 ∪ 面⑥ 段序列）：本档零新排除名单、零新谓词。」

选它的理由：那已是本项目唯一一把「这份档不构成设计依据」的尺，且与既有打标面逐字同一集合。默认排除集与打标集分成两套，读者就要在两种口径之间推理同一件事。

**参数** = `includeProcessDocs`（布尔），加在 `grep` · `glob` · `ls` · `tree` 四个工具的 schema 上。省略 ⇒ 排除；`true` ⇒ 取回。

省略即排除是 FR10 的明文规定，不是代码替调用方选值：schema 上该参数不写 `default` 键。

**参数文字的两个落点（发现 2 改正）**：`thincoder-core/tool-docs/<tool>.md` 全部是薄壳——一句简介加一行锚。依据 `thincoder-core/tool-docs/grep.md`「{{knowledge:tool-grep}}」；依据 `thincoder-core/prompt-files.mjs`「return tiny ? "" : loadKnowledgeTopic(id, { promptOnly: true })」。正常档由锚展开主题正文，tiny 档整条锚被删。

- 参数正文写进 `thincoder-core/prompts/knowledge/tool-<tool>.md`（现有主题已有参数表，本批就地加一条参数，不删整段）。
- schema 的属性 `description` 写一句最短语义（省略即排除、`true` 取回）：tiny 档看不见知识主题，schema 是那里唯一的参数面。
- `thincoder-core/tool-docs/*.md` 薄壳本批不动——它没有参数段可删，改它等于删掉那句简介。

**`doc_search` 不在此面（发现 1）**：索引的列面准入就是同一把谓词。依据 `thincoder-core/memory/file-list.mjs`「if (isSkippedRelPath(rel) || excluded(rel) || !inScope(rel)) continue」；`read-gate.mjs` 的 `rowHidden` 再隐一次。过程档从未进语料，`doc_search` 没有可排除的行，也没有可取回的行。

给它加参数就是加一个恒无效果的开关，报数 N 恒为 0。本席选「写明它在检索侧不适用」，不选「索引过程档再在读面过滤」：后者把批档灌进 `doc_chunks`，吃行预算与嵌入预算，与用户立批要压掉的噪声反向。过程层内容的检索路径 = 四个浏览工具加 `read`。

**报数**（结果集内被判为过程档的行数 N 记作 N，N = 0 时不加行）：

- 排除模式：`[process docs: N of this output's rows come from process docs — excluded by default; pass includeProcessDocs=true to include them]`
- 取回模式：`[process docs: N of this output's rows come from process docs — included by request]`

**不排除的两处**：

- `read`：点名读某档就是显式请求，按名读到。排除它会造出「只能被排除、读不到」的档，正违 N5。
- 目录节点：`ls` 与 `tree` 只对**档结果**判排除，不对目录节点判。否则 `docs/batches` 这个目录自身从 `ls docs` 消失，过程层再无可达入口。

**截断与配额的交互（发现 9）**：排除在**截断之前**生效，被排除的档不占配额。四处配额都按留下来的条目算：

- `grep` 的 200 条命中上限：在 `hits.push` 处判，不在渲染时判。
- `glob` 的 1000 条、`ls` 的 `slice(0, 500)`：先按条目名筛掉过程档，再截。
- `tree` 的 `state.count >= MAX_ENTRIES`（200）：触发点只按留下来的条目算，见下条。

先截断再排除，一个只堆过程档的目录会把输出挤成空，而报数行还说着排除了多少。报数的 N 按本次输出里被判为过程档的行（`grep`）或条目（`glob` · `ls` · `tree`）计，N = 0 不加行。

**`tree` 的排版交互（发现 12）**：排除在 `walk` 内按条目名判，目录节点照留。被排除的档先移出 `items`，再算 `├──` ∥ `└──` 与 `state.count`，`…（更多项已省略）` 随之落在存活条目之后。标识与排除都不改 `MAX_ENTRIES`，也不新增截断点：`truncate` 仍在整块拼接后一次施加。

## 2.4 FR13 权威层保底名额

`docSearch` 加 `layers` 选项做层过滤，判据 = `docLayerOf`（吃回执的 `docRoot` 与属辖声明，见 §2.2）。BM25、向量余弦、RRF 合并一处不改——§1 边界「不改检索排序算法」。

**层过滤在哪一侧生效（发现 2）**：`layers` 在**候选准入**处筛，与 `rowHidden` 同一处、在各自的 `slice(0, limit)` 之前。先截 `limit` 再筛层会产出「该层有命中却返回 0 条」，补位遍因此永远补不到人。省略 `layers` = 不筛，不是筛成某几层。

**为什么一次带层过滤的取数保证不了三层（发现 3）**：`layers` 只把候选集限定在给定层之内，上限条数仍可能整批来自 `design`——过滤不是名额，名额只能按层落实。`thincoder-core/agent/setup.mjs` 的文档注入块，每一路 origin（本仓 ∥ 声明源）走同一套：

1. **候选**：`docSearch(memory, input, { origins, limit: DOC_SEARCH_LIMIT })`，全部层，既有 RRF 序。
2. **预留**：对每一个权威层 L，候选里没有 L 的行时，调 `docSearch(memory, input, { origins, layers: [L], limit: 1 })`，命中即该层的预留行。候选为空 ⇒ 不预留（全部层都没有命中，补也是空）；某层取回仍空 ⇒ 该层无命中，不算欠额。每个缺层至多一次取数，取数次数 ≤ 权威层数，不是逐层必调。
3. **成表**：预留行在前（按权威层层序），候选按分数序在后，按 `origin|path|line_start` 去重。
4. **截断在成表之后**：先保住全部预留行（≤ 权威层数，装得进 `DOC_SEARCH_LIMIT`），余下格按候选的序补足。先截候选再并预留，预留行会落在名额之外被截掉——这正是上一稿的缺陷（发现 1）。

**权威层集合从声明派生，不设字面量（发现 4）**：`AUTHORITY_LAYERS` 取消。一路的权威层集合 = 该路各 origin 的属辖声明的 `docLayers(decl).filter((l) => l.authority)` 之并，序取 `docRoot` 键序；某 origin 无属辖声明 ⇒ 它不贡献层。成员正文单源 = 设计 `docs/core/design/DOC-SYSTEM.md` §3.1，本设计不复制成员名。

**`DOC_SEARCH_AUTHORITY_SLOTS` 不存在**：保底 = 「每个有命中的权威层至少一条」，条数由权威层数决定，不是另一个可调数字。总上限仍取 `DOC_SEARCH_LIMIT`；权威层数不超过它，预留一定装得下。

**保底是下限不是上限**：某权威层在语料里没有命中就不补，不塞空位、不产出空行；权威层命中不足时余额归其余层。本仓 ∥ 声明源两路照旧各算各自的上限，与本批改前同形。

注入面**不取回**过程档：`includeProcessDocs` 不暴露在注入面上；注入的每条带层标识（§2.2）。

**既有指针缺陷（本批一并收）**：`thincoder-core/agent/setup.mjs` 与 `thincoder-core/memory/docs.mjs` 的注释写着「配额机制 = `docs/core/design/AGENT-LOOP.md` §6.3」，而该档 §6 是「完成守卫」，没有 §6.3，§4.2 才是注入面。本批把配额规则写进 `AGENT-LOOP.md` §4.2，两处注释改指该节（按 `#2483` 的约束，新注释只指节名，不复制旧节号）。

**第二处同类缺陷（本批一并收）**：`thincoder-core/tools/process-doc-mark.mjs` 与 `thincoder-core/tools/search.mjs` 的注释写「机制 = `docs/core/design/TOOLS.md` §6.28」，而 `TOOLS.md` 没有 §6.28——该档 §6 是 SSH、§7 是专门工具。本批把过程层排除的工具面写进 `TOOLS.md` §7.1，两处注释改指该节。

**§1「已知待改」第一项已改正**：`docs/core/design/DOC-SYSTEM.md` §2 的 `docRoot.specs` 行原写 `docs/core/requirements`，本轮改判为「未声明（`null`）」。

## 2.5 受影响文件（机读清单）

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/declaration.mjs | — |
| thincoder-core/conventions.mjs | — |
| thincoder-core/tools/process-doc-mark.mjs | — |
| thincoder-core/tools/search.mjs | — |
| thincoder-core/tools/tree.mjs | — |
| thincoder-core/tools/file.mjs | — |
| thincoder-core/memory/docs.mjs | — |
| thincoder-core/memory/file-list.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| docs/batches/2026-11-19-doc-layer-authority.test.mjs | — |
| test/integration/process-doc-default-exclusion.test.mjs | — |
| test/integration/doc-layer-label.test.mjs | — |
| test/integration/doc-injection-authority-slots.test.mjs | — |
```

**档位结论（发现 5、6）**：量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs` 导出，与收口面同一把尺）：

```text
node --input-type=module -e "import {readFileSync} from 'node:fs'; import {countContentLines} from 'file:///D:/teamcode/thincoder/thincoder-core/agent-tools/batch-tier-gate.mjs'; for (const f of process.argv.slice(1)) console.log(countContentLines(readFileSync(f,'utf8')), f)" <本表第一列各档>
```

设计时线以上的档才写处置，行数不进本记录（`docs/core/standards/CODE-TIER.md` §2.1），收口面自己读盘量。

**函数档位（发现 6）**：`CODE-TIER.md` §3 的 ≥100 档要求「主动审视并提取有独立语义的子函数」，`prepareRun` 落在该档，本批又要往它的文档注入块里加预留与层标识，所以按该档处置：

- `thincoder-core/agent/setup.mjs` 新增 `injectRelevantDocs(agent, input)`：两路取数、预留、成表、渲染与 `pushInject` 收在一处，`prepareRun` 只剩一次调用。
- 新增纯函数 `reservedTable(candidates, fetchLayer, authorityLayers, limit)`：只做预留与成表，取数由调用方注入，单测不碰库。

**与 §1 改动面的三处出入**（本席判过，理由在档）：

- `thincoder-core/tools/file.mjs` 回到本表（发现 13）：`read` 的输出就是一份文档，FR9 要求可判层，所以 `read` 有一行标识；但它仍不参与默认排除。
- `thincoder-core/memory/file-list.mjs` 进表（发现 1）：`listProjectFiles` 的列面排除正是 `doc_search` 取不回过程档的原因，实施轮在这档只改注释与 `listProjectFiles` 的对外说明（写清「过程档不进文档索引语料」），排除行为零改。
- `thincoder-core/memory/read-gate.mjs` 仍不在本表。它判「这行要不要藏」，层过滤判「这行属谁」；两件事塞进一个闸，下一个改层的人会以为准入闸是层的权威。层谓词住 `declaration.mjs`，过滤点住 `memory/docs.mjs`。

**非代码改动面**（不属机读清单，列此备查）：

- 设计档四份：`docs/core/design/DOC-SYSTEM.md` · `docs/core/design/MANIFEST.md` · `docs/core/design/AGENT-LOOP.md` · `docs/core/design/TOOLS.md`（本席本轮已落）。
- 参数正文：`thincoder-core/prompts/knowledge/` 下 `tool-grep.md` · `tool-glob.md` · `tool-ls.md` · `tool-tree.md` 四份；`thincoder-core/tool-docs/` 的薄壳不动（发现 2）。
- 用例面：`test/RTM.md` 与 `test/rtm/` 下的新用例档。

`docs/core/design/DOC-CHECK.md` 与 `docs/core/design/DOC-DISCIPLINE.md` 本批不动：三件机械判据与写作纪律都不因层标识、默认排除或注入配额而变。

**工具描述两个面的判法（发现 2 改正）**：模型可见的文字 = `loadToolDoc` 读到的 `tool-docs/<tool>.md` 薄壳，加正常档由 `{{knowledge:tool-<tool>}}` 展开的 `prompts/knowledge/tool-<tool>.md` 正文。依据 `thincoder-core/tool-docs/grep.md`「{{knowledge:tool-grep}}」。

tiny 档把整条锚删掉，参数面只剩 schema 属性 `description`。所以参数正文的单源是知识主题，tiny 档的兜底是 schema `description`，`tool-docs/<tool>.md` 不承载参数。上一轮写的「现有主题已有参数表则删那一段」是反的：那段正是模型在正常档读到的参数文档，删掉就是删契约。

## 2.6 验收对照

| 条目 | 验收读法（读者读到什么算对） |
|---|---|
| FR9 | 改 `docRoot` 某个根后重跑同一查询，档行的层标识随之变且代码零改；`docs/core/design/modules/` 下的档标 `modules` 而不是 `design`；未落入任何声明根的档标 `unlayered`；`ls` 列出的档行带层、目录行不带；`read` 读一份设计档，编号正文前有 `[design]` |
| FR10 | 对一个只出现在批档里的词做 `grep`：默认输出不含该行正文，末行报「N 行来自过程档，已排除」；加 `includeProcessDocs: true` 同一查询出现正文、行首带既有 `[process doc: not a design basis]`，末行报「已包含」。`glob` · `ls` · `tree` 各同款 |
| FR13 | 构造只在 `design` 层有命中的查询：注入块仍含 `standards` ∥ `requirements` 的命中（这两层在语料里确无命中则不欠额），总行数不超过 `DOC_SEARCH_LIMIT`；三层皆无命中时不产出空行 |
| N5 | 四个工具的默认排除都在同一轮用显式参数取回并读到正文；`read` 点名读过程档直接读到正文 |

**可跑检查（发现 6、10）**：测试档 = `docs/batches/2026-11-19-doc-layer-authority.test.mjs`，与批档同目录，不进 `test/` 树。命令：

```text
node --test docs/batches/2026-11-19-doc-layer-authority.test.mjs
```

四格，各格写清夹具、断言与红侧触发：

- **层判定格（纯函数，不碰库）**：夹具 = 临时目录写一份 `PROJECT-MANIFEST.json`，`docRoot` 声明 `requirements` · `design` · `modules`（根嵌在 `design` 根之内）· `batches`，`specs` 显式 `null`。断言 = `docLayers` 不出 `specs` 行；`docLayerOf` 对模块档给 `{ layer: "modules", authority: false }`、对批次档给 `batches`、对仓外路径给 `unlayered`；把 `docRoot.design` 改到另一目录后同一路径改判 `unlayered`，代码零改。
- **排除正例（`grep`）**：夹具 = 临时项目里一份设计档与一份批档，同含一个只属于它们的词。断言 = 默认调 `grepTool.execute({ pattern, path }, { cwd })` 时输出不含批档正文、设计档行以 `[design]` 起首、末行为排除模式报数且 N = 1；带 `includeProcessDocs: true` 时两行都在、批档行以既有 `[process doc: not a design basis]` 起首、末行为取回模式报数。
- **零命中格**：同一夹具下查询只命中设计档 ⇒ 输出里没有任何 `[process docs:` 行。再取一个只有批档的目录 ⇒ `ls` ∥ `tree` 默认输出不含该档，取回时才有；`glob` 同款。
- **预留格（`reservedTable`，纯函数）**：注入假取数——候选 5 条全 `design`，`fetchLayer("standards")` 与 `fetchLayer("requirements")` 各回一条。断言 = 成表后两层各占 1 格、余格给 `design`、总行数 = 入参 `limit`、预留行在前；候选为空时不调 `fetchLayer`；某层回空时不出空行、余额归 `design`。这一格就是发现 1 的红侧：按「先截候选再并预留」的旧写法，两条预留行落在名额之外被截掉，断言必失败。

**红侧读法**（每条验收在改前必须能判不成立）：FR9 改前档行无层标识、`read` 无标识行、注入块无标识、`docSearch` 回执无 `origin` · `layer`；FR10 改前 `grep` 默认返回批档正文且无报数行；FR13 改前注入块由单次 `docSearch` 产出，`reservedTable` 还不存在。实施轮先跑一次红侧并把输出贴进 §5。

## 2.7 集成增量（对 `test/RTM.md`）

四元 = 交互（用户怎么走）· 可观察结果（断言什么）· 服务需求 · 入口（故事节落点 + 用例档落点）。属册取 `test/RTM.md` 故事索引表的「属册」列值；故事节形如 `test/rtm/<族>.md` 的 `## CLI <号>.` 节，用例档住 `test/integration/`。

- **改写** CLI 31「过程档内容在工具输出的命中处就标出不可作依据」（属册 `tooling`，故事节 = `test/rtm/tooling.md` 的 `## CLI 31.` 节，就地改它的用例表；用例档 = 该节「证据」列现有 `test/integration/` 文件，不新建）：交互 = `grep` 命中批档关键词，再带 `includeProcessDocs: true` 重跑；可观察结果 = 默认不给正文并报排除量，取回时命中处带既有前缀；服务需求 = FR10。
- **新增** CLI 60「检索与浏览默认不给过程档，取回时说清排除了多少」（属册 `tooling`，故事节 = `test/rtm/tooling.md` 新增 `## CLI 60.` 节；用例档 = `test/integration/process-doc-default-exclusion.test.mjs`，本批新建并填证据列）：交互 = `grep` · `glob` · `ls` · `tree` 各走一次默认与一次取回；可观察结果 = 四工具各自的正文有无与两式报数文案；服务需求 = FR10 ∥ N5。
- **新增** CLI 61「文档命中自带层标识，改声明就跟着变」（属册 `tooling`，故事节 = `test/rtm/tooling.md` 新增 `## CLI 61.` 节；用例档 = `test/integration/doc-layer-label.test.mjs`，本批新建）：交互 = 同一查询在改 `docRoot.design` 前后各跑一次，并读一份模块档；可观察结果 = 标识随声明变、模块档标 `modules`、根移走后标 `unlayered`；服务需求 = FR9。
- **新增** CLI 62「权威层在注入里有保底名额，过程层挤不掉」（属册 `loop`，故事节 = `test/rtm/loop.md` 新增 `## CLI 62.` 节；用例档 = `test/integration/doc-injection-authority-slots.test.mjs`，本批新建）：交互 = 只在 `design` 有一片命中的查询起一次会话看注入块；可观察结果 = 块里仍有其他权威层的条目、每行带层标识、总行数不超过上限；服务需求 = FR13。
- **删除**：无。

号段：现有最高为 CLI 59，60–62 是空号。三例的号先落 `test/RTM.md` 的故事索引表，标题逐字用上列文字。

## 2.8 关键决策与被否备选

| # | 决策 | 理由 |
|---|---|---|
| D-DL1 | 默认排除沿用 `isExcludedRelPath` 单谓词 | 与既有打标面同一集合；第二把尺必漂 |
| D-DL2 | 层归属用最长前缀，不用声明序 | `modules` 根嵌在 `design` 根内，其余判法把模块档判成权威层 |
| D-DL3 | 层词汇 = `docRoot` 键名逐字 | 改声明即改标签，不引入第二套命名 |
| D-DL4 | `read` 不受默认排除 | 点名读是显式请求；排除它会造出只能被排除的档（违 N5） |
| D-DL5 | 目录节点不判排除 | 否则过程层目录在 `ls` 里消失，再无可达入口 |
| D-DL6 | 保底名额是下限不是上限 | 权威层零命中时塞空位，其余层白丢名额 |
| D-DL7 | 层过滤不进 `read-gate` | 准入判「藏不藏」，层判「属谁」，两件事两处 |
| D-DL8 | `doc_search` 不进 `includeProcessDocs` 面 | 语料本身不含过程档（`listProjectFiles` 同谓词），加参数等于加一个恒无效果的开关 |
| D-DL9 | 保底按层一条，预留行先占名额、截断在成表之后 | 过滤不是名额；先截候选再并预留，预留行落在名额之外必被截掉。条数由权威层数决定，不设第二个可调数字 |
| D-DL10 | 层标识在三处交付面同判：工具档行 ∥ `read` 头 ∥ 注入行 | FR9 说的是「工具输出中的文档」，而 `read` 与注入都把正文交给调用方 |
| D-DL11 | 参数正文住知识主题，tiny 档靠 schema `description` 兜底 | `tool-docs/` 是薄壳，tiny 档删掉锚之后 schema 是唯一参数面 |
| D-DL12 | 层判定跟着属辖声明走，不跟会话项目的根 | 声明公共源的档在会话项目之外，借会话根判只会一律 `unlayered`；`declarationForTarget` 是既有一把尺，不新建第二把 |
| D-DL13 | 层过滤在候选准入处生效，不在结果成形之后 | 先截 `limit` 再筛层会产出「该层有命中却 0 条」，补位遍永远补不到人 |
| D-DL14 | 默认排除在截断之前生效，被排除的档不占配额 | 否则只堆过程档的目录把输出挤成空，而报数行还说着排除了多少 |
| D-DL15 | 注入块提取为 `injectRelevantDocs`，预留做成纯函数 `reservedTable` | `CODE-TIER.md` §3 的 ≥100 档要求提取有独立语义的子函数；预留与成表也要一个不碰库的单测缝 |

**被否备选**（理由留档，防下一轮重提）：

- 把默认排除写成 schema 上的 `default: false`：那会把 FR10 的明文规则降成一次代码造值，与 `docs/core/design/TOOL-PARAM-ZERO-DEFAULTS.md` §1「缺参时若代码必须自行选择一个改变结果的对象、身份、预算或授权，就必须显式拒绝并点名参数」相抵。落地形 = 省略即排除写进设计与工具描述，schema 不出现 `default`。
- 按 `index.excludePaths` 另建一份「过程档」名单：本仓该键现只有一份退役档（依据 `PROJECT-MANIFEST.json`「"excludePaths":["docs/core/design/DOC-MIGRATION.md"]」），与批档集不同源；第二套名单即第二把尺。
- 注入面也取回过程档：注入是每回合常驻面，取回等于把用户立批要压掉的噪声放回主上下文。
- 给 `doc_search` 加一个恒无效的 `includeProcessDocs`：契约上出现一个永不起作用的开关，比没有更坏——读者会以为漏了实现。
- 把过程档纳入文档索引、在读面按参数过滤：批档进 `doc_chunks`，吃行预算与嵌入预算，与该批要压掉的噪声反向。

## 2.9 勘察证据与上抛

**本席实读**（逐条带坐标，§1 已记的库内调研不重复）：

- `thincoder-core/declaration.mjs`：`isExcludedRelPath` 的面①∪面⑥、`entryDocPaths` 的「`docRoot.*` 五子键合并展开」——层身份正是在这里丢的；本批在它旁边加层投影，两个既有导出零改。
- `thincoder-core/tools/process-doc-mark.mjs`：`PROCESS_DOC_MARK` · `processDocSummary` · `isProcessDocPath` · `markProcessDocLines` 四件。默认排除复用其判据，不改其打标行为。
- `thincoder-core/tools/search.mjs`：`grepTool` ∥ `globTool` ∥ `lsTool` 三处 schema 与执行体；`thincoder-core/tools/tree.mjs` 的 `treeTool`。
- `thincoder-core/memory/docs.mjs`：`docSearch(memory, query, { limit, origins, layers })`、`rowHidden` 准入与 RRF 合并段。层过滤与 `rowHidden` 同处——候选准入，在 FTS 支与向量支各自的 `slice` / `top-K` 之前；SQL 与合并序不动。发现 2 的矛盾即由此消解：不是「结果成形之后」。
- `thincoder-core/agent/setup.mjs`：注入块的两次取数与 `DOC_SEARCH_LIMIT` 上限；`§6.3` 指针缺陷在此处。
- `thincoder-core/memory/read-gate.mjs` 全文：判据序 = 排除谓词 ∪ 声明范围门，本批不动。
- `test/RTM.md` 故事索引表：CLI 31 是现有唯一触及本改动面的用例，最高号为 CLI 59；属册列值 `tooling` ∥ `loop` ∥ `batch-ledger` ∥ `guard` ∥ `paths`，用例档住 `test/rtm/<族>.md`。
- `thincoder-core/memory/file-list.mjs`：`listProjectFiles` 的「if (isSkippedRelPath(rel) || excluded(rel) || !inScope(rel)) continue」——过程档在列面就被挡在文档索引之外，这是发现 1 的实证。
- `thincoder-core/tools/file.mjs`：`read` 的渲染是「`${ln}\t${l}`」，带 `hashes` 时是「`${ln}\t[<hash>] ${l}`」；层标识只能单起一行，掺进正文行会破坏这个逐字格式。
- `thincoder-core/tool-docs/grep.md`（全文两行）与 `thincoder-core/prompts/knowledge/tool-grep.md`（参数表正文）：证明参数文档住在知识主题，不在薄壳里。
- `thincoder-core/tools/tree.mjs`：`MAX_ENTRIES = 200`、字形 `├── ∥ └──`、`state.count` 只数条目、`truncate` 在整块拼接后一次施加。
- `thincoder-core/conventions.mjs`：`export { … } from "./declaration.mjs"` 的转口名单，新增两个层导出要在那里登记。

**库内公共源**（发现 7）：`PROJECT-MANIFEST.json` 的 `index.publicRepos` = `../.thincoder` ∥ `../thincoder.com`；对两处的 `*.md` 搜「docRoot|权威层|authority layer|includeProcessDocs」= 零命中。无平行规范可循，本批做法不与之冲突。

**台账**：`core` 板 `DOC-SYSTEM` 三行（`#1933` ∥ `#1932` ∥ `#1586`）全 `已核销`，无本机制在途行可撞；`#2571` 为本批行。

**[上抛·待裁]** spawn 给的改动档清单前缀是 `D:\teamcode\docs\core\design\...`，盘上不存在；真身是 `D:\teamcode\thincoder\docs\core\design\...`（`PROJECT-MANIFEST.json` 在 `D:\teamcode\thincoder`）。本席按真身落笔；spawn 侧的路径展开修不修，请裁。

**`doc_search` 的处置已由需求档落定，不作待裁**：需求 `docs/core/requirements/DOC-SYSTEM.md` §4 边界逐字「检索语料级的排除不在 FR10 覆盖内：过程档不进入检索语料时，检索型工具既不承担排除，也不承担取回；取回由点名读取承担。」上文 §2.3 的落地与该边界同向，取回面 = 四个浏览工具加 `read`。

**[上抛·知会]** §1 记「`tool-docs/` 77 份」，本席 `readdirSync` 实数 69 份；`prompts/knowledge/` 82 份。两处读数不影响本批做法，登记以免下一轮引用旧数。

**轮次 2 修复的实证读取**（只列本轮新读、且直接支撑判决的四条）：

- `docs/core/standards/CODE-TIER.md` §2.1 逐字「`≤ 500`：不进入拆分讨论，不写“因此不拆”的冗余结论。」⇒ 发现 5 的修法是把读数与冗余结论一并删掉，不是换个说法。同一档 §3 的 ≥100 行档逐字「主动审视并提取有独立语义的子函数」⇒ 发现 6 的处置是按该档提取，不是记一句判断。
- `thincoder-core/memory/docs.mjs`：`docSearch` 的 FTS 支先 `Math.max(limit * 4, 20)`、再 `.filter((r) => !rowHidden(...))`、最后 `.slice(0, limit)`；向量支在 `top.push` 前过 `rowHidden`。层过滤放同一处即在两处 `slice` 之前——发现 2 的「哪一侧」由此可判。
- `thincoder-core/tools/search.mjs` 的 `if (hits.length >= 200) return` · `results.length >= 1000` · `.slice(0, 500)`，与 `thincoder-core/tools/tree.mjs` 的 `state.count >= MAX_ENTRIES`：四处配额都在「先收后筛」的位置上，发现 9 要求的交互因此必须落在排除点上，不能落在渲染处。
- `thincoder-core/memory/origin.mjs` 的 `normalizeOrigin` 只做分隔符、盘符与尾斜杠归一，不做 realpath ⇒ `origin` 与行内 `path` 可直接 `resolve` 成绝对路径，属辖声明的输入面成立（发现 3）。

**[上抛·待裁]** 三份集成用例档由谁写：§2.7 新增 CLI 60–62 各需一份 `test/integration/*.test.mjs`，§2.5 机读清单已把它们列为新建档。`test/RTM.md` 的矩阵说明逐字「覆盖状态以分册业务入口和盘上根集成文件为准」——用例档不在盘上，矩阵就不能填「有」。请裁：本批由实施席一并落三份集成用例，还是先在故事索引表标「待补」、收口时补。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `thincoder-core/memory/file-list.mjs` — "if (isSkippedRelPath(rel) \|\| excluded(rel) \|\| !inScope(rel)) continue"; `thincoder-core/memory/read-gate.mjs` — "if (isExcludedRelPath(path, d, origin)) return true"; §2.3 「参数」 |
    | 2 | 🔴 | New | `thincoder-core/tool-docs/grep.md` — "{{knowledge:tool-grep}}"; `thincoder-core/prompt-files.mjs` — "return tiny ? \"\" : loadKnowledgeTopic(id, { promptOnly: true })"; §2.5 「工具描述两个面的判法」 |
    | 3 | 🔴 | New | §2.4 「1. 权威路：`docSearch(..., { layers: ["standards", "requirements", "design"], limit: DOC_SEARCH_AUTHORITY_SLOTS })`」; requirement DOC-SYSTEM FR13 验收 — "构造各层均有命中的查询，注入结果必含这三个层的命中"; `thincoder-core/agent/setup.mjs` — "const DOC_SEARCH_LIMIT = 5" |
    | 4 | 🔴 | New | §2.2 「接口（`declaration.mjs` 导出，吃 `loadProjectDeclaration` 的回执，不自行读 JSON）」; `thincoder-core/declaration.mjs` `loadProjectDeclaration` 头注 — "declared: boolean, codePaths: readonly string[], batchRecords: readonly (readonly string[])[]" |
    | 5 | 🟡 | New | §2.7 — "**新增**：CLI 60「检索与浏览默认不给过程档，取回时说清排除了多少」" |
    | 6 | 🟡 | New | §2.6 「验收对照」; §2.5 machine-readable list row — "docs/batches/2026-11-19-doc-layer-authority.test.mjs" |
    | 7 | 🟡 | New | §2.9 「勘察证据与上抛」 — "**本席实读**（逐条带坐标，§1 已记的库内调研不重复）" |
    | 8 | 🟡 | New | §2.5 — "**档位结论**：改动前每一档都在设计时线 500 之下（本席复核过一次，读数随 §5 复取，不写进本表），无一档需分拆方案。" |
    | 9 | 🟡 | New | `docs/core/design/DOC-SYSTEM.md` §3.2 — "工具面的形态（五个工具、层标识位置、报数文案、模型面副本的落点）住 `docs/core/design/TOOLS.md` §7.1，本节不复述。" 对照 §3.1 — "检索与浏览类工具输出中的档行以 `[<层键>]` 起首；目录行不带层，因为目录不是档。" |
    | 10 | 🟡 | New | requirement DOC-SYSTEM FR9 — "检索结果与工具输出中的文档必须可判其所属层"; §2.2 — "覆盖 `doc_search` · `grep` · `glob` · `ls` · `tree` 五个工具的档行" |
    | 11 | 🔵 | New | `thincoder-core/conventions.mjs` — "export { loadProjectDeclaration, declarationForTarget, DEFAULT_DECLARATION, isExcludedRelPath, … } from \"./declaration.mjs\"" |
    | 12 | 🔵 | New | `thincoder-core/tools/tree.mjs` — "lines.push(prefix + (isLast ? \"└── \" : \"├── \") + (isDir ? name + \"/\" : name))" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2.4 「4. **合并**：权威遍 → 补位遍 → 其余遍…截到 `DOC_SEARCH_LIMIT` 行。」＋「总上限仍取 `DOC_SEARCH_LIMIT`（现为 5），3 条保底装得下，余额归其余遍。」；`AGENT-LOOP.md` §4.2 「两批按 `origin|path|line_start` 去重合并，截到与单次取数同一上限。」 |
    | 2 | 🟡 | New | §2.9 「层过滤加在结果成形之后，不动 SQL 与合并序。」对照 §2.4 「`limit: 1`」 |
    | 3 | 🟡 | New | §2.2 「`docLayerOf(absPath, decl)` → `{ layer, authority }`（`absPath` 按 `decl.root` 折成根相对再判）」；`setup.mjs` 「origins: originSet.filter((o) => o !== project)」 |
    | 4 | 🟡 | New | §2.4 「1. **权威遍**：`docSearch(memory, input, { origins, layers: AUTHORITY_LAYERS, limit: DOC_SEARCH_LIMIT })`。」 |
    | 5 | 🟡 | New | §2.5 「改动前读数：`declaration.mjs` 397 · …」对照 `CODE-TIER.md` §2.2 「行数不写进过程记录，由收口面自己读盘量。」 |
    | 6 | 🟡 | New | §2.5 「不新增 ≥300 行的单函数」对照 `CODE-TIER.md` §3 「≥100 | 主动审视并提取有独立语义的子函数」；`prepareRun` ≈265 行 |
    | 7 | 🟡 | New | `MANIFEST.md` §2.13 「权威层集合住在 `docs/core/design/DOC-SYSTEM.md` §3.1」对照 `AGENT-LOOP.md` §4.2 「权威层 = 标准、需求、设计」 |
    | 8 | 🔵 | New | §2.7 「入口（用例档落点）」 |
    | 9 | 🔵 | New | §2.3 「先移出 `items`，再算 `├──` ∥ `└──` 与 `state.count`」；`search.mjs` 「.slice(0, 500)」 |
    | 10 | 🔵 | New | §2.6 「可跑检查（发现 6）」四格 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2.6 — "构造只在 `design` 层有命中的查询：注入块仍含 `standards` ∥ `requirements` 的命中"；对照 §2.6 预留格 — "候选 5 条全 `design`，`fetchLayer("standards")` 与 `fetchLayer("requirements")` 各回一条" |
    | 2 | 🟡 | New | §2.2 — "工具行、`doc_search` 与注入块都读这三个字段，不各自再算一遍。"；`search.mjs` — "return truncate(hits.map((h) => `${mark(h.file)}${h.file}:${h.line}: ${h.text}`).join("\n"))" |
    | 3 | 🟡 | New | §2.4 — "某层取回仍空 ⇒ 该层无命中，不算欠额"；`docs.mjs` — ".all(ftsQuery, ...originParams, Math.max(limit * 4, 20))" |
    | 4 | 🟡 | New | §2.5 — "`prepareRun` 落在该档"；`CODE-TIER.md` §3 — "| ≥100 | 主动审视并提取有独立语义的子函数 |"；`grepTool` / `docSearch` |
    | 5 | 🟡 | New | §2.7 — "四元 = 交互（用户怎么走）· 可观察结果（断言什么）· 服务需求 · 入口（故事节落点 + 用例档落点）。"；`test/rtm/tooling.md` — "交互组件 = `grep` ∥ `bash` ∥ `execute` 的输出渲染 ⟷ `isExcludedRelPath` 声明谓词 ⟷ 盘上路径解析" |
    | 6 | 🔵 | New | §2.5 — "行数不进本记录（`docs/core/standards/CODE-TIER.md` §2.1）"；`CODE-TIER.md` §2.2 — "行数不写进过程记录，由收口面自己读盘量。" |
    | 7 | 🔵 | New | `process-doc-mark.mjs` — "`[process doc: ${n} of this output's lines come from process docs — not a design basis]`"；§2.3 — "`[process docs: N of this output's rows come from process docs — excluded by default; pass includeProcessDocs=true to include them]`" |
    | 8 | 🔵 | New | §2.5 — "参数正文：`thincoder-core/prompts/knowledge/` 下 `tool-grep.md` · `tool-glob.md` · `tool-ls.md` · `tool-tree.md` 四份" |
    | 9 | 🔵 | New | §2.3 — "省略 ⇒ 排除；`true` ⇒ 取回。"；§2.6 — "四格，各格写清夹具、断言与红侧触发：" |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 4 · 未标 0

### 轮次 4（评审子代理）

代码评审轮（batch 2026-11-19-doc-layer-authority · layer projection / 过程层默认排除 / 注入权威层名额）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `thincoder-core/memory/docs.mjs` — "Math.max(limit * 4, 20)"（FTS 支的 SQL LIMIT 无层谓词，层筛在其后的 JS filter）；`thincoder-core/agent/setup.mjs` — "layers: [layer], limit: 1" |
| 2 | 🟡 | New | `thincoder-core/memory/docs.mjs` — "const layerAt = (origin, path) =>"；`thincoder-core/tools/process-doc-mark.mjs` — "export function docLayerName(absFile, cache)"；设计 §2.2 "层的算点只有一处" |
| 3 | 🟡 | New | `thincoder-core/tools/search.mjs` — "kept.slice(0, 500)" 对照 "excluded += 1, continue"；`thincoder-core/tools/tree.mjs` — "state.count >= MAX_ENTRIES" 对照 "state.excluded += 1" |
| 4 | 🟡 | New | `test/integration/grep-process-doc-mark.test.mjs` — "`docs/core/design/TOOLS.md` §6.28"（TOOLS.md §6 = SSH，§7.1 才是过程层工具面；打标机制本身在该档无现役节） |
| 5 | 🔵 | New | `thincoder-core/tools/search.mjs` — "const skipProcess = !includeProcessDocs && isProcessDocPath(file, procCache)" 对照同段注 "默认排除在**命中处**生效" |
| 6 | 🔵 | New | `thincoder-core/tools/file.mjs` — "const layerLine = `[${docLayerName(abs)}]`"（任何文本读都出一行层标识，非文档得 unlayered） |
| 7 | 🟡 | New | 批档 §2.6 — "实施轮先跑一次红侧并把输出贴进 §5"；对照记录 "## §5 实施记录（eng-coder）" 下为空 |

VERDICT: pass
计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

**用户批准**

- 本批范围由用户裁定：需求档 FR9–FR13 五条全做，但分批推进——本批 = FR9（层标识）+ FR10（过程档默认排除）+ FR13（权威层保底名额）；FR11（标准层注入）与 FR12（文档地图注入）单独后做，需求档不删。
- 批准依据：三轮设计评审，第三轮 `VERDICT: pass` 并签发 `designToken`；父侧复跑批测 4/4、三份集成用例 9/9。
- 用户原话：「都得做」「那边干完了，你这边可以开工了」。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 5.1 交付摘要

四个条目全部落地：层标识改声明即跟着变、四个浏览工具的过程层默认排除与两式报数、注入面的权威层保底名额、N5 的可逆性。

- **层投影单源**：`thincoder-core/declaration.mjs` 的 `loadProjectDeclaration` 回执新增 `docRoot` 一档（每键一张根相对表，`null` 原样保留），`buildDeclaration` 用既有 `docRootPaths` 展开一次；`entryDocPaths` 改读这张表，`scopeEntryOf` 原先那次独立的 `readManifest` 退场——索引范围面与层投影吃同一张表。新增导出 `docLayers(decl)` / `docLayerOf(absPath, decl)`（最长声明根前缀判层，出辖与未落根 ⇒ `unlayered`），经 `conventions.mjs` 转口。
- **输出面层标识**：`tools/process-doc-mark.mjs` 新增 `docLayerName(absFile, cache)`（按档记忆，属辖声明经 `declarationForTarget`）与 `processDocsReport(n, included)`；`grep` · `glob` 行首 `[<层键>]`、`ls` · `tree` 跟在条目名之后、`doc_search` 行首、`read` 编号正文前单独一行、注入块每条一行。
- **默认排除**：`grep` · `glob` · `ls` · `tree` 加 `includeProcessDocs`（schema 无 `default` 键），排除在各自截断之前生效，两式报数行逐字取 `TOOLS.md` §7.1；`read` 与 `doc_search` 不带该参数。
- **保底名额**：`memory/docs.mjs` 的 `docSearch` 加 `layers`（候选准入处筛，与 `rowHidden` 同处），每行回执带 `origin` · `layer` · `authority`，`fetchChunk` 的 SELECT 补 `origin` 列；`agent/setup.mjs` 抽出 `injectRelevantDocs(agent, input)` 与纯函数 `reservedTable(candidates, fetchLayer, authorityLayers, limit)`，权威层集合由 `docLayers(decl).filter(l => l.authority)` 派生，代码无第二份名单。

### 5.2 逐条对照

| # | 条目 | 状态 | 落点 |
|---|---|---|---|
| 1 | FR9 层标识由 `docRoot` 派生 | ✅ Done | `declaration.mjs` · 五个输出面 · `prompts/knowledge/tool-{grep,glob,ls,tree,read}.md` |
| 2 | FR10 过程层默认排除 + 两式报数 | ✅ Done | `tools/search.mjs` · `tools/tree.mjs` · `tools/process-doc-mark.mjs` |
| 3 | FR13 权威层保底名额 | ✅ Done | `memory/docs.mjs` · `agent/setup.mjs` |
| 4 | N5 默认排除可逆 | ✅ Done | 四工具 `includeProcessDocs: true` · `read` 点名读不在排除面 |

### 5.3 与 §2 的出入（逐条理由）

| 出入 | 理由 |
|---|---|
| `tools/file.mjs` 只加层标识、不加参数 | 与 §2.5 一致；`read` 不参与默认排除（点名读是显式请求）。 |
| 层标识的工具面算点落在 `tools/process-doc-mark.mjs`，不新开一档 | 该档本就是「工具输出面的可读信息」单源；新开档要加一份 §2.5 未列的文件，且两者共用同一次属辖声明查找。文件头已改写成「过程档标记与文档层标识」。 |
| 单层取数的候选窗口按层放宽（`layers` 在场时 `Math.max(limit * 40, 200)`） | 代码评审发现 1 的修法：层判据只能在 JS 侧施加（层由路径 + 声明派生，不是列），窗口取小会把「该层命中排在窗口外」读成「该层无命中」。仍不是穷尽取数，注释写明。设计档未规定窗口值，不产生漂移。 |
| `ls` 的名额窗口改为「扫到第 500 条就停」 | 代码评审发现 3 的修法：原实现排除式数全目录、取回式只数前 500 条，报数字描述的不是同一批条目。`tree` 的同形残留未改：超出部分被 `state.count >= MAX_ENTRIES` 的目录数界住，改它要在排版循环里计数，与 §2.3「先移出条目再算字形」的顺序相抵。 |

### 5.4 清单外的改动（均已披露）

| 档 | 原因 |
|---|---|
| `test/integration/grep-process-doc-mark.test.mjs` | §2.7 改写 CLI 31：该档是该节的「证据」列文件，行为变了它必须跟着改（新增 `includeProcessDocs` 两态、层标识、fixture 的 `design` 根）。同时收掉评审发现 4 的失效指针（`TOOLS.md` §6.28 → §7.1）。 |
| `test/rtm/tooling.md` · `test/rtm/loop.md` | §2.7 的故事节落点（CLI 31 就地改写、CLI 60/61 与 CLI 62 新增），属 §2.5「用例面」但不在本 spawn 的档清单内。 |
| `thincoder-core/prompts/knowledge/tool-read.md` | `read` 的输出形变了（首行层标识），模型面原无一处解释这一行。加一条 Notes 说明它是什么、`unlayered` 何意。§2.5 只列了四个参数主题，故此处登记。 |

### 5.5 验证与读数

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-19-doc-layer-authority.test.mjs` | tests 4 / pass 4 / fail 0 |
| `node --test test/integration/{grep-process-doc-mark,process-doc-default-exclusion,doc-layer-label,doc-injection-authority-slots}.test.mjs` | tests 31 / pass 31 / fail 0 |
| `node --test "test/integration/*.test.mjs"`（全量集成） | tests 241 / pass 241 / fail 0（评审修法前后各跑一次，均绿） |
| `doc_check(mode:"gate")` 七个本轮写过的 `.md` | `DOC-CHECK GATE: PASS` |

实测读数（非断言，记方法以便复跑）：夹具里设计层 8 段短命中、标准层 ∥ 需求层各一份长档时，`docSearch` 上限 5 的候选 = 5 条全 `design`；经 `reservedTable` 成表 = `[standards, requirements, design, design, design]`——CLI 62-1 确实走的是保底那一遍，不是候选本来就有。

本仓实跑：`README.md` 判 `[unlayered]`、`docs/core/design/TOOLS.md` 判 `[design]`。

### 5.6 红侧读数（改前，本会话首次改动之前实测）

- `grepTool.execute({pattern:"doc-layer-authority"}, {cwd:ROOT})`：输出含批档正文、**无**行首层标识、**无** `[process docs:` 报数行。
- `lsTool.execute({path:"docs/core/design"}, …)`：行内**无** `[design]` 标识。
- `readTool.execute({path:"docs/core/design/DOC-SYSTEM.md"}, …)`：首行即 `1\t# 文档系统 …`，**无** `[design]` 行。
- `"docRoot" in loadProjectDeclaration(ROOT)` = **false**；`typeof docLayers` = **undefined**；`typeof docLayerOf` = **undefined**；`typeof reservedTable` = **undefined**。
- 据此 §2.6 四格改前分别必红：格 1 导入即抛（两个导出不存在）、格 2 `blocked` 会含批档正文且无报数行、格 3 `ls`/`tree`/`glob` 默认会给出批档、格 4 旧写法下两条预留行落在名额之外。

### 5.7 审计与评审轮次

- **内部 explore 偏离审计（1 轮）**：1 条偏离 = §5 未写（本轮补上，所指是记录状态不是代码），6 条 lead 已逐条处置；无代码偏离。
- **内部 advisor 代码评审（1 轮）**：VERDICT pass，0 🔴 · 5 🟡 · 2 🔵。处置：发现 1（FTS 单层窗口）、3（`ls` 报数人群）、4（CLI 31 档头失效指针）、5（grep 逐档探测）已改；发现 2（层判定写了两份）留现状并记明理由——§2.2「层的算点只有一处」管的是 `doc_search` 回执那一路，路径型工具面没有回执可读，两处都调同一个 `docLayerOf` 判据；发现 6（`read` 对非文档也给层标识）留现状，设计 §3.1 与 `tool-read.md` 按无条件形写，改它属设计变更；发现 7 = §5 空缺，本轮补。
- **终态**：`clean`（两条评审通道均无未决项，改动后全量集成 241/241 绿）。

### 5.8 落地核对

**落地核对：无**

逐条核过四份设计档的落点句，没有一句因本轮落地而不成立：

- `DOC-SYSTEM.md` §3.1：层标识的三个出场面、`unlayered`、目录行不带层、权威层成员。
- `DOC-SYSTEM.md` §3.2：判据单源、省略即排除、报数两式。
- `TOOLS.md` §7.1：四个参数位、`grep` 前缀后紧随层标识、`ls`/`tree` 名后标识、无 `default` 键、截断前排除、两式逐字文案、`doc_search`/`read` 不带参数。
- `MANIFEST.md` §2.13：两个导出的签名与回执形态、共用一张表、`null` 不出行。
- `AGENT-LOOP.md` §4.2：两路各算上限、缺层至多补一条、成表后截断、保底是下限、注入不取回过程层。

一处**陈述不完备**（不是不成立，登记备查）：`MANIFEST.md` §2.13 的导出表只列 `docLayers` · `docLayerOf`，而工具面的按档记忆封装住在 `tools/process-doc-mark.mjs` 的 `docLayerName`。

接口契约本身未变，故不构成需要改设计的漂移；若后续要把「按档记忆」也纳入契约，那是设计档该补的一行。

## §6 验证与收口（父代理）

**验证与收口**

- 父侧复跑读数（2026-11-19 23:50，命令 `node --test <file>`，工作目录 = 项目根）：批测 `docs/batches/2026-11-19-doc-layer-authority.test.mjs` 4/4；`test/integration/process-doc-default-exclusion.test.mjs`（CLI 60-1/60-2）6/6；`doc-layer-label.test.mjs`（CLI 61-1/61-2）2/2；`doc-injection-authority-slots.test.mjs`（CLI 62-1）1/1。合计 13 用例零失败。
- 落地核对：FR9 层标识、FR10 过程档默认排除、FR13 权威层保底、N5 点名读取四条均在实现中成立。设计档无需改，无「设计被代码推翻」项。
- 越界披露四处：`test/integration/grep-process-doc-mark.test.mjs`、`test/rtm/tooling.md`、`test/rtm/loop.md`、`thincoder-core/prompts/knowledge/tool-read.md`。前两者为既有用例与分册随行为变化同步，后两者为 `read` 层标识与 tree/ls 交互所需。均判正当追加。
- 残留五条，其中四条已归债：#2574 tree 报数、#2575 层判定两份、#2576 FR13 窗口、#2577 read 非文档标识。第五条「本仓无 `docs/core/design/modules/`」是事实陈述，不是债。
- 本批新债 4 条 + #2574 #2575 #2576 #2577。
- D7 清点：角色表与状态行一致；§2 引用与设计节一致；§5 与 §2 无冲突；前批 #2570 已收口；延后批复核 = none；用户档面比对 = none。
- doc-check gate：见收口笔。
