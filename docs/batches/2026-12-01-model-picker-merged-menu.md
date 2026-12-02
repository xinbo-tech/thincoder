# 2026-12-01 · model-picker-merged-menu
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户裁定：「现在这个界面models要再点一级进去，多了一跳，不直观，能不能把models表直接展开在那几个设置选项下面，这样可以少一级展开。可以在设置和模型之间分个组，视觉上能分开就行。」。
> 台账 = #113「model-picker-merged-menu」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：AUTO 模式（工具调用自动批准）；授权口径 = 用户当轮指令原文（已录头部来源），无单独批级授权行
批起 sha = 9006afb1e0fe690375d38fd447bd3c54ef55417f
本批条目 = `/model` 三级面压成两级面（模型表就地展开进渠道菜单，`Settings` ∥ `Available models` 两组）。关键判据 = 用户原话「少一级展开」「视觉上能分开」。
- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-12-01
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 设计要点

用户原话两次裁定合并成一条改动：`/model` 由三级面压成两级面，模型候选**就地展开**在设置项下方，用 `Settings` ∥ `Available models` 两个 header 作视觉分组。

**分组为什么用 header 而不是分隔线**：`pickers.mjs` 的 `pickerItems` 只收 `type === "item"`，header 既不参与选中也不参与过滤 —— 拿它当组标签零新机制。**过滤是全局的**：用户敲字时 `pickerItems` 按 `text` 过滤全部 item，设置项会一起消失（清空过滤即回）——这是 picker 的既有语义，本批不改（改它要动通用 picker，代价与收益不成比例）。

**模型表复用既有填充机制**：`loadingRow()` 先占位（`showPicker` 对 0 item 立即 resolve，占位行不能省），`fillAvailableModels()` 在 `Available models` header 之后 splice 真实行，`restoreSelection()` 按 `entryKey` 恢复选中项。这三个函数本来是 L2 的，现由渠道菜单共用，零改动。

**会话当前模型不再单列一行**：原 L2 有 `Current (session): X` header + `X ← keep` 行；就地展开后这占两行且与候选区重复 —— 改成候选行自身带 `← session` 标记（`marker` 字段，渲染在 text 之后）。

**一并删掉两个死函数**：`openModelListForProvider` 与 `buildModelEntriesForProvider` 合并后无任何引用（grep 确认唯一调用点在 `openProviderMenu`），留着就是平行实现。

**行为保持**：Esc 从菜单回 L1（原 L2 Esc 回菜单，现菜单 = 原 L1.5 + L2，Esc 语义跟着层级走）；选中模型 ⇒ 关整个 picker；设置项走完流 ⇒ 重开菜单。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/model-picker.mjs | 合并渠道菜单 + 模型表就地展开；删两个死函数；`loadSessionModels` → `loadProviderModels` 并加 session 标记 |
| docs/core/design/PROVIDER.md | §7.2 三级面 → 两级面（渠道菜单含两组的形状与理由） |
| docs/core/design/PROXY.md | §5 写面表 CLI 行的入口名跟上（L1.5 单渠道菜单 → 渠道菜单 `Settings` 组） |
| docs/batches/2026-12-01-model-picker-merged-menu.test.mjs | 本批单元测试（用完即删） |

## 验收

① 渠道菜单一屏内同时有 `Settings` 组与 `Available models` 组，且**无** `Models…` 项（即少了一级）。
② 模型候选就地填入该组，会话当前模型行带 `← session` 标记。
③ 选中模型 ⇒ `agent.activeModel` 生效且整个 picker 关闭。
④ 设置项仍可用：选 `Set provider proxy…` 走该流，完成后重开菜单（不关整 picker）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `model-picker.mjs` 的 `openProviderMenu`：`proxyState` 在 `for (;;)` 之外求值一次；PROVIDER.md §7.2「菜单本身即该渠道的读数面」 |
| 2 | 🟡 | New | `provider-admin.mjs` 的 `setModelContextFlow` / `setProviderProxyFlow` 中 `name = name`；PROVIDER.md §7.2「不给仍自问——防御面」 |
| 3 | 🟡 | New | `test/integration/tmp-model-picker-merged-menu.test.mjs`；TESTING.md §2.4「文件住错目录或名称无法关联批档时，收口门无法正确履行零留存检查」 |
| 4 | 🔵 | New | `pickers.mjs` 的 `pickerItems` 只按 `text` 过滤；`model-picker.mjs` 的 `fillAvailableModels` 写出的 header 文案「type to filter」 |
| 5 | 🔵 | New | `model-picker.mjs` 的 `loadProviderModels` 头注「一行失败消息本体（M8 长句）」对 catch 分支插入的「(no models — 该渠道不可用)」 |
| 6 | 🔵 | New | `model-picker.mjs` 的 `openProviderMenu` 调 `showPicker(title, entries)` 未给 `defaultIndex` |
| 7 | 🟡 | New | 批档 §4 段内的「## 实施」「## 验证」两节；§5「## §5 实施记录」为空、§1「本批尚无批级授权」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 3

### 轮次 2（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | Fixed | `openProviderMenu` 的 `proxyState` 原在 `for (;;)` 外求值；已移进循环内，反向探针复现后收正 |
| 2 | 🟡 | Fixed | `provider-admin.mjs` 两处 `name = name` 自赋值⇒ `name = se.name`（免选渠道分支原为静默空操作） |
| 3 | 🟡 | Fixed | 单测原住 `test/integration/`，违反 `TESTING.md` §1.2/§2.4；已搬 `docs/batches/` 同名档 |
| 4 | 🔵 | Fixed | §2 曾称「过滤模型名时设置项不被误滤」——不成立；已改为「过滤是全局的」并在 `PROVIDER.md` §7.2 记明 |
| 5 | 🔵 | Fixed | `loadProviderModels` 头注与 catch 分支不符（M8 长句走 `pushLine`）；`splice` 已收进 `headerIdx >= 0` 守卫 |
| 6 | 🔵 | Accepted | 默认光标落设置组首项——候选异步落地前无可指向行；已在 `PROVIDER.md` §7.2 写明为有意取舍 |
| 7 | 🟡 | Fixed | 实施与验证记录原误落 §4，已整块移到 §5；§4 只留批准口径 |

计数：🔴 1 · 🟡 3 · 🔵 3

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | Fixed | `openProviderMenu`：`const proxyState = p.proxyUri ? "proxy" : (p.proxy === true ? "proxy (no uri)" : "direct")` 已在 `for (;;)` 内；PROVIDER.md §7.2「菜单本身即该渠道的读数面」 |
| 2 | 🟡 | Fixed | `setModelContextFlow` / `setProviderProxyFlow` 免选渠道分支现为 `name = se.name`；PROVIDER.md §7.2「给了就跳过选渠道（不给仍自问——防御面…）」 |
| 3 | 🟡 | Fixed | `test/` 下已无 tmp 档；单测居 `docs/batches/2026-12-01-model-picker-merged-menu.test.mjs`；`test/run.mjs`「收集面 = 仓根 test/integration/<name>.test.mjs 单层 glob」 |
| 4 | 🔵 | Accepted | PROVIDER.md §7.2「过滤是全局的：…敲字时设置项也会一起消失，清空过滤即回」+ 批档 §2「这是 picker 的既有语义，本批不改」——理由成立 |
| 5 | 🔵 | Fixed | `loadProviderModels` 头注「失败：header 短标改 `(fetch failed: …)` + 候选区一行 `(no models — 该渠道不可用)`；M8 长句…走 `pushLine`」；`fillAvailableModels` 先 `if (headerIdx < 0) return` |
| 6 | 🔵 | Accepted | PROVIDER.md §7.2「开屏时光标落在设置组首项（模型候选异步落地前没有可指向的模型行）——这是有意的取舍，不是遗漏。」 |
| 7 | 🟡 | Fixed | 「## 实施」「## 验证」两节现居 `## §5 实施记录` 之下，§4 不再承载实施文本 |
| 8 | 🔵 | New | 批档 §2 机读清单仍写「| test/integration/tmp-model-picker-merged-menu.test.mjs | 本批单元测试（用完即删） |」，实际档在 `docs/batches/` |
| 9 | 🔵 | New | `fetchSlotModels` catch：`if (headerIdx >= 0) entries[headerIdx].text = …` 之后 `entries.splice(headerIdx + 1, 0, { type: "item", text: "(no models)", action: "none" })` 仍在守卫外（同形残留） |
| 10 | 🔵 | New | `loadProviderModels` catch 插入行「(no models — 该渠道不可用)」与同面「(no models)」中英混排（语种未统一） |
| 11 | 🟡 | New | 「### 轮次 2（主 agent）」修复声明表住 §3（评审段）；修复证据按段归属属 §5 |
| 12 | 🔵 | New | §1「**自动推进**：未授权 · 本批尚无批级授权」对 §5 状态行「实施完成」与空白 §4，三者未对齐 |

VERDICT: pass
计数：🔴 1（Fixed） · 🟡 4（#2 #3 #7 Fixed · #11 可选 New） · 🔵 7（#4 #6 Accepted · #5 Fixed · #8 #9 #10 #12 New） · 未决 🔴 0

### 轮次 3（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 8 | 🔵 | Fixed | §2 机读清单的测试档路径改为 `docs/batches/2026-12-01-model-picker-merged-menu.test.mjs`（搬档后旧路径已不存在） |
| 9 | 🔵 | Fixed | `fetchSlotModels` 的 `splice` 已收进 `headerIdx >= 0` 守卫（与 `loadProviderModels` ∥ `fillAvailableModels` 同形） |
| 10 | 🔵 | Fixed | 失败行语种统一为 `(no models — provider unavailable)`，与空清单支 `(no models)` 同为英文 |
| 11 | 🟡 | Not an issue | §3 带「# / 严重度 / 状态 / 证据」结论表是 `batch` 工具的 §3 契约（普通模式主 agent 代记评审回结论），非常规证据误置；修复证据另在 §5 |
| 12 | 🔵 | Fixed | §1 授权行改为 AUTO 口径（授权 = 用户当轮指令原文），模板占位同笔填实 |

计数：🔴 0 · 🟡 1（Not an issue）· 🔵 4（全 Fixed）

VERDICT: pass

## §4 用户批准（主 agent）


**批准口径**：AUTO 模式（工具调用自动批准）。授权 = 用户当轮指令原文（已录头部来源行），非推断、非主 agent 自拟——用户明确要「把 models 表直接展开在那几个设置选项下面」「少一级展开」「设置和模型之间分个组，视觉上能分开就行」，本批只做这三件事，未扩范围。

设计取舍的三处补充由主 agent 判断并经评审核过：① 分组用 header（`pickers.mjs` 的 `pickerItems` 只收 `type:"item"`，header 零新机制）；② 会话当前模型改用 `← session` 标记而不是单列一行；③ 默认光标落设置组首项（候选异步落地前无可指向行）。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

`model-picker.mjs`：`openProviderMenu` 重建为「设置组 + 模型组」一屏（`Settings` header → 三个写面项 → `Available models` header → `loadingRow()`），标题改携 `name — baseURL`；进入即 `loadProviderModels(...)` 拉取填充；`switch` ⇒ `selectModel` 后返 true 关整个 picker，三个设置项走完流后 `continue` 重开菜单。`loadSessionModels` 更名 `loadProviderModels`，去掉「已列行」过滤，改为候选行带 `← session` 标记。删除 `openModelListForProvider` 与 `buildModelEntriesForProvider`（合并后零引用）。头注三处旧口径同步为「渠道菜单」「两级面」。

三行现况（`has key` ∥ `ctx …` ∥ 代理生效态）全部在菜单循环内现算——写面就地改同一对象，循环重开即新值（评审 #1 所指的滞后在循环外求值时发生）。

`PROVIDER.md` §7.2：标题改「菜单层级（名词优先 · 两级）」，L1.5/L2 两行并成「渠道菜单」一条，裁定段补第二次裁定与默认光标取舍。`PROXY.md` §5：CLI 行入口名与说明跟上。`provider-admin.mjs`：`setModelContextFlow` ∥ `setProviderProxyFlow` 的免选渠道分支 `name = name`（自赋值——选完渠道即静默结束、盘上零变）改 `name = se.name`；该档不在本批改动集内，是前批遗留，而本批重写的 §7.2 正在为它作保。

## 验证

本批单测 `docs/batches/2026-12-01-model-picker-merged-menu.test.mjs`（收口前删除）**3/3 绿**：菜单一屏两组且无 `Models…` 项 ∥ 候选就地填入且当前模型带 `← session` 且选中即关整个 picker ∥ 设置项走该流后重开菜单。`listModels` 走真 `GET {baseURL}/models`（本地 http 服务，不桩）。

既有回归 `model-picker-provider-freshness`（CLI 39-1 ∥ 40-1）**2/2 绿**。`node --check` OK。`doc_check` gate **PASS**。

**两处已修的自身失误**：① 单测首轮 3/3 全红——桩里直接造 `agent.providers`，但 `/model` 打开时 `reloadProviders(agent)` 会按真配置路径重读盘面并覆盖它；渠道必须真写在缝定的 config 里（`_setConfigPathForTest`）。② 单测最初落在 `test/integration/`，违反 `TESTING.md` §1.2/§2.4（批次单元测试住批档同目录、不进集成收集面），已搬到 `docs/batches/`。

**反向探针（评审 #1 的修复证据）**：将 `proxyState` 临时移回循环外重跑，单测第 3 例以 `Set provider proxy… (direct)` 失败（改完代理后重开菜单仍写旧值）——断言在它该失败的地方失败过；恢复后 3/3 绿。

## §6 验证与收口（父代理）

## 交付

`/model` 由三级面压成两级面：渠道菜单一屏内 `Settings`（三个写面项）+ `Available models`（候选就地展开、当前模型带 `← session` 标记），`Models…` 那一跳没了。改动面 = `model-picker.mjs`（合并菜单、删两个死函数、`loadSessionModels` → `loadProviderModels`）+ `provider-admin.mjs`（免选渠道分支 `name = name` 自赋值修正）+ `PROVIDER.md` §7.2 ∥ `PROXY.md` §5。

## 验证与收口

- 本批单测 **3/3 绿**（`docs/batches/2026-12-01-model-picker-merged-menu.test.mjs`，收口前已删除）；其中一条断言做过**反向探针**：把 `proxyState` 移回循环外时它以「改完代理后重开菜单的读数必须刷新，实际：Set provider proxy… (direct)」失败，恢复后转绿。
- 既有回归 `model-picker-provider-freshness`（CLI 39-1 ∥ 40-1）**2/2 绿**。
- `doc_check` gate **PASS**。
- 评审两轮：轮 1 `changes-required`（1🔴 · 3🟡 · 3🔵，7 条全处置），轮 2 `pass`（新增 5 条：4 Fixed · 1 Not an issue）。

## 集成集读数与一处必须上报的回归

集成集 `node test/run.mjs` **280 项：275 通过 / 5 失败**。5 项失败全部是同一根因，且**与本批改动无关**：

`thincoder-core/rules.mjs` 第 216 行 `const PATH_TOOLS = new Set([...FILE_MUTATORS, …])` 在模块初始化期读 `FILE_MUTATORS`，而 `agent/helpers.mjs` 再出口 `agent/offload.mjs`，后者 `import { configDir } from "../config.mjs"` —— 环为 `helpers → offload → config → rules → helpers`。闭合这条环的边 `config.mjs` 的 `import { mergeFileRules } from "./rules.mjs"` **是批 #109 引入的**（`git diff` 该行为 `+` 行），落在 `rules.mjs` 未被修改的前提下：单独 `import rules.mjs` / `config.mjs` 都正常，单独 `import agent/helpers.mjs` 即抛 `ReferenceError: Cannot access 'FILE_MUTATORS' before initialization`。

失败面：`batch-live-batch-lock` · `batchdoc-reuse-guard` · `browser-session-state` · `git-commit-untracked-path` · `subagent-ssh-face`（全部经 `helpers` 进入该环）。本批只动 `model-picker.mjs` ∥ `provider-admin.mjs` ∥ 两份设计档，不在此环上。

**处置**：不在本批夹带修（本批对象是菜单层级），另开批次打断该环；修好前集成集这 5 项一直是红的，不按「他人既有失败」归零。

## 边界

本批未做：`/config` 等其它 provider 入口未动；slot 面（`pickModelForSlot`）的两级流程原样保留（红线：subagent/advisor 覆盖语义独立）。过滤仍是全局的（`pickers.mjs` 既有语义，本批不改）。
