# `step` 分叉上下文微步执行器设计

> 归属：ThinCoder Core（`thincoder-core/agent-tools/step.mjs`）。
> 适用范围：主会话（`depth === 0`）全模式可用，按模式互斥装配：`normal` 挂全量 `stepTool`（读写均可）；`engineering` 挂只读变体 `stepReadTool`（schema 去除写参、机械强制只读、并发无写盘，严守工程写闸）。子代理（`depth > 0`，含 `eng-designer` / `eng-coder` / `coder` / `explore` / `tester`）不装配 `step`。

## 1. 动机与定位

普通机械工具（`read`/`grep`/`edit`/`bash`）每次调用只走一轮，细碎排查与多次试错会把大量中间输出永久堆进主会话上下文。独立子代理（`subagent`）虽然隔离了上下文，但必须从零起会话、重拼角色系统提示词与独立工具表，既丢失主会话刚读过的热上下文，也无法命中主会话的 LLM KV Prefix Cache。

`step` 处于两者之间：

| 维度 | 普通工具 | `step`（分叉微步） | `subagent`（独立子代理） |
|---|---|---|---|
| 多轮内部循环 | 无 | 有（默认 25 轮，上限 40） | 有（独立回合环） |
| 上下文来源 | 共享主会话 | **分叉主会话当刻实时上下文** | 从零构造独立上下文 |
| KV Prefix Cache | 同会话命中 | **直接复用主会话前缀缓存** | 独立前缀（冷启动） |
| 过程历史去向 | 留在主会话 | **仅留在分叉，结束即弃** | 仅留在子代理，结束即弃 |
| 返回进主会话 | 单次工具输出 | 单条精炼结果 + 缓存统计 | 独立结构化报告 |
| 并发与隔离 | 只读并行 / 写串行 | `readonly=true` 并发 / 默认串行 | 支持同步与异步后台池 |

## 2. KV Prefix Cache 四条铁律

要让模型服务端（如 DeepSeek、Anthropic、OpenAI 兼容接口）在分叉首轮及后续各轮稳定命中主会话前缀，分叉构造（`buildForkedAgent`）机械执行以下四条不变量：

### 2.1 `systemPrompt` 逐字节复用
`runTurnLoop` 在进入循环前于 `agent._stepContext` 挂出当轮的 `{ systemPrompt, toolSchemas, toolByName, threshold }` 引用（`try/finally` 恢复）。`step` 不调用 `prepareRun`，直接把同一份 `systemPrompt` 传给分叉的 `runTurnLoop`。

### 2.2 `toolSchemas` 逐字节复用 + 运行期护栏
不从 `toolSchemas` 中删除或改写 `step`/`question`/`subagent` 等工具定义（删改任意工具声明都会破坏服务端对 `tools` 段的前缀缓存）。所有分叉禁调约束统一在 `buildForkToolMap` 中以运行期包装器拦截：

- 始终禁止递归 `step`，以及父会话专属控制/交互工具：`question`、`subagent`、`advisor`、`eng`、`plan`。
- 禁止 `batch` 的生命周期写动作：`create`、`close`、`supersede`（保留只读与记录追加）。
- 当 `readonly: true` 时，对一切 `!tool.readonly && !isReadonlyAction(name, args)` 的调用返回明确拒绝信息。

### 2.3 悬空 `tool_calls` 以 `role: "tool"` 闭合，绝不追加 `role: "user"`
主会话 `turn-loop.mjs` 在调用 `executeToolCalls` 前，已把当轮含 `tool_calls` 的 `assistant` 消息写入 `parent.history.at(-1).messages`。分叉克隆 `parent.history` 后，对这条悬空 `assistant` 消息中的每一个 `tool_call_id` 补齐对应的 `role: "tool"` 消息：

- 命中当前 `ctx._toolCallId` 的条目写入 `[step fork active]` 执行指令（含 `goal`、`readonly`、`verify`、`maxTurns`）。
- 同轮并列的其他 `tool_call_id` 写入简短占位 `[deferred to parent turn — focus only on your active step]`，保证严格配对校验的 Provider 合法通过。

**关键根因**：`context-push.mjs` 的 `assembleRequestMessages` 会把 A 段其余 9 格（`turnBlock`）附加在 `line.findLastIndex(m => m?.role === "user")` 处。若分叉在尾部追加一条新的 `role: "user"` 消息，`turnAt` 会后移，导致原主会话最后一条 user 消息的文本发生变化，从而提前击穿整条前缀缓存。以 `role: "tool"` 承载分叉指令使 `headAt` 与 `turnAt` 索引恒定不变。

### 2.4 冻结三段注入且跨分钟不覆写 `time` 格
分叉浅拷贝主会话当刻的 `_sessionHead`、`_retained`、`_inject`，并置 `_forkedStep = true` 与空 `_pendingInject`。`agent/run-stages.mjs` 的 `injectTurnReminders` 在 `agent._forkedStep === true` 时跳过 `syncPlanSlot(agent)` 与 `pushTimeReminder(agent)`，避免分叉运行修改 `_inject["plan"]` 或 `_inject["time"]` 槽位而击穿前缀缓存；同时分叉不借用 `planMode: true`。

### 2.5 压缩面状态继承

分叉是同一段对话的延续，压缩在分叉里必须看到与主会话同一份状态。`buildForkedAgent` 因此另继承九个字段：`tasks` ∥ `goal` ∥ `_turns` ∥ `_compactCheckpoint` ∥ `_tok` ∥ `_tokRatio` ∥ `_slot` ∥ `_logId` ∥ `_sessionStart`。

**为什么必须继承 `tasks`**：分叉不走 `createAgent` 的构造初值、不走 `session-lifecycle.mjs` 的槽装回、也不走 `task` 工具——三条赋值面一条都不经过它，所以分叉的 `tasks` 恒缺。读面已由 `Array.isArray(agent.tasks) ? agent.tasks : []` 守卫（`CONTEXT-COMPACTION.md` §6.1），缺字段不再抛；继承的理由是**分叉与主会话看到同一份任务表**：压缩后的任务表回注块在分叉里必须贴出主会话那张表，否则模型在分叉内压过一次之后丢掉任务清单。

**改动前的实测形态**（本批修复的缺陷，留作回归判据）：守卫与继承都缺位时，分叉内每一次成功的摘要都会在切完线之后抛 `TypeError: Cannot read properties of undefined (reading 'length')`，被 `compressIfNeeded` 读成「摘要失败」，再走一遍 `compressFallback`：第二次切同一条线，并把刚写好的摘要换成降级文本——第二次切时 `_usageAt` 还停在切前的线上，于是抛 `flatIndexOf: invalid msg …`。

**为什么必须继承 `_compactCheckpoint`**：分叉的第一次压缩会传 `previousSummary: null`，合并摘要丢掉主会话此前压出来的全部事实（`CONTEXT-COMPACTION.md` §6.2）。缺 `_tok` ∥ `_tokRatio` 让估算退回中性值 1，压缩判定比主会话偏晚。缺 `_slot` ∥ `_logId` ∥ `_sessionStart` 则让分叉压缩后重写的会话头块少掉 `· slot: <值>` 一项、压缩轨迹丢掉 child ∥ session 关联。

**隔离**：`tasks` ∥ `goal` ∥ `_tok` 的写面是整体赋值（`agent.tasks = items` ∥ `agent.goal = {…}` ∥ `recordTokenSample` 的 `agent._tok.num += …`），浅拷贝即隔离；`_compactCheckpoint` 由 `applyCompression` 整体换新对象，取引用即可；`_slot` ∥ `_logId` ∥ `_sessionStart` 是标量。`_turns` 是例外：`agent/turn-projection.mjs` 的 `registerCompletedTurn` 里有 `delete expiring.toolProcess`，就地改的是**条目对象**，浅拷贝共享条目挡不住它——分叉的隔离靠「分叉不登记轮次」这一事实（分叉没有 `_turnLedger`，`registerCompletedTurn` 首句 `if (!ledger) return null`；且分叉直接调 `runTurnLoop`、不经 `agent.mjs` 的登记点），不靠拷贝。`_usageAt` ∥ `_lastPromptTokens` ∥ `_usageFixedBase` 的继承规则不变（三者同写同清，全存在才整体继承）。

## 3. 并发、权限与变更回流

- **只读分类**：`agent/dispatch-gates.mjs` 的 `isReadonlyAction("step", args)` 返回 `args?.readonly === true`。`readonly: true` 的 `step` 自动免外层写审批并在 `planMode` 放行。
- **并发调度与工程模式三层防绕闸**：`stepTool.isParallelAction = (args) => args?.readonly === true`；`agent/dispatch.mjs` Phase 2 在判定串行/并行批时检查 `item.tool.isParallelAction?.(item.args)`。同轮多个 `step(readonly: true)` 并发执行且共享主会话前缀缓存；`step(readonly: false)` 自动串行执行，避免写盘冲突。工程模式主代理挂 `stepReadTool`（`readonly: true, parallel: true`），三层 fail-closed 防绕过写闸：① schema 去除 `readonly`/`verify` 参数；② `executeStep` 在 `forceReadonly || engineering` 下拒收写参并硬锁 `readonly = true`；③ `agent/dispatch.mjs` 工程父席位产品面写闸同时覆盖 `depth === 0 || agent._forkedStep`。
- **状态隔离与回流**：分叉拥有独立 `history` 拷贝、空 `_fullHistory` 与 `_recordStore = null`，过程历史绝不写入主会话记录文件。分叉结束后，在 `finally` 中调用 `mergeChildMutations(parent, forkAgent)` 回流 `_touchedFiles` / `_mutatedThisRun` / `_mutationSeq` / 归属记录，并把 `_cacheHitTokens` / `_cacheMissTokens` / `_usageTurns` 累加回主 agent。
- **撞帽与定向中止**：分叉触达 `maxTurns`（抛出 `ContinueError`）时，复用同一 `systemPrompt` / `toolSchemas` 追加 1 次收口调用（`_pendingInject` 禁止继续调工具并要求立刻总结全部已发现证据与改动），避免前序轮次成果丢失；收口失败或被用户定向中止（`armSyncChildAbort`）时由 `fallbackForkSummary` 提取已产出正文与已修改文件清单返回主会话。
- **三端呈现与停止门控（CLI / VS Code / Desktop）**：
  - 核单源：`stepTool` / `stepReadTool` 均携带 `title`（3–8 词可读短标题，schema 必填、运行期缺失时由 `normalizeStepTitle` 自动回落 `goal` 首行）；`step.mjs` 通过 `ctx._subagentKey = syncKey` 透传 `step#N` / `step-ro#N`，经 `emitRelayModel(emit, relayPrefix, model, title)` 以 `[model]<model>\x1e<title>` 送入活动块元数据；`thincoder-core/tool-args.mjs` 与 `thincoder-render-core/flow/tool-card.mjs`（`formatCardArgs`）优先取 `title`（缺失回落 `goal`）产出 `[ro] <title>` 工具卡头摘要。
  - CLI：`subagent-blocks.mjs`（`SUBAGENT_ROLES` 含 `step` / `step-ro`，解析 `[model]` 尾附 `\x1e<title>` 写 `sub.title`）、`subagent-panel.mjs` / `render-segments.mjs`（运行与冻结活动块头均为 `[▶/✓ step-ro#N · <title> · sync · ...]`）、`lifecycle-records.mjs`（归档/恢复透传 `meta.title`）、`tool-events.mjs`（状态栏 `step(ro): <title>` + 即时折叠）与 `tool-summaries.mjs`（`step(ro): N turns · cache P%` 摘要）。
  - VS Code 与 Desktop（共用 `@thincoder/render-core`）：`subblocks/relay.mjs`（解析 `[model]<model>\x1e<title>` 产出 `title`）、`subblocks/state.mjs`（写入 `block.title`）、`subblocks/activity-view.mjs`（`FAMILY_ROLES` 含 `step` / `step-ro`，头栏渲染 `[▶/✓ step-ro#N · <title> · sync · ...]`，`CANCELABLE_ROLES` 自动继承 `⏹` 定向取消钮）、`flow/tool-card.mjs` & `flow/tool-card-restore.mjs`（`formatCardArgs` 渲染 `[ro] <title>`）、`subblocks/channel.mjs` 与 `tool-summary.mjs`；Desktop `subagent-reduce.mjs`（`SUB_KEYS` 含 `title`）与 `page-read.mjs`（恢复期 `step` 工具卡同用 `formatCardArgs`）及 VSC `activity.js`（快照透传 `meta.title`）同步闭环。

## 4. 验收判据

1. **字节级前缀等价**：`assembleRequestMessages(forkAgent, { systemPrompt, toolsDeclared })` 的前 `N` 条消息（含主会话末尾 `assistant(tool_calls)`）与主会话逐字节完全一致，且 `headAt`/`turnAt` 未偏移。
2. **上下文与持久化隔离**：分叉内新增消息绝不进入 `parent.history` 或 `parent._fullHistory`；文件修改足迹经 `mergeChildMutations` 完整回流。
3. **护栏与装配边界**：嵌套 `step` 被拒；`readonly: true` 拦截写工具且被判为只读/并行；工程模式主代理仅装配只读变体 `stepReadTool` 且运行期拒绝写参；工程/普通子代理（`depth > 0`）均不装配 `step`。
4. **实测缓存命中**：在真实 DeepSeek 端点上，主会话累积数千 token 上下文后发起 `step`，分叉首轮实测 `prompt_cache_hit_tokens` 显著命中主会话前缀。
