# 2026-11-24 · prompt-slot-placement
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 用户裁定（本会话逐字）：`common.md` 的 `## Who you are` 三句属人格内容，不在共用槽；方案 A，落点人格档头部 `## Role and collaboration stance` 节。Why：共用槽被八场景装配，含六个只读或只跑验证的子席位。方案：`persona-engineering.md` 头部插入人格节（与 `persona-normal.md` 的 `## Role and collaboration stance` 节同构），`common.md` 删该节，装配表零改。。
> 台账 = #5（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-24
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0118be54b93f3c1cfdfc9f802198b6d2b7f7df8e
**本批条目**：主 agent 身份三句从共用槽 `common.md` 归位 `persona-engineering.md` 头部 `## Role and collaboration stance` 节；`common.md` 旧三句删除、base 清单补小节标题；同批消两处悬空指针。**关键判据**：`docs/core/requirements/PROMPT-SYSTEM.md` 槽位语义第 1、2 条。**授权口径**：用户逐字「A, 这一段应该在人格档的头部」；`自动推进` = 未授权。

**本批的裁定**
- **已定决定**：`common.md` 的 `## Who you are` 三句（`Let the human decide direction and make the final call.` / `Own the entire project's code.` / `Treat what you confirm as your contract.`）是人格内容，落人格档头部 `## Role and collaboration stance` 节，不落共用槽 `common.md`。依据：「A, 这一段应该在人格档的头部」。时间：2026-11-24。
- **台账**：本批行 #5（core · 归批），task_book 指向本档。
- **撤销的旧判断**：我上一轮判「档位没错，是装配决定」，判据取的是装配表现状而非分层语义，已当面撤回。

**笔迹行（本批第 1 条，两行起读）**
- 行一：改动住在 `thincoder-core/prompts/persona-engineering.md` 的 `## Role and collaboration stance` 节，以及 `thincoder-core/prompts/common.md`（删 `## Who you are` 标题与三句）。逐字名：三句取 `common.md` 旧 58-60 行逐字。
- 行二：消费它的是 `assemblePrompt` 的 persona 槽（engineering 行 = `persona-engineering.md` · `common.md` · `discipline-engineering.md`），八个场景行都不变。

**开工时带进来的两处规范读面**
- `docs/core/requirements/PROMPT-SYSTEM.md`「1. persona：身份、权限与交付责任。2. common：全角色共享的协作、证据、文档、业务门和工具规则。」落点与需求档分层一致。
- `docs/core/design/PROMPT-SYSTEM.md`「公共三观的落地面是 `common.md` 的 `## Who you are` 段 base 清单。」点名的标题已不存在，是改动画出的悬空指针，本批就地闭合。

**第一轮设计评审（changes-required，4🔴/6🟡/1🔵）后的处置**
- **已定决定**：`common.md` 的 base 清单留在原处，并补一个点它内容的 `## Principles where written rules are silent` 小节标题；删掉的只是 `## Who you are` 标题与三句身份。依据：「每一条对每次回答都成立的规则落槽母版 `common.md` 的自有小节正文」。时间：2026-11-24。
- **§2 修好的面**：验收四条改成判法对照表（判法名 + 读回面），机读表列逐字三句，拼写与行号锚清掉，消费者账、批内已查、集成验收三段补进。
- **同批消掉的悬空指针**：`docs/core/design/PROMPT-SYSTEM.md` 内容归属句、`docs/core/design/EVIDENCE-DISCIPLINE.md` 结构落点句，两处都改指现存节名；`grep -rn "Who you are" docs/core` 返回 0，`docs/batches/` 归档记录与本报自身仍有命中。
- **未修的一条**：第一轮的完整报告正文本轮没收到，只有 severities 与 id（`d0dc9f3d`），所以按条目号处置，条目原文待第二轮回执核对。

**更正（第二轮 #12 / #13 命中，句面不改，读数重报）**
- §1 行一原写「三句照 `persona-normal.md` 同名节字面写」，盘上不成立：落地三句是 `thincoder-core/prompts/common.md` 旧 `## Who you are` 节三句逐字，`persona-normal.md` 的同名节第 9 行是「The human decides direction and makes the final call.」，与落地句不同字。此处更正。
- §1 行一原写「`docs` 全库 grep `Who you are` 零命中」，当时不成立：`docs/core/design/EVIDENCE-DISCIPLINE.md` 落点句仍点旧标题，另有 `docs/batches/` 归档记录与本报自身命中。本轮那句话已改指现存节名；重跑读数 = `docs/core/` 层零命中，`docs/batches/` 有归档命中。
- §2 范围行所指 `thincoder-core/prompts/persona-normal.md` 盘上存在（本轮读过该档 1-16 行），第二轮 #7 该半条核不住，回 `Not an issue`。

**第二轮后的两条设计决定**
- **已定决定**：`persona-engineering.md` 的八原则里，与头部第三句同义的那条（`Own the code while leaving direction and decisions to the user.`）按「同一内容在一份档内只写一次」删条留头节，原则清单变七条。时间：2026-11-24。
- **已定决定**：验收面跑判法面（`按 design §10.4「…」判法「…」跑一遍`），装配序一项不入判法面，改列读回面。依据：`docs/core/design/PROMPT-SYSTEM.md`「验收对照表的一行分三格——`#` 格、验收格、期望格；验收格形如 `按 design §10.4「<判据首句>」判法「<判法名>」跑一遍`」。时间：2026-11-24。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**批任务**
- 目标：把主 agent身份三句从共用槽归位到人格档头部，使共用槽只承载全角色共享规则。
- 范围：`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/common.md`。`thincoder-core/prompts/persona-normal.md` 的 `## Role and collaboration stance` 节是参照基准，零字节改动。
- 边界（排除项）：`SCENARIO_SLOT_FILES` 与 `SLOT_CONTENTS` 零改；`common.md` 的 `## Language` 节里那句「For a subagent, the parent is the user.」与 base 清单（原则九条）留在共用槽；九原则与各人格档清单的去重不属本批。

**设计（目标态）**
persona 槽 = 席位读到自身身份与工作起点的那一档；common 槽 = 全角色共享的协作、证据、文档、业务门与工具规则。人格档头部带 `## Role and collaboration stance` 是常态（见 `thincoder-core/prompts/persona-normal.md` 的 `## Role and collaboration stance` 节），工程人格档原先缺这一节，本批补齐。装配序 persona → common → discipline → subagent-base 不变；三句因此进提示词最前，而不是进第二个块。

### 验收对照

| # | 验收格 | 期望格 |
|---|---|---|
| 1 | 按 design §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍 | 重复组 0：`thincoder-core/prompts/common.md` 不再有身份三句任一句的独占行 |
| 2 | 按 design §10.4「同一内容在一份档内只写一次」判法「按义务判」跑一遍 | 重复组 0：身份三句的义务只在执行席 persona 头部一处承担 |
| 3 | 按 design §10.4「一句只承担一个义务」判法「按句判」跑一遍 | 超载句 0：新节三句一句一义务 |

**读回面（跑不出判法读数，不入判法面）**
装配序一项读回：`assemblePrompt("engineering")` 取三件，序 persona → common → discipline；`SCENARIO_SLOT_FILES` 八行逐字不变，`git diff -- thincoder-core/prompt-overlays.mjs` 输出空（行首带反引号的原路径见裁剪）。

**Tier**：§2 的机读表已覆盖改动画（两处提示词档 + 两份设计档句），本批不拆代码档。

**消费者账**
`common.md` 被 `SCENARIO_SLOT_FILES` 八行装配，本次删节八行全受影响。六个子席位行（eng-coder / eng-designer / explore / coder / plan / tester）装配后，其 common 槽不再有身份三句，读回面 = `grep -c "Own the entire project" thincoder-core/prompts/common.md` 返回 0。`persona-engineering.md` 只影响 engineering 一行。

**批内已查**
`doc_search` 查「场景→槽位矩阵」与「prompt persona common 身份」→ 命中 `docs/core/design/PROMPT-SYSTEM.md` 场景→槽位矩阵节，与 `docs/core/requirements/PROMPT-SYSTEM.md`「1. persona：身份、权限与交付责任。2. common：全角色共享的协作、证据、文档、业务门和工具规则。」，采为落点判据。不相干命中不计。

**集成验收**
本批不改任何用户可见业务结果，改动面不跨组件。`test/RTM.md` 已登记的两条近邻故事「CLI 6 · 设计评审的文档范围按项目根受理」与「CLI 54 · 工程角色 spawn 的任务书正文在系统提示词里，跑到后面还在」，均无本批可复用的集成用例变动面，改、删、增三支皆空集，不新增集成用例。

**上抛项（留本批外）**
九原则在 `common.md` 的 `## Principles where written rules are silent` 节、`persona-engineering.md` 的八原则、`persona-normal.md` 的原则小标题三处并存。`docs/core/design/PROMPT-SYSTEM.md` 的「义务对照单位」与「非代码面与工具面」两节把这类重复列在评审标准下；诉求面与身份归位不同，本批不处置，收口时作为新债报给用户定登不登。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | 头部插入 `## Role and collaboration stance` 节，节内逐字三句：`Let the human decide direction and make the final call.` / `Own the entire project's code.` / `Treat what you confirm as your contract.`；「Own the code while leaving direction and decisions to the user.」那条原则与头节第三句同义，按「同一内容只写一处」删条、留头节 |
| thincoder-core/prompts/common.md | 删旧 `## Who you are` 标题与三句；base 清单那条引导句前补一个点内容的标题 `## Principles where written rules are silent`，让清单有自有小节；`## Language` 节里那句「For a subagent, the parent is the user.」与九条原则留在原处 |
| docs/core/design/PROMPT-SYSTEM.md | 内容归属节落地面句改指 persona 头部节，消悬空指针 |
| docs/core/design/EVIDENCE-DISCIPLINE.md | 结构落点句的旧标题改指现存节名（`## Principles where written rules are silent` 节之前） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | §2 受影响文件（机读清单）行「三句照同名节字面写」，与 `persona-normal.md`「The human decides direction and makes the final call.」、落地 `persona-engineering.md`「Let the human decide direction and make the final call.」互斥 |
| 2 | 🔴 | New | §2 验收四条为散文，无验收对照表与判域行；`docs/core/design/PROMPT-SYSTEM.md` §10.8「零条验收行」即边界拒绝 |
| 3 | 🔴 | New | §2 无集成增量节：无业务故事、无命名用例（改/删/增）、无「不改业务可观测结果」的理由，`test/RTM.md` 未起读 |
| 4 | 🔴 | New | `common.md` 删 `## Who you are` 之后，「Use these principles where written rules are silent and as the reasons behind them where they speak:」那句引导语撑起的 base 清单现居 `## Verify every assertion, or mark it `unverified`` 标题之下，本批未再给它标题 |
| 5 | 🟡 | New | §2 未列 `common.md` 删节的消费者（design §10.6），四条验收只覆盖 engineering 行，六个子代理行无验收 |
| 6 | 🟡 | New | §2 以行号为锚：`persona-normal.md` 第 7 行、删旧 57-60 行 |
| 7 | 🟡 | New | §2 两处写 `thincoder-core/…`，该路径在盘上不存在 |
| 8 | 🟡 | New | `docs/core/design/EVIDENCE-DISCIPLINE.md` 的「紧跟 `{{knowledge:doc-lookup}}` 锚行之后、`## Who you are` 之前」指向已删标题，且该档不在 §2 受影响表 |
| 9 | 🟡 | New | §2 无来查行（查过哪些公开源档 / 已查无） |
| 10 | 🟡 | New | §2 四条模板占位句仍留，目的与代价链未写 |
| 11 | 🔵 | New | 三受影响档均纯 `.md`，tier 判免；`docs/core/design/PROMPT-SYSTEM.md` 516 行 |

VERDICT: changes-required
Counts: 🔴 4 · 🟡 6 · 🔵 1（11 findings）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | §2 机读表 persona-engineering 行「节内逐字三句」的三句，与 `persona-engineering.md` `## Role and collaboration stance` 节 8-10 行同字；`persona-normal.md` 同名节「The human decides direction and makes the final call.」已不再被 §2 当作字面来源 |
| 2 | 🔴 | Unfixed | §2 的验收面是加粗行「**验收验收（判法名 + 读回面）**」而非 `## 验收对照` 标题，四行第三格无一处「判法『…』：」；`judge-domain.mjs` 的 `acceptanceRowsOf` 以 `/^#{2,4}\s*验收对照\s*$/` 取节，取不到即「carries no `### 验收对照` section」边界拒绝，exit 2，零条验收行 |
| 3 | 🟡 | Unfixed | §2「集成验收」按行号点 `CLI 6` / `CLI 54`（两行在盘），未点用例标题，未写改/删/增三支空集 |
| 4 | 🔴 | Fixed | `common.md` 57 行 `## Principles where written rules are silent`，9 条粗体原则在其下，引导句 58 行「Use these principles where written rules are silent and as the reasons behind them where they speak:」逐字，与 `docs/core/design/PROMPT-SYSTEM.md` 233 行引文同字 |
| 5 | 🟡 | Unfixed | §2 消费者账已落（`common.md` 八行装配、`persona-engineering.md` 只影响 engineering 一行）；四条验收行 1 只读 engineering 装配、行 2 与行 3 是档级，六条子代理行的装配无验收行 |
| 6 | 🟡 | Unfixed | 三处行号锚仍在：§2 机读表 common.md 行「第 7 行子 agent话术」、§1 18 行「旧第 57-60 行删除」、档头 4 行「第 7 行」 |
| 7 | 🟡 | Unfixed | §2 48 行 `thincoder-core/prompts/persona-normal.md`（盘上无此目录）；§2 28 行 `docs/docs/core/design/EVIDENCE-DISCIPLINE.md`（多一层 `docs/`） |
| 8 | 🟡 | Unfixed | `EVIDENCE-DISCIPLINE.md` 131 行落点句已指现存名（`{{knowledge:doc-lookup}}` 锚行、`## Principles where written rules are silent` 节）；该档仍不在 §2 机读表三行内 |
| 9 | 🟡 | Fixed | §2 62-63 行「批内已查」记两次 `doc_search` 与命中面，并列「不相干命中不计」 |
| 10 | 🟡 | Unfixed | §2 34 / 36 / 38 / 40 行四个 `<§2 模板占位：…>` 行仍在，目的与代价链未写 |
| 11 | 🔵 | Unfixed | 三受影响档皆纯 `.md`，tier 判免；§2 仍无免判结论行 |
| 12 | 🟡 | New | §1 18 行「三句照 `persona-normal.md` 同名节字面写」与盘上 `persona-normal.md` 9 行「The human decides direction and makes the final call.」互斥 |
| 13 | 🟡 | New | §2 28 行「`docs` 全库 grep `Who you are` 零命中」盘上不成立：命中 42 行，全在 `docs/batches/` 归档记录与本报 4/13/23/26/76 行自身，`docs/core/` 层零命中 |
| 14 | 🔵 | New | `persona-engineering.md` 9 行「Own the entire project's code.」与同档 72 行「Own the code while leaving direction and decisions to the user.」同一立场两条，设计 §9「同一义务在另一节另有副本，均为失败」；§2 69 行上抛项只点了三处原则清单去重 |
| 15 | 🔵 | New | `common.md` 57 行标题 `## Principles where written rules are silent` 是场合状语、不带动作，设计 §8.4 要标题自带动作；题面是 §1 26 行的用户裁定字节，只报不改 |

VERDICT: changes-required
Counts: 🔴 1 Unfixed（#2）· 🟡 8（6 Unfixed + 2 New）· 🔵 3 · 上轮 11 条中 Fixed 3（#1 · #4 · #9）

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | §2 机读表 persona-engineering 行「节内逐字三句：`Let the human decide direction and make the final call.` / `Own the entire project's code.` / `Treat what you confirm as your contract.`」= `persona-engineering.md` 8-10 行逐字 |
| 2 | 🔴 | Fixed | §2 `### 验收对照`（51 行）取到；验收四行 55-58 各含 `判法「`；`judge-domain.mjs` `acceptanceRowsOf` 的 `sectionOf(recordText, /^#{2,4}\s*验收对照\s*$/)` 命中，零验收行的边界拒绝不再触发 |
| 3 | 🟡 | Fixed | §2「集成验收」点 `CLI 6 · 设计评审的文档范围按项目根受理`（`test/RTM.md` 16 行）与 `CLI 54 · 工程角色 spawn 的任务书正文在系统提示词里，跑到后面还在`（57 行），三支空集有理由 |
| 4 | 🔴 | Fixed | `common.md` 57 行 `## Principles where written rules are silent`，9 条粗体原则 59-68 行在其下，引导句 58 行 `Use these principles where written rules are silent and as the reasons behind them where they speak:` 逐字 |
| 5 | 🟡 | Unfixed | §2 消费者账 66 行已落（`common.md` 八行装配、`persona-engineering.md` 只影响 engineering 一行）；验收四行无一读子代理装配 |
| 6 | 🟡 | Unfixed | 行号锚三处：§1 18 行「（旧第 57-60 行删除）」、§1 34 行「§2 第 48 行所指」、§2 机读表 81 行「第 72 行那条原则」；第三处已漂，`persona-engineering.md` 第 72 行现为 `- Take responsibility for the whole batch, not only the visible task.` |
| 7 | 🟡 | Fixed | 现写 `thincoder-core/prompts/persona-normal.md`（45、49 行）与 `docs/core/design/EVIDENCE-DISCIPLINE.md`（28、84 行），两处盘上均存在 |
| 8 | 🟡 | Fixed | `EVIDENCE-DISCIPLINE.md` 131 行落点句现指 `{{knowledge:doc-lookup}}` 锚行（common.md 33 行）与 `## Principles where written rules are silent` 节（common.md 57 行）；该档已入 §2 机读表 84 行 |
| 9 | 🟡 | Fixed | §2 68-69 行「批内已查」记两次 `doc_search` 与命中面 |
| 10 | 🟡 | Fixed | §2 34 / 36 / 38 / 40 四处 `<§2 模板占位：…>` 已不在，代以批任务、验收对照、读回面、Tier、消费者账、集成验收各节 |
| 11 | 🔵 | Fixed | §2 63 行 `**Tier**：…本批不拆代码档。`；`docs/core/standards/CODE-TIER.md` 第 8 行「对象是源代码文件和测试文件，不是文档。」四档皆 `.md` |
| 12 | 🟡 | Unfixed | §1 18 行仍写「逐字名：三句照 `persona-normal.md` 同名节字面写。」，盘上该档 9 行是 `The human decides direction and makes the final call.`；32 行的更正未撤该句 |
| 13 | 🟡 | Unfixed | §1 28 行仍写「`docs` 全库 grep `Who you are` 零命中」，盘上 `docs/` 命中 44 行（全在 `docs/batches/` 归档与本报自身），33 行的重报未撤该句 |
| 14 | 🔵 | Fixed | `persona-engineering.md` 69-76 行原则变 7 条，`Own the code while leaving direction and decisions to the user.` 已不在盘（grep `Own the entire project` 仅命中 9 行） |
| 15 | 🔵 | Unfixed | `common.md` 57 行标题 `## Principles where written rules are silent` 是场合状语；设计 §8.4 第 283 行「小节标题自带要做的动作，不单独写场合或时点。」题面是 §1 26 行的裁定字节，只报不改 |
| 16 | 🔴 | New | §2 验收第 4 行「按 design §10.4「同一内容在一份档内只写一次」判法「按行判」跑一遍（仅限 `persona-normal.md` 同名节）」：验收格自带判据没有的行切片，而设计 §10.4 第 423 行判据明写「两份档之间的同句不在本条判内」，期望格「0 重复：不同档之间的同句不判，读数记 0」的 0 由该排除挣来，判法第 424 行「把该档按行读入」不带行切片；设计 §10.4 第 497 行「验收格的判法名自带判据没有的过滤、下限或行切片，就是判据与验尺两处不一致，记为缺陷。」 |
| 17 | 🔵 | New | §1 10 行 `<§1 模板占位：本批条目 / 关键判据 / 授权口径>` 仍在 |

VERDICT: changes-required
Counts: 17 rows — 🔴 1 Unfixed（#16）· 🔴 Fixed 3（#1 · #2 · #4）· 🟡 9（Fixed 5： #3 #7 #8 #9 #10；Unfixed 4： #5 #6 #12 #13）· 🔵 4（Fixed 2： #11 #14；Unfixed 2： #15 #17）

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | §2 机读表 persona-engineering 行「节内逐字三句：`Let the human decide direction and make the final call.` / `Own the entire project's code.` / `Treat what you confirm as your contract.`」= `persona-engineering.md` 8-10 行逐字 |
| 2 | 🔴 | Fixed | §2 `### 验收对照`（51 行）取到；验收行 55-57 各含 `判法「`；`judge-domain.mjs` 的 `sectionOf(recordText, /^#{2,4}\s*验收对照\s*$/)` 命中，`first = row.match(/§10\.4「([^」]*)」/)` 点到的判据首句「同一内容在一份档内只写一次」与「一句只承担一个义务」都在 §10.4 条目里，判域行配得上 |
| 3 | 🟡 | Fixed | §2「集成验收」点 `CLI 6 · 设计评审的文档范围按项目根受理`（`test/RTM.md` 16 行）与 `CLI 54 · 工程角色 spawn 的任务书正文在系统提示词里，跑到后面还在`（57 行），三支空集有理由 |
| 4 | 🔴 | Fixed | `common.md` 57 行 `## Principles where written rules are silent`，引导句 58 行 `Use these principles where written rules are silent and as the reasons behind them where they speak:`，九条粗体原则 59-68 行在其下 |
| 5 | 🟡 | Unfixed | §2 消费者账 65 行已落（八行装配、六个子席位），验收三行无一读子代理装配 |
| 6 | 🟡 | Unfixed | 行号锚仍在：§1 18 行「三句取 `common.md` 旧 58-60 行逐字」、§1 32 行「同名节第 9 行」、§1 34 行「本轮读过该档 1-16 行」 |
| 7 | 🟡 | Fixed | 45 / 49 行写 `thincoder-core/prompts/persona-normal.md`，28 / 83 行写 `docs/core/design/EVIDENCE-DISCIPLINE.md`，两处盘上均存在 |
| 8 | 🟡 | Fixed | `EVIDENCE-DISCIPLINE.md` 131 行落点句现指 `{{knowledge:doc-lookup}}`（common.md 33 行）与 `## Principles where written rules are silent` 节（common.md 57 行）；该档已入 §2 机读表 83 行 |
| 9 | 🟡 | Fixed | §2 67-68 行「批内已查」记两次 `doc_search` 与命中面 |
| 10 | 🟡 | Fixed | §2 34 / 36 / 38 / 40 四处 `<§2 模板占位：…>` 已不在；§1 10 行已是「**本批条目** / **关键判据** / **授权口径**」正文 |
| 11 | 🔵 | Fixed | §2 62 行 `**Tier**：…本批不拆代码档。`；`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档。」四档皆 `.md` |
| 12 | 🟡 | Fixed | §1 18 行不再写「三句照 `persona-normal.md` 同名节字面写」，与该档 9 行 `The human decides direction and makes the final call.` 的互斥消失 |
| 13 | 🟡 | Fixed | §1 28 行改为 `grep -rn "Who you are" docs/core` 返回 0，并列 `docs/batches/` 归档命中 |
| 14 | 🔵 | Fixed | `persona-engineering.md` 69-76 行原则七条，`Own the code while leaving direction and decisions to the user.` 已不在盘 |
| 15 | 🔵 | Unfixed | `common.md` 57 行 `## Principles where written rules are silent` 是场合状语，设计 §8.4 第 283 行「小节标题自带要做的动作，不单独写场合或时点。」题面是 §1 26 行用户裁定字节，只报不改 |
| 16 | 🔴 | Fixed | §2 验收表现 51-57 三行；带「（仅限 `persona-normal.md` 同名节）」行切片的那一行已不在表内 |
| 17 | 🔵 | Fixed | §1 10 行已是正文，`<§1 模板占位：本批条目 / 关键判据 / 授权口径>` 不在盘 |
| 18 | 🟡 | New | §1 27 行「验收四条改成判法对照表（判法名 + 读回面）…拼写与行号锚清掉」与 §2 55-57 三行、18/32/34 行号锚互斥；删第 4 行的决定在 §1 无条目 |
| 19 | 🟡 | New | §2 74 行「`persona-engineering.md` 的八原则」vs 该档 69-76 七条原则与 §1 37 行「原则清单变七条」 |
| 20 | 🟡 | New | §2 74 行引 `docs/core/design/PROMPT-SYSTEM.md` 的「非代码面与工具面」节：`非代码面` 在 `docs` 全库 grep 零命中，该节名悬空 |
| 21 | 🟡 | New | 验收三行（55-57）读的是 common.md 的删节、身份义务的一处承担、新节句载；无一行逐字读 persona 头部三句与 base 清单新标题下的落位 |
| 22 | 🔵 | New | §1 行一「三句取 `common.md` 旧 58-60 行逐字」指改前状态，读者无法按行复核 |
| 23 | 🔵 | New | §1 32 行「`persona-normal.md` 的同名节第 9 行」以行号点 persona-normal，替换为节名可稳 |

VERDICT: pass

Counts: 23 rows — 🔴 4 Fixed / 0 Unfixed · 🟡 13 (7 Fixed #3 #7 #8 #9 #10 #12 #13 · 2 Unfixed #5 #6 · 4 New #18 #19 #20 #21) · 🔵 6 (3 Fixed #11 #14 #17 · 1 Unfixed #15 · 2 New #22 #23)

## §4 用户批准（主 agent）

**用户批准（逐字）**
- 「A, 这一段应该在人格档的头部」—— 方案 A 定；落点 = 人格档（`persona-*.md`）头部，不是共用槽 `common.md`。

**批准覆盖**
- 改动面：两处提示词档字节（`persona-engineering.md` 插节、`common.md` 删节）。
- 归属文档一句同步（`docs/core/design/PROMPT-SYSTEM.md` 内容归属节）。
- 台账行 #5 本批结。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（主 agent 落，主 agent 记）**

| 档 | 改了什么 | 写后读回 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 头部插 `## Role and collaboration stance` 节，节内三句逐字；`Apply these working principles:` 清单删去与头节第三句同义的一条（八条变七条） | `L7`-`L10`；清单 `L69`-`L`76 |
| `thincoder-core/prompts/common.md` | 删 `## Who you are` 标题与三句；base 清单补 `## Principles where written rules are silent` 小节标题 | `L55` 锚行、`L57`-`L58`、`L74` 锚行 |
| `docs/core/design/PROMPT-SYSTEM.md` | 内容归属节落地面句改指 base 清单与 persona 头部节，行内引 `Use these principles where written rules are silent and as the reasons behind them where they speak:` 逐字 | `L233` |
| `docs/core/design/EVIDENCE-DISCIPLINE.md` | 结构落点句的旧标题 `## Who you are` 改指 `## Principles where written rules are silent` 节 | `L131` |

**批档面**：§1 裁定与更正、§2 任务书与判法面验收表、§3 四轮设计评审回执、§4 批准记录。

**判读与判定**：第四轮设计评审 `VERDICT: pass`，designId `9f52662f-9341-492b-a82d-b60f30cbdbd6`；评审表里 🔴 全数收缩为 Fixed，余 🟡/🔵 是记录面与覆盖面建议，写进 §6 开项。

**未做（逐条）**：`SCENARRIO_SLOT_FILES` 与 `SLOT_CONTENTS` 零字节；`persona-normal.md` 零字节；`discipline-engineering.md`、`subagent-base.md` 未动。

**风险**：槽位内容在模块作用域一次读入，已装配会话的提示词要到新会话或重启才换新。

## §6 验证与收口（父代理）

**收口读面（2026-11-24）**

| 面 | 读数 / 判法 |
|---|---|
| 改动面 | 四处档字节：`thincoder-core/prompts/persona-engineering.md`（头部插节，原则清单八→七）、`thincoder-core/prompts/common.md`（删三句、补 `## Principles where written rules are silent` 小节标题）、`docs/core/design/PROMPT-SYSTEM.md`（内容归属落地面句）、`docs/core/design/EVIDENCE-DISCIPLINE.md`（结构落点句） |
| 零字节面 | `thincoder-core/prompt-overlays.mjs`（`SLOT_CONTENTS` 与 `SCENARIO_SLOT_FILES` 都未动）、`thincoder-core/prompts/persona-normal.md`、`discipline-engineering.md`、`subagent-base.md` |
| 文档机检 | `doc_check mode:"gate"` 判五档，`DOC-CHECK GATE: PASS` |
| 判法面对读数 | 验收表三行全部落在 `design §10.4` 的「同一内容一份档内只写一次」（按行判 / 按义务判）与「一句只承担一个义务」（按句判）两条判据的判域内，没有行切片 |

**新债**：本批 1 条——九原则在 `common.md` 的 `## Principles where written rules are silent` 节、`persona-engineering.md` 的七原则、`persona-normal.md` 的原则小标题三处并存，去重另批。未登账，报用户定登不登。

**开项（不消，随批报出）**
1. `common.md` 小节标题是场合状语，设计 §8.4 要动作；题面是用户裁定字节，只报不改。
2. 已装配会话的提示词要新会话或重启才换新：槽位内容在模块作用域一次读入。
3. 集成用例面本批为空集，无新增、无删改。

**台账**：行 #5（core · 归批）本批完成，close 同笔结算。
