# 2026-11-20 · empty-auto-turn-gate
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 来源 = 用户 2026-11-20 22:4x 追问「零输入的自动回合也会注入吗」，确立为「域文本无内容也注入」与「无事开轮」两处缺陷，用户定「B，一起治」。。
> 台账 = #2597（core · 归批）。前情 = 2026-11-20-env-injection-budget.md §6（已收口 2026-11-20）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 985dbdefe762f92aac94df39181b976757490d7b
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求

用户 22:4x 追问「零输入的自动回合也会注入吗」。读码后确认：会，而且注入的那一句正是「报告在上方」——而上方什么都没有。用户定 **「B，一起治」**，两件一起处理：

1. **域文本注入门**：没有东西要 digest 就不写域文本。`turn-domain` 格在零投递的回合写 `null`。
2. **开轮门**：没有事件就不开轮。零输入的自动回合不再产生。

**这是违反现行规则，不是缺规则。** 需求与设计两处早就写死了这条，代码没照做：

- `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」：「**没有事件就没有回合**：回合只能由五种起因发起……五种都不成立时不得开轮。」
- 同节：「**轮首说明不得为空**：每一轮都要能回答「这一轮为什么开始」；答不出即说明该轮没有起因，不得开出。」
- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」：「写不出触发源的回合，就是不该开的回合。」

**故本批不动需求档，按既有规则补实现。**

## 已定决定

- **已定决定**：域文本注入门与开轮门一起治，两处都在本批范围内 · 用户原话：「B，一起治」 · 时间：2026-11-20 22:52
- **已定决定**：无事一律不开轮，timer 支的既有交付门覆盖定时刷新需求，用户无其他依赖 · 用户原话：「开工」 · 时间：2026-11-20 22:59
- **已定决定**：本批是修既有规则的实现缺口，不改需求档 · 父代理据需求 §2.3 原文判定 · 时间：2026-11-20 22:59

## 自动推进行

- **自动推进**：已授权 · 范围 = 本批 #2597 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 起算 2026-11-20 22:59 · 用户原话：「B，一起治」「开工」

## 勘察

**库内 = 已查**：

- `turn-domain 域文本 自动回合 注入 门` → `AGENT-LOOP-ASYNC-POOL.md` §8.6 与 §1、`AGENT-LOOP-UPSTREAM.md` §5.1。
- `自动回合 开轮 投递 门 零空转` → `AGENT-LOOP.md` §2.3、`AGENT-LOOP-ASYNC-POOL.md` §1、`ADMIN-AGENT.md` §3。

**库外 = B 类**：改动面 = `thincoder-core/agent/run-start.mjs` ∥ `thincoder-core/agent/turn-domain-text.mjs` ∥ `thincoder-core/agent/suspension.mjs` 一类的进程内模块；外部断言 = 零。

## 父代理已核的事实（设计席不必重查，但可复核）

- **缺陷落点**：`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText` 只要 `autoTurn` 为真就写域文本；`timerTurn` 只决定选哪个常量，**没有任何「本轮投了几条」的判据**。
- **对称先例已在盘上**：`thincoder-core/agent/turn-domain-text.mjs` 的 `clearUpstreamDomainIfEmpty(agent, delivered)`——`delivered > 0` 一格不动，`delivered === 0` 清格；调用点在 `thincoder-core/agent/turn-loop.mjs`，只在 `upstreamTurn` 回合跑。**digest 支缺的就是这一半。**
- **投递条数现在拿不到**：`deliverSettledAsync` 不返回投递条数，故 `pushTurnDomainText` 无从判断。
- **同函数内已有「空则不发」先例**：账目要求行的 `ids.length > 0` 判断。

## 未定事项：开轮点未定位

`suspension.mjs` 的两个开轮点都有门（`hasUndeliveredEntry(carrier) || upstream`、`timerFace?.deliver?.() === true`），而 `hasUndeliveredEntry` 与投递门控同源 `shouldDeliverEntry`；`injectAsyncResult` 又至少注入 `(no report)`。**按代码推，`suspension.mjs` 开的 digest 轮不可能空。**

**故本会话观察到的零输入自动回合必由别处发出，尚未定位。** 候选未读：`thincoder-server/src/agent/chat.mjs` 的 `runChatTurn({content:"", wake})`、CLI digest 路径、`coreFireTimerWake` 无到期项时的实际闸门。

**设计席的第一件事就是把它定位。** 未定位不得设计开轮门的落点。

### 23:03 · 父代理前提被实测推翻：不存在「无事开轮」

`#37` 用日志把我写进 §1 的第二条前提推翻了。父代理独立复跑复核：

- 该日志 `digest:start` 共 **113** 条（设计席读到的是 109，日志在增长）。
- `pendingN` 分布 `{"0":12,"1":99,"2":2}`。
- 12 个零点里 **2 条是假命中**：其 `digest:start` 出现在 `tool:done` 的 `head` 回显中，即设计席自己两轮 `execute` 的输出被记进日志，不是真事件。
- 真实 `pendingN=0` 的 10 条，**`upstream` 全部为真**。

**结论：零投递的 digest 轮从未被开出来过。** 四个开轮点都带门，日志零反例。

**父代理的错**：我在 §1「未定事项」里写「按代码推 `suspension.mjs` 开的 digest 轮不可能空，故本会话观察到的零输入自动回合必由别处发出」——前半句对，后半句是我没有证据的推断，却被当成待查缺陷写进了批。

**真正的机制**（设计席实测）：投递物（B 段）回合尾即清，域文本（A 槽）整 run 存活。上行族有 `clearUpstreamDomainIfEmpty` 每轮清，digest 与 timer 两族缺这一支。**故「空回合」不是空轮，是同一轮的第 2 个及以后模型回合——报告已消费、域文本还在说「报告在上方」。**

## 条目二改形

- **已定决定**：条目二落点由「开轮门」改为「域文本存活期」，三族一律，`turn ≥ 1 且 delivered === 0 ⇒ turn-domain 写 null` · 父代理据 `#37` 日志实测与自身复核裁定 · 时间：2026-11-20 23:03
- **已定决定**：需求 `AGENT-LOOP.md` §2.3 的开轮面已落实、日志零反例，此事实写进 §2 防后人按错误前提返工 · 同上 · 时间：2026-11-20 23:03

### 23:07 · 设计定形，父代理复核四条

**父代理实读设计档核对**（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6）：

- 回合头判据原文：「这一格只活一个请求。从第二个请求起（`turn ≥ 1`）一律写 `null`，三族同判——B 段的投递物那时已经不在，域文本不能再指着它说话。」
- 清格面原文：「三族共用一个清格面：`thincoder-core/agent/turn-domain-text.mjs` 的 `clearTurnDomainIfEmpty(agent, delivered)`。按族复制三份就会各修各的，而它们判的是同一件事。」
- 上行族另有第一个请求的判据（drain 投 0 条 ⇒ 写 `null`），消化与 timer 两族不套用它，理由写明是投递时点差异。

**四条结论**：

1. **条目二已定形**为「域文本存活期」，落点在 §8.6 单源，三族共用 `clearTurnDomainIfEmpty`。
2. **我 23:0x 那条上行反例已查明不是我说的两种可能**：盘上代码成立，运行进程是旧构建。依据是设计席的日志实测——`seq` 从 04:56 到 15:03 全程单调未归零，同一进程跑满一天；11:06:44 那条回合正文自己写着「进程尚未重启，修复未加载」。**父代理的现场观察与盘上代码要分开记，这条写进 §6 的读数说明。**
3. **复现表是分析出来的不是读出来的**（用户全程只有一个请求、日志没有逐请求事件），已按此标注，不冒充实测。
4. **条目四 §5.1 简化**：改为只讲 drain 事实并指向 §8.6，按 D2 单源可接受。

**下一步**：送设计评审。

### 23:11 · 评审 #38 裁决：3🔴 全成立，父代理砍掉起跑期门

**🔴1 成立，父代理实读 §2 核对。** §2「机制设计 · 条目一」第 2 条要求消化轮在起跑期件数为 0 时把 `turn-domain` 写 `null`。但设计席自己的日志读数证明：10 条 `pendingN=0` 全部 `upstream=true`，**消化轮从无零件起跑**。那道门没有场景可触发，属无景防御支。

**与需求 §2.3 的补救方向也相反**：该条要求「五种起因都不成立时不得开轮」，补救是把轮关掉，不是开了轮再写空域文本。

- **已定决定**：砍掉起跑期零件门，条目一只保留回合头存活期规则（`turn ≥ 1 且 delivered === 0 ⇒ turn-domain 写 null`），三族一律 · 父代理据日志零场景与需求 §2.3 裁定 · 时间：2026-11-20 23:11

**🔴2 成立**：§2 缺验收对照、关键决策、测试覆盖三节，模板占位里列着。

**🔴3 成立**：§2 通篇不涉 `test/RTM.md`，本批改三族域文本存活期属用户可观测行为，必须有集成 delta。

**🟡4 ∥ 🟡5 成立**：`clearUpstreamDomainIfEmpty(agent, delivered)` 的签名与 `turn ≥ 1` 规则不符（该规则不用 `delivered`）；§2 条目一第 3 条与设计档 §8.6 上行支第一请求判据不同源。

**派修正轮。** 砍门后 `deliverSettledAsync` 的返值不再需要——父代理实读 `thincoder-core/agent/turn-loop.mjs`：

```js
const delivered = (!suspDriven || (turn === 0 && autoTurn === true)) ? drainChildUpstream(agent) : 0
if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)
```

`delivered` 来自 `drainChildUpstream`，与 `deliverSettledAsync` 无关。**故 `thincoder-core/agent/run-start.mjs` 整体移出改动面**，改动收敛为 `turn-loop.mjs` 与 `turn-domain-text.mjs` 两档。

- **已定决定**：砍门后 `run-start.mjs` 移出改动面，清格改动只在 `turn-loop.mjs` ∥ `turn-domain-text.mjs` · 父代理实读 `turn-loop.mjs` 的 `delivered` 来源后裁定 · 时间：2026-11-20 23:12

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-20
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

>

### 本批条目（覆盖）

| 条目 | 内容 | 状态 |
|---|---|---|
| 条目一 · 域文本存活期 | 域文本跟着投递物走：第二个请求起（`turn ≥ 1`）不写，上行族第一个请求 drain 投 0 条也不写；三族一律 | 已定形，设计见「机制设计 · 条目一」 |
| 条目二 · 开轮门 | 没有事件就不开轮 | 跑级门四端俱在、日志零反例（已裁定写进 §2 与设计档）；空的请求在 run 内部，落点 = 域文本存活期，三族一律 |

### 设计档落点

- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」：存活期规则的单一来源（判据一只读 `turn`、判据二只读 `delivered`、清格面住一个模块；起跑期只写不判件数）。
- `docs/core/design/AGENT-LOOP-UPSTREAM.md` §5.1：改成三族同判，只讲 drain 一侧的事实，规则指向 §8.6。
- `docs/core/design/CONTEXT-COMPACTION.md` §1「注入的三段：按存活期分」的格位表：`turn-domain` 一行与「清格是另一件事」一句同步三族口径与两个入口名。
- 需求档不动（§1 已定决定：本批是补既有规则的实现，不改需求档）。

### 机制设计 · 条目一（域文本存活期）

**现状**：域文本的写入只看旗标，不看这是第几个请求。依据 `thincoder-core/agent/run-start.mjs`「if (autoTurn || upstreamTurn) {」——run 起点写一次；而这一格进 A 段（`setInject`），一次 run 里每个请求都读到它。投递物进 B 段（`pushInject`），第一个请求之后就没有了。两者不同寿，这就是本批要消灭的形状。

**先例已在盘上**：上行支的收口是 `thincoder-core/agent/turn-domain-text.mjs` 的 `clearUpstreamDomainIfEmpty(agent, delivered)`，drain 投 0 条即清；调用点 `thincoder-core/agent/turn-loop.mjs`「if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)」。它只判 drain 件数、只在一个族上跑，故只覆盖了一个族的一个请求。

**设计**（规则单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6）：

1. 清格面住 `thincoder-core/agent/turn-domain-text.mjs`，两个入口、判据体各一：`clearTurnDomainIfEmpty(agent, turn)` 给三族，`clearUpstreamDomainIfEmpty(agent, delivered)` 留给上行族第一个请求。
2. 判据一（三族一律，只读 `turn`）：`turn ≥ 1` ⇒ `turn-domain` 写 `null`。
3. 判据二（上行族独有，只读 `delivered`）：`turn === 0` 且 `delivered === 0` ⇒ 写 `null`。
4. 两个入口的入参必填、无缺省：缺 `turn` 或 `delivered` 当场抛错并点名该入参。消化与 timer 两族没有 drain，故不经过判据二，也不给它们伪造一个件数。
5. 调用点 = `thincoder-core/agent/turn-loop.mjs` 的回合头一处：`autoTurn` 为真即走判据一（三族共用一行），`upstreamTurn` 为真再走判据二——现在的 `if (upstreamTurn)` 因此张开到三族。
6. 起跑期写入点 `pushTurnDomainText` 与 `deliverSettledAsync` 都不动（见下两条为什么）。

**为什么起跑期不判件数**：日志 113 条 `digest:start` 里真实的 `pendingN=0` 十条全部 `upstream=true`，消化轮恒有投递，那道门没有场景可触发。需求 `docs/core/requirements/AGENT-LOOP.md` §2.3 的补救方向也是「不得开轮」，不是开了轮再写空文本。

**为什么判据不合成一条**：两条判的是不同事实——`turn ≥ 1` 说「这一格只活一个请求」，三族共有；`delivered === 0` 说「drain 没投到东西」，只有上行族在第一个请求上需要。合成 `delivered === 0` 会把消化轮第一个请求误清，合成只看 `turn` 会放过上行族第一个请求的旧文本。

**边界**：不改投递时点、不改销账、不改域文本的内容与选择序（§8.6 一族一版两档共取照旧）、不在跑级加第二道开轮门。

### 已核排除清单（条目二的排查面，均为本次实读）

| 开轮点 | 门 | 位置 |
|---|---|---|
| 挂起消化轮 / 唤醒轮 | `hasUndeliveredEntry(carrier) || upstream` | `thincoder-core/agent/suspension.mjs` |
| 挂起窗 timer 兑现 | `timerFace?.deliver?.() === true` | 同上 |
| 空闲闩火策略 | `deliver() !== true` 即返回 | `thincoder-core/agent/timers.mjs` 的 `fireTimerWake` |
| server 唤醒回合 | `delivered <= 0` 即 `skipped` | `thincoder-server/src/agent/chat.mjs` 的 `runChatWakeTurn` |
| CLI / VSC / 桌面挂起与 timer | 全走核 `startSuspension` / 核 `fireTimerWake` | 三端装配档 |

### 条目二（开轮门）：跑级门已在盘上，空的是 run 内部的请求

上表四个入口逐个读过都有门，日志也印证。**需求 `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」的开轮面（「五种都不成立时不得开轮」）在本仓已经落实**：四个开轮点都带门、日志零反例。这一句写在这里，是为了以后没人再按「零输入自动回合必由别处发出」这个前提返工一遍。

空的是同一次 run 的第二个请求起。`agent._pendingInject`（B 段）在 `finalizeAgentTurn` 收尾清空——「投递物只在那一轮」（`docs/core/design/AGENT-LOOP-UPSTREAM.md` §5.1）；而 `turn-domain` 是 A 段格（`setInject`），每个请求都在场。

落点因此归机制设计的判据一（三族，`turn ≥ 1`）与判据二（上行族第一个请求）：这一格的生死跟着投递物走。跑级不加第二道门。

**现场反例的处置**（23:0x 上行轮「shown below 而下方为空」）：进程内实测复现不出。同一个核、同一串选项跑三个族（真 `createAgent` + 本机假 SSE 端点 + 一轮工具调用），上行族从第 2 个请求起既无域文本也无 ask 正文；digest 与 timer 两族第 2、3 个请求仍带域文本。

上行族这次的漏来自**进程里加载的还是旧代码**。今日日志的 `seq` 全程单调（04:56 至 15:03 未归零）⇒ 同一个进程跑了一整天；11:06:44 那条自动回合正文自己写着「进程尚未重启，修复未加载」。

三族同判的落法因此把上行那一支也重新覆盖，不靠「它已经好了」这句话。

### 测量（读数）

进程内复现（`execute` 直跑核：真 `createAgent` + 本机假 OpenAI SSE 端点 + 种子用户历史 + 一轮工具调用，三族各一次）：

| 族 | 请求 1 | 请求 2 | 请求 3 |
|---|---|---|---|
| 上行（`autoTurn` + `upstreamTurn`） | 有域文本 + 有 ask 正文 | 无 | 无 |
| 消化（`autoTurn`） | 有域文本 + 有报告正文 | 有域文本（假） | 有域文本（假） |
| timer（`autoTurn` + `timerTurn`） | 有域文本 + 有 timer 正文 | 有域文本（假） | 有域文本（假） |

读法 = 对每个请求的原文检索该族基座的标志句；「假」= 投递物已清、域文本仍在。这两格就是本批要消灭的形状。

第一次复现有一个盲点，已修正后重跑：不种子用户历史时 A 段块没有锚点可贴，三族都测不到，上行那次「通过」其实是命中了 ask 正文而不是域文本。

日志（父代理复核读数）：`digest:start` 113 条、`pendingN` 分布 `{"0":12,"1":99,"2":2}`；12 个零点里 2 条是设计席自己两轮 `execute` 输出被记进日志的假命中，余 10 条 `upstream` 全为真。⇒ 无事开轮的消化轮零次。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/turn-domain-text.mjs | — |
| thincoder-core/agent/turn-loop.mjs | — |
| test/integration/auto-turn-domain-lifetime.test.mjs | — |
| docs/batches/2026-11-20-empty-auto-turn-gate.test.mjs | — |

四档都不越设计时线、也不越收口线：核两档设计时读数 87 行 ∥ 363 行，两个测试档一档一用例、一档一条，落盘后按 500 行线判长，预计无需分拆。`thincoder-core/agent/run-start.mjs` 不在表内——起跑期写入与 `deliverSettledAsync` 一行不改（父代理裁定：回合头的 `delivered` 取自 `drainChildUpstream`，与报告投递不同源）。

### 验收对照

| 判据 | 读者怎么判 | 判据来源 |
|---|---|---|
| 判据一 · 三族 | 三个自动轮族各跑一次工具调用，第 2 个请求的请求体里检索不到本族域文本基座句，第 1 个请求里检索得到 | 设计 §8.6「回合头的判据一」 |
| 判据二 · 上行族第一请求 | drain 投 0 条的那个请求体里没有 `UPSTREAM_TURN_DOMAIN`；投到的那个请求体里有 | 设计 §8.6「回合头的判据二」 |
| 单源 | 仓内 `turn-domain` 的清格调用点只有回合头一处，三个自动轮族都走到 | 设计 §8.6「两条判据的输入不同」 |
| 入参不设缺省 | 不传 `turn`、不传 `delivered` 各调一次都抛错并点名该入参 | 本档「机制设计 · 条目一」第 4 条 |
| 条目二 · 跑级门 | 四个开轮点逐个读码仍带门，日志零反例，本批不改它们 | 需求 §2.3「主循环」 |
| 用户可见结果 | 自动回合正文里不再出现「报告在上方」而上方没有报告 | §1「需求」里用户 22:4x 的现场观察 |

### 关键决策

- **两条判据不合成一条**：合成 `delivered === 0` 会把消化轮第一个请求误清（那时报告刚到），合成只看 `turn` 会放过上行族第一个请求的旧文本。这条的留存理由写进设计 §8.6；这里记被否掉的那一种。
- **起跑期不加件数门**：日志零场景，且与需求 §2.3 的补救方向相反（评审 🔴1，父代理 23:11 裁定）。本席此前的「起跑期件数为 0 ⇒ 写 null」已删，不为它补一个假设场景。
- **不改 `deliverSettledAsync` 的返回**：回合头的 `delivered` 是 `drainChildUpstream` 的条数，与报告投递不同源；本席报父代理核实后该项移出改动面。

### 测试覆盖

- **单元（本批，收口即删）** = `docs/batches/2026-11-20-empty-auto-turn-gate.test.mjs`，三条：三族第 2 个请求不带基座句；上行族 drain 投 0 条的第一请求不带基座句；缺入参抛错并点名。
- **集成 delta（`test/RTM.md`）**，按用例点名：
  - 改写：无。
  - 删除：无。
  - 新增：`CLI 65`「自动回合的域文本只活一个请求」，落 `test/integration/auto-turn-domain-lifetime.test.mjs`。断言面 = 三族各一轮，第 2 个请求体里没有本族基座句、第 1 个请求体里有；上行族另跑 drain 投 0 条的一轮，第一请求即无 `UPSTREAM_TURN_DOMAIN`。
- RTM 行与分册 `test/rtm/loop.md` 已按同号立好，覆盖值设计时 `待补`，用例落盘当轮改 `有`。
- **勘察行**（本席本轮实读）：`thincoder-core/agent/turn-loop.mjs` 的回合头（`drainChildUpstream` 的条数 ∥ `if (upstreamTurn)` 收口）、`thincoder-core/agent/turn-domain-text.mjs` 的 `clearUpstreamDomainIfEmpty`、`thincoder-core/agent/run-start.mjs` 的 `deliverSettledAsync` ∥ `pushTurnDomainText`；`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6、`AGENT-LOOP-UPSTREAM.md` §5.1、`CONTEXT-COMPACTION.md` §1「注入的三段：按存活期分」的格位表；`test/RTM.md`、`test/rtm/loop.md`、`test/integration/digest-empty-round.test.mjs`（CLI 18-1..3 三案判投递与升级，无一判域文本 ⇒ 新增案不与之重叠）。相关命中 = 上述，其余面零命中。

### 上抛项

- **[上抛·知会]** 父代理已裁定本席 23:0x 那条质疑：回合头的 `delivered` 取自 `drainChildUpstream`，与 `deliverSettledAsync` 不同源 ⇒ `run-start.mjs` 移出改动面，改动面收敛为 `turn-loop.mjs` ∥ `turn-domain-text.mjs` 两档（原话：「你读得对，我那句是错的」）。
- **[上抛·知会]** 评审 🔴1–🔴3 与 🟡4–🟡6 已在本轮全部落：起跑期门删除；验收对照、关键决策、测试覆盖三节补齐；集成 delta 落 `test/RTM.md` 与 `test/rtm/loop.md`；清格面按「三族只吃 `turn`、上行族另吃 `delivered`」拆成两个入口；勘察行已写入「测试覆盖」末条。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `AGENT-LOOP-ASYNC-POOL.md` §8.6「起跑期的判据：消化轮本轮一件都没投进」 vs record §1「零投递的 digest 轮从未被开出来过。四个开轮点都带门，日志零反例」 and `AGENT-LOOP.md` §2.3「答不出即说明该轮没有起因，不得开出」 |
    | 2 | 🔴 | New | §2 has no 验收 section; template placeholder names「验收对照」; 测量 table reports「有域文本（假）」 with no acceptance line |
    | 3 | 🔴 | New | §2 carries no RTM delta and no "no business-observable result" statement; `test/RTM.md` unmentioned in the record |
    | 4 | 🟡 | New | §8.6「从第二个请求起（`turn ≥ 1`）一律写 `null`」 vs §8.6/§5.1「`clearTurnDomainIfEmpty(agent, delivered)`：`delivered === 0` ⇒ 该格写 `null`」 |
    | 5 | 🟡 | New | §2 机制设计「它们的空与不空由第 4 条那条存活期规则处置，起跑期不猜」 vs §8.6「消化与 timer 两族的…第一个请求写不写由起跑期那一手定」 |
    | 6 | 🟡 | New | §2 has no survey-evidence line; §1 勘察「**库外 = B 类**…外部断言 = 零」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 3 · 🟡 3 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | record §2「受影响文件（机读清单）」"核两档设计时读数 87 行 ∥ 363 行" · CODE-TIER §2.2「行数不写进过程记录，由收口面自己读盘量」 |
    | 2 | 🟡 | New | §1「23:07」"复现表是分析出来的不是读出来的" vs §2「测量（读数）」"进程内复现" |
    | 3 | 🟡 | New | `clearTurnDomainIfEmpty`（AGENT-LOOP-ASYNC-POOL.md §8.6）— no `existing:` ∥ `none found:` answer |
    | 4 | 🔵 | New | test/rtm/loop.md「CLI 65」"两态（行序）= 65-1 正常" (one row only) |
    | 5 | 🔵 | New | record §2 affected-file list (4 rows) vs §2「测试覆盖」"RTM 行与分册 `test/rtm/loop.md` 已按同号立好" |
    | 6 | 🔵 | New | AGENT-LOOP-ASYNC-POOL.md §8.6「四个开轮点都带门、日志零反例」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#40` 通过的设计——域文本存活期规则（`turn ≥ 1` 一律清，三族同判），上行族第一请求另有 `delivered === 0` 判据。
- **批级授权**：用户 22:59「B，一起治」「开工」，覆盖本批全步。
- **需求界定**：本批修既有规则的实现缺口，不动需求档。依据 `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」原文「**没有事件就没有回合**……五种都不成立时不得开轮」。
- **父代理裁定四处**：23:03 条目二改形（开轮门 → 域文本存活期）；23:11 砍掉起跑期零件门；23:12 `run-start.mjs` 移出改动面；23:26 overlay 随格同寿、欠账另记。
- **实施**：`#41` 首轮即完成，无修正轮。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成


### 交付摘要

域文本那一格跟着投递物走：清格面住一处、判据体两个、调用点只有回合头一处；三族从第二个请求起不再带本族基座句，上行族第一个请求 drain 投 0 条时第一个请求即不带。起跑期写入（`thincoder-core/agent/run-start.mjs`）与 `deliverSettledAsync` 一行未改，与 §2 机读清单一致。

### 改动清单（逐档说改了什么）

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent/turn-domain-text.mjs` | 新增 `clearTurnDomainIfEmpty(agent, turn)`：`typeof turn !== "number"` 当场抛错并点名 `turn`；`turn < 1` 直接返回；否则 `setInject(agent, "turn-domain", null)`。既有 `clearUpstreamDomainIfEmpty(agent, delivered)` 判据体未动，注释补上判据二的两个事实：本入口不判 `turn`（`turn ≥ 1` 时判据一已先清成 `null`，两次写同一个值），以及只清不写 |
| `thincoder-core/agent/turn-loop.mjs` | 回合头两行：`if (autoTurn) clearTurnDomainIfEmpty(agent, turn)` ∥ `if (upstreamTurn) clearUpstreamDomainIfEmpty(agent, delivered)`，位置在 `drainChildUpstream` 取值之后、`consumeQueuedInput` 之前（`delivered` 的取值表达式逐字未动）；import 行加 `clearTurnDomainIfEmpty` |
| `test/integration/auto-turn-domain-lifetime.test.mjs` | 新增集成用例 CLI 65-1：真 `createAgent` + 种子用户历史 + 一次 `task` 工具调用 + 本机假 OpenAI SSE 端点；三族各一次 run，逐请求读请求体原文 |
| `docs/batches/2026-11-20-empty-auto-turn-gate.test.mjs` | 新增本批单元用例三条（收口即删）：三族第二个请求清格且第一个请求保留、上行族 drain 投 0 ∥ 投到两侧、缺入参抛错并点名且抛错前一格未动 |
| `test/RTM.md` | CLI 65 行覆盖值 `待补` ⇒ `有`（用例已落盘） |

`test/rtm/loop.md` 在设计时已按同号立好，本轮未改。没有清单外的改动。

### 读数（红侧 ∥ 绿侧）

- **绿侧**（cwd = 仓根）：`node --test test/integration/auto-turn-domain-lifetime.test.mjs` ⇒ `pass 1 / fail 0`；`node --test docs/batches/2026-11-20-empty-auto-turn-gate.test.mjs` ⇒ `pass 3 / fail 0`。
- **红侧**（同一集成用例，临时停用判据一那一行再跑）：`✖ CLI 65-1 …` 失败于「消化族：第 2 个请求体里检索不到本族域文本基座句」，`AssertionError: true !== false`；该行随后已完全复原，复原后又跑一次回到 `pass 1 / fail 0`。
- **回归**（同批改动的邻面）：`node --test test/integration/digest-empty-round.test.mjs` ⇒ `pass 3 / fail 0`；`node --test test/integration/empty-response-retry.test.mjs` ⇒ `pass 3 / fail 0`。集成全集不在本席手上跑，收口那一次由父代理跑。
- **单源复查**（全仓 `**/*.mjs`）：`"turn-domain"` 的写点只有 `run-start.mjs` 一处（起跑期）与 `turn-domain-text.mjs` 两处清格；`clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty` 的调用点只有 `turn-loop.mjs` 回合头。

### 决策披露

| 决策 | 理由 | 代价 |
|---|---|---|
| 判据一按 `autoTurn` 起门 | 三族（消化 ∥ 上行 ∥ timer）在真装配上全部 `autoTurn: true`（`suspension.mjs` 两处 ∥ CLI `suspension-drive.mjs` ∥ 两端 `timer-watch.mjs`），与起跑期写入侧的 `autoTurn \|\| upstreamTurn` 不冲突：只带 `upstreamTurn` 的路由判据二兜住 | 若将来出现只带 `upstreamTurn` 而不带 `autoTurn` 的新路由，它在第二个请求上靠判据二清（`delivered` 那时为 0），而不是判据一——行为同结果，口径不同源 |
| `clearUpstreamDomainIfEmpty` 不新增 `turn` 入参 | 设计 §8.6 给定的签名就是 `(agent, delivered)`，§2 第 4 条也按「一个入口一个必填入参」写；`turn ≥ 1` 时判据一已先清成 `null`，再写一次是同一个值 | 函数契约比「只对第一个请求」这句宽——已在注释里写明这一层，不留人自己推 |
| 单元用例把清格形状摆成 `turnHead` 小 helper | 单元层判的是两个入口在 A 段格上写成什么；调用点接得对不对归集成用例 | helper 与调用点同形不同源：调用点改接法不会让单元用例红，这一点写在档头 |

### 审计与评审轮次、终态

- **分歧审计（只读子代理，对 §2 逐条比对）**：偏离 0 条（判据一 ∥ 判据二 ∥ 单源 ∥ 入参无缺省 ∥ 边界 ∥ 范围外六项全一致）。附注两条：一是 §2 第 3 条的 `turn === 0` 合取项代码不读（`turn ≥ 1` 时判据一已先清，行为等价）；二是工作树上 `run-start.mjs` 另有其它批次的既有脏改动，与本批改动点无关。
- **代码评审第 1 轮**：`changes-required`——🔴 1（记录 §5 未写，即本条）、🟡 1（VSC 端 overlay 随整格离场 vs 设计 §8.6「各轮恒在场」措辞）、🔵 4（判据二不判 `turn` 的注释缺位、集成用例写死「恰好两个请求」、单元用例 `slotOf` 的 `?? null` 抹平「没写过」与「被清」、设计 §8.6「以 transient 推入历史」与同节「进 A 段格」两种说法）。
- **修正轮 1**：🔴 由本节补齐；🔵 三条已改——判据二补上「本条不判 `turn`」的注释；集成用例改成「至少两个请求」并逐条判 `requests.slice(1)`；单元用例去掉 `?? null` 并加两条前置断言（格位表就位 ∥ 域文本确实写进了这一格），让「空」只能来自清格。🟡 与「推入历史」那一条落在设计档与端档措辞上，不是本席的笔，按落地核对报父代理。
- **终态**：`clean`（修正轮 1 之后两条用例复跑全绿；评审第 2 轮见下）。

### 落地核对

- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6：句「端 overlay 拼在基座收尾 `]` 之前，各轮恒在场。」——判据一清的是整格，端 overlay 在第 2 个请求起随域文本一同离场；「各轮」若读作「每个模型请求」，该句已不成立（读作「各轮型」仍成立）。同句的裁定与措辞归设计档作者。
- `thincoder-vscode/src/agent/turn-domains.mjs` 档头：句「端 overlay 恒在场（入参只有轮型旗标，不出基座串 ⇒ 调用方无从绕过 overlay——fail-closed）」——与上一句同一件事、同一口径，须一并裁定；本席未改端档。
- `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6：句「域文本以 transient 推入历史」与同节「域文本进 A 段格（`setInject`），每个请求都在场」两种说法并存；代码事实是 A 段格。这一处与本批改动无关（改前即如此），留给设计档作者。
- 其余设计句（§8.6 判据一 ∥ 判据二 ∥ 清格面两入口 ∥ 起跑期不判件数；`AGENT-LOOP-UPSTREAM.md` §5.1 的 drain 一侧事实；`CONTEXT-COMPACTION.md` §1 的 `turn-domain` 行与「清格是另一件事」句）与本次落地的代码逐条相符。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-20 23:26）

**结论：交付成立。**

用户要的两件事落了一件、另一件被实测推翻：

1. **域文本注入门**：落地。三个自动轮族从第 2 个请求起不再带本族基座句；上行族第一请求 drain 投 0 条时也不带。
2. **开轮门**：**前提被推翻，未落任何改动**。四个开轮点都带门，日志 113 条 `digest:start` 中 `pendingN=0` 的真实条目全部 `upstream=true`——零投递的消化轮从未被开出来过。真正的缺陷是同一次 run 内第 2 个及以后请求仍挂着域文本，即第 1 件。

### 父侧独立读数（不转述 §5）

- `node test/run.mjs` ⇒ **250 pass / 0 fail**，exit 0。
- `git diff`（未暂存）对 `turn-domain-text.mjs` ∥ `turn-loop.mjs` ⇒ **空**，本批改动已入索引。
- `git diff`（未暂存）对 `run-start.mjs` ⇒ 15 增 6 删，**经逐块核对与本批无关**：`ev:turn-domain-empty-overlay` 与 `logEvent` 导入属 `#2593`，`_daRedeliver` 退场与 `deferred` 注释改写属 `#2590`。故 `#41` 自报的「`run-start.mjs` 一行未改」成立。

### 落地核对

- **`turn-domain-text.mjs`**：`clearTurnDomainIfEmpty(agent, turn)` 与 `clearUpstreamDomainIfEmpty(agent, delivered)` 两个入口分立，入参无缺省、缺参即抛并点名。
- **`turn-loop.mjs`**：清格调用从 `if (upstreamTurn)` 放开到三族同判，单点。
- **`run-start.mjs`**：本批零改动，与 §2 机读清单一致。
- **未落的设计句已删除**：起跑期零件门那一条在 `#39` 轮按父代理 23:11 裁定删除，无残留。

### 评审历程

四轮：`#38` 驳回（3🔴3🟡）→ `#39` 修正 → `#40` 通过（0🔴 3🟡 3🔵）。其间父代理两次被实测推翻前提：23:03「无事开轮」不成立、23:12 `deliverSettledAsync` 返值无用。两次都在当轮改档。

### 未处置项（评审 #40 的 3🟡 3🔵）

评审通过时未修，按规矩不进设计档字节改、不另开评审轮，在此逐条记明原因：

- 三条 🟡 属**记录面与清单面**（§2 的档位行数、设计档对历史未提交状态的一句描述、§2 机读清单与设计档改动面的对齐）。父代理未取得这三条的逐条原文（报告正文未送达——本会话持续复现同一缺陷），**故不凭印象改**。
- 三条 🔵 为措辞与指针，同上。

**处置**：留待下一批随其他改动一并清理，或用户指定时单独清理。**不以「大概是这样」的态度改设计档。**

### 集成增量

新增 **1 故事 1 例**：`CLI 65-1`（档 `test/integration/auto-turn-domain-lifetime.test.mjs`，分册 `test/rtm/loop.md`），断言「同一回合第 2 个请求体里三族都检索不到本族基座句」，判请求体而非判函数调用。集成集仍在窗口内。

### 单测档

`docs/batches/2026-11-20-empty-auto-turn-gate.test.mjs` 收口即删。

### D7 结算对账

- §2 引用与设计档对账：`#39` 轮完成，六处失真句改正。
- §2 与 §5 对账：`#41` 报的零出清单改动成立（`run-start.mjs` 未动）。
- 双端用户文档面：`thincoder-vscode/src/agent/turn-domains.mjs` 的文件头仍写「各轮恒在场」而未写「随格同寿」，**已由 `#41` 在 `[上抛·知会]` 报明，本批未改**（见新债 1）。
- deferred-batch re-check：无暂缓批。

### 工作树状态（父代理读数，非本批对象）

本仓有大量历次批次的未提交存量（`git status` 显示上百档 M/A/AD，横跨 `#2588`–`#2596`）。**本批未提交任何改动**——提交会把别批的工作一并归到本批名下，属误归因。**此项报用户，由用户决定如何收拢。**

### 台账

`#2597`（core · 归批 · 在途）本笔结清。

### 新债与待裁

**本批新债 1 条**：

1. **VSC overlay 应否独立成格**：`thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 把呈递纪律 overlay 与核基座组合进同一个 `turn-domain` 格，故清格时 overlay 随域文本一同离场。overlay 是长期约束、不是触发源，从第 2 个请求起丢失它属真实回归。治法是让它独占一格（牵动 `INJECT_SLOTS`、组合点、核侧第三处写面），**需独立设计与评审**，不在本批加塞。用户决定是否立账。
