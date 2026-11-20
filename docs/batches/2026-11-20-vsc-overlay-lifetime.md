# 2026-11-20 · vsc-overlay-lifetime
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 来源 = 用户 2026-11-20 23:34「VSC端那个你也处理了吧。处理前，先提交代码。」，承接 #2597 §6「新债与待裁」第 1 条。。
> 台账 = #2598（core · 归批）。前情 = 2026-11-20-empty-auto-turn-gate.md §6（已收口 2026-11-20）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 99dd10b5d83060c0d55f58e0ffe62e6f7a3b08d6
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求

`#2597` 让域文本只活一个请求，副作用是 VSC 端的呈递纪律 overlay 跟着一起消失。本批把它拆出来，给它自己的存活期。

**用户要的**：advisor ∥ consult ∥ escalate 三族呈递纪律在同一 run 的第 2 个及以后请求里仍然在场；触发文本仍然只活一个请求。

**为什么必须分家**：两者生命周期不同。基座回答「这一轮为什么开始」，只有第 1 个请求成立；overlay 回答「结果拿到之后怎么呈递」，整个 run 都成立。塞在同一格里，只能一起活或一起死。

## 已定决定

- **已定决定**：overlay 与域文本分居两格，各自的生命周期独立；不改呈递纪律的内容 · 用户原话：「VSC端那个你也处理了吧。处理前，先提交代码。」 · 时间：2026-11-20 23:36
- **已定决定**：提交先于本批动工，已完成（`9d15c428`，124 档 9061 增 701 删）· 同上 · 时间：2026-11-20 23:36

## 自动推进行

- **自动推进**：已授权 · 范围 = 本批 #2598 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 起算 2026-11-20 23:36 · 用户原话：「VSC端那个你也处理了吧。」

## 勘察

**库内 = 已查**：

- `turn-domains VSC_TURN_OVERLAY composeTurnDomain` → `thincoder-vscode/src/agent/turn-domains.mjs` 全档 43 行，组合点与 overlay 常量本体。
- `域文本 overlay 各轮恒在场` → `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6。

**库外 = B 类**：改动面 = `thincoder-vscode/src/agent/turn-domains.mjs` ∥ `thincoder-core/context-push.mjs` ∥ `thincoder-core/agent/run-start.mjs` ∥ `thincoder-vscode/src/agent/setup.mjs`；外部断言 = 零。

## 父代理已核的事实（设计席不必重查，但可复核）

- **overlay 的内容**：`VSC_TURN_OVERLAY` 逐字为 `"(async advisor review reports: present the findings and suggested fixes verbatim — do not apply them; consultation reports: present each reply verbatim with your per-reply adoption judgment as text — do not apply anything; escalate reports: summarize the merged post-op work — further changes need a user message)"`。三族呈递纪律，端侧自持。
- **组合形态**：`composeTurnDomain` 把 overlay 落在基座正文之后、闭合 `]` 之前，返回**一个字符串**。调用点在 `thincoder-vscode/src/agent/setup.mjs`（prepareRun 之前写 `opts.turnDomainText`）。
- **写入与清格**：核 `thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 把该串写进 `turn-domain` 格；`#2597` 落地的 `clearTurnDomainIfEmpty(agent, turn)` 从 `turn ≥ 1` 起把整格写 `null`。
- **设计档现有一句为假**：`AGENT-LOOP-ASYNC-POOL.md` §8.6 写「端 overlay 拼在基座收尾 `]` 之前，各轮恒在场」。`#2597` 之后，自动回合从第 2 个请求起它并不在场。**本批必须改这一句。**

## 边界

- 不改 advisor ∥ consult ∥ escalate 三族的呈递纪律内容一个字。
- 不改核基座三篇文本，不改三族选择序（`upstreamTurn` 优先、次 `timerTurn`、余 digest）。
- 不改投递时点与销账。
- 不让 overlay 进入核侧静态闭包（端自持）。
- 不把 overlay 挪进提示词面——那是另一种承载，需独立判断。

## 验收方向（设计席据此写可判验收）

1. 同一 run 的第 2、第 3 个请求里，三族基座句**不在场**，overlay 句**在场**。
2. 第 1 个请求里，overlay **恰好出现一次**——不得一处拼进基座、另一处又独立写一遍。
3. 用户回合两格都不挂（与今日行为一致，不改）：`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 里 `let text = null` 与 `if (autoTurn || upstreamTurn)` 是唯一闸门，用户回合两格写 `null`。端 `setup.mjs` 第 324 行无条件算 `composeTurnDomain`，核侧闸门丢弃该值——**用户回合从来没有 overlay**。

- **已定决定**：用户回合不挂 overlay，与今日现状一致，本批不改这一行为 · 父代理实读 `run-start.mjs` 的 `pushTurnDomainText` 后裁定（§1 原第 3 条写错，已改）· 时间：2026-11-20 23:41
4. `AGENT-LOOP-ASYNC-POOL.md` §8.6 的「各轮恒在场」改为与新机制一致的表述。

### 23:38 · 父代理补核两个坐标，已送设计席

- **用户追加授权**：用户原话「这个问题你自动跑完吧。」· 时间：2026-11-20 23:34。授权状态不变（本批全步已授权），覆盖设计 → 评审 → 必要修正 → 实施 → 收口。
- **端调用点**：`thincoder-vscode/src/agent/setup.mjs` 的 `opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)`。
- **核槽位表现为 9 格**：`thincoder-core/context-push.mjs` 的 `INJECT_SLOTS` = `compaction-summary ∥ tasks ∥ plan ∥ work-state ∥ peer ∥ time ∥ mode ∥ turn-domain ∥ editor`。`#2596` 已退役 `env`、`os`、`manifest`。
- **fail-loud 现成**：同档 `setInject` 对未知格直接抛错，无默认。
- **两处注释会变假话**：同档第 12 行「固定 9 格」与第 275 行「其余 8 格并成一块」。加槽必须同轮改，属 D11。

### 23:44 · 用户指出未修彻底，父代理核实后确认成立：范围加一条

**用户原话**：「那就说明你上一次处理这个问题没处理彻底啊！这个bug还没有完全消解，还得继续努力啊！」

**`#2597` 砍错了一道门。** 我 23:03 的理由是「日志 10 条 `pendingN=0` 全 `upstream=true`，消化轮总有东西可投，起跑期门没有场景」。这个推论用的是 `pendingN`（容器长度）冒充「本轮投了几条」。

**核实的坐标**（`thincoder-core/agent/digest-account.mjs`）：

```js
export function shouldDeliverEntry(entry, autoTurn) {
  if (autoTurn !== true) return false
  return entry?._daDelivered !== true
}
```

已投递条目**留在容器里但被跳过**。故 `pendingN ≥ 1` 而本轮报告投 0 条可达，此时只投账目要求行（`run-start.mjs` 的 `if (ids.length > 0) pushInject(digestAccountRequirement(ids))`），而域文本仍写「reports are on top」。

**日志证明不了它发生过**：事件表只有 `digest:start` ∥ `digest:end` ∥ `ev:settled` ∥ `turn:start` ∥ `turn:end`，没有投递计数。故处置是「代码可达、日志无字段」，不是「已观测到」。

- **已定决定**：起跑期域文本按**实际注入的报告条数**判，报告 0 条 ⇒ `turn-domain` 写 `null`；账目要求行不计入该数 · 父代理据用户指正与 `shouldDeliverEntry` 源码裁定 · 时间：2026-11-20 23:44
- **已定决定**：本批对象扩为「自动回合的域文本不说假话」，两半同函数、同批文件、同轮评审，不分两批 · 同上 · 时间：2026-11-20 23:44

**验收方式**：日志给不了证据，只能用构造证明——造一个只有已投递未销账条目的容器，断言 `turn-domain` 为 `null` 且账目行在场；反向造一条未投递条目，断言基座在场。**红侧必须验**：停用判据后同一用例转红。

**与需求 `AGENT-LOOP.md` §2.3「轮首说明不得为空」的关系须在设计档 §8.6 写明**：该条补救是「写不出触发源的回合不该开」，而此轮触发源是账目行、就在消息里，域文本空不等于触发源不存在。

### 23:47 · 用户裁定：已投递未销账的条目不得注入，设计重做

**用户原话**：「所以，这个设计需要重新做。已投递未销账的条目不能注入！」

评审 `#2` 已撤销（其对象是旧设计，已过时）。

#### 上一轮我又判错一处，先记账

我 23:44 说「容器长度 ≥ 1、报告投 0 条可达」，依据是 `shouldDeliverEntry` 会跳过已投递条目。**这条推理漏了开轮门**：

```js
function hasUndeliveredEntry(carrier) {
  return pending.some((e) => shouldDeliverEntry(e, true))
}
```

开轮判据用的就是 `shouldDeliverEntry`，**不是容器长度**。容器全是已投递条目时 `hasUndeliveredEntry` 为 false，**这一轮根本开不出来**。我连续两轮拿 `pendingN` 冒充别的数。

**修正后的事实**：0 报告消化轮的唯一可达场景 = 注入抛错（`_daDelivered` 未置、条目留容器）。

#### 裁定

- **已定决定**：已投递未销账的条目不得注入——账目要求行（`digestAccountRequirement(ids)`）与由此产生的 `pushInject` 退场 · 用户原话：「已投递未销账的条目不能注入！」 · 时间：2026-11-20 23:47
- **已定决定**：本批设计重做，不由旧设计修补 · 同上 · 时间：2026-11-20 23:47

#### 已向用户报明的代价

`accountDigestRound` 的销账判据是模型输出含 `[digest-ack #id digested]`。要求行是唯一每轮提醒「哪些 id 未销账」的载体（报告只投一次）。删掉后销账退化为：未销账 ⇒ `_daMissRounds` 每轮 +1 ⇒ 满 `DA_MISS_LIMIT = 4` 升级 ⇒ 升级第四步**重新注入报告全文**。**即销账从「每轮提醒」变成「四轮后靠升级兜底，且兜底会再投一次全文」。** 用户已知悉并坚持此裁定。

#### 连带面（设计席须一并处置）

- `digestAccountRequirement` 与 `helpers.mjs` 的 `DIGEST_ACCOUNT_DOMAIN` 失去唯一调用者，按「写不出场景的防御支要删」处置，不留死代码。
- 设计档 §8.2「账目要求行」整段与 §8.6 引用该行的段落同步改。
- 判据三 `clearDigestDomainIfNoReport` 的场景收窄为**注入抛错**一条，必须在 §8.6 点名该场景；点不出来则删除本条。

### 23:49 · 用户改裁：账目要求行保留，撤回删除

**用户原话**：「那就还留着，这个代价不合适。」

23:47 那条「已投递未销账的条目不得注入」**撤回**。用户看到代价后改判：销账退化为四轮后靠升级兜底、且升级会重投全文，不划算。

- **已定决定**：账目要求行保留——`run-start.mjs` 的 `if (ids.length > 0) pushInject(agent, … digestAccountRequirement(ids))` 一行不动，`digestAccountRequirement` 与 `DIGEST_ACCOUNT_DOMAIN` 不是死代码 · 用户原话：「那就还留着，这个代价不合适。」 · 时间：2026-11-20 23:49
- **已定决定**：撤回 §1 23:47 那条「不得注入」，本批不做该项删除 · 同上 · 时间：2026-11-20 23:49

**设计范围回到 `#1` 交付的那一版**：`run-overlay` 独立一格 + 判据三 `clearDigestDomainIfNoReport`。`#3` 已收到反转指令。

**判据三的场景须重新写准**：开轮判据 `hasUndeliveredEntry` 走 `shouldDeliverEntry`，容器全为已投递条目时开不出轮。故 `reportCount === 0` 且轮子开了只有两条路径——注入抛错（已确认）、开轮与起跑之间条目消失（待核）。**第二条核不可达就只写第一条；两条都点不出就删判据三。**

### 23:44 · 用户定口径：没有需要投递的内容时就不要投递

**用户原话**：「但是仍然要保证没有需要投递的内容时就不要投递。」

**⚠ 本段已被 23:56 裁定取代，保留仅为过程记录：判据三 `clearDigestDomainIfNoReport` 已整条删除。**

取代理由：判据三真正生效的场景是「消化轮撞帽续跑」，而处置应在**写入侧**——续跑段根本不写消化基座（`pushTurnDomainText` 闸门含 `!resume`），不是写了再清。判据三因此无场景，删除。

- **已撤回（2026-11-20 23:56）**：域文本只在**本轮实际注入报告 ≥ 1** 时出现、账目要求行不计入该数——这套判法要靠判据三，而判据三已删，故一并作废。
- **已撤回（2026-11-20 23:56）**：撤回「两条场景都点不出就删判据三」——同一原因作废。

**父代理一处引用错误，此处更正**：本段曾写「续跑段的起因由 `TURN-CAP-CONTINUE.md` 的续跑提醒承载」。**该文档不含「提醒」∥「轮首」∥「续跑提示」任何一处，核内也没有续跑提醒注入**——父代理未核该档即把它当依据引用。正确依据见 23:56 的更正行。

### 23:52 · 设计席驳回父代理一条验收要求，父代理核实后接受

**驳回内容**：父代理要求「构造注入抛错路径，断言 `turn-domain` 为 `null`」。

**父代理实读核实，驳回成立**：

- `thincoder-core/agent.mjs`：`const { … } = await beginRun(…)` 在第 98 行，`let thrownError = null` 在 102 行，`try {` 在 104 行——**`beginRun` 在 `try` 之外被 await**。
- `thincoder-core/agent/run-start.mjs`：`await deliverSettledAsync(…)` 在第 203 行，`await pushTurnDomainText(…)` 在第 217 行。

故注入抛错 ⇒ `beginRun` 整体抛出 ⇒ 域文本根本没写到 ⇒ 格子里留的是上一轮的旧值，**不是 `null`**。原验收条在该代码上不可判定。

- **已定决定**：验收改为构造式单测——直接驱动 `pushTurnDomainText` 并注入 `reportCount = 0`，断言 `null` ⇒ 停用判据三后转红；不再断言「注入抛错后格子为 null」· 父代理实读 `agent.mjs` 与 `run-start.mjs` 时序后裁定 · 时间：2026-11-20 23:52

**设计席另查实**：「开轮与起跑之间条目消失」路径不可达，排查面为三处 `splice`——`run-start.mjs` 的 `deliverSettledAsync`（同轮内第 203 行先于开轮判据，无窗口）、`accountDigestRound` 的销账 splice、`escalateUndigested` 的第 ③ 步。父代理未独立复核后两处，**记 `unverified`**。

**设计席自报「未做」一项**：中止轮清 `turn-domain`（abort / thrownError / 撞帽路径上把该格写 null），判为对 30 秒 ~10 分钟窗口过度防御，未落。父代理认可其不在本批范围，**作为观察留在此处，不立新债**——该格无请求时无人读。

### 23:56 · 评审 #4 的 🔴 成立，父代理改判：判据三删除，写入侧挡续跑

**评审指出**：判据三真正生效的场景是「消化轮撞帽续跑」，而设计席 23:52 已判该场景为过度防御、本批不做。

**父代理实读核实，成立**（`thincoder-cli/src/tui/agent-turn.mjs`）：

```js
for (let resume = false; ; resume = true) {
  await runAgentImpl(agent, text, callbacks, { …, resume, autoTurn, upstreamTurn, timerTurn, suspDriven: true, consumeQueuedInput })
```

续跑重新完整进 `beginRun`，`autoTurn` 原样带着。`deliverSettledAsync` 无未投条目 ⇒ `reportCount = 0` ⇒ **先写消化基座再被判据三清成 `null`** ⇒ **续跑段无轮首说明**，违反 `AGENT-LOOP.md` §2.3「轮首说明不得为空」。

- **已定决定**：判据三 `clearDigestDomainIfNoReport` 整条删除；改在写入侧挡——`pushTurnDomainText` 闸门改为 `(autoTurn || upstreamTurn) && !resume` · 父代理实读 `agent-turn.mjs` 续跑循环后裁定 · 时间：2026-11-20 23:56
- **已定决定**：续跑段不写消化基座——依据是**续跑段不是新轮**：端壳续跑环（`thincoder-cli/src/tui/agent-turn.mjs` 的 `for (let resume = false; ; resume = true)`）沿用链上那一个轮元素，轮首说明在链起点已答过；会话面另有撞帽 cap 行 · 同上 · 时间：2026-11-20 23:56

**更正父代理 23:51 的一处错误依据**：上一版此处写「其起因由 `TURN-CAP-CONTINUE.md` 的续跑提醒承载」。该档全文检索 `提醒` ∥ `轮首` ∥ `续跑提示` **零命中**，核内也没有续跑提醒注入——父代理未核该档即把它当依据引用，已按上面的正确依据改写。

**`run-overlay` 在续跑段保留上一段的值**（无清格方，run 级快照），此行为须写进 §8.6。

**父代理另实读核过**：`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `turnDomainText: null` 与 `coreOpts.turnDomainText = ro.turnDomainText`——评审所指 relay 面成立，新字段同形同修。

**验收随之改**：续跑段断言 `turn-domain` 为 `null` 且续跑提醒在场；普通消化轮断言基座在场；上行族第一请求 drain 0 条断言 `null`；第 2 个请求起三族基座不在场而 `run-overlay` 在场；第 1 个请求 overlay 恰好一次。**红侧必验**：拿掉 `!resume`，续跑段用例须转红。

### 00:04 · 设计席上抛：续跑段 `turn` 从 0 重数，父代理裁定显式写 null

**上抛事实**（设计席实读）：`thincoder-core/agent/turn-loop.mjs` 的 `for (let turn = 0; turn < maxTurns; turn++)` 是**段内**计数；`clearTurnDomainIfEmpty` 的 `if (turn < 1) return` 因此在续跑段第 0 轮不动手。上一段只跑 1 个请求时，基座被原样带进续跑段。

**父代理裁定：成立。判据依赖「上一段跑了几轮」，这本身就是要消的缺陷。**

- **已定决定**：续跑段把 `turn-domain` **显式写 `null`**（`run-overlay` 仍不写、保留上一段的值）；`pushTurnDomainText` 的 `setInject` 无条件执行，`!resume` 挡的是基座而非写入本身 · 设计席上抛、父代理裁定 · 时间：2026-11-21 00:04

此裁定取代 23:56 那句「续跑段不写消化基座」的措辞——**准确说法是「续跑段显式写 `null`，不写基座」**。

**靶心验收**：`maxTurns: 1` 构造上一段只跑 1 个请求的续跑，断言格内为 `null`。**构造不出须写明原因**（`continueDecision` 的触发条件），记 `unverified`，不许凑假绿灯。

### 00:07 · 评审 #9 的 🔴 成立：父代理关于续跑的端侧前提是假的

**父代理实读核实**（`thincoder-vscode/src/extension/panel-turn-loop.mjs`）：

```js
const coreOpts = { …, turnDomainText: null, … }        // 第 186 行，在循环外
for (let resume = false; ; resume = true) {            // 第 208 行
  coreOpts.resume = resume                             // 第 211 行，逐段更新
  if (!agent) { … coreOpts.turnDomainText = ro.turnDomainText … }   // 第 227 行，只在首段
```

`coreOpts` 声明在循环之外，`turnDomainText` 只在首段写回一次，**续跑段原样带着同一个字符串**。

**父代理此前写的「端在续跑段不重供该键，照写会把 `null` 覆盖上去」是假前提**——没读这段代码就下了判断。这与上一轮把 `#8` 的报告转述成「我核过」属同一类失误。

- **已定决定**：`run-overlay` 的续跑特例无场景，删除；改为无条件写，取值 = `turnOverlayText`（空串 ∥ 缺省 ⇒ 写 `null`） · 父代理实读 `panel-turn-loop.mjs` 循环结构后裁定 · 时间：2026-11-21 00:07
- **已定决定**：`turn-domain` 的 `!resume` 门保留——它挡的正是被 `coreOpts` 带到续跑段的那份基座 · 同上 · 时间：2026-11-21 00:07

**父代理本轮的核查纪律**：评审意见的坐标一律自己读；子代理结论只当线索，转述必标明。上一轮的 `continueDecision` 结论作废，标 `unverified`。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



## 本批条目（覆盖）

| # | 条目 | 判据出处 |
|---|---|---|
| 1 | 端 overlay 与域文本分居两格，各自存活期独立 | §1「已定决定」第 1 条 · §1 验收 1–4 · 台账 #2598 |
| 2 | 自动轮的续跑段把 `turn-domain` 显式写 `null`（取基座的门 = 非续跑 ∧ `autoTurn ∥ upstreamTurn`，`setInject` 无条件执行）；`run-overlay` 同一步无条件写、续跑段取端带的同一值 | §1 00:07 已定决定（`run-overlay` 续跑特例删除、改无条件写）· §1 00:04 已定决定（续跑段显式写 `null`）· §1 23:56 已定决定（判据三删除、改在写入侧挡）· 集成 `CLI 65-2` |

- 不覆盖 = §1「边界」五条：三族呈递纪律内容、核基座三篇文本与三族选择序、投递时点与销账、overlay 不进核侧静态闭包、overlay 不挪进提示词面。

## 设计档落点

- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」：新增「起跑期的门」一段（门 = 非续跑 ∧ 自动轮族，只决定取不取基座；`setInject` 无条件写，续跑段与用户回合都落 `null`；`run-overlay` 不受这道门、无条件写端给的 `turnOverlayText`，续跑段端带的同一串写即同值），删掉判据三整段与它的计数管道，「组合点」「唯一调用点」两段补端内转交面（`panel-turn-loop.mjs`）。
- `docs/core/design/CONTEXT-COMPACTION.md` §1「注入的三段：按存活期分」：A 段闭集 9 格 → 10 格，次序表加 `run-overlay`，`turn-domain` ∥ `run-overlay` 两行加续跑口径，「其余 9 格」与「不是每格一条」同拍（块数表述改成关系式，不再写死几个格）。
- `docs/core/design/AGENT-LOOP-UPSTREAM.md` §5.1：「run 起点写的组合串」一句已随机制改写为「run 起点写的域文本」，并写明 overlay 住另一格。

## 机制设计

- **① 分居两格。** `turn-domain` 只装域文本基座，存活期仍 = 一个请求；新格 `run-overlay` 只装端 overlay，存活期 = 整个 run。
- **② 新槽名三问 → `run-overlay`。** `existing but unusable:` `INJECT_SLOTS` 的 `turn-domain` 格，消费方 = `assembleRequestMessages`（非摘要格并成一块，贴本轮用户消息副本）。不可用的原因两条：`clearTurnDomainIfEmpty` 从 `turn ≥ 1` 清整格，一格两命只能同生同死；一格一个内容写入方，同一格写不出两条存活期。
- **②之一 `none found:`** 查过 `thincoder-core/context-push.mjs` 的 `INJECT_SLOTS` 九名全表、`thincoder-core/agent/turn-domain-text.mjs`、`thincoder-core/agent/setup.mjs`、`thincoder-core/token-window.mjs`、`thincoder-core/agent-tools/context.mjs` 六项分段——没有一条现存格承载「端呈递纪律」。
- **②之二 为什么是 `run-overlay` 而不是 `turn-overlay`。** 它描述这一 run 的呈递纪律，不是这一轮的；相邻的 `turn-domain` 一格只活一个请求，名字带 `turn-` 的格子会被读成跟回合走，那正是本批要消除的歧义。端常量 `VSC_TURN_OVERLAY` 的名与文本都不动，既有概念名留在它自己的落点上。
- **③ 装配次序。** `INJECT_SLOTS` 改为 `… "turn-domain", "run-overlay", "editor"`。理由：基座说「这一轮为什么开始、接着做什么」，overlay 说「结果拿到之后怎么呈递」，后者读在前者之后才成立；两格由 run 起点同一步写入、同属「本轮输入」，相邻成对。`editor` 的主语是用户在看的文件，与呈递纪律无关，排在两者之后。
- **④ 核侧写入契约（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`）。** run 入口写两格，两格都是**无条件写入**：两条 `setInject` 一律执行，差别只在取值。`turn-domain` 的值 = 门开 ? （端 `turnDomainText`；串为空或纯空白 ⇒ 取同轮型基座，空串防御与留痕原样保留）: `null`。`run-overlay` 的值 = 非空字符串 `turnOverlayText` ? 该串 : `null`——它不看门，端给什么写什么，端不供就是 `null`。两条取值理由见 ④之一。
- **④之一 门决定域文本格的取值，不决定写不写。** 取基座的门 = `(autoTurn || upstreamTurn) && !resume`。门关（用户回合）：`turn-domain` 写 `null`；`run-overlay` 的 `null` 来自端不供该键，不来自这道门——上一轮自动回合的 overlay 因此不跟到用户回合。续跑段（`resume === true` 而 `autoTurn` 仍为真）：`turn-domain` 显式写 `null`、不取基座——判据一按**段内** `turn` 判，上一段只跑一个请求就撞帽时它从未清格，不写就会把上一段的基座原样带进续跑段。`run-overlay` 不设续跑特例：端把这一键写进声明在续跑循环之外的 `coreOpts`（`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `const coreOpts = {` 与 `for (let resume = false; ; resume = true) {`），逐段带的是同一个字符串，照写上去与不写读到的值一样；加一个特例只会让两格的判据不同形。
- **④之二 新 opt `turnOverlayText`**（`runAgent` → `beginRun`）缺省 `null`：这不是替调用方决定一个值，而是「本端没有 overlay」——CLI 与桌面不供该键。没有第二个值会被静默替换，因此不做替换缺省。槽名三问：`none found:` 查过 `runAgent` 的 opts 名单（`turnDomainText` ∥ `injections` ∥ `toolDecorate` 等）、`beginRun` 的 opts 解构、`panel-turn-loop.mjs` 的 `coreOpts` 键表——没有一条键承载「端呈递纪律」，它是新落点。CLI ∥ 桌面不供该键 ⇒ 该格写 `null`，同一次调用里 `turn-domain` 照常按门写——两格取值互不牵连，这条单独立验收（「验收对照」第 6 条）。
- **④之三 `clearDigestDomainIfNoReport` 不落地。** 原先打算按本轮注入的报告条数在起跑期清格。这条路在续跑段上会先把消化基座写进请求、再清成 `null`：续跑是一次完整的 `beginRun`，`deliverSettledAsync` 在那个段找不到未投条目（都已投过），轮首说明因此整段消失，直接违反需求 `AGENT-LOOP.md` §2.3「轮首说明不得为空」。判据整条删除，同一件事不加两支——同一批的 `deliverSettledAsync` 也不为它多返回一个计数。
- **⑤ 端侧组合点（`thincoder-vscode/src/agent/turn-domains.mjs`）。** `composeTurnDomain(upstreamTurn, timerTurn)` 改为返回两条：`{ domainText, overlayText }`。基座按轮型选一篇，`overlayText` = `VSC_TURN_OVERLAY` 逐字；基座串不再拼 overlay。验收 2（恰好一次）就落在这一条上：拼串一断，overlay 只能经新格进请求。两入参仍必填、无缺省，契约其余不变。该档档头注释（「收尾括号内拼接」「端 overlay 恒在场」）与核 `run-start.mjs` 里「组合串」的注释、`thincoder-core/agent/turn-domain-text.mjs` 档头与两个清格函数的「只清不写」注释（其中「VSC 的 `composeTurnDomain` 已把 overlay 拼进去」一句与本批相反）、日志事件名同轮改，属 D11——注释留着假话与代码写错同价。
- **⑥ 端调用点闸门（`thincoder-vscode/src/agent/setup.mjs`）。** 今日无条件算组合串（`opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)`），用户回合算完被核丢弃。改为在调用方已有的闸门内算并写两键：`opts.autoTurn === true || opts.upstreamTurn === true`。理由：端交给核的值与核会取的值同一个判据，端侧不留「算了没人要」的值，也不靠核侧丢弃来纠正。
- **⑥之一 端内转交面（`thincoder-vscode/src/extension/panel-turn-loop.mjs`）。** 新键在端内还过一手：`coreOpts.turnOverlayText = ro.turnOverlayText`，写在 `coreOpts.turnDomainText = ro.turnDomainText` 旁。这一行在 `if (!agent)` 支内（首段装配），续跑段不重取；`coreOpts` 声明在续跑循环之外（`const coreOpts = {` 在 `for (let resume = false; ; resume = true) {` 之前），续跑段带进核的是首段写回的那条串——核侧无条件写与它同值。核 `runAgent` 从 opts 取 `turnOverlayText` 再转给 `beginRun`。
- **⑦ 清格边界。** `clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty` 一个字不改，只写 `turn-domain`。新格没有清格方：它只被下一次 run 起点的写入覆盖（门关 ⇒ `null`）。自检：两条清格路径没有一条碰 `run-overlay`。
- **⑧ 空串防御与日志名。** 今日 `logEvent("ev:turn-domain-empty-overlay", …)` 的名字指「空 overlay」。分家后 `turnDomainText` 已不含 overlay ⇒ 该名字指的东西不存在，改为 `ev:turn-domain-empty-text`，字段 `turnType` 与三档取值不动。overlay 空串不落这条事件：它没有被替换，只是本端没有 overlay。
- **⑨ 计数与枚举同拍（D11）。** A 段闭集 9 格 → 10 格、「其余 8 格」→「其余 9 格」，同轮改：`thincoder-core/context-push.mjs`（档头「固定 9 格」∥「其余 8 格」、`assembleRequestMessages` 三处）、`thincoder-core/agent/setup.mjs`、`thincoder-core/agent/chat-call.mjs`、`thincoder-core/token-window.mjs`（「九格」）、`docs/core/design/CONTEXT-COMPACTION.md` 各处、`test/integration/session-machine-line-restore.test.mjs` 一句注释、`test/integration/compaction-work-state-block.test.mjs` 一句注释（「A 段其余八格」）、`test/rtm/loop.md` 的 `CLI 56-1` 行（「9 格固定次序」∥「其余 8 格」）。同轮全仓扫过 `9 格 ∥ 九格 ∥ 8 格 ∥ 八格 ∥ 10 格 ∥ 十格`；三处不属 A 段格数、不计入：`thincoder-core/compress-form.mjs` 与 `thincoder-core/context.mjs` 的「8 格 84–98%」（压缩式样探针读数），`thincoder-cli/src/tui/render-frame.mjs` ∥ `pickers.mjs` 的「8 格余量」（终端行宽）。枚举表与数目同拍改，不留「数目对、名单不对」。

## 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/context-push.mjs | — |
| thincoder-core/agent/run-start.mjs | — |
| thincoder-core/agent/turn-domain-text.mjs | — |
| thincoder-core/agent.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| thincoder-core/agent/chat-call.mjs | — |
| thincoder-core/token-window.mjs | 不拆：越设计时线（读数以 `countContentLines` 取），本批只改一处注释词（「九格」→「十格」），机制面零改动；拆它是另一轮的面移动 |
| thincoder-vscode/src/agent/turn-domains.mjs | — |
| thincoder-vscode/src/agent/setup.mjs | — |
| thincoder-vscode/src/extension/panel-turn-loop.mjs | — |
| test/integration/auto-turn-domain-lifetime.test.mjs | — |
| test/integration/session-machine-line-restore.test.mjs | — |
| test/integration/compaction-work-state-block.test.mjs | — |
| test/RTM.md | — |
| test/rtm/loop.md | — |
| docs/batches/2026-11-20-vsc-overlay-lifetime.test.mjs | — （本批单测档，收口即删） |
| docs/core/design/AGENT-LOOP-ASYNC-POOL.md | — （文档不量内容行数：分档表的阈值与量法出自 `docs/core/standards/CODE-TIER.md`，只量代码与测试档） |
| docs/core/design/CONTEXT-COMPACTION.md | — 同上 |
| docs/core/design/AGENT-LOOP-UPSTREAM.md | — 同上 |
```

## 分档结论与测试覆盖

- 分档读数：越设计时线的只有 `thincoder-core/token-window.mjs`，处置写在同一表第二列；本记录不抄行数——量法 = `countContentLines`（`docs/core/standards/CODE-TIER.md`「同一收口面还检查过程记录是否缺分拆方案」与「代码和测试文件的内容行数只由 `countContentLines` 计算」），读数由收口席读盘取。无一条改动函数达 300 行：`pushTurnDomainText` ∥ `composeTurnDomain` ∥ 两条清格函数都是十行级。
- 单测（本批单测档，收口即删）：`docs/batches/2026-11-20-vsc-overlay-lifetime.test.mjs`。四件：① A 段两格——门开两格各有值、门关两格皆 `null`、第 2 个请求后 `turn-domain` 变 `null` 而 `run-overlay` 不变、`composeTurnDomain` 返回的基座串不含 overlay 且 `overlayText` 逐字等于 `VSC_TURN_OVERLAY`；② 续跑门三步（基座在场 · 不调清格仍为基座 · `resume` 之后显式 `null`）与它的两条红侧（见「条目 2 的验收」第一行）；③ 端不供 overlay ⇒ `run-overlay` 为 `null` 且其余格不受影响；④ `run-overlay` 无条件写三步（带键 ⇒ 该串 · `resume` 带同一串 ⇒ 同串 · `resume` 不带键 ⇒ `null`）与它的红侧（见「条目 2 的验收」第二行）。
- 集成用例：改写 `CLI 65-1` ∥ 新增 `CLI 65-2`（见「集成增量」一节）；条目 2 的端到端面 = `CLI 65-2`，单测面 = 上一条 ②。

## 验收对照

| 判据 | 可判判据 | 判法 |
|---|---|---|
| 1. 续跑段（`resume === true` 的消化轮）把 `turn-domain` 显式写 `null`、不取基座 | 三步都成立：① 首段之后 `turn-domain` 格 = `AUTO_TURN_DIGEST_DOMAIN`；② 不调清格（上一段只跑 1 个请求）该格仍是基座；③ 同一 agent 以 `resume = true` 再起一段之后该格 = `null`——显式写下的 `null`，既不是 `undefined` 也不是继承来的基座，日志不新增 `ev:turn-domain-empty-text` | 批单测：三步依次读 `agent._inject[INJECT_SLOTS.indexOf("turn-domain")]`；红侧一 = 把续跑段改回「不写」，第 ③ 步转红（读到基座）；红侧二 = 拿掉 `!resume`，同样转红 |
| 2. 普通消化轮（`resume === false`） | `turn-domain` 格 = `AUTO_TURN_DIGEST_DOMAIN` | 批单测：同一函数、`resume = false, autoTurn = true` |
| 3. 上行族第一请求 drain 0 条 | `turn-domain` 格 = `null`（判据二，不变） | 批单测同参；集成 `CLI 65-1` 第二场景 |
| 4. 第 2 个请求起三族基座皆不在场、`run-overlay` 仍在场 | 第 2 请求体里基座句 0 次、探针 overlay 句 ≥ 1 次 | 集成 `CLI 65-1`（改写） |
| 5. 第 1 个请求里 overlay 恰好一次 | 第 1 请求体里探针出现次数 == 1 | 集成 `CLI 65-1`（改写）同例 |
| 6. 端不供 overlay（CLI ∥ 桌面） | `run-overlay` 格 = `null`；同一段的 `turn-domain` 格照常按门写入（消化轮 = `AUTO_TURN_DIGEST_DOMAIN`）；`mode` ∥ `editor` 两格取值逐字不变 | 批单测：`pushTurnDomainText` 的 opts 不带 `turnOverlayText`，逐格读 `agent._inject` |
| 7. 用户回合不受影响 | 用户回合（`autoTurn` ∥ `upstreamTurn` 皆假）run 起点 `turn-domain` 与 `run-overlay` 两格皆 `null` | 批单测（门关） |
| 8. §8.6「各轮恒在场」与新机制一致 | 读 `AGENT-LOOP-ASYNC-POOL.md` §8.6：无「各轮恒在场」句；「起跑期的门」一段写清续跑段把 `turn-domain` 显式写 `null`、`run-overlay` 无条件写且续跑段端带同一串、两格 `setInject` 都无条件执行，且 `resume` 以 `runAgentImpl` 选项点名 | 档面直读 |
| 9. 续跑段端到端（撞帽造出第二段） | 续跑段所有请求体里检索不到 `AUTO_TURN_DIGEST_DOMAIN`、探针 overlay 句仍在场 | 集成 `CLI 65-2`（新增） |

## 集成增量（对 `test/RTM.md`）

- **改写**：`CLI 65-1`（故事 65「自动回合的域文本只活一个请求」）。断言增加两条：探针 overlay 句在第 2 个请求体里仍在场；第 1 个请求体里恰出现一次。编号 65-1 不变，标题与断言在 `test/rtm/loop.md` 同轮改写（`test/RTM.md` 的故事行不变，覆盖仍是「有」）。
- **新增**：`CLI 65-2`（同一故事 65，续跑段）——同一条存活期规则在续跑段上的端到端面：`maxTurns: 1` 造出撞帽（上一段只跑 1 个请求，判据一从未清格），随后同一 agent 以 `resume: true` 再起一段；断言续跑段所有请求体里检索不到 `AUTO_TURN_DIGEST_DOMAIN`，探针 overlay 句仍在场。编号与判据在 `test/rtm/loop.md` 写定，`test('CLI 65-2 …')` 用同一编号。
- **节注同轮改**：`test/rtm/loop.md` 第 65 节注补两件——取基座的门 = 非续跑 ∧ 自动轮族，`setInject` 无条件写、续跑段落 `null`；`run-overlay` 格只由起跑期写、没有清格方；两态（行序）= `65-1 正常 ∥ 65-2 撞帽续跑`。
- **删除**：无。
- **端组合点与端壳两行的覆盖口径**：`CLI 65-1` ∥ `CLI 65-2` 的端侧传值改为端真实实现——每次 run 经 `runAgent` 传的两键取自 `thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain`，夹具另先断言 `overlayText` 逐字等于 `VSC_TURN_OVERLAY`、`domainText` 里检索不到 overlay。这条覆盖 `composeTurnDomain` → `opts.turnOverlayText` → 核 `run-overlay` 的整链；红侧实测 = 把 `composeTurnDomain` 改回「overlay 拼进基座串」的形态，`CLI 65-1` ∥ `CLI 65-2` 双红（「基座串里不拼 overlay」先红），恢复后双绿。
- **仍不覆盖的两行（交父代理裁是否立债）**：`thincoder-vscode/src/agent/setup.mjs` 门内的 `opts.turnOverlayText = overlayText` 与 `thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `coreOpts.turnOverlayText = ro.turnOverlayText`。理由三条：① 两行都住 extension host，`test/integration` 引 VSC 源的既有用例只到 agent/tools 面与 `extension/session-io.mjs ∥ chat-panel.mjs ∥ panel-messages.mjs`，没有一档驱动 `panel-turn-loop.mjs`；② 夹具三件套（vscode 桩 + webview + `ChatPanel`）已在 `test/integration/vsc-work-mode.test.mjs` 里，缺的是「面板循环 + 假端点 + `panel._agent` 绑定」这一段，建起来是一份新夹具；③ 两行的值都从已被覆盖的组合点直拷一个字符串，错法与「键名漏写」同一类，而组合点一侧已由上面那条用例钉住。要覆盖时另立一轮建夹具，不在文档收口轮里顺手加。
- 套件规模读数本席未取（未跑全套），收口席按 `test/RTM.md` 现读。

## 关键决策与否决备选

- **两格，而不是清格时把 overlay 写回原格**：后者让 `clearTurnDomainIfEmpty` 变成内容写入方，`turn-domain` 一格两个写入方，「写即覆盖」会把另一半丢掉（判据 = `docs/core/design/CONTEXT-COMPACTION.md` §1「一格一个**内容**写入方」）。否决。
- **不用 B 段 `pushInject` 承载 overlay**：B 段是一次性事件、回合收尾即离场，overlay 要整 run 在场；且 B 段条目会变成请求里的一条独立消息，破「注入不单独成消息」。否决。
- **不把 overlay 文本搬进核常量**：§1 边界「端自持」。否决。
- **保留 `turnDomainText` 通路与端侧基座选择**：端壳换基座是既有缝，删掉它超出本批边界。否决「端只传 overlay、核独自选基座」的整并方案。
- **否决：判据三留在写入侧（起跑期按注入条数清格）**。试过的那一版在 `pushTurnDomainText` 之后按 `reportCount` 清格；它在续跑段上先写后清，把撞帽续跑段的轮首说明清成空。改为取基座门带 `!resume`、门关时显式写 `null`——不取比写了再清干净少一支，也不必给 `deliverSettledAsync` 加一个只为清格而存在的计数。
- **否决：续跑段「干脆不写」域文本**。那样续跑段读到什么取决于上一段跑了几个请求：上一段跑满两个请求，判据一已清成 `null`；只跑一个就撞帽，基座原样带进来。判据一按段内 `turn` 判（`thincoder-core/agent/turn-loop.mjs` 的 `for (let turn = 0; turn < maxTurns; turn++)`），续跑段的 `turn` 从 0 重数，这一格因此没有跨段一致的语义。改为显式写 `null`：两段拿到的都是 `null`，与上一段的长度无关。
- **否决：给 `run-overlay` 单开「续跑段不写」的特例**。端把这一键写进声明在续跑循环之外的 `coreOpts`（`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `const coreOpts = {` 在 `for (let resume = false; ; resume = true) {` 之前），续跑段带的还是首段那条串，写与不写读到的值相同；特例换不来任何值差异，只让两格的写入判据不同形（一格无条件写、一格看段）。否决。

## 调研证据行

- `库内 = 已查：INJECT_SLOTS 闭集与 A 段写入口` → `thincoder-core/context-push.mjs` 全档：读盘时为九名闭集（`compaction-summary ∥ tasks ∥ plan ∥ work-state ∥ peer ∥ time ∥ mode ∥ turn-domain ∥ editor`，本批加第十名 `run-overlay`）、`setInject` 未知格抛错、`assembleRequestMessages` 并块次序。
- `库内 = 已查：turn-domain 两条清格判据与调用点` → `thincoder-core/agent/turn-domain-text.mjs` 的 `clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty` · `thincoder-core/agent/turn-loop.mjs` 的两个调用点。
- `库内 = 已查：写入点与 opts 透传链` → `thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` ∥ `thincoder-core/agent.mjs` 的 `runAgent` 签名 ∥ `thincoder-vscode/src/agent/setup.mjs` ∥ `thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `coreOpts`。
- `库内 = 已查：overlay 常量的消费者` → 全仓 `composeTurnDomain ∥ VSC_TURN_OVERLAY` 只在 `thincoder-vscode/src/agent/turn-domains.mjs` 与 `thincoder-vscode/src/agent/setup.mjs` 两档出现，无第三个消费点，`test/` 下零命中。
- `库内 = 已查：续跑到达写入点` → `thincoder-cli/src/tui/agent-turn.mjs` 的 `for (let resume = false; ; resume = true)` 与 `await runAgentImpl(agent, text, callbacks, { signal: state.controller.signal, resume, autoTurn, upstreamTurn, timerTurn, suspDriven: true, consumeQueuedInput })`；`thincoder-core/agent.mjs` 的 `beginRun(agent, input, callbacks, { …, resume, autoTurn, … })`；`thincoder-core/agent/run-start.mjs` 的 `beginTurnRecord` 在 `resume` 时沿用链上那一个轮元素、`resetRunBookkeeping` 在 `resume` 时保留链内累计编号。
- `库外 = B 类：改动面 = thincoder-vscode/src/agent/turn-domains.mjs ∥ thincoder-vscode/src/agent/setup.mjs ∥ thincoder-vscode/src/extension/panel-turn-loop.mjs ∥ thincoder-core/context-push.mjs ∥ thincoder-core/agent/run-start.mjs ∥ thincoder-core/agent/turn-domain-text.mjs；外部断言 = 零`。
- `库内 = 已查：pushTurnDomainText 的全部调用点与传值面` → 定义在 `thincoder-core/agent/run-start.mjs`：`async function pushTurnDomainText(agent, { autoTurn, upstreamTurn, timerTurn, turnDomainText })` 是模块私有函数（全仓无 `export`），唯一调用点 = 同档 `beginRun` 内的 `await pushTurnDomainText(agent, { autoTurn, upstreamTurn, timerTurn, turnDomainText })`，四个值全部来自 `beginRun` 的 opts 解构（`turnDomainText = null` 为缺省）。端壳零处直接调用；传值面三条：① VSC——`thincoder-vscode/src/agent/setup.mjs` 的 `opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)` 写回 run 选项 → `thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `coreOpts.turnDomainText = ro.turnDomainText`（在 `if (!agent)` 首段装配支内，一次；`coreOpts` 声明在续跑循环之外）→ `runAgent(agent, turnInput, callbacks, coreOpts)`；② CLI——`thincoder-cli/src/tui/agent-turn.mjs` 的 `runAgentImpl(…)` 不传该键 ⇒ `null` ⇒ 核基座；③ 桌面——同 CLI，不传该键。各 `*/node_modules/@thincoder/core/` 下的是安装副本（`thincoder-cli` ∥ `thincoder-vscode` ∥ `thincoder-desktop` 各一份），与本批改的核源同步靠重装：实施席改核源后须重装三端依赖再跑集成。
- `数据类断言 = 无`：机制断言全部由代码与设计档判定。

## 上抛项

- **上一轮的那条待裁已裁**（§1 00:07）：`run-overlay` 的续跑特例删除，改与 `turn-domain` 同形无条件写；`turn-domain` 的 `!resume` 门保留。本席据此改了机制设计 ④ ∥ ④之一 ∥ ⑥之一、验收对照第 8 行、条目 2 的验收第二行，以及三处落点档（`AGENT-LOOP-ASYNC-POOL.md` §8.6 ∥ `CONTEXT-COMPACTION.md` §1 ∥ `test/rtm/loop.md`）。帽值 = 1 的构造不依赖「上一段跑出第 2 个请求来清格」，`CLI 65-2` 用 `maxTurns: 1`。
- **其余无待裁项**：父代理 23:56 已裁——判据三整条删除、取基座门改 `(autoTurn ∥ upstreamTurn) && !resume`；评审 `#9` 的六条已按本轮逐条复核（见下「评审 #9 的复核」）。§1 第 3 条的口径（用户回合两格皆空，`run-overlay` 的 `null` 来自端不供该键而非某道门）不变。
- `[上抛·知会]` §1 的两条旧口径（23:44「按实际注入的报告条数判」与「判据三保留」）已由父代理按 23:56 裁决处置，本席不再重报；23:56 原有那句不成立的依据（引 `TURN-CAP-CONTINUE.md` 的续跑提醒）也由父代理自行改掉，§8.6 与本段皆按已核实说法写。

## 条目 2 的细节：续跑段的门（判据三退场）

- **续跑段的事实**（已核）：`thincoder-cli/src/tui/agent-turn.mjs` 的续跑环把 `resume` 与 `autoTurn` 一起交给 `runAgentImpl`；`thincoder-core/agent.mjs` 的 `runAgent` 原样转给 `beginRun`；`beginTurnRecord` 在 `resume` 时沿用链上那一个轮元素。续跑段因此不是新的一轮——重写域文本，就是把「报告到了」说给一个报告早投过的段。
- **为什么改在写入侧**：旧稿打算在起跑期按注入条数清格，那条路在续跑段上先写后清，轮首说明整段消失（违反需求 `AGENT-LOOP.md` §2.3）。判据三与 `clearDigestDomainIfNoReport`、`deliverSettledAsync` 的计数值一起退场，不留死代码——`turn-domain-text.mjs` 回到两个清格导出。
- **起跑门的另一半不变**：`autoTurn || upstreamTurn` 由开轮判据 `hasUndeliveredEntry`（走 `shouldDeliverEntry`）兜着——容器里没有未投递条目，这一轮开不出来；`!resume` 只排掉续跑段。
- **账目要求行保持原样**（用户 23:49 裁定「那就还留着，这个代价不合适。」）：`run-start.mjs` 的 `if (ids.length > 0) pushInject(agent, { role: "user", content: digestAccountRequirement(ids) })` 一行不动，`digestAccountRequirement` 与 `DIGEST_ACCOUNT_DOMAIN` 都不是死代码。
- **与 `AGENT-LOOP.md` §2.3「轮首说明不得为空」的关系**（§8.6 已按此写）：那条要求每一轮答得出「这一轮为什么开始」，答不出就不开。续跑段不是新的一轮，轮首在链起点答过；这一段「为什么又开一段」的说明落在会话面的撞帽 cap 行（`thincoder-cli/src/tui/agent-turn.mjs` 的 `digestCapRecord`），不由域文本承担。

### 条目 2 的验收（构造 + 红侧）

| 判据 | 判法（写清哪几格、哪几个值） |
|---|---|
| 续跑段（`resume === true`，`autoTurn` 仍真）把 `turn-domain` 显式写 `null` | 批单测三步：① 以 `resume = false, autoTurn = true` 调 `pushTurnDomainText` ⇒ `turn-domain` 格 = `AUTO_TURN_DIGEST_DOMAIN`；② **不调清格**（模拟上一段只跑 1 个请求就撞帽）⇒ 该格仍是基座；③ 同一 agent 以 `resume = true` 再调 ⇒ 该格 = `null`，且是显式 `null`（不是 `undefined`、也不是继承来的基座），日志不新增 `ev:turn-domain-empty-text` |
| `run-overlay` 无条件写：续跑段照写端带的同一串，端不带则写 `null` | 同一 agent 三步：① `resume = false` 并带 `turnOverlayText` ⇒ `run-overlay` 格 = 该串；② `resume = true` 并带同一串（端 `coreOpts` 逐段携带的形态）⇒ 仍读该串；③ 同一 agent 再以 `resume = true` 且不带该键 ⇒ 该格读到 `null`。红侧 = 给 `run-overlay` 加回「续跑段不写」的特例，③ 读到上一段的串即红 |
| 普通消化轮（`resume === false`）⇒ `turn-domain` 格 = `AUTO_TURN_DIGEST_DOMAIN` | 批单测：同一函数、同一载体，`autoTurn = true` |
| 门关（用户回合）⇒ 两格皆 `null` | 批单测：`autoTurn` ∥ `upstreamTurn` 皆假时调，`turn-domain` 与 `run-overlay` 两格都读到 `null` |
| 端不供 overlay（CLI ∥ 桌面）⇒ `run-overlay` 为 `null` 且其余格不受影响 | 批单测：`pushTurnDomainText` 的 opts 不带 `turnOverlayText` ⇒ `run-overlay` 格 = `null`，同一次调用里 `turn-domain` 格 = 该族基座；调用前后 `mode` ∥ `editor` 两格取值逐字不变 |
| 两条红侧：续跑段「不写」⇒ ③ 转红；拿掉 `!resume` ⇒ ③ 转红 | 实施席各跑一次并留读数：① 把续跑段改回「不写」，③ 读到继承来的基座即红；② 把取基座的门临时改回 `(autoTurn \|\| upstreamTurn)`，③ 读到被重新写回的基座即红。改判据体不算红侧 |

- **集成面**：条目 2 的端到端面 = `CLI 65-2`（`maxTurns: 1` 造出撞帽，再以 `resume: true` 起第二段，判第二段请求体原文）。`maxTurns: 1` 构造得出：`thincoder-core/agent/turn-loop.mjs` 的环尾 `throw new ContinueError(maxTurns)` 无条件抛出（`maxTurns > 0` 时环已跑完那一轮）；`thincoder-core/agent/continue-decision.mjs` 的撞帽支只读批准档（`if (error instanceof ContinueError) return autoApprove ? "resume" : "ask"`），帽值不进判定 ⇒ AUTO 档帽值 1 照样进续跑环。上一段只跑 1 个请求，判据一按段内 `turn` 判从未清格，格内仍是基座——续跑段把它写成 `null` 正是本批要的那一刀。

## 评审 #9 的复核（逐条，按本轮磁盘上的 §2）

| 评审号 | 严重度 | 结论 | 落在哪 |
|---|---|---|---|
| 1 | 🔴 | 本轮落：`run-overlay` 的续跑特例删除，改与 `turn-domain` 同形无条件写，取值 = `turnOverlayText`（空串 ∥ 缺省 ⇒ `null`）；`turn-domain` 的 `!resume` 门按裁定保留。三处落点档同步改：`AGENT-LOOP-ASYNC-POOL.md` §8.6「起跑期的门」∥ `CONTEXT-COMPACTION.md` §1 的 `run-overlay` 行与「起跑侧」段 ∥ `test/rtm/loop.md` 的 `CLI 65-2` 行 | §2 机制设计 ④ ∥ ④之一 ∥ ⑥之一 · 验收对照第 8 行 · 条目 2 的验收第二行 |
| 2 | 🟡 | 本轮落：`test/rtm/loop.md` 的 `CLI 56-1` 行改成「10 格固定次序」与「其余 9 格并成一块」；同轮扫过全仓格数文案，`test/integration/compaction-work-state-block.test.mjs` 的「A 段其余八格」一并进 §2 ⑨ 的 sweep list，三处不属 A 段格数的命中写明排除理由 | §2 机制设计 ⑨ · `test/rtm/loop.md` 的 `CLI 56-1` 行 |
| 3 | 🟡 | 本轮落：`CLI 65-1` 的探针句改为「逐字等于 `thincoder-vscode/src/agent/turn-domains.mjs` 的 `VSC_TURN_OVERLAY`（端侧同一常量，探针不另写副本）」；核仓 `test/integration` 引端侧源有先例（`test/integration/grep-process-doc-mark.test.mjs` 引 `../../thincoder-vscode/src/tools/shell.mjs`） | `test/rtm/loop.md` 的 `CLI 65-1` 行 · §2 分档结论单测 ① |
| 4 | 🔵 | 本轮落：机读清单补三行——三处设计档各一行，分拆方案列填 `—`（阈值的量法出自 `docs/core/standards/CODE-TIER.md`，只量代码与测试档的内容行数，文档不量），与本节「设计档落点」逐档对齐 | §2「受影响文件（机读清单）」·「设计档落点」 |
| 5 | 🔵 | 本席自检：§2 全文零行号锚点（无 `第 N 行` 形态），评审所指的三处行号在 §1，归主 agent 的笔，主代理本轮已裁定不动 §1 | §2 全文 · §1 |
| 6 | 🔵 | 本轮落：`turn-domains.mjs` 的同轮注释面扩到整块档头——「组合形态 = 收尾括号内拼接」段、否决备选 ①（括号外尾部追加）、「端 overlay 恒在场（fail-closed）」句与 `composeTurnDomain` 的 JSDoc「端 overlay 各轮恒在场」，一起改成返回两值的形态 | §2 机制设计 ⑤ |
| 附加 | — | 本轮落：调研证据行新增「`pushTurnDomainText` 的全部调用点与传值面」一条——核内 1 处调用、零导出，端侧三条传值面，三端 `node_modules` 安装副本须重装后再跑集成 | §2 调研证据行 |

- 第 5 条是本席不变的报告：它指向 §1，归主 agent 的笔。

## 收口轮四条（父代理裁定 2026-11-21）

| # | 严重度 | 处置 | 落在哪 |
|---|---|---|---|
| 1 | 🔴 | §8.6「空串防御」段的「VSC 面板写回 `null`（核缺省即取基座）」按落地后的真实取值重写为三支：门关（用户回合、续跑段）⇒ 写 `null`、不取基座；门开而端给非空串（VSC 面板在门内写回组合出的 `domainText`）⇒ 用端那一份；门开而端不给或给空串／纯空白 ⇒ 取同轮型基座，空串与纯空白另落 `ev:turn-domain-empty-text`、缺键不留痕。同一句不再留两种说法 | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 |
| 2 | 🟡 | 端侧覆盖二选一取了「补覆盖」：`CLI 65-1` ∥ `CLI 65-2` 的端侧传值改由 `composeTurnDomain` 给出并先断言两条（`overlayText` 逐字等常量、`domainText` 不含 overlay）；集成 delta 同轮写明 `setup.mjs` 门内赋值与 `panel-turn-loop.mjs` 转交两行仍不覆盖的三条理由，交父代理裁是否立债 | `test/integration/auto-turn-domain-lifetime.test.mjs` · `test/rtm/loop.md` 的 `65-1` ∥ `65-2` ∥ 第 65 节注 · 本节「集成增量」 |
| 3 | 🟡 | 机读清单补 `test/integration/compaction-work-state-block.test.mjs` 一行（§2 ⑨ 的格数文案 sweep 命中） | 本节「受影响文件（机读清单）」 |
| 4 | 🟡 | §8.6「两格」段补一行永久否决理由：overlay 拼进基座串（收尾括号内拼接 ∥ 括号外尾部追加）⇒ 两段只能同生同死、同一请求里读到两份；句内锚点插值也不行（端侧持基座句串作锚点，而内容权在核侧）。「组合点」段原来那一句改成指回该行，同一理由只留一处 | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「两格：域文本与端 overlay」∥「组合点」 |

- **§1 第 5 条不动**：`§1` 里的位置锚点归主 agent 的笔，本席未碰。
- **本轮的读数**：集成 `node --test test/integration/auto-turn-domain-lifetime.test.mjs` → 2 pass / 0 fail；红侧 = 把 `composeTurnDomain` 改回拼串形态 → 2 fail（`AssertionError: 基座串里不拼 overlay`），恢复后复跑 2 pass。`doc_check` 门禁见本轮回执。
- **范围外但同向的一处未改**：`test/RTM.md` 的故事行不变（故事 65 覆盖仍为「有」，新增断言落在 `test/rtm/loop.md` 的用例行）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2「故判据三今天没有现行来源」／§8.6「现行来源今天一个都没有」；反证 = `agent-turn.mjs` 续跑环 `await runAgentImpl(… resume, autoTurn …)` → `deliverSettledAsync` → `shouldDeliverEntry` 全假 → `reportCount = 0` |
    | 2 | 🟡 | New | §2「本轮 `node` 逐档读行数」／「该档 613 行」 vs CODE-TIER §2.2「行数不写进过程记录」、§7「只由 `countContentLines` 计算」 |
    | 3 | 🟡 | New | CONTEXT-COMPACTION §1「其余 9 格并成一块」 vs 同节「从来不是八条」 |
    | 4 | 🟡 | New | §2 机制设计 ①–⑨ 无 `panel-turn-loop.mjs` 条目；该档 `coreOpts.turnDomainText = ro.turnDomainText` 是端→核唯一转交点 |
    | 5 | 🟡 | New | §2 ⑤ 同轮清单（`turn-domains.mjs` 档头、`run-start.mjs` 注释、日志名）未含 `turn-domain-text.mjs`「只清不写」头注 |
    | 6 | 🟡 | New | §2 ② 有 `run-overlay` 三问；`clearDigestDomainIfNoReport`／`turnOverlayText` 无三问 |
    | 7 | 🟡 | New | ASYNC-POOL §8.6 三条判据 vs CONTEXT-COMPACTION §1 该行「三族一律 `turn ≥ 1` 即清，上行族第一个请求另由 drain 投 0 件清」 |
    | 8 | 🔵 | New | §2「集成增量」只改标题与断言；`loop.md` 节注「交互组件 = 起跑期写入（`pushTurnDomainText`）⟷ 回合头清格」 |
    | 9 | 🔵 | New | §2「`pushTurnDomainText` 是 `beginRun` 的步骤五」 vs `run-start.mjs`「步骤四：域文本写 A 段 `turn-domain` 格」 |
    | 10 | 🔵 | New | §2「调研证据行」无外部面；§1「**库外 = B 类**：…外部断言 = 零」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2「条目 2 的验收」：「同一 agent 上先以 `resume = false` 调一次，再以 `resume = true` 调一次，逐格断言」vs 同表判据「`turn-domain` 为 `null`」＋④之一「续跑段（`resume === true`）而 `autoTurn` 仍为真：两格都不写」 |
    | 2 | 🟡 | New | §2 ④「门开 = `autoTurn \|\| upstreamTurn`（与今日一字不差）」vs ④之一「故写入门 = 非续跑 ∧ `autoTurn \|\| upstreamTurn`」 |
    | 3 | 🟡 | New | §1 23:56「其起因由 `TURN-CAP-CONTINUE.md` 的续跑提醒承载」vs §1 23:44 更正行「该文档不含「提醒」∥「轮首」∥「续跑提示」任何一处」 |
    | 4 | 🟡 | New | §2「条目 2 的验收」末行「端到端构造成本高」；反证 = `runAgent` 签名「maxTurns: overrideTurns」＋集成夹具「判的是**请求体原文**」 |
    | 5 | 🟡 | New | §2 ④之二「CLI 与桌面不供该键」vs 批单测清单「门开两格各有值、门关两格皆 `null`」（无缺键一行）；集成用「探针 overlay 句」 |
    | 6 | 🔵 | New | §2「父代理 2026-11-20 23:51 对评审 `#1` 的裁决」／「父代理 23:51 已裁」；§1 段落时点止于 23:56 |
    | 7 | 🔵 | New | §2「本批条目（覆盖）」第 2 行 vs「补入条目 2」表第 2 行（同一件事两种措辞并存） |
    | 8 | 🔵 | New | §2 ⑥「今日第 324 行无条件算组合串」 vs `thincoder-vscode/src/agent/setup.mjs`「opts.turnDomainText = composeTurnDomain(opts.upstreamTurn === true, opts.timerTurn === true)」 |
    | P1 | 🔴 | Fixed | §2 ④之三「判据整条删除，同一件事不加两支」 |
    | P2 | 🟡 | Fixed | §2「本记录不抄行数——量法 = `countContentLines`」 |
    | P3 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §1「从来不是九条」 |
    | P4 | 🟡 | Fixed | §2 ⑥之一「`coreOpts.turnOverlayText = ro.turnOverlayText`」 |
    | P5 | 🟡 | Fixed | §2 ⑤ 同轮清单含 `turn-domain-text.mjs` 档头注释 |
    | P6 | 🟡 | Fixed | §2 ④之二「槽名三问：`none found:`」 |
    | P7 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §1 `turn-domain` 行「写入门 = `(autoTurn \|\| upstreamTurn) && !resume`」 |
    | P8 | 🔵 | Fixed | §2「节注同轮改」 |
    | P9 | 🔵 | Fixed | §2 不再用「步骤五」定位写入点 |
    | P10 | 🔵 | Fixed | §2「调研证据行」「`库外 = B 类`」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 10 · 🔵 6 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `AGENT-LOOP-ASYNC-POOL.md` §8.6「续跑段的 `run-overlay` 保留上一段的值」／`CONTEXT-COMPACTION.md` §1 `run-overlay` row／§2 ④之一 vs `panel-turn-loop.mjs` `const coreOpts = {` + `for (let resume = false; ; resume = true) {` + `coreOpts.turnDomainText = ro.turnDomainText` |
    | 2 | 🟡 | New | `test/rtm/loop.md` CLI 56-1「9 格固定次序里排在」「其余 8 格并成一块贴最后一条用户消息」 vs §2 ⑨ sweep list |
    | 3 | 🟡 | New | `test/rtm/loop.md` 65-1「经 `runAgent` 传一条固定的 `turnOverlayText` 探针句」; §2 分档结论 ① `composeTurnDomain` … `VSC_TURN_OVERLAY`; no `test/` reference to `VSC_TURN_OVERLAY` |
    | 4 | 🔵 | New | §2 设计档落点 vs 「受影响文件（机读清单）」 (no `.md` design doc row) |
    | 5 | 🔵 | New | §1「端 `setup.mjs` 第 324 行」「同档第 12 行…与第 275 行」 |
    | 6 | 🔵 | New | `turn-domains.mjs`「否决备选：① 括号外尾部追加」 vs §2 ⑤ 同轮改注释 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `AGENT-LOOP-ASYNC-POOL.md` §8.6「VSC 面板写回 `null`（核缺省即取基座）」 vs 同节「门关时写 `null`」＋§2 验收对照 7「两格皆 `null`」 |
    | 2 | 🟡 | Unfixed | `test/rtm/loop.md` 65-1「每次 run 另经 `runAgent` 传一条 `turnOverlayText` 探针句」; §2「本批单测档，收口即删」; `test/RTM.md`「| CLI 65 | … | 有 | 缺 | 缺 |」 |
    | 3 | 🔵 | New | §2 ⑨「`test/integration/compaction-work-state-block.test.mjs` 一句注释（「A 段其余八格」）」 vs 「受影响文件（机读清单）」 |
    | 4 | 🔵 | Unfixed | `turn-domains.mjs`「否决备选：① 括号外尾部追加」 vs §2 ⑤ 同轮重写该档档头 |
    | 5 | 🔵 | Unfixed | §1「端 `setup.mjs` 第 324 行」「同档第 12 行…与第 275 行」 |
    | 6 | 🔴 | Fixed | §2 ④之一「`run-overlay` 不设续跑特例」· §8.6「续跑段的 `run-overlay` 照写端给的同一值」 |
    | 7 | 🟡 | Fixed | `test/rtm/loop.md` 56-1「10 格固定次序里排在」「其余 9 格并成一块」· §2 ⑨ |
    | 8 | 🔵 | Fixed | §2「受影响文件（机读清单）」三行设计档 |
    VERDICT: pass
    计数：🔴 1 · 🟡 3 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#11` 通过的设计（0🔴 2🟡 3🔵）。
- **批级授权**：用户 23:34「VSC端那个你也处理了吧。」＋ 23:38「这个问题你自动跑完吧。」，覆盖本批全步。
- **范围经用户四次裁定**：23:44「没有需要投递的内容时就不要投递」；23:47「已投递未销账的条目不能注入」；23:49「那就还留着，这个代价不合适」；00:04 由父代理裁定续跑段显式写 `null`。
- **实施**：`#12` 首轮完成，`#16` 收口轮清文档面，无实施修正轮。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**：两格分寿落地。`turn-domain` 只装域文本基座（存活期 = 一个请求）；
新格 `run-overlay` 只装端 overlay（存活期 = 整个 run）。run 起点两条 `setInject` 无条件写，
取基座的门 = `(autoTurn || upstreamTurn) && !resume`。

端侧 `composeTurnDomain` 改返两条不拼串；`setup.mjs` 在同一道门内写两键；
`panel-turn-loop.mjs` 把新键转交核 opts。

A 段闭集 9 → 10 格，全仓「9 格 ∥ 8 格」文案同拍改（三处压缩探针与终端行宽命中按 §2 ⑨ 排除、未动）。
判据三整条未落地：`clearDigestDomainIfNoReport` 全仓零命中，`turn-domain-text.mjs` 仍是两个清格导出。

## 交付对照

| # | 状态 | 需求点 | 落地位置与形态 |
|---|---|---|---|
| 1 | ✅ Done | 端 overlay 与域文本分居两格，各自存活期独立 | `thincoder-core/context-push.mjs` 的 `INJECT_SLOTS` 在 `turn-domain` 与 `editor` 间接入第十格 `run-overlay`；`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 写两格；两条清格函数一字未改、只写 `turn-domain`；`thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 返回 `{ domainText, overlayText }` |
| 2 | ✅ Done | 自动轮续跑段把 `turn-domain` 显式写 `null`；`run-overlay` 同一步无条件写、续跑段取端带同一值 | 门 = `(autoTurn \|\| upstreamTurn) && !resume`，`let text = null` 门关原样写入；`run-overlay` 取值 = 非空字符串 `turnOverlayText` ? 该串 : `null`（不看门）；`runAgent` 与 `beginRun` 新 opt 缺省 `null`；端内转交 = `panel-turn-loop.mjs` 的 `coreOpts.turnOverlayText = ro.turnOverlayText`（`coreOpts` 声明在续跑循环之外） |

## 改动文件

清单内：

- `thincoder-core/context-push.mjs`：槽位 ∥ 档头「固定 10 格」∥ `assembleRequestMessages` 的 8→9。
- `thincoder-core/agent/run-start.mjs`：`pushTurnDomainText` ∥ `beginRun` opts ∥ 日志名改 `ev:turn-domain-empty-text`。
- `thincoder-core/agent/turn-domain-text.mjs`：两处「只清不写」注释写明 overlay 另住一格。
- `thincoder-core/agent.mjs`：`runAgent` 的 `turnOverlayText` 透传。
- `thincoder-core/agent/setup.mjs` ∥ `agent/chat-call.mjs` ∥ `token-window.mjs`：格数文案（9→10、8→9）。
- `thincoder-vscode/src/agent/turn-domains.mjs`：返回两条 ∥ 档头与 JSDoc ∥ 否决备选改写。
- `thincoder-vscode/src/agent/setup.mjs`：门内写两键（`autoTurn === true || upstreamTurn === true`）。
- `thincoder-vscode/src/extension/panel-turn-loop.mjs`：`coreOpts` 新键 ∥ 首段写回 ∥ 两处注释。
- `test/integration/auto-turn-domain-lifetime.test.mjs`：`CLI 65-1` 改写 ∥ `CLI 65-2` 新增。
- `test/integration/session-machine-line-restore.test.mjs` ∥ `compaction-work-state-block.test.mjs`：各一句格数注释。
- `docs/batches/2026-11-20-vsc-overlay-lifetime.test.mjs`：批单测（收口即删）。

清单外两处，均为同机制内的真话修正：

- `thincoder-vscode/src/agent.mjs` 档头 adapter 键表补 `opts.turnOverlayText`。
- `thincoder-core/agent/turn-loop.mjs` 判据二注释「（端组合串）」改为「（端域文本 ∥ 核基座，端 overlay 另住 `run-overlay` 格）」——分家后「组合串」已无所指。

清单内未改：`test/RTM.md`（按设计「故事行不变，覆盖仍是「有」」）。

## 验证读数

- 批单测 `node --test docs/batches/2026-11-20-vsc-overlay-lifetime.test.mjs` → 5/5 pass：门开两格 ∥ 第 2 请求起只清 `turn-domain` ∥ 门关两格显式 `null`；组合点返回两条且基座不含 overlay；续跑门三步 + 日志不新增事件；端不供 overlay 且 `mode` ∥ `editor` 逐字不变；`run-overlay` 无条件写三步。
- 集成 `node --test test/integration/auto-turn-domain-lifetime.test.mjs` → `CLI 65-1` ∥ `CLI 65-2` 2/2 pass。
- 同批回带 `session-machine-line-restore.test.mjs` ∥ `compaction-work-state-block.test.mjs` → 5/5 pass（合计 12/12）。
- 档面直读：§8.6 无「各轮恒在场」句（全仓 `恒在场` 零命中）；「起跑期的门」段写门、写「`setInject` 无条件执行，门关时写 `null`」、写续跑段取端带同一值，并点名 `runAgentImpl`。

红侧读数，各跑一次，跑后均恢复原状并复跑全绿：

- ① 拿掉 `!resume` 跑批单测 ② → 第 ③ 步转红（实读 `AUTO_TURN_DIGEST_DOMAIN`，期望 `null`）。
- ② 把 `turn-domain` 写改回 `if (!resume) setInject(...)` → 同一断言转红，读到上一段继承的基座。
- ③ 三个核档 `git checkout` 回 HEAD（修前形态）跑集成 → `CLI 65-1` ∥ `CLI 65-2` 双红。
- ④ 恢复本批代码后再摘 `!resume` 跑集成 → `CLI 65-2` 转红（续跑段第 1 个请求体重新带回消化基座）。

## 审计与评审轮次

- internal explore 偏离审计 1 轮：`AUDIT VERDICT: clean`，零偏离；另报一条范围外线索（`turn-loop.mjs` 的「端组合串」注释），本席同轮按 D11 改掉并计入清单外改动。
- advisor 代码评审 1 轮：`VERDICT: pass`（3 🟡 + 2 🔵）。🟡① §8.6「VSC 面板写回 `null`」是设计档笔 → 记入「落地核对」；🟡② §5 原为空 → 本节即修；🟡③ 端侧两行无自动化覆盖 → 见「未覆盖与线索」；🔵④ 档头「空 overlay」注释 → 已改为「空域文本」；🔵⑤ 批单测删除后判据 6 ∥ 7 无持久用例 → 见「未覆盖与线索」。
- 终态：`clean`（零 🔴；两条 🟡 属文档面与覆盖建议，代码面无未修项）。

## 未覆盖与线索（不在本批测试面内，交父代理裁）

- 端侧两行（vscode `setup.mjs` 的门内写两键、`panel-turn-loop.mjs` 的转交）没有自动化覆盖：删掉转交那一行，四个用例仍全绿，而 VSC 面板「第 2 个请求起 overlay 仍在场」正靠那一行。
- 批单测收口即删、`test/RTM.md` 明写批次单测不入表 ⇒ 验收对照第 6 条（端不供 overlay）与第 7 条（用户回合两格皆 `null`）不留持久用例。

## 落地核对

`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「空串防御」段（以「这一支是防御面，不是现行通路」起首的段落）写：

> 三个生产来源都不传空串——端组合点 `composeTurnDomain` 恒返回非空的两串，VSC 面板写回 `null`（核缺省即取基座），CLI 与桌面不供该键。

本批落地后这一句不成立：门开时端壳写回组合出的 `domainText`（vscode `setup.mjs` 的 `opts.turnDomainText = domainText`）；
门关（用户回合）端不供该键、核侧 `let text = null` 原样写入，不取基座。改哪一边归收口席裁。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 00:40）

**结论：交付成立。**

用户要的两件事都落地：**overlay 不再随笔误死**（独立成格 `run-overlay`，存活期 = 整个 run），**没有报告时不写报告基座**（门决定“取不取基座”，不是“写不写那一格”）。

### 父侧独立读数（不转述 §5）

- `node test/run.mjs` ⇒ **251 pass / 0 fail**，exit 0。`#12` 交付后与 `#16` 收口后各跑一次，读数相同。
- `thincoder-core/context-push.mjs` 第 32 行：`"turn-domain", "run-overlay", "editor"`——十格，次序对。
- `thincoder-core/agent/run-start.mjs` 第 140 ∥ 143 行：两条 `setInject` 都在 `if` 块外；门在第 125 行 `(autoTurn || upstreamTurn) && !resume`。
- `git diff thincoder-vscode/src/agent/turn-domains.mjs` ⇒ **空**，`#16` 自报的红侧临时改动确已复原。
- `核缺省即取基座` ∥ `写回 null` 全仓 ⇒ **零命中**，§8.6 内部矛盾已消。

### 落地核对

- **`run-overlay` 无清格方**：`clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty` 只写 `turn-domain`。
- **续跑段**：`turn-domain` 显式写 `null`（不依赖上一段跑了几轮），`run-overlay` 写端逐段携带的同一值。
- **被删的对象已无残留**：判据三 `clearDigestDomainIfNoReport` 全仓零命中；账目要求行按用户 23:49 裁定保留。
- **`run-start.mjs` 之外**：`agent.mjs` ∥ `chat-call.mjs` ∥ `setup.mjs` ∥ `token-window.mjs` 的 `INJECT_SLOTS` 计数与 `opts` 透传同步改，属设计席勘察出的调用点表。

### 评审历程

五轮，三次驳回，三个 🔴 全是真的：`#4` 揭穿判据三无场景、`#6` 揭穿验收不可构造、`#9` 揭穿父代理对端侧行为的假前提；`#11` 通过。

### 未处置项

无。`#11` 的 2🟡 3🔵 由 `#16` 全部落地，父代理逐条核过（§8.6 重写、机读清单补行、否决理由补回、`CLI 65-1∥65-2` 改经真实 `composeTurnDomain`）。

### 父代理的裁定：VSC 两行不立债

`thincoder-vscode/src/extension/panel-turn-loop.mjs` 的 `turnDomainText: null` 与 `coreOpts.turnDomainText = ro.turnDomainText` 两条直通行无持久用例覆盖。**不立债**，理由：它们是覆盖点 `composeTurnDomain` 之后的两行逐字拷贝，为它们建 `panel-turn-loop.mjs` 夹具与风险不成比例。**这是已知覆盖边界，写在此处备查，不当作“已覆盖”。**

### 集成增量

`CLI 65-1` 改写（断言判据补 `run-overlay` 在场、核基座不在场）、`CLI 65-2` 新增（续跑段 `turn-domain` 为 `null`）。两者改经真实 `composeTurnDomain`，不再手拼字符串。

### 单测档

`docs/batches/2026-11-20-vsc-overlay-lifetime.test.mjs` 收口即删。

### 台账

`#2598`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** VSC overlay 那笔原债（`#2597` §6 新债 1）由本批清掉。
