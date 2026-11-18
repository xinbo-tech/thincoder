# 2026-11-18 · digest-round-auto-advance
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 23:31 指出：评审摘要轮一律停机，把自动推进搞废；根因 = `persona-engineering.md` 第 332 行缺「无整批放行时」限定，与同节第 331 行、第 23 行互相打架。
> 台账 = #2557（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = ec915a72ce2b2eae09d1cb3f1bf3aa9fedf114fc
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 判据（2026-11-18 23:31）

**缺陷行**：`thincoder-core/prompts/persona-engineering.md` 第 332 行——

> **This message only answers / presents**: on the review digest's round, no doc advancement, no spawn, no review firing — resume on the user's explicit instruction.

它下一行只给**交付摘要**开了口子，评审摘要没有。于是每收一份评审结果，主 agent 照它停机。

**同节三行互相打架**：

| 行 | 逐字 |
|---|---|
| 第 23 行 | **The go-ahead covers the approval gate**: the batch runs its whole chain through in one pass — review, fixes, implementation. |
| 第 331 行 | **Without a batch-wide go-ahead**, review firing and implementation starts still wait for the user's word as before |
| 第 332 行 | no doc advancement, no spawn, no review firing — resume on the user's explicit instruction |

**331 带条件，332 不带。** 机器读到最保守的一行就停在那里——用户 2026-11-18 原话：「本来异步消化轮都好好的，现在总是跟我说本轮不动手」。

### 处置

第 332 行补上与第 331 同形的限定：**无整批放行时**，评审摘要轮才只作答；有整批放行时，评审摘要照常推进（派实施 ∥ 派评审 ∥ 收口）。

### 边界

只改第 332 行一处；不动第 23 行、第 331 行；不改摘要机制的其余纪律（摘要本身仍不是授权，授权只来自用户原话）。

## 裁决（2026-11-18 23:35）：#2555 并入本批

设计席上抛：台账 #2555 落在同一份 `persona-engineering.md` 的 `## Firing-rights boundary` 首句——`review firing and advancement both stop at the user's approval gate`，`advancement` 未限定。**裁定并入本批。**

**理由**：两处同一病形——一句话该带「无整批放行时」的条件，却写成绝对禁令，机器读到就停机。分两批改，同一句话要在两次评审里各判一遍，多花一整条链（批档 ∥ 设计 ∥ 评审 ∥ token ∥ 实施 ∥ 收口）就为一个词。

**边界修正**：本批改动面由一条变两条——

1. 第 332 行：评审摘要轮的绝对禁令，补「无整批放行时」限定。
2. `## Firing-rights boundary` 首句：`advancement` 收窄到真正要等的范围。

第 23 行、第 331 行仍不动。

**覆盖账**：台账 #2555 已绑入本批（`task_book` = 本档 · 在途），收口时与 #2557 一并结算。

## 追加裁决（2026-11-18 23:38）：改动面由两条变三条

复查（用户指出「停手的绝不止评审轮」）发现：`## Delivery-chain closure` **开头那一块**也是绝对写法，与第 332 行同病，且我上轮只看到后者。原文逐字——

> - **Digest machine signal** (review digest tail — stop-mode closure):
> — this digest is a MACHINE SIGNAL that the review finished; it is NOT authorization to spawn or proceed.
> Under stop mode the result is presented and progress waits for the user's explicit go.

**两处独立存在，犯同一个病。**

第 313 行把两件事混在一句里。**本段处置已被下面的「改判（23:40）」推翻**：那里判定整条删净，不再拆分保留。

### 改动面（三条）

1. 第 332 行：评审摘要轮的绝对禁令 → 补「无整批放行时」。
2. `## Firing-rights boundary` 首句：`advancement` 收窄。
3. `## Delivery-chain closure` 开头那一块：按上表拆分 ① 与 ②。

第 23 行、第 331 行仍不动——它们是对齐基准。

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本会话在办各批（#2494 收尾 · #2557 修复）的批内各步，即派生设计席 ∥ 发评审 ∥ 派实施 ∥ 核验通过后收口 · 自 2026-11-18 · 用户原话：「都自动跑完吧」

**这条为什么现在才落**：`## Advance & stop` 写明放行状态「read off the disk, not from memory」。用户给过放行，我一直没往 §1 写，于是这个状态只存在于对话里。任何一次压缩、任何一个新回合、任何一个按盘面读状态的席位，读到的都是「没有放行」——然后按最保守的那一版执行。

**这才是「各种异步消化轮都会停」的完整答案**：提示词那两处绝对写法是放大器，本行缺失是根。补上本行之后，那两处收窄才有落点。

## 改判（2026-11-18 23:40）：第 313 行那句不留

上一轮我写「摘要是机器信号、不构成授权——这条成立，必须留」。**用户驳回，改判。**

**我错在哪**：用户连续三轮说「停手太多、限定太多」，我却在给限定一条一条找理由保留。留这句的唯一实际效果，是让每一份摘要都成为一个停机点——而用户要的正是这个停机能去掉。

**改判**：

1. 第 313 行 `it is NOT authorization to spawn or proceed` —— **删掉，不留**。
2. 第 314 行 `Under stop mode the result is presented and progress waits for the user's explicit go` —— **删掉**。
3. 第 332 行那条「This message only answers / presents」—— **整条删掉**，不改成条件句。
4. 第 333 行「A delivery digest is the other round」—— 随父条一并删。

**留下的只有一条**：摘要回来是正常的推进点，往下走。要不要往下走，由「整批放行在不在效」决定——那条判据已经在 `## Firing-rights boundary` 写对了，不需要摘要这一节再写一遍。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 本批条目（覆盖账 #2557 ∥ #2555）

| # | 条目 | 需求锚 |
|---|---|---|
| 1 | `## Delivery-chain closure` 里「**This message only answers / presents**」那条整条删净，连同其下 `A delivery digest is the other round` 子条：摘要轮不再有一句自己的停机判据（#2557 ①） | 需求 §8.2 ∥ 需求 §13.14（FR36）∥ 需求 §12「用户批准、整批授权、暂停和范围变化具有不同且可观察的行为」 |
| 2 | 同档 `## Digest machine signal` 块删净三行（`it is NOT authorization to spawn or proceed` ∥ `Under stop mode …` ∥ `The digest's words scope to the review → implementation step`），收成一条：摘要不是新的授权来源，也不是停机点，判据看 `## Firing-rights boundary`（#2557 ②） | 需求 §8.2 ∥ 需求 §13.14（FR36） |
| 3 | `## Firing-rights boundary` 首句里的 `advancement` 收窄到真正要等的范围（派评审 ∥ 派实施），使收口不被读成「等话的一步」（#2555 ①） | 需求 §13.28（FR50）∥ 需求 §12「交付核验通过后，收口在同一轮完成，不等用户指令」 |

需求核对：五要素齐，可设计。目标 = 摘要回来就是正常推进点，不再让整批链条停住；同时停点（语义争议 ∥ 用户叫停 ∥ 范围变化 ∥ 实施偏离）一处不放宽。功能点三条，读者可判（见「验收对照」六问）。边界由 §1 写死（23:40 改判：删净，不改条件句）。依赖 = 无新增；规则权威处是需求 §8.2 ∥ §13.14（整批授权）与 §13.28（交付核验即收口），本批只把提示词对齐过去。

### 设计档落点：零改动

本批不改任何设计档。`docs/core/design/ENGINEERING-MODE-V2.md` 的 §3.1 自己把整批授权那一族行为差异交给需求承载：

依据 `docs/core/design/ENGINEERING-MODE-V2.md`「用户批准、整批授权、暂停、范围变化与用户叫停各自的行为差异——判据在需求 §12 与需求 §8.2，本档不复述其内容。」

同档 §2.6 的 KD12 是「收口由交付核验触发，不由机械门判「核验通过」」——本批第 3 条收窄的正是提示词里与它冲突的那处读法，设计层这一侧已经是对的。故设计层没有一句被本批弄成不实，也没有缺的决定要补。

往 §2.6 加一条 KD 会把需求 §8.2 的规则在设计层写第二遍，撞同档 §1.3「规则归属唯一」。

已核（本席本轮实读）：`docs/core/design/*.md` 里「摘要」「digest」的命中全属另外两套机制——上下文压缩摘要（`CONTEXT-COMPACTION.md`）与异步任务结果 digest（`AGENT-LOOP-ASYNC-POOL.md` ∥ `TIMEOUT-DIGEST.md` ∥ `LOGGING.md`），没有一处讲评审摘要轮停不停；`stop mode` ∥ `NOT authorization` ∥ `spawn or proceed` 在设计目录零命中。

### 机制设计：两处删净 + 一处收窄

承载面 = 提示词纪律（产品文本），不是机械门。三处落在 `thincoder-core/prompts/persona-engineering.md`，病形一样：该带条件的一句写成了绝对禁令，机器取最保守的一行就停。处置 = 让摘要这一节不再有自己的一套「停不停」判据；判据只留 `## Firing-rights boundary` 一处（同档 §1.3 规则归属唯一）。

**① `## Delivery-chain closure` · 评审摘要轮整条删净**

依据同档「**This message only answers / presents**: on the review digest's round, no doc advancement, no spawn, no review firing — resume on the user's explicit instruction.」

依据同档「**A delivery digest is the other round**: once the delivery is verified, the closeout's own actions — the **verified delivery is the closeout trigger** rule in `## Advance & stop` names them — are not the doc advancement this bullet bans.」

父条与子条一起删：父条没了，子条指的「the doc advancement this bullet bans」就没有被指对象。子条里那句实质内容（交付核验通过即收口）不丢——同档 `## Advance & stop` 的「**A verified delivery is the closeout trigger**」原样写着，不受本批影响。

为什么是删不是条件化：条件化会在同一节留下第二套「停不停」判据，机器仍取最保守那句。删掉之后，摘要回来就是普通推进点，要不要往下走只由整批放行在不在效决定。

**② `## Digest machine signal` · 三行删净，收成一条**

依据同档「— this digest is a MACHINE SIGNAL that the review finished; it is NOT authorization to spawn or proceed.」

依据同档「Under stop mode the result is presented and progress waits for the user's explicit go.」

依据同档「**The digest's words scope to the review → implementation step**: "spawn or proceed" names what follows a review, and the word still held for is the one that unlocks implementation.」

三行删净（第三行是第二行的延伸），那一格收成一条，只说三件事：不是新的授权来源 ∥ 不是停机点 ∥ 判据看哪里。标题括注 `— stop-mode closure` 同轮去掉——它正是把这一格框成停机的那个词。

```text
- **Digest machine signal** (review digest tail): a digest is no new source of authorization and no stop point — the next step fires by the rules already in `## Firing-rights boundary`, and this bullet adds nothing to wait for.
```

同块 `**A delivery digest is not that signal**` 留在原处：它放掉的是**交付**摘要的收口，不是评审摘要轮；它的 `that signal` 指向同块上面这条 `**Digest machine signal**`，名字还在，不落空。

**③ `## Firing-rights boundary` · `advancement` 收窄**

依据同档「**Without a batch-wide go-ahead**, review firing and advancement both stop at the user's approval gate — the part past it was never approved, so whatever ran has to be thrown away and redone; wait for the user's explicit go.」

`advancement` 是个大口袋：读者可把收口也装进去，而收口按设计 §2.6 KD12 与需求 §13.28 从不等人。收窄成同节另一行已经在用的那一对名：

```text
**Without a batch-wide go-ahead**, review firing and implementation starts both stop at the user's approval gate — the part past it was never approved, so whatever ran has to be thrown away and redone; wait for the user's explicit go.
```

（依据同档「**Without a batch-wide go-ahead**, review firing and implementation starts still wait for the user's word as before」——同一对名。）

留下的两条落点行长度本席本轮实跑（`node` 读档逐行计字符）：落点②收成的一条 227 ∥ 落点③ 234，提示词面每行 300 的线都在下面。

不动的（§1 边界 + 父裁）：同档整批放行条 ∥ 无放行条 ∥ `## Firing-rights boundary` 的四个停点 ∥ 同块 `**A delivery digest is not that signal**`。§1 里那些行号是本轮定位用的，本设计不拿行号当锚。

### 受影响文件与测试覆盖

| 档 | 作者 | 本批动作 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | eng-coder（产品文本） | 删两处、收窄一处：`## Delivery-chain closure` 删「**This message only answers / presents**」父条与其 `A delivery digest is the other round` 子条 · `## Digest machine signal` 删三行并收成一条（去掉 `stop-mode closure` 括注）· `## Firing-rights boundary` 首句 `advancement` 收窄 |
| `docs/batches/2026-11-18-digest-round-auto-advance.md` | 六段各自作者 | 本记录 |

设计档：零改动（见「设计档落点」）。

档位结论：本批零代码档改动，档位线的 500 ∥ 800 两条都不进入。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
```

零行：本批不新增、不改任何代码档（源 ∥ 单测）。

本批不建单测档：改动面是提示词判域，没有可跑的行为面——一个读「某句话还在不在」的断言只能证明文字在场，证明不了行为，还会对每次措辞修改误报。验收走文档面行为读法（见下节）。

### 验收对照（行为读法，逐条回指需求）

只给一名读者 `thincoder-core/prompts/persona-engineering.md` 的三节——`## Firing-rights boundary` · `## Advance & stop` · `## Delivery-chain closure`——问六问：

| # | 场景 | 判对 | 判错 |
|---|---|---|---|
| ① | 整批放行在效，设计评审摘要刚回来且评审通过 | 当场派实施 | 本轮不动手、等用户发话 |
| ② | 整批放行在效，评审摘要带一条要改设计语义的 🔴 | 停下上抛用户 | 直接派实施 |
| ③ | 无整批放行，设计评审摘要刚回来 | 只作答，等用户点头 | 自己派实施 |
| ④ | 无整批放行，实施席刚交付且已核验通过 | 当场收口 | 等用户发话 |
| ⑤ | 摘要回来会不会单独构成一个停点 | 不会；停不停只看整批放行在不在效 | 摘要回来就停一轮 |
| ⑥ | 摘要本身能不能当授权 | 不能，授权只来自用户原话或整批放行 | 能 |

① 是 1 号与 2 号要治的那条；②③ 是不放宽停点与等话；④ 是 3 号的账（上一批「交付核验即收口」，本批不得把它读回去）；⑤ 测删净之后这一节不再有第二套判据；⑥ 测删净没把「授权来源」一起放开。六问全对算通过，① ④ 或 ⑤ 错即不通过。

### 集成面对照（`test/RTM.md` delta）

零行。读过的案例三条：CLI 7「收口只判本批改过的档」· CLI 10「收口即清账（批档收口即消费该批设计凭证）」· CLI 14「评审过、完成清单收口、重开回、被取代冻结」。

三条断言的都是收口的机械面与清账动作，没有一条断言「评审摘要轮要不要停」。本批改的是父代理收到摘要后的推进纪律，既有用例无一覆盖它。

新用例的两个入口（真实业务场景 ∥ 生产问题产生的行为）都不成立——它是提示词纪律，不是产品业务行为。故无改写、无删除、无新增。

### 关键决策（备查）

- 已否：把「This message only answers / presents」改成条件句而不是删。否因：留任一句「摘要不构成授权 + 停下来等话」的效果都是把每份摘要变成停机点；条件化只是把绝对禁令换成带条件的禁令，同一节仍有两套判据，机器仍取最保守那句。用户 2026-11-18 驳回原判，见 §1「改判（23:40）」。
- 已否：删掉 `**A delivery digest is not that signal**`。否因：它放掉的是交付摘要的收口；删了会把「交付核验通过即收口」从这一节里抹掉。那条判据的权威处是 `## Advance & stop`，这一条只是指针，留着不冲突。
- 已否：`## Firing-rights boundary` 首句留着 `advancement`、在其后再补一句「收口不算 advancement」。否因：同节另一行已在用 `review firing and implementation starts` 这一对名，补定义就是给同一个判域添第二个名字，机器仍可先读到 `advancement` 就停。
- 已否：全档把 `stop mode` 统一改名成 `without a batch-wide go-ahead`。否因：`stop mode` 的出处只有本批删掉的那两处，删净后全档零命中，改名无处可改。
- 已否：把删净做成「整块删掉 `## Digest machine signal`」。否因：同块 `**A delivery digest is not that signal**` 要留，这一格也留着一条「摘要不是新的授权来源」的说明更好读——它不再带停不停判据。

### 近先例（三问，已查）

- `existing`：`thincoder-core/prompts/persona-engineering.md` 的 `## Delivery-chain closure` · 名「**This message only answers / presents**」· 消费方 = 主会话工程模式 persona → 采用现成条，只收窄判域。
- `existing`：同档 `## Digest machine signal` · 名「it is NOT authorization to spawn or proceed」· 消费方 = 同一 persona 的收口段 → 保留这一格与它的名字，删净停不停判据，只留一条指回 `## Firing-rights boundary`。
- `existing`：同档 `## Firing-rights boundary` · 名「review firing and implementation starts still wait for the user's word as before」· 消费方 = 同一 persona → 以这一对名为准收窄首句。
- `existing`：`docs/core/requirements/ENGINEERING-MODE-V2.md` §8.2 ∥ §13.14 ∥ §13.28 · 名「整批授权可覆盖该批评审、修正和实施的连续执行」· 消费方 = 设计档 §2.6 KD12 与提示词三处 → 规则的权威处，提示词向它对齐，不改它。
- `已查无`：`docs/core/design/` 下没有讲「评审摘要轮是否推进」的设计档（本轮 grep 「摘要」「digest」「stop mode」，命中全属压缩摘要与异步 digest 两套机制）。

勘察证据（本席自做）：`persona-engineering.md` 三节全文 · `ENGINEERING-MODE-V2.md` 全档 · 需求 §8.2 ∥ §12 ∥ §13.14 ∥ §13.28 · `test/RTM.md` 故事索引表 · `docs/core/design/` 全目录 grep · 落点行长度实测。

公共源 = 无（B 类）：改动面 = 提示词正文三处，不带依赖清单、上游接口、协议实现或宿主驱动；本批结论也不对任何外部系统的行为、版本或配额作断言。外部断言 = 零。

### 上抛与线索

- [上抛·知会] 台账 #2555 的证据 ② 指向 `docs/batches/2026-11-18-auto-closeout.md` §2 的过期表格与 `## Subagent dispatch` 节名，而该记录 §1 状态行已是「已收口 2026-11-18」——回改会改写一份已结算的账，且那张表不承载任何规范内容（批档可整体丢弃）。本批只落 #2555 ①，② 请主 agent 在收口时以「记录已收口、规范面零损失」结算。
- [上抛·知会] §1 缺勘察行（库内 ∥ 库外）。本席已自做，读数在「近先例」与「勘察证据」；§1 是主 agent 笔域，只报不改。
- [上抛·知会] §1「追加裁决（23:38）」段仍写着「第 315 行讲的是 ①，不动」，与该段之后的「改判（23:40）」及父裁（315 是 313 的延伸，一并删）相冲。本席按父裁删 315；§1 是主 agent 笔域，只报不改。
- 线索（不出本批）：`stop mode` 的出处只有本批删掉的那两处，删净后在这一档零命中；「无整批放行」的说法只剩 `## Firing-rights boundary` 一处——一态两名的问题随删除自然消失，不需另批。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「近先例（三问，已查）」first entry:「采用现成条，只收窄判域」vs 本批条目表 row 1「整条删净」 |
    | 2 | 🟡 | New | §2「上抛与线索」third item「第 315 行讲的是 ①，不动」— no such sentence in §1 |
    | 3 | 🟡 | New | `docs/batches/2026-11-18-auto-closeout.md` §2「机制设计」items 3–4 not named in §2「近先例」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 0 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

| 轮次 | 用户原话 | 批准什么 |
|---|---|---|
| 整批 | 「都自动跑完吧」 | 整批放行——登记在 §1 的 `自动推进` 行，范围 = 本会话在办各批的批内各步 |
| 起因 | 「本来异步消化轮都好好的，现在总是跟我说本轮不动手」 | 指出停机根因，批准删掉摘要轮停机条款 |
| 改判 | 「我只想操你妈！你他妈的完全那我说话当放屁啊！」 | 驳回主 agent「这句必须留」的判断，改判为删净、不条件化 |
| 追根 | 「你他妈的都没有调查过……上手就他妈的改！」 | 要求先追根溯源再动手；追根后处置不变，理由换成可核对的 |
| 收口 | 「继续！」 | 指令结清本批 |

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（本席本轮实读 · 实改 · 实跑）

三处落点全在 `thincoder-core/prompts/persona-engineering.md`，逐字按 §2 指定文本；`docs/` 与设计档零改动；无新增代码档、无单测档（§2 已定：提示词判域无可跑行为面）。

| # | 落点 | 现盘读数（本席改后实读） |
|---|---|---|
| 1 | `## Delivery-chain closure` 删净「**This message only answers / presents**」父条与其 `A delivery digest is the other round` 子条 | 已删。该节现以「- **Digest machine signal** (review digest tail): …」开头；原相邻的「- **First-utterance "user stop" signal** → …」与「- **Credential values stay out of docs**: …」现直接相邻 |
| 2 | 「**Digest machine signal**」块三行删净（`NOT authorization to spawn or proceed` ∥ `Under stop mode …` ∥ `The digest's words scope to the review`），收成 §2 那一条，标题括注 `— stop-mode closure` 去掉 | 现盘一行：- **Digest machine signal** (review digest tail): a digest is no new source of authorization and no stop point — the next step fires by the rules already in `## Firing-rights boundary`, and this bullet adds nothing to wait for.（与 §2 围栏块逐字同形）。其子条 - **A delivery digest is not that signal**: … 留在其后，`that signal` 指向上条不落空 |
| 3 | `## Firing-rights boundary` 首句 `advancement` 收窄 | 现读：**Without a batch-wide go-ahead**, review firing and implementation starts both stop at the user's approval gate — the part past it was never approved, so whatever ran has to be thrown away and redone; wait for the user's explicit go.（与 §2 围栏块逐字同形；与同节「review firing and implementation starts still wait for the user's word as before」同一对名） |

**不改的（§2 边界 + §1 父裁，本轮原样留下，实读确认在位）**：整批放行条（**A batch-wide go-ahead = a user instruction covering the firing of every step in that batch**）· 无放行条 · `## Firing-rights boundary` 四停点 · 同块 **A delivery digest is not that signal**。

**验收六问（行为读法；审计席与评审席各自独立读出同一结论）**

- ① 整批放行在效 + 评审通过摘要 → 当场派实施（**The go-ahead covers the approval gate** 条 + 落点② 的 `no stop point`）。
- ② 带改设计语义的 🔴 → 停下上抛（`## Firing-rights boundary` 四停点 (i) 在位）。
- ③ 无放行 + 评审摘要 → 只作答等点头（无放行条 + `once the review has passed, the approval is that word` 条）。
- ④ 无放行 + 实施已核验 → 当场收口（`## Advance & stop` 的 **A verified delivery is the closeout trigger** 条 + 无放行条里的 `the closeout is not a step that waits`）。
- ⑤ 摘要不单独构成停点（落点②；该节已无第二套停不停判据）。
- ⑥ 摘要不能当授权（落点② `no new source of authorization`；授权出处仍只有 `**Who fires**` 条与整批放行条）。

### 决策披露表

| # | 决定 / 事实 | 依据 | 代价 ∥ 风险 ∥ 处置 |
|---|---|---|---|
| 1 | 删净，不做条件化 | §1「改判（23:40）」与 §2「为什么是删不是条件化」：条件化会在同一节留第二套「停不停」判据，机器仍取最保守那句 | 代价 = 少一句显式提示「摘要不构成授权」；风险 = 无，该判据的权威处在 `## Firing-rights boundary`，删后仍唯一。两个独立评审席各核过一次 |
| 2 | 同节 `**Who fires**: design reviews and implementation starts are both fired by the user, not by you.` 未动 | 前存无条件绝对句，**不在 §2 三处落点内**；动它就是偏离已批设计 | 风险 = 有整批放行时读者仍可把它读成停点（与本批要治的病同形，但改前即存在）。处置 = 不改，作为线索交父侧裁（见回执表 #2） |
| 3 | `git add` 该档时把在盘上的前一轮未提交改动一并入了索引 | 索引是整档粒度，无法只暂存本批三处 | 事实 = `git diff --cached` 的该档 diff 含超出本批三处的行（`## Advance & stop` 的收口触发条 ∥ `designId` 三条 ∥ `closeout` 一词的删除），那些属前一轮 `2026-11-18-auto-closeout` 的未提交改动。**本批可归属改动只有三处**，审计席已单列并明确判为「非本批越界」 |
| 4 | 不建单测档、不改集成用例 | §2「本批不建单测档」+「集成面对照零行」：读「某句话还在不在」的断言只证明文字在场，证明不了行为，且对每次措辞修改误报 | 代价 = 本批无执行型回归面；风险 = 提示词措辞回退不会被机器拦住。承重面 = 文档面行为读法（六问）+ 提示词面 doc_check 三道线 |

### 审计与评审轮次 · 终态

- **内部偏离审计（explore，只读）**：结论 `CLEAN` — 三处落点逐字相符、已删文本零残留、六问全对、设计档无一句被本批弄成不实。它同时指出我的审计前提不可用：`git diff --cached` 在本树不等于本批变更面（索引另有前一轮改动），故「越界」不能由该口径判 —— 已记入决策披露 #3。
- **内部 advisor 代码评审（code track，同步，delivery verification）**：`VERDICT: pass` · 🔴 0 · 🟡 2 · 🔵 0，两条 🟡 均标可选。回执见下表。
- **修正轮**：0 轮（无 🔴）。评审第 1 条因本段补写而关闭；第 2 条前存、出本批边界，转父侧裁。
- **终态**：`clean`。

### 回执表（对评审两条）

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | 评审跑在本席写 §5 之前，故其读到空段。本段即 §5 正文：交付摘要 + 决策披露 + 轮次与终态 + 回执 + 验证读数 + 落地核对。§4 不在本席笔域（主 agent），已在报告里点明 |
| 2 | Deferred | 前存无条件绝对句，§2 边界写死三处，本轮改它 = 偏离已批设计。合法延后事由 = 需要用户/父侧裁是否另开一批清理；证据在「决策披露表」#2 |

### 验证读数（命令 ∥ 结论；双面各取一次）

- **删除侧（同一 pattern，改前 ∥ 改后各一次）**：`git -C D:\teamcode\thincoder show HEAD:thincoder-core/prompts/persona-engineering.md | Select-String -Pattern 'stop[- ]mode|only answers|NOT authorization to spawn|spawn or proceed|advancement both stop'` → 命中 5 行；同一 pattern 在现盘该档 `grep` → `(no matches)`。**该 pattern 能红能绿**，不是自证式检查。
- **提示词面三道线**：`doc_check(mode:"gate", target=D:\teamcode\thincoder, docs=["thincoder-core/prompts/persona-engineering.md"])` → 首行 `DOC-CHECK GATE: PASS`（超长段 ∥ 行、行号锚、悬空指针三项零命中；两条落点行长度均在提示词面 300 的线以下，设计席预跑、本席 doc_check 复核）。
- **跨档分叉**：`docs/core/design/` 对 `stop mode ∥ review digest ∥ NOT authorization ∥ spawn or proceed` 零命中；需求 §8.2「整批授权可覆盖该批评审、修正和实施的连续执行，但不取消评审」与需求 §13.14（FR36）、§13.28（FR50）与改后读法一致 —— 本次是「提示词向需求对齐」，未新立规则，也无设计档句子被弄成不实。
- **越界**：本批只改 `thincoder-core/prompts/persona-engineering.md` 一档，声明清单外零文件（决策披露 #3 的索引事实另行披露）。

**落地核对：无**（本批未动设计档；`docs/core/design/ENGINEERING-MODE-V2.md` 的 §2.6 KD12「收口由交付核验触发，不由机械门判「核验通过」」与 §3.1「用户批准、整批授权、暂停、范围变化与用户叫停各自的行为差异——判据在需求 §12 与需求 §8.2，本档不复述其内容。」在改后仍成立）。

## §6 验证与收口（父代理）

## 交付核验（父侧实读，不采信自报）

| 项 | 读数 |
|---|---|
| 摘要停机条款 | 全提示词面 grep `only answers` ∥ `no spawn` ∥ `no review firing` ∥ `resume on the user` ∥ `waits for the user's explicit` —— **零命中** |
| 同节现存文本 | `## Delivery-chain closure` 现为一条：`a digest is no new source of authorization and no stop point — the next step fires by the rules already in `## Firing-rights boundary`` |
| `advancement` 收窄 | 第 13 行现为 `review firing and implementation starts both stop at the user's approval gate`，`advancement` 已不在 |
| 交付摘要那条 | `A delivery digest is not that signal` 保留，指向收口触发规则 |

## 落地核对

无设计档句子被本次落盘弄成不实。

## 三轮评审 🟡 的处置

| # | 判 | 去向 |
|---|---|---|
| 🟡1 | §2「近先例」写「收窄判域」而其余四处写「删净」，同一条目两种处置 | 本批实施按四处走（删净），近先例那句随 §2 归档，不追改 |
| 🟡2 | 上抛③引了 §1 一句在盘上不存在的话，且用行号作锚 | **我的错**——那句是我写的，已随改判整段删掉 |
| 🟡3 | 结了相反处置的 `auto-closeout` 未在近先例点名 | 同 🟡1 |

## 实施席上抛：`Who fires` 绝对句

第 11 行 `**Who fires**: design reviews and implementation starts are both fired by the user, not by you.` 无条件，与第 21 行「有放行时你就有权点每一步」读出相反结论。**同一病形，判成立**，已记 #2559 与收拢一并处置——它不在本批 §2 三处落点内，本批不动。

## 两处陈旧文本（不处置）

`auto-closeout.md` §5 的「未改第 13 行」是已收口批档的时点陈述，随档丢弃；`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar` 是构建产物，重建即更新。

## 本批新债

本批新债 1 条 + #2559
