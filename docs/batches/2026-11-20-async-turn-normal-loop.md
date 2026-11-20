# 2026-11-20 · async-turn-normal-loop
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户 2026-11-20 13:41 裁决：异步轮次一样是正常循环，与普通轮次唯一的区别是调用方式（同步 ∥ 异步），其他方面不允许有任何区别对待；据此清除设计 §8.6「只做整理、写完即收」与代码域文本的同类限制。
> 台账 = #2589（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 8e53d5751e30a29f003fd1bb333964a043796320
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 条目

用户 2026-11-20 13:41 指出：异步消化轮被限定成「只做摘要」，不被当作正常 agent 循环，自动推进因此完全失效。

本批清除这条限制的全部落点：设计档 §8.6 的域文本射程、`turn-domain-text.mjs` 的两版文本、`subagent.mjs` 的消化轮 spawn 门、三端壳的审批 handler 摘除。需求档补一条裁决，使「异步轮 = 正常循环」不再是可权衡的设计取舍。

## 已定决定

- **已定决定**：异步轮（消化轮 ∥ 上行唤醒轮 ∥ timer 轮）是正常 agent 循环，与用户回合的唯一区别是调用方式——一个是同步调用、一个是异步调用。工具面、循环形态、推进规则一律不作区别对待；任何以「没人在等这份回复」为由收窄该轮射程的设计与文本，均为缺陷，一律删除 · 用户原话：「异步轮次一样是正常循环，与普通轮次唯一的区别是调用方式的区别，一个是同步，一个是异步，其他方面不允许有任何区别对待！」 · 时间：2026-11-20 13:41

- **已定决定**：设计档 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 第 141 行「没人在等这份回复、只做整理、写完即收」与同节第 148–150 行「整理清单只有两项——汇总已结报告、写决定点」判为胡说八道，整节按上一条重写；不做措辞修补 · 用户原话：「这段文字简直是胡说八道！」 · 时间：2026-11-20 13:41

- **已定决定**：不设「手动档半开放」这类折中——用户裁定不含档位之别。域文本不为任何档位写「本轮只做整理」；档位只决定审批如何呈递，不决定这一轮能做什么 · 用户原话：「其他方面不允许有任何区别对待！」 · 时间：2026-11-20 13:41

## 排查结论（盘上已核）

| 落点 | 内容 | 判定 |
|---|---|---|
| `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 | 「没人在等这份回复、只做整理、写完即收」∥「整理清单只有两项——汇总已结报告、写决定点」 | 错：给异步轮加了用户回合没有的形态 |
| `thincoder-core/agent/turn-domain-text.mjs` `AUTO_TURN_DIGEST_DOMAIN` ∥ `_AUTOAPPROVE` | 「organize only: 1) summarize … 2) write decision points … FORBIDDEN this turn … End the turn once the summaries are written」 | 错：逐字执行 §8.6 |
| `thincoder-core/agent-tools/subagent.mjs` spawn ∥ escalate 两处 | `_inAutoTurn && !autoApprove` ⇒ `cannot spawn subagents from a manual auto-turn` | 错：正常循环才能派活 |
| `thincoder-core/agent/continue-decision.mjs` | `autoTurn ? "cap-stop" : "ask"` | 待判：撞帽属预算门还是射程门 |
| 三端壳 `suspension-drive.mjs` ∥ `panel-chat.mjs` ∥ 桌面同族 | 手动档消化轮 `askPermission: null` 等四 handler 摘除 | 待判：档位审批呈递，非射程 |

## 库内 ∥ 库外

- 库内 = 已查：`grep「自动推进」docs/**` → 需求 `PORTABILITY.md` §4 第 43 行「推进的默认与轮次类型无关……不因这一轮是同步还是异步而改变」；设计 `AGENT-LOOP-ASYNC-POOL.md` §8.6 第 141 行「只做整理、写完即收」；过程档命中不作依据。
- 库内 = 已查：`grep「_inAutoTurn」thincoder-core` → `run-start.mjs` 第 203 行赋值 ∥ `run-stages.mjs` 第 385 行复位 ∥ `subagent.mjs` 第 190 ∥ 第 277 行两处拒绝 ∥ `digest-account.mjs` 第 148 行注释。
- 库内 = 已查：`grep「autoTurn」thincoder-core/agent/*.mjs` → `setup.mjs` 零命中（工具表不按轮型过滤，循环形态本就正常）；`run-stages.mjs` 第 374 行 advisor 完成门对消化轮豁免。
- 库外 = B 类：改动面 = 设计档 §8.6 ∥ `turn-domain-text.mjs` ∥ `subagent.mjs` ∥ `continue-decision.mjs` ∥ 三端壳；外部断言 = 零。

## 覆盖账

覆盖账 = #2589

## 判据

本批成立的条件：盘上再也读不到「异步轮只做整理 / 写完即收 / 禁改文件」这类以轮型为由收窄射程的规定，且 `turn-domain-text.mjs` 对异步轮给出的文本只说明「这一轮为什么开始、接着做什么」，不含「本轮禁止 X」的射程限定。

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本批（#2589）全链——需求档（已落）∥ 设计档 §8.6 重写 ∥ 设计评审 ∥ 修复轮 ∥ 实施派发 ∥ 交付核验 ∥ 收口 · 起于 2026-11-20 13:41 · 用户原话：「我希望你认真排查一下，恢复自动推进能力。」「其他方面不允许有任何区别对待！」

## 设计方向（绑定 eng-designer）

需求 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」本批新增的三条，逐字为准。设计档只认这三条，不认盘上的旧文。

1. **域文本的性质要改**：现文把域文本定义为「本轮的射程」，正确性质是「本轮为什么开始」。异步轮没有用户输入，模型需要知道触发源（异步报告送达 ∥ 子代理上行消息 ∥ timer 到期）——这与用户回合拿到用户那句话是同一件事：给出本轮的输入，不给本轮的动作边界。
2. **删除射程限定**：`FORBIDDEN this turn` 式禁令、`organize only`、`End the turn once …` 三类句式在异步轮文本里一律不得出现。理由同需求：轮型不改变这一轮能做什么。
3. **三族同受此裁决**：消化轮、上行唤醒轮、timer 轮都是异步轮，都是正常循环。三族文本只在「触发源是什么、接着该回什么」上不同，不在动作范围上不同。
4. **档位不再是文本分版的理由**：现文第 143–148 行按「批准档决定文本凭什么叫人收手」分两版——不再有「收手」这回事，该分版理由随之消失。档位若仍需影响文本，只能是审批如何呈递的说明，并须写出它与用户回合的同一性。
5. **机械面同步**：`thincoder-core/agent-tools/subagent.mjs` 两处 `_inAutoTurn && !autoApprove` 拒绝（spawn ∥ escalate），理由同属「按轮型收窄射程」。设计须判定其去留并写明判据。
6. **撞帽与端壳须判定**：`thincoder-core/agent/continue-decision.mjs` 的 `autoTurn ? "cap-stop" : "ask"` 与三端壳手动档摘审批 handler，是不是按轮型区别对待。若撞帽属 `docs/core/requirements/TURN-CAP-CONTINUE.md` 管辖的预算门、与轮型无关，须在设计里点明这一层并给出与需求一致的处理；不得以「无人值守」为由保留轮型差异。

## 已查坐标（供设计席复用，不必重查）

- 域文本单源 = `thincoder-core/agent/turn-domain-text.mjs`：`AUTO_TURN_DIGEST_DOMAIN`（手动档消化轮）∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE`（AUTO 档消化轮）∥ `UPSTREAM_TURN_DOMAIN`（上行唤醒轮）∥ `TIMER_TURN_DOMAIN`（timer 轮）∥ `DIGEST_ACCOUNT_DOMAIN`（账目要求行）。
- 注入点 = `thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`：`(autoTurn || upstreamTurn) && !autoApprove` 取端壳组合串 ∥ `autoTurn && autoApprove` 且 `isDigestRound` 取 AUTO 版；其余轮型不注入。
- 已查无：设计档内 `只做整理` ∥ `写完即收` ∥ `organize only` 仅 §8.6 第 141 行一处；需求档内除本批新写条文外零命中。
- 已查无：`thincoder-core/agent/setup.mjs` 对 `autoTurn` 零命中——工具表本就不按轮型过滤，缺口只在文本与两处 spawn 门，不在循环装配。
- `TIMER_TURN_DOMAIN` 已是正确形状的样本（「Act on what the timer was for now」），可作三族文本的写法参照。

## 全域清扫（用户 2026-11-20 13:46 追加裁决）

- **已定决定**：全域清扫——不是只清 §8.6 一节，是把全仓所有「把异步循环特殊对待」的地方统统清理干净。「射程」这个概念本身是我编造的，盘上一律不许再出现 · 用户原话：「我他妈的对你自己编造概念真的是搞得不胜其烦！全域清扫这种把异步循环特殊对待的地方，统统给我清理干净。」 · 时间：2026-11-20 13:46

清扫域的判据只有一条：**这一处差异，是「调用方式不同」的必然结果，还是「这一轮能干什么」的人为收窄？** 前者保留（如异步轮没有用户输入，就没有可回显的用户消息），后者清除。

### A 类 · 必清（射程限制，无判据可言）

| # | 坐标 | 现状 | 清除理由 |
|---|---|---|---|
| A1 | `thincoder-core/agent/turn-domain-text.mjs` `AUTO_TURN_DIGEST_DOMAIN` | `organize only` ∥ `FORBIDDEN this turn` ∥ `End the turn once the summaries are written` | 给异步轮造了用户回合没有的动作边界 |
| A2 | 同文件 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` | 同上，把「机械兜底」换成「限的是本轮目的」 | AUTO 档唯一的实际拦阻 |
| A3 | 同文件 `UPSTREAM_TURN_DOMAIN` | `Do not start new work` ∥ `FORBIDDEN this turn` | 同上，上行唤醒轮同罪 |
| A4 | 同文件文件头注释 | 「域文本按批准档（手动 ∥ AUTO）分版」 | 分版的唯一理由是「凭什么叫人收手」，前提已废 |
| A5 | `thincoder-core/agent-tools/subagent.mjs` escalate 分支 | `_inAutoTurn && !autoApprove` ⇒ 拒绝 | 正常循环才能派活；同文件注释自称 AUTO 档「推进型」，自相矛盾 |
| A6 | 同文件 spawn 主路径 | `cannot spawn subagents from a manual auto-turn` | 同上 |
| A7 | `thincoder-cli/src/tui/suspension-drive.mjs` `digestTurn` | `manual ? { askPermission:null, askBatchPermission:null, askQuestion:null, askSecretInput:null }` | 无人审批由审批如何呈递表达，不由这一轮能否写盘表达 |
| A8 | `thincoder-vscode/src/extension/panel-chat.mjs` | `if (autoTurn && !panel._autoApprove)` 四处 deny 桩 | 同上；注释 D-S7 逐字写「digest turns must not pop permission UI」 |
| A9 | `thincoder-desktop/src/main/` 同族 | 摘除方式**未核实**（未见 `askPermission: null` 字面命中） | 须设计席或实施席定点核实后同判 |
| A10 | `thincoder-core/agent/continue-decision.mjs` `continueDecision` | `autoTurn ? "cap-stop" : "ask"` | 撞帽是预算门，不是射程门；按轮型给不同归宿即区别对待 |
| A11 | 端壳撞帽支（`turn-face.mjs` ∥ `panel-turn-loop.mjs` ∥ CLI `agent-turn.mjs`） | 消化轮撞帽即收口、零自续 | 与 A10 同一判据 |

### B 类 · 须逐条判定（不是射程，但可能仍是区别对待）

设计席须逐条给出「保留 ∥ 清除」与判据，不许整段跳过：

| # | 坐标 | 现状 | 疑点 |
|---|---|---|---|
| B1 | `run-stages.mjs` 收尾 advisor 复位 | `if (!autoTurn && !injectedAdvisor) closeOpenCodeAdvisorRuns(agent)` | 用户回合收尾复位评审轮次，异步轮不复位 ⇒ 异步轮里做的评审继续烧同一 5 轮上限 |
| B2 | `turn-loop.mjs` 子代理上行 drain | `if (!suspDriven \|\| (turn === 0 && autoTurn === true)) drainChildUpstream(agent)` | drain 面按轮型分 |
| B3 | `run-start.mjs` advisor 提醒预算 | `if (!(autoTurn \|\| upstreamTurn \|\| timerTurn))` 才复位 | 注释理由 = 自动轮落在周期中间；属预算继承还是轮型歧视 |
| B4 | `turn-face.mjs` 账目读 | `unsettled = upstreamTurn ? 0 : unsettledCount(agent)` | 上行轮不读账 |
| B5 | CLI `agent-turn.mjs` ∥ VSC `panel-turn-loop.mjs` ∥ 桌面 `turn-face.mjs` 步边界取批 | `consumeQueuedInput = autoTurn ? null : …` | 用户在异步轮中途插话，要等到轮末才被取——是不是把异步轮排除在正常循环外 |
| B6 | VSC `panel-turn-loop.mjs` guard 继承 | `inherited = autoTurn ? null : (panel._guardCarry ?? null)` | 异步轮不继承 guard |
| B7 | VSC `setup-reminders.mjs` `detectRestoredSession` | `resume \|\| autoTurn` ⇒ false | 异步轮不判重启 |

### C 类 · 合法（调用方式差异，保留，不必再论证）

写清是为了划定清扫边界，防止误删：

| # | 坐标 | 为什么是调用方式差异 |
|---|---|---|
| C1 | `turn-task-state.mjs` `userRequest: autoTurn === true ? null : request` | 异步轮确实没有用户请求，如实记 null 是事实，不是限制 |
| C2 | `turn-ledger` / `logEvent` 的 `auto: true` 标记 | 记录里标明触发方式，是与「同步 ∥ 异步」这条唯一区别直接对应的记账 |
| C3 | CLI `agent-turn.mjs` ∥ VSC `panel-chat.mjs` 的「不画 `❯ You:`」 | 没有用户输入可回显 |
| C4 | `panel-chat.mjs` `if (!autoTurn) saveModelPrefs(...)` | 系统轮没有用户为这一轮选的模型偏好 |
| C5 | `digest-account.mjs` `isDigestRound` ∥ `shouldDeliverEntry` | 账目与投递的**触发源**分类；异步结果是异步轮才有的输入，不是动作边界 |
| C6 | 端壳 `boundary` 帧（`autoTurn && !timerTurn`） | 界面标出这一轮由系统开始，属可见性，不约束这一轮能做什么 |
| C7 | `run-start.mjs` `resume: resume \|\| autoTurn` | 异步轮没有用户消息可重推，走 resume 是必然结果 |

### 清扫完成判据

盘上再读不到以下任一项：

1. 任何以「没人在等这份回复」为由收窄该轮动作范围的文本；
2. `organize only` ∥ `只做整理` ∥ `写完即收` 在需求与设计层出现；

**清的是概念，不是词。** `射程` 是通用量词，盘上有大量既有合法用法——`docs/core/design/CONTEXT-COMPACTION.md` 讲截断面射程与保留窗射程、`docs/core/requirements/DOC-CHECK.md` 讲「不在射程」、`docs/core/design/AGENT-LOOP-UPSTREAM.md` 有整节「射程与门」、`docs/core/requirements/ADVISOR-CONVERGENCE.md` F36 讲「正常射程」。这些一律不动。要清的是把它当成「这一轮能干多少活」的边界的那种用法。
3. 以 `_inAutoTurn` ∥ `autoTurn` 为唯一条件拒绝工具调用（spawn ∥ escalate ∥ 写盘 ∥ 执行）的分支；
4. 以 `autoTurn` 为唯一条件让同一种失败（撞帽）得到不同归宿的分支；
5. 端壳以 `autoTurn` 为唯一条件摘除审批 handler 的分支。

A 类全部命中即视为完成；B 类每条须有落在盘上的判定（保留或清除），不得悬空。

## 撞帽裁决（用户 2026-11-20 13:50 追加）

- **已定决定**：撞帽不按轮型给不同归宿。异步轮撞帽必须续跑，与用户回合同一条规则；「无人值守 ⇒ 部分收口」与「AUTO 不自动批准续期」两条要求作废 · 用户原话：「“异步轮撞帽即收口、零自续”,操！写这种东西，那自动推进还有什么意义？！」 · 时间：2026-11-20 13:50

### 根源在需求层，不在代码层

`docs/core/requirements/TURN-CAP-CONTINUE.md` 三处原文（本轮已实读）：

| 位置 | 原文 | 处置 |
|---|---|---|
| §2 F8 | 「异步族在段边界向父代理报请；**AUTO 不自动批准续期**」 | 删后半句 |
| §3 执行体表「主 agent」 | 「用户；**无人值守时部分收口**」 | 改为按批准档 |
| §4 验收 | 「**AUTO 不改变"需要裁定"的语义。**」 | 换成「只取决于批准档，与轮次类型无关」 |

代码是照这三条实现的：`continue-decision.mjs` `autoTurn ? "cap-stop" : "ask"`；CLI `agent-turn.mjs` 撞帽支注释自陈「原 AUTO 自动 resume 支退役——静默续期 = F8 禁止」。

### 新的判定规则（判据轴 = 批准档，不是轮型）

`ContinueError` ⇒ `autoApprove ? "resume" : "ask"`。`autoTurn` 从该判定中彻底移除。

- **AUTO 档**：用户已授权无人值守继续，撞帽即续期，不再询问。
- **手动档**：撞帽仍问「Continue?」。异步轮此时会停在询问上等人答——这与用户回合问出同一句话是同一种行为，不是轮型区别。

### 须用户裁定的后果（本轮未决，不得由实施席自行处置）

AUTO 档撞帽即续，而 `TURN-CAP-CONTINUE.md` §3 尾句写着「继续次数不设上限；每段仍受当前预算，停滞治理由用户 Stop 与看门狗负责」。**AUTO 档恰无用户在场地 Stop**——若看门狗对主 agent 不成立，这条规则等于允许无限续烧。

三种可能，须用户择一：

1. 依赖既有看门狗（须先核实主 agent 是否真有停滞收口，而不是只有子代理 consult 有）；
2. 主 agent 设续跑次数上限，撞上限时收口并留 `partial` 标记；
3. 接受无上限，靠 token 成本可接受这一前提。

在设计席给出看门狗核实结论前，§2 不得把第 1 种当既定事实写。

### 撞帽裁决的盘上核实（本轮实读，供实施席照抄）

**盘上还留着旧 AUTO 自续路径的半边，说明这是恢复而非新建：**

| 坐标 | 现状原文 |
|---|---|
| `thincoder-core/i18n.mjs` `digest.capAuto` | 「自动回合：越过轮次上限，继续推进…」——键还在，无消费者 |
| `thincoder-desktop/renderer/views/chat-digest-rows.mjs` `capText` | `cap.mode === "stop" ? t("digest.capStop") : t("digest.capAuto")`——两档分支还在 |
| `thincoder-cli/src/tui/lifecycle-records.mjs` `digestCapRecord` | `{ kind:"digest", status:"cap", mode:"stop", turns }`——`mode` 被写死成 `stop` |

⇒ 恢复口径：`continueDecision` 命中 `ContinueError` 且 `autoApprove` 为真时返回续跑；端壳在续跑前落一条 `mode:"auto"` 的 cap 记录，走的正是既有 `digest.capAuto` 文案。零新键、零新组件。

**续跑次数上限：盘上不存在。** `grep maxContinues|continueLimit|_continueCount|MAX_CONTINUE` 在 `thincoder-core` 全仓零命中。需求 §3 那句「继续次数不设上限；停滞治理由用户 Stop 与看门狗负责」在 AUTO 档两条都不成立——无用户在场，且现有三个「停滞」机制都不覆盖主 agent 的自动回合：

| 机制 | 覆盖面 | 是否兜住 AUTO 主 agent |
|---|---|---|
| `post-turn.mjs` 重复同一工具调用检测（`recentCallSigs` / `tryCanonicalize`） | 主 agent | 只抓原地打转，抓不住「每轮都有新动作但永不收口」 |
| `agent-tools/zero-write-watch.mjs` | 子代理 ∥ 异步评审 | 不覆盖主 agent |
| `agent-tools/consult.mjs` 墙钟 watchdog | 仅 consult | 不覆盖主 agent |

**这一条须用户择一，实施席不得自行决定**：①接受无上限（AUTO 本就是无人值守授权）；②主 agent 设续跑次数帽，撞帽收口并留 `partial`；③以「连续 N 段零文件写」为收口判据（复用 `zero-write-watch` 的判据形状）。

## 设计稿复核：A10 ∥ A11 驳回（主 agent，2026-11-20 13:51）

### 上抛两项的答复

| 上抛 | 答复 |
|---|---|
| 一 · `射程` 跨档零命中 | 清概念，不清词。要清的是把它当「这一轮能干多少活」的边界 |
| 同上 | `截断面射程`、`不在射程`、`F36 正常射程`、`AGENT-LOOP-UPSTREAM.md` §4 标题一律不动 |
| 二 · `AGENT-LOOP.md` 第 30 行撞判据 | 该行已整条删除。需求档现在只作正向表述 |

### A10 ∥ A11 驳回：`canAsk` 是「用户是否在场」的改名

设计稿把撞帽判据写成「此刻能不能问到裁定人」——端壳续跑询问缝在场 ∧ 档位允许打断。

- **与 13:50 裁决冲突**：AUTO 档按此判 `canAsk` 为假 ⇒ `cap-stop` ⇒ 部分收口。用户骂的正是这一条。
- **与 13:50 追问冲突**：「你关心用户是否在场干嘛？」`canAsk` 与「用户是否在场」是同一件事，只换了词。

撞帽归宿的判据轴 = **批准档**，不是裁定人可及性：

| 条件 | 归宿 |
|---|---|
| `autoApprove` 为真 | `resume`：AUTO 档即「用户已授权无人值守继续」，续期不再问 |
| 其余 | `ask`：问「Continue?」，与用户回合问出同一句话 |

`headless` ∥ 端壳无询问缝是**降级路径**，归 `docs/core/requirements/TURN-CAP-CONTINUE.md` §2 F4（部分成果 + `TURN_CAP_MARK`）。

它不是轮型规则，也不许作为 `continueDecision` 的入参。

须改：A10 ∥ A11 两行、§2「机制设计 · 4 撞帽」整段、关键决策 D4 ∥ D11、单测断言②。

### 域文本分流已核，判对

实读 `thincoder-core/agent/run-start.mjs` `pushTurnDomainText`：

- 基座支条件 = `(autoTurn || upstreamTurn) && !agent.autoApprove`。
- AUTO 支只在 `isDigestRound` 时取 `_AUTOAPPROVE`。
- ⇒ AUTO 档下上行唤醒轮与 timer 轮拿到 `text = null`，零域文本注入。

设计稿「一族一版、两档共取」方向对：删 AUTO 支、基座支去掉 `&& !agent.autoApprove`。

三族在 AUTO 档于是也都拿到文本，`text` 不再为 `null`；顺带补上原「AUTO 档暂不覆盖上行 ∥ timer 轮」的缺口。

## 全域排查：「用户是否在场」的两种用法（主 agent，2026-11-20 13:53）

判据一条：**以「没人在场 ∥ 没人可问」为由收窄这一轮能做什么 = 缺陷**；以「键 ∥ 卡 ∥ agent 不在场」描述可选物缺失 = 无关用法，不许误删。

### A · 缺陷清单（源码面，须清）

| 坐标 | 现文要点 |
|---|---|
| `thincoder-core/agent/turn-domain-text.mjs` `AUTO_TURN_DIGEST_DOMAIN` | `No one is waiting for this reply, so organize only … FORBIDDEN this turn … End the turn once the summaries are written.` |
| 同文件 `_AUTOAPPROVE` | 同句，把 `mechanically enforced` 换成 `the limit is this turn's purpose, not a permission` |
| 同文件 `UPSTREAM_TURN_DOMAIN` | `Do not start new work: FORBIDDEN this turn …` |
| 同文件两处注释 | 以 `the digest domain's "No one is waiting"` 作对照 |
| `thincoder-core/agent/run-start.mjs` | 注释 `must not reuse the digest text ("no one is waiting" is the opposite of the truth)`；AUTO 支注释「射程三句照旧，凭什么叫人收手改成『限的是本轮目的，不是权限』」 |
| `thincoder-core/agent/continue-decision.mjs` | 「无人值守档（autoTurn）⇒ `cap-stop`（不静默自续）」 |
| `thincoder-core/agent-tools/subagent.mjs` | 「AUTO tier exempt — user authorized unattended continuation」＋ 两处 `_inAutoTurn` 拒绝 |
| `thincoder-core/agent-tools/subagent-scheduler.mjs` | 「AUTO 档自动启动（D-SD5——父不在场由 digest 决策）」→ 改为审批已放行 |
| `thincoder-cli/src/tui/agent-turn.mjs` | 「digest 无人值守档不再自续」 |
| `thincoder-cli/src/tui/interaction.mjs` | 「无人值守档撞帽即收口（静默自续 = F8 禁止）」 |
| `thincoder-cli/src/tui/tool-events.mjs` | `during unattended digestion … question errors out instead of hanging` |
| `thincoder-vscode/src/extension/panel-chat.mjs` | `unattended digest may neither hang on a panel prompt nor be interrupted by one` ＋ 四桩 |
| `thincoder-vscode/src/extension/panel-turn-loop.mjs` | `an unattended tier has no one to answer, so the cap settles the turn` |
| `thincoder-desktop/src/main/turn-face.mjs` | 「`autoTurn`（消化 ∕ 上行 ∕ timer 轮——无人值守档）⇒ cap 即收口」两处 |
| `thincoder-server/src/agent/chat-asks.mjs` | `无问面（无人值守轮）——未执行` |

### C · 须改的设计档句子（设计席笔，已下 steer）

| 坐标 | 现文 |
|---|---|
| `docs/core/design/TURN-CAP-CONTINUE.md` §2 段 | 「`continueDecision` 收『可问不可问』这个事实，由调用方必填给出」 |
| 同档 D-TC20 | 「撞帽分支看裁定人是否可问，不看轮型」 |
| 同档 D-TC15 | 「AUTO 不对 continue 自动放行」 |
| `docs/cli/design/TUI-COMMANDS.md` | 「手动 auto-turn 不伪弹无人值守卡」 |

### B · 无关用法（不许误删）

- `键不在场` ∥ `卡不在场` ∥ `agent 不在场` ∥ `flow 帧不在场` ∥ `展开面正文不在场`：形容可选物缺失，全仓数十处，与用户在场无关。
- `无人值守` 的合法含义与轮型无关的另三处：`thincoder-server/src/sandbox/ssh.mjs` 的 `BatchMode=yes`（不弹交互）、`thincoder-server/src/agent/run.mjs` 的 `TRIMMED_FACES`（服务端 admin agent 不挂团队台账）、`thincoder-cli/src/tui/index.mjs` 与 `thincoder-vscode/src/extension/timer-watch.mjs` 的空闲轮报错兜底。

`thincoder-desktop/dist-r3` ∥ `dist-r4` 下的 `.app.asar` 是构建产物，不参与修复。

### 需求档同步

`docs/core/requirements/TURN-CAP-CONTINUE.md` F8 与执行体表已去掉「无人值守」措辞，统一写作「批准档（autoApprove）直接续期」。

## 设计稿复核（主 agent，2026-11-20 13:56）

- 驳回项已全部落地：`canAsk` 未进签名，`autoTurn` 从 `continueDecision` 移出，D-TC15 删除并并入 D-TC20，`AGENT-LOOP-ASYNC-POOL.md` §8.6 第 153 行去掉「审批的在场与否」，`docs/cli/design/TUI-COMMANDS.md` §3 改述为各轮型同一份审批面。
- 全盘核对读数为零：`docs/` 下 `canAsk` ∥ `可问不可问` ∥ `裁定人是否可问` ∥ `D-TC15` ∥ `organize only` ∥ `写完即收` ∥ `只做整理` ∥ `No one is waiting` 无一行命中。
- §8.6 核心句已改为「域文本承载这一轮的输入——为什么开始、接着做什么……所以文本没有可收窄的东西」。

### 上抛三（AUTO 档续跑无上限）裁决：取 ①

- 依据 `docs/core/requirements/TURN-CAP-CONTINUE.md` §3「继续次数不设上限；每段仍受当前预算，停滞治理由用户 Stop 与看门狗负责」——不新增续跑帽。
- ②③ 是改需求，不是实现选择，须用户明确改口径才做。
- 我方已于 2026-11-20 13:52 向用户声明默认取 ① 并给出改口径条件；用户未反对。用户若改口径，实施前告知，设计档需增一节。

### 本轮发出的评审

- 设计评审已发：三份设计档 + 本批档。

## 评审 #3 结算与裁定（主 agent，2026-11-20 14:02）

评审通过：🔴 0 · 🟡 3 · 🔵 2。三条 🟡 全部采纳，一条 🔵 不采纳，一条 🔵 仅记录。

- **采纳 #1**：`TURN-CAP-CONTINUE.md` §2「撞帽的归宿只看批准档」未限定主体。裁定口径——`autoApprove` 免掉的是「问用户」，不是「问父代理」；异步子代理、escalate、consult 撞帽仍由父侧检查点经 `send` 续期。需求 §3 执行体表本就如此分派，设计须写清，不得让读者以为 AUTO 档下子代理自行续跑。
- **采纳 #2**：`AGENT-LOOP-ASYNC-POOL.md` §2 不再重述队列与合并数值，改引用 `docs/cli/design/TUI.md`「队列与历史数值」；本档只留跨端语义（双预算、斜杠保序、携图退化）。
- **#2 的范围界**：本批只改被点名坐标。`TUI.md` 与 `docs/render-core/design/RENDER-CORE.md` 之间的同值重述属队列机制，不是本轮轮型机制，记录为线索交用户决定是否开债。
- **采纳 #3，落点在实施轮**：`subagent.mjs`、`advisor-launch.mjs`、`turn-domain-text.mjs`、`run-start.mjs`、`pickers.mjs` 里指向已不存在小节（`§6.8`、`§6.10`、`§6.30.3`、`§2.5-A3`、`§5.4`）的注释，改指现行小节。恢复旧编号是错的方向——设计已重组，该改的是引用方。
- **#4 不采纳**：`§8.2`「同一 id 两词同场按 deferred 判」是既有语义，那句「机检读不到散文」就是它的理由句，不补场景。
- **#5 不采纳**：评审未绑批档 §2 是评审面事实，不是被审文档的缺陷，三份设计档不动。

## 回归溯源（主 agent，2026-11-20 14:03）

- **发布版基准**：tag `v0.12.82`，2026-11-16 13:57:12。`git diff v0.12.82 -- thincoder-core/agent/run-start.mjs` 实读：该版注入支只有 `if ((autoTurn || upstreamTurn) && !agent.autoApprove)` 一条——`autoApprove` 为真时整支不进，**AUTO 档一条域文本都不注入**。自动推进因此可用。
- **回归提交**：`730e97ac`，2026-11-16 17:10:38，发布后 3 小时 13 分。提交自陈「run-start.mjs 注入支新增 AUTO 档并列判据（autoTurn && autoApprove），以 isDigestRound 守门只覆盖消化轮」，同提交「设计档 §8.6 新增『自动回合域文本』」。AUTO 档自此开始拿到 organize-only 文本。
- **同源**：被用户判为错的那段设计文字与制造拦阻的那条注入支，出自同一个提交。不是两次独立失误。
- `a6260755` 2026-11-19 21:21:24：常量抽成独立文件 `thincoder-core/agent/turn-domain-text.mjs`（新文件 80 行，helpers.mjs 减 102 行），搬位置，不改行为。
- `cc318482` 2026-11-20 01:28:52：两份 digest 域文本删掉 task 指令项，organize-only 与三句禁令逐字保留。
- 判据：发布版可用 → 回归在发布之后；`730e97ac` 是唯一同时改动注入支与设计 §8.6 的提交，两次后续提交只搬运与微调。

## 评审 #5 裁定（主 agent，2026-11-20 14:09）

- 结论 changes-required，未签令牌。四条全部采纳，均为 §2 与设计档的事实错误，不涉语义转向。
- **#1 🔴 采纳**：集成 delta 只改写内核断言，AUTO 档撞帽续跑这一业务结果零用例。要求：先在 `test/RTM.md` 故事 `CLI 25` 下占定一个编号，用例只断业务可观察结果两项——AUTO 档撞帽续跑并落下 `mode:"auto"` 的 cap 行；手动档撞帽问「Continue?」。内核断言改写保留，不替代业务用例。
- **#2 🟡 采纳**：机读清单补 `thincoder-cli/src/tui/lifecycle-records.mjs`（`digestCapRecord` 第 33 行 `mode: "stop"` 写死，本条已实读确认）与 `thincoder-desktop/renderer/views/chat-digest-rows.mjs`（`capText` 两档分支）。
- **#3 🟡 采纳**：§2「无一档接近 500，余量在 150 行以上」与同表 `subagent-scheduler` 463 ∥ `tool-events` 459 相矛盾。改为按最小余量陈述，读数与表同源。
- **#4 🟡 采纳**：`TURN-CAP-CONTINUE.md` §2「子代理、escalate、consult 撞帽仍走本节首段的父侧检查点」须限定为**异步**子执行体；同步子执行体撞帽按用户卡（需求 §3 执行体表）。
- 三处 500 行红线读数：`AGENT-LOOP-ASYNC-POOL.md` 仍是被审设计档，本批不新增长节，写入按最小改动原则。

## 评审 #7 裁定（主 agent，2026-11-20 14:14）

- 结论 changes-required：🔴 1 · 🟡 2 · 🔵 1，未签令牌。四条全采纳，无驳回。
- **#1 🔴 采纳**：`thincoder-cli/src/tui/lifecycle-records.mjs` 的 `digestTraceLines` 写死 `t("digest.capStop")`，读面不看 `rec.mode`。CLI 写点与重建面都走它，因此 `CLI 25-3` 断言的 `digest.capAuto` 文案在 CLI 上印不出来。同文件头注「CLI 现无 auto 档产者——读取面按契约前向兼容」与代码不符，须列入本批要清的失效句。
  - 设计档补：读面按 `rec.mode` 取 `digest.capStop` ∥ `digest.capAuto`，live 与重建同调。
  - §2 清单尾注从「改 `digestCapRecord`」扩到读面 `digestTraceLines`。
- **#2 🟡 采纳**：`test/rtm/loop.md` 的 `## CLI 25.` 节注回指补 `F8`，交互组件与进入口扩到覆盖 AUTO 档 cap 行。该档是产品测试面，实施轮落，设计席不碰。
- **#3 🟡 采纳**：集成档那条内核探针与批旁单测 ② 重复持有同一断言。`docs/core/design/TESTING.md` §4.5 判「同一断言不在单元与集成两层重复持有」。§2 集成 delta 取消「改写 1 条」，内核断言只留批旁单测 ②。
- **#4 🔵 采纳**：§2 读数表补七档，或结论句写明哪七档只按同一量法判定、不列逐档读数。
- 本轮只授权设计席改 `docs/core/design/TURN-CAP-CONTINUE.md` 与本批档 §2。

- **已定决定**：撞帽续跑挂批准档（`autoApprove`）是恢复原语义，不是新增推进面；不再作为风险项请示 · 用户原话：「撞帽那个原来就挂在那里，本来就没错。」 · 时间：2026-11-20 14:14
  - 盘上佐证：`thincoder-core/i18n.mjs` 的 `digest.capAuto`（「自动回合：越过轮次上限，继续推进…」）键在、零消费者；`thincoder-cli/src/tui/agent-turn.mjs` 注「原 AUTO 自动 resume 支退役——静默续期 = F8 禁止」；桌面 `chat-digest-rows.mjs` 的 `capText` 保留 `cap.mode === "stop" ? capStop : capAuto` 两档分支。本批是把退役的支接回来。
  - v0.12.82 时的需求 F8 原文为「AUTO 不自动批准续期」、执行体表「无人值守时部分收口」——那是退役时同步改的，与代码 `autoTurn` 轴一致；两处已随本批改回批准档轴。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 本批条目（覆盖）

覆盖台账 #2589（core · 归批）。需求依据 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」的三条：异步轮是正常循环、不按轮型区别对待、轮首说明只回答「为什么开始、接着做什么」。

本批还按 §1「全域清扫」执行：不只清 §8.6，清的是全仓把异步循环特殊对待的差异。判据一条 = 调用方式的必然结果（保留）∥ 这一轮能干什么的人为收窄（清除）。A 类按域必清，B 类逐条判定（本节已落定，无悬空），C 类不动。

## 设计档落点

| 档 | 落点 |
|---|---|
| `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` | §8.6「自动回合域文本」整节重写；新增 §8.7「工具面与审批呈递不按轮型改变」与 §8.8「清扫判据与合法差异」；§2 撤走队列与合并数值表，改指 `docs/cli/design/TUI.md` §5「队列与历史数值」 |
| `docs/core/design/TURN-CAP-CONTINUE.md` | §2「检查点」的撞帽判据重写（批准档轴，主体 = 主 agent，子执行体仍走父侧检查点，`canAsk` 不入签名）；§6 删 D-TC15、重写 D-TC20、§7 验证行补 AUTO 续跑、F4 与「异步父子不经批准档」 |
| `docs/cli/design/TUI-COMMANDS.md` | §3「宽度与审批」：「手动 auto-turn 不伪弹无人值守卡」改为「审批面按批准档给，轮型不改变审批面形状」 |

已查无、零改动：`docs/core/design/AGENT-LOOP.md` 与 `docs/core/design/AGENT-LOOP-SUBAGENT.md` 内 `digest` ∥ `消化` ∥ `自动回合` 均无本机制文本。

## 全域清扫处置（§1 三张表 → 本节落定）

### A 类 · 必清（按域分组，实施可据此并行）

| # | 落点 | 清除动作 |
|---|---|---|
| A1 | `thincoder-core/agent/turn-domain-text.mjs` `AUTO_TURN_DIGEST_DOMAIN` | 重写为「触发源 + 接着做什么」；删 `organize only` ∥ `FORBIDDEN this turn` ∥ `End the turn once the summaries are written` |
| A2 | 同文件 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` | 整个常量删除，一族一版（再出口清单同批清） |
| A3 | 同文件 `UPSTREAM_TURN_DOMAIN` | 删 `Do not start new work` 与 `FORBIDDEN this turn` 整句 |
| A4 | 同文件文件头注释 | 删「域文本按批准档（手动 ∥ AUTO）分版」及「organize-only」同义句 |
| A5 | `thincoder-core/agent-tools/subagent.mjs` escalate 分支 | 删 `_inAutoTurn && !autoApprove` 拒绝与其「organize-only」注释 |
| A6 | 同文件 spawn 主路径 | 删同形拒绝与 `cannot spawn subagents from a manual auto-turn` 文字 |
| A7 | `thincoder-cli/src/tui/suspension-drive.mjs` `digestTurn` | 删 `digestCtx = manual ? {四门 null} : ctx`，消化轮直接取 `ctx` |
| A8 | `thincoder-vscode/src/extension/panel-chat.mjs` | 删 `if (autoTurn && !panel._autoApprove)` 四桩（两门 + 提问 + 凭据）与其 D-S7 理由块 |
| A9 | `thincoder-desktop/src/main/` | 已查无：`agent-bridge.mjs` 的 `createBridge` 回调、`suspensions.mjs` 的 `createGates`、`suspension-window-turn.mjs` 的 `driveTurn`、`turn-face.mjs` 全无按 `autoTurn` 摘 handler 的分支——桌面四门对全部轮型同一份，无改动 |
| A10 | `thincoder-core/agent/continue-decision.mjs` | `autoTurn ? "cap-stop" : "ask"` 换成 `autoApprove ? "resume" : "ask"`；`autoTurn` 出接口，`autoApprove` 必填 |
| A11 | 四端撞帽支 | 判据改批准档，见下；桌面内联分支删掉、接核 `continueDecision` |

### A11 · 撞帽是预算门，不是轮型门

撞帽归 `docs/core/requirements/TURN-CAP-CONTINUE.md` 管辖（§2 F4 ∥ F8、§4 判据轴）。它判的是谁有权裁定，不是这一轮能干什么，因此归预算门而不是射程。

判据轴 = 批准档：`autoApprove` 为真 ⇒ `resume`，续期不再询问；为假 ⇒ `ask`，问「Continue?」。`autoTurn` 从判定中移除，`canAsk` 不进签名——把「有没有人可问」写进判据，等于把「用户是否在场」换个词写回去。

三端只供一个事实：CLI `agent-turn.mjs` 传 `agent.autoApprove`，VSC `panel-turn-loop.mjs` 传 `panel._autoApprove`，桌面 `turn-face.mjs` 删掉 `opts.autoTurn` 内联支、改接核 `continueDecision`（与另两端同式，零第二分支）。

`ask` 而端壳没有询问面（headless ∥ 宿主未接裁定缝）⇒ 需求 §2 F4：部分成果 + `TURN_CAP_MARK`，落 `mode:"stop"` 记录。这一支由端壳处置，不进 `continueDecision` 的入参。AUTO 档续跑前落 `mode:"auto"` 的 cap 记录（既有 `digest.capAuto` 文案）。

D-TC15「AUTO 不自动续期」退役，内容并入 D-TC20；其引用点同批改指 D-TC20（清单见「待实施轮先查」）。

### A 类补充（§1 13:53 全域排查追加）

| # | 落点 | 清除动作 |
|---|---|---|
| A12 | `thincoder-core/agent/turn-domain-text.mjs` 两处注释 | 删以 digest 域 `No one is waiting` 作对照的写法 |
| A13 | `thincoder-core/agent/run-start.mjs` 注释两处 | 删 `must not reuse the digest text ("no one is waiting" …)` 与 AUTO 支「射程三句照旧」注释 |
| A14 | `thincoder-core/agent-tools/subagent-scheduler.mjs` | 「AUTO 档自动启动（D-SD5——父不在场由 digest 决策）」改为审批已放行 |
| A15 | `thincoder-cli/src/tui/tool-events.mjs` | `during unattended digestion … question errors out instead of hanging` 改为按审批面呈递 |
| A16 | `thincoder-server/src/agent/chat-asks.mjs` | 「无问面（无人值守轮）——未执行」改为「本端没有问面」——缺的是问面，不是轮型；未执行这一结果保留（业务门不过即拒，不是兜底） |
| A17 | `thincoder-cli/src/tui/lifecycle-records.mjs` 的 `digestTraceLines` cap 支 ∥ `digestCapRecord` ∥ 文件头注 | cap 支写死 `t("digest.capStop")`、不看 `rec.mode`；`digestCapRecord` 把 `mode` 写死 `"stop"`；头注「CLI 现无 auto 档产者」与代码不符 | live 与重建是同一实现，写死一档即两处同错。读面按 `rec.mode` 取两档文案，写点按批准档取 `mode`，失效头注删除 |

### B 类 · 逐条判定（每条一句判据）

| # | 落点 | 判定 | 判据 |
|---|---|---|---|
| B1 | `thincoder-core/agent/run-stages.mjs` 收尾 `if (!autoTurn && !injectedAdvisor)` | 清除 | 收口判据只看「本轮有没有新注入评审报告」；评审轮次要否复位与轮型无关 |
| B2 | `thincoder-core/agent/turn-loop.mjs` `!suspDriven \|\| (turn === 0 && autoTurn)` | 保留 | 投递时点（§9.1）：子上行在交付轮轮首，用户回合不夹带异步结果——通道规则，不是动作范围 |
| B3 | `thincoder-core/agent/run-start.mjs` advisor 提醒预算 | 保留 | 预算按链累计（ADVISOR-CONVERGENCE §6.4）；自动轮落在周期中间，它决定提醒发几条，不决定能做什么 |
| B4 | `thincoder-desktop/src/main/turn-face.mjs` `unsettled = upstreamTurn ? 0 : …` | 清除 | 账目读数是账的状态；隐去它不是调用方式的必然结果，边界帧恒携 |
| B5 | CLI `agent-turn.mjs` ∥ VSC `panel-turn-loop.mjs` ∥ 桌面 `turn-face.mjs` 步边界取批 | 保留 | 用户排队消息的消费点是用户回合步边界（需求 §4.2）；异步轮取用户输入等于把用户回合夹进系统轮 |
| B6 | `thincoder-vscode/src/extension/panel-turn-loop.mjs` `inherited = autoTurn ? null : …` | 保留 | guard 继承是方向问题（自动轮产出、用户回合消费）；核载体 `agent._inheritedGuard` 独立承载同一清单，不丢标记 |
| B7 | `thincoder-vscode/src/agent/setup-reminders.mjs` `resume \|\| autoTurn` | 保留 | 一次性重启提示的读者是刚重启的用户；自动轮领走会把提示花在没人看的地方 |

### C 类 · 不改（不列入改动面）

`userRequest: null` ∥ 日志 `auto` 标记 ∥ 不画 `❯ You:` ∥ `!autoTurn` 不存 model prefs ∥ `isDigestRound` ∥ `shouldDeliverEntry` ∥ `boundary` 帧 ∥ `resume: resume || autoTurn` 八项一律不动。

## 机制设计

### 1. 域文本（设计 §8.6）

- 性质换掉：域文本 = 本轮的输入（触发源 + 接着做什么），与用户回合拿到用户那句话同位；它不承载动作范围。
- 三族各说各的触发源：消化轮 = 后台子代理报告已送达；上行唤醒轮 = 运行中的子代理在等回复；timer 轮 = 先前设的 timer 到期。
- 档位退出文本选择：`AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 删除，一族一版、两档共取；`pushTurnDomainText` 的 `autoTurn && autoApprove` 支随之删除，AUTO 档改取端组合串——基座已无机检句，组合串在这一档不再是假话。
- 三族同受：原「AUTO 档暂不覆盖上行 ∥ timer 轮——没有实测场景」的例外消失。档位既不分版，这一问没有对象。
- 注入条件的连带：基座支 `(autoTurn || upstreamTurn) && !agent.autoApprove` 去掉 `&& !agent.autoApprove` 后，AUTO 档三族都走 `turnDomainText ?? domainBase`，`text` 恒不为 `null`。现在 AUTO 档的上行轮与 timer 轮拿不到文本，这一缺口随本条关闭。
- 文本不写禁止项，也不写与用户回合不同的动作范围；`FORBIDDEN this turn` ∥ `organize only` ∥ `End the turn once …` 三类句式在域文本一族内不得出现。

### 2. 机械面（设计 §8.7）

- `subagent.mjs` 两处 `_inAutoTurn && !autoApprove` 拒绝（spawn ∥ escalate）删除：派活只受工具自身准入约束，`_inAutoTurn` 退回显示与轨迹标记（CLI `status-line.mjs` 的排队句、`run-stages.mjs` 的 `ev:finish-missing` 载荷读它），不再参与准入。
- 理由：这两处是按轮型收窄射程的机械实现，与文本同罪。删掉后手动档消化轮仍受审批门约束——要批准的动作照样问用户，那是审批规则，不是轮型规则。

### 3. 审批呈递

- CLI `suspension-drive.mjs` 的 `digestCtx = manual ? { askPermission: null, askBatchPermission: null, askQuestion: null, askSecretInput: null } : ctx` 删除，消化轮取 `ctx`。
- VSC `panel-chat.mjs` 的 `if (autoTurn && !panel._autoApprove)` 四桩（`onPermissionRequired` ∥ `onBatchPermissionRequest` ∥ `onQuestion` ∥ `onSecretInput`）删除。
- 桌面 `turn-face.mjs` 与 `suspension-window-turn.mjs` 的 `driveTurn` 本就不摘 handler（已查：只透传 `autoTurn` ∥ `upstreamTurn` ∥ `timerTurn` 三旗标），无改动。
- 结果：手动档自动回合按寻常路径呈递批准、批批准、提问、凭据四门；AUTO 档整场放行。

### 4. 撞帽（预算门，归 TURN-CAP-CONTINUE）

- 判据 = 批准档，主体是主 agent，不是轮次类型，也不是有没有人可问。`continueDecision` 收必填布尔 `autoApprove`（缺参或非布尔在边界拒收并点名参数——缺省 false 会让无人值守回合静默停在无人可见的询问上），`autoTurn` 与 `canAsk` 都不进签名。
- 子执行体不在这条判据里：`autoApprove` 免掉的是问用户，不是问父代理。子代理 ∥ escalate ∥ consult 撞帽仍走父侧检查点（登记后由父 `send` 续期 ∥ `cancel` 停止），与需求 §3 执行体表「异步由父 send/cancel」「父检查点，续期重置当前 watchdog」一致；AUTO 档下它们不自行续跑。
- AUTO 档撞帽续跑、不再询问；续跑前落 `mode:"auto"` 的 cap 记录，走既有 `digest.capAuto` 文案。零新键零新组件：`thincoder-core/i18n.mjs` 的 `digest.capAuto` 键本批起有消费者，VSC `webview/chat-status.js` 与桌面 `renderer/views/chat-digest-rows.mjs` 的撞帽行读取面本就按 `mode` 取两档。缺的是写点与 CLI 读面——`lifecycle-records.mjs` 的 `digestCapRecord` 把 `mode` 写死 `"stop"`，`digestTraceLines` 的 cap 支写死 `digest.capStop`，两处同批按批准档取，live 与重建同调。
- 手动档撞帽仍问「Continue?」，与用户回合问出同一句话；拒绝则部分成果 + `TURN_CAP_MARK`（需求 §2 F4）。端壳没有询问面（headless ∥ 宿主未接缝）时按 F4 收口，落 `mode:"stop"` 记录——这一支由端壳处置，不进判定函数。
- `continue` 不进 AUTO 自动放行面的豁免保留，理由换成询问面的规矩：`autoApprove` 与本端 live 读同时成立时，不得自动答一张已弹出的续期卡。
- 为什么改：本批删掉 handler 摘除后，手动档消化轮已能问用户批准与提问；此时仍按 `autoTurn` 拒问「继续？」是同一轮内两套口径，而 AUTO 档撞帽即收口又让自动推进断在轮数上。

## 受影响文件与测试覆盖

设计时线（`docs/core/standards/CODE-TIER.md` §2.1，500 行）：无一档越线，第二列全 `—`。

法定量法 = `countContentLines`（`docs/core/standards/CODE-TIER.md` §7「量法」）。下表读数由该函数直接算出（末行换行不计），不混手数或另一把尺。

读数（`countContentLines`；机读清单里 24 个在盘代码档，逐档一行）：

| 档 | 内容行 | 档 | 内容行 |
|---|---|---|---|
| subagent-scheduler | 485 | helpers | 474 |
| tool-events | 463 | agent-turn | 433 |
| run-stages | 432 | subagent | 425 |
| panel-callbacks | 367 | turn-loop | 358 |
| panel-turn-loop | 308 | chat-digest-rows | 288 |
| panel-chat | 266 | suspension-drive | 261 |
| chat-asks | 242 | lifecycle-records | 227 |
| run-start | 225 | turn-face | 209 |
| advisor-launch | 178 | interaction | 156 |
| pickers | 134 | permission-gate | 122 |
| turn-domain-text | 80 | setup-reminders | 65 |
| turn-domains | 41 | continue-decision | 25 |

清单余下两档（`test/integration/turn-cap-auto-resume.test.mjs` ∥ `docs/batches/2026-11-20-async-turn-normal-loop.test.mjs`）由实施轮新建，设计时尚无内容行可量；实施轮按同一量法量新建长度。

结论按最小余量陈述：最大的一档 = `subagent-scheduler.mjs` 485 行，距 500 线余 15 行；次大 = `helpers.mjs` 474 行，余 26 行；再次 = `tool-events.mjs` 463 行，余 37 行；无一档越线。前两档本批只做等量或减量改写（`subagent-scheduler.mjs` 一条注释改述、`helpers.mjs` 删一行再出口），不改行数量级；实施轮任何一档越过 500，即按 `docs/core/standards/CODE-TIER.md` §2.1 在机读清单第二列补分拆方案。

收口线（800）：无一档接近，方案格全 `—`。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/turn-domain-text.mjs | — |
| thincoder-core/agent/run-start.mjs | — |
| thincoder-core/agent/helpers.mjs | — |
| thincoder-core/agent-tools/subagent.mjs | — |
| thincoder-core/agent-tools/subagent-scheduler.mjs | — |
| thincoder-core/agent/run-stages.mjs | — |
| thincoder-core/agent/turn-loop.mjs | — |
| thincoder-core/agent/continue-decision.mjs | — |
| thincoder-cli/src/tui/suspension-drive.mjs | — |
| thincoder-cli/src/tui/agent-turn.mjs | — |
| thincoder-cli/src/tui/interaction.mjs | — |
| thincoder-cli/src/tui/tool-events.mjs | — |
| thincoder-server/src/agent/chat-asks.mjs | — |
| thincoder-vscode/src/extension/panel-chat.mjs | — |
| thincoder-vscode/src/extension/panel-turn-loop.mjs | — |
| thincoder-vscode/src/extension/permission-gate.mjs | — |
| thincoder-vscode/src/extension/panel-callbacks.mjs | — |
| thincoder-vscode/src/agent/turn-domains.mjs | — |
| thincoder-vscode/src/agent/setup-reminders.mjs | — |
| thincoder-desktop/src/main/turn-face.mjs | — |
| thincoder-core/agent-tools/advisor-launch.mjs | — |
| thincoder-cli/src/tui/pickers.mjs | — |
| thincoder-cli/src/tui/lifecycle-records.mjs | — |
| thincoder-desktop/renderer/views/chat-digest-rows.mjs | — |
| test/integration/turn-cap-auto-resume.test.mjs | — |
| docs/batches/2026-11-20-async-turn-normal-loop.test.mjs | — |
```

`turn-domains.mjs` 只改头注的分版理由（行为零改动）；`setup-reminders.mjs` 与 `helpers.mjs` 只清再出口清单里的 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE`。

`lifecycle-records.mjs` 三处同批改。`digestCapRecord` 收 `mode` 与 `turns` 两个必填实参，`mode` 从写死 `"stop"` 改为按批准档取 `"auto"` ∥ `"stop"`。

`digestTraceLines` 的 cap 支从写死 `digest.capStop` 改为按 `rec.mode` 取 `digest.capStop` ∥ `digest.capAuto`。live 与重建走同一实现——`agent-turn.mjs` 的撞帽支与 `startup.mjs` 的重建面都调它，一处写死即两处同错。

文件头注「CLI 现无 auto 档产者——读取面按契约前向兼容」与代码不符，同批删除。桌面 `src/main/turn-face.mjs` 两处 `mode: "stop"` 一并按批准档取值；`renderer/views/chat-digest-rows.mjs` 的 `capText` 与 VSC `webview/chat-status.js` 已按两档取值，零改动，列入清单只为核实读取面两档皆通。

### 单测与集成覆盖

- 批旁单测 = `docs/batches/2026-11-20-async-turn-normal-loop.test.mjs`（收口删除）。四条断言：①三族域文本不含三类禁止句式，也不含「本轮禁止」类限定；②同一份 `ContinueError` 下 `continueDecision` 在 `autoApprove: true` 给 `"resume"`、在 `autoApprove: false` 给 `"ask"`；缺 `autoApprove` 与非布尔各抛一次，错误点名参数；③`subagent.mjs` 不再因 `_inAutoTurn` 拒派；④`AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 不再存在（导入即失败）。
- 集成 delta（`test/RTM.md` 分册 `test/rtm/loop.md`，故事 `CLI 25`）：
  - **新增 1 条** = `CLI 25-3`，文件 `test/integration/turn-cap-auto-resume.test.mjs`。编号已先落在分册的 `CLI 25` 用例表（本批占号，实施轮把标题写成同一号）。只断两件业务可观察结果：AUTO 档撞帽不弹「Continue?」卡、直接续跑且历史落下 `mode:"auto"` 的 cap 行；手动档撞帽弹「Continue?」卡并停在待答。
  - **改写 0 条**。内核判定的两条归宿只由批旁单测 ② 断言：`docs/core/design/TESTING.md` §4.5「同一断言不在单元与集成两层重复持有，集成用例不由单元测试改写」。`test/integration/turn-cap-progress.test.mjs` 三条用例本批不动——内核联动那条传 `autoApprove: false` 仍得 `ask`，实现后照样通过，不为它补 AUTO 档断言。
  - **删除 0 条**。

## 验收对照

| 需求点（需求 §2.3） | 验收：读什么、什么算对 |
|---|---|
| 异步轮是正常循环 | 通读 `turn-domain-text.mjs` 三族常量：每句只说触发源或接着做什么，无动作范围 |
| 不按轮型区别对待 | 仓内 grep `organize only` ∥ `FORBIDDEN this turn` ∥ `End the turn once the summaries` ∥ `cannot spawn subagents from a manual auto-turn` 零命中；且设计档 §8.6 里没有把域文本当动作边界的句子（`射程` 作通用量词的既有用法不在判据内，见上抛项一） |
| 轮首说明只回答两件事 | 逐句读三族文本：每句属「为什么开始」或「接着做什么」，没有第三类句 |
| 清扫 A 类（§1） | A 表逐行在盘上验：`turn-domain-text.mjs` 三族常量与头注、`subagent.mjs` 两处拒绝、CLI ∥ VSC 两处摘除、四端撞帽支，全无旧形态 |
| 清扫 B 类（§1） | B1–B7 逐条对盘：清除项已无 `autoTurn` 条件，保留项有条件句在盘且与本表判据一致 |
| 清扫 C 类（§1） | 八项原样在场，未被本批误删 |
| 撞帽归宿只看批准档（主体 = 主 agent） | 读 `thincoder-core/agent/continue-decision.mjs`：`autoApprove` 真 ⇒ `resume`、假 ⇒ `ask`；签名内无 `autoTurn` ∥ `canAsk`；四端撞帽支传的都是本端 `autoApprove`。再读设计档 `TURN-CAP-CONTINUE.md` §2：写明异步子执行体仍走父侧检查点、AUTO 档下不自行续跑、同步子执行体撞帽按用户卡 |
| 撞帽归宿的业务可观察结果（`CLI 25-3`） | 跑 `test/integration/turn-cap-auto-resume.test.mjs`：AUTO 档下撞帽零「Continue?」卡、直接续跑，历史里读到 `mode:"auto"` 的 cap 行；手动档下撞帽弹「Continue?」并停在待答。用例不断内核判定 |

另：`doc_check` gate 覆盖本批两份设计档的改动区。

## 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D1 | 一族一版，删掉按档位的第二版 | 分版理由是「凭什么叫人收手」，收手这件事不存在了 |
| D2 | 删两处派活拒绝，不是改措辞 | 机械拒绝与文本同罪，都是按轮型收窄 |
| D3 | 删端壳 handler 摘除 | 同上；手动档的审批规则本来就要求问用户 |
| D4 | 撞帽改看批准档 `autoApprove`，主体限主 agent | 判据轴是批准档；`canAsk` ∥ `autoTurn` 都是「用户是否在场」的改名，写进判据就把无人值守错写成轮型差异。子执行体仍由父侧 `send`/`cancel` 决定——批准档免的是问用户，不是问父代理 |
| D5 | 保留 `turnDomainText` 组合串与两必填入参 | 机制事实与清扫无关，不得因重写误删 |
| D6 | A 类全清，含 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 整个常量 | 分版唯一理由是「凭什么叫人收手」，前提已废 |
| D7 | B1 清除 | 评审实例收口只看「本轮有无新注入报告」，与轮型无关 |
| D8 | B2 ∥ B5 保留 | 投递时点是通道规则（§9.1 ∥ 需求 §4.2），不是动作范围 |
| D9 | B3 ∥ B6 ∥ B7 保留 | 预算继承、guard 继承方向、一次性重启提示——都是「谁产出/谁消费」，不减少这一轮能做什么 |
| D10 | B4 清除 | 账目读数是账的状态，隐去它不是调用方式的必然结果 |
| D11 | 撞帽支保留，只换判据轴 | 撞帽结局归预算门（F4），删掉撞帽支等于删掉续跑；清的是「按轮型判」，不是「能不能续」 |
| D12 | 队列与合并数值撤出 `AGENT-LOOP-ASYNC-POOL.md` §2，改指 `docs/cli/design/TUI.md` §5 | 同一组数值两处重述必漂；双预算、斜杠保序、携图退化、超帽形态这些语义留在本档 |
| D13 | 评审 #3 采纳 #3 落实施轮：失效小节引用改指现行小节，不恢复旧编号 | 设计已重组，该改的是引用方 |
| D14 | cap 记录的 `mode` 是文案单源：写点按批准档取，读面按 `rec.mode` 取 `digest.capStop` ∥ `digest.capAuto` | `digestTraceLines` 同时供 live 与重建调用，读面写死一档会让 AUTO 档的 cap 行在 CLI 上印成「停止」——与它刚落下的 `mode:"auto"` 自相矛盾 |

## 上抛项

一、已答（主 agent 2026-11-20 13:51）：清概念不清词。`射程` 作通用量词的既有用法一律不动，本批只清「这一轮能干多少活」的边界用法。

二、已答：需求 `docs/core/requirements/AGENT-LOOP.md` §2.3 该行已整条删除，需求档只作正向表述。

三、已答（主 agent 2026-11-20 13:56）：取 ①——不新增续跑帽，AUTO 档接受无上限。问题原是：AUTO 档撞帽即续，而需求 `docs/core/requirements/TURN-CAP-CONTINUE.md` §3 尾句写着「继续次数不设上限；每段仍受当前预算，停滞治理由用户 Stop 与看门狗负责」。AUTO 档没有在场的用户 Stop，所以「什么东西会让无人值守的续跑停下」曾是本批唯一待裁项。

盘上核实（本席实读）：续跑次数上限在仓内不存在。零落笔看门狗的门是 `WATCH_ROLES.has(child?._role)` 且 `child._upstream.parent` 在场，而 `WATCH_ROLES` 只含 `eng-coder` 与 `eng-designer`（`thincoder-core/agent-tools/zero-write-watch.mjs` 的 `maybeZeroWriteAlert`）——主 agent 不在触面，其自动回合不被兜住。

其余两个停滞检测（重复工具调用检测、consult 墙钟看门狗）不以主 agent 自动回合为对象；这一段依 §1 13:50 同轮实读，本席未逐行复核。

所以取 ①：设计档与代码都不加续跑帽。② ③ 属改需求口径，须用户明确改口径才做，本批不做。

## 待实施轮先查（不是上抛，属实施轮检查项）

1. 再出口清单：`thincoder-core/agent/helpers.mjs` 的 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 行随常量同批清理；`thincoder-vscode/src/agent/setup-reminders.mjs` 转口表同查。
2. 仓内是否还有别处断言旧文本或旧拒绝——本席只检索了 `*.mjs` 三串（`AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` ∥ `continueDecision` ∥ `cannot spawn subagents from a manual auto-turn`），非 `.mjs` 面未查。
3. B 类落点的仓内断言未逐条查：实施前先查 `test/` 与各包测试对 B1 ∥ B4 清除后的行为有无断言，有则同批改写并按 RTM 点名。
4. D-TC15 退役的改指：CLI `interaction.mjs` 的 `name !== "continue"` 分支与 VSC `permission-gate.mjs` 的 `forceAsk` 保留（询问面的规矩，判据已并入 D-TC20），只把注释里的 D-TC15 改指 D-TC20；`continue-decision.mjs` 头注 ∥ `agent-turn.mjs` ∥ `panel-turn-loop.mjs` ∥ `turn-face.mjs` ∥ `panel-callbacks.mjs` 的引用逐条改指或删除，残差 0。

## 勘察证据

- 已查：`thincoder-core/agent/turn-domain-text.mjs` 全文、`run-start.mjs` 的 `pushTurnDomainText`、`subagent.mjs` 两处拒绝、`continue-decision.mjs`、CLI `suspension-drive.mjs` 的 `digestTurn`、VSC `panel-chat.mjs` 的 `runPanelChatImpl`、桌面 `turn-face.mjs` 的 `runWithResume` 与 `suspension-window-turn.mjs` 的 `driveTurn`、`turn-domains.mjs`。相关 = 全部落在改动面内。
- 已查：`docs/core/design/AGENT-LOOP.md` ∥ `AGENT-LOOP-SUBAGENT.md` 本机制文本 → 零命中。
- 已查：台账 #2589（在途，本批）；同板 #2588 是评审席意见边界（advisor 提示词与 ADVISOR-CONVERGENCE），不撞机制、不撞落点。
- 已查（B 类坐标，逐个读到原句）：`run-stages.mjs` 的 `if (!autoTurn && !injectedAdvisor)`、`turn-loop.mjs` 的 `if (!suspDriven || (turn === 0 && autoTurn === true))`、`run-start.mjs` 的 `if (!(autoTurn || upstreamTurn || timerTurn))`、`turn-face.mjs` 的 `unsettled = upstreamTurn ? 0`、`agent-turn.mjs` 的 `consumeQueuedInput = autoTurn ? null`、`panel-turn-loop.mjs` 的 `inherited = autoTurn ? null`、`setup-reminders.mjs` 的 `resume || autoTurn`。
- A9 已查无：桌面 `src/main/` 无按 `autoTurn` 摘 handler 的分支（检索 `onPermissionRequired: async` ∥ `askPermission: null` ∥ `_autoApprove` 零命中；`createGates` 与 `createBridge` 回调不随轮型变）。
- 数据面 = 无需读真实数据：判据全部由代码与文档决定。
- 已查（修复轮，逐行读到原句）：`continue-decision.mjs` 全文、`run-start.mjs` 的 `pushTurnDomainText`、CLI `agent-turn.mjs` 的 `cap-stop` ∥ `ask` 两格、VSC `panel-turn-loop.mjs` 的两格、桌面 `turn-face.mjs` 的撞帽三径、`interaction.mjs` 的 `askPermission`、`permission-gate.mjs` 的 `forceAsk` 注释、`zero-write-watch.mjs` 全文、`docs/core/requirements/TURN-CAP-CONTINUE.md` 全文。相关 = 撞帽判据与四端接线。
- 已查（D-TC15 引用点，grep `D-TC15`）：`thincoder-core/agent/continue-decision.mjs` 头注两处、CLI `agent-turn.mjs` ∥ `interaction.mjs`、VSC `panel-turn-loop.mjs` ∥ `permission-gate.mjs` ∥ `panel-callbacks.mjs` 两处、桌面 `turn-face.mjs` 两处；`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `.app.asar` 是构建产物，不参与。预期残差 = 0。
- 已查：`test/integration/turn-cap-progress.test.mjs` 第 98–100 行的用例是本次唯一要改入参的集成用例。
- 库外 = B 类（§1 已记）：外部断言零。

## 修复轮（评审 #3，逐条）

| 评审 # | 处置 | 落点与盘上改法 |
|---|---|---|
| 1 · 🟡 | 采纳，已落盘 | `docs/core/design/TURN-CAP-CONTINUE.md` §2：判据句改为「主体是主 agent」；新增一段「`autoApprove` 免掉的是问用户，不是问父代理」，写清子代理 ∥ escalate ∥ consult 撞帽仍走父侧检查点、父用 `send` 续期 ∥ `cancel` 停止；`continueDecision` 那句补「它是主 agent 回合的判定点，子执行体的续跑不经它」。§6 D-TC20 同步限定主体并补「子执行体不在此列」，§7 验证行改为「异步父子（撞帽经父侧检查点、不经批准档）」 |
| 2 · 🟡 | 采纳，已落盘 | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §2：删掉队列与合并数值表以及正文里的内嵌数值，改为「数值住 core `queued.mjs`，文字面在 `docs/cli/design/TUI.md` §5「队列与历史数值」」；保留跨端语义（双预算、超帽形态、斜杠保序、携图退化、单条超预算直发）；历史分页行去掉具体页大小，只留「两套数值各管各端，不得相互覆盖」 |
| 3 · 🟡 | 采纳，落实施轮 | 五串失效引用改指现行小节，见下表；不恢复旧编号 |
| 4 · 🔵 | 不采纳 | §8.2「同一 id 两词同场按 deferred 判」的理由句已在盘，不补场景 |
| 5 · 🔵 | 不采纳 | 评审未绑批档 §2 属评审面事实，三份设计档不动 |

### 评审 #3 采纳 #3 的实施清单（实施轮照此改指）

| 失效串 | 现所在档 | 现行归属（本席实读现行小节标题） |
|---|---|---|
| `§6.8` | `subagent.mjs` ∥ `run-start.mjs` ∥ `turn-domain-text.mjs` 的注释与导入注 | 核：`AGENT-LOOP-ASYNC-POOL.md` §1「挂起与 digest」∥ §8「消化账务」∥ §9「两种投递时点」；端：`docs/cli/design/TUI.md` 现行小节（该档无 §6.8） |
| `§6.10` | `advisor-launch.mjs` 多处注释 | `AGENT-LOOP-ASYNC-POOL.md` §3「分域池」∥ §5「后台评审」 |
| `§6.30.3` | `turn-domain-text.mjs` ∥ `run-start.mjs` 的 timer 域文本注 | `AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」（timer 轮触发源与文本）∥ §7「timer」（到期出列） |
| `§2.5-A3` | `run-start.mjs` 的端壳组合串注 | `AGENT-LOOP-ASYNC-POOL.md` §8.6 的组合点与唯一调用点两段 |
| `§5.4` | `pickers.mjs` 删除类二次确认件的注释 | `docs/cli/design/TUI-COMMANDS.md` §4「删除确认」 |

`subagent.mjs` 的两处 spawn ∥ escalate 注释随 A5/A6 的拒绝删除一并消失，不另改指——那段代码本身不再存在。

### Leads（不在本批范围，交主 agent 定是否开债）

- `thincoder-core/agent-tools/advisor-async.mjs` 有多处 `§6.10` 同形引用，与采纳 #3 同病，但不在判决定名的五个档内。
- `docs/cli/design/TUI.md` 与 `docs/render-core/design/RENDER-CORE.md` 之间的同值重述（§1 已记录为线索）。

### 本轮勘察补充

- 已查（实读现行小节标题）：`docs/core/requirements/TURN-CAP-CONTINUE.md` 全文（F8 = 「主 agent 撞帽的续跑决定只看批准档」，§3 执行体表三行、§4 判据行）——采纳 #1 的主体限定与需求逐字一致。
- 已查：`docs/cli/design/TUI.md` 的 `## 5. 队列与历史数值` 与其正文（三处队列值 + 历史分页值）；`docs/cli/design/TUI-COMMANDS.md` 的 `## 4. 删除确认`。
- 已查：`thincoder-cli/src/tui/pickers.mjs` 两处 `TUI-COMMANDS.md §5.4` 注释原文；`thincoder-core/agent/run-start.mjs` 的 `§2.5-A3` 注、`§6.8` 注、`§6.30.3` 注；`thincoder-core/agent-tools/advisor-launch.mjs` 的 `§6.10` 注；`thincoder-core/agent/turn-domain-text.mjs` 的 `§6.30.3 D-TW4` 注。
- 数据面 = 无需读真实数据：本轮三处判定全部由文档与代码坐标决定。

## 修复轮（评审 #5，逐条）

| 评审 # | 处置 | 落点与盘上改法 |
|---|---|---|
| 1 · 🔴 | 采纳，已落盘 | 编号先占：`test/rtm/loop.md` 故事 `CLI 25` 的用例表新增 `25-3` 行（怎么做 ∥ 怎么算通过 ∥ 证据 `test/integration/turn-cap-auto-resume.test.mjs`），该节「两态（行序）」改为「三态」。§2 集成 delta：新增 1 条 = `CLI 25-3`，删除 0 条；业务结果钉死两件 = AUTO 档不弹卡、直接续跑且历史落 `mode:"auto"` 的 cap 行，手动档弹「Continue?」并停在待答 |
| 2 · 🟡 | 采纳，已落盘 | 机读清单补 `thincoder-cli/src/tui/lifecycle-records.mjs` ∥ `thincoder-desktop/renderer/views/chat-digest-rows.mjs` ∥ `test/integration/turn-cap-auto-resume.test.mjs`。清单尾注写清：前者把 `digestCapRecord` 写死的 `mode` 改成按批准档取，后者零改动只核读取面两档——桌面真正要改的 `mode:"stop"` 写死点在 `src/main/turn-face.mjs` 两处，已在清单内 |
| 3 · 🟡 | 采纳，已落盘 | 「余量在 150 行以上」删除，改按最小余量陈述。读数一律由 `countContentLines` 逐个量取，见「受影响文件与测试覆盖」表；量法在评审 #7 #4 从非空行数统一到该函数 |
| 4 · 🟡 | 采纳，已落盘 | `docs/core/design/TURN-CAP-CONTINUE.md` §2 的父侧检查点句限定为「异步子代理、escalate 与 consult」，同段补「同步子代理与 escalate 撞帽按用户卡（需求 §3「同步按用户卡」）；§2 末段、§6 D-TC20、§7 验证行同批做同一限定 |

### 本轮勘察补充（评审 #5）

- 已查（实读）：`thincoder-core/agent/continue-decision.mjs` 全文——`export function continueDecision(error, { autoTurn = false, autoApprove = false, reason = null } = {})` ∥ `if (error instanceof ContinueError) return autoTurn ? "cap-stop" : "ask"`。本批改成 `autoApprove ? "resume" : "ask"`，`autoTurn` 出签名。
- 已查（实读）：`test/integration/turn-cap-progress.test.mjs` 全文——头注写「集成场景 25-1 / 25-2」，三条 `test(...)`，末条 = `test("核联动：撞帽在 depth-0 的决策是 ask（本档的卡面才有意义）")` 内 `continueDecision(new ContinueError(SEG), { autoTurn: false, autoApprove: false })`。该条本批不改：内核两条归宿由批旁单测 ② 断言（`docs/core/design/TESTING.md` §4.5）。
- 已查（实读）：`test/RTM.md` 故事索引行 `| CLI 25 | 撞帽了，用户看得见自己转了多久 | loop | 有 | 缺 | 缺 |`；用例表住分册 `test/rtm/loop.md` 的 `## CLI 25.` 节，原有 `25-1` ∥ `25-2` 两行——编号先落在分册，索引行不改。
- 已查（实读）：`thincoder-cli/src/tui/lifecycle-records.mjs` 的 `digestCapRecord(turns)` → `{ kind: "digest", status: "cap", mode: "stop", turns }`；`thincoder-desktop/renderer/views/chat-digest-rows.mjs` 的 `capText(cap)` → `cap.mode === "stop" ? t("digest.capStop", …) : t("digest.capAuto")`；桌面 `src/main/turn-face.mjs` 两处 `mode: "stop"`（`post("ev:digest", …)` 与 `appendRecord(agent, …)`）。⇒ `mode` 写死点三处同批按批准档取值，渲染面两档读取已通。
- 已查（读数，同一命令取非空行）：`lifecycle-records.mjs` 208 ∥ `chat-digest-rows.mjs` 258 ∥ `subagent-scheduler.mjs` 463 ∥ `tool-events.mjs` 459。
- 数据面 = 无需读真实数据：四处判定全部由文档与代码坐标决定。

## 修复轮（评审 #7，逐条）

| 评审 # | 处置 | 落点与盘上改法 |
|---|---|---|
| 1 · 🔴 | 采纳，已落盘 | `docs/core/design/TURN-CAP-CONTINUE.md` §2 补 cap 记录两面：`mode` 与 `turns` 是必填实参、`mode` 记归宿、读面按 `rec.mode` 取 `digest.capStop` ∥ `digest.capAuto`、live 与重建是同一实现；D-TC20 与 §7 验证行同批补读面两档。§2 侧：机读清单尾注从 `digestCapRecord` 扩到 `digestTraceLines` 与失效头注，新增 A17 行，D14 记 `mode` 为文案单源 |
| 2 · 🟡 | 采纳，落实施轮 | `test/rtm/loop.md` 的 `## CLI 25.` 节注回指补 `F8`、交互组件与进入口扩到 AUTO 档 cap 行。该档是产品测试面，设计席不碰；已核实 `25-3` 行在盘，证据列指向 `test/integration/turn-cap-auto-resume.test.mjs` |
| 3 · 🟡 | 采纳，已落盘 | 集成 delta 的「改写 1 条」撤掉，改成「改写 0 条」并写明理由：内核判定的两条归宿只由批旁单测 ② 断言（`docs/core/design/TESTING.md` §4.5）。`turn-cap-progress.test.mjs` 本批不动——传 `autoApprove: false` 仍得 `ask` |
| 4 · 🔵 | 采纳，已落盘 | 读数表补齐为机读清单里 24 个在盘代码档，逐档一行；未新建的两档写明实施轮新建。量法从「非空行数」换成 `countContentLines`，结论按最小余量重述（`subagent-scheduler.mjs` 485 行、余 15） |

本轮写入面 = `docs/core/design/TURN-CAP-CONTINUE.md` 与本批档 §2（评审 #7 的授权口径）。RTM 分册不在设计席笔内，按 #2 交实施轮。

### 本轮勘察补充（评审 #7）

- 已查（实读）：`thincoder-cli/src/tui/lifecycle-records.mjs` 全文。写点 `digestCapRecord(turns)` → `{ kind: "digest", status: "cap", mode: "stop", turns }`；读面 `if (rec.status === "cap") return [{ text: t("digest.capStop", { turns: rec.turns }), color: C.warn }]`；头注「digest 撞帽记录（cap 行同点；CLI 现无 auto 档产者——读取面按契约前向兼容）」。三处同错已由 A17 与清单尾注覆盖。
- 已查（grep `digestTraceLines`）：消费者三处 = `agent-turn.mjs` 撞帽支、`startup.mjs` 重建面（`lines.push(...digestTraceLines(m, startN))`）、`suspension-drive.mjs` 起跑与收尾两行。⇒ live 与重建确实是同一实现，一处按 `mode` 取值即两处同调。
- 已查（grep `digest.capStop|capAuto`）：VSC `webview/chat-status.js` 的 `mode === "stop" ? t("digest.capStop", …) : t("digest.capAuto")`、桌面 `renderer/views/chat-digest-rows.mjs` 的 `capText` 同式、核字典 `thincoder-core/i18n.mjs` 两键在场。⇒ 三个读取面两档齐备，缺的只有 CLI 读面与写点。
- 已查（实读）：`docs/core/design/TESTING.md` §4.5「同一断言不在单元与集成两层重复持有，集成用例不由单元测试改写」——#3 的判据句。
- 已查（实读）：`docs/core/standards/CODE-TIER.md` §2.1「设计时：500」、§2.2「收口时：800」、§7「量法」「代码和测试文件的内容行数只由 `countContentLines` 计算。末尾换行产生的空尾段不计为一行」——原读数表用的是非空行数，本次改由该函数直接量。
- 已查（读数）：`countContentLines` 逐档量 24 档，读数与结论见「受影响文件与测试覆盖」；最小余量 = `subagent-scheduler.mjs` 485 行、距 500 余 15。
- 已查（实读）：`docs/core/design/SESSION.md` 与 `docs/cli/design/TUI-SESSION-VIEW.md` 内 `cap` 零命中——cap 记录的写读规则本档没有第二持有者，落在 `TURN-CAP-CONTINUE.md` 不撞 D2。
- 数据面 = 无需读真实数据：四处判定全部由文档与代码坐标决定。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `docs/core/design/TURN-CAP-CONTINUE.md` §2「撞帽的归宿只看批准档」vs 同节「父用 send 续期并可附新段指令」and requirement 执行体 row「异步由父 send/cancel；同步按用户卡」 |
    | 2 | 🟡 | New | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §2 `QUEUED_MAX_ITEMS` table vs `docs/cli/design/TUI.md`「队列与历史数值」 |
    | 3 | 🟡 | New | `subagent.mjs` spawn gate comment / `advisor-launch.mjs` §6.10 comment / `turn-domain-text.mjs` D-TW4 comment / `pickers.mjs` §5.4 comment vs `AGENT-LOOP-ASYNC-POOL.md` §6 and §8 and `TUI-COMMANDS.md` §4–§5 |
    | 4 | 🔵 | New | `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.2「同一 id 在一份输出里两词同场」 |
    | 5 | 🔵 | New | This review carries no batch record §2 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | batch §2「单测与集成覆盖」「新增 0 条」+ `turn-cap-progress.test.mjs`「核联动：撞帽在 depth-0 的决策是 ask」+ `TURN-CAP-CONTINUE.md` §2「落一条 `mode:"auto"` 的 cap 记录」+ RTM 故事行 `CLI 25` |
    | 2 | 🟡 | New | §2「CLI `lifecycle-records.mjs` 的 `digestCapRecord` 把 `mode` 写死 `stop`」vs「受影响文件（机读清单）」无该行 |
    | 3 | 🟡 | New | §2「无一档接近 500，余量在 150 行以上」vs 同表 `subagent-scheduler` 463 ∥ `tool-events` 459 |
    | 4 | 🟡 | New | `TURN-CAP-CONTINUE.md` §2「子代理、escalate、consult 撞帽仍走本节首段的父侧检查点」vs 需求 §3「异步由父 send/cancel；同步按用户卡」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 0 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `lifecycle-records.mjs` `digestTraceLines`「if (rec.status === "cap") return [{ text: t("digest.capStop", { turns: rec.turns }), color: C.warn }]」vs 批档 §2「历史落下 `mode:"auto"` 的 cap 行（文案 `digest.capAuto`）」vs 同档尾注「`digestCapRecord` 把 `mode` 从写死 `"stop"` 改为按批准档取」 |
    | 2 | 🟡 | New | `test/rtm/loop.md` `## CLI 25.` 节注「回指 = …F7 ∥ F10」「交互组件 = 核回合环 … ⟷ CLI 撞帽分支（询问行 ∥ 待答状态行）」vs 新增 `25-3` 行「批准档换成 AUTO 档…读会话历史里的 cap 行」 |
    | 3 | 🟡 | New | 批档 §2「改写 1 条 = …同一份 `ContinueError` 下 `autoApprove` 假 ⇒ `ask`、真 ⇒ `resume`」vs 同节单测 ②「同一份 `ContinueError` 下 `continueDecision` 在 `autoApprove: true` 给 `"resume"`」 |
    | 4 | 🔵 | New | §2 读数表 17 档 vs 「**受影响文件（机读清单）**」26 档（`helpers.mjs`、`run-stages.mjs`、`turn-loop.mjs`、`turn-domains.mjs`、`setup-reminders.mjs`、`advisor-launch.mjs`、`pickers.mjs` 无读数） |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `docs/core/design/TURN-CAP-CONTINUE.md` §2「读面按 `rec.mode` 取文案」+ 批档 §2「`digestTraceLines` 的 cap 支从写死 `digest.capStop` 改为按 `rec.mode` 取」、A17 行、D14 行 |
    | 2 | 🟡 | Unfixed | `test/rtm/loop.md` `## CLI 25.` 节注「回指 = `docs/core/requirements/TURN-CAP-CONTINUE.md` F7 ∥ F10」「交互组件 = 核回合环（每轮 `++_turnSeq` ∥ `ContinueError` 抛点）⟷ CLI 撞帽分支（询问行 ∥ 待答状态行）」vs `25-3` 行「批准档换成 AUTO 档（`autoApprove` 为真）」 |
    | 3 | 🟡 | Fixed | 批档 §2「**改写 0 条**。内核判定的两条归宿只由批旁单测 ② 断言」+ `turn-cap-progress.test.mjs`「continueDecision(new ContinueError(SEG), { autoTurn: false, autoApprove: false })」 |
    | 4 | 🔵 | Fixed | 批档 §2「读数（`countContentLines`；机读清单里 24 个在盘代码档，逐档一行）」+「结论按最小余量陈述」 |
    | 5 | 🔵 | New | 批档 §2「已查（读数，同一命令取非空行）：`lifecycle-records.mjs` 208 ∥ `chat-digest-rows.mjs` 258 ∥ `subagent-scheduler.mjs` 463 ∥ `tool-events.mjs` 459」vs 同节读数表「| subagent-scheduler | 485 | helpers | 474 |」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 2 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

**批准方式**：整批授权覆盖，本批不设单独批准环。用户原话（逐字）：

- 「我希望你认真排查一下，恢复自动推进能力。」（2026-11-20 13:41，开批指令）
- 「异步轮次一样是正常循环，与普通轮次唯一的区别是调用方式的区别，一个是同步，一个是异步，其他方面不允许有任何区别对待！」（13:44）
- 「全域清扫这种把异步循环特殊对待的地方，统统给我清理干净。」（13:47）
- 「"异步轮撞帽即收口、零自续",操！写这种东西，那自动推进还有什么意义？！」（13:50）
- 「用户是否在场由审批如何呈递表达，你关心用户是否在场干嘛？这种问题对你有什么意义？！」（13:52）
- 「全域排查一下这种关心用户是否在场的内容，统统清理掉，我在不在关他屁事！」（13:55）
- 「构建者在场 不在场谁他妈的给它下指令啊？关心这个干嘛！操！」（13:58）
- 「撞帽那个原来就挂在那里，本来就没错。」（14:14，撞帽挂批准档属恢复原语义）

**授权作用域**：本批（#2589）全链——需求档 ∥ 设计档重写 ∥ 设计评审 ∥ 修复轮 ∥ 实施派发 ∥ 交付核验 ∥ 收口。失效条件（范围变 · 用户叫停 · 批跑完）均未触发。

**批准范围**：代码实施对三份设计档（`docs/core/design/AGENT-LOOP-ASYNC-POOL.md`、`docs/core/design/TURN-CAP-CONTINUE.md`、`docs/cli/design/TUI-COMMANDS.md`）的复审终态为准，见 §3 轮次 4 的 VERDICT: pass。

## §5 实施记录（eng-coder）
**状态行**：实施完成


## 实施轮（eng-coder · 2026-11-20）

交付摘要：按 §2 全域清扫落地 A 类 17 条、B 类 1 清 6 留、C 类 8 项零改动；撞帽判据改批准档（三端同式接核 `continueDecision`），cap 记录的 `mode` 两档写读同调；域文本一族一版、两档共取。

### 决策披露（一条 = 一个交付要求点）

| # | 状态 | 要求点 | 落点与读数 |
|---|---|---|---|
| 1 | ✅ 完成 | A1 `AUTO_TURN_DIGEST_DOMAIN` 重写为「触发源 + 接着做什么」 | `thincoder-core/agent/turn-domain-text.mjs`：删 `organize only` ∥ `FORBIDDEN this turn` ∥ `End the turn once the summaries`，改「report 是本轮输入 → 按 digest-account 行签收 → 接着做被报告打断的在办工作」 |
| 2 | ✅ 完成 | A2 删 `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 整个常量 | 同档删 9 行（常量 + 注释）；`thincoder-core/agent/helpers.mjs` 再出口行同批删 |
| 3 | ✅ 完成 | A3 `UPSTREAM_TURN_DOMAIN` 删 `Do not start new work` 与 `FORBIDDEN this turn` 整句 | 同档；`No user message is waiting` 作为触发源事实保留 |
| 4 | ✅ 完成 | A4 文件头注删「按批准档分版」与 organize-only 同义句 | 同档头注改为「一族一版、两档共取；档位只决定审批如何呈递」 |
| 5 | ✅ 完成 | A5/A6 `subagent.mjs` 两处 `_inAutoTurn && !autoApprove` 拒绝删除 | spawn 主路径与 escalate 分流各删一块；`_inAutoTurn` 退回显示与轨迹标记（`run-start.mjs` 赋值处注释改述） |
| 6 | ✅ 完成 | A7 CLI `digestTurn` 删 `digestCtx` 四门置 null | `suspension-drive.mjs`：消化轮直接取 `ctx`，随之删掉只服务该分支的 `manual` 变量 |
| 7 | ✅ 完成 | A8 VSC `panel-chat.mjs` 删四桩与 D-S7 理由块 | 删 13 行（`onPermissionRequired` ∥ `onBatchPermissionRequest` ∥ `onQuestion` ∥ `onSecretInput` 四桩 + 理由块） |
| 8 | ✅ 完成 | A9 桌面无摘 handler 分支 | 已查无，零改动（`suspension-window-turn.mjs` ∥ `suspensions.mjs` ∥ `agent-bridge.mjs` 不读轮型） |
| 9 | ✅ 完成 | A10 `continueDecision` 判据改 `autoApprove ? "resume" : "ask"`，`autoTurn` 出签名、`autoApprove` 必填 | `thincoder-core/agent/continue-decision.mjs`：缺参 ∥ 非布尔抛错并点名 `autoApprove`；`cap-stop` 格不再存在 |
| 10 | ✅ 完成 | A11 四端撞帽支改传批准档 | CLI `agent-turn.mjs`（resume 格按撞帽落 `mode:"auto"`、ask 拒绝落 `mode:"stop"`、删 cap-stop 格）、VSC `panel-turn-loop.mjs`（同式，`postDigestCap(panel,"auto"/"stop",…)`）、桌面 `turn-face.mjs`（内联 `opts.autoTurn` 支删除，改接核 `continueDecision`） |
| 11 | ✅ 完成 | A12/A13 两处以 digest 域当对照的注释、`run-start.mjs` 两处 AUTO 支注释 | `turn-domain-text.mjs` 两处改述、`run-start.mjs` 头注 + `pushTurnDomainText` 注释重写 |
| 12 | ✅ 完成 | A14 `subagent-scheduler.mjs` AUTO 自动启动理由 | 注释改「审批已放行：批准档决定问不问用户，与轮型无关」 |
| 13 | ✅ 完成 | A15 CLI `tool-events.mjs` 审批面呈递注释 | 改为「审批面按批准档给；端壳没有 handler 时按无 handler = 拒收口」 |
| 14 | ✅ 完成 | A16 server `chat-asks.mjs` 无问面报文 | `ASK_NO_STREAM_MESSAGE` 改「本端没有问面——未执行」；两处注释同步（结果仍是写类即时拒，未执行保留） |
| 15 | ✅ 完成 | A17 CLI cap 记录写读两档 | `digestCapRecord(mode, turns)` 必填两实参（非法 `mode` 抛错）；`digestTraceLines` 按 `rec.mode` 取 `digest.capStop` ∥ `digest.capAuto`；失效头注删除 |
| 16 | ✅ 完成 | B1 评审实例收口只看新注入报告 | `run-stages.mjs` 的 `if (!autoTurn && !injectedAdvisor)` 改 `if (!injectedAdvisor)`，注释同步 |
| 17 | ✅ 完成 | B4 桌面账目读数恒携 | `turn-face.mjs` 的 `unsettled = upstreamTurn ? 0 : …` 改恒读 `unsettledCount(agent)` |
| 18 | ✅ 完成 | B2 ∥ B3 ∥ B5 ∥ B6 ∥ B7 保留 | 逐条对盘：`turn-loop.mjs` 投递时点、`run-start.mjs` 提醒预算、三端步边界取批、VSC guard 继承、一次性重启提示，条件句原样在场 |
| 19 | ✅ 完成 | C 类八项未动 | `userRequest: null` ∥ 日志 `auto` ∥ 不画 `You:` ∥ `!autoTurn` 不存 prefs ∥ `isDigestRound` ∥ `shouldDeliverEntry` ∥ `boundary` 帧 ∥ `resume: resume || autoTurn` 逐项在盘 |
| 20 | ✅ 完成 | 单测四条 | `docs/batches/2026-11-20-async-turn-normal-loop.test.mjs`：5 个 `test()`（①②拆两格）+ ③ 代码面零 `_inAutoTurn` + ④ 常量与再出口都不在 |
| 21 | ✅ 完成 | 集成 `CLI 25-3` | `test/integration/turn-cap-auto-resume.test.mjs`：AUTO 档零卡 + 落 `mode:"auto"` cap 记录 + capAuto 行；手动档弹卡待答 + `mode:"stop"` 记录 |
| 22 | ✅ 完成 | RTM 节注补 F8 与 AUTO 档进入口 | `test/rtm/loop.md` 故事 `CLI 25` 节注：回指补 F8、交互组件补 `continueDecision`、进入口补 AUTO 档 cap 行 |
| 23 | ✅ 完成 | D-TC15 退役改指 + 五串失效引用改指 | D-TC15 代码面残差 0（`interaction.mjs` ∥ `permission-gate.mjs` ∥ `panel-callbacks.mjs` 两处改指 D-TC20，`continue-decision.mjs` ∥ `agent-turn.mjs` ∥ `panel-turn-loop.mjs` ∥ `turn-face.mjs` 同批）；`§6.8` ∥ `§6.10` ∥ `§6.30.3` ∥ `§2.5-A3` ∥ `§5.4` 在判决定名的五档内残差 0（实测命令见下） |

### 清单外改动（共用一条理由：改动使旧句变假）

| 档 | 理由 |
|---|---|
| `thincoder-vscode/webview/chat-status.js` | 注释写「本端现无 auto 产者…读取面按契约前向兼容」；本批起 VSC 撞帽支会发 `mode:"auto"` 的 cap 帧，该句变假。只改注释，读取面本就按两档取值（零行为改动） |

### 落地核对

`docs/core/design/TURN-CAP-CONTINUE.md` §2 逐句对盘（判定轴、`continueDecision` 必填布尔、端壳只供一个事实、两条后果、`digestCapRecord` 两必填实参、读面按 `rec.mode`、live 与重建同实现、`continue` 不进 AUTO 放行面）——无一句被本批写假。
`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」与 §8.7 同校：三族文本、注入点、组合串、`_inAutoTurn` 只作显示与轨迹——与盘上代码一致。

**落地核对：无**

### 验证读数（命令 + 结果）

- 判据串全仓代码面：`organize only` ∥ `FORBIDDEN this turn` ∥ `End the turn once the summaries` ∥ `cannot spawn subagents from a manual auto-turn` ∥ `AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` → **零命中**（`*.mjs`/`*.js`/`*.ts`，流程档不计）。
- `D-TC15` 代码面 → **零命中**。
- 五档（`subagent.mjs` ∥ `run-start.mjs` ∥ `turn-domain-text.mjs` ∥ `advisor-launch.mjs` ∥ `pickers.mjs`）的 `§6.8` ∥ `§6.10` ∥ `§6.30.3` ∥ `§2.5-A3` ∥ `§5.4` → **残差 0**。
- `node --check` 25 个改动/新建 mjs/js → **failed=0**。
- 定向单测三档：`node --test test/integration/turn-cap-auto-resume.test.mjs test/integration/turn-cap-progress.test.mjs docs/batches/2026-11-20-async-turn-normal-loop.test.mjs` → **10 pass / 0 fail**。
- 仓根集成全量：`node test/run.mjs` → **245 pass / 0 fail**（收集面 = `test/integration/*.test.mjs`，新档在内）。
- 代码分档量法 `countContentLines`（`docs/core/standards/CODE-TIER.md` §7）：26 档全量，最大 = `thincoder-core/agent-tools/subagent-scheduler.mjs` 485 行（未改行数量级），次大 `helpers.mjs` 473、`tool-events.mjs` 463；**无一档越 500 设计时线**，收口线 800 无一接近。新建两档 = 120 行（集成）∥ 61 行（批旁单测）。

### 内部审计轮（explore 只读审计 · 第 1 轮）

审计对象 = 上述 26 档对 `docs/batches/2026-11-20-async-turn-normal-loop.md` §2 与两份设计档（§8.6/§8.7/§8.8、TURN-CAP-CONTINUE §2）。读数 = A1-A17 全 ✅、B1 清 ✅、B2/B3/B5/B6/B7 留 ✅、C 类 ✅、三端同式 ✅、无第二分支与 `cap-stop` 残留 ✅、cap 写读两档 ✅、清单外改动已申报 ✅。差异 2 条（阻断 0 / 非阻断 2），另 3 项未复核 + 1 条工具备注。

| 审计结论 | 处置 | 盘上改法与复验 |
|---|---|---|
| D1（中）`TIMER_TURN_DOMAIN` 仍带「Stay within the work that was in flight when the timer was set; do not open unrelated new work」——与本批从另两族删掉的射程限定同类；§2 A 表未点名 timer 族，但验收对照写「三族常量…无动作范围」，两处射程不同 | 采纳，已修 | `thincoder-core/agent/turn-domain-text.mjs` 删该句，只留「按 timer 当初的用途动手 + 做完或确认受阻即收」——与 `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6 表格 timer 行「按 timer 当初的用途动手，做完或确认受阻即收」逐义一致；该档未引全串，故无设计档漂移。批旁单测 ① 的禁用句表同批补 `Stay within the work that was in flight` ∥ `do not open unrelated new work` |
| 7c（低）批旁单测 ③ 只断源码串，未证明「不再拒派」是行为 | 采纳，已修 | 同档 ③ 改为行为断言：`subagentTool.execute({action:"escalate",…}, { agent: { _inAutoTurn: true, autoApprove: false }, depth: 0 })` 必须报「no escalate candidates」（即走过了工具自身准入），且不得出现 `manual auto-turn`；源码面断言保留为第二层 |
| 未复核 C4 `saveModelPrefs` / C5b `shouldDeliverEntry` / C6 `boundary` 条件行 | 已补读，三项**原样在场** | `thincoder-vscode/src/extension/panel-chat.mjs`：「`if (!autoTurn) saveModelPrefs(panel._context.workspaceState, prefs)`」；`thincoder-core/agent/digest-account.mjs`：「`export function shouldDeliverEntry(entry, autoTurn)`」；`thincoder-desktop/src/main/turn-face.mjs`：「`const boundary = opts.autoTurn === true && opts.timerTurn !== true`」 |
| 工具备注：带 `glob` 的 `grep` 三次返回零命中，与同串无 `glob` 调用矛盾 | 记录，不采信 | 本席交付读数一律以无 `glob` 的 `grep` ∥ `Select-String` 取，不以上述三次零命中作任何判定 |

复验读数：`node --test docs/batches/2026-11-20-async-turn-normal-loop.test.mjs test/integration/turn-cap-auto-resume.test.mjs test/integration/turn-cap-progress.test.mjs` → **10 pass / 0 fail**。

### 代码评审轮（advisor · type=code · 第 1 轮）→ 修复 → 第 2 轮

第 1 轮结论 = `changes-required`（🔴 1 · 🟡 3 · 🔵 2）。六条全部采纳并落盘：

| # | 严重度 | 问题 | 落盘改法 |
|---|---|---|---|
| 1 | 🔴 | `thincoder-vscode/src/extension/panel-chat.mjs` 头注仍写 `settles drive auto-turn digests (manual tier organize-only / AUTO full semantics)`——本批明令删除的两档语义留在本批改过的该档头注里 | 改为 `(an ordinary turn — same loop, same tool face; the approval tier decides how approvals are presented)` |
| 2 | 🟡 | CLI `suspension-drive.mjs` 的 `digestTurn` 头注仍写 `手动档不传权限/问答 handler（D-S7——denied 不弹面板不悬挂）`，而函数体内已取 `ctx` | 改为「审批面按批准档给——消化轮与用户回合共用同一份 `ctx`（§8.7：不按轮型摘 handler）」 |
| 3 | 🟡 | CLI `tool-events.mjs` 凭据注仍以「未注入（无人值守档 / headless 装配）」为由 | 改「未装配（headless ∥ 端壳无该门）」 |
| 4 | 🟡 | B4 的清除只落到桌面：CLI `suspension-drive.mjs` 仍 `upstream ? 0 : unsettledCount(agent)`，VSC `suspension.mjs` 仍 `upstream ? 0 : unsettledCount(history)` | 两处都改恒读 `unsettledCount(...)`——`docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.8「账目读数：端壳边界帧恒携未结读数，不因是上行轮而隐去」说的是端壳通例，桌面已清，另两端同判 |
| 5 | 🔵 | `helpers.mjs` 再出口块头注仍写「两档 digest 基座」 | 改「三族域文本基座（一族一版）」 |
| 6 | 🔵 | `turn-domain-text.mjs` 英文注尾混入全角「。」 | 改英文句点 |

第 2 轮只核修复声明，结论 = **pass**：六条 6/6 核销。

它另报两条可选 🟡：CLI ∥ VSC 的 `digestTurn`/`driveTurn` docblock 仍留「非上行轮」陈旧从句。

另有三处面外同族句：桌面 `src/main/turn-face.mjs`、桌面 `renderer/events-wake.mjs`、CLI `tool-display.mjs` 的 `digest 语义 organize-only` 例。

四处同族句一并收口（注释面，零行为改动）：

| 档 | 改法 |
|---|---|
| `thincoder-cli/src/tui/suspension-drive.mjs` | docblock 删「非上行轮——」 |
| `thincoder-vscode/src/extension/suspension.mjs` | docblock 删「非上行轮且」 |
| `thincoder-desktop/src/main/turn-face.mjs` | docblock「非上行轮且 > 0 才携」→「> 0 才携」 |
| `thincoder-desktop/renderer/events-wake.mjs` | 同式删「非上行轮且」 |
| `thincoder-cli/src/tui/tool-display.mjs` | 例改为「未知 id ∥ 依赖环这类参数拒绝」——原例举的 spawn 门本批已删 |

### 清单外改动（补充申报）

| 档 | 理由 |
|---|---|
| `thincoder-vscode/src/extension/suspension.mjs` | 第 1 轮 #4：`unsettled` 恒读（设计 §8.8 端壳通例）；docblock 同批去陈旧从句 |
| `thincoder-desktop/renderer/events-wake.mjs` | 同族陈旧从句（注释） |
| `thincoder-cli/src/tui/tool-display.mjs` | 注释把已删的「manual auto-turn digest spawn 门」当错误形态样本 |

### 终端状态

审计 1 轮（差异 2 条，均已修）· 代码评审 2 轮（1 次 changes-required → 全修 → pass）· 自修 2 次（均在 5 轮上限内）· **terminal state = `clean`**。

复验读数（修复后重跑）：`node --check` 全部改动档 → failed=0。

定向单测 → 10 pass / 0 fail；仓根 `node test/run.mjs` → 245 pass / 0 fail。

`countContentLines` 复核：全部改动档仍无一越 500（最大 `subagent-scheduler.mjs` 485 行，未改行数量级）。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-20 14:40）

**结论：交付成立。** 代码面「异步轮只做整理」已清除；撞帽判据改挂批准档；三端同式接核。

### 父侧独立读数（不转述 §5）

- 判据串全仓代码面：`organize only` ∥ `No one is waiting` ∥ `FORBIDDEN this turn` ∥ `End the turn once` ∥ `Do not start new work` 于 `**/*.mjs` → **零命中**。
- `thincoder-core/agent/turn-domain-text.mjs` 实读：三族常量改为「触发源 + 接着做什么」；`AUTO_TURN_DIGEST_DOMAIN_AUTOAPPROVE` 已不存在；头注写「一族一版、两档共取；档位只决定审批如何呈递」。
- `thincoder-core/agent/continue-decision.mjs` 实读：`autoTurn` 出签名；`autoApprove` 必填布尔，缺参抛错并点名；判定 `autoApprove ? "resume" : "ask"`。
- `thincoder-core/agent-tools/subagent.mjs` 实读：`_inAutoTurn` 仅存一句注释「显示与轨迹标记，不参与准入」，两处拒绝分支已删。
- `thincoder-core/agent/run-start.mjs` 实读：`pushTurnDomainText` 只剩 `if (autoTurn || upstreamTurn)` 一支；`autoTurn && autoApprove` 专支已删。
- `thincoder-cli/src/tui/lifecycle-records.mjs` 实读：`digestCapRecord(mode, turns)` 两实参必填，非法 `mode` 抛错。

### 集成读数

仓根 `node test/run.mjs` → **245 pass / 0 fail**，exit 0。新用例 `CLI 25-3 AUTO 档撞帽：不弹卡、直接续跑，历史落下 mode:"auto" 的 cap 行` 在列且通过；同档手动格（弹「Continue?」卡待答）同通过。

### 文档门

`doc_check(mode="gate")` 六档 → `DOC-CHECK GATE: PASS`。

六档 = `docs/RELEASE.md` ∥ `docs/cli/design/TUI-COMMANDS.md` ∥ `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` ∥ `docs/core/design/TURN-CAP-CONTINUE.md` ∥ `docs/core/requirements/AGENT-LOOP.md` ∥ `docs/core/requirements/TURN-CAP-CONTINUE.md`。

另有一档 `docs/batches/2026-11-20-review-no-requirement-drift.md` 同处变更集，属另一会话（cli pid 29776）的批，不进本批判域。

### 单测档

`docs/batches/2026-11-20-async-turn-normal-loop.test.mjs` 收口前已删。其读数留在 §5：定向三档 **10 pass / 0 fail**。

### 落地核对

**落地核对：无。** §5 已逐句对盘两份设计档，无一句被本批写假。

### D7 结算对账

- §2 引用与设计档对账：§2 引 `design §N.M` 的行均指现行节（§8.6 ∥ §8.7 ∥ §8.8 ∥ §2 ∥ D-TC20），无失效指向。
- §2 与 §5 对账：23 条要求点逐条有落点，清单外改动 8 档已申报理由，无未申报差异。
- 双端用户文档面对比：本批不改用户可见能力描述，`none`。
- deferred-batch re-check：无暂缓批。

### 台账

`#2589`（core · 归批 · 在途）本笔结清。

### 新债与待裁

**本批无新债。**

另报一项**待裁**，不立账：`docs/core/requirements/PORTABILITY.md` §4 第 43–45 行是 2026-11-19（故障发生后）加写的强化句，其中第 45 行末句「不需要出示授权证据」与第 51 行「没有整批授权时，批准与启动按工程模式当前规则执行」直接冲突。已提三选（A 删第 44 行整句 + 第 45 行末句 + 第 43 行降为一指向 `AGENT-LOOP.md` §2.3 ／ B 只删第 44 行 ／ C 先不动），**用户未答，本批未动该档**。
