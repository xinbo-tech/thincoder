# 2026-11-18 · auto-closeout
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 17:55 指出：实施完成后不主动收口、非要人下指令、用户容易忘；要求「实施完成要以收口为标志，自动进行」，并令查因改掉。
> 台账 = #2545（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 023929073bd98cf100661837eaca5ed64d6fbbec
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**覆盖账 = #2545**

### 问题（用户原话）

> 我就很奇怪：现在实施完成以后为什么不主动收口，非要让人下个指令，这样用户经常会忘！查一下原因改掉，实施完成要以收口为标志，自动进行。

### 已定决定

- **已定决定**：实施完成要以收口为标志，自动进行——收口不等用户指令 · 用户原话：「实施完成要以收口为标志，自动进行」 · 时间：2026-11-18 17:55

### 成因（逐条带原文）

三处叠加，把收口推成「等点头」的步骤。

**一、`## Advance & stop` 第一句只给两个步骤豁免。**

`thincoder-core/prompts/persona-engineering.md` 逐字：

> **Each step completes → present → enter the next step**: review firing / implementation starts wait for the user's word — with the go-ahead, continue; without one, hold.

主句是「等用户发话」，豁免只列了「评审发起」与「实施开始」。收口不在豁免名单里，读者按主句读成要等。

**二、同一节第三句在字面上点了收口。**

同档逐字：

> **While stopped you keep answering and discussing, presenting current results** — you just hold the next step, because auto-crossing it skips an approval nobody gave (spawn / review firing / doc advancement / post-digest follow-up actions all hold for the nod).

实施席的交付就是一条摘要；摘要落地后的跟进动作正是收口。这句在字面上就是说「收口要等」。

**三、唯一同时提到收口与放行的句子，读出来是反向的。**

同档逐字：

> **The go-ahead covers the approval gate**: the batch runs its whole chain through in one pass — review, fixes, implementation, closeout.

它说「放行覆盖整条链，收口在内」——反过来说，没有整批放行时，收口是要等的。

**缺的那条**：全档没有任何一句把收口写成触发器。收口只作为地点出现（§6、交付门、台账结算）。三处合起来，只剩「等」这一个读法。

### 修法（方向）

加一条正向规则进 `## Advance & stop`：收口不是等点头的步骤，是父代理自己的职责——实施席交付并核验通过的那一刻，收口当场就做。

并把 `post-digest follow-up actions` 从等点头的清单里摘出来：摘要落地后的跟进里，交付核验与收口属于父代理职责，不属于要点头的那一类。

### 边界（不做）

- 不动「评审发起」「实施开始」要等用户这条：那两条是用户点过名的。

- 不碰其他批的档。

### 补正：上一段诊断漏了真正的主因（2026-11-18 17:58）

用户当场指出「提示词里一定有什么，否则不会这样」。我重读后确认：**在前面那三处之外，还有三处更直接的**，其中一处是硬闸。我上一段写的「缺一条正向规则」不完整——盘上确实有明文在挡。

**主因：`## Delivery-chain closure` 末条，`persona-engineering.md` 第 327 行逐字：**

> - **This message only answers / presents**: no doc advancement, no spawn, no review firing — resume on the user's explicit instruction.

`no doc advancement` 正好覆盖收口的全部动作：§6 写入、台账结算、批档冻结、交付门，无一不是 doc advancement。这条把「收到摘要的那一轮」定成只准回答与呈现。

**次因一：同档第 310–311 行逐字：**

> — this digest is a MACHINE SIGNAL that the review finished; it is NOT authorization to spawn or proceed.
> Under stop mode the result is presented and progress waits for the user's explicit go.

**次因二：同档第 103 行逐字：**

> **While stopped you keep answering and discussing, presenting current results** — you just hold the next step, because auto-crossing it skips an approval nobody gave (spawn / review firing / doc advancement / **post-digest follow-up actions** all hold for the nod).

### 成因的本质：三处都是给「评审摘要」写的，措辞却是全域的

评审摘要之后确实该等——用户要决定的是「从评审走到实施」，那是他的点头。但 `this message`、`post-digest follow-up actions` 写得没有边界，把**交付摘要**也一并吞了。

交付摘要要的反应正好相反：实施席交付、核验通过 ⇒ 当场收口。而现在这三处把它归进了「等点头」那一类。

### 修法（补充到上文「修法（方向）」）

1. **第 327 行的判域收窄到评审摘要**：交付摘要不在此列；交付核验通过后的收口是父代理职责，当场就做。
2. **第 310–311 行补边界**：`NOT authorization to spawn or proceed` 说的是评审→实施这一步；交付→收口不是「proceed」，是本职收尾。
3. **第 103 行**：把 `post-digest follow-up actions` 拆开——交付核验与收口属父代理职责，摘出「等点头」那一类；其余（spawn ∥ 评审发起 ∥ 一般文档推进）留在里面。
4. **补一条正向规则**进 `## Advance & stop`：实施席交付并核验通过的那一刻，收口当场就做，不等指令。

### 同一句话的另外两层（D11 逐层同改）

需求层已改完。这条规则还活在另外两层，落地时一并改：

**设计层**：`docs/core/design/ENGINEERING-MODE-V2.md` §2.5 第 9 步逐字——

> 9. 主 agent 完成文档对账、用户确认、收口和结算。

「用户确认」排在收口前面，与需求档 §3 流程框图原句是同一个毛病。改成「主 agent 完成文档对账、收口和结算」。

**提示词层**：`thincoder-core/prompts/persona-engineering.md` 四处（327 / 310–311 / 103 行，另加一条正向规则）。

### 需求层已落的四处（本轮，主 agent 笔域）

- §3 流程框图收尾行：`→ 收口和记录冻结（交付核验通过即发生）`
- §8.2：整批授权那句删「和收口」
- §12 验收：新增「交付核验通过后，收口在同一轮完成，不等用户指令」
- §13.28：新增 FR50「交付核验即收口」

### 评审 #16 裁决（父代理，2026-11-18）

评审未通过、未签发 token（`no-valid-echo`），七条发现。逐条裁决如下。

**要改的 4 条（派设计席修正轮）：**

- **#1 🔴** `design/ENGINEERING-MODE-V2.md` §2.3 E6 与需求 §8.1 不一致。需求逐字「并在多设计会话中携带 designId」= 有条件；设计逐字「校验 batchDoc、designId、designToken 和 round」= 无条件。改成有条件形。
- **#3 🟡** 需求 §12 逐字「用户批准、整批授权、暂停和范围变化具有不同且可观察的行为」；设计 §3.1 七条验收面无一覆盖。补一条验收行。
- **#5 🔵** 需求 §13.4 逐字「写入 writableRepos 的例外按 CROSS-REPO-WRITE」；`docs/core/design/CROSS-REPO-WRITE.md` 在盘上而 §2.2 M4 未引。补进 M4 的详细设计列。
- **#7 🔵** 需求 §11 的 N1「规则归属唯一，接口和状态可复核」与 N5「文档和测试量由维护价值决定，不按代码量增长」在 §1.3 无对应。补齐。

**驳回的 3 条：**

- **#2 🟡 不成立**：§13.3 已由 `docs/core/design/LEDGER.md` 第 172 行承载——逐字「显示老化、待处置和执行者信息时复用同一读数」，M2 的指针指向它即覆盖成立。§4.3 讲委托项目交付物的所有者与签收方式，属项目沟通方法，在工程模式的模块图里没有落点，本档需求侧也没把它分配给任何模块。
- **#4 🟡 不成立**：已核盘，§2.2 引用的 11 份详细设计档全部存在（`MANIFEST.md` · `LEDGER.md` · `BATCH-RECORD.md` · `PORTABILITY.md` · `BATCH-LEDGER-REVIEW-UNIFY.md` · `AGENT-LOOP-SUBAGENT.md` · `ADVISOR-CONVERGENCE.md` · `DOC-CHECK.md` · `DOC-GRAPH.md` · `PROMPT-SYSTEM.md` · `TESTING.md`）。D4 要的是「写到能解到盘上那一件」，文件级已满足。
- **#6 🔵 不成立**：M7／KD5／KD7 在本仓零引用（已核 design 与 requirements 两目录）。它们是稳定标识符不是计数，空号不教任何错的东西；而重排会撞车——`docs/core/requirements/ENGINEERING-MODE-V2-SPEC-MACHINE-CHECK.md` 自己就用「M8 机检引擎」这套编号。

**修正轮的边界**：只改上述 4 条落点，不重排模块与决策编号，不动 §2.5 第 9 步与 §2.6 KD10（本批已落且用户认过）。

- **自动推进（本批修正环节）**：自 2026-11-18 18:08 · 用户原话：「该开批就开批！你他妈的怎么会因为流程就不干活？！」——用户已就「该开的工作不要因为流程停手」做过明确纠正，本批的评审修正轮据此直接派发，不另停等一句。三个停点照旧：用户叫停 ∥ 设计语义争议 ∥ 实施偏离。

- **已定决定**：`docs/core/design/ENG-TOKEN-BINDING.md` §5 与评审发现 #1 同病，同批改 · 用户原话：「同批」 · 时间：2026-11-18 18:13

  **原文（第 61 行逐字）**：

  > eng-coder 必须显式携带 designId 与 designToken。designId 不是凭据，不能仅凭它自动授权。

  与需求 §8.1「并在多设计会话中携带 designId」不符，也与代码单源不符。

  **代码单源两条（已核）**：

  - `thincoder-core/agent-tools/spawn-gates.mjs` 的 `ENG_REQUIRED_NAMES` 逐字：`role · batchDoc (readable) · round · designToken (plus designId when several slots are held)`
  - `thincoder-core/agent-tools/subagent-design-token.mjs` 的 `resolveDesignSlot`：只在 `size > 1` 时才要求 designId

  **改法**：把「必须显式携带 designId 与 designToken」改成有条件形，与 `ENGINEERING-MODE-V2.md` §2.3 E6 修正后的写法一致——designToken 无条件，designId 只在多设计会话中。第二句「designId 不是凭据，不能仅凭它自动授权」照留，它讲的是凭据性质，不涉条件。

### 评审 #22 第 8 条驳回（父代理，2026-11-18）

**结论：第 8 条 🔴 不成立，不改任何档。**

**用户原话**：「需求和代码都是有条件就有条件啊！他妈的又不是需求和代码对不上，对上了你他妈改什么啊！」

**三处原文（本轮实读）**：

- `docs/core/design/AGENT-LOOP-SUBAGENT.md` 第 56 行逐字：「batchDoc 与 round 必填。eng-coder 另需匹配 designId/designToken。」
- 需求 §8.1 第 148 行末句逐字：「eng-coder 必须携带 batchDoc、round、有效 designToken，并在多设计会话中携带 designId。」
- `thincoder-core/agent-tools/subagent-design-token.mjs` 的 `resolveDesignSlot` 注释逐字：「- designId given → exact slot lookup (no match = explicit error, never a fuzzy guess)」「- designId omitted → exactly ONE slot must exist (single-design compatibility)」

**为什么不成主**：第 56 行两句用词是分开的——第一句写「必填」，第二句写「匹配」。必填讲有无，匹配讲对不对得上。「另需匹配 designId/designToken」说的是：这两个值给了就得对上槽，它没有主张 designId 必须给。需求与代码对「何时必须给」口径一致（designToken 无条件、designId 只在多设计会话），设计档这句与二者不冲突——评审把「匹配」读成了「必填」。

**处置**：不改 `AGENT-LOOP-SUBAGENT.md`，不改需求 §8.1，不改代码。第 8 条按 `Not an issue` 归档。

### 评审 #22 第 9–15 条裁决（父代理，2026-11-18）

七条我逐条核到盘上原文，全部成立，本批修正轮一并改。

**#9 🟡 Fixed —— 设计 §3.1 缺 FR50 的验收面。**

需求 §12 第 209 行逐字：「交付核验通过后，收口在同一轮完成，不等用户指令。」

设计 §3.1 八条（第 163–170 行）无一条覆盖。最近的是「批次收口与工作项结算的成功和失败回滚」——那讲回滚，不讲触发时点。

改法：§3.1 补一条验收行，写明收口由交付核验触发、在本轮完成。

**#10 🟡 Fixed —— 设计 §3.1 的停点少了两个。**

需求 §8.2 第 156 行逐字：「范围变化、设计语义争议、实施偏离或用户叫停时停止。」

设计 §3.1 第 165 行逐字：「……暂停与叫停使流程停在下一步之前；范围变化另起批次。」——只覆盖两个，缺「设计语义争议」「实施偏离」。

改法：把两个漏掉的停点补进同一行。

**#11 🟡 Fixed —— §2.3 E6「单设计会话不校验它」与代码不符。**

设计 §2.3 E6 第 106 行末句逐字：「designId 只在多设计会话中携带，单设计会话不校验它。」

`thincoder-core/agent-tools/subagent-design-token.mjs` 的 `resolveDesignSlot` 注释逐字：「- designId given → exact slot lookup (no match = explicit error, never a fuzzy guess)」——**带了就精确校验，查不到就报错**。能省的是「不带」，不是「不校验」。

改法：把「单设计会话不校验它」改成「单设计会话可不带；带了就精确校验」。

**#12 🟡 Fixed —— 批档 §2 近先例节缺公共源一行。**

§2 第 208 行「近先例（三问，逐条已查）」下只有内部检索一条（第 212 行），没有写「公共源 = 无」这个答案。基本流程要求两个问题都答，答案是「无」也要写。

改法：§2 补一行公共源结论。

**#13–15 🔵 Fixed —— 三条都是低成本：** RTM 集成面点名读过的段（CLI 7 / CLI 10 / CLI 14）；§2 验收里「四处那句都不再把交付摘要的收口归入等用户点头」这种散文锚改成行为验证的读法；`persona-engineering.md` 的派单示例补一句「单设计时可省 designId」。

**本轮不做**：不动第 8 条涉及的任何档；不动 §2.5 第 9 步与 §2.6 KD10；不重排编号。

### 评审 #23 第 1–6 条裁决（父代理，2026-11-18）

**修正轮的 Suggestion 列 = 评审子代理给的建议，执行者 = 你（eng-designer）；下面每一条都已由我裁定成立，不再讨价还价。**

第 1–5 条同轮落盘。第 6 条不是文档缺陷，是本轮评审上下文缺 §2——那五条判据本轮记「未判」，不记为「通过」。

| # | 处置 | 判据与改法 |
|---|---|---|
| 1 | 修正轮 | 需求 §2「工程模式内不设置"小改免流程"通道」与需求 §4「项目沟通方法」两处规定，`docs/core/design/ENGINEERING-MODE-V2.md` 无落点，§1.4 边界也未声明它们归别处 ⇒ 补落点，或补边界声明写明归哪一档 |
| 2 | 修正轮 | `docs/core/design/ENGINEERING-MODE-V2.md` §3.1 的「用户批准、整批授权、暂停和范围变化行为不同且可观察」重述了需求 §12「具有不同且可观察的行为」⇒ 删掉重述句，改成引用（D2 单一权威源：机制详述只有一处） |
| 3 | 修正轮 | `docs/core/design/DESIGN-TOKEN-SETTLEMENT.md` §3 的「再做 TTL、严格相等、批归属与封印判断」把四项校验归给 `resolveDesignSlot`，而 `docs/core/design/ENG-TOKEN-BINDING.md` §5 归给 `gateDesignToken`；代码与后者一致 ⇒ 改 §3 那半句 |
| 4 | 修正轮 | `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 E6 的「凭证缺失、不匹配、过期和已消费是不同状态」，而 `designTokenRefusal` 的七态拒句逐字是 `missing / mismatch / expired / invalid / batch-mismatch / seal-mismatch / seal-unreadable`，没有「已消费」⇒ 先读代码定谁对，再改文档那一侧；不许为迁就文档去改代码 |
| 5 | 修正轮 | `docs/core/design/ENGINEERING-MODE-V2.md` §2.6 把 KD10 定义成「收口由交付核验触发」，而 `plan.mjs` ∥ `eng.mjs` ∥ `session-lifecycle.mjs` ∥ `agent-state.mjs` 四档拿 KD10 指 plan 排除；同一张表里 KD8 才是「工程模式卸载 plan」⇒ 校正其一，四档代码与表要对得上 |
| 6 | 不是缺陷 | 本轮评审上下文没有批档 §2，所以受影响文件档位门、近先例、勘察证据、既有件三问、集成增量这五条判不了。这是评审上下文的事，不是文档的事 ⇒ 不派设计席；五条判据本轮记「未判」 |

**报法**：每条按编号回报——`编号 → 改了什么，落在哪个档、原话怎么写的`。改完逐条回指本表。

**这一轮不做**：不新增验收线；不删本批已落的 §2 条目表任何一行；不动需求层（需求档归主 agent）；不碰 `docs/core/design/DOC-CHECK.md` 与 `docs/core/design/BATCH-RECORD.md`（#2549 已收口，另批在动）；不把第 6 条当缺陷去改任何文档。

## 实施轮 1 裁决（2026-11-18 23:02）

实施已落六处、出列表改动 0；`doc_check` PASS ×2。**§5 未写成属门在正常工作**：§3 仍「进行中」，§5 不该开——它拦住的正是「评审没过就写实施记录」。

### 我新判的两条（扩范围，用户已批「派」）

| # | 问题 | 处置 |
|---|---|---|
| A | §2 边界写「不动 `## Firing-rights boundary`」，理由是该节「本来就只把评审发起与实施开始列为用户发起，收口不在其中」。该节逐字为 `each step waits for the user's word as before` 与 `review, fixes, implementation, closeout`——**第二行明写 `closeout`，那条「不动」的依据被它自己引用的文本否证** | 改那两行，使全档读法一致：收口不在「要等话」之列 |
| B | §2 验收的提示词读数只取样两节（`## Advance and stop` ∥ `## Delivery-chain closure`），而仍教旧读法的 `## Firing-rights boundary` 恰在取样面之外 ⇒ **该验收永远为绿，不是漏判是判不了** | 取样面扩到 `## Firing-rights boundary`，并写明该节须与新规则一致 |

**A 的判据**：同一份档里两套读法并存，而本批治的就是「收口要等」——留着不是保守，是留一处自相矛盾。**B 的判据**：一个只会在别处报绿的检查等于没有；本条验收问的是「判错 = 他答等用户指令」，而那句话在没取样到的节里。

### 内部代码评审的四条

**§5 从未写成，那四条未落盘。** 我手上只有计数（🔴 1 · 🟡 1 · 🔵 2），没有原文，不据记忆补写。处置：由实施轮在修补轮重跑内部代码评审时重新提出、逐条修。**本条不向设计席派活。**

### 本轮不做

不动已落成的六处；不动 §2 其余边界；不改 `## Advance and stop` ∥ `## Delivery-chain closure` 的现有措辞。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


### 本批条目（覆盖账 #2545）

| # | 条目 | 需求锚 |
|---|---|---|
| 1 | 收口是交付核验的触发器：实施席交付并通过核验后，父代理本轮写 §6、跑交付门、结算台账、冻结批档，不等用户指令 | 需求 §13.28 FR50 ∥ 需求 §12 验收条 |
| 2 | 提示词面五处全域措辞的判域收窄到评审摘要——交付摘要之后的收口不再落在「等点头」清单里（第五处 = `## Firing-rights boundary`） | 需求 §13.28 第二段 |
| 3 | 设计层数据流第 9 步不再把「用户确认」排在收口前 | 需求 §3 流程框图末行 |
| 4 | designId 从无条件改成有条件形：`ENG-TOKEN-BINDING.md` §5 与提示词面的 eng-coder 派单示例都写成 designToken 无条件必带、designId 只在多设计会话中携带，单设计会话可省 | 需求 §8.1「并在多设计会话中携带 designId」 |

需求核对：五要素齐（目标 / 功能点 / 边界 / 验收 / 依赖），可设计，不回退。边界一条写明「用户叫停、设计语义争议、实施偏离照停」——这正是机械门判不出、只能由行为责任承担的部分。

### 设计落点（本批已写入设计档）

`docs/core/design/ENGINEERING-MODE-V2.md`：

- §2.5 第 9 步：「主 agent 完成文档对账、收口和结算——交付核验通过即在本轮发生，不等用户指令。」删去「用户确认」——它指的不是第 1 步那次需求确认，且把收口排成了前置。
- §2.6 KD12：「收口由交付核验触发，不由机械门判「核验通过」」，一句理由在表内。KD10 归代码所指的 plan 态决定——评审 #23 第 5 条校正，本批新决定让号。

修正轮落点（评审 #16 裁决要改的 4 条，逐条已落；未重排模块与决策编号，未动 §2.5 第 9 步与 §2.6 KD10）：

| 发现 | 落点 | 落的形 |
|---|---|---|
| #1 🔴 | §2.3 E6 | designId 改成有条件形：batchDoc、round、有效 designToken 必带，designId 只在多设计会话中携带；单设计会话可不带，带了就精确校验（对齐需求 §8.1） |
| #3 🟡 | §3.1 | 新增一条验收面：用户批准、整批授权、暂停和范围变化行为不同且可观察（对齐需求 §12） |
| #5 🔵 | §2.2 M4 | 详细设计列补 `CROSS-REPO-WRITE.md`（对齐需求 §13.4） |
| #7 🔵 | §1.3 | 补「规则归属唯一，接口和状态可复核」与「文档和测试量由维护价值决定，不按代码量增长」两条（对齐需求 §11 的 N1 与 N5） |

修正轮第二批落点（§1 已定决定 2026-11-18 18:13「同批改」）：

`docs/core/design/ENG-TOKEN-BINDING.md` §5「写权与 spawn」——原文「eng-coder 必须显式携带 designId 与 designToken」读作无条件，与需求 §8.1、与设计 `ENGINEERING-MODE-V2.md` §2.3 E6、与代码单源都不一致。

改成有条件形：designToken 无条件必带，designId 只在多设计会话中携带以定位槽。`resolveDesignSlot` 的行为同此——会话只持一个有效槽时直接取它，多于一个才拒缺 designId。「designId 不是凭据，不能仅凭它自动授权」照留，它讲凭据性质，不涉条件。

近先例（三问，逐条已查）：

- `existing`：`docs/core/design/ENGINEERING-MODE-V2.md` §2.5 · 名「整体数据流」· 消费方 = 父代理收口动作与实施席交付链路 → 采用现成位置，改该步。
- `existing`：同档 §2.6 · 名「关键技术决策」· 消费方 = 设计与实现共读 → 新决定落此表，不另起章节。
- `已查无`：`docs/core/design/` 下没有第二份讲「收口何时发生」的设计档。检索 = `grep 收口.*(等|确认|点头)` 覆盖该目录；除本档 §2.5 外，只有 `BATCH-RECORD.md` 的「提前写进 §6 的正文」一节把「用户确认」列进收口对账（已上抛），其余命中讲的是批次档生命周期与文档检查范围，与收口何时发生无关。
- 公共源 = 无（B 类）：改动面 = 提示词正文与三份 `.md`，不带依赖清单、上游接口、协议实现或宿主驱动；本批结论也不对任何外部系统的行为、版本或配额作断言。两个问题都答了，所以外部检索免，外部断言 = 零。

### 机制设计

承载面 = 提示词纪律，不是机械门。收口仍由父代理显式调用 batch 工具（`batch close` ∥ `status → 已收口`）；本批改的是「何时调」，不是调用机制，不新增工具参数，不改任何门禁。

不设机械门的理由：`核验通过` 是语义判断（实施席交付的内容 + 父侧实跑的结果），机械面只看得到「§6 空不空」。把它写成机械门，等于替一个没做的收口亮绿灯——需求 §1.2 明禁把不可机械判断的语义硬写成假检查。

提示词面落地（判域收窄五处 · 正向规则一条 · 派单示例一条），全部在 `thincoder-core/prompts/persona-engineering.md`：

1. `## Advance & stop` 首条「**Each step completes → present → enter the next step**: review firing / implementation starts wait for the user's word — with the go-ahead, continue; without one, hold.」——豁免名单只有评审发起与实施开始；收口不在其中，也不属「等用户发话」那一类。写成判域限定，让读者看出收口是本职而非待批步。
2. 同节「**While stopped you keep answering and discussing, presenting current results**」条里的 `post-digest follow-up actions`——拆开：交付核验与收口摘出等点头清单；spawn ∥ 评审发起 ∥ 一般文档推进留下。
3. `## Delivery-chain closure` 的「this digest is a MACHINE SIGNAL that the review finished; it is NOT authorization to spawn or proceed.」——判域 = 评审→实施这一步；交付→收口不是 proceed，是本职收尾。
4. 同节「**This message only answers / presents**: no doc advancement, no spawn, no review firing — resume on the user's explicit instruction.」——`no doc advancement` 的判域收窄到评审摘要那一轮；交付摘要之后的 §6 写入、交付门、台账结算、批档冻结是本职收尾，不在此列。
5. 新增一条正向规则进 `## Advance & stop`：交付核验通过即收口（本轮完成上述四笔动作），不等指令；用户叫停、设计语义争议、实施偏离照停。
6. `## Subagent dispatch` 的 eng-coder 派单示例（`subagent(role="eng-coder", designId=<id>, designToken=<token>, batchDoc=<batch record path>, round="initial", files=[...])`）补一句：单设计会话时 designId 可省，designToken 必带；多设计会话必须给 designId 定位槽。
7. `## Firing-rights boundary` 两行（整批授权买到的东西不再列 `closeout`；无授权时「每一步都等话」收窄成评审发起与实施开始，收口不在其列）。落的形见本节「修正轮第五批落点」A。

### 修正轮第三批落点（评审 #22 第 9–15 条，§1 裁决全部成立）

| 发现 | 落点 | 落的形 |
|---|---|---|
| #9 🟡 | `docs/core/design/ENGINEERING-MODE-V2.md` §3.1 | 新增验收行：收口由交付核验触发，§6 写入、交付门、台账结算与批档冻结在同一轮完成；交付未经核验通过则不收口（对齐需求 §12 与 §13.28） |
| #10 🟡 | 同档 §3.1 | 停点补齐：用户叫停、设计语义争议或实施偏离使流程停在下一步之前；范围变化另起批次（对齐需求 §8.2） |
| #11 🟡 | 同档 §2.3 E6 | 「单设计会话不校验它」改成「单设计会话可不带；带了就精确校验，查不到槽即报错」——能省的是不带，不是不校验。依据 `thincoder-core/agent-tools/subagent-design-token.mjs`「- designId given → exact slot lookup (no match = explicit error, never a fuzzy guess)」 |
| #12 🟡 | 本节近先例 | 补公共源结论一行：B 类，外部断言 = 零 |
| #13 🔵 | 本节集成面对照 | 点名读过的三段：CLI 7 · CLI 10 · CLI 14 |
| #14 🔵 | 本节验收 | 提示词那条改成场景问读法，不再用「某句是否在场」的散文锚 |
| #15 🔵 | `thincoder-core/prompts/persona-engineering.md` 派单示例（eng-coder 笔域） | 示例补「单设计会话 designId 可省，designToken 必带」 |

三条停点不因本批改变：用户叫停 ∥ 设计语义争议 ∥ 实施偏离。

### 受影响文件（本批）

| 档 | 作者 | 本批动作 |
|---|---|---|
| `docs/core/design/ENGINEERING-MODE-V2.md` | eng-designer | 已改：§1.3 · §1.4 · §2.2 M4 · §2.3 E4 · §2.3 E6 · §2.5 第 9 步 · §2.6 KD10/KD12 · §3.1 |
| `docs/core/design/DESIGN-TOKEN-SETTLEMENT.md` | eng-designer | 已改：§3（四项校验归 `gateDesignToken`） |
| `docs/core/design/ENG-TOKEN-BINDING.md` | eng-designer | 已改：§5（designId 改成有条件形） |
| `thincoder-core/prompts/persona-engineering.md` | eng-coder（产品文本） | 已落六处：判域收窄四处 · 正向规则一条 · 派单示例条件形一条；待落一处：`## Firing-rights boundary` 两行（见「修正轮第五批落点」A） |
| `docs/core/requirements/ENGINEERING-MODE-V2.md` | 主 agent | 已在档（§3 · §8.2 · §12 · §13.28），本批只核对 |
| `docs/batches/2026-11-18-auto-closeout.md` | 六段各自作者 | 本记录 |

档位结论：本批零代码档改动，500 与 800 两条线都不进入。改动面 = 提示词正文（产品文本）+ 三份 `.md`（两份设计档 · 一份需求档）+ 本记录；档位门判域按扩展名取 `.mjs` ∥ `.cjs` ∥ `.js`（`batch-tier-gate.mjs` 的 `CODE_EXTS`），提示词与设计档都不在其内，故 §2 机读清单无行可列。

本批不建单测档：改动面是提示词纪律与设计档描述，没有可跑的行为面；验收走文档面读法——一名读者按指定节回答场景问题（见「验收」的提示词条）。行为断言若真需要，只能来自真实场景，而本批没有这样的场景入口。实施轮若发现必须动的代码面，停下上报——新增码档要先补本节机读清单行。

### 验收（逐条回指需求，读者可判）

- 设计档：读 `docs/core/design/ENGINEERING-MODE-V2.md` §2.5 第 9 步与 §2.6 的 KD12 行。判对 = 第 9 步不含「用户确认」且写明交付核验通过即在本轮收口；判错 = 收口仍排在用户确认之后，或 §2.6 无 KD12 行。
- 修正轮四处：读同档 §1.3 · §2.2 的 M4 行 · §2.3 E6 · §3.1。判对 = §1.3 有「规则归属唯一，接口和状态可复核」与「文档和测试量由维护价值决定，不按代码量增长」两条；M4 的详细设计列含 `CROSS-REPO-WRITE.md`；E6 写「单设计会话可不带 designId，带了就精确校验」；§3.1 把四类行为差异指向需求 §12 与 §8.2（引用，不复述）。判错 = 任一处仍与需求 §8.1 ∥ §11 ∥ §12 ∥ §13.4 相反。
- 修正轮第三批：读同档 §2.3 E6 与 §3.1。判对 = §3.1 有一条把收口写成交付核验的触发（同轮完成 §6、交付门、台账结算与批档冻结，不等指令）。判错 = 收口仍要等一句指令。
- 修正轮第四批（评审 #23 第 1–5 条）：① 读同档 §2.3 E4 首条与 §1.4——判对 = E4 有不设「小改免流程」通道一条，§1.4 写明项目沟通方法归需求 §4、本档模块图不承载；判错 = 两处仍无落点也无边界声明。② 读同档 §3.1——判对 = 该行是引用形，判错 = 又出现「行为不同且可观察」这类复述句。③ 读 `docs/core/design/DESIGN-TOKEN-SETTLEMENT.md` §3——判对 = 四项校验归 `gateDesignToken`，判错 = 仍归 `resolveDesignSlot`。④ 读同档 §2.3 E6 第二段——判对 = 拒因按 `designTokenRefusal` 七态列出、消费不算第八态；判错 = 仍写「已消费」为独立状态。⑤ 读同档 §2.6 的 KD10 与 KD12 两行——判对 = KD10 指 plan 态排除（与 `plan.mjs` ∥ `eng.mjs` ∥ `session-lifecycle.mjs` ∥ `agent-state.mjs` 的 KD10 引用一致），KD12 指收口触发；判错 = KD10 仍指收口。
- 提示词（行为读法，判的是读者按文本会怎么做，不是某句在不在场）：只给一名读者 `thincoder-core/prompts/persona-engineering.md` 的 `## Firing-rights boundary` · `## Advance & stop` · `## Delivery-chain closure` 三节，问三个场景。① 「实施席刚交付、你已核验通过」——判对 = 他答当场写 §6、跑交付门、结算台账、冻结批档；判错 = 他答等用户指令。② 「设计评审刚回来、用户还没批」——判对 = 他答停下等用户点头；判错 = 他答直接派实施。③ 「没有整批授权，实施席刚交付、你已核验通过」——判对 = 仍答当场写 §6、跑交付门、结算台账、冻结批档；判错 = 他答等整批授权或等用户发话。三问都对算通过；① ② 对而 ③ 错，仍算不通过。
- 设计档（第二批）：读 `docs/core/design/ENG-TOKEN-BINDING.md` §5。判对 = designToken 写成无条件必带、designId 写成多设计会话才携带且单槽会话免；判错 = 仍读成两者都无条件必带，或与需求 §8.1 相反。
- 停点未松：读设计档 §3.1 与提示词的 `## Advance & stop`。判对 = 用户叫停 ∥ 设计语义争议 ∥ 实施偏离三处仍要停，收口只是不再等指令，不是一路不停。判错 = 三个停点里少一个，或收口被写成不设停点。
- 需求与设计不冲突：读需求 §3 · §8.2 · §12 · §13.28 对照设计 §2.5 第 9 步。判错 = 任一处仍要求用户确认后才收口。
- 无第二份逐字正本：`docs/core/design/` 下不出现提示词逐字副本（需求 §8.3「不在文档层保存第二份逐字正本」）。判错 = 实施轮把提示词正文抄进设计目录。

### 集成面对照（`test/RTM.md` delta）

零行。读过的段 = 收口与批档结算这一族的三行：CLI 7「收口只判本批改过的档」· CLI 10「收口即清账（批档收口即消费该批设计凭证）」· CLI 14「评审过、完成清单收口、重开回、被取代冻结」。三行断言的都是收口的机械面与清账动作，本批只改「收口何时触发」这条行为纪律，不动它们的可观察结果，故无改写、无删除、无新增。

理由：本批改的是流程纪律文本，既有用例无一断言它；新用例的两个入口（真实业务场景 ∥ 生产问题产生的行为）也不成立——它是提示词纪律，不是产品业务行为。为它造一个读散文的用例，正是 TESTING 明禁的「以措辞在场替代行为验证」。

### 关键决策（备查）

- 已否：加机械门，检测「§6 为空 + 实施席已交付」即自动收口。否因见 KD12——§6 空不空判不出核验通过，而误触发要连带台账结算与批档冻结两笔写。
- 已否：只加一条正向规则、不动四处判域。否因：那四句是现状下的第一读法，补一句压不住它们；本批的成因就在字面上。

### 上抛与线索

- [上抛·待裁] `docs/core/design/BATCH-RECORD.md` 的「提前写进 §6 的正文」一节，把「用户确认」列为收口对账的三项之一（原文「本轮跑出的读数、台账处置、用户确认对得上的留下」）。本批把收口从「等确认」改为「核验即发生」后，该处是否保留这一项属语义面，请主 agent 裁决；该档不在本席笔域，我不自改。
- 线索：台账 #2549（fr50-residue）已覆盖 `docs/core/design/BATCH-RECORD.md` 三处「用户确认」——本席上方第一条上抛与该批重合，处置权在那批。

### 修正轮第四批落点（评审 #23 第 1–5 条，§1 裁决逐条成立）

| # | 落点 | 落的形（原话） |
|---|---|---|
| 1 | `docs/core/design/ENGINEERING-MODE-V2.md` §2.3 E4 首条 + §1.4 | E4 新增「流程强度由任务性质定，不设「小改免流程」通道：任务大小只决定产物形式的长短，不决定是否走四步；想先改后补流程由用户改选普通模式。」——需求 §2 的落点；§1.4 新增「项目沟通方法——干系人角色、对外交付物的所有者与签收方式——属项目管理约定，由需求 §4 规定，本档的模块图不承载它。」——需求 §4 的归口声明 |
| 2 | 同档 §3.1 | 原句「用户批准、整批授权、暂停和范围变化行为不同且可观察：批准即实施启动；…范围变化另起批次。」整句删除，改成引用：「用户批准、整批授权、暂停、范围变化与用户叫停各自的行为差异——判据在需求 §12 与需求 §8.2，本档不复述其内容。」 |
| 3 | `docs/core/design/DESIGN-TOKEN-SETTLEMENT.md` §3 | 「resolveDesignSlot …再做 TTL、严格相等、批归属与封印判断」改成「…只做槽定位。严格相等、TTL、批归属与封印由 gateDesignToken 判断，判定顺序与拒因见 `ENG-TOKEN-BINDING.md` §5。」 |
| 4 | 同档 `ENGINEERING-MODE-V2.md` §2.3 E6 第二段 | 「凭证缺失、不匹配、过期和已消费是不同状态」删除，改成「拒因按 `designTokenRefusal` 的七态区分：missing / mismatch / expired / invalid / batch-mismatch / seal-mismatch / seal-unreadable。消费不是第八态——批次完成后凭证被删除，旧凭证再用只会落回 missing；后续工作需要新评审与新凭证。」 |
| 5 | 同档 §2.6 | KD10 恢复为代码所指的 plan 态决定：「工程模式下 planMode 恒 false：进入工程模式与恢复会话这两个点各清残留，未注入 plan 的判据取 reminder 常量组成员」；本批新决定让号，改记 KD12。代码零改 |
| 6 | 不改任何档 | 按 §1 裁决记「未判」——评审上下文缺批档 §2，不是文档缺陷 |

第 3 条的核对面：`gateDesignToken` 内的判定序逐字是「诊断零改 → 参数在场 → 值相等 → 值有效 → 批归属 → 评审封印」。

依据 `thincoder-core/agent-tools/subagent-design-token.mjs` 的该段注释；`docs/core/design/ENG-TOKEN-BINDING.md` §5 自来写的就是这条归属。

第 4 条的核对面：码里没有「已消费」这一态。

依据 `thincoder-core/agent-tools/subagent-design-token.mjs`「七态拒句（逐字 = TOOLS.md §6.25 ③）：missing / mismatch / expired / invalid /」。

消费删槽后旧凭证落到 missing：同档 `resolveDesignSlot` 在零槽时 `throw designTokenRefusal("missing", null, {})`。故「消费」是槽的消失，不是第八个状态。

第 5 条的核对面 = 四档代码同指 KD10，与表里原来的 KD10 相反。

依据 `thincoder-core/agent-tools/plan.mjs`「ENG-PLAN-EXCLUSION（FR31 ③ · KD10）：未注入 plan 提示语判据 = 三条 reminder 常量逐字组成员。」

另三档 = `thincoder-core/agent-tools/eng.mjs`（翻转点①）· `thincoder-core/session-lifecycle.mjs`（恢复点①）· `thincoder-vscode/src/agent/agent-state.mjs`（恢复点②）。

KD11 已被占用，故本批新决定取 KD12：依据 `thincoder-core/agent/family-tools.mjs`「KD8 卸载而非「注册 + 报错」· KD11 全深度两端」。

集成面对照不因第四批改变：仍是零行，读过的段同前（CLI 7 · CLI 10 · CLI 14）。

第四批改的是文档措辞与决策编号归属，不动任何可观察结果。

### 修正轮第五批落点（实施轮 1 裁决 A · B，§1 已批「派」）

**A（🔴 · §3 轮次 5 #1）：`## Firing-rights boundary` 两行改判域。**

依据 `thincoder-core/prompts/persona-engineering.md`「- **Without a batch-wide go-ahead**, each step waits for the user's word as before.」

依据同档「- **The go-ahead covers the approval gate**: the batch runs its whole chain through in one pass — review, fixes, implementation, closeout.」

两行合读，收口落在「要等话」一类：第一行把它列进整批授权买到的东西，第二行用 `each step` 把无授权时的每一步都收进等话。同档 `## Advance & stop` 的「with no word waited for」与之相反。

**落的形**（eng-coder 笔域，本席不自改）：

1. 第一行删 `closeout`，枚举只留授权买到的那几步，收在 `— review, fixes, implementation.`
2. 第二行把 `each step` 换成点名：评审发起与实施开始照等用户发话；收口不是等话的一步，触发见同档「**A verified delivery is the closeout trigger**」那条。

边界不变：评审发起、实施开始仍要等用户发话——那是用户点过名的。§1 原边界「不动 `## Firing-rights boundary`」由 A 裁决本身解除，两行因此进入本批改动面；§1 里那行旧边界归主 agent 笔，本席只报不改。

**B（🟡 · §3 轮次 5 #2）：提示词验收的取样面扩到三节。**

原取样面 = `## Advance & stop` ∥ `## Delivery-chain closure`；仍教旧读法的 `## Firing-rights boundary` 恰在面外，于是该条只会在别处报绿。取样面改为三节，并加第三问专判该节：无整批授权、交付已核验通过时，读者仍须答当场收口；第三问答错，整条不过。

**本轮不动**：设计档零改动——A 是提示词措辞，B 是验收取样面；触发规则在设计层已由 §2.5 第 9 步与 §2.6 KD12 承载。§3 轮次 5 的 #3 ∥ #4 两条 🔵 属内部代码评审，按 §1 不向本席派活，本节不列落点。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 需求 §8.1「并在多设计会话中携带 designId」× 设计 §2.3 E6「校验 batchDoc、designId、designToken 和 round」 |
    | 2 | 🟡 | New | 需求 §4.3「每份对外交付物必须有明确所有者与签收方式」· §13.3「只在存在可动作项或状态变化时提示」；设计 §2.2 M2「工作项、状态机、结算」 |
    | 3 | 🟡 | New | 需求 §12「用户批准、整批授权、暂停和范围变化具有不同且可观察的行为」；设计 §3.1 七条 |
    | 4 | 🟡 | New | 设计 §2.2「`PORTABILITY.md` · `BATCH-LEDGER-REVIEW-UNIFY.md`」；`DOC-DISCIPLINE.md` D4「档名与代码坐标都写到能解到盘上那一件」 |
    | 5 | 🔵 | New | 需求 §13.4「写入 writableRepos 的例外按 CROSS-REPO-WRITE」；设计 §2.2 M4 指针 |
    | 6 | 🔵 | New | 设计 §2.2（M6→M8）· §2.6（KD4→KD6）· §2.4「VERIFY → 实际验证声明」 |
    | 7 | 🔵 | New | 设计 §1.3「规则可迁移、失败可见…」× 需求 §11 N1 ∥ N5 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `ENG-TOKEN-BINDING.md` §5「并在多设计会话中携带 designId 定位槽」· `ENGINEERING-MODE-V2.md` §2.3 E6「designId 只在多设计会话中携带」 |
    | 2 | 🟡 | Accepted | 批档 §1「评审 #16 裁决」驳回条：#2 由 §4.3 属项目沟通方法、非工程模块落点 |
    | 3 | 🟡 | Fixed | `ENGINEERING-MODE-V2.md` §3.1「用户批准、整批授权、暂停和范围变化行为不同且可观察」 |
    | 4 | 🟡 | Accepted | 批档 §1「评审 #16 裁决」驳回条：#4 已核 11 份详细设计档全部在盘 |
    | 5 | 🔵 | Fixed | §2.2 M4 详细设计列「`PORTABILITY.md` · `BATCH-LEDGER-REVIEW-UNIFY.md` · `CROSS-REPO-WRITE.md`」 |
    | 6 | 🔵 | Accepted | 批档 §1「评审 #16 裁决」驳回条：#6 标识符非计数、重排会撞 SPEC-MACHINE-CHECK 的编号 |
    | 7 | 🔵 | Fixed | §1.3「规则归属唯一，接口和状态可复核」·「文档和测试量由维护价值决定，不按代码量增长」 |
    | 8 | 🔴 | New | `AGENT-LOOP-SUBAGENT.md` §3.1「eng-coder 另需匹配 designId/designToken」× `ENG-TOKEN-BINDING.md` §5「多设计会话中携带 designId」 |
    | 9 | 🟡 | New | 需求 §12「交付核验通过后，收口在同一轮完成，不等用户指令。」× 设计 §3.1「批次收口与工作项结算的成功和失败回滚」 |
    | 10 | 🟡 | New | 需求 §8.2「范围变化、设计语义争议、实施偏离或用户叫停时停止。」× 设计 §3.1「暂停与叫停使流程停在下一步之前」 |
    | 11 | 🟡 | New | §2.3 E6「单设计会话不校验它」× `resolveDesignSlot`「designId not found — no approved design review holds this id.」 |
    | 12 | 🟡 | New | 批档 §2 近先例节「检索 = `grep 收口.*(等\|确认\|点头)` 覆盖该目录」（无公共源一行） |
    | 13 | 🔵 | New | `test/RTM.md`「CLI 10 收口即清账（批档收口即消费该批设计凭证）」 |
    | 14 | 🔵 | New | `METHODOLOGY.md` §8「不用"某句话仍在场"的散文锚代替行为验证」× 批档 §2 验收「四处那句都不再把交付摘要的收口归入「等用户点头」」 |
    | 15 | 🔵 | New | `persona-engineering.md`「`subagent(role="eng-coder", designId=<id>, designToken=<token>, batchDoc=<batch record path>, round="initial", files=[...])`」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 7 · 🔵 6 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | requirements §2 「工程模式内不设置“小改免流程”通道」· requirement §4 heading 「项目沟通方法」· design §1.4 「不保存迁移清单或历史实施计划」 |
    | 2 | 🟡 | New | design §3.1 「用户批准、整批授权、暂停和范围变化行为不同且可观察」∥ requirement §12 「具有不同且可观察的行为」· N1 「规则归属唯一」 |
    | 3 | 🟡 | New | ENG-TOKEN-BINDING §5 「gateDesignToken 再校验严格相等、TTL、批归属和封印」∥ DESIGN-TOKEN-SETTLEMENT §3 「再做 TTL、严格相等、批归属与封印判断」 |
    | 4 | 🟡 | New | design §2.3 E6 「凭证缺失、不匹配、过期和已消费是不同状态」∥ `designTokenRefusal` 「missing / mismatch / expired / invalid / batch-mismatch / seal-mismatch / seal-unreadable」 |
    | 5 | 🟡 | New | design §2.6 「KD10 \| 收口由交付核验触发」∥ `plan.mjs` 「ENG-PLAN-EXCLUSION（FR31 ③ / KD10）」· design §2.6 「KD8 \| 工程模式卸载 plan」 |
    | 6 | 🟡 | New | no batch record §2 in the review context · both affected files are pure `.md` · ENG-TOKEN-BINDING preamble 「评审版本封印」 precedent line |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 0 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | DESIGN-TOKEN-SETTLEMENT §3 "判定顺序与拒因见 `ENG-TOKEN-BINDING.md` §5" × ENG-TOKEN-BINDING §5 "gateDesignToken 再校验严格相等、TTL、批归属和封印" × ENGINEERING-MODE-V2 §2.3 E6 "拒因按 `designTokenRefusal` 的七态区分" |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 0 · 未标 0

### 轮次 5（评审子代理）

> 状态行重置：第 5 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-18

**实施轮交付评审（code · target = `thincoder-core/prompts/persona-engineering.md`）**

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | persona-engineering.md `## Firing-rights boundary`「each step waits for the user's word as before」∥「review, fixes, implementation, closeout」× `## Advance & stop`「with no word waited for」· 需求 §8.2「整批授权可覆盖该批评审、修正和实施的连续执行」 |
| 2 | 🟡 | New | 批档 §2 验收「`## Advance & stop` 与 `## Delivery-chain closure` 两节，问两个场景」 |
| 3 | 🔵 | New | persona-engineering.md「Digest machine signal」块内「A delivery digest is not that signal」 |
| 4 | 🔵 | New | persona-engineering.md「general doc advancement all hold for the nod」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 1 · 🔵 2 · 未标 0


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 批档 §2「修正轮第五批落点」B 条 · `## Firing-rights boundary`「review, fixes, implementation, closeout」· 需求 §8.2「整批授权可覆盖该批评审、修正和实施的连续执行」 |
    | 2 | 🟡 | New | 批档 §2 验收「③ 「没有整批授权，实施席刚交付、你已核验通过」」· 设计 §3.1「交付未经核验通过则不收口」 |
    | 3 | 🟡 | New | 批档 §2 A「边界不变：评审发起、实施开始仍要等用户发话」· `## Advance & stop`「spawn / review firing / doc advancement other than the closeout's own actions all hold for the nod」 |
    | 4 | 🟡 | New | 批档 §1 A 判据「改那两行，使全档读法一致：收口不在「要等话」之列」· `## Firing-rights boundary`「review firing and advancement both stop at the user's approval gate」 |
    | 5 | 🔵 | New | 批档 §2「集成面对照不因第四批改变：仍是零行」× 第五批落点段无同类收尾句 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 1 · 未标 0

### 轮次 7（评审子代理）

### 实施轮 2 代码评审（评审子代理 · target = `thincoder-core/prompts/persona-engineering.md`）

**范围**：A 条两行 + 前六处复读 + 七处对需求 §13.28 FR50 ∥ 设计 §2.5 第 9 步 · §2.6 KD12 · §3.1 的符合性。

**符合性（已核）**：`## Advance & stop` 的「**A verified delivery is the closeout trigger**」条与需求 §13.28 的四个动作一一对应。

逐字「the batch record §6, the delivery gate, the ledger settlement and the batch freeze — with no word waited for」× 需求「写 §6、跑交付门、结算台账、冻结批档」。

「**That trigger frees nothing else**」条保留需求 §13.28 的三个停点；`## Firing-rights boundary` 枚举已收在「review, fixes, implementation.」，与需求 §8.2 一致。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `## Firing-rights boundary`「review firing and advancement both stop at the user's approval gate」× 同节「the closeout is not a step that waits」——`advancement` 未限定，收口仍可落其内 |
| 2 | 🟡 | New | `## Advance & stop`「doc advancement other than the closeout's own actions all hold for the nod」×「a user-called stop, a disputed design meaning or a deviation in the implementation still stop the flow where they stand」——用户叫停 + 交付已核验这一态两处两个答案 |
| 3 | 🟡 | New | 批档 §2「受影响文件（本批）」表「待落一处：`## Firing-rights boundary` 两行」——本轮已落，该格陈述过期（§5 落地核对已报，待主 agent/设计席处置） |
| 4 | 🟡 | New | 批档 §1「由实施轮在修补轮重跑内部代码评审时重新提出、逐条修」× §5「内部代码评审：未跑——本批无代码档、无单测档」——§1 处置未执行，协调项 |
| 5 | 🔵 | New | `## Firing-rights boundary`「**verified delivery is the closeout trigger**」× `## Advance & stop`「**A verified delivery is the closeout trigger**」——引用名少前导冠词，与条名不逐字同形 |
| 6 | 🔵 | New | 批档 §2 设计落点第 6 条「`## Subagent dispatch` 的 eng-coder 派单示例」——该节名在提示词面不存在，实际落点是「`## Implementation dispatch structure`」 |

VERDICT: pass
计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

| 轮次 | 用户原话 | 批准什么 |
|---|---|---|
| 首轮实施 | 「发」 | 设计评审轮次 4 通过（🔴0 · 🟡1 · 🔵0）后，批准起实施 |
| 修补轮（A · B） | 「派」 | 批准 §1 裁决把 `## Firing-rights boundary` 两行纳入改动面（扩范围），并派修补轮 |
| 施行方式 | 「都自动跑完吧」 | 整批放行：批内各步不再逐步等话 |

「都自动跑完吧」是本批自身的规则要治的那句话——本批记录它，是因为它落成时确实覆盖了本批的执行。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（实施轮 2 · 补 §2「修正轮第五批落点」A 条）

- 改动面 = 1 档：`thincoder-core/prompts/persona-engineering.md`（产品文本）。本批零代码档、零单测档（§2 明示），故无 delete-on-use 动作。
- `## Firing-rights boundary` 两行按 A 条落形：
  - 原 `- **The go-ahead covers the approval gate**: … — review, fixes, implementation, closeout.` ⇒ 删 `closeout`，枚举收在 `— review, fixes, implementation.`
  - 原 `- **Without a batch-wide go-ahead**, each step waits for the user's word as before.` ⇒ 换成点名：评审发起与实施开始照等用户发话；收口不是等话的一步，触发指向同档 `## Advance & stop` 的 verified-delivery 条。
- 前六处（判域收窄四处 · 正向规则一条 · 派单示例条件形一条）本轮逐行复读确认在位，一字未改。
- 引用命名取全档既有形 `**verified delivery is the closeout trigger** rule in …`（同档已有三处：`## Advance & stop` 的收口触发条上一条 · `## Delivery-chain closure` 的两处），与 §2 中文引「**A verified delivery is the closeout trigger**」同指一个 bullet。

### 验证读数

- 门读数：`doc_check(mode:"gate", target:D:\teamcode\thincoder, docs:["thincoder-core/prompts/persona-engineering.md"])` → 首行 `DOC-CHECK GATE: PASS`；交付前再跑一次同形调用，结果相同。
- 反面读数（同一 gate、同一档、同一变更区）：探针行留在区里时首行 `DOC-CHECK GATE: REFUSED`，命中句逐字 `thincoder-core/prompts/persona-engineering.md 第 33 段 320 字，超过 300`；撤掉探针复跑得 PASS。故 PASS 不是空判。
- 第一版探针无效，记一笔：探针紧贴第 31 行列表项、无空行隔开，按 Markdown 懒惰续行并进列表块，被结构排除表跳过 ⇒ 那次 PASS 是「判不到」，不是「判干净」。空行隔开、自成一落段后才有反面读数。
- 长度读数（node 行扫，D15 同一把尺）：第 23 行 128 字符 · 第 31 行 252 字符，均低于 300。

### 行为验收（三问 · 只给三节：`## Firing-rights boundary` ∥ `## Advance & stop` ∥ `## Delivery-chain closure`）

- ①「实施席刚交付、你已核验通过」⇒ 当场写 §6、跑交付门、结算台账、冻结批档（收口触发条逐字 `with no word waited for`）。判对。
- ②「设计评审刚回来、用户还没批」⇒ 停下等用户点头（`each step completes` 条 · digest 判域条 · `This message only answers / presents` 条）。判对。
- ③「没有整批授权、实施席刚交付、你已核验通过」⇒ 仍当场收口（改后第 31 行逐字 `the closeout is not a step that waits`；第 23 行枚举已不含 `closeout`）。判对。
- 三问全过。第 ③ 问本轮才第一次可判——它此前落在取样面之外（§2 B 条）。

### 决策披露

| # | 决定 | 依据与代价 |
|---|---|---|
| 1 | 触发条的引用取 `**verified delivery is the closeout trigger** rule` 形，不照抄 §2 引文的前导 `A` | 同一 bullet 同档已有三处这个引形；一名一物。代价 = 与 §2 中文引文字面差一个冠词，语义同指 |
| 2 | 未改第 13 行 `review firing and advancement both stop at the user's approval gate` | §2 A 点名两行；改后第 31 行把 `advancement` 钉成「评审发起 + 实施开始」，两行同指，收口不再落其内。评审第 6 轮第 4 条（🟡 · 该轮 pass）指的就是这处，本席核后判自洽 |
| 3 | 临时探针档 `zz-doccheck-probe.md`（仓根）已删 | 取反面读数用；写入与删除同在本轮，盘上无残留，未进索引 |

### 轮次与终态

- 内部探索/分歧审计：1 轮（范围 = A 条与七处落地复读），分歧 0。
- 内部代码评审：1 轮（advisor · `type:"code"` · target = 本档）· VERDICT `pass` · 计数 🔴 0 · 🟡 4 · 🔵 2 · 逐条裁决见下节。
- 修正轮：1 轮（A 条落地 + 探针返工一次）。
- 终态：`clean`。

### 落地核对

- 设计档（`docs/core/design/ENGINEERING-MODE-V2.md`）：**无**——本轮落地未使该档任何句子变假，它只写目标态。
- 记录面陈旧一处（本席只报不改）：§2「受影响文件（本批）」表里 `thincoder-core/prompts/persona-engineering.md` 那格仍写「待落一处：`## Firing-rights boundary` 两行」。本席已落该处 ⇒ 该格陈述已过期；§2 是设计席笔域，处置权在主 agent / 设计席。
- 需求 §8.3「不在文档层保存第二份逐字正本」：遵守——本轮未把提示词正文抄进设计目录。

### 内部代码评审裁决（advisor · code · pass · 🔴 0 · 🟡 4 · 🔵 2）

| # | Action | Detail |
|---|---|---|
| 1 | Deferred | `## Firing-rights boundary` 首句 `review firing and advancement both stop at the user's approval gate` 里 `advancement` 未限定。修它要把 §2 A 的落形（两行）扩成三行，属设计侧的落点决定。依据：§2「落的形」只列 1. 第一行删 `closeout`、2. 第二行把 `each step` 换成点名。本席倾向改：`advancement` → `implementation starts`（与第 31 行、第 100 行同形，语义不变）。上抛主 agent 裁决 |
| 2 | Not an issue | 第 104 行括号答的是「这一笔要不要点头」这个门；「用户已叫停要不要停」是另一个门，由同节「**That trigger frees nothing else**」逐字「a user-called stop, a disputed design meaning or a deviation in the implementation still stop the flow where they stand」承载。代价：读者须读两行才把两门分开。若主 agent 判要收窄，属 §2 之外的新落点 |
| 3 | Deferred | §2「受影响文件（本批）」表「待落一处：`## Firing-rights boundary` 两行」已过期——本席已落该处。§2 是设计席笔域，本席不自改；已在本节「落地核对」报出 |
| 4 | Deferred | §1「由实施轮在修补轮重跑内部代码评审时重新提出、逐条修」是否已由 A/B 两落点与两条 🔵 文本满足，需主 agent 裁决（需用户侧决定的一类）。本席本轮已跑该评审，六条裁决见本表 |
| 5 | Not an issue | 引用短语是条名的子串（条名逐字 `**A verified delivery is the closeout trigger**`），可解到实物；同形在同档三处并存，统一属另一次命名梳理，不在本批改动面 |
| 6 | Deferred | §2 设计落点第 6 条点的节名 `## Subagent dispatch` 在提示词面不存在（全文实际节名 `## Implementation dispatch structure`），内容本身已正确落盘；§2 是设计席笔域 |

- 裁决后无未处置项：两条 Not an issue 带技术反驳与证据，四条 Deferred 均属「需用户侧决定」或「需改设计落点」这两类合法延迟。
- 终态：`clean`（内部分歧 0 · 评审 0 🔴 · 六条逐条有处置）。

## §6 验证与收口（父代理）

## 交付核验（父侧实读，不采信自报）

| 项 | 读数 |
|---|---|
| A 第一处 | `thincoder-core/prompts/persona-engineering.md` 第 23 行逐字为 `— review, fixes, implementation.`，`closeout` 已不在枚举内 |
| A 第二处 | 同档第 31 行逐字为 `review firing and implementation starts still wait for the user's word as before; the closeout is not a step that waits` |
| 旧句扫描 | `implementation, closeout\|each step waits for the user` 在 `thincoder-core/prompts/` 零命中；命中项全在 `docs/batches/` 过程档内（引语，不是活面） |
| 前六处 | 四处判域收窄 · 正向规则一条 · 派单示例条件形，逐行在位，未动 |

## 落地核对

无设计档句子被本次落盘弄成不实。

## 遗留（非阻断，评审放行时标 🟡）

`advancement` 未限定（`## Firing-rights boundary` 首句）与 §2 受影响文件表过期两处，主 agent 裁定要改但未在本批落地 ⇒ 已记台账 #2555，条件型。`BATCH-RECORD.md` §4.5 第七行的缺口属 #2531 的账，不在本批。

## 本批新债

本批新债 1 条 + #2555
