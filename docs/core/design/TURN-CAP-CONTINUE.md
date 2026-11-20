# 撞轮数墙可继续（TURN-CAP-CONTINUE）· 设计

> 需求 = `docs/core/requirements/TURN-CAP-CONTINUE.md`。
> 相邻设计档：`AGENT-LOOP-UPSTREAM.md` 的 ask/send 与 `AGENT-LOOP.md` 的 resume。对齐 = 同一执行体、父侧裁定。
> 勘察证据：已读 ContinueError、四执行体、检查点和跨段编号。相关 = 当前子代理不自动续期。

## 1. 统一语义

runTurnLoop 段内 `turn < maxTurns`；耗尽抛 ContinueError。

runWithContinue 捕获后调用 askContinue；允许则以 resume:true 重入同一 child，拒绝走 onDeclined 与 TURN_CAP_MARK。

signal.aborted/AbortError 优先于 ContinueError 处理。

## 2. 检查点

异步子代理、escalate、consult 撞帽时 registerTurnCapCheckpoint 在当前条目记录段数、累计轮数和挂起点，并推送父侧 ask。

父用 send 续期并可附新段指令，用 cancel 停止。settleTurnCheckpoint/settleConsultCheckpoint 兑现当前登记。

撞帽的归宿只看批准档，主体是主 agent：`autoApprove` 为真 ⇒ 续跑，续期不再询问；为假 ⇒ 问「Continue?」，与用户回合问出同一句话。轮次类型不进这一支，此刻有没有人可问也不进——AUTO 档即「用户已授权无人值守继续」，据轮型或据有无人可问来判，都把无人值守错写成轮型差异（`docs/core/requirements/TURN-CAP-CONTINUE.md` §2 F8 ∥ §4）。

`autoApprove` 免掉的是问用户，不是问父代理。异步子代理、escalate 与 consult 撞帽仍走本节首段的父侧检查点：父用 `send` 续期、用 `cancel` 停止（需求 §3 执行体表「异步由父 send/cancel」「父检查点，续期重置当前 watchdog」）。同步子代理与 escalate 撞帽按用户卡（需求 §3「同步按用户卡」）。批准档只决定主 agent 自己撞帽时还问不问用户——它不让异步子执行体自行续跑，也不改检查点这条路径。

因此 `thincoder-core/agent/continue-decision.mjs` 的 `continueDecision` 收必填的 `autoApprove`（布尔），`autoTurn` 从本接口移除。缺参或非布尔在边界拒收并点名参数：缺省 false 会让无人值守回合静默停在无人可见的询问上。它是主 agent 回合的判定点（调用点之一 = `thincoder-cli/src/tui/agent-turn.mjs` 的撞帽支）；异步子执行体的续跑不经它，走上一段的检查点；同步子执行体撞帽由用户卡裁定。

端壳只供这一个事实，判定只有一处：CLI ∥ VSC ∥ 桌面各传本端的 `autoApprove`，撞帽支不再各自内联分支。这一层是预算门，不是射程：它不裁掉已完成的工作，也不改工具面与推进规则。

两个后果落在端壳。AUTO 档续跑前落一条 `mode:"auto"` 的 cap 记录，手动档的部分收口落 `mode:"stop"`；两种记录都带 `turns`，部分成果留在历史。

cap 记录的两个字段各管一件事：`mode` 记撞帽的归宿，`turns` 记停在第几轮。写点 `digestCapRecord` 收 `mode` 与 `turns` 两个必填实参，调用方按本端批准档传入，函数不设缺省。

读面按 `rec.mode` 取文案：`"stop"` 取 `digest.capStop`（携 `turns`），`"auto"` 取 `digest.capAuto`，不写死一档。

live 与重建是同一实现：`thincoder-cli/src/tui/lifecycle-records.mjs` 的 `digestTraceLines` 同时供 `agent-turn.mjs` 的撞帽支与 `startup.mjs` 的重建面调用，一处按 `mode` 取值即两处同调。VSC 与桌面的撞帽行读取面同样按 `mode` 取两档。

拿到 `ask` 而端壳没有询问面（headless ∥ 宿主未接裁定缝）⇒ 需求 §2 F4：部分成果 + `TURN_CAP_MARK`，落 `mode:"stop"` 的记录。询问面在不在场不是 `continueDecision` 的入参，端壳在拿到 `ask` 之后自行处置。

`continue` 不进 AUTO 自动放行面的豁免保留，理由换成它在询问面上恒须人答：`autoApprove` 与本端 live 读同时成立时，不得自动答一张已弹出的续期卡。这是询问面的规矩，不是撞帽判据。

段边界挂起不 settle、不重派 child，因此 history 与工作状态保留。

## 3. 编号

_turnSeq 在链起点复位，每轮递增；resume 不复位。_continueSegments 首段为一，续段递增。

turnFrame 使用链内累计值和当前段预算生成显示。撞帽提示直接读 ContinueError.turn 与 agent._turnSeq，分别表示本段与累计。

状态、status/observe、上行载荷和宿主提示使用同一计数源，不用缺省零伪造未跟踪读数。

## 4. 实现面

- turn-loop.mjs：抛点与计数。
- run-start.mjs：链起点/续段状态。
- spawn-child.mjs：续跑骨架。
- checkpoint.mjs：检查点登记与兑现。
- subagent-actions.mjs：send/cancel 接线。
- consult.mjs：串行队列与 watchdog 重置。
- 各端 turn 驱动：用户卡和提示。

## 5. 运行面自证

宿主启动诊断记录实际 core 实体路径与版本；读取失败给 unresolved 诊断，不把诊断面变成授权门。

VSIX 等打包检查确认 checkpoint 与 subagent-run 当前接线进入产物。缺文件或缺符号时检查失败。

## 6. 关键决策

| # | 决策 | 理由 |
|---|---|---|
| D-TC1 | 续跑次数不设上限 | 每段有预算，用户/父侧可停止 |
| D-TC12 | 段边界挂起 | 保留同一执行体 |
| D-TC13 | 复用 send/cancel | 不新建裁定协议 |
| D-TC20 | 主 agent 撞帽的归宿只看批准档，不看轮型 | 自动回合在手动档问出与用户回合同一句话；AUTO 档已获无人值守授权，续期不再询问，续跑前落 `mode:"auto"` 的 cap 记录（复用 `digest.capAuto` 文案），手动档的部分收口落 `mode:"stop"`；`mode` 是文案单源，写点按批准档取，读面按 `rec.mode` 取两档、live 与重建同调。据轮型或据「有没有人可问」判，都会把无人值守错写成轮型差异；判据轴见需求 §2 F8 ∥ §4。异步子执行体不在此列：它不退化成自动续跑，仍由父侧检查点用 `send`/`cancel` 决定（D-TC13）；同步子代理与 escalate 撞帽按用户卡（需求 §3） |

## 7. 验证

验证首段、续段、拒绝、中止、AUTO 档续跑与 `mode:"auto"` 记录、cap 行两档读取（live 与重建同调）、headless 的 F4 部分收口、异步父子（撞帽经父侧检查点、不经批准档）与同步子执行体撞帽问用户、consult watchdog、跨段编号、提示两个读数和产物接线。
