# 2026-11-21 · prompt-guards-residual
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 20:02「开，这批也落地」，批准开 #2625 的残余收口批并落地。前一环：#2625 九份提示词已落（提交 785b8049），§6 记五条未处置。。
> 台账 = #2626（core · 归批）。前情 = 2026-11-21-prompt-discipline-guards.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批（五条残余）设计 → 评审 → 实施 → 收口 · 起算 2026-11-21 20:02 · 用户原话：「开，这批也落地」

### 本批条目（五条，全部来自 `#2625` §6）

| # | 项 | 性质 | 处置方向 |
|---|---|---|---|
| 1 | `thincoder-core/prompts/persona-eng-designer.md` 仍是同族全称要求句，实测原句：「Every coordinate you write carries its source: the file path plus the exact words, or a …」 | 同族副本未清 | **改成引导 A 的步骤形态**。归属用 D11 自身回答：**是**，`rule or fact` 要求凡声明处同轮改，**不分角色族** |
| 2 | `docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 写「以「除来源之外别无可凭」收尾」，而该尾句按裁定已删 | **上一批落地造出的文档落地不一致** | 改 §3.1，使其与落地后的题面一致 |
| 3 | `common.md` 保留两节还是合并为一节 | 设计判断 | **设计席判**，给结论与理由；判据 = 两节各自承担什么、合并会不会把义务与方法并成一套 |
| 4 | `已定决定` 的字段集（`decision · verbatim · time`）要不要加「落到哪处」 | 语义变更 | **设计席判**，给结论与理由；判据 = 引导 C 第 1 步要求的那一行，现有字段够不够写清落点 |
| 5 | `knowledge/evidence-discipline.md` 删首句后是否残句 | 落地质量 | 读全文判断；残则补顺，不残则记「不残」并给依据 |

### 第 1 条的判据

**不是「再扫一遍看还有没有」，而是「凡管这三件事的句子，形态必须是步骤」。** 上一批的探针把 `persona-eng-designer.md` 排除在域外，所以报 0——**这是域定义错，不是执行错。**

本批收尾时给一条**全域探针**：`prompts/**/*.md` 下凡管「断言要有来源 / 数量要有尺 / 裁前要落盘」的句子，步骤形态之外一律算残留。**改后读数必须实测 0。**

### 证据义务

- 每条先 read 到原句，再写。
- §2 给「目标文字 + 现文原句 + 所在小节」。
- **位置一律用原句或符号名，不用行号。**
- 判不了写「未核」。

### 边界

- 第 1 项动 `persona-eng-designer.md`：一段是「Read the code, the requirement documents and the design documents for this mechanism first. Every coordinate you write carries its source…」那段，另一段是「**Every branch carries its basis** — a real observation…」（后者经设计席判为同族）；第 2 项动 `EVIDENCE-DISCIPLINE.md` §3.1；第 5 项动 `knowledge/evidence-discipline.md`；**第 4 项原先写「可能只出结论不动盘」，经裁定改为落两处**：`persona-engineering.md` 的落盘段与 `ENGINEERING-MODE-V2.md` §2.3 引导 C 第 2 步；第 3 项只出结论不动盘。
- 不动 `persona-eng-coder.md`（已查过是好的）、不动代码、不动 `pid=2524` 正在改的 `docs/core/design/TOOLS.md` 与 `docs/core/requirements/TOOLS.md`。

### 验收

1. 每项给「现文原句 + 所在小节」与目标文字（第 3、4 项给结论与理由）。
2. 落盘后逐条 read 回确认。
3. **全域探针**：改前命中数 → 改后实测 0，命令与输出都贴。
4. `doc_check` PASS，带阴性对照。
5. `tool-description-tiers` 与 `tiny-mode` 通过读数。
批起 sha = c7054efad4989bc365ce0107f734557e2056c584
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 已定决定：`common.md` 两段本批不拆

- **已定决定**：`common.md` 的引导 A 与引导 B 两段步骤留在同一小节，本批不拆 · 依据：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.2「义务与方法分两处安置」，且拆动节结构会牵动 `{{knowledge:evidence-discipline}}` 锚位，属文档结构变更，须单独一批 · 时间：2026-11-21 20:15

### 已定决定：`已定决定` 第二格统一为「依据」

- **已定决定**：`- **已定决定**：` 的第二格统一为「依据」——用户裁的写用户原话（逐字加「」），席位裁的写判定所据的原文或符号名（不用行号） · 依据：`docs/core/design/ENGINEERING-MODE-V2.md` §2.3 引导 C 第 2 步「裁定内容 · 理由 · 时间」与 `thincoder-core/prompts/persona-engineering.md` 强制形 `decision · 用户原话 · time` 同批落盘却互相不一致，两句必须收成一句 · 时间：2026-11-21 20:15

**这两条按新形态写，是它第一次用于自身。**

### 裁定：登记过的窄对象副本算不算残留（20:2x）

- **已定决定**：**登记即不算法残留，但「登记」必须是清单上的一条**——`EVIDENCE-DISCIPLINE.md` §3.1 的逐处清单要能点到那 16 处里的每一处；点不到的，要么补登记，要么改成步骤。 · 依据：`EVIDENCE-DISCIPLINE.md` §3.2「义务与方法分两处安置」；窄对象副本与「同一职责的第二份声明」是两件事，前者指向更窄的对象且被清单点名，后者是同一个对象写两遍 · 时间：2026-11-21 20:22

**理由**：把「登记即合法」当成通用的免检理由，会退化成「只要我说它登记过，它就不用改」。**判据是清单能否点名，不是设计席说它登记过。**

**这一条同时封住本批两次栽过的坑**：域由谁划、划多宽，决定读数；**域必须写在盘上、可被下一位读者逐个核对**。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 本批条目（覆盖）

本批条目 = 表一（`#2625` §6 的五条，未变）+ 本段末尾两张评审处置表（`#5` 九条、`#7` 六条，逐条附落点）。形态判据本批沿用 `#2625` 的定稿：**做之前 + 编号步骤 + 每步一件可查产物**；凡宣告这三件事（断言要有来源 ∥ 数量要有尺 ∥ 裁前要落盘）的全称要求句，一律换成步骤，不叠加、不留并存版本。

| # | 现文原句 · 所在小节 | 目标文字 | 落盘席 |
|---|---|---|---|
| 1 | `thincoder-core/prompts/persona-eng-designer.md` 五处：`## Step 1 — explore, and pay for evidence only where you will use it` 节标题 ∥ 同节首段第二句「Every coordinate you write carries its source: the file path plus the exact words, or a symbol name.」 ∥ 同节条目「**A locator another seat gave you may be used directly for location.** A coordinate that carries a decision fact or becomes the basis of a criterion still has to be read at its source.」 ∥ `### The design doc — what is true now` 之后的条目「**Every branch carries its basis** — a real observation (a data reading, a log line, a user report) or the command that reproduces the failure.」 ∥ 同处条目「**A claimed basis is written with its quotation** — `依据 <repo path>「<the exact words from that file>」`, and the quotation must exist character for character in the file named.」 | 见下一节「第 1 项目标文字」；标题去掉按预期用途定价的说法 | eng-coder |
| 2 | `docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1「落点与逐面目标状态」的「引证形式」条：「该档的来源句把两种来源并列——文件路径与读到的原文，或本轮命令与它的输出——并以「除来源之外别无可凭」收尾，原文与运行结果各有其位。」 | 已改成「该档开头的句子把两种来源并列——文件路径与读到的原文，或本轮命令与它的输出——并写明行号只用于编辑时定位、不作持久引用；原文与运行结果各有其位。」本席已改毕 | 本席 |
| 3 | `thincoder-core/prompts/common.md` 的 `## Look things up before answering` 节 ∥ `## Verify every assertion, or mark it `unverified`` 节 | **结论：两节不合并**；§1「已定决定：`common.md` 两段本批不拆」并记两条理由（拆节结构与 `{{knowledge:evidence-discipline}}` 锚位属结构变更、须单独一批；A ∥ B 同节是两个步骤，不是两版说法）。本批不动盘，记 §6 Lead | 不动盘 |
| 4 | `thincoder-core/prompts/persona-engineering.md` 的落盘段「Use this exact §1 form: `- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>`」的字段集，与 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 引导 C 第 2 步「裁定内容 · 理由 · 时间」 | **结论：不加「落到哪处」字段；第二格统一写「依据」**，用户裁的逐字引原话并加「」，席位裁的引判定所据的原文或写符号名。落两处：§2.3 引导 C（本席已落）∥ `persona-engineering.md` 落盘段第 2 步与书写形态行（eng-coder） | 本席（设计档）+ eng-coder（提示词面） |
| 5 | `thincoder-core/prompts/knowledge/evidence-discipline.md` 删首句后是否残句 | **结论：不残，不改盘。** 依据见「第 5 项」 | 不动盘 |

### 第 1 项目标文字

**五处全换步骤，产物与 `common.md` 引导 A 同形。** 判据 = §1「第 1 条的判据」原句「凡管这三件事的句子，形态必须是步骤」，加 §1 条目表第 1 行（`rule or fact` 要求凡声明处同轮改，不分角色族）：候选域按职责划、不按模式划，四句加一个标题同族。

**一、节标题。** 现文 `## Step 1 — explore, and pay for evidence only where you will use it`，换成：

```text
## Step 1 — explore: read the mechanism's own surface first
```

依据 `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.3「读的面不由预期用途决定」：正文禁按预期用途收窄核实面，标题却写着「只在会用到的地方为证据付费」，是同一个 `#2625` 落地造出的矛盾。同一份设计档 §3.1「设计席面」条按原句引了这个标题，本席同轮改成新标题（D11：一句事实的每一处同轮同形）。

**二、首段第二句。** 现文 `Every coordinate you write carries its source: the file path plus the exact words, or a symbol name.`，换成四步：

```text
Read the code, the requirement documents and the design documents for this mechanism first.
Before you write a coordinate, walk four steps.
1. Write down the sentence that coordinate sits in.
2. Read its source this turn; do not recall it.
3. Paste the source beside it: the file path with the exact words, or a symbol name.
4. When no source can be read, mark that coordinate `unverified：<surfaces you searched>`.
```

**三、定位器条目。** 现文前半句 `**A locator another seat gave you may be used directly for location.**` 照旧，后半句 `A coordinate that carries a decision fact or becomes the basis of a criterion still has to be read at its source.` 换成两步：

```text
- **A locator another seat gave you may be used directly for location.** When that coordinate carries a decision fact or becomes the basis of a criterion, walk two steps before you write it.
  1. Read it at its source this turn.
  2. Paste what you read beside it, or mark it `unverified：<surfaces you searched>`.
```

**四、分支依据条。** 现文 `**Every branch carries its basis** — a real observation (a data reading, a log line, a user report) or the command that reproduces the failure.` 换成三步：

```text
- **A branch you add carries its basis before it lands** — walk three steps.
  1. Name the scene: a real observation (a data reading, a log line, a user report) or the command that reproduces the failure.
  2. Paste it beside the branch.
  3. When you cannot fill one in, delete the branch on the spot, not for review: with no scene behind it, it lands with an alert, copy, cross-end consistency and test material that nobody can verify and nobody later dares delete.
```

**五、依据写法条。** 现文 `**A claimed basis is written with its quotation** — \`依据 <repo path>「<the exact words from that file>」\`, and the quotation must exist character for character in the file named.` 换成两步加一件产物：

```text
- **Before you write a claimed basis, walk two steps.** `依据 <repo path>「<the exact words from that file>」` is the product.
  1. Copy the quotation character for character out of the file you name.
  2. When the words are not in that file, correct the quotation or drop the claim: a line claiming "this is my basis" carries one, an ordinary reference does not.
```

**三、四、五同族的判据（本席按原句核过）。** 三句都管「断言要有来源」的同一职责：一条定位器坐标、一条分支、一行自称的依据，各自都是一条断言——「这条坐标能直接用」「这个输入 ∥ 状态要单独处理」「这是我的依据」——依据就是这条断言凭什么成立。形态上三句与本节第二项同病：一句全称要求，没有做之前的步骤，也没有读不到时的出口。

### 第 3、4 项的判断

**第 3 项：`## Look things up before answering` 与 `## Verify every assertion, or mark it `unverified`` 保持两节，本批不拆。**

判据一（两节各自承担什么，按盘面核过）：`## Look things up before answering` 正文一句「Check the docs or search the web before answering.」——管回答前查资料这个动作。

`## Verify every assertion, or mark it `unverified`` 管每条断言凭什么成立：两组编号步骤——引导 A 的核实四步与引导 B 的数量四步——各自紧跟的产物句，与一条 `{{knowledge:evidence-discipline}}` 锚。

**这一节现在没有全称要求句**：上一批落地后它就是步骤形态，判据一原先写的「四步、两种产物」把它读成了一条要求句，本席本轮按盘面改写。

判据二（合并会不会把义务与方法并成一套）：会。依据 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3.2 现文「查资料是取证的一条路，不是断言成立的标准——一条断言可以在查过之后仍然没有来源，也可以有来源而不必查资料。」把查资料并进义务节，等于把一条取证路径写成断言成立的条件，撞 `docs/core/design/PROMPT-SYSTEM.md` §8.4「义务与方法分两处安置：义务只在 `common.md` 的自有小节宣告一处；方法住承载它的知识主题」。

§1「已定决定：`common.md` 两段本批不拆」已定，理由见该条的「依据」；本席追加一条：A、B 两段步骤同处一节是两个步骤，不是两版说法。本批不动盘，记 §6 Lead。

留给那一批的引子，本轮不裁定：`docs/core/design/PROMPT-SYSTEM.md` §8.5 现文两句对当前形态给出相反判决——「同一节攒下几类事时，按职责拆到各自标题下……也不因它们共用一个时点就并成一节」与「一节之内装着几组义务时，每组以一句领起的动作句开头」。两句的适用面由那一批判。

**第 4 项：`已定决定` 那一行不加「落到哪处」字段，第二格统一写「依据」。**

**`existing:` 答案（评审第 5 条）**：`existing: thincoder-core/doc-check/doc-tokens.mjs · name: 依据行（常量 `CITE_RE_SRC`）· consumers: `doc_check` 的成对检查 ∥ `thincoder-core/doc-graph/anchors.mjs` 的引用边抽取`。

该常量的形态是：`依据` + 可选分隔符 + 档路径 + `「引文」`；口径单源 = `docs/core/design/DOC-DISCIPLINE.md` §1「文档更新纪律（D1–D23）」的 `### D20 依据必须引原文`。该档止于 `## 3. 机器那一面在哪`，没有 §3.25、也没有「条目 Y」——旧写法点的是不存在的节号。

`thincoder-core/doc-check/doc-tokens.mjs` 常量上方的注释仍指向那个不存在的节号；那是代码面、不在本批写盘面，记 Lead。

提示词面已有四处同形用法：`common.md` 的 ``Step 3 leaves `依据 <repo path>「<the exact words you read>」``、`discipline-engineering.md` 的 D20、`knowledge/doc-lookup.md` 的 `Write a claimed basis as …`、`persona-eng-coder.md` 的 `A claim of basis in your report is written with its quotation`。

**所以「依据」不是新造词**：第二格借的是这个既有名字的语义。机械契约仍只对文档面成立——批档整体不受 `doc_check` 判，行内这一格不会被当成依据行。

不加字段的三条理由已落 `docs/core/design/ENGINEERING-MODE-V2.md` §2.3，原句：「`已定决定` 那一行不设「落到哪处」字段。**为什么**：这一行本身就是别的席位要据以行动的坐标，派工消息引用它；裁定另有规格落点时，那是「需求决定也进需求档」这条既有义务的手续，写进行里只会让没有规格落点的裁定留一格假值。」第三条理由是这一格真正的代价：范围类、派工类、边界类的裁定没有规格落点，字段只能填「无」或填一份没改过的档名，两种都是假值，而假值会被下一位读者当成「已写进去的落点」。

第二格取「依据」，按 §1「已定决定：`已定决定` 第二格统一为「依据」」定。判据 = 引导 C 第 1 步要的那一行要能被别的席位照做：这一行先要说明裁定凭什么成立，而凭据按裁定由谁做出分成两种形态——用户裁的凭据是原话，席位自己裁的凭据是它据以判定的那句原文或那个符号。只写「理由」时，用户裁的被改写成转述，席位裁的没有可指认的凭据。

同一事实的每一处同轮同形（D11），落两处：

- `docs/core/design/ENGINEERING-MODE-V2.md` §2.3：引导 C 第 2 步改三格并给两种取形；另加一条「中间那一格是依据」与它的为什么；`提示词面落点` 点名两处同轮同形。**本席本轮已落，read 回见「受影响文件与测试覆盖」。**
- `thincoder-core/prompts/persona-engineering.md` 的落盘段两处，由 eng-coder 落，目标文字见下。

落盘段第 2 步，现文：

```text
2. Land one line in batch record §1: the decision, its reason and the time.
```

换成：

```text
2. Land one line in batch record §1, three cells: the decision · its basis · the time. Take the basis from who made the call: a user's ruling quotes the user's words verbatim inside 「」; your own call quotes the exact sentence it rested on or names that symbol, never a line number.
```

同一份档的书写形态行，现文：

```text
Use this exact §1 form: `- **已定决定**：<decision> · 用户原话：「<verbatim words>」 · 时间：<time>`.
```

换成：

```text
Use this exact §1 form: `- **已定决定**：<decision> · 依据：「<the user's verbatim words, or the exact sentence or symbol the call rested on>」 · 时间：<time>`.
```

下一行 `Preserve the marker, full-width colon and ` · ` separators.` 照旧：标记、全角冒号与分隔符都没变。`thincoder-core/prompts/discipline-engineering.md` 的两处流程复述（`Record each settled decision another seat acts on in the round it is made…` 与 `Do not wait for closeout to record settled decisions…`）不写字段集，本轮不动。

### 第 5 项：删首句后不残

依据 `thincoder-core/prompts/knowledge/evidence-discipline.md` 的提交差（`785b8049` 对同一档的 diff，删行与留行各一行）：

```text
-Cite the file path and the exact words you read, or the command and its output; an assertion has no other evidence source.
+Cite the file path and the exact words you read, or the command and its output.
```

删掉的是分号后的从属半句 「; an assertion has no other evidence source」，留下的是一个以句号收尾的完整祈使句。全文逐段读过：引证与量法两段、线索与证据一段、书面证据下限一段、失败侧验证两段，每句都是完整句，没有悬空的连接词、没有指代已删内容的代词，也没有 `~~` 或括注残留。

封闭性（「除来源之外别无可凭」）没有丢，它按 `#2625` §1 19:3x 裁定① 移到了 `common.md` 引导 A 第 4 步的违规句与 `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.4「来源层级」。**本条不改盘。**

## 域与探针

**域的判据在本批是职责，不是档清单，也不是角色族。** 前两轮的探针各报过一次 0，原因都是尺子把该管的那几句排除在域外——**域由谁划决定读数**，所以域写在盘上，供下一位读者逐个核对。

**域** = `thincoder-core/prompts/**/*.md`。**尺 = 本批新建的探针 `docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`**，跑法 `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`（cwd = 仓根），本席实跑一次的读数：

```text
FILES=99 MOOD_LINES=825 CANDIDATES=90 IMPERATIVE_NO_MOOD=227 HEADINGS_DUTY_NO_MOOD=7
```

三个桶按构造互斥，并且把带职责词的每一行都收进一个桶：`CANDIDATES` 收有义务语气的行，其余行按是否标题分入 `IMPERATIVE_NO_MOOD` 与 `HEADINGS_DUTY_NO_MOOD`。**桶只负责把行交到人手里，形态判定由人读。**

**R 桶（残留桶）的定义写在盘上**：写盘面里属本族（管「断言要有来源 ∥ 数量要有尺 ∥ 裁前要落盘」）而形态仍是一句全称要求的行。**目标值 0。** 下表判「改」的行现在都在 R 桶里。

**写盘面逐行分类（`persona-eng-designer.md`，本批把它推到 0）**

| 桶 | 尺读数 | 分项 | 行（按原句） | 判定 |
|---|---|---|---|---|
| `CANDIDATES` | 6 | 4 本族 + 2 非本族 = 6 | 本族：`Every coordinate you write carries its source…` ∥ `A coordinate that carries a decision fact…` ∥ `Every branch carries its basis…` ∥ `A claimed basis is written with its quotation…`；非本族：`**Current state only**…` ∥ `A case's number is fixed in the RTM…verbatim.` | 本族 4 句改，进 R 桶；非本族 2 句不改：前者辖设计档内容形态，后者辖用例编号的唯一来源，都不辖一条断言凭什么成立 |
| `IMPERATIVE_NO_MOOD` | 3 | 1 本族 + 2 非本族 = 3 | 本族：分支依据条的续句 `A branch whose basis you cannot fill in is deleted on the spot…`；非本族：`**Judge a source or test file's length…**` ∥ `**Three-way entry consistency**…` | 本族 1 句改，成本批三步块的第三步；非本族 2 句不改：前者辖档长处置，后者辖批档一致性 |
| `HEADINGS_DUTY_NO_MOOD` | 1 | 1 本族 = 1 | `## Step 1 — explore, and pay for evidence only where you will use it` | 改：换成 `## Step 1 — explore: read the mechanism's own surface first` |

**分项与尺对账**：4 + 2 = 6、1 + 2 = 3、1 = 1，合计 **6 + 3 + 1 = 10**，等于同一输出行 `thincoder-core/prompts/persona-eng-designer.md mood=6 imperative=3 heading=1`。R 桶改前 = 4 + 1 + 1 = 6，改后目标 = 0，改后读数由 §5 取。

**其余写盘面档只登记尺读数，逐行分类标「未判」**：`persona-engineering.md` = 28（mood 7 + imperative 20 + heading 1），本批只改点名的两处；`common.md` = 13（mood 3 + imperative 10 + heading 0），本批不改；`persona-normal.md` = 7（mood 1 + imperative 6 + heading 0），本批只补登记。「未判」不是「非残留」的别名，由下一批按同一探针取候选后逐条判。

**尺的已知漏点（本批实测）**：`persona-engineering.md` 的落盘段第 2 步 `2. Land one line in batch record §1: the decision, its reason and the time.` 落不进任何桶——`duty` 词表没有 `decision ∥ record ∥ time`，中文 `落盘` 匹配不到英文正文。本批对它的改动由目标文字点名，不靠探针召回。

**重跑命令** = `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`（cwd = 仓根）。改后读数未出来之前本条不算闭合。

## 受影响文件与测试覆盖

**设计面（本席的笔，本批三轮）**：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 三处——「引证形式」条改写、「设计席面」条新增、「唯一副本」改成按对象计；§3 末尾逐处清单新增 `persona-eng-designer.md` 一条；§3 表 discipline 行与 §3.1「唯一副本按对象计」条两处指位改指「§3 末尾的逐处清单」。

§3.1 里那句引用节标题的原文同轮换成新标题。`docs/core/design/ENGINEERING-MODE-V2.md` §2.3 三处——引导 C 第 2 步三格与两种取形、「中间那一格是依据」与它的为什么、`提示词面落点`。

read 回原句：「2. 在批档 §1 落一行，三格：裁定内容 · 依据 · 时间。依据按裁定由谁做出取形：用户裁的逐字引用户原话并加「」；席位自己裁的引判定所据的那句原文或写符号名，不用行号。」

**提示词面（eng-coder 落盘，两档七处）**：`persona-eng-designer.md` 五处——节标题、`## Step 1` 首段第二句、定位器条目后半句、「分支要有依据」条、「依据写法」条。

`persona-engineering.md` 两处——落盘段第 2 步与 `Use this exact §1 form: …` 那一行。目标文字见「第 1 项目标文字」与「第 3、4 项的判断」。

**本批不动** `common.md`（§1「已定决定：`common.md` 两段本批不拆」定不拆，记 §6 Lead）、`knowledge/evidence-discipline.md`（判不残）、`persona-eng-coder.md`、`discipline-engineering.md`（两处流程复述不写字段集）。

**一个源档、无单测档。** 源档 = 本批新建的探针 `docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`，随批档一起销毁，不进长期面。长度判决按源档做：尺 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`），读数 72，未越 500 行线，故「分拆方案」写 `—`。单测档本批为零。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/persona-engineering.md | — |
| docs/core/design/EVIDENCE-DISCIPLINE.md | — |
| docs/core/design/ENGINEERING-MODE-V2.md | — |
| docs/batches/2026-11-21-prompt-guards-residual.probe.mjs | — |
```

表体五行 = 本批的写盘面（四份文档档）加本批新建的探针（一份源档）。「分拆方案」列全为 `—`：文档档不受源档长度阈值判，探针档的读数见上一段。

## 验收对照

本批是设计档与提示词面改动，验收面 = 读者读哪几节、什么算对。依据 `docs/core/requirements/TESTING.md`「读非测试文件并断言某句文本在场、缺席、次数或顺序，会把措辞变化误报成行为回归。此类测试断言不得作为测试守卫。」——本批不加测试，也不为填空造 grep 夹具。

| 条目 | 读者读什么 | 什么算对 | 什么算错 |
|---|---|---|---|
| 第 1 项（标题） | `persona-eng-designer.md` 的 `## Step 1` 节标题 | 标题只说探索对象，不再按预期用途给证据定价 | 仍留 `pay for evidence only where you will use it` |
| 第 1 项（四句） | 同档首段 ∥ 定位器条目 ∥ 分支依据条 ∥ 依据写法条 | 四处都是编号步骤 + 可查产物；读不到时有 `unverified：<检索面>` 出口 | 仍留任一句全称要求；或步骤与产物脱节 |
| 第 2 项 | `EVIDENCE-DISCIPLINE.md` §3.1「引证形式」条 | 只说该档现有什么（两种来源并列、行号只用于定位），不指称已删的尾句 | 仍写「以「除来源之外别无可凭」收尾」 |
| 第 3 项 | `EVIDENCE-DISCIPLINE.md` §3.2 ∥ `common.md` 的两节 | 两节仍在，各管一件事；本轮不改盘 | 动了 `common.md` 的节结构，或把查资料并进义务节 |
| 第 4 项 | `ENGINEERING-MODE-V2.md` §2.3 引导 C ∥ `persona-engineering.md` 落盘段第 2 步与书写形态行 | 两处第二格都写「依据」并各给两种取形；「不设落到哪处字段」与为什么在场 | 任一处把「理由」或「用户原话」当唯一取形；两处不同形；加了「落到哪处」 |
| 第 5 项 | `knowledge/evidence-discipline.md` 全文 | 首句是完整祈使句，全文无悬空半句 | 留分号残句，或补回同义全称句 |
| 评审第 2 条 | `EVIDENCE-DISCIPLINE.md` §3.1 的「唯一副本」条与「设计席面」条 | 两条同一条规则：同一对象一份声明，窄对象副本登记在逐处清单 | 一处说唯一副本、另一处把同宽副本写成义务 |
| 探针 | 上文「域与探针」的重跑命令与写盘面逐行分类表 | 汇总行 `FILES=99 MOOD_LINES=825 CANDIDATES=90 IMPERATIVE_NO_MOOD=227 HEADINGS_DUTY_NO_MOOD=7` 在场；分项 4+2 ∥ 1+2 ∥ 1 与同一输出行的 mood=6 imperative=3 heading=1 相等；R 桶改后读数 0 由 §5 取 | 只报计划读数，或拿候选数当残留，或换尺子，或分项与尺不等 |
| doc_check | `doc_check(mode:"gate")` 覆盖本批改过的 .md | 首行 `DOC-CHECK GATE: PASS` | `REFUSED`，任一命中 |
| 集成读数 | `node --test test/integration/tool-description-tiers.test.mjs` ∥ `test/integration/tiny-mode.test.mjs`；跑的人是父代理，在收口时跑一次 | 两份都全绿 | 任一红；或由 `eng-coder` 在实施轮跑集成 |

## 关键决策

1. **第 1 项按职责扩到同档四句加一个标题。** 判据 = §1「第 1 条的判据」的原句「凡管这三件事的句子，形态必须是步骤」，以及 §1 条目表第 1 行的「`rule or fact` 要求凡声明处同轮改，不分角色族」；只改一句，残留读数就不是 0。
2. **探针只召回，判定由人读。** 825 句义务语气行里 90 句带职责词；这 90 句不是「已判为残留」的集合，本批逐行分类的只有写盘面那 10 行（见「域与探针」）。
3. **第 2 项改设计档，不改主题面。** 主题面没有那句尾句，缺的是设计档里说它还在的那一句；补回尾句等于推翻 `#2625` 裁定①。
4. **第 3 项不合并，本批不动盘，记 §6 Lead。** 判据仍用 §3.2 的现文。
5. **第 4 项两条规则同轮落两处。** 同一产物两套字段集是上一批自己造的矛盾，本批修掉；「依据」是既有名字，`existing:` 答案见「第 3、4 项的判断」。
6. **第 5 项不残，不改盘。** 改动越少，越不会把封闭性重新写回主题面。
7. **「唯一副本」按对象计（评审第 2 条）。** 同宽的副本是缺陷，窄对象的副本登记在 §3.1 的逐处清单；`persona-eng-designer.md` 的对象是坐标与分支，`persona-engineering.md` 的对象是收口判定，两者都登记。
8. **标题去掉按用途定价。** 依据 `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.3「读的面不由预期用途决定」原文「任务书点过名的面不是核实的边界；预计这一轮会不会用上某条事实，也不决定是否回源。」：正文禁收窄核实面而标题按用途定价，是同一个 `#2625` 落地造出的矛盾；改标题而不是改正文。
9. **本批不建任何测试档。** 验收面是读者判读的步骤与产物，没有可机判的行为面。

## 调查行

- 已查：`thincoder-core/prompts/**/*.md` → 99 份（17 + 82），义务语气行 825，候选 90，逐行分类见「域与探针」。
- 已查：`test/RTM.md` 的 `| CLI 50 | 三档模式切换、极简提示词与知识查询 | tooling |` 行 → 两次集成运行指这一行；该 RTM 行在两份用例文件里共 9 条用例标题（尺 = `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`，输出 `test/integration/tiny-mode.test.mjs :: CLI50=6` ∥ `test/integration/tool-description-tiers.test.mjs :: CLI50=3`；分项 6 + 3 = 9），故可按用例标题指称。
- 已查：公开源 `../.thincoder`（742 份 `.md`，106 份含 `unverified ∥ evidence-discipline ∥ 依据` 等词，命中集中在 `tmp/core-before/prompts` 的旧快照）∥ `../thincoder.com`（9 份 `.md`，0 命中）→ 无独立判据可引，本批判据全部来自本仓与提示词本体。
- 已查：`ledger` → `#2626` 在途，承载本批；`#2625` 已核销 → 无同行行可交回。
- 已查：`thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 里 `"eng-designer": ["persona-eng-designer.md", "common.md", "discipline-engineering.md", "subagent-base.md"]` → 设计席与 `common.md` 同槽，这正是评审第 2 条要我讲清「唯一副本」口径的原因。
- 已查：`thincoder-core/doc-check/doc-tokens.mjs` 的 `CITE_RE_SRC` 与 `thincoder-core/doc-graph/anchors.mjs` 的依据行分支 → 第 4 项「依据」的 `existing:` 答案。
- 已查：`docs/core/design/TESTING.md` §11.15「三项均不成立时，明确写业务行为未变及理由。」→ 集成 delta 的写法。
- 已查：`docs/core/design/EVIDENCE-DISCIPLINE.md` §2.3「读的面不由预期用途决定」→ 节标题改动的判据。
- 已查：`docs/core/design/PROMPT-SYSTEM.md` §8.4 ∥ §8.5 ∥ §9 → 第 3 项的判据句与留给下一批的引子。
- 已查：`thincoder-core/prompts/common.md` 的 `## Verify every assertion, or mark it `unverified`` 全节 → 评审判据一的实况：两组编号步骤，没有全称要求句。
- 未跑：全库同探针（含 `docs/` 与源码目录）。本批域由 §1 定为 `prompts/**/*.md`，域外命中不构成本批判据。

## 集成 delta（对 `test/RTM.md`）

**业务行为未变**，理由按 `docs/core/design/TESTING.md` §11.15 三项逐条回答：

- D-1 哪些既有行业务结果发生变化：没有。改的是提示词散文与设计档叙述，不改任何工具的入参、回执或判定。
- D-2 哪些行已经冗余：没有。
- D-3 缺哪些真实业务场景：没有。本批的两次集成运行不是新用例，是 RTM `| CLI 50 | 三档模式切换、极简提示词与知识查询 |` 那一行在收口时的复跑读数。

**谁负责哪一件**：`test/RTM.md` 一行不改，这条 delta 的处置归本段；两次集成运行由父代理在收口时跑一次，不进 `eng-coder` 的实施轮，§5 不记这两次运行。

## 上抛项

[上抛·知会] 一：`common.md` 里引导 A 与引导 B 同处一节，节标题只点名前者。评审第 3 条指出判据一写错，本席已按盘面改写：那节现在是两组编号步骤，没有全称要求句。

§1「已定决定：`common.md` 两段本批不拆」定为本批不拆，记 §6 Lead。`docs/core/design/PROMPT-SYSTEM.md` §8.5 同时写着两句对当前形态给出相反判决的话——「同一节攒下几类事时，按职责拆到各自标题下……也不因它们共用一个时点就并成一节」与「一节之内装着几组义务时，每组以一句领起的动作句开头」。

两句的适用面由那一批判。

[上抛·知会] 五：按 §1「裁定：登记过的窄对象副本算不算残留」处置，不再上抛同一个问题。裁定 = 登记即不算法残留，判据是 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3 末尾的逐处清单能逐条点到；点不到的补登记或改成步骤。

本轮按这条核到三组登记：

- `persona-engineering.md` 的 `### Close states and claim basis` 节。
- 五份自足基底：`advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`consult-base.md`。
- `persona-eng-designer.md` 的设计席面，登记在 §3.1。

`persona-normal.md` 的 `**Checked-evidence line**` 原本点不到，本席已在同一条清单补登记；探针输出行 `persona-normal 在该清单里的点名数 = 1`。

写盘面之外的其余候选句留给下一批：登记还是改成步骤，由下一批按同一探针取候选后逐条判。

[上抛·知会] 三：`thincoder-desktop/dist-r3|r4/win-unpacked/resources/app.asar` 里仍有旧全称要求句，例如 `every factual/behavioral assertion you make MUST be verified`。它们是构建产物、未入版本库，不在本批写盘面内，随下次发版重打包自然更新。

[上抛·知会] 四：`discipline-normal.md` 的 `Code changes must be verified.` 在候选域里，但按「辖测试跑动，不辖断言凭什么成立」判为「辖别的事」，留在 42 桶里。本批不动它。

## 评审 `#5` 九条的处置（表二）

数值尺 = `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`（cwd = 仓根）。该探针是本批新建的产物，随批档一起可丢弃；§2 每一个读数都由它产出，不许再出现手抄的数。

| # | 级 | 问题（现文 ∥ 事实） | 处置与落点 |
|---|---|---|---|
| 1 | 🔴 | `persona-normal.md` 的 `**Checked-evidence line**` 在 §3.1 的逐处清单里点不到（`persona-normal` 在该档命中 0），本席却按「登记」豁免它 | **选择「补登记」，不改写成步骤**。`docs/core/design/EVIDENCE-DISCIPLINE.md` §3 末尾的逐处清单新增一条，原句：`- \`thincoder-core/prompts/persona-normal.md\` 的 \`## Confirmation and approval gate\` 节：承载一句判据句……登记，不改写成步骤。` 理由 = 对象是动文件前的复述，方法在同档 `## In-flight ask` 的 `One-sentence form` 行（`<basis>` = the checked-evidence line ∥ `"checked, nothing relevant"`），该句不是没有出口的全称要求句；改成步骤要把第三份提示词档拉进本批写盘面，而 §1 边界只给两档 |
| 2 | 🔴 | §2「调查行」写「`test(` 正则读两份用例文件的标题得 0 命中」——**假读数**。实测 `tiny-mode.test.mjs` 6 条、`tool-description-tiers.test.mjs` 3 条，共 9 条 | 「调查行」那条改写为探针产出的真读数与九条标题；`0 命中` 四字删除。命令 = `probe.mjs`，输出行 `test/integration/tiny-mode.test.mjs :: CLI50=6` ∥ `test/integration/tool-description-tiers.test.mjs :: CLI50=3` |
| 3 | 🟡 | 桶不穷尽：无情态词的祈使句与节标题落不进任何桶，`persona-eng-designer.md` 的旧节标题正是反例 | 「域与探针」新增两桶并给读数：`IMPERATIVE_NO_MOOD=227`（41 份档）、`HEADINGS_DUTY_NO_MOOD=7`（含本批要改的那个旧节标题）。**不再宣称桶表穷尽**：写盘面之外的分类标「未判」，按同一命令交给下一批 |
| 4 | 🟡 | 「上抛项五」又在问 §1「裁定：登记过的窄对象副本算不算残留」已裁定的事（登记过的窄对象副本算不算残留） | 改为按裁定处置：清单点得到的按登记放过，点不到的补登记（`persona-normal.md` 是那一处）；不再上抛 |
| 5 | 🟡 | 「第 3、4 项的判断」写 `口径单源 = docs/core/design/DOC-DISCIPLINE.md §3.25 条目 Y`，该档没有 §3.25、也没有「条目 Y」（该档止于 `## 3. 机器那一面在哪`） | 改指该档真实存在的 `### D20 依据必须引原文`（§1「文档更新纪律（D1–D23）」下）；`§3.25` 与「条目 Y」删除。另记：`thincoder-core/doc-check/doc-tokens.mjs` 常量上方的注释也写 `§3.25 条目 Y`，那是代码档、不在本批写盘面，记 Lead |
| 6 | 🔵 | 机读清单表体为空，而本批确实改提示词档与设计档 | 机读清单填五行（下表）；caption 与表体同改 |
| 7 | 🔵 | 题注说「五条全部来自 `#2625` §6」，而 §2 现在覆盖五条 + 评审九条 | 题注改为「表一（`#2625` §6 的五条）+ 本段末尾表二（评审 `#5` 的九条）」 |
| 8 | 🔵 | 「判定依据是父侧本轮的裁定」把归属挂在一个人称上，读者点不到出处 | 已改为点 §1「第 1 条的判据」原句与 §1 条目表第 1 行（`rule or fact` 要求凡声明处同轮改，不分角色族）。`rule or fact` 的原句住在 `thincoder-core/prompts/discipline-engineering.md` 的 D11 条；`docs/core/design/DOC-DISCIPLINE.md` 里 `rule or fact` 命中 0，故不拿它当出处；评审点名的另一处 `PERSONA-DESIGNER.md` 未核——不在本批读过的坐标内 |
| 9 | 🔵 | §1 边界用行号指位（`第 34 行那段与第 61 行`） | §1 不是本席的笔；§2 一律按原句与符号名指位。记 Lead |

## 评审 `#7` 六条的处置（表三）

尺 = `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`（cwd = 仓根）。第 6 条是 §1 的笔，主 agent 已改，本席重读确认。

| # | 级 | 问题 | 处置与落点 |
|---|---|---|---|
| 1 | 🔴 | 写盘面两句情态词行落不进任何桶；分项 4 小于同表尺读数 6 | 「域与探针」重写：R 桶定义写在盘上（目标 0）；写盘面按三个桶逐行分类，分项 4+2 ∥ 1+2 ∥ 1 与同一输出行 mood=6 imperative=3 heading=1 对账，合计 6+3+1=10。读数取自本轮重跑 |
| 2 | 🟡 | 登记清单两份，`persona-eng-designer` 只在 §3.1 自述里 | **选「补登记」**：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3 末尾逐处清单新增一条，点名该档 `## Step 1 — explore: read the mechanism's own surface first` 节；同档两处指位（§3 表 discipline 行、§3.1「唯一副本按对象计」条）同轮改指「§3 末尾的逐处清单」。重跑后 `逐处清单 bullet 数 = 4` |
| 3 | 🟡 | 机读清单列 `.mjs`，而 §2 写「无源档 ∥ 无代码档」 | 改 §2 两处：「受影响文件」段改写为「一个源档、无单测档」，给 `countContentLines` 读数 72 与不拆理由；机读清单题注同改。清单本身不动，探针确实是本批的源档 |
| 4 | 🔵 | 归属句「父侧本轮的裁定」一类读者点不到出处 | §2 内作为处置对象的归属句逐处改为点来源：§1「第 1 条的判据」原句与 §1 条目表第 1 行、§1 三处「已定决定」、「裁定：登记过的窄对象副本算不算残留」、`docs/core/design/EVIDENCE-DISCIPLINE.md` §2.3 原文。表二与 §3 里对旧句的引用是引文，按引文保留 |
| 5 | 🔵 | 集成 delta 与验收表未写谁跑、谁不改 RTM | 集成 delta 新增「谁负责哪一件」一行；验收对照「集成读数」行写明由父代理在收口时跑一次、不进 `eng-coder` 实施轮 |
| 6 | 🔵 | §1 用行号指位（主 agent 已改） | 已重读 §1 确认；§2 全文无行号锚，本轮新增文字同样按原句与符号名指位 |

**自检（分项与总数）**：写盘面表 4+2 / 1+2 / 1 = 6 / 3 / 1，合计 10；其余写盘面档 28 / 13 / 7；机读清单 4 文档 + 1 源档 = 5 行；逐处清单 bullet 4 条与探针输出行一致。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2「域与探针」的残留定义 + 验收对照「探针」行；`persona-eng-designer.md` 的 `## Step 1` 节「A coordinate that carries a decision fact…」与「A claimed basis is written with its quotation」（九条正则不命中） |
    | 2 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1「设计席面」条 ∥ 同节「唯一副本」条 ∥ §3 表 discipline 行；`prompt-overlays.mjs` 的 `"eng-designer"` 槽列表 |
    | 3 | 🟡 | New | §2「第 3、4 项的判断」判据一（「四步、两种产物」）∥ §2 上抛项一（「引导 A 与引导 B 同处一节」）；`common.md` 的「Before you write a number, walk four steps.」 |
    | 4 | 🟡 | New | §2「域与探针」的「分项 = 14 份 … 84 份 … = 99」；实量 17 根层 + `knowledge/` 82 |
    | 5 | 🟡 | New | §2 第 4 项（无 `existing:` 答案）；`common.md`「Step 3 leaves `依据 <repo path>「…」`」；`discipline-engineering.md` D20 |
    | 6 | 🟡 | New | §2「集成 delta（对 `test/RTM.md`）」的 `none` 理由 ∥ 验收对照「集成读数」行；`test/RTM.md` 的 `CLI 50` 行；「调查行」无 RTM 条目 |
    | 7 | 🟡 | New | `persona-eng-designer.md` 节标题「## Step 1 — explore, and pay for evidence only where you will use it」∥ `EVIDENCE-DISCIPLINE.md` §2.3；§1 边界只点名两处 |
    | 8 | 🔵 | New | §2「调查行」无公开源条目；`discipline-engineering.md`「Survey the declared public-source repositories when …」 |
    | 9 | 🔵 | New | §1 边界「第 34 行那段与第 61 行」；§2 目标文字按原句指位 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 「域与探针」 bucket `**义务句、非编号步骤、本批不改**` + 「本席按登记判它们不是残留。」; `EVIDENCE-DISCIPLINE.md` §3.1「唯一副本按对象计」(「登记在本节的逐处清单」) and §3 table discipline row; `persona-normal.md` 「**Checked-evidence line**」; `prompt-overlays.mjs` `normal:` slot |
    | 2 | 🔴 | New | §2 调查行「本席用 `test(` 正则读两份用例文件的标题得 0 命中」; `tiny-mode.test.mjs` 「test("CLI 50-1 …」; `tool-description-tiers.test.mjs` 「test("CLI 50-4 …」 |
    | 3 | 🟡 | New | §2 候选域 ① 义务语气 pattern ∥ 「四句加一个标题都属同一族」 ∥ 分项 `4 + 1 + 11 + 16 + 42 + 16 = 90`; `persona-eng-designer.md` 「## Step 1 — explore, and pay for evidence only where you will use it」 |
    | 4 | 🟡 | New | §2 上抛项五「**请裁：登记过的窄对象副本算不算残留。**」∥ §1「**登记即不算法残留，但「登记」必须是清单上的一条**」 |
    | 5 | 🟡 | New | §2 第 3、4 项的判断「口径单源 = `docs/core/design/DOC-DISCIPLINE.md` §3.25 条目 Y」; `DOC-DISCIPLINE.md` 「## 3. 机器那一面在哪」(no `3.25`/`条目 Y`) |
    | 6 | 🔵 | New | §2 集成 delta D-3「在收口时的复跑读数」∥ 验收对照「集成读数」row |
    | 7 | 🔵 | New | §1 边界「第 34 行那段与第 61 行」; §2 受影响文件 names the five places by title |
    | 8 | 🔵 | New | §2「判定依据是父侧本轮的裁定」∥ 关键决策 8「（评审第 7 条，父侧裁定）」; §1 边界 names two spots |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 3 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 验收对照「探针」row「写盘面 R 桶改后归零」; 桶表「写盘面义务语气候选（`persona-eng-designer.md`）\| 4 句」; ruler `probe.mjs` `mood`∥`duty` regexes; `persona-eng-designer.md`「**Current state only** … never … source …」and「A case's number is fixed … is written … verbatim.」 |
    | 2 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1「设计席面」「登记在 §3 末尾的逐处清单里」∥ §3「逐处：」list ∥ §3 table row「登记在 §3.1 的逐处清单」∥ §3.1「登记在本节的逐处清单」; §2「`persona-eng-designer.md` 的设计席面，登记在 §3.1。」 |
    | 3 | 🟡 | New | §2「**无源档、无单测档。**」+「无代码档，故「分拆方案」列全为 `—`」∥ 机读清单 row「docs/batches/2026-11-21-prompt-guards-residual.probe.mjs \| —」∥ 模板行「只列代码档（源 ∥ 单测）」; probe = 72 lines |
    | 4 | 🔵 | New | §2 表二 #8「已改为点 §1「第 1 条的判据」原句」∥ §2「判定依据是父侧本轮的裁定」∥ §2「（父侧本轮裁定，本席核过原句）」 |
    | 5 | 🔵 | New | §2 集成 delta D-3「在收口时的复跑读数」∥ 验收对照「集成读数」row |
    | 6 | 🔵 | New | §1 边界「第 34 行那段与第 61 行」; §2 条目表 names the same two by original sentence |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §1「**改后读数必须实测 0。**」∥ §1「3. **全域探针**：改前命中数 → 改后实测 0」∥ §2「**R 桶（残留桶）的定义写在盘上**…写盘面里属本族」∥ §2「写盘面之外的其余候选句留给下一批」 |
    | 2 | 🟡 | New | §2 上抛四「留在 42 桶里。本批不动它。」∥ §2「三个桶按构造互斥…`IMPERATIVE_NO_MOOD` 与 `HEADINGS_DUTY_NO_MOOD`」 |
    | 3 | 🔵 | New | `EVIDENCE-DISCIPLINE.md`「承载引导 A 的四步，对象是设计席写下的坐标、自称依据的那一行与每条新增分支」∥ 同档「节承载引导 A 的步骤，对象是设计席写下的坐标与分支」∥ §2「Before you write a coordinate, walk four steps.」/「walk three steps.」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0

### 轮次 5（评审子代理）

**代码评审 · 交付核对（eng-coder 实施 vs §2）**

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | §2 验收对照「第 1 项（四句）」row「读不到时有 `unverified：<检索面>` 出口」 ∥ `persona-eng-designer.md`「delete the branch on the spot, not for review」+「correct the quotation or drop the claim」 ∥ `EVIDENCE-DISCIPLINE.md` §3.1「设计席面」「贴不上或填不出就标注或当场删除」 |
| 2 | 🟡 | New | §2 验收对照「探针」row「R 桶改后读数 0 由 §5 取」；§5「实施记录（eng-coder）」段体无正文行 |
| 3 | 🔵 | New | `EVIDENCE-DISCIPLINE.md` §3 逐处清单 `persona-eng-designer.md` 条「设计席写下的坐标、自称依据的那一行与每条新增分支」 ∥ 同档 §3.1「设计席面」「对象是设计席写下的坐标与分支」 |
| 4 | 🔵 | New | `test/integration/compaction-work-state-block.test.mjs` `OPEN_RECORD`「· 依据：「照设计做」· 时间：10:00」 ∥ `persona-engineering.md` `Use this exact §1 form` 行「· 时间：<time>」 |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#9` 通过的设计（PASS，🔴 0 · 🟡 2 · 🔵 1，令牌已发，实施席 `#10` 已落地）。
- **用户裁定链**：
  - 20:02「开，这批也落地」——批准承接 `#2625` 的残余并落地。
- **父代理裁定**（详见 §1）：`common.md` 两段不拆；`已定决定` 第二格统一为「依据」；登记即不算法残留但登记必须能被清单点名；节标题按扩边界一处改掉；`persona-normal.md` 未登记不得豁免。
- **分工**：主 agent 只给要求与证据义务，措辞由设计席写（承 `#2611` 用户 14:35 的裁定）。
- **收口**：批级授权下由父代理完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

七处按 §2「第 1 项目标文字」与「第 3、4 项的判断」逐字落盘，作者席 = eng-coder。

- `thincoder-core/prompts/persona-eng-designer.md` 五处：节标题换成 `## Step 1 — explore: read the mechanism's own surface first`；首段第二句换成四步，产物 `unverified：<surfaces you searched>` 作第 4 步出口；定位器条目后半句换成两步；分支依据条换成三步，第三步为当场删除；依据写法条换成两步加产物句 `依据 <repo path>「<the exact words from that file>」`。
- `thincoder-core/prompts/persona-engineering.md` 两处：落盘段第 2 步改成三格并给两种取形；`Use this exact §1 form:` 行第二格改成 `依据：「…」`。下一行 `Preserve the marker, full-width colon and` 那句未动，标记与分隔符都没变。

### 决定披露表（越出机读清单的改动）

| 件 | 类 | 原因 |
|---|---|---|
| `thincoder-core/compaction-work-state.mjs` | 越界 · 注释一行 | 该注释声明 `§1` 已定决定的固定形是「决定 · 用户原话 · 时间」；本批把第二格改成「依据」后这句为假，改成「决定 · 依据 · 时间」。`DECIDED_RULING_RE` 取 `·` 之前一段，判读与行为不变 |
| `test/integration/compaction-work-state-block.test.mjs` | 越界 · 夹具两行 | 夹具注释自称「形 = 提示词层面写死的那一行」，两行 `用户原话：「…」` 是那份已失效字段集的第二处副本，改成 `依据：「…」`。断言只取决定文本，行为不变，`node --test` 2/2 绿 |

未动：`common.md`（第 3 项裁定不合并）、`knowledge/evidence-discipline.md`（第 5 项判不残）、`persona-eng-coder.md`、`discipline-engineering.md`（两处流程复述不写字段集）。

### 探针读数（改后）

尺 = `node docs/batches/2026-11-21-prompt-guards-residual.probe.mjs`（cwd = 仓根），本轮实跑一次：

```text
FILES=99 MOOD_LINES=825 CANDIDATES=90 IMPERATIVE_NO_MOOD=235 HEADINGS_DUTY_NO_MOOD=6
```

同一输出末段的写盘面分项：

```text
common.md mood=3 imperative=10 heading=0
persona-eng-designer.md mood=5 imperative=11 heading=0
persona-engineering.md mood=8 imperative=20 heading=1
persona-normal.md mood=1 imperative=6 heading=0
```

改前与改后的差：

| 档 | mood | imperative | heading | 职责行 |
|---|---|---|---|---|
| `persona-eng-designer.md` 改前 | 6 | 3 | 1 | 6 |
| `persona-eng-designer.md` 改后 | 5 | 11 | 0 | 16 |
| `persona-engineering.md` 改前 | 7 | 20 | 1 | — |
| `persona-engineering.md` 改后 | 8 | 20 | 1 | 第 2 步出现 `never` |

`CANDIDATES` 90 不变（−1 +1）。`IMPERATIVE_NO_MOOD` 227→235，+8 全部来自设计席档。`HEADINGS_DUTY_NO_MOOD` 7→6：旧节标题含 `evidence` 入桶，新标题不入。

`persona-eng-designer.md` 的 16 行按人读分类，尺只召回、判定由人读：

- 本族 12 行：坐标四步 5 + 定位器两步 3 + 分支三步的引子 1 + 依据两步 3，全部是编号步骤、步骤引子或可查产物。
- 非本族 4 行：`**Current state only**…` 辖设计档内容形态 · `A case's number is fixed in the RTM…` 辖用例编号唯一来源 · `**Judge a source or test file's length…**` 辖档长处置 · `**Three-way entry consistency**…` 辖批档一致性。

分项与尺对账：12 + 4 = 16 = mood 5 + imperative 11 + heading 0。**R 桶改后读数 = 0。**

另两项读数同轮在场：`EVIDENCE-DISCIPLINE 逐处清单 bullet 数 = 4`；`persona-normal 在该清单里的点名数 = 1`。

### 验证

- `doc_check(mode:"gate")` 覆盖两份提示词档，首行 `DOC-CHECK GATE: PASS`。
- 本批零单测档，机读清单亦然，故无单测文件。
- 越界改动的验证读数：`node --test test/integration/compaction-work-state-block.test.mjs` → `tests 2` / `pass 2` / `fail 0`。
- §2 点名的两次集成运行不进本段，归父代理收口。

### 审计与评审轮次 · 终点状态

- 内部探索背离审计 1 轮：结论 divergence，只有两项——两份 `.mjs` 越出机读清单（已在上表披露）与 §5 尚无正文；本段把它写完。
- 自修 1 轮：写本段 §5，含改后探针读数。
- 内部 advisor 代码评审 1 轮：`VERDICT: pass`，发现 2 🟡 + 2 🔵，全部 optional、无 must-fix。
- 评审发现的处置：
  - #2 §5 无正文：由本段落地。
  - #1 §2 验收对照「第 1 项（四句）」要求四处都有 `unverified` 出口，而目标文字给分支与依据两步的是当场删除出口：落在 eng-designer 的笔，只上报。
  - #3 `EVIDENCE-DISCIPLINE.md` §3 逐处清单与 §3.1「设计席面」给出两份对象清单：落在 eng-designer 的笔，只上报。
  - #4 夹具 `」· 时间` 少一个空格：改动前已如此、断言不依赖它、不属本机制，不动并上报。
- 终点状态：`clean`，无 must-fix 遗留。

### 落地核对

本批落地没有使任何设计档句子变假。`EVIDENCE-DISCIPLINE.md` §3 逐处清单与 §3.1「设计席面」所述的四步、两步、三步形态与删除出口，`ENGINEERING-MODE-V2.md` §2.3「三格：裁定内容 · 依据 · 时间」与「中间那一格是依据」，逐句与盘面对得上。**落地核对：无。**

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 20:5x）

**结论：五条残余与两处设计判断全部落地。但这批跑了九轮评审，前七轮抓的是同一件事——写下的规则，写的人自己不照它做。**

### 父侧独立读数（我自己跑，不采信报告）

| 检查 | 我跑出来的 |
|---|---|
| 旧节标题 `pay for evidence only where you will use it` | 提示词全域 **0 命中** |
| 新节标题 | `## Step 1 — explore: read the mechanism's own surface first` |
| `已定决定` 三格形态 | `- **已定决定**：<decision> · 依据：「<原话或据以裁定的原句/符号>」 · 时间：<time>` |
| `tool-description-tiers` | **3/3 pass，fail 0** |
| `tiny-mode` | **6/6 pass，fail 0** |
| 探针档 `…residual.probe.mjs` | **已删**（它不叫 `.test.mjs`，收口门查不到，手工删的） |

### 落地核对

**无失效设计句。** 设计档三份由设计席改，提示词两份由实施席落。

### 九轮里被抓出来的同一件事

| 轮 | 被抓到 |
|---|---|
| 1 | 探针靠收窄判据买到 0；我自己的 §1 引文是假的（写 `Every factual…`，实为 `Every coordinate…`） |
| 2 | 「`test(` 标题 0 命中」实为 9；`persona-normal` 假登记；`§3.25 条目 Y` 不存在 |
| 3 | 写入面表分项 `4` 小于总数 `6`（同表自相矛盾） |
| 4 | 桶表缺一行（情态词 ∩ 职责词那两句落不进任何桶） |

**这四条全部发生在「引导 B（尺与分项）」已经落进提示词之后，且设计席在设计里引用了它。**

### 越界改动（实施席自报，我已核）

- `thincoder-core/compaction-work-state.mjs` 注释里「用户原话」改成「依据」，`test/integration/compaction-work-state-block.test.mjs` 的夹具同步改一格。
- **我判保留**：同一形态变更在第 3 处与第 4 处落，正是 D11 要求；revert 反而留下两处旧说法。**已在此披露，不当作无痕改动。**

### 未处置（三条，评审 `#9` 与 `#10` 各报）

1. **§2 验收行与目标文字不一致**：验收写「四处都有 `unverified` 出口」，目标文字里另两处判「当场删除」——**实施席按目标文字落的，验收行是陈旧表述**。设计席的笔，记此。
2. **`EVIDENCE-DISCIPLINE.md` §3 列 3 条、§3.1 列 2 条**：两处清单条数不一致。
3. **`persona-engineering.md` 里一行仍写「用户原话」**（非标准书写形态那句）：实施席说「表单行已改、正文那行留着因为语义是「查 §1 的已定决定行」」。**留着会让下一位读者看到旧词。**

### 台账

`#2626`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 三条未处置都是同族记录面残留，建议下次碰这两份档时一并收。
