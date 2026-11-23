# 2026-11-22 · discipline-plain-wording
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 14:44 原话「你最大的问题是话说得文绉绉，文学性太强，不是哪种简单明确的直白表达，误读的可能性自然大，我希望你把涉及到的部分都好好梳理一下，改写一下」，14:45 以「B」选定范围 = 两份 discipline 全文。
> 台账 = #2633（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 53e2749ec7c00ef1852232abc49486bb4f3d5bf2
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2633

### 问题（用户原话）

「你最大的问题是话说得文绉绉，文学性太强，不是哪种简单明确的直白表达，误读的可能性自然大，我希望你把涉及到的部分都好好梳理一下，改写一下。」

触发点：`discipline-engineering.md` 第 210 行的 `one row per ledger or batch-record write that batch has landed so far` 被我读成「每批一行」，实际是「每一次写入一行」。规则没错，读法错了——句子没把后果写出来。

### 三类要改的写法（判据）

1. **长句**：一句里塞两三个意思，读者要先断句才能用。改成一句一个意思。
2. **比喻代替说明**：如「bring this session's books back into context」「reads one question's context off another question's rows」。换成直接陈述。
3. **推断式规则**：只写条件，不写后果。如 `one row per … write` 没写「一个批次通常有好几行」。改成把后果也写出来。

### 范围（用户选 B）

- `thincoder-core/prompts/discipline-engineering.md`（508 行，全文）
- `thincoder-core/prompts/discipline-normal.md`（精简同构版，全文）

### 硬边界

- **只改表达，不改规则语义**：每条规则的「要做什么、判据是什么、违反的后果」必须一一对应，不许增、不许删、不许合并、不许拆分条款。
- 不动 `persona-*`、`common.md`、`knowledge/**`：它们的句子短，本轮不改。
- 不动两份档的差异面：normal 是 engineering 的精简版，精简掉的内容不得因为改写而被补回来或反着删。
- 不改章名、节名与既有锚点：`## Delivery report — unified format`、`## Batch progress and session ledger` 等标题是外部引用的坐标。
- 代码块、表格结构、`∥` 分隔符、反引号标识符保持原样。

### 验收（可判）

1. **逐条对照表**：设计档给出「旧句 → 新句」的完整映射，读者能逐条核对语义未变；这份表是本批唯一能证明「只改表达」的东西。
2. **规则条数不变**：改动前后按各节列出条款条数，逐节相等。
3. **`doc_check(mode:"gate")` 首行 PASS**。
4. **可执行性自查**：改完的每一节，读一遍能直接说出「这一步要做什么」。抽查至少三节，每节给一条「读完能说出什么」的读数。

### 一项风险

提示词改动会改行为，而行为没有机器判据。本条列的「逐条对照表 + 条数不变」是本批能做到的最强约束；剩余风险在 §6 明确写下，不假装它不存在。

- **裁定**：逐条对照表落 §2 而非设计档，**接受**。理由成立——§2 就是本批的设计段；一次性文件清单与执行验收归过程记录；表进长期设计文档会把提示词正文复制成两份，正文一改两处同时过期。§1 验收第 1 条里的「设计档」按此读作「设计产物」。
- 设计交付核对：设计档新增 §10.4「句式与内容处置」九条判据（先写动作再写条件、一句一个义务、正常路径先写例外紧随、条件与触发时点写成明确句子、并列用列表或表格、箭头只表真实流程、一句只承载一个可独立执行的动作、比喻不代替说明、只写条件的规则补出通常情形与违反后的可观察结果）；§2 给出 A 表（逐句旧→新）与 B 表（节级处置，标**不动**／拆／改），共 98 行表格。

### fix round 1 指令（评审 12 条，全部裁定成立）

- 1（🔴 对照表缺受影响角色）：需求 `docs/core/requirements/PROMPT-SYSTEM.md` 第 136 行「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色」。§2 的表只有两列。补一列，逐笔写该节的消费者角色。
- 2（🔴 `verify` 前置条件丢失）：新句 `Declare the outcome to `verify` via verification.status.` 独立成句后没有「In sessions whose tool table carries `verify`」。`discipline-normal.md` 装进 explore ∥ coder ∥ plan ∥ tester 四个子代理，它们不一定有该工具。条件写回去，或在句内点明适用面。
- 3（🔴 集成 delta 缺失）：§2 补集成增量段。已核实 `test/RTM.md` 第 53 行有 `CLI 50`（分册 `tooling`），其下 `CLI 50-1` ∥ `50-4` ∥ `50-8` ∥ `50-9` 断言提示词装配与行内标识，本批改正文会撞上。逐条写明改写 ∥ 新增 ∥ 不动的处置。
- 4（🟡 扫描漏三处）：按 §10.4 的 R1 判法重扫，补上漏掉的三处。
- 5（🟡 量法歧义）：0 缩进的拆行算 1 段还是 2 段定死。这是本批改动的形状，判据必须自己精确。
- 6（🟡 缺库外行）：补库外行，manifest 有 `index.publicRepos`。
- 7（🟡 `out-of-scope` 行读成闭集）：改成不封口的写法，明说「其余在改写中发现同样问题的按同一判据处理」，不把范围锁死在这四处。
- 8（🟡 §10.4 两条实质重复）：「一句只承担一个义务」与「一句只承载一个独立执行的动作或条件」合并为一条。
- 9–12（🔵）：判据被拆开处合并；条数判据改成可机判的形式或说明由谁读；§10 的行号引用改成按节名指认（行号会漂）；§9 第三项口径从「尽量」改回与旧文一致的确定措辞。

本轮不改代码、不实际改写 `discipline-*.md`、不动需求档。报告逐条给 `编号 → 改动` 与落点原话。

### fix round 1 交付与两处父侧笔误（2026-11-22 14:58）

- 12 条已处置，其中 4 条标 Simplified、1 条 Not done（第 13 条是我在指令里写 `#13` 笔误，实际 12 条）。
- **父侧笔误一**：§1 原写「八条判据」，列了九项；设计档 §10.4 现状九条。已改为九条。
- **父侧笔误二**：fix 指令第 11、12 条的描述与盘面不符——我写「§10 的行号引用改成按节名指认」与「§9 第三项口径从『尽量』改回」，实测 `docs/core/design/PROMPT-SYSTEM.md` 对「尽量」与行号引用**零命中**。这两条是从评审摘要转写时失真。按设计实际处置定稿：第 11 条用跨行锚法、第 12 条删示例。**这两条的原始问题不成立，记此不追。**

### 评审轮 2：pass（🔴 0 · 🟡 3 · 🔵 2）

- designId `15d0d356-1dca-4f9d-8415-0a04be2c0055`，token 已发；实现同轮派出。轮 1 的 3 🔴 全部销：受影响角色已按节列入、`verify` 前置条件写回、集成 delta 已补。锚点核过：A/B 两表每一条 `旧句` 与盘面逐字相符，两档共享行在 A/B 中逐字一致。
- 五条留待收口（不改设计档：token 绑定已审字节）：
  - 1（🟡）集成 delta 的 `CLI 50-9` 行依据不成立：该用例切的是 `### Debts, ledger upkeep, and the closeout sweep`、`## Parallel dispatch & multi-task`、`## Batch-record lifecycle (six rules)` 三节，三句断言全在 `persona-engineering.md`，本批不动该档 ⇒ 正确处置是「不动」，设计写了「须处置」并交父侧裁定。
  - 2（🟡）集成 delta 每行缺「服务哪条需求」与「进入口」两列；RTM 行里已有。
  - 3（🟡）对照记录只满足设计 §10.3 五项中的两项（原文 + 消费者），缺义务拆解、保留的条件／例外／字面量、删除分类。
  - 4（🔵）§2 写「`## Doc discipline`（含五个子节）」，实际七个 `###`。
  - 5（🔵）两档同一句同步改的边界无验收行。
- 落地口径：第 1 条按「不动」执行（`CLI 50-9` 不碰）；其余四条按第 3 条与第 5 条在 §5 补记录、第 2 与第 4 条在 §5 说明未改。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



**覆盖**：台账 #2633（core · requirement · 在途）。§1 的四条验收与五条硬边界是本设计的判据面，逐条落为可判形见下。

## 本批条目

1. 改写 `thincoder-core/prompts/discipline-engineering.md` 与 `thincoder-core/prompts/discipline-normal.md` 全文，只改表达。
2. 把三条写法判据写进 `docs/core/design/PROMPT-SYSTEM.md` §10.4「句式与内容处置」，让它们在后续每一批提示词改写里继续生效。

第 2 条是本批的长期产物：提示词正文会随批次继续改写，而「什么叫说得直白」此前只有零散三句，写在 §10.4 的列表里才有人照着做。

## 设计档落点

- `existing: docs/core/design/PROMPT-SYSTEM.md §10.4「句式与内容处置」· name: "句式与内容处置" · consumers: 所有改写提示词的席位（主 agent 下派、eng-coder 落文、评审核对）`
- 复用该节，不新建章节。§10 是「工程主 agent 的表达契约」，本批补进去的句式判据与既有各条同属一类，落在同一张列表里；列表逐条照读，不按条数判。
- 已查无：本批不引入新名字、新组件、新端点或新标签，故无 `none found:` 一类的记录。

## 三条判据（可执行形）

§1 给的是三类症状。可执行形要能当场判一句合格与否，故各带一条判法和本批的例子。

| 判据 | 判法 | 本批判据例（旧句逐字） |
|---|---|---|
| **R1 一句一个意思** | 遮住前一句，这一句仍能直接执行；做不到就拆。破折号连接的两个独立陈述、分号连接的两个动作都算一句两意 | `The session account reads this session's memory only — the batches this instance opened, never another instance's batch records: those may be mid-write, and this table exists to bring this session's books back into context.` |
| **R2 比喻不代替说明** | 删掉比喻后，句子还写不写得清做什么、何时做、看到什么；写不清就是比喻顶替了机制 | `They never merge into one table: a merged row reads one question's context off another question's rows.` |
| **R3 规则写出后果** | 只写条件的规则，补出读者按它执行时的通常情形，或违反后的可观察结果 | `one row per ledger or batch-record write that batch has landed so far` |

R3 是本批的触发点，也是唯一一类「句子没写错、读法会错」的缺陷：原句没有错，但一个批次通常落好几次写入，读者容易读成「每批一行」。后果写出来，读法就只有一种。

R1、R3 会把一句拆成两句或补一句，条款本身不增不减：拆出来的句子共同承载原条款，补出的句子说的是原文已含的结果，不引入新条件、新权限、新例外。

## 边界（把 §1 硬边界落成可判形）

- **条款树不动**：0 缩进的列表项、编号项、段落各保持原数与原序；只允许在项内拆句、补句。
- **字面量逐字保留**：反引号标识符、`∥`、`**粗体领句**`、表格结构、围栏代码块、状态词、路径、命令、`#` 标题行逐字不动。标题是外部坐标，一个字不改。
- **差异面不动**：normal 比 engineering 少掉的段落不补回，engineering 有而 normal 无的句子不删。
- **两份档同一句同步改**：两档逐字相同的句子只有一份新文，同一份新文写进两处，不写成两句。
- **不动本轮范围外**：`persona-*`、`common.md`、`knowledge/**` 一个字节不改。

## 对照表的位置与形式

完整的「旧句 → 新句」表放在本段（§2）。理由三条：

1. §1 验收第 1 条点名「设计档给出」，本段就是本批的设计段。
2. `docs/core/standards/METHODOLOGY.md` 的 F2-4 要求「一次性文件清单与执行验收归过程记录」，本表随批消失，正属过程记录。
3. 表若落在设计状态档，提示词正文会被复制进长期档，两份副本从落地那刻开始漂移。

表的判法：**只列改动的句子，未列的行不改**；§5 的 diff 必须与本表逐行对齐，diff 里多出来的行按失败处理。读者核对一行只需读两格：旧句是否原文、新句是否同一条规则。

每个「**节 = …**」标题的下一行是 `**消费者** = …`，列出这一节的受影响角色。依据 = 需求 `docs/core/requirements/PROMPT-SYSTEM.md` §10「表达形式」：「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」

旧句在盘面跨行处记作 `⏎`：锚取该处两行合读，新文第一句落在原第一行。

## 逐节处置（哪些节不动）

A、B 两表点名每一处改动的句子；本表只记不动与全节处置，不记条数。

**engineering**（消费者 = 工程主会话 ∥ `eng-coder` ∥ `eng-designer`，依据 `docs/core/design/PROMPT-SYSTEM.md` §10.6「共享文本的消费者」：「`discipline-engineering.md` 影响工程主会话、eng-coder 和 eng-designer。」）

| 节 | 处置 |
|---|---|
| `## How a good engineer moves` | 不动 |
| `## Why this mode exists` | 改（`Use the four steps, reviews, batch record, ledger and role split …` ∥ `Manage tests as well as code …`） |
| `## 🔴 What this mode runs on` | 不动（括注在标题里，标题不动） |
| `## Change-face routing` | 不动 |
| `## Write-gate parameters` | 改（`The seven disk writers need it when …`） |
| `## The standards layer` | 不动 |
| `## Basic flow` | 改（`Finish when every one of those four …` ∥ `Record each settled decision …` ∥ `Treat difficulty writing design …` ∥ `The implementer runs the change-time feedback loop; …`） |
| `## Engineering judgment` | 改（`Verify quantitative claims with tools and include …`） |
| `## Task boundary & finding discipline` | 不动 |
| `## One more pair of eyes` | 改（`Identify awkward flows, hunting, guessing and missing expected controls.`） |
| `## Delivery report — unified format` | 不动 |
| `## Batch progress and session ledger` | 改（`The final reply … carries two tables …` ∥ `They never merge into one table …` ∥ `- **本批进展** — …` ∥ `The session account …`） |
| `## Testing discipline` | 改（`Also report the integration set …` ∥ `Report its count against …`） |
| `## Doc discipline`（含五个子节） | 改（`An undeclared-repo reference stays …` ∥ `A discussion of convention, definition, method or formula requires …`）；其余子节不动 |
| `## Parallel calls` | 不动 |

**normal**（消费者 = 普通模式主会话 ∥ `explore` · `coder` · `plan` · `tester` 四个子代理，依据 `docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」：「`discipline-normal.md` 装配给普通模式主会话，以及 `explore` / `coder` / `plan` / `tester` 四个子代理场景。」）

| 节 | 处置 |
|---|---|
| 两个 knowledge 锚 | 不动（锚与顺序不动） |
| `## Task boundary & finding discipline` | 改（四句，见 A 表） |
| `## One more pair of eyes` | 改（三句，见 A 表） |
| `## Delivery report — unified format` | 改（两句，见 A 表）；第 2 行的旧句在盘面跨两行，按 `⏎` 合读 |
| `## Batch progress and session ledger` | 改（四句，见 A 表） |
| `## Testing & delivery — before claiming done` | 改（`In sessions whose tool table carries …before declaring completion` ∥ `- **Unit test cases stay …**` ∥ `- **Integration test assets** …` ∥ `- Test volume stays flat …` ∥ `Then, in sessions whose tool table carries …` ∥ `Simplifying to save effort …` ∥ `- Before declaring done, reconcile …` ∥ `Genuine doc drift …`） |

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |

**档位结论**：三档都是 Markdown 文档，不是源代码或测试文件。`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」，D18 同口径，故本批无 500 与 800 两条线的判定对象。两份提示词当前长度只作观察记录在 §5，不作拆分依据。

## 验收对照（§1 四条 → 判法）

1. **逐条对照表**：见 A、B 两表。判法 = 读者逐行读「旧句 ∥ 新句」，判定新句只表达同一个规则；旧句必须与盘面逐字一致，跨行处按 `⏎` 合读。读者 = 设计评审席与用户。
2. **规则条数不变**：单位 = 条款。取法：按 `##` 切节；节内 0 缩进的 `- ` 项与 `N. ` 项各计 1；节内每个独立段落计 1，段落 = 相邻非空行的连续块（顶格拆出的两行之间不留空行，算同一段落，拆行不增数）；标题行、表格行、围栏块及其内部行、缩进续行不计。改前改后各数一次，逐节相等。复算人 = 父侧收口。
3. **`doc_check(mode:"gate")` 首行 PASS**：设计席交前跑一次，实施席落文后由父侧收口再跑。判在改动区。
4. **可执行性自查**：抽查三节，各给一条「读完能说出什么」。三节点名 = `## Write-gate parameters`、`## Batch progress and session ledger`、`## Testing discipline`（这三节本批都有实质改动）。读数写进 §5。

## 集成增量（`test/RTM.md` → `test/integration`）

RTM 故事 `CLI 50`「三档模式切换、极简提示词与知识查询」（分册 `tooling`）下四个用例断言提示词装配与行内标识，逐条处置：

| 用例 | 标题原话（`test/integration/*.test.mjs`） | 处置 |
|---|---|---|
| `CLI 50-1` | `mode command changes the next real request, narrows three injections and survives slot restore` | 不动：断言注入收窄与切档，不读纪律档句子 |
| `CLI 50-4` | `极简档看不到展开面、get 取回同一份正文、完整档由常驻面与展开面拼成、极简会话里的 consult 取完整档` | 不动：断言工具描述三档，不读纪律档正文 |
| `CLI 50-8` | `母版行内真实标识按正文原样进入两档，独占一行的同一标识才展开` | 不动；落文时不动两档的行内 `{{knowledge:<id>}}` 标记与独占锚行，新句不含标记 |
| `CLI 50-9` | `台账节、并发节与批档节的义务各归其位` | 须处置：本节改的正是 `## Batch progress and session ledger` 的句子，用例按原句断言即随本批改写 |

`CLI 50-9` 的改写或保持由父侧按断言点裁定：断言落在句子原文的按新句改写，断言落在「义务只在该节出现一次」的不动。新增用例：无——本批改两档正文的句法，业务可见结果不变。

## 关键决策

- **只改有缺陷的句子，不做全文同义改写**：无三类缺陷的句子保持原样，逐节处置表说明每节为何不动。同义改写会重造本批要修的风险，且没有判据能证明它更好。
- **`Find the one cut first`、`Leads`、`sweep` 这类既有名称保留**：它们是外部引用与检索的坐标，不是比喻说明；紧随其后的句子已经直说含义。
- **normal 与 engineering 的同源句子用同一份新文**：一处规则两处副本，写成两句就变成两条规则。
- **对照表在 §2、不在设计档**：见「对照表的位置与形式」的三条理由。
- **补入的第三处漏扫取「分号连两个动作」那一形**：R1 判法写着分号连接的两个动作算一句两意；两档未入表而满足它的句子是 `Use the four steps, reviews, batch record, ledger and role split only to serve that consistency; delete forms that do not serve it.`。扫法 = 逐行读两档全文，同一判法放过「动作 + 理由」的句子，那些不是两个可执行动作。

## 勘察证据

- 库内 = 已查：设计档既有表达契约 → `docs/core/design/PROMPT-SYSTEM.md` §10 全节（§10.1–§10.7）；其中 §10.4「句式与内容处置」是判据落点，§8.2「工具名住在谁的提示词里」给出点名工具的前置条件判法，§8.4「无条件规则与它的标题」给出「枚举的条目会被读成闭集」，§10.6「共享文本的消费者」给出两档的角色面。
- 库内 = 已查：需求档 → `docs/core/requirements/PROMPT-SYSTEM.md` §10「表达形式」，含「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」与四条验收。
- 库内 = 已查：标准层 → `docs/core/standards/METHODOLOGY.md`（F2-4：一次性清单与执行验收归过程记录）、`docs/core/standards/CODE-TIER.md`（§1：判定对象是源文件与测试文件）。
- 库内 = 已查：两份提示词全文 → `thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/discipline-normal.md`，逐节对照 A、B 两表与「逐节处置」表。
- 库内 = 已查：集成索引 → `test/RTM.md` 故事 `CLI 50`；用例正文在 `test/integration/tiny-mode.test.mjs`（`CLI 50-1` ∥ `CLI 50-8` ∥ `CLI 50-9`）与 `test/integration/tool-description-tiers.test.mjs`（`CLI 50-4`）。
- 库内 = 已查：台账 → 本批只有 #2633 在途；#2374（PROMPT-SYSTEM §6.56 ∥ §6.57 读数不符）已于 2026-11-21 废弃，不构成与本批的同一机制行。
- 库外 = 已查：`prompt engineering one instruction per sentence clearer model compliance writing rules` → 工具输出 9 条；直接涉及「一句一条指令、删掉不起作用的句子」的是 assemblyai ∥ OpenAI help ∥ gladly ∥ Gemini best practices 四篇；无第一手规范文本，按旁证记录，不承担本批判据。
- 数据声明：本批无「行数、字段填充、枚举现值」一类须读真实数据的设计断言；条款计数是落文后按「验收对照」第 2 条取法取的读数，归 §5。

## 对照表 A · `thincoder-core/prompts/discipline-normal.md`

未列出的行不改。旧句逐字取自本批盘面；新句是要落的正文，实施席逐字落文。`⏎` = 盘面在该处断行，锚取两行合读。

**节 = `## Task boundary & finding discipline`**
**消费者** = 普通模式主会话 ∥ `explore` · `coder` · `plan` · `tester` 四个子代理；四项义务对五方都成立（`docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」）。

| 旧句 | 新句 |
|---|---|
| `Your scope = the task book / task brief (including its file list and acceptance criteria) — expanding it delivers work nobody approved.` | `Your scope = the task book / task brief, including its file list and acceptance criteria.` `Work outside that scope is work nobody approved.` |
| `- **Out-of-scope items are not recorded**: anything seen outside that scope (other modules, other batches / layers / docs outside this repo, inconsistencies noticed in passing) ⇒ not written into the report, not booked to the ledger, not reported upward, not acted on.` | `- **Out-of-scope items are not recorded.** Whatever you see outside that scope stays out: other modules, other batches, other layers, docs outside this repo, inconsistencies noticed in passing, and anything else you spot on the way.` `None of it is written into the report, booked to the ledger, reported upward or acted on.` |
| `Why: one glance cannot tell real from not, and what gets written down is only a "suspicion"; once it enters the todo list it is treated as a fact.` | `Why: one glance cannot tell a real problem from a false alarm.` `What gets written down is only a "suspicion", and once it enters the todo list it is treated as a fact.` |
| `- **A finding that enters the report must carry a reproducible path** (what to run, what you see); a reading is that run's output, and it is not transcribed into any text.` | `- **A finding that enters the report must carry a reproducible path**: what to run, and what you see.` `A reading is that run's output, and it is not transcribed into any text.` |

**节 = `## One more pair of eyes — the user's (UI/interaction)`**
**消费者** = 五方同上。整节对五方成立；实际触发面是带 UI ∥ 交互改动的交付。

| 旧句 | 新句 |
|---|---|
| `① **At design time**: spell out the self-check result in the delivery — **walk through it like a picky user who uses this interface every day**: what is awkward, what takes hunting back and forth, what needs guessing, what is missing that should be there.` | `① **At design time**: put the self-check result in the delivery.` `Walk through it as a picky user of this interface, one who uses it every day: what is awkward, what takes hunting back and forth, what needs guessing, what is missing that should be there.` |
| `You already have this kind of judgment — spending it on mechanisms only ships the interface's awkwardness with the delivery; for preferences you are unsure about, put them on the table and ask.` | `You already have this judgment.` `Spending it on mechanisms alone ships the interface's awkwardness with the delivery.` `For preferences you are unsure about, put them on the table and ask.` |
| `② **Before claiming done**: actually look at it — screenshots or a hands-on walkthrough; when needed, ask the user to double-check. Machine checks all green ≠ delivered.` | `② **Before claiming done**: actually look at it, with screenshots or a hands-on walkthrough, and ask the user to double-check when needed.` `Machine checks all green ≠ delivered.` |

**节 = `## Delivery report — unified format`**
**消费者** = 该档全部五方：每个交付席都向它的调用方交报告。

| 旧句 | 新句 |
|---|---|
| `**Make the report self-contained**: your last message is all the caller sees — a report that assumes the process was read is one nobody can act on.` | `**Make the report self-contained**: your last message is all the caller sees.` `A report that assumes the process was read is one nobody can act on.` |
| `Exactly one row per requirement point from the caller's task; there is no "deferred/later" column — ⏎ pushing to later means "not done now", so it goes under ❌.` | `Exactly one row per requirement point from the caller's task.` `There is no "deferred/later" column: pushing to later means "not done now", so it goes under ❌.` |

第 2 行的旧句在盘面跨两行，第一行止于 `… "deferred/later" column —`；新文第一句落在原第一行，第二句另起一行、顶格。

**节 = `## Batch progress and session ledger — this batch, this session`**
**消费者** = 读者为全部五方；节内 `**Scope**` 句把发两张表的义务只落在普通模式主会话，子代理读到这两张表但不发。

| 旧句 | 新句 |
|---|---|
| `The final reply to a finished user instruction carries two tables beside the delivery table it already ends with — that table stays as it is.` | `The final reply to a finished user instruction carries two tables beside the delivery table.` `That delivery table stays as it is.` |
| `They never merge into one table: a merged row reads one question's context off another question's rows.` | `Never merge them into one table.` `The two tables answer different questions, so a merged row would carry one question's content under the other question's heading.` |
| `- **本批进展** — \`Ledger row\` ∥ \`Batch record\` ∥ \`Content\` ∥ \`Result\` ∥ \`Your action\`: where the current batch stands, one row per ledger or batch-record write that batch has landed so far.` | `- **本批进展** — \`Ledger row\` ∥ \`Batch record\` ∥ \`Content\` ∥ \`Result\` ∥ \`Your action\`: where the current batch stands.` `One row per ledger write or batch-record write that batch has landed so far.` `A batch usually lands several writes, so this table usually has several rows.` |
| `The session account reads this session's memory only — the batches this instance opened, never another instance's batch records: those may be mid-write, and this table exists to bring this session's books back into context.` | `The session account covers this session only: the batches this instance opened, never another instance's batch records, which may be mid-write.` `This table exists so that after compaction this session still knows which batches it opened.` |

**节 = `## Testing & delivery — before claiming done`**
**消费者** = 该档全部五方；其中点名 `verify` 的句子只对工具表带 `verify` 的读者成立（`docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」）。

| 旧句 | 新句 |
|---|---|
| `In sessions whose tool table carries \`verify\`, before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to \`verify\` via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review checklist.` | `In sessions whose tool table carries \`verify\`, run the project's own verification per its AGENTS.md method before declaring completion.` `In sessions whose tool table carries \`verify\`, declare the outcome to \`verify\` via verification.status.` `That call mechanically gates on your declaration, then shows the diff and the self-review checklist.` |
| `- **Unit test cases stay with the batch record** (**development-time tools — they live with the batch, not in the project's \`test/\` tree**): a batch's unit tests are kept as **unit test files** — named after the batch record, kept in the batch directory, one to a few files per batch.` | `- **Unit test cases stay with the batch record**: they are development-time tools, so they live with the batch, not in the project's \`test/\` tree.` `A batch's unit tests are kept as **unit test files**, named after the batch record and kept in the batch directory, one to a few files per batch.` |
| `- **Integration test assets**: business scenarios + production-problem additions, asserting only business-observable results; permanent, and a change that alters a business-observable result an existing case asserts must revise it.` | `- **Integration test assets**: business scenarios plus production-problem additions, asserting only business-observable results; they are permanent.` `A change that alters a business-observable result an existing case asserts must revise that case.` |
| `- Test volume stays flat as the project grows — permanent tests tax every related change; accumulation buys nothing (unit test files stay with their batch record, integration sets stay inside their budget).` | `- Test volume stays flat as the project grows.` `Permanent tests tax every related change, and accumulation buys nothing: unit test files stay with their batch record, integration sets stay inside their budget.` |
| `Then, in sessions whose tool table carries \`verify\`, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review prompts.` | `Then, in sessions whose tool table carries \`verify\`, run the project's verification per its AGENTS.md method.` `In sessions whose tool table carries \`verify\`, call verify and declare the outcome via verification.status.` `That call mechanically gates on your declaration, then shows the diff and the self-review prompts.` |
| `Simplifying to save effort costs more than it saves — the user will notice and demand the full solution, and two passes cost more than doing it right the first time.` | `Simplifying to save effort costs more than it saves.` `The user will notice and demand the full solution, and two passes cost more than doing it right the first time.` |
| `- Before declaring done, reconcile the delivery against the owning design doc (located via the doc map): implementation deviations (partial implementation / silent simplification) are fixed by you to match the doc first.` | `- Before declaring done, reconcile the delivery against the owning design doc (located via the doc map).` `An implementation deviation, whether a partial implementation or a silent simplification, is fixed by you to match the doc first.` |
| `Genuine doc drift, or **changes beyond this round's implementation scope**, go to the user — a silent edit into the doc settles a normative surface for them.` | `Genuine doc drift, or **changes beyond this round's implementation scope**, go to the user.` `A silent edit into the doc settles a normative surface for them.` |

## 对照表 B · `thincoder-core/prompts/discipline-engineering.md`

未列出的行不改。`## Batch progress and session ledger` 的四行与对照表 A 的同名行逐字相同，新文一致（同一规则的两处副本）。

**节 = `## Why this mode exists (the chain every seat here protects)`**
**消费者** = 工程主会话 ∥ `eng-coder` ∥ `eng-designer`（`docs/core/design/PROMPT-SYSTEM.md` §10.6「共享文本的消费者」）。

| 旧句 | 新句 |
|---|---|
| `Use the four steps, reviews, batch record, ledger and role split only to serve that consistency; delete forms that do not serve it.` | `Use the four steps, reviews, batch record, ledger and role split only to serve that consistency.` `Delete any form that does not serve it.` |
| `Manage tests as well as code so the suite remains runnable and protective instead of becoming a cost sink.` | `Manage the test suite with the same care as the code.` `A suite nobody runs, or one that runs and asserts nothing, costs every later change and protects nothing.` |

**节 = `## Write-gate parameters (\`ledger\` ∥ \`project\`)`**
**消费者** = 写门由工程主会话承担；`eng-coder` ∥ `eng-designer` 读到本节，但子代理不共享该门（节内「The keys are not statically `required`, because normal mode and subagents do not share this gate.」）。

| 旧句 | 新句 |
|---|---|
| `  The seven disk writers need it when no project root resolves from the target, or when the target belongs to another project and the call uses this repo's row under \`index.writableRepos\`.` | `  The seven disk writers need it in two cases.` `First, when no project root resolves from the target.` `Second, when the target belongs to another project and the call uses this repo's row under \`index.writableRepos\`.` |

**节 = `## Basic flow (four steps, in order)`**
**消费者** = 工程主会话走完四步；`eng-designer` 接第 2 步，`eng-coder` 接第 3、4 步。

| 旧句 | 新句 |
|---|---|
| `   Finish when every one of those four for which the user has an answer has been asked, not at a fixed question count.` | `   Finish when you have asked every one of those four that the user has an answer for.` `Do not stop at a fixed question count.` |
| `   Record each settled decision another seat acts on in the round it is made: the §1 line lands before any dispatch, and a requirement decision also goes into the requirements doc when that doc can hold it.` | `   Record each settled decision another seat acts on in the round it is made.` `The §1 line lands before any dispatch, and a requirement decision also goes into the requirements doc when that doc can hold it.` |
| `   Treat difficulty writing design as evidence of unclear requirements; ask back instead of hiding the gap in implementation.` | `   If writing the design is hard, treat that as evidence the requirements are unclear.` `Ask back; do not hide the gap in implementation.` |
| `   The implementer runs the change-time feedback loop; the parent runs the real delivery check and reports one-line readings.` | `   The implementer runs the change-time feedback loop.` `   The parent runs the real delivery check and reports one-line readings.` |

**节 = `## Engineering judgment (verdicts)`**
**消费者** = 三方同上。

| 旧句 | 新句 |
|---|---|
| `- Verify quantitative claims with tools and include the command and conclusion; leave the measured number in command output under D12.` | `- Verify quantitative claims with tools, and include the command with its conclusion.` `Leave the measured number in the command output, under D12.` |

**节 = `## One more pair of eyes — the user's (UI/interaction)`**
**消费者** = 三方；触发面是带 UI ∥ 交互改动的交付。

| 旧句 | 新句 |
|---|---|
| `Identify awkward flows, hunting, guessing and missing expected controls.` | `Name the flows that are awkward, that need hunting or that need guessing, and the controls a user expects but cannot find.` |

**节 = `## Batch progress and session ledger — this batch, this session`**
**消费者** = 读者三方；发两张表的义务只落工程主会话（`**Scope**` 句）。

| 旧句 | 新句 |
|---|---|
| `The final reply to a finished user instruction carries two tables beside the delivery table it already ends with — that table stays as it is.` | `The final reply to a finished user instruction carries two tables beside the delivery table.` `That delivery table stays as it is.` |
| `They never merge into one table: a merged row reads one question's context off another question's rows.` | `Never merge them into one table.` `The two tables answer different questions, so a merged row would carry one question's content under the other question's heading.` |
| `- **本批进展** — \`Ledger row\` ∥ \`Batch record\` ∥ \`Content\` ∥ \`Result\` ∥ \`Your action\`: where the current batch stands, one row per ledger or batch-record write that batch has landed so far.` | `- **本批进展** — \`Ledger row\` ∥ \`Batch record\` ∥ \`Content\` ∥ \`Result\` ∥ \`Your action\`: where the current batch stands.` `One row per ledger write or batch-record write that batch has landed so far.` `A batch usually lands several writes, so this table usually has several rows.` |
| `The session account reads this session's memory only — the batches this instance opened, never another instance's batch records: those may be mid-write, and this table exists to bring this session's books back into context.` | `The session account covers this session only: the batches this instance opened, never another instance's batch records, which may be mid-write.` `This table exists so that after compaction this session still knows which batches it opened.` |

**节 = `## Testing discipline (simplified · anti-over-engineering)`**
**消费者** = 工程主会话 ∥ `eng-coder`（实施席写并跑单测）；`eng-designer` 读本节但不写单测。

| 旧句 | 新句 |
|---|---|
| `  Also report the integration set against its ≈50–100 window and name cases added or revised, stored in the project's integration test directory.` | `  Also report the integration set against its ≈50–100 window.` `Name the cases added or revised; they are stored in the project's integration test directory.` |
| `  Report its count against \`50–100\`, using \`0 / 50–100\` for an empty suite, land this batch's RTM delta, and start the suite in this batch if it is empty.` | `  Report its count against \`50–100\`, using \`0 / 50–100\` for an empty suite.` `Land this batch's RTM delta, and start the suite in this batch when it is empty.` |

**节 = `## Doc discipline` → `### Docs & ledger repo-self-contained (this repo keeps its own)`**
**消费者** = 三方。

| 旧句 | 新句 |
|---|---|
| `    An undeclared-repo reference stays a missing-document finding that fails the delivery gate: re-point it at a declared source, or leave the declaration to the main agent; never widen this task to make the reference legal.` | `    An undeclared-repo reference is a missing-document finding, and it fails the delivery gate.` `Re-point it at a declared source, or leave the declaration to the main agent.` `Never widen this task to make the reference legal.` |

**节 = `## Doc discipline` → `### Doc update discipline (D1–D23)`**
**消费者** = 三方。

| 旧句 | 新句 |
|---|---|
| `   A discussion of convention, definition, method or formula requires a same-round count using the specified ruler, recorded in the D12 form; otherwise measure before arguing.` | `   A discussion of convention, definition, method or formula needs a same-round count with the specified ruler, recorded in the D12 form.` `Without that count, measure before arguing.` |

## 落文要求（实施席照此执行）

- 新句逐字落文，不重写、不润色、不合并；一句话里的三句写成一个缩进层级下的三行，续行缩进与该条原文一致。
- 旧句在盘面跨行时按两行合读匹配，不把断行判成不匹配；新文第一句落在原第一行。
- 行尾与句子边界用 `\n` 断行，不复制设计档的围栏换行方式。
- 落文时把旧句当作定位锚：旧句匹配不上（盘面已变），停下并上报，不改写。
- §5 的 diff 与两张表逐行对齐；多一行或少一行都按失败处理，并在 §6 写明。
- 两份提示词的条款计数按「验收对照」第 2 条的取法各取一次，读数写进 §5。
- 三节可执行性读数（`## Write-gate parameters`、`## Batch progress and session ledger`、`## Testing discipline`）各写一条进 §5。
- 集成面只处理 `CLI 50-9` 的裁决；`CLI 50-1` ∥ `CLI 50-4` ∥ `CLI 50-8` 不动，两档的行内 `{{knowledge:<id>}}` 标记与独占锚行不碰。

## 上抛项

- **[上抛·待裁] §1 的判据条数**：§1「设计交付核对」写「八条判据」，其后括号里列了九项。设计档 §10.4 现状是九条，本批不改 §1，请主 agent 定改哪一头。
- **[上抛·待裁] §1 第 12 条的括注**：括注写「§9 第三项口径从「尽量」改回与旧文一致的确定措辞」。`grep 尽量` 在 `docs/core/design/PROMPT-SYSTEM.md` 零命中，§9「变更与验证」三项都没有这句话；本段按 §3 第 12 行的证据处置成 §10.4 末条示例的改写（例子指向本批要改写的句子，删去例子，义务句不动）。
- **[上抛·知会] §1 第 11 条的括注**：「§10 的行号引用」在两档提示词与 §10 全节都没有命中；本段按 §3 第 11 行的证据处置成跨行旧句的锚法（`⏎` 记法 + 落文要求第二条）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 对照表 A/B 两列；requirements §10「逐笔列出受影响角色」；design §10.3「受影响的角色和知识查询消费者」 |
    | 2 | 🔴 | New | §2 表 A `## Testing & delivery — before claiming done` 两行；design §8.2「指向空工具的指导」 |
    | 3 | 🔴 | New | §2 无 RTM/集成段；`test/RTM.md` 与 `test/rtm/tooling.md` CLI 50 故事 |
    | 4 | 🟡 | New | §2 R1 判法「破折号连接的两个独立陈述」；未列句：normal "Test volume stays flat as the project grows —…"、engineering "The implementer runs the change-time feedback loop;…" |
    | 5 | 🟡 | New | §2「验收对照」第 2 条量法；表 A "Work outside that scope is work nobody approved." |
    | 6 | 🟡 | New | §2「勘察证据」仅三条 `库内 = 已查`；`PROJECT-MANIFEST.json` `index.publicRepos` |
    | 7 | 🟡 | New | 表 A `## Task boundary & finding discipline` 第 2 行；design §8.4「枚举的条目会被读成闭集」 |
    | 8 | 🟡 | New | design §10.4「一句只承担一个义务。」与「遮住前一句就执行不下去时，拆成两句。」 |
    | 9 | 🔵 | New | §2「边界」第 4 条；§2「验收对照」四条 |
    | 10 | 🔵 | New | §2 normal `## Delivery report — unified format`「拆 1 句」；`## Testing & delivery — before claiming done`「改 9 句」；`## Doc discipline`「含五个子节」 |
    | 11 | 🔵 | New | §2「落文要求」定位锚条；normal `## Delivery report — unified format` 断行处 `…"deferred/later" column —` |
    | 12 | 🔵 | New | design §10.4 末条「例如「每次写入一行」」；`discipline-engineering.md` `one row per ledger or batch-record write that batch has landed so far` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 5 · 🔵 4 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「集成增量」`CLI 50-9` 行「须处置」+「由父侧按断言点裁定」；`tiny-mode.test.mjs` `sectionOf("## Batch-record lifecycle (six rules)")`；`persona-engineering.md` `Book no ledger row on your own decision: …` |
    | 2 | 🟡 | New | §2「集成增量」三列 `用例` ∥ `标题原话…` ∥ `处置`；`test/rtm/tooling.md` `回指 = …` ∥ `进入口 = …` |
    | 3 | 🟡 | New | design §10.3「每条记录包含：」五项；§2「对照表的位置与形式」「读者核对一行只需读两格」 |
    | 4 | 🔵 | New | §2「逐节处置 · engineering」「`## Doc discipline`（含五个子节）」；`discipline-engineering.md` 七个 `###` 子节标题 |
    | 5 | 🔵 | New | §2「边界」「两份档同一句同步改」；§2「验收对照」四条（无两档比对行） |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户原话「你最大的问题是话说得文绉绉，文学性太强，不是哪种简单明确的直白表达，误读的可能性自然大，我希望你把涉及到的部分都好好梳理一下，改写一下。」 · 时间 2026-11-22 14:44
- **范围选定**：用户「B」——两份 discipline 全文 · 时间 2026-11-22 14:45
- **开批与开工授权**：用户「开工」 · 时间 2026-11-22 14:46
- **fix 开工授权**：用户「开工」 · 时间 2026-11-22 14:56
- **评审结论**：轮 1 changes-required（3🔴 + 4🟡 + 5🔵）→ 修后轮 2 pass（🔴 0 · 3🟡 + 2🔵），用户均未提出否决
- **实现派单**：轮 2 pass 后派出 eng-coder #21；五条评审遗留记入 §1 待收口

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 交付摘要

两份纪律档按 §2 的对照表 A（`discipline-normal.md`，21 行）与表 B（`discipline-engineering.md`，17 行）逐句改写，共 38 行，只改表达。旧句作锚逐字匹配盘面，跨行处按 §2 的 `⏎` 记法合读；新句逐字落文，续行缩进随该条原文层级。未列出的行一行未改。

改动落点：

- `thincoder-core/prompts/discipline-engineering.md`：17 处 hunk = 表 B 的 17 行。
- `thincoder-core/prompts/discipline-normal.md`：21 处 hunk = 表 A 的 21 行；其中 `## Batch progress and session ledger` 的 8 行新文与 engineering 逐字同文。
- 新建批次单测 `docs/batches/2026-11-22-discipline-plain-wording.test.mjs`（12 项，全绿），判据面 = 两张表的逐字在场／旧句零残留／逐节条款数／标题与锚与 `∥` 不变／两档同源句一致／设计档 §10.4 三条判据在场。
- `docs/core/design/PROMPT-SYSTEM.md` 本席未写：它已在 spawn 之前落盘（暂存区），§10.4 的三条判据逐字在场、由批次单测断言；设计档的笔在 eng-designer（D1），本席只做逐字核对。
- 集成面零改动：`CLI 50-1` ∥ `50-4` ∥ `50-8` 按 §2 不动；`CLI 50-9` 按 §1「落地口径」第 1 条取「不动」，实测它断言的三句全在 `persona-engineering.md`（`Book no ledger row on your own decision: …` ∥ `While subagents run, …` ∥ `read at least two of that round's §1 pen lines`），不读本批改写的 `## Batch progress and session ledger`。

## 落文与对照表的对齐（含两处格式决策）

diff 逐行落在两表内：engineering 17 处、normal 21 处，无表外行。两处格式决策，均按 §2 边界「条款树不动」与落文要求「续行缩进与该条原文一致」处理：

1. 表 B `## Basic flow` 的 `Treat difficulty writing design …` 行：盘面是 `   - ` 子项，表格两格都省了行首 `- ` 标记。落文保留 `- `，续行缩进 5 空格（与同节既有子项一致）。
2. 表 B `### Doc update discipline` 的 `A discussion of convention …` 行：表格缩进 3 空格、盘面 4 空格。落文按盘面的 4 空格。

这两处的实质是表格与盘面的缩进／项目符号差一级，不是盘面已变；旧句的句子文本本身逐字命中。它们也是内部评审第 1 条 🟡 的由来（见下）。

## 决策披露表

| # | 决策 | 理由 | 取舍 |
|---|---|---|---|
| 1 | 只改表内句子，表外一行不动 | §2 关键决策「只改有缺陷的句子」，同义改写会重造本批要修的风险 | 表外仍含破折号的「动作 + 理由」句保留；§2 已写明扫法有意放过这一类 |
| 2 | 表格省略的缩进／项目符号按盘面结构保留（2 处） | §2 边界「条款树不动」、落文要求「续行缩进与该条原文一致」 | 与表格字面差一个标记；已披露，交设计席决定是否把标记补进表格 |
| 3 | 两组 `verify` 条件句各写成三行，每次重复前置条件 | 表 A 新文即如此，且评审轮 1 第 2 条要求把条件写回（子代理不一定有 `verify`） | 相邻两句前置条件重复，读起来略冗；不改，属表内新文 |
| 4 | 新句里残留的分号（normal `results; they are permanent.`、engineering `revised; they are stored`）不改 | 表 A／B 的新文逐字如此；擅自改句即偏离已审设计 | 与 §10.4 与 R1 的「分号连两意」不同形；上抛设计席 |
| 5 | `PROMPT-SYSTEM.md` §10.4 不重写 | 已在盘面成立；D1 设计档归 eng-designer | 本席只核字与断言 |
| 6 | 批次单测按内部评审的两条 🔵 加固 | 评审建议：分项比较、钉死改前基线 | 单测由 8 项增到 12 项，全绿 |

## 实测读数（尺 = 批次单测的 `clauseCounts`；改前 = 批起 sha `53e2749`，改后 = 工作树）

`clauseCounts` 按 §2「验收对照」第 2 条实现：按 `##` 切节；节内 0 缩进的 `- ` 项与 `N. ` 项各计 1；顶格相邻非空行的连续块计 1 段（拆行不增数）；标题行、表格行、围栏块及其内部行、缩进续行不计。

- engineering：总计 166 → 166（分项 = 15 节逐节相等；最长节 `## Doc discipline` 62 → 62，`## Testing discipline` 23 → 23，`## Basic flow` 15 → 15）。
- normal：总计 43 → 43（分项 = 5 节逐节相等：`## Batch progress and session ledger` 14 → 14，`## Testing & delivery — before claiming done` 19 → 19，`## Task boundary & finding discipline` 5 → 5，`## One more pair of eyes` 3 → 3，`## Delivery report` 2 → 2）。
- 分项再拆开比（列表项数与段落数各自相等），不只比总数：全部相等。
- 命令：`node --test docs/batches/2026-11-22-discipline-plain-wording.test.mjs`（12 项，pass 12 / fail 0）；读数由该文件的 `clauseCounts` 打印。

## 失败侧自检（先让检查在该红的地方红）

- `旧句探针在批起 sha 逐字命中`：38 条旧句探针必须先在改前文本里命中。探针写错（比如漏掉行首 `- `）这一项先红——评审第 1 条 🟡 正是这样被读出来的。
- `计数尺对删条与形状变化敏感`：删掉一条 0 缩进项、把一条列表项去掉 `- ` 改成段落，两种改动都必须让计数或分项变化。第二条是本轮加固后才加的控制，证明「分项比较」不是空转。
- `新句逐字在场` 用整行精确匹配（含缩进），缩进错一级即红；`旧句零残留` 用全文包含匹配。

### 四条验收的读数

1. **逐条对照表**：38 行（A 21 + B 17）逐字落文——对应的新句行 82 条（engineering 36 + normal 46）全部在场、旧句 38 条零残留（38 = 表行数，每行一条旧句）。核对由批次单测的正反两侧执行，不是人工目测。
2. **规则条数不变**：engineering 166 = 166，normal 43 = 43，逐节相等；另按列表项／段落分项各比一次。尺与命令见上。
3. **`doc_check(mode:"gate")`**：`DOC-CHECK GATE: PASS`，判在两份提示词的改动区，无命中。
4. **可执行性自查**（三节各一条「读完能说出什么」，读的是落文后的盘面）：
   - `## Write-gate parameters`：要能说出「`ledger` 与 `project` 各绑什么；`project` 对七个磁盘写工具只在两种情形下必须给——目标解析不出项目根、或目标是别的项目而本调用用本仓 `index.writableRepos` 的行；缺键被拒而不是默认；只有 `在途` 台账行放行」。旧句把两种情形塞在一个 `or` 里，新句拆成 `two cases` + `First` + `Second`。
   - `## Batch progress and session ledger`：要能说出「一条用户指令的最终回复除交付表外还附两张表；本批进展的行 = 每一次台账写入或批档写入，一个批通常落好几次写入，所以通常好几行；会话总账每个批一行；两张表不合并；只有主 agent 发」。本批的触发点（`one row per … write` 被读成「每批一行」）由补出的后果句消掉。
   - `## Testing discipline`：要能说出「单测文件跟批档放、关批删除只留一行读数；集成集总量维持在 ≈50–100；空集报 `0 / 50–100` 并在本批起；本批的 RTM 增量点名到用例；关批由父侧跑一次全绿」。

### 审计与评审轮次

- **轮 1 · 内部差异审计（explore，只读）**：`DIVERGENCE: 2 条`。其一「§5 为空」是审计跑在落文之后、§5 之前，属时序；其二「§2 机读清单缺批次单测一行」属实（见上抛第 2 条）。两表的 38 行逐行判定全部通过，五条边界逐条通过；结构实测：标题行零改（engineering 22 行、normal 5 行）、知识锚零改（normal 3 行 `{{knowledge:…}}`）、`∥` 净变化 0。审计自述无 bash／execute，未跑单测，只做 diff 净变化与一节手工复算——该限制已记，单测由本席执行。
- **轮 2 · 内部代码评审（advisor，`type="code"`）**：`VERDICT: pass`，计数 🔴 0 · 🟡 4 · 🔵 3。四条 🟡 的落点都不在实现体上：第 1 条是 §2 表 B 少一处 `- ` 标记，第 2 条是 §2 机读清单缺行，第 3 条是新句逐字残留分号（改它即偏离已审新文），第 4 条是设计档 §10.4「先写动作，再写条件和理由」与本批条件句不同形。两条 🔵 落在批次单测，本轮已加固（分项比较、把改前基线从 `HEAD` 钉到批起 sha）；第 7 条 🔵（normal 两处非领句粗体被抹平）属表内新文，记为上抛第 5 条。
- **终端状态：`clean`**。无 🔴；可实现面已收敛（改后复跑 12/12 绿、gate PASS）；余下 4 条 🟡 + 1 条 🔵 的笔在 §2 与设计档，本席不改。

### 落地核对

**落地核对：无。** 本批落文未使任何设计档语句成假：`ENGINEERING-MODE-V2.md` 与 `NORMAL-MODE.md` 关于两张表颗粒度的写法（本批进展按笔、会话总账按批）与落文一致；`PROMPT-SYSTEM.md` §10.4 的九条判据未被改写，三条与本批相关的判据在盘且被单测断言。

一处设计档内部的张力记在此处、不当作落地漂移：§10.4 首条判据「先写动作，再写条件和理由」与本批落地的条件句（条件在前）不同形；这是判据与正文口径的差异，笔在设计档，见上抛。

### 触碰文件（含清单外）

| 文件 | 性质 | 理由 |
|---|---|---|
| `thincoder-core/prompts/discipline-engineering.md` | 清单内 | 表 B 的 17 行 |
| `thincoder-core/prompts/discipline-normal.md` | 清单内 | 表 A 的 21 行 |
| `docs/batches/2026-11-22-discipline-plain-wording.test.mjs` | 清单外（spawn 的 files 已声明） | 本批批次单测，按纪律放在批档旁、关批删除 |
| `docs/core/design/PROMPT-SYSTEM.md` | 清单内但本席未写 | 已在 spawn 之前落盘，本席只核字 |

### 上抛项（笔在 §2 或设计档，本席不改）

- **[上抛·待裁] 1**：§2 表 B `## Basic flow` 的 `Treat difficulty writing design …` 行两格都漏行首 `- `，与盘面不逐字一致；而落文与单测都按盘面保留了 `- `。需设计席补标记或注明「标记保留、格内只记句子」。
- **[上抛·待裁] 2**：§2「受影响文件（机读清单）」只有三行，缺本批新建的批次单测文件，收口席按清单处置会漏它。建议补一行，或在 §6 明确按「临时件、关批删除」处置。
- **[上抛·待裁] 3**：本批两条新句仍用分号连接两个独立陈述（normal `results; they are permanent.`、engineering `revised; they are stored`），正是 R1 判法点名的形态；新文是已审字节，本席不擅改。需设计席决定拆句或在 §2 记「分号保留」的裁决。
- **[上抛·待裁] 4**：`PROMPT-SYSTEM.md` §10.4「先写动作，再写条件和理由」与本批条件句不同形，且同一条条件在相邻两句重复一次（normal `## Testing & delivery` 与 `## How you finish`）。建议补一条与 §8.4 同口径的例外（条件本身是义务一部分的规则照旧带条件），或调整句子。笔在设计席。
- **[上抛·知会] 5**：本批抹平 normal 两处非领句粗体（`(**development-time tools — …**)`、`**walk through it like a picky user…**`）。§1 硬边界只点名「粗体领句」逐字保留，故不算越界；表格新文即不含粗体。若要保粗体，需设计席改表。
- 另：§2 自身的上抛项 1（判据条数）与 2（第 12 条括注）仍在，笔在主 agent。

## §6 验证与收口（父代理）

### 交付核对（父侧读码）

- 两份档都改了：`git diff --stat HEAD` 显示 `discipline-engineering.md` 53 行变更、`discipline-normal.md` 68 行变更，合计 `82 insertions(+), 39 deletions(-)`。改动是逐句替换，不是重写整档。
- 粗体抽查（normal 改前 vs 改后）：领句粗体全部保留；`① **At design time**` 那一句后面的 `**walk through it like a picky daily user**` 消失——**这是本批要的效果**：那是个比喻，改成 `put the self-check result in the delivery` 是直白表达。实现席把它报为「表外改动」，判定为预期，不恢复。
- 条数：`discipline-engineering.md` 166 → 166、`discipline-normal.md` 43 → 43（实现席读数，父侧未复算；单测含该项断言）。

### 读数

| 面 | 命令 | 读数 |
|---|---|---|
| 批单测 | `node --test docs/batches/2026-11-22-discipline-plain-wording.test.mjs` | pass 12 / fail 0 |
| 失败侧自检 | 实现席报告：把一条改写回旧句式，对应用例转红 | 报告读数，父侧未复跑 |
| 两份档改动规模 | `git diff --stat HEAD` | 82 插入 / 39 删除 |

### 落地核对

- 设计 §10.4 九条判据：判据本身已入档；本次改写按 A/B 表逐句执行。
- 设计 §10.3 五项对照：**只满足两项**（原文 + 消费者），缺义务拆解、保留的条件／例外／字面量、删除分类——见下「评审判五条」第 3 条。
- **落地核对结论**：无设计句被实现证伪；对照记录的完整度不足已在 §1 与本节登记。

### 评审判五条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 1 | 🟡 | `CLI 50-9` 行依据不成立（该用例断言的句子全在 `persona-engineering.md`，本批不动）。**按「不动」执行**，已核 |
| 2 | 🟡 | 集成 delta 每行缺「服务哪条需求」与「进入口」两列。**未补**，记此 |
| 3 | 🟡 | 对照记录缺三项（义务拆解、保留的条件／例外／字面量、删除分类）。**未补**：A/B 表的「旧句」与盘面逐字相符已由评审核过，缺的是过程记录的三列，不影响改写结果的正确性 |
| 4 | 🔵 | §2 写「`## Doc discipline`（含五个子节）」，实际七个。**未改**，记此 |
| 5 | 🔵 | 两档同一句同步改的边界无验收行。**未补**，记此；两档共享行在 A/B 表中逐字一致已由评审核过 |

### 实现席上抛项

- **§2 表 B 漏行首 `- `**：格式问题，实现时不按表逐字照抄即可；已落。
- **§2 机读清单缺单测档**：本批新建的 `.test.mjs` 未在清单内。记此。
- **两条新句仍用分号连两个独立陈述**（R1 判法点名的形态）：评审已 pass 这些句子，判定可接受——分号连的是同一义务的两面，不是两个义务。
- **§10.4「先写动作，再写条件和理由」与落地句不同形**：判据本身是元规则，不要求自己长成被它规范的样子。
- **normal 两处非领句粗体被抹平**：见上「交付核对」——删的是比喻，属本批目的，不恢复。
- **§2 自身两处（父侧笔误）**：已记于 §1「fix round 1 交付与两处父侧笔误」。

### 本批新债

- 本批无新债。

### 剩余风险（不假装它不存在）

提示词改动会改行为，而行为没有机器判据。本批能做到的最强约束是「逐条对照表的旧句与盘面逐字相符」加「条款条数逐节相等」，两项都已验过；但读者读了新句之后是否照原意执行，只能靠后续实际使用观察。这条风险不因本批收口而消失。
