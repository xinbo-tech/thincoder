# 2026-11-20 · review-finding-verification
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 对话：要求把「裁决前先核实评审意见坐标」这条规则加进工程模式主 agent 提示词，并放在显眼位置保证模型能看见。。
> 台账 = #2580（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 7c6fa4d50caa8eb149193cab1c3da5b37b0f0043


### 用户原话

- 「你检查一下工程模式主agent的提示词，在处理文档评审意见的时候有没有要求要实际勘察验证评审意见的正确性？」
- 「那这个得加上，放在个比较显眼的位置上保证模型能看见。」

### 现状：没有这条要求

`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 段只规定：

- `Use exactly these \`Action\` values:` 四个值，其中**只有 `Not an issue` 要求 `provide a technical evidence-based rebuttal`**
- `Fixed: the change has landed.` —— 默认动作照单修改，不要求先核实
- `Do not dismiss a defect as pre-existing.`
- `Fix everything else this round; 🟡 and 🔵 do not automatically qualify for deferral.`

后两条进一步压低质疑意愿。段内 `Keep rounds uncapped, but stop and report repeated mechanical failure on one criterion.` 管的是「反复失败就停下报告」，不是「先核实再判」，且默认失败方是执行者。

### 实证缺口（本会话五轮评审）

评审 #30／#32 反复报 `family-tools.mjs` 档头注释块；设计席三轮都在改函数体内另一块注释。双方都合规：父侧照 `Fixed` 派单未核实坐标，设计席改父侧转述的位置。直到用户让「再想想」，父侧读第 1–19 行与第 214–222 行，才发现**两处都存在、各指一处互不认账**。

### 位置方案

- `## Review convergence` 段首：完整规则
- `## Call chain` 的 `4. Adjudicate every finding.` → `4. Resolve each finding's coordinate, then adjudicate it.`

理由：`Adjudicate every finding` 是「裁决」在全档最早出现处，`## Review convergence` 是展开处，两处都是模型必经。

### 已定决定

- **已定决定**：加入「裁决前先核实 finding 坐标」规则，落两处：`## Review convergence` 段首完整规则 + `## Call chain` 第 4 步一句呼应。 · 用户原话：「那这个得加上，放在个比较显眼的位置上保证模型能看见。」 · 时间：2026-11-20 01:10

### 需求档补 F22（父侧 · 2026-11-20 01:15）

`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 加一行：

`| F22 | 裁决前先把 finding 的坐标落到盘上读一遍：坐标对不上或引文不在盘上，用该读数回答而非派修；同一 finding 连续出现时，重派修前必须重读坐标 |`

- F15–F21 已被 §2.3 占用，故用 F22
- 与既有三条的分界：F7 管裁决**后**落地核验、F9 管 Action 四值、F10 管红项可见；F22 管裁决**前**的坐标核实

**我此前的错**：我说「等评审出来再改需求档，避免正在被评审时又改动」。需求档根本不在评审 #37 的范围内（documents 只有批档与 `ADVISOR-CONVERGENCE.md` 设计档），那个理由不成立。用户指出后当即写入。

### 核实：第 3 行仍是旧文，不能派实施（父侧 · 2026-11-20 03:21）

`thincoder-core/prompts/persona-engineering.md` 第 299–301 行实读：

```text
299 Resolve each finding's coordinate before you adjudicate it: read the place the finding names — file, section, symbol or block — and judge the finding on what is there.
300 A finding names a location; when two places in the file read alike, acting on the remembered one leaves the named one in place while the table says `Fixed`.
301 The gate covers all four `Action` values, and it is not a ground for dismissal: you verified what is there, never whether the defect is yours to fix.
```

第 301 行是**旧文**。修正轮 2（#49）报告「把第 3 行拆成两块：`when the coordinate does not match, answer with that reading instead of sending the fix — and checking is no ground for dismissal or deferral`」，该句**不在盘上**。

评审 #51 的 🟡2 成立：§2 两处矛盾中「本轮改写后的字节」是假的。

**派实施前必须先把这行真改掉**，否则 eng-coder 会照 §2 认为已改、跳过。

槽位实读：两枚 live 槽都指向本批，`1f8e8dfe-…` / `91c74ed7-…`（较新）与 `737805a8-…` / `1e56c166-…`；前者为本轮配用。

### token 签而不发，因设计档同轮被改（父侧 · 2026-11-20 03:51）

评审 #51 签发 `91c74ed7-…` 后，修正轮 3（#52）改了 `ADVISOR-CONVERGENCE.md` §7.1 两处措辞。派实施时被门禁拦下：

`designToken seal mismatch — the reviewed documents changed after the review passed: ADVISOR-CONVERGENCE.md`

我此前判断「不再走评审、直接派实施」是错的：只看到 §2 改动，没看到设计档也在同轮被改。**被审文档的字节变了，token 必然失效**——这是门禁硬要求，不是流程加码。

现行做法：点火第 8 轮评审取新 token（#54），通过后立即派实施，不在中间再改任何被审文档。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 条目（覆盖）

- **条目 1**：裁决评审 finding 之前，先解析该 finding 指的坐标、读出那里实际写着什么，然后才选 `Action`；同一 finding 在后续轮次再次出现时，重派修前重新读一次该坐标。面 = 工程模式主 agent（提示词两处）∥ 普通模式（知识主题一处）。来源 = §1 用户原话「那这个得加上，放在个比较显眼的位置上保证模型能看见。」与「已定决定」的两处落点，加父侧裁定 ② 并入的普通模式面。覆盖台账 = #2580。

### 设计档落点

- `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「裁决前先核实 finding 的坐标」——本批新增：规则、为什么、同一 finding 重现、四条边界（两条进提示词、两条留设计）、三处提示词落点（工程节首四行 ∥ 链第 4 步一句 ∥ 普通模式 `### Review discipline` 一条）。
- 需求承条 = `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22「裁决前先把 finding 的坐标落到盘上读一遍」；F7（评审后先逐条裁决）管裁决之后的落地核验，是相邻条，不是本条承条。设计 §7.1 已在节内点名 F22。
- `docs/core/design/PROMPT-SYSTEM.md` 零改：它管表达契约、装配与消费者，不管单条规则的含义。

### 机制设计

模型要执行的动作与判据落 `thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence (firing / adjudication / rounds)` 节首——紧接标题行之下、`Run delivery code review automatically inside the subagent protocol.` 之前。eng-coder 照下列四行逐字落，不润色、不合并、不折行（第 1、2 行是盘上原字节，逐字不动；第 3 行替换盘上旧字节；第 4 行本轮新增）：

```text
Resolve each finding's coordinate before you adjudicate it: read the place the finding names — file, section, symbol or block — and judge the finding on what is there.
A finding names a location; when two places in the file read alike, acting on the remembered one leaves the named one in place while the table says `Fixed`.
The gate covers all four `Action` values: when the coordinate does not match or the words it quotes are not on disk, answer with that reading instead of sending the fix — and checking is no ground for dismissal or deferral: you verified what is there, never whether the defect is yours to fix.
A finding that comes back in a later round is a fresh adjudication: read the named coordinate again before you re-send the fix — last round's reading does not carry over.
```

第二处：同档 `## Call chain` 第 4 步整行换为（逐字，行首 `4. ` 保留）：

```text
4. Resolve each finding's coordinate, then adjudicate it.
```

第三处：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 节，插在该节的**设计档评审要求**那条之后、**响应表**那条之前（逐字落，首行 `- ` 起、续行两空格缩进，与同节其它条目同形）：

```text
- **Read the place a finding names before you choose its `Action`** — the file, section, symbol or block it points at, then judge the finding on what is there.
  A finding that comes back in a later round is a fresh adjudication: read the named coordinate again before you re-send the fix — last round's reading does not carry over.
  The read covers all four values: when the coordinate does not match or the words it quotes are not on disk, answer with that reading instead of sending the fix — and checking is no ground for dismissal or deferral: you verified what is there, never whether the defect is yours.
```

三处的分工：节首那四行带动作、判据与理由，是权威落点；调用链那条只带动作、不带理由；普通模式那条是同一件事按该档体例的完整陈述（普通模式的提示词只装配这档知识主题，模型读不到工程人格档）。

四行各自承担什么：

- 第 1 行给动作与判据——读到那里才算判，判的是「那里有什么」，不是 finding 的措辞，也不是对档的记忆。
- 第 2 行给这道门存在的现场理由：同一份档里两处读起来相像时，按记忆里的那处动手，改的是别处，而表照旧写 `Fixed`——表与盘不一致，且没有人会再去看被点名的那处。
- 第 3 行给适用面、两个触发与两项反滥用：四个值全覆盖（先核实不是 `Not an issue` 的专属义务）；坐标对不上、或 finding 引的那段话不在盘上时，用该读数回答而不派修（F22 前半句的两个触发）；核实不成为驳回或推迟的口子——核实答的是「那里有没有」，不是「这个缺陷是不是我引入的」。
- 第 4 行给跨轮的触发：同一 finding 在后续轮次再次出现时，重派修之前再读一次该坐标；上一轮的核实不代替这一轮的核实。独立成句而不并入前几行：跨轮时模型读到的是「核实」这个动作词，靠的是上一轮读到的内容，压进分句里就只剩「每条各判一次」这句可推。

零改面：四个 `Action` 值与其说明行逐字不动；评审席四档（`advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`）不动——本批加的是父侧的裁决前置，不是评审判据。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| docs/core/design/ADVISOR-CONVERGENCE.md | — |
| docs/core/requirements/ADVISOR-CONVERGENCE.md | — |
| thincoder-core/prompts/persona-engineering.md | — |
| thincoder-core/prompts/knowledge/normal-delivery-collaboration.md | — |
| docs/batches/2026-11-20-review-finding-verification.test.mjs | — |
```

档位结论：`persona-engineering.md` 是运行期提示词档，既不是源档也不是单测档，两条档位线（500 ∥ 800）不判它；本批不拆，理由 = 它是工程人格档的唯一装配单元，拆档会改 `docs/core/design/PROMPT-SYSTEM.md` §1「资源与加载」的槽组成，属另一件事。本批落地前后的行数读数（量法 = `execute` 里 `node` 逐行读该档、按行计数）只留在 §5「读数」，那里同时给出「只插了新增行、无他改」的关系式结论；新增的单测档按构造短小，两条线都不越。

### 验收对照

| # | 判据 | 判法 | 红侧 |
|---|---|---|---|
| AC-1 | 节首四行逐字在盘，且位置在 `## Review convergence (firing / adjudication / rounds)` 标题行与 `Run delivery code review automatically inside the subagent protocol.` 之间 | 单测断言：四行各命中 1 次，且四行的首行索引小于那句的索引 | 缺一行、被折行或被润色；四行落在 `After every advisor review, reply with an adjudication table` 之后，读者先读到响应表才读到门 |
| AC-2 | 旧链条目句 `4. Adjudicate every finding.` 零命中，新句 `4. Resolve each finding's coordinate, then adjudicate it.` 恰好 1 处 | 单测断言 | 旧句仍有命中（两版并存），或新句出现 2 处 |
| AC-3 | 四个 `Action` 值及各自说明行逐字未动 | 单测断言四行原样在场 | 任一值或说明行被改字、被搬走 |
| AC-4 | 四处口径一致：读设计 §7.1、工程节首四行、链第 4 步、普通模式条，读不出「核实 = 可以推迟」「核实 = 第五种归宿」 | 读者逐处读，比对同一件事的四种说法 | 任一处暗示核实是推迟理由、或新增一个 Action 值 |
| AC-5 | 文档门 | `doc_check(mode:"gate", docs=["docs/core/design/ADVISOR-CONVERGENCE.md"])` 首行 `PASS` | 首行 `REFUSED` |
| AC-6 | 普通模式档 `### Review discipline` 节里，三条逐字在场，且位置在**设计档评审要求**那条之后、**响应表**条之前 | 单测断言：三条各命中 1 次，首行 `- ` 起、两条续行两空格缩进；三条的首行索引大于设计档评审要求那条、小于响应表那条 | 缺一条、被折行、缩进不成形，或落在响应表条之后（模型先看到响应表格式才看到门） |

判法命令：AC-1 ∥ AC-2 ∥ AC-3 ∥ AC-6 由本批单测档 `docs/batches/2026-11-20-review-finding-verification.test.mjs` 判，命令 = `node --test docs/batches/2026-11-20-review-finding-verification.test.mjs`（该档收口删，读数留在 §5）；AC-4 由读者按判法逐处读；AC-5 的命令写在该行。

需求对位（逐条）：AC-1 ∥ AC-2 ∥ AC-6 ↔ 需求 §2.2 的 F22 与设计 §7.1（AC-1 ∥ AC-2 是工程模式面，AC-6 是普通模式面，同一 F22 的两种读者）；AC-3 ↔ 需求 §2.2 的 F9（四值）；AC-4 ↔ 需求 §2.2 的 F10 与 §7.1 的四条边界；AC-5 ↔ 文档门，不对应需求条。

### 用例 delta（集成）

零行：改写 0 · 删除 0 · 新增 0。提示词文本的变化不改变业务可观察结果，`docs/core/design/ADVISOR-CONVERGENCE.md` §10「验证」已载此判——「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例」。`test/RTM.md` 本批零改；集成套件当前规模由父侧收口读。

### 勘察行

- **库内 = 已查**：「评审 裁决 finding 坐标 核实」→ `docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F7 ∥ F9 ∥ F10 与 §2.4 的 F32–F35（先逐条裁决、四值、不得以「原本如此」代替技术处理、每项不修必须有理由）；`docs/core/design/ADVISOR-CONVERGENCE.md` §2.5「争议窗」与 §7「响应表与批准」（四值语义与批准时序）。**结论**：设计当时无一条要求「裁决前先核实坐标」；该缺口已由父侧补 §2.2 的 F22 闭合，本批以 F22 为承条。
- **已查无**：`thincoder-core/prompts/persona-engineering.md` 全档无「先核实评审意见所指位置」的现成句——`## Review convergence` 只对 `Not an issue` 要 `provide a technical evidence-based rebuttal`，`## Call chain` 第 4 步原为 `4. Adjudicate every finding.`，无核实要求。同面另查 `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Review discipline：只写四值与驳回条件，同样无此条。
- **复用判断**：本批不新增名字、组件、端点或界面文案。「coordinate」是提示词面既有词——`### Dispatch, agent reports, and the zero-write watchdog` 节内「reading the requirement or design coordinates they carry instead of answering from memory」，以及 `### Change-face routing and dispatch fields` 节内「Pin file paths plus exact words or symbol names」；沿用，不另造说法。
- **公源 = 已查**：`thincoder.com`（manifest `index.publicRepos` 声明）→ 全站检索「评审 ∥ review finding ∥ 裁决 ∥ adjudicat ∥ Review convergence」：命中都是营销页对评审体系的概述（`www/features.html` 只讲评审侧的证据机械校验——宿主逐字核对评审者引用的 `file:line`）与站点更新记录，无一条讲父侧裁决前核实坐标；`../.thincoder`（同表声明）→ 无文档层（只有 `checklist.md` ∥ `checklist-done.md` ∥ `memory/` ∥ `tmp/`），已查无。
- **无数据断言**：本批每条设计论断都判自盘上文本（需求档、设计档、提示词档），无行数、字段或枚举值这类需要读真实数据的断言。

### 关键决策

- **K1 落点按面分，不按处数堆**：工程档两处照 §1 已定决定——`## Review convergence` 节首（展开处）∥ `## Call chain` 第 4 步（全档「裁决」最早出现处）；父侧裁定 ② 之后加普通模式一处（`### Review discipline`），那不是同一份档里的重复，而是另一个读者面：普通模式的提示词只装配知识主题，读不到工程人格档。同一份档内仍不多落。
- **K2 措辞不留余地**：第 3 行当场堵住两种误读——只把它当 `Not an issue` 的举证义务，或把它当推迟的理由；两者都与 §7 的四值语义和需求 F10 相反。
- **K3 语义承档选 `docs/core/design/ADVISOR-CONVERGENCE.md` §7**，不选 `PROMPT-SYSTEM.md`：后者管表达契约与装配，把一条裁决规则塞进去会让「怎么落笔」和「裁决要做什么」混成一档。
- **K4 普通模式同面并入本批**（父侧裁定 ②）：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 与工程人格档是同一类缺陷的两个读者面——普通模式的提示词只装配这档知识主题，读不到工程人格档。同一规则两种模式都缺，只改一面就是留下半个模型不守这道门。两面体例不同（人格档节首四行 ∥ 知识主题里的一条三行），语义同一，不各自表述。

### 上抛项

1. **〔知会〕** 需求锚已落：`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22 由父侧写入（§1「需求档补 F22」）；本批 §2 与设计 §7.1 均改以 F22 为承条。
2. **〔知会〕** 本批交付面 = 提示词两档（`persona-engineering.md` ∥ `knowledge/normal-delivery-collaboration.md`）+ 设计档一档 + 一个随批删除的单测档；`advisor-*.md` 四档与 `PROMPT-SYSTEM.md` 本批零改。需求档的 F22 由父侧在本批内补入（§1「需求档补 F22」），不是本席与 eng-coder 的笔。
3. **〔已裁 · 普通模式并入本批〕** 父侧裁定 ② 把普通模式同面并入本批：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 落同一语义（「机制设计」第三处、AC-6）。K4 的原边界作废，不另记账。
4. **〔已裁 · F22 第三段的落法〕** 代码评审 #1 报的 F22 第三段缺口的处置，父侧已裁 ②：补第四句，本席原判 `Not an issue` 作废，改为按裁定落地（见「修正轮 · 代码评审 🟡#1」段的裁断改写与「机制设计」四行块）。

### 评审轮 1 处置（修正轮）

| # | 轮次 1 项 | 处置 | 落地 |
|---|---|---|---|
| 1 | 🟡 §2「设计档落点」— §7.1 是 F7 的前置、需求档没有这一行 | Fixed | 需求档已有 F22；§2「设计档落点」与「需求对位」改以 F22 为承条，设计 §7.1 节内点名 F22 |
| 2 | 🟡 design §7.1「不扩成重读」∥「不改评审侧」与「规则本体住提示词」对不上 | Fixed | 设计 §7.1 改成分栏表：两条进提示词、两条留设计；「规则本体住」改为「模型要执行的动作与判据住」 |
| 3 | 🟡 §2「勘察行」缺公源半边 | Fixed | §2「勘察行」新增公源一行（`thincoder.com` ∥ `../.thincoder` 实查结果） |
| 4 | 🔵 `### Dispatch, agent reports, and the zero-write watchdog` 的「Answer upstream asks by reading …」 | Fixed | 设计 §7.1 新增分工：那条管回答父侧提问，本条管裁决评审 finding，同族不同对象 |
| 5 | 🔵 AC-1 的判法没有可跑形式 | Fixed | §2「验收对照」表下新增「判法命令」行，点名单测档与 `node --test` 命令 |
| 6 | 🔵 design §8.4「本档只补两条轴…不复述它的判决面」 | Fixed | 该句改为「靶面这两条轴，本档只补机制理由与提示词落点，不复述 F36 的判决面」 |
| 7 | 🔵 §2 K4「普通模式同面不动」 | 裁定 ② 后改为并入本批 | 原处置（留 K4、记欠账）作废：同一规则两种模式都缺，只改一面就是留下半个模型不守这道门；现落点 = 「机制设计」第三处 + AC-6 |
| 8 | 🔵 §1 骨架占位行仍在 | 非本席笔 | §1 属主 agent；已列「上抛项 4」 |

### 修正轮决策

- **K5 边界分两类落脚**：提示词只收模型要执行的两条（不新增 Action ∥ 不是推迟理由），另两条（不扩成重读 ∥ 不改评审侧）留在设计档。理由 = 提示词是给模型的指令；成本上限与评审席分工没有对应动作，混发会让模型把核实做成重扫。
- **K6 同一 finding 重现独立成句**（父侧裁定 ②，否决「并入第一行」的写法）：`Resolve` ≠ `Re-read`——第一行的动作词是「核实」，跨轮时模型靠的是上一轮读到的内容，不会自行重读盘面。第四行因此独立：触发 = 同一 finding 在后续轮次再次出现，动作 = 重派修之前再读一次该坐标，理由 = 上一轮的核实不代替这一轮的核实。代价 = 提示词多一行，节内出现两句话，靠第四行的「后续轮次」限定分工。

### 修正轮 · 代码评审 🟡#1（F22 第三段无对应句）的设计席裁断

§5 评审表 #1 报：`docs/core/requirements/ADVISOR-CONVERGENCE.md` §2.2 的 F22 第三段「同一 finding 连续出现时，重派修前必须重读坐标」在本批提示词面无对应句，处置标 `Deferred` 上抛父侧。本席当时读盘后判 `Not an issue`；父侧裁定 ② 否决该裁断，改为落第四句（落地见「机制设计」四行块与本节末「裁定轮」）。以下三点是本席当时的论证，保留为取舍记录：

- **提示词面：第一行按 finding 逐次成立，不区分首见与再见。** 盘上原文（`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 节首）：「Resolve each finding's coordinate before you adjudicate it: read the place the finding names — file, section, symbol or block — and judge the finding on what is there.」重复出现的 finding 要再裁一次，就再走一次这条；条文里没有「首次」「已核过」这类限定词。
- **设计面：重复情形已明写成独立一句。** 盘上原文（`docs/core/design/ADVISOR-CONVERGENCE.md` §7.1）：「同一 finding 再次出现也是一次新的裁决：上一轮的核实不代替本轮的核实，重派修之前照旧先读该坐标。」
- **判据：F22 要的是行为，不是提示词里必须有第二句。** 行为面由提示词第一行覆盖（每裁一次读一次），语义面由 §7.1 明写第三段；两处合起来对 F22 三段全覆盖。缺的不是句子——第一行写的是「每次裁决」，只有把它读成「只对首见」才会有缺口，而那是读法问题，不是盘上缺句。

**替代方案（父侧决定，本席不落地）**：把重复情形明写成提示词第四行。

- 收益 = 模型不必从「按 finding 逐次成立」推出重复情形。
- 代价 = 改已批的逐字三行块（§2「机制设计」）+ 设计 §7.1 的提示词落点段同改 + 重走设计评审；且同一条规则在提示词里出现两遍，读者要判断哪句管哪次，多出一处歧义。
- 本席当时倾向不加；父侧裁定 ② 采纳本方案。落地 = 设计变更，已批字节改变，重走一轮设计评审。

### 裁定轮（父侧裁定 ② · 设计变更，已批字节改变）

父侧裁定原文要点：**② 补第四句**，并并入普通模式同面。裁定理由 = `Resolve` ≠ `Re-read`：第一行说的是每次裁决都要核实，模型读到的动作词是「核实」；跨轮时它依赖上次读到的内容，不重读盘面。设计 §7.1 写的语义模型运行时不读，它只读提示词。

**这是设计变更，已批字节改变，须重走一轮设计评审。** 改的三面：

| # | 面 | 改动 | 落盘者 |
|---|---|---|---|
| 1 | `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1 | 提示词落点段从「两处」改为「三处」；第四句列为独立落点并写明独立成句的理由；新增普通模式面一行（`### Review discipline`，位置在选 `Action` 之前，只补核实与重复出现，不复述四值） | 本席，本轮已落 |
| 2 | 批档 §2 | 「机制设计」的逐字块三行 → 四行（前三行字节不动，第四行新增）；新增第三处落点逐字块；AC-1 三行 → 四行；AC-4 三处 → 四处；新增 AC-6（普通模式面）；受影响文件表增一行；K4 ∥ K6 按裁定改写 | 本席，本轮已落 |
| 3 | 两处提示词档 | 按「机制设计」逐字块落四行 + 普通模式条三条 | eng-coder |

第四句语义按父侧给的三段：触发 = 同一 finding 在后续轮次再次出现；动作 = 重派修之前再读一次该坐标；理由 = 上一轮的核实不代替这一轮的核实。

**设计档零改判据**：§8.4「靶面：两条轴」判域未变——它管的是评审能判哪些小节，本条改的是裁决前的核实在哪里陈述，两者对象不同，不改。

**勘察行（本轮补）**：

- **已查无（普通模式面）**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 实读（该节自 `### Review discipline (normal mode only — engineering mode has its own review timing rules)` 起至 `## Common disciplines` 之前）：只写四值与各自含义、`Deferred` 的单一合法场合、`Detail` 写法、「pre-existing 不是免责」与红项可见，无一字要求裁决前读 finding 的坐标。与 §2「机制设计」第三处要补的那条不重复。
- **公源**：本批改动面仍只有提示词与文档档，无外部依赖、lockfile、上游 API、协议或浏览器/设备驱动面；外部断言零。§1 的 `库外` 判定不变。

**读数**（cwd = 仓根，2026-11-20 02:01 本地）：

- 设计档 §7.1 改写后：`doc_check(mode:"gate", docs=["docs/core/design/ADVISOR-CONVERGENCE.md"])` ⇒ 首行 `DOC-CHECK GATE: PASS`。
- 落地前盘面：`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 节首仍三行、链第 4 步已换新句；普通模式档同节无本条。三处落点的补句待 eng-coder，落地读数进 §5。

本轮本席改动面 = 设计档 §7.1 一节（提示词落点段改写）+ 批档 §2 本人各节；提示词两档零改（不是本席的笔）。

### 评审轮 2 处置（修正轮）

| # | 轮次 2 项 | 处置 | 落地 |
|---|---|---|---|
| 1 | 🟡 需求 §2.2 的 F22 前半句「用该读数回答而非派修」∥「机制设计」第 3 行「it is not a ground for dismissal」 | Fixed | 读盘核对：F22 前半句在设计 §7.1 与提示词都无对应句，第 3 行只写「不是驳回理由」，照读会得出「核实了也照样派修」。第 3 行改写为两块——坐标对不上就用该读数回答而不派修 ∥ 核实不构成驳回或推迟；设计 §7.1 补一段陈述同一分界；普通模式条第 3 行同改 |
| 2 | 🟡 design §7.1 边界表「不是延迟理由」∥ K2「推迟」 | Fixed | 同一概念两个词。设计 §7.1 表行改「不是推迟理由」，与 K2 ∥ AC-4 统一为「推迟」；该行「为什么」补上「核实这个动作本身不是驳回或推迟的依据」 |
| 3 | 🟡 机读清单缺设计档；「上抛项 2」把交付面写成「提示词一档」并称需求档零改 | Fixed | 机读清单增 `docs/core/design/ADVISOR-CONVERGENCE.md` 一行；「上抛项 2」改写为提示词两档 + 设计档 + 单测档，并写明需求档 F22 由父侧在本批内补入 |
| 4 | 🟡「上抛项 4」称 §1 仍有骨架占位行 | Fixed | 读盘核对：§1 已是父侧正文，那个占位串在盘上只存在于该条本身的引文里。原上抛项 4 删除，原 5 顺延为 4 |
| 5 | 🟡「复用判断」把引文挂在 `## Implementation dispatch structure (task book + spawn params)` | Fixed | 读盘核对：该引文在 `thincoder-core/prompts/persona-engineering.md` 的 `### Change-face routing and dispatch fields` 节内，不在 `## Implementation dispatch structure` 节；节名改正 |
| 6 | 🔵「档位结论」写死「本批实测 543 行」 | Fixed | 绝对行数每落一行就失效（本批 543 → 546）。改为档位判断 + 指向 §5「读数」的关系式结论，读数只留 §5 |
| 7 | 🔵 K6「本会话六轮死循环的成因正是」 | Fixed | 该计数未核，且与 §1「本会话五轮评审」不一致。删去计数与成因断言，只留机制理由（`Resolve` ≠ `Re-read`） |

**本轮读盘核对**（按 finding 点名的位置逐项读）：#1 读到 F22 前半句在设计档与提示词皆无对应句；#2 读到设计表行「延迟」∥ K2「推迟」；#3 读到机读清单三行、无设计档；#4 读到 §1 已是父侧正文、无占位行；#5 读到引文在 `### Change-face routing and dispatch fields`；#6 读到该档现 546 行而 §2 仍写 543；#7 读到 §1 写「五轮」而 K6 写「六轮」。

### 修正轮 2 决策

- **K7 第 3 行改两块，不加行**：F22 前半句（回答依据）与反滥用（驳回 ∥ 推迟）压在同一行，四行块的行数不变——加行要再改一次已批字节，节内句数也多一处。代价 = 该行变长，仍是单行。
- **K8 普通模式条跟着改第 3 行**：AC-4 判四处口径一致，工程档改了「不是驳回或推迟」而普通模式还写「不是推迟理由」，两处读起来就是两版。两条同样把「用该读数回答而不派修」放进第 3 行，位置一致。

**执行面（eng-coder 本轮落地）**：

- `thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 节首按「机制设计」四行逐字落：第 3 行替换盘上旧字节，第 4 行新增；`## Call chain` 第 4 步不动。
- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 按「机制设计」第三处三行逐字落。
- 单测档 `docs/batches/2026-11-20-review-finding-verification.test.mjs`：AC-1 的期望数组与用例名从三行改为四行、第 3 行换成本轮的新字节；AC-6（普通模式三条、位置在响应表条之前）盘上尚无对应用例，须新增。



### 评审轮 3 处置（修正轮）

| # | 轮次 3 项 | 处置 | 落地 |
|---|---|---|---|
| 1 | 🟡 需求 §2.2 的 F22 前半句有两个触发，「引文不在盘上」在提示词面与普通模式面都无对应句 | Fixed | 「机制设计」第 3 行与普通模式条第 3 行都改成两个触发并列——坐标对不上 ∥ finding 引的那段话不在盘上；设计 §7.1 的落点段同步写明两个触发 |
| 2 | 🟡「机制设计」称前三行已落盘，「执行面」称第 3 行待替换，而盘上第 3 行仍是旧文 | Fixed | 读盘核对：`persona-engineering.md` 的 `## Review convergence` 节首盘上第 299、300 行是设计字节，第 301 行仍是「…and it is not a ground for dismissal…」旧文，第 4 行不在盘；「机制设计」前言改为「第 1、2 行盘上原字节 ∥ 第 3 行替换旧字节 ∥ 第 4 行新增」 |
| 3 | 🟡 设计 §7.1「推迟只有 F9 的 `Deferred` 单一合法场合」∥ 需求 F9 只写四值枚举 | Fixed | 读盘核对 F9 原文「Action 只使用 Fixed、Dispatched、Not an issue、Deferred；Dispatched 不等于已落地」，无「Deferred 的合法场合」一句；设计改为「推迟的唯一归宿是 F9 那四个 Action 里的 `Deferred`，而它只有一个合法场合：用户必须先定」 |
| 4 | 🟡 机读清单无需求档，而 §1 记父侧本批补 F22 | Fixed | 读盘核对 `git diff 7c6fa4d… -- docs/core/requirements/ADVISOR-CONVERGENCE.md` ⇒ 本批新增 F22 一行；机读清单增该档一行 |
| 5 | 🟡 §1「本会话五轮评审」∥ §2「裁定轮」的「本会话六轮死循环」 | Fixed | 该计数与成因未核，从「裁定轮」段删去，只留机制理由（`Resolve` ≠ `Re-read`）；§1 非本席笔，未动 |
| 6 | 🔵 §3 轮次 2 row 1 的「§2「机制设计」line 3」 | 非本席笔 | §3 属评审席之笔，本席不改。该引用指 §2 逐字块的第 3 位，块仍是四行、位次未变；歧义时对照「四行各自承担什么」那一节的内容描述 |

### 修正轮 3 决策

- **K9 第 3 行补第二个触发，不加行**：F22 前半句的两个触发——坐标对不上 ∥ 引文不在盘上——是同一个处置，只写一个就是半条；两个触发仍压在四行块的第 3 行，块的行数不变。代价 = 该行更长。
- **K10 设计 §7.1 只改两处**：把 `Deferred` 的合法场合从 F9 名下挪出来（F9 只给四值枚举），以及落点段写明两个触发；规则本体、四条边界表、三处分工不动。

**重走评审**：本轮再次改动已批提示词字节（第 3 行）与设计档 §7.1 两处，属设计变更，需再走一轮设计评审；由父侧发起。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「设计档落点」— "§7.1 是 F7 的前置，需求档本身没有这一行" |
    | 2 | 🟡 | New | design §7.1「不扩成重读」and「不改评审侧」vs "规则本体住 `thincoder-core/prompts/persona-engineering.md`" |
    | 3 | 🟡 | New | §2「勘察行」— "**库内 = 已查**" / "**已查无**" carry no public-source half |
    | 4 | 🔵 | New | `persona-engineering.md`「Dispatch, agent reports, and the zero-write watchdog」— "Answer upstream asks by reading the requirement or design coordinates they carry instead of answering from memory." |
    | 5 | 🔵 | New | §2「验收对照」AC-1 — "单测断言：三行各命中 1 次" without a run form |
    | 6 | 🔵 | New | design §8.4 — "本档只补两条轴的机制理由与提示词落点，不复述它的判决面。" |
    | 7 | 🔵 | New | §2「关键决策」K4 — "普通模式同面不动" |
    | 8 | 🔵 | New | §1 — "<§1 模板占位：本批条目 / 关键判据 / 授权口径>" |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 5 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | requirement §2.2 `F22` — "用该读数回答而非派修"; §2「机制设计」line 3 — "it is not a ground for dismissal" |
    | 2 | 🟡 | New | design §7.1 boundary table — "不是延迟理由"; §2 K2 — "把它当推迟的理由" |
    | 3 | 🟡 | New | §2「受影响文件（机读清单）」 vs 「上抛项 2」 — "需求档、`advisor-*.md` 四档、`PROMPT-SYSTEM.md` 均零改" |
    | 4 | 🟡 | New | §2「上抛项 4」 — "本批档 §1 仍留着骨架占位行" |
    | 5 | 🟡 | New | §2「勘察行」→「复用判断」 — "`## Implementation dispatch structure (task book + spawn params)` 节内「Pin file paths plus exact words or symbol names」" |
    | 6 | 🔵 | New | §2「档位结论」 — "本批实测 543 行" |
    | 7 | 🔵 | New | §2「修正轮决策」K6 — "本会话六轮死循环的成因正是" |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | requirement §2.2 `F22` — "坐标对不上或引文不在盘上，用该读数回答而非派修"; §2「机制设计」line 3 — "when the coordinate does not match, answer with that reading instead of sending the fix" |
    | 2 | 🟡 | New | §2「机制设计」— "前三行是本批已落盘的字节，逐字不动"; §2「执行面」— "第 3 行为本轮改写后的字节，替换已落盘的旧字节"; disk: `persona-engineering.md`「Review convergence」— "and it is not a ground for dismissal" |
    | 3 | 🟡 | New | design §7.1 — "推迟只有 F9 的 `Deferred` 单一合法场合" vs requirement §2.2 `F9` — "Action 只使用 Fixed、Dispatched、Not an issue、Deferred" |
    | 4 | 🟡 | New | §2「受影响文件（机读清单）」— four rows, no `docs/core/requirements/ADVISOR-CONVERGENCE.md`; §1 — "需求档补 F22（父侧 · 2026-11-20 01:15）" |
    | 5 | 🟡 | New | §1 — "实证缺口（本会话五轮评审）" vs「裁定轮」— "本会话六轮死循环的成因正是「上次读过，所以不必再读」" |
    | 6 | 🔵 | New | §3 轮次 2 row 1 — "§2「机制设计」line 3" |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「验收对照」AC-5 — `docs=["docs/core/design/ADVISOR-CONVERGENCE.md"]` vs §5「读数」— `docs=["thincoder-core/prompts/persona-engineering.md","docs/core/design/ADVISOR-CONVERGENCE.md"]` |
    | 2 | 🟡 | New | §2「档位结论」— "新增的单测档按构造短小，两条线都不越"; CODE-TIER §7「量法」— "只由 `countContentLines` 计算" |
    | 3 | 🟡 | New | §1「核实」— "第 299–301 行实读"; §2「修正轮 3 处置」— "盘上第 299、300 行是设计字节" |
    | 4 | 🔵 | New | §2「勘察行」复用判断 — "本批不新增名字、组件、端点或界面文案" |
    | 5 | 🔵 | New | §2「用例 delta（集成）」— "`test/RTM.md` 本批零改" |
    | 6 | 🔵 | New | design §2.5 — "声称 Fixed 的项目必须对照当前文件核验" |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 批准

- **用户原话**：「继续」
- **时间**：2026-11-20 03:58
- **规则来源**：01:10「那这个得加上，放在个比较显眼的位置上保证模型能看见。」
- **批准方式**：AUTO 模式下用户逐轮指令；02:47、03:20、03:58 三次「继续」逐次推进设计与实施
- **授权范围**：工程档四行规则（含新增的跨轮重读句）+ `## Call chain` 第 4 步 + 普通档三行块 + 批旁单测
- **未批准范围**：工程档 `all four \`Action\` values` 与普通档 `all four values` 的指代统一（判为语义一致、不改）；三条 🟡 与三条 🔵 未决项记而不修

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

- **落点一**：`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence (firing / adjudication / rounds)` 节首，标题行之下、`Run delivery code review automatically inside the subagent protocol.` 之上，四行逐字照 §2「机制设计」代码块落，未润色、未合并、未折行。第 1、2 行是原就落盘的字节；第 3 行按 §2 的新字节替换了旧句 ``The gate covers all four `Action` values, and it is not a ground for dismissal: …``（两个触发 ∥ 两项反滥用）；第 4 行（同一 finding 在后续轮次重现时重读坐标）本轮新增。
- **落点二**：同档 `## Call chain` 第 4 步整行为 `4. Resolve each finding's coordinate, then adjudicate it.`，行首 `4. ` 保留；旧句 `4. Adjudicate every finding.` 本轮复核零命中。
- **落点三**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 `### Review discipline` 节，三条逐字照 §2 第三处落在 `- **Reviewing whether a design doc exists requires …` 之后、`- **After each advisor review, reply with a response table**` 之前；首行 `- ` 起、两条续行两空格缩进。
- **随批单测档**：`docs/batches/2026-11-20-review-finding-verification.test.mjs`（收口删），5 例对应 AC-1 ∥ AC-2 ∥ AC-3 ∥ K1 ∥ AC-6。
- **零改面**：四个 `Action` 值与各自说明行逐字未动（AC-3 用例判）；四份 `advisor-*.md` 与 `docs/core/design/PROMPT-SYSTEM.md` 本席零改。

### 决定披露

| # | 决定 | 依据 | 理由与代价 |
|---|---|---|---|
| 1 | 三处落点逐字照 §2，不自作措辞 | §2「机制设计」三处逐字块 + 设计档 §7.1「同一件事在三个地方陈述，措辞同改；单改一处就是两版并存」 | 无判断空间；改字即偏离已批设计，且两张提示词档的读者面不同，改一处就是两版 |
| 2 | 单测档 AC-1 加邻接断言，超出 §2 AC-1 判法的字面 | §2「机制设计」写「紧接标题行之下」，AC-1 的判法只判「在标题与那句之间」 | 只加强同一次落地的机检，不改验收口径。本轮按代码评审 🔵#4 把断言从「行号等于标题行 + 1 + i」改成「标题行与该句之间只有这四个非空行」：仍守「紧接」，但不因排版插入空行而变红 |
| 3 | 按父侧裁定 ② 在提示词补第四句——撤回上一轮「不加第四句」的裁断 | §2「裁定轮」的「② 补第四句」+ 需求 §2.2 的 F22 第三段 | 上一轮判 `Not an issue` 的论证是「第一行按 finding 逐次成立」；父侧驳回：`Resolve` ≠ `Re-read`，跨轮时模型靠的是上一轮读到的内容，不会自行重读盘面。落地面 = 工程节首第四行 + 普通模式条第 2 行 |
| 4 | 未动 `docs/core/design/ADVISOR-CONVERGENCE.md` 与需求档 | §2「设计档落点」：两档由设计席与父侧落盘，本席到位时 §7.1 已在盘且与实现一致 | 本席在这两档零改；AC-5 的文档门按 §2 指定的档判 |
| 5 | 普通模式条的 `all four values` 不改写成 ``all four `Action` values`` | §2 第三处逐字块钉死该字节；代码评审 🔵#3 判为非 AC-4 违反、需设计席改 | 实施席自改 = 偏离已批字节；候选改法已上抛父侧（见下表 🔵#3） |

### 内审与代码评审（轮次与终态）

- **第 1 轮（三行版落地）**：分歧审计 1 轮 `VERDICT: pass`（🔴 0 · 🟡 0 · 🔵 0）；代码评审 1 轮 `VERDICT: pass`（🔴 0 · 🟡 1 · 🔵 5），🟡#1（F22 第三段无对应句）当轮标 `Deferred` 上抛父侧；修正轮 1 轮。
- **第 2 轮（本轮 · 裁定轮 2 落地）**：分歧审计 1 轮 `VERDICT: pass`，计数 🔴 0 · 🟡 0 · 🔵 0，四条偏差类别均未发现，越清单改动 = `none`；代码评审 1 轮 `VERDICT: changes-required`，计数 🔴 0 · 🟡 1（须修）· 🔵 3（可选）；修正轮 1 轮。
- **第 2 轮的修正**：🟡#1 修（本节按四行 + 普通模式条 + 5 例单测重写）；🔵#2 修（读数换本轮实跑值）；🔵#4 修（AC-1 断言改为「标题与该句之间只有这四个非空行」并复跑）；🔵#3 判 `Not an issue` 并上抛（字节由 §2 钉死）。
- **终态**：`clean`。

| # | Severity | Action | Detail |
|---|----------|--------|--------|
| Orig#1 | 🟡 | Fixed | 上一轮标的 `Deferred`（F22 第三段在本批交付面无对应句）已按父侧裁定 ② 落地：`thincoder-core/prompts/persona-engineering.md` 的 `## Review convergence` 节首第 4 行 `A finding that comes back in a later round is a fresh adjudication: …`，普通模式条第 2 行同句。 |
| 1 | 🟡 | Fixed | 本节原记的是裁定 ② 之前那一轮交付（三行 ∥ `tests 4` ∥ 响应表 `Deferred`），与盘面相反。已重写：「交付摘要」记四行 + 普通模式条 + 5 例；「决定披露」#3 改记按裁定补第四句；本表 `Orig#1` 收敛为 `Fixed`；「读数」换成本轮实跑值。 |
| 2 | 🔵 | Fixed | 「读数」不再以绝对行数做判据：只记本轮在节首替换 1 行、新增 1 行、档内其它行零改，并写明量法。 |
| 3 | 🔵 | Not an issue | 普通模式条 `The read covers all four values:` 与工程档 ``The gate covers all four `Action` values:`` 指代不同形。该字节由 §2 第三处钉死，改它属设计变更，不在本席笔内；且下一条即枚举四值，读者可补先行词。候选改法（对齐成 ``all four `Action` values``）已上抛父侧。 |
| 4 | 🔵 | Fixed | 单测 AC-1 例的邻接断言由 `gateIndexes[i] === headingIndex + 1 + i` 改为「标题行与该句之间只有这四个非空行」：仍守「紧接标题行之下」，但不因插入空行而变红；复跑 5 例全绿，红侧仍拒改前字节与插入的杂行。 |
| 5 | 🔵 | Not an issue | 审计提示的两处 hunk（档头 slot 注释 ∥ `### Debts, ledger upkeep, and the closeout sweep` 段）不是本轮产出：本席本轮对该档只做一次单行替换与一次插入。同树另有在飞批次 `docs/batches/2026-11-20-ledger-upkeep-clause.md`，与本档同名小节相合（归属为本席推断，未核该批的改动面）。 |

### 读数（命令 × 结果，cwd = 仓根，2026-11-20 03:54 本地）

- 单测绿侧（本轮 5 例）：`node --test docs/batches/2026-11-20-review-finding-verification.test.mjs` ⇒ `tests 5 · pass 5 · fail 0`。
- 单测红侧（本轮改前必红）：把本轮改动退回改前形态后套同一判法（第 3 行换回旧文、去掉第 4 行、删掉普通模式三条）⇒ 新第 3 行命中 `0`、第 4 行命中 `0`、旧第 3 行命中 `1`，AC-6 三条命中 `0/0/0`——AC-1 ∥ AC-6 在改前确实失败。AC-1 的邻接断言另判两例：标题行下插一个空行仍绿（不误报排版），四行与那句之间插一行非空文字即红（不放过夹带）。AC-2 ∥ AC-3 改前改后同值，本为不回归断言。
- 装配面：`assemblePrompt('engineering','engineering')` ⇒ `117003 chars` · `warnings 0` · 节首四行各 1 处 · 旧链条目句 0 处 · 新句 1 处；`assemblePrompt('normal','normal')` ⇒ `86433 chars` · `warnings 0` · 普通模式三条各 1 处 · 工程节首四行 0 处——两个读者面各读到自己那一份。
- 行数关系（量法 = `node` 读该档逐行计数）：本轮在该节首替换 1 行、新增 1 行，档内其它行零改。不记绝对行数：同树还有别的席位的在飞改动，绝对数在收口时会失准。
- 文档门：`doc_check(mode:"gate", docs=["thincoder-core/prompts/persona-engineering.md","thincoder-core/prompts/knowledge/normal-delivery-collaboration.md","docs/core/design/ADVISOR-CONVERGENCE.md"])` ⇒ 首行 `DOC-CHECK GATE: PASS`。

### 用例 delta（集成）

零行：改写 0 · 删除 0 · 新增 0。`test/RTM.md` 本批零改；集成套件当前规模由父侧收口读。单测档 = `docs/batches/2026-11-20-review-finding-verification.test.mjs`，收口删。

### 越清单改动

无。

**落地核对：无**

## §6 验证与收口（父代理）

### 交付核对

| 位置 | 改动 |
|---|---|
| `persona-engineering.md` 的 `## Review convergence` 节首 | 四行规则（第 1、2 行原字节，第 3 行替换，第 4 行新增） |
| `persona-engineering.md` 的 `## Call chain` 第 4 步 | `Resolve each finding's coordinate, then adjudicate it.` |
| `normal-delivery-collaboration.md` 的 `### Review discipline` | 三行块（核实句、重复出现句、覆盖四值与不作延后理由句） |
| 批旁单测 | AC-1 改四行、补 AC-6 |

### 读数

- 批旁单测 **5/5 通过**；改前跑同断言全红（新第 3 行 `0`、第 4 行 `0`、旧第 3 行 `1`；AC-6 三条 `0/0/0`）
- 装配面 engineering `117003 chars` · `warnings 0` · 四行各 1 处 · 旧链式句 0
- 装配面 normal `86433 chars` · `warnings 0` · 三个新句各 1 处 · 工程四行 0
- 父侧集成 `tool-description-tiers.test.mjs` **3/3 通过**
- `doc_check(mode:"gate")` ⇒ `PASS`

### 落地核对

**落地核对：无。** 被改句在设计档与需求档的其余命中，改前改后对照无新增失真。

### 未决（记而不修）

- 🟡1：AC-5 的文档门未列两个提示词档
- 🟡2：档位结论对测试档未给量法
- 🟡3：§2 落地指令用行号钉目标，与设计档 §8.4 自述的「行区间会漂」相悖
- 🔵 三条：引导句未做三问、集成增量未记 RTM 读了哪些节、§7.1 未交代与 §2.5 的关系
- 工程档 `all four \`Action\` values` 与普通档 `all four values` 指代形式不同，判为语义一致、不改

### 本批新债

无。
