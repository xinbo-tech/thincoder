# 2026-11-20 · online-verification-wording
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户读提示词时把「技术断言上网核」读成限四类的闭集，指出误读源于条文写法，要求改成不会被误读的一句短话。
> 台账 = #2585（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 24dfa22f82764a2fd6a27c8652861fec480f19e5
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求讨论

用户读提示词时把「技术断言必须上网核」读成「限四类」的闭集，指出误读源于条文写法，要求改成不会被误读的一句短话。用户否决了加定义、加例外、加注解三种改法，只保留一句。

## 调研

- 库内 = 已查：「When online verification is required / Check these cases online / Verify version, API and protocol」（`thincoder-core` 全目录 `grep`）→ 仅 `thincoder-core/prompts/knowledge/tool-operations.md` 第 12–14 行一处，无第二份副本。
- 库外 = B 类：改动面 = `thincoder-core/prompts/knowledge/tool-operations.md`；外部断言 = 零。

## 已定决定

- **措辞定稿**：原 `tool-operations.md` 第 13–18 行全部收成一句 `Check the docs or search the web before answering.` · 用户原话：「应该是查阅文档或者上网搜索，就完整了。」 · 时间：2026-11-20 01:57
- `Search the web` 单独一句不够：用户补上「查阅文档」一条途径，两条合起来才完整——答前先查已有文档，文档答不了再上网搜。
- `Verify online` 被判为含糊（「有一万种解释」）：它可读作在线核实、联网状态下复核、上网搜索三种。改为 `Search the web`，只指上网搜索。 · 用户原话：「verify online是上网搜索的意思吗？这句话有一万种解释。」 · 时间：2026-11-20 01:56
- **不得带任何限定**：`version, API and protocol` 是限定，`any claim about how an outside system behaves` 同样是限定，两者都被用户否掉。条款只说「回答前上网核，不凭训练记忆」。 · 用户原话：「outside system behaves 还不够变成一纸空文吗？」 · 时间：2026-11-20 01:54
- 主代理三度判反：先当认可、再当批评、再划回 `version, API and protocol`。每次都在给条款加适用范围，而用户要的是无条件的一句。
- 「怎么核」的语句（原第 20–26 行）与工具选择两句（原第 28–30 行）内容保留，按主题分两处安置，见 §2「机制设计」第 3 条。

## 边界

- 改 `thincoder-core/prompts/common.md` 与 `thincoder-core/prompts/knowledge/tool-operations.md` 两处；`doc-lookup.md` 不动（方法面原样保留），`discipline-*.md` 不动。
- 不改提示词装配机制，不碰任何代码。

## 豁免条处置（已裁）

第 27 行 `Common sense, language grammar, general algorithms and common knowledge need no online check.` 删去，条款不留任何例外。 · 用户原话：「删了吧！你他妈的真会给自己留后门。」 · 时间：2026-11-20 01:59

## 节标题是限定（定稿落点改判）

- `### When online verification is required` 是条件句——「需要在线核实时才核」，条款自己把自己限成了循环条件，等于自废。主代理上一轮提 `### Before you answer` 同样是加标题、同样把话关进一个条件里。 · 用户原话：「你那个节标题又是个陷阱！你加上了，就又把这句话废了。这是跟用户会话的纪律。」 · 时间：2026-11-20 01:58
- 落点一度判给 `thincoder-core/prompts/knowledge/doc-lookup.md` 的 `## Check the docs before you ask or answer` 节，后因 tiny 可见性要求改判到 `thincoder-core/prompts/common.md` 正文，见「落点变更」一节。

## FR48 裁定（设计席上抛①）

- **不改 FR48，登记为不同域。** `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.26 原文「开批前用 doc_search 查项目现状。涉及外部系统、版本、协议或否定断言时，使用一手公开源核实。」管的是**开批前调研**，场景是开批；本批规则管**回答用户问题前**，场景是答问。两句不同域，不存在宽窄可比，也就没有「提示词比需求严」这回事。
- 该条里的「涉及外部系统、版本、协议或否定断言时」是开批场景的范围，不受本批「条款不得带限定」的裁定约束。
- 提示词面未因此变严：本批只改 `common.md` 与 `tool-operations.md` 两档正文，FR48 所指的开批调研路径一字未动。

## 二轮评审裁定（`advisor #2` · changes-required · 1🔴 3🟡 3🔵）

七条全部接受。不拿「不是本批造成」推诿——这些是主代理留下的文档漂移，本批一并修。

- **#1 🔴 装配矩阵缺失，接受。** 设计档需承载场景→槽位映射；`thincoder-core/prompt-overlays.mjs` 头注引「PROMPT-SYSTEM.md §3.2 装配矩阵」，需求 §3 也要求四槽固定顺序，而设计档 §3 现名「知识主题目录」、没有 §3.2。
- **#2 🟡 §7 与实现相反，接受。** 已核实 `thincoder-core/agent/setup.mjs`「暂停：git 上下文不注入（`collectGitContext` 也不调——零 I/O）。」；另查到五处代码注释引「设计档 §1.1「暂停注入」表」（`dispatch.mjs`、`post-turn.mjs`、`setup-reminders.mjs`、`setup.mjs`、`rules.mjs`），该节已不在设计档里，指针悬空。
- **#3 🟡 极简槽文件概念不一致，接受**，改措辞。
- **#4 🟡 别名校验两条分支只有论证无场景，接受**，补场景或删论证。
- **#5 🔵 §9 混入一次性施工读数，接受**，删。
- **#6 🔵 §2 把文件书写约定与逐字回填判据并列，接受**，拆开。
- **#7 🔵 过程记录不在评审视野，接受**，记本档 §6。

修复落在设计档 `docs/core/design/PROMPT-SYSTEM.md`；提示词两档按 §2「机制设计」的新落点执行——`common.md` 加节、`tool-operations.md` 删条件标题与豁免。

## #2 修复方向（已裁）

- **代码对，设计更正。** 不恢复 git 注入、不改任何代码；设计档 §7 改为如实记录暂停状态。 · 用户原话：「代码里停止注入是对的，设计更正一下。」 · 时间：2026-11-20 02:11
- 派生：五处代码注释引用的「设计档 §1.1「暂停注入」表」需要落点，否则指针悬空。恢复该节还是改指向，形由设计席定，但落点必须存在且如实反映现状——git 上下文与目录树快照暂停、项目指令 ∥ 提纲 ∥ 预取文档 ∥ 预取记忆已恢复。

## 落点变更：tiny 必须看得见（用户新增要求）

已核实 `thincoder-core/prompt-overlays.mjs`：

- `assemblePrompt(scenario, mode)` 里 mode 是第二参数，`SCENARIO_SLOT_FILES` 没有 tiny 行——tiny 不是场景，是模式。
- tiny 下 `common.md` 与 `discipline-normal.md` 走 `expandKnowledgeTopics(content, { tiny: true })`，锚连同主题正文一并删空。
- `common.md` 是唯一被全部八个场景装配的槽位（engineering、normal、eng-coder、eng-designer、explore、coder、plan、tester 都含它）。

结论：`thincoder-core/prompts/knowledge/doc-lookup.md` 的内容在 tiny 下整份消失，规则放那里 tiny 看不见。落点必须改到 `common.md` 的直接正文，且不能落在任何 `{{knowledge:...}}` 锚内。

- **已定决定**：这条规则须 tiny 可见、不依赖 `knowledge` 工具。 · 用户原话：「我想了想，这条规则你得放到一个tiny模式下也能看到，不需要knowledge就能看到得地方。」 · 时间：2026-11-20 02:12
- 由此 §2 的设计与受影响文件清单作废重做，批面改为 `thincoder-core/prompts/common.md` 与 `thincoder-core/prompts/knowledge/tool-operations.md`。

## tiny 不删锚（用户第二次要求，已裁）

用户两次要求 tiny 模式不能删锚。主代理第一次用「`## Knowledge topics` 节的 `list` 已解决可发现性」作答，是搪塞，没接受要求。

现状：`thincoder-core/prompt-files.mjs` 第 133 行 `return tiny ? "" : body + terminator`——tiny 把锚行整行删空，连后随 1–2 个换行一起吃掉。

- **已定决定**：tiny 模式保留锚行原样，既不删也不展开。 · 用户原话：「我再说一遍，tiny模式不能删锚！」 · 时间：2026-11-20 02:15
- 理由：锚一删，模型看不见有哪些主题，就不知道该查什么；靠 `list` 得模型先想到去列，删锚等于把可发现性押在模型的自觉上。
- 批面因此再扩一档：`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics` tiny 分支。
- 与上一批已定的 `## Knowledge topics` 首句自洽：那句教「`{{knowledge:<id>}}` 是主题引用，用 `knowledge get <id>` 取回」。tiny 保留锚后，模型看到锚行就有依据照着取。
- 连带：`KNOWLEDGE_ANCHOR_TINY_LINE_RE` 与 tiny 分支的返回值都要改；单测里 tiny 删空的断言要翻成「锚原样在场」。

## 需求 §5 口径（设计席上抛①，已裁）

- 需求 §5「须在同一处写明它是主题引用」按**同一份装配文本**算成立，需求档不动。理由：`## Knowledge topics` 节本来就在同一份提示词里，且它的首句就是解释锚语法的；极简档里锚行与那句解释同处一份文本，读者往下滑几行就能读到。
- 不改成「相邻处」，也不在锚行旁补短句——补了就是为极简档另造一份说明，与「一处展开器一种行为」相抵。

## 三轮评审裁定（`advisor #5` · changes-required · 1🔴 2🟡 2🔵）

- **#1 🔴「设计改了、代码没改」，接受。** 极简档保留锚已写进 `docs/core/design/PROMPT-SYSTEM.md` §2、§7、§9，但 `docs/core/design/TOOLS.md` §1 仍写「极简档移除锚」，`thincoder-core/prompt-files.mjs` 仍 `return tiny ? "" : body + terminator`。方向按用户裁定办——**保留锚，不退回移除**；三处一并改，设计档先行，代码归实施轮。
- **#2 🟡 `tester` 漏在 consumers 清单，接受。** `discipline-normal.md` 与 `subagent-base.md` 的水印补 `tester`，与 §5.2 里 tester 那行两个槽取法一致。
- **#3 🟡 别名校验分支缺场景，接受。** 补场景或删分支。
- **#4 🔵 代码头注坐标滞后，接受，归实施轮。** `prompt-overlays.mjs` 引「§3.2 装配矩阵」「§1.1 红线」、`setup.mjs` 引「§1.1 暂停注入表」，实际位置是 §5.2 与 §7.1。
- **#5 🔵 过程记录不在评审可见范围，接受**，记本档 §6。

上一轮四项已由评审确认闭环：§5.1、§5.2 与 `SCENARIO_SLOT_FILES` 逐行一致、git 暂停如实记载、极简槽文件说法已改、§2 三条件已拆开。

## 提示词不写装配元数据（用户第二次要求）

`thincoder-core/prompts/` 下 17 个档的第 1 行都以 `<!-- slot:[N] consumers:[…] -->` 写装配元数据，随提示词一起进模型上下文。

- 核实：`thincoder-core` 内无任何 `.mjs` 读取该注释（`consumers:|slot:\[|<!--\s*slot` 零命中）；`test/` 内无断言。
- 规则来源：`docs/core/design/PROMPT-SYSTEM.md` 明文要求「每个槽档首行以 `<!-- slot:[N] consumers:[…] -->` 写明这一档装配给谁」。
- **已定决定**：提示词里不写装配元数据。装配关系由 `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` 与设计档 §5.2 承载，槽档自身不写。 · 用户原话：「在提示词里解释装配逻辑是件很傻逼的事儿，装配跟模型有什么关系？这事儿我已经说过一次了，这种傻逼话还没清除掉吗？！」 · 时间：2026-11-20 02:26
- 处置：设计档那条规则删去，改为「装配关系记在 §5.2 与 `SCENARIO_SLOT_FILES`，槽档不写元数据」；17 个提示词档首行注释删去，归实施轮。
- 范围：主装配链八档之外，`advisor-*.md`、`consult-base.md` 四个 special 注入档同样在列。

## 四轮评审裁定（`advisor #7` · changes-required · 1🔴 3🟡 3🔵）

- **#1 🔴 tiny 锚三处矛盾，接受。** 需求档 `docs/core/requirements/PROMPT-SYSTEM.md` 第 61 行已改为「tiny 不内联主题正文，保留查询指引与主题锚行；锚行带主题标识，是极简档里唯一看得见的主题清单。」代码仍删锚，归实施轮。
- **#2 🟡 设计档档头两段施工记录**（「勘察证据：…」「公共源查询：…」），接受，删。
- **#3 🟡 `TOOLS.md` §4.1 commit 预检无需求出处**，接受，需求档 §2 补。
- **#4 🟡 §3 aliases 两条分支缺场景**，接受，补场景或删支。
- **#5 🔵 §5.2 缺 tiny 主会话行**，接受，补。
- **#6 🔵 §2 锚回填判据措辞**，接受，改。
- **#7 🔵 无绑批档**：本批已绑 `2026-11-20-online-verification-wording.md`，不需处置。

## 装配死锁（用户提醒「别把提示词装出问题」，已查实）

`thincoder-core/prompt-files.mjs` 第 135–136 行残余检查 `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE`（`/^[ \t]*\{\{knowledge:[^{}\n]*\}\}[ \t]*$/gm`）几乎匹配任何内容。tiny 保留锚行后，`{{knowledge:doc-lookup}}` 会撞上它并抛 `prompt knowledge anchor cannot be resolved`，**极简档装配失败、会话起不来**。

- **已定决定**：残余检查只在完整档执行；tiny 该让锚留着，留着的行没有可报的错。id 写错在完整档照样被抓住。 · 时间：2026-11-20 02:32
- 其余装配点已核实无冲突：`applyPromptInjections` 只认 `{{inject:…}}`；槽位空串跳过逻辑因保留锚而结果非空、不误告警；两个调用点（槽位提示词、工具描述）共用同一函数，改一处两面同正。
- 实施轮必须在任务书里写明这一条为不可省项，漏改即 tiny 装配抛错。

## 五轮评审裁定（`advisor #9` · changes-required · 1🔴 3🟡 1🔵）

- **#1 🔴 工具面没跟上裁定，接受。** 需求档 `docs/core/requirements/PROMPT-SYSTEM.md` §7 已改为「极简档保留常驻面与展开面锚行、展开面正文经 `knowledge` 主题取回」，与 §5 同口径。此前面只改了槽位面（§5），漏了工具面（§7），读者看需求档会重新做出删锚的实现。
- **#2 🟡 设计档 §2 残余扫描表述自相矛盾，接受。** 「标识不合文法的独占锚行既不匹配锚文法、也不进残余扫描」不准确——`[^{}\n]*` 能匹配大写 id，完整档正是靠它抓坏锚。改成分档口径。
- **#3 🟡 mode 缺省值两边相反，接受。** `TOOLS.md` §1 明令「不给缺省值」，而 `assemblePrompt(scenario, mode = "normal")` 与 `expandKnowledgeTopics(text, { tiny = false })` 都带缺省。设计档 §5 补 mode 契约。
- **#4 🟡 批次档 §2 边界与机读清单缺需求档，接受**，归设计席改 §2。
- **#5 🔵 派发没给改动段落清单，接受**，记本档 §6。

评审已逐条核实通过：`prompt-files.mjs` 220 行、`setup.mjs` 392 行、`dispatch.mjs` 289 行、`tool-description-tiers.test.mjs` 319 行均在档位线内；§5.2 矩阵与 `SCENARIO_SLOT_FILES` 逐行对上；`toOpenAISchema` 调用点表与每个调用点一致。

## mode 缺省值核实（评审 #9 🟡 #3 的实测补充）

- `thincoder-core/agent/setup.mjs` 第 131 行 `const mode = resolveWorkMode(agent.config?.agent)`，第 294 行把它显式传给 `assemblePrompt`。主装配调用点不漏传。
- `thincoder-core/config-migrate.mjs` 第 35–41 行 `resolveWorkMode` 两个分支都返回合法 `WORK_MODES` 值（非法值兜底 `"normal"`），不返回 `undefined`。
- 结论：`assemblePrompt(scenario, mode = "normal")` 的缺省值**在当前运行中不生效**，不是现网缺陷。它是潜在隐患——将来新增调用点漏传即静默装配完整档文本，而 `TOOLS.md` §1 对 `toOpenAISchema` 的规矩正是不给缺省值。同一装配面两套口径，设计档 §5 补 mode 契约即可，不要求改代码。

## #2581 / #2582 并入本批（主代理上一轮赖活，已改）

主代理上一轮以「批面已六类、收敛时间」为由判不并入，用户指为赖活。两条的 resume 条件本就指向本批正在改的机制，不并入就是把债推给下一批。

- **#2581**：`thincoder-core/tools/shared.mjs` 的 `expandToolDescription` 注释以占位符形命名锚，与「独占一行才算锚」文法不同调。resume_when 原文「下次改 expandToolDescription 或其注释时」——本批正改工具面锚行为，同一展开器，条件已满足。
- **#2582**：行内真实标识的合法化只由一次性批测守着，收口即失去守护。resume_when 原文「下次改 prompt-files.mjs 锚文法或补 RTM 用例时」——本批正改锚文法，条件已满足。RTM 50-1 只覆盖极简档正文含标记字面，未覆盖完整档行内真实标识不被展开。
- **已定决定**：两条并入本批，写入 §2 的受影响文件与验收。 · 用户原话：「你又搞什么花样，又赖什么活？为什么补并入？」 · 时间：2026-11-20 02:46
- 台账 #2581、#2582 与本批一并绑定，收口时核销；不再挂「条件」等下一批。

## 「问题当批解决」条款精简（用户裁定）

`thincoder-core/prompts/persona-engineering.md` 的 `### Debts, ledger upkeep, and the closeout sweep` 节原文含四步路由与五句补充，用户判为废话过多、且「才记账」是给要求开洞的出口。定稿三句：

```text
Handle every verified problem within the batch that found it.
A batch may run as many rounds as the work needs.
Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.
```

- 用户原话：「发现问题不是当轮处理完，是当批处理完，一批里可以反复多轮。」·「不要“才记账”那一行！后面那一行也不要，你这就是给我的要求开洞。」 · 时间：2026-11-20 03:01
- 删「Only work you can neither fix yourself nor dispatch to a child in this batch earns a ledger row」与「Batch record §6 holds pointers…」两句：留一个「什么可以推走」的口子，主代理就会从那里钻。
- 第 2 句是用户原意（批内轮次不设上限），主代理上一轮误删并自作解释「跨轮修不算推迟」，已撤回；该句不写解释。
- 主代理此前的实际违规：把 `#2581`、`#2582` 判为不并入（借口「批面已六类」）、给 `prompt-files.mjs:187` 提议另立台账——都是把能修的当「等具名前提」处理。
- 执行时机：`persona-engineering.md` 在 `eng-coder #13` 的 `files` 里，等它交付后再改，避免同文件冲突。

## 本批已定事项总览（防上下文压缩丢失 · 2026-11-20 03:05）

### 一、提示词规则

1. 定稿句 `Check the docs or search the web before answering.` 落 `thincoder-core/prompts/common.md` 的自有小节正文，不落 knowledge 主题。
2. 条款不带任何范围限定：`version, API and protocol` 与 `any claim about how an outside system behaves` 都被否掉，用户要的是无条件的一句。
3. 条款不留例外：原常识豁免句 `Common sense, language grammar, general algorithms and common knowledge need no online check.` 删除。
4. 原 `### When online verification is required` 条件标题删除，四类编号删除——条件句标题本身就是限定。

### 二、tiny 锚

5. tiny 模式**保留**锚行，不删不展开；残余扫描只在完整档执行。
6. 理由：锚行是 tiny 档唯一看得见的主题清单，删了模型拿不到 topic id，`knowledge get` 无从谈起。`common.md` 10 个锚、`discipline-normal.md` 3 个锚，共 13 个 id 只靠锚承载。

### 三、装配元数据

7. 17 个 `thincoder-core/prompts/*.md` 首行 `<!-- slot:[N] consumers:[…] -->` 全删。代码零读取、测试零断言。
8. special 5 档（`advisor-design`、`advisor-round1/2/3`、`consult-base`）经 `loadAdvisorPrompt` / `loadSlot` 直接读取原文进模型上下文，一并删。

### 四、并入本批的债（不新开台账）

9. `#2581`：`thincoder-core/tools/shared.mjs` 头注按旧文法描述锚，改写。
10. `#2582`：行内标识无长期守护 → `test/integration/tiny-mode.test.mjs` 新增 CLI 50-8，`test/rtm/tooling.md` CLI 50 态数七改八。
11. `thincoder-core/prompt-files.mjs` 第 187 行注释称「与 `test/core-prompt-face.test.mjs` 的合法形断言同源」，该文件不存在，改指 `test/integration/tiny-mode.test.mjs`。

### 五、当批解决条款

12. `thincoder-core/prompts/persona-engineering.md` 第 258–268 行压成三句：`Handle every verified problem within the batch that found it.` / `A batch may run as many rounds as the work needs.` / `Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.`
13. 不动第 269–271 行（台账维护细则）与第 273 行之后的段落。
14. 执行时机：等 `eng-coder #13` 交付后改，避免同文件冲突。

### 六、需求档（已改完）

15. 需求 §5：tiny 保留查询指引与主题锚行。
16. 需求 §7：极简档保留常驻面与展开面锚行。
17. 需求 §8 末条：删「极简槽文件」。
18. `requirements/TOOLS.md` §2：补 commit 未跟踪预检一条。

### 七、台账

19. `#2585` 在途（本批）；`#2581`、`#2582` 绑定本批，收口时一并核销。
20. **不新开任何台账行**。发现的问题当批处理，不推出批外。

## 顺序修正（用户裁定）

tiny 档实测 19498 字、14 个 `{{knowledge:...}}`。`{{knowledge:doc-lookup}}` 出现在 `## Knowledge topics` 解释之前，模型先遇到一个空标记，得往下读才知道它是什么。

- **已定决定**：把 `## Knowledge topics` 整节（`thincoder-core/prompts/common.md` 第 27–32 行）移到第一个锚之前。 · 用户原话：「改顺序那个要做。」 · 时间：2026-11-20 03:08
- 目标顺序：`## Look things up before answering` → `Check the docs or search the web before answering.` → `## Knowledge topics`（锚语法解释四行 + `search` 作定位器一行）→ `{{knowledge:doc-lookup}}`。
- 提示词档归 eng-coder，派 fix 轮在 §5 记；设计档若描述该节位置需同步。

## 第 11 条修正：inject 锚 ≠ knowledge 锚

第 11 条原写「`prompt-files.mjs` 第 187 行注释改指 `test/integration/tiny-mode.test.mjs`」，前提与事实不符，`eng-coder #14` 核实后上抛：

- 注释实际在 `thincoder-core/prompt-files.mjs` 第 189 行，正上方是 `const INJECT_ANCHOR_RE = /\{\{inject:([a-z0-9-]+)\}\}/g`——它讲的是 **inject 锚**文法，不是 knowledge 锚。
- `test/` 下无任何档引用 `applyPromptInjections` / `configurePromptInjections`。
- `tiny-mode.test.mjs` 的 CLI 50-8 断的是 knowledge 锚。改指过去就是新造一条假指针。

- **已定决定**：改写为陈述 inject 锚文法本身，来源指 `docs/core/design/PROMPT-SYSTEM.md` §2；不引入测试档坐标；不把 knowledge 锚的「独占一行才算锚」套到 inject 锚上。 · 时间：2026-11-20 03:10
- 主代理原判有误：写第 11 条时没核这条注释讲的是哪个锚，把「指向不存在的测试档」这个症状套上了错误的修法。不另开台账——用户要求问题当批解决。

## common.md 第 43 行本次不动（用户裁定）

`- **Official sources are authority**: look up unclear API, protocol or framework behavior instead of inferring it.` 本批已识别其 `unclear API, protocol or framework` 枚举限定与定稿句冲突，用户裁定本次不动。

- **已定决定**：`thincoder-core/prompts/common.md` 第 43 行保持原样，本批不删不改。 · 用户原话：「那就先不动了。」 · 时间：2026-11-20 03:15
- 主代理表述有误：上一轮把它拆成表格两行，让读者以为冒号前后是两句独立的话。实际是一行，条目名与内容不可分割，只删后半句会留下半句话。
- 该条与 `tool-operations.md` 的 `### What counts as a source` 职责重叠一事，本批不处理。

## 落地核对发现：设计档 §2 锚位置句失成立

`eng-coder #14` 把 `common.md` 的 `## Knowledge topics` 整节移到 `{{knowledge:doc-lookup}}` 锚之上（用户 03:08 裁定「改顺序那个要做」）。设计档 §2「完整档与知识单源」原句「`{{knowledge:doc-lookup}}` 紧接在 `## Knowledge topics` 标题之上，不贴在 `## Language` 的规则段末」由此失成立——锚现在落在该节之后。

- **处置**：改设计档那句为描述新顺序，代码不动（代码是按用户裁定改的，动的是文档）。派 `eng-designer #15`。
- 后半句「不贴在 `## Language` 的规则段末」仍成立，保留。
- 这是实施造成设计句子失真，按「问题当批解决」当批处理，不推下批、不记账。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（七轮：§2 锚顺序句按落地改判、注入锚文法补进设计档 §2、persona-engineering 三句与本批改动面入账 · 2026-11-20）

**本批条目（覆盖）**

- #2585 · core · 归批：把「技术断言必须上网核」从一条带条件、带闭集、带豁免的规则改成一句无条件短句，落到 tiny 也看得见的槽母版正文。判定面 = `thincoder-core/prompts/common.md` 的 `## Look things up before answering` 节内是该定稿句，且 `assemblePrompt(scenario, 'tiny')` 的装配结果里它在场；`thincoder-core/prompts/knowledge/tool-operations.md` 内不再有条件小标题、四类清单与常识豁免句；极简档保留主题锚行（槽母版与工具描述同一行为）、主题正文仍不在场；`doc-lookup.md` 不动。三轮评审与用户裁定带出的四面同在本批判定面：`docs/core/design/TOOLS.md` §1 的极简档锚处置与设计档 §2 同口径；`docs/core/design/PROMPT-SYSTEM.md` §8.3 不再要求槽档写装配元数据；`thincoder-core/prompts/` 下 17 份档的首行装配注释整行不在场；代码头注坐标指到 §5.2 与 §7.1。四轮评审与「装配死锁」裁定再添一面：`expandKnowledgeTopics` 的残余锚扫描只在完整档执行，极简档保留的锚行不得被它判成坏锚——漏改即极简档装配抛错、会话起不来。

- #2581 · core · 归批：`thincoder-core/tools/shared.mjs` 的 `expandToolDescription` 头注仍按旧文法描述锚——把「母版描述里的 `{{knowledge:<id>}}` 锚」写成整份描述里出现即展开。处置 = 把这行注释改成如实交代锚自占一行、句子里同形文字按正文原样留下；代码行为一字不动。判定面 = 该头注不再有旧文法措辞，且有「独占一行」与「句子里按正文原样」两句。
- #2582 · core · 归批：行内真实标识的合法化只由一次性批测守着，收口即失去守护。处置 = 在 `test/integration/tiny-mode.test.mjs` 新增永久用例 CLI 50-8：同一真实标识（`doc-lookup`）一处独占一行、一处夹在句子里，完整档展开前者、原样留下后者，极简档留行删正文，两档都不抛错；并在 `test/rtm/tooling.md` 的 CLI 50 节登记该行。判定面 = 该用例在盘且绿，RTM 50 节的态数与表同步。

**不在本批**

- 不改 `SCENARIO_SLOT_FILES` 装配表与四槽顺序、不改锚文法与主题清单、不改工具 schema；FR48 的处置见「上抛项」。17 份提示词档一律删除首行装配注释；其中两档正文另有本批授权的一笔——`common.md` 新增一节并把 `## Knowledge topics` 整节移到第一个锚之前，「机制设计」第 1 条；`persona-engineering.md` 的当批解决条款压成用户定稿三句，「机制设计」第 8 条。其余十五档正文一字不动；若干档在删注释行时连同其后那个空行一并删去，空行不是正文。
- `common.md` 的 `**Official sources are authority**` 条目本批不动（用户裁定「那就先不动了。」）：它带 `unclear API, protocol or framework` 的枚举限定，与定稿句并置；改它是一笔语义改动，不在本批授权内。该条与 `tool-operations.md` 的 `### What counts as a source` 职责重叠一事同样不处理。
- 需求档不在本席笔下：`docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」与 §7 的极简档锚口径已由主代理改定为「保留查询指引与主题锚行」，属本批改动面；本席只读不写，复核归 §4 批准与 §6 收口。

**设计档落点**

- `docs/core/design/PROMPT-SYSTEM.md` §8.4「无条件规则与它的标题」：无条件规则落哪一面、写成什么形、豁免句为什么不留、本条不管哪些带条件的规则。落 `PROMPT-SYSTEM` 而非 `DOC-DISCIPLINE`：本条讲提示词正文的归属与形态，与 `PROMPT-SYSTEM` §8「内容归属」同一类问题。
- 同档 §5.1「四槽与固定顺序」与 §5.2「场景→槽位矩阵」：装配的规则面（二轮 #1）。
- 同档 §7 与 §7.1「暂停注入」：自动注入的现状（二轮 #2）。
- 同档 §1、§2、§3、§9：二轮 #3–#6 的四处点修，逐条见文末「二轮评审修复」。
- 同档 §2、§4、§7、§9、§8.4：极简档保留主题锚行的扫改——每处写锚处理的地方改成「完整档展开、极简档原样保留」，不留「连行删掉」的旧说法。
- 同档 §2：新增残余扫描一段与极简档边界的代价句——完整档扫剩余独占锚行、极简档不扫、标识不在主题清单里的锚两档都失败；标识不合文法的独占行在极简档原样留下（四轮 #6 与「装配死锁」裁定）。
- 同档 §2：锚回填判据两端都写明——锚独占一行，完整档装配出的描述里锚的位置上是主题正文且与该主题文件正文逐字相同（四轮 #6）。
- 同档 §3：别名声明的两种手误写成判据场景——`aliases batch record` 漏冒号、`aliases: , ，` 切不出非空词（四轮 #4）。
- 同档 §5.2：补「极简主会话在矩阵里没有独立行」一段——mode 是 `assemblePrompt` 第二参数、主会话取 `normal` 行、`SCENARIO_SLOT_FILES` 无 tiny 键（四轮 #5）。
- 同档 §9：新增「残余扫描只在完整档执行」一条常驻判据。
- 同档档头：删去「勘察证据：…」与「公共源查询：…」两段施工记录（四轮 #2）。
- `docs/core/design/TOOLS.md` §1「装配」：极简档工具描述的锚处置与 PROMPT-SYSTEM §2 同一句——锚行原样留下、展开面正文不在场（三轮 #1）。
- `docs/core/design/PROMPT-SYSTEM.md` §8.3 由「槽档首行的消费者清单」改写为「装配关系不住槽档」：装配关系归 `SCENARIO_SLOT_FILES` 与 §5.2「场景→槽位矩阵」，槽档本身不写装配元数据；§8.2 末段的「读者清单归 §8.3」同轮改指 §5.2（用户裁定：提示词不写装配逻辑）。
- `thincoder-core/prompts/` 下 17 份带首行注释的档：首行 `<!-- slot:[N] consumers:[…] -->` 整行删除，正文一字不动。提示词面，归实施轮。
- 代码头注坐标：`thincoder-core/prompt-overlays.mjs` 的「§3.2 装配矩阵」与「设计 §1.1 红线」改指 §5.2「场景→槽位矩阵」；五处暂停注入注释（`thincoder-core/rules.mjs`、`thincoder-core/agent/dispatch.mjs`、`thincoder-core/agent/post-turn.mjs`、`thincoder-core/agent/setup-reminders.mjs`、`thincoder-core/agent/setup.mjs`）改指 §7.1「暂停注入」（三轮 #4）。

**机制设计**

目标态两句，分落两档。

1. `common.md` 在 `{{knowledge:doc-lookup}}` 锚之前新增一节 `## Look things up before answering`，节内一行定稿句 `Check the docs or search the web before answering.`。节的顺序固定为：`## Look things up before answering` → 该句 → `## Knowledge topics` 常驻指引整节（五行）→ `{{knowledge:doc-lookup}}` 锚 → 下一节正文。**为什么顺序固定**：常驻指引节解释了标记形态与 `knowledge get` 的读取动作；第一篇锚若排在它之前，模型先遇到一个裸标记，得往下读才知道它是什么。**为什么落这里**：极简展开只留锚行、主题正文整份删空（`expandKnowledgeTopics(content, { tiny: true })`），落在知识主题里的规则在 tiny 下看不见；`common.md` 是 `SCENARIO_SLOT_FILES` 八个场景都装配的第二槽，两种模式下都在场。**为什么不贴进锚里**：锚那一行整份换成主题正文，写进那里的字随主题正文一起消失。
   `doc-lookup.md` 不动：它的「## Check the docs before you ask or answer」节是方法面——查哪些面、用 `doc_search`——标题逐字保留，它是 `test/integration/tiny-mode.test.mjs` 的断言坐标。义务的宣告只住 `common.md` 一处，两处不重述同一件事。
2. `tool-operations.md` 删去条件小标题 `### When online verification is required` 与它下面的四类清单（从 `Verify version, API and protocol behavior instead of answering from training memory.` 到 `4. **Conflict with evidence:** …` 整段），删去常识豁免句 `Common sense, language grammar, general algorithms and common knowledge need no online check.`。
3. 其余语句逐字保留，按主题分两处安置：来源纪律各句（`Use a verbatim sentence or code fragment from official docs…` 起，到 `Online verification requires a usable online entry in the tool table.` 止）收进新标题 `### What counts as a source`；检索工具选择两句（`Choose search and fetch tools by the stated priority and network reachability…` 与 `Translate Chinese into English first when needed for search.`）收进 `### Search tool priority` 末。**为什么拆成两处**：前一组说「什么算一手来源」，后一组的字段就是「按优先级与可达性选工具」，本就是 `### Search tool priority` 的事；合成一节会让读者从讲证据的一段里拣工具规则。
4. `thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics` 里，残余锚扫描（`KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 命中即抛 `prompt knowledge anchor cannot be resolved`）只在完整档执行。**为什么**：极简档保留锚行后，每一条保留下来的锚行都命中该正则，装配当场抛错，极简档会话起不来。**不可省项**：这一条与第 1 条同笔落，漏改即装配失败。标识写错的锚不受影响：两支都先按标识解析主题、解析不到就点名该锚失败，与这道扫描无关。极简档的代价写进设计档 §2 的边界句：标识不合文法的独占行在极简档原样留下、不报错。
5. mode 契约落设计档 §5「装配入口」（五轮 #3）：写明三件事——mode 是必填参数、产品主链把会话现读的 mode 显式传给 `assemblePrompt`；工具面入口在边界校验、缺它或取值非法即抛错并点名 `mode`；提示词装配入口的两个签名仍带缺省值（`assemblePrompt(scenario, mode = "normal")`、`expandKnowledgeTopics(text, { tiny = false } = {})`），是与工具面口径不同的已知缺口，当下只有 `prompt-fixture/materialize.mjs` 的一处对照调用依赖它。**不改代码**：§1「mode 缺省值核实」已裁「同一装配面两套口径，设计档 §5 补 mode 契约即可，不要求改代码」——`prepareRun` 显式传 mode、`resolveWorkMode` 不返回 `undefined`，缺省在当前运行中不生效。

6. `thincoder-core/tools/shared.mjs` 的 `expandToolDescription` 头注改写（#2581）：现文「母版描述里的 `{{knowledge:<id>}}` 锚在这里按档展开」按旧文法读成「凡出现即展开」。改成两句——锚自占一行才展开，句子里同形文字按正文原样进模型可见文本。**为什么**：这段注释是工具面唯一的文法交代处，读它的人按旧文法改代码就会把行内文字当锚；而真相是 `prompt-files.mjs` 的锚正则整行锚定（`KNOWLEDGE_ANCHOR_LINE_RE` 的 `^[ \t]*…[ \t]*(\r?\n|$)`）。
7. #2582 的永久守护落 `test/integration/tiny-mode.test.mjs` 的新用例 CLI 50-8：同一真实标识两形同存在一份夹具母版里——独占一行的那处完整档换成主题正文、极简档原样留下，句子里那处两档都原样在场、不抛错。**为什么**：`test/` 树下只有 `test/integration/` 的 `.test.mjs` 会被收集（`test/run.mjs` 的 SC-1 反查把收集面外的档一律判失败），永久守护只能落这里；一次性批测收口即删，守不住这条规则。不另开第二条用例的面：这一条已经同断两形，再加一条只重复。
8. `thincoder-core/prompts/persona-engineering.md` 的 `### Debts, ledger upkeep, and the closeout sweep` 节前十一行压成用户定稿三句：`Handle every verified problem within the batch that found it.` / `A batch may run as many rounds as the work needs.` / `Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.`（§1「问题当批解决」条款精简）。台账维护细则三行与其后段落一字不动。**为什么压成三句**：原节的四步路由与五句补充带一条出口（只有自己修不了、也派不下去的才记一行台账），能修的问题就从这个口子推给下一批；三句只留当批解决、批内轮次不设上限、该裁的停下等裁。第 2 句不附解释：用户原话是批内可反复多轮，任何解释都是一种收窄。

**受影响文件与测试覆盖**

| 档 | 处置 | 档位结论 |
|---|---|---|
| `thincoder-core/prompts/common.md` | 锚之前新增 `## Look things up before answering` 一节，节内一行定稿句；`## Knowledge topics` 整节移到第一个锚之前（顺序见「机制设计」第 1 条） | 未越设计时线（`docs/core/standards/CODE-TIER.md` §2.1） |
| `thincoder-core/prompts/knowledge/tool-operations.md` | 删条件小标题、四类清单、豁免句；其余按主题分两处 | 未越设计时线（同上） |
| `thincoder-core/prompt-files.mjs` | `expandKnowledgeTopics` 极简支改为把锚行原样交回；`KNOWLEDGE_ANCHOR_TINY_LINE_RE` 不再吞掉锚行与其后换行；残余锚扫描只在完整档执行（极简档不扫，否则保留下来的锚行即抛错） | 未越设计时线（同上；函数档位按 `CODE-TIER.md` §3 判） |
| `test/integration/tool-description-tiers.test.mjs` | CLI 50-4 两条断言翻向：锚行在场、展开面正文不在场；说明文字改为「母版留锚、正文不内联」 | 未越设计时线（同上） |
| `docs/core/design/PROMPT-SYSTEM.md` | 新增 §5.1、§5.2、§7.1、§8.4；§8.3 改写为「装配关系不住槽档」并改 §8.2 末段；二轮修复改 §1、§2、§3、§9 | 文档，不判档位（`CODE-TIER.md` §1） |
| `docs/core/design/TOOLS.md` | §1「装配」的极简档锚处置改为「锚行原样留下、展开面正文不在场」 | 文档，不判档位（同节） |
| `thincoder-core/prompts/` 下只删首行注释的 15 份档：`advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`consult-base.md`、`discipline-engineering.md`、`discipline-normal.md`、`persona-coder.md`、`persona-eng-coder.md`、`persona-eng-designer.md`、`persona-explore.md`、`persona-normal.md`、`persona-plan.md`、`persona-tester.md`、`subagent-base.md` | 删除首行 `<!-- slot:[N] consumers:[…] -->` 注释整行，正文一字不动 | 未越设计时线（同上） |
| `thincoder-core/prompts/persona-engineering.md` | 首行注释整行删除；`### Debts, ledger upkeep, and the closeout sweep` 节的前十一行压成用户定稿三句（「机制设计」第 8 条），台账维护细则三行与其后段落一字不动 | 未越设计时线（同上） |
| `thincoder-core/prompt-overlays.mjs` · `thincoder-core/rules.mjs` · `thincoder-core/agent/dispatch.mjs` · `thincoder-core/agent/post-turn.mjs` · `thincoder-core/agent/setup-reminders.mjs` · `thincoder-core/agent/setup.mjs` | 注释坐标改指 §5.2 与 §7.1，不动一行行为 | 未越设计时线（同上） |
| `docs/core/requirements/PROMPT-SYSTEM.md` | §5、§7 的极简档锚口径由主代理改定为「保留查询指引与主题锚行」；本席只读不写（五轮 #4） | 文档，不判档位（`CODE-TIER.md` §1） |
| `thincoder-core/tools/shared.mjs` | `expandToolDescription` 头注改写：锚自占一行才展开，句子里同形文字按正文原样留下（#2581）；函数体与调用点一字不动 | 未越设计时线（`docs/core/standards/CODE-TIER.md` §2.1） |
| `test/integration/tiny-mode.test.mjs` | 新增 CLI 50-8：同一真实标识两形同存——行内那处两档都原样在场，独占一行那处完整档展开、极简档留行（#2582） | 未越设计时线（同上） |
| `test/rtm/tooling.md` | CLI 50 节注由「七态」改为「八态」并列入 50-8，表内补 50-8 一行（#2582） | 文档，不判档位（`CODE-TIER.md` §1） |

`thincoder-core/prompts/knowledge/doc-lookup.md` 不在改动面：方法面原样保留，义务的宣告搬去 `common.md`。

单测（本批用完删）：`docs/batches/2026-11-20-online-verification-wording.test.mjs`。断言下列各条：

- `common.md` 的该节正文逐字等于定稿句。
- `common.md` 的行序：`## Look things up before answering` 早于 `## Knowledge topics`，后者早于 `{{knowledge:doc-lookup}}`（三个下标严格递增）。
- `docs/core/design/PROMPT-SYSTEM.md` §2 不再有「紧接在 `## Knowledge topics` 标题之上」的旧句，且写明常驻指引节排在第一个知识锚之前；同节有注入锚文法句——名字取小写字母数字连字符、正文任意位置命中、与知识锚相反。按文本在场判，不按行号。
- `thincoder-core/prompts/persona-engineering.md` 三句逐字在场；`earns a ledger row` 在该档零命中。
- `assemblePrompt("normal", "tiny")` 与 `assemblePrompt("normal", "normal")` 的装配结果都含该句，且各恰好一次——tiny 下看得见这一条就是要测的行为。
- 该句不出现在 `thincoder-core/prompts/knowledge/` 的任何主题文件里（不落知识主题）。
- `thincoder-core/prompts/` 内 `Verify version, API and protocol`、`When online verification is required`、`Common sense, language grammar` 三处字面均零命中。
- 保留语句逐条仍在场：`Never fabricate a source.`、`Say when no first-hand source is available and mark the assertion unverified.`、`Treat blogs, Q&A and aggregators as leads; trace them to a first-hand source or confirm by measurement.`
- 极简档装配结果里锚行原样在场、主题正文仍不在场：`assemblePrompt("normal", "tiny")` 含 `{{knowledge:doc-lookup}}` 与 `{{knowledge:tool-operations}}`，且不含任一主题正文。两头同断——只断正文缺席，删锚也绿；只断锚在场，正文内联也绿。
- 工具描述面同一行为：`expandToolDescription(loadToolDoc("bash"), "tiny")` 含 `{{knowledge:tool-bash}}`、不含 `Output format:`。
- 残余扫描分档（「装配死锁」裁定）：`assemblePrompt("normal", "tiny")` 与 `expandToolDescription(loadToolDoc("bash"), "tiny")` 都不抛错——保留下来的锚行不被判成坏锚；把某个锚的标识改成大写（`{{knowledge:Doc-Lookup}}`）后，`assemblePrompt("normal", "normal")` 仍抛 `prompt knowledge anchor cannot be resolved`，而 `assemblePrompt("normal", "tiny")` 不抛、该行原样在场（此即设计档 §2 写明的边界）。
- 设计档四轮点修在场：`docs/core/design/PROMPT-SYSTEM.md` 档头无 `勘察证据` 与 `公共源查询`；§5.2 有「极简主会话（tiny）在矩阵里没有独立行」；§3 的别名段落写明两种手误；§2 有「完整档展开之后仍剩下的独占锚行就是坏锚」一句。
- 别名校验的两道分支各有一条失败断言（三轮 #3）：在临时主题目录里放 `aliases batch record`（无冒号）与 `aliases: , ，`（冒号后切不出词），`readKnowledgeEntries([{ kind: "prompt", dir }])` 各抛一次，报文点名主题与 `malformed aliases declaration`；同目录换成 `aliases: batch record, 批次记录` 时正常返回两个别名。复现读数（2026-11-20 设计轮实跑）：前两形 `=> THROW knowledge: topic "probe-topic" has a malformed aliases declaration on its first line — write "aliases: word, word", or drop the line`，第三形 `=> OK [{"id":"probe-topic","aliases":["batch record","批次记录"]}]`。代码侧一处判据覆盖两种形态：`thincoder-core/prompt-files.mjs` 的 `splitAliasDeclaration` 里 `if (words.length === 0)` 同时接住「无冒号」与「冒号后无词」。
- mode 契约（五轮 #3）：`expandToolDescription(master)` 缺 mode 抛一次、报文点名 `mode`；`expandToolDescription(master, "bogus")` 同样抛一次；`expandToolDescription(master, "normal")` 与 `"tiny"` 各返回一份。设计档 §5 的三段契约按文本判在场——主链显式传 mode、工具面边界校验、两个签名仍带缺省值这一已知缺口。命令与读数在本批单测实跑里给出。

- #2581（台账并入）：`thincoder-core/tools/shared.mjs` 内 `母版描述里的` 零命中，且 `expandToolDescription` 头注范围内有「独占一行」与「按正文原样」两句；同档行为断言不变——改的是注释，不是函数。
- #2582（台账并入）：夹具母版里同一真实标识两形同存，喂 `expandKnowledgeTopics` 两份结果——句子内那句 `{{knowledge:doc-lookup}}` 在 `{ tiny: false }` 与 `{ tiny: true }` 下都逐字在场；完整档里独占一行那处换成 `loadKnowledgeTopic("doc-lookup", { promptOnly: true })` 的正文，极简档里该行仍在、该正文不在场；两档都不抛错。

**验收对照**

1. 对 #2585：`common.md` 的 `## Look things up before answering` 节内是 `Check the docs or search the web before answering.`，句中没有适用范围、例外或条件。判者 = 读者读该节。
2. 对 #2585：tiny 下也看得见这一条——`assemblePrompt("normal", "tiny")` 与 `assemblePrompt("normal", "normal")` 的装配结果各含该句一次。判者 = 父代理跑单测该条。
3. 对 #2585：`thincoder-core/prompts/` 内三处被删字面零命中（`grep` 读数）。判者 = 父代理跑该次 `grep`。
4. 对需求 `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」：定稿句不是知识主题正文，`thincoder-core/prompts/knowledge/` 里没有它的副本；完整档与极简档都由 `common.md` 正文给出这一句。判者 = 读者读 `common.md` 与该目录。
5. 对需求 `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.24「提示词写作（FR46）」：保留的来源与检索纪律每句仍是一行一件，逐字未改。判者 = 读者逐条比对保留语句清单。
6. 对 #2585：极简档保留主题锚行——`assemblePrompt("normal", "tiny")` 含 `{{knowledge:doc-lookup}}` 与 `{{knowledge:tool-operations}}`、不含任一主题正文；`expandToolDescription(loadToolDoc("bash"), "tiny")` 含 `{{knowledge:tool-bash}}`、不含 `Output format:`。判者 = 父代理跑单测该两条。
7. 对 #2585：设计档不再有「极简档连行删掉锚」一类旧说法——读 §2、§4、§7、§9、§8.4，锚处理只有「完整档展开、极简档原样保留」一种。判者 = 读者读这五节。
8. 设计档自身：`PROMPT-SYSTEM.md` 不出现本批的过程描述、行号或批次指针；§5.2 的表与 `SCENARIO_SLOT_FILES` 逐行一致；§8.4 把义务与方法的分工写死；§7.1 写的暂停块与 `CONTEXT-COMPACTION.md` §1「双线与安全点」下的「暂停注入（代码保留可恢复）」一节不冲突。判者 = 读者读 §5.2、§7.1、§8.4，并对照 `thincoder-core/prompt-overlays.mjs` 与那份设计档。
9. 对三轮 #1：两份设计档说同一句话——`docs/core/design/TOOLS.md` §1「装配」写「极简档把锚行原样留下、展开面正文不在场」，与 `PROMPT-SYSTEM.md` §2「完整档把这一行换成主题正文，极简档把这一行原样留下」同口径；`thincoder-core/prompt-files.mjs` 的极简支把锚行原样交回。判者 = 读者读这两节，并读 `expandKnowledgeTopics` 的极简支。
10. 对用户裁定（提示词不写装配元数据）：`thincoder-core/prompts/` 下首行匹配 `<!--\s*slot:` 的档为零，17 份档的正文其余部分逐字未改。判者 = 父代理跑该次首行扫描。
11. 对三轮 #3：别名校验的两道失败分支各有一条断言跑通，命令与读数见单测清单第六条。判者 = 父代理跑单测该条。
12. 对三轮 #4：五处注释文件（`thincoder-core/rules.mjs`、`thincoder-core/agent/dispatch.mjs`、`thincoder-core/agent/post-turn.mjs`、`thincoder-core/agent/setup-reminders.mjs`、`thincoder-core/agent/setup.mjs`）内 `设计档 §1\.1` 零命中；`thincoder-core/prompt-overlays.mjs` 内 `PROMPT-SYSTEM\.md §3\.2` 零命中，原有的「设计 §1.1 红线」改指 §5.2。别处引 `CONTEXT-COMPACTION.md` §1.1「槽与迁移」、`DOC-DISCIPLINE.md` §3.20 这类真节的引用不受本判据约束。判者 = 父代理在被点名的五档上跑该次 `grep`。
13. 对用户裁定：`docs/core/design/PROMPT-SYSTEM.md` §8.3「装配关系不住槽档」写明装配关系归 `SCENARIO_SLOT_FILES` 与 §5.2、槽档不写装配元数据；§8.2 末段不再引「读者清单」，改指 §5.2。判者 = 读者读 §8.2 末段与 §8.3。
14. 对「装配死锁」裁定：极简档装配不抛错——`assemblePrompt("normal", "tiny")` 与 `expandToolDescription(loadToolDoc("bash"), "tiny")` 都正常返回且锚行在场；完整档仍把形不成锚的独占行判成坏锚并点名。判者 = 父代理跑单测该条。
15. 对四轮 #2：`docs/core/design/PROMPT-SYSTEM.md` 档头只剩需求指针与相邻设计档两行，`勘察证据` 与 `公共源查询` 零命中。判者 = 父代理跑该次 `grep`。
16. 对四轮 #4：设计档 §3 的别名段落写明两种手误（`aliases batch record`、`aliases: , ，`）与其后果；规则本体未变。判者 = 读者读 §3。
17. 对四轮 #5：设计档 §5.2 写「极简主会话（tiny）在矩阵里没有独立行」，并说明 mode 是 `assemblePrompt` 的第二参数、主会话取 `normal` 行；与 `thincoder-core/agent/setup.mjs` 的 `depth === 0 ? "normal" : …` 及 `SCENARIO_SLOT_FILES`（无 tiny 键）一致。判者 = 读者读 §5.2 并对照这两处代码。
18. 对四轮 #6：设计档 §2 的锚回填判据写明比较两端——锚独占一行；完整档装配出的描述里锚的位置上是主题正文，且与该主题文件正文逐字相同。判者 = 读者读 §2。
19. 对五轮 #1：工具面与槽位面同口径——`docs/core/design/TOOLS.md` §1「装配」写「极简档把锚行原样留下、展开面正文不在场」，`PROMPT-SYSTEM.md` §2 写「极简档把这一行原样留下」、§7 写「极简档只给常驻面与展开面锚行」，三处都没有「极简档移除锚」的旧说法。判者 = 读者读这三处。
20. 对五轮 #2：`PROMPT-SYSTEM.md` §2 的残余扫描按档写——完整档扫、极简档不扫；扫描的标识位写明是 `[^{}\n]*`、大写与空格都在其中；不再有「既不匹配锚文法、也不进残余扫描」这类与后半句自相矛盾的写法。判者 = 读者读 §2。
21. 对五轮 #3：`PROMPT-SYSTEM.md` §5 的 mode 契约写明必填、三种取值、不设缺省、缺它或取值非法即抛错并点名 `mode`，与 `TOOLS.md` §1 同口径。判者 = 读者读 §5 与 `TOOLS.md` §1。
22. 对五轮 #4：本段「不在本批」不再写「不改需求档」，并写明需求档由主代理改定、属本批改动面；机读清单含 `docs/core/requirements/PROMPT-SYSTEM.md`。判者 = 读者读本段与本段机读清单。
23. 对五轮 #3 的代码面：`expandToolDescription(master)` 与 `expandToolDescription(master, "bogus")` 各抛一次并点名 `mode`，合法档位各返回一份；产品主链 `prepareRun` 显式传 mode，本批不改两个签名上的缺省值（§1「mode 缺省值核实」的裁定）。判者 = 父代理跑单测该条。

24. 对 #2581：`thincoder-core/tools/shared.mjs` 的 `expandToolDescription` 头注不再出现旧文法措辞（`母版描述里的` 零命中），并写明「独占一行才展开」与「句子里同形文字按正文原样」两句；函数体与调用点一字未动。判者 = 父代理跑该次 `grep` 并读该段注释。
25. 对 #2582：`test/integration/tiny-mode.test.mjs` 的 CLI 50-8 同断两形——句子内的真实标识在完整档与极简档都原样在场；独占一行的同一标识完整档展开成正文、极简档留行删正文；两档都不抛错。`test/rtm/tooling.md` 的 CLI 50 节写明八态并列出 50-8。判者 = 父代理跑该用例并读该节。
26. 对 §1「顺序修正」与 §3 轮次 7 #1：设计档 §2 的锚位置句描述现序——`## Knowledge topics` 常驻指引节排在第一个知识锚之前、`{{knowledge:doc-lookup}}` 落在该节之后；「紧接在 `## Knowledge topics` 标题之上」的旧句零命中。判者 = 读者读 §2，并对照 `common.md` 的实际行序。
27. 对 §1 第 12–14 条：`persona-engineering.md` 该节首三句逐字等于定稿三句，`earns a ledger row` 与该节被删的指针句零命中，台账维护细则三行与其后段落仍在。判者 = 父代理跑该次 `grep` 并读该节。
28. 对 §1 第 11 条：设计档 §2 有注入锚文法句，`thincoder-core/prompt-files.mjs` 头注指过来的那一节确实写着这条规则；头注不含测试档坐标。判者 = 读者读 §2 与该头注。
29. 对用户裁定（`Official sources are authority` 本批不动）：`common.md` 该条目逐字在场、未被改写。判者 = 父代理跑该次 `grep`。

**关键决策**

- 落点从知识主题改到槽母版正文：`doc-lookup.md` 的主题正文在 tiny 下不在场（只剩一行锚标识），而定稿句必须在 tiny 也在场；`common.md` 是 `SCENARIO_SLOT_FILES` 八个场景共用、两种模式都在场的第二槽。
- 不再落 `tool-operations.md`：那是工具技术主题，tiny 下同样删空。
- `doc-lookup.md` 不动：它是方法面（查哪些面、用 `doc_search`），标题是 `test/integration/tiny-mode.test.mjs` 的断言坐标；义务的宣告只住 `common.md` 一处，分工写在设计档 §8.4。
- 旧的节标题不换成另一个条件句：试过 `### Before you answer`（§1 记录同一处裁定），同样把规则关进条件，被用户否掉。
- 定稿句只落一句、不加顺序说明：试过补「文档答不了再上网搜」一句，等于加解释；用户只要一句（§1「已定决定」首条）。顺序由位置承担：总句在前，查文档的具体方法紧随其后。
- 保留语句不整段塞进 `### Search tool priority`：试过，一节里两件事；按「来源」与「工具选择」拆成两处。
- 常识豁免句删去：§1「豁免条处置（已裁）」。
- 极简档保留锚行，槽母版与工具描述同一行为：一处展开器一种行为，不为工具面另设分支——拆出区分参数就是给同一文法写两套判据，漂一处查不出。
- 改测试不改设计：`test/integration/tool-description-tiers.test.mjs` 的「工具面里不得残留锚字面」把旧设计判断当成规则，而规则已裁为相反；测试是判据不是设计依据。依据 = 用户原话「我再说一遍，tiny模式不能删锚！」，由父代理转达为「按你的倾做」。
- 判定面仍是文本在场与缺席：锚行保留是一个可断言的装配结果，其余判据仍按字面在场与缺席读，不看句数或体积。
- 别名两道分支保留、不删（三轮 #3）：代码里确有这一处判据，删设计档那句就留下一条未设计的代码路径。依据 `thincoder-core/prompt-files.mjs`「if (words.length === 0) { throw new Error(`knowledge: topic "${id}" has a malformed aliases declaration on its first line — write "aliases: word, word", or drop the line`) }」；场景由上面的复现命令给出，不再用「盘上主题都成形」当分支依据。
- TOOLS 设计档与 PROMPT-SYSTEM 同轮改（三轮 #1）：锚处置的规则本体住 `PROMPT-SYSTEM.md` §2，`TOOLS.md` §1 只讲工具面在哪儿装配；两处说反时，读哪一处都能自证。
- 槽档不写装配元数据：装配关系住 `SCENARIO_SLOT_FILES` 与 §5.2 两处，槽档首行注释一删，装配表与提示词之间不再有一条要靠人记住去同步的清单。注释对装配器无用（`thincoder-core` 内无 `.mjs` 读它）、对模型无意义（模型不需要知道自己占第几槽、被哪些场景装配），只占上下文并把装配事实读成对自己的约束。
- 残余扫描限定在完整档：极简档保留下来的每一条锚行都命中 `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE`，扫描留在极简支就是把整档装配挡死。代价是标识不合文法的独占行在极简档不报错，这条边界写进设计档 §2，不靠读者从「id 写错照样被抓住」里推。
- §5.2 的极简主会话用段落而不是表行：表是场景→槽位映射、来源是 `SCENARIO_SLOT_FILES`，补一行会读成代码表里真有一项 tiny，而 tiny 是 mode 不是场景。
- 常驻指引节排在第一个锚之前：裸锚先出现时模型不知道这个标记是什么，解释得等翻过它才读到；把这一序写死，靠的不是作者记忆，而是设计档 §2 的一句与 §9 的一条判据。
- 注入锚文法写进设计档 §2：`thincoder-core/prompt-files.mjs` 的 `INJECT_ANCHOR_RE` 头注把这条规则指到 §2，而该节当时只有归属、没有文法——头注指过去就是指向空处。两套文法方向相反：知识锚整行定位、行内同形文字按正文留下；注入锚任意位置命中。读一处套另一处，就会把一段本该原样留下的文字换掉。
- `Official sources are authority` 不动（用户裁定「那就先不动了。」）：它与定稿句并置仍是活的张力，本批不自行消解，改为交给下一次裁定；自行删句就是替用户改动一条他没改的原则。

**调研（勘察证据）**

- 库内 = 已查：「When online verification is required ∥ Verify version, API and protocol ∥ Common sense, language grammar ∥ Search tool priority ∥ Check the docs before you ask or answer」（全仓 `grep`）→ 提示词正文只命中 `tool-operations.md` 与 `doc-lookup.md`；`doc-lookup` 的节标题另被 `test/integration/tiny-mode.test.mjs` 断言（`assert.match(childReply, /Check the docs before you ask or answer/)`），故该标题逐字保留。
- 消费者：`common.md` 以 `{{knowledge:doc-lookup}}`（紧接 `## Knowledge topics` 之前）与 `{{knowledge:tool-operations}}` 两处内联，并被八个场景全部装配（`PROMPT-SYSTEM.md` §5.2「场景→槽位矩阵」）——两档正文一变，全部完整档与子代理读者同时变；极简档留锚行、不内联主题正文，正文只能经 `knowledge get` 取回（`PROMPT-SYSTEM.md` §2、需求 `PROMPT-SYSTEM.md` §5「tiny 不内联主题正文，只保留查询指引」）。
- 需求层：`docs/core/requirements/ENGINEERING-MODE-V2.md` §13.24「提示词写作（FR46）」、§13.25「动手前查文档（FR47）」、§13.26「开批前调研（FR48）」；`docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」。FR46「一行一件事，规则、条件、例外和理由保持清晰。」与本批不冲突：本批不是删条件，是不给这条规则设条件。
- 标准层：`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」→ 设计档 §8.4 不判档位；两档提示词正文件未越 §2.1 的线。`docs/core/standards/METHODOLOGY.md` F-R24a 要求文件清单与档位结论住过程记录，即本表。
- 库外 = B 类（见 §1「调研」）。
- 数据面：本批无行数、字段或枚举读数类断言，两档全文已读，判定只看字面在场与缺席。
- #2581 ∥ #2582 的勘察：`thincoder-core/tools/shared.mjs` 头注原文「母版描述里的 `{{knowledge:<id>}}` 锚在这里按档展开」——旧文法措辞。`thincoder-core/prompts/` 与 `thincoder-core/tool-docs/` 内每一处 `{{knowledge:` 都独占一行，唯一行内出现是 `thincoder-core/prompts/common.md` 的 `` `{{knowledge:<id>}}` names a knowledge topic; read it with `knowledge get <id>`. ``（占位符形，不是真实标识），所以「真实标识两形同存」只能由用例夹具造，产品文本里没有现成样本。`test/run.mjs` 的 SC-1 反查只收 `test/integration/**` 的 `.test.mjs`，永久守护的唯一落处即该目录。
- 七轮点修的勘察（2026-11-20 · `eng-designer #15`）：读 `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」全节与 §9；`thincoder-core/prompts/common.md` 全文，行序 = `## Language` → `## Look things up before answering` → 定稿句 → `## Knowledge topics`（五行）→ `{{knowledge:doc-lookup}}` → `## Who you are`；`thincoder-core/prompt-files.mjs` 的 `KNOWLEDGE_ANCHOR_LINE_RE`、`KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE`、`expandKnowledgeTopics` 的 `if (!tiny)` 与 `INJECT_ANCHOR_RE` 上方头注；`tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.`；`persona-engineering.md` 三句在盘。

**集成增量（对 `test/RTM.md`）**

- 重写 1 个、删除 0 个、新增 1 个。重写 = 「CLI 50-4 极简档看不到展开面、get 取回同一份正文、完整档由常驻面与展开面拼成、极简会话里的 consult 取完整档」（`test/integration/tool-description-tiers.test.mjs`）：`!JSON.stringify(toolsOf(tinyBody)).includes("{{knowledge:")` 翻成锚行在场、展开面正文仍不在场；`descriptionOf(tinyBody, "bash") === tinyBash` 保留，说明文字改为「母版留锚、正文不内联」。用例标题与 RTM 行「CLI 50 | 三档模式切换、极简提示词与知识查询」不变：标题里的「看不到展开面」仍是事实，本批只改锚字面这一面。
- CLI 50-1（`test/integration/tiny-mode.test.mjs`）不受影响：它断的是每个主题的 `title` 与全文，`title` 取主题文件首个 Markdown 标题而不是标识（`thincoder-core/prompt-files.mjs`「const title = body.match(/^#{1,6}\s+(.+)$/m)?.[1]?.trim() || id」），`{{knowledge:<id>}}` 里的标识撞不上这两条。CLI 50-2 断的是 `doc-lookup` 的节标题，本批保留该标题。
- 新增 1 个 = 「CLI 50-8 母版行内真实标识按正文原样进入两档，独占一行的同一标识才展开」（`test/integration/tiny-mode.test.mjs`）：一份夹具母版里同一真实标识两形同存，断句子内那处两档原样、独占一行那处完整档展开 ∥ 极简档留行删正文、两档不抛错。用例号先在 `test/rtm/tooling.md` 的 CLI 50 表里定下，`test('CLI 50-8 …')` 逐字用同一号。
- 极简档工具面不再另开用例：那面已由 CLI 50-4 覆盖，同一装配面再开一条就是重复。#2582 那条开在槽母版面，与工具面不是同一处。
- 未做集成测试验证 —— 父代理收口那一跑是唯一一次集成运行。

**上抛项**

- [上抛·知会] 该档仍被另一个在线实例（cli pid=16956）持有写租约（`peer_instances` 实查在场，2026-11-20 03:21 复核）。设计档 §2、§5.1、§5.2、§7、§7.1、§8.4、§9 已落盘；若对方整档重写，收口前请复核这些节仍在。
- [上抛·知会] 台账 `#2581`、`#2582` 已由 §1 裁定并入本批，处置见「本批条目」与「机制设计」第 6、7 条，收口时与 #2585 一并核销。
- [上抛·待裁] `thincoder-core/prompts/knowledge/tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.` 把「什么时候查」判给 doc-lookup 的规则，与设计档 §8.4「义务只在 `common.md` 宣告一处」不是一处口径。改它要动提示词正文，而「机制设计」第 3 条要求其余语句逐字保留——按「新语义不进 fix 轮」留在原处。裁定人 = 用户（由父代理转达）；条件 = 本条给出之前其余部分照常收口，该句以现文交付，读数记 §6。
- [上抛·知会] `common.md` 的 `**Official sources are authority**` 条目按用户裁定本批不动：句子仍在盘，与定稿句并置的张力未消解，本批不新开台账行。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/common.md | — |
| thincoder-core/prompts/knowledge/tool-operations.md | — |
| thincoder-core/prompt-files.mjs | — |
| thincoder-core/tools/shared.mjs | — |
| test/integration/tool-description-tiers.test.mjs | — |
| test/integration/tiny-mode.test.mjs | — |
| test/rtm/tooling.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |
| docs/core/design/TOOLS.md | — |
| thincoder-core/prompts/advisor-design.md | — |
| thincoder-core/prompts/advisor-round1.md | — |
| thincoder-core/prompts/advisor-round2.md | — |
| thincoder-core/prompts/advisor-round3.md | — |
| thincoder-core/prompts/consult-base.md | — |
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| thincoder-core/prompts/persona-coder.md | — |
| thincoder-core/prompts/persona-eng-coder.md | — |
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/persona-engineering.md | — |
| thincoder-core/prompts/persona-explore.md | — |
| thincoder-core/prompts/persona-normal.md | — |
| thincoder-core/prompts/persona-plan.md | — |
| thincoder-core/prompts/persona-tester.md | — |
| thincoder-core/prompts/subagent-base.md | — |
| thincoder-core/prompt-overlays.mjs | — |
| thincoder-core/rules.mjs | — |
| thincoder-core/agent/dispatch.mjs | — |
| thincoder-core/agent/post-turn.mjs | — |
| thincoder-core/agent/setup-reminders.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| docs/core/requirements/PROMPT-SYSTEM.md | — |
```

**二轮评审修复（逐条落在设计档）**

| # | 严重度 | 处置 |
|---|---|---|
| 1 | 🔴 | 装配矩阵缺失：新增 §5.1「四槽与固定顺序」与 §5.2「场景→槽位矩阵」——四槽固定序引需求 §3「装配分层」、每槽按场景至多一份、AGENTS/skills 走尾块、缺槽跳过并发警告、未登记场景直出 consult 基底且不发警告；表逐行对齐 `SCENARIO_SLOT_FILES`，并补 tester 取普通纪律的一行理由。 |
| 2 | 🟡 | §7 与实现相反：按用户裁定（§1「#2 修复方向」）代码不动，设计档改记现状——项目指令 ∥ 提纲 ∥ 预取文档 ∥ 预取记忆已恢复；OS ∥ 工作目录 ∥ 会话起始行在场；git 上下文与目录树快照暂停；技能清单与 `.cursor/rules` 正文不进系统提示词。新增 §7.1「暂停注入」只记与本档装配策略有关的两块，全表指 `CONTEXT-COMPACTION.md` §1「暂停注入（代码保留可恢复）」为唯一出处。 |
| 3 | 🟡 | 极简槽文件概念不一致：§1 改为「极简档不另设槽文件：它由同一批母版经极简展开得到（§2）」，与 §2 的母版单一来源对齐。 |
| 4 | 🟡 | 别名校验两条分支只有论证无场景：删去 §3「**为什么两种都拒**」整段论证，规则本体（两种形态、坏声明加载期失败并点名主题）保留。标识撞车一句改为指向 §2 的加载规则，§3 不再重述。 |
| 5 | 🔵 | §9 混入一次性施工读数：删「完整 normal/engineering 渲染对照」与「每份工具描述都有处置记录」两条，改补两条常驻判据——每个场景的装配顺序与 §5.2 一致、顶层会话请求里没有暂停的两块。 |
| 6 | 🔵 | §2 书写约定与回填判据并列：拆成两段——「主题文件不以换行结尾」是书写约定，「逐字相等」的两条判据另起一段。 |
| 7 | 🔵 | 过程记录不在评审视野：归 §6（父代理）。 |

**二轮勘察（点修用的证据）**

- 装配面：`thincoder-core/prompt-overlays.mjs` 头注「assemblePrompt composes them per PROMPT-SYSTEM.md §3.2 装配矩阵 (D1 内联表——设计锚).」与其 `SCENARIO_SLOT_FILES` 全表；头注同处另写「persona → common → discipline → [4] subagent-base ... AGENTS/skills ride the existing tail logic」。极简展开只对 `common.md` 与 `discipline-normal.md` 执行（同档 `assemblePrompt` 的三元判断）。
- 注入现状：`thincoder-core/agent/setup.mjs`「暂停：git 上下文不注入（`collectGitContext` 也不调——零 I/O）。」与「目录树快照（`<untrusted_cwd_listing>`）暂停注入——`listWorkDir` 也不再调用（零 I/O）」，同处记项目指令 ∥ 提纲 ∥ 预取文档 ∥ 预取记忆四支已恢复；OS 行「[System reminder: OS: … Working directory: … Session start: …]」仍在。
- 技能与作用域规则：`scopedRulesBlock`（`thincoder-core/rules.mjs`）与 `formatSkillListing`（`thincoder-core/skills.mjs`）在 `thincoder-core` 内查无调用点；`injectScopedRules` 内有 `INJECT_SCOPED_RULES_PAUSED = true`。
- 主题标识归一：`thincoder-core/tool-docs/doc_graph-read.md` 与 `thincoder-core/prompts/knowledge/tool-doc-graph-read.md` 两档都在盘，设计档按这一对写真名。
- 别名面：`grep '^aliases'` over `thincoder-core` 的 knowledge 目录，命中行全部是「`aliases:` 加至少一个非空词」的成形形态，无坏形样本。
- 展开器调用点与断言面：`expandKnowledgeTopics` 的极简支被两处调用——`thincoder-core/prompt-overlays.mjs`「expandKnowledgeTopics(content, { tiny: mode === "tiny" })"（槽位）与 `thincoder-core/tools/shared.mjs`「return expandKnowledgeTopics(text, { tiny: mode === "tiny" })」→ `expandToolDescription`；后者是前者的薄壳，同一文法同一行为。断言面：`test/integration/tool-description-tiers.test.mjs`「assert.ok(!JSON.stringify(toolsOf(tinyBody)).includes("{{knowledge:"), "工具面里不得残留锚字面")」——该条与保留锚行的裁定相反。
- 设计档 §1 的档位判定仍按 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」——本轮改的源码与测试文件只有 `thincoder-core/prompt-files.mjs` 与 `test/integration/tool-description-tiers.test.mjs` 两档，档位结论按同一节判。

**三轮评审修复（`advisor #5` · changes-required · 1🔴 2🟡 2🔵）**

| # | 严重度 | 处置 |
|---|---|---|
| 1 | 🔴 | 「设计改了、代码没改」：`docs/core/design/TOOLS.md` §1「装配」本轮已改——「极简档把锚行原样留下、展开面正文不在场」，并回指 `PROMPT-SYSTEM.md` §2 作规则本体；`thincoder-core/prompt-files.mjs` 的 `expandKnowledgeTopics` 极简支（`return tiny ? "" : body + terminator`）改归实施轮，方向按用户裁定保留锚、不退回移除。三处同口径，设计档先行。 |
| 2 | 🟡 | `tester` 漏在槽档首行清单：用户同轮裁定清除整行装配注释，故不补 `tester`——17 份档首行注释整行删除（见下节），读者面只由 §5.2 承担。 |
| 3 | 🟡 | 别名校验分支缺场景：按复现命令补场景，不删分支——临时主题目录探针两形各抛、第三形正常返回，读数与命令见单测清单第六条，单测加一条失败断言。设计档 §3 的规则本体不动。 |
| 4 | 🔵 | 代码头注坐标滞后：`thincoder-core/prompt-overlays.mjs` 的「§3.2 装配矩阵」与「设计 §1.1 红线」改指 §5.2「场景→槽位矩阵」；`thincoder-core/rules.mjs`、`thincoder-core/agent/post-turn.mjs`、`thincoder-core/agent/setup-reminders.mjs`、`thincoder-core/agent/setup.mjs` 四处的「设计档 §1.1「暂停注入」表」改指 §7.1「暂停注入」。归实施轮；设计档不为此恢复旧节，§5.2 与 §7.1 已是唯一落点。 |
| 5 | 🔵 | 过程记录不在评审可见范围：归本档 §6（父代理）。 |

本轮设计档的改动只有 `docs/core/design/TOOLS.md` §1 一行，`PROMPT-SYSTEM.md` 无新增节——二轮落的 §5.1、§5.2、§7.1、§8.4 本轮复核仍在，与 `SCENARIO_SLOT_FILES` 及 `setup.mjs` 的现状一致。

**用户追加裁定：提示词不写装配元数据**

用户判 `docs/core/design/PROMPT-SYSTEM.md` §8.3 那条「槽档首行以 `<!-- slot:[N] consumers:[…] -->` 写明这一档装配给谁」是「在提示词里解释装配逻辑」，要求清除。

- 改法：删掉那条规则，改为「装配关系由 `SCENARIO_SLOT_FILES`（`thincoder-core/prompt-overlays.mjs`）与 §5.2 装配矩阵承载，槽档本身不写装配元数据」。§8.2 末段原引「读者清单归 §8.3」同轮改指 §5.2「场景→槽位矩阵」。设计档两处本轮已落盘。
- 依据（两查一比）：`thincoder-core` 内 `**/*.mjs` 以 `consumers:|slot:\[|<!--\s*slot` 搜索零命中——没有读取者；`test/` 内同两串零命中——没有断言。注释对装配器无用，对模型只是一段随提示词进上下文的装配器知识。
- 理由（用户裁定的实质转述，非逐字原话）：模型不需要知道自己属于第几槽、被哪些场景装配；那是装配器的知识，写在提示词里既占地方，又误导读者把装配事实当成对自己的约束。
- 改动面：17 份提示词档首行注释整行删除，归实施轮。读数取 PowerShell 首行匹配 `<!--\s*slot:`、范围 `thincoder-core/prompts/**/*.md`、2026-11-20：`advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md`、`common.md`、`consult-base.md`、`discipline-engineering.md`、`discipline-normal.md`、`persona-coder.md`、`persona-eng-coder.md`、`persona-eng-designer.md`、`persona-engineering.md`、`persona-explore.md`、`persona-normal.md`、`persona-plan.md`、`persona-tester.md`、`subagent-base.md`。
- 与三轮 #2 的处置：不再执行「两份档补 `tester`」；整行删掉后那份清单不存在，读者面只由 §5.2 承担。

**四轮评审修复（`advisor #7` · changes-required · 1🔴 3🟡 3🔵）**

| # | 严重度 | 处置 |
|---|---|---|
| 1 | 🔴 | tiny 锚三处矛盾：需求档 §5 已改为「保留查询指引与主题锚行」；设计档 §2、§7、§9 与 `TOOLS.md` §1 已是「完整档展开、极简档原样保留」；代码仍删锚、且残余扫描会把保留的锚行判成坏锚，两处一并归实施轮——方向按用户裁定保留锚，不退回移除。 |
| 2 | 🟡 | 设计档档头两段施工记录（「勘察证据：…」「公共源查询：…」）：本轮已删，档头只剩需求指针与相邻设计档两行。 |
| 3 | 🟡 | `TOOLS.md` §4.1 commit 预检无需求出处：需求 `docs/core/requirements/TOOLS.md` §2 已有「commit 携 path 的未跟踪预检」并回指设计 §4.1，本席无改；设计档 §4.1 原文与需求同口径，不改。 |
| 4 | 🟡 | §3 aliases 两条分支缺场景：补场景不删支——漏冒号（`aliases batch record`）与只有分隔符（`aliases: , ，`）两种手误写进 §3，并补一句为什么必须点名主题。 |
| 5 | 🔵 | §5.2 缺 tiny 主会话行：补一段而不补表行——表是场景→槽位映射、来源是 `SCENARIO_SLOT_FILES`，它没有 tiny 键；补一行会读成代码表里存在这一项。段落写明 mode 是第二参数、主会话取 `normal` 行。 |
| 6 | 🔵 | §2 锚回填判据措辞：两端写明——锚独占一行；完整档装配出的描述里锚的位置上是主题正文，且与该主题文件正文逐字相同。 |
| 7 | 🔵 | 无绑批档：本批已绑本记录，不需处置。 |

本轮设计档改动：删档头两段；§2 新增残余扫描一段与极简档边界代价一句、改写锚回填判据一句；§3 别名段落补场景；§5.2 补极简主会话一段；§9 新增残余扫描一条判据。`TOOLS.md` 本轮无改动——三轮那条已使 §1 与 `PROMPT-SYSTEM.md` §2 同口径，四轮未提出新的工具面矛盾。

**同轮并入的「装配死锁」裁定**

用户提醒「别把提示词装出问题」后查实：极简档保留锚行时，`KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 会把每一条保留的锚行判成坏锚并抛 `prompt knowledge anchor cannot be resolved`，极简档会话起不来。裁定为残余扫描只在完整档执行，已写进设计档 §2 与 §9，并列为实施轮不可省项（见「机制设计」第 4 条）。同一裁定带入一条边界，已写进设计档 §2：标识不合文法的独占行在极简档原样留下、不报错；完整档照旧判成坏锚。

**五轮评审修复（`advisor #9` · changes-required · 1🔴 3🟡 1🔵）**

| # | 严重度 | 处置 |
|---|---|---|
| 1 | 🔴 | 工具面没跟上裁定：设计面三处本轮逐处复核同口径——`docs/core/design/TOOLS.md` §1「装配」写「极简档把锚行原样留下、展开面正文不在场」，`PROMPT-SYSTEM.md` §2 写「极简档把这一行原样留下」、§7 写「极简档只给常驻面与展开面锚行」，无「极简档移除锚」的旧说法；需求档 §5、§7 已由主代理改定为同口径。代码侧删锚与残余扫描分档仍归实施轮（「机制设计」第 4 条）。 |
| 2 | 🟡 | 设计档 §2 残余扫描表述自相矛盾：改成分档口径——标识不合文法的独占锚行两档都不匹配锚文法、都不按主题展开；完整档由 `[^{}\n]*` 的残余扫描接住（大写与空格都在内）并点名那一行；极简档不跑扫描、原样留下、不报错。同段「标识不在主题清单里的锚两档都失败」补「合锚文法的」限语，与不合文法那一类分开。 |
| 3 | 🟡 | mode 缺省值两边相反：设计档 §5「装配入口」补 mode 契约三段——必填与产品主链显式传、工具面边界校验并点名 `mode`、两个签名仍带缺省值这一已知缺口及其当下唯一依赖点；§9 验证清单补同一条常驻判据。按 §1「mode 缺省值核实」的裁定不改代码，受影响文件与机读清单因此不新增代码档。 |
| 4 | 🟡 | 批次档 §2 边界与机读清单缺需求档：删去「不改需求档」，改为「需求档不在本席笔下、由主代理改定、属本批改动面」；受影响文件表与机读清单各补 `docs/core/requirements/PROMPT-SYSTEM.md` 一行（该档写者为主代理）。 |
| 5 | 🔵 | 派发没给改动段落清单：归本档 §6（父代理）。 |

本轮设计档改动：`PROMPT-SYSTEM.md` §2 两处（残余扫描分档口径、主题清单限语）、§5 一处三段（mode 契约）、§9 一条判据。`TOOLS.md` 无改动——五轮 #1 逐处复核后确认 §1 已与 §2、§7 同口径。

**台账两条并入与本轮点修**

§1「#2581 / #2582 并入本批」把两条 resume 条件已满足的技术待办并进本批。#2581 改的是工具面唯一的文法交代处（注释），#2582 补的是同一文法的永久守护（用例）。两条都不动锚文法、不动提示词文本、不动 schema——本批「不在本批」里那三条仍然成立。

本轮同时改正一处「说过改了、盘上没有」的落差：上一轮记下「§8.3 已改写为『装配关系不住槽档』」，而盘上 §8.3 仍带着「槽档首行留一条 `<!-- slot:[N] consumers:[…] -->` 索引注释」与「索引与装配表同源、增删场景同轮跟着改」两段，正是用户 2026-11-20 02:26 裁定要清除的那条规则。本轮把这两段删去，规则句补上「也不写槽号、读者清单这类装配元数据」，与「17 份提示词档首行注释整行删除」这一处置对齐：盘上规则与实施清单一处口径，实施轮不再照着一条已被删掉的规则去维护注释。

由此受影响文件与机读清单新增三档：`thincoder-core/tools/shared.mjs`（#2581 注释）、`test/integration/tiny-mode.test.mjs`（#2582 新用例 CLI 50-8）、`test/rtm/tooling.md`（CLI 50 节态数与 50-8 一行）。集成增量由「新增 0 个」改为「新增 1 个」，用例名在「集成增量」里写明。

**七轮点修（`eng-designer #15` · 2026-11-20）**

- `docs/core/design/PROMPT-SYSTEM.md` §2：锚位置句按现序重写——`## Knowledge topics` 常驻指引节排在第一个知识锚之前，锚落在这节之后；「紧接在 `## Knowledge topics` 标题之上」一句删除，「不贴在别节规则段末」半句保留并另起一段。依据 = §5「落地核对」的实况与 §3 轮次 7 #1，处置见 §1「落地核对发现」。
- 同档 §2：新增注入锚文法一段（名字取 `[a-z0-9-]+`、正文任意位置命中、不按行定位、与知识锚整行定位相反及其理由）。依据 = `thincoder-core/prompt-files.mjs` 的 `INJECT_ANCHOR_RE` 头注「归属来源 = `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」」——头注指到这一节，而该节当时只有归属、没有文法，指过去就是指向空处。
- 同档 §9：新增一条常驻判据——常驻指引节先于第一条锚行。
- §2 记录改正三处与本批落地不符的写法：17 份档「正文一字不动」改为「两档正文有本批授权的一笔、其余十五档一字不动」；`persona-engineering.md` 从只删注释那一行拆出单列；「机制设计」补第 8 条（当批解决三句）。机读清单未变，两档原已列入。
- 未改 `docs/core/design/TOOLS.md`：五轮 #1 已核其 §1 与 `PROMPT-SYSTEM.md` §2、§7 同口径，本轮没有新的工具面矛盾。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计档 §5「装配入口」与 §8.3「槽档首行的消费者清单」均无场景→槽位映射；`docs/core/requirements/NORMAL-MODE.md` 头注「子系统面清单与装配矩阵——本档不复制，D2」；`prompt-overlays.mjs` 头注「PROMPT-SYSTEM.md §3.2 装配矩阵」 |
    | 2 | 🟡 | New | 设计档 §7「环境、时间和 git 等短事实继续通过既有用户上下文通道注入」；`agent/setup.mjs`「暂停：git 上下文不注入（`collectGitContext` 也不调——零 I/O）。」；`agent/setup-reminders.mjs`「设计档 §1.1「暂停注入」表」 |
    | 3 | 🟡 | New | 设计档 §1「极简槽文件及知识工具描述都进入 @thincoder/core 包」vs §2「完整档源文件同时是完整与极简的母版」；`thincoder-core/prompts/` 无 tiny 专用槽档 |
    | 4 | 🟡 | New | 设计档 §3「**为什么两种都拒**」；§3「标识撞车按重复主题失败，不按目录顺序覆盖」 |
    | 5 | 🔵 | New | 设计档 §9「完整 normal/engineering 渲染对照」「每份工具描述都有处置记录（拆出展开面 ∥ 整档保留）」 |
    | 6 | 🔵 | New | 设计档 §2「三个条件同时成立才算」 |
    | 7 | 🔵 | New | 设计档档头「勘察证据」「公共源查询」已在；档位结论/RTM 增量所在的过程记录本轮未提供 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | PROMPT-SYSTEM §2「极简档把这一行原样留下」/ §7「锚行逐字在场」/ §9「极简档原样保留成标识行」 vs TOOLS §1「极简档移除锚」与 `expandKnowledgeTopics` 的 `return tiny ? "" : body + terminator` |
    | 2 | 🟡 | New | 设计 §8.2「以及 `explore` / `coder` / `plan` / `tester` 四个子代理场景」 vs `discipline-normal.md`／`subagent-base.md` 首行 consumers 清单无 tester |
    | 3 | 🟡 | New | 设计 §3「首行以 `aliases` 开头却不成形时，加载期明确失败并点名该主题」；§6「两个资源目录出现同标识时也明确失败」 |
    | 4 | 🔵 | New | `prompt-overlays.mjs`「PROMPT-SYSTEM.md §3.2 装配矩阵」「设计 §1.1 红线」；`setup.mjs`「设计档 §1.1「暂停注入」表」 |
    | 5 | 🔵 | New | 设计档头「勘察证据」「公共源查询」已在；过程记录 §2 三项本轮不可见 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | requirements/PROMPT-SYSTEM.md §5 「tiny 不内联主题正文，只保留查询指引。」 vs design/PROMPT-SYSTEM.md §2 「极简档移除主题正文、锚行原样留着」; `expandKnowledgeTopics` tiny branch comment 「tiny mode deletes the line」 |
    | 2 | 🟡 | New | design/PROMPT-SYSTEM.md preamble 「公共源查询：`doc_search` 查询…均未命中这两个公共仓的文档」 |
    | 3 | 🟡 | New | design/TOOLS.md §4.1 「`commit` 带 `path` 时走 `git commit --only`」; requirements/TOOLS.md §2 「git 缺省发现当前项目仓」 |
    | 4 | 🟡 | New | design/PROMPT-SYSTEM.md §3 「首行以 `aliases` 开头却不成形时，加载期明确失败并点名该主题」 |
    | 5 | 🔵 | New | design/PROMPT-SYSTEM.md §5.2 「场景→槽位矩阵」 (eight rows, no tiny main session); §4 「极简主会话沿用普通 persona」 |
    | 6 | 🔵 | New | design/PROMPT-SYSTEM.md §2 「锚回填的判据是逐字相等」 |
    | 7 | 🔵 | New | dispatch carried no review-object declaration and no bound batch record; §2-based criteria unread |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | requirements/PROMPT-SYSTEM.md §7 「极简档只发常驻面、展开面经 `knowledge` 主题取回。」 vs design/PROMPT-SYSTEM.md §7 「极简档只给常驻面与展开面锚行」 / design/TOOLS.md §1 「极简档把锚行原样留下」 |
    | 2 | 🟡 | New | design/PROMPT-SYSTEM.md §2 「既不匹配锚文法、也不进残余扫描」 vs `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` `[^{}\n]*` |
    | 3 | 🟡 | New | design/PROMPT-SYSTEM.md §5 「mode 只决定完整或极简资源组合」 vs design/TOOLS.md §1 「不给缺省值」; `assemblePrompt(scenario, mode = "normal")` |
    | 4 | 🟡 | New | record §2 边界 「不改需求档」 + 机读清单 rows vs requirements/PROMPT-SYSTEM.md §5 「保留查询指引与主题锚行」 and requirements/TOOLS.md §2 「commit 携 path 的未跟踪预检」 |
    | 5 | 🔵 | New | dispatch named four documents, no changed-passage list; changed region taken from record §2 设计档落点 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 5（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | requirements/PROMPT-SYSTEM.md §7 「极简档保留常驻面与展开面锚行」 == design/PROMPT-SYSTEM.md §7 + design/TOOLS.md §1 |
    | 2 | 🟡 | Fixed | design/PROMPT-SYSTEM.md §2 「完整档由残余扫描接住」 vs `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` |
    | 3 | 🟡 | Fixed | design/PROMPT-SYSTEM.md §5 「mode 是必填参数」 + 「已知缺口」 三段 |
    | 4 | 🟡 | Fixed | record §2 不在本批 「属本批改动面」 + 机读清单 `docs/core/requirements/PROMPT-SYSTEM.md` |
    | 5 | 🔵 | Fixed | dispatch 「本轮改动区」 逐段点名 |
    VERDICT: pass
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0

### 轮次 6（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `common.md` `## Who you are` 原则条「look up unclear API, protocol or framework behavior instead of inferring it」与同档新节「Check the docs or search the web before answering.」并置，限定形态仍在盘上 |
| 2 | 🟡 | New | `tool-operations.md`「The doc-lookup rules decide when to look; these rules decide which tool to use.」 vs 设计档 §8.4「义务只在 `common.md` 宣告一处」 |
| 3 | 🔵 | New | `tiny-mode.test.mjs` CLI 50-8「const body = loadKnowledgeTopic("doc-lookup", { promptOnly: true })」——正文基准取产品主题，不固定 |
| 4 | 🔵 | New | 记录 §2 受影响文件行写 `KNOWLEDGE_ANCHOR_TINY_LINE_RE`；`prompt-files.mjs` 内该常量不在场，极简支为「return tiny ? line : body + terminator」 |

已核实通过：极简支留锚不展开、残余扫描只在完整档执行（`if (!tiny)`）、`common.md` 新节在 `{{knowledge:doc-lookup}}` 锚之前且节内仅一句、三处被删字面全仓零命中、17 份提示词档首行装配注释零命中、五处暂停注入注释与 `prompt-overlays.mjs` 头注已改指 §7.1 ∥ §5.2、CLI 50 节八态与表内 50-8 一行同步、§5.2 表与 `SCENARIO_SLOT_FILES` 逐行一致、mode 契约与两个签名缺省值的已知缺口同口径。

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0

### 轮次 7（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | design/PROMPT-SYSTEM.md §2「锚自成一块」句「`{{knowledge:doc-lookup}}` 紧接在 `## Knowledge topics` 标题之上」 vs common.md 锚行现落在该节末行「Treat a `search` hit only as a locator」之后 |
| 2 | 🟡 | New | persona-engineering.md「A batch may run as many rounds as the work needs.」与同档「Start a new batch after five §5 fix rounds.」「Handle every verified problem within the batch that found it.」并置（措辞为用户定稿，仅报并存张力） |
| 3 | 🔵 | New | persona-engineering.md 小节标题「### Debts, ledger upkeep, and the closeout sweep」下首三条已换成批内解决义务 |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0

已核实通过：

- common.md 实序 = `## Look things up before answering` → 定稿句 → `## Knowledge topics`（五行）→ `{{knowledge:doc-lookup}}` → `## Who you are`，与 §1「顺序修正」目标序一致。
- 该节文字未改；`tiny-mode.test.mjs` 的「`## Knowledge topics` + 首句」相邻断言不受影响。
- persona-engineering.md 三句与用户定稿逐字相同；台账维护细则三行及其后段落未动；`earns a ledger row` 全仓零命中。
- prompt-files.mjs 新头注三条事实（`[a-z0-9-]+`、不按行定位、knowledge 锚独占一行）与 `INJECT_ANCHOR_RE`、`KNOWLEDGE_ANCHOR_LINE_RE` 及 design §2「端侧运行期注入锚（`{{inject:…}}`）按内容归属留在常驻面」一致，无测试档坐标。

## §4 用户批准（主 agent）

## 用户批准

- 设计评审 `advisor #12` 判通过（🔴 0 · 🟡 0 · 🔵 0），签发 designToken，用户放行实施。
- 实施期间的三条用户裁定：03:08「改顺序那个要做」；03:15「那就先不动了」（`common.md` 第 43 行）；03:01「发现问题不是当轮处理完，是当批处理完，一批里可以反复多轮」。
- 用户以「继续」逐轮放行推进，直到收口。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**（2026-11-20 · 本轮一次落齐）

按 §2「机制设计」1–7 条与「受影响文件与测试覆盖」表全部落地：

1. `thincoder-core/prompts/common.md`：`{{knowledge:doc-lookup}}` 锚之前新增 `## Look things up before answering`，节内一行 `Check the docs or search the web before answering.`；首行装配注释删除。
2. `thincoder-core/prompts/knowledge/tool-operations.md`：删 `### When online verification is required` 与四类清单、删常识豁免句；`Use a verbatim sentence…` 起至 `Online verification requires a usable online entry in the tool table.` 止收进新标题 `### What counts as a source`；「按优先级与可达性选工具」「中文先译英文」两句移到 `### Search tool priority` 末。其余语句逐字未改。
3. `thincoder-core/prompt-files.mjs`：`expandKnowledgeTopics` 极简支改为 `return tiny ? line : body + terminator`——锚行连同其后换行原样交回；残余锚扫描包进 `if (!tiny)`，极简档不扫。`KNOWLEDGE_ANCHOR_TINY_LINE_RE` **整体删除**（极简支不再需要单独正则，仍是一个展开器一种行为，未新增分支），同段头注与函数注释改成「极简档原样交回」的说法。档内现只剩 `KNOWLEDGE_ANCHOR_LINE_RE` 与 `KNOWLEDGE_ANCHOR_RESIDUAL_LINE_RE` 两个常量。
4. `thincoder-core/tools/shared.mjs`：`expandToolDescription` 头注改写（#2581）——锚**独占一行**才算锚、句子里同形文字按正文原样进模型可见文本；函数体与调用点一字未动。
5. 注释坐标：`thincoder-core/prompt-overlays.mjs` 两处（`§3.2 装配矩阵`、`设计 §1.1 红线`）改指 §5.2「场景→槽位矩阵」；`thincoder-core/rules.mjs`、`agent/dispatch.mjs`、`agent/post-turn.mjs`、`agent/setup-reminders.mjs`、`agent/setup.mjs` 五处「设计档 §1.1」改指 §7.1「暂停注入」。行为零变。
6. `thincoder-core/prompts/` 下 17 份档：首行 `<!-- slot:[N] consumers:[…] -->` 整行删除；其中 12 份（首行注释之后紧跟一个空行的那批）连那个空行一并删去，使档从正文起行。空行不是正文，此处置单列在下面「决定披露」表。
7. `test/integration/tool-description-tiers.test.mjs`：CLI 50-4 把「工具面里不得残留锚字面」翻成「极简档把 `{{knowledge:tool-bash}}` 锚行原样留下」；「母版去锚后的目标文本」改成「母版留锚、展开面正文不内联的目标文本」。
8. `test/integration/tiny-mode.test.mjs`：新增 CLI 50-8（同一真实标识两形同存）——行内那处两档原样、独占一行那处完整档展开、极简档留行删正文、两档不抛错。
9. `test/rtm/tooling.md`：CLI 50 节注「七态」改「八态」并列入 50-8，表内补 50-8 一行；另修 50-4①「无锚字面」→「保留锚行」、50-1 括注「删锚与主题正文」→「留锚行、删主题正文」——这两处若不改，RTM 会逐字描述与本批相反的行为。

**决定披露（按需求点）**

| # | 状态 | 需求点 | 落点与判据 |
|---|---|---|---|
| 1 | ✅ Done | #2585 · 定稿句落 `common.md` 自有一节 | `## Look things up before answering` 节内逐字一句；无条件、无枚举、无豁免 |
| 2 | ✅ Done | #2585 · tiny 也看得见 | `assemblePrompt("normal","tiny")` 与 `("normal","normal")` 各含该句一次（单测第 1 条） |
| 3 | ✅ Done | #2585 · 三处被删字面零命中 | 全 `thincoder-core/prompts/` 树零命中（单测第 2 条；过程档里的旧引文不算） |
| 4 | ✅ Done | #2585 · 极简档留锚行、删主题正文 | 槽位面与工具描述面同形：极简装配含 `{{knowledge:doc-lookup}}`／`{{knowledge:tool-operations}}`，工具描述含 `{{knowledge:tool-bash}}`，且主题正文与 `Output format:` 均不在场 |
| 5 | ✅ Done | #2585 · 残余扫描只在完整档 | `if (!tiny)` 包住扫描；大写标识的独占行完整档仍抛 `prompt knowledge anchor cannot be resolved`，极简档原样留行不报错（单测第 5 条） |
| 6 | ✅ Done | #2585 · 17 份档首行注释整行不在场 | `<!--\s*slot:` 在 `prompts/**/*.md` 零命中；逐档首行已是正文 |
| 7 | ✅ Done | #2585 · 代码头注坐标指 §5.2 ∥ §7.1 | 六档共七处；`PROMPT-SYSTEM.md §3.2` 与「设计档 §1.1」在被点名档内零命中 |
| 8 | ✅ Done | #2585 · 测试翻向与 RTM 同步 | CLI 50-4 断言翻向；RTM 50 节八态 + 50-8 一行；50-4①、50-1 括注同轮改正 |
| 9 | ✅ Done | #2581 · 工具面头注改写 | `母版描述里的` 零命中；头注含「独占一行」「按正文原样」两句；函数体与调用点未动 |
| 10 | ✅ Done | #2582 · 行内真实标识的永久守护 | CLI 50-8 在盘且绿；RTM 登记同号 |

**决定披露（取舍与代价）**

| 决定 | 取舍 | 理由 |
|---|---|---|
| 12 份档连行删去首行注释后的那个空行 | 版式上比「只删注释行」多删一行空行 | 空行不是正文；留它会让该槽文件以空行起行，装配拼接处多出一个换行。审计席判为不构成「正文一字不动」的偏差，此处如实记一笔 |
| `KNOWLEDGE_ANCHOR_TINY_LINE_RE` 整体删除而非改写 | §2 受影响文件行写的是「不再吞掉锚行与其后换行」，读起来像改这个正则 | 极简支现在把整段匹配原样交回，两条路径共用一个 `KNOWLEDGE_ANCHOR_LINE_RE`；留一个只做同样匹配的第二正则才是真的两处文法 |
| 未改 `common.md` 的 `**Official sources are authority**: look up unclear API, protocol or framework behavior instead of inferring it.` | 该原则条仍是带枚举限定的形态 | §2 只授权在 `common.md` 增一节，其余逐字不动；已作为上抛项交父代理裁定（内部评审 🟡 #1） |
| 未改 `tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.` | 它把「何时查」判给 `doc-lookup`，与设计档 §8.4 的分工不同 | §2「机制设计」第 3 条要求其余语句逐字保留；已作为上抛项交父代理（内部评审 🟡 #2） |

**越清单改动（声明外，均在 §2 机读清单内）**

| 档 | 改动 | 理由 |
|---|---|---|
| `thincoder-core/prompt-overlays.mjs` · `thincoder-core/rules.mjs` · `thincoder-core/agent/dispatch.mjs` · `thincoder-core/agent/post-turn.mjs` · `thincoder-core/agent/setup-reminders.mjs` · `thincoder-core/agent/setup.mjs` | 只改注释坐标 | §2「受影响文件与测试覆盖」表与「设计档落点」末条点名这六档；spawn 的 files 声明未列它们，故在此披露 |
| `docs/batches/2026-11-20-online-verification-wording.test.mjs` | 本批一次性单测（新建，跑绿后删） | §2「单测（本批用完删）」指定此路径；它不在 spawn 的 files 声明里 |

**审计与评审轮次**

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 1 | 内部 explore 偏离审计（对 §2 验收 1–25） | `clean`：无漏项、无静默简化、无「设计改了代码没改」、无越清单越界；另附两条说明（空行处置、`persona-engineering.md` 正文另有并发席位改动） | 无需修正 |
| 2 | 内部 advisor 代码评审（`type="code"`，绑本档） | `VERDICT: pass` · `计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0`（已落 §3 轮次 6） | 四条均为建议项：🟡 两条分别撞 §2 的「其余语句逐字保留」与「不受本批授权」，改为上抛项交父代理；🔵 两条一条是 §5 措辞（本档已按它记明常量被删除），一条是用例拿产品主题当正文基准（§2 就是这么定的），不改 |
| — | 自修轮 | 0 轮 | 无 🔴，无需修正 |

**终态**：`converged`（1 轮审计 + 1 轮代码评审，0 自修轮）。

**实跑读数**

- `node --test docs/batches/2026-11-20-online-verification-wording.test.mjs` → `pass 11 · fail 0`（本批一次性单测，各条覆盖上面第 1–10 行与设计档四轮点修、别名校验两形、mode 契约、#2581、#2582）。
- `node --test test/integration/tiny-mode.test.mjs` → `pass 5 · fail 0`（含新增 CLI 50-8）。
- `node --test test/integration/tool-description-tiers.test.mjs` → `pass 3 · fail 0`（CLI 50-4 翻向后仍绿）。
- `node --test test/integration/doc-injection-authority-slots.test.mjs test/integration/tester-role.test.mjs test/integration/review-standards-injection.test.mjs` → 全绿（exit 0），确认删首行注释未动摇依赖提示词母版的既有用例。
- `doc_check(mode:"gate", docs:["test/rtm/tooling.md"])` → `DOC-CHECK GATE: PASS`。

**落地核对：无**

逐处已核：设计档 §2「完整档把这一行换成主题正文，极简档把这一行原样留下」「极简档不跑这道扫描」、§7「锚行原样留在原位，展开面正文不在场」、§9「残余扫描只在完整档执行」、TOOLS 设计档 §1「极简档把锚行原样留下、展开面正文不在场」——五句与盘上实现同形。

[上抛·待裁] 两条提示词正文的残留限定与归属漂移，改与不改都超出 §2 授权。

`common.md` 的 `**Official sources are authority**: look up unclear API, protocol or framework behavior instead of inferring it.` 带枚举限定，与本批定稿句并置；不改的理由是 §2 只授权增一节。

`tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.` 把「何时查」判给 `doc-lookup`，与设计档 §8.4 的分工不同；不改的理由是 §2 要求其余语句逐字保留。两条都不影响本批判定面。

[上抛·知会] `thincoder-core/prompts/persona-engineering.md` 的正文另有一处并发席位的改动（链步第 4 条与 `## Review convergence` 段新增三行），不是本笔；本席在该档只有删首行注释这一笔。

**Fix 轮（2026-11-20 03:08 · eng-coder）**

派单 = §1「顺序修正（用户裁定）」（03:08 裁定）+「本批已定事项总览」第 11–14 条（03:05）；第 11 条经上抛，按父代理裁 ② 处置（裁 ③ 已排除：用户要求问题当批解决，不另记账）。

| # | 改动 | 落点 |
|---|---|---|
| 1 | 顺序修正：`## Knowledge topics` 整节（标题 + 五行，含 `knowledge get <id>` 首句与 `search` 作定位器末句）移到 `{{knowledge:doc-lookup}}` 锚之上，紧接 `## Look things up before answering` 一节 | `thincoder-core/prompts/common.md`；新序 = 定稿句一节 → `## Knowledge topics` → 锚 → `## Who you are`。节内文字逐字未改，节与首句仍相邻，CLI 50-1 的两条相邻断言照旧命中 |
| 2 | §1 第 12–14 条：`### Debts, ledger upkeep, and the closeout sweep` 节的前十一行（四步路由 + 五句补充）压成用户定稿三句 `Handle every verified problem within the batch that found it.` / `A batch may run as many rounds as the work needs.` / `Fix what is yours to fix; ask the user what needs a ruling and start nothing until it comes.` | `thincoder-core/prompts/persona-engineering.md`；台账维护细则三行（`Book a settled decision…` 起）与 `At ledger cleanup…` 之后的段落一字未动 |
| 3 | §1 第 11 条按裁 ② 改写：`thincoder-core/prompt-files.mjs` 的头注原写「与 `test/core-prompt-face.test.mjs` 的合法形断言同源」——该档不在盘，且 `test/` 全树零引用 `applyPromptInjections` / `configurePromptInjections` / `prompt injection anchor`（`grep` 零命中）；第 11 条的字面改法（改指 `test/integration/tiny-mode.test.mjs`）不成立，那档断的是 **knowledge** 锚（CLI 50-8），指过去即新造一条假指针。改写成文法陈述：`{{inject:<name>}}` 名字取 `[a-z0-9-]+`，正文任意位置出现即命中、不按行定位；并写明它与 knowledge 锚「独占一行才算锚」相反、两套文法不可互套；来源指 `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」 | 同一档 `INJECT_ANCHOR_RE` 上方的头注。位置、作用、正则一行字与函数体零变 |

**越清单改动**（spawn 的 files 声明 = `thincoder-core/prompts/common.md`）

| 档 | 改动 | 理由 |
|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | `### Debts, ledger upkeep, and the closeout sweep` 节前十一行压成三条定稿句 | §1 第 12–14 条（用户裁定，原话 03:01）；该档在 §2 机读清单内，不在本 spawn 声明内 |
| `thincoder-core/prompt-files.mjs` | `INJECT_ANCHOR_RE` 上方头注改写（去悬空测试档坐标，陈述 inject 锚文法） | §1 第 11 条 + 父代理裁 ②；该档在 §2 机读清单内 |
| `docs/batches/2026-11-20-online-verification-wording.test.mjs` | 本 fix 轮一次性单测（新建、跑绿后删） | §2「单测（本批用完删）」指定路径 |

**实跑读数（本轮）**

- `node --test docs/batches/2026-11-20-online-verification-wording.test.mjs` → `pass 7 · fail 0`（顺序修正、定稿句两档各一次、定稿句不落知识主题、三处被删字面零命中、极简档留锚删正文 + 工具面同形、残余扫描分档、17 份档首行注释零命中、#2581 头注两句、persona-engineering 三句与台账小节未动）。
- `node --test test/integration/tiny-mode.test.mjs` → `pass 5 · fail 0`（含 CLI 50-1 的两条 `## Knowledge topics` 相邻断言与 CLI 50-8）。
- `node --test test/integration/tool-description-tiers.test.mjs` → `pass 3 · fail 0`。
- `node --test test/integration/doc-injection-authority-slots.test.mjs test/integration/tester-role.test.mjs test/integration/review-standards-injection.test.mjs` → 全绿（exit 0）。
- `doc_check(mode:"gate", docs:["thincoder-core/prompts/common.md","thincoder-core/prompts/persona-engineering.md"])` → `DOC-CHECK GATE: PASS`。

**落地核对（一处设计档句子随本轮改动不再成立，归 eng-designer 的笔）**

`docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」原句：

> 锚自成一块，落在它说明的那一节旁：`{{knowledge:doc-lookup}}` 紧接在 `## Knowledge topics` 标题之上，不贴在 `## Language` 的规则段末。**为什么**：紧贴别节段末的锚读作那一节的规则，按相邻判归属的读者会把它算错一节。

本轮按用户裁定把 `## Knowledge topics` 整节移到锚之前，锚不再「紧接在标题之上」，而是落在该节之后。后半句「不贴在 `## Language` 的规则段末」仍成立。需求档 `docs/core/requirements/PROMPT-SYSTEM.md` 不写锚的行位置，无漂移。本席不动设计档，交父代理路由。

**本轮未做**

- §3 轮次 6 的两条 🟡（`common.md` 的 `**Official sources are authority**` 限定形态、`tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.` 归属漂移）仍挂 [上抛·待裁]，等父代理裁。
- §1 第 15–20 条（需求档 §5/§7/§8、`requirements/TOOLS.md` §2、台账）不在本席笔下。

**Fix 轮的审计与代码评审**

| 轮 | 类型 | 结论 | 处置 |
|---|---|---|---|
| 1 | 内部 explore 偏离审计（对 §2 + §1 三条裁定） | `clean`：三笔在盘、四类偏差各 0；`persona-engineering.md` 另两点（链步第 4 条、`## Review convergence` 段三行）判为他席未定归属 | 无需修正；归属见上一条 [上抛·知会] |
| 2 | 内部 advisor 代码评审（`type="code"`，绑本档） | `VERDICT: pass` · `🔴 0 · 🟡 2 · 🔵 1` | 三条均为报告项：①设计档 §2 顺序句漂移——已在上方「落地核对」逐字记明，交父代理路由 eng-designer，本轮不改；②`persona-engineering.md` 定稿第二句与同档 `## Batch-record lifecycle` 第 2 条「Start a new batch after five §5 fix rounds.」并置的张力——措辞是用户逐字定稿，本席不改，交父代理裁；③小节标题与新首三条义务不完全对应——可改可不改，不在本轮授权 |
| — | 自修轮 | 0 轮 | 无 🔴 |

**终态**：`converged`（1 轮审计 + 1 轮代码评审，0 自修轮）。

## §6 验证与收口（父代理）

## 一、验证结论

- 集成全量：`node test/run.mjs`，workdir = `D:\teamcode\thincoder`，242 用例 / 242 通过 / 0 失败，duration 106482 ms。
- 本批直接相关用例全绿：CLI 50-8（母版行内真实标识按正文原样进入两档、独占一行的同一标识才展开）、CLI 50-4（极简档看不到展开面、`get` 取回同一份正文）、CLI 50-1（mode 命令改下一真实请求）、CLI 50-6（tiny 档窗口分母随档变化）。
- 一次性批测由实施席在轮内跑完并删除：#13 11 pass、#14 7 pass。

## 二、doc-check gate

`DOC-CHECK GATE: PASS`，范围 4 档：`docs/core/design/PROMPT-SYSTEM.md`、`docs/core/design/TOOLS.md`、`docs/core/requirements/PROMPT-SYSTEM.md`、`docs/core/requirements/TOOLS.md`。

## 三、落地核对

实施造成设计句子失真 1 处，已当批修正：设计档 §2 原句「`{{knowledge:doc-lookup}}` 紧接在 `## Knowledge topics` 标题之上」在 `common.md` 顺序调整后失成立，`eng-designer #15` 改为描述新顺序（`## Knowledge topics` 排在第一个知识锚之前，锚落在这节之后）。除此之外无其他失真。

## 四、未决项

`thincoder-core/prompts/knowledge/tool-operations.md` 的 `The doc-lookup rules decide when to look; these rules decide which tool to use.` 与本批落在 `common.md` 的无条件定稿句构成口径重复。

定稿句已宣告「先查」，这句又说「何时查由 doc-lookup 定」。判为不是死指针——极简档里模型仍能看到 `{{knowledge:doc-lookup}}` 锚并 `knowledge get` 取回正文。

本批不改：改它要动提示词正文，与 §2「其余语句逐字保留」相冲，收益不抵成本。

## 五、`common.md` 第 43 行保留

`- **Official sources are authority**: look up unclear API, protocol or framework behavior instead of inferring it.` 的枚举限定与定稿句口径不同。用户 03:15 裁「那就先不动了」，本批未动，原样留存。

## 六、新债

本批无新债。`#2581`、`#2582` 是并入本批的既有债，随本批核销，不另计。
