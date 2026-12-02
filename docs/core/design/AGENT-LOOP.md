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
| agent/dispatch*.mjs | 预审、权限、执行、hooks 与结果（`dispatch.mjs` / `dispatch-run.mjs` / `dispatch-gates.mjs` / `record-results.mjs`） |
| agent/completion.mjs | 零工具回合守卫 |
| agent/run-stages.mjs | finally 收尾、Stop、越窗守卫与 guard 继承 |
| agent/post-turn.mjs | B 段 watermark 消费、到期 timer、设计轮轮数提醒与排障联网检索轻提醒（停滞检测块暂停注入） |
| agent/planning-step.mjs | Harness 驱动独立 `Planning next moves` 规划步与读码/图谱护栏 |
| agent/task-lifecycle.mjs | 普通模式 `task` 清单状态追踪、规划步 `<task_sync>` 静默同步与完工清表 |
| agent/goal-state.mjs / agent/goal-judge.mjs | goal mode 状态机与独立裁判 |
| agent/turn-projection.mjs | 轮记录成形、保留窗与跨轮工具过程清理 |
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

只读和明确可并行的工具可并行；副作用工具打断批次并保序。Phase 1 预审与批量权限询问后按原调用下标回填，确保「写后读」等批内先后次序不因权限询问重排；被预审/权限拒绝的项直接短路而不触发 `isParallelAction`。执行前按 undo 规则快照。

并发工具执行期间的 `console` 捕获通过 `AsyncLocalStorage` 搭配单次安装的引用计数 hook 按异步上下文隔离，并行调用乱序结束互不干扰且不劫持全局 `console`。`_inflightTools` 保留 `Set` 读面并由 `_inflightToolCounts` 引用计数维护，并发同名工具先完成者不提前移除在跑标记。

权限询问先收齐同批符合项，支持整体或逐项。没有 handler 时按当前 fail-closed 规则处理。

### 5.3 结果

工具结果按 TOOL-OUTPUT-LIMITS 截断或落盘（超限提示引导使用 `read(offset/limit)`，不建议使用 shell 切片）。console 捕获有界，截断有标记，并纳入最终 offload 计算。

无论直连执行还是经 `toolRouter` 路由，工具返回 `"Error:"` 前缀时统一以 `ok: false` 传给 `recordToolResults`（`bash` / `execute` 带合法 `filter` 命中以 `"Error:"` 开头的过滤行除外），避免失败的写调用误记 `_mutatedThisRun` / `_touchedFiles` 或清空验证状态。文件变更集 `FILE_MUTATORS` 涵盖全部七把写盘工具（含 `file_ops`），确保写闸与变更/stale 记账同源覆盖。

`callModelTurn` 在组装请求前记录本次已发送的 B 段 `_pendingInject` 对象引用快照（`_sentInjectRefs`）；`injectPostTurn` 在注入本轮新提醒与到期 timer 之前只按对象引用精准剔除已送达的副本，既保留本轮 `chat()` 返回后新写入的提醒，也免疫中途 `filter` 原地删旧条引起的下标偏移。

action 级分类覆盖 subagent、batch（`read` / `check` 只读）、process（`list` 白名单）等单工具多动作面，且 `dispatch` / `record-results` / `step` 统一经 `readonlyActionOf` 优先采纳工具自声明的 `isReadonlyAction`。只读、控制和副作用不能共用一个模糊标记。

### 5.4 reasoning echo

**分工**：回声值的存在性归各 transport 自己的读者，键的写法归构造点；两层不各造一套「空」的表示。

`result.reasoning` 只有两种值：`null` 表示服务端这一轮没给推理，非空字符串表示给出的原文。空串不再表示「没有推理」。四条读者同一口径：

- `provider/sse.mjs` 的 SSE 累加分支与整块非 SSE 分支；
- `provider/anthropic.mjs` 的 `thinking` delta；
- `provider/google.mjs` 的 `thought` part；
- `provider/responses.mjs` 的 `onReasoning` 回调。

累加只在 delta 是非空字符串时发生：起算 `null`，首个非空 delta 直接成为值，其后拼接；空 delta 不改值。快照帧按空串基准算前缀差量，写入规则不变。续写与重试拼接两段结果时同一口径：两边都 `null` 才是 `null`，任一边有字符串就拼成一个字符串。

混成一个值就是缺陷的来源。依据 `thincoder-core/provider/sse.mjs`「result.reasoning = delta.reasoning_content ?? delta.reasoning ?? ""」与同一文件里的「if (rDelta)」：以空串起算，没有 delta 的情形也留成空串，「没给」与「给了空」在类型上不可分，下游只能猜。

只改 SSE 这一条读者不够：另三条 transport 的读者各自以空串起算（`provider/anthropic.mjs`「const result = { content: "", reasoning: "", toolCalls: [], usage: null, finishReason: null }」、`provider/google.mjs` 同形、`provider/responses.mjs`「onReasoning: (t) => { result.reasoning += t; onReasoning?.(t) }」），同一猜测在那三条路上照样成立。

四条读者的起算与写入共用一个纯函数 `appendReasoning(current, add)`，住 `thincoder-core/provider/reasoning-echo.mjs`：空串入口与 `null` 起算只有这一处实现。

构造点服务两种轮：`assistantEchoMessage(response, spec, thinkingMode, provider)` 出工具轮消息，`assistantTextMessage` 出纯文本轮消息（不写 `tool_calls`），两者同一取值次序。需求 `docs/core/requirements/AGENT-LOOP.md` §7 的必带面是「assistant 历史轮（工具轮与纯文本轮）」。

取值次序固定，`thinkingMode` 只参与「没有原文」那一支：

- `spec.reasoningEcho === "required"` 的族（deepseek / kimi / mimo）：握着非空原文就一律带上 `reasoning_content`，其值逐字等于原文，不因 `thinkingMode === false` 省键。
 - `required` 族没有非空原文且 `thinkingMode === true`：写一个空串值的 `reasoning_content` 并写 `echo:missing` 留痕事件（provider、model、toolCount），不抛错。服务端在思考模式的后续轮不返回该字段是已记录行为（`loop.mjs` 注释）；服务端拒的是**缺键**，空串则是合法的「没有原文」编码。
- `required` 族没有非空原文且 `thinkingMode === false`：不带该键、不抛错。这是需求 §7 的「非思考模式下服务端不返回该字段，此时不带它，不算缺陷」。
- `optional` ∥ 未声明的族（含 `spec === null` 与 DEFAULT_SPEC）：不带该键。

边界：`response`、`spec`、`thinkingMode` 三个参数缺一，在入口抛错并点名参数，不替调用方补默认；第三参必须是布尔值。`response.toolCalls` 为空同样在入口报错并点名 `toolCalls`——工具轮消息没有工具调用是调用方的错，不写成 `tool_calls: []`。带着工具调用时逐条转写，`extra_content` 在场才带。

`thinkingMode` 由 `isThinkingRequest(modelParams, spec)` 单点判定（首参 = **模型语义参数面**——`agent.modelParams` ∥ `modelExit.modelParams`；2026-12-03 批，台账 #133：它不住渠道条目），住 `thincoder-core/think-off.mjs`，并经 `config.mjs` 转口。它复用同档 `thinkOffPath`，不另写族别表。判定次序：

- `thinkAlwaysOn === true` 或非空且非 `"none"` 的 `reasoningEffort` ⇒ `true`。
- `reasoningEffort === "none"` ∥ `thinking.type === "disabled"` ⇒ `false`。
- `thinking === null` 且 `spec.thinkApi === "effort"`（该族的 off 形本来就是 `null`）且 `thinkOffPath(spec)` 为真 ⇒ `false`。只有 effort 族有资格把 `null` 读成关闭：它的 off 形 = 置 `null` + 删 effort；type 族的 `null` 不是它的 off 形，落「其余」那一支。
- 其余 ⇒ `true`。

`modelParams` 与 `spec` 都必须显式传入，`null` 是合法实参，`undefined` 点名报错。

这样保留「有关思考形但关不掉」的失败可见性。依据 `thincoder-core/think-off.mjs`「if (spec?.thinkAlwaysOn === true) return false」与「if (thinkOffShape(spec) === null) return (spec?.reasoningEffortEnum ?? []).includes("none")」：kimi 的 `thinking:null` 在枚举不含 `"none"` 时没有有效 off 路径，不能据此把缺原文判成合规。

有原文时不按模式省键，因为关闭标记不保证服务端没有思考。依据 `thincoder-core/provider/core.mjs`「该标记在 `if (modelParams?.thinking) body.thinking = …` 那支被 falsy 跳过 ⇒ 服务端默认想 on、不发任何思考字段」。若服务端仍给了原文，丢弃它会让带 `tools` 的下一轮缺少已有回声。

四个调用点各自解析一次 spec、调用一次 `isThinkingRequest`（首参一律是**模型语义参数面**），再把布尔值交给构造点：

- `agent/turn-loop.mjs`：`agent.modelParams ?? null` 与 `specForModel(agent.provider.model)`。
- `advisor/loop.mjs`：`seams.modelParams ?? null` 与 `providerSpec(provider)`。
- `bench/lib/client.mjs`：`providerEntry?._benchModelParams ?? null` 与已在手的 `spec`。
- 服务端 `assistantTurnOf`：`chat.mjs` 传入的 `modelExit.modelParams ?? null` 与事先解出的 `assistantSpec`（可以是 `null`）。

构造点不重算模式。官方口径是：请求带 `tools` 时，思考模式下此前各轮的推理都要原样回传；不完整回传就是 400。真机读数把「不完整」钉在**缺键**上：同一个 39 条失败请求体，只把缺失的键补成空串就从 400 变 200。所以手里没有原文时写空串，不省键——空串是合法的「没有原文」编码，占位文本才是伪造。

续写尾部 `buildContinuationMessages(messages, result, spec)` 出的是纯文本 assistant 消息（带 `partial` ∥ `prefix` 标记，没有 `tool_calls`），按同一条取值的第一支办：`result.reasoning` 非空就逐字带上 `reasoning_content`，`null` 就不带该键。它是续写面（请求尚未结束，该消息只随本次续写发出、不进机读历史），与收尾面 `assistantTextMessage`（轮已结束、消息进机读历史）分开。

纯文本轮同样带该键：需求 `docs/core/requirements/AGENT-LOOP.md` §7 的必带面是「assistant 历史轮（工具轮与纯文本轮）」。纯文本轮没有原文时写空串，不抛错。

它只有一个调用点：`provider/core.mjs` 续写循环里 `messages: buildContinuationMessages(messages, result, spec)`；`result` 是本次请求各 transport 读者的产物，`spec` 是 `chat` 开头 `const spec = providerSpec(provider)` 那一次解析的结果。


装回与注入得到的 assistant 消息不经构造点，也不在这里补值：它们不是本请求的响应，没有原文可取。装回线原样保留已有的（含空串）键；若请求副本里仍然是缺键，由 §5.5.5 的补键行兜底。

服务端的 live 工具轮走同一个构造点：`thincoder-server/src/agent/chat-compact.mjs` 的 `assistantTurnOf`。它唯一的调用点在 `thincoder-server/src/agent/chat.mjs`：`turn` 来自本回合的「turn = await modelExit({」，即本次响应；「reasoning: turn?.reasoning,」把它交给构造点，「messages.push(assistantTurn.message)」再把产物推进本轮请求数组。

依据 `thincoder-server/src/agent/chat.mjs`「reasoning: turn?.reasoning,」与「messages.push(assistantTurn.message)」。所以它是需求 `docs/core/requirements/AGENT-LOOP.md` §7 的「本轮请求里的轮消息」，不是历史面。

它的 `spec` 可以是 `null`：`specOfRef` 在名字不可解或核件未装载时回 `null`（依据 `thincoder-server/src/agent/chat-compact.mjs`「缺核 ∥ 缺名 ⇒ `null`——回灌形回落自建，回合不阻断」）。`null` 等于未声明族，不带该键本就合规，这一档不抛错。

`chat.mjs` 另把 `modelExit.modelParams ?? null` 显式传给 `assistantTurnOf` 的 `modelParams` 参数。缺这个实参时 `assistantTurnOf` 在入口点名报错，不补默认；显式 `null` 合法。`assistantTurnOf` 的核面增加 `isThinkingRequest`，用它和 `assistantSpec` 算出第三参；`modelParams` 为 `null` 时，这个 `null` 只表示没有 off 证据，不自行判成非思考。

不合规的一档是：族已知 `required`、手里没有非空原文且 `thinkingMode === true`。这一档必须可读，不得静默漏键，也不得回落成一条无回声的自建消息。现行为 = 写空串并写 `echo:missing` 留痕事件、不抛错（本节开头的取值次序）；`assistantTurnOf` 因此不把它并进缺核那支 catch，照常出消息。

`required` 族在 `thinkingMode === false` 且没有原文时不带键、不抛错；握着原文时仍逐字带上。构造点对缺原文不抛错（写空串 + `echo:missing` 留痕），`chat.mjs` 的「模型错误」终态只接模型返回的失败。

缺核回落只覆盖另一件事：核件装载失败时出零回声自建形、回合不阻断。那一档是「核未装载」，与「思考模式下族已知 required 而原文缺失」不共用一条出口。

`calls` 为空时它出的是一条纯文本 assistant 消息，不带 `tool_calls` 键，但同样带 `reasoning_content` 键：有原文写原文，无原文在 `thinkingMode` 为真时写空串（需求 `docs/core/requirements/AGENT-LOOP.md` §7）。

写面（机读历史）是回声键的源头：`agent/turn-loop.mjs` 与 `agent/completion.mjs` 两处都在推入 assistant 消息时带上该键。`completion.mjs` 的七处收尾原先只写 `content`，服务端给的原文因此永久丢掉；改正后它们走同一取值次序：有原文写原文，无原文写空串。写面写对，请求副本就不必再替它补值。

装线与请求副本只做兜底：历史里已经缺键的 assistant 轮（旧版本写下的）在请求副本里补空串，正文与工具轮都保留。`dropEmptyReasoningEcho` 退场——空串不是缺陷，删它正好造出缺键；`agent/turn-projection.mjs` 两处复制回到「是字符串就复制」（含空串）。

服务端回放面按同一取值次序办：`thincoder-server/src/agent/chat-store.mjs` 的 `messageOfRow` 从 `data.reasoning` 重建 `reasoning_content`，现文写「...(typeof data.reasoning === "string" ? { reasoning_content: data.reasoning } : {}),」，`""` 照样回插——这是对的（缺键才是缺陷），不加非空约束。

`context-echo.mjs` 那一族（`isAssistantEchoPair` · `contentTextOf` · `absorbEchoContent` · `mergeAdjacentAssistantEchoes`）答的是「两条相邻 assistant 轮到不到并成一条」，轮数组进、轮数组出；回声键的取值不由它答。

采集面的其余部分不在本规则内：`provider/sse.mjs` 的 delta 方言合并与快照帧前缀补差各按自己的形走；`context-echo.mjs` ∥ `context-degrade.mjs` 的既有保护不受影响。

线上形可以不等同构造产物：发送前的 `escapeMessages` 对 `reasoning_content` 也过 `sanitizeText`（依据 `thincoder-core/escape.mjs`「if (typeof next.reasoning_content === "string") {」），字面 hex 转义与孤立代理会被改写。本规则的判据是构造产物；线上形归净化面，两件事不在同一处判。

### 5.5 跨 provider 历史来源

一条会话线可以前后由不同 provider 产出。恢复时渠道取自槽的 `activeProvider`（依据 `thincoder-core/session-lifecycle.mjs`「slot: { provider: data.activeProvider ?? null, model: data.activeModel ?? null },」），槽里那个渠道不可运行就落到 `defaultModel` 链；用户也可以在会话内切换。于是线上早先那一段 assistant 消息是别的 provider 的产物。

**规则**：每条 assistant 消息带产出它的 provider 名。请求装配的构造点隔离异 provider 回声；`required` 族、思考开且携带 tools 时，还要退掉完整历史里缺非空回声的 assistant 工具轮。当前族要什么回声从当下的 spec 读，不由消息自带。隔离只作用在发出去的副本上，历史本身一条不改。

#### 5.5.1 为什么来源必须是每条消息的事实

历史消息上没有来源字段。机读线一条消息只带 `role`、`content`、`reasoning_content`、`name`、`tool_call_id`、`tool_calls`、`ts`（依据 `thincoder-core/agent/turn-projection.mjs`「if (typeof m.tool_call_id === "string") copy.tool_call_id = m.tool_call_id」与同处逐字段的 `copy.name` ∥ `copy.reasoning_content` 白名单——没有 provider 键）。

会话面只有一个 provider 值，而且它在每次保存时被覆盖成当下那个（依据 `thincoder-core/session.mjs`「activeProvider: agent.activeProvider ?? agent.provider?.name ?? "",」）。会话内换过 provider 之后，这个值说的是最后一个，不是线上每一条的来源。

所以「一条线里前后两段来自不同 provider」这件事，只有一个能回答它的位置：消息出生的那一刻。那时 `agent.provider` 就是产出它的 provider。

#### 5.5.2 三个候选各自的缺口

- **恢复装线校验**：手上有槽的 `activeProvider`，只有会话级一个值。会话内切换后保存过，它等于当前 provider，整条线看起来同源（要防的那一半会漏）。它能做的是给没有标记的旧线补来源，做不了逐条判据。
- **构造点归一**：`assistantEchoMessage` 只看见本轮那次响应（§5.4），历史线不在它的视野里；让它改历史会把它从「一轮一次」变成「一轮扫整条线」。
- **续跑沿用原 provider**：provider 每次运行解析一次（`resolveProviderPlan`），续跑轮的 provider 是用户选定的那个。为一段旧历史把本轮 provider 换掉，等于替用户改模型。

选取的形态 = 出生点打标记 ＋ 每个请求形的构造点隔离 ＋ 旧线在恢复时补来源 ＋ 完整历史缺键补空串。前三处处理来源事实，第四处只读当前请求的回声契约；判据实现同住 `thincoder-core/origin-guard.mjs`。

#### 5.5.3 标记

- `originProvider`：产出这条消息的 provider 名，字符串。
- 只打在 `role === "assistant"` 的消息上：user 与 tool 消息不带 provider 私有回声，标记对它们没有判据可用。
- 它是仅本地字段，与 `ts` 同级，出线前剥掉。
- 只记名字，不记族：判据只问「是不是同一个 provider 产出」，当前族要什么回声从当下的 spec 读（§5.5.5）。记一份族值却没有读者，等于多一个要守着不外发的键。

#### 5.5.4 写点与读点

| 面 | 位置 | 做什么 |
|---|---|---|
| 写 | `thincoder-core/context-push.mjs` 的 `pushReal` | 真实消息入线的唯一入口；`role === "assistant"` 时按 `agent.provider.name` 打 `originProvider` |
| 读（回合请求） | 同档 `assembleRequestMessages` | 回合请求的唯一构造点；第二参含必填布尔 `toolsDeclared`，缺省或非布尔在入口点名抛错。`agent/chat-call.mjs` 的 `callModelTurn` 按实际 `toolSchemas` 是否是非空数组计算它，首送与图片自愈重发都显式传入。压平之后、注入贴块之前调 `quarantineForeignOrigin(messages, { providerName: agent.provider?.name, spec, thinkingMode: isThinkingRequest(agent.modelParams ?? null, spec), toolsDeclared })`，其中 `spec = specForModel(agent.provider?.model)` 只解一次；按读数记日志（§5.5.6）。`null` 是 `isThinkingRequest` 的合法首参实参，故写 `agent.modelParams ?? null` |
| 读（压缩 ∥ 蒸馏请求） | `thincoder-core/compress-form.mjs` 的 `buildCompressMessages` | 压缩与蒸馏两种请求形的唯一构造点。`thinkingMode` 是第 8 个形参，`toolsDeclared` 是第 9 个形参，两者都只收布尔，缺一在入口点名抛错。`context.mjs` 与 `explore-distill.mjs` 都按**该次请求的模型语义参数面克隆后置 `thinking: null`** 算；两处都按各自交给 `chat` 的 provider 与 `extras.tools` 实参计算，不拿未用于该请求的配置猜 |
| 剥 | `thincoder-core/escape.mjs` 的 `stripLocalMessageFields` | 剥离表增 `originProvider`；多一枚未登记字段就是严格 provider 的 400 |
| 存 | `thincoder-core/agent/turn-projection.mjs` 的 `retireTurnToolProcess` | 机读线在槽键 `contextHistory` 里原样往返（`context-push.mjs`「按原样装回，不筛不丢」）；`normalizeToolProcess` 只保 `turns[].toolProcess` 记录面的字段完备，不是隔离判据。换新对象时 `originProvider` 与 `reasoning_content` 同处保留（§5.5.5） |
| 补 | `thincoder-core/session-lifecycle.mjs` 的 `applySession` | 槽渠道解析之后、机读线装回之后：槽 `activeProvider` 是**非空字符串**、且与运行态 `agent.provider.name` 不同，才给无标记的 assistant 消息补来源。空串与缺键都是「没有会话级证据」，一律不补 |

启用 autoThink 且 `turn === 0` 时，`callModelTurn` 必须先完成分类与应用，再解 `spec`、计算 `thinkingMode` 并首次调用 `assembleRequestMessages`。这样分类造成的 off→on 与 on→off 都按最终 `agent.modelParams.reasoningEffort` 决定补键门；只调整这次调用次序，不改 `classifyAndApply` 的分类算法。

`assembleRequestMessages` 是回合请求的唯一构造点，`buildCompressMessages` 是压缩与蒸馏请求形的唯一构造点。判据只读这两处，一形一处，没有第三条路把历史消息送进请求。压缩与蒸馏的中段不经过 `assembleRequestMessages`：只把隔离放在回合请求上，带异来源工具轮的会话在压缩那一轮会被再打死一次。`compress-form.mjs` 仅单向依赖 `origin-guard.mjs` 与 `context-push.mjs`（复用 `isSessionHeadAnchor` / `appendBlock` 与回合前缀对齐，无环）。

`pushReal` 打标只读 `agent.provider?.name`：产出这条消息的 provider 就是这次运行解析出的那一个，与 `chat-call.mjs` 传给 `chat` 的是同一个对象。当前 provider 名不可得时（装配面在测试里被直接喂一个没有 provider 的最小 agent）不隔离、照常返回，见 §5.5.5 的对应行。

#### 5.5.5 隔离规则

`quarantineForeignOrigin(messages, { providerName, spec, thinkingMode, toolsDeclared })` 是纯函数：零 IO、不改入参消息对象。`thinkingMode` 或 `toolsDeclared` 缺省、不是布尔时，入口抛错并点名对应参数，不替调用方猜请求模式或声明面。

返回 `{ messages, reading }`：没有改动时 `messages` 就是入参数组本身；有改动时只复制被改条目。返回消息保持原有相对次序；缺 `reasoning_content` 键的 assistant 补空串，异来源的 `required` 工具轮退掉工具调用，无正文、无非空回声又无工具调用的空 assistant 整条退出本次请求，除此之外不增删消息。

| 情形 | 处置 |
|---|---|
| 无标记（旧线未补到来源） | 来源隔离不动它——来源未知不等于来源不同；仍受下方补键行约束 |
| 当前 provider 名不可得 | 跨来源隔离不判——没有判据可比；仍受下方补键行约束 |
| `originProvider` 等于当前 provider 名 | 来源隔离不动它；仍受下方补键行约束 |
| 来源不同、当前族 `reasoningEcho === "required"`、且该消息带 `tool_calls` | 去掉整条 `tool_calls` 键：有正文则保留为纯文本 assistant，无正文且无回声则整条 assistant 退出本次请求；它原来的 `tool` 结果由发送层 `normalizeToolPairing` 的孤儿处置收拾 |
| 来源不同、其余情形 | 删 `reasoning_content` 与 `tool_calls[].extra_content`，文本与工具调用保留 |
| 任一条 assistant 消息无正文、无非空回声、无工具调用 | 整条退出本次请求副本：它带着 `content: null` 出网就是服务端会拒的请求形（`assistant must not be empty`）。这一行不看来源，也不看这条消息这一回有没有被改过；读数记 `droppedEmptyAssistant` |
| 当前族 `reasoningEcho === "required"`、`thinkingMode` 与 `toolsDeclared` 都为真、assistant 消息缺 `reasoning_content` 键 | 补一个空串值，其余一律不动：正文保留、`tool_calls` 保留、工具结果照旧跟随。这一行不读来源，也不按用户消息划窗——完整请求历史里的同源、无标记、来源不同三种都走它 |

行序三段：来源不同那两行先判，空轮退场第二，补键行排在最后。补键只补「键不是字符串」的那些——异源退轮后留下的正文轮正好靠它补上空串，已带空串的条目不动。空轮退场排在补键之前：要被丢掉的那一条不该先被记一次补键。

补键不写占位文本：空串这个值只陈述「手里没有原文」，不是伪造的推理，也不是占位人话。服务端收的就是这个形——真机读数里同一具 39 条失败请求体，缺键 400、补空串 200。

空轮退场的判据挂在消息本身：无正文、无非空回声、无工具调用。正文为空串、`null` 或压根没有这个键都算无正文；非空字符串与非空的内容数组都算有正文。判据不读来源，也不读这条消息这一回有没有被改过。

另一种写法是把这一步并进「这一条被改过才换新对象」那条分支：关思考打开旧会话时补键行不触发（`enforceEchoKey` 为假），旧版本留下的一条 `content: null` assistant 在这一次请求里一处都不改，判据挂在改动上它就原样出网，服务端以 `assistant must not be empty` 打回。判据挂消息本身，这一档才关得住。

缺键那一行不读来源，是因为它判的事实与来源无关：官方把这条要求按「请求是否携带 `tools`」划范围（依据 `https://api-docs.deepseek.com/zh-cn/guides/thinking_mode`「携带了tools 参数的请求，在后续所有请求中，必须完整回传 reasoning_content 给 API」；同页「若您的代码中未正确回传 reasoning_content，API 会返回 400 报错」）。

补键覆盖判据数组里的完整历史，不按最后一条 `user` 消息划窗：旧会话恢复后历史深处的缺键轮同样会随请求出网。

压缩 ∥ 蒸馏请求的判据数组是被摘要的中段（`history.slice(0, tailStart)`），尾部那条指令在判据之后才追加。中段完整历史都受同一规则；这两个请求带 `tools` 时与回合请求共用回声语义，不带 `tools` 时不补键。

服务端在思考模式下不回 `reasoning_content` 是已记录行为（依据 `thincoder-core/model-specs.mjs`「服务端在思考模式的后续轮不返回 `reasoning_content` 是已记录行为」），所以补键走的是常态路径而不是例外路径。

隔离表若只在来源不同时动手，最常见的那一支就留在外面，请求照发、照被 400 打回。来源判断决定前两行删不删私有字段，缺键判断不吃它。

异源退轮之后紧跟的 `role: tool` 消息不另作处理：它们成了孤儿，由发送层的孤儿处置丢在请求之外（依据 `thincoder-core/provider/normalize.mjs`「Leftovers in toolById are orphans (owner assistant compacted away or never recorded) — dropped」）。

两件事各自一处处置：异源回声靠退轮（它手里没有当前族要的原文），同源缺键靠补空串（它只是没写键）。不把两件事并成一条，是因为前者必须动 `tool_calls`，后者一个键就够。

另两个候选各有一处硬伤。把工具结果并进 assistant 正文（A1）要现编一种拼接格式，并让模型以为这段结果是它自己说出来的。

把 `role: tool` 改成 `role: user`（A3）要在历史里插进一条不存在的人话，而回合请求正用最后一条 user 消息给每轮块定位（依据 `thincoder-core/context-push.mjs`「const turnAt = line.findLastIndex((m) => m?.role === "user")」），这条伪 user 消息会把块贴到错的位置。

代价写明：异源退轮的那一轮，工具结果在这一次请求里看不见了，要那份结果就重新调一次工具。补键那一支不丢上下文，只多一个空串值。

补键只覆盖 `required`、思考开且实际携带工具声明的请求。`optional` ∥ 未声明族、关闭思考、无工具声明的请求都不满足这条外部契约，动它们只会白改历史。

离开保留窗的那一轮换新对象时 `originProvider` 与 `reasoning_content` 同处保留：依据 `thincoder-core/agent/turn-projection.mjs`「const next = { role: "assistant", content: parts ?? text }」。留下回声却丢标记，这条消息就绕过了来源判据，而保留窗外的旧轮恰是最该被隔离的那一段。

#### 5.5.6 读数与用户可见面

`reading` 记 `strippedEcho`（删了几处私有字段）、`retiredToolRounds`（退了几条异来源工具轮）、`filledMissingEcho`（补了几条空串键）、`droppedEmptyAssistant`（丢了几条空 assistant）与 `origins`（出现过的来源 provider 名）。

`filledMissingEcho` 是读数里唯一能把「补键」与「来源隔离」分开的一项：`llm:origin-quarantine` 事件带上它，事后才数得清补键在真机上落了几次。隔离读数非零时，读数所在的那个构造点自己记一条 `llm:origin-quarantine` 事件（`logEvent`，住 `thincoder-core/log.mjs`，fire-and-forget）。两个构造点的返回值都仍是消息数组；这两个判据由调用点显式传入，不由构造点猜测。

事件落点：`llm:start` / `llm:done` / `llm:error` 住 `provider/core.mjs`，归 `chat()` 调用面（`docs/core/design/LOGGING.md` §2）。agent 面已有同面例外：`agent/image-heal.mjs` 的 `logEvent("llm:image-heal", …)`。本事件同面，名字留在 `llm:` 命名空间。

切换 provider 本身不弹确认：同族切换必须零摩擦，压过「每次切换都确认一次」。这一条不需要新代码：现有行为就是不弹。

被隔离的那一次运行在用户面上给**一行**说明，点名来源 provider 与当前 provider。

> `open`：这一行说明的载体未定——候选 a = TUI 运行头一行，候选 b = 会话层 notice。它是用户面，不属本节覆盖面，另立批落。

#### 5.5.7 边界

- 不改 §5.4 的三参守卫：那一档是单 provider 内的正确机制，本节只在它的构造产物上加一个本地字段。
- 不改 provider 解析与选路：跨来源不拦切换、不改模型。
- 不带标记的旧消息只有会话级证据可用：槽 `activeProvider` 是空串或没有这个键时，补来源不发生。补来源是尽力而为，不承诺逐条正确；这只限制跨来源字段隔离，缺键补键行不读来源，旧会话完整历史仍在 §5.5.5 的判据射程内。
- 覆盖面是核 agent 的机读线。服务端回放面（`thincoder-server/src/agent/chat-store.mjs` 的 `messageOfRow`）、VSC 端装线（`thincoder-vscode/src/extension/panel-session.mjs`）与 `thincoder-core/advisor/loop.mjs` 的回声线各是独立面，本节不覆盖；它们要同一判据时按本节语义各自落地。
- 用户可见的那一行说明不属本节覆盖面：载体候选见 §5.5.6，另立批落。

## 6. 完成守卫

1. 空响应：isSubstantiveResponse 统一判空与复位。正文或 toolCalls 任一存在即实质；连续空响应达到当前上限后失败。
2. verify guard：普通模式 opt-in，工程模式由流程链承担。
3. advisor guard：普通模式 opt-in，不完整或 stale 不算覆盖。
4. 通过后提交 assistant 正文并结束（不因未闭 `task` 回推主对话，避免破观感的二次回复）；`depth === 0` 正常收尾时由 `clearCompletedTasks(agent)` 自动清空全员 `done` 清单并经 `_onTaskUpdate([])` 同步四端。只有明确新动作才续跑；清表、面板同步与补收尾声明不另开模型轮。

guard 到顶时必须诚实披露未验证或未评审，不静默宣称完成。

请求出口另有一道中断判定（`thincoder-core/provider/core.mjs` 的 `settleAbortAfterStream`）：abort 会把响应体直接终结（socket 被销毁 ∥ 流被解绑），而 `for await (const chunk of response.body)` 在这种情况下会**正常收尾而不抛错**——各 transport catch 里的 `interrupted` 分支因此进不去，用户按停会被当成正常收尾。

判据两支，同守「完整响应不动」（`finishReason != null` 即已有终态，abort 晚到不得把成功改成失败）：用户中断（`reason.interrupt`）⇒ 标 `interrupted` 与 `interruptMessage`（无 message 时不造假文案），已收内容原样保留，`turn-loop` 据此提交部分输出、注入中断行并续跑。

其余任何已中止信号（timeout ∥ stop ∥ cancel ∥ 无 reason 的裸 `abort()`）⇒ 按 abort 抛出，截断响应不得冒充完成（需求 §6.3「未知要显式」）。`partial` 不豁免：socket 断连是底层表象，发起者是中止方。

「完整响应不动」的代价要写明：这个窗口里用户按 Ctrl+I 带的那句话不会入历史（`turn-loop` 的 interrupted 分支不进，`chat-call` 的 AbortError 兜底也不进），而 CLI 已先打出一条 `[inject] …` 确认——用户看到的确认与实际效果不符。取舍依据：已完成的响应是真实结果，为一句插话把它标成中断（丢工具批、多一轮续跑）代价更大；这条窗口的呈现改进（不撒谎的提示或排队投递）另批做。

出口判定是兜底，不是替代：四条 transport 的 catch 仍然各自认中断（它们手里有已收内容，能原样带出），两边同读 `abort-provenance.mjs` 的 `isUserInterrupt(signal)`——信号的权威高于错误形态（abort 可能以 `reason` 对象、非 `AbortError` 上抛）。优先级：catch 先标 `interrupted`，出口见已标即不重复写。

## 7. 回合后处理

停滞检测块当下暂停：重复调用提醒不注入，该块的签名累积与判定一并停用，代码保留可恢复（同归 `docs/core/design/CONTEXT-COMPACTION.md` §1 的暂停表）。goal mode 的退出点钩子归 `docs/core/design/GOAL.md` §3（不再由 post-turn 每回合注入目标）；设计角色的轮数提醒见 §7.1，排障联网检索轻提醒见 §7.2，零产出提醒归 `docs/core/design/AGENT-LOOP-UPSTREAM.md` §6「零产出看门狗」。

### 7.1 设计轮轮数提醒

设计人格写着「第一版在 15 轮之内落盘，单份文档的修正 10 轮之内。」与「过了这个数一半、盘上还没有东西，就把交付降级成骨架加未解决清单。」，而轮数是模型看不见的量；本注入在每工具轮末把「已用轮次 + 是否落过盘」送到模型眼前。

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

### 7.2 排障联网检索轻提醒

长会话排障场景下，模型常在手头具备 `ssh` / `bash` / `read_history` 时连续多轮打本地探针或遇错重试，却忘了先查社区已知 issue 与官方文档。当独立规划步（§7.3）关闭时，本注入在 `agent/post-turn.mjs` 提供单次用户回合（run）内至多 1 条的兜底轻提醒（规划步开启时由 §7.3 统一承接，不重复提醒）。

触发判据由 `evaluateWebSearchNudge` 判定，状态由 `runTurnLoopBody` 在每次用户回合开始时经 `createWebSearchNudgeState()` 重置：

- **作用域与静默**：仅 `depth === 0` 生效；环境活工具表不含任何联网检索工具时静默；本 run 内任一联网检索/抓页工具（由 `setup-reminders.mjs` 的 `isWebSearchTool` 统一判定）一旦调用即永久静默本 run；每 run 至多发 1 条（`sent === true` 后静默）。
- **两类触发阈值**：① 连续 `DIAG_PROBE_NUDGE_AT`（3）个工具轮全部只调诊断探针工具（`ssh` 的 `send`/`read`、`bash` / `read_history` / `process`；`ssh` 的 `connect`/`put`/`get`/`disconnect` 与普通代码读改均清零计数），未写文件也未搜网；② 连续 `DIAG_ERROR_NUDGE_AT`（2）个工具轮出现工具失败或 `Error:` 返回且尚未搜网。
- **工具推荐与缓存纪律**：优先通过 `preferredWebSearchTool` 点名活工具表中的 MCP 搜索工具（名含 `/search/i`），无则回退 `websearch`；注入走 B 段 `pushInject` 一次性投递，不改 `systemPrompt` 前缀缓存，也不写入永久历史。

### 7.3 独立规划步（Planning next moves）

为弥补轻量推理模型在长链路排障与复杂任务中容易隧道视野或潦草跳步的短板，主循环在 `agent/planning-step.mjs` 中提供由 Harness 确定性驱动的独立 `Planning next moves` 规划步，并统一呈现到三端独立的 `Planning next moves` 块：

- **配置面与默认节拍**：配置项归 `agent.planningNextMoves`（`config-defaults.mjs` 默认 `enabled: true, onStart: true, onAdvisor: true, onMilestone: true, intervalTurns: 4, probeThreshold: 3, errorThreshold: 2, onCompaction: true, onQueuedInput: true, maxPerRun: 50, minCooldownTurns: 0, model: null, reasoningEffort: null`）；在 `depth === 0`、非 `planMode`、非 `upstreamTurn`（子代理上行问询轮保持轻快直答）时生效（`tiny` / `normal` / `engineering` 三档主会话均开启）。**非上行异步消化轮（`autoTurn: true`）与定时唤醒轮（`timerTurn: true`）均完整放行**：首轮按实际投递进上下文的异步结果来源（`deliverSettledAsync` + 上轮尾非挂起 `collectSettledAsync` 结转，经 `classifyDeliveredAsync` 统一分类，排除取消项与报错项）单列触发，后续工具轮（`turn > 0`）照常开放压缩/设计席/里程碑/连错/连探针/周期防跑偏规划；无新投递的空消化重试轮首轮跳过（`turn === 0` 返回 `null`）。默认每 4 个工具轮固定复盘一次（`intervalTurns: 4`），开局/评审结论/设计席交付/压缩/里程碑/连错/连探针照常即时介入；需要更密或更稀疏节拍时可通过配置调整 `intervalTurns` 与 `minCooldownTurns`。撞帽续跑段（`resume: true`）沿用 `agent._planningRunState` 中的已读/护栏/修改记忆（`run-start.mjs` 仅在非续跑链起点清零），避免续跑失忆误报。
- **搜索后的确定性未读包（不占规划模型轮）**：`turn-loop` 在主会话、非 planMode、非上行轮记录工具结果后，额外从 `grep` / `glob` / `ls` / `code_search` 的完整结果文本采集真实源码路径（每轮最多 40 档），并调用 `injectPassiveGraphReadingPack`。该函数直接复用 `getMissingReadingPack`、既有每路径两次上限与防滚雪球过滤，经 B 段注入尚未整档阅读的需求/设计、目标源码与上游完整路径；相同原始清单按签名去重。此护栏独立于 `agent.planningNextMoves.enabled`，不等待周期规划、不增加模型调用，也不是硬写门。只有未传 `offset` / `limit` 的默认整档 `read` 或此前已完整读过的文件进入已读集合，源码和文档的显式窗口读取均不解除提醒。
- **三端配置面同源（2026-11-30 端差修复）**：本键必须真的到达 `agent.config.agent.planningNextMoves`——核 `resolvePlanningConfig` 的判据是 `const raw = agent?.config?.agent?.planningNextMoves; if (!raw || raw === false) return null`，键缺失与「用户关闭」在它眼里同形。CLI 与桌面走 `assembleAgent` → `loadConfig()`（全量 config 含 DEFAULTS 合并），天然满足；VSC 端曾手抄一份 `agentFields`（19 个键）而漏掉本键，导致规划步在 VSC 端整条链路不启动、设置面板能开能写盘但 agent 永远读不到。修法两条：① 归一规则单源 = 核 `config-normalize.mjs` 的 `normalizePlanningNextMoves(raw)`（`loadConfig` 与 VSC `hydrateRun` 共用）；② VSC 的 `agentFields` 基底改为 `...DEFAULTS.agent` 摊平 + 盘上原文覆盖，本端归一与核不同的键在其上覆盖——核新增的 agent 配置键自动流到本端，不再靠手抄清单。
- **九类触发节点与升级语义**：`queuedInput`（用户插话后重定锚）——端壳步边界 pickup 真的取到一条排队用户消息时才触发（`pickupQueuedAtStepBoundary` 消费成功返回真值，核循环头据此置 `queuedInputHit`），优先级压在包括 `advisor` 在内的其余全部触发之上，且不受冷却与 `justSetTimer` 让出约束：插话已作为普通用户消息进入上下文、在飞工具未被打断，规划要求先逐字读那条最新用户消息，判清它是补充、修正还是改道——补充或修正并入当前主线，改道则停下旧主线按新诉求重排；主任务锚点仍取本回合起点输入，新旧关系由模型按内容判断。空队列与携图批让位不置位（三端一致）；**斜杠首动作不统一**——CLI 不消费故不置位，VSC 与 desktop 按「计划首动作即消费」照常消费并置位；返回值形态三端不一（CLI / VSC 未消费为 `undefined`，desktop 为 `false`），核只按真值判定。开关键 `onQueuedInput`（缺省开）。① `advisor`（文档/代码评审结论核实专项，优先级仅次于 `queuedInput` 且不受冷却限制）——同步 `advisor` 返回结论（`extractAdvisorReviewType`，排除异步启动 ack、发射拒绝与评审失败）或异步 `advisor` 投递进消化轮均单列触发，按 `design` / `code` 区分标题与作用域，显式提醒严禁囫囵吞枣照单全收，必须先对照源码/权威文档/实跑结果逐条核实再决定修改或据实反驳；② `engDesigner`（设计席交付后防过度设计/过度工程复查，不受冷却限制）——同步阻塞 `subagent(role="eng-designer", async=false)` 返回（`isEngDesignerToolCall`）或异步 `eng-designer` 报告真正投递进上下文（`classifyDeliveredAsync`，排除取消与报错，不在未投递前提前扫池）均单列触发，提醒在实现前先检查是否多了多余抽象层、新档、门禁或配置开关，能削薄的先减再做；③ `start`（开局规划 / 定时唤醒规划）——普通用户轮不再按任务复杂度筛选，任意非空用户输入在首轮前一律先做开局规划（`shouldPlanOnStart` 仅判非空，不给「单步/小改动」豁免，凡涉及改代码或设计一律要求先读清原有需求、设计与完整源码再动笔）；`timerTurn: true` 定时唤醒轮在无更高优异步报告时以 `定时唤醒规划` 锚定主目标并复核状态；④ `compaction`——上下文刚完成压缩后重定锚（不受冷却限制）；⑤ `milestone`——非评审/非设计席类阶段拐点，覆盖 `step`、其余同步阻塞 `subagent` 以及异步 `subagent`/`consult`/`escalate`/`bg`/`browser` 报告投递进消化轮（首轮显示 `异步结果消化复盘` 并标明来源角色，不受冷却限制）；⑥ `error`——连续 `errorThreshold` 轮工具报错换向复盘；⑦ `probe`——未搜网且连续 `probeThreshold` 轮纯诊断探针复盘（与 §7.2 共享 `isDiagnosticProbeCall`，排除 `ssh` 连接/传输动作、用 `bash` 切片读源码的调用（改记入 `bashCodeReadCount`）以及常规本地测试/构建/git 只读检查命令 `isRoutineVerificationCommand`）；⑧ `interval`——距上次规划满 `intervalTurns` 个工具轮（`intervalTurns <= 2` 时显示 `下一步规划`，`> 2` 时显示 `长循环防跑偏复盘`）。`runPlanningStep` 成功时**仅清除本次实际消费掉的触发位**（如命中 `advisor` 只清 `advisorReviewTypes` 不误吞同批到达的 `engDesignerHit`，命中 `probe` / `error` 只分别复位对应连击，并复位 `bashCodeReadCount` / `keyholeReadCount`），避免并发到达的多个高优证据互相吞掉；此外 `tools/bash.mjs` 导出单源检测器 `isBashCodeFragmentCommand`，同步执行 `bash` 命中切片读码（如 `node -e ... readFileSync/readdirSync`、`python -c ... open().read`、或对源码/文档跑 `cat`/`head`/`tail`/`sed -n`/`Get-Content`）时，工具输出即时附带非阻塞 `[hint: ...]` 要求改用 `read` 完整读入代码文件；同时 `planning-step.mjs` 在运行期持续追踪 `hasReadDocs`、`hasReadCode`、`fullReadFiles`、`hasMutatedFiles`、`mutatedCodeFiles`、`bashCodeReadCount` 与 `keyholeReadCount`（对本回合与会话级 `agent._graphFullReadFiles` 均未整档读过的源码文件传 `limit <= 120` 小窗口切片读；已整档读过后的局部行核对不计入切片）：① 只要出现 `bash` 切片或小窗口读码，就在规划提示注入 `codeReadHint` 立即纠正；② 改盘前（`!hasMutatedFiles`）按缺口注入 **「动笔前理解闸门」**（`readinessHint`），在执行过程中反复强化「先充分理解原有需求、原有设计与完整源码（含同类上下游链路）再动笔」；③ 若出现未整档读过任何源码却已直接改源码（`mutatedCodeFiles && !hasReadCode`），立即注入 **「⚠️ 未完整读码即动笔预警」** 叫停盲改、先补完整阅读并核对是否偏离既有机制；若已整档读码并开始改源码但尚未读过项目需求/设计档（`mutatedCodeFiles && !hasReadDocs`），则注入 **「⚠️ 未核原有文档即改源码提醒」**；④ 主动图谱护栏：`runPlanningStep` 在 Turn 0（`trigger === "start"`）动态调用 `getTurnZeroGraphPack` 从用户输入预热图谱，在 `turn > 0` 锚定主目标源码（`primaryTargetFiles` 优先，顺带补读的护栏建议路径记入 `guardSuggestedPaths` 不反向扩散，防滚雪球 BFS；单路径提醒上限 2 次，改码/评审阶段停催同级模块，并跨轮继承 `agent._graphFullReadFiles` 判定已读文档/源码状态消除异步消化轮误报）调用 `getMissingReadingPack` 对照 `fullReadFiles ∪ agent._graphFullReadFiles` 把尚未整档 `read` 的直接归属需求/设计档、上游调用方与同级编排模块连同行数注入规划提示，并在规划注回执行轮时直透未读清单防总结丢失路径；同时 `agent/dispatch-run.mjs` 在源码修改成功时通过 `getEditGraphNote` 对未读设计档/1 跳上游附一次性软提示，覆盖主代理、子代理与短任务；同时不再把本地切片读码误判成外部排障 `probe`；当上一轮刚成功设置非阻塞 `timer`（`isTimerSetCall`）时，`recordPlanningTurnOutcome` 置 `justSetTimer = true` 并复位 `turnsSincePlan`，`pickPlanningTrigger` 跳过紧随其后的规划步，避免打断等待态并诱导 `sleep` 阻塞轮询；此外若当前存在在途 `_pendingTimers`，规划提示亦显式禁止 `sleep` 阻塞干等。每 run 受 `maxPerRun` 与 `minCooldownTurns` 约束。
- **独立检查单与 100% 前缀缓存对齐**：规划指令单源在 `thincoder-core/prompts/planning-next-moves.md`，篇幅有界（4–8 行、约 250–350 字，明确本轮只输出**内部规划笔记**、禁止调用任何工具、不写给用户的答复草稿），按四项组织：**① 主目标对齐**（判是否推进主线、有无被支线带偏）→ **② 查证缺口**（先用 `repo_graph` 拿齐归属与上下游清单；未整档 `read` 的点名补读；外部系统用法/行为没把握或准备断言其行为时列搜索工具与查询词；关键分叉标 `question`）→ **③ 更优路径**（一句）→ **④ 下一步与收敛**（1–3 个动作；证据足以回应核心诉求且无挂账即收口）。每条硬护栏只说一次一句话，不重复、不堆叠修饰性警告——约束密度有意从「每处三遍」降为「每处一遍」，判断余地交给模型（2026-11-30 用户裁定，prompt-trim 批）。场景提示与 hints（TRIGGER_REASONS、goalHint、advisorHint、engDesignerHint、codeReadHint、readinessHint、graphHint、searchHint、askHint、timerHint、toolRouting）同口径：一行 = 触发事实 + 行动指引（涉及图谱/查网的点名对应工具），不再复述检查单的强约束句。`toolRouting` 由 `buildToolRouting(toolSchemas)` 生成一行工具分工速查（12 条精选判据，`repo_graph` 排第一并带「可全工作区查」能力声明），只列实际装配的工具、空表不渲染——规划轮禁止调工具，模型不会去翻 schema 里的描述全文，分工判据必须进提示正文。`runPlanningStep` 通过 `summarizeGoalForAnchor` 锚定用户主任务（依次取本轮用户输入、会话 `goal.condition`、`extractLastRealUserGoal(agent.history)` 逆向回溯最近一条真实用户消息，跳过系统提醒/异步注入），在 `turn > 0` 与异步消化/定时唤醒首轮（`autoTurn && turn === 0`）拼入尾部规划提示（`turn >= PLAN_DRIFT_WARN_TURN`（8）时追加防偏航提醒，并按 12 轮步长节流不每轮刷屏），且仅在活工具表含 `question` 且 `typeof callbacks?.onQuestion === "function"` 时附带盘中交互提问能力提示，非交互/headless 会话静默不提。请求参数与常规 `callModelTurn` 保持 100% 一致：默认复用当前会话 `provider`、原 `systemPrompt` 与 `toolSchemas` 且**不传 `tool_choice: "none"`**（实测在部分 OpenAI 兼容推理服务端上 `tool_choice: "none"` 会切换 chat template 分支、导致 `planning` 与 `turn` 前缀完全分裂无法共享 KV Cache）；改为由检查单禁止调用任何工具并在代码层忽略一切返回的 `toolCalls`（零工具调用副作用）；主会话普通模式下仅解析规划正文末尾的 `<task_sync>{...}</task_sync>` 标签静默同步 `agent.tasks`（经 `createTaskSyncStreamFilter` 与 `extractAndApplyPlanningTaskSync` 在流式呈现与 B 段注入中彻底剥离，不写主历史；task 更新不附 context nudge）。亦可通过 `model` / `reasoningEffort` 单独指定更强规划模型或更高思考力度。
- **流式呈现、usage 记账、注入有界截断与降级**：规划步实时透传思考流（`onReasoning`）与规划正文（`onToken`，经 `createTaskSyncStreamFilter` 过滤 `<task_sync>` 标签）经 `callbacks.onReasoning(chunk, { phase: "planning", trigger })` 流向三端独立 `Planning next moves` 块（消除思考期静默停顿），并将 `response.usage` 经 `callbacks.onUsage`、缓存命中统计及活跃 `goal.tokensSpent` 如实入账（不覆盖主执行轮的 `_lastPromptTokens`/`_usageAt` 窗口基线）；完成后经 `capPlanTextForInject` 有界截断（正文上限 `PLAN_INJECT_MAX_CHARS = 1200`，空正文回退原始思考流时尾取 `PLAN_REASONING_FALLBACK_MAX_CHARS = 900`，防止大段草稿灌爆下一执行轮）后经 B 段 `pushInject` 注入（不写永久历史）；非中止异常优雅降级，不阻断主循环；失败只记失败轮号并跳过紧随其后的一轮（退避），**不清**探针/报错连击与一次性触发证据（`advisorReviewTypes` / `engDesignerHit` / `milestoneHit` / `asyncDeliveredRoles` / `justCompacted`）—— 那些记的是「该做一次规划」的事实，重打只由退避兜住（失败不计入 `maxPerRun`），失败不当成成功。当 `agent.tasks` 非空时，尾部规划提示同步附带 1 行 `buildPlanningTaskHint` 紧凑清单摘要与未更新轮数（按开局/盘中区分措辞，强调跨多轮未完成任务可保留或继续推进、不机械清空），规划步若在正文末尾附 `<task_sync>{...}</task_sync>` 标签则就地同步并经 `_onTaskUpdate` 实时刷新四端面板，同时剥离原标签并在 B 段附简短同步回执避免主执行轮重复操作。

### 7.4 任务清单的规划步协同同步与完工自动清表

单源叶模块 `thincoder-core/agent/task-lifecycle.mjs` 统一承载运行期任务状态治理（零外部 import）。

本节机制只负责任务进度同步与完工清表，不负责在最终响应后把模型叫回来补清单。交付自检应尽量在既有工作轮内完成；只有存在明确新动作才续跑，清表、面板同步与补收尾声明都不是新动作。

- **未更新轮数纯记账（`advanceTaskUpdateTurns`）**：挂接于 `agent/post-turn.mjs` 的 `injectPostTurn`。仅 `depth === 0` 且非工程模式生效；存在未闭项时每跑过一轮未调 `task` 的工具批即递增 `agent._turnsSinceTaskUpdate`，一旦调 `task` 或清单无未闭项即清零。记账本身不向消息流注入提醒，只供规划步提示行读取；完成守卫、执行期与正常收尾均无 task 催更或回推。
- **规划步协同静默同步（`buildPlanningTaskHint` + `createTaskSyncStreamFilter` + `extractAndApplyPlanningTaskSync`）**：由 §7.3 独立规划步统一承接。清单非空时由规划模型结合上下文决定是否在末尾输出 `<task_sync>{...}</task_sync>` 标签；核过滤并剥离标签后在主会话普通模式下静默调用 `taskTool.execute`（单次上限 `MAX_PLANNING_TASK_CALLS = 3`，传 `fromPlanning: true` 标记内部同步），实时经 `_onTaskUpdate` 同步四端，不写入 `agent.history`、不破前缀缓存。task 更新本身不附 context nudge。
- **全员 `done` 完工自动清表（`clearCompletedTasks`）**：`depth === 0` 正常收尾及新用户回合起点若清单非空且全员 `done`，自动清空并经 `_onTaskUpdate([])` 同步四端收起面板与清空徽标。CLI 只原位刷新 task 面板与状态计数，不向会话流追加 `[task]` 行。
- **未闭项原地保留**：正常收尾不再构造 sweep 提醒，也不因未闭项 `continue`。已经产出最终响应后，清表、面板同步或补收尾声明不得另开模型轮；确有未完成项时保留实际状态并在交付中说明，绝不为清表把未完成项标成 `done`。
- **载体复位**：`_turnsSinceTaskUpdate` 在 `createAgent`（`agent.mjs`）与 VSC `buildTopLevelAgent`（`thincoder-vscode/src/agent/setup.mjs`）初始化，于非续跑回合起点（`run-start.mjs` 与 VSC `agent-state.mjs` `resetRunState`）复位，`ContinueError` 续跑段沿用前段计数。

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
| D-AL30 | 完成守卫不读 task 清单 | 清单只是进度展示；催更不改变收尾结果，只延长回合。2026-12-01 用户裁定将同一原则贯穿正常收尾：未闭项不再触发 sweep 或额外模型轮，见 §7.4 |
| D-AL31 | 文档注入为权威层保底名额 | 过程层与模块层命中多时会把标准与需求挤出窗口，而这两层才是判据来源 |

## 12. 验证

验证主循环的中止、续跑、空响应、工具权限、结果预算、Stop、system 稳定性、cwd 和各端装配。设计轮轮数提醒按 §7.1「何时发」逐档验证：5 轮出第 1 条、5 到 7 轮只有那一条、8 轮按落盘与否分常行与降级行、到注入帽后静默。具体异步与子代理用例由分面负责。
