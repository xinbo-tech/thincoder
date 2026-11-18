# 2026-11-18 · doc-check-no-count
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 18:44 原话：「计数这玩意儿不是一直在变的吗？！拿计数当判据日子就不用过了！」——`DOC-CHECK.md` §6.4 整段以计数陈述纪律落点，且 D21 在两份清单里重复出现。。
> 台账 = #2550（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = ed10bb59c86fb4ab84ebd2322375c5a5cff90dba
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 已定决定

- **已定决定**：`docs/core/design/DOC-CHECK.md` §6.4 里的计数全部删除，只列载体名 · 用户原话：「计数这玩意儿不是一直在变的吗？！拿计数当判据日子就不用过了！」 · 时间：2026-11-18 18:44

**为什么**：计数是会变的。写进状态档的数是「写那一刻的盘上事实」，任何一次增删都让它变假，而读者照它行事。前一批（台账 #2549）就是为了修一个数的值，修法却是换另一个数——方向本身就是错的。项目自己的 D12 早写明规格面不携带绝对读数，§6.4 一直在违反它。

### 现状（本轮实读，逐条引用原文）

- 「本档内这条纪律的落点**只有一处**，另有一条判据指针」——数了一次。
- 「落点就是**这一处**」——又数一次。
- 「本档之外另有**三处**各自表达」——第三次。
- 「**那两处**提示词的原文归提示词档自己」——第四次。

且 `discipline-engineering.md` 的 D21 条在上下两份清单里**各出现一次**：上清单写「判据在同节；同一条也写明批内只走 `gate`」，下清单又作为「三处」之一列出。这是评审两轮都抓到的同一处。

### 改法

把数字从这段里拿掉，只留名字。两份清单合一份——D21 只出现一次，其余载体各一行。改后这段不再陈述任何数目，增删载体时不必回头改数。

### 边界

- 只动 `docs/core/design/DOC-CHECK.md` §6.4 这一节。
- 不动规则本身：批内只走 `gate`、判域 = 本批变更区，一字不改。
- 不动需求侧 `docs/core/requirements/DOC-CHECK.md` 的 F13。
- 不新增载体，也不删既有载体。

### 范围扩展（用户第二道指令）

用户原话：「查一下提示词，看看到底还有哪些地方在拿计数当判据！……都给我盘出来改掉！」

盘查读数（node 行扫描，`thincoder-core/prompts/**` 共 101 档）：

- **提示词面零处**。宽扫的十处命中逐条看都不是判据：`advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md` 共八行「§3 一个字都不用提」是成语；`tool-doc-check.md` 的「第 3 段 412 字，超过 300」是回执样例；`tool-doc-graph.md` 的「at most 200 edges」是真实输出上限；`tool-insert-after.md` 首行是别名文本。
- **设计档五处**，与本批同病：

| 档 | 原文 | 病 |
|---|---|---|
| `docs/core/design/DOC-DISCIPLINE.md` | 「怎么检查（**只判三件事**：一段太长 · 拿行号做锚 · 悬空指针）」 | 三件已具名，数目多余 |
| `docs/core/design/PROMPT-SYSTEM.md` | 「检索面是标识、标题、别名（§3）与正文**四处**的并集」 | 四项已具名，数目多余 |
| `docs/core/design/PROMPT-SYSTEM.md` | 「常驻面只说明何时查询及**三个动作**」 | 数目独立存在，名字不在此处 |
| `docs/core/design/PROMPT-SYSTEM.md` | 「检索链按概念拆成**三个具名函数**：……」 | 三个已具名，数目多余 |
| `docs/core/design/PROMPT-SYSTEM.md` | 「体量**分四项**分别测量——……」 | 四项已具名，数目多余 |

**边界据此扩为**：除 §6.4 外，同轮改上述五处——删去数目、名字保留；`PROMPT-SYSTEM.md`「三个动作」一处须把动作名就地写出，不留读者自己去找。其余边界不变（不动规则本身、不动需求侧 F13、不新增也不删载体）。

### 自动推进

- **自动推进**：本批全链（设计 → 评审 → 实施 → 收口），中间不再逐停 · 自 2026-11-18 18:44 · 用户原话：「都给我盘出来改掉！烦透了！」

### 更正：上一段「范围扩展」的目标错了四条（父代理自纠，2026-11-18 18:50）

用户原话：「你不觉得你查询的方式有点蠢吗！你找出来的这些是正确目标吗！」

**方法之错**：我按「数词 + 量词」这个句法形去搜，抓到的是枚举，不是缺陷本身。缺陷只有一种形——**数在那儿，而集合不在读者眼前**：要么没列，要么列在别处、各自会漂。

按这个判据重判上表五条：

| 处 | 重判 |
|---|---|
| `DOC-DISCIPLINE.md`「只判三件事：一段太长 · 拿行号做锚 · 悬空指针」 | 清单紧接在后，数是装饰 → **不是缺陷，不改** |
| `PROMPT-SYSTEM.md`「标识、标题、别名（§3）与正文四处的并集」 | 四项就在句中 → **不是缺陷，不改** |
| `PROMPT-SYSTEM.md`「常驻面只说明何时查询及三个动作」 | 只有数，名字不在此处 → **是缺陷，要改** |
| `PROMPT-SYSTEM.md`「检索链拆成三个具名函数：……」 | 三个全列 → **不是缺陷，不改** |
| `PROMPT-SYSTEM.md`「体量分四项分别测量——……」 | 四项全列 → **不是缺陷，不改** |

**最终目标收为两条半**：

1. `docs/core/design/DOC-CHECK.md` §6.4——两份清单重叠，D21 条各出现一次，「一处」与「三处」互相矛盾。改法 = 并成一份清单，D21 只留一行，删去全部计数。
2. `docs/core/design/ADVISOR-CONVERGENCE.md` §「提示词落点」——「提示词落点合计五处……五处措辞不得互相矛盾……五处同改」，一句里数三遍。改法 = 删去三处计数，五条清单原样保留。
3. `docs/core/design/PROMPT-SYSTEM.md` §工具描述——「常驻面只说明何时查询及三个动作」，动作名不在此处。改法 = 就地写出 `list` ∥ `search` ∥ `get`。

**笔域随之收为两档**：`DOC-CHECK.md`、`ADVISOR-CONVERGENCE.md`、`PROMPT-SYSTEM.md` 三档仍是笔域，但只改上述三处；`DOC-DISCIPLINE.md` 撤出笔域，一个字不动。

### 真判据找到了：`DOC-CHECK.md` §8 读数半（父代理，2026-11-18 18:54）

用户原话：「那7处是计数！你要改的是哪里用计数做判据！」

上面那张表列的「五处」全是**有计数**，不是**拿计数当判据**——清单就在旁边时，那个数只是装饰。真判据只有一处，是拿记下来的数去和盘上实况比、对不上就拒：

**`docs/core/design/DOC-CHECK.md` §8.3「判定」表**逐字：

> | 字符串 | 快照中存在该文件 | 表中数字必须等于快照内容行数 |

**同节 L196** 逐字：

> 缺少行、缺少数值或数值不符都明确拒绝。基线不可判同样拒绝，因为此时无法完成核对。

**`docs/core/design/DOC-DISCIPLINE.md` D7「变更留痕 + 核销同步」**逐字：

> 每批收口跑一次核销同步清单——角色表 · 状态行 · **计数** · 指针 · 待办勾销（含前批遗留）· 修正轮落地 · 搁置与暂缓批复核 · 用户文档面 · 落地核对 · 台账可见面。

「计数」是收口清单里的一项，意思是收口得核一遍数对不对。

### §8 只有一半有病

- **读数半（§8.1–§8.4）**：要求批档 §2 里记的数 == 批起快照的内容行数，不符即拒。文件一改数就过期，过不了就卡死。**有病，删。**
- **越线方案半（§8.5）**：§8.5 逐字「基准 = 收口时盘上的内容行数（量法同 §8.2）。本半既不读批起快照，也不读 git」——实测不是记账。**没病，留。**

**改法**：删掉读数半整节（§8.1 的「行数」列取值契约 · §8.2 的批起快照基线 · §8.3 的比对判定 · §8.4 的缺读数拒文），保留越线方案半并改称唯一的一半；判一个档大不大，用收口实测，不再跟 §2 里记的数比。D7 的「计数」随之从收口清单移除。

**连带要改的载体**（同一条规则散在几层，D11 逐层同改）：

- `docs/core/design/DOC-CHECK.md` §8 全节、§11 验收回指里「读数半」那一条、§7 落点表的 `assertTierPlan` ∥ `countContentLines` 说明
- `docs/core/design/DOC-DISCIPLINE.md` D7 的「计数」
- `docs/core/design/BATCH-RECORD.md` §2 机读清单要「行数」列的那一段
- `docs/core/requirements/DOC-CHECK.md` 的 F5（需求侧，主 agent 笔域，本批不派设计席）
- `thincoder-core/prompts/knowledge/tool-doc-check.md` 的机读清单段（提示词 = 产品代码面 = eng-coder 笔域，本批不派设计席）

**笔域据此再扩**：`docs/core/design/DOC-CHECK.md` §8 与 §11、`docs/core/design/DOC-DISCIPLINE.md` D7、`docs/core/design/BATCH-RECORD.md` §2 的机读清单段。需求档与提示词两处由主 agent 单独排批，不在本批设计席的笔域内。

### 定论：判据本体在代码里，不在文档里（父代理，2026-11-18 18:56）

用户原话：「你刚才说与盘上不符那个，是 doc_check 找出来的吗？你肯定找错地方了。」

**对。不是 `doc_check`。** 那句话出自 `thincoder-core/agent-tools/batch-tier-gate.mjs`——批次收口第 ⑤ 臂（档位臂），不是文档检查。

判据本体是同档 `readingGapOf` 的最后一行：

```js
const n = Number(cell)
return n === baseLines ? null : `写的是 ${n}，基线是 ${baseLines}`
```

`n === baseLines` = 批档 §2 机读清单第三列记的数**必须等于该档在批起快照上的内容行数**。同档档头 L17 自己写着它的实质：

> **读数支的实质是「与基线一致」，不是「有没有数」**：只查有没有数，写个 1 也能过。

`docs/core/design/DOC-CHECK.md` §8 是这条判据的**规格**，代码是判据**本体**；改代码才是改判据，改文档只是改规格。

### 本批最终范围（本条为准，其上各节凡与之冲突的以本条为准）

| # | 落点 | 改什么 | 笔域 |
|---|---|---|---|
| 1 | `thincoder-core/agent-tools/batch-tier-gate.mjs` | 删读数支：`readingGapOf` ∥ `readingFindingsOf` ∥ `tierReadingHeader` ∥ `tierBaselineError` ∥ `TIER_READING_DISPOSAL`，以及 `assertTierPlan` 里的 ① 支与 `rows` 只服务它的那段。**保留越线方案支（②）**——它的基准是收口实测（`contentLinesOf` 读盘），不是记账 | eng-coder |
| 2 | `docs/core/design/DOC-CHECK.md` | 删 §8 读数半（§8.1 行数取值 · §8.2 批起快照基线 · §8.3 比对判定 · §8.4 缺读数拒文），越线方案半改称全文；§7 落点表与 §11 验收回指随之改 | eng-designer |
| 3 | `docs/core/design/DOC-DISCIPLINE.md` | D7 收口同步清单里去掉「计数」一项 | eng-designer |
| 4 | `docs/core/design/BATCH-RECORD.md` | §2 机读清单不再要求「行数」列；表形收为两列 | eng-designer |
| 5 | `docs/core/requirements/DOC-CHECK.md` | F5 去掉行数义务 | 主 agent |
| 6 | `thincoder-core/prompts/knowledge/tool-doc-check.md` | 机读清单段去掉行数 | eng-coder |

**不走本批的**：`ADVISOR-CONVERGENCE.md`「合计五处」与 `PROMPT-SYSTEM.md`「三个动作」是本批上一轮误列的枚举，**撤回，不改**。评审提示词里那七处「and the counts」只是产出一个数，不是判据，**不改**。

**先后**：设计席先改第 2–4 条（规格面），评审通过后 eng-coder 改第 1、6 条（本体与提示词），第 5 条主 agent 同批落。规格先于本体，因为代码要按规格删。

### 这条规则散在五层，逐层同改（父代理，2026-11-18 18:59）

设计席 `#7` 上抛的第一条把面掀开了：不只是设计档与代码，**标准层也在要求记行数**。逐层实读如下（原文逐字）：

| 层 | 档 · 位置 | 逐字 |
|---|---|---|
| 标准 | `docs/core/standards/CODE-TIER.md` §2.2 | 「每个改动代码文件都必须在当前过程记录中携带批起快照的内容行数；快照没有该文件时写字面 `新`。」 |
| 标准 | 同档 §2.2 末段 | 「读数量法 = `countContentLines`，实现位于 `thincoder-core/agent-tools/batch-tier-gate.mjs`。基线判定与拒绝语义见 `docs/core/design/DOC-CHECK.md` §8。」 |
| 标准 | `docs/core/standards/METHODOLOGY.md` F-R24a | 「代码受影响文件及原始行数住当前过程记录；设计状态文档不写一次读数」 |
| 需求 | `docs/core/requirements/DOC-CHECK.md` F5 段 | 「表带第三列「行数」：该档在批起快照上的内容行数……档位闸据此判读数有没有报、报得对不对」 |
| 需求 | `docs/core/requirements/TESTING.md` F35 | 「代码原始行数按 `docs/core/design/DOC-CHECK.md` §8 写入当前批次机读清单」 |
| 设计 | `docs/core/design/DOC-CHECK.md` §8 | 读数半（§8.1–§8.4） |
| 代码 | `thincoder-core/agent-tools/batch-tier-gate.mjs` | `readingGapOf` 的 `n === baseLines` |
| 提示词/骨架 | `thincoder-core/agent-tools/batch-skeleton.mjs` ∥ `thincoder-core/prompts/persona-eng-designer.md` | 「围栏内三列表（表头 \| 档 \| 分拆方案 \| 行数 \|）」 ∥ "reported in the third column of batch record §2's affected-files table" |

**为什么必须同改**：只删代码不删标准，标准写着「必须携带批起快照行数」而代码不再查——下一个读者按标准写、按代码被放行，两边都不报。那正是本批要消的那种对不上。D11 的判决就是这条：一条规则散在几层就几层同改，留一层不改，那一层就成了下一轮的指令。

**需求层两处已改（父代理笔，2026-11-18 18:59）**：

- `requirements/DOC-CHECK.md` F5 段现文：「**F5 的「机读清单」指什么**：批档 §2 里那一段——块头是行首粗体「**受影响文件（机读清单）**」，或同名小标题行（`### 受影响文件（机读清单）` 一类，标题文字须以该名字结尾）；其下是一张连续的表，一行一档，只列代码档（源 ∥ 单测）。形与判法单源 = `docs/core/design/DOC-CHECK.md` §8。」——删去「表带第三列「行数」……据此判读数有没有报、报得对不对」整句。
- `requirements/TESTING.md` F35 现文：「| F35 | 判据与读数 | 判据必须在正确实现上可通过；状态文档不写一次读数 |」——删去「代码原始行数按 … 写入当前批次机读清单」。

**标准层两档与设计档三档派 `#7`**（已 send 裁决，本轮并入第 2–4 条一起改）：`CODE-TIER.md` §2.2 删「携带批起快照内容行数」义务与量法指向、保留越线分拆那一半；`METHODOLOGY.md` F-R24a 改成「代码受影响文件住当前过程记录」，去掉「原始行数」；`DOC-CHECK.md` §8 删读数半；`DOC-DISCIPLINE.md` D7 去掉「计数」；`BATCH-RECORD.md` 改指 §4.18.1 取材判据句。

**第 1、6 条派实施轮（eng-coder）**：`batch-tier-gate.mjs` 删读数支、`batch-skeleton.mjs` 与 `persona-eng-designer.md` 去第三列、`prompts/knowledge/tool-doc-check.md` 机读清单段去行数。**RTM 六条用例**（7-19 ∥ 7-20 整条；7-31 ∥ 7-32 ∥ 7-33 ∥ 7-34 部分）断言的是被删的读数支，归第 1 条实施轮一并改，§2 须写明哪几例、改什么。

## 评审轮次 1 裁决（2026-11-18 22:58）

评审判 **changes-required**（🔴 3 · 🟡 7 · 🔵 1），**十一条全部接受**，派 eng-designer 修补轮一轮改完。

### 三条 🔴

| # | 内容 | 处置 |
|---|---|---|
| 🔴1 | 设计 §2.3 让 `assertTierPlan` 不再接 `baseTextOf`，而它唯一调用方 `batch-closeout.mjs` 仍逐字传 `baseTextReaderOf(abs, root)`；该档既不在 §2.5 十个落点、也不在机读清单 | 该档进两个清单；写明 `baseTextReaderOf` ∥ `gitPathOf` 的去向（删 ∥ 留作他用）；该档 §⑤ 那段讲旧逻辑的注释同批收正 |
| 🔴2 | `test/integration/batch-close-gate.test.mjs` 697 行，越设计时线 500，而 §2 既无分拆方案也无「不拆」理由；§2.4 只数了清单里那三档，没数这份 | 补分拆方案 ∥ 写明「不拆」理由；§2.4 档位结论按实读重算，含这一档 |
| 🔴3 | `CLI 7-32` ∥ `CLI 7-34` 被写成「一个字不动」，但两处失败半段都断言 `/tier-reading gate/`，该串由读数支产生——读数支一删，两个 `assert.rejects` 不再 reject，用例转红 | 设计席给处置方案：改写用例（换一条可证伪的路径）∥ 连同 7-19 ∥ 7-20 一并删并写明理由。**7-34 要单独交代**：它的证明力靠「放行即证它没进判域」立论，读数支没了这句证明不成立，**不是变红，是变成一句不成立的证明** |

### 七条 🟡 与一条 🔵

| # | 处置 |
|---|---|
| 🟡4 | `guard.md` §8.5 指针随重编号改 §8.3；「三道并行前置」删一道后计数同步 |
| 🟡5 | §2 补「最近先例」行（§2.9 那个是三问，不是先例） |
| 🟡6 | §2.12 勘察证据补库外半句 |
| 🟡7 | 集成 delta 补交互组件 ∥ 业务可观测结果 ∥ 需求回指 ∥ 进入口四个字段 |
| 🟡8 | §2.5 第 10 条把两种处置定死，不留实施者选——两种选择会改变 §8.3 的写法 |
| 🟡9 | §2.4 档位结论补量法，让读者能复算 |
| 🟡10 | `batch-segment-vocab.mjs` 注释不再教「第三列是读数格、由消费面判」——删完没有消费面了 |
| 🔵11 | §2.9「九处」与 §2.5 十条对齐 |

### 本轮不做

只修上述十一条，不扩范围。**§6.4 不在本批**——它已拆成台账 #2553，另起一批处理。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

### 2.1 本批条目（覆盖台账 #2550）

| # | 条目 | 归属 | 本席这一笔 |
|---|---|---|---|
| 1 | 删掉档位臂的读数支（判据本体 = `thincoder-core/agent-tools/batch-tier-gate.mjs`） | eng-coder | 不在本席笔域；本席给它规格（§2.3） |
| 2 | `docs/core/design/DOC-CHECK.md` §8 收成越线方案一支，§1 ∥ §7 ∥ §11 随之改 | eng-designer | 已落 |
| 3 | `docs/core/design/DOC-DISCIPLINE.md` D7 收口清单去「计数」 | eng-designer | 已落 |
| 4 | `docs/core/design/BATCH-RECORD.md` 去三列断言与假边界 | eng-designer | 已落（真实落点见 §2.5 第 6、7 条） |
| 5 | `docs/core/requirements/DOC-CHECK.md` F5 去行数义务 | 主 agent | 不在本席笔域 |
| 6 | 提示词与骨架去行数：`prompts/knowledge/tool-doc-check.md` ∥ `agent-tools/batch-skeleton.mjs` ∥ `prompts/persona-eng-designer.md` | eng-coder | 不在本席笔域 |
| 7 | 标准层同改：`standards/CODE-TIER.md` §2.2 去读数义务 · `standards/METHODOLOGY.md` F-R24a 去「原始行数」 | eng-designer（父侧裁定并入本批） | 已落 |

### 2.2 机制设计：只判方案，不判记账

本批只改一条规则：批档 §2 的「受影响文件（机读清单）」承载**方案**，不再承载**读数**。收口面因此只剩一支判据——收口时盘上越过收口线的码档，方案格里有没有可用方案。

**为什么删读数支**：读数比对的是 §2 里记下的数与批起快照。那个数从写下那一刻就开始过期，而本批实施改的就是这些档——档一改，读数必然不等于盘上实况，门于是拿一个注定为假的值去卡一次正确的改动。用户原话（§1 已定决定）：「计数这玩意儿不是一直在变的吗？！拿计数当判据日子就不用过了！」

**为什么留越线方案支**：它问的是另一件事——这一档现在多长、长到要不要拆。基准是收口实测（`contentLinesOf` 读盘），不读任何记账，所以没有上面那条病。两条线各归各时点：设计时线（500）归设计席自觉，收口线（800）归收口门，本批一个字不动。

**为什么标准层也要同批改**：父侧裁定原话「D11——一条规则散在几层就几层同改」。标准层留着「必须携带批起快照行数」，代码删了读数支，下一个读者按标准写、按代码被放行，两边都不报——所以 `CODE-TIER.md` 与 `METHODOLOGY.md` 进本席笔域，本批同改。

### 2.3 规格（eng-coder 照此删第 1 条）

删后 `assertTierPlan` 的判域与判法：

1. 取本批改动面里在盘的码档（`codeFilesOf`），逐档量收口时盘上的内容行数（`countContentLines`）。
2. 只对越过 `FILE_CLOSE_MAX` 的档，去 §2 机读清单里找它那一行（`rowFor`），判第二列（`planGapOf`）。
3. 越过而无可用方案 ⇒ 拒，点名该档、它的行数与收口线；有方案 ⇒ 放行；未越过 ⇒ 这一档不进判域。
4. 清单解析零行而档里有块名 ⇒ 仍出表形拒文（`tierListUnreadableError`），不逐档报缺行。它的拒文串点了 `| 档 | 分拆方案 | 行数 |`，表形收为两列后该句须同改成两列形。

5. **调用方同批改**——`assertTierPlan` 的唯一调用点在 `thincoder-core/agent-tools/batch-closeout.mjs` 的档位臂，现文逐字 `assertTierPlan(src, root, surface.judged, baseTextReaderOf(abs, root))`，同笔收成三参 `assertTierPlan(src, root, surface.judged)`。不改这一处，删了参数的门会按「缺参」拒每一次收口。
6. **只服务基线的两个函数随之退场**——`baseTextReaderOf` 与 `gitPathOf` 同笔删净。依据：在 `thincoder-core/agent-tools` 下 `gitPathOf` 只有一处调用，就在 `baseTextReaderOf` 内部（同档 `const gitPath = gitPathOf(top, root, relPath)`），没有第二个用户。`baseShaOf` 保留：收口路径自己还在用（同档 `const baseSha = baseShaOf(abs)`），首行导入不变。`assertTierPlan` 里那条 `typeof baseTextOf !== "function"` 的缺参拒文同笔删。
7. **同档 §⑤ 的门头注释同批收正**——档头那段与函数前那段（「① 读数支…② 越线方案支…基线内容由本档交进去」）都改成只剩越线方案一节。删掉的支不留一句还在讲它的注释：下一个读代码的人会照注释去找一个已经不存在的分支。

### 2.4 本档 §2 的表形与一句代价

本档 §2 的机读清单按**新表形（两列）**写：第 1 条删的就是读数支，第三列已无任何判据读它。代码改动落地之前，旧门会按「缺读数」拒这一份 §2——这正是第 1 条必须先于收口落地的原因，也是「规格先于本体」这条排序的代价，写在明处。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/batch-tier-gate.mjs | — |
| thincoder-core/agent-tools/batch-closeout.mjs | — |
| thincoder-core/agent-tools/batch-segment-vocab.mjs | — |
| thincoder-core/agent-tools/batch-skeleton.mjs | — |
| test/integration/batch-close-gate.test.mjs | 不拆（理由见本节末段） |
| test/integration/changed-surface-per-batch.test.mjs | — |
| test/integration/machine-list-head-form.test.mjs | — |
| docs/batches/2026-11-18-doc-check-no-count.test.mjs | — |
```

八档的读数（量法 = `countContentLines`，读的是盘上现状；复算 = `node -e` 载入 `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`，逐档读全文）：

- `batch-tier-gate.mjs` 297 · `batch-closeout.mjs` 444 · `batch-segment-vocab.mjs` 379 · `batch-skeleton.mjs` 461 —— 两条线都不越。
- `test/integration/batch-close-gate.test.mjs` 696 —— 越设计时线 500，不越收口线 800。
- `test/integration/changed-surface-per-batch.test.mjs` 240 · `test/integration/machine-list-head-form.test.mjs` 75 —— 不越。
- `docs/batches/2026-11-18-doc-check-no-count.test.mjs` 本批新建，按落盘长度算，此刻无读数。

**`test/integration/batch-close-gate.test.mjs` 的处置 = 不拆**，理由三条：

1. 它整份只服务一个 RTM 故事（`test/rtm/guard.md` 的 CLI 7「收口只判本批改过的档」），夹具已外置到同目录 `test/integration/close-gate-fixture.mjs`，档内没有第二套可切出去的夹具。
2. 本批对它只做减法——删 7-19 ∥ 7-20 两例、改 7-33 一例的 setup，落盘后只会更短。
3. 唯一可切的缝是「档位门用例 ∥ 文档检查用例」，而删完那两例之后档位门在它里面只剩 7-33 一例，切出来是一个单例文件，换不来独立可验证的单元，只多一层跨档引用（`CODE-TIER.md` §3 的「不为满足数字而切碎连续逻辑」）。

它不越收口线 800，收口门对它那一格不启动。`batch-skeleton.mjs` 的 §2 模板与 `persona-eng-designer.md` 的第三列句已随父侧裁定并入第 6 条，不另立条目。

### 2.5 设计落点（逐处：改前 → 改后）

1. **`DOC-CHECK.md` §8**——整节改为「码档行数门：收口线的越线方案」，只判一件事。§8.1 删行数取值契约（两种合法值、缺读数即拒），表形收为两列 `| 档 | 分拆方案 |`；§8.2 删批起快照基线，只留 `countContentLines` 量法；原 §8.5 的越线方案支移为 §8.3 并成为唯一一支；原 §8.4 零行清单拒文保留编号，只把「表须 2–3 列」改成两列形。
2. **同档 §1 末句**——「只服务批次档位与读数门」→「只服务批次收口线的判定」。
3. **同档 §7 落点表**——`batch-tier-gate.mjs` 一行删去「读数比对」。
4. **同档 §11 验收回指**——§8 的三条按一支重写：放行侧 = 越线档有可用方案；拒绝侧 = 越线档无方案（点名档、行数、收口线）∥ 清单零行的表形拒文。
5. **`DOC-DISCIPLINE.md` D7**——收口同步清单去掉「计数」一项，其余八项与「为什么」一字不动。
6. **`BATCH-RECORD.md` §4.18.1 取材判据首句**——「在盘的码档，§2 有没有它的行」→「在盘的码档，越过收口线的那一档 §2 有没有它的方案行」；同节「被别的批认领的档只报不判」的「不判读数」→「不判它的方案行」。
7. **同档 §4.18.1 边界**——「不改档位门第三列与批起基线的比对规则」「不改 §2 机读清单的三列语义」两句在本批之后是假话，按 D8 合并为一句现状陈述「不改档位门的越线判定与拒文」。
8. **`CODE-TIER.md` §2.2**——「每个改动代码文件都必须在当前过程记录中携带批起快照的内容行数」整条义务删除，改为「越过收口线的代码文件，过程记录里须有它的方案；未越线的文件不要求有行」；§2.2 末句的「基线判定」改「判定」，两处 `§8.5` 指针改 `§8.3`。
9. **`METHODOLOGY.md` F-R24a**——「代码受影响文件及原始行数」→「代码受影响文件」；验收格「文件清单、基线读数和档位结论」→「文件清单与档位结论」。
10. **`batch-segment-vocab.mjs` 的注释（🟡10）**——`machineListRowsOf` 头注现教「第三列「行数」是追加的读数格…由消费面按「该列没有数」判」，返回形注释还写着「缺列与空格在这里同判「缺读数」」。读数支删完没有消费面了，两处同笔收正为「第三列是存量批档的历史格，无判据读它」与「`reading` 是一个不再被判的返回字段」。签名与返回形不动：存量三列表还在盘上，收了返回字段等于把历史记录读成缺件。**同笔收住 §8.3 那条提示词指针，只此一种处置**：第 6 条删的是 `persona-eng-designer.md` 那条里「one number per code file」半句（第三列已不存在，这句留着就在教旧表形），讲收口线数值的那一句保留——那是 800 在提示词面唯一的承载处；§8.3 对它的称法改成按话题点名（「affected-file table 条里讲收口线数值的那一句」），不再引那句被删的英文。指针因此不悬空，也不留第二种走法。

### 2.6 测试覆盖

**单测**：`docs/batches/2026-11-18-doc-check-no-count.test.mjs`（随批档同址同名，收口删）。两侧都要读到：

- 越线无方案 ⇒ 拒，点名档 ∥ 行数 ∥ 收口线。
- 越线有方案 ⇒ 放行；只越设计时线的档 ⇒ 不进判域、放行。
- 删掉那一支的失败面（缺读数、读数与基线不符）随判据一起退场——那是本批的意图，不是遗漏。

**集成增量（对 `test/RTM.md`）**——一行一例，四个字段分别是交互组件、业务可观测结果、需求回指与进入口：

| 编号 | 本批处置 | 交互组件 | 业务可观测结果 | 需求回指 | 进入口 | 落在哪个文件 |
|---|---|---|---|---|---|---|
| `CLI 7-19` | 删（整条；编号不复用） | `batch` close ⟷ `assertTierPlan` ⟷ 机读清单表行 | 收口放行 ∥ 拒绝不再读第三格，判域只剩越线方案 | 无（`requirements/DOC-CHECK.md` F5 现文不再要行数） | 真 `batch close` | `test/rtm/guard.md` CLI 7 表 ∥ `test/integration/batch-close-gate.test.mjs` ∥ 任何引用该编号处 |
| `CLI 7-20` | 删（整条；编号不复用） | 同上 | 同上 | 同上 | 真 `batch close` | 同上 |
| `CLI 7-31` | 改 setup：夹具表改两列，拒文期望改「表须两列」 | `batch` close ⟷ `machineListHeadOf` ⟷ `tierListUnreadableError` | 块头形读得出 ⇒ 放行；读不出 ⇒ 一条表形拒文、不逐档报缺行 | F5（机读清单的块头两形） | 真 `batch close` | `test/rtm/guard.md` CLI 7 表 ∥ `test/integration/machine-list-head-form.test.mjs` |
| `CLI 7-33` | 改 setup：去第三列，两列表，越线档第二列填 `—` | `batch` close ⟷ `contentLinesOf` ⟷ `planGapOf` | 越线无方案 ⇒ 拒并点名 `860 > 800`；补方案 ⇒ 放行；只越 500 的档不进拒文 | `CODE-TIER.md` §2.2 | 真 `batch close` | `test/rtm/guard.md` CLI 7 表 ∥ `test/integration/batch-close-gate.test.mjs` |
| `CLI 7-32` | 改写（见本节下文） | `batch` close ⟷ 改动面取材（归属表 ∥ 计划面）⟷ `assertTierPlan` | 邻批认领得到 ⇒ 只进 `[changed surface]`、收口放行；认领不到 ⇒ 该档照判、越线无方案 ⇒ 拒并点名 | `BATCH-RECORD.md` §4.18.1 | 真 `batch close` | `test/rtm/guard.md` ∥ `test/integration/changed-surface-per-batch.test.mjs` |
| `CLI 7-34` | 改写（见本节下文） | 同上 | 区间内被认领 ⇒ 只报不判、放行；区间外 ⇒ 照判、越线无方案 ⇒ 拒并点名 | `BATCH-RECORD.md` §4.18.1（区间上界） | 真 `batch close` | 同上 |

**两例改写而非删**：7-32 ∥ 7-34 断的是 `BATCH-RECORD.md` §4.18.1 的取材规则（写时归属 ∥ 认领收窄 ∥ 区间上界），那条规则本批一个字不动；删掉等于拿一条活规则的覆盖换一次省事。

- **7-32**：失败半段原本断 `/tier-reading gate/`，读数支一删就不再 reject。改法 = 夹具把 `beta.mjs` 写到越过收口线（`countContentLines` ≥ 801），失败半段改断 `/tier-plan gate/`；前半的 `gamma.mjs` 也写到越线，使「放行即证它没进判域」重新成立。
- **7-34**：同样把区间内的 `alpha.mjs` 与区间外的 `delta.mjs` 写到越线。前半靠「越线无方案却放行」立论——读数支没了这句不成立，不是变红，是变成一句不成立的证明；后半断 `/tier-plan gate/` 并点名 `delta.mjs`。
- **落档**：`changed-surface-per-batch.test.mjs` 的夹具与两例断言归第 1 条实施轮，`guard.md` 的两行叙述随它改。

`guard.md` CLI 7 的节注与态列表：`§8.5` 那个指针本轮由本席改成 §8.3——§8 已重编号，它当时就悬空了。其余随测码走：节注的「三道并行前置」收成两道、`不判读数` 改 `不判方案行`、7-19 ∥ 7-20 两行与两条态条目、7-31 ∥ 7-33 的 setup 叙述、7-32 ∥ 7-34 的重述，都归第 1 条实施轮——读数支今天还在代码里，先把文档改成两道，就等于让文档说一件尚未发生的事。

### 2.7 验收对照（读者读哪里、什么算不对）

| 条目 | 读哪里 | 什么算不对 |
|---|---|---|
| 1 | 改后 `batch-tier-gate.mjs` 全文 ∥ `batch-closeout.mjs` 的档位臂调用点与两个被删函数 | `readingGapOf` ∥ `readingFindingsOf` ∥ `tierReadingHeader` ∥ `tierBaselineError` ∥ `TIER_READING_DISPOSAL` 任一符号仍在；`assertTierPlan` 仍收 `baseTextOf`；`baseTextReaderOf` ∥ `gitPathOf` 仍在该档；越线方案支不再拒 |
| 2 | `DOC-CHECK.md` §8 全节 ∥ §1 末句 ∥ §7 ∥ §11 | 出现「批起快照」「读数与基线」任一字样；§11 仍写「两半」 |
| 3 | `DOC-DISCIPLINE.md` D7 要求句 | 清单里仍有「计数」 |
| 4 | `BATCH-RECORD.md` §4.18.1 首句与边界 | 仍有「三列语义」∥「第三列与批起基线的比对规则」；首句仍要求非越线档有行 |
| 5 | `requirements/DOC-CHECK.md` F5 释义段 | 仍写「表带第三列『行数』」——它与本档 §8.1 同源，第 5 条不落则两层对不上 |
| 6 | 提示词与骨架三档 | `tool-doc-check.md` 仍写 three-column table；`batch-skeleton.mjs` 仍写「三列表」与「第三列：…」；`persona-eng-designer.md` 仍写「one number per code file」 |
| 7 | `standards/CODE-TIER.md` §2.2 ∥ `METHODOLOGY.md` F-R24a | 仍要求「携带批起快照的内容行数」∥「原始行数」；`CODE-TIER.md` 的指针仍写 `§8.5`（该编号已不存在，现为 §8.3） |

### 2.8 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D1 | 读数支整支删，不放宽为「可不填」 | 放宽后两种写法都合法，读者两种都见得到，过一季第三列又会长回来；而「与基线一致」在状态文档里根本无法长期成立 |
| D2 | 表形收为两列，解析对 2–3 格仍都收 | 存量批档里的三列表仍在盘上、仍是记录；收紧解析会把这些记录读成零行，把历史说成缺件。第三格无判据，写了也不判 |
| D3 | 收口线 800 与其量法一动不动 | 它的基准是收口实测，不读记账——本条的病不在它身上 |
| D4 | 规格先落、本体随后，代码改动须先于收口 | 代码要照规格删；旧门在新表形上会拒本档 §2（§2.4） |
| D5 | 7-32 ∥ 7-34 改写，不删 | 它们断的是 `BATCH-RECORD.md` §4.18.1 的取材规则，本批一个字不动；把夹具那一档写到越线，两例就能用一条活着的判据断同一件事——删掉是拿活规则的覆盖换一次省事 |
| D6 | `batch-close-gate.test.mjs` 不拆 | 一个故事、夹具已外置、本批对它只做减法、唯一可切的缝切出单例文件（§2.4 末段） |

### 2.9 先例三问（本批零新增落点）

本批不新建机制、不新建接口、不新建落点：§2.5 的十处全是删除、改词与收指针。已查无新建面 ⇒ 「住哪 ∥ 叫什么 ∥ 谁用」无适用对象。存量的落点按原坐标改，不搬家。

**最近先例**：结构上最近的是 `docs/core/standards/CODE-TIER.md` §2.3「两条线各归各时点」——本批沿它把收口线留、读数删：留下那支的基准是收口实测（读盘），删掉那支才是记账。反面最近的是台账 #2549 那一批，它为一个数改的是另一个数（§1 已定决定），正是本批要撤回的形。

### 2.10 父侧裁定（2026-11-18 18:57，三条全裁，按裁落地）

1. **标准层并入本批、进本席笔域**：删「携带批起快照内容行数」的义务与 L33 的量法指向，保留越线分拆那一半；F-R24a 改成「代码受影响文件住当前过程记录」。已落 = §2.5 第 8、9 条。
2. **骨架与 designer 提示词并入第 6 条**：`batch-skeleton.mjs` 的「围栏内三列表」与「第三列：该档在批起快照上的内容行数」∥ `persona-eng-designer.md` 的「reported in the third column of batch record §2's affected-files table」。
3. **第 4 条改指 §4.18.1 取材判据句**，不硬凑 §2 表形；两条边界句按 D8 处置（已合并成一句现状陈述）。已落 = §2.5 第 6、7 条。

### 2.11 边界（本批不做）

- **不动 §6.4**：它是本批起源，但最终范围表未列它。本席不扩面；那四处计数仍原样在盘，另起一笔才算数。已在上报里点明，等主 agent 排批。
- **不动** `ADVISOR-CONVERGENCE.md` 与 `PROMPT-SYSTEM.md`（§1 已撤回）。
- **不动** 需求侧 F13 与三项文档判据。
- **不动** 收口线数值、设计时线语义、`machineListRowsOf` 的 2–3 格容差。

### 2.12 证据线

**数据事实**：本设计对数据无助断言；判据面全部来自本轮实读。

- 依据 `thincoder-core/agent-tools/batch-tier-gate.mjs`「return n === baseLines ? null : `写的是 ${n}，基线是 ${baseLines}`」
- 依据同档「**读数支的实质是「与基线一致」，不是「有没有数」**」
- 依据 `thincoder-core/agent-tools/batch-segment-vocab.mjs`「2 格 ∥ 3 格都收，加列不移位」
- 依据 `docs/core/standards/CODE-TIER.md`「同一收口面还检查过程记录是否缺方案或缺读数」

**勘察证据**：

- 设计档：`docs/core/design/DOC-CHECK.md` §8 全节 ∥ `DOC-DISCIPLINE.md` D7 ∥ `BATCH-RECORD.md` §4.18.1
- 代码：`batch-tier-gate.mjs` 全文 ∥ `batch-segment-vocab.mjs` 的 `machineListRowsOf` 与 `machineListHeadOf`
- 标准层：`docs/core/standards/`（`CODE-TIER.md` §2 ∥ `METHODOLOGY.md` §5）
- 提示词面：`grep` 于 `thincoder-core/prompts`（机读清单 ∥ one number per code file）→ 两份承载
- **库外半**：改动面 = 五个设计/标准档 + 四个代码与测试档，无依赖清单、无上游 API、无协议实现；外部断言 = 零（本批不对任何外部系统下结论）⇒ B 类，未联网查。
- 集成面：`test/rtm/guard.md` 的 CLI 7 故事（7-19 ∥ 7-20 ∥ 7-31 ∥ 7-32 ∥ 7-33 ∥ 7-34）

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2.3 "不再接收 `baseTextOf`"; `batch-closeout.mjs` "assertTierPlan(src, root, surface.judged, baseTextReaderOf(abs, root))" |
    | 2 | 🔴 | New | §2.6 "落在哪个文件" 列点名 `test/integration/batch-close-gate.test.mjs`; §2.4 "三档都在设计时线（500）之下" |
    | 3 | 🔴 | New | §2.6 `CLI 7-32` ∥ `CLI 7-34` 两行 "一个字不动"; `changed-surface-per-batch.test.mjs` "assert.match(e.message, /tier-reading gate/" |
    | 4 | 🟡 | New | `test/rtm/guard.md` "判据 = 同档 §8.5；行 7-33"; §2.5 第 1 条 "原 §8.5 的越线方案支移为 §8.3" |
    | 5 | 🟡 | New | §2.9 "先例三问" (three-question check only) |
    | 6 | 🟡 | New | §2.12 "**勘察证据**：" (in-repo faces only) |
    | 7 | 🟡 | New | §2.6 表头 "编号 ∥ 现状逐字要害 ∥ 本批处置 ∥ 落在哪个文件" |
    | 8 | 🟡 | New | §2.5 第 10 条 "两种处置都不许留悬空指针" |
    | 9 | 🟡 | New | §2.4 "无需分拆方案。" (no量法 ∥ command) |
    | 10 | 🟡 | New | `batch-segment-vocab.mjs` "第三列「行数」是追加的读数格" |
    | 11 | 🔵 | New | §2.9 "九处全是删除与改词" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 7 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2.4 “`test/integration/batch-close-gate.test.mjs` 696 —— 越设计时线 500”; `countContentLines` pops one trailing empty segment |
    | 2 | 🟡 | New | `CODE-TIER.md` §2.2 「行数不写进过程记录，由收口面自己读盘量」 vs §2.4 「八档的读数（量法 = `countContentLines`」 |
    | 3 | 🟡 | New | §2.7 条目 2 「出现「批起快照」「读数与基线」任一字样」; `DOC-CHECK.md` §8.2 「不读批起快照，也不读 git」 |
    | 4 | 🟡 | New | `tierListUnreadableError` 「（收口前置门 · tier-reading gate）」; `machine-list-head-form.test.mjs` `/tier-reading gate/`; §2.6 「拒文期望改「表须两列」」 |
    | 5 | 🟡 | New | §2 placeholder 「第三列：该档在批起快照上的内容行数（量法 = `countContentLines`）」 vs §2.4 「按**新表形（两列）**写」 |
    | 6 | 🔵 | New | `DOC-CHECK.md` §1 「只服务批次收口线的判定」 vs `CODE-TIER.md` §7 「只由 `countContentLines` 计算」 |
    | 7 | 🔵 | New | §1 「**同节 L196** 逐字」; §2.10 「L33 的量法指向」 |
    | 8 | 🔵 | New | §2.6 「`docs/batches/2026-11-18-doc-check-no-count.test.mjs`（随批档同址同名，收口删）」, no run form in §2.7 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

| 轮次 | 用户原话 | 批准什么 |
|---|---|---|
| 起实施 | 「都自动跑完吧」 | 整批放行：批内各步不再逐步等话，含本批的实施起 |
| 清理遗留单测档 | 「清」 | 批准清掉 `docs/batches/` 下 11-16 批收口时漏删的单测档 |

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

本批第 1 条（判据本体）已落：档位臂由「读数支 + 越线方案支」两支收成一支付——收口时盘上越过收口线（800）的在盘码档，§2 机读清单那一行有没有可用方案。读数与批起快照的比对整支删净，调用方同笔收成三参，只服务基线的取值一族退场。设计档、标准层、需求档（§2.1 第 2 ∥ 3 ∥ 4 ∥ 5 ∥ 7 条）由各自笔域落，本席不越笔。

改动清单（逐档）：

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent-tools/batch-tier-gate.mjs` | 删 `readingGapOf` ∥ `readingFindingsOf` ∥ `tierReadingHeader` ∥ `tierBaselineError` ∥ `TIER_READING_DISPOSAL` ∥ `READING_NUM_RE` ∥ `NEW_TOKEN`；`assertTierPlan(src, root, changed)` 收三参、删 `baseTextOf` 缺参拒文；拒文收成一个 `tierRefusalError(planFindings)`；表形拒文改两列形；档头与函数注只剩越线方案一节 |
| `thincoder-core/agent-tools/batch-closeout.mjs` | 调用点收三参；删 `gitRun` ∥ `gitPathOf` ∥ `baseTextReaderOf` 与「本档读 git 的唯一一处」那段注；`execFileSync` ∥ `isAbsolute` ∥ `relative` 三个导入随之退场（`baseShaOf` ∥ `resolve` 保留）；§⑤ 两段注释与 `[changed surface]` 回执句改「方案行」 |
| `thincoder-core/agent-tools/batch-segment-vocab.mjs` | `machineListRowsOf` 头注与返回形注释收正（第三列 = 存量历史格、`reading` = 不再被判的返回字段）；签名与返回形不动 |
| `thincoder-core/agent-tools/batch-skeleton.mjs` | §2 模板占位改两列表、删第三列那句；门注释收到只剩越线方案支 |
| `thincoder-core/prompts/knowledge/tool-doc-check.md` | three-column table 改 two-column |
| `thincoder-core/prompts/persona-eng-designer.md` | 删「one number per code file」整条；500/800 那句保留（800 在提示词面唯一的承载处）；评审后前置自检 ② 的 "the reading that justifies each tier" 改 "how each tier was checked" |
| `test/integration/batch-close-gate.test.mjs` | 删 `CLI 7-19` ∥ `CLI 7-20` 与 `snapshotReadingOf`；7-33 setup 改两列 |
| `test/integration/changed-surface-per-batch.test.mjs` | 7-32 ∥ 7-34 改写：越线档写到 801 行、失败半段断 `/tier-plan gate/`；`countContentLines` 当越线前提的尺子 |
| `test/integration/machine-list-head-form.test.mjs` | 7-31 改断「两列」与 `/tier-plan gate/`；夹具块头注释改两列表 |
| `test/integration/close-gate-fixture.mjs`（**表外，已披露**） | 夹具 `record()` 的机读清单默认改两列、`reading` 选项退场 |
| `test/rtm/guard.md` | 7-19 ∥ 7-20 两行与两条态条目删（三十态 → 二十八态）、节注三道前置收两道、`不判读数` → `不判方案行`、7-31 ∥ 7-32 ∥ 7-33 ∥ 7-34 叙述随测码改 |
| `docs/batches/2026-11-18-doc-check-no-count.test.mjs`（**新建，收口删**） | 六例：越线无方案 ⇒ 拒（点名档 ∥ `801 > 800`）；越线有正向形方案 ⇒ 放行；只越设计时线 ⇒ 不进判域；正向形两个缺项 ⇒ 视同未填；清单零行 + 块名 ⇒ 表形拒文且不逐档报缺行；无在盘码档 ⇒ 不启动 |

### 决策披露

| # | 决定 | 理由 |
|---|---|---|
| 1 | 表外改 `test/integration/close-gate-fixture.mjs` | 夹具默认清单若留三列，7-31 ∥ 7-33 的「两列表」setup 就得各自手搓一份全文；表形已经是两列，夹具跟着走一处真源 |
| 2 | `tierListUnreadableError` 的门位串「tier-reading gate」→「tier-plan gate」 | 设计 §8.4 没点名这个串；读数支删完后「tier-reading」指一支已不存在的半支，留着就叫读者去找它。7-31 的断言同笔改 |
| 3 | 表形拒文第二条写成「表行的格数不在 2–3 格」 | 设计 §8.4 要它说「表须两列」，末句正是「一张连续的两列表（`\| 档 \| 分拆方案 \|`）」；第二条讲解析面真实容差（§8.1 明写 2–3 格都收），说成「不是两列」会把三格存量表说成读不出，与 §8.1 相反 |
| 4 | 逐档缺行句保留原文「§2 清单里没有这一档的行」 | 设计 §8.4 逐字引的就是这一句；本席一度改成「…的方案行」，内部审计指出那样 7-31 的 `doesNotMatch` 变成永远成立的断言（一条只能朝一个方向读的检查等于没检查），已改回 |
| 5 | `contentLinesOf` 的 `catch` 不新增拒绝分支（评审 🟡2 不动） | 设计 §8.2 只给「删掉 / 搬走 ⇒ 不进判域」一种跳过理由，没给「在盘但读不出」一支；为没有复现路径的输入新造拒文与拒因是设计决定，不是实施席的笔。（上抛项，见下） |
| 6 | `guard.md` 的「三十态」改「二十八态」 | 删两条用例后枚举与计数必须同拍改（D3）；数字是装饰，枚举才是判据 |
| 7 | 7-32 夹具里 beta 那一行给了正向形方案 | 7-32 后半要 B 自己收口走通；beta 越线且 B 自己的 §2 列着它，方案格写 `—` 会让 B 的收口被本批的门拒——那是夹具自造的死锁，不是要证的事 |

### 审计与评审轮次

| 轮 | 席 | 结论 |
|---|---|---|
| 内部发散审计 1 | explore（只读） | `terminal: clean`：§2 逐条覆盖、四类偏差零。两条 note：7-31 的 `doesNotMatch` 目标串对不上现码拒文（当即按决策 4 修正）；`tierInputMissingError` 的来历（核为既有入参守卫，本笔只改了它的文案，删掉基线那句） |
| 代码评审 1 | advisor（type=code） | `VERDICT: pass`：🔴 0 · 🟡 2（均标可选、不阻断）· 🔵 3。自修 1 轮：🟡1（designer 前置自检 ② 的措辞）∥ 🔵1（guard.md 7-33 去掉无人判的批起读数）∥ 🔵2（单测那个惰性 `.replace` 删掉、标题按真证到的写）∥ 🔵3（`countContentLines` 头注的「唯一消费面」改成按话题点名）。🟡2 按决策 5 保留并上抛 |
| 终态 | — | **clean**（无 🔴；两条 🟡 均不阻断：一条已自修，一条按设计边界保留） |

### 验收与读数（本批命令与其输出）

- 单测：`node --test docs/batches/2026-11-18-doc-check-no-count.test.mjs` ⇒ `tests 6 · pass 6 · fail 0`。
- 集成（本批改动的三个档）：`node --test test/integration/batch-close-gate.test.mjs test/integration/machine-list-head-form.test.mjs test/integration/changed-surface-per-batch.test.mjs` ⇒ `tests 20 · pass 20 · fail 0`。
- 文档交付门：`doc_check(mode:"gate", docs:["test/rtm/guard.md"])` ⇒ 首行 `DOC-CHECK GATE: PASS`。
- 越线读数（量法 = `countContentLines`，写本节时取）：八档全在收口线下——`batch-tier-gate.mjs` 214 · `batch-closeout.mjs` 394 · `batch-segment-vocab.mjs` 381 · `batch-skeleton.mjs` 457 · `batch-close-gate.test.mjs` 632（越设计时线 500、不越收口线 800，§2 末段已给不拆理由）· `changed-surface-per-batch.test.mjs` 257 · `machine-list-head-form.test.mjs` 75 · `close-gate-fixture.mjs` 197。
- 绝对值不住本节当判据：本节记的是关系与命令，真要复算就重跑上面几条。

### 集成面 delta（对 `test/rtm/guard.md`）

- 删：`CLI 7-19` · `CLI 7-20`（整条，编号不复用）。
- 改 setup：`CLI 7-31`（两列表 + 拒文期望「两列」）· `CLI 7-33`（去第三列）。
- 改写：`CLI 7-32`（越线档 + `/tier-plan gate/`）· `CLI 7-34`（区间内外两档都越线 + `/tier-plan gate/`）。
- 未集成测试验证的一侧：本席只跑本批改动面的三个集成档；全量集成套件与收口门由父侧在收口那一笔跑。

### 上抛（知会 / 待裁）

- `[上抛·知会]` `contentLinesOf` 的读错兜底（在盘、读不出 ⇒ 静默退出判域）是既有分支，本批按设计边界未动；若要给它一条拒文，属设计变更，请父侧排批。
- `[上抛·知会]` 本批单测档 `docs/batches/2026-11-18-doc-check-no-count.test.mjs` 仍在盘，按纪律由收口那一笔删净。

### 落地核对

**落地核对：无**

## §6 验证与收口（父代理）

## 交付核验（父侧实读，不采信自报）

| 项 | 读数 |
|---|---|
| 读数支删净 | `readingGapOf` ∥ `readingGap` 在 `thincoder-core` 全仓零命中 |
| `assertTierPlan` | 改为三参，不再接 `baseTextOf`；调用方 `batch-closeout.mjs` 同步 |

## 落地核对

无设计档句子被本次落盘弄成不实。

## 三处清单外改动（实施席自报，我判成立）

| # | 内容 | 判定 |
|---|---|---|
| ① | 表外改 `close-gate-fixture.mjs`——机读清单默认改两列，给 7-31 ∥ 7-33 各留一处真源 | 夹具跟不上，那两个用例就会拿旧表形断事，成立 |
| ② | 拒绝文本的门位串 `tier-reading gate` 改为 `tier-plan gate` | 留旧名会指向已删的半支判据，成立 |
| ③ | 逐档缺行句保留 §8.4 逐字引用的原句 | 一度改成「方案行」，会让 7-31 的 `doesNotMatch` 变成永远成立的断言——**实施席自己改回去了**，这是把「让测试变绿」与「让测试真能证明」分开，成立 |

## 遗留

`contentLinesOf` 在「档在盘但读不出」时静默退出判域，与「档不存在」在结果上分不开 ⇒ 记台账 #2556。

## 单测档

本批单测档 `2026-11-18-doc-check-no-count.test.mjs` 已删，读数留 §5；同目录 11-16 批收口时漏删的 `2026-11-16-digest-redeliver-marker.test.mjs` 按用户「清」一并删除。

## 本批新债

本批新债 1 条 + #2556
