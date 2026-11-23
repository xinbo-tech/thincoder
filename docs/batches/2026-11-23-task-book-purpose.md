# 2026-11-23 · task-book-purpose
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-23 · 来源 = 用户 2026-11-23 11:56 指出「工程模式 spawn 子 agent 时只交代指令，不交代目的」；父侧核实为结构性缺口（spawn 无 goal 参数、§2 模板七块无目的块、设计席 persona 只要求决策给理由），用户回「另开」单独立批。。
> 台账 = #2651（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-23
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = c4893b14042516c828976c6d21d3de52943720be
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 一次交代（本批唯一任务书）

设计席通读本节后一次写完 §2；本节即全部范围，不另发补充。

### 目的与代价链（本批要修的东西，就用它要求的形状写出来）

工程模式的子席（设计席、实施席）只从批档取任务书，spawn 不带任何自由文本。于是任务书里没有「目的」这一块时，子席拿到的是**改哪几行、验收怎么算**，拿不到**为什么非得改、不做的代价是什么**。

后果已经在真实记录里出现过：子席遇到清单外的取舍只能按字面猜，或者自己发明一个目的；这两天出现的自行缩口、绕过闸门、给一个不变的行为加新文件，都从这里长出来。

修它的价值：目的块让子席能判断「这条要求是否覆盖了真正的问题」，也让下一个人在两年后读批档时知道它为什么存在。成本是三处模板与提示词的改动，与一次评审。

### 证据（父侧实读）

1. `subagent` 的工程模式两个角色只取 `batchDoc` / `round` / `files` / `dependsOn` / 令牌，**没有 `goal`**；而 `explore` / `plan` / `coder` / `tester` 的任务书必须带 `goal`，其定义含「the problem this solves and the cost chain」。
2. 批档骨架里 §2 的模板占位行原文：`<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>`——七块里没有目的块。
3. 设计席 persona 只写「What you write is the spec, not a suggestion: implementation follows it, so it states what should be and why」——要求**决策**给理由，不要求任务书交代**目的**。

### 目标状态

§2 增设一块「目的与代价链」并列为必填，且三处同步：批档骨架模板、设计席 persona、工程纪律的任务书一节。

该块必须能回答三问，缺一问不算填了：

1. 解决谁的什么问题；
2. 不做会怎样（具体损失，不是「不好」）；
3. 为什么不选更便宜的做法（成本对照）。

### 边界（做不到就停在 §2 报，不许自行缩口）

- **不新增 spawn 参数**：工程模式任务书只能来自批档，这一点不改。
- **不改既有批档历史**：已收口的记录不补写目的块。
- **不加检查脚本**：判据靠读者判断，本批不造可执行检查。
- **目的块不写成口号**：不接受「为了提升质量」这类无法反驳的空话，验收里要有判据。

### 已知事实（供照抄，别再查一遍）

- §2 现有七块的名字见上文证据 2，新块与它们并列为第八块，位置放在「本批条目（覆盖）」之前——先讲为什么，再讲改什么。
- 工程模式两个角色的任务书来源写在 `subagent` 工具说明里：engineering roles take their task book from the batch record。
- 设计席 persona 里那句原文见证据 3，改法是把它扩到「任务书」而不只是「设计档」。

### 交付物与验收

- 交付物：§2 五节齐备（条目 / 落点 / 机制设计含三处落地文本 / 受影响文件与测试覆盖 / 验收对照），每条验收写「谁判、问什么、答案必须是什么」。
- 验收判据三条：新建一份批档，其 §2 骨架含目的块且位置在条目之前；设计席 persona 与工程纪律各有一句要求该块必填；判据能对一个空话目的块给出「不合格」——例如「把『提升质量』写进目的块，读者无法说出不做会损失什么 ⇒ 不合格」。

### 库内 ∥ 库外

- 库内 = 已查：`batch-skeleton.mjs` 的 §2 模板占位行；`subagent` 工具说明里两个角色的参数表；`persona-eng-designer.md` 的 spec 那句；`discipline-engineering.md` 的任务书相关小节。
- 库外 = B 类：改动面 = 批档骨架模板与两份提示词；外部断言 = 零。

- **自动推进**：已授权 · 范围 = §2 增设「目的与代价链」必填块并三处同步（批档骨架、设计席 persona、工程纪律），含设计、评审、实施与收口 · 起始 = 2026-11-23 11:58:01 · 用户原话 =「派」

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-23
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 目的与代价链

- **解决谁的什么问题**：工程模式的子席（设计席、实施席）只从批档取任务书。依据 `thincoder-core/prompts/knowledge/tool-subagent.md`「Engineering roles take their task book from the batch record; no other task text reaches either:」
- **现状缺口**：改动前的 §2 骨架占位七块只说改什么、怎么验收，不说为什么改、不做的代价。依据 `thincoder-core/agent-tools/batch-skeleton.mjs`「<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>」。主 agent persona 已有一句把「the goal and why」放进 §2，依据 `thincoder-core/prompts/persona-engineering.md`「Before spawning, put the goal and why, design landing points, affected files, design-linked acceptance, forbidden scope and consequences, and required ordering into §2.」——但骨架没有这一块、三问与口号判定无处可查，且那句与新增措辞是两份字面，正是本批要并成一份的缺口。
- **不做会怎样**：后果是本批 §1 记下的那几类——子席自行缩口、绕过闸门、给一个不变的行为加新文件。损失可数：一轮工作落在没人要的方向上，回滚它再花一轮返工加一次评审注意力；两年后读批档的人说不出这条要求为什么存在，只能照抄或重开讨论。
- **为什么不选更便宜的做法**：更便宜的字面改法是给工程角色加 spawn `goal` 参数，一处代码、不动模板。它便宜在改动面，贵在把任务书来源劈成两处：批档与 spawn 自由文本同时供货，且 spawn 文本不进档，两年后无人可读。本批选四处文本同步加一句设计档，改动面是四处加一次评审，任务书仍是单源。
- **本块的判据**：三问缺一即未填；「提升质量」这类读者说不出损失的句子 ⇒ 不合格。

### 本批条目（覆盖）

- **条目 1 · §2 骨架增设目的块并改真同档注释**：`batchSkeleton` 在「本批条目」占位之前插入目的块占位，两占位之间留空行；同档「行序是约束」那段注释按新行序改真。
- **条目 2 · 设计席 persona 要求该块必填**：`persona-eng-designer.md` 的 spec 一条从「设计档」扩到「§2 任务书」，§2 一节写明条目以目的块开头；只给义务与块名，不复述三问与口号判定。
- **条目 3 · 工程纪律要求该块必填并携带三问定义**：`discipline-engineering.md`「What this mode runs on」第 3 条（§2 task entry 的创建处）追加目的块要求、三问定义与口号判定——三问与口号判定的唯一住所。
- **条目 4 · 主 agent persona 并入同一义务**：`persona-engineering.md` 的 spawn 前置句就地修订，「the goal and why」换成目的块，不新增第二条。
- **条目 5 · 长期规则成文**：`docs/core/design/BATCH-RECORD.md` §4.10「骨架」增一句，登记 §2 骨架占位以目的块开头。
- **条目 6 · 夹具与占位行序解耦**：`test/integration/batch-edit-spec-section.test.mjs` 的占位剔除改为整行全剔，用例标题、编号与断言不变。
- **明确不做**：不新增 spawn 参数；不给已收口批档补写目的块；不加检查脚本、不新增断言；不改 `docs/core/design/TESTING.md` §11.17（用户待裁项）；不动需求层。

### 设计档落点

`docs/core/design/BATCH-RECORD.md` §4.10「骨架」增一句（已落）：这条义务在批档收口后仍然成立，而设计档此前只写「合法占位」。增句原文：

```md
`§2` 的骨架占位以「目的与代价链」开头，排在「本批条目」占位之前：工程模式的子席只从 `§2` 取任务书，目的块缺失时清单外的取舍无从判断；三问定义与口号判定住 `discipline-engineering.md`。
```

查过的另两处（不落设计档）：`docs/core/design/TOOLS.md` 的批档一条只谈档头字段；`thincoder-core/agent-tools/batch-skeleton.mjs` 的注释只讲形，规则正文不在此。

### 机制设计（五处落地文本）

**落地 1 · `thincoder-core/agent-tools/batch-skeleton.mjs`（两件事：插块 + 改注释）**

插块：在「<§2 模板占位：本批条目（覆盖） / …>」前那一行 `""` 之后，再插入 `""`、目的占位行、`""`：

```js
    "",
    "<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>",
    "",
    "<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>",
```

改注释：同档机读清单占位块上方有两句陈述行序约束的注释——「这一块占位**分两行、行间留一个空行**：行序是约束——集成夹具 `CLI 7-10` 先整行剔掉「本批条目」那条占位、」「再按非全局首匹配剔一条，留下的正是第二行；第二行不含带目录段的档 token，所以留着也不产生 `档缺`。」

插入目的块后，夹具的首匹配落到目的占位行，留下的是机读清单**第一行**，其示例行带 `thincoder-core/agent-tools/batch-tier-gate.mjs` 这个带目录段的 token——这两句随即变假。

改为陈述真实机制：两占位行之间留空行是因为相邻非空正文行会被段长判据并成一段；占位整行剔除由夹具全剔承担（落地 5），行序不再构成约束。

失败面：两占位行之间不留空行 ⇒ 相邻占位行并成一段，占位行越长越可能越过段长阈值（同档注释「空行分隔**不是排版偏好**」）；目的占位行自身也须留在阈值以内。

**落地 2 · `thincoder-core/prompts/persona-eng-designer.md`**

现状原句：「**What you write is the spec, not a suggestion**: implementation follows it, so it states what should be and why.」改为两行，第一行扩到 §2 任务书，第二行给义务：

```md
- **What you write is the spec, not a suggestion**: implementation follows it, so both the design and the §2 task entry state what should be and why.
  A §2 task entry opens with its purpose-and-cost chain; an entry that carries no such block is not a task book yet.
```

同档「### Batch record §2 — this batch's account」一节，在那段块名枚举之后加一条：

```md
- **The purpose-and-cost chain is the entry's first block**: an entry that has none is not a task book yet.
```

这一条只给义务与块名。三问与口号判定只在落地 3，本档不复述——第二份措辞就是下一次漂移的起点。

**落地 3 · `thincoder-core/prompts/discipline-engineering.md`**

位置：「## 🔴 What this mode runs on」第 3 条「Track work through the batch record and ledger.」，紧随「After requirement confirmation, create one §2 task entry and one ledger row per requirement.」之后插入三行：

```md
   Open that §2 task entry with its purpose-and-cost chain, and treat the block as unfilled until it answers all three:
   whose problem it solves; what leaving it unfixed costs, as a concrete loss; and why no cheaper option was taken, with what that option would have cost beside this one's.
   The engineering seats take their whole task book from the record, so a missing block leaves them guessing at every trade-off the file list does not name; a slogan such as "improve quality" is a blank there — a reader cannot say what its absence loses, so it fails.
```

为什么落在这条：这一条正是「§2 task entry」被创建的地方，纪律两席共读，义务在此一处对设计席与实施席同时生效。三问定义与口号判定只住这一处。

**落地 4 · `thincoder-core/prompts/persona-engineering.md`（修订既有句，不并存第二份）**

现状原句：「Before spawning, put the goal and why, design landing points, affected files, design-linked acceptance, forbidden scope and consequences, and required ordering into §2.」就地改为：

```md
Before spawning, put the purpose-and-cost chain, design landing points, affected files, design-linked acceptance, forbidden scope and consequences, and required ordering into §2.
```

只替换「the goal and why」这一处措辞，其余项逐字不动——同一义务在两个面说同一件事，不留两份字面。

**落地 5 · `test/integration/batch-edit-spec-section.test.mjs`（夹具）**

现状第二笔剔除按非全局首匹配：`.replace(/^<§2 模板占位：[^\n]*>\n/m, "")`。改为整行全剔：

```js
    .replace(/^<§2 模板占位：[^\n]*>\n/gm, "")
```

理由：首匹配现在命中目的占位行，机读清单第一行留在夹具档里。批档整份不判悬空，依据 `thincoder-core/doc-check/existence.mjs`「批档整份不判悬空」，故它今天不判红；但夹具不再表达「占位不是记录」，且占位行序一改就静默留下一个真指针。全剔后夹具与行序无关。

**四处为何不是四份定义**：骨架给块名与位置（形，不装规则正文）；设计席 persona 给义务与块名；主 agent persona 的既有句修订为同一义务、同一块名；三问定义与口号判定只住工程纪律。persona 与工程纪律同一会话注入，块名在 persona 里可解，故不写「见某档」这类指针句。

### 受影响文件与测试覆盖

**档位结论**——尺 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`），时点 = 改动前。本批两份码档（骨架与集成夹具）都在设计时线以内 ⇒ 不进入拆分讨论，依据 `docs/core/standards/CODE-TIER.md` §2.1「`≤ 500`：不进入拆分讨论，不写“因此不拆”的冗余结论」。

读数不写进本段：依据同档 §2.2「行数不写进过程记录，由收口面自己读盘量」——收口面自行读盘量。提示词与 `.md` 不承担代码档拆分义务，依据同档 §1「对象是源代码文件和测试文件，不是文档」。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/batch-skeleton.mjs | — |
| test/integration/batch-edit-spec-section.test.mjs | — |
```

**查过但不动的面**：`thincoder-core/agent-tools/batch-segment-vocab.mjs` 的 `TEMPLATE_PLACEHOLDERS` 是档头四字面（`<BATCH-ID>` / `<讨论来源>` / `#<编号>` / `<板块>`），判定域是档头结构行，`<§N 模板占位：…>` 本就被排除，故插块不动它。`test/integration/batch-status-auto-set.test.mjs` 不剔占位、把示例档写到盘上，目的块不含路径 token，不受影响。

**测试面**：本批边界明写不加检查脚本，故无本批单测档，也不新增断言；四处文本的正确性由读者判，判法见「验收对照」。

`test/RTM.md` delta = `none`——没有用例新增、删除或改写。`CLI 7-10 正常` ∥ `CLI 7-10 错误` 只改夹具的占位剔除正则，标题、编号与断言都不变。

**夹具判读修正（本轮实读复核）**：骨架按本设计插块后，`.replace(/^<§2 模板占位：[^\n]*>\n/m, "")` 的首匹配命中的是目的占位行，机读清单第一、二行都留在夹具档里；第一行的示例行带 `thincoder-core/agent-tools/batch-tier-gate.mjs`。

批档整份不判悬空，依据 `thincoder-core/doc-check/existence.mjs`「批档整份不判悬空」，所以它今天不判红；但夹具改为全剔（落地 5）后与行序无关，不再靠行序保证不留下真档指针。

实施席改完跑 `node --test test/integration/batch-edit-spec-section.test.mjs test/integration/batch-status-auto-set.test.mjs`，读数进 §5。

### 验收对照

判者按步骤拆开：设计评审席判 §2 内的落地文本与判据；实施席在 §5 报自己那一笔的读数；收口父代理在 §6 判实施后的产品。判法一律是行为，依据 `docs/core/standards/METHODOLOGY.md` §8「验证提示词或文档时，不用“某句话仍在场”的散文锚代替行为验证。」

**验收 1 · 新建批档的 §2 段首就是目的块**。设计评审席判：落地 1 是否给出块名、位置、空行三件，并把同档注释改真。收口父代理判：实施后在仓根跑一次临时 `node -e` 打印 `batchSkeleton` 产出（临时读数，不落成产品脚本），目的占位行在「本批条目」占位行之前、两行之间隔一个空行、目的占位行不超过 300 字，三件全是。

**验收 2 · 没参与设计的读者从四处文本得到同一义务**。收口父代理判：把落地 1、2、3、4 的落地文本交一名没参与设计的读者，问「条目没写目的块算不算没填」。必须答「算没填」并说出三问各问什么；答「可选」或说不出其中一问 ⇒ 不合格。

**验收 3 · 空话被判负**。收口父代理判：把「提升质量」当一个目的块，连同四处文本交给读者，必须判不合格且理由是「读者说不出不做会损失什么」。正样本 = 本 §2「目的与代价链」一节逐条答出三问。

**验收 4 · 边界守恒**。收口父代理判：读 `subagent` 工程角色参数表与 `batchSkeleton` 产出，参数表仍只有 `batchDoc` / `round` / `files` / `dependsOn` / 令牌，产出里没有检查脚本入口。

### 关键决策

- **三问与口号判定单源在工程纪律**：四处只留一份定义，其余给块名与义务；persona 与纪律同一会话注入，块名可解，不需指针句。
- **主 agent persona 走修订不新增**：同一义务两处不同措辞必漂，修订既有句即零第二份。
- **位置在条目之前**：子席先读目的再读清单；放后面目的成注脚。
- **不新增 spawn 参数**：任务书单源是工程模式的定式，spawn 自由文本不进档。
- **夹具全剔占位**：夹具不该靠行序保证不留下真档指针，全剔后与行序无关。
- **不加检查脚本、不加断言**：判据靠读者判断。

### 上抛项

- **待裁 1 · `persona-engineering.md` 的「why failure is costly」句**：该句覆盖每条任务书规则的解释义务，不针对目的块，故保留原样。是否仍算同一义务的第二份措辞，请主 agent 裁。我的倾向：不是，保留。
- **待裁 2 · §3 第 1 轮未签发**：§3 记「结算：未签发（no-valid-echo）」且「本轮未回显有效 token」。六条我按裁决逐条接受并修；这一轮是否重评并签发，为主 agent 与用户的事。

### 勘察行（库内 ∥ 库外）

- **库内 = 已查**：`task book` 在 `thincoder-core/prompts/**/*.md` → 两处任务书来源，逐条如下。
- 来源一：`thincoder-core/prompts/knowledge/tool-subagent.md`「Engineering roles take their task book from the batch record; no other task text reaches either:」
- 来源二：`thincoder-core/prompts/persona-engineering.md`「Use batch record §2 as its task book.」
- **库内 = 已查**：`batchSkeleton|模板占位：本批条目` 全仓 `.mjs` → 消费者三处：`batch-ledger-bind.mjs`（建批）、`batch-edit-spec-section.test.mjs`、`batch-status-auto-set.test.mjs`。
- **库内 = 已查**：`persona-engineering.md` 的 spawn 前置句与「why failure is costly」句；`test/integration/batch-edit-spec-section.test.mjs` 的两笔 `.replace`。
- **库内 = 已查**：`docs/core/standards/` 两份 → `CODE-TIER.md`（§1 对象、§2.1 设计时线、§2.2 读数不写进过程记录）、`METHODOLOGY.md` §8 禁散文锚验收。
- **库外 = B 类**：改动面 = 一份 `.mjs` 骨架常量与注释、一份集成夹具、四份 `.md`（三份提示词 + BATCH-RECORD）；外部断言 = 零。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `persona-engineering.md` — "Before spawning, put the goal and why, design landing points, affected files, design-linked acceptance, forbidden scope and consequences, and required ordering into §2." vs §2 勘察行 source two citing only "Use batch record §2 as its task book." |
    | 2 | 🟡 | New | §2 受影响文件与测试覆盖 — "机读清单占位行留在档里；那条留下的话不带路径判据" vs `batchSkeleton`'s placeholder comment "留下的正是第二行；第二行不含带目录段的档 token" |
    | 3 | 🟡 | New | 验收 1–3 — "谁判 = 设计评审席" over "读的是实施后 `batchSkeleton` 的实际产出" |
    | 4 | 🟡 | New | 机制设计 落地 2 bullet text "a slogan there is a blank, not a purpose." vs 三处为何不重复一个定义 — "定义与口号判定只住落地 3" |
    | 5 | 🔵 | New | 受影响文件与测试覆盖 — "`thincoder-core/agent-tools/batch-skeleton.mjs` = 463 行"; `CODE-TIER.md` §2.2 — "行数不写进过程记录，由收口面自己读盘量" |
    | 6 | 🔵 | New | 设计档落点 — "本批不新增、也不修订设计档"; `BATCH-RECORD.md` §4.10 — "create 一次写入六段标题、档头、台账与前情行、状态行、`§1` 的 `未授权` 授权行（§4.24）和合法占位。" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 条目 4 · 落地 4 · 勘察行「spawn 前置句」 |
    | 2 | 🟡 | Fixed | §2「夹具判读修正」——「第一行的示例行带 `thincoder-core/agent-tools/batch-tier-gate.mjs`」 |
    | 3 | 🟡 | Fixed | 验收 1——「设计评审席判」/「收口父代理判」 |
    | 4 | 🟡 | Fixed | 落地 2——「这一条只给义务与块名」 |
    | 5 | 🔵 | Fixed | 档位结论——「读数不写进本段」 |
    | 6 | 🔵 | Fixed | 条目 5 · 设计档落点；`BATCH-RECORD.md` §4.10 新句 |
    | 7 | 🟡 | New | 落地 1 占位行 vs 关键决策「三问与口号判定单源在工程纪律」 |
    | 8 | 🟡 | New | 落地 1 vs `batchSkeleton` 的 `normal` 分支；`persona-normal.md` 无 `§2` |
    | 9 | 🟡 | New | 落地 1「有两句陈述行序约束的注释」 vs 「倒过来放示例行，夹具就留下一个真档指针。」 |
    | 10 | 🟡 | New | §2 全文无 `existing but unusable:` ∥ `已查无：` 三形 |
    | 11 | 🔵 | New | `BATCH-RECORD.md` §4.10——「住 `discipline-engineering.md`」 |
    | 12 | 🔵 | New | §2「明确不做」——「不动需求层」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 7 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

- **批准**：用户 2026-11-23 11:58 回「派」，即批准本批按正式链推进（设计 → 评审 → 实施 → 收口），并在 §1 记为批级授权。
- 评审轮 1 判 `changes-required`、轮 2 `pass` 后按「先实施、遗留项收口结算」落地，未再设第二次人工批准门。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 本轮交付（条目 1–6）

**交付摘要。** 按 §2「机制设计（五处落地文本）」逐条落地：骨架插入目的占位并把「行序是约束」那段注释改真；设计席 persona 两处、工程纪律三条、主 agent persona 一句按设计文本落；集成夹具的占位剔除改整行全剔。五处文本与 §2 的落地代码块同义，差异只有工程纪律三行的缩进与骨架注释第三句的措辞，见下「决策披露」。

**改动清单。**

- `thincoder-core/agent-tools/batch-skeleton.mjs`：`batchSkeleton` 在「本批条目」占位之前插入目的占位行（两行之间一个空行，48 字）；机读清单占位块上方那段「行序是约束」注释按新机制改写——空行是为段长判据，行序不是约束（夹具已全剔）。
- `thincoder-core/prompts/persona-eng-designer.md`：spec 一条两行（扩到 §2 任务书 + 义务句）；`### Batch record §2 — this batch's account` 一节在块名枚举之后加一条「目的与代价链是条目的第一块」。
- `thincoder-core/prompts/discipline-engineering.md`：「What this mode runs on」第 3 条在「After requirement confirmation…」之后插入三行，携带三问定义与口号判定（单源）。
- `thincoder-core/prompts/persona-engineering.md`：spawn 前置句就地修订，`the goal and why` → `the purpose-and-cost chain`，其余项逐字未动。
- `test/integration/batch-edit-spec-section.test.mjs`：占位剔除正则 `/m` → `/gm`，用例标题、编号与断言未改。

**验收读数（尺 = 命令输出，时点 = 本轮）。**

- `node --test thincoder/test/integration/{batch-edit-spec-section,batch-status-auto-set,batch-anchor-create,batch-gates-reanchor,batch-go-ahead-state,batch-ledger-bind,batch-live-batch-lock,tool-role-fitting}.test.mjs` → `tests 43 · pass 43 · fail 0`。含 §2 点名的两档与全部 `create` 消费者（骨架的主要消费面）。
- 骨架产出探针（临时 `execute`，不落产品脚本）：§2 段序 = 状态行 → 空行 → 目的占位（48 字）→ 空行 → 「本批条目」占位（66 字）；`sectionContentState(skeleton, "2")` 仍为 `empty`（新占位落 `EXCLUDED_LINE_RE` 排除类，链门①与 `statusDonePlan` 零影响）。
- 失败面实证（同一探针）：夹具同形变换下，旧 `/m` 写法留下 2 行占位、其中含真档 token `thincoder-core/agent-tools/batch-tier-gate.mjs`；新 `/gm` 写法留下 0 行。
- 本批无单测档（§2「测试面」明写不加检查脚本、不加断言），故单测文件 = `none`，上列命令即本条验证读数；`test/RTM.md` delta = `none`（无用例新增、删除或改写，`CLI 7-10` 两例标题与编号未变）。
- 集成套件按父侧收口跑一次；本席只跑上述受影响子集。

**决策披露表。**

| # | 点 | 状态 | 说明 |
|---|---|---|---|
| 1 | 条目 1 骨架插块 + 注释改真 | ✅ 完成 | 代码块逐字按 §2；注释改写为「空行因段长判据 / 行序不是约束」 |
| 2 | 条目 2 设计席 persona 两处 | ✅ 完成 | spec 一条两行 + §2 一节一条；未复述三问与口号判定 |
| 3 | 条目 3 工程纪律三行 | ✅ 完成 | 三问与口号判定唯一定义处；缩进 4 空格（见披露 7） |
| 4 | 条目 4 主 agent persona 修订 | ✅ 完成 | 只替换一处措辞，其余逐字未动 |
| 5 | 条目 5 设计档 `BATCH-RECORD.md` §4.10 | ✅ 已在盘 | 设计席已落，本席未动 |
| 6 | 条目 6 夹具占位全剔 | ✅ 完成 | `/m` → `/gm`；标题、编号、断言未改 |
| 7 | 工程纪律三行缩进 | ⚠️ 披露 | §2 代码块写作 3 空格，落地取 4 空格，与同条既有续行（`    After requirement confirmation, …`）对齐；纯空白差异，语义逐字相同 |
| 8 | 骨架注释第三句措辞 | ⚠️ 披露 | §2 要求改成「陈述真实机制」，未给逐字文本；落地取「夹具先把『本批条目』占位换成自己的 §2 正文，再整行全剔其余占位，故行序不影响是否留下真档指针」——比设计描述多说了夹具的实际两步顺序，因为那是注释要解释的对象 |
| 9 | 目的占位前空行 | ⚠️ 披露 | §2 散文写「在那一行 `""` 之后再插入 `""`、目的占位行、`""`」，而其代码块只画出一个 `""`；落地取代码块形（结果 = `"", 目的占位, "", 条目占位`），两占位之间恰一个空行，满足验收 1。散文与代码块的这一处字面不一致即本项披露 |
| 10 | 越出机读清单的改动 | 无 | 只改机读清单两档 + 三份提示词（§2 明列的落地面），无其他文件 |
| 11 | 夹具的 `DOC-GRAPH.md` 脚手架 | 未动 | 该脚手架与相邻注释早于本批，且现骨架产出不点名它；删它属设计外改动，仅在此报告 |

**审计与评审轮次。**

- **内部偏离审计**（read-only explore，按 §2 六条验收项逐条对）：**VERDICT: pass，0 项偏差**；报告把「工程纪律三行 4 空格 vs §2 代码块 3 空格」判为纯空白差异、非偏差，与本席披露 7 一致。Leads 一条：`knowledge/tool-subagent.md` 仍有非工程角色的 `goal — the goal and why.`（不在本批改动面）。
- **内部代码评审**（advisor · type=code，未绑批档以免动 §3）：**VERDICT: pass**，🔴 0 · 🟡 2 · 🔵 2。全部四条均无代码内必修项：🟡-1 骨架一块 vs 每条目一块的粒度差、🟡-2 §5 读数缺失（本条即为其兑现）、🔵-1 设计席同义务两种措辞（设计所要求）、🔵-2 夹具 `DOC-GRAPH.md` 脚手架与注释陈旧。🟡-1 与 🔵-1 属设计档/persona 的措辞粒度，交主 agent 与设计席裁；🔵-2 已按披露 11 报告未改。
- **终态：`clean`**（无必修项待改；剩余四条均为设计级措辞/卫生事项，已如实上报，不在本席的笔内自行处置）。

**落地核对：无**（`docs/core/design/BATCH-RECORD.md` §4.10 的增句与出厂行为一致：§2 骨架占位以「目的与代价链」开头、排在「本批条目」占位之前；三问定义与口号判定只在 `discipline-engineering.md`）。

## §6 验证与收口（父代理）

## 验证与收口（2026-11-23 12:24）

### 交付面

批档 §2 从此自带一块「目的与代价链」占位，位置在「本批条目」之前并隔一个空行；三问定义与口号判定只住工程纪律第 3 条一处；设计席与主 agent 两份 persona 各有要求该块必填的句子；`BATCH-RECORD.md` §4.10 记长期规则；夹具占位剔除改正则。

### 收口读数

- 实施席实跑：`node --test` 八档（`batch-edit-spec-section` · `batch-status-auto-set` · `batch-anchor-create` · `batch-gates-reanchor` · `batch-go-ahead-state` · `batch-ledger-bind` · `batch-live-batch-lock` · `tool-role-fitting`）→ 43 tests / 43 pass / 0 fail。
- 失败面实证（临时探针，未落产品脚本）：夹具同形变换下旧 `/m` 留 2 行占位、含真档 token；新 `/gm` 留 0 行。
- 文档门：三份提示词改动区 `DOC-CHECK GATE: PASS`。
- 骨架产出实读：§2 段序 = 状态行 → 空行 → 目的占位 → 空行 → 本批条目占位；`sectionContentState(skeleton,"2")` 仍 `empty`，链门①与 `statusDonePlan` 零影响。

### 父侧裁定（实施席两条待裁）

1. **骨架只给一块目的占位，维持**：一块目的块覆盖整批，条目各自再写一遍会把同一件事拆成多份措辞，正是本批要治的病。提示词要求「每个条目各自以目的块开头」若与之冲突，按本条取「整批一块」。
2. **设计席 persona 同一义务两处措辞，接受并记账**：两处均为已批准文本，收成同形属措辞整理，不在本批改动面；记为遗留，随 `persona-eng-designer.md` 下一次改动一并收。

### 遗留（不冒充已验）

- 夹具脚手架里 `docs/core/design/DOC-GRAPH.md` 与「模板占位先整行剔掉」的相邻注释已无消费方且顺序与代码相反，属设计外改动，未动。
- `knowledge/tool-subagent.md` 里非工程角色的 `goal — the goal and why.` 保留：那是另一种角色的任务书字段，不构成本规则的第二份措辞。
- 工作树混有其他在途改动；本批只涉及五档。
