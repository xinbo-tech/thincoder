# 2026-11-29 · repo-graph-debt-series
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 19:35「65的那一系列挂账也都收掉吧。」—— 收 #65-2/#65-3/#65-4/#65-5 四件子债（判据单源收尾、解析器内容哈希、只重建边表轻路径、code-cites 断链对称）。。
> 台账 = #69 · #70 · #71 · #72（— · 归批）。前情 = 2026-11-29-repo-graph-code-doc-edges.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = cd7f2fb16b3c918e0baa0988cdf8eaaad4f86151
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- 用户 2026-11-29 19:35「65的那一系列挂账也都收掉吧。」—— 本轮收 `#65` 剩下的四件子债（#65-2 / #65-3 / #65-4 / #65-5），范围即此四件，不碰 `#46` / `#41` 与 `#65` 已解决的 `#65-1`。
- 四件子债的原文出处 = 上一批 `2026-11-29-repo-graph-code-doc-edges.md` §6「上抛」四条，不是凭记忆重述。
- 本轮不改判定阈值与图谱结构（`schema_version` 仍 5，边 kind 闭集不变）—— 只合判据、换签名、补一条轻路径、补一个 missing 面。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**批次任务**（`#65` 四件子债收尾）

- **① `#65-3` 判据单源收尾**：新建 `thincoder-core/doc-graph/process-docs.mjs`，导出 `isProcessDocInRepo(rel, decl, root)`（= 声明面 `isExcludedRelPath` ∪ 任意深度 `batches/` 段 ∪ 根 `CHANGELOG.md`）与 `processDocPredicate(root)`。`store.mjs` 改调它、删掉内联正则；`doc-graph.mjs` 九处消费面（`candidateRank` / `resolveTargetInDb` / `resolveByHeadingsAndTokens` / `isNonAuthDocPath` / `expandPairedAuthoritativeDocs` / `buildCodeContextPack` / `buildDocContextPack` / `queryImpact` / `queryOverview`）改为**接收谓词参数**；`code-parsers.isProcessDocPath` 随之零消费面，删除。
- **② `#65-2` 解析器签名改内容哈希**：`parserSignature()` 对 `PARSER_SOURCES`（`code-parsers.mjs` / `process-docs.mjs` / `store.mjs`）算内容 sha1，不再是 `(mtimeMs, size)` 摘要；抽 `hashSourceFiles(dir, names)` 纯函数供行为测试。
- **③ `#65-4` 只重建边表的轻路径**：`store.mjs` 导出 `rebuildEdgesOnly(root)`（同一事务 `DELETE FROM edges` + `rebuildEdgesInTx`）；命令面 `thincoder graph rebuild [--root <dir>]`（缺省按 cwd 判根），输出边数与耗时。
- **④ `#65-5` 断链对称**：`code-cite` 解析不到、不越根 ⇒ 落 `state='missing'`（kind 仍 `code-cites`），与 `doc-path` 面同判据。

**不在本批**

- `#46`（集成面缺规划步用例）、`#41`（文档指针 remap）不动；`#65-1` 已解决不复述。
- `doc-graph.mjs`（1215 行）与 `store.mjs`（804 行）的拆分不在本批执行——方案行沿用上一批 §2 机读清单，本批只做上述四处。
- 图库结构（`schema_version` 与两张 kind 词表）不动。

**关键决策**

- **参数穿透而非模块级缓存**：`doc-graph.mjs` 的查询入口并发跑在不同 root 上是常态（WAL 下并发读），模块级缓存会被另一仓的 root 覆盖。谓词随调用链传，一次入口建一个。
- **`doc-graph.mjs` 必须动态 import 新档**：`declaration.mjs` 的静态闭包经 `memory/file-walk.mjs` 达 `memory/schema.mjs`（`node:sqlite`）；静态引入会把这条链拉进端壳静态闭包，违反 W8 契约②。
- **轻路径只从已落库的 `raw_refs` 重算边**：它不重读源档，源档改了仍要 `syncGraph`——命令回执与设计档同此口径，不写成「改了源档跑一下就好」。
- **`code-cites` 的 missing 与 `doc-path` 同判据**：越根不落、盘上存在不落（那只是被排除了），示意路径在抽取层已过滤。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/process-docs.mjs` | — |
| `thincoder-core/doc-graph/store.mjs` | 越收口线（804 行）：本批只改判据 import、签名函数、code-cite missing、导出轻路径四处；拆分方案沿用上一批 §2（拆入 `doc-graph/symbol-query.mjs` + `doc-graph/context-pack.mjs` + `doc-graph/sync-incremental.mjs`），本批不执行 |
| `thincoder-core/doc-graph.mjs` | 越收口线（1215 行）：本批只做谓词穿透；拆分方案同上，本批不执行 |
| `thincoder-core/doc-graph/code-parsers.mjs` | 删 `isProcessDocPath`（零消费面） |
| `thincoder-core/doc-graph/rebuild-cmd.mjs` | — |
| `thincoder-core/doc-graph/golden-set.mjs` | 符号级边用例改指向仍被具名导入的符号 |
| `thincoder-cli/src/command-table.mjs` | 加 `graph rebuild` 分发 |
| `thincoder-cli/bin/thincoder.mjs` | USAGE 加一行 |

**验收对照**（每条都是复跑判据，不写一次读数）

1. **判据走声明面**：夹具仓带 `PROJECT-MANIFEST.json` 的 `docRoot.batches: "notes/decisions"`，`notes/decisions/LOG.md` 的点名不得进 `context` 的所属文档段；把它换回旧正则版判据时该断言必须变红（先见过它红）。
2. **内容哈希**：`hashSourceFiles` 在同一尺寸、同一 mtime 下改内容 ⇒ 摘要变；未改 ⇒ 摘要不变。
3. **轻路径**：清空 `edges` 后调 `rebuildEdgesOnly` ⇒ 边数恢复且 `code-cites` 边回来（`refs` 或 SQL 复跑）。
4. **断链对称**：源档头注引 `docs/design/GONE.md`（盘上无）⇒ `refs` 出该档并带 `[断链 missing]`。
5. **不回归**：`test/integration/doc-anchor-graph.test.mjs` 与另外两份相关集成全绿；golden set 全过。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | 已修 | `code-parsers` 的 `extractJsDocCites`：`const norm = raw.replace(/^\.\//, "")`；`store` 的 `code-cite` 支：`if (!escapes && !existsSync(resolve(root, rawDst)))` |
| 2 | 🟡 | 已修 | `rebuild-cmd` 的 `if (out.files === 0) {` → `return 1`；设计 §3 第 5 步「库不存在时命令直接报错，不凭空建一个空库」 |
| 3 | 🟡 | 已修 | `process-docs`：`const CHANGELOG_ANY_DEPTH = /(?:^|\/)changelog\.md$/i`；设计 §6「任意深度 `changelog.md`」 |
| 4 | 🟡 | 已修 | `store` 的 `walkRepoFiles`：`const skipDir = excludedDirPredicate(root)`；`process-docs` 的 `excludedDirPredicate` |
| 5 | 🔵 | 已修 | `code-parsers` 行注释支：`while ((lm = DOC_CITE_PATH_RE.exec(m[0])) !== null) push(lm[0], line)` |

计数：🔴 0 · 🟡 4（全已修）· 🔵 1（已修）。本轮判据 = 实现与设计档、与自身注释三面是否一致 + 有无把不可用状态冒充成功。

VERDICT: changes-required

### 轮次 1（主 agent）

**第二轮**（两块轮次戳都记成 `轮次 1`，是同一笔 `update` 里计数器未递增所致；实际是两次分开发起、间隔一次修码的评审）：只核验修复主张（上表五条）：逐条对到具体行，均判 Fixed；未引入新的 🔴/🟡，理由分别是：保形 token 仍经 `resolveDocPath` 小写化后匹配、`excludedDirPredicate` 口径收窄只影响目录剪枝（被剪漏的档仍由 `isProcessDocInRepo` 过滤）、`rebuild-cmd` 新分支不碰建库路径。

计数：🔴 0 · 🟡 0 · 🔵 0。

VERDICT: pass

## §4 用户批准（主 agent）

**验收对照**（每条都写跑什么、看到什么）

| # | 判据 | 跑什么 | 读数 |
|---|---|---|---|
| 1 | 过程档判据走声明面 | `node --test docs/batches/2026-11-29-repo-graph-debt-series.test.mjs` | pass 4 / fail 0；其中用例 1 两侧同内容、只差 manifest：声明侧必读包**不含** `notes/decisions/LOG.md`，未声明侧**含**（对照侧就位，断言不是空转） |
| 2 | 内容哈希签名 | 同上用例 2 | 同尺寸（5 字节）+ 同 `mtime` 改写后摘要变化；未改时两次读数相等 |
| 3 | 只重建边表 | 同上用例 3 | 清空 `edges` 后 `rebuildEdgesOnly` 回执边数与库内一致、且等于清空前；`imports` 边条数回原 |
| 4 | `code-cites` 断链对称 | 同上用例 4 | 头注引 `docs/design/GONE.md` ⇒ 出边带 `[断链 missing]`；引存在的档 ⇒ 无 missing 标记 |
| 5 | 不回归（集成） | `node --test test/integration/doc-anchor-graph.test.mjs` / `test/integration/tool-role-fitting.test.mjs` | 4/4 与 3/3 pass，fail 0 |
| 6 | 不回归（golden） | `runGoldenSet("D:/teamcode/thincoder")` | 8/8 pass；第 7 条符号级边用例改指 `isTestFilePath` 后仍命中；`missing 168 条，全部盘上不存在` |
| 7 | 命令面三态 | 直调 `runGraphRebuild`（库不存在 / 库存在 / 缺参数） | exit 1（不凭空建库、给建库提示）/ exit 0（报档数·边数·耗时）/ exit 1（usage）；真入口 `node thincoder-cli/bin/thincoder.mjs graph rebuild --root <夹具>` 同一条报错到 `command-table` 分发 |

**验证里先见过的红**（不先见过红就不算验过）

- 首跑 `isProc is not a function`：`buildCodeContextPack` 里 `expandPairedAuthoritativeDocs` 的调用点漏传谓词（传递化时漏了一处）。同批补齐 `buildCodeContextPack` 与 `buildDocContextPack` 两处调用点后转绿。
- 首跑用例 4 红在大小写：`docs/design/GONE.md` 落边为小写。查核后确认这是**既有口径**（抽取层 `extractJsDocCites` 就 `toLowerCase`，`doc-path` 断链边同形），不是本批引入——遵循「与 `doc-path` 同判据」的要求保留原口径，用例改为忽略大小写匹配并在注释里写明缘由。
- `queryRefs` 曾用到未建的 `isProc`：读代码核对时当场发现并补齐（那一处会直接抛 `ReferenceError`，属分步改动自己的漏项）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（四件子债逐条）**

- `#65-3`：新建 `thincoder-core/doc-graph/process-docs.mjs`（`isProcessDocInRepo` / `processDocPredicate`）；`store.mjs` 删内联三行改调它；`doc-graph.mjs` 九处消费面（`candidateRank` / `sortCandidates` / `resolveTargetInDb` / `resolveByHeadingsAndTokens` / `isNonAuthDocPath` / `expandPairedAuthoritativeDocs` / `buildCodeContextPack` / `buildDocContextPack` / `queryImpact` / `queryOverview`）全部改为谓词参数；六个查询入口（`queryContextPack` / `queryImpact` / `queryRefs` / `queryOverview` / `getTurnZeroGraphPack`）在入口处动态 `import` 建一次谓词（`getTurnZeroGraphPack` 按 `projRoot` 逐个建）；`code-parsers.isProcessDocPath` 删除（`grep` 复核：本包内零残留，`tools/process-doc-mark.isProcessDocPath` 属工具面另一份单源，未动）。
- `#65-2`：`parserSignature()` 改调导出的 `hashSourceFiles(dir, names)`（内容 sha1 前 16 位）；`PARSER_SOURCES` = `code-parsers.mjs` / `process-docs.mjs` / `store.mjs`。
- `#65-4`：`store.mjs` 导出 `rebuildEdgesOnly(root)`（事务内只跑 `rebuildEdgesInTx`，回执 `{ok, edges, files, ms}`）；新增 `doc-graph/rebuild-cmd.mjs`（`runGraphRebuild`）；`command-table.mjs` 的 `case "graph"` 添 `rebuild` 分发；`bin/thincoder.mjs` 头注与 USAGE 各一行。
- `#65-5`：`store.mjs` 的 `code-cite` 支补断链分支（与 `doc-path` 同判据：含 `/`、不越根、盘上无 ⇒ `state='missing'`）。
- `golden-set.mjs`：第 7 条 `contains` 改指 `[isTestFilePath]`（锁行为不锁符号名）。

**文档同批改动**

- `docs/core/design/REPO-GRAPH.md`：§2 Markdown 条（判据不住解析层）、§3 第 2 步（谓词名 + 内容哈希签名）与第 3 步子条（三族同判据落 missing）、§3 新增第 5 步（`rebuildEdgesOnly` 与 `graph rebuild`，含「不重读源档」的界线）、§6 模块归属新增两档 + W8 约束补段。
- `docs/core/requirements/REPO-GRAPH.md` F3：补「解析器自身改动也自动生效（签名 = 内容哈希）」。
- `docs/core/design/DOC-SYSTEM.md` §3.2：判据单源条补一句图谱面取法，使两处说法不劈叉。

**本批未做 / 如实标明**

- `doc-graph.mjs`（1215 行）与 `store.mjs`（804 行）的拆分本批**未执行**，方案行沿用上一批 §2 机读清单。
- `#46` / `#41` 未动。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.` 本批跑的是两份相关集成档与 golden set，未跑全仓集成。

**评审响应表（第一轮 5 条，逐条核实后处置）**

| # | 评审结论 | 核实（读到什么） | 处置 | 证据 |
|---|---|---|---|---|
| 1 | `code-cite` 断链探针吃已小写化 token，与 `doc-path` 面并不同判据 | 成立：`parseMarkdownDoc` 的 `pathRefs.push({ raw, line })` 保留原文，`extractJsDocCites` 却 `raw.replace(/^\.\//, "").toLowerCase()` | 抽取层改保留原文（去重键仍按忽略大小写）。断链边的 `dst` 因此与 `doc-path` 同形 | 单测用例 4 断言大小写敏感的 `/docs\/design\/Gone\.md/` |
| 2 | 库档存在 ≠ 库可用：schema 失配被 `openGraphDb` 清表后仍报「成功」 | 成立：`openGraphDb` 的版本失配路径 `DELETE FROM files; …` | `runGraphRebuild` 在 `files === 0` 时按失败报（exit 1）并明说「没有可用 raw 面」 | 单测用例 5 |
| 3 | `CHANGELOG_AT_ROOT` 名不副实（正则任意深度，两处设计写「根」） | 成立：`/(?:^|\/)changelog\.md$/i`；旧 `code-parsers.isProcessDocPath` 也是任意深度 | 改名 `CHANGELOG_ANY_DEPTH`；两份设计档措辞改「任意深度 `changelog.md`」。行为不变——按「根」收紧会新增子包更新日志的边，那是另一件事，本批不做 | 设计档 §6 / DOC-SYSTEM §3.2 与常量名逐字对位 |
| 4 | `walkRepoFiles` 里还并列着第二份前缀比较（大小写归一口径不同） | 成立，但我第一版处置过头：改成用文件级谓词剪目录后，过程档目录里的活测试（`isTestFilePath` 留的口子）被整棵剪掉 | 收回：目录剪枝只认 `index.excludePaths` 前缀（新增 `excludedDirPredicate`，与声明面同一套比较、不归一大小写），档过滤仍走完整 `processDocPredicate`；`readExcludePrefixes` 与 `readManifest` 依赖一并删除 | golden `missing` 168 → 162（过冲的实测读数）→ 收回后回到 168；新增单测用例 6 同时锁住三条（活测试入图 / 同目录过程档仍被挡 / `excludePaths` 目录整棵剪） |
| 5 | 行注释支只取第一条 `docs/*.md` 指路 | 成立：`const lm = DOC_CITE_PATH_RE.exec(m[0])` | 改成 `while` 循环，与块注释支同形 | 与用例 4 同档跑通；读代码核对循环体 |

**修完复跑（读数）**

- 单测：6/6 pass（新增用例 5「空 raw 面按失败报」、用例 6「目录剪枝不误伤活测试」）。
- 集成：`doc-anchor-graph` 4/4、`tool-role-fitting` 3/3，fail 0。
- golden set：8/8，`missing 168 条，全部盘上不存在`。

## §6 验证与收口（父代理）

**收口摘要**

`#65` 系列剩下的四件子债一次性收完：判据单源落地（`process-docs.mjs`）+ 九处消费面参数穿透、解析器签名改内容哈希、`rebuildEdgesOnly` 与 `thincoder graph rebuild`、`code-cites` 断链与 `doc-path` 同判据。同轮把 `REPO-GRAPH` 两份档与 `DOC-SYSTEM` §3.2 改到当前真值。

**验收结果**（与 §4 同口径，均为本批跑出的读数）

- 单测：6/6 pass；集成 `doc-anchor-graph` 4/4、`tool-role-fitting` 3/3；golden set 8/8（`missing 168 条，全部盘上不存在`）。
- 命令面三态：库不存在 exit 1 / 库存在 exit 0 / 缺参 exit 1；空 raw 面按失败报（用例 5）。
- 文档检查：`doc_check mode=gate` 对三份改动档 PASS。

**未做 / 留给下一批**

- `doc-graph.mjs`（1217 行）与 `store.mjs`（~810 行）仍越 800 行收口线：拆分方案已在上一批 §2 与 §2 机读清单里写过两轮，本批**未执行**。
- `#46`（集成面缺规划步用例）、`#41`（文档指针 remap）未动。
- 上一批遗留的 `graph gc` 无 UI 走查仍在（属于上一批的挂账，不是本批新开）。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.`

**过程事实**

- 两轮独立评审均按本批改动面发起（`object.target` 点名四件子债），第一轮给出 5 条待修、第二轮五条全判 Fixed；上两批那种「评审读到旧批清单、整轮跑偏」的情形本批未再发生。
- 本会话运行的仍是已安装版：仓库源码已改，但端壳要重装/重启才带上本批行为。
