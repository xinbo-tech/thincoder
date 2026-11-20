# 2026-11-20 · env-reminder-turn-trigger
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 17:09 提出「应该评估一下这个环境轮投递的时机，反正这个时机肯定是错的」，17:12 说「开」授权建批。
> 台账 = #2593（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 0dc9a42b4e1fc5c3e9d6b66fa0a0b7c7bd65e3e5
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 现象（实测，本会话 slot 66）

2026-11-20 17:07–17:12 之间，本会话连续收到**六条**只有六行 `[System reminder: ...]`、没有任何用户输入的回合。每条的提醒块固定为：env 行 · 邻居实例行 · OS/工作目录行 · 项目状态行 · **`current time`** 行 · AUTO 模式行。

其中 `current time` 一行**始终是 `2026-11-20 17:12:21`**，跨越数分钟的多次工具调用与多轮回复不变。同块其余各行则随实际状态变化（项目状态行在两次读数之间由 `phase: initial-dev` 变为 `workspace`），**只有时间不走**。

同一形状在隔壁会话（slot 67，cli pid=20676）表现为：开系统轮后无事可做，只能反复查 `subagent status`，连查四十余次。

### 需求

**环境轮提醒不得成为回合的起因。** 回合只能由事件打开：用户输入、一条已结算的异步结果、timer 到期、撞帽续跑。没有事件就没有回合；若某机制确需开空回合，该回合必须带一句域文本说明「本轮为什么醒」。

### 已查到的机制坐标（父代理实读，按符号名定位）

- `thincoder-cli/src/tui/suspension-drive.mjs` 的 `driveTurn` 内：`runAgentTurn(ctx, "", { autoTurn: true, upstreamTurn: upstream, skipSession: true })`——**以空串开系统轮**。
- 同档 `digestTurn` 分流行：`if (opts.autoTurn === true && opts.timerTurn !== true) return digestTurn(...)`——空串轮的归宿是消化轮。
- `thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 调用；同档注释写明「run 入口无条件写一次，无域文本写空值」。
- `thincoder-core/agent/setup.mjs` 的 `setInject(agent, "time", ...)`；同档注释原文为 `Time grounding for EVERY agent depth AND every resume, written last into A 段 time 格: the slot is overwritten each run`。**现场读数是它没有被覆写**。
- 其余开 `autoTurn` 轮的通路仅两族：`thincoder-core/agent/suspension.mjs` 的 `runTurn("", { autoTurn: true, upstreamTurn: upstream })` 与 `runTurn("", { autoTurn: true, timerTurn: true })`，另有 `thincoder-cli/src/tui/timer-watch.mjs` 的 `openTurn` 同源。本现象既无上行、也无 timer。

### 待裁的三条路（供设计席取舍，不在此定）

1. **空轮不开**：suspend 驱动只在真有已结算结果时才开轮，改为事件驱动。
2. **开但必须交代**：允许开空轮，但域文本不得为空，必须写明触发源。
3. **只修观测面**：让 `current time` 与提醒块真实每轮重建，不碰开轮条件。

### 勘察记录

- 库内 = 已查：`AUTO mode is active|本目录另有` → `helpers.mjs` 的 `AUTO_REMINDER` 常量与 `setup-reminders.mjs` 的 `pushPeerReminder`；`autoTurn` 全仓 → 开轮通路仅 `suspension-drive` ∥ `suspension.mjs` ∥ `timer-watch` 三族；`current time is` → `setup.mjs` 的 `setInject(agent,"time",...)` 与 `thincoder-server/src/agent/chat-env.mjs` 的 `ENV_LINE_PREFIX` 两处生成；`beginRun(` → `run-start.mjs` 定义、`agent.mjs` 的 `runAgent` 唯一调用；`pendingInject|isDigestRound|DA_MISS_LIMIT` → `digest-account.mjs` ∥ `run-start.mjs` 的 `deliverSettledAsync` 投递门控「首投仅系统轮」。
- 库外 = B 类：改动面 = `thincoder-cli/src/tui/suspension-drive.mjs`、`thincoder-core/agent/run-start.mjs`、`thincoder-core/agent/setup.mjs`、`thincoder-core/agent/digest-account.mjs`；外部断言 = 零。

### 未核实

触发空轮的确切调用链只查到 `suspension-drive.mjs` 的 `driveTurn` 一处以空串开轮，**是谁在何时调用 `driveTurn` 未逐层读完**。此项交给设计席勘察。

- **已定决定**：环境轮提醒不得作为回合起因；回合只能由事件打开 · 用户原话：「应该评估一下这个环境轮投递的时机，反正这个时机肯定是错的」 · 时间：2026-11-20 17:09
- **已定决定**：本批开工 · 用户原话：「开」 · 时间：2026-11-20 17:12

### 2026-11-20 17:18 · 上抛项裁决与修正轮范围

设计席在 §2 上抛「残链未定位」，倾向把事件闸装在 `suspension.mjs` 的步 2。

**否决该倾向，取补读后落闸。** 理由：设计席自己的勘察已排除 `suspension.mjs` 的步 1、步 2、步 4b 三条开轮通路（步 1 需用户输入 · 步 2 需容器非空或 ask · 步 4b 需 timer 交付真），却提议把闸装在其中之一的步 2。装在自己已证明不是元凶的路径上，空回合照旧，白开一批。

**修正轮范围（三件事，逐条）**

1. 补读三处未读面并给出各自读数：`thincoder-cli/src/tui/timer-watch.mjs` 的 `openTurn`、前台空闲闩面、`thincoder-cli/src/tui/agent-turn.mjs` 环内三支 `continue`。
2. 事件闸装在真正开轮的那一处。若三处也全部排除、仍找不到元凶，则退回「空轮不开」的方案，并在 §2 明写「闸未落到元凶上」，不得把已排除的路径当落点。
3. §2 第 ③ 条（域文本必填 + `logEvent`）照做。它不依赖元凶位置，且那条 log 会把触发源写进日志，等于给残链装了探测器。

**本轮不做**：不改 §1 的已有裁定；不起评审；不动提示词。

**现场补证（父代理实时读数，供设计席与实施席对照）**

本会话在 2026-11-20 17:07–17:17 之间多个只带六行提醒、没有用户输入的回合里，`current time` 读数依次为 `17:07:41` → `17:10:26` → `17:10:26` → `17:12:21` → `17:12:21` → `17:12:21`，随后一轮为 `17:17:30`。

如实读法（不夸大）：**同一读数的提醒块会连续复用**，跨过其间真实的工具调用与写盘；同时存在重新构建的轮次（`17:17:30` 那一轮）。所以不是「时钟永久冻死」，而是**部分回合沿用了旧装配的提醒块**。

同一时段内「项目状态」行由 `phase: initial-dev` 变为 `workspace`——会随实际状态变化的行为变了，时间格在复用的那些块里没有变。

- **已定决定**：残链必须补读到位再落闸，不许把闸装在自己已排除的通路上 · 用户原话：「开工」 · 时间：2026-11-20 17:17

### 2026-11-20 17:18 · 现场补证：in-flight 消息正文丢失（并更正此前判定）

本会话连续三轮收到同一形状的提醒：

> `[System reminder: auto-turn — a running subagent sent you an in-flight message (shown below). No user message is waiting.]`

而「shown below」之后**没有任何正文**。`subagent observe` 的读数显示 `eng-designer#13` 第 9 转、`recentTurns` 中确有 `notify_parent` 调用——**子代理确实发过消息，正文没有到达父侧**。

**更正此前判定**：父代理早前对隔壁会话（slot 67）记录的「上抛的 `notify_parent` 正文持续未送达，只投递外壳」判为「部分证伪」。现更正为**成立**——至少 in-flight 消息这一族，提醒外壳到达、载荷不到。当时我只凭一条完整报告正文（评审 #11）就否定整族，是把「有一例成功」当成了「该族都成功」。

**对 #2593 的意义**：这条与「空回合」同族——外壳送达、载荷缺失。设计席须在 §2 判断二者是否同一根因：

- 若同一根因（提醒块与载荷分离装配），本批一并覆盖，验收面同时盯「无事件不开轮」与「有载荷必见正文」。
- 若不同根因，写成两条独立缺陷，并在 §2 标明第二条的落点与归属，不得只写一条了事。

### 2026-11-20 17:31 · 评审 #14 裁决与修正轮范围

评审 #14 未通过，3🔴 / 6🟡 / 2🔵，未签发令牌。**11 条全部采纳**，父代理复核过其中点名的五处坐标，全部成立。逐条要点：

1. 🔴 开轮源闭集补成五种，含上行 ask，与 §2 已有的 `|| upstream` 对齐。设计档写「只有四种」、§2 留着 `|| upstream`，两处必须同口径。
2. 🔴 先读 `test/RTM.md` 再重判集成 delta。特别核 `test/integration/digest-empty-round.test.mjs`（`CLI 18`）的业务可观察断言是否随本改动而变——该档上一批刚改过，断言面本来就是可判的，「断言不了」这个理由不成立。
3. 🔴 空 overlay 分支须点名会传空串的生产分支，或降为防御并写明不可达。二者选一，不许留悬空分支。
4. 🔴 「不能静态 import」的理由驳回：`thincoder-core/agent/suspension.mjs` 已在静态 import `../agent-tools/async-settle.mjs`，同为核层，不存在端壳闭包风险。若仍有回避理由，给可核证的新理由，否则改静态 import。
5. 🟡–11. 🔵 按评审原文逐条落。

**本轮不做**：不改 §1 已有裁定；不起评审；不动提示词；不并 `thincoder-server` 面（用户未裁，见上抛 (b)）。

- **已定决定**：修正轮开工，按评审 #14 十一条逐条落 · 用户原话：「开工」 · 时间：2026-11-20 17:31

### 2026-11-20 17:35 · 需求侧补齐与两条知会的处置

设计席上抛「需求档缺这两条」。需求档是主 agent 的笔，已由父代理写入 `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」，新增三条：

- 「**没有事件就没有回合**：回合只能由五种起因发起——用户输入、一条尚未投递的已结算结果、上行 ask、到期且交付面返回真的 timer、撞帽续跑。五种都不成立时不得开轮。」
- 「**同一条结果只开一次轮**：一条已结算结果投递进模型上下文之后，不得再凭它独立开启回合。」
- 「**轮首说明不得为空**：每一轮都要能回答「这一轮为什么开始」；答不出即说明该轮没有起因，不得开出。」

第二条是本批的关键判据：它把「投递过就算数」写成需求，避免下次又把容器长度当成待办。

**知会一的处置**：需求侧已补，设计席不必回改。

**知会二（VSC 侧旧注释与被否理由同形）**：该注释逐字重复了评审 #4 驳回的那条回避理由。它所在的文件不在本批改动面内，改它要越出本批边界。**不自行立账，报给用户裁**是否记一条 tech todo 归属下一批。

### 2026-11-20 17:42 · 评审 #16 裁决与第三轮范围

评审 #16 未通过：1🔴 / 3🟡 / 2🔵。前轮 11 条中 9 条已消，剩 2 条未消加 4 条新增。父代理裁决如下，六条全部采纳。

- **#2 🔴**：`test/RTM.md` 已读、`CLI 18-1` ∥ `18-2` 已逐条核过，代码侧也核过（两例确由 `runAgent(agent, "", {}, { autoTurn: true })` 直驱并直接调 `finishSuspension`）。设计席认可需要改；「新增：无」缺理由，进修正轮补。
- **#5 🟡**：量法已对，但把 352 ∥ 216 写进记录，违 `CODE-TIER.md` §2.2「行数不写进过程记录」。点数复核结论是均在设计时线内、无越线——**错的只是把读数抄了进去**，删读数、留结论。
- **#12 🟡**：`suspension.mjs` 档头与状态机行表仍陈述旧判据，与落码后的代码同档互相矛盾。**这条是父代理上一轮漏的**：只盯两处代码调用点，没看同文件里两段文字也在陈述同一判据。判据改了，说这话的注释不改，等于同档留两句相反的话。
- **#13 🟡**：需求档 §4.3 承诺「达到上限即升级」，而改后未签收轮只在真实事件带出的消化轮上累积，设计把代价写进了 §2、需求档没承。**处置方向：给升级机制另找一个不依赖「自开轮」的触发器，保住原承诺。** 若本批改动面内找不到，如实上抛，不许默默把承诺降级——升级存在的理由就是「内容不丢」，靠「有人碰巧触发一轮」才算数等于把保底交给运气。
- **#14 🔵**：消费点表列了两处门，实际 `agent-turn.mjs` 有四个调用点，补全。
- **#15 🔵**：`hasUndeliveredEntry` 照字面落会抛，违同档「载体零预设」不变量，补防卫。

**父代理另裁一条**：评审的 #3 判「空 overlay 分支无生产场景」，父代理判 **Not an issue**。设计已把它改成「防御面 + 三个生产来源点名」，守的是需求档 §2.3「轮首说明不得为空」在核侧的落点；伴生物齐全（有先例的日志事件、已有文案、无跨端分歧、有验收行）。防御分支写明了不可达来源，不属悬空分支。

**本轮不做**：不并 `thincoder-server` 面；不动提示词；不起评审。

- **已定决定**：第三轮修正开工，六条逐条落；#13 按「另找触发器、保住承诺」走 · 用户原话：「开工」 · 时间：2026-11-20 17:42

### 2026-11-20 17:43 · 用户补一条判据

- **已定决定**：开轮与投递只认「有东西可投」这一件事；环境基础信息（六行提醒）不构成投递物，本身不得作为回合起因，也不得被读成「本轮有输入」 · 用户原话：「我个人觉得应该判断一下，有东西投就投，没东西就别投了。环境基础信息不算。」 · 时间：2026-11-20 17:43

**这条落到需求档与设计的三处**：

1. `docs/core/requirements/AGENT-LOOP.md` §2.3 增一条：环境基础信息不是投递物。
2. 设计档把「投递物」的定义写实：已结算异步结果、上行 ask、用户输入、到期的 timer、撞帽续跑；**提醒块不在其列**。
3. 判据面不得把「有提醒」读成「有输入」。现行形状是一轮只有六行提醒而模型以为有报告（本档 §1 17:18 段已记 15 次），改后这种轮不得开出。

### 2026-11-20 17:46 · #17 三条上抛处置

1. **`CLI 18-3` 新增：接受。** 评审 #2 的实质要求是「『新增：无』要给理由」，设计席给的理由可判——新机制落在 `startSuspension` 收尾，不经 `runAgent` / `finishSuspension` 直调，现有 `18-1` ∥ `18-2` 两行测不到。有可判理由的新增不需另开批；删掉它反而让机制 5 无验收载体。
2. **`thincoder-server` 的 `hasPendingDelivery`：不并本批，维持原裁。** 是否立台账行由用户定，父代理倾向立一条归下一批——它与核面同账务语义、同恒真缺陷，但端不同、验证方式不同。
3. **VSC 侧旧注释：本轮不扩面。** 父代理倾向「实施轮顺手订正」，但那要把 `thincoder-vscode/src/extension/suspension.mjs` 写进机读清单、扩宽本批改动面；未得用户点头前不自行扩。该注释重复的是评审 #4 已驳回的回避理由，属退役表述残留。

### 2026-11-20 17:49 · 评审 #18 裁决

前轮十五条已全消。本轮新增七条，裁决如下。

- **#16 🔴 采纳。** 已核实 §2「受影响文件（机读清单）」确为四行（`suspension.mjs` ∥ `run-start.mjs` ∥ `digest-account.mjs` ∥ 批旁单测），而同节集成 delta 点名 `test/integration/digest-empty-round.test.mjs` 与 `test/rtm/loop.md`——两处对不上。进修正轮补两行。
- **#17 🟡 采纳。** `test/rtm/loop.md` 故事 18 的目的行仍写「积到上限即升级」，与新增的 `18-3` 空闲退出升级相抵。进修正轮改目的行。
- **#18 🟡 由父代理直接修掉。** 评审判得准：这是需求档缺承，不是设计错。`docs/core/requirements/AGENT-LOOP.md` §4.3 原文只有「累积达到当前上限」一个时机；现改为「升级有两个触发时机，取先到者：累积达到当前上限，或会话退出悬挂态时仍有未签收条目」。设计席 §8.3 的两触发器自此有需求侧依据。
- **#19 🟡 采纳。** 空闲提醒文案缺逐字文本与判别性断言。进修正轮补。
- **#20 🟡 采纳。** 设计档 §8.3 的「中止按 §4.4 清账」是悬空指针，本档 `## 4. 统一 settle` 无 §4.4，中止面在 `## 6. 中止丢弃`。进修正轮改指针。
- **#21 🔵 采纳。** `{ turn }` 取值退化（`agent._turnSeq = 0` 在 `pushTurnDomainText` 上一行执行）。进修正轮改读数。
- **#22 🔵 采纳。** `suspension.mjs` 档头的「pending 空」一句漏在本轮扫除之外，与判据改动后不一致。进修正轮补。

**父代理自省**：第 18 条是**我的漏**——上一轮裁「另找触发器、保住承诺」时，只把方向交给了设计席，没同步改需求档。设计要求与需求承诺对齐，两边都是我的账。

### 2026-11-20 17:50 · 批级授权

- **自动推进**：已授权 · 范围 = 本批 #2593 剩余全部步骤（第四轮修正 → 评审 → 必要再修 → 实施 → 收口结算），中途不再逐步请开工词 · 起算 2026-11-20 17:50 · 用户原话：「开工，自动跑完。」
- **已定决定**：本批自本轮起重置为批级推进，用户不再逐步发话；遇 🔴 不可修、需改变产品承诺或超出本批范围时仍停下上报 · 用户原话：「开工，自动跑完。」 · 时间：2026-11-20 17:50

**推进顺序**：修正轮落评审 #18 的六条 → 第四轮评审 → 通过则拿令牌派实施 → 核交付 → 写 §6 → 收口结清 `#2593` → 消耗令牌。

### 2026-11-20 17:45 · 评审 #20 通过

评审 #20：🔴 0 · 🟡 4 · 🔵 2，令牌已签发。前轮六条全部消解。

四条 🟡 按既定口径处置——**实施先行，逐条在收口面给说法**，不回改设计字节、不另开评审轮：

- **#1 🟡 升级单件调用点自相矛盾**（「两支共用」⟷「调用点只有一处」）：实施面按「抽出 `escalateUndigested`、两处调用」落。父代理交付核验的判据是「两支四步顺序与提醒措辞逐字不变」，`CLI 18-1` ∥ `18-2` 就是这条判据的现成载体。
- **#2 🟡 `CLI 18-3` 的「正文出现 2 次」在现有夹具取不到**：实施面以「断言与实际一致」为准。宁可改成 1 次，**也不许为了凑断言造一次假首投**。
- **#3 🟡 档位结论漏一档**（批旁单测档与函数档位）：父代理量过四档整档行数 353 ∥ 254 ∥ 216 ∥ 245，均在设计时线内；收口面补这两句说法。
- **#4 🟡 非数组容器防卫无验收**：实施面在批旁单测补一行。

两条 🔵（验收读数「上表四条」实为六行 · §1 模板占位）在收口面一并清掉。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 本批条目（覆盖）

- 台账 #2593 · 板块 core · 触发 归批 · 任务书 = 本档。
- 覆盖需求（§1「需求」节原文）：**环境轮提醒不得成为回合的起因。** 回合只能由事件打开：用户输入、一条已结算的异步结果、timer 到期、撞帽续跑；没有事件就没有回合；确需开空回合时，该回合必须带一句域文本说明「本轮为什么醒」。
- 第五条起因 `ask` 不在上面这句原文里，它来自现行代码与需求档：核 `suspension.mjs` 步 2 的 `|| upstream` 与 `thincoder-core/agent-tools/parent-channel.mjs` 的 `upstreamWaiting` 已把「运行中子代理在等回复」当开轮源，需求档 `docs/core/requirements/AGENT-LOOP.md` §5「上行通道」同向。闭集补全为五个，不是给需求加事，是把已在跑的一源写进闭集。
- **本轮的判据源（用户原话）**：「我个人觉得应该判断一下，有东西投就投，没东西就别投了。环境基础信息不算。」需求档已由主 agent 落成 `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」的一条：「**提醒不构成投递物**：轮首的环境基础信息（会话归属、邻居实例、系统与工作目录、项目状态、当前时间、审批模式）是每轮伴随的说明，不是投递物。它本身不得作为开轮理由，也不得被读成「本轮有输入」。」本席按这一条读，不另立措辞。**提醒块照旧搭在每个合法轮上**（`context-push.mjs` 的唤醒闸不动）；本批改的是「没有合法起因就不开轮」，不是「把提醒拿掉」。

### 勘察记录（承接 §1「未核实」项）

- `driveTurn` 的调用方只有一处：`thincoder-cli/src/tui/suspension-drive.mjs` 的 `suspensionSession` 装配面 `runTurn: (item, opts = {}) => driveTurn(ctx, item, opts)`，经核 `startSuspension` 的 `ctx.runTurn` 进入。核内 `thincoder-core/agent/suspension.mjs` 开轮共三处：步骤 2 的 `runTurn("", { autoTurn: true, upstreamTurn: upstream })`、步骤 4b 的 `runTurn("", { autoTurn: true, timerTurn: true })`、步骤 1 的用户轮 `runTurn(item)`。
- 步骤 2 的开轮判据原文 = `if ((carrier._pendingAsyncResults?.length ?? 0) > 0 || upstream) {`——**容器非空**，不是「有未投递条目」。同一容器的投递门控在 `thincoder-core/agent/run-start.mjs` 的 `deliverSettledAsync`：会话态（`_daSession === true`）下已投递条**留容器**（`e._daDelivered = true`，注释原文「注入后**留容器**（不 splice）」），所以「容器非空」与「有内容要投递」不是同一件事。
- 域文本随轮写入点 = `run-start.mjs` 的 `pushTurnDomainText`，形态原文 `let text = null; if (autoTurn || upstreamTurn) { ... text = turnDomainText ?? domainBase }` 再 `setInject(agent, "turn-domain", text)`：端 overlay 传空串时 `??` 不兜，空串原样落到 A 段域文本格。
- 观测面坐标：`thincoder-core/agent/setup.mjs` 的 `setInject(agent, "time", ...)`（原文 `the slot is overwritten each run`）只在 `prepareRun` 内执行；请求装配单点 = `thincoder-core/context-push.mjs` 的 `assembleRequestMessages`，A 段各格 + B 段 `_pendingInject` 逐请求拼在尾部。§1 实测「`current time` 冻结而其余行随状态变化」= 该请求块被重复装配，而 `time` 格没有经过新 run 的覆写。

### 设计档落点

- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` 四处，全在该档，是唯一权威落点，不另开新档：§1「挂起与 digest」补投递物定义、开轮源闭集与事件闸（`shouldDeliverEntry` 同源判据、容器残留不构成事件、载体零预设、本节不改投递时点与销账）；§8.3「升级」补第二个触发器（账务周期终点）；§8.6「自动回合域文本」补「域文本不得为空」；§9.3「回退与退出」写明清场与升级的分界。

### 机制设计

1. **开轮源闭集（五个）+ 投递物定义**：回合的起因只有五种——用户输入；一条尚未投递的已结算异步结果；运行中的子代理发来上行消息并在等回复（ask）；timer 到期且交付面返回真；撞帽续跑。五者之外任何条件都不得开轮。该闭集写进设计档 `AGENT-LOOP-ASYNC-POOL.md §1`，核驱动与端壳驱动同守（与步 2 的 `|| upstream` 同口径）。

   **投递物 = 这一轮真正带给模型的东西，只有五种：未投递的已结算结果、上行 ask、用户输入、到期且交付面返回真的 timer、撞帽续跑。** 轮首的环境基础信息块（会话归属、邻居实例、系统与工作目录、项目状态、当前时间、审批模式）不在其列——它是每轮伴随的说明，搭在每个合法轮上，既不构成起因，也不等于「本轮有输入」。这条界写进设计档 §1 的定义处，是闭集与界的同一处真身：闭集说「谁能开轮」，投递物定义说「什么不算」。不加第六种起因。
2. **事件闸（核 `suspension.mjs`）**：判据由「容器非空」改为「存在一条 `_daDelivered !== true` 的条」。事实同源 = `thincoder-core/agent/digest-account.mjs` 的 `shouldDeliverEntry`（原文 `return entry?._daDelivered !== true`），**静态 import 这一个导出**——评审 #14 第 4 条成立：`suspension.mjs` 已静态 import `../agent-tools/async-settle.mjs`，同为核层；本席先前那条「端壳闭包」回避理由撤回。落成档内同步函数 `hasUndeliveredEntry(carrier)`：`const pending = carrier?._pendingAsyncResults; if (!Array.isArray(pending)) return false; return pending.some((e) => shouldDeliverEntry(e, true))`——两处判据都调它，不在调用点展开。开轮要问的正是「系统轮有没有东西要投」，故 `autoTurn` 传真。容器不是数组时按空集读，与同档「载体零预设（空字段一律 `?.` 读）」是同一条不变量：照字面写 `[...pending]`，`pending` 为 `undefined` 时抛 `TypeError`，把「没有容器」变成「会话崩」；而零预设要的是「没有容器 ⇒ 没有可投的条」。

   同一判据出现两处，一起改：`poolLive` 的 `|| (carrier?._pendingAsyncResults?.length ?? 0) > 0`（退出判据兼会话入口）与步 2 的 `if ((carrier._pendingAsyncResults?.length ?? 0) > 0 || upstream) {`（开轮判据）。只改一处会留一半：步 2 收真而 `poolLive` 仍真，会话转进步 4 死等一个永不发生的 settle。已投递未销账的条只剩账务意义，由 §8 的销账面消费。
3. **域文本必填**：自动轮的域文本不得为空。这一支是**防御面，不是现行通路**——三个生产来源都不传空串：`thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 恒返回「基座 + overlay」非空串；`thincoder-vscode/src/extension/panel-turn-loop.mjs` 写回 `turnDomainText: null`；CLI 与桌面不供该键（核缺省 `null` 走基座）。核侧仍收空串/纯空白 ⇒ 取同轮型基座（`AUTO_TURN_DIGEST_DOMAIN` ∥ `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN`），并落 `logEvent("ev:turn-domain-empty-overlay", { turnType })`——事件族前缀照 `ev:unsettled` 先例（`LOGGING.md` §2 异步诊断族）；字段 `turnType` 取 `"digest"` ∥ `"upstream"` ∥ `"timer"`，答的是「哪一族基座替换了空 overlay」。轮序号当不了这个字段：`run-start.mjs` 的 `resetRunBookkeeping` 在 `pushTurnDomainText` 上一行复位 `agent._turnSeq = 0`，落点处恒为 0，读不出差异。替换被记录，不是静默默认；业务结果（本轮域文本非空、说清触发源）不变。
4. **空回合不得存在**：不变量一句话——写不出触发源的回合就是不该开的回合（设计档 `AGENT-LOOP-ASYNC-POOL.md §1`）。本批落的是「空轮不开」形，闸收在核 `suspension.mjs` 的两处判据上。两端如实分写：**已修的一侧** = 投递后条留容器是既定形（`deliverSettledAsync` 注入后不 splice），「容器非空」因此恒真，会话每轮开一个没有新历史的消化轮——这就是本批落闸的开轮源；**未定位的一侧** = §1「现场补证」里 `current time` 读数不变的回合，读数不变说明该请求没经过新 run 的 `setInject(agent, "time", …)` 覆写，而哪一个请求能在不起新 run 时发出，本席未定位；本批不声称修掉它，也不在未读据处改代码（§1 裁决第 2 条的「闸未落到元凶上」按此读：闸落在一个已证实的无事件开轮源上，不是落在被排除的通路上）。
5. **升级的第二个触发器（账务周期终点，评审 #16 第 13 条）**：升级的两个触发器取先到者——满 `DA_MISS_LIMIT` 个未签收轮；会话 idle 退出前仍有 `_daDelivered === true` 的未销账条。第二支与满上限支共用同一套四步（账本 → 提醒 → 离容器 → 终局披露），落点 = `thincoder-core/agent/digest-account.mjs` 的 `escalateUndigested(carrier, reason)`；调用点只有一处 = `suspension.mjs` 的 `startSuspension` 收尾、`finishSuspension` 之前，中止径不调（中止按设计档 `## 6. 中止丢弃` 清账）。它不开任何回合：四步都是机械动作，不需要模型轮——这正是它能保住「达到上限即升级」而不借自开轮的原因。

   提醒行由 `unsettledReminder(n, ids, reason)` 生成，`reason` 必填、不给缺省——缺省会静默借用另一支措辞，把「会话沉寂」说成「满 4 轮」。两支只在起因那一句不同，其余逐字相同；原文落在设计档 `AGENT-LOOP-ASYNC-POOL.md` §8.3 的引文块，判别断言成对：`limit` 支含 `after 4 digest rounds`（`CLI 18-1` 照旧断言这一句），`idle` 支含 `before this session went idle` 且不含前者。只断言「出现一条 UNSETTLED 提醒」两支都过，所以两句必须同场。



### 现场读数（本席会话同形复现）

本席会话**每两次工具调用之间**各收到一条这样的回合，形如只有一行 `[System reminder: current time is 2026-11-20 17:17:58 (local; timezone Asia/Hong_Kong)].` 的回合；修正轮里连续多个这样的回合，该读数逐字不变，而其间有真实工具调用与多次写盘。

据此成立两条事实：

① 该块是请求装配面（`context-push.mjs` 的 `assembleRequestMessages`）逐请求拼在尾部的 A 段，不是回合内容。
② `time` 格只在 `prepareRun` 里被覆写：读数不变的那些回合没有经过一次新的 run 起跑。§1「现场补证」另读到读数会变的回合（`17:17:30`），两种并存，读法 = 部分回合沿用了旧装配的提醒块。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/suspension.mjs | — |
| thincoder-core/agent/run-start.mjs | — |
| thincoder-core/agent/digest-account.mjs | — |
| docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs | — |
| test/integration/digest-empty-round.test.mjs | — |
| test/rtm/loop.md | — |
```

改动面六档：三档源码 + 集成用例档 + 批旁单测档 + `test/rtm/loop.md`（文档面，不进行数线）。计线四档（三档源码 + 集成用例档）均在设计时线（500）以内：量法 = `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`，逐档读盘上文件传入；读数不抄进过程记录（`docs/core/standards/CODE-TIER.md` §2.2）。结论 = 不拆，无收口线越线项。`suspension-drive.mjs` 只保留只读计数（见「读面不改」段），不入改动面。

### 验收对照（需求点 → 判据 → 判者）

| 需求点（本档 §1「需求」） | 验收判据 | 判者 |
|---|---|---|
| 回合只由事件打开 | 容器内有效条目全为已投递（`_daDelivered === true`）且无 ask 时，直驱 `startSuspension` 一步：`runTurn` 调用 0 次，会话按 idle 自然退出 | 批旁单测 |
| 没有事件就没有回合 | 反向：容器留一条未投递条目 ⇒ `runTurn` 收 `("", { autoTurn: true })` 恰一次；`upstreamWaiting` 为真 ⇒ 收 `("", { autoTurn: true, upstreamTurn: true })` | 批旁单测 |
| 确需开空回合时必须交代触发源 | `pushTurnDomainText` 收空串或纯空白 overlay ⇒ A 段 `turn-domain` 格非空且等于该轮型核基座，并落 `ev:turn-domain-empty-overlay`（字段 `turnType`，取本轮轮型）；收正常 overlay ⇒ 原样落格 | 批旁单测 |
| 提醒到达不得被读成有输入 | 反向对照：容器无未投递条、无 ask、无 timer 到期时，`runTurn` 调用 0 次——判据只读容器与 ask，不读「上一轮提醒块在不在」（提醒块照旧搭在每个合法轮上）。判的是「零调用」，不是「提醒不在」 | 批旁单测 |
| 沉寂时账务仍要结清 | 会话 idle 退出前：容器内一条 `_daDelivered === true` 且未销账的条 ⇒ 升级四步各一次（账本 1 条、提醒 1 条、条离容器、正文出现 2 次 = 首投 + 终局披露），全程 `runTurn` 调用 0 次；提醒措辞含 `before this session went idle` 且不含 `after 4 digest rounds`，配对侧 = 满上限支提醒含 `after 4 digest rounds` 且不含前者（两句同场，防两支互换措辞也绿）；另一对照侧 = 容器只余未投递条时该支零动作（防「恒不工作的升级」也绿） | 批旁单测、集成 `CLI 18-3` |
| 规则可读可判 | `AGENT-LOOP-ASYNC-POOL.md §1`「开轮的起因是一个事件」段与「投递物」段、`§8.3`「升级」段、`§8.6`「域文本不得为空」段：读者能说出五种起因（含 ask）与「提醒块不是投递物」，并说出「已投递未销账条不构成开轮理由」「开轮与退出读同一处判据」「升级取满上限与会话沉寂两者先到者」 | 设计评审席 |

批旁单测档 = `docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs`。

### 关键决策

1. 取 §1「待裁三条路」的第 1 + 2 条（事件驱动 ‖ 域文本必填），不取第 3 条。
   理由：现场读数证明提醒块本就逐请求重组、`time` 格是 run 级事实。修观测面只会让块更勤地重建，仍允许无事件的回合。
2. 事件判据与投递门控同源（`digest-account.mjs` 的 `shouldDeliverEntry`），不新造第二个谓词。
   理由：本批的构造性缺陷正是「容器非空」与「有内容要投递」两处判据分家。
3. 空 overlay 回落基座并记日志，不抛错。
   理由：域文本是提示面不是业务门。回落后的业务结果（本轮域文本非空、说明触发源）与原意相同，抛错会掐掉一个已由真实事件开启的回合。
4. 不动 `thincoder-core/agent/setup.mjs`：`time` 格的每 run 覆写已是正确形态——`setInject(agent, "time", …)` 在 `prepareRun` 内、无 `resume` 门。缺陷不在它。

### 集成 delta（对 `test/RTM.md`）

已读 `test/RTM.md` 与其分册 `test/rtm/loop.md`（故事 `CLI 18` = 「一条后台报告只投递一次，到期升级」，用例 18-1 ∥ 18-2 住 `test/integration/digest-empty-round.test.mjs`）。

- 改写：无。删除：无。新增：`CLI 18-3`。
- 新增理由：本批多了一条用户可见行为——会话 idle 退出前对已投递未销账条的升级（机制 5）。它落在 `startSuspension` 收尾，不经 `runAgent` 直驱、也不经 `finishSuspension` 直调，故事 18 现有两行都测不到；不补这一行，这条保底没有集成面。用例标题 = 「CLI 18-3 会话空闲退出时未签收报告照旧升级：不开回合、正文再出现一次」，住 `test/integration/digest-empty-round.test.mjs`；`test/rtm/loop.md` 的故事 18 节注由「两态」改「三态（行序）= 18-1 正常 · 18-2 边界 · 18-3 边界」并在表内加一行；`test/RTM.md` 索引行 `CLI 18` 保持「有」。
- `CLI 18-1` / `CLI 18-2` 逐条核过**业务可观察断言不随本改动而变**：两例都由 `runAgent(agent, "", {}, { autoTurn: true })` 逐轮驱动、并直接调 `finishSuspension`，不经 `startSuspension`；本批改的两处判据（步 2 ∥ `poolLive`）不在它们的调用路径上。所以「首投一次」「空轮不重投」「第 4 轮升级 + 终局披露」「退出清场按投递账分区」四条断言照旧成立。
- 一处**前提收窄**记在此（不是断言变更）：落闸后「连续消化轮」不再由系统自开，未签收轮只在真实事件带出的消化轮上累积；到不了上限的条由第二触发器在 idle 退出时结账。`CLI 18` 用显式逐轮驱动，前提仍成立，故事行不动。
- 套件条数读数由父代理收口时取。

### 勘察证据行

- 库内 = 已查：`autoTurn 全仓` → 开轮通路三族（`suspension.mjs` 步 1 ∥ 步 2 ∥ 步 4b、`suspension-drive.mjs` 的 `driveTurn`、`timer-watch.mjs`）；`current time is` → `setup.mjs` 的 `setInject(agent,"time",…)` 与 `thincoder-server/src/agent/chat-env.mjs` 的 `ENV_LINE_PREFIX`；`assembleRequestMessages` → `context-push.mjs` 单点；`shouldDeliverEntry` → `digest-account.mjs` 单门。
- 库外 = B 类：改动面 = `thincoder-core/agent/suspension.mjs`、`thincoder-core/agent/run-start.mjs`、`thincoder-core/agent/digest-account.mjs`；外部断言 = 零——本批不涉依赖、协议、版本、配额或第三方行为，与 §1「库外 = B 类」同判。
- 数据面：`no claim needs data` —— 设计断言全部可由代码与文档判定。

### 补读读数（§1「2026-11-20 17:18 · 上抛项裁决与修正轮范围」第 1 条）

三处未读面逐条读完，**三处全部排除**，都不是第二来源。

- **`thincoder-cli/src/tui/timer-watch.mjs` 的 `openTurn`**：原文 `openTurn: () => (runTurn ?? ctx.runTurn)("", { autoTurn: true, timerTurn: true })`，唯一调用方 = 核 `thincoder-core/agent/timers.mjs` 的 `fireTimerWake`，且排在 `if (deliver() !== true) return false` 之后，`deliver` = `() => deliverExpiredTimers(ctx, now()) > 0`。无到期 timer ⇒ 零开轮；真有轮时轮内必带一条 `[System reminder: timer — <message>]` 行，六行块里没有。排除。
- **前台空闲闩面**：`thincoder-cli/src/tui/index.mjs` 的 `turnCtx.timerWatch = createTimerWatch({ … onFire: () => fireTimerWake(turnCtx, { runTurn: turn }) … })` 与 `turnCtx.inboxWatch = createInboxWatch({ onTake: createInboxTake({ state, turn, pushLine }) … })`。前者是同一道 `fireTimerWake` 门；后者只在取到跨实例消息时 `turn(text, {})`，取不到则按 promise 契约 resolve/reject 而不开轮。两条门的判据在现象窗口内都不满足。排除。
- **`thincoder-cli/src/tui/agent-turn.mjs` 环内三支 `continue`**：`decision === "resume"`（撞帽续跑 ∥ Ctrl+I）、`decision === "ask"`（撞帽询问同意）、`willRetry`（provider 失败重试）。三支都只在 `runAgentImpl` 抛出后可达，并各自印可见行（`Ran <n> turns — <n> turns total. Continue?` ∥ `[continuing…]` ∥ `[error] …` + Provider/Model 两行诊断），且 `resume = true` 沿用同一轮元素。排除。

### 升级路径核对（父代理要求先核）

**结论（第三轮改写）：升级不是死码，且不再依赖自开轮——第二触发器把保底从「碰巧」换成「机械」。父代理口述的那条链有一处不成立，按源码写清。**

- 未签收轮数的累加点 = `digest-account.mjs` 的 `accountDigestRound`，逐条判 `if (entry?._daDelivered !== true) continue`——**只有已投递条才累加 `_daMissRounds`**。
- 注入抛错时 `_daDelivered` 确实不置（`run-start.mjs` 的赋值排在注入之后），未投条仍在容器 ⇒ 新判据仍真 ⇒ 仍开系统轮并重试注入。**但这一径本身不累加未签收轮**——它只是把条投出去。所以「注入抛错 ⇒ 累积到升级」这一步在源码里不成立，如实记下。
- 累加的实际触发 = 已投递未签收条**遇上后续因别的事件开启的消化轮**：每遇上一次 +1，达 `DA_MISS_LIMIT`（4）即升级（账本 → 提醒 → 离容器 → 终局披露四步，原文在 `accountDigestRound`）。
- 因此改判据后：投递成功不再自开轮，未签收轮只在真实事件带出的消化轮上累积；到不了上限的条由第二触发器（机制 5）在会话 idle 退出前结账。结账后条在升级账本里——`unsettledRows` 的 `state` = `unsettled`、带 `preview`，`subagent action:'status'` 仍可读全文；退出清场随后照跑，对已离容的条零动作。
- **代价如实记下**：满上限支的计价单位仍是「真实消化机会」，会话沉寂后由第二触发器在 idle 退出前结账——升级不再取决于有没有下一轮碰巧发生，与 §1「没有事件就没有回合」同向。另一条代价写在这里：那条路的账在会话沉寂时就结掉，之后到来的消化轮不能再把它销账。

### §1 新增项判定：in-flight 正文丢失与本批**不同根因**（两条独立缺陷）

依据（本席读源码所得，逐条可核）：

- 本批缺陷在**开轮谓词**：`suspension.mjs` 步 2 与 `poolLive` 读容器长度，投递后恒真。
- in-flight 那一族的载荷不住那个容器：正文由 `parent-channel.mjs` 的 `drainChildUpstream` 拼成**同一条消息**（原文 `const msg = { role: "user", content: [header, ...rows].join("\n") }`），经 `pushInject` 进 B 段——头与正文同生同灭，结构上不可能「头到、正文不到」。
- §1 引到的那句外壳不是这条消息的头，而是 A 段域文本：`thincoder-core/agent/turn-domain-text.mjs` 的 `UPSTREAM_TURN_DOMAIN` 常量原文含 `(shown below)`——一句**固定断言**，与实际有没有 drain 到东西无关。
- 于是第二缺陷的落点在「断言」与「投递门」之间：`thincoder-core/agent/turn-loop.mjs` 的 drain 门原文 `if (!suspDriven || (turn === 0 && autoTurn === true)) drainChildUpstream(agent)`——只在第 0 轮且自动轮时 drain，而域文本不看这道门。哪一侧才是元凶（续跑段 `turn > 0` ∥ drain 前置失败）本席**未读 `turn-loop.mjs` 全文，标 `unverified`**，不下结论。

判定与归属：

- **不同根因 ⇒ 不并批**。本批改的是开轮谓词，既不制造也不修复「外壳无正文」；并进来会让本批验收面（无事件不开轮）混进一个未定位的第二缺陷。
- 第二缺陷落点 = `thincoder-core/agent/turn-domain-text.mjs` 的 `UPSTREAM_TURN_DOMAIN` 与 `thincoder-core/agent/turn-loop.mjs` 的 drain 门；归属 = 上游通面（设计档 `docs/core/design/AGENT-LOOP-UPSTREAM.md`）。建议父代理开台账行；本批不动这两档。
- 两族的规则形状同源（外壳不得断言一个没到场的东西），但那是第二缺陷自己的设计约束，落进它那一批，不在本批设计档里写一条无代码承载的规则。

### 上抛项

- `[上抛·知会]` **第二实现面**：`thincoder-server/src/agent/chat-wake.mjs` 的 `hasPendingDelivery` 仍按长度判——原文 `if (Array.isArray(pad?._pendingAsyncResults) && pad._pendingAsyncResults.length > 0) return true`——同一账务语义下它在服务器面会同样恒真。本批射程只到核 `suspension.mjs` 与 CLI，故不改；建议父代理决定是并入本批还是另开台账行。
- 静态 import 的处置（评审 #14 第 4 条）：做静态 import，`suspension.mjs` 已静态 import 同层 `../agent-tools/async-settle.mjs`，核层静态边成立；本席旧理由撤回，不再作为接口形状的依据。`thincoder-vscode/src/extension/suspension.mjs` 里那句「`digest-account` 静态链经 `async-settle` 达 `node:sqlite`，不入端壳静态闭包」与新做法矛盾，属端壳注释面，本批改动面不含该档——建议父代理决定由实施轮顺手订正还是另开一行。

### 需求侧合规检查

§1「需求」的五要素齐全可设计：目标（谁：会话主循环；解决什么：无事件的空回合自激）、特征点（五种起因 ∥ 域文本必填）、边界（不改投递时点与销账）、验收（上表四条）、依赖（核 `suspension.mjs` ∥ `run-start.mjs`，端壳 `suspension-drive.mjs`）。未发现缺口、矛盾或不可实施项，故按此设计。

### 读面不改（裁决范围第 3 条：`suspension-drive.mjs` 的 pending 计数）

`suspension-drive.mjs` 的 `pendingFamilyCount(agent)` 原文 `return agent?._pendingAsyncResults?.length ?? 0`，**只读不判**，本批不改，理由逐点：

- 消费点一：`poolSnapshot` 的 `pending` → 状态行文本「… · M 完成待消化」与 `logEvent("susp:enter"/"susp:exit")` 的 `pendingN`——显示与日志读数，改判据会让「容器里还有几条账务条」从状态面消失。
- 消费点二：`digestTurn` 的 `pend0 = pendingFamilyCount(agent)`——起跑/收尾行的「本轮消费 N 条」读数，同一容器口径。
- 消费点三：导出名 `pendingFamiliesNonEmpty` 包同一读数，仓库内无生产调用点（仅定义自身），本批不动导出面。

它不参与任何开轮或退出判定，故按裁决保留；开轮与退出两处判据全在核 `suspension.mjs`。

### `poolLive` 的消费点（评审 #14 第 10 条：读面不只 diff）

`poolLive` 的 pending 项从「长度 > 0」收成「有未投递条」，签名与导出面不变，消费点逐个核过：

| 消费点 | 读形 | 本改动的影响 |
|---|---|---|
| `thincoder-core/agent/suspension.mjs` 步 3 退出判据 | `if (!poolLive(carrier)) break` | 目标点：容器只余已投递条 ⇒ 不再算活 ⇒ 自然退出 |
| `thincoder-cli/src/tui/agent-turn.mjs` 四处：`userNeededAtTurnEnd` 的 `!poolLive(agent)` · `const willSuspend = poolLive(agent)` · 排队输入接管的 `!poolLive(agent)` 门 · 会话入口 `if (!skipSession && poolLive(agent) && !state._suspAborted)` | 回合尾是否进挂起 ∥ 是否该把输入面交回用户 ∥ 排队消息此刻能否接管 ∥ 是否开挂起会话 | 四处同义收窄：只为已投递条挂起不再有意义——不进挂起、不开会话，用户拿回输入面 |
| `thincoder-cli/src/tui/suspension-drive.mjs` 再导出 | 转出核函数 | 零改（转口） |
| `thincoder-vscode/src/extension/suspension.mjs` 的 `poolLive(history)` 转口 ∥ `panel-turn-stages.mjs` 两处门 | 同上 | 同上（转口 + 门） |
| `thincoder-desktop/src/main/suspension-window-open.mjs` 的窗口入口门 | `if (!poolLive(agent)) { timers.sync(…); return false }` | 同上：不开窗、改武装空闲闩——「没有事件就没有回合」的宿主侧形 |

无一处读「容器里还剩几条账务条」这个读数（那是 `pendingFamilyCount` / `backgroundCounts` 的面，见「读面不改」段），收窄不丢状态面。

### 评审 #14 十一条处置

| # | 级 | 处置 |
|---|---|---|
| 1 | 🔴 | 闭集补成五个（含 ask）；设计档 §1、机制 1、验收对照第 4 行同口径 |
| 2 | 🔴 | 已读 `test/RTM.md` ∥ `test/rtm/loop.md`，集成 delta 重判并点名 `CLI 18-1` / `CLI 18-2` |
| 3 | 🔴 | 空 overlay 降为防御并写明不可达，三个生产来源逐一点名 |
| 4 | 🔴 | 改静态 import `shouldDeliverEntry`；旧理由撤回 |
| 5 | 🟡 | 行数改用 `countContentLines` 量取；读数不抄进记录（`docs/core/standards/CODE-TIER.md` §2.2） |
| 6 | 🟡 | 机制 4 的悬空指针改成两端分写，不再指向已撤回的上抛项 |
| 7 | 🟡 | 事件名改 `ev:turn-domain-empty-overlay`，字段 `{ turnType }`（第四轮按评审 #18 第 21 条改读数），照 `ev:unsettled` 先例 |
| 8 | 🟡 | 本节新增「库外 = B 类」一行 |
| 9 | 🟡 | 需求档两行缺口列进上抛（主 agent 补写） |
| 10 | 🔵 | 新增本节的 `poolLive` 消费点表 |
| 11 | 🔵 | 三条模板占位行已删 |

### 评审 #16 六条处置（第三轮）

| # | 级 | 处置 |
|---|---|---|
| 2 | 🔴 | `test/RTM.md` ∥ `test/rtm/loop.md` 已读，`CLI 18-1` / `18-2` 逐条核过、断言不变；「新增：无」改成「新增 `CLI 18-3`」并写明理由（见「集成 delta」段） |
| 5 | 🟡 | 读数出记录、结论留，量法写明（`countContentLines`） |
| 12 | 🟡 | `suspension.mjs` 同档三段文字随判据改：档头「pending 非空 **或存在未 drain 的上行 ask**」改成「存在未投递的已结算结果 或 存在未 drain 的上行 ask」，并点明「已投递未销账条不是开轮源」；状态机行表第 2 行同改，第 3 行「池空（无 running / queued / 未注入）」改成「无 running / queued / 未投递条」；`poolLive` 注释里「已 settle 未注入（pending 非空 = D-S3「未注入」）」改成「存在未投递条」。判据改了，说这话的注释同轮改，不留同档相反的两句话——完整扫除面（含档头「池空 + pending 空」一句与四处行内注释）见本节「`suspension.mjs` 判据表述扫除面」 |
| 13 | 🟡 | 见机制 5 与「升级路径核对」段：另立机械触发器（会话 idle 退出前结账），保住「达到上限即升级」的原承诺，不降级 |
| 14 | 🔵 | `poolLive` 消费点表补全为 `agent-turn.mjs` 四处调用点 |
| 15 | 🔵 | `hasUndeliveredEntry` 加「容器非数组按空集读」的防卫，与同档「载体零预设」同一条不变量 |
| 3 | — | 父代理判 Not an issue：空 overlay 防御支保留，其不可达已在机制 3 点名三个生产来源 |

本轮新增的用户判据（提醒不构成投递物）落三处：需求档 §2.3 已由主 agent 写定（本席只引用、不改写）；设计档 §1 在闭集旁写实投递物定义与「提醒块不在其列」；验收面判「`runTurn` 零调用」而非「提醒不在」。`context-push.mjs` 的唤醒闸不动，提醒块照旧搭在每个合法轮上，闭集不加第六种起因。

### 评审 #18 七条处置（第四轮）

| # | 级 | 处置 |
|---|---|---|
| 16 | 🔴 | 「受影响文件（机读清单）」补两行 `test/integration/digest-empty-round.test.mjs`、`test/rtm/loop.md`；同节行数结论句改「改动面四档（三档源码 + 集成用例档）」 |
| 17 | 🟡 | `test/rtm/loop.md` 故事 18 目的行改「升级有两个触发时机、取先到者——积满上限，或会话退出悬挂态时仍未签收」；节注「两态（行序）」改「三态（行序）」并补「会话收尾升级」这一交互组件；表内 18-3 行本轮落盘 |
| 18 | 🟡 | 需求档由父代理直接改，本席不写。设计档 §8.3 的两触发器自此有需求侧依据：`docs/core/requirements/AGENT-LOOP.md` §4.3「升级有两个触发时机，取先到者：累积达到当前上限，或会话退出悬挂态时仍有未签收条目」 |
| 19 | 🟡 | 设计档 §8.3 落两支提醒的逐字文本（引文块），写明判别点 = `after 4 digest rounds` ∥ `before this session went idle` 互相缺席；机制 5、验收对照行、`CLI 18-3` 用例行三处同口径 |
| 20 | 🟡 | 设计档 §8.3 的「中止按 §4.4 清账」改指 `## 6. 中止丢弃`——本档 `## 4. 统一 settle` 没有 §4.4；机制 5 同一句同改 |
| 21 | 🔵 | 日志字段 `{ turn }` 改 `{ turnType }`，取 `"digest"` ∥ `"upstream"` ∥ `"timer"`：`resetRunBookkeeping` 在 `pushTurnDomainText` 上一行把 `agent._turnSeq` 归零，轮序号在落点恒为 0，读不出差异 |
| 22 | 🔵 | 扫除面补上档头「池空 + pending 空」一句与四处行内注释；逐处清单见下节 |

### `suspension.mjs` 判据表述扫除面（评审 #16 第 12 条 ∥ 评审 #18 第 22 条）

扫除域 = `thincoder-core/agent/suspension.mjs` 全文。预期残留 = 0 处陈述「pending 非空即开轮」或「pending 空即退出」的表述；收口时按此数核销，多一处即未完成。

- 档头语义段：「pending 非空 **或存在未 drain 的上行 ask**」→「存在未投递的已结算结果 **或存在未 drain 的上行 ask**」，同段点明已投递未销账条不是开轮源。
- 档头语义段：「池空 + pending 空 + 无待处理输入 → 自然退出（idle）」→「池空 + 无未投递条 + 无待处理输入 → 自然退出（idle）」。
- `poolLive` 导档注释：「已 settle 未注入（pending 非空 = D-S3「未注入」）」→「存在未投递条」。
- 状态机行表第 2 行：「pending 非空 或 存在未 drain 的 ask」→「存在未投递条 或 存在未 drain 的 ask」。
- 状态机行表第 3 行：「池空（无 running / queued / 未注入）」→「池空（无 running / queued / 未投递条）」。
- 步 2 行内注释「2. pending 非空 或 未 drain 的 ask → 合并消化轮」→「2. 存在未投递条 或 未 drain 的 ask → 合并消化轮」。
- 消化轮 `catch` 行内注释「（池空 / pending 空自然退出）」→「（池空 / 无未投递条自然退出）」。
- timer 支 `catch` 行内注释「池空 / pending 空自然退出——与消化支同判」→「池空 / 无未投递条自然退出——与消化支同判」。

不在扫除面（读数是计数或变量名，不是判据）：`backgroundCounts` 的 `pending` 字段 ∥ `poolSnapshot` 的计数（见「读面不改」段）、`pendingInput` ∥ `_pendingAsyncResults` 两个变量名、`finishSuspension` 的投递账分区注释。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1「起因只有四种」⟷ `thincoder-core/agent/suspension.mjs` 步 2「\|\| upstream」⟷ `docs/core/requirements/AGENT-LOOP.md` §5「ask 可唤醒父侧处理」 |
    | 2 | 🔴 | New | 批档 §2「集成 delta（对 `test/RTM.md`）」「新增：无」+「本席未读 `test/RTM.md`」⟷ `test/rtm/loop.md` 故事「CLI 18」用例 18-1 |
    | 3 | 🔴 | New | 批档 §2 机制 3「端 overlay 传空串」⟷ `run-start.mjs` `text = turnDomainText ?? domainBase` ⟷ `thincoder-vscode/src/agent/turn-domains.mjs` `composeTurnDomain` |
    | 4 | 🟡 | New | 批档 §2「上抛项」静态 import 理由 ⟷ `suspension.mjs` `import { parkAsyncPending } from "../agent-tools/async-settle.mjs"` |
    | 5 | 🟡 | New | 批档 §2 受影响文件结论行「353 行、216 行」，量法 = 自写 `\r?\n` 切分（结论经本席复核成立） |
    | 6 | 🟡 | New | 批档 §2 机制 4「见「上抛项」」⟷ §2「上抛项」两条 `[上抛·知会]` ⟷ §1 裁决第 2 条「闸未落到元凶上」 |
    | 7 | 🟡 | New | 批档 §2 机制 3 `turn-domain:empty-overlay`；既有事件族与字段约定（`digest-account.mjs` 注释「LOGGING.md §6.2」） |
    | 8 | 🟡 | New | 批档 §2「勘察证据行」只有「库内 = 已查」，库外仅在 §1「库外 = B 类」 |
    | 9 | 🟡 | New | `docs/core/requirements/AGENT-LOOP.md` §2.3 最近句 «异步轮是正常循环»，无事件闸与域文本必填；草稿 `待用户裁定` |
    | 10 | 🔵 | New | `poolLive` 消费点：`agent-turn.mjs` `willSuspend`、`panel-turn-stages.mjs`、`suspension-window-open.mjs` |
    | 11 | 🔵 | New | 批档 §2 模板占位行残留而状态行「设计完成」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 设计档 §1「起因只有五个：…运行中的子代理发来上行消息并在等回复（ask）；…」⟷ 需求档 §2.3「回合只能由五种起因发起——…上行 ask…」⟷ `parent-channel.mjs` `upstreamWaiting` 的 `e.kind === "ask"` |
    | 2 | 🔴 | Unfixed | 批档 §2「- 改写：无。删除：无。新增：无。」+ `test/RTM.md`「批次单元测试不进入本表」+ §1「连续收到**六条**…」 |
    | 3 | 🔴 | Accepted | 设计档 §8.6「这一支是防御面，不是现行通路：三个生产来源都不传空串」+ 需求档 §2.3「轮首说明不得为空」 |
    | 4 | 🟡 | Fixed | 批档 §2「静态 import 这一个导出」⟷ `suspension.mjs`「import { parkAsyncPending } from "../agent-tools/async-settle.mjs"」 |
    | 5 | 🟡 | Unfixed | 批档 §2「读数 = `suspension.mjs` 352 · `run-start.mjs` 216」，结论经本席点数复核成立 |
    | 6 | 🟡 | Fixed | 批档 §2 机制 4「**未定位的一侧** = …本批不声称修掉它」 |
    | 7 | 🟡 | Fixed | 批档 §2 机制 3「照 `ev:unsettled` 先例」⟷ design `LOGGING.md` §2「susp / digest、unsettled、finish-missing 等异步诊断」 |
    | 8 | 🟡 | Fixed | 批档 §2「库外 = B 类」「数据面：`no claim needs data`」 |
    | 9 | 🟡 | Fixed | 需求档 §2.3 三条新增规则 |
    | 10 | 🔵 | Fixed | 批档 §2「`poolLive` 的消费点」表 |
    | 11 | 🔵 | Fixed | §2 已无模板占位行而入「本批条目（覆盖）」 |
    | 12 | 🟡 | New | `suspension.mjs` 档头「pending 非空 **或存在未 drain 的上行 ask**」+ 行表「3. 池空（无 running / queued / 未注入）→ 自然退出」 |
    | 13 | 🟡 | New | 需求档 §4.3「达到当前上限后升级为未处理终态」⟷ 批档 §2「静默会话里的未签收报告不会再自己升级」 |
    | 14 | 🔵 | New | `agent-turn.mjs` 四调用点：`!poolLive(agent)` 三处 + `const willSuspend = poolLive(agent)` |
    | 15 | 🔵 | New | 批档 §2 机制 2「`[...pending].some((e) => shouldDeliverEntry(e, true))`」⟷ `suspension.mjs`「空字段一律 `?.` 读」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 8 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 设计档 §1「起因只有五个：…（ask）；…」⟷ 需求档 §2.3「回合只能由五种起因发起——…上行 ask…」⟷ `parent-channel.mjs` `upstreamWaiting` 的 `kind === "ask"` |
    | 2 | 🔴 | Fixed | 批档 §2「改写：无。删除：无。新增：`CLI 18-3`。」+ 新增理由段 |
    | 3 | 🔴 | Accepted | 设计档 §8.6「这一支是防御面，不是现行通路：三个生产来源都不传空串」；三源本轮逐一核实（`composeTurnDomain` 恒非空 · `turnDomainText: null` · 核缺省 `null`） |
    | 4 | 🟡 | Fixed | 批档 §2「静态 import 这一个导出」⟷ `suspension.mjs`「import { parkAsyncPending } from "../agent-tools/async-settle.mjs"」 |
    | 5 | 🟡 | Fixed | 批档 §2「读数不抄进过程记录（`docs/core/standards/CODE-TIER.md` §2.2）。结论 = 不拆，无收口线越线项。」；本席逐档点数复核成立 |
    | 6 | 🟡 | Fixed | 批档 §2 机制 4「**未定位的一侧** = …本批不声称修掉它」 |
    | 7 | 🟡 | Fixed | 批档 §2 机制 3「照 `ev:unsettled` 先例」 |
    | 8 | 🟡 | Fixed | 批档 §2「库外 = B 类」「数据面：`no claim needs data`」 |
    | 9 | 🟡 | Fixed | 需求档 §2.3「没有事件就没有回合」∥「同一条结果只开一次轮」∥「轮首说明不得为空」∥「提醒不构成投递物」 |
    | 10 | 🔵 | Fixed | 批档 §2「`poolLive` 的消费点」表 |
    | 11 | 🔵 | Fixed | §2 无模板占位行，直入「本批条目（覆盖）」 |
    | 12 | 🟡 | Fixed | 批档 §2 评审 #16 处置行「判据改了，说这话的三处注释同轮改」（残留一句 → 本轮 #22） |
    | 13 | 🟡 | Fixed | 批档 §2 机制 5「升级的两个触发器取先到者」+ 设计档 §8.3「会话进入 idle 退出（账务周期的终点）」 |
    | 14 | 🔵 | Fixed | 批档 §2 消费点表「`thincoder-cli/src/tui/agent-turn.mjs` 四处」 |
    | 15 | 🔵 | Fixed | 批档 §2 机制 2「容器不是数组时按空集读」⟷ 设计档 §1「容器不是数组时按空集读」 |
    | 16 | 🔴 | New | 批档 §2「受影响文件（机读清单）」四行 ⟷ 同节「住 `test/integration/digest-empty-round.test.mjs`；`test/rtm/loop.md` 的故事 18 节注由「两态」改「三态（行序）」」 |
    | 17 | 🟡 | New | `test/rtm/loop.md` 故事 18 目的「积到上限即升级（终局披露一次 + 一条 UNSETTLED 提醒）」⟷ 18-3「会话空闲退出时未签收报告照旧升级」 |
    | 18 | 🟡 | New | 需求档 §4.3「达到当前上限后升级为未处理终态」⟷ 设计档 §8.3「升级有两个触发器，取先到者」 |
    | 19 | 🟡 | New | 批档 §2 机制 5「缺省会静默借用另一支措辞」⟷ 验收对照行「提醒 1 条」（无措辞断言） |
    | 20 | 🟡 | New | 设计档 §8.3「中止径不适用——中止按 §4.4 清账」⟷ 本档 `## 4. 统一 settle` 无 §4.4（中止面 = `## 6. 中止丢弃`） |
    | 21 | 🔵 | New | 批档 §2 机制 3「`{ turn }`」⟷ `run-start.mjs`「agent._turnSeq = 0」在 `pushTurnDomainText` 的上一行执行 |
    | 22 | 🔵 | New | `suspension.mjs` 档头「池空 + pending 空 + 无待处理输入 → 自然退出（idle）」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 12 · 🔵 6 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.3「两支共用 `digest-account.mjs` 的 `escalateUndigested(carrier, reason)`，调用点只有 `startSuspension` 收尾一处」⟷ `digest-account.mjs` `accountDigestRound` 内联四步（`// ① 入账本（纯内存）` … `// ④ 终局披露`） |
    | 2 | 🟡 | New | `test/rtm/loop.md` `CLI 18-3`「正文出现 2 次（首投 + 终局披露）」⟷ 同行夹具「一条**已投递未销账**的条（`_daDelivered = true`、`_daMissRounds = 0`）」 |
    | 3 | 🟡 | New | 批档 §2「受影响文件（机读清单）」`docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs` 行 ⟷ 同节「计线四档（三档源码 + 集成用例档）」 |
    | 4 | 🟡 | New | 批档 §2 机制 2「容器不是数组时按空集读」⟷ 同节「验收对照」六行无一行判它 |
    | 5 | 🔵 | New | 批档 §2「验收（上表四条）、依赖（核 `suspension.mjs` ∥ `run-start.mjs`，端壳 `suspension-drive.mjs`）」 |
    | 6 | 🔵 | New | 批档 §1「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | 设计档 §8.3「两支共用 `digest-account.mjs` 的 `escalateUndigested(carrier, reason)`，调用点只有 `startSuspension` 收尾一处」⟷ `digest-account.mjs` 的 `export async function escalateUndigested(carrier, reason, entries)` 与 `await escalateUndigested(carrier, "limit", upgraded)` ⟷ `suspension.mjs` 收尾的 idle 调用点（同一机制两处调用、签名多一个入参） |
| 2 | 🔵 | New | `run-start.mjs` 的 `pushTurnDomainText` 防卫行 `if (autoTurn || upstreamTurn) {` ⟷ 设计档 §8.6「域文本不得为空。核侧不依赖端壳自觉」（`timerTurn` 单传时不进该支） |
| 3 | 🔵 | New | `suspension.mjs` 的 `startSuspension` 三个 `runTurn` 支各自重复 `const afterRun = consumedByRun()` + `hooks.reclaim?.(afterRun())` + `hooks.onCounts?.(backgroundCounts(carrier))` 收尾序 ⟷ CODE-TIER §3「≥100」「主动审视并提取有独立语义的子函数」 |

VERDICT: pass

计数：🔴 0 · 🟡 1 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 #20 通过的设计定稿——开轮判据改为「存在未投递条」、空 overlay 落核基座并留痕、升级两支共用 `escalateUndigested`。
- **逐步授权与最终批级授权**：
  - 「应该评估一下这个环境轮投递的时机，反正这个时机肯定是错的。」（17:09，提出问题）
  - 「开」（17:12，建批）
  - 「开工」×3（17:17 ∥ 17:31 ∥ 17:42，逐轮修正）
  - 「我个人觉得应该判断一下，有东西投就投，没东西就别投了。环境基础信息不算。」（17:43，补判据）
  - 「开工，自动跑完。」（17:50，**批级授权**：本批剩余全部步骤不再逐步发话）
- **批准口径**：前四条为逐步授权；17:50 起转为批级推进，覆盖第四轮修正、评审、实施与收口。
- **令牌**：评审 #20 签发，designId `56bf00ce-e41a-4a7e-8a8a-c97a0964f6d7`，绑定评审时字节。
- **实施**：eng-coder #21 派单于 17:56，round = initial，交付后由父代理独立核验（全套件 247 pass / 0 fail）。
- **收口**：批级授权下由父代理当场完成，不再另请确认。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（实施轮 · 2026-11-20）

开轮判据从「容器非空」收成「存在未投递条」，与投递门控同源；域文本不得为空；升级增加第二个触发器（会话 idle 退出前结账）。改动面 = §2 机读清单六档，逐档落盘：

- `thincoder-core/agent/suspension.mjs`：新增档内 `hasUndeliveredEntry(carrier)`——静态 import `digest-account.mjs` 的 `shouldDeliverEntry`，容器非数组按空集读；`poolLive` 的 pending 项与步 2 的开轮判据都改调它（两处一起改，开轮与退出读同一处实现）；`startSuspension` 收尾在 `finishSuspension` 之前、`if (!abortedNow)` 内调 `escalateUndigested(carrier, "idle", …)`，选择面 = 容器内 `_daDelivered === true` 的条，中止径不调。档头语义段、状态机行表第 2/3 行、`poolLive` 注释、步 2 行内注释、消化支与 timer 支的 `catch` 注释同轮随判据改（扫除面八处全改）。
- `thincoder-core/agent/digest-account.mjs`：抽出 `escalateUndigested(carrier, reason, entries)`——四步顺序（账本 → 提醒 → 离容器 → 终局披露）与逐字文本原样迁出，空集/非数组零动作；`accountDigestRound` 的上限支改为调它（`reason = "limit"`）；`unsettledReminder(n, ids, reason)` 三参、`reason` 必填无缺省、两支只在起因句不同（`limit` = `after 4 digest rounds` ∥ `idle` = `before this session went idle`），两个取值之外的 reason 当场抛（不落回任一支）。
- `thincoder-core/agent/run-start.mjs`：`pushTurnDomainText` 对空串 / 纯空白 overlay 取同轮型基座并落 `logEvent("ev:turn-domain-empty-overlay", { turnType })`，`turnType` 顺序同基座选择（`"upstream"` ∥ `"timer"` ∥ `"digest"`）；非空 overlay 与 `null` 缺省逐字照旧。
- `test/integration/digest-empty-round.test.mjs`：新增 `CLI 18-3`（`startSuspension` 直驱：容器只余已投递未销账条 ⇒ 零回合、idle 退出、四步各一次、提醒含 `before this session went idle` 且不含 `after 4 digest rounds`、条离容器，其后的 `finishSuspension` 对该条零动作；对照侧只放未投递条 ⇒ 开消化轮恰一次、升级支零动作）。`CLI 18-1` / `CLI 18-2` 的驱动与断言未改。
- `test/rtm/loop.md`：故事 18 的 `18-3` 行与节注在设计阶段已落盘；本轮只订正该行的正文次数——本夹具把条目预置为已投递、夹具内没有首投，故断言 1 次而非 2 次（依据 = §1「评审 #20 通过」第 2 条「宁可改成 1 次，也不许为了凑断言造一次假首投」），并同句写明「首投不在本夹具内」。
- `docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs`：批旁单测，8 例（收口随批删除）。

### 决策披露表（一个需求点一行）

| # | 状态 | 需求点（§2「验收对照」） | 承载 |
|---|---|---|---|
| 1 | ✅ 完成 | 回合只由事件打开（容器只余已投递条 ⇒ 零调用、idle 退出） | `suspension.mjs` `hasUndeliveredEntry` + 步 3；批旁单测「回合只由事件打开…」 |
| 2 | ✅ 完成 | 没有事件就没有回合（反向：未投递条 ∥ ask 两源） | `suspension.mjs` 步 2；批旁单测两条反向例 |
| 3 | ✅ 完成 | 确需开空回合时必须交代触发源（空/纯空白 overlay 取轮型基座 + 留痕） | `run-start.mjs` `pushTurnDomainText`；批旁单测三族基座 + 三条留痕 + 正常 overlay 零留痕 |
| 4 | ✅ 完成 | 提醒到达不得被读成有输入（判「零调用」不看提醒块） | 判据只读容器与 `upstreamWaiting`；批旁单测一条 |
| 5 | ✅ 完成 | 沉寂时账务仍要结清（idle 退出前四步各一次、两支措辞配对、对照侧零动作） | `digest-account.mjs` `escalateUndigested` + `suspension.mjs` 收尾；批旁单测两条 + 集成 `CLI 18-3` |
| 6 | ✅ 完成 | 规则可读可判（设计档 §1 ∥ §8.3 ∥ §8.6 ∥ §9.3 四处） | 设计评审第 4 轮已签发；本轮落码未改设计字节 |

一处口径变更（已裁）：第 5 行的「正文出现 2 次」按 §1「评审 #20 通过」第 2 条落成 1 次，理由与证据同上。

### 验证读数

- 批旁单测：`node --test docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs` → 8 例全绿（fail 0）· 2026-11-20
- 集成用例档：`node --test test/integration/digest-empty-round.test.mjs` → 3 例全绿（`CLI 18-1` ∥ `18-2` ∥ `18-3`）· 2026-11-20
- 语法面：五档 `node --check` 全过（三档源码 + 集成用例档 + 批旁单测）
- 文档门：`doc_check(mode:"gate", docs=["test/rtm/loop.md"])` → `DOC-CHECK GATE: PASS`
- 判据表述扫除：对 `thincoder-core/agent/suspension.mjs` 全文检索 `pending 非空|pending 空|未注入` → 0 命中（预期残留 0，达标）；该档唯一残留的 `_pendingAsyncResults?.length` 是 `backgroundCounts` 的计数字段，按 §2「不在扫除面」保留
- 计线（结论）：四档计线文件实测均在 `CODE-TIER.md` §2.1 设计时线与 §2.2 收口线以内，无拆分项；量法 = `batch-tier-gate.mjs` 的 `countContentLines`（读数按 §2.2 不写进本记录）
- 集成 delta：新增 1 条（`CLI 18-3`），改写 0、删除 0；套件条数读数由父代理收口时取（§2 已约定）
- 实施轮现场读数：本席会话在本轮期间多次收到只带六行提醒、无用户输入的回合，其中 `current time` 读数连续多轮逐字冻结不变（`2026-11-20 17:55:47`），与 §2 机制 4「未定位的一侧」同形——本批不声称修掉它，也未在该面改代码

### 自查、审计与评审轮次

- 内部偏差审计（只读 explore，1 轮）：`AUDIT: 1 处偏差`——设计档 §8.3「调用点只有一处」与落码的两处调用 / 三参签名不符（已在「落地核对」逐字记明；批档 §1「17:45」已裁为实施先行、收口面给说法）。同一份审计确认：六档改动与 §2 机读清单逐项对应，**无未上报的面外改动**；机制 2 两处判据都改；机制 5 四步顺序与两支措辞逐字不变；扫除面残留 0；集成 delta 只增 `CLI 18-3`（`18-1` 段零 hunk，`18-2` 的断言差异经归属核实属兄弟批 `2026-11-20-go-ahead-scope-alignment`）。
- 内部代码评审（advisor `type=code`，第 5 轮，绑本档）：🔴 0 · 🟡 1 · 🔵 2 · `VERDICT: pass`（见 §3「轮次 5」）。🟡 1 = 上述设计档措辞条；🔵 2 = `pushTurnDomainText` 的 `if (autoTurn || upstreamTurn)` 未覆盖 `timerTurn` 单传（今日两条生产 timer 通路都带 `autoTurn: true`，不可达，属规则落点形状）；`startSuspension` 三支收尾序重复（非本批引入，CODE-TIER §3 函数档）。
- 修正循环：0 轮（审计与评审均无 🔴，无需自修）。终态 = `converged`（clean）。

### 落地核对

`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.3「升级」：本席的落地让下面这句不再成立，逐字记于此。

```text
两支共用 `digest-account.mjs` 的 `escalateUndigested(carrier, reason)`，调用点只有 `startSuspension` 收尾一处，`reason` 取 `"limit"` ∥ `"idle"`。
```

实际落地 = 签名三参 `escalateUndigested(carrier, reason, entries)`；调用点两处：`accountDigestRound` 的 `"limit"` 与 `startSuspension` 收尾的 `"idle"`。批档 §1「17:45」已裁「抽出 `escalateUndigested`、两处调用、不回改设计字节」，故未改设计档，只在此记明。

其余被本批落到的设计档句子（§1 事件闸与投递物定义、§8.6 域文本不得为空、§9.3 清场与升级是两件事）逐句核过，均与落码一致，无第二处不成立句。

### 面外事项与新债

- 面外（不属本批改动面，按 §1 已裁不扩面）：`thincoder-server/src/agent/chat-wake.mjs` 的 `hasPendingDelivery` 仍按容器长度判（§1「17:46」第 2 条「不并本批」）；`thincoder-vscode/src/extension/suspension.mjs` 里那句「`digest-account` 静态链不入端壳静态闭包」与新静态 import 相抵（§1「17:46」第 3 条「本轮不扩面」）。
- 闭包事实补充：`suspension.mjs` 早已静态 import `../agent-tools/async-settle.mjs`，新增的 `./digest-account.mjs` 静态边不改变端壳动态装载面的闭包形状。
- 本批新债 0 条；上面两条由父代理决定是否立台账行。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-20 18:06）

**结论：交付成立。** 开轮判据由「容器非空」改为「存在未投递条」，投递与销账语义未动；两支升级共用同一函数、两处入口；空 overlay 落核基座并留痕。

### 父侧独立读数（不转述 §5）

- `node --test docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs` ⇒ **8 pass / 0 fail**。
- `node --test test/integration/digest-empty-round.test.mjs` ⇒ **3 pass / 0 fail**（`CLI 18-1` ∥ `18-2` ∥ `18-3`）。
- `node test/run.mjs` ⇒ **247 pass / 0 fail**，exit 0。
- `grep '_pendingAsyncResults\?\.length \?\? 0\) > 0'` 于 `suspension.mjs` ⇒ **零命中**，旧判据扫除面清空。
- `doc_check(mode:"gate")` 三档（设计档 · 需求档 · `test/rtm/loop.md`）⇒ **PASS**。

### 落地核对

一条，属**设计句被代码写假**，已改设计档、未动代码。

设计档 §8.3 原句「两支共用 `escalateUndigested(carrier, reason)`，调用点只有 `startSuspension` 收尾一处」与实现相抵——`grep escalateUndigested` 实读两处入口：`digest-account.mjs` 的 `accountDigestRound` 内调（`reason = "limit"`），`suspension.mjs` 的 `startSuspension` 收尾调（`reason = "idle"`）。

已改为「满上限支在 `accountDigestRound` 内调，沉寂支在 `startSuspension` 收尾调」，并同时断段（原段改后 334 字超 300，拆成两段）。代码未动：两支共用同一个函数、四条固定先后、措辞逐字不同的形状本就正确，错的是那句「只有一处」。

### §2 判据缺陷的处置

§2 的 `CLI 18-3` 要求「正文出现 2 次」，而现有夹具只投一次首投，该断言不可满足。实施席按裁决改成 1 次，**未为凑断言制造假首投**。此处置正确，记录在案。

### 集成增量

新增 `CLI 18-3`（会话空闲退出时未签收报告照旧升级：不开回合、正文再出现一次）；改写 `CLI 18-1` ∥ `18-2` 的断言面以对齐新判据。`test/rtm/loop.md` 故事 18 由「两态」改为三态（行序）、目的行同步。RTM delta = 新增 1 · 改写 2 · 删除 0。

### 单测档

`docs/batches/2026-11-20-env-reminder-turn-trigger.test.mjs` 收口即删；读数留在上节（8 pass / 0 fail）。

### D7 结算对账

- §2 引用与设计档对账：§2 引的节均指现行节；`§4.4` 悬空指针已改为 §6「中止丢弃」。
- §2 与 §5 对账：§5 自述的三处差别（升级调用点语义 · `CLI 18-3` 断言 · 档位结论）均已在上文核过或改过。
- 双端用户文档面对比：本批不改用户可见能力描述，`none`。
- deferred-batch re-check：无暂缓批。

### 落地后仍未修的三条（本批不声称修掉）

1. **`current time` 读数不随回合前进**：本批期间观察到提醒块被逐字节复用。设计席读出的方向是「该请求没经过新 run 的 `setInject(agent,"time",…)`」，但**哪个请求能在不起新 run 时发出，未定位**。本批改的是开轮条件，不涉此径。
2. **in-flight 消息正文丢失**：判为**不同根因**。载荷由 `parent-channel.mjs` 的 `drainChildUpstream` 拼成同一条消息经 `pushInject` 进 B 段，头与正文同生同灭；那句 `(shown below)` 是 `turn-domain-text.mjs` 的 `UPSTREAM_TURN_DOMAIN` 里的**固定断言**，与实际有没有 drain 到无关。落点 `turn-loop.mjs` 的 drain 门，是否为元凶**未读全文证实**。
3. **`thincoder-server` 的 `hasPendingDelivery`**：读 `_pendingAsyncResults.length > 0`，与本批同缺陷。按裁决未并批。

### 台账

`#2593`（core · 归批 · 在途）本笔结清。

### 新债与待裁

**本批新债 0 条。** 四条待裁，须用户裁是否立账：

1. `thincoder-server/src/agent/chat-wake.mjs` 的 `hasPendingDelivery` 同缺陷——倾向立一条 tech todo 归下一批。
2. `thincoder-vscode/src/extension/suspension.mjs` 的旧注释逐字重复评审 #4 已驳回的回避理由——倾向立一条，或下次动该档时顺手订正。
3. in-flight 正文丢失的 drain 门归属——倾向立一条，落点 `AGENT-LOOP-UPSTREAM.md`。
4. `current time` 读数不变的残链——倾向立一条，它是独立缺陷，本批只顺手记了现象。
