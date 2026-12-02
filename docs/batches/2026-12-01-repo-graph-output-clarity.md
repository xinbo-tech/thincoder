# 2026-12-01 · repo-graph-output-clarity
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户「落地吧」：采纳跨会话实测反馈中的 overview 文档分域、context 引用面总览与配对外域分组、outline 零匹配过滤说明、断链唯一同名迁移候选提示。。
> 台账 = #125「repo-graph-output-clarity」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 2039fd67b9f3e806651719fb924596efed7f19d1
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- 用户授权：2026-12-01「落地吧」，范围为先前逐项采纳的五项 repo_graph 输出改进。
- 边界：迁移候选只在同扩展名、同类型文档根下且同名候选唯一时提示；不自动改边、不改写链接、不合并不同断链；`doc_check` 冲突标记能力不在本批。
- 库外 = B 类：无外部面。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

- 微步 1：需求 F4/F7 与验收、设计 §4 同步五项输出契约。
- 微步 2：`queryOverview` 增加权威文档根与一级域分布；文档向 `context` 顶部汇总四段总数，配对仅在确有跨域时按同域/跨域分组。
- 微步 3：`outline` 零目标且存在过滤时主行直说全部过滤；`refs` 对 missing 出边只标唯一同名迁移候选，原断链保留。
- 代码档位：`thincoder-core/doc-graph.mjs` 改前 602 行，越设计时 500 线；不拆，理由是本批仅在现有 overview/refs 输出点做局部增强，新增独立拆分反而扩大接口与评审面；收口按 800 线复核。其余目标源码均 ≤500 行。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `output-annotations.mjs` 的 `docLocation`；设计 §4「其他文档按其实际上级目录归并」对实现分支 `else if (parts[0].toLowerCase() === "docs") rootEnd = parts.length <= 2 ? 1 : 2` |
| 2 | 🟡 | New | `outline.mjs` 的 `addFile`：过滤分支先执行 `excluded += 1` 并返回，唯一性登记 `seen.add(key)` 在其后，重叠 `paths`/`glob` 会重复计数 |
| 3 | 🔵 | New | `doc-graph.mjs` 头注仍写 `本档静态引的四个子档都不碰 sqlite。`，实际静态闭包契约与子档清单已是五个 |

VERDICT: changes-required
计数：🔴 1 · 🟡 1 · 🔵 1（New 3）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `output-annotations.mjs` 的 `docLocation`：`else rootEnd = parts.length - 1`；符合设计 §4「其他文档按其实际上级目录归并」 |
| 2 | 🟡 | Fixed | `outline.mjs` 的 `addFile`：`seen.add(key)` 已先于过程档过滤与 `excluded += 1`，重叠命中只计一次 |
| 3 | 🔵 | Unfixed | `doc-graph.mjs` 头注「拆分后的分工」：数量已改为五个子档，但职责清单仍缺 `output-annotations.mjs`；原文「*  - `doc-graph/format.mjs`：输出排版与「截断必报数」口径；」 |

计数：🔴 1（Fixed）· 🟡 1（Fixed）· 🔵 1（Unfixed）

VERDICT: pass

## §4 用户批准（主 agent）

- 评审轮次 1：🔴 非层文档根归并与设计不一致——修为按实际上级目录归并，嵌套 `docs/tests/ui/foo.md` 探针确认根为 `docs/tests/ui`；🟡 重叠 paths/glob 重计过滤——将 seen 去重前移，2 档重叠输入不再报 4；🔵 头注四档旧称——改为五档。
- 修复后定向探针全过，doc-anchor-graph 6/6；申请复审。

- 复审轮次 2：VERDICT pass；🔴/🟡 均确认 Fixed。🔵 头注职责清单漏列新模块已随即补齐，无行为改动。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



- 实施：新增 `doc-graph/output-annotations.mjs` 纯函数模块；`doc-graph.mjs` 接入 overview 分域与 refs 唯一候选；`context-pack.mjs` 接入引用面总览及同域/跨域分组；`outline.mjs` 主行区分全过滤与真空；需求 F7、验收 9、设计 §4/§6 已同步；现有 43-6 静态闭包正对照补入新模块。
- 定向验证：三份实现源码 lint 均 OK；隔离夹具覆盖 overview full/compact、context 总数/同域/跨域/无跨域、outline 全过滤/取回/真空、refs 唯一/多候选/跨类型/无候选，全部通过。
- 回归：`node --test test/integration/doc-anchor-graph.test.mjs` 最终 6/6 通过；`doc_check` 对需求与设计 gate PASS。
- 真仓复现：通过当前工作区公开 `repoGraphTool.execute` 查询 v2-voyage，overview 报 requirements 78 / design 158；tab-ui-spec context 报配对 9 / 被引 20 / 覆盖 17 / 断链 11 且跨域 2；docs/batches 主行报 21 档过滤；两条旧根级预算/监督链接均得到唯一迁移候选。根级 AGENTS/README 标签修正后复测为「根级文档 2 档」。
- 未跑全量测试；本批未新增持久集成用例，行为探针均为临时夹具。

- 评审修复验证：嵌套普通文档根、根级两档合并、paths/glob 重叠去重探针通过；相关 lint 与 doc-anchor-graph 6/6 通过。

- 最终收口面：复审 pass；头注已列 `output-annotations.mjs`；最终 `verify` 与文档门执行后关闭 #125。未提交代码。

## §6 验证与收口（父代理）
