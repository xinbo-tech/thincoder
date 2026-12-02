# 2026-12-01 · interrupt-after-stream
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户 2026-12-01：批 #120 报告里「中断标记缺陷未修…要不要开批修，你定」→ 用户答「修吧」。
> 台账 = #122「interrupt-after-stream」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0735113cd24e25187600f47cffaa0178425aa9ed
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

目标 = 修掉批 #120 验出的中断标记缺陷（用户 2026-12-01：「修吧」）。

**症状（#120 真实上游实测）**：流式中途 abort 后，Gemini 传输返回 `interrupted=undefined`、`partial=undefined`（已收 18–25 字内容、`finish=null`）；OpenAI 形（`dgx-v41`）同场景落 `partial=true`、同样无 `interrupted`。后果：用户按停会被当成正常收尾——`turn-loop.mjs` 的 `if (response.interrupted)` 分支不进，不提交部分输出、不注入 `[User interrupt: …]`、不续跑。

**根因**：abort 会把响应体直接终结（socket 被销毁 / 流被解绑），而 `for await (const chunk of response.body)` 在这种情况下会**正常收尾而不抛错**。四条 transport 的 `interrupted` 判定都写在 `catch` 里（`if (e.name === "AbortError" && signal?.reason?.interrupt)`）——没有异常就进不了那个分支。循环体内那次 `signal?.aborted` 检查只在「还有下一个 chunk」时才被走到；abort 把流断了之后没有下一个 chunk。

**修法（单点，四 transport 同覆盖）**：在 `provider/core.mjs` 的 `chat()` 唯一出口（`chatImpl` 返回之后）补一步判定——

- 信号已中止且 `reason.interrupt === true` ⇒ 标 `interrupted` + `interruptMessage`（已收内容原样保留，`turn-loop` 据此提交部分输出并续跑）；
- 信号已中止但不是用户中断（timeout ∥ stop ∥ cancel）：本轮**没有终态**（`finishReason == null`）⇒ 按 `abortError` 抛出，不让截断的响应冒充成功；已有终态的完整响应不动。

不在四个 transport 里各写一份：那是同一个判据的四份副本，而四条流循环的收尾语义随时会分叉（本缺陷就是一个例子）。

**不动的**：`sse.mjs`/`google.mjs` 的 catch 分支保留（抛错径仍然走它）；`turn-loop.mjs` 的消费面不改（`interrupted` 字段语义未变）。

**边界**：批 #120 报的 `thinkingBudget:0` 读数缺口（台账 #121）与本批无关。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/abort-provenance.mjs` | — |
| `thincoder-core/provider/core.mjs` | 不拆：`settleAbortAfterStream` 与 `chat()` 出口同生；该档超 CODE-TIER 设计时线，本批只净增判定与注释，分拆另批 |
| `thincoder-core/provider/sse.mjs` | — |
| `thincoder-core/provider/google.mjs` | — |
| `thincoder-core/provider/responses.mjs` | — |
| `thincoder-core/provider/anthropic.mjs` | — |
| `thincoder-core/agent/turn-loop.mjs` | 不拆：本批只把中断文案改为单源调用并补 import，未新增机制；该档已超 CODE-TIER 设计时线，分拆应另开一批按「环 / 工具批 / 收尾」三段做，不在中断修复批里顺手改结构 |
| `thincoder-core/agent/chat-call.mjs` | — |
| `thincoder-cli/src/tui/agent-turn.mjs` | — |
| `docs/core/design/AGENT-LOOP.md` §6 | 完成守卫补中断判定三段（判据 / 代价 / 兜底与 catch 分工） |
| `docs/batches/2026-12-01-interrupt-after-stream.test.mjs` | 本批单测（收口删除） |

**任务**

1. `core.mjs`：写 `settleAbortAfterStream`，在 `const result = await chatImpl(...)` 后接一行调用。
2. 设计档 §6 补规则与理由。
3. 单测四支：① google 形中途 abort ⇒ `interrupted=true`；② OpenAI 形中途 abort ⇒ `interrupted=true`（不再是裸 `partial`）；③ 非用户中断（`abortTrigger:"stop"`）中途 abort ⇒ 抛 `AbortError`；④ 无 abort ⇒ 结果不受影响。
4. 全量集成回归。

**设计取舍**：判据放核出口而不是四个 transport（防副本分叉）；`interrupted` 优先于 `partial`（用户意图比网络归类更重要，且 `turn-loop` 本就先读 `interrupted`）；完整响应（有 `finishReason`）在非用户中断下不抛，避开「响应已完、abort 晚到」的竞态。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §6「请求出口另有一道中断判定（`thincoder-core/provider/core.mjs` 的 `settleAbortAfterStream`，四条 transport 同覆盖）」— doc_check `DOC-CHECK GATE: REFUSED`「第 307 段 569 字，超过 300」 |
| 2 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §6「判据放出口而不是四个 transport 里：四份副本就是下一个分叉源。」∥ `provider/sse.mjs`「if (isUserInterrupt(signal)) {」、`provider/google.mjs` 同句、`provider/responses.mjs`「return { ...result, interrupted: true, interruptMessage: signal.reason.message }」 |
| 3 | 🟡 | New | `provider/core.mjs`「// 无来源的 abort（reason 缺失 ∥ 无已知键）⇒ 不猜：保持 transport 自己的归类（`partial` 等）。」∥ 设计档 §6「非用户中断（timeout ∥ stop ∥ cancel）且本轮无终态（`finishReason == null`）⇒ 按 abort 抛出」∥ `thincoder-vscode/src/extension/panel-messages-turn.mjs`「panel._abortController?.abort()」 |
| 4 | 🟡 | New | `provider/core.mjs` 档头「`partial` 已标记的也不动（网络断流自有其归类）」∥ 同函数内联注「即使 transport 已因 socket 断连判成 partial（那是底层表象，发起者是中止方）」 |
| 5 | 🟡 | New | `provider/core.mjs`「result.interruptMessage = reason.message」∥ `thincoder-cli/src/tui/key-handler-ctrlc.mjs`「state.controller.abort({ interrupt: true })」∥ `agent/turn-loop.mjs`「content: `[User interrupt: ${response.interruptMessage}]`,」 |
| 6 | 🔵 | New | `provider/core.mjs` `settleAbortAfterStream` 的 `if (reason?.interrupt === true) {` 支无 `finishReason` 守卫（同函数 `if (result.finishReason != null) return result` 只在非用户中止支） |
| 7 | 🔵 | New | `docs/batches/2026-12-01-interrupt-after-stream.test.mjs` 四支用例：无「完整响应 + abort 晚到」与「无 reason abort」两支 |
| 8 | 🟡 | New | §2 机读清单 `thincoder-core/provider/core.mjs` 行的分拆方案格（CODE-TIER §2.1 处置，F-R24b 派给设计评审；协同项） |

计数：🔴 0 · 🟡 6 · 🔵 2；必修 🟡 = #1 #2 #3 #4 #5
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §6 第二段「判据两支，同守「完整响应不动」」 — `doc_check`(report) 实测 `DOC-CHECK GATE: REFUSED`「第 309 段 319 字，超过 300」 |
| 2 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §6「四条 transport 的 catch 仍然各自认中断（它们手里有已收内容，能原样带出），两边同读 `abort-provenance.mjs` 的 `isUserInterrupt(signal)`」 ∥ `provider/anthropic.mjs` 全档无 `isUserInterrupt`、`parseAnthropicStream` 无 catch ∥ `provider/core.mjs`「import { abortError, annotateAbort, deathLine } from "../abort-provenance.mjs"」 |
| 3 | 🟡 | New | `provider/google.mjs` `chat()` 的返回字面量只带 content/reasoning/finishReason/estimated/usage/toolCalls ∥ 同档「result.partial = true」「result.interrupted = true」 |
| 4 | 🟡 | New | `provider/anthropic.mjs`「throw abortError(signal, "provider", "transport-anthropic")」（流循环内，外层无 catch）∥ `provider/anthropic.mjs`「const result = await parseAnthropicStream(response, { onToken, onReasoning, signal })」 |
| 5 | 🟡 | New | `provider/core.mjs`「if (result.finishReason != null) return result」∥ `agent/turn-loop.mjs`「if (response.interrupted) {」∥ `agent/chat-call.mjs`「if (e.name === "AbortError" && signal?.reason?.interrupt) {」 |
| 6 | 🔵 | New | `docs/core/design/AGENT-LOOP.md`「## 6. 完成守卫」节内新段「请求出口另有一道中断判定」 |
| 7 | 🔵 | New | `docs/batches/2026-12-01-interrupt-after-stream.test.mjs`「google 形 · 中途用户中断 ⇒ interrupted 置位且保留已收内容」「OpenAI 形 · 中途用户中断 ⇒ interrupted 置位（不再只剩 partial）」（anthropic ∥ responses 无对应用例） |

计数：🔴 0 · 🟡 5 · 🔵 2；必修 🟡 = #1 #2
VERDICT: changes-required

### 轮次 3（评审子代理）

## 评审结论（第 1 轮 · 全范围）

| # | 严重度 | 状态 | 证据（指针） |
|---|---|---|---|
| 1 | 🟡 | New | `thincoder-core/agent/turn-loop.mjs` · 工具执行中断分支的 `pushInject`/`pushRecord` 仍写 `` `[User interrupt: ${signal.reason.message}]` ``（对照同文件 `response.interrupted` 分支已改成 `interruptMessage ? … : "[User interrupt]"`）；`thincoder-cli/src/tui/key-handler-ctrlc.mjs` 的 Ctrl+C 首按是 `state.controller.abort({ interrupt: true })`（无 message） |
| 2 | 🟡 | New | `thincoder-core/agent/chat-call.mjs` · AbortError 兜底 `const msg = \`[User interrupt: ${signal.reason.message}]\``，无 message 形同样落 `[User interrupt: undefined]`（`pushRecord` 走人读线，CLI 回滚只摘 `_pendingInject`） |
| 3 | 🟡 | New | 批档 §2「受影响文件（机读清单）」只有 `provider/core.mjs` / 设计档 §6 / 本批单测三行，而 §5 第 1–6 项声明还改了 `abort-provenance.mjs`、`sse.mjs`、`google.mjs`、`responses.mjs`、`anthropic.mjs`、`agent/turn-loop.mjs`、`cli/src/tui/agent-turn.mjs`；其中 `turn-loop.mjs` 现 517 行，越过 `docs/core/standards/CODE-TIER.md` §2.1「`> 500`：…在过程记录里写下处置」而清单里无该档、无处置 |
| 4 | 🔵 | New | 批档 §2 机读清单的 `provider/core.mjs` 行写「文件现处 CODE-TIER 设计时线内」，而该档现 540 行；扣掉本批新增块约 38 行，改前约 502 行，仍在 500 之上 |
| 5 | 🔵 | New | `thincoder-core/provider/sse.mjs` 与 `google.mjs` 的 `result.interruptMessage = signal.reason.message` 无条件赋值（无 message 时留下 `undefined` 值键），`anthropic.mjs` 的 `markInterrupted` 则守 `typeof … === "string" && …`——同一字段两套形态 |

计数：5 条（🔴 0 · 🟡 3 · 🔵 2）；🟡 必修 0 条。

无 🔴：`settleAbortAfterStream` 的两支与 `docs/core/design/AGENT-LOOP.md` §6 第 307–315 行所写判据逐条对得上（`finishReason != null` 早退、`isUserInterrupt` 分支补 `interrupted`/`interruptMessage`、其余已中止一律 `abortError` 抛出），四条 transport 的 catch 均引 `abort-provenance.mjs` 的 `isUserInterrupt`，与需求 `AGENT-LOOP.md` §2.3「…不得静默当成正常完成」/§6.3「中止错误保留结构化 trigger、layer、detail」同向。

VERDICT: pass

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §6「用户会看到「按了停、打了字、什么都没发生」」∥ `thincoder-cli/src/tui/key-modes.mjs`「`  [inject] ${msg}`」∥ `docs/cli/design/TUI.md`「Ctrl+I 携消息中断并续跑；无消息中止不续跑。」 |
| 2 | 🔵 | New | `thincoder-core/provider/core.mjs` `requestWithRetry`「if (error.name === "AbortError") throw annotateAbort(error, signal, "provider", "request")」∥ `thincoder-core/abort-provenance.mjs` `isUserInterrupt` 档头「信号的权威高于错误形态」 |
| 3 | 🔵 | New | `thincoder-core/provider/anthropic.mjs` 档尾「/** 中断标记（与另外三条 transport 同形：单源 = `abort-provenance.mjs` 的 `markInterrupted`）。 */」 |
| 4 | 🔵 | New | `thincoder-core/provider/sse.mjs` `readSSE` catch「if (isUserInterrupt(signal)) {」内再写一次「if (idleTimer) clearTimeout(idleTimer)」 |
| 5 | 🔵 | New | 批档 §2 机读清单「文件现 540 行、改前约 502 行」/「文件改前约 510 行（现 516）」∥ `docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录，由收口面自己读盘量。」 |

计数：🔴 0 · 🟡 1 · 🔵 4；必修 🟡 = 0
VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



实施（主 agent）：

1. `abort-provenance.mjs`：新增 `isUserInterrupt(signal)`——**信号的权威高于错误形态**（abort 在底层可能以 `reason` 对象、而非 `AbortError` 上抛，代理/网关路径实测如此）。
2. `provider/core.mjs`：新增 `settleAbortAfterStream(result, signal)` 并在 `chat()` 出口调用；判据两支（用户中断 ⇒ 标 interrupted；其余已中止且无终态 ⇒ 抛 abortError），两支同守「`finishReason != null` 即完整响应不动」。
3. `provider/sse.mjs` · `google.mjs` · `responses.mjs`：catch 里的中断判定改引 `isUserInterrupt`（原按 `e.name === "AbortError"` 判会漏）。
4. `provider/anthropic.mjs`：**原先没有 transport 级中断识别**——流循环内 `throw abortError` 且外层无 catch，用户按停会整轮抛错、已流正文不入历史。改为 try/catch + `markInterrupted`，与另三条同形。
5. `provider/google.mjs` · `anthropic.mjs`：返回面从「字面量重建」改为 `{ ...result, … }`——原写法把 `partial`／`networkError`／`interrupted` 静默吞掉（gemini idle 断流有内容时会被当成完整响应）。
6. `agent/turn-loop.mjs`：无 message 的中断不再写出 `[User interrupt: undefined]`（CLI Ctrl+C 首按就是无 message 形）；`cli/src/tui/agent-turn.mjs` 的回滚匹配随之认新形，并保留旧形兼容。
7. `docs/core/design/AGENT-LOOP.md` §6：补中断判定三段（判据／代价／兜底与 catch 的分工）。

**读数**

| 项 | 读数 |
|---|---|
| 本批单测 | **9/9**（四条 transport 各一支中途中断 + stop + 裸 abort + 完整响应不抛 + 无 message 不造假文案 + 正常收完） |
| 反向探针 | 把 `google.mjs` 的 catch 判定改回 `e.name === "AbortError"` ⇒ 该支转红；恢复后 9/9 |
| 真实上游（用户 key ∥ 经代理） | `gemini-3.8-flash` 与 OpenAI 形 `dgx-v41`：按停后 `interrupted=true`、已收内容保留；`abortTrigger:"stop"` ⇒ 抛 `AbortError`（修复前分别为 `undefined` 与 `partial=true`） |
| 全量集成 | **304 pass / 0 fail**（中途一次 `CLI 34-3` 浏览器族抖动，与代码无关；重跑全绿） |
| 文档门禁 | `doc_check` gate **PASS** |

**两轮评审的实质收获**：① `google.mjs`/`anthropic.mjs` 返回面吞标记（第一条见 §5 第 5 项）；② `anthropic.mjs` 整条中断面缺失（第 4 项）。两条都不是本批引入，但都落在「用户按停」这条链上，一并修了。`anthropic` 无 `openai` 形之外的回归用例，本批单测补了 anthropic 与 responses 各一支。

## §6 验证与收口（父代理）

**收口（主 agent，2026-12-01）**

起于批 #120 功能面探针的第 19 项：用户按停后 `interrupted` 不置位，那一轮被当成正常收尾。

**根因两层**（第一层是本批原计划，第二层由评审逼出来）：① abort 会直接终结响应体，`for await` 正常收尾而不抛错，各 transport 写在 catch 里的 `interrupted` 分支根本进不去；② 即使进了 catch，按 `e.name === "AbortError"` 判也会漏——abort 在代理路径上会以 `reason` 对象形态上抛。

**四轮评审的收敛**

| 轮 | 结论 | 实质发现 |
|---|---|---|
| 1 | changes-required（8 条，5 必修） | 设计档新增段超 300 字（`doc_check` REFUSED）；出口的 `unknown` 早退把「裸 abort = 全壳停回合」漏在缺陷同一类结果上；段头注释与内联注释互相矛盾（`partial` 豁不豁免）；无 message 的中断会写出 `[User interrupt: undefined]` |
| 2 | changes-required（7 条，2 必修） | **`google.mjs` 返回面用字面量重建，把 `partial`/`networkError`/`interrupted` 静默吞掉**；**`anthropic.mjs` 完全没有 transport 级中断识别**（流循环内直接抛，已流正文不入历史） |
| 3 | pass（5 条，0 必修） | 工具执行中断分支与 `chat-call` 兜底仍是同一字面量的活跃点（`[User interrupt: undefined]` 会从另两处写出） |
| 4 | pass（5 条，0 必修） | `requestWithRetry` 仍按错误形态识别中止（与本批自立的「信号是权威」相反）；`TUI.md` 对「完整响应不动」窗口无例外表述 |

后两轮虽 pass，仍按建议全部处置：中断文案收成 `abort-provenance.mjs` 的 `interruptLine`、中断标记收成 `markInterrupted`、重试链与续写循环改按信号判、`anthropic.mjs` 的悬空 JSDoc 与 `sse.mjs` 的重复 `clearTimeout` 清掉。

**最终读数**：本批单测 **9/9**（四条 transport 各一支中途中断 + stop + 裸 abort + 完整响应不抛 + 无 message 不造假文案 + 正常收完）；反向探针把 `google.mjs` 的 catch 判定改回旧形该支即转红；真实上游（用户 key、经代理）`gemini-3.8-flash` 与 OpenAI 形 `dgx-v41` 按停后 `interrupted=true` 且内容保留，`stop` 抛 `AbortError`；全量集成 **304/304 · 0 失败**；`doc_check` gate **PASS**。

**遗留（如实）**

1. 「响应已收尾 + 按 Ctrl+I」这个窗口：消息不入历史、不续跑，而 CLI 已打出 `[inject] …` 确认。已在设计档 §6 与 `TUI.md` 写明例外；把该确认改成不撒谎的提示（或改为排队投递）是独立改动的活，本批不做。
2. `turn-loop.mjs` 已超 CODE-TIER 设计时线，本批只做文案收口（不新增机制），分拆另批。
3. 本批未新增常驻集成场景（沿用用户对本主题的「不立」决定），9 条单测随批删除。
