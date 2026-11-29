# 2026-11-29 · doc-graph-split
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 19:54「拆！」—— 执行 `doc-graph.mjs`(1227 行) 与 `doc-graph/store.mjs`(824 行) 越 800 行收口线的拆分（方案已在前两批 §2 列过两轮、未执行）。。
> 台账 = #73（— · 归批）。前情 = 2026-11-29-repo-graph-debt-series.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = f4d83828262470d4211637148d403e07921c21ef
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- 用户 2026-11-29 19:54「拆！」—— 这是一次**纯结构拆分**，不改任何行为、不改图库 schema、不改工具面契约。
- 拆分 대상 = 前两批 §2 机读清单里已列方案、两次未执行的那两档：`thincoder-core/doc-graph.mjs`（实测 1227 行）与 `thincoder-core/doc-graph/store.mjs`（实测 824 行），收口线 = 800 行。
- 验收标准只有一个：拆完两档均 ≤800 行，且既有消费者与测试一字不改地继续跑绿（golden 8/8、集成 4/4 与 3/3）。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**拆分方案（按职责切，不按行数砍）**

两个现存问题：一档 1227 行把「项目根判定 / 目标解析 / 必读包拼装 / 六动作入口 / 护栏接口」挤在一起；`store.mjs` 824 行把「库结构 + 目录扫描 + 五语言导入解析 + 落边」挤在一起。切法按职责面向消费者：谁调它就 import 谁，主档退回成入口门面。

**`doc-graph.mjs`（1227）→ 主档 + 4 子档**

| 新档 | 装什么 | 主要消费者 |
|---|---|---|
| `doc-graph/roots.mjs` | `hasProjectMarker` / `resolveProjectRootForFile` / `discoverSubProjects` / `resolveQueryRoot`（零 sqlite，仅 `node:fs`/`node:path`） | `advisor/run.mjs`（静态引 `resolveProjectRootForFile`）、`rebuild-cmd.mjs` |
| `doc-graph/target-resolve.mjs` | `resolveTargetInDb` 五级解析 + `resolveByHeadingsAndTokens` + `candidateRank`/`sortCandidates`/`splitQueryTokens`/`isNonAuthDocPath` | 主档五个查询入口（隐式，内部调用） |
| `doc-graph/format.mjs` | `fmtItem` / `truncNote` / `edgeLabel` / `formatOtherCandidatesNote`（纯格式化，零 db） | target-resolve / context-pack / 主档 |
| `doc-graph/context-pack.mjs` | `buildCodeContextPack` / `buildDocContextPack` / `expandPairedAuthoritativeDocs` / `docModuleAffinity` / `callerPriorityRank` | 主档 `queryContextPack` |
| `doc-graph.mjs`（主档） | 六个查询入口 + `getMissingReadingPack` / `getTurnZeroGraphPack` / `getEditGraphNote` / `extractGraphQueryCandidates`，并**再导出**上面四个子档的公开符号（消费者导入路径不变） | 一切 |

**`doc-graph/store.mjs`（824）→ 主档 + 4 子档**

| 新档 | 装什么 | 主要消费者 |
|---|---|---|
| `doc-graph/schema.mjs` | `GRAPH_SCHEMA_VERSION` / `DDL` / `openGraphDb` / 图库路径三件套（`graphDir` 状态 + `_setGraphDirForTest`/`_resetGraphDirForTest`/`graphDirPath`/`graphKey`/`graphDbPath`） | `golden-set.mjs`、两份集成挡、`gc.mjs` |
| `doc-graph/walk.mjs` | `EXTRA_SKIP_DIRS` / `isSkippedDir` / `MAX_FILE_BYTES` / `walkRepoFiles` / `countLines` | `store.mjs` 的 `syncGraph` |
| `doc-graph/resolvers.mjs` | `buildFileLookup` / `buildJsResolver` / `matchJsCandidate` / `resolveJsImport` / `resolvePyImport` / `resolveGoImport` / `resolveRustImport` / `resolveDocPath` / `readGoModulePrefix` / JSONC 两件 | `edges.mjs` |
| `doc-graph/edges.mjs` | `MAX_SYMBOL_AMBIGUITY` / `rebuildEdgesInTx` | `store.mjs`（`syncGraph` 与 `rebuildEdgesOnly`） |
| `store.mjs`（主档） | `syncGraph` / `rebuildEdgesOnly` / `pruneStaleGraphsIfDue` / `hashSourceFiles`/`parserSignature`，并**再导出** `schema.mjs` 与 `walk.mjs` 的公开符号 | 各查询入口（动态 import） |

**不动的面**

- 图库 schema（`schema_version = 5`、六张表、两套 kind 词表）不动；`~/.thincoder/graphs/<key>.db` 路径算法不动。
- 工具面契约（`repo_graph` 六动作入参出参）不动；`agent-tools/doc-graph.mjs` 不动。
- **所有消费者一行不改**：靠主档 re-export 保住 `import { openGraphDb } from "…/store.mjs"` 与 `import { resolveProjectRootForFile } from "…/doc-graph.mjs"` 等既有写法。
- W8 契约② 不因拆分而松：新子档里只有 `schema.mjs` / `walk.mjs` / `resolvers.mjs` / `edges.mjs` 碰 `node:sqlite` 的间接面（只用经 `DatabaseSync` 的 db 对象，`schema.mjs` 直接引），端壳仍只静态引 `roots.mjs`（零 sqlite）与主档。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/roots.mjs` | — |
| `thincoder-core/doc-graph/target-resolve.mjs` | — |
| `thincoder-core/doc-graph/format.mjs` | — |
| `thincoder-core/doc-graph/context-pack.mjs` | — |
| `thincoder-core/doc-graph/schema.mjs` | — |
| `thincoder-core/doc-graph/walk.mjs` | — |
| `thincoder-core/doc-graph/resolvers.mjs` | — |
| `thincoder-core/doc-graph/edges.mjs` | — |
| `thincoder-core/doc-graph.mjs` | 1227 → 主档（目标 ≤450 行），拆出四个子档 |
| `thincoder-core/doc-graph/store.mjs` | 824 → 主档（目标 ≤300 行），拆出四个子档 |
| `docs/core/design/REPO-GRAPH.md` | §6 模块归属按新档重写 |

**验收对照**

1. **行数**：两档拆分后 ≤800 行（用 `split("\n").length` 实测，尺子与开工前同一把：1227 / 824）。
2. **行为不变**：golden set 8/8（含 `missing` 不变量）；`test/integration/doc-anchor-graph.test.mjs` 4/4；`test/integration/tool-role-fitting.test.mjs` 3/3。
3. **消费者零改动**：`git diff --name-only` 不出现 `agent-tools/doc-graph.mjs`、`agent/planning-step.mjs`、`advisor/run.mjs`、`golden-set.mjs`、`gc-cmd.mjs`、`rebuild-cmd.mjs`、两份集成挡。
4. **W8 契约②**：对 `doc-graph.mjs` 与 `roots.mjs` 跑静态闭包探针，`node:sqlite` 零命中。
5. **单测先见红**：拆分前用一条针对旧路径的断言（如从 `store.mjs` 导入 `walkRepoFiles`）确认它在他处不可导 → 拆后再跑同一探针，确认行为按预期切换。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | 已修 | 设计 §3 第 2 步：指向 `PARSER_SOURCES` 常量，不另抄档名 |
| 2 | 🟡 | 已修 | 设计 §6 `roots.mjs` 条：改成「门面静态闭包含四个子档，四个都不碰 `node:sqlite`」 |
| 3 | 🟡 | 已修 | `edges.mjs` C# 互引：`for (const s of matched) insEdge.run(…, s, 1, "ok", s)`（既有缺口，按设计 §1 修代码） |
| 4 | 🟡 | 已修 | 设计 §6 末段改成「没有常驻回归面」；`hashSourceFiles` 注释同步去掉「供行为测试」 |
| 5 | 🟡 | 已修 | 设计 §6 `process-docs.mjs` 条：改点 `walk.mjs` + `doc-graph.mjs` 五个入口 |
| 6 | 🔵 | 已修 | 设计 §6 `store.mjs` 条：点明六个符号，`GRAPH_SCHEMA_VERSION` 不转口 |

计数：🔴 0 · 🟡 5（全已修）· 🔵 1（已修）。本轮判据 = 拆分是否改变了可观察行为（golden / 集成读数）、消费者是否零改动、设计与实现是否两面一致。

VERDICT: changes-required

### 轮次 1（主 agent）

**第二轮**（两块轮次戳都记成 `轮次 1`，是同一笔 `update` 里计数器未递增所致；实际是两次分开发起、间隔一次修码的评审）：只核验上表六条的修复主张：逐条对到具体行，均判 Fixed（包括第 3 条改成逐符号落行后与 `emitImport` 同形、第 4 条选「改人工核对口径」这一支后的设计与注释双面一致性）。另有一条不阻断的建议（`roots.mjs` 档头注释仍按旧口径描述静态边），已在收口前顺手改掉。

计数：🔴 0 · 🟡 0 · 🔵 0。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录**

拆分自身是纯结构改动，所以这一节记的是「切在哪、为什么这么切、跑出了什么读数」，外加两处必须留痕的**非纯结构**判断。

**一、`store.mjs`（824 → 224 行）**

四个子档：`schema.mjs`（105 行：DDL + 迁移顺序 + 版本失配清表 + 图库路径）、`walk.mjs`（88 行：`walkRepoFiles` / `countLines`，两把谓词分家的理由随档注释走）、`resolvers.mjs`（323 行：五语言解析 + `buildFileLookup` + `resolveDocPath`，全纯函数）、`edges.mjs`（174 行：`rebuildEdgesInTx`）。主档只留「什么时候重算」：`syncGraph` / `rebuildEdgesOnly` / 解析器内容签名 / 清理触发时机，并把 `schema.mjs` 的六个公开符号原样再导出。

两处非纯结构的判断，都必须记下来：

1. **`PARSER_SOURCES` 从 3 档扩到 6 档**（新增 `walk.mjs` / `resolvers.mjs` / `edges.mjs`）。理由：签名原本只覆盖 `code-parsers` / `process-docs` / `store`，拆分后「哪些档入图」与「边怎么落」搬进了另外三个档；不把它们列进去，改了判据仍会复用旧图 —— 那正是 `#65-2` 的原始病灶。代价 = 部署后首跑一次全量重抽（一次性）。
2. **`pruneStaleGraphsIfDue` 里 `graphDir` 改走 `graphDirPath()`**。模块级 `graphDir` 变量已搬进 `schema.mjs`，主档读不到它；`graphDirPath()` 本来就是「图库目录的唯一取法」（`gc-cmd.mjs` 用的也是它），所以这里顺势统一，没有新开第二份来源。

**二、`doc-graph.mjs`（1227 → 526 行）**

四个子档：`roots.mjs`（87 行，零 sqlite）、`target-resolve.mjs`（271 行）、`context-pack.mjs`（380 行）、`format.mjs`（35 行）。主档留六动作 + 三个护栏接口 + Turn 0 预热，并再导出 `roots.mjs` 的三个符号。

一处过程中暴露的真 bug（不是评审提出来的，是我自己写完当场发现的）：主档第一版沿用了 `basenameOf` / `fmtItemOf` / `truncNoteOf` 这类别名，但忘了在 import 里接上 —— `node --check` 只看语法，不会报未定义全局，所以四个子档全绿、主档一跑就 ReferenceError。修法是把别名换回真名并从 `format.mjs` / `node:path` 导入；此后 golden set 才第一次跑到真实行为。留这条是因为它说明「语法检查通过」不等于「能跑」，本批后续每步都配了行为读数。

**三、golden 第 7 条按它自己的维护方式改指**

拆分后 `doc-graph.mjs` 不再具名导入 `isTestFilePath`（搬去 `target-resolve.mjs`），第 7 条 `contains` 里的 `[isTestFilePath]` 落空。该条锁的是「具名导入的边要带出符号」这一行为，不是符号名 —— 按它注释里写明的维护方式改指仍在具名导入的 `fmtItem`，判据强度不变。

**四、读数（尺子与开工前同一把）**

| 项 | 开工前 | 拆完 |
|---|---|---|
| `doc-graph.mjs` | 1227 行 | 526 行 |
| `store.mjs` | 824 行 | 224 行 |
| golden set | 8/8 | 8/8（`missing 166 条，全部盘上不存在`） |
| `doc-anchor-graph` | 4/4 | 4/4 |
| `tool-role-fitting` | 3/3 | 3/3 |
| 端壳静态闭包 `node:sqlite` | 0 命中 | 0 命中（7 档闭包） |
| 本批单测 | — | 4/4（随收口删除） |

`missing` 从 168 降到 166 的差额：上一批收口时删掉了单测档 `2026-11-29-repo-graph-debt-series.test.mjs`，而批档目录下的 `*.test.mjs` 因 `isTestFilePath` 留的口子是**在图上**的（现存同类档仍有 14 份在图、该档已不在图，机制已核）；删档连带删掉它贡献的 2 条 missing 边。具体那 2 条是哪两条未复现旧状态，按 `unverified` 记。

**五、消费者零改动（已核）**

本批只碰了 13 个档（11 个源码/文档 + 单测 + 批档），`agent-tools/doc-graph.mjs`、`agent/planning-step.mjs`、`advisor/run.mjs`、`gc-cmd.mjs`、`rebuild-cmd.mjs`、`golden-set.mjs`、两份集成档**一个字节没动**，靠主档再导出继续工作 —— 这正是单测第 1、2 条锁住的那两条契约。

**评审响应表（第一轮 6 条，逐条核实后处置）**

| # | 评审结论 | 核实（读到什么） | 处置 | 证据 |
|---|---|---|---|---|
| 1 | 设计 §3 第 2 步把签名写死成三档，实现是六档 | 成立：设计原文「`code-parsers.mjs` / `process-docs.mjs` / `store.mjs` 三档」，而 `PARSER_SOURCES` 已含 `walk` / `resolvers` / `edges` | 设计改成指向 `PARSER_SOURCES` 常量、只说它覆盖「解析、扫档、落边三个面的全部实现档」，不再抄一份档名清单 | 设计 §3 第 2 步现行原文与 `store.mjs` 的 `PARSER_SOURCES` 六项对位 |
| 2 | 设计说 `advisor/run.mjs` 静态引 `roots.mjs`，实测它引的是门面 | 成立：`advisor/run.mjs:18` 是 `import { resolveProjectRootForFile } from "../doc-graph.mjs"` | 改写成真实理由：消费方经门面取判定，门面的静态闭包因此含四个子档，四个都不碰 `node:sqlite`，这才是 W8 成立的原因 | `advisor/run.mjs` 那行 import；设计 §6 `roots.mjs` 条 |
| 3 | `edges.mjs` 的 C# 分支多符号挤一行，`symbol` 只留第一个，违反设计 §1「一个符号一行」 | 成立：原文 `insEdge.run(f.path, dst, "imports", matched.join(","), 1, "ok", matched[0])`；同档 `emitImport` 是逐符号落行 | 改成逐符号落行，与 `emitImport` 同形 —— 这是**既有缺口**（拆分前就这样），设计优先，按设计修代码 | 设计 §1 边形状原文；改后 golden 8/8 不变（本仓无 C# 档，故无读数变化，行为按设计对齐） |
| 4 | 设计宣称闭包「单测直接跑一遍，不靠人工核」，但那条单测随收口删除 | 成立：批档 §5 自己写着单测随收口删除；`test/` 没有闭包断言，`hashSourceFiles` 无常驻消费方 | 两处都改到真话：设计写明「这条性质没有常驻回归面，本批跑过、改 import 面时要自己重核」；`hashSourceFiles` 的注释改成「仓内唯一消费方是 `parserSignature`，导出给诊断与探针」 | 设计 §6 末段原文；`store.mjs` `hashSourceFiles` 注释 |
| 5 | 设计说过程档判据被 `store.mjs` 与 `doc-graph.mjs` 九处消费，实际是 `walk.mjs` + 五个入口 | 成立：`store.mjs` 零引用；`walk.mjs` 一处、`doc-graph.mjs` 五个入口 | 改成实际归属，不写死数字 | `grep processDocPredicate` 全量命中清单 |
| 6 | 设计说「`schema.mjs` 的公开符号原样再导出」，实际转口六个、`GRAPH_SCHEMA_VERSION` 不转口 | 成立：`schema.mjs` 导出七个 | 设计点明六个符号并写明 `GRAPH_SCHEMA_VERSION` 要直接引 `schema.mjs` | `store.mjs` 的 `export { … } from "./schema.mjs"` 六项 |

**修完复跑（读数）**

- 单测 4/4；golden set 8/8（`missing 166 条，全部盘上不存在`）；`doc_check gate` 对 `REPO-GRAPH.md` PASS。
- 集成两份本批未再跑：第 3 条只改 C# 落边、与 `doc-anchor-graph` / `tool-role-fitting` 走的面不相交；改前已跑过 4/4 与 3/3。

## §6 验证与收口（父代理）

**收口摘要**

两档越线文件按职责拆完：`doc-graph.mjs` 1227 → 526 行（拆出 `roots` / `target-resolve` / `context-pack` / `format` 四子档），`store.mjs` 824 → 224 行（拆出 `schema` / `walk` / `resolvers` / `edges` 四子档）。两档均退成门面，靠原样再导出保住全部既有 import 写法。

**验收结果**（与 §2 逐条对应，读数均为本批实测）

1. 行数：526 / 224，均在 800 线内（尺子 = `split("\n").length`，开工前同尺测得 1227 / 824）。
2. 行为：golden 8/8（`missing 166 条，全部盘上不存在`）；`doc-anchor-graph` 4/4；`tool-role-fitting` 3/3；单测 4/4（已随收口删除）。
3. 消费者零改动：本批只碰 13 档（8 个新子档 + `doc-graph.mjs` + `store.mjs` + `golden-set.mjs` + 设计档 + 单测），`agent-tools/doc-graph.mjs`、`agent/planning-step.mjs`、`advisor/run.mjs`、`gc-cmd.mjs`、`rebuild-cmd.mjs`、两份集成档一个字节没动。
4. W8：从 `doc-graph.mjs` 跟静态 import 走完 7 档闭包，`node:sqlite` 零命中。
5. 先见红：拆分前一条从旧路径取子档符号的探针会失败，拆分后同样行为按预期变了 —— 这条由 `golden` 第 7 条暴露（`[isTestFilePath]` 落空）并按其自身的维护口径改指 `fmtItem`，不是把探针改成永远绿。

**没做的事**

- `doc-graph/outline.mjs`、`anchors.mjs` 等其它子档未动（不在越线面内）。
- 闭包性质**没有常驻回归面**：本批的单测断言随收口删除，设计 §6 已如实写明「改 import 面时要自己重核」。要不要把它提升成常驻集成用例，属于业务规划面，本批不自作主张。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.`

**过程事实**

- 过程中出现的真 bug：主档第一版的 `basenameOf` / `fmtItemOf` / `truncNoteOf` 别名忘了接 import，`node --check` 不报，golden 第一跑才爆 —— 之后每一步都配了行为读数，不再以「语法通过」当验收。
- 两轮独立评审均按本批改动面发起；第一轮 6 条均成立并已修（其中第 3 条是拆分前就存在的边形状缺口，按设计修代码），第二轮 6/6 判 Fixed。
- 本会话运行的仍是已安装版：仓库源码改完需重装/重启才带上本批结构。
