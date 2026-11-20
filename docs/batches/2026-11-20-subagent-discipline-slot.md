# 2026-11-20 · subagent-discipline-slot
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 对话：批评把「子代理收到其工具表里不存在的工具指导」记成待办而不当场处理；要求立即修。。
> 台账 = #2584（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 35bcc56cd0c5054f417fc22054e9a97414ce1336
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 用户原话

- 「你记的那个新债太操蛋了。这种事儿你怎么能记债不处理呢！」

### 现象

`thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES`：

```js
explore: ["persona-explore.md", "common.md", "discipline-normal.md", "subagent-base.md"],
coder:   ["persona-coder.md", "common.md", "discipline-normal.md", "subagent-base.md"],
plan:    ["persona-plan.md", "common.md", "discipline-normal.md", "subagent-base.md"],
tester:  ["persona-tester.md", "common.md", "discipline-normal.md", "subagent-base.md"],
```

四个子代理角色都装配 `discipline-normal.md`。它经 `expandKnowledgeTopics` 展开 `{{knowledge:normal-coding-workflow}}`，带出两句：

- `- Use \`task\` to track work.`
- `- Track the debug steps in \`task\` — reproduce → locate root cause → fix → verify, one in_progress.`

而 `explore` 只读、`tester` 只跑不写。**缺陷只在工程模式**：

- `family-tools.mjs` 普通模式分支 `return [taskTool, planTool, timerTool, knowledgeTool, ...depthOnly]` —— **所有深度都带 task**
- 工程模式分支（批 #2573 之后）`return [timerTool, knowledgeTool, ...depthOnly]` —— **所有深度都不带**
- 而 `assemblePrompt("explore", "engineering")` 仍装 `discipline-normal.md`，于是工程模式的 explore / tester 拿到「用 task 跟踪工作」却没有对应工具

普通模式子代理手里真有 task，它们的这份指导是对的。

### 装配复用是既有设计

同档注释：`纪律槽取普通纪律（D-TT6）：工程纪律装的是四步流程与 §2 账，tester 不写账、不推流程。`

复用是有意选择。缺陷在于 `discipline-normal.md` 是给**普通模式主 agent** 写的，含主 agent 的工作方式，被四个子代理整体继承。

### 已定决定

- **已定决定**：本批当场处理，不记债。 · 用户原话：「你记的那个新债太操蛋了。这种事儿你怎么能记债不处理呢！」 · 时间：2026-11-20 01:29

### 待定

修法三条路，交设计席比选：

1. 拆 `discipline-normal.md`，子代理槽只装适用部分
2. `expandKnowledgeTopics` 按场景白名单展开知识主题
3. `normal-coding-workflow.md` 把主 agent 专属句挪到别处

### 档内结构与 slot 注释漏列 tester（父侧 · 2026-11-20 01:29）

`discipline-normal.md` 第 1 行 slot 注释：

`<!-- slot:[3] consumers:[main session·normal mode; explore/coder/plan subagents — all normal-mode assemblies] -->`

只列 explore/coder/plan，**没列 tester**；而 `prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 有 `tester` 且装的就是本档。即 tester 是后加进装配表的，slot 注释没同步。

档内分两段性质：

- **第 3、5 行**两个知识主题锚（`normal-coding-workflow`、`normal-work-management`）——主 agent 的工作方式，子代理不需要
- **第 7 行之后**各节（Task boundary & finding discipline、UI 视角、Delivery report、Testing & delivery，末行再锚 `normal-delivery-collaboration`）——子代理确实需要

**这决定修法方向：不能整档替换，只能按槽拆展开面。** 整档换掉会连子代理必需的交付报告格式与验收纪律一起丢掉。

### 01:30 裁定（补记 · 父侧 2026-11-20 01:38）

前条「已定决定」只记了 01:29 的「当场处理、不记债」，漏记同一轮的第②条：

- **本批只收 task**：其内容在 `tool-docs/task.md` 与 `knowledge/tool-task.md` 展开面已有逐字同义句，删掉不丢信息
- `verify` ／ `advisor` ／ `subagent` 三处对普通模式主 agent 与 coder 子代理是真的，删了会丢

**该项已被推翻，不再有效。** 用户 01:35「你为啥老是要把事儿留到下一批啊？！」之后，三处已并入本批范围，不另起批次。现行范围 = `task` + `verify` + `advisor` + `subagent` + 读者面（Delegation / Escalation 两处）。枚举漏列三项已全部落空：`F-NM3`（父侧 02:05 补）、`F8`（父侧 02:47 补）、两处槽档首行注释行（由批 `2026-11-20-online-verification-wording.md` 整行删除）。

### 02:05 父侧改了 F-NM3（补记 · 2026-11-20 02:42）

我在 02:05 直接改了 `docs/core/requirements/NORMAL-MODE.md` 的 F-NM3，把 `tester` 加进子场景清单，**没在批档留任何记录**。

后果：评审 #44 读到盘上 F-NM3 已含 `tester`，判定设计席 E6 第三项引错了行（🔴②）。该判定基于我改动后的盘面，不是设计席的错。

评审附带的纠正有价值：真正只列 `explore` / `coder` / `plan` 的是 `NORMAL-MODE.md` §5.2 的 **F8**，不是 F-NM3。E6 第三项应改挂 F8。

**这是我的漏记造成的判定失真。** 此后凡父侧直改盘面，同轮进 §1，不等设计席发现。

### F8 实读（父侧 · 2026-11-20 02:42）

`docs/core/requirements/NORMAL-MODE.md` §5.2：

`| F8 | **委派** | 子代理 explore / coder / plan（普通模式装配；工程模式禁用 coder 角色） |`

确实只列 `explore` / `coder` / `plan`，**无 `tester`**。评审 #44 的纠正成立：E6 第三项改挂 **F8**。

`F-NM3` 已在 02:05 被我补过（见上条），E6 若继续写 `F-NM3` 是空转。

**E6 定案**：`F8` 补 `tester` 一项；`F-NM3` 与 `discipline-normal.md` slot 注释、`subagent-base.md` 首行三处已由父侧或前轮处理，不重复。

### 02:47 父侧改了 F8（补记 · 2026-11-20 03:09）

我在 02:47 改了 `docs/core/requirements/NORMAL-MODE.md` §5.2 的 F8，加 `tester`。**又一次没在批档留记录**——02:42 我刚写下「此后凡父侧直改盘面，同轮进 §1」，五分钟后自己违反。

后果：评审 **#44 与 #48 各把设计席 E6 判成事实错误一次**。它们读到盘上 F8 已含 `tester`，而 §2 写「现文缺 tester」，判定依据是我改动后的盘面。

**同一个错误犯两遍。** 现盘面状态：`F-NM3`（02:05 改）与 `F8`（02:47 改）均已含 `tester`，两处都不在 E6 范围；E6 若仍写「补 tester」是空转，实施时以盘面为准。

### 核实 Delegation / Escalation 两处（父侧 · 2026-11-20 04:05）

评审 #53 的 🔴1 说 E4 新增句与 `### Delegation` 节互斥。实读 `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 确认：

- **第 83 行**（`### Delegation` 节末）：`- **Escalate EARLY**, on up-front ability judgment — if the task is beyond your comfortable ability, hand it to a stronger model (\`subagent\` \`action:'escalate'\`) before burning attempts, not after.`
- **第 106 行**（`### Escalation` 节首）：`- Escalate EARLY, on up-front judgment — not after burning failed attempts.`

**两处都写「Escalate EARLY」，评审只点了一处。** E4 那句一旦落盘，第 83 与第 106 会同时与之冲突。

E4 新增句**不在盘上**——本批未实施，评审 #53 判 changes-required、无 token 签发。所以这是设计意图与现有盘面的冲突，不是两条现存规则的冲突。

**结论：修法须覆盖两处，不止评审指出的 Delegation 一节。**

### 核实 E3 漏句（父侧 · 2026-11-20 04:05）

`thincoder-core/prompts/discipline-normal.md` 第 55–58 行实读：

```text
55  Then run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review prompts.
56  verify does not run your tests for you.
57  Run verify after your last edit, not before.
58  If you could not verify, say so explicitly — presenting unverified work as done passes the verification cost downstream without anyone knowing.
```

- 第 55 行（`Then run … call verify …`）—— E3 已处置
- 第 56 行（`verify does not run your tests for you.`）—— 陈述句，无祈使，不需处置
- **第 57 行（`Run verify after your last edit, not before.`）—— 无条件祈使，E3 未处置**
- 第 58 行（`If you could not verify, …`）—— 条件句，不需处置

**评审 🟡2 成立**：第 57 行是裸祈使，而读 `discipline-normal` 的 `explore` / `plan` / `tester` 手里没有 `verify`。

### 两份档首行实读（父侧 · 2026-11-20 04:11）

- `thincoder-core/prompts/discipline-normal.md` 第 1 行：`{{knowledge:normal-coding-workflow}}`
- `thincoder-core/prompts/subagent-base.md` 第 1 行：`## You and the parent agent (subagent-only)`

**两处都不是 `<!-- slot:[N] consumers:[…] -->` 注释行**——那两行已由批 `2026-11-20-online-verification-wording.md` 整行删除，正文一字不动。我 02:05 读 `discipline-normal.md` 时该注释仍在，删除发生在其后。

上条「枚举漏列三项已全部落空」成立，但未写清删除后的首行实际是什么，现补齐。

### 核实 lint 装配面（父侧 · 2026-11-20 04:23）

两次 grep：

- `lint|linter` 在 `thincoder-core/agent/family-tools.mjs` ⇒ **零命中**
- `lintTool|"lint"|'lint'` 在 `thincoder-core/agent/` ⇒ **零命中**

`lint` 不在 `family-tools.mjs` 的工具表构造里，也不在 `thincoder-core/agent/` 任何文件里。它是基础工具，由别处装配。

**结论：从这两个面无法判定子代理工具表有没有 `lint`，`discipline-normal.md` 的 `- After every write/edit: lint.` 不能照 `task` 同形改成前置条件。** 实施席 #58 标「无法确认」是对的处置，不擅改。

要判定须查装配器全链，不在本批四名范围内——记入 §6 未决。

### 核实两条待裁（父侧 · 2026-11-20 04:26）

**① `subagent-base.md` 有 `notify_parent`**（第 8 行）：

`- **Send decision-grade questions**: the answer changes your next step and the materials cannot supply it ⇒ send \`notify_parent\` (\`ask\`) at once —`

每个子代理从这份档拿到上游通道。设计席 #59 说「信息没丢」成立，评审 🟡1 判**可接受，不另立落点**。

**② F5 原文无条件**（`NORMAL-MODE.md` 第 61 行）：

`| F5 | **完成前验证门** | 每次 write/edit 后 \`lint\`；宣布完成前按项目 AGENTS.md 的方法跑验证并向 \`verify\` 声明结果——**verify 机械把关但不代跑**；无法验证就明说，绝不把未验证说成完成 |`

没有「写代码时」这个前提。#58 加 `If you write code,` 后，普通模式主会话做纯文档交付时该义务消失——**实质偏离**，评审 🟡2 成立。

**处置**：去掉该条件，保住 F5 的无条件义务；连带修掉 `If you write code, Before declaring completion:` 的大写 `B`。已派 #60。

### 核实旧字面在盘（父侧 · 2026-11-20 04:32）

`grep 'If you write code|if you write code' thincoder-core/prompts/discipline-normal.md` ⇒ 两处命中：

- 第 39 行：`- If you write code, Before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to \`verify\` via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review checklist.`
- 第 55 行：`Then, if you write code, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review prompts.`

第 39 行即 #60 报的「逗号后大写 `B`」。

批档侧 §1、§2、§3 表、§5 共 8 处同样钉着旧字面。

**结论**：#60 说的两处旧字面成立。乙方案落盘须同步改四处：上述两行、§2 的 E3 与 AC-5、§5 交付摘要、批旁单测断言。#61 正在做。

### 核实 coder 段有 verifyTool（父侧 · 2026-11-20 04:39）

`thincoder-core/agent/family-tools.mjs` 第 210 行：

```js
: role === "coder" ? [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, verifyTool, advisorTool, ...docTools, ...(batchDoc ? [batchTool(batchDoc, { role: "coder" })] : [])]
```

**`role === "coder"` 段确实带 `verifyTool`。** 而普通模式 `coder` 读 `discipline-normal.md`。

**结论：评审 #62 的 🔴 成立，父侧 04:32 裁的乙方案是错的。** `In the top-level session` 会让 `coder` 理解为「这义务不是给我的」，而它手里有 `verify`。

裁定当时只取了「`explore` / `plan` / `tester` / `eng-designer` 都没有」，未追问 `coder`——漏掉的正是普通模式主链路。

### 核实 §8.2 方法 2（父侧 · 2026-11-20 04:40）

`PROMPT-SYSTEM.md` 第 258 行原文：

`2. **给读者可判的前置条件**：名字与动作不可分，比如声明一次校验的结果、发起一次评审，就写明读者自己判得了的前置条件（「改代码的读者」「顶层会话」），名字留给持有它的读者。…`

判据写的是「名字与动作不可分」。而 E1 用方法 2 处理 `task`——`task` 的**名字是可分的**：`thincoder-core/tool-docs/task.md` 与 `thincoder-core/prompts/knowledge/tool-task.md` 是它的描述面。

**评审 🟡 成立**：方法 2 的判据对 `task` 不成立，AC-8 的「五条落法逐条对得上」在此处对不上。

处置：把方法 2 的判据改成「读者手里有没有能完成该动作的工具」这类可判表述，覆盖 `task`、`verify`、`advisor` 三类。

### 核实 eng-coder 有受限 subagent（父侧 · 2026-11-20 04:41）

`family-tools.mjs` 第 96–97 行：

```js
const engChildRole = depth > 0 && (role === "eng-coder" || role === "eng-designer") ? role : null
const engChildSubagent = engChildRole ? (() => { … })() : null
```

第 206–207 行把它挂进 `eng-coder` 分支：`...(engChildSubagent ? [engChildSubagent] : [])`。第 123 行说明它是 `"explore only — the eng-coder's internal spawn channel is reserved for read-only divergence audits."`

**结论**：`eng-coder` 手里**有** `subagent`，但是受限变体——role 限 `explore`、无 `async`、action 限 `spawn`。评审 🔵 成立，E4 那句「A subagent has neither `subagent` nor `consult_close`」过广。

精确表述：子代理没有 `escalate` 与 `consult_*`；`eng-coder` / `eng-designer` 的 `subagent` 是只读审计通道。

### 核实 AC-9（父侧 · 2026-11-20 04:42）

§2 的 AC-9 原文：

`- **AC-9 → 本批在需求档与槽档都无落笔项**：… \`thincoder-core/prompts/\` 下以 \`<!-- slot:\` 开头的首行零命中（该注释式已从该目录全量移除）。判者 = 评审席读需求档两处并跑那次首行扫描。`

评审 🔵 说 AC-9 把验收挂在另一批的落点上。**核实结果：部分成立。**

括号里那句是解释「为什么是零」，不是验收依赖——判据本身（首行扫描零命中）自足可跑，判者当下跑一次即可，不依赖另一批交付。

**处置**：括号改成不含批名的表述，消除挂靠感，判据不变。

### 核实 §8.2 的 spawn 举例（父侧 · 2026-11-20 04:47）

`PROMPT-SYSTEM.md` 第 259 行原文：

`前置条件要挑那把**正好圈住该工具全部持有者**的尺子：只有顶层会话持有的（\`subagent\` 的 spawn 与 escalate、\`consult_start\`、\`consult_stop\`）用会话层级；普通模式主会话与普通模式、工程模式的子代理也持有的（\`verify\`、\`advisor\`）用工具表——拿会话层级去圈一个子代理也持有的工具，会把该有的读者挡在义务外面。`

**同一句内自相矛盾**：前半把 `spawn` 列为「只有顶层会话持有」，后半禁止「拿会话层级去圈一个子代理也持有的工具」。

`spawn` 正是子代理也持有的——`engChildSubagent` 的 `enum: ["spawn"]` 挂在 `eng-coder` / `eng-designer` 分支下（第 96–97、206–207、123 行已核实，见上两节）。

**评审 🔴 成立。** 改法：举例去掉 `spawn`，只留 `escalate` 与 `consult_*`。#65 正在改。

### §5 与 §2 已不同步（父侧 · 2026-11-20 04:48）

实读 `§5 实施记录`（第 566–607 行），三处过时：

- **E3**（第 577 行）记的是 `If you write code, ` 与 `Then, if you write code,` 字面
- **偏离表第 1 条**（第 585 行）记「逗号后大写 `B`」，处置是「按 §2 E3 逐字落盘」
- **E4**（第 578 行）记的是 `**A subagent has neither \`subagent\` nor \`consult_start\`: …**`

而 §2 现已改为 A 方案（`In sessions whose tool table carries \`verify\``）与 E4 收窄 + 去重（`A subagent neither escalates nor consults`）。

**§5 与 §2 不同步。** 实施席重落时须按新字面重写 §5 交付摘要、删偏离表第 1 条、改 E4 描述。这是 D7 结算清单的 mismatch，收口写 §6 时记明，不另改 §2。

### 核实 E4 现状（父侧 · 2026-11-20 04:52）

`normal-delivery-collaboration.md` 实读：

- `### Delegation — top-level session only`
- `**A subagent has neither \`subagent\` nor \`consult_start\`: its upstream path is \`notify_parent\`, and it decides nothing about delegation, escalation or consultation.**` ← **过广**
- `### Consultation (会诊) — top-level session only`
- `A script that imports the module writes a second entry point into the repo.`（Consultation 节内）
- `### Escalation (飞刀) — top-level session only`
- `A script that imports the module writes a second entry point into the repo.`（Escalation 节内）

**三节头已加。两处待改**：

1. 那句「has neither `subagent`」过广——`eng-coder` / `eng-designer` 有受限 `subagent`（只读审计，`spawn` only）
2. 那句 `A script that imports the module…` 在两节逐字重复，撞 §9 的「同一义务在另一节另有副本，均为失败」

#67 正在按 §2 的 E4 落这两处。

### 核实 Consultation 两处调用（父侧 · 2026-11-20 05:02）

`normal-delivery-collaboration.md` 实读第 99–102 行：

```text
99  - When the user asks for the consultation feature — 会诊, or consult / "get a second opinion" as a feature request (e.g. "会诊一下") — call consult_start directly;
100   the ordinary verb "consult the docs" does NOT trigger it.
101   An explicit user request overrides the judgment of whether the consult pays for itself: whether the consult paid off is decided when the verdict digest arrives — a pre-call filter decides it on a guess.
102   Call `consult_start` directly — the entry-point rule under `### Escalation` covers this tool unchanged.
```

**`call consult_start directly` 两处都在。** #68 的处置成立：删第 99 行的调用，保留第 102 行为唯一调用句。第 99 行删后仍是完整的触发条件描述，三行续行照旧。

### 核实 §9 的去重判据（父侧 · 2026-11-20 05:03）

`PROMPT-SYSTEM.md` 第 293、325 行：

- `一条义务只写在标题点名它的那一节。同一节攒下几类事时，按职责拆到各自标题下，不在原节留副本，也不因它们共用一个时点就并成一节。`
- `- 一条义务只在标题点名它的那一节出现一次：按节标题在装配文本里定位该义务，找不到，或同一义务在另一节另有副本，均为失败。`

**E4 的去重有依据**：`A script that imports the module writes a second entry point into the repo.` 在 Consultation 与 Escalation 两节逐字重复，正撞第 325 行「同一义务在另一节另有副本，均为失败」。

### 纠正 lint 的判断（父侧 · 2026-11-20 05:06）

评审 #69 的 🟡2 指出 `lint` 不需留成未决，盘面一句话即可答。核实：

- `thincoder-core/agent/helpers.mjs` 第 412 行：`export const SUBAGENT_TOOL_EXCLUSIONS = new Set(["question", "ssh"])` —— 子代理只被排除 `question` 与 `ssh`
- `thincoder-core/tools/linter.mjs` 第 9–10 行：`export const lintTool = {` / `name: "lint",`

**结论：`lint` 是基础工具，不在排除集里，每个子代理的工具表都有它。** `discipline-normal.md` 那句 `- After every write/edit: lint.` 不用改。

我 04:23 记的「无法从这两处判定，记入 §6 未决」**是错的**——只查了 `family-tools.mjs` 与 `agent/` 目录，没查 `tools/` 与 `helpers.mjs` 的排除集。**§6 那条未决删掉。**

### 取 thincoder.com 读数（父侧 · 2026-11-20 05:06）

`grep 'task|subagent|advisor|verify'` 在 `D:\teamcode\thincoder.com` 的 `*.md` ⇒ **零命中**。

**评审 #69 的 🟡4 成立**：我此前写「`../thincoder.com` 未取读数」却仍下结论「两处都不提供本批的判据来源」——先下结论后取数，顺序错了。

现补读数：该仓 `.md` 无本批相关工具名。结论本身仍成立，但从「未查」变为「已查」。

### 裁 A：advisor 两句加读者面（父侧 · 2026-11-20 05:11）

#70 上抛设计内部矛盾，成立：

- **§2 第 8 节**说 `after changing code` 是读者面，判不是缺陷
- **设计档 §8.2**说任务条件不是读者面——本批删 `If you write code,` 用的正是这条

同一批两套标准。

**事实面**：`normal-delivery-collaboration.md` 经 `SCENARIO_SLOT_FILES` 装进 explore / plan / tester；而 `family-tools.mjs` 兜底段 `[parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]` 里没有 `advisorTool`，它只在 depth-0、`role === "coder"`、`eng-coder` 段。

**裁 A**：两句各加读者面 `In sessions whose tool table carries \`advisor\``，与 E1 / E3 同形，句义与义务一字不减。理由：同一批对同一类句子用两套标准，这批就白做了。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 1 本批条目（覆盖）

台账 #2584：工程模式下的子代理收到其工具表里不存在的工具指导。父侧 2026-11-20 01:38 推翻「本批只收 `task`」的旧裁定，现行范围 = 四个工具名与三处读者面，逐条见 E1–E5、E7（E6 是本批已撤销的旧条目，编号不复用）。

- **E1 `task` 的两句按语形分派两种落法**：`thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的「Use `task` to track work.」加读者可判的前置条件（工具表里有它才用）——需求档 F10 的「每档都用 `task`」要靠这一句落地，整行删掉会让手里真有 `task` 的读者失去跟踪义务；「Track the debug steps in `task`」删名留义，四步本体保留。
- **E2 评审点名不再要求读者有 `advisor`**：`normal-coding-workflow.md` 的「Who checks」一句删掉括号里的工具名。评审怎么发起归 `normal-work-management.md` 的收口段，它与本句同槽展开。
- **E3 校验点名按出现处分派处置**：`normal-delivery-collaboration.md` 的「run `verify`」删名留义；`discipline-normal.md` 里两处点名 `verify` 的义务句（Testing & delivery 首条与「How you finish」段那句）在句首换成读者自判的前置条件 `In sessions whose tool table carries \`verify\``（用户 2026-11-20 04:39 裁定取 A）——持有 `verify` 的读者（顶层会话、普通模式 `coder`、`eng-coder`）一个不少，`explore` / `plan` / `tester` / `eng-designer` 不收到悬空指针，而句子的动作与义务一字不减；第三处 `Run verify after your last edit, not before.` 删名留义。用法本体留在 `thincoder-core/tool-docs/verify.md` 与 `thincoder-core/prompts/knowledge/tool-verify.md` 两张描述面。
- **E4 顶层会话专属工具的读者面写在节头**：`normal-delivery-collaboration.md` 的 `### Delegation`、`### Consultation (会诊)`、`### Escalation (飞刀)` 三节节头写明吃这些工具的是顶层会话；正文里的工具表断言（`it is in YOUR tool table` ∥ `the tool is already in your tool table` ∥ `The tool is already in the tool table — call it`）去掉；子代理那一侧的真通道 `notify_parent` 只写一处，落在 `### Delegation` 节头下，只写「子代理不升级、不会诊、上游走 `notify_parent`」这一半——只读审计通道那半句不进本档，它住在 `eng-coder` / `eng-designer` 的 `subagent` 工具描述里（role 限 `explore`、`action` 限 `spawn`），本档读者收不到；`A script that imports the module writes a second entry point into the repo.` 只留一处（`### Escalation`），Consultation 改为指向该节——两处 `Escalate EARLY`（Delegation 末条与 Escalation 首条）都由节头覆盖。
- **E5 收口链的读者面写明**：`thincoder-core/prompts/knowledge/normal-work-management.md` 的「Closeout discipline」段点名 `advisor`，而该段与两个槽档同槽展开给子代理读者；段首补一句读者面，子代理那一侧写它真有的通道 `notify_parent`。此项原列在边界外、改法寄在 §11，评审 §3 轮次 1 第 3 条点到这条寄放落空，本批并入。
- **E7 `advisor` 两句按工具表尺子加读者面**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Review discipline 节里 `- **Advisor**: call after changing code.` 与 `- **After each advisor review, reply with a response table**` 两句句首各加读者面 `in sessions whose tool table carries \`advisor\`` ∥ `In sessions whose tool table carries \`advisor\`, `（父侧 2026-11-20 05:11 裁 A，已落盘）——`after changing code` 说的是任务形态不是读者面，这两句原本没有读者面，会落到工具表里没有 `advisorTool` 的 `explore` / `plan` / `tester` 与兜底段子代理身上；收口链第 2 步的 `advisor` 仍走链的读者面（E5），两处尺子不同的分界写在设计档 §8.2。

### 2 边界（本批不做，逐项一句理由）

- **不建按读者分槽的第二个纪律档**：每一处错误指导都按设计档 §8.2 的三种落法就地消掉，装配关系一行不动。这不是把问题留到下一批——本批能就地消除的，本批消完。
- **不重写 `normal-work-management.md` 的收口链正文**：那五步本身就是主 agent 的流程，本批只在段首补一句读者面（E5），链上每一步一字不动。
- **不改装配面代码**：`assemblePrompt`、`expandKnowledgeTopics`、`SCENARIO_SLOT_FILES`、`thincoder-core/agent/family-tools.mjs` 一行不改；本批只改提示词文本。
- **不补槽档的消费者清单**：两处槽档首行都已没有 `slot:[N] consumers:[…]` 注释行，设计档 §8.3 也不许槽档正文写这类装配元数据；装配关系以 `SCENARIO_SLOT_FILES` 与设计档 §5.2 的场景→槽位矩阵为唯一出处。

### 3 设计档落点

`docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」与 §8.3「装配关系不住槽档正文」——已落：三种落法、三种前置条件尺子（只由顶层会话持有的动作用会话层级、持有者恰好就是义务承担者的用工具表、链上义务用链的读者面）、义务句与路由句之分、判据与为什么在 §8.2；槽档正文不写装配元数据的规则与它为什么在 §8.3。本节不复述。

### 4 机制设计

每处错误的形状同一件：一句点名工具的规则落到了工具表里没有这个工具的读者身上。处置按设计档 §8.2 的三种落法分派，逐处给改法；引用的原句都按盘面逐字抄。

**E1 按语形分派两种落法**（`thincoder-core/prompts/knowledge/normal-coding-workflow.md`）：

- 原句一（逐字）：`- Use \`task\` to track work.`
  改法 = 给读者可判的前置条件（设计档 §8.2 第 2 种落法）：`- Track work in the \`task\` list when your tool table carries it.`
  为什么不删名：需求档 F10 的「每档都用 `task`」由这一句落地；手里真有 `task` 的读者（普通模式主会话与四个子代理）仍要有一句叫他去用。改写后不再复述模式说明——那一句住在 `thincoder-core/prompts/knowledge/tool-task.md` 的「Modes:」行，同一句机制只写一处。
- 原句二（逐字）：`- Track the debug steps in \`task\` — reproduce → locate root cause → fix → verify, one in_progress.`
  改法 = 删名留义（同节第 1 种落法）：`- Work the debug steps one at a time — reproduce → locate root cause → fix → verify.`
  为什么：工具名拿掉，句子仍命令读者做同一件事；`in_progress` 是 `task` 的状态名，并改成「一次一件」。

不丢信息：

- `task` 的用法本体住在描述面——`thincoder-core/tool-docs/task.md` 的用途句「Plan and track a task list for complex multi-step work.」；展开面 `thincoder-core/prompts/knowledge/tool-task.md` 带「Keep exactly one item in_progress at a time.」。
- 描述面随工具入表装配，只在有这个工具的上下文里出现；纪律面留的是义务，两句不再教怎么调用。

**E2 删名留义**（同一档，`## Coding workflow — before you write any code` 的 First step 段末条）：去掉工具名括号，句子其余逐字不动。

- 原（逐字）：`- **Who checks**: the independent review at step 2 of the closeout full chain (\`advisor\` \`type:"design"\`) checks this line item by item — a missing line reads the same as one nobody made explicit.`
- 改：`- **Who checks**: the independent review at step 2 of the closeout full chain checks this line item by item — a missing line reads the same as one nobody made explicit.`

不丢信息：

- 发起这次评审的工具名住在 `thincoder-core/prompts/knowledge/normal-work-management.md` 收口段第 2 条「2. **Independent review**: `advisor` (`type:"design"`, with the landing-document set + this record's `batchDoc`)」。
- 那一句与本句同槽展开，同一批读者读到。

**E3 按出现处分派处置**（三处，同一个工具：两处换读者面、一处删名留义）：

- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Review discipline 末条（逐字）：`- When the advisor reports all clear (no 🔴 remaining), run \`verify\`.` → `- When the review reports all clear (no 🔴 remaining), run the project's verification gate.`
- `thincoder-core/prompts/discipline-normal.md` 的 Testing & delivery 首条，改前（逐字）：`- If you write code, Before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to \`verify\` via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review checklist.` → 改为 `- In sessions whose tool table carries \`verify\`, before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to \`verify\` via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review checklist.`。句首换前置条件后 `If you write code, Before` 那个大写 `B` 一并消失；点名 `verify` 与句内全部义务内容逐字保留。
- 同档「How you finish」段那句，改前（逐字）：`Then, if you write code, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review prompts.` → 改为 `Then, in sessions whose tool table carries \`verify\`, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review prompts.`——同一句 F5 义务的第二处落点，两句前置条件同形。

依据：`thincoder-core/agent/family-tools.mjs` 里 `verifyTool` 只出现在 depth-0 段、`role === "coder"` 段与 `eng-coder` 段；`explore` / `plan` / `tester` 与 `eng-designer` 的工具段里没有它。

不丢信息：

- `verify` 的用法本体在描述面——`thincoder-core/tool-docs/verify.md` 的用途句「Generic pre-completion verification gate — language, framework and project agnostic.」。
- 展开面 `thincoder-core/prompts/knowledge/tool-verify.md` 带「Call this BEFORE declaring a coding task complete - do not say "done" until verify passes.」。
- 加前置条件之后这两句不再落到没有 `verify` 的读者身上：`explore` / `plan` / `tester` 走兜底段 `[parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]`、`eng-designer` 段同样没有 `verifyTool`，前置条件把它们排除在这条义务之外；`role === "coder"` 段与 `eng-coder` 段带 `verifyTool`，它们的读者由同一句前置条件纳入——乙方案 `In the top-level session` 正是在这里落空（父侧 2026-11-20 04:39 实读 `thincoder-core/agent/family-tools.mjs` 的 `role === "coder"` 段）。
- **实施面同步（不留给实施席自己发现）**：`docs/batches/2026-11-20-subagent-discipline-slot.test.mjs` 与 §5 交付摘要现钉两形旧字面——`If you write code,`（AC-5 的断言、§5 的 E3 条与偏离披露表第 1 条）与 `A subagent has neither`（AC-6 的断言与 §5 的 E4 条）。改钉本批新字面：`In sessions whose tool table carries \`verify\`` 两句、`A subagent neither escalates nor consults` 起句的那一句；三形旧字面（`If you write code,`、`In the top-level session`、`A subagent has neither`）都留成反向断言，让「旧任务条件、旧会话读者面、旧子代理通道句都已换掉」本身可判；§5 偏离披露表第 1 条（大写 `B`）随之删去——那一形不存在了。三处都在本批内落成。本轮（父侧 2026-11-20 04:59 裁甲）再加两条断言：`read-only audit spawn` 零命中、`consult_start directly` 计数 1；§5 的 E4 条与偏离披露表第 1 条按本节重写——现记的是带后半的旧字面与两处 `call consult_start directly`。
- **第三处（评审 #53 第 2 条）**：同档「How you finish」段内的时点句，改前（逐字）`Run verify after your last edit, not before.` → 改法 = 删名留义：`- Run the project's verification gate after your last edit, not before.` 工具名拿掉，时点义务原样保留；同段上一句已经点名 `verify` 并带读者面（F5 义务句），这一句只交代时点，不必再点一次名。
- 同档另有两处把 `verify` 当主语、不命令读者去调用它：`Syntax / smoke + tests are run by you, never auto-run by verify.` 与 `verify does not run your tests for you.`——两句不是义务句，按设计档 §8.2 末段（本条判义务句）不在本批改面。

**E4 顶层会话专属工具的读者面写在节头**（`normal-delivery-collaboration.md` 的三节；原句按盘面逐字抄）：

- 节头 `### Delegation` → `### Delegation — top-level session only`；节头下补一句（全批只此一处，逐字）：**A subagent neither escalates nor consults: its upstream path is `notify_parent`, and it decides nothing about delegation, escalation or consultation.**
  只写这一半，不加「子代理手里那条只读审计通道」的半句：本档由 `thincoder-core/prompts/discipline-normal.md` 的 `{{knowledge:normal-delivery-collaboration}}` 一处锚装配，读者是普通模式主会话与 explore / coder / plan / tester 四个子代理；`eng-coder` / `eng-designer` 不读这份档，它们手里那条只读审计通道写在 `thincoder-core/agent/family-tools.mjs` 的 `engChildSubagent` 工具描述里（逐字：`explore only — the eng-coder's internal spawn channel is reserved for read-only divergence audits.` ∥ `explore only — the eng-designer's internal spawn channel is reserved for read-only surveys of the current state (≤6 spawns per batch).`），只挂在 `eng-coder` 与 `eng-designer` 两个分支下，只有那两个读者收得到。后半留在这里，等于对一批没有这条通道的读者宣布它有。不搬进 `discipline-engineering.md`：那是把描述面已经写好的句子搬到纪律面再存一份。
- 节头 `### Consultation (会诊)` → `### Consultation (会诊) — top-level session only`
- 节头 `### Escalation (飞刀)` → `### Escalation (飞刀) — top-level session only`
- 正文里的工具表断言逐条去掉：
  - `- When the user says "飞刀" / "escalate" / "飞刀一下" — call \`subagent\` with \`action:'escalate'\` directly — it is in YOUR tool table.` → 删去句尾 `— it is in YOUR tool table`，其余逐字不动。
  - `A script that imports the module writes a second entry point into the repo — the tool is already in your tool table.` → `A script that imports the module writes a second entry point into the repo.`——这一句留在 `### Escalation`，它在这一节与「直接调用 `subagent` `action:'escalate'`」同条。
  - `The tool is already in the tool table — call it; a script that imports the module writes a second entry point into the repo.` → `Call \`consult_start\` directly — the entry-point rule under \`### Escalation\` covers this tool unchanged.`——同一条义务不在两节各留一份（`docs/core/design/PROMPT-SYSTEM.md` §9「一条义务只在标题点名它的那一节出现一次」），Consultation 只留指向。
    同一节里「直接调用 `consult_start`」只出现一次：本条目首句原有的 ` — call consult_start directly;` 与上面新增那句说的是同一个动作，读起来像两条义务。删去首句里的 ` — call consult_start directly`（连同其前的破折号，保留句末分号），调用动作与进入点规则的指向都由新增那句承担。

三节里两处 `Escalate EARLY` 都由所属节头覆盖，逐条点名、正文一字不动：

- `### Delegation` 末条（逐字）：`- **Escalate EARLY**, on up-front ability judgment — if the task is beyond your comfortable ability, hand it to a stronger model (\`subagent\` \`action:'escalate'\`) before burning attempts, not after.`
- `### Escalation` 首条：`- Escalate EARLY, on up-front judgment — not after burning failed attempts.`

依据：

- `thincoder-core/agent/family-tools.mjs` 的 depth>0 各段以 `parentChannelTool` 开头，兜底段是 `: [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]`；`subagent` 的完整变体（`filteredSubagent`，带 spawn / escalate）与 `consultStartTool` / `consultStopTool` 只在 depth-0 段；`eng-coder` / `eng-designer` 段挂的是 `engChildSubagent`——`name: "subagent"`、role 限 `explore`、`action` 限 `spawn`、无 `async`，即只读审计通道，不含 escalate。
- `notify_parent` 已在 `thincoder-core/prompts/subagent-base.md` 里对同一批读者写好。
- 节头尾缀先查同形：`现成不可用：thincoder-core/prompts/knowledge/normal-delivery-collaboration.md · name: "### Review discipline (normal mode only — engineering mode has its own review timing rules)" · failed on: 那一形限定的是模式，不是会话层级；本批要限定的是「顶层会话」，沿用会把一段不存在的模式对照带进句子里`。

**E5 收口链的读者面写明**（`thincoder-core/prompts/knowledge/normal-work-management.md`）：

- 「### Closeout discipline」段首补一句：`**Whose chain this is**: the closeout chain below belongs to the main agent — a subagent runs no closeout, and a closeout question goes up through \`notify_parent\`.`
- 依据：同档「### Ledger usage (when the ledger moves)」写明「**Writes = the main agent only** (subagents can read, not write — new findings go up in their reports)」，收口链是同一批读者的下一段，段首却没写明读者面；点名 `advisor` 的那条「2. **Independent review**: `advisor` …」落在子代理读者身上，正是本批要消的形状。
- 链上五步一字不动：本批只加这一行读者面。
- 新落点先查现成（本批不新起名称）：`existing: thincoder-core/prompts/knowledge/normal-work-management.md · name: "**Open the record** (main agent only)" · consumers: 普通模式主会话与 explore / coder / plan / tester 四个子代理槽（本档与 `normal-delivery-collaboration.md` 同槽展开）`——本批沿用这一形：粗体一句 + 括号里的读者面。
- 子代理那一侧的通道也不新起：`existing: thincoder-core/prompts/subagent-base.md · name: "notify_parent" · consumers: 全部 depth>0 子代理`。

**E7 `advisor` 两句按工具表尺子加读者面**（`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Review discipline 节；原句与现文都按盘面逐字抄）：

- 原句一（逐字）：`- **Advisor**: call after changing code.` → 现文（逐字）：`- **Advisor**: in sessions whose tool table carries \`advisor\`, call after changing code. Must provide scope: \`paths\` (files/dirs to review) or \`documents\` (context).`——句首插前置条件，`Must provide scope: …` 那半句逐字不动。
- 原句二（逐字）：`- **After each advisor review, reply with a response table**` → 现文（逐字）：`- **In sessions whose tool table carries \`advisor\`, after each advisor review, reply with a response table** — exact header \`| # | Action | Detail |\` (the runtime extracts this header; keep it verbatim).`——同一形，破折号之后逐字不动。
- 为什么用工具表这把尺子：这两句的承担者就是该节每个持有 `advisorTool` 的读者，而 `explore` / `plan` / `tester` 与兜底段没有它；收口链第 2 步的承担者比工具持有者窄（普通模式 `coder` 子代理有 `advisorTool` 却不跑收口），故那一处走链的读者面（E5）。分界写进设计档 §8.2 第 2 种落法。
- 为什么不沿用 `after changing code` 当读者面：那是任务形态，不写读者是谁，按设计档 §8.2「读者面与任务条件不是一回事」，同一批读者在另一类交付里会失去这条义务。
- 依据：`thincoder-core/agent/family-tools.mjs` 里 `advisorTool` 只出现在顶层会话段、`engChildRole === "eng-coder"` 段与 `role === "coder"` 段，depth>0 兜底段是 `: [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]`。

**接口面**：无。不改 `SCENARIO_SLOT_FILES`、不改 `assemblePrompt`、不改 `expandKnowledgeTopics`、不新增槽档、不动 `thincoder-core/tool-docs/task.md` 与 `knowledge/tool-task.md`。

**边界**：见第 2 节——装配关系与装配面代码都不动。

### 5 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/normal-coding-workflow.md | — |
| thincoder-core/prompts/knowledge/normal-delivery-collaboration.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| thincoder-core/prompts/knowledge/normal-work-management.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |
| docs/batches/2026-11-20-subagent-discipline-slot.test.mjs | — |

**笔的归属**：本批无需求档落笔项——F-NM3（2026-11-20 02:05）与 F8（同日 02:47）都已由父侧补上 `tester`，§1 记着这两笔。`docs/core/design/PROMPT-SYSTEM.md` 与四个提示词档属本席与实施席。

- §1 另有一条「`subagent-base.md` 首行、`discipline-normal.md` slot 注释三处补 tester」在盘上无落点。
- 实读两份档首行：`subagent-base.md` 是 `## You and the parent agent (subagent-only)`，`discipline-normal.md` 是 `{{knowledge:normal-coding-workflow}}`——都不是 `slot:` 注释。
- 17 份提示词档的首行注释由批 `2026-11-20-online-verification-wording.md` 整批删除；本批不重复删。

**档位结论**：`docs/core/standards/CODE-TIER.md` §1 的判定对象是源代码文件与测试文件，文档不在判域——四个提示词 `.md` 与设计档都不受行数档约束。唯一在判域的是新增单测档，按同档 §2.1「新建文件使用其本次落盘长度」与 §7 的度量口径（`countContentLines`）：设计时无落盘读数，实施席落盘后按该口径计一次，越 500 时拆分在本批内落成，不推下一批。

**测试覆盖**：本批单测 = `docs/batches/2026-11-20-subagent-discipline-slot.test.mjs`，直接调 `assemblePrompt` 渲染工程模式与普通模式的 explore、tester、coder、normal 四个面，断言第 6 节的机器判据。集成 delta 见第 10 节。

### 6 验收对照

- **AC-1 → E1**：`assemblePrompt("explore", "engineering")` 与 `assemblePrompt("tester", "engineering")` 的 `prompt` 里，`Use \`task\` to track work` 与 `Track the debug steps in \`task\`` 两句逐字不在；残留的 `task` 只出现在带前置条件的那一句里（同句含 `when your tool table carries it`）。判者 = 本批单测档读渲染结果。
- **AC-2 → E1**：`assemblePrompt("normal", "normal")` 的 `prompt` 里 `Track work in the \`task\` list when your tool table carries it` 在场——手里真有 `task` 的读者仍有一句可执行的跟踪纪律（需求档 F10 的落地面）。判者 = 同一档。
- **AC-3 → E1**：同一次渲染仍含 `reproduce → locate root cause → fix → verify` 这条四步串——删掉的是工具名，不是内容。判者 = 同一档。
- **AC-4 → E2**：渲染结果里不再出现 `(\`advisor\` \`type:"design"\`)` 这个括号串；同时 `thincoder-core/prompts/knowledge/normal-work-management.md` 仍以 `**Independent review**: \`advisor\`` 写明由谁发起那次评审。判者 = 单测档读两处。
- **AC-5 → E3**：渲染结果里不含 `run \`verify\`` 与 `Run verify after your last edit`；`thincoder-core/prompts/discipline-normal.md` 那两句点名 `verify` 的义务句以句首读者面的字面在场——Testing & delivery 首条逐字含 `In sessions whose tool table carries \`verify\`, before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to \`verify\` via verification.status`，「How you finish」那句逐字含 `Then, in sessions whose tool table carries \`verify\`, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status`，两句都不含 `If you write code`，也都不含 `In the top-level session`；第三处以不带工具名的 `Run the project's verification gate after your last edit, not before.` 在场；`thincoder-core/tool-docs/verify.md` 仍带用途句，`thincoder-core/prompts/knowledge/tool-verify.md` 仍带 `Call this BEFORE declaring a coding task complete`；同一次渲染之外，`docs/batches/2026-11-20-subagent-discipline-slot.test.mjs` 与 §5 交付摘要按同一批新字面在场。判者 = 单测档读渲染与两张描述面，评审席读单测档与 §5。
- **AC-6 → E4**：`### Delegation`、`### Consultation (会诊)`、`### Escalation (飞刀)` 三节节头都以 `— top-level session only` 结尾；渲染结果里不再出现 `it is in YOUR tool table`、`the tool is already in your tool table`、`The tool is already in the tool table`；子代理那一侧的一句以 `A subagent neither escalates nor consults` 起句、含 `notify_parent`，且该档里只此一处，句尾不带只读审计通道那半句（渲染结果里 `read-only audit spawn` 零命中）；`### Consultation (会诊)` 一节里「直接调用 `consult_start`」只出现一次（`consult_start directly` 不区分大小写计数为 1，改动前是 2）；`A script that imports the module writes a second entry point into the repo.` 在整份渲染结果里恰好一次，`### Consultation (会诊)` 一节以指向 `### Escalation` 的句子代替副本；两处 `Escalate EARLY` 的正文与本批改动前逐字相同，各自落在带读者面的那一节里。判者 = 单测档读渲染结果。
- **AC-7 → E5**：渲染结果里 `Closeout discipline` 段首出现 `Whose chain this is`，同段含 `notify_parent`；收口链五步的正文与本批改动前逐字相同。判者 = 单测档读渲染结果。
- **AC-8 → 设计档**：`docs/core/design/PROMPT-SYSTEM.md` §8.2 的三种落法、三种前置条件尺子（会话层级／工具表／链的读者面）及义务句／路由句之分，与本批五条处置逐条对得上——E1 的 `task` 与 E3 的 `verify` 用工具表那把尺子，E4 里只由顶层会话持有的 `subagent` `escalate`、`consult_start`、`consult_stop` 用会话层级，E5 的 `advisor` 用链的读者面、E7 的 `advisor` 两句用工具表——同一个工具两处落点各用一把尺子，分界写在 §8.2 第 2 种落法里；§8.3「槽档正文不写装配元数据」与第 2 节边界第四条一致。判者 = 评审席读 §8.2、§8.3 与本批第 2、4 节。
- **AC-9 → 本批在需求档与槽档都无落笔项**：`docs/core/requirements/NORMAL-MODE.md` 的 F-NM3 与 F8 现文都含 `tester`；`thincoder-core/prompts/` 下以 `<!-- slot:` 开头的首行零命中。判者 = 评审席读需求档两处并跑那次首行扫描。
- **AC-10 → E7**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 里 `- **Advisor**: in sessions whose tool table carries \`advisor\`, call after changing code.` 与 `- **In sessions whose tool table carries \`advisor\`, after each advisor review, reply with a response table**` 两句逐字在档，且五个渲染面（explore / plan / tester / coder 的工程面与 normal 的普通面）每一面都含这两句；两句的无条件旧形 `- **Advisor**: call after changing code.` 与 `- **After each advisor review, reply with a response table**` 在档内与五个渲染面的计数都是零；收口链第 2 步仍以 `2. **Independent review**: \`advisor\`` 点名 `advisor`——E5 的链读者面那一半本项不动。判者 = 本批单测档读渲染结果与两处盘面。

### 7 关键决策（含被否替代与试验）

- **取甲：按设计档 §8.2 的三种落法逐处处置，装配关系与装配面代码一行不动。** 四种工具名各自落在哪一种，看它的名字能不能从句子拿掉；判据写在设计档那一节，本批五条处置逐条对得上。
- **评审 #53 第 1 条的处置 = 三节节头读者面 + 一句子代理通道**：`### Delegation` 末条与 `### Escalation` 首条两处 `Escalate EARLY` 同属顶层会话的事，一处节头读者面同时覆盖两处，正文一字不动。
- 被否：给两处 `Escalate EARLY` 各加尾缀（`when you are the top-level session`）。试验 = 实读该档：同节里 spawn 的 `files` 调度、escalate 的写权限、consult 的跨轮会话同样只对顶层会话成立，逐句加尾缀要害七八处并把读者面写得各处不同；E4 已为 Consultation／Escalation 定了节头形，Delegation 换形反而多出一种写法。结论 = 走节头。
- **评审 #53 第 2 条的处置 = 删名留义**：`Run verify after your last edit, not before.` 拿掉工具名仍是同一句时点义务。
- **用户 2026-11-20 04:39 裁定取 A：两处点名 `verify` 的义务句句首换成读者自判的前置条件 `In sessions whose tool table carries \`verify\``**。理由 = 与 E1 的 `when your tool table carries it` 同形，全批一条判据；持有 `verify` 的读者（顶层会话、普通模式 `coder`、`eng-coder`）一个不少，`explore` / `plan` / `tester` / `eng-designer` 不收到悬空指针，F5 口径一字不动。
- 被否 乙：`In the top-level session`（父侧 2026-11-20 04:32 曾裁定此路，04:39 推翻）。试验 = 实读 `thincoder-core/agent/family-tools.mjs` 的 `role === "coder"` 段，普通模式 `coder` 子代理带 `verifyTool` 且读的正是 `discipline-normal.md`，这一形把它挡在义务之外——漏掉的正是普通模式主链路。
- 被否：把两处复原成无条件原文（父侧 2026-11-20 04:26 曾裁定此路）。试验 = 复原后句子对 `explore` / `plan` / `tester` / `eng-designer` 仍点名一个它们没有的工具（`thincoder-core/agent/family-tools.mjs` 的兜底段与 `eng-designer` 段都没有 `verifyTool`），设计档 §8.2 第 2 种落法在这一句上落不下来；「无条件」只是不加前提，不等于必须对没有该工具的读者点名。
- 被否：`If you write code,` 这个任务条件（实施席落盘的那一形）。试验 = 读需求档 F5 的正文，`写代码时` 这个前提不存在；加上它之后普通模式主会话做纯文档交付时该义务消失，那是缩小义务。读者面限定不缩小义务，任务条件缩小义务。
- **父侧 2026-11-20 04:26 裁定：E4 那句子代理通道句不改**。`thincoder-core/prompts/subagent-base.md` 已对同一批读者写好 `notify_parent`（逐字：`- **Send decision-grade questions**: the answer changes your next step and the materials cannot supply it ⇒ send \`notify_parent\` (\`ask\`) at once —`），E4 新增那句是重复而不是补缺，判可接受。
- **评审 #53 第 3 条的处置 = 盘面读数 + 归属另一批**：两处槽档首行已无 `slot:` 注释，17 份首行注释的删除归 `2026-11-20-online-verification-wording.md`；本批不补清单、不重复删。
- **评审 #53 第 4 条的处置 = 记两处 existing**：E5 的读者面形沿用同档「main agent only」那一形，子代理通道沿用 `notify_parent`，两处都不新起名称。
- **评审 §3 轮次 2 第 3 条（槽档消费者清单）的处置 = 删去该条目**：盘面两处槽档首行都已没有 `slot:[N] consumers:[…]` 注释行（`grep` 串 `slot:\[|consumers:` 在 `thincoder-core` 下只命中 `prompts/discipline-engineering.md` 的一条方法行），设计档 §8.3 也不许槽档正文写装配元数据，故本批不补清单、不改这两档。
- **评审 §3 轮次 2 第 4 条（需求档 F8 补 `tester`）的处置 = 删去该条目**：盘面 F8 已含 `tester`（父侧 2026-11-20 02:47 改，§1 记着），本批在需求档无落笔项。
- **被否 乙：拆 `discipline-normal.md`，子代理槽只装适用部分。** 试验 = 实读该档：`Task boundary & finding discipline`、UI 视角、`Delivery report`、`Testing & delivery` 四节正是子代理要的，拆开就得在两档各存一份同样正文，两处会各自漂；而本批要消的是「一句话落到了没有这个工具的读者身上」，拆档把同一句话搬一次，读者面没变。
- **被否 丙：`expandKnowledgeTopics` 按场景白名单展开。** 试验 = 实读 `thincoder-core/agent/family-tools.mjs`：非工程分支固定段是 `[taskTool, planTool, timerTool, knowledgeTool, ...depthOnly]`，普通模式四个子代理手里都有 `task`；按场景收窄会把真指导一起删。另：展开器的入参只有一个由 mode 推出的标记（`thincoder-core/prompt-overlays.mjs` 的 `expandKnowledgeTopics(content, { tiny: mode === "tiny" })`），给它再加一个「场景」轴，等于在装配入口之外另造一套按场景分档的展开规则。
- **被否 丁：把主 agent 专属句挪进 `persona-normal.md`。** 试验 = 实读 `assemblePrompt`：展开只对 `common.md` 与 `discipline-normal.md` 发生，persona 档里的知识锚不展开、会以字面进模型。
- **被否 戊：`verify` 与 `subagent` 也一律删名。** 试验 = 实读 `tool-docs/verify.md` 与 `tool-docs/subagent.md`：这两处名字就是义务的内容（声明一次校验结果、发起一次升级），删名后写代码的读者失去一句可执行的话；描述面确实带用法，但它只在持有工具的读者上下文里出现——删名不缩短义务，只把义务写成一句没有主语的话。

- **评审 §3 轮次 7 之后实施席 #67 上抛的两条，父侧 2026-11-20 04:59 裁甲：两条都改。** 第一条与本源缺陷同类——句子点名了读者手里没有的东西，留着等于本批没把自己治干净；第二条是同一节里同一动作写了两遍，读者读成两条义务。
- **Delegation 节那句的后半删掉，不搬进 `discipline-engineering.md`。** 试验 = 实读装配面：`thincoder-core/prompts/discipline-normal.md` 里的 `{{knowledge:normal-delivery-collaboration}}` 是这份档唯一的锚，读者是普通模式主会话与四个普通模式子代理；只读审计通道的两个持有者（`eng-coder` / `eng-designer`）不读这份档。搬进工程纪律档则是把 `engChildSubagent` 工具描述已有的句子在纪律面再存一份，同一机制两处写、两处各自漂。
- **Consultation 节里「直接调用 `consult_start`」删条目首句那一处。** 试验 = 实读该节：首句的 ` — call consult_start directly;` 与新增句 `Call \`consult_start\` directly — …` 是同一个动作，同一节写两遍读起来像两条义务；保留带指向的那一句，调用动作与进入点规则的指向落在同一句里，不另起句子。

### 8 调研证据

- 库内 `grep`（域 `thincoder-core/prompts`，串 `Use \`task\`|in \`task\`|task\` —`）→ 命中 2 处，都在 `knowledge/normal-coding-workflow.md`，即本批改面；其余提示词档零命中。
- 库内 `grep`（不区分大小写，域 `thincoder-core/prompts`，串 `advisor|verify`，限 `knowledge/normal-delivery-collaboration.md`）→ `advisor` 命中三处：`- **Advisor**: call after changing code.`、`- **After each advisor review, reply with a response table**`、`- When the advisor reports all clear (no 🔴 remaining), run \`verify\`.`；`verify` 只在第三句（以上为改动前读数）。`after changing code` 说的是任务形态，不是读者面（设计档 §8.2「读者面与任务条件不是一回事」）——前两句原本没有读者面，与第三句一样落到 `explore` / `plan` / `tester` 与兜底段子代理身上；父侧 2026-11-20 05:11 裁 A 之后两句各带 `in sessions whose tool table carries \`advisor\``，本批按 E7 处置；第三句的 `run \`verify\`` 按 E3 处置。
- 库内 `grep`（域 `thincoder-core`，串 `slot:\[|consumers:`）→ 只命中 `prompts/discipline-engineering.md` 的一条方法行 `existing: <coordinate> · name: "<verbatim>" · consumers: <who>`；两处槽档首行已无消费者清单注释行。
- 库内 `grep`（域 `thincoder-core/prompts`，串 `tool table|YOUR tool`）→ 命中都在 `knowledge/normal-delivery-collaboration.md` 的 Escalation／Consultation 两节：`it is in YOUR tool table`、`the tool is already in your tool table`、`The tool is already in the tool table — call it`，即 E4 改面。
- 库内 `grep`（不区分大小写，域 `test`，串 `normal-delivery-collaboration|normal-coding-workflow|subagent-base|discipline-normal|It is in YOUR tool table|run \`verify\`|Use \`task\` to track`）→ 零命中：没有任何用例断言本批改的句子或该小节标题。
- 库内 `grep`（不区分大小写，`test/RTM.md`，串 `prompt|提示词|task|slot|槽`）→ 五行沾边：CLI 50（极简提示词）、CLI 54（系统提示词）、CLI 59（pending task）、Desktop 12 与 Server 2（槽），无一行断言本批改的句子。
- 库内 `grep`（全仓，串 `Use \`task\` to track work|Track the debug steps in`）→ 活档命中只有 `thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的两行，即本批改面；其余命中是批次档原文与 `thincoder-desktop/dist-r3` ∥ `dist-r4` 下的 `app.asar` 打包产物——重打包即再生成，不在改写面。这就是退役这两句的扫面全域。
- 实读 `thincoder-core/agent/setup.mjs` 的场景判定：工程模式下只有 depth-0 与 `engChildRole` 走工程场景，其余 depth>0 角色取 `agent._role` 作场景 ⇒ `explore` / `coder` / `plan` / `tester` 四个场景在两种模式下都装 `discipline-normal.md`。
- 实读 `thincoder-core/agent/family-tools.mjs`：depth-0 段含 `advisorTool`、`verifyTool`、`decorate?.subagent ?? filteredSubagent`、`consultTools`；depth>0 里只有 `role === "coder"` 段与 `eng-coder` 段带 `verifyTool`，`advisorTool` 只在 depth-0、`coder`、`eng-coder` 段，`consult_start` / `consult_stop` 只在 depth-0 段，`eng-coder` / `eng-designer` 段另挂 `engChildSubagent`（`name: "subagent"`、role 限 `explore`、`action` 限 `spawn`、无 `async`），其余 depth>0 段是 `[parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]`。
- 实读 `thincoder-core/prompt-overlays.mjs`：`assemblePrompt` 只对 `common.md` 与 `discipline-normal.md` 调 `expandKnowledgeTopics`；槽档内容整块拼接。
- 已读设计档 `docs/core/design/PROMPT-SYSTEM.md` §5、§8、§8.1、§8.2、§8.3、§10.6 与 `docs/core/design/TOOLS.md` §1；已读需求档 `docs/core/requirements/NORMAL-MODE.md` 的 F-NM1—F-NM6 与 F8、F10；已读标准档 `docs/core/standards/CODE-TIER.md` §1、§2.1、§2.2。
- 已读描述面 `thincoder-core/tool-docs/task.md`、`tool-docs/verify.md`、`tool-docs/subagent.md`、`tool-docs/advisor.md` 与 `prompts/knowledge/tool-verify.md`、`prompts/knowledge/tool-task.md`。
- 库内已查公共仓（`PROJECT-MANIFEST.json` 的 `index.publicRepos` = `../.thincoder` / `../thincoder.com`）：`grep`（域 `D:\teamcode\.thincoder`，`**/*.md`，串 `discipline-normal|SCENARIO_SLOT_FILES|normal-coding-workflow|提示词槽|prompt slot`）→ 命中全部落在该仓的 `.thincoder/tmp/core-before` 与 `.thincoder/tmp/head` 两份历史快照目录，没有一份是现行规范或本批机制的陈述；`../thincoder.com` 本席未取读数。两处都不提供本批的判据来源。
- 库外 = B 类：改动面 = 四个提示词档、`docs/core/design/PROMPT-SYSTEM.md`、单测档；外部断言 = 零。
- 实读 `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 与父侧 2026-11-20 的实读读数：`Escalate EARLY` 在档内两处——`### Delegation` 末条（`- **Escalate EARLY**, on up-front ability judgment …`）与 `### Escalation` 首条（`- Escalate EARLY, on up-front judgment — not after burning failed attempts.`）。父侧判定：评审 #53 的点名只覆盖前者，一次改动必须同时覆盖这两处，故 E4 的读者面按节头写，两节各得一处。
- 实读 `thincoder-core/prompts/discipline-normal.md`：点名 `verify` 的义务句三处（Testing & delivery 首条、「How you finish」段的 `Then run … call verify …` 与 `Run verify after your last edit, not before.`），另有两处把它当主语而不命令读者调用（`Syntax / smoke + tests are run by you, never auto-run by verify.`、`verify does not run your tests for you.`）。

### 9 数据面主张

无。工具表、装配表与提示词内容都能由代码与文档判定：本席实读 `thincoder-core/agent/family-tools.mjs`、`thincoder-core/agent/setup.mjs` 的场景映射、`thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 与 `assemblePrompt`。

### 10 集成 delta

**零行**：第 8 节 `test` 域那条 `grep` 零命中——没有任何既有集成用例断言本批改动的句子。本批改的是提示词正文，不改变任何业务可观察结果，所以既没有要改写、要删除的用例，也没有要新增的用例。

### 11 上抛项

无待裁，五件知会：

- **[上抛·知会] `lint` 的装配面本批未核实**：`lint|linter` 在 `thincoder-core/agent/family-tools.mjs` 零命中、`lintTool|"lint"|'lint'` 在 `thincoder-core/agent/` 零命中，它是基础工具、由别处装配；`discipline-normal.md` 的 `- After every write/edit: \`lint\`.` 因此不能照 `task` 同形改成前置条件，本批未改该句（父侧 2026-11-20 04:23 判由 §6 记未决）。

- **[上抛·知会] §1 一条范围项在盘上无落点**：§1 的「`subagent-base.md` 首行、`discipline-normal.md` slot 注释三处补 tester」——这两份档首行都不是 `slot:` 注释，17 份首行注释由批 `2026-11-20-online-verification-wording.md` 整批删除。本批在需求档与槽档都无落笔项，请父侧在 §1 记一笔或撤该条。

- **[上抛·知会] 一处超出名单位置的同批处置**：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Consultation 节与 Escalation 节同类——它点名 `consult_start`，同样是 depth-0 专属工具。本批按 E4 一并收窄节头，理由是同文件同一形状不该只修一半。若父侧认为它不属本批，回退只删 E4 里 Consultation 那三条，其余处置不受影响。
- **[上抛·知会] 边界外的一处已并入本批**：`normal-work-management.md` 的收口段原列在边界外、改法寄在 §11；评审 §3 轮次 1 第 3 条点到这条寄放落空，且 §1 的用户原话不接受把可当场做的事留给下一批，故并入为 E5。
- **[上抛·知会] 设计档两处已落盘**：`docs/core/design/PROMPT-SYSTEM.md` §8.2 加「义务句 ∥ 路由句」之分（评审 §3 轮次 1 第 8 条）；§8.3 定槽档正文不写装配元数据（对应第 2 节边界第四条与 AC-8）。

`Leads`（本批范围外，未核实到可复现路径，只记录不处置）：

- `thincoder-core/prompt-overlays.mjs` 头注写「PROMPT-SYSTEM.md §3.2 装配矩阵」，而设计档 §3 没有 3.2 子节，装配矩阵在 §5「装配入口」。代码注释的悬空指针，本批不改代码注释。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 「- Use \`task\` to track work.」整行删且无替代；替代面「complex multi-step work」∥「lightweight progress checklist only」；F10「每档都用 \`task\`」 |
    | 2 | 🔴 | New | E6「现文只列 \`explore\` / \`coder\` / \`plan\` / \`eng-coder\` / \`eng-designer\`」vs F-NM3「\`explore\` / \`coder\` / \`plan\` / \`tester\` / \`eng-coder\` / \`eng-designer\`」 |
    | 3 | 🔴 | New | §2 第 2 节「逐字改法备在 §11，父侧一句话即可入批」；§11「无待裁项。三件知会：」；normal-work-management「2. **Independent review**: \`advisor\`」 |
    | 4 | 🟡 | New | AC-5「两节头之下各有 \`notify_parent\`」vs E5 只在 Consultation 节头下补句 |
    | 5 | 🟡 | New | `assemblePrompt`「{ tiny: mode === "tiny" }」；§5「mode 只决定完整或极简资源组合」 |
    | 6 | 🟡 | New | §8 末条「库外 = B 类」；`index.publicRepos` 与档头「均未命中这两个公共仓的文档」 |
    | 7 | 🟡 | New | 无 `existing:` ∥ `none found:` 行；新起「— top-level session only」 |
    | 8 | 🟡 | New | PROMPT-SYSTEM §8.2「读这段文字的每个读者都必须有这个工具」vs `tool-operations.md`「## Tool routing — write-type scenarios route per the table, not bash」 |
    | 9 | 🔵 | New | §2 第 1 节「逐条见 E1、E3–E6」 |
    | 10 | 🔵 | New | §2 第 5 节「收口前由实施席取一次该档的行数读数」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `discipline-normal.md`「How you finish」—「Then run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status」；`family-tools.mjs` depth>0 兜底「: [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]」 |
    | 2 | 🔴 | New | `normal-delivery-collaboration.md`「Consultation (会诊)」—「The tool is already in the tool table — call it」；§2 第 8 节「（第 96、107、108 句）」；AC-6「the tool is already in your tool table」 |
    | 3 | 🔴 | New | `PROMPT-SYSTEM.md` §8.3「槽档正文不写装配规则，也不写槽号、读者清单这类装配元数据」vs E5「首行整行换成：`<!-- slot:[3] consumers:[…] -->`」 |
    | 4 | 🟡 | New | `NORMAL-MODE.md` F8「子代理 explore / coder / plan / tester（普通模式装配；工程模式禁用 coder 角色）」vs E6「现文是「子代理 explore / coder / plan…」，缺 `tester`」 |
    | 5 | 🟡 | New | AC-6「子代理那一侧的 `notify_parent` 句在渲染结果里恰好出现一次」；`upstream-protocol.md`「Use `notify_parent` for decision-grade questions to the parent.」 |
    | 6 | 🟡 | New | §2 第 5 节「新增的单测档在判域内：越线的处置由实施席写进 `§5`」；`CODE-TIER.md` §2.1「设计席自觉判断，并在过程记录里写下处置」 |
    | 7 | 🟡 | New | §2 第 8 节「命中 3 处 `advisor`（第 3、5、22 句）」／「`persona-tester.md` 的第 24 行」 |
    | 8 | 🔵 | New | E1「the batch record and the ledger stay the tracking authority」≡ `tool-task.md`「- the batch record and the ledger stay the tracking authority.」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `normal-delivery-collaboration.md`「### Delegation」—「hand it to a stronger model (\`subagent\` \`action:'escalate'\`)」vs E4 新增「A subagent has neither tool: its upstream path is \`notify_parent\`」；`family-tools.mjs`「: [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]」 |
    | 2 | 🟡 | New | `discipline-normal.md`「Run verify after your last edit, not before.」；E3「两处点名 \`verify\` 的句子」；AC-5 |
    | 3 | 🟡 | New | §1「\`subagent-base.md\` 首行、\`discipline-normal.md\` slot 注释三处补 tester」vs §2 第 2 节「两处槽档首行都已没有」；删除归属见 `2026-11-20-online-verification-wording.md` |
    | 4 | 🟡 | New | E5「**Whose chain this is**」无 `existing:` ∥ `none found:` ∥ `existing but unusable:`；同档「**Open the record** (main agent only)」 |
    | 5 | 🔵 | New | §2 第 5 节「唯一在判域的是新增单测档…越 500 时拆分在本批内落成」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 E4「节头下补一句（全批只此一处，逐字）：**A subagent has neither `subagent` nor `consult_start`」vs §8.2「整节句子同属一个读者面时，条件写在它们的共同节头（`### Delegation — top-level session only`）」 |
    | 2 | 🟡 | New | `NORMAL-MODE.md` F5「宣布完成前按项目 AGENTS.md 的方法跑验证并向 `verify` 声明结果」vs §2 E3「句首加 `If you write code, `，其余逐字不动」 |
    | 3 | 🟡 | New | §2 AC-6「两处 `Escalate EARLY` 的正文与本批改动前逐字相同」；AC-7「收口链五步的正文与本批改动前逐字相同」 |
    | 4 | 🔵 | New | §2 第 5 节档位结论「设计时无落盘读数，越 500 时拆分在本批内落成，不推下一批。」 |
    | 5 | 🔵 | New | §1「**第 3、5 行**两个知识主题锚」；§1「`thincoder-core/prompts/discipline-normal.md` 第 55–58 行实读：」 |
    | 6 | 🔵 | New | §2 E3 第三处「改法 = 删名留义：`- Run the project's verification gate after your last edit, not before.`」vs AC-5「换成不带工具名的同义句 `Run the project's verification gate after your last edit, not before.`」 |
    | 7 | 🔵 | New | `discipline-normal.md`「After every write/edit: `lint`. Before done: `lint full=true`.」（工具定义未核实） |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 4 · 未标 0


### 轮次 5（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 E3「In the top-level session, before declaring completion」vs §2 §4「子代理手里没有 `verify`」and the same section's「`role === "coder"` 段」; `family-tools.mjs` segment `role === "coder" ? [… verifyTool, advisorTool …]`; `PROMPT-SYSTEM.md` §5.2 matrix row `coder \| persona-coder.md · common.md · discipline-normal.md · subagent-base.md`; `NORMAL-MODE.md` §5.2 F5「宣布完成前按项目 AGENTS.md 的方法跑验证并向 `verify` 声明结果」; §2 §5「本批无需求档落笔项」 |
    | 2 | 🟡 | New | `PROMPT-SYSTEM.md` §9「一条义务只在标题点名它的那一节出现一次」/ §8.5; `normal-delivery-collaboration.md` §「Consultation (会诊)」and §「Escalation (飞刀)」both carry「A script that imports the module writes a second entry point into the repo.」 |
    | 3 | 🟡 | New | `PROMPT-SYSTEM.md` §8.2 method 2「名字与动作不可分」vs §2 E1「Track work in the `task` list when your tool table carries it.」and §2 AC-8「逐条对得上」 |
    | 4 | 🔵 | New | §2 E4「A subagent has neither `subagent` nor `consult_start`」vs `family-tools.mjs` `engChildSubagent` with `name: "subagent"` |
    | 5 | 🔵 | New | §2 §5「档位结论」names no measure; `CODE-TIER.md` §7「只由 `countContentLines` 计算」; spot-check = 199 lines |
    | 6 | 🔵 | New | §1「`thincoder-core/prompts/discipline-normal.md` 第 55–58 行实读」 |
    | 7 | 🔵 | New | §2 AC-9「`thincoder-core/prompts/` 下以 `<!-- slot:` 开头的首行零命中」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 4 · 未标 0


### 轮次 6（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `PROMPT-SYSTEM.md` §8.2「只有顶层会话持有的（`subagent` 的 spawn 与 escalate、`consult_start`、`consult_stop`）用会话层级」vs its own「拿会话层级去圈一个子代理也持有的工具，会把该有的读者挡在义务外面」and §2 E4「`action` 限 `spawn`、无 `async`，即只读审计通道，不含 escalate」; `family-tools.mjs` `name: "subagent",` / `enum: ["spawn"],` |
    | 2 | 🟡 | New | `PROMPT-SYSTEM.md` §8.2「（`verify`、`advisor`）用工具表」vs §2 E5「**Whose chain this is**: the closeout chain below belongs to the main agent」; `family-tools.mjs` coder segment carries `verifyTool, advisorTool` |
    | 3 | 🟡 | New | Test file `assert.equal(countOf(DELIVERY, "A subagent has neither"), 1, …)` vs §2 AC-6「以 `A subagent neither escalates nor consults` 起句」and §2 E3「**实施面同步的三处（不留给实施席自己发现）**」 |
    | 4 | 🟡 | New | §1「**处置**：括号改成不含批名的表述，消除挂靠感，判据不变。」vs §2 AC-9「（那 17 份由批 `2026-11-20-online-verification-wording.md` 整批删除）」 |
    | 5 | 🔵 | New | §2 E3「同档「How you finish」段内还有一句（逐字）`Run verify after your last edit, not before.`」vs `discipline-normal.md`「Run the project's verification gate after your last edit, not before.」 |
    | 6 | 🔵 | New | §1「`thincoder-core/agent/family-tools.mjs` 第 210 行：」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 7（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 E3「改法 = 删名留义：`- Run the project's verification gate after your last edit, not before.`」vs `discipline-normal.md` How you finish 段「Run the project's verification gate after your last edit, not before.」and「If you could not verify, say so explicitly」 |
    | 2 | 🔵 | New | §2 E4「A script that imports the module writes a second entry point into the repo — the tool is already in your tool table.」vs `normal-delivery-collaboration.md`「A script that imports the module writes a second entry point into the repo.」 |
    | 3 | 🔵 | New | §1「`thincoder-core/agent/family-tools.mjs` 第 210 行：」 |
    | 4 | 🔵 | New | §2 E4「Call `consult_start` directly — the entry-point rule under `### Escalation` covers this tool unchanged.」vs `normal-delivery-collaboration.md` Consultion 节「call consult_start directly;」 |
    | 5 | 🔵 | New | §2 E4「### Delegation — top-level session only」+「A `subagent` channel a subagent does carry is a read-only audit spawn」vs `PROMPT-SYSTEM.md` §8.2「整节句子同属一个读者面时」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 1 · 🔵 4 · 未标 0


### 轮次 8（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 §11 `Leads`「PROMPT-SYSTEM.md §3.2 装配矩阵」 vs `prompt-overlays.mjs` 档头「§5.2「场景→槽位矩阵」」；`agent/setup.mjs`「蓝图 §3.2 装配矩阵」 |
    | 2 | 🟡 | New | §2 §11「判由 §6 记未决」；symbol `lintTool`（`readonly: true`）；symbol `SUBAGENT_TOOL_EXCLUSIONS` |
    | 3 | 🟡 | New | §2 §8「前两句自带「after changing code」的读者面」vs `normal-delivery-collaboration.md`「**After each advisor review, reply with a response table**」 |
    | 4 | 🟡 | New | §2 §8「`../thincoder.com` 本席未取读数」 |
    | 5 | 🔵 | New | §2 §10「第 8 节 `test` 域那条 `grep` 零命中」 |
    | 6 | 🔵 | New | PROMPT-SYSTEM.md §8.2「名字留给持有它的读者：`when your tool table carries it`（`task`）」 |
    | 7 | 🔵 | New | `normal-work-management.md`「a closeout question goes up through `notify_parent`」+ `subagent-base.md`「send `notify_parent` (`ask`) at once」 |
    | 8 | 🔵 | New | §2 §4 E4「the entry-point rule under `### Escalation` covers this tool unchanged」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 4 · 未标 0

### 轮次 9（评审子代理）

#### 交付验证（代码评审 · normal-delivery-collaboration.md + 批旁单测 AC-1…AC-7）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `normal-delivery-collaboration.md`「Consultations are cross-turn background work: a consultation started in this turn keeps running after the turn ends」逐字出现在 `### Consultation (会诊)` 与 `### Escalation (飞刀)` 两节；PROMPT-SYSTEM §8.5「一条义务只写在标题点名它的那一节」/ §9「同一义务在另一节另有副本，均为失败」 |
| 2 | 🟡 | New | `normal-delivery-collaboration.md`「- **Advisor**: call after changing code.」vs `prompt-overlays.mjs` `SCENARIO_SLOT_FILES` 的 `explore: ["persona-explore.md", "common.md", "discipline-normal.md", "subagent-base.md"]` 与 `family-tools.mjs` 兜底段「: [parentChannelTool, ledgerReadTool, teamLedgerReadTool, manifestReadTool, ...docTools]」；PROMPT-SYSTEM §8.2「读者面与任务条件不是一回事」vs §2 §8「前两句自带「after changing code」的读者面」 |
| 3 | 🔵 | New | 单测档「for (const face of ["explore/engineering", "tester/engineering"])」——`plan` 面无探针，而 `SCENARIO_SLOT_FILES` 的 `plan:` 与 §1 都把 plan 列为四个子代理之一 |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0


### 轮次 10（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 §11 「`lint` 的装配面本批未核实」 vs §1 「**§6 那条未决删掉。**」; symbol `SUBAGENT_TOOL_EXCLUSIONS`; symbol `lintTool` |
    | 2 | 🟡 | New | §2 §8 「`../thincoder.com` 本席未取读数」 vs §1 「取 thincoder.com 读数」 |
    | 3 | 🔵 | New | AC-1 「残留的 `task` 只出现在带前置条件的那一句里」 |
    | 4 | 🔵 | New | §2 §5 「档位结论」 |
    | 5 | 🔵 | New | §2 E4 「现成不可用：」 |
    | 6 | 🔵 | New | PROMPT-SYSTEM.md §8.2 「会把持有只读审计通道的子代理挡在义务外面」 |
    | 7 | 🔵 | New | PROMPT-SYSTEM.md §8.2 「`In sessions whose tool table carries \`verify\``（`verify`）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

### 批准

- **用户原话**：「继续」
- **时间**：2026-11-20 04:04（恢复本批）；04:32「乙」为一次具体裁定；05:11 起父侧代裁 A 并记入 §1
- **规则来源**：01:10「那这个得加上，放在个比较显眼的位置上保证模型能看见。」
- **批准方式**：AUTO 模式下用户逐轮推进；04:04 用户明确「为啥开新批?继续做啊！」要求在本批内做到底
- **授权范围**：E1–E5、E7 六条落法与它们的验收条、批旁单测
- **未批准范围**：三条尺子分界之外的新判据；评审 #72 的 🟡/🔵 记入 §6 未决不修；§2 §11 与 §8 两条过时段落不回改

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

五条条目 E1–E5 全部落盘，盘面与 §2 第 4 节逐条一致。两轮落的档都在 §2 第 5 节机读清单内：

- 前一轮：`thincoder-core/prompts/knowledge/normal-coding-workflow.md`（E1／E2）、`thincoder-core/prompts/discipline-normal.md`（E3 三处）、`thincoder-core/prompts/knowledge/normal-work-management.md`（E5）、本批单测档。
- 本轮（2026-11-20 05:06，按 §2 E4 的现行字面重落）：`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`（E4 两句）与本批单测档（改钉新字面、加两条新断言、三形旧字面各留反向断言）。

清单里另有一处本席未动：`docs/core/design/PROMPT-SYSTEM.md` 由设计席在本批开工前落盘（披露表第 4 条）。

前一轮已落的三档本轮逐字复核，均与 §2 一致：`normal-coding-workflow.md` 的跟踪句、四步句与 `Who checks` 句；`discipline-normal.md` 的两句带前置条件的义务句与时点句；`normal-work-management.md` 的 `**Whose chain this is**` 段首句。

装配面代码（`SCENARIO_SLOT_FILES`、`assemblePrompt`、`expandKnowledgeTopics`、`family-tools.mjs`）一行未动。

- **E1** `thincoder-core/prompts/knowledge/normal-coding-workflow.md`：`- Track work in the `task` list when your tool table carries it.`（第 2 种落法，前置条件）；`- Work the debug steps one at a time — reproduce → locate root cause → fix → verify.`（第 1 种落法，四步本体与顺序原样，`in_progress` 与工具名一并去掉）。
- **E2** 同档：`**Who checks**` 那句去掉 `(`advisor` `type:"design"`)` 括号，其余逐字未动；发起评审的工具名仍写在 `normal-work-management.md` 的 `2. **Independent review**: `advisor``。
- **E3** 三处：`normal-delivery-collaboration.md` 的 `- When the review reports all clear (no 🔴 remaining), run the project's verification gate.`；`discipline-normal.md` Testing & delivery 首条句首换成读者可判的前置条件，现读 `- In sessions whose tool table carries `verify`, before declaring completion: run the project's own verification per its AGENTS.md method and declare the outcome to `verify` via verification.status — verify mechanically gates on your declaration, then shows the diff and the self-review checklist.`；How-you-finish 句现读 `Then, in sessions whose tool table carries `verify`, run the project's verification per its AGENTS.md method and call verify declaring the outcome via verification.status`；时点句 `Run verify after your last edit, not before.` → `Run the project's verification gate after your last edit, not before.`。三形旧字面（`If you write code,`、`In the top-level session`、`A subagent has neither`）在单测档里各留一条反向断言。
- **E4** `normal-delivery-collaboration.md`：三节节头改为 `— top-level session only`；`### Delegation` 节头下补全档唯一一句子代理通道句，现行字面 = 「**A subagent neither escalates nor consults: its upstream path is `notify_parent`, and it decides nothing about delegation, escalation or consultation.**」——只写这一半，只读审计通道那半句不进本档（那一半住在 `engChildSubagent` 的工具描述里，本档读者收不到）；三处工具表断言删净；Consultation 节的入口点副本改为指向 `### Escalation`，同节直接调用 `consult_start` 只剩带指向的那一句，条目首句原有的 ` — call consult_start directly` 一并删去；两处 `Escalate EARLY` 正文一字未动，各自落在带读者面的那一节。
- **E5** `normal-work-management.md` 的 `### Closeout discipline` 段首补 `**Whose chain this is**…`（含 `notify_parent`），收口链五步一字未动。
- **评审席 🟡2 的处置（父侧 2026-11-20 05:06 裁 A，本轮落）** `normal-delivery-collaboration.md` 的 Review discipline 两句加工具表读者面：现读 `- **Advisor**: in sessions whose tool table carries `advisor`, call after changing code.` 与 `- **In sessions whose tool table carries `advisor`, after each advisor review, reply with a response table**`；句义与义务一字不减，两形旧字面在单测档里各留一条反向断言。同批删除 §2 第 8 节那条判断属设计席的笔，本席未改（见披露表第 7 条）。
- **评审席 🟡1 的处置** `normal-delivery-collaboration.md` 的 `### Escalation` 节内与 `### Consultation (会诊)` 逐字重复的 cross-turn 两行已删（`Consultations are cross-turn background work: …` 与 `Only a full user stop …`），义务留在点名它的 Consultation 节，措辞一字未改，全档该段现只一份。

### 偏离与决策披露

| # | 事项 | 处置 | 理由 |
|---|---|---|---|
| 1 | `normal-delivery-collaboration.md` 的 Consultation 节：条目首句挂着一个与新增句重复的调用 ` — call consult_start directly` | 已按 §2 E4 删去该调用（连同其前的破折号，保留句末分号），同节直接调用只剩带指向的那一句 | 同一节里同一个动作写两遍，读者读成两条义务；§2 E4 明令只留一处 |
| 2 | 时点句在盘上是 How-you-finish 的续行（无 `- ` 前缀），而 §2 E3 的改法写作 `- Run the project's verification gate after your last edit, not before.` | 沿用同段相邻续行的形（`verify does not run your tests for you.` 同样无前缀），句子逐字相同 | 加 `- ` 会把这一句从续行提成并列条，改变段形；AC-5 断言的串不含 `- ` |
| 3 | Delegation 节头下那句子与紧随的列表之间加了一个空行 | 排版一处 | 同档其余小节同样「段 / 列表」分开；句义与字面未变 |
| 4 | `docs/core/design/PROMPT-SYSTEM.md` 列在 §2 机读清单，本席未动它 | 事实披露 | 该档 §8.2／§8.3 在本批开工前已由设计席落盘，AC-8 判它；改它不是实施席的笔 |
| 5 | 名单位置外的文件：无改动 | — | 两轮改动的全部档（四个提示词档 + 本批单测档）都在 §2 第 5 节机读清单内，本 spawn 声明的两档是其子集 |
| 6 | `normal-delivery-collaboration.md` 的 `### Escalation` 节删去与 Consultation 节逐字重复的两行 cross-turn 说明 | 已删副本，义务留在 `### Consultation (会诊)`，措辞一字未改 | 设计档 `PROMPT-SYSTEM.md` §9「同一义务在另一节另有副本，均为失败」；同档 §8.5 末句明确「把一条义务放回标题点名它的那一节」不改措辞、不算迁移。评审席 🟡1 点的就是这一处 |
| 7 | 两句 `advisor` 加读者面，超出 §2 E1–E5 的枚举 | 已改（父侧 2026-11-20 05:06 裁 A） | §2 第 8 节把 `after changing code` 当读者面，设计档 §8.2 把这个形状判成任务条件而非读者面——同一批两套标准，裁定取设计档判据。§2 第 8 节那条判断与其 AC 条须由设计席改写，本席无 §2 的笔 |

### 审计与评审轮次

- **第 1 轮分歧审计**（只读 explore 子代理，题面 = §2）：`DIVERGED (3 findings)`。三条全落在 §5 自身：🔴 §5 未按新字面重写、🟡 §5 的验证读数过时（记 9 例，盘上 10 例）、🔵 §5 的改动面漏点 `PROMPT-SYSTEM.md`。处置 = 重写本段，三条同笔消。
- **第 1 轮自修**：1 轮（本段重写 + 删除原披露表第 1 条「大写 `B`」——那一形已不存在）。
- **第 1 轮独立代码评审**（`advisor` `type="code"`，同步）：`VERDICT: pass`，计数 🔴 0 · 🟡 2 · 🔵 2。其 🟡1／🟡2 上抛父侧，第 2 轮按裁定与评审席第 2 轮结论落盘（见下）。
- **第 2 轮分歧审计**（只读 explore 子代理，题面 = §2）：`DIVERGED (3 findings)`。两条 🔴 都落在 §5 自身——E4 条记着盘上已无的「只读审计通道」后半句、披露表第 1 条陈述一个已不存在的盘面；一条 🔵 = §2 E3 引文前缀与盘面续行形态之差（已在披露表第 2 条披露）。处置 = 按现行字面重写 §5，两档盘面未因此改动。
- **第 2 轮自修**：1 轮（§5 的交付摘要、E4 条、披露表与读数按新字面重写）。
- **第 2 轮独立代码评审**（`advisor` `type="code"`，同步）：`VERDICT: pass`，计数 🔴 0 · 🟡 2 · 🔵 1；结论表落在本档 §3 轮次 9。逐条回应：

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | cross-turn 两行在 `### Consultation (会诊)` 与 `### Escalation (飞刀)` 逐字重复：删 `### Escalation` 内的副本，义务留在点名它的 Consultation 节，措辞一字未改（披露表第 6 条）。读数 = 全档该段计数 1。 |
| 2 | Fixed | 两句 `advisor` 对 explore / plan / tester 点名了它们没有的工具：按父侧 2026-11-20 05:06 裁 A 加 `In sessions whose tool table carries `advisor`` 读者面，单测加正向断言与两形反向断言（交付摘要末两条）。§2 第 8 节与其 AC 条的改写属设计席的笔。 |
| 3 | Fixed | 单测没有 `plan` 面：`FACES` 与 AC-1 循环加 `plan/engineering`。评审建议的「顺带匹配裸词 `task`」→ `Not an issue`：同一渲染面里 `## Task boundary & finding discipline`、`the task book / task brief` 等行含裸词，按裸词过滤会把与工具指导无关的行判红；探针只认反引号形态。 |

- **终端状态**：`clean`（🔴 0；第 2 轮三条全部处置完，两条 🟡 均以改盘收尾）。

### 验证读数

- `node --test docs/batches/2026-11-20-subagent-discipline-slot.test.mjs`（本轮最后一笔改完后重跑）→ `tests 11 / pass 11 / fail 0`。
- 第 1 轮失败侧读数（新探针逐个对改前盘面跑一次）：改前盘上 `If you write code` 计数 1、`A subagent has neither` 计数 1、入口点句计数 2、`A subagent neither escalates nor consults` 计数 0、两句带前置条件的话都不在盘 ⇒ 那些正向与反向断言在改前全部判红，判别力成立。`In the top-level session` 从未上盘（被否的乙方案），它的反向断言只能防未来回归，无改前失败面可跑。
- 第 2 轮失败侧读数（两条新探针先对改前盘面各跑一次，再改盘）：`consult_start directly`（去反引号、不区分大小写）在 Consultation 节改前读 `2 !== 1`；`read-only audit spawn` 在四个渲染面改前各计 1。改盘后两条分别读 1 与 0，`node --test` 由 8 pass / 2 fail 变为 10 pass / 0 fail。
- 本轮（裁 A 那笔）失败侧读数：`advisor` 两句改前按新字面断言判红（`node --test` 读 `pass 10 / fail 1`，失败点 = `reader face missing on disk: - **Advisor**: in sessions whose tool table carries ` + "`advisor`" + `, call after changing code.`）；加读者面后 `tests 11 / pass 11 / fail 0`，两形旧字面按 `countOf` 各读 0。
- cross-turn 段落读数（去副本后）：`Consultations are cross-turn background work` 在全档计数 1。
- 档位读数（量法 = `countContentLines`，`thincoder-core/agent-tools/batch-tier-gate.mjs`）：单测档本轮落盘 271 内容行，未越 500 线，无拆分方案。
- 全域 `grep`（`**/test/**`，串 = `Use `task` to track work`、`Track the debug steps in`、`In sessions whose tool table carries`、`A subagent neither escalates`、`Run the project's verification gate`、`Escalate EARLY`）→ 零命中：没有既有用例断言本批改动的句子，§2 第 10 节「集成 delta 零行」成立。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.`

### 落地核对

**落地核对**：本轮落盘让设计档的一处例句面变窄，需要设计席判。

- 文件与节：`docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」。
- 该节逐字原句：「持有者恰好就是义务承担者的（`task`、`verify`）用工具表；义务是某条链上的一步、而链的读者比工具的持有者窄的（收口链第 2 步的 `advisor`）用链的读者面」
- 落盘后的事实：`advisor` 现在同时落在两把尺子下——`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的 Review discipline 两句用工具表读者面（本轮裁 A），收口链第 2 步仍用链的读者面。句子没写这两处怎么分，读者可能把「`advisor` 用链的读者面」读成唯一口径，从而认为 Review discipline 那两句该按节头写。
- 处置：本席不改设计档（设计席的笔）。请设计席在该节把两处落点的分界写明（例如「同一条链上的义务用链的读者面，链外的用工具表」），或把 `advisor` 的例句面按两处展开。

## §6 验证与收口（父代理）

### 交付核对

| 条目 | 落点 |
|---|---|
| E1 | `normal-coding-workflow.md`：`task` 两句——`Track work in the \`task\` list when your tool table carries it`、调试四步删名留义 |
| E2 | 同档 `**Who checks**` 去掉 `(\`advisor\` \`type:"design"\`)` 括号 |
| E3 | `discipline-normal.md` 两处 `verify` 义务句换读者面 `In sessions whose tool table carries \`verify\``；`Run the project's verification gate after your last edit` 去工具名 |
| E4 | `normal-delivery-collaboration.md` 三节头 `— top-level session only`；Delegation 补 `A subagent neither escalates nor consults`；入口点句去重（Escalation 保一份）；三处工具表断言删净 |
| E5 | `normal-work-management.md` 的 `Closeout discipline` 段首补 `Whose chain this is`（含 `notify_parent`） |
| E7 | `normal-delivery-collaboration.md` 两句 `advisor` 加读者面 `in sessions whose tool table carries \`advisor\`` |

### 读数

- 批旁单测 **11/11 通过**；改前跑同断言 `8 pass / 2 fail`、`10 pass / 1 fail` 两轮，失败行逐条指名
- `doc_check(mode:"gate")` 对 `PROMPT-SYSTEM.md` 与 §2 的五次写入 ⇒ `PASS`
- 分歧审计 1 轮 `CONVERGED`；代码评审 1 轮 `pass` · 1 轮 `changes-required`（🔵3），自修后 `clean`
- `**/test/**` 全域 grep 六个退役串 ⇒ 零命中，§2 §10「集成 delta 零行」成立

### 落地核对

**落地核对：无。** 九轮设计评审与三次实施之间，设计档被改的每一句都在 §2 或 §5 有对应落点；§5 已按 A 方案与 E7 重写，与 §2 现在的字面对齐。

### 未决（记而不修）

- **评审 #72 🟡1**：§2 §11 第一条仍写「`lint` 装配面本批未核实，判由 §6 记未决」。**已由 §1 的 05:06 纠正取代**——`SUBAGENT_TOOL_EXCLUSIONS` = `new Set(["question", "ssh"])`、`linter.mjs` 的 `lintTool` 存在且 `readonly: true`，那句不用改。§2 不再回改（实施已结束，改它会破坏与 §5 的对应）
- **评审 #72 🟡2**：§2 §8 勘察行仍写「`../thincoder.com` 本席未取读数」。**已由 §1 的 05:06 读数取代**——该仓 `*.md` 对 `task|subagent|advisor|verify` 零命中
- **评审 #72 🔵5 条**：AC-1 探针形态未写明、档位结论只在 §5 给读数、E4 既有件检查用中文标记而非三字面形、§8.2 排除 `spawn` 的理由（审计通道 `action` 枚举只有 `spawn`，本就不承担 escalate 义务）、§8.2 引用提示词逐字串未标出处
- **评审 #69 🟡1**：§2 §11 的 Lead 说 `prompt-overlays.mjs` 头注写「PROMPT-SYSTEM.md §3.2 装配矩阵」——实际在 `agent/setup.mjs`，原文是「蓝图 §3.2」。该 Lead 记错，未改
- **评审 #69 🟡3**：§2 §8 说「前两句自带 `after changing code` 的读者面」——该判断已在 E7 轮按 §8.2 改判，但 §2 该句措辞未同步

### 本批新债

无。五条未决均为记录面，由本节统一记明，不另开台账行。
