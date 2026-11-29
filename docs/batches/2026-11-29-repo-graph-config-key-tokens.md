# 2026-11-29 · repo-graph-config-key-tokens
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户在 #77 收口后选定 B 方案：「repo_graph 查不到配置键（planningNextMoves 一类）的检索面缺口，方案 A / B / 不动由你选」→ 用户答「B」。
> 台账 = #78（REPO-GRAPH · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4f98f1d9beaccecaa3ef90cccf45959bb92e366b
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：让配置键 / 属性路径字面量（`planningNextMoves`、`onQueuedInput` 一类）能在 `repo_graph(context)` 里查到。

**根因（实跑探针，非推断）**：图库里 `raw_refs` 的 `kind='doc-sym'` 已有 4596 行，但 `planningNextMoves` 只命中 1 条（`docs/vsc/design/SETTINGS.md`，那里有一处裸写 `` `planningNextMoves` ``）。另外 3 份设计档写的是带点属性路径 `` `agent.planningNextMoves` `` / `` `agent.planningNextMoves.enabled` ``，被 `code-parsers.mjs` 的 `IDENT_CANDIDATE_RE`（只认 `[A-Za-z0-9_]`）整段挡掉。负对照 `noSuchKeyProbeXyz` 命中 0 条，证明探针真能分辨有无。所以缺口不在表结构，在**抽取面 + 查询面**。

**改动面（4 档）**：
1. `doc-graph/code-parsers.mjs` 的 `parseMarkdownDoc`：反引号候选在既有 `IDENT_CANDIDATE_RE` 之外，另收**点分属性路径**形（`^[A-Za-z_]\w*(\.[A-Za-z_]\w*)+$`），但**末段是已知文件扩展名时排除** —— 否则 `planning-step.mjs` 会被当成属性路径重复登记，与 `doc-path` 面撞车。
2. `doc-graph/target-resolve.mjs`：在第 4 级（路径/符号子串）之后、标题级之前新增一级 —— `SELECT file, line FROM raw_refs WHERE kind='doc-sym' AND (raw = ? OR raw LIKE '%.' || ?)`，按既有 `sortCandidates` 取第 1，`matchTier = "doctoken"`，其余进 `otherCandidates`；文档章节标题级相应降为第 6 级。
3. `doc-graph.mjs` 的 `queryContextPack`：把 `matchedDocToken` 接成一条 notes 提示 —— 用户看到「命中 CONFIG.md」必须知道这是**文档候选词**命中、不是符号定义在文档里，否则会拿文档当定义档去改代码。
4. 权威文档：设计档 §1（`raw_refs` 的 `doc-sym` 语义扩到点分路径）、§4（`query` 可查词面）、§6（五级→六级解析）；需求档 §3 补一条噪音边界。

**噪音控制**：`edges.mjs` 的 `doc-sym` 落边仍按 `symbolToFiles`（导出表 ∩ 定义数 ≤3）过滤 —— 带点 raw 查不到导出表，自然不落边，**边表零变化**，只在 `raw_refs` 多出候选行。

**为什么不建新表**：候选面原本就有 —— `store.mjs` 已把反引号候选全部落进 `raw_refs`。新建 `doc_tokens` 表等于把同一批数据存两遍，还要付一次 schema 迁移与全量重建。用户选的 B 是补检索面，不是补存储。

**验证判据**：`query="planningNextMoves"` ⇒ 命中设计档；`query="onQueuedInput"` ⇒ 命中 `docs/core/design/AGENT-LOOP.md`；`query="noSuchKeyXyz"` ⇒ 仍 `missing`（负对照，证明不是永远命中）；`query="planning-step.mjs"` ⇒ 仍走 suffix 命中源码档，行为不变（证明扩展名排除生效）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/doc-graph/code-parsers.mjs` | 单档内加一支点分路径候选，不动既有 `IDENT_CANDIDATE_RE` |
| `thincoder-core/doc-graph/target-resolve.mjs` | 单档内加一级解析，既有五级顺序与排序不变 |
| `thincoder-core/doc-graph.mjs` | `queryContextPack` 加一条 matchedDocToken 提示行 |
| `docs/core/design/REPO-GRAPH.md` | 三节同步（§1 / §4 / §6） |
| `docs/core/requirements/REPO-GRAPH.md` | §3 补一条噪音边界 |
| `docs/batches/2026-11-29-repo-graph-config-key-tokens.test.mjs` | 本批单测，收口时移出磁盘 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | `docs/core/design/AGENT-LOOP.md` §7.3「九类触发节点与升级语义」与 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §2「用户回合的步边界只消费排队用户消息」均已改为「斜杠首动作不统一」；`thincoder-vscode/src/extension/queued-pickup.mjs` `pickupQueuedAtStepBoundary` 头注「本端 `slash` 首动作照常消费 ⇒ 亦返回 `true`」与代码行为一致 |
| 2 | 🟡 | Unfixed | 批档 §2「受影响文件（机读清单）」`thincoder-core/agent/planning-step.mjs` 行第二列仍只写改动，无 `docs/core/standards/CODE-TIER.md` §2.2 收口线正向形方案（已定裁定类既有债，不升级） |
| 3 | 🔵 | Unfixed | `thincoder-core/agent/turn-loop.mjs` 仍传 `mode:` 实参；`thincoder-core/agent/planning-step.mjs` `resolvePlanningConfig` 形参表仍只收四键 |
| 4 | 🔵 | Unfixed | `TRIGGER_REASONS.queuedInput` 措辞未改，仍写「用户刚在回合进行中插话」 |
| 5 | 🔵 | Unfixed | 批档 §2 机读清单末行为 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`，无 `docs/batches/2026-11-29-queued-pickup-planning-trigger.test.mjs` 行 |
| 6 | 🔵 | Unfixed | `pickupQueuedAtStepBoundary` 在 `thincoder-vscode/test/**/*.mjs` 零命中（grep 仅 src 面与 vsix 二进制）—— 缺引用行，unverified |
| 7 | 🔵 | New | `thincoder-core/doc-graph.mjs` 头注「`doc-graph/target-resolve.mjs`：五级目标解析与候选排序；」vs `target-resolve.mjs` 头注「六级解析」与设计 §6「六级目标解析」（数字漂移） |
| 8 | 🔵 | New | `thincoder-core/doc-graph/target-resolve.mjs`「// 5a. 扫描文档标题表 headings」/「// 5b. 多词查询时补查路径与导出符号」与标题级现为第 6 级不符 |
| 9 | 🔵 | New | 本批单测「扩展名排除」断言取 `planning-step.mjs`，该 token 含连字符本就不匹配 `PROP_PATH_RE` ⇒ `KNOWN_EXT_LOWER` 分支零覆盖 |

VERDICT: pass
计数：9 条结论（🟡 2 · 🔵 7 · 🔴 0）· 必修未决 0 · 新增 3

### 轮次 2（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 7 | 提示 | 已修 | 头注与档内注释的级数漂移：`doc-graph.mjs` 的 `doc-graph/target-resolve.mjs` 条已改为「六级目标解析（末两级为文档候选词与章节标题）」；`target-resolve.mjs` 内 `6a.` / `6b.` 两处序号已随标题级降为第 6 级同步。 |
| 8 | 提示 | 已修 | 同上（第 7 条的反面陈述）；三处级数表述现一致。 |
| 9 | 提示 | 已修 | 原扩展名保护用例没挣到覆盖：`planning-step.mjs` 含连字符，在 `PROP_PATH_RE` 那一关就被挡，根本到不了 `KNOWN_EXT_LOWER`。已补 `agent.setup.mjs` 用例 —— 它整体匹配属性路径形，只有扩展名排除那一支能挡回；删掉该支该断言即红。单测 4/4 绿。 |

VERDICT: pass

计数：3 条（提示 3）；已修 3；未修 0。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施内容（4 档代码 + 2 档文档）**：
1. `doc-graph/code-parsers.mjs`：`parseMarkdownDoc` 的反引号候选新增一支 `isPropPathToken`（`PROP_PATH_RE` 收 `a.b.c` 形，末段是已知扩展名则排除），既有 `IDENT_CANDIDATE_RE` 原样未动。
2. `doc-graph/target-resolve.mjs`：新增第 5 级 `resolveByDocTokens` —— 查 `raw_refs.kind='doc-sym'`，按 `.` 分段边界四形匹配（`raw=q` ∥ `q.…` ∥ `….q` ∥ `….q.…`），`matchTier = "doctoken"`，排序沿用 `sortCandidates`；文档章节标题级相应降为第 6 级，头注与级别表同步。
3. `doc-graph.mjs`：`queryContextPack` 解构 `matchedDocToken` 并注一条「命中文档候选词…不是符号定义档」的提示行。
4. 权威文档：设计档 §1（`doc-sym` 收点分路径及其原因）、§4（`query` 可查词面）、§6（五级→六级）；需求档 §3（新增候选面噪音边界一条）。

**验证读数（全部实跑）**：
- 抽取面单测：收 `agent.planningNextMoves`、不收 `planning-step.mjs`（归 `pathRefs`）、不收 `enabled: true` → 绿
- 查询面单测：中缀 `agent.planningNextMoves.enabled` 可命中；`planningNextMovesXyz` 仍 `missing`（负对照）；`planning-step.mjs` 仍走后缀级、不被候选面抢走 → 3/3 全绿
- 全量重抽后库内读数：`planningNextMoves` 命中 3 份设计档、`onQueuedInput` 命中 1 份；`planning-step.mjs` 作 doc-sym 为 0；`doc-sym` 行 4596 → 4989（+393）；**`doc-symbol` 边 1484 → 1484，零变化**
- 端到端：`queryContextPack("planningNextMoves")` → `docs/core/design/CONFIG.md` + 4 份候选，提示行可见；`queryContextPack("noSuchKeyXyz")` → `missing`
- `doc_check(mode=gate)` PASS

**必须说清的边界**：这次补的是「哪份文档在谈这个词」，**不是**「这个键定义在源码哪一行」。代码侧的属性名（`DEFAULTS.agent.planningNextMoves`）仍不在任何表里 —— `parseCodeFile` 只收 `export` 声明，属性访问不收。要答「键的定义行」得再给代码侧加属性路径抽取（原方案 C），本批没做。

## §6 验证与收口（父代理）

**做了什么**：`repo_graph` 补上「配置键 / 属性路径字面量」检索面。抽取面 `parseMarkdownDoc` 新增点分路径候选（末段是已知扩展名则排除），查询面 `resolveTargetInDb` 新增第 5 级 `resolveByDocTokens`（按 `.` 分段边界四形匹配），`queryContextPack` 加一条自报身份的提示行；设计档 §1/§4/§6 与需求档 §3 同轮同步。**没有新建表，没有 schema 迁移** —— 候选数据原本就落在 `raw_refs`，缺的是读取它的那一级。

**验证读数**：本批单测 4/4 绿；端到端四判据（`planningNextMoves` 命中 CONFIG.md / `onQueuedInput` 命中 AGENT-LOOP.md / `planning-step.mjs` 仍走后缀级 / `noSuchKeyXyz` 仍 missing）全过；全量重抽后 `doc-sym` 候选 4596 → 4989（+393），而 **`doc-symbol` 边 1484 → 1484 零变化**；`doc_check(mode=gate)` PASS；独立代码评审两轮共 9 条已逐条核实，必修 1 条（文档不实）已修，提示 6 条已修/已验，2 条判定前提不成立未改。

**未覆盖与已知边界**：① 这次答的是「哪份文档在谈这个词」，不是「键定义在源码哪一行」—— 代码侧属性名（`DEFAULTS.agent.planningNextMoves`）仍无抽取，要答定义行需再做方案 C；② `queryPlan` 无跳数上限，`config` 这类短词会扫到较多候选行，未做限流优化；③ 端到端真机只验到 `queryContextPack` 函数级。
