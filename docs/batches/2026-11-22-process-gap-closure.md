# 2026-11-22 · process-gap-closure
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户指令「你的提示词里有没有要求你按照流程做？…你觉得提示词缺口在哪里？给个改进建议」→ 五条缺口审计；用户批准「可以，按这个思路开始」并追加 `task` 使用约定一条。
> 台账 = #2636（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0d677d5da08566123d11166ebb33a6ac56cbf45a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**本批对象**：普通模式流程纪律的六处缺口收正，外加项目验证入口按面成文。

**缺口来源（用户提问 → 审计结论）**

- 用户问「你的提示词里有没有要求你按照流程做？」——查证：要求是有的，六处原文分别住在 `persona-normal.md`（确认门 ∥ 契约）、`knowledge/normal-coding-workflow.md`（勘察先行 ∥ 分档 ∥ 兜底句）、`knowledge/normal-work-management.md`（建档触发 ∥ 收口一行）。规则不缺席，缺席的是**执行这些规则的结构**。
- 六处缺口与处置：

| # | 缺口 | 处置落点 |
|---|---|---|
| 1 | 确认门能把跳流程洗成「已批准的契约」：提示词只约束用户要求不得缩水，不约束我自己的计划把流程写掉 | `persona-normal.md` 确认门加一条「计划未列形态即不得请确认」 |
| 2 | 分档单位是「3+ 步」，步不可数，兜底句只在自觉不确定时响 | 分档改按**可数对象**判；并收掉四份副本中的重复阈值 |
| 3 | 勘察证据行在 medium ∥ small 形态没有产物，「stay in the reply」等于无失败可判 | 中小形态仍欠一行，落在交付的回复里 |
| 4 | 引文的邻接 ≠ 同源：贴一段真读到的行，就能把旁边那句的依据挂上去 | `common.md` 证据节加「引的那行必须是该句的来源」 |
| 5 | 改规则时的检查清单只在设计档 §9，而项目禁止提示词引用档名 ⇒ 清单到不了执行席 | 内联成 `knowledge/document-writing.md` 一条义务 |
| 6 | `task` 靠自觉：中间不更新、干完不清账（用户指出「现在还有个残废的 task 列表挂在界面上」） | `knowledge/normal-work-management.md` 新增一节，四个绑定时点 |

- 项目侧一条：`thincoder/AGENTS.md` 的 Commands 段只有 `thincoder-cli` ∥ `thincoder-vscode` 两条整包套件，提示词 ∥ 文档面没有入口 ⇒ 补「验证入口（按面）」。F5 说的「按项目 AGENTS.md 的方法跑验证」正是落在这个空上。

**勘察结论（决定改动面的事实）**

- 分档阈值在仓里有**四份**副本：`docs/core/requirements/NORMAL-MODE.md` F2 ∥ 同档 §5.6「工作管理衔接」句 ∥ `prompts/knowledge/normal-work-management.md` 建档触发 ∥ `prompts/knowledge/normal-coding-workflow.md` 分档节。改单位必须四处同改，否则立即失步。
- `task` 的现有约束只有工具描述里的三条（`prompts/knowledge/tool-task.md`）：一次只一条 `in_progress` ∥ 完成才标 done ∥ 空标题被丢弃；且该档自述「A pending item neither triggers a completion push-back nor extends the turn」——**没有任何机制迫使清单收敛**，这正是缺口 6 的机制面成因。

**裁定**

- 用户批准（原话）：「可以，按这个思路开始」，并于同一条追加 `task` 使用约定一项。
- 用户对 `task` 现状的判定（原话）：「如果没有使用约定，靠模型自觉地话，它会使用，但是经常会漏过很多，比如中间不更新状态，干完了也不清task列表」。
- 本批按上批教训执行：**账先立、档先写，再动笔**。§2 写全落点与措辞后开始实施。

**避让记载**

- 同目录活跃实例（cli pid=25904）的 #2634 在本批建档时已不在未结集（该批已收口）。其改动面含两份 discipline 槽与两份 PROMPT-SYSTEM 档；本批不改这四档。

**需求变更（用户裁定，2026-11-22 15:56）**

- 用户原话：「task在tiny模式下也应该可见，如果现在不可见，那是要改的。」
- 实测（尺 = `assemblePrompt(scenario, mode).prompt`）：`normal` / `normal` 95716 字符、含 `### Task list (the running checklist)` 与四时点；`normal` / `tiny` 25369 字符、该节与四时点**全缺**，13 个 `{{knowledge:…}}` 锚未展开；`explore` / `tiny` 同缺。槽正文节（`## Batch progress and session ledger` ∥ `## Task boundary` ∥ `## Delivery report`）在 tiny 下仍在 ⇒ tiny 的可见面是槽正文，不是知识主题正文。
- 工具面佐证：`docs/core/design/TOOLS.md` §1「task 只在普通模式入表（tiny 与 normal 走同一支）」——tiny 拿得到 `task`，却读不到它的四个时点。
- 机制佐证：设计档 §8.4 的理由句「极简展开把主题正文整份删空、锚行只剩一行标识，落在 `prompts/knowledge` 里的规则在 tiny 下看不见」。
- 故 ⑦ 的落点从 `prompts/knowledge/normal-work-management.md` 改为 `prompts/discipline-normal.md` 的槽正文；④ 的读者面判断随之与 §8.4 第 289–291 行「方法那一份只进完整档；读不到方法的那一档，义务本身仍然成立」保持一致——这里放的是义务，方法仍在知识主题。

**避让范围收窄（2026-11-22 16:02）**：上面那条「本批不改这四档」随 ⑦ 改落点失效其一——`prompts/discipline-normal.md` 的槽正文正是 tiny 可见面的落点，故本批现改它；仍不改 `discipline-engineering.md` 与两份 PROMPT-SYSTEM 档。§1 前文不回改，以本条为准。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成


<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**任务**：让流程纪律在「模型自觉」之外长出结构——每条缺口都改到「可判」：要么产物必在（计划 ∥ 回复 ∥ 装配体），要么计数对象固定，要么四份副本同改。

**设计判据（本批已实读）**

- `docs/core/design/PROMPT-SYSTEM.md` §8.5「一条义务住在点名它的那一节」＋§8.6「标准层的读时机住在执行席的 persona」：动手时点的指令属于 persona 那一档，规则正文属于纪律 ∥ 知识档。
- 同档 §9「变更与验证」：改规则时同步设计档 ∥ 运行文本 ∥ 受影响测试；一条义务只在一节出现一次；台账相关各节不含自行开行的出口。**该清单只在设计档，而项目禁止提示词引用档名**（`knowledge/document-writing.md`「Keep prompt text self-contained」）⇒ 必须内联，不能写成「见 §9」。
- `docs/core/requirements/NORMAL-MODE.md` §5.2 F2 ∥ F10 ∥ §5.6「工作管理衔接」：既有阈值与 `task` 义务的需求原文，是本次四处同步的两份需求侧副本。

**八处落笔（措辞即定稿，实施按此逐字落）**

**① `prompts/persona-normal.md`（缺口 1）** — 确认门加一条，紧跟「Stated requirements are a contract」：

`- **A plan that omits the form a complex delivery owes** — a batch record ∥ its ledger row ∥ a `task` ∥ the owning-document update — **is not ready to confirm**: name the form in the plan itself, then ask. Your own draft does not waive the process, and approval of a plan that skipped it does not make the skip compliant.`

**② `prompts/knowledge/normal-coding-workflow.md`（缺口 2）** — 分档改按可数对象：

`- **Size picks the form, not the rigor**, and size is counted in objects, not in actions: **complex** = a new feature ∥ two or more normative documents ∥ any file under a discipline ∥ persona ∥ knowledge ∥ requirement ∥ design slot ∥ any change to a rule a reader must now follow.`
`  Complex runs the full 读文档 → 需求 → 设计 → 开发 → 测试 and leaves a design doc, a `task` and a ledger row.`
`  **Medium** = one code file with its own test ∥ one document whose owning section already exists: 读文档 → 计划 → 改 → 更新所属文档 + `task`.`
`  **Small** = a typo ∥ a one-line fix: 读文档 → 改 → 验证 → 更新所属文档 + `task`.` — 
`  Counting actions instead of objects is how a three-file change gets filed as one step; when the objects do not settle it, treat it as complex.`

**③ `prompts/knowledge/normal-work-management.md`（缺口 2 的副本收口）** — 建档触发删掉阈值，只留「记录扛什么」：

`**Record opening trigger = a complex delivery**, counted by the objects the workflow section names — that section decides size, this one decides what a record carries. A medium or small delivery back-fills the owning document and carries a `task` instead. A diagnostic or a read-only probe that ends in a delivered answer stays out of the record and the ledger.`

**④ `prompts/knowledge/normal-coding-workflow.md`（缺口 3）** — 中小形态仍欠一行：

`A medium or small form opens no record, and its survey-evidence line still belongs in the reply that delivers the work: it names the documents read and whether anything was relevant. No record is owed; the line is.`

**⑤ `prompts/common.md`（缺口 4）** — 证据节加引文同源（设计承载已在盘：`docs/core/design/EVIDENCE-DISCIPLINE.md` §2.4「来源层级」写着定位器 ∥ 摘要 ∥ 子代理报告 ∥ 记忆条目只是线索；本轮在该档 §3.1 逐面目标状态补一条登记，评审 #3 的可判面）：

`The quoted words must exist verbatim in the file you named, and the quoted line must be the source of **that** sentence: a section number or a finding that arrived in a summary is a locator, not a source — open it in this turn or write `unverified`.`

**⑥ `prompts/discipline-normal.md`（缺口 5 · 评审 #4 改落点）** — 改规则清单落普通模式纪律的槽正文，自成 `## Changing a rule also changes its checks` 一节：

`Sync the design doc, the running text and the affected tests in the same batch; leave the obligation in exactly one section, whose heading names it, with no copy elsewhere.`

`And keep ledger-bearing sections free of self-opening exits: a line that opens its own ledger row, or that defers work to a later batch, fails the closeout.`

落点理由：`prompts/knowledge/document-writing.md` 经 `common.md` 内联进每个场景、含工程主会话，而 `prompts/discipline-engineering.md` 的 D11（「a rule or fact changes in every place that states it」）已承载同一义务，两处并存即撞设计 §9「同一义务在另一节另有副本，均为失败」。改落槽正文后：工程侧只剩 D11；普通侧与 tiny 都读得到（槽正文在 tiny 下不被删）；`document-writing.md` 恢复原状（本轮加的那条撤销）。

**⑦ `prompts/discipline-normal.md`（缺口 6 · 用户裁定后改落点 · 评审 #1 加读者条件）** — 新增 `## Task list (a session whose tool table carries `task`)`，置于两处 knowledge 锚之后。落点依据两条：tiny 的可见面是槽正文不是知识主题正文（实测：`normal`/`tiny` 装配缺该节，而槽正文节都在）；`task` 在 tiny 的工具表里——依据 `docs/core/design/TOOLS.md`「task 只在普通模式入表（tiny 与 normal 走同一支）：它只是一份会话内的轻量进度清单」。读者条件不可省：`discipline-normal.md` 同时装配给 `explore` / `coder` / `plan` / `tester` 四个子代理场景，工程模式下这四个角色的工具表里没有 `task`（依据 `docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」），故条件写共同节头 = §8.2 第二种落法。原落点 `prompts/knowledge/normal-work-management.md` 在 tiny 下整节不可见，该节随后从那个知识主题删除。不进 `common.md`：工程模式没有 `task`（同上引）。同一义务的另一处副本 `prompts/knowledge/normal-coding-workflow.md` 的 `- Track work in the `task` list when your tool table carries it.` 同时删除，让这一义务只剩一个住址（评审 #5）。

```
`task` is the live checklist for the work in flight at every size; a batch record and the ledger, where they exist, stay the tracking authority. Four moments bind it:

- **Open it when the plan is confirmed** — the items are the plan's steps, not the file list, so each item can be checked against what was agreed.
- **Flip the status in the same turn as the step lands**: the tool call that finishes a step and the `task` call that marks it done belong to one turn. A step finished two turns ago and still `in_progress` is a stale checklist, not a pending one.
- **Rewrite it when the plan changes** — an abandoned item is dropped in the turn the direction changes; never carry an item nobody intends to do.
- **Close it at delivery** — the final reply of a delivery leaves no `pending` and no `in_progress` item: every item is `done`, or gone. A checklist still holding unfinished items is your own claim that the delivery is partial.

The tool reports that a pending item neither triggers a completion push-back nor extends the turn: nothing but this discipline makes the checklist track reality, and a stale list on the user's screen reads as work still in flight.
```

**⑧ `AGENTS.md`（项目侧）** — `## Commands` 段补按面验证入口（本档自述「只放这个仓库的事实（语言、依赖、命令、提交格式）」，命令属事实，故落这里）：

```
# Verification by face — run the one that matches what you changed
node --test test/integration/<case>.test.mjs                    # code face — one integration case
node scripts/prompt-refs-check.mjs                              # prompt ∥ doc face — document references
node prompt-fixture/run.mjs --dry-run --copies baseline,demo     # prompt face — assembly ∥ fixture, zero network
# doc face: doc_check(mode:"gate", docs=[...]) through the tool, per-batch changed region
```

**需求同步三处（`docs/core/requirements/NORMAL-MODE.md`）**

- F2：`complex（3+ 步 / 新功能）` → `complex（按可数对象判：新功能 ∥ 两份以上规范档 ∥ discipline ∥ persona ∥ knowledge ∥ 需求 ∥ 设计槽下的任一档 ∥ 改变读者须遵守的规则）`；medium ∥ small 分句同步为对象判。
- F10：句末补 `；`task` 开列于计划确认时、每步落地当轮改状态、计划变更当轮重写、交付时清空（不留 pending ∥ in_progress）`。
- §5.6「工作管理衔接」第①句的 `（3+ 步 / 新功能——中小改动：所属文档回填 + `task`）` 同步为按可数对象判。

**勘察证据行**：已读 `docs/core/design/PROMPT-SYSTEM.md` §8.5 ∥ §8.6 ∥ §9 ∥ `docs/core/requirements/NORMAL-MODE.md` §5.2 F1–F10 ∥ §5.3 ∥ §5.4 ∥ §5.6 ∥ §6 ∥ `docs/README.md` ∥ `AGENTS.md` ∥ `prompts/persona-normal.md` ∥ `prompts/common.md` ∥ `prompts/knowledge/tool-task.md` ∥ `document-writing.md` ∥ `normal-work-management.md` ∥ `normal-coding-workflow.md`；相关 = §8.5 ∥ §8.6 决定措辞落 persona 还是知识档、§9 给出内联清单内容、F2 ∥ F10 ∥ §5.6 是两处需求副本、`tool-task.md` 自述的「pending 不催不延」是缺口 6 的机制面成因；无关 = 其余未读到与流程纪律相关的义务句；库外 = 未查（无外部公共源参与）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-normal.md | 确认门加一条，无分拆 |
| thincoder-core/prompts/common.md | 证据节一句扩写，无分拆 |
| thincoder-core/prompts/knowledge/normal-coding-workflow.md | 三处：分档句整段改写 ∥ 首步节末句改写 ∥ 删去 task 指针行（该义务移入槽正文），无分拆 |
| thincoder-core/prompts/discipline-normal.md | 两处：新增 task 节（tiny 可见面）∥ 新增改规则节，无分拆 |
| thincoder-core/prompts/knowledge/normal-work-management.md | 一处：建档触发句改写；task 节移出，无分拆 |
| docs/core/design/EVIDENCE-DISCIPLINE.md | §3.1 逐面目标状态补一条登记，无分拆 |
| docs/core/requirements/NORMAL-MODE.md | F2 ∥ F10 ∥ §5.6 衔接句三处同步，无分拆 |
| AGENTS.md | Commands 段加按面验证入口，无分拆 |

**验收**

1. 阈值副本归零：`grep` 三份提示词档与需求档，`3+ 步` ∥ `3+ steps` 在「分档 ∥ 建档触发」两处表述中不再出现，且四处表述指向同一「可数对象」判据。
2. 完整档读回：`assemblePrompt("normal", "normal")` 含节头 `## Task list (a session whose tool table carries `task`)` 与四条加粗时点句（`Open it when the plan is confirmed` ∥ `Flip the status in the same turn as the step lands` ∥ `Rewrite it when the plan changes` ∥ `Close it at delivery`），并含 ①②③④⑤⑥ 六条新措辞。
2b. 反向检（评审轮次 4 #7）：两处被删的副本在盘上命中为 0——`Track work in the `task` list`（原 `normal-coding-workflow.md`）与 `### Task list (the running checklist)`（原 `normal-work-management.md`）；命中即未完成。
3. tiny 读回：`assemblePrompt("normal", "tiny")` 同样含该节头与四条时点句——这是用户本轮裁定的判据，读不到即为未完成。
4. `doc_check` 八档 PASS（`persona-normal` ∥ `common` ∥ `discipline-normal` ∥ `normal-coding-workflow` ∥ `normal-work-management` ∥ `docs/core/design/EVIDENCE-DISCIPLINE.md` ∥ `docs/core/requirements/NORMAL-MODE.md` ∥ `AGENTS.md`）。
5. `node --test test/integration/tiny-mode.test.mjs test/integration/tool-role-fitting.test.mjs` 全绿；`node prompt-fixture/run.mjs --dry-run --copies baseline,demo` 与改动前同值（装配层机检两侧同源，不是本批新门槛）；`node scripts/prompt-refs-check.mjs` 闸为**红**：改动前实测命中 **13 条**、退出码 1，本批改完须仍为 13——只核同值，不把它读成绿门。
6. F7 处置：本批不改代码，`advisor` 设计评审照跑（§3）；F5：`lint` 对 `.md` 无可执行检查，`verify` 声明在收口前给出。

**关键决策**

- 措辞落 persona 还是知识档，按 §8.6：确认门那条属于「动手前的时点」，住 `persona-normal.md`；其余是规则正文，住知识档。
- 需求层同步而不新增需求行：F2 ∥ F10 已有该义务，新增行会与它们成为同一义务的第二副本（§8.5）。
- `AGENTS.md` 只加命令、不加规则：该档自述只放事实（语言 ∥ 依赖 ∥ 命令 ∥ 提交格式）。
- 不动 `discipline-engineering.md` 与两份 PROMPT-SYSTEM 档：避让（§1 记载）。`discipline-normal.md` 因 ⑦ 改落点而改其槽正文（见 §1「需求变更」）。
- `task` 约定住 `discipline-normal.md` 的槽正文：读者面 = 普通模式全体（主会话 tiny ∥ normal 与四个子代理都有 `task`），工程模式无 `task`（依据 `docs/core/design/TOOLS.md`「task 只在普通模式入表（tiny 与 normal 走同一支）」），故不进 `common.md`；`tool-task.md` 属工具描述面，tiny 下只留常驻面，同样看不见。选家依据是**读者面与可见面**，不是「schema 面 vs 用法面」。
- ③ 与 ② 的分工：可数对象定义住 `normal-coding-workflow.md` 的分档节，触发住建档触发句并以一句指路；完整档里两段同时装配，故读者手里定义与触发都在，指路不构成自足缺口。

**集成增量**：无。已读 `test/RTM.md`——CLI 49「子代理只拿得到角色允许的工具动作」与 CLI 50「三档模式切换、极简提示词与知识查询」断言工具面与极简装配，均不观察本批改动的流程句；本批不改动业务可观察结果，也不新增产品真需要的场景。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | PROMPT-SYSTEM 设计 §8.4「落在 `prompts/knowledge` 里的规则在 tiny 下看不见」＋ §5.2「极简展开只对 `common.md` 与 `discipline-normal.md` 执行」＋ TOOLS 设计 §1「task 只在普通模式入表（tiny 与 normal 走同一支）」＋ §2 验收 2「装配体读回」 |
| 2 | 🟡 | New | PROMPT-SYSTEM 设计 §8.1「提示词里不写「某类规模的可以走短流程」这类分支」 vs normal-coding-workflow「### One process, sized depth」 |
| 3 | 🟡 | New | normal-coding-workflow「Medium and small carry no requirement entry: their written products are the owning-document update and a `task`.」∥「**Medium** = one code file with its own test」 |
| 4 | 🟡 | New | §2 验收 4「命中数仍为 13（既有基线）」 vs scripts/prompt-refs-check.mjs「OK(prompt-refs): J1/J2/J3 三式零命中」 |
| 5 | 🔵 | New | §2 验收 1–5 vs AGENTS.md Commands 段「node prompt-fixture/run.mjs --dry-run --copies baseline,demo」 |
| 6 | 🔵 | New | normal-work-management「counted by the objects the workflow section names」 vs document-writing「retain the rule's meaning in the sentence」 |
| 7 | 🔵 | New | §2 关键决策「工具档写 schema 面事实，工作管理档写用法时机」 vs tool-task.md「Keep exactly one item in_progress at a time.」 |

计数：🔴 0 · 🟡 4 · 🔵 3

VERDICT: pass

### 轮次 2（评审子代理）

> 状态行重置：第 2 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-22

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | PROMPT-SYSTEM 设计 §8.2「工程模式下这四个角色的工具表里没有 `task`」＋ NORMAL-MODE §2 F-NM3「同槽复用不得让义务句点名该读者工具面没有的工具」＋ `family-tools.mjs`「if (engineering)」分支 |
| 2 | 🟡 | New | §2 关键决策「不动两份 discipline 槽与两份 PROMPT-SYSTEM 档：避让（§1 记载）」 vs §2 ⑦ 的落点 `prompts/discipline-normal.md` |
| 3 | 🟡 | New | NORMAL-MODE §5.2 F10「每档都用 `task`」 vs §2 ⑦ 首句「`task` is the live checklist for the batch in flight」 |
| 4 | 🟡 | New | §2 验收 5「本批只核「命中数与改动前同值」」 vs `scripts/prompt-refs-check.mjs`「OK(prompt-refs): J1/J2/J3 三式零命中」 |
| 5 | 🟡 | New | `normal-coding-workflow.md`「Track work in the `task` list when your tool table carries it.」 vs PROMPT-SYSTEM 设计 §9「同一义务在另一节另有副本，均为失败」 |
| 6 | 🔵 | New | `persona-normal.md` 确认门「A plan that omits the form a complex delivery owes」已在盘逐字可见 |

计数：🔴 1 · 🟡 4 · 🔵 1

VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | §2 验收 2「含 `## Task list (the running checklist)` 的四时点句」 vs `discipline-normal.md`「## Task list (a session whose tool table carries `task`)」 |
| 2 | 🟡 | New | §2 ⑦「the final reply of a batch」 vs `discipline-normal.md`「the final reply of a delivery」；§2 ②「— and size is counted in objects」 vs `normal-coding-workflow.md`「, and size is counted in objects」 |
| 3 | 🟡 | New | `common.md`「the quoted line must be the source of **that** sentence」 vs `EVIDENCE-DISCIPLINE.md`「引文必须在被点名的文件里逐字存在」＋「**在提示词里补一条无设计承载的新规则**：否决」；§2 机读清单无设计档 |
| 4 | 🟡 | New | `document-writing.md`「**Changing a rule also changes its checks.**」 vs `discipline-engineering.md` D11「a rule or fact changes in every place that states it」＋ PROMPT-SYSTEM 设计 §9「同一义务在另一节另有副本，均为失败」 |
| 5 | 🔵 | New | `discipline-normal.md`「at every size」 vs `tool-docs/task.md`「for complex multi-step work」；⑥ 落知识主题，tiny 下不可见 |
| 6 | 🟡 | Fixed | 轮次 2 #1：节头已带读者条件「a session whose tool table carries `task`」（§8.2 落法 2 共同节头形） |
| 7 | 🟡 | Fixed | 轮次 2 #2：§2 关键决策「不动 `discipline-engineering.md` 与两份 PROMPT-SYSTEM 档：避让（§1 记载）。`discipline-normal.md` 因 ⑦ 改落点而改其槽正文」 |
| 8 | 🟡 | Fixed | 轮次 2 #3：节首句「for the work in flight at every size; a batch record and the ledger, where they exist」已覆盖 F10 的「每档都用 `task`」 |
| 9 | 🟡 | Fixed | 轮次 2 #4：§2 验收 5 已记基线「改动前实测命中 **13 条**、退出码 1」 |
| 10 | 🟡 | Fixed | 轮次 2 #5：`normal-coding-workflow.md` 已无「Track work in the `task` list」行；§2 机读清单该行写明「删去 task 指针行」 |
| 11 | 🔵 | Accepted | 轮次 2 #6：①–⑥ ⑧ 逐字仍在盘（`persona-normal.md`「A plan that omits the form a complex delivery owes」） |

计数：🔴 0 · 🟡 4 · 🔵 1（本轮新增）；上轮 6 条处置 = Fixed 5 · Accepted 1

VERDICT: pass

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | 轮次 3 #1：§2 验收 2 的节头字面量已与 `discipline-normal.md`「## Task list (a session whose tool table carries `task`)」同形 |
| 2 | 🟡 | Unfixed | 轮次 3 #2：⑦ 已收（两侧同为「the final reply of a delivery」）；② 仍未收——§2「**Size picks the form, not the rigor** — and size is counted in objects, not in actions:」vs `normal-coding-workflow.md`「**Size picks the form, not the rigor**, and size is counted in objects, not in actions:」 |
| 3 | 🟡 | Fixed | 轮次 3 #3：`EVIDENCE-DISCIPLINE.md` §3.1「**同源而非邻接**：`common.md` 那句要求引文既在被点名的文件里逐字存在，也必须正是那句断言的来源」＋ §2 机读清单「docs/core/design/EVIDENCE-DISCIPLINE.md | §3.1 逐面目标状态补一条登记」 |
| 4 | 🟡 | Fixed | 轮次 3 #4：`document-writing.md` 全文已无「Changing a rule also changes its checks」；义务只住 `discipline-normal.md`「## Changing a rule also changes its checks」，工程侧仍只 `discipline-engineering.md`「D11 a rule or fact changes in every place that states it」 |
| 5 | 🔵 | Unfixed | 轮次 3 #5 前半：`discipline-normal.md`「the live checklist for the work in flight at every size」vs `tool-docs/task.md`「Plan and track a task list for complex multi-step work.」；后半（⑥ 落点）已收——该节现于槽正文 |
| 6 | 🟡 | New | `NORMAL-MODE.md` §5.2 F2「更新所属文档 + `task`」∥「small = 错字 ∥ 一行修——读文档→改→验证→更新所属文档 + `task`」vs `normal-coding-workflow.md`「its survey-evidence line still belongs in the reply that delivers the work」；§2「需求同步三处」未给 ④ 落点 |
| 7 | 🟡 | New | §2 验收 2「并含 ①②③④⑤⑥ 六条新措辞」纯正向，无一条核被删副本不回来；判据 = `PROMPT-SYSTEM.md` §9「同一义务在另一节另有副本，均为失败」 |
| 8 | 🟡 | New | `AGENTS.md` Commands「node scripts/prompt-refs-check.mjs # prompt ∥ doc face — document references」vs 脚本自述「命中 ⇒ FAIL（exit 1）；清零 ⇒ OK（exit 0）」＋ §2 验收 5「改动前实测命中 **13 条**、退出码 1」——入口不带基线 |

计数：🔴 0 · 🟡 4 · 🔵 1（本轮新增 = 🟡 3 · 🔵 0）；轮次 3 五条处置 = Fixed 3 · Unfixed 2

VERDICT: pass

## §4 用户批准（主 agent）

- 用户批准（原话）：「可以，按这个思路开始，我还想加上关于task在这个过程中的使用，因为如果没有使用约定，靠模型自觉地话，它会使用，但是经常会漏过很多，比如中间不更新状态，干完了也不清task列表，比如现在，就还有个残废的task列表挂在界面上。」
- 用户裁定（原话）：「task在tiny模式下也应该可见，如果现在不可见，那是要改的。」
- 准予范围 = 六处流程缺口收正 ＋ 项目验证入口按面成文 ＋ `task` 使用约定；含评审驱动的两次落点变更（⑥ 与 ⑦ 落槽正文）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施次序**：本批先建档（§1 ∥ §2）再动笔，中途因用户裁定与三轮评审改过两次落点；下列为**最终落盘面**。

**九笔落盘**

1. `thincoder-core/prompts/persona-normal.md` — 确认门加一条（计划未列形态即不得请确认；批准不使跳过合规）＋ 一条 `Why`。
2. `thincoder-core/prompts/common.md` — 证据节句尾扩写：引文必须正是该句的来源，摘要在的小节号是定位器不是来源。
3. `thincoder-core/prompts/knowledge/normal-coding-workflow.md` — 三笔：分档改按可数对象（三档形态与「按动作数计」的失败模式）∥ 中小形态仍欠勘察证据行 ∥ **删去** `- Track work in the \`task\` list when your tool table carries it.`（义务移入槽正文）。
4. `thincoder-core/prompts/knowledge/normal-work-management.md` — 建档触发删掉阈值改指分工句；**移出** task 节（原文已删净）。
5. `thincoder-core/prompts/discipline-normal.md` — 两笔：`## Task list (a session whose tool table carries \`task\`)`（四时点，节头带读者条件 = §8.2 第二种落法）∥ `## Changing a rule also changes its checks`（两段，设计 §9 清单内联）。
6. `docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 — 补一条逐面登记「**同源而非邻接**」，判据指回本档 §2.4。
7. `docs/core/requirements/NORMAL-MODE.md` — F2（可数对象判 ＋ medium ∥ small 补「交付勘察证据行」）∥ F10（`task` 四个时点）∥ §5.6 衔接句。
8. `AGENTS.md` — `## Commands` 段补「Verification by face」四行，并为 `prompt-refs-check` 一行标基线口径。
9. **撤回**：`thincoder-core/prompts/knowledge/document-writing.md` 一条加过又删（评审轮次 3 #4 判定它与 `discipline-engineering.md` 的 D11 在工程装配里重复），净改动为零。

**读数**

- 装配面（尺 = `assemblePrompt(scenario, mode).prompt`）：`normal/normal` 95701 字符（task 节在 ∥ 改规则节 ×1 ∥ 旧指针已清）；`normal/tiny` 26973（task 节在 ∥ 改规则节 ×1）；`engineering/normal` 124147（task 节**缺** ∥ 改规则节 **×0** ∥ D11 在）；`explore/tiny` 22883（两节均在）。⇒ 用户裁定（tiny 可见）达成；§9 单副本在工程面成立。
- `doc_check` 八档：先两次 **REFUSED**（`normal-work-management.md` 第 41 段 361 字 ∥ `discipline-normal.md` 第 18 段 330 字，均超 300），各拆段后 **PASS**。
- `node --test test/integration/tiny-mode.test.mjs test/integration/tool-role-fitting.test.mjs`：9 例全绿（三轮各跑一次，读数同）。
- `node scripts/prompt-refs-check.mjs`：命中 **13**／退出码 1，与改动前同值（既有基线红，未读成绿门）。
- 反向检（评审轮次 4 #7）：`Track work in the \`task\` list` 与 `### Task list (the running checklist)` 在提示词面与文档面命中 **0**。
- 阈值副本：`3+ 步` ∥ `3+ steps` 在状态档（需求 ∥ 设计）与提示词面 **0** 命中；仅过程档（批档引旧文）仍有引用。

**未做（明记）**

- `thincoder-core/tool-docs/task.md` 的用途句仍是 "for complex multi-step work"（评审轮次 4 #5 的 🔵 前半）：工具描述面不在本批域内，且改它要判「常驻面能不能写适用范围」，留作待定。
- §2 ② 引文行尾的游离 `— `（纯排版残留）未清：记录已近冻结，改它不增信息。

## §6 验证与收口（父代理）

**收口读数（命令与尺见 §5）**

- 落盘面：六份提示词档 ＋ `docs/core/design/EVIDENCE-DISCIPLINE.md` ＋ `AGENTS.md` ＋ `docs/core/requirements/NORMAL-MODE.md` 三处同步；净新增两节（task ∥ 改规则），`document-writing.md` 净改动为零。
- 门：`doc_check` 八档 PASS（其间两次按 300 字判据拆段后重跑）；集成 9/9；`prompt-refs-check` 13 条与改动前同值；反向检 0；装配四面读数逐条对上（tiny 可见 ∥ 工程面零重复）。
- 评审：四轮（§3 四块，末轮 🔴 0 · 🟡 4 · 🔵 1）。四条 🟡 已收口——② 引文漂移改为逐字同形、F2 为 medium ∥ small 补「交付勘察证据行」、验收补反向检、`AGENTS.md` 验证入口补基线口径。

**本批未收（留给后续）**

- `thincoder-core/tool-docs/task.md` 的用途句 "for complex multi-step work" 与 F10「每档都用 `task`」的口径差（末轮 🔵）：需先裁定工具常驻面能不能写适用范围。
- §2 ② 行尾的排版残留 `— `：纯排版，不增信息。

**测试线**：本批不改代码、无用户可见业务入口；集成面只跑回归护栏（`tiny-mode` ∥ `tool-role-fitting`），未新增用例。
