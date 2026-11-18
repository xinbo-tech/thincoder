# 2026-11-16 · digest-redeliver-marker
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-16 · 来源 = 用户原话「起吧」（承接 `#2507` 的复启条件「2026-11-16-digest-deferred-not-covered 收口后另起独立 fix 批」）。
> 台账 = #2507（core · 归批）。前情 = docs/batches/2026-11-16-digest-deferred-not-covered.md（已收口 2026-11-16）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-16
批起 sha = 3465a8b0342f8e87529d701c72c8309ca0d66f3d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论与裁定（主 agent）

- **覆盖账** = #2507
- **前情** = `docs/batches/2026-11-16-digest-deferred-not-covered.md`（已收口 2026-11-16）——上一批把 `deferred` 判成「不覆盖 + 有界重投」，本批修它留下的语义缺口。
- **已定决定**：起本批 · 用户原话：「起吧」 · 时间：2026-11-16 17:31

### 一、要修的是什么（父侧实读，非转述）

**一个字段两个含义，四处读者中三处按旧义读。**

`thincoder-core/agent/digest-account.mjs` 的见账 pass 在 `deferred` 分支执行 `entry._daDelivered = false`。这枚字段原本只表达一件事——「这条报告的内容已经在历史里了」。复位之后它同时表达「还要再投一次」，于是四处读者里三处读错：

| 读者 | 现判据 | 复位后的行为 |
|---|---|---|
| `shouldDeliverEntry` | `if (entry?._daDelivered === true) return false` | 返回 true ⇒ 重投（**这是想要的**） |
| `accountDigestRound` 见账 pass | `if (entry?._daDelivered !== true) continue` | 跳过 ⇒ 但只要重投一次它就回到 true，能续上 |
| `run-start.mjs` 回退支 | `if (e?._daDelivered === true) pendingAsync[kept++] = e`，否则 `taken.push(e)` | 落进 `taken` ⇒ `pendingAsync.length = kept` 先截断 ⇒ 注入一次 + `releaseSettledEntry`，**离容器** |
| `suspension.mjs` `finishSuspension` idle 支 | `if (e?._daDelivered === true) residual[kept++] = e`，否则 `left.push(e)` | 落进 `left` ⇒ 注入一次并离容器，**绕过升级** |

**后果的准确形状**：不丢件（内容被投了一次），但会话在交付轮之前进入 idle 时，该条会多投一次并永久离开账务面——设计档 `§9.1` 那句「积满 `DA_MISS_LIMIT` 轮即升级，条目离容器」在这条路径上不成立。

**上一批的收口把它记成 `#2507` 并裁定「交付后独立 fix」，本批就是那一批。**

### 二、父侧实读事实（供设计席判断，不是设计决定）

`#2507` 的 evidence 末尾写「修法 = 用独立标记表达『内容已在历史』，须动 `suspension.mjs` 并重评审」——**后半句是未经验证的推断，本批实读推翻了它**：

若「还要再投一次」改用独立标记表达、而 `_daDelivered` 在 `deferred` 后**保持 true**，那么上表四处读者的判据全部照旧成立：

- `suspension.mjs` 的 `=== true` 仍留容器 ✓（内容确实已在历史，这一判断本来就是对的）
- `run-start.mjs` 回退支的 `=== true` 仍留容器 ✓
- `run-start.mjs` 的要求行 `ids`（`pendingAsync.filter((e) => e._daDelivered === true)`）仍含该条 ✓
- 见账 pass 的 `!== true` 跳过条件仍不触发 ✓

改面因此落在 `digest-account.mjs`（见账 pass 分支 + `shouldDeliverEntry` 判据）与 `run-start.mjs`（注入后清标记），`suspension.mjs` 可零改动。

**这一段写进 §1 的理由**：设计席若照 `#2507` 的旧措辞去动 `suspension.mjs`，会改一处本来正确的判据、并让本批多背一个文件的评审面。是否有更好的修法、标记叫什么名字，仍是设计席的判断。

### 三、研究

- **库内 = 已查**：`_daDelivered`（全仓 `**/*.mjs`，9 档命中）→ 三处读者 + 见账 pass + 投递谓词 + 集成断言 `test/integration/digest-empty-round.test.mjs` 的 `assert.equal(entry._daDelivered, false, \`第 ${round} 轮见账后投递账复位\`)`（该断言在独立标记方案下会红，属本批改动面）· `finishSuspension`（`thincoder-core/agent/suspension.mjs` 的 idle 支）· `shouldDeliverEntry` ∥ `accountDigestRound`（`thincoder-core/agent/digest-account.mjs`）· 设计档 `§9.1` 现文「该条投递账复位，下一系统轮重投」· 需求档 `§4.3` 例外句。
- **库外 = B 类**：改动面 = `thincoder-core/agent/digest-account.mjs` ∥ `thincoder-core/agent/run-start.mjs` ∥ 设计档 ∥ 需求档 ∥ 集成用例；外部断言 = 零（本批不引用任何第三方 API、版本、限额或协议行为）。

### 四、父侧已裁与红线

1. **需求层不单列**：本批修的是机制内部语义一致性，用户可观察结果是「报告不重复出现、账目不提前终结」，已由需求档 `§4.3` 现有条文覆盖（「同一报告不反复重投」「未覆盖条目保持可见并计未签收轮，达到上限后升级」）。若设计席实读后认为现有条文盖不住，**上抛**，不要自行扩写需求档。
2. **不扩面**：`helpers.mjs` 三处 `§6.8` 悬空锚、`test/rtm/loop.md` 的「N 态」口径二义，均在别的行上，不进本批。
3. **不丢件是硬底线**：任何修法不得让一条已投递的报告在升级之前彻底离开可见面。多投一次可以接受并被记录，静默消失不行。

### 五、线索（不进本批）

- `coversDigestId` 仍无生产调用者（上一批已判「保留导出只为导出面兼容」）。
- `#2508` `test/rtm/loop.md` 节注「N 态」口径二义，另批。

## 上抛裁定与收口前 fix 指令

### 上抛一：「不丢件」红线的长期判者 —— 裁①（折进 `CLI 18-2`）

`#22` 说得对：验收对照第 2 行的唯一判者是本批要删的单测档，`test/**` 里没有第二处碰 `finishSuspension`。收口即失守，那不叫验收线，叫一次性读数。

**裁①，理由是它与设计增量不冲突**：设计 §2 的「新增 = 零条」说的是**不新开案例**，而 `CLI 18-2` 本来就是本批的改写对象。把「`deferred` 条在 idle 清场不重投、不离容器」折进去是**扩大既有案例的改写面**，不是新增第二例。

那条红线原本写在本批的病灶上：上一批的病就是 `finishSuspension` 把待重投条当残余再注入一次、并随 `residual.length = kept` 截断离开容器。会话退出是真实业务路径，这一面必须有长期判者。

### 上抛二：`test/rtm/loop.md` 表外改动 —— 追认

落地使该档 `CLI 18-2` 的判据格变成假话，同一条规则必须同批改完每一层。表外是因为设计 §2 的受影响文件表没列它（漏列，不是它越权）。**追认，并记为 §2 漏列**。

### 本轮 fix（给设计席）

1. **§2 验收对照第 2 行改写**：判者从「本批单测档」改为「`test/integration/digest-empty-round.test.mjs` 的 `CLI 18-2`」，并写清折进去的那条断言是什么（`finishSuspension` 走 idle 清场 ⇒ `left` 不含该条、`injectResidual` 零调用、条仍在容器）。
2. **§2 集成增量更正**：改写仍是 1 例（`CLI 18-2`），但改写面从「每轮断言」扩到「每轮断言 + 退出清场断言」。
3. **§2 受影响文件补 `test/rtm/loop.md`**（`#22` 的表外改动，追认）。
4. **评审 `#20` 的 🟡1**：§2「机制设计」那句「四处读者读的都是这一件事，判据字面全部不变」与同节改动 2 自相矛盾——改成「三处读者判据字面不变（见账 pass 跳过条件 ∥ `run-start.mjs` 回退支 ∥ `suspension.mjs` idle 清场），`shouldDeliverEntry` 是唯一加第二判据的一处」。
5. **评审 `#20` 的 🟡3**：补函数级判据。`accountDigestRound` 落 50–100 带，写明判过、不抽；`shouldDeliverEntry` 一行谓词，不值一提。`CODE-TIER.md` §3 的口径是「先检查函数，再检查文件」。
6. **评审 `#20` 的 🟡2**：调研行把 `subagent-panel.mjs` 列进 `_daDelivered` 命中——实读那些注释里没有这枚字段（只有 `digested` ∥ `awaitingDigest` ∥ `accountDigestRound`），全仓实测 5 档不是 9 档。重扫后照实写。
7. **评审 `#20` 的 🔵5 / 🔵6 / 🔵7 / 🔵8**：设计档 §8.2 的散文指称换成符号名（`run-start.mjs` 回退支 ∥ `finishSuspension` idle 支 ∥ `accountDigestRound`）；§9.1「每次重投仍计一个未签收轮」的主体是消化轮不是重投；集成增量补四要素；先例行补设计档章节坐标。

### 本轮不做

- 不动实现码（`#22` 的交付已核）。
- 不动需求档（§4.3 已实读盖得住）。
- 不动台账 `#2507`（收口时一并更正它的 evidence）。
- 不碰 `#2508` 的 `loop.md`「N 态」口径。

## 实现 fix 指令（`#27`）：把红线的长期判者写进代码

`#26` 把判者钉在 `CLI 18-2` 上，但那段断言**还没写**——`test/integration/digest-empty-round.test.mjs` 里没有 `finishSuspension` / `injectResidual` 命中（`#26` 实测零命中）。所以验收对照第 2 行眼下仍只有本批要删的单测档在判。本轮把它补上。

### 做什么

在 `test/integration/digest-empty-round.test.mjs` 的 `CLI 18-2` 里加一段：一条报告被记了 `deferred`（欠账未清）之后，走会话退出 `finishSuspension` 的 idle 清场，断言三件事：

1. 返回的 `left` 不含该条；
2. 残余注入器（`injectResidual`）零调用；
3. 该条仍在 `_pendingAsyncResults` 里。

这三条钉的是本批病灶：上一批把待重投条当残余再注入一次，并随 `residual.length = kept` 截断离开容器。

### 判据必须能红

写完要给出红侧读数：临时把 `deferred` 分支改回旧写法（复位 `_daDelivered = false`）后跑 `CLI 18-2`，新断言必须红；复原后绿。红侧读数照 `#22` 那次的口径给出（命令 + 实际报文），写进 §5。

### 不许做的事

- 不改 `suspension.mjs`。它的 idle 清场在 `_daDelivered` 保持为真时天然正确——改它就是把一处对的判据改坏。
- 不加新集成案例。设计增量是「改写 1 例」，`CLI 18-2` 就是那一例。
- 不动 `CLI 18-1`。沉默不重投那面本批一字未碰，它必须始终保持绿。
- 不动本批之外的表外改动。

### 收尾

跑全仓套件（`node test/run.mjs`，仓根），给读数。§5 补本轮记录：加了三段断言、红侧读数、套件读数。

## 二轮评审 `#27` 裁定（`pass`，8 条全收，两条留给实现后一轮清）

`#27` 判 `VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 6。八条我逐条对过代码，全部成立，无一条驳回。

### 两条 🟡：接受，但这一轮改不了

**🟡1 `test/rtm/loop.md` 的判据格比用例窄。** 它说得对：§2 集成增量写「改写面 = 每轮断言 + 退出清场断言」，而 §2 受影响文件给 `test/rtm/loop.md` 的只有一格字段改写，不含退出清场判据。按我自己在上抛二写的理由（同一条规则必须同批改完每一层），RTM 判据格会以比用例更窄的口径认定通过——而这条判据格正是「不丢件」这条红线的长期业务判者。

**🟡2 注入失败支没有判者。** 也说得对：「清欠点在注入成功之后」是我定的设计决定，§2 四行验收（重投一次 ∥ 红线 ∥ 零重投 ∥ 到期升级）没有一行判它。把清欠点写在前、注入失败即丢欠账，不会让任何列出的判者变红。

**两条都改不了的原因**：`§2` 现在被评审 seal 住，eng-coder 这一轮已经在跑（`#30`），它的任务书是 §2 的现行字节。此刻动 §2 会让它建一个评审没读过的东西。

**处置**：实现回来后由设计席一轮补——§2 的 `loop.md` 行扩到与集成增量同口径（带上「`deferred` 条走 idle 清场时零重复投放、条不离容器」），并把这条判据真正写进 `test/rtm/loop.md` 的 18-2 格与该节「交互组件」括注；注入失败支补一行验收（或注明沿用既有重试面、给理由）。

### 六条 🔵：接受，与上面两条同批清

- **`#27`-3** 机读清单的 `行数` 列没写明是批起快照、也没点出量法 `countContentLines`。它自量今日 255 / 211 / 204，与本批落地后的差额相符，所以**档位结论本身复核通过**——只是别人按今天的树去数会对不上。补一句标注。
- **`#27`-4** 档位结论句同时点名 500 与 800，而 `CODE-TIER.md` §5 判「两条线在同一时点都判」是漂移。结论句只留 500。
- **`#27`-5** `accountDigestRound` 记 64 行，它自量 63。我采它的读数（它扫的是函数体，我此前那个数字来源不可靠——这正是「推断不能当读数用」的又一次）。改照实写。50–100 带结论不变。
- **`#27`-6** 设计档 §1 的退出条件句把 timer 写成退出前提，而 `poolLive` 才是退出判、timer 支只在池仍活时开轮（代码自己的注释是「池空窗退交宿主空闲闩」）。这是设计档正文的准确性问题，同批收敛。
- **`#27`-7** §1 收尾「跑全仓套件」是**收口读数**，不是本轮验收面。§2 的验收面是改动面（本批单测档 + `CLI 18-2`），不动。这条追认即可，不改。
- **`#27`-8** §2 集成增量的「怎么做」没点明业务进入口（`loop.md` 该节注里有）。补一句。

### 给 `#30` 的边界（本轮只做一件事）

补 `CLI 18-2` 的退出清场断言——判据就按 §2 验收对照第 2 行与集成增量「怎么算通过」写的：`finishSuspension` idle 清场后返回的 `left` 不含该条、注入器 `injectResidual` 零调用、条仍在 `_pendingAsyncResults`，且这条断言在旧写法（`deferred` 复位 `_daDelivered`）下要能红。

**本轮不做**：不动 `suspension.mjs`、不动 `digest-account.mjs`、不动 `run-start.mjs`、不改 `test/rtm/loop.md`（留给设计席）、不扩 `CLI 18-2` 以外的用例。

## 实现落地后的设计补正（`#27` 两条 🟡）

`#30` 已交付并通过本轮核实：`CLI 18-1` ∥ `CLI 18-2` 双双 `pass`（2/2），`finishSuspension` 真被 `import` 且在 `test/integration/digest-empty-round.test.mjs` 的 203 ∥ 233 行调用，探针残留已复原（`git diff` 里 `suspension.mjs` 零改动）。设计 seal 由实现结束解除，现在把评审 `#27` 当时只能记下的两条 🟡 落进文档。

**裁定：两条都修，都由设计席落笔**（`§2` 是设计席的笔，`test/rtm/loop.md` 的用例判据格与设计席改动同一面）。

| # | 处置 | 修法 |
|---|---|---|
| 🟡1 | 修 | `§2`「受影响文件」里 `test/rtm/loop.md` 那一行现在只写了字段表述的改动（「投递账复位」→「`_daDelivered` 仍真且 `_daRedeliver` 为真」），窄于同节「集成增量」写明的「每轮断言 + 退出清场断言」。扩成同口径：把「`deferred` 条走 idle 清场时零重复投放、条不离容器」写进该行，并**真去改** `test/rtm/loop.md` 的 `CLI 18-2` 判据格与该节「交互组件」括注（现括注只列到「见账 pass」，没有退出清场这一环）。理由：RTM 判据格是这条红线在收口后的长期业务判者（本档「上抛一」裁①），它判得比用例窄，等于那条红线在 RTM 上没有落点 |
| 🟡2 | 修 | `§2`「验收对照」四行判的是重投一次 ∥ 红线不丢件 ∥ 沉默零重投 ∥ 到期升级，没有一行判「清欠点在注入成功之后」这个错误支——而关键决策 3 与设计档 §9.1 都把它定成了设计决定。把清欠点写在前、注入失败即丢欠账，没有任何列出的判者会变红。补一行验收（或注明该支沿用既有首投失败重试面、判据未变并给出理由） |

**边界**：本轮只动 `§2` 与 `test/rtm/loop.md`。不动 `§5`（实现席的笔）、不动需求档、不动实现码、不动 `CLI 56` 与另一端任何编号。

## `#34` 上抛两条裁定

### 上抛一：🔵6 落点 = **这一轮就修**（不改则设计档与代码不符）

`#34` 按我写的边界（只动 `§2` 与 `test/rtm/loop.md`）没动设计档，这是守规矩，不是漏项。我核了代码，这条成立，且比它说的更硬：

`thincoder-core/agent/suspension.mjs` 的挂起循环结构是——第 2 步判 pending 与未 drain 的上行（`const upstream = upstreamWaiting(carrier)`，成立即开轮不退出）；第 3 步 `if (!poolLive(carrier)) break` 是退出终点；第 4 步才是「等下一 settle / 宿主唤醒 / timer 到期」。

**timer 在第 4 步，是等待中的唤醒源，不是退出前提。** 池空时第 3 步就 `break` 了，根本走不到第 4 步。设计档 §7 也自证：「timer 到期件通过核 timers 模块出列。支持空闲唤醒的宿主在空闲时开 timerTurn」——会话退出后 timer 照样由宿主开轮，不需要会话为它活着。

而 `poolLive` 覆盖的是 `_asyncSubagents` ∥ `_asyncAdvisors` ∥ `_bgTasks` ∥ `_browserTasks` ∥ `_pendingAsyncResults` ∥ `consultRunningChildren`——**没有任何 timer 位**。

所以 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 的「池空、无 pending、无上行和无 timer 时退出」里，「无 timer」是一条不存在的条件，读者会据此以为「还有 timer 没到期，会话就不会退」——而实际行为正相反。

**修法**：改成退出判据的真实口径（池四域空 + 无 pending + 无未 drain 上行），并把 timer 从退出前提里摘出来，写清它在第 4 步是等待候选、到期由宿主开 timerTurn。

**为什么现在修而不是收口后**：本批的 `#30` 已交付，那条设计 token 已用完，此刻改设计档不封任何在用凭证。留到收口后再改，就是让一条已知与代码不符的句子跟着收口一起冻结。

### 上抛二：清欠点的长期判者 = **记台账，不进 `CLI 18-2`**

`#34` 把这一行写成「无专设案例，沿用首投注入失败的同一条注入语句与同一个 `shouldDropEntry` 门」——如实写明没有判者，比编一个判者好。

但「注入抛错」在生产里是注入器自身故障，不是业务分歧；`grep injectAsyncResult|injectResidual test/**` 只命中两处 `injectResidual`，都不抛错。为它专设一个集成案例，付出的维护成本高于它守护的风险。处置 = 记一行台账（`认账不排期`），让这条债在台账上可见，而不是埋在随收口冻结的 `§2` 里。

### 本轮 fix 边界

只动 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` 的 §1 那一句及其必要上下文。不动 `§2`、不动 `test/rtm/loop.md`（上一轮已改好）、不动需求档、不动实现码。

## 父席自查：`§2` 第 3、4 行收口后无判者（与 `#22` 指出的第 2 行同一病灶）

我核 `§2`「判者与读数」时读到一句：「第 1、3、4 行由本批单测档 `docs/batches/2026-11-16-digest-redeliver-marker.test.mjs` 判（`node --test`，收口删除）。」

**收口删除之后，这三行就没有判者了。** `#22` 当时只把第 2 行（红线）挑了出来，`#34` 修的是第 2 行与第 5 行，第 3 行与第 4 行原样留着——同一个病灶，换了两个格子。

而它们本来有判者，一直在盘上：

| `§2` 验收行 | 在盘上的长期判者 | 判的是 |
|---|---|---|
| 第 1 行「同一报告不反复重投 + `deferred` 时下一系统轮重投一次」 | `CLI 18-2`（§2 已写明） | 每轮注入次数、未签收轮数 |
| 第 3 行「沉默不触发重投」 | `CLI 18-1`「连空 3 个消化轮不丢不提醒」 | 行为面：零新注入 |
| 第 4 行「至多累积到未签收上限即升级」 | `CLI 18-1`「第 4 轮升级才终局披露，此后零投递」 | 行为面：升级 + 终局披露 + 零投递 |

**口径要说清的一点**：`CLI 18-1` 判的是**行为**（零注入 ∥ 升级 ∥ 零投递），不是字段。第 3 行的判据写的是「`_daRedeliver` 保持假，下一系统轮不投」——字段是因、零注入是果。集成用例判果是对的（字段是内部状态，行为才是业务可观察结果）；字段那半留在批时读数里，随单测档删除。这不算漏判，但 `§2` 必须把这件事写出来，否则读者会以为第 3、4 行只靠一个即将被删的档撑着。

**裁定**：`§2`「判者与读数」那段改写成——第 1、3、4 行的**批时读数**由本批单测档给（收口删除）；**长期判者** = 第 1 行 `CLI 18-2`、第 3 行与第 4 行 `CLI 18-1`，并注明 `CLI 18-1` 判行为面、字段作批时读数。

这是 `§2` 的笔（设计席），我不自己动手。`#36` 正在改设计档 §1，边界不含 `§2`；等它落地后另派一轮只改这一段。

**为什么收口前必须修**：这条正是本批的立批理由。上一批把「判者是即将被删的档」留到收口，最后靠评审 `#22` 才捞出来；这一批若在收口时把同样的话再写一遍删掉，等于没学会。

## `#36` 交付核实与 `#37` 派单

### 核实（实读，不是看报告）

设计档 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §1 落地属实：

- 第 11 行现在只到「用户输入优先。池项 settle 后进入 pending，空闲时开启交付轮。」——旧句尾「池空、无 pending、无上行和无 timer 时退出」已删。
- 第 13 行是新的独立段：「退出判据 = 池四域（子代理、advisor、后台 bash、后台 browser）、pending 单容器和运行中的会诊子调用皆空，且没有未 drain 的上行 ask。timer 不在退出判据内…」

`#36` 引的三条代码读数我接受为已核（它给的 `poolLive` 返回式六项无 timer 位、第 3 步 `break` 先于第 4 步 `waitForSettleOrWake`，与我先前读到的挂起循环结构一致）。

### `#36` 上抛二条，处置

| 上抛 | 处置 |
|---|---|
| 上抛一：清欠点记台账那一行属主 agent 写面，`§2`「上抛项」那段仍写「待父席裁」 | **已落账，本轮消段**。我查了台账：`#2511` 在盘，`kind=tech_todo`、`trigger=认账不排期`，evidence 如实带「无专设案例，沿用首投注入失败的同一条注入语句与同一个 `shouldDeliverEntry` 门」与 grep 读数（`injectAsyncResult\|injectResidual test/**` 只中两处 `injectResidual`，都不抛错）。既然是既成事实，`§2` 里那句「收口前必须有处置」就该写成「已记台账 `#2511`（认账不排期）」 |
| 上抛二：`§2`「受影响文件」给设计档那行写「§8.2 ∥ §9.1 ∥ §9.3」，本轮改动落在 §1，少一节 | **本轮补**。这是 D7 的「§2 ↔ 设计档对账」项：`§2` 说本批改哪几节，实际还动了 §1，读者按 `§2` 核会以为 §1 未动 |

### `#37` 派单（`§2` 三处，一次改完）

① **判者与读数**：现文「第 1、3、4 行由本批单测档判（`node --test`，收口删除）」收口后为假——单测档删了，这三行就无判者。实读确认它们有长期判者：第 1 行 = `CLI 18-2`；第 3 行「沉默不触发重投」与第 4 行「至多累积到未签收上限即升级」= `CLI 18-1`（第 2、3 轮 `injections(agent) === 1` 配 `_daMissRounds` 递增、条留容器、零提醒零升级；第 4 轮 `_unsettledDigests.length === 1`、`missRounds = 4`、`reminders === 1`、提醒句「after 4 digest rounds」）。改写时须注明：`CLI 18-1` 判**行为面**，字段 `_daRedeliver` 那半留在批时读数里随单测档删除——字段是因、零注入是果，集成用例判果是对的。

② **受影响文件**：设计档那一行补 §1。

③ **上抛项**：改成已落账形（`#2511`，`认账不排期`）。

**为什么这三处必须收口前改**：① 是本批的立批理由（上一批把「判者是即将被删的档」留到收口，靠评审 `#22` 才捞出来）；② 与 ③ 是文档说的与盘上做的不一致，收口一旦冻结就成永久错误记录。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 覆盖条目

- **#2507**（core · 归批）= 本批唯一覆盖条目：见账 pass 在 `deferred` 支复位投递账 `_daDelivered`，一枚字段因此兼有两个含义，四处读者里三处按旧义读错。
- 需求面：`docs/core/requirements/AGENT-LOOP.md` §4.3「同一报告不反复重投。唯一例外：模型显式声明「本轮未处理」（`deferred`）时，该条在下一个系统轮重投一次，至多累积到未签收上限即升级」——本批要保住的正是这一句，需求档零改动。

**明确不进本批**（§1 四已裁）：`helpers.mjs` 三处 `§6.8` 悬空锚 · `test/rtm/loop.md` 的「N 态」口径二义（`#2508`）· `coversDigestId` 无生产调用者（保留导出为导出面兼容，已有裁定）。

### 设计档落点

`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` 四节：

- §1 挂起与 digest：退出判据里把 timer 摘出去——它是挂起等待的唤醒源，不是退出前提（池空即退，到期件由宿主开 timer 轮）。
- §8.2 账目：`deferred` 那一行改「记一次重投欠账」，其后加两段「两条事实两个字段」。
- §9.1 规则：唯一例外改欠账表述，清欠点与注入失败的重试写在句内。
- §9.3 回退与退出：补一句「欠账在会话结束后不兑现」。

### 机制设计

**两条事实分住两个字段，互不顶替。**

- `_daDelivered === true` = 这份内容已经在这段对话的历史里。三处读者判据字面不变（见账 pass 的跳过条件 ∥ `run-start.mjs` 回退支 ∥ `suspension.mjs` 的 `finishSuspension` idle 清场）；`shouldDeliverEntry` 是唯一加第二判据的一处。
- `_daRedeliver === true` = 还欠一次投递。只有 `deferred` 记它，只有投成之后清它。

**改动三处，全在 `thincoder-core/agent/`：**

1. `digest-account.mjs` 见账 pass 的 `deferred` 支（`accountDigestRound` 内）：`entry._daDelivered = false` 改成 `entry._daRedeliver = true`，`_daDelivered` 一字不动。
2. `digest-account.mjs` 的 `shouldDeliverEntry`：判据从「`_daDelivered` 为真即跳过」改成「未投递，或欠账未清，且本回合是系统轮 ⇒ 投」。
3. `run-start.mjs` 会话态支的注入循环：`e._daDelivered = true` 之后加 `e._daRedeliver = false`——投成才清欠；注入抛错停在 await 上，欠账留着，下一系统轮照旧重试（与首投的注入失败同判）。

**零改动**：`suspension.mjs` 的 `finishSuspension` idle 清场支不动（`=== true` 留容器本来就是对「内容已在历史」的正确判断）；`run-start.mjs` 回退支不动；见账 pass 的跳过条件 `_daDelivered !== true` 不动；账目要求行的 `ids` 过滤不动。

**被否的方案与其实验**：`#2507` 记的修法是「须动 `suspension.mjs` 并重评审」。按四处读者的判据逐条走查后否掉——欠账改用独立字段、投递账保持为真时，四处判据全部照旧成立，`suspension.mjs` 的 `=== true` 本来就对；去改它会把一处正确判据改坏，并让本批多背一个文件的评审面。另一条被否的是「保留复位、在另外三处各补一条第二判据」：那等于让三处读者各自记住「复位还可能表示还要再投」，把同一个歧义复制成三份。

**边界**：欠账只在会话态兑现。会话结束后（回退支 ∥ 退出清场）带欠账的条不注入、也不动容器——内容已在历史，不构成丢件；条目留在容器里，状态面照旧显示 `unaccounted`。

**同一条规则的其余落点（实现时一并改）**：`digest-account.mjs` 文件头「见账后复位投递账、下一系统轮重投」，`shouldDeliverEntry` ∥ `accountDigestRound` 文档注释里「投递账复位」各句，`run-start.mjs` 会话态支「已投递条恒跳过」那句。`helpers.mjs` 的账目要求行正文不改——它说的是「下一系统轮再投一次」，行为没变。

### 受影响文件

| 档 | 改什么 |
|---|---|
| `thincoder-core/agent/digest-account.mjs` | `deferred` 支换字段 ∥ `shouldDeliverEntry` 加欠账判据 ∥ 注释同步 |
| `thincoder-core/agent/run-start.mjs` | 会话态支注入后清欠 ∥ 注释同步 |
| `test/integration/digest-empty-round.test.mjs` | 用例 `CLI 18-2` 的断言改写（见「集成增量」） |
| `docs/batches/2026-11-16-digest-redeliver-marker.test.mjs` | 本批单测档：新建，收口删除 |
| `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` | §1（退出判据把 timer 摘出去）∥ §8.2 ∥ §9.1 ∥ §9.3 |
| `test/rtm/loop.md` | `CLI 18-2` 判据格：加两条事实（`_daDelivered` 仍真 ∥ `_daRedeliver` 为真）与退出清场判据（`deferred` 条走 idle 清场时零重复投放、条不离容器，对照侧未投递条照旧进 `left`）∥ 该节「交互组件」括注补 `finishSuspension` 的 idle 清场一环 |

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/agent/digest-account.mjs | — | 251 |
| thincoder-core/agent/run-start.mjs | — | 209 |
| test/integration/digest-empty-round.test.mjs | — | 203 |
| docs/batches/2026-11-16-digest-redeliver-marker.test.mjs | — | 新 |
| test/rtm/loop.md | — | — |
```

第三列 = 该档在**批起快照**上的内容行数，量法 = `countContentLines`（`docs/core/standards/CODE-TIER.md` §2.2 ∥ §7）；快照里没有这一档就写字面 `新`。

三个在盘码档都 ≤ 设计时线 500（`CODE-TIER.md` §2.1），第二列按判据写 `—`。新建的单测档按本次落盘长度计。

**函数级判据**（`docs/core/standards/CODE-TIER.md` §3「函数档位」：「先检查函数，再检查文件。」）：`accountDigestRound` 函数体 63 行（node 行扫），落 50–100 带——见账一遍 ∥ 销账一遍 ∥ 升级四步各是一个概念，按概念切碎只会把同一条判定拆到两处，判过不抽；`shouldDeliverEntry` 两行谓词，远在 50 带之下，不抽。

### 验收对照

| 需求档 §4.3 的句子 | 判据 |
|---|---|
| 「同一报告不反复重投」+「`deferred` 时下一个系统轮重投一次」 | `deferred` 之后 `_daDelivered` 仍为 `true`、`_daRedeliver` 为 `true`；下一系统轮投过之后 `_daRedeliver` 为 `false`、`_daDelivered` 仍 `true` |
| 「未覆盖条目保持可见」（红线：不丢件） | 一条被 `deferred` 标过的条在 `suspension.mjs` 的 `finishSuspension` idle 清场里不进返回的 `left`、仍留在 `_pendingAsyncResults`，且注入器 `injectResidual` 零调用（不重复投放）——判者 = `test/integration/digest-empty-round.test.mjs` 的 `CLI 18-2` |
| 「沉默不触发重投」 | 无处置词 ∥ 零痕迹的条 `_daRedeliver` 保持假，下一系统轮不投 |
| 「至多累积到未签收上限即升级」 | 每个消化轮（处置词为 `deferred` 时）仍 `_daMissRounds += 1`，达 `DA_MISS_LIMIT` 照旧走升级四步（账本 → 提醒 → 离容器 → 终局披露） |
| 「该条在下一个系统轮重投一次」（清欠点 = 这次重投真的投成才算兑现） | 注入抛错 ⇒ `_daRedeliver` 仍真、投递账不动，下一系统轮照旧重投；清欠写在注入成功之后（`run-start.mjs` 会话态支注入循环里 `_daDelivered = true` 之后那一条）。判者 = 与首投注入失败共用的那条注入语句与同一个 `shouldDeliverEntry` 门，本批未新增错误面；无专设案例，缺口已记台账 `#2511`（`认账不排期`，见「判者与读数」） |

判者与读数：每行两类判者——**批时读数**读字段（本批单测档 `docs/batches/2026-11-16-digest-redeliver-marker.test.mjs`，`node --test`，收口删除），**长期判者**读行为（集成用例 `test/integration/digest-empty-round.test.mjs`，收口后仍在盘）。收口删除只拿走批时读数，不拿走判者。

| 验收行（需求档 §4.3 的句子） | 批时读数（本批单测档，收口删除） | 长期判者（收口后仍在盘） |
|---|---|---|
| 第 1 行「同一报告不反复重投 + `deferred` 时下一系统轮重投一次」 | `_daDelivered` 仍真 ∥ `_daRedeliver` 置真、投后清假 | `CLI 18-2`：每轮注入次数、未签收轮数、容器留存、升级后零投递 |
| 第 2 行「未覆盖条目保持可见」（红线：不丢件） | `finishSuspension` idle 清场的三断言 | `CLI 18-2`：同一段退出清场断言（`left` 不含该条 ∥ `injectResidual` 零调用 ∥ 条留 `_pendingAsyncResults`），并带未投递对照条 |
| 第 3 行「沉默不触发重投」 | `_daRedeliver` 保持假 ∥ `shouldDeliverEntry` 为假 | `CLI 18-1`：连空 3 个消化轮，注入次数恒 1、`_daMissRounds` 递增到轮号、条留容器、零提醒零升级 |
| 第 4 行「至多累积到未签收上限即升级」 | 升级四步的字段面（`missRounds` = 上限、欠账随之失效） | `CLI 18-1`：第 4 轮 `_unsettledDigests` 恰一条（`missRounds = 4`）、UNSETTLED 提醒一条（句含 `after 4 digest rounds`）、正文出现 2 次、条离容器 |
| 第 5 行「该条在下一个系统轮重投一次」（清欠点 = 投成才兑现） | 无字段级专设案例 | 无专设案例——见下段：已记台账 `#2511`（`认账不排期`） |

`CLI 18-1` 判的是**行为面**（零新注入 ∥ 升级 ∥ 零投递），不是字段：第 3 行写的「`_daRedeliver` 保持假」是因，零注入是果，集成用例判果是对的。字段那半留在批时读数里，随单测档删除；这不构成漏判。

第 5 行（清欠点）没有专设案例：`test/**` 里只有 `CLI 18-2` 里的 `injectResidual`（不抛错），没有喂抛错注入器的用例。这一支沿用首投注入失败的重试面，本批字面未动；缺口已记台账 `#2511`（`认账不排期`）。

### 集成增量（`test/RTM.md`）

- **改写** = `CLI 18-2 显式 deferred：下一系统轮重投，积满上限升级后零投递`（`test/integration/digest-empty-round.test.mjs`），改写面 = **每轮断言 + 退出清场断言**：
  - **怎么做**：业务进入口 = CLI 会话里一条后台报告被投递之后的连续消化轮（同 `test/rtm/loop.md` 的 18 节注）；夹具照旧（`createAgent` + 逐轮 `runAgent(agent, "", {}, { autoTurn: true })`，桩恒回 `deferred` 正文，条目 id = 26）；每轮见账后读两条事实；条带未清欠账时调 `suspension.mjs` 的 `finishSuspension(agent, { injectResidual })`，读返回面与容器。
  - **怎么算通过**：每轮见账后 `_daDelivered === true` 且 `_daRedeliver === true`（旧断言是「投递账复位」`_daDelivered === false`）；`finishSuspension` 的 idle 清场后返回的 `left` 不含该条、注入器零调用、条仍在 `_pendingAsyncResults`；轮次计数、注入次数、容器留存、升级四条断言照旧。
  - **异常**：零新错误面；清理失败沿 `removeTempDirBestEffort` 可见，不判红整档。
  - **证据** = `test/integration/digest-empty-round.test.mjs`；业务判据回指 `test/rtm/loop.md` 的 `CLI 18-2` 行。
- **删除** = 零条。**新增** = 零条。
- `test/RTM.md` 的 `CLI 18` 行不动：它写的是业务面「有界重投、到期升级」，本批没有改这一面。

### 关键决策

1. 欠账独立成字段，`_daDelivered` 在 `deferred` 后保持为真——理由 = 四处读者里三处读前者，一枚字段兼两义正是本批要修的东西。
2. 字段名 `_daRedeliver` 归既有命名族（`_daDelivered` ∥ `_daMissRounds` 是同一枚条目对象上的兄弟字段），不新造命名面。
3. 清欠点在注入成功之后，不在注入之前——注入抛错时欠账留着，与「未投成才重试、已投递不重投」的既有语义同形。
4. `suspension.mjs` 零改动——理由见「被否的方案与其实验」。
5. 回退面与会话结束面都不兑现欠账——两处之后都没有系统轮，§9.1 的例外无处兑现，因此不与需求档 §4.3「在下一个系统轮重投一次」相违（评审 🟡4 的处置：不是冲突，是把该句的射程读准）；硬底线是不丢件，内容已在历史即满足。

### 上抛项

无待裁项。需求语义层：需求档 §4.3 盖得住本批（§1 四第 1 条的前提实读成立），评审 🟡4 指的那处「§9.3 与 §4.3 相违」按射程读准判掉（处置 = 关键决策 5）。

验收对照第 5 行（清欠点）的长期判者已落账：台账 `#2511`（`kind=tech_todo` · `trigger=认账不排期`），处置 = 不为「注入抛错 ⇒ 欠账留着」专设集成案例。理由：注入抛错属注入器自身故障、非业务分歧，专设案例的维护成本高于它守护的风险；这一支沿用首投注入失败的同一条注入语句与同一个 `shouldDeliverEntry` 门。

### 调研与先例

- **库内 = 已查**：`_daDelivered`（全仓 `**/*.mjs`）5 档——`thincoder-core/agent/digest-account.mjs`（见账 pass 跳过条件 ∥ `shouldDeliverEntry` ∥ 文件头与两处文档注释）· `thincoder-core/agent/run-start.mjs`（会话态支 ∥ 回退支 ∥ 要求行 `ids` 过滤）· `thincoder-core/agent/suspension.mjs`（`finishSuspension` idle 清场）· `thincoder-core/agent-tools/subagent-async.mjs`（注释）· `test/integration/digest-empty-round.test.mjs`（`CLI 18-1` ∥ `CLI 18-2` 的断言）；本批单测档另有命中，随收口删除。`subagent-panel.mjs` 无此字段（只有 `digested` ∥ `awaitingDigest` ∥ `accountDigestRound`）。
- **库外 = B 类**（同 §1 三）：改动面全是本仓码档与文档，外部断言 = 零。
- **最近先例** = 同族的 `_daMissRounds`（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md §8.2`「账目」∥ §8.3「升级」）：条目字段、`_da` 前缀、由 `accountDigestRound` 独占读写；本批沿用这一形状，不新增命名面。
- **造锚检查**：本批不新增悬空锚；设计档引用的 `§1` / `§8.2` / `§9.1` / `§9.3` 四节都在同档内。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 批档 §2「机制设计」"四处读者读的都是这一件事，判据字面全部不变" vs 同节改动 2 "判据从「`_daDelivered` 为真即跳过」改成「未投递，或欠账未清，且本回合是系统轮 ⇒ 投」" |
    | 2 | 🟡 | New | 批档 §2「调研与先例」"`subagent-async.mjs` 与 `subagent-panel.mjs` 的注释"；`subagent-panel.mjs` 内无 `_daDelivered`；§1「三、研究」"9 档命中" vs 实测 5 档 |
    | 3 | 🟡 | New | 批档 §2 "三个在盘码档都在设计时线（500）与收口线（800）之下"；`CODE-TIER.md` §3 "先检查函数，再检查文件。"；`accountDigestRound` 落 50–100 带 |
    | 4 | 🟡 | New | 设计档 §9.3 "在回退支与退出清场都不再注入" vs 需求档 §4.3 "该条在下一个系统轮重投一次"；批档 §2「上抛项」"无冲突、无未决语义"；`suspension.mjs` `carrier._daSession = false` |
    | 5 | 🔵 | New | 设计档 §8.2 "起跑回退支与退出 idle 清场把它当未投递" |
    | 6 | 🔵 | New | 设计档 §9.1 "每次重投仍计一个未签收轮"；`run-start.mjs` `if (!shouldDeliverEntry(e, autoTurn)) continue` 在 `digestRound` 支之外 |
    | 7 | 🔵 | New | 批档 §2「集成增量」"每轮见账后的断言从「投递账复位（`_daDelivered === false`）」改成「`_daDelivered` 仍真 + `_daRedeliver` 为真」" |
    | 8 | 🔵 | New | 批档 §2「调研与先例」"最近先例 = 同族的 `_daMissRounds`：条目字段、`_da` 前缀、由见账 pass 独占读写" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 4 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-16

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「集成增量」"改写面 = **每轮断言 + 退出清场断言**" vs §2「受影响文件」`test/rtm/loop.md` 行 "「投递账复位」改成「`_daDelivered` 仍真且 `_daRedeliver` 为真」"；`test/rtm/loop.md` 18-2 判据格现值同前句 |
    | 2 | 🟡 | New | §2「关键决策」"清欠点在注入成功之后，不在注入之前" ∥ 设计档 §9.1 "注入失败则欠账留着、再下一系统轮重试" vs §2「验收对照」四行与「判者与读数」无该支判者 |
    | 3 | 🔵 | New | §2「受影响文件（机读清单）」`行数` 列 251/209/203；`CODE-TIER.md` §2.2 "必须在当前过程记录中携带批起快照的内容行数"；自量今日 255/211/204 |
    | 4 | 🔵 | New | §2 "三个在盘码档都在设计时线（500）与收口线（800）之下"；`CODE-TIER.md` §5 "把 500 搬进收口门，或让两条线在同一时点都判，都是漂移。" |
    | 5 | 🔵 | New | §2 "`accountDigestRound` 64 行"；自量函数体 63 行；50–100 带结论不变 |
    | 6 | 🔵 | New | 设计档 §1 "池空、无 pending、无上行和无 timer 时退出"；`startSuspension` 的 `poolLive` 退出判 ∥ "池空窗退交宿主空闲闩" |
    | 7 | 🔵 | New | §1「实现 fix 指令（`#27`）」"跑全仓套件（`node test/run.mjs`，仓根），给读数。" |
    | 8 | 🔵 | New | §2「集成增量」"夹具照旧（`createAgent` + 逐轮 `runAgent(agent, "", {}, { autoTurn: true })`"；`test/rtm/loop.md` 18 节注 "进入口 = CLI 会话里一条后台报告被投递之后的连续消化轮" |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 6 · 未标 0

## §4 用户批准（主 agent）

- **批准形**：用户原话「开工」，时点 = 2026-11-16，落在 §3 评审通过（含 `#27` 那轮重审）之后、实现席首次 spawn 之前。
- **批准范围**：§2 的五行验收面，加上设计档 `§1` ∥ `§8.2` ∥ `§9.1` ∥ `§9.3` ∥ `§10` 的落点；期间无新语义加入。
- **二次批准**：无。实现期间用户未改口径。`#34` ∥ `#37` 两轮文档修订属评审发现的补正（`#27` 的 🟡1 ∥ 🟡2 与 `#36` 上抛的 `§2` 缺口），不越本批准范围。

## §5 实施记录（eng-coder）
**状态行**：实施完成



> 实施席 = eng-coder · 2026-11-16 · 覆盖条目 = #2507（本批唯一条目）

### 一、交付摘要

两条事实分住两个字段：`_daDelivered` 只说「这份内容已经在这段对话的历史里」，新增的 `_daRedeliver` 只说「还欠一次投递」。收到 `deferred` 之后前者保持为真、后者置真；投成才清后者。

- `thincoder-core/agent/digest-account.mjs`：见账 pass 的 `deferred` 支换成 `entry._daRedeliver = true`（`_daDelivered` 一字不动）；`shouldDeliverEntry` 判据改为「未投递，或欠账未清，且本回合是系统轮」；文件头、谓词文档注释、`accountDigestRound` 文档注释同步成同一条规则。
- `thincoder-core/agent/run-start.mjs`：会话态注入循环在 `e._daDelivered = true` 之后加 `e._daRedeliver = false`——清欠点在注入成功之后，注入抛错则欠账留着、下一系统轮重试；同段注释同步。
- 零改动（按设计）：`suspension.mjs` 的 idle 清场、`run-start.mjs` 回退支、见账 pass 的 `_daDelivered !== true` 跳过条件、账目要求行的 `ids` 过滤。四处判据照旧只读 `_daDelivered`，字面一字未动。

### 二、逐条对照（设计档验收对照四行）

| 需求档 §4.3 的句子 | 状态 | 读数 |
|---|---|---|
| 「同一报告不反复重投」+「`deferred` 时下一个系统轮重投一次」 | ✅ 完成 | 单测档第 1 例：`deferred` 见账后 `_daDelivered === true`、`_daRedeliver === true`、条留容器；一次 `beginRun`（系统轮）之后 `_daRedeliver === false`、`_daDelivered === true`、正文出现恰一次；再下一次系统轮零注入。另由集成用例 `CLI 18-2` 在同一机制上判：每轮注入次数、未签收轮数、容器留存、升级四条断言照旧全绿 |
| 「未覆盖条目保持可见」（红线：不丢件） | ✅ 完成 | 单测档第 2 例：`finishSuspension` 的 idle 清场里该条不进 `left`、`injectResidual` 零调用、仍留在 `_pendingAsyncResults`；同例带对照侧（未投递条照旧注入一次并离容），证明这三条断言不是在读一个恒空的集 |
| 「沉默不触发重投」 | ✅ 完成 | 单测档第 3 例：无处置词的条 `_daMissRounds` 加一、`_daRedeliver` 保持假、`shouldDeliverEntry` 为假、系统轮实际零注入 |
| 「至多累积到未签收上限即升级」 | ✅ 完成 | 单测档第 4 例：达 `DA_MISS_LIMIT` ⇒ 升级账本一条（`missRounds` = 上限）、UNSETTLED 提醒一条、终局披露正文一次、条离容器、欠账随之失效 |

### 三、验证读数（读数的家 = 本段与命令输出）

- 本批单测档：`node --test docs/batches/2026-11-16-digest-redeliver-marker.test.mjs` → `pass 4 / fail 0`。
- 集成用例（改写面）：`node --test --test-name-pattern=CLI 18 test/integration/digest-empty-round.test.mjs` → `pass 2 / fail 0`（`CLI 18-1` ∥ `CLI 18-2`）。
- 全仓套件（AGENTS.md 口径，仓根）：`node test/run.mjs` → 225 条全绿、exit 0。
- **红侧实验（判据能红才立得住）**：把 `deferred` 支临时改回 `entry._daDelivered = false`、`shouldDeliverEntry` 改回旧判据后，同一单测档 4 例中第 1 例红，报错为 `投递账不复位——内容已在历史` 的 `false !== true`；其余三例绿的正是「不丢件 ∥ 沉默零重投 ∥ 到期升级」三条本批要求不得改动的面。复原后重跑四例全绿。

### 四、自查轮次与终局

- **内部偏离审计（explore，只读）1 轮**：代码面与设计逐点一致（§2 机制设计七点全部 ✅、零静默简化、零漏判验收行）；判 `divergent`，唯一一条是文档面漂移——`test/rtm/loop.md` 的 `CLI 18-2` 判据格写着「投递账复位」，被本批落地变成假话。当轮修掉（见第七段）。
- **独立代码评审（advisor，code）1 轮**：`VERDICT: pass`，计数 🔴 0 · 🟡 4 · 🔵 2，无 must-fix 项。处置：🟡4（`shouldDeliverEntry` 注释把首投失败与重投失败写成合取）当轮改成「或」并与 `run-start.mjs` 同形；🔵5（单测档沉默例断言 `undefined` 与生产形态 `false` 不一致）当轮改成假值断言；🟡1 由本段自身落定；🟡2 = 表外改动，第七段披露；🟡3 = 红线验收行的唯一判者是本批要删除的单测档，按「不扩集成面」上抛（见下）；🔵6 采纳不改——红侧读数属可丢弃载体（本段第三段），写进判据格会变成时点陈述。
- **终局状态**：`clean`（0 轮 stalled，修正 2 轮：审计 1 轮 + 评审 1 轮）。

### 五、决定披露

| 决定 | 依据 | 代价 ∥ 风险 |
|---|---|---|
| `shouldDeliverEntry` 先判回合、再判两条事实（`autoTurn !== true` 早退） | 读起来一条事实一件事；与旧式「先判账后判轮」的取值等价（`autoTurn` 假时两种写法都返回假） | 无 |
| 清欠点放在注入成功之后（与设计决策 3 一致） | 注入抛错时欠账留着 ⇒ 下一系统轮重试，与「未投成才重试」同形 | 无 |
| 单测档放在 `docs/batches/`（与批档同名） | 设计档 §2 指定；收口删除，不留常驻可执行件 | 无 |


### 六、落地核对

**落地核对：无**（设计档 §8.2 ∥ §9.1 ∥ §9.3 的三节文字在本批落地后仍然成立，本席未改设计档；需求档零改动，`§4.3` 的例外句照旧成立）。

### 七、表外改动（各带理由）

- `test/rtm/loop.md` 的 `CLI 18-2` 判据格：「投递账复位」改为「投递账 `_daDelivered` 仍真且重投欠账 `_daRedeliver` 为真」。理由 = 本批落地使该句变成假话，同一条规则必须在同一批改完每一层——留下的旧句会让下一个读者按相反判据验证该用例。该档不在设计档 §2 的受影响文件表内，故在此披露；未碰同档 `#2508` 记的「N 态」口径问题。

### 八、本轮补录（§1 `#27` 交付：把红线的长期判者写进 `CLI 18-2`）

**改了什么**

- `test/integration/digest-empty-round.test.mjs` 的 `CLI 18-2`：第 1–3 轮每次见账后追加一段会话退出断言——`finishSuspension` 的 idle 清场返回的 `left` 不含该条 ∥ 残余注入器 `injectResidual` 零调用 ∥ 条仍留 `_pendingAsyncResults` ∥ 退出清场零新注入。调用窗照设计档 §9.3 写的样子（会话结束后 `_daSession` 已复位）：清场前复位、测完当即还原，后面几轮仍走会话态。
- 同例尾部加对照侧：一条**未投递**条走同一条清场路径照旧进 `left`、被注入一次、离容器——证明上面三条读的不是恒空集。对照侧用独立标记 `CONTRAST_MARK`（不与 `MARK` 共用：残余注入器把正文推回历史，共用会让 `injections()` 多算一次）。
- 文件头补一句退出清场面的业务结果，机制权威补 §9.3。
- **零改动**：`thincoder-core/agent/suspension.mjs` ∥ `digest-account.mjs` ∥ `run-start.mjs` ∥ `CLI 18-1` ∥ `test/rtm/loop.md`（末者按 `#27`「留给设计席」未动；我在本轮中途改过一次，审计指出后已 `git checkout` 还原，工作树与索引一致——`git diff --stat test/rtm/loop.md` 空）。

**判据能红（三发读数；每发都是临时改动，用完复原，最后重跑为绿）**

- **A（`#27` 指定的回退）**：把 `digest-account.mjs` 的 `deferred` 支改回 `entry._daDelivered = false`，`node --test --test-name-pattern "CLI 18-2" test/integration/digest-empty-round.test.mjs` → 红于 `第 1 轮见账后投递账仍为真（内容已在历史）`，报文 `false !== true`。这一发**跑不到新断言**——断言按轮序，字段断言在前。诚实记下，另补 B、C 两发。
- **B（同一回退下临时停用那两条字段断言）**：同一命令 → 红于 `第 1 轮退出清场：待重投条不进 left（内容已在历史）`，报文 `true !== false`。证明新断言块自身能红。
- **C（不动用例，只让清场把欠账未清的条也算残余）**：`suspension.mjs` 的 idle 分区临时改成 `e?._daDelivered === true && e?._daRedeliver !== true` → 同一命令 → 红于同一条 `第 1 轮退出清场：待重投条不进 left（内容已在历史）`（`true !== false`），而每轮的字段断言全绿。这一发打的是「新断言是这条面唯一判者」——收口删掉单测档之后，仍有人判它。
- 复原后：`node --test --test-name-pattern "CLI 18" test/integration/digest-empty-round.test.mjs` → `pass 2 / fail 0`。

**套件读数**：`node test/run.mjs`（仓根）→ `tests 225 / pass 225 / fail 0`，exit 0。

**「五、决定披露」那一行的处置**：上一轮表里写「未把 `finishSuspension` idle 清场折进集成用例 … 该红线在收口后无长期判者（评审 🟡3，上抛父席裁定）」。这条判断已被 §1 裁①与 `#27` 推翻，该行已删（不留「此前未折进」的落句）——这条红线的长期判者现在是集成用例 `CLI 18-2`。

**本轮自查与评审**

- **内部偏离审计（explore，只读）1 轮**：判 `divergent`，4 条。当轮处置 —— 🟡1（§5 无本轮记录、且「五」那行与裁定相反）= 本段补录 + 删该行；🟡2（`test/rtm/loop.md` 判据格与括注窄于用例）= `#27` 已裁给设计席，未动并在此披露；🔵3（文件头机制权威缺 §9.3）= 当轮补；🔵4（清场调用窗与 §9.3 描述的 `_daSession` 已复位不同、只靠注释承担）= 当轮改成清零再复原，注释随之删去。
- **独立代码评审（advisor，code）1 轮**：`VERDICT: pass`，计数 🔴 0 · 🟡 2 · 🔵 3，无 must-fix。处置：🟡1（同审计 🟡1）= 本段；🟡2（`#27` 的指定探针被前一条字段断言挡住，新断言的红侧只有推理没有报文）= 补 C 发，报文见上；🔵3 / 🔵4 = 当轮改（`_daSession` 调用窗、对照侧独立标记）；🔵5（`test/rtm/loop.md` 判据格窄）= 同审计 🟡2，留给设计席。
- **终局状态**：`clean`（0 轮 stalled，修正 2 轮：审计 1 轮 + 评审 1 轮）。

**落地核对**：无（设计档 §9.3「已投递未销账的条（含欠账未清的）在回退支与退出清场都不再注入、也不动容器」在本轮落地后由集成用例判起来，句子本身仍成立；需求档零改动）。

**留给父席的**（不是本批缺陷，属已裁待办）：§2 受影响文件表对 `test/rtm/loop.md` 的口径仍窄于其集成增量，`#27` 已裁由设计席下一轮补；同轮还包括注入失败支的验收行。

## §6 验证与收口（父代理）

### 一、验收对照（§2「验收对照」五行逐条）

| # | 需求档 §4.3 的句子 | 结论 | 依据 |
|---|---|---|---|
| 1 | 同一报告不反复重投 + `deferred` 时下一系统轮重投一次 | ✅ | `CLI 18-2`：每轮 `_daDelivered === true` 且 `_daRedeliver === true`，投后清假；`shouldDeliverEntry` 的第二判据 `_daDelivered !== true \|\| _daRedeliver === true` |
| 2 | 未覆盖条目保持可见（红线：不丢件） | ✅ | `CLI 18-2` 退出清场三断言：`left` 不含该条 ∥ `injectResidual` 零调用 ∥ 条留 `_pendingAsyncResults`；另带未投递对照条（进 `left`、注入一次、离容器） |
| 3 | 沉默不触发重投 | ✅ | `CLI 18-1` 第 2、3 轮：注入次数恒 1、`_daMissRounds` 递增到轮号、条留容器、零提醒零升级 |
| 4 | 至多累积到未签收上限即升级 | ✅ | `CLI 18-1` 第 4 轮：`_unsettledDigests` 恰一条（`missRounds = 4`）、UNSETTLED 提醒一条（句含 `after 4 digest rounds`）、正文出现 2 次、条离容器 |
| 5 | 该条在下一个系统轮重投一次（清欠点 = 投成才兑现） | ⚠️ 行为面无专设案例 | 沿用首投注入失败的同一条注入语句与同一个 `shouldDeliverEntry` 门；缺口记台账 `#2511`（`认账不排期`），理由见 §2 末段 |

第 5 行的「⚠️」是诚实标注，不是缩水：清欠点写在注入成功之后这一点由 `run-start.mjs` 落地并经 §2 第 5 行判据描述，但「注入抛错 ⇒ 欠账留着」这一支没有专设集成案例，判者只有共用的注入语句。

### 二、读数（本轮实取）

- 全仓套件：`node test/run.mjs` → `tests 227 / pass 227 / fail 0`，exit 0（与 `compaction-work-state` 批共用同一次干净读数，两批之间树无第三方写入）。
- 本批集成用例：`CLI 18-1` ∥ `CLI 18-2` 各绿。
- 本批单测档：`node --test docs/batches/2026-11-16-digest-redeliver-marker.test.mjs` → `tests 4 / pass 4 / fail 0`，随后按「用后即删」删除该档，不留可执行文件。
- `doc_check(mode:"gate")`：`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` ∥ `test/rtm/loop.md` → `DOC-CHECK GATE: PASS`。
- `thincoder-core/agent/suspension.mjs`：零改动，不在本批 `git diff` 内——设计与实现对得上。

### 三、落地核对

**无。** 设计档 `§1` ∥ `§8.2` ∥ `§9.1` ∥ `§9.3` 的三节文字在落地后仍成立；需求档零改动，`§4.3` 的例外句照旧成立。

`#36` 那轮改的是本批设计档 `§1` 的退出判据句（把 timer 从退出前提里摘出去）。它不属于「落地让某句话失真」，而是评审在别的批里发现本批设计档有一句本来就不对——改的是设计自己的错，不是实现偏离。

### 四、新债

**本批新债 1 条 + `#2511`**（`tech_todo` · `trigger=认账不排期`）：清欠点（注入抛错 ⇒ 欠账留着）无专设集成案例。不排期理由：注入抛错属注入器自身故障、非业务分歧，专设案例的维护成本高于它守护的风险，且该支沿用首投注入失败的同一条注入语句与同一个门。

### 五、集成集

本批集成增量 = **改写 1 例**（`CLI 18-2`）· 新增 0 · 删除 0；`test/RTM.md` 的 `CLI 18` 行不动（它写的是业务面「有界重投、到期升级」，本批没有改这一面）。

现存量：`test/integration/*.test.mjs` 报 **227 例**，远高于 ≈50–100 的上限窗。这是存量状态、非本批造成；按「窗是上界、超窗应裁旧场景」的口径，裁哪一批是独立处置，不在本批范围，另记台账。
