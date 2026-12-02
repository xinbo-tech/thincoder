# 2026-12-03 · 越窗守卫统一测度
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 用户报 `context overflow: prompt ~138361 · max_tokens 131072 · window 262144 (limit 131072)` 且请求未发出；排查定根因 = 发送前守卫判未校准估算、压缩判校准实测，两把尺子。用户裁定「改完整点，可以A+B+D吗」= A 守卫读同一测度 · B 放开校准比下界 · D 自愈额度按回合计。。
> 台账 = #130「越窗守卫统一测度」（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：已授权 —— 用户 2026-12-03 裁定「改完整点，可以A+B+D吗」＝ A ∥ B ∥ D 三项全做；收口口径另裁定「不加集成回归，结 #130 并删批内单测」。
批起 sha = 1120a718c18a013d16910fc3557093e4dd906a18
**本批条目**：台账 #130「越窗守卫统一测度」——A 发送前守卫读同一测度（实测整量）· B 校准比下界放开 · D 越窗自愈额度按回合计。

**关键判据（收口时逐条核）**

- A：实测在 `limit` 内、未校准估算在 `limit` 外 ⇒ 请求照发、不抛 `context_overflow`。
- B：样本比 < 1 时 `sampleRatio` 不回 1，取样本值（钳在 `TOKEN_RATIO_MIN` 之上）。
- D：同一 run 的第二个回合越窗仍能自愈一次（不再升级成硬错误）。
- 文档：设计档 §2.5 ∥ §3 ∥ §5.2 与需求档 §2 ∥ §10 与代码同口径。

**授权口径**：三项全做由用户当场裁定；集成面用例按纪律由用户按业务规划提出，本批不自加。
- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-12-03
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**

- 解决谁的什么问题：用户实机上「请求根本没发出去」——`context overflow: prompt ~138361 tokens · max_tokens 131072 · window 262144 (limit 131072)`，服务端一次都没收到。发送前守卫判的是未校准估算 `estPrompt`，压缩链判的是校准后的实测 `contextUsage().total`，两把尺子。
- 不做会怎样：长会话每十来轮撞一次假越窗；`_overflowRetried` 是 run 级一次，同一 run 里第二次同形就越成硬错误，回合直接死。
- 为什么不选更便宜的做法：配置缓解（调 `maxTokens`）只对单台渠道有效，根因仍在；把守卫的 `limit` 放宽到 `window` 也仍会拦本例（141396 + 131072 > 262144）。

**本批条目（覆盖）**：台账 #130「越窗守卫统一测度」（在途）。

**设计档落点**：`docs/core/design/CONTEXT-COMPACTION.md` §2.5（守卫与压缩同测度）、§3（校准比下界）、§5.2（自愈额度）。需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` §3 只写「不得低于当前安全下界」、不写数值——本次改的正是那个安全下界的取值与依据，故需求档不动。

**机制设计**

- A（根因）：把整量测度接到发送面。`agent/chat-call.mjs` 的 `callModelTurn` 每轮算一次 `contextUsage(agent, …).total`，随 `chat()` 的 opts 透传到四条 transport，`assertPromptFits` 判它；无整量读数（非会话链路）才退回 `estPrompt`。同时四条 transport 的守卫预算从 `requestBudget` 改为 `policyBudget`——`window-policy.mjs` 的函数头早已写明「压缩阈值、stats、发送前守卫读它」；两个出口今天在 `window ∥ limit ∥ threshold` 上同值（`budgetOf` 自身也施加档位封顶），故这是「读对那个出口」的单源对齐，不是数值变化。
- B（加固）：校准比下界由 `Math.max(1, num/den)` 放开为 `Math.max(TOKEN_RATIO_MIN, num/den)`。原下界 1 的理由是「偏差方向已知是估算偏低」，而本机实测样本是估算**偏高**（服务端 4,710,952 ÷ 本机估算 5,617,511 ≈ 0.839）。新下界仍挡退化样本（比 ≈ 0 会把全部估算支清零），只把纠偏方向交回样本自己。
- D（止血）：`agent._overflowRetried` 自愈额度由 run 级一次改为**每回合一次**——turn 头复位。误报不再把第二次同形变成硬错误；真越窗仍有上限（每回合恰一次强压 + 一次重试）。

**受影响文件与测试覆盖**

- 源：`token-window.mjs`（B）· `provider/errors.mjs`（A 判据）· `provider/core.mjs`（A 透传 + 守卫预算）· `provider/anthropic.mjs` ∥ `provider/google.mjs` ∥ `provider/responses.mjs`（A 透传 + 守卫预算）· `agent/chat-call.mjs`（A 算测度）· `agent/turn-loop.mjs`（D 复位）。
- 单测（本批）：`2026-12-03-overflow-guard-one-measure.test.mjs`——构造「实测低于 `limit`、未校准估算高于 `limit`」的夹具，断言请求照发、不抛 `context_overflow`；另断言 B 的下界与 D 的每回合额度。

**验收对照**

- 「实测在 `limit` 内、估算在 `limit` 外 ⇒ 请求照发」由本批单测直接断言。
- 「压缩判定与越窗守卫读同一个数」在既有集成用例 `test/integration/context-overflow-guard.test.mjs` 的 11-1/11-3/11-5 上不得回归（收口前跑）。
- B：样本比 < 1 时不再回 1，由本批单测断言。
- D：turn 头复位 `_overflowRetried`，由本批单测断言。

**关键决策**

- 判据取 `contextUsage().total`（整量测度）而不是「`estPrompt × ratio`」：前者是设计档 §2.5 已定义的单一测度，压缩链与 stats 都读它；后者等于在发送面再造一条算式。
- 记账口径不动：`result.estimated` 仍是**未校准**的 `estPrompt`——它是自校准样本的分母（`recordTokenSample` 的 `den`），改它会把样本链算错。故 A 只改「判谁」，不改「记谁」。
- 新下界取 0.5：给出 ±2 倍的纠偏带，既容下本机实测的 0.839，又不让一条异常样本把估算清零。

**上抛项**

- 集成面（`test/integration/`，含 RTM 行）新增用例属用户按业务规划设定的面，本批不自行加；如需要一条常驻回归（如 RTM 11-10），请用户授权后另起。



**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/token-window.mjs | 不拆：只加一个常量与一个下界钳函数、改两处取值，无新概念边界 |
| thincoder-core/provider/errors.mjs | — |
| thincoder-core/provider/core.mjs | 不拆：只加一个透传形参与一处预算取值 |
| thincoder-core/provider/anthropic.mjs | — |
| thincoder-core/provider/google.mjs | 不拆：同 core.mjs，加一个透传形参与一处预算取值 |
| thincoder-core/provider/responses.mjs | — |
| thincoder-core/agent/chat-call.mjs | — |
| thincoder-core/agent/turn-loop.mjs | 不拆：只加一行 turn 头复位与注释 |
| docs/batches/2026-12-03-overflow-guard-one-measure.test.mjs | — |



## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `agent/turn-loop.mjs` 的 `callTurn` 注释「额度 = run 级一次（`agent/setup.mjs` 每 run 复位）」与同行后半「同一 run 内第二次独立越窗不再自愈」∥ 同档环头「**每回合一次**——本行是唯一复位点」∥ `agent/setup.mjs`「此后每回合由 `agent/turn-loop.mjs` 的环头复位——额度 = **每回合一次**」 |
| 2 | 🟡 | New | `session-lifecycle.mjs` 中 `restoreTokenSample(agent, data.estimateSample, agent.provider)` 上方注释「形状 / est 版本 / key 同源 / 下界 1」∥ `token-window.mjs`「export const TOKEN_RATIO_MIN = 0.5」∥ 设计档 §3「当前取值 = `TOKEN_RATIO_MIN`」 |
| 3 | 🟡 | New | 需求档 §2「超过真实请求预算时允许当前强制压缩与一次越窗自愈；仍失败则 typed error，不静默截断。」∥ 需求档 §10「强制压缩只回阈值下且可越窗自愈一次；固定开销单独越线给 typed error 且 `force` 跳不过。」∥ 设计档 §5.2「（**每回合一次**）」 |
| 4 | 🟡 | New | 需求档 §10「验收」与设计档 §10「验证」两侧均无 A/B/D 三处判据的条目（D 侧最近一条 = 「可越窗自愈一次」）∥ 批档 §2「上抛项」 |
| 5 | 🔵 | New | `provider/errors.mjs` 的 `contextOverflowError` 报文「context overflow: prompt ~${prompt} tokens · max_tokens ${budget.maxTokens ?? "not sent"}」∥ 设计档 §2.5「口径词按 `basis` 取两种」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 1

### 轮次 2（评审子代理）

### 轮次 2 核验（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `agent/turn-loop.mjs` callTurn「额度 = **每回合一次**——环头（本档 §5.2）复位」∥ 同档环头「**每回合一次**——本行是唯一复位点」∥ `agent/setup.mjs`「的环头复位——额度 = **每回合一次**（同一回合内第二次独立越窗直接抛）。」∥ 设计档 §5.2「此后 `turn-loop.mjs` 的环头每回合复位」——四处同口径，轮次 1 的「run 级一次」已无残留 |
| 2 | 🟡 | Fixed | `session-lifecycle.mjs` 的 `restoreTokenSample` 上方注释「取 `token-window.mjs` 的 `TOKEN_RATIO_MIN`——不在这里写死数值」；被指符号 `token-window.mjs` 的 `export const TOKEN_RATIO_MIN = 0.5` |
| 3 | 🟡 | Fixed | 需求档 §2「自愈额度按回合计：每个回合各自一次，不跨回合累计」∥ 需求档 §10「（额度按回合计，每回合各自一次）」——与设计档 §5.2 同口径 |
| 5 | 🔵 | Fixed | `provider/errors.mjs` 的 `contextOverflowError`「const word = basis === "measured" ? "measured" : "estimated"」，报文首词 `${word} prompt ~${prompt} tokens`；两处调用点各传自己的口径——`assertPromptFits`「judged === measuredPrompt ? "measured" : "estimated"」∥ `agent/run-stages.mjs`「throw contextOverflowError(agent.provider, usage.total, budget, remedy, usage.basis)」 |
| 6 | 🔵 | New | `agent/turn-loop.mjs` 的 `callTurn` 注释「环头（本档 §5.2）复位」——同档环头同一节写作「（CONTEXT-COMPACTION.md §5.2）」；全仓 `本档 §` 仅此一处，读者无法辨出是哪个档的 §5.2（可选，不阻断） |

排除项：#4（集成面常驻回归）按本轮评审对象声明不在范围（留给用户定），未核。

计数：🔴 0 · 🟡 0 · 🔵 2（轮次 1 的 🔵5 已修；新增 🔵6 属可选）
VERDICT: pass

## §4 用户批准（主 agent）

- 2026-12-03：用户裁定 A+B+D 三项全做（原话「改完整点，可以A+B+D吗？」）——A 守卫读同一测度 · B 放开校准比下界 · D 自愈额度按回合计。
- 2026-12-03：用户裁定收口口径——「不加集成回归，结 #130 并删批内单测」，即接受本批无常驻集成回归面（§2 上抛项按此结清）。
- 合并授权：设计档 §3 的安全下界取值由 1 改为 `TOKEN_RATIO_MIN`（0.5）、§5.2 的额度口径由 run 级改为每回合——用户对 B ∥ D 的裁定即这两处的授权。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**改动（逐文件）**

- `thincoder-core/token-window.mjs`：新增 `TOKEN_RATIO_MIN = 0.5` 与 `clampRatio`；`recordTokenSample` ∥ `restoreTokenSample` ∥ `sampleRatio` 三处取值改走它（B）。
- `thincoder-core/provider/errors.mjs`：`assertPromptFits` 增第五参 `measuredPrompt`，判据 = 有整量实测则判它、否则退回 `estPrompt`；报文带被判的那个数。
- `thincoder-core/provider/core.mjs`：`chatImpl` 收下并透传 `measuredPrompt`；四条 dispatch 各带一个；守卫预算改 `policyBudget(provider, spec)`。
- `thincoder-core/provider/anthropic.mjs` ∥ `google.mjs` ∥ `responses.mjs`：签名收 `measuredPrompt`；守卫调用改 `policyBudget(provider)` 并把它传下去。
- `thincoder-core/agent/chat-call.mjs`：`callModelTurn` 每轮算 `contextUsage(agent, agent._ctxBasis?.overhead ?? {}).total`，随 `sendOpts` 送到发送面（A 的测度来源）。
- `thincoder-core/agent/turn-loop.mjs`：环头复位 `agent._overflowRetried = false`（D）。
- `thincoder-core/agent/setup.mjs`：只改注释（额度语义由 run 级改为每回合）。
- `docs/core/design/CONTEXT-COMPACTION.md`：§2.5 增守卫取整量测度与 `policyBudget` 两段；§3 下界改写（1 → `TOKEN_RATIO_MIN`，附实测依据）；§5.2 自愈额度改写。

**验证读数**

- 本批单测 `2026-12-03-overflow-guard-one-measure.test.mjs`：4/4 pass。
- 同一份单测在**旧码**下 4/4 fail（把三处判据逐字撤回后跑，跑完逐字还原）——失败形态逐条对上：A 判据抛 `context overflow: prompt ~11144 tokens · max_tokens 2048 · window 8192 (limit 6144)`；A 透传同抛；B 读出 `'1.000' !== '0.839'`；D 第二回合抛同名 typed 错误。
- 回归同轮跑：`node --test <批单测> test/integration/context-overflow-guard.test.mjs test/integration/context-percent-calibrated.test.mjs` ⇒ `tests 15 / pass 15 / fail 0`（含 11-1…11-9 与 16-1）。

**与 §2 的偏差**

- §2 把守卫预算的改动写成「模型窗口 → 有效窗口」。核对 `window-policy.mjs` 的 `budgetOf` 后确认：它自身也按 `contextCapTokens` 封顶，两个出口在 `window ∥ limit ∥ threshold` 上今天恒同值。故这一处是「读对那个出口」的单源对齐，无值变化——行为差异只来自 `measuredPrompt`（§2 的该句已就地收正）。
- 需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` §3 未改：该条只写「不得低于当前安全下界」，不写数值，与本次设计档改写不冲突（依据 = 该档原文）。

**上抛项（未做）**

- 集成面常驻回归（RTM 11-10 一类）未加——集成测什么按纪律由用户提出，见 §2「上抛项」。

**未覆盖的核实面**

- 真机上「那条会话重建后不再假越窗」未在本批跑过（本批只跑本机假端点）；用户手上的下一次真机复现是它的验收面。

**评审响应（轮次 1 = 🔴1 · 🟡3 · 🔵1；VERDICT: changes-required）**

| # | 处置 | 落点 |
|---|---|---|
| 1 🔴 | 已改：`callTurn` 那两行注释收正为每回合口径（「额度 = **每回合一次**——环头（本档 §5.2）复位」／「同一回合内第二次独立越窗不再自愈」）；代码语义不动 | `thincoder-core/agent/turn-loop.mjs` |
| 2 🟡 | 已改：`restoreTokenSample` 调用点注释由「下界 1」改为「比值下界取 `token-window.mjs` 的 `TOKEN_RATIO_MIN`——不在这里写死数值」 | `thincoder-core/session-lifecycle.mjs` |
| 3 🟡 | 已改：需求档 §2 与 §10 各补额度口径「按回合计，每回合各自一次」（D 的依据 = 用户裁定，记在设计档 §5.2） | `docs/core/requirements/CONTEXT-COMPACTION.md` |
| 4 🟡 | 未改（按纪律）：集成面常驻回归须由用户按业务规划提出，本批不自行加——仍挂 §2「上抛项」，收口时报给用户定 | — |
| 5 🔵 | 已改：`contextOverflowError` 增 `basis` 参数，报文首词按 `basis` 取 `measured` ∥ `estimated`（词表与 stats 面同两条）；两处调用点各传自己的口径（`assertPromptFits` 按被判的那个数传，`run-stages.mjs` 传 `usage.basis`） | `thincoder-core/provider/errors.mjs` · `thincoder-core/agent/run-stages.mjs` |

修复后回归：`node --test <批单测> test/integration/context-overflow-guard.test.mjs test/integration/context-percent-calibrated.test.mjs test/integration/context-window-derivation.test.mjs test/integration/compaction-work-state-block.test.mjs` ⇒ `tests 20 / pass 20 / fail 0`。

**评审轮次 2 核验（VERDICT: pass）**

轮次 1 的 🔴1 · 🟡2 · 🟡3 · 🔵5 逐条核过 = Fixed；🟡4 按评审对象声明排除（留给用户定）。新增一条可选 🔵6（我方引入的指代瑕疵）：`callTurn` 注释写「本档 §5.2」而全仓仅此一处这样写——已收正为「CONTEXT-COMPACTION.md §5.2」，与同档环头同形。另把「越窗报文首词带口径词」这条同步进设计档 §2.5（原来只有 stats 面写着两条口径词）。

## §6 验证与收口（父代理）

**收口核查（逐条对 §1 判据）**

- A：本批单测 4/4 pass；旧码（逐字撤回三处判据后跑，跑完逐字还原）4/4 fail，失败形态逐条对上 ⇒ 判据有鉴别力。回归 `test/integration/context-overflow-guard.test.mjs`（11-1…11-9）∥ `context-percent-calibrated.test.mjs`（16-1）∥ `context-window-derivation.test.mjs` ∥ `compaction-work-state-block.test.mjs` 全过——同轮 `tests 20 / pass 20 / fail 0`。
- B：批内单测断言 `sampleRatio` 取样本比 0.839（旧码读出 `1.000`）。
- D：批内单测断言回合请求状态序列 `[400,200,400,200]`（旧码第二个 400 直接抛出）。
- 文档：`doc_check(mode:"gate")` = PASS；设计档 §2.5 ∥ §3 ∥ §5.2 与需求档 §2 ∥ §10 已与代码同口径；改动源档 `lint` = Syntax OK。
- 独立评审：轮次 1 `VERDICT: changes-required`（🔴1 ∥ 🟡3 ∥ 🔵1）→ 逐条处置 → 轮次 2 `VERDICT: pass`（🔴0 ∥ 🟡0 ∥ 🔵2，其中新增的 🔵6 已收正）。

**未做 / 未覆盖（如实）**

- 无常驻集成回归面（用户裁定不加，见 §4）。
- 真机复现（那条会话重建后不再假越窗）未跑——验收落在用户手上的下一次真机会话。
- 本批单测文件已按纪律删除（跟批档走、用完即删）。

**收口**：台账 #130 结为已核销；批档冻结。
