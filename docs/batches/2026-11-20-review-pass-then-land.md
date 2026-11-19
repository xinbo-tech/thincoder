# 2026-11-20 · review-pass-then-land
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 05:25 裁定：设计评审拿到 token 以后明确优先实施落地，遗留问题收口时处理。。
> 台账 = #2587（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 77aa2fcf979218ce21b78775596e17564b3b3bab
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本批要办的事

设计评审签发 token 之后，工序主线切到实施落地：不再回头改设计档，也不再为遗留项另开评审轮。
评审遗留与评审外新发现，留到 §6 收口统一处置。

- **已定决定**：设计评审拿到 token 以后优先实施落地，遗留问题收口时处理。 · 用户原话：「设计评审拿到token以后明确优先实施落地，遗留问题收口时处理。」 · 时间：2026-11-20 05:25
- **已定决定**：这条写成常驻规则，不按单批口径处置；开新批，落进 `## Review convergence` 与 `## Advance & stop`。 · 用户原话：「写成常驻规则——我在 thincoder 仓开新批，落进 ## Review convergence 与 ## Advance & stop」（选项回执） · 时间：2026-11-20 05:25

## 盘上现状（改前）

`thincoder-core/prompts/persona-engineering.md` 里只有两句管「评审通过之后怎么办」，且都只说「交付之后」：

```text
Record needed fixes in the batch record and change the document after implementation delivery.
After the pass, record any newly wanted fix in the batch record and land it after delivery under the zero-writes rule.
```

两句都没写「落地优先」，也没写遗留问题归到收口。
这两句同属 `## Advance & stop` 与 `## Review convergence` 两节，正是用户点名的两处落点。

## 落点（拟，设计席核后定）

| 面 | 档 | 节 | 要落的应然 |
|---|---|---|---|
| 需求 | `docs/core/requirements/ADVISOR-CONVERGENCE.md` | §2.2 修正与批准时序 | token 签发后主线转实施落地；评审遗留与批外新发现归收口 |
| 设计 | `docs/core/design/ADVISOR-CONVERGENCE.md` | §7 响应表与批准 | 同上一条的判据形表述 |
| 提示词 | `thincoder-core/prompts/persona-engineering.md` | `## Review convergence` | 改写 `After the pass, …` 一句 |
| 提示词 | 同档 | `## Advance & stop` | 改写 `Record needed fixes …` 一句 |

需求侧为什么不是别处：`ADVISOR-CONVERGENCE.md` F7 管「请求用户批准之前」，`ENGINEERING-MODE-V2.md` FR50 管「交付核验即收口」，中间这一段——令牌到手到交付之间该干什么——现行条文里没有。本条补的正是这一段。

## 边界

用户说的只有两件事：落地优先、遗留归收口。
不改评审触发、不改轮次衰减、不改凭证签发与消费、不取消 §3、不取消 §4 批准。
评审遗留项仍然要修、要核，只是不在实施前修。

## 调研与查证

1. 库内 = 已查：`设计评审|评审通过|实施落地|收口` 在 `docs/core/requirements` → 同面条文两条，`ADVISOR-CONVERGENCE.md` F7「评审后先逐条裁决；要求修正的项目必须落地并经核验，然后才能请求用户批准」与 `ENGINEERING-MODE-V2.md`「实施席交付并通过核验后，收口当场执行」；两条之间无条文。
2. 库内 = 已查：`after delivery|after implementation delivery|the pass|review passes` 在 `thincoder-core/prompts` → 同面只有本档两句；`discipline-engineering.md` 零命中，故无第三个落点。
3. 库内 = 已查：`ADVISOR-CONVERGENCE` 设计档标题集 → `§7 响应表与批准` 在场，收 F7 那类判据，故设计面落点可用。
4. 库外 = B 类：改动面 = `thincoder-core/prompts/persona-engineering.md`、`docs/core/requirements/ADVISOR-CONVERGENCE.md`、`docs/core/design/ADVISOR-CONVERGENCE.md`；外部断言 = 零。① 改动面有无外部脸（依赖、锁档、上游 API 调用、协议、浏览器或设备驱动）⇒ 无；② 本批结论有无断言外部系统行为（含否定、版本、发布、配额、上限、第三方行为）⇒ 无。

## 与在途批的关系

同目录另有活会话持有 #2586（`docs/batches/2026-11-20-ledger-upkeep-clause.md`），其 §4、§6 待它自己收，本批不碰那份档。
两批同 board `core`，但不同句、不同节、不同改动面，故另开一行 #2587。

## 需求面已落（主 agent 笔，2026-11-20 05:28）

`docs/core/requirements/ADVISOR-CONVERGENCE.md §2.2 修正与批准时序` 新增一行判据，05:28 时点逐字（此后经 05:38 与 05:41 两节两次改写，现行文字以需求档为准，不得照本块回填）：

```text
| F23 | 设计评审签发凭证后，主线切到实施落地：实施交付之前不再回改设计档，也不再为遗留项另开评审轮。评审遗留与评审之外新发现的项记入批档，收口时一并处置 |
```

表下补一句边界，05:28 时点逐字（「只排工序先后」一句已在 05:41 节删除，现行文字以需求档为准）：

```text
F23 只排工序先后，不降低处置标准：遗留项仍要有归宿、仍要核验，只是不在实施前修。
```

F 号在本档内未占用（本档现有 F1、F4–F22、F32–F37）。F23 与 F7 不冲突：F7 管「请求用户批准之前」，F23 管「凭证签发之后」。

## 给设计席的判据来源

判据 = 上面 F23 两段文字，本档 §1 的落点表与边界为方向。
设计面要回答的是：凭证签发到收口这一段，工序怎么排、遗留项记在哪里、什么算「收口时处置」已完成。
提示词两句的最终文字由设计席给出目标形，实施席落笔；设计席不改提示词、不改需求档、不改本档 §1/§4/§5/§6。

## 自动推进

- **自动推进**：范围 = 本批全部步骤（设计、设计评审及其修正轮、实施派发、实施交付核验、§6 收口、台账结算），用户原话：「自动跑完」 · 起点：2026-11-20 05:30 · 依据：批级一路放行，批内不再逐步请令。

停止条件照旧：评审出 🔴 且修不掉、实施要偏离已批设计、用户喊停、范围越出本批。除此之外本批一路推到收口。

### 2026-11-20 05:38 修正：把「优先」写回「优先」，不写成「禁止」

用户原话：「设计评审拿到token以后明确优先实施落地，遗留问题收口时处理。」

第一版 F23 与设计 §7.2 把这句话写成「实施交付之前不再回改设计档」。评审据此判出与 `docs/core/design/BATCH-RECORD.md` §5.4「实施发现设计不成立时，修代码或走设计变更。」撞车。撞车来自我加的强度，不来自用户原话。用户在本轮指出这一层加戏。

裁定：

- F23 已改写为「设计评审签发凭证后，先做实施落地；评审遗留与评审之外新发现的项记入批档，收口时一并处置」，并在同节补一句「实施落地中撞上设计不成立，仍走设计变更与重评审，不被 F23 排除」。
- 设计 §7.2 同口径改写：删去「不回改设计档」这层禁令，删去「要改设计语义的项进不了第一行：它到收口只能挂行或上报」。
- `BATCH-RECORD.md` §5.4 与 `thincoder-core/prompts/knowledge/tool-subagent.md` 的 `consume-design` 条目照旧生效，不进本批改动面。
- `persona-engineering.md` 的两句现文留到实施轮替换，本轮不动。

### 修轮 1 方向（eng-designer · round=fix）

1–5 号发现的坐标我已逐个读回，全部属实。Suggestion 列是评审建议，设计席执行、我已逐条接受。按号修，回报 `号 → 改动`，带文件路径与逐字原话。

- 1 号：§7.2 首段改写为「先做实施落地」的排序句，不写禁令；删去语义项那句；「不改什么」段补一项「设计变更路径照旧，见 `docs/core/design/BATCH-RECORD.md` §5.4」。
- 2 号：照 §7.1 的「提示词落点。」段式，给 §7.2 补同段，点名 `## Advance & stop` 与 `## Review convergence` 两节。
- 3 号：点明遗留项由谁写在批档哪一段，或引到 `docs/core/design/BATCH-RECORD.md` 承载它的那一节。
- 4 号：§2 删去逐文件内容行读数，留档位结论与可复跑的复核命令。
- 5 号：归宿表首行改成状态判定，不写成动作。

本轮不做：不碰 `## Delivery-chain closure`；不改评审触发与轮次衰减；不改凭证签发与消费；不写 §3–§6；不改 `persona-engineering.md` 现文。

### 2026-11-20 05:41 补齐：遗留项一半是绝对的

用户原话：「我准备接受你的意见！绝对也没什么错！」

前半句「遗留问题收口时处理」本就是绝对的强度，上一版 F23 把它也降成了「优先」，属抹掉用户已说死的部分。裁定分两半写：

- 遗留项一半取绝对：评审遗留与评审之外新发现的项，一律记入批档、收口时处置，不为它们回改设计档、不另开评审轮。F23 已按此改写。
- 主线一半取排序：凭证签发后先做实施落地。
- `docs/core/design/BATCH-RECORD.md` §5.4「实施发现设计不成立时，修代码或走设计变更。」不受本批影响：那不是遗留项，是设计变更路径。需求档同节已补一句点名，设计 §7.2 按此改写。

### 05:47 修轮 2 方向（评审 #4 的 6–10 号，五条已逐条核过坐标，全部成立）

- **6 号（🔴）改设计档侧，不动提示词目标形。** 提示词面有硬约束：档内规则必须自足，不能让读者到别节去取意义。所以 `## Advance & stop` 与 `## Review convergence` 各自都要能独立读出「主线」与「归宿」，重叠是必须的；错在 §7.2 把重叠写成禁令「各带一半、互不复述」，而批档 §2 的验收行只判「逐字等于目标形」，判不出这种自相矛盾。改法：删禁令，改写成每节各自必须独立读出的内容；§2 验收行改按节判「本节自足 + 与另一节同向」。
- **7 号**：§2 受影响文件补 `docs/core/requirements/ADVISOR-CONVERGENCE.md`，验收补一行判它 §2.2 的 F23 与表下说明句同口径。
- **8 号**：§7.2「为什么落地排在评审前」标题换成与正文同一对比较。
- **9 号**：§7.2 现有「评审之外在实施中发现的项由实施席写进 §5」，补齐其余来源——父侧在批准环节读到的由主 agent 记进 §1。
- **10 号**：§7.2 的节名改成全形 `## Review convergence (firing / adjudication / rounds)`。
- **本轮不动**：需求 §2.2 的 F23 文字（用户已裁定的绝对半句）、`thincoder-core/prompts/persona-engineering.md`、`docs/core/design/BATCH-RECORD.md` §5.4、§2 目标形那四行。

### 06:00 用户裁定：走乙（本批改完再收口）

用户原话：「乙」

范围：评审第 3 轮遗留的第 11、12 号两条 🟡，加实施席上抛的 (a)(b) 两处边界，全部在本批内改完，不收口、不挂账。

- **11 号**：设计 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2「提示词落点」段点名该规则的拥有者 `PROMPT-SYSTEM`，并写清两节同属 persona 一槽的读法，使「两节各自自足」不与 `PROMPT-SYSTEM` 的「相同规则只在一个主题或槽位详述」相左。
- **12 号**：批档 §2 验收行把提示词自足的判据指针从 `docs/core/standards/METHODOLOGY.md` §8 改到 `docs/core/requirements/PROMPT-SYSTEM.md` §8 与 `docs/core/design/PROMPT-SYSTEM.md` §10.5。
- **(a)**：提示词目标形补「遗留项」与「设计不成立」的划界。缺口在提示词面：`## Advance & stop` 现第 143–144 行与第 147–148 行之间无划界句，读者分不出两句各管哪一类。设计档 §7.2 第 191 行已有划界，提示词面没有。
- **(b)**：提示词目标形归宿首行补「只动实施面、不碰已评审设计档字节」的限定。设计档 §7.2 第 197 行已有此限定，提示词面缺。

代价已告知用户并被接受：改目标形要重派实施席，凭证绑的是设计档字节，故本批需再走一轮设计评审取新 token，再派 `eng-coder` 落提示词。用户选乙。

本轮不做：不动需求档 F23 文字、不动 `docs/core/design/BATCH-RECORD.md` §5.4、不改评审触发与轮次衰减、不改凭证签发与消费。

- **已定决定**：凭证签发之后才到的遗留项，即使要改设计语义，也压到收口处置，不回头改设计档、不重开评审轮；提示词第 147 行那句管的是签发之前的窗口 · 用户原话：「收口吧！别再灌水了。」 · 时间：2026-11-20 06:03

### 06:03 停止扩面，按盘上现状收口

用户裁定后不再追加修补。评审第 3 轮遗留的 11、12 号与实施席上抛的 (a)(b) 不进本批改动面，处置见 §6。

- 第 144 行 `change no design document for it` 与 F23「不为它们回改设计档、不另开评审轮」保留：用户刚裁的「压到收口」正是这两处写的。
- 第 147 行不改：它是签发之前窗口的规则，与第 144 行不构成反义——两者主语同类但窗口不同，144 是更具体的后位规则。
- 我先前提出的「砍掉自创半句」方案作废，作废理由：用户已选「压到收口」，该半句是这条裁定的落地形，不是自创。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 覆盖

| 条目 | 本批落点 |
|---|---|
| `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F23（凭证签发后主线转落地、遗留归收口） | 设计档 §7.2 给判法；提示词档两节各自自足（`## Advance & stop` ∥ `## Review convergence (firing / adjudication / rounds)`） |

边界照 §1：不碰评审触发、轮次衰减、凭证签发与消费、§3、§4 批准。F7 的「批准前收敛」原样保留。

## 设计档落点

`docs/core/design/ADVISOR-CONVERGENCE.md` 新增 §7.2「凭证签发之后的工序顺序」：

- 起点 = 凭证签发，终点 = 交付核验，之后交 `docs/core/design/ENGINEERING-MODE-V2.md` §2.6 的 KD12 收口；本节不改收口的触发与内容。
- 首段写成排序句：凭证签发后先落地、不为遗留项另开评审轮。遗留项那一半写成绝对：一律记入批档、收口时处置、不为它们回改设计档。不写成「交付之前不回改设计档」这种把整段都禁掉的写法。
- 遗留项记哪一段：来源三处各归各段——评审遗留项在 §3（结算写），批外实施中发现的项由实施席记进 §5，父侧在批准环节读到的项由主 agent 记进 §1；收口在 §6 逐条给归宿。
- 区分点单独成段：遗留项走批档与收口；落地中发现设计不成立不属于遗留项，走 `docs/core/design/BATCH-RECORD.md` §5.4 的设计变更与重评审，两条互不覆盖。
- 「收口时处置」= 三种归宿之一：交付内含修复 ∥ 台账已有一行 ∥ 已带理由上报；三条都写成状态判定，不写成动作。「已在批档里记着」不算归宿。
- 「不改什么」段点名设计变更与重评审路径照旧（`docs/core/design/BATCH-RECORD.md` §5.4）。
- 「提示词落点」段照 §7.1 的段式，点名 `## Advance & stop` 与 `## Review convergence (firing / adjudication / rounds)` 两节，并写明每节自足、两节同向、两节同属 persona 一槽；单源的拥有者点名 `docs/core/requirements/PROMPT-SYSTEM.md` §8 与 `docs/core/design/PROMPT-SYSTEM.md` §10.5、§8.5，写清「一节」那条窄法在此是有意例外及其三条界限。
- 两条落点各带本批补的限定：`## Advance & stop` 的第三行划开「遗留项」与「改设计语义的项」；`## Review convergence` 的归宿行限住「交付前落地」不碰已评审的设计档。

§10 验证、§11 边界各补一句，边界句点名收口归 KD12、批档段用法归 `docs/core/design/BATCH-RECORD.md`。

## 提示词目标形（实施席落笔，逐字）

`thincoder-core/prompts/persona-engineering.md` 两处，每处自足：各自都读出主线与归宿，两处同向、不得互相矛盾。

`## Advance & stop`（排序 + 遗留项绝对 + 划界）：替换现句 `Record needed fixes in the batch record and change the document after implementation delivery.`，换成三行：

```text
Once the design token is issued, implementation landing is the main line; open no review round for a leftover finding.
Record every leftover finding in this batch record, and change no design document for it; closeout gives each one its disposition.
A finding that changes the design's meaning is not a leftover finding: it goes to design change and re-review, not to the closeout.
```

`## Review convergence (firing / adjudication / rounds)`：替换现句 `After the pass, record any newly wanted fix in the batch record and land it after delivery under the zero-writes rule.`，换成两行：

```text
After the pass, landing is the main line: record every newly wanted fix and every item found outside the batch in this batch record, and open no review round for them.
Give each one its disposition at closeout — landed before delivery without touching a reviewed design document, booked on the user's word, or reported with a reason.
```

两处都只写工序与归宿，不写文档名、节号、令牌与 designId。遗留项与设计不成立的划界由 `## Advance & stop` 第三行自己说出；设计变更与重评审的程序仍归同节现句 `If a finding changes the design's meaning, update and re-review the design in this batch.`，零写窗口归同节零写句与 `## Delivery-chain closure`，这些原句都不动。

## 受影响文件

| 档 | 变更 | 档位结论 |
|---|---|---|
| `docs/core/design/ADVISOR-CONVERGENCE.md` | 新增 §7.2；§10、§11 各补一句 | 文档，不在 CODE-TIER 判定对象内（`docs/core/standards/CODE-TIER.md` §1） |
| `docs/core/requirements/ADVISOR-CONVERGENCE.md` | §2.2 的 F23 行与其下说明句（主 agent 笔，已在盘） | 同上；`classifyPath` 判 `doc` |
| `thincoder-core/prompts/persona-engineering.md` | 两节各替换一句（两行、两行） | 同上；`classifyPath` 判 `doc` |

档位结论：改动面三份 `.md`，`classifyPath` 均判 `doc`，不在 CODE-TIER 的码档判定对象内，两条线都不越。读数不进本记录，复核跑法（本席跑过，三行末尾都是 `doc`）：

```bash
node --input-type=module -e "import {classifyPath} from 'file:///D:/teamcode/thincoder/thincoder-core/conventions.mjs'; for (const p of ['docs/core/design/ADVISOR-CONVERGENCE.md','docs/core/requirements/ADVISOR-CONVERGENCE.md','thincoder-core/prompts/persona-engineering.md']) console.log(p, classifyPath(p))"
```

**受影响文件（机读清单）**

本批无码档：改动面三份 `.md`，`classifyPath` 均判 `doc`，故无行。

## 验收对照

| 判据 | 读者怎么判 | 对应需求 |
|---|---|---|
| 设计档 §7.2 在盘且答全：起点终点、遗留项的三处来源各记哪一段、归宿三种、「已在批档里记着不算归宿」、遗留项与设计不成立的区分、提示词两节各自自足、两节同属一槽故不与单源相左 | 评审席读 §7.2 全节，逐条找句；「两节自足与单源不左」段与 `docs/core/requirements/PROMPT-SYSTEM.md` §8 同读 | F23 ∥ 提示词单源 |
| §7.2 与 F7、与 `docs/core/design/BATCH-RECORD.md` §5.4 都不打架 | 同读 §7.2 首段与「不改什么」段、需求 §2.2 的 F7、该档 §5.4 | F23 ∥ F7 |
| 提示词按节判：`## Advance & stop` 一节单独读出主线、归宿与划界；`## Review convergence (firing / adjudication / rounds)` 一节单独读出主线、归宿与其限定；两节同向、无互相矛盾的措辞 | 实施席 §5 逐节读回，每节点名该节自己的句子，两节都读到「落地优先」与「收口给归宿」；再全档检索，这两件事没有第三处复述 | F23 |
| 提示词五行（`## Advance & stop` 三行、`## Review convergence` 两行）不含档名、节号、令牌、designId | 逐字读五行 | 提示词自足（`docs/core/requirements/PROMPT-SYSTEM.md` §8、`docs/core/design/PROMPT-SYSTEM.md` §10.5） |
| 提示词面带两处限定：遗留项与设计不成立的划界（`## Advance & stop` 第三行）；「交付前落地」这一归宿不碰已评审的设计档（`## Review convergence` 归宿行的 `landed` 分句） | 逐字读这两行，与该两个限定逐条对 | F23 |
| 需求档 §2.2 的 F23 与其下说明句同口径，且与设计 §7.2 的排序句一致 | 同读需求 §2.2 的 F23 行、其下那句、设计 §7.2 首段 | F23 |
| 收口归属未改 | 读 §7.2 起点终点段与 KD12 原文 | FR50 ∥ KD12 |

## 关键决策

| # | 决策 | 一句理由 |
|---|---|---|
| KD1 | 落点放 §7.2，不新开大节 | F23 管的就是批准之后的这一段，§7 已收「响应表与批准」，另开一节会把同一段工序拆两处 |
| KD2 | 归宿只认三种，复用现成纪律，不新立第四种 | 「已记档」是过程不是处置；新立一态等于给遗留项发一张免死牌 |
| KD3 | 两句分落两节，每节自足 | 两节各属一个触发场合（推进与停止 ∥ 评审收敛与裁决），读者可能只停在其中一处；故每节都要独立读出主线与归宿，两节措辞同改、不得矛盾 |
| KD4 | 两节同属 persona 一槽，故自足不构成跨槽复述 | 单源按「主题或槽位」计（`docs/core/requirements/PROMPT-SYSTEM.md` §8）：两节同在一个槽档里、装配给同一个读者面；`docs/core/design/PROMPT-SYSTEM.md` §8.5 的「一节」窄法在此是有意例外，收在同槽、同向同改、无第三处复述三条界限里 |

## 单测与集成

- 单测：本批不建 `docs/batches/2026-11-20-review-pass-then-land.test.mjs`——改动面是文档与提示词文本，无可运行行为，判据是逐字读回（`docs/core/design/TESTING.md` 的当前规则）。
- 集成 delta：对 `test/RTM.md` **无改写、无删除、无新增**——提示词文本变化不产生业务可观察变化，设计档 §10 已定此口径。

## 勘察与查证

- 库内 = 已查：`收口` 在 `docs/core/requirements` → `ENGINEERING-MODE-V2.md` §13.28 的 FR50 定收口触发与内容；F23 是它之前新补的一段，两者不重叠。
- 库内 = 已查：`零写|zero-write|冻结` 在 `docs/core/design` → 冻结窗归 `ADVISOR-GUARDS.md` §5，零写窗口的提示词表述在 `persona-engineering.md` 的 `## Advance & stop` 与 `## Delivery-chain closure`；本批不复制冻结规则。
- 库内 = 已查：`机读清单|machineListRowsOf` 在 `thincoder-core/agent-tools` → 清单表形与解析同源，见 `docs/core/design/DOC-CHECK.md` §8.4 对应的 `batch-segment-vocab.mjs`；本批无码档故不落行。
- 已读并引用：`persona-engineering.md` 的 `## Advance & stop`「The design token is bound to the reviewed bytes and an edit makes the next spawn fail.」——§7.2「为什么落地排在改档与另开评审轮之前」的持久理由取此句。
- 已读并引用：同档 `### Debts, ledger upkeep, and the closeout sweep`「Book no ledger row on your own decision: report the debt and the user decides whether it is booked.」——§7.2 归宿表第二行「用户裁定」取此句。
- 数据面：`no claim needs data`——两份档与提示词现文足够判定，无数据读数。
- 库外：B 类，理由见 §1 第 4 条（改动面无外部脸，结论不断言外部系统行为）。

## 上抛项

- `[知会]` spawn 的声明文件清单写作 `D:\teamcode\docs\core\design\ADVISOR-CONVERGENCE.md`，该路径不存在（`D:\teamcode\docs` 不在盘）。本席按批档 §1 落点与项目根 `D:\teamcode\thincoder` 把设计档落在 `D:\teamcode\thincoder\docs\core\design\ADVISOR-CONVERGENCE.md`，只改这一份，无越清单的其他写入。
- `[知会]` 在途台账行 #2586（`docs/batches/2026-11-20-ledger-upkeep-clause.md`）同 board `core`，落点同为 `persona-engineering.md`，但句、节、改动面均不同（`### Debts, ledger upkeep, and the closeout sweep`），本批不碰它；两批在实施席落笔时若同轮改同档，由调度器按 files 串行。

## 修轮 1 回报（按号）

**1 号** → 设计档 §7.2 按两半重写，不重写整节（`docs/core/design/ADVISOR-CONVERGENCE.md`）。

- 首段现文：「设计凭证签发之后，主线是实施落地：先落地，不为遗留项另开评审轮（判据 = `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F23）。」
- 遗留项段现文：「评审遗留项与评审之外新发现的项一律记进本批批档，收口时逐条处置，不为它们回改设计档。」
- 删去「要改设计语义的项进不了第一行：它到收口只能挂行或上报」。
- 新增区分点段：「遗留项走批档与收口；落地中发现设计不成立不属于遗留项，走 `docs/core/design/BATCH-RECORD.md` §5.4 的设计变更与重评审。两条互不覆盖」。

**2 号** → 同档 §7.2 新增「**提示词落点。**」段，照 §7.1 段式，两条：`## Advance & stop`（一句排工序，设计变更句在该节）与 `## Review convergence`（两句：主线与记录、收口归宿）。

**3 号** → §7.2 遗留项段点名段与写者：评审遗留项在 §3 结论表（结算写，`docs/core/design/BATCH-RECORD.md` §4.4）；批外新发现的项由实施席写进 §5（同档 §4.1 段写权）；收口写 §6（同档 §5.3）。

**4 号** → 本 §2「受影响文件」删去逐文件行数与内容行读数，改为档位结论加可复跑命令（`classifyPath`，跑法见该段围栏）。

**5 号** → 归宿表三条都改成状态判定：「交付内含修复」∥「台账已有一行」∥「已带理由上报」，成立条件保留原语义。

**同轮扫**：§10 验证句改为「先做实施落地，遗留项一律记进批档、收口逐条带归宿、不为它们回改设计档或另开评审轮，设计变更与重评审照旧」；§2「覆盖」表改为「提示词档两节各落一半」；§2「验收对照」第一行改为六问，第二行点 `docs/core/design/BATCH-RECORD.md` §5.4。

**05:39 裁定后的同步**：已读 F23 现文「设计评审签发凭证后，先做实施落地；评审遗留与评审之外新发现的项一律记入批档、收口时处置，不为它们回改设计档、不另开评审轮」（`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2）。§7.2、§10 与提示词目标形按这两半同步；目标形里「open no review round for them」一句回填。

## 修轮 2 回报（按号）

**6 号（🔴）** → `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2「提示词落点。」段删去禁令，改为自足要求。

- 现文：「提示词档的规则要自足：读者停在一节里，不能到另一节去取意义。故两节各自都要读出主线与归宿，重叠是必需的。措辞同改，单改一处就是两版并存；两节之间不得互相矛盾。」
- 两条落点改成：「**推进与停止处**：…`## Advance & stop`，两行——凭证签发后实施落地是主线…」与「**收敛与裁决处**：同档 `## Review convergence (firing / adjudication / rounds)`，两行——通过之后落地是主线…」。
- 同节增一段：「**为什么两节都要写全：** 两节各属一个触发场合——推进与停止 ∥ 评审收敛与裁决…两节同向、不得矛盾，读哪一节都得到同一个工序顺序。」
- §2 侧：验收行改为按节判「本节自足 + 与另一节同向」；KD3 改为「两句分落两节，每节自足」；覆盖行与设计落点段的「各落一半」改为「各自自足」。
- 提示词目标形四行未动。

**7 号** → §2「受影响文件」补一行，档位结论改三份。

- 新增行：`docs/core/requirements/ADVISOR-CONVERGENCE.md`，变更格写「§2.2 的 F23 行与其下说明句（主 agent 笔，已在盘）」。
- `classifyPath` 命令补该路径，并写成实际跑法（绝对 file URL）；本席读数：三行均以 `doc` 收尾。
- §2「验收对照」补一行，判需求 §2.2 的 F23 与其下说明句同口径、与设计 §7.2 排序句一致。

**8 号** → §7.2 标题改为「**为什么落地排在改档与另开评审轮之前。**」，与正文那对比较（签发后再改设计档 ∥ 为每处小发现另开一轮）同名。

**9 号** → §7.2 遗留项段的来源补齐为三处列表，段末「两处」改「三处」。

- §3：结算写，同档 §4.4。
- §5：实施席写，段写权同档 §4.1。
- §1：父侧在批准环节读到的项由主 agent 写，段写权同档 §4.1。
- §2「设计档落点」同一句同步。

**10 号** → §7.2 落点第二条的节名改为全形 `## Review convergence (firing / adjudication / rounds)`；§2 覆盖行、设计落点段、验收行、KD3 同步用全形。

**同轮扫** → §2「提示词目标形」导语「各带自己那一半，互不复述」改为「每处自足：各自都读出主线与归宿，两处同向、不得互相矛盾」；验收行「提示词两句不含档名…」改「提示词四行（两节各两行）…」，与目标形两节各两行对齐。

**本轮不动**：需求 §2.2 的 F23 文字、`thincoder-core/prompts/persona-engineering.md`、`docs/core/design/BATCH-RECORD.md` §5.4、§2 目标形四行。

## 修轮 3 回报（按号）

**11 号** → `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2「提示词落点」段点名拥有者，并增一段写清两节同属一槽。

- 段首现文：「**提示词落点。** 提示词文本的两条纪律归提示词系统：自足归 `docs/core/requirements/PROMPT-SYSTEM.md` §8「内容与资源规则」与 `docs/core/design/PROMPT-SYSTEM.md` §10.5「正文自足与坐标」——规则含义直接写在正文，读者停在一节里不必到另一节去取意义。」
- 删去原句「故两节各自都要读出主线与归宿，重叠是必需的。措辞同改，单改一处就是两版并存；两节之间不得互相矛盾。」，其自足要求移入上句。
- 新增段现文：「**两节自足与单源不左。** 单源那条按「主题或槽位」计（`docs/core/requirements/PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述。」）：两节同在 `persona-engineering.md` 一个槽档里、装配给同一个读者面，规则仍只在这一个槽位详述，没有跨主题或跨槽位的第二份。`docs/core/design/PROMPT-SYSTEM.md` §8.5「一条义务只写在标题点名它的那一节」比需求那条窄，本节对这条窄法是有意的例外，理由见上一段；例外收在三条界限里——两节同在一槽、两节同向且一处改另一处同改、同档不出现第三处复述。」
- §2 侧：设计落点段两条同步；KD4 记为「两节同属 persona 一槽，故自足不构成跨槽复述」；验收第一行补「两节同属一槽故不与单源相左」。

**12 号** → §2 验收行判据指针换到拥有者。

- 现文：「提示词五行（`## Advance & stop` 三行、`## Review convergence` 两行）不含档名、节号、令牌、designId | 逐字读五行 | 提示词自足（`docs/core/requirements/PROMPT-SYSTEM.md` §8、`docs/core/design/PROMPT-SYSTEM.md` §10.5）」
- `docs/core/standards/METHODOLOGY.md` §8 不再作提示词自足的判据源。

**(a)** → 标形 `## Advance & stop` 由两行改三行，第三行划界。

```text
A finding that changes the design's meaning is not a leftover finding: it takes the design-change path, not the closeout.
```

- 该行只说类别归属，不复述程序；程序仍归同节现句 `If a finding changes the design's meaning, update and re-review the design in this batch.`（同节第 147–148 行，原句不动）。
- 设计档 §7.2 落点第一条同步为三行，并写明程序归哪句。

**(b)** → 标形 `## Review convergence` 归宿行加限定。

- 现文：「Give each one its disposition at closeout — landed before delivery without touching a reviewed design document, booked on the user's word, or reported with a reason.」
- 限定取设计档 §7.2 归宿表首行的「只动实施面（代码、提示词、配置），不碰已评审的设计档字节」，在提示词面写成一句可独立读懂的从句，不引入「实施面」这个需再解释的词。

**同轮扫**：§2 目标形导语后的说明段改按新事实写（划界由第三行自己说出）；验收第三行改为「主线、归宿与划界」；新增一行判两处限定在盘。

**本轮不动**：需求档 §2.2 的 F23 文字、`docs/core/design/BATCH-RECORD.md` §5.4、`thincoder-core/prompts/persona-engineering.md` 现文（由实施席重落）、评审触发与轮次衰减、凭证签发与消费。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §7.2 首段「交付之前不回改设计档」＋归宿表「要改设计语义的项进不了第一行：它到收口只能挂行或上报。」 vs `BATCH-RECORD.md` §5.4「实施发现设计不成立时，修代码或走设计变更。」与 `persona-engineering.md` `## Advance & stop`「If a finding changes the design's meaning, update and re-review the design in this batch.」 |
    | 2 | 🟡 | New | §7.2 全节无落点段 vs §7.1「**提示词落点。**」 |
    | 3 | 🟡 | New | §7.2「同一批档，且收口时逐条落进 §6」；`BATCH-RECORD.md` §1.1 时点表无实施期遗留项一行 |
    | 4 | 🟡 | New | 批档 §2「设计档 271 内容行 · 判 `doc`；提示词档 540 内容行 · 判 `doc`」 vs CODE-TIER §2.2「行数不写进过程记录，由收口面自己读盘量」 |
    | 5 | 🔵 | New | §7.2 归宿表「交付前修掉」行 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §7.2「设计凭证签发之后，主线是实施落地：先落地，不为遗留项另开评审轮」＋「**遗留项与设计不成立是两件事。**」段；`BATCH-RECORD.md` §5.4「实施发现设计不成立时，修代码或走设计变更。」 |
    | 2 | 🟡 | Fixed | §7.2「**提示词落点。**」段 |
    | 3 | 🟡 | Fixed | §7.2「（`docs/core/design/BATCH-RECORD.md` §4.4）」·「（同档 §4.1 的段写权）」·「（同档 §5.3）」 |
    | 4 | 🟡 | Fixed | 批档 §2「受影响文件」的「档位结论」列 + `classifyPath` 命令；无内容行读数 |
    | 5 | 🔵 | Fixed | §7.2 归宿表首行「交付内含修复」 |
    | 6 | 🔴 | New | §7.2「各带一半、互不复述；措辞同改，单改一处就是两版并存。」＋落点第二条「落地是主线」 vs 批档 §2 目标形「… closeout gives each one its disposition.」与「After the pass, landing is the main line: …」；§2 KD3「复述两句就是两版并存的入口」、验收行「提示词两处逐字为上面目标形，且全档无第三份复述」 |
    | 7 | 🟡 | New | 批档 §2「档位结论：改动面两份 `.md`，`classifyPath` 均判 `doc`…」 vs §1「## 需求面已落（主 agent 笔，2026-11-20 05:28）」 |
    | 8 | 🟡 | New | §7.2 标题「**为什么落地排在评审前。**」 vs 同节「设计凭证签发之后，主线是实施落地」 |
    | 9 | 🟡 | New | F23「评审遗留与评审之外新发现的项一律记入批档、收口时处置」 vs §7.2「评审之外在实施中发现的项由实施席写进 §5，与它的交付记录同段（同档 §4.1 的段写权）」 |
    | 10 | 🔵 | New | §7.2「同档 `## Review convergence`，两句」 vs §7.1「## Review convergence (firing / adjudication / rounds)」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §7.2「设计凭证签发之后，主线是实施落地：先落地，不为遗留项另开评审轮」＋「**遗留项与设计不成立是两件事。**」；`BATCH-RECORD.md` §5.4「实施发现设计不成立时，修代码或走设计变更。」 |
    | 2 | 🟡 | Fixed | §7.2「**提示词落点。**」 |
    | 3 | 🟡 | Fixed | §7.2「（`docs/core/design/BATCH-RECORD.md` §4.4）」·「（同档 §4.1 的段写权）」·「（同档 §5.3）」 |
    | 4 | 🟡 | Fixed | 批档 §2「受影响文件」的「档位结论」列 + `classifyPath` 围栏；无内容行读数 |
    | 5 | 🔵 | Fixed | §7.2 归宿表首行「交付内含修复」 |
    | 6 | 🔴 | Fixed | §7.2「故两节各自都要读出主线与归宿，重叠是必需的。」＋「**推进与停止处**…两行」/「- **收敛与裁决处**…两行」；§2 KD3「两句分落两节，每节自足」 |
    | 7 | 🟡 | Fixed | 批档 §2「档位结论：改动面三份 `.md`」＋新增行 `docs/core/requirements/ADVISOR-CONVERGENCE.md` |
    | 8 | 🟡 | Fixed | §7.2「**为什么落地排在改档与另开评审轮之前。**」 |
    | 9 | 🟡 | Fixed | §7.2「- 父侧在批准环节读到的项由主 agent 写进 §1，与它的裁定同段（同档 §4.1 的段写权）。」 |
    | 10 | 🔵 | Fixed | §7.2「- **收敛与裁决处**：同档 `## Review convergence (firing / adjudication / rounds)`」 |
    | 11 | 🟡 | New | §7.2「故两节各自都要读出主线与归宿，重叠是必需的。」 vs `docs/core/requirements/PROMPT-SYSTEM.md` §8「- 相同规则只在一个主题或槽位详述。」与 `docs/core/design/PROMPT-SYSTEM.md`「同一条三观只落一条：落地面按 §8，persona、discipline 与 inlined knowledge 主题里方向相同的单半重复删除，不另起一条，也不把界线搬到另一档去压。」 |
    | 12 | 🟡 | New | 批档 §2 验收行「提示词自足（`docs/core/standards/METHODOLOGY.md` §8）」 vs `METHODOLOGY.md` §8「结构检查可以检查结构和契约，但不得把措辞本身当作正确性的替代物。」；拥有者 `PROMPT-SYSTEM.md` §8「文本自足，不把规范含义寄托到外部文档引用。」 |
    | 13 | 🔵 | New | 批档 §1「## 需求面已落（主 agent 笔，2026-11-20 05:28）」的「实施交付之前不再回改设计档，也不再为遗留项另开评审轮」 vs 需求 §2.2 现文「设计评审签发凭证后，先做实施落地；评审遗留与评审之外新发现的项一律记入批档、收口时处置，不为它们回改设计档、不另开评审轮」 |
    VERDICT: pass
    计数：🔴 2 · 🟡 8 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

**批准**：2026-11-20 · 用户原话：「乙」

- 批级授权：本批全步骤自动推进，原话「自动跑完」，起点 2026-11-20 05:30，记于 §1「自动推进」节。
- 设计批准：`docs/core/design/ADVISOR-CONVERGENCE.md` §7.2 及配套 §10、§11，经设计评审第 3 轮判 pass、签发凭证后批准。
- 遗留项处置方式：用户选乙——评审第 3 轮遗留的 11、12 号与实施席上抛的 (a)(b) 在本批内改完再收口，不挂账、不推下一批。代价（重开设计评审、取新 token、重派实施席）已告知并被接受。
- 边界：不改评审触发与轮次衰减、不改凭证签发与消费、不取消 §3 与 §4、不动需求档 F23 文字、不动 `docs/core/design/BATCH-RECORD.md` §5.4。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 交付摘要

本批实施落笔只有一份档、两处：`thincoder-core/prompts/persona-engineering.md`，每处把一句换成两行，共四行。其余两份（设计档 §7.2、需求 §2.2 的 F23）由设计席与主 agent 先行落盘，本席只读回核对，未动一字。

- `## Advance & stop`：删 `Record needed fixes in the batch record and change the document after implementation delivery.`，落两行 —— 「Once the design token is issued, implementation landing is the main line; open no review round for a leftover finding.」/「Record every leftover finding in this batch record, and change no design document for it; closeout gives each one its disposition.」
- `## Review convergence (firing / adjudication / rounds)`：删 `After the pass, record any newly wanted fix in the batch record and land it after delivery under the zero-writes rule.`，落两行 —— 「After the pass, landing is the main line: record every newly wanted fix and every item found outside the batch in this batch record, and open no review round for them.」/「Give each one its disposition at closeout — landed before delivery, booked on the user's word, or reported with a reason.」

逐字对照读数：node 脚本取 §2「提示词目标形」的两个 `text` 围栏块与盘上四行做字符串相等比较，四条全 `true`，长度 118 / 130 / 167 / 121（盘上 ∥ 期望一一相等）。两句旧句全仓检索（`thincoder-core/` 与 `**/*.md`）已无残留副本。

## 按节读回（§2 验收第三行）

- **`## Advance & stop` 本节自成一套**：本节自己的句子给出主线「Once the design token is issued, implementation landing is the main line」、给出去向「open no review round for a leftover finding」、给出记录与归宿「Record every leftover finding in this batch record, and change no design document for it; closeout gives each one its disposition.」。同节设计变更句「If a finding changes the design's meaning, update and re-review the design in this batch.」与零写句「Do not edit reviewed documents after review passes and before implementation starts, including for small findings.」按 §2 要求一字未动。
- **`## Review convergence (firing / adjudication / rounds)` 本节自成一套**：本节自己的句子给出主线与记录「After the pass, landing is the main line: … record every newly wanted fix and every item found outside the batch in this batch record, and open no review round for them.」与归宿「Give each one its disposition at closeout — landed before delivery, booked on the user's word, or reported with a reason.」；同节零写与冻结相关原句（`## Delivery-chain closure` 的「Apply the reviewed-document zero-writes rule independently to those rounds.」）未动。
- **两节同向，无互相矛盾的措辞**：两节都读得出「落地是主线」「不为遗留项另开评审轮」「记进本批批档」「收口逐条给归宿」四件事，且在「改不改设计档」上同向（推进与停止处明写 `change no design document for it`）。
- **无第三处复述**：全档检索 `main line|leftover finding|disposition`，除这四行外只命中 `### Debts, ledger upkeep, and the closeout sweep` 的「Give every entry one disposition.」——那条的对象是台账行，不是遗留项，不是复述。

## 决定披露表

| # | 状态 | 要求 | 落点 |
|---|---|---|---|
| 1 | ✅ 已落 | `## Advance & stop` 两行按目标形逐字落笔 | 该节两句新行（见上「按节读回」引文），脚本相等比较通过 |
| 2 | ✅ 已落 | `## Review convergence (firing / adjudication / rounds)` 两行按目标形逐字落笔 | 该节两句新行，脚本相等比较通过 |
| 3 | ✅ 已落 | 四行不含档名、节号、令牌值与 designId | 逐字读过四行：只有 `this batch record`、`a design document`、`the design token` 这类通用提法，无路径、无 `§`、无令牌值、无 designId |
| 4 | ✅ 已落 | 两节各自自足、两节同向 | 见上节逐节读回，两节各自都能独立读出主线与归宿 |
| 5 | ✅ 已落 | 收口归属未改（本批不动 KD12 与收口内容） | 本席只改提示词四行；`## Delivery-chain closure` 一字未动 |
| 6 | ✅ 已读回 | 设计档 §7.2、§10、§11 与需求 §2.2 的 F23 在盘，且与提示词同口径（他席笔） | 读 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.2 全文：「设计凭证签发之后，主线是实施落地：先落地，不为遗留项另开评审轮」；读 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F23 行与表下句「实施落地中撞上设计不成立，仍走设计变更与重评审，不被 F23 排除。」 |

**清单外改动**：无。本席只写 `thincoder-core/prompts/persona-engineering.md`，声明清单内的那一份。

## 单测、集成与门

- 单测：本批不建（§2「单测与集成」已定：改动面无运行行为，判据是逐字读回）。未建、未跑，也无残留单测档需删。
- 集成 delta：对 `test/RTM.md` 无改写、无删除、无新增。
- `doc_check(mode:"gate", docs=["thincoder-core/prompts/persona-engineering.md"])` → `DOC-CHECK GATE: PASS`。

## 审计与评审轮次（终态）

- **内部审计（explore，只读发散审计）**：1 轮。判据 6 条全 ✅（四行逐字等于目标形、两节各自自足且不矛盾、四行无档名节号令牌 designId、设计档 §7.2 答全 §2 落点、§7.2 与 F23/F7/`BATCH-RECORD.md` §5.4 不打架、无清单外改动），`Drift found: none`，`terminal: clean`。未触发自修轮（0 轮）。
- **内部代码评审（advisor type=code）**：1 轮，`VERDICT: pass`，4 条 🟡、0 条 🔴、无「不修不可」。
  - 1 号 🟡（设计席笔）：目标形四行没把 §7.2 的两处限定带进提示词——(a) 「遗留项」与「设计不成立」的边界，(b) 第一归宿「landed before delivery」缺 §7.2 归宿表的「只动实施面（代码、提示词、配置），不碰已评审的设计档字节」。本席按 §2 逐字落地，未自行加词，转上抛。
  - 2 号 🟡（口径冲突，非实施席笔）：`docs/core/requirements/PROMPT-SYSTEM.md` §8「相同规则只在一个主题或槽位详述。」与设计 §7.2「故两节各自都要读出主线与归宿，重叠是必需的。」相左。转上抛。
  - 3 号 🟡（本节即消）：本 §5 原先只有标题、无正文，§2 验收要求「实施席 §5 逐节读回」缺盘上读数——本轮写入本段即消，已在修轮内完成。
  - 4 号 🟡（父侧笔）：批档 §4 尚无正文，生命周期要求 §2/§3/§4/§6 有正文，收口会因 §4 被拒。转上抛。
- **修轮**：0 轮定向自修（3 号由本段写入消解；1、2、4 号不在实施席笔内）。
- **终态**：`clean` —— 审计无发现，代码评审无可修项，剩余两条按上抛处理。

## 上抛

- `[上抛·待裁]` 1 号：是否给目标形补「设计不成立的项不算遗留项」与「第一归宿只动实施面」两处限定，再由设计席改 §2 目标形、本席重扫两行。本席的倾向：补 (a)，因为它决定「记着」还是「修设计」，漏了会把设计不成立项压成遗留项；补 (b) 收益较小，`## Advance & stop` 的 `change no design document for it` 已挡住改设计档。
- `[上抛·知会]` 2 号：需求层与设计层的口径冲突，实施席无笔，需 PROMPT-SYSTEM 的拥有者裁。
- `[上抛·知会]` 4 号：批档 §4 空，父侧笔。

## 落地核对

**落地核对：无** —— 四行与 §2 目标形逐字一致；设计档 §7.2「提示词落点」段所述（两节各两行、各自自足、两节同向、撞上设计不成立走同节已有的设计变更句）在落地后全部成立；§10、§11 两句与收口归属 KD12 未被本次落地触及。无设计句因本次落笔变假，也无代码需要反修。

## §6 验证与收口（父代理）

## 验证与收口

**改动面（本批自担，不含另一会话的 #2586 改动）**

| 档 | 性质 | 结论 |
|---|---|---|
| `docs/core/requirements/ADVISOR-CONVERGENCE.md` | 需求 | §2.2 新增 F23，表下补边界句；F23 依据用户两句裁定 |
| `docs/core/design/ADVISOR-CONVERGENCE.md` | 设计 | §7.2 新增（凭证签发后的工序顺序）· §10 补验证句 · §11 补边界句 |
| `thincoder-core/prompts/persona-engineering.md` | 提示词 | `## Advance & stop` 与 `## Review convergence (firing / adjudication / rounds)` 各替换一句为两行 |

同批目录内另有 `docs/core/design/AGENT-LOOP.md`、`test/rtm/tooling.md`、`docs/batches/2026-11-20-ledger-upkeep-clause*` 处于改动状态，属另一会话持有的 #2586，本批不认领、不提交。

**落地核对**

| 设计句 | 落地结果 | 判 |
|---|---|---|
| §7.2 提示词落点：`## Advance & stop` 两行（主线排序 + 遗留项记录与归宿） | 第 143–144 行在盘，逐字等于 §2 目标形 | 一致 |
| §7.2 提示词落点：`## Review convergence` 两行（落地是主线、不为它们开评审轮 + 收口三归宿） | 第 332–333 行在盘，逐字等于 §2 目标形 | 一致 |
| §7.2「落地中发现设计不成立不属于遗留项，走 `BATCH-RECORD.md` §5.4」 | 提示词面由第 147–148 行既有句承接，本批未改该句 | 一致 |
| §7.2「两节各自都要读出主线与归宿」 | 第 143–144、332–333 行各自完整 | 一致 |

**未落地、按上报处置的三项**（用户 06:03 裁定停止扩面）：

1. 评审第 3 轮 11 号——§7.2 未点名 `PROMPT-SYSTEM` 为「一节内自足」的拥有者。判为非缺陷：`docs/core/requirements/PROMPT-SYSTEM.md` §8 的「相同规则只在一个主题或槽位详述」以槽位为单位，两节同属 persona 一槽，不构成相反写法。
2. 评审第 3 轮 12 号——§2 验收行把提示词自足判据指到 `docs/core/standards/METHODOLOGY.md` §8，真实拥有者为 `PROMPT-SYSTEM` 需求 §8 与设计 §10.5。属批档内指针精度，不在用户决策面，随批档冻结。
3. 实施席上抛 (a)(b)——(a) 提议在提示词面划分「遗留项」与「设计不成立」，但第 144 行真正的相邻冲突对象是第 147 行，划错对象；(b) 提议补「只动实施面」限定，设计 §7.2 归宿表首行已含该限定，属漏读。两项均不修。

**文档门**

`doc_check(mode:"gate")` 本批变更区判 PASS（范围 2 档：需求档、设计档）。

**测试**

本批改的是提示词文本，不建单测。集成用例 delta = 0，`test/RTM.md` 未改；集成用例集本轮未复测。依据 `TESTING` §13.1：跨组件实现变化但没有用户可见结果变化时不新增集成用例。

**台账**

覆盖账 = #2587。本批新债 0 条；上述三项按上报处置，不开行。

**收口判据**

批档 §2（设计完成）· §3（三轮设计评审结算）· §4（用户批准「乙」）· §5（实施完成）· §6（本节）五节均有正文，可冻结。
