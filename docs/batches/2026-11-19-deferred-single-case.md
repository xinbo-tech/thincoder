# 2026-11-19 · deferred-single-case
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 01:01：「把需要改设计语义这条去掉，以后不允许了。」。
> 台账 = #2563（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 5f502e8bb05f80711f5578305e84f7c236d14f9f
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本批（#2563）的批内各步——设计 ∥ 评审 ∥ 实施 ∥ 收口 · 自 2026-11-19 · 用户原话：「把需要改设计语义这条去掉，以后不允许了。」

## 已定决定

- **已定决定**：`Deferred` 去掉「需要改设计语义」这一合法场合，从此只剩一条——**需要用户先裁决**。用户原话：「把需要改设计语义这条去掉，以后不允许了。」 · 时间：2026-11-19 01:01

## 这条规则现在盘上的样子

原文（两处逐字相同）：

> `Deferred` carries exactly two legal cases: it needs the user's decision first, or it needs the design's semantics changed.

改为只剩第一条：

> `Deferred` carries exactly one legal case: it needs the user's decision first.

## 落点（D11 扫描结果）

`grep` 全仓 `design's semantics` / `设计语义` 后，规则本体只在两处：

| 档 | 位置 | 处置 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 评审收敛节 | 改 |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | `Review discipline` 节 `Deferred` 条 | 改 |
| `docs/core/design/ADVISOR-CONVERGENCE.md` | 只写 `Deferred 表示有理由的暂不修`，不列两条 | 不改，与改后相容 |

## 边界（必须区分，别误伤）

**去掉的是 `Deferred` 的第二条合法场合，不是停止条件。**

`## Firing-rights boundary` 的停点 (i)「评审 🔴 findings that cannot be fixed or that need a change of design semantics」**照旧保留**——那是流程停在哪里的条件，与「评审发现可以合法不修」是两件事。同理 `PORTABILITY.md` §4 与 `ENGINEERING-MODE-V2.md` 里的「设计语义争议」停点不动。

改了 `Deferred` 之后，需要改设计语义的发现不再能合法延期：它要么在本轮改（走设计变更），要么上抛用户裁决——两条路都在，只是不能再挂账。

## 补充决定（同轮下达）

- **已定决定**：需要改设计语义的发现，当批做——在同一批里开设计变更轮，改完继续；不跨批、不挂账。用户原话：「并且说明 设计语义修改当批做。」 · 时间：2026-11-19 01:03

落进规则时，它与上一条是同一个条目的两半：`Deferred` 只留「需用户先裁决」；需要改语义的不走 `Deferred`，当批开设计变更轮做掉。

## 更正：停点 (i) 必须一并改

我在 §1 原来的「边界」段写过「停点 (i) 照旧保留，与 `Deferred` 是两件事」。**那判断是错的，此段作废，以本节为准。**

理由：「设计语义修改当批做」与停点 (i) 里的「需改设计语义」说的是同一件事，两处结论相反——(i) 说停下交回用户，用户新裁说当批做掉。而 (i) 在前，机器读到它就停。

**改法**：`(i)` 保留「修不了」那一半，删掉「或需改设计语义」。

> 改前：`(i) review 🔴 findings that cannot be fixed or that need a change of design semantics.`
> 改后：`(i) review 🔴 findings that cannot be fixed.`

**必须保留的一处区别**：

| 词 | 意思 | 处置 |
|---|---|---|
| 需改设计语义 | 已经明确要改什么 | 当批做，不再是停点 |
| 设计语义争议 | 该改成什么有分歧 | **仍是停点**——要用户裁决 |

`ENGINEERING-MODE-V2.md` 与 `PORTABILITY.md` 里写的是「争议」，那两处保留不动。

## 落点（D11 全量）

| 档 | 位置 | 处置 | 笔 |
|---|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | `## Firing-rights boundary` 停点 (i) | 删「或需改设计语义」 | eng-coder |
| `thincoder-core/prompts/persona-engineering.md` | 评审收敛节 `Deferred` 条 | 两条改一条 + 当批做 | eng-coder |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | `Deferred` 条 | 同上 | eng-coder |
| `docs/core/design/ADVISOR-CONVERGENCE.md` | 只有泛述，不列两条 | 不改 | — |

**「边界」段里那段作废的说明，收口时按 D8 删掉，不在盘上留尸体。**

## 实施席上抛两条（当批处置，不开新批）

实施席落地三处后拒不改第四处，理由是用户只裁了三处、没裁这一处。它拒得对，但这一处确实同病，按用户原话「让你同批干完」当批处置。

**① `persona-engineering.md` `## Advance & stop` 的例外句**，逐字：

> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, **stop and tell the user**. **That is new scope**: it needs a new design and a new review.

「改变所指」与「需改设计语义」是同一类。用户裁定是当批设计变更、改完继续，这句却说「停下告诉用户」「属于新范围」——**结论相反，与停点 (i) 同病。**

改法：删「stop and tell the user」与「That is new scope」，保留「需要新的设计与评审」，但写明在同一批内走完：

> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, that is a design change, made in this batch — the design is updated, the change goes back through the review, and the batch carries on from there. It does not move to another batch, is not a deferral, and is not carried as a debt.

**不动的两句**（仍是停点，要用户裁决）：

- `## Advance & stop` 里 `a disputed design meaning` 那句 —— 争议，不是修改，不动。
- 「设计争议」不作为要改的目标——它是停点，不是待改的措辞。

**② §2「边界族」自相矛盾**：§2 说该族不扫 `a disputed design meaning`，而它自己给出的命令里含这个串。命令与说明改一致。

## 设计席修 §2 前必须知道的事实（盘上已被我改过）

评审 #8 的 🔴 根因是：**我在 §2 写完之后改了需求档，§2 引的原文已不在盘上。** 事实如下，设计席照盘上现状重写 §2：

**① 需求档停点现在统一为五项**，文字是：

> 用户叫停、评审红项修不了、设计争议、实施偏离或范围变化

改动的四处：

| 档 | 位置 | 改成了 |
|---|---|---|
| `PORTABILITY.md` | §4 「停止才是需要理由的那一侧」 | 五项，补「设计争议」 |
| `PORTABILITY.md` | §4 末条「一次性整批指令」 | 五项，补「评审红项修不了」 |
| `ENGINEERING-MODE-V2.md` | §8.2 | 五项，并把「设计语义争议」统一成「设计争议」 |
| `ENGINEERING-MODE-V2.md` | §13.14 与收口条 | 同上 |

`grep`「设计语义争议\|需改设计语义\|四者之一\|三者之一」在 `docs/core/**/*.md` **零命中**。

**② 因此 §2 的这些地方必须按盘上现状重写**：§2 一 #4、§2 四 引的原文、AC-5「一字未变」、AC-7「读到…四者之一」——**按旧文写的验收现在不可能通过**。

**③ 两条上抛已成空**：§1 落点表的「第 12 行」我已换成节名；`PORTABILITY.md` §4 两句我已都改成五项。这两条上抛对象在盘上已不存在，清掉。

**④ §1 的行号锚我已全部换成原句**，本档 §1 不再有行号。

## 改路线：判据代替清单（用户 2026-11-19 01:45 裁）

用户问「你靠枚举？」，裁「改！」。**停点不再靠同步枚举维持，改用判据。**

**上一节「补第五形」作废**——那是继续同步枚举的老路，正是这一批反复冒出新落点的原因。

### 判据（结构，两类）

| 类 | 含 |
|---|---|
| **要用户才能定的事** | 用户叫停 · 设计争议 · 范围变化 |
| **做下去会做错的事** | 评审红项修不了 · 实施偏离 |

判据是结构，不是清单：往任一类里加一项，判据不动，别处也不用跟着改。

### 落法

**① 需求层只留一处**：`PORTABILITY.md` §4「推进交互」写判据与清单一次。另四处删掉复写、改成指过去：

| 档 | 位置 | 改成 |
|---|---|---|
| `requirements/PORTABILITY.md` | §4 末条 | 删清单，指本节判据 |
| `requirements/ENGINEERING-MODE-V2.md` | §8.2 | 删清单，指 `PORTABILITY.md` §4 |
| `requirements/ENGINEERING-MODE-V2.md` | §13.14 | 同上 |
| `requirements/ENGINEERING-MODE-V2.md` | 收口条 | 同上 |

**② 提示词层保留清单，删掉计数**：`persona-engineering.md` 的 `## Firing-rights boundary` 必须自足（提示词不能引用别档取义），清单留；但 `Four shapes` 与 `The four stop shapes` 两处计数删掉，改成不带数字的写法。**计数是第二个要同步的东西**，清单加一条就得改两处数字，漏一处盘上就自相矛盾。

**③ 设计档**：`design/ENGINEERING-MODE-V2.md` 的「仍停五形」删数字。

### 这次改要证明的事

改完之后，**再增删一个停点形状，只需要动两处**（需求层的清单 + 提示词的清单），判据与计数都不涉及。今天的九处同步不再发生。

## 需求层已冻结（设计席按此重写 §2，不得再引旧句）

评审 #11 的 🔴 全部同因：**我在设计席写 §2 期间改了需求档**，§2 引的句子已不在盘上。§2 三次返工都是这个原因。

**从现在起需求层不再动。** 下面是从盘上抄下来的现状，设计席照抄，不要凭 §2 旧文引用。

**① `docs/core/requirements/PORTABILITY.md` §4「推进交互」首条**——判据的唯一成文处：

> - **停下来的判据（是判据，不是清单）**：只有两类事停下——**要用户才能定的事**（用户叫停 · 设计争议 · 范围变化）∥ **做下去会做错的事**（评审红项修不了 · 实施必须偏离已批准设计）。两类都不成立就推进，不需要出示授权证据。**「需要改设计语义」不在其内**：已明确要改什么，不构成争议，在同一批里走设计变更，改完继续，不交回用户、不开新批。

**② 同节末条**：

> - 一次性整批指令授权该批的评审、修正、实施和收口连续执行；停止判据见本节「停下来的判据」条。

**③ `docs/core/requirements/ENGINEERING-MODE-V2.md` 三处**，全部改成指过去：

- §8.2：`整批授权可覆盖该批评审、修正和实施的连续执行，但不取消评审。停止判据见 docs/core/requirements/PORTABILITY.md §4「推进交互」。`
- §13.14：`整批指令允许该批全链自动完成。评审仍执行；停止判据见 docs/core/requirements/PORTABILITY.md §4「推进交互」。`
- 收口条：`等待只会让已完成的活停在半空，而用户容易忘记下那句指令。停止判据见 docs/core/requirements/PORTABILITY.md §4「推进交互」。`

**④ 设计档 `docs/core/design/ENGINEERING-MODE-V2.md`**：四处计数已由设计席删除，本批不再动。

### 因此 §2 必须重写的点（评审 #11 的 🔴）

| 位置 | 现在的毛病 | 改法 |
|---|---|---|
| §2 一 #4 | 引「五者之一成立才停」——**盘上没有** | 引上面 ① 的两类判据 |
| AC-5 / AC-7 / AC-11 的定位 | 写「停止才是需要理由的那一侧」——**标题已不存在** | 定位「停下来的判据」条 |
| AC-7 | 要求读到「都在五项之一」——**计数已删** | 改成判据两类 |
| AC-11 | 要求读到「停手只有两类」「两类之外没有停的理由」——**盘上是「只有两类事停下」「两类都不成立就推进」** | 逐字对盘 |
| §2 十二 | 已由轮次 4 重写为处理表 | **本行作废，不动** |
| §2 十三 自读 | 已由轮次 4 删除 | **本行作废，不动** |

### 提示词面待落的四处（实施席的笔，§2 写清）

| 位置 | 改成 |
|---|---|
| `## Firing-rights boundary` 清单标题 | 删计数，`Four shapes still stop the run and send it back to the user` → 不带数字 |
| 同节 `The four stop shapes are the only side that needs a reason` | 删计数 |
| 同节 `The one stop shape` | **第三处计数**（评审 🔵 指出，AC-9 扫不到），一并处理 |
| `## Advance & stop` 例外句 | 改成「设计变更，当批走完」，删 `stop and tell the user` 与 `That is new scope` |

### 🟡 三条一并处理

- AC-6 写「按 §2 四·补 的**四族**」而该表现有六族——**又一个要同步的计数**，改成不带数字的指法
- §2 三 要求删 `One extra round costs far less than shipping the wrong build`，但 AC-8 与清理族都不验它——补进验收
- §2 五「未越 800 收口线」——**设计阶段就判了收口线**，`CODE-TIER.md` §2.3 明禁，删掉

## 评审 #13 的四条（设计席修 §2 用；§1 已全部改完，本轮不再动）

**需求层仍冻结**——原文见我上面「需求层已冻结」一节，不再重抄。

**🔴1 · `§2 三·补 ①②` 仍在指导主 agent 写冻结前的旧文**

| `三·补` 写的 | 盘上实际 |
|---|---|
| 「停止才是需要理由的那一侧」一条 | 「停下来的判据（是判据，不是清单）」 |
| 「停手只有两类——…；两类之外没有停的理由」 | 「只有两类事停下——…；两类都不成立就推进」 |
| 「停手条件见本节「停止才是需要理由的那一侧」」 | 「停止判据见本节「停下来的判据」条」 |
| 三处「停手条件见 docs/…§4「推进交互」」 | 「停止判据见 docs/…§4「推进交互」」 |

而同一份 §2 的 `一 #4` 引的是正确原文，`AC-5/7/11/12` 也都指「停下来的判据」——**同一份 §2 里同一个需求行两种写法**。改法：`三·补 ①②` 按冻结盘面重写，或降为「已由主 agent 落笔」。

**🟡2 · `AC-10` 的族表与盘史不符**

`AC-10` 与 `§2 四·补` 扫 `仍停五形` / `五形之一` / `停手五形` / `停手四形`，而设计档**实际带过的是「仍停四形」**（见 §3 轮次 3）。真正的旧写法不在扫描表里——**计数一旦恢复，`AC-10` 仍判绿**。另三个串属已撤销的「五形」路线，从未落过盘。改法：并入 `仍停四形`，清掉三个死串。

**🟡3 · `§1` 指令行过期**——已由我改掉，设计席不用处理。

**🔵1 · 单测档的定位锚会先报一次红**

盘上单测档用 `Four shapes still stop the run` 定位停点节，而 `三·补 ③` 第一条**正是要删掉这个串**。`§2 七` 没写「定位锚要跟着换」。改法：`§2 七` 补一句定位锚随新题改。

### 停手线的读数

评审 `#8`、`#11`、`#13` 连续三轮 changes-required。盘上的停手线是**连续驳回 >3 轮**。**三不越线**，本轮继续；下一轮若再驳回即为第四轮，我停下报给用户，不再自动往下跑。

## 开当批设计变更轮（用户「开」）

实施席 `#16` 上抛一个真缺口：`## Advance & stop` 的例外句说了「回评审」，**没说评审之后 token 怎么续**。以前这条走「开新批」，开新批自然有新 token；现在改当批走完，这一环就露出来了。用户裁「开」——按本批自己的规则，设计变更当批走完，不跨批、不挂账。

三件事，笔各不同（`D1` 写权表）：第 1 件在提示词面，**eng-coder 的笔**；第 2、3 件在 §2，**设计席的笔**。原写「全在设计席的笔域」是我的分类错误——设计席只定文字不改档，它按 `D1` 行事是对的。

| # | 位置 | 改法 |
|---|---|---|
| 1 | `persona-engineering.md` `## Advance & stop` 例外句 | 补一句：重新评审通过后签发新 token，实施接着走 |
| 2 | §2 十 库外勘察 | 「查 §2 四·补 那**四族**名字」——该表现有十行，计数漂移；改成不带数字的指法 |
| 3 | §2 十一 N3 | 删「越 500、未越 800」——`CODE-TIER.md` §2.3 禁止在设计阶段判收口线，§2 十二 已删该结论 |

**第 2、3 条是评审 `#15` 的 🟡**，本就该在本轮落。

改完回评审（第 7 轮）→ 新 token → 实施 → 收口 `#2563`。

**需求层与设计档不再动**；本轮只有提示词那半句 + §2 两处。

## 裁定：甲（zero-writes 与设计变更不冲突）+ 早问条款

**用户原话**：「我的观点是甲，设计变更以后不是应该重新评审吗？怎么会出现缺口？」

**我上一轮说「有缺口」是错的。** 重新读 `## Advance & stop` 原句：

> **Once the review has passed, do not edit the reviewed documents until the implementation starts.** This holds for every finding, small ones included. The design token is tied to the exact bytes that were reviewed, so any edit makes the next spawn refused.

**它管的是「评审通过 → 实施开始」这一段。** 实施一旦开始，这个窗口就过了。而设计变更走的是：改文档 → 回评审 → 新 token 绑新字节 → 实施接着走。**token 永远绑它评审时读过的那些字节**，所以环是闭合的，没有缺口可补。

**甲的含义**：zero-writes 那句一字不改；要补的只有「评审通过后签发新 token」这一句，让 token 的去向写明白。

### 要落的一处（eng-coder 的笔）

`persona-engineering.md` 的 `## Advance & stop` 例外句末尾补：

> **Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on.**

### 早问条款（对设计席与实施席都生效）

**用户原话**：「你让他发现问题早点问，别等到交付了才把问题挂在交付里。」

**从本轮起，子代理发现问题立刻上抛**：一旦读到与盘上不符、与本批裁定相反、或规则之间对不上的东西，当轮发 `notify_parent`，不要攒到交付报告里。

**为什么**：本批已落盘可指认的两次（`#16`、`#17`）都在交付报告里挂出问题——那时设计已按错误前提写完、评审已跑过一轮，代价是整整一轮返工。问题在读到它的那一轮就有答案，拖到交付只是把它养大。

**交付报告里仍然要写**已经问过、已解决的事；**不许**把没问过的问题直接写进交付当结论。

## 裁定：早问条款进需求档（用户「进需求档」）

用户裁：早问条款**进需求档**，不做本批一次性纪律。

### 落点（我定，设计席照此落）

`docs/core/requirements/ENGINEERING-MODE-V2.md` §13「继承机制的当前要求」末尾新增 **13.29 发现问题当轮上抛（FR51）**（该节现有 FR21–FR50，每条一个 `###` 小节，格式照邻条）。

**要落的语义**（下方是内容边界；按 `D1` 写权表「Requirement docs | main agent」，**需求档正文由主 agent 落笔**，设计席在 §2 给逐字草案）：

- **子代理一发现问题就当轮上抛**——读到与盘上不符、与本批裁定相反、或两条规则互相矛盾，**当轮发 `notify_parent`**，不攒到交付。
- **交付报告不把没问过的问题写成结论**；已问未决的照旧标记后列出，被跳过的部分照实报成未做。（此句为改后措辞；旧写法「只写已经问过、已经解决的事」已废——它排除了「问了未决」与「跳过未做」两类必报项。）
- **why**：本批已落盘可指认的两次（`#16`、`#17`）都在交付报告里才挂出问题，那时设计已按错误前提写完、评审已跑过一轮，代价是整轮返工。问题在读到它的那一轮就有答案；拖到交付只是把它养大。（原写的「`#14`、`#16`、`#17` 三次」中 `#14` 盘上无可指认实体，已撤销——见本节「四、修我的错」。）

**同时落进提示词面**（`persona-engineering.md`，`D1` 归 eng-coder）：向上通道那段补一句「发现问题当轮问，不要攒到交付」。

### 本轮设计席一并处理（评审 #18 的未关项）

| # | 事 |
|---|---|
| 1 | §2 九 的「未决语义题」过期——「甲」已裁，zero-writes 只管「评审通过 → 实施开始」，设计变更回评审、新 token 绑新字节，闭环 |
| 2 | 新句是机制断言，补三问答复并指 `design/ENGINEERING-MODE-V2.md` E6 |
| 3 | 集成差量的比对基准点名 `test/RTM.md` |
| 4 | §3 里两个不同评审共用「轮次 7」——按盘上现状处理，不改已冻结的评审记录 |

## 第 8 轮 🔴1 的裁定：不成立（附逐字），另修我自己的计数错误

### 一、`knowledge/upstream-protocol.md` 与 13.29 不相反

评审称该知识档的「`Otherwise decide yourself and write the call into your report`」与 13.29 的「当轮上抛」**正好相反**。**我逐字读了整档**（`thincoder-core/prompts/knowledge/upstream-protocol.md`），结论：**不相反，它本来就写着同一条规则**。

逐字取证：

> **In scope**: a stated premise the facts contradict; two requirements that conflict and you cannot arbitrate; …

> **A conflicting requirement ⇒ ask at once — weighing produces no new information**: two requirements that conflict ⇒ **that IS "cannot arbitrate"** — **send an `ask` (`notify_parent`) at once** — one line naming both sides of the conflict and your leaning; **picking a side yourself settles what the user has not ruled**; … **parking it for the final report means the cost has already been paid.**

最后一句 `parking it for the final report means the cost has already been paid` 与 13.29 的「不攒到交付报告」**是同一句话的两种写法**。

「`Otherwise decide yourself and write the call into your report`」那句的主语是**材料能回答的偏差**——自己定了写进报告，正是「已问过、已解决」的一种。13.29 禁的是「没问过的问题当结论写」，不是「自己定的决定不许写」。

**结论：无矛盾。** 该档一句不改是对的。

### 二、但评审有一条真东西：§2 从没点名知识档

§2 十五 原先把整个「向上通道」只记在 `subagent-base.md`。设计席第 11 轮已补：节标题实体在知识档（按需读取），常驻面在 `subagent-base.md`，并写明为什么落在常驻面（`D2` 机制详述一处）。**这一半照办。**

### 三、`common.md` 与 `AGENT-LOOP-UPSTREAM.md` §4

- `common.md` 的 `## Stop and report`「Conflict, gap, can't-do — stop and report」：**兼容**。13.29 说「问」；遇到不确定就停手报告，是同一侧的两个动作，不互斥。
- `AGENT-LOOP-UPSTREAM.md` §4「只有答案改变下一步且材料中查不到时才 ask」：**与知识档同一条**，取值门一致。13.29 的三个触发面（与盘上不符 ∥ 与本批裁定相反 ∥ 两规则互斥）**都过得了这个门**——每一条的答案都不在材料里，所以都该问。

### 四、修我的错：§1「三次」没有读数支撑

我先前写「本批 `#14`、`#16`、`#17` 三次都在交付报告里才挂出问题」。**这句我只对两次有实体：**

- `#16`：交付时报「四处已落」，实际少落 token 续签句，是本批 §2 九 记下的实体
- `#17`：交付时才报 §2 十/十一 两条与「三件事全在设计席笔域」的归属错误

`#14` **盘上无可指认实体，是我凭记忆写的，撤销不计。**

**改后说法**：本批**已落盘可指认的两次**（`#16`、`#17`）在交付报告里才挂出问题；第三次是我记错，不作数。

这不是小事——本批正在立的规矩就是「数字要有读数撑着」，我自己先违反了。

## 第 9 轮 🔴1 的处置：需求档 13.29 已改（主 agent 的笔）

评审与设计席都指出：13.29 第一句「交付报告**只**写已经问过、**已经解决**的事」把「问了但还没答复」的排除在外，而 `subagent-base.md` 的 `**Markers in your report**` 要求这类必须出现（`[上抛·待裁]`），`knowledge/upstream-protocol.md` 也要求跳过未做的照实报。

**裁定：13.29 改。** 改后逐字：

> 子代理读到与盘上不符、与本批裁定相反、或两条规则互相矛盾的东西，当轮发 `notify_parent`，不攒到交付报告。交付报告不把没问过的问题写成结论；已问未决的照旧标记后列出，被跳过的部分照实报成未做。

**设计席的提案只收窄成否定**（「不把没问过的问题写成结论」）。我多补了两句正面要求：

- `已问未决的照旧标记后列出` ↔ `subagent-base.md` 的 `**Markers in your report**`（`[上抛·待裁]` 那条）
- `被跳过的部分照实报成未做` ↔ `knowledge/upstream-protocol.md` 的 `No reply by the time you finish ⇒ skip that … part and report it as not done.`

**为什么补**：只留否定会留一片没写的地带——「已问未决怎么报」「跳过没做的怎么报」在需求层没了着落，下一轮评审照样会问。

**连带**：13.29 改了，`#2563` 的 §2 二十 与 AC 必须同步读新的整句，不能只读半句；提示词面那句也不许再写 `only asked and settled`。

## 裁定表：第 11 轮评审发现（主 agent 逐条判）

**用户原话**：「你跟他说这不是issue啊！实施完了就好了啊！你为啥不告诉评审呢？」

**我错在哪**：十一轮里我把每一份评审报告都当成「必须再派一轮设计席」的工单，**一次也没有行使过裁定权**。`Fixed / Dispatched / Not an issue / Deferred` 四格是主 agent 的笔，我却只用了 `Dispatched`。评审只是报告，过不过由我判。

| # | Action | Detail |
|---|---|---|
| 1 | **Not an issue** | 「同一句给了两个落点」判作**不成立（非行为缺陷）**。§2 十五 的两个说法指的是同一个小节 `## You and the parent agent (subagent-only)` 里**相邻的四条**：`Send decision-grade questions` → `What goes up…` → `Decision-grade = four classes` → `The conflict class is sent at once`。落在这四条中的任何一条之后，句子的**含义与生效方式完全相同**——它约束的是子代理「发现问题当轮上报」，不依赖它排在哪一条后面。AC-14 现行措辞要求「排在两条之后」属于**验收过宽**，把排版顺序当成了行为判据。**处置**：AC-14 的相对顺序从句废，改为「该句出现在 `## You and the parent agent (subagent-only)` 节内、且语义完整」；§2 十五 的锚点统一为 `**The conflict class is sent at once**` 之后（与理由句一致），实施席按此落一次即可。 |

**另一条我判不完的**：第 11 轮还有 🟡3 与 🔵3 条，正文我已读，但其中两条属于**记录写法**（§2 的表述），不影响 `subagent-base.md` 那一行的行为正确性。**本批的交付目标是那一行落地，不是 §2 文风的完美。** 它们记在此处，不再安排返工轮；收口时一并写入 §6。

**结论：本批不再派设计席。实施轮立刻派出。**

## 裁定：FR51 提示词面新增句「取消」（主 agent 的笔）

**用户原话**：「你那些提示词的修改是要做减法，而不是做加法，屁话越多毛病越多。」

**实读证据**：`thincoder-core/prompts/subagent-base.md` 第 16 行已经逐字写着——

> `**The conflict class is sent at once**`: two requirements in conflict ⇒ send an `ask` right away — weighing produces no new information, picking a side settles what the user has not settled, and a round parked to the final report has already been done on the wrong premise.

**FR51 要新增的那句，就是这一条已有的内容**：当轮问、不攒到交付、掂量不产生新信息——三件事它全说了。

**所以那是一句重复句。** 第 9、11、12 三轮评审的 🔴 与 🟡 全部出自这一句：与 `**Markers in your report**` 相抵（「asked and settled」排除已问未决）、与既有冲突条重复、六个触发面计数对不上、AC-14 相对顺序过宽。**毛病不是它写得不好，是它本来就不该写。**

**处置**：

- `subagent-base.md` **不加任何一行**——本批提示词面**零写入**
- §2 十五/十六/十七/十八 关于插入点的全部内容**作废**，不得据以落笔
- AC-14 作废
- 已落盘的 `ENGINEERING-MODE-V2.md` 13.29 **保留**：它作为需求层对这一既有规则的陈述，措辞已改准，与第 16 行不冲突

**本批提示词面的净改动 = 纯减法**：删掉 `Deferred` 的第二合法场合（两处已落盘可指认），删掉设计档与提示词面四处计数。**一个字都没有加。**

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 一、覆盖条目（台账 #2563 · §1 的已定决定与裁定）

| # | §1 决定 | 落进规则的说法 |
|---|---|---|
| 1 | `Deferred` 去掉「需改设计语义」这一合法场合，只剩「需用户先裁决」 | `Deferred` carries exactly one legal case: **it needs the user's decision first**. |
| 2 | 需改设计语义的发现当批做：同批做掉，改完继续；不跨批、不挂账 | 该发现不走 `Deferred`，它是设计变更：设计改了，变更过评审，批再往下走 |
| 3 | 停点 (i) 一并改：删「或需改设计语义」，只留「修不了」——否则同一件事两处相反结论，机器读到 (i) 就停 | `- (i) review 🔴 findings that cannot be fixed.` |
| 4 | 需求面同一个停点同改，笔不是本席：`docs/core/requirements/PORTABILITY.md` §4「推进交互」由主 agent 本批落笔，停点改成判据两类 | 该条现读「**停下来的判据（是判据，不是清单）**：只有两类事停下——**要用户才能定的事**（用户叫停 · 设计争议 · 范围变化）∥ **做下去会做错的事**（评审红项修不了 · 实施必须偏离已批准设计）。两类都不成立就推进，不需要出示授权证据。**「需要改设计语义」不在其内**：已明确要改什么，不构成争议，在同一批里走设计变更，改完继续，不交回用户、不开新批。」 |
| 5 | §1「改路线：判据代替清单」（用户 2026-11-19 01:45 裁「改！」）：停点不靠同步枚举维持，改按判据认；计数从规则面退出 | 需求层单源写判据与清单各一次（`docs/core/requirements/PORTABILITY.md` §4「推进交互」）；需求层另三处与 §4 末条删复写、指过去；提示词 `## Firing-rights boundary` 清单留、计数删（第三处 `The one stop shape` 一并），(v) 不补；设计档 E8 不计数字。逐字与笔见 §2 三·补 |
| 6 | §1「裁定：早问条款进需求档」（用户「进需求档」）：早问条款**进需求档**，不做本批一次性纪律；需求档正文由主 agent 落笔，本席在 §2 给逐字草案 | 需求档 `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.29（FR51）现读（本席本轮实读）：「子代理读到与盘上不符、与本批裁定相反、或两条规则互相矛盾的东西，当轮发 `notify_parent`，不攒到交付报告。交付报告不把没问过的问题写成结论；已问未决的照旧标记后列出，被跳过的部分照实报成未做。」；提示词面同落一条，落在 `thincoder-core/prompts/subagent-base.md`，逐字与落点理由见 §2 十五 |

前三条是同一个条目的三面：① 不能挂账 ② 那就当批做 ③ 停点里那半个条件同步摘掉。①② 见 §1「已定决定」与「补充决定（同轮下达）」，③ 见 §1「更正：停点 (i) 必须一并改」。第 4 条是需求面的同一句，落笔主 agent，本席只读现状与写验收读法。第 5 条是本批的改路线：第五形不补；三层落点（需求层 ∥ 提示词面 ∥ 设计档）与笔见 §2 三·补。

第 6 条是本批后半段新开的条目：需求档 13.29 已由主 agent 落笔（本席本轮实读在场），提示词面那一句仍由 eng-coder 落笔（`D1` 写权表「Prompts / implementation code | eng-coder」）。

### 二、设计档落点：`docs/core/design/ENGINEERING-MODE-V2.md` E8 删计数（本席的笔，已落）

§1「改路线：判据代替清单」③：设计档里停点清单的计数一并删掉——计数是第二个要同步的东西。四处，只删数字，不搬内容：

| 位置 | 改后逐字 |
|---|---|
| E8 详述节「必须逐条在场」清单 | `· 仍停的形状 ·` |
| E8 两态末条 | `- 仍停的形状是唯一要理由的一侧：在批级授权有效的批内，其中一条成立才停，没有它们时推进不再向用户要一次许可。` |
| E8 边界句 | `定义、授权面、失效条件、停手清单照需求原义，本档不收窄也不放宽。` |
| §3.1 验收面 | `有批级授权且未失效 ⇒ 批内推进，其中一条成立才停并等用户` |

设计档归 eng-designer（`D1`），故本席本批落笔，不派给实施席。停手清单的内容仍留需求档单源，本档不复述。

`docs/core/design/ADVISOR-CONVERGENCE.md` 不改：规则本体住提示词面，该档只有一条泛述，改后仍真——

> 依据 `docs/core/design/ADVISOR-CONVERGENCE.md`「Fixed 表示已落地，Dispatched 表示在途，Not an issue 表示技术反驳，Deferred 表示有理由的暂不修。」

### 三、机制设计：改后规则（四处落点）

```
  `Deferred` carries exactly one legal case: **it needs the user's decision first**.
  A finding that needs the design's semantics changed is not a deferral: it is a design change, made in this batch —
  the design is updated, the change goes back through the review, and the batch carries on from there.
  It does not move to another batch and is not carried as a debt.
```

改前那一句（两处逐字同形）：``Deferred` carries exactly two legal cases: **it needs the user's decision first**, or **it needs the design's semantics changed**.`

落点一处一句，句子的前后文与包住它的项目符号一律不动：

| 档 | 节 | 改什么 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | `## Review convergence (firing / adjudication / rounds)` 的 Adjudication table 条 | 换掉 Deferred 那一句，替成上面那段（四行，两处逐字相同） |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | 「Review discipline」的 Deferred 条 | 同上，句子逐字相同 |
| `thincoder-core/prompts/persona-engineering.md` | `## Firing-rights boundary` 停点 (i) | 删掉「or that need a change of design semantics」，只留「cannot be fixed」 |
| `thincoder-core/prompts/persona-engineering.md` | `## Advance & stop` 的例外句（`The exception: a finding that changes what the thing means`） | 改成当批走完：设计更新、变更回评审、批继续；不换批、不延期、不挂账 |

第三处改后原文（逐字，缩进两级不动）：

```
  - (i) review 🔴 findings that cannot be fixed.
```

第四处改后原文（逐字，一整行，`> ` 前缀不动）：

```
> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, that is a design change, made in this batch — the design is updated, the change goes back through the review, and the batch carries on from there. Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on. It does not move to another batch, is not a deferral, and is not carried as a debt.
```

改前那一行（逐字）：`> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, stop and tell the user. That is new scope: it needs a new design and a new review. One extra round costs far less than shipping the wrong build.`

**收尾那句一并删**：`One extra round costs far less than shipping the wrong build` 论证的前提是「额外一轮 = 另一批」，而「当批做掉」正是把那个前提取消；留着它，读者会把「一轮」读回另一批。

一处区别必须留着：**需改设计语义**（已明确要改什么 ⇒ 当批做，不再是停点）与**设计语义争议**（该改成什么有分歧 ⇒ 仍是停点，要用户裁决）不是同一件事，删的只是前者。

**三问答复（这个名字的最近先例）**：`existing:` `thincoder-core/prompts/persona-eng-coder.md`「that is eng-designer's pen, and it is a design change」· 名 = `a design change`。

用者三处读的是同一个名：`persona-engineering.md`「the target moved (a design change)」∥ `discipline-engineering.md`「send a moved target to a design change」∥ `docs/core/design/DOC-DISCIPLINE.md`「目标变了（走设计变更）」。故本批沿用既有名，两处写成同一句。

**`round` 一词只留给评审轮次**：本节 `round 2` ∥ `round 3+` ∥ `fix round` 都指评审轮次；新句不冠 `round`，并明写「is not a deferral」——故与紧随其后的「Everything else is fixed in this round」一句不冲突，那一句管的是不延期、不自动挂账。

**为什么不写成「三个去处」框架**：用户只下了两句话，第三个去处那种归纳是本轮被撤回的发挥（见 §1 现行文本）。规则只承载这两条，多出来的框架属于替用户推导。

**为什么写「the change goes back through the review」**：设计变更改的是过审后的字节，被评审封的是它读过的那一版——同档已有成文，规则按它写：

> 依据 `thincoder-core/prompts/persona-engineering.md`「**"Fix before asking" means the fix is on disk before the review passes**: what the pass seals is the bytes it read, so a fix that lands after the pass is not a fix but a version nobody reviewed.」

**三问答复（token 续签那句是机制断言，不带新机制）**：该句只说「回评审通过后为它所读的字节签发新凭证」，机制本体已有成文，本批沿用既有名、不新增构造：`existing: docs/core/design/ENGINEERING-MODE-V2.md`「E6 评审凭证」· 名 = `designToken` · 用者 = eng-coder spawn（E6 要求每个 spawn 携带 batchDoc、round 与有效 designToken）。

> 依据 `docs/core/design/ENGINEERING-MODE-V2.md`「设计评审通过后，设计与会话槽中保存有效凭证。eng-coder spawn 必须携带 batchDoc、round 和有效 designToken；designId 只在多设计会话中携带，用于定位槽。」

故这句话的落点只有一处措辞（`## Advance & stop` 例外句），没有第二份 token 机制要跟着改；凭证由谁签发、绑哪些字节，读 E6 一处即可。

### 三·补、停点不靠同步枚举：判据代替清单（§1「改路线：判据代替清单」）

用户 2026-11-19 01:45 裁：「你靠枚举？」→「改！」。§1 据此判「补第五形」作废，停点改按判据认，计数从规则面退出。判据两类：

| 类 | 含 |
|---|---|
| 要用户才能定的事 | 用户叫停 · 设计争议 · 范围变化 |
| 做下去会做错的事 | 评审红项修不了 · 实施偏离 |

**落法：三层四处，笔各不同。**

**① 需求层单源（笔：主 agent，已落且已冻结）。** `docs/core/requirements/PORTABILITY.md` §4「推进交互」的判据条把判据与清单同句写一次，本席本轮实读逐字：

```text
- **停下来的判据（是判据，不是清单）**：只有两类事停下——**要用户才能定的事**（用户叫停 · 设计争议 · 范围变化）∥ **做下去会做错的事**（评审红项修不了 · 实施必须偏离已批准设计）。两类都不成立就推进，不需要出示授权证据。**「需要改设计语义」不在其内**：已明确要改什么，不构成争议，在同一批里走设计变更，改完继续，不交回用户、不开新批。
```

**② 需求层四处复写删掉、指过去（笔：主 agent，已落且已冻结）。** 改后逐字（本席本轮实读，含 `docs/core/requirements/ENGINEERING-MODE-V2.md` 三处的反引号）：

| 档 | 改后逐字 |
|---|---|
| `docs/core/requirements/PORTABILITY.md` §4 末条 | `- 一次性整批指令授权该批的评审、修正、实施和收口连续执行；停止判据见本节「停下来的判据」条。` |
| `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 | ``整批授权可覆盖该批评审、修正和实施的连续执行，但不取消评审。停止判据见 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。`` |
| 同上 §13.14 | ``整批指令允许该批全链自动完成。评审仍执行；停止判据见 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。`` |
| 同上 收口条 | ``等待只会让已完成的活停在半空，而用户容易忘记下那句指令。停止判据见 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。`` |

**③ 提示词层清单留、计数删（笔：eng-coder）。** 提示词不能引用别档取义，清单必须自足，故 (i)–(iv) 四条字面不动；删的是计数，三处数字一并退场——第三处 `The one stop shape` 不只是数字滞后，它把「批准本身说 hold」写成唯一停点形状，与同节四条清单相抵：

| 位置 | 改后逐字 |
|---|---|
| `## Firing-rights boundary` 清单标题 | `- **Any of these stop shapes sends the run back to the user**:` |
| 同节「唯一要理由的一侧」条 | `- **The stop shapes are the only side that needs a reason**: inside a covered batch a step advances unless something stops it, and a stop names the reason it rests on; with none in force, advancing asks the user for nothing further.` |
| 同节 `The one stop shape` 条 | `- **The stop a go-ahead can carry**: the go-ahead itself saying to hold ("hold off / design only / not yet") — that is the user's stop, and implementation waits.` |
| `## Advance & stop` 例外句 | 逐字见 §2 三 第四处；连同收尾句 `One extra round costs far less than shipping the wrong build` 一并删 |

**「唯一要理由的一侧」条为什么这样写**：原句 `the run stops only when one of them holds` 把四条当成全部停点，而需求层的一类是「要用户才能定的事」，其中「设计争议」由同档 `## Advance & stop` 承担——两处读起来相反。改后只讲「停要指名理由、没理由就推进」，不声明清单是全集，也不补第五条。

**(v) 不补**：§1 已判「补第五形」作废——继续同步枚举正是这一批反复冒新落点的原因。

**④ 设计档删计数（笔：本席）。** 四处，见 §2 二。

**为什么这样改就断掉了同步**：新增或删除一个停点形状，只动两处——需求层那一条（清单与判据同句，一次改完）与提示词的清单（无数字可跟）。判据是结构，往任一类里加一项，判据不动；计数从规则面退场，就没有第二个数字要跟着改。

**为什么提示词不也改成指过去**：提示词面必须自足，引用别档取义在提示词里读不出来（同档 `E8` 的落面纪律：引用只指向同一文件内的节标题）。故需求层单源、提示词面保有自己的清单——两处各说一遍不是复写：一处带判据，一处是执行清单（`D2` 判的是同一机制的详述，不是同一份清单在两个读者面上的在场）。

**第五形不写进 `Deferred` 条**：`Deferred` 只剩「需用户先裁决」，与停点清单是两件事，互不复述（`D2`）。

### 四、边界：停点 (i) 与例外句同向改，「争议」停点不动，且不在规则里重述

- 停点 (i) 只留「修不了」，与 `Deferred` 条同向：语义类发现不再停在这一条上，它落在当批的设计变更里。§1「更正」段已把先前「(i) 照旧保留」那段判为作废，本席按更正段设计，不按作废段。
- **`## Advance & stop` 的例外句同向改**：它现在写「当批走完」，与前两处同一结论。原句的 `stop and tell the user` 与 `That is new scope` 删除——被删的正是「当批做掉」取代的那条路，两句并存就是两处相反结论。
- **「设计争议」仍是停点**，只是它现在只在需求层单源里成文：`docs/core/requirements/PORTABILITY.md` §4 那条判据把「设计争议」列在「要用户才能定的事」一类；`docs/core/requirements/ENGINEERING-MODE-V2.md` 三处（§8.2 ∥ §13.14 ∥ 收口条）改为指过去，不再各写一张清单。提示词面 `thincoder-core/prompts/persona-engineering.md` 的「a user-called stop, a disputed design meaning or a deviation in the implementation still stop the flow where they stand」一字未动。
- **不补第五形**：§1「改路线」已把「补第五形」判为作废。提示词面 `## Firing-rights boundary` 的清单保持 (i)–(iv) 四条，一个数字都不带；「设计争议」在提示词面由 `## Advance & stop` 那句承担，两处读起来不相反。
- 规则正文不复述停点：重述一遍就是同一机制两处成文（D2），实施席不得顺手加这句。
- 读法（评审席可按此判）：发现属「已明确要改什么」⇒ 当批做设计变更；属「该改成什么有分歧」⇒ 停在争议上等用户裁。
- **需求面清单只剩一处**：改路线后 `docs/core/requirements/PORTABILITY.md` §4 是唯一写判据与清单的地方，其末条与 `docs/core/requirements/ENGINEERING-MODE-V2.md` 三处都指过去；原先四处各写一张清单的并列不再存在。

### 四·补、D14 清扫（名字族 = 被换掉的原句特征串）

尺 = `node` 逐行扫描（一条命令、一种解码，只看行内是否含该串），域两处：`thincoder-core/prompts/**/*.md` 与 `docs/core/design/ENGINEERING-MODE-V2.md`；命令与结果记在 §5，本节不转抄数字。

清扫族取**被换掉的原句特征串**，不取改后新句里的词；尺与域同本节上一段。

| 名字族 | 域 | 目标 | 归零点 |
|---|---|---|---|
| `carries exactly two legal cases` | 提示词 | 0 行 | 两处 `Deferred` 条换句（已落） |
| `need a change of design semantics` | 提示词 | 0 行 | 停点 (i) 删半句（已落） |
| `The one stop shape` | 提示词 | 0 行 | 本批改成 `The stop a go-ahead can carry` 后落 |
| `Four shapes still stop the run` | 提示词 | 0 行 | 本批清单标题改写后落 |
| `The four stop shapes` | 提示词 | 0 行 | 本批「唯一要理由的一侧」条改写后落 |
| `Five shapes` ∥ `The five stop shapes` | 提示词 | 0 行 | (v) 未补，带数字的写法一个都不许出现 |
| `stop and tell the user` | 提示词 | 0 行 | 本批 `## Advance & stop` 例外句改写后落 |
| `That is new scope` | 提示词 | 0 行 | 同上 |
| `One extra round costs far less than shipping the wrong build` | 提示词 | 0 行 | 同上——收尾句随例外句一并删，验收 AC-8 |
| `仍停四形` | 设计档 | 0 行 | 四处已删数字（本席的笔，见 §2 二）；盘史上真实写过的旧写法只有这一个，它一回来就是计数恢复 |

**`needs the design's semantics changed` 不进清扫族**：它是改后规则自己的主语（`A finding that needs the design's semantics changed is not a deferral`），两处各一行是它该有的样子。原先把它的残量目标写成 0，与 §2 三 指名的同一句互相矛盾——两令不能同时成立，输的是判据，文本留。

**`a disputed design meaning` 不进清扫族**：它指「该改成什么有分歧」，仍是停点（第四节）；扫掉它就误伤停点，而用户裁的是「已明确要改什么」那一半。

需求面 `需改设计语义` 现只剩 `docs/core/requirements/PORTABILITY.md` §4 判据条那句排除句「**「需要改设计语义」不在其内**」——它说的是「不是停点」，不是可挂账的写法。声明源 `index.publicRepos` 两处兄弟仓的查无结果见第十节；本批不改那两仓，该读数未变。

### 五、受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | 不拆。本档是一个提示词槽位，装配层按整档载入，拆档要改装配链——那是另一件事，不因本批改句而起。尺寸按 `docs/core/standards/CODE-TIER.md` §2.1 由本席在设计时判：越过 500 设计时线，处置 = 不拆（理由即前句）；行数不写进过程记录（§2.2），收口线归收口面另判（§2.3「中间不判」）。本批只换四处句子、不新增节，故不拆 |
| thincoder-core/prompts/knowledge/normal-delivery-collaboration.md | — |
| thincoder-core/prompts/subagent-base.md | — |
| docs/batches/2026-11-19-deferred-single-case.test.mjs | — |
```

档位门（`thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `CODE_EXTS`）只判 `.mjs/.cjs/.js` 三档：清单里的 `.md` 各行不在它的判域内，这一门对它们不要求拆方案——`persona-engineering.md` 第二列写的是本席自己的量读与不拆理由，取的是提示词面按产品代码走的 500 行设计时线，不是门在问。清单里本批单测档那一行，与批档同名同目录，在门的判域内，故照档列出。

### 六、验收对照（读者读出来判，机器判不了的部分写明在哪读、读成什么算对）

| # | 判据 | 怎么读、读成什么算对 |
|---|---|---|
| AC-1 | `Deferred` 只剩一条合法场合 | 读 `persona-engineering.md` 的 `## Review convergence` 节 Adjudication table 条与 `normal-delivery-collaboration.md` 的 Review discipline 节：Deferred 那句只列一条，全节再无「需改设计语义」可挂账的写法 |
| AC-2 | 语义类发现当批做，不跨批不挂账 | 同两处：读出「设计改了、变更过评审、批再往下走」与「不换批、不挂账」两个意思都在 |
| AC-3 | 两处句子本体同一，包住它的项目符号各自不动 | 抹掉行首缩进与 `- ` 列表符号后，两档这段四行逐行相等；再核符号形态：`persona-engineering.md` 首行以两空格续行起、`normal-delivery-collaboration.md` 首行以 `- ` 起 |
| AC-4 | 停点 (i) 只剩「修不了」 | 读 `persona-engineering.md` 的 `## Firing-rights boundary`：第一条读到 `review 🔴 findings that cannot be fixed` 就结束，全节不再出现 `need a change of design semantics`；另三条停点（实施偏离、用户叫停、范围变化）字面未动 |
| AC-5 | 「设计争议」停点未被误伤，且只在需求层单源成文 | 读 `docs/core/requirements/PORTABILITY.md` §4「推进交互」的「停下来的判据」条：读到「设计争议」在「要用户才能定的事」一类之内；再读 `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ 收口条三处：都读到「停止判据见」并把判据指向该处、不再各自列清单。争议本身没被删除、没被降级 |
| AC-6 | 被换掉的原句在提示词面各 0 行 | 按 §2 四·补 的族表逐族，用那一把尺（`node` 逐行扫描 `thincoder-core/prompts/**/*.md`）读：每族 0 行。`needs the design's semantics changed` 不在族内——它恰是改后新句的主语 |
| AC-7 | 需求面同一个停点已同改 | 读 `docs/core/requirements/PORTABILITY.md` §4「停下来的判据」条：「评审红项修不了」在「做下去会做错的事」一类、「设计争议」在「要用户才能定的事」一类；并读到「需要改设计语义」不在此列、走设计变更那句；该条不再把改设计语义当停止条件 |
| AC-8 | `## Advance & stop` 例外句同向改，「争议」停点未误伤 | 读 `persona-engineering.md` 的 `## Advance & stop`：读到 `that is a design change, made in this batch`、`the change goes back through the review`、`a fresh design token is issued for the bytes it read`、`It does not move to another batch, is not a deferral, and is not carried as a debt`；同节不再出现 `stop and tell the user`、`That is new scope`、`One extra round costs far less than shipping the wrong build`；上一句 `a user-called stop, a disputed design meaning or a deviation in the implementation still stop the flow` 一字未变 |
| AC-9 | 提示词面停点清单自足且不带计数，(v) 不补 | 读 `persona-engineering.md` 的 `## Firing-rights boundary`：清单标题读到 `Any of these stop shapes sends the run back to the user`，四条 (i)–(iv) 字面未动，清单尾没有 (v)；同节读到 `The stop shapes are the only side that needs a reason` 与 `The stop a go-ahead can carry`，且读不到 `Four shapes` ∥ `The four stop shapes` ∥ `The one stop shape` ∥ `Five shapes` ∥ `The five stop shapes`。再读 `## Advance & stop` 的 `a disputed design meaning` 一句：一字未动 |
| AC-10 | 设计档 E8 的计数已退场 | 读 `docs/core/design/ENGINEERING-MODE-V2.md` E8 与 §3.1 验收面：读不到 `仍停四形`——盘史上真实写过的旧计数写法只有这一个，写回它即判红；四处读作「仍停的形状」「其中一条成立才停」「停手清单照需求原义」。同节「判据在 `docs/core/requirements/PORTABILITY.md` §4」与「本档不复述其内容」两句仍立：清单内容不搬进本档 |
| AC-11 | 需求层判据与清单单源一次 | 读 `docs/core/requirements/PORTABILITY.md` §4「推进交互」的「停下来的判据」条：读到「只有两类事停下」，两类各带名单——要用户才能定的事含用户叫停 · 设计争议 · 范围变化，做下去会做错的事含评审红项修不了 · 实施必须偏离已批准设计；读到「两类都不成立就推进」；同条不再出现「五者之一」这类计数 |
| AC-12 | 需求层三处复写已删、指过去 | 读 `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ 收口条与 `docs/core/requirements/PORTABILITY.md` §4 末条：每处读到「停止判据见」并指向 `docs/core/requirements/PORTABILITY.md` §4「推进交互」，四处都不再逐项列停手条件 |
| AC-13 | 需求档 13.29 成文，形态与裁定一致 | 读 `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.29 整段，不是半句：标题读作 `### 13.29 发现问题当轮上抛（FR51）`，格式照邻条（`###` 小节 + 空行 + 正文一段 + 空行 + why 一段）；正文读到三件事——① 三个触发面（与盘上不符 ∥ 与本批裁定相反 ∥ 两条规则互相矛盾）与「当轮发 `notify_parent`，不攒到交付报告」∥ ②「交付报告不把没问过的问题写成结论」∥ ③「已问未决的照旧标记后列出，被跳过的部分照实报成未做」；why 一段只写因果，不带批号、条数与日期 |
| AC-14 | 提示词面同落一条，落在始终装配的那一面，并与标记规则读在一起 | 读 `thincoder-core/prompts/subagent-base.md` 的 `## You and the parent agent (subagent-only)` 节两处：① 以 `- **Raise it the round you read it**` 起的一条，两行（`- ` 起、第二行两空格续行）——第一行含三个触发面、`notify_parent` 与「当轮」，第二行含「没问过的写成结论」之禁、`[上抛·待裁]` 与「报成未做」；② 同节 `**Markers in your report**` 那条仍在，且与 ① 第二行读起来不相反（已问未决 ⇒ 带 `[上抛·待裁]` 进场）。① 排在 `**Send decision-grade questions**` 与 `**The conflict class is sent at once**` 之后；再读 `thincoder-core/prompts/knowledge/upstream-protocol.md`：通道机制（ask/note、队列门）与它自己那条冲突时点句原样在场，① 的句面不在那里重复 |

### 七、单测与集成差量

- **单测档**：`docs/batches/2026-11-19-deferred-single-case.test.mjs`（与批档同名同目录，收口删）。跑法（仓根执行）：`node --test docs/batches/2026-11-19-deferred-single-case.test.mjs`。断言面随落点扩：两处含改后那四行且不含改前那句、停点 (i) 读到 `cannot be fixed.` 即止、`## Advance & stop` 例外句含当批做那三句与 token 续签那句（`a fresh design token is issued for the bytes it read`）且不含 `stop and tell the user` / `That is new scope` / `One extra round costs far less than shipping the wrong build`、`## Firing-rights boundary` 读 `Any of these stop shapes` ∥ `The stop shapes` ∥ `The stop a go-ahead can carry` 且四条 (i)–(iv) 在场、全节不含 `Four shapes` / `The four stop shapes` / `The one stop shape` / `Five shapes` / `The five stop shapes`、`docs/core/design/ENGINEERING-MODE-V2.md` 读不到 `仍停四形`、`docs/core/requirements/PORTABILITY.md` §4 读到「只有两类事停下」与两类名单、`docs/core/requirements/ENGINEERING-MODE-V2.md` 三处读到指向 `docs/core/requirements/PORTABILITY.md` §4、§2 四·补 各族按那一把尺读 0 行、`docs/core/requirements/ENGINEERING-MODE-V2.md` §13.29 两段在场且含 `notify_parent`、「不攒到交付报告」与「已问未决的照旧标记后列出」、`thincoder-core/prompts/subagent-base.md` 的该节含 `- **Raise it the round you read it**` 一条（第二行两空格续行、含 `[上抛·待裁]`）且排在 `The conflict class is sent at once` 之后、`thincoder-core/prompts/knowledge/upstream-protocol.md` 的通道机制句与冲突时点句原样在场。
- **定位锚**：单测档按节标题与改后块首行定位（`section(PERSONA, '## Firing-rights boundary')` ∥ 改后块首行），不拿本批删掉的计数串定位——拿被删的串做锚，改完必先红一次，且那一次红与真缺陷分不开。
- **集成差量 = 零行**：提示词文本与需求文本改动都不产生业务可观察结果。尺 = 内置 `grep`，域 = `test/` 下全部档，探针串 = `legal case` ∥ `design's semantics` ∥ `Deferred carries` ∥ `notify_parent` ∥ `发现问题当轮上抛` ∥ `13.29`；读回各 **无命中**（本席本轮实跑，读数记在十六）。没有一条既有用例断言这几句，故无一行会因改句变红。
- **比对基准 = `test/RTM.md`**（故事索引表 + 它指向的 `test/rtm/<族>.md` 用例表）与 `test/integration/**`。「零行」判的就是这份基准：RTM 里没有一行集成用例断言本批改的这几句，故本批不新增、不改写、不删除任何一行；它不是「没跑测试」。`test/RTM.md` 自陈「本表只登记仓根 `test/integration/**` 的集成用例，批次单元测试不进入本表」，故本批单测档不进这张表。

> 依据 `docs/core/design/ADVISOR-CONVERGENCE.md`「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例：集成用例只从真实业务需要和真实生产问题产生（`docs/core/design/TESTING.md` §13.1「当前规则」），也只断言业务可观察结果。」

### 八、关键决策与理由

1. **两处 `Deferred` 条写同一句，另两处（停点 (i)、`## Advance & stop` 例外句）同向改**：两个读者面（工程模式人格档、普通模式知识档）说的是同一条规则，分头措辞就会长出两版；`ADVISOR-CONVERGENCE.md` §8.4 也要求「各处措辞不得互相矛盾，须同改」。
2. **批次词汇保留在原句里**：用户原话就是「当批做／不跨批」，普通模式也有批次档（六段一份、作者不同），故「batch」「a design change」两边读得通，不换成模糊说法。
3. **不写「三个去处」**：那是被撤回的归纳，规则只装用户说的两条。
4. **不在规则里提停点**：见第四节，避免同机制两处成文。
5. **需求面同改、笔不在本席**：`docs/core/requirements/PORTABILITY.md` §4 那句是同一件事的第三处成文，主 agent 本批已落笔；本席只给读法（AC-7），不代笔需求档。

### 九、上抛项

- `[上抛·知会]` 需求面那一块已解，且已冻结（§1「需求层已冻结」）：`docs/core/requirements/PORTABILITY.md` §4「推进交互」的判据条现读「只有两类事停下」并含排除句「需要改设计语义」不在其内；`docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ 收口条三处都读「停止判据见」并指向该条。笔在主 agent，本批内已落（见第一节第 4 条）。本席原报的「另派一轮」不必再开。
- `[上抛·知会]` 评审 #7 ∥ N4（🟡）已解，不必再裁：§1「落点（D11 扫描结果）」表已把「第 12 行」换成节名「`Review discipline` 节 `Deferred` 条」。本席先前按旧文本报的到此为止。
- `[上抛·知会]` §1「实施席上抛两条」② 描述的 `a disputed design meaning` 自相矛盾在盘上 §2 里已不存在（§2 四·补 已按家族重写，该串明确不进清扫族）：§1 那段描述的是更早一版 §2 的文本。实体问题（族三残量目标写 0 与 §2 三 指名的同一句互相矛盾）的处置写在 §2 四·补：那词留、让位的是判据。
- `[上抛·知会]` 本席原报的「zero-writes 句与例外句并存」已由用户「甲」裁关闭（§1「裁定：甲（zero-writes 与设计变更不冲突）+ 早问条款」），不再待裁：zero-writes 句管的是「评审通过 → 实施开始」这一段；设计变更走「改文档 → 回评审 → 新 token 绑新字节 → 实施接着走」，两段窗口不重叠，故两句并存不构成相反结论。盘上两处即按此读，均未改字：`thincoder-core/prompts/persona-engineering.md`「**Once the review has passed, do not edit the reviewed documents until the implementation starts.** This holds for every finding, small ones included.」∥ 同档「Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on.」
- `[上抛·知会]` §3 轮次 11 第 8 条：§1「裁定：甲（zero-writes 与设计变更不冲突）+ 早问条款」的 why 写「本批 `#14`、`#16`、`#17` 三次都在交付报告里挂出问题」，而该段正文只描述了 `#16` 一处；另外两处的实体在盘上无成文记录，本席读不到。§1 不是本席的笔，故不改字，交主 agent 补足或改正。

### 十、最近先例与勘察证据

- **最近先例**：`docs/batches/2026-11-11-superseded-close.md` §2 的 E13——「`Deferred` 段两处同轮改……`Deferred` 只剩「需用户裁定 ∥ 需改设计语义」两种，🟡/🔵 不再自动取得延期资格」。本批沿用它的形：两处同轮、同一句话、eng-coder 落笔；改的是它两个场合里的第二个。

- **库内勘察**：`doc_search`「Deferred 评审响应表 延期 合法场合」→ 命中 `docs/core/design/ADVISOR-CONVERGENCE.md` §7 ∥ `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 ∥ `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.2，三处都是「Deferred 表示有理由的暂不修」一类泛述与 F9 的 Action 枚举，没有第二处把「两条合法场合」写成文，故不改。

- **库外勘察**：声明源 `PROJECT-MANIFEST.json` 的 `index.publicRepos` 两处（`../.thincoder` ∥ `../thincoder.com`），各以 `grep` 查 §2 四·补 族表里的每个名字 → 已查无。改法不带数字：族表加行，此处不必回改。

- **最近先例（早问面）**：`existing:` 常驻面与知识面分工的现成形——`thincoder-core/prompts/subagent-base.md` 的 `## You and the parent agent (subagent-only)` 承担纪律一句（`**Send decision-grade questions**`），机制详述在按需读取的 `thincoder-core/prompts/knowledge/upstream-protocol.md`。名 = `notify_parent`；用者 = 全部子代理角色（该档 slot 声明 `consumers:[all subagent roles]`）。新句沿用这个形，落在常驻面，不另造通道。

- **库内勘察（早问面）**：`doc_search`「子代理发现问题当轮上抛 交付报告 notify_parent 早问」→ 命中 `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.29（本批新成文）∥ `docs/core/design/AGENT-LOOP-UPSTREAM.md` §1「通道」· §3「语义流程」· §4「射程与门」· §5.1「投递」∥ `docs/core/requirements/AGENT-LOOP.md` §5「上行通道」。既有成文分两半：通道机制（ask/note、队列门、投递时点、投递标识），与 ask 的取值门——`docs/core/design/AGENT-LOOP-UPSTREAM.md` §4「射程与门」「只有答案改变下一步且材料中查不到时才 ask」。13.29 补的是第三件：时点（当轮）与交付报告的写法；通道机制与取值门不复写。常驻面上已有的那一条冲突时点句见本节「最近先例（早问面）」与 §2 十五。

- **库外勘察（早问面）**：`库外 = B 类：改动面 = thincoder-core/prompts/subagent-base.md ∥ docs/core/requirements/ENGINEERING-MODE-V2.md §13.29；外部断言 = 零`（两句都是纪律陈述，不断言任何外部系统的版本、接口或行为）。声明源两处各以同一把尺查 `发现问题当轮上抛` ∥ `FR51` ∥ `notify_parent` → 各 0 命中（本席本轮实跑）。

### 十一、修复轮处置（§3 轮次 2 的逐条）

第 2 轮改动面 = §1「实施席上抛两条」① 的第四处落点 + §2 自身被判出的书写面缺陷；不新开语义，凡新语义（第四处）都出自 §1 已裁定并在批内处置的那条。

| # | 处置 | 落在哪 |
|---|---|---|
| 8 ∥ N6（🔵）§2 四·补 残量条与同尺读数对不上 | Fixed | 四·补 整节重写：清扫族改成**被换掉的原句特征串**、一行一族，目标写成「各 0 行」；`needs the design's semantics changed` 移出族外并写明理由；不再转抄任何绝对计数 |
| N1（🟡）需求面 §4 两句并列不一致 | 上抛 | 第九节第三条；本席按「争议仍是停点」设计，需求档不动 |
| N2（🟡）`## Advance & stop`「a disputed design meaning」 | Not an issue | 那是「该改成什么有分歧」的争议，§1「更正」段的表格裁它仍是停点；第四节与 AC-8 都把「一字未变」写成判据 |
| N3（🟡）§2 五「实量 554」 | Fixed | 五 第二列删掉数字，只按 `docs/core/standards/CODE-TIER.md` §2.1 判设计时线，行数不写进过程记录（§2.2），收口线归收口面（§2.3「中间不判」） |
| N5（🔵）§2 七「既有用例无一断言这两句」 | Fixed | 改写成带尺的读数：`test/` 全部代码档扫三个串各 0 命中，命令与结果进 §5 |
| N7（🔵）AC-3「逐行比对相等」 | Fixed | 判据说清两件事：抹掉符号后句子本体逐行相等 + 各自符号形态未换形 |
| N8（🔵）§2 二 引 `ADVISOR-CONVERGENCE.md`「Deferred 表示有理由的暂不修。」 | Not an issue | 该句在本轮逐字核对过，存在于 `docs/core/design/ADVISOR-CONVERGENCE.md`；引文与盘上一致，且同档「各处措辞不得互相矛盾，须同改」正是本批四处同改的依据 |
| N9（🔵）§2 四·补 × 五 末段同一说明 | Fixed | 门的判域与「本席自量」的说明只留五 末段一处；四·补 只讲清扫族 |
| #7 ∥ N4（🟡）§1「第 12 行」 | 上抛（不改） | §1 不是本席的笔，见第九节第一条 |
| §1「实施席上抛两条」① 第四处落点 | Fixed | 三 表第四行 + 第四处逐字块；四 同向边界；AC-8；七 单测断言面 |

### 十二、修复轮处置（§3 轮次 4 的逐条）





第 4 轮改动面 = §2 的需求面引文与验收（按盘上冻结现状重写）、提示词面第四处落点写进表、计数从验收面退出。不开新语义：每条处置都出自 §1「改路线：判据代替清单」与「需求层已冻结」，或 §3 轮次 4 点名的书写面缺陷。各轮处置表只记该轮判出的条目。

| # | 处置 | 落在哪 |
|---|---|---|
| 1（🔴）一 #4 ∥ AC-7 ∥ AC-11 引的那句「成立才停、五者之一」盘上已不存在 | Fixed | 一 #4 改引 `docs/core/requirements/PORTABILITY.md` §4「推进交互」的「停下来的判据」条逐字；AC-5 ∥ AC-7 ∥ AC-11 的定位改该条，AC-7 改判两类各归其类，AC-11 逐字对盘（「只有两类事停下」∥「两类都不成立就推进」） |
| 2（🔴）十二 留着已作废的第四条落点路线，与三·补 互反 | Fixed | 整块重写为本节；该路线不再留字 |
| 3（🟡）AC-6 写「按 §2 四·补 的四族」而该表已多族 | Fixed | AC-6 改「按 §2 四·补 的族表逐族」——不带数字，表加族不必改验收 |
| 4（🟡）三 要求删的收尾句 `One extra round costs far less than shipping the wrong build` 无人验 | Fixed | AC-8 加该串不得出现；四·补 该串独立成族并写明归零点；七 单测断言面同补 |
| 5（🟡）三·补 ③ 的 `the run stops only when one of them holds` 把四条当全部停点，与需求层「要用户才能定的事」一类（含设计争议）相反 | Fixed | 三·补 ③ 该条改「a step advances unless something stops it, and a stop names the reason it rests on」——只讲「停要指名理由」，不声明清单是全集，也不补第五条；理由写进同节说明 |
| 6（🟡）五 在设计阶段判了收口线 | Fixed | 五 第二列删收口线判定，改按 `docs/core/standards/CODE-TIER.md` §2.1 判设计时线、§2.3「中间不判」把收口线留给收口面 |
| 7（🔵）`docs/core/design/ENGINEERING-MODE-V2.md` §3.1「在册五句」 | Not an issue | 那数是「由谁点火」那组绝对句的清单，数目与所列句子同句出现，改一句即同改一处，不构成 `D3` 的同步面；本批改路线的对象是停点清单的计数（它在需求层、提示词面、设计档各有一处副本）。要让它彻底不再漂移，得把 §3.1 的取样式写法换成结构化判据——那是另一件事，入 Leads |
| 8（🔵）`persona-engineering.md` 的 `The one stop shape` 是第三处计数 | Fixed | 三·补 ③ 加第三行，改成 `The stop a go-ahead can carry`；AC-9 ∥ 四·补 ∥ 七 同补该串 |
| §1「实施席上抛两条」① 第四处落点（`## Advance & stop` 例外句） | Fixed（设计面） | 三·补 ③ 第四行点名逐字改后形；盘上仍读旧句（见本节下一段实读），实施轮落，否则 AC-8 必红 |

**需求层已成冻结态的核**：本席本轮实读两档，与验收引的逐字相符——`docs/core/requirements/PORTABILITY.md` §4 的判据条读「只有两类事停下」并含排除句「需要改设计语义」不在其内；`docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ 收口条三处都读「停止判据见」并指向 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。故 §2 不再引任何旧句。

**集成面读数**：内置 `grep` 扫 `test/` 下全部档，探针串 `legal case` ∥ `design's semantics` ∥ `Deferred carries` 读回无命中——没有一条既有用例断言这几句，改句不会让谁变红。

**改路线之后要成立的一件事**：再增删一个停点形状，只动两处——需求层那条判据（清单与判据同句，一次改完）与提示词的清单（无数字可跟）。判据是结构，计数从规则面退场。评审席可按此判。

**设计档已改 ⇒ 变更要回评审**：本席本批改过 `docs/core/design/ENGINEERING-MODE-V2.md` 四处（过审后读过的字节），按本批④条走——设计改了，变更回评审，批继续，不换批、不挂账；回评审的时机由主 agent 定。

### 十三、修复轮处置（§3 轮次 5 的逐条）

第 5 轮改动面 = §2 的需求面引文（按盘上冻结现状重写）、设计档族表与验收的旧计数串、单测定位锚；不开新语义，全部出自 §1「评审 #13 的四条」或同族的书写面清扫。各轮处置表只记该轮判出的条目，读的是 §2 现行文本与第六节的判据。

| # | 处置 | 落在哪 |
|---|---|---|
| 1（🔴）`三·补 ①②` 仍在指导主 agent 写冻结前的旧文 | Fixed | 三·补 ① 的引文换成盘上「停下来的判据（是判据，不是清单）」条逐字；② 的四行改后逐字按盘重写（含 `docs/core/requirements/ENGINEERING-MODE-V2.md` 三处路径的反引号）；两段都注明「笔：主 agent，已落且已冻结」 |
| 2（🟡）`AC-10` 与族表扫的死串，盘上真旧写法不是它们 | Fixed | 四·补 设计档族并入 `仍停四形` 一族，三个从未落盘的串（`仍停五形` ∥ `五形之一` ∥ `停手五形`）清掉；AC-10 与七 的单测断言面同改，并写明「写回它即判红」 |
| 3（🟡）`§1` 指令行过期 | 不适用 | §1 不是本席的笔，主 agent 已在本轮改掉（§1「评审 #13」的 🟡3 自陈）；§2 无对应改动 |
| 4（🔵）单测档的定位锚会先报一次红 | Fixed | 七 新增「定位锚随新题改」一条：点名盘上定位串，指定实施轮换成新标题 `Any of these stop shapes sends the run back to the user` |
| 清扫：`停手条件` 旧措辞 | Fixed | AC-5 ∥ AC-12 两处判据说「读到停手条件指向」，与盘上「停止判据见」不符——同一缺陷族的第三、四处；改后判据要求读到「停止判据见」并把判据指向该处 |

**需求层冻结态的核（本轮实读）**

- `docs/core/requirements/PORTABILITY.md` §4 读「停下来的判据（是判据，不是清单）」与「停止判据见本节「停下来的判据」条」。
- `docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ 收口条三处都读「停止判据见」并指向 `docs/core/requirements/PORTABILITY.md` §4「推进交互」。
- 故 §2 不再引任何旧句。

**设计档计数退场的核（本轮实读）**

- 四处（详述节清单 ∥ 两态末条 ∥ 边界句 ∥ §3.1 验收面）均已是无数字写法；`仍停四形` 一族读 0 行。
- 「判据在 `docs/core/requirements/PORTABILITY.md` §4」与「本档不复述其内容」两句仍在，AC-10 据此判。

**提示词面五处（本席实读，2026-11-19 02:37）**

- 清单标题 ∥「唯一要理由的一侧」条 ∥ `The stop a go-ahead can carry` 条：已是 §2 三·补 ③ 的改后形。
- 停点 (i) 只留「修不了」；`## Advance & stop` 例外句已是「当批走完」那一整句。

- 这五处不是本席的笔（`D1`：提示词 = eng-coder），三·补 ③ 与 §2 三 只把逐字定死。

### 十四、设计变更轮处置（§1「开当批设计变更轮」）

本轮改动面 = §1 该节的三件事，逐条出自那张表；不开新语义。

| # | §1 的位置 | 处置 |
|---|---|---|
| 1 | `persona-engineering.md` `## Advance & stop` 例外句 | 逐字定死在 §2 三「第四处改后原文」：原句后补一句 `Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on.`，补在「carries on from there.」与「It does not move to another batch」之间。验收读法见 AC-8，机器面见第七节 |
| 2 | §2 十 库外勘察 | 改成「查 §2 四·补 族表里的每个名字」——计数退出，族表加行不必回改此处 |
| 3 | §2 十一 N3（旧处置表） | 该行随其轮次对象作废：设计阶段不判收口线，§2 五 第二列只按 `docs/core/standards/CODE-TIER.md` §2.1 判设计时线，收口线归收口面（§2.3「中间不判」） |

**笔的口径与 `D1` 相左，报上不自行裁**：§1 该节写「三件事，全在设计席的笔域」。第 2、3 件是 §2，确在本席笔内；第 1 件在提示词面，而 `D1` 与 §2 三·补 ③ 都写「提示词 = eng-coder」，本席不改提示词文件，只把逐字定死。

**本轮未动**：需求层（自「需求层已冻结」起不动）、设计档 `docs/core/design/ENGINEERING-MODE-V2.md`（四处计数已退场）。

**评审不点火**：改完回评审是本批④条的后果，何时点火由主 agent 定；本席只交付文本与读法。

### 十五、本轮处置（§1「评审 #18 的未关项」四条 + 早问条款逐字）

改动面 = §2 三处（第九节的过期结论、第三节的三问答复、第七节的比对基准）+ 本节两组逐字草案。不开新语义：四条出自 §1「本轮设计席一并处理（评审 #18 的未关项）」，两组草案出自 §1「裁定：早问条款进需求档」。

| # | §1 的位置 | 处置 | 落在哪 |
|---|---|---|---|
| 1 | §2 九 的「未决语义题」过期——「甲」已裁 | Fixed | 九 最后一条改成 `[上抛·知会]`：zero-writes 句只管「评审通过 → 实施开始」，设计变更回评审、新 token 绑新字节，两句窗口不重叠，不构成相反结论；两处逐字未改 |
| 2 | 新句是机制断言，补三问答复并指 `design/ENGINEERING-MODE-V2.md` E6 | Fixed | 三 末尾新增「三问答复（token 续签那句是机制断言，不带新机制）」：`existing:` `docs/core/design/ENGINEERING-MODE-V2.md`「E6 评审凭证」· 名 = `designToken` · 用者 = eng-coder spawn，并把 E6 那句逐字引出 |
| 3 | 集成差量的比对基准点名 `test/RTM.md` | Fixed | 七 新增「比对基准 = `test/RTM.md`」一条：零行判的是 RTM 的故事索引表与用例表、`test/integration/**`，不是「没跑测试」；并引 RTM 自陈「批次单元测试不进入本表」 |
| 4 | §3 里两个不同评审共用「轮次 7」 | Fixed（口径，不改 §3） | 本节下一段：按盘上现状记口径，冻结的评审记录不返工 |

**§3「轮次 7」的口径（按盘上现状，不改已冻结记录）**：§3「轮次 7（评审子代理）」的三条 🟡 与四条 🔵 全是单测档断言面（`(v)` 缺 `m` 旗 ∥ 消息形态 ∥ 行形依赖），并带 `VERDICT: pass`——那是 code 轨评审的记录。

本批设计轨的评审是 §3 的其余各轮。两个评审共用同一编号是轮次计数所致，记录照原样留；读 §3 时按内容归属判轨，不按编号。

**落笔状态（本席本轮实读，两处各一行）**

**① `docs/core/requirements/ENGINEERING-MODE-V2.md` §13 新增 13.29（FR51）——已由主 agent 落笔，本席本轮实读在场。** 盘上逐字与下列草稿一致；`grep` 该档 `13\.29` 命中节标题行，`doc_search` 同题亦命中同一节。故这一处不再是待落。

```text
### 13.29 发现问题当轮上抛（FR51）

子代理读到与盘上不符、与本批裁定相反、或两条规则互相矛盾的东西，当轮发 `notify_parent`，不攒到交付报告。交付报告不把没问过的问题写成结论；已问未决的照旧标记后列出，被跳过的部分照实报成未做。

问题在读到它的那一轮就有答案；攒到交付时，设计已按错误前提写完、评审已跑过一轮，代价是整轮返工。
```

第二段是 why，按 §1 四条的第 3 条写，落在机制上而不带本批的批号与条数——需求档只写当前的因果，不写某一批的经历（`D8`）。

**② 提示词面新增句——仍在盘外，`eng-coder` 的笔。** 本席本轮实跑：`thincoder-core/prompts/subagent-base.md` 内 `Raise it the round you read it` ∥ `never saved for the delivery report` 均零命中。逐字如下：**一条、两行**——该节是列表项，且该档按行判长，故第一行带 `- ` 起、第二行以两空格续行，与相邻各条同形：

```text
- **Raise it the round you read it**: a contradiction against the disk, against a ruling this batch made, or between two rules goes up through `notify_parent` in that same round — never saved for the delivery report.
  A question nobody asked is not written into the report as a conclusion; what is still awaiting an answer heads `[上抛·待裁]`, and a part left undone is reported as not done.
```

第二行定死三件事，缺一即与既有纪律相抵：

- **没问过的问题不写成结论**——13.29 的第二句；
- **已问未决的项带 `[上抛·待裁]` 进场**——同节 `**Markers in your report**`「items awaiting the parent's decision (including an ask left unanswered when you finish) head with `[上抛·待裁]`」；
- **没答上而跳过的部分报成未做**——`thincoder-core/prompts/knowledge/upstream-protocol.md`「No reply by the time you finish ⇒ skip that part and report it as not done.」

第一行只写时点，不碰报告写法；两件事分开写，故「当轮上抛」不把已问未决的项也读成不许进场。

**落点锚（本席本轮实读，不是推断）**

`## Upstream channel — subagents and their parent` 这个节标题的实体在 `thincoder-core/prompts/knowledge/upstream-protocol.md`——那是按需读取的知识面，不是常驻面。

常驻面是 `thincoder-core/prompts/subagent-base.md` 的 `## You and the parent agent (subagent-only)` 节（slot 声明 `consumers:[all subagent roles]`，每个子代理都读），插入点是这一条之后：

> **Send decision-grade questions**: the answer changes your next step and the materials cannot supply it ⇒ send `notify_parent` (`ask`) at once —

**为什么落在常驻面、不在知识面**：早问是每个子代理都要照做的纪律，而知识面只在被查询时才进上下文。常驻面本来就有同类的一条，新句是它的延伸，不是另起一条纪律：

- 既有那条：`thincoder-core/prompts/subagent-base.md`「**The conflict class is sent at once**: two requirements in conflict ⇒ send an `ask` right away」——「冲突时当轮问」已经写在常驻面。
- 新句的作用：把同一个时点补到另外两个触发面（与盘上不符 ∥ 与本批裁定相反），故挨着它落、排在它之后，读作同一条的延伸。
- `upstream-protocol.md` 本轮不改：通道机制（ask/note、队列门、投递时点）与它自己那条冲突时点句照旧只由它承担。

§1 写的「`persona-engineering.md` 向上通道那段」与盘上不符（该档 `Upstream channel` ∥ `notify_parent` 零命中），落笔时以 `subagent-base.md` 为准。

**需求层冻结与本次新增的关系**：§1「需求层已冻结」冻的是停点那句（不再改措辞），不是禁止任何新增；13.29 由用户本轮裁「进需求档」而开，落笔在主 agent，故不破那条冻结。

### 十六、修复轮处置（§3 轮次 11 的逐条）

第 11 轮改动面 = §2 十五 的落点锚与落笔状态、覆盖条目、机读清单、验收与断言面、勘察行。不开新语义：每条处置出自 §1「裁定：早问条款进需求档」、本席本轮实读的盘面，或 §3 轮次 11 点名的书写面缺陷。

| # | 处置 | 落在哪 |
|---|---|---|
| 1（🔴）§2 十五 把整个「向上通道」只记在 `subagent-base.md`，与 `knowledge/upstream-protocol.md` 的 `## Upstream channel — subagents and their parent` 对不上 | Fixed | 十五「落点锚」重写：节标题的实体在 `thincoder-core/prompts/knowledge/upstream-protocol.md`（按需读取的知识面）；常驻面是 `thincoder-core/prompts/subagent-base.md` 的 `## You and the parent agent (subagent-only)`，插入点是其 `**Send decision-grade questions**` 条之后；并写明为什么落在常驻面、知识面本轮不改 |
| 2（🔴）13.29 与提示词面那句无验收、无断言（六 停在 AC-12，七 只覆盖 `Deferred` 面） | Fixed | 六 新增 AC-13（需求档 13.29 成文与形态）∥ AC-14（提示词面同落一句、位置在常驻面、知识面不重复）；七 单测断言面同补这两处 |
| 3（🟡）十五「待落」整块把两处都写成未落，而 13.29 已在盘 | Fixed | 十五 该块改成两行落笔状态：13.29 已由主 agent 落笔、本席本轮实读在场；提示词面那句仍在盘外（本席实跑两串零命中），逐字与插入点照旧定死 |
| 4（🟡）一 覆盖条目无早问条款一行 | Fixed | 一 新增第 6 行（`§1「裁定：早问条款进需求档」`，引 13.29 盘上逐字），段落补第 6 条的笔与状态 |
| 5（🟡）十 的先例与勘察只覆盖 `Deferred` 一面 | Fixed | 十 补三行：早问面的最近先例（常驻面 ∥ 知识面分工的现成形）、库内勘察读数（三处只写通道机制、不写何时上抛）、库外读数（B 类 + 声明源两处各 0 命中） |
| 6（🟡）五 机读清单漏 `subagent-base.md`，而同段又用「两行 `.md`」计数 | Fixed | 五 清单加 `thincoder-core/prompts/subagent-base.md` 一行；同段「两行 `.md`」改成「清单里的 `.md` 各行」——计数从判据里退出 |
| 7（🟡）七 的探针串只覆盖 `Deferred` 面 | Fixed | 七「集成差量」的探针串加 `notify_parent` ∥ `发现问题当轮上抛` ∥ `13.29`，读数本轮实跑写在同条与本节读数表 |
| 8（🟡）§1 那句「`#14`、`#16`、`#17` 三次」只描述了 `#16` | 上抛 | §1 不是本席的笔，见九 末条 |

**本轮实读（命令 + 结果；数只进本节，不进设计面）**

| 读数 | 命令 | 结果 |
|---|---|---|
| 需求档 13.29 在场 | `grep` `13\.29`（`docs/core/requirements/ENGINEERING-MODE-V2.md`） | 命中节标题 `### 13.29 发现问题当轮上抛（FR51）`；`doc_search` 同题命中同一节 |
| 提示词面那句不在盘 | `node` 读 `thincoder-core/prompts/subagent-base.md`，判 `Raise it the round` ∥ `never saved for the delivery report` | 两串均 false——待落属实 |
| 集成面探针（新面） | 内置 `grep`，域 `test/` 全部档，串 `notify_parent` ∥ `发现问题当轮上抛` ∥ `13.29` | 各 0 命中 |
| 声明源（新面） | `node` 逐档扫 `../.thincoder` ∥ `../thincoder.com`，串 `发现问题当轮上抛` ∥ `FR51` ∥ `notify_parent` | 两仓各 0 命中 |

**笔的边界（同 §2 十四）**：提示词面那句是 eng-coder 的笔（`D1`「Prompts / implementation code | eng-coder」），本席只把逐字与插入点定死；它落笔前 AC-14 不成立，这是待落，不是缺陷。

**评审不点火**：改完回评审是本批④条的后果，何时点火由主 agent 定。

### 十七、修复轮处置（§3 轮次 12 的逐条 + 主 agent 本轮裁定）

改动面 = §2 一 #6 的引文、§2 七 的断言面、§2 十 的勘察行、§2 十五 的两处、AC-13 ∥ AC-14，以及本节。不新开语义：需求层 13.29 的改动由主 agent 本轮回话裁下并已落盘，本席只按盘上现状重写引用与验收。

节号说明：主 agent 回话里称「§2 二十」，本档 §2 的现行末节是十六，故本节落为十七。

| # | 处置 | 落在哪 |
|---|---|---|
| 1（🔴）§2 十五 ② 的第二行「only asked and settled」与同节 `**Markers in your report**`、知识面 `No reply by the time you finish ⇒ skip that part and report it as not done.` 相抵 | Fixed（提示词面逐字）+ 已由主 agent 裁需求层 | 十五 ② 逐字块重写：删「只写已经问过、已经解决的事」这一形，第二行改成三条并列——没问过的问题不写成结论 ∥ 已问未决的带 `[上抛·待裁]` 进场 ∥ 跳过的部分报成未做，每条指向它的既有实体；需求层同一处本席当轮上抛，主 agent 把 13.29 改成三句并落盘，本席本轮实读在场（见下「需求层现状」） |
| 2（🟡）§2 十「没有一处写「什么时候该上抛」」与 `AGENT-LOOP-UPSTREAM.md` §4 相抵 | Fixed | 十 早问面勘察行重写：既有成文分两半——通道机制，与取值门（引 §4「射程与门」逐字「只有答案改变下一步且材料中查不到时才 ask」）；13.29 补的是时点与交付报告的写法，通道机制与取值门不复写 |
| 3（🟡）§2 十五 的 `D2` 理由没算上同文件既有的 `**The conflict class is sent at once**` | Fixed | 十五「为什么落在常驻面」重写：该条已把「冲突时当轮问」写在常驻面，新句是它的延伸、排在它之后；不再拿「两处成文」当理由 |
| 4（🟡）§1「三次」与同节「`#14` 撤销不计」相抵 | 已由主 agent 改 | §1 不是本席的笔；主 agent 本轮回话「§1 的「三次」我已经删了」，本席不再处理，也不复述旧句 |
| 5（🟡）13.29 第三个触发面（两条规则互相矛盾）无指认实体 | Not an issue（本批有两处可指认实体，见下） | 触发面保留。实体一：`## Advance & stop` 的 zero-writes 句 × 同节例外句——§3 轮次 9 第 1 条记为相抵、§5 响应表 #1 登记为待裁，后由用户「甲」裁闭合。实体二：停点 (i)「需改设计语义」× 用户裁定「当批做」——§1「更正：停点 (i) 必须一并改」逐字记两处结论相反 |
| 6（🔵）AC-14 用「同一句读不到于 `upstream-protocol.md`」判，判的是串的缺席，不是「规则没被复写」 | Fixed | AC-14 重写：读常驻面两处（新条 + `**Markers in your report**`）并读知识面那两处原样在场；不再拿「同一句读不到」当判据 |
| 7（🔵）§2 十五 ② 的逐字块无列表符号，与插入点所在的列表不同形 | Fixed | 十五 ② 改成 `- ` 起的一条 + 两空格续行，并写明该节是列表、该档按行判长 |
| 需求层 13.29 措辞 | 已由主 agent 改并落盘 | `§2 一 #6`、`§2 十五 ①`、AC-13、§2 七 断言面同轮对齐到盘上现状 |

**需求层现状（本席本轮实读，`docs/core/requirements/ENGINEERING-MODE-V2.md` §13.29）**：

```text
子代理读到与盘上不符、与本批裁定相反、或两条规则互相矛盾的东西，当轮发 `notify_parent`，不攒到交付报告。交付报告不把没问过的问题写成结论；已问未决的照旧标记后列出，被跳过的部分照实报成未做。
```

三句各有既有实体，故提示词面一条两行与它一一对上：

- 「不把没问过的问题写成结论」↔ 15 ② 第二行的第一分句；
- 「已问未决的照旧标记后列出」↔ 同节 `**Markers in your report**` 的 `[上抛·待裁]`；
- 「被跳过的部分照实报成未做」↔ 知识面 `No reply by the time you finish ⇒ skip that part and report it as not done.`

**提示词面仍是 `eng-coder` 的笔**：本席只把逐字与插入点定死。它落笔前 AC-14 不成立，这是待落，不是缺陷；实施轮落笔后单测档的对应断言（§2 七）才有失败侧可证。

**评审不点火**：改完回评审是本批④条的后果，何时点火由主 agent 定。

### 十八、修复轮处置（本轮自读校核；§3 轮次 13 无结论表）

本轮改动面 = §2 十三 ∥ §2 十四 两处已失效的盘面读数，外加本节。两处都随实施轮落笔而变假，删的是失效句，不开新语义。

| # | 事实 | 盘上读数 | 处置 |
|---|---|---|---|
| 1 | §2 十三「仍差一句：例外句里还没有 token 续签那句」 | 该句已在盘：`thincoder-core/prompts/persona-engineering.md` 的 `The exception: a finding that changes what the thing means` 整行含 `a fresh design token is issued for the bytes it read` | Fixed：该条已删 |
| 2 | §2 十四「故本轮结束时那句仍在盘外——实施轮落笔前 AC-8 不成立」 | 同上一行，已在盘 | Fixed：该分句已删 |

**本轮实读（命令 + 结果；数只进本节，不进设计面）**

| 读数 | 命令 | 结果 |
|---|---|---|
| 停点清单三处已无计数写法 | `grep` `Any of these stop shapes` ∥ `The stop shapes are the only side` ∥ `The stop a go-ahead can carry`（`thincoder-core/prompts/persona-engineering.md`） | 三串各命中，在 `## Firing-rights boundary` 节内 |
| 例外句含 token 续签 | 同档 `grep` `The exception: a finding that changes what the thing means` | 命中整行，含 `a fresh design token is issued for the bytes it read` |
| 需求层 13.29 在盘 | `grep` `13\.29`（`docs/core/requirements/ENGINEERING-MODE-V2.md`） | 命中 `### 13.29 发现问题当轮上抛（FR51）`，正文与 why 两段在场 |
| 需求层三处已指过去 | 同档 `grep` `停止判据见` | 命中三行，均指 `docs/core/requirements/PORTABILITY.md` §4「推进交互」 |
| 需求层判据条 | `grep` `只有两类事停下`（`docs/core/requirements/PORTABILITY.md`） | 命中，含两类名单与排除句「需要改设计语义」不在其内 |

**`[上抛·待裁]` AC-14 当前不成立，笔不在本席**

`grep` `Raise it the round you read it` 在 `thincoder-core/prompts/**` 零命中；同一把尺在 `docs/batches/2026-11-19-deferred-single-case.test.mjs` 查 `Raise it the round` ∥ `subagent-base` ∥ `AC-14` 亦零命中。

即 §2 十五 ② 定死的那一条仍在盘外，单测档也没长出对应断言，而 §5 状态行已读「实施完成」。故 AC-14 与 §2 七 的断言面都还是待落。

本席不改这两处：提示词面与单测档按 `D1` 都是 eng-coder 的笔，本席只把逐字与插入点定死（§2 十五）。请主 agent 派实施席补落，或裁撤该条。

评审不点火：改完回评审是本批④条的后果，何时点火由主 agent 定。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/requirements/PORTABILITY.md` §4「停止才是需要理由的那一侧」的「评审红项不可修或需改设计语义」∥ §2 五 清单只两档 ∥ §2 六 AC-6「提示词面各零命中」 |
    | 2 | 🟡 | New | §2 无「最近先例」行；先例 = 批 `2026-11-11-superseded-close` §2 E13「`Deferred` 只剩「需用户裁定 ∥ 需改设计语义」两种」 |
    | 3 | 🟡 | New | §2 无勘察证据行；提示词面要求「Nothing found ⇒ say so: state「已查无」explicitly.」 |
    | 4 | 🟡 | New | §2 五 清单无 `docs/batches/2026-11-19-deferred-single-case.test.mjs` 行，而 §2 七 点名该档；`CODE_EXTS` = `.mjs/.cjs/.js` |
    | 5 | 🟡 | New | §2 三「open a design-change round inside the batch」无三问答复；既有名 = `DOC-DISCIPLINE.md`「走设计变更」∥ `ENGINEERING-MODE-V2.md`「设计变更影响在途任务时」 |
    | 6 | 🟡 | New | §2 三 保留句「Everything else is fixed in this round」与新增「open a design-change round inside the batch」并存；`## Review convergence (firing / adjudication / rounds)` 节 `round` 一词两指 |
    | 7 | 🟡 | New | §1「落点（D11 扫描结果）」表把 `normal-delivery-collaboration.md` 的落点写成「第 12 行」 |
    | 8 | 🔵 | New | §2 四·补「前者 3 处」；实读 4 处（提示词面 2 + 本批档 2） |
    | 9 | 🔵 | New | §2 五 同句并存「只收 `.mjs/.cjs/.js`」与「越 500 设计时线」；不拆理由「与本批一句文字改动不同轮」 |
    | 10 | 🔵 | New | §2 七 只点名单测档与判读标准，未给 `node --test <该档>` 形 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `PORTABILITY.md` §4 现读「评审红项修不了」+「「需要改设计语义」不在此列」；§2 五 清单为本批单测档补了一行 |
    | 2 | 🟡 | Fixed | §2 十「最近先例」：`2026-11-11-superseded-close` §2 E13 |
    | 3 | 🟡 | Fixed | §2 十「库内勘察」∥「库外勘察」两行 |
    | 4 | 🟡 | Fixed | §2 五 第三行 `docs/batches/2026-11-19-deferred-single-case.test.mjs` |
    | 5 | 🟡 | Fixed | §2 三「三问答复」：`existing:` + 名 = `a design change` |
    | 6 | 🟡 | Fixed | §2 三 新句「is not a deferral」，全句不冠 `round` |
    | 7 | 🟡 | Unfixed | §1「落点（D11 扫描结果）」仍写「第 12 行」 |
    | 8 | 🔵 | Unfixed | §2 四·补「本批档 2 行」；同尺实读 3 行 |
    | 9 | 🔵 | Fixed | §2 五 末段已分开「门的判域」与「本席自量」 |
    | 10 | 🔵 | Fixed | §2 七「跑法（仓根执行）：`node --test docs/batches/2026-11-19-deferred-single-case.test.mjs`」 |
    | N1 | 🟡 | New | §2 一 第 4 条「四者之一成立才停」× `PORTABILITY.md` §4「范围改变、设计争议、实施偏离或用户叫停时停止」 |
    | N2 | 🟡 | New | `persona-engineering.md` `## Advance & stop`「a disputed design meaning」 |
    | N3 | 🟡 | New | §2 五「`countContentLines` 实量 554」× `CODE-TIER.md` §2.2「行数不写进过程记录」 |
    | N4 | 🟡 | New | §1「落点（D11 扫描结果）」的「第 12 行」格 |
    | N5 | 🔵 | New | §2 七「既有用例无一断言这两句」 |
    | N6 | 🔵 | New | §2 四·补「本批档 2 行」 |
    | N7 | 🔵 | New | AC-3「两档的这块逐行比对相等」 |
    | N8 | 🔵 | New | §2 二 引「Deferred 表示有理由的暂不修。」 |
    | N9 | 🔵 | New | §2 四·补 × §2 五 末段同一说明 |
    VERDICT: pass
    计数：🔴 1 · 🟡 10 · 🔵 8 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `PORTABILITY.md` §4「停止才是需要理由的那一侧」 reads 「五者之一成立才停」 + 「「需要改设计语义」不在此列」 |
    | 2 | 🟡 | Fixed | §2 十「最近先例」: `2026-11-11-superseded-close` §2 E13 |
    | 3 | 🟡 | Fixed | §2 十「库内勘察」∥「库外勘察」 |
    | 4 | 🟡 | Fixed | §2 五 third row `docs/batches/2026-11-19-deferred-single-case.test.mjs` |
    | 5 | 🟡 | Fixed | §2 三「三问答复（这个名字的最近先例）：`existing:`」 |
    | 6 | 🟡 | Fixed | §2 三「`round` 一词只留给评审轮次」+「is not a deferral」 |
    | 7 ∥ N4 | 🟡 | Fixed on disk, stale in §2 | §1 落点表 now reads 「`Review discipline` 节 `Deferred` 条」; §2 九 still asks for it → finding 2 |
    | 8 ∥ N6 | 🔵 | Fixed | §2 四·补 rewritten as four families with 「各 0 行」 |
    | 9 | 🔵 | Fixed | §2 五 末段 separates 门的判域 from 本席自量 |
    | 10 | 🔵 | Fixed | §2 七「跑法（仓根执行）：`node --test docs/batches/2026-11-19-deferred-single-case.test.mjs`」 |
    | N1 | 🟡 | Fixed on disk, escalation stale | `PORTABILITY.md` §4 both bullets now name **设计争议** → finding 2 |
    | N2 | 🟡 | Accepted | `persona-engineering.md` still carries 「a user-called stop, a disputed design meaning or a deviation in the implementation still stop the flow where they stand」; AC-8 makes it a criterion |
    | N3 | 🟡 | Fixed (new drift noted) | §2 五 carries no measured number; the 800-side line is now judged at design time → finding 3 |
    | N5 | 🔵 | Fixed | §2 七 now carries the scan reading beside the claim |
    | N7 | 🔵 | Fixed | AC-3 splits sentence equality from bullet shape |
    | N8 | 🔵 | Accepted | `ADVISOR-CONVERGENCE.md` §7 「Deferred 表示有理由的暂不修。」 exists verbatim |
    | N9 | 🔵 | Fixed | 四·补 no longer repeats the gate-domain note |
    | 1 | 🔴 | New | AC-5「一字未变」/ AC-7「为四者之一」× `PORTABILITY.md` §4「五者之一成立才停」 |
    | 2 | 🟡 | New | §2 九「的落点写成「第 12 行」」× §1 落点表「`Review discipline` 节 `Deferred` 条」 |
    | 3 | 🟡 | New | §2 五「`countContentLines` 读盘量，见 §5」× §5 读数表无此行 |
    | 4 | 🟡 | New | `persona-engineering.md`「This holds for every finding, small ones included.」 |
    | 5 | 🟡 | New | `docs/core/design/ENGINEERING-MODE-V2.md`「仍停四形」× `PORTABILITY.md` §4「**设计争议**」 |
    | 6 | 🟡 | New | §1「第 125 行以外的三处「争议」清单不动」 |
    | 7 | 🔵 | New | §2 七「各 0 命中」 |
    | 8 | 🔵 | New | §2 五「拆档要改装配链，与本批的改句不是同一件事」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 14 · 🔵 9 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/requirements/PORTABILITY.md` §4 「停下来的判据（是判据，不是清单）」+「只有两类事停下」vs §2 一 #4「五者之一成立才停」/ AC-7「都在五项之一」/ AC-11「停手只有两类」 |
    | 2 | 🔴 | New | §2 十二「**裁定：补。** 四处落点见 §2 三·补：提示词清单标题 Four→Five、尾补 (v)」vs §2 三·补「(v) 不补」+ §2 十三「按 `D8` 删除」 |
    | 3 | 🟡 | New | AC-6「按 §2 四·补 的四族」vs §2 四·补 提示词面六族 |
    | 4 | 🟡 | New | §2 三「**收尾那句一并删**」vs AC-8「同节不再出现 `stop and tell the user` 与 `That is new scope`」 |
    | 5 | 🟡 | New | §2 三·补 ③「the run stops only when one of them holds」vs `PORTABILITY.md` §4「**要用户才能定的事**（用户叫停 · 设计争议 · 范围变化）」 |
    | 6 | 🟡 | New | §2 五「未越 800 收口线」vs `CODE-TIER.md` §2.3「或让两条线在同一时点都判，都是漂移」 |
    | 7 | 🔵 | New | `docs/core/design/ENGINEERING-MODE-V2.md` §3.1「在册五句」 |
    | 8 | 🔵 | New | `persona-engineering.md`「**The one stop shape**: the approval itself saying to hold」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 5（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 三·补 ①「「停止才是需要理由的那一侧」一条，判据与清单各写一次」/「停手只有两类」vs `docs/core/requirements/PORTABILITY.md` §4「停下来的判据（是判据，不是清单）」+「停止判据见本节「停下来的判据」条」; §2 十二「故 §2 不再引任何旧句。」 |
    | 2 | 🟡 | New | AC-10「读不到 `仍停五形` ∥ `五形之一` ∥ `停手五形` ∥ `停手四形`」vs §3 轮次 3「`docs/core/design/ENGINEERING-MODE-V2.md`「仍停四形」」 |
    | 3 | 🟡 | New | §1「§2 十二 仍留着「补 (v)」「Four→Five」「E8 四处」」vs §2 十二「整块重写为本节；该路线不再留字」 |
    | 4 | 🔵 | New | 单测档「l.includes('Four shapes still stop the run')」vs §2 三·补 ③「Any of these stop shapes sends the run back to the user」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 1 · 未标 0


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 5-1 | 🔴 | Fixed | §2 三·补 ① 「**停下来的判据（是判据，不是清单）**：只有两类事停下」 + ② 「停止判据见本节「停下来的判据」条。」 — matches `PORTABILITY.md` §4 and the three `ENGINEERING-MODE-V2.md` places |
    | 5-2 | 🟡 | Fixed | AC-10 「读不到 `仍停四形`」; §2 四·补 「`仍停四形` | 设计档 | 0 行」; disk reads 「· 仍停的形状 ·」 |
    | 5-3 | 🟡 | Fixed | §1 「§2 十二 | 已由轮次 4 重写为处理表 | **本行作废，不动**」 |
    | 5-4 | 🔵 | Fixed | §2 七 「定位锚随新题改」 names `Four shapes still stop the run` and the replacement title |
    | 1 | 🟡 | New | §2 十 「各以 `grep` 查 §2 四·补 那四族名字 → 已查无」 vs §2 四·补's ten-row table |
    | 2 | 🟡 | New | §1 「§2 十三 自读 | 声称已删、实际未删 | 重写」 vs §2 「### 十三、修复轮处置（§3 轮次 5 的逐条）」 |
    | 3 | 🟡 | New | §2 十三 「上一轮的处置表随其对象作废（`D8`），不逐条留字。」 vs §2 十一 ∥ 十二 表仍在场，十一 仍留「越 500、未越 800」的结论 |
    VERDICT: pass
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0

### 轮次 7（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `persona-engineering.md` `## Advance & stop`：「This holds for every finding, small ones included.」∥ 例外句「that is a design change, made in this batch」 |
| 2 | 🟡 | New | 单测档 AC-9：「!/^\s*- \(v\)/.test(flat)」缺 `m` 旗，节内任何 `- (v)` 恒判绿 |
| 3 | 🟡 | New | §5 交付摘要「三处落点按 §2 三 逐字落地」+ 决策披露 #2「未改，上抛待裁」∥ 盘上例外句已是新形 |
| 4 | 🔵 | New | 单测档 AC-3：「/^ {2}\S/.test(personaFirst)」挡不住「续行改嵌套列表项」 |
| 5 | 🔵 | New | 单测档 AC-6 用例标题「各族在提示词面各 0 行」而体内断设计档「仍停四形」 |
| 6 | 🔵 | New | 单测档：「assert.ok(/^ {2}\S/.test(personaFirst), { message: … })」与本档其余字符串消息不同形 |
| 7 | 🔵 | New | 单测档第三族：要求同行「is not a deferral」，折行即红 |
VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 4 · 未标 0


### 轮次 8（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §1「开当批设计变更轮」「三件事，全在设计席的笔域」× §1「裁定：甲」「要落的一处（eng-coder 的笔）」× §2 十四「笔的口径与 `D1` 相左」 |
    | 2 | 🟡 | New | §2 九「仍是未决的语义题」× §1「甲的含义：zero-writes 那句一字不改」 |
    | 3 | 🟡 | New | §1「早问条款（对设计席与实施席都生效）」× §2 一 覆盖条目 × `ENGINEERING-MODE-V2.md` §5.3「需要长期存在的规则必须进入需求或设计文档」 |
    | 4 | 🟡 | New | §2 三 第四处「a fresh design token is issued for the bytes it read」× §2 三「三问答复…名 = `a design change`」 |
    | 5 | 🔵 | New | §2 七「集成差量 = 零行」（probe over `test/`; `test/RTM.md` never named） |
    | 6 | 🔵 | New | §2 五「越过 500 设计时线，处置 = 不拆」（no measure named; conclusions spot-checked 558 ∥ 112 ∥ 217） |
    | 7 | 🔵 | New | §3「### 轮次 7（评审子代理）」carries unit-test findings and `VERDICT: pass`, while §1 schedules round 7 as this design review |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 3 · 未标 0

### 轮次 9（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `## Advance & stop`「This holds for every finding, small ones included.」∥「Write what needs fixing into the batch record, and change the document after the implementer delivers.」× 例外句「Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on.」（§2 九 `[上抛·待裁]` 已登记，用户未裁） |
| 2 | 🟡 | New | §5「实施轮：§2 三·补 ③ 四处落完 + 单测断言面对齐 §2 七」的「四处改后逐字（`thincoder-core/prompts/persona-engineering.md`）」仍引无 token 那句的例外线；§5 全段无「fresh design token」 |
| 3 | 🔵 | New | 单测档 AC-8 用例只断四句正向；§2 七「且不含 `stop and tell the user` / `That is new scope` / `One extra round costs far less than shipping the wrong build`」实由 AC-6 的 `FAMILIES` 扫描覆盖 |
| 4 | 🔵 | New | 单测档 AC-8「assert.ok(exception.includes(phrase)」只判在场；§2 十四 row 1「补在「carries on from there.」与「It does not move to another batch」之间」无次序断言 |
| 5 | 🔵 | New | 单测档 AC-3「assert.ok(/^ {2}\S/.test(personaFirst)」把续行缩进钉死为恰好两空格 |
| 6 | 🔵 | New | 单测档 `FAMILIES` 的「Five shapes」∥「The five stop shapes」无失败侧（§5 读数自陈「盘史上从未落过，无失败侧可证」） |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 4 · 未标 0

### 轮次 10（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Accepted | §2 九「本轮只在例外句后补 token 续签那一句，不碰 zero-writes 句——补一句不等于解掉这条；评审若再提，仍应上抛主 agent 与用户定。」（明记未修 + 上抛，理由成立；语义属用户裁） |
| 2 | 🟡 | Unfixed | §5「四处改后逐字（`thincoder-core/prompts/persona-engineering.md`）：」块内例外线仍止于「is not carried as a debt.」，无 token 续签那句；§5 全段无「fresh design token」，亦未记本轮两处 AC-8 断言 |
| 3 | 🔵 | Fixed | 单测档 AC-8「assert.ok(!flat.includes(gone), `本节仍出现退役串「${gone}」`);」三条退役串已在用例内判否定 |
| 4 | 🔵 | Fixed | 单测档 AC-8「anchorA >= 0 && tokenAt > anchorA && tokenAt < anchorB,」——次序断言已在场，缺句时 tokenAt = -1 必红 |
| 5 | 🔵 | Unfixed | 单测档 AC-3「assert.ok(/^ {2}\S/.test(personaFirst)」仍把续行缩进钉死为恰好两空格（本轮未主张修，未给理由） |
| 6 | 🔵 | Unfixed | 单测档 `FAMILIES`「'Five shapes',」∥「'The five stop shapes',」仍无失败侧（本轮未主张修，未给理由） |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 4 · 未标 0


### 轮次 11（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 十五「该节的实体在 `thincoder-core/prompts/subagent-base.md`」 × `knowledge/upstream-protocol.md` `## Upstream channel` 「Ask only when both hold」 × `common.md` `## Stop and report` × `AGENT-LOOP-UPSTREAM.md` §4「射程与门」 「只有答案改变下一步且材料中查不到时才 ask」 |
    | 2 | 🔴 | New | §2 十五「改动面 = §2 三处…… + 本节两组逐字草案」 × §2 六 AC-1…AC-12 × §2 七 assertion face (no `13.29` ∥ `notify_parent`) |
    | 3 | 🟡 | New | §2 十五「**待落（笔不在本席，逐字如下，可照抄）**」 × `docs/core/requirements/ENGINEERING-MODE-V2.md` `### 13.29 发现问题当轮上抛（FR51）` present verbatim |
    | 4 | 🟡 | New | §2 一「覆盖条目（台账 #2563 · §1 的已定决定与裁定）」 five rows, none for 早问条款 |
    | 5 | 🟡 | New | §2 十「最近先例」∥「库内勘察」 both scoped to the `Deferred` face |
    | 6 | 🟡 | New | §2 五 list carries `persona-engineering.md` ∥ `normal-delivery-collaboration.md`, omits `subagent-base.md` |
    | 7 | 🟡 | New | §2 七「探针串 = `legal case` ∥ `design's semantics` ∥ `Deferred carries`」 |
    | 8 | 🟡 | New | §1「本批 `#14`、`#16`、`#17` 三次都在交付报告里挂出问题」 — only `#16` described |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 6 · 🔵 0 · 未标 0


### 轮次 12（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 十五 ②「A delivery report carries what was already asked and settled」× `subagent-base.md` `**Markers in your report**`「items awaiting the parent's decision (including an ask left unanswered」× `knowledge/upstream-protocol.md`「No reply by the time you finish ⇒ skip that」× 13.29「交付报告只写已经问过、已经解决的事」 |
    | 2 | 🟡 | New | §2 十 早问面「没有一处写「什么时候该上抛」，故 13.29 是新条、不复写既有条」× `AGENT-LOOP-UPSTREAM.md` §4「射程与门」「只有答案改变下一步且材料中查不到时才 ask」 |
    | 3 | 🟡 | New | §2 十五「两条一样都写就是同一纪律两处成文（`D2`）」× `subagent-base.md`「**The conflict class is sent at once**: two requirements in conflict ⇒ send an `ask` right away」 |
    | 4 | 🟡 | New | §1「早问条款」「本批 `#14`、`#16`、`#17` 三次都在交付报告里挂出问题」× §1「四、修我的错」「`#14` **盘上无可指认实体，是我凭记忆写的，撤销不计。**」 |
    | 5 | 🟡 | New | 13.29「或两条规则互相矛盾的东西」× §1「已落盘可指认的两次（`#16`、`#17`）」 |
    | 6 | 🔵 | New | AC-14「同一句读不到于 `thincoder-core/prompts/knowledge/upstream-protocol.md`」× `upstream-protocol.md`「**A conflicting requirement ⇒ ask at once — weighing produces no new information**」 |
    | 7 | 🔵 | New | §2 十五 ② 逐字块（无列表符号）× 锚点「**Send decision-grade questions**: the answer changes your next step and the materials cannot supply it ⇒ send `notify_parent` (`ask`) at once」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 13（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 14（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 15（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §1「裁定表：第 11 轮评审发现」"AC-14 的相对顺序从句废" ∥ AC-14 "① 排在 `**Send decision-grade questions**` 与 `**The conflict class is sent at once**` 之后" ∥ §2 十五 "插入点是这一条之后：" ∥ §2 七 "且排在 `The conflict class is sent at once` 之后" |
    | 2 | 🟡 | New | §2 十五 "把同一个时点补到另外两个触发面（与盘上不符 ∥ 与本批裁定相反）" ∥ 同节草案 "or between two rules goes up through `notify_parent` in that same round" ∥ `subagent-base.md` "**The conflict class is sent at once**: two requirements in conflict ⇒ send an `ask` right away" |
    | 3 | 🔵 | New | §2 十五 "第一行只写时点，不碰报告写法" ∥ 同节草案 "never saved for the delivery report." |
    | 4 | 🔵 | New | §2 十七 第 6 条 "不再拿「同一句读不到」当判据" ∥ AC-14 "① 的句面不在那里重复" ∥ `upstream-protocol.md` "**A conflicting requirement ⇒ ask at once — weighing produces no new information**" |
    | 5 | 🔵 | New | §1「早问条款」"**交付报告里仍然要写**已经问过、已解决的事" ∥ §1「落点（我定，设计席照此落）」"已问未决的照旧标记后列出，被跳过的部分照实报成未做。" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

**批准依据 = §1「自动推进（整批放行登记）」那条整批放行**（本批 §1 第 13 行）：

> **自动推进**：范围 = 本批（#2563）的批内各步——设计 ∥ 评审 ∥ 实施 ∥ 收口 · 自 2026-11-19 · 用户原话：「把需要改设计语义这条去掉，以后不允许了。」

**用户原话**（2026-11-19 01:01）：「把需要改设计语义这条去掉，以后不允许了。」

这条放行覆盖本批全部步骤，**因此设计通过与实施开始之间不再单独等待一次批准**——放行即批准。

| 批内 | 内容 | 状态 |
|---|---|---|
| ① `Deferred` 的第二合法场合删除 | 两处提示词面逐字改成一合法场合 | 已落盘（`#16` 交付，§5 记录） |
| ② 停点判据代替九处枚举 | 需求层判据条 + 设计档与提示词面四处计数退场 | 已落盘（`#16`） |
| ③ token 续签句 | `persona-engineering.md` 例外句补一句 | 已落盘（`#19`） |

**批外（本批不做）**：FR51 提示词面新增句——经裁定取消，理由见 §1「FR51 提示词面新增句『取消』」。该规则已在 `subagent-base.md` 第 16 行存在，无需新增。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

四处落点按 §2 三 ∥ §2 三·补 ③ 逐字落地：两处 `Deferred` 条换成同一四行块，停点 (i) 只留「修不了」，`## Firing-rights boundary` 三处计数写法退场，`## Advance & stop` 例外句改成当批走完。

| 档 | 改了什么 |
|---|---|
| `thincoder-core/prompts/persona-engineering.md` | `## Review convergence` 的 Adjudication table 条：旧两句 → 新四行块（原两句里的第二种合法场合删除）；`## Firing-rights boundary` 停点 (i) 删「or that need a change of design semantics」，清单标题 ∥「唯一要理由的一侧」条 ∥ `The one stop shape` 条三处改成不带计数的写法；`## Advance & stop` 例外句改成当批走完（收尾句 `One extra round costs far less than shipping the wrong build` 一并删） |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | 「Review discipline」的 `Deferred` 条：同一四行块，句子逐字相同（首行的列表符号按 §2 三 保留：一处两空格续行、一处 `- ` 列表项） |
| `docs/batches/2026-11-19-deferred-single-case.test.mjs` | 本批单测档（§2 五 机读清单第三行点名，与批档同名同目录，收口删）：断言面按 §2 七 逐条对齐，11 例 |

改后逐字（两档同）：

```text
`Deferred` carries exactly one legal case: **it needs the user's decision first**.
A finding that needs the design's semantics changed is not a deferral: it is a design change, made in this batch —
the design is updated, the change goes back through the review, and the batch carries on from there.
It does not move to another batch and is not carried as a debt.
```

### 读数（命令 + 结论；数不进设计面）

| 读数 | 命令 | 结果 |
|---|---|---|
| 单测 | `node --test docs/batches/2026-11-19-deferred-single-case.test.mjs` | 11 例全绿 |
| 清扫族（§2 四·补 十族） | `node` 逐行扫描 `thincoder-core/prompts/**/*.md`（99 档） | 各族 0 行 |
| 失败侧（清扫族能红） | `git show HEAD:<两档>` + 同一把尺 | 八族各 ≥1 行；`Five shapes` ∥ `The five stop shapes` 两族盘史上从未落过，无失败侧可证 |
| 名字族三 `needs the design's semantics changed` | 同上 | 2 行，均为 §2 三 新句本体、且带 `is not a deferral` |
| 设计档族 `仍停四形` | 同一把尺，域 `docs/core/design/ENGINEERING-MODE-V2.md` | 盘上 0 行；HEAD 2 行（故该探针读过红） |
| 文档门 | `doc_check(mode:"gate", docs = 两处提示词档)` | `DOC-CHECK GATE: PASS` |

### 决策披露

| # | 事项 | 处置 | 理由 |
|---|---|---|---|
| 1 | §2 四·补 把名字族三的残量目标写成 0，而 §2 三 明令的新句本身以该词作主语 | 按 §2 三 逐字落文本；单测改核「每次出现都带 `is not a deferral`」，并把冲突原文写进单测注释 | 两条指令不能同时成立。正文是真句子，让位的是判据——不拆探针、不改写新句、不为过检索短句 |
| 2 | `## Advance & stop` 的例外句「a finding that changes what the thing means … stop and tell the user」与本批新块结论相反 | 已改 | 上一轮报「上抛待裁」；本批 §1「实施席上抛两条」① 与 §2 三 第四处把它定为第四处落点，逐字由 §2 定死，与前三处同源同向 |
| 3 | 新块之后的 `It is not a way to silently drop a real defect` 指代 `Deferred`，与前一行 `It does not move…` 的 `It` 同段异指 | 未改 | §2 三「句子的前后文与包住它的项目符号一律不动」；属措辞项 |
| 4 | 越出 file-domain 声明的档：`docs/batches/2026-11-19-deferred-single-case.test.mjs` | 已建 | §2 五 机读清单第三行点名本批单测档 |

### 审计与评审轮次

- **内部探勘审计（explore，只读，1 轮）**：`DIVERGENCE: 1`，唯一一条即上表第 1 项（§2 内部判据互斥，非交付偏离）；AC-1..AC-5 ∥ AC-7 判符合、设计档零漂移、无越清单改动。另指出 AC-3 用例的 `norm` 抹平符号后判不了「符号未动」，已据此加强。
- **内部代码评审（advisor，code 轨，2 轮）**：轮 1 `changes-required`，🔴1 · 🟡1 · 🔵2（例外句 / AC-6 族三 / 指代 / AC-3 用例冗余）；轮 2 `VERDICT: pass`，Fixed 1 · Accepted 3 · New 0。
- **终态：`clean`**——评审已收敛；表内第 1、2 项是上抛项，不由本席自行处置。

### 修复轮次

| 轮 | 触发 | 修了什么 |
|---|---|---|
| 自查轮 | 单测首跑 | 三处断言把 `norm` 抹掉的 `- ` 又写进期望值，一例红 → 改断言 |
| 审计 + 评审轮 | 审计「符号形态判不了」+ 评审 #4 | AC-3 用例加两条符号形态断言（`/^ {2}\S/` ∥ `/^- /`），并已证失败侧为红 |
| 自查轮 | 注释与代码不符 | 单测档头注释原写「核 AC-1..AC-6」，实际不含 AC-5 ∥ AC-7 → 改为并列点名 |
| 实施轮（本轮） | §2 三·补 ③ 四处仍读改前形 | 四处逐字落地（清单标题 ∥ 唯一要理由的一侧 ∥ `The stop a go-ahead can carry` ∥ 例外句），收尾句一并删 |
| 实施轮（本轮） | §2 七 断言面比盘上窄 | 单测档重写：定位锚换成新标题、补设计档 ∥ 需求档 ∥ 清扫族断言，11 例 |
| 评审轮 7 | 单测死断言（`(v)` 缺 `m` 旗）、AC-3 只挡一半、消息形态、行形依赖 | 四处全修：逐行判 `- (v)`、加「不以列表符号起」的否定断言、`assert.ok` 消息改字符串、第三族按段落判；前两处已证失败侧 |

### 落地核对

**落地核对：无**

`docs/core/design/ADVISOR-CONVERGENCE.md` 逐字句「Fixed 表示已落地，Dispatched 表示在途，Not an issue 表示技术反驳，Deferred 表示有理由的暂不修。」改后仍真——理由集收成一条，「有理由的暂不修」照旧成立。本席的笔不碰设计档（`docs/core/design/ENGINEERING-MODE-V2.md` 的四处计数退场是设计席的笔，见 §2 二）。

### 实施轮：§2 三·补 ③ 四处落完 + 单测断言面对齐 §2 七

改动面 = 提示词面四处（§2 三·补 ③ 与 §2 三 第四处逐字定死）+ `docs/batches/2026-11-19-deferred-single-case.test.mjs` 的断言面重写。不开新语义。

四处改后逐字（`thincoder-core/prompts/persona-engineering.md`）：

```text
- **Any of these stop shapes sends the run back to the user**:
- **The stop shapes are the only side that needs a reason**: inside a covered batch a step advances unless something stops it, and a stop names the reason it rests on; with none in force, advancing asks the user for nothing further.
- **The stop a go-ahead can carry**: the go-ahead itself saying to hold ("hold off / design only / not yet") — that is the user's stop, and implementation waits.
> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, that is a design change, made in this batch — the design is updated, the change goes back through the review, and the batch carries on from there. It does not move to another batch, is not a deferral, and is not carried as a debt.
```

停点 (i)–(iv) 四条字面未动，未补 (v)；`## Advance & stop` 的 `a disputed design meaning` 那句一字未动。

**单测档**：定位锚由 `Four shapes still stop the run` 换成新标题，断言面按 §2 七 逐条补齐（两处四行块 ∥ 停点 (i) ∥ 例外句三句 ∥ 停点节三新串与 (i)–(iv) ∥ 设计档 `仍停四形` ∥ 需求层判据条两类 ∥ 需求层三处指向 ∥ §2 四·补 十族零命中），11 例。

**审计与评审（本轮）**

- **内部探勘审计（explore，只读）**：`DIVERGENCE: 0`——四处逐字相符、AC-1..AC-12 盘上均成立、设计档零漂移、无越清单改动；唯一记录缺口（§5 仍是上一轮读数）由本节补写闭合。
- **内部代码评审（advisor，code 轨，1 轮）**：`VERDICT: pass`，🔴 0 · 🟡 3 · 🔵 4（见 §3 轮次 7）。四条 🔵 与第 2 条 🟡（单测 `(v)` 断言缺 `m` 旗、永不判红）当轮修完并证失败侧；第 3 条 🟡（§5 读数与盘上不符）由本节闭合；第 1 条 🟡（`## Advance & stop` 的 zero-writes 规则「This holds for every finding, small ones included.」与本批改成当批走的那条例外句并存）`[上抛·待裁]` 交主 agent——落点逐字由 §2 定死，本席不改语义。
- **终态：`clean`**——无未修的 🔴。

**落地核对：无**（本节四处是本规则的措辞收口，未使任何设计档句子变假；设计档只写「停手清单照需求原义，本档不收窄也不放宽」与「判据在 `docs/core/requirements/PORTABILITY.md` §4，本档不复述其内容」，两处仍真。）

### 实施轮：§2 十四 row 1 —— 例外句补 token 续签 + AC-8 断言面同补

改动面 = 提示词面一句（`## Advance & stop` 例外句，逐字由 §2 三「第四处改后原文」定死）+ 本批单测档 AC-8 用例（§2 七 点名的那句断言，另按 §3 轮次 9 的两条 🔵 补位置断言与三条否定断言）。不开新语义。

**取代声明**：本档 §5「实施轮：§2 三·补 ③ 四处落完 + 单测断言面对齐 §2 七」的「四处改后逐字」块里，例外句那一行是本轮之前的盘面（以 `is not carried as a debt.` 收尾）。例外句以本节所引为准；那一块其余三行本轮未动，仍真。

改后逐字（`thincoder-core/prompts/persona-engineering.md`，一整行、`> ` 前缀不动）：

```text
> **The exception: a finding that changes what the thing means.** If building the approved version would build the wrong thing, that is a design change, made in this batch — the design is updated, the change goes back through the review, and the batch carries on from there. Once that review passes, a fresh design token is issued for the bytes it read, and implementation carries on. It does not move to another batch, is not a deferral, and is not carried as a debt.
```

### 读数（命令 + 结论；数不进设计面）

| 读数 | 命令 | 结果 |
|---|---|---|
| 失败侧（句子落盘之前） | 先落断言、后落句子，`node --test docs/batches/2026-11-19-deferred-single-case.test.mjs` | AC-8 红：`例外句缺「a fresh design token is issued for the bytes it read」` |
| 单测（落盘之后） | 同命令 | 11 例全绿 |
| 位置断言失败侧 | `node` 把同一句逐字挪到收尾之后 ∥ 挪到 `that is a design change` 之前，各判一次 | 两种挪法都 `order: false`、`presence: true`——只判在场的断言两种都放过，新断言两种都判红 |
| 文档门 | `doc_check(mode:"gate", docs = thincoder-core/prompts/persona-engineering.md)` | `DOC-CHECK GATE: PASS` |
| AC-10 复核 | `Select-String` 扫设计档四处与 `仍停四形` | 四处均无数字写法在盘；`仍停四形` 0 行；`仍停的形状` ∥ `本档不复述其内容` 两句仍在 |

### 决策披露

| # | 事项 | 处置 | 理由 |
|---|---|---|---|
| 1 | 越出 file-domain 声明的档：`docs/batches/2026-11-19-deferred-single-case.test.mjs` | 已改 | §2 五 机读清单第三行点名本批单测档 |
| 2 | 上一轮「四处改后逐字」块里例外句与本轮盘面不一致 | 不删原块，本节加「取代声明」 | 那是当轮真实盘面，批档不作废已写的 account；盘面变化由本节点明，不留两版并读 |
| 3 | §2 九 `[上抛·待裁]`（`## Advance & stop` 的 zero-writes 句 × 例外句） | 未改，继续上抛 | 落点逐字由 §2 定死；两句谁让位属设计语义，用户未裁 |

### 审计与评审（本轮）

- **内部探勘审计（explore，只读，1 轮）**：`DIVERGENCE: 0`——例外句与 §2 三 第四处逐字相符、AC-8 四句在场、三条退役串 0 行、本轮改动面只落两档、§2 四·补 十族 0 行；唯一记录缺口（§5 未记本轮）由本节闭合。
- **内部代码评审（advisor，code 轨，2 轮）**：轮 1 `VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 4（§3 轮次 9）；据其中两条 🔵 补了位置断言与三条否定断言，轮 2 `VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 4（§3 轮次 10），两条 🔵 判 Fixed。
- **终态：`clean`**——无未修 🔴；余下 🟡 一条为上抛（用户裁）、一条为本节已闭的记录滞后。

### 响应表（§3 轮次 9 ∥ 轮次 10 的逐条）

| # | Action | Detail |
|---|---|---|
| 1 | Deferred | `## Advance & stop` 的 zero-writes 句与例外句并存，两令相反。这正是本批收窄 `Deferred` 后留下的唯一合法场合——需要用户先裁：§2 九 已登记 `[上抛·待裁]`，落点逐字由 §2 定死，本席不改语义 |
| 2 | Fixed | 本节即处置：本轮落点、两处失败侧读数、例外句改后逐字写进 §5，并以「取代声明」点明上轮那块的例外句是旧盘面 |
| 3 | Fixed | AC-8 用例补三条否定断言（`本节仍出现退役串「${gone}」`），范围按 §2 七 落在该节 |
| 4 | Fixed | AC-8 用例补位置断言（`token 续签那句不在 §2 十四 定死的位置上…`），并已证失败侧为红 |
| 5 | Not an issue | §2 六 AC-3 的判据逐字是「`persona-engineering.md` 首行以两空格续行起」，`/^ {2}\S/` 正是照它写；放宽成 `{2,}` 就不再判 §2 自己那句话 |
| 6 | Not an issue | 两族无失败侧已在 §5 读数写明（`两族盘史上从未落过，无失败侧可证`）；把这段历史写进可运行用例的注释，是把记录搬上产品面，且注释会随盘面变旧 |

### 落地核对

**落地核对：无**

例外句是本规则的措辞收口，未使任何设计档句子变假：设计档只写「停手清单照需求原义，本档不收窄也不放宽」与「判据在 `docs/core/requirements/PORTABILITY.md` §4，本档不复述其内容」，两处仍真。`docs/core/design/ADVISOR-CONVERGENCE.md` 的「Fixed 表示已落地，Dispatched 表示在途，Not an issue 表示技术反驳，Deferred 表示有理由的暂不修。」经本轮改后仍真。

### 修复轮次（本轮）

| 轮 | 触发 | 修了什么 |
|---|---|---|
| 实施轮 | §2 十四 row 1（§1「开当批设计变更轮」第 1 件） | 例外句补 token 续签那句，位置按 §2 十四「补在「carries on from there.」与「It does not move to another batch」之间」 |
| 实施轮 | §2 七 断言面点名该句 | AC-8 断言表补 `a fresh design token is issued for the bytes it read`；先落断言读出失败侧，再落句子 |
| 评审轮 9 → 10 | 🔵 两条（只判在场判不了位置 ∥ 否定面由他例承担） | AC-8 用例补位置断言 + 三条否定断言，各证失败侧 |

## §6 验证与收口（父代理）

## 交付核对

| # | 批内条目 | 落点 | 状态 |
|---|---|---|---|
| 1 | `Deferred` 第二合法场合删除 | `persona-engineering.md` · `knowledge/normal-delivery-collaboration.md` | ✅ 已落盘，实读确认 |
| 2 | 停点判据代替九处枚举 | `PORTABILITY.md` §4 判据条 + 末条指向 · `ENGINEERING-MODE-V2.md` §8.2/§13.14 | ✅ 已落盘 |
| 3 | 设计档四处计数退场 | `ENGINEERING-MODE-V2.md`（设计档） | ✅ 已落盘 |
| 4 | 提示词面四处计数退场 | `persona-engineering.md` `## Firing-rights boundary` 三处 + 清单标题 | ✅ 已落盘 |
| 5 | token 续签句 | `persona-engineering.md` 例外句（`#19` 交付） | ✅ 已落盘 |
| 6 | FR51 提示词面新增句 | —— | ❌ **取消**，理由见下 |

## FR51 取消的依据

`grep 'conflict class is sent at once' thincoder-core/prompts/subagent-base.md` →

```
:16: - **The conflict class is sent at once**: two requirements in conflict ⇒ send an `ask` right away — weighing produces no new information, picking a side settles what the user has not settled, and a round parked to the final report has already been done on the wrong premise.
```

**FR51 要新增的那句，就是第 16 行已有的内容。** 用户裁定「提示词修改要做减法，不做加法」——本批提示词面因此**净改动为零新增**。

第 9、11、12 三轮的 🔴 与 🟡 全部出自这一句（与 `**Markers in your report**` 相抵、与既有冲突条重复、触发面计数对不上、AC-14 相对顺序过宽）。**取消它，这些发现一并消失。**

## 读数

| 读数 | 命令 | 结果 |
|---|---|---|
| `Deferred` 单合法场合 | `grep 'Deferred. carries exactly' thincoder-core/prompts` | 两处命中，均 `exactly one legal case` |
| FR51 是否已在盘 | `grep 'conflict class is sent at once' subagent-base.md` | 第 16 行命中，内容即 FR51 |
| 单测 | `node --test docs/batches/2026-11-19-deferred-single-case.test.mjs` | `#19` 轮 11/11 全绿（§5 记录） |
| doc_check | 本轮 §1/§4/§6 三次落盘 | 均 `DOC-CHECK GATE: PASS` |

## 落地核对

**无**。本批落点均为删除或改写既有句，未使任何设计档句子失真。

## doc-check gate

本轮改动全部为批档内 §1/§4/§6 与需求档 13.29 的改写，`DOC-CHECK GATE` 逐次 `PASS`。

## 单测档删除

`docs/batches/2026-11-19-deferred-single-case.test.mjs` 按规则收口删（与批档同名同目录）。

## 本批新债

**本批无新债。**

## 未做 / 未验证

- `subagent-base.md` 本批**零写入**——不是遗漏，是裁定取消
- 13.29 保留在需求档，作为对这一既有规则的陈述；措辞已改准，与第 16 行不冲突

## 收口结论

本批交付目标为**删除**：`Deferred` 去掉第二合法场合、九处枚举换成一条判据、四处计数退场。**全部落盘可指认。** 提示词面新增项经裁定取消，规则已在盘上。
