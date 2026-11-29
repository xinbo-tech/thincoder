# 项目知识图谱（REPO-GRAPH）· 设计

> 需求 = `docs/core/requirements/REPO-GRAPH.md`。
> 联动设计：`AGENT-LOOP.md` §7.3（Planning next moves 主动护栏）、`TOOLS.md`。

## 1. 架构与存储

项目知识图谱采用独立轻量 SQLite WAL 缓存库：`~/.thincoder/graphs/<sha1(normalizeCwd(root))[:16]>.db`（支持 `_setGraphDirForTest` 测试隔离）。不依赖 `PROJECT-MANIFEST.json` 与台账库，普通外部仓库同样开箱即用；若仓内存在 `PROJECT-MANIFEST.json`，则自动尊重其 `index.excludePaths`。

库内六张表：
- `meta(key, value)`：记录 `schema_version`（当前 `5`）、`updated_at`、`parser_sig`（解析器签名）与 `last_prune`（上次清理时刻）；
- `files(path, kind, lang, mtime_ms, size, lines, namespace)`：`kind ∈ {code, test, doc}`；
- `exports(file, symbol)`：全仓源码导出符号表；
- `headings(file, title, level, line)`：Markdown 文档 H1–H4 章节标题索引，供 `repo_graph(context)` 支持中文概念与多词主题检索；
- `raw_refs(file, kind, raw, detail, line)`：静态解析出的**原始引用**，`kind ∈ {code-imp, code-cite, cs-global-using, cs-refs, doc-path, doc-sym}`。`doc-sym` 收 Markdown 反引号里的两类候选：单词形标识符（`planningNextMoves`）与**点分属性路径**（`agent.planningNextMoves` / `agent.planningNextMoves.enabled`）—— 末段是已知文件扩展名的不收（那是档 token，归 `doc-path`）。候选只要形够就落库、**不要求**它在导出表里：配置键与字段路径从来不是导出符号，按导出表过筛等于把它们整类丢掉。它是否成 `doc-symbol` 边另判（见本表末行）。
- `edges(src, dst, kind, detail, line, state, symbol)`：由 `raw_refs` 重建的边表，`kind ∈ {imports, code-cites, doc-covers, doc-cites, doc-symbol}`，`state ∈ {ok, missing}`。两层 `kind` 是不同词表，不可混写。`symbol` 是这条边携带的符号：`imports` 按被引符号各成一行，`detail` 与 `symbol` 同取该符号（副作用导入 `symbol = ''`，`detail` 保留导入原文），`doc-symbol` 的 `detail` / `symbol` 同为符号名，其余边 `symbol` 为空串 —— 「本档的哪个符号被谁用」只查 `symbol` 列；`detail` 保留人类可读原文，不作符号查询面。

## 2. 多语言静态解析（`doc-graph/code-parsers.mjs` & `store.mjs`）

零第三方依赖，纯确定性语法提取：
- **JS/TS**：静态 `import`/`export ... from`、副作用 `import`、动态 `import()`、`require()` 与具名/默认/CJS 导出；在 `store.mjs` 中自动扫描仓内 `package.json`（`name`/`exports`/`main`）与根 `tsconfig.json`/`tsconfig.base.json`/`jsconfig.json`（`baseUrl`/`paths`），解析 monorepo workspace 内部包名（如 `@thincoder/core/...`）与路径别名（如 `@/*`）；
- **Python**：`from ... import`、`import ...` 与顶层 `def`/`async def`/`class`；
- **C# (.NET)**：`namespace`、`using`、`global using`（按项目目录作用域生效，排除 `System.*`/`Microsoft.*`/`Windows.*`）、`public/internal/protected` 类型定义（含 `class`/`struct`/`record`/`interface`/`enum`/`delegate`），并结合代码内引用的 PascalCase 类型标识精准匹配跨命名空间与同命名空间 `.cs` 互引；
- **Go**：`package`、单行与块 `import`（结合 `go.mod` 解析本地模块路径）与首字母大写导出符号；
- **Rust**：`mod foo;`、`use crate::/super::/self::` 与 `pub` 项导出；
- **Markdown**：跳过过程档与围栏代码块，提取文件路径 token 与反引号标识符候选。「哪份档是过程档」不问本档（解析层不碰声明面）：判据在 `doc-graph/process-docs.mjs`，见 §6。

## 3. 自动懒增量同步（`doc-graph/store.mjs`）

每次查询入口先执行 `syncGraph(root, { maxColdFiles })`（`schema_version = 5`）：
1. 被动护栏传入 `maxColdFiles = 2500`：若尚未存在缓存库且仓内文件超过阈值则直接跳过冷建图不阻塞写/规划路径；显式调 `repo_graph` 始终全量建图，建库后所有被动护栏自动走增量热查。打开库时先补结构：若 `edges` 缺 `symbol` 列（`schema 4` 及以前的旧库），先 `ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''`，**再**建 `idx_edges_symbol`（索引先建会因缺列直接抛错）；补列后版本失配路径清空各行，由全量重建填回，不做行级迁移。
2. 遍历工作树（跳过构建产物与依赖树；目录剪枝只认 `index.excludePaths` 前缀 —— `excludedDirPredicate`，因为过程档目录里可以有要入图的活测试，整棵剪掉会静默丢节点；档过滤走完整过程档判据 `processDocPredicate(root)`（`doc-graph/process-docs.mjs`，= `declaration.isExcludedRelPath` ∪ 任意深度 `batches/` 段 ∪ 任意深度 `changelog.md`），活测试仍入图），对受支持扩展文件采集 `(mtimeMs, size)`，与 `files` 表比对无变更即直接返回；传 `forceRebuild: true` 时跳过这道短路，全档重抽（`doc-graph.mjs` 与 `agent-tools/doc-graph.mjs` 的查询入口都不传，平常路径行为不变）；解析器签名 `parser_sig` 一并比对，签名变了即按全量重抽走一次并覆写签名 —— 签名 = `hashSourceFiles` 对 `store.mjs` 的 `PARSER_SOURCES` 所列各档（覆盖解析、扫档、落边三个面的全部实现档）**内容** sha1 前 16 位 —— 档名清单只住那个常量，文档不另抄一份。拆出子档时漏登一档，就等于改了判据却复用旧图。常驻回归面 = `test/integration/doc-anchor-graph.test.mjs` 的 43-7（同尺寸同 `mtime` 改写内容 ⇒ 摘要必变）。它锁的是摘要判据本身，**不**锁接线：`PARSER_SOURCES` 列哪几档、`parserSignature` 调哪份摘要，靠本节文本，改那边时人工核。早先用 `(mtime_ms, size)` 摘要：同尺寸同 `mtime` 的改写（复制保时、构建还原）判不出变化，判据改了什么档入图也看不见；
3. 若有变更，仅重读并重解析变更文件，随后在同一事务内基于 `files + exports + raw_refs` 重算 `edges`：
   - 档从盘上消失时，其 `files` / `exports` / `raw_refs` / `headings` 行在同一次增量里一起删掉，随后在同一事务内重算 `edges` —— 引用它的边随源档一起消失，不留悬空边（需求验收 3「删除后自动反映」靠这一条，不由查询面补偿）；
   - `doc-symbol` 仅在符号命中全仓非测试源码导出表且定义数 `<= 3` 时落边，彻底过滤泛词噪音；
   - `doc-path` / `doc-cites` / `code-cites` 面带目录分隔符但**盘上真不存在**的引用才落 `state = 'missing'`，供 `refs` 断链反查；盘上存在但被过程档或扩展名挡在图外的档不算断链，越根 `dst` 也不落；示意路径（含 `...`）在抽取层就过滤。代码头注与文档路径用的是同一判据，不因为「头注排版写错」而放过一条应当报出来的断链。
4. 每次成功同步后按 `PRUNE_INTERVAL_MS`（7 天）最多跑一次保守清理：删掉 `staleAfterMs`（30 天）未被用过的**其他项目**图库（`keepKeys` 永远含当前项目，绝不删正在用的库），不做 `VACUUM`；需要压实走显式 `graphGc({ vacuum: true, apply: true })`，用户面入口 = `thincoder graph gc [--dry-run|--confirm] [--vacuum] [--stale-days <N>] [--keep <key>] [--dir <path>]`（缺省只报告，`--confirm` 才落盘；`--vacuum` 只在 `--confirm` 下执行）。自动路径永不压实，所以「把正在用的库压回去」必须有独立入口，否则唯一办法是改代码。`VACUUM` 不挂在查询路径上的理由：它是写操作，被未结事务或他连接写锁阻塞即失败，且需约两倍原库大小的空闲磁盘。
5. 边表可独立重算而不重抽源档（「边语义改了」与「源档改了」是两件事）：`store.rebuildEdgesOnly(root)` 在同一事务里只跑 `rebuildEdgesInTx`（`DELETE FROM edges` + 从**已落库的** `files` / `exports` / `raw_refs` 重算），用户面入口 = `thincoder graph rebuild [--root <dir>]`（缺省按 cwd 判根，判不出就不猜）。界线写清：它不重读源档 —— 源档改过（新增或删掉一条头注）仍要让一次查询触发 `syncGraph` 重新解析；库不存在时命令直接报错，不凭空建一个空库。

## 4. 统一工具 `repo_graph` 与六动作（`doc-graph.mjs` & `doc-graph/outline.mjs` & `agent-tools/doc-graph.mjs`）

原 `doc_graph`、`peek`、`repo_outline` 三工具统一收敛为单工具 **`repo_graph`**（`readonly: true`，`repoGraphTool` 与 `repoGraphReadTool` 同体六动作，`docGraphTool`/`docGraphReadTool` 保留为代码层导出别名；原 `peek` 与 `repo_outline` 从 CLI 与 VSC 内置工具表退场，会话启动大纲 `sessionOutlineOf` 同步切换为 `queryOverview(..., { compact: true })`）。

`target` 默认当前会话 cwd，`query` 接受自然路径/文件名/导出符号/文档候选词/章节标题。**文档候选词**（反引号里的标识符与点分属性路径）按 `.` 分段边界查 `raw_refs.kind='doc-sym'` —— 配置键（`planningNextMoves`）与字段路径（`agent.planningNextMoves.enabled`）走的就是这一面；它答的是「哪份文档在谈这个词」，命中时回执自报 `> 命中文档候选词：…`，不被读成「符号定义在这里」。

`target` 的判根单源 = `resolveQueryRoot`：子目录入参沿祖先链上溯到最近带项目标记（`PROJECT-MANIFEST.json` / `.git`）的目录；目标不存在则报错不回退会话锚；祖先链与直接子目录都没有项目标记时以入参目录自身为根（需求验收 1「无 `PROJECT-MANIFEST.json` 直接查询」依赖这一态）。

判根只对**显式**传入的 `target` 生效：未显式传时先让「`query` 落在子仓内具体档 ⇒ 落到该子仓根」的既有能力先跑，落不到再判根。多项目父工作区只放行 `overview`（列子仓清单，需求 F4），其余四动作拒并列出候选子仓——绝不跨仓建一张图。

`paths`/`glob`/`maxFiles`/`includeProcessDocs` 服务 `outline`：

| action | 作用 |
|---|---|
| `context` | 返回目标的「动笔前必读上下文包」：① 所属需求与设计档（排除过程档与 `test/**/*.md` 测试追踪矩阵，按模块名同源亲和加权 + 对纯单符号命中的超大综合档（>600 行）降权，自动配对同主题 `requirements ↔ design`；1 跳 `doc-cites` 仅作参考引用排在末尾、绝不反超直接归属档也不进入强制 `readingPack`）、② 1–2 跳上游调用方（含跨包调用，按业务源码 > `scripts/` > `bench/`/`examples/` 排序沉底辅助脚本）、③ 同上游编排的同级兄弟模块、④ 直接下游依赖、⑤ 1–2 跳关联测试（直接不足 6 档时补 1 跳上游测试），全部带精确行数；命中多个同名候选时按 `源码 > 设计 > 需求 > 标准/其他文档 > 测试` 自动展开第 1 候选并在首段附其他候选提示（零往返拒绝）；并把直接归属必读集合写入 `agent._graphReadingPack`；列表超出列示上限时明示剩余条数（尾行形如「…（<段> 尚有 N 条未列出，共 M 条）」，不静默截断 |
| `impact` | 反向 BFS（`depth` 1–4，默认 2）列出受影响源码、受影响权威文档与关联测试（同享多候选自动优先展开）；列表超出列示上限时明示剩余条数（尾行形如「…（受影响<类>尚有 N 条未列出，共 M 条）」，不静默截断 |
| `overview` | 返回语言/类型统计、Top-12 Hub 源码、目录级依赖与入口文件（`compact: true` 供 `setup-reminders.mjs` 会话启动大纲注入；多项目父工作区下自动输出子仓清单而非空白） |
| `outline` | 批量扫描多份 Markdown 文档目录树（默认 `maxFiles = 80`，上限 `120`；按批大小自动调节密度：≤5 档出 H1–H4 + 导语 + 表头，6–15 档出 H1–H2，>15 档自动切紧凑 H1–H2 目录模式防撑爆上下文，并支持 `depth` 1–4 显式覆盖）；传 `paths`/`glob` + `query` 时按标题关键词抽取对应 Markdown 章节正文；对代码文件仅输出顶层导出与声明签名目录（不切源码函数体，引导用 `read` 整档读入）。遵循过程层默认排除（`includeProcessDocs` 默认 `false`）与层标识 |
| `refs` | 返回单档的全部入边与出边，每条边带出它携带的符号（`[<symbol>]`，无符号边退回 `detail`），并含 `missing` 断链与行号（同享多候选自动优先展开）；列表超出列示上限时明示剩余条数（形如「…（入边尚有 N 条未列出，共 M 条）」），不静默截断 |
| `symbol` | 按导出符号收一次账：定义档（`exports.symbol`）+ 谁在用它（`edges.symbol`，按边 kind 分组 —— 源码导入 / 文档提及 / 其他边），只认精确符号名。查不到时给子串候选并明示「不是同一符号」，不把近似名当成命中交付（近似名是另一个符号，拿它回答等于把拼写错误说成答案） |

## 5. 全链路主动护栏联动（含多项目父工作区自动落子仓）

针对工作区锚为多项目父目录（如 `D:\teamcode` 下挂多个子仓）的场景，`doc-graph.mjs` 提供 `resolveProjectRootForFile`（按目标文件路径向上找最近 `.git` 或 `PROJECT-MANIFEST.json`）与 `discoverSubProjects`（探测直接子仓），让以下两条护栏与显式工具调用在多仓工作区中同样精确落到子仓建图与检索：

1. **Planning next moves（`agent/planning-step.mjs`）**：
   - Turn 0（`trigger === "start"`）：调 `getTurnZeroGraphPack(cwd, input, fullReadFiles)` 从用户输入提取路径/符号候选预热图谱（多仓父工作区自动匹配输入点名的子仓或前 3 个子仓）；
   - Turn > 0：按主目标锚点优先（`primaryTargetFiles`：已编辑或 `repo_graph` 显式查过的源码，再拼 `touchedCodeFiles`，取前 3 档而非末尾 3 档），调 `getMissingReadingPack` 按各文件所属子仓根分组核对未整档 `read` 的直接归属需求/设计档、目标源码、直接上游与同级模块，并统一折回工作区相对路径；
   - **防滚雪球 BFS 与收敛边界**：护栏曾建议顺带补读的上游/同级路径记入 `guardSuggestedPaths`，模型补读后只入 `fullReadFiles` 消警、绝不反向塞进 `touchedCodeFiles` 触发多跳扩散；同一未读路径最多点名提醒 2 次（`MAX_GRAPH_REMIND_PER_PATH = 2`）；已改码（`mutatedCodeFiles`）或进入 `advisor` 评审消化阶段后停止催读同级兄弟模块；跨轮/异步消化轮同步从会话级 `agent._graphFullReadFiles` 继承已读文档与源码状态，避免返工修补时误报「未核原有文档即改源码」；
   - 规划注回执行轮（`pushInject`）时，若规划摘要未包含未读关键路径，自动直透一行 `[图谱未读必读清单：…]`，防止总结转述丢失精度。
2. **工具边界一次性软提示（`agent/dispatch-run.mjs`）**：
   - `read` 整档成功时记入会话级 `agent._graphFullReadFiles`；
   - `FILE_MUTATORS` 改写源码成功时调 `getEditGraphNote`，自动落到被改源码所属子仓根，对尚未整档 `read` 的直接关联需求/设计档与 1 跳上游附 2–4 行 `[repo_graph 提醒]` 并按 `agent._graphNotedPaths` 会话内去重，零额外模型轮次覆盖主代理、所有子代理（`eng-coder`/`coder`）、`tiny` 与短任务。

## 6. 实现归属与静态闭包边界

- `thincoder-core/doc-graph/code-parsers.mjs`：多语言静态解析纯函数（零 fs/sqlite）。
- `thincoder-core/doc-graph/process-docs.mjs`：过程档判据单源 —— `isProcessDocInRepo(rel, decl, root)` 与 `processDocPredicate(root)`；消费面 = `doc-graph.mjs` 的五个查询入口（各自动态取谓词）与 `walk.mjs` 的 `walkRepoFiles`（档过滤）—— `store.mjs` 不再直接吃它（扫档已搬到 `walk.mjs`）；`code-parsers` 里那份正则版 `isProcessDocPath` 已删除，免得同一件事有两个实现。判据 = `declaration.isExcludedRelPath` ∪ 任意深度 `batches/` 段 ∪ 任意深度 `changelog.md`；后两族留在声明面之外，因为 `docRoot.batches` 只声明一个根，而旧正则覆盖任意深度。同档另出 `excludedDirPredicate(root)`：目录剪枝只认 `index.excludePaths` 前缀，**不**用文件级判据 —— 过程档目录里可以有要入图的活测试（文件级判据对它留了 `!isTestFilePath` 的口子），整棵剪会把它静默丢出图。
- `thincoder-core/doc-graph/rebuild-cmd.mjs`：`thincoder graph rebuild [--root <dir>]` 命令面（只从已落库的 raw 面重算边表，判根与库存在性都先判后做）。
- `thincoder-core/doc-graph/outline.mjs`：批量文档章节树、按标题抽节与源码顶层签名目录（纯本地、零 sqlite）。
- `thincoder-core/doc-graph.mjs`：查询入口门面 —— 六动作、`getMissingReadingPack` / `getTurnZeroGraphPack` / `getEditGraphNote` 三个护栏接口、`extractGraphQueryCandidates`；实现按职责分居四个子档（见下），主档不再装自家实现。
- `thincoder-core/doc-graph/roots.mjs`：查哪棵树 —— `resolveProjectRootForFile` / `discoverSubProjects` / `resolveQueryRoot`（零 sqlite，只读 `node:fs`/`node:path`）。单独一档的理由：`advisor/run.mjs` 与 `gc-cmd.mjs` 等消费方经门面 `doc-graph.mjs` 取这三个判定，而门面的静态闭包因此包含四个子档；四个子档全部不碰 `node:sqlite`，闭包才不会把库面拖进端壳（W8 契约②）。
- `thincoder-core/doc-graph/target-resolve.mjs`：六级目标解析（精确路径 / 路径后缀 / 导出符号 / 路径与符号子串 / 文档候选词 / 章节标题与多词 token）与候选确定性排序（过程档垫底）、`isNonAuthDocPath`。第 5 级之所以存在：配置键与字段路径既不是导出符号也不是章节标题，前四级对它们必然落空。
- `thincoder-core/doc-graph/context-pack.mjs`：必读包拼装（源码向 + 文档向）、`expandPairedAuthoritativeDocs`、模块同源亲和；不 import 任何带 `node:sqlite` 的档。
- `thincoder-core/doc-graph/format.mjs`：`fmtItem` / `truncNote` / `edgeLabel` 与候选提示行 —— 「列表截断必须显式报数」这条口径的唯一位置。
- `thincoder-core/doc-graph/schema.mjs`：库结构（六表 + 迁移顺序：先补 `symbol` 列再建索引）、版本失配清表、图库路径与 `openGraphDb`；测试隔离开关与生产路径共用同一份 `graphDir` 状态。
- `thincoder-core/doc-graph/walk.mjs`：哪些档入图 —— `walkRepoFiles`（目录剪枝 `excludedDirPredicate` + 档过滤 `processDocPredicate`，两把谓词分家的理由在该档注释里）与 `countLines`。
- `thincoder-core/doc-graph/resolvers.mjs`：一条 raw 引用落到仓内真实路径 —— 五语言解析（JS/TS 含 monorepo 与 tsconfig paths、Python / Go / Rust）、`buildFileLookup`、`resolveDocPath`；全是纯函数，不碰库、不落边。
- `thincoder-core/doc-graph/edges.mjs`：`rebuildEdgesInTx` —— 从 `files` / `exports` / `raw_refs` 重算 `edges`（符号级 imports、`code-cites`、`doc-covers` / `doc-cites` / `doc-symbol`、C# 命名空间互引）；事务由调用方持有。
- `thincoder-core/doc-graph/store.mjs`：同步门面对外只剩「什么时候重算」—— `syncGraph`、`rebuildEdgesOnly`、解析器内容签名（`hashSourceFiles`）、图库保守清理的触发时机；并把 `schema.mjs` 的六个符号（`openGraphDb` / `graphDbPath` / `graphKey` / `graphDirPath` / `_setGraphDirForTest` / `_resetGraphDirForTest`）原样再导出，既有消费者一行不改。`GRAPH_SCHEMA_VERSION` 不转口：要它能直接引 `schema.mjs`。
- `thincoder-core/doc-graph/gc.mjs` 与 `doc-graph/gc-cmd.mjs`：图库缓存的保守清理与可选 `VACUUM`（判据单源，不被查询路径阻塞），以及 `thincoder graph gc` 命令面（缺省只报告，`--confirm` 才落盘）。
- `thincoder-core/doc-graph/golden-set.mjs`：图谱关系回归面 —— 判行为（关系在不在、不变量成立否），不判规模。
- `thincoder-core/agent-tools/doc-graph.mjs`：统一工具 `repo_graph` 入口与 `agent._graphReadingPack` 登记。
- `thincoder-core/doc-graph/anchors.mjs` 等旧文档锚点模块继续服务 `doc_check` 与 `prompt-refs-check.mjs`，保持独立不动。

`node:sqlite` 消费严格遵守 W8 契约②：`agent-tools/doc-graph.mjs`、`doc-graph.mjs`、`agent/planning-step.mjs` 均通过动态 `import` 进入 `doc-graph/store.mjs`，端壳静态闭包零命中 `node:sqlite`。拆分后本档静态只引 `roots.mjs` / `target-resolve.mjs` / `context-pack.mjs` / `format.mjs` 四个子档，它们的静态闭包都不达 `node:sqlite`。这条性质有常驻回归面：同一档的 43-6 跟静态闭包跑一遍断言，并用 `store.mjs` 作为正对照（从它出发必须命中 `node:sqlite`）证明探针真能看到，而不是永远空；另用一对夹具档锁住两种静态写法（具名 `from` / 纯副作用 `import "./x.mjs"`）都能被看见。`doc-graph/process-docs.mjs` 同受这条约束：它静态引 `declaration.mjs`，而那条链经 `memory/file-walk.mjs` 达 `memory/schema.mjs`（`node:sqlite`），所以 `doc-graph.mjs` 只能在各查询入口用动态 `import` 取谓词、沿调用链传参，不静态引它。谓词不设模块级缓存：并发查询不同 root 时共享一份缓存会串味。
