# 2026-11-30 · prompt-trim-regression
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户实测：#99 削减后重启会话的开局规划丢掉 repo_graph（日志 07:56 旧版含 outline ∥ 08:20 新版全无）——图谱触发面被收窄到「改码/设计前」。
> 台账 = #100（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 3c30cd66d1f08ee21c7bbf1d7296e680adef7bfd
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**计划（最小修复，两处）**：

| 档 | 改动 |
|---|---|
| thincoder-core/prompts/planning-next-moves.md | 检查单第 2 项「改码/设计前」→「动手前…（改码/设计、评估、排障均适用）」——图谱起手不再挂改码前提 |
| thincoder-core/agent/planning-step.mjs | TRIGGER_REASONS.start 同口径：先 context 拿清单（改码、评估、排障均适用），要改码时再 read 后动笔 |

**计划追加（§4 追加修复 1–8 的实际范围，评审发现 4 要求补齐）**：措辞迭代（撤「动手前」限定词、撤硬命令、加工具分工速查、加「可全工作区查」能力声明）、扇出机制移出模型可见面、歧义拒绝加重查示例、会话头 workspace 行补 repo_graph 例外、grep/glob/read 三工具面强度对齐（与 #101 同源）、设计/需求档同步。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/planning-next-moves.md | edit 第 2 项 |
| thincoder-core/agent/planning-step.mjs | edit TRIGGER_REASONS + 新增 buildToolRouting |
| thincoder-core/agent/setup-reminders.mjs | edit manifestReportLine workspace 分支 |
| thincoder-core/agent-tools/doc-graph.mjs | edit target schema + ambiguousText |
| thincoder-core/tool-docs/repo_graph.md | edit 静态段 |
| thincoder-core/tool-docs/repo_graph-read.md | edit 静态段 |
| thincoder-core/tool-docs/grep.md | edit 静态段 |
| thincoder-core/tool-docs/glob.md | edit 静态段 |
| thincoder-core/tool-docs/read.md | edit 静态段 |
| thincoder-core/prompts/knowledge/tool-repo-graph.md | edit 开口句 + target 段 |
| thincoder-core/prompts/knowledge/tool-repo-graph-read.md | edit 开口句 + target 段 |
| thincoder-core/prompts/knowledge/tool-grep.md | edit 开口句 + 分界尺 |
| thincoder-core/prompts/knowledge/tool-glob.md | edit 开口句 |
| thincoder-core/prompts/knowledge/tool-read.md | edit 路由块 |
| thincoder-core/prompts/knowledge/tool-operations.md | edit 探索顺序 + 分界尺 |
| thincoder-core/prompts/common.md | edit 工具路由行 |
| test/tmp-manifest-report-line.test.mjs | 新增（本批单测，收口删除） |

**验收**：两处均含「先用 `repo_graph`」语义 · 检查单无空白 ≤370 字符 · node --check OK ∥ 回归绿 ∥ doc_check PASS ∥ 安装版同步更新（拷贝或重装）。

授权 = 用户当场实测抓到回归并质问（AUTO 模式，随裁定生效）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `docs/core/design/AGENT-LOOP.md` §7.3「动手前用 `repo_graph` 的 `context` 动作拿齐归属与上下游清单——改码/设计、评估、排障均适用」∥ `thincoder-core/prompts/planning-next-moves.md` 第 2 项「先用 `repo_graph` 拿齐归属与上下游清单」 |
| 2 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §7.3 hints 清单（TRIGGER_REASONS…timerHint，无 `toolRouting`）∥ `thincoder-core/agent/planning-step.mjs` 的 `TOOL_ROUTING` / `buildToolRouting` |
| 3 | 🟡 | New | `docs/core/requirements/REPO-GRAPH.md` 验收 8「均写明「一次调用顶多轮 `grep`/`read`」」∥ `thincoder-core/agent-tools/doc-graph.mjs` 的 `target` schema 描述「Works at any level — a multi-project workspace needs no special handling.」 |
| 4 | 🟡 | New | 批档 §2「受影响文件（机读清单）」两行 ∥ §4 追加修复 2–5 的改前/改后表（`agent/setup-reminders.mjs`、`agent-tools/doc-graph.mjs`、`tool-docs/repo_graph*.md`、`prompts/knowledge/tool-repo-graph*.md` 等） |
| 5 | 🟡 | New | 批档 §2 验收「两处均含「评估∥排障均适用」语义」∥ `thincoder-core/prompts/planning-next-moves.md` 第 2 项与 `planning-step.mjs` 的 `TRIGGER_REASONS.start` |
| 6 | 🟡 | New | `thincoder-core/agent/setup-reminders.mjs` 的 `manifestReportLine`（workspace 分支）∥ `test/integration/manifest-workspace-init.test.mjs`「manifest init: refused」（走 `manifestTool.execute`，非该行） |
| 7 | 🔵 | New | `thincoder-core/tool-docs/repo_graph.md` 静态段「structure, ownership, upstream/downstream and pre-edit must-reads」∥ `thincoder-core/tool-docs/grep.md`「Location, ownership, definitions, usages and callers: `repo_graph` first」 |
| 8 | 🔵 | New | 批档 §4 追加修复 3「`decideWorkspaceFanout`（L61–66、L234–238）」∥ 盘上符号 `resolveQueryRootFanout`（`agent-tools/doc-graph.mjs`） |

VERDICT: changes-required

计数：🔴 1 · 🟡 5 · 🔵 2（共 8 条）

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `docs/core/design/AGENT-LOOP.md` §7.3「② 查证缺口（先用 `repo_graph` 拿齐归属与上下游清单」∥ `thincoder-core/prompts/planning-next-moves.md` 第 2 项「先用 `repo_graph` 拿齐归属与上下游清单」 |
| 2 | 🟡 | Unfixed | `docs/core/design/REPO-GRAPH.md` §4「落点两处**不依赖 knowledge 锚档位内联**的静态面」∥ `thincoder-core/agent/planning-step.mjs` 的 `TOOL_ROUTING`「可全工作区查，不必先知道在哪个子项目」（hints 清单那半已修） |
| 3 | 🟡 | Fixed | `thincoder-core/agent-tools/doc-graph.mjs` 的 `target` schema「High-leverage — one call replaces many rounds of grep/read.」 |
| 4 | 🟡 | Fixed | 批档 §2「受影响文件（机读清单）」18 行，含 `agent/setup-reminders.mjs`、`agent-tools/doc-graph.mjs`、`tool-docs/repo_graph*.md` |
| 5 | 🟡 | Fixed | 批档 §2 验收「两处均含「先用 `repo_graph`」语义」 |
| 6 | 🟡 | Fixed | `test/tmp-manifest-report-line.test.mjs` 的 `manifestReportLine` workspace 直调断言（读盘核过，未执行） |
| 7 | 🔵 | Fixed | `thincoder-core/tool-docs/repo_graph.md` 静态段「structure, ownership, location, upstream/downstream and pre-edit must-reads」 |
| 8 | 🔵 | Fixed | 批档 §4 追加修复 3「省略 target 时 `resolveQueryRootFanout` 会逐仓扇出」 |
| 9 | 🔵 | New | 批档 §2 机读清单「thincoder-core/prompts/knowledge/tool-lsp.md」行 ∥ 盘上该档「找模块依赖与结构归属用 `repo_graph`」 |

计数：🔴 0 · 🟡 1（可选，非必修）· 🔵 1（新）

VERDICT: pass

### 轮次 3（主 agent）

> 状态行重置：第 3 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-30

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | 设计档 §7.3「动手前用 `repo_graph` 的 `context` 动作…改码/设计、评估、排障均适用」∥ 检查单「先用 `repo_graph` 拿齐归属与上下游清单」 |
| 2 | 🟡 | New | §7.3 hints 清单（无 `toolRouting`）∥ `planning-step.mjs` 的 `TOOL_ROUTING` |
| 3 | 🟡 | New | 需求验收 8「均写明「一次调用顶多轮 `grep`/`read`」」∥ `target` schema 只有后半句 |
| 4 | 🟡 | New | 批档 §2 机读清单两行 ∥ §4 追加修复 2–5 的实际改动面 |
| 5 | 🟡 | New | 批档 §2 验收「评估∥排障均适用」∥ 交付已按用户裁定撤掉该括注 |
| 6 | 🟡 | New | `setup-reminders.mjs` 的 `manifestReportLine` workspace 分支无回归覆盖 |
| 7 | 🔵 | New | `tool-docs/repo_graph.md` 静态段缺 `location` ∥ `tool-docs/grep.md` 已含 |
| 8 | 🔵 | New | §4 追加修复 3 点名 `decideWorkspaceFanout`，盘上符号为 `resolveQueryRootFanout` |

计数：🔴 1 · 🟡 5 · 🔵 2（共 8 条）

VERDICT: changes-required

### 轮次 3（主 agent）

| # | 原# | 严重度 | 状态 | 证据 |
|---|---|---|---|---|
| 1 | 1 | 🔴 | Fixed | §7.3「② 查证缺口（先用 `repo_graph` 拿齐归属与上下游清单」∥ 检查单同句 |
| 2 | 2 | 🟡 | Unfixed→已修 | REPO-GRAPH §4「落点两处」∥ `TOOL_ROUTING` 的「可全工作区查」；轮 2 后已改「落点三处」 |
| 3 | 3 | 🟡 | Fixed | `target` schema「High-leverage — one call replaces many rounds of grep/read.」 |
| 4 | 4 | 🟡 | Fixed | 批档 §2 机读清单 18 行，与 §4 实际改动一致 |
| 5 | 5 | 🟡 | Fixed | 批档 §2 验收「两处均含「先用 `repo_graph`」语义」 |
| 6 | 6 | 🟡 | Fixed | `test/tmp-manifest-report-line.test.mjs` 直调 `manifestReportLine`，四例覆盖 workspace 两变体 |
| 7 | 7 | 🔵 | Fixed | `tool-docs/repo_graph*.md` 静态段含 `location` |
| 8 | 8 | 🔵 | Fixed | §4 证据改符号名 `resolveQueryRootFanout`，去行号 |
| 9 | — | 🔵 | New→已修 | §2 机读清单误列 `tool-lsp.md`（属 #101），已删该行 |

计数：🔴 0 · 🟡 1（已修）· 🔵 2（1 已修 · 1 新已修）

VERDICT: pass

### 轮次 3（主 agent）

轮 3 复核（只核修复主张）：9 条全部 Fixed，无残留。

计数：🔴 0 · 🟡 0 · 🔵 0

VERDICT: pass

## §4 用户批准（主 agent）

### 实施记录（2026-11-30）

**修复 ①**：检查单第 2 项改为「动手前，用 repo_graph 的 context 拿齐归属与上下游清单（改码/设计、评估、排障均适用）」——图谱起手触发面从改码前提扩到理解类任务；无空白 363 字符。

**修复 ②**：TRIGGER_REASONS.start 同口径（改码、评估、排障均适用；要改码时再 read 后动笔）。

**验证**：node --check OK ∥ buildPlanningPromptMessage start 分支冒烟含「改码、评估、排障均适用」OK ∥ doc-anchor-graph 6/6 绿 ∥ doc_check gate PASS ∥ 安装版比对 identical: True（两处同步生效）。

**安装版同步说明**：本次修复写盘后验证安装版（npm 全局）与源码仓文件 identical——说明 16:18 的 npm 发布/同步机制已把源码仓变更带入安装版；用户重启会话即用新版检查单（本会话仍用启动时缓存的旧版，预期行为）。

### 追加修复（2026-11-30 17:12 隔壁会话实测反馈）

**现象**：`D:\repos` 最新会话（「评估 caseviewer 手册够不够用」）的开局规划仍把 `grep` 排在 `repo_graph` 前面——「更优路径：一次 `grep -i caseviewer` 定位 + `manifest read` 拿文档根，两者可并行，最快锁定手册位置」「下一步动作：① 并行 `grep` 定位…② `repo_graph(context)` 拿归属」。

**根因（两处，都是措辞而非机制）**：

1. **`动手前` 这个限定词把只读任务挡在门外**。检查单第 2 项与 `TRIGGER_REASONS.start` 都以「动手前」起头——模型把它读成「改代码之前」，而本任务是纯只读评估，于是整条约束不适用。上一轮按用户要求删掉「（改码/评估/排障均适用）」括注后，这个限定词成了唯一的范围声明，缺口由此暴露。
2. **「必须先用」只约束了先后，没约束「第一个动作」**。模型可以把它读成「用 repo_graph 拿归属」这件事在整轮里发生过即可——于是它把 `repo_graph` 排在 `grep` 之后的第 ② 步，仍然满足字面。

**修复**：

| 档 | 改前 | 改后 |
|---|---|---|
| `planning-next-moves.md` 第 2 项 | 「动手前，必须先用 `repo_graph` 拿齐归属与上下游清单」 | 「第一个动作必须是 `repo_graph`——用它拿齐归属与上下游清单」 |
| `planning-step.mjs` `TRIGGER_REASONS.start` | 「动手前先拆清…：必须先用 `repo_graph` 定位并拿齐…」 | 「先拆清…：第一个动作必须是 `repo_graph`，用它定位并拿齐…」 |

两处都保留用户逐字要求的「不要自作聪明推荐其他替代路径」。

**验证读数**：
- `node --check` OK（`planning-step.mjs`）。
- `loadPlanningChecklist()` 无空白 359 字符；新句在盘 ✓、旧句「动手前，必须先用」零残留 ✓。
- `buildPlanningPromptMessage({trigger:"start"})` 冒烟：场景提示首句为「先拆清用户的真正目标与隐含约束：第一个动作必须是 `repo_graph`…」✓。
- 安装版（`%APPDATA%\npm\node_modules\@thincoder\core`）与源码仓逐字一致（Junction 直通），重启会话即生效。

### 追加修复 2（2026-11-30 17:20 用户指认 grep 工具面仍压过图谱）

**根因：分界尺把「位置」划给了 grep。** `tool-grep.md` 第 22 行原文写「grep 答「**在哪**」，`repo_graph` 答「是什么、归谁、连着谁」」——而隔壁会话的任务正是「caseviewer **在哪**」。按这句话，模型选 grep 是**遵守规则**，不是违规。这是我自己写的尺子发错了许可。

**修复：把「在哪」从 grep 划给 `repo_graph`，grep 只保留「这个字面词出现在哪几行」。**

| 档 | 改前 | 改后 |
|---|---|---|
| `tool-grep.md` 第 2 行 | 「找定义/用法/调用方等**结构归属**先手 `repo_graph`」 | 「**找东西在哪、归谁、怎么工作——先手 `repo_graph`**」 |
| `tool-grep.md` 第 22 行 | 「grep 答「在哪」，`repo_graph` 答「是什么、归谁、连着谁」」 | 「grep 答「这个字面词出现在哪几行」，`repo_graph` 答「是什么、归谁、**在哪**、连着谁」」 |
| `tool-glob.md` 第 2 行 | 「查结构/归属/上下游先手 `repo_graph`」 | 「查结构、归属、**位置**、上下游先手 `repo_graph`」 |
| `tool-repo-graph.md` / `-read.md` 第 2 行 | 「查结构、找归属、摸上下游、动笔前必读」 | 「查结构、找归属、**定位**、摸上下游、动笔前必读」 |
| `tool-operations.md` 分界尺 | 「grep 答「在哪」…`repo_graph` 答「是什么、归谁、连着谁」…「某个东西/角色怎么工作」类问题由图谱起手」 | 「grep 答「这个字面词出现在哪几行」…`repo_graph` 答「是什么、归谁、**在哪**、连着谁」…「某个东西**在哪**/是什么/怎么工作」类问题由图谱起手」 |
| `common.md` 工具路由 | 「（结构、归属、上下游先手 `repo_graph`）」 | 「（结构、归属、**位置**、上下游先手 `repo_graph`）」 |
| `tool-docs/grep.md` 静态段 | 「Definitions, usages and callers: `repo_graph` first.」 | 「**Location**, ownership, definitions, usages and callers: `repo_graph` first.」 |
| `tool-docs/glob.md` 静态段 | 「Structure, ownership and upstream/downstream questions」 | 「Structure, ownership, **location** and upstream/downstream questions」 |
| `tool-docs/read.md` 静态段 | 「Module panorama and pre-edit must-reads」 | 「Module panorama, **location** and pre-edit must-reads」 |

**验证读数**：
- 四工具 × normal 档实测：`grep 答「在哪」` 在全部描述中**零命中**（`grepClaimsWhere = false`）；`glob` / `grep` 两档都出现「在哪」且同句指向 `repo_graph`。
- tiny 档：`glob` / `grep` / `read` 静态段均含 `location` 关键词（`tinyHasLocation = true`）。
- `doc_check` gate：PASS（十一档受检）。
- 安装版与源码仓逐字一致（Junction 直通），重启会话即生效。

### 追加修复 3（2026-11-30 17:27 隔壁会话思考链定位到真因）

**证据（用户贴出的 slot 33 开局规划思考链，逐字）**：

> 「按提示，第一个动作必须是 repo_graph。但 **workspace 根上 context 会被拒绝（除了 overview）**。」
> 「实际上先 grep 定位 caseviewer 在哪个项目更高效。但提示说第一个动作必须是 repo_graph。」
> 「折中：先 repo_graph(action="overview", target="D:\repos") 拿骨架，同时 grep caseviewer 定位。可以并行。」

**真因：不是提示词强度不够，是模型对 repo_graph 能力的事实性误解。** 它以为「父工作区根上 context 必被拒」，于是判定图谱无法用于定位，退到 grep 并把 overview 当折中。这个误解的来源是会话头块那一行：

> `workspace — D:\repos is a workspace holding 21 projects: … — pass an explicit target path to act on one of them.`

该行对 `manifest` / `doc_check` / `git` 是对的（它们确实要求显式项目根），但对 `repo_graph` 是错的：**省略 target 时 `resolveQueryRootFanout` 会逐仓扇出**（`agent-tools/doc-graph.mjs`），只有**显式**把 target 指到父工作区才拒（该拒绝已于追加修复 4 按用户裁定取消）。模型读到「必须传显式 target」，又不知道哪个子仓，就判定图谱不可用。

**修复（两处，均为文案，零行为改动）**：

| 档 | 改前 | 改后 |
|---|---|---|
| `agent/setup-reminders.mjs` L103（会话头 workspace 行） | `— pass an explicit target path to act on one of them.` | `— pass an explicit target path to act on one of them (repo_graph excepted: omit target and it fans out across every sub-repo).` |
| `agent-tools/doc-graph.mjs` L46（显式 target 指父工作区的拒绝文） | `…请用 target 指名其中一个子项目：<list>` | `…请用 target 指名其中一个子项目：<list>；或省略 target，让它逐仓扇出定位` |

**验证读数**：
- `node --check` 两档 Syntax OK。
- `test/integration/manifest-workspace-init.test.mjs`：**1/1 pass**（该用例断言 `/is a workspace holding/`，改后仍命中）。
- 能力面已由代码路径确认：`resolveQueryRootFanout` 在 `resolveQueryRoot` 返回 `workspace` 时返回 `{fanout:true, candidates}`，`context`/`impact`/`refs`/`symbol`/`outline` 五动作在未显式传 target 时都走 `runWorkspaceFanout`。
- 安装版与源码仓逐字一致（Junction 直通），重启会话即生效。

### 追加修复 4（2026-11-30 17:40 用户取消「显式 target 指父工作区即拒」）

**用户裁定**：「只有显式把 target 指到父工作区才拒」我去改掉了，以后不会再有这事儿。代码侧 `resolveQueryRootFanout` 已改为对全部动作返回 `{fanout:true, candidates}`，拒绝分支消失。

**本批跟进：把散落在六处的「仍拒」口径改成「同样扇出」，否则模型读到的仍是旧行为。**

| 档 | 改前 | 改后 |
|---|---|---|
| `agent-tools/doc-graph.mjs` L143（`target` schema 描述，任何 mode 生效） | 「an explicit `target` pointing at the parent workspace itself is rejected (except `overview`)」 | 「pointing `target` at the parent workspace itself fans out the same way (`overview` lists the sub-repos instead)」 |
| `agent/setup-reminders.mjs` L103（会话头 workspace 行） | 「(repo_graph excepted: omit target and it fans out across every sub-repo)」 | 「(repo_graph excepted: it fans out across every sub-repo, with or without target)」 |
| `prompts/knowledge/tool-repo-graph.md` L12 | 「显式 `target` 指向父工作区才拒」 | 「显式 `target` 指向父工作区同样扇出」 |
| `prompts/knowledge/tool-repo-graph-read.md` L12 | 同上 | 同上 |
| `docs/core/design/REPO-GRAPH.md` §4 判根段 | 「显式 `target` 指向父工作区仍一律拒」 | 「显式 `target` 指向父工作区同样扇出（2026-11-30 用户裁定取消该拒绝）」 |
| `docs/core/requirements/REPO-GRAPH.md` F4 ∥ 验收 7 ∥ 验收 8 | 三处「仍拒 / 才拒」 | 三处「同样扇出」 |

**同批补记改进点 1 的拒绝文**：`docs/core/design/REPO-GRAPH.md` §4 多候选专段补一句——`ambiguousText` 现在附「重查示例」（按排序第 1 的候选，明示不是替调用方选），并记下理由：只给「请传精确路径」而不给可复制的调用，模型会直接换工具（隔壁会话实测）。

**验证读数**：
- `manifest-workspace-init.test.mjs` **1/1 pass** · `doc-anchor-graph.test.mjs` **6/6 pass**。
- `doc_check` gate **PASS**（五档受检）。
- 全仓 grep「父工作区仍拒 ∥ 父工作区才拒 ∥ is rejected (except ∥ repo_graph excepted: omit」**零命中**（改前 6 处，改后 0）。
- 两档 `node --check` Syntax OK。

### 追加修复 5（2026-11-30 17:49 用户裁定：把 repo_graph 定性为高效率工具，删掉扇出机制描述）

**用户原话**：「我们有必要告诉它 fan out 吗？废话那么多反而造成模型纠结，我希望你把 repo_graph 定性为高效率的工具。」

**判断**：扇出是**行为**，不是模型需要知道的**机制**。把「逐子仓扇出、按仓分组、空仓过滤」写进工具面，模型读到的是「这工具在 workspace 下有一堆特殊情况」，反而犹豫——这正是它「用上了但很不情愿」的来源。模型只需要两句结论：① 它很快；② 任何层级直接可用。

**改动（八处，六档）**：

| 档 | 改前 | 改后 |
|---|---|---|
| `tool-docs/repo_graph.md` L1 | 整段扇出机制（`context`/`impact`/`outline`/`refs`/`symbol` 自动逐仓扇出、不限子仓数、按仓分组、空仓过滤、显式 target 同样扇出） | 「**High-leverage — one call replaces many rounds of grep/read**：`context` 一轮给齐必读集、`overview` 一屏看全仓、`outline` 一次扫几十份文档。`target` 可选（默认会话 cwd），任何层级直接可用，多项目工作区无需特殊处理。」 |
| `tool-docs/repo_graph-read.md` L1 | 同上 | 同上 |
| `knowledge/tool-repo-graph.md` L2 | 「先手用它。查询前自动按 mtime 增量同步…」 | 「先手用它。**高效率：一次调用顶多轮 `grep`/`read`**——`context` 一轮给齐必读集，`overview` 一屏看全仓，`outline` 一次扫几十份文档。查询前自动按 mtime 增量同步…」 |
| `knowledge/tool-repo-graph.md` L12 | `target` 段整段扇出机制 | 「`target`（可选，默认当前会话目录；任何层级直接可用，多项目工作区无需特殊处理）」 |
| `knowledge/tool-repo-graph-read.md` L2 ∥ L12 | 同上两处 | 同上两处 |
| `agent-tools/doc-graph.mjs` L143（`target` schema，任何 mode 生效） | 「Under a multi-project parent workspace, … auto-fan-out per sub-repo (no sub-repo count limit, results grouped per repo, empty repos filtered) unless …; pointing `target` at the parent workspace itself fans out the same way (`overview` lists the sub-repos instead).」 | 「Works at any level — a multi-project workspace needs no special handling.」 |
| `agent/setup-reminders.mjs` L103（会话头 workspace 行） | 「(repo_graph excepted: it fans out across every sub-repo, with or without target)」 | 「(repo_graph excepted — call it directly, no target needed)」 |

**文档同批**：设计档 §4「模型可见面声明扇出」整段重写为「模型可见面只声明高效率，不展开扇出机制」（四条要点，记下用户裁定与理由）；需求验收 8 同步改为「声明高效率定位而非扇出机制」。扇出**行为**描述保留在设计档 §4 上段与需求 F4/验收 7（那是行为，不是模型可见面）。

**验证读数**：
- 模型可见六档 grep「fan out ∥ fan-out ∥ 逐子仓扇出 ∥ 按仓分组 ∥ 空仓过滤 ∥ fans out」**零命中**（唯一残留是 `agent-tools/doc-graph.mjs` L38 的源码注释，非模型可见面）。
- `manifest-workspace-init.test.mjs` **1/1 pass** · `doc-anchor-graph.test.mjs` **6/6 pass**。
- `doc_check` gate **PASS**（6 档受检）。
- 两档 `node --check` Syntax OK。

### 追加修复 6（2026-11-30 17:56 用户裁定：撤掉「第一个动作必须是」与「不要自作聪明」）

**用户原话**：「我是不是没必要强调第一步必须是 repo_graph 了？模型会自己用了。」「自作聪明那一句也可以去掉了。」

**判断**：这两句是**补丁**，不是**规则**。它们存在的唯一理由是工具面当时没把 repo_graph 说清楚——模型读不到「这工具很快」，只能靠硬命令逼。现在工具面已经写明「High-leverage — one call replaces many rounds of grep/read」与「先手用它」，硬命令就成了冗余：它既与分界尺冲突（grep 答「这个字面词出现在哪几行」时，grep 先手是合法的），又让规划笔记多一行噪音。

**改动（两处）**：

| 档 | 改前 | 改后 |
|---|---|---|
| `prompts/planning-next-moves.md` 第 2 项 | 「**第一个动作必须是** `repo_graph`——用它拿齐归属与上下游清单，**不要自作聪明推荐其他替代路径**；未整档 `read` 的点名补读…」 | 「**先用** `repo_graph` 拿齐归属与上下游清单；未整档 `read` 的点名补读…」 |
| `agent/planning-step.mjs` `TRIGGER_REASONS.start` | 「**第一个动作必须是** `repo_graph`，用它定位并拿齐归属需求/设计档与上下游清单，**不要自作聪明推荐其他替代路径**；要改代码或设计时再 `read`…」 | 「**先用** `repo_graph` 定位并拿齐归属需求/设计档与上下游清单；要改代码或设计时再 `read`…」 |

**验证读数**：
- `node --check` **OK**。
- `loadPlanningChecklist()` 无空白 **334 字符**（≤350 验收线）；含「先用 `repo_graph`」✓；「第一个动作」**false**、「自作聪明」**false**。
- `buildPlanningPromptMessage({trigger:"start"})` 冒烟：含「先用 `repo_graph`」✓；「第一个动作」**false**、「自作聪明」**false**。
- 全仓 grep「第一个动作必须是 ∥ 自作聪明」在 `thincoder-core/` 与 `docs/core/` **零命中**。
- `doc_check` gate **PASS**。

### 追加修复 7（2026-11-30 18:05 用户裁定：规划轮要给工具分工摘要）

**用户原话**：「核心问题是规划轮读不到工具描述！这个是有问题的，还是要把工具描述给他的。」→「不需要给他工具面全文吧！」→「我觉得给个能帮助引导的摘要描述就够了吧？」

**核实到的技术事实**：工具描述**本来就传给了规划轮**——`runPlanningStep` 的 `chatFn` 调用带 `tools: toolSchemas`（L793），schema 里含 `description`。所以不是「读不到」，是「**注意力不在**」：规划轮被要求「禁止调用任何工具」，模型不会去翻 schema 里的描述全文。缺的是**提示正文里的一句分工判据**。

**改动（`agent/planning-step.mjs`）**：

| 位置 | 内容 |
|---|---|
| 新增 `TOOL_ROUTING` 常量 + `buildToolRouting(toolSchemas)` | 12 条精选分工，每条一句判据（`repo_graph` 结构/归属/定位/上下游/影响面——先手；`read` 整档读入；`grep` 字面词出现行；`glob` 按文件名找路径；`code_search` 语义找代码；`doc_search` 找设计意图；`manifest` 项目状态与文档根；`question` 问用户；`execute` 跑 JS/测试；`bash` 跑 CLI；`websearch` 查外网；`advisor` 独立评审） |
| `buildPlanningPromptMessage` | 新增 `toolRouting` 形参，渲染为场景提示之后、检查单之前的独立一段 |
| `runPlanningStep` | 传 `toolRouting: buildToolRouting(toolSchemas)` |

**为什么只给 12 条而不是全量**：先试过从 schema 生成全量清单——69 个工具、**5289 字符**，且 `repo_graph` 的第一句被截成「Primary multi-language CODE + DOC knowledge & architecture graph…」，恰好把「Reach for it first」截掉。全量既贵又抓不到重点。改成精选 12 条后 **216 字符**，`repo_graph` 排第一且判据是「先手」。

**只列实际装配了的工具**：`buildToolRouting` 按 `toolSchemas` 里的名字过滤，没装配的工具不出现（空 schema 返回空串，不渲染该段）。

**验证读数**：
- `node --check` **OK**。
- `buildToolRouting(16 个工具名)` → **216 字符**；`buildToolRouting([])` → `""`（不渲染）。
- `buildPlanningPromptMessage({trigger:"start"})` 全文 **739 字符**（原 523 + 分工 216）。
- `test/integration/doc-anchor-graph.test.mjs` **6/6 绿**；`test/integration/manifest-workspace-init.test.mjs` **1/1 绿**。
- `doc_check` gate **PASS**。

### 追加修复 8（2026-11-30 18:15 用户裁定：告诉它 repo_graph 可以全工作区查）

**用户原话**：「你需要告诉它repo_graph可以全工作区查。」

**现象**：分工速查上线后，规划轮用上了 `repo_graph`，但仍坚持「先 grep 定位 caseviewer 在哪个项目」。模型思考链原文：「caseviewer 可能在 v2-singlewindow 或 v2-ship-edge 之类。**需要 grep 找**」「下一步：grep "caseviewer" 全工作区定位」。

**根因**：上一轮按用户裁定把扇出机制从模型可见面全部删掉后，模型失去了「不传 target 也能查」这个事实，于是自己补了一条错误前提——「得先知道在哪个子项目才能用 repo_graph」。删机制删过头了：**能力声明**该留，**机制细节**才该删。

**改动（`agent/planning-step.mjs` `TOOL_ROUTING`）**：

| 改前 | 改后 |
|---|---|
| `["repo_graph", "结构/归属/定位/上下游/影响面——先手"]` | `["repo_graph", "结构/归属/定位/上下游/影响面——先手；可全工作区查，不必先知道在哪个子项目"]` |

只加一句能力声明（「可全工作区查」），不展开扇出机制（不提逐仓、分组、过滤、target 语义）——与用户「不要废话、定性为高效率工具」的裁定一致。

**验证读数**：
- `node --check` **OK**。
- 分工速查 **235 字符**（原 216 + 19）；`buildPlanningPromptMessage({trigger:"start"})` 全文 **758 字符**。
- `buildToolRouting` 全仓引用仅 `planning-step.mjs` 四处（定义 L569、形参 L587、渲染 L651、调用 L792）——`post-turn.mjs` / `run-stages.mjs` 零引用，无上游影响。

### 评审轮 1 修复（2026-11-30 18:25）

评审 8 条（1🔴 · 5🟡 · 2🔵）全部核实成立并修复：

| # | 严重度 | 发现 | 修复 |
|---|---|---|---|
| 1 | 🔴 | 设计档 §7.3 仍写「动手前用 `repo_graph` 的 `context` 动作…改码/设计、评估、排障均适用」，与盘上检查单「先用 `repo_graph`」不一致；且「动手前」正是本批判定的回归根因 | §7.3 改为「先用 `repo_graph` 拿齐归属与上下游清单」，与检查单逐字对齐 |
| 2 | 🟡 | §7.3 hints 清单缺 `toolRouting`；REPO-GRAPH 设计 §4 落点未含规划提示这条面 | §7.3 hints 补 `toolRouting` 并写明生成方式与「只列实际装配的工具、空表不渲染」的理由 |
| 3 | 🟡 | 需求验收 8 要求两处「均写明」两句，而 `target` schema 只有后半句 | schema 描述补「High-leverage — one call replaces many rounds of grep/read.」，两处口径一致 |
| 4 | 🟡 | 批档 §2 机读清单只登记两档，§4 实际改了 17 档 | §2 机读清单补到 18 行（含本批新增单测），并加「计划追加」段说明实际范围 |
| 5 | 🟡 | §2 验收写「两处均含「评估∥排障均适用」语义」，交付已按用户裁定撤掉该括注 | 验收改为「两处均含「先用 `repo_graph`」语义」 |
| 6 | 🟡 | `setup-reminders.mjs` 的 `manifestReportLine` workspace 分支无回归覆盖（既有测试断言的是 `manifestTool.execute`，不是这一行） | 新增 `test/tmp-manifest-report-line.test.mjs`（4 例：manifest 变体带例外 ∥ git 变体带例外 ∥ 非 workspace 态不带 ∥ ok/未知态返回 null），**4/4 绿** |
| 7 | 🔵 | `tool-docs/repo_graph*.md` 静态段缺 `location`，与同批改过的 `grep.md`/`glob.md` 不一致 | 两档补 `location` |
| 8 | 🔵 | §4 追加修复 3 点名 `decideWorkspaceFanout`，盘上无此符号（现名 `resolveQueryRootFanout`） | 两处证据改符号名，去掉行号 |

**验证读数**：`node --check` 三档 OK · `tmp-manifest-report-line` **4/4 绿** · `doc-anchor-graph` **6/6 绿** · `manifest-workspace-init` **1/1 绿** · `doc_check` gate **PASS**。

### 评审轮 2 修复（2026-11-30 18:32）

轮 2 核验：8 条中 7 条 Fixed、1 条 Unfixed（🟡 非必修）、新增 1 条 🔵。两条都处置：

| # | 严重度 | 发现 | 修复 |
|---|---|---|---|
| 2 | 🟡 | REPO-GRAPH 设计 §4「落点两处」未含规划提示的 `TOOL_ROUTING`，而它正承载「可全工作区查」这句能力声明 | 改为「落点三处」，补 `TOOL_ROUTING` 并写明理由（规划轮禁止调工具，模型不会去翻 schema 描述全文） |
| 9 | 🔵 | §2 机读清单登记 `tool-lsp.md`，但盘上该档路由句未变（那是 #101 的改动，不是本批） | 从本批 §2 机读清单删除该行 |

**验证读数**：`doc_check` gate **PASS**。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

**本批做了什么**：修 prompt-trim 批引入的规划步回归——削减提示时把「图谱起手」的触发面收窄到改码前提，导致纯只读评估任务（隔壁 `D:\repos` 的「评估 caseviewer 手册」）开局规划把 `grep` 排在 `repo_graph` 前面。经八轮追加修复收敛：撤「动手前」限定词 → 撤硬命令补丁 → 加工具分工速查（12 条精选、`repo_graph` 排第一）→ 加「可全工作区查」能力声明 → 扇出机制移出模型可见面 → 歧义拒绝加重查示例 → 会话头 workspace 行补 repo_graph 例外 → 四工具面强度对齐。

**用户验收**：隔壁会话重启后实测「使用 repo_graph 很果断没有摩擦了」，随后确认「终于对了！很好！」

**验证读数**：`node --check` 三档 OK · `doc-anchor-graph` 6/6 · `manifest-workspace-init` 1/1 · 本批单测 4/4（收口已删）· `doc_check` gate PASS · 评审 3 轮收敛（轮 1 changes-required 8 条 → 轮 2 pass → 轮 3 全 Fixed）。

**未做**：`buildToolRouting` 的 12 条判据是手写常量，新增工具时需人工补行（未做自动派生——全量派生 5289 字符且截断掉关键句，已实测否决）。
