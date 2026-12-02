# 2026-11-30 · standards-always-injected
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户裁定（2026-11-30）：「标准层永远要注入！设计如果不是这样就是设计错了。」触发面 = 上一轮排查发现 `thincoder-core/advisor/messages.mjs` 的两处 `injectProjectStandards` 调用被 `if (agent.config?.agent?.engineering)` 门住，普通模式下代码评审与设计评审都拿不到标准层——本次代码评审因此按通用直觉建议「把单测迁进常驻档」，与 `docs/core/design/TESTING.md` §3.1「单元 | 批次目录中的测试档 | 当前开发改动 | 用毕即删，不进常驻集合」相抵。。
> 台账 = #87（PROMPT-SYSTEM · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 02eec0b7d451916888e9ba2ae7c8b9bb81c28161
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 2.1 现状：两件事被混成了一件

- `common.md` 是**提示词**：产品对模型说的话，随包发布（`thincoder-core/prompts/`），换项目不变。
- 标准层是**文档**：项目自己的规矩，由每个项目的 `PROJECT-MANIFEST.json` 的 `docRoot.standards` 声明，换项目全换。

现状把两者都当「评审拿不到」处理，但机制各自错位。

**① 提示词没装配。** 评审系统提示词只取 `loadAdvisorPrompt`，与 `assemblePrompt` 的槽位链完全分离：

- 依据 `thincoder-core/advisor.mjs`「const ADVISOR_ROUND1 = loadAdvisorPrompt("advisor-round1.md")」
- 依据 `thincoder-core/advisor.mjs`「  if (!hasPrior) return applyPromptInjections(ADVISOR_ROUND1)」

而 `common.md` 是每个 agent 场景都装配的公共槽：

- 依据 `thincoder-core/prompt-overlays.mjs`「  normal: ["persona-normal.md", "common.md", "discipline-normal.md"],」

⇒ 评审拿不到 `common.md` 的术语表（含单元/集成测试定义）、证据纪律、判据纪律。

**② 文档被当提示词贴。** `injectProjectStandards` 把标准层每份档的正文拼进评审消息：

- 依据 `thincoder-core/advisor/project-context.mjs`「  const blocks = readable.map((r) => ({ path: r.path, text: `<!-- standards file: ${displayPath(r.path)} -->\n${r.text}` }))」

这是把**项目数据**烧进**产品对模型说的话**——换一个项目，那段正文全是错的。

**③ 模式门。** 两处调用被 `if (agent.config?.agent?.engineering)` 门住（设计轨、代码轨各一处），普通模式两条轨都拿不到。

**后果（实测）**：本会话的代码评审在普通模式下跑，判据面里没有 `docs/core/design/TESTING.md` §3.1「单元 | 批次目录中的测试档 | 当前开发改动 | 用毕即删，不进常驻集合」，于是按通用工程直觉建议「把单测迁进常驻档」——与项目规则相抵。

### 2.2 裁定

用户裁定（2026-11-30）：

- 「common.md是提示词！标准是文档！你分得清吗？」
- 「标准不应该是注入，应该是按需读」

⇒ 两条互不相干的机制：

| 面 | 性质 | 机制 |
|---|---|---|
| `common.md` | 提示词（产品） | **装配整个**——与执行席同一条链 |
| 标准层 | 文档（项目） | **按需读**——只给路径与读指令，不贴正文 |

### 2.3 修法

**① 评审系统提示词装配 `common.md`**

`advisor.mjs` 新增模块级常量，四个 return 分支统一改成 `applyPromptInjections(<round prompt> + "\n\n" + ADVISOR_COMMON)`。

三道变换缺一不可：

- `expandKnowledgeTopics`（`COMMON` 已做）：`common.md` 有 15 个知识锚，不展开就是死文本。
- `filterToolRouting(…, ADVISOR_ROUTING_TOOLS)`：`## 工具路由` 列全套工具，评审只有八件；不裁剪就是指引它调不存在的工具。`batch` 不参与裁剪（该函数不读它），故工具表取基底八件即可。
- `dropLazyKnowledgeAnchors`（新增）：`expand=lazy` 的锚行留给持有 `knowledge` 工具的读者；评审没有该工具，那些行是死文本。

**② 标准层改成按需读**

`injectProjectStandards` 态 3 从「贴正文」改成「列路径 + 读指令」。态 1（未声明）与态 2（声明了读不到）不变——它们是降级提示，不是注入。半读句（部分读不到）保留。

删掉预算帽与截断指针：不再贴正文，就没有截断。

**③ 去掉模式门**

`messages.mjs` 两处 `if (agent.config?.agent?.engineering)` 去掉，无条件调。

**④ 评审工具表加 `knowledge`**

`common.md` 写着「需要正文时用 `knowledge get <id>` 取回」。按 `PROMPT-SYSTEM.md` §8.2，提示词要求读者做一件只有某个工具能做的事时，读这段文字的每个读者都必须有这个工具——所以 `advisorToolsFor` 加 `knowledgeTool`（只读、无副作用，与「ZERO git, every round」不冲突）。

这一条是 ① 的**必然连带**，不是另起一摊：不装配 `common.md` 就不需要它；装配了而不给工具，`## 知识锚` 那节与八条 `expand=lazy` 锚行全是取不回的死文本。给了工具，锚行就是**主题清单**，不需要另写一道剥锚变换。

### 2.4 不动面

- 不改 `advisorToolsFor` 的**挂载判据**（`reviewHoldsBatchWrite` 与 `batch` 的追加条件）：标准层是消息面，不是工具面。工具表只加一件只读的 `knowledge`（§2.3 ④）。
- 不改 `reviewHoldsBatchWrite`：它判 `§3` 写通道。
- 不改 `injectProjectGuide` / `injectDocumentMap`：指南与文档地图仍是注入——它们是**指针**，不是规则正文。
- 不改 `collectStandardDocs`：遍历、排序、去重、不可读原因全部保留——按需读仍要知道有哪些档。

### 2.5 连带面（本批必改）

改「注入正文」为「按需读」会改掉 RTM 故事 24 的验收面：

- 依据 `test/rtm/batch-ledger.md`「| 24-1 | 夹具项目声明 `docRoot.standards` = 一个在盘目录（层内一份标准档），在该项目里发起一次设计评审 | 评审消息组装面含 `## Project Standards` + 用途句 + 该档定位注（绝对路径）+ 该档正文首行；返该档绝对路径 |」

⇒ 24-1 / 24-4 / 24-6 / 24-7 的「正文在场」断言改成「路径在场 + 读指令在场 + 正文不在场」。

### 2.6 验证

- 单元测试（跟批档走，收口前删除）：普通模式 agent 走 `buildAdvisorSystemPrompt`，四个分支都含 `common.md` 的术语表首行与 `## 术语`；`## 工具路由` 不含 `write`/`git`/`step`；无 `{{knowledge:` 残留。
- 单元测试：`injectProjectStandards` 态 3 产出路径清单与读指令，不含标准档正文。
- 既有集成档 `test/integration/review-standards-injection.test.mjs` 按新验收面改后全绿。
- `doc_check` 三份文档。

### 2.7 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/advisor.mjs` | 装配 `common.md`（四分支） |
| `thincoder-core/advisor/loop.mjs` | `advisorToolsFor` 加 `knowledgeTool` |
| `thincoder-core/advisor/project-context.mjs` | 态 3 改按需读 |
| `thincoder-core/advisor/messages.mjs` | 去两处模式门 |
| `docs/core/design/PROMPT-SYSTEM.md` | §8.6 / §9 |
| `docs/core/design/MANIFEST.md` | §2.12 |
| `docs/core/requirements/PROMPT-SYSTEM.md` | 评审面那条 |
| `test/rtm/batch-ledger.md` | 24-1 / 24-4 / 24-6 / 24-7 |
| `test/integration/review-standards-injection.test.mjs` | 同上 |



## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-core/advisor.mjs` 的 `ADVISOR_ROUTING_TOOLS` 与 `common.md`「先问 `manifest`」/「子代理给父侧的决定级问题用 `notify_parent`」——评审工具表无此两件（`advisorToolsFor` 基底九件） |
| 2 | 🔴 | New | `docs/core/design/PROMPT-SYSTEM.md` §9「每个执行席的最终装配文本里有一句 `docRoot.standards` 的读指令，写明本席的动手时点」——主 agent 两模式均无（`persona-normal.md` 零命中，`persona-engineering.md` 只有「本仓裁定读需求/设计/标准层」） |
| 3 | 🟡 | New | `thincoder-core/advisor/project-context.mjs` 的 `collectStandardDocs` 仍 `readFileSync(p, "utf8")` 并回 `readable[].text`，态 3 只打印 `r.path` |
| 4 | 🟡 | New | `thincoder-core/advisor/messages.mjs` 设计轨指令 2「methodology compliance (does it follow the project's standards as provided?)」 |
| 5 | 🔵 | New | `thincoder-core/advisor/project-context.mjs`「本函数只留三态组装与预算——可读单元不变」 |
| 6 | 🔵 | New | `thincoder-core/advisor.mjs` 头注「tools (read, glob, grep, ls, lsp, code_search)」 |
| 7 | 🔵 | New | `thincoder-core/advisor/loop.mjs` 头注「`doc_graph` 只读变体」（注册名 `repo_graph`） |

VERDICT: changes-required
计数：🔴 2 · 🟡 2 · 🔵 3

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `ADVISOR_ROUTING_TOOLS` 现含 `manifest`；`advisorToolsFor` 基底含 `manifestReadTool`；`common.md`「工具表里有 `notify_parent` 时，子代理给父侧的决定级问题用它。」（落法 2 前置条件） |
| 2 | 🔴 | Unfixed | `PROMPT-SYSTEM.md` §9「每个执行席的最终装配文本里有一句 `docRoot.standards` 的读指令，写明本席的动手时点」——`persona-normal.md` 零读指令，`persona-engineering.md` 只有「本仓裁定读需求/设计/标准层」，`discipline-normal.md` 无「## 标准层（项目规范）」节 |
| 3 | 🟡 | Unfixed | `collectStandardDocs` 仍 `members.push({ path: p, dirIndex, rel, text: readFileSync(p, "utf8") })`，态 3 只消费 `r.path` |
| 4 | 🟡 | Fixed | `messages.mjs` 指令 2「methodology compliance (read the files listed under `## Project Standards` first, then judge against them?)」 |
| 5 | 🔵 | Fixed | `project-context.mjs`「本函数只留三态组装与路径清单——可读单元不变」 |
| 6 | 🔵 | Fixed | `advisor.mjs` 头注「The exact tool table lives in `advisor/loop.mjs`'s `advisorToolsFor` and is deliberately not enumerated here」 |
| 7 | 🔵 | Fixed | `loop.mjs` 头注「评审段拿到两件只读工具：`doc_check` 本体 ∥ `repo_graph`（六动作全只读）」 |
| 8 | 🟡 | New | `common.md`「再用文档地图或 `doc_search` 在这两层里找到拥有这件活的档」与台账行「`ledger` 工具」——评审工具表无此两件（item 1 同一机制，上一轮未点名） |
| 9 | 🔵 | New | `advisor.mjs`「评审只有九件」/「基底九件」vs `loop.mjs`「十件只读工具」——本批加 `manifest` 后计数未同步 |
| 10 | 🔵 | New | `loop.mjs`「Test seam: the tool set is pure（恒在六工具 + 批次档绑定條件）」 |
| 11 | 🔵 | New | `loop.mjs` 头注「`doc_graph` 只回答「谁引了谁」——两者都不是判据面」——注册名 `repo_graph` |

计数：🔴 1 · 🟡 2 · 🔵 3

VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `advisor.mjs` 的 `ADVISOR_ROUTING_TOOLS` 含 `manifest`；`advisorToolsFor` 基底含 `manifestReadTool`；`common.md`「工具表里有 `notify_parent` 时，子代理给父侧的决定级问题用它。」 |
| 2 | 🔴 | Fixed | `persona-normal.md`「项目声明了 `docRoot.standards` 的地方，动盘改代码或正文文档之前先读它」；`persona-engineering.md`「定需求、定验收、定边界之前先读它」；`discipline-normal.md`「## 标准层（项目规范）」节「各执行席在动手前必须读取」 |
| 3 | 🟡 | Unfixed | `project-context.mjs` 的 `collectStandardDocs` 仍 `members.push({ path: p, dirIndex, rel, text: readFileSync(p, "utf8") })`，态 3 只消费 `r.path`；本轮无任何不修理由 |
| 4 | 🟡 | Fixed | `messages.mjs` 指令 2「methodology compliance (read the files listed under `## Project Standards` first, then judge against them?)」 |
| 5 | 🔵 | Fixed | `project-context.mjs`「本函数只留三态组装与路径清单——可读单元不变」 |
| 6 | 🔵 | Fixed | `advisor.mjs` 头注「The exact tool table lives in `advisor/loop.mjs`'s `advisorToolsFor` and is deliberately not enumerated here」 |
| 7 | 🔵 | Fixed | `loop.mjs` 头注「评审段拿到两件只读工具：`doc_check` 本体 ∥ `repo_graph`（六动作全只读）」 |
| 8 | 🟡 | Fixed | `common.md`「再用文档地图或 `doc_search`（工具表里没有它时用 `grep` / `repo_graph`）在这两层里找到拥有这件活的档」与台账行「`ledger` 工具（主 agent 面）」——两处均加了前置条件 |
| 9 | 🔵 | Fixed | `advisor.mjs`「评审只有十件」/「基底十件」与 `loop.mjs`「十件只读工具」一致 |
| 10 | 🔵 | Fixed | `loop.mjs`「Test seam: the tool set is pure（恒在十件只读工具 + 批次档绑定條件）」 |
| 11 | 🔵 | Fixed | `loop.mjs` 头注「`repo_graph` 只回答「谁引了谁」——两者都不是判据面」 |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 0

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 5.1 落地清单

| 档 | 改了什么 |
|---|---|
| `thincoder-core/advisor.mjs` | 新增 `ADVISOR_ROUTING_TOOLS` / `ADVISOR_COMMON`；`buildAdvisorSystemPrompt` 四个 return 分支统一拼 `+ "\n\n" + ADVISOR_COMMON` |
| `thincoder-core/advisor/loop.mjs` | `advisorToolsFor` 的工具表加 `knowledgeTool`（只读）；头注「只读六件」→「只读七件（含 `knowledge`）」 |
| `thincoder-core/advisor/project-context.mjs` | `injectProjectStandards` 态 3 从「贴正文」改成「列绝对路径 + 读指令」；删预算帽与截断指针；`STANDARDS_PARTIAL_NOTICE` 的「the standard set above」→「listed above」；两处过时注释同步 |
| `thincoder-core/advisor/messages.mjs` | 两处 `if (agent.config?.agent?.engineering)` 门去掉，无条件调 `injectProjectStandards` |
| `docs/core/design/PROMPT-SYSTEM.md` | §8.6 改「路径 + 读指令，正文不注入」并补为什么；§9 两条验收句（标准层面 + `common.md` 装配面） |
| `docs/core/design/MANIFEST.md` | §2.12 四态改写 + 「注入的是路径，不是正文」段；删「超过注入预算时明确截断」 |
| `docs/core/requirements/PROMPT-SYSTEM.md` | 评审面那条改「带每份档的绝对路径与读指令，正文不注入」 |
| `test/rtm/batch-ledger.md` | 24-1 / 24-4 / 24-6 / 24-7 的验收面改成「路径在场 + 读指令在场 + 正文不在场」 |
| `test/integration/review-standards-injection.test.mjs` | 同上四例的断言改写；删 `providerSpec` 导入（预算帽已不存在）；头注补 2026-11-30 验收面变更 |

### 5.2 与 §2 的偏离

一处，已回写 §2.3 ④：`advisorToolsFor` 加了 `knowledgeTool`。§2 原写「不改 `advisorToolsFor`」，但 `common.md` 的 `## 知识锚` 节写着「需要正文时用 `knowledge get <id>` 取回」——装配了提示词却不给它点名的工具，那节与八条 `expand=lazy` 锚行全是死文本，且违反 `PROMPT-SYSTEM.md` §8.2。这是 ① 的必然连带，不是另起一摊。

### 5.3 验证读数

- `node --test docs/batches/2026-11-30-standards-always-injected.unit.test.mjs` → 6/6 pass（四分支装配、工具路由裁剪、`knowledge` 在表、态 3 路径化、普通模式两条轨无条件注入）。
- 负向核对：`advisor-round1/2/3.md` 与 `advisor-design.md` 四档对 `## 术语` / `**单元测试**` / `## 证据纪律` / `## 业务门` 全部零命中（len 7028 / 6672 / 6540 / 6420）——所以「四分支都含术语表」这条断言在改动前必然红，不是恒真。
- `node --test test/integration/review-standards-injection.test.mjs` → 7/7 pass。
- `node --test test/integration/batch-status-auto-set.test.mjs` → 3/3 pass（`advisorToolsFor` 的 `batch` 挂载判据未变）。
- `node --test` 四份 advisor 集成档（guard-reminder-cap / record-gate / timeout-hot / vsc-advisor-body-md）→ 14/14 pass。
- `doc_check(mode="gate")` 四份文档 → `DOC-CHECK GATE: PASS`。
- `node --check` 五份改动 `.mjs` → 全过。

### 5.4 实测体积

`buildAdvisorSystemPrompt` 设计轨：`advisor-design.md` 6,420 → 装配后 17,698 字符（+176%）。这是「提示词必须装配」的代价，不是可选项——不装配就是产品对评审席失语。

### 5.5 执行席的读指令面（用户裁定本批一并做）

用户裁定「本批一并做」后补上：

| 档 | 补了什么 |
|---|---|
| `persona-normal.md` | 「## 能力边界」加一条：项目声明了 `docRoot.standards` 的地方，动盘改代码或正文文档之前先读它 |
| `persona-engineering.md` | 「## 轮次收尾、提交纪律与决策前查证」加一条：定需求、定验收、定边界之前先读它 |
| `discipline-normal.md` | 新增「## 标准层（项目规范）」节（与 `discipline-engineering.md` 措辞逐字相同） |
| `docs/core/design/PROMPT-SYSTEM.md` | §8.6 两处：时点句覆盖主 agent 两模式；「位置与内容面」改成两份纪律档各自一节 |

实测（逐槽核过）：`persona-normal.md` / `persona-engineering.md` 各有时点句、无标准层节；`discipline-normal.md` / `discipline-engineering.md` 各有标准层节、无时点句。与 §8.6「一处答这一层是什么，一处答本席什么时候去读」的分工一致。

### 5.6 评审响应表（第 1 轮 → 第 2 轮）

| # | 严重度 | 状态 | 处置 |
|---|---|---|---|
| 1 | 🔴 | 已修 | `common.md` 点名 `manifest`（4 处）与 `notify_parent`（1 处），评审工具表两件都没有。`manifest` 走落法 1：`advisorToolsFor` 加 `manifestReadTool`（只读变体，action 枚举只剩 `read`）；`notify_parent` 走落法 2：`common.md`「## 上行通道」改成「工具表里有 `notify_parent` 时……」。 |
| 2 | 🔴 | 已修（用户裁定本批一并做） | 执行席的「动手前读标准层」指令面。见 §5.5：`persona-normal.md` / `persona-engineering.md` 各补时点句，`discipline-normal.md` 补「## 标准层（项目规范）」节，设计档 §8.6 同步。 |
| 3 | 🟡 | 已修 | `collectStandardDocs` 不再保留正文：`readFileSync(p, "utf8")` 只用于判可读性（读后即弃），`members` / `readable` 成员收成 `{ path, dirIndex, rel }` / `{ path }`，`@returns` 形状同步。 |
| 4 | 🟡 | 已修 | `messages.mjs` 设计轨指令 2 改成「read the files listed under `## Project Standards` first, then judge against them?」。 |
| 5 | 🔵 | 已修 | `project-context.mjs`「三态组装与预算」→「三态组装与路径清单」。 |
| 6 | 🔵 | 已修 | `advisor.mjs` 头注改成不枚举工具表（「an enumeration in a second place drifts」）。 |
| 7 | 🔵 | 已修 | `loop.mjs` 头注 `doc_graph` → `repo_graph`。 |
| 8 | 🟡 | 已修 | `common.md` 与 `doc-lookup.md` 的 `doc_search` / `question` 两处指令加工具表回退（「工具表里没有它时用 `grep` / `repo_graph`」／「把问题写进报告交父侧裁决」）；`ledger` 表格单元改成「`ledger` 工具（主 agent 面）」。 |
| 9 | 🔵 | 已修 | `advisor.mjs` 注释「九件」→「十件」（两处）。 |
| 10 | 🔵 | 已修 | `loop.mjs`「恒在六工具」→「恒在十件只读工具」。 |
| 11 | 🔵 | 已修 | `loop.mjs` 头注第二处 `doc_graph` → `repo_graph`。 |

第 2 轮复跑读数：单元测试 6/6、`review-standards-injection` 7/7、`batch-status-auto-set` 3/3，合计 16/16 pass。

第 3 轮（补完 #2 与 #3 后）复跑读数：单元测试 6/6 + 六份集成档 24/24 = **30/30 pass**；`doc_check(mode="gate")` 九份文档 → `DOC-CHECK GATE: PASS`；`node --check` 五份改动 `.mjs` → 全过。

**工具名残留审计**（装配后全文扫一遍）：`doc_search` ×2、`question` ×1、`notify_parent` ×1 均已带工具表回退；`bash` ×3、`websearch` ×1、`ssh` ×1 是**禁令句**（「严禁用 `bash` 切片读码」「不要先调回退的 `websearch`」「即使手头有 `ssh` / `bash`」），不是调用指令；`edit` ×1 是「全局改名用 `edit` 的 `replace_all`」的描述；`batch` ×7 是评审自己的 §3 落档分支（按是否持有工具分两支，本来就正确）；`ledger` ×1 是表格单元的描述。

## §6 验证与收口（父代理）

### 6.1 交付

三条面，按用户裁定落地：

1. **`common.md` 是提示词 ⇒ 装配整个。** 评审系统提示词四个分支都拼上 `ADVISOR_COMMON`（`expandKnowledgeTopics` 已展开 + `filterToolRouting` 按评审工具表裁剪 + `applyPromptInjections`）。评审工具表补 `knowledge` 与 `manifest`（只读变体）——`common.md` 点名它们，按 `PROMPT-SYSTEM.md` §8.2，读这段文字的读者必须有。
2. **标准层是文档 ⇒ 按需读。** `injectProjectStandards` 态 3 从「贴正文」改成「列绝对路径 + 读指令」；预算帽与截断指针删去；两处模式门去掉，普通模式两条轨都拿到。
3. **执行席的读指令面**（用户裁定本批一并做）：`persona-normal.md` / `persona-engineering.md` 各补时点句，`discipline-normal.md` 补「## 标准层（项目规范）」节。

### 6.2 与 §2 的偏离

一处，已回写 §2.3 ④：`advisorToolsFor` 加了 `knowledgeTool` 与 `manifestReadTool`。§2 原写「不改 `advisorToolsFor`」，但装配 `common.md` 就必然带出它点名的工具——这是 ① 的连带，不是另起一摊。

### 6.3 风险与代价

- **评审系统提示词从 6,420 涨到 18,454 字符（+187%）**。这是「提示词必须装配」的代价。日后要压，方向是给 `common.md` 做「按读者工具表裁剪」的通用机制，不是回到「只装配术语节」。
- **`common.md` 与知识主题里仍有工具名残留**（`bash` / `websearch` / `ssh` 的禁令句、`edit` 的改名建议、`batch` 的 §3 分支、`ledger` 的表格单元）。已逐条核过：都不是「叫读者去调一个它没有的工具」的指令。日后 `common.md` 再点名新工具时，同一把尺要跟着用。

### 6.4 未做

无。用户裁定的三面（提示词装配、文档按需读、执行席读指令）全部落地。

### 6.5 收口读数

- 单元测试 6/6（批档旁，收口前删除）
- 集成档 24/24（`review-standards-injection` 7 + `batch-status-auto-set` 3 + 四份 advisor 档 14）
- `doc_check(mode="gate")` 九份文档 → `DOC-CHECK GATE: PASS`
- `node --check` 五份改动 `.mjs` → 全过
- 未跑全量 `npm test`：`not integration-test verified — the parent-side closeout run is the only integration-test run.`
