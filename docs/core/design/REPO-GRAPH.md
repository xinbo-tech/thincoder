# 项目知识图谱（REPO-GRAPH）· 设计

> 需求 = `docs/core/requirements/REPO-GRAPH.md`。
> 联动设计：`AGENT-LOOP.md` §7.3（Planning next moves 主动护栏）、`TOOLS.md`。

## 1. 架构与存储

项目知识图谱采用独立轻量 SQLite WAL 缓存库：`~/.thincoder/graphs/<sha1(normalizeCwd(root))[:16]>.db`（支持 `_setGraphDirForTest` 测试隔离）。不依赖 `PROJECT-MANIFEST.json` 与台账库，普通外部仓库同样开箱即用；若仓内存在 `PROJECT-MANIFEST.json`，则自动尊重其 `index.excludePaths`。

库内五张表：
- `meta(key, value)`：记录 `schema_version`（当前 `4`）与 `updated_at`；
- `files(path, kind, lang, mtime_ms, size, lines, namespace)`：`kind ∈ {code, test, doc}`；
- `exports(file, symbol)`：全仓源码导出符号表；
- `headings(file, title, level, line)`：Markdown 文档 H1–H4 章节标题索引，供 `repo_graph(context)` 支持中文概念与多词主题检索；
- `raw_refs(file, kind, raw, detail, line)` 与 `edges(src, dst, kind, detail, line, state)`：`kind ∈ {imports, doc-covers, doc-cites, doc-symbol}`，`state ∈ {ok, missing}`。

## 2. 多语言静态解析（`doc-graph/code-parsers.mjs` & `store.mjs`）

零第三方依赖，纯确定性语法提取：
- **JS/TS**：静态 `import`/`export ... from`、副作用 `import`、动态 `import()`、`require()` 与具名/默认/CJS 导出；在 `store.mjs` 中自动扫描仓内 `package.json`（`name`/`exports`/`main`）与根 `tsconfig.json`/`tsconfig.base.json`/`jsconfig.json`（`baseUrl`/`paths`），解析 monorepo workspace 内部包名（如 `@thincoder/core/...`）与路径别名（如 `@/*`）；
- **Python**：`from ... import`、`import ...` 与顶层 `def`/`async def`/`class`；
- **C# (.NET)**：`namespace`、`using`、`global using`（按项目目录作用域生效，排除 `System.*`/`Microsoft.*`/`Windows.*`）、`public/internal/protected` 类型定义（含 `class`/`struct`/`record`/`interface`/`enum`/`delegate`），并结合代码内引用的 PascalCase 类型标识精准匹配跨命名空间与同命名空间 `.cs` 互引；
- **Go**：`package`、单行与块 `import`（结合 `go.mod` 解析本地模块路径）与首字母大写导出符号；
- **Rust**：`mod foo;`、`use crate::/super::/self::` 与 `pub` 项导出；
- **Markdown**：跳过过程档（`docs/batches/*.md`、`CHANGELOG.md`）与围栏代码块，提取文件路径 token 与反引号标识符候选。

## 3. 自动懒增量同步（`doc-graph/store.mjs`）

每次查询入口先执行 `syncGraph(root, { maxColdFiles })`（`schema_version = 4`）：
1. 被动护栏传入 `maxColdFiles = 2500`：若尚未存在缓存库且仓内文件超过阈值则直接跳过冷建图不阻塞写/规划路径；显式调 `repo_graph` 始终全量建图，建库后所有被动护栏自动走增量热查；
2. 遍历工作树（跳过构建产物、依赖树与排除路径），对受支持扩展文件采集 `(mtimeMs, size)`，与 `files` 表比对无变更即直接返回；
3. 若有变更，仅重读并重解析变更文件，随后在同一事务内基于 `files + exports + raw_refs` 重算 `edges`：
   - `doc-symbol` 仅在符号命中全仓非测试源码导出表且定义数 `<= 3` 时落边，彻底过滤泛词噪音；
   - 带目录分隔符但盘上不存在的文档引用落 `state = 'missing'`，供 `refs` 断链反查。

## 4. 统一工具 `repo_graph` 与五动作（`doc-graph.mjs` & `doc-graph/outline.mjs` & `agent-tools/doc-graph.mjs`）

原 `doc_graph`、`peek`、`repo_outline` 三工具统一收敛为单工具 **`repo_graph`**（`readonly: true`，`repoGraphTool` 与 `repoGraphReadTool` 同体五动作，`docGraphTool`/`docGraphReadTool` 保留为代码层导出别名；原 `peek` 与 `repo_outline` 从 CLI 与 VSC 内置工具表退场，会话启动大纲 `sessionOutlineOf` 同步切换为 `queryOverview(..., { compact: true })`）。`target` 默认当前会话 cwd，`query` 接受自然路径/文件名/符号/关键词，`paths`/`glob`/`maxFiles`/`includeProcessDocs` 服务 `outline`：

| action | 作用 |
|---|---|
| `context` | 返回目标的「动笔前必读上下文包」：① 所属需求与设计档（排除过程档与 `test/**/*.md` 测试追踪矩阵，按模块名同源亲和加权 + 对纯单符号命中的超大综合档（>600 行）降权，自动配对同主题 `requirements ↔ design`；1 跳 `doc-cites` 仅作参考引用排在末尾、绝不反超直接归属档也不进入强制 `readingPack`）、② 1–2 跳上游调用方（含跨包调用，按业务源码 > `scripts/` > `bench/`/`examples/` 排序沉底辅助脚本）、③ 同上游编排的同级兄弟模块、④ 直接下游依赖、⑤ 1–2 跳关联测试（直接不足 6 档时补 1 跳上游测试），全部带精确行数；命中多个同名候选时按 `源码 > 设计 > 需求 > 标准/其他文档 > 测试` 自动展开第 1 候选并在首段附其他候选提示（零往返拒绝）；并把直接归属必读集合写入 `agent._graphReadingPack` |
| `impact` | 反向 BFS（`depth` 1–4，默认 2）列出受影响源码、受影响权威文档与关联测试（同享多候选自动优先展开） |
| `overview` | 返回语言/类型统计、Top-12 Hub 源码、目录级依赖与入口文件（`compact: true` 供 `setup-reminders.mjs` 会话启动大纲注入；多项目父工作区下自动输出子仓清单而非空白） |
| `outline` | 批量扫描多份 Markdown 文档目录树（默认 `maxFiles = 80`，上限 `120`；按批大小自动调节密度：≤5 档出 H1–H4 + 导语 + 表头，6–15 档出 H1–H2，>15 档自动切紧凑 H1–H2 目录模式防撑爆上下文，并支持 `depth` 1–4 显式覆盖）；传 `paths`/`glob` + `query` 时按标题关键词抽取对应 Markdown 章节正文；对代码文件仅输出顶层导出与声明签名目录（不切源码函数体，引导用 `read` 整档读入）。遵循过程层默认排除（`includeProcessDocs` 默认 `false`）与层标识 |
| `refs` | 返回单档全部入边与出边，含 `missing` 断链与行号（同享多候选自动优先展开） |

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
- `thincoder-core/doc-graph/outline.mjs`：批量文档章节树、按标题抽节与源码顶层签名目录（纯本地、零 sqlite）。
- `thincoder-core/doc-graph/store.mjs`：WAL SQLite 缓存与 `mtime` 自动懒增量同步。
- `thincoder-core/doc-graph.mjs`：查询编排、`context`/`impact`/`overview`/`refs` 与 `getMissingReadingPack`。
- `thincoder-core/agent-tools/doc-graph.mjs`：统一工具 `repo_graph` 入口与 `agent._graphReadingPack` 登记。
- `thincoder-core/doc-graph/anchors.mjs` 等旧文档锚点模块继续服务 `doc_check` 与 `prompt-refs-check.mjs`，保持独立不动。

`node:sqlite` 消费严格遵守 W8 契约②：`agent-tools/doc-graph.mjs`、`doc-graph.mjs`、`agent/planning-step.mjs` 均通过动态 `import` 进入 `doc-graph/store.mjs`，端壳静态闭包零命中 `node:sqlite`。
