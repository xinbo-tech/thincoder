# 2026-12-01 · task-quiet-wrapup
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户 2026-12-01「可以，干吧」：task/轮末回推 UX 的 P0 改造。
> 台账 = #128「task-quiet-wrapup」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-02
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = e53f2a323bcc4afcba2db31cccbfbe8fe87fea79
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- 授权：用户原话「可以，干吧」。范围 = 删除未闭 task 的最终响应后强制续跑、移除 task context nudge、CLI task 只原位刷新、停止 CLI 普通 reminder 镜像；verify/advisor/goal 语义不改。
- 原则：只有明确新动作才续跑模型；清表、面板同步、补收尾声明不另开模型轮。task 是原位面板，不是聊天记录；普通 System reminder 不直接暴露。
- 边界：不新增模型可见开关；保留 `clearCompletedTasks`；保留 timer 与需用户处理的异常提醒。
- 评审边界：用户原话「别评审了，模型太慢，评审不完。」本批不调用 advisor。
- 库外 = B 类：无外部面。全部判据来自本仓需求、设计、源码、假 SSE 端点与本地渲染回调。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

目的：消除 task 状态维护造成的额外模型轮与 CLI 对话噪音，同时保留真实进度面板和必要异常可见性。

| 微步 | 落点 | 验收 |
|---|---|---|
| 1 | `turn-loop.mjs` 删除收尾 sweep；恢复 pending-task 两次调用契约 | 假 SSE 端点恰 2 次请求，pending 保留，零 sweep |
| 2 | `agent-tools/task.mjs` 移除更新/清表 nudge | 真 `taskTool` 两操作 `_pendingInject=0` |
| 3 | CLI `tool-events.mjs` 与 headless 回调 | task 更新零会话行；普通 reminder 零镜像；白名单异常保留 |
| 4 | 需求/设计/提示/changelog 同步与定向验收 | lint、相关测试、`doc_check`、真实布局走查 |

设计：未闭项按实际状态保留，全员 `done` 仍自动清表；reminder 默认只在模型控制面，白名单仅 timer、提示槽降级、图像丢失、异常/无停因收尾、MCP 启动失败、SSH 断线。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）

用户决定：本批不跑 advisor，不等待独立评审；不将此记录写成「评审通过」。实施与验收由主会话完成。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



- `turn-loop.mjs` 删除未闭 task 的 `_taskSweepReminded` 分支及 sweep import；保留正常收尾的 `clearCompletedTasks`。
- `task-lifecycle.mjs` 删除无调用方的 `buildTaskSweepReminder`；`run-start.mjs` 删除一次性位复位。
- `agent-tools/task.mjs` 删除 task 更新/清表的 `pushContextNudge`；goal 自己的 nudge 未改。
- `tool-events.mjs` 的 `onTaskUpdate` 只更新 `state.tasks` 并重绘；`command-interactive.mjs` 删除 headless `[task]` 逐次打印。
- `onTurnEnd` 改白名单镜像，普通规划/task/守卫提示不再进用户会话，必要异常仍可见。
- 同步 core/CLI 需求、设计、提示词、knowledge 与 changelog；未新增配置开关。

## §6 验证与收口（父代理）

- `pending-task-no-pushback` + `timer-reminder-glyph`：2 tests / 2 pass / 0 fail。
- 直接行为：task 更新与 clear 均 0 nudge；规划 `<task_sync>` 标签剥离、状态同步、0 nudge，全员 done 自动清表通过。
- CLI 回调 + `computeLayout` 用户视角走查：3 行 task 面板、两个任务标题可见；task 更新 0 会话行，普通 reminder 0 行，异常警告白名单 1 行。
- 7 个改动源码/测试文件 `lint`：全部 Syntax OK。
- `doc_check gate`：PASS。
- 汇总测试命令中另列的 3 个历史测试路径当前 `glob` 零匹配，未计入通过数。
- 真 TTY 未实点，**unverified**；本轮覆盖是实际回调与布局级走查。未跑全量集成/包级测试。
