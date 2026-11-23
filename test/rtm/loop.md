# RTM 分册 · loop

> 本册护的机制 = 会话环与 provider（压缩 ∥ 断流 ∥ 空响应 ∥ 后台投递 ∥ 撞帽 ∥ 提醒预算）；族表与归属判据 = docs/core/design/TESTING.md。
> 索引回指 = test/RTM.md：故事索引表（含端覆盖矩阵）∥「异常与更正」∥ 签署面只住索引；本册只装故事节与用例行。

## CLI 11. 超窗守卫与内部阶段豁免（absent 档全档同判）

> 目的：越窗时要么先压一次再发，要么带三实数当场报错——不把同一条超限请求丢给服务端吃 400；压缩只在压完能落到线下时发生——不为一次没有净减的摘要白付请求，用户照常拿到答复。
> 节注：回指 = `docs/core/design/CONTEXT-COMPACTION.md`「触发与越窗」；交互组件 = `thincoder-core/agent/run-stages.mjs`（守卫）· `thincoder-core/provider/{core,anthropic,google,responses}.mjs`（净判）· `thincoder-core/provider/errors.mjs`（400 分类）；需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「自动压缩」∥「context 工具」；三态（行序）= 11-1 正常 · 11-2 边界 · 11-3 边界 · 11-4a 错误 · 11-4b 错误 · 11-5 边界 · 11-6 正常 · 11-7 边界 · 11-8 边界 · 11-9 错误。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 11-1 | CLI 会话经 provider 桩跑到估算越线（窗口压到 320K ⇒ `limit` 262,144；显式压缩线 750,000 隔离阈值面），再发一条消息 | 压缩事件恰好 1（`mode:"summary"`）；压缩请求 1 · 回合请求 1；全 200 无 400；`max_tokens` 仍未发 | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-2 | 同上，摘要桩回超长摘要（≈700,000 token）使压后仍越线 | 处置链当场丢弃并照发：压缩事件恰 1（`mode:"fallback"`，载荷带丢弃条数）· 摘要请求恰 1（丢弃零网络）· 回合请求恰 1 · 压后历史估算 ≤ `limit` 262,144 · 零 400 | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-3 | `absent` 档（deepseek-flash 形状，窗口 320K）两半段：越线 620,000 ∥ 未越线 100,000，另加窄窗档 `doubao-seed-2-1-turbo-260628`（256K 窗 / 256K `maxOutput` ⇒ absent 档预留仍取服务端默认 65,536） | 越线：强压 1 · 回合请求 1 · 零 400；未越线：零压缩 · 请求照发；窄窗档：零压缩 · 请求照发（派生链在 100,039 < 压缩线 140,464 处不误伤） | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-4a | provider 桩首回合回 400 越窗报文，重试回合回 200 | 压缩事件恰 1（自适应压一次）· 压缩请求 1 · 回合请求 2（首 400 + 重试）· 用户拿到答复而非错误 | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-4b | 同一夹具，压缩后重试仍回 400 越窗（二次越窗） | typed 错误浮出（`kind = "context_overflow"` · `retryable === false`）· 压缩恰 1（不再压）· 回合请求恰 2（无第三次）· 不静默截断 | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-5 | 恢复带样本的会话（槽带 `estimateSample`：`num 723_272` / `den 491_000` ⇒ 比 ≈ 1.473；窗口档 `providers[].modelContext: 320` ⇒ `limit` 262,144、压缩线 212,144），发一条消息 | 首请求按校准后估算越过 `limit`（未校准 ≈ 195,000 在线上、× 1.473 ≈ 287,000 越线）⇒ 触发压缩而非吃 400；业务可观察 = 重启后继续大会话不再 400 | 缺口来源 = 2026-10-27 上下文预算低估批；窗口档取 320K 是因为压缩线封顶后 1M 窗上「未校准在线上、校准后越线」不可达；回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「估算与校准」· `docs/core/design/CONTEXT-COMPACTION.md`「估算与样本」∥「触发与越窗」 | `test/integration/context-overflow-guard.test.mjs` |
| 11-6 | CLI 会话用 128,000 窗档（压缩线 76,800），provider 桩带巨型工具 schema 使 `system + tools` 估算 > 76,800、`history` 仅数条短消息（复刻一次真实超窗事故的现场），发一条消息 | 压缩事件 0（`agent._lastCompressInfo` 未置位）· 摘要请求 0（`logCtx.stage === "compress"` 零发）· 回合请求 1 · 用户拿到答复 · 无 400 | 缺口来源 = 压缩判据把固定开销算进被判定的一侧 | `test/integration/context-overflow-guard.test.mjs` |
| 11-7 | 同一档，`history` 堆出足量可摘中段，使 `history − middle + 压缩摘要 + 占位 + 开销` 的估算 ≤ 76,800，再发一条消息 | 压缩事件恰 1（`agent._lastCompressInfo.mode === "summary"`）· 摘要请求恰 1 · 回合请求恰 1 · 回复引用工具结果 | 同上 | `test/integration/context-overflow-guard.test.mjs` |
| 11-8 | CLI 会话里让模型主动调 `context{action:'compact'}`——用户说一句「压一下上下文」即进入该回合，且压后仍超压缩线 | 压缩仍执行恰 1——门只拦阈值面，`force` 全文豁免 | — | `test/integration/context-overflow-guard.test.mjs` |
| 11-9 | CLI 会话里粘一段超 `OVERSIZE_CONTENT_LIMIT` 的巨型日志发出去，且无中段可摘 | 走 `shrinkOversized`、体内出现截断标记；门不拦（零网络） | — | `test/integration/context-overflow-guard.test.mjs` |

## CLI 15. 偶发空响应不打断会话

> 目的：提供端瞬时吐空之后，用户照常拿到答复，而不是 `LLM returned empty response`；只有连续空才抛。
> 节注：回指 = `docs/core/design/AGENT-LOOP.md`（清零判据 ∥ 额度 ∥ 清零点）· `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`（判空加宽）；缺口来源 = 用户 2026-10-27 报告「deepseek-flash 一直报 empty response，点 retry 又能继续」。三态（行序）= 15-1 正常 · 15-2 错误 · 15-3 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 15-1 | CLI 会话里发一条消息，provider 桩按序回：空 → 带正文且带工具调用 → 空 → 带正文（中间轮必须带工具调用——零工具调用的带正文响应会当场收束本 run） | 用户拿到两次正文答复；中间轮之后 `_emptyRetries` 读到 0（读点在下一轮取值之前）；全程不抛 `LLM returned empty response` | — | `test/integration/empty-response-retry.test.mjs` |
| 15-2 | 同上，桩恒回空响应 | 第 3 次空响应当场抛 `LLM returned empty response`（文案带原错误）；前两次各注入一次空响应提醒 | — | `test/integration/empty-response-retry.test.mjs` |
| 15-3 | 同上，桩按序回：空 → 带工具调用 → 空 → 空 → 带正文 | 不抛；工具轮复位后两次空各计 1 / 2、第三次空未发生 ⇒ 重试成功。**修前此行为红**（工具轮不清零，第 3 次空即抛）——「不抛」本身即判别点 | — | `test/integration/empty-response-retry.test.mjs` |

## CLI 16. 状态行百分比与压缩判据同尺

> 目的：用户看到的上下文百分比就是压缩实际用的那把尺子——校准比生效，不是低报的裸估算。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「估算与校准」∥「context 工具」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「stats」（与状态行读数共用核 `historyReading`）∥「显示与判定同基准」（百分比分母 = 可填量 `limit`）；交互组件 = 槽 `estimateSample` → 核 `sampleRatio` / `restoreTokenSample` → CLI 渲染缓存 `ctxCacheOf` → 状态行渲染（四组件；16-2 另加派生链 `policyBudget` 一组件）；进入口 = CLI 恢复带样本的会话 ∥ 用户在 TUI 把窗口设小后发消息；三态（行序）= 16-1 正常 · 16-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 16-1 | CLI 端恢复一个**带 `estimateSample`** 的会话（`num` / `den` ⇒ 比 > 1，如 1473 / 1000），读状态行的 `context X%` 段，同一回合再调 `context` 工具的 `stats` | 状态行显示的 X = 核 `historyReading(合并后机读线, provider, `sampleRatio` 出的比).pct`（与未校准读数不同）；`stats` 第 6 行同值——两处一个数 | — | `test/integration/context-percent-calibrated.test.mjs` |
| 16-2 | 用户在 TUI 把 `providers[].context` 从 1024 改成 320（K 单位 ⇒ 窗口 327,680），手上有一段越过压缩线仍在硬上限之内的历史，再发一条消息 | 派生链：`limit` 262,144 ∥ 压缩线 196,608（= min(limit − 注入余量 50,000 = 212,144, 窗口六成 = 196,608)，六成那一支接管）；状态行百分比的分母是 262,144（`limit`）而不是 327,680（窗口），越过 196,608 时该段带告警色；`context overflow` 不出现，回合请求发得出去且压后估算 ≤ `limit` | — | `test/integration/context-window-derivation.test.mjs` |

## CLI 18. 一条后台报告只投递一次，到期升级

> 目的：一条后台报告在会话里出现一次之后**不再被注入**——空回合不把它再推一遍；模型显式写 `deferred`（本轮未处理）与沉默同判，两者都只计一个未签收轮、都不触发第二次投递；升级有两个触发时机、取先到者——积满上限，或会话退出悬挂态时仍未签收——升级那一刻终局披露一次 + 一条 UNSETTLED 提醒，此后零自动投递。
> 节注：回指 = `docs/core/requirements/AGENT-LOOP.md`「消化账务」；机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`「三阶段」∥「升级」∥「规则」；交互组件 = 会话链路（`createAgent` + `runAgent` 消化轮）⟷ 见账 pass（`accountDigestRound`——含升级终局披露）⟷ 会话退出清场（`suspension.mjs` 的 `finishSuspension` idle 支：按投递账分区——投递账为真者留容器、不注入）⟷ 会话收尾升级（`suspension.mjs` 的 `startSuspension` 收尾、`finishSuspension` 之前：已投递未销账条直接升级，不开回合）⟷ 会话流与 status 面；进入口 = CLI 会话里一条后台报告被投递之后的连续消化轮 ∥ 会话空闲退出；三态（行序）= 18-1 正常 · 18-2 边界 · 18-3 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 18-1 | CLI 会话里一条后台报告被投递之后的连续消化轮：置 `_daSession`，把一条**未投递**条目放进 `_pendingAsyncResults`（report = 可检索标记串，不预置 `_daDelivered`），逐轮 `runAgent(agent, "", {}, { autoTurn: true })`——前 4 轮桩恒回空响应（该轮抛 `LLM returned empty response`，调用面 catch 后继续），第 5 轮桩回任意正文 | 第 1 轮后报告正文出现 1 次（首投）；第 1–3 轮后会话流零 UNSETTLED 提醒、条仍在容器、注入计数 = 1、`report` 未释放；第 4 轮后 `_unsettledDigests` 恰 1 条（`missRounds = 4`）、UNSETTLED 提醒恰 1 条、正文出现 2 次（首投 + 终局披露）、`unsettledCount === 0`（条已离容器）；第 5 轮后零新注入。**修前红**：第 2、3 轮各再注入一次（正文出现 3 次）、第 3 轮即出 UNSETTLED 提醒 | — | `test/integration/digest-empty-round.test.mjs` |
| 18-2 | 同一夹具（`createAgent` + 逐轮 `runAgent(agent, "", {}, { autoTurn: true })`，条目 id = 26）：桩由恒空改为恒回一段含 `[digest-ack #26] deferred — …` 的正文（模型明写「本轮未处理」） | 第 k 轮（k = 1..3）后正文出现次数**恒为 1**（`deferred` 不重投）、未签收轮数 = k、条留容器、投递账 `_daDelivered` 仍真、零提醒零升级；每轮见账后走会话退出（`finishSuspension` 的 idle 清场）：返回的 `left` 不含该条、残余注入器零调用、条仍留容器、清场零新注入，且一条**未投递**的对照条走同一清场路径照旧进 `left`、被注入一次并离容器（证明上面几条不是在读恒空集）；第 4 轮满 `DA_MISS_LIMIT` ⇒ `_unsettledDigests` 恰 1 条（`missRounds = 4`）+ UNSETTLED 提醒恰 1 条 + 正文总数 **2**（首投 1 + 终局披露 1）、条离容器、`unsettledCount === 0`；第 5 轮起零新投递、零新提醒。**修前红**：`deferred` 被记成已处理 ⇒ 第 1 轮就销账，正文恒 1 次、永不升级 | — | `test/integration/digest-empty-round.test.mjs` |
| 18-3 | 同一夹具，容器里放一条**已投递未销账**的条（`_daDelivered = true`、`_daMissRounds = 0`），置 `_daSession`，用假 `runTurn` 直驱 `suspension.mjs` 的 `startSuspension`（容器无未投递条、无 ask、无到期 timer，池内无 running / queued） | 会话按 idle 退出且假 `runTurn` 调用 **0** 次；`_unsettledDigests` 恰 1 条（`missRounds = 0`）、UNSETTLED 提醒恰 1 条且含 `before this session went idle`、不含 `after 4 digest rounds`、正文出现 1 次（终局披露——本例条目预置为已投递，首投不在本夹具内）、条离容器；其后的退出清场对该条零动作。对照侧：同一夹具只放一条**未投递**条时 `startSuspension` 开消化轮（`runTurn` 恰 1 次）且升级支零动作——防「恒不工作的升级」也绿 | — | `test/integration/digest-empty-round.test.mjs` |

## CLI 19. 首 token 慢的长上下文请求不再被当断流

> 目的：等首 token 与流中途停摆分开计时——prefill 久不算断流，中途真停摆仍按空闲窗及时报错。
> 节注：回指 = `docs/core/design/TIMEOUT-DIGEST.md`「响应超时」；交互组件 = provider 读侧看门狗（`thincoder-core/provider/sse.mjs` 两态臂）⟷ 两个取值点 `effectiveFetchTimeoutMs` / `effectiveBodyIdleMs`（传输层看门狗本批不动——另批，见该档）；进入口 = CLI 里对慢 prefill 的 provider 桩发一条长上下文消息；两态（行序）= 19-1 正常 · 19-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 19-1 | CLI 配慢 prefill 的 provider 桩（响应头立刻回、首帧延迟 3s），`agent.bodyIdleTimeoutMs` 设 800，发一条消息 | 用户拿到正文答复；会话流零 `SSE … timeout` 报错（首 chunk 窗生效） | — | `test/integration/sse-first-chunk-window.test.mjs` |
| 19-2 | 同一桩吐出首帧后停摆，`agent.bodyIdleTimeoutMs` 设 800 | 报错文案含 `no data for 0.8s`、相位串 `sse-idle`（不是 `sse-first-chunk`、不是 600s 首 chunk 窗）；用时只作旁证，不作断言 | — | `test/integration/sse-first-chunk-window.test.mjs` |

## CLI 23. 配了 OpenCode Go 的会话能发出话

> 目的：配好渠道后发一句话就有回复，不再吃 `400 MissingSessionID`。
> 节注：回指 = `docs/core/requirements/PROVIDER.md`「请求头」（`${sessionId}` 每会话一个，模板按渠道声明）；交互组件 = 配置装载（`providers[].headers` 的 `${sessionId}` 模板）⟷ 请求装配（`withUserAgent`）⟷ 本地假上游 HTTP；进入口 = 用户在 `/config` 配好 `opencode-go` 后发一句话，看的是助手回复那一格；三态（行序）= 23-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 23-1 | CLI 会话把 `opencode-go` 的 `baseURL` 指向本地假上游（零外网、零付费端点）：假上游按请求头作答——带头 ⇒ 200 + 一段助手回复，不带头 ⇒ `400 {"type":"MissingSessionID"}`（逐字复刻实测载荷）。先跑一次带头的正常回合；再以修前配置形状（无该头）跑同一句作对照 | 正常跑 = 会话里出现助手回复（不再落 400 错误面）；对照跑 = 该回合失败并带出上游 400 的 `MissingSessionID` 错误面（不静默、不返回空回复） | 出站头的值不在本行断言（同值判据归单元用例，两层不重复）；真端点留给收口 smoke | `test/integration/opencode-session-header.test.mjs` |

## CLI 25. 撞帽了，用户看得见自己转了多久

> 目的：撞帽卡上同时给出本段轮数与链内累计轮数——用户据此判「继续还是停」。
> 节注：回指 = `docs/core/requirements/TURN-CAP-CONTINUE.md` F7 ∥ F8 ∥ F10；判据 = `docs/core/design/TURN-CAP-CONTINUE.md` §2「检查点」；交互组件 = 核回合环（每轮 `++_turnSeq` ∥ `ContinueError` 抛点）⟷ 核 `continueDecision`（判据 = 批准档）⟷ CLI 撞帽分支（AUTO 档 cap 行 + 直接续跑 ∥ 手动档询问行 ∥ 待答状态行）；进入口 = ① CLI 会话里让一个任务连撞两次轮帽，读第二次的卡面；② 批准档换 AUTO 后同一场景，读会话历史里的 cap 行；三态（行序）= 25-1 正常 · 25-2 边界 · 25-3 撞帽归宿只按批准档。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 25-1 | CLI 会话把 `agent.maxTurns` 调小，发一个跑得比它长的任务，撞帽后在卡上选 Continue，第二段再撞帽 | 第二张卡的两行都同时含两个数：`Ran 3 turns — 6 turns total. Continue?` 与 `Continue after 3 turns (6 total)?`——本段 3、累计 6，零 `(limit` | — | `test/integration/turn-cap-progress.test.mjs` |
| 25-2 | 同一会话首段即撞帽（未续跑） | 首张卡 = `Ran 3 turns — 3 turns total. Continue?`（累计等于本段，两个数都在） | — | `test/integration/turn-cap-progress.test.mjs` |
| 25-3 | 批准档换成 AUTO 档（`autoApprove` 为真）：CLI 会话把 `agent.maxTurns` 调小，让一个任务跑满一段撞帽，读会话历史里的 cap 行；再把同一场景的批准档换回手动档重跑一次 | AUTO 档：不弹「Continue?」卡，直接续跑到下一段，历史里落下 `mode:"auto"` 的 cap 行（文案 `digest.capAuto`）；手动档：撞帽弹「Continue?」卡并停在待答 | — | `test/integration/turn-cap-auto-resume.test.mjs` |

## CLI 32. advisor guard 的提醒到顶就停，未评审要说出来

> 目的：推回提醒不会因为中间读了几次文件就回满重来——同一未评审周期里提醒有硬上限，两层（进展窗口 ∥ 周期）任一停推就推恰好一条诚实提醒，然后放行收尾、不静默。
> 节注：回指 = `docs/core/design/ADVISOR-CONVERGENCE.md`「推回预算」；缺口来源 = 用户来信 2026-10-29「advisor guard 死锁：提醒可无限重复（实测单会话 624 轮）」；交互组件 = 回合环工具批执行处的预算复位（`thincoder-core/agent/turn-loop.mjs` 的写序比）⟷ 完成守卫推回判定（`thincoder-core/agent/completion.mjs`）⟷ 子代理合并推进写序（`thincoder-core/agent-tools/subagent-async.mjs`）⟷ guard 状态携带（`thincoder-core/agent/helpers.mjs` 的 `INHERITED_GUARD_KEYS`）；进入口 = CLI 会话开 `advisor.guard` 后，让助手改代码再一路只读、始终不调 `advisor`；四态（行序）= 32-1 正常（层 1 先耗尽）· 32-2 正常（推满 5 条）· 32-3 边界（子代理合并算进展）· 32-4 边界（诚实提醒位随新进展复位）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 32-1 | CLI 会话开 `advisor.guard`，让助手改一处代码；此后每轮只 `read` 文件、始终不调 `advisor`，连续收尾 | 会话最终正常收尾（不抛、不挂）；层 1 耗尽即停推（提醒恰好 3 条，其余批次不改这个数——读 10 次后仍是 3 条，不是 13 条）；其后恰好 1 条诚实提醒，文案里的条数写实（3）且要求「在回答里明说这段代码未经评审」；无新进展时诚实提醒只发一次（再收尾即放行）。**诚实分界**：机制侧（条数 ∥ 文案）机判；助手最终回答是否真写了「未经评审」= 人读，不作机判断言 | 修前红：层 1 先耗尽时两支都不进 ⇒ 直接 `done`、零诚实提醒（静默交付未评审代码） | `test/integration/advisor-guard-reminder-cap.test.mjs` |
| 32-2 | 同 32-1 的开关与起手，但两次写之间只夹一次被推回的收尾、如此反复共 5 次成功写文件（每次写都把进展窗口回满）；写与推回之间不读文件（到顶后读一批即放行）、始终不调 `advisor` | 同一未评审周期内推回提醒恰好 5 条，第 5 条带末条句（`This is reminder 5 of 5 — the last one`）；其后恰好 1 条诚实提醒（条数写实 = 5），不发第 2 条；会话正常收尾 | 修前红：预算被任意工具批清零 ⇒ 同一条提醒可重复到数百轮（用户来信实测 624 轮） | `test/integration/advisor-guard-reminder-cap.test.mjs` |
| 32-3 | 父侧不直接写文件，改动走委托：集成夹具工具 `delegate_merge` 把子代理的改动合进父侧修改追踪（真 `mergeChildMutations`）；父侧不读文件、不调 `advisor` | 合并算进展 ⇒ 推回预算复位：提醒条数越过 3 继续推（不是停在 3 冻死），最终到上限 5 条 + 恰好 1 条诚实提醒；会话正常收尾 | 修前红：合并不是 `FILE_MUTATORS` 工具调用 ⇒ 只认写工具的判据下预算永不复位，全委托会话层 1 冻死 | `test/integration/advisor-guard-reminder-cap.test.mjs` |
| 32-4 | 接 32-1 的形态：层 1 耗尽、计数停在 3 并已发过一条诚实提醒之后，助手再成功写一次代码（写序推进），随后仍只 `read`、不调 `advisor`、连续收尾 | 写序推进复位层 1 与诚实提醒位 ⇒ 推回续推（计数 4、然后 5，第 5 条带末条句），再推一条诚实提醒（条数写实 5）；两条诚实提醒之间无一次静默收尾；会话正常收尾 | 修前红：一次性位不随进展复位 ⇒ 诚实提醒之后又改代码仍静默放行（未评审即交付不吭声） | `test/integration/advisor-guard-reminder-cap.test.mjs` |

★ 32-3：委托入口是集成夹具工具 `delegate_merge`，不是真 `subagent` 调用——`thincoder-core/agent-tools/` 的 spawn 面三处合入点（`thincoder-core/agent-tools/subagent.mjs` 一处 ∥ `thincoder-core/agent-tools/subagent-async.mjs` 两处）均带 `role === "eng-coder"` 门，夹具里起不了真子代理（要设计 token）。

escalate 面合入点无角色门，但同样要真子代理回合，本例未驱动；被评的机制是真的（`mergeChildMutations` 推进父侧写序 ⇒ 层 1 预算复位），真调用点接线不在本例断言内。

## CLI 56. 压缩后带得回在飞工作状态：压两次只留一份，台账读不到时照常压缩

> 目的：压缩之后模型仍知道有哪些活在飞、去哪儿读它们——继续点由机制写进注入段（`agent._inject` 的 `work-state` 格，装配序在对话之后），不押在模型写摘要时记不记得。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「摘要与双线」∥「验收」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「工作状态的找回」；交互组件 = 块生成（`thincoder-core/compaction-work-state.mjs`）⟷ 注入与滤旧（`thincoder-core/context.mjs` 的 `reinjectAfterCompaction`）⟷ 台账读（`thincoder-core/ledger-cmd.mjs` 的 `ledgerQuery`）⟷ 批档枚举（`thincoder-core/agent-tools/batch-lifecycle.mjs` 的 `collectMarkdownFiles`）；进入口 = CLI 会话跨过压缩线自动压一次 ∥ 同一会话再压一次；三态（行序）= 56-1 正常 · 56-2 错误（降级）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 56-1 | 项目根夹具带一本在飞批档与四态各一条台账行；CLI 会话的机读线跨过压缩线（本机假 provider 只回摘要与回复，零外网），安全点自动压一次；随后同一会话再长出新的中段、再压一次 | 压完那一次请求里出现一条以 `[System reminder: work in flight at the moment of compaction:` 起头的块，住 `agent._inject` 的 `work-state` 那一格（10 格固定次序里排在 `compaction-summary` ∥ `tasks` ∥ `plan` 之后）；首请求里 A 块贴在本轮用户消息的副本上、不另占消息位（装配序 `system → C → 压缩摘要 → 对话（头块贴首条真实用户消息、其余 9 格并成一块贴最后一条用户消息）→ B`，`work-state` 的内容随之进这一块），`compaction-summary` 仍在对话之前；`agent.history` 末尾仍是对话最后一条。批档行给项目根相对路径 + `§1` 已定决定摘录，台账行按待讨论 ∥ 待设计 ∥ 在途 ∥ 待核销四态各一行；压两次后全档只剩一条块，且仍住那一格 | — | `test/integration/compaction-work-state-block.test.mjs` |
| 56-2 | 同一夹具，但把台账库档写成非库内容（在盘、读不开），再压一次 | 压缩照常完成（摘要请求发一次、压缩面板事件一次、无压缩失败），注入段里没有该块、`agent.history` 里零条；压缩摘要照落 | 「库不在盘」不是这一态（那是空账，块照出）——本例只判读失败 | `test/integration/compaction-work-state-block.test.mjs` |

## CLI 57. 重启后装回的机读线与退出前逐条一致，摘要过的轮不再重装

> 目的：退出前那条机读线（压过的那条）整条存进槽、重启时整条装回——重启不把被摘要的轮装回来，状态行百分比也不回到压缩前的高度。
> 节注：需求回指 = `docs/core/requirements/SESSION.md` §1「存储与恢复」∥ `docs/core/requirements/CONTEXT-COMPACTION.md` §4「摘要与双线」；设计回指 = `docs/core/design/SESSION.md` §2「槽 JSON 与恢复」∥ `docs/core/design/CONTEXT-COMPACTION.md` §6「摘要与恢复」；交互组件 = 槽 `contextHistory` ⟷ 核 `saveSession`（写面）⟷ 核 `applySession` ∥ `sessionReading`（读面）⟷ CLI 状态行读数（`ctxCacheOf` → `status-line.mjs`）；进入口 = 真 CLI 里压过一次、关进程重开同一会话再问一句 ∥ VSC 端打开一个本批之前落盘的会话（槽里没有 `contextHistory`）；三态（行序）= 57-1 正常 · 57-2 正常 · 57-3 正常（端侧回退线）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 57-1 | 真 CLI 里四轮对话（第 1 轮带一次工具），第 4 轮请模型调 `context` 强制压一次，随后关进程重开同一会话再问一句 | 退出前槽里的 `contextHistory` 整条在场、且不含被摘要那轮的请求；重开后第一条请求的头部是压缩摘要（排在 `system` 与累积段之后、对话首条之前），被摘要那轮的用户请求与工具调用不再出现，保留窗内的轮仍在；重开后那一条请求里会话头块恰 1 处（装回的线上没有它，run 起点重算重存一次，落在第一条真实用户消息的副本里，不叠加第二处、也不另占消息位）；重开这一程落盘之后，槽里 `contextHistory` 的前段与退出前那条逐条同内容同序；两程上游无 role 类 400 | — | `test/integration/session-machine-line-restore.test.mjs` |
| 57-2 | 同一夹具、同一条压缩过的槽，重开后读状态行的 `context X%` 段（读数面与 `CLI 16` 同一个） | 状态行读数 = `contextReading`（整量、实测优先；分母 `limit`、告警线取本回合 `threshold`），且随装回的那条线算；打开态读数仍是仅 history 的估算，两者不再相等；槽里 `turns` 多一条不在线上的轮记录，读数不变；读数低于同一槽按未压缩全史算出的高度 | — | `test/integration/session-machine-line-restore.test.mjs` |
| 57-3 | VSC 端打开一个迁移前槽（只有人读线 `history` 两条真实消息，**没有** `contextHistory` 这一项），走面板自己的 `activeLines` 取线、再用 `saveLines` 保存一次 | 保存不抛；落盘的 `contextHistory` 是外层轮数组（每个元素带 `messages` 数组），原两条消息逐条还在、同序同内容 | 红侧读数 = 把 `activeLines` 的回退支改回扁平形（`history.map(stripTruncatedToolArgs)` 直接交出），该例抛 `contextHistory element 0 is not a turn` | `test/integration/session-machine-line-restore.test.mjs` |

## CLI 64. 会话头块随压缩刷新，每轮只剩三项

> 目的：会话内恒定的那一组信息（端名 · 工作模式 · 槽 · OS 与工作目录 · 执行器身份 · 网页搜索面 · 项目相位 ∥ 报明行 · 依赖大纲）不再每轮重发、也不各占一条消息——它们贴在线里某条用户消息的副本上，每轮只留真正会变的三格；压缩之后头块按当前值重写一次。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「双线与安全点」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「注入贴在哪一条消息上」∥「会话头块」；交互组件 = 核表注入（`thincoder-core/context-push.mjs` 的 `setSessionHead` ∥ `assembleRequestMessages`）⟷ run 起点与压缩后的重算（`thincoder-core/agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` ∥ `thincoder-core/context.mjs`）⟷ 真 CLI 请求体；进入口 = CLI 会话发一句 ∥ 跨过压缩线再发一句；两态（行序）= 64-1 正常 · 64-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 64-1 | 真 CLI 起会话（本机假 provider，零外网）发一句，读这一发请求体；再让机读线跨过压缩线压一次，读压后那一发请求体 | 首发请求里 A 段与会话头块都不产生独立消息——头块在第一条真实用户消息的内容里、A 块在最后一条用户消息的内容里；依赖大纲与 OS 段只出现在头块那一处，不另成消息；B 段一次性事件仍各是一条消息，不在本条判域。压后那一发仍 0 条独立注入消息，头块按当前值重写一次，不叠加 | 本场景的新目录可能还没索引——大纲那一项判的是「出现就在头块里」，OS 段与头块本身两项恒在场 | `test/integration/session-head-block.test.mjs` |
| 64-2 | 同一夹具：起会话（normal）跑一轮 → 切 tiny → 再发一句；随后关进程重开同一会话再发一句 | 切档后那一发：第一条真实用户消息里的头块没有依赖大纲、`mode: tiny` 在场；重开后那一发：头块只有一处（装回的线里没有它）、按当前值重写、不留旧模式的字 | — | `test/integration/session-head-block.test.mjs` |

## CLI 58. 配置矛盾的模型：进程照常起、首条发送给出可读的配置拒绝

> 目的：provider 的 `maxTokens` 不小于模型窗口时（现场形 = 未登记模型名落在回落规格 262,144 上 + 显式 `maxTokens: 262144`），派生链无解。改前装载期抛，用户进不去 UI、也改不到配置；改后进程起得来，日志与拒发报文都点名 window ∥ reserve ∥ 差值。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md`「双线与安全点」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md` §2.4「派生不成立：响一声、夹住、放行」∥ `docs/core/design/MODEL-SPECS.md` §3「匹配」；交互组件 = 装载期派生（`thincoder-core/window-policy.mjs` 的 `budgetOf`）⟷ run 装配预判 ∥ 发送前守卫（`thincoder-core/agent/run-stages.mjs` 的 `preflightWindowFit` ∥ `enforceContextFit`）⟷ 状态行读数（`thincoder-cli/src/tui/render-loop.mjs` 的 `ctxCacheOf`）；进入口 = CLI 里配一个 `maxTokens` 不小于窗口的渠道（现场形：未登记模型名 + `maxTokens: 262144`，回落窗同为 262,144），起会话读 UI，再发一句话读拒绝报文；两档（行序）= 58-1 正常 · 58-2 错误（矛盾）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 58-1 | 同一夹具但 `maxTokens: 131072`（低于回落窗，仍是一份常见输出预留），起会话发一句话 | 请求真的到了端点并拿到答复；核日志零行 `budget:contradiction`；状态行读到的压缩线 = 262,144 − 131,072 − 50,000 = 81,072（两线分离，读数由 `ctxCacheOf` 一处带出） | 红侧读数 = 把回落窗改回 128,000：同一份预留算出负的输入窗口，本例发不出请求 | `test/integration/budget-contradiction-startup.test.mjs` |
| 58-2 | 未登记模型名 + `maxTokens: 262144`（不小于回落窗），起会话发一句话 | 进程起得来（装配跑完、run 标识 +1；改前这里就抛）；核日志一行 `budget:contradiction`，带 window 262144 ∥ reserve 262144 ∥ 差值 0；首条发送被拒：`kind = context_overflow`、`reason = budget_contradiction`，报文含三个数、不出现「reduce the conversation / compact / prune」，且零出网 | 报文落成 `overhead_exceeds_limit`（先判固定开销）即本例红 | `test/integration/budget-contradiction-startup.test.mjs` |

## CLI 59. pending task 不拖回合

> 目的：普通模式里模型留了一条没做完的清单项就收尾时，用户不再被多问一轮——清单只是进度展示，完成守卫不读它。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」；设计回指 = `docs/core/design/AGENT-LOOP.md` §6「完成守卫」∥ §11 `D-AL30`；交互组件 = 完成守卫（`thincoder-core/agent/completion.mjs` 的 `handleCompletion`）⟷ 调它的回合环（`thincoder-core/agent/turn-loop.mjs`）⟷ task 工具（`thincoder-core/agent-tools/task.mjs` 的清单写入）⟷ 本机假 SSE 端点；进入口 = CLI 会话里让模型调 `task` 留一条 pending 项后收尾；两态（行序）= 59-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 59-1 | CLI 会话（真 `createAgent` + `runAgent`，模型侧 = 本机假 OpenAI SSE 端点，零外网）第 1 轮让模型调 `task` 留一条 pending 项，第 2 轮纯正文收尾 | 用户拿到收尾正文；请求恰好 2 次（工具轮 + 收尾轮），两次请求体都不含 `you still have pending tasks`；收尾时 `agent.tasks` 里仍有那条 pending 项（前提不空，不许被「清单本来就空」绿掉） | 红侧读数 = 保留 pending 推回分支：同一夹具 3 次请求（收尾被提醒推回一轮） | `test/integration/pending-task-no-pushback.test.mjs` |

## CLI 62. 权威层在注入里有保底名额，过程层挤不掉

> 目的：一次检索的上限条数可能整批来自同一层——某层命中最强就把其余权威层挤没了。每回合起会话时，每个在语料里有命中的权威层至少露一条；过程层（批档）从不进注入。
> 节注：需求回指 = `docs/core/requirements/DOC-SYSTEM.md` §2 FR13；设计回指 = `docs/core/design/AGENT-LOOP.md` §4.2「注入面」；权威层成员单源 = `docs/core/design/DOC-SYSTEM.md` §3.1；交互组件 = 注入块（`thincoder-core/agent/setup.mjs` 的 `injectRelevantDocs` ∥ `reservedTable`）⟷ 层过滤与回执层字段（`thincoder-core/memory/docs.mjs` 的 `docSearch`）⟷ 层投影（`thincoder-core/declaration.mjs` 的 `docLayers`）⟷ 本机假 Anthropic 端点；进入口 = CLI 会话里问一句只在设计层有大量命中的话；两态（行序）= 62-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 62-1 | 临时项目（`os.tmpdir()` 内，真 `docSync` 建语料）里设计层 8 段短命中、标准层与需求层各一份长档只提一次、批档同含该词；真 `createAgent` + `runAgent` 起一次会话，读请求体里的注入块 | 注入块存在且非空；每条注入行以 `- [<层名>]` 起首（层名逐字取 `docRoot` 键名）；条目数 ≤ 单次取数上限 5；设计层、标准层、需求层各至少一条（保底是下限，不是上限）；批档一条都不进——注入面不取回过程档 | 红侧读数 = 去掉预留那一遍（单次取数直出）：候选 5 条全是 `design`，标准层与需求层消失 | `test/integration/doc-injection-authority-slots.test.mjs` |

## CLI 65. 自动回合的域文本只活一个请求

> 目的：自动回合的域文本承载这一轮的输入；投递物进 B 段、第一个请求之后就没有了，而域文本进 A 段格、每个请求都在场。这一格必须跟着投递物走——否则第二个请求起模型读到「报告在上方」而上方是空的。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」；机制单源 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md` §8.6「自动回合域文本」；交互组件 = 起跑期写入（`thincoder-core/agent/run-start.mjs` 的 `pushTurnDomainText`，取基座的门 = 非续跑 ∧ 自动轮族；`setInject` 无条件写，续跑段落 `null`）⟷ 回合头清格（`thincoder-core/agent/turn-loop.mjs` 调 `thincoder-core/agent/turn-domain-text.mjs` 的 `clearTurnDomainIfEmpty` ∥ `clearUpstreamDomainIfEmpty`）⟷ 端组合点（`thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain` 返回 `domainText` ∥ `overlayText` 两条，端壳在同一道门内写两键）⟷ 本机假 OpenAI SSE 端点；`run-overlay` 格只由起跑期写、没有清格方，存活期 = 整个 run；进入口 = CLI 会话里一次自动回合（消化 ∥ 上行 ∥ timer）跑出第二个模型请求，以及撞帽续跑出的第二段；两态（行序）= 65-1 正常 ∥ 65-2 撞帽续跑。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 65-1 | 真 `createAgent` + 种子用户历史 + 一轮工具调用，模型侧 = 本机假 OpenAI SSE 端点，三个自动轮族各起一次 run，逐请求读请求体原文；每次 run 经 `runAgent` 传端壳在门内写回的两键（`turnDomainText` ∥ `turnOverlayText`），值取自端真实实现 `thincoder-vscode/src/agent/turn-domains.mjs` 的 `composeTurnDomain`（探针不另写副本） | 组合点两件先成立：`overlayText` 逐字等于 `VSC_TURN_OVERLAY`，`domainText` 里检索不到 overlay（拼回一串，第 1 个请求里就会出现两份）；三族第 1 个请求体里都有本族域文本基座句（`AUTO_TURN_DIGEST_DOMAIN` ∥ `UPSTREAM_TURN_DOMAIN` ∥ `TIMER_TURN_DOMAIN` 的标志句），且探针句在该请求体里恰出现一次；第 2 个请求体里三族都检索不到本族基座句，而探针句仍在场；上行族另跑一次 drain 投 0 条的 run，其第 1 个请求体里即无 `UPSTREAM_TURN_DOMAIN` | 红侧读数 = 本批修前，消化与 timer 两族第 2 个请求体仍带基座句、且新格里没有探针句；把 `composeTurnDomain` 改回「overlay 拼进基座串」的形态，本行与 65-2 同时转红（「基座串里不拼 overlay」先红） | `test/integration/auto-turn-domain-lifetime.test.mjs` |
| 65-2 | 同一夹具，`maxTurns: 1` 起一次自动回合造出撞帽（`ContinueError`；上一段只跑 1 个请求），随后同一 agent 以 `resume: true`、`autoTurn: true`、同一组端两键（由 `composeTurnDomain` 给出，模拟端 `coreOpts` 逐段携带的形态）再起一段，逐请求读第二段的请求体原文 | 第二段的所有请求体里检索不到 `AUTO_TURN_DIGEST_DOMAIN`（续跑段把 `turn-domain` 显式写 `null`、不取基座）；探针句在第二段的请求体里仍在场（`run-overlay` 无条件写，续跑段取端带的同一值）。帽值取 1 是最强构造：上一段只跑 1 个请求，判据一按段内 `turn` 判（`thincoder-core/agent/turn-loop.mjs` 的 `if (autoTurn) clearTurnDomainIfEmpty(agent, turn)`）从未清格，格内仍是基座——续跑段必须把它写成 `null`；帽值 1 照样进续跑环（`thincoder-core/agent/continue-decision.mjs` 的撞帽支只看批准档） | 红侧读数 = 把续跑段改回「不写」，第二段首个请求体重新带上 `AUTO_TURN_DIGEST_DOMAIN`；或拿掉取基座门里的 `!resume`，同样转红 | `test/integration/auto-turn-domain-lifetime.test.mjs` |

## CLI 66. 会话头写执行器名与实测版本，探测失败只有名字

> 目的：模型要看得出 bash 工具背后是哪个执行器、它是哪个版本——这两个事实只在会话头里写一次。版本由执行器自报，不从可执行文件名推断；探不到就只写名字，不回落成任何一个版本号，会话头也不写任何语法断言。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」（轮首的环境基础信息一组；执行器身份是这一组里新增的一项）；设计回指 = `docs/core/design/BASH-EXECUTOR-FACE.md` §1「规则与理由」∥ §2「接口契约」，块形状 = `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」；交互组件 = 探测单源（`thincoder-core/shell-identity.mjs` 的 `probeShellVersion` ∥ `shellVersionLine`）⟷ run 起点等待（`thincoder-core/agent/setup.mjs` 的 `prepareRun`）⟷ 头块写入（`thincoder-core/agent/setup-reminders.mjs` 的 `pushSessionHeadBlock`）⟷ 真 CLI 请求体；进入口 = CLI 会话发一句；两态（行序）= 66-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 66-1 | 真 CLI 起会话（本机假 provider，零外网）发一句，读这一发请求体里会话头块那一行 | 头块里恰有一行以 `· Shell: ` 起头，位置在 `· OS: ` 那一行之后、`· project state:` 之前；其值以执行器名打头（名字取同一条探测链 `resolveShellIdentity` 的 `name`）；值里若有版本段，形如 `\d+(\.\d+)+`（执行器自报的那个，不是文件名里的数字）；该行不含 `&&` ∥ `/dev/null` ∥ `PS 5.1` 之类语法断言 | 本机 `.cmd` ∥ shim 之类探不到版本的情形不算失败：这一行只有名字也是通过（判据是「有名字、版本只来自自报」） | `test/integration/session-head-block.test.mjs` |
## CLI 67. 压缩阈值与保留轮数两个配置键：0 与留空同义（阈值 0 按两支取小的算式派生、正数覆盖），非法值进不来

> 目的：两个配置键的取值域在输入面就把住——用户填 0 想说的是「压缩线按两支取小的算式派生」∥「一条工具过程也不删」，填负数、小数、非数字是笔误：后者不落盘、不把进程带进一个猜出来的值，前者与留空得同一个压缩线、同一条机读线。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md` §2「自动压缩」∥ §5「轮次边界的机读历史」∥ §10「验收」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」∥ §2.2；交互组件 = 装载归一（`thincoder-core/config.mjs` 过核谓词 `thincoder-core/window-policy.mjs` 的 `nonNegativeIntValue` ∥ `resolveCompactThreshold`）⟷ 跨轮清理（`thincoder-core/agent/turn-projection.mjs` 的 `registerCompletedTurn` ∥ `thincoder-core/agent/turn-tool-process.mjs` 的 `toolProcessWindow`）⟷ 写面（`thincoder-cli/src/tui/cmd-config.mjs` 的 `/config`）⟷ 状态行读数（`thincoder-cli/src/tui/render-loop.mjs` 的 `ctxCacheOf`）⟷ 本机假 OpenAI SSE 端点；进入口 = CLI 会话（配置档 + `/config`）；两态 = 67-1 留空 ∥ 配 0 同义、67-2 正数窗宽、67-3 输入面拒写。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 67-1 | 同一 cwd 上两程真会话（真 `createAgent` + `runAgent`，各 3 轮带工具对话，模型侧 = 本机假 OpenAI SSE 端点）：第一程两个键都不写，第二程盘上都写 0 | 两程 `ctxCacheOf(agent, null).threshold` 逐字相等且 `agent.config.agent.compactThresholdAuto === true`；第二程 3 轮之后每一轮的 `assistant(tool_calls)` 与配对 `tool` 仍在机读线上（窗宽 0 = 一条不删） | 红侧读数 = 保留窗宽退回常量 2：第一轮的工具段在第 3 轮登记后消失 | `test/integration/context-caps-config.test.mjs` |
| 67-2 | `agent.keepToolTurns` 配 1，同一 cwd 跑 2 轮带工具对话 | 最早轮的调用组整组离开该轮内层、配对 `tool` 同数删掉（该轮只剩用户请求与最终回复两条），窗内那一轮的工具段完整 | 红侧读数 = 保留窗宽退回常量 2：最早轮的工具段一条不删 | `test/integration/context-caps-config.test.mjs` |
| 67-3 | `/config` 里对 `agent.compactThreshold` 与 `agent.keepToolTurns` 依次输 `-1` ∥ `1.5` ∥ `abc`，随后输合法值 0 | 每次出一行点名该键与规则的错误行（压缩阈值那行说 0 = 自动、保留窗宽那行说 0 = 全部保留），命令循环照常走到下一步；三个非法值之后配置档逐字不变；输 0 后盘上出现该键且值等于 0 | 红侧读数 = 输入面判据换成 `Number(...) || 0`：六次都落盘、零错误行 | `test/integration/context-caps-config.test.mjs` |



## CLI 68. 压缩线随窗口单调、注入余量按比例收缩、tiny 档窗口不封顶

> 目的：压缩线与输入上限只由窗口推定、随窗口不降；注入余量在小窗口按比例收缩、长窗口封在 50,000；档位不再是窗口的入参——tiny ∥ normal ∥ engineering 读同一个模型窗口，要更紧的线只能配显式正数。
> 节注：需求回指 = `docs/core/requirements/CONTEXT-COMPACTION.md` §2「自动压缩」∥ §10「验收」；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md` §2.1「有效窗口」∥ §2.2「两个预算出口」；交互组件 = 核 `policyBudget` ∥ `effectiveWindow`（`thincoder-core/window-policy.mjs`）→ CLI 渲染缓存 `ctxCacheOf`（`thincoder-cli/src/tui/render-loop.mjs`）→ 三档装配（`thincoder-core/agent/setup.mjs`）；进入口 = 直接读派生链与缓存读数（建 agent、不走会话）；三态（行序）= 68-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 68-1 | 同一模型的一串窗宽（128K → 1024K）依次算 `policyBudget`；小窗口（128K）与大窗口（272K）各看一次 `limit − threshold`；同一个 320K 窗口分别配默认预留与 100,000 预留各算一次；再以 1024K 窗建 tiny ∥ normal ∥ engineering 三档 agent，各读一次 `ctxCacheOf` | `limit` 与 `threshold` 随窗口不降，且 `threshold < limit` 恒成立；128K 处 `limit − threshold` = floor(0.25 × 65,536) = 16,384，272K 处 = 50,000（封顶）；同为 327,680 窗口时默认预留得 196,608（窗口六成那一支）、100,000 预留得 177,680（limit − 余量那一支）；三档 `window` 都是 1,048,576、`limit` 983,040、`threshold` 629,145 | 红侧读数 = 阈值算式退回「limit − 50,000、上限 262,144 且 tiny 压窗口」：128K 处得 15,536 而非 49,152，320K 处得 212,144 而非 196,608，tiny 档窗口得 262,144 而非 1,048,576 | `test/integration/context-window-derivation.test.mjs` |

## CLI 70. 会话头三态不缺，persona 镜像八项同序

> 目的：模型要看得出这个环境能不能联网核实——会话头里那一行报出 MCP 搜索服务器名与两条内置腿的后端，挂着 MCP 工具而工具名一条也没命中时写 `none matched by name (servers: …)` 并点名服务器，一个 MCP 工具都没有时才写 `MCP: none`，工具被剔出时照写 `absent`，整行从不省略（省略只会被读成「没配」或「不知道」）。会话头那八项同时也是两份 persona 的字段清单：读者照清单办，缺一项就漏掉会话头的一项——两档最终的 persona 各列八项、顺序与块一致。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」（搜索可用性是轮首环境基础信息里的一项；同处列举的那一组就是字段集的来源：会话归属、邻居实例、系统与工作目录、执行器身份、项目状态、当前时间、审批模式、搜索可用性）；设计回指 = `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」∥「网页搜索面那一行」（两份 persona 的字段清单逐项镜像八项、顺序与会话头块一致，各端按本面语气写）；交互组件 = 判据单源（`thincoder-core/agent/setup-reminders.mjs` 的 `searchFaceLine`，取值面 = `agent.tools` 与 `agent.config`）⟷ 头块写入（同档 `pushSessionHeadBlock`，run 起点与压缩后各一次）⟷ 真 CLI 请求体；70-3 的交互组件 = `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES` ∥ `assemblePrompt` ⟷ `prepareRun` ⟷ 真请求 `system`，业务可观察结果 = 两档最终 persona 的字段集与顺序一致；进入口 = CLI 会话发一句 ∥ 同测试档 `headAgent` 的 normal ∥ engineering 两档真实装配；三态（行序）= 70-1 正常 · 70-2 边界（挂着 MCP 工具而工具名无命中）· 70-3 正常（两档 persona 都镜像八项、同序）；覆盖说明 = `MCP: <服务器名列表>` 那一态与两条内置腿的 `absent` 那一态目前无集成用例。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 70-1 | 真 CLI 起会话（本机假 provider，零外网；隔离家目录的 config.json 只配一条 `fake-anthropic` 渠道、无 `websearch.apiKey`；`session/new` 不带 MCP 服务器、临时 cwd 无 `.mcp.json`）发一句，读这一发请求体里会话头块的那一行 | 头块里恰有一行以 `· Web search: ` 起头，位置在 `· Shell: ` 之后、`· project state:` 之前；值逐字等于 `MCP: none · websearch(bing scrape) fetch(local)`——本夹具配置派出：无合格 DeepSeek 通道、无 Tavily 键 ⇒ Bing 抓取；fetch 无通道 ⇒ 本地直取 | 红侧读数 = 那一行不拼进块（省略整行）：位置断言与逐字断言同时转红；或 MCP 段改成只按 `name` 命中判 ⇒ 内置 `websearch` 被报成服务器（`MCP: websearch`），逐字断言转红 | `test/integration/session-head-block.test.mjs` |
| 70-2 | 真 CLI 起会话：临时 cwd 落一份项目级 `.mcp.json`（键 `kb`）指向一个只暴露 `lookup` 工具的极简 stdio 服务器（工具名不含 `/search\|web\|reader\|crawl/i`），`session/new` 仍不带 MCP 服务器；发一句后读这一发请求体里会话头块的那一行 | 头块里恰有一行以 `· Web search: ` 起头，值逐字等于 `MCP: none matched by name (servers: kb) · websearch(bing scrape) fetch(local)`——挂着 MCP 工具、名字判据一条没命中时点名服务器，而不是把它写成「没有搜索面」 | 反例读数 = MCP 段只分两态（命中 ∥ `none`）：同一夹具下那一行写成 `MCP: none`，逐字断言转红——启发式漏判被写成事实 | `test/integration/session-head-block.test.mjs` |
| 70-3 | 同一夹具以 normal ∥ engineering 各起一次真 `createAgent` ∥ `runAgent`（本机假 Anthropic 端点，零外网），读各自首发请求的 `system`，切出该档 `System interface` 节 | 两档的 `system` 里 `System interface` 节都在场；节内八组字段锚按设计次序严格递增：`session head — <host>` → `mode: <mode>` → `slot: <N>` → `OS ∥ Working directory` → `Shell` → `Web search` → `project state` → `project dependency outline`；任一档缺一组或顺序错位即红；两档 `system` 逐字不同（读到的确是两份 persona，不是同一份读两次） | 红侧读数 = 盘上 `persona-normal.md` 缺 `Web search` 那一行时本用例点名「缺会话头第 6 项「网页搜索面」（锚 = Web search）」；把那一行挪到节末尾则点名「「项目状态」应排在「网页搜索面」之后」 | `test/integration/session-head-block.test.mjs` |

## CLI 71. 思考族的工具轮之后，下一轮请求不再被 400 打回

> 目的：思考族的模型做过一次工具调用之后，那一轮的推理原文必须原样回传给上游——空串、占位文本和省略这个键三种写法都会被判成「未完整回传」，会话当场断在下一轮。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md` §7「思考模式下，reasoningEcho=required 族的工具轮 assistant 消息必须带上服务端给出的 `reasoning_content` 原文」；设计回指 = `docs/core/design/AGENT-LOOP.md` §5.4「reasoning echo」；交互组件 = 采集层四条读者（`thincoder-core/provider/sse.mjs` 的 SSE 累加与整块非 SSE 两支、`thincoder-core/provider/anthropic.mjs`、`thincoder-core/provider/google.mjs`、`thincoder-core/provider/responses.mjs`，共用 `thincoder-core/provider/reasoning-echo.mjs` 的 `appendReasoning`）⟷ 构造点（`thincoder-core/model-specs.mjs` 的 `assistantEchoMessage`）⟷ 落线（`thincoder-core/agent/turn-loop.mjs` 的 `pushReal`）⟷ 发送前净化（`thincoder-core/escape.mjs` 的 `escapeMessages`）⟷ 本机假 OpenAI 兼容端点；进入口 = CLI 会话里让思考族模型先调一次工具、再收尾；两态（行序）= 71-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 71-1 | 真 `createAgent` + `runAgent`（模型声明为思考族 = `deepseek-flash`，探针工具注册在 `agent.tools` 上故请求体带真工具 schema），模型侧 = 本机假 OpenAI 兼容端点：第 1 轮回非空 `reasoning_content` delta + 一次工具调用，第 2 轮回纯正文；stub 按官方口径校验（带 `tools` 时任一工具轮 assistant 的 `reasoning_content` 不是非空原文 ⇒ 400「The reasoning_content in the thinking mode must be passed back」），逐请求读收到的线上请求体 | 两轮跑完，用户读到第二轮的答复（不是 400 文本）；stub 的拒绝记录为空；恰两次模型调用；第 1 轮请求体确实带 `tools`（前提不空）；第 2 轮请求体里那条工具轮 assistant 的 `reasoning_content` 逐字等于第 1 轮给出的原文 | 红侧读数 = 把 `assistantEchoMessage` 的取值退回写 `""`：同一用例以 400 收场，用户拿到的是一行 `LLM API error 400: …must be passed back…` | `test/integration/reasoning-echo-tool-round.test.mjs` |

## CLI 72. 换 provider 继续同一会话，旧历史里的异 provider 工具轮退成纯文本轮

> 目的：同一会话里换 provider 之后，旧历史里那些**别家产出的**工具轮在思考族 `required` 的请求里退成纯文本轮——上游不会因为「一条来自别家的工具轮没带它自己的原文」把这一轮打回（那正是 22 日 auto digest 续跑轮 6 次 400 的形状）。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md` §7（assistant 历史轮必须带键、服务端没给时写空串留痕、不抛错；跨 provider 混跑的真因不在回声层）；设计回指 = `docs/core/design/AGENT-LOOP.md` §5.5「跨 provider 历史来源」（写点与读点 = §5.5.4，隔离表 = §5.5.5）；交互组件 = 写点（`thincoder-core/context-push.mjs` 的 `pushReal` 打 `originProvider`）⟷ 读点（同档 `assembleRequestMessages` 与 `thincoder-core/compress-form.mjs` 的 `buildCompressMessages`，判据单源 = `thincoder-core/origin-guard.mjs`）⟷ 发送前剥标记（`thincoder-core/escape.mjs` 的 `escapeMessages`）⟷ 本机假 OpenAI 兼容端点；进入口 = 会话里先用 qwen 中转（`name: "qwen"`，模型属 deepseek 思考族）做一次探针工具调用，再把同一会话的 provider 换到 deepseek 直连发一句话；两态（行序）= 72-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 72-1 | 真 `createAgent` + 两次 `runAgent`（同一 agent、同一段历史）：第 1 段 provider = qwen 中转（`name: "qwen"`、模型 `deepseek-flash`，回声 required），本机假端点第 1 轮给非空 `reasoning_content` 与一次探针工具调用、第 2 轮给正文「qwen answer」；第 2 段把 provider 换成 deepseek 直连（`name: "deepseek"`、模型 `deepseek-flash`）发「continue」。两个端点都按官方口径校验（带 `tools` 时任一条工具轮 assistant 的回声不是非空原文 ⇒ 400「The reasoning_content in the thinking mode must be passed back」），逐请求读收到的请求体 | 两段都跑完：用户先读到「qwen answer」、再读到「deepseek answer」；deepseek 端拒绝记录为空；第 2 段第 1 次请求体里没有任何 assistant tool round（qwen 那条工具轮已退成纯文本轮）、退轮留下的正文轮带着空串键（#2647：缺键才是 400，空串是合法占位）；该请求确实带真工具 schema；同一段历史在场（qwen 那段的用户消息与答复都在 messages 里） | 红侧读数（本批实测一次）：夹具首稿把中转模型写成未声明族（默认 spec、不带回声）时，同一端点对一条带 `tool_calls` 而无 `reasoning_content` 的 assistant 当场回 400「…must be passed back…」——正是本故事要防的形状；隔离读点落地后该读数消失 | `test/integration/provider-origin-guard.test.mjs` |

## CLI 73. 思考模式下正文轮也带回声键：工具轮 + 无推理收尾轮之后，下一轮请求不被 400 打回

> 目的：思考族的请求带 `tools` 时，上游要求历史里每条 assistant 都带回 `reasoning_content` 键——**缺键**就是那类 400，空串则是合法的「没有原文」占位。旧码的纯文本收尾只写 `content`，那条消息从此缺键，下一次以工具结果结尾的请求必被打回。
> 节注：需求回指 = `docs/core/requirements/AGENT-LOOP.md` §7（assistant 历史轮必须带键：有原文写原文，无原文写空串）；设计回指 = `docs/core/design/AGENT-LOOP.md` §5.4（写面落键）与 §5.5.5（请求面补键兜底）；交互组件 = 写面 `thincoder-core/agent/completion.mjs` 的收尾入线 ∥ `thincoder-core/model-specs.mjs` 的两个构造点，读面 `thincoder-core/origin-guard.mjs`；本机假 OpenAI 兼容端点；进入口 = 会话里让模型先做一次探针工具调用、再用一个**不带推理**的纯正文轮收尾，然后用户发下一条消息。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 73-1 | 真 `createAgent` + 两次 `runAgent`（同一 agent、模型 `deepseek-flash`）：假端点第 1 轮给非空 `reasoning_content` 与一次探针工具调用，第 2 轮给**不带推理**的纯正文「probe done」，第 3 轮起给正文答复。端点按官方口径校验：请求带 `tools` 时任一 assistant 缺 `reasoning_content` 键 ⇒ 400 | 两轮都跑完：用户先读到「probe done」、再读到「second answer」；端点拒绝记录为空；机读历史里那条正文轮带着键且值为空串；第 2 轮请求体里那条正文轮也带键（空串），请求体里每条 assistant 都带键 | 红侧读数（本批实测）：旧码只 push `content`，第 2 轮被端点以缺键 400 打回；真机同形——同一具 39 条失败请求体补空串即 200、缺键即 400 | `test/integration/deepseek-echo-full-history.test.mjs` |
| 73-2 | 真 `applySession` 装回一段旧存档（正文轮与工具轮都不带键），再 `runAgent` 发下一句 | 这一轮跑完、用户读到答复；端点拒绝记录为空；请求体里每条 assistant 都带键 | 红侧：请求副本不补键时，恢复出的缺键轮会让端点回 400 | `test/integration/deepseek-echo-full-history.test.mjs` |
| 73-3 | 被摘要中段含一条缺键正文轮时，走真实 `buildCompressMessages` 构造压缩请求并真实 `chat` 发出 | 端点拒绝记录为空；压缩请求体里每条 assistant 都带键 | 红侧：缺键时端点回 400 | `test/integration/deepseek-echo-full-history.test.mjs` |
| 73-4 | 用蒸馏调用点的实参形状（`{ ...provider, thinking: null }` 算模式、`extras.tools` 定声明面）构造并发出同形请求 | 端点拒绝记录为空；同形请求体里每条 assistant 都带键 | 本用例只覆盖蒸馏的实参形状与请求面，不驱动 `summarizeRunExplorations` 的整条替换流程；后者属集成外的调用点接线，由代码阅读与真机 trace 复核覆盖 | `test/integration/deepseek-echo-full-history.test.mjs` |
