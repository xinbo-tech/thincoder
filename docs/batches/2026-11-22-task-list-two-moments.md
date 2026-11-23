# 2026-11-22 · task-list-two-moments
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户裁定「A+C」：A = 开列钉在计划确认那一刻；C = 只留能被读者检的那半（交付时清空或删去），中间自持自弃。
> 台账 = #2638（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = a05a58bf6ad6bbd38449a5f8bb74f58f96b9dc4d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**本批对象**：`task` 清单从「四时点义务」收成「两个挂在必然事件上的时点」——开列挂计划确认，清空或删去挂交付，中间自持自弃。

**用户提问与我的回答**

- 用户原话：「"改它等于让工具常驻面承认「每档都用」"，你觉得承认每档都用，模型就会每档都用吗？」
- 回答：不会。三条依据——①描述面是能力面，不产生义务（`thincoder-core/tool-docs/task.md`「Plan and track a task list for complex multi-step work.」）；②项目自述它没有维护点会漂（`docs/core/design/TOOLS.md`「task 是第四套且没有强制维护点——忘更新与忘清空是它的常态而不是事故」）；③本批自己就是反例——四时点落进 `discipline-normal.md` 之后，我仍把列表挂到收口，是用户从界面上发现的。

**裁定**

- 用户原话：「A+C」——A = 开列钉在计划确认那一刻；C = 只留能被读者检的那半（交付时清空或删去），中间不管。
- 据此**撤回**我上一轮提的「把 `tool-docs/task.md` 首句改成 every size」：改它只换标签、不建维护点，还会让两处活描述撞设计 §9「同一义务在另一节另有副本，均为失败」。改后工具描述反而与 A+C 同口径（"complex multi-step work" ≈ 多步交付）。

**避让**

- 同目录活跃实例 cli pid=11832，台账 #2637「judge-domain」在途；本批不碰它的改动面。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成


**任务**：把 `task` 的义务收成两个时点，各自挂在一个本来就不会被跳过的动作上；中间那半明说不由纪律维护。

**设计判据（本批已实读）**

- 分工由两处判：`docs/core/design/PROMPT-SYSTEM.md` §8.2 第二种落法（读者条件写共同节头）要求时机句自足成条件形；同档 §9（一条义务只有一处副本）要求时机不并进 persona，只留形态清单。§8.6「标准层的读时机住在执行席的 persona」只作背景：动手时点随席位而变，本批把它落成槽正文里的可判条件，而不是 persona 的第二份措辞（评审轮次 4 #4）。
- 同档 §9「变更与验证」：改规则时同步需求 ∥ 运行文本 ∥ 受影响测试；一条义务只在一节出现一次，另节有副本即失败。
- `docs/core/design/TOOLS.md` §1：「task 是第四套且没有强制维护点——忘更新与忘清空是它的常态而不是事故」——这句是本批形态的直接依据：无维护点的时点不写成义务。

**四处落笔（措辞即定稿）**

**① `thincoder-core/prompts/persona-normal.md`（A：计划须列 `task`）** — 形态清单保留 `a task`，不加时机句：

```
- **A plan that omits the form a complex delivery owes** — a batch record ∥ its ledger row ∥ a `task` ∥ the owning-document update — **is not ready to confirm**: name the form in the plan itself, then ask.
  Your own draft does not waive the process, and approval of a plan that skipped it does not make the skip compliant.
  Why: the gate protects the user's ask from shrinking; it must not launder a process the delivery owes.
```

（分工按对象判：persona 管**计划要列出什么**（形态清单，`task` 是其中一项）；时机句住 `discipline-normal.md` 的 task 节。上一版把时机也写进 persona，与槽正文成同一义务的两份副本——评审 #1 已判，故撤回。评审 #1 的另一半也据此收：`discipline-normal.md` 同时装配给四个子代理场景，那些装配体没有确认门，时机句必须自足，不能写成「见上文确认门」。）

**② `thincoder-core/prompts/discipline-normal.md`（C：只留可检的两头）** — 整节替换为：

```
## Task list (a session whose tool table carries `task`)

`task` is the running checklist for a delivery that runs past one step; a batch record and the ledger, where they exist, stay the tracking authority. Two moments bind it:

- **Open it where the steps are fixed** — at the confirmation gate of a session that has one, otherwise when you state the steps you will take; the list and those steps are one set. A single-step delivery runs without one.
- **Close it at delivery** — the final reply leaves no `pending` and no `in_progress` item: every item is `done`, or gone. A list you did not keep current is dropped here, not carried.

Between those two the list is yours: nothing forces a status flip, and the list never holds two `in_progress` items at once. A list whose statuses were not kept is one to drop, not to defend.

A stale checklist on the user's screen reads as work still in flight — a claim about the delivery that nobody made.
```

（原四时点里的「每步落地当轮改状态」与「计划变更当轮重写」两句撤销：它们没有维护点，留着只生产假合规。）

**③ `docs/core/requirements/NORMAL-MODE.md` §5.2 F10** — 改为：

`多步交付（跑过一步）用 \`task\`（同时只有一条 in_progress）：**开列于计划确认那一刻**、**交付时清空或删去**（不留 pending ∥ in_progress）；中间自持自弃——不维护的清单在交付时删去，不留成漂着的状态；complex 档另建**台账条目**（跨会话持久、每条需求一条——\`/ledger\`）`

**④ 同档 §5.2 F2 与 §5.6 衔接句** — F2 的 medium ∥ small 产物句把 `+ \`task\`` 改为 `（多步时 + \`task\`）`；complex 一句不动（complex 的流程必跑过一步，`+ \`task\`` 照旧）。§5.6 衔接句的 `（中小改动：所属文档回填 + \`task\`）` 同步为 `（中小改动：所属文档回填，多步时 + \`task\`）`——否则同一份需求档对「中型要不要开清单」有两处不同答案（评审 #2）。

**不改的**

- `thincoder-core/tool-docs/task.md`：其「Plan and track a task list for complex multi-step work.」与 A+C 同口径（多步才开），改它反让两处活描述互相取消（设计 §9）。
- `discipline-normal.md` 节的读者条件「a session whose tool table carries `task`」保留：该槽也装配给工程模式的四个子代理，它们没有 `task`（设计 §8.2 第二种落法）。
- `thincoder-core/prompts/knowledge/tool-task.md`（评审 #2 的处置）：其 `Mark items done as you complete them; never mark done while tests fail or the work is partial.` 是「每步落地当轮改状态」的描述形。本批**保留**：该档答的是「这个工具怎么用」，与槽正文的「中间自持自弃」相容（自持包含按需翻状态，撤销的是强制）；若日后要彻底撤掉中间那半，该行应另批删去。

**勘察证据行**：已读 `docs/core/design/PROMPT-SYSTEM.md` §8.2 ∥ §8.4 ∥ §8.5 ∥ §8.6 ∥ §9 ∥ `docs/core/design/TOOLS.md` §1 ∥ `thincoder-core/tool-docs/task.md` ∥ `thincoder-core/prompts/knowledge/tool-task.md`（评审 #2 补读）∥ `docs/core/requirements/NORMAL-MODE.md` §5.2 F2 ∥ F10 ∥ §5.6 ∥ `thincoder-core/prompts/persona-normal.md`（确认门）∥ `thincoder-core/prompts/discipline-normal.md`（task 节）∥ `thincoder-core/prompts/knowledge/normal-coding-workflow.md` ∥ `thincoder-core/prompts/knowledge/normal-work-management.md`（评审 #1 ∥ #2 补读：这两份知识主题经 `discipline-normal.md` 首处锚内联进同一槽位，medium ∥ small 的 `+ \`task\`` 已同步为条件形）；相关 = §8.6 决定开列那半落 persona、TOOLS §1 决定中间那半不写成义务、§9 决定不再动工具描述；另读 `docs/core/requirements/TOOLS.md` §3「工程模式不提供 task；普通模式提供，只作当前步骤的轻量进度清单，追踪权威仍是批次记录与台账」——该句钉的是模式面与追踪权威，本批只改清单的两个时点，故不需同步（评审 #5）；无关 = 其余档未读到 `task` 相关义务句；库外 = 未查（无外部公共源参与）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/persona-normal.md | 确认门一条改写：形态清单保留 `a task`、不加时机句（时机住槽正文），无分拆 |
| thincoder-core/prompts/discipline-normal.md | task 节整节改写（四时点 → 两时点），无分拆 |
| thincoder-core/prompts/knowledge/normal-coding-workflow.md | medium ∥ small 的 `task` 改条件形（两处），无分拆 |
| thincoder-core/prompts/knowledge/normal-work-management.md | 一处：中小交付的 `task` 改条件形，无分拆 |
| docs/core/requirements/NORMAL-MODE.md | F10 改写 ∥ F2 的 medium ∥ small 产物句加条件，无分拆 |

**验收**

1. 装配体读回（四个读者面，含两个无确认门的子代理装配）：`assemblePrompt("normal", "normal")` ∥ `assemblePrompt("normal", "tiny")` ∥ `assemblePrompt("coder", "normal")` ∥ `assemblePrompt("explore", "normal")` 均含 `Open it where the steps are fixed` 与 `Close it at delivery`——时机句自足，不依赖该装配体有没有确认门；且**不含** `Flip the status in the same turn` ∥ `Rewrite it when the plan changes` ∥ `Four moments bind it`，也不含 medium ∥ small 的无条件整句 `更新所属文档 + `task`.` ∥ `back-fills the owning document and carries a `task` instead.`（条件形保留 `carries a `task` instead.` 这个句尾，故只核无条件整句；评审 #1 ∥ #6 ∥ 轮次 3 #1 ∥ 轮次 4 #1）。
2. persona 读回：`persona-normal.md` 的形态清单含 `a \`task\``（对象 = 计划要列什么）；且不含时机句 `A delivery that runs past one step also opens its`——时机只住槽正文，一义务一份。
3. 需求读回：F10 含「开列于计划确认那一刻」「交付时清空或删去」，且全文无「每档都用 `task`」；F2 的 medium ∥ small 产物句含「多步时 + `task`」；§5.6 衔接句含「中小改动：所属文档回填，多步时 + `task`」（评审 #3）。
4. `doc_check` 五档 PASS——`thincoder-core/prompts/persona-normal.md` ∥ `thincoder-core/prompts/discipline-normal.md` ∥ `thincoder-core/prompts/knowledge/normal-coding-workflow.md` ∥ `thincoder-core/prompts/knowledge/normal-work-management.md` ∥ `docs/core/requirements/NORMAL-MODE.md`（评审轮次 4 #3 点名）。
5. `node --test test/integration/tiny-mode.test.mjs test/integration/tool-role-fitting.test.mjs` 全绿；`node scripts/prompt-refs-check.mjs` 命中数与改动前同值（既有基线红，不读成绿门）。

**关键决策**

- 中间两个时点撤销而非改写：没有维护点的义务只制造假合规（TOOLS §1 的原话），留着就违背「规则不容例外时不留豁免句」的同一条道理。
- 开列按「跑过一步」判而不是「每档」：C 的收窄就是这一条——单步交付不开清单，也不为此负责。
- 不动工具描述面：描述写能力，纪律写义务；两边都写范围即 §9 的副本失败。
- `task` 在 F2 里只有 medium ∥ small 变条件形；complex 保留 `+ \`task\``——complex 的流程必跑过一步，条件恒成立，不必再写一次判断（评审 #4）。
- 设计层无档需同步：`docs/core/design/TOOLS.md` §1 钉的是模式可用性与追踪权威（未变），`PROMPT-SYSTEM.md` §8.2 钉的是读者条件（未变）；task 清单的时点此前也没有任何设计档声明，故本批不新增设计档条目，只按需求 F10 落运行文本（评审 #8，也是设计 §9「改规则时同步负责设计档」的处置）。

**集成增量**：无。已读 `test/RTM.md`——CLI 49「子代理只拿得到角色允许的工具动作」与 CLI 50「三档模式切换、极简提示词与知识查询」断言工具面与极简装配；CLI 59「pending task 不拖回合」断言回合完成守卫不读清单（循环行为）；三者都不观察本批改动的流程句。本批不改动业务可观察结果，也不新增产品真需要的场景（评审 #7）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `docs/core/design/PROMPT-SYSTEM.md` §9「同一义务在另一节另有副本，均为失败」 vs §2 ①「A delivery that runs past one step also opens its `task` list at this moment」∥ ②「**Open it at the confirmation gate**」 |
| 2 | 🟡 | New | `docs/core/requirements/NORMAL-MODE.md` §5.6「中小改动：所属文档回填 + `task`」 |
| 3 | 🟡 | New | ③ 目标文本「多步交付（跑过一步）用 `task`（同时只有一条 in_progress）」 vs ② 替换段全文无该约束 |
| 4 | 🟡 | New | §2 ④「complex 一句不动」 vs §2 关键决策「`task` 从 F2 的 complex 产物清单移出、改为条件附加」 |
| 5 | 🟡 | New | §2 勘察证据行「无关 = 其余档未读到 `task` 相关义务句」 vs `docs/core/requirements/TOOLS.md` §3「普通模式提供，只作当前步骤的轻量进度清单」 |
| 6 | 🟡 | New | §2 验收 1 只断言「`Flip the status in the same turn`」缺席；② 撤销的两句含「计划变更当轮重写」，无对应断言 |
| 7 | 🟡 | New | §2 集成增量点名 CLI 49 ∥ CLI 50，未点 `test/RTM.md` 的 CLI 59「pending task 不拖回合」 |
| 8 | 🟡 | New | §2 设计判据引 §9 作「同步需求 ∥ 运行文本 ∥ 受影响测试」，§9 原文首项为「负责设计档」，受影响文件表无设计档 |
| 9 | 🔵 | New | §2 仍留三行「模板占位」，其中一行称机读清单「只列代码档（源 ∥ 单测）」，其下表列三份 `.md` |

VERDICT: changes-required

计数：🔴 1 · 🟡 7 · 🔵 1（共 9 条）。定稿后重评第 1 条：同一义务在 persona 确认门与 discipline task 节各有一份，§9 的验证行判其为失败；本批 own 的验收行不覆盖这一条。

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `discipline-normal.md` §Task list「Its opening belongs to the confirmation gate, above」× 四种子代理装配无该节（`persona-coder/explore/plan/tester` 与 `common.md` 均无） |
| 2 | 🟡 | New | `prompts/knowledge/tool-task.md`「Mark items done as you complete them」∥ §2 ②「中间自持自弃」撤销的两句，勘察证据行只列 `tool-docs/task.md` |
| 3 | 🟡 | New | §2 验收 3「F10 含「开列于计划确认那一刻」…F2 的 medium ∥ small 产物句含「多步时 + `task`」」未含 §5.6 衔接句 |
| 4 | 🔵 | New | §2 验收 1「后者现只住 persona（验收 2）」与同一行的缺席断言自相矛盾 |
| 5 | 🔵 | New | 三档已含定稿四处文本，§5 实施记录为空（读数，不作裁定） |
| 轮1-#1 | 🔴 | Fixed | `discipline-normal.md` 已无「Open it at the confirmation gate」；副本形态清除（新形态缺陷见本轮 #1） |
| 轮1-#2 | 🟡 | Fixed | `NORMAL-MODE.md` §5.6「中小改动：所属文档回填，多步时 + `task`」 |
| 轮1-#3 | 🟡 | Fixed | `discipline-normal.md`「the list never holds two `in_progress` items at once」 |
| 轮1-#4 | 🟡 | Fixed | §2 ④「complex 一句不动（complex 的流程必跑过一步」∥ 关键决策「complex 保留 `+ \`task\``」 |
| 轮1-#5 | 🟡 | Fixed | §2 勘察证据行已列 `docs/core/requirements/TOOLS.md` §3 并给处置 |
| 轮1-#6 | 🟡 | Fixed | §2 验收 1 已加 `Rewrite it when the plan changes` ∥ `Four moments bind it` 缺席断言 |
| 轮1-#7 | 🟡 | Fixed | §2 集成增量已点名 CLI 59「pending task 不拖回合」 |
| 轮1-#8 | 🟡 | Fixed | §2 关键决策「设计层无档需同步」 |
| 轮1-#9 | 🔵 | Fixed | §2 三行模板占位已删 |

VERDICT: changes-required

计数：本轮 🔴 1 · 🟡 2 · 🔵 2（共 5 条）；轮次 1 的 9 条中 8 条 Fixed（#1 的副本形态清除，新形态缺陷成本轮 #1；#5 的处置理由并入本轮 #2）。

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `thincoder-core/prompts/knowledge/normal-coding-workflow.md`「**Small** = a typo ∥ a one-line fix: 读文档 → 改 → 验证 → 更新所属文档 + `task`.」∥ `discipline-normal.md` 的锚「{{knowledge:normal-coding-workflow}}」∥ 同档 §Task list「A single-step delivery runs without one.」 |
| 2 | 🟡 | New | §2 勘察证据行「无关 = 其余档未读到 `task` 相关义务句」 vs `thincoder-core/prompts/knowledge/normal-work-management.md`「A medium or small delivery back-fills the owning document and carries a `task` instead.」 |
| 3 | 🟡 | New | §2 ③ F10「不维护的清单当场删去，不留成漂着的状态」 vs §2 ② `discipline-normal.md`「A list you did not keep current is dropped here, not carried.」 |
| 4 | 🔵 | New | §2 验收 1「装配体读回（五个读者面）」下列四支 `assemblePrompt(...)`，`plan` ∥ `tester` 未列 |
| 5 | 🔵 | New | §2 设计判据「动手时点的指令住 persona 那一档——开列那半因此并进确认门」 vs §2 ①「上一版把时机也写进 persona…故撤回」 |
| 轮2-#1 | 🔴 | Fixed | `discipline-normal.md`「at the confirmation gate of a session that has one, otherwise when you state the steps you will take」自足 |
| 轮2-#2 | 🟡 | Accepted | §2 不改的「本批**保留**：该档答的是「这个工具怎么用」」 |
| 轮2-#3 | 🟡 | Fixed | §2 验收 3「§5.6 衔接句含「中小改动：所属文档回填，多步时 + `task`」」 |
| 轮2-#4 | 🔵 | Fixed | §2 验收 1 已无「后者现只住 persona」 |
| 轮2-#5 | 🔵 | Accepted | 轮次 2 该行本身（读数，不作裁定） |

VERDICT: changes-required

计数：本轮 🔴 1 · 🟡 2 · 🔵 2（共 5 条）；轮次 2 的 5 条 = 3 Fixed · 2 Accepted。定稿后重评第 1 条：改后的 F2 与 §5.6 都收成「多步时 + `task`」，但同一槽正文内联的两份 prompts/knowledge 主题仍写无条件 `+ `task``，与新加的自足句当场相反。

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | §2 验收 1「也不含 medium ∥ small 的无条件写法 `更新所属文档 + `task`.` ∥ `carries a `task` instead.`」 vs `thincoder-core/prompts/knowledge/normal-work-management.md`「A medium or small delivery back-fills the owning document and, when it runs past one step, carries a `task` instead.」 |
| 2 | 🟡 | New | §2 受影响文件表 persona-normal 行「确认门一条改写并加一句「跑过一步即开列」」 vs §2 ①「上一版把时机也写进 persona…故撤回」∥ 验收 2「不含时机句 `A delivery that runs past one step also opens its`」 |
| 3 | 🟡 | New | §2 验收 4「`doc_check` 三档 PASS」 vs §2 受影响文件表五份档（persona-normal ∥ discipline-normal ∥ normal-coding-workflow ∥ normal-work-management ∥ NORMAL-MODE） |
| 4 | 🟡 | New | `docs/core/design/PROMPT-SYSTEM.md` §8.6「标准层的读时机住在执行席的 persona」∥「每个执行席在自己的 persona 里带一句动作指令，点名 `docRoot.standards`」 vs §2 设计判据「把「什么时候开列」写进 `discipline-normal.md` 的 task 节」 |
| 5 | 🔵 | New | `prompts/knowledge/normal-coding-workflow.md`「plus a `task` when the delivery runs past one step.」∥ `normal-work-management.md`「when it runs past one step, carries a `task` instead.」∥ `discipline-normal.md`「for a delivery that runs past one step」——同一「多步才带」条件在装配文本三处 |
| 轮3-#1 | 🔴 | Fixed | `normal-coding-workflow.md`「**Small** = a typo ∥ a one-line fix: 读文档 → 改 → 验证 → 更新所属文档, plus `task` when it runs past one step.」条件形已落地 |
| 轮3-#2 | 🟡 | Fixed | §2 勘察证据行已列 `normal-work-management.md` |
| 轮3-#3 | 🟡 | Fixed | F10「不维护的清单在交付时删去」∥ `discipline-normal.md`「A list you did not keep current is dropped here, not carried.」 |
| 轮3-#4 | 🔵 | Fixed | §2 验收 1「装配体读回（四个读者面…）」与所列四支 `assemblePrompt(...)` 同数 |
| 轮3-#5 | 🔵 | Fixed | §2 设计判据已无「动手时点的指令住 persona 那一档」留任句 |

计数：本轮 🔴 1 · 🟡 3 · 🔵 1（共 5 条）；轮次 3 的 5 条全部 Fixed。
定稿后重评第 1 条：`normal-work-management.md` 的条件形把旧句尾 `carries a `task` instead.` 原样留在句内，验收 1 的缺席字面因此在设计自己定的终态上必红；要让这条绿，只能把落地句改成躲开扫描的写法，或伪造读数。

VERDICT: changes-required

### 轮次 5（评审子代理）

本轮为全量复核：六份评审面文档整份重读，轮次 1–4 的取舍不再重开。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔵 | Unfixed | 同一「多步才带 `task`」条件仍散在三处：`prompts/knowledge/normal-coding-workflow.md`「their written products are the owning-document update, plus a `task` when the delivery runs past one step.」· `prompts/knowledge/normal-work-management.md`「when it runs past one step, carries a `task` instead.」· `prompts/discipline-normal.md`「for a delivery that runs past one step」 |
| 2 | 🔵 | New | `thincoder-core/agent-tools/plan.mjs` 的 `PLAN_EXIT_REMINDER`「no need for a task list (the plan already covered that)」 vs `prompts/discipline-normal.md`「Open it where the steps are fixed」——plan 模式是普通模式 complex 档的设计步，这条注入句正落在确认门上；既有面，不在本批改动区，只作观察 |
| 轮4-#1 | 🔴 | Fixed | §2 验收 1 的缺席字面已收到无条件整句「`back-fills the owning document and carries a `task` instead.`」；盘上该句已插「when it runs past one step」，此串不再出现（全 `thincoder-core/prompts` 零命中） |
| 轮4-#2 | 🟡 | Fixed | §2 受影响文件表 persona-normal 行 =「形态清单保留 `a task`、不加时机句（时机住槽正文），无分拆」，与 §2 ① ∥ 验收 2 同口径 |
| 轮4-#3 | 🟡 | Fixed | §2 验收 4 =「`doc_check` 五档 PASS」后逐份点名五份档；本轮实跑 report 五档 PASS |
| 轮4-#4 | 🟡 | Fixed | §2 设计判据首条改为「§8.2 第二种落法…；同档 §9…」，§8.6 明写「只作背景」 |
| 轮4-#5 | 🔵 | Unfixed | 同本轮 #1 行（三处并存，读值同值） |

另核（读数，不作裁定）：验收 1 的三个缺席字面 `Flip the status in the same turn` ∥ `Rewrite it when the plan changes` ∥ `Four moments bind it` 在 `thincoder-core` 全树零命中；验收 3 的 `开列于计划确认那一刻` ∥ `交付时清空或删去` 在 F10 在场、`每档都用` 零命中；验收 5 点名的两支用例文件与 `scripts/prompt-refs-check.mjs` 均在盘；集成增量的 CLI 49 ∥ CLI 50 ∥ CLI 59 标题与 `test/RTM.md` 逐字一致；branch 的现场 = 四个子代理人格档均无 confirm 句（criterion 6b 过）。

VERDICT: pass

计数：本轮 🔴 0 · 🟡 0 · 🔵 2（共 2 条）；轮次 4 的 5 条 = 4 Fixed · 1 Unfixed（🔵，无阻断力）。

## §4 用户批准（主 agent）

- 用户裁定（原话）：「A+C」——A = 开列钉在计划确认那一刻；C = 只留能被读者检的那半（交付时清空或删去），中间不管。
- 前一轮提问与回答（原话）：「"改它等于让工具常驻面承认「每档都用」"，你觉得承认每档都用，模型就会每档都用吗？」——回答：不会；据此撤回改 `tool-docs/task.md` 的方案。
- 准予范围 = `task` 清单收成两个可检时点 ＋ 需求 F2 ∥ F10 ∥ §5.6 同步；不含工具描述面改动，不含 `PLAN_EXIT_REMINDER` 的处置。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施次序**：建档 → §2 设计 → 五轮评审 → 逐轮修 → 落笔；落笔在评审轮之间完成，下列为最终落盘面。

**五笔落盘**

1. `thincoder-core/prompts/persona-normal.md` — 确认门一条：形态清单保留 `a task`，**不加**时机句（时机住槽正文，评审 #1 判定两处并存即副本）。
2. `thincoder-core/prompts/discipline-normal.md` — `## Task list (a session whose tool table carries `task`)` 整节改写：两个时点（`Open it where the steps are fixed` ∥ `Close it at delivery`），开列写成自足条件句（无确认门的四个子代理装配也成立），中间明写「the list is yours」。
3. `thincoder-core/prompts/knowledge/normal-coding-workflow.md` — 三处：分档 Medium ∥ Small 与「medium and small 的产物」从无条件 `+ \`task\`` 改为 `when it runs past one step`（评审轮次 3 #1）；改规则节同时保留。
4. `thincoder-core/prompts/knowledge/normal-work-management.md` — 一处：中小交付句改 `and, when it runs past one step, carries a \`task\` instead.`。
5. `docs/core/requirements/NORMAL-MODE.md` — F10 改为「多步交付（跑过一步）……开列于计划确认那一刻、交付时清空或删去；中间自持自弃——不维护的清单在交付时删去」；F2 的 medium ∥ small 改 `（多步时 + \`task\`）`；§5.6 衔接句同步。

**读数**

- 装配面（尺 = `assemblePrompt(scenario, mode).prompt`）：`normal`/`normal` ∥ `normal`/`tiny` ∥ `coder`/`normal` ∥ `explore`/`normal` 四支均含 `Open it where the steps are fixed` ×1 与 `Close it at delivery` ×1；`Flip the status in the same turn` ∥ `Rewrite it when the plan changes` ∥ `Four moments bind it` 四处均 0。
- 旧无条件写法清零：`更新所属文档 + \`task\`.` ∥ `and carries a \`task\` instead.` ∥ `their written products are the owning-document update and a \`task\`.` 三串在 `normal` 装配体上各 0 命中。
- `doc_check` 五档 PASS（其间一次 REFUSED：`discipline-normal.md` 一段 319 字超 300，拆段后转 PASS）。
- `node --test test/integration/tiny-mode.test.mjs test/integration/tool-role-fitting.test.mjs`：9 例全绿。
- `node scripts/prompt-refs-check.mjs`：命中 13，与改动前同值（既有基线红，未读成绿门）。

**未做（明记，评审末轮的两条 🔵）**

- 「多步才带 `task`」三处并存（两份知识主题 + 槽正文）：本轮同值，不合并。
- `thincoder-core/agent-tools/plan.mjs` 的 `PLAN_EXIT_REMINDER`「no need for a task list (the plan already covered that)」与开列时机同刻相反：既有面、不在本批改动区，留给用户裁定。

## §6 验证与收口（父代理）

**收口读数（命令与尺见 §5）**

- 落盘面：五份档（两份槽 ∥ 两份知识主题 ∥ 需求档三处）。净效果 = `task` 义务从四时点收成两时点，开列与清空各挂一个不会跳过的动作。
- 门：`doc_check` 五档 PASS；集成 9/9；`prompt-refs-check` 13 条同值；装配四支逐条对上；旧无条件写法三串清零。
- 评审：五轮（§3 五块），末轮 🔴 0 · 🔵 2。前四轮的红点全部落在同一类错误上——「义务写两处」与「验收字面与落盘不一致」，均已在本批内收口。

**本批未收（留给后续）**

- 「多步才带 `task`」三处并存：同值，不合并（末轮 🔵 #1）。
- `agent-tools/plan.mjs` 的 `PLAN_EXIT_REMINDER` 与开列时机同刻相反（末轮 🔵 #2）：既有面，需用户裁定是否另立批次。

**测试线**：本批不改代码、无用户可见业务入口；集成面只跑回归护栏（`tiny-mode` ∥ `tool-role-fitting`），未新增用例。
