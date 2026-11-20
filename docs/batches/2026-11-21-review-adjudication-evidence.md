# 2026-11-21 · review-adjudication-evidence
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 00:10「我的要求是『通读评审报告，并且与需求、设计和代码做核实，确认问题是否存在。』」，00:14「这个可以，就按这个，做吧。」。
> 台账 = #2599（core · 归批）。前情 = 2026-11-20-empty-auto-turn-gate.md §6（已收口 2026-11-20）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 72350a3838c8059e1637d3747395d53722e72e63
### 本批条目

1. **判定评审意见那一步要通读 + 三处核实**：主 agent 先读完整份评审报告，再逐条与需求档、设计档、代码并置核实，判定问题是否存在并给出核实位置。
2. **评审可能点对位置而读错含义**：站不住的 finding 给 `Not an issue` 加证据，不派修。
3. **证据来源限定**：子代理报告、自己的记忆、上一轮读数都不算核实依据，没有原文标 `unverified`。

## 需求

主 agent 判定评审意见那一步的提示词要改写。现行条文只要求「读评审点名的位置、拿它引用的那行字判」，两条毛病：

1. **不要求通读整份报告**——逐条看、看一条答一条即可。
2. **把评审自己的引用当检验标尺**——评审把位置点歪、或把一处代码的含义读错时，这条规矩照样放行。

用户要的是：**通读评审报告，并且与需求、设计、代码做核实，确认问题是否存在。**

用户驳回了父代理先前那版（「抄一行原文进答复、拿那行判」），理由：**那样等于把评审报告当圣旨。**

## 已定决定

- **已定决定**：采用下面这份替换稿，正文照录不改字 · 用户原话：「这个可以，就按这个，做吧。」 · 时间：2026-11-21 00:14
- **已定决定**：替换范围是 `## Review convergence` 的开头段，不动该节其余条款（Action 四值、轮次收敛、approval 前必须收口 `Dispatched` 行等） · 父代理据用户批准的范围界定 · 时间：2026-11-21 00:14

**批准稿（照录，实施时逐字落盘）**：

```markdown
### Judging a review

1. Read the whole report first — every finding, before answering any one of them.
2. Check each finding yourself against three sources:
   the requirement document, the design document, and the code.
3. State whether the problem exists, and show where you checked.

A reviewer can name a real place and still be wrong about what it means.
A finding that does not hold up gets `Not an issue` with the evidence — not a fix.

What does not count: a subagent report, your memory, last round's reading.
```

## 自动推进行

- **自动推进**：已授权 · 范围 = 本批 #2599 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 起算 2026-11-21 00:14 · 用户原话：「这个可以，就按这个，做吧。」

## 勘察

**库内 = 已查**：

- `评审意见 adjudicate 核实 evidence` → `persona-engineering.md` §`## Review convergence`（第 306 行起）、`persona-engineering.md` 主链第 4 步（第 123 行）、`knowledge/normal-delivery-collaboration.md` 第 5–6 行。
- `subagent report evidence 线索` → `knowledge/evidence-discipline.md` 第 21 行「Treat summaries, subagent reports and memory entries as leads, not evidence.」

**库外 = B 类**：改动面 = `thincoder-core/prompts/persona-engineering.md` ∥ `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`；外部断言 = 零。

## 父代理已核的事实

- **现行条文原文**（`persona-engineering.md` §`## Review convergence` 首句）：「Resolve each finding's coordinate before you adjudicate it: read the place the finding names — file, section, symbol or block — and judge the finding on what is there.」
- **同一条规则的第二陈述处**（`knowledge/normal-delivery-collaboration.md` 第 6 行）：「A finding that comes back in a later round is a fresh adjudication: read the named coordinate again before you re-send the fix — last round's reading does not carry over.」
- **证据纪律已有一条相邻条文**（`knowledge/evidence-discipline.md` 第 21 行）：「Treat summaries, subagent reports and memory entries as leads, not evidence.」——新稿最后一句与之呼应，**不是新增规则，是把既有规则接到评审判定这一步上**。

## 边界

- 不改评审席自身的行为（`advisor*.md` 一个字不动）。
- 不改 `Action` 四值定义与收敛规则。
- 不改「新语义不进修正轮」「approval 前必须把 `Dispatched` 收敛为 `Fixed`」等既有条款。
- 不新增工具、不改工具描述。
- 不把这条规则搬进 `common.md`——它只约束主 agent 的工程流程，属 persona 面。

## 验收方向

1. 两处同轮改到位：`persona-engineering.md` 与 `knowledge/normal-delivery-collaboration.md`。
2. 批准稿逐字落盘，**不改词、不删句、不并句**。
3. `thincoder-core/prompts/**` 的行按句或从句断行，不把一段塞成一行（该目录按行判段落，规则见 D21）。
4. 改后该节读起来能直接照做：通读 → 三处核实 → 说结论并给出核实位置。
5. 既有 Action 四值与收敛条款在改后仍自洽——尤其 `Not an issue` 的定义要与新稿「拿证据 rebuttal」一致。

### 00:19 · 设计席上抛范围裁定，父代理扩为三处

**上抛事实**：`persona-engineering.md` 的 `## Call chain` 第 4 步现句也是这条判据的一份概括——「Resolve each finding's coordinate, then adjudicate it; the criterion lives in `## Review convergence` and is not restated here.」改后它缺「通读整份报告 + 三处来源核实」，与新判据不矛盾但不完整。

- **已定决定**：`## Call chain` 第 4 步同轮改，采用设计席拟的单行指路句——只换概括、不加语义、仍指回 `## Review convergence` · 父代理据 D11「一条规则在每个陈述它的地方同轮同拍」裁定 · 时间：2026-11-21 00:19
- **已定决定**：替换范围由「`## Review convergence` 开头段」扩为三处——该节开头段 ∥ `## Call chain` 第 4 步 ∥ `knowledge/normal-delivery-collaboration.md`；并要求在 `thincoder-core/prompts/` 全域扫第四处陈述 · 同上 · 时间：2026-11-21 00:19

**评审侧表述不改**：`advisor-*.md` 要求评审按坐标说话是它的职责，不属本规则的陈述处。设计席须确认没把它误算进来。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 本批条目（覆盖）

| 条目 | 覆盖 | 依据 |
|---|---|---|
| #2599 review-adjudication-evidence | 全部覆盖 | 台账行 `在途`、`trigger=归批`、正文指向本档；§1 已定决定四条 = 采用批准稿、替换范围界定为三处（00:19 扩围）、`## Call chain` 第 4 步同轮改、全域扫第四处陈述 |

不入本批：无。#2598（vsc-overlay-lifetime）同在途，对象是 VSC overlay 存活期，与本条不同面、不同档，无共同工作面。

## 设计档落点

规则、理由、边界与提示词落点住 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「裁决评审意见：通读报告、三处核实、说结论」。同一条规则在该档还有三处陈述，随本批同向改：§7.3 的情况表（`Not an issue` 的三个成立面）、§10 的两条验证句（`Not an issue` 的理由不再限「引文不在盘上或坐标对不上盘」）。

## 机制设计

判据三步，顺序固定：通读整份报告 → 逐条拿需求档、设计档、代码三处核实 → 说问题存不存在并给出核实位置。四个 `Action` 都在三步之后才选。

三处提示词落点：

- **工程模式成文处**：`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence (firing / adjudication / rounds)` 节首，替换该节现行开头段整段（现行四句为同一 Markdown 段落），改为下面的批准稿全文。
- **工程模式同档指向处**：同档 `## Call chain` 第 4 步的盘上现句是：4. Read the whole report, then check each finding against the requirement document, the design document and the code; the criterion lives in `## Review convergence` and is not restated here.（逐字取自 `thincoder-core/prompts/persona-engineering.md` 的 `## Call chain`，实施后未再改动）。原句 `4. Resolve each finding's coordinate, then adjudicate it; …` 已退场。
- **普通模式**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 单起 `### Judging a review` 小节，正文照录同一块，位置在 `### Review discipline` 之前（即选 `Action` 之前）；原 `### Review discipline` 里那条裁决前的核实条目（`- **Read the place a finding names before you choose its 'Action'**` 及其两行续行）由本块取代、删除。

批准稿（实施时逐字落盘，不改词、不删句、不并句、不合并行）：

```markdown
### Judging a review

1. Read the whole report first — every finding, before answering any one of them.
2. Check each finding yourself against three sources:
   the requirement document, the design document, and the code.
3. State whether the problem exists, and show where you checked.

A reviewer can name a real place and still be wrong about what it means.
A finding that does not hold up gets `Not an issue` with the evidence — not a fix.

What does not count: a subagent report, your memory, last round's reading.
```

旧段四句逐句有归宿，写在这里备查：

| 旧段句子 | 归宿 |
|---|---|
| `Resolve each finding's coordinate before you adjudicate it: …` | 由批准稿三步取代；坐标那一面仍由需求档 §2.2 的 F22 承载（设计档 §7.1 引）。「拿那里写着什么当标尺」这一层没有新居所——它正是用户点名的毛病。 |
| `A finding names a location; when two places in the file read alike, …` | 无独立居所。它防的是「按记住的位置动手、点名的位置还坏着」；新判据要求逐条拿代码核实，定位正确性不再单独成规。 |
| `The gate covers all four Action values: …` | 两面各有承载：四值不变与「核实不构成驳回」由本节 `Action` 四值定义与 `Do not dismiss a defect as pre-existing.` 承载；「坐标对不上就用读数回答」由 F22 与设计档 §7.1 承载。 |
| `A finding that comes back in a later round is a fresh adjudication: read the named coordinate again before you re-send the fix — last round's reading does not carry over.` | 「上一轮读数不算」在批准稿末行 `What does not count: a subagent report, your memory, last round's reading.` 与设计档 §7.1 的跨轮句；「同一 finding 再次出现是一次新的核实、重派修前重读坐标」在设计档 §7.1 与需求档 F22。 |

同节其余条款一字未动、仍在盘上：`Do not dismiss a defect as pre-existing.`、`Use 'Deferred' only when the user must decide first.`、`Action` 四值定义、轮次收敛条款。

## 受影响文件（机读清单）

```
| 档 | 分拆方案 |
|---|---|
| docs/batches/2026-11-21-review-adjudication-evidence.test.mjs | — |
```

## 受影响文件与测试覆盖

- 改动面 = 两个提示词档（产品面，docRoot 之外）+ 一个设计档（`docs/core/design/ADVISOR-CONVERGENCE.md`，文档面）；唯一码档 = 批旁单测 `docs/batches/2026-11-21-review-adjudication-evidence.test.mjs`（收口删除）。无产品源档、无工具描述、无 `advisor*.md`。
- 档位结论：本批唯一码档不越设计时线 500，按 `docs/core/standards/CODE-TIER.md` §2.1 不进入拆分讨论，机读清单第二列写 `—`；两处提示词档与设计档都是 `.md`，按同档 §1「对象是源代码文件和测试文件，不是文档」没有拆分义务，不入机读清单。
- 换面结论：提示词档属产品面，走 需求 → 设计 → 评审 → eng-coder（持 designToken、批级 go-ahead）；设计档属文档面，本席已写，随评审同判。
- 批旁单测：`docs/batches/2026-11-21-review-adjudication-evidence.test.mjs`（与批档同目录，收口删除）。八条断言：①`persona-engineering.md` 的 `## Review convergence` 节内含批准稿整块，逐字比对；②`normal-delivery-collaboration.md` 含同一块，且 `### Judging a review` 的位置在 `### Review discipline` 之前；③`thincoder-core/prompts/**` 内三条退场句词干零命中（`Resolve each finding's coordinate` ∥ `when two places in the file read alike` ∥ `A finding that comes back in a later round is a fresh adjudication`）；④`### Judging a review` 落在 `## Review convergence` 之后、`### Firing and rounds` 之前；⑤`## Call chain` 第 4 步等于盘上那一行指路句，且该行落在 `## Call chain` 节内；⑥设计档 §7.1 标题与「三处来源」一句仍在盘上；⑦`normal-delivery-collaboration.md` 首行仍是 `aliases: 评审, 交付协作, 交付说明`；⑧判定块末行到 `### Firing and rounds` 之间只有空白，且该标题到 `Use exactly these Action values:` 之间不再开 `##`／`###` 标题。
- 数据断言：本批无。判据、文本与位置都由批准稿与现行档面决定，`no claim needs data`。

## 验收对照

| 需求面 | 验收 | 判法（读者可判） |
|---|---|---|
| 用户原话：「通读评审报告，并且与需求、设计和代码做核实，确认问题是否存在。」（§1 需求节） | A1 批准稿逐字落盘，指向行同拍 | 逐字比对两档中的块与 §1 批准稿，措辞、顺序、断行一致；`## Call chain` 第 4 步为裁定的一行指路句；`thincoder-core/prompts/**` 内 `Resolve each finding's coordinate` 零命中 |
| 同一条 | A2 提示词按句或从句断行 | 读改动区每行，无把一段塞成一行的；`doc_check` 逐行判 ≤300 字 |
| §1 验收方向 4 | A3 该节读起来能直接照做 | 读 `## Review convergence` 节首与同档 `## Call chain` 第 4 步：两处读出同一判据——通读 → 三处核实 → 说结论并给出核实位置；指向处不复述 |
| §1 验收方向 5 | A4 `Not an issue` 三面自洽 | 提示词 `## Review convergence` 的 Action 行（`technical evidence-based rebuttal`）、设计档 §7.3 表、设计档 §10 两条验证句，都不排除「位置对而含义错」这一面 |
| 本批文档面 | A5 doc-check 通过 | `doc_check` gate 对本批改动区 PASS |
| §1 验收方向 2（批准稿逐字落盘）的执行面 | A6 批旁单测被要求执行且全绿 | 跑 `node --test docs/batches/2026-11-21-review-adjudication-evidence.test.mjs` → `ℹ tests 8`、`ℹ pass 8`、`ℹ fail 0`；八条断言逐条对应上文 ①–⑧ |

## 关键决策

- **换掉的是 `## Review convergence` 的开头段整段，不是只换首句。** 现行四句是同一个 Markdown 段落，首句立「拿评审点名的位置当标尺」，后三句是这条标尺的推论（同档两处相像、四值都罩、跨轮重读）。只换首句会留下旧标尺的第二份陈述，正是用户点名的毛病；换整段后三项义务各有承载（见「机制设计」末段）。
- **普通模式单起 `### Judging a review` 小节，不塞进 `### Review discipline` 的 `-` 列表。** 批准稿的形状是「标题 + 编号三步 + 两段」；压进项目符号要改它的形状，且会把 `### Review discipline` 的列表切断。放在该节之前满足「在选 `Action` 之前」。
- **被驳回的替代稿：抄一行原文进答复、拿那行判。** 不进设计档的理由（长期有效）：评审自己挑的那行仍是标尺，评审读错含义时照样放行，等于把评审报告当圣旨。本节据此改写（§7.1「为什么」段）。

## 集成增量（对 test/RTM.md）

改写：无。删除：无。新增：无。理由 = 设计档 §10「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例」；本批只改提示词与设计档，业务可观察面不变。集成套件现有规模与门槛的读数留给收口。

## 勘察证据

- 已读 `thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence (firing / adjudication / rounds)` 全节（含开头段、Action 四值、收敛条款）与 `## Call chain` 第 4 步；相关 = 本批成文处与同族指向处。现行开头段原文：「Resolve each finding's coordinate before you adjudicate it: read the place the finding names — file, section, symbol or block — and judge the finding on what is there.」
- 已读 `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 全文；相关 = 普通模式落点，首条裁决条目即旧判据的第二份陈述。
- 已读 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1、§7.3、§10、§11；相关系 = 规则成文处、`Not an issue` 的其余两处陈述、验证面。
- 已读 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2；F22 原文：「裁决前先把 finding 的坐标落到盘上读一遍：坐标对不上或引文不在盘上，用该读数回答而非派修；同一 finding 连续出现时，重派修前必须重读坐标」——比批准稿窄，见「上抛项」。
- 已查 `test/RTM.md` 全文的 `评审`∥`prompt`∥`提示词` 三个词面：命中九条既有用例（CLI 5/6/14/17/24/32/47/50/54），无一断言裁决判据的文本或行为，故本批不触发集成用例。
- `doc_search` 未给本批新事实（§1 已记录同主题库内查询结果），判据源由上述逐档阅读取得。
- **全域扫描（第四处陈述）**：已扫 `thincoder-core/prompts/` 的全部 `.md`——顶层与 `knowledge/` 子目录两处都全列、未抽样（`grep` 递归全量，词面 `coordinate` ∥ `adjudicat` ∥ `read the place` ∥ `read the named` ∥ `what is there` ∥ `judge the finding`）。本规则的陈述处 = 三处，已查无第四处：①`persona-engineering.md` 的 `## Review convergence` 开头段（首句立标尺，第 2–4 句是它的推论）；②同档 `## Call chain` 第 4 步；③`knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 头三条。其余命中分两类，都不改：①同族但对象不同——同档「Answer upstream asks by reading the requirement or design coordinates they carry instead of answering from memory」管回答上抛提问，`persona-eng-designer.md` 管设计席的坐标来源义务，`discipline-engineering.md` 管 `existing:` 坐标登记；②评审侧职责——`advisor-design.md`「Read the passages the dispatch names, and read them fully」与「A draft carries the marker `待用户裁定` … takes no part in adjudication」是评审自己的读与不代笔，不是本规则的陈述处，按裁定一个字不动。

- **修正轮（00:32 派单）复读**：已读 `thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 节（现行 `### Judging a review` ∥ `### Firing and rounds`）与 `## Call chain` 第 4 步（现句逐字见「机制设计」第 2 条）；已读 `thincoder-core/prompt-files.mjs` 的 `splitAliasDeclaration` 与 `readKnowledgeEntries` 的标题派生；已读 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22 原文与批旁单测全文；相关 = 本轮六项改动的落地位置、两条实现约束的代码依据与显示名后果。

## 上抛项

- **`[上抛·知会]` 需求档窄于批准稿。** `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22 只写坐标核实那一面，不含「通读整份报告」与「三处来源核实」。设计已按用户批准稿落地，需求面因此落后于设计面；补写归主 agent（需求档不是本席的笔）。补齐前，设计档只就坐标那一面承 F22。
- **`[上抛·知会]` 范围裁定已落。** §1 00:19 裁定 `## Call chain` 第 4 步同轮改、替换范围扩为三处并要求全域扫第四处。设计档 §7.1 的呼应处与本节的三处落点、验收 A1/A3、单测断言已随裁定改；扫描结论见「勘察证据」末条：已查无第四处。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | batch §2 「机制设计」末句 "旧段离场后三项义务仍在同一节内、本批不改其字" vs `persona-engineering.md` "A finding names a location; when two places in the file read alike" |
    | 2 | 🟡 | New | batch §2 「受影响文件与测试覆盖」 批旁单测 六条断言 vs 「验收对照」 A1–A5 |
    | 3 | 🟡 | New | `normal-delivery-collaboration.md` "aliases: 评审, 交付协作, 交付说明" + `prompt-files.mjs` `splitAliasDeclaration` "aliases: [], body: content" |
    | 4 | 🟡 | New | design §7.1 「提示词落点」 工程模式成文处 / batch §2 assertion ④ "落在 `## Review convergence` 之后、`Run delivery code review automatically` 之前" |
    | 5 | 🟡 | New | design §7.3 情况表 "（旧规矩放行的那一类）" |
    | 6 | 🔵 | New | design §10 "引错原话、坐标对不上" vs "引文不在盘上、坐标对不上" |
    | 7 | 🔵 | New | `discipline-engineering.md` "Put one answer per new landing in the design doc's new-mechanism section" vs design §7.1 （无 `existing:` 行） |
    | 8 | 🔵 | New | batch §2 「受影响文件（机读清单）」 两行 vs `docs/core/standards/CODE-TIER.md` §1 "对象是源代码文件和测试文件，不是文档" |
    | 9 | 🔵 | New | batch §1 "<§1 模板占位：本批条目 / 关键判据 / 授权口径>" |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：用户两次定稿的替换稿——00:10 驳回父代理「抄一行原文进答复」那版（理由：那样等于把评审报告当圣旨），给定要求「通读评审报告，并且与需求、设计和代码做核实，确认问题是否存在」；00:14「这个可以，就按这个，做吧」定案。
- **批级授权**：用户 00:14「这个可以，就按这个，做吧。」，覆盖本批全步。
- **范围经用户与父代理四次界定**：`## Review convergence` 节首 ∥ `## Call chain` 第 4 步 ∥ `knowledge/normal-delivery-collaboration.md`（D11 三处同轮）；需求档 F22 同步改写（父代理笔）。
- **实施**：`#15` 首轮完成，`#17` ∥ `#18` 两轮收口文档面。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**实施面：哪一档、哪一处、落了什么字**

1. `thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence (firing / adjudication / rounds)` 节首：删去现行开头段整段四句（`Resolve each finding's coordinate before you adjudicate it: …` ∥ `A finding names a location; when two places in the file read alike, …` ∥ `The gate covers all four \`Action\` values: …` ∥ `A finding that comes back in a later round is a fresh adjudication: …`），原处落批准稿全文——`### Judging a review` + 编号三步（`1. Read the whole report first — every finding, before answering any one of them.` / `2. Check each finding yourself against three sources:` + 续行 `   the requirement document, the design document, and the code.` / `3. State whether the problem exists, and show where you checked.`）+ 两段（`A reviewer can name a real place and still be wrong about what it means.` / ``A finding that does not hold up gets `Not an issue` with the evidence — not a fix.``）+ 末行 `What does not count: a subagent report, your memory, last round's reading.`
2. 同档 `## Call chain` 第 4 步：`4. Resolve each finding's coordinate, then adjudicate it; the criterion lives in \`## Review convergence\` and is not restated here.` → `4. Read the whole report, then check each finding against the requirement document, the design document and the code; the criterion lives in \`## Review convergence\` and is not restated here.`
3. 同档新增一行标题 `### Firing and rounds`，位置在 `What does not count: …` 之后、`Run delivery code review automatically inside the subagent protocol.` 之前（理由见决策披露 D1）。
4. `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`：在首行 `aliases: 评审, 交付协作, 交付说明` 之后、`### Review discipline (normal mode only — …)` 之前插入同一块批准稿；删除 `### Review discipline` 原第三条 `- **Read the place a finding names before you choose its \`Action\`**` 及其两行续行（`A finding that comes back in a later round …` 与 `The read covers all four values: …`）。
5. `docs/batches/2026-11-21-review-adjudication-evidence.test.mjs`：八条断言 = §2 的 ①–⑥ + 两处陷阱守卫 ⑦（`aliases:` 仍在第 1 行）与 ⑧（`###` 标题在四值之前闭合判定块）。收口删除。

**决策披露**

| # | 决定 | 理由 | 批准稿 / 设计档是否覆盖 |
|---|---|---|---|
| D1 | 在 `Run delivery code review automatically` 之前加 `### Firing and rounds` | `### Judging a review` 一落节首，其后到下一个 `##`（`## Delivery-chain closure`）之间的全部条款都成了它的子节——发射规则、`Action` 四值、轮次收敛规则都被「判定一条评审意见」这顶帽子罩住，而它们的主语不是判定一条意见。这条是父代理派单原话点名要做的；不做，改动会把四值与轮次条款读成判定块的细则。 | 设计档 §7.1 只写「节首 `### Judging a review`」，未写这行标题——设计档缺写，见文末「设计档缺口」 |
| D2 | 批准稿插在 `aliases:` 行之后，不放整档最顶上 | `thincoder-core/prompt-files.mjs` 的 `splitAliasDeclaration` 只读第一行：`if (!firstLine.toLowerCase().startsWith(ALIAS_DECLARATION_PREFIX)) return { aliases: [], body: content }`。插在最顶上会让别名静默变空（中文查询不再命中）且把 `aliases:` 这行元数据落进正文被注入提示词。父代理派单点名此陷阱；设计档只写「位置在 `### Review discipline` 之前」，未写首行约束。 | 设计档缺写，见文末「设计档缺口」 |
| D3 | 单测由 §2 的六条扩到八条 | D1、D2 各需一条守卫，否则两条陷阱只能靠人工复读。§2 仍写「六条断言」，数字属 §2 的笔。 | §2 写了六条，盘上八条 |
| D4 | 单测加 `BATCH_TEST_ROOT` 入口，可指向改动前镜像 | 让失败面真跑一遍：把 `git show HEAD:` 取出的两档 + 设计档镜像到工作树外的临时目录跑同一套断言，确认它们会红；只跑全绿等于没验。 | 超出 §2 未提 |
| D5 | `## Call chain` 第 4 步一字不改地采用 §2 给定的句子 | §1 00:19 裁定「只换概括、不加语义、仍单行指回该节」。 | 覆盖 |

**落地核对：无**（没有设计档句子因此不真实；但设计档 §7.1 缺 D1、D2 两条约束的成文——是缺写，不是被写假，见文末）

**验证读数**

- 批旁单测（交付树）：`node --test docs/batches/2026-11-21-review-adjudication-evidence.test.mjs` → `ℹ tests 8` `ℹ pass 8` `ℹ fail 0`。
- 失败面一（改动前镜像 = `git show HEAD:` 两档 + 设计档，`BATCH_TEST_ROOT` 指过去）→ `ℹ pass 1` `ℹ fail 7`，失败项含 `approved block missing or not verbatim` 与 `retired stem still present: thincoder-core\prompts\persona-engineering.md`。
- 失败面二（变异镜像：删掉 `### Firing and rounds` 一行 + 把一句退场句加回知识档）→ `ℹ pass 5` `ℹ fail 3`，红项 = ③ ④ ⑧，正是两条陷阱守卫与其锚。
- 运行时（别名面）：`readKnowledgeEntries()` 取 `normal-delivery-collaboration` → `aliases = ["评审","交付协作","交付说明"]`、`body` 首行 `### Judging a review`、`body contains aliases line = false`；`expandKnowledgeTopics(discipline-normal.md)` 展开后 `aliases: 评审` 未出现，`### Review discipline` 仍紧随该块。
- 运行时（工程档装配面）：`prompt-overlays.mjs` 的 `PERSONA_ENGINEERING` 长度 41824，`Resolve each finding` 命中 0。
- 受影响的既有集成用例（子集，不是全量）：`node --test test/integration/tiny-mode.test.mjs` → `ℹ tests 6` `ℹ pass 6` `ℹ fail 0`。跑它是因为知识主题标题由正文首个标题派生（引擎 `const title = body.match(/^#{1,6}\s+(.+)$/m)?.[1]?.trim() || id`），本批改了该档首标题。
- `doc_check`（gate，本批改动区，两档提示词）：`DOC-CHECK GATE: PASS`。

**审计与评审轮次 · 终态**

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 1 | 内部只读偏差审计（explore） | 1 divergence：⑧ 末句断言弱于其消息（只比出现次序，判不到「四值落在这个 `###` 之下」）；另两条 Leads（主题派生标题变化、`## Call chain` 句逐字一致） | 修 ⑧：改为「块尾到守卫标题之间只有空白」+「守卫标题到四值之间不再开 `##`/`###`」，并做变异复跑确认会红 |
| 2 | advisor 代码评审（code，同步） | `VERDICT: pass`，计数 🔴 0 · 🟡 4 · 🔵 3 | 🔵×2 已修：③ 的零命中扫描扩为三条退场句（原来只扫一句，另两句加回来仍是全绿）；④/⑧ 的锚由散文句 `Run delivery code review automatically` 换成稳定标题 `### Firing and rounds`。🟡 4 条处置见下 |

评审 🟡 的处置（4 条，均未在本轮改代码）：

1. **知识主题的派生标题变了**（`normal-delivery-collaboration` 的首标题现在是 `### Judging a review`，引擎据此取 `title`，`knowledge list` 与标题级计分随之变化）。属实，但不改：要恢复描述性标题就得动批准稿的位置或给该档另加标题行，两者都超出批准稿与本席的笔。已实测别名、id、正文注入不受影响。交父代理裁定。
2. **旧开头段第二句（「同档两处相像，拿引用的那句话定位」）随整段退场后无承载**。属实；但「替换该节现行开头段整段」是 §2 明写的范围，复活旧句即偏离批准稿，故不在本轮改。是否在设计档补一句由设计席定。
3. **§2「六条断言」vs 盘上八条、且本条写前 §5 为空**。§5 现在就是本段（D3、D4 记下多出两条的来处）；「六条」属 §2 的数，非本席的笔。
4. **需求档 `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22 窄于批准稿**。§2「上抛项」已点名，补写归主 agent，本席不动需求档。

终态：**clean**（0 🔴、0 必修 🟡；两条 🔵 已在轮内修掉，四条 🟡 已给归宿）。

**设计档缺口（路由归设计席，本席不改设计档）**

`docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「提示词落点」现只写「工程模式成文处：… 节首 `### Judging a review`」与「普通模式：… 位置在 `### Review discipline` 之前」。两条落地约束没有成文：① 判定块之后必须先起一个 `###` 标题，否则四值定义与轮次规则被并进判定块；② 该知识档的首行 `aliases:` 必须仍在第 1 行，否则别名静默变空且元数据进正文。两者都是本轮实现必须遵守的面，建议由设计席补进 §7.1。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 00:45）

**结论：交付成立，且原文落地经字节比对确认。**

### 父侧独立读数（不转述）

- **原文比对**（父代理自跑脚本，从本批 §1 的批准稿围栏取 520 字节，对两档盘上内容逐字 `includes`）：`VERBATIM TRUE persona-engineering.md` ∥ `VERBATIM TRUE normal-delivery-collaboration.md`。**两处全真。**
- **`aliases:` 仍在知识档第 1 行**：`"aliases: 评审, 交付协作, 交付说明"`。别名未被挤进正文。
- `node test/run.mjs` ⇒ **251 pass / 0 fail**，exit 0（`#18` 交付后重取）。
- 设计档 `docs/core/design/ADVISOR-CONVERGENCE.md` 第 170 ∥ 173 ∥ 179 行：`### Firing and rounds` 收口子节、`splitAliasDeclaration` 首行判据、显示名后果，三条均带代码原句。

### 落地核对

- **`## Review convergence`**：原「Resolve each finding's coordinate … judge the finding on what is there」整段退场，换成「通读整份报告 → 三处并置核实 → 说结论并给出核实位置」，并写明「评审可能点对位置而读错那里写着的意思」。
- **`## Call chain` 第 4 步**：换成单行指路，仍指回 `## Review convergence`。
- **`knowledge/normal-delivery-collaboration.md`**：批准稿落在 `aliases:` 之后、首个 `###` 之前；原 `### Review discipline` 第三条与两行续行删除（其内容已被批准稿覆盖）。
- **需求档 F22**：由「把坐标读一遍」扩为「通读 + 三处并置 + 说结论；评审可能读错含义；坐标失配同样用该读数回答；重复出现须重读坐标」。父代理自改，见 §1 记录。

### 已知后果（父代理裁定接受）

**知识主题显示名由「Review discipline (normal mode only — engineering mode has its own review timing rules)」变为「Judging a review」。** 依据 `thincoder-core/prompt-files.mjs`「const title = body.match(/^#{1,6}\\s+(.+)$/m)?.[1]?.trim() || id」——首位标题决定 title，任何级别都算。

**不补救**：补一句标题就得在批准稿之上加未获批的字节，与用户「原文落地」的要求冲突。中文查询仍走 `aliases` 三词，不受影响。

### 评审历程

一轮：`#14` 判定 **PASS**（0🔴 · 5🟡 · 4🔵）。九条全部落地——`#15` 实施期解决四值定义被子节吞并、`aliases:` 首行两险，`#17` 清文档面，`#18` 修机读清单与 `CODE-TIER.md` §1 的档位判据错位。

### 未处置项

无。

### 集成增量

**无新增集成用例。** 提示词内容变更不产生新的用户可观测行为；既有 `CLI 50` 知识查询等用例照旧通过（251/0 内含）。

### 单测档

`docs/batches/2026-11-21-review-adjudication-evidence.test.mjs` 收口即删。

### 台账

`#2599`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。**
