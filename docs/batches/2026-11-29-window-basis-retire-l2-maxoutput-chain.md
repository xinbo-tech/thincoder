# 2026-11-29 · window-basis-retire-l2-maxoutput-chain
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户 2026-11-29 两条裁定（会话内）：① L2 旧键 `providers[].context` 彻底退役、不再在代码中出现，其余窗口取值优先级正确；② maxOutput 补链：`/models` 自报 → `MODEL_SPECS.maxOutput` → 无则取「模型窗口 ÷ 4」（用户答问时明确「用模型窗口，不是有效窗口」）。
> 台账 = #60（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 900ac8ebdd6170f74e891e9a984c5cb2cfe4eaba
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论与裁定

用户先问「压缩基线怎么算」，再追「缺了模型提供的 out 尺寸参数」，最后落到「核准两个基准数据的来源」。核准结论：`window` 有五级来源可人工声明，`maxOutput` 只有静态表一个来源、**无任何人工声明入口**。

### 两条裁定（用户原话）

1. 「L2旧键要测地退役，不要再在代码中出现，其他取值优先级正确。」
2. 「maxOutput要补：先看/models 模型自报，再看 model_specs, 没有就取(window/4)」，并追加「这里是用模型窗口，不是有窗口，后续我们还要在这两个数据的基础上再算其他的数，别着急一下子调整完全部。」

裁定 ② 的 `window` = **模型窗口**（`providerSpec().context`，封顶前），不是有效窗口。实跑两读法差 2–3 倍：tiny 档 1M 模型下，有效窗口/4 = 65,536，模型窗口/4 = 250,000（撞封顶后 104,858）。

### 查证（本会话实读）

- `model-specs.mjs` 的 `providerSpecResolution`：L1 `modelContext[模型]`(K) → L2 `providers[].context`(K) → L3 `/models` 自报(token) → L4 静态表 → L5 `DEFAULT_SPEC`。`source` 闭集五值。
- L2 消费面共六处：`model-specs.mjs` 的 `legacyK` 读取与 `provider-override` 来源名、`config-io.mjs` 的 `resolveProviders` 归一、`config.mjs` 的 `loadConfig` 归一、`window-policy.mjs` 与 `agent-tools/context.mjs` 的注释、`test/integration/context-window-derivation.test.mjs` 的用例。
- `outputReserve` 四档：`explicit` → `reported` → anthropic 面 `spec.maxOutput` → absent 档 `min(spec.maxOutput, 服务端默认)`；三个服务端默认常量 8,192 / 65,536 / 131,072。
- 官方一手依据（`api-docs.deepseek.com` 两页实读）：`CONTEXT LENGTH 1M`、`MAX OUTPUT MAXIMUM: 384K`；`max_tokens` 取值范围 `1 到 384K（393216）`，未设置时 8K / 64K / 128K(effort=max)。

### 已知代价（照做并记录）

- **本机有两个渠道正在用退役键**：`openai.context = 1024`、`testserver.context = 1024`。退役后这两个键静默失效，`openai` 的窗口回落到静态表值。改法是改用 `modelContext: {"<模型名>": 1024}`。
- **absent 档的 `out` 会变大**：非 anthropic 面从前取 `min(384K, 64K) = 64K`，改后取 `spec.maxOutput = 384K`，被 `window − threshold` 封顶到 104,858（tiny、1M 模型）。这是「补上模型 out 尺寸」的直接效果。
- **`maxTokensSource` 的 `absent` 词义变为「模型窗口 / 4」**：闭集四值不变（`explicit ∥ reported ∥ spec ∥ absent`），避免波及上一批刚建立的 §7.1 回显契约与测试。

### 本批不做

压缩线算式、`limit` 派生、`BUDGET_FLOOR_TOKENS` 行为、`INJECT_HEADROOM_*` 死常量、回显行格式——用户明说「别着急一下子调整完全部」，这些留待后续批次。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 任务与设计

### 目标

1. `providers[].context`（L2 旧键）从代码中彻底移除，窗口五级链变为四级：`modelContext` → `/models` 自报 → 静态表 → `DEFAULT_SPEC`。`windowSource` 闭集从五值降为四值。
2. `outputReserve` 改为三档：`explicit` → `/models` 自报 → 静态表 `maxOutput`；静态表未命中该模型时取 **模型窗口 ÷ 4**（`floor`，地板 1）。三个服务端默认输出常量退役。

### 设计要点

- **判「静态表是否命中」用 `providerSpecResolution` 的 `hit`**，不用 `source`：模型未登记但用户在 `modelContext` 里声明了窗口时，`source` 是 `modelContext` 而静态表仍未命中，此时应走窗口/4。
- **`outputReserve` 签名加第三参** `specMatched`（布尔，缺省 `true`）；`budgetOf` 从 `providerSpecResolution` 取 `matched` 透传，`requestBudget` / `policyBudget` 两出口同值。
- **L2 拆除不留兼容读取**：`legacyK` 分支、`legacy-context` 告警、`provider-override` 来源名、`config-io.mjs` 与 `config.mjs` 两处归一全部删除。磁盘上残留的 `context` 键静默忽略（代价已记于 §1）。
- 需求与设计同轮改：需求 `PROVIDER.md` §4 两条优先级链、`CONTEXT-COMPACTION.md` §2 预留条；设计 `PROVIDER.md` §6 五级链、`CONTEXT-COMPACTION.md` §2.1/§2.2/§2.2.1、`MODEL-SPECS.md` §2 字段语义。

### 验收判据

- 单测：四级链各层来源名正确；`providers[].context` 不再影响窗口；静态表未命中且无自报时输出预留 = `floor(模型窗口/4)`；静态表命中时 = `maxOutput`；`explicit` / `reported` 仍最高。
- `grep` 全仓 `provider-override` / `legacyK` / `legacy-context` 零命中（过程档除外）。
- `node --test docs/batches/2026-11-29-window-basis-retire-l2-maxoutput-chain.test.mjs` 全绿。
- `doc_check(mode:"gate")` 两档 PASS。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/model-specs.mjs | 删 L2 分支与 `provider-override` 来源名；`providerSpecResolution` 返回 `matched` |
| thincoder-core/window-policy.mjs | `outputReserve` 三档 + `window/4` 兜底；注释与来源名闭集同步 |
| thincoder-core/config-io.mjs | 删 `providers[].context` 归一与告警集合 |
| thincoder-core/config.mjs | 删 `providers[].context` 归一与告警集合 |
| thincoder-core/agent-tools/context.mjs | 状态行来源名注释同步 |
| thincoder-cli/src/tui/model-picker.mjs | 回显来源词语义注释同步 |
| docs/core/requirements/PROVIDER.md | §4 两条优先级链改写 |
| docs/core/requirements/CONTEXT-COMPACTION.md | §2 第 17 / 23 / 24 条改写 |
| docs/core/design/PROVIDER.md | §6 五级链改四级 |
| docs/core/design/CONTEXT-COMPACTION.md | §2.1 / §2.2 / §2.2.1 改写 |
| docs/core/design/MODEL-SPECS.md | §2 `maxOutput` 字段语义补兜底说明 |
| test/integration/context-window-derivation.test.mjs | L2 用例改为退役断言 |
| docs/batches/2026-11-29-window-basis-retire-l2-maxoutput-chain.test.mjs | 本批单测（收口前删除） |

### 待办清单

1. 代码：`model-specs.mjs` → `window-policy.mjs` → 两处装载归一 → 三处注释。
2. 文档：需求两档 → 设计三档。
3. 单测：四级链 / 输出三档 / 窗口四分之一。
4. 验证：单测、全仓 grep、`doc_check` gate、集成面自检。
5. 评审 → 收口。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | design/CONTEXT-COMPACTION.md §10 验证：「absent 档预留取服务端默认输出并作为 `max_tokens` 发出」——与同档 §2.2.1「旧的服务端默认输出三档…已于同日退役」就同一档写了两套 |
| 2 | 🔴 | New | design/MODEL-SPECS.md §3：「未登记模型上的人工声明（`modelContext` ∥ 旧键 `context`）照用」——design/PROVIDER.md §6 写「旧键 provider.context 已退役…代码里不留读取面」 |
| 3 | 🟡 | New | model-specs.mjs `warnUnknownModel`：「using default spec (256K context, 32K output)」；未命中模型的 `outputReserve` 现取 `max(1, floor(spec.context / 4))` = 65,536，`DEFAULT_SPEC.maxOutput` 已不进这一档 |
| 4 | 🟡 | New | design/MODEL-SPECS.md §3：「未知模型使用 DEFAULT_SPEC（窗口 262,144 · 输出 32,000）」——新链下输出档取 65,536，该句读起来仍是 32,000 |
| 5 | 🟡 | New | window-policy.mjs `budgetOf` 头注：「absent   = `min(spec.maxOutput, server default output)`」与「spec     = anthropic face, which always sends max_tokens」，同档 226 行旁注却写「后者现在等于「模型窗口 ÷ 4」」 |
| 6 | 🟡 | New | window-policy.mjs `outputReserve`：「const staticValue = spec?.maxOutput ?? 0」——未命中模型时 spec 是 DEFAULT_SPEC（32,000），自报 131,072 也会被报成「over 4x the spec value 32000」，而静态表没有该模型的行 |
| 7 | 🟡 | New | model-context.mjs 头注：「L3 `/models` 自报窗口」「乘点唯一在 `model-specs.mjs`（L1 ∥ L2 ×1024，L3 不乘）」「供配置计数值与 `providers[].context` 归一用」——与 `providerSpecResolution` 的四级链（/models 是 L2、只有 L1 乘 1024）及已删的归一不符 |
| 8 | 🟡 | New | model-specs.mjs `formatDeclaredContextK` 头注：「人工声明上下文的展示串，收 K（`modelContext` ∥ 旧键 `context` 的存储单位）」 |
| 9 | 🟡 | New | test/integration/context-window-derivation.test.mjs 头注与步骤②：「用户在 TUI 把 `providers[].context` 从 1024 改成 320」，夹具实际写 `provider.modelContext`；§5 声称「旧键注释一并改」未落 |
| 10 | 🔵 | New | test/integration/tiny-mode.test.mjs：「// provider.context 1000K = 1_024_000」——夹具用 `modelContext: { [MODEL]: 1000 }` |
| 11 | 🟡 | New | 「五级/五层」残留：design/CONTEXT-COMPACTION.md §2.1「五级链见 PROVIDER.md §6.15」· design/MODEL-SPECS.md §1「`PROVIDER.md` 的五级窗口链」· requirements/PROVIDER.md §7「窗口五层」，而 design/PROVIDER.md §11 已写「窗口四层」 |
| 12 | 🟡 | New | 新链的断言（旧键不影响窗口 ∥ 未命中取 `floor(模型窗口/4)` ∥ reported 档优先）只住 §2 机读清单里标「收口前删除」的批次单测；`test/` 下无一处引用 `outputReserve` 或断言该兜底 |
| 13 | 🔵 | New | requirements/CONTEXT-COMPACTION.md §2：「128K 窗的预留按模型窗口四分之一取 32,000」——命中的 128K 模型走的是静态表 `maxOutput`，两条来路同值，句中只写了一条 |
| 14 | 🔵 | New | window-policy.mjs `outputReserve`：「export function outputReserve(provider, spec, specMatched = true)」——缺参即按「静态表命中」取值，与同档 §2.3 缺参即拒的纪律相反 |
VERDICT: changes-required
🔴 2 · 🟡 8 · 🔵 4

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | design/CONTEXT-COMPACTION.md §10「验证常态」：「输出预留四档按序取值（`explicit` → `reported` → `spec.maxOutput` → 模型窗口 ÷ 4）」 |
| 2 | 🔴 | Fixed | design/MODEL-SPECS.md §3「匹配」：「未登记模型上的人工声明（`modelContext`）照用」——旧键已删 |
| 3 | 🟡 | Fixed | model-specs.mjs `warnUnknownModel`：「output falls back to a quarter of the model window」 |
| 4 | 🟡 | Fixed | design/MODEL-SPECS.md §3：「未知模型使用 DEFAULT_SPEC（窗口 262,144），输出按窗口四分之一」 |
| 5 | 🟡 | Fixed | window-policy.mjs `budgetOf` 头注：「absent   = 静态表没有这一行 ⇒ 模型窗口 ÷ 4」 |
| 6 | 🟡 | Fixed | window-policy.mjs `outputReserve`：「const staticValue = specMatched ? (Number(spec?.maxOutput) \|\| 0) : 0」 |
| 7 | 🟡 | Fixed | model-context.mjs 头注：「L2 `/models` 自报窗口（**token**）」·「乘点唯一在 `model-specs.mjs`（L1 ×1024，L2 不乘）」 |
| 8 | 🟡 | Fixed | model-specs.mjs `formatDeclaredContextK` 头注：「（`modelContext` 的存储单位）」 |
| 9 | 🟡 | Fixed | context-window-derivation.test.mjs 头注：「用户在 TUI 把 `modelContext` 从 1024 改成 320」 |
| 10 | 🔵 | Fixed | tiny-mode.test.mjs：「// modelContext 1000K = 1_024_000」 |
| 11 | 🟡 | Fixed | requirements/PROVIDER.md §7「窗口四层」；MODEL-SPECS.md ∥ CONTEXT-COMPACTION.md 内「五级」零命中 |
| 12 | 🟡 | Unfixed | 批档 §2 验收判据：「`providers[].context` 不再影响窗口；静态表未命中且无自报时输出预留 = `floor(模型窗口/4)`」——`test/` 内 `specMatch` ∥ `DEFAULT_SPEC` ∥ `listedOutputTokens` ∥ `四分之一` ∥ `旧键` 全零命中，`docs/batches/*window-basis*.test.mjs` 已不在盘上 |
| 13 | 🔵 | Fixed | requirements/CONTEXT-COMPACTION.md §2：「预留的两条来路——静态表 `maxOutput` 与未命中时的窗口四分之一——都正好是 32,000」 |
| 14 | 🔵 | Fixed | window-policy.mjs `outputReserve`：第三参非布尔即抛；两调用点（`budgetOf` ∥ `model-picker.mjs` `modelEchoText`）均已传满 |
| 15 | 🔴 | New | design/ADVISOR-GUARDS.md §8：「窗口取 providerSpec 与 provider.context 覆盖。outputReserve 取显式 provider.maxTokens、规格 maxOutput 或零。」——与 design/PROVIDER.md §6「代码里不留读取面」、§2.2.3「④ absent = `max(1, floor(模型窗口 ÷ 4))`」同一机制两套写法 |
| 16 | 🔵 | New | thincoder-core/run-stages.mjs ∥ turn-loop.mjs ∥ token-window.mjs 仍把 `providers[].context` 当活旋钮写（例：「把 `providers[].context` 调小」） |

VERDICT: changes-required

计数：16 条 —— Fixed 12 · Unfixed 1（🟡）· New 2（🔴 1 / 🔵 1）；未解决 🔴 1。

### 轮次 3（评审子代理）

| # | Orig# | Severity | Status | Evidence |
|---|-------|----------|--------|-------|
| 1 | 1 | 🔴 | Fixed | design/CONTEXT-COMPACTION.md §10「验证常态」四档链（第 2 轮读数，本轮范围未含该档） |
| 2 | 2 | 🔴 | Fixed | design/MODEL-SPECS.md §3 只留 `modelContext`（同上） |
| 3 | 3 | 🟡 | Fixed | `warnUnknownModel`「output falls back to a quarter of the model window」（同上） |
| 4 | 4 | 🟡 | Fixed | design/MODEL-SPECS.md §3「输出按窗口四分之一」（同上） |
| 5 | 5 | 🟡 | Fixed | `budgetOf` 头注「absent   = 静态表没有这一行 ⇒ 模型窗口 ÷ 4」（同上） |
| 6 | 6 | 🟡 | Fixed | `outputReserve`「const staticValue = specMatched ? … : 0」（同上） |
| 7 | 7 | 🟡 | Fixed | model-context.mjs 头注「L2 `/models` 自报窗口（**token**）」（同上） |
| 8 | 8 | 🟡 | Fixed | `formatDeclaredContextK` 头注「（`modelContext` 的存储单位）」（同上） |
| 9 | 9 | 🟡 | Fixed | context-window-derivation.test.mjs 头注「用户在 TUI 把 `modelContext` 从 1024 改成 320」 |
| 10 | 10 | 🔵 | Fixed | tiny-mode.test.mjs「// modelContext 1000K = 1_024_000」（第 2 轮读数） |
| 11 | 11 | 🟡 | Fixed | requirements/PROVIDER.md §7「窗口四层」（同上） |
| 12 | 12 | 🟡 | Fixed | context-window-derivation.test.mjs §⑥「未登记模型的输出兜底 = 模型窗口 ÷ 4（撞封顶则取封顶）」+「旧键 providers[].context 不再参与解析」——批档 §2「验收判据」两条已在 test/ 落地 |
| 13 | 13 | 🔵 | Fixed | requirements/CONTEXT-COMPACTION.md §2「预留的两条来路」（第 2 轮读数） |
| 14 | 14 | 🔵 | Fixed | `outputReserve`「outputReserve: specMatched is required」第三参非布尔即抛，两调用点传满（window-policy.mjs 本轮复读） |
| 15 | 15 | 🔴 | Fixed | design/ADVISOR-GUARDS.md §8「窗口与输出预留都取自 `requestBudget(provider)`（与主模型同一条四档链…）；窗口的模型级覆盖只认 `modelContext`」——旧「`provider.context` 覆盖 / 规格 maxOutput 或零」写法已删 |
| 16 | 16 | 🔵 | Fixed | run-stages.mjs「把 `modelContext` 调小」· turn-loop.mjs「`modelContext` 调小」· token-window.mjs「The modelContext override (K units) is honored here」；三档 `providers[].context` 零命中 |

VERDICT: pass

计数：Fixed 16 · Accepted 0 · Unfixed 0 · New 0

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

### 代码

- `thincoder-core/model-specs.mjs`：`providerSpecResolution` 删 L2 分支（`legacyK` 读取、`legacy-context` 告警、`provider-override` 来源名），新增返回字段 `matched`（静态表是否命中）；链降为 L1 `modelContext` → L2 `/models` → L3 静态表 → L4 `DEFAULT_SPEC`；`source` 闭集五值降为四值。
- `thincoder-core/window-policy.mjs`：`outputReserve(provider, spec, specMatched)` 由四档改为三档（`explicit` → `reported` → 静态表 `maxOutput`）+ 兜底 `max(1, floor(spec.context / 4))`；三个 `DEFAULT_OUTPUT_*` 常量删除；`budgetOf` 加第五参 `specMatched`，`maxTokensSource` 改为按命中分档；`requestBudget` / `policyBudget` 透传 `resolution.matched`。
- `thincoder-core/config-io.mjs`：删 `providers[].context` 归一与 `warnedContext` 去重集合，import 的 `positiveIntValue` 一并移除。
- `thincoder-core/config.mjs`：删 `providers[].context` 归一块与 `warnedContextProviders`。
- `thincoder-core/agent-tools/context.mjs`：状态行注释的来源名闭集同步（`provider-override` 移除、`max_tokens` 侧补 `reported`）。
- `thincoder-cli/src/tui/model-picker.mjs`：`modelEchoText` 的 `outputReserve` 调用补第三参 `matched`，注释同步。
- `thincoder-core/model-context.mjs`：头注层级名同步。

### 文档

- 需求 `docs/core/requirements/PROVIDER.md` §4：上下文优先级与输出预留优先级两条改写。
- 需求 `docs/core/requirements/CONTEXT-COMPACTION.md` §2：有效窗口覆盖句、压缩线上方空间条、输出预留条三条改写。
- 设计 `docs/core/design/PROVIDER.md` §6（五层 → 四层）、§6 输出上限段、§11 验证口径。
- 设计 `docs/core/design/CONTEXT-COMPACTION.md` §2.1 覆盖句、§2.2 算式块、§2.2.1 整节重写、§2.2.3 四档表、§2.4 已知边界、§2.2 的三处举例（128K / 272K 窗）。
- 设计 `docs/core/design/MODEL-SPECS.md` §2：`maxOutput` 补「能力上限 + 第三档 + 未命中取窗口四分之一」的语义。

### 验收资产迁移（本批行为变更的直接后果）

六处集成夹具原先用旧键 `providers[].context` 声明窗口，退役后会静默退化到 `DEFAULT_SPEC` 256K —— 全部改为 `modelContext: { [MODEL]: 1000 }`：`tiny-mode` · `doc-injection-authority-slots` · `knowledge-search-bounded` · `session-head-block` · `tool-description-tiers`（另 `context-window-derivation` 内的旧键注释一并改）。

三处用例的期望值随新四档更新：`context-window-derivation` 的 16-2 与 68（absent 档改按 `maxOutput` 取量后 limit 收窄，夹具改用 explicit 65,536 保住原业务场景）；`context-overflow-guard` 的 11-1/11-2/11-3/11-5（limit 262,144 → 196,608、`max_tokens` 65,536 → 131,072）与 11-7（加 explicit 65,536，否则固定开销 340,549 装不进封顶后的 limit）。

### 读数

- 单测 `docs/batches/2026-11-29-window-basis-retire-l2-maxoutput-chain.test.mjs`：**8 pass / 0 fail**。
- 相关集成三档（`context-overflow-guard` · `context-window-derivation` · `tiny-mode`）：**20 pass / 0 fail**。
- 全量 `node test/run.mjs`：**279 tests / 275 pass / 4 fail**。四条失败均属其它在途批次，不由本批引入：`session:flags` invalid-patch、`grep` 的 `includeProcessDocs` 参数面、`CLI 31-1` 四面「不可作依据」前缀、`CLI 50-5` 写门参数面。
- `doc_check(mode:"gate")` 五档：**PASS**。
- 全仓 `grep`（排除过程档）：`provider-override` / `legacy-context` / `legacyK` / `DEFAULT_OUTPUT_*` **零命中**。

### 行为变更（用户可见）

- 静态表命中的模型：absent 档 `out` 从「服务端默认」变为 `spec.maxOutput`，撞 `window − threshold` 封顶。tiny 1M 模型：64K → 102K。
- 静态表未命中的模型：`out` = 模型窗口 ÷ 4（不再固定 32K）→ 再由封顶限制。
- `providers[].context` 彻底失效；本机 `openai` / `testserver` 两条声明转为死键（§1 已记代价）。

### 本批不做

压缩线算式、`limit` 派生、`BUDGET_FLOOR_TOKENS` 边界、`INJECT_HEADROOM_*` 死常量、回显行格式。

### 评审三轮

- **第 1 轮（🔴2 · 🟡8 · 🔵4）**：全部指向「同一机制两套说法」——文档 §10 验证句、`MODEL-SPECS` §3 两条、`budgetOf` 头注、`model-context` 头注、三处测试注释、三处「五级」写法仍在写已退役的层与已退役的默认值。逐条核后修，另自己补了评审没点到的四处：§2.2 的 1M/272K 窗口举例、§10 的档位读数（tiny/normal 的 limit 都随新四档变了）、`§2.2` 的 128K 取等句、`subagent-async.mjs` 里引用已删集合的注释。
- **第 1 轮两条越出批面的发现也一并修了**：`window-policy` 的 reported 4× 告警基线在静态表未命中时拿 `DEFAULT_SPEC.maxOutput`（32,000）当基线——那个数对未登记模型不是事实，改为按 `specMatched` 分叉；`outputReserve` 第三参原有默认值 `true`，漏传即静默选一条链，改为缺参即抛（同档 §2.3 的纪律）。
- **第 2 轮**：13 条 Fixed，新增两条 🔴/🔵——`ADVISOR-GUARDS.md` §8 仍写「`provider.context` 覆盖 / 规格 `maxOutput` 或零」（与代码 `requestBudget` 不符），三处代码注释仍把退役键当活旋钮。均已按真实原文改。
- **第 2 轮 #12 我先判「依项目纪律不新增集成场景」，第 2 轮复看后改判接受**：它指的不是「要新开集成场景」，而是 §2 写的验收判据没有可复跑资产。改为并入**已有**用例 `context-window-derivation` 的 68B（不新开 `test()`）：一条断言旧键不参与解析，一条断言未登记模型的 `reserve = min(floor(模型窗口/4), window − threshold)`。
- **第 3 轮**：16 条全 Fixed、0 New、**VERDICT: pass**。

### 最终读数（复跑于第 3 轮之后）

- `node --test test/integration/context-window-derivation.test.mjs`：**3 pass / 0 fail**（含新增两条兜底断言）。
- 相关集成三档此前一次跑：**20 pass / 0 fail**。
- 全量 `node test/run.mjs`：**279 tests / 275 pass / 4 fail**（四条属其它在途批，逐条点名见上）。
- `doc_check(mode:"gate")` 六档（含 `ADVISOR-GUARDS.md`）：**PASS**。
- 代码侧 `grep` `provider-override` / `legacyK` / `legacy-context` / `DEFAULT_OUTPUT_*` / `specMatched = true`：**零命中**；`providers[].context` 只剩三处「已退役」说明（`config-io` · `config` · `model-specs`），无读取面。

## §6 验证与收口（父代理）
