# 2026-11-30 · repo-graph-workspace-fanout
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent（Cursor 会话）· 2026-11-30 · 来源 = 用户 2026-11-30 14:51 问「`repo_graph` 在多项目父工作区使用时能改善吗、减少些摩擦」，14:52 选定方案「2（扇出合并）」，再「你的倾向合理」批准「全量扇出 + 子仓数上限（≤8 全查，超过拒）」。
> 台账 = 待补（本批自 Cursor 会话发起，发起端无 `ledger` 工具；收口时在 ThinCoder 会话补登记并回填行号）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 95098fdf（chore: land the accumulated 2026-11-29/30 batch work）之后的未提交工作区。

## 已定决定

- **多项目父工作区下，`repo_graph` 的 `context` / `impact` / `refs` / `symbol` / `outline` 在未显式传 `target` 时不再一律拒**，改为对每个候选子仓**各自建图、各自查询**，结果按子仓分组并列返回。候选子仓数 ≤ `8` 全查；`> 8` 维持原拒绝（列出候选子仓、提示点名 `target`）。依据：用户 2026-11-30 14:52「听起来2更合理一点」「你的倾向合理」。
- **图仍是每仓一棵独立建**（`syncGraph` 按各子仓根，互不混边），合并只发生在查询结果的展示层。这不动「绝不跨仓建一张图」的本意——那条防的是把多棵子仓树混建成一棵索引，不是防「各查各的再并排显示」。
- **显式传 `target` 指向父工作区时维持现状**（除 `overview` 外仍拒）：用户明说了 `target`，不替他扇出。单仓与 `overview` 行为零变化。

## 勘察现状（读数）

- 现状拒绝：`agent-tools/doc-graph.mjs` 的 `resolveQueryRootOrThrow` 对多项目父工作区，除 `overview` 外一律 `throw`「不会跨仓建一张图」并列出候选子仓（`resolveQueryRoot` 返回 `reason:"workspace"` + `candidates`）。
- 既有落仓：未显式 `target` 且 `query` 指向子仓内**具体档**（`existsSync` 命中）时，`resolveProjectRootForFile` 落到该子仓根，不拒。
- 摩擦点：`query` 是符号名 / 关键词（非磁盘路径）时落仓跳过（`existsSync` 假），`outline` 不看 `query` 落仓——两者都回到判根 ⇒ 拒。实测 `D:\repos` 会话 `outline` 连撞两次拒绝才改成传子仓。
- 空仓返回（扇出后跳过依据，文案均在 `thincoder-core/doc-graph.mjs` / `doc-graph/outline.mjs`，本仓可控）：`context` 未命中 `res.ok===false`（`ambiguous` 例外——多候选需精化，仍收录）；`impact` / `refs` 文本含 `：未找到与`；`symbol` 含 `：无命中`；`outline` 空目标回 `[Outline] 未匹配到任何文件`（不抛错）。
- 判根单源 = `resolveQueryRoot`（`doc-graph/roots.mjs`）：父工作区返回 `{ ok:false, reason:"workspace", abs, candidates }`，`candidates` 由 `discoverSubProjects` 给（优先含 `PROJECT-MANIFEST.json`，按名排序）。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：多项目父工作区（`D:\teamcode`、`D:\repos` 都是常态）下，`repo_graph` 非 `overview` 动作一律拒，模型首次调用必吃拒绝、要读错误文本挑子仓再重试一轮——这是「使用率不高」之外的第二层劝退。不做的代价 = 父工作区下图谱被绕过，模型退回 `read`/`grep` 碎片摸。更便宜的做法（把拒绝文本改得更结构化可重试）仍要模型多跑一轮，消不掉首次拒绝；扇出把「挑哪个仓」这件事从模型挪回工具。

**本批条目（覆盖）**：父工作区未显式 `target` 时 `context`/`impact`/`refs`/`symbol`/`outline` 五动作的扇出分组返回（含空仓过滤与 >8 拒）。**不覆盖**：显式 `target` 的父工作区拒绝（维持）；跨仓建一棵索引树（明确不做）；`overview`（本就列子仓清单）。**上抛项**：台账登记行号（见抬头）。

**机制设计**：

- 新增模块级常量 `FANOUT_SUBPROJECT_LIMIT = 8`（防刷屏机械上限，与 `outline` 的 `maxFiles` 同族；部署无关，不设配置）。
- 新增判根辅助 `decideWorkspaceFanout(targetAbs, mod)`：调 `resolveQueryRoot`——`ok` ⇒ `{ root }`；`missing` ⇒ 维持报错；`workspace` 且 `candidates.length <= 8` ⇒ `{ fanout:true, candidates }`；`workspace` 且 `> 8` ⇒ 维持原拒绝（文案补「超过扇出上限 8」）。
- 新增扇出执行器 `runWorkspaceFanout(action, candidates, q, args, mod, queryOutlineImpl)`：逐 `candidate.root` 各自调当前动作的查询函数，按子仓分组拼 `### 子仓 <name>（<root>）\n\n<body>`；空仓（按 §1 的文案/结构信号判）跳过该仓；单仓查询抛错捕获为该组一行错误文本、不中断其余仓；全部空仓 ⇒ 回一行汇总（点名已查几个子仓与候选清单）。
- `context` 扇出**不登记** `agent._graphReadingPack`（多仓命中会触发多仓催读噪音）；单仓 / 落仓路径的登记行为逐字不变。
- `outline` 扇出对每个子仓调 `queryOutline(subRoot, {...})`：用户 `query` 若是相对路径，逐仓 `resolvePathInRoot` 命中才出章节树，未命中仓按 `[Outline] 未匹配到任何文件` 跳过——正好覆盖「模型传了相对路径却忘了带子仓前缀」的场景。
- 接线点：`execute` 里所有「未显式 `target` 且未落到子仓 ⇒ `resolveQueryRootOrThrow`」的四处（`outline` / `context` / `impact` / `refs`+`symbol`）改为「`decideWorkspaceFanout`，`fanout` 则走 `runWorkspaceFanout`，否则用 `root`」。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | —（扇出两辅助 + 四处接线；现 ~180 行，改后仍远低于 500 线） |
| docs/batches/2026-11-30-repo-graph-workspace-fanout.test.mjs | —（批内单测，收口时删除） |

**文档落点**：

- `docs/core/requirements/REPO-GRAPH.md`：F4 行内「多项目父工作区」契约由「只放行 `overview`」改为「未显式 `target` 时五动作按子仓分别建图、分组并列（≤8 全查，>8 拒）」；验收新增一条扇出验收。
- `docs/core/design/REPO-GRAPH.md`：§4 判根段「其余四动作拒并列出候选子仓——绝不跨仓建一张图」改为扇出契约；§5 多仓工作区段补一句扇出与护栏落仓的边界。

**验收对照**（批内单测，用毕即删）：

1. ≤8 子仓的父工作区夹具下，`context`/`impact`/`refs`/`symbol`/`outline` 未显式 `target` 不再拒，按子仓分组返回，命中仓出详情、空仓被过滤。
2. >8 子仓父工作区仍拒并列出候选（文案含「超过扇出上限」）。
3. 显式 `target` 指向父工作区仍拒（`overview` 除外）。
4. 单仓与显式 `target` 行为不变（回归既有：同 `query` 单仓结果逐字同前）。
5. 各子仓独立建图：扇出不把甲仓的边混进乙仓结果（分组段各带自己子仓名）。

## §3 设计评审（评审子代理）
**状态行**：评审完成

**verdict：changes-required** —— 机制设计与接线回归成立，但有 2 条 P1 必须在收口前修（空仓信号误判可静默丢命中仓；批内测试两条负向断言空转）。评审方法：通读实现与 `git diff` 比对原始接线、跑批内测试（7/7 绿）、另造 3 个临时探针实证疑点（不碰仓内档）。

### 成立项（逐条给证据）

- **判根分流四态正确，与 `resolveQueryRootOrThrow` 边界一致**：`decideWorkspaceFanout`（`thincoder-core/agent-tools/doc-graph.mjs:57-65`）单仓回 `{root}`、`missing` 抛错文案与旧函数逐字同（`:43` ↔ `:60`）、workspace ≤8 扇出、>8 拒且文案含「超过扇出上限 8」与 §2 一致；`resolveQueryRoot` 仅在 `candidates` 非空时回 workspace 态（`thincoder-core/doc-graph/roots.mjs:83-85`），故 `r.candidates.length` 访问安全。`overview` 在 `:202` 先行返回，永不进扇出。
- **空仓信号覆盖五动作且不过滤 `context` 的 `ambiguous`**：`empty = !(res?.ok || res?.ambiguous)`（`:83`），与 §1「ambiguous 例外仍收录」一致；`skippedCold`（`thincoder-core/doc-graph.mjs:59`）也被正确归入空仓。
- **单仓抛错不中断其余仓**：per-repo `try/catch` 捕获为该组一行「（该子仓查询失败：…）」并 `continue`（`:103-105`）。
- **各仓独立建图不混边**：`queryX(c.root, …)` 内部 `syncGraph(absRoot)` 按仓根键库（`thincoder-core/doc-graph/store.mjs:78-80`，键 = `graphKey(absRoot)`）；GC 只清 30 天闲置库（`thincoder-core/doc-graph/gc.mjs:17,63-64`），扇出逐仓同步不会互清。
- **接线回归成立（`git diff` 实证）**：四处原「未显式 target 且未落仓 ⇒ `resolveQueryRootOrThrow`」全部改为 `decideWorkspaceFanout`（`:197`、`:227`、`:246`、`:253`）；单仓时 `d.root` 与旧调用同为 `resolveQueryRoot` 的 `r.root`（子目录上溯逐字相同）；落仓块（`:210-223`）、显式 target 路径（`:184`、`:196`、`:231`、`:250`、`:258-259`）未被触碰。
- **`context` 扇出不登记 `agent._graphReadingPack` 正确**：扇出在 `:228` 提前 return，登记代码（`:232-241`）只在单仓/落仓路径；测试用例 3 断言 `undefined` 通过。
- **`outline` 路径形空仓预判的形态划分本身正确**：`queryOutline` 抛错的唯一形态 = `effectivePaths.length===0 && !effectiveGlob`（`thincoder-core/doc-graph/outline.mjs:270-271`）；paths 非空 / glob 非空 / glob 形 query 经路由（`outline.mjs:255-266`）均不抛。预判条件 `oq && !paths && !glob && 无 glob 符 && 不存在`（`agent-tools/doc-graph.mjs:97`）与此一一对应——「会抛错的路径形不存在」这一种形态没有漏判（漏的是零输入形态，见 P2-1）。
- **文档同轮改已落实且与实现一致**：`docs/core/requirements/REPO-GRAPH.md:19`（F4 扇出契约）、`:39`（验收第 7 条）；`docs/core/design/REPO-GRAPH.md:50`（§4 判根段），分组头写法 `### 子仓 <名>` 与实现一致。

### 发现（按严重度）

- **P1（收口前必修）· `outline` 空仓信号是非锚定子串，命中仓可被静默误过滤——已实证**。`empty = body.includes("未匹配到任何文件")`（`agent-tools/doc-graph.mjs:101`）在**含文档正文的输出**上做子串匹配：`outlineMarkdown`/`extractMarkdownSections` 会把节导语/节原文带进 body（`outline.mjs:131,153`），任何命中档只要含这七个字，该仓整段被判空仓丢弃。实证：临时夹具 projB/README 节导语写「空仓时回『未匹配到任何文件』一行」，`outline glob="*.md"` 扇出只出 projA 段、projB 静默消失。现实触发面：`includeProcessDocs:true` + 抽节 query 扫到本批档（行 22/38 即含原话）即中。而空仓返回恰是锚定头行 `[Outline] 未匹配到任何文件…`（`outline.mjs:306-309`），修为 `body.startsWith("[Outline] 未匹配到任何文件")` 即消除整类误判。
- **P1（收口前必修）· 批内测试两条负向断言空转 + 头注格式过时**。分组头实现是 `### 子仓 <名>（<root>）`（`agent-tools/doc-graph.mjs:104,108`），而测试断言 `!out.includes("== 子仓")`（`docs/batches/2026-11-30-repo-graph-workspace-fanout.test.mjs:65,90`）——字面量 `== 子仓` 在任何输出里都不可能出现，两条断言恒真、零守卫：验收①「全空仓无子仓分段」与验收④「单仓无扇出分组头」实际没有测试兜底；头注（`test.mjs:10`）同步写着过时的 `== 子仓 <名> ==`。修为两处断言与头注改 `"### 子仓"`。
- **P2 · 零输入 `outline`（无 query/paths/glob）扇出回 ≤8 段重复「该子仓查询失败」——已实证**。空仓预判只覆盖「路径形不存在」，漏了「零输入」这一同样触发 `queryOutline` 抛错（`outline.mjs:270-271`）的形态；探针实证 2 仓父工作区下 `repo_graph(action="outline")` 回两段相同的用法错误。旧行为是单条干净拒绝。同类：`refs` 传非法 `edgeType` 的参数校验抛错（`thincoder-core/doc-graph.mjs:316-318`）在扇出下也会逐仓重复。建议进循环前对「零输入」一次性抛出原有用法错（参数校验类错误不应降级为 per-repo 失败）。
- **P2 · `impact`/`refs`/`symbol` 空仓信号同属非锚定子串（未实证、风险低于 outline）**。`：未找到与`（`agent-tools/doc-graph.mjs:86,92`）、`：无命中`（`:89`）撞的是路径与边标签而非散文，概率低，但同一修法可锚定为头行前缀（`repo_graph(impact)：未找到与` 等，文案出处 `thincoder-core/doc-graph.mjs:114,328,394`），建议随 P1 第一条一并修。
- **P2 · 测试覆盖缺口**：§2 验收①列五动作，实测只有 `symbol`/`context`/`outline` 三动作扇出用例；`impact`/`refs` 扇出零用例——其中 `impact` 独占一个接线块（`agent-tools/doc-graph.mjs:244-250`），没有任何断言触达过它。「单仓抛错不中断其余仓」（§2 机制承诺）、「`context` ambiguous 仍收录」、「query 落仓后不扇出」的回归、「恰好 8 仓全查」边界（现只测 9 拒）均未测。至少补 `impact` 扇出与「单仓抛错不中断」两条。
- **P3 · 全空仓汇总行对仅 glob/paths 的 `outline` 报 `未命中 ""`**——已实证。`q || args?.query`（`agent-tools/doc-graph.mjs:113`）不含 glob/paths，探针实测输出 `均未命中 ""（已查 2 个子仓：…）`，点名对象为空串，可顺带把 glob/paths 纳入文案。

### 收口前必须修

1. P1 第一条：`outline` 空仓判别锚定为头行匹配（`agent-tools/doc-graph.mjs:101`）。
2. P1 第二条：测试两处 `"== 子仓"` 断言与头注改为 `"### 子仓"`（`test.mjs:10,65,90`）。

建议同轮修：P2 第一、二条（与 P1 同一处代码、同一修法）；P2 第三条至少补 `impact` 扇出 + 单仓抛错不中断两用例。P3 可延后。

**修复复审（2026-11-30）**：verdict = **pass** —— 2 条 P1 与承诺的 P2/P3 修复真实落盘且判词正确；复审新发现 2 条 P3 级文案微瑕（见末条），留痕即可，**无收口前必须处理项**。复审方式 = 只读核对当前代码与底层文案出处（未跑测试：批内单测已按纪律删除，§6 存删前 10/10 绿与先见红记录）。

逐条核对（修没修、修得对不对）：

- **P1-① `outline` 空仓锚定 —— 已修且正确**。`agent-tools/doc-graph.mjs:109` 的 `startsWith("[Outline] 未匹配到任何文件")` 与 `outline.mjs:306-308` 空仓返回 `[Outline] 未匹配到任何文件…。` 逐字前缀匹配；空仓返回极短，外层 `truncate` 截不到头。命中档正文含判词的误过滤类消除。
- **随修 P2-② —— 已修且正确**。`impact`（`:94`）/ `refs`（`:100`）的 `startsWith("repo_graph(<action>)：未找到与")` 与底层文案 `doc-graph.mjs:114,329` 逐字前缀匹配；`symbol`（`:96`）的 `includes("：无命中（exports.symbol")` 对应 `:394`（`[Symbol] <名>：无命中（exports.symbol…`）——符号名插在前无法 `startsWith`，带语境子串等效锚定，正常命中输出（路径 / 边 kind / 标识符）不可能含该串。三动作的 `ambiguous` 首行（`doc-graph.mjs:43`，冒号后是 JSON 引号而非「未」）不会被 `startsWith` 误判。
- **P1-② 测试断言锚定 —— 采信记录**。测试已删无法核对本体；§6 记删前 10/10 绿（原 7 + 补 3，数目吻合）且有先见红对照（短路回旧路径后 4 个扇出用例全红、回归/边界仍绿），证据链完整。
- **P2-① 零输入前置 —— 已修且正确**。`:76-82` 的 `hasPaths`（数组非空）/ `hasGlob` / `hasQuery`（trim 非空）与 `queryOutline` 零输入抛错条件（`outline.mjs:270-271`）对应；`queryOutlineImpl(candidates[0].root, {})` 在循环外、try 外一次性抛原生用法错，不再降级为 N 段失败段；`candidates[0]` 安全（fanout 分支的 candidates 由 workspace 态保证非空，`roots.mjs:83-85`）。
- **P2-③ 补用例 —— 采信记录**（`impact` 扇出、零输入 `outline`、`outline` 空仓锚定回归，§6 10/10 绿）。
- **`context` 空仓判别复查 —— 未被误改**。`:91` 仍是结构信号 `!(res?.ok || res?.ambiguous)`，未滑向文本匹配。
- **留痕未修项 —— 取舍成立，无必须收口前补**。`refs` 非法 `edgeType` 前置延后（用法错噪音非正确性）；「单仓抛错不中断」由 per-repo `try/catch`（`:112-115`）结构保证且 db 层抛错在集成层难稳定构造；「`context` `ambiguous` 收录」「恰好 8 仓」边界同理可留痕。

复审新发现（修复引入，均 P3，留痕即可、不阻塞）：

1. **全空仓汇总行对四动作重复点名 query**：`:121` 把 `q`（execute 侧 trim 后）与 `args?.query`（原始串）同时纳入数组，两者同源且此时均非空 → `context`/`impact`/`refs`/`symbol` 全空仓时汇总行出现两遍 query（形如 `均未命中 "xxx xxx"`）；`outline` 分支 `q=""` 不受影响。一行修（去重或回到 `q || args?.query` 保一、再拼 glob/paths）。
2. **零输入前置的 `hasPaths` 与 `queryOutline` 不等价**：`:78` 只看数组非空，`outline.mjs:250` 会再 `filter(非空串)`——`paths: ["  "]` 时前置放行、逐仓仍抛用法错。模型传空串数组极罕见，记已知微瑕。

## §4 用户批准（主 agent）
**状态行**：已批准

- 用户 2026-11-30 14:52 就方案拍板：「听起来2更合理一点」（选定方案 2 = 扇出合并），并「你的倾向合理」批准子方案「全量扇出 + 子仓数上限（≤8 全查，>8 拒）」。批准对象 = §2 的机制设计（五动作父工作区扇出分组、≤8 上限、显式 `target` 与 `overview` 不变、绝不跨仓建一张图）。
- §3 评审 verdict = changes-required，所提 2 条 P1 与低成本 P2/P3 均为实现层修正（空仓信号锚定、测试断言锚定、零输入 `outline` 前置、汇总行点名），不触碰已批准的机制方向，由实施者在 §5 同轮消化，无需回炉重批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成

实施者 = 主 agent（Cursor 会话）。

**落盘清单**：
- `thincoder-core/agent-tools/doc-graph.mjs`：`FANOUT_SUBPROJECT_LIMIT = 8`；`decideWorkspaceFanout(targetAbs, action, mod)`（单仓 `{root}` / workspace ≤8 `{fanout,candidates}` / >8 拒 / missing 报错）；`runWorkspaceFanout(...)`（逐仓查、空仓过滤、单仓抛错记一行不中断、全空仓回汇总）；`execute` 的 `outline`/`context`/`impact`/`refs`+`symbol` 四处接线改为 `decideWorkspaceFanout` 分流。
- `docs/core/requirements/REPO-GRAPH.md`：F4 行末补扇出契约、验收新增第 7 条。
- `docs/core/design/REPO-GRAPH.md`：§4 判根段改为扇出契约。
- `thincoder-core/prompts/knowledge/tool-repo-graph.md` 与 `tool-repo-graph-read.md`：`target` 参数描述补扇出能力（原只写「自动落仓」）。
- 批内单测 `docs/batches/2026-11-30-repo-graph-workspace-fanout.test.mjs`（用毕即删，见 §6）。

**与 §2 设计的偏差（实施中修正）**：
1. `decideWorkspaceFanout` 实参签名多了 `action`（§2 写的是 `(targetAbs, mod)`）——用于 >8 拒与 missing 报错文案带动作名，纯便利，不改机制。
2. `outline` 空仓识别：§2 写「未命中仓按 `[Outline] 未匹配到任何文件` 跳过」，实施发现**路径形 `query` 在该仓不存在时 `queryOutline` 直接抛错**（`outline.mjs:270`，paths/glob/有效 query 全空），根本走不到空文本——故在扇出 `outline` 分支前置「路径形 `query` 不存在即空仓」预判。

**§3 评审发现的消化（verdict = changes-required，2 P1 + 低成本 P2/P3 全修）**：
- P1-① 空仓信号锚定：`outline` 的 `includes("未匹配到任何文件")` → `startsWith("[Outline] 未匹配到任何文件")`（命中档正文含判词不再误过滤，附回归用例）；随修 P2-②：`impact`/`refs` → `startsWith("repo_graph(<action>)：未找到与")`、`symbol` → `includes("：无命中（exports.symbol")`。
- P1-② 批内测试两条 `== 子仓` 断言空转 → 全部锚定真实分组头 `### 子仓`（含头注）。
- P2-① 零输入 `outline`：扇出循环前一次性抛原生用法错（`queryOutlineImpl(candidates[0].root, {})`），不降级为 N 段失败段。
- P2-③ 覆盖缺口：补 `impact` 扇出用例 + 零输入 `outline` 用例 + `outline` 空仓锚定回归用例。
- P3 全空仓汇总行点名纳入 `glob`/`paths`。

**评审未修项（取舍，留痕）**：`refs` 非法 `edgeType` 的参数校验未前置（同类 P2，扇出下会逐仓重复，延后）；「单仓抛错不中断」与「`context` `ambiguous` 收录」未单测——前者由 per-repo `try/catch` 结构保证（评审成立项已核实），自然抛错在集成层难稳定构造；「恰好 8 仓全查」边界未测（现测 9 拒 + ≤8 扇出）。

## §6 验证与收口（父代理）
**状态行**：已收口

**验证记录**（cwd = 仓根，均为批内单测删除前所跑）：
- 批内单测：`node --test docs/batches/2026-11-30-repo-graph-workspace-fanout.test.mjs` → 10/10 绿（5 扇出 + 3 回归 + 2 边界）。
- 先见红：临时让 `decideWorkspaceFanout` 短路回 `resolveQueryRootOrThrow`（旧拒绝路径），4 个扇出用例全红、3 个回归/边界用例仍绿——证明测试真在守新行为；验证后已还原。
- 单仓回归：`node --test test/integration/doc-anchor-graph.test.mjs` → 6/6 绿（显式 `target`/单仓路径零变化）。
- 文档引用闸：`node scripts/prompt-refs-check.mjs` → 20 条命中，与 baseline 持平（未推高；`golden-set.mjs` 3 条为测试查询词、其余 17 条引用本批未碰的档/章节）。
- 语法：`node --check thincoder-core/agent-tools/doc-graph.mjs` 通过。

**收口**：
- 评审 2 条 P1 必修项已修并各附回归用例；低成本 P2/P3 同轮消化；未修项已在 §5 留痕（`refs` `edgeType` 前置、单仓抛错/`ambiguous`/8 仓边界单测）。
- 修复复审 verdict = pass（评审子代理 2026-11-30 复核，见 §3 段末）：2 条 P1 与承诺的 P2/P3 全部真实落盘且判词正确，无收口前必须处理项。复审新发现 2 条 P3 文案微瑕：汇总行 query 重复已当场修（`q || args?.query` 去重，临时脚本实证全空仓汇总行 query 仅现 1 次）；`paths:["  "]` 空串边角极罕见，留痕。
- 批内单测按纪律用毕即删（本段验证记录为删前结果）。
- **台账登记待补**：本批自 Cursor 会话发起，发起端无 `ledger` 工具；请在 ThinCoder 会话补登记台账并回填批档抬头行号。
- 工作区本批之外的既有未提交改动（`REPO-GRAPH.md` 两档的「多候选拒绝自动展开」批）未触碰；本批改动未替用户 commit。
