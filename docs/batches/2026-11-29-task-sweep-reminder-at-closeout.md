# 2026-11-29 · task-sweep-reminder-at-closeout
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户：「现在还有个问题是经常跑完了task还没清，应该在回合结束的时候查一下，干完了吗？干完了就清掉。」路线经 question 确认为 A：注入一条提醒 + 多给一轮，由模型自己核对并清。。
> 台账 = #80（AGENT-LOOP · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = b14210d46d62124e36e103e184fd7e25b0537c41
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：回合收尾时自检一次任务清单——还有未闭项就叫住模型一轮，由模型判断「真没干完」还是「干完了状态没跟上」，后者当场清掉。**只做收尾那一次，不在执行期反复提醒。**

**与既有裁定的关系（用户 2026-11-29 当场澄清，这是本批的授权依据）**：

设计档 §11 **D-AL30** 写「完成守卫不读 task 清单 | 清单只是进度展示；催更不改变收尾结果，只延长回合」，§7.4 写「不再向消息流注入任何陈旧系统提醒，也不在交卷前打回重跑」。用户澄清：**当年被否掉的是「隔几轮就插入一条提醒、执行中老提醒」那种骚扰，后来那件事已并入规划步（`buildPlanningTaskHint`）；现在是最后收尾一次，不是同一件事。**

两处射程据此区分，本批不推翻 D-AL30：

- **完成守卫（`handleCompletion`）不读清单** —— 照旧。它在每个无工具调用的响应上都会跑，在那里读清单就是当年被否的形态。
- **收尾段（`turn-loop.mjs` 的 `depth === 0` 收尾块）读一次清单** —— 新增。一个 run 只经过一次，且配 `_taskSweepReminded` 一次性位，链内最多提醒一次。
- §7.4 那句「不在交卷前打回重跑」需精确改写：它原本描述「未更新轮数记账（`advanceTaskUpdateTurns`）不注入提醒」，射程限定回记账这条；收尾自检单列为另一条。

**事实基线（实读）**：

- `task-lifecycle.mjs` 的 `clearCompletedTasks` 判据是 `agent.tasks.every((t) => t?.status === "done")`，只在全员 `done` 时清；调用点两处 = `run-start.mjs`（新回合起点、非自动轮）与 `turn-loop.mjs`（无工具调用的收尾轮）。
- 用户遇到的形态是「活干完但状态没跟上」——最后一项还挂 `in_progress`，`every(done)` 不成立 ⇒ 一行都不清。
- 「干完没有」代码判不了，只有模型能判 ⇒ 必须给模型一次核对机会。
- `honestReminderInjected` / `_advisorHonestySent` 是同款一次性位先例：提醒一次、不循环。

**改动面（4 档）**：

1. `thincoder-core/agent/task-lifecycle.mjs`：新增 `buildTaskSweepReminder(tasks)`（与 `summarizeTaskList` 同档、零外部 import），给两条出口——状态落后 ⇒ `task({complete:["N"]})` 结清；全部做完 ⇒ `task({clear:true})`；确实没做完 ⇒ 不动清单、在交付里说明剩余项。**明写禁止为了清表把没做的标成 done**。
2. `thincoder-core/agent/turn-loop.mjs`：收尾块在 `clearCompletedTasks(agent)` 之前插一次性自检，有未闭项且 `!_taskSweepReminded` ⇒ 置位 + `pushInject` 提醒 + `continue`。
3. `thincoder-core/agent/run-start.mjs`：`resetRunBookkeeping` 在 `if (resume) return` **之后**复位 `_taskSweepReminded = false`（链起点复位、续跑保留——与 `_turnSeq` 同点）。
4. 文档：设计档 §7.4 新增该条并精确限定上述射程；`prompts/knowledge/tool-task.md` 第 13/15 行那句「回合正常收尾时全 `done` 清单会自动清表」补上收尾自检这半句。

**判据**：① 清单有未闭项时收尾多跑恰一轮、注入恰一条提醒，清单**不被硬清**；② 已提醒过（一次性位）或清单为空或全员 `done` 时，零额外注入、零额外轮；③ 全员 `done` 的既有自动清表行为逐字不变；④ 提醒文案给出三条出口且含「不得为了清表把没做的标成 done」。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/agent/task-lifecycle.mjs` | 新增纯函数 `buildTaskSweepReminder`，不动既有导出；正向形：本批一次落步，实施轮见 §5 |
| `thincoder-core/agent/turn-loop.mjs` | 收尾块内插一次性自检 + 补 import；正向形：本批一次落步，实施轮见 §5 |
| `thincoder-core/agent/run-start.mjs` | 复位块加一行；正向形：本批一次落步，实施轮见 §5 |
| `thincoder-core/advisor/history.mjs` | 挡路修复：调用点边界判据补 msg 维度（`flatIndexOf` 自身契约不动）；正向形：本批一次落步，实施轮见 §5 |
| `docs/core/design/AGENT-LOOP.md` | §7.4 增条 + 原句射程收窄 |
| `thincoder-core/prompts/knowledge/tool-task.md` | 两行措辞补全 |

**顺序裁定（用户 2026-11-29 追加）**：「我觉得这个方案最好收尾轮里让模型先清理一下，没执行在靠这个提醒补清。」

据此固定两层分工，顺序不得反过来：

- **主路径 = 模型在交付前自己清**：全 `done` 走既有自动清表，状态落后就自己补 `complete`。这是常规路径。
- **本机制只是兜底**：只在它漏清时叫住一次。每触发一次就多花一轮模型调用。

提示词初稿把兜底写成了常规路径（「还有未闭项时收尾会叫你核对一次」），等于教模型依赖它——已改写为「交付前自己清干净是你的责任；系统叫你核对是保险，靠它还债等于每回合多烧一轮」。设计档 §7.4 同轮补「主路径与兜底的分工」子项，把顺序写死。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | `AGENT-LOOP.md` §7.3「**斜杠首动作不统一**——CLI 不消费故不置位，VSC 与 desktop 按「计划首动作即消费」照常消费并置位」∥ `AGENT-LOOP-ASYNC-POOL.md` §2「斜杠首动作 CLI 不消费而 VSC / desktop 照常消费，故该键是否置位随端而异」∥ `thincoder-vscode/src/extension/queued-pickup.mjs` 头注「本端 `slash` 首动作照常消费 ⇒ 亦返回 `true`」 |
| 2 | 🟡 | Unfixed | 批档 §2 机读清单 planning-step.mjs 行「加 `queuedInput` 触发键、`queuedInputHit` 状态位、两处优先级判定与清位分派」——仍无收口线正向形方案（R3 既有债，不阻断） |
| 3 | 🔵 | Fixed | `thincoder-core/agent/turn-loop.mjs`「曾经传过的 `mode` 实参已随特判拆除而删除（形参从未接收它）」+ 调用面 `depth, autoTurn, upstreamTurn, timerTurn,` ∥ `resolvePlanningConfig`「depth = 0, autoTurn = false, upstreamTurn = false, timerTurn = false,」 |
| 4 | 🔵 | Unfixed | `TRIGGER_REASONS.queuedInput`「用户刚在回合进行中插话（步边界 pickup——非中断通道，那条消息已作为普通用户消息进入上下文，在飞工具未被打断）」 |
| 5 | 🔵 | Unfixed | 批档 §2 机读清单末行「§2 步边界 pickup 补置位数语义」——仍无本批新建单测档行 |
| 6 | 🔵 | Unfixed | `thincoder-vscode` 面 grep `queuedInput` / `pickupQueuedAtStepBoundary` / `queued-pickup` 只命中 `src/` 实现与 `.vsix` 打包体，`test/` 零命中 —— 缺席性结论，unverified（无引用行可引） |
| 7 | 🔵 | Fixed | `doc-graph.mjs` 头注「`doc-graph/target-resolve.mjs`：六级目标解析（末两级为文档候选词与章节标题）与候选排序」 |
| 8 | 🔵 | Fixed | `target-resolve.mjs`「// 6a. 扫描文档标题表 headings（排除过程档与测试文档）」∥「// 6b. 多词查询时补查路径与导出符号（单个词已由第 4 级覆盖）」 |
| 9 | 🔵 | Unfixed | `**/*config-key-tokens*` 全仓零命中 ⇒ 该单测档已移出磁盘，修复无磁盘可核物，本轮证据未核 |

VERDICT: pass
计数：9 条（🟡 2 · 🔵 7 · 🔴 0）· Fixed 4 · Unfixed 5 · Accepted 0 · 必修未决 0

### 轮次 2（主 agent）

本轮回执来自**旧批积压重跑**（`reviewId 30376e1c`，9 条 · `VERDICT: pass`）：它审的是 #77 与 #78 的九处，其中四条已在本会话就地修掉。

落在**本批义务**上的两条，现就地补齐：

| # | 项 | 状态 | 处置 |
|---|---|---|---|
| 2 | 本批 §2 机读清单漏登挡路修复档 | 已修 | 补 `thincoder-core/advisor/history.mjs` 一行，写明它是挡路修复、`flatIndexOf` 自身契约不动 |
| 5 | 机读清单第二列缺正向形方案 | 已修 | 六个代码档逐行补「正向形：本批一次落步，实施轮见 §5」 |

其余七条与本批六档无交集：`mode` 死参数的处置在 #77 §5（已删实参）、`TOOLS.md` 半句在 #78 §3（已补），另有 `_skill` 边界、pickup 返回值、挂载信号分支、临时目录清理四条未修——它们不在本批改动面，在本批修它们只会给六档带来无关风险。

VERDICT: pass

计数：9 条（本批义务 2 条已修 · 旧批 7 条不进本批改动面）。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施内容（3 代码 + 3 文档）**：

1. `task-lifecycle.mjs`：新增 `buildTaskSweepReminder(tasks)`（三条出口 + 诚实边界；空清单与全员 `done` 返回空串），档头「三项职责」改「四项」。
2. `turn-loop.mjs`：收尾块在 `clearCompletedTasks` 之前插一次性自检 —— 有未闭项 且 `!_taskSweepReminded` 且 `turn + 1 < maxTurns` ⇒ 置位 + `pushInject` + `continue`。
3. `run-start.mjs`：`resetRunBookkeeping` 链起点（`if (resume) return` 之后）复位 `_taskSweepReminded = false`。
4. `docs/core/design/AGENT-LOOP.md`：§7.4 新增「收尾自检」条（含与 D-AL30 的分界、一次性位、`turn + 1 < maxTurns` 三条子项）；原句「不再向消息流注入任何陈旧系统提醒，也不在交卷前打回重跑」把射程限定为「记账本身」（不删，收窄）；D-AL30 行补射程注。
5. `docs/core/design/TOOLS.md` §1 的 task 段补收尾自检、「执行期与交卷前均不再注入」改为「执行期不注入，收尾只判一次」；`prompts/knowledge/tool-task.md` 第 13 / 15 行补半句。

**验证读数**：

- 本批单测 **4/4 绿**（红侧基线已先跑过：改前那条是 `1 !== 2` 的失败态，不是先写绿再改）
- 回归 `digest-empty-round.test.mjs` **3/3**、`tiny-mode.test.mjs` **7/7** —— 两条都走真实 `runAgent` 收尾链，能盖住本改动的落点
- `doc_check(mode=gate)` **PASS**

**两处测试写法修正（我自己的错，记下来）**：① `agent._onTaskUpdate` 被 `prepareRun` 每次覆盖（`setup.mjs` 的 `agent._onTaskUpdate = callbacks.onTaskUpdate`），预设 spy 无效 ⇒ 改走 callbacks 通道；② `pushInject` 只进待发队不进人读线，`_fullHistory` 数不到提醒 ⇒ 改搜请求体（顺带证明它确实进了模型上下文而非停在队列里）。

**未覆盖**：真机端到端（TUI 里留一个 `in_progress` 跑完，看提示出现与清单被清）未跑，验证到单测 + 两条集成回归级；`not integration-test verified`。

**挡路修复（范围外，但挡住本批评审）**：第一次派评审时子代理当场崩溃，日志全文只有一行 `flatIndexOf: invalid msg 20 in turn 7 (0..15)`。

- **根因**：`advisor/history.mjs` 的 `extractAgentResponseTable` 只判 `since.turn` 越界、不判 `since.msg`。评审水位 `_advisorResponseAnchor` 是投递时刻的 `{turn, msg}` 快照；父会话若因压缩让那一轮内层变短，msg 就悬空，而 `flatIndexOf` 按契约**抛错不夹取**，子代理当场挂。
- **修法**：把「位置越过线尾」的判据补全到 msg 维度，两种越界都回落起点 0 —— 与同档注释「位置越过线尾 ⇒ 起点 0：线上留下的每条都在投递之后」及 `CONTEXT-COMPACTION.md`「跨调用留水位的」一致。**`flatIndexOf` 自身未动**，仍抛错不夹取（它的契约是「非法位置抛出并点名，不夹到边界」）。
- **证明**：第 5 条用例四条断言——越界 msg / 越界 turn 都不抛错（撤掉修复即红）、合法水位照旧生效、回落起点 0 后取值是「投递之后那张表」而非空结果。

本批单测因此 **5/5 绿**。

## §6 验证与收口（父代理）
