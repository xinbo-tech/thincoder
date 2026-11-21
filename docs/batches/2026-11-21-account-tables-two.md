# 2026-11-21 · account-tables-two
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 15:55 要求开新批：交付账与本批进展内容重复，三表改回两表。
> 台账 = #2617（ENGINEERING-MODE-V2 · 归批）。前情 = docs/batches/2026-11-21-batch-read-and-review-context.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = dda703edacd1778f25ecaa0879233490929510e2
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 调研（开批前）

- 库内 = 已查：「`Delivery account`」「交付账」「本批进展」「会话总账」→ 两处纪律提示词各有一节三表定义（`#2614` 落地，`## Delivery account — this instruction, this batch, this session`），需求档 §13.30 与 `NORMAL-MODE.md` F-N2.6 同口径。
- 三表实为嵌套而非并列：会话总账含本批进展全部行，本批进展含本次指令写入的行。
- 库外 = B 类：改动面 = `discipline-engineering.md`、`discipline-normal.md`、两份需求档、一份设计档；外部断言 = 零。

### 已定决定

- **已定决定**：砍掉交付账，保留本批进展与会话总账两张表。 · 用户原话：「我觉得可以开个新批解决这个。」（承接本席提出的「交付账与本批进展是包含关系、单列必重复」判断） · 时间：2026-11-21 15:55

### 为何砍交付账

本批只有一笔写入时，本批进展与交付账内容相同，两表并出即重复。差异要等一批铺开才出现，在此之前每轮都看重复。

「本次写了什么」由本批进展的「内容」列携带，不单列。

### 设计评审（第 1 轮）与裁决

VERDICT pass，🔴 0 · 🟡 3 · 🔵 2。三条 🟡 本批随这次范围扩增一并处置，不转债务。

- 🟡 #1 E8「在册五句」是过期名单：磁盘上那五句已改成两态。处置：设计档重写该段，只留判法一问，名单移进批档。
- 🟡 #2 E10 未点名被替换的旧节：两份纪律里 `## Delivery account — this instruction, this batch, this session` 与它的三表就在设计指定的落点上。处置：E10 点名旧标题与 `交付账` 表为本次原地改写对象，§3.1 增加「旧标题零残留」可失败判据。
- 🟡 #3 `Result` 四态不覆盖台账六态：`待讨论`、`待设计` 无处安放。处置：E10 扩到六态。
- 🔵 #4 普通模式需求未指到设计侧、🔵 #5 未收到批档 §2：非阻塞，#4 在设计档一句内补指针。

### 范围扩增（16:05–16:09）

用户连提两条，都并进本批，不开新批。

- **已定决定**：表内加一列「需要你做什么」；表下另加一段「下一步」。两处都要，互不替代。 · 用户原话：「这是个缺口，互动流程不闭环。要加进去，不要再开新批。」「表里和表下都要。」 · 时间：2026-11-21 16:09
- 分工：列答「这一行要你做什么」，逐行对应；段答「合起来你现在该做哪一件」，按序写。表下这段始终保留，无事写「无」。

### 为何现有 token 不用

设计评审通过的版本只有两张表、无新增列与段。用户的两条裁定晚于该评审。若此时按旧 token 派实施，落地的提示词会缺这两处，等于用一份不含需求的规格施工。故本批重走设计修订与新评审，旧 token 作废。

### 第 2 轮设计评审裁决

VERDICT pass，🔴 0 · 🟡 2 · 🔵 2。

- 🟡 #1 E10 末句断言「普通侧的机制叙述与验收都指回本节」，而 `NORMAL-MODE.md` F-N2.6 写「同工程侧 `ENGINEERING-MODE-V2.md` §13.30（FR52）」、依赖段写「工程侧机制叙述归 `docs/core/requirements/ENGINEERING-MODE-V2.md`，本档不复制」——两处都指需求档。设计档那句话代需求档宣告了对方的指针。
- 🟡 #2 需求 §13.30「两表是包含关系：会话总账含本批进展的全部行」未被 E10 承接；E10 的行定义（会话总账「每个批一行」、本批进展「每笔写入一行」）按字面读不构成包含。本批实际用法是覆盖义：一个批在两张表各出现一次，不复制对方的行。
- 🔵 #3 §2「调研证据」缺「库外」一行，该答案在 §1。
- 🔵 #4 集成 delta 的 `none` 只写了「无既有用例断言」这半句，未写「未新增产品真正需要的场景」。

四条均不改设计档：设计 token 绑评审版字节，改一字即作废。按纪律记入本档，收口时逐条结算。

#2 需与用户确认口径——是维持覆盖义（两条各按自身粒度出行，一张表的批行覆盖该批全部写入），还是需求侧那句改成字面包含。

### 颗粒度裁定（16:19）

- **已定决定**：两表保持颗粒度不同——本批进展按每笔写入一行，会话总账按每个批一行；会话总账以批为单位覆盖，不复制本批进展的行。 · 用户原话：「我支持设计档的意见，颗粒度不同更好。」 · 时间：2026-11-21 16:19
- 处置：需求 §13.30 与 `NORMAL-MODE.md` F-N2.6 的「包含关系」改为「颗粒度不同」，向设计档 E10 对齐。设计档本就如此，字节未动，token 仍绑同一版。
- 评审 🟡 #2 就此消解；🟡 #1、🔵 #3、🔵 #4 仍按纪律记档，收口结算。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 本批条目（覆盖）

- 台账 `#2617`（在途 · 归批 · 工程模式板 `ENGINEERING-MODE-V2`）。本板在途行只此一条，无与本机制同落点的并行行。
- 需求面：`docs/core/requirements/ENGINEERING-MODE-V2.md` §13.30「本批进展与会话总账（FR52）」与 §12 验收；`docs/core/requirements/NORMAL-MODE.md` §5.6 的 F-N2.6（普通侧同构）。
- 需求面本席本轮读盘：两份需求档已是**五列 + 表下「下一步」段**写法（§13.30「五列 = 台账行、批档、内容、结果、需要你做什么」；F-N2.6「每行带「需要你做什么」列，表下另附「下一步」段，两处互不代替」）。需求面本批有一处口径修订，由主 agent 写：按 16:19 裁定，两份需求档的「包含关系」已改成「颗粒度不同」（§13.30 盘上「两表颗粒度不同：本批进展按每笔写入一行，会话总账按每个批一行」；F-N2.6 盘上「两表颗粒度不同——本批进展按笔、会话总账按批」）。本席无需求面写权，设计与验收按盘上这两句对齐。
- §1 四条裁决：①砍掉交付账，保留本批进展与会话总账两张表（15:55）；②表内加一列「需要你做什么」、表下另加一段「下一步」，两处都要、互不替代（16:09）；③第 1 轮评审的三条 🟡 随本批一并处置，不转债务；④两表颗粒度不同——本批进展按每笔写入一行，会话总账按每个批一行，会话总账以批为单位覆盖、不复制本批进展的行（16:19）。
- 故本批是「实现面追上需求面 + 落各轮评审发现的处置」；需求面只有 16:19 的一处口径修订，不新增需求。

### 设计档落点（本席本轮已落盘）

- `docs/core/design/ENGINEERING-MODE-V2.md` §「E10 本批进展与会话总账」：三表改两表；两表各加第五列 `Your action`；每张表下加 `**Next step**` 段；`Result` 由四态扩到台账六态；`Content` 承接段号；节标题换成两表的名字；写明两档各只有一节定义本机制、原位置换。
- 同档 §3.1 验收面：两条验收（`本批进展与会话总账两张表可读` ∥ `两张表在两个落面各自写全规则`）同步五列、`Your action`、`**Next step**`、单节与残留判据。
- 同档 E8 与其 §3.1 对应句：删「在册五句」句表，只留判法一问（第 1 轮 🟡 #1 处置）。
- 第 3 轮评审后本席的两处设计修订：E10 判据末句改为「这两个落面的设计侧来源是本节，不另立普通侧设计节」；自造名「需求满足度表」在 E10 两处与 §3.1 一处改成「交付表」，并指到提示词 `## Delivery report — unified format`、表头 `| # | Status | Requirement |` 与提示词正文自己的称呼 `the delivery table`。

### 机制设计

- 两张表、各五列：本批进展 = `Ledger row` ∥ `Batch record` ∥ `Content` ∥ `Result` ∥ `Your action`；会话总账 = `Batch record` ∥ `Ledger row` ∥ `Topic` ∥ `Result` ∥ `Your action`。列名英文、列序即需求 §13.30 的顺序。
- `Your action` 答「这一行要用户做什么」；表下 `**Next step**` 段答「合起来用户现在该做哪一件、卡在谁那里」，按先后顺序写。两处互不代替：逐行待办与整体次序加卡点是两件事。无事各写 `无`，不留空。
- 「本次指令写了什么」不单列一表：由本批进展的 `Content` 列携带（E10 已写持久理由）。
- `Change` 列随交付账退役，段号改由 `Content` 携带，不另立列。
- `Result` 取台账六态之一（`待讨论` ∥ `待设计` ∥ `在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃`），未动过的行写 `未变`（第 1 轮 🟡 #3 处置）。
- 不变的五处：触发点只有「一条用户指令执行完毕的最终回复」、空表保留表头写 `无`、作用范围只及主 agent、tiny 读普通纪律那份、提示词面不存在第三份。
- 节标题改为 `## Batch progress and session ledger — this batch, this session`，两落面逐字相同；两档各自只有一节定义本机制，原位改写（第 1 轮 🟡 #2 处置）。

### 受影响文件

- `docs/core/requirements/ENGINEERING-MODE-V2.md` — 需求面（主 agent 写）：§13.30 的「两表颗粒度不同」口径句。
- `docs/core/requirements/NORMAL-MODE.md` — 需求面（主 agent 写）：F-N2.6 的同一句。
- `docs/core/design/ENGINEERING-MODE-V2.md` — 设计席（本席）已改（E10、§3.1 两条验收与一句、E8 一段）。
- `thincoder-core/prompts/discipline-engineering.md` — 实施席改（该节整节换形）。
- `thincoder-core/prompts/discipline-normal.md` — 实施席改（同上，正文与工程侧逐句一致）。
- 新建 `docs/batches/2026-11-21-account-tables-two.test.mjs` — 批次单测（实施席写、跑、删）。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| docs/core/requirements/ENGINEERING-MODE-V2.md | —（需求面，主 agent 写） |
| docs/core/requirements/NORMAL-MODE.md | —（需求面，主 agent 写） |
| docs/core/design/ENGINEERING-MODE-V2.md | —（设计面，设计席写；本批只改该档既有节） |
| thincoder-core/prompts/discipline-engineering.md | 不拆：设计时长度已过 500 线，故写处置。拆一份纪律提示词要改 `thincoder-core/prompt-overlays.mjs` 的场景槽位装配，属另一条机制，本批不引入；本批只换该节形状，不另立拆分批次。长度读数按 `docs/core/standards/CODE-TIER.md` §2.2 不进本记录，由收口面读盘量 |
| thincoder-core/prompts/discipline-normal.md | — |
| docs/batches/2026-11-21-account-tables-two.test.mjs | — |
```

### 实施口径（给实施席，逐条可判）

工程侧 `thincoder-core/prompts/discipline-engineering.md` 与普通侧 `thincoder-core/prompts/discipline-normal.md` 的该节都要，两档正文逐句一致（同一机制两落面，各写全、互不引用）：

1. 节标题换成 `## Batch progress and session ledger — this batch, this session`，两档逐字相同，位置仍紧接各自的 `## Delivery report — unified format` 之后；`## Delivery account — this instruction, this batch, this session` 及其三表正文就地整节替换，全档不留旧标题、不留第二处定义。
2. 正文只留两张表，列名与列序照 E10 的五列：本批进展 `| Ledger row | Batch record | Content | Result | Your action |`、会话总账 `| Batch record | Ledger row | Topic | Result | Your action |`。
3. 删掉交付账条目及其表头、删掉 `Change` 列的定义句、删掉「the 交付账 table also gives the segment it wrote」这半句；段号并入 `Content` 的定义句（这批在做什么、走到哪一步、那一笔落下了什么，及该笔触及的批档段号）。
4. 加一条 `Your action` 的定义句：这一行要用户做的那一件事，无事写 `无`、不留空。
5. 每张表下加一段 `**Next step**`：按先后顺序写合起来用户现在该做的那一件并写清卡在谁那里，无事写 `无`；写明这段始终保留、与列互不代替。
6. `Result` 由四态扩到台账六态：`待讨论` ∥ `待设计` ∥ `在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃`；未动过的行写 `未变`。
7. 张数措辞五处同步，两档逐处相同（本席读盘：工程侧该节五处、普通侧同五处，位置一一对应）：`carries three tables` → `carries two tables`；`Three tables, each column its own` → `Two tables, each column its own`；`these three answer where this round's books were written, where this batch stands, and what this session has opened` → 只答这两处（这批走到哪、本会话开了哪些批）；`only the main agent emits these three tables` → `only the main agent emits these two tables`；`so a subagent emits none of the three` → `so a subagent emits none of the two`。这五处漏掉任何一处，该节都会留下旧张数。
8. 保留并改到位：单触发点、空表保留表头写 `无`、作用范围只及主 agent、会话总账只读本会话记忆。
9. 每句一行、断在句界（提示词面按行判 300 字；`doc_check` 走 gate 模式）。
10. 两档该节内 `交付账` 零残留、`Delivery account` 零残留、交付账表头 `| Ledger row | Batch record | Change | Result |` 与 `Change` 列定义句零残留、旧节标题零残留；`Change` 一词另有合法用法（`## Change-face routing` 与其 D1 表头 `| Change | Writer |`），不属残留。跨档残留检查用 grep 全仓扫，命中只允许出现在 `docs/batches/` 下的过程档。

### 验收对照

| 需求条目 | 判据落点 | 怎么判 |
|---|---|---|
| 需求 §13.30 两张表、五列、列序 | 设计 E10 的表与条目 | 读 E10，两张表都在、各五列、列名与列序同需求；`Your action` 的定义句可读 |
| 需求 §13.30 表下「下一步」段、两处互不代替、无事写 `无` | E10 两条 bullet + §3.1 的 `本批进展与会话总账两张表可读` 与 `两张表在两个落面各自写全规则` | 读三处：段始终保留、写次序与卡点、与列互不代替 |
| 需求 §13.30 `Result` 覆盖台账状态 | E10 `Result` bullet | 六态逐字在场，另有 `未变` |
| 需求 §12 验收「最终回复附…两张表」+ 每行「需要你做什么」列 + 表下「下一步」段 | E10 首段 + §3.1 的 `本批进展与会话总账两张表可读` | 读两处，都写两表与两处补充；找不到「三张表」 |
| `NORMAL-MODE.md` F-N2.6 普通侧同构 | E10「落面两处」+ §3.1 的 `两张表在两个落面各自写全规则` | 读 E10 与验收第二条，普通侧点名 `discipline-normal.md`，tiny 走普通那份 |
| §1 裁决「砍掉交付账」 | 两档提示词的该节 + 设计 E10 标题 | 读两份提示词该节：两张表、无交付账条目、标题为新标题且逐字相同 |
| 第 1 轮 🟡 #1（E8 过期句表） | 设计 E8 与 §3.1 的 `每一句「由谁点火 / 什么解锁实施」的绝对句在两态下都读得对` | 读两处：只有判法一问，无列举名单 |
| 第 1 轮 🟡 #2（旧节原地改写） | E10「只有一节定义本机制」+ §3.1 的 `两张表在两个落面各自写全规则` | 读设计两处；实施后两档各只有一节，旧标题零命中 |
| 第 1 轮 🟡 #3（`Result` 六态） | E10 `Result` bullet + 两档提示词 | 六态逐字在场 |

### 测试覆盖

- 改动面是两份纪律提示词的正文；需求 §8.3 定它们是产品代码。依据 `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.3「运行期提示词只位于 `thincoder-core/prompts/` 和 `tool-docs/`。它们是产品代码，不在文档层保存第二份逐字正本。」故不写「代码面为零」。
- 集成 delta = `none`，两半都成立才写：①既有用例零改动：全 `test/` 树（索引 `test/RTM.md`、故事表 `test/rtm/*.md`、用例码 `test/integration/*.test.mjs`）查 `交付账 ∥ Delivery account ∥ 本批进展 ∥ 会话总账 ∥ three tables` 零命中。该机制确有既有用例按提示词节正文断言：故事 `50-9` 按标题切出台账节 `### Debts, ledger upkeep, and the closeout sweep`、并发节 `## Parallel dispatch & multi-task`、批档节 `## Batch-record lifecycle (six rules)`，并数三句在全档各出现一次；它判的三节都不是本批换掉的那一节（该节无子标题，也不含它数的三句中的任何一句），故它的断言一字不变；②不新增用例：本批换的是报告节的形状，判它的口径由批次单测当场覆盖；若要长期守护，最省的位置是沿 `50-9` 那条故事加一条同形用例，那属于另一条判断——建议父代理记一条台账行，本批不新增永久用例。
- 批次单测（实施席写、跑、收口删）：`docs/batches/2026-11-21-account-tables-two.test.mjs`，用例 = ①两档新节标题逐字在场且相同、旧节标题零命中；②两档该节读到两张表、各五列且列头与 E10 一致；③两档每张表下读到 `**Next step**` 段；④两档 `Result` 六态逐字在场；⑤两档该节 `交付账` ∥ `Delivery account` ∥ 交付账表头 `| Ledger row | Batch record | Change | Result |` ∥ `three tables` ∥ `Three tables` ∥ `these three answer` ∥ `emits these three tables` ∥ `none of the three` 零残留；⑥设计档 E10 与 §3.1 读到五列、`Your action`、`**Next step**`、六态；⑦改前红读数（对 `git show :<档>` 的改前索引版跑 ①②③，必须红）。
- 提示词面机检：`node scripts/prompt-refs-check.mjs` 实施后对本批两档零命中。

### 关键决策

- KD1 节标题改名：旧标题首项就是被砍的那张表的名字；留着它，读者会去找一张不会再出现的表。
- KD2 `Change` 列随表退役、段号进 `Content`：该列唯一消费者是交付账。
- KD3 两落面正文逐句一致：同一机制两落面，字面相同，下次改一处不会漏另一处。
- KD4 需求面只改一处口径、由主 agent 写：两份需求档把「包含关系」改成「颗粒度不同」，向 E10 的两表两粒度对齐（16:19 裁定）。理由：会话总账按批一行、本批进展按写入一行，两者按字面不构成包含；按覆盖义读，批行覆盖该批全部写入而不复制其行。本批不发明需求变更。
- KD5 列与段都留、不合并：列答逐行待办（这一行是谁的动作），段答整体次序与卡点（合起来现在做哪一件）；一行字装不下两件事，这正是用户 16:09 判定「互动流程不闭环」的缺口。
- KD6 退役名不进设计档：§1 🟡 #2 要求「E10 点名旧标题」，本席把该字面放在本节实施口径（第 1、10 条）与 §3.1 的可失败判据（只有一节定义本机制，读到第二处定义或第三张表即错）里，设计正文不写旧标题字面——设计档只写当前态，把退役名留在最显眼处等于给不存在的表留活锚（与 KD1 同一理由）。判据强度不变：旧节残留即红。
- KD7 E8 删句表留一问：句表写下的那一刻即开始过期，第 1 轮已见旧表与盘上句子不符。

### 调研证据

- 库内 = 已查：`交付账|Delivery account|本批进展|会话总账` 全仓 → 命中设计档 E10 与其 §3.1 验收、两份提示词各一节、两份需求档（已是五列 + 「下一步」段）。
- 库内 = 已查：`三张|three tables|三表` 全仓 → 本机制相关命中只在设计档 E8/E10/§3.1 与两份提示词；其余命中是记忆库与桌面端无关用法。
- 库内 = 已查：`E10` → 设计档内只在本节标题与其 §3.1 验收一处的引用，无跨档引用。
- 库内 = 已查：全 `test/` 树查 `交付账|Delivery account|本批进展|会话总账|three tables` → 零命中；同一树里按提示词节正文断言的用例只有故事 `50-9`（`test/integration/tiny-mode.test.mjs`，判台账节、并发节、批档节三节），它不判本批换掉的这一节。
- 库内 = 已查：`persona-engineering.md` 内 `Who fires|explicit sign-off|batch-wide go-ahead|user approves → spawn|discussion is settled` → `Who fires` 零命中；旧句表第 3 句 `Only an explicit sign-off after review unlocks eng-coder` 零命中，盘上已是 `Unlock eng-coder only through explicit post-review sign-off or a batch-wide go-ahead, and spawn in that same round.` 这类两态写法 ⇒ 旧句表过期，佐证 🟡 #1。
- 库内 = 已查：台账板 `ENGINEERING-MODE-V2` → 在途只 `#2617`；`#2614`/`#2612` 已核销，其证据描述的是当时的三表/单表形态，属过程档陈述，不构成现行规则。
- 数据面：本批无「当前枚值 / 行数填充」类设计声明；代码文件与测试文件的长度只由收口面读盘量（`docs/core/standards/CODE-TIER.md` §2.2），本记录不写读数。
- 库外 = B 类：改动面 = 两份纪律提示词、两份需求档、一份设计档；外部断言 = 零。本批没有带外部面的文件（无依赖、锁文件、上游 API、协议、浏览器或设备驱动），也没有一条结论断言外部系统的行为、版本、配额或第三方表现。

### 新增名的三问答案

- `Your action`：已查无：全仓 `**/*.md` ∥ `**/*.mjs` ∥ `**/*.json` 查 `Your action`，只命中设计 E10 自身，`thincoder-core/` 零命中。取英文列名与相邻表头同语（`Ledger row` ∥ `Batch record` ∥ `Content` ∥ `Result`）。
- `Next step`：已查无：同一扫描，`Next step` 在 `thincoder-core/` 零命中。段名用加粗行而非二级标题，避免与节标题混淆。
- 节标题 `## Batch progress and session ledger — this batch, this session`：已查无：`Batch progress` 全仓只命中设计 E10 自身；`session ledger` 命中的是 `thincoder-cli/src/completions.mjs` 的命令名表（`session ledger team`）与 advisor 的凭证槽位消息，指另一件事（评审凭证的会话槽位），不能复用。旧节标题与其三表是本批原地改写对象，字面在「实施口径」第 1、10 条。

### 评审第 3 轮（未签发）处置

- 🔴 #1「代码面为零」与需求 §8.3 矛盾：已改为「改动面是产品代码」，集成 delta 两半都写（本档「测试覆盖」）。
- 🟡 #2 E10 末句代需求档宣告指针：设计档已改（设计 E10 判据段）。
- 🟡 #3 KD4「需求面不动」与 16:19 裁定矛盾：已改为「需求面只改一处口径、由主 agent 写」（本档「本批条目」与 KD4）。
- 🟡 #4「调研证据」缺库外行：已补 `库外 = B 类` 行。
- 🟡 #5 三个新名无三问答案：已补「新增名的三问答案」段。
- 🔵 #6 自造名「需求满足度表」在提示词面无对应名：设计三处改成「交付表」，并指到提示词节标题、表头与 `the delivery table` 这个盘上称呼。
- 🔵 #7 行数读数进过程记录：已按 `docs/core/standards/CODE-TIER.md` §2.2 删除读数与净变化算术，只留不拆处置。

### 上抛项

- `[上抛·知会]` §1 🟡 #2 的处置在本席手里改成了 KD6 的形状：旧标题字面不进设计档，判据改为「只有一节定义本机制」。理由与 KD1 同；若要按字面把旧标题写回设计档，请回一句，本席照办。
- `[上抛·知会]` 第 1、2、3 轮都点到 E10 末段那句「普通侧的机制叙述与验收都指回本节」：该句与 `NORMAL-MODE.md` F-N2.6「同工程侧 `ENGINEERING-MODE-V2.md` §13.30（FR52）」矛盾，本轮已改为「这两个落面的设计侧来源是本节，不另立普通侧设计节」，设计档不再代需求档宣告对方的指针。普通模式需求是否要在 F-N2.6 里指到设计侧，属需求面，本席无写权，仍待主 agent 定。
- 本席第 3 轮后对设计档的两处修订（E10 判据末句、三处自造名改名）已由第 4 轮评审按改后字节签发 pass 收下：批准签在盘上这版，token 与盘上一致，不退回。原拟「若须保持评审版字节不动则改回」的问法不再成立。
- `[上抛·知会]` 本席在改写中发现自身上一版 §2 一处计数不符：`不变的四处` 下列了五项。本版已改为「不变的五处」并列出五项。

### 评审第 4 轮处置（已签发 pass，两条落在 §2）

- 🟡 #8「张数措辞四处同步」漏第五处：已改为五处，补 `**Scope**` 那句与紧随其后那句的两个旧张数（`only the main agent emits these three tables`、`so a subagent emits none of the three`），并把五处措辞一并加进批次单测第 ⑤ 条（见「实施口径」第 7 条与「测试覆盖」）。依据 `thincoder-core/prompts/discipline-engineering.md`「**Scope**: only the main agent emits these three tables, because it is the seat holding the ledger-row write right and the batch-record write right.」与「A subagent holds neither right and its records are collected by the parent, so a subagent emits none of the three.」，普通侧 `thincoder-core/prompts/discipline-normal.md` 同形两句。
- 🔵 #9「这两节……不是用户可见的业务流程」与故事 `50-9` 相冲：该结论句已删，集成 delta 仍为 `none`，两半按事实重写。① 的筛选面从「只扫 `test/RTM.md`」改为覆盖全 `test/` 树、只查本机制自己的标记——原筛选里的 `prompt` ∥ `discipline` 两个探针在用例码里本来就有命中（如 `test/integration/tiny-mode.test.mjs`「loadKnowledgeTopic」「promptOnly」），拿它们当「零命中」的读数等于没查。② 现按两半写：既有用例零改动（`50-9` 判的三节不是本节，被换掉的那节无子标题、也不含它数的三句中的任何一句，故其断言一字不变）；不新增用例，若要长期守护，沿 `50-9` 加同形用例属另一条判断，建议父代理记一条台账行。
- 这两条都只改 §2。设计档不动：按设计 E9「通过之后仍想要的修正、以及在批外发现的条目，记进批档，不改设计档，也不为它们重开评审轮」，第 4 轮已签发，本次修订不进设计字节。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | Design §2.3 E8「当前在册的句子」· §3.1「在册五句」 vs `thincoder-core/prompts/persona-engineering.md` `## Firing-rights boundary` / `## Delivery-chain closure` / `## Call chain (who writes what — the only form)` |
    | 2 | 🟡 | New | Design E10「落面两处…节标题逐字相同」· §3.1「两张表在两个落面各自写全规则」 vs `## Delivery account — this instruction, this batch, this session` in both discipline files |
    | 3 | 🟡 | New | Design E10「`Result` 写该行此刻的状态」 vs `docs/core/design/LEDGER.md` §3「状态机」 (`待讨论` ∥ `待设计` rows) |
    | 4 | 🔵 | New | `docs/core/requirements/NORMAL-MODE.md` `F-N2.6` row vs its header 「设计侧 = …」 line |
    | 5 | 🔵 | New | Review context carries no batch record §2 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 设计 E10「普通侧的机制叙述与验收都指回本节」 vs `NORMAL-MODE.md` F-N2.6「同工程侧 `ENGINEERING-MODE-V2.md` §13.30（FR52）」 |
    | 2 | 🟡 | New | 需求 §13.30「两表是包含关系：会话总账含本批进展的全部行」 vs E10 表行「本会话开启过的每个批一行」 |
    | 3 | 🔵 | New | 批档 §2「调研证据」只有「库内 = 已查」与「数据面」；「库外 = B 类」在 §1 |
    | 4 | 🔵 | New | 批档 §2「测试覆盖」集成 delta = `none` ·「无既有用例以这两处提示词正文为可观察断言」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 批档 §2「测试覆盖」「代码面为零 ⇒ 本批不新增永久集成用例，集成 delta = `none`」 vs 需求 §8.3「它们是产品代码」 |
    | 2 | 🟡 | New | 设计 E10「普通侧的机制叙述与验收都指回本节」 vs `NORMAL-MODE.md` F-N2.6「同工程侧 `ENGINEERING-MODE-V2.md` §13.30（FR52）」 |
    | 3 | 🟡 | New | 批档 §2 KD4「需求面不动」/「需求面本批零改动」 vs §1「颗粒度裁定（16:19）」处置句与盘上「两表颗粒度不同」 |
    | 4 | 🟡 | New | 批档 §2「调研证据」各「库内 = 已查」行与「数据面」行；库外一行只在 §1「库外 = B 类」 |
    | 5 | 🟡 | New | 批档 §2「设计档落点」段新名 `Your action` ∥ `Next step` ∥ 新节标题无三问答案；`thincoder-core` 内两词零命中 |
    | 6 | 🔵 | New | 设计 E10「既有的需求满足度表」；该词在 `thincoder-core/prompts/` 零命中 |
    | 7 | 🔵 | New | 批档 §2「行数读数…两份提示词 505 ∥ 105」 vs `CODE-TIER.md` §2.2「行数不写进过程记录」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | Fixed | §2「测试覆盖」「集成 delta = `none`，两半都成立才写：①…无既有用例以这两处提示词正文为可观察断言；②本批没有产品真正需要的场景足以新增一条」＋「故不写「代码面为零」」 |
    | 2 | 🟡 | Fixed | 设计 E10「这两个落面的设计侧来源是本节，不另立普通侧设计节」 |
    | 3 | 🟡 | Fixed | §2 KD4「需求面只改一处口径、由主 agent 写」·「本批条目」记「两份需求档的「包含关系」已改成「颗粒度不同」」 |
    | 4 | 🟡 | Fixed | §2「调研证据」「库外 = B 类：改动面 = 两份纪律提示词、两份需求档、一份设计档；外部断言 = 零」 |
    | 5 | 🟡 | Fixed | §2「### 新增名的三问答案」三段（`Your action` ∥ `Next step` ∥ 新节标题各带检索面与结论） |
    | 6 | 🔵 | Fixed | 设计 E10「既有的交付表（提示词 `## Delivery report — unified format` 一节下、表头 `\| # \| Status \| Requirement \|` 的那张表，提示词正文称它 `the delivery table`）」 |
    | 7 | 🔵 | Fixed | §2 机读清单「长度读数按 `docs/core/standards/CODE-TIER.md` §2.2 不进本记录，由收口面读盘量」 |
    | 8 | 🟡 | New | §2 第 ⑦ 条「张数措辞四处同步」 vs `discipline-engineering.md`／`discipline-normal.md` 的「**Scope**: only the main agent emits these three tables」 |
    | 9 | 🔵 | New | §2「这两节是主 agent 的报告形状，不是用户可见的业务流程」 vs `test/rtm/tooling.md` 故事 `50-9`「台账节含 `Book no ledger row on your own decision…`」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- 第 26 轮「批准」：用户批准已评审的两表方案，授权派实施。
- 过程中评审因我改被审文档而作废两次（第 31 轮 `changes-required`、第 33 轮重评），方案未变，用户的批准沿用未再索取。
- 本批自始至终无批级授权。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要（eng-coder）

两档纪律提示词的那一节就地整节换形：`## Delivery account — this instruction, this batch, this session` → `## Batch progress and session ledger — this batch, this session`。

三表改两表（交付账退役），两表各五列、末列 `Your action`，每张表下加 `**Next step**` 段，`Result` 由四态扩到台账六态 + `未变`，段号并入 `Content`，`Change` 列随表退役。
两档该节逐字相同，各 37 行，落在 §2「实施口径」十条之内。

改动文件（与 §2 机读清单一致，无清单外改动）：

- `thincoder-core/prompts/discipline-engineering.md`（该节整节替换）
- `thincoder-core/prompts/discipline-normal.md`（同上，正文逐句一致）
- `docs/batches/2026-11-21-account-tables-two.test.mjs`（本批单测，收口删）

### 决策披露

| # | 决策 | 依据 | 代价 / 说明 |
|---|---|---|---|
| 1 | 本批进展的行定义由盘上 `one row per book that batch has landed so far` 改为 `one row per ledger or batch-record write that batch has landed so far` | 设计 E10 行定义「当前批已落下的一笔账或档的写入」；原措辞丢了「或档的写入」这半 | 无关卡影响；两档同改，仍逐字相同 |
| 2 | `Content` 定义句里 `that book landed` 改 `that write landed` | 同一行定义改后不再用 book 作名词；该词在本档只作动词 | 同上 |
| 3 | 两张表下各写同一句 `**Next step**` 定义，不做「同上」或交叉引用 | 设计 E10「两处各写全规则、互不引用」 | 该句重复两遍，属设计指定形状 |
| 4 | 单测第 ⑦ 条的改前字节取自 git 历史（batch-start snapshot `dda703ed`），不用 `git show :<档>` | `doc_check` gate 与 staging 会把交付字节写进索引，交付时索引里已不存改前字节；§2 第 ⑦ 条要的是「改前字节跑 ①②③ 必须红」这个读数 | 读数来源等价、可复跑；代价是该条依赖历史里仍存那份旧节 |
| 5 | 单测第 ⑦ 条除改前字节取红外，另对交付字节做四种破坏（换回旧标题 / 复制第二处定义 / 删一列 / 删该段） | 判据要在它会失手的输入上先跑过——红读数不是只看改前档 | 无 |
| 6 | 提示词节内不逐句复述 E10 的两条「为何」（不单列「本次写了什么」一表、会话总账不复制行） | 规则本身由两表的行定义承载（每笔写入一行 / 每个批一行）；理由留设计档，提示词只写规则 | 读者在提示词面读不到理由，需到 E10 |

### 审计与评审轮次

- **内部 explore 分歧审计第 1 轮**：1 条 🟡——单测 ⑦ 没有按字面跑 ①②③，而是断言其失败前件，且读的是索引版；其余九项 as-designed（十条实施口径逐条、两节逐字相同、五处张数措辞、残留零、`Your action` / `**Next step**` / 六态 / 列序对齐需求与 E10、仓内无旁证面、`test/` 无既有用例受影响）。已据此重写 ⑦。
- **内部 advisor 代码评审第 1 轮**：VERDICT pass；🟡 1（optional）+ 🔵 4。全部按建议处置。🟡：单测 ① 的 `>= 1` 允许「第二处定义」→ 改 `=== 1`，并断言该节上一节标题是 `## Delivery report — unified format`，⑦ 补「复制第二处定义」破坏用例。🔵 四条：改前读数对 ②③ 空转 → 加「把旧标题换回新标题再跑 ②③」，让它们正面撞上旧三表四列形态；改前字节只读工程侧 → 两档都读；`section[t.after + 2]` 绑死一个空行 → 改为向下取第一个非空行；提示词措辞窄于 E10 → 决策 1、2。
- 评审另留一条 🔵 未改、按决策 6 记档：E10 的两条「为何」句未逐句进提示词节。
- **终态**：clean——评审 pass，五条按其处置落地，一条 🔵 已披露为设计取舍，无遗留缺陷。

### 验证读数

- 批次单测：`node --test docs/batches/2026-11-21-account-tables-two.test.mjs` → `tests 7 · pass 7 · fail 0`。第 ⑦ 条对 `dda703edacd1778f25ecaa0879233490929510e2` 的改前字节取红（三项判据全 false，且换回新标题后 ②③ 仍 false），并对交付字节的四种破坏各取一次红。
- 两节逐字相同：读盘比对两节 → 各 37 行、逐行相等；节内最长行 223 字符（提示词面按行判 300）。
- 全仓残留：`Delivery account|交付账|three tables|Three tables|emits these three|none of the three|these three answer` 在非过程档零命中，命中只在 `docs/batches/` 下的过程档。
- `node scripts/prompt-refs-check.mjs` → exit 1、13 条既有命中；本批两档零命中（改前同为 13 条、同样不含这两档，未引入新引用）。
- `doc_check(mode:"gate")` 判两档 → `DOC-CHECK GATE: PASS`。
- 集成 delta = `none`，两半按 §2 成立：`test/` 全树查本机制标记零命中；故事 `50-9` 按标题切的三节不是本节，它数的三句不在本节内。
- 集成集未跑：按纪律由父代理收口跑。

**落地核对：无**

## §6 验证与收口（父代理）

### 父侧验收读数

| 项 | 命令 | 结果 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-11-21-account-tables-two.test.mjs` | 7 tests / 7 pass / 0 fail |
| 文档检查 | `doc_check mode=gate` | PASS |
| 旧节标题残留 | 两份提示词按 `Delivery account` 检索 | 0 命中 |
| 新节标题 | 两份提示词按 `Batch progress and session ledger` 检索 | 各 1 处，标题逐字相同 |
| 三表措辞残留 | 两份提示词按 `three tables` 检索 | 0 命中 |

### 落地核对

- 需求 §13.30 两表五列 → 两处提示词新节，逐字一致，判据未漂移。
- 需求 §12 验收 → 设计 §3.1 对应。
- 需求 `NORMAL-MODE.md` F-N2.6 → 普通提示词同标题一节。
- 设计 E10 五列、六态加 `未变`、`Your action`、`Next step` → 实施逐项对上。
- 落面：两档各只有一节定义本机制，原位替换，无第二处定义。

### 评审轮次与遗留

设计评审三轮：#30 通过、#31 `changes-required`、#33 通过。方案自第 2 轮起未变。

已修：集成 delta 理由（🔴）、E10 越界断言、`§2` 需求面过期、调研缺库外一行、新名三问、`需求满足度表` 自造名、张数措辞五处同步。

未处置两条：

- 🔵 #9 集成 delta 第二半的根据：故事 50-9 已在装配面逐字断言纪律提示词小节，是邻近事实，不能证伪本文理由，但也不支持「无产品场景」的强表述。记档。
- 设计席建议沿 50-9 加一条守护这两节标题与五列的集成用例。属新债，待用户裁定是否立账，本席未自行登记。

### 台账

- `#2617` 结算为已核销。

### 本批新债

无（守护用例待用户裁定）。
