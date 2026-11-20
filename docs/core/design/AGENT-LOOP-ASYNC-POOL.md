# 后台异步池与消化（AGENT-LOOP-ASYNC-POOL）· 设计

> 需求 = `docs/core/requirements/AGENT-LOOP.md`。
> 相邻设计档：`AGENT-LOOP.md` 的 run/finally 骨架。对齐 = settle 单点、投递与销账分离。
> 勘察证据：已读挂起、分域池、评审实例、消化账和两时点章节。相关 = 容器、队列、唤醒与回退面。

## 1. 挂起与 digest

startSuspension 是 CLI、VSC、Desktop 共用驱动。宿主注入 carrier、runTurn、abortSignal 和呈现 hooks。

用户输入优先。池项 settle 后进入 pending，空闲时开启交付轮。

退出判据 = 池四域（子代理、advisor、后台 bash、后台 browser）、pending 单容器和运行中的会诊子调用皆空，且没有未 drain 的上行 ask。timer 不在退出判据内：它是挂起等待的唤醒源之一，到期且交付面返回真时开 timer 轮，轮后循环重入、池空即退出；会话退出后到期件由宿主开 timerTurn（§7）。

无挂起驱动的 headless、ACP、直连 runAgent 使用当前回退投递，不丢结果。

## 2. 用户排队输入

用户回合的步边界只消费排队用户消息。当前工具完成后再消费，不中断在飞工具。

队列与合并数值的唯一所有者是 core `queued.mjs`：

| 常量 | 当前值 | 语义 |
|---|---|---|
| `QUEUED_MAX_ITEMS` | 8 条 | 会话无挂起载体与挂起输入载体按端合计；第 9 条拒绝、提示、不回显，端侧保留文本。 |
| `MAX_MERGE_ITEMS` | 8 条 | 一次合并消费最多取 8 条连续普通文本。 |
| `MAX_MERGE_CHARS` | 2000 字符 | 上限作用于 `formatMergedMessages` 产生的完整编号注入串。 |

`planQueuedInput` 在双预算内规划连续普通文本；预算超限截当前批，余项下轮重新规划。单条原文超过 2000 字符时独立直发，不截断也不与邻条合并。斜杠命令逐条保序，不进入合并缓冲。

`takeQueuedBatchItem` 每次只消费计划首动作；批内任一条携 `images` 时退化为单条消费，保留附件元数据。多条无图合并取头条元数据并替换为编号注入文本。Ctrl+I 的中断注入与该通道不同。

历史分页不属于本队列常量面：TUI 首页/旧页数值由 `docs/cli/design/TUI.md`「队列与历史数值」承接，VSC/Desktop 使用 core `history-window.mjs` 的 200 条页大小。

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

投放门控（首投一次与它的唯一例外）住 §9.1，本节不复述。

### 8.2 账目

`[digest-ack #id] digested — …` 或 `[digest-ack #id] deferred — …`。机检只读标记、id 与处置词，不判断处理质量。

读词位置定死：该 id 之后最近的那个 `]`，取其后第一个词。行内含多个 id 时逐位判（id 词界 = 后随非数字），任一位命中即算此行对它表态；不是这两个词之一 ⇒ 与缺词同判（下一条：有标记与 id 却没有这两个词）。id 的扫描起点 = 本行首个 `[digest-ack`：标记之前出现的 id 不算表态，一律从标记位起扫。

- `digested` 才算覆盖：离容器并释放。
- `deferred` 不算覆盖：条留容器、计一个未签收轮，并记一次重投欠账——下一系统轮再投一次后清欠（§9.1 的例外）。投递账不复位。
- 有标记与 id、却没有这两个词（含整轮零痕迹）：计一个未签收轮，投递账不动。
- 同一 id 在一份输出里两词同场：按 `deferred` 判。机检读不到散文，两个相反信号只能取保守那一侧。

两条事实分住两个字段，互不顶替：`_daDelivered` 只说「这份内容已经在这段对话的历史里」；重投欠账 `_daRedeliver` 只说「下一次系统轮还要再投一次」。

把「还要再投一次」塞进 `_daDelivered`（收到 `deferred` 就复位它）会让按前者读的其余各处同时读错：`run-start.mjs` 的回退支与 `suspension.mjs` 的 `finishSuspension` idle 清场把它当未投递，投一次并让它离容器——绕过升级，账目面提前终结；`accountDigestRound` 的跳过条件也把它当未投递跳过，那一轮不计未签收轮。所以收到 `deferred` 之后投递账保持为真，欠账单列。

机械面的能力边界写在这里，免得下一位读者以为它抓得住意图：它只判标记、id 与处置词。模型把一次推迟写成 `digested`，机制看不到，也不会替它改判。

只有会话态的消化轮执行销账；用户、上行和 timer 轮不替代消化账。

### 8.3 升级

达到 DA_MISS_LIMIT 后，条目进入 _unsettledDigests，发可见提醒与事件，并通过原注入器做终局披露。

完整正文可通过当前报告落盘路径读取。披露失败时账本、提醒和 status 仍保留，其他条目继续处理。

### 8.4 可见性

status 展示 awaiting-digest、unaccounted、unsettled。宿主消化残余行使用同一计数与字典。

### 8.5 结束信号

provider 归一 finishReason。干净结束却缺停因时提醒并留痕；纯空白响应进入空响应重试，不静默成功。

### 8.6 自动回合域文本

消化轮是系统自开的回合，用户的请求不在场。域文本承载这一轮的射程：没人在等这份回复、只做整理、写完即收。它与账目要求行（§8.2）同轮注入，各说一件事——要求行说「怎么签收」，域文本说「本轮做什么」。

批准档决定文本凭什么叫人收手，两版文字只在这一点上不同：

- 手动档：工具面另有机械拒绝，文本可以直说本轮的禁止项由机制兜住。
- AUTO 档：审批全程放行，没有机制替文本兜底。文本照旧写禁止项，但把理由写成「限的是本轮目的，不是权限」——工具全通不等于这一轮该动文件。

域文本按批准档分两版（手动 ∥ AUTO），不按工作模式分版：tiny / normal / engineering 三档这一轮的整理清单逐字相同，没有只换一条子的模式变体。

整理清单只有两项——汇总已结报告、写决定点——并且不出现任何工具名。工程模式不装配 `task`（装配矩阵见 `docs/core/design/TOOLS.md` §1「装配」），而消化轮又明禁写文件：把清单项写成簿记口径，等于在同一句里一边禁止一边叫人记账；工具不在表内时，允许与禁止都只是空话，清单因此不点名任何工具。

注入点单点 = 起跑期一处，域文本以 transient 推入历史。AUTO 档只覆盖消化轮；上行唤醒轮与 timer 轮各有一版自己的文本。域文本一族（含 `UPSTREAM_TURN_DOMAIN` 与 `TIMER_TURN_DOMAIN`）住 `thincoder-core/agent/turn-domain-text.mjs`，由 `thincoder-core/agent/helpers.mjs` 再出口——导入面不变；timer 的到期出列语义住 §7，域文本不在那一节。AUTO 档暂不覆盖上行唤醒轮与 timer 轮——没有实测场景。

端壳的呈递 overlay 经 `turnDomainText` 组合注入，该组合点目前只覆盖手动档。AUTO 档注入核基座、不取组合串：组合串里嵌着手动档基座，其中「机检拒」在 AUTO 档是假话。

组合点 = `thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain(upstreamTurn, timerTurn)`：入参只有轮型，基座按轮型选一篇，模式不进这个选择——模式既已不分版，留一个模式入参就是留一份不存在的差异。

两入参必填、由唯一调用点给出，不给缺省：缺省会静默落到 digest 基座，错处要到域文本内容不对时才显形（同一口径 = 本仓 `toOpenAISchema` 的 `mode`，见 `docs/core/design/TOOLS.md` §1）。

唯一调用点 = `thincoder-vscode/src/agent/setup.mjs` 在 prepareRun 之前写 `opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)`；端 overlay 拼在基座收尾 `]` 之前，各轮恒在场。

## 9. 两种投递时点

### 9.1 规则

| 时点 | 内容 |
|---|---|
| 用户回合步边界 | 仅排队用户消息 |
| 空闲交付轮轮首 | 子上行、结算报告、后台工具返回、timer |

用户新回合不夹带异步结果。交付轮内的后续步不继续插入异步结果。

报告首投一次：注入失败、条目未标 delivered 时可重试；已投递未签收的不重复投放。唯一例外 = 模型显式写了 `deferred`（§8.2）——该条记一次重投欠账，下一系统轮再投一次；投成即清欠，注入失败则欠账留着、再下一系统轮重试。

这个例外有界：该条在每个消化轮仍计一个未签收轮（计数的是一次消化轮见账，不是一次重投），积满 `DA_MISS_LIMIT` 轮即升级（§8.3），条目离容器，此后不再投。未兑现的欠账随离容器失效。

它与退场的无界重投回路不是一回事：触发物是模型明说的「没处理」，不是沉默；沉默的条照旧零重投。终点是升级，不是一个永远回头的回路。

### 9.2 空闲与竞态

空闲 = 无用户回合、无可消费用户输入、无模态阻塞。挂起窗先尝试用户输入，再开交付轮。

判定后到达的用户输入按 busy 入队，交付轮不中断，结束后优先处理。

### 9.3 回退与退出

!suspDriven 保留当前回退投递。退出清场的残余注入是防丢件兜底，不改变正常两时点规则。

已投递未销账的条（含欠账未清的）在回退支与退出清场都不再注入、也不动容器：内容已在历史，重复投放不比留一条状态面可见的未结条更好。这两处之后都不存在系统轮——回退支本身没有消化轮（§9.1 的例外无处兑现），退出清场发生在会话结束之后（`finishSuspension` 的调用窗里 `_daSession` 已复位）——所以欠账在这里不兑现，不与「下一系统轮重投一次」相违。

## 10. 验证

验证池容量、同 scope、补位、取消、pending 单容器、digest 覆盖、升级、回退、timer、两时点、自动回合域文本和用户优先。使用假 carrier/runTurn/hooks，不靠真实等待。
