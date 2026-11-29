# 2026-11-29 · task-sweep-requirement-strengthen
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29：「模型收尾时你不能要求他要做什么吗？报双表的要求不就是我们要求他做的？为什么不能再加个检查task的要求？」—— 据此把清表挂进与双表同一次交付自检。
> 台账 = #81（AGENT-LOOP · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = a1d23f33d363fcc8ab7d201f2d0fffe41e8ede53
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：让「清表」与「报双表」成为**同一次交付自检的两半**，而不是两个独立动作。用户指出的不是「缺要求」，是「两条要求挂在两个动作上，要记两次、漏一次不影响另一次」。

**事实基线（实读）**：

- 那条要求**早已存在且常驻**：`discipline-normal.md` §任务清单原文「交付最终回复前全部置 `done` 或调 `task({ clear: true })` 清空，绝不留陈旧清单」——与双表要求的强度相当，同属常驻档，不是知识锚。
- 所以缺的不是要求。真正的差别在**动作数**：双表是每次交付必做的那一件，清表是额外的一件——两件事要记两次，漏一件不影响另一件。**不是「看不看得见」的问题**（用户 2026-11-29 当场纠正：「清单没了我不就看见了？」——清单留着时面板上就摆着，用户看得到）；差别在**必经路径**：双表在回复正文里，读回复必然经过；清单在另一处界面，不主动切过去就不经过。
- 双表漏得少，不是因为写得更狠，是因为它挂在「每次交付都会做的那一个动作」上。清表原本是另一个独立动作，就要额外记起来。

**改动面（2 档）**：

1. `thincoder-core/prompts/discipline-normal.md` §任务清单：把「交付最终回复前……清空」改写为「**交付前检查与双报表同一次做**：……报表和清表是同一个交付自检动作的两半，只做一半等于没做」。
2. `thincoder-core/prompts/knowledge/normal-batch-discipline.md` 双表条目：在报表要求末尾挂「**同一次交付自检里一并确认任务清单已清**……只做一半等于没做」。

**判据**：两处提示词各自把「报表」与「清表」写成同一动作的两半，且都点明「只做一半等于没做」；`doc_check(gate)` PASS。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/prompts/discipline-normal.md` | 一句措辞改写，不动其它条款；正向形：本批一次落步，实施轮见 §5 |
| `thincoder-core/prompts/knowledge/normal-batch-discipline.md` | 一条加挂半句；正向形：本批一次落步，实施轮见 §5 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | `AGENT-LOOP.md` §7.3「**斜杠首动作不统一**——CLI 不消费故不置位，VSC 与 desktop 按「计划首动作即消费」照常消费并置位」∥ `AGENT-LOOP-ASYNC-POOL.md` §2「斜杠首动作 CLI 不消费而 VSC / desktop 照常消费，故该键是否置位随端而异」∥ `thincoder-vscode/src/extension/queued-pickup.mjs` 头注「本端 `slash` 首动作照常消费 ⇒ 亦返回 `true`（CLI 与之相反…）」——三处同义 |
| 2 | 🟡 | Unfixed | 批档 §2 机读清单「| thincoder-core/agent/planning-step.mjs | 加 `queuedInput` 触发键、`queuedInputHit` 状态位、两处优先级判定与清位分派 |」——仍只有改动描述、无收口线正向形方案（R3 既有债，不阻断） |
| 3 | 🔵 | Fixed | `turn-loop.mjs`「曾经传过的 `mode` 实参已随特判拆除而删除（形参从未接收它）」+ 调用面「depth, autoTurn, upstreamTurn, timerTurn,」∥ `planning-step.mjs` `resolvePlanningConfig`「depth = 0, autoTurn = false, upstreamTurn = false, timerTurn = false,」 |
| 4 | 🔵 | Unfixed | `TRIGGER_REASONS.queuedInput`「用户刚在回合进行中插话（步边界 pickup——非中断通道，那条消息已作为普通用户消息进入上下文，在飞工具未被打断）」——原句未改 |
| 5 | 🔵 | Unfixed | 批档 §2 机读清单末行「| docs/core/design/AGENT-LOOP-ASYNC-POOL.md | §2 步边界 pickup 补置位数语义 |」——仍无本批新建单测档行 |
| 6 | 🔵 | Unfixed | `thincoder-vscode` 面 `pickupQueuedAtStepBoundary` / `queued-pickup` 只命中 `src/` 实现（`queued-pickup.mjs`、`panel-turn-loop.mjs`、`suspension.mjs`、`run-helpers.mjs`）与 `.vsix` 打包体，`test/` 零命中——缺席性结论，unverified（无引用行可引） |
| 7 | 🔵 | Fixed | `doc-graph.mjs` 头注「`doc-graph/target-resolve.mjs`：六级目标解析（末两级为文档候选词与章节标题）与候选排序」 |
| 8 | 🔵 | Fixed | `target-resolve.mjs`「// 6a. 扫描文档标题表 headings（排除过程档与测试文档）」∥「// 6b. 多词查询时补查路径与导出符号（单个词已由第 4 级覆盖）」 |
| 9 | 🔵 | Unfixed | `**/*config-key-tokens*` 非过程档零命中（唯一命中名是批档 `docs/batches/2026-11-29-repo-graph-config-key-tokens.md`）；该单测档按批档 §2「本批单测，收口时移出磁盘」已不在盘 ⇒ 修复在磁盘上无可核物，本轮证据未核 |

计数：9 条（🟡 2 · 🔵 7 · 🔴 0）· Fixed 4 · Unfixed 5 · Accepted 0 · 必修未决 0

VERDICT: pass

### 轮次 2（主 agent）

本轮回执（`reviewId 30376e1c`）是**旧批积压重跑**：它审的是 #77 的 `planning-step.mjs` / `queuedInput` 全链与 #78 的 `doc-graph`，不是本批的两份提示词。9 条逐条对照后，**本批改动面命中 0 条**。

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | 已是现状 | 斜杠首动作三端差异已在 #77 落盘：`docs/core/design/AGENT-LOOP.md` §7.3「斜杠首动作不统一——CLI 不消费故不置位，VSC 与 desktop 照常消费并置位」、`AGENT-LOOP-ASYNC-POOL.md` §2 同口径、VSC `queued-pickup.mjs` 头注亦写明。 |
| 2 | 🟡 | 转台账 | #77 §2 机读清单缺「收口线正向形方案」。旧批已冻结，不回头改写冻结档，记台账一行待重估。 |
| 3 | 🔵 | 已是现状 | `turn-loop.mjs` 的 `mode` 实参已随特判拆除删除（#77 §5 记），`resolvePlanningConfig` 形参为 `depth/autoTurn/upstreamTurn/timerTurn`。 |
| 4 | 🔵 | 不改 | `TRIGGER_REASONS.queuedInput` 的「非中断通道……在飞工具未被打断」经三端源码注释核实成立（`turn-chain.mjs` 头注「不中断：在飞工具 ∕ signal 零触碰」、`suspension-window-turn.mjs`「非中断通道」），#77 §3 已判不改。 |
| 5 | 🔵 | 转台账 | #77 §2 末行无本批新建单测档行，同 #2 性质，合并记一行。 |
| 6 | 🔵 | 与本批无关 | VSC 面 `pickupQueuedAtStepBoundary` 在 `test/` 零命中属缺席性结论，不构成改动要求。 |
| 7 | 🔵 | 已是现状 | `doc-graph.mjs` 头注已改「六级目标解析（末两级为文档候选词与章节标题）」（#78 §5）。 |
| 8 | 🔵 | 已是现状 | `target-resolve.mjs` 的 `6a./6b.` 序号已随标题级降为第 6 级同步（#78 §5）。 |
| 9 | 🔵 | 与本批无关 | #78 的单测档已按收口臂③移出磁盘，磁盘上无可核物是预期状态。 |

VERDICT: pass

计数：9 条（🟡 2 · 🔵 7）· 已是现状 5 · 与本批无关 2 · 不改 1 · 转台账 1（#2/#5 合并）。

**评审未覆盖本批**：该回执审的是 #77/#78 的源码，不是本批两份提示词的措辞。本批验证止于 `doc_check(gate)` PASS 与两次改动回执，无独立评审覆盖本批。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施内容（2 档提示词）**：

1. `thincoder-core/prompts/discipline-normal.md` §任务清单：改写为「**交付前检查与双报表同一次做**：最终回复前全部置 `done` 或调 `task({ clear: true })` 清空，绝不留陈旧清单——报表和清表是同一个交付自检动作的两半，只做一半等于没做」。
2. `thincoder-core/prompts/knowledge/normal-batch-discipline.md` 双表条目：末尾挂「**同一次交付自检里一并确认任务清单已清**：全 `done` 自动清表、状态落后的补 `complete`、跨轮继续的就不动清单——报表和清表是同一个『交付前检查』动作的两半，只做一半等于没做」。

两处都不新增条款、不改判据，只把两条既有要求绑进同一个动作。

**验证读数**：`doc_check(mode=gate)` 两档 → **PASS**。

**未覆盖**：本批是提示词措辞改动，无代码、无单测可跑。它的判据是「以后漏清表变少」，只能靠后续交付的实际表现观察，无法在本批内量化。真正不靠自觉的那一层是 #80 的兜底机制，本批只降低它的触发率，不替代它。

## §6 验证与收口（父代理）

## 一、做了什么

把「清表」从一件要额外记住的事，改成交付自检的一部分：

1. `thincoder-core/prompts/discipline-normal.md` §任务清单：「**交付前检查与双报表同一次做**：最终回复前全部置 `done` 或调 `task({ clear: true })` 清空，绝不留陈旧清单——报表和清表是同一个交付自检动作的两半，只做一半等于没做」。
2. `thincoder-core/prompts/knowledge/normal-batch-discipline.md` 双表条目：末尾挂「**同一次交付自检里一并确认任务清单已清**：全 `done` 自动清表、状态落后的补 `complete`、跨轮继续的就不动清单——报表和清表是同一个『交付前检查』动作的两半，只做一半等于没做」。

两处都不新增条款、不改判据，只把两条既有要求绑进同一个动作。

## 二、一处被用户当场纠正的论证

初稿写「漏清表要等下次注意到面板才发现」（反馈回路不对称）。用户纠正：「清单没了我不就看见了？」—— 清单留着时面板上就摆着，用户看得到，可见性不是差别所在。真正原因是**动作数**：双表是每次交付必做的那一件，清表是额外的另一件；以及**必经路径**：双表在回复正文里，清单在另一处界面。§2 已按此改写，用户原话记入。

结论不变（绑定同一动作仍对），错的是理由。

## 三、一个活例证

同轮发现本会话还挂着 #77 的三条 `done` 清单未清，已用 `task({ clear: true })` 清掉。它既不是系统提示发现的，也不是主 agent 自查发现的，是用户提出这件事之后才注意到的。记在这里，因为它是本批要解决的问题的实例。

## 四、验证与未覆盖

- `doc_check(mode=gate)` 两档 → **PASS**
- 本批是提示词措辞改动，无代码、无单测可跑
- **效果判据是「以后漏清表变少」，只能靠后续交付观察**，无法在本批内量化
- 独立评审未覆盖本批：`reviewId 30376e1c` 审的是 #77/#78 源码（见 §3）
- 与 #80 的分工：#80 的兜底机制不靠自觉；本批只降低它被触发的概率，不替代它
