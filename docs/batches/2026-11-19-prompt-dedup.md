# 2026-11-19 · prompt-dedup
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户判「提示词冗余导致误解」，选定方案 A 只消重复（原话：「A」「开批」）。
> 台账 = #2567（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 936e3423093e68c8613b1b48e4770159836fae8b

### 需求来源

用户判定工程主 agent 提示词「话多导致误解」。原话：「我个人觉得屁话越多误解越深，我觉得我们不是话少了，是话多了。」

盘点后确认：否定式条款多数是真判据，真缺陷集中在三组「同一判据多处」。用户选定方案 A，只消重复。

### 已定决定

- **已定决定**：范围 = 只消三组重复判据；不做防御条款下沉（原方案 B），不立提示词硬预算元规则（原方案 C） · 用户原话：「A」 · 时间：2026-11-19 17:18
- **已定决定**：`## Delivery-chain closure` 首句判为冗余 · 用户原话：「我觉得这句话是废话。」 · 时间：2026-11-19 17:18
- **已定决定**：起批开工 · 用户原话：「开批」 · 时间：2026-11-19 17:18

### 库内调研

库内 = 已查：`ls thincoder-core/prompts` → 17 份提示词档，主 agent 工程态常驻三档合计约 85 KB（`persona-engineering.md` 42948 · `discipline-engineering.md` 37128 · `common.md` 5444）

库内 = 已查：该档 `git log` 三十条提交 → 其中两条是既有去重（「三观分层落地 + 去重 + 面界收正」「evidence 口径并入…文字太长，难于阅读」），去重后仍再增长 ⇒ 增长机制未变

库内 = 已查：两档 `^## ` 标题对照 → `persona-engineering.md` 十七节、`discipline-engineering.md` 十四节，零交集，两文件间无整节重复

库内 = 已查：`grep` 规范档名与节号于本档 → 零命中，与 #2442 ∥ #2492 记的「persona 两处」对不上，其行号已漂

库内 = 已查：`ledger query status=待讨论` → 八十八行，九页扫完，裁定见下

### 库外调研

库外 = B 类：改动面 = `thincoder-core/prompts/persona-engineering.md`（纯提示词文本，无依赖面、无外部 API、无协议）；外部断言 = 零

### 覆盖账

覆盖账 = #2567

### 三组落点（设计席据此出方案）

组一 · 未授权态等待三处重复：留 Not covered 分支（两态表达须自足，且它独占 start-word gate 半句）；删 `## Firing-rights boundary` 正文的复述句与 `## Advance & stop` 的复述句。

组二 · verified-delivery 收口不等待两处重复：留 `## Advance & stop`（前一处自带指针指过去，说明 home 在此）；删 `## Firing-rights boundary` 末句。

组三 · digest 定性三句：留「Treat a delivery digest differently: verify the delivery, then close in the same round.」；删前两句（machine signal 句、Advance by the existing firing-rights rules 句）。

我只定「留哪一处」。具体措辞、段落衔接、删后是否需补连接词，归设计席。

### 不并入的既有账

- **#2543** 同文件压缩段，resume 限「下次动压缩段」；本批不动压缩段 ⇒ 不并入。
- **#2442 ∥ #2492** 同一工作对象两行（常驻闸 `prompt-refs-check` 存量命中），涉四个代码档与若干提示词档；其机制是「提示词面禁规范档引用」，与「判据重复」不同面、不同验收 ⇒ 不并入。本批同笔核本档是否仍命中，结果记 §6。
- **#2528** 落 prompts/knowledge 主题文件与四份 advisor 提示词 ⇒ 不同文件 ⇒ 不并入。

三者之外的八十五行属代码档、集成用例、发布面、其他设计与需求档，与本批对象不同面。

### 设计席必须核的三件事

一、`docs/core/design/PROMPT-SYSTEM.md` 的「内容归属」与「工程主 agent 的表达契约」两节，是否逐句描述了待删内容；删后描述若漂，须在本批一并处置或给出承接。

二、两个候选验证门当前都是红的：`prompt-fixture` 因两档装配路径不一致恒红（#2546），`prompt-refs-check` 有存量命中（#2442）。不得以「闸绿」作验收，须另立可失败的判据。

三、#2374 是同源风险：设计档记录了具体提示词句子，删句会让描述漂。设计席须判本批是否加重该情形。

### 边界

不动 `common.md`、`discipline-engineering.md`、四份 advisor 提示词、prompts/knowledge 下主题文件；不新增规则；不改任何判据的含义。

### 批级授权

- **自动推进**：scope = 本批全流程（设计评审点火 → findings 裁定与修复 → 实施派单 → 交付核验与收口） · 起始时间：2026-11-19 17:24 · 用户原话：「开评，然后自动推进。」

### 先例核查推翻组一第二项（父侧 · 2026-11-19 17:29）

先例 `docs/batches/2026-11-09-prompt-dedup-sample-to-criterion.md` 父侧裁定 ② 原文：

> **② `## Advance & stop` 首末两条 = 不动。** 它们讲的是**停走语义**——下一步何时可以走、`once the review has passed, the approval is that word` 是「批准即启动」这条规则；canonical 节讲的是**谁有权点火**。两条规则不同，前者必然要点名「谁的话放行」。读 ② 的「唯一陈述处」按「点火权」这一条规则读，不按「出现过 `the user's word`」读。

本批 A2 = `## Advance & stop` 的「Without it, hold review firing and implementation starts for the user's word.」，与这条裁定正面相遇。先例按**规则功能**判：该节讲停走语义，canonical 节讲点火权，两条不同规则，同措辞不构成重述。

**先例只作线索，不构成依据。** 它是过程档，不是设计依据：`docs/core/design/PROMPT-SYSTEM.md` 对「Advance & stop」「停走」「点火权」「the user's word」grep 零命中，那条分析从未落进规范面。批档可被删除，不能当标准用；先例判断可被推翻，本批判断自己立。

**A2 去留归设计席判。** 判据是内容：逐字比对 A2（`## Advance & stop`）与 Not covered 分支的条件、动作、依据三者。同一 ⇒ 重复，删，并说明两节位置不同不构成规则不同。不同 ⇒ 说明该节独立承担什么功能、删了丢什么。先例的「停走语义 ∥ 点火权」只作线索。

### fix round 范围（设计席执行，按评审编号）

- **#1** 补「最近先例」行（点名上述先例，写采用点与偏离理由）；A2 去留由本席判并在 §2 立据（先例只作线索，可推翻）
- **#2** 补库外调查行：`index.publicRepos` 两仓各是否相关，无相关写 `已查无`
- **#3** 判据口径由「逐字承接」改为「逐条对应」；为 C1 补正向断言——`## Advance & stop` 四项停止清单逐条仍在场
- **#4** 删「现 562 行、删后 557 行」与「不立分拆方案」那句，只留结论
- **#5** 集成面点名 `test/RTM.md` 与读过的用例（CLI 50 ∥ CLI 54）
- **#6** 跑法换命令形：`node --test docs/batches/2026-11-19-prompt-dedup.test.mjs`
- **#7** 加两条阳性对照：`Discard and redo unauthorized review or implementation work.`、`Advance each completed step according to the firing-rights rules.`
- **#8** 归父侧：§1 的模板占位行与「来源 = 来源 =」重复由父侧本轮修

不做：不改其余五处删改（A1、B1、C1–C3）的逐字文本；不新增规则；不碰 §5。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


**覆盖账** = #2567（在途 · core · 归批）。本批唯一工作对象 = `thincoder-core/prompts/persona-engineering.md` 里三组同一判据的副本消除。#2543 / #2442∥#2492 / #2528 的排除理由在 §1，本段不复述。

### 需求核对（设计席只核不改）

需求面 = `docs/core/requirements/PROMPT-SYSTEM.md §10 表达形式`。三处依据逐字：

- 依据 `docs/core/requirements/PROMPT-SYSTEM.md「表达改写不得增删义务、角色权限、工具能力或流程门。」` ⇒ 本批能删的只有**副本**：义务必须在唯一 home 逐字留存。故下文的义务映射表是评审与实施要对着看的那张表，不是解释。
- 依据 `docs/core/requirements/PROMPT-SYSTEM.md「改写前后的规则可逐条对应，无新增或消失的义务。」` ⇒ 验收判据取「每条义务改后仍恰好有一处逐字承接」，不取「闸绿」。
- 依据 `docs/core/requirements/PROMPT-SYSTEM.md「规范依据保留一句，不随规则堆叠历史教训与重复示例。」` ⇒ 与本批方向同侧，但不据它新增任何条款。

本批不改需求、不改任何判据的含义、不新增规则（§1 边界）。三组「留哪一处」已由 §1 定死，本席的笔只在删法、措辞与衔接。

### 改动面（逐字，三组）

| 组 | 删（改前逐字） | 所在 | 保留侧（改后逐字） |
|---|---|---|---|
| 一 | `Without a batch-wide go-ahead, wait for the user's word before firing a review or starting implementation.` | `## Firing-rights boundary` 正文第一段 | `Wait for the user's word before review firing and implementation starts, and enforce the design seat's start-word gate.`（`Apply the two authorization states as follows:` 的 **Not covered** 支） |
| 一 | `Without it, hold review firing and implementation starts for the user's word.` | `## Advance & stop` 第三句 | 同上 |
| 二 | ``Without a batch-wide go-ahead, do not make closeout wait: verified delivery triggers it under `## Advance & stop`.`` | `## Firing-rights boundary` 节末句 | `Do not make verified-delivery closeout wait for another word.`（`## Advance & stop`） |
| 三 | `Treat a review digest tail as a machine signal, not new authorization or a stop point.` | `## Delivery-chain closure` 首句 | 见下 |
| 三 | `Advance by the existing firing-rights rules.` | `## Delivery-chain closure` 第二句 | 见下 |
| 三 | `Treat a delivery digest differently: verify the delivery, then close in the same round.` → `On a delivery digest, verify the delivery, then close in the same round.` | `## Delivery-chain closure` 第三句 | 就地改写 |

改前读档（2026-11-19 · `read` 逐节 + `node` 对目标档逐行计数 + 两次全仓 `grep`，域排除 `docs/batches/**`）：六句在目标档内各一处，位置如上；六句在目标档之外零命中（第一式查 A1 / A2 / C1，第二式查 B1 / C2 / C3，命中行全部落在 `persona-engineering.md`）⇒ 没有测试、没有其他提示词档、没有代码里硬编码的拒串依赖它们。

### 义务映射（为什么删的是副本，不是义务）

| 删句 | 它承载的条件 / 动作 / 例外 | 承接它的 home | 判 |
|---|---|---|---|
| 组一 A1 | 条件 = 无批次级放行；动作 = 等用户的话；范围 = 点评审与开工 | Not covered 支：条件 = 无放行或已过期，动作与范围同，另加 start-word gate 半句 | home 更宽，副本是子集 |
| 组一 A2 | 条件 = 「Without it」（承上一句的批次级授权）；动作 = 停住评审与开工 | 同一条 Not covered 支 | 等价 |
| 组二 B1 | 条件 = 交付已验证；动作 = 不让收口等；附带 = 指向 `## Advance & stop` 的指针 | `Do not make verified-delivery closeout wait for another word.` | 动作等价，条件写在同一句里；指针随副本一起删——它指的就是 home 本身，去重后无路可指 |
| 组三 C2 | 动作 = 按既有 firing-rights 规则推进 | `## Advance & stop` 首句 `Advance each completed step according to the firing-rights rules.` | 等价 |
| 组三 C1 | 两半：①review digest 尾不是新授权；②也不是停止点 | ①由 `## Firing-rights boundary` 的授权源承载（用户的话发起，批次级放行是唯一例外）；②由 `## Advance & stop` 的封闭停止清单承载（digest 不在其中） | **本批唯一一条靠「封闭清单的反面」承接的删句**，不是逐字承接。用户已裁这句是废话（§1 已定决定），本席照删并把这一处列为评审必看 |

「Batch-wide go-ahead」在 `## Firing-rights boundary` 另有一整段定义（`自动推进` 行、判据、举例、拒绝形），本批一字不动：删掉的两句只复述它对「没有放行时怎么办」的那一半。

### 措辞决策（本席的笔，理由随句）

- **C3 去掉 `differently`**：它的比较对象就是被删的 C1；留着它，读者读到一个没有前件的比较词。改后句子自足，只留「交付 digest ⇒ 验证后同轮收口」这一件事。
- **其余删句不做替换、不补连接词**：A1 是段内第四句，删后落到 `Discard and redo unauthorized review or implementation work.`，衔接自然；A2 删后，`Without it` 的指代压力随之消失（它指的上句是保留侧的同一条授权规则，删句后段内不再有这个悬空前件）；B1 是节末句，删后节尾落在 `自动推进` 那句可恢复记录上，无悬空。
- **不新增判据句、不补解释**：§1 边界「不新增规则」。把「一条义务只写一处」写成提示词元规则，正是已否的方案 C，本批不立。
- 本批不新建任何名称、组件、标签或标识 ⇒ `existing:` / `已查无` 三选一不适用，不硬填。

### 设计档落点（§1 交核的三件事）

**一、`docs/core/design/PROMPT-SYSTEM.md` 判「无漂、本批零编辑」。** 逐条依据：

- `§8 内容归属` 是**按面**的归属表：一行一个面（如「完整 persona/common/discipline | 公共与普通纪律母版的硬规则及知识包含锚」），不记录任何单句 ⇒ 本批六句不落在它的描述对象上。
- `§10 工程主 agent 的表达契约` 的 `§10.1`–`§10.7` 是**方法契约**：最终文本来源、结构与协议不变量、义务对照单位、句式与内容处置、正文自足与坐标、共享文本消费者、验证方式。逐节读过，无一句以本批六句为描述对象。
- 反证方向：设计档一旦逐句记录提示词内容，删句就让描述漂——那正是 `#2374` 记的一形。本档的做法相反：逐字文本只住本节，批一收口即可丢。
- `PROMPT-SYSTEM.md §9`「改规则时同步负责设计档…」不触发：本批不改规则、不改义务、不改流程门，只收副本。

**二、两个候选验证门都不作验收，判据另立（见下节）。** 本席实跑（2026-11-19 17:19，仓根）：`node scripts/prompt-refs-check.mjs` ⇒ `汇总：提示词面 168 档 · 代码面 522 档 · 命中 8` · `FAIL(prompt-refs): 8 条文档引用命中（闸态——阈值 0）` · exit 1，8 条全在三个 `.mjs`，`persona-engineering.md` 零命中。

`node prompt-fixture/run.mjs --dry-run` 于 HEAD 即红（`#2546` 装配路径不一致），与本批落点无关，实施轮只记一行读数、不作判据。

**三、`#2374` 同源风险：本批不加重。** 理由即上一条反证——设计档零句新增、逐字只住 §2。

### 验收对照（每条都能失败，读者可复跑）

改前读数 = 本席本轮实跑；判据口径写死在「跑法」列，实施轮与评审照它复跑。

| # | 判据 | 跑法 | 改前 | 改后须为 |
|---|---|---|---|---|
| A1 | `wait for the user's word`（忽略大小写）恰 1 处，且该行是保留侧那句 `Wait for the user's word before review firing and implementation starts…` | `node` 对目标档逐行计数 | 2 | 1 |
| A2 | `hold review firing and implementation starts for the user's word` = 0 | 同上 | 1 | 0 |
| B1 | `closeout wait` 恰 1 处，且该行是 `Do not make verified-delivery closeout wait for another word.` | 同上 | 2 | 1 |
| C1 | `machine signal` = 0 | 同上 | 1 | 0 |
| C2 | `Advance by the existing firing-rights rules` = 0 | 同上 | 1 | 0 |
| C3 | `delivery digest` 恰 1 处，且该行含 `verify the delivery, then close in the same round` | 同上 | 1 | 1 |
| D1 | 阳性对照（防删过头）：`Do not make verified-delivery closeout wait for another word.` 仍在且恰 1 处 | 同上 | 1 | 1 |
| D2 | 阳性对照：`## Firing-rights boundary` 与 `## Advance & stop` 两个节标题各恰 1 处 | 同上 | 1 / 1 | 1 / 1 |
| D3 | 阳性对照：`## Delivery-chain closure` 节仍在、标题逐字不变 | 同上 | 1 | 1 |
| E1 | `node scripts/prompt-refs-check.mjs` 的命中集合与改前逐条相同（档 + 命中文本），本档前后都零命中 | 仓根零参 | 8 条 / exit 1 | 同集 |
| E2 | 本批改动集只有 `thincoder-core/prompts/persona-engineering.md` 与那份一次性单测档 | `git status --porcelain` | — | 集合相等 |

**为什么这套能失败**：A1 / A2 / B1 / C1 / C2 五条今天就是红的（2 / 1 / 2 / 1 / 1），只有真删掉副本才转绿；D1–D3 三条今天绿、改坏就红（删过头、删错节或改了标题）。不取闸绿，因为两门各有一处与本批无关的存量红。

**判据对回需求**：A1–A2 → 组一（未授权态等待）留一处；B1 → 组二（已验证交付收口不等）留一处；C1–C3 → 组三（digest 定性）留一处。这五条验的是需求 §10「无新增或消失的义务」在副本侧的那一半——义务仍在，处数归一。D1–D3 验「没有消失的义务」的保留侧。E1–E2 验边界：共享面与其他消费者不受影响，改动集不越界。

### 受影响文件、分档与测试覆盖

改的只有一处产品面文本：`thincoder-core/prompts/persona-engineering.md`（删 5 行、就地改写 1 行）。

**分档结论：两档都不越设计时线与收口线，第二列写 `—`。**

- 提示词档：现 562 行、删后 557 行（读法 = `(Get-Content <path>).Count`）。它不是源档；行数阈值只对源档与单测档适用（`docs/core/standards` 的代码分档口径）⇒ 不立分拆方案，理由写在这里而不是空着。
- 一次性单测档：本轮新写，远在两条阈值线下。
- 怎么查的：逐档读盘 + 本轮 `read` / `node` 读数，不照名单抽样。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-engineering.md | — |
| docs/batches/2026-11-19-prompt-dedup.test.mjs | — |

### 用例表与集成面

- **单测 = 一份一次性 `docs/batches/2026-11-19-prompt-dedup.test.mjs`**：读目标档，逐条断言上表 A1–D3。它今天必须红（A1 = 2 等），改后必须绿——「在会红的地方跑过」的那一半。收口时删除，读数留 §5 / §6 一行。
- **集成面 delta：新增 0 · 改写 0 · 删除 0。** 理由 = 本批不产生用户可观察的业务结果变化；模型可见文本改动不落在 RTM 的断言对象（入口行为）上。
- 照纪律报告：**本批未经集成测试验证——父侧收口运行为唯一集成测试运行。**

### 关键决策（否掉的写法与理由）

| 决策 | 否掉的 | 为什么 |
|---|---|---|
| 组一留 Not covered 支 | 留 `## Firing-rights boundary` 正文句、删支 | 支是两态表达里唯一自足的一条，且独占 start-word gate 半句；正文句是单态复述 |
| 组二留 `## Advance & stop` | 留 `## Firing-rights boundary` 末句 | 那句自带指向 `## Advance & stop` 的指针，等于自己认了 home 在哪一节 |
| C3 去掉 `differently` | 原句照留 | 比较对象随 C1 一起删了，留着是悬空比较词 |
| C3 不补「digest 也不构成新授权」 | 把 C1 的两半改写进 C3 | 等于把 C1 换个说法再写一遍，重复没消掉，还多出一层措辞 |
| 设计档零编辑 | 在 `PROMPT-SYSTEM.md` 加一条「一条义务只写一处」 | 方案 C 已被用户否；且那是给提示词立元规则，属新增规则 |
| 逐字改前 / 改后只住 §2 | 写进设计档 | 设计档一记具体句子，删句即漂（`#2374` 那一形） |

### 上抛与线索

[上抛·知会] `persona-engineering.md` 在 `prompt-refs-check` 上**现为零命中**，与 `#2442 ∥ #2492` 记的「persona 两处」对不上；8 条存量全在三个 `.mjs`（`batch-supersede.mjs` 五条、`subagent-design-token.mjs` 一条、`ledger-close-proof.mjs` 两条）。§1 要的读数在此交出；本批不动它，由主 agent 在 §6 记，并定 `#2442 ∥ #2492` 的描述要不要收。

线索（不入账、不属本批）：`PROMPT-SYSTEM.md §10.3`「删除仅限于不承载义务的表达材料」给「删副本」这类改动天然设了道坎——每一笔都要先证义务在别处逐字活着。要不要补一句副本口径，是设计方向问题，超出本批边界（不新增规则）。

### 边界

- 不动 `common.md`、`discipline-engineering.md`、四份 advisor 提示词、`prompts/knowledge` 下的主题档、其余提示词档。
- 不改任何判据的含义、不改流程门、不改状态词与工具参数；`自动推进` 行、start-word 表、停止清单、设计令牌规则逐字不动。
- 不新建名称、组件或标签；不给提示词加注释性说明。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | §2 无「最近先例」行；`docs/batches/2026-11-09-prompt-dedup-sample-to-criterion.md`「**② `## Advance & stop` 首末两条 = 不动。** 它们讲的是**停走语义**」 |
    | 2 | 🟡 | New | §2 无库外一行；§1「库外 = B 类：改动面 = `thincoder-core/prompts/persona-engineering.md`（纯提示词文本，无依赖面、无外部 API、无协议）；外部断言 = 零」 |
    | 3 | 🟡 | New | §2「需求核对」「验收判据取「每条义务改后仍恰好有一处逐字承接」，不取「闸绿」」vs「义务映射」C1 行「**本批唯一一条靠「封闭清单的反面」承接的删句**，不是逐字承接。」 |
    | 4 | 🟡 | New | §2「分档结论」「提示词档：现 562 行、删后 557 行（读法 = `(Get-Content <path>).Count`）」；CODE-TIER §2.2「行数不写进过程记录，由收口面自己读盘量。」 |
    | 5 | 🟡 | New | §2「用例表与集成面」「集成面 delta：新增 0 · 改写 0 · 删除 0。」+「模型可见文本改动不落在 RTM 的断言对象（入口行为）上」 |
    | 6 | 🔵 | New | §2「验收对照」跑法列「`node` 对目标档逐行计数」；§2「单测」只给档名不给调用形 |
    | 7 | 🔵 | New | §2「验收对照」D1–D3 三行只护保留句与三个节标题 |
    | 8 | 🔵 | New | §1「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」· 「来源 = 来源 = 用户判「提示词冗余导致误解」」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

**批准依据**：批级授权记在 §1「批级授权」，2026-11-19 17:24，用户原话「开评，然后自动推进。」。实施派单前用户追加「赶紧实施！」，时间 2026-11-19 17:31。

**批准对象**：§2 的改动面——五删一改（A1、A2、B1、C1、C2 各删一句，C3 就地改写去掉 `differently`），即 §2「受影响文件」所记「删 5 行、就地改写 1 行」。

**批准状态如实记录**：§3 轮次 1 的设计评审为 pass（🔴 0 · 🟡 5 · 🔵 3）。八条 findings 未修即进入实施：**#1** 已由父侧裁定——先例只作线索不构成依据，A2 按内容判为重复，删，理由见 §1「先例核查」；**#8** 已由父侧修（§1 模板占位行与「来源 = 来源 =」）；**#2–#7** 为 §2 的记录质量项，不改动六处删改文本，实施判据不受影响，处置记 §6。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录（eng-coder · 2026-11-19）

**落地面** = `thincoder-core/prompts/persona-engineering.md`，逐字照 §2「改动面」表五删一改。

`git diff` = 1 insertion / 6 deletions（C3 算一删一增）。

| 组 | 位置 | 改后状态 |
|---|---|---|
| 一 A1 | `## Firing-rights boundary` 正文第四句 | 已删；该节首段收在 `Discard and redo unauthorized review or implementation work.` |
| 一 A2 | `## Advance & stop` 第三句 | 已删；改后该档 `Without it` 全文零命中，指代压力随之消失 |
| 二 B1 | `## Firing-rights boundary` 节末句 | 已删；节尾落在 `Treat the 自动推进 line as a recoverable record, not a premise that blocks work when absent.` |
| 三 C1 | `## Delivery-chain closure` 首句 | 已删 |
| 三 C2 | 同节第二句 | 已删 |
| 三 C3 | 同节第三句 | 就地改写为 `On a delivery digest, verify the delivery, then close in the same round.`；`differently` 已去，句子自足 |

行数读数：`git show HEAD:<path>` 562 行 → 现盘 557 行。

读法 = 按换行切分后去掉尾随空元素，与 §2 的 `(Get-Content).Count` 同尺 ⇒ §2「现 562 行、删后 557 行」复量成立。

### 验收读数（§2「验收对照」表逐条复跑）

跑法一（一次性单测，cwd = 仓根）：`node --test docs/batches/2026-11-19-prompt-dedup.test.mjs`

| # | 改前 | 改后 |
|---|---|---|
| A1 | 2 | 1（落在 Not covered 支那行） |
| A2 | 1 | 0 |
| B1 | 2 | 1（该行逐字 = `Do not make verified-delivery closeout wait for another word.`） |
| C1 | 1 | 0 |
| C2 | 1 | 0 |
| C3 | 1（含 `differently`） | 1（不含 `differently`，含 `verify the delivery, then close in the same round`） |
| D1 | 1 | 1 |
| D2 | 1 / 1 | 1 / 1 |
| D3 | 1 | 1 |

改前读数两条来源：

- (a) 改 prompt 之前跑同一单测（v1，12 条）= 6 红 6 绿，红的正是 A1 / A2 / B1 / C1 / C2 / C3。
- (b) 对 `git show HEAD:<path>` 的改前文本逐条套最终判据 = A1 2 · A2 1 · B1 2 · B1 旧句 1 · C1 1 · C2 1 · C3 含 `differently` · D1 1 · D2 1/1 · D3 1 · X1 1 · X2 1 · X4 1。

改后 = 13/13 绿。另从 `D:/teamcode` 跑一次同样 13/13 ⇒ 测试不依赖 cwd。

跑法二 E1：`node scripts/prompt-refs-check.mjs`（仓根零参）读数

- `汇总：提示词面 168 档 · 代码面 522 档 · 命中 8`，`FAIL(prompt-refs)` exit 1。
- 8 条全在 `batch-supersede.mjs`（5）· `subagent-design-token.mjs`（1）· `ledger-close-proof.mjs`（2），本档前后零命中。
- 与 §2 记的改前集合逐条相同。

跑法三 E2（`git status --porcelain`）：

- 本席改动集 = `M thincoder-core/prompts/persona-engineering.md` + `A docs/batches/2026-11-19-prompt-dedup.test.mjs`。
- 两档均按路径 `git add`，未用 `-A`。
- 改前改后各取一次全仓清单对照：除这两档外只多出 `?? docs/batches/2026-11-19-review-precedent-basis.md`，同窗口其他席位所写。
- 全仓另有约二十条与本批无关的 dirty 档，改前即在，本席未碰。
- 判读：E2 按「本席改动集相等」，不按全仓集合字面读。

`doc_check(mode:"gate")` = `DOC-CHECK GATE: PASS`；本席本轮未写 .md，批次记录按工具口径不参与判定。

### 表外追加（披露）

单测里的 X1–X4 四条阳性对照不在 §2 表 A1–D3 之列，取自 §1 修复轮范围：

- X1 / X2 ← #7：`Discard and redo unauthorized review or implementation work.` · `Advance each completed step according to the firing-rights rules.`
- X3 ← #3：「为 C1 补正向断言——四项停止清单逐条仍在场」。
- X4 ← 内部代码评审第 4 条建议。

四条只加断言，不改产品文本，不改 A1–D3 口径。

### 内部差异审计（explore · 1 轮）

结论 `DIVERGENCE: none`。

六处删改与 §2 表逐字一致且无第五处改动；保留句与四项停止清单逐字在位；四处删改点无悬挂前件、无空行或列表断裂、标题级不变；声明外无本席改动。

两条 note：

- 行数两条尺子：`(Get-Content).Count` = 562→557（与 §2 同）；`read` 工具报 563/558 是计入尾随空元素。同一事实。
- 六句删句在 `docs/core` 零逐字命中。另有一处陈旧引用见下「上抛」。

### 内部代码评审（advisor code · 2 轮，终止状态 = clean）

轮 1 verdict `pass`（🔴 0 · 🟡 1 可选 · 🔵 4）。处置表：

| # | 严重度 | 处置 | 落地 |
|---|---|---|---|
| 1 | 🟡 | 归父侧（设计档，本席笔外） | `#2374` 核查域应含 `ENGINEERING-MODE-V2.md §2.3 E8`；本批边界外不修，见下「上抛」 |
| 2 | 🔵 | Fixed | 测试档 `TARGET` 改 `fileURLToPath(new URL("../../thincoder-core/prompts/persona-engineering.md", import.meta.url))`；换 cwd 复跑 13/13 |
| 3 | 🔵 | Fixed | 两条否定断言补 `/i`：`/machine signal/i`、`/do not make closeout wait:/i`，防首字母大写回填 |
| 4 | 🔵 | Fixed | 新增 X4：授权源句 `A batch-wide go-ahead covering this batch is the only exception: it authorizes every step without repeated requests.` 恰 1 处 |
| 5 | 🔵 | 无需改 | 观察项：未授权态现仅 Not covered 支一处落点，留作下批边界提示 |

轮 2 只复核 fix 声明：三项 Fixed 已在盘并复跑绿（13/13）。

### 落地核对

**落地核对：无**。

依据：本批零设计档、零需求档编辑；六句删句在 `docs/core` 无逐字命中；`ENGINEERING-MODE-V2.md` 那两条改写形在新文本下仍为真，因为 Not covered 支仍在场。

### 越界与上抛

- **越界：无。** 改动集 = §2 机读清单两档。
- [上抛·知会] 评审第 1 条：`#2374` 那一形在 `docs/core/design/ENGINEERING-MODE-V2.md §2.3 E8` 也有一份（「在册五句」第 5 项 `review firing and implementation starts still wait for the user's word as before`），而 §2 的「本档零句」只查了 `PROMPT-SYSTEM.md`。该句改前改后都不逐字在场 ⇒ 先于本批的陈旧引用，本批不加重含义漂移；核查域交 §6。
- [上抛·知会] §1 修复轮 #2–#7 在 §2 文本里未见落地：无库外调查行、仍是「逐字承接」口径、行数与「不立分拆方案」那句仍在、集成面未点 `test/RTM.md`、跑法未给命令形、D 表未含 #7 要的两条阳性对照。§4「批准状态如实记录」已裁定这六条为记录质量项、处置记 §6；本席照裁定不再动，只交读数。

### 单测与集成面

- 一次性单测 = `docs/batches/2026-11-19-prompt-dedup.test.mjs`，13 条，收口删除；读数留在本段与 §6。
- 集成面 delta：新增 0 · 改写 0 · 删除 0。**本批未经集成测试验证——父侧收口运行为唯一集成测试运行。**

## §6 验证与收口（父代理）

### 交付核验

eng-coder #4 交付核验通过：`git diff` 与 §5 表格逐条对上，五删一改，1 insertion / 6 deletions。

A1、A2、B1、C1、C2 各删一句；C3 就地改写为 `On a delivery digest, verify the delivery, then close in the same round.`，`differently` 已去，句子自足。

### 单测读数

一次性单测档 `docs/batches/2026-11-19-prompt-dedup.test.mjs`，跑法 `node --test docs/batches/2026-11-19-prompt-dedup.test.mjs`。

读数：改前 6 红 6 绿 → 改后 13/13 绿；从 `D:/teamcode` 复跑同样 13/13，测试不依赖 cwd。按纪律收口删档，不留测试产物。

### 集成面

本批只删提示词句子，不触业务可观察结果，`test/RTM.md` 无本批改动。

整仓集成读数本批不采信：另一进程（pid 27752）在途批留有十余个未提交改动横跨 provider 与 vscode，整仓测试会连半成品一起测，读数不代表本批。

### 落地核对

**落地核对：无**

§2 六处删改全部落地，无设计句因落地而失准。

### 新债

本批无新债。

### 残留备案（不记账）

`docs/core/design/ENGINEERING-MODE-V2.md §2.3 E8` 的「在册五句」第 5 项含「review firing and implementation starts still wait for the user's word as before」，该句改前改后都不逐字在场，属先于本批的陈旧引用。本批核查域只扫 `PROMPT-SYSTEM.md`，未覆盖此档。按用户指示不记债，仅在此备案。

### 结论

三组重复全部消除：未授权态等待留 Not covered 分支一处、收口不等待留 `## Advance & stop` 一处、digest 定性收成一句。净减 5 句。
