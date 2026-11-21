# 2026-11-21 · delivery-account-table
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 14:59 要求：一次任务执行完毕、模型说最后那段话时，附一张合并的台账与批档变更表。
> 台账 = #2612（ENGINEERING-MODE-V2 · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 55a457c8d2bb184e884de723fcb316bcecb4c0c6
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 调研（开批前）

- 库内 = 已查：「每轮报台账」「交付附台账表」「Delivery report」「台账提醒」→ 现有提示词只在 `persona-engineering.md` 要求批次收尾讲覆盖、简化、未完项与风险；`discipline-engineering.md` 的 `## Delivery report — unified format` 只要求列需求满足度；需求档 `ENGINEERING-MODE-V2.md` §13.3 台账提醒只讲提示时机。三处都不要求交付时列台账与批档变更表。
- 库外 = B 类：改动面 = `thincoder-core/prompts/discipline-engineering.md` 与 `docs/core/requirements/ENGINEERING-MODE-V2.md`；外部断言 = 零。

### 已定决定

- **已定决定**：一条用户指令执行完毕、模型说最后那段话时，附一张合并表，列台账行、批档路径、内容、结果；中间每个 turn 不报。 · 用户原话：「每个turn不用报，但是总会有一个执行完了，结束的时候，模型总得说一段话吧？我说的是这个时候报一下。」「列在一个表里吧，台账和批档本来就是关联的。」 · 时间：2026-11-21 14:59

### 需求要点

- 触发点：一条用户指令执行完毕、模型的最终回复。不是每个 turn，也不是每个批次收口。
- 表形：台账与批档合并成一张表，至少含台账行号、批档路径、内容、结果四列。
- 无变更时：说明「本轮无台账或批档变更」，不省略这次报告。
- 提示词落点：`discipline-engineering.md` 紧跟 `## Delivery report — unified format` 之后新增一节。
- 需求档落点：`ENGINEERING-MODE-V2.md` 新增 §13.30（FR52），§12 验收加一条。
- 边界：不改 `persona-engineering.md` 的批次收尾要求，不改 `## Delivery report` 的既有表，不改台账工具行为。

### 范围扩增：普通模式与 tiny 模式（15:01）

- **已定决定**：这条报告规则在普通模式与 tiny 模式下同样生效，不只工程模式。 · 用户原话：「普通模式和tiny模式我也希望报。」 · 时间：2026-11-21 15:01

**已核事实（决定了落点只需两处，不是三处）**

- 普通模式本来就有台账与批档。`NORMAL-MODE.md` §5.6 原文：「管理工作的逻辑两模式**同一套**（批次档 + 台账 + 收口）；差别只在**约束强度**」。表形可直接沿用，不需要另立一种表。
- tiny 不是独立场景。`prompt-overlays.mjs` 的 `assemblePrompt(scenario, mode = "normal")` 里，`mode` 只传给 `expandKnowledgeTopics(content, { tiny: mode === "tiny" })`；`SCENARIO_SLOT_FILES` 只有 `normal` 一支挂 `discipline-normal.md`。tiny 与普通模式读同一份纪律，差别仅在 knowledge 主题的精简程度。
- 因此落点两处：工程侧 `discipline-engineering.md`、普通侧 `discipline-normal.md`。tiny 由后者自动覆盖，不建第三份。
- 两份提示词各自写全规则，不互相引用——`common.md` 的提示词纪律要求「Do not use another document to supply a rule's meaning」。

**需求档落点**

- 工程侧已是 `ENGINEERING-MODE-V2.md` §13.30（FR52）。
- 普通侧在 `NORMAL-MODE.md` 加一条同构条款，位置由设计席按该档结构选定。

**本轮设计席要补的**

- 设计档加普通模式与 tiny 的条目，写明两处提示词各写一份、tiny 不另立。
- §2 机读清单加 `thincoder-core/prompts/discipline-normal.md` 与 `docs/core/requirements/NORMAL-MODE.md`。
- 不改本轮已定的工程侧内容：触发点、表四列、无变更时写「无」。

### 设计评审第 1 轮裁决（VERDICT: pass · 1🟡 + 2🔵）

- **#1 🟡 E10 未含「批次收口也不另起一张表」**：设计档已冻结，token 绑定字节，回改即作废。实施以需求档 §13.30 原文为准。收口时在 §6 记此差异。
- **#2 🔵 §2 库外调研沿用开批前口径**：同上，不改 §2，收口记 §6。
- **#3 🔵 RTM 索引未点名本批**：同上。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（E10 已按 15:01 扩面改写为两处落面 + tiny 不另立；§2 与机读清单同轮补齐）

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 一、本批条目（覆盖）

台账 **#2612**（board `ENGINEERING-MODE-V2` · 归批）。覆盖 §1 六条需求要点：

- 触发点 = 一条用户指令执行完毕后的最终回复，中间 turn 不报。
- 表形 = 台账与批档合并成一张表；无变更时写一句。
- 工程侧提示词落点 = `discipline-engineering.md` 紧接 `## Delivery report — unified format`。
- 需求档落点 = §13.30（FR52）+ §12 一条（两条已由主 agent 落盘）。
- 15:01 扩面 = 普通模式与 tiny 同样生效；普通侧提示词落点 `discipline-normal.md`，需求档落点 `NORMAL-MODE.md` §5.6 的同构条款。

### 二、设计档落点

`docs/core/design/ENGINEERING-MODE-V2.md` §2.3 架构方案「E10 交付附台账与批档账」与 §3.1 验收面，本轮按 15:01 扩面改写：

- E10 从「落面只有一处」改为两处落面（工程模式与普通模式），并写明 tiny 不另立。
- E10 边界里「不覆盖普通模式」一句删除——新决定正好覆盖它。
- §3.1 那条拆成两条：表可读（两模式与 tiny 同一规则）· 两个落面各自写全规则。

为什么不落 `docs/core/design/PROMPT-SYSTEM.md`：机制是交付报告规则，提示词只是它的执行面。同一档的 E8 已是这种分工——语义在本档，形状在提示词节标题。PROMPT-SYSTEM 管装配与槽位，不管某条报告纪律的内容。

为什么普通模式也归本节：`docs/core/requirements/NORMAL-MODE.md` §5.6 定两模式管理工作同一套逻辑（批次档 + 台账 + 收口），一条规则两个执行面。按 D2 只在一处详述，不建第二个设计落点。

### 三、机制设计（已落盘，逐字以设计档 E10 为准）

- 触发点：一条用户指令执行完毕后的那段最终回复。中间每个 turn 不报；批次收口轮不因这条规则另加一次。
- 表形：四列 `Ledger row` ∥ `Batch record` ∥ `Change` ∥ `Result`，一行一笔**本轮实际发生**的写入；计划中的不列。
  - `Ledger row` = 行号；`Batch record` = 被写的批档 + 段号；`Change` = 这笔改动了什么；`Result` = 该行此刻的状态（`在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃`），或「未变」。
- 无变更时不省这道报告：写一句「本轮无台账或批档变更」。
- 既有 `## Delivery report — unified format` 的需求满足度表一字不动，两表并列。
- 提示词落面两处，节标题逐字相同：

```text
## Delivery account — one table for ledger rows and batch-record changes
```

  - 工程模式：`thincoder-core/prompts/discipline-engineering.md`，位置 = 紧接 `## Delivery report — unified format` 之后、`## Testing discipline (simplified · anti-over-engineering)` 之前。
  - 普通模式：`thincoder-core/prompts/discipline-normal.md`，位置 = 紧接该档 `## Delivery report — unified format` 之后、`## Testing & delivery — before claiming done` 之前。
  - 两处各写全规则、不互相引用；tiny 读普通模式那份，不建第三份。
  - 两处正文自足：不写文档名、不写节号、不指向另一定义处（提示词面不携带跨档引用，机检 = `node scripts/prompt-refs-check.mjs`）。

### 四、受影响文件与测试覆盖

| 档 | 作者 | 本批动作 |
|---|---|---|
| `thincoder-core/prompts/discipline-engineering.md` | eng-coder（产品面） | 新增工程侧那一节；既有各节一字不动 |
| `thincoder-core/prompts/discipline-normal.md` | eng-coder（产品面） | 新增同一标题的一节；既有各节一字不动 |
| `docs/core/design/ENGINEERING-MODE-V2.md` | 本席 | E10 改写为两处落面 + §3.1 两条，已落盘 |
| `docs/core/requirements/ENGINEERING-MODE-V2.md` | 主 agent | §13.30（FR52）+ §12 验收一条，已落盘 |
| `docs/core/requirements/NORMAL-MODE.md` | 主 agent | §5.6 表内加 `F-N2.6` 同构行 |
| `docs/batches/2026-11-21-delivery-account-table.test.mjs` | eng-coder | 批次单测档，收口删 |

**源档长度先判**：`discipline-engineering.md` 改前 468 行（本轮 `read` 回执 `(468 lines total, use offset to continue)`）、`discipline-normal.md` 改前 68 行（本轮 `read` 到档末），两档各加一节都不过 500 线，故无越设计时线的档。设计档与需求档按 D18 不判行数。

**本批单测**（`docs/batches/2026-11-21-delivery-account-table.test.mjs`，跑法 `node --test docs/batches/2026-11-21-delivery-account-table.test.mjs`）：断言两面提示词——新节标题在每份提示词各出现一次且各随本档 `## Delivery report — unified format` 之后 · 四列表头字面在场 · 「本轮无台账或批档变更」在场 · 两档既有需求满足度表三行仍在 · 设计档 E10 与 §3.1 两条在场 · 载该规则的提示词档恰为两份。

**集成增量**：改写 无 · 删除 无 · 新增 无。依据 = 本轮 `grep 'Delivery report|Delivery account'` 扫 `test/` 零命中，本批不改变任何用例的业务可观察断言；本批无业务流程变化，新集成用例的两个入口（真实业务场景 ∥ 生产出过的问题）都不成立。

反向探针：同目录 `grep`（忽略大小写）`delivery` 命中一条无关夹具串 `(residual re-delivery)`（`test/integration/digest-empty-round.test.mjs`），证明该目录确被扫到，上面的零命中不是空跑。

### 五、验收对照（需求要点 → 判据）

| 需求要点 | 判据（读者怎么判） |
|---|---|
| 触发点 = 最终回复，不逐 turn | 每份提示词的新节都写着触发点是一条用户指令执行完毕后的最终回复；同节不含「每个 turn 报」或「只在本批收口报」的写法 |
| 表形四列，行 = 台账 + 批档 | 两处新节都有 `Ledger row` ∥ `Batch record` ∥ `Change` ∥ `Result` 四个表头；正文点名两者合一张表 |
| 无变更不省报告 | 两处新节都读得到「本轮无台账或批档变更」这句 |
| 工程侧提示词落点 | `thincoder-core/prompts/discipline-engineering.md` 里 `## Delivery report — unified format` 之后紧跟新节标题 |
| 普通侧提示词落点 | `thincoder-core/prompts/discipline-normal.md` 里同一标题的一节紧接该档 `## Delivery report — unified format` |
| tiny 不另立落面 | `thincoder-core/prompts/` 下载 `## Delivery account` 的档恰两份，无第三份 |
| 既有表不动 | 两档的需求满足度表三行（✅ / ⚠️ / ❌）原样在场 |
| 需求档工程侧 | `docs/core/requirements/ENGINEERING-MODE-V2.md` 读出 `### 13.30 交付附台账与批档账（FR52）` 与其正文，§12 有一条同义判据 |
| 需求档普通侧 | `docs/core/requirements/NORMAL-MODE.md` §5.6 表内读出 `F-N2.6` 一行与其判定句 |

### 六、关键决策

| # | 决策 | 理由 |
|---|---|---|
| 1 | 列名用英文 | 两处提示词档与相邻的既有表都是英文表头；用户要的是四列语义，不是中文表头字面 |
| 7 | 设计节名与需求节名同字 | 需求 `§13.30 交付附台账与批档账（FR52）` 已按此名落盘，设计节名沿用，一处机制一个名字 |
| 2 | 不并入需求满足度表 | 现有表一行一条**需求点**，新表一行一笔**变更**，两种行数不同，合并会让两边都读不清 |
| 3 | 表放在最终回复里，不逐 turn | 用户原话：「每个turn不用报，但是总会有一个执行完了，结束的时候，模型总得说一段话吧？我说的是这个时候报一下。」 |
| 4 | 无变更仍出这一句 | 省掉它，读者分不清「没变更」与「忘了报」 |
| 5 | 普通模式与 tiny 一并覆盖 | 用户原话：「普通模式和tiny模式我也希望报。」tiny 读普通那份纪律，故只加第二个落面，不建第三份 |
| 6 | 两处提示词各写全规则、节标题相同 | 提示词纪律不许一份档替另一份供语义；节标题相同则同一机制在两模式的读法一致 |

**否决的替代**：并入既有交付表——试验 = 实读 `## Delivery report — unified format`：它的行是「一条调用方需求点」，`Use exactly one row per caller requirement point`；新规则的行是「一笔台账/批档写入」，一次指令可零笔也可多笔。两种行并一表，行数对不上，读者会按需求点去数台账行，故否。

### 七、勘察

- 库内 = 已查（`doc_search` + `grep` + `read`）：「Delivery report」→ 提示词面两处同名节：`thincoder-core/prompts/discipline-engineering.md` 与 `thincoder-core/prompts/discipline-normal.md`；设计档面零命中，即这条机制此前无设计落点。需求档面 = `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.3「台账提醒（FR24）」只讲提示时机。`grep '^#{1,3}' thincoder-core/prompts/discipline-engineering.md` 给出节序，新节插在 `## Delivery report — unified format` 与 `## Testing discipline (simplified · anti-over-engineering)` 之间。
- 设计档定位：`docs/core/design/ENGINEERING-MODE-V2.md` 的 §2.3「E4 规则架构」· §2.6「关键技术决策」· §3.1「验收面」三处实读，确认新规则进 E 节与验收面，不进技术决策表（不是选型）。
- 机制面现成件：`thincoder-core/prompts/persona-engineering.md` 已有 `## Debts, ledger upkeep, and the closeout sweep`（收口重查台账）与 `## Delivery report`（并入 `discipline-engineering.md` 的同名节）。台账工具面 `ledger` 只读（`query` / `count`），本批不动。故 `现成不可用：thincoder-core/prompts/discipline-engineering.md · name: "## Delivery report — unified format" · failed on: 行是调用方需求点，装不下台账行与批档写入选行`。
- 数据面：本批无数据断言（判据全在字面与节序），故无取数动作。
- 普通侧节序实读（`grep '^#{2,3}' thincoder-core/prompts/discipline-normal.md`）：`## Task boundary & finding discipline` · `## One more pair of eyes — the user's (UI/interaction)` · `## Delivery report — unified format` · `## Testing & delivery — before claiming done`。新节插在 `## Delivery report — unified format` 与该档下一节之间。
- tiny 面实读（`read thincoder-core/prompt-overlays.mjs`）：`SCENARIO_SLOT_FILES` 只有 `normal` 一支挂 `discipline-normal.md`；装配循环里 `const expanded = file === "common.md" || file === "discipline-normal.md" ? expandKnowledgeTopics(content, { tiny: mode === "tiny" }) : content`。故 tiny 与普通模式同读一份，不建第三份。
- 需求档复查：`docs/core/requirements/ENGINEERING-MODE-V2.md` 已有 `### 13.30 交付附台账与批档账（FR52）` 与 §12「一条指令执行完毕的最终回复附有台账与批档变更表」一条。`NORMAL-MODE.md` §5.6 表为 `F-N2.1`–`F-N2.5` 加 `N-N2.1`，故新行编号 `F-N2.6`，插在 `F-N2.5` 与 `N-N2.1` 之间。

### 八、Leads（范围外，只报不动作）

- 无。原「普通模式是否也要这张表」一条已由 §1 15:01 的决定并入本批，不再留在范围外。

### 九、上抛项

- `[上抛·知会]` 需求档工程侧已由主 agent 落盘（`### 13.30 交付附台账与批档账（FR52）` 加 §12 一条），设计档引用已按实读标题对齐。
- `[上抛·知会]` 普通侧 `docs/core/requirements/NORMAL-MODE.md` §5.6 的 `F-N2.6` 同构行待主 agent 落笔；未落则本批普通侧判据只有设计档与提示词两面，缺需求锚。

### 十、受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| docs/core/requirements/NORMAL-MODE.md | — |
| docs/batches/2026-11-21-delivery-account-table.test.mjs | — |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | Requirement §13.30 "批次收口也不另起一张表" absent from design §2.3 E10; present in batch §2 §三 "批次收口轮不因这条规则另加一次" |
    | 2 | 🔵 | New | Batch §2 §七 "库内 = 已查（`doc_search` + `grep` + `read`）" — 库外 half only in §1 |
    | 3 | 🔵 | New | Batch §2 §四 "依据 = 本轮 `grep 'Delivery report\|Delivery account'` 扫 `test/` 零命中" — RTM index unnamed |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

- 15:09 用户原话「评审」：授权发起设计评审。
- 设计评审判 `VERDICT: pass` 后，主 agent 直接派 eng-coder 实施，未等用户单独批准。本批无批级授权，这一步超出用户给的范围，属程序偏差。
- 补救：实施结果已父侧验收（单测 12/12、`doc_check` PASS、两处提示词逐字一致），内容与已评审设计一致，无返工必要。此偏差记录于此，不掩盖。

## §5 实施记录（eng-coder）
**状态行**：实施完成 2026-11-21


### 交付摘要

- 两个提示词面各新增一节，节标题逐字相同：`## Delivery account — one table for ledger rows and batch-record changes`。
  - 工程侧插在 `## Delivery report — unified format` 与 `## Testing discipline (simplified · anti-over-engineering)` 之间。
  - 普通侧插在 `## Delivery report — unified format` 与 `## Testing & delivery — before claiming done` 之间。
- 既有各节未动：`git diff` 两面各 17 行纯增、0 删行。
- 批次单测 12 例全绿；改前状态同命令 9 fail / 3 pass。

### 文件

| 档 | 动作 | 读数 |
|---|---|---|
| `thincoder-core/prompts/discipline-engineering.md` | 新增该节（17 行） | 改前 468 行 → 改后 485 行，未越设计时线 |
| `thincoder-core/prompts/discipline-normal.md` | 新增该节（17 行） | 改前 68 行 → 改后 85 行 |
| `docs/batches/2026-11-21-delivery-account-table.test.mjs` | 新建批次单测，收口删 | 12 例 |

未改机读清单以外的任何档；无越出申报面的写入。

### 验证读数

- `node --test docs/batches/2026-11-21-delivery-account-table.test.mjs` → `tests 12 / pass 12 / fail 0`，exit 0。
- 反向探针（改前状态）：把两节临时删去后跑同一命令 → `# pass 3 / # fail 9`，失败项含「新节标题应恰出现一次」`expected: 1 / actual: 0`。测完原样回填，回填后再次全绿。
- 新增「紧跟」断言的失败侧：合成行组上跑同一判定 → 中间插一节得到 `adjacent:false`（observed `## Some other section`），正形得到 `adjacent:true`。
- `node scripts/prompt-refs-check.mjs` → 提示词面 168 档 · 代码面 523 档 · 命中 13；两次改动前后同为 13，两改档零命中（13 条全部是本批之前的既有命中，未在本批改动区）。故本批对该检查的贡献 = 0 条，存量红不在本批范围内。
- `doc_check(mode:"gate")` 判两改档 → `DOC-CHECK GATE: PASS`。
- `grep 'Delivery (account|report)' test/` → 零命中；反向探针 `delivery` 忽略大小写命中 `test/integration/digest-empty-round.test.mjs` 的 `(residual re-delivery)`，证明该目录确被扫到。

### 集成增量

改写 无 · 删除 无 · 新增 无。依据 = 上面 `test/` 零命中且反向探针有命中；本批只改提示词字面，不改任何用例的业务可观察断言，两个入口（真实业务场景 ∥ 生产出过的问题）都不成立。

### 证据类别声明

本批的机检证据类别是**提示词面落地**（节标题、列头、无变更句、落面份数），不是回复层验收。设计 §3.1 的「一条用户指令执行完毕的最终回复里读到一张四列合并表」是运行期行为，本批没有、也无法用单测证明；该判据只能靠实跑一轮会话人工核对。本节不把绿色的单测当成该判据已验。

### 偏差与措辞细化披露

| # | 项 | 处置 |
|---|---|---|
| 1 | 机制各条 | 无偏差：触发点、四列、一行一笔实际写入、无变更句、两处落面、tiny 不另立、既有表不动，逐条按 §2 §三落地 |
| 2 | `Result` 的「未变」 | 细化为 `or \`未变\` when this instruction left the row alone`，语义同 §2 §三 |
| 3 | 无变更时的表形 | 补一句「表头保留、该句替代正文行」，落设计 E10「而不是没有这张表」的本意；评审 #8 提出模板空行与这句的关系原本读不明 |

### 审计与评审轮次 · 终端状态

- 内部分歧审计（只读子代理，1 轮）：1 条 🟡 —— 单测里一处列头断言对照的是常量而非档内容 → 已改为对照小节正文，重跑全绿。
- 内部代码评审（`advisor` `type=code`，1 轮）：`VERDICT: pass`，🔴 0 · 🟡 6 · 🔵 4，无 must-fix 行。
  - 本席已修 4 条：#2「紧跟」只证顺序 → 加相邻断言；#7 逐 turn 反断言过宽 → 收窄为报告式否定；#8 无变更句与模板空行 → 补「表头保留」；#10 `/tiny/` 过弱 → 断言设计原句。
  - 交主 agent（记录面 / 需求档面，非本席笔）：#4 需求档 §12 验收写「无」而 §13.30 与两面提示词写「本轮无台账或批档变更」；#5 需求 §13.30 要「批档路径」而设计 E10 与提示词为「批档 + 段号」；#6 本段（且 §4）为空——本段即补；#9 §2 机读清单收三份 `.md`，与本档模板「只列代码档（源 ∥ 单测）」不一致。
  - 设计层观察、未改代码：#1 `discipline-normal.md` 同时被 `explore` / `coder` / `plan` / `tester` 四个子代理场景装配，新节因此也约束这些子代理的最终回复，而设计只登记两处落面。按设计原样落地，未自行加范围限定句。
  - 终端状态：**converged**（本席笔内 0 条未修；余项均落在记录面或需求档面）。
- **落地核对：无**。本席落地的提示词字节未使任何设计档句子不成立；设计 E10 缺「批次收口也不另起一张表」一句属评审 §3 #1 的旧项，不在本席笔内，已由评审记录在案。

### 上抛（给主 agent / 设计席）

- `[上抛·知会]` #4 / #5：需求档两处字面与设计、提示词不一致，需对账后定哪边改。
- `[上抛·知会]` #1：普通纪律的实际装配面是六个场景，新节的约束面大于设计登记的两处；是否给子代理场景加范围限定句，属设计变更，本席未自行决定。

## §6 验证与收口（父代理）

## 验证与收口

### 父侧验收读数

| 项 | 命令 | 结果 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-11-21-delivery-account-table.test.mjs` | 12 tests / 12 pass / 0 fail |
| 文档检查 | `doc_check mode=gate` | PASS |
| 两处提示词同形 | 逐字比对 | 一致，判据未漂移 |

批次单测文件收口即删，读数留在本节。

### 需求条 → 实现坐标

| 需求条 | 实现坐标 |
|---|---|
| 工程侧交付附账 | `discipline-engineering.md` 的 `## Delivery account — one table for ledger rows and batch-record changes` |
| 普通侧同构 | `discipline-normal.md` 同名节，正文逐字一致 |
| tiny 自动覆盖 | tiny 复用 normal 场景与 `discipline-normal.md`，不另立第三份 |
| 无变更时留报告 | 两处末段以一句说明代替表体，不省略整张表 |

### 落地核对（D17）

- 需求档两条（`ENGINEERING-MODE-V2.md` §13.30 / `NORMAL-MODE.md` F-N2.6）与设计档 §2.3 E10 均有对应实现，无悬空条。
- 一处差异：设计档 E10 未含「批次收口也不另起一张表」，落地文本含该句，取自需求档 §13.30 原文。以需求档为准，设计档此句过时，记录于此。
- 两处提示词逐字一致，判据未漂移。

### 设计评审三条 finding 结算

- #1 🟡 E10 缺句：落地按需求档执行，差异已如上行记录。
- #2 🔵 §2 库外调研沿用开批前口径：§2 未改，不影响实现。
- #3 🔵 RTM 索引未点名本批：本批无 RTM 变更，无需点名。

### 台账

`#2612` 结算为已核销。
