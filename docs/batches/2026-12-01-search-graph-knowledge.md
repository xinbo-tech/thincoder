# 2026-12-01 · search-graph-knowledge
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户授权：按“glob / grep / ls 默认借助 repo_graph 自动补充相关需求、设计、测试与结构知识”的方向落地。。
> 台账 = #126「search-graph-knowledge」（— · 归批）。前情 = 无（独立批；前序仅方案评估，未改代码）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 5644b38569815b8848ff20de760a8da9743548be
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 2026-12-01 · 主工程师补记（实施后补）

- 目标原话：「我的基本愿望是借助repo_graph增强glob/grep/ls的发现能力，模型使用这些工具时的遗漏相关知识的问题。」允许范围原话：「先照这个方向落地。」既定次序 = grep 优先，再接 glob / ls。
- 文件系统仍是搜索真源：原始命中不删减、不重排；图谱只在结果后追加 `[Knowledge · repo_graph]`，不以 `files` 表替代任意文件搜索。推荐不等于已读，不写 `_graphReadingPack`，过程档不进权威知识段。
- 三工具新增 `knowledge:"auto"|"off"`（省略 = auto，schema 不写 `default`）与独立 `knowledgeOffset`；首屏 8 条，剩余明示续读。不新增工具或 `repo_graph(search)`。
- 每调用每项目根至多 `syncGraph` 一次；暖图增量同步，冷仓 ≤2500 入图文件可建图，>2500 跳过并提示显式 `repo_graph(overview)`；SQLite / 增强异常只追加可见降级说明，不影响原始结果。
- 跨结果按绝对路径去重；次序 = 需求/设计 → 配对文档 → 测试 → 高影响关系。三工具把真实命中路径直接交给增强器，不从格式化文本反解路径。
- `tools/search.mjs` 仅动态导入新 `doc-graph/search-augment.mjs`；新模块内部复用 store / target-resolve / context-pack，一次开库完成该根全部查询。VSC / Server 已复用核工具，不另装端侧副本。
- 代码档位：改前 `tools/search.mjs` 327 行、`agent-tools/doc-graph.mjs` 614 行；本批不把增强实现堆入后者，新增独立模块。批次单测随批删除，不新增集成测试。
- 库外 = B 类：无外部面（本地文件系统、SQLite 与仓内模块）。

### 验收

1. grep 默认追加相关知识；`off` 零增强；原始命中与既有报数保持原序。
2. glob / ls 同一增强契约，目录不作为文件知识锚点。
3. 首屏 8 条、独立 `knowledgeOffset` 翻页、跨根去重、过程档排除。
4. 暖图增量、冷仓阈值、每根一次同步与异常降级可复现。
5. 参数 schema、TOOLS / REPO-GRAPH、三工具 tool-docs / knowledge 提示一致；定向测试与 doc_check 通过，独立代码评审后收口。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 任务与设计（主工程师）

**状态**：设计已写清，先落 TOOLS / REPO-GRAPH，再实施。

| 微步 | 改动 | 当步验证 |
|---|---|---|
| 1 | TOOLS §7.1、REPO-GRAPH 需求 F 系、REPO-GRAPH 设计模块与契约 | `doc_check` 三档 |
| 2 | 新增 `doc-graph/search-augment.mjs`；`tools/search.mjs` 三工具接线 | 批次单测 + `node --check` |
| 3 | 三工具 tool-docs / knowledge 提示与既有参数断言 | 相关定向测试 + `doc_check` |
| 4 | 删除批次单测、独立代码评审、结清 #126 | 定向复跑 + advisor + batch close |

**增强器契约**：输入 `{ tool, args, ctx, rawResult, hitPaths }`；`off` 在动态导入之前返回。按 `path` / `paths` 解析本次涉及的项目根，每根只调一次 `syncGraph(root,{maxColdFiles:2500})`。同一 db 会话内对搜索词与至多 3 个真实命中锚点复用 `resolveTargetInDb` 与 `buildCodeContextPack` / `buildDocContextPack`，产出统一候选 `{root,path,lines,role,reason}`。

**排序与分页**：直接需求/设计 = 0，配对/关联文档 = 1，测试 = 2，调用方/兄弟/依赖等高影响关系 = 3；同级按路径稳定排序。按绝对路径跨根去重，排除原始命中自身与过程档。`knowledgeOffset` 只切知识候选，不影响 grep `limit`、glob 1000、ls 500。空候选不造空段；冷仓跳过与失败各给一行可见说明。

**隔离**：`search.mjs` 保持原搜索与过程层过滤顺序，拿到原结果后再 `appendSearchKnowledge`；增强器永不抛回工具主径。新增模块只在动态闭包内触及 store / `node:sqlite`。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `knowledgeRootsForCall`；`resolveProjectRootForFile` 的 `return fb`；`docs/core/design/REPO-GRAPH.md` §4.1 |
| 2 | 🟡 | New | `buildRootKnowledge` 的 `anchors` 构造与 `MAX_ANCHORS_PER_ROOT` |
| 3 | 🟡 | New | `pathKey`；`target-resolve.mjs` 的 `normKey` |
| 4 | 🟡 | New | `extractKnowledgeTerms`；`expandResolved` 的 ambiguous 分支 |
| 5 | 🔵 | New | 随批单测「grep / glob / ls 默认只追加图谱知识」中的 `run("auto")` |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 1（共 5）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Unfixed | `targetPaths` 的 `args.path.split(",")`；`fallbackRootForHit` 的 `if (!target) return cwd`；`grepTool.execute` 的 `if (!existsWhole) {` |
| 2 | 🔴 | New | `makeCollector` 的 `if (/\.md$/i.test(rel) && isProc(rel)) return`；`walkRepoFiles` 的 `if (isProcessDocInRepo(rel) && !isTestFilePath(rel)) continue`；需求 F8 |
| 3 | 🟡 | Unfixed | `pathKey`；`slash` 的 `replace(/\\/g, "/")`；设计 §4.1「按绝对路径跨结果去重」 |
| 4 | 🟡 | New | 随批单测「同项目根多个命中只同步一次」与「知识首屏 8 条，offset 独立续读且不截断候选账」 |
| 5 | 🟡 | Fixed | `buildRootKnowledge` 的 `seenAnchors` 与 `MAX_ANCHORS_PER_ROOT` |
| 6 | 🟡 | Fixed | `extractKnowledgeTerms`；`expandResolved` 的 `if (resolved.kind === "ambiguous") return` |
| 7 | 🔵 | Fixed | 随批单测「grep / glob / ls 默认只追加图谱知识」中的 `const auto = await run()` |
| 8 | 🔵 | New | 随批单测「图谱多候选不冒充确定的相关知识」中的 `assert.ok(!out.includes("[候选关系]"), out)` |

VERDICT: changes-required
计数：🔴 2 · 🟡 4 · 🔵 2（共 8）

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `targetPaths`；`fallbackRootForHit`；`grepTool.execute` 的现存完整路径优先分支；随批测试「三工具对现存无标记逗号目录使用自身图谱，不回退无关 cwd」与「真实命中无包含目标时也不回退会话 cwd」 |
| 2 | 🔴 | Fixed | `makeCollector` 的 `if (isProc(rel)) return`；随批测试「grep / glob / ls 默认只追加图谱知识，off 保留原始结果且过程档不推荐」 |
| 3 | 🟡 | Fixed | `pathKey` 的 win32/posix 分支；随批测试「绝对路径身份保留 POSIX 大小写与反斜杠，仅 Windows 归一分隔符并折叠大小写」 |
| 4 | 🟡 | Fixed | `buildSearchKnowledge` 的逐根 try/catch 与绝对路径去重；随批测试「多项目根各同步一次并按绝对路径跨根去重」「单项目根同步失败不中断其他根的知识推荐」「真实图谱候选通过 knowledgeOffset 独立翻页」 |
| 5 | 🟡 | Fixed | `buildRootKnowledge` 的 `seenAnchors` 与 `MAX_ANCHORS_PER_ROOT`；随批测试「同一文件的多行命中先去重，不挤占其他真实锚点」 |
| 6 | 🟡 | Fixed | `extractKnowledgeTerms`；`expandResolved` 的 ambiguous 早退；随批测试「搜索词保留转义点并排除纯扩展名通配」 |
| 7 | 🔵 | Fixed | 随批测试「grep / glob / ls 默认只追加图谱知识，off 保留原始结果且过程档不推荐」中的 `const auto = await run()` |
| 8 | 🔵 | Fixed | 随批测试「图谱多候选不冒充确定的相关知识」的空输出断言 |

VERDICT: pass
计数：上一轮 8 项全部核实为 Fixed（🔴 2、🟡 4、🔵 2）；Accepted 0，Unfixed 0，New 0；未解决 🔴 0。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录（主工程师）

- 新增 `thincoder-core/doc-graph/search-augment.mjs`，由 `tools/search.mjs` 动态导入；`grep` / `glob` / `ls` 先完成原搜索与报数，再追加知识段，`off` 在动态导入前返回。真实命中路径直接传入，不写 `_graphReadingPack`。
- 三工具 schema、tool-docs 与 knowledge 提示已补 `knowledge` / `knowledgeOffset`；省略为 auto，schema 不写 default。既有过程档与层标识集成用例显式使用 `knowledge:"off"`，保持其断言聚焦。
- 独立评审轮次 1 的五项已修：无标记搜索目标不回退无关 cwd；每根真实命中先去重再取 3 锚点；文件身份仅 Windows 折叠大小写；纯扩展名 glob 不生成泛查询、grep 转义点保留；ambiguous 不自动挑选。默认路径回归已改为省略 `knowledge`。
- 独立评审轮次 2 的边界项已修：现存完整逗号路径优先且 glob / ls 不拆逗号；无包含目标时从命中目录判根；所有扩展名的过程档（含批内测试）不进推荐；POSIX 保留大小写与反斜杠身份。新增真实三工具逗号目录、多根同步/去重、单根失败隔离与真实图谱分页回归。
- 第三轮独立代码评审 VERDICT = pass，轮次 2 所列 8 项全部 Fixed。
- 设计同步：`docs/core/design/REPO-GRAPH.md` §4.1 已记录上述最终判根、去重、降噪、过程档与多候选边界。

### 定向实测（修复后）

| 验证 | 实测 |
|---|---|
| `node --test docs/batches/2026-12-01-search-graph-knowledge.test.mjs` | 删除前最终 20/20 通过；覆盖默认/off、原样追加、真实 8+2 翻页、跨根去重、所有扩展名过程档排除、冷暖图、每根一次同步、单根失败隔离及全部评审回归 |
| `node --test test/integration/grep-process-doc-mark.test.mjs` | 18/18 通过 |
| `node --test test/integration/doc-layer-label.test.mjs` | 2/2 通过 |
| `node --test test/integration/process-doc-default-exclusion.test.mjs` | 6/6 通过 |
| `node --test test/integration/doc-anchor-graph.test.mjs` | 6/6 通过；静态闭包仍不达 `node:sqlite` |
| `node thincoder-vscode/scripts/check-syntax.mjs` | 152 份 JS 通过 |
| `node --check`：`search-augment.mjs`、`tools/search.mjs` | 均通过 |
| `doc_check`：REPO-GRAPH 需求/设计、TOOLS 设计 | PASS |

未跑仓级全量测试；本批只跑上述相关定向面。

### 收口前复验

随批单测已按约定删除，`docs/batches/2026-12-01-search-graph-knowledge.test.mjs` 已不存在。删除后四份常驻定向集成复跑仍为 18/18、2/2、6/6、6/6，三份状态档 `doc_check` 再获 PASS。未跑仓级全量测试，未提交代码。

## §6 验证与收口（父代理）

### 收口结论

F8 已实现并与 TOOLS / REPO-GRAPH 契约一致：文件系统原始结果不变，三工具默认追加图谱知识，`off` 零动态加载，独立分页、跨根去重、过程档排除、冷暖图与异常降级均有真实行为回归。三轮独立评审最终通过；随批测试已删除，常驻相关集成与文档门通过。剩余边界仅为未跑仓级全量测试、未提交。
