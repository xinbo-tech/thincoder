# 2026-11-20 · async-delivery-residuals
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 18:19「server端的修改你也开批初期掉吧。剩下哪些也一起处理了」，承接 #2593 §6 的四条待裁。
> 台账 = #2594（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
- **自动推进**：已授权 · 范围 = 本批 #2594 全部步骤（勘察 → 设计 → 评审 → 实施 → 收口），覆盖 server 交付判据、in-flight drain 门、`current time` 残链，以及 VSC 注释的核实与处置 · 起算 2026-11-20 18:19 · 用户原话：「server端的修改你也开批初期掉吧。剩下哪些也一起处理了。」
批起 sha = 15ed2c24451ce62f780dc6eab18857fd98b77947


### 来源

承接 `#2593` §6「落地后仍未修的三条」与「新债与待裁」四条。用户 2026-11-20 18:19 发话：server 端一并开批处理，其余也一起处理。本批一次收掉四条。

### 四条与已查读数

**一、`thincoder-server` 的交付判据执行的是同一套错误判据。**

`thincoder-server/src/agent/chat-wake.mjs` 的 `hasPendingDelivery(pad, { now, core })` 逐字：

> `if (Array.isArray(pad?._pendingAsyncResults) && pad._pendingAsyncResults.length > 0) return true`

与 `#2593` 修掉的核面同形——**读容器长度，不读 `_daDelivered`**。容器投递后留条，因此该分支自首次投递起恒真。核已改，server 未改，两端判据自此分裂。

同函数另两条分支照常：`pad?.history` 非空 ⇒ 真；`core.pendingTimerDeadline(pad)` 到期 ⇒ 真。这两条本身不构成本批对象。

**二、`thincoder-vscode` 的旧注释——父代理倾向判定为假阳性。**

`thincoder-vscode/src/extension/suspension.mjs` 有一处注释：「静态链经 `async-settle` 达 `node:sqlite`，不入端壳静态闭包」，紧跟其后的是 `const { unsettledCount } = await import("@thincoder/core/agent/digest-account.mjs")`（动态 import）。

父代理复核后认为这条注释**说的是它自己那个文件的真约束**：端壳静态闭包零 `node:sqlite` 是 `extension.mjs` 的既有结构机判（W8 契约②），与核层的「可以静态 import」不是一回事。评审 #4 驳回的是把同一条理由拿去解释核层实现，**不等于这条注释在本文件里也错**。

已查：`async-settle.mjs` 的静态导入共六条（`log` ∥ `context` ∥ `helpers` ∥ `spawn-child` ∥ `subagent-scheduler` ∥ `advisor-async`），本档未见 `node:sqlite` 直引。**该链是否间接达 `node:sqlite` 未逐层展开**，交设计席核；若成立则本条应撤回，不写成缺陷。

**三、in-flight 正文丢失的 drain 门。**

`thincoder-core/agent/turn-loop.mjs` 逐字：

> `if (!suspDriven || (turn === 0 && autoTurn === true)) drainChildUpstream(agent)`

即只在第 0 轮且自动轮时 drain。而 `turn-domain-text.mjs` 的 `UPSTREAM_TURN_DOMAIN` 是一句**固定断言**（「a running subagent sent you an in-flight message (shown below)」），不看有没有 drain 到。两者错位就是「说下面有、下面没有」的成因。

**四、`current time` 读数不变。**

本批期间仍观察到：重启后 `18:19:11` 在两个连续回合里原样出现。`thincoder-core/agent/setup.mjs` 的 `setInject(agent, "time", …)` 注释承诺 `the slot is overwritten each run`。设计席在 `#2593` 给出的方向是「该请求没经过新 run 的 `setInject`」，**哪个请求能在不起新 run 时发出，未定位**。

### 边界

四条之外不动。`#2593` 已收口的两处判据（核 `suspension.mjs` 的 `poolLive` 与步 2）不再复议。

### 勘察记录

- 库内 = 已查：`hasPendingDelivery` 于 `thincoder-server` → `chat-wake.mjs` 定义与两处调用（`fireChatWake` 的 `deliver` 与 `wakeIfDue`）；`drainChildUpstream` 于 `turn-loop.mjs` → 局部动态 import（`agent-tools/parent-channel.mjs`）与环内单一调用点；`node:sqlite|静态闭包` 于 `thincoder-vscode` → 十余处注释与动态 import，其中 `extension/suspension.mjs` 一处为本批候选；`async-settle.mjs` 的 `^import` → 六条静态边，无 `node:sqlite` 直引。
- 库外 = B 类：改动面 = `thincoder-server/src/agent/chat-wake.mjs`、`thincoder-core/agent/turn-loop.mjs`、`thincoder-core/agent/setup.mjs`、可能的 `thincoder-vscode/src/extension/suspension.mjs` 注释；外部断言 = 零。

- **已定决定**：四条一并处理；VSC 那条先核实再定是不是缺陷，不许照旧结论直接改 · 用户原话：「server端的修改你也开批初期掉吧。剩下哪些也一起处理了。」 · 时间：2026-11-20 18:19

### 18:20 · 第四条的现场反证

上节记「重启后 `18:19:11` 在两个连续回合里原样出现」。本轮读数变成 `18:20:43`，**时钟在走了**。

这把第四条的定性改了一半：`#2593` 期间看到的冻结，最可能是**旧进程持有旧代码**（该进程 `07:31` 起，加载的是改动前的装配路径）。重启后未见复现。

但**不能就此结案**，两个理由：

1. 同一 run 内复用同一个提醒块是正常行为，`18:19:11` 连出两次不足以证明冻结——它可能只是那条块被复用。
2. 旧进程到底为什么冻结，没有拿到根因。`setInject(agent, "time", …)` 的「每 run 覆写」如果真成立，旧进程也不该冻住。所以**要么旧代码有边界，要么有请求绕过了新 run**；这两者都没被证实。

处置口径：本条**按「未定位、重启后未见复现」记录**，不写成已修。设计席若能在本批改动面内给出可判的机制解释（例如指出哪条径不经 `prepareRun` 就发请求），就落码并加验收；给不出就如实留作待裁，父代理不许替它编一个原因。

- **已定决定**：第四条按「未定位、重启后未见复现」记录，不写已修；能给出可判机制解释才落码 · 用户原话：「自动跑完吧」 · 时间：2026-11-20 18:20

### 18:28 · 评审 #2 裁决

十条全部采纳，进修正轮。两条 🔴 坐标均已核：

- **#1 🔴**：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 逐字「`time` 格是 run 级事实，由 `thincoder-core/agent/setup.mjs` 的 `setInject(agent, "time", …)` 在每次起跑覆写一次」——与本次改的 `CONTEXT-COMPACTION.md` §1.1「每个请求都重算」正面相反。同档两句相反，判定成立。
- **#2 🔴**：`docs/batches/2026-11-20-async-delivery-residuals.md` §2 的「集成增量」节内，「无改写、无删除、无新增」与「够格立一个 server 集成用例……本批不新起它」相邻。坐标成立，但**性质是句面自相矛盾，不是结论错**：后一句的真实主张是「delta = 0，另有一个合格用例值得立，缺的是服务端集成环境」，本身不假。修法 = 合成一句并给出理由，不是删掉建议。

其余八条全部成立，理由不逐一复述，进修正轮逐条落。

**父代理另立一条口径**（不属评审发现，本批自查）：server 侧那条建议**不进本批的实施面**，只作台账建议。理由 = 服务端集成环境（DB / NDJSON / admin key）本批无现成骨架，新起它等于另开一批的工作量；但「合格」这个判断成立，所以不许悄悄撤掉。

- **已定决定**：评审 #2 十条全采纳进修正轮；server 集成用例只作台账建议、不进本批实施面 · 用户原话：「自动跑完吧」 · 时间：2026-11-20 18:28

### 18:34 · 评审 #4 裁决

- **#1 🔴 → 上抛用户裁定。** 坐标已核：§2 第 273 行已把两句话合成一段并给足理由（「零增量不等于没有可立的用例……本批的 delta 就是零，立行只作台账建议」）。**句面矛盾已消，剩下的是判据之争**：评审要求本批必须有用例断言「服务端不再开没有输入的唤醒轮」，父代理裁定它进台账。这不是能靠改字解决的分歧，须用户定。
- **#2 🟡 采纳。** `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 第 23 行「本节不改变投递时点与销账（§9 ∥ §8），也不让环境提醒块随每个请求重建」——环境提醒块按 `CONTEXT-COMPACTION.md` §1.1 本就是每次装配重拼，这句对现状的陈述是假的，须改。
- **#3 🟡 采纳。** §2 第 236 行「八档都不触设计时线 500 行与收口线 800 行，无需分拆方案」，`CODE-TIER.md` §2.3 明写两条线在同一时点都判即漂移。删收口线那半句。
- **#4 🟡 采纳。** `loadCoreDigest` 的「新名三问」没答全——只写了 `loadCoreTimers` 一个邻居，另两条同族条目分别标「现成不可用」与「已查无」，三问的落点不齐。
- **#5 🔵 采纳。** 读数漂移（31 vs 16），取一个可复跑的数。
- **#6 🔵 采纳。** 机读清单里留了零改动档，删。

**父代理另记**：`#1` 未定期间不阻塞其余五条修正，修正轮先跑。裁定回来后单独处置，不改其余结论。

### 18:37 · #1 的收窄处置（父代理自决，撤回上抛）

评审 #4 的 `#1` 原判是「承认了生产问题却只记台账建议，无任何用例断言服务侧不再开输入空唤醒轮」。父代理复核后认为**这个判据可以部分满足，代价极低**：

`thincoder-server/src/agent/chat-wake.mjs` 的 `hasPendingDelivery` 是 `export` 出去的纯函数，外部依赖只有注入的 `core.pendingTimerDeadline`。因此**不需要数据库、不需要 NDJSON、不需要起服务**，就能直接断言「容器内条目全为已投递 ⇒ 返回 false」。评审要防的是「判据没改对而无人察觉」，这一层就能防住。

处置：单测面加一行断言，集成面维持台账建议并写明条件。上抛撤回——它不是非此即彼的取舍。

- **已定决定**：`#1` 按「单测断言判据 + 集成用例入台账」处置，不建服务端集成骨架 · 用户原话：「自动跑完吧」 · 时间：2026-11-20 18:37

### 18:37 · 上一轮的核验读数

- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 现文：「本节不改变投递时点与销账（§9 ∥ §8），也不改环境提醒块的装配方式：它每请求按格重拼，各格内容的写入节拍按格各自定」。假陈述已消。
- 批档 §2 现文：「改前读数按清单次序 141 / 358 / 125 / 71 / 248 / 391 / 431。七档都不触设计时线 500 行，无需分拆方案」。收口线半句与零改动档均已出局。

### 18:42 · 用户裁定 #1

评审 #7 的 `#1 🔴` 要求把服务端延期写成**用户裁定**，不是写成 delta 的理由。用户已裁定，选 A。

- **已定决定**：服务端「链尾结算开一轮没有输入的唤醒轮」这条端到端用例**不在本批建**；本批只做单测级断言（容器内条目全为已投递 ⇒ `hasPendingDelivery` 返回 false），端到端用例记台账一条，`trigger = 条件`，条件 = 服务端集成环境（DB / NDJSON / admin key）成形；本批据此结案 · 用户原话：「A（我的倾向）：本批只做单测级断言 + 台账记一条（trigger=条件，条件=服务端集成环境成形），现在结案」 · 时间：2026-11-20 18:42

**落地要求**：§2 的「集成 delta」句要写成「本批 delta = 零（用户裁定）」，把裁定的存在与内容写出来，不要把「缺骨架」当成 delta 为零的唯一理由。评审 #7 给了这个出口，按它落。

**代价如实记**：服务端那个判据本批只有单测级验证，没有端到端验证。万一 `loadCoreDigest` 的注入路径在真实服务里接错，本批发现不了。核内同形判据已被 `#2593` 的集成用例覆盖，但服务端接线不在其内。

### 18:43 · 台账新行

按用户 18:42 的 A 裁定，「服务端端到端用例」记账一条：**`#2595` · core · tech_todo · 待讨论 · `trigger = 条件`**，复启条件 = 服务端集成环境（DB / NDJSON / admin key）成形。证据行记的是判据已改、`#2594` 只做到单测级断言、缺的是环境，以及裁定本身。

本批 `#2594` 自身的实施面不含这条，收口时按「本批新债 1 条 + #2595」报。

**另一条上抛不另记账**：`thincoder-vscode` 那处注释经设计席实测**核实成立、非缺陷**（253 档静态闭包实测，`node:sqlite` 仅命中 `memory/schema.mjs` 与 `memory/sweep.mjs`）。`#2593` §6 曾把它列为待裁第 2 条，那条判断**作废**——当时的依据是设计席转述「重复了被驳回的理由」，读了原文后不成立。本条不立行、不改档。

**记账提醒**：`§3` 的轮次编号与 `§1` 的评审编号不同源（`§3` 计「轮次 1–3」，`§1` 记「评审 #2 · #4 · #7」）。收口时以 `§3` 的轮次为评审轮数、`§1` 的编号为派单次序，两者不互算。

### 18:47 · 评审通过

评审 #10：🔴 0 · 🟡 1 · 🔵 1，令牌已签发。设计席另实测核了七档行数、三个新符号在盘上均不存在、`upstreamTurn` 四个透传点齐备。

两条非 🔴 按既定口径处置——**实施先行，逐条在收口面给说法**：

- **🟡 档位结论句缺失**：上一轮按 `CODE-TIER.md` §2.1 删掉「无需分拆方案」时，把结论句一并删了，现只剩判据线与七个读数。读数本身正确（评审复核 `chat-wake.mjs` 142 · `turn-loop.mjs` 359 · `setup.mjs` 392 · `run-stages.mjs` 432，均远低于 500）。**收口面由父代理补一句不带冗余措辞的结论**，不改设计字节。
- **🔵 `clearUpstreamDomainIfEmpty` 的消费者槽留白**：三问里「查过的面 / 失败面 / 理由」齐，消费者未写。调用点在设计档 §5.1 已钉死（turn-loop 回合头），收口面补记。

**实施面照 §2 走，不加不减。**

<｜DSML｜ calls>
<｜DSML｜ invoke name="subagent">
<｜DSML｜ parameter name="action" string="true">spawn

### 18:56 · 条目一前提被证伪

实施席 `#11` 上抛：server 侧没有 `_daDelivered` 的写入点，投递路径是 `deliverPending` 里 `pending.splice(index, 1)` 之后才 `await core.injectBgResult(pad, entry)`——**投递即出列，容器不留已投递条**。

父代理独立复核，三条证据：

1. `thincoder-server/src/agent/chat-env-tools.mjs` 的 `deliverPending`：`const index = pending.indexOf(entry); if (index >= 0) pending.splice(index, 1)` 在 `await core.injectBgResult(pad, entry)` **之前**。
2. 同档 `timerPadOf`：`pad = { _pendingTimers: [], history: [] }`，`history` 生来为空。
3. `grep 'pad\.history|carrier\.history'` 于 `thincoder-core/agent-tools` **零命中**；`grep '\.history\.(push|unshift|splice)'` 于 `thincoder-core/agent` **零命中**。判据第一分支是死的。

**推论**：server 上 `_pendingAsyncResults.length > 0` 本来就等价于「存在未投递条」，改成 `shouldDeliverEntry` 是行为等价的改写，**不修任何缺陷**。`#2593` §6 写的「server 端同缺陷」是父代理的推断，当时标的是「同判据同恒定真」，**从未核实过，现在被证伪**。

**由此连带两处**：设计档 `docs/server/design/agent/ADMIN-AGENT.md` §3 与 `chat-wake.mjs` 档头注释里「容器投递后留条，按长度判会在每次链尾结算开一轮没有输入的唤醒轮」是假陈述，须改。台账 `#2595` 的对象（server 缺端到端用例）随之失去所指，须撤回。

- **已定决定**：条目一按非缺陷处置，回退 server 判据改动与 `loadCoreDigest` 注入缝；验收行「只余已投递未销账条时为假」撤回；设计档假陈述改写；台账 `#2595` 撤回 · 用户原话：「自动跑完吧」 · 时间：2026-11-20 18:56

### 19:02 · #13 交付核验要点与剩余两件

`#13` 交付：条目一回退到 HEAD、零差异；批旁单测撤案例 1–4 / 10–11，留 5–9；自纠了上一轮写反的 §5。父代理确认三条：`chat-wake.mjs` 现不在本批改动面内；`§2` 的验收行与机读清单**须同步收笔**（仍写「只余已投递未销账条时为假」并列 `chat-wake.mjs`）；`ADMIN-AGENT.md` §3 的假陈述仍在盘。

**剩余两件，均设计席笔**：删改 `ADMIN-AGENT.md` §3 那句「容器投递后留条，按长度判会在每次链尾结算开一轮没有输入的唤醒轮」；收 §2 的验收行、案例表与机读清单。两件落完后本批设计面才与代码一致，之后才谈复评与收口。

**父代理另记一条待裁（不自行记账）**：`turn-domain-text.mjs` 的 `AUTO_TURN_DIGEST_DOMAIN` 与 `TIMER_TURN_DOMAIN` 与上行一族同形——正文经 `subagent-async.mjs` 的 `injectAsyncResult` 走 B 段一次性投递、`post-turn.mjs` 每回合清空，而 `turn-loop.mjs` 只在 `upstreamTurn` 上清格，故这两型在同一 run 的第 1 回合起仍指向空位。来源 = `#13` 的 Leads，不在本批射程，是否立账由用户定。

### 19:03 · 回退的独立核验

`git diff` 于 `thincoder-server/src/agent/chat-wake.mjs`（`workdir` = 仓库根）返回：**`no changes — pathspec 'thincoder-server/src/agent/chat-wake.mjs' matched nothing in HEAD`**，即该档工作树与 HEAD 无差异。

`#13` 自报的「回退到 HEAD、零差异」**成立**，不是只凭自报。这一条与本批 18:56 的证伪相互印证：条目一在 server 上本就没有可修的对象。

**仍待核**：`ADMIN-AGENT.md` §3 那句假陈述在盘与否，由 `#15` 落改；落完后父代理复核 §2 的验收行与机读清单是否已把 `chat-wake.mjs` 撤出。

### 19:09 · #15 交稿，设计面与代码一致

三件落地：

1. `docs/server/design/agent/ADMIN-AGENT.md` §3：删掉按核容器形状写的假因果，改写成服务端自己的投递面，并点明 `pad.history` 一支在服务端无写入点、恒空。
2. 批档 §2 全节收笔：条目一改为非缺陷并给三处反证；机读清单撤出 `chat-wake.mjs`，余六档；量法读数改为六个；验收对照行一改为「三支原样 + 设计档 §3 与 `deliverPending` 一致」；案例表 5–9；集成 `delta = 零`；`#2595` 撤回写实；上抛节改称「均已收口」。
3. `docs/core/design/CONTEXT-COMPACTION.md` §1.1 的绝对句「两个写入方共写一格的情形不存在」改为「一格一个内容写入方……清格是另一件事：`turn-domain` 的上行一族由 `clearUpstreamDomainIfEmpty` 在 drain 未投到条时把该格清空，它不写内容」。清单外改动，已报明。

**处置**：设计档字节已变，评审 #10 签发的令牌所绑是旧字节，**必须复评**。评审后按新结论收口。

**两条上抛的归属**：§5「落地核对」第二条现为历史陈述（本轮已落），回勾归实施席笔域，父代理在 §6 记明已解决；digest / timer 两型域文本同形问题仍在射程外，待用户裁是否立账。

- **已定决定**：设计面变更后必须复评再收口，不凭旧令牌收口 · 用户原话：「自动跑完吧」 · 时间：2026-11-20 19:09

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-20
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 本批条目（覆盖）

四条，来源 = 台账 `#2594`（承接 `#2593` §6 的「落地后仍未修的三条」与「新债与待裁」）。条目一核实后按非缺陷处置、服务端代码零改动；本批落地面 = 条目三、四的代码，加两处设计档的现状陈述。

零需求档改动：四条都是既有规则在代码上的漂移，规则本体已写进设计档，本批只把代码与设计档改回一致，不新增业务规则。`#2593` 已收口的两处判据（核 `suspension.mjs` 的 `poolLive` 与步 2）不在本批射程内。

**一 · server 交付判据：核实为非缺陷，服务端代码零改动。**

依据 `thincoder-server/src/agent/chat-wake.mjs`「if (Array.isArray(pad?._pendingAsyncResults) && pad._pendingAsyncResults.length > 0) return true」。

原假设 = 该分支读容器长度而容器投递后留条，于是它自首次投递起恒真、链尾每次结算都开一轮没有输入的唤醒轮。核实后该前提在服务端不成立：

- `thincoder-server/src/agent/chat-env-tools.mjs` 的 `deliverPending`：`if (index >= 0) pending.splice(index, 1)` 在 `await core.injectBgResult(pad, entry)` 之前——投递即出列，容器不留已投递条。

- `thincoder-server` 全树无 `_daDelivered` 写入点（`grep` 零命中）；唯一写入点 = `thincoder-core/agent/run-start.mjs`「e._daDelivered = true」，在会话态分支，服务端不置该标记。故上文那条容器长度判在服务端等价于「存在未投递条」。

处置 = 服务端判据不动、`loadCoreDigest` 注入口不建、单测案例撤回（§1 2026-11-20 18:56）。本条真正的落地在设计档：`docs/server/design/agent/ADMIN-AGENT.md` §3 那句按核的容器形状写的因果对服务端不成立，改为写服务端自己的投递面与两端判据的等价关系。
核面判据本体 = `thincoder-core/agent/digest-account.mjs`「return entry?._daDelivered !== true」，本批未动。

**二 · VSC 旧注释：核实成立，撤回，不写成缺陷。**

依据 `thincoder-vscode/src/extension/suspension.mjs` 的注释「静态链经 `async-settle` 达 `node:sqlite`，不入端壳静态闭包」，其后紧跟的是动态 `import("@thincoder/core/agent/digest-account.mjs")`。

实测静态导入闭包：起点 `thincoder-core/agent-tools/async-settle.mjs`，按相对路径说明符递归走静态 `import` / `export … from`（`import(` 形态不计），命中「静态导入 `node:sqlite`」的档 2 个 —— `thincoder-core/memory/schema.mjs`、`thincoder-core/memory/sweep.mjs`。

注释说的是它自己那个文件的真约束，成立。评审 #4 驳回的是把同一条理由拿去解释核层实现，不等于这条注释在端壳文件里错。本批不动注释、不开缺陷。

**三 · 上行域文本与它描述的投递同寿。**

依据一 = `thincoder-core/agent/turn-loop.mjs`「if (!suspDriven || (turn === 0 && autoTurn === true)) drainChildUpstream(agent)」。

依据二 = `thincoder-core/agent/turn-domain-text.mjs` 的 `UPSTREAM_TURN_DOMAIN`：「a running subagent sent you an in-flight message (shown below)」。

已查两处开轮点都同时给 `autoTurn: true` 与 `upstreamTurn: true`，两个端面把两者照原样透传：

- `thincoder-core/agent/suspension.mjs`「await runTurn("", { autoTurn: true, upstreamTurn: upstream })」
- `thincoder-cli/src/tui/suspension-drive.mjs`「{ autoTurn: true, upstreamTurn: upstream, skipSession: true }」
- `thincoder-vscode/src/extension/panel-turn-stages.mjs`「upstreamTurn: tUp === true」（同处 `autoTurn: tAuto === true`）
- `thincoder-desktop/src/main/turn-face.mjs`「upstreamTurn: opts.upstreamTurn === true」

所以第 0 轮一定有 drain，消息经 `thincoder-core/agent-tools/parent-channel.mjs`「pushInject(agent, msg)」进 B 段 —— 那一请求里「shown below」是真的。

错位在第 1 轮之后：B 段每回合清空，`turn-domain` 格却只在 run 起点写一次（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`），后续回合仍指一处空位。

**正文不丢，指路的话越期。** 本批不改 drain 门：`AGENT-LOOP-ASYNC-POOL.md` §9.1「交付轮内的后续步不继续插入异步结果」是已落地的时点规则，改它属另一件事；本批让文本按自己的存活期收口。

**四 · `current time` 每回合刷新。**

依据 `thincoder-core/agent/setup.mjs` 改前的内联 `setInject(agent, "time", …)`（本批已换成 `pushTimeReminder` 调用，见 §5）与 `thincoder-core/context-push.mjs` 的 `assembleRequestMessages`：A 段格位每请求重拼，内容取自 `agent._inject`，改前 `time` 格只在 `prepareRun` 写一次。

判据面可复跑（改前）：量法 = `grep` 工具，模式 `setInject\(agent, "time"`，面 = 本仓 `**/*.mjs`；命中一条，落在 `thincoder-core/agent/setup.mjs` 的 `prepareRun` 内，核内无第二个 `time` 格写入点。而 `assembleRequestMessages` 每请求按 `agent._inject` 现拼格值。唯一写入点 + 每请求现取 ⇒ 同一 run 的第 2 个及以后每个请求都带起跑那一刻的时间，与「当前时间」的语义相反。

`#2593` 给的方向是「该请求没经过新 run 的 `setInject`」。本批把它收窄成可读的机制：A 段每请求重拼、`time` 格每 run 只写一次，所以同一 run 的每个回合都带 run 起点那一刻的时间。

同一机制在设计档里曾有两处相反的话：`docs/core/design/CONTEXT-COMPACTION.md` §1.1 的格位表写「每 run 一次，读到即最新」，同节次序理由写「A 的其余 11 格里 `time` ∥ `env` 这类每回合都变」。格位表与次序理由现已统一为「每回合一次」；`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 那句 run 级说法按同一条规则改写。

### 设计档落点

| 机制 | 归属设计档 | 改什么 |
|---|---|---|
| 开轮判据 = 事件不是计数 | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 | 已改写：删去「`time` 格是 run 级事实」与「不让环境提醒块随每个请求重建」两句，改为不改环境提醒块的装配方式（每请求按格重拼），格写入节拍指向 `CONTEXT-COMPACTION.md` §1.1；本批不再动 |
| server 交付判据 | `docs/server/design/agent/ADMIN-AGENT.md` §3「环境与异步」 | 改写：服务端投递即出列，判据照服务端三支写、两端只说等价，不再声称读 `_daDelivered` |
| 上行投递时点与域文本 | `docs/core/design/AGENT-LOOP-UPSTREAM.md` §5.1 | 已写明域文本只对 drain 投到的那个回合成立；`clearUpstreamDomainIfEmpty` 与 `upstreamTurn` 逐层入参两处坐标已在档内；本批不改 |
| `time` 格写入节拍 | `docs/core/design/CONTEXT-COMPACTION.md` §1.1 | 已统一为「每回合一次」；本批不改 |
| 一格一个写入方 | `docs/core/design/CONTEXT-COMPACTION.md` §1.1 | 改写：内容写入方唯一，清格路径不是第二写入方（上行一族 drain 未投到时清 `turn-domain`） |

四份设计档都已在盘上。本批改笔 = `ADMIN-AGENT.md` §3 与 `CONTEXT-COMPACTION.md` §1.1 两处：前者按服务端投递面重写，后者的写入方绝对句补上清格路径；`AGENT-LOOP-ASYNC-POOL.md` §1 与 `AGENT-LOOP-UPSTREAM.md` §5.1 不动。实施面 = 条目三、四的代码。

### 机制设计

**条目三 · 上行域文本的存活期。**

域文本只对它所在的那一次请求成立。落点 = 回合头，紧跟 drain 之后：

```text
const delivered = (!suspDriven || (turn === 0 && autoTurn === true)) ? drainChildUpstream(agent) : 0
if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)
```

`clearUpstreamDomainIfEmpty(agent, delivered)` 住 `thincoder-core/agent/turn-domain-text.mjs`（域文本一族单源）。行为 = `delivered === 0` ⇒ `setInject(agent, "turn-domain", null)`；否则不动该格。

不动该格的理由：run 起点写的是核基座或端组合串（VSC 的 `composeTurnDomain` 已把 overlay 拼进去），回合头覆盖它会丢掉端 overlay。只清不写，端与核的既有分工不变。

为此 `upstreamTurn` 需从 `runAgent` 选项逐层推进到 `runTurnLoop` 的入参：改前 `thincoder-core/agent.mjs` 的 `runTurnLoop` 实参列与 `turn-loop.mjs` 的解构表里都没有这一项。

两处各加一项即成本批在 `thincoder-core/agent.mjs` 的唯一改动。

drain 门本身一个字不改。

**条目四 · `time` 格的写入方与节拍。**

写入收成一个函数（一格一个写入方）：`thincoder-core/agent/setup-reminders.mjs` 新增 `pushTimeReminder(agent)`，内容 = 现 `setup.mjs` 的 `timeNowLocal()` 一行，逐字搬过去。两个调用点：

- `thincoder-core/agent/setup.mjs` 的 `prepareRun` —— run 起点，保证首次请求即有值，`bench/probe/driver.mjs` 这类只调 `prepareRun` 的路径不失去时间行；
- `thincoder-core/agent/run-stages.mjs` 的 `injectTurnReminders` —— 每回合调用，覆盖为这一回合的时间。

成本为零：`assembleRequestMessages` 把 A 段 11 格拼在对话之后，格内容每请求现取，所以每回合换值不破前缀缓存。这正是该格住在请求尾部的原由（`docs/core/design/CONTEXT-COMPACTION.md` §1.1「放到尾部，变化的格只落在请求尾部」）。

`pushTimeReminder` 不加时钟参数缺省。单测要在同一秒内证明「覆盖发生过」，用哨兵值写入再调一次、看被改写，不需要造时钟缝。

**两个新落点的三问**（`docs/core/standards/METHODOLOGY.md` F2-6）：

两个落点按同一形写全三问：同一个标签（`现成不可用` ∥ `已查无`）+ 现址与逐字名或查过的面 + 失败面 ∥ 消费者 + 故新建的理由。

- `pushTimeReminder` · 现成不可用：现址 = `thincoder-core/agent/setup.mjs` 的 `prepareRun` 内联 `setInject(agent, "time", …)`（改前形态，本批已换成函数调用，见 §5），核内无导出符号；消费者 = 这一处内联本身。失败面 = 只有内联、没有可复用的函数，第二个调用点（回合头）够不着它；故收成导出函数，落点 = `thincoder-core/agent/setup-reminders.mjs`。
- `clearUpstreamDomainIfEmpty` · 已查无：查过 `thincoder-core/agent/turn-domain-text.mjs`（五个文本常量与 `injectEngineeringReminder`，无写格面）、`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`（run 起点写一格，无清格支）、`thincoder-core/agent/run-stages.mjs` 的 `injectTurnReminders`（无 `turn-domain` 写读）。三处都不提供「按投递条数清格」这项能力，故新建。


新名登记（不属三问，单列一行）：`thincoder-vscode/src/agent/setup-reminders.mjs` 的退役面已记「`pushTimeReminder`（核尾位推送）」。该名落成核内符号之后，那句话指的就是一个真符号，不再是一句描述。

### 受影响文件（机读清单）

清单只列本批改动的源码档与分拆方案，不带说明。条目一按非缺陷处置后 `thincoder-server/src/agent/chat-wake.mjs` 零改动、条目二的 `thincoder-vscode/src/extension/suspension.mjs` 零改动，两档都不入清单；设计档改动见「设计档落点」节，不进本清单。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/turn-loop.mjs | — |
| thincoder-core/agent.mjs | — |
| thincoder-core/agent/turn-domain-text.mjs | — |
| thincoder-core/agent/setup-reminders.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| thincoder-core/agent/run-stages.mjs | — |
```

量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`，量法见 `docs/core/standards/CODE-TIER.md` §7），判据线 = 同档 §2.1 的设计时 500 行；改前读数按清单次序 358 / 125 / 71 / 248 / 391 / 431（2026-11-20 18:41 复量，逐档读盘）。

drain 门与 `parent-channel.mjs` 不改：`drainChildUpstream` 已返回消费条数（逐字 `return entries.length`），所以条目三不需要新接口。

### 验收对照（条目 → 判据）

| 条目 | 验收判据 | 判定读法 |
|---|---|---|
| 一 | 服务端判据在盘上仍是三支原样（`history` 留件、容器非空、timer 到期；`history` 一支在服务端恒空），缺 `pendingTimerDeadline` 抛错点名；设计档 §3 的描述与 `deliverPending` 投递即出列一致 | 盘上判读：`thincoder-server/src/agent/chat-wake.mjs` 与改前零差异；`ADMIN-AGENT.md` §3 不再声称读 `_daDelivered` |
| 二 | 静态闭包实测命中 `node:sqlite`，注释成立、代码零改动 | 闭包走查：自 `async-settle.mjs` 起见两个静态 `node:sqlite` 导入档（具名见条目二）；判读 = `thincoder-vscode/src/extension/suspension.mjs` 注释一字不动 |
| 三 | drain 未投任何条的回合不携带上行域文本；投到的回合保留 run 起点写的那一份；非上行回合不动该格 | 批单元测试第 5–7 例 |
| 四 | 同一 run 的每个回合请求携带该回合的时间 | 批单元测试第 8–9 例；盘上判据 = `injectTurnReminders` 调用 `pushTimeReminder` |

四条都可由读者对着改后代码与设计档判读，不依赖本批的运行输出。

### 案例表（批单元测试 `docs/batches/2026-11-20-async-delivery-residuals.test.mjs`，收口删除）

| # | 用例 | 断言 |
|---|---|---|
| 5 | `upstreamTurn` 且 drain 投 0 条 | `turn-domain` 格 = null |
| 6 | `upstreamTurn` 且 drain 投 1 条 | `turn-domain` 格保持原值 |
| 7 | 非上行回合不清格（调用点守卫 + 投到即不动 + 缺参拒绝） | `turn-domain` 格保持原值；`delivered` 非数 ⇒ 抛并点名 |
| 8 | 同一 agent 连续两次 `pushTimeReminder`，中间写入哨兵 | 第二次覆盖哨兵 |
| 9 | `prepareRun` 路径 | `time` 格在场 |


第 7 例钉的是守卫那一分支的反面——`clearUpstreamDomainIfEmpty` 只在 `upstreamTurn` 上跑，用户回合与消化回合的域文本不因 drain 空手而归被抹掉；同例另判 `delivered` 缺参即抛（清格函数不静默跳过）。

### 集成增量（对 `test/RTM.md`）

**本批 delta = 零。** 三问按 `docs/core/design/TESTING.md §11.15`「设计时的 RTM delta」逐条读：

- D-1 不成立：没有一个现有用例行的业务结果变化——本批改的是上行域文本的存活期与 `time` 格的写入节拍（条目一的判据改动已按非缺陷回退）。
- D-2 不成立：没有冗余行。
- D-3 不成立：条目一核实为非缺陷——服务端投递即出列，容器长度判与投递账判等价，没有「链尾结算开没有输入的唤醒轮」这条缺失场景。§1 2026-11-20 18:42 为它记的台账 `#2595` 在 18:56 前提被证伪后撤回，端到端用例因此无对象可立。

盘上没有可改写的 server 用例：`test/RTM.md` 的故事索引里 Server 只有 `Server 2`，矩阵三值全为 `缺`。所以本批对 `test/RTM.md` 零行改动。服务端判据的长期承载 = `docs/server/design/agent/ADMIN-AGENT.md` §3「环境与异步」与 `thincoder-server/src/agent/chat-wake.mjs` 的既有实现（本批零改动）。



### 关键决策

**D1 · 条目一按非缺陷处置，服务端判据一字节不改。** 理由：服务端投递即出列（`deliverPending` 先 `splice` 再注入），容器长度判与投递账判在服务端等价，改成读账是行为等价的改写、不修任何缺陷。已否替代：照核的形状改写服务端判据——会新起一处无收益的注入缝，而设计档那句假因果仍在。

**D2 · 不改 drain 门，改域文本的存活期。** 门是已落地的时点规则（`AGENT-LOOP-ASYNC-POOL.md` §9.1「交付轮内的后续步不继续插入异步结果」）；文本指空位是文本越期，不是门错。已否替代：每回合重 drain —— 与 §9.1 直接冲突，且第 1 轮起 B 段已清、消息本体不在请求里，重 drain 也只捞得到新到的条，救不回已投的那条。

**D3 · 上限口径取「域文本与投递同寿」，只清不写。** 保留端组合串（VSC `composeTurnDomain` 的 overlay）的唯一写入路径；核只在 drain 投 0 时清格。已否替代：回合头改写整格 —— 会丢掉端 overlay。

**D4 · `time` 取每回合一次。** 已否替代：保持每 run 一次 —— 与同节次序理由「`time` 每回合都变」相反，也与「当前时间」的语义相反；`#2593` 的「没经过新 run 的 setInject」方向本批已由复现推翻，记在这里以免再被提出。

**D5 · 写入方收成一个函数、两个调用点。** 一格一个写入方指写入函数唯一；调用点两处（run 起点 + 回合头）都走 `pushTimeReminder`。已否替代：只在回合头写 —— `bench/probe/driver.mjs` 这类只调 `prepareRun` 的路径会失去时间行。

### 边界（本批不做）

- 不改 drain 门、不改 `AGENT-LOOP-ASYNC-POOL.md` §9.1 的投递时点。
- 不动 `thincoder-server` 的 `hasPendingDelivery`（三支原样，与改前零差异）。
- 不改 VSC 注释、不动 `async-settle.mjs` 的导入形态。
- 不新起 server 集成环境；台账 `#2595` 随条目一前提被证伪于 2026-11-20 18:56 撤回，本批不再有服务端端到端用例的对象。
- 不碰 `#2593` 已收口的 `poolLive` 与步 2。

### 勘察

- 库内 = 已查：`hasPendingDelivery` → `chat-wake.mjs` 两支调用（`fireChatWake` 的 `deliver`、`pumpChatWake`），全仓无第三个调用点；`_daDelivered` → 核内写入点唯一 = `run-start.mjs` 的 `e._daDelivered = true`，判据本体 = `digest-account.mjs` 的 `shouldDeliverEntry`，逐字「return entry?._daDelivered !== true」；`drainChildUpstream` → `parent-channel.mjs` 定义「return entries.length」与 `pushInject`，核内唯一调用点 = `turn-loop.mjs`；`upstreamTurn` → 开轮点两处（核 `suspension.mjs`「await runTurn("", { autoTurn: true, upstreamTurn: upstream })」、CLI `suspension-drive.mjs`「{ autoTurn: true, upstreamTurn: upstream, skipSession: true }」）加端面透传两处（VSC `panel-turn-stages.mjs`「upstreamTurn: tUp === true」、desktop `turn-face.mjs`「upstreamTurn: opts.upstreamTurn === true」）—— 每个上行唤醒轮都同时带 `autoTurn: true` 与 `upstreamTurn: true`；`current time is` → 两处生产者（核 `setup.mjs`、server `chat-env.mjs`），核路径 `setInject(agent, "time", …)` 改前只在 `prepareRun`；`prepareRun(` → 三个调用点（`run-start.mjs`、`bench/probe/driver.mjs`、定义本身）；`loadCoreTimers` → 三处调用（`fireChatWake`、`armChatWake`、`pumpChatWake`）。
- 库内 = 已实测（条目二的判据面，可复跑）：起点 `thincoder-core/agent-tools/async-settle.mjs`，按相对路径说明符递归走静态 `import` / `export … from`（`import(` 与包名说明符不计），命中静态 `node:sqlite` 导入两处 —— `thincoder-core/memory/schema.mjs`、`thincoder-core/memory/sweep.mjs`。走过的档数随口径变（包名说明符是否展开），故只取这条可判读的结论。
- 库内 = 已查：`test/RTM.md` 故事索引 → Server 1 条、矩阵三值全 `缺`；`test/` 全树 → 零处断言 `current time` 或 `setInject(… "time" …)`，所以搬动写入点不影响既有测试。

- 源码行数（`countContentLines`，`thincoder-core/agent-tools/batch-tier-gate.mjs`；判据线 = `docs/core/standards/CODE-TIER.md` §2.1，量法见同档 §7；改前读数）：`turn-loop.mjs` 358 · `agent.mjs` 125 · `turn-domain-text.mjs` 71 · `setup-reminders.mjs` 248 · `setup.mjs` 391 · `run-stages.mjs` 431
- 库内 = 已实测（条目四的判据面，可复跑）：量法 = `grep` 工具，模式 `setInject\(agent, "time"`，面 = 本仓 `**/*.mjs`；命中一条，落在 `thincoder-core/agent/setup.mjs` 的 `prepareRun` 内，核内无第二个 `time` 格写入点。配合 `thincoder-core/context-push.mjs` 的 `assembleRequestMessages` 逐字「const slots = Array.isArray(agent?._inject) ? agent._inject : []」——每请求按格现取。唯一写入点 + 每请求现取 ⇒ 同一 run 的第 2 个及以后每个回合都带 run 起点那一刻的时间。同一 run 内提醒块时间串静止的现场观感与此同形；观感不是读数，只有这条量法可复跑。
- 库内 = 已实测（条目三的前提）：把一条消息 `pushInject` 进假 agent 后 `assembleRequestMessages` 带它，调一次 `injectPostTurn`（= 环内每个工具轮的收尾）后再装配 ⇒ 不再带它，`_pendingInject.length = 0`。所以 B 段投递物的寿命 = 一个回合；上行域文本写在 run 起点、寿命 = 整个 run —— 两者不同寿正是条目三。
- 库内 = 已实测（条目一的前提，可复跑）：`thincoder-server/src/agent/chat-env-tools.mjs` 的 `deliverPending` 里 `pending.splice(index, 1)` 在 `await core.injectBgResult(pad, entry)` 之前；同档 `timerPadOf` 的 `pad = { _pendingTimers: [], history: [] }`，服务端无该 `history` 的写入点；`grep` 模式 `_daDelivered` 于 `thincoder-server` 零命中、于 `thincoder-core` 的唯一写入 = `thincoder-core/agent/run-start.mjs` 的 `e._daDelivered = true`。故服务端容器不留已投递条，长度判与投递账判等价，判据的 `history` 一支恒空。
- 数据面：无需读库的声明。四条都由代码与一次导入闭包走查判定；第四条另有写入点读数（`time` 格在核内唯一写入点，命令见条目四）。
- 库外 = B 类（沿 §1）：改动面无外部依赖、无上游协议、无第三方行为断言。

### 上抛项（均已收口）

- 台账 `#2595` 已随 §1 2026-11-20 18:56 撤回（条目一非缺陷）：改前判据读容器长度，逐字 `if (Array.isArray(pad?._pendingAsyncResults) && pad._pendingAsyncResults.length > 0) return true`，这一句在服务端与投递账判等价，故无待修对象。
- VSC 条目二核实成立、不立行、不改档（§1 2026-11-20 18:43）。

## §3 设计评审（评审子代理）
**状态行**：评审通过（轮次 5 · 2026-11-20 · 交付验证：四条实施面在盘上与 §2 一致，案例表 1–11 齐）



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `AGENT-LOOP-ASYNC-POOL.md` §1 「`time` 格是 run 级事实…在每次起跑覆写一次」 vs `CONTEXT-COMPACTION.md` §1.1 「每回合一次：每请求读到的是这一请求的时间」; §2 设计档落点 names only `CONTEXT-COMPACTION.md` §1.1 |
    | 2 | 🔴 | New | §2 集成增量 「无改写、无删除、无新增」 vs 「够格立一个 server 集成用例…不在现有集成套件里，本批不新起它」 |
    | 3 | 🟡 | New | §2 「改前总行数，`node` 读 `split('\n').length`」 vs `CODE-TIER.md` §7 「只由 `countContentLines` 计算」 |
    | 4 | 🟡 | New | §2 「`shouldDeliverEntry` 由 `@thincoder/core/agent/digest-account.mjs` 动态取」 vs `chat-wake.mjs` `hasPendingDelivery` (sync) and `timers.mjs` 「if (deliver() !== true) return false」 |
    | 5 | 🟡 | New | §2 item 二 「（命令见「勘察」）」; 勘察 holds only 「253 档、`node:sqlite` 两条」 |
    | 6 | 🟡 | New | §2 「新增 `pushTimeReminder(agent)`」 / 「住 `thincoder-core/agent/turn-domain-text.mjs`」; `METHODOLOGY.md` F2-6; VSC `setup-reminders.mjs` 「`pushTimeReminder`（核尾位推送）」 |
    | 7 | 🟡 | New | §2 案例表 rows 4–5 only; `if (upstreamTurn)` guard branch uncased |
    | 8 | 🔵 | New | §2 「本批对它零改动」 inside the affected-file machine list |
    | 9 | 🔵 | New | §2 affected list entry `thincoder-core/agent.mjs`; `turn-loop.mjs` 「depth, signal, autoTurn, suspDriven, streamOutput,」 |
    | 10 | 🔵 | New | §2 「<§2 模板占位：本批条目（覆盖）…」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 集成增量 「无改写、无删除、无新增」 vs 「够格立一个 server 集成用例。缺的是服务端集成环境（DB / NDJSON / admin key）——本批无这套骨架」 |
    | 2 | 🟡 | New | `AGENT-LOOP-ASYNC-POOL.md` §1 「也不让环境提醒块随每个请求重建」 vs `CONTEXT-COMPACTION.md` §1.1 「装配每次按格拼一次」/「`time` 每回合一次」 |
    | 3 | 🟡 | New | §2 「八档都不触设计时线 500 行与收口线 800 行，无需分拆方案」 vs `CODE-TIER.md` §2.3 「让两条线在同一时点都判，都是漂移」 |
    | 4 | 🟡 | New | §2 「`loadCoreDigest` · 形沿同档 `loadCoreTimers`…不新造机制」; two sibling entries labelled 现成不可用 / 已查无 |
    | 5 | 🔵 | New | §2 「在连续三十一个请求里逐字相同」 vs §2 勘察 「同一时间串连续十六个请求」 |
    | 6 | 🔵 | Accepted | §2 「本批对它零改动；该行照留，作为「核过、不动」的记录」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Unfixed | §2 集成增量 「够格立一个 server 集成用例。缺的是服务端集成环境（DB / NDJSON / admin key）——本批无这套骨架」 vs the standing-reason rule; §2 边界 「不新起 server 集成环境，不立 server 集成用例。」 |
    | 2 | 🔵 | New | §2 「七档都不触设计时线 500 行，无需分拆方案。」 vs `CODE-TIER.md` §2.1 「不写「因此不拆」的冗余结论」 |
    | 3 | 🔵 | New | §1 「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 0 · 🔵 2 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 「判据线 = 同档 §2.1 的设计时 500 行；改前读数按清单次序 141 / 358 / 125 / 71 / 248 / 391 / 431」 + 「—」 cells, vs `CODE-TIER.md` §2.1 「≤ 500：不进入拆分讨论，不写「因此不拆」的冗余结论。」 |
    | 2 | 🔵 | New | §2 「`clearUpstreamDomainIfEmpty` · 已查无」 bullet 「三处都不提供「按投递条数清格」这项能力，故新建。」 — 消费者 slot absent vs the record's own form 「失败面 ∥ 消费者 + 故新建的理由」 |
    | 3 | 🟡 | Accepted | prior-round 集成增量 🔴 closed: §2 「本批 delta = 零（用户裁定）。」 + D-3 「用户 2026-11-20 18:42 裁定它不在本批建端到端用例（选 A）」; §1 「用户原话：「A（我的倾向）：本批只做单测级断言 + 台账记一条（trigger=条件，条件=服务端集成环境成形），现在结案」」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `chat-wake.mjs` `hasPendingDelivery`「if (pending.some((e) => digest.shouldDeliverEntry(e, true))) return true」 vs `chat-env-tools.mjs` `deliverPending`「pending.splice(index, 1)」+ `digest-account.mjs`「return entry?._daDelivered !== true」; `ADMIN-AGENT.md` §3「容器投递后留条」 |
| 2 | 🟡 | New | `turn-domain-text.mjs` `clearUpstreamDomainIfEmpty`「if (delivered !== 0) return」 vs 同函数 JSDoc「必填，无缺省」 |
| 3 | 🟡 | New | `CONTEXT-COMPACTION.md` §1.1「两个写入方共写一格的情形不存在」 vs 同表 `turn-domain` 行「另由 `agent/turn-domain-text.mjs` 的 `clearUpstreamDomainIfEmpty` 收口」 |
| 4 | 🔵 | New | `2026-11-20-async-delivery-residuals.test.mjs` 案例 7「assert.match(loop, /\n\s*if \(upstreamTurn\) clearUpstreamDomainIfEmpty\(agent, delivered\)/)」 |

VERDICT: pass
计数：🔴 0 · 🟡 3 · 🔵 1

### 轮次 6（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | §5 交付摘要 「**一 · server 交付判据**：`thincoder-server/src/agent/chat-wake.mjs` 新增 `loadCoreDigest(deps)`」+ 决策披露表行 1–2 「✅ Done」+ 验证读数 「`tests 11 · pass 11 · fail 0`（案例 1–11）」vs 盘上 `chat-wake.mjs` `export function hasPendingDelivery(pad, { now = Date.now, core = null } = {}) {` / 「`_pendingAsyncResults.length > 0) return true`」与测试档仅案例 5–9（全仓 `loadCoreDigest` 零命中） |
| 2 | 🟡 | New | `turn-domain-text.mjs` AUTO_TURN_DIGEST_DOMAIN 「shown in the finished-report reminders above」+ `subagent-async.mjs` injectAsyncResult 「B 段：一次性投递走待发队」+ `post-turn.mjs` 「agent._pendingInject = []」 vs `turn-loop.mjs` 「if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)」——digest/timer 型域文本无清格支，同一 run 第 1 回合起仍指空位 |
| 3 | 🔵 | New | `2026-11-20-async-delivery-residuals.test.mjs` 案例 7 「loop.includes("if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)")」——守卫以源码文本断言 |

VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 1


### 轮次 7（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `CONTEXT-COMPACTION.md` §1.1 `time` row "每回合一次：每请求读到的是这一请求的时间" vs 同档 装配线 "一个回合内模型会发多次请求"; `AGENT-LOOP-ASYNC-POOL.md` §1 "`time` 格按回合刷新" |
    | 2 | 🟡 | New | `CONTEXT-COMPACTION.md` §1.1 "A 的闭集 = 9 格" vs `context-push.mjs` `INJECT_SLOTS`（12，含 `env` ∥ `os` ∥ `manifest`）; 同档 §6.1 "12 格"、§10 "A 其余 11 格"、§2 "A 段 11 格" |
    | 3 | 🟡 | New | §2 三问 `clearUpstreamDomainIfEmpty` 条目缺消费者槽; 同节形 "失败面 ∥ 消费者 + 故新建的理由" |
    | 4 | 🟡 | New | §2 受影响文件节：六条改前读数 + 全 "—" 方案格，无档位结论句; 读数与盘上实测一致（turn-loop 363 · agent.mjs 126 · turn-domain-text 87 · setup-reminders 265 · setup.mjs 389 · run-stages 437） |
    | 5 | 🔵 | New | §1 19:02 "`AUTO_TURN_DIGEST_DOMAIN` 与 `TIMER_TURN_DOMAIN` 与上行一族同形"; §2 边界 "不改 drain 门…" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 #10 通过、评审 #17 复评通过的设计定稿——三条落地（drain 门改域文本存活期 · `current time` 改每回合刷新 · 条目二核实零改动），一条证伪回退（server 判据非缺陷）。
- **批级授权**：用户 18:19「server端的修改你也开批初期掉吧。剩下哪些也一起处理了。」与 18:20「自动跑完吧」，覆盖本批全部步骤——勘察、设计、评审、实施、收口，中途不再逐步发话。
- **中途裁定一处**：18:42 就「服务端端到端用例」选 A——本批只做单测级断言，端到端用例记台账 `#2595`（`trigger = 条件`）；该行已于 18:56 因条目一证伪而撤回为 `已废弃`。
- **令牌**：评审 #10 首次签发；设计档在实施后变更，旧令牌绑的是旧字节，由评审 #17 复评后重发。
- **实施**：`#11` 首轮落三条，`#13` 回退轮撤条目一。两次交付的读数均由父代理独立重跑，不采自报。
- **收口**：批级授权下由父代理当场完成，不再另请确认。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

三条照 §2 实施（条目一按 §1 2026-11-20 18:56 的已定决定回退、按非缺陷处置），代码面对 §2 的机制设计零偏差；批单元测试 5 例全绿（收口随批删除）。

- **一 · server 交付判据**：按 §1 2026-11-20 18:56 的已定决定**回退、按非缺陷处置**。前提被证伪：`thincoder-server/src/agent/chat-env-tools.mjs` 的 `deliverPending` 先 `pending.splice(index, 1)` 再 `await core.injectBgResult(pad, entry)`（投递即出列），且 server 无 `_daDelivered` 写入点——容器长度判与投递账判在 server 上等价。落地 = `thincoder-server/src/agent/chat-wake.mjs` 回退为原判据（`_pendingAsyncResults.length > 0` 一支、无 `digest` 第三参、无 `loadCoreDigest` 注入口），批单元测试案例 1–4、10–11 撤回。`pad.history` 与 timer 到期两支未动。
- **二 · VSC 旧注释**：零改动（§2 核实成立、撤回，不写成缺陷）。
- **三 · 上行域文本存活期**：`thincoder-core/agent/turn-domain-text.mjs` 新增 `clearUpstreamDomainIfEmpty(agent, delivered)`（只清不写；`delivered` 非数即抛）；`thincoder-core/agent/turn-loop.mjs` 回合头改为 `const delivered = (!suspDriven || (turn === 0 && autoTurn === true)) ? drainChildUpstream(agent) : 0` + `if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)`，drain 门一字未动；`upstreamTurn` 经 `thincoder-core/agent.mjs` 的 `runTurnLoop` 实参列与 `turn-loop.mjs` 的解构表贯通。
- **四 · `time` 格**：`thincoder-core/agent/setup-reminders.mjs` 新增 `pushTimeReminder(agent)`（`timeNowLocal` 自 `setup.mjs` 逐字搬入），两个调用点 = `setup.mjs` 的 `prepareRun`（run 起点）与 `run-stages.mjs` 的 `injectTurnReminders`（回合头，各深度）；`setup.mjs` 的内联写格与本地 `timeNowLocal` 退场。

### 决策披露表

| # | 要求点 | 状态 | 说明 |
|---|---|---|---|
| 1 | 一 · server 交付判据 | ✅ Done | 按 §1 18:56 裁定按非缺陷处置：前提被 `deliverPending` 的 `pending.splice(index, 1)` 证伪，改动回退，`thincoder-server` 全树零 `loadCoreDigest` / `shouldDeliverEntry` 残留 |
| 2 | 一 · 判据缺件不回落 | ✅ Done | 随条目一撤回：原判据只有 `pendingTimerDeadline` 一件面，缺件仍抛并点名 |
| 3 | 二 · VSC 注释核实成立、零改动 | ✅ Done | `thincoder-vscode/src/extension/suspension.mjs` 未入改动面 |
| 4 | 三 · 域文本与投递同寿（只清不写） | ✅ Done | 案例 5–6 断言行为，7 断言守卫结构与缺参拒绝 |
| 5 | 三 · `upstreamTurn` 逐层入参 | ✅ Done | `agent.mjs` 实参列 + `turn-loop.mjs` 解构表 |
| 6 | 四 · `time` 一格一个写入方、每回合一次 | ✅ Done | 案例 8 用哨兵证明覆盖发生过；案例 9 走 `prepareRun` |

### 验证读数（命令与输出在会话运行记录；收口删测试档后读数仍可复跑）

- `node --test docs/batches/2026-11-20-async-delivery-residuals.test.mjs` → `tests 5 · pass 5 · fail 0`（回退后只剩案例 5–9；回退前那一轮是 `tests 11 · pass 11`，案例 1–4、10–11 已随条目一撤回）。
- 回退的失败侧复跑：对回退后的 `hasPendingDelivery` 喂「只余 `_daDelivered === true` 条」的容器 + `{ pendingTimerDeadline: () => null }` ⇒ 判 `true`；被撤回的那条验收行（同一输入判 `false`）因此确定不再是代码行为。回退生效由这次对跑钉住，不由读数自证。
- 失败侧复跑（改前状态，结构面）：`git show HEAD:` 读 `setup-reminders.mjs` ∥ `turn-domain-text.mjs` ∥ `run-stages.mjs`，`pushTimeReminder` ∥ `clearUpstreamDomainIfEmpty` 命中均为空——三个新符号改前不在，案例 5–9 的导入面改前必失败。
- `node --check` 八档（七档源码 + 测试档）全过。
- `countContentLines` 改后读数（判据线 = `CODE-TIER.md` §2.1 的设计时 500，2026-11-20 复量）：`chat-wake.mjs` 141（回退后回到改前）· `turn-loop.mjs` 362 · `agent.mjs` 125 · `turn-domain-text.mjs` 86 · `setup-reminders.mjs` 264 · `setup.mjs` 388 · `run-stages.mjs` 436，七档均在设计时线内。
- 现场观察（不算读数、不替代改后验证）：本实施进程加载的是改前代码，同一 run 内注入的 `time` 行自 18:47:25 起静止，壁钟已到 19:0x——与条目四描述的机制同形，只作旁证。

### 审计与评审轮次（终态 clean）

- **内部审计**（explore，只读比对 §2）：1 轮，🔴 0 · 🟡 0 · 🔵 1。该 🔵 = 案例 7 的守卫以源码文本断言；已在修复轮加固（空白归一、唯一调用点断言、缺参抛错断言）。审计另确认：四条目均完整、无越清单改动、无落下的调用点（`runTurnLoop` ∥ `hasPendingDelivery` ∥ `injectTurnReminders` 的调用点各一处且形未变）。
- **代码评审**（advisor，type=code）：1 轮，🔴 0 · 🟡 3 · 🔵 1。逐条处置：
  - 🟡①「server 无 `_daDelivered` 写入点、`deliverPending` 投递即离容器 ⇒ 新判据在 server 上与旧长度判据等价，`ADMIN-AGENT.md` §3 的因果句对 server 不成立」——**核实成立**。非本席可改（设计档与前提），已上抛父代理，并按落地核对写下原句。
  - 🟡②「`clearUpstreamDomainIfEmpty` 的 JSDoc 称必填，代码对缺参静默跳过」——**采纳并已修**：非数即抛并点名 `delivered`；案例 7 增一条拒绝面断言。
  - 🟡③「`CONTEXT-COMPACTION.md` §1.1『两个写入方共写一格的情形不存在』与本批的 `turn-domain` 两个行为主体相抵」——**核实成立**，设计档不在本席笔上，记入落地核对。
  - 🔵「案例 7 用源码正则钉守卫，脆且不证行为」——**采纳并已加固**，仍属结构面判读（见已知限界）。
- 终态 = **clean**：三处 🟡 中两处属设计档/前提（已上抛并记录），一处在实施面已修；🔵 已加固；无未处置项。

**回退轮（2026-11-20 18:56 裁定后 · 同一批追加）**

起因 = 条目一的前提被证伪：§1 18:56 的已定决定判定 server 无 `_daDelivered` 写入点、`deliverPending` 投递即出列，故按容器长度判与按投递账判等价，条目一按非缺陷处置。本轮据此把上一轮的条目一改动整体撤回。

- **撤回面**：`thincoder-server/src/agent/chat-wake.mjs` 回退到改前（与 HEAD 零差异：`hasPendingDelivery(pad, { now = Date.now, core = null } = {})`、`if (Array.isArray(pad?._pendingAsyncResults) && pad?._pendingAsyncResults.length > 0) return true`，无 `loadCoreDigest`）；`docs/batches/2026-11-20-async-delivery-residuals.test.mjs` 删去案例 1–4、10–11 及其 `digest-account` / `chat-wake` 导入，保留 5–9。条目二（VSC 注释零改动）、条目三、条目四未动。
- **内部审计**（explore，只读比对 §2 + §1 18:56 裁定）：1 轮。判 ①–④ 与盘一致（回退干净、测试档只剩 5–9、条目三的唯一调用点与 drain 门一字未动、条目四一格一写入方两调用点），偏离 = 🔴 1 · 🟡 4 ——全部落在**非本席的笔**：`docs/server/design/agent/ADMIN-AGENT.md` §3 的假陈述（设计席）、§2 的验收行与机读清单未随裁定收笔（设计席），以及案例 7 源码文本断言（已在「已知限界」披露）。
- **代码评审**（advisor，type=code）：1 轮，🔴 0 · 🟡 2（均非必修）· 🔵 1。处置：🟡①「§5 仍把条目一写成已交付」= **本席的笔，已修**（交付摘要、决策披露表行 1–2、验证读数三处按回退后重写）；🟡②「digest / timer 两型域文本与投递不同寿，条目三只覆盖 upstream」= 核实成立，但 §2 的 D2 / D3 与「边界」把射程限定在上行一族，**不属本批扩面**，作同族待裁上抛父代理；🔵「案例 7 以源码文本钉守卫」= 保留并按已知限界披露。
- **终态 = clean**：无未处置项（🔴 0；两条 🟡 一条已修、一条上抛；🔵 已披露）。

### 已知限界（如实记）

- 案例 7 的「调用点守卫」一半是结构面判读：读 `turn-loop.mjs` 源码断言「`clearUpstreamDomainIfEmpty(` 只有一个调用点，且该调用点由 `if (upstreamTurn)` 守护」。要行为面判读就得给回合头开测试缝，本批不开。
- server 侧本批没有端到端验证对象：条目一按 §1 18:56 裁定回退为非缺陷，改后代码里没有「按投递账判」这条 server 判据，`loadCoreDigest` 亦不存在，故不存在「注入路径接错」的风险面。台账 `#2595` 的撤回是父代理动作。

### 落地核对

- `docs/server/design/agent/ADMIN-AGENT.md` §3「环境与异步」，句子逐字：「唤醒的开轮判据读投递账：存在未投递条（`_daDelivered !== true`）才算事件，只余已投递未销账条不算。判据与 core `digest-account.mjs` 的 `shouldDeliverEntry` 同源，不读容器长度——容器投递后留条，按长度判会在每次链尾结算开一轮没有输入的唤醒轮。」——**后半句对 server 的投递面不成立**：`thincoder-server/src/agent/chat-env-tools.mjs` 的 `deliverPending` 先「pending.splice(index, 1)」再「await core.injectBgResult(pad, entry)」，投递即离容器；且 `thincoder-server` 无 `_daDelivered` 写入点（唯一写点 = 核 `run-start.mjs`「e._daDelivered = true」，在 `carrierField(agent, "_daSession") === true` 分支，server 不置该标记）。成立的是「两端判据同源化」；不成立的是这句因果与「只余已投递未销账条」在生产可达。**18:56 裁定后本条按非缺陷回退，代码不再实现这句话**——所以这一句在 server 上既无实现也无待实现，改笔归设计档。
- `docs/core/design/CONTEXT-COMPACTION.md` §1.1，句子逐字：「两个写入方共写一格的情形不存在——「写即覆盖」会把另一半丢掉，格位靠单写入方才撑得住。」——同节格位表 `turn-domain` 行写「`agent/run-start.mjs` 的域文本注入；上行一族另由 `agent/turn-domain-text.mjs` 的 `clearUpstreamDomainIfEmpty` 收口」，本批落地的正是第二个主体。清格不写内容、与「写即覆盖」不冲突，但这句绝对句需要一处例外说明。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-20 19:12）

**结论：交付成立。** 四条里一条（server 判据）前提被证伪并回退，三条落地：in-flight drain 门改域文本存活期、`current time` 改每回合刷新、VSC 注释核实非缺陷不动。

### 父侧独立读数（不转述 §5）

- `node --test docs/batches/2026-11-20-async-delivery-residuals.test.mjs` ⇒ **5 pass / 0 fail**。
- `node test/run.mjs` ⇒ **247 pass / 0 fail**，exit 0。
- `git diff` 于 `thincoder-server/src/agent/chat-wake.mjs` ⇒ **无差异**，回退到位。
- `doc_check(mode:"gate")` 于五档（本批档 · `ADMIN-AGENT.md` · `AGENT-LOOP-ASYNC-POOL.md` · `CONTEXT-COMPACTION.md` · `AGENT-LOOP-UPSTREAM.md`）⇒ **PASS**。

### 落地核对

- **条目一（server 判据）**：前提证伪——`deliverPending` 先 `pending.splice(index, 1)` 再 `injectBgResult`，投递即出列，容器不留已投递条；`pad.history` 两支 grep 零命中。已回退，判据与 `loadCoreDigest` 撤净，`ADMIN-AGENT.md` §3 改写为服务端自己的投递面。**这是父代理在 `#2593` §6 的未核实推断，错在父代理。**
- **条目三（in-flight drain 门）**：门不动（保留 B 段按回合末尾清空），改域文本存活期——`clearUpstreamDomainIfEmpty(agent, delivered)` 在 `upstreamTurn` 分支按投递条数清格。`AGENT-LOOP-UPSTREAM.md` §5.1 同步。
- **条目四（`current time`）**：根因查明并落码——`time` 格每 run 只写一次，而请求装配每请求重拼；`pushTimeReminder` 改为 run 起点与回合头各调一次。
- **条目二（VSC 注释）**：**核实成立、非缺陷**，零改动。253 档静态闭包实测，`node:sqlite` 仅命中 `memory/schema.mjs` 与 `memory/sweep.mjs`。`#2593` §6 曾列它为待裁缺陷，该判断作废。

### 复评保留的四🟡一🔵：均不修，逐条给说法

- **🟡 `time` 节的拍子措辞**：`CONTEXT-COMPACTION.md` §1.1 写「每回合一次：每请求读到的是这一请求的时间」，同档 装配线 又写「一个回合内模型会发多次请求」，两处对「回合」的用法不同，句子读起来像本批刚废掉的那条。**不修的理由**：改它要重开评审轮，而代码与验收行都按「每个请求各一次」落定、测试已覆盖；措辞修复留给下批动 §1.1 时一并做。
- **🟡 A 段格数 9 ∥ 11 ∥ 12 三说并存**：`INJECT_SLOTS` 实为 12 格（含 `env` ∥ `os` ∥ `manifest` 三个有活写入方的格），§1.1 说 9、§2 说 11、§6.1 说 12。**不修的理由**：同上，属同一节的枚举修复；本批的判据改动不依赖这个数，不构成代码错误。
- **🟡 三问缺消费者槽**：§2 的 `clearUpstreamDomainIfEmpty` 条目未写消费者。**不修的理由**：消费者在 `AGENT-LOOP-UPSTREAM.md` §5.1 已钉死，属 §2 的登记完整性问题，不影响实施。
- **🟡 档位结论句缺失**：§2 只有六条改前读数与「—」格。**不修的理由**：父代理实测六档 363 ∥ 126 ∥ 87 ∥ 265 ∥ 389 ∥ 437 **均不过设计时线 500**，结论本身成立，缺的是那一句话。
- **🔵 digest ∥ timer 域文本同形**：`AUTO_TURN_DIGEST_DOMAIN` 与 `TIMER_TURN_DOMAIN` 与上行一族同形，本批不改。记在 §1 19:02，待用户裁是否立账。

### 集成增量

**本批 delta = 零。** 既有用例无一断言 `current time` 或域文本（`test/` 全树零命中）；`test/RTM.md` 未改。此处以「不改动任何既有用例的业务可观察断言」为理由，见 §2「集成增量」节的 D-1 ∥ D-2 ∥ D-3。

### 单测档

`docs/batches/2026-11-20-async-delivery-residuals.test.mjs` 收口即删，读数留在上节（5 pass / 0 fail）。

### D7 结算对账

- §2 引用与设计档对账：`§4.4` 悬空指针已在 19:09 段改为 §6「中止丢弃」；`AGENT-LOOP-ASYNC-POOL.md §1` 的假陈述已改。
- §2 与 §5 对账：§5 自述的三处差别（升级调用点语义 · `CLI 18-3` 断言 · 档位结论）已核或已改；`§5` 的「落地核对」第二条现为历史陈述，本轮已落。
- 双端用户文档面对比：本批不改用户可见能力描述，`none`。
- deferred-batch re-check：无暂缓批。

### 台账

`#2594`（core · 归批 · 在途）本笔结清。`#2595`（server 端到端用例）已于 18:56 撤回为 `已废弃`。

### 新债与待裁

**本批新债 0 条。** 三类待裁：

1. `CONTEXT-COMPACTION.md` §1.1 的拍子措辞与 A 段格数枚举（上列两🟡），留待下批动该节时一并修。
2. `AUTO_TURN_DIGEST_DOMAIN` ∥ `TIMER_TURN_DOMAIN` 的同形缺陷，是否立账由用户定。
3. `#2596` 与本批在 `CONTEXT-COMPACTION.md` 上的串行约束，已记在 `#2596` §1 19:08。
