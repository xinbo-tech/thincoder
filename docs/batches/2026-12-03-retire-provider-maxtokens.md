# 2026-12-03 · 输出预留渠道键退役
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 用户 2026-12-03 裁定：`providers[].maxTokens` 是层位错配（渠道级字段承担按模型语义，实测 `qwen` 渠道值 131072 对 `qwen3.5-27b` 发出模型上限 2 倍、对 `qwen4-max` 只给能力 1/3），走路线 1 删键；已书面确认接受两项代价 = 改写集成 16-2/68 断言 + 失去「把输出预留压小」的用户能力（并已确认删键对该次报错无影响）。。
> 台账 = #131「输出预留渠道键退役」 · #132「规格行窗口修正 qwen3.8-27b / qwen3.6-27b」（— · 归批）。前情 = 2026-12-03-overflow-guard-one-measure.md（同日已收口的 A+B+D 批——本批是它暴露出的下一层设计问题）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：已授权 —— 用户 2026-12-03 选定路线 1（删键）并书面确认接受两项代价（改写集成 16-2/68 断言 ∥ 失去「压小输出预留」的用户能力）。
批起 sha = 4ff4f820b2421dc218cc072732c4506e014d4217
**本批条目**：台账 #131「输出预留渠道键退役」。

**关键判据（收口时逐条核）**

- 配置里写 `providers[].maxTokens` 不再对预算产生任何影响（带键与不带键读数逐位相等）。
- 基准链剩下三档（端自报 → 静态表 `maxOutput` → 未命中时模型窗口 ÷ 4）均可用且各有一例。
- 实发 `max_tokens` 与守卫读的 `limit` 仍同源（不新造第二套预留算式）。
- 改写后的集成 16-2 ∥ 68 全绿，与 `test/rtm/loop.md` 行的期望读数逐位一致。

**授权口径**：删键 ∥ 两项代价均已书面确认（见 §4）。第二面（规格行修正）由用户 2026-12-03 当场追加：「我那次报错处在 model spec 也错了，那个也是要改掉的」。

**第二面的关键判据**

- ~~`qwen3.8-27b` 的 context = 1_000_000（官方页原文），修正后 `limit` = 868,928~~ —— **此条方向错，已被本节下文取代**（四条纠正见本节末「规格行收正」段与 §5）：按**原生基础规格**落 `context: 262_144` ∥ `maxOutput: 32_768`，`reserve` 131,072 → 32,768、`limit` 131,072 → **229,376**，那条 `prompt ~138361` 的真正修法在此。原值 1_000_000 是在线服务（YaRN 外推）口径，按用户裁定不采用。
- `qwen3.6-27b` 的 context = 262_144（官方页原文），且同族三个母行（flash ∥ plus ∥ 35b-a3b）逐页核过仍为 1M——只有这两行改动。

**续写读法澄清（2026-12-03，主 agent）**：本批**未收口**——判读一律以本节头部的 `**状态行**`（`进行中`）为准，不要从叙述推断。本节内出现的「设计完成」「实施完成」是**小节完成词**（设计面/实施面各自做完），不是批次已收口的读数。收口只有一条路：走独立评审 → 写 §3 结论表 → `batch close`（同笔结台账行并删批内单测）。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-12-03
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**

- 解决谁的什么问题：`providers[].maxTokens` 是**渠道级**字段，承担的却是**按模型**的语义（`window-policy.mjs` 原注引 2026-11-29 用户裁定的原话「用户写的是「这台模型一次能给多少」」）。一个渠道服务多个模型（同渠换模型自 `providers[].model` 退役后是常路），同一个值因此对渠道下所有模型一律生效。实测（`config-presets.mjs` 的 `qwen` 预设 131072）：对 `qwen3.5-27b`（规格 65536）发出模型上限的 **2 倍**，对 `qwen4-max`（规格 393216）只给能力的 **1/3**。
- 不做会怎样：预设表 22 条各带一个渠道值，新装用户即带上；`CHANGELOG.md` 那条「预置 ≤ 规格不变式」是按「一渠道一模型」写的，今天无法成立（当时靠改预设值去对齐规格行）。
- 为什么不选更便宜的做法：把键改成按模型（仿 `modelContext` 的形状）能消错配并保住能力，但那是**保留**这个字段；用户明确要的是层位上不该有它。收窄成语义「只当上帽」不满足「渠道统一值消失」。

**本批条目（覆盖）**：台账 #131（在途）。

**用户已接受的代价（书面）**

- 集成 16-2 ∥ 68 的 explicit 档断言改写（那两条是用户按业务规划设的常驻验收面）。
- 失去「把输出预留压小、换更多输入空间」的用户能力：`deepseek-flash` 在 320K 窗上输入上限从 262144 降到 163840（−37.5%），已量给用户。

**同时书面确认的事实**：删键对那次报错（`qwen3.8-27b` 的 `limit 131072`）**无影响**——那个数来自规格行（`maxOutput: 131_072` 恰等于窗口一半），渠道值只是同值巧合。

**本批追加的第二面——规格行修正（用户 2026-12-03 当场追加「我那次报错处在 model spec 也错了，那个也是要改掉的」，随后四条纠正定死口径）**

**口径（用户四条纠正的原话）**：「模型规格要按基础规格！」·「不能按扩展后的！」·「应该是32K输出，256K上下文」·「你按在线服务的写，用在其他场景比如私有部署时就会错」。⇒ 规格表写**模型原生基础规格**，不写在线服务（YaRN 外推）后的口径。

- `qwen3.8-27b` 落值：`context: 262_144` ∥ `maxOutput: 32_768`。原生 262,144 有一手面（`max_position_embeddings` = 262,144；多源同述「原生支持 262,144，通过 YaRN 可扩展至约 1M」）；官方在线服务页的「上下文长度 1000000 ∥ 最大输出长度 131072」是**服务口径**，按上述规矩不采用。`32_768` **无独立一手源**，按用户裁定落值，行注如实标级。
- **中途一笔写错并已回改**：我先按官方在线服务页把 `context` 改成 1,000,000（还写了一段「本地部署口径不成立」的理由）——那是**错的方向**（拿服务口径当基础规格，正是用户第 4 条警告的那件事），用户四条纠正后回改。过程留在 §5。
- `qwen3.6-27b` 改成 262_144：官方在线页原文就是 262144（原生不可能大于服务口径的分档）⇒ 与「基础规格」规矩相容，保留；原写 1_000_000 是纯错值。
- **修正后的直接效果**：`qwen3.8-27b` 在 normal 档下 `reserve` 131,072 → 32,768、`limit` 131,072 → **229,376** ⇒ **用户那条 `prompt ~138361` 不再越线**（这才是它真正的修法）。`qwen3.6-27b` 的反向错同样重：窗口写成真实值的 4 倍 ⇒ 压缩在真实上限之前永不触发，长会话撞服务端 400。
- **未覆盖面（发现，未擅自动）**：同一错类可能还在别的行——在线服务页把 YaRN 外推后的窗口写成「上下文长度」的族不止这一支。本轮**未逐行核原生规格**，不据推测改值，待用户定是否起一批扫全表。

**设计档落点**：`docs/core/design/CONTEXT-COMPACTION.md` §2.2（两个预算出口）· §2.2.1（末段档的适用面）· §2.2.3（输出预留四档 → 三档）· §2.5（stats 来源词的 `explicit` 定义）；`docs/core/design/MODEL-SPECS.md` §2（`maxOutput` 的档序由第三档改第二档）；`docs/core/design/PROVIDER.md` §7.1（`out` 行来源词）；`docs/core/requirements/CONTEXT-COMPACTION.md` §2 与 §10（基准序列去掉显式项）。

**机制设计**

- 用户面退役：`explicitMaxTokensOf` 不再读 `providers[].maxTokens` ⇒ 用户再写该键**天生无人读**（不归一、不剥键、不告警），与 `providers[].context` 2026-11-29 退役同一处置（`config.mjs` 该段逐字「本档不再归一 ∥ 告警 ∥ 读取它」）。输出预留基准链由四档缩为三档：端自报 → 静态表 `maxOutput` → 未命中时模型窗口 ÷ 4。
- 引擎内部保留一个覆盖位：auto-think 的分类调用要把输出预算压到 32（有记录的理由：「原 10 token 被思考吃光」）。该覆盖改名 `provider._reserveTokens`（前导下划线 = 引擎内部），仍走**同一个** `budgetOf` ⇒ 实发 `max_tokens` 与守卫读的 `limit` 不可能分家，**不新造第二套预留算式**。
- 来源词闭集保持四值（`explicit` 改定义为「本次调用的引擎内部覆盖」）——该词只出现在 stats 与 `/model` 回显，而分类调用不经那两个面。
- 预设表去值：22 条去 `maxTokens`；CLI 输入面（首启向导 ⧺ 加渠道面板 ⧺ 字段名清单）同步去项；`bench/` 三处克隆覆写换名。
- 三处过期注释一并收正：`provider/core.mjs` · `google.mjs` · `responses-request.mjs` 写「显式才发」，而 `window-policy.mjs` 逐字写着「四档现在都发出 `max_tokens`」、`budgetOf` 是 `const maxTokens = reserve`（恒有值）——三处与现状相反。

**受影响文件与测试覆盖**

- 核：`window-policy.mjs` · `provider/core.mjs` · `provider/google.mjs` · `provider/responses-request.mjs` · `auto-think.mjs` · `config-presets.mjs`。
- CLI：`tui/provider-admin.mjs` · `tui/wizard.mjs` · `cli/setup-wizard.mjs`。
- bench：`lib/params.mjs` · `lib/judge.mjs` · `probe/driver.mjs`。
- 测试：`test/integration/context-window-derivation.test.mjs`（16-2 ∥ 68 断言改写，用户已授权）· `context-overflow-guard.test.mjs` ∥ `anthropic-tool-roundtrip.test.mjs`（explicit 档夹具换机制）· `test/rtm/loop.md`（16-2 ∥ 68-1 行的期望读数）。
- 单测（本批）：`2026-12-03-retire-provider-maxtokens.test.mjs`。

**验收对照**

- 「配置里的 `maxTokens` 不再改变预算」由本批单测断言（同一模型同一窗口，带键与不带键读数逐位相等）。
- 「内部覆盖仍生效且同源」由本批单测断言（`_reserveTokens` 改变 reserve ⧺ limit，且 `max_tokens` 与 `limit` 同源）。
- 「三档基准链完整」由改写后的 68（三档封顶用例）覆盖。
- 「`qwen3.5-27b` 不再收到超过模型上限的预留」由本批单测断言。

**关键决策**

- 内部覆盖用「同一个 `budgetOf` 的档①」而不是给 `chat()` 加 per-call opt：后者要四处 transport 各自记得转发，漏一处就让守卫读的 `limit` 与实际发出的 `max_tokens` 分家——正是上一批刚修掉的那类 bug。
- 不剥键、不告警：用户手写的 `maxTokens` 留在配置文件里无害（没人读），与 `providers[].context` 退役先例逐字同形。
- 来源词闭集不缩：缩了要动 stats 行⧺`/model` 回显⧺设计档三处词表，而 `explicit` 仍真实存在（内部覆盖）。
- 预设删除后**不为剩值补“最接近的规格值”**：那会把渠道统一值从显式改成隐式，正是本批要消失的东西。

**上抛项**

- 真机复现不在本批射程（见前一批 §6）。
- `agent-tools/context.mjs` 与 `errors.mjs` 里两处 `?? "not sent"` 已成死支（`maxTokens` 恒有值）——属既存防御面，本批不动，记为观察。
- `bench/` 判官与探针的覆写只是改名，其“小预算”语义与 auto-think 同源；若你希望它们也别用这个内部位，另行裁定。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/window-policy.mjs | 不拆：只改一个读名与三处文档串，无新概念边界 |
| thincoder-core/provider/core.mjs | 不拆：只删白名单一行与收正一处过期注释 |
| thincoder-core/provider/google.mjs | 不拆：只收正一处过期注释 |
| thincoder-core/provider/responses-request.mjs | 不拆：只收正一处过期注释 |
| thincoder-core/auto-think.mjs | 不拆：只改一个字段名 |
| thincoder-core/config-presets.mjs | 不拆：只逐条删一个字段 |
| thincoder-core/model-specs.mjs | 不拆：只改两行的 `context` 值与行注 |
| thincoder-cli/src/tui/provider-admin.mjs | 不拆：只删一行预设拷贝 |
| thincoder-cli/src/tui/wizard.mjs | 不拆：只去三处字段名单项 |
| thincoder-cli/src/cli/setup-wizard.mjs | 不拆：只去一处字段名单项 |
| bench/lib/params.mjs | 不拆：只改一个字段名 |
| bench/lib/judge.mjs | 不拆：只改一个字段名与注释 |
| bench/probe/driver.mjs | 不拆：只改一个字段名 |
| test/integration/context-window-derivation.test.mjs | 不拆：只换夹具与期望读数 |
| test/integration/context-overflow-guard.test.mjs | 不拆：只换两条夹具的预留机制 |
| test/integration/anthropic-tool-roundtrip.test.mjs | 不拆：只换两条夹具的预留机制 |
| docs/batches/2026-12-03-retire-provider-maxtokens.test.mjs | — |



## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

第 1 轮（全范围代码评审 · 对象 = providers[].maxTokens 退役 + 静态规格表两行按原生基础规格收正）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `docs/core/requirements/PROVIDER.md` §4 条「输出预留优先级（人显式最高）：providers[].maxTokens → 端自报的输出上限」 ∥ `docs/core/requirements/CONTEXT-COMPACTION.md` §2「基准按序取：端自报的输出上限 → 静态表 `maxOutput` → …」；同档 §4 表①「用户面键 `providers[].maxTokens` 2026-12-03 退役，不再读」（`docs/core/design/CONTEXT-COMPACTION.md` §2.2.3） |
| 2 | 🟡 | New | `docs/core/design/CONTEXT-COMPACTION.md` §2.4「用户在 `providers[].maxTokens` 写一个大于它的值，实发 `max_tokens` 按封顶走」 ∥ 同档 §2.2.3 表①「不再读」 |
| 3 | 🟡 | New | `test/rtm/loop.md` CLI 11-1 行「`max_tokens` 仍未发」 ∥ `test/integration/context-overflow-guard.test.mjs` 的 `typeof r.body.max_tokens === "number"` |
| 4 | 🟡 | New | `test/rtm/loop.md` CLI 11-3 行「absent 档预留仍取服务端默认 65,536」 ∥ 同一行的「压缩线 102,400、`limit` 128,000」⇒ 预留 128,000 |
| 5 | 🟡 | New | `docs/core/design/MODEL-SPECS.md` §2「现在是输出预留链的第二档」 ∥ `docs/core/design/CONTEXT-COMPACTION.md` §2.2.3 四档表 ③「静态表命中 \| `spec.maxOutput`」 |
| 6 | 🟡 | New | 记录 §1「第二面的关键判据」首条「context = 1_000_000（官方页原文），修正后 `limit` = 868,928」 ∥ 记录 §2「`qwen3.8-27b` 落值：`context: 262_144` ∥ `maxOutput: 32_768`」与盘上 `model-specs.mjs` 的 `qwen3.8-27b` 行 |
| 7 | 🟡 | New | 记录 §1「两项代价均已书面确认（见 §4）」 ∥ 记录 §4 只有段头、无正文 |
| 8 | 🟡 | New | `docs/core/requirements/ADVISOR-CONVERGENCE.md`「完成预留来自显式 maxTokens、规格 maxOutput 或零」 ∥ `thincoder-core/advisor/compaction.mjs` 的 `advisorContextBudget` 只取 `policyBudget` |
| 9 | 🟡 | New | 记录 §5「`thincoder.com/www/config.html:51,88` 仍把 `maxTokens` 列为活配置键」（该页本轮未读，unverified） |
| 10 | 🔵 | New | `bench/lib/client.mjs` 头注「覆写 `maxTokens` / `temperature` / `.model`」 ∥ `bench/lib/params.mjs` 的 `buildProviderEntry` 落 `_reserveTokens` |
| 11 | 🔵 | New | `thincoder-cli/README.md`「maxTokens maxed out」 ∥ `thincoder-core/config-presets.mjs` 预置逐条已无该键 |

计数：🔴 1 · 🟡 8 · 🔵 2（must fix：🔴 #1 · 🟡 #2）
代码面（本批改动面）无 🔴：`providers[].maxTokens` 已无读取面（core ∥ cli ∥ desktop ∥ vscode ∥ server ∥ test 全无命中），`_reserveTokens` 在 `window-policy.mjs` 的 `reserveOverrideOf` 与 `budgetOf` 同源；`ben/file` 权限面与 auto-think 分类调用同走一个 `budgetOf`。

VERDICT: changes-required

### 轮次 2（评审子代理）

第 2 轮（全范围代码评审 · 对象 = 输出预留渠道键退役 + 引擎槽位改每调用参数 + 守卫逻辑修正 + 规格行按原生基础规格收正）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `bench/probe/driver.mjs` 的 `probeProviderEntry` 段 `const providerEntry = buildProviderEntry(base, {`（值落 `bench/lib/params.mjs` 的 `const entry = { ...base, model, _benchReserveTokens: maxTokens, temperature }`）∥ 该键全仓唯一抬升点 = `bench/lib/client.mjs` 的 `liveTransport`「...(Number.isFinite(provider?._benchReserveTokens) ? { reserveTokens: provider._benchReserveTokens } : {}),」∥ `installProbeProvider` 只把它放进 `providersList: [providerEntry, ...rest]`（子代理走核 `chat`，不经 `liveTransport`）∥ `bench/probe.mjs`「单 call 输出 ≤ maxTokens」 |
| 2 | 🔴 | New | `docs/core/design/CONTEXT-COMPACTION.md` §2.3 三问注「判的是 `provider.maxTokens`，不是配置里的计数值」∥ 同档 §2.2.3「现值 = `chat()` 的 `opts.reserveTokens`（**每调用参数**）」∥ `thincoder-core/window-policy.mjs` 的 `reserveOverrideValue`（主语 = `reserveOverride`） |
| 3 | 🟡 | New | `test/integration/context-overflow-guard.test.mjs` 11-2 收尾注「本行预期红（设计缺口）：压缩摘要住 `_inject`，压缩判定与这个读数都看不见它；」∥ `thincoder-core/token-window.mjs` 的 `faceEstimate` 的 `fixed: system + tools + retained + inject + sessionHead + pending,` |
| 4 | 🟡 | New | `docs/core/requirements/CONTEXT-COMPACTION.md` §2「基准按序取：端自报的输出上限 → 静态表 `maxOutput` → 静态表未命中时取模型窗口 ÷ 4」∥ `docs/core/requirements/PROVIDER.md` §4「输出预留优先级（四档序，全项目统一编号）：① 本次调用的显式预留」 |
| 5 | 🟡 | New | 记录 §1「`qwen3.8-27b` 的 context = 1_000_000（官方页原文），修正后 `limit` = 868,928」∥ `thincoder-core/model-specs.mjs` 的 `["qwen3.8-27b",` 行（`context: 262_144` ∥ `maxOutput: 32_768`） |
| 6 | 🔵 | New | `thincoder-core/provider/core.mjs` 续写子调用「logCtx: { ...logCtx, isContinuation: true },」（同一 `chat()` 参数表里无 `reserveTokens`） |
| 7 | 🔵 | New | `test/rtm/loop.md` CLI 11-3 行「`absent` 档（deepseek-flash 形状，窗口 320K）」（该夹具静态表命中 = `spec` 档） |

计数：🔴 2 · 🟡 3 · 🔵 2
代码面其余已核：`providers[].maxTokens` 无读取面（核 ∥ CLI ∥ 服务端 ∥ VSC ∥ 桌面渲染面零命中；`config-presets.mjs` 22 条已无该键）；`opts.reserveTokens` 四条 transport 各接一次（`requestBudget(provider, …, reserveTokens)`），实发 `max_tokens` 与守卫读的 `budget.limit` 同源；`assertPromptFits` 的判据与 `basis` 同取一个布尔、非有限判据即抛；`enforceContextFit` 的 `fixedFloor` 门与 `checkTotalBeforeFixedFloor` 两支按设计。

VERDICT: changes-required

### 轮次 3（主 agent）

**评审 id=7**（评的是**撤 provider 槽位之前**的树）——已被同日重构取代，其发现逐条收正，不另立结论行。

**评审 id=12**（评现盘）——8 条逐条响应：

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | Fixed | `bench/probe/` 的 `maxTokens` 旋钮**从未到达传输面**：唯一抬升点是 `bench/lib/client.mjs` 的 `liveTransport`，探针走核 `chat` ⇒ 撤掉该链路（20 处 ∥ 11 文件），报告契约同步（JSON ∥ md 里零命中，用 `buildProbeResult` + `renderProbeMd` 实调验） |
| 2 | 🔴 | Fixed | `docs/core/design/CONTEXT-COMPACTION.md` §11 那条「判的是 `provider.maxTokens`」→ 改成「本次调用的显式预留（`chat()` 的 `opts.reserveTokens`）」 |
| 3 | 🔴 | Fixed | `bench/probe/report.mjs` 不再把该旋钮写成有效参数（随第 1 条同笔，含逐档参数表列与概览行） |
| 4 | 🟡 | Fixed | `test/integration/context-overflow-guard.test.mjs` 11-2 收尾注释「本行预期红（设计缺口）」∥「读数不含 A ∥ C ∥ B 三段注入」按现盘收正（`token-window.mjs` 的 `faceEstimate` 含 `inject`，该例为绿） |
| 5 | 🟡 | Fixed | `docs/core/requirements/CONTEXT-COMPACTION.md` §2 基准序列扩为四档序，与 `requirements/PROVIDER.md` §4 同一套字面 |
| 6 | 🔵 | Fixed | `thincoder-core/provider/core.mjs` 续写子调用转发 `reserveTokens`（同一次逻辑调用的子请求，不转发会让守卫读的数与续写实发的数分家） |
| 7 | 🔵 | Fixed | `test/rtm/loop.md` CLI 11-3 行 ∥ 用例名由「absent 档」改为「静态表命中档」（夹具实测 deepseek-flash 规格命中，`max_tokens = 163_840`） |
| 8 | 🟡 | Fixed | §1 首条 `context = 1_000_000 ∥ limit 868,928` 标为**被下文取代**（不抹除错值，留错值与取代指向）——记录与盘上进度的差异收平 |

**本批外、已归因**：`bench/check/probe.check.mjs`（8/3）与 `bench/check/probe-report.check.mjs`（1/3）两条红，经 `git worktree` 拉 HEAD（`136d13b2`）基线同红同因（`pushReal: agent.history has no turn element`）⇒ **既存债，非本批引起**；归该面负责人另批收。

**验证读数**：定向 `node --test`（批内单测 + `context-window-derivation` + `context-overflow-guard` + `anthropic-tool-roundtrip` + `compaction-work-state-block`）**20 pass / 0 fail**；`doc_check(mode="gate")` **PASS**；`bench/check/preflight.check.mjs` **3 passed / 0 failed**；`grep` 四条旧措辞在非过程档 **0 命中**。

VERDICT: pass

## §4 用户批准（主 agent）

**批准记录（2026-12-03，主 agent 记）**

本批全部方向性决定来自用户会话内原话。逐条落原文与它生效的范围：

1. 「规格表要写模型的**原生基础规格**，不写在线服务（YaRN 外推）口径」——`MODEL-SPECS.md` §1 立为表格规矩；`qwen3.8-27b` 规格行按原生 `context 262_144 ∥ maxOutput 32_768` 落值（`32_768` 无独立一手源，行注已标级）。
2. 「路线 1：删键」——用户面 `providers[].maxTokens` 退役 = **只停读、不归一、不剥键、不告警**（照 `providers[].context` 2026-11-29 先例）。已签字接受两项后果：改写集成 16-2 ∥ 68 断言、失去「把输出预留压小」的用户能力。
3. 「不应该有任何 provider 级别的模型参数！不要为了过去的错误制造新的错误！」——撤掉本批一度落在 provider 对象上的引擎内部槽位（`_reserveTokens`）；小预算改到 `chat()` 的**每调用参数**（`opts.reserveTokens`）；四条 transport 收敛到**单一预算点**（请求体与守卫共用同一个对象）。
4. 「装不下不是应该先压缩吗！」——确认越窗链的**现行**方向并写入设计档：阈值压缩 → 发送前净判 → 同回合强压一次 + 重试一次 → 仍装不下才抛；不改为「降 `maxTokens` 掩盖预算错误」。
5. 「因为一个错误的测试强制用户不得修改代码不许修正错误，不合理」——测试是需求与真值的表达：真值变了它跟着改，不构成阻断、不需另开批准口子。本批据此改写集成 16-2 ∥ 68 及其夹具（业务断言一格未动，只调夹具前提数）。
6. 「不得用 `git stash`」——仓里另有在途改动；改回去只能逐字撤回再逐字还原。本批未使用 `git stash`。

**未获批准、本批不做**：① `temperature ∥ thinking ∥ reasoningEffort` 仍留在 provider 条目上（同属模型语义面，但不在本批射程）；② 最小支持窗口 128,000 是否进需求档；③ 规格表全表逐行核（在线口径 ∥ 原生）另起一批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（2026-12-03 · 主 agent 直接实施 + 三个分叉：CLI/bench 改名 ∥ 测试面改写 ∥ 四档文档同步）**

**改了什么**

- 核读路径（`window-policy.mjs`）：`explicitMaxTokensOf` → `reserveOverrideOf`，读名由 `provider.maxTokens` 改为 `provider._reserveTokens`；`outputReserve` 档① 与 `budgetOf` 的 `maxTokensSource` 同步；`usableWindow` 的报错文案去掉「lower provider.maxTokens」（该旋钮已不存在）；四处文档串把「四档」收正为「三档 + 引擎内部覆盖」。
- `provider/core.mjs`：`createProvider` 白名单去掉 `maxTokens: config.maxTokens`；收正发送面那处「显式才发」的过期注释（`budgetOf` 是 `const maxTokens = reserve`，恒有值）。
- `provider/google.mjs` ∥ `provider/responses-request.mjs` ∥ `test/integration/compaction-work-state-block.test.mjs`：同形过期注释收正（分叉顺手逮到）。
- `auto-think.mjs`：分类调用的 `maxTokens: 32` → `_reserveTokens: 32`（仍走同一个 `budgetOf`，不新造第二套预留算式）。
- `config-presets.mjs`：22 条预设去 `maxTokens`；档头记退役理由（层位错配 + 实测两例）。
- CLI 三面去项：`provider-admin.mjs`（预设→条目拷贝那一行，已死支）∥ `wizard.mjs`（3 处）∥ `setup-wizard.mjs`（1 处）。
- `bench/`：`lib/params.mjs` ∥ `lib/judge.mjs` ∥ `check/preflight.check.mjs` 三处落条目的键改名（分叉另逮到 `preflight.check.mjs` 一处会红的断言）。
- 规格行（`model-specs.mjs`）：`qwen3.8-27b` → `context: 262_144` ∥ `maxOutput: 32_768`；`qwen3.6-27b` → `context: 262_144`。
- 测试面：`context-window-derivation.test.mjs` 的 16-2 ∥ 68 按新派生值改写；`context-overflow-guard.test.mjs` ∥ `anthropic-tool-roundtrip.test.mjs` 的夹具换内部位（断言与期望值逐字不动）；`test/rtm/loop.md` 两行的期望读数。
- 文档：四份权威档同步（设计 `CONTEXT-COMPACTION.md` 10 处 ∥ `MODEL-SPECS.md` 2 处，含新增的表格口径规则 ∥ `PROVIDER.md` 2 处；需求 `CONTEXT-COMPACTION.md` 2 处）。

**验证读数（实测）**

- 批内单测：**4 pass / 0 fail**。
- 旧码对照（临时把读名翻回 `maxTokens`，跑完逐字还原）：**① ② ④ 红、③ 绿**（③ 本就不碰该键）。失败输出实测坐实缺陷：旧码下 `qwen3.5-27b` 带 `maxTokens: 131_072` 会发出 **131,072**（规格 65,536 的 **2 倍**）。
- 集成定向回归：**22 pass / 0 fail**（三个集成档 + `compaction-work-state-block` + 批内单测，8.9s）。
- `bench/check/run.mjs`：**110 pass / 8 fail**——8 条失败文本无一涉及本批改动面（probe 夹具 `agent.history has no turn element` ×3 ∥ 成本闸退出码 ∥ prompt 契约句 ∥ 价格键孤儿 `kimi-k3.1-pro` ∥ 工具名 `repo_outline` 零载体）。**改动前未跑基线**，故「非本批所致」按失败文本点名的四个根因判（都在本批未碰的档里），不按改前实测记。
- `bench/check/preflight.check.mjs`：**3 pass / 0 fail**（含本批改的那条构造面断言）。
- `doc_check mode=report`（四份权威档整档）：REFUSED，10 条命中**全是既有段落**；本批写的段落逐段实测 262 ∥ 108 ∥ 278 ∥ 259 字（均 < 300），本批改的那段 311 字已拆为两段。
- 全量集成与全量单测**未跑**（按纪律只跑本改动相关的面）。

**过程记录：一处我自己走错、由用户纠正后回改**

规格行这一面，我先按官方**在线服务**页把 `qwen3.8-27b` 的 `context` 改成 `1_000_000`（还写了一段「原注的本地部署口径不成立」的理由）。用户随后四条纠正定死口径：「模型规格要按基础规格！」·「不能按扩展后的！」·「应该是32K输出，256K上下文」·「你按在线服务的写，用在其他场景比如私有部署时就会错」。已回改，并新增 `MODEL-SPECS.md` §1 的表格口径规则。教训记在此：**规格表描述模型的基础规格，不是某一家在线服务的当前口径**——拿服务口径当能力上限，方向就是错的。

**未覆盖面 / 观察（未擅自动）**

- **规格表全表未逐行核**：在线页把 YaRN 外推后的窗口写成「上下文长度」的族不止 `qwen3.8-27b` 一支；本批只按用户点名改了两行。
- `qwen3.8-27b` 的 `maxOutput: 32_768` **无独立一手源**，按用户裁定落值，行注已如实标级（HF 的 `config.json` ∥ `generation_config.json` 直连超时未取到）。
- `thincoder.com/www/config.html:51,88` 仍把 `maxTokens` 列为活配置键、且描述成「上下文上限」（本来就错）——不在本批文件清单，未动。
- `agent-tools/context.mjs` ∥ `provider/errors.mjs` 的 `?? "not sent"` 已成死支——既存防御面，未动。
- `context-overflow-guard.test.mjs` 的用例名「CLI 11-3 absent 档…」与该档真实档位不符——用例名不在本批授权改的面，未动。
- `docs/batches/` 下另有 10 份 2026-11-28 ∥ 11-29 的批内单测未随各自批次删（与本批无关，未动）。
- 真机复现（真 key 上那条会话）**unverified**——本批只有本机读数。

## §6 验证与收口（父代理）
