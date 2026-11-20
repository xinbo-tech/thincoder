# 2026-11-20 · review-no-requirement-drift
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 06:06 裁定：以后要约束一下评审，提出的意见不能与需求相悖，不能给需求加限定。。
> 台账 = #2588（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 791c92bfe4db153050c8d702037c67b20362b274
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本批要办的事

约束评审席提意见的边界：**评审意见不得与需求相悖，不得给需求加限定。**

起因是上一批（`docs/batches/2026-11-20-review-pass-then-land.md`，已收口）的实际经过：评审提出 (a)(b) 两处限定，父侧原样转给设计席，设计席落笔，于是需求侧那句被判成「往决策里掺沙子」。缺陷不在评审一家的笔上，但嘴在评审。本批只管评审席这一侧。

- **已定决定**：评审意见不得与需求相悖；不得给需求加限定（补条件、补例外、补边界词）。认为需求本身有问题时只报问题、请用户裁定，不代写措辞 · 用户原话：「以后要约束一下评审，提出的意见不能与需求相悖，不能给需求加限定。」 · 时间：2026-11-20 06:06
- **已定决定**：本批只绑评审席，不绑设计席 · 用户原话：「开工」 · 时间：2026-11-20 06:06（用户在「只绑评审席 ∥ 两席都绑」的岔口上只给了开工词，未捎带「两席都绑」，按规定取窄）

## 落点

| 面 | 位置 | 写成什么 |
|---|---|---|
| 需求 | `docs/core/requirements/ADVISOR-CONVERGENCE.md §2.4 争议与归宿` | 新增 F38 两条：意见不得与需求相悖；不得给需求加限定，需求本身有问题只上报不自拟 |
| 设计 | `docs/core/design/ADVISOR-CONVERGENCE.md §7 响应表与批准` | 与需求相悖的 finding 判 `Not an issue`；要往需求加限定的转成「上报用户裁定」，不进修正轮 |
| 评审提示词 | `thincoder-core/prompts/advisor-design.md` 的 `## Your role` 与 `## Review Criteria` 第 1 条 | 同一条判据写进评审自己的判据里 |
| 轮次档 | `thincoder-core/prompts/advisor-round1.md` / `advisor-round2.md` / `advisor-round3.md` | 先核是否复述同一判据；复述则同步，不复述则记「已查无」 |

## 边界（本批不做）

- 不改设计席与实施席的意见边界——用户未授权扩面。
- 不改评审触发、轮次衰减、凭证签发与消费。
- 不改 F23 与第 144、147 行（上一批刚冻结）。
- 不改判据 6「Do not rule on the scope itself」与 R7b「Design (D) > Requirements (F)」——本批新增的是这两条没覆盖的另一面：评审不得把限定加进需求。

## done 怎么判

读完 `thincoder-core/prompts/advisor-design.md` 能读出一条明确禁令：与需求相悖的意见判不成立，要给需求加限定的只上报不代写。四处口径一致、互不矛盾。

## 调研与查证

- 库内 = 已查：`thincoder-core/prompts/advisor-design.md` 全文 211 行 → 有 Stance「You find and report — you do not author」与「The suggestion column stays advisory guidance」，有判据 7「Wording that CONTRADICTS an existing requirement document or design document … → 🔴」，有 R7b「Content contradiction → higher layer wins: Design (D) > Requirements (F) > records (TODO).」；**无任何一句约束「不得给需求加限定」**，也无「需求本身有问题时只上报」的出口。
- 库内 = 已查：`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.4 F32–F35 与 §3 N4 → 最接近的是 F8「修正轮只处理评审发现；新增语义或范围必须另行交给用户」与 N4「修正不夹带新语义；提示词与机制文档保持一致」，两条都只管修正轮，不管评审意见本身。已查无覆盖本条者。
- 库内 = 已查：`docs/core/design/ADVISOR-CONVERGENCE.md §7 响应表与批准` → 有「请求用户批准前，Dispatched 必须收敛为实际 Fixed 或其他有证据的终局」与 §7.1「裁决前先核实 finding 的坐标」，是 F38 在设计面的自然落点。
- 库内 = 已查无：`advisor-round1.md` / `advisor-round2.md` / `advisor-round3.md` 本会话未读，是否复述同一判据未知，交设计席核。
- 库外 = B 类：改动面 = `docs/core/requirements/ADVISOR-CONVERGENCE.md`、`docs/core/design/ADVISOR-CONVERGENCE.md`、`thincoder-core/prompts/advisor-design.md`（及设计席确认的 `advisor-round*.md`）；外部断言 = 零。

## 与在途批的关系

`#2586`（另一会话 pid=14984 持有）与 `#2587`（上一批，已收口）均不覆盖本条。上一批 §6 已把「(a)(b) 从评审意见长出来」记在案，本批是它的下一手。

## 12:45 裁定：需求不是不可质疑的定论

- **已定决定**：需求档是判据来源，不是不可质疑的定论。评审认为需求本身有问题（含认为它定错了）时，上报问题、依据与影响交用户裁定；不得判 `Not an issue` 把这类意见打死 · 用户原话：「不是，用现行规定卡死需求？这他妈的还用干活吗？」 · 时间：2026-11-20 12:45

用户点了设计席 `#9` 的 `### 7.3 意见与需求层的边界` 第 225 行原文：

> `| 让需求本身改成相反的规定 | 需求变更 | 判 ``Not an issue``，Detail 引该规定原话作技术反驳 |`

那一行与它下面第 226 行自相矛盾：同样叫「需求变更」，要补条件／例外／边界词的判 `Deferred` 交用户裁，要改成相反规定的反而判 `Not an issue` 打死。评审只剩点头。

需求侧 F38 已改：删掉「该意见不成立」的杀句，写明「需求档是判据来源，不是不可质疑的定论」。

### 修轮 3 方向（钉死 §7.3）

- **225 行**：`Not an issue` + 「技术反驳」改为与 226 行同一归宿——上报用户裁定，评审不判死、不代写措辞。`Not an issue` 只留给「意见本身引错原话、坐标错」这一类。
- **229 行**：判法一句话同步——「要改意思」= 上报用户，不是「不是评审的落笔面」就完了。
- **233 行**：三个必交件保留（问题、依据、影响），补一句：需求被判定有问题不等于评审可以对它下结论。
- **235 行**：「`Not an issue` 是技术反驳」这句要按新的适用范围收窄，不能再罩住「相反规定」。
- **241／242 行**：提示词落点措辞同步——身份面与判据面都不能写成「需求层不可碰」，要写成「不得自行改，但必须上报」。
- **不动**：226 行（补条件／例外／边界词 → `Deferred`）、231 行（符合性要求不在本条之内，判据 7 的 🔴 保得住）、227 行（设计变更走 `BATCH-RECORD.md` §5.4）、244 行（`advisor-round*.md` 本批不碰）。

### 本批边界不变

- 只绑评审席，不绑设计席、实施席。
- 不改 F23、不改第 144／147 行（上一批已冻结）。
- 不改代码评审面（`advisor-round1/2/3.md`）。

### 12:52 修正：评审可以写草案，只是不当判据

- **已定决定**：评审想改需求时可写草案，草案挂「待用户裁定」，不参加裁决、不拿它判设计不合规；用户点头才算需求。06:06 那条「不代写措辞」以本条为准 · 用户原话：「怎么叫措辞由用户定呢，你这是限制评审还是限制用户啊？」 · 时间：2026-11-20 12:52

起因：06:06 那条把「评审不能自己改需求」写成了「评审不能写草案」，等于把起草的活推给用户。用户指出这是限制用户，不是限制评审。真正要防的只有一件——评审把自拟措辞当成需求、再拿它判设计不合规。草案挂着、不进裁决，就防住了。

盘上已按此改：需求 `docs/core/requirements/ADVISOR-CONVERGENCE.md §2.4` F38 现文为「可以写草案，但草案只挂「待用户裁定」，不参加裁决，不拿它判设计不合规。用户点头才算需求」。

### 13:00 全文梳理 `advisor-design.md`

- **已定决定**：`thincoder-core/prompts/advisor-design.md` 现有 25K、211 行，同一规则在多处重讲；按「每条规则留一处权威、其余引过去」梳理，判据一条不删 · 用户原话：「25K太长了，你要全文梳理一下。」 · 时间：2026-11-20 13:00

**五处重复，各留一处权威**：
1. 不得用行号做锚 —— 现见 `## Your role` 第 2 条、判据 12、`## Citation Discipline` 三处。
2. 「按需求档、设计档、规范层判；批档既非判据也非线索」 —— 第 23 行与第 37 行一字不差。
3. 文档自相矛盾的分级（🟡，同一机制两种说法 🔴） —— 见 Document ownership、R1、R7a、R7e 四处。
4. 报告末尾结论表长什么样 —— 第 156–159 行与第 161–162 行。
5. 评审实例没有 `batch` 工具时怎么办 —— 第 148–152 行与第 166–169 行。

**删除的标准只有一条**：同一件事说了两遍。解释、理由、语境本身有值，不以「不含判据」为由删。第 210 行的来历说明与第 177–179 行的边界解释保留。

**Stance 的 Why 开窄口子**（我裁定，理由随句）：草案限于需求层、必须标明待用户裁定、不参加裁决；不生效的草案不会让评审成为它所判之物的作者。原句 `writing replacement text or patch code in your findings would make you the author of what you judge.` 保留为默认，只加这一处例外。

### 13:10 同批解决：提示词单源口径（用户裁定，不开新批）

- **已定决定**：本批一并处置 `persona-engineering.md` 的重复，不另开批 · 用户原话：「为什么又开批！不许！同批解决！」 · 时间：2026-11-20 13:10

**要改的三处**（`docs/core/design/ADVISOR-CONVERGENCE.md §7.2`）：

1. **第 205 行口径错了，是引错。** 现文把 `PROMPT-SYSTEM.md` §10.5 读成「读者停在一节里不必到另一节去取意义」，原文是「规则含义直接写在正文。不得用**另一份文档**的引用代替动作、条件、边界或判据。」——**文档级，不是节级**。按文档级写回去。
2. **第 214 行「一节那条窄法在此是有意例外」删除。** 它架在第 205 行那句错读上；地基没了，例外不成立。
3. **第 207–210 行的落点收窄。** 现在两节各要写全「主线＋归宿」，一条义务两处。收成两节各一行：`## Advance & stop` 只留主线，`## Review convergence` 只留遗留项与收口归宿。一条义务一处，`PROMPT-SYSTEM.md` 设计 §8.5 第 327 行那条验收线才过得去。

**已经核实的原文**（本轮实读）：`PROMPT-SYSTEM.md` 设计档第 295 行「一条义务只写在标题点名它的那一节。同一节攒下几类事时，按职责拆到各自标题下，不在原节留副本」；第 327 行「一条义务只在标题点名它的那一节出现一次……同一义务在另一节另有副本，均为失败」。

**边界**：本条改设计档 §7.2 与提示词两节的落点形态，不改 F38、§7.3、§8.5 的判据；`PROMPT-SYSTEM.md` 本批不动。

### 13:21 设计评审第 1 轮（`advisor #14`）的裁定

六个发现，处置与理由：

- **1 号 🔴 收 §7.1，不开 §8.5 窄口子。** §7.1 现写「同一件事在三个地方陈述，措辞同改」并指派 `## Call chain` 第 4 步作呼应处，与 §7.2「同一条义务不在这两节各写一份」、§8.5 引来的「同一义务在另一节另有副本即为失败」三者相反。开窄口子等于拿一条有机器验收线的核心规则去迁就一处旧写法，`PROMPT-SYSTEM.md` §8.4 明写规则不容例外时不留豁免句。改成：一处成文，其余指向成文处。
- **2 号 🟡 接受，删 §7.2「两节各有自己的句子承接」那段。** 那两句英文原句本就在盘，设计档不必再复述一份。
- **3 号 🟡 待裁的需求草案不挡 pass。** F38 已写草案「不参加裁决」；让它挡住等于把裁决权又交回给评审的提案。§7.3 补一句明写。
- **4 号 🟡 是我派单的账。** §2 受影响文件表补 §7.1。
- **5 号 🔵 接受。** §7.3 第三行 `Not an issue` 补一行验收。
- **6 号 🔵 接受。** §7.2 的「同档 §8.5」写成完整档名，与另一处 §8.5 分清。

本轮不动：需求档 F38、`advisor-design.md`、`persona-engineering.md`（提示词两档归实施轮）。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



**本批条目（覆盖）**：#2588 · 需求 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.4「争议与归宿」的 F38 一条：评审不自己改需求、不给需求加限定；认为需求有问题就报问题、依据和影响交用户裁定。

另加 §1 13:00 的全文梳理一件：`advisor-design.md` 六处重复各留一处权威——§1 点名的五处，加本批 §7.3 草案规则那一处；判据一条不删。再加 §1 13:10 的同批一件：设计档 §7.2 的提示词落点收窄，两节各一行、一条义务一处；§10.5 的引读按文档级改回。

修轮 1 的六个发现按 §1 13:21 并入：§7.1 改一处成文、其余指向；§7.2 删「两节各有自己的句子承接」一段，并把 PROMPT-SYSTEM 的 §8.5 写成完整档名；§7.3 补「待裁的草案不挡 pass」一句，第三行的验收单列进 §10；本表补 §7.1。

**设计档落点**：`docs/core/design/ADVISOR-CONVERGENCE.md` §7.3「意见与需求层的边界」，新小节，紧接 §7.1「裁决前先核实 finding 的坐标」与 §7.2「凭证签发之后的工序顺序」；§7.2 的「提示词落点」段改成两节各一行、一条义务一处，§10「验证」的对应读法同步；另在 §8「评审维度」末尾新增 §8.5「`advisor-design.md` 的单源结构」，并在 §10「验证」补该面的读法。

**机制设计**（详见 §7.3）：三种情况，处置各不相同。设计没照需求做，是正常发现，照四个 Action 裁决；评审想改需求，判 `Deferred`、理由「须用户先定」，报问题、依据和不改会怎样，可以附一份草案；草案挂「待用户裁定」，不参加裁决，也不拿它判设计不合规；引错原话或坐标，判 `Not an issue`。

需求档是判据的来处，不是不能问的：设计没照需求做永远有效，评审想改需求永远不判死——改需求就是写上草案挂「待用户裁定」，不是禁止动笔。上报之后不等，同一轮其余发现照常裁决，用户点头才算需求。四个 Action 不增第五个。

**提示词梳理**（详见 §8.5）：`advisor-design.md` 的六处重复各折叠到一处权威，别处只留指向或该处独有的一句。权威落点：引文形式在 `## Citation Discipline`；判据来源在 `## Your role` 第 3 条 **Boundary**；矛盾分级在 R1；结论表在带表头的那一块；没有 `batch` 工具那一支在成文块；草案规则在 `## Your role` 第 1 条 **Stance**。

判据一条不删，编号与 R 系列条目原样。**删法只有一条标准：同一件事说了两遍。** 来历说明、两节关系的解释、现场理由这类解释性文字不因「不含判据」被删——提示词里的解释本身有值，判据不是唯一尺度。

**提示词落点收窄（§7.2，见 §1 13:10）**：`PROMPT-SYSTEM.md` 设计 §10.5「正文自足与坐标」管的是文档级，原话「规则含义直接写在正文。不得用另一份文档的引用代替动作、条件、边界或判据。」，不是「读者停在一节里不必到另一节去取意义」。

节级那条另算：「一条义务只在标题点名它的那一节出现一次……同一义务在另一节另有副本，均为失败」（`docs/core/design/PROMPT-SYSTEM.md` §8.5）。

因此 §7.2 的落点收成两行：`## Advance & stop` 只留主线，凭证签发之后实施落地是主线；`## Review convergence` 只留遗留项与收口归宿。原先「为什么两节都要写全」「两节自足与单源不左」「一节那条窄法在此是有意例外」三段随之删除，改设计语义的项回到两节各自的既有句子。

`PROMPT-SYSTEM.md` 本批不动；F38、§7.3、§8.5 的判据不动。

**需求侧检查（本席只核不改）**：F38 已由主 agent 落在 §2.4，12:52 裁定后定为「评审可以写草案，草案只挂「待用户裁定」，不参加裁决、不拿它判设计不合规；用户点头才算需求」，原文见「调研与查证」。它与 F8（修正轮只处理评审发现）、F10（未解决红项可见）、F35（每项有明确归宿）不冲突，与 §7.3 同向。

**受影响文件**

| 档 | 改什么 | 谁写 |
|---|---|---|
| `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.4 | 新增 F38 | 主 agent（已落盘） |
| `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1、§7.2、§7.3、§8.5 与 §10 | §7.3 本节全文（含「待裁的草案不挡 pass」一段、一处成文／一处指向的落点、Stance 的 Why 一处例外）；§7.1「提示词落点」段改为一处成文、其余指向成文处，`## Call chain` 第 4 步立为指向；§7.2「提示词落点」段收成两节各一行、一条义务一处，删去「为什么两节都要写全」「两节自足与单源不左」「一节那条窄法在此是有意例外」三段与「两节各有自己的句子承接」一段，§10.5 的引读按文档级，PROMPT-SYSTEM 的 §8.5 写成完整档名；§8「评审维度」末尾新增 §8.5 单源结构（表内六个权威落点）；§10「验证」补 §7.2、§7.3 第三行与 §8.5 三面的读法；§8.4 落点表不动 | 本席（已落盘） |
| `thincoder-core/prompts/advisor-design.md` | ① `## Your role` 第 1 条 **Stance** 与 `## Review Criteria` 第 1 条 **Requirements coverage** 各一句，措辞同改，**Stance 的 Why** 加草案这一处例外；② 五处重复各折叠到一处权威，判据一条不删；解释性文字只砍重复的那一份，不因「不含判据」删 | 实施轮（eng-coder） |
| `thincoder-core/prompts/persona-engineering.md` | `## Advance & stop` 只留主线一句——凭证签发之后实施落地是主线；删掉与 `## Review convergence` 重复的那两条（遗留项记批档、收口给归宿）；`## Review convergence` 留遗留项与批外新发现记批档、不开评审轮、不回改设计档与收口逐条给归宿，删掉其中「落地是主线」那半句（归 `## Advance & stop`）；改设计语义的项两节各自的既有句子照旧 | 实施轮（eng-coder） |
| `thincoder-core/prompts/advisor-round1.md` / `advisor-round2.md` / `advisor-round3.md` | 不改：已查无同一判据的复述（见「调研与查证」） | — |

**档位结论**：改动面全部是纯 `.md`（两档状态文档 + 两档提示词），按 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」不受文件与函数档位判据约束；本批无源档、无单测档，因此没有分拆方案、没有 500 与 800 的读数需要给。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
```

本批没有代码档，上表为空即此意：四档改动面都是 `.md`，含两档提示词。

**验收对照**（读者在哪读、读到什么算对）

| 需求 | 判据 |
|---|---|
| F38：评审不自己改需求，不给需求加限定 | 读 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.3「意见与需求层的边界」的三行表：「评审想改需求」那行判 `Deferred`，可以附草案、草案挂「待用户裁定」，没有判 `Not an issue` 的 |
| F38：认为需求有问题就报问题、依据和影响，草案不生效 | 同节「需求档是判据的来处」那段（设计没照需求做永远有效；评审想改需求不判死，写草案挂着）与表里那行「报问题、依据和不改会怎样，可以附一份草案；草案挂「待用户裁定」，不参加裁决，也不拿它判设计不合规」 |
| F38：需求档是判据来源，不是不可质疑的定论 | 同节第一句「需求档是判据的来处，不是不能问的」 |
| F38 落进评审自己的判据 | 读 `thincoder-core/prompts/advisor-design.md` 的 `## Your role` 第 1 条与 `## Review Criteria` 第 1 条：两处各读得出同一禁令，且与 §7.3 同向；第 1 条的 **Why** 读得出草案这一处例外 |
| 13:00 全文梳理（§1） | 读 `docs/core/design/ADVISOR-CONVERGENCE.md` §8.5 的权威表，再照表逐处读 `advisor-design.md`：同一条规则只有一处成文，别处只有指向或该处独有的一句；判据编号与 R 系列条目一个不少；来历说明与两节关系解释仍在盘上 |
| 13:10 落点收窄（§1） | 读 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2「提示词落点」：自足那条按文档级引 §10.5，两节各一行——`## Advance & stop` 只有主线、`## Review convergence` 只有遗留项与收口归宿；盘上找不到「两节都要写全」与「一节那条窄法在此是有意例外」两段；§10 的读法写明同一义务不在两节各有一份 |
| 一处成文（修轮 1 号 · §1 13:21） | 读 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「提示词落点」：首句写「一条判据在一处成文，其余各处指向成文处，不另写第二份」；全段读不到「三个地方陈述」「措辞同改」「两版并存」；`## Call chain` 第 4 步写明只点这一步、判据指向该节。同一写法在 §7.3 的落点段同样成立（成文只在 **Stance**） |
| 待裁草案不挡 pass（修轮 3 号） | 读 §7.3 的「**待裁的草案不挡 pass。**」一段：草案不参加裁决、不是未解决红项；pass 判的是设计有没有照需求现有的规定做到 |
| §7.3 第三行独立验收（修轮 5 号） | 读 §10「验证」：`Not an issue` 那一行单独成段，写明理由只能是引文不在盘上或坐标对不上盘（§7.1），Detail 指出对不上的是哪一句或哪个坐标 |
| §7.2 档名写全（修轮 6 号） | 读 §7.2「提示词落点」：§10.5 与 §8.5 都带完整档名 `docs/core/design/PROMPT-SYSTEM.md`；档内不再出现指着本档的「同档 §8.5」 |
| 本批 done（§1「done 怎么判」） | 六处口径一致：需求 §2.4 的 F38 ∥ 设计 §7.3 ∥ 设计 §7.2 ∥ 设计 §7.1 ∥ 设计 §8.5 ∥ 提示词两处与六处折叠 ∥ 轮次档已查无、不改；互不矛盾 |

**集成用例（对 `test/RTM.md` 的 delta）**：无改写、无删除、无新增。唯一成立的理由——本笔只改文档与提示词文本，不改任何既有用例断言的业务可观察结果，也不产生产品真需要的场景（同 `docs/core/design/ADVISOR-CONVERGENCE.md` §10「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例」）。

已读 `test/RTM.md` 的故事索引表（CLI / VSC / Desktop / Server 各故事）与「异常与更正」段：最接近的是 `CLI 24`「评审的方法论符合度不恒空」，它断言的是方法论判据不恒空，不含评审意见与需求层的关系；其余故事无一断言这一面。

**调研与查证**

- 库内 = 已查：`docs/core/design/ADVISOR-CONVERGENCE.md` 全文 → §7 原有 7.1（核实 finding 坐标）与 7.2（凭证签发后的工序顺序），无一条约束评审意见与需求层的关系；F38 在设计面原为空位。
- 库内 = 已查：`thincoder-core/prompts/advisor-design.md` 全文 → 有 Stance「You find and report — you do not author」、判据 7「Wording that CONTRADICTS an existing requirement document or design document … → 🔴」、R7b「Content contradiction → higher layer wins: Design (D) > Requirements (F) > records (TODO).」、判据 1「Requirements coverage」；无一句约束「不得给需求加限定」，也无「需求本身有问题时只上报」的出口。
- 库内 = 已查：`thincoder-core/prompts/advisor-round1.md` / `advisor-round2.md` / `advisor-round3.md` 三档全文 → 无同一判据的复述（round1 只有 Requirement fit 的 (a)(b) 两问，round2 / round3 是收敛轮）。已查无，故本批不改它们，只在此记录读数。
- 库内 = 已查：`docs/core/standards/CODE-TIER.md` §1 与 `docs/core/standards/METHODOLOGY.md` F2-4、F7-1、F7-2 → 本批改动面全是文档与提示词 `.md`，不受档位判据；设计只写当前结构，一次性清单、档位结论与验收留在本段，不进设计档。
- 库内 = 已查：`docs/core/requirements/PROMPT-SYSTEM.md` §8「内容与资源规则」的「相同规则只在一个主题或槽位详述。」与 `docs/core/design/PROMPT-SYSTEM.md` §8.5「一条义务住在点名它的那一节」的「一条义务只写在标题点名它的那一节」→ 单源规则已有权威，本批不新增；§8.5 只记 `advisor-design.md` 内部这五处的权威落点，不复述那条规则。
- 库内 = 已查：设计档 §7.1 的「提示词落点」要求同一件事在三个地方陈述、措辞同改；§7.2 的落点本轮改为一条义务一处 → 本批 §8.5 只管一个档内部的重复，并在末段把跨节陈述的判法指回 §7.1，两处不互相取代。
- 库内 = 已查：台账 `board=ADVISOR-CONVERGENCE.md` → 0 行；`status=在途` → 只有 `#2588`（本批）。同机制、同落点无第二行待处置。
- 库内 = 已查：`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.4 的 F38 当前原文「评审按需求档现有的说法判合规性：设计没做到、做偏了、两处说法打架，都是正常发现，照四值裁决。评审想改需求——改成相反的，或加条件、例外、边界词——可以写草案，但草案只挂「待用户裁定」，不参加裁决，不拿它判设计不合规。用户点头才算需求」→ 设计 §7.3 三行表与两段按此对齐：正常发现照四值、改需求带草案挂待裁、引错原话或坐标才判 `Not an issue`。
- 库内 = 已查：台账 `status=在途` 复查 → 只有 `#2588`（本批），`board=ADVISOR-CONVERGENCE.md` 无第二行；`§7.3` 在设计档内被 §10「验证」引用一处，已同句同步。
- 库内 = 已查：`docs/core/design/PROMPT-SYSTEM.md` §10.5「正文自足与坐标」→ 原话「规则含义直接写在正文。不得用另一份文档的引用代替动作、条件、边界或判据。」，是文档级；同档 §8.5 的验收线「一条义务只在标题点名它的那一节出现一次：按节标题在装配文本里定位该义务，找不到，或同一义务在另一节另有副本，均为失败」管节级。两处不同层，§7.2 原先把前者的含义写成了节级（读者停在一节里不必到另一节去取意义），本轮按文档级改回。
- 库内 = 已查：`thincoder-core/prompts/persona-engineering.md` 的 `## Advance & stop` 与 `## Review convergence` 两节实读 → 前者有「Once the design token is issued, implementation landing is the main line; open no review round for a leftover finding.」与「Record every leftover finding in this batch record, and change no design document for it; closeout gives each one its disposition.」；后者有「After the pass, landing is the main line: record every newly wanted fix and every item found outside the batch in this batch record, and open no review round for them.」与「Give each one its disposition at closeout — landed before delivery, booked on the user's word, or reported with a reason.」。重复的就是「落地是主线」半句与遗留项那两句，收窄后各归一处。
- 库内 = 已查：两节各自已有改设计语义的句子 → `## Advance & stop` 的「If a finding changes the design's meaning, update and re-review the design in this batch.」；`## Review convergence` 的「Handle a semantic design finding as a same-batch design change and re-review, not deferral or debt.」。§7.2 不再立第三条，只指过去。
- 库内 = 已查：台账本轮复核 `board=ADVISOR-CONVERGENCE.md` → 0 行；`status=在途` → 只有 `#2588`，其 `board` 值为 `core`、`task_book` 指本档；同机制同落点无第二行待处置。
- 库内 = 已查：`docs/` 全 `**/*.md` 搜「§7.2 ∥ 两节都要写全 ∥ 两节自足 ∥ 一节那条窄法」→ 命中只在本档：§7.2 内三段（已删改）、§8.5 的分工句（已改为指向 §7.1）、§11 边界句（仍指本档 §7.2，未改）；`CONTEXT-COMPACTION.md` 另自指其 §7.2，与本条无关。别处无第三份。
- 库外 = B 类（§1 已记）：本批改动面不含外部面，结论不含外部断言；本席不重复查。

**关键决策**

1. 落 §7 而不落 §8：本条判的是一条发现该落哪个 Action，Action 的选择归 §7 的响应表。
2. 评审想改需求判 `Deferred`，不新增第五个 Action：`Deferred` 的唯一合法场合是「用户必须先定」（§7.1 引 F9），要改需求正好落在这一场；12:45 裁定后 `Not an issue` 只用在引错原话或坐标。
3. 不开修正轮：裁定结果由需求档写手落笔、响应表跟着更新（F8「新增语义另行交给用户」照旧成立）；上报不阻断同一轮其余裁决。
4. 不改判据 6、R7b、F23 与 §7.1 核实的两个冻结段（动作与理由两段）：本批只改该节「提示词落点」段（§1 13:21 1 号），把「三处同改」换成一处成文、其余指向。
5. 只绑评审席：设计席与实施席的意见边界本批不写，用户在该岔口只给了开工词，按规定取窄。
6. 成文写大白话：不发明术语，一句一个意思，删掉「判法一句话」「为什么放本节」这类自我说明，整节一张三行表加三四句解释（用户 2026-11-20 的写法要求）。
7. 旧上抛项撤回：F38 旧字面「该意见不成立」会误伤文档归属类发现；12:45 裁定后主 agent 已改写 F38（原文见「调研与查证」），矛盾消失，不用再裁。
8. 单源落在本档 §8.5 而不在 PROMPT-SYSTEM：单源规则归 PROMPT-SYSTEM 需求 §8 与设计 §8.5，是通用规则；本档 §8.5 只记这一档内部的五处权威落点，两处互不替代。
9. 五处权威的选法：权威落在「读者做这件事时所在的那一节」——引文形式在 `## Citation Discipline`，判据来源在 **Boundary**，分级在 R1，结论表在带表头的块，无工具那一支在成文块。判据 12 与被折叠处对象不同（被审档 ∥ 评审自己的引文），所以它留一句判被审档、形式指向 `## Citation Discipline`，不构成第二份。
10. 删法只有一条标准：同一件事说了两遍。解释性文字不因「不含判据」被删——本席上一轮把来历说明与两节关系解释当废字，是判断错，已按用户 13:00 修正撤回，§8.5 的折叠段与 §10 的读法都按新标准写。
11. §7.2 的落点按职责切：`## Advance & stop` 只留主线，`## Review convergence` 只留遗留项与收口归宿，两节重复的那半句删掉一侧。为什么：`PROMPT-SYSTEM.md` 设计 §8.5 的验收线把「同一义务在另一节另有副本」判为失败，两节各写全同一件事就永远过不去。
12. 「为什么两节都要写全」「两节自足与单源不左」「一节那条窄法在此是有意例外」三段整段删除，不留改述。为什么：三段都架在「两节各写全同一义务」这个前提上，前提已被收窄取消，留一句改述等于给废止的前提留坟。§8.5 的分工句改为指向 §7.1，因为跨节陈述的判法现在归那一处。
13. `PROMPT-SYSTEM.md` 本批不动：错的是本档 §7.2 对 §10.5 的引读，不是 §10.5 本身；需求 §8 与设计 §8.5 那两条原样保留（§1 13:10 边界）。

**上抛项**
- [上抛·知会] F38 写在需求 §2.4，不限于设计评审面；代码评审的收敛轮提示词（`advisor-round1/2/3.md`）已查无同一判据。本批按 §1 边界只落设计评审面，代码评审面是否另批承载，由主 agent 决定。


**修轮 1 处置（§1 13:21 的六条，逐条）**

1. **1 号 🔴（§7.1 与 §7.2／§8.5 相反）**：§7.1「提示词落点」首句改为「一条判据在一处成文，其余各处指向成文处，不另写第二份」，并引 `docs/core/design/PROMPT-SYSTEM.md` §8.5；`## Call chain` 第 4 步改写为只点这一步、判据指向该节。不给 §8.5 开窄口子。
2. **2 号 🟡（§7.2 两节各有句子承接）**：整段删除；两句英文原句本就在提示词档里，设计档不再复述。
3. **3 号 🟡（待裁草案不挡 pass）**：§7.3 新增一段「**待裁的草案不挡 pass。**」——草案不参加裁决、不是未解决红项，pass 判的是设计有没有照需求现有的规定做到。
4. **4 号 🟡（派单漏 §7.1）**：本段受影响文件表的设计档行补 §7.1，并把修轮 1 的改动写进同一行。
5. **5 号 🔵（第三行无独立验收）**：§10「验证」新增一段「§7.3 第三行单独验一遍」；本段验收对照表同步补一行。
6. **6 号 🔵（「同档 §8.5」指着本档）**：§7.2 改成完整档名 `docs/core/design/PROMPT-SYSTEM.md` §8.5「一条义务住在点名它的那一节」；§7.1 新写的落点段同样写全两处档名。

**扫尾（同一把尺子扫回改面）**

§7.3 原写「两处，措辞同改」，把草案规则同时放进 **Stance** 与 **Requirements coverage**：与 §7.1 改后的口径、§8.5 的单源相反。改为 **Stance** 成文、**Requirements coverage** 只留缺口定义并指向 **Stance**；§8.5 表补一行，其下说明段的「五处」随之改为「表里这几处」。

§8.4「各处措辞不得互相矛盾，须同改，单改一处就是两版并存」保留：它的落点跨 `advisor-design.md`、`documentation-evaluation.md`、`document-writing.md` 三个档，各档读者只读本档、规则要在本档成文，改一处不同步就剩两版。这与 §8.5 的单源（同一个档内部只在一节成文）不同层，不冲突。

**调研与查证（修轮 1）**

- 库内 = 已查：`docs/core/design/ADVISOR-CONVERGENCE.md` §7.1–§7.3、§8.5、§10 落地后回读 → §7.1 首句「一条判据在一处成文，其余各处指向成文处，不另写第二份」；§7.2 已无「两节各有自己的句子承接」，两处引读都是完整档名；§7.3 有「**待裁的草案不挡 pass。**」一段；§8.5 表六行、说明段写「表里这几处」；§10 有「§7.3 第三行单独验一遍」。
- 库内 = 已查：`thincoder-core/prompts/persona-engineering.md` 的 `## Call chain (who writes what — the only form)` 第 4 步实读为「4. Resolve each finding's coordinate, then adjudicate it.」→ 只点这一步、不复述判据，与 §7.1 改后的落点一致，该处提示词不用再改。判据成文处是同档 `## Review convergence (firing / adjudication / rounds)` 节首。
- 库内 = 已查：`docs/core/design/PROMPT-SYSTEM.md` §8.5 标题「### 8.5 一条义务住在点名它的那一节」与正文「一条义务只写在标题点名它的那一节」；同档 §10.5「### 10.5 正文自足与坐标」与正文「规则含义直接写在正文。不得用另一份文档的引用代替动作、条件、边界或判据。」→ 一条管档内单源，一条管文档级自足。§7.1 引前者，§7.2 引后者。
- 库内 = 已查：`docs/` 下 `**/*.md` 搜「两版并存|措辞同改」→ 状态档余下命中只有本档 §8.4 一行（理由见上）；其余命中都在过程档，不作判据。

**关键决策（修轮 1 追加）**

14. 一处成文按口径落：同一份提示词档里一条判据只在一节成文，同档别处只点这一步；分处两个档的两处各自成文，因为各档读者只读本档。为什么：`PROMPT-SYSTEM.md` 设计 §8.5 的验收线把「同一义务在另一节另有副本」判为失败，而 `## Review convergence` 与 `## Call chain` 在同一个装配文本里。
15. 草案规则只成文在 **Stance**：草案这一处例外是「你报不改」分工的开口，贴着身份面读才读得懂；判据面留「缺口」定义。为什么：§7.3 原先把同一件事同时写进两节，正是本批要禁的第二份。
16. 待裁草案不挡 pass 落 §7.3 而不改 §2.4：「无未解决红项才能 pass」说的是 finding，草案不是 finding。为什么：改 §2.4 等于给 pass 条件开一句例外，例外还要跟着进评审提示词；在 §7.3 说清归属就不动全局。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计 §7.1「同一件事在三个地方陈述，措辞同改；单改一处就是两版并存」∥ §7.2「同一条义务不在这两节各写一份」∥ §8.5 引 `PROMPT-SYSTEM.md` §8.5「同一义务在另一节另有副本，均为失败」 |
    | 2 | 🟡 | New | 设计 §7.2「两节各有自己的句子承接」 |
    | 3 | 🟡 | New | 设计 §2.4「无未解决红项才能 pass」∥ §7.3「这一条挂着不挡住其余发现的裁决」 |
    | 4 | 🟡 | New | 派发消息点名 §7.1 ∥ 批档 §2 受影响文件「§7.2、§7.3、§8.5 与 §10」；设计 §8.4「派发消息与它不一致时以 §2 为准，并把这不一致报成一条发现」 |
    | 5 | 🔵 | New | 设计 §7.3 三行表「评审引错原话或坐标 | 判 `Not an issue`」无独立验收行 |
    | 6 | 🔵 | New | 设计 §7.2「归同档 §8.5「一条义务住在点名它的那一节」」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §7.1 now「一条判据在一处成文，其余各处指向成文处，不另写第二份」；`## Call chain` 第 4 步改述为「只点这一步…不复述」 |
    | 2 | 🟡 | Fixed | §7.2 内「两节各有自己的句子承接」一段已不在盘上 |
    | 3 | 🟡 | Fixed | §7.3「**待裁的草案不挡 pass。**」一段 |
    | 4 | 🟡 | Fixed | §2 受影响文件行「§7.1、§7.2、§7.3、§8.5 与 §10」 |
    | 5 | 🔵 | Fixed | §10「§7.3 第三行单独验一遍」＋§2 验收对照对应行 |
    | 6 | 🔵 | Fixed | §7.2「归 `docs/core/design/PROMPT-SYSTEM.md` §8.5「一条义务住在点名它的那一节」」 |
    | 7 | 🟡 | New | §8.5「同一件事在 persona-engineering 与 normal-delivery-collaboration 三处陈述的判法归 §7.1 的「提示词落点」段」 |
    | 8 | 🟡 | New | §7.2「同一条义务不在这两节各写一份」∥ `## Advance & stop`「If a finding changes the design's meaning, update and re-review the design in this batch.」∥ `## Review convergence`「Handle a semantic design finding as a same-batch design change and re-review, not deferral or debt.」 |
    | 9 | 🟡 | New | §7.1「判据指向上面那一节，不复述」∥ `## Call chain`「4. Resolve each finding's coordinate, then adjudicate it.」 |
    | 10 | 🟡 | New | §2「§7.1、§7.2、§7.3、§8.5 与 §10」∥ 派发消息「设计 §7.1／§7.2／§7.3／§8.5」；§8.4「派发消息与它不一致时以 §2 为准，并把这不一致报成一条发现」 |
    | 11 | 🔵 | New | §7.2「其中「交付前落地」那一归宿不碰已评审的设计档」∥ 同节归宿表「交付内含修复」「台账已有一行」「已带理由上报」 |
    | 12 | 🔵 | New | §7.1「一条判据在一处成文」∥「落到两个提示词档上的两处各自成文」 |
    | 13 | 🔵 | New | §7.3 全节不点名 F38 ∥ §7.1「本条承 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22」∥ §7.2「判据 = `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F23」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

**用户批准**

- 06:06 用户给出本批要办的事：「以后要约束一下评审，提出的意见不能与需求相悖，不能给需求加限定。」
- 06:1x 用户以「开工」启工，本批进入设计。
- 12:52 用户改掉我写的「措辞由用户定」：「怎么叫措辞由用户定呢，你这是限制评审还是限制用户啊？」——评委可写草案，草案挂待裁、不参加裁决，用户点头才算需求。
- 13:00 用户要求全文梳理评审提示词：「25K太长了，你要全文梳理一下。」
- 13:10 用户要求同批解决，不许另开批：「为什么又开批！不许！同批解决！」
- 14:05 用户定「评审完了直接实施」：评审第 2 轮 pass、token 签发后不再回改设计档，遗留项收口处置。

批准结论：本批经用户明确启工与上述五次裁定后实施，实施面为需求 §2.4 F38、设计 §7.1／§7.2／§7.3／§8.5／§10、`advisor-design.md`、`persona-engineering.md`。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

两档提示词落盘，改动面 = 派单声明的两档，无档外写入。

- `thincoder-core/prompts/advisor-design.md`
  1. **F38 成文处**：`## Your role` 第 1 条 **Stance** 接在「You find and report — you do not author」后加三行草案规则（评审认为需求该改：报问题、依据、不改的代价，可附草案；草案挂 `待用户裁定`、不参加裁决、不拿它判设计不合规；用户点头才算需求；不得自行改，也不得把需求层读成不可问）；同条 **Why** 原句保留为默认，只加草案这一处例外。
  2. **判据面**：`## Review Criteria` 第 1 条 **Requirements coverage** 只留缺口定义（设计没照需求现有的规定做）＋「认为需求该改不是缺口，是报给用户裁定的事」＋指向 **Stance**；草案怎么挂只在 **Stance**。
  3. **六处重复各折到一处权威**：引文形式 → `## Citation Discipline`（Evidence discipline 与判据 12 只留指向）；判据来源 → **Boundary**（`## Review Criteria` 节首只留一句指向）；矛盾分级 → R1（`Document ownership severity`、R7a、R7e 各留指向）；结论表 → 带表头的那一块（另一块只留次序）；无 `batch` 工具那一支 → 成文块（判定块只留判定）；草案规则 → **Stance**。判据 1–13（含 6b）与 R1–R7e 一条不删，解释性文字保留。
- `thincoder-core/prompts/persona-engineering.md`
  1. `## Advance & stop` 只留主线一句「Once the design token is issued, implementation landing is the main line.」；删掉与 `## Review convergence` 重复的两条（遗留项记批档、收口给归宿）。
  2. `## Review convergence`：遗留项与批外新发现的归宿线改为「After the pass, record every newly wanted fix and every item found outside the batch in this batch record. / Change no design document for them, and open no review round for them.」，收口归宿句补设计 §7.2 的限定「landed before delivery in implementation-face bytes only (code, prompts, config)」；`## Advance & stop` 那半句「landing is the main line」已从本节删除。
  3. `## Call chain` 第 4 步按设计 §7.1 立为指向：「…; the criterion lives in `## Review convergence` and is not restated here.」

### 决策与披露

| # | 事项 | 处置 | 依据 |
|---|---|---|---|
| 1 | 档外改动 | 无：只改派单声明的两档 `.md` | — |
| 2 | §2 内部不一致（`## Call chain` 第 4 步） | §2「调研与查证（修轮 1）」写「该处提示词不用再改」，同一段「受影响文件」表写「`## Call chain` 第 4 步立为指向」，设计 §7.1 也要求指向 → 按「受影响文件表 ＋ 设计 §7.1」落成指向，不一致报在此处供父代理归位 | 设计 §7.1「`## Call chain` 第 4 步只点这一步——先解析坐标再裁决，判据指向上面那一节，不复述」 |
| 3 | 判据 12 与 Evidence discipline 的引文形式 | 初版留了「指向 ＋ 一句概括」，评审 1 号 🟡 判为同一规则的第二次措辞；已二次收紧为纯指向（判据 12「The form standard is `## Citation Discipline`'s.」；Evidence discipline「how a target is named, how a quote stays contiguous and how a document name counts are all settled there」） | 设计 §8.5 表首行「引文形式指向 `## Citation Discipline`」；§10「同一条规则的第二次出现处没有第二份措辞」 |
| 4 | 结论表次序块 | 初版保留了「the report's own paragraphs stay in the report」，评审判为重复权威块的理由；已删，理由句只在权威块的 **Why** | 设计 §8.5 表「后面那一块只留次序」 |
| 5 | 无工具成文块的位置指路 | 「下一句『…』」改为以规则自身措辞定位（位置指路按设计下线）；改写后的 `『』` 引文与所指句不连续（评审 2 轮 N1 🔵），已改为「If the write does not land (refused / failed) → say "§3 not written"」——所指句的连续子串 | 设计 §8.5 表「位置指路随之下线」；同档 `## Citation Discipline`「A citation must be one CONTIGUOUS substring of the cited line」 |
| 6 | persona 两节改设计语义的句子 | 照旧不动（`## Advance & stop`「If a finding changes the design's meaning…」、`## Review convergence`「Handle a semantic design finding as a same-batch design change…」） | §2「改设计语义的项两节各自的既有句子照旧」 |
| 7 | 不动的档 | `advisor-round1/2/3.md`、`docs/core/design/PROMPT-SYSTEM.md`、需求档、设计档一概未动 | §2 边界 |

### 审计与评审轮次

- **内审（explore，只读）1 轮**：3 条 —（a）`## Call chain` 第 4 步缺指向（🟡，已按设计补）；（b）**Stance** 的「never rewrite a requirement quietly」多出 "quietly"，收窄了「不得自行改」（🔵，已改为 "never rewrite a requirement yourself"）；（c）`## Review convergence` 归宿句缺「交付前落地只动实施面」（🔵，已补）。三条全部当轮修完。
- **advisor 代码评审 3 轮**：
  - 轮 1（全量）：`VERDICT: pass`，2 🟡（引文形式两处仍复述；无工具块「下一句」位置指路）＋ 1 🔵（次序块重复理由），均非必修。
  - 轮 2（只核修复声明）：三项全 `Fixed`，新增 1 🔵（N1：改写后的 `『』` 引文非连续子串）。
  - 轮 3（只核上一轮表）：四项全 `Fixed`，`VERDICT: pass`，无未解决 🔴。
- **终态：`clean`**。

### 验证读数

- `doc_check`（`mode:"gate"`，两档）：`DOC-CHECK GATE: PASS`（末次编辑后重跑）。
- `node scripts/prompt-refs-check.mjs`：13 条命中，全部在改动面之外（`tool-glob.md`／`tool-ls.md`／`tool-tree.md`／`batch-supersede.mjs`／`subagent-design-token.mjs`／`ledger-close-proof.mjs`／`prompt-overlays.mjs`）；两档改动面 0 命中。
- 行宽读数（`node` 逐行扫描）：`advisor-design.md` 206 行、最长 323 字（判据 7，既有行，未改、列表块不入判域）；`persona-engineering.md` 543 行、最长 293 字，无超 300 行。
- 回读：两档改动处的每一条替代均逐行读过，句义与设计 §7.1／§7.2／§7.3／§8.5／§10 对齐；无残留废止表述（`never by a line number`／`a stable symbol or section heading`／`下一句`／`landing is the main line` 在改后各只余应有的一处或零处）。

**落地核对：无**

### Leads（不改、只报）

- `thincoder-core/prompts/advisor-round1/2/3.md` 仍带与 `advisor-design.md` 同源的重复（同一段证据纪律、同一段写失败位置指路），本批 §2 明令不改；是否另批按 §8.5 的做法折叠，由主 agent 定。
- `scripts/prompt-refs-check.mjs` 的 13 条既有命中不属于本批改动面，未处置。

## §6 验证与收口（父代理）

**验证与收口**

- **落地核对：无**。实施未推翻任何设计句；§7.1／§7.2／§7.3／§8.5／§10 五处设计文字与两档提示词落盘一致。
- **交付门**：`doc_check(mode="gate")` 判 `DOC-CHECK GATE: PASS`（范围 2 档：需求档、设计档）。
- **改后面**：需求 `ADVISOR-CONVERGENCE.md §2.4` 新增 F38；设计 `ADVISOR-CONVERGENCE.md §7.1／§7.2／§7.3／§8.5／§10`；`thincoder-core/prompts/advisor-design.md` 六处折叠＋Stance 草案规则＋Requirements coverage 指向；`thincoder-core/prompts/persona-engineering.md` 两节各收成一行、`## Call chain` 第 4 步立为指向。
- **未修项归宿**（评审第 2 轮遗留，按用户「评审完了直接实施」压到收口处置）：
  - `§8.5` 末段仍用「三处陈述」旧口径 —— 已带理由上报：与 §7.1「一处成文、其余指向」相抵，随 §8.5 下一轮一并收。
  - `§7.2`「同一条义务不在这两节各写一份」缺「档内」限定 —— 已带理由上报。
  - `§7.1` 称 `## Call chain` 第 4 步指向成文处 —— 实施已按指向落盘，文字与盘上一致。
  - 派发清单与 §2 受影响文件表不一致 —— 已由 §5 交付面覆盖。
  - 三条 🔵 措辞（「交付前落地」不在三行归宿表内、§7.1 首句缺档内限定、§7.3 未点名所承 F38）—— 已带理由上报。
- **§2 一处描述句待更正**：`调研与查证（修轮 1）` 写「`## Call chain` 第 4 步……该处提示词不用再改」，与同段受影响文件表及设计 §7.1 相抵。实施按后两者落成指向，记录在此。
- **集成用例**：delta 零，`test/RTM.md` 未改；本批改提示词与设计档，无用户可见行为变化，按 `TESTING` 跨组件无可见结果变化不新增用例。
- **单测**：本批改文档与提示词，不建单测。
- **台账**：#2588 在途 → 待核销 → 已核销，随本批冻结一并结算。
- **本批新债 0 条**。
