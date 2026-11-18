# 2026-11-18 · no-gilding-rule
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 17:34 指令「公共纪律里给我加上一条：不要画蛇添足」。
> 台账 = #2540（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 9818e36f3225c2df7dafa641ba72e854d69a46dd
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**覆盖账 = #2540**

### 问题（用户原话）

> 公共纪律里给我加上一条：不要画蛇添足。

后续一条裁定把落点定了形：

> 不要分开段落写，跟4.3写在一起。

### 已定决定

- **已定决定**：这条不入独立的 4.6，并进 4.3 成为同一节第三段 · 用户原话：「不要分开段落写，跟4.3写在一起」 · 时间：2026-11-18 17:39
- **已定决定**：规则内容 = 用户要什么就给什么，不多给；与 4.3 前半的界线是「删掉它功能还在吗」 · 用户原话：「公共纪律里给我加上一条：不要画蛇添足」 · 时间：2026-11-18 17:34

### 落点

需求面（本轮已落）：`docs/core/requirements/PHILOSOPHY.md` §4.3 第三段。落地面对应表保持 9 条公共三观——4.6 已撤。

产品面（待设计）：`thincoder-core/prompts/common.md` 的 `## Who you are` 段。

### 为什么并进 4.3

4.3 前半要求「看到旁边的 bug 就顺手修」「后果确定会炸就直接修，不问」——鼓励多做。

新条要求「不多给」——限制多做。

两条分开写会互相抵消：模型可以拿 4.3 为由把工作越做越大，也可以拿新条为由连该跟着改的调用点都不改。并进同一节，界线由「删掉它功能还在吗」一句划死。

### 边界（不做）

- 不新增 4.6：用户已裁「跟 4.3 写在一起」。
- 不动 4.3 前两段：既有规则，本批只加第三段。
- 不改落地面对应表的条数：并进 4.3 后仍是 9 条公共三观。
- 不碰 `common.md` 的其余条目：只在 `## Who you are` 段内加一条与 4.3 对应的条目。

### 设计席 #6 交付后的内容级核对（2026-11-18 17:48）

设计按「在 `## Who you are` 段内新增一条」写。偏差出在 §1 原文——我写的是「加一条与 4.3 对应的条目」。

盘上事实：4.3 的落点**已经在那一段**。`thincoder-core/prompts/common.md` 第 37 行逐字：

> - **A related problem is not extra work**: change a signature and you change the call sites; a bug you can see next door gets fixed and reported. That is finishing the job, not over-delivering.

所以正确形态是**改这一条**，不是再加一条。它现在只承载 4.3 的前半（多做），要补的是后半（不多给）。

### 设计修正轮第 1 轮的范围

- 把 4.3 第三段并与 `common.md` 第 37 行那一条，两半同条、相邻。
- 条数不变：`## Who you are` 仍是 9 条（设计席 #9 核出我原文写的「8 条」是数错了，漏了首条 `Programming is collaborative labor`；§2 的判据已改成「与改动前相同」，不写绝对数，故实质不受影响）。
- §1 原句「只在 `## Who you are` 段内加一条与 4.3 对应的条目」作废，按本条执行。
- 设计档 §8 的规则随之改：不是「新增条目」的形态，是「已有条目补齐另一半」的形态。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

## 本批条目（覆盖）

| 台账 | 条目 | 落点 | 状态 |
|---|---|---|---|
| #2540 | 公共纪律加一条「不画蛇添足」 | 需求 `docs/core/requirements/PHILOSOPHY.md` §4.3 第三段（主 agent 本轮已落盘）+ 产品面 `thincoder-core/prompts/common.md` 的 `## Who you are` 段既有条目「**A related problem is not extra work**」补齐 4.3 后半 | 在途 |

明确不在本批（§1 边界）：不动 §4.3 前两段；不新增 4.6；不改需求档 §5 落地面对应表的 9 条；不碰 `common.md` 的其余条目。

## 设计档落点

`docs/core/design/PROMPT-SYSTEM.md` §8「内容归属」的落地形规则：一条三观对应清单一条，带相反两半的那条两半同条、条目内相邻、界线随第二半；§9「变更与验证」的对应验证项。修正轮已改落盘。

## 机制设计

改动落在 `thincoder-core/prompts/common.md` 的 `## Who you are` 段 base 清单：补的是既有条目「**A related problem is not extra work**」，不是新增一条。那一条现在只承载需求 §4.3 前半（关联改动一起做），本批把 4.3 第三段并进去，两半同条、条目内相邻，清单条目数因此不变。

改动后该条要同时带四件内容：

① 前半不丢：改签名就连调用点一起改、看到旁边的 bug 顺手修并说一声——多做的事是把活干完。措辞可随两半合成调整，规则不许缩水。
② 用户要什么就给什么，不多给；多出来的是用户没批准的决定，要花他的注意力去读、去判断、去维护，收益是零。
③ 界线一句：删掉它，功能还在吗——在是添足，不在是后果。
④ 形态与该段既有条目同形：粗体一句主张 + 一句解释；两半各自成句、前后相邻，不并成一句折中的话。

英文措辞归实施席落笔，判据是四件内容都在、且与该段既有条目同形。界线句用自己的话写，不引用需求档——提示词面不带规范档引用。

## 受影响文件与测试覆盖

| 档 | 谁写 | 本批处置 |
|---|---|---|
| `docs/core/design/PROMPT-SYSTEM.md` | 设计席 | 已落（修正轮已改：两半同条、界线随第二半；§8 规则 + §9 验证项） |
| `thincoder-core/prompts/common.md` | 实施席 | 改 `## Who you are` 段既有条目「**A related problem is not extra work**」：补 4.3 后半与界线句，不新增条目 |
| `docs/core/requirements/PHILOSOPHY.md` | 主 agent | 已落（§4.3 第三段） |

本批不改代码档（源 ∥ 单测），故无内容行数读数；`docs/core/standards/CODE-TIER.md` §2.1 的设计时线与 §2.2 的收口线都不触发。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
```

清单为空：本批没有代码档改动。提示词与文档都是 `.md`，不进入代码档位判据。

本批无代码档改动，故不建批次单测档（`docs/batches/2026-11-18-no-gilding-rule.test.mjs` 不建）。

集成 delta = zero rows：本批不改任何用例断言的业务可观察结果。`test/RTM.md` 的用例全是 CLI ∥ VSC ∥ Desktop 的业务流程面，没有一条断言提示词正文，因此没有被改写的用例、没有被删除的用例、也没有新增用例。

## 验收对照

验收读数（实施轮跑）：

① `node prompt-fixture/run.mjs --dry-run` 绿——材料化副本与 `assemblePrompt("engineering")` 逐字相等，装配没被文本改动打断。
② 装配 normal、engineering、极简槽各一次，读出的系统提示词里都带这条条目，且与 `common.md` 盘上原文逐字一致。

| 需求点 | 判据 | 判断人 |
|---|---|---|
| 规则内容 = 要什么给什么、不多给；界线「删掉它功能还在吗」（需求 §4.3 第三段） | `common.md` 该条目含机制设计的四件内容，界线句能照原句执行 | 读该条目的读者 |
| 4.3 两半同条、不新增条目（§1 设计修正轮范围） | `## Who you are` 段的条目数与改动前相同；diff 里没有新增条目行、没有删除条目行，改动只在该条目内部 | `git diff thincoder-core/prompts/common.md` |
| 并入 §4.3、不新增 4.6（§1 已定决定） | 需求档 §4 无 4.6，§4.3 三段 | 读需求档 §4 目录的读者 |
| 落地面对应表不动（§1 边界） | 需求档 §5 表的 common 行仍是 2.1 ∥ 2.3 ∥ 2.5 ∥ 2.6 ∥ 3.7 ∥ 4.1 ∥ 4.2 ∥ 4.3 ∥ 4.4 这一组，4.3 在列 | 读该表的读者 |
| 只动该条目（§1 边界） | 改到的是 `## Who you are` 段的该条条目；该段其余条目与其余段落一字未改 | `git diff thincoder-core/prompts/common.md` |
| 条目全档同形（设计档 §8） | 三档装配与子代理装配都带该条目 | 验收读数 ② 的命令输出 |

## 关键决策

1. **产品面两半同条，界线句写进该条正文**——用户裁「跟 4.3 写在一起」；界线若只留在需求档，模型读不到，两半就会互相抵消。否掉的替代：另加一条——同一条三观在清单里占两条，模型按哪一条都能自证有理，还多出一条要维护。
2. **不新建知识主题、不改槽位与注入**——这是公共层常驻正文，三档与各子代理本来都装配。做成知识主题就把它从每轮常驻挪到「想起来才查」，行为面从必然变成偶发。否掉的替代：写成 `prompts/knowledge` 主题。
3. **不改需求档 §5 的 9 条计数**——4.3 仍是 9 条之一，新增的是它内部第三段；改计数与用户裁决冲突。否掉的替代：新增第 10 条。

## 上抛项

- [上抛·知会] 台账 #2540 的 evidence 写「本条新增第 10 条公共三观『不画蛇添足』，落 `PHILOSOPHY.md` 4.6 与 `common.md`」（本次 ledger query 的原值），与 §1 裁决（并入 4.3、保持 9 条公共三观）不符。台账写面归主 agent，请收口前改这一行 evidence；设计席不写台账。
- [上抛·知会] §1「设计修正轮第 1 轮的范围」第二条写「`## Who you are` 仍是 8 条」，盘上该段 base 清单是 9 条（node 段内计数；首条「Programming is collaborative labor」，末条「Do not decide for the human, but do not under-inform them」）。条数不变的实质（改既有条目、不新增）不受影响，§2 的判据因此不写绝对条数、写「与改动前相同」。§1 写面归主 agent。
- 无待裁项。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | PROMPT-SYSTEM.md §8「条目沿用清单既有形：粗体一句主张，后面一句解释」 vs `common.md` 的 `## Who you are` 各条主张后两句解释 |
    | 2 | 🟡 | New | 批档 §2「验收读数」② 无命令；验收对照行「三档装配与子代理装配都带该条目」 |
    | 3 | 🟡 | New | 批档 §2 无最近先例行（「设计档落点」只给设计档章节坐标） |
    | 4 | 🟡 | New | 批档 §2 无勘察证据行 |
    | 5 | 🔵 | New | 批档 §2 集成 delta 理由「没有一条断言提示词正文」 vs CLI 50-1「逐字命中」 |
    | 6 | 🔵 | New | PROMPT-SYSTEM.md §8 判例「第三段」 |
    | 7 | 🔵 | New | PHILOSOPHY.md §4.3「代码是我负责的——关联问题不回避」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 3 · 未标 0

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | PROMPT-SYSTEM.md §8「条目沿用清单既有形：粗体一句主张，后面一句解释」/ §9「同形」vs common.md 该条五句、约三倍于最长邻居（「**A finished job comes with its account**」条两句） |
| 2 | 🔵 | New | common.md 该条三个词指同一件事：「and extra work is not extra value」∥「That is finishing the job, not over-delivering.」∥「If it stands, it was gilding」vs 同档「A concept that already has a name keeps that name」 |
| 3 | 🔵 | New | common.md「Give the human what they asked for and nothing more」可被读成也给报告封顶 vs 同档「Say more, not less」与「A finished job comes with its account」 |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 2 · 未标 0

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Accepted | PROMPT-SYSTEM.md §8「条目沿用清单既有形：粗体一句主张，后面一句解释」/ §9「同形出现」vs common.md 该条「The test for anything past the ask: delete it — does the job still stand?」仍在、全条五句；同档「**A finished job comes with its account**」条两句。文本未缩，档面归父代理，非实施席可闭合 |
| 2 | 🔵 | Fixed | common.md 该条已统一到「gilding」：「and extra work beyond the ask is gilding」∥「That is finishing the job, not gilding.」∥「If it stands, it was gilding」；「extra value」只剩批档历史引用，盘上不在 |
| 3 | 🔵 | Fixed | common.md「Give the human what they asked for in the work, and nothing more」——已限定在工作面，不再给报告封顶 |

新增：无。`## Who you are` 仍是九条粗体条目，改动只在该条内部；新条目不引用需求档，界线句在该条自己正文里；`doc_check` report 于 `thincoder-core/prompts/common.md` 得 PASS；批档 §6 仍无正文。

VERDICT: pass
计数：🔴 0 · 🟡 1（Accepted） · 🔵 2（Fixed） · 新增 0

## §4 用户批准（主 agent）

用户于 2026-11-18 在评审 #12（pass，token 已签发）之后指令：

> 开工

该指令即批准：设计经评审通过，用户批准进入实施。

批准范围 = §2 条目——改 `thincoder-core/prompts/common.md` 第 37 行那条既有条目，补 4.3 第三段的后半与界线句；**不新增第 9 条**，条数保持 9。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要

改动一个档一行：`thincoder-core/prompts/common.md` 的 `## Who you are` base 清单里既有条目「A related problem is not extra work」——前半保留，补上需求 §4.3 第三段的后半与界线句。`git diff --staged` = 1 行删除 / 1 行新增；该段粗体条目 9 条，改动前后相同；其余条目与其余段落一字未改。

盘上落地文本（原样）：

> - **A related problem is not extra work, and extra work beyond the ask is gilding**: change a signature and you change the call sites; a bug you can see next door gets fixed and reported. That is finishing the job, not gilding. Give the human what they asked for in the work, and nothing more: what you add beyond it is a decision they never approved, and it costs their attention to read, judge and maintain for no return. The test for anything past the ask: delete it — does the job still stand? If it stands, it was gilding; if not, it was part of the job.

§2「机制设计」四件内容对照：

- ① 前半不丢 —— `change a signature and you change the call sites; a bug you can see next door gets fixed and reported.` 原句逐字保留。
- ② 要什么给什么、不多给 —— `Give the human what they asked for in the work, and nothing more: what you add beyond it is a decision they never approved, and it costs their attention to read, judge and maintain for no return.`
- ③ 界线一句，自写、不引需求档 —— `The test for anything past the ask: delete it — does the job still stand? If it stands, it was gilding; if not, it was part of the job.`
- ④ 同形 —— 粗体一句主张 + 后面解释；两半各自成句、前后相邻，未并成折中句。

### 验收读数

**读数①（红，按父代理裁定照记）**

- 命令：`node prompt-fixture/run.mjs --dry-run`
- 结果（原样）：`prompt-fixture: assembled copy differs from assemblePrompt("engineering") at character 82135: copy="{{knowledge:doc-lookup}}\n\n## Knowledge t" product="## Check the docs before you ask or answ"`
- 根因（实施席查证）：`prompt-fixture/materialize.mjs` 的 `assembleCopyAt` 收尾是 `return applyPromptInjections(parts.join(SLOT_JOINER))`，不展开知识锚；`thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt` 对 common.md 走 `expandKnowledgeTopics(content, { tiny: mode === "tiny" })`。两档在 HEAD 态即红（`git status` 未列这两档），改动前后同一字符位 82135、同一条消息 ⇒ 与本批落点无关。
- 处置：父代理裁定「①。不改 `prompt-fixture/materialize.mjs`」；该债由主 agent 登记，实施席不写台账。

**读数②（绿）**

- 命令：装配 `assemblePrompt(scenario, mode)` 各一次，逐字比对盘上该条（`prompt.includes(entry)` + 出现次数）。
- 结果：`normal/normal`、`engineering/engineering`、`normal/tiny`、`engineering/tiny`、`eng-coder`、`eng-designer`、`explore`、`coder`、`plan`、`tester` —— 全部 `verbatim=true count=1 warnings=0`。`consult` 不装配公共层（自含基底，需求档 §5 落地面对应表登记），故不含该条，属预期，非缺口。

**结构读数**：`## Who you are` 段粗体条目 = 9（改动前后相同）；staged diff 1 增 1 删；该行 559 字符。prompt 面的列表行不按段落长度判——实测三个含 805 ∥ 428 字符列表行的档 `doc_check report` 为 PASS，随后本档 gate 亦 PASS。

**doc_check**：`DOC-CHECK GATE: PASS`（1 档受检 = `thincoder-core/prompts/common.md`）。

**用例面**：`git grep` 全仓无任何文件引用该条文本（仅 `common.md` 自身命中），`test/` 下无一档 import `assemblePrompt` ∥ 引用 `common.md` ⇒ 本改动不破任何既有用例；集成 delta = zero rows（无用例断言提示词正文，也没有业务可观察结果随之改变）。

### 决定披露表

| 决定 | 依据 | 说明 |
|---|---|---|
| 改既有条目，不新增条目 | §1 已定决定 · §2 机制设计 | 清单 9 条不变，diff 无新增 ∥ 删除条目行 |
| 粗体主张随两半合成改写 | §2 ①「措辞可随两半合成调整」 | 改为 `and extra work beyond the ask is gilding`，两半各占一 clause |
| 界线句自写、不引需求档 | §2 机制设计③ · 设计档 §8 | 提示词面不带规范档引用 |
| 采纳评审 2 条 🔵（用语统一为 gilding / 加 `in the work` 限定） | 代码评审轮 1 findings 2 ∥ 3 | 评审后改了文本，故跑轮 2 验证；两条均 Fixed |
| 不采纳 🟡（该条五句、比邻居长） | 代码评审轮 1 finding 1 判「report-only, not must-fix」；设计档 §8「一句解释」与本段 9 条全不符（最短邻居也是主张 + 两句） | 归设计档措辞面，见下方落地核对；不为此缩内容 |
| 不改 `prompt-fixture/materialize.mjs` | 父代理裁定 ① | 读数①红与本批无关，且它越本批设计覆盖与机读清单 |

### 内部审计与评审轮次 · 终态

- **分歧审计**（explore，只读，1 轮）：`AUDIT VERDICT: clean` · 🔴0 · 🟡0 · 🔵2。四件内容逐条 present；越界改动 0；设计档漂移 0；两条 🔵 均非交付偏差（一条是设计档措辞张力，一条是工作树其它在途改动）。
- **代码评审轮 1**（advisor type=code）：`VERDICT: pass` · 🔴0 · 🟡1 · 🔵2。
- **自修**：采纳 🔵2（统一「gilding」用语，去掉「extra value」∥「over-delivering」两名一名）、🔵3（`in the work` 限定，防止被读成给报告封顶，与同段「Say more, not less」冲突）。
- **代码评审轮 2**（验证轮）：`VERDICT: pass` · 两条 🔵 均 Fixed · 🟡 记 Accepted（档面归父代理，文本未缩）· 修复未引入新问题。
- **终态：`clean`** —— 审计 clean，评审两轮均 pass，无未修缺陷项。

### 落地核对

`docs/core/design/PROMPT-SYSTEM.md` §8「内容归属」，句子原样：`条目沿用清单既有形：粗体一句主张，后面一句解释。`

本次落地的该条目是「粗体一句主张 + 四句解释」，与这句不成立。该句对本段 9 条既有条目本已不成立（最短的邻居 `**A finished job comes with its account**` 条也是主张 + 两句），本次落地把它在同一段里再显形一次。两条处置归收口判：条目缩到一句会丢 §2 四件内容之一，或改设计档这句措辞。

### 测试面

按 §2 不建批次单测档（`docs/batches/2026-11-18-no-gilding-rule.test.mjs` 不建）；本批无代码档改动，无单测读数。集成 delta = zero rows，`test/RTM.md` 无改写 ∥ 无删除 ∥ 无新增用例。

## §6 验证与收口（父代理）

### 交付门

`doc_check(mode:"gate", docs=[requirements/PHILOSOPHY.md, design/PROMPT-SYSTEM.md])` → `DOC-CHECK GATE: PASS`。

### 单测档

本批不建（§2 已定）。`docs/batches/2026-11-18-no-gilding-rule.test.mjs` 不存在，无删除项。

### 验收读数

- 读数① **红**，按父代理裁定照记：`node prompt-fixture/run.mjs --dry-run` → `assembled copy differs from assemblePrompt("engineering") at character 82135`。根因 = `prompt-fixture/materialize.mjs` 的 `assembleCopyAt` 收尾不展开知识锚，`prompt-overlays.mjs` 的 `assemblePrompt` 走 `expandKnowledgeTopics`。两档 HEAD 态即红，与本批落点无关。
- 读数② **绿**：十个装配场景全部 `verbatim=true count=1 warnings=0`。
- 结构读数：`## Who you are` 粗体条目 9 条，改动前后相同；staged diff 1 增 1 删。

### 落地核对

§5 记：`docs/core/design/PROMPT-SYSTEM.md` §8 的「条目沿用清单既有形：粗体一句主张，后面一句解释。」与本次落地的条目（主张 + 四句）不成立。

**处置决定 = 目标移动（改设计档措辞），不改代码。** 理由：缩条目到一句会丢掉 §2 四件内容之一；而该句对既有 9 条本已不成立（最短的邻居也是主张 + 两句），本批只是把它再显形一次。执行另开台账 #2548。

### 本批新债 3 条 + #2546 #2547 #2548

- **#2546** `prompt-fixture/materialize.mjs` 的 `assembleCopyAt` 不展开知识锚，与 `assemblePrompt` 不同面，流水线读数恒红。
- **#2547** `doc-check.mjs` 的 `mode` 参数说明缺批内规则，仍只写 `report` 是 default。
- **#2548** `PROMPT-SYSTEM` 设计档 §8「粗体一句主张 + 后面一句解释」与实际 9 条目不符。

### 台账结算

#2540 在途 → 待核销 → 已核销。

### 用户可见结果

`common.md` 第 37 行那条现在同时承载两半：多做是本分，多做之外的额外工作是添足。原来只有前半。条数没变，其余条目一字未动。
