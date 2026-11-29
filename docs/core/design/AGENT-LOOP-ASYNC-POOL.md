# 后台异步池与消化（AGENT-LOOP-ASYNC-POOL）· 设计

> 需求 = `docs/core/requirements/AGENT-LOOP.md`。
> 相邻设计档：`AGENT-LOOP.md` 的 run/finally 骨架。对齐 = settle 单点、投递与销账分离。
> 勘察证据：已读挂起、分域池、评审实例、消化账和两时点章节。相关 = 容器、队列、唤醒与回退面。

## 1. 挂起与 digest

startSuspension 是 CLI、VSC、Desktop 共用驱动。宿主注入 carrier、runTurn、abortSignal 和呈现 hooks。

用户输入优先。池项 settle 后进入 pending，空闲时开启交付轮。

开轮的起因是一个事件，不是一个计数。起因只有五个：用户输入；一条尚未投递的已结算结果；运行中的子代理发来上行消息并在等回复（ask）；timer 到期且交付面返回真；撞帽续跑。容器里留着已投递未销账的条目不是事件——那是账务状态，由 §8 的销账面消费，不构成开轮理由。

投递物 = 这一轮真正带给模型的东西，只有五种：未投递的已结算结果、上行 ask、用户输入、到期且交付面返回真的 timer、撞帽续跑。轮首的环境基础信息块（会话归属、邻居实例、系统与工作目录、项目状态、当前时间、审批模式）不在其列：它搭在每个合法轮上，不构成起因，也不等于「本轮有输入」（`docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」）。

「有未投递的已结算结果」与投递门控同源 = `thincoder-core/agent/digest-account.mjs` 的 `shouldDeliverEntry`：被判为不投递的条目，单独存在时不得开轮。开轮判据与退出判据读同一处实现（`thincoder-core/agent/suspension.mjs` 的 `hasUndeliveredEntry`）：只改一处会留一半——开轮收敛而退出判据仍真，会话就停在等一个永不到来的 settle 上。

这个判据读容器也守载体零预设：容器不是数组时按空集读（没有容器 = 没有可投的条），不得让一次缺席的容器变成一次异常。

没有事件时按退出判据走：池空即退出，池活着就等下一次 settle 或唤醒。自动回合的域文本必须写明本轮的触发源（§8.6）；写不出触发源的回合，就是不该开的回合。

本节不改变投递时点与销账（§9 ∥ §8），也不改环境提醒块的装配方式：它每请求按格重拼，各格内容的写入节拍按格各自定，单源 = `docs/core/design/CONTEXT-COMPACTION.md` §1.1。`time` 格按回合刷新，本节的结论与它的节拍无关。

退出判据 = 池四域（子代理、advisor、后台 bash、后台 browser）皆空、没有未投递的已结算结果（容器里只余 `_daDelivered === true` 的账务条不算活）、运行中的会诊子调用为零，且没有未 drain 的上行 ask。timer 不在退出判据内：它是挂起等待的唤醒源之一，到期且交付面返回真时开 timer 轮，轮后循环重入、池空即退出；会话退出后到期件由宿主开 timerTurn（§7）。

无挂起驱动的 headless、ACP、直连 runAgent 使用当前回退投递，不丢结果。

## 2. 用户排队输入

用户回合的步边界只消费排队用户消息。当前工具完成后再消费，不中断在飞工具。消费成功时端侧 pickup 返回真值，核据此给规划步置一次「用户插话后重定锚」触发位（`docs/core/design/AGENT-LOOP.md` §7.3），插话因此在下一轮即得到一次规划；取不到（空队列、携图批让位）不置位；返回值形态三端不一（CLI / VSC 未消费为 `undefined`，desktop 为 `false`），核只按真值判定；斜杠首动作 CLI 不消费而 VSC / desktop 照常消费，故该键是否置位随端而异。该通道与 Ctrl+I 中断无关。

条数帽与合并预算的具体数值住 core `queued.mjs`，文字面在 `docs/cli/design/TUI.md` §5「队列与历史数值」——三端读同一份，本节不复述数值。

超帽形态属于本节语义：超出条数帽的那条不入队，给可见提示、不回显，端侧保留输入文本。

`planQueuedInput` 在双预算（条数与字符）内规划连续普通文本；预算超限截当前批，余项下轮重新规划。单条原文超过字符预算时独立直发，不截断也不与邻条合并。斜杠命令逐条保序，不进入合并缓冲。

`takeQueuedBatchItem` 每次只消费计划首动作；批内任一条携 `images` 时退化为单条消费，保留附件元数据。多条无图合并取头条元数据并替换为编号注入文本。Ctrl+I 的中断注入与该通道不同。

历史分页不属于本队列面：TUI 首页/旧页数值见 `docs/cli/design/TUI.md` §5「队列与历史数值」，VSC/Desktop 的页大小住在 core `history-window.mjs`。两套数值各管各端，不得相互覆盖。

## 3. 分域池

agent.poolLimits 包含 engCoder、other、advisor。默认各域按当前常量限流，非法值回退默认。

子代理按域排队；advisor 独立池，异 scope 池满排队，同 type+scope 运行中拒发。出队时再次检查同 scope。

后台 bash/browser 使用自己的当前任务面，但复用统一 pending 与 digest 结果容器。

## 4. 统一 settle

settleAsyncEntry 负责：

- done/cancelled/discarded 状态与墓碑。
- 统一日志和 pending 单容器。
- parentAborted 守卫。
- 唤醒挂起等待者。
- 释放槽并补位。
- 通过 onAccounting 执行 advisor 或 escalate 特有结算。

getAsyncPool 吸收不同池与宿主 carrier。buildChildSignal 统一会话与调用信号。

子代理条目在 start 时刻把 child 绑到条目上（`entry.childAgent = child`）；settle 分类与 status 的 touched 摘要按这个绑定读，不在 settle 时重找 child。绑定点在 start，是因为 status 在条目还在排队时就要报 touched 摘要，settle 时才找等于那一窗无值。

## 5. 后台评审

### 5.1 可观测与控制

subagent status 覆盖评审 role、reviewType、round、elapsed 和状态；单查还可读 pending/升级账。

wait_for advisor settled 以真实 running/queued 池为准，但常规工作应等自动报告而非阻塞轮询。

cancel 支持 running 与 queued。queued 直接出队，不伪造运行期 settle；重复取消幂等。

observe/send 不为 advisor 开放，返回真实指引。

### 5.2 评审实例

_advisorRuns 按 reviewId 保存 round、prior、stale、historyAnchorIdx、batchDoc 与文档集。

启动和消息构建按本实例取值，避免并发串台。实例关闭后释放大字段，当前回收规则防止无界增长。

settle 时判 stale、写 §3、签发凭证和置覆盖；不完整或 stale 不授权。

### 5.3 对象声明与严重度

每轮机械注入 Review-object declaration，内容来自 object 参数。

评审判定遵循当前提示词的严重度：实现偏离设计和机制矛盾是阻断项；过程协调、格式与可读性不得冒充机制缺陷。

## 6. 中止丢弃

discardAbortedPool 与 advisor 对应面只清符合当前 parentAborted 判据的已死条目。

每条写 discarded 墓碑并出池，整批一次提醒和事件。依赖方看到 cancelled 类终态，不得当成成功。

## 7. timer

timer 到期件通过核 timers 模块出列。支持空闲唤醒的宿主在空闲时开 timerTurn；headless 结构性无空闲面，不伪造。

timerWake 默认按当前配置。到期合并、消费幂等、在途数量和 maxTurns 继续生效。

## 8. 消化账务

### 8.1 三阶段

- delivery：报告注入历史，条目仍留 pending。
- accounting：消化轮输出逐条 digest-ack，按处置词判覆盖（§8.2）。
- settlement：覆盖后离容器并释放；未覆盖增加 missRounds。

投放门控（只投一次）住 §9.1，本节不复述。

### 8.2 账目

`[digest-ack #id] digested — …` 或 `[digest-ack #id] deferred — …`。机检只读标记、id 与处置词，不判断处理质量。

读词位置定死：该 id 之后最近的那个 `]`，取其后第一个词。行内含多个 id 时逐位判（id 词界 = 后随非数字），任一位命中即算此行对它表态；不是这两个词之一 ⇒ 与缺词同判（下一条：有标记与 id 却没有这两个词）。id 的扫描起点 = 本行首个 `[digest-ack`：标记之前出现的 id 不算表态，一律从标记位起扫。

- `digested` 才算覆盖：离容器并释放。
- `deferred` 不算覆盖：与缺词同判——条留容器、计一个未签收轮，投递账不动。推迟不换第二次投递。
- 有标记与 id、却没有这两个词（含整轮零痕迹）：计一个未签收轮，投递账不动。
- 同一 id 在一份输出里两词同场：按 `deferred` 判。机检读不到散文，两个相反信号只能取保守那一侧。

`_daDelivered` 只说一件事：「这份内容已经在这段对话的历史里」，收到 `deferred` 也不复位它。

复位它会让按它读的其余各处同时读错：`run-start.mjs` 的回退支与 `suspension.mjs` 的 `finishSuspension` idle 清场把它当未投递，再投一次并让它离容器——绕过升级，账目面提前终结；`accountDigestRound` 的跳过条件也把它当未投递跳过，那一轮不计未签收轮。所以收到 `deferred` 之后投递账保持为真。

机械面的能力边界写在这里，免得下一位读者以为它抓得住意图：它只判标记、id 与处置词。模型把一次推迟写成 `digested`，机制看不到，也不会替它改判。

只有会话态的消化轮执行销账；用户、上行和 timer 轮不替代消化账。

### 8.3 升级

升级有两个触发器，取先到者：满 `DA_MISS_LIMIT` 个未签收轮；会话进入 idle 退出（账务周期的终点）。两支跑同一套四步（账本 → 提醒 → 离容器 → 终局披露）。

满上限支：账目 pass（`thincoder-core/agent/digest-account.mjs` 的 `accountDigestRound`）逐条判未签收轮数达上限即升级，与处置词无关。

周期终点支：驱动在 idle 退出前（`suspension.mjs` 的 `startSuspension` 收尾、`finishSuspension` 之前；中止径不适用——中止按 §6「中止丢弃」清账）对容器内 `_daDelivered === true` 的条直接升级，不开任何回合。升级是纯机械动作：账本、提醒、离容器、披露都不需要模型轮。这一支的存在理由只有一条——会话沉寂后不再有消化轮，靠「下一轮碰巧发生」才算数的保底等于没有保底。

两支共用 `digest-account.mjs` 的 `escalateUndigested(carrier, reason)`：满上限支在 `accountDigestRound` 内调，沉寂支在 `startSuspension` 收尾调，`reason` 取 `"limit"` ∥ `"idle"`。提醒行由 `unsettledReminder(n, ids, reason)` 生成，`reason` 必填、不给缺省：缺省会静默借用另一支措辞，把「会话沉寂」说成「满 4 轮」。

两支的措辞只在起因那一句不同，其余逐字相同（`<n>` / `<ids>` 为代入位，`DA_MISS_LIMIT` 取其值）：

```text
[System reminder: <n> background report(s) were delivered but never accounted after <DA_MISS_LIMIT> digest rounds — they are marked UNSETTLED: <ids>. Their content was delivered once in this conversation and is re-delivered once right below as the final delivery — if that copy is missing, the delivery failed and the full text stays readable via subagent action:'status'. Process it there or re-spawn the work.]

[System reminder: <n> background report(s) were delivered but never accounted before this session went idle — they are marked UNSETTLED: <ids>. Their content was delivered once in this conversation and is re-delivered once right below as the final delivery — if that copy is missing, the delivery failed and the full text stays readable via subagent action:'status'. Process it there or re-spawn the work.]
```

判别点就是那句起因：满上限那支含 `after 4 digest rounds`，周期终点那支含 `before this session went idle` 且不含前者。有这一对断言，两支互换措辞才测得出来；只断言「出现一条 UNSETTLED 提醒」，两支都过。

完整正文可通过当前报告落盘路径读取。披露失败时账本、提醒和 status 仍保留，其他条目继续处理。

### 8.4 可见性

status 展示 awaiting-digest、unaccounted、unsettled。宿主消化残余行使用同一计数与字典。

### 8.5 结束信号

provider 归一 finishReason。干净结束却缺停因时提醒并留痕；纯空白响应进入空响应重试，不静默成功。

### 8.6 自动回合域文本

自动回合（消化轮、上行唤醒轮、timer 轮）与用户回合是同一种循环，区别只在调用方式：用户回合由用户输入同步发起，自动回合由系统在异步输入送达时发起（`docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」）。

域文本承载这一轮的输入——为什么开始、接着做什么——与用户回合拿到用户那句话是同一件事。工具面、循环形态与推进规则不因轮型改变，所以文本没有可收窄的东西。

三族各说各的触发源：

| 轮型 | 触发源（文本要说清的） | 接着做什么 |
|---|---|---|
| 消化轮 | 后台子代理的报告已送达，报告就是本轮的输入 | 按 §8.2 逐条签收，并接着做被这些报告打断的在办工作 |
| 上行唤醒轮 | 运行中的子代理发来上行消息并在等回复 | 决定它，用 `subagent action:'send'` 回（无需回答则一句话说明），然后继续不受影响的部分 |
| timer 轮 | 先前设的 timer 到期 | 按 timer 当初的用途动手，做完或确认受阻即收 |

档位不进文本选择：手动档的批准问用户，AUTO 档整场放行。一族一版，两档共取，按档位的第二版文本不存在。

注入点单点 = 起跑期一处，域文本以 transient 推入历史。端壳供了 `turnDomainText` 就取端那一份，AUTO 档同样取——基座不含任何「本轮机检拒绝」句，这一档取它不再有假话；端壳不供（CLI ∥ 桌面）则取核基座。端壳的 overlay 走另一格（下「两格：域文本与端 overlay」）。

域文本那一格的存活期 = 它描述的那一次投递。投递物进 B 段（`thincoder-core/context-push.mjs` 的 `pushInject`），回合收尾即离场；域文本进 A 段格（`setInject`），每个请求都在场。两者不同寿，所以这一格跟着投递物走：写仍在起跑期一处，清在回合头。

**两格：域文本与端 overlay。** 端 overlay 说「结果拿到之后怎么呈递」（advisor ∥ consult ∥ escalate 三族），整个 run 都成立；域文本说「这一轮为什么开始」，只对第一个请求成立。两者寿命不同，因此分居两格：`turn-domain` 装域文本，`run-overlay` 装端 overlay。

- **不拼回一串的理由**：把 overlay 拼进基座串（收尾括号内拼接 ∥ 括号外尾部追加）会让两段只能同生同死——基座按请求清格时 overlay 跟着消失，而 overlay 要活整个 run；同一个请求里一处拼进基座、另一处再独立写一遍，则模型读到两份呈递纪律。句内锚点插值也不行：端侧须持基座句串作锚点，而基座文本的内容权在核侧，核侧改字面即静默失效。

- **`run-overlay` 的写入方只有一个**：run 起点的 `pushTurnDomainText`，与 `turn-domain` 同处写，`setInject` 同样无条件执行。取值 = 端给的 `turnOverlayText`，空串或缺省 ⇒ 写 `null`（本端没有 overlay：CLI 与桌面不供该键，用户回合也不供）。
- **`run-overlay` 没有清格方**：它的存活期是整个 run，`clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty` 只写 `turn-domain`，一个字都不碰它。
- **在场范围**：自动轮族（消化 ∥ 上行唤醒 ∥ timer）自第 1 个请求起在场，直到该 run 结束；用户回合两格皆空，不挂 overlay。
- **槽名说寿命**：`turn-domain` 跟一个请求走，`run-overlay` 跟整个 run 走——名字带 `turn-` 的格子会被读成跟回合走，那正是分家要消除的歧义。
- **次序**：`run-overlay` 排在 `turn-domain` 之后、`editor` 之前——基座先读、呈递纪律后读，两格同属本轮输入；`editor` 的主语是用户在看什么，与呈递纪律无关。

起跑期那一手：同一处写两格，两格都由 `setInject` 无条件写。域文本格按门（非续跑 ∧ 自动轮族）取值，门关写 `null`；`run-overlay` 取端给的 `turnOverlayText`，端不供（用户回合、CLI、桌面）写 `null`。

**起跑期的门：续跑段不取基座，把该格显式写 `null`。** 门 = `(autoTurn || upstreamTurn) && !resume`，它决定的是「取不取基座」，不是「写不写那一格」：`setInject` 无条件执行，门关时写 `null`。用户回合因此靠同一条写入拿到 `null`，续跑段也一样。

理由是这一段的身份：续跑（撞帽续跑、Ctrl+I 中断续跑）重新完整走一遍 `beginRun`、`autoTurn` 原样带着，可它不是新的一轮——`beginTurnRecord` 沿用链上那一个轮元素，链内累计编号与段数都不回退（`thincoder-core/agent/run-start.mjs` 的 `resetRunBookkeeping`）。轮首说明在链起点已经给过；再给一遍会把「报告到了」说给一个早已投过报告的段听。

显式写 `null` 而不是「不写」，是因为回合头的判据按**段内** `turn` 判（`thincoder-core/agent/turn-loop.mjs` 的 `for (let turn = 0; turn < maxTurns; turn++)`）：上一段只跑一个请求就撞帽时，判据一从未清格，格子里还是上一段的基座。不写就等于把它原样带进续跑段——续跑段的行为会取决于上一段跑了几个请求。

门的那个 `resume` 是端壳续跑环给出的 `runAgentImpl` 选项：CLI 的 `for (let resume = false; ; resume = true)` 循环逐段把 `resume` 交给 `runAgentImpl`（`thincoder-cli/src/tui/agent-turn.mjs`），VSC 面板的续跑环逐段写 `coreOpts.resume` 后调 `runAgent`（`thincoder-vscode/src/extension/panel-turn-loop.mjs`）；`runAgent` 原样转给 `beginRun`。

**续跑段的 `run-overlay` 照写端给的同一值。** 端在首段装配时把这一键写进 `coreOpts`，而 `coreOpts` 声明在续跑循环之外（`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `const coreOpts = {` 与 `for (let resume = false; ; resume = true) {`），逐段带进核的都是同一个字符串；无条件写上去的就是它本身，域文本格与它因此都只有一条写入纪律。给它单开一个「续跑段不写」的特例，反而让两格的判据不同形：一边无条件写，另一边要看段。

`turn-domain` 在续跑段被**显式写 `null`**：这一格描述的是「这一段的第一个请求为什么开始」，续跑段没有这第一个请求，所以它不取基座——写 `null` 与「上一段跑了几轮」无关，读到的值因此不依赖上一段的长度。两格都是无条件写，差别只在取值：`turn-domain` 在续跑段取 `null`，`run-overlay` 取端逐段携带的那一条串。

回合头的判据一（三族一律，只读 `turn`）：这一格只活一个请求。从第二个请求起（`turn ≥ 1`）一律写 `null`——B 段的投递物那时已经不在，域文本不能再指着它说话。这一条只清 `turn-domain`：`run-overlay` 不描述任何一次投递，不在清格射程内。

回合头的判据二（上行族独有，只读 `delivered`）：第一个请求上 drain 投 0 条 ⇒ 该格写 `null`。它的投递物在回合头才投，起跑期不知道投没投到。

与 `docs/core/requirements/AGENT-LOOP.md` §2.3「轮首说明不得为空」的关系：那条要求每一轮答得出「这一轮为什么开始」，答不出就不开。续跑段不取消化基座，不是把轮首说明留空——它是同一轮的另一段（上「起跑期的门」），轮首在链起点答过；这一段要答的「为什么又开一段」，会话面上由撞帽那一行给出（`thincoder-cli/src/tui/agent-turn.mjs` 的 `digestCapRecord` 推一行），模型侧接着的仍是同一份历史。

域文本说「their reports are this turn's input (shown in the finished-report reminders above)」（`AUTO_TURN_DIGEST_DOMAIN`，`thincoder-core/agent/turn-domain-text.mjs`），因此只有真正投了报告的那一段才写它。门的这一半（`autoTurn || upstreamTurn`）由开轮判据兜着：容器里没有未投递的条目，这一轮根本开不出来。

两条判据的输入不同，各自一个入口，判据体不复制：三族走 `thincoder-core/agent/turn-domain-text.mjs` 的 `clearTurnDomainIfEmpty(agent, turn)`；上行族在同一个回合头再走一次同档的 `clearUpstreamDomainIfEmpty(agent, delivered)`。

两个入参都必填、都不设缺省——缺了抛错点名。两条都只清不写（只写 `null`），因此带值的写仍然只有起跑期一处。timer 族不经过第二件：它的触发源是 timer 自己，没有投递物、也没有件数。

上行一族在 drain 那一侧的事实住 `AGENT-LOOP-UPSTREAM.md` §5.1，timer 一族在 §7：两处说的都是本节的同一格。

写出来的那一份域文本不得为空；没有输入的那个请求干脆不写（上面那条存活期规则）。核侧不依赖端壳自觉：`turnDomainText` 传空串或纯空白时取同轮型基座（`AUTO_TURN_DIGEST_DOMAIN` ∥ `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN`），并落一条 `logEvent("ev:turn-domain-empty-text", { turnType })` 记明这次替换。替换被记录，不是静默默认：本轮域文本仍然说清触发源，空串在日志里留痕。

日志字段 `turnType` 取 `"digest"` ∥ `"upstream"` ∥ `"timer"`，答的是「哪一族基座替换了端给的空域文本」。轮序号当不了这个字段：域文本在 `resetRunBookkeeping` 复位 `_turnSeq` 之后写入，落点处它恒为 0，读不出任何差异（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 调用点）。

这一支是防御面，不是现行通路：三个生产来源都不传空串——VSC 面板在门内写回组合出的 `domainText`（非空串，核侧原样取用），CLI 与桌面不供该键。`pushTurnDomainText` 的取值因此只有三支：门关（用户回合、续跑段）⇒ 写 `null`、不取基座；门开而端给非空串 ⇒ 用端那一份；门开而端不给或给空串／纯空白 ⇒ 取同轮型基座，其中空串与纯空白另落一条 `ev:turn-domain-empty-text`，缺键不留痕。留着这一支，是因为「域文本非空」是本节的规则，核侧不能在规则自己的落点上信任调用方的自觉。

组合点 = `thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain(upstreamTurn, timerTurn)`：入参只有轮型，返回两条——`domainText` 按轮型选一篇基座，`overlayText` 是端 overlay 逐字。基座串里不拼 overlay——两段寿命不同，理由见上「两格」段。模式不进这个选择：模式既已不分版，留一个模式入参就是留一份不存在的差异。

两入参必填、由唯一调用点给出，不给缺省：缺省会静默落到 digest 基座，错处要到域文本内容不对时才显形（同一口径 = 本仓 `toOpenAISchema` 的 `mode`，见 `docs/core/design/TOOLS.md` §1）。

唯一调用点 = `thincoder-vscode/src/agent/setup.mjs` 在 prepareRun 之前写两键：`opts.turnDomainText` ∥ `opts.turnOverlayText`，两值都取自 `composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)` 的返回。

端内还有一段转交面：`thincoder-vscode/src/extension/panel-turn-loop.mjs` 把这两键从面板 run 选项搬到核 `runAgent` 的 opts（`coreOpts.turnDomainText = ro.turnDomainText` 旁边另一行 `coreOpts.turnOverlayText = ro.turnOverlayText`），`runAgent` 再交给 `beginRun`。

新键加在端壳时，这四处同轮改：`composeTurnDomain` 的返回、`setup.mjs` 的两键、`panel-turn-loop.mjs` 的转交、`beginRun` 的 opts。

写入在调用方已有的闸门内（`opts.autoTurn === true || opts.upstreamTurn === true`），与核侧取值的判据是同一道门：端不留一个算了却没人要的值。

端 overlay 的在场范围见上「两格」：自动轮族自第 1 个请求起到该 run 结束，用户回合两格皆空。

域文本一族（含 `UPSTREAM_TURN_DOMAIN` 与 `TIMER_TURN_DOMAIN`）住 `thincoder-core/agent/turn-domain-text.mjs`，由 `thincoder-core/agent/helpers.mjs` 再出口——导入面不变；timer 的到期出列语义住 §7，域文本不在那一节。

域文本与账目要求行（§8.2）同轮注入，各说一件事：要求行说「怎么签收」，域文本说「这一轮为什么开始、接着做什么」。

### 8.7 工具面与审批呈递不按轮型改变

自动回合与用户回合共用同一张工具表：`thincoder-core/agent/setup.mjs` 不按轮型过滤工具，装配只看模式与角色。因此没有「自动回合不能派子代理」这条机械门——`thincoder-core/agent-tools/subagent.mjs` 的 spawn 与 escalate 两径只受工具自身准入判定约束。

`_inAutoTurn` 退回显示与轨迹标记（`thincoder-cli/src/tui/status-line.mjs` 的排队句、`thincoder-core/agent/run-stages.mjs` 的事件载荷读它），不再参与任何准入判定。

审批同一条：手动档的自动回合照常向用户呈递批准、批批准、提问与凭据四门，端壳不为自动回合摘除 handler；AUTO 档整场放行。哪种由档位定，与轮型无关。

### 8.8 清扫判据与合法差异

差异的判据只有一条：这一处是「调用方式不同」的必然结果，还是「这一轮能干什么」的人为收窄？前者保留，后者清除。动作范围、工具准入、失败归宿不因轮型改变；输入从哪条通道来、这一轮由谁开始、记账怎么标，是调用方式的直接结果。

按这条界线保留的差异：

- 投递时点：子代理上行在自动回合轮首 drain；用户排队消息在用户回合的步边界消费（§9.1）。两条通道各归各的时点，不互借。
- 预算继承：advisor 提醒预算按链累计，自动回合落在周期中间，不复位（`docs/core/design/ADVISOR-CONVERGENCE.md` §6.4）。
- guard 继承方向：自动回合产出标记，下一个用户回合消费（`thincoder-core/agent/helpers.mjs` 的 `INHERITED_GUARD_KEYS`）。
- 重启闸：一次性的重启提示只发给首个用户回合——它是对刚重启的用户的可见性提示，自动回合没有这个读者。

按同一条判据清成一视同仁的面：

- 评审实例收口：回合正常结束且本轮没有新注入评审报告即收口，判据不含轮型。
- 账目读数：端壳边界帧恒携未结读数，不因是上行轮而隐去。

## 9. 两种投递时点

### 9.1 规则

| 时点 | 内容 |
|---|---|
| 用户回合步边界 | 仅排队用户消息 |
| 空闲交付轮轮首 | 子上行、结算报告、后台工具返回、timer |

用户新回合不夹带异步结果。交付轮内的后续步不继续插入异步结果。

报告首投一次：注入失败、条目未标 delivered 时可重试；已投递未签收的不重复投放，模型写明 `deferred` 也一样——推迟的代价是未签收轮数照计，不是第二次投递。

推迟的条仍在升级轨道上：每个消化轮计一个未签收轮，积满 `DA_MISS_LIMIT` 轮即升级；会话沉寂时由 §8.3 的周期终点支在 idle 退出前结账——账本、提醒、离容器、终局披露各一次。内容因此不会因推迟而无声消失：最后那一次终局披露把它原文投回会话，`subagent action:'status'` 的 `preview` 与账本同时留痕。

推迟与沉默的结果相同：两种情形都只计未签收轮、都不重投，区别只在机检读到的处置词（§8.2）。

### 9.2 空闲与竞态

空闲 = 无用户回合、无可消费用户输入、无模态阻塞。挂起窗先尝试用户输入，再开交付轮。

判定后到达的用户输入按 busy 入队，交付轮不中断，结束后优先处理。

### 9.3 回退与退出

!suspDriven 保留当前回退投递。退出清场的残余注入是防丢件兜底，不改变正常两时点规则。

已投递未销账的条在回退支与退出清场都不再注入、也不动容器：内容已在历史，重复投放不比留一条状态面可见的未结条更好。这两处之后都不存在系统轮——回退支本身没有消化轮，退出清场发生在会话结束之后（`finishSuspension` 的调用窗里 `_daSession` 已复位）。

清场与升级是两件事。清场只处置未投递条；已投递未销账条的账由升级的周期终点支（§8.3）在清场之前结掉——账本、提醒、终局披露各一次，条目随升级离容器。宿主直接调 `finishSuspension` 的路径（不经驱动）不带这一支，它只做清场。

## 10. 验证

验证池容量、同 scope、补位、取消、pending 单容器、digest 覆盖、升级、回退、timer、两时点、自动回合域文本和用户优先。使用假 carrier/runTurn/hooks，不靠真实等待。
