# 2026-11-19 · qwen4max-row-and-startup-fallback
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 来源 = 用户 2026-11-19 03:15 三点要求（xinbo-network 会话 qwenplan/qwen4-max 启动崩溃的根治）。
> 台账 = #2564（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 2eb8ffac0cc26d4fc00e4c4408ae950cb1f21b7a
本批三件事：① `qwen4-max` 进 `MODEL_SPECS` ② `DEFAULT_SPEC` 回落 128K → 256K ③ 装载期窗口算不出时不退出、让用户进 UI 改配置。

## 三条需求（用户 2026-11-19 03:15）

**用户原话**：「1. model_spec要加上新模型，2. 回落改成256K吧， 3.最好回落也不行的时候也不应改报错退出，至少让用户能够进去改配置。」

### 起因

`D:\xinbo-network` 的会话（`qwenplan / qwen4-max`）启动即退出，UI 没起来，报错看不清。

崩溃链（盘上取证，`~/.thincoder/crash-reports/tui-stderr-1795023468879-18592.log` 逐字）：

```
[config] model "qwen4-max" not found in MODEL_SPECS — using default spec (128K context, 32K output).
[error] usableWindow: the output reservation 131072 leaves no input window —
        window 128000 − reserve 131072 = -3072.
```

| 环 | 事实 |
|---|---|
| 1 | `qwenplan` 配 `maxTokens: 131072` |
| 2 | `qwen4-max` 不在 `MODEL_SPECS` → 回落 `DEFAULT_SPEC`（128,000） |
| 3 | `128000 − 131072 = −3072` |
| 4 | `usableWindow` 抛 |
| 5 | 抛出点 = 装载期 `thincoder-core/agent/setup.mjs` 的 `policyBudget(...)`，UI 未起 ⇒ 进程退出 |

急救已完成（`providers[2].modelContext = {"qwen4-max": 976}`，实测 `window=999424 limit=868352` 不抛）。**本批做的是根治，不是急救。**

### 三条需求

| # | 要求 |
|---|---|
| 1 | `MODEL_SPECS` 加 `qwen4-max` 行 |
| 2 | `DEFAULT_SPEC` 的 context 由 128K 改 **256K** |
| 3 | 回落也成立不了时，装载期**不退出**——让用户能进 UI 改配置 |

### 已查盘面事实（逐字读过）

- 邻行：`["qwen3.8-max", { context: 1_000_000, maxOutput: 131_072, thinking: true, partialMode: true, multimodal: true, thinkApi: "effort", reasoningEffortEnum: ["xhigh", "medium", "low"], tempRange: [0, 2] }]`
- `const DEFAULT_SPEC = { context: 128_000, maxOutput: 32_000 }`
- `MODEL_SPECS` 表内注释（紧邻表尾，引出 `DEFAULT_SPEC` 之前）：`No generic "qwen" fallback row: unlisted qwen names deliberately resolve to DEFAULT_SPEC (128K / 32K, no vision)`

### `qwen4-max` 官方规格（阿里云文档，2026-11-16 前后更新）

- **Context length: 1M tokens**
- **Maximum output: 393,216 tokens**（thinking 与最终答案共享）
- 最大输入 991K；开启 thinking 时上限 983K

### 第 3 条撞设计档

`docs/core/design/CONTEXT-COMPACTION.md` §2.4 明写「这一格不静默兜底：配置不成立就在装载期抛」。**本批要改这条设计语义**：从「抛」改成「响一声、夹住、放行」——不静默是关键，退出不是。

### 边界（本批不做）

- 不改 `usableWindow` 的判定语义本身（它算得对）
- 不改压缩阈值算法
- 不动 `D:\xinbo-network` 工程的任何配置
- 不动 `#2563`（停点判据那批，另一档、另一行）

## 设计席上抛 ① 的处置：需求档已改（主 agent 的笔）

设计席报：`docs/core/requirements/CONTEXT-COMPACTION.md` 与用户第 3 条**直接相反**，而它够不到需求档。**属实。** 用户 2026-11-19 03:37「继续」即为放行，我已改两行：

**第一处（配置矛盾那条）**

- 改前：`输出预留不小于有效窗口是配置矛盾：装载期报错并点名窗口、预留与算出的数，不由兜底值代跑。`
- 改后：`输出预留不小于有效窗口是配置矛盾：装载期响一声，点名窗口、预留与算出的数；进程继续启动，让用户进到界面里改配置，不由兜底值代跑。矛盾未解前该渠道一律不发请求，由发送前守卫点名这三个数拒绝，不靠服务端报错来发现。`

**第二处（验收面那条）**

- 改前：`装载期拒绝预留 ≥ 窗口，且无兜底值代跑。`
- 改后：`装载期遇预留 ≥ 窗口：进程不退出，告警点名窗口、预留与差值；该渠道在矛盾解除前一律不发请求，且无兜底值代跑。`

**改后的判定**：装载期**不退出**是硬要求；**不发请求**同样是硬要求——两者不矛盾，退出不能保护的东西由守卫保护。设计席的「响一声、夹住、放行 + 守卫拒发」正是这条的落地形。

**设计席与需求档现在同向，无需再返工。** 设计档 `CONTEXT-COMPACTION.md` §2.4 与 `MODEL-SPECS.md` §3 §7 的改写照设计席原案执行。

## `qwen4-max` 规格的来源（评审第 1 轮 🔴/🟡10 要求补）

**文档坐标**：`https://help.aliyun.com/zh/model-studio/qwen4-max-preview`（阿里云百炼，2026-11 中旬更新）

**逐字读到的两条**：

> Context length, 1M tokens

> Maximum output, 393,216 tokens, shared by thinking and the final answer

**另一条辅助读数**（第三方汇总，非一手，只作旁证不作依据）：最大输入 991K；开启 thinking 时上限 983K。

**模型确实存在，且是当前最新**——DashScope `/models` 实读：

```
{"id":"qwen4-max","object":"model","created":1794986565,"owned_by":"system"}
```

**未探测的能力位**：`partialMode` · `thinkApi` · `reasoningEffortEnum` · `tempRange` · `multimodal`。设计席按「未探测故不声明」处理，这是对的——不拿邻行猜值。**本批不宣称这些能力位成立。**

## 实施交付后的落地核对处置

父侧复跑读数：本批单测 16/16，专项集成 CLI 58-1/58-2 为 2/2，全量集成 230/230，均为 0 失败。

### 三项设计档修正

1. §2.1 的 `advisorContextBudget` 仍写成直调 `usableWindow`；实现已按 §2.4 改走 `requestBudget`。修正为当前调用形，保留“不参与 workMode”的既有边界。
2. §2.2.1 仍写同一个函数直接服务 advisor；实现已改为经 `requestBudget` 共用派生。修正调用关系，不改变 absent 档预留规则。
3. §2.4 的“状态行越线告警同时恒亮”只对自动阈值成立。`contextReading` 明确要求显式 `compactThreshold` 时读用户配置；修正为自动阈值档恒亮，显式阈值档仍以日志、提醒和拒发为准。

处置 = 改设计档，不改代码。显式阈值是用户配置，不能为了“恒亮”让状态行改读另一条线。

Suggestion 列是实施席落地核对的建议，执行者是设计席；以上三项均已裁定采纳。按编号 1 至 3 修正，报告须写“编号 → 改动”，并给出文件路径与改后原句。本轮不做代码改动、不改需求档、不处理其他章节或新增机制。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







### 本批条目（覆盖）

| # | 条目（需求） | 落点 |
|---|---|---|
| 1 | `MODEL_SPECS` 加 `qwen4-max` 行 | 代码表行 + 行注（`thincoder-core/model-specs.mjs`）；设计档不复制清单（`MODEL-SPECS.md` §1「数据责任」） |
| 2 | 回落窗 128K → **256K** | 代码：`DEFAULT_SPEC`、三处用户可读文案、注释里的 128K 读数；设计：`MODEL-SPECS.md` §3 ∥ §7（含量级守卫判据随回落窗移动） |
| 3 | 回落也成立不了时装载期**不退出** | 设计：`CONTEXT-COMPACTION.md` §2.4 改写（§2.2 ∥ §5.2 ∥ §10 各一处随改）；代码：派生单点夹住 + 装载期响一声 |

### 设计档落点

- `docs/core/design/MODEL-SPECS.md` §3「匹配」：回落规格的值（窗口 262,144 · 输出 32,000）、取 256K 的理由、量级守卫判据随回落窗移动；§7「验证」加回落面两条判据。
- `docs/core/design/CONTEXT-COMPACTION.md` §2.4：由「派生不成立即拒」改写为「响一声、夹住、放行」——判据不变，处置三段，并写明「夹住不是兜底值代跑」。
- 需求档（主 agent 的笔，已按用户第 3 条改写）：装载期响一声，点名窗口 ∥ 预留 ∥ 算出的数，进程继续启动；矛盾未解前该渠道一律不发请求，由发送前守卫点名这三个数拒绝。本设计与之同向，那两句是上游判据。

### 机制设计

#### 1 · `qwen4-max` 行

- 取值：`context: 1_000_000`、`maxOutput: 393_216`、`thinking: true`。
- 标级（`docs/core/design/MODEL-SPECS.md` §1「逐字段记录当前一手来源或实测证据；不能从名字猜能力」）：`context` = **官方口径**——来源 `https://help.aliyun.com/zh/model-studio/qwen4-max-preview`，原文 `Context length, 1M tokens`；`maxOutput` = **官方口径**——同一页原文 `Maximum output, 393,216 tokens, shared by thinking and the final answer`；`thinking: true` 取自这同一句（thinking 与最终答案共享输出上限 ⇒ 该模型走 thinking）。三条一手读数写在行注里，与表内既有各行的标级形一致（`context` = 官方口径、`maxOutput` = 官方口径）。
- 辅助读数只作旁证、不入表：最大输入 991K、开 thinking 时 983K（第三方汇总，非一手）。
- 不声明：`partialMode` ∥ `multimodal` ∥ `thinkApi` ∥ `reasoningEffortEnum` ∥ `tempRange` —— **未探不声明**。`thinkApi` 不声明 ⇒ off 路径不给，UI 不提供假 off（`MODEL-SPECS.md` §4）。
- 行位：qwen 段内、`qwen3.8-max` 之后；查表按前缀长度排序，行位只影响可读性。

#### 2 · 回落规格 256K

- `DEFAULT_SPEC` = `{ context: 262_144, maxOutput: 32_000 }`。`maxOutput` 不动：需求只裁窗口，absent 档预留取 `min(maxOutput, 服务端默认)`（设计 §2.2.1），32,000 不挡路。
- 理由：常见输出预留 131,072 落在 128,000 窗上算出 −3,072（本批现场），回落连一条请求都发不出；262,144 下同一份预留留出 131,072 输入窗口。
- 值同时出现在三处用户可读文案，同批改到 256K：`warnUnknownModel` 的告警句、`thincoder-cli/src/tui/model-picker.mjs` 的提示行、`thincoder-cli/README.md` 的那一句；`bench` 两处注记同步。

#### 3 · 派生不成立：响一声、夹住、放行

- 判据不动：`usableWindow(context, reserve)` 仍是唯一判据、照旧抛；减法链的 `threshold ≤ 0` 同判（`docs/core/design/CONTEXT-COMPACTION.md` §2.4「派生不成立：响一声、夹住、放行」）。
- 夹点单处 = `budgetOf`（`thincoder-core/window-policy.mjs`）：接住这两条无解，返回同一预算形状并多带 `contradiction: { window, reserve, usable, threshold }`；`limit` 与 `threshold` 同夹 `BUDGET_FLOOR_TOKENS` = 1，`window` ∥ `reserve` ∥ `windowSource` 照实报。同档三处注释随改动同批改写，不留「在装载期抛」的旧说法：头注的派生链末句（`thincoder-core/window-policy.mjs` 的「算式里没有比例项，也没有静默兜底：派生不成立就在装载期抛（§2.4）」）、`usableWindow` 注的「这一格不静默兜底：配置不成立就在装载期抛」、`budgetOf` 注的「派生不成立（reserve ≥ window、threshold ≤ 0）都在这里抛（§2.4）」。
- `advisorContextBudget`（`thincoder-core/advisor/compaction.mjs`）改走同一派生，不另立第二套处置。
- 响一声（装载期 `thincoder-core/agent/setup.mjs`）：核日志一行 `ev = "budget:contradiction"`（带 window ∥ reserve ∥ 差值）+ 一条 B 段提醒（点名这三个数与三条出路）；同一次 run 同一条矛盾只响一次。自动阈值档的状态行越线告警由 `threshold = 1` 恒亮；显式 `compactThreshold` 档仍读用户配置，以核日志、B 段提醒与拒发报文告知矛盾。

  去重键 = run 标识 + window + reserve + 差值：一次 run 里 `budgetOf` 被调多次（`resolveCompactThreshold` 一次、`policyBudget` 一次，守卫面每次发送前又一次），不判重就刷屏；换 run 重新响一次，因为配置可能已改。
- 判 `contradiction` 的点六处（五处拒发 + 一处主动压缩回执），判据都读同一个 `contradiction` 字段，而且都排在「非对话面越线」那一条**之前**：矛盾态上 `limit` 已夹成 1，`fixedFloor > limit` 恒成立，先跑那一条会报 `overhead_exceeds_limit`、讲「压不掉非对话面」，真实原因被挡在后面。

  | 拒发点 | 位置 | 处置 |
  |---|---|---|
  | 发送前守卫 | `enforceContextFit`（`thincoder-core/agent/run-stages.mjs`） | 抛 `kind: context_overflow`、`reason: "budget_contradiction"`，不进强压；报文点 window ∥ reserve ∥ 差值 与三条出路，不指向会话内容 |
  | run 装配预判 | `preflightWindowFit`（同档——`agent/turn-loop.mjs` 在首回合之前 await 它） | 同一个 typed error；`fixedFloor > limit` 那一支排在它之后 |
  | 四装配面净判 | `assertPromptFits`（`thincoder-core/provider/errors.mjs`） | 对话面的 prompt 在 `limit = 1` 下恒过不去（`estPrompt > 1` 近乎恒真）；`stage` 为 `compress` ∥ `distill` ∥ `logCtx.isContinuation` 的三态在净判处早退（`provider/errors.mjs` 的 `assertPromptFits` 首段），那三次调用不是对话面，由压缩链 ② 门先拒。判点排在 `estPrompt > limit` 之后、构造报文之前：`budget.contradiction` 在场时抛矛盾报文（`reason: "budget_contradiction"`，点窗口 ∥ 预留 ∥ 差值三数与三条出路），不落原句 `the request was not sent; reduce the conversation (/compact or prune) before retrying`——那是把配置矛盾说成会话内容问题 |
  | 压缩链 ② 门 | `run-stages.mjs` 的 `fixedFloor > limit`（`CONTEXT-COMPACTION.md` §5.1；`context.mjs` 的 `compressIfNeeded` 同判） | 先返回，摘要请求零次 |
  | 主动压缩回执 | `runCompactionCheck` 的 no-op 注记（`thincoder-core/agent-tools/context.mjs` 的 `compactContradictionNote`） | 判据 = `budget.contradiction`，排在 `forced.fixedFloor > budget.limit` 之前（后者会把原因报成 `overhead_exceeds_limit`）；注记点矛盾三数、报 `reason: budget_contradiction` |
  | 标题生成 | `generateTitle`（`thincoder-core/generate-title.mjs`） | 返回 `null`、一条请求都不发；状态行标题走既有回退（首条真实用户消息） |
- 标题生成这一格是需求「矛盾未解前该渠道一律不发请求」的第五个落点，不是例外：判据 = `requestBudget(provider).contradiction`（模型窗口出口，与策略出口同一次派生、无需 `workMode`），所以 CLI ∥ 桌面 ∥ VSC 三端共用一处、调用点零改；标题生成本来 `catch` ⇒ `null`，这一格不新增失败路径。
- 业务闸不变：矛盾预算上一条请求都发不出去（会话请求与标题生成两个面都算在内），变的只是它不再杀进程。

### 三问（新落点逐个回答）

- `qwen4-max` 行 · `existing:` `thincoder-core/model-specs.mjs` 的 `MODEL_SPECS`（同族邻行 `qwen3.8-max`）· consumers = `specForModel` ∥ `specMatch` ∥ `providerSpecResolution`；沿用行形，不新立表。
- `BUDGET_FLOOR_TOKENS` · `none found:` 查过 `thincoder-core/window-policy.mjs`（`TINY_WINDOW_CAP` ∥ `INJECT_HEADROOM_TOKENS` ∥ `RETAIN_CAP_TOKENS` 三个常量都不是「派生值地板」）∥ `thincoder-core/token-window.mjs`（`TAIL_FLOOR_MESSAGES` 是尾条数地板，不是预算值）⇒ 另立一个常量。
- `reason: "budget_contradiction"` · `existing but unusable:` 现有 `reason` 只有 `overhead_exceeds_limit`（`thincoder-core/provider/errors.mjs`），语义是「压完仍装不下」；矛盾格是「配置本身无解」，两格报文与出路不同 ⇒ 新增一个 reason，不并类。
- 核日志事件名 `budget:contradiction` · `existing:` 命名形与落点都是现成的——`logEvent`（`thincoder-core/log.mjs`）的既有事件名形如 `compaction:work-state-skip`（`thincoder-core/compaction-work-state.mjs` 的降级痕），`<面>:<事件>` 即本族；本批只新增一个事件名，不新立日志通道。

### 最近先例（同等件的现成形状）

- **「响一声、放行、不杀进程」的现成形状 = 压缩回注块的降级面**：`workStateBlock`（`thincoder-core/compaction-work-state.mjs`）读盘失败 ⇒ 返回 `null`、整块不出现、压缩照常完成，并留一行 `ev = "compaction:work-state-skip"`。本批的装载期处置照它：一条核日志 + 一条人可读提醒 + 主流程继续。差别写明：块降级是**功能缺席**，本批是**能力受限**（能进 UI、发不出请求），所以多一条常亮的状态行告警。
- **夹住派生值的现成形状 = `fixedFloor` 的三道门**（`CONTEXT-COMPACTION.md` §5.1）：判据先于动作、越线即返回，本批的 ② 门因此在矛盾预算上先返回、摘要请求零次——不新增分支。
- **被本批推翻的先例 = `CONTEXT-COMPACTION.md` §2.4 的旧处置（装载期抛）**：那是「不静默兜底」的落地形，本批换的不是「要不要静默」，而是「在哪儿响」——响的位置从 UI 起来之前的装载期挪到用户够得着的运行时，静默仍被禁止（日志 + B 段提醒 + 守卫拒发三件都在）。

### 勘察与数据事实

- 库内已查：`docs/core/design/MODEL-SPECS.md` ∥ `docs/core/design/CONTEXT-COMPACTION.md`（§2.2 ∥ §2.2.1 ∥ §2.4 ∥ §5.1 ∥ §5.2 ∥ §10）∥ `docs/core/requirements/CONTEXT-COMPACTION.md` ∥ `thincoder-core/model-specs.mjs` ∥ `window-policy.mjs` ∥ `agent/setup.mjs` ∥ `provider/errors.mjs` ∥ `advisor/compaction.mjs` ∥ `thincoder-server/public/model-specs-snapshot.mjs`；相关 = 上列各节与各行。
- 库外（`../.thincoder` ∥ `../thincoder.com`）：未查。理由 = 本批改动面全在核内 `.mjs` 与 `docs/core` 设计档，两个公共源是提示词面与站点面，不承载模型规格或窗口预算。（不是已查无——是没查。）
- 数据事实核对：本批对存量数据零断言——三处改动全是常量、派生算式与文案；`qwen4-max` 的能力值取官方文档，不是数据读数。**无一条需要读数据**。

### 受影响文件

代码面清单见下「机读清单」。另改（非代码）：`docs/core/design/MODEL-SPECS.md` ∥ `docs/core/design/CONTEXT-COMPACTION.md` ∥ `thincoder-cli/README.md`（产品文案一句，128K → 256K）。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/model-specs.mjs | — |
| thincoder-core/window-policy.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| thincoder-core/agent/run-stages.mjs | — |
| thincoder-core/provider/errors.mjs | — |
| thincoder-core/advisor/compaction.mjs | — |
| thincoder-core/generate-title.mjs | — |
| thincoder-core/token-window.mjs | 不拆：本批只改该档里的一句注释（128K→256K）；拆分是另一件事的改动面 |
| thincoder-core/agent-tools/context.mjs | — |
| thincoder-cli/src/tui/status-line.mjs | — |
| thincoder-cli/src/tui/model-picker.mjs | — |
| thincoder-cli/src/acp/bridge.mjs | — |
| thincoder-server/public/model-specs-snapshot.mjs | — |
| bench/lib/params.mjs | — |
| bench/check/preflight.check.mjs | — |
| docs/batches/2026-11-19-qwen4max-row-and-startup-fallback.test.mjs | — |
```

### 验收对照（逐条对需求，读者可判）

| 需求 | 判据（读哪、怎么判） |
|---|---|
| 1 | `specForModel("qwen/qwen4-max")` 返回 `context: 1_000_000` / `maxOutput: 393_216` 的行，不是回落；行注逐字段标级（官方口径 / 未探）。 |
| 2 | `specForModel("nope-model").context === 262_144`；用户可读的三处文案与 `bench` 两处注记里不再出现 128K 回落值。 |
| 3 | 现场复演：provider `maxTokens: 131_072` + 回落规格，`policyBudget(provider, undefined, "normal")` 不抛、`contradiction === null`、`limit = 131_072`。 |
| 3 | 真矛盾（`maxTokens` 不小于窗口）：`policyBudget` 不抛，预算带 `contradiction`，`limit === threshold === 1`；装载期进程不退出。 |
| 3 | 矛盾预算上发送前守卫抛 `context_overflow` / `budget_contradiction`，报文含 window ∥ reserve ∥ 差值三数。 |
| 3 | 矛盾态上报的是矛盾、不是固定开销：`enforceContextFit` 与 `preflightWindowFit` 抛出的 `reason === "budget_contradiction"`，不是 `overhead_exceeds_limit`。 |
| 3 | `threshold ≤ 0` 那一格（窗口装得下输出、装不下注入余量）：`policyBudget` 不抛、预算带 `contradiction`，报文点 window ∥ reserve ∥ `INJECT_HEADROOM_TOKENS` 三个数。 |
| 3 | 一次 run 只响一次：同一 run 内连派生三次，核日志里 `ev = "budget:contradiction"` 只有一行；换一次 run 再出一行。 |
| 3 | 矛盾预算上标题生成不发请求：`generateTitle` 返回 `null`、零出网；状态行标题回退到首条真实用户消息。 |
| 3 | 净判面按舞台分流：`compress` ∥ `distill` ∥ 续写三态在 `assertPromptFits` 早退，不因 `limit = 1` 拦内部调用；对话面由守卫先拒。矛盾预算上净判抛 `reason: "budget_contradiction"`，报文不出现「reduce the conversation / compact / prune」这类指向会话内容的出路。 |
| 3 | 主动压缩回执报的是矛盾：矛盾预算上模型调 `context compact`，注记报 `budget_contradiction` 并带 window ∥ reserve ∥ 差值，不出现 `overhead_exceeds_limit`；摘要请求零次。 |
| 2 | 量级守卫判据随回落窗移动：未登记模型 + `modelContext` 声明，判据 = 声明值 > 4 × 262,144；声明 976（K）落在此阈值内，不告警、照用。 |
| 3 | `docs/core/design/CONTEXT-COMPACTION.md` §2.4 的判点表六行逐条对得上代码（含主动压缩回执），且 `thincoder-core/window-policy.mjs` 里读不到「装载期抛」的时点承诺（`usableWindow` 照旧抛，`budgetOf` 接住）。 |

### 关键决策（否掉的候选，各自的否决理由）

- **否**：装载期原样抛、只加一层打印。抛出仍在 UI 之前，用户进不去改配置，需求 3 没达成。
- **否**：装载期放行但另做「配置修复向导」端。三端各加一态一屏，与需求的「进得去」不相称；配置面本来就有。
- **否**：`limit` 夹成 `INJECT_HEADROOM_TOKENS + 1`。小请求会过我们的守卫、被服务端 400，白付一次往返与自愈；地板 1 让每一条路当场判装不下。
- **否**：`DEFAULT_SPEC` 不动、只在现场工程补 `modelContext`。那是急救，需求 2 要的是回落值本身。

### 单测与 RTM 增量

- 单测档 = `docs/batches/2026-11-19-qwen4max-row-and-startup-fallback.test.mjs`（与批档同名同目录，收口删除）。跑法 = `node --test <该档>`。
- `test/RTM.md` 增量：改写 0 例、删除 0 例、新增 2 例，同落一节新故事（生产问题起例：一条真实会话启动即退）——「配置矛盾的模型：进程照常起」与「配置矛盾的模型：首条发送给出可读的配置拒绝」。
- 新例落**一节新故事**，不并进 CLI 11「超窗守卫与内部阶段豁免」：那一节的前提是会话已经在跑，本例的前提是会话根本起不来。节号在实施轮写 `test/RTM.md` 时按现有序列定，定号后原样写进用例标题（`test('CLI <N>-1 …')`）。
- 节注两栏（`test/rtm/loop.md` 的既有形）：交互组件 = 装载期派生（`thincoder-core/window-policy.mjs` 的 `budgetOf`）⟷ run 装配预判 ∥ 发送前守卫（`thincoder-core/agent/run-stages.mjs` 的 `preflightWindowFit` ∥ `enforceContextFit`）⟷ 净判（`thincoder-core/provider/errors.mjs` 的 `assertPromptFits`）⟷ 标题生成（`thincoder-core/generate-title.mjs` 的 `generateTitle`）；进入口 = CLI 里配一个 `maxTokens` 不小于窗口的渠道（现场形：未登记模型名 + `maxTokens: 262144`，回落窗同为 262,144），起会话读 UI，再发一句话读拒绝报文。
- 两档（行序）= `<N>-1` 正常（回落窗下同一份预留照样发出请求）· `<N>-2` 错误（矛盾：进程起得来、告警点名三数、首条发送被拒）。

### 上抛项

- ① **[上抛·知会]** 需求档那两处已由主 agent 改写，本设计与之同向——原先的「待裁」条目结案。
- ② **[上抛·知会]** 死指针两处，超出本批改动行：`thincoder-core/model-specs.mjs` 注里的「per-name disposition in docs/core/design/MODEL-SPECS.md §2.4」（该档只有 §1–§7；本批改行注时顺手指向 §3）与多处「单源 = docs/core/design/MODEL-SPECS.md §16.3」（同档无 §16.3，不在本批改动行内，只报不改）。
- ③ **[上抛·知会]** 边界声明：不加新宿主回调与横幅、不改 `usableWindow`、不改压缩阈值算法、不动 `D:\xinbo-network`、不动 `#2563`。

- ④ **[上抛·知会]** 评审第 9 条点到的 128K 文案已并入本批改动面（同一条规则换层，一并改到 256K）：`thincoder-core/model-specs.mjs` 的「(128K / 32K, no vision)」∥「L5 `DEFAULT_SPEC`（128K，token）」∥「表无行时 = 4 × 128K」、`thincoder-cli/src/acp/bridge.mjs` 的「未知模型 128_000 兜底」、`thincoder-core/token-window.mjs` 的「DEFAULT_SPEC (128K)」。
- ⑤ **[上抛·知会]** 评审第 11 条指 §1 用行号做锚（「第 132 行注释」）：§1 是主 agent 的笔，我不改，报上去由主 agent 处置。

### 评审第 2 轮（8 条）逐条处置

| # | 严重度 | 处置与落点 |
|---|---|---|
| 1 | 🟡 | 原句「`limit = 1` ⇒ 任何 prompt 都过不去」不成立：`assertPromptFits` 首段对 `stage === "compress"` ∥ `"distill"` ∥ `logCtx?.isContinuation === true` 三态早退。① 已改写设计档 §2.4 的净判行与本节判点表：净判只拦对话面，那三次内部调用由压缩链 ② 门先拒。② 原句「`reduce the conversation (/compact or prune) before retrying`」正是需求档禁止的方向（把配置矛盾说成会话内容问题），而 `limit = 1` 时它近乎必然发给用户 ⇒ 净判在估算判据之后、构造报文之前判 `budget.contradiction`，在场时改抛矛盾报文（`reason: "budget_contradiction"`）。落点 = `thincoder-core/provider/errors.mjs`（已在机读清单）。 |
| 2 | 🟡 | 主动压缩回执会误报原因：矛盾预算上 `limit = 1` ⇒ `runCompactionCheck` 的 `forced.fixedFloor > budget.limit` 恒成立，注记落 `compactOverheadNote` 的 `reason: overhead_exceeds_limit`。处置 = 在该格之前判 `budget.contradiction`，注记文案新增单源 `compactContradictionNote`（点矛盾三数、报 `budget_contradiction`）。摘要请求仍零次（`context.mjs` 的 `compressIfNeeded` 在同一条 `fixedFloor > limit` 上先 `return false`）。落点 = `thincoder-core/agent/run-stages.mjs` ∥ `thincoder-core/agent-tools/context.mjs`（后者已补进机读清单）；设计档 §2.4 判点表加第六行。 |
| 3 | 🟡 | 量级守卫判据随回落窗移动：`model-specs.mjs` 的未登记模型格 `base = hit ?? DEFAULT_SPEC` ⇒ 判据由 `> 4 × 128,000` 变成 `> 4 × 262,144`（1,048,576）。现场那句 `modelContext: {"qwen4-max": 976}`（999,424）在此阈值内 ⇒ 不再告警、照用。已写进设计档 §3「匹配」，并进验收对照。行注里的「表无行时 = 4 × 128K」同批改 256K。 |
| 4 | 🟡 | 「新增 1 例」与两档自相矛盾。改正 = 新增 2 例（同节新故事、两档），标题按各自的名字写。 |
| 5 | 🟡 | `thincoder-core/window-policy.mjs` 的时点承诺不止 `budgetOf` 注一处。逐条判定（本轮逐字读过该档）：头注末句「算式里没有比例项，也没有静默兜底：派生不成立就在装载期抛（§2.4）」⇒ 改（静默仍禁，处置改为按 §2.4 响一声、夹住、放行）；`usableWindow` 注「这一格不静默兜底：配置不成立就在装载期抛，报文点三个数（window ∥ reserve ∥ 差值）与三条出路」⇒ 半改（判据与报文照旧、`usableWindow` 继续抛；只把「装载期抛」这个时点承诺改成「由 `budgetOf` 接住、按 §2.4 处置」）；`budgetOf` 头注末句「派生不成立（reserve ≥ window、threshold ≤ 0）都在这里抛（§2.4）：守卫面因此永远拿到一个正数 `limit`」⇒ 改前段（改为「都在这里接住」+ 返回带 `contradiction`、`limit` ∥ `threshold` 夹 `BUDGET_FLOOR_TOKENS`），末句结论仍成立、留。两处 throw 本身（`usableWindow` 的减法判、`budgetOf` 的 threshold 臂）是判据的语音，继续抛，只是后者不再上传。注：主 agent 上一条消息说「两处注释」——盘上是三处（第三处即 `budgetOf` 头注），以本行逐条判定为准。 |
| 6 | 🔵 | `thincoder-cli/src/tui/status-line.mjs` 的「核 `providerSpec(null)` 保守 128K 不抛错」同批改（回落窗已是 256K）。该档已补进机读清单。 |
| 7 | 🔵 | 「它是 2026-10 那版「不静默兜底」的落地形」的日期与版本无可查依据 ⇒ 删日期与版本，保留「换的是在哪儿响，不是要不要静默」。 |
| 8 | 🔵 | §1 的模板占位行仍在盘上（`<§1 模板占位：本批条目 / 关键判据 / 授权口径>`）——§1 不是我的笔，报给主 agent 处置，不改、不代写。 |

### 实施落地核对修正（3 条）

| # | 改动与改后原句 |
|---|---|
| 1 | `docs/core/design/CONTEXT-COMPACTION.md` §2.1：advisor 改为经 `requestBudget` 派生，保留不参与 workMode 的边界。改后原句：「`advisorContextBudget(provider)`（`thincoder-core/advisor/compaction.mjs`）经 `requestBudget(provider)` 按自身模型的窗口现算评审预算，没有 workMode 这个输入维度，也不看主会话的槽。」 |
| 2 | `docs/core/design/CONTEXT-COMPACTION.md` §2.2.1：删去 advisor 直调预留函数的说法，改为经 `requestBudget` 共用派生，absent 档规则不变。改后原句：「`advisorContextBudget`（`thincoder-core/advisor/compaction.mjs`）经 `requestBudget(provider)` 走同一派生，使用自己的模型窗口；absent 档按服务端默认输出取较小者这一支在那儿一并生效。」 |
| 3 | `docs/core/design/CONTEXT-COMPACTION.md` §2.4：恒亮限定为自动阈值档，显式阈值档仍读用户配置。改后原句：「自动阈值档的状态行越线告警同时恒亮：判据是 `tokens >= threshold`（§2.5），夹住态上 `threshold = 1`，它恒成立；显式 `compactThreshold` 档仍读用户配置的压缩线，不保证恒亮，矛盾由核日志、B 段提醒与拒发报文告知。」 |

本轮只改上述设计档三句与 §2 的对应一句；不改代码、不改需求档、不新增机制。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2「守卫面：预算带 `contradiction` 时 `enforceContextFit` 直接抛 typed error」vs `agent/turn-loop.mjs` 的 `await preflightWindowFit(...)` 与 `run-stages.mjs` 的 `preflightWindowFit` 早退门 `throw overheadOverflowError(agent.provider, budget, usage)` |
    | 2 | 🔴 | New | §2「业务闸不动：矛盾预算上没有一个请求发得出去」vs `generate-title.mjs` 的 `ensureSessionTitle` → `generateTitle(…, agent.provider)` 发 `max_tokens: MAX_TITLE_TOKENS`；需求档「矛盾未解前该渠道一律不发请求」 |
    | 3 | 🟡 | New | §2「需求档不在我的笔上：…仍写着「装载期报错 / 拒绝」，与本设计相反」vs §1「设计席与需求档现在同向，无需再返工」与需求档「装载期响一声，点名窗口、预留与算出的数」 |
    | 4 | 🟡 | New | 机读清单 token-window.mjs 格「内容行 577（`node` 计一次）…档在 800 收口线以下」vs CODE-TIER §7「不得混用…另一脚本作为同一门槛的判据」与 §2.2「行数不写进过程记录」 |
    | 5 | 🟡 | New | §2 无最近先例行（全档无「先例」）；设计档 §2.4 的旧处置是被本批推翻的先例 |
    | 6 | 🟡 | New | §2「单测与 RTM 增量」只给标题与起例来由；`test/rtm/loop.md` 节注形「交互组件 = …；进入口 = …」未被回答 |
    | 7 | 🟡 | New | 设计档 §2.4「`threshold ≤ 0` 同一处置，报文给 `window` ∥ `reserve` ∥ `INJECT_HEADROOM_TOKENS` 三个数」与「同一次 run 里同一条矛盾只响一次」均无验收行 |
    | 8 | 🟡 | New | 设计档 §2.4「记一条核日志（`ev = "budget:contradiction"`」；§2 三问未列该名 |
    | 9 | 🟡 | New | `model-specs.mjs` 的 `if (declaredTokens > base.context * 4) {`（`base = hit ?? DEFAULT_SPEC`）与注「表无行时 = 4 × 128K」；`thincoder-cli/src/acp/bridge.mjs`「未知模型 128_000 兜底」 |
    | 10 | 🟡 | New | §2「**官方口径**（阿里云文档，批档 §1 已列一手结论）」vs MODEL-SPECS §1「逐字段记录当前一手来源或实测证据」；§1 无文档路径或页 |
    | 11 | 🟡 | New | §1「第 132 行注释：`No generic "qwen" fallback row…`」 |
    | 12 | 🔵 | New | §2「<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 …>」 |
    | 13 | 🔵 | New | `window-policy.mjs` 的 `budgetOf` 注「派生不成立（reserve ≥ window、threshold ≤ 0）都在这里抛（§2.4）」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 9 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「`limit = 1` ⇒ 任何 prompt 都过不去；报文与守卫同源」vs `provider/errors.mjs` 的 `assertPromptFits` 首行早退「stage === "compress" \|\| stage === "distill" \|\| logCtx?.isContinuation === true」 |
    | 2 | 🟡 | New | `agent-tools/context.mjs` 的 `compactOverheadNote`「reason: overhead_exceeds_limit」+ `run-stages.mjs`「forced.fixedFloor > budget.limit」；该档不在机读清单 |
    | 3 | 🟡 | New | `model-specs.mjs`「const base = hit ?? DEFAULT_SPEC」与「if (declaredTokens > base.context * 4) {」 |
    | 4 | 🟡 | New | §2「新增 1 例」vs「两档（行序）= `<N>-1` … · `<N>-2` …」 |
    | 5 | 🟡 | New | `window-policy.mjs` 头注「派生不成立就在装载期抛（§2.4）」与 `usableWindow` 注「配置不成立就在装载期抛」；§2 只承诺改 `budgetOf` 头注 |
    | 6 | 🔵 | New | 上抛项 ④「已并入本批改动面」vs `status-line.mjs`「保守 128K 不抛错」 |
    | 7 | 🔵 | New | §2「它是 2026-10 那版「不静默兜底」的落地形」 |
    | 8 | 🔵 | New | §1「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「三问（新落点逐个回答）」四条中不含 `compactContradictionNote`；同档既有 `compactOverheadNote` |
    | 2 | 🟡 | New | `thincoder-core/agent/setup.mjs`「派生不成立即拒（`CONTEXT-COMPACTION.md` §2.4）」与「都在这一行抛出并点三个数」；§2「同档三处注释随改动同批改写」 |
    | 3 | 🟡 | New | 设计档 §2.4「`advisorContextBudget` 同走这一处，不另立第二套处置」vs §2.1「自算 `usableWindow(spec.context, outputReserve(provider, spec))`」；`advisor/compaction.mjs` 的 `advisorContextBudget` 直调 `usableWindow` |
    | 4 | 🟡 | New | 机读清单「thincoder-server/public/model-specs-snapshot.mjs | —」；该档头注「漂移 = 手工同步 + 单元测试档断言」 |
    | 5 | 🟡 | New | §2「两档（行序）= `<N>-1` 正常（回落窗下同一份预留照样发出请求）· `<N>-2` 错误（矛盾：进程起得来、告警点名三数、首条发送被拒）」 |
    | 6 | 🔵 | New | §2 上抛项 ⑤「评审第 11 条指 §1 用行号做锚（「第 132 行注释」）」 |
    | 7 | 🔵 | New | 机读清单 token-window.mjs 格「不拆：本批只改该档里的一句注释（128K→256K）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

## 授权事实

- 本批设计评审第 3 轮为 pass，实施由 eng-coder `#35` 完成。
- 批档未留下独立的“评审通过后用户批准”记录；本段不补造批准。
- 用户本次「继续」授权完成交付核验与收口，不回溯改写为当时的设计批准。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**实施记录（eng-coder · 交付）**

### 改动面（逐档）

代码面：

- `thincoder-core/model-specs.mjs`：`MODEL_SPECS` 加 `["qwen4-max", { context: 1_000_000, maxOutput: 393_216, thinking: true }]`（置于 `qwen3.8-max` 之后），行注逐字段标级（`context` ∥ `maxOutput` = 官方口径，`thinking` 由同句取形，`partialMode` ∥ `multimodal` ∥ `thinkApi` ∥ `reasoningEffortEnum` ∥ `tempRange` = 未探不声明）；`DEFAULT_SPEC` 窗口 `128_000 → 262_144`；同规则换层的 128K 读数一并改到 256K（表尾注释「(256K / 32K, no vision)」并把死指针 `§2.4` 指向 `§3`、`warnUnknownModel` 告警句、`L5 DEFAULT_SPEC（256K，token）`、「表无行时 = 4 × 256K」、L1-L3 供值那句）。
- `thincoder-core/window-policy.mjs`：新增 `BUDGET_FLOOR_TOKENS = 1` 与私有 `deriveLines`（两处判据照旧抛，抛出的错误带 `contradiction`）；`budgetOf` 接住无解、返回同一预算形状并带 `contradiction: { window, reserve, usable, threshold }`，`limit` ∥ `threshold` 同夹地板；无矛盾时该字段为 `null`（验收判据写的是 `contradiction === null`）。三处注释的时点承诺同批改写，`usableWindow` 照旧抛。
- `thincoder-core/provider/errors.mjs`：新增 `budgetContradictionError(provider, budget)`（`kind` 取 `context_overflow`、`reason = "budget_contradiction"`，报文点 window ∥ reserve ∥ 差值，`threshold ≤ 0` 那一格点注入余量）；`assertPromptFits` 在估算判据之后、构造原报文之前判 `budget.contradiction`。
- `thincoder-core/agent/run-stages.mjs`：`enforceContextFit` ∥ `preflightWindowFit` 各加一处矛盾判点，都排在同档 `fixedFloor > limit` 之前；`runCompactionCheck` 的 no-op 注记改为 `budget.contradiction ? compactContradictionNote(...) : …`。
- `thincoder-core/agent/setup.mjs`：`prepareRun` 每次装配 `agent._runSeq += 1`；判据点改为 `const budget = policyBudget(...)` + `if (budget.contradiction) announceBudgetContradiction(...)`，装载期不再抛。新增 `announceBudgetContradiction`（核日志一行 `ev = "budget:contradiction"` + B 段提醒，去重键 = run 标识 + window + reserve + 差值）。
- `thincoder-core/agent-tools/context.mjs`：新增 `compactContradictionNote(contradiction)`（回执报 `reason: budget_contradiction`，点三数，方向指配置不指会话内容）。
- `thincoder-core/advisor/compaction.mjs`：`advisorContextBudget` 改走 `requestBudget`（同一派生、同一夹点），不另立第二套处置。
- `thincoder-core/generate-title.mjs`：入口加 `if (requestBudget(provider).contradiction) return null`（零出网，调用点零改）。
- 文案与数值位（同一条规则换层）：`thincoder-core/token-window.mjs`、`thincoder-cli/src/tui/status-line.mjs`、`thincoder-cli/src/tui/model-picker.mjs`、`thincoder-cli/src/acp/bridge.mjs`、`thincoder-cli/README.md`、`bench/lib/params.mjs`、`bench/check/preflight.check.mjs`；展示面 `thincoder-server/public/model-specs-snapshot.mjs` 加 `["qwen4-max", 1_000_000, 393_216]`。

文档面（本轮的笔）：`test/RTM.md` 故事索引加 CLI 58 一行（属册 `loop`，覆盖 `有`）；`test/rtm/loop.md` 加 CLI 58 一节（目的 + 节注两栏 + 58-1 ∥ 58-2 两行）。

用例面：`test/integration/budget-contradiction-startup.test.mjs`（新建，CLI 58-1 ∥ 58-2）；单测档 `docs/batches/2026-11-19-qwen4max-row-and-startup-fallback.test.mjs`（16 例，收口删除）。

### 清单外改动（如实交代）

- `test/integration/anthropic-tool-roundtrip.test.mjs`：夹具改用 `modelContext: { "claude-fake-1": 128 }` 钉住 128K 窗（`requestBudget` 同步带上该声明）。理由 = 原夹具搭在「未登记模型 ⇒ 128K 回落」上，回落窗改 256K 后其夹具前提「固定开销估算越过压缩线」不再成立，CLI 1-1 ∥ 1-2 ∥ 1-3 三条转红（读数：固定开销 110026 应越过压缩线 208048）。改后三条回绿。档内注记写明来由。
- `test/RTM.md` ∥ `test/rtm/loop.md` ∥ 上述集成用例档：出现在 §2 正文的 RTM 增量里，不在 §2 的机读清单内（清单止于单测档一行）。实质有授权，此处补记。

### 验收读数

- 单测档：`node --test docs/batches/2026-11-19-qwen4max-row-and-startup-fallback.test.mjs` ⇒ `tests 16 / pass 16 / fail 0`。红侧在场：量级守卫给出 1030K 声明时告警一次（阈值内不告警）；标题生成给出正常预算的对照一次（矛盾预算零出网）；同一 run 连响三次一行日志、换 run 再一行。
- 新增集成用例：`node --test test/integration/budget-contradiction-startup.test.mjs` ⇒ `tests 2 / pass 2 / fail 0`。
- 仓根全量集成面（`node test/run.mjs`）：`tests 230 / pass 230 / fail 0`（首次全量有 3 红，全在 `anthropic-tool-roundtrip`，即上面那处清单外改动的来由；修后复跑全绿）。
- 无宿主回调、无端侧改动：矛盾态上的用户可见面 = 拒发报文（`context_overflow` / `budget_contradiction`）+ 恢复的 UI + 日志；三端共用核内一处派生。

### 审计与评审轮次、终态

- 内部审计（读只 divergence audit，1 轮）：2 条偏差 —— ① 设计档 §2.1 ∥ §2.2.1 的 advisor 派生句与 §2.4 及代码相反（🟡，设计档不是我本轮放行的笔）② 新建集成用例档 ∥ `test/RTM.md` ∥ `test/rtm/loop.md` 不在 §2 机读清单（🔵，正文有授权）。清单外 `anthropic-tool-roundtrip` 改动被判「已交代、不算越界」。
- 内部代码评审（advisor `type=code`，1 轮）：🔴 0 · 🟡 3（非 must-fix）· 🔵 2。两条落盘修：用例标题重复词改为「首条发送被可读的配置拒绝」；`announceBudgetContradiction` 的行注补「调用点只有 `prepareRun` 一处、导出面供单测驱动同 run 去重」。
- 自修轮次：1 轮（上面两条）。终态 = clean（🔴 0，两条 🟡 属设计档的笔/记录面，交付侧无可改之处）。

### 落地核对

- `docs/core/design/CONTEXT-COMPACTION.md` §2.1：原文「`advisorContextBudget(provider)`（`thincoder-core/advisor/compaction.mjs`）自算 `usableWindow(spec.context, outputReserve(provider, spec))`：它按自身模型的窗口现算评审预算，没有 workMode 这个输入维度，也不看主会话的槽。」——本批按同档 §2.4「`advisorContextBudget` 同走这一处，不另立第二套处置」把代码改成经 `requestBudget`（含夹点）；该句因此不再逐字描述代码的调用形（语义量不变：同一窗口、同一算法、仍不参与 workMode）。设计档我不改，报给设计档作者处置。
- `docs/core/design/CONTEXT-COMPACTION.md` §2.2.1：原文「同一个函数还服务 `advisorContextBudget`（`thincoder-core/advisor/compaction.mjs`），它传自己的模型窗口，absent 档按服务端默认输出取较小者这一支在那儿一并生效。」——同上，advisor 现在经 `requestBudget`，不再直调那个函数；语义（自己的模型窗口 ∥ absent 档取较小者）仍成立。
- `docs/core/design/CONTEXT-COMPACTION.md` §2.4：「状态行的越线告警同时恒亮：判据是 `tokens >= threshold`（§2.5），夹住态上它恒成立。」——实现上它只在 auto 档恒成立：`contextUsage` 的 `threshold` 取 `agent?._ctxBasis?.threshold ?? resolveCompactThreshold(agent?.config?.agent?.compactThreshold, …).value`，用户配了显式 `compactThreshold` 时 `tokens >= threshold` 不恒成立（这是 §2.5「显示与判定同基准」要求的口径）。**待裁**：改设计档（把「恒亮」限定为 auto 档）∥ 改代码（矛盾态上让 `contextUsage.threshold` 取两者较小者）。我不自行选边。

## §6 验证与收口（父代理）

## 交付核验

| # | 需求 | 结果 | 核验依据 |
|---|---|---|---|
| 1 | `qwen4-max` 进 `MODEL_SPECS` | 完成 | 本批单测“需求1”确认命中表行，不走回落 |
| 2 | 未知模型回落窗改 256K | 完成 | 本批单测“需求2”确认 `262,144 / 32,000` |
| 3 | 配置矛盾不退出、可进 UI、请求仍被守卫拒绝 | 完成 | CLI 58-1/58-2 与单测各守卫面均通过 |

父侧实跑命令与结果：

- `node --test docs/batches/2026-11-19-qwen4max-row-and-startup-fallback.test.mjs`：16/16 通过。
- `node --test test/integration/budget-contradiction-startup.test.mjs`：2/2 通过。
- `node test/run.mjs`：230/230 通过，0 失败。

## 落地核对

设计席 `#38` 已修正 `docs/core/design/CONTEXT-COMPACTION.md` 三处偏差，父侧读回确认：

- §2.1 改为 advisor 经 `requestBudget(provider)` 按自身模型窗口派生。
- §2.2.1 与当前调用关系同步。
- §2.4 的“恒亮”限定为自动阈值档；显式 `compactThreshold` 仍读用户配置，矛盾由日志、提醒和拒发报文告知。

代码无需追加修改。

## 清单外改动处置

- `test/integration/anthropic-tool-roundtrip.test.mjs` 的夹具显式固定 128K 窗口，避免回落窗变化破坏原测试前提；全量集成已复跑通过。
- `test/RTM.md`、`test/rtm/loop.md` 与新集成用例在 §2 正文已有授权，但未进入机读清单；已在 §5 披露，本批不按越界处理。
- 本批新增集成用例为 CLI 58-1、CLI 58-2；全量测试的 230 是测试执行读数，不作为 RTM 案例数。

## 收口检查

- 文档交付门：PASS。
- 本批单测档在收口时删除，验证命令与读数保留在 §5 和本节。
- 本批无新债。
- 授权记录缺口已如实写入 §4，不补造用户批准。
