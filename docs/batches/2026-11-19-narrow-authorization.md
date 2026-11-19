# 2026-11-19 · narrow-authorization
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 对话：模型判断力不足以把握方向，要求降低授权、收窄读取面，不新增限制而清除过大的授权。
> 台账 = #2570（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 5ee32c7456e7acfd7315a7457a2d54db7890b927
本批条目 = 清除提示词里的过大授权（读取面、判断权、流程分级口子），不新增限制。关键判据 = 一条三观有没有另一半、授权有没有域。授权口径 = 用户逐轮「继续」。

### 用户原话

- 「模型的判断力目前还不足以把握方向，所以我们应该往回收窄一些，我的想法是用降低授权的方式。」
- 「流程档位和硬边界已经不少了，现在还不需要增加。」
- 「先不让他看那么多，专心集中精力在任务上。」
- 「我们的主要工作不是加限制，而是清除过大的授权。」
- 「开批，让设计器再仔细盘查一下，清理彻底一点。」

### 已定决定

- **已定决定**：清除过大的授权，不新增限制条款。 · 用户原话：「我们的主要工作不是加限制，而是清除过大的授权。」 · 时间：2026-11-19 20:35
- **已定决定**：收窄读取面是首要目标。 · 用户原话：「先不让他看那么多，专心集中精力在任务上。」 · 时间：2026-11-19 20:35
- **已定决定**：不增加流程档位与硬边界。 · 用户原话：「流程档位和硬边界已经不少了，现在还不需要增加。」 · 时间：2026-11-19 20:35

### 库内调研

`库内 = 已查：`

- `doc_search` 查「提示词授权范围 读取限制 探索预算 任务边界」→ 命中两条收窄先例：`docs/core/requirements/ADVISOR-CONVERGENCE.md` §7「不每轮全量重扫」「不做 basename 全局扫描」；`docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` 2.16「范围外猜测不入账」。
- `grep` 查 `unrestricted reading|Fix non-compliant residue|sweep domain|Task boundary|探索预算|exploration budget` 于 `docs/` → 零命中。

零命中的含义：本批待改的五处提示词条款，在需求档与设计档中没有对应语义。按 `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-PROMPT-PIPELINE.md` ①「规则语义先进入负责的机制文档，再由有写权的实现者修改对应提示词」，本批要先在机制文档建立语义，再改提示词。

### 父侧已读盘的条款

装配面：slot 1 `persona-engineering.md`；slot 2 `common.md`，含十个 `{{knowledge:*}}` 展开；slot 3 `discipline-engineering.md`。

待清，过大授权：

| 位置 | 原文 |
|---|---|
| `discipline-engineering.md` 第 11 条末句 | `This clause does not restrict reading declared sources.` |
| 同档 第 13 条首句 | `Restrict writes by self-containment but allow unrestricted reading.` |
| 同档 `Rules & exceptions` 第 2 条 | `Fix non-compliant residue whenever touching a document, while preserving its valid historical semantics.` |
| 同档 D11 | `sweep its requirement, design, prompt, tool description, literal sentence, enumeration and code symbol together` |
| 同档 D14 | `sweep its name in the same change` / `Close only when measured hits equal the predeclared count` |

该留，被上述压住的收窄条款：

| 位置 | 原文 |
|---|---|
| 同档 `Task boundary & finding discipline` | `Stay within the task book or brief, including its files and acceptance criteria.` / `Put out-of-scope observations only in a separate Leads list.` / `Do not treat them as findings, book them, act on them or escalate them as defects.` |
| 同档 D13 | `do not launch a full sweep` |
| 同档 `Rules & exceptions` 第 4 条末句 | `Never book out-of-scope suspicions.` |
| 同档 第 13 条子句 | `Keep nonblocking source gaps or noise under Leads.` |

### 设计要求

1. 盘查三份装配文件与十个 knowledge 展开全文，找出全部「过大授权」条款，不止父侧列出的五处。用户要求「清理彻底一点」。
2. 区分授权与收窄：只清授权，不动治烂尾的条款。父侧判定该留的是「当轮修」「主动报告」「对整批负责」三条，加 D13 禁全扫与 `Task boundary & finding discipline` 的 Leads 规则。
3. 每条给出：现文逐字、改后逐字、所属机制文档的语义落点。
4. 提示词属 product face，本批只出设计与语义落点，不写提示词。

### 库外

`库外 = B 类：改动面 = thincoder-core/prompts 下三档与十份 knowledge 展开；外部断言 = 零`

### 微批通道删除裁定（父侧 · 2026-11-19 20:44）

- **已定决定**：删除 `persona-engineering.md` 整套微批通道，不留残句。 · 用户原话：「微批通道早就要清理，别留着了，这是以前没清理干净的地方。」 · 时间：2026-11-19 20:44

待删全文位于 `## Ledger (requirement pool / tech todos) — batching & lifecycle` 节内、第 4 条之后，是一整块独立段落：

- 起句 `Declare a micro-batch with evidence and exactly one review only when all four criteria hold:`
- 四条判据：无业务可观察结果变化、改动面不超过 2 文件、每条点名可失败的读数、无语义面变化
- `A micro-batch reduces only §2 thickness, review rounds and integration delta.`
- `Keep ledger row, batch record, write gate, doc gate and unit tests unchanged.`
- 收尾 `At closeout, if actual §5 files are not a subset of §2's list, record 越界 in §6 and do not close as a micro-batch.`

删除后该节只余批量登记需求点四条，第 4 条直接接「Require every write call to name its served ledger row and target project.」

这是退役一个机制，扫它的名字在范围内：`micro-batch`、`micro batch`、`微批` 在 `thincoder-core/prompts/**` 与 `docs/**` 的其余引用须逐一处置，并判该机制在设计档有无语义落点。

### 评审 #2 两条 🔴 的修法裁定（父侧 · 2026-11-19 20:56）

**#1 第 13 条的无域读命令**

- 现文：`Check declared sources before designing or implementing and add blocking missing sources as in-scope work.`
- 冲突：与甲2 改后文 `Read a sibling repository at the coordinates the task names, not as a default survey surface.` 在同一节互相取消
- 问题：把「缺失源」自动升为范围内工作，本身就是扩面授权，也是用户首要目标在提示词面未落地的缺口
- 修法：给它同一域，只在任务书点名的坐标上称源；缺失源报为 Lead，不自动入范围

**#2 D11 标题残留 every layer**

- 现文：甲7 只处置破折号后的子句，`**D11 a rule changes in every layer the same round**` 标题原样保留
- 冲突：`docs/core/design/DOC-DISCIPLINE.md` 的 D11 已写「不由这条规则自己扩成全仓每一层」
- 修法：标题与子句同域，两份载体字面一致

两条 🔴 未修毕不得进实施轮。

### normal 面纳入本批（父侧 · 2026-11-19 21:03）

- **已定决定**：`knowledge/normal-coding-workflow.md` 的读取无界授权纳入本批，宁可再开一轮评审也不把它分出去。 · 用户原话：「我宁可才开一轮评审」 · 时间：2026-11-19 21:03

父侧已读盘该档 `### Docs self-contained` 节（本仓特有：此档由 `discipline-normal.md` 的 `{{knowledge:normal-coding-workflow}}` 展开，落普通模式装配面）。三处同一机制：

| 位置 | 现文 | 处置 |
|---|---|---|
| `Docs self-contained` 第 3 条首二句 | `**Self-containment governs writes; reading is unrestricted**` / `**Reading has no boundary**: anything you can reach may be read, in this repo or outside it.` | 与本批甲类同域收窄 |
| 同节第 3 条中句 | `**Check the declared sources before starting work**; **missing sources that block this work ⇒ top up the list as you go** (a light action — in-scope work).` | 与本批甲10、乙1 同域 |
| 同节第 3 条末句 | `Missing sources ∥ noise seen in passing that do not block the current task = out of scope — not recorded, not acted on; **reading ≠ writing**.` | 已是收窄形，按「该留」处置 |

设计要求：

1. 本档与工程面同域处理，乙1 的读域定义在此同步，改后须与 §2 已写的 `PROMPT-SYSTEM.md §8.1` 表述一致。
2. `Docs self-contained` 第 3 条末句已含 Leads 形与 `reading ≠ writing`，不要重写它，只保证首二句收窄后不与它冲突。
3. 本档在已收口的 #2568 机读清单里出现过，改动时如实披露归属，不另立机制。

### 评审轮 4 两条待裁的裁定（父侧 · 2026-11-19 21:54）

**5-1 丙3 的改法：准改丙3，不改丙2。**

- 理由：甲10／甲11 与 `CROSS-REPO-WRITE.md` §1 第二段已把「缺失源报 Lead、不并入范围」定为唯一出路，工程面已按此落字
- 改丙2 要把三处工程面连同设计档一起改回「不记录」，与收窄读面方向相反
- 与 §1 设计要求 2 的关系：该要求指「不要重写丙3 的收窄形」，而这次改的是它与其他条款冲突的那半句，主缩紧方向未变，属满足而非违反

**甲14 与丙5 收在本批。**

- 甲14 处置 `persona-engineering.md` 的 `Include relevant public-source coordinates in design-round dispatches`，是 §5 已披露的未盘查项，本身就是读取面授权
- 丙5 补普通面缺甲13 的出路句，同一机制两面必须同域，不收即「一处宽一处紧」
- 两条都在本批机制内，不是新范围

### 评审轮 5 的 🔴 裁定（父侧 · 2026-11-19 22:18）

- **已定决定**：给 `discipline-normal.md` 的 `Task boundary & finding discipline` 补 Leads 出口，与工程面同形；丙3 不改回。 · 用户原话：「继续」 · 时间：2026-11-19 22:18

依据：

- 现文 `**Out-of-scope items are not recorded**: anything seen outside that scope … ⇒ not written into the report, not booked to the ledger, not reported upward, not acted on.` 枚举里的 `inconsistencies noticed in passing` 与丙3 的 `noise seen in passing` 是同一类对象、相反处置
- `knowledge/normal-coding-workflow.md` 由 `discipline-normal.md` 首行内联，两条落在同一份装配文本里，隔数行即互相取消
- 回退丙3 要同步甲10、甲11、丙2 与 `CROSS-REPO-WRITE.md §1` 一并改回「不记录」，代价更大且与收窄读面反向

范围扩大声明：`discipline-normal.md` 不在 §1 原有改动面内，本裁定把它纳入本批。同轮一并处置评审 🟡#2–#5 与 🔵#1。

### 裁定纠正：不扩范围到 discipline-normal.md（父侧 · 2026-11-19 22:20）

上一条「给 `discipline-normal.md` 补 Leads 出口」的裁定**作废**。读该档第 7–13 行全文后确认判断有误：

- 第 9 行 `**Out-of-scope items are not recorded**` 自带 Why：`one glance cannot tell real from not, and what gets written down is only a "suspicion"; once it enters the todo list it is treated as a fact.`
- 普通面的不记录是有意设计，不是缺陷，不该被 Leads 形覆盖
- 真正冲突只有丙3 的 `noise seen in passing`，与第 9 行枚举的 `inconsistencies noticed in passing` 属同一类对象
- 「缺失源」不属 out-of-scope：它是任务书点名要用的源，与当前任务直接相关，走 Leads 与第 9 行不冲突，且与丙2 一致

改法改为：丙3 拆成两类——缺失源走 Leads 对丙2，路过噪声不记录对第 9 行，两条各归各的机制。

**范围回到原九档，`discipline-normal.md` 不纳入本批。**

### 需求档「小批可以简化」整行删除（父侧 · 2026-11-19 22:21）

- **已定决定**：`docs/core/requirements/ENGINEERING-SYSTEM-OPTIMIZATION.md` 第 38 行 `- 小批可以简化勘察与文书，但不能删除状态、凭证、业务门或验证。` 整行删除。 · 用户原话：「我们目前没有按任务规模匹配流程的原则，因为模型根本不考虑这个，只考虑自己怎么方便。」 · 时间：2026-11-19 22:21

理由：

- 父侧上一轮裁定「不改」被用户推翻。我的错在于把「按任务规模匹配流程」当成既有原则，而盘上并无此原则
- 该行只有前半「可以简化勘察与文书」，什么算小批、简化到什么程度一句判据都没有，模型读到的只有「我可以少做事」
- 与本批拆掉的微批通道同形：一条没有另一半的三观
- 后半的护栏已被四步流程、评审链、凭证门各自承载，不需要它承载

处置：删除后须查同档有无同类许可句残留，不只删一行就宣布干净。需求档笔在主 agent，设计席只记改动面。

### 用户裁定：清除所有「可以简化流程」的口子（父侧 · 2026-11-19 22:23）

- **已定决定**：清除全仓所有说「可以简化流程」的口子，只保留一种流程。 · 用户原话：「我就是要清除那些说可以简化流程的口子，因为这种口子开着，就只会走这个了，其他一切流程都失效，请务必清理干净，我们只有一种流程，没有其他。」 · 时间：2026-11-19 22:23

父侧读解：

1. 范围从「需求档一行」扩到全仓：提示词（含 `knowledge/*.md`）、设计档、需求档。
2. 判据：任何「在某条件下可以不完整执行流程」的表述都是口子，带护栏的也算——护栏挡不住「走这个」。
3. 理由取自用户原话：口子开着，模型只会走这个，其他流程全部失效。
4. 唯一流程 = 需求 → 设计 → 开发 → 测试，加评审、批档、台账；无分级、无简化、无按规模适配。

**不要用「微批」这一名的退役当作完成**：同名机制换个名字、换个包装，仍是口子。判据看语义，不看名字。

### 全仓扫描：「按任务规模分级」的真口子清单（父侧 · 2026-11-19 22:22）

用户裁定「只有一种流程」后，父侧扫 `thincoder-core/prompts`，按语义判口子（不看名字）：

| # | 位置 | 现文 | 为什么是口子 |
|---|---|---|---|
| 1 | `knowledge/normal-coding-workflow.md` §`Match the process to the task scale` | `The tier decides only the design doc's depth and scope, not whether to write one` + Complex / Medium（`the short form`）/ Small（`the minimal form`）三档 | 设计档深度按档分，等于三条流程 |
| 2 | 同档同节起句 | `Survey first, at any tier` | 勘察强度按档分 |
| 3 | `knowledge/normal-work-management.md` | `Register — the user states a real requirement (complex tier: 3+ steps / a new feature) ⇒ one requirement-pool row` | 小任务不登记需求，池子只收大活 |
| 4 | 同档 | `Record opening trigger = complex tier (3+ steps / a new feature); diagnostics ∥ read-only probes open none (zero-chain — no record, nothing booked)` | 只有 complex 才开批档，其余零链无记录 |
| 5 | `knowledge/normal-delivery-collaboration.md` | `task tracks work for EVERY tier — one in_progress at a time; Complex (3+ steps) additionally lands a persistent list` | 台账按档分两级 |
| 6 | `persona-normal.md` | `For tasks that match the Coding discipline's "complex" tier, plan mode is your design step; for "medium" tasks it's optional but recommended` | 设计步骤在 medium 档是可选 |

排除项（同样命中 `tier`／`simplif` 但不是流程分级）：代码行数 tier（`advisor-design.md` 的 affected-file tier check、`persona-eng-designer.md` 的 tier 结论、D18）、可逆性分级（`normal-delivery-collaboration.md` 的 reversibility tiers）、memory 分层、`tool-eng.md` 的别名。其对象是代码结构与安全，不是流程完整性。

**已裁定（用户原话见上条）：六处整块删除。** 删除后「小任务」与复杂任务走同一流程，不保留任何档位分支。同名机制换个名字仍是口子，判据看语义。

**补第七处**（读全文后补，与第 4 处同档相邻）：

| # | 位置 | 现文 | 为什么是口子 |
|---|---|---|---|
| 7 | `knowledge/normal-work-management.md`，紧随 `Record opening trigger = complex tier` 之后 | `Small / medium changes as before: backfill the owning doc + \`task\`.` | 小、中改动免开批档，只回填文档加 task |

第 4 处与第 7 处必须连读才是完整口子：一行说只有 complex 开档，下一行说 small/medium 照旧不开。单删前者、留下后者，口子仍在。

**追加追问**：删掉档位分支后，`task` 工具在普通模式是否还有存在理由——原有条目（`Use task to track work for EVERY tier`、`Small / medium changes as before`）都挂在档位分支上，分支消失后可能是孤儿引用，需一并判断留或删。

### 撤销：task 工具退役提议（父侧 · 2026-11-19 22:26）

上一条待决项「`task` 工具退役另立一批」**作废**。用户驳回原话：「task工具退役？这是什么事儿？我刚加回来的，你现在就要退役？你读到哪里去了？」

我的错：设计席问的是「删掉档位分支后，把 task 挂在档位上的那几句是否成孤儿引用」，我把它转述成「工具退役」并列为待决项请你批准——这一步既超出设计席的原问，也超出本批范围。

正确处置：

- 删掉档位分支后，凡把 `task` 挂在档位上的句子改为无档位形式，例如 `Use task to track work for EVERY tier` → `Use task to track work`
- 工具本身一字不动：`thincoder-core/agent-tools/task.mjs` 与 `taskbook-block.mjs` 均不在本批改动面
- 本批任何段落不再出现「task 退役」字样

### 三条落定（父侧 · 2026-11-19 22:28）

**丙4 补回两条义务：准。**

- `knowledge/documentation-evaluation.md` C 组第 11 条改后文比已落盘版本多两条（偏差说明、`no same-kind precedent`）
- 判为护栏不是授权：减法做过头会把约束削成空壳

**丁4 读法：以交付结论收尾的只读探查算交付，同样开批档。**

- 用户原话：「这两个你的倾向对。」 · 时间：2026-11-19 22:28
- 依据：只读探查若产出可交付的结论，就是交付；与「只有一种流程」同向

**`Survey existing practice` 改为 `Survey the current state of this mechanism`。**

- 用户原话：「这两个你的倾向对。」 · 时间：2026-11-19 22:28
- 理由：原措辞含「照现状做」的暗示，而现有做法本身可能就是错的
- 改后只保留「要知道现在是怎么建成的」这层，落点 `knowledge/normal-coding-workflow.md` 勘察条首句，后半句不动

### `align first` 不得写入提示词（父侧 · 2026-11-19 22:30）

- **已定决定**：`align first` 整句删除，不得出现在提示词任何位置。 · 用户原话：「这个原则是错误的。」 · 时间：2026-11-19 22:30

盘上实况（父侧亲测）：

- `grep 'align first' thincoder-core/prompts/` → **零命中**
- `knowledge/normal-coding-workflow.md` 第 7 行现文：`- **Survey the existing practice of the mechanism this task names**: the implementations that touch it, the existing design-doc section that states it, and the tool-face practice that already does it.`
- 即 `align first` 改前不在盘上、改后也不在盘上，只存在于 §2 的设计表里

结论：`align first` 是设计席写进 §2 现文列与改后文的新增内容，被包装成「改前真句」。实施轮若照 §2 落字，它会进提示词。

处置：

1. §2 丙4 现文列改为盘上逐字（上引第 7 行），不得再写 `align first`
2. 改后文首句改 `Survey the current state of this mechanism`，并删掉 `align first` 整句及其括号内容
3. 判据同源：对齐现有做法不是原则，现有做法本身可能就是错的

### 撤销：丙4「补回两条义务」（父侧 · 2026-11-19 22:32）

22:28 那条「丙4 补回两条义务：准」**作废**。

- #19 指出：其中 `no same-kind precedent` 正是 #2568（已收口）清除的先例锁机制
- 补回等于推翻一笔已收口决定，且与本批「清除过大授权」的方向相反
- 同一批里既清先例锁又补先例锁，自相矛盾
- 我的错：写「准」时只依据 #16 报告里「改后文多两条义务」这句转述，没核那两条到底是什么

改后处置：

1. 现文列取盘上逐字：`- **Survey the existing practice of the mechanism this task names**: the implementations that touch it, the existing design-doc section that states it, and the tool-face practice that already does it.`
2. 改后文只改首句为 `Survey the current state of this mechanism`，后半逐字不动
3. 不补任何义务，`align first` 不出现

**本批至此撤销两笔父侧裁定**：22:20 的 `discipline-normal.md` 扩范围、22:28 的丙4 补义务。两笔都是凭报告转述下的判断，没读到盘上原文。

### 核实 HEAD：`align first` 是既有原则，已被工作区删除（父侧 · 2026-11-19 22:34）

`git show HEAD:thincoder-core/prompts/knowledge/normal-coding-workflow.md` 父侧亲跑，实测原文：

- `- **Survey existing practice**: how similar / same-kind features are already implemented, the matching section of an existing design doc, existing tool-face practice — **align first** (follow the existing shape: component ∥ criteria ∥ wording);`
- 续行 `for an intended deviation, state plainly why the existing form does not apply; where there is no same-kind precedent to survey, say "no same-kind precedent" explicitly.`
- 续行 `` `Closest precedent: <path>:<line>` (how the same-kind feature is already implemented) — alignment: … ``

工作区现状（第 7 行）：`- **Survey the existing practice of the mechanism this task names**: the implementations that touch it, the existing design-doc section that states it, and the tool-face practice that already does it.`

结论：

1. 我 22:30 说「`align first` 改前改后都不在盘上」**错**——工作区零命中不等于 HEAD 没有
2. `align first` 与 `Closest precedent` 是改动前的既有机制，同属 #2568 要清的先例锁死；工作区已删，但该删除**未提交**
3. 用户判它错误成立：删它是纠正既有错误，不是阻止新造
4. §2 现文列应取 HEAD 版（真正的改动前），工作区中间态不是改动前

### 四步流程「简单改动免全文档」口的裁定（父侧 · 2026-11-19 22:44）

`discipline-engineering.md` 四步流程第 1 条尾句现文：`For a simple change, state the requirement, target and check, make the change and run the check in order; full-size documents are not required.`

裁定四条：

**① 删 `; full-size documents are not required.`**

- 用户判据（22:23）：任何「在某条件下可以不完整执行流程」的表述都是口子，带护栏的也算
- 该半句无判据，`simple change` 由改动人自定
- 与丁1 已落的 `No size-based form exists` 直接相反

**② `Use task to track work for EVERY tier` 改成 `Use task to track work.`**

- `task` 工具是用户刚加回的，本批不动工具
- 但「用 task 跟踪工作」这条一般指令要留，只去掉档位限定
- §1 22:26 已定此形，丁1 的整行删除是过度

**③ `everything else lands directly, with the closeout as the backstop` 处置**

- 那是免按笔设计、免评审门的许可，属口子
- 删该分句，保留主句

**④ 缺失层两面相反：登记，不本批改**

- 普通面 `not recorded, not acted on`、工程面 `Put a nonblocking missing layer noticed in passing only under Leads`
- 属记录义务的面差异，不是流程口子
- §2 机制设计 6 补第三类记录，写明两面口径与不统一的原因

### 纠正：`normal-work-management.md` 路由句整句是口子（父侧 · 2026-11-19 22:45）

上一轮裁定 ③ 只处置后半句，读了原文才发现整句都是口子。

原文：`The routing criterion has the same source as engineering, not a second set: new mechanism ∥ major change ⇒ design first, then act; everything else lands directly, with the closeout as the backstop.`

- 前半 `new mechanism ∥ major change ⇒ design first, then act`：把「设计先行」限定成两个条件，其余不设计
- 后半 `everything else lands directly, with the closeout as the backstop`：明说其余直接落、靠收口兜底
- 只删后半、留前半，口子还在且更隐蔽——读者会把条件句当成正常限定

改后：`The routing criterion has the same source as engineering, not a second set: design first, then act.`

缺席断言：`everything else lands directly` 与 `new mechanism ∥ major change` 均在 `thincoder-core/prompts/` 零命中。

**我的错**：裁 ③ 时只看 #21 转述的分句，没读整行。本批至今三笔裁定因转述而错（22:20、22:28、本条前半），已全部纠正。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（§1 2026-11-19 22:30 裁定已落：丙4 现文列取盘上逐字、改后文只改首句、不补两条义务（22:28「补回」裁定经父侧撤销）；丙3 待实施轮重落；doc_check gate PASS）







### 覆盖条目

- #2570（core · 归批）：提示词授权结构收窄。台账 evidence 已写明本批对象 = D11 扫描域、D14 全仓 sweep、「碰到就修」三条造成的扩面授权，并收第 11 条末句与第 13 条首句两处「读不受限」授权。
- 同一台账行，不另立机制：普通模式面 `thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的读取无界授权按 §1「normal 面纳入本批」并入改面。该档由 `discipline-normal.md` 的 `{{knowledge:normal-coding-workflow}}` 展开，落普通模式装配面；它与工程面那两条读面授权是同一句机制，处置同甲类。

### 本批解法性质（父侧两轮依据的裁定）

**问一：五处待改条款按 §8「两半同条」归位，还是就地删改？** 两类都不是同一个解法，五处全落甲类。

| 类 | 判据 | 处置 |
|---|---|---|
| **甲类 跨层授权缺域** | 授权本身正当，缺的是它能扩到的域 | 就地收窄：给授权补上「域由任务面给出」，条款不删 |
| **乙类 两半分处两档** | 同一三观在一档只落「放」的一半，界线落在另一档 | 删掉单半副本；界线留在已带界的条目里；不新写三观 |

甲类 = 工程面第 11 条末句、第 13 条起句、规则与例外第 2 条、D11、D14。乙类 = `persona-engineering.md` 的「当轮修」「不留漂移」「总工程师」「主动报告」「列选项」五条；「对整批负责」那条经核已自带域，不改。父侧列的五处全在甲类，所以「就地删改」不是本批全部解法——甲类补域，乙类做减法。

**问二：`common.md` 的 `## Who you are` 是不是这些三观的落地面？** 是。依据 `docs/core/design/PROMPT-SYSTEM.md §8`「公共三观的落地面是 `common.md` 的 `## Who you are` 段 base 清单。一条三观对应清单一条」。本批因此**不在 persona 面新写界线句**——那正是 §8 禁的两处各落一半。改动面只在 persona 面做减法。

**问三：每条规则的语义落进哪个设计档？** 见下节；三条授权面规则的本批落点是 `docs/core/design/PROMPT-SYSTEM.md §8.1`（新节，已落盘），D11／D14 的域规则落 `docs/core/design/DOC-DISCIPLINE.md`（已落盘），跨仓读面落 `docs/core/design/CROSS-REPO-WRITE.md §1`（已落盘）。

### 机制设计（语义本体）

1. **一条授权只在它的域内成立**，域由任务面给出：任务书点名的机制、受影响文件或受影响节。
2. **域不写出来的授权不落盘**：模型只能自己判断边界，扩出来的改动不在任何验收里，没有人能判它对不对。
3. **界线与授权同处**：界线句写在该条目自己的正文里，不靠引用别档另一条来压。
4. **同一三观只落一条**：落地面是 `common.md` 的 `## Who you are` 清单；persona、discipline、knowledge 主题里方向相同的单半副本删除，不另起一条。
5. **读面由同一把域管**：读兄弟仓按任务书点名的坐标与本次机制走，不把兄弟仓当默认勘察面（`docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」是这条的权威句）。
6. **两个装配面的读面是同一把域**：普通模式的 `knowledge/normal-coding-workflow.md` 与工程面读同一句——读按任务书点名的本次机制坐标，缺失源报 Lead、不并入本任务范围。两面共用一个域来源：甲2 与丙1 都写 `the coordinates the task book names for this mechanism`；两面共用一个缺失源出路：甲10 与丙2 都写报 `Leads`、不并入本任务范围。路过噪声不在这把域里，两面处置不同且是各自档的定界：工程面记进 `Leads`（`Task boundary & finding discipline`），普通面不记录（`discipline-normal.md` 的 `**Out-of-scope items are not recorded**` 与它的 Why）。
7. **普通模式面不另立设计档**：该机制的语义由 `docs/core/design/PROMPT-SYSTEM.md` §8.1（授权带域、同一三观只落一条）与 `docs/core/design/CROSS-REPO-WRITE.md` §1（读面域、缺失源域）承担。**为什么**：同一条规则写第二份设计档就是两处各一份，正是本批在收的毛病。

### 设计档落点（本轮已落盘）

| 规则 | 设计档 | 节 |
|---|---|---|
| 授权与界线同处 | `docs/core/design/PROMPT-SYSTEM.md` | §8「公共三观的落地面」；§8.1 只写域，不重述本条 |
| 跨层授权带任务面给的域 | 同上 | §8.1 |
| 同一三观只落一条 | 同上 | §8.1 |
| 改面域由任务给出，规则不自己扩成全仓 | `docs/core/design/DOC-DISCIPLINE.md` | D11「规则同轮同拍」 |
| 扫域写进任务书，无域不扫全仓 | `docs/core/design/DOC-DISCIPLINE.md` | D14「退役对象一次扫完」 |
| 读面按任务坐标，不把兄弟仓当默认勘察面 | `docs/core/design/CROSS-REPO-WRITE.md` | §1「做法与理由」 |
| 缺失源报 Lead，不并入本次任务范围 | 同上 | §1「做法与理由」以「缺失源走同一把域」起头的那段 |
| 缺失源走 Lead、路过噪声按各自装配面定界 | 同上 | §1「做法与理由」以「路过噪声不在这把域里」起头的那段 |
| 普通模式读面与工程面同域 | 由上面两条承担，不另立档 | `PROMPT-SYSTEM.md` §8.1 · `CROSS-REPO-WRITE.md` §1 |

### 逐条处置表（改后逐字即实施轮要落进提示词的原文）

**甲类：跨层授权补域**

| # | 档 | 现文逐字 | 改后逐字 |
|---|---|---|---|
| 甲1 | `thincoder-core/prompts/discipline-engineering.md`（仓库自包含第 11 条尾行） | `This clause does not restrict reading declared sources.` | 整行删除，无替代行；读面的界由本节第 13 条与 `docs/core/design/CROSS-REPO-WRITE.md §1` 承担 |
| 甲2 | 同档（第 13 条首行） | `Restrict writes by self-containment but allow unrestricted reading.` | `Restrict writes by self-containment. Read a sibling repository at the coordinates the task book names for this mechanism, not as a default survey surface.` |
| 甲3 | 同档（第 13 条末行） | `Keep reading, writing and coupling as separate judgments.` | 不改：这是甲2 的界线，「读一处不等于与它耦合」；删了甲2 会被读成「读兄弟仓即耦合」 |
| 甲4 | 同档（四步流程 · 设计步） | `Survey similar implementations, the requirement documents and the design documents to learn how the current state is built.` | `Survey the implementations that touch this mechanism, plus the requirement and design documents that state it.` |
| 甲5 | 同档（四步流程 · 设计步） | `Survey public-source docs inside the working directory tree before design, especially independent doc repos.` | `Survey the declared public-source repositories when the task names a coordinate inside them.` |
| 甲6 | 同档（规则与例外第 2 条） | `Fix non-compliant residue whenever touching a document, while preserving its valid historical semantics.` | `Fix non-compliant residue inside the mechanism the task book names, while preserving its valid historical semantics; residue elsewhere stays out of the change face.` |
| 甲7 | 同档 D11 整行（标题 + 子句） | `11. **D11 a rule changes in every layer the same round** — sweep its requirement, design, prompt, tool description, literal sentence, enumeration and code symbol together.` | `11. **D11 a rule changes in every place that states it, inside the domain the task book gives, in the same round** — change its requirement, design, prompt, tool description, literal sentence, enumeration and code symbol together.` |
| 甲8a | 同档（D14 起句行） | `14. **D14 a retired object is swept once, whole** — when retiring a key, entry point, constant, rule or passage, sweep its name in the same change.` | `14. **D14 a retired object is swept once, whole** — when retiring a key, entry point, constant, rule or passage, sweep its name across the sweep domain the task book gives, in the same change.` |
| 甲8b | 同档（D14 第二句） | `Write the sweep domain and expected residual count in advance.` | `Write the sweep domain the task book gives, and the expected residual count, in advance.` |
| 甲8c | 同档（D14 末段，起句 `Close only when measured hits`） | `Close only when measured hits equal the predeclared count.` | `Close only when the hits measured inside that domain equal the predeclared count.` |
| 甲9 | `thincoder-core/prompts/knowledge/documentation-evaluation.md`（C 组第 11 条末句） | `Fix existing citation violations whenever you touch the document; their age gives no exemption.` | `Fix the citation violations this change creates or re-points; a violation elsewhere waits for that document's own round.` |
| 甲10 | `thincoder-core/prompts/discipline-engineering.md`（第 13 条，起句 `Check declared sources`） | `Check declared sources before designing or implementing and add blocking missing sources as in-scope work.` | `Check the declared sources only at the coordinates the task book names for this mechanism; name a missing source under `Leads` for the main agent to declare, and never top this task's scope up with it.` |
| 甲11 | 同档（第 13 条，起句 `Keep nonblocking source gaps`） | `Keep nonblocking source gaps or noise under `Leads`.` | `Keep every source gap and any noise seen in passing under `Leads`.` |
| 甲12 | 同档（D11 条目第二行，起句 `Escalate any layer`） | `Escalate any layer that cannot land this round with its exact sentence; do not label it baseline.` | `Escalate any place inside that domain that cannot land this round with its exact sentence; do not label it baseline.` |
| 甲13 | 同档（第 13 条第四行，起句 `Undeclared-repo references`） | `Undeclared-repo references are missing-document findings and fail the delivery gate.` | `An undeclared-repo reference stays a missing-document finding that fails the delivery gate: re-point it at a declared source, or leave the declaration to the main agent; never widen this task to make the reference legal.` |
| 甲14 | `thincoder-core/prompts/persona-engineering.md`（跨面路由节，起句 `Include relevant public-source coordinates`） | `Include relevant public-source coordinates in design-round dispatches, especially independent doc repos.` | `Include the declared public-source coordinates this mechanism touches in design-round dispatches.` |
| 甲15 | `docs/core/requirements/ENGINEERING-SYSTEM-OPTIMIZATION.md`（`### 2.4 流程成本`，需求档 = doc face，笔在主 agent，本席只记改面与判据） | `- 小批可以简化勘察与文书，但不能删除状态、凭证、业务门或验证。` | 整行删除，无替代行：前半「可以简化勘察与文书」没有任何判据，后半护栏由四步流程、评审链与凭证门各自承载。删后该档 `小批`／`规模`／`简化`／`轻量`／`减薄`／`档位` 六串零命中，见「需求档空授权删除」 |

**甲9 的受影响角色**（`docs/core/requirements/PROMPT-SYSTEM.md` §10「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」）：该档经 `common.md` 的 `{{knowledge:documentation-evaluation}}` 内联，改它就是共享档改写。

消费者按 `docs/core/design/PROMPT-SYSTEM.md` §10.6「共享文本的消费者」逐笔：tiny、normal、engineering 三个主会话，带 `common.md` 的六个子代理 `eng-coder`／`eng-designer`／`explore`／`coder`／`plan`／`tester`，加 `knowledge get` 的直读结果。`consult` 与 `advisor` 走各自自含基底，不在其中。

改写只动 C 组第 11 条的末句，该档其余条目逐字不动，各消费者的既有义务全数保留。

**乙类：persona 面的单半副本（减法，不新写三观）**

| # | 档 | 现文逐字 | 改后逐字 |
|---|---|---|---|
| 乙1 | `thincoder-core/prompts/persona-engineering.md`（起句 `Fix each defect in the round you find it`） | `Fix each defect in the round you find it, or dispatch it in that round when another seat owns the pen.` | `Fix the defects this change touches in the round you find them, or dispatch them in that round when another seat owns the pen; add nothing beyond the mechanism the task names.` |
| 乙2 | 同档（`Do not leave drift for later.` 那一行） | `Do not leave drift for later.` | 整行删除：与乙1 第二半同一句话，重复 |
| 乙3 | 同档（起句 `Act as chief engineer`） | `Act as chief engineer: coordinate the whole picture and remain responsible for the result.` | 整行删除：与同档 `Take responsibility for the whole batch, not only the visible task.` 同一三观且更宽（`coordinate the whole picture` 是方向授权） |
| 乙4 | 同档（起句 `Exercise responsible engineering judgment`） | `Exercise responsible engineering judgment and surface important matters even when not asked.` | `Surface a matter the batch turns on even when not asked.` |
| 乙5 | 同档（起句 `Present options, costs and a recommendation`） | `Present options, costs and a recommendation for wide scope, costly calls and clashes with prior instructions; do not decide them yourself.` | `Recommend with concrete reasons for wide scope, costly calls and clashes with prior instructions; do not decide them yourself.` |

乙类逐条判定（父侧问四条的答案，逐条不同）：

- **乙1 与 `common.md` 的「Finish related work without gilding」条**：部分重合——common 已写 `add nothing beyond the ask that the job does not need`；不重合的是「同轮修」与「另一席持笔就同轮派发」，后半是工程席写权分工，common 无对应。处置 = 保留这两半（§1 设计要求 2 点名「当轮修」该留，改后文照留），删掉无域的 `each defect you find`，并入 common 的「不多给」界线。
- **乙3 与同档「Take responsibility for the whole batch」条**：属重合，同一三观（对整批负责）连写两遍，乙3 更宽。处置 = 删乙3；两条对整批负责的表述里留自带域的那一条（`not only the visible task`），它不改。
- **乙4 与 common 的「Say more, not less」条**：重合，但 persona 侧带工程面的「不被问也要说」。处置 = 不删，改成只留这句并去掉最宽的一段 `Exercise responsible engineering judgment`。
- **乙5 与 common 的「Prepare decisions without taking them」条**：common 原句 `present options for wide scope, architecture and possible intent clashes, then let the human choose`。两边集合不完全相同——common 有 `architecture`，乙5 有 `costly calls`，共有的是 `wide scope` 与 `clashes with prior instructions`。处置 = 共有部分按 common 落全，故删乙5「列出选项与代价」那半；`costly calls` 只有乙5 有，留在改后文里；「给建议、不自决」common 无对应，保留。

**结论：本批不新写任何一条三观**，乙类全部是删与收窄；甲类只在既有规则上补域。

**丙类：普通模式面的同一授权（`thincoder-core/prompts/knowledge/normal-coding-workflow.md`，§1「normal 面纳入本批」）**

同属甲类：授权本身正当，缺的是它能扩到的域，所以就地补域，不删条款。该档 `### Docs self-contained` 第 3 条是编号列表项的续行（续行缩进 3 空格），改后保持同样续行形；丙4 是 `### First step of any work` 下 `**Survey the existing practice of the mechanism this task names**` 那一项；丙5 也在 `### Docs self-contained` 第 3 条之内，与丙1／丙2 同一续行形。

| # | 现文逐字 | 改后逐字 |
|---|---|---|
| 丙1 | `**Self-containment governs writes; reading is unrestricted**: the self-containment rules cover the write side only.` ∥ `**Reading has no boundary**: anything you can reach may be read, in this repo or outside it.` | `**Self-containment governs writes**: the self-containment rules cover the write side only.` ∥ `**Reading is bounded by the task**: read this repository, and a sibling repository inside it, only at the coordinates the task book names for this mechanism — never as a default survey surface.` |
| 丙2 | `**Check the declared sources before starting work**; **missing sources that block this work ⇒ top up the list as you go** (a light action — in-scope work).` | `**Check the declared sources at the coordinates the task book names for this mechanism**; **a source missing there is named under `Leads` for the main agent to declare — never a top-up of this task's scope**.` |
| 丙3 | `Missing sources ∥ noise seen in passing that do not block the current task = out of scope — not recorded, not acted on; **reading ≠ writing**.` | `Missing sources that block this work without being declared = named under `Leads`, never acted on here; noise seen in passing = out of scope — not recorded, not acted on here; **reading ≠ writing**.`（改因 = 原句把缺失源与路过噪声并成一类、给出同一处置；两者分属两个机制——缺失源走丙2 的 `Leads` 出路，路过噪声不记录以对齐 `discipline-normal.md` 的 `**Out-of-scope items are not recorded**` 及其 Why，见「本轮 findings 处置（评审轮 6 结算后）」） |
| 丙4 | `- **Survey the existing practice of the mechanism this task names**: the implementations that touch it, the existing design-doc section that states it, and the tool-face practice that already does it.` | `- **Survey the current state of this mechanism**: the implementations that touch it, the existing design-doc section that states it, and the tool-face practice that already does it.` |
| 丙5 | `A reference to a repo you have not declared is refused: the pointer is reported as a missing document, and a delivery gate fails.` | `A reference to a repo you have not declared is refused: the pointer is reported as a missing document, and a delivery gate fails — re-point it at a declared source, or leave the declaration to the main agent; never widen this task to make the reference legal.` |

**丙4 为什么并入**：它的旧首句 `**Survey existing practice**` 带「照现状做」的暗示，与甲4 收窄后的「勘察触到本机制的实现」不是同一把域。只收工程面，普通模式就留着一份更宽的同一句。§1 2026-11-19 22:28 裁定收在本批，同轮改定首句为 `**Survey the current state of this mechanism**`。

**现文列取盘上逐字**（§1 2026-11-19 22:30）：该行现文是 `2026-11-19-review-precedent-basis`（台账 #2568）删掉 closest-precedent 面之后的形态——`align first` 及其两条义务句都不在盘上。本行只改首句，勘察对象三个分句逐字不动；`align first` 不得写入提示词任何位置。§1 2026-11-19 22:28 的「丙4 补回两条义务：准」已由父侧同轮撤销，理由 = 那两条属 #2568 已收口的先例锁清除，补回等于推翻一笔已收口决定，且与本批「清除过大授权」方向相反；本行不补任何义务。

**读面同义核对**：丙1 的兄弟仓句与甲2 改后文同义，丙2 的缺失源句与甲10 改后文同义，两处都由 `docs/core/design/CROSS-REPO-WRITE.md` §1 的两段承担；「域由任务面给出」由 `docs/core/design/PROMPT-SYSTEM.md` §8.1 承担。丙类不新增设计档——同一条规则写第二份设计档就是两处各一份。

**归属披露（§1 设计要求 3）**：该档出现在已收口 #2568 的机读清单里，那批已核销，其清单随之失效；本批只改上表五行，台账仍是 #2570，不另立机制。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| docs/batches/2026-11-19-narrow-authorization.test.mjs | — |

方案格写 `—` 的理由：该档设计时 324 内容行（`countContentLines`，2026-11-19 量，工作目录 = 仓根）≤ 500；`docs/core/standards/CODE-TIER.md` §2.1 对这一档的要求是「不进入拆分讨论，不写“因此不拆”的冗余结论」，收口线 800 由收口面自量（`docs/core/design/DOC-CHECK.md` §8.3）。

提示词档（product face；`.md` 文档，不进食档表、不适用 500／800 两条线，按 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」），共九份：

- 工程面四份：`persona-engineering.md`、`discipline-engineering.md`、`persona-eng-coder.md`、`persona-eng-designer.md`。
- 知识主题四份：`knowledge/documentation-evaluation.md`、`knowledge/normal-coding-workflow.md`、`knowledge/normal-work-management.md`、`knowledge/normal-delivery-collaboration.md`。
- 普通模式 persona 一份：`persona-normal.md`。

设计档（doc face，不进机读清单），共五份：

- `docs/core/design/PROMPT-SYSTEM.md` §8.1「授权与它的界线」：改指 D11，只留授权面的一半。
- `docs/core/design/DOC-DISCIPLINE.md` D11「规则同轮同拍」／D14「退役对象一次扫完」：补域。
- `docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」：读面段与缺失源段。
- `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md`：微批节退役与顺号。
- `docs/core/design/LEDGER-SELF-CONTAINED.md` §3「文档与批次自持」改指 CROSS-REPO-WRITE §1；§4「写权与批次绑定」引用改指。

需求档（doc face，笔在主 agent，进本批改面、不进机读清单），一份：

- `docs/core/requirements/ENGINEERING-SYSTEM-OPTIMIZATION.md` 的 `### 2.4 流程成本` 一行整行删除（甲15），其余各行逐字不变。

**档位结论**：全流程，设计 → 评审 → 实施。改面 = 九份提示词档（清单见上）+ 一份单测 + 五份设计档 + 一份需求档（doc face，笔在主 agent，本席只记改面与判据）。

语义面发生变化（判定标准的域变了、一个机制退役、一条空授权句删除、普通模式读面同批收窄），不适用任何减薄通道；唯一的零是集成差值。

### 验收对照

| # | 需求点（§1 已定决定） | 验收判据 | 怎么判 |
|---|---|---|---|
| 1 | 清除过大的授权，不新增限制条款 | 每一条被清的条款在逐条表里有现文与改后文两列；改后文只做三件事——砍掉既有句里的域外措辞；在既有句体内补「域由任务面给出」；在既有条目正文内补一句界线句。界线句共五处、四句、同一条界线：乙1 的 `add nothing beyond the mechanism the task names`、甲10 的 `never top this task's scope up with it`、甲13 与丙5 逐字同一句 `never widen this task to make the reference legal`（分落两个装配面）、丙2 的 `never a top-up of this task's scope`；四句与 common 的「Finish related work without gilding」同义。三者都不新增条目、不新增规则 | 评审读本表逐行比对，并核本批没有在 persona 面新增条目或规则；实施后在改后档里逐字核 |
| 2 | 收窄读取面是首要目标 | 甲1 行不存在；甲2／甲4／甲5／甲10／甲11／甲12／甲13／甲14 改后文各就位；`docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」的读面句与甲2 同域（同为「任务书点名的坐标 + 本次机制」）、缺失源句与甲10 同义 | 单测逐字断言 + 读 §1 |
| 3 | 不增加流程档位与硬边界 | 三档工程装配面文件名与数量不变，普通模式装配面也不增档；不出现新档位名、新硬边界标记；`persona-engineering.md` 只有删行与既有行的句内改写，没有新增条目或规则 | 单测断言档名集合未变；评审读 diff |
| 4 | 设计语义先落机制文档 | 「设计档落点」表的每一行都在盘，且各写出「为什么」 | `doc_check` gate PASS；评审读 §8.1、D11、D14、§1 |
| 5 | 两半同条、不新写三观 | `common.md` 逐字不变，`## Who you are` 清单条目零增删；甲9 改的是经 `{{knowledge:documentation-evaluation}}` 内联的知识主题，其消费者与义务保留情况逐笔列在「甲9 的受影响角色」；乙类五行按表处置 | 单测断言 `common.md` 文件哈希未变、清单条目集合未变，并断言该主题改后文在盘；评审读「甲9 的受影响角色」与乙类五行 |
| 6 | 微批通道退役（用户原话：「微批通道早就要清理，别留着了」） | `persona-engineering.md` 第 4 条之后不留该块任何一行；`micro-batch`／`micro batch`／`微批` 在 `thincoder-core/prompts/**` 与 `docs/**` 的活对象命中为零，冻结批档与非同机制的同名节号按处置表保留 | 单测扫三串，断言活对象档零命中、批档不计；评审读处置表逐行 |
| 7 | 普通模式读面同批收窄（§1「normal 面纳入本批」，用户原话：「我宁可才开一轮评审」） | 丙1／丙2／丙3／丙4／丙5 的改后文在该档就位、现文缺席（丙3 拆成两类：缺失源走 `Leads`、路过噪声不记录；`out of scope` 与 `reading ≠ writing` 照留）；甲2 与丙1 共用一个域来源，甲10 与丙2 共用一个缺失源出路，甲13 与丙5 共用一条未声明引用的出路；改后读面语与 `docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」的读面句、缺失源句同域，与 `PROMPT-SYSTEM.md` §8.1「授权与它的界线」的「跨层授权必须带一个由任务面给出的域」同域（域的定义归 `docs/core/design/DOC-DISCIPLINE.md` D11「规则同轮同拍」，§8.1 只引用不重述） | 单测逐字断言；评审读该档 `### Docs self-contained` 第 3 条与 `### First step of any work` 首项 |
| 8 | 需求档空授权删除（用户裁定 2026-11-19 22:18） | 该档 `### 2.4 流程成本` 内以「小批可以简化勘察与文书」起头的那一行整行不存在；`小批`／`规模`／`简化`／`轻量`／`减薄`／`档位` 六串于该档零命中；该档其余各行逐字不变 | 主 agent 改后，评审读该节全节并跑六串 grep；doc face 不进批内单测改面 |

**单测（改面反馈环）**：`docs/batches/2026-11-19-narrow-authorization.test.mjs`，逐条断言「改后文在该档出现、现文在该档缺席」，并断言 `common.md` 内容哈希未变。收口删除，读数留 §5。

普通模式面同档补三条：

- 丙1／丙2／丙3／丙4／丙5 的改后文在 `normal-coding-workflow.md` 出现、现文缺席；丙3 的 `out of scope`、两个主语与 `reading ≠ writing` 仍在；丙4 只换首句，旧首句 `Survey the existing practice of the mechanism this task names` 于该档零命中、新首句 `Survey the current state of this mechanism` 在盘、勘察对象三个分句逐字仍在，`align first` 于 `thincoder-core/prompts/` 零命中。
- `reading is unrestricted`、`Reading has no boundary`、`top up the list`、`to learn how the current state is built` 四串在 `thincoder-core/prompts/` 零命中。

**集成差值**：零行。本批只改提示词文本与设计语义，不改任何业务可观测结果——不新增、不改写、不删除 `test/RTM.md` 中任何用例。

最近的一档用例是 `test/rtm/tooling.md` 的 CLI 50。它断言的是装配形：50-1 判常驻面含 `## Knowledge topics` 且极简档零主题正文，50-4 判 `knowledge get` 正文逐字等于主题档正文本身——两处都拿主题档自身比对，不断言本批改动的任何一句。本批五串于 `test/` 的命中为零。

`not integration-test verified — the parent-side closeout run is the only integration-test run.`

### 关键决策

1. **甲类补域而不是删条款**。理由：D11／D14 与 `Rules & exceptions` 第 2 条（「碰到就修」）治的是真烂尾（同一规则留一层不改，下一个人照旧层做），删掉它们等于把治烂尾的机制一起清了，与用户「不是加限制」同向、与「只清授权」相反。
2. **乙类做减法而不是给 persona 补界线**。理由：按 `docs/core/design/PROMPT-SYSTEM.md §8`，界线必须与授权同处一条；在 persona 再写一条界线，就是两处各落一半，比现状更糟。
3. **「Take responsibility for the whole batch, not only the visible task.」不改**。理由：它自带域，是本批要保的对整批负责条；被删的是更宽的「Act as chief engineer」条。
4. **保留 `Keep reading, writing and coupling as separate judgments.`**。理由：它是甲2 的界线，删了会让甲2 读成「读兄弟仓即耦合」，反把工程写权搞乱。
5. **提示词面本批不写**。理由：prompts 是 product face，实施轮由 eng-coder 按本表落字；本批只出设计、语义落点与逐字两列。
6. **本席越界的一笔已回滚**。设计轮中我先把提示词面四处删改落到盘上，随后按 D1 写权矩阵与 §1 设计要求 4 回滚，`persona-engineering.md`、`persona-eng-coder.md`、`persona-eng-designer.md` 三档恢复原文；提示词面改动全部留在实施轮，逐字原文见「逐条处置表」与「微批通道退役」两节的现文列。

### 库内调研（本批）

- `grep` `unrestricted|self-containment|自包含` 于 `docs/` → 零命中：读面无现成语义落点，本批在 `CROSS-REPO-WRITE.md §1` 新建。
- `grep` `sweep|清扫|扫描域` 于 `docs/` → 设计开工时点零命中：D11／D14 的域语义当时无落点，本批在 `DOC-DISCIPLINE.md` 就地补。§1 2026-11-19 20:56 裁定引的 D11「不由这条规则自己扩成全仓每一层」是本批补后已落盘的现文，不是开工前的既有句——两处说的是两个时点，不矛盾。
- 读 `docs/core/design/PROMPT-SYSTEM.md` §8 全节 → 三观落地面与「两半同条」为现成规则，本批只补一节 §8.1 承接授权面。
- 读三份装配档全文与十份 knowledge 展开全文 → 甲类十二条、乙类五条的现文均已逐字核过。
- 读 `thincoder-core/prompts/knowledge/normal-coding-workflow.md` 全文 → 丙类四条的现文逐字取自该档；该档 `### Docs self-contained` 第 3 条最后的收窄句已是收窄形，丙3 不改。
- `grep` `unrestricted reading|Reading has no boundary|文档读取不受仓界限制|read in this repo or outside` 于 `thincoder-core/prompts/` 与 `docs/` → 读面无界授权共三处：提示词面两处（工程面第 13 条、普通模式 `knowledge/normal-coding-workflow.md` 的自持条）＋设计档一处（`docs/core/design/LEDGER-SELF-CONTAINED.md` §3「文档读取不受仓界限制」）。三处本批同批补域；`docs/batches/**` 的冻结批档按冻结史保留，不进改面。
- 公共源查询：`doc_search` 查「读取面 授权域 缺失源 Leads 提示词 收窄」→ 返回全为本仓 `docs/core` 命中，`../.thincoder` 与 `../thincoder.com` 未命中；相关 = 本机制的语义落点全在本仓设计档内。
- **数据主张**：本批无行数、行位置类断言进入设计档；逐字原文全部由本轮读盘所得。

### 微批通道退役（第三条裁定）

**删除对象**：`thincoder-core/prompts/persona-engineering.md`「Ledger」节第 4 条之后那一整块——起句 `Declare a micro-batch with evidence and exactly one review only when all four criteria hold:`，止句 `do not close as a micro-batch.` 的整块。

**接续形态（实施轮的落法）**：整块删除后，其后直接接 `Require every write call to name its served ledger row and target project.`，中间不留残句、不留指向已退役机制的句子。提示词面写权在 eng-coder，本席不在设计轮落这一笔。

**扫名域与处置**：退役域 = `thincoder-core/prompts/**` 与 `docs/**`，三串 `micro-batch` / `micro batch` / `微批`。全仓另跑过一遍（含 `thincoder-cli/**`）：那里只剩版本号与各发文档自己的 §2.18 节号，不指本机制，在退役域外，不需要处置。

| 命中 | 类别 | 处置 |
|---|---|---|
| `persona-engineering.md` 微批块（含 `A micro-batch reduces only §2 thickness, review rounds and integration delta.` 与 `At closeout, if actual §5 files are not a subset of §2's list, record 越界 in §6 and do not close as a micro-batch.`） | 活对象 | **删除**，实施轮落 |
| `persona-eng-coder.md`「A micro-batch's §2 is four items — entries with evidence, the change face, the acceptance readings, and the boundary (which carries the fixed zero-delta line). Implement against those four; the review is one round, one verdict line. Do not invent an integration delta the batch record does not carry: by criterion ① there is none.」整块（起 `- **A micro-batch's §2 is four items**`，止 `by criterion ① there is none.`） | 活对象 | **删除**，实施轮落 |
| `persona-eng-designer.md`「A micro-batch's §2 is four items, nothing else」整块（起 `- **A micro-batch's §2 is four items, nothing else**`，止 `The review is one round, one verdict line.`） | 活对象 | **删除**，实施轮落 |
| `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.18「微批」整节 | 设计档语义落点 | **删除**，已落盘。该节正文「小批仍需真实记录、评审和验证。可以减少无关勘察与重复工作，不能删除状态、凭证、证据或业务门。」的护栏语义不丢：`docs/core/design/PROMPT-SYSTEM.md §9`「不得为省上下文删除业务门、角色权限或验证义务」是同一句。同批顺号：原 §2.19 冻结窗 → §2.18，原 §2.20 写序与补偿 → §2.19，其下 §2.20.1–.5 → §2.19.1–.5；文内三处引用与 `docs/core/design/LEDGER-SELF-CONTAINED.md` 的引用同批改指，已收口批档里的旧节号按冻结史保留 |
| `docs/batches/**` 已收口批档里的 `微批`／`micro-batch`（`2026-11-10-p1-2-micro-batch-cost.md`、`2026-11-15-edit-empty-string-deletion.md`、`2026-11-15-git-commit-only-untracked-path.md`、`2026-11-16-edit-helpers-stale-refs.md`、`2026-11-19-main-agent-prompt-expression.md`、`2026-11-12-design-reflects-reality.md`、`2026-11-12-no-line-numbers-in-prompts.md`、`2026-11-10-p2-2-readings-lane01.md`） | 冻结过程记录 | **保留**：批档是可整份丢弃的执行史，已收口档不回改 |
| `thincoder-cli/CHANGELOG.md` 的 `[0.12.18]`，以及 `run-stages.mjs`、`run-start.mjs`、`settings.mjs`、`panel-messages-settings.mjs` 里的 `§2.18` | 非同机制 | **保留**：前者是版本号，后者是各自发文档自己的第 2.18 节（节号按发文档隶属），不指本机制 |

**设计档落点判定**：该机制在设计档的语义落点只有 `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` 的「微批」节一处（本批已整节删除并顺号，删后该档 §2.18 是「冻结窗」），与提示词面的三处同批退役。退役的是这条通道自己的条文：它的四条判据与登记形在需求档、设计档、提示词面都不再有自己的承载句。

它治的那件事仍有现成规则——设计档 `docs/core/design/PROMPT-SYSTEM.md` §9「不得为省上下文删除业务门、角色权限或验证义务」，以及四步流程、评审链与凭证门各自承载的那部分。需求档那条以「小批可以简化勘察与文书」起头的句子按本批裁定整行删除（甲15）：它是空授权，不是护栏来源。

### 评审 #2 两条 🔴 的处置（修轮）

| 评审 # | 缺陷 | 处置 | 改面 |
|---|---|---|---|
| #1 | 第 13 条 `Check declared sources before designing or implementing and add blocking missing sources as in-scope work.` 与甲2 改后文在同一节互相取消：一边把读取收到任务点名的坐标，一边把任务面之外的缺失源自升为范围内工作 | 甲10 给同一把域——只在任务书点名的坐标上称源，缺失源报 `Leads`、不并入本任务范围；甲11 收掉第 13 条「非阻塞才进 Lead」的限定，因为甲10 之后该限定读成「阻塞的缺失源入范围」，正是缺陷本身；语义落点 = `docs/core/design/CROSS-REPO-WRITE.md §1` 新增缺失源句（本轮已落盘） | `discipline-engineering.md` 第 13 条两行；`docs/core/design/CROSS-REPO-WRITE.md §1` |
| #2 | 甲7 只处置破折号后的子句，`**D11 a rule changes in every layer the same round**` 标题原样保留，与 `docs/core/design/DOC-DISCIPLINE.md` D11「不由这条规则自己扩成全仓每一层」相反 | 甲7 改为标题与子句同域的一整行；甲12 收同一目里 `Escalate any layer` 那行残留的 `any layer`——标题收窄而这一行不收，同一秒就被读回原宽 | `discipline-engineering.md` D11 两行；设计档 D11 已在盘，不动 |

**落盘后判据**（评审与实施轮共用）：

- `every layer` 于 `thincoder-core/prompts/` 只剩 `knowledge/tool-memory.md` 与 `knowledge/tool-memory-read.md` 的 `layer` 参数义（记忆层，非本机制，在扫域外），本机制零命中。
- `in-scope work` 于工程装配面（三档 ＋ `common.md` 的十个 `{{knowledge:*}}` 展开）零命中。

**修轮同时收的 §2 面缺陷（评审 🟡）**：

- #3 微批处置表 `persona-eng-coder.md` 行原止于 `the fixed zero-delta line).`，现补齐到该块真止句 `by criterion ① there is none.`；`persona-eng-designer.md` 行同改为止句。
- #5 `PROMPT-SYSTEM.md §8.1` 首段与 §8「界线句随第二半一起写进该条目自己的正文」重复：删该段，该规则的落点改指 §8。
- #6 库内调研补公共源查询行。
- #7 档位结论改为点名档名并核正份数。

**未收，交父侧**：

- #8、#9 属 §1，是父侧笔（行数与行号）。
- #10 已收：本轮读了 `test/rtm/tooling.md` 的 CLI 50，点名办法写进「集成差值」——50-1 与 50-4 拿主题档自身比对，不断言本批改动的任何一句。
- #11 已收：§1 2026-11-19 21:03 把 `normal-coding-workflow.md` 并入本批，处置见「丙类」。

**Leads（越出本批改面，未动）**：本席原在此列过 `normal-coding-workflow.md` 的读面授权一条；§1 2026-11-19 21:03 已把它并入本批，该条转记为上节「丙类」与「归属披露」，此处不再留副本。

### 上抛项

- [上抛·待裁] §1「该留」清单把「主动报告」与「对整批负责」列为保留，父侧第二轮依据又说四条「只有放的半边」。我的处置 = 三观全部留住（「对整批负责」原样不动；「主动报告」留「不被问也要说」这句、删掉 `Exercise responsible engineering judgment` 那段），删的只是重复与无域措辞。**裁定人 = 主 agent；裁定条件 = 读 §1 两轮依据后判「主动报告」是否整行保留；到期 = §4 用户批准前**，届时未改判即按本处置由实施轮落字。
- [上抛·待裁] 甲2 改后文把读兄弟仓的域定成「任务书点名的坐标 + 本次机制」。若主 agent 要更紧的口径（如只读本仓，兄弟仓须点名仓名与文件），请在 §4 前给出。**裁定人 = 主 agent；裁定条件 = 是否收紧到「只读本仓」；到期 = §4 用户批准前**，届时未改判即按现文落字。
- [上抛·知会] `persona-engineering.md` 是提示词文档，`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」不给它拆分义务，§8 又写明「本档不限制文档长度」；它现在是本批改面里最长的一份（`countContentLines` 557 内容行），要不要另开拆分批次由父侧定，本批不拆。
- [上抛·知会] 丙4（`normal-coding-workflow.md` 的 `**Survey existing practice**` 行）原不在 §1「normal 面纳入本批」点名的三处之内，本席按同域并入并列为待裁；§1 2026-11-19 22:28 裁定收在本批，该条首句同轮改定为 `**Survey the current state of this mechanism**`。
- [上抛·知会] 原 Leads 里「另一批在途已把该档写进自己的机读清单：`docs/batches/2026-11-19-review-precedent-basis.md`」一句已删：那批 `已核销`（台账 #2568，批档状态行 `已收口`），清单随批失效，本批无第二方在同一档上持笔。
- **甲2 保留的许可分支的场景依据**（评审轮 3 #9）：读兄弟仓的许可不是凭空的——本仓 `PROJECT-MANIFEST.json` 的 `index.publicRepos` 实声明了 `"../.thincoder"`、`"../thincoder.com"`，而 `discipline-engineering.md` 第 12 条要求「Cite only files in this repo or repos declared under `index.publicRepos`」，即引用一个已声明坐标本就以读得到为前提；删掉分支会让已声明公共源的核验路径无规则可依。依据 = 上述 manifest 声明与该条引用规则，非推测。

### 本轮 findings 处置（评审轮 2 结算后 · 修轮）

评审轮 2 结算 `pass`，未修毕的六条逐条处置如下（#1、#6 已随 normal 面并入那一轮的改面销掉，此处按现文复述结论）。

| # | 结论 | 处置 |
|---|---|---|
| 1 | 已销 | 现表已无「全文不出现新的禁止句」「net 只减不增」两句；验收第 1 条改成「三件事」，把乙1 条目正文内的界线句算作允许形态 |
| 2 | 本轮修 | §2 去掉行号坐标：乙类表按起句定位、乙类判定按条目名与逐字原文定位，`common.md` 的引用改成条目名。§1 里的行号是父侧笔，本席不改 §1 |
| 3 | 本轮修 | 乙5 判定改为两边逐字并列：common 的集合含 `architecture`，乙5 含 `costly calls`，共有 `wide scope` 与 `clashes with prior instructions` |
| 4 | 本轮修 | 甲11 改后文照留 §1「该留」表那一项的语义（缺失源进 `Leads`），只去掉 `nonblocking` 限定——甲10 之后它会读成「阻塞的缺失源入范围」，正是甲10 要修的那件事；乙1 判定段点明「当轮修」按 §1 设计要求 2 原样保留 |
| 5 | 本轮修 | `docs/core/design/PROMPT-SYSTEM.md §8.1` 删掉与 §8「公共三观的落地面是 `common.md` 的 `## Who you are` 段 base 清单」重复的半句，改指 §8 |
| 6 | 已销 | 设计档一行现列满五份，与档位结论「五份设计档」一致 |
| 7 | 本轮修 | 第三条读面副本在 `docs/core/design/LEDGER-SELF-CONTAINED.md` §3，改后为「文档读取按任务书点名的坐标走，可以读到本仓之外：读兄弟仓不当作默认勘察面。写入仍归目标项目及其批次规则；读取权限不构成写权。」；库内调研那一行同步改口为三处 |
| 8 | 本轮修 | 微批扫名域一句拆成「退役域」与「全仓另跑一遍」，四个 `.mjs` 命中写明在退役域外 |

**修轮同时核到的定位缺陷（本轮修）**：甲10／甲11／甲12 的档列原写「同档」，紧接在甲9（`knowledge/documentation-evaluation.md`）之下，读起来这三处都在该档。三处实文（`in-scope work`、`nonblocking source gaps`、`Escalate any layer`）都在 `thincoder-core/prompts/discipline-engineering.md`，档列已改成点名该档并以起句定位。实施轮按档列落字。

**上抛更新**：

- [上抛·知会] 本批改面共五份设计档：`PROMPT-SYSTEM.md` §8.1（域的定义改指 D11，只留授权面的一半）、`DOC-DISCIPLINE.md`（D11／D14 补域，D11 是域定义的唯一权威）、`CROSS-REPO-WRITE.md` §1（读面与缺失源两段，是读面域的权威）、`LEDGER-SELF-CONTAINED.md` §3（改指 CROSS-REPO-WRITE §1，不再重述）、`BATCH-LEDGER-REVIEW-UNIFY.md`（微批节退役与顺号）。评审轮 3 #5 指出的两处重述已在本轮销掉：域句归 D11，读面句归 CROSS-REPO-WRITE §1。

### 本轮 findings 处置（评审轮 3 结算后 · 修轮）

九条逐条处置如下（用户裁定：🔵 三条一并修，不留待办）。

| # | 缺陷 | 处置 | 落点 |
|---|---|---|---|
| 1 🔴 | 甲2／甲10／丙1 改后文（`at the coordinates the task names`／`only at the coordinates it names inside that one`）与 `docs/core/design/CROSS-REPO-WRITE.md` §1「读兄弟仓按任务书点名的坐标与本次机制走」不同域，验收第 7 条要求两面同义 | 四条改后文统一带上同一域：`for this mechanism`；`机制设计` 5 同步加「与本次机制」并点名 §1 为权威句；验收 2／7 的判法改为「同域」并点名权威节。设计档 §1 权威句不动——它是本批给定的域，改成迁就提示词才是反的 | 甲2、甲10、丙1、丙2、机制设计 5、验收 2／7 |
| 2 🟡 | 第 13 条 `Undeclared-repo references are missing-document findings and fail the delivery gate.` 与甲10 改后文同节并存，读成「自己补声明才能交付」 | 新增甲13：该句保留失败语义，出路写明为 re-point 或交主 agent 声明，不扩本任务范围——与甲10 同一处置 | 甲13 |
| 3 🟡 | 机读清单「越过设计时线（500 行）：本批不拆。」无命令，CODE-TIER 要求内容行数只由 `countContentLines` 计算 | 量法与逐档读数写进该行，输出见本节末 | 机读清单 `persona-engineering.md` 行 |
| 4 🟡 | §2 残留行号坐标：覆盖条目 `并收 L301／L304`、关键决策 1 `D11／D14／L334`；「上抛更新」里关于 §1 用行号做坐标的那条与 §1 现文已不符 | 覆盖条目改「第 11 条末句与第 13 条首句」；关键决策 1 改「`Rules & exceptions` 第 2 条」；失效的那条上抛已删，同节只留知会条 | 覆盖条目、关键决策 1、上抛更新 |
| 5 🟡 | 同一句两处重述：`CROSS-REPO-WRITE.md` §1 与 `LEDGER-SELF-CONTAINED.md` §3 各写一次读面域；`DOC-DISCIPLINE.md` D11 与 `PROMPT-SYSTEM.md` §8.1 各写一次「授权必须带域」 | 一处权威、另一处引用：域定义归 `docs/core/design/DOC-DISCIPLINE.md` D11「规则同轮同拍」，§8.1 改为引用；读面域与缺失源归 `docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」，`LEDGER-SELF-CONTAINED.md` §3 改为引用。两处本轮已落盘 | 两份设计档 |
| 6 🟡 | §1 待清表点名的 D14 另两句（`sweep its name in the same change`、`Close only when measured hits equal the predeclared count`）未处置 | 甲8 拆三行：甲8a 给 sweep 句补扫域，甲8b 是原有「写扫域与预期残留数」，甲8c 把收口句限定到同一域内的命中 | 甲8a／甲8b／甲8c |
| 7 🔵 | 库内调研称 D11／D14 域语义零命中，与 §1 裁定引的 D11 现文相反 | 写明是两个时点：设计开工时点零命中、本批就地补；§1 引的是补后已落盘的现文。不是两种情形，是同一句的前后两个时点 | 库内调研第二行 |
| 8 🔵 | 两处「待裁」缺 D13 三件 | 乙4 与丙4（及甲2 口径）各补：裁定人 = 主 agent · 裁定条件 = 该条自身的取舍 · 到期 = §4 用户批准前；到期未改判即按现处置由实施轮落字 | 上抛项各条 |
| 9 🔵 | 甲2 保留的许可分支无场景来源 | 场景 = `PROJECT-MANIFEST.json` 的 `index.publicRepos` 实声明 `"../.thincoder"` 与 `"../thincoder.com"`，而第 12 条要求引用只指向已声明公共源——读一个已声明坐标是既有用法的前提，删掉分支会让该核验路径无规则可依。依据写进上抛项末条 | 上抛项末条 |

**修轮同时的扫面**（finding 5、6 触及的同字面）：`coordinates the task` 于 §2 现只出现在 甲2／甲5／甲10／丙1／丙2 与验收 2／7，全部带同一把域或由任务点名的坐标本身定界——甲5 的界就是「任务点名的那个坐标」，故不重复加 `for this mechanism`；`for this mechanism` 出现在 甲2／甲4／甲10／丙1／丙2 与机制设计 5。设计档侧 `sweep` 的域句只在 `DOC-DISCIPLINE.md` D14 现文与甲8a／甲8b／甲8c 三行，无第四份副本。

**读数**（CODE-TIER 唯一尺子 = `countContentLines`）：

- 量法：`import { countContentLines } from "./thincoder-core/agent-tools/batch-tier-gate.mjs"`，逐档 `readFileSync(档, "utf8")` 传入；工作目录 = 仓根 `D:\teamcode\thincoder`。
- 输出：

```text
persona-engineering.md 557
discipline-engineering.md 472
persona-eng-coder.md 92
persona-eng-designer.md 135
documentation-evaluation.md 48
normal-coding-workflow.md 101
```

- 结论：只有 `persona-engineering.md` 越 500 行设计时线；不拆的理由与台账处置见机读清单该行。

### 本轮 findings 处置（评审轮 4 结算后 · 修轮）

九条逐条处置：评审轮 4 四条（🟡 2 · 🔵 2），§5 披露五条（🔴 1 · 🟡 4，其中 🔴 那条经父侧 2026-11-19 裁定为设计缺陷、转本席修 §2）。

| # | 缺陷 | 处置 | 落点 |
|---|---|---|---|
| 4-1 🟡 | 验收第 1 条写「补一句界线（乙1 … 是唯一一处）」，而甲10 `never top this task's scope up with it`、甲13 `never widen this task to make the reference legal`、丙2 `never a top-up of this task's scope` 也是界线句 | 验收第 1 条改为「界线句共四处、同一条界线」，四句逐条点名 | 验收第 1 条 |
| 4-2 🟡 | 机制设计 6 说「两面改后语同义」，甲2 写 `the task book names`、丙1 写 `the task names`——域来源不同 | 丙1 改后文改成与甲2 同一个域来源；机制设计 6 点名两面共用的域来源与缺失源出路 | 丙1、机制设计 6 |
| 4-3 🔵 | 「设计档落点判定」按节号指 `§2.18`，删后顺号让 §2.18 变成「冻结窗」 | 改按节名「微批」指认，并写明删后 §2.18 是「冻结窗」 | 设计档落点判定 |
| 4-4 🔵 | 「退役后…都没有落点」与同节处置表「护栏语义不丢：`PROMPT-SYSTEM.md` §9 是同一句」相抵 | 改为「没有属于自己的落点」，并写明护栏语义由 §9 承担 | 设计档落点判定 |
| 5-1 🔴 | 丙2 要缺失源报 `Leads`，丙3 写 `not recorded, not acted on`——同一情形两个相反处置；工程面已由甲11 统一，两面读法相反 | 丙3 只改缺失源与噪声的出路，两个主语、`out of scope`、`reading ≠ writing` 照留 | 丙3；理由见下段 |
| 5-2 🟡 | 丙1 写 `coordinates that mechanism names inside it`，甲2 与 `CROSS-REPO-WRITE.md` §1 写任务书点名的坐标 | 与 4-2 同一处改字：一棵句子、一个域来源 | 丙1 |
| 5-3 🟡 | `persona-engineering.md` 的 `Include relevant public-source coordinates in design-round dispatches, especially independent doc repos.` 未进处置表，比甲5 收窄后的口径宽 | 新增甲14：派发时写「本次机制涉及的已声明公共源坐标」，不再写「相关公共源、尤其独立文档仓」这一整类 | 甲14 |
| 5-4 🟡 | 普通面只有「未声明引用即失败」，缺甲13 的出路（改指 ∥ 交主 agent 声明 ∥ 不扩本任务） | 新增丙5：失败语义照留，同一句补上甲13 的三条出路 | 丙5 |
| 5-5 🟡 | `DOC-DISCIPLINE.md` D14 写「扫域由执行者写死、写进任务书」，甲8a／甲8b 写 `the sweep domain the task book gives`——谁定扫域是两个角色 | 设计档 D14 改为「扫域由任务书给出」，执行者照它写死；提示词面不动（甲8a／甲8b 已是这个口径） | `docs/core/design/DOC-DISCIPLINE.md` D14「退役对象一次扫完」 |

**5-1 为什么改丙3 而不是丙2**：甲10／甲11 与 `docs/core/design/CROSS-REPO-WRITE.md` §1 第二段已把「缺失源报 Lead、不并入范围」定为这把域的唯一出路，工程面已按此落字。改丙2 就要把三处工程面连设计档一起改回「缺失源不记录」，方向与本批目标相反。

丙3 在 §1 设计要求 2 里被列为「不改」，上一轮据此放它原样。父侧 2026-11-19 裁定（§5「父侧裁定」段）认定丙2／丙3 相抵是设计缺陷、修法走 §2 表与验收判法，本轮据此改丙3。

丙3 原句两头都不对：对缺失源与丙2 相反，对路过噪声与 `discipline-normal.md` 的 `**Out-of-scope items are not recorded**` 相反。本轮把它拆成两类，各归各的机制。

与 §1 设计要求 2「不要重写它」的关系：改的是两类对象各自的出路那句，`out of scope` 与 `reading ≠ writing` 照留，主收窄方向未变。

**甲14／丙5 的语义落点**：甲14 归 `docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」读面段的「任务书点名的坐标」——派发时把这些坐标写进去，读域才有来源。丙5 归同节第二段的缺失源／未声明引用同一把域（报 Lead、不扩本任务）。两处都不新增设计档。

**本轮库内调研**：`grep` 查 `not recorded|independent doc repos|coordinates that mechanism names` 于 `thincoder-core/prompts` → 命中六处，分布如下：

- 本批改面三处：`persona-engineering.md` 的 `Include relevant public-source coordinates … especially independent doc repos`（甲14 现文）；`knowledge/normal-coding-workflow.md` 的 `coordinates that mechanism names`（丙1 现文）与 `not recorded, not acted on`（丙3 现文）。
- 改面外三处：同档 `### Docs self-contained` 第 2 条「缺失层」的 `not recorded, not acted on`；`discipline-normal.md` 的 `Out-of-scope items are not recorded`；`advisor-design.md` 的 `A missing line` 那一行——都不是缺失源那一句，按 Leads 规则不动。

**落地后判据**（评审与实施轮共用）：`especially independent doc repos` 与 `coordinates that mechanism names` 于 `thincoder-core/prompts/` 零命中；`not recorded, not acted on` 于 `knowledge/normal-coding-workflow.md` 只剩 `### Docs self-contained` 第 2 条「缺失层」那一处，缺失源那一处随丙3 消失。

**上抛更新**：

- [上抛·待裁] 5-1 的改字触到 §1 设计要求 2「不要重写它」。裁定人 = 主 agent；裁定条件 = 是否准这处改丙3 而非改丙2（准 = 按丙3 改后文落字；不准 = 丙3 恢复 `not recorded, not acted on`，同时改甲10／甲11／丙2 与 `CROSS-REPO-WRITE.md` §1 第二段，改面更大）；到期 = §4 用户批准前，届时未改判即按现文落字。
- [上抛·待裁] 甲14 与丙5 是本轮新加的两处改字，不在 §1 点名的清单里，来源是 §5 披露的「其余四处」中的两处（父侧已写明交设计席判）。裁定人 = 主 agent；裁定条件 = 是否收在本批；到期 = §4 用户批准前，届时未改判即按并入处置落字——改判时处置表删这两行，验收第 2／7 条与机读清单同步少两处。
- [上抛·知会] 设计档 `docs/core/design/DOC-DISCIPLINE.md` D14「退役对象一次扫完」已按 5-5 改指任务书为扫域来源，与提示词面甲8a／甲8b 字面一致；这一笔在 doc face，与 §2 本轮改动同批。

### 本轮 findings 处置（评审轮 5 结算后 · 修轮）

六条逐条：🟡 4 · 🔵 2。

| # | 缺陷 | 处置 | 落点 |
|---|---|---|---|
| 1 🟡 | 甲6 改后文 `inside the mechanism this change touches` 把域的判定交给模型自己，与 `docs/core/design/DOC-DISCIPLINE.md` D11「域由本次任务给出（任务书点名的机制、受影响文件或受影响节）」、验收第 1 条「补「域由任务面给出」」不同域 | 甲6 改后文改成 `inside the mechanism the task book names`，域来源与甲2／甲10 同一句 | 甲类表甲6 行 |
| 2 🟡 | `docs/core/design/PROMPT-SYSTEM.md` §8.1 把「为什么由任务面给」派给 D11，而 D11 的为什么讲的是留一层不改，接不住这句 | §8.1 只把「域是什么、由谁给出」派给 D11「规则同轮同拍」；为什么没有域授权不成立，留在 §8.1 自己的末句 | `docs/core/design/PROMPT-SYSTEM.md` §8.1（本轮已改） |
| 3 🟡 | 甲9 改的是经 `{{knowledge:documentation-evaluation}}` 内联的共享档，验收第 5 条只断言 `common.md` 文件未改，未按 requirements §10 逐笔列受影响角色 | 新增「甲9 的受影响角色」：三个主会话 ＋ 六个子代理 ＋ `knowledge get`，`consult`／`advisor` 不在其中；验收第 5 条改判 base 清单零增删与该主题改后文在盘 | 甲类表后、「验收对照」第 5 条 |
| 4 🟡 | 评审轮 2 结算表第 2 条尾句「见下「上抛更新」」指向的条目已随评审轮 3 修轮删除 | 尾句改为「§1 里的行号是父侧笔，本席不改 §1」，不留死指针 | 评审轮 2 结算表第 2 行 |
| 5 🔵 | §1、§2 的骨架占位行仍在盘 | §2 三条占位行删除；§1 那条是父侧笔，见下「未收」 | §2 头部 |
| 6 🔵 | 机读清单列了六份 `.md` 提示词档，还给 `persona-engineering.md` 写了 500 行档位处置；而 `docs/core/standards/CODE-TIER.md` §1 写「对象是源代码文件和测试文件，不是文档」、§8 写「本档不限制文档长度」 | 机读清单只留本批唯一的代码档 `docs/batches/2026-11-19-narrow-authorization.test.mjs`；六份提示词档改成表下散文行，写明不适用 500／800 两条线；档位理由挪进「上抛·知会」 | 机读清单 |

**修后需重落的一处**：甲6 改后文与 §5 已在盘的逐字不同（盘上是 `inside the mechanism this change touches`）。实施轮按本表重落后，该串于 `thincoder-core/prompts/` 应零命中。

**未收，交父侧**：§1 头部的骨架占位行仍在盘，那是主 agent 的笔，本席不改 §1。

### 本轮 findings 处置（评审轮 6 结算后 · 修轮）

**父侧纠正裁定**：撤销「给 `discipline-normal.md` 的 `Task boundary & finding discipline` 补 Leads 出口」一步，改面回到该档并入之前的那一组，逐档见「受影响文件」与机读清单。

理由（父侧原话口径）：该档 `**Out-of-scope items are not recorded**` 带自己的 Why——`one glance cannot tell real from not, and what gets written down is only a "suspicion"; once it enters the todo list it is treated as a fact.`——是有意的设计选择，不是缺陷。

真正冲突的只有丙3 里的 `noise seen in passing` 一词：它与该档枚举里的 `inconsistencies noticed in passing` 是同一类对象。

缺失源不属 out-of-scope：它是任务书点名要用的源，与当前任务直接相关，走 `Leads` 与该档第 9 行不冲突，也与丙2 一致。

| # | 缺陷 | 处置 | 落点 |
|---|---|---|---|
| 1 🔴 | 丙3 与 `discipline-normal.md` 的 `**Out-of-scope items are not recorded**` 对路过噪声给出相反处置 | 丙3 拆两类：缺失源走 `Leads`（对丙2），路过噪声不记录（对该档第 9 行与它的 Why）；`discipline-normal.md` 不加出口、不改字 | 丙类表丙3 行 |
| 2 🟡 | 丙4 现文列不是逐字 | 由 §1 2026-11-19 22:30 裁定取代：现文列取盘上逐字，改后文只改首句，`align first` 与两条义务句都不进提示词 | 丙类表丙4 行 |
| 3 🟡 | 「微批通道退役」写「共十二行」，手数不是读数 | 删去该读数，改按起句与止句指认整块 | 微批通道退役 |
| 4 🟡 | 机读清单唯一一行的分拆方案格为 `—` | 保留 `—`：该档设计时 324 内容行（`countContentLines`，2026-11-19 量）≤ 500，按 `docs/core/standards/CODE-TIER.md` §2.1「`≤ 500`：不进入拆分讨论，不写「因此不拆」的冗余结论」；收口线由收口面自量（`docs/core/design/DOC-CHECK.md` §8.3） | 机读清单表下说明行 |
| 5 🟡 | `退役后它在需求档、设计档、提示词面都没有属于自己的落点` 与需求档同节那条小批许可句相抵 | 改述：退役的是这条通道自己的条文；它治的那件事现由设计档 §9 与四步流程、评审链、凭证门承载；需求档那条空授权句另按本批裁定整行删除（甲15） | 微批「设计档落点判定」 |
| 6 🔵 | §1 骨架占位行仍在盘 | §1 是父侧笔，本席不改；已在报告里点名 | 未收，交父侧 |

**丙4 的最终形态**：现文列与改后文只差首句——`**Survey the existing practice of the mechanism this task names**` → `**Survey the current state of this mechanism**`，勘察对象三个分句逐字不动。

`align first` 与两条义务句在盘上都不存在：`grep 'align first' thincoder-core/prompts/` 零命中，该面已由 #2568 删掉。§1 2026-11-19 22:28「丙4 补回两条义务：准」已被父侧同轮撤销，本批不把任何义务写回提示词。

**丙3 待实施轮重落**：盘上该档仍是把缺失源与路过噪声并成一类的旧句，与丙类表丙3 改后文（拆两类）不符。

**落地后判据**（评审与实施轮共用）：

- `Missing sources that block this work without being declared = named under `Leads`` 出现在 `knowledge/normal-coding-workflow.md`；`— named under `Leads`, never acted on here` 这一形零命中。
- `noise seen in passing = out of scope — not recorded, not acted on here` 同档在盘；`discipline-normal.md` 逐字未动。
- 丙4 改后文只换首句；`align first`、`to learn how the current state is built`、`no same-kind precedent` 三串于 `thincoder-core/prompts/` 零命中。

**上抛更新**：

**设计档一笔（doc face，本轮已落盘）**：`docs/core/design/CROSS-REPO-WRITE.md` §1「做法与理由」在缺失源段之后补一段，把「缺失源走 Lead」与「路过噪声按各自装配面定界」分开写。理由 = 两类对象并成一句时，同一句会对它们给出相反出路。

- [上抛·知会] 「上抛项」里 5-1 那条（是否准改丙3）已由父侧两轮裁定收口：准改丙3、不改丙2；本轮再按纠正裁定把它拆成两类，`discipline-normal.md` 保持在改面之外。
- [上抛·知会] 甲14 与丙5 已由 §1 2026-11-19 21:54 裁定收在本批，原「待裁」条不再成立。
- [上抛·知会] 丙4 的「补回两条义务」裁定已由父侧 2026-11-19 22:32 撤销：`no same-kind precedent` 属 #2568（已收口）的先例锁清除，补回与本批「清除过大授权」方向相反。实施轮按丙类表该行落字——只换首句为 `**Survey the current state of this mechanism**`，`align first` 与任何义务句都不写。

### 需求档空授权删除（用户裁定 · 纳入本批）

- **已定决定**：`docs/core/requirements/ENGINEERING-SYSTEM-OPTIMIZATION.md` 的 `- 小批可以简化勘察与文书，但不能删除状态、凭证、业务门或验证。` 整行删除。 · 用户原话：「我们目前没有按任务规模匹配流程的原则，因为模型根本不考虑这个，只考虑自己怎么方便。」 · 时间：2026-11-19 22:18

**为什么是空授权**：前半「可以简化勘察与文书」没有任何判据——什么算小批、简化到什么程度，一句都没有，模型读到的只有「我可以少做事」这一半。

后半「但不能删除状态、凭证、业务门或验证」的护栏由四步流程、评审链与凭证门各自承载，不需要它承载。

它与本批拆掉的微批通道是同一形状：一个没有另一半的三观。

**同节同类句扫描**：`grep` 查 `小批|规模|简化|轻量|减薄|可以少|档位` 于该档全文 → 命中一处，即本行本身。

`### 2.4 流程成本` 的其余三行（记录随当前批次结清、评审冻结只保护实际被审对象和当前可见写路、用户输入优先）都不是「按规模放宽」的许可句。故处置只有这一行。

**改动面与判据**（需求档是 doc face，笔在主 agent）：

| 项 | 内容 |
|---|---|
| 落点 | 该档 `### 2.4 流程成本` 内那一行，整行删除，不留替代行 |
| 判据 1 | 该行逐字从该档消失 |
| 判据 2 | `小批`／`规模`／`简化`／`轻量`／`减薄`／`档位` 六串于该档零命中 |
| 判据 3 | 该档其余各行逐字不变——本批只删这一行，不重写同节其它规则 |
| 本席未落 | 需求档写权在主 agent；本席只记改面与判据，不动该档字节 |

**删除后谁承载护栏**：设计档 `docs/core/design/PROMPT-SYSTEM.md` §9「不得为省上下文删除业务门、角色权限或验证义务」，以及四步流程、评审链与凭证门本身。需求档不再留这一句的副本。

**上抛**：

- [上抛·知会] 本行删除后，§2「设计档落点判定」原先把护栏来源指向它的一句已同轮改指 `PROMPT-SYSTEM.md` §9。
- [上抛·知会] 本批改面增加一份需求档（doc face，笔在主 agent），台账仍 #2570，不另立机制。

### 丁类：按任务规模分级的流程许可（口子清单六处 + 用户补充的第七处）

来源 = §1「用户裁定：清除所有「可以简化流程」的口子」与该节末六处清单，加用户本轮补充（第七处 = 清单第 4 处的下一行，两行并作一条处置）。判据取自用户原话：「我就是要清除那些说可以简化流程的口子，因为这种口子开着，就只会走这个了，其他一切流程都失效，请务必清理干净，我们只有一种流程，没有其他。」与「任何「在某条件下可以不完整执行流程」的表述都是口子，带护栏的也算」。

**解法性质**：丁类与甲／乙／丙三类都不同，是**整块删除**，不是补域也不只是收窄。删掉的是分支本身；分支里挂着的义务（四步流程、每任务写设计档、勘察证据行、登记需求点）不随之删除，而是变成对所有任务一律适用。所以删后没有「小任务形态」，只剩一种形态。

| # | 档 | 现文逐字 | 改后逐字 |
|---|---|---|---|
| 丁1 | `thincoder-core/prompts/knowledge/normal-coding-workflow.md`（`### Match the process to the task scale` 整节，含其下六行） | `### Match the process to the task scale` ∥ `- **The tier decides only the design doc's depth and scope, not whether to write one — every tier writes a design doc** (four steps: Requirements → Design → Development → Testing, true for any task). The design doc = the board's design doc, located via the document map.` ∥ `- Use `task` to track work for EVERY tier — one item in_progress at a time.` ∥ `- Complex (3+ steps, new features): the design doc carries requirement entries + affected surface + criteria; requirement entries also land in the requirement docs / ledger.` ∥ `- Medium (2-3 steps, refactoring): the design doc = the short form (change points + boundaries), landing in the owning design doc; a decision or completed change is recorded there (no gap-spotting trigger; small changes are documented too); the survey-evidence line sits in batch record §2. Use `task`.` ∥ `- Small (typo, one-line fix): the design doc = the minimal form (a one-line approach), still landing in the owning design doc; changes are backfilled into the owning doc (even one-line fixes land there); the survey-evidence line sits in batch record §2. Use `task`.` ∥ `- If unsure which tier, treat as complex. Under-planning costs more than over-planning.` | `### One process, whatever the task's size` ∥ `- **The four steps run for every task** — Requirements → Design → Development → Testing; the design doc = the board's design doc, located via the document map, and it carries the requirement entries, the affected surface and the criteria.` ∥ `- Requirement entries also land in the requirement docs / ledger; the survey-evidence line sits in batch record §2.` ∥ `- **No size-based form exists**: neither the design doc nor any other step shortens with the task's size.` |
| 丁2 | 同档（`### First step of any work: survey what already exists` 首行） | `**Survey first, at any tier**: before writing code / proposing an approach / changing a doc, walk this step.` | `**Survey first, in every task**: before writing code / proposing an approach / changing a doc, walk this step.` |
| 丁3 | `thincoder-core/prompts/knowledge/normal-work-management.md`（`### Ledger usage` 的 Register 条） | `- **Register** — the user states a real requirement (complex tier: 3+ steps / a new feature) ⇒ one requirement-pool row (`title` = the requirement name, `board` = the owning board).` | `- **Register** — the user states a real requirement ⇒ one requirement-pool row (`title` = the requirement name, `board` = the owning board).` |
| 丁4 | 同档（`### Batch record usage` 起段后两行，本条第 4 处 + 用户点名的下一行，并作一条） | `**Record opening trigger = complex tier** (3+ steps / a new feature); diagnostics ∥ read-only probes open none (zero-chain — no record, nothing booked).` ∥ `Small / medium changes as before: backfill the owning doc + `task`.` | `**Record opening trigger = any delivery** — a delivery opens a record whatever its size; diagnostics ∥ read-only probes that end in a delivered answer are deliveries too, and the zero-chain exemption is retired.` ∥ 第二行整行删除，无替代行：它给的「小、中改动回填文档 + `task` 即可」正是这条口子的许可句 |
| 丁5 | `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`（`### Conventions` 首条） | `- `task` tracks work for EVERY tier — one in_progress at a time; Complex (3+ steps) additionally lands a persistent list (requirement entries in requirement docs / ledger).` | 整行删除，无替代行：档位分支删后此条无剩余语义——「一次一项 in_progress」由 `task` 工具描述 `knowledge/tool-task.md` 自身承载（`Keep exactly one item in_progress at a time.`），持久清单的落点由需求档与台账承载 |
| 丁6 | `thincoder-core/prompts/persona-normal.md`（`## Main-agent role` 节，起句 `For tasks that match`） | `For tasks that match the Coding discipline's "complex" tier, plan mode is your design step; for "medium" tasks it's optional but recommended.` | 整行删除，无替代行：设计步骤在档位上是「可选」正是口子。同节上一行 `Plan before building — for complex multi-step tasks, enter plan mode first.` 改为 `Plan before building — plan mode is your design step, taken before any file is written.`，把设计步骤还给它本来的位置，不新立一条 |

**丁1 的 `task` 引用**：删掉的六行里有两处 `task`（`Use `task` to track work for EVERY tier` 与 Medium／Small 两行的 `Use `task`.`）。改后文不再提 `task`——它的存在理由见下节，不再挂档位。

**同类句扫面（判据看语义不看名字）**：`thincoder-core/prompts/` 内 `tier`／`simplif`／`scale`／`轻量`／`减薄` 五串逐处读过，处置如下：

- 进改面：上表六条。
- 留：`### Match your approach to the task type` 整节——`Bug fix`／`Feature`／`Refactoring` 是任务的**类型**，各给各自的正确做法，没有一条说「某类型可以少走一步」；`persona-normal.md` 的 `enter plan mode first` 同性质。
- 留：`advisor-design.md` 的 affected-file tier、`persona-eng-designer.md` 的档位结论、D18、`normal-delivery-collaboration.md` 的 `Reversibility tiers`、memory 分层、`tool-eng.md` 的别名——对象是代码结构、安全或工具语义，不是流程完整性。
- 留：`discipline-engineering.md` 的 `The `task` tool is available in engineering mode, as a lightweight progress checklist only.`——工具可用性，不是流程分级。

### `task` 工具在普通模式是否还有存在理由（用户本轮提问）

**结论：有，但存在理由只剩「进程内进度清单」，与流程档位脱钩；本批不退役工具。**

读盘所得（非推测）：

- 工具注册在 `thincoder-core/agent-tools/task.mjs`：`name: "task"`、`description: DESC("task")`，即工具描述取自 `thincoder-core/prompts/knowledge/tool-task.md`；该描述自身写明 `Engineering mode: `task` is available there too, as a lightweight progress checklist only - the batch record and the ledger stay the tracking authority.`，并写明 `For cross-session / project-level tracking in any mode, use `/ledger`.`——可用性与模式无关，不靠档位分支成立。
- 删完丁类后，提示词装配面仍引用 `task` 的地方只有两处，都不含档位：`normal-coding-workflow.md` 的 `- Track the debug steps in `task` — reproduce → locate root cause → fix → verify, one in_progress.`（`### Debugging strategy`），以及 `discipline-engineering.md` 的上述可用性行。
- 其余四处引用（`normal-coding-workflow.md` 的 `EVERY tier` 行与 Medium／Small 两行、`normal-delivery-collaboration.md` 的 `EVERY tier` 行、`normal-work-management.md` 的 `backfill the owning doc + `task`` 行）随丁1／丁4／丁5 一并消失。

**所以：不存在孤儿引用。**「原有条目都挂在档位分支上」只对四处成立，另两处不挂档位。退役工具要动 `agent-tools/task.mjs`、工具表与面板，是 product face 的代码改动，不在本批（本批只动提示词文本与设计语义）；是否退役交主 agent 另立一批，见「上抛」。

### 丁类的语义落点（设计档）

| 规则 | 设计档 | 节 |
|---|---|---|
| 流程只有一种，任务规模不改变任何一步，也不改变任何一步的深度 | `docs/core/design/PROMPT-SYSTEM.md` | §8.1「授权与它的界线」——授权与义务不按任务规模分级，本轮落一句 |
| 开批档的条件是「有交付目标」，不是任务规模；零链豁免退役 | `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` | §2.2「开批与绑定」，本轮落一句 |
| 需求点登记不按规模 | 同上 §2.2 同一句的推论（交付目标先于登记），不另立节 | 同上 |
| `task` 工具的存在理由 | `thincoder-core/prompts/knowledge/tool-task.md`（工具描述自身） | 不新增设计档：工具语义归工具描述 |

### 验收对照（丁类补两行）

| # | 需求点（§1 已定决定 + 用户本轮补充） | 验收判据 | 怎么判 |
|---|---|---|---|
| 9 | 清除全仓「可以简化流程」的口子（用户原话：「我们只有一种流程，没有其他。」） | 丁1–丁6 的现文在该档缺席、改后文在该档就位；`normal-coding-workflow.md` 不再含 `Match the process to the task scale`、`at any tier`、`the short form`、`the minimal form`、`treat as complex`；`normal-work-management.md` 不再含 `complex tier`、`zero-chain`、`Small / medium changes as before`；`normal-delivery-collaboration.md` 不再含 `EVERY tier`；`persona-normal.md` 不再含 `"medium" tasks it's optional`。保留项按「同类句扫面」四组逐条在盘 | 单测逐字断言 + 评审读改后六行 |
| 10 | 开批档条件不是任务规模（用户原话：「任何交付都开批档」） | `normal-work-management.md` 的开档句以 `any delivery` 起句、并以 `zero-chain exemption is retired` 收尾；同一节不再出现任何以任务规模分档的开档条件；`BATCH-LEDGER-REVIEW-UNIFY.md` §2.2 与之同域 | 单测断言 `**Record opening trigger = any delivery**` 在盘；评审读 §2.2 |

**丁类的单测补充**（同一份 `docs/batches/2026-11-19-narrow-authorization.test.mjs`）：断言上两行的缺席串与在位串；并断言 `Track the debug steps in `task`` 与 `tool-task.md` 的工具描述仍在——退役工具不在本批，删了它们才是缺陷。

### 丁类上抛与交给实施轮的两点

- [上抛·知会] 丁4 的改后文把以交付结论收尾的只读探查读成交付，经 §1 2026-11-19 22:28 裁定保留（用户原话：「这两个你的倾向对。」）：只读探查若产出可交付的结论就是交付，与「只有一种流程」同向。
- [上抛·知会] `task` 工具退役是另一批：动 `agent-tools/task.mjs`、工具表与面板属 product face 代码改动，本批只让提示词面对它的引用与档位脱钩。建议主 agent 记一条 tech todo，证据 = 本批「`task` 工具在普通模式是否还有存在理由」一节的两处存活引用。
- **设计档本轮落盘两处**（doc face，已落盘）：`docs/core/design/PROMPT-SYSTEM.md` §8.1「授权与它的界线」新增一段「授权与义务不按任务规模分级」；`docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.2「开批与绑定」新增一句「开档的条件是有交付目标，不是任务规模」。
- **实施轮要落的一处重述**：丁1 把 `### Match the process to the task scale` 整节换成 `### One process, whatever the task's size` 四行；该节标题与 `(four steps: Requirements → Design → Development → Testing, true for any task)` 的位置变了但语义未变，实施轮按改后文整节替换，不要逐行拼贴。

### 本轮处置（§1 2026-11-19 22:30 裁定 · 修轮）

**父侧撤销**：§1 2026-11-19 22:28「丙4 补回两条义务：准」已撤销（父侧原话：「你的判断对，我 22:28 那条裁定错了，现撤销」），裁定为**不补回**。

理由 = `no same-kind precedent` 属 #2568（已收口）清除的先例锁机制，补回等于推翻一笔已收口决定，且与本批「清除过大授权」方向相反。

**本轮改面**（均在 §2 既有表内就地更正，无新增条目、无新增语义）：

| # | 位置 | 改 |
|---|---|---|
| 1 | 丙类表丙4 行 | 现文列取盘上逐字；改后文只改首句，`align first` 与两条义务句整句不写 |
| 2 | 丙类引子 | 丙4 的项名由旧标头改为 `**Survey the existing practice of the mechanism this task names**` |
| 3 | 「丙4 为什么并入」两段 | 去掉「同带一句无域收尾」的旧依据与「后半…逐字不动」句；改记现文列的盘上来源与 22:28 裁定已撤销 |
| 4 | 验收「普通模式面同档补三条」首条 | 丙4 判据由「`align first` 与两条义务句逐字仍在」改为「只换首句、`align first` 零命中」 |
| 5 | 评审轮 6 结算表的丙4 行与两段 | 由 22:30 裁定取代；补记丙3 待实施轮重落 |
| 6 | 评审轮 6 结算表的判据第三条 | 三串零命中：`align first`、`to learn how the current state is built`、`no same-kind precedent` |

**评审轮 6 其余 findings 的落点**：

- 🔴#1（丙3 与 `discipline-normal.md` 对路过噪声相反）在 §2 已按 §1 22:20 拆成两类；盘上仍是旧句，由实施轮按丙类表丙3 行重落。
- 🟡#3（「共十二行」手数）§2 已无该读数。🟡#4（机读清单 `—`）保留，理由与尺子在该行。
- 🟡#5（退役落点与需求档相抵）已在「设计档落点判定」改述。🔵#6（§1 骨架占位）是父侧笔，本席不改。

**待裁（一条）**：丙1 把「读本仓」也收进任务书坐标，与同档 `### First step of any work` 的 `- **Look**: … and read it — **the design doc is a must-read**` 是否相抵。

本席读法 = 不抵：本机制的权威设计档就是本次机制的一个坐标，`must-read` 落在域内。若主 agent 要丙1 与甲2 字面同形（只约束兄弟仓），请给口径。

**裁定人 = 主 agent；裁定条件 = 本仓读取是否也收进任务书坐标；到期 = §4 用户批准前**，未改判即按现文落字。

**落地后判据**（评审与实施轮共用）：丙4 旧首句与 `align first` 于该档零命中、新首句在盘；丙3 改后文在盘，`— named under` 这一形零命中。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `discipline-engineering.md` 第 13 条「Check declared sources before designing or implementing and add blocking missing sources as in-scope work.」 versus 甲2 改后文「Read a sibling repository at the coordinates the task names, not as a default survey surface.」 |
    | 2 | 🔴 | New | 「**D11 a rule changes in every layer the same round**」 in 甲7's line, uncovered by both columns; `DOC-DISCIPLINE.md` D11「不由这条规则自己扩成全仓每一层」 |
    | 3 | 🟡 | New | 微批处置表 persona-eng-coder 行止于「the fixed zero-delta line).」; file continues「by criterion ① there is none.」 |
    | 4 | 🟡 | New | 覆盖对照第 1 行「全文不出现新的禁止句」 versus 乙1「add nothing beyond the mechanism the task names」; 第 3 行「net 只减不增」 |
    | 5 | 🟡 | New | `PROMPT-SYSTEM.md` §8「界线句随第二半一起写进该条目自己的正文」 restated in §8.1 |
    | 6 | 🟡 | New | §2「### 库内调研（本批）」 has no public-source line; `PROMPT-SYSTEM.md` 勘察证据 has one |
    | 7 | 🟡 | New | 档位结论「6 份提示词档 + 1 份单测 + 4 份设计档」 versus the six-row 机读清单 and the three named design docs; 「同批改指」 on `LEDGER-SELF-CONTAINED.md` |
    | 8 | 🟡 | New | §1「slot 1 `persona-engineering.md` 558 行」 (no command, no ruler); 档位列 conclusions only |
    | 9 | 🔵 | New | §1「第 439–450 行」 versus the block's 起句 line on disk |
    | 10 | 🔵 | New | §2「**集成差值**：零行」 with no RTM story named; `test/rtm/tooling.md`「CLI 50」 asserts no changed sentence |
    | 11 | 🔵 | New | `knowledge/normal-coding-workflow.md`「Self-containment governs writes; reading is unrestricted」 — outside the dispatch's change face |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | Unfixed | 覆盖对照第 1 行「全文不出现新的禁止句」 versus 乙1「add nothing beyond the mechanism the task names」、第 3 行「net 只减不增」 |
    | 2 | 🟡 | Unfixed | §1「父侧已读盘的条款」的 `L301`／`L304` versus 该句在本轮下移后的位置；§2「**L7 与 `common.md` 第 44–45 行**」 |
    | 3 | 🟡 | New | 乙类逐条判定「前半重合（`present options … let the human choose` 已由 common 落全）」 versus `common.md`「wide scope, architecture and possible intent clashes」 |
    | 4 | 🟡 | New | 甲11 现文「Keep nonblocking source gaps or noise under `Leads`.」 versus §1「该留」表同名一条；乙1 现文 L7 versus 设计要求 2「父侧判定该留的是 L7 当轮修」 |
    | 5 | 🔵 | New | `PROMPT-SYSTEM.md §8.1`「`common.md` 的 `## Who you are` 清单是公共三观的落地面」 |
    | 6 | 🔵 | New | 「设计档（doc face，不进机读清单）」三名 versus 档位结论「5 份设计档」 |
    | 7 | 🔵 | New | `LEDGER-SELF-CONTAINED.md`「文档读取不受仓界限制；写入仍归目标项目及其批次规则。」 |
    | 8 | 🔵 | New | 「**扫名域与处置**：域 = `thincoder-core/prompts/**` 与 `docs/**`」 versus 处置表里的四个 `.mjs` 行 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 甲2／甲10／丙1 改后文（「at the coordinates the task names」／「only at the coordinates it names inside that one」）vs `CROSS-REPO-WRITE.md` §1「读兄弟仓按任务书点名的坐标与本次机制走」、§2 机制设计 1「任务书点名的机制、受影响文件或受影响节」、机制设计 6「两面改后语同义，不各写一套（一处宽一处紧，读哪一处都能自证有理）」、验收第 7 条「同义」 |
    | 2 | 🟡 | New | `discipline-engineering.md` 第 13 条「Undeclared-repo references are missing-document findings and fail the delivery gate.」与甲10 改后文「never top this task's scope up with it」同节并存 |
    | 3 | 🟡 | New | §2 机读清单「越过设计时线（500 行）：本批不拆。」无命令；CODE-TIER「代码和测试文件的内容行数只由 `countContentLines` 计算」 |
    | 4 | 🟡 | New | §2「覆盖条目」`并收 L301／L304`、关键决策 1 `D11／D14／L334`；「上抛更新」「用 `L301`／`L304` 这类行号做坐标」已与 §1 现状不符 |
    | 5 | 🟡 | New | 读面域两处：`CROSS-REPO-WRITE.md` §1 与 `LEDGER-SELF-CONTAINED.md` §3「读兄弟仓不当作默认勘察面」；域句两处：`DOC-DISCIPLINE.md` D11 与 `PROMPT-SYSTEM.md` §8.1「跨层授权必须带一个由任务面给出的域」 |
    | 6 | 🟡 | New | §1 待清表 D14 行「`sweep its name in the same change` / `Close only when measured hits equal the predeclared count`」；§2 甲8 改的是「Write the sweep domain and expected residual count in advance.」 |
    | 7 | 🔵 | New | §2 库内调研「D11／D14 的域语义无现成落点」vs §1 裁定 #2「`docs/core/design/DOC-DISCIPLINE.md` 的 D11 已写」 |
    | 8 | 🔵 | New | §2 上抛项「乙4…请主 agent 确认这一读法」「丙4…请确认保留，或改判为不在本批」无到期条件；D13 要求三件齐 |
    | 9 | 🔵 | New | §2 甲2「Read a sibling repository at the coordinates the task names」保留的许可分支无场景来源句 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「验收对照」第 1 条「改后文只做三件事…（乙1 的 `add nothing beyond the mechanism the task names` 是唯一一处…）」 vs 甲13「never widen this task to make the reference legal.」、丙2「never a top-up of this task's scope」 |
    | 2 | 🟡 | New | §2 机制设计 6「两面改后语同义，不各写一套（一处宽一处紧，读哪一处都能自证有理）」 vs 甲2 改后文「Read a sibling repository at the coordinates the task book names for this mechanism」、丙1 改后文「read this repository at the coordinates the task names for this mechanism」 |
    | 3 | 🔵 | New | §2「设计档落点判定」「该机制在设计档的语义落点只有 `docs/core/design/BATCH-LEDGER-REVIEW-UNIFY.md` §2.18 一处」 vs 盘上 §2.18「冻结窗」 |
    | 4 | 🔵 | New | §2 微批「设计档落点判定」「退役后它在需求档、设计档、提示词面都没有落点」 vs 同节处置表「护栏语义不丢：`docs/core/design/PROMPT-SYSTEM.md §9`…是同一句」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0


### 轮次 5（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 甲6 改后文「inside the mechanism this change touches」 vs `DOC-DISCIPLINE.md` D11「域由本次任务给出（任务书点名的机制、受影响文件或受影响节）」 and 验收对照 第 1 条「在既有句体内补「域由任务面给出」」 |
    | 2 | 🟡 | New | `PROMPT-SYSTEM.md` §8.1「域是什么、为什么由任务面给，归 … D11…本条不重述」 vs D11 为什么「留下一层不改，下一个人读到旧层就照旧层做，而且没有一处会报。」 |
    | 3 | 🟡 | New | §2 甲9 row + 验收第 5 条「单测断言 `common.md` 未被本批改动」 vs `common.md` anchor `{{knowledge:documentation-evaluation}}` and requirements §10「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」 |
    | 4 | 🟡 | New | §2「本轮 findings 处置（评审轮 2 结算后 · 修轮）」row 2「§1 的 `L301`／`L304` 是父侧笔，见下「上抛更新」」 — 上抛更新 item deleted in round-3 fix |
    | 5 | 🔵 | New | §1「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」; §2「<§2 模板占位：机读清单 = 标题行…」 |
    | 6 | 🔵 | New | CODE-TIER §1「对象是源代码文件和测试文件，不是文档。」 vs §2 机读清单 persona-engineering 行; `batch-tier-gate.mjs` `const CODE_EXTS = Object.freeze([".mjs", ".cjs", ".js"])` |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 6（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `normal-coding-workflow.md`「Docs self-contained」第 3 条「Missing sources ∥ noise seen in passing that do not block the current task = out of scope — named under `Leads`」 vs `discipline-normal.md`「Task boundary & finding discipline」「**Out-of-scope items are not recorded**」＋「inconsistencies noticed in passing」 |
    | 2 | 🟡 | New | §5「落地核对（D17）」「原因是 §2 的现文列本身不是逐字」 vs §2 甲类表丙4 行现文列「- **Survey existing practice**: how similar / same-kind features are already implemented」 |
    | 3 | 🟡 | New | §2「微批通道退役（第三条裁定）」「共十二行」 vs `DOC-DISCIPLINE.md` D12「**手数不是读数，任何地方都没有容身处**」 |
    | 4 | 🟡 | New | §2「受影响文件（机读清单）」唯一一行 `docs/batches/2026-11-19-narrow-authorization.test.mjs` 分拆方案格 `—` vs `CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」 |
    | 5 | 🟡 | New | `ENGINEERING-SYSTEM-OPTIMIZATION.md` §2.4「小批可以简化勘察与文书，但不能删除状态、凭证、业务门或验证。」 vs §2「设计档落点判定」「退役后它在需求档、设计档、提示词面都没有属于自己的落点」 |
    | 6 | 🔵 | New | §1 骨架占位「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 7（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 甲6「inside the mechanism the task book names」 vs `discipline-engineering.md`「Rules & exceptions」第 2 条「inside the mechanism this change touches」 vs 单测 甲6 行的改后文列；§2 状态行「丙3 待实施轮重落」 |
    | 2 | 🟡 | New | §2 丙3「Missing sources that block this work without being declared = named under `Leads`, never acted on here」 vs 丙2「a source missing there is named under `Leads` for the main agent to declare」；§2「甲11 收掉第 13 条「非阻塞才进 Lead」的限定」 |
    | 3 | 🟡 | New | §1「凡把 `task` 挂在档位上的句子改为无档位形式，例如 `Use task to track work for EVERY tier` → `Use task to track work`」 vs §2「改后文不再提 `task`——它的存在理由见下节，不再挂档位。」 |
    | 4 | 🟡 | New | §2「结论：只有 `persona-engineering.md` 越 500 行设计时线；不拆的理由与台账处置见机读清单该行。」 vs §2「`.md` 文档，不进食档表、不适用 500／800 两条线」 |
    | 5 | 🔵 | New | §1「现文列取盘上逐字」 ∥ §1「§2 现文列应取 HEAD 版（真正的改动前），工作区中间态不是改动前」 vs §2「**现文列取盘上逐字**（§1 2026-11-19 22:30）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

- **批准方式**：对话确认「继续」，在设计评审通过后逐轮授权推进实施
- **批准范围**：本批 §2 的全部改动面，含提示词七档、五份设计档、微批通道整套退役、normal 面丙类六处
- **授权链**：评审 #2 签 `3fb7ce1e-…` → 评审 #9 签 `ed945e07-…` → 评审 #12 签 `8dea4c58-…`（当前，前两枚随设计字节变更作废）
- **未批准范围**：`persona-engineering.md` 超设计时线的拆分；本批机制之外的其余 knowledge 档
- **用户对微批通道的原话**：「微批通道早就要清理，别留着了，这是以前没清理干净的地方。」

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**

改面 = 六份提示词档 ＋ 一份批内单测，全部按 §2「逐条处置表」与「微批通道退役」的改后逐字落字，未新增条目、未新增规则。五份设计档由设计轮落盘，本席未改。

- 甲类十三处：甲1 整行删除；甲2／甲4／甲5／甲6／甲7／甲8a／甲8b／甲8c／甲10／甲11／甲12／甲13 在既有句体内补域；甲3 未动（界线保留）。
- 甲9：`knowledge/documentation-evaluation.md` C 组第 11 条末句同法收窄。
- 乙类五处：乙1 收窄并并入「不多给」界线；乙2、乙3 整行删除；乙4 只留「不被问也要说」；乙5 改为以「给建议＋理由」开头。
- 丙类：丙1（首二句）、丙2、丙4 按表落字；丙3 逐字未动。
- 微批通道：`persona-engineering.md` 十二行整块删除，第 4 条直接接写门条；`persona-eng-coder.md`、`persona-eng-designer.md` 各删整块。

**决策披露表**

| # | 决定 | 依据／理由 |
|---|---|---|
| 1 | 甲1 整行删除，不留替代行 | §2 表「整行删除，无替代行」；读面的界由第 13 条与 `CROSS-REPO-WRITE.md` §1 承担 |
| 2 | 甲11 去掉 `nonblocking` 限定 | §2 表改后逐字如此；甲10 落地后该限定会被读成「阻塞的缺失源入范围」 |
| 3 | 丙3 未动，后由修轮按父侧裁定改字 | 上一轮依 §2 明文「不改」保持原样并披露冲突；父侧 2026-11-19 裁定准改丙3，§2 修轮改定后由本轮落字，逐字见「修轮」节 |
| 4 | 微批块删 12 行后再删一条相邻空行 | 块后原有两条空行；删一条使第 4 条与写门条之间只余一段空行，与全文段落间距一致，不留残句 |
| 5 | 单测负向判法由整行相等改为子串扫描 | 评审 🔵#7：整行相等漏掉行内片段残留；改后与同档其它探针同一把尺（D15），33 断言仍全绿 |

**§2／§1 之间的设计缺陷（上一轮按裁定未落，修轮已落）**

🔴 丙2 与丙3 对「缺失源」给出相反处置。丙2 已落：「a source missing there is named under `Leads` for the main agent to declare」。

丙3 上一轮逐字未动，其末句为：「Missing sources ∥ noise seen in passing that do not block the current task = out of scope — not recorded, not acted on」，与丙2 相反；父侧裁定后 §2 改定，修轮按改后文落字（现文见「修轮」节）。

对「不阻塞的缺失源」，一句要记进 Leads、一句要求不记录；而 §1「normal 面纳入本批」设计要求 2 要的正是「首二句收窄后不与它冲突」。工程面对同一冲突已修（甲11 去掉 `nonblocking`），两面读法因此相反。这不是粉饰得过去的差异，如实记在此处。

**父侧裁定（2026-11-19）**：确认为设计缺陷，方向正确但不在当时那一轮落——改的是 §2 表与验收判法，属设计含义变更，须走设计改动与重评。上一轮据此保持丙3 与下述四处原样，不为「让验收变绿」而擅自统一口径。§2 随后经评审轮 4 修轮改定这五处，本轮按改定后的逐字落字，见本节末「修轮」。

其余四处同判未落，§2 修轮改定后本轮全部落字（逐条见「修轮」节，此处记的是当时发现的冲突）：

- 丙1b 写「coordinates that mechanism names inside it」，甲2 与 `CROSS-REPO-WRITE.md` §1 写「任务书点名的坐标」；同一读面机制的域来源不齐。
- `persona-engineering.md` 的 `Include relevant public-source coordinates in design-round dispatches, especially independent doc repos.` 未被 §2 盘查处置，与甲5 收窄后的口径宽窄不同。
- 普通面缺甲13 的出路句：只有「refused … a delivery gate fails」，没有「re-point ／ 交主 agent 声明 ／ 不扩本任务」。
- `DOC-DISCIPLINE.md` D14 写「扫域由执行者写死、写进任务书」，甲8a／甲8b 写「the sweep domain the task book gives」；谁定扫域，两处是不同的角色。

**落地核对（D17）**

上面两节即本批的落地核对。同域部分：`PROMPT-SYSTEM.md` §8.1、`DOC-DISCIPLINE.md` D11、`CROSS-REPO-WRITE.md` §1、`LEDGER-SELF-CONTAINED.md` §3，以及 BATCH-LEDGER-REVIEW-UNIFY 的微批节退役。

不同域的部分已列上；D14 与甲8a／甲8b 的口径差是提示词错还是设计目标移动，交收口与设计席判。

**单测读数**

`node --test docs/batches/2026-11-19-narrow-authorization.test.mjs` ⇒ 本轮 tests 36 · pass 36 · fail 0（尺子 = `node --test` 计数；比上一轮多 3，即修轮新增的甲14／丙3／丙5 三行断言，丙3 的「另一处 not recorded 照留」改为一条独立断言）。收口删除该档，读数留本段。

`doc_check(mode:"gate")` 指名六份提示词档 ⇒ `DOC-CHECK GATE: PASS`。本段首次写入被同一门拒（一段 302 字），同轮拆段后入盘。

**审计与评审轮次 · 终态**

| 轮 | 名称 | 结果 |
|---|---|---|
| 1 | 内部 explore 分歧审计 | 与 §2 表逐条比对：材料面零分歧；唯一指摘是本段当时无正文（已消） |
| 2 | 内部 advisor 代码评审（同步） | changes-required：🔴1 · 🟡3 · 🔵3 |
| 3 | 自修 | 🔵#7 已修（单测判法），33 断言复跑全绿 |
| — | 未修 | 🔴#1、🟡#2／#3、🔵#5／#6：均要求改 §2 表逐字或扩 §2 改面，属设计改动；按父侧裁定保持原样并披露 |

**终态：clean**（本席交付面对 §2 终稿零偏差）。🔴#1 经父侧裁定为设计缺陷，转设计席修 §2、重评后以新 token 派 fix round 落这些位置。

### 修轮（§2 评审轮 4 修轮后 · 新 token 派单）

**起因**：上一轮交付的终态把 🔴#1 与四处「未落」交父侧裁定。父侧认定为设计缺陷，§2 经评审轮 4 修轮改定五处，本轮按改定后的逐字落字。

**落字四条**（本轮唯一改面，均在既有句体内改字，未新增条目、未新增规则）：

| # | 档 | 现文（上一轮在盘） | 改后（本轮落字） |
|---|---|---|---|
| 甲14 | `persona-engineering.md` | `Include relevant public-source coordinates in design-round dispatches, especially independent doc repos.` | `Include the declared public-source coordinates this mechanism touches in design-round dispatches.` |
| 丙1b | `knowledge/normal-coding-workflow.md` | `**Reading is bounded by the task**: read this repository at the coordinates the task names for this mechanism, and a sibling repository only at coordinates that mechanism names inside it — never as a default survey surface.` | `**Reading is bounded by the task**: read this repository, and a sibling repository inside it, only at the coordinates the task book names for this mechanism — never as a default survey surface.` |
| 丙3 | 同档 | `Missing sources ∥ noise seen in passing that do not block the current task = out of scope — not recorded, not acted on; **reading ≠ writing**.` | `Missing sources ∥ noise seen in passing that do not block the current task = out of scope — named under `Leads`, never acted on here; **reading ≠ writing**.` |
| 丙5 | 同档 | `A reference to a repo you have not declared is refused: the pointer is reported as a missing document, and a delivery gate fails.` | 同句尾接 `— re-point it at a declared source, or leave the declaration to the main agent; never widen this task to make the reference legal.` |

**其余各行复核**：甲1／甲2／甲3／甲4／甲5／甲6／甲7／甲8a／甲8b／甲8c／甲9／甲10／甲11／甲12／甲13／乙1／乙2／乙3／乙4／乙5／丙1a／丙2／丙4 与微批通道三处退役，上一轮已落字，本轮逐行复核为在盘、未再改。

**同档另有他人改动（如实披露）**：六份档上并存已收口批次的未提交改动，两者都不在本批 §2 表内，不是本席所改。

其一 `2026-11-19-prompt-dedup`：`persona-engineering.md` 三处 firing-rights／digest 删句。

其二 `2026-11-19-review-precedent-basis` #2568：`persona-eng-designer.md` 三处 precedent 面、`normal-coding-workflow.md` 的 closest-precedent 面与 tier 两行。

审计一度把它们列为越界，按两批 §2 与 §5 的逐字核对后归回各自批次。

**审计与评审轮次**

| 轮 | 名称 | 结果 |
|---|---|---|
| 1 | 内部 explore 分歧审计（同步） | `DIVERGENCE TOTAL: 3`，三条全在 `persona-eng-designer.md`；核对后归 #2568 的 §2 三处与 §5 落字，本批实际分歧 0 |
| 2 | 内部 advisor 代码评审（同步） | `pass`：🔴 0 · 🟡 7 · 🔵 2；无 must-fix，两条 🟡 与本批 §2 语义相关，已上报父侧 |
| 3 | 自修 | 只修本席自己的 §5：上表四行读数与「丙3 未动」三处陈述改真，未改任何 §2 表逐字 |

**单测读数与失败面读数**

- 正向：`node --test docs/batches/2026-11-19-narrow-authorization.test.mjs` ⇒ tests 36 · pass 36 · fail 0。
- 失败面（先证能红）：把 26 条 `LANDINGS` 的现文逐条回查 `git show HEAD:<档>` ⇒ 25/26 命中，说明这些负向断言对着改前态确实会红。唯一不命中的是丙4，原因是 §2 的现文列本身不是逐字，见下「落地核对」。
- 扫面：`micro-batch`／`micro batch`／`微批` 于 `thincoder-core/prompts/**` 零命中；`docs/**` 只剩 `docs/batches/**` 的冻结批档。`every layer` 只剩两个 tool-memory 档的参数义；`in-scope work` 零命中；六串收窄探针零命中。

**落地核对（D17）**

- 同域部分：`PROMPT-SYSTEM.md` §8.1（授权带域、同一三观只落一条）、`DOC-DISCIPLINE.md` D11／D14（域与扫域由任务书给出）、`CROSS-REPO-WRITE.md` §1（读面与缺失源两段）、`LEDGER-SELF-CONTAINED.md` §3（改指 §1，不重述）——四份设计档与提示词面改后语同域，本席未改设计档。
- **一处 §2 面缺陷，交设计席**：§2 甲类表丙4 行的现文列写 `- **Survey existing practice**: how similar / same-kind features are already implemented, the matching section of an existing design doc, existing tool-face practice — to learn how the current state is built.`，该串在本档历史与盘上都不存在（`git log -S` 于该档零命中）。改前的真句是 `**align first**` 那一形加一行续行。改后文落字正确，缺的只是现文列不是逐字，单测该行因此正向有效、负向空转。
- 我未改任何设计档；`common.md` 逐字未动。

**终态：clean**。本轮改面零偏差；上一轮的 🔴#1 与四处未落已随 §2 改定全部落字。advisor 两条与本批语义相关的 🟡（丙1b 把「读本仓」也收进任务书坐标、与同档必读句相抵；「仓外／未声明引用判不判」三处两个答案）属 §2 表与机制归属的改字，按本席边界上报父侧，不在实施轮自决。

## §6 验证与收口（父代理）

### 交付核对

| 面 | 结果 |
|---|---|
| 提示词九档 | 甲1–甲16、乙1–乙5、丙1–丙5、丁1–丁7 全部落字；`full-size documents are not required`、`new mechanism ∥ major change`、`everything else lands directly` 均零命中 |
| 设计档五份 | `PROMPT-SYSTEM.md §8.1`、`DOC-DISCIPLINE.md` D11／D14、`CROSS-REPO-WRITE.md §1`、`BATCH-LEDGER-REVIEW-UNIFY.md` 微批退役、`LEDGER-SELF-CONTAINED.md §3` 全部落盘 |
| 需求档一份 | `ENGINEERING-SYSTEM-OPTIMIZATION.md` §2.4「小批可以简化」整行删除，同档 `简化\|小批\|规模\|从简\|酌情` 六串零命中 |

### 表外改动三条（裁定带出，非 §2 表内）

| # | 位置 | 依据 |
|---|---|---|
| 甲16 | `discipline-engineering.md` 四步流程第 1 条尾句删 `; full-size documents are not required.` | §1 22:44 ① |
| 丁7 | `normal-work-management.md` 路由句整句重写为 `design first, then act.` | §1 22:45 |
| 丁1c | `normal-coding-workflow.md` 的 `- Use `task` to track work.` | §1 22:44 ② |

三条都是父侧裁定执行，逐字可查、缺席断言齐备，收口按表外改动记账，不冒充表内。

### §2 记录滞后三处（终态核对，不回改 §2）

1. §2 丁1 表写「改后文不再提 task」，盘上为 `- Use `task` to track work.`
2. §2 状态行写「丙3 待实施轮重落」，盘上丙3 已按拆两类落定
3. §2 机读清单写「324 内容行」，该档现为 509 行（仍 ≤800 线）

记录滞后不影响盘面，按 D7 记于此。

### 单测与集成

- 批内单测 `docs/batches/2026-11-19-narrow-authorization.test.mjs` **57/57 通过**（#21 交付读数），按测试纪律在收口后删除
- 集成差值 **零行**：本批不改任何被集成用例断言的面；`test/RTM.md` 的 CLI 50-1、50-4 断言 `## Knowledge topics` 与 `topic-bash.md` 正文，本批未动

### 交付门

`DOC-CHECK GATE: PASS`——六份变更文档，gate 模式，判定范围为本批改动区。

### 落地核对

**落地核对：无。** 被删改句在提示词之外的命中全在 `docs/batches/**`，没有一条设计文档的句子因本批落地而不再成立。

### 本批撤销的父侧裁定三笔

1. 22:20「给 `discipline-normal.md` 补 Leads 出口」——该档第 9 行自带 Why，普通面不记录是有意设计
2. 22:28「丙4 补回两条义务」——其中 `no same-kind precedent` 是 #2568 已清的先例锁机制
3. 22:26「`task` 工具退役另立一批」——工具是用户刚加回的，不在本批范围

### 知会与裁定

- `persona-engineering.md` 557 内容行超 500 线，本批不拆；按 `CODE-TIER.md` §1，该线对象是源代码与测试文件，不适用于 `.md`
- 缺失层两面差异（普通面 `not recorded`、工程面进 `Leads`）已登记，本批不改
- `task` 工具保留，`task.mjs` 与 `taskbook-block.mjs` 均未动
- 本批三次因转述而未读原文的误判（22:20／22:28／22:45 前半）已纠正并留痕于 §1

### 本批新债

**本批无新债。**
