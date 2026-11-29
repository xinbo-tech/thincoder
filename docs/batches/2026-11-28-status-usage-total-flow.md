# 2026-11-28 · status-usage-total-flow
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 23:21：「啊，原来显示的不是正会话总流量啊！那得改啊！」——状态行 ↑prompt ↓completion 与 cache hit% 要按整会话总流量计。。
> 台账 = #56（TUI · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4a6bdaaa8289911f28b6ad19d3dc1ab01de47c78
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本轮裁定（用户 2026-11-28 23:21）

> 「啊，原来显示的不是正会话总流量啊！那得改啊！」

口径从「当前 agent 累计」改为「整会话总流量」：状态行 ↑prompt ↓completion 与 cache hit% = 主 agent 自身 + spawn 子代理 + escalate + consult + step 分叉。

**授权行**：本批无批级授权（普通对话下令，AUTO 模式）。

**未做 / 留待**：内核 `_cacheHitTokens` / `_cacheMissTokens` / `_usageTurns` 仍按每个 agent 各自记（`context` 工具口径）；本批只改状态行显示口径，不合并内核三计数。

## 评审响应表（两轮 code review，收敛）

| # | 轮次 | 严重度 | 发现 | 处置 | 落点 |
|---|---|---|---|---|---|
| 1 | R1 | 🟡 | 设计档写「整会话总流量」却未含 advisor 评审模型轮（其两个调用点不传 onUsage） | Fixed（选方案②：把 advisor 接进来做全，不把口径写成排除项） | `advisor/loop.mjs` 响应分派前交 `seams.onUsage`；`run.mjs` 传回调；`agent-tools/advisor.mjs`（同步）与 `advisor-async.mjs`（异步条目）传父 callbacks.onUsage；TUI.md §4 明写 advisor 计入 |
| 2 | R1 | 🔵 | `tool-events.mjs` 注释把旧行为滞后上界写成无界，与 TUI.md §4「最多滞后一个 ticker 拍」不同 | Fixed | 注释改成同一句上界 |
| 3 | R1 | 🔵 | `spawn-child.mjs` 档头与 `wrapChildCallbacks` 函数 doc 只列四条回调，未提 onUsage 转发 | Fixed | 档头摘要 + 函数 doc 各补一行 |

R2（核验修复主张）：三条均 Fixed、零新增；评审自核原文行与代码一致，结论 VERDICT: pass。

**评审后仍未做的事（已记■ tech_todo）**：无。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 2. 设计与微步

**改点（一处）**

`thincoder-core/agent/spawn-child.mjs` 的 `wrapChildCallbacks`：增 `onUsage` 转发（载荷原值，usage 不是文本——不剥哨兵、不加 relay 前缀）。依据：该包装是子代理 / escalate / consult / eng-coder 审计四族 spawn 的唯一共用转发点（`subagent-spawn.mjs` 的 `childOpts`、`escalate-async.mjs`、`subagent-actions.mjs`、`consult.mjs` 四处调用点），漏改它则四处都改不到。

**不双计**：`step.mjs` 的 `forkCallbacks` 已自行转发 `ctx.callbacks.onUsage`（扩展运算符拉开原 callbacks 后覆盖），不经 `wrapChildCallbacks` 转第二遍。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/agent/spawn-child.mjs` | 增量 9 行（`onUsage` 转发 + 6 行注释）；现 209 行，无拆档压力 |
| `docs/cli/design/TUI.md` §4 | 口径句重写：整会话总流量；点明四族共用 `wrapChildCallbacks`；内核 tally 与显示口径分开 |
| `docs/batches/2026-11-28-status-usage-total-flow.test.mjs` | 批内单用 4 条（随批用毕即删） |

**微步与读数**

| # | 做 | 读数 |
|---|---|---|
| 1 | `wrapChildCallbacks` 增 `onUsage` 转发 | 批内用例①：一次响应 → 父回调收到一次，原值引用相等 |
| 2 | 真装配下子 usage 落父 state | 批内②：四类读数全进 |
| 3 | 父子并列、hit% 按整会话分母 | 批内③：prompt 2400 / hit 1800 / 75% |
| 4 | 零回归 | `subagent-ssh-face` 集成 + 批内文合计 10 pass / 0 fail |
| 5 | 文档门 | `doc_check mode=gate` 对 TUI.md → PASS |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | TUI.md §4「usage 段的口径：**整会话总流量**……计的是：主 agent 自身的每次响应，加上 spawn 子代理 / escalate / consult / eng-coder 审计」⟂ advisor.mjs `runAdvisorReview(agent, reviewType, { onOutput, signal, batchDoc })` 与 advisor-async.mjs 同形（+onStall）——两处均不带 onUsage；全 core `onUsage` 调用点仅 `turn-loop.mjs`（callbacks.onUsage?.(response.usage)）与 `step.mjs`。⇒ advisor 的模型轮 usage 不进 state.tokens，状态行「整会话总流量」不含 advisor；若为有意排除，§4 未点名。
| 2 | 🔵 | New | tool-events.mjs onUsage 段注释「回合结束后 ticker 已停，最后一次用量可能永不上屏」⟂ TUI.md §4「旧行为最多滞后一个 ticker 拍（agent-turn.mjs 的 1s ticker 兜底）」—— 同一（改动前）机制两处上界写得不同。
| 3 | 🔵 | New | spawn-child.mjs 档头摘要「wrapChildCallbacks: onToken/onReasoning/onToolCall/onToolOutput 前缀包装」与 `wrapChildCallbacks` 函数 doc 的四条回调清单均未列 onUsage 转发（新行为只落在函数体内联注释）。
VERDICT: pass
计数：🔴 0 · 🟡 1（可选，未标 must-fix）· 🔵 2

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | Fixed | TUI.md §4 usage 段「advisor 评审的模型轮同样计入：`advisor/loop.mjs` 每拿到一轮模型响应、在分派工具之前把 `response.usage` 交给 `seams.onUsage`，两个调用点（`agent-tools/advisor.mjs` 的同步评审、`advisor-async.mjs` 的异步评审条目）把它接到父会话的 `onUsage`」；实装两处同形：advisor.mjs「onUsage: ctx.callbacks?.onUsage ?? null,」（带「整会话 usage（docs/cli/design/TUI.md §4）」注）与 advisor-async.mjs「onUsage: (usage) => ctx?.callbacks?.onUsage?.(usage),」；转发本体在 loop.mjs「if (response?.usage) {」/「try { onUsage?.(response.usage) } catch {」，且该 try 包住，读数上抛不会把评审判成 failed 面。取的是上轮建议②（把总流量做全），上轮建议①的文档修也同批落地——两处已同口径，非"实现含 advisor 而文档列四族"的开口。逐条核过：advisor 的模型轮不吃 turn-loop 的 `callbacks.onUsage`（评审自己的 chat 循环在 loop.mjs，工具集里没有 advisor 工具 ⇒ 无递归、无单 resp 双算）。 |
| 2 | 🔵 | Fixed | tool-events.mjs onUsage 段注释「旧行为：只累加不排帧——↑↓ 与 hit% 落到下一个可见事件或 ticker 拍，最多滞后一个 ticker 拍（`agent-turn.mjs` 的 1s 兜底），刷新点不在 usage 到达时刻。」——上轮点名的「最后一次用量可能永不上屏」半句已不存在，与 TUI.md §4「旧行为最多滞后一个 ticker 拍」同界。同段代码侧另见 `scheduleRender()` 收尾，与 TUI.md §4「每个模型响应一到……就排一帧」对齐（文档面本就要求，非新增偏离）。 |
| 3 | 🔵 | Fixed | spawn-child.mjs 档头摘要「- wrapChildCallbacks:  onToken/onReasoning/onToolCall/onToolOutput 前缀包装，外加 onUsage 原值转发」+ 函数 doc「- onUsage 不带前缀、原值上行：状态行计整会话总流量（TUI.md §4），usage 是载荷不是文本。」——上轮点名的四条回调清单已补 onUsage，实现面（onUsage: parentCallbacks.onUsage ? mark((usage) => parentCallbacks.onUsage(usage)) : null）与文档面同步。 |
| (new) | — | 无 | 本轮在 spawn-child.mjs / advisor/loop.mjs / advisor/run.mjs / agent-tools/advisor.mjs / advisor-async.mjs / tool-events.mjs 六个档面上未发现修复引入的新 🔴（崩溃 / 丢数据 / 逻辑错误）。同步异步两调用点各恰交一 resp，`usage?.` 缺失即不交亦不补 0（loop.mjs「缺 usage（夹具 / old provider）就不交，不造一个 0」）。 |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 0 · 上轮 3 条全部 Fixed

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落盘面**

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent/spawn-child.mjs` | `wrapChildCallbacks` 增 `onUsage: parentCallbacks.onUsage ? mark((usage) => parentCallbacks.onUsage(usage)) : null`；注释点名四族共用面与「子代理自身 tally 另有一份」 |
| `docs/cli/design/TUI.md` §4 | usage 段口径重写：整会话总流量（主 agent + 子代理 + escalate + consult + step 分叉）；内核 `_cacheHitTokens` 仍按 agent 各自记，两口径不混 |
| `docs/batches/2026-11-28-status-usage-total-flow.test.mjs` | 4 条判用（随批归档前删） |

**实测读数**

- `node --test docs/batches/2026-11-28-status-usage-total-flow.test.mjs` → 4 pass / 0 fail（首跑红一条：`assert x === 600` 语法错 → 改 `assert.equal` 后绿）。
- `node --test docs/batches/…test.mjs test/integration/subagent-ssh-face.test.mjs` → 10 pass / 0 fail。
- `doc_check mode=gate`（TUI.md 改动区间）→ PASS。

**未做**

- 内核三计数不合并（`context` 工具仍报单 agent 口径）。若要把 `context` 也改成整会话，那是另一批：它读 `agent._cacheHitTokens`，而子代理那些值现在只在子对象上，合父需先在 settle 点合并（与 `mergeChildMutations` 同形）。
- 真 TTY 未跑（无头环境）。

## §6 验证与收口（父代理）

## 收口证据

**交付面**

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent/spawn-child.mjs` | `wrapChildCallbacks` 增 `onUsage` 原值转发；档头摘要与函数 doc 同轮补上——usage 是载荷不是文本，不剥前缀 |
| `thincoder-core/advisor/loop.mjs` | 每轮响应在分派工具前交 `seams.onUsage(response.usage)`（try/catch 恒零抛）；缺 usage 不造 0 |
| `thincoder-core/advisor/run.mjs` | 取 `callbacks.onUsage` 并传给 loop seams；无回调时不交 |
| `thincoder-core/agent-tools/advisor.mjs` | 同步评审路径传 `onUsage: ctx.callbacks?.onUsage ?? null` |
| `thincoder-core/agent-tools/advisor-async.mjs` | 异步评审条目回调中 `onUsage: (usage) => ctx?.callbacks?.onUsage?.(usage)` |
| `thincoder-cli/src/tui/tool-events.mjs` | 注释上界收口（行为零改） |
| `docs/cli/design/TUI.md` §4 | 口径 = 整会话总流量；四族 spawn + step 分叉 + advisor 模型轮均入场；内核 tally 与显示口径分开 |

**实测**

- `node --test docs/batches/2026-11-28-status-usage-total-flow.test.mjs` → 6 pass / 0 fail（①转发一次一次·②子 usage 落父 state 四类全进·③父子并列 hit%=75%·④advisor 模型轮交父 onUsage·⑤缺 usage 不补交）
- `node --test docs/batches/…test.mjs test/integration/subagent-ssh-face.test.mjs` → 12 pass / 0 fail
- `doc_check mode=gate`（TUI.md 等改动区间）→ PASS
- 批内单测文件按纪律删除（随批档，不用毕即删）

**口径边界（留档）**

- 内核 `_cacheHitTokens/_cacheMissTokens/_usageTurns` 仍按每个 agent 各自记（`context` 工具的口径）；要让它也整会话，需在 spawn settle 点把子对象三计数合父，另开一批。
- 真 TTY 未跑（无头环境）。状态行渲染属于 `render-frame`，帧变已用真回调装配逼到 `state.tokens`；屏上字形未截屏验证。
