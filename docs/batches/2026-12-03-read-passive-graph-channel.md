# 2026-12-03 · read 接入被动图谱就地通道
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 来源 = 用户 2026-12-03 指正「你忘了我们做知识图谱与读类工具的基本动机了」——复述需求 §1 动机后确认：`read` 应进 F5②「搜索后、下一次模型执行前」的就地注入通道（我上一轮误推为 F5① 规划步的延迟通道，并用两条不成立的理由反对）。。
> 台账 = #135「read 接入被动图谱就地通道」（REPO-GRAPH · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = f31ae93c08eb85ece5bc0155a9d16fa8a5f2b3e7
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 指正与动机（2026-12-03）

用户指正原文：「你忘了我们做知识图谱与读类工具的基本动机了」。

需求 `docs/core/requirements/REPO-GRAPH.md` §1「模块目标」逐字：

「在大中型代码仓库中消除「仅靠 `grep` / 碎片读码漏掉上游调用方、同级编排点或既有需求/设计档」的结构盲区，直接服务「先充分理解原有需求、原有设计与完整代码再动笔」。」

「被动通道主要兜底当前观察到的 DeepSeek 行为：倾向条件反射式选用惯用的 `grep` / `glob` / `ls`，不遵从提示主动调用 `repo_graph`，甚至可能直接拿搜索片段开始修改而不核实全文。因此目标不是先改变它的工具偏好，而是在这些惯用调用的真实命中上就地带回结构上下文，使关键关联不因少一次主动工具选择而消失。被动注记仍不等于已读全文；它提供不可忽略的上下文与明确的补读入口，不冒充完整证据。」

### 我上一轮的五处错

| # | 我的说法 | 原文与代码怎么证伪它 |
|---|---|---|
| 1 | 「`read` 时模型已决定要看这个档，不必再补」 | §1 第一句把「碎片读码」与「仅靠 `grep`」并列为两大盲区 —— `read` 正是碎片读码的现场 |
| 2 | 「应接在规划步注入面」 | 那是 F5①（周期/触发式，有延迟）。「就地」的载体是同一条 F5 的② |
| 3 | 「`read` 输出是逐字契约，不能加元信息」 | `thincoder-core/tools/file.mjs` 层标识既存：`const lab = layerLabel(abs); const layerHead = lab ? `${lab}\n` : ""`；其注释只要求「层标识单起一行：掺进正文行会破坏 `L<n>\t<正文>` 这个逐字格式」——约束是位置，不是禁止元信息 |
| 4 | 「会毁掉 repo_graph 的计价基线」 | §1 明写被动注记「仍不等于已读全文……不冒充完整证据」，法定定位即不威胁 `repo_graph` |
| 5 | 「只对文档档开」 | §1 的盲区是**读码**漏掉「上游调用方、同级编排点或既有需求/设计档」——源码侧；实测两种种子：源码档给 3 所属文档 + 3 上游 + 2 兄弟，文档档只给 1 配套需求档 + 2 点名源码。两边都该开 |

### 现状（代码面）

| 事实 | 落点 |
|---|---|
| `read` 不在被动触发集 | `agent/planning-step.mjs` `GRAPH_PASSIVE_SEARCH_TOOLS = new Set(["grep", "glob", "ls", "code_search"])` |
| 文档档 `read` 不进种子 | 同档 read 分支：`DOC_FILE_RE` 命中只写 `hasReadDocs` 与 `fullReadFiles`，不进 `touchedCodeFiles` |
| 代码档 `read` 进种子但受窗口节流 | 同档：`if (!isGuardSuggested && (state.primaryTargetFiles.size === 0 || state.touchedCodeFiles.size < 3))` |
| 被动待发位只由搜索类工具置 | 同档 `addSeed`：`if (isNew && GRAPH_PASSIVE_SEARCH_TOOLS.has(name)) state.graphPassivePending = true` |
| 下游全现成 | `injectPassiveGraphReadingPack`（搜索后、下一次模型执行前确定性注入，`pushInject`，永不抛异常）＋ `getMissingReadingPack`（内部即 `queryContextPack`，与 `repo_graph(context)` 同一函数） |

### 契约查证

| 档 | 查了什么 | 结论 |
|---|---|---|
| `docs/core/requirements/REPO-GRAPH.md` | §1 模块目标、F5① ② ③、验收 6 与 11、§3 收敛纪律 | 被动通道逐字点名 `grep` / `glob` / `ls` / `code_search`；`read` 只出现在**解除**侧（验收 6）与 F5③ 的改码后提醒。**动机要求它在列，条目没有它** —— 是遗漏 |
| `docs/core/design/REPO-GRAPH.md` | §4 与 `read` 角色段 | 同口径，`read` 只被写成「解除者」；无一处记录「刻意排除 read」 |

### 裁定

用户 2026-12-03 指正方针（`read` 应进就地被动通道）；具体形态由本批设计定，见 §2「关键决策」。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 目的与代价链

§1 动机分两半：① 模型不主动调 `repo_graph`（观察到的真实行为）；② 要消除的盲区是「仅靠 `grep` / 碎片读码」。`read` 同时是②的现场与①里最惯用的调用之一。不接它，则模型读完一份档之后，上游/兄弟/所属文档全靠它自己再想起调一次 `repo_graph` —— 正是动机说不会发生的那次选择。

代价链：`read` 是最高频工具之一，每读一档都可能多一次图谱查询与一次注入。收敛全用既有闸，不新增机制。

### 本批条目（覆盖）

| # | 条目 | 出处 | 本批动作 |
|---|---|---|---|
| 1 | 台账 #135 `read` 缺席就地被动通道 | §1 指正与现状表 | 本批结清 |

### 设计档落点

- 需求：`docs/core/requirements/REPO-GRAPH.md` F5② 的点名集补 `read`；验收 11 的「只使用 `grep` / `glob` / `ls` 的调用链」扩为含 `read`。
- 设计：`docs/core/design/REPO-GRAPH.md` 把 `read` 的角色从「仅解除者」改成「解除者 + 就地触发者」，并把下面那条时效性决策写进设计。

### 机制设计

`read` 成功（非报错）后，把该档记为图谱种子并置被动待发位 —— 与 `grep` / `glob` / `ls` / `code_search` 走**同一个** `addSeed` 与同一份 `graphPassivePending`。下游完全复用 `injectPassiveGraphReadingPack`：它在下一次模型执行前调 `getMissingReadingPack`，按 `fullReadFiles` 滤已读、按 `graphLastPassiveSignature` 去重、按 `graphRemindedCounts` 限每路径 2 次，再 `pushInject`。

两类档的产出（§1 实测对照）：源码档补所属需求/设计与 1 跳上游与同级兄弟；文档档补配套需求/设计档与该档点名的实现源码。

两条已定的取舍：

- **整档读与窗口读一律触发**。窗口读正是「碎片读码」（动机所指），故不给它例外；档是否计入已读仍由既有的 `isFullFileReadArgs` 判，两件事不混。噪音由 `graphLastPassiveSignature` 与每路径 2 次上限收敛。
- **种子位与现有四工具同权，不动上限**。`getMissingReadingPack` 内 `targetFiles.slice(0, 3)` 与 `MAX_GRAPH_SEED_FILES` 是全系统共享的稀缺位；给 `read` 特权等于改既有四工具的行为，越出本批动机。是否挤占留在 §5 按实测记。

### 关键决策：注记走注入面，不写进 `read` 的返回值

| 方案 | 代价 | 与谁同形 |
|---|---|---|
| 甲：写进 `read` 返回值 | 动 `read` 输出契约（三端共享、走 ACP 桥） | 与 F8 里 `glob` / `ls` / `grep` 的就地注记同形 |
| **乙（选定）**：只接 F5② 的确定性注入 | 零契约改动 | 与 F5② 现有四工具同形 |

选乙的**决定性命据是时效性**：`read` 的返回值是「这份档的内容」，会进永久历史并被反复回溯；而「你还没读 X/Y/Z」这类注记在后续轮次里会**过期误导**（那时可能已读）。`grep` 的命中行是当次搜索的产物、用完即弃，所以它能承载就地注记，`read` 不能。注入面天然是当轮上下文，不存在这个矛盾。

日后若要甲（同形的完备形态），内容必须与乙**同源**（同一个 `getMissingReadingPack` 产出），不得两套。

### 同轮拆分（CODE-TIER §2.2 收口线）

`thincoder-core/agent/planning-step.mjs` 越收口线，本批拆出两个内聚模块，本批的 `read` 通道改动落在①：

- ① 图谱护栏面 → `thincoder-core/agent/planning-graph-guardrail.mjs`：种子采集与被动待发位、提醒收敛（每路径上限、清单签名去重）、`getMissingReadingPack` 调用与被动注入。
- ② 规划面文案构造 → `thincoder-core/agent/planning-prompt.mjs`：触发标签与理由、工具分工行、`buildPlanningPromptMessage`、注入文本截断。

拆分保持行为不变；判据 = 既有常驻集成用例与既有规划步单测全绿，加上本批单测。

### 残差（不掩盖）

- 不改 `read` 的返回值与签名，不改三端描述面（选乙的直接后果）。
- 不改 `GRAPH_PASSIVE_SEARCH_TOOLS` 的名字与语义（它是搜索类集合，`read` 走并列判定），避免连带改变既有分支语义。
- 不动 `touchedCodeFiles` 的名字与种子整体上限。

### 上抛项

无。

### 库外

B 类：无外部面（改仓内护栏触发集与图谱查询，不涉第三方 API / 框架行为），不联网。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/planning-step.mjs | 越收口线，本批同轮拆分：图谱护栏面移入 thincoder-core/agent/planning-graph-guardrail.mjs；规划面文案构造移入 thincoder-core/agent/planning-prompt.mjs。本批 read 通道改动落在护栏面。 |
| thincoder-core/agent/planning-graph-guardrail.mjs | 新建（图谱护栏面），— |
| thincoder-core/agent/planning-prompt.mjs | 新建（规划文案面），— |
| docs/batches/2026-12-03-read-passive-graph-channel.test.mjs | 新建批次单测，收口前删，— |
```

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | 设计 §4.1「read 的图谱头」bullet「不阻塞读档，但降级可见」∥ 同档 §6 read-work-graph.mjs 归属行「建图/查询失败或冷仓超阈值时静默不出」——同一机制两处写得不同 |
| 2 | 🟡 | New | tools/file.mjs 注释「也静默不出」（与 readGraphHead→buildReadGraphHead 的 degradationLine 相反） |
| 3 | 🟡 | New | filterSeedsByLayer 唯一调用点在 injectPassiveGraphReadingPack；runPlanningStep 的 getMissingReadingPack 用未过滤 seedTargets ∥ 注释「不进种子，也不带出注入」 |
| 4 | 🟡 | New | read-work-graph.mjs 的 selfFullRead（整档读豁免自身、窗口读列出自身）在设计 §4.1 无记载 |
| 5 | 🔵 | New | read-work-graph.mjs 头注「不阴断读档，但降级可见」 |
| 6 | 🔵 | New | tools/file.mjs 注释「读档本身绡不因图谱受阻」 |
| 7 | 🔵 | New | format.mjs 头注「输出面的四个纯格式化函数」（实为 7 个）∥ graphMissingRows 注释「两处消费面共用这一个实现」（实为 3 处） |
| 8 | 🔵 | New | 设计 §6 format.mjs 归属行未列 graphMissingRows，与 §4.1「同一个行渲染器（住在 doc-graph/format.mjs）」不齐 |
| 9 | 🔵 | New | buildReadGraphHead 外层 catch 把未预期异常吞成空串，无 [graph] 降级行（与 §4.1 的「降级可见」及 search-augment / ls-work-graph 的异常→说明写法不同） |

计数：🔴 1 · 🟡 3 · 🔵 5 = 9
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | design REPO-GRAPH.md §4.1「不阻塞读档，但降级可见」与 §6 归属行「（冷仓超阈值 / 根不存在 / 查询出错 / 增强模块取不到）时出一条与 `glob`/`ls`/`grep` 同规的 `[graph] …` 可见降级行」已同口径 |
| 2 | 🟡 | Unfixed | tools/file.mjs `readGraphHead` JSDoc「取数失败一律回落空串：图谱头是附加信息，读档本身不因它受阻。」∥ 同函数 catch 的 `return "[graph] repo_graph 增强模块未加载；read 正文不受影响。` |
| 3 | 🟡 | Unfixed | `filterSeedsByLayer` 唯一调用点仍在 `injectPassiveGraphReadingPack`；`runPlanningStep` 仍以未过滤 `targetFiles: seedTargets,` 调 `getMissingReadingPack` ∥ planning-graph-guardrail.mjs「图谱**种子**另有层标识闸，见 `filterSeedsByLayer`。」 |
| 4 | 🟡 | Fixed | design §4.1 新 bullet 标题「**自身豁免与层判据**（2026-12-03 补）」 |
| 5 | 🔵 | Fixed | read-work-graph.mjs 头注「**不阻塞读档，但降级可见**：建图/查询失败、超阈值冷仓、判根落空、扩展名不在图内一律不抛、不阻读；」 |
| 6 | 🔵 | Fixed | tools/file.mjs「两种情况读档本身都不因图谱受阻。」 |
| 7 | 🔵 | Unfixed | format.mjs `graphMissingRows` 注释「两处消费面共用这一个实现：」∥ 三档引用：planning-graph-guardrail.mjs · planning-prompt.mjs · read-work-graph.mjs（design §6 format.mjs 行同口径） |
| 8 | 🔵 | Fixed | design §6 format.mjs 归属行已列 `graphMissingRows` |
| 9 | 🔵 | Fixed | read-work-graph.mjs 外层 `catch (error) { return degradationLine({ reason: "error", message: error?.message }) }` |
| 10 | 🟡 | New | design §4.1「（超阈值冷仓、根不存在、查询出错）」与 §6「（冷仓超阈值 / 根不存在 / 查询出错 / 增强模块取不到）」∥ read-work-graph.mjs `if (!abs || !root || !existsSync(abs)) return ""` —— `degradationLine` 的 `root-missing` 支在 read 路径上不可达 |
计数：🔴 0 · 🟡 3 · 🔵 1 = 4（复核 9 项：Fixed 6 · Unfixed 3；新增 1）
VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Unfixed（必须修） | 轮次 2 #2 复核：`tools/file.mjs` `readGraphHead` JSDoc「档不在盘上 / 无仓根 ⇒ 无头可给（`read` 自己的错误或空档已经说明）」∥ 同档 `readTool.execute` 注释「图谱**没用成**（冷仓超阈值 / 判根落空 / 查询出错）时出一条 `[graph] …` 可见降级行」与 `doc-graph/read-work-graph.mjs` 的 `if (!root) return degradationLine({ reason: "root-missing" })` —— 同一机制两处写法相反；设计 §4.1「（超阈值冷仓、根不存在、查询出错）」与 §6 read-work-graph 归属行同属可见降级 |
| 2 | 🟡 | Fixed | 轮次 2 #3 复核：`planning-step.mjs` 已写 `targetFiles: await filterSeedsByLayer(seedTargets, agent.cwd)`；`filterSeedsByLayer` 调用点 = `planning-graph-guardrail.mjs`（注入侧）与 `planning-step.mjs`（Turn>0），与 `planning-graph-guardrail.mjs`「图谱**种子**的层标识闸在**消费点**：注入侧与规划步 Turn>0 路径各过一次 `filterSeedsByLayer`」同口径 |
| 3 | 🔵 | Fixed | 轮次 2 #7 复核：`doc-graph/format.mjs` 头注「输出面的纯格式化函数（零 db、零 fs）。数量不写进注释」；`graphMissingRows` 注释点名三处消费面且不写个数，与三档引用一致（`planning-graph-guardrail.mjs` · `planning-prompt.mjs` · `read-work-graph.mjs`） |
| 4 | 🟡 | Fixed | 轮次 2 #10 复核：`doc-graph/read-work-graph.mjs` 取数前置已分叉 —— 档不在盘 `""`、`!root` 返 `degradationLine({ reason: "root-missing" })`，与设计 §4.1「根不存在」、§6 read-work-graph 归属行同口径 |

计数：🔴 0 · 🟡 2（Fixed 1 · Unfixed 1）· 🔵 1 Fixed = 4（复核轮次 2 的 4 项：Fixed 3 · Unfixed 1）

VERDICT: changes-required

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `tools/file.mjs` `readGraphHead` JSDoc「**图谱没用成**（无仓根 / 冷仓超阈值 / 查询出错）⇒ 出一条 `[graph] …`」∥ `doc-graph/read-work-graph.mjs` `if (!root) return degradationLine({ reason: "root-missing" })` —— 轮次 3 #1 复核：两处同口径；设计 §4.1「（超阈值冷仓、根不存在、查询出错）」与 §6 read-work-graph 归属行同属可见降级；全仓 grep「无头可给」只剩本档 JSDoc 与批次档，无残留旧句 |
| 2 | 🔵 | New | `tools/file.mjs` `readGraphHead` JSDoc「三种「没有头」必须分清」∥ 同档 `readTool.execute` 注释「两种「没有头」必须分清」—— 同一机制两处计数与成员表都不同（静默支实为五处：无 `abs` / 档不在盘 / 扩展名不在图 / 文档档落 `unlayered` / `rows.length === 0`） |

计数：🔴 0 · 🟡 1 Fixed · 🔵 1 New = 2（复核轮次 3 的唯一 Unfixed：1 Fixed；新增 1，🔵 可选）
VERDICT: pass

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | 轮次 4 #1 复核（当前盘面）：`tools/file.mjs` `readGraphHead` JSDoc「各种情形与各自的处置**只在 `doc-graph/read-work-graph.mjs` 的档头**枚举一次」∥ `read-work-graph.mjs` 档头⑤「**图谱没用成**（无仓根 / 超阈值冷仓 / 查询或取数出错，含增强模块取不到）」∥ `if (!root) return degradationLine({ reason: "root-missing" })`——JSDoc 不再自行断言分类，口径由档头统一，且与实现一致；全仓 grep「无头可给」零命中 |
| 2 | 🔵 | Fixed | 轮次 4 #2 复核：`readGraphHead` JSDoc「这里不重复、也不报计数」∥ `readTool.execute` 注释「只在那一处枚举，这里不重复、不报计数」——原先「三种」/「两种」两个计数均已消失，枚举单源到 `read-work-graph.mjs` 档头 ①–⑤（静默 ①–④ / 降级 ⑤） |
| 3 | 🔵 | New | `tools/file.mjs` `readGraphHead` JSDoc「这里只补一句该档头盖不到的：」∥ `read-work-graph.mjs` 档头⑤ 已写「含增强模块取不到」——「该档头盖不到」的前提不成立（可选，不阻断） |

计数：🔴 0 · 🟡 1 Fixed · 🔵 1 Fixed + 1 New = 3（复核轮次 4 的 2 项：🟡 Fixed · 🔵 Fixed；新增 1 条 🔵 可选）

VERDICT: pass











## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 改动（逐档）

| 档 | 改了什么 |
|---|---|
| `docs/core/requirements/REPO-GRAPH.md` | F5② 的点名集补 `read`，并写明「源码档与文档档都算；整档读与窗口读一律触发；该档是否计入已读仍只由整档判据管」；验收 11 两处：调用链名单补 `read`、「真实源码命中进入统一种子采集」后补「`read` 的档与搜索命中同权进入同一种子采集」 |
| `docs/core/design/REPO-GRAPH.md` | §5 第 1 条护栏的 bullet 列表里插入新 bullet「`read` 进入就地通道（2026-12-03 补）」：通道归属、两类档的产出、整档/窗口一律触发、以及「注记走注入面不写进 `read` 返回值」的时效性理由 |
| `thincoder-core/agent/planning-step.mjs` | `recordPlanningTurnOutcome` 的 read 分支：文档档也进种子；源码档不再受旧 `<3` 窗口节流，改与搜索路径共用 `MAX_GRAPH_SEED_FILES` 整体上限；新档进种子时置 `graphPassivePending = true` |

需求与设计两处都是**插入或扩大既有列举**，未改写任何已定稿的句子（两处超长段落一律只插入新行）。

### 与设计的对应

- 载体：`graphPassivePending` ＋ `touchedCodeFiles`（种子）→ `injectPassiveGraphReadingPack` → `getMissingReadingPack`。全程复用既有设施，未新增机制、未新增开关。
- 防滚雪球 BFS 不变：`guardSuggestedPaths` 里的路径仍不反向进种子（有专例断言）。
- 不写 `_graphReadingPack`、不改 `read` 的返回值与签名、不改三端描述面（选乙的直接后果）。

### 读数（本批实测）

| 检查 | 命令 | 读数 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-12-03-read-passive-graph-channel.test.mjs` | **10/10 pass**（1 suite） |
| 常驻集成（图谱链） | `node --test test/integration/doc-anchor-graph.test.mjs` | **6/6 pass**（含 43-6：静态闭包仍不达 `node:sqlite`） |
| 语法 | `lint thincoder-core/agent/planning-step.mjs` | `Syntax OK` |

单测覆盖：整档读文档档 / 整档读源码档（各自进种子 + 置位 + 计入已读）；窗口读两类档（仍进种子并置位，但**不**计入已读）；旧 `<3` 节流确已解除；整体上限 40 满时不收新种子也不置位；`guardSuggestedPaths` 不反向触发；非源码/文档扩展名不收；同档不重复置位；报错的 `read` 不收。

### 待到收口前完成（同批）

`thincoder-core/agent/planning-step.mjs` 越 CODE-TIER §2.2 收口线，按 §2 的分拆方案拆出 `planning-graph-guardrail.mjs`（图谱护栏面，本批的 read 规则随之下沉）与 `planning-prompt.mjs`（规划文案面），公开面经该档原样再导出（`turn-loop.mjs` 取 `createPlanningState` / `pickPlanningTrigger` / `recordPlanningTurnOutcome` / `injectPassiveGraphReadingPack`）。

做法：**先在被搬动的函数上取行为金标**（`buildPlanningPromptMessage` 等按参数矩阵取逐字节摘要），拆分后复跑比对，再跑上面两条测试面 —— 搬运必须逐字节不改文案。

### 同轮拆分落成（CODE-TIER §2.2 收口线）

| 档 | 动作 |
|---|---|
| `thincoder-core/agent/planning-graph-guardrail.mjs` | 新建 · 图谱护栏面：档类正则与图谱常量、`normalizeRelPath`、`resultCodePaths`、`hasSessionFullRead`、`noteReadFootprint`、`graphRawSignature`、`mergedGraphFullRead`、`filterGraphMissing`、`graphMissingRows`、`injectPassiveGraphReadingPack`。本批的 read 规则随之**下沉**为 `noteReadFootprint` |
| `thincoder-core/agent/planning-prompt.mjs` | 新建 · 规划文案面：注入长度常量、偏航提醒常量、`summarizeGoalForAnchor`、`TRIGGER_LABELS` / `TRIGGER_REASONS`、`loadPlanningChecklist`、`describeAdvisorScope`、`TOOL_ROUTING` / `buildToolRouting`、`buildPlanningPromptMessage`、`capPlanTextForInject` |
| `thincoder-core/agent/planning-step.mjs` | 两面搬空 + 导入面重写 + read 分支改为一行调用；公开面原样再导出。档长从收口线之上降到线下 |
| `docs/core/design/REPO-GRAPH.md` | §6 补一条归属：两面拆分的模块名，以及「`getMissingReadingPack` 仍走动态 `import`、`node:sqlite` 不入静态闭包」 |

**搬运的判据（每条都实跑过）**：

| 检查 | 读数 |
|---|---|
| 逐字节文案金标（54 例参数矩阵 + 5 项摘要，拆分前采集） | **6/6 摘要与拆分前完全相同**：`PROMPT-TOTAL f1d45396b00f6d43` · `cap c378959326fb5b31 / 199bad5199ef1c32` · `goal c8687a08aa5d6ed2` · `routing 6cac2affd8a4f271` · `checklist 6a0d1d6a1c09e474` |
| 公开面完整性（31 个既有导出符号逐个探） | 31/31 在位 |
| 批次单测 + 图谱常驻集成 | **16/16 pass** |
| read 通道端到端（进程内直调，真实仓数据） | 仍有注入 ✓ |
| `doc_check` gate（需求 + 设计两档） | `DOC-CHECK GATE: PASS` |

**搬运中自查出并当场修掉的两处自己的错**：护栏面误写 `joinPath`（应为 `join`）、四个常量与 `normalizeRelPath` 漏 `export`。两处都由「导入即报错」暴露、由上面两条测试面收口 —— 没有一处在沉默中通过。

**残差**：`planning-step.mjs` 已落在收口线（800）内，但仍高于 §2.1 的设计时线（500）。本批的处置「拆」已落成；若要继续压到 500 以下，需再切一刀（例如把工具结果分类器族 `isBashCodeFragmentCall` / `isDiagnosticProbeCall` / `extractAdvisorReviewType` / `classifyDeliveredAsync` 独立成档）—— 那是另一件活，未在本批做。

### 场测反馈带出的一个真缺陷（同批修掉）

用户 2026-12-03 在另一会话实测 `read` 7 次、覆盖三种形态，报「图注没生效」。逐条核查：

| 项 | 核查 | 结论 |
|---|---|---|
| 在 `read` 的返回值里找图注 | `thincoder-core/tools/file.mjs` 的 `readTool.execute` 逐行过：路径解析 → 10MB 闸 → `clearDirty`/`clearLastWrite` → 层标识 → `L<n>\t正文` 渲染 → 双端截断。**零图谱代码**；全仓搜 `annotateRead` / `readAugment` 一类零命中 | **预期行为** —— §2「关键决策」选的是注入面，不是返回值面。`read` 输出里永远不会出现 `←N` / `↳ 引用者` / `↳ 设计`（那是需求 F8 给 `glob`/`ls`/`grep` 的形态，`read` 不在 F8 内） |
| 把「`read` 的描述还是旧版」当作没热加载的证据 | 本批**没有**改过 `read` 的描述（选乙的直接后果；验收 8 只让工具面声明「高效率」定位） | **该证据无效** —— 描述不变是预期的 |
| 注入面在用户的目标档上出不出 | 拿用户原档复现：`v2-timecharter/www/app/timecharter/charterparty/casetype.mjs` 整档读 → 注入 3 份所属设计档 + 1 个上游调用方；窗口读（`limit=10`）→ 再加该档自身 | **注入面正常**。用户会话看不到，最可能是那次会话的进程早于本批落盘、ESM 已缓存旧模块（长驻进程不热加载）。**这一条对用户会话仍是 unverified**，须新开会话复验 |
| **第三例：`v2-vibe-coding/domains/timecharter/BS-TC.md`（层标识 `[requirements]`）** | 复现：种子集合**空**、无注入。根因 = `DOC_FILE_RE` 是**路径启发**（只认含 `docs/` 段的 `.md` 或 `AGENTS`/`CLAUDE`/`README.md`），而该仓的文档根声明在 `domains/…` ⇒ 真需求档被判成非文档 | **本批的真缺陷**，当场修 |

**修法**：`DOC_FILE_RE` 由路径启发改成**扩展名判据** `/\.(md|mdx|markdown)$/i` —— 与 `tools/process-doc-mark.mjs` 的 `LAYERED_EXT`（层标识给不给标签用的就是这一条）同集；属辖与属层交给图谱自己的声明判，不由路径启发判。残差：`changelog.md` 与过程档也会算「读过的文档」，理解闸门因此轻度放宽（写在代码注释里，不静默）。

**顺带修掉同一轮带出的两处措辞失配**：注入首行原文写死「搜索后」，而这条通道现在也由 `read` 触发 ⇒ 改「搜索或读档后」，设计 §5 的 bullet 标题同改；需求验收 11 的「仍在**真实命中条目**上获得…」不适配 `read`（读档没有「命中条目」）⇒ 改写成分别说清两条形态。

**该档的产出仍薄（不掩盖）**：`repo_graph(context)` 显示 `domains/timecharter/BS-TC.md` 是 **配对 0 · 覆盖源码 0 · 被引 18** —— 图上它只被别人引，没有自己的下游。所以修好判据后注入的只有它自己一行。要在这类纯需求档上给出「谁引用了它」是**另一条关系**（`doc-cites` 入边），`getMissingReadingPack` 不返回它，加它属于新机制 —— 未做，记为后续项。

### 场测复测读数（修后，真实仓真实数据）

| 例 | 种子 | 注入 |
|---|---|---|
| `v2-timecharter/.../casetype.mjs` 整档读 | 该档 | 3 份所属文档 + 1 个上游调用方 |
| 同上，窗口读（`limit=10`） | 该档 | 上述 + 该档自身（601 行，因未整档读） |
| `v2-vibe-coding/domains/timecharter/BS-TC.md` 窗口读（`limit=30`） | **该档（修前为空）** | 所属：该档自身（324 行） |
| 批次单测 + 图谱常驻集成 | — | **17/17 pass**（新增 1 例：`docs/` 之外的 `.md`） |
| 逐字节文案金标（54 例） | — | `f1d45396b00f6d43` 仍相同 ✓ |

### 甲面与 Q4（2026-12-03 用户裁定后落成）

**裁定**：Q1（注记落在哪一面）用户判回给工程方 —— 原话「我提的是需求！该怎么做是要你去设计的」。据此判定为 **甲+乙**：`read` 的返回值里带图谱头，注入面同时保留。Q2 整档与窗口都触发（现状）；Q3 两种档类都触发、种子与搜索同权（现状）；Q4 文档判据按**层标识**判（用户选定）。

**Q1 判为甲+乙的依据**（工程判断，非用户选项）：① `read` 的返回值里本来就有元信息行（层标识），约束是「元信息单起一行」而不是「不许有元信息」；② `glob`/`ls`/`tree`/`grep` 的返回值早已带就地注记（F8），`read` 被排除没有任何一条需求或设计的记录；③ 注入面被 `passiveGraphGuard = depth === 0 && !upstreamTurn && !agent.planMode` 挡着 —— 子代理与 planMode 一点都盖不到，只有返回值这一条路能到他们；④ `grep` 的注记同样进永久历史、同样以「尚未整档 read」立论，设计已接受该形态，所以「返回值进历史会过期」不足以单独排除 `read`。

| 档 | 改了什么 |
|---|---|
| `docs/core/requirements/REPO-GRAPH.md` | F8 就地段末补 `read`：层标识之后、正文之前附该档的未读关联面，无关联时整段不出，无开关、无条件生效、不等于已读；验收 11 相应句改写为「`read` 在层标识之后、正文之前就地附…并在成功返回后、下一次模型执行前再经确定性注入补齐」 |
| `docs/core/design/REPO-GRAPH.md` | 新增 §4.1 段「read 的图谱头」；§5 那条「注记走本注入面，不写进 `read` 的返回值」改判为「注记两处都有」并写明改判理由；§6 补 `doc-graph/read-work-graph.mjs` 归属 |
| `thincoder-core/doc-graph/read-work-graph.mjs` | 新建 · `read` 的图谱头取数与渲染；只由 `tools/file.mjs` 动态 `import`；前置闸用 `code-parsers.mjs` 的 `CODE_EXTENSIONS`/`DOC_EXTENSIONS`（不自造名单）；整档读豁免自身、窗口读不豁免 |
| `thincoder-core/doc-graph/format.mjs` | `graphMissingRows` 行渲染器**单源**落在这里（原先只在护栏面），两侧共用 |
| `thincoder-core/agent/planning-graph-guardrail.mjs` | 本地 `graphMissingRows` 删掉、改静态引 `doc-graph/format.mjs`（纯函数档，闭包不达 `node:sqlite`）；新增 `filterSeedsByLayer` 落实 Q4 —— 文档种子只认文档根声明内的档，`docLayerName` 走**动态** `import`（静态引会破 W8 契约②） |
| `thincoder-core/agent/planning-prompt.mjs` | `graphMissingRows` 的取数点跟着单源改到 `doc-graph/format.mjs` |
| `thincoder-core/tools/file.mjs` | 层标识之后接图谱头（`metaHead = layerHead + await readGraphHead(...)`），三处返回点同步；取数包 `try/catch` 回落空串，读档不因图谱受阻 |

### 本轮读数（真实仓真实数据）

| 检查 | 读数 |
|---|---|
| 逐字节文案金标（54 例 + 4 项摘要） | `f1d45396b00f6d43` **与拆分前相同** ✓ |
| 批次单测 + 图谱常驻集成 | **17/17 pass**（含 43-6 静态闭包不达 `node:sqlite`） |
| `doc_check` gate（需求 + 设计） | `DOC-CHECK GATE: PASS` |
| 甲面 · `v2-timecharter/.../casetype.mjs` | 3 份所属设计档 + 1 个上游调用方 ✓ |
| 甲面 · `v2-vibe-coding/domains/timecharter/BS-TC.md` | 该档自身（324 行）✓ |
| 甲面 · `thincoder-core/agent/planning-step.mjs` | 3 份所属设计档 + 3 个上游 + 2 个同级 ✓ |
| 甲面 · 图外档 `PROJECT-MANIFEST.json` | 无图谱头（前置闸挡住）✓ |
| 甲面 · 整档读豁免自身 | 整档读不把该档自己列进清单；窗口读仍列 ✓ |
| Q4 · layered 需求档当种子 | 保留并出注入 ✓ |
| Q4 · `changelog.md`（unlayered）当种子 | 无注入（被层判据剔掉）✓ |

### 本轮我自己犯的三处错（都由检查当场暴露，无一处沉默通过）

1. **探针写错**：复跑金标时漏了 `out.length` 一列，与采集时的输入不同构，报了假 `✗`；按原样重跑即 `✓`。教训：金标比对必须用同一把尺，改探针等于改尺子。
2. **`edit` 的 `new_string: ""` 被拒**（content 形不许空替换），导致护栏面的本地 `graphMissingRows` 没删成、与新增 import 撞成重复声明（`Syntax: FAILED`）；改按「本地函数 + 紧随其后的 `/**`」整体替换修回。
3. **`planning-prompt.mjs` 的取数点漏改**（单源搬走后仍指护栏面），由测试与探针同时报 `SyntaxError` 暴露。

### 残差（不掩盖）

- 甲面的头与注入面**同源同形但不共享已读推进时序**：`read` 的图谱头在 `read` 执行中计算，而此时该档尚未进入已读集 —— 整档读靠 `selfFullRead` 参数豁免自身，窗口读照实列出。
- 真实会话里的观感（头段长度、是否刷屏）**未在真机跑过**：现有读数全是进程内直调两条函数（真实仓数据、真实图谱）。
- `docLayerName` 对**过程档**返回的是它声明的层（如 `batches`）而非 `unlayered`，所以过程档仍会当种子；Q4 的裁定原文只要求「只认文档根声明内的档」，故按原样落地，过程档这一支未另加排除。

### 场测反馈第二轮：降级说明（真缺陷）与测试入列（增强候选）

用户转来另一会话的实测报告，它判「够用」，并自标两条 `unverified`。核清后：一条是真缺陷，一条是增强候选。

| 项 | 核查 | 判定 |
|---|---|---|
| 「实测清单里没有直接导入测试行」 | `getMissingReadingPack` 的返回**只有四个键**（`missingDocs` / `missingTargets` / `missingCallers` / `missingSiblings`，三份真实档一致）—— 是**结构性缺席**，不是「那份档恰好没有测试」 | **增强候选，不在本批**：需求 §1 的动机只点名三类盲区（上游调用方、同级编排点、既有需求/设计档），测试不在其中；grep 侧有测试线索是 F7/F8 对**搜索工具**的约定。加它要改 `getMissingReadingPack` 的契约（同时影响注入面与 edit 提醒） |
| 「图不可用时 read 注记出不出、出什么 —— 未探到」 | `grep`/`glob`/`ls` 都有可见降级行；我给 `read-work-graph.mjs` 写的是**静默返回 `""`** | **真缺陷（本批我自己写进去的）**：与需求 **F8** 逐字冲突 ——「SQLite / 增强失败不影响文件系统结果并**给出可见降级说明**」 |

**根因**：`getMissingReadingPack` 把「图没用成」与「确实没有关联面」**都收敛成 `null`**（`if (res?.skippedCold) continue` 让 `merged` 空着走到底），增强面据此分不清两者；而它内部本来就有原因 —— `queryContextPack` 返回 `{ ok: false, skippedCold: true }`，只是被丢了。

**修法**（不另起一次同步）：`getMissingReadingPack` 多一个 `diagnostics` 出流口，只在**图不可用**时填它（`root-missing` / `cold-skipped` + `fileCount` / `error` + message）—— 一次同步两个答案。`queryContextPack` 的冷仓返回补上 `fileCount`（原先丢了，降级行会写成 `? files exceed 2500`，等于没说明）。`read-work-graph.mjs` 据此：「图没用成」出一条与 `glob`/`ls`/`grep` 同规的 `[graph] …` 行，「图确实没有关联面」静默。

**三条分支的实测**（真实数据；冷仓用一个仓库外的临时夹具，用完即删）：

| 分支 | 触发 | 实收 | 判定 |
|---|---|---|---|
| 图没用成 · 冷仓 | 临时根 2501 档（>2500） | `[graph] Cold graph skipped: 2501 files exceed 2500; read 正文不受影响。需覆盖时显式建图：repo_graph(action="overview")。` | ✓ 带真实档数 |
| 图可用 · 无未读关联面 | 用 `queryContextPack` 的**未切片**原始包（11 条）填满已读集 | `""` | ✓ 静默，不是降级行 |
| 正常 | `planning-step.mjs` | 3 份设计档 + 3 个上游 + 2 个同级 | ✓ |

**本轮我又犯的三处错**（都由检查当场暴露）：① 探针把 `getMissingReadingPack` 的**已切片**输出当全量来反推已读集，两度验不出静默分支（改用未切片的 `readingPack` 才对）；② 编辑时把「不阻塞」打成「不阴断」，被编辑工具的相似度提示挡回；③ 冷仓夹具第一次跑出 `fileCount` 是 `?`，才发现 `queryContextPack` 没把它带出来 —— 这一处是**代码的真缺陷**，不是我探针的。

**残差**：降级行措辞按 `glob` 的 `[graph] Cold graph skipped: … match list unchanged.` 句式，但 `read` 没有「清单」这个对象，故尾句改成「read 正文不受影响」—— 与原句**不同构**，有意为之（照抄会把不存在的对象说出来）。真机观感未跑。

## §6 验证与收口（父代理）
