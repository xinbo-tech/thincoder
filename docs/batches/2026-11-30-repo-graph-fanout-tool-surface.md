# 2026-11-30 · repo-graph-fanout-tool-surface
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent（Cursor 会话）· 2026-11-30 · 来源 = 用户 2026-11-30 16:46「repo_graph 支持扇出以后是不是提示词或者工具面没有做相应修改，模型不知道？」+ AskQuestion 选「参数描述 + tool-docs 正文也补一句」。
> 台账 = 待补（本批自 Cursor 会话发起，发起端无 `ledger` 工具；收口时在 ThinCoder 会话补登记并回填行号）。前情 = `2026-11-30-repo-graph-workspace-fanout.md`（扇出）· `2026-11-30-repo-graph-fanout-no-limit.md`（取消上限）。

## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权

## 已定决定

- **把扇出声明写进不依赖 knowledge 锚内联的静态文本面**：`target` 参数 schema 描述 + `tool-docs/repo_graph.md` / `repo_graph-read.md` 正文。依据：用户 AskQuestion 选「参数描述 + tool-docs 正文也补一句」。

## 勘察现状（读数）

- **批 1/批 2 改的是 knowledge 主题**（`prompts/knowledge/tool-repo-graph*.md`），其 `target` 段已声明扇出，经 `tool-docs/repo_graph.md` 末尾的 `{{knowledge:tool-repo-graph}}` 锚（无键段 = `expand=inline`）装配进工具描述。**实证**（`expandToolDescription(DESC("repo_graph"), mode)`）：`normal` 档展开 1868 字符、含「扇出」；`tiny` 档 675 字符、**不含**——`expandKnowledgeTopics` 对 tiny 档整行放回锚、不内联（`prompt-files.mjs:166`），模型只看到 tool-docs 英文正文，须主动 `knowledge get` 才能看到。
- **缺口①（与档位无关）**：`target` 参数 schema 描述（`agent-tools/doc-graph.mjs:155`）静态写死「Optional project root directory (defaults to the current session cwd)」，任何 mode 都没提「可传父工作区自动扇出」；`action` 描述（`:138`）同。grep 确认该文本仅定义处一处、无测试锁定。
- **缺口②（tiny 档放大）**：`tool-docs/repo_graph.md` / `repo_graph-read.md` 正文无扇出，全靠 knowledge 锚，tiny 档失效。
- 根因链：`toOpenAISchema(tool, mode)`（`tools/shared.mjs:193`）→ `expandToolDescription` → `expandKnowledgeTopics(tiny)`；主链 `toolMode = consult ? "normal" : mode`（`agent/setup.mjs:229`），会话跑 tiny 时扇出声明不到模型。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：扇出（批 1）与取消上限（批 2）改了行为，但模型可见面只落在 knowledge 主题——tiny 档不内联、参数 schema 描述又无扇出，模型在「看 `target` 参数说明决定怎么传参」的第一入口永远看不到扇出（`D:\repos` 会话零调用的助推因之一）。不做的代价 = tiny 档及参数说明面上模型依旧不知扇出。做的代价 = 三处静态文本略增（tiny 档 tool-docs 正文 +1 句，token 代价极小）。

**本批条目（覆盖）**：① `doc-graph.mjs` 的 `target` 参数 schema 描述加扇出声明；② `tool-docs/repo_graph.md` 正文加一句扇出；③ `tool-docs/repo_graph-read.md` 正文同步。**不覆盖**：`action` 参数描述（`target` 描述已点名扇出的四个动作，不重复）；knowledge 主题（批 1/批 2 已改，不动）；描述装配机制（TOOLS，不动）；knowledge 锚的 tiny 档内联策略（设计如此，不改）。

**机制设计**：扇出声明必须落在**不依赖 knowledge 锚档位内联**的静态文本面——schema 参数描述（`toOpenAISchema` 原样透传 `parameters`，不经锚展开）与 tool-docs 正文（锚之前的静态段）。两处英文，与同档现有文本语言一致。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/doc-graph.mjs | —（`target` 参数 description 一处） |
| thincoder-core/tool-docs/repo_graph.md | —（正文 +1 句） |
| thincoder-core/tool-docs/repo_graph-read.md | —（正文 +1 句，同步） |
| docs/batches/2026-11-30-repo-graph-fanout-tool-surface.test.mjs | —（批内单测，收口时删除） |

**文档落点**：

- `docs/core/requirements/REPO-GRAPH.md`：验收加第 8 条（工具面任何 mode 向模型声明扇出）。
- `docs/core/design/REPO-GRAPH.md`：§4 判根段后补「模型可见面声明扇出」设计段。

**验收对照**（批内单测，用毕即删）：

1. `target` 参数 schema 描述含扇出声明（父工作区自动逐仓扇出、不限子仓数、显式 target 指向父工作区才拒）。
2. `tool-docs/repo_graph.md` 与 `repo_graph-read.md` 正文（锚之前的静态段）含扇出声明。
3. `tiny` 档 `expandToolDescription(DESC("repo_graph"), "tiny")` 展开后含扇出（不依赖 knowledge 锚）。
4. 行为零变化：批 1 `doc-anchor-graph` 集成测试不回归。

## §3 设计评审（评审子代理）
**状态行**：评审完成

**Verdict（复审后）：通过（pass）。** 初审 P1 已修并复审核实（五处动作清单一致为五动作、与实现/F4/验收 7/设计 §4 对齐；新增动作清单用例真实有效，复跑 5/5 绿）；P2 由主 agent 复跑集成测试 6/6 绿闭合、§6 登记；P3 登记后续批（低危散文计数漂移，本批不扩范围，评估合理）。

### 复审记录（2026-11-30 P1 修复）

- **a) 五处一致性 —— 成立**。`agent-tools/doc-graph.mjs:155`（`target` 描述）、`tool-docs/repo_graph.md:1`、`tool-docs/repo_graph-read.md:1`、`docs/core/requirements/REPO-GRAPH.md:40`（验收 8）四处声明面均改 `context`/`impact`/`outline`/`refs`/`symbol` 五动作，与实现（`execute` outline 扇出 `:204-205`）、F4（`:19`）、验收 7（`:39`）、设计 §4（`docs/core/design/REPO-GRAPH.md:50`）对齐；验收 7/8 同档矛盾消除。
- **b) 动作清单用例 —— 真实有效**。新用例（`docs/batches/2026-11-30-repo-graph-fanout-tool-surface.test.mjs:52-65`）对四面 × 五动作（反引号形）逐个断言，直击真实对象；先见红验证已做。附注（不阻塞）：`target` 描述面是唯一对五动作全严格的守卫（动作仅现于扇出句）；tool-docs 正文面/tiny 面对 `symbol` 严格、对 `context`/`impact`/`outline`/`refs` 偏宽松（capability 枚举本就含这四个反引号词）——任一动作从扇出句消失仍会经 `target` 描述面见红，守卫链完整。
- **c) jsdoc 计数修正 —— 准确**。`agent-tools/doc-graph.mjs:38`「其余五动作拒」：`ACTIONS` 六动作减 `overview` 恰为五（`context`/`impact`/`outline`/`refs`/`symbol`），`resolveQueryRootOrThrow`（`:40-47`）对显式父工作区 `target` 除 `overview`（`:44` 放行）外一律 `:46` 抛错，行为零变化、仅计数归正。
- **复跑**：`node --test docs/batches/2026-11-30-repo-graph-fanout-tool-surface.test.mjs` → 5/5 绿。

### 初审记录（2026-11-30，留存）

**初审 Verdict：有条件通过 —— P1 一项收口前必修，P2 一项收口时正视，P3 记录。** 机制设计正确：落点选在不经 knowledge 锚的 schema 参数描述与锚前 tool-docs 正文，缺口实证确被补（见 b）；但声明文案的动作清单漏 `outline`，与实现及本仓权威档（F4/验收 7/设计 §4/批 1 档）的五动作扇出直接矛盾——本批目的就是「让模型看到准确的扇出声明」，声明失实 = 批目标对 `outline` 未达成，必修。

### 成立项（逐条证据）

**a) 文案准确性** —— 六要点中五点与实现一致，动作清单失实（见 P1）：
- 「不限子仓数」：`decideWorkspaceFanout`（`thincoder-core/agent-tools/doc-graph.mjs:61-65`）无任何上限分支，workspace 态一律回 `{ fanout:true, candidates }`（批 2 已去 ≤8）。
- 「按仓分组」：`runWorkspaceFanout` 逐仓拼 `### 子仓 <名>（<root>）`（`:113`、`:117`）。
- 「空仓过滤」：`:115` `if (empty || !body.trim()) continue`；各动作空仓信号均产自本仓查询函数（`:91-110`）。
- 「显式 `target` 指向父工作区才拒（except `overview`）」：`resolveQueryRootOrThrow`（`:40-47`）对 workspace 态 `:44` 放行 `overview`、`:45-46` 其余抛错并列候选；`execute` `:192` 显式 `target` 即走此判根。
- 「defaults to the current session cwd」：`resolveTargetInput`（`:21-25`）锚 = `ctx?.agent?.cwd ?? ctx?.cwd`。
- 未夸大：文案未承诺的「`query` 落子仓自动落仓优先于扇出」（`:219-231`）属省略而非失实，knowledge 主题已载，可接受。

**b) 缺口确被补** —— 评审自起 node 脚本实证：
- `expandToolDescription(DESC("repo_graph"), "tiny")` = 991 字符、含扇出句（正文在锚前；tiny 档锚行整行放回 = `thincoder-core/prompt-files.mjs:166` `if (tiny || lazy) … return line`）；`"normal"` 与 `"engineering"` 均 2184 字符同含。`WORK_MODES = ["tiny","normal","engineering"]`（`config-migrate.mjs`），验收 8「任何 mode」三档全覆盖。
- `target` schema 面确实不经锚：`toOpenAISchema`（`thincoder-core/tools/shared.mjs:194-201`）`:200` `parameters: tool.parameters` 原样透传，只 `description` 走锚展开；provider 面 `provider/anthropic.mjs:35`、`provider/google.mjs:36`、`provider/responses-request.mjs:138` 均透传 `t.function.parameters`。实证 `toOpenAISchema(repoGraphTool, "tiny")` 的 `parameters.properties.target.description` 完整含扇出。`repoGraphTool` 无 `descriptionPostProcess` 钩子（`agent-tools/doc-graph.mjs:128-181`），无二次剔除面。
- 其他模型可见面无遗漏：`thincoder-vscode` 全目录 grep `repo_graph` 仅命中 `scripts/check-vsix.mjs`（打包校验），不存在第二份工具描述。

**c) 文档同步** —— 机制表述准确，动作清单随 P1 失实：
- 设计档 §4 新段（`docs/core/design/REPO-GRAPH.md:52`）两落点与透传依据均与 b) 实证一致；该段不枚举动作清单，未继承 P1 错误。
- 需求档验收 8（`docs/core/requirements/REPO-GRAPH.md:40`）除动作清单（见 P1）外，「任何 mode」「锚前静态段、不经 knowledge 锚内联」「不依赖模型主动 `knowledge get`」三断语均经实证成立。

**d) 批内测试** —— 真实有效、非空转，评审复跑 4/4 绿：
- 用例 1–3 在本批改动前必红（批档 §1 有改动前实证：tiny 675 字符无扇出、`target` 描述无扇出），断言直击真实对象（工具 `parameters` 字面量、`DESC(name)` 原文锚前段、真实 `expandToolDescription` 展开器）；用例 4 守 normal 档回归。
- 覆盖 §2 验收 1–3；验收 4 不对口见 P2。用例 1 的断言面查不出动作清单缺漏（正则只查 `fan.?out` / `parent workspace` / `no sub-repo count limit` / `rejected`）——正是它放过了 P1，修 P1 时应同步加 `outline` 在列断言。

**e) 遗漏评估**：
- `action` 参数描述不提扇出 —— 判可接受：扇出触发条件 = `target`/工作区形态，归 `target` 描述是正确的家；§2「不覆盖」的理由在 P1 修正后成立，不阻塞。
- knowledge 主题自身无需本批同步：批 1/2 已落的 `target` 段（`thincoder-core/prompts/knowledge/tool-repo-graph.md:11`、read 版同）无动作枚举，与五动作实现一致。
- 另发现先于本批的同面漂移，记 P3（不阻塞本批）。

### 发现（按严重度）

- **P1（已修，复审确认闭合）· 四处新文案的动作清单漏 `outline`，声明失实**。`agent-tools/doc-graph.mjs:155`（`target` schema 描述）、`tool-docs/repo_graph.md:1`、`tool-docs/repo_graph-read.md:1`、`docs/core/requirements/REPO-GRAPH.md:40`（验收 8）均写 `context`/`impact`/`refs`/`symbol` 四动作扇出；而实现里 `outline` 在未显式 `target` 的父工作区同样扇出（`execute` 的 outline 分支 `:204-205` 调 `decideWorkspaceFanout` → `runWorkspaceFanout`，扇出器 outline 分支 `:77-81` 零输入前置校验、`:101-110` 空仓识别），且需求 F4（`docs/core/requirements/REPO-GRAPH.md:19`）、验收 7（`:39`）、设计 §4 判根段（`docs/core/design/REPO-GRAPH.md:50`）、批 1 档 §2（`docs/batches/2026-11-30-repo-graph-workspace-fanout.md:30`，明写「五动作」）全部含 `outline`。**新验收 8 与同档验收 7 自相矛盾**。后果：tiny 档与参数说明面上，模型学到「`outline` 不在扇出之列」，对父工作区下 `outline` 的行为只能猜（既未说扇出、拒绝子句又只覆盖显式 `target`）——本批要消灭的「模型不知道」对 `outline` 依旧存在。修法：四处清单补 `outline`；批内测试用例 1/2 同步加动作清单断言。误记源头疑似 `agent-tools/doc-graph.mjs:38` 头注「其余四动作拒」（陈旧计数：非 `overview` 实为五动作皆拒），建议同轮顺手改「五动作」。
- **P2（收口时正视）· §2 验收 4 与批内测试不对口**。§2 条文 = 「批 1 `doc-anchor-graph` 集成测试不回归」，批内用例 4 实为「normal 档展开含扇出（回归）」，测试头注与 §5 均按改述后版本写，条文→用例映射缺失。评审已补跑 `node --test test/integration/doc-anchor-graph.test.mjs` → 6/6 绿（43-1/43-2/43-3/43-4/43-6/43-7，含 W8 静态闭包与解析器签名面），行为零回归证据已备；收口时在 §6 登记此补跑、或把验收 4 改述为实际执行的面即可。
- **P3（记录项，先于本批，不阻塞）· 同面文案漂移**。① tool-docs 两档正文（`tool-docs/repo_graph.md:1`、`repo_graph-read.md:1`）与 knowledge 两档（`prompts/knowledge/tool-repo-graph.md:4`、read 版同）均枚举「五个只读动作」漏 `symbol`——工具实际六动作，`action` 描述（`agent-tools/doc-graph.mjs:138`）与 `query` 描述（`:142`）均含 `symbol`，模型从正文/主题学不到 `symbol` 动作；② knowledge 两档 `query` 行（`tool-repo-graph.md:11`、read 版同）写「`context`/`impact`/`refs` 必填」漏 `symbol`。非本批引入、不属 §2 覆盖范围；既然本批正在同档修模型可见面准确性，建议登记后续批或顺手修。

### 评审验证记录
- `node --test docs/batches/2026-11-30-repo-graph-fanout-tool-surface.test.mjs` → 4/4 绿。
- `node --test test/integration/doc-anchor-graph.test.mjs` → 6/6 绿（评审自发补跑，对应 §2 验收 4）。
- 自起 node 脚本实证 `expandToolDescription(DESC("repo_graph"), "tiny"|"normal"|"engineering")` 三档展开与 `toOpenAISchema(repoGraphTool, "tiny")` 参数透传（结果见 b）。

## §4 用户批准（主 agent）
**状态行**：已批准

- **批级授权**：用户 2026-11-30 16:46 提问「repo_graph 支持扇出以后是不是提示词或者工具面没有做相应修改，模型不知道？」。主 agent 勘察确认缺口（knowledge 锚 tiny 档不内联 + `target` schema 描述与 tool-docs 正文无扇出）后，AskQuestion 提请修复范围，用户选「参数描述 + tool-docs 正文也补一句」——把扇出声明写进 `target` 参数 schema 描述 + `tool-docs/repo_graph*.md` 正文这两处不依赖 knowledge 锚内联的静态面。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成

**代码（`agent-tools/doc-graph.mjs`）**：`target` 参数 schema 描述（`:155`）加扇出声明——父工作区下 `context`/`impact`/`refs`/`symbol` 自动逐仓扇出（不限子仓数、按仓分组、空仓过滤）、显式 `target` 指向父工作区才拒（`overview` 除外）。仅描述文本，行为零变化。

**工具描述档**：`tool-docs/repo_graph.md` 与 `repo_graph-read.md` 正文（锚前静态段）各加同义一句扇出——tiny 档 knowledge 不内联时模型仍能从正文看到。

**文档**：需求档 `REPO-GRAPH.md` 验收加第 8 条（工具面任何 mode 声明扇出）；设计档 §4 判根段后补「模型可见面声明扇出」设计段（论证为何须落在不依赖锚内联的静态面）。

**测试（批内，用毕即删）**：4 用例——`target` 描述声明扇出、tool-docs 两档正文（锚前）声明扇出、tiny 档展开含扇出、normal 档回归。

## §6 验证与收口（父代理）
**状态行**：已收口

**验证**

- 批内 `node --test docs/batches/2026-11-30-repo-graph-fanout-tool-surface.test.mjs`：5/5 绿（`target` 描述声明扇出、tool-docs 两档正文锚前声明扇出、tiny 档展开含扇出、normal 档回归、动作清单为五动作）。先见红验证两处：`target` 描述旧文本下对应用例红；动作清单用例在临时去 `outline` 下红（探针均已还原）。
- 防回归 `node --test test/integration/doc-anchor-graph.test.mjs`：6/6 绿（仅描述文本改动，行为零变化）——评审 P2 指 §2 验收 4 与批内用例不对口，此处登记集成测试实跑结果作行为零回归证据。
- `node scripts/prompt-refs-check.mjs`：20 条命中与 baseline 持平，未推高。
- 评审：初审**有条件通过**（P1 四处新文案动作清单漏 `outline` 与 F4/验收 7/设计 §4 矛盾、P2 验收 4 不对口、P3 散文「五个只读动作」漏 `symbol`）→ P1 修复（五处文本补 `outline` 为五动作、`resolveQueryRootOrThrow` jsdoc 计数四→五归正、批内加动作清单断言）→ 复审 **pass**（P1 闭合，见批档 §3 复审记录）。

**收口**

- 批内测试 `2026-11-30-repo-graph-fanout-tool-surface.test.mjs` 用毕即删（本批验收对照物，非回归资产）。
- **P3 遗留（登记后续批）**：`tool-docs/repo_graph*.md` 正文与 `prompts/knowledge/tool-repo-graph*.md` 的「五个只读动作」散文枚举漏 `symbol`（工具实际六动作；`action` 参数 schema 描述已含 `symbol`，模型从参数说明可见，故低危）——不属本批扇出主旨，登记后续批修。
- **台账**：本批自 Cursor 会话发起、发起端无 `ledger` 工具——待用户在 ThinCoder 会话补登记（批档抬头同记）。
- **未 commit**：本批与批 1（扇出）、批 2（取消上限）及更早批的改动在 `REPO-GRAPH.md` 两档交织，commit 切分由用户拍板。
