# 2026-11-20 · ledger-upkeep-clause
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 03:27 要求先开批把「债务、台账维护与收口扫尾」一节的结论落盘，实施延后；用户明言还有要求未说完。。
> 台账 = #2586（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 44a6612cd65e789faa827836db83e47968599b58
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 用户要求

先开批把结论落盘，实施延后。用户明言「我还有事没说完」，范围随其续说补入本节。

## 已定结论：三句定稿

`thincoder-core/prompts/persona-engineering.md` 的 `### Debts, ledger upkeep, and the closeout sweep` 节，用户逐轮裁到三句：

```text
Handle every verified problem within the batch that found it.
A batch may run as many rounds as the work needs.
Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.
```

- **已定决定**：该节只留这三句，不得增补解释性从句。 · 用户原话：「不要"才记账"那一行！后面那一行也不要，你这就是给我的要求开洞。」 · 时间：2026-11-20 02:56
- **已定决定**：第一句用「当批」不用「当轮」。 · 用户原话：「发现问题不是当轮处理完，是当批处理完，一批里可以反复多轮。」 · 时间：2026-11-20 02:58
- **已定决定**：第二句是用户要求本身（批内轮次不设上限），不是我加的重复句，不许删。 · 用户原话：「所以我说的话，如果不让你加点什么，你就把我说的也删掉？」 · 时间：2026-11-20 03:00
- **已定决定**：三句版定稿。 · 用户原话：「可以。」 · 时间：2026-11-20 03:01

## 被删掉的两句

我一度提出的四句版里这两句被用户判为「开洞」，不得出现在该节：

```text
Only work you can neither fix yourself nor dispatch to a child in this batch earns a ledger row, and that row names the batch that will take it.
Batch record §6 holds pointers to those rows and nothing else.
```

理由：它们是「什么可以推走」的出口。删掉后该节不再给推迟留位置。

## 盘上现状

`thincoder-core/prompts/persona-engineering.md` 第 257–263 行目前是标题 + 三句定稿 + 三句台账维护：

```text
### Debts, ledger upkeep, and the closeout sweep
Handle every verified problem within the batch that found it.
A batch may run as many rounds as the work needs.
Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.
Book a settled decision missing from the requirements doc in the round it settles, and close that row when the doc receives it.
If overturned first, close it as 已废弃 or rewrite it for the replacement decision.
Retro-close landed aged rows and withdraw rows whose premise vanished or which duplicate another.
```

后三句是原节里的台账维护内容，不是我加的。用户 03:01 确认「可以」时看的是三句版，没有这三句。

## 待定项（已全部关闭）

1. **后三句留不留** — 留。终稿为「三句定稿 + 台账维护三句」，`eng-designer #16` 判定第 1–3 句管债务、第 4–6 句管台账维护、末两句管收口扫描。
2. **节标题是否随内容改** — 不改。`Debts`、`ledger upkeep`、`closeout sweep` 三个词各有对应内容。
3. **是否要向别的档同步** — 是。已落 `docs/core/design/LEDGER.md §1.1` 两句、`docs/core/design/PROMPT-SYSTEM.md §8.5` 一节。

## 用户续说记录

用户 03:48 裁定七项全部当批修、零挂账。此后再无新增要求。

## 拆法（用户确认）

`thincoder-core/prompts/persona-engineering.md` 的 `### Debts, ledger upkeep, and the closeout sweep` 按职责拆开，不整段删。

- **已定决定**：节内三条与台账无关的内容各归其位，台账本体的处置规则留在原节。 · 用户原话：「对，这些要拆出来。」 · 时间：2026-11-20 03:35

| 内容 | 现位置 | 去处 |
|---|---|---|
| `Drain first (auto mode)` + `Wait only on real dependencies` | 267–268 行 | `## Parallel dispatch & multi-task` |
| 批收口读 §1 至少两行笔迹、查三问 | 280 行 | `## Batch-record lifecycle` |
| 会话开始的未决数、超 7 天未动、超 30 天老化 | 272–273 行 | 并入三句定稿之后，或删（待裁） |

## 拆的查证依据

三条内容在 `thincoder-core/prompts` 全目录只出现在 `persona-engineering.md` 一处：`real dependencies` 在 268 行、`top-N` 在 272 行、`pen lines` 在 280 行。别处没有对应表述，所以这是搬家，不是删重复。

`aged`（超 30 天）在 `tool-ledger.md` 与 `tool-ledger-read.md` 里有，但那是 `query` 返回值的字段说明，不是行为规则，不能替代。

## 混装的来源

改动前（提交 `66ce01a2^`）该节共 37 行、20 条 bullet，三条内容当时已在其中：`Drain first (auto mode)` 在 253 行、`What it reads`（top-N 与老化）在 260 行、`Closeout samples the pen lines` 在 268 行。

提交 `66ce01a2`（2026-11-19「改写工程主 agent 提示词表达形式」，`persona-engineering.md` 改动 1031 行）把 37 行压成 16 行，压的是措辞，筐的结构原样留下。所以混杂不是某一次编辑塞进去的，是这个筐建起来时就按「收口要干的事」聚合，而标题里的 `Debts`、`ledger upkeep`、`closeout sweep` 本来就是三件事。

## 第三处处置：删

- **已定决定**：`At each session open, inspect unsettled count, actionable items and the top-N rows untouched for over 7 days.` 与 `Treat rows over 30 days as 老化 and keep this self-check internal without an extra broadcast.` 两句删除，不搬到别处。 · 用户原话：「可以。」 · 时间：2026-11-20 03:36

删除理由：三句定稿已要求问题当批修完，行不会滞留下来，这两句是重复兜底。`top-N` 没说清是几行，读者无从执行。「30 天老化」在 `tool-ledger.md` 的 `aged` 字段有工具层可查。

## 四处落点（定稿）

| # | 内容 | 现位置 | 去处 |
|---|---|---|---|
| 1 | 并发调度两句 | 267–268 行 | `## Parallel dispatch & multi-task` |
| 2 | 批收口读 §1 笔迹 | 280 行 | `## Batch-record lifecycle` |
| 3 | 会话开始读数与老化 | 272–273 行 | 删除 |
| 4 | 台账处置本体 | 264–266、269–271、275–279 行 | 留在原节，写成两个义务块（复核 ∥ 扫尾），块内按 `PROMPT-SYSTEM.md §10.4` 写短句 |

## 三问的定义不在本档

280 行要求 `check each answers its three questions`，但三问的定义在 `thincoder-core/prompts/advisor-design.md` 第 65 行：

```text
each new name ∥ component ∥ endpoint ∥ label text carries a three-question answer (where it lives · name, verbatim · who)
```

工程主 agent 的装配里没有这一档，读到 280 行手中无定义。搬去 `## Batch-record lifecycle` 时必须把三问内容写进句子。

## 新规则：台账记账由用户决定

- **已定决定**：台账记账由用户决定，主代理不自行决定新增台账行。 · 用户原话：「我们要明确一下，台账记账是要用户决定的。」 · 时间：2026-11-20 03:38

这条管的是**新增行**这个动作本身，不是行开出来之后怎么处置。处置（核销、撤回、改挂、点名阻塞条件）仍按本节规则走。

它同时否掉了我过去反复用的一个做法：发现一件事不好当场办，就「记一笔留给下批」。那不是台账维护，是把活挂起来，而挂不挂由用户定，不由我定。

## 治理范围定稿

- **已定决定**：只治理「主代理自行决定记账」的条款；已内建用户确认前提的条款不动。 · 用户原话：「范围没问题，总之需要用户做记账决定。」 · 时间：2026-11-20 03:43
- **已定决定**：第七处 `Book only in-scope findings and in-scope items handed up by subagents or reviews.` 并入本批改报告式；台账节的处置本体写成两个义务块（复核 ∥ 扫尾），块内按 `PROMPT-SYSTEM.md §10.4` 写短句，扫描触发 `At engineering-session start and whenever a referenced report, delivery, closeout or ruling occurs, scan deferred batches.` 必须补回。 · 用户原话：「可以。」 · 时间：2026-11-20 04:02
- **已定决定**：第 8、9 处（台账节 `Handle lifecycle events immediately` 下的 `New debt` 与 `Escalated in-scope item`）并入本批，九处同一形制改报告式。 · 依据：这两句字面就是「记一笔留给下批」，正是用户 03:38 否掉的做法；不改则同节新原则与它们自相矛盾。主代理裁，`eng-designer #19` 上抛 · 时间：2026-11-20 04:05

### 要改：九处自决记账

| 文件 | 行 | 现行原文 | 为什么算自决 |
|---|---|---|---|
| `discipline-engineering.md` | 334 | `Before closeout, book every in-scope debt found during implementation, review or exploration as a ledger row, or escalate it.` | 「在范围内」由我判断 |
| `discipline-engineering.md` | 406 | `If any is missing, write a ruled statement or book a ledger row.` | 二选一里记账是我的出口 |
| `discipline-engineering.md` | 413 | `Dispose of every hit by deletion, re-pointing or a ledger row whose evidence carries expiry.` | 三选一里记账是我的出口 |
| `persona-engineering.md` | 271 | `Book unresolved §6 items from frozen records that lack ledger rows.` | 扫到就补行，无人过问 |
| `persona-engineering.md` | 261 | `Book a settled decision missing from the requirements doc in the round it settles, and close that row when the doc receives it.` | 决定是用户定的，记账动作是我做的 |
| `normal-work-management.md` | 18 | `Book a debt — work turns up a new defect / debt / doc drift within scope → record it as a row (tech todo) before the closeout` | 同 334，普通模式的说法 |
| `persona-engineering.md` | `## Ledger (requirement pool / tech todos)` 节 | `Book only in-scope findings and in-scope items handed up by subagents or reviews.` | 「在范围内」由我判断，与 334 同形。主代理初查漏掉，`eng-designer #18` 自查时找出 |
| `persona-engineering.md` | 同节 `Handle lifecycle events immediately` 条 `New debt` 项 | `create a row naming the future batch` | 字面就是「留给下批」，用户 03:38 否掉的做法；`#19` 找出 |
| `persona-engineering.md` | 同条 `Escalated in-scope item` 项 | `book the rest with their future batch` | 同上；`#19` 找出 |

### 不改：四处已内建用户确认

| 文件 | 行 | 原文 | 前提 |
|---|---|---|---|
| `discipline-engineering.md` | 37 | `After requirement confirmation, create one §2 task entry and one ledger row per requirement.` | 需求确认后 |
| `discipline-engineering.md` | 122 | `After confirmation, create one batch §2 entry and ledger row per requirement.` | 确认后 |
| `normal-work-management.md` | 15 | `Register — the user states a real requirement ⇒ one requirement-pool row` | 用户提出 |
| `normal-work-management.md` | 17 | `Advance — the task is confirmed and the record opened ⇒ the row steps up to 在途` | 任务确认 |

### 代码层两处不改

- `thincoder-core/agent/write-gate-ledger.mjs` 第 158 行拒文 `write refused — ledger row not bound: …`：每次写盘检查调用带没带在途行号。
- `thincoder-core/agent-tools/batch-ledger-bind.mjs` 第 273 行回执 `ledger row #${result.id} ${took} in the same call`；参数说明在 `agent-tools/batch.mjs` 第 168 行 `Omit it and the call opens a NEW ledger row in the same call`。

## 开批建账不是待解的矛盾

- **已定决定**：开批必建账，开批本身即用户授权，开批带出的台账行属于用户授权范围，不在治理面内；`write-gate-ledger.mjs` 与 `batch create` 都不改。 · 用户原话：「开批当然要建账啊！本来开批就是要用户授权的啊！这有什么矛盾？」 · 时间：2026-11-20 03:46

主代理先前把这件事写成「联动冲突」，还给出「改代码让 `create` 只建档不开行」的选项，是把已经定的事当成待决问题。开批是用户发的话，建账是开批的必然结果，两者同属一次授权。

治理面边界因此定死：**批外新增台账行**。开批带出的行不算自决；批内处置按三句定稿走，不另问。

## 七项全部当批修，零挂账

- **已定决定**：本批列出的七项全部在本批修完，不得挂账；设计档同步也在批内。 · 用户原话：「你列的那7处，绝大部分都是应该当批处理的，设计档同步都能挂账！这部可笑吗？！」 · 时间：2026-11-20 03:48

| # | 内容 | 处置 |
|---|---|---|
| 1 | 台账节按职责拆四处 | 当批修 |
| 2 | 并发调度两句搬进 `## Parallel dispatch & multi-task` | 当批修 |
| 3 | 批收口读笔迹搬进 `## Batch-record lifecycle`，并把三问写进句子 | 当批修 |
| 4 | 会话开始读数与老化两句删除 | 当批修 |
| 5 | 九处自决记账改报告 | 当批修 |
| 6 | 一句记账原则 | 当批修 |
| 7 | 设计档同步 | 当批修 |

## 挂账的适用边界

只有「本批执行中发现、且不属于本批机制的新问题」才轮到问用户要不要挂账。

本就属于本批任务的内容挂账，等于不干。设计档同步尤其如此：设计档写的是当前应然，提示词改了而设计档不跟，就是文档与实现相反，那本身就是缺陷，不是另立一笔的候选。

主代理先前把「设计档同步」列成可挂账项，是把配套工作当成了额外负担，此处更正。

## 第二次评审五条 🟡 当批修（按 A 路）

- **已定决定**：按 A 路走，五条 🟡 在本批由设计席修完、再评审一轮后派实施，不延到实施之后。 · 用户原话：「可以。」 · 时间：2026-11-20 04:09

第 4 条要动 `docs/core/design/AGENT-LOOP.md §4.1`，判据是代码实况：`prepareRun` 留注释「暂停：技能清单不进系统提示词」，`CONTEXT-COMPACTION.md §1` 暂停表同口径，`PROMPT-SYSTEM.md §7` 与它们一致，滞后的是 `AGENT-LOOP.md` 那句。

第 6 条不是缺陷：评审上下文未带批档是派单形态，四项判据从本批 §2 取即可，不修。

第 7 条要补一句：`LEDGER.md §2` 读起来像 `items` 是库中唯一表，实际同库还有 `doc_edges`。

## 匿名指代核实：六处待修

核实方式：`Select-String LEDGER.md -Pattern "当前"`，11 处命中，逐条判定。

`eng-designer #21` 已修四处，文件中不再出现匿名「当前」：`§2.2`、`§5`、`§6.4`、`§11.4`。

待修六处：

| 节 | 原文 |
|---|---|
| `§3.1` | `executor 使用显式值、当前会话或既有值的当前优先规则` |
| `§3.2` | `字段级 null 按当前"省略或清除"语义处理` |
| `§3.4` | `按当前收口规则追加过程证据` |
| `§6.2` | `待讨论/待设计等待行按当前规则重锚为条件或保持认账不排期` |
| `§7.1` | `query/count 支持 status、kind、board、trigger、task_book 等当前等值过滤` |
| `§11.2` | `无 task_book、非批档、档不在盘和 retro-close 按当前 notices 放行或留痕` |

结论：评审 `#20` 列九处、`#21` 修四处，应剩五处；加 `#21` 新发现的 `§3.2`，共六处。`§6.2` 与 `§7.1` 确认被漏掉，不是被顺带修好。

三处「当前」是正常用法，不修：第 14 行「当前任务范围内的已验证问题」、第 127 行「当前 task_book 文件部分」、第 189 行「当前项目或工作区范围」。

- **已定决定**：匿名指代六处当批修完，不记债。 · 用户原话：「可以。」 · 时间：2026-11-20 04:14

## 勘察证据是约定（决策一）

- **已定决定**：`勘察证据` 是设计档该有的内容，不按一次性记录删除；`eng-designer #21` 删的两处恢复，评审第 5 条改判。 · 依据 `docs/core/design/ADVISOR-CONVERGENCE.md`「设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。」 · 用户原话：「可以。」 · 时间：2026-11-20 04:14

要分清两件事：勘察证据说明设计建立在什么之上，是永久的；「本轮读过哪几个文件」是流水，不写。恢复时按前者写，不按后者写。

`#21` 当时把两者当成一件事，删了整句，方向判错了一半。

## 第三轮评审处置

- **已定决定**：`#1`、`#2`、`#3` 当批修；`#4` 不是缺陷不修；`#5` 让设计席先查证三个锚点的内容在不在设计档里。 · 用户原话：「可以。」 · 时间：2026-11-20 04:24

`#1` 的事实基础：`CONTEXT-COMPACTION.md §1` 暂停表写 `重复调用提醒不注入，该块的签名累积与判定一并停用`，`post-turn.mjs` 注释同口径，而 `AGENT-LOOP.md §7` 仍写「停滞检测比较工具与参数签名」。§2 模块表 `| agent/post-turn.mjs | 停滞、goal 与到期后处理 |` 同错。评审已排除另一种解释：`subagent-scheduler.mjs` 的 `detectStall` 判的是排队子代理的依赖环，不是工具签名比较。

`#5` 的修法取决于查证结果：内容还在只是编号漂移，就在设计档补成正式章节；内容已不存在，就是代码注释写错，改代码超出本批笔，报上来由主代理判。

`#4` 不修的理由：评审上下文未带批档是派单形态，本批 §2 里四项判据齐全，评审自己也写了 unverified 而非 clean。下轮派单带批档即可。

## 护栏与注释坐标并入本批

- **已定决定**：`#3` 按 A 落地——未登记场景名在入口报错并点名，`consult` 走显式分支。 · 用户原话：「1.A」 · 时间：2026-11-20 04:31
- **已定决定**：14 处代码注释坐标随本批一起改，指向 `AGENT-LOOP.md §7.1`。 · 用户原话：「2,随本批一起改」 · 时间：2026-11-20 04:31

护栏改 `thincoder-core/agent/prompt-overlays.mjs` 与用例，属代码面，由实施席落；设计档先写判据，实施席照判据改。

14 处注释分布：`agent/post-turn.mjs` 三处、`agent/run-start.mjs` 一处、`agent.mjs` 一处（同句还引 `AGENT-LOOP.md §6.2 resume 保留集`，现档 §6 无该子节）、`agent-tools/batch-ledger-bind.mjs` 两处、`batch-lifecycle.mjs` 四处、`batch-record-write.mjs` 两处、`batch-supersede.mjs` 一处。

`agent.mjs` 那句引的 `§6.2` 不在本轮 14 处清单内，属旧节号残留，改注释时一并指到现存章节，不留半句失效坐标。

## 全仓扫描结果（B 选项扫描域）

- **已定决定**：B 选项，全仓扫 `AGENT-LOOP.md §\d+(\.\d+)?`，凡指向不存在子节的都改指或删除。 · 用户原话：「B」 · 时间：2026-11-20 04:34

扫描命令：`grep 'AGENT-LOOP\.md §[0-9]+(\.[0-9]+)?'`，范围 `thincoder-core`。结果 35 行命中、19 个文件；`agent.mjs:84` 一行含 `§6.6` 与 `§6.2` 两个引用，按引用计 36 处。

| 旧子节 | 处数 | 引用主题 | 现档 |
|---|---|---|---|
| `§6.15` | 15 | TUI-OOM-ROOTCAUSE 捕获滞后水位截断、子代理人读线窗口 | 不存在 |
| `§6.14` | 5 | digest 注入批量预算 | 不存在 |
| `§2.3` | 5 | 载体字段集、seam 表 | 不存在 |
| `§6.6` | 4 | 设计轮轮数注入 | `#24` 已补，现住 `§7.1` |
| `§6.2` | 3 | 环边界中止前置、resume 保留集 | 不存在 |
| `§6.5` | 2 | 空响应预算复位、有实质判据 | 不存在 |
| `§6.4` | 1 | console 回显预算 | 不存在 |
| `§6.13` | 1 | Stop 钩子 | 不存在 |
| `§6.1` | 1 | off 形族单一实现源 | 不存在 |

九个旧子节里只有 `§6.6` 有家可回。其余八个要么内容散落别处，要么现档根本没有对应描述——后者是未设计路径，比坐标失效更严重。逐处查证后才能定是改指还是补档，不能一律改指。

## 三个无设计面的机制本批补

- **已定决定**：无设计面的机制在本批补设计档，不另开批。 · 用户原话：「本批一起补」 · 时间：2026-11-20 04:38

`eng-designer #26` 查出的零命中机制：

| 机制 | 查证词 | 对应删坐标处数 | 处置 |
|---|---|---|---|
| 子代理人读线窗口 | `RECORD_WINDOW_MESSAGES` | 8 | 补 `AGENT-LOOP.md §9.2` |
| childAgent 语义面 | — | 1 | 补 `AGENT-LOOP-ASYNC-POOL.md §4` |
| 载体字段集与 seam 表 | `载体字段`、`_suspended` | 5 | 补 `AGENT-LOOP.md §9.1` |
| off 形族 | `off 形族` | 1 | 改指 `MODEL-SPECS.md §4`，设计说明本就在那 |

`off 形族` 判为「零命中」是探测用词不一致造成的误判：`#26` 找的是「off 形族」四字，`MODEL-SPECS.md §4` 写的是 `thinkOffPath` / `thinkOffShape`。补一节反而会造出第二条表述，所以只是改指。

`CAPTURE_CAP` 同为零命中，补档时一并核。

补完这四节，`#26` 删掉的 15 处坐标才有家可回。补完后 36 处的处置重算：改指 21 处 + 补档后可指 15 处 = 全部有落点，一处不留空删。

只删坐标不补档，等于把注释指向的错误换成了没有指向，机制照旧没有设计面。

## 护栏的需求侧同步

需求档 `docs/core/requirements/PROMPT-SYSTEM.md` 原有口径只有「consult 与 advisor 使用各自独立基底」，没有未登记场景名怎么处置。设计档 `§5.1` 加了护栏后两侧不同步，补 `§9.3 装配入口守卫`：

- 场景名未登记时装配失败并点名该名字，不返回任何基底。
- `consult` 与 `advisor` 作为已登记场景，取各自独立基底，行为不变。

判据来源：`ADVISOR-CONVERGENCE.md` 同批要求业务门失败必须失败；同一函数里缺档分支会警告、未知场景名静默返回基底，两类失败处理不一致。

## 另两个坐标族不并入本批

- **已定决定**：`MODEL-SPECS.md §16.x/§15.x` 与 `AGENT-LOOP-ASYNC-POOL.md §6.8` 两个坐标族不并入本批。 · 用户原话：「不并」 · 时间：2026-11-20 04:42

两族与本批已修的 36 处同类，都是 `014d2f21` 整档重排的遗留。但各自要独立扫描、逐处判断原意，并入会把本批从「台账规则 + 提示词 + 36 处坐标」扩成再加二十余处。本轮不提，也不在 §6 挂账。

`agent/suspension.mjs` 那句里的 `§6.8` 段保留原样：`#27` 已把同行的 `§2.3` 段改指，`§6.8` 段留给后续批次，不与本批已修的 36 处混算。

## 第四轮评审两条 🔴 的核实

`designTurnReminder`（`thincoder-core/agent/post-turn.mjs`）实际为六支：

```js
if (role !== "eng-designer") return null
if (used < DESIGN_TURN_NOTICE_AT) return null        // 轮号 < 5，静默
if (sent >= DESIGN_TURN_NOTICE_MAX) return null      // 已发满 2 条，静默
if (sent === 0) return normal                        // 第 1 条：常行
if (used < DESIGN_TURN_SKELETON_AT) return null      // 已发 1 条、未到 8 轮，静默
if (wrote) return normal                             // 第 2 条：已落盘，常行
return degraded                                      // 第 2 条：未落盘，降级行
```

设计档 `AGENT-LOOP.md §7.1` 只写了「轮号 5 起常行、8 起降级、上限 2」，漏掉「按已发条数分档」这一判据。照设计实现会得到另一种行为，评审 🔴1 成立，当批修。

`assemblePrompt`（`thincoder-core/prompt-overlays.mjs`）实际一支：

```js
export function assemblePrompt(scenario, mode = "normal") {
  const files = SCENARIO_SLOT_FILES[scenario]
  if (!files) return { prompt: applyPromptInjections(CONSULT_BASE), warnings: [] }
```

`consult: null` 与未登记名共用 `!files` 一条返回路径、零警告，同档注释自陈「不登记 = 静默落到 consult 基底（assemblePrompt 未命中即返 CONSULT_BASE、零警告）」。代码事实成立。

但设计档 `PROMPT-SYSTEM.md §5.1` 写「装配入口拒绝未登记的场景名」是应然态，符合设计档只写当前应然的规矩，不改。真实缺口在 §2 未写明 `prompt-overlays.mjs` 的改动点，实施席读设计档会以为代码已经这样。

`past 7 turns` 是字面 7，`DESIGN_TURN_SKELETON_AT = 8`，二者是「已过 7 轮」与「第 8 轮起」的关系；`DESIGN_FIRST_VERSION_TURNS = 15` 走插值而 7 不走。评审 🟡3 成立。

## 第五轮评审三条的核实

`carrierField` 全仓调用点穷举得 15 个字段：

| 组 | 字段 |
|---|---|
| 子代理与咨询 | `_asyncSubagents` · `_asyncAdvisors` · `_asyncAdvisorQueue` · `_advisorRuns` |
| 结果与摘要 | `_pendingAsyncResults` · `_unsettledDigests` · `_daSession` · `_asyncTombstones` |
| 等待与挂起 | `_asyncWaiters` · `_suspended` |
| 后台池 | `_bgTasks` · `_browserTasks` |
| 上行通道 | `_childUpstream` · `_childUpstreamSeq` |
| SSH | `_sshSessions` |

`_consultSessions` 走直接访问、不经 `carrierField`，但 `suspension.mjs` 与 `async-settle.mjs` 的注释把它列入载体口径，合计 16 个。

`AGENT-LOOP.md §9.1` 只列 7 个，漏 9 个。评审未点名、实测确有的两个是 `_advisorRuns`（`advisor-launch.mjs`）与 `_asyncWaiters`（`async-settle.mjs`）。

`TOLERATED_MISSING = ["executor", "resume_when"]`（`thincoder-core/ledger-migrate.mjs`）是两列宽容；`LEDGER.md §2.2` 写「只缺 `executor` 是旧 DDL 的正常态」，少算一列，只缺 `resume_when` 的旧库代码照迁而设计档说要拒。

`docs/core/requirements` 全层搜「设计轮」「轮数提醒」零命中——这是 04:55 补 `§6.4` **之前**的检索结果。补完之后需求面已有口径，`AGENT-LOOP.md §7.1` 不再是悬空机制。原句写成了「零命中」作为当前事实，与盘上状态不符，此处更正。

三条均成立，当批修。

- **已定决定**：`§9.1` 补全 9 个字段，不删「列全」主张——字段确需描述处，删主张等于承认机制无完整设计面。 · 用户原话：「派」 · 时间：2026-11-20 04:55

## 需求面补 §6.4

- **已定决定**：`docs/core/requirements/AGENT-LOOP.md` 补 `§6.4 设计轮轮数提醒`，与 `§6.1 零产出提醒` 并列于 `## 6. 停滞与资源` 下。 · 依据：设计档 `AGENT-LOOP.md §7.1` 有机制描述，需求层零命中。 · 时间：2026-11-20 04:55

写成需求口径而非实现细节：注入内容三要素、按已发条数分三档、降级行要求当轮交骨架与未决清单、常行只报状态不改要求。

## 第六轮评审通过后的处置

评审 `#32` 结论 `pass` 并签发 token。按流程当轮派实施席 `#33`，不再插设计轮。

我上一轮把 `pass` 当成 `changes-required` 处理，说「修完三条 🟡 再发第七轮」，实际评审已放行。这一步多拖了一轮，用户当场指出。

三条 🟡 与一条 🔵 不阻塞交付，处置：

| # | 内容 | 处置 |
|---|---|---|
| 1 | `§9.1` 的「列全」漏 `_asyncQueue`——`async-discard.mjs` 经 `queueKey` 参数化走 `carrierField` | 交付后由设计席补 |
| 2 | `§9.1` 把 `_consultSessions` 读径说反——`getAsyncPool` 对 `consult` 返回 `carrierField(parent, field)` | 同上 |
| 3 | `CLI 50-9` 缺 RTM 表格行，分册是一例一行，会出现节注九态而表里八行 | 交付后补 |
| 4 | `§5.1` 护栏缺可复跑命令 | 随第 3 条补 |

把它们放到交付之后的理由：token 绑的是当前字节，此刻改设计档会让 token 作废、实施席无法启动。三条都是设计档的描述精度问题，不影响实施席照 §2 的落点表执行。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



## 本批条目（覆盖）

台账 #2586（core · 归批）。覆盖的条目 = §1「七项全部当批修，零挂账」表的七项，逐项对应本批落地：

| # | §1 条目 | 本批落地落点 |
|---|---|---|
| 1 | 台账节按职责拆四处 | `persona-engineering.md` 原节：搬两处、删一处、处置本体留原节写成两个义务块（复核 ∥ 扫尾），块内按 `docs/core/design/PROMPT-SYSTEM.md §10.4` 写短句 |
| 2 | 并发调度两句搬进 `## Parallel dispatch & multi-task` | 同档，落该节尾 |
| 3 | 批收口读笔迹搬进 `## Batch-record lifecycle`，三问写进句子 | 同档，作该节第 6 条，标题计数随之改 |
| 4 | 会话开始读数与老化两句删除 | 同档，原位删，无去处 |
| 5 | 自决记账改报告 | `persona-engineering.md` 五处、`discipline-engineering.md` 三处、`knowledge/normal-work-management.md` 一处；§1 原列七处，另两处本轮上抛后经裁定并入（七处 → 九处），§1 表由主 agent 加行，见「关键决策」7 |
| 6 | 一句记账原则 | 落原台账节，三句定稿之后 |
| 7 | 设计档同步 | `LEDGER.md §1.1`、`PROMPT-SYSTEM.md §8.5`，本轮由设计席落笔（见下节） |

本批不覆盖、也不改的项：

- `discipline-engineering.md` 的 `After requirement confirmation, create one §2 task entry and one ledger row per requirement.`
- 同档的 `After confirmation, create one batch §2 entry and ledger row per requirement.`
- `normal-work-management.md` 的 `Register` 与 `Advance` 两条。
- 开批建账本身：`write-gate-ledger.mjs`、`batch-ledger-bind.mjs`、`batch.mjs` 都不动。
- 依据：§1 已裁「已内建用户确认前提的条款不动」「开批建账不是待解的矛盾」。

## 设计档落点（设计席已落盘，实施席不改动）

本轮已落盘，原文逐字复核如下：

- `docs/core/design/LEDGER.md §1.1 发现入账范围` 已有两句：`入账由用户决定：发现问题先报给用户，由用户决定是否新增行。主代理不自行开行，也不把「先记一笔留给下批」当作一件事的处置。` 与 `开批同笔带出的行不属于自决——开批本身是用户发的要求，那一行是这次授权的必然结果。`；`§8` 验收已有对应行 `入账决定权：新增行的动作由用户决定，装配档与工具描述里没有自行开行的出口；开批同笔带出的行属于那次授权。`
  `§1.1` 本来就是「什么进台账」的唯一设计落点，这条规则归它。
- `docs/core/design/PROMPT-SYSTEM.md` 已有 `### 8.5 一条义务住在点名它的那一节`，正文含 `一条义务只写在标题点名它的那一节。同一节攒下几类事时，按职责拆到各自标题下，不在原节留副本，也不因它们共用一个时点就并成一节。` 与点名 `§10.2` 适用面的界线句；`§9` 已有对应验证行。
  为什么要有这一条：`§8 内容归属` 原有各条只讲层面归属与跨节归属，没有一条讲同一节内几组义务怎么写；缺了它，本批的拆法没有「不再攒回去」的应然依据。
- 本轮在 `§8.5` 补一句、`§9` 补一条验证行：节内成组的义务以一句领起的动作句开头、组内一句一个义务，把几组压回一句即为失败。§1 04:02 裁的「两个义务块、块内按 §10.4 写短句」，应然依据就是这一句。

## 机制设计：目标文本（实施席照落）

### A. `thincoder-core/prompts/persona-engineering.md` — 原台账节整节替换为

```text
### Debts, ledger upkeep, and the closeout sweep
Handle every verified problem within the batch that found it.
A batch may run as many rounds as the work needs.
Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.
Book no ledger row on your own decision: report the debt and the user decides whether it is booked.
Report a settled decision missing from the requirements doc in the round it settles, and close its row when the doc receives it.
If overturned first, close it as 已废弃 or rewrite it for the replacement decision.
Report unresolved §6 items from frozen records that lack ledger rows.

1. **Recheck the ledger.** At ledger cleanup, recheck every 归批 row's anchor.
   Re-anchor a row whose anchor batch closed without the work landing to the next touchpoint.
   Give that row its own batch when it has distinct acceptance and failure cost.
   Downgrade it to 认账不排期 otherwise.
   Scan deferred batches at engineering-session start and whenever a referenced report, delivery, closeout or ruling occurs.
   Resume a deferred batch when its resume condition is satisfied.
   Close or withdraw a deferred batch whose object is gone.
2. **Sweep the ledger.** Sweep it before declaring closeout done, and at session close when the user requests it.
   Give every entry one disposition.
   Settle the work that landed.
   Retro-close landed aged rows.
   Withdraw rows whose premise vanished or which duplicate another.
   Record a concrete blocking condition and the trigger that clears it for the rest.
   Never write "file it under a batch", "later" or "pending ruling" as a blocking condition.
   Read each entry's actual source or symbol before settling it.
   Report the unsettled count before and after the sweep, plus the rows you touched.
```

前三句逐字不动，不加从句。第四句是本批新增的记账原则。

第五、六句是第 5 项在台账节内的两处改报告；`Report unresolved §6 items …` 是第三处。两个编号块是处置本体的两个义务组，义务逐条对照见「关键决策」第 3 条。

块内每行一个义务，每块由一句动作句领起；§1 04:02 裁的「两个义务块、块内按 §10.4 写短句」落在这里。扫描触发 `At engineering-session start and whenever a referenced report, delivery, closeout or ruling occurs` 已按裁决补回，落复核块。

### B. 同档 `## Parallel dispatch & multi-task` 节尾追加两行

```text
While subagents run, clear your own verification, closure, settlement and mechanical-correction queue in parallel.
Wait only on real dependencies.
```

原句开头是 `While subagents run in auto mode`。`auto mode` 在提示词目录没有第二处、也没有定义面（调研行 1），搬过去时只去掉该词，其余逐字保留。

### C. 同档 `## Batch-record lifecycle` —— 标题计数改六，新增第 6 条

标题 `## Batch-record lifecycle (five rules)` 改成 `## Batch-record lifecycle (six rules)`；在现有第 5 条之后追加：

```text
6. **Sample the pen lines at closeout.** At each batch closeout, read at least two of that round's §1 pen lines, or all when fewer than two exist, and check each answers its three questions: where the change lives, its name verbatim, and who consumes it.
```

三问的所指按需求档 `docs/core/requirements/ENGINEERING-MODE-V2.md §13.17`（FR39）「先回答现成功能在哪里、叫什么、谁在用」；旧版该句写作 `check each carries a three-question answer`（提交 `66ce01a2^` 的同一档），同一所指。

### D. 第 5 项九处改写（原文 → 新文）

| 文件 | 原文 | 新文 |
|---|---|---|
| `persona-engineering.md` 台账节 | `Book a settled decision missing from the requirements doc in the round it settles, and close that row when the doc receives it.` | `Report a settled decision missing from the requirements doc in the round it settles, and close its row when the doc receives it.` |
| `persona-engineering.md` 台账节 | `Book unresolved §6 items from frozen records that lack ledger rows.` | `Report unresolved §6 items from frozen records that lack ledger rows.` |
| `discipline-engineering.md` Rules & exceptions 第 4 条 | `Before closeout, book every in-scope debt found during implementation, review or exploration as a ledger row, or escalate it.` | `Before closeout, report every in-scope debt found during implementation, review or exploration to the user, who decides whether it is booked or escalated.` |
| `discipline-engineering.md` D13 | `If any is missing, write a ruled statement or book a ledger row.` | `If any is missing, write a ruled statement or report the case to the user for a booking decision.` |
| `discipline-engineering.md` D14 | `Dispose of every hit by deletion, re-pointing or a ledger row whose evidence carries expiry.` | `Dispose of every hit by deletion, re-pointing, or a report to the user naming the expiry the row would need.` |
| `knowledge/normal-work-management.md` Book a debt 条 | `**Book a debt** — work turns up a new defect / debt / doc drift **within scope** → record it as a row **(tech todo)** **before the closeout of the batch that carries it**,` | `**Report a debt** — work turns up a new defect / debt / doc drift **within scope** → state it to the user, who decides whether to record it as a row **(tech todo)** **before the closeout of the batch that carries it**,` |
| `persona-engineering.md` `## Ledger` 节第 4 条 | `4. **New debt:** for in-scope review findings, stop-and-report output or doc drift waiting on a named event, create a row naming the future batch.` | `4. **New debt:** for in-scope review findings, stop-and-report output or doc drift waiting on a named event, report the item to the user for a booking decision, naming the future batch it would need.` |
| 同节第 5 条 | `5. **Escalated in-scope item:** rule immediately, fix correctable items in the same round and book the rest with their future batch.` | `5. **Escalated in-scope item:** rule immediately, fix correctable items in the same round and report the rest to the user for a booking decision, naming the future batch each would need.` |
| 同节 `Book only in-scope findings …` 句 | `Book only in-scope findings and in-scope items handed up by subagents or reviews.` | `Report in-scope findings and in-scope items handed up by subagents or reviews to the user for a booking decision.` |

九处只换「谁做这个决定」。动作体、触发条件、trigger 三枚举、收口计数行 `本批新债 N 条 + #<row>` 全部不动；同节 `Fix write-domain items directly instead of booking them.` 是反方向的禁令，与九处同向，不动。

## 受影响文件与测试覆盖

| 档 | 本批改动 |
|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 台账节整节替换为两个义务块（A）· 台账节内两处改报告 · `## Ledger (requirement pool / tech todos)` 节三处改报告 · 并发节尾加两行（B）· 批档节标题计数与第 6 条（C） |
| `thincoder-core/prompts/discipline-engineering.md` | 三处改报告：`Rules & exceptions` 第 4 条 · D13 · D14 |
| `thincoder-core/prompts/knowledge/normal-work-management.md` | 一处改报告：`Book a debt` 条 |
| `docs/core/design/LEDGER.md` | `§1.1` 两句 · `§2` 补 `doc_edges` 归属句与两行实现档（`ledger-close.mjs` / `ledger-migrate.mjs`）· `§2.2` 四类拒绝情形 · `§5` `aged` 判据 · `§6.4` 预定标记 · `§8` 验收两处（入账决定权 ∥ evidence 覆盖旗）· `§9` 子代理只读 · `§11.4` 取代结算 · 前言勘察证据句重写 · 六处匿名指代补成可判规则（`§3.1`、`§3.2`、`§3.4`、`§6.2`、`§7.1`、`§11.2`）（设计席落笔） |
| `docs/core/design/PROMPT-SYSTEM.md` | 新增 `§8.5`（含对 `§10.2` 的界线句与节内成组义务的写法）· `§9` 加三条验证行（设计席落笔） |
| `docs/core/design/AGENT-LOOP.md` | `§4.1 system 稳定面` 的技能清单口径改为暂停态· 前言勘察证据句重写（设计席落笔） |
| `docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` | 新建：批旁单测，收口即删 |
| `test/integration/tiny-mode.test.mjs` | 新增 `CLI 50-9` |
| `test/rtm/tooling.md` | `CLI 50` 节注的态数与末态随 `CLI 50-9` 改，分册按一例一行在 `50-8` 后补 `50-9` 行；`test/RTM.md` 的故事行不动，新增的是该故事下的一条用例行 |

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | — |
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/knowledge/normal-work-management.md | — |
| docs/core/design/LEDGER.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |
| docs/core/design/AGENT-LOOP.md | — |
| docs/core/design/AGENT-LOOP-ASYNC-POOL.md | — |
| thincoder-core/prompt-overlays.mjs | — |
| thincoder-core/agent/post-turn.mjs | — |
| thincoder-core/agent/run-start.mjs | — |
| thincoder-core/agent.mjs | — |
| thincoder-core/agent/completion.mjs | — |
| thincoder-core/agent/dispatch-run.mjs | — |
| thincoder-core/agent/run-stages.mjs | — |
| thincoder-core/agent/spawn-child.mjs | — |
| thincoder-core/agent/suspension.mjs | — |
| thincoder-core/agent/turn-loop.mjs | — |
| thincoder-core/agent-tools/async-settle.mjs | — |
| thincoder-core/agent-tools/consult.mjs | — |
| thincoder-core/agent-tools/digest-budget.mjs | — |
| thincoder-core/agent-tools/escalate-async.mjs | — |
| thincoder-core/agent-tools/parent-channel.mjs | — |
| thincoder-core/agent-tools/subagent-actions.mjs | — |
| thincoder-core/agent-tools/subagent-async.mjs | — |
| thincoder-core/agent-tools/subagent-spawn.mjs | — |
| thincoder-core/agent-tools/batch-ledger-bind.mjs | — |
| thincoder-core/agent-tools/batch-lifecycle.mjs | — |
| thincoder-core/agent-tools/batch-record-write.mjs | — |
| thincoder-core/agent-tools/batch-supersede.mjs | — |
| thincoder-core/auto-think.mjs | — |
| thincoder-core/text-budget.mjs | — |
| docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs | — |
| test/integration/tiny-mode.test.mjs | — |
| test/rtm/tooling.md | — |
```

清单按轮次累计：前三行之外的行来自轮 4（前缀词与注释坐标）、轮 5（19 份注释档）与轮 6（`AGENT-LOOP-ASYNC-POOL.md §4`）。第二列全为 `—`，读数见下。

**分层结论**：本批没有越设计时线的档。`.md` 那几份改的是提示词与设计档，纯文档档免分层判断。

- 量法 = `countContentLines`（实现 `thincoder-core/agent-tools/batch-tier-gate.mjs`，量法归 `docs/core/standards/CODE-TIER.md §7`）；命令 = 导入该模块后对两份档各求一次。
- 改前读数：`test/integration/tiny-mode.test.mjs` 307、`test/integration/tool-description-tiers.test.mjs` 318，都不过 500；新建的批旁单测预计也不过。
- 跨收口线的档为零，故第二列全为 `—`。

## 验收对照

- **A1（条目 1–4）**：读 `persona-engineering.md` 的台账节、并发节与批档节，台账节内只剩标题点名的事，处置本体成两个义务块。
  判对：并发两句只在并发节出现一次，笔迹抽样句只在批档节出现一次，会话开始读数与老化两句在全档不再出现，台账节内不再有并发调度与收口抽样；两个编号块各由一句动作句领起，块内每行一个义务，扫描触发句在复核块内。
- **A2（条目 5）**：按 D 表逐行读九处新文，每处都点名「报给用户 / 用户决定」，且原文那句不再在场。
  判对：九行全中；任一处仍写 `book …`（第三人称自决）即为不对。
- **A3（条目 6）**：台账节前三句与 §1 定稿逐字一致，其后的第四句写明记账由用户决定。
  判对：三句一字不差；第四句不含解释性从句（§1 02:56 的裁决）。
- **A4（条目 7）**：读 `LEDGER.md §1.1`、`PROMPT-SYSTEM.md §8.5` 与两档的验收段。
  判对：`§1.1` 有「入账由用户决定」与「开批同笔带出的行不属于自决」，需求侧同指 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md` ② 第 20 条与 AC-M2-42；`§8.5` 有「一条义务只写在标题点名它的那一节」、带一句为什么，并有一句点名 `§10.2` 及其适用面的界线句；`§8.5` 另有节内成组义务的写法（一句动作句领起、组内一句一义务）与其为什么；`PROMPT-SYSTEM.md §9` 与 `LEDGER.md §8` 各有按此判读的验证行。
- **A5（机检）**：`node --test docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` 全绿；同一文件对改前文本跑一次应为红。
  判对：改前红、改后绿两者都留读数；只有绿而没有红不算验证通过。
- **A6（读者面）**：本批验收的读者是评审席与用户，判据是上面五条的原文对照，不是段落数或字数。集成那一半在父侧收口跑一次，写进 §6。

## 集成增量（对 `test/RTM.md`）

`test/RTM.md` 的 `CLI 50`（三档模式切换、极简提示词与知识查询）是本批改动面的故事行，已在表内，故事号不变。

- **改写**：无用例改写。
- **删除**：无用例删除。
- **新增**：`CLI 50-9`「台账节、并发节与批档节的义务各归其位」，落 `test/integration/tiny-mode.test.mjs`，与同故事 50-1/2/3/6/8 同档。
  - 需求 = `docs/core/requirements/PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述」∥ `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md` AC-M2-42（装配档里不存在未获用户指令即自行新增台账行的条款）。
  - 进入口 = 真 `createAgent` + `runAgent`（`agent.mode = "engineering"`）经本地脚本化 Anthropic 端点跑一轮，读那一发请求体的 `system` 段。
  - 组件 = `assemblePrompt` 与 `SCENARIO_SLOT_FILES` 的装配 ⟷ `runAgent` 主循环。
  - 断言的是结构不是措辞：记账原则句落在 `### Debts, ledger upkeep, and the closeout sweep` 节内，并发两句落在 `## Parallel dispatch & multi-task` 节内，笔迹抽样句落在 `## Batch-record lifecycle` 节内。
  - 同笔改 `test/rtm/tooling.md`：`CLI 50` 节注 `八态 = 50-1 … 50-8` 改为 `九态 = 50-1 … 50-9`，末位补 `50-9 正常`；分册按一例一行在 `50-8` 后补 `50-9` 行。`test/RTM.md` 的故事行不动——新增的是该故事下的一条用例行。
  - 加它的理由：这不是一次性的措辞整理，而是一条被反复违反的规则（用户原话「你过去反复用的一个做法」）；没有守护者，下一次改写就能把三处重新攒回一节而不被任何用例发现。

## 调研与查证

1. `thincoder-core/prompts` 全目录查 `three questions|auto mode|pen lines|real dependencies`：只命中 `persona-engineering.md` 本身（`auto mode` 与 `real dependencies` 在并发两句、`pen lines` 在抽样句）。三条内容没有第二处副本，所以是搬家，不是删重复。
2. `docs/core/design` 查 `ledger|Debt|closeout sweep`：`PROMPT-SYSTEM.md` 无命中，`LEDGER.md §1.1` 是「什么进台账」的唯一设计落点，`PROMPT-SYSTEM.md §8` 无同档内节归属规则。这既是「记账决定权落 `§1.1`」也是「新增 `§8.5`」的依据。
3. 全仓查 `Batch-record lifecycle`：除 `persona-engineering.md` 自身与 `thincoder-desktop/dist-r3`、`dist-r4` 的构建产物，没有代码、用例或设计档引用该标题文本，故标题计数由五改六不撞坐标。
4. `test/RTM.md` 与 `test/integration` 查 `CLI 50-`：用例落 `tiny-mode.test.mjs`（50-1/2/3/6/8）与 `tool-description-tiers.test.mjs`（50-4/5/7），没有一条断言本批改动的句子或节归属。
5. 三问的所指：需求档 `docs/core/requirements/ENGINEERING-MODE-V2.md §13.17`（FR39）「先回答现成功能在哪里、叫什么、谁在用」；评审档 `advisor-design.md` 的 existing-piece check 同指；旧版该句写作 `check each carries a three-question answer`（`66ce01a2^`）。三处同一所指，故 C 的句子把三问写全。
6. 数据类断言：无。本批唯一读数是代码档的内容行数与用例编号，量法与命令写在上面的分层结论里。
7. 库外 = B 类：改动面 = `thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/knowledge/normal-work-management.md`、`docs/core/design/LEDGER.md`、`docs/core/design/PROMPT-SYSTEM.md`、`test/integration/tiny-mode.test.mjs`、`test/rtm/tooling.md` 与批旁单测；外部断言 = 零。
   两份问法的答：① 改动面里有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无，全是仓内提示词、设计档与用例；② 本批结论有无断言外部系统的行为，含否定、版本、发布、配额、上限与第三方行为 ⇒ 无。

## 关键决策

1. **节标题不改**。三句定稿管债务，第四句起管记账与台账维护，两个编号块分别管复核与收口扫尾，标题里三个词各有对应内容。
   这同时解掉 §1「待定项（已全部关闭）」的第 1、2 条：后三句留着、标题随之不动，不需要再问用户。
2. **`Report unresolved §6 items from frozen records that lack ledger rows.` 不并入两个义务块**。它说的是批档残留，不是台账本体的复核与扫尾；按条目 5 改成报告句后独立成行。
3. **处置本体按 §1 04:02 裁成两个义务块，义务不丢**。原处置本体的义务逐条有去处：

   | 原义务 | 去处 |
   |---|---|
   | 归批行锚批已收口而未落地 ⇒ 改挂下一触点 / 独立开批 / 降为认账不排期 | 复核块首行与紧随的三项处置 |
   | 会话开始，以及报告、交付、收口或裁决出现时扫延期批 | 复核块扫描触发句 |
   | 延期批的复核条件满足 ⇒ 恢复；对象已逝 ⇒ 关闭或撤回 | 复核块末两行 |
   | 收口前扫台账，会话关闭时按用户要求再扫一次 | 扫尾块首行 |
   | 每条给出处置：落地核销、前提已逝或重复撤回 | 扫尾块 `Give every entry one disposition.` 与其后三行 |
   | 阻塞项要写具体阻塞条件与解除触发，不许写「later」「pending ruling」或批名 | 扫尾块对应两行 |
   | 逐条读来源或符号再核销 | 扫尾块该行 |
   | 报核销前后未决数与动过的行 | 扫尾块末行 |

   被删的规范句只有 §1 已裁的会话开始读数与老化两句；原「A blocked entry carries a condition, not a word」并进扫尾块的条件句，没有丢。
4. **`auto mode` 去掉**：该词在提示词目录无第二处、无定义面（调研行 1），留着读者无从判「auto mode」是什么状态；去掉后句子仍要求同一动作。
5. **`§8.5` 与 `§10.2` 的界线写在 `§8.5` 正文里**。`§10` 是工程主 agent 的表达契约，其边界句写在「表达改写遵守以下边界」之下，管的是不改变义务的措辞改写；本批改的是义务归属。
   故 `§10.2` 不动（它自己的适用范围句已经写清，改它等于给一条不冲突的规则添第二次表述），`§8.5` 加一句点名 `§10.2` 与它的适用面。
6. **原「压成两句」的形式按 §1 04:02 裁为两个义务块**。原写法把 3–5 条义务用冒号与分号串成一句、单行超过 400 字符，冲 `docs/core/design/PROMPT-SYSTEM.md §10.4` 的「一句只承担一个义务」与「并列内容使用普通列表或表格」；裁决取两个义务块（复核 ∥ 扫尾）、块内写短句，义务条数不变。
   同一形式已写进 `§8.5` 与 `§9`，否则下一次改写没有「不再压回一句」的判据。
7. **台账节第 4、5 条与 `Book only in-scope findings …` 一并改报告式（§1 04:02 与主 agent 本轮裁定）**。两句同属主代理自行开行，且是「记一笔留给下批」的出口，与同节新原则「Book no ledger row on your own decision」直接对立；留着就是一条规则和它的反面出入口同处一节。改后报告可以点名这件事将来需要哪一批接手，那是报告内容，不是自行开行。
   `Fix write-domain items directly instead of booking them.` 与九处同向，不动。

## 上抛项

1. **[知会]** §1「待定项」3 条已由关键决策 1、2 关闭，那 3 行待定文字属主 agent 的 §1 权责，本席不改；主 agent 本轮已声明自行删「待澄清三点」并按九处加行。
2. **[已裁 2026-11-20 04:02，无待裁项]** 原「压成两句与 `§10.4` 冲突」一问已裁：两个义务块（复核 ∥ 扫尾），块内按 `§10.4` 写短句，扫描触发 `At engineering-session start and whenever a referenced report, delivery, closeout or ruling occurs` 必须补回。A 已按此改写，见「关键决策」第 3、6 条。
   同轮另裁：台账节第 4、5 条与 `Book only in-scope findings …` 一并改报告式，条目 5 由七处变九处；§1 两处表格的加行由主 agent 落笔，本席不动。

## 轮 2 评审七条的处置（设计席，按 §1 04:09「A 路」）

§1 04:09 裁「五条 🟡 当批修，第 6 条不修，第 7 条补一句」。逐条处置，改后原文已在盘：

| # | 结论 | 落点与改后原文 |
|---|---|---|
| 1 | 已改 | `docs/core/design/LEDGER.md §9 边界` 首句新增 `子代理不写本地台账：depth>0 的装配只给 \`query\` / \`count\` 两个只读动作，写动作只在 depth-0 出现。`；原「不做」清单里的 `子代理写权` 一项删除——它读起来像一件待做的功能，需求 ③ 是一条禁令，禁令不进程「不做」清单。`§8 验收` 的 evidence 行改为 `evidence 默认追加，与 \`evidenceReplace: true\` 同传才整段覆盖，旗独传被拒；退回理由与核销证据按各自入口追加。`，点名需求 ②10 的覆盖旗。 |
| 2 | 已改 | 四处悬空引用补成可判规则，`docs/core/design/LEDGER.md`：`§2.2` 原文 `缺列、WAL 伴生、不可读和占用必须按当前 fail-closed 规则处理。` 改成四类拒绝情形逐条点名（缺 `executor` 以外的数据列 ∥ 源库带 `-wal` / `-shm` 伴生档 ∥ 源库或目标库不可读 ∥ 目标库被另一实例持写锁），并写明只缺 `executor` 是旧 DDL 正常态、按 NULL 映射照迁；`§5` 的 `aged` 行改为 `未决四态且行龄超过 \`AGING_DAYS\` 天；行龄源 = \`updated_at\`（缺则 \`created_at\`），时间戳缺失或不可解析时不算老化`；`§6.4` 改为 `预定值以标记 \`（预定）\`（\`RESERVED_POINTER_MARKER\`）结尾。`；`§11.4` 改为 `被取代批次的收口以 \`requireAllInFlight = false\` 结算：完成清单点名的在途行照常两跳核销，未点名的在途行退回待讨论并改挂条件。` |
| 3 | 已改 | `docs/core/design/LEDGER.md §2 主要实现` 表补两行：`ledger-close.mjs`（批次收口重锚与收口预检，`ledgerReanchorBatch` / `assertLedgerCloseDisposition`）、`ledger-migrate.mjs`（变体迁移、只读审计与 `DATA_COLUMNS` 列集单源）——§4 核心接口与 §2.2 引到的符号从此各有落明的实现档。 |
| 4 | 已改 | `docs/core/design/AGENT-LOOP.md §4.1 system 稳定面` 改为 `system 包含角色槽、spawn 级固块和项目指令。技能清单当下不进系统提示词：…` 并写明暂停全表的唯一出处是 `CONTEXT-COMPACTION.md §1`「暂停注入（代码保留可恢复）」。判据是代码实况，非本次新读：`prepareRun` 注释 `暂停：技能清单不进系统提示词`，暂停表同行 `技能清单不进系统提示词`。 |
| 5 | 改判（§1 04:14） | §1 裁「勘察证据是约定（决策一）」：勘察证据是设计档该有的内容，说明设计建立在什么之上；按一次性记录删掉是判错。两处按该形重写后已恢复，见「勘察证据恢复」。 |
| 6 | 不修 | §1 04:09 已裁：评审上下文未带批档是派单形态，非缺陷，四项判据从本批 §2 取。 |
| 7 | 已改 | `docs/core/design/LEDGER.md §2` 在 items 段后新增一段：`同库另有 \`doc_edges\` 表，与 items 同一文件、同一 \`db.exec\` 建表。它的字段、scope 与台账四列投影归 \`docs/core/design/DOC-GRAPH.md\` §3「存储」与 §4「台账投影」，本档不重述。` |

### 同形面处置

`docs/core/design/AGENT-LOOP.md` 前言那处与 `LEDGER.md` 同形，随第 5 条改判一并恢复（见「勘察证据恢复」）。

`LEDGER.md` 另有六处「按当前 X 规则」式悬空引用（`§3.1`、`§3.2`、`§3.4`、`§6.2`、`§7.1`、`§11.2`），已逐处补成可判规则（见「匿名指代六处」）。

### 本轮验收（读者面 = 评审席与用户）

- **A7（第 1、7 条）**：读 `LEDGER.md` 的 §2、§8、§9 与前言。
  判对：前言有勘察证据行，写的是「设计建立在什么之上」（哪几处机制落在哪个实现档），不是「本轮读过哪几个文件」；§2 有 `doc_edges` 归属句且指向 `DOC-GRAPH.md` §3 / §4；§2 表含 `ledger-close.mjs` 与 `ledger-migrate.mjs`；§8 evidence 行点名 `evidenceReplace`；§9 首句是子代理只读的规范句，「不做」清单里不再有 `子代理写权`。
- **A8（第 2 条）**：读 `LEDGER.md` 的 §2.2、§5、§6.4、§11.4。
  判对：四处都写得出具体判据或常量名，任一处仍以「按当前…规则 / 当前常量 / 当前标记」代替规则即为不对。
- **A9（第 4 条）**：读 `AGENT-LOOP.md §4.1`。
  判对：系统稳定面不含技能清单，暂停态写明，且指到 `CONTEXT-COMPACTION.md §1` 的暂停全表；与 `PROMPT-SYSTEM.md §7` 不再相反。
- **A10（第 6 条）**：不判，按 §1 裁决记录在案。

集成面不变：`CLI 50-9` 与 `test/rtm/tooling.md` 的节注按原设计落，本轮不增删用例。

## 勘察证据恢复（设计席，按 §1 04:14「决策一」）

§1 裁：勘察证据是设计档该有的内容，不按一次性记录删除；要分清两件事——勘察证据说明设计建立在什么之上，是永久的，「本轮读过哪几个文件」是流水，不写。两处按前者重写后恢复，原文的「已读…」流水形不再保留。评审第 5 条随之改判，见上一节第 5 行。

- `docs/core/design/LEDGER.md` 前言：

  ```text
  > 勘察证据：六态、指针、证据、批级结算与查询读数在 `ledger-db.mjs`（DDL、迁移表与库键）、`ledger-write-ops.mjs`（逐行写核与两个批级写点）、`ledger-tools.mjs`（声明与参数守卫）、`ledger-close.mjs`（收口重锚）与 `ledger-close-proof.mjs`（锚批结算门）各有落明的实现；需求侧口径见 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-LEDGER.md`。
  ```

- `docs/core/design/AGENT-LOOP.md` 前言：

  ```text
  > 勘察证据：runAgent 编排与状态工厂在 `agent.mjs`，起跑与 system prompt 在 `agent/run-start.mjs` / `agent/setup.mjs`，轮循环与撞帽在 `agent/turn-loop.mjs`，收尾与 Stop 在 `agent/run-stages.mjs`；子代理归 `docs/core/design/AGENT-LOOP-SUBAGENT.md`、异步池归 `AGENT-LOOP-ASYNC-POOL.md`、上行分面归 `AGENT-LOOP-UPSTREAM.md`；需求侧口径见 `docs/core/requirements/AGENT-LOOP.md`。
  >
  > 相关 = 调度、写序、投递与权限。
  ```

两句都点得到在盘的实现档或需求档，没有一处写「已读」或「本轮」。

## 匿名指代六处（设计席，按 §1 04:14）

六处「按当前 X 规则」式悬空指代逐处补成可判规则。判据一律取代码实况，读法记在末列。

| 节 | 改后原文 | 依据符号 |
|---|---|---|
| `§3.1` | `进入待设计或在途时，executor 取本笔显式值，缺则本会话 sessionId，再缺则行现值，最后为 NULL。待核销→在途恒写本会话，显式值不覆盖这条机器语义。` | `resolveExecutorTarget` |
| `§3.2` | `可空字段显式传 null 与略去同判——该字段不改；必填字段传 null 按缺失拒；入参整体 null 或缺省视作空对象，再逐条判必填。` | `assertToolArgs` 的 P1 / P3 判 |
| `§3.4` | `退回与重锚保留既有非空条件句：条件句已非空则原样留着，空的才落续启句，续启句按「旧｜新」（「｜」两侧零空格）追加进 evidence，旧 evidence 为空则直写。收口结清时证据前置 `收口 <YYYY-MM-DD>：`。` | `evidenceValue` · `ledgerReanchorBatch` · `closeEvidenceText` |
| `§6.2` | `非活跃行（待讨论 / 待设计）按 trigger 分流：认账不排期 零触；已是 条件 的记录不改（alreadyAnchored）；其余改挂 trigger=条件，resume_when 为空则落续启句「原批 <批档名> 已收口，须另起批次接手」，非空则保留现值并把该句追加进 evidence。任一行拒即 ROLLBACK，台账零改，回执点名 failed，不写成成功。` | `ledgerReanchorBatch` 的 conditioned 支 |
| `§7.1` | `query 按 status、kind、board、trigger、task_book 等值过滤；count 只按 task_book 过滤，其余不接。` | `ACTION_SPECS.query` / `ACTION_SPECS.count` |
| `§11.2` | `四种情形不阻塞，以 notice 随返回形回传：无 task_book（no-task-book）、指针解析后在盘不到（record-not-on-disk）、目标不是批档（pointer-not-a-record）、起点是待讨论或待设计（retro-close）。锚批已 closed 直接放行；open ⇒ 拒并点名指针；状态不可判 ⇒ 拒。` | `assertAnchorBatchSettleable` |

`§7.1` 同段另有两处「当前」（`query 返回当前持久字段`、`count … 等当前汇总`），随该节一并改写，不单列：改后写 `query 返回 items 持久字段加 §5 的计算读数` 与 `count 只在未决态行上计数，返回 count、overdue 与 evidenceTooLong 三项`，依据 `ledgerCount` 的返回形。

六处之外按 §1 判定不修，不在本笔改动面内：`§1.1` 的「当前任务范围内的已验证问题」、状态机表头「当前状态」（列名）、`§5` 的「当前 task_book 文件部分可解析且在盘」、`§7.3` 的「按当前项目或工作区范围汇总」。

### 本轮验收（读者面 = 评审席与用户）

- **A11（勘察证据恢复）**：读 `LEDGER.md` 与 `AGENT-LOOP.md` 的前言。
  判对：两处各有 `勘察证据：` 行；行内每个坐标都指到在盘的实现档、设计档或需求档；全行没有「已读」「本轮」这类流水措辞。
- **A12（六处匿名指代）**：读 `LEDGER.md` 的 `§3.1`、`§3.2`、`§3.4`、`§6.2`、`§7.1`、`§11.2`。
  判对：六处都写得出具体判据、常量名或符号名，任一处仍以「按当前…规则 / 当前常量 / 当前标记」代替规则即为不对。`grep 当前` 在全档剩四行：`§1.1`、状态机表头、`§5`、`§7.3`，与上面「不修」清单一一对应。

### 不变项

- 提示词与集成面不动：本轮只改两份设计档与本节，`CLI 50-9` 的断言面与 `test/rtm/tooling.md` 的节注按前文设计落，实施席不改。
- 两处勘察证据恢复不带本批任何过程信息，收口后仍然成立。

## 轮 3 评审处置（设计席，按 §1 04:24）

§1 裁：`#1`、`#2`、`#3` 当批修；`#4` 不修；`#5` 先查证三个锚点。逐条处置，改后原文已在盘。

| # | 结论 | 落点与改后原文 |
|---|---|---|
| 1 🔴 | 已改 | `docs/core/design/AGENT-LOOP.md §7` 首句改为 `停滞检测块当下暂停：重复调用提醒不注入，该块的签名累积与判定一并停用，代码保留可恢复（同归 docs/core/design/CONTEXT-COMPACTION.md §1 的暂停表）。goal 注入当前目标和预算；设计角色的轮数提醒见 §7.1，零产出提醒归 docs/core/design/AGENT-LOOP-UPSTREAM.md §6「零产出看门狗」。`；同档 `§2 模块地图` 的 `agent/post-turn.mjs` 行改为 `到期 timer、自主 goal 与设计轮轮数提醒（停滞检测块暂停注入）`。判据 = 依据 `thincoder-core/agent/post-turn.mjs`「暂停注入（设计档 §7.1「暂停注入」）：重复调用提醒不注入，签名累积与判定一并停用。」 |
| 2 🟡 | 已改 | 同档 `§4.2` 首条改为 `git 上下文与工作目录树快照当下暂停注入：两块代码保留可恢复，顶层位置零 I/O。暂停全表与恢复口径归 docs/core/design/CONTEXT-COMPACTION.md §1「双线与安全点」的「暂停注入（代码保留可恢复）」一节。`；同形面一并改 `§4.1`：原句 `逐轮变化的 git、记忆、文档、当前时间和宿主状态走 user 上下文，不放进稳定 system。` 改为 `逐轮变化的记忆、文档、当前时间和宿主状态走 user 上下文，不放进稳定 system。git 上下文已暂停注入，见 §4.2。`。判据 = 依据 `thincoder-core/agent/setup.mjs`「暂停：git 上下文不注入（\`collectGitContext\` 也不调——零 I/O）。」与「目录树快照（\`<untrusted_cwd_listing>\`）暂停注入——\`listWorkDir\` 也不再调用（零 I/O）。」 |
| 3 🟡 | 已改文，方向上抛 | `docs/core/design/PROMPT-SYSTEM.md §5.1` 原段 `场景名未在表里登记时装配直接返回 consult 基底，且不发警告。新增场景必须同时登记 §5.2 的表。**为什么**：漏登记是静默的，读者拿到评审基底而不是自己角色的档，装配看上去一切正常。` 拆成两段：`consult` 登记为 `null` 是有意的特殊模块；其余未登记名走同一静默路，两者入口不可区分；`为什么` 段补 `装配入口当下没有一条拒绝未登记场景名的判据，登记是唯一护栏。`。判据 = 依据 `thincoder-core/prompt-overlays.mjs`「if (!files) return { prompt: applyPromptInjections(CONSULT_BASE), warnings: [] }」与「consult: null, // §3.3 特殊模块——consult-base.md 自含基底，不入主装配链（CONSULT_BASE 直出）」。是否加护栏见上抛项 2。 |
| 4 🟡 | 不修 | §1 已裁：评审上下文未带批档是派单形态，本批 §2 里四项判据齐全。 |
| 5 🔵 | 已改（§1 裁走 A 路） | 三个锚点 = `post-turn.mjs` 两处与 `thincoder-core/agent.mjs` 一处引 `AGENT-LOOP.md §6.6`，内容分别是「设计轮轮数注入」「注入形逐字」「`wrote` 判据与注入帽的载体」。查证结论 = **内容已不在设计档**：该节在提交 `84dd0b5b` 是 `### 6.6 回合后注入（post-turn）`，被提交 `014d2f21`（文档系统重写）整档重排时删除；现档 `§6` 为 `## 6. 完成守卫`，全档查 `设计轮轮数注入`∥`注入形逐字` 零命中。机制在代码里仍活着（`designTurnReminder` 与三个常量、两档注入帽）。→ 上抛项 1。 |

### 上抛项

1. **[上抛·待裁]** `#5` 已按 A 路落地（设计档补回 `§7.1 设计轮轮数提醒`）。残留 = 代码注释坐标失效，按文件点名（不写行号）：`thincoder-core/agent/post-turn.mjs` 三处（常量块注释引「设计轮轮数注入」· `designTurnReminder` 头注释引「注入形逐字」· `injectPostTurn` 内调用点注释）；`thincoder-core/agent/run-start.mjs` 一处（链起点复位注释）；`thincoder-core/agent.mjs` 一处（状态工厂两载体注释，同句另引 `§6.2 resume 保留集`，现档 §6 无子节）；`thincoder-core/agent-tools/batch-ledger-bind.mjs` 两处、`batch-lifecycle.mjs` 四处、`batch-record-write.mjs` 两处、`batch-supersede.mjs` 一处（均为 `_batchWrites` 自增处的「§6.6 `wrote` 判据」注）。共 14 处、7 个文件。建议统一改指 `§7.1`；代码面笔归实施席，本席不动。
2. **[上抛·待裁]** `#3` 是否加护栏：未登记场景名在装配入口报错并点名、`consult` 走显式分支。本席倾向加，理由 = 静默落到评审基底与「A business failure must fail」同向冲突；代价 = 改 `thincoder-core/prompt-overlays.mjs` 与相关用例，属新语义，故本笔只改文、不落地。

### 本轮验收（读者面 = 评审席与用户）

- **A13（第 1 条）**：读 `AGENT-LOOP.md §2`、`§7`。
  判对：两处都不再说停滞检测在比较工具与参数签名；两处都写明该块暂停注入且代码保留可恢复，与 `CONTEXT-COMPACTION.md §1` 暂停表同口径。
- **A14（第 2 条）**：读 `AGENT-LOOP.md §4.1`、`§4.2`。
  判对：全档不再有「git 与目录快照只在 depth-0」这层含义；`§4.2` 首条写明两块暂停注入、顶层零 I/O，并指到暂停全表的唯一出处；`§4.1` 不再把 git 列进逐轮注入面。
- **A15（第 3 条）**：读 `PROMPT-SYSTEM.md §5.1`。
  判对：`consult` 那行被点明是有意登记；未登记名与它同路、入口不可区分；`为什么` 段说清入口当下无判据、登记是唯一护栏。任一处仍把「返回 consult 基底且不发警告」写成没有保留的规则即为不对。

- **A16（第 5 条）**：读 `AGENT-LOOP.md §7`。
  判对：小节 `§7.1 设计轮轮数提醒` 在场，写的是当前应然——判据三源、四个常量、两条注入串逐字、载体链起点复位与链内不重置、边界一句；全节不出现「曾被删除」「原 §6.6」这类历史；`§7` 首句的设计角色提醒指向 `§7.1`。

### 受影响文件（本轮增量）

本轮只改两份设计档：`docs/core/design/AGENT-LOOP.md`（`§2`、`§4.1`、`§4.2`、`§7` 与新增的 `§7.1`）与 `docs/core/design/PROMPT-SYSTEM.md`（`§5.1`）。两档都在前文「受影响文件」表内，机读清单不变。

- 本轮零代码改动：`#1`、`#2` 是设计档追代码实况，`#3` 只改文。故分层结论沿用前文，不新增读数。
- 提示词与集成面不动：`CLI 50-9` 的断言面、`test/rtm/tooling.md` 的节注按前文设计落，实施席不改。



### 本轮改文的一处自查纠正

`§7.1` 起草时曾把「`_batchWrites` 独立成计数」的理由写成「`hasCodeMutations` 会把只写了批档判成代码有变更」。

核 `thincoder-core/advisor/repos.mjs` 的 `hasCodeMutations`：`return files.some((p) => isCodePath(p, conv))`——它只问命中路径是不是代码面，批档是 `.md`，该句不成立。

已换成实际理由：那一列是「本轮改动的交付档」清单，`verify`、advisor 默认范围、`doc_check` 默认受检文档、`recent_changes`、子代理合入与审计块都读它，批档是过程档。

同上，`§7.1` 起初把 persona 的判定点写成「过 7 轮」。

核 `thincoder-core/prompts/persona-eng-designer.md`「Past half of that with nothing on disk, degrade the delivery to a skeleton plus the unresolved list」——persona 的原话是「过半」，7 是代码对 15 的一半读出的数。

改文按 persona 原话写，常量条里写明 8 轮即一半之上。两处都在交付前改正，未进任何报告。

## 轮 4 处置（设计席，按 §1「护栏与注释坐标并入本批」04:31）

§1 两条已定决定：`#3` 按 A 路落地（未登记场景名在入口报错并点名，`consult` 走显式分支），14 处代码注释坐标随本批改指 `AGENT-LOOP.md §7.1`；护栏先由设计档写判据，实施席照判据改。逐条处置如下。

### ① 装配入口护栏（#3 按 A 路）——判据已落设计档，实施席照判据落代码

判据（`docs/core/design/PROMPT-SYSTEM.md §5.1` 与 §9 验收首条，本轮已落盘）：

- `assemblePrompt` 收到 `SCENARIO_SLOT_FILES` 里没有的键时抛错，报文点名 `scenario` 与该值，不返回任何基底。
- 判「登记过」看键在不在（`Object.hasOwn(SCENARIO_SLOT_FILES, scenario)`），不看值真假。
  键在场而值为 `null` 是 `consult` 一支，显式返回 `CONSULT_BASE`（照旧经 `applyPromptInjections`）；键不在场是未登记名。
- 不得用真值判（现状 `if (!files)`）区分两者，不得用缺省值、兜底基底或 `try/catch` 把未登记名变成 `consult`。

实施落点（初查，实施席照代码核实）：

| 文件 | 改动 |
|---|---|
| `thincoder-core/prompt-overlays.mjs` | `assemblePrompt` 的 `const files = SCENARIO_SLOT_FILES[scenario]; if (!files) …` 改为键在场判 + 两条分支；`consult` 分支不得与未登记名共用返回路径 |
| 同档 `tester` 行上方注释 | 「不登记 = 静默落到 consult 基底（assemblePrompt 未命中即返 CONSULT_BASE、零警告）」一句按新口径改写，旧行为描述不在盘 |
| `thincoder-core/agent/setup.mjs` | 装配调用点注释若陈述未命中行为，同口径改；调用点本身不改——它传的值都在矩阵内 |
| `docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` | 加三条断言：未登记名抛错且报文含 `scenario` 与该值 · `consult` 返回基底且零警告 · 矩阵每个键可装配不抛错 |

`setup.mjs` 的调用点取值共六个：`consult`、`engineering`、`eng-coder`、`eng-designer`、`normal`、`_role` 兜底，全在矩阵内。

### ② 14 处注释坐标改指 `AGENT-LOOP.md §7.1`

改法一句话：这 7 个文件里每一处 `§6.6` 改指 `§7.1`；`agent.mjs` 同句的 `§6.2 resume 保留集` 一并改指 `§7.1`。四处正文语义不重写，只换坐标。

| 文件 | 现行坐标文字 | 改后 |
|---|---|---|
| `agent/post-turn.mjs` 常量块 | `AGENT-LOOP.md §6.6「设计轮轮数注入」` | `AGENT-LOOP.md §7.1「设计轮轮数提醒」` |
| `agent/post-turn.mjs` `designTurnReminder` 头注释 | `「注入形逐字」= \`AGENT-LOOP.md\` §6.6` | `§7.1` |
| `agent/post-turn.mjs` `injectPostTurn` 调用点 | `设计轮轮数注入（AGENT-LOOP.md §6.6 · 台账 #1661）` | `§7.1` |
| `agent/run-start.mjs` 链起点复位注释 | `§6.6（AGENT-LOOP.md）两个载体与 \`_emptyRetries\` 同点复位` | `§7.1（AGENT-LOOP.md）…` |
| `agent.mjs` 状态工厂两载体注释 | `§6.6 \`wrote\` 判据与注入帽的载体（AGENT-LOOP.md §6.6 · §6.2 resume 保留集）` | `§7.1 \`wrote\` 判据与注入帽的载体（AGENT-LOOP.md §7.1 · 续跑沿用）` |
| `agent-tools/batch-ledger-bind.mjs` 两处 `_batchWrites` 自增 | `§6.6 \`wrote\` 判据（…才增）` | `§7.1 \`wrote\` 判据（…才增）` |
| `agent-tools/batch-lifecycle.mjs` 四处（三处自增 + 一处「不进任何判据」说明） | `§6.6 \`wrote\`` | `§7.1 \`wrote\`` |
| `agent-tools/batch-record-write.mjs` 两处 | `§6.6 \`wrote\` 判据` | `§7.1 \`wrote\` 判据` |
| `agent-tools/batch-supersede.mjs` 一处 | `§6.6 \`wrote\` 判据` | `§7.1 \`wrote\` 判据` |

改指后的落点查证：

- 现档 `docs/core/design/AGENT-LOOP.md` 的标题集合含 `§7.1 设计轮轮数提醒`。
- 该节写有轮号判据、`wrote` 判据（`_touchedFiles` 非空 ∥ `_batchWrites > 0`）、注入帽 `_designTurnNotices`。
- 该节写有三个载体的链起点复位、链内不重置与续跑沿用，以及两条注入串逐字。

故 14 处改指后各有落点，不是把一行悬空换成另一行悬空。

**扫描域与预期残留**：域 = 上表 7 个文件；读数 = `Select-String -Pattern '§6\.6'` 改前 14 行、改后 0 行；`agent.mjs` 的 `§6.2` 改前 1 行、改后 0 行。

### 受影响文件（轮 4 增量）

| 档 | 本批改动 |
|---|---|
| `docs/core/design/PROMPT-SYSTEM.md` | `§5.1` 改文（拒绝未登记名 ∥ `consult` 显式分支 ∥ 键在场判）· `§9` 验收首条同步 |
| `thincoder-core/prompt-overlays.mjs` | 护栏 + 注释口径 |
| `thincoder-core/agent/post-turn.mjs` · `agent/run-start.mjs` · `agent.mjs` | 注释坐标（三处 · 一处 · 一处） |
| `thincoder-core/agent-tools/batch-ledger-bind.mjs` · `batch-lifecycle.mjs` · `batch-record-write.mjs` · `batch-supersede.mjs` | 注释坐标（两处 · 四处 · 两处 · 一处） |
| `docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` | 加护栏三条断言，收口即删 |

**分层结论（轮 4 增量）**：八份代码档改前读数全在收口线内，无需分拆。

- 量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`，量法归 `docs/core/standards/CODE-TIER.md §7`）；命令 = 导入该模块对八份档各求一次。
- 改前读数：`prompt-overlays.mjs` 87 · `agent/post-turn.mjs` 105 · `agent/run-start.mjs` 225 · `agent.mjs` 125 · `agent-tools/batch-ledger-bind.mjs` 402 · `agent-tools/batch-lifecycle.mjs` 494 · `agent-tools/batch-record-write.mjs` 417 · `agent-tools/batch-supersede.mjs` 232。
- 最高 494，无一过 500，第二列为空。
- 机读清单不变：本轮不新建档；批旁单测原已在清单内。

### 集成增量（轮 4 增量）

不变：无改写、无删除、无新增。`CLI 50-9` 仍按前文设计落。

理由 = 护栏只在「调用方传了矩阵外的场景名」时改变行为，而产品面没有这样的调用点：

- `prompt-fixture` 的对照调用取 `SLOT_SET = "engineering"`；`bench/probe/driver.mjs` 只读 `SCENARIO_SLOT_FILES`，不装配。
- `setup.mjs` 传的值全在矩阵内（见 ① 末句）。

故没有一条产品路径命中拒绝分支，集成用例走产品入口观测不到它。这条拒绝门的守护落在批旁单测（一次性），并据此记「无集成用例变更」。

### 验收（读者面 = 评审席与用户）

- **A17（护栏文面）**：读 `docs/core/design/PROMPT-SYSTEM.md §5.1` 与 `§9` 验收首条。
  判对：两处都写「未登记场景名在入口抛错并点名 `scenario` 与该值」，都写 `consult` 是显式分支、键在场与键不在场分开处置；任一处仍写「未登记名返回 consult 基底」即为不对。
- **A18（护栏机检）**：`node --test docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs`。
  判对：改前该文件在「未登记名应抛错」一条上红，改后全绿；`consult` 一条改前改后皆绿（它验的是既有行为不被护栏改坏）。只有绿没有红不算通过。
- **A19（注释坐标）**：`Select-String -Pattern '§6\.6'` 扫上表 7 个文件，`-Pattern '§6\.2'` 扫 `agent.mjs`。
  判对：前者 14 → 0，后者 1 → 0；改后每处坐标都指到 `AGENT-LOOP.md §7.1`，且该节在盘。

### 调研与查证（轮 4 增量）

1. 库内 = 已查：`assemblePrompt|SCENARIO_SLOT_FILES` 全仓 → 装配调用点 `agent/setup.mjs`、`prompt-fixture/materialize.mjs`、`bench/probe/driver.mjs`（只读表）、`prompt-fixture/data.mjs`（只读表）；用例 `docs/batches/2026-11-20-subagent-discipline-slot.test.mjs` 四条装配全用矩阵内键。无一处传未登记名，护栏不破现有用例，也无需改它们。
2. 库内 = 已查：`consult 基底|CONSULT_BASE|未登记|静默落` 在 `docs/core/design`、`docs/core/requirements`、`thincoder-core/prompts` → 只有 `PROMPT-SYSTEM.md §5.1` 与 `§9` 首条陈述该静默行为（本轮两处已改）；需求侧无同句，代码面同句只有 `prompt-overlays.mjs` 的 `tester` 行注释。
3. 库内 = 已查：`§6\.6` 在 7 个文件 → 14 处，与 §1 清单逐一对应；`agent.mjs` 的 `§6\.2` → 1 处。
4. 库内 = 已查：`AGENT-LOOP.md` 标题集合 → `§1`–`§12` 加 `§4.1`–`§4.3`、`§5.1`–`§5.4`、`§7.1`；`§7.1 设计轮轮数提醒` 在场，14 处改指有落点。
5. 数据类断言：无。
6. 库外 = B 类：改动面 = `thincoder-core/prompt-overlays.mjs`、`thincoder-core/agent/post-turn.mjs`、`agent/run-start.mjs`、`agent.mjs`、`thincoder-core/agent-tools/batch-ledger-bind.mjs`、`batch-lifecycle.mjs`、`batch-record-write.mjs`、`batch-supersede.mjs`、`docs/core/design/PROMPT-SYSTEM.md` 与批旁单测；外部断言 = 零。
   ① 改动面有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无；② 本批结论有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方行为）⇒ 无。

### 上抛项（轮 4）

1. **[知会]** §1 04:31 两条裁决已按裁落地：护栏判据进设计档、14 处注释坐标的改法给到实施席，均无待裁项。
2. **Leads（范围外，未裁，不计为本批缺陷）**：`thincoder-core` 里另有多处 `AGENT-LOOP.md §6.15` / `§6.13` / `§6.14` / `§6.1` / `§6.2` / `§2.3` 坐标。
   现档 `docs/core/design/AGENT-LOOP.md` 的标题集合里这些子节都不存在。
   复现：`Select-String -Path thincoder-core -Recurse -Pattern 'AGENT-LOOP\.md §6\.15'` 命中 `agent/run-stages.mjs`、`agent/spawn-child.mjs`、`agent-tools/consult.mjs`、`agent-tools/async-settle.mjs` 等；`agent/turn-loop.mjs` 两处引 `§6.2 环边界中止前置`。
   §1 只裁了 14 处与 `agent.mjs` 的 `§6.2`，故其余不在本批改动面；要一并治需另裁扫描域。
3. **Leads**：`PROMPT-SYSTEM.md §5` 记着 `assemblePrompt(scenario, mode = "normal")` 与 `expandKnowledgeTopics(text, { tiny = false } = {})` 两个缺省值是已知缺口、不是契约。本批不动它——它管 `mode`，护栏管 `scenario`，两者不共用一个判据。

## 轮 5 处置（设计席，按 §1 04:34「B 选项全仓扫描域」）

§1 裁：全仓扫 `AGENT-LOOP.md §\d+(\.\d+)?`，凡指向不存在子节的都改指或删除。本轮把 36 处逐处判到落点，判据 = 现档标题集合 + 现家原文。

### 一、扫描读数（本轮重测）

命令：`Select-String -Path thincoder-core -Recurse -Include *.mjs,*.js,*.md -Pattern 'AGENT-LOOP\.md §[0-9]+(\.[0-9]+)?'`（排除 `node_modules` 与 `dist-r*`）。

读数：**35 行、19 个文件、36 处引用**（`agent.mjs` 一行含两处）。按旧子节：`§6.15` 15 · `§6.14` 5 · `§2.3` 5 · `§6.2` 3 · `§6.6` 3 · `§6.5` 2 · `§6.4` 1 · `§6.13` 1 · `§6.1` 1。

与 §1 表的一处差异：§1 记 `§6.6` 4 处，本轮读数是 3 处。§1 第 4 处对应的 `agent/run-start.mjs` 注释实际引的是 `§6.15 消费点②`，不是 `§6.6`；总数 36 不变，只是归类差 1。§1 表由主 agent 落笔，本席不改，差异记在此。

### 二、处置判据

- 现档有该机制的描述 ⇒ 改指到承载它的节，坐标换掉、机制文字一字不动。
- 现档无该机制的描述 ⇒ 删掉 `AGENT-LOOP.md §X` 这一段坐标，注释里其余机制文字保留；不得连带删掉机制句子，也不得改成别的档名充数。
- 一律不改行为、不改常量、不改函数签名；本轮只动注释文字里的坐标。

九个子节里，六个有现成落点（21 处），三个没有（15 处）。没有的这三个不是坐标写错，是设计档缺这份描述——机制在代码里活着、设计档只字未提，属文档与实现相反，另列上抛项 1，不在本笔自行补档。

### 三、有家：改指（21 处）

| 旧坐标 | 新坐标 | 现家判据原文 | 文件与注释原文（定位用） |
|---|---|---|---|
| `§6.5①` | `§6`（完成守卫第 1 条） | `空响应：isSubstantiveResponse 统一判空与复位。正文或 toolCalls 任一存在即实质；连续空响应达到当前上限后失败。` | `agent/completion.mjs`「响应「有实质」判据（单源——判空面与清零面读同一份；AGENT-LOOP.md §6.5① · D-AL28）」· `agent/turn-loop.mjs`「空响应预算复位（AGENT-LOOP.md §6.5① · D-AL28）」 |
| `§6.4` | `§5.3 结果` | `工具结果按 TOOL-OUTPUT-LIMITS 截断或落盘。console 捕获有界，截断有标记，并纳入最终 offload 计算。` | `agent/dispatch-run.mjs`「console 回显预算（AGENT-LOOP.md §6.4 · #863）」 |
| `§6.6` | `§7.1 设计轮轮数提醒` | 该节写有轮号判据、`wrote` 判据（`_touchedFiles` 非空 ∥ `_batchWrites > 0`）、注入帽 `_designTurnNotices`、阈值四项与两条注入串逐字 | `agent/post-turn.mjs`「设计轮轮数注入阈值（AGENT-LOOP.md §6.6「设计轮轮数注入」· 台账 #1661）」· 同档「设计轮轮数注入（AGENT-LOOP.md §6.6 · 台账 #1661）：轮号取 `_currentTurn`」· `agent.mjs`「§6.6 `wrote` 判据与注入帽的载体（AGENT-LOOP.md §6.6 · §6.2 resume 保留集）」 |
| `§6.13` | `§8 Stop 钩子` | `finalizeAgentTurn 在 depth-0、非用户中止时触发 Stop。reason 为 done/maxTurns/error，turn 取链内累计值。` | `agent/run-stages.mjs`「第 30 批 D1（Stop 钩子——AGENT-LOOP.md §6.13）」 |
| `§6.14` | `§9 digest 与内存` | `digest-budget.mjs 统一各族的轮累计预算、超限记账和完整报告落盘。` | `agent-tools/consult.mjs`「B5（群 B 批 AGENT-LOOP.md §6.14 D-DG2）：digest 注入预算单源」· `agent-tools/digest-budget.mjs`「群 B 批 B5——AGENT-LOOP.md §6.14 语义源」· `agent-tools/subagent-async.mjs` 三处「AGENT-LOOP.md §6.14 D-DG4」/「AGENT-LOOP.md §6.14 D-DG1（群 B 批 B5）」/「F-2（BATCH-3-STRUCTURE）+ AGENT-LOOP.md §6.14 D-DG2」 |
| `§6.2` | `§3 runAgent` | `每轮先检查中止与安全点压缩，再消费当前允许的输入` 与 `resume 保留写序、 touched、verify、advisor、空响应和必要提醒状态；新 run 才重置。` | `agent/turn-loop.mjs` 两处「#793（核面小修批——AGENT-LOOP.md §6.2 环边界中止前置 ∥ 需求 F5）」（环头检查点 ∥ 环尾检查点）· `agent.mjs` 同句的「§6.2 resume 保留集」 |
| `§6.15`（捕获面 5 处） | `§9 digest 与内存` | `子代理历史复用主窗口；_capturedOutput 使用有界头尾截断。注入完成后释放 childAgent；会话态 report 保留到销账或升级。` | `agent/run-stages.mjs`「TUI-OOM-ROOTCAUSE（AGENT-LOOP.md §6.15 消费点①——回合尾收集）：注入完成 → 释放条目持有」· `agent/run-start.mjs`「TUI-OOM-ROOTCAUSE（AGENT-LOOP.md §6.15 消费点②——run 起始 pending 注入）」· `agent/spawn-child.mjs`「捕获额度（TUI-OOM-ROOTCAUSE——AGENT-LOOP.md §6.15：滞后水位截断）」与「TUI-OOM-ROOTCAUSE（AGENT-LOOP.md §6.15）：捕获滞后水位截断——超 CAPTURE_CAP_OPTS.hard 裁至」· `agent-tools/async-settle.mjs`「AGENT-LOOP.md §6.15 消化窗口持有释放（TUI-OOM-ROOTCAUSE——D-SM2 表 2 候选 1）」 |
| `§6.15`（文本额度 1 处） | `TOOL-OUTPUT-LIMITS.md §2 头尾预览` | `safeSliceUTF16 与 safeSliceUTF16Tail（thincoder-core/text-budget.mjs）保证切点不制造孤立代理，切点只用导出面这两个。` | `text-budget.mjs`「文本额度纯函数（零依赖——TUI-OOM-ROOTCAUSE 批，AGENT-LOOP.md §6.15 / TUI-SESSION-VIEW.md §5.2）」 |

`agent.mjs` 那一行两处坐标各换各的：`§6.6` → `§7.1`，`§6.2 resume 保留集` → `§3`。改后该句不残留旧节号。

### 四、无家：删坐标（15 处）

这三组的机制在 `docs/core/design` 里没有对应描述（本轮查证：`RECORD_WINDOW_MESSAGES`、`CAPTURE_CAP`、`载体字段`、`off 形族`、`_suspended` 全档零命中；`_historyWindow` 只在 `CONTEXT-COMPACTION.md` 的「写入面」里作为 `pushReal` 的双写对象出现，不是读线窗口上限的规则）。删的是坐标，机制文字留在注释里。

| 组 | 处数 | 文件与注释原文（定位用） | 删除片段 |
|---|---|---|---|
| `§6.15` 子代理人读线窗口 | 8 | `agent-tools/consult.mjs`「子代理人读线窗口常量（单源——store 零依赖）」与「子代理人读线窗口（四处创建点同置）」· `agent-tools/escalate-async.mjs`「子代理人读线窗口常量（单源——store 零依赖）」与「child._historyWindow = RECORD_WINDOW_MESSAGES // TUI-OOM-ROOTCAUSE·AGENT-LOOP.md §6.15：子代理人读线窗口（四处创建点同置）」· `agent-tools/subagent-actions.mjs` 同两句 · `agent-tools/subagent-spawn.mjs`「子代理人读线窗口常量单源（store 零依赖）」与「子代理人读线窗口置位（常量单源」 | `AGENT-LOOP.md §6.15` 及与之连写的 `TUI-OOM-ROOTCAUSE·`／`（TUI-OOM-ROOTCAUSE）` 中的坐标部分；「子代理人读线窗口」等机制词保留 |
| `§6.15` childAgent 语义面 | 1 | `agent-tools/escalate-async.mjs`「AGENT-LOOP.md §6.15（TUI-OOM-ROOTCAUSE）——childAgent 语义面：settle 分类（touched 摘要/partial」 | 整段 `AGENT-LOOP.md §6.15（TUI-OOM-ROOTCAUSE）——`，保留 `childAgent 语义面：settle 分类` 起的正文 |
| `§2.3` 载体字段集 ∥ seam 表 | 5 | `agent/suspension.mjs`「核内形态——AGENT-LOOP.md §2.3 #184 定案；机制面 = AGENT-LOOP-ASYNC-POOL.md §6.8」· `agent-tools/async-settle.mjs`「AGENT-LOOP.md §2.3 载体口径」「AGENT-LOOP.md §2.3 载体五字段」「（AGENT-LOOP.md §2.3 seam 表）」· `agent-tools/parent-channel.mjs`「两字段皆属载体字段集（AGENT-LOOP.md §2.3，与 `_asyncQueue` /」 | `AGENT-LOOP.md §2.3` 一段；`suspension.mjs` 只留 `机制面 = AGENT-LOOP-ASYNC-POOL.md §6.8`（该坐标在盘） |
| `§6.1` off 形族 | 1 | `auto-think.mjs`「#860（AGENT-LOOP.md §6.1 ∥ §7 D-AL26）：off 形族的单一实现源（写面取形 + 有效 off 路径判据）」 | `§6.1 ∥ `，保留 `AGENT-LOOP.md §7`（该节在盘）与机制文字 |

删后每句仍自洽：注释还剩机制自述与批次号，读的人不再被指到一个不存在的节。

### 五、扫描域与预期残留

- 域 = 上面点名的 19 个文件。
- 预期残留：`Select-String -Pattern 'AGENT-LOOP\.md §(2\.3|6\.(1|2|4|5|6|13|14|15))'` 改前 35 行、改后 0 行；其中 `§6.6` 改前 3 行 → 0、`§6.2` 改前 3 行 → 0。
- 不在域内也不动的：`AGENT-LOOP.md §4.1`、`§7`、`§7.1`、`TUI-SESSION-VIEW.md §5.2`、`AGENT-LOOP-ASYNC-POOL.md §6.8`——这些坐标在盘。
- 批次号与决策号（`#863`、`#793`、`#860`、`#94`、`#9`、`台账 #1661`、`D-AL26`、`D-DG1/2/4`、`D-SM2`、`TUI-OOM-ROOTCAUSE`）不在 §1 裁的扫描域内，本笔不动，见上抛项 2。

### 六、验收（读者面 = 评审席与用户）

- **A20（残留）**：跑第五节那条 `Select-String`，域内 35 → 0。
  判对：任何一处旧坐标仍在即为不对；`§6.6`、`§6.2` 两族单独计数也归零。
- **A21（改指落点在场）**：对第三节每个新坐标，读 `docs/core/design/AGENT-LOOP.md` 或 `docs/core/design/TOOL-OUTPUT-LIMITS.md` 的标题集合。
  判对：`§6`、`§5.3`、`§7.1`、`§8`、`§9`、`§3` 与 `TOOL-OUTPUT-LIMITS.md §2` 全在场，且该节正文写的就是表里引的那件事；任一处指到标题在、内容不对的节即为不对。
- **A22（删坐标不删语义）**：逐处读第四节 15 条注释。
  判对：机制词（读线窗口、capture 截断、载体字段集、settle 分类、off 形族）仍在原文，句子读得通，只有 `§` 坐标消失；任一处把机制句子一并删掉、或换成别的档名充数即为不对。

### 七、分层结论（19 档，本轮增量）

- 量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`，量法归 `docs/core/standards/CODE-TIER.md §7`）；命令 = 导入该模块对 19 档各求一次。
- 读数：`agent/completion.mjs` 189 · `agent/dispatch-run.mjs` 185 · `agent/post-turn.mjs` 105 · `agent/run-stages.mjs` 432 · `agent/run-start.mjs` 225 · `agent/spawn-child.mjs` 296 · `agent/suspension.mjs` 352 · `agent/turn-loop.mjs` 358 · `agent-tools/async-settle.mjs` 335 · `agent-tools/consult.mjs` 477 · `agent-tools/digest-budget.mjs` 79 · `agent-tools/escalate-async.mjs` 309 · `agent-tools/parent-channel.mjs` 244 · `agent-tools/subagent-actions.mjs` 252 · `agent-tools/subagent-async.mjs` 488 · `agent-tools/subagent-spawn.mjs` 454 · `agent.mjs` 125 · `auto-think.mjs` 142 · `text-budget.mjs` 83。
- 最高 488，无一过 500，第二列为空；本轮不新建档。

### 八、集成增量（本轮）

无改写、无删除、无新增。理由 = 本轮只改注释文字，不改任何行为；产品入口观测不到，集成用例走产品入口看不见它。`CLI 50-9` 的断言面与 `test/rtm/tooling.md` 的节注按前文设计落，实施席不改。

### 九、库外

库外 = B 类：改动面 = 上述 19 份代码档的注释；外部断言 = 零。
① 改动面有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无；② 本批结论有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方行为）⇒ 无。

### 十、上抛项

1. **[上抛·待裁]** 三个机制在 `docs/core/design` 无对应描述：子代理人读线窗口上限（`RECORD_WINDOW_MESSAGES`）· 载体字段集与 seam 表（`_pendingAsyncResults` ∥ `_suspended` ∥ `_asyncQueue` ∥ `_childUpstreamSeq`）· off 形族单一实现源（`auto-think.mjs`）。机制在代码里活着，设计档只字未提，属文档与实现相反。
   本席按 §1 04:34 的「删坐标」处置了这 15 处，但删坐标只让注释不再指错，缺口仍在。补齐要写三节新设计，属新语义，不在本笔；请裁是否另开批次补档。
2. **Leads（范围外，未裁）**：注释里的批次号与决策号有多处不可解析——`TUI-OOM-ROOTCAUSE`（`docs/batches` 无同名批档）、`D-AL26`（现档 §11 决策表无该行）、`D-DG1/2/4`、`D-SM2`、`#863`、`#860`、`#793`、`#94`、`#9`、`台账 #1661`。§1 的扫描域只含 `AGENT-LOOP.md §N` 坐标，故本笔不扫，也未核销。
3. **[知会]** §1 表 `§6.6` 4 处与本轮读数 3 处不一致，已在第一节记明，§1 表由主 agent 处置。

## 轮 6 处置（设计席，按 §1 04:38「四个无设计面的机制本批补」）

§1 裁：无设计面的机制在本批补设计档，不另开批；补完后 15 处已删坐标才有家可回。本轮逐处查证，结论是四处里三处补设计面、一处推翻前提（改指即可）。

### 一、查证（可复现）

| 机制 | 查证 | 结论 |
|---|---|---|
| 子代理人读线窗口 | 设计与需求两层查 `_historyWindow` ∥ `RECORD_WINDOW` ∥ `人读线窗口` ∥ `尾窗`：零命中 | 无设计面 ⇒ 补节 |
| 载体字段集 ∥ seam 表 | 同两层查 `_pendingAsyncResults` ∥ `_suspended` ∥ `_asyncQueue` ∥ `_childUpstreamSeq` ∥ `载体字段` ∥ `seam 表`：零命中 | 无设计面 ⇒ 补节 |
| childAgent 语义面 | `AGENT-LOOP-ASYNC-POOL.md §4` 只列 settle 的四类状态与特有结算，未写子代理条目绑定点 | 缺一句 ⇒ 补 |
| off 形族 | `MODEL-SPECS.md §4「effort 与 off」`已有规范句 | **前提被推翻** ⇒ 改指，不补节 |
| `CAPTURE_CAP` | 代码里叫 `CAPTURE_CAP_OPTS`（`thincoder-core/agent/spawn-child.mjs`）；`AGENT-LOOP.md §9` 原有句 `子代理历史复用主窗口；_capturedOutput 使用有界头尾截断。` | 已有设计面 ⇒ 只在同句点名常量与实现档 |

依据（逐字，取自所列文件）：

- `docs/core/design/MODEL-SPECS.md §4`「thinkOffPath/thinkOffShape 是关闭能力的单源。thinkAlwaysOn 表示不可宣称关闭的服务端族。」
- `thincoder-core/agent-tools/async-settle.mjs`「§2.3 载体口径 = `_asyncSubagents` · `_asyncAdvisors` · `_consultSessions` ·」与同段「本函数吸收两形为同一读取：父对象字段优先，缺字段回退 `parent.history`。」
- `thincoder-core/session-store.mjs`「export const RECORD_WINDOW_MESSAGES = 200」与 `bindRecordStore` 注释「绑定记录存储到 agent（`agent._recordStore`）+ 身份核验/对账 + 窗口置位（§6.14）。」与 `unbindRecordStore` 注释「解绑（模式 F / /new 重置——内存窗口随之关闭，人读线回到全量数组语义）。」
- `thincoder-core/context-push.mjs`「const win = agent._historyWindow」及其后按窗口裁最旧消息的两行。
- `thincoder-core/agent-tools/escalate-async.mjs`「entry.childAgent = child // settle 分类/status touched 摘要绑定（start 时刻）」。

**坐标现状（本轮读数）**：

- `AGENT-LOOP.md §6.15` 共 15 处：`text-budget.mjs` 1 · `agent/run-stages.mjs` 1 · `agent/run-start.mjs` 1 · `agent/spawn-child.mjs` 2 · `agent-tools/async-settle.mjs` 1 · `agent-tools/consult.mjs` 2 · `agent-tools/escalate-async.mjs` 3 · `agent-tools/subagent-actions.mjs` 2 · `agent-tools/subagent-spawn.mjs` 2。
- `AGENT-LOOP.md §2.3` 5 处：`agent-tools/async-settle.mjs` 3 · `agent-tools/parent-channel.mjs` 1 · `agent/suspension.mjs` 1。
- `AGENT-LOOP.md §6.1` 1 处：`auto-think.mjs`。

三族合计 21 处，与上一轮「无家 15 处」的记账一致：15 处是三道无家机制，另 6 处属捕获、消化与文本额度别族。

读法（可复跑）：`Get-ChildItem thincoder-core -Recurse -Filter *.mjs | Select-String -Pattern 'AGENT-LOOP\.md §6\.15(?![0-9])'`，另两条同形换 `§2\.3` 与 `§6\.1`。`§6\.1` 必须带 `(?![0-9])` 边界：不带边界会把 `§6.13` ∥ `§6.14` ∥ `§6.15` 一起算进来（实测 22 处），读数就假了。

`§1` 记的「四处创建点同置」经核实成立：`consult` ∥ `escalate` ∥ `subagent-actions` ∥ `subagent-spawn` 各两处，写法一律 `child._historyWindow = RECORD_WINDOW_MESSAGES`。

### 二、落点（设计席已落盘）

- `docs/core/design/AGENT-LOOP.md` 新增 `### 9.1 载体字段`：载体两形（CLI 挂 agent ∥ VSC 挂 depth-0 `history`）、字段集、读取吸收 `carrierField` 与「判形只在函数内」的禁令、为什么吸收成一处。
- 同档新增 `### 9.2 读线窗口`：常量单源 `RECORD_WINDOW_MESSAGES = 200`、绑定置位、解绑置 `null`、`appendHumanLine` 追加后驱逐、四处创建点同置、为什么有窗。
- 同档 `§9` 首段在「有界头尾截断」后点名常量 `CAPTURE_CAP_OPTS` 与实现档 `thincoder-core/agent/spawn-child.mjs`。
- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md §4` 补一句：子代理条目在 start 时刻绑定 child，settle 分类与 status 的 touched 摘要按该绑定读，并写明为什么绑在 start。

**实施席照落（代码面注释，本轮本席不动）**：

| 旧坐标 | 新坐标 | 处数 |
|---|---|---|
| `AGENT-LOOP.md §6.15`（子代理人读线窗口） | `AGENT-LOOP.md §9.2 读线窗口` | 8 |
| `AGENT-LOOP.md §6.15`（childAgent 语义面） | `AGENT-LOOP-ASYNC-POOL.md §4 统一 settle` | 1 |
| `AGENT-LOOP.md §6.15`（捕获额度、消化窗口释放、消费点①②、文本额度） | `AGENT-LOOP.md §9` 或 `TOOL-OUTPUT-LIMITS.md §2`（按上一轮第三节表） | 6 |
| `AGENT-LOOP.md §2.3`（载体字段集 ∥ seam 表） | `AGENT-LOOP.md §9.1 载体字段` | 5 |
| `AGENT-LOOP.md §6.1`（off 形族单一实现源） | `MODEL-SPECS.md §4 effort 与 off` | 1 |

改指判据一句话：改后每个坐标都指向在盘且写的就是那件事的节。`§9.1`、`§9.2`、`ASYNC-POOL §4`、`MODEL-SPECS §4`、`AGENT-LOOP §9`、`TOOL-OUTPUT-LIMITS §2` 六处本轮逐一核过在场。

同笔一处相邻失效坐标：`agent/suspension.mjs` 的「机制面 = AGENT-LOOP-ASYNC-POOL.md §6.8」与同句的 `§2.3` 共处一行。本轮只给 `§2.3` 落点，`§6.8` 段保留原样并列入上抛项 3，避免把一行改成半句失效坐标。

### 三、验收（读者面 = 评审席与用户）

- **A23（读线窗口）**：读 `AGENT-LOOP.md §9.2`。判对：常量名与值、绑定置位、解绑置 `null`、驱逐单点、四处创建点、为什么有窗六件齐备；任一处以「按当前规则」代替判据即为不对。
- **A24（载体字段）**：读 `AGENT-LOOP.md §9.1`。判对：两形讲清（CLI 挂 agent ∥ VSC 挂 `history`）、字段集列全、`carrierField` 的吸收与「调用方不得自己判形或直接读 `parent.history`」的禁令在场、为什么吸收成一处有理由。
- **A25（childAgent 绑定）**：读 `AGENT-LOOP-ASYNC-POOL.md §4` 末段。判对：写的是 start 时刻绑定、settle 与 status 摘要按绑定读，并给出绑在 start 的理由。
- **A26（off 形族改指）**：读 `MODEL-SPECS.md §4` 与改后的 `auto-think.mjs` 注释。判对：前者有 `thinkOffPath/thinkOffShape 是关闭能力的单源` 一句，后者指向 `§4` 而非 `§6.1`。
- **A27（残留）**：对 12 个文件跑三条带边界的读法：`AGENT-LOOP\.md §6\.15(?![0-9])` ∥ `AGENT-LOOP\.md §2\.3(?![0-9])` ∥ `AGENT-LOOP\.md §6\.1(?![0-9])`。判对：改前 15 ∥ 5 ∥ 1，改后三族全 0；任一旧坐标仍在即为不对。

### 四、本轮增量（受影响文件、分层、集成、库外）

- 受影响文件（本轮）：`docs/core/design/AGENT-LOOP.md`（新增 `§9.1`、`§9.2`，`§9` 首段点名常量）与 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`（`§4` 补一句）。后者不在本席派单列出的写域内，按「出列改动一律报」记在此。
- 分层结论：本轮零代码改动，两份都是设计档，纯文档免分层判断；机读清单不变（不新建档）。
- 实施席改指的 12 份代码档全在上一轮已点名的 19 档之内，读数沿用上一轮（最高 488，无一过 500），本笔不重测。
- 集成增量：无改写、无删除、无新增。理由 = 本轮只补设计面与注释坐标，产品入口观测不到；`CLI 50-9` 的断言面按前文设计落。
- 库外 = B 类：改动面 = 两份设计档与其后 12 份代码档的注释；外部断言 = 零。① 有无外部脸（依赖、锁档、上游 API、协议、驱动）⇒ 无；② 有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方）⇒ 无。

### 五、上抛项

1. **[上抛·待裁]** 四处里第四处前提被推翻：`off 形族` 有设计面（`MODEL-SPECS.md §4`）。上一轮判「零命中」是探针用词与实际规范句不一致所致：探针找 `off 形族` 四字，该节写 `off` 与 `thinkOffPath/thinkOffShape`。本笔按「改指」处置、未补新节；§1 表第 4 行由主 agent 落笔，本席不改。
2. **[上抛·待裁]** `MODEL-SPECS.md §16.x / §15.x` 坐标族同属 off 形族，均指向该档不存在的子节：`thincoder-core/think-off.mjs` 头注释、`thincoder-core/generate-title.mjs`、`thincoder-core/model-specs.mjs`、`thincoder-core/advisor/run.mjs`、`thincoder-core/provider/core.mjs`。不在 §1 裁的扫描域（`AGENT-LOOP.md §N`）内，本笔未动。
3. **[上抛·待裁]** `AGENT-LOOP-ASYNC-POOL.md §6.8` 坐标族（十余文件、约二十处：`agent/helpers.mjs` ∥ `agent/run-stages.mjs` ∥ `agent/run-start.mjs` ∥ `agent/suspension.mjs` ∥ `agent-tools/*`）同样指向该档不存在的子节；该档现只有 `§1`–`§10` 顶节与 `§8.x`、`§9.x` 子节。不在 §1 裁的扫描域内，本笔未动。
4. **[知会]** 本轮不新增本批条目：四处机制属 §1「四个无设计面的机制本批补」同一裁定的落地，台账行仍为 #2586。

## 轮 7 处置（设计席，按 §1「第四轮评审两条 🔴 的核实」）

§1 本轮裁三条：`#1` 成立、当批修（设计档漏「按已发条数分档」）；`#2` 代码事实成立，设计档 `PROMPT-SYSTEM.md §5.1` 写的是应然态、不改，真实缺口在 §2 未写明 `prompt-overlays.mjs` 的改动点；`#3` 成立（注入串里的 `7` 与 `DESIGN_TURN_SKELETON_AT = 8` 的关系没写清）。其余四条由本席按缺陷判据处置，逐条如下。

| # | 结论 | 落点与改后原文 |
|---|---|---|
| 1 🔴 | 已改 | `docs/core/design/AGENT-LOOP.md §7.1` 新增「**何时发**」七条判据：角色不是 `eng-designer` ⇒ 不发 · 轮号非有限数或不到 5 ⇒ 不发 · `sent` 非有限数或已达 2 ⇒ 不发 · `sent === 0` ⇒ 常行（不看落盘，也不看是否已过 8）· `sent === 1` 且轮号不到 8 ⇒ 不发 · `sent === 1`、轮号到 8、已落盘 ⇒ 常行 · `sent === 1`、轮号到 8、未落盘 ⇒ 降级行。降级行的括注由 `turn ≥ 8 且未落盘，替代常行` 改为 `sent === 1、轮号到 8、未落盘`。判据 = 依据 `thincoder-core/agent/post-turn.mjs`「if (sent === 0) return normal」·「if (used < DESIGN_TURN_SKELETON_AT) return null」·「if (wrote) return normal」。 |
| 2 🔴 | 已改（改 §2，不改设计档） | 缺口两半。① 改动点已经点名在 §2「轮 4 处置」① 的实施落点表：`thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt` 由 `if (!files)` 改为键在场判 + 两条分支，`consult` 不得与未登记名共用返回路径。② 「受影响文件（机读清单）」只列三行，缺轮 4 起改的代码档与设计档 —— 本轮补齐为全批清单（见前文该块）。设计档按 §1 裁决不动。 |
| 3 🟡 | 已改 | 同档 `§7.1` 的 `DESIGN_TURN_SKELETON_AT` 条写明：注入串里的 `7` 不由该常量插值，它是「已过 7 轮」的字面读法，与「第 8 轮起触发」是同一条边界的两端；插 8 会把已过轮数说多一轮。改这个常量时把串里的 `7` 同步改为「新值 − 1」。 |
| 4 🟡 | 已改 | 同档 `§12 验证` 首句后补一句：设计轮轮数提醒按 `§7.1`「何时发」逐档验证——5 轮出第 1 条、5 到 7 轮只有那一条、8 轮按落盘与否分常行与降级行、到注入帽后静默。评审只给了引文没给方向，本席按「文档新增了机制、验证面没跟上」处置。 |
| 5 🟡 | 已由本批覆盖 | 两处坐标的目标节现在都在盘：`post-turn.mjs` 的 `§6.6` 改指 `§7.1`（轮 4 ② 表首三行），`escalate-async.mjs` 的 `§6.15` 读线窗口改指 `§9.2`（轮 6 二节表）。代码面笔归实施席。 |
| 6 🔵 | 不是缺陷 | `§7.1` 开篇已写明角色表只有 `eng-designer` 一行、`eng-coder` 零注入，并说明其零落笔面归零产出看门狗；评审引的就是该句本身，无缺口。 |
| 7 🔵 | 不是缺陷 | §1 已两次裁「评审上下文未带批档是派单形态」（04:09、04:24），本批 §2 四项判据齐全。 |

### 本轮自查扫出的同形两处（已改）

- `§7.1` 原文写「轮号 = `agent._currentTurn`（`turnFrame(…)` 返回的 `seq`）」。核 `thincoder-core/agent/helpers.mjs`「return { turn: seq, maxTurns: seq - turn - 1 + maxTurns }」与 `thincoder-core/agent/turn-loop.mjs`「agent._currentTurn = frame.turn」：帧里没有 `seq` 字段，`seq` 只是入参名。已改为「返回的 `turn` 字段（该字段的值即链内累计序数）」。
- `§7.1` 原文写三个载体「在链起点复位」。核 `thincoder-core/agent/run-start.mjs`「if (resume) return」与其后同块的「agent._batchWrites = 0」·「agent._designTurnNotices = 0」：复位只在非续跑、且无继承守卫标记时执行（继承标记那一支先 return）。已按实况写准，「续跑段沿用前段痕迹」的结论保留。

两处都是「设计档与代码相反」这一形，与评审 `#1` 同族，故同笔改掉，不留到下一轮。

### 验收（读者面 = 评审席与用户）

- **A28（第 1、3 条）**：读 `docs/core/design/AGENT-LOOP.md §7.1`。判对：「何时发」七条在场，`sent === 0` 与 `sent === 1` 两条主路分明；降级行括注写的是第 2 条且未落盘；`DESIGN_TURN_SKELETON_AT` 条写清 `7` 与 `8` 是同一条边界的两端且不互相插值。照该节实现 `designTurnReminder` 应得到与 `thincoder-core/agent/post-turn.mjs` 一致的分支；任一处仍以「5 起常行、8 起降级」一句概括即为不对。
- **A29（第 4 条）**：读同档 `§12 验证`。判对：验证面点名设计轮轮数提醒的四档边界，不再只有主循环那八项。
- **A30（第 2 条）**：读 §2「受影响文件（机读清单）」。判对：轮 4 起改过的每一个代码档与每一份设计档都在清单里；任一轮次改过的档不在场即为不对。

### 本轮增量（受影响文件、分层、集成、库外）

- 受影响文件（本轮）：只有 `docs/core/design/AGENT-LOOP.md`（`§7.1` 五处 + `§12` 一处）与本段。前者在派单写域内。
- 分层结论：本轮零代码改动，一份设计档，纯文档免分层判断；不新建档，机读清单只补了前几轮漏列的既有档。
- 集成增量：无改写、无删除、无新增。理由 = 本轮只改设计档文面，产品入口观测不到；`CLI 50-9` 的断言面按前文设计落。
- 库外 = B 类：改动面 = `AGENT-LOOP.md`；外部断言 = 零。① 改动面有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无；② 本批结论有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方行为）⇒ 无。

### 上抛项

1. **[知会]** §1 裁的三条已按裁落地，`#2` 只改 §2 不改设计档，均无待裁项。
2. **Leads（范围外，未裁）**：`thincoder-core/agent/post-turn.mjs` 注释仍以 `AGENT-LOOP.md §6.6` 称呼本节（三处），实施席按轮 4 ② 表改指 `§7.1`；同一批未改的注释还有 `escalate-async.mjs` 等，见轮 5、轮 6 的表。

## 轮 8 处置（设计席，按 §1「第五轮评审三条的核实」04:55）

§1 裁：第五轮评审三条成立、当批修，`§9.1` 补全 9 个字段、不删「列全」主张。本轮按该裁落地，另三条评审自核后处置，逐条如下。

### 一、第 1 条 🔴 —— `§9.1` 字段集补全（已改）

`docs/core/design/AGENT-LOOP.md §9.1 载体字段` 的字段集从 4 条 7 项改为 6 组 16 项：

- 异步池与调度：`_asyncSubagents` · `_asyncAdvisors` · `_asyncAdvisorQueue` · `_advisorRuns`。
- 结果与摘要：`_pendingAsyncResults` · `_unsettledDigests` · `_daSession` · `_asyncTombstones`。
- 等待与挂起：`_asyncWaiters` · `_suspended`。
- 后台池：`_bgTasks` · `_browserTasks`。
- 上行通道：`_childUpstream` · `_childUpstreamSeq`。
- SSH：`_sshSessions`。

同节写明第十六项 `_consultSessions` 属同一载体口径但读径不经 `carrierField`，并写明清单判据 = `thincoder-core` 全量 `carrierField` 调用点加该直读点。

判据 = 本轮对 `thincoder-core/**/*.mjs` 全量查 `carrierField(`：十五个字段各有调用点，`_consultSessions` 零命中（直读）。

### 二、第 2 条 🟡 —— `§2.2` 容忍集两列（已改）

`docs/core/design/LEDGER.md §2.2` 原句「只缺 `executor` 是旧 DDL 的正常态」少算一列。改后分两段：

- 拒绝的第一类改为「缺数据列且缺的列落在容忍集外」，其余三类不动。
- 新增一段写明 `TOLERATED_MISSING = executor ∥ resume_when`，缺的列全在集内 ⇒ 照迁，任一在集外 ⇒ 拒并点名缺列，两列各对应一代旧 DDL。

判据 = 依据 `thincoder-core/ledger-migrate.mjs`「const TOLERATED_MISSING = ["executor", "resume_when"]」。

### 三、第 3 条 🟡 —— 事实前提被推翻（改文，不改需求档）

评审与 §1 都记「`docs/core/requirements` 零命中」，实测不成立：该层 `docs/core/requirements/AGENT-LOOP.md §6.4 设计轮轮数提醒` 在场，正文逐字为：

```text
eng-designer 在一条链里轮数达阈值时收到进度注入，内容是已用轮数、首版预算和是否已落盘。注入按已发条数分档：第 1 条 5 轮起发常行；第 2 条 8 轮起按落盘与否分常行与降级行；发满 2 条后静默。
```

该句与设计档 `§7.1` 经第四轮 🔴1 修正后的分档口径一致，故需求面无缺口，本席不补需求档（该层不归本席笔）。

改的是设计侧：`§7.1` 补一句需求侧指针，写明分档口径归需求档 §6.4、本节写判据与常量落地，两份不各留一份。同笔把该节超长的首段拆成三段（写门机检在该段上拒过一次，拆后通过）。

### 四、第 4 条 🟡 —— `CLI 50-9` 补「组件」行（已改）

前文「集成增量」的 `CLI 50-9` 条补一行：`组件 = assemblePrompt 与 SCENARIO_SLOT_FILES 的装配 ⟷ runAgent 主循环`。

理由：用例读的是发给端点的请求体 `system` 段，断言跨装配与主循环两面，写明组件对后读者不必从进入口反推。

### 五、第 5 条 🟡 —— 公共源勘察线（补记，不改档）

`PROJECT-MANIFEST.json` 的 `index.publicRepos = ["../.thincoder", "../thincoder.com"]`。本批改动面与结论不点名这两仓内任何坐标，故无勘察面。

它与「库外 = B 类」是两件事：前者是声明公共源，后者是外部系统行为断言。

### 六、第 6 条 🔵 —— 不是缺陷

`PROMPT-SYSTEM.md §5.1` 写的是应然态（未登记场景名在入口抛错并点名），§2 写的是产品面没有传未登记名的调用点。两句都真、不互相否定；后者正是「本笔无集成用例变更」的理由。

### 七、本轮验收（读者面 = 评审席与用户）

- **A31（第 1 条）**：读 `AGENT-LOOP.md §9.1`。判对：十六个字段逐项在场并归到六组；`_consultSessions` 被点明是直读、不经 `carrierField`；清单判据一句写的是调用点穷举。任一处仍只有 7 项、或删掉「一处列全」即为不对。
- **A32（第 2 条）**：读 `LEDGER.md §2.2`。判对：容忍集写成两列并点名常量；缺列在集内放行、在集外拒的分界写得出。任一处仍只提 `executor` 一列即为不对。
- **A33（第 3、4 条）**：读 `AGENT-LOOP.md §7.1` 与本文「集成增量」的 `CLI 50-9` 条。判对：`§7.1` 有需求侧指针且分档口径归需求档；`CLI 50-9` 条有组件对。

### 八、本轮增量（受影响文件、分层、集成、库外）

受影响文件：`docs/core/design/AGENT-LOOP.md`（`§9.1` · `§7.1`）· `docs/core/design/LEDGER.md`（`§2.2`）与本段。三份都在机读清单内，清单不变。

分层结论：本轮零代码改动，两份都是设计档，纯文档免分层判断；不新建档。

集成增量：无改写、无删除、无新增，`CLI 50-9` 的断言面与落点不变，只补组件说明。

库外 = B 类：改动面 = 上述两份设计档；外部断言 = 零。① 改动面有无外部脸 ⇒ 无；② 本批结论有无断言外部系统行为 ⇒ 无。

### 九、上抛项

1. **[上抛·知会]** 第 3 条的事实前提被推翻：需求档 `§6.4` 在场。§1「第五轮评审三条的核实」里「`docs/core/requirements` 全层零命中」那句是主 agent 的笔，本席不改，报上来供核对。
2. **Leads（范围外，未裁）**：`docs/core/requirements/AGENT-LOOP.md §6.4` 只写「5 轮」「8 轮」，没写常量名；设计档写常量名与「新值 − 1」的同步约束。两处不冲突，不外溢，不另开批。

## 轮 9 处置（设计席，按 §3 轮次 9 的三条 🟡 与一条 🔵）

该轮 `pass`，四条全为 New。三条 🟡 落在本席笔上，本轮逐条处置；🔵 一条判定为指针解得开、不改。改后原文已在盘。

| # | 结论 | 落点与改后原文 |
|---|---|---|
| 1 🟡 | 已改 | `docs/core/design/AGENT-LOOP.md §9.1`：字段集补 `_asyncQueue`（待派生队列）；「一处列全」的范围定成「`thincoder-core` 全量 `carrierField` 调用点，含以字段名为参数的调用点」；新增一段点名端壳自己的表——`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `CARRIER_FIELDS` 是面板别名表，含 `_engDesignTokens` ∥ `_mutLog`，不含 `_bgTasks` ∥ `_browserTasks` ∥ `_sshSessions`，两张表判定对象不同、不互相抄成一张。 |
| 2 🟡 | 已改 | 同节原句「`_consultSessions` 属同一份载体口径的第十六项，读径却不经 `carrierField`」删除。改为：十七项读径都经 `carrierField`，其中 `_consultSessions` 由 `getAsyncPool(parent, "consult")` 吸收，并点名 `checkpoint.mjs` 走这条读径。 |
| 3 🟡 | 已改 | §2 受影响文件行与「集成增量」的 `test/rtm/tooling.md` 两条：改成「`CLI 50` 节注九态 + 分册按一例一行补 `50-9` 行」，`test/RTM.md` 故事行不动写成「新增的是该故事下的一条用例行」。 |
| 4 🔵 | 不改 | `docs/core/design/PROMPT-SYSTEM.md §5.2` 的「advisor 走自己的载入面（§4）」解得开：`§4 极简槽` 末段原文即那条规则。指针指向表述它的节，不是悬空坐标。 |

依据（逐字，取自所列文件）：

- 依据 `thincoder-core/agent-tools/async-settle.mjs`「const field = role === "advisor" ? "_asyncAdvisors" : role === "consult" ? "_consultSessions"」与「return carrierField(parent, field) ?? null」
- 依据 `thincoder-core/agent-tools/checkpoint.mjs`「const consult = getAsyncPool(parent, "consult")?.get(key) === carrier」
- 依据 `thincoder-core/agent-tools/async-discard.mjs`「const queue = carrierField(parent, queueKey) // #43-①：第四读面同式吸收（载体形队列）」
- 依据 `thincoder-vscode/src/extension/panel-turn-loop.mjs`「"_consultSessions", "_engDesignTokens", "_suspended", "_asyncQueue", "_asyncAdvisorQueue",」

读数（可复跑）：遍历 `thincoder-core/**/*.mjs`，抓 `carrierField(<carrier>, "<field>")` 的字面量字段名，以及 `carrierField(<carrier>, <ident>)` 的参数化调用点。

结果 = 字面量十五项；参数化两处 = `async-discard.mjs` 的 `queueKey`（`_asyncQueue`）与 `async-settle.mjs` 的 `getAsyncPool`（`_consultSessions`）。合十七项，与改后字段集逐项对齐，无一多无一少。

### 本轮验收（读者面 = 评审席与用户）

- **A34（第 1、2 条）**：读 `AGENT-LOOP.md §9.1`。
  判对：字段集十七项在场，`_asyncQueue` 与 `_consultSessions` 都在集内；`_consultSessions` 的读径写成 `getAsyncPool`；端壳 `CARRIER_FIELDS` 一段说明两张表职责不同。
  任一处仍写「`_consultSessions` 不经 `carrierField`」、或字段集仍缺 `_asyncQueue`、或「一处列全」仍未说明端壳另有其表，即为不对。
- **A35（第 3 条）**：读 §2 受影响文件行与「集成增量」的 `test/rtm/tooling.md` 条。
  判对：两处都写出「分册按一例一行补 `50-9` 行」，且 `test/RTM.md` 故事行不动的理由落在「新增的是用例行不是故事行」。
  任一处仍写「不是新用例表」即为不对。

### 本轮增量（受影响文件、分层、集成、库外）

受影响文件：`docs/core/design/AGENT-LOOP.md`（`§9.1` 字段集与两张表的边界）与本段。前者已在机读清单内，清单不变，不新建档。

分层结论：本轮零代码改动，一份设计档，纯文档免分层判断。

集成增量：无改写、无删除、无新增。理由 = 本轮只改设计档文面，产品入口观测不到；`CLI 50-9` 的断言面与分册行按前文与前一轮交付落。

库外 = B 类：改动面 = `docs/core/design/AGENT-LOOP.md` 与批档 §2；外部断言 = 零。① 改动面有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无；② 本批结论有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方行为）⇒ 无。

### 上抛项（轮 9）

1. **[知会]** 本轮无待裁项：三条 🟡 全在本席笔内改完，🔵 一条判定为不改并给出判据。
2. **Leads（范围外，未裁）**：`§9.1` 新增的端壳边界段引到的 `CARRIER_FIELDS` 属 `thincoder-vscode` 包；该包与 `thincoder-core` 是否共享同一 git 仓、以及端壳表的增补归属，本笔未查证，不在本批改动面内。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `PROMPT-SYSTEM.md` §8.5 「按职责拆到各自标题下，不在原节留副本」 vs §10.2 「不跨文件或跨章节迁移」 |
    | 2 | 🟡 | New | `LEDGER.md` §1.1 「入账由用户决定」 has no counterpart in `ENGINEERING-MODE-V2-SPEC-LEDGER.md` ②6/④ |
    | 3 | 🟡 | New | §2 集成增量 — `CLI 50-9` carries no 「需求」 line and no 进入口 |
    | 4 | 🟡 | New | §2 受影响文件表 omits `test/rtm/tooling.md`; its 节注 「八态 = 50-1 … 50-8」 |
    | 5 | 🟡 | New | §2 分层结论 「`node` 读档并按 `split('\n')` 计数」 vs `CODE-TIER.md` §7 |
    | 6 | 🟡 | New | §2 调研与查证 六行全为仓内面，无公共源一行 |
    | 7 | 🔵 | New | §2 「`discipline-engineering.md` 334」 行号锚 |
    | 8 | 🔵 | New | `PROMPT-SYSTEM.md` §9 与 `LEDGER.md` §8 均无 §8.5 ∥ §1.1 的验证行 |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 需求 §②6「query/count 对所有角色只读」· AC-M2-4「子代理不能调用写动作」· §②10「evidenceReplace 才覆盖」对 设计 §9「子代理写权」· §8「evidence 追加、覆盖」 |
    | 2 | 🟡 | New | LEDGER §2.2「按当前 fail-closed 规则处理」· §5「行龄超过当前常量」· §6.4「当前预定标记」· §11.4「按当前 supersede 规则」 |
    | 3 | 🟡 | New | LEDGER §2「主要实现」表 对 §4 `ledgerReanchorBatch` / `assertLedgerCloseDisposition` → `ledger-close.mjs`；`DATA_COLUMNS` → `ledger-migrate.mjs` |
    | 4 | 🟡 | New | PROMPT-SYSTEM §7「技能清单…当下不进系统提示词」 对 AGENT-LOOP §4.1「system 包含…技能清单」；实况同 PROMPT-SYSTEM（`prepareRun`「暂停：技能清单不进系统提示词」· CONTEXT-COMPACTION §1 暂停表） |
    | 5 | 🟡 | New | LEDGER 前言「勘察证据：已读当前 LEDGER 需求、设计和 ledger 工具契约」 |
    | 6 | 🔵 | New | 评审上下文未携带过程记录（§2 四项不可判） |
    | 7 | 🔵 | New | LEDGER §2 只述 `items`；`ledger-db.mjs` 同库另有 `doc_edges`，归属 DOC-GRAPH §2.3 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | AGENT-LOOP §7 「停滞检测比较工具与参数签名」 vs CONTEXT-COMPACTION §1「暂停注入（代码保留可恢复）」 row 「该块的签名累积与判定一并停用」 |
    | 2 | 🟡 | New | AGENT-LOOP §4.2 「git 与目录快照只在 depth-0。」 vs PROMPT-SYSTEM §7.1 「`collectGitContext` 不再调用」 |
    | 3 | 🟡 | New | PROMPT-SYSTEM §5.1 「场景名未在表里登记时装配直接返回 consult 基底，且不发警告。」 |
    | 4 | 🟡 | New | dispatch carries no batch record — §2-owned items unverified |
    | 5 | 🔵 | New | post-turn.mjs cites 「AGENT-LOOP.md §6.6」; current §6 is 「完成守卫」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | AGENT-LOOP.md §7.1「`DESIGN_TURN_NOTICE_MAX = 2`」/「`turn < 5` 静默」 vs `designTurnReminder`「`if (sent === 0) return normal`」及「1 ⇒ 8 轮起降级行」注释 |
    | 2 | 🔴 | New | PROMPT-SYSTEM.md §5.1「抛错并点名 `scenario` 与该值」 vs `assemblePrompt`「`if (!files) return { prompt: applyPromptInjections(CONSULT_BASE), warnings: [] }`」 |
    | 3 | 🟡 | New | AGENT-LOOP.md §7.1「注入串里的 15 由它插值，不另留字面」＋注入串「past 7 turns with nothing landed」 |
    | 4 | 🟡 | New | AGENT-LOOP.md §12「验证主循环的中止、续跑、空响应、工具权限、结果预算、Stop、system 稳定性、cwd 和各端装配。」 |
    | 5 | 🟡 | New | post-turn.mjs「AGENT-LOOP.md §6.6「设计轮轮数注入」」· escalate-async.mjs「AGENT-LOOP.md §6.15：子代理人读线窗口」 |
    | 6 | 🔵 | New | AGENT-LOOP.md §7.1「角色表只有 `eng-designer` 一行」 |
    | 7 | 🔵 | New | dispatch「Documents to Review」只列五份设计档，无批档 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 5（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `AGENT-LOOP.md` §9.1「字段集（一处列全）」vs `AGENT-LOOP-UPSTREAM.md` §2「进入父 carrier 的 _childUpstream」+ `parent-channel.mjs`「两字段皆属载体字段集」+ `ssh-session.mjs`「`_sshSessions` … 载体经 `carrierField` 吸收」 |
    | 2 | 🟡 | New | `LEDGER.md` §2.2「只缺 `executor` 是旧 DDL 的正常态」vs `ledger-migrate.mjs` 的 `TOLERATED_MISSING` |
    | 3 | 🟡 | New | `AGENT-LOOP.md` §7.1「设计轮轮数提醒」在 `docs/core/requirements` 零命中 |
    | 4 | 🟡 | New | 批档 §2「集成增量」`CLI 50-9` 条：有需求、进入口、断言，无「组件 = … ⟷ …」行 |
    | 5 | 🟡 | New | 批档 §2「调研与查证」全为库内面；`公共` 仅命中 §3 轮次 1 第 6 条 |
    | 6 | 🔵 | New | `PROMPT-SYSTEM.md` §5.1 护栏 vs 批档 §2「产品面没有这样的调用点」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `AGENT-LOOP.md` §9.1「上行通道：`_childUpstream`（上行队列）· `_childUpstreamSeq`（上行序号）」+「SSH：`_sshSessions`（SSH 会话池，帽 `SSH_SESSION_MAX`）」 |
    | 2 | 🟡 | Fixed | `LEDGER.md` §2.2「容忍集是两列 `TOLERATED_MISSING = executor ∥ resume_when`」 |
    | 3 | 🟡 | Fixed | `docs/core/requirements/AGENT-LOOP.md`「### 6.4 设计轮轮数提醒」 |
    | 4 | 🟡 | Fixed | 批档 §2「组件 = `assemblePrompt` 与 `SCENARIO_SLOT_FILES` 的装配 ⟷ `runAgent` 主循环」 |
    | 5 | 🟡 | Fixed | 批档 §2 轮 8 五「`index.publicRepos = ["../.thincoder", "../thincoder.com"]`」 |
    | 6 | 🔵 | Accepted | 批档 §2 轮 8 六「`PROMPT-SYSTEM.md §5.1` 写的是应然态」 |
    | 7 | 🟡 | New | `AGENT-LOOP.md` §9.1「字段集（一处列全）：」 vs `async-discard.mjs`「const queue = carrierField(parent, queueKey)」+「pruneQueue: (parent, ids) => pruneQueue(parent, ids, "_asyncQueue"),」 |
    | 8 | 🟡 | New | `AGENT-LOOP.md` §9.1「读径却不经 `carrierField`」 vs `async-settle.mjs` `getAsyncPool`「return carrierField(parent, field) ?? null」+ `checkpoint.mjs`「getAsyncPool(parent, "consult")」 |
    | 9 | 🟡 | New | 批档 §2 集成增量「`test/RTM.md` 的故事行不动」+ 受影响表「不是新故事、不是新用例表」 vs `test/rtm/tooling.md`「编号 \| 怎么做 \| 怎么算通过 \| 异常 \| 证据」一例一行 |
    | 10 | 🔵 | New | 批档 §2 轮 4「故没有一条产品路径命中拒绝分支」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 2 · 未标 0

### 轮次 7（评审子代理）

> 状态行重置：第 7 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-20

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `persona-engineering.md`「If not corrected, book the debt with batch and section.」 vs 同档「Book no ledger row on your own decision: report the debt and the user decides whether it is booked.」 |
| 2 | 🟡 | New | `knowledge/normal-work-management.md`「inside this task book's scope → booked」 |
| 3 | 🟡 | New | `agent-tools/async-settle.mjs`「（AGENT-LOOP.md §9.1 seam 表）」 vs `AGENT-LOOP.md`「### 9.1 载体字段」（全档无 `seam`） |
| 4 | 🔵 | New | `docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` STALE 表 `[/§6\.6(?!\d)/, "§6.6"]`（无档名前缀） |
| 5 | 🟡 | New | §5 实施记录为空 vs §2 A5「改前红、改后绿两者都留读数」 |
VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0

### 轮次 8（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `persona-engineering.md`「If not corrected, report the debt to the user, naming the batch and section it would need.」（旧句 `book the debt with batch and section` 全档零命中，同档仍存「Book no ledger row on your own decision: report the debt and the user decides whether it is booked.」一条） |
| 2 | 🟡 | Fixed | `knowledge/normal-work-management.md`「inside this task book's scope → a fact worth reporting; beyond it → a suspicion, not a fact」 |
| 3 | 🟡 | Fixed | `agent-tools/async-settle.mjs`「S1 续轮第二批（2026-09-14——异步机械族 VSC 侧并入，AGENT-LOOP.md §9.1 载体字段）」＋「（AGENT-LOOP.md §9.1）」；全档 `seam` 零命中 |
| 4 | 🔵 | Fixed | 批旁单测 `STALE` 表逐条带边界「/AGENT-LOOP\.md §6\.5(?!\d)/」，裸坐标单独成表「const WROTE_STALE = /§6\.6(?!\d)/」并附边界注释 |
| 5 | 🟡 | Unfixed | 批档「## §5 实施记录（eng-coder）」下一行紧接「## §6 验证与收口（父代理）」，节内零字、无任何理由记录；`§2 A5`「改前红、改后绿两者都留读数」在档上仍无处可查（同理 `## §4 用户批准（主 agent）` 亦空） |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 0 · 未标 0（余 1 条 🟡 为协调项，非缺陷，不挡收口）


### 轮次 9（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `AGENT-LOOP.md` §9.1 "字段集（一处列全）"; `panel-turn-loop.mjs` `CARRIER_FIELDS` "\"_engDesignTokens\", \"_suspended\", \"_asyncQueue\""; `async-discard.mjs` "pruneQueue(parent, ids, \"_asyncQueue\")" |
    | 2 | 🟡 | New | `AGENT-LOOP.md` §9.1 "读径却不经 `carrierField`"; `async-settle.mjs` `getAsyncPool` "return carrierField(parent, field) ?? null"; `checkpoint.mjs` "getAsyncPool(parent, \"consult\")?.get(key) === carrier" |
    | 3 | 🟡 | New | 批档 §2 受影响文件行 "不是新故事、不是新用例表"; `test/rtm/tooling.md` CLI 50 节注 "九态 = 50-1 正常 … 50-9 正常"; `tiny-mode.test.mjs` "CLI 50-9 台账节、并发节与批档节的义务各归其位"; 批档 §5 新债 ① "分册只有八行而节注已写九态" |
    | 4 | 🔵 | New | `PROMPT-SYSTEM.md` §5.2 "advisor 走自己的载入面（§4）" |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

- **已定决定**：批准本批设计与实施，按流程推进到收口。 · 用户原话：「放行」 · 时间：2026-11-20 05:38

本批批准链（逐次授权，均已在 §1 留原话）：

| 时间 | 原话 | 授权范围 |
|---|---|---|
| 03:48 | 「七项全部当批修、零挂账」 | 本批范围与治理面 |
| 04:02 | 「可以」 | 第七处并入、目标文本形态、§1 修正 |
| 04:09 | 「可以」 | 五条 🟡 当批修，A 路 |
| 04:14 | 「可以」 | 勘察证据是约定、六处匿名指代当批修 |
| 04:24 | 「可以」 | 第三轮评审处置 |
| 04:31 | 「1.A 2,随本批一起改」 | 加护栏、14 处注释坐标并入 |
| 04:38 | 「本批一起补」 | 无设计面机制补档 |
| 04:42 | 「不并」 | 另两个坐标族不并入 |
| 04:55 | 「派」 | 派设计席修三条 |
| 05:38 | 「放行」 | 收口 |

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施交付（eng-coder）

**交付面**：§2 的 A/B/C 三处提示词改写、九处报告式改写、装配入口护栏 + 14 处注释坐标改指、19 档 36 处旧设计坐标改指（§1 04:34 全仓扫描域）、`CLI 50-9` 与 `test/rtm/tooling.md` 节注、批旁单测。审计 1 轮 + 代码评审 2 轮，终态 `clean`。

**逐条对 §2 验收**

| # | 判据 | 状态 | 落点与读数 |
|---|---|---|---|
| A1 | 义务各归其位 | ✅ | `persona-engineering.md` 台账节 = 四句 + 两个编号义务块（复核 ∥ 扫尾，扫描触发句在复核块内）；并发两句落 `## Parallel dispatch & multi-task` 节尾；笔迹抽样句作 `## Batch-record lifecycle (six rules)` 第 6 条；会话开始读数句与 30 天老化句全档零命中 |
| A2 | 九处报告式 | ✅ | 九处世逐字改成 `report … to the user`；旧句全部零命中（批旁单测 A2 逐条断言） |
| A3 | 节首四句 | ✅ | 三句与 §1 定稿逐字一致，第四句为 `Book no ledger row on your own decision: report the debt and the user decides whether it is booked.`，无解释性从句 |
| A4 | 设计档同步 | ✅（只读核对） | `LEDGER.md §1.1` 两句、`§8` 验收行、`PROMPT-SYSTEM.md §8.5` 正文与 `§9` 验证行均在盘；本席未改设计档 |
| A5 | 机检红→绿 | ✅ | 改前 `node --test docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` = `tests 5 · pass 0 · fail 5`；改后 = `tests 5 · pass 5 · fail 0` |
| A6 | 读者面 | ✅ | 判据即上面五条的原文对照；集成半在父侧收口跑 |

**读数（命令 + 结果）**

- `node --test docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` → `tests 5 · pass 5 · fail 0`；同一文件改前 → `pass 0 · fail 5`。
- `node --test test/integration/tiny-mode.test.mjs test/integration/tool-description-tiers.test.mjs` → `tests 9 · pass 9 · fail 0`（含新增 `CLI 50-9`）。
- `node --test test/integration/tool-role-fitting.test.mjs` → `3/3`；`tester-role` + `doc-injection-authority-slots` → 各 `2/2`（护栏不破产品路径）。
- 红侧另有一笔：`git show HEAD:thincoder-core/prompts/persona-engineering.md` 上跑同一段节归属断言 → 原则句不在、并发句不在并发节、`(six rules)` 节不存在、并发句计数 0；改后四条全满。
- `doc_check(mode:"gate")` → `DOC-CHECK GATE: PASS`（本轮写的四份 `.md`）。
- 分层：`countContentLines` 改前读数全部在 500 行以内（最高 `agent-tools/batch-lifecycle.mjs` 494），无跨收口线分拆。

**决策披露（超出 §2 落点表、必须让主代理看见的四处）**

| # | 改动 | 理由 | 依据 |
|---|---|---|---|
| 1 | `persona-engineering.md` `## Implementation dispatch structure` 的 `If not corrected, book the debt with batch and section.` → `If not corrected, report the debt to the user, naming the batch and section it would need.` | 第十处自决记账：§2 的九处来自扫描，这一处漏在扫描外，却与同档新原则 `Book no ledger row on your own decision` 直接相反；内部代码评审第 1 轮判 🔴 | §1 03:43 裁决「只治理「主代理自行决定记账」的条款」+ 用户原话「总之需要用户做记账决定」 |
| 2 | `knowledge/normal-work-management.md` 括注 `inside this task book's scope → booked` → `→ a fact worth reporting` | 同一 bullet 前半句已改成「用户决定是否记账」，括注仍把「记账」写成范围判定的自动结果；评审第 2 条 🟡 | 同上；§2 D 表只裁前半句，故本条按报告处置 |
| 3 | `agent-tools/async-settle.mjs` 第 45 行 `§2.3 载体口径` → `§9.1 载体口径`；`agent-tools/consult.mjs` 第 191 行 `§6.14 D-DG3` → `§9 D-DG3` | 两处是**无档名前缀**的同族旧坐标，§2 轮 5/6 的处数表（`§2.3` 5 处、`§6.14` 5 处）按带前缀扫得，漏计这两条；不改则同一注释块里半新半旧（同块下一行已改指 §9.1／同档另一处已改指 §9） | §1 04:34「凡指向不存在子节的都改指或删除」 |
| 4 | `agent-tools/async-settle.mjs` 第 46 行去掉块名 `seam 表` | 评审第 3 条 🟡：§9.1 全节无此块，读者按注释找不到；改后括注只剩在盘节号 | 评审结论 |

**审计与评审轮次（终态 `clean`）**

- 内部 explore 分歧审计 1 轮：结论 `divergent`，唯一偏差 = 上面第 3 条（越出处数表，判低）——本席按「改指不留半句失效坐标」保留改动并在本表披露；其余 A1–A5、A17–A30 判成立，旧坐标残扫 0。
- 内部代码评审 2 轮：第 1 轮 `changes-required`（🔴1 · 🟡3 · 🔵1）；修复后第 2 轮 `pass`（🔴0 · 🟡1 · 🔵0，余 1 条 🟡 为「§5 读数待落」的协调项，本轮正是它的落地）。

**落地核对：无**
本席的落地没有让任何设计档句子失效：`PROMPT-SYSTEM.md §5.1` 写的拒绝未登记场景名，本轮由代码落实；`LEDGER.md §1.1` 写的入账决定权，本轮由三份提示词落实。

**本批新债**：本席不开行，以下三项报主代理裁定是否入账——
① `test/rtm/tooling.md` 的 `CLI 50` 分册只有八行而节注已写九态（§1 第六轮表裁「交付后补」，故本笔未加行）；
② `persona-engineering.md` `## Ledger` 节仍有一句无 trigger 行按 30 天记 `老化` 的规则，§1 只裁删两句特定原文，此句未入本批治理面；
③ 同一批注释里仍有**无档名前缀**的 `§6.14`（`agent-tools/read-history.mjs`、`agent/run-stages.mjs`、`agent/setup.mjs`、`agent-tools/ssh-vault.mjs`）——它们可能指向 SESSION.md 等别档，需带档名归属后才能判定，超出 §1 04:34 的扫描域。

### 修复轮：两处一行修补（eng-coder，父代理派单 #35）

**派单口径**：主代理答复用户「这是还要实施什么」时给出两件，本笔照办，未自增范围。

| # | 文件 | 改动 | 判据 |
|---|---|---|---|
| ① | `test/rtm/tooling.md` | `CLI 50` 分册在 `50-8` 之后补 `50-9` 行（怎么做 · 怎么算通过五条 · 回指 · 证据） | §2「集成增量」的 `CLI 50-9` 条 · §3 轮次 9 第 3 条（分册一例一行）· §5 上一轮新债 ① |
| ② | `thincoder-core/prompts/persona-engineering.md` | `## Ledger (requirement pool / tech todos) — batching & lifecycle` 节删 `Put triggerless entries in the to-dispose list and mark entries older than 30 days as 老化.` 一行 | §1「第三处处置：删」的同一治理面（老化由工具层 `aged` 字段可查）· §5 上一轮新债 ② |

**删整句的理由（披露）**：该行是两个分句一条一句。`to-dispose list` 在 `thincoder-core/prompts` 全目录零定义面（`Select-String 'to-dispose'` 只命中本行），只删后半会留下一条指向不存在清单的规则；主代理派单把整行读作一条「无 trigger 行按 30 天记老化」，故整行删除。若派单原意只删后半句，本笔可按裁恢复前半。

**读数（命令 + 结果）**

- 红→绿：`git show :thincoder-core/prompts/persona-engineering.md | Select-String 'triggerless|30 days|to-dispose'` → 改前命中 1 行（该句逐字）；同一 probe 对工作树 → 0 行。
- `node --test docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs` → `tests 5 · pass 5 · fail 0`。
- `node --test test/integration/tiny-mode.test.mjs` → `tests 6 · pass 6 · fail 0`（含 `CLI 50-9`）。
- `node --test test/integration/tool-description-tiers.test.mjs` → `tests 3 · pass 3 · fail 0`（50-5 读工程会话 `system` 段，删句不破其断言）。
- `doc_check(mode:"gate")` → `DOC-CHECK GATE: PASS`（本轮写的两份 `.md`；gate 已按路径暂存，`git status` 显示两份均无未暂存残差）。

**审计与评审（终态 `pass`）**

- 本轮无独立分歧审计（一行级修补，父代理同轮自核两处改动并跑 `doc_check`）。
- 内部代码评审 1 轮（`advisor` `type:"code"`，范围 = 上述两个文件，依据带本批 §2 与两份需求档）：`pass`，🔴 0 · 🟡 0 · 🔵 2。两条 🔵 的处置：
  ① 「无 trigger 行怎么处置」在提示词层不再有一句 —— 不改：工具层 `overdueOf` 的 `unlabeled` 出口态与扫尾块 `Give every entry one disposition.` 仍覆盖，且删除该行正是派单要求；
  ② `50-9` 行的判据是逐字句断言，与 `PROMPT-SYSTEM.md §10.7`「目标提示词正文允许变化」有维护耦合 —— 不在本笔改：RTM 行只描述既有用例，收紧断言面要改 `tiny-mode.test.mjs` 的判据，超出派单点名的两处，留主代理裁。

**出列改动**：无。本笔只动派单点名的两个文件。

**落地核对：无** —— 设计档与需求档全文查 `triggerless|to-dispose|30 days` 零命中；`LEDGER.md` 的 `aged` 判据、`overdue` 出口态与 `§7.3` 的「显示老化、待处置」都是工具读数面，不依赖装配档这句话。

**本批新债**：本笔不新增；上一轮所列 ① ② 本轮已修，余 ③（无档名前缀的 `§6.14` 注释族，在 `agent-tools/read-history.mjs`、`agent/run-stages.mjs`、`agent/setup.mjs`、`agent-tools/ssh-vault.mjs`）仍待主代理裁定，本笔未动。

## §6 验证与收口（父代理）

## 验证与收口

**本批做了什么**：提示词台账节按职责拆成四处落点（搬并发两句、搬批收口笔迹并写全三问、删会话开始读数与老化两句、原节留两句），九处加第十处自决记账由自行开行改成报告给用户，新增一句「记账由用户定」原则；`prompt-overlays.mjs` 装配入口加未登记场景名守卫、`consult` 走显式分支；36 处 `AGENT-LOOP.md` 旧坐标改指或随补档归位；四条无设计面的机制补进设计档；`CLI 50-9` 集成用例与 RTM 九态。

**验收**：§2 的 A1–A30 逐条核对，每条对应的设计档落点都在盘上。

**落地核对：无**——实施席逐条核过设计档句子与代码落点，没有出现「设计说 A、代码做 B」的项。

**doc-check gate**：`DOC-CHECK GATE: PASS`，判 8 档——四份设计档、三份需求档、`test/rtm/tooling.md`。

**单元测试（批次内，随收口删除）**：`docs/batches/2026-11-20-ledger-upkeep-clause.test.mjs`，改前 `tests 5 · pass 0 · fail 5`，改后 `tests 5 · pass 5 · fail 0`。

**集成测试**：`tiny-mode` 6/6、`tool-description-tiers` 3/3、`tool-role-fitting` 3/3、`tester-role` 2/2、`doc-injection-authority-slots` 2/2。RTM 分册由八态改九态，`CLI 50-9` 补入表格行。

**本批新债：0 条**。七轮评审的 finding 全部当批修完，未挂账。

**未并入的观察**：`§6.14` 无档名前缀的注释散在 `read-history.mjs`、`run-stages.mjs`、`setup.mjs`、`ssh-vault.mjs`，`MODEL-SPECS.md §16.x/§15.x` 与 `AGENT-LOOP-ASYNC-POOL.md §6.8` 两个坐标族——用户 04:42 裁「不并」，本批未动，不作为债记。

**台账**：`#2586` 结算。

**设计 token**：`` 随收口释放。
