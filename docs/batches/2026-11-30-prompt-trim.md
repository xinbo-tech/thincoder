# 2026-11-30 · prompt-trim
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 来源 = 会话用户裁定「能少写那些约束条件吗？模型自己会判断的」——检查单 900+ 字、同一强约束最多三处重复，削减为每条硬护栏一句话。
> 台账 = #99（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 283940562f2290d4a1c4d69de93d6674fb9beead
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**计划（三档同步削减）**：

| 档 | 现状 | 改后 |
|---|---|---|
| `thincoder-core/prompts/planning-next-moves.md` | 900+ 字检查单，同一强约束最多三处重复（「无任何豁免动笔前理解」在检查单 §1、场景提示 L94、goalHint L559 各说一遍） | ≤350 字：保留四项骨架与「工具动作留下一轮」铁律；每条硬护栏一句话，删重复、删修辞性警告与括号子规则 |
| `thincoder-core/agent/planning-step.mjs` `TRIGGER_REASONS`（L93-104） | start/advisor/probe 等条目带「无任何豁免/严禁/警惕！」式长句，与检查单重复 | 每条 = 触发场景一句 + 涉及图谱/查网时点名工具；删与检查单重复的强约束 |
| 同上 hints（L589-620） | codeReadHint/readinessHint 三分支/graphHint 带「必须/严禁/⚠️」长句 | 每条 = 触发事实 + 一句行动指引（图谱起手），删恐吓式措辞 |
| `docs/core/design/AGENT-LOOP.md` §7.3 | L378 逐字复述旧文案 | 同轮同步为削减后口径（描述机制与四项，不复述长句） |

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/planning-next-moves.md | 整档重写（write） |
| thincoder-core/agent/planning-step.mjs | edit TRIGGER_REASONS + goalHint + hints |
| docs/core/design/AGENT-LOOP.md | edit §7.3 L378 一段 |

**验收**：检查单 ≤350 字 · 「无任何豁免」∥「囫囵吞枣」∥「警惕隧道视野」等重复强约束词在提示面仅保留唯一出处 · 规划步机制行为不变（触发面/零工具副作用/有界注入不动）· lint Syntax OK · doc_check PASS · 测试面无文案断言（已 grep 证实）不会被踩断。

授权 = 会话用户裁定「能少写那些约束条件吗？模型自己会判断的」（AUTO 模式，本批随裁定生效）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（主 agent）

### 轮次 1（主 agent 代记·代码评审）

评审对象 = prompt-trim 批改动面（planning-next-moves.md 整档重写 + planning-step.mjs TRIGGER_REASONS/hints 削减 + AGENT-LOOP.md §7.3 同步）；对照需求档 AGENT-LOOP.md §2.5 与设计档 AGENT-LOOP.md §7.3。

| # | 位置 | 严重度 | 状态 | 证据 |
|---|---|---|---|---|
| 1 | planning-step.mjs buildPlanningPromptMessage 形参 | 🔵 | 已修复 | grep 全 core：唯一调用链不透传 everyTurn，形参已删 |
| 2 | planning-step.mjs emitPlanChunk 头守卫 | 🔵 | 已修复 | L785 无条件重置使守卫永假，守卫已删、保留无条件首发；diff 证 label 零漂移 |
| 3 | requirements/AGENT-LOOP.md §2.5 目的句 | 🔵 | 已修复 | 「投入比例」在裁剪后四项组织无对应，按建议改需求表述 |

计数：0 🔴 · 0 🟡 · 3 🔵（3 修复，0 接受，0 未修）

VERDICT: pass

## §4 用户批准（主 agent）



**改动 ①——检查单重写（`prompts/planning-next-moves.md`，整档 write）**：900+ 字 → 375 字符（无空白 350，实测达标）；保留四项骨架（主目标对齐∥查证缺口∥更优路径∥下一步与收敛）与输出铁律（纯文本、禁工具、task_sync 标签）；删去全部重复强约束（「无任何豁免」「绝不动笔改盘」「严禁 bash 切片」「严禁另起炉灶」「严禁囫囵吞枣」等）与括号子规则；每条硬护栏一句话；repo_graph context 起手、查网主动触发、question 分叉三面均保留（各出现一次）。

**改动 ②——TRIGGER_REASONS 十条全部改写（planning-step.mjs L93-104）**：每条 = 触发场景一句 + 行动指引（涉及图谱/查网点名工具）；删「无任何豁免」「严禁 sleep」「警惕隧道视野」「不要照单全收也不要草率略过」等修饰句；advisor 条目保留「映射 file:line 核实」核心动作，删三分支枚举；queuedInput 保留「逐字读最新消息、判补充∥修正∥改道」核心，删通道机制括注。

**改动 ③——hints 六处同步（同档 L558-617）**：goalHint 短节拍句删「无任何豁免」重句；advisorHint 删「严禁未核原文就大改！」；engDesignerHint 删「别把整齐完备当成交付」；codeReadHint 从 120+ 字减至一句（保留 context 起手）；readinessHint 三分支 + 两条 ⚠️ 预警各减至一句；graphHint/searchHint/askHint/timerHint 同口径（searchHint 保留主动查证触发面与「不凭训练记忆断言」核心——后者是唯一保留的强约束，因为它是 #97 批用户明确裁定过的行为契约）。

**改动 ④——设计档 §7.3 L378 同步**：检查单描述改为四项组织口径，写明「每条硬护栏只说一次一句话，判断余地交给模型（2026-11-30 用户裁定）」；hints 同口径描述；机制面（锚定∥缓存∥task_sync∥有界截断）描述不动。

**验证读数**：lint Syntax OK（每轮编辑后即跑）· loadPlanningChecklist 重新加载 375 字符含 repo_graph/task_sync · buildPlanningPromptMessage 十条触发分支全冒烟 OK（含 advisor∥盲改预警∥未核文档预警∥读码纠偏∥searchHint∥timerHint∥graphHint）· 全部新 hint 无「严禁」残留 · 重复强约束词在 prompts∥planning-step 提示面零命中（grep 实证，common.md/discipline-normal/persona-normal 的既有独立出处不属本批射程）· 既有回归 doc-anchor-graph 6∥6 绿 · doc_check gate PASS。

**明确不动**：规划步机制行为（触发面∥冷却∥零工具副作用∥B 段有界注入∥task_sync 解析）零改动；guardSuggestedPaths∥MAX_GRAPH_REMIND_PER_PATH 等护栏参数不动；common.md 等系统提示面的既有强约束不属规划步射程，不动。

### 评审修复（2026-11-30，评审轮 1 VERDICT: pass 带 3 🔵）

- #1 🔵 死形参 `everyTurn`：grep 全 core 实证唯一调用链不透传 → 删形参与 `|| everyTurn` 分支（留 `shortCadence` 单判据）。
- #2 🔵 `emitPlanChunk` 头守卫死代码：读 L773-786 实证 L785 无条件重置使守卫永假 → 删守卫，保留无条件首发（实测 label 逻辑与 HEAD 逐字同，非回归；我探针早前误报 MISS 是传了函数不收的 `callbacks` 形参——已用函数签名与 diff 双面澄清）。
- #3 🔵 需求 §2.5 目的句「投入比例」在裁剪后检查单与设计 §7.3 四项组织均无对应 → 按评审建议改需求表述（删「与投入比例」四字），不往检查单加回。

**修复后验证**：`node --check` OK · git diff 复核 label 逻辑零漂移 · doc-anchor-graph 6/6 绿 · 十触发分支冒烟重跑全 OK（含 shortCadence/milestone）。

**会话自纠记录**：本批实施中我发现自己的行为与用户裁定方向相左两次并当场改向——(a) 最初仍按旧习惯给了 439 字符检查单并逐轮删到 350 达标（应一次写到位）；(b) 修 #1/#2 时用 bash 跑 `git diff` 复核（应走 git 工具）。均已在当轮纠正，记档防复发。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

**验证与收口结论（2026-11-30）**：检查单 900+ 字 → 375 字符（无空白 350 达标，实测 node 读数）；TRIGGER_REASONS 十条 + goalHint/advisorHint/engDesignerHint/codeReadHint/readinessHint×5/graphHint/searchHint/askHint/timerHint 全部削为「触发事实 + 一句行动指引」；重复强约束词（无任何豁免∥囫囵吞枣∥警惕隧道视野∥整齐完备∥严禁 bash 切片）在规划步提示面零残留（grep 实证，common.md 等系统提示面既有独立出处不属本批射程）；repo_graph context 起手、查网主动触发、question 分叉三面各保留一次（#96/#97 批用户裁定的行为契约未丢）。机制零改动：触发面∥冷却∥零工具副作用∥B 段有界注入∥task_sync 解析全部未动。评审轮 1 pass（3 🔵 全修复）；验证 = node --check OK ∥ 十触发分支冒烟全 OK ∥ doc-anchor-graph 6/6 绿 ∥ doc_check gate PASS。
