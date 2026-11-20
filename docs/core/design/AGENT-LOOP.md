# agent 主循环（AGENT-LOOP）· 设计

> 需求 = `docs/core/requirements/AGENT-LOOP.md`。
> 相邻设计档：`PORTABILITY.md` 的会话锚与 `ADVISOR-CONVERGENCE.md` 的确定性状态。对齐 = core 单源、宿主注入。
>
> 勘察证据：runAgent 编排与状态工厂在 `agent.mjs`，起跑与 system prompt 在 `agent/run-start.mjs` / `agent/setup.mjs`，轮循环与撞帽在 `agent/turn-loop.mjs`，收尾与 Stop 在 `agent/run-stages.mjs`；子代理归 `docs/core/design/AGENT-LOOP-SUBAGENT.md`、异步池归 `AGENT-LOOP-ASYNC-POOL.md`、上行分面归 `AGENT-LOOP-UPSTREAM.md`；需求侧口径见 `docs/core/requirements/AGENT-LOOP.md`。
>
> 相关 = 调度、写序、投递与权限。

## 1. 归属

本档负责 runAgent、装配、工具调度、完成守卫、Stop、会话锚和共享资源。其他三档负责子代理、异步池和上行细节。

## 2. 模块地图

| 模块 | 职责 |
|---|---|
| agent.mjs | runAgent 编排与状态工厂 |
| agent/run-start.mjs | beginRun、resume 状态与起跑注入 |
| agent/turn-loop.mjs | 模型轮、循环头投递、工具批与撞帽 |
| agent/chat-call.mjs | 单次模型调用与流式规则 |
| agent/assemble.mjs | 配置、provider、memory、工具与依赖装配 |
| agent/setup.mjs | prepareRun、system prompt 与上下文 |
| agent/family-tools.mjs | depth/role/mode 工具面 |
| agent/dispatch*.mjs | 预审、权限、执行、hooks 与结果 |
| agent/completion.mjs | 零工具回合守卫 |
| agent/run-stages.mjs | finally 收尾、Stop 与 guard 继承 |
| agent/post-turn.mjs | 到期 timer、自主 goal 与设计轮轮数提醒（停滞检测块暂停注入） |
| agent/suspension.mjs | 挂起驱动核 |

## 3. runAgent

签名保持当前调用契约。骨架：

```text
beginRun → prepareRun → runTurnLoop → finalizeAgentTurn
```

每轮先检查中止与安全点压缩，再消费当前允许的输入，调用模型，执行工具或进入完成守卫。

resume 保留写序、 touched、verify、advisor、空响应和必要提醒状态；新 run 才重置。autoTurn 不添加普通用户输入。

撞帽使用 ContinueError。用户 signal.aborted 优先，不开启新模型轮。子代理撞帽按 TURN-CAP-CONTINUE 挂起并等父处置。

## 4. 装配与上下文

### 4.1 system 稳定面

system 包含角色槽、spawn 级固块和项目指令。技能清单当下不进系统提示词：`skill` 工具装进来的技能正文只在工具结果里，`prepareRun` 只留恢复点 `loadSkills` + `formatSkillListing`。暂停全表与恢复口径归 `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「暂停注入（代码保留可恢复）」一节。相邻请求的相同 agent 前缀保持稳定。

逐轮变化的记忆、文档、当前时间和宿主状态走 user 上下文，不放进稳定 system。git 上下文已暂停注入，见 §4.2。

### 4.2 注入面

- git 上下文与工作目录树快照当下暂停注入：两块代码保留可恢复，顶层位置零 I/O。暂停全表与恢复口径归 `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「暂停注入（代码保留可恢复）」一节。
- 项目指令按不可信内容包裹。
- 记忆召回只在 depth-0 非 resume。
- 文档检索本仓与 index.publicRepos 声明源分别取当前配额。
- 文档注入为权威层保留名额。权威层集合由声明派生，正文住 `docs/core/design/DOC-SYSTEM.md` §3.1，本档不列成员，也不为条数另设可调数字。
- 每一路的取数分两步：先按全部层取一遍作为候选，上限 = 单次取数上限；候选里缺了某个权威层，就为该层单独再取一条，作为它的预留行。每个缺层至多补一条，取数次数不超过权威层数。
- 预留行先占名额，余下名额按候选的分数序补足，截断发生在成表之后。先按上限截候选、再并预留，预留行会落在名额之外被截掉。
- 保底是下限不是上限：某个权威层在语料里没有命中就不补，不塞空位、不产出空行；权威层命中不足时余额归其余层。
- 注入的每一条带自己的层标识，层按 `docs/core/design/DOC-SYSTEM.md` §3.1 的属辖声明判定。注入面不取回过程层文档。
- repomap、用户输入和图像按能力装配。
- 子代理零 git 快照，文档坐标由 spawn 固块提供。

### 4.3 会话锚

assembleAgent 必须接收 cwd。agent.cwd 是该会话项目身份的单一来源，不以宿主 process.cwd 作通用兜底。

各端在 adapter 决定 cwd：CLI 取启动目录，Desktop 取当前项目，ACP/VSC/Server 取会话请求或项目声明。

## 5. 工具调度

### 5.1 预审

依次处理参数与工具存在性、planMode、工程写门、批次绑定、冻结窗、权限与 PreToolUse。

具体写权由 PORTABILITY、CROSS-REPO-WRITE、ADVISOR-GUARDS 和 TOKEN 文档定义。

### 5.2 执行

只读和明确可并行的工具可并行；副作用工具打断批次并保序。执行前按 undo 规则快照。

权限询问先收齐同批符合项，支持整体或逐项。没有 handler 时按当前 fail-closed 规则处理。

### 5.3 结果

工具结果按 TOOL-OUTPUT-LIMITS 截断或落盘。console 捕获有界，截断有标记，并纳入最终 offload 计算。

action 级分类覆盖 subagent、batch 等单工具多动作面。只读、控制和副作用不能共用一个模糊标记。

### 5.4 reasoning echo

assistantToolCallMessage 统一构造工具轮 assistant 消息。reasoningEcho=required 时恒带 reasoning_content，空推理为空串；其他族不带。

## 6. 完成守卫

1. 空响应：isSubstantiveResponse 统一判空与复位。正文或 toolCalls 任一存在即实质；连续空响应达到当前上限后失败。
2. verify guard：普通模式 opt-in，工程模式由流程链承担。
3. advisor guard：普通模式 opt-in，不完整或 stale 不算覆盖。
4. 通过后提交 assistant 正文并结束。

task 清单只作进度展示与上下文重注入，完成守卫不读它：pending 项不推回、不开子回合边界、不延长模型回合，与异步池状态无关。

guard 到顶时必须诚实披露未验证或未评审，不静默宣称完成。

## 7. 回合后处理

停滞检测块当下暂停：重复调用提醒不注入，该块的签名累积与判定一并停用，代码保留可恢复（同归 `docs/core/design/CONTEXT-COMPACTION.md` §1 的暂停表）。goal 注入当前目标和预算；设计角色的轮数提醒见 §7.1，零产出提醒归 `docs/core/design/AGENT-LOOP-UPSTREAM.md` §6「零产出看门狗」。

### 7.1 设计轮轮数提醒

设计人格写着「first version lands inside 15 turns」与「Past half of that with nothing on disk, degrade the delivery to a skeleton plus the unresolved list」，而轮数是模型看不见的量；本注入在每工具轮末把「已用轮次 + 是否落过盘」送到模型眼前。

角色表只有 `eng-designer` 一行，`eng-coder` 零注入——它的零落笔面归零产出看门狗。

需求侧口径归 `docs/core/requirements/AGENT-LOOP.md` §6.4「设计轮轮数提醒」：分档按已发条数、降级行要求当轮交骨架与未决清单、常行只报状态。本节写的是判据与常量的落地。

判据三源，全读链内累计值，段内 `turn` 形参不参与：

- 轮号 = `agent._currentTurn`，值取自 `turnFrame(++agent._turnSeq, turn, maxTurns)` 返回的 `turn` 字段（该字段的值即链内累计序数 `_turnSeq`；帧里没有 `seq` 字段，`seq` 只是入参名）。不取 `injectPostTurn` 的 `turn` 形参：那是段内编号，续跑段从 0 重数，与「整个设计轮」的预算不同口径。
- 落盘痕迹 `wrote` = `_touchedFiles` 非空 ∥ `_batchWrites > 0`。前者记六件写工具，后者记 `batch` 成功写盘：每个写径在写盘成功那一刻自增，被拒的调用不增。设计轮落 §2 的唯一通道是 `batch`，不计它会把「§2 已落盘」判成未落盘。
- 注入帽 `_designTurnNotices` 在注入同一处自增，判据与自增不写两份。

`_batchWrites` 不并入 `_touchedFiles`：后者是「本轮改动的交付档」清单，`verify`、advisor 默认范围、`doc_check` 默认受检文档、`recent_changes`、子代理合入与审计块都读它。批档是过程档，记进去会把这些读者引向过程面，所以落盘痕迹另记一个计数，不回改那一列的语义。

三个载体（`_touchedFiles` ∥ `_batchWrites` ∥ `_designTurnNotices`）与 `_emptyRetries` 在同一复位块清零：链起点、非续跑、且无继承守卫标记时执行。续跑段与带继承守卫标记的自动回合都沿用前段痕迹，故续跑段可能首轮就出常行或直接命中降级句。这是预算的累计语义，不是漏判。

阈值四项：

- `DESIGN_TURN_NOTICE_AT = 5`——在 persona 的「过半」判定点之前 3 轮给出计数，模型还有 3 轮可动手。
- `DESIGN_TURN_SKELETON_AT = 8`——与 persona 的「过半」同一判定点（首版 15 轮过了一半后的第一个整轮）。它是第 2 条提醒的触发轮：`sent === 1` 且轮号到 8 才判落盘，落盘发常行、未落盘发降级行。注入串里的 `7` 不由这个常量插值——那是「已过 7 轮」的字面读法，与「第 8 轮起触发」是同一条边界的两端；插 8 会把已过轮数说多一轮。改这个常量时把串里的 `7` 同步改为「新值 − 1」。
- `DESIGN_FIRST_VERSION_TURNS = 15`——persona 的首版预算；注入串里的 15 由它插值，不另留字面。
- `DESIGN_TURN_NOTICE_MAX = 2`——每条链两档各一条（5 轮计数条 + 8 轮判定条），到帽即静默；无帽时判据只有下界，长链逐轮重发同形句。

**何时发**（按顺序判，先命中者生效；`sent` = 本链已发条数）：

- 角色不是 `eng-designer` ⇒ 不发。
- 轮号不是有限数，或不到 `DESIGN_TURN_NOTICE_AT`（5） ⇒ 不发。
- `sent` 不是有限数，或已达 `DESIGN_TURN_NOTICE_MAX`（2） ⇒ 不发。
- `sent === 0` ⇒ 常行。此时不看落盘，也不看轮号是否已过 8：第 1 条永远是计数条。
- `sent === 1` 且轮号不到 `DESIGN_TURN_SKELETON_AT`（8） ⇒ 不发；5 到 7 轮只有第 1 条。
- `sent === 1`、轮号到 8、已落盘 ⇒ 常行。
- `sent === 1`、轮号到 8、未落盘 ⇒ 降级行。

注入形逐字（`used` = 轮号，`budget` = 首版预算）：

- 常行：

  ```text
  [System reminder: design round turn ${used}/${budget} — ${wrote ? "something has been written to disk" : "nothing has been written to disk yet"}. First version budget is ${budget} turns; past 7 turns with nothing landed the rule is a skeleton + unresolved list.]
  ```

- 降级行（`sent === 1`、轮号到 8、未落盘）：

  ```text
  [System reminder: design round turn ${used}/${budget} — nothing has been written to disk yet. The 7-turn mark has passed with nothing landed: degrade the delivery NOW — write the skeleton (design doc + batch record §2) plus an unresolved list, then refine in place.]
  ```

边界：判据回答「有没有落盘」，不回答「落得对不对」——机器看得见写过文件与写过批档，看不见写的内容是不是设计本体。

## 8. Stop 钩子

finalizeAgentTurn 在 depth-0、非用户中止时触发 Stop。reason 为 done/maxTurns/error，turn 取链内累计值。

Stop 位于收尾前段并 fire-and-forget。PreToolUse 可阻断；PostToolUse/Failure 不阻断。

## 9. digest 与内存

digest-budget.mjs 统一各族的轮累计预算、超限记账和完整报告落盘。

子代理历史复用主窗口；_capturedOutput 使用有界头尾截断（额度常量 `CAPTURE_CAP_OPTS` 与其头尾标记住 `thincoder-core/agent/spawn-child.mjs`）。注入完成后释放 childAgent；会话态 report 保留到销账或升级。

### 9.1 载体字段

异步与挂起状态挂在「载体」上。载体有两形：CLI 形把字段直接挂在 agent 上（跨 run 存活）；VSC 形把字段挂在 depth-0 的 `history` 上（agent 每 run 重建，run 起始把 history 容器绑到 agent 字段）。

载体字段集（一处列全，判据见末段）：

- 异步池与调度：`_asyncSubagents`（子代理与飞刀共享的槽位池）· `_asyncAdvisors`（advisor 池）· `_asyncAdvisorQueue`（advisor 排队）· `_advisorRuns`（advisor 运行面）· `_asyncQueue`（待派生队列）。
- 结果与摘要：`_pendingAsyncResults`（异步结果账本，注入与消化轮读它）· `_unsettledDigests`（未消化 digest 账）· `_daSession`（消化回合标记）· `_asyncTombstones`（墓碑）。
- 等待与挂起：`_asyncWaiters`（异步等待者，唤醒面读它）· `_suspended`（挂起态）。
- 后台池：`_bgTasks`（shell 后台任务）· `_browserTasks`（浏览器后台任务）。
- 上行通道：`_childUpstream`（上行队列）· `_childUpstreamSeq`（上行序号）。
- 会话池：`_sshSessions`（SSH 会话池，帽 `SSH_SESSION_MAX`）· `_consultSessions`（consult 会话池）。

十七项，读径都经 `carrierField`。十五项按字面量取值，另两项各由一处以字段名为参数的调用覆盖：`async-discard.mjs` 的 `pruneQueue(parent, ids, queueKey)` 读 `_asyncQueue`，`async-settle.mjs` 的 `getAsyncPool(parent, "consult")` 读 `_consultSessions`。

`checkpoint.mjs` 读 consult 会话池就走 `getAsyncPool`，不经直接访问。

清单的判据 = `thincoder-core` 全量 `carrierField` 调用点，含以字段名为参数的调用点。新增一个载体字段必须同时改这一节，否则两形的差别会在新字段上重新分叉。

端壳另有一张自己的表，与本集合不同名不同义。`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `CARRIER_FIELDS` 是面板别名表，成员按「面板要跨 run 存活的容器」取。

它含 `_engDesignTokens`（设计槽）与 `_mutLog`，不含只由核内读者使用的 `_bgTasks` ∥ `_browserTasks` ∥ `_sshSessions`。本节定「哪些字段是载体字段」，那张表定「面板要别名哪些字段」，判定对象不同，故不互相抄成一张。

**为什么**：合并成一张会让面板多别名出用不上的字段，或让核内新增的载体字段在面板侧静默丢状态。新增载体字段时两边都看，端壳按需增补。

读取吸收 = `carrierField(parent, field)`（`thincoder-core/agent-tools/async-settle.mjs`）：父对象字段优先，缺字段回退 `parent.history`。写侧仍以父对象字段为入口，绑定不变式下两处是同一容器。

两形的差别是端壳的生命周期差别，不是业务差别：判形散到调用点，就会有一处按 agent 字段读、另一处按 `history` 读，同一条目在两个读者眼里成了两份状态。故判形只在本函数内发生，调用方不得自己判形或直接读 `parent.history`。

### 9.2 读线窗口

内存里的人读线（`agent._fullHistory`）有尾窗上限，常量单源 `RECORD_WINDOW_MESSAGES = 200`（`thincoder-core/session-store.mjs`）。

- 绑定即置位：`bindRecordStore` 在挂上 `_recordStore` 的同一次把 `agent._historyWindow` 置为该常量。
- 解绑即关闭：`unbindRecordStore`（模式 F ∥ `/new` 重置）把它置回 `null`，人读线回到全量数组语义。
- 驱逐在追加处单点：`context-push.mjs` 的 `appendHumanLine` 追加之后按窗口裁掉最旧的消息；窗口为 `null` 或非正数时不裁。
- 子代理条目在创建时刻显式置同一常量，四处创建点同置：`consult` 会话（`thincoder-core/agent-tools/consult.mjs`）、`escalate`（`agent-tools/escalate-async.mjs`）、子代理动作面（`agent-tools/subagent-actions.mjs`）与 `spawn`（`agent-tools/subagent-spawn.mjs`）。写法一律 `child._historyWindow = RECORD_WINDOW_MESSAGES`，不另设数值。

为什么有窗：人读线是长会话里的第二份全量拷贝，无上限即随会话无界增长（TUI 侧内存爆点的成因之一）。窗口只约束内存里这一条线：追加先落记录存储、后裁内存数组，持久内容不受窗口影响。

## 10. 普通模式审计

主 agent 对照用户指令、负责设计档和实际文件验证 coder 交付，不增加另一次 LLM 审计。实现偏差先修正，真实设计漂移或超范围交给用户。

## 11. 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D-AL1 | guard 用提醒与 continue | 给模型修正机会，预算到顶诚实退出 |
| D-AL2 | 探索与评审零 git | 当前文件比历史快照可靠 |
| D-AL3 | 顶层异步 | 防止阻塞主会话 |
| D-AL8 | 挂起在交互驱动层 | runAgent 保持单次执行不变式 |
| D-AL20 | digest 预算共享 | 防止各族规则漂移 |
| D-AL28 | 实质响应复位连续空计数 | 计数语义与实现一致 |
| D-AL29 | 复位在取得响应后 | 覆盖正文与工具两条路径 |
| D-AL30 | 完成守卫不读 task 清单 | 清单只是进度展示；催更不改变收尾结果，只延长回合 |
| D-AL31 | 文档注入为权威层保底名额 | 过程层与模块层命中多时会把标准与需求挤出窗口，而这两层才是判据来源 |

## 12. 验证

验证主循环的中止、续跑、空响应、工具权限、结果预算、Stop、system 稳定性、cwd 和各端装配。设计轮轮数提醒按 §7.1「何时发」逐档验证：5 轮出第 1 条、5 到 7 轮只有那一条、8 轮按落盘与否分常行与降级行、到注入帽后静默。具体异步与子代理用例由分面负责。
