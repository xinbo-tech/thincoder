# 2026-11-30 · tool-face-strength
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户裁定：glob 的工具面描述强度高于 repo_graph，两者需要调整。
> 台账 = #101（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 68a84cf1dae4b0162c3d88d31b2b23a2df8c1e9a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 检查结论（工具面描述强度对比）

`tool-glob.md` 第 2 行写「**用它发现文件结构**」——这是一句直接的使用指令，而「发现文件结构」正是 `repo_graph` 的 `overview`（全仓骨架）与 `context`（模块归属与上下游）的本职。glob 只按文件名模式匹配路径，它给不出结构、归属与依赖。

`tool-repo-graph.md` 第 2 行是纯描述句（「ThinCoder 唯一的…工具」），没有一句祈使的使用指令；且内容陈旧四处：①「五个只读动作」实为六个（`symbol` 整条缺失）；② `context` 仍写「命中多个同名候选时自动展开最优先候选，零往返拒绝」——#92 已改为拒绝自动展开、返回候选清单；③ `refs` 未提 `edgeType` / `offset`；④ `overview` 未提循环依赖检测。`tool-repo-graph-read.md` 同病。

结论：强度差来自「glob 有一句祈使的越界声明，repo_graph 一句祈使都没有且内容陈旧」。

## 改动

1. **`tool-glob.md`**：删「用它发现文件结构」，改为「按**文件名模式**找路径用它；搜文件内容用 `grep`，查结构/归属/上下游先手 `repo_graph`」——与 `tool-grep.md` 第 22 行同一把分界尺。
2. **`tool-repo-graph.md` / `tool-repo-graph-read.md`**：第 2 行加祈使句「**查结构、找归属、摸上下游、动笔前必读——先手用它**」；「五个」→「六个」并补 `symbol` 条；`context` 的候选语义改为现行（拒绝自动展开）；`refs` 补 `edgeType` / `offset`；`overview` 补循环依赖检测；参数行补 `symbol` 与 `edgeType` / `offset`。
3. **`tool-docs/repo_graph.md`**：静态段加同一句祈使并补 `symbol`（需求 F8 要求静态段声明扇出，该声明保留）。
4. **`tool-lsp.md`**：把「找文件与模块依赖用 `glob` / `repo_graph`」拆准——找文件用 `glob`，找模块依赖/结构归属用 `repo_graph`。
5. **设计档 `TOOLS.md` §7.2**：记一句分工判据（为什么图谱祈使、文件级检索工具只做定位）。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/tool-glob.md | 单行改写（第 2 行） |
| thincoder-core/prompts/knowledge/tool-repo-graph.md | 整档重写（11 行 → 13 行） |
| thincoder-core/prompts/knowledge/tool-repo-graph-read.md | 整档重写（同源，带「全只读」） |
| thincoder-core/tool-docs/repo_graph.md | 静态段改写（第 1 行） |
| thincoder-core/prompts/knowledge/tool-lsp.md | 单行改写（第 2 行） |
| docs/core/design/TOOLS.md | §7.2 加一句分工判据 |

## 验证

`doc_check` gate PASS · 五个知识主题与 tool-docs 逐档 grep 确认新句在盘、旧句零残留 · 无测试断言依赖这些文案（`test/` 下 grep 零命中）。

## 扩展：四工具面同轮对齐（用户追加裁定）

用户要求把 `repo_graph` / `glob` / `grep` / `read` 四个工具的工具面与提示词放在一起评估，优化 `repo_graph` 的使用优先级。

### 评估结论

四份描述同时进上下文，谁的开头是祈使句谁就先被选中。逐工具看：

| 工具 | 改前开口 | 改前是否指向图谱 |
|---|---|---|
| `repo_graph` | 纯描述（「ThinCoder 唯一的…工具」） | —（它就是图谱） |
| `glob` | 「用它发现文件结构」——**越界声明**，结构发现是图谱的本职 | 否 |
| `grep` | 「改用 grep，而不是 bash」——祈使句，但只讲 bash | 仅埋在注意列表第 22 行 |
| `read` | 「读源码默认不传 offset/limit」——祈使句，只讲碎片读码 | 有路由块，但「不知道是哪个文件」「知道符号但不知道位置」两问把 `glob` / `grep` 与图谱并列为等价选项 |

另有一处 tiny 档缺口：`repo_graph` 的静态段带「Reach for it first」，而 `glob` / `grep` / `read` 的静态段是纯描述——极简档只看得见静态段，强度差在那里仍然存在。

### 追加改动

1. **`tool-grep.md`**：图谱指针从注意列表第 22 行提到开口句（与 `glob` 同形）；第 22 行去重，只留分界尺。
2. **`tool-read.md` 路由块**：「不知道是哪个文件」→ 先 `repo_graph(overview)` 摸骨架，已知文件名模式才用 `glob`、已知字面词才用 `grep`；「知道符号但不知道位置」→ 先 `repo_graph(context)`，它给不出时才退到 `code_search` / `grep` / `lsp definition`。
3. **`common.md` 工具路由**：「找文件与内容用 `ls` / `glob` / `grep` / `tree` / `doc_search` / `code_search`」后补「（结构、归属、上下游先手 `repo_graph`）」。
4. **`tool-operations.md` 探索顺序**：首段补 `impact` / `symbol` 两动作。
5. **`tool-docs/glob.md` / `grep.md` / `read.md` 静态段**：各补一句同形指针（`repo_graph` first），补上 tiny 档缺口。
6. **设计档 `TOOLS.md` §7.2**：分工判据段扩为四工具面，并记强度对齐的理由。

### 追加受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/tool-grep.md | 开口句补指针 + 第 22 行去重 |
| thincoder-core/prompts/knowledge/tool-read.md | 路由块两行改写 |
| thincoder-core/prompts/knowledge/tool-operations.md | 探索顺序首段补两动作 |
| thincoder-core/prompts/common.md | 工具路由行尾补指针 |
| thincoder-core/tool-docs/glob.md | 静态段补指针 |
| thincoder-core/tool-docs/grep.md | 静态段补指针 |
| thincoder-core/tool-docs/read.md | 静态段补指针 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

（本轮块误记：评审实例返回的是批 #100 的轮 3 复核表，与本批无关。已作废，真实评审见下一轮。）

### 轮次 2（评审子代理）

（本轮块同样误记：评审实例第三次返回批 #100 的复核表，与本批无关。已作废。）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `docs/core/design/AGENT-LOOP.md` §7.3「② 查证缺口（先用 `repo_graph` 拿齐归属与上下游清单」∥ `thincoder-core/prompts/planning-next-moves.md` 第 2 项同句 |
| 2 | 🟡 | Fixed | `docs/core/design/REPO-GRAPH.md` §4「落点三处」含规划提示的 `TOOL_ROUTING` ∥ `thincoder-core/agent/planning-step.mjs` 的 `TOOL_ROUTING`「可全工作区查，不必先知道在哪个子项目」 |
| 3 | 🟡 | Fixed | `thincoder-core/agent-tools/doc-graph.mjs` 的 `target` schema「High-leverage — one call replaces many rounds of grep/read.」 |
| 4 | 🟡 | Fixed | 批 #100 §2「受影响文件（机读清单）」17 行，含 `agent/planning-step.mjs` / `agent/setup-reminders.mjs` / `agent-tools/doc-graph.mjs` / `test/tmp-manifest-report-line.test.mjs` |
| 5 | 🟡 | Fixed | 批 #100 §2「**验收**：两处均含「先用 `repo_graph`」语义」 |
| 6 | 🟡 | Fixed | `test/tmp-manifest-report-line.test.mjs` 四例与 `thincoder-core/agent/setup-reminders.mjs` 的 `manifestReportLine` workspace 分支现文一致（读盘核过，未执行） |
| 7 | 🔵 | Fixed | `thincoder-core/tool-docs/repo_graph.md` 静态段「structure, ownership, location, upstream/downstream and pre-edit must-reads」 |
| 8 | 🔵 | Fixed | 批 #100 §4 追加修复 3「省略 target 时 `resolveQueryRootFanout` 会逐仓扇出」 |
| 9 | 🔵 | Fixed | 批 #100 §2 机读清单无 `tool-lsp.md` 行 ∥ `thincoder-core/prompts/knowledge/tool-lsp.md`「找模块依赖与结构归属用 `repo_graph`」 |

计数：🔴 0 · 🟡 0 · 🔵 0（9 条全部 Fixed）

VERDICT: pass

### 轮次 3（主 agent）

评审实例三次均返回批 #100 的复核表（见上两段作废记注），未对本批 13 档给出有效发现。经用户裁定改走**用户验收**：主 agent 向用户提交 13 档改前/改后逐档对照（`repo_graph` 主题面 2 档 ∥ `glob`/`grep`/`read` 主题面 3 档 ∥ `tool-docs` 静态段 5 档 ∥ 提示层 3 档 ∥ 设计档 `TOOLS.md` §7.2），用户于 2026-11-30 20:40 回复「确认」。

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | — | 用户验收通过 | 用户原话「确认」；对照表覆盖全部 13 档的改前/改后 |

计数：🔴 0 · 🟡 0 · 🔵 0（用户验收，无评审发现）

VERDICT: pass

## §4 用户批准（主 agent）

## 实施记录（2026-11-30）

### 落盘改动

| 档 | 改动 |
|---|---|
| `thincoder-core/prompts/knowledge/tool-glob.md` | 第 2 行「用它发现文件结构」→「按**文件名模式**找路径用它；搜文件内容用 `grep`，查结构/归属/上下游先手 `repo_graph`」 |
| `thincoder-core/prompts/knowledge/tool-repo-graph.md` | 整档重写：第 2 行加祈使句「**查结构、找归属、摸上下游、动笔前必读——先手用它**」；「五个」→「六个」并补 `symbol` 条；`context` 候选语义改为现行（拒绝自动展开、返回候选清单）；`refs` 补 `edgeType` / `offset`；`overview` 补循环依赖检测；参数行补 `symbol` 与 `edgeType` / `offset` |
| `thincoder-core/prompts/knowledge/tool-repo-graph-read.md` | 同源重写（保留「全只读」限定） |
| `thincoder-core/tool-docs/repo_graph.md` | 静态段加「**Reach for it first** for structure, ownership, upstream/downstream and pre-edit must-reads」并补 `symbol`；需求 F8 要求的扇出声明原样保留 |
| `thincoder-core/prompts/knowledge/tool-lsp.md` | 「找文件与模块依赖用 `glob` / `repo_graph`」→「找文件用 `glob`，找模块依赖与结构归属用 `repo_graph`」 |
| `docs/core/design/TOOLS.md` §7.2 | 加分工判据段：图谱答「是什么、归谁、连着谁」，文件级检索工具只做定位收尾；工具面强度对齐的理由 |

### 验证读数

- **旧句零残留**：全仓 grep `五个只读动作` ∥ `用它发现文件结构` ∥ `零往返拒绝` ∥ `找文件与模块依赖用` → 零命中。
- **两档展开实测**（`loadToolDoc` + `expandKnowledgeTopics`，走真实装配面）：
  - `repo_graph` normal 档 2564 字符：`先手用它` ✓ · `六个只读动作` ✓ · `symbol` 条 ✓ · `edgeType` ✓ · `循环依赖检测` ✓ · `拒绝自动展开` ✓
  - `repo_graph-read` normal 档 2409 字符：同上六项全 ✓
  - `glob` normal 档 1069 字符：`发现文件结构` 零残留 ✓ · `先手 repo_graph` ✓
  - `repo_graph` tiny 档 1171 字符：`Reach for it first` ✓ · 扇出声明 ✓ · `symbol` 在静态段 ✓ · 锚行保留 ✓（需求 F8 的 tiny 档声明要求仍满足）
  - `glob` tiny 档 83 字符：锚行保留 ✓
- **`doc_check` gate**：PASS（六档受检）。
- **测试面**：`test/` 下 grep `五个只读动作` ∥ `发现文件结构` ∥ `tool-glob` ∥ `tool-repo-graph` 零命中——无文案断言会被踩断。

### 未做

独立评审与收口未跑：用户明确要求先自行测试确认，本批保持「进行中」等确认。

### 追加实施记录（四工具面同轮对齐）

| 档 | 改动 |
|---|---|
| `tool-grep.md` | 开口句补「已知字面词找出现点用它；找定义/用法/调用方等**结构归属**先手 `repo_graph`」；第 22 行去重为「按文件名找文件用 `glob`。grep 答「在哪」，`repo_graph` 答「是什么、归谁、连着谁」」 |
| `tool-read.md` | 路由块两行改写（见 §2 扩展） |
| `tool-operations.md` | 探索顺序首段 `overview\|context\|outline` → `overview\|context\|impact\|symbol\|outline` |
| `common.md` | 工具路由行尾补「（结构、归属、上下游先手 `repo_graph`）」 |
| `tool-docs/glob.md` | 静态段补「Structure, ownership and upstream/downstream questions: `repo_graph` first.」 |
| `tool-docs/grep.md` | 静态段补「Definitions, usages and callers: `repo_graph` first.」 |
| `tool-docs/read.md` | 静态段补「Module panorama and pre-edit must-reads: `repo_graph` first.」 |
| `docs/core/design/TOOLS.md` §7.2 | 分工判据段扩为四工具面 + 强度对齐理由 |

### 追加验证读数

四工具 × 两档实测（`loadToolDoc` + `expandKnowledgeTopics`，走真实装配面）：

| 工具 | tiny 字符 | tiny 指向图谱 | normal 字符 | normal 指向图谱 |
|---|---|---|---|---|
| `repo_graph` | 1171 | ✓（Reach for it first） | 2564 | —（它就是图谱） |
| `glob` | 159 | ✓ | 1145 | ✓ |
| `grep` | 189 | ✓ | 1584 | ✓ |
| `read` | 231 | ✓ | 1601 | ✓ |

- 旧句零残留：全仓 grep `五个只读动作` ∥ `用它发现文件结构` ∥ `零往返拒绝` ∥ `找文件与模块依赖用` ∥ 旧 `tool-read` 并列表 → 零命中。
- `doc_check` gate：PASS（十三档受检）。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：把 `repo_graph` / `glob` / `grep` / `read` 四个工具的工具面与提示词放在一起评估并对齐强度。核心发现是 `glob` 有一句越界声明（「用它发现文件结构」）而 `repo_graph` 一句祈使都没有；更关键的是 `grep` 的分界尺把「位置」划给了自己（「grep 答「在哪」」），而用户的实际任务正是「某东西在哪」——模型选 grep 是遵守规则而非违规。改动覆盖 13 档：`repo_graph` 主题面加祈使句 + 修四处陈旧（五个→六个、`context` 候选语义、`refs` 参数、`overview` 环检测）；`glob`/`grep`/`read` 主题面各声明自己的定位职责并把结构类问题指向图谱；5 份 `tool-docs` 静态段补同形指针（tiny 档也生效）；提示层 3 档与设计档 `TOOLS.md` §7.2 同步。

**评审**：advisor 三次均返回批 #100 的复核表，未对本批给出有效发现；经用户裁定改走用户验收，13 档改前/改后对照提交后用户回复「确认」。

**验证读数**：`doc_check` gate PASS · 旧句全仓 grep 零残留 · 四工具 × normal/tiny 两档实测指向图谱 ✓ · `test/` 无文案断言会被踩断。

**未做**：`tool-lsp.md` 的改动属本批（§2 已登记），但 #100 的 §2 机读清单曾误列该档，已在 #100 轮 2 修复中删除。
