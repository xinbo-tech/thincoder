# 2026-11-19 · engineering-task-consult
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19：「task不回推以后，我希望在工程模式下放开，同时放开会诊和飞刀。」；随后两次改判：「飞到先不开了。」。。
> 台账 = #2569（TOOLS · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 757d6870fe81e6e845115cda543f810564a0e7b4
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求裁定与边界

- **覆盖账 = #2569**。
- **已定决定**：工程模式放开 `task` 与 `consult`；`escalate` 保持禁用 · 用户原话：「task不回推以后，我希望在工程模式下放开，同时放开会诊和飞刀。」「飞到先不开了。」 · 时间：2026-11-19。
- **task 语义**：只作轻量进度清单；批档与台账仍是追踪权威；pending 项不触发完成回推、不延长回合。
- **consult 语义**：配置了 `agent.consultModels` 时工程模式可开会诊；保持只读、digest 与现有会诊机制不变。
- **escalate 边界**：本批不开放；`subagent-actions.mjs` 的工程模式拒绝保持原样，不改其 coder 子代理路径。
- **零改面**：`plan` 仍不在工程模式；普通模式的 task/consult/escalate 行为不变；不改 consult 池、预算、报告机制。

## 开批前研究

- 库内 = 已读 `docs/core/requirements/TOOLS.md` §3、`docs/core/design/TOOLS.md` §1、`docs/core/requirements/CONSULTATION.md`、`docs/core/design/ESCALATE.md`。
- 现行 task 门 = `thincoder-core/agent/family-tools.mjs` 工程分支只返回 `[timerTool, knowledgeTool, …depthOnly]`；`thincoder-core/agent-tools/task.mjs` 的 `execute` 另有工程模式机械拒。两处都须拆。
- 现行 consult = `family-tools.mjs` 的 `consultTools` 只按 `consultModels.length` 注册，不按工程模式过滤；`consult.mjs` 无工程模式门。代码侧无需新增开关，需求与设计需明确其可用性。
- 现行 escalate = `subagent-actions.mjs` 的 `executeEscalateAction` 明确拒绝工程模式；本批不动。
- 文档面 = `TOOLS.md` §3 写「工程模式 task 不使用」；`docs/core/design/TOOLS.md` §1 写「工程模式下 task 与 plan 都不入表」。两处都须改。
- 测试面 = 现有集成测试未覆盖工程模式 task/consult 注册；需新增批旁单测或集成负例，证明 task 可用、consult 可用、escalate 仍拒。
- 台账查重 = `TOOLS` 板待讨论为空；`#2569` 已由本批接管。
- 库外 = B 类：改动面 = 工具装配、工具执行门与需求/设计文档；外部断言 = 零。

## 追加勘察：旧口径的落点

- `thincoder-core/prompts/discipline-engineering.md` 第 41 行仍写「`The task tool is mechanically disabled in engineering mode.`」，与本批目标冲突，须改。
- `thincoder-core/prompts/knowledge/tool-task.md` 写「Engineering mode: `task` is unavailable…」，须改。
- `thincoder-core/agent/helpers.mjs` 的 `AUTO_TURN_DIGEST_DOMAIN_ENG` 与 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG` 都声明「the task tool is disabled」并丢掉 task 指针；task 放开后这两个工程变体不再需要丢该指针。
- `docs/core/design/TOOLS.md` §1 第 40 行写「工程模式下 task 与 plan 都不入表」，须改为 task 入表、plan 仍不入表。
- `docs/core/design/CONSULTATION.md` 只写顾问机制，无模式门；本批需补一句工程模式同样可用，机制零改。
- `docs/core/design/ESCALATE.md` 仍写工程模式不可用；本批保持，不动。
- `thincoder-core/agent-tools/subagent.mjs` 的工程角色门仍拒 `coder`；本批不碰，escalate 保持禁用。

## 第 1 轮设计评审后的修订裁定

Suggestion 列是评审席建议，执行者是 eng-designer；第 1–9 项全部采纳，按发现编号 1 至 9 修订，报告写“编号 → 改动”，给出文件路径与章节。本轮不改代码、不改需求档、不点火评审、不处理 escalate 放开。

| # | 修订要求 |
|---|---|
| 1 | 把 `thincoder-vscode/src/agent/setup-reminders.mjs`、`turn-domains.mjs`、`setup.mjs` 加入 §2 受影响文件表与机读清单；设计明确 `composeTurnDomain` 的新形状与调用点；验收补 VSC 组合面。 |
| 2 | 删除 §2 的逐档行数与 `Get-Content` 口径；档位一律用 `countContentLines`，过程档不写读数；按今日盘面重新核 helpers / family-tools / task / run-start。 |
| 3 | 删掉 §2 对旧句「普通模式的轻量进度清单」的引用；§1 已记该句由主 agent 改为「轻量进度清单」。 |
| 4 | `family-tools.mjs` 两处头注释的旧口径纳入清扫：task 入表、工程模式不再机械停用。 |
| 5 | RTM 增量改指 `test/rtm/tooling.md` 的 CLI 50 节，不写 `test/RTM.md` 的故事节。 |
| 6 | §2 补「最近先例」；写明为何不复用 escalate 的双门先例，而是拆 task 双门。 |
| 7 | §2 补「勘察证据」行，写明实际读过的提示词、代码与设计档。 |
| 8 | `TOOLS.md` §1 的「两种模式」改为 `tiny / normal / engineering` 三档表述。 |
| 9 | `TOOLS.md` §1 的「轻进步清单」改为「轻量进度清单」。 |

## 第 2 轮设计评审后的修订裁定

第 2 轮通过并签发 token，但第 1–6 项须在实施前修掉，否则设计档与任务书仍漂。按编号 1 至 6 修订，报告写“编号 → 改动”，给出文件路径与章节。本轮不改代码、不改需求档、不点火评审。

| # | 修订要求 |
|---|---|
| 1 | 删除 §2 中「拆后读数记 §5」；`helpers.mjs` 拆档后的读数只留在命令输出，不写进 §5 或过程档。 |
| 2 | `AGENT-LOOP-ASYNC-POOL.md` §8.6 把两枚轮域常量与文本一族的位置改到 `turn-domain-text.mjs`，不再说“同在 `helpers.mjs`”。 |
| 3 | 删除 `composeTurnDomain` 的「非布尔即拒」分支：唯一调用点传 `=== true` 比较结果，没有真实观测或复现路径；保留两入参必填。 |
| 4 | RTM 增量点名 `CLI 50-7` 落在 `test/integration/tool-description-tiers.test.mjs`，不写泛称。 |
| 5 | `family-tools.mjs` 第五处旧口径「task execute 门已同向」纳入清扫并写入残留读数。 |
| 6 | §8.6 的「两种模式」改为 `tiny / normal / engineering` 三档表述。 |

## 第 3 轮设计评审后的修订裁定

第 3 轮未签发 token。第 1–5 项全部采纳，按编号 1 至 5 修订，报告写“编号 → 改动”与文件路径。本轮不改代码、不改需求档、不点火评审；`escalate` 保持禁用。

| # | 修订要求 |
|---|---|
| 1 | 工程模式 `task` 只进 depth 0 固定段；`depth > 0` 的工程子代理不入表。设计表达式改为按深度守卫，补 C1b 断言 `assembleFamilyTools({depth:1, engineering:true})` 不含 task；KD5 与设计表达式必须一致。 |
| 2 | `docs/core/design/CONTEXT-COMPACTION.md` 的 B-writer 行把 `injectEngineeringReminder` 改指 `turn-domain-text.mjs`；§2 落笔名单补这份设计档。 |
| 3 | `turn-domain-text.mjs` 补三问结论：现成件在哪里、名字是什么、消费者是谁；没有现成件则写清已查面。 |
| 4 | `AGENT-LOOP-ASYNC-POOL.md` §8.6 修“这两轮”的指代，改为明确对象。 |
| 5 | RTM 新例标题去掉未断言的“escalate 仍拒”，或把该断言写进用例；同时注明它服务哪条验收。 |

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


## 本批条目（覆盖）

- **#2569 · 工程模式放开 task 与 consult，escalate 保持禁用**（TOOLS 板 · 归批）。需求落点 = `docs/core/requirements/TOOLS.md` §3「角色与模式」的两条（task ∥ consult）与 `docs/core/requirements/CONSULTATION.md` §2「行为」末条。
- **明确排除**：`plan` 仍不入工程模式工具表；工程模式 `escalate` 仍被拒（`thincoder-core/agent-tools/subagent-actions.mjs` 的 `executeEscalateAction` 逐字不动）；`subagent` 的工程角色门仍拒 `coder`；会诊池、预算、digest 机制零改；普通模式的 task / plan / consult / escalate 行为逐字不变。

## 设计档落点

- `docs/core/design/TOOLS.md` §1「装配」——工程模式 task 入表（仅 depth 0）、plan 不入表并写出各自理由；task 一条按 tiny / normal / engineering 三档表述，清单名用「轻量进度清单」（本轮已落）。
- `docs/core/design/CONSULTATION.md` §1「发起」——注册条件只有池非空，模式不参与过滤，子代理段不挂会诊工具（本轮已落）。
- `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「注入的三段：按存活期分」——B 段写者表里 `injectEngineeringReminder` 的落点改指 `thincoder-core/agent/turn-domain-text.mjs`（本轮已落）。
- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」——域文本按批准档分版，不按工作模式分版；组合点 `composeTurnDomain(upstreamTurn, timerTurn)` 的入参只有轮型、无缺省、唯一调用点与 overlay 拼法；AUTO 档不覆盖上行唤醒轮与 timer 轮（本轮已落）。
- 不改：`docs/core/design/ESCALATE.md` §1「depth>0、工程模式或空池明确不可用」仍是当前事实。

## 机制设计

**① task 装配面**：`thincoder-core/agent/family-tools.mjs` 的 `assembleFamilyTools` 返回式按深度守卫。工程模式 depth 0 取 `[taskTool, timerTool, knowledgeTool, ...depthOnly]`。

工程模式 depth > 0 与改前逐字相同，仍是 `[timerTool, knowledgeTool, ...depthOnly]`。守卫按深度判，不按模式位判：`thincoder-core/agent-tools/subagent-spawn.mjs` 给工程子代理落 `engineering: true`（`mode: "engineering", engineering: true`）。

`thincoder-core/agent/setup.mjs` 又把 `agent.config?.agent?.engineering === true` 原样交给 `assembleFamilyTools`——只认模式位，task 就会漏给工程子代理。

普通分支 `[taskTool, planTool, timerTool, knowledgeTool, ...depthOnly]` 逐字不动。depth>0 各角色段不含 task，本批不加：进度清单是主链的面，子代理的任务书是批档 §2。

这条理由对工程子代理同样成立，`depthOnly` 的 depth>0 各段今日就没有 task，本批不动它们。

同档五处旧述随本笔改口径（D14 删名域内的旧述）：档头的「返回 = 家族段数组……task 不入表（F10——工程模式机械停用」一段；固定段注释里的「task 随模式位——F10（task 工程模式机械停用」「工程模式固定段 = plan / task 皆不入表」「execute 层另有机械拒兜底」；同段末的「`subagentRoles` + spawn 门 / task execute 门已同向」。

改后写当前事实：工程模式固定段按深度分——depth 0 = plan 不入表、task 入表；depth > 0 = 两者皆不入表。task 的门只在装配面一处。

扫描域 = 本档全文，预期残留 = 0 处「机械停用」（上面第 1、2 处同此词）∥ 0 处「plan / task 皆不入表」∥ 0 处「execute 层另有机械拒兜底」∥ 0 处「task execute 门已同向」。

**② task 执行门**：`thincoder-core/agent-tools/task.mjs` 的 `execute` 删掉开头那段工程模式机械拒（连同它的注释）；其后的归一化、`agent.tasks` 写入、`_onTaskUpdate`、`pushContextNudge` 与回执文案逐字不动。

一删一放的理由：现状是双层门（装配摘掉 + execute 兜底）；装配放行后兜底仍在，就会拒掉已入表的合法调用——门只留装配面一处，同一个问题不再有第二个答案。

**③ consult 面**：代码零改。注册条件 = `consultModels.length` 非空，位置在 depth-0 段（`consultTools` 拼进 `depthOnly` 的 `depth === 0` 分支），与 `engineering` 无关。需求与设计各补一句口径，机制不动。

**④ escalate 面**：`family-tools.mjs` 里 `action` 描述的装饰条件 `consultModels.length && !engineering` 保持——工程模式不装饰 escalate 候选池；`executeEscalateAction` 的工程拒绝保持。工程模式拿意见走 `consult_start`，不走 escalate。

**⑤ 消化轮域文本**：工程模式与普通模式的 digest 域文本逐字相同，模式不再是这组文本的分版维度（设计 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6）。

- **核侧**：删 `AUTO_TURN_DIGEST_DOMAIN_ENG` 与 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG` 两枚常量（与基座只差整理清单的第二项，而第二项写的是 task 停用）。`thincoder-core/agent/run-start.mjs` 的两处模式三元折叠成基座常量，导入面与两处注释里「F10」∥「the task tool is disabled」的措辞随常量一起走。
- **端侧**：`thincoder-vscode/src/agent/setup-reminders.mjs` 的转口表去掉 `AUTO_TURN_DIGEST_DOMAIN_ENG`（基座四名变三名，同档头注同改）；`thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 去掉模式入参，新形状与唯一调用点见 `AGENT-LOOP-ASYNC-POOL.md` §8.6 与 KD6；`thincoder-vscode/src/agent/setup.mjs` 的调用点随之少传一个实参。端 overlay 的拼法（收尾 `]` 之前）零改。
- **拆档**（CODE-TIER §2.1）：回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`（本批新建），`thincoder-core/agent/helpers.mjs` 再出口保导入面零改；两枚常量的删除在新档里落。

- **新档三问**：`existing:` `thincoder-core/agent/helpers.mjs`——文本一族今日就在这一区段（`ENG_ON_REMINDER` 到 `injectEngineeringReminder` 连成一区），本批搬位置、不造内容。
- name（逐字，今日十条）：八条迁入新档——`ENG_ON_REMINDER` ∥ `ENG_OFF_REMINDER` ∥ `AUTO_TURN_DIGEST_DOMAIN` ∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` ∥ `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN` ∥ `DIGEST_ACCOUNT_DOMAIN` ∥ `injectEngineeringReminder`；另两条随本批删除、不迁——`AUTO_TURN_DIGEST_DOMAIN_ENG` ∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG`。
- consumers（八处）：`thincoder-core/agent.mjs`（再出口两枚 ENG 提醒）∥ `thincoder-core/agent/run-start.mjs` ∥ `thincoder-core/agent/run-stages.mjs` ∥ `thincoder-core/agent/digest-account.mjs` ∥ `thincoder-core/agent-tools/eng.mjs` ∥ `thincoder-cli/src/tui/cmd-eng.mjs` ∥ `thincoder-vscode/src/agent/setup-reminders.mjs` ∥ `thincoder-server/src/agent/chat.mjs`（经 `loadCoreTurnDomains` 取 `AUTO_TURN_DIGEST_DOMAIN` ∥ `TIMER_TURN_DOMAIN`）。
- 导入面零改靠再出口：`thincoder-core/agent.mjs` 的 `export { ENG_ON_REMINDER, ENG_OFF_REMINDER } from "./agent/helpers.mjs"` 逐字不动，八处消费者不改导入。
- **删名域与残留读数**（D14）：扫描域 = 全仓 `**/*.mjs`（含 thincoder-cli / thincoder-vscode / thincoder-server / bench）；预期残留 = 0 处引用两枚 ENG 常量，命中即删除或改指向。
- **指向**：域文本的机制单源是 `AGENT-LOOP-ASYNC-POOL.md` §8.6；`helpers.mjs` 现有注释指的 `TOOLS.md §6.15.3` 在本仓设计档不存在，落笔时一并改指向 §8.6。

**⑥ 提示词面**（eng-coder 落笔；我不改提示词）：

- `thincoder-core/prompts/discipline-engineering.md`——「The `task` tool is mechanically disabled in engineering mode.」改为工程模式的 task 语义：可用，只作轻量进度清单；追踪权威仍是批档与台账；pending 项不触发完成回推、不延长回合。
- `thincoder-core/prompts/knowledge/tool-task.md`——「Engineering mode: `task` is unavailable - the batch record and the ledger are the tracking authority there.」改为同一语义的自足一句，不引用档名或节号。
- 不动：`thincoder-core/prompts/knowledge/tool-subagent.md` 的 escalate「Not available in engineering mode」——仍是事实。`thincoder-core/prompts/persona-engineering.md` 的「Keep `consult` available for hard judgment calls.」已是当前事实。

**⑦ 随之生效、不需改动的机制**：`task` 可用即 `pushContextNudge` 轻推同起（CONTEXT-COMPACTION 的 F-CC4），`agent.tasks` 的 `tasks` 格回注同理——两处都不按模式判，本批不碰。

## 勘察证据（本轮实读）

- **代码**：`thincoder-core/agent/family-tools.mjs`（工程分支返回式、固定段注释、档头两条头注、`consultTools` 注册条件、`consultModels.length && !engineering` 装饰条件）· `thincoder-core/agent/setup.mjs`（`assembleFamilyTools` 调用点的 `engineering` 实参 = `agent.config?.agent?.engineering === true`）· `thincoder-core/agent-tools/subagent-spawn.mjs`（工程子代理 `childConfig` 落 `engineering: true`——深度守卫的依据）· `thincoder-core/agent-tools/task.mjs`（`execute` 开头的工程拒绝块与回执文案）· `thincoder-core/agent/helpers.mjs`（两枚工程 digest 常量与文本区段的起止）· `thincoder-core/agent/run-start.mjs`（`pushTurnDomainText` 的两处模式三元）· `thincoder-server/src/agent/chat.mjs`（`loadCoreTurnDomains` 取域文本）· `thincoder-vscode/src/agent/setup-reminders.mjs`（转口四名）· `thincoder-vscode/src/agent/turn-domains.mjs`（`composeTurnDomain` 现状 = 三入参三级选择）· `thincoder-vscode/src/agent/setup.mjs`（调用点的三实参）。
- **设计档**：`docs/core/design/TOOLS.md` §1「装配」· `docs/core/design/CONSULTATION.md` §1「发起」· `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」· `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「注入的三段：按存活期分」· `test/rtm/tooling.md` 的 CLI 50 节。
- **标准**：`docs/core/standards/CODE-TIER.md` §2（500 设计时线 ∥ 800 收口线）∥ §7（量法 = `countContentLines`）。
- **集成索引**：`test/rtm/tooling.md` 的 CLI 49 节 ∥ CLI 50 节（六态行、以及「从下一次真实请求体读工具面」的取法先例）。
- **需求**：`docs/core/requirements/TOOLS.md` §3「角色与模式」· `docs/core/requirements/CONSULTATION.md` §2「行为」· `docs/core/requirements/AGENT-LOOP.md` 的 task 条。
- **提示词两档**：依 §1「追加勘察：旧口径的落点」的记录（本轮未重读——`thincoder-core/prompts/discipline-engineering.md` ∥ `thincoder-core/prompts/knowledge/tool-task.md`）。

## 最近先例

- **同族拆档先例** = `thincoder-core/agent/helpers.mjs` 档头自述「2026-09-05 module-split：自 agent.mjs 迁入——agent.mjs 530 > 500 硬限——agent.mjs re-export 保 import 面」。本批对同一档用同一处置：文本一族迁出，原档再出口，导入面零改。
- **模式门先例** = 固定段按「谁用得上」分，不按模式分：`timer` ∥ `knowledge` 全模式全深度在固定段，`read_history` 只 depth-0。task 这一笔走同一条线。
- **不复用 escalate 的双层**：`thincoder-core/agent-tools/subagent-actions.mjs` 的 `executeEscalateAction` 工程拒绝是门；`family-tools.mjs` 的 `action` 描述条件 `consultModels.length && !engineering` 只是候选池信息——不装饰，模型照样能调。两层不是同一问题的两个答案，留着不冲突。task 的两层是同一问题（能不能用）的两处答案，见 KD1。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/family-tools.mjs | — |
| thincoder-core/agent-tools/task.mjs | — |
| thincoder-core/agent/helpers.mjs | 拆：回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`（本批新建），本档再出口保导入面零改；落步 = 实施轮 |
| thincoder-core/agent/turn-domain-text.mjs | 新档：承 `ENG_ON_REMINDER` ∥ `ENG_OFF_REMINDER` ∥ `injectEngineeringReminder` ∥ `AUTO_TURN_DIGEST_DOMAIN` ∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` ∥ `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN` ∥ `DIGEST_ACCOUNT_DOMAIN`；两枚工程变体的删除在新档里落 |
| thincoder-core/agent/run-start.mjs | — |
| thincoder-vscode/src/agent/setup-reminders.mjs | — |
| thincoder-vscode/src/agent/turn-domains.mjs | — |
| thincoder-vscode/src/agent/setup.mjs | — |
| docs/batches/2026-11-19-engineering-task-consult.test.mjs | —（本批新建的单测档，收口时删除） |

**档位**（量法 = `countContentLines`，实现 = `thincoder-core/agent-tools/batch-tier-gate.mjs`；按今日盘面现量，复量命令随本笔报告给出）：`thincoder-core/agent/helpers.mjs` 越过设计时线 500 ⇒ 处置 = 该档那一行的拆，落步在本批内；其余各档在线内，按 CODE-TIER §2.1 不写「因此不拆」的结论。读数只留在命令输出，不入本档（CODE-TIER §2.2）。

非机读的落笔面（提示词与文档）：`thincoder-core/prompts/discipline-engineering.md` ∥ `thincoder-core/prompts/knowledge/tool-task.md` ∥ `docs/core/design/TOOLS.md` ∥ `docs/core/design/CONSULTATION.md`。

另一组设计档：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` ∥ `docs/core/design/CONTEXT-COMPACTION.md`（B 段写者行改指 `turn-domain-text.mjs` 的 `injectEngineeringReminder`）。

## 验收对照（逐条回需求）

- **A1 ← `docs/core/requirements/TOOLS.md` §3「工程模式暴露 task，只作轻量进度清单」**：工程模式主链（depth 0）工具表含 `task`，工程子代理（depth > 0）表内不含 `task`；`task` 调用在工程模式返回 `Task list updated:` 回执并写入 `agent.tasks`。判据 = 单测 C1 ∥ C1b ∥ C3。
- **A2 ← `docs/core/requirements/TOOLS.md` §3「工程模式在配置了 agent.consultModels 时暴露 consult_start 与 consult_stop」**：池非空时两工具在工程模式主链表内，空池时都不在。判据 = 单测 C2 ∥ 集成 `CLI 50-7`。
- **A3 ← `docs/core/requirements/CONSULTATION.md` §2「工程模式同样可用；只要 agent.consultModels 非空，consult_start 与 consult_stop 即注册，不因模式隐藏」**：同一池、同一 depth-0 调用下，`engineering: true` 与 `engineering: false` 得到的会诊工具名集合相等。判据 = 单测 C2。
- **A4 ← 边界（§1 已定决定的 escalate 半边 + plan 零改面）**：工程模式表内无 `plan`；`subagent` 的 `action:'escalate'` 在工程模式 `execute` 仍返回点名 engineering 的 Error。判据 = 单测 C1 ∥ C5。
- **A5 ← 零改面（普通模式逐字不变）**：普通模式 depth-0 家族段的名字序列与改前一致（`task` 在首、`plan` 次之、`timer`、`knowledge`，其后按当前 depth 段追加）。判据 = 单测 C4。
- **A6 ← `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「域文本按批准档分版，不按工作模式分版」**：工程模式选中的域文本等于基座常量；两枚 ENG 常量在全仓零引用。判据 = 单测 C6 + D14 扫描读数。
- **A7 ← `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「组合点 = `composeTurnDomain(upstreamTurn, timerTurn)`，模式不进这个选择」**：VSC 组合面的 digest 轮文本 = 核基座去掉收尾 `]`、再接端 overlay 与 `]`，逐字成立；轮型翻真即换成该轮的基座；tiny / normal / engineering 三档走同一发（模式不是入参）。判据 = 单测 C7 + C6 的 D14 扫描（VSC 目录同样零命中）。

## 用例表（批旁单测 `docs/batches/2026-11-19-engineering-task-consult.test.mjs`）

| 例 | 输入 | 期望（业务可观测） |
|---|---|---|
| C1 | `assembleFamilyTools({depth:0, engineering:true, consultModels:[]})` | 名字集合含 `task`、不含 `plan`、含 `timer` ∥ `knowledge` |
| C1b | `assembleFamilyTools({depth:1, engineering:true, role:"eng-coder", batchDoc:"…"})` | 名字集合不含 `task`（工程子代理不入表） |
| C2 | 同一调用 + 非空 `consultModels`，模式位取真 ∥ 假各一次 | 两次的会诊工具名集合相等且 = `{consult_start, consult_stop}`；空池时两次都不含 |
| C3 | `taskTool.execute({items:[…]}, {agent:{config:{agent:{engineering:true}}, …}, depth:0})` | 不返回 Error，返回 `Task list updated: N/M done…`，且 `agent.tasks` 被写 |
| C4 | `assembleFamilyTools({depth:0, engineering:false, consultModels:[]})` | 名字序列前四项 = `task` ∥ `plan` ∥ `timer` ∥ `knowledge` |
| C5 | 工程模式下 `subagentTool.execute({action:"escalate", …})` | 返回 Error 且文案点名 engineering（与改前逐字同） |
| C6 | 在全仓 `**/*.mjs` 里检索两枚 ENG 常量名 | 引用 0 处（D14 预声明读数） |
| C7 | 端 `composeTurnDomain(false, false)` ∥ `(true, false)` ∥ `(false, true)` | ① 第一发 = `AUTO_TURN_DIGEST_DOMAIN` 去收尾 `]`，接 ` ` + `VSC_TURN_OVERLAY` + `]` 逐字相等；② 第二发基座 = `UPSTREAM_TURN_DOMAIN`、带端 overlay；③ 第三发基座 = `TIMER_TURN_DOMAIN`、带端 overlay |

## RTM 集成增量（对照 `test/rtm/tooling.md`）

- **重写**：无。`CLI 49-*`（`test/integration/tool-role-fitting.test.mjs`）查 depth>0 角色段的只读变体与动作门；`CLI 50-1`–`50-6` 查三档提示词、描述档与写门参数面（`test/integration/tiny-mode.test.mjs` ∥ `test/integration/tool-description-tiers.test.mjs`）——两族都不查工程模式 depth-0 的工具名集合。`test/integration/tester-role.test.mjs` 虽取 `assembleFamilyTools({depth:0, engineering:true})`，只查 `doc_graph` 的枚举与只读位，不受本批影响。
- **删除**：无。
- **新增**：`CLI 50-7`，标题「工程模式主链工具表带 task、不带 plan，会诊池非空时带 consult_start/stop」。它服务验收 A2（会诊池非空时两工具在工程模式主链表内），并把 A1 的入表半边与 A4 的 plan 半边一并钉在真实请求体上。

- escalate 仍拒不进本行：那是 `execute` 面的动作门，请求体里的工具名集合看不出它；该面由单测 C5 判（见 A4）。
- 落法 = 先把编号与该行写进 `test/rtm/tooling.md` 的 CLI 50 节（该节「六态」行随之变七态），再在 `test/integration/tool-description-tiers.test.mjs` 写同名用例 `test('CLI 50-7 …')`。
- 断言面 = 真实工程模式会话请求体里的工具名集合（取法先例 = `CLI 50-1` 从下一次真实请求体读注入与工具面）。

## 关键决策（含被否方案）

- **KD1**：task 走「装配放行 + 删 execute 门」。先例对照见「最近先例」第三条：escalate 的双层是「一道门 + 一块池信息」，task 的双层是同一问题（能不能用）的两处答案——装配放行后兜底仍在，就会拒掉已入表的合法调用。「装配放行、execute 保留」因此被否：模型先拿到工具再被拒，白花一个回合。
- **KD2**：两枚工程 digest 常量删除，不是在原位改写，端侧转口表同步掉一名。改写后它们与基座常量逐字相同，留着就是两份同文，下次改文要改三处；差异消失，常量就该消失。
- **KD3**：consult 零改代码，只在需求与设计补口径。加一个 `engineering` 开关被否：开关没有第二个消费点，读它的人会以为默认关着。
- **KD4**：集成增量加 `CLI 50-7`。装配结果没有别的账可查，回归只会以「模型手里少一个工具、或多一个计划面」出现；一条用例把三个边界钉在真实请求体上。
- **KD5**：不把 task 加进 depth>0 各角色段，装配式因此按深度守卫（见 ① 与 `docs/core/design/TOOLS.md` §1「装配」）。子代理的任务书是批档 §2，给它一份进度清单只多一个会漂的第二账。工程子代理的 `engineering` 位为真，守卫只认模式位就会把 task 漏给它们。
- **KD6**：`composeTurnDomain` 去掉模式入参，不是留着不用。留着不用的入参会让下一个读者以为模式仍分流；两个轮型入参不给缺省，缺省会让一次调用静默落到 digest 基座。
- **KD7**：`thincoder-core/agent/helpers.mjs` 越设计时线，处置 = 本批内拆出文本一族（CODE-TIER §2.1「拆（分拆在本批内落成）」），不写「另批另评」——本批动的正是那一区段，此刻不拆，下一批要为一个没变过的理由再拆一次。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | design AGENT-LOOP-ASYNC-POOL.md §8.6 "端壳的呈递 overlay 经 `turnDomainText` 组合注入，该组合点目前只覆盖手动档。" ∥ batch §2 ⑤ landing list lacking the two VSC files while `setup-reminders.mjs` re-exports `AUTO_TURN_DIGEST_DOMAIN_ENG,` and `turn-domains.mjs` reads `(engineering ? AUTO_TURN_DIGEST_DOMAIN_ENG : AUTO_TURN_DIGEST_DOMAIN)` |
    | 2 | 🟡 | New | batch §2 "读数 501 行" ∥ "分拆判定读数（ruler = `Get-Content \| .Count` 行计数，2026-11-19）" vs CODE-TIER §2.2 "行数不写进过程记录" and §7 "只由 `countContentLines` 计算" |
    | 3 | 🟡 | New | batch §2 上抛项 "「`task` 只作普通模式的轻量进度清单。" vs requirements/AGENT-LOOP.md §2.3 "`task` 只作轻量进度清单。" |
    | 4 | 🟡 | New | family-tools.mjs header "task 不入表（F10——工程模式机械停用" ∥ fixed-segment comment "task 随模式位——F10（task 工程模式机械停用" |
    | 5 | 🟡 | New | batch §2 "编号先写进 `test/RTM.md` 的 CLI 50 故事节" vs test/rtm/tooling.md heading "## CLI 50. 三档模式切换、极简提示词与知识查询" and its "六态 = 50-1 正常 · 50-2 正常 · 50-3 边界 · 50-4 正常 · 50-5 正常 · 50-6 正常" |
    | 6 | 🟡 | New | batch §2 "关键决策（含被否方案）" carries KD1–KD5, no precedent coordinates |
    | 7 | 🟡 | New | batch §2 has no survey-evidence line; §1 carries "库外 = B 类：改动面 = 工具装配、工具执行门与需求/设计文档；外部断言 = 零。" |
    | 8 | 🔵 | New | design TOOLS.md §1 "task 两种模式都入表" |
    | 9 | 🔵 | New | design TOOLS.md §1 "一条轻进步清单" vs requirements/TOOLS.md §3 "只作轻量进度清单" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | batch §2 affected-files row "落步 = 实施轮，拆后读数记 §5" vs its own tier line "读数只留在命令输出，不入本档（CODE-TIER §2.2）" and `CODE-TIER.md` §2.2 "行数不写进过程记录，由收口面自己读盘量。" |
    | 2 | 🟡 | New | design AGENT-LOOP-ASYNC-POOL.md §8.6 "两枚常量同在 `thincoder-core/agent/helpers.mjs`——`UPSTREAM_TURN_DOMAIN` 与 `TIMER_TURN_DOMAIN`" vs batch §2 "回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`（本批新建）" |
    | 3 | 🔵 | New | design AGENT-LOOP-ASYNC-POOL.md §8.6 "缺参或非布尔即拒并点名该入参" ∥ C7 "④ 非布尔入参抛错并点名该入参（不静默落到 digest 基座）" vs the only call site "opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, agent.config?.agent?.engineering === true, opts.timerTurn === true)" |
    | 4 | 🔵 | New | batch §2 "再在 `test/integration/` 写同名用例 `test('CLI 50-7 …')`" — no landing file named |
    | 5 | 🔵 | New | family-tools.mjs "`subagentRoles` + spawn 门 / task execute 门已同向）。" vs batch §2 "预期残留 = 0 处「机械停用」∥ 0 处「execute 层另有机械拒兜底」" |
    | 6 | 🔵 | New | design AGENT-LOOP-ASYNC-POOL.md §8.6 "两种模式这一轮的整理清单逐字相同" vs design TOOLS.md §1 "task 三档都入表（tiny / normal / engineering）" |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `family-tools.mjs` "? [timerTool, knowledgeTool, ...depthOnly]"; `setup.mjs` "engineering: agent.config?.agent?.engineering === true,"; batch §2 KD5 "不把 task 加进 depth>0 各角色段。"; case table C1–C7 all depth:0 |
    | 2 | 🟡 | New | `CONTEXT-COMPACTION.md` "`agent/helpers.mjs` 的 `injectEngineeringReminder`" vs batch §2 "回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`" |
    | 3 | 🟡 | New | batch §2 affected-files row "拆：回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`（本批新建）" — no `existing:` / `none found:` / `existing but unusable:` answer |
    | 4 | 🔵 | New | `AGENT-LOOP-ASYNC-POOL.md` §8.6 "AUTO 档暂不覆盖这两轮——没有实测场景。" |
    | 5 | 🔵 | New | batch §2 RTM delta "断言面 = 真实工程模式会话请求体里的工具名集合" vs case title "escalate 仍拒" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 2 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | design TOOLS.md §1 「task 三档都入表（tiny / normal / engineering）：装配只认 `engineering` 一个模式位」 ∥ 「task 只给 depth 0 这一档」 vs the same section's `… : [taskTool, planTool, timerTool, knowledgeTool, …]` and `family-tools.mjs` fixed segment returned for every depth in the non-engineering branch |
    | 2 | 🟡 | New | batch §2 A6 「工程模式选中的域文本等于基座常量；两枚 ENG 常量在全仓零引用。判据 = 单测 C6 + D14 扫描读数」 vs case table C6 「在全仓 `**/*.mjs` 里检索两枚 ENG 常量名」 |
    | 3 | 🟡 | New | requirements/TOOLS.md §3 「工程模式暴露 task，只作轻量进度清单」 ∥ requirements/CONSULTATION.md §2 「只要 agent.consultModels 非空，consult_start 与 consult_stop 即注册，不因模式隐藏」 vs design TOOLS.md §1 「task 只进 depth 0 的固定段」 and design CONSULTATION.md §1 「子代理段不挂会诊工具」 |
    | 4 | 🔵 | New | design CONSULTATION.md §1 「注册条件只有一条：池非空。」 ∥ 「会诊工具挂在主链（depth-0）段」 |
    | 5 | 🔵 | New | batch §2 tier line 「复量命令随本笔报告给出」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

用户以「B」选定飞刀的工程门方案，随后两次以「飞到先不开了。」把 `escalate` 移出范围；以「继续」批准继续设计、实施与收口。

本批最终范围 = 工程模式主链（depth 0）放开 `task` 与 `consult`；`escalate` 保持禁用；`plan` 仍不在工程模式。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施记录（eng-coder · 2026-11-19）

**实施摘要**（一行一条落点）：

- task 的门只留装配面：`thincoder-core/agent/family-tools.mjs` 工程分支按深度守卫（depth 0 入表、depth > 0 不入表），普通分支逐字不变。
- `thincoder-core/agent-tools/task.mjs` 的 `execute` 工程拒与其注释一并删除；其后的归一化 / `agent.tasks` / `_onTaskUpdate` / `pushContextNudge` / 回执文案未动。
- consult 代码零改：注册条件只有池非空，位置在 depth-0 段。
- escalate 两面保持：`subagent-actions.mjs` 的 `executeEscalateAction` 与 `consultModels.length && !engineering` 装饰条件均未动。
- 两枚工程 digest 常量删除；回合域文本与提醒文本一族迁 `thincoder-core/agent/turn-domain-text.mjs`（新建），`thincoder-core/agent/helpers.mjs` 八名再出口保导入面零改。
- VSC 组合点改 `composeTurnDomain(upstreamTurn, timerTurn)` 两入参，唯一调用点同步少传一个实参；overlay 拼法零改。
- 两档提示词改工程模式 task 语义；RTM 增 `CLI 50-7`（六态改七态）并落同名集成用例。

### 交付面（逐条对 §2 验收）

| # | 状态 | 要求 | 落点 |
|---|---|---|---|
| A1 | ✅ Done | 工程模式主链含 task、子代理不含；task 调用回执并写 `agent.tasks` | `family-tools.mjs` 深度守卫 · `task.mjs` 删 execute 门 · 单测 C1 ∥ C1b ∥ C3 |
| A2 | ✅ Done | 池非空时工程模式含 `consult_start`/`consult_stop`，空池都不在 | `family-tools.mjs` 的 `consultTools`（零改）· 单测 C2 · 集成 `CLI 50-7` |
| A3 | ✅ Done | 同一池、同一 depth-0 调用下两模式会诊名集合相等 | 单测 C2 |
| A4 | ✅ Done | 工程模式表内无 `plan`；escalate 的 execute 面仍拒且文案点名 engineering | 单测 C1 ∥ C5（C5 为整句逐字断言） |
| A5 | ✅ Done | 普通模式 depth-0 名字序列逐字不变 | 单测 C4 |
| A6 | ✅ Done | 工程模式选中的域文本 = 基座常量；两枚 ENG 常量零引用 | `turn-domain-text.mjs` · `run-start.mjs` 两处三元折叠 · 单测 C6 |
| A7 | ✅ Done | VSC 组合面 = 核基座去收尾 `]` 接端 overlay 与 `]`；模式不入参 | 单测 C7 |
| ⑤ 拆档 | ✅ Done | 文本一族迁新档、helpers 再出口、导入面零改 | `turn-domain-text.mjs` · `helpers.mjs` 八名再出口 |
| ⑥ 提示词 | ✅ Done | 两档改「可用，只作轻量进度清单；追踪权威仍是批档与台账；pending 不触发回推、不延长回合」 | `discipline-engineering.md` · `knowledge/tool-task.md` |
| RTM | ✅ Done | `CLI 50-7` 行 + 「六态」改「七态」+ 同名集成用例 | `test/rtm/tooling.md` · `test/integration/tool-description-tiers.test.mjs` |

### 越清单改动（4 处，均由 §2 正文点名授权）

- `thincoder-core/prompts/discipline-engineering.md` ∥ `thincoder-core/prompts/knowledge/tool-task.md` —— 授权位 = §2「非机读的落笔面」首项。
- `test/rtm/tooling.md` ∥ `test/integration/tool-description-tiers.test.mjs` —— 授权位 = §2「RTM 集成增量」的落法行（先写节内行，再写同名用例）。
- 机读清单内九行全部有对应改动，无清单内漏做项。

### 验证读数（命令 + 结果；读数只在此处与命令输出）

- `node --test docs/batches/2026-11-19-engineering-task-consult.test.mjs` → 8/8 pass（C1 · C1b · C2 · C3 · C4 · C5 · C6 · C7）。
- `node --test --test-name-pattern="CLI 50-7" test/integration/tool-description-tiers.test.mjs` → 1/1 pass。
- 失败侧：把 `family-tools.mjs` 临时还原为改前版本后同跑 `CLI 50-7` → 在「工程模式主链带 task」断言处失败（该测试确能红）。
- 相邻面回归：`test/integration/tester-role.test.mjs` → 2/2 · `test/integration/tool-role-fitting.test.mjs` → 3/3。
- `doc_check(mode:"gate", docs = prompts 两档 + test/rtm/tooling.md)` → `DOC-CHECK GATE: PASS`（首轮 REFUSED：`knowledge/tool-task.md` 第 10 段 304 字，拆成两行后复跑）。
- D14 删名域（产品代码 `.mjs`）：`AUTO_TURN_DIGEST_DOMAIN_ENG` ∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE_ENG` 全仓 0 命中；`F10` ∥ `§6.15.3` 在 `thincoder-core` 的 `*.mjs` 0 命中。
- 实际扫描域（对齐 §2 的「全仓 `**/*.mjs`」）：产品代码面 = 四个包 + `bench` + `test`；排除 `node_modules`/构建目录/`docs`（批旁单测自身住此、收口即删）/`.thincoder`（运行时数据，`tmp/` 下为旧批基线与打包物化副本）。
- `countContentLines` 读数：`helpers.mjs` 474（拆后回到 500 设计时线内）· `turn-domain-text.mjs` 80 · `family-tools.mjs` 229 · `task.mjs` 84 · `run-start.mjs` 225 · VSC `setup-reminders.mjs` 65 ∥ `turn-domains.mjs` 41 ∥ `setup.mjs` 343。

### 过程披露

为取失败侧读数，我对 `thincoder-core/agent/family-tools.mjs` 执行过一次 `git checkout --` 临时还原，并在同一轮按原 old/new 字符串重放两处编辑。

重跑读数与 `git status` 确认最终落盘的是本笔版本；开工前该档无其它批的未提交改动（在飞的两份批档机读清单均不含该档）。

### 审计与代码评审轮次 + 终态

| 轮 | 形式 | 结果 |
|---|---|---|
| 内部偏差审计 | `explore`（只读）1 轮 | clean：机制 ①–⑦ 全落地、A1–A7 判据面齐全、设计档三处与代码逐字一致、消费者零漏；2 条低危观察 → C5 已改为整句逐字断言 |
| 内部代码评审 | `advisor` type=code 1 轮 | pass：🔴 0 · 🟡 1 · 🔵 3 |
| 自修轮 | 1 轮 | 🔵 #3（`turn-domain-text.mjs` 注释残句）已修并复跑单测；🟡 与余下 🔵 落在他人笔域，见「上抛」 |

**终态 = clean。**

### 落地核对

**落地核对：无**（本笔未使任何设计档句子失实）。逐处核对：

- `docs/core/design/TOOLS.md` §1 的装配表达式与 `family-tools.mjs` 的工程分支等价（成员与序相同）。
- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 的 `composeTurnDomain(upstreamTurn, timerTurn)` 形状与唯一调用点，与落盘代码逐字一致。
- `docs/core/design/CONTEXT-COMPACTION.md` §1 的 B 段写者行指向 `turn-domain-text.mjs` 的 `injectEngineeringReminder`，与落盘位置一致。
- `docs/core/design/CONSULTATION.md` §1 的注册条件（池非空）与 `family-tools.mjs` 的 `consultTools` 一致。

### 上抛（不在 eng-coder 笔域）

- [上抛·待裁] 🟡 `docs/core/requirements/TOOLS.md` §3 写「工程模式暴露 task，只作轻量进度清单」，无主链限定；实现只给 depth 0（`family-tools.mjs` 工程 depth > 0 分支 `: [timerTool, knowledgeTool, ...depthOnly]`）。建议主 agent 为需求档补主链限定，或由设计档记明该收窄与理由。
- [上抛·知会] 🔵 `docs/core/design/TOOLS.md` §1「task 只给 depth 0 这一档」缺工程模式限定——tiny/normal 的 depth > 0 段实际带 task（普通分支无深度守卫）。属设计席笔。
- [上抛·知会] 🔵 §2 的 D14 声明写「扫描域 = 全仓 `**/*.mjs`」，与本笔实际扫描域（排除 `docs`/`.thincoder`/构建目录）不同；结论不受影响（产品代码面 0 命中），实际域已记于上方读数段。

## §6 验证与收口（父代理）

## 交付核验

| # | 需求 | 结果 | 依据 |
|---|---|---|---|
| 1 | 工程模式主链（depth 0）暴露 `task`，轻量进度清单，不回推 | 完成 | C1、C1b、C3 通过；`family-tools.mjs` 按深度守卫，`task.mjs` 执行门已删 |
| 2 | 工程模式 depth 0 在池非空时暴露 `consult_start` / `consult_stop` | 完成 | C2 / A3；`CLI 50-7` 真实请求体工具名集合 |
| 3 | 工程模式 `escalate` 保持禁用 | 完成 | C5 断言仍返回点名 engineering 的 Error；代码未改 |
| 4 | `plan` 仍不在工程模式 | 完成 | C1 断言不含 `plan` |
| 5 | `helpers.mjs` 拆分与旧口径清扫 | 完成 | `turn-domain-text.mjs` 已建；`helpers.mjs` 再出口；两枚 ENG 常量零引用；VSC 三消费者同步 |
| 6 | 需求、设计、提示词与实现同口径 | 完成 | 需求补主链 depth 0；设计 `TOOLS.md` 按工程模式限定深度；`discipline-engineering.md`、`tool-task.md` 已改 |

## 验证命令与读数

- `node --test docs/batches/2026-11-19-engineering-task-consult.test.mjs`：8/8 通过。
- `node --test test/integration/tool-description-tiers.test.mjs`：3/3 通过，含 `CLI 50-7` 1/1。
- `node --test test/integration/tester-role.test.mjs test/integration/tool-role-fitting.test.mjs`：2/2 与 3/3 通过。
- `node test/run.mjs`：**232/232 全绿**。
- 文档交付门：`DOC-CHECK GATE: PASS`（10 档）。

## 落地核对

- A6 的“工程模式选中的域文本等于基座常量”由 `run-start.mjs` 的 `pushTurnDomainText` 直接复核：域基座选择只看 `upstreamTurn` / `timerTurn`，不读 `engineering`；两枚 ENG 常量已删除，C6 零引用。
- VSC 组合面由 C7 覆盖 `composeTurnDomain` 的三组轮型；`setup.mjs` 调用点已按两入参同步，未启动 VSC 宿主做端到端。
- D14 实际扫描域 = 产品代码四包 + `bench` + `test`，排除构建目录、`docs`、`.thincoder`；两枚 ENG 常量在产品代码面零命中，批档 §2 的“全仓”按此域读取。
- 未改 `escalate`，未开 coder 子代理路径。

## 收口检查

- 本批单测档在收口时删除。
- 文档交付门 PASS；需求、设计与提示词同口径。
- 本批无新债。
