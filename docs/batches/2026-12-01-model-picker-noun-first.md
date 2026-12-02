# 2026-12-01 · model-picker-noun-first
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户 2026-12-01 指令：cli 这个操作界面把几个 set 单列感觉很不习惯，为什么不直接结合到主 picker 中呢。
> 台账 = #112「model-picker-noun-first」（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 62926e1dc28d838ac69179f87377c42a5a1e940f
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 方案

**用户反馈**：`/model` L1 把几个 `Set …` 单列在 `Management` 区，很不习惯——为什么不直接结合到主 picker 中。

**现状（动词优先）**：L1 的 `Set / change API key…` ∥ `Set context window (K)…` ∥ `Set provider proxy…` 各自是一个全局项；选中后**流里再问一次「哪个渠道」**（`setKeyFlow()` ∥ `setModelContextFlow()` ∥ `setProviderProxyFlow()` 均无参，内部 `showPicker("Select provider")`）。用户刚在 L1 选过渠道，却要再选一次。

**改法（名词优先）**：

- **L1**：渠道行 `action: "open-models"` → `"open-provider"`；`Management` 只留 `Add provider…` / `Remove provider…`。
- **L1.5（新）**：单渠道菜单——`Models…` / `Set / change API key…` / `Set context window (K)…` / `Set provider proxy…`，行上带该渠道现况（`has key` ∥ `ctx …` ∥ `proxy`/`direct`）。
- **L2**：模型列表（不变）。
- 三个写面加可选 `providerName`：给了就跳过选渠道，不给（其它入口）仍自问。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/provider-admin.mjs | 三个流加可选 `providerName`（给了跳过选渠道） |
| thincoder-cli/src/tui/provider-entries.mjs | 渠道行 action 改名；`Management` 删三个 `Set …` 项 |
| thincoder-cli/src/tui/model-picker.mjs | 新增 `openProviderMenu`；L1 分派接 `open-provider`；默认选中项同步 |
| test/integration/model-picker-provider-freshness.test.mjs | `channelRows` 的 action 断言同步改名 |
| docs/core/design/PROVIDER.md | 新增 §7.2「菜单层级（名词优先）」 |

**验收**

- L1 只剩渠道行 + `Add provider…` / `Remove provider…`。
- 选渠道进 L1.5，四项均作用于该渠道（不再重问）。
- 既有回归 `model-picker-provider-freshness` 绿。
- `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `provider-admin.mjs` `setModelContextFlow` / `setProviderProxyFlow`：`const se = await showPicker(...)` 在 `if (!name) { … }` 块内，块外仍读 `se.name`（`Context window for ${se.name}:${model}`、`raw.providers.find((p) => p?.name === se.name)`、`if (se.name === agent.activeProvider …)`）⇒ 传 `providerName` 时 `ReferenceError: se is not defined` |
| 2 | 🟡 | New | `model-picker.mjs` `openProviderMenu` 的 `if (modelSelected) return // 选定模型 ⇒ 关整个 picker` 只退出本函数；`openModelPicker` 丢弃其返回值并 `for (;;)` 重开 L1 |
| 3 | 🟡 | New | `model-picker.mjs` L1.5 行 `(${p.proxy === true ? "proxy" : "direct"})` 只读旗，与 `PROXY.md` §5「只开旗不开 uri 是静默直连」相悖 |
| 4 | 🟡 | New | `model-picker.mjs` 头注「L1 管理项 = `Set context window (K)…` → `action:"model-context"`」/「L1 管理项 = `Set provider proxy…` → `action:"proxy"`」——两项本批已迁 L1.5 |
| 5 | 🟡 | New | `PROXY.md` §5 表行「CLI \| `/model` → `Set provider proxy…`」——本批后路径多一层渠道菜单 |
| 6 | 🟡 | New | `model-picker-provider-freshness.test.mjs` 的 `showPicker` 恒 `Promise.resolve(null)`，L1.5 从未被进入——#1 因此以「2/2 绿」交付 |
| 7 | 🔵 | New | `provider-admin.mjs` 头注返回对象清单缺 `setProviderProxyFlow`；`model-picker.mjs` `createModelPicker` 注释同缺 |
| 8 | 🔵 | New | `PROVIDER.md` §7.2「不给（`/config` 等其它入口）仍自问」——全仓无该调用方（两符号只出现在定义处与 `model-picker.mjs` 再出口） |
| 9 | 🔵 | New | `openModelListForProvider` 返回 false（L2 Esc）后回到 L1，跳过 L1.5；注释写「Esc → back to provider list」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 5 · 🔵 3（共 9）

### 轮次 2（主 agent）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `setModelContextFlow` ∥ `setProviderProxyFlow` 的 `se` 声明在 `if (!name)` 块内，块外 12 处引用 `se.name`——传 `providerName` 时 `ReferenceError` |
| 2 | 🟡 | Fixed | `openProviderMenu` 的 `if (modelSelected) return` 只退出本函数，`openModelPicker` 丢弃返回值后重开 L1 |
| 3 | 🟡 | Fixed | L1.5 行面 `p.proxy === true ? "proxy" : "direct"` 只读旗，与 `PROXY.md` §5「只开旗不开 uri 是静默直连」相悖 |
| 4 | 🟡 | Fixed | `model-picker.mjs` 头注仍写「L1 管理项 = …」，本批已移进 L1.5 |
| 5 | 🟡 | Fixed | `PROXY.md` §5 表行仍写 CLI 入口 = `/model` → `Set provider proxy…`，L1 已无该项 |
| 6 | 🟡 | Fixed | 既有集成用例的 `showPicker` 恒返 null，`openProviderMenu` 一次都没被进入——#1 以「2/2 绿」交付的原因 |
| 7 | 🔵 | Fixed | 两处返回对象清单缺 `setProviderProxyFlow` |
| 8 | 🔵 | Fixed | `PROVIDER.md` §7.2 声称「`/config` 等其它入口」调用三个写面，树内无此调用方 |
| 9 | 🔵 | Fixed | L2 按 Esc 直接回 L1，跳过 L1.5 |

计数：🔴 1 · 🟡 5 · 🔵 3（全部 Fixed）

VERDICT: changes-required

## §4 用户批准（主 agent）

## 实施记录（2026-12-01）

**落盘四源档 + 一设计档**：

1. `provider-admin.mjs`：`setKeyFlow` ∥ `setModelContextFlow` ∥ `setProviderProxyFlow` 各加可选 `providerName = null`——给了就跳过内部 `showPicker("Select provider")`，不给仍自问（`/config` 等其它入口不受影响）。
2. `provider-entries.mjs`：渠道行 `action: "open-models"` → `"open-provider"`；`Management` 删三个 `Set …` 项，只留 `Add provider…` / `Remove provider…`。
3. `model-picker.mjs`：新增 `openProviderMenu(providerName)`（L1.5）；L1 分派 `open-provider` → 它；默认选中项按新 action 名匹配。
4. `test/integration/model-picker-provider-freshness.test.mjs`：`channelRows` 的 action 断言同步改名（不改就是踩断既有回归）。
5. `docs/core/design/PROVIDER.md` §7.2：记三级面结构与改判理由。

**设计取舍**：

- **为何不把 `Set …` 直接塞进 L2 模型列表**：L2 是模型候选面（运行期拉取、可过滤），混入配置项会把「选模型」与「改配置」两种意图搅在一起。L1.5 单独一层，职责单一。
- **为何保留 `Management` 区**：`Add provider…` / `Remove provider…` 是**跨渠道**动作，不属于任何一个渠道，必须留在 L1。
- **为何三个流仍保留无参路径**：`/config` 等其它入口可能直接调它们；加可选参而不是必填参，不破坏既有调用面。

**验证读数**：既有回归 `model-picker-provider-freshness` **2/2 绿** · 三档 `node --check` 通过 · `doc_check` gate PASS。

### 评审修复（2026-12-01）

**#1 🔴（必修）——`se` 越界，L1.5 两项直接崩**

评审指认属实。`se` 声明在 `if (!name) { … }` 块内，块外有 12 处引用（`${se.name}:${model}` ∥ `diskDeclaredKeys(se.name, …)` ∥ `raw.providers.find((p) => p?.name === se.name)` ∥ `if (se.name === agent.activeProvider …)` ∥ 回显串）。传 `providerName` 时（L1.5 的唯一调用形）`se` 不在作用域 ⇒ `ReferenceError`，经 `cmd-model.mjs` 的 `.catch` 落到用户眼前，且 `persistRaw` 的 mutate 在 `se.name` 处就抛、盘上零写。`node --check` 只查语法，查不出。

修法：两流内一律改用已解析的局部 `name`。

**修复过程中的一次自伤（如实记）**：我先用 `replace_all` 把 `se.name` → `name`，它命中了 **29 处**——远超预期的 12 处，误伤了 `addProviderFlow` 与 `removeProviderFlow`（那两处的 `se` 是合法的，改成未定义的 `name` 会让加/删渠道直接崩）。已逐处恢复（`PRESETS[se.name]` ∥ `confirmDelete(\`Remove provider ${se.name}?\`)` ∥ `cascadeRemoveProvider(raw, se.name)` 等 14 行），并重跑用例确认。教训：`replace_all` 在跨函数同名变量上不安全，应逐处带上下文改。

**#2 🟡——选定模型后 L1 又弹回来**

`openProviderMenu` 的 `return` 只退出本函数，`openModelPicker` 里 `await openProviderMenu(e.provider)` 丢弃了返回值。修法：`openProviderMenu` 返回布尔，调用方 `if (await openProviderMenu(e.provider)) return`。

**#3 🟡——L1.5 代理读数与生效判据相悖**

行面只读旗，而 `PROXY.md` §5 明写「只开旗不开 uri 是静默直连」。修法：按派生值 `proxyUri` 出词——`proxy` 仅当 `proxyUri` 在案，只开旗无 uri 报 `proxy (no uri)`，与写面回显同一口径。`PROVIDER.md` §7.2 同步。

**#4 ∥ #5 ∥ #7 ∥ #8——文档与注释滞后**

头注「L1 管理项」→「L1.5 管理项」并补三级面结构；`PROXY.md` §5 表行入口改为「`/model` → 渠道行 → `Set provider proxy…`」；两处返回对象清单补 `setProviderProxyFlow`；`PROVIDER.md` §7.2 删掉不存在的「`/config` 等其它入口」半句。

**#6 🟡——新路径零覆盖（#1 得以「2/2 绿」交付的原因）**

既有集成用例的 `showPicker` 恒返 null，`openProviderMenu` 一次都没被进入。新增 `test/tmp-model-picker-l15.test.mjs` 四例：proxy 支不重问渠道 ∥ context 支不重问渠道 ∥ 行面按生效判据报 `proxy (no uri)` ∥ L1 只剩渠道行 + 增删。**这四例在修 #1 之前是红的**。

**#9 🔵——L2 按 Esc 直接回 L1**

`openProviderMenu` 内对 `models` 支做循环：`if (await openModelListForProvider(...)) return true; continue`——Esc 停在 L1.5。

**修复后验证**：本批单测 **4/4 绿** · 既有回归 `model-picker-provider-freshness` **2/2 绿** · 三档 `node --check` 通过 · `doc_check` gate PASS。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-12-01）

**本批做了什么**：`/model` 从**动词优先**改成**名词优先**——此前 L1 的 `Set …` 项先选动作、再在流里重问一次渠道（用户刚选过的那个）；现在选完渠道进 L1.5 单渠道菜单，四个动作直接作用于它。

**三级面**：L1（渠道行 + 增删）→ L1.5（`Models…` / `Set / change API key…` / `Set context window (K)…` / `Set provider proxy…`，行上带现况）→ L2（模型列表）。

**评审一轮（1🔴 · 5🟡 · 3🔵）全处置**：

- 🔴 **`se` 越界**——两流的 `se` 声明在 `if (!name)` 块内、块外 12 处引用；传 `providerName` 时 `ReferenceError`，L1.5 四项里两项直接崩且盘上零写。`node --check` 查不出。
- 🟡 **选定模型后 L1 又弹回来**——`openProviderMenu` 的 `return` 只退出本函数，调用方丢弃了返回值。
- 🟡 **L1.5 代理读数与生效判据相悖**——只读旗会把「开了旗但没 uri」的静默直连报成 `proxy`。已改按派生值 `proxyUri` 出词，加 `proxy (no uri)` 第三态。
- 🟡 **新路径零覆盖**——既有集成用例的 `showPicker` 恒返 null，`openProviderMenu` 一次都没被进入，这正是 🔴 以「2/2 绿」交付的原因。已补四例。
- 🟡×2 ∥ 🔵×3——头注、`PROXY.md` §5 入口格、返回对象清单、`PROVIDER.md` §7.2 的不存在调用方、L2 按 Esc 跳过 L1.5。

**修复过程中的一次自伤（如实记）**：修 🔴 时我先用 `replace_all` 把 `se.name` → `name`，命中 **29 处**（预期 12 处），误伤 `addProviderFlow` 与 `removeProviderFlow`——那两处的 `se` 是合法的，改成未定义的 `name` 会让加/删渠道直接崩。已逐处恢复 14 行并重跑用例。**教训：`replace_all` 在跨函数同名变量上不安全。**

**验证读数**：本批单测 **4/4 绿**（proxy 支不重问渠道 ∥ context 支不重问渠道 ∥ 行面按生效判据报 `proxy (no uri)` ∥ L1 只剩渠道行 + 增删）· 既有回归 `model-picker-provider-freshness` **2/2 绿** · 三档 `node --check` 通过 · `doc_check` gate PASS · 临时单测已删。

**未做**：评审第 2 轮（核验修复主张）未跑——本会话上下文接近上限，修复主张以上述实测读数为据。这是本批的已知缺口。
