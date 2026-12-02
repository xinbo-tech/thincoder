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
- `raw_refs(file, kind, raw, detail, line)`：静态解析出的**原始引用**，`kind ∈ {code-imp, code-cite, cs-global-using, cs-refs, doc-path, doc-sym, sql-table, sql-view}`。`sql-table` / `sql-view` 是 SQL 专有的**声明面**（`CREATE TABLE` / `CREATE VIEW` 声明的名字与声明它的档，`line = 0`，`detail` 为空）：裸名引用（`FROM t` / `CALL p`）没有 schema 可判，靠这两行把名字映回定义档，而不靠文件名猜（`bms_v2/tables/sys/chart/sys_chart_of_account.sql` 是视图、不是表）。`doc-sym` 收 Markdown 反引号里的两类候选：单词形标识符（`planningNextMoves`）与**点分属性路径**（`agent.planningNextMoves` / `agent.planningNextMoves.enabled`）—— 末段是已知文件扩展名的不收（那是档 token，归 `doc-path`）。候选只要形够就落库、**不要求**它在导出表里：配置键与字段路径从来不是导出符号，按导出表过筛等于把它们整类丢掉。它是否成 `doc-symbol` 边另判（见本表末行）。
- `edges(src, dst, kind, detail, line, state, symbol)`：由 `raw_refs` 重建的边表，`kind ∈ {imports, code-cites, doc-covers, doc-cites, doc-symbol}`，`state ∈ {ok, missing}`。两层 `kind` 是不同词表，不可混写。`symbol` 是这条边携带的符号：`imports` 按被引符号各成一行，`detail` 与 `symbol` 同取该符号（副作用导入 `symbol = ''`，`detail` 保留导入原文），`doc-symbol` 的 `detail` / `symbol` 同为符号名，其余边 `symbol` 为空串 —— 「本档的哪个符号被谁用」只查 `symbol` 列；`detail` 保留人类可读原文，不作符号查询面。

## 2. 多语言静态解析（`doc-graph/code-parsers.mjs` & `resolvers.mjs`）

零第三方依赖，纯确定性语法提取：
- **JS/TS**：静态 `import`/`export ... from`、副作用 `import`、动态 `import()`、`require()` 与具名/默认/CJS 导出；monorepo 解析（自动扫描仓内 `package.json`（`name`/`exports`/`main`）与根 `tsconfig.json`/`tsconfig.base.json`/`jsconfig.json`（`baseUrl`/`paths`），解析 monorepo workspace 内部包名（如 `@thincoder/core/...`）与路径别名（如 `@/*`））归 `resolvers.mjs` 的 `buildJsResolver`（由 `edges.mjs` 的 `rebuildEdgesInTx` 调用；`store.mjs` 只派发 `parseCodeFile`，2026-11-30 归属收正——原先误记在 store.mjs 名下）；
- **Python**：`from ... import`、`import ...` 与顶层 `def`/`async def`/`class`；
- **C# (.NET)**：`namespace`、`using`、`global using`（按项目目录作用域生效，排除 `System.*`/`Microsoft.*`/`Windows.*`）、`public/internal/protected` 类型定义（含 `class`/`struct`/`record`/`interface`/`enum`/`delegate`），并结合代码内引用的 PascalCase 类型标识精准匹配跨命名空间与同命名空间 `.cs` 互引；
- **Go**：`package`、单行与块 `import`（结合 `go.mod` 解析本地模块路径）与首字母大写导出符号；
- **Rust**：`mod foo;`、`use crate::/super::/self::` 与 `pub` 项导出；
- **SQL（MySQL / T-SQL / PostgreSQL 共性子集）**：`.sql` 由统一扩展名表准入。`CREATE PROCEDURE/FUNCTION/TRIGGER/VIEW/EVENT` 的 schema 成为文件 `namespace`，对象名进入导出表；`CREATE TABLE` 与 `CREATE VIEW` 声明的名字另记成 `sql-table` / `sql-view` 原始行、不进导出表（表与视图是 `FROM` 的两个合法目标，可执行对象不是）。引用抓两种形态：**两段式** `schema.object`（`CALL` / `EXEC[UTE]` / `FROM` / `JOIN` / `INTO` / `UPDATE` / `REFERENCES` / `TRUNCATE` 之后）与**裸名**（同一批关键字，但裸名面的 `INTO` 只接 `INSERT INTO` / `REPLACE INTO` —— `SELECT … INTO var` 的 `var` 是变量，拿它当表名会给每个过程造一条不存在的引用；表名面还跳过紧跟 `(` 的名字，那是表函数调用 `FROM JSON_TABLE(...)` 而不是表，而 `INSERT INTO t (col, …)` 的列清单同样紧跟表名，所以这条不适用于 `INSERT` / `REPLACE`）；两种都支持裸标识符、反引号、双引号与 T-SQL 方括号；`--`、`#`、`/* */` 注释被等量去字且保留行号，字符串不当作注释。`edges.mjs` 分两条口径落边：两段式先按 schema 限定候选，再以可执行对象导出符号或表文件名命中，同表名的不同 schema 不互连；裸名没有 schema，而 MySQL 里裸名指的就是**同一个库**，仓里的「库」= 路径首段（`bms/procedures/…` → `bms`），候选只在该目录内找 —— 可执行对象与表是两个命名空间（`bms` 库里 `sns_post` 既是函数又是表），所以 `CALL` 只查导出表、`FROM` 只查 `sql-table`/`sql-view` 声明，两边不互相顶替；仓根档没有库目录、判不了库就不落边，仓外 schema 同样不猜。**同一库（schema）里两个档定义同一个对象时，引用同时落到两个档上** —— SQL 引用只带名字、不带路径，无从判定该落哪个，两个档都是真实定义（真仓 `bms_v2/tables/case/case_logbook_status.sql` 与 `bms_v2/tables/case/logbook/case_logbook_status.sql` 都 `CREATE TABLE \`bms_v2\`.\`case_logbook_status\``，两份各有 43 个导入方）。代价是同一条引用产生两条边：**按档读（`ls` 文件行 / `glob` 行注记 / `tree` 的 hub）各自正确，按目录求和时这些重复定义会被计两次**；同源的第二个代价是**跨过程共享的临时表**（`CREATE TEMPORARY TABLE temp_filtered_data` 由 A 建、B 读）会落成 B → A 的 `imports` 边 —— 这是真实耦合，代价只是它在目录读数上表现为「一个过程被另一个过程 import」；
- **Markdown**：跳过过程档与围栏代码块，提取文件路径 token 与反引号标识符候选。「哪份档是过程档」不问本档（解析层不碰声明面）：判据在 `doc-graph/process-docs.mjs`，见 §6。

## 3. 自动懒增量同步（`doc-graph/store.mjs`）

每次外部查询操作先经 `syncGraph(root, { maxColdFiles })` 完成涉及根的 freshness check（`schema_version = 5`）；同一内部操作后续的重复查询可复用当次 lease，不另扫：
1. 被动护栏传入 `maxColdFiles = 2500`：若尚未存在缓存库且仓内文件超过阈值则直接跳过冷建图不阻塞写/规划路径；显式调 `repo_graph` 始终全量建图，建库后所有被动护栏自动走增量热查。打开库时先补结构：若 `edges` 缺 `symbol` 列（`schema 4` 及以前的旧库），先 `ALTER TABLE edges ADD COLUMN symbol TEXT NOT NULL DEFAULT ''`，**再**建 `idx_edges_symbol`（索引先建会因缺列直接抛错）；补列后版本失配路径清空各行，由全量重建填回，不做行级迁移。
2. 遍历工作树（跳过构建产物与依赖树；目录剪枝只认 `index.excludePaths` 前缀 —— `excludedDirPredicate`，因为过程档目录里可以有要入图的活测试，整棵剪掉会静默丢节点；档过滤走完整过程档判据 `processDocPredicate(root)`（`doc-graph/process-docs.mjs`，= `declaration.isExcludedRelPath` ∪ 任意深度 `batches/` 段 ∪ 任意深度 `changelog.md`），活测试仍入图），对受支持扩展文件采集 `(mtimeMs, size)`，与 `files` 表比对无变更即直接返回；传 `forceRebuild: true` 时跳过这道短路，全档重抽（`doc-graph.mjs` 与 `agent-tools/doc-graph.mjs` 的查询入口都不传，平常路径行为不变）；解析器签名 `parser_sig` 一并比对，签名变了即按全量重抽走一次并覆写签名 —— 签名 = `hashSourceFiles` 对 `store.mjs` 的 `PARSER_SOURCES` 所列各档（覆盖解析、扫档、落边三个面的全部实现档）**内容** sha1 前 16 位 —— 档名清单只住那个常量，文档不另抄一份。拆出子档时漏登一档，就等于改了判据却复用旧图。常驻回归面 = `test/integration/doc-anchor-graph.test.mjs` 的 43-7（同尺寸同 `mtime` 改写内容 ⇒ 摘要必变）。它锁的是摘要判据本身，**不**锁接线：`PARSER_SOURCES` 列哪几档、`parserSignature` 调哪份摘要，靠本节文本，改那边时人工核。早先用 `(mtime_ms, size)` 摘要：同尺寸同 `mtime` 的改写（复制保时、构建还原）判不出变化，判据改了什么档入图也看不见；
3. 若有变更，仅重读并重解析变更文件，随后在同一事务内基于 `files + exports + raw_refs` 重算 `edges`：
   - 档从盘上消失时，其 `files` / `exports` / `raw_refs` / `headings` 行在同一次增量里一起删掉，随后在同一事务内重算 `edges` —— 引用它的边随源档一起消失，不留悬空边（需求验收 3「删除后自动反映」靠这一条，不由查询面补偿）；
   - `doc-symbol` 仅在符号命中全仓非测试源码导出表且定义数 `<= 3` 时落边，彻底过滤泛词噪音；
   - `doc-path` / `doc-cites` / `code-cites` 面带目录分隔符但**盘上真不存在**的引用才落 `state = 'missing'`，供 `refs` 断链反查；盘上存在但被过程档或扩展名挡在图外的档不算断链，越根 `dst` 也不落；示意路径（含 `...`）在抽取层就过滤。代码头注与文档路径用的是同一判据，不因为「头注排版写错」而放过一条应当报出来的断链。
4. 每次成功同步后按 `PRUNE_INTERVAL_MS`（7 天）最多跑一次保守清理：删掉 `staleAfterMs`（30 天）未被用过的**其他项目**图库（`keepKeys` 永远含当前项目，绝不删正在用的库），不做 `VACUUM`；需要压实走显式 `graphGc({ vacuum: true, apply: true })`，用户面入口 = `thincoder graph gc [--dry-run|--confirm] [--vacuum] [--stale-days <N>] [--keep <key>] [--dir <path>]`（缺省只报告，`--confirm` 才落盘；`--vacuum` 只在 `--confirm` 下执行）。自动路径永不压实，所以「把正在用的库压回去」必须有独立入口，否则唯一办法是改代码。`VACUUM` 不挂在查询路径上的理由：它是写操作，被未结事务或他连接写锁阻塞即失败，且需约两倍原库大小的空闲磁盘。
5. 边表可独立重算而不重抽源档（「边语义改了」与「源档改了」是两件事）：`store.rebuildEdgesOnly(root)` 在同一事务里只跑 `rebuildEdgesInTx`（`DELETE FROM edges` + 从**已落库的** `files` / `exports` / `raw_refs` 重算），用户面入口 = `thincoder graph rebuild [--root <dir>]`（缺省按 cwd 判根，判不出就不猜）。界线写清：它不重读源档 —— 源档改过（新增或删掉一条头注）仍要让一次查询触发 `syncGraph` 重新解析；库不存在时命令直接报错，不凭空建一个空库。

**操作内同步 lease**：`createGraphLease()` 以规范化项目根为键保存当次 `syncGraph` 返回的 db / 冷仓状态；当前接线为 `queryContextPack` → `getMissingReadingPack` → `getTurnZeroGraphPack` 内部链。Turn 0 候选预热与其后的必读包查询共用同一 lease，多目标同根只同步一次；外层入口在 `finally` 统一关闭所有根，收到外部 lease 的内层函数不得提前关库。同步抛错不写入 lease，不同根互不共享；lease 随该次操作销毁，不进入模块级或会话级状态，不使用 TTL、跨调用完成结果或在飞 Promise 合并。普通 `repo_graph` 各动作仍在每次外部调用独立同步；后续若复用连接或预编译语句，也不得跳过这次 freshness check。

## 4. 统一工具 `repo_graph` 与六动作（`doc-graph.mjs` & `doc-graph/outline.mjs` & `agent-tools/doc-graph.mjs`）

原 `doc_graph`、`peek`、`repo_outline` 三工具统一收敛为单工具 **`repo_graph`**（`readonly: true`，`repoGraphTool` 与 `repoGraphReadTool` 同体六动作，`docGraphTool`/`docGraphReadTool` 保留为代码层导出别名；原 `peek` 与 `repo_outline` 从 CLI 与 VSC 内置工具表退场，会话启动大纲 `sessionOutlineOf` 同步切换为 `queryOverview(..., { compact: true })`）。

`target` 默认当前会话 cwd，`query` 接受自然路径/文件名/导出符号/文档候选词/章节标题。**文档候选词**（反引号里的标识符与点分属性路径）按 `.` 分段边界查 `raw_refs.kind='doc-sym'` —— 配置键（`planningNextMoves`）与字段路径（`agent.planningNextMoves.enabled`）走的就是这一面；它答的是「哪份文档在谈这个词」，命中时回执自报 `> 命中文档候选词：…`，不被读成「符号定义在这里」。

**多候选拒绝自动展开（2026-11-30 改进点 1，需求 F4 契约修订）**：2–4 级解析（路径后缀/精确导出符号/子串）命中多候选时，`resolveTargetInDb` 返回 `kind = 'ambiguous'` + 确定性排序的候选清单，不再自动展开第 1 候选；`context` / `impact` / `refs` 三入口共用 `ambiguousText` 拒绝并列出候选，并附一行「重查示例」（按排序第 1 的候选，明示不是替调用方选）——只给「请传精确路径」而不给可复制的调用，模型会直接换工具（2026-11-30 隔壁会话实测）。取舍：自动挑错候选会产出看似完整、实际查错对象的影响面/必读包（如 `existence.mjs` 同时命中 doc-check 与 chat-compact），比多一轮精确重查贵得多；单候选仍直接命中；5/6 级是模糊检索面，保持自动展开最优先候选（Turn 0 预热只采纳 exact/suffix/symbol 的单候选命中，不受影响）。

`target` 的判根单源 = `resolveQueryRoot`：子目录入参沿祖先链上溯到最近带项目标记（`PROJECT-MANIFEST.json` / `.git`）的目录；目标不存在则报错不回退会话锚；祖先链与直接子目录都没有项目标记时以入参目录自身为根（需求验收 1「无 `PROJECT-MANIFEST.json` 直接查询」依赖这一态）。

判根只对**显式**传入的 `target` 生效：未显式传时先让「`query` 落在子仓内具体档 ⇒ 落到该子仓根」的既有能力先跑，落不到再判根。多项目父工作区下 `overview` 仍只列子仓清单（需求 F4）；`context`/`impact`/`outline`/`refs`/`symbol` 不再整体拒，而是**逐子仓扇出**：不设子仓数上限，逐仓各查一次（各自 `syncGraph` 建图、互不混边），结果按 `### 子仓 <名>` 分组并列，空仓（各动作未命中文案；`outline` 的路径形 `query` 在该仓不存在）过滤、全空仓回一行汇总（候选清单按仓名超量截断）、单仓查询失败不中断其余仓；输出因空仓过滤自限量；逐仓 `syncGraph` 懒增量，未缓存超大仓照常全量冷建图（用户拍板接受首次建图成本，不启 `skippedCold`）。扇出时 `context` 不登记 `agent._graphReadingPack`（多仓归属不一，避免误导护栏）。显式 `target` 指向父工作区同样扇出（2026-11-30 用户裁定取消该拒绝）——扇出各仓独立建图，绝不跨仓建一张图。

**`outline` 的相对基准（2026-12-03 补，需求验收 7）**

扇出时 `paths` / `glob` / 路径形 `query` 在每个子仓内按**该子仓根**解析：`doc-graph/outline.mjs` 的 `resolvePathInRoot` 与 `walkFiles(absRoot)` 都以传入的 `root` 为基准。其余五个动作有「`query` 落在子仓内具体档 ⇒ 落到该子仓根并把 `q` 改写成子仓相对」的落仓重基，`outline` 分支原无这一段。

后果：从会话锚写的 `<子仓>/docs/...` 在每仓内被解析成 `<子仓>/<子仓>/docs/...`，逐仓落空 —— 而 `read` / `grep` / `ls` / `doc_search` 都认锚基准。

修法落在**扇出侧**，不写进 `outline.mjs`：它只看见一个根，看不见锚，子仓名只有扇出那一层知道。相对形的**首段恰好等于该子仓名**时，为该子仓剥掉那一段，其余原样下传。

- 自选择：同一次调用里只有名字对上的那个仓会命中，其余仓照常落空被空仓过滤，不需额外判据。
- 首段不点名子仓的相对形（如 `docs/**`）不改写 —— 那是既有的「逐子仓各扫自己那份」用法，本次不动。
- 只在扇出路径上发生：显式 `target` 或非父工作区的单仓调用仍按该仓根解析（那时仓相对是唯一可预期的基准）。

残差（不掩盖）：子仓恰好以 `docs` 这类通用目录名为仓名时，`docs/**` 会被它剥掉。罕见且可预期，不改判据；出路是 `target` 点名。

重基不改下段口径：三条参数行可以只写「按 `target`（缺省 = 会话 cwd）解析」这一参数语义事实，它与实际行为一致、不涉及扇出机制，故下段「模型可见面只声明高效率」不变。

**`outline` 的根包含判据（2026-12-03 补，需求验收 2）**

`addFile` 只收 `absRoot` 之下的档：绝对形、`../` 逃逸形与指向根外的目录目标一律收不进 `targets`。判据住这一层，因为只有它同时看得见「解析后的绝对路径」与「根」。

- 单仓自洽：`paths: ["../sibling/docs"]` 不再把兄弟仓的档报成本仓内容，显示形也就永不出现 `../`。
- 扇出随之正确：同一个绝对档只有**包含它的那个子仓**收得进，其余子仓自然空仓过滤 —— 于是扇出侧不必再判归属，一条判据同时管住单仓与多仓。
- 绝对 `glob` 明确拒绝：glob 匹配的是 `walkFiles(absRoot)` 产出的根内 rel 路径，绝对模式永远匹配不上，旧行为只回「未匹配到任何文件」—— 把「你用错了」说成「没有」。现在抛可读错误并指向 `paths`。

**模型可见面只声明「高效率」，不展开扇出机制（2026-11-30 用户裁定，需求验收 8）**

- 扇出是**行为**（上段），不是模型需要知道的**机制**——把「逐子仓扇出、按仓分组、空仓过滤」写进工具面，模型读到的是「这工具在 workspace 下有一堆特殊情况」，反而犹豫。
- 模型可见面只给两句结论：① 一次调用顶多轮 `grep`/`read`（`context` 一轮给齐必读集、`overview` 一屏看全仓、`outline` 一次扫全部匹配文档）；② `target` 可选、任何层级直接可用。
- 落点三处：`agent-tools/doc-graph.mjs` 的 `target` schema 描述（`toOpenAISchema` 原样透传，任何 mode 生效）、`tool-docs/repo_graph*.md` 正文（锚之前静态段，tiny 档亦内联），以及规划提示的 `TOOL_ROUTING`（`buildToolRouting` 生成，`repo_graph` 条带「可全工作区查」能力声明——规划轮禁止调工具，模型不会去翻 schema 描述全文，能力声明必须同时进提示正文）。
- 会话头 workspace 行只留一句「repo_graph 例外——直接调用，无需 target」；knowledge 主题同步去掉扇出机制描述。

`paths`/`glob`/`includeProcessDocs` 服务 `outline`：

| action | 作用 |
|---|---|
| `context` | 返回目标的「动笔前必读上下文包」：① 所属需求与设计档（排除过程档与 `test/**/*.md` 测试追踪矩阵，按模块名同源亲和加权 + 对纯单符号命中的超大综合档（>600 行）降权，自动配对同主题 `requirements ↔ design`；1 跳 `doc-cites` 仅作参考引用排在末尾、绝不反超直接归属档也不进入强制 `readingPack`）、② 1–2 跳上游调用方（含跨包调用，按业务源码 > `scripts/` > `bench/`/`examples/` 排序沉底辅助脚本）、③ 同上游编排的同级兄弟模块、④ 直接下游依赖、⑤ 1–2 跳关联测试（直接不足 6 档时补 1 跳上游测试），全部带精确行数；命中多个同名候选时（2–4 级解析）返回候选清单并拒绝展开（改进点 1，见上方专段）；5/6 级命中时按 `源码 > 设计 > 需求 > 标准/其他文档 > 测试` 自动展开第 1 候选并在首段附其他候选提示；并把直接归属必读集合写入 `agent._graphReadingPack`；列表超出列示上限时明示剩余条数（尾行形如「…（<段> 尚有 N 条未列出，共 M 条）」，不静默截断 |
| `impact` | 反向 BFS（`depth` 1–4，默认 2）列出受影响源码、受影响权威文档与关联测试（同享多候选拒绝自动展开）；列表超出列示上限时明示剩余条数（尾行形如「…（受影响<类>尚有 N 条未列出，共 M 条）」，不静默截断 |
| `overview` | 返回语言/类型统计、Top-12 Hub 源码、目录级依赖、**目录级循环依赖检测**（DFS 三色找环，方向 = 依赖方向 `src→dst`；环点名路径形如 `dirA → dirB → dirA`，无环仓报「无（目录依赖有向无环 ✅）」）与入口文件（`compact: true` 供 `setup-reminders.mjs` 会话启动大纲注入，compact 面循环依赖单行；多项目父工作区下自动输出子仓清单而非空白） |
| `outline` | 批量扫描全部匹配的 Markdown 文档目录树（不按文件数截断；按批大小自动调节密度：≤5 档出 H1–H4 + 导语 + 表头，6–15 档出 H1–H2，>15 档自动切紧凑 H1–H2 目录模式防撑爆上下文，并支持 `depth` 1–4 显式覆盖）；传 `paths`/`glob` + `query` 时按标题关键词抽取对应 Markdown 章节正文；对代码文件仅输出顶层导出与声明签名目录（不切源码函数体，引导用 `read` 整档读入）。每档标题/符号数量、单节正文与总输出字符护栏继续保留，截断必须明示。遵循过程层默认排除（`includeProcessDocs` 默认 `false`）与层标识 |
| `refs` | 返回单档的全部入边与出边，每条边带出它携带的符号（`[<symbol>]`，无符号边退回 `detail`），并含 `missing` 断链与行号（同享多候选拒绝自动展开）；支持 `edgeType`（`imports` / `code-cites` / `doc-covers` / `doc-cites` / `doc-symbol`，非法值抛可读错误；断链是 `state` 不是 kind，不设 `edgeType=missing`）与 `offset`（0 起算翻页，每页 40，范围 10–200 可调）过滤与翻页；列表超出页长时尾行形如「…（出边尚有 N 条未列出，共 M 条；续读：offset=<next>…）」，越界 offset 给回看提示，不静默截断 |
| `symbol` | 按导出符号收一次账：定义档（`exports.symbol`）+ 谁在用它（`edges.symbol`，按边 kind 分组 —— 源码导入 / 文档提及 / 其他边），只认精确符号名。查不到时给子串候选并明示「不是同一符号」，不把近似名当成命中交付（近似名是另一个符号，拿它回答等于把拼写错误说成答案） |

**输出可读性与提示边界**：

- `overview` 从已同步的 `files` 聚合全部已入图非过程 `doc`：文档根优先认到 `requirements` / `design` / `standards` / `manuals` 层目录，其他文档按其实际上级目录归并；域是文档根的直接子目录，根级文件计入「根级」。完整与 compact 两种输出共享同一聚合结果，域较多时只截域明细并明示剩余数，不改根总数。
- 文档向 `context` 在四段列表之前输出「引用面总览」；配对、被引、覆盖源码、断链均取完整集合大小，不取截窗后的显示条数。配对文档保留原有确定性排序与截断，仅在有跨域项时按同域/跨域分组；同域判据是直接域目录相同（需求与设计根下的同名业务域也算同域）；根级文档则要求目标与配对档具有相同文档根。
- `outline` 的零目标结果区分「没有匹配」与「匹配后全部被过滤」。后者主行写明过滤数量及 `includeProcessDocs=true` 取回方式，不再把关键原因放在附注。
- `refs` 的迁移提示只消费已入图真实文件：以 missing 目标 basename 查同扩展名文件，再要求候选位于同一文档类型根（`requirements` / `design` 等；非文档路径不参与），且全局只剩一个候选。提示只是「疑似迁移候选」，原 missing 状态、计数与路径保持不变；多候选、零候选均不猜测，不做语义前缀归并。

### 4.1 grep 的知识推荐、glob 工作图与 ls 融合式目录图

grep 的入口 = `annotateGrepRows({ args, ctx, hitPaths, rows })`：`rows` 是已格式化好的命中行（`{file, text}`，输出顺序），返回加了注记的行与末尾知识段，由 `tools/search.mjs` 拼装。注记无开关（不存在 `knowledge` 这类 on/off 参数）：每次调用都进增强器，模型不选择是否加载图谱。`grep` 完成既有文件系统搜索、过程层过滤和报数后才调用增强器，并直接传真实命中文件路径，避免从格式化输出反解路径。注解只在每档**首条**命中行行尾缀 ` · ←N`、并在其下插一行 `   ↳ 设计（修改前整档 read）: … ｜ 直接导入测试: …`；文档与测试都写仓内相对路径，`path:line: text`、行号、层标签与行序一字不动，不删行、不改写。

增强器按 `path` / `paths` 解析本次涉及的项目根，逗号目标语义与搜索主径一致：grep 仅在单个完整目标不存在时尝试拆分，完整现存路径优先；glob / ls 不拆逗号。有真实命中时只处理命中所属根；目标及其祖先都没有项目标记时，以包含该命中的搜索目标经 `resolveQueryRoot` 判定回退根；若命中没有包含它的搜索目标，则从命中所在目录判根，两种情形都不回退到无关会话 cwd。零命中时按搜索目标判根，父工作区逐直接子仓处理。每根只调用一次 `syncGraph(root,{maxColdFiles:2500})`，在同一个 db 会话里复用 `resolveTargetInDb` 与 `buildCodeContextPack` / `buildDocContextPack` 处理搜索词和至多 3 个**不同**真实命中锚点（同文件多行命中先去重）；完整展开的成本上限仍只作用于前三个锚点，另对全部真实命中文件逐档补查直接 `doc-covers` / `doc-symbol`、同名 requirements/design 配对与直接导入测试，保证第四个及后续命中不丢权威文档和测试。不通过 `queryContextPack` 重复同步。暖库走既有 mtime/size 增量同步；冷库超阈值返回跳过说明，并引导显式 `repo_graph(action="overview")`。所有同步、SQLite 和推荐异常都被隔离成追加说明，单根失败不中断其他根。

grep 正则的转义点保留为字面点。`resolveTargetInDb` 在 2–4 级返回多候选时增强器不自动选、不把候选清单冒充确定相关知识。

完整展开的候选统一为 `{root,path,lines,role,anchor,reason}`，按绝对路径跨结果去重（仅 Windows 归一反斜杠并折叠路径键大小写；POSIX 保留大小写与作为文件名字符的反斜杠），排除原始命中自身与所有扩展名的过程档（包括允许入图服务图谱关系的批内测试）。排序 = 直接需求/设计 → 配对/关联文档 → 测试 → 调用方、兄弟、依赖等高影响关系，同级按路径稳定排序。`anchor` = 展开出这条候选的那个命中档的路径键（按搜索词展开的为 `null`）。全命中直接文档/测试另存按锚点索引的 `directRecs`，同一文档可出现在多个命中文件下，不受完整展开候选的全局跨锚点去重影响。

回注口径：`anchor` 非空且 `rank ≤2` 的完整展开候选与该锚点的 `directRecs` 合并后挂到首行下，按 `rank + path` 局部去重，不重复进末尾段；每组最多列 2 项、其余写 `… +N`，文档和测试始终写仓内相对路径。测试组标签明确为“直接导入测试”，只陈述静态 import 关系，不保证它是目标回归测试。末尾不再列 `rank 3` 与无锚点候选（那是半个 `repo_graph(context)`）：只剩降级事项。文档锚点的 `↳` 组标签是 `相关文档:`（`doc-cites` 邻档），代码锚点才是 `设计（修改前整档 read）:`。降级事项为空时不追加段。

`←N` 与目录级 `←`、`tree` hub 同源：`edges` 里 `kind='imports' AND state='ok'` 的 `DISTINCT src,dst`、两端 `kind='code'`，一次 `fileInbound(db)` 取全表，不按命中档逐次查库（一次 grep 几十上百个命中档，逐档建包就会把一次搜索变成几十次图谱查询）。只有入图的 `code` 档带数（`0` 也写）；文档行不写（它已有层标签，`doc-cites` 是另一种语义），未入图的档不写（「没入图」与「←0」是两件事）。

本模块由 `tools/search.mjs` 动态导入，故其 store / `node:sqlite` 依赖不进入 VSC 静态闭包。它只返回注记后的行与末尾段文本，不登记任何已读状态。

**glob 的图原生工作集（`doc-graph/glob-work-graph.mjs`）**：`tools/glob-dialect.mjs` 保持 shell 通配符语义，不解释正则。`glob` 通过 `compileGlobMatchers(parts,{bareWord:true,ignoreCase})` 启用两个调用侧选项：无通配元字符、路径分隔符且非点开头的 include/exclude 裸词改写成任意深度的文件名包含匹配，`ignoreCase=true` 为全部 include/exclude 正则添加 `i` 标志；其他五处 `compileGlobMatchers` 调用方不传选项，保持原行为。文件系统匹配、过程层过滤、层标识、排序和 1000 条上限先完成；完整命中清单与过程档报数先落输出，达到 1000 条时追加明确上限说明，然后才动态进入工作图。`glob` 没有图谱模式开关，也没有深度参数；知识开关与翻页游标同样不存在（grep 也一样，只剩注记）。零命中与文件系统错误不加载图谱。

工作图只消费真实命中绝对路径，不解析 glob 关键词。按搜索目标与每个命中的最近项目标记落根，每根最多 `syncGraph(root,{maxColdFiles:2500})` 一次；同一根内以 `files.path` 精确定位种子，不经过模糊目标解析。一次读入 `imports` 边并按 `(src,dst)` 聚合符号；命中间边始终优先。外部编排者只收共同调用至少两个命中的源码、直接调用命中间枢纽的源码，或单命中的直接调用方，不引入泛化兄弟列表。这些候选集仍按此口径确定，但明细不再逐条渲染（见下段）。

文档仅取直接 `doc-covers`，用 `headings` 选择引用行之前最近章节并保留真实边行号，同名 requirements/design 可配对；测试仅取直接 imports 命中的测试，过程档全部排除。文档与测试通过集合查询生成，不对每个命中分别查库。

输出压成**清单之上的一到四行**，清单本身完整、原序、不被任何汇总操作动过。为什么在前：模型读完清单就到终点，写在清单之后的区块进不了视野。逐条边、逐条簇内文件、逐条契约明细都不再展开（要明细用 `repo_graph(context)`）；旧实现把逐条明细列在图尾，真仓实测等于白写。分档只决定这几行里给什么：

- ≤12：`N matched · M orchestrators (K shown) · C contracts (J shown)`，下属 `  消费者: name(覆盖命中数) · … N omitted`、`  契约: path §chapter covers N · … N omitted`、有直接导入测试时 `  直接导入测试: path(N) · … N omitted`。
- 13–100：`N matched · G clusters · C contracts`，下属 `  簇: key(N 档, M 内部边) · … N omitted`（每簇的档数与内部边数同在一格）、`  契约:` 与 `  直接导入测试:`；契约保留全部直接归属文档并附同名 requirements/design 配对路径，不做共享过滤。
- >100：`N matched · G clusters · architecture · M orchestrators (K shown) · C contracts (J shown)`，下属 `  消费者:`、`  簇:`、`  契约:`、`  直接导入测试:`；只有契约过滤为覆盖至少两个命中的共享文档，直接导入测试仍按完整集合统计与列样。

头部与每行里的数字一律是**总数**，展示样本另标 `(N shown)`，任何截断报 `… N omitted`；命中里有未入图的写 `indexed of M matched`（把入图种子数写成 matched，读者会以为 glob 只命中这么多）。旧实现在 `architecture` 档只写 `… N orchestrators omitted` 而没有样本与总数，真仓 `**/*.sql @ bms_v2/tables/` 因此看不出总量是 496。聚合时把重复定义算进去：同一张表被两个同名 `.sql` 各定义一次时，一条引用会落两条边，所以头部与簇级计数里两档都计（按档读各自正确，见 §2 SQL 段）。不单列孤立段：`→hits` 只数命中集内部出边，不能据此判定全仓孤立。汇总字符串另受 6000 字符硬预算，按整行省略并报剩余行数；预算只裁汇总，永远不裁清单。

清单行：每个 code 行在路径之后追加 ` · ←N · →hits N` ——`←N` 是该档被多少个源码档 import（与 `ls` 文件行、`tree` 的 hub 入度**同一个数**），`→hits N` 是它导入了多少个**同一次匹配集内**的档。入图的 code 行一律写数（含 `0`——`0` 与「没入图所以没数」是两件事），未入图的档与 doc/test 行不写。判据：`edges` 表 `kind='imports' AND state='ok'` 的 `DISTINCT src,dst` 且两端 `kind='code'`；真仓 `bms_v2/tables/case/` 九个档的 `←` 与 `ls` 逐个同数（106 / 39 / 90 / 43 / 492 / 323 / 10 / 46 / 1）。清单行携带信号不构成「删减或重排」：行数、次序与路径文本不变。多根逐根产出，每根一段汇总加一段清单，单根失败不阻断其他根；无索引关系只报告未索引，不推断不存在调用方或测试。

簇计算归 `clusters.mjs` 的纯函数边界：输入去重后的 `seeds / connectors / internal` 与 architecture 档，输出排序后的簇及各簇内部边计数；不读文件系统或数据库。`glob-work-graph.mjs` 仍负责排版、展示上限、截断和降级，计数与归属口径不变。

**ls 的融合式目录工作图（`doc-graph/ls-work-graph.mjs`）**：目录枚举、`filter`、过程层过滤、层标识、目录优先排序和 500 条上限先完成；`ls` 不提供图谱模式开关、知识开关或翻页游标。零条目与目录报错在动态导入前返回，不加载图谱或 `node:sqlite`。

它另有两个**目录层**参数：`recursive`（1–3 层，只展开目录——递归列文件在真实仓里必撞 500 条上限，列文件是 `glob` 的路；点目录与 `SKIP_DIRS` 只列行不下钻）与 `byDirectory`（去掉文件行，每个目录行带自己的递归 kind 计数）。两者只改条目清单的层级与粒度，不改 500 条上限、图谱形态与融合结构。

与 `glob` 的两段式不同，`ls` 把图**融合进清单本身**：整个输出只有一个段，没有独立的 `[Work graph]`。融合分两层：

- **条目行注记**：每个文件行在原有列（`d`/`-`、名字、层标识、尺寸、时间）之后追加 ` · → <直接依赖> · ← <直接调用方> · direct tests: <直接导入的测试>`；同目录邻居只显 basename，跨目录保留仓内相对路径；每段最多 3 项，溢出精确报 `+N`，单行注记超过 160 字符时逐段降列而不是截断成裸省略号。目录行追加 ` · ←N · ⟳M · hubs: <枢纽>(<入度>), …`：`←N` 是跨目录入边（与 `tree` 的 `←N` 同一个数）、`⟳M` 是该目录**内部边数**（原 `M internal import edges`）、`hubs:` 只给入度最高的 Top2 并带入度；两个方向分开报，因为内部边多不等于被外部重用。`byDirectory` 负责去掉档行，而这份注记在**默认清单（不带 `byDirectory`）与 `byDirectory` 清单里都**前置该目录的**递归** kind 计数与本级档数（` · 1640 code, 75 test (2 at this level) · ←11 · ⟳291 · hubs: …`）——「模式」在本项目指工作模式（tiny ∥ normal ∥ engineering），这里说的是同一工具的两份清单形态；子目录的规模不该只在 `byDirectory` 下看得见；目录行的尺寸格写 `-`（目录没有字节大小，`0` 会与「空目录」撞车），一档都没入图的目录报 `no indexed files`（不写 `0 indexed`——那会被读成「索引还没跑完」），其子树里只有被默认排除的过程档时续一句 `<N> process docs excluded`（`docs/batches/` 有 40 个过程档：若不续这句，「空目录」与「全被排除」在输出上长得一模一样；数与 `tree count` 的「另有 N 个过程档被排除」同源同数）。`hubs:` 默认只给 basename，同一目录里出现同名档时改用相对该目录的路径（真仓 `manifest/` 下两个 `manifest_outbound_batch.sql` 入度相等，全用 basename 会写成两条一模一样的条目）。多项目父工作区里子仓行追加 ` · <kind 计数>`。没有索引关系的行一字不改。
- **`Relations:` 关系区**：紧随完整条目清单（以及过程档报数、500 上限提示之后），只装**跨条目**才成立的关系：`Subdirectories`（最多 12 项，附类型计数、内部边数与核心枢纽；`byDirectory` 时整个 `Relations:` 区不列——目录行已经带着目录级摘要，不再重复文件级连接、编排者、文档与测试；`tree count` 同样只出目录行）、按边数降序的 `Connections`（file↔file / file↔dir / dir↔dir，最多 24 条）、目录外 `External orchestrators`（最多 4 项）、排除自身集合后的 `Contracts` / `Direct-import tests`，文档主导目录附 `Covers`，所有截断均报 omitted 数。全部条目都无跨条目关系时不出 `Relations:`，不凭空造一段。

`tree` 的摘要模式（`count: true`）也带图列，但它是**磁盘视角**（连一档都没入图的目录照样列规模），所以那四列由 `doc-graph/dir-signals.mjs` 单独聚合：入边 `DISTINCT src,dst`、三色 DFS 找环、入口 = 无仓内上游导入的源码档——与 `overview` 同一套判据，同一个目录两边报同一个数。它不新增查询面、不新增索引，也不参与磁盘计数。图不可用（缺 `PROJECT-MANIFEST.json` / 父工作区 / 超 2500 档冷仓阈值 / 建图失败）时四列标 `n/a` 并在输出顶部说明原因，绝不以 `0` 代替。

行注记与关系区都只消费**本次列出的条目**（`recursive` 展开的子层目录也算条目；缩进行的路径由调用方按输出顺序交出，不靠缩进后的名字反推——不同层会出现同名目录）。

目标目录经 `resolveQueryRoot` 判根：单仓内每根最多 `syncGraph(root,{maxColdFiles:2500})` 一次；无已入图子目录时行注记承载命中间边与外部编排者，纯文档目录改为在 `Relations:` 输出 `Covers:` 源码模块汇总。目标目录为多项目父工作区时，仅处理本次列出的命中子仓，逐子仓独立同步与概览，绝不跨仓混图，单子仓失败或冷仓跳过不影响其余子仓与条目清单。关系区受 6000 字符整行硬预算保护并准确报省略行数（行注记不进这个预算，它们是行的一部分）；所有折叠与降级只作用于注记与关系区，原始条目列永不改变。

**read 的图谱头（`doc-graph/read-work-graph.mjs`，2026-12-03 补，需求 F8 与验收 11）**

`read` 的输出本体是「这份档的内容」（`L<n>\t正文` 是逐字格式），所以图谱不做行内注记，只在**层标识之后、正文之前**附一段独立的图谱头 —— 与层标识同一条规矩：元信息单起一行、绝不掺进正文行；代码档没有层可标时层标识那行不出，同理该档没有未读关联面时图谱头整段不出（不刷一段空标题充数）。

头的内容 = 该档的未读关联面（完整仓内相对路径 + 行数），与 §5 的 `[图谱被动上下文]` 同源同形：同一份 `getMissingReadingPack` 产出、同一个行渲染器（住在 `doc-graph/format.mjs`，两侧共用一个渲染器 — 免得同一件事有两个实现）。源码档给所属需求/设计档与 1 跳上游、同级兄弟；文档档给配套需求/设计档与该档点名的实现源码。已在会话已读集（`agent._graphFullReadFiles`）里的档不出现在头里。

三条边界：

- **进历史是事实，不是缺陷**：该段随本次返回值进永久历史，所以措辞必须写成关于**那一刻**的事实（「读到这一档时，图谱显示…尚未整档读过」），而不是关于当下的状态 — 后者在后续轮次里会过期误导。`grep` 的注记同样进历史、同样以「尚未整档 read」立论，设计已接受这个形态。
- **无开关、无条件生效**，与 `ls`/`tree`/`glob`/`grep` 一致；不写 `_graphReadingPack`、不把图谱头标记为已经整档阅读（需求 §1「被动注记仍不等于已读全文」）。
- **不阻塞读档，但降级可见**：图谱头是附加信息，`read` 的正文、层标识、双端截断与「文件过大」「路径不存在」的既有错误一字不变；而「图谱没用成」（超阈值冷仓、根不存在、查询出错）与「图确实没有关联面」必须能分清 —— 前者出一条与 `glob`/`ls`/`grep` 同规的 `[graph] …` 降级行（需求 F8「给出可见降级说明」），后者静默。两者混作一谈会让读的人把「没有注记」读成「没有关联」。为此 `getMissingReadingPack` 多一个 `diagnostics` 出流口：它原先把两种情形都收敛成 `null`，只在图不可用时填该对象（同一次同步两个答案，不让调用方为了问原因再同步一次）。
- **自身豁免与层判据**（2026-12-03 补）：整档读（未传 `offset`/`limit`）把**正在读的这一档**从清单里排除 —— 正在整档读它、再把它列成「尚未整档 read」是误导；窗口读**不**豁免（你确实只读了片段）。文档档另过**层标识判据**（Q4 裁定「只认文档根声明内的档」）：`README.md` / `AGENTS.md` 一类落 `unlayered` 就不给头 —— 与注入侧、规划步 Turn>0 路径同一判据、同一个单源（`docLayerName`）；判据落点因闭包契约分居三处（两处 `filterSeedsByLayer` + 这里），判据本身只有一个。

与 §5 注入面的分工：图谱头管「读的那一刻就地看到」，注入面管「一批读/搜之后、下一次模型执行前确定性补刀」；两者不互相替代 — 注入面被 `passiveGraphGuard`（`depth === 0`、非上行轮、非 planMode）挡住的场合（子代理、planMode）只有图谱头这一条路。

## 5. 全链路主动护栏联动（含多项目父工作区自动落子仓）

针对工作区锚为多项目父目录（如 `D:\teamcode` 下挂多个子仓）的场景，`doc-graph.mjs` 提供 `resolveProjectRootForFile`（按目标文件路径向上找最近 `.git` 或 `PROJECT-MANIFEST.json`）与 `discoverSubProjects`（探测直接子仓），让以下两条护栏与显式工具调用在多仓工作区中同样精确落到子仓建图与检索：

1. **Planning next moves（`agent/planning-step.mjs`）**：
   - Turn 0（`trigger === "start"`）：调 `getTurnZeroGraphPack(cwd, input, fullReadFiles)` 从用户输入提取路径/符号候选预热图谱（多仓父工作区自动匹配输入点名的子仓或前 3 个子仓）；
   - **搜索或读档后的确定性未读包**：`turn-loop` 在主会话、非 planMode、非上行轮记录 `grep` / `glob` / `ls` / `code_search` 结果后，把完整结果文本中的真实源码路径统一收进 `touchedCodeFiles`（每轮最多 40 档，不再只看前 40 行或最多两个路径），随后、下一次模型执行前直接调用 `injectPassiveGraphReadingPack` → `getMissingReadingPack`，经 B 段注入完整相对路径与行数。它不依赖规划步是否到触发节拍，也不调用规划模型或形成硬写门；相同原始清单按签名去重，复用每路径最多两次和防滚雪球规则，图失败静默保留原工具结果。
   - **`read` 进入就地通道（2026-12-03 补，需求 F5② 与验收 11）**：`read` 成功（非报错）后与上述四工具走**同一个**种子采集与 `graphPassivePending`，于是「读档之后、下一次模型执行前」就带出该档的未读关联面 —— 不必等规划步的触发节拍。两类档的产出不同：源码档补所属需求/设计档与 1 跳上游与同级兄弟；文档档补配套需求/设计档与该档点名的实现源码。整档读与窗口读**一律触发**（窗口读正是需求 §1 所指的「碎片读码」）；该档是否计入已读仍只由整档判据管，两件事不混。**注记两处都有**：`read` 的返回值里在层标识之后附一段图谱头（形态见 §4.1「read 的图谱头」），本注入面再在下一轮执行前补一刀 —— 前者管「读的那一刻就地看到」，后者管「一批读/搜之后确定性补刀」，两者同源同形、互不替代。原来只做注入面的理由是「返回值进永久历史会过期误导」，但 `grep` 的注记同样进历史、同样以「尚未整档 read」立论，设计已接受；且注入面被子代理与 planMode 挡在外面（`passiveGraphGuard = depth === 0 && !upstreamTurn && !agent.planMode`），只做注入面等于那些场合一点都盖不到。种子位与整体上限不与四工具区别对待。
   - Turn > 0：按主目标锚点优先（`primaryTargetFiles`：已编辑或 `repo_graph` 显式查过的源码，再拼 `touchedCodeFiles`，取前 3 档而非末尾 3 档），调 `getMissingReadingPack` 按各文件所属子仓根分组核对未整档 `read` 的直接归属需求/设计档、目标源码、直接上游与同级模块，并统一折回工作区相对路径；
   - **防滚雪球 BFS 与收敛边界**：护栏曾建议顺带补读的上游/同级路径记入 `guardSuggestedPaths`，模型补读后只入 `fullReadFiles` 消警、绝不反向塞进 `touchedCodeFiles` 触发多跳扩散；同一未读路径最多点名提醒 2 次（`MAX_GRAPH_REMIND_PER_PATH = 2`）；已改码（`mutatedCodeFiles`）或进入 `advisor` 评审消化阶段后停止催读同级兄弟模块；跨轮/异步消化轮同步从会话级 `agent._graphFullReadFiles` 继承已读文档与源码状态，避免返工修补时误报「未核原有文档即改源码」；
   - 规划注回执行轮（`pushInject`）时，若规划摘要未包含未读关键路径，自动直透一行 `[图谱未读必读清单：…]`，防止总结转述丢失精度。
2. **工具边界一次性软提示（`agent/dispatch-run.mjs`）**：
   - 只有未传 `offset` / `limit` 的默认整档 `read` 成功，或该文件此前已登记完整阅读，才写入 `state.fullReadFiles` 与会话级 `agent._graphFullReadFiles`；源码和文档的显式窗口读取都只算局部阅读，不解除未读清单提醒；
   - `FILE_MUTATORS` 改写源码成功时调 `getEditGraphNote`，自动落到被改源码所属子仓根，对尚未整档 `read` 的直接关联需求/设计档与 1 跳上游附 2–4 行 `[repo_graph 提醒]` 并按 `agent._graphNotedPaths` 会话内去重，零额外模型轮次覆盖主代理、所有子代理（`eng-coder`/`coder`）、`tiny` 与短任务。

## 6. 实现归属与静态闭包边界

- `thincoder-core/doc-graph/code-parsers.mjs`：多语言静态解析纯函数（零 fs/sqlite）。
- `thincoder-core/doc-graph/process-docs.mjs`：过程档判据单源 —— `isProcessDocInRepo(rel, decl, root)` 与 `processDocPredicate(root)`；消费面 = `doc-graph.mjs` 的五个查询入口（各自动态取谓词）与 `walk.mjs` 的 `walkRepoFiles`（档过滤）—— `store.mjs` 不再直接吃它（扫档已搬到 `walk.mjs`）；`code-parsers` 里那份正则版 `isProcessDocPath` 已删除，免得同一件事有两个实现。判据 = `declaration.isExcludedRelPath` ∪ 任意深度 `batches/` 段 ∪ 任意深度 `changelog.md`；后两族留在声明面之外，因为 `docRoot.batches` 只声明一个根，而旧正则覆盖任意深度。同档另出 `excludedDirPredicate(root)`：目录剪枝只认 `index.excludePaths` 前缀，**不**用文件级判据 —— 过程档目录里可以有要入图的活测试（文件级判据对它留了 `!isTestFilePath` 的口子），整棵剪会把它静默丢出图。
- `thincoder-core/doc-graph/rebuild-cmd.mjs`：`thincoder graph rebuild [--root <dir>]` 命令面（只从已落库的 raw 面重算边表，判根与库存在性都先判后做）。
- `thincoder-core/doc-graph/outline.mjs`：批量文档章节树、按标题抽节与源码顶层签名目录（纯本地、零 sqlite）。
- `thincoder-core/doc-graph.mjs`：查询入口门面 —— 六动作、`getMissingReadingPack` / `getTurnZeroGraphPack` / `getEditGraphNote` 三个护栏接口、`extractGraphQueryCandidates`；实现按职责分居四个子档（见下），主档不再装自家实现。
- `thincoder-core/doc-graph/search-augment.mjs`：grep 命中行上的图谱注解，负责每项目根一次同步与开库、搜索词和真实命中锚点解析、候选去重排序、按锚点回注与降级；只由 `tools/search.mjs` 动态导入，契约见 §4.1。
- `thincoder-core/doc-graph/glob-work-graph.mjs`：glob 真实命中集的工作图投影编排，负责精确种子、符号级连通边、外部编排者、直接文档章节与测试、按规模选择聚类排版、6000 字图预算及降级；只由 `tools/search.mjs` 动态导入，契约见 §4.1。
- `thincoder-core/doc-graph/clusters.mjs`：glob 簇划分与内部边计数的纯计算模块，不读盘、不查库；由 `glob-work-graph.mjs` 静态导入，不进入 `node:sqlite` 闭包。
- `thincoder-core/doc-graph/ls-work-graph.mjs`：ls 真实目录条目（本次列出的文件与目录，含 `recursive` 展开的子层）的融合式投影 —— 逐条目行尾注记（imports / 调用方 / 测试 / 子目录枢纽）与紧随清单的 `Relations:` 跨条目关系区，负责单仓目录连接、目录外编排者、文档覆盖与多项目父工作区隔离、6000 字关系区预算及降级；只由 `tools/search.mjs` 动态导入，契约见 §4.1。
- `thincoder-core/doc-graph/roots.mjs`：查哪棵树 —— `resolveProjectRootForFile` / `discoverSubProjects` / `resolveQueryRoot`（零 sqlite，只读 `node:fs`/`node:path`）。单独一档的理由：`advisor/run.mjs` 与 `gc-cmd.mjs` 等消费方经门面 `doc-graph.mjs` 取这三个判定，而门面的静态闭包因此包含四个子档；四个子档全部不碰 `node:sqlite`，闭包才不会把库面拖进端壳（W8 契约②）。
- `thincoder-core/doc-graph/target-resolve.mjs`：六级目标解析（精确路径 / 路径后缀 / 导出符号 / 路径与符号子串 / 文档候选词 / 章节标题与多词 token）与候选确定性排序（过程档垫底）、`isNonAuthDocPath`。第 5 级之所以存在：配置键与字段路径既不是导出符号也不是章节标题，前四级对它们必然落空。2–4 级多候选时返回 `kind = 'ambiguous'` + 排序候选清单（改进点 1，契约见 §4 专段）。
- `thincoder-core/doc-graph/context-pack.mjs`：必读包拼装（源码向 + 文档向）、`expandPairedAuthoritativeDocs`、模块同源亲和；不 import 任何带 `node:sqlite` 的档。
- `thincoder-core/doc-graph/format.mjs`：`fmtItem` / `truncNote` / `pageNote`（翻页版报数，尾行带续读 offset）/ `edgeLabel` 与候选提示行 / `graphMissingRows`（未读包的行渲染器，§5 注入面、规划步的「图谱必读核对」与 `read` 图谱头**共用这一个实现** —— 有几个实现就会漂几次）—— 「列表截断必须显式报数」这条口径的唯一位置。
- `thincoder-core/doc-graph/output-annotations.mjs`：文档根/域归属、分域汇总、同域判断与唯一迁移候选的纯函数；不读盘、不碰 sqlite，真实文件集合由各查询入口提供。
- `thincoder-core/doc-graph/schema.mjs`：库结构（六表 + 迁移顺序：先补 `symbol` 列再建索引）、版本失配清表、图库路径与 `openGraphDb`；测试隔离开关与生产路径共用同一份 `graphDir` 状态。
- `thincoder-core/doc-graph/walk.mjs`：哪些档入图 —— `walkRepoFiles`（目录剪枝 `excludedDirPredicate` + 档过滤 `processDocPredicate`，两把谓词分家的理由在该档注释里）与 `countLines`。
- `thincoder-core/doc-graph/resolvers.mjs`：一条 raw 引用落到仓内真实路径 —— 五语言解析（JS/TS 含 monorepo 与 tsconfig paths、Python / Go / Rust）、`buildFileLookup`、`resolveDocPath`；全是纯函数，不碰库、不落边。
- `thincoder-core/doc-graph/edges.mjs`：`rebuildEdgesInTx` —— 从 `files` / `exports` / `raw_refs` 重算 `edges`（符号级 imports、`code-cites`、`doc-covers` / `doc-cites` / `doc-symbol`、C# 命名空间互引、SQL 两段式与裸名两套口径）；事务由调用方持有。
- `thincoder-core/doc-graph/store.mjs`：同步门面对外只剩「什么时候重算」—— `syncGraph`、`rebuildEdgesOnly`、解析器内容签名（`hashSourceFiles`）、图库保守清理的触发时机；并把 `schema.mjs` 的六个符号（`openGraphDb` / `graphDbPath` / `graphKey` / `graphDirPath` / `_setGraphDirForTest` / `_resetGraphDirForTest`）原样再导出，既有消费者一行不改。`GRAPH_SCHEMA_VERSION` 不转口：要它能直接引 `schema.mjs`。
- `thincoder-core/doc-graph/gc.mjs` 与 `doc-graph/gc-cmd.mjs`：图库缓存的保守清理与可选 `VACUUM`（判据单源，不被查询路径阻塞），以及 `thincoder graph gc` 命令面（缺省只报告，`--confirm` 才落盘）。
- `thincoder-core/doc-graph/golden-set.mjs`：图谱关系回归面 —— 判行为（关系在不在、不变量成立否），不判规模。
- `thincoder-core/agent-tools/doc-graph.mjs`：统一工具 `repo_graph` 入口与 `agent._graphReadingPack` 登记。
- `thincoder-core/agent/planning-graph-guardrail.mjs` 与 `agent/planning-prompt.mjs`：`agent/planning-step.mjs` 的两面拆分（2026-12-03，台账 #135）—— 前者是**图谱护栏面**（谁算种子、被动待发位怎么置、未读清单怎么收敛与注入；`getMissingReadingPack` 仍走动态 `import`，`node:sqlite` 不入静态闭包），后者是**规划文案面**（触发标签与理由、工具分工行、`buildPlanningPromptMessage`、注入文本截断）。公开面由 `planning-step.mjs` 原样再导出，既有 importer（`turn-loop.mjs` / `post-turn.mjs` / `run-stages.mjs` / `run-start.mjs`）一行不改。
- `thincoder-core/doc-graph/read-work-graph.mjs`：`read` 返回值里的图谱头 — 层标识之后、正文之前的一段独立元信息，取该档的未读关联面（过滤会话已读集；整档读豁免该档自身，文档档另过层标识判据），**只由 `tools/file.mjs` 动态导入**（与 `search-augment.mjs` 同一条闭包纪律），不写任何已读状态。「图确实没有关联面」时不出该段，「图谱没用成」（冷仓超阈值 / 根不存在 / 查询出错 / 增强模块取不到）时出一条与 `glob`/`ls`/`grep` 同规的 `[graph] …` 可见降级行（需求 F8）。契约见 §4.1。
- `thincoder-core/doc-graph/anchors.mjs` 等旧文档锚点模块继续服务 `doc_check` 与 `prompt-refs-check.mjs`，保持独立不动。

`node:sqlite` 消费严格遵守 W8 契约②：`agent-tools/doc-graph.mjs`、`doc-graph.mjs`、`agent/planning-step.mjs` 均通过动态 `import` 进入 `doc-graph/store.mjs`，端壳静态闭包零命中 `node:sqlite`。拆分后本档静态只引 `roots.mjs` / `target-resolve.mjs` / `context-pack.mjs` / `format.mjs` / `output-annotations.mjs` 五个子档，它们的静态闭包都不达 `node:sqlite`。这条性质有常驻回归面：同一档的 43-6 跟静态闭包跑一遍断言，并用 `store.mjs` 作为正对照（从它出发必须命中 `node:sqlite`）证明探针真能看到，而不是永远空；另用一对夹具档锁住两种静态写法（具名 `from` / 纯副作用 `import "./x.mjs"`）都能被看见。`doc-graph/process-docs.mjs` 同受这条约束：它静态引 `declaration.mjs`，而那条链经 `memory/file-walk.mjs` 达 `memory/schema.mjs`（`node:sqlite`），所以 `doc-graph.mjs` 只能在各查询入口用动态 `import` 取谓词、沿调用链传参，不静态引它。谓词不设模块级缓存：并发查询不同 root 时共享一份缓存会串味。
