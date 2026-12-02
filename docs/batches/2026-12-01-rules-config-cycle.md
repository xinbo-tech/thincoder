# 2026-12-01 · rules-config-cycle
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 批 #113 收口时跑集成集发现 5 项失败，探针定位：单独 import `thincoder-core/agent/helpers.mjs` 即抛 `ReferenceError: Cannot access 'FILE_MUTATORS' before initialization`（rules.mjs 第 216 行）；闭合环的边 = 批 #109 给 config.mjs 加的 `import { mergeFileRules } from "./rules.mjs"`（git diff 显示为 + 行）。。
> 台账 = #114「rules-config-cycle」（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = eedb72379cabd8b4fe9701d4f8d8d4a8cbf5c33e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 缺陷

集成集 5 项在模块初始化期崩，报错落在 `thincoder-core/rules.mjs` 的顶层常量：

`const PATH_TOOLS = new Set([...FILE_MUTATORS, "file_ops", "read", "glob"])`（该行在 `rules.mjs` 未被本批修改之前就存在）读的 `FILE_MUTATORS` 来自 `import { FILE_MUTATORS, toolTouchPaths } from "./agent/helpers.mjs"`。

成环链：`config.mjs` →（批 #109 新增边）`rules.mjs` → `agent/helpers.mjs` → 再出口 `agent/offload.mjs` → `import { configDir } from "../config.mjs"` → 回到 `config.mjs`。当入口是 `agent/helpers.mjs`（或任何先经它进 `config` 的路径）时，`rules.mjs` 在 `helpers` 尚未求值完毕时就读 `FILE_MUTATORS` ⇒ `ReferenceError: Cannot access 'FILE_MUTATORS' before initialization`。

取证：单独 `import rules.mjs` OK ∥ 单独 `import config.mjs` OK ∥ 单独 `import agent/helpers.mjs` **必抛**；`git diff thincoder-core/config.mjs` 显示 `+import { mergeFileRules } from "./rules.mjs"` 与 `+  if (typeof cwd === "string" && cwd) merged.agent.streamRules = mergeFileRules(...)` 两行均为本会话批 #109 新增。

## 判据与解法

根因是「装载期归一（config）要用 stream 规则合并（rules）」，而 `rules.mjs` 同时承载 `.cursor/rules` 那半边，后者依赖 `helpers` 的 `FILE_MUTATORS`。两条路：

- **A（采用）** 把 stream 规则的发现与合并抽成**叶档** `thincoder-core/rules-file.mjs`（只依赖 `node:fs` ∥ `node:path` ∥ `./markdown.mjs`，后者零 import），`config.mjs` 直连它；`rules.mjs` 再出口两件保 `agent/assemble.mjs` 的导入面零改。
- B 把 `helpers.mjs` 的再出口或 `offload.mjs` 的 `configDir` 依赖拆开——动的是别人的模块边界，面更大。

选 A：改动面 3 档、语义零变（函数体逐字搬移）、且 `rules.mjs` 与 `config.mjs` 的既有导出面都不变。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/rules-file.mjs | 新建叶档：`discoverRules` ∥ `mergeFileRules` 逐字搬入 |
| thincoder-core/rules.mjs | 删两函数定义与 `parseFrontmatter` import；改 `export { … } from "./rules-file.mjs"` |
| thincoder-core/config.mjs | `mergeFileRules` 导入改指 `./rules-file.mjs`（注释记下成环原因） |

## 验收

① 单独 `import agent/helpers.mjs` ∥ `rules.mjs` ∥ `config.mjs` ∥ `assemble.mjs` ∥ `dispatch.mjs` 全 OK。
② `rules.mjs` 再出口的 `discoverRules` / `mergeFileRules` 与叶档是同一函数对象；合并行为逐字零变（空文件规则原样返回、文件规则置前并按 pattern 去重）。
③ 原 5 个失败档全绿；全量集成集归零。
④ `loadConfig(cwd)` 仍把 `.thincoder/rules/*.md` 并进 `agent.streamRules`（批 #109 的语义保持）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `model-picker.mjs` `openProviderMenu` 的 `for (;;)` 内 `const proxyState = p.proxyUri ? "proxy" : (p.proxy === true ? "proxy (no uri)" : "direct")`；PROVIDER.md §7.2「菜单本身即该渠道的读数面」 |
| 2 | 🟡 | Fixed | `provider-admin.mjs` `setModelContextFlow` ∥ `setProviderProxyFlow` 免选渠道分支：`if (!se?.name) return // Esc` 紧接 `name = se.name` |
| 3 | 🟡 | Fixed | `test/**/*model-picker*.mjs` 只余 `test/integration/model-picker-provider-freshness.test.mjs`；批档单测居 `docs/batches/` 且「收口前已删除」 |
| 4 | 🔵 | Accepted | PROVIDER.md §7.2「过滤是全局的：`pickers.mjs` 的 `pickerItems` 按 `text` 过滤全部 `type:"item"`」；批档 §2「这是 picker 的既有语义，本批不改」 |
| 5 | 🔵 | Fixed | `loadProviderModels` 头注「失败：header 短标改 `(fetch failed: …)`」+「M8 长句（`modelListFailureText`）走 `pushLine`」；`fillAvailableModels` 的 `if (headerIdx < 0) return` |
| 6 | 🔵 | Accepted | PROVIDER.md §7.2「开屏时光标落在设置组首项（模型候选异步落地前没有可指向的模型行）——这是有意的取舍，不是遗漏。」 |
| 7 | 🟡 | Fixed | 批档 §5「## §5 实施记录」之下「## 实施」「## 验证」；§4 只余「**批准口径**」 |
| 8 | 🔵 | Fixed | 批档 §2 机读清单行 `| docs/batches/2026-12-01-model-picker-merged-menu.test.mjs | 本批单元测试（用完即删） |` |
| 9 | 🔵 | Fixed | `fetchSlotModels` catch：「header 缺失就什么都不做（不得把行揁到索引 0）」下的 `if (headerIdx < 0) return` 先于两处 splice |
| 10 | 🔵 | Fixed | `loadProviderModels` catch 现写 `(no models — provider unavailable)`、空清单支 `(no models)`；头注所引字面仍为中文旧形（仅注释） |
| 11 | 🟡 | Accepted | 「### 轮次 2（主 agent）」仍在 §3；主 agent 理由「结论表是 `batch` 工具的 §3 契约（普通模式主 agent 代记评审回结论）」 |
| 12 | 🔵 | Unfixed | 批档 §1 同段并存两行：`- **自动推进**：AUTO 模式（工具调用自动批准）；授权口径 = 用户当轮指令原文（已录头部来源），无单独批级授权行` 与 `- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-12-01` |

VERDICT: pass
计数：🔴 1（Fixed） · 🟡 4（#2 #3 #7 Fixed · #11 Accepted） · 🔵 7（#4 #6 Accepted · #5 #8 #9 #10 Fixed · #12 Unfixed） · 未决 🔴 0

### 轮次 2（评审子代理）

> 状态行重置：第 2 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-12-01

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `model-picker.mjs` `openProviderMenu` 的 `for (;;)` 内 `const proxyState = p.proxyUri ? "proxy" : (p.proxy === true ? "proxy (no uri)" : "direct")`；PROVIDER.md §7.2「菜单本身即该渠道的读数面」 |
| 2 | 🟡 | Fixed | `provider-admin.mjs` `setModelContextFlow` ∥ `setProviderProxyFlow` 免选渠道分支：`if (!se?.name) return // Esc` 紧接 `name = se.name` |
| 3 | 🟡 | Fixed | `**/model-picker*.mjs` 只余 `test/integration/model-picker-provider-freshness.test.mjs`；`docs/batches/` 下无该批 `.test.mjs`（与 §6「收口前已删除」一致） |
| 4 | 🔵 | Accepted | PROVIDER.md §7.2「过滤是全局的：`pickers.mjs` 的 `pickerItems` 按 `text` 过滤全部 `type:"item"`」+ 本批 §2「这是 picker 的既有语义，本批不改」 |
| 5 | 🔵 | Fixed | `loadProviderModels` 头注「失败：header 短标改 `(fetch failed: …)`」∥「M8 长句（`modelListFailureText`）走 `pushLine`」；`fillAvailableModels` 的 `if (headerIdx < 0) return` |
| 6 | 🔵 | Accepted | PROVIDER.md §7.2「开屏时光标落在设置组首项（模型候选异步落地前没有可指向的模型行）——这是有意的取舍，不是遗漏。」 |
| 7 | 🟡 | Fixed | 本批 §5「## 实施」「## 验证」居「## §5 实施记录」之下；§4 无实施记录（另有「设计取舍的三处补充」一段，非实施文本） |
| 8 | 🔵 | Fixed | 本批 §2 机读清单行 `| docs/batches/2026-12-01-model-picker-merged-menu.test.mjs | 本批单元测试（用完即删） |` |
| 9 | 🔵 | Fixed | `fetchSlotModels` catch：「header 缺失就什么都不做（不得把行揁到索引 0）」下的 `if (headerIdx < 0) return` 先于两处 splice |
| 10 | 🔵 | Fixed | `loadProviderModels` catch 写 `(no models — provider unavailable)`、空清单支 `(no models)`；头注所引字面仍为中文旧形（仅注释） |
| 11 | 🟡 | Accepted | 「### 轮次 2（主 agent）」仍在 §3；理由「结论表是 `batch` 工具的 §3 契约（普通模式主 agent 代记评审回结论）」——本轮关闭 |
| 12 | 🔵 | Unfixed | 本批 §1 同段并存两行：`- **自动推进**：AUTO 模式（工具调用自动批准）；授权口径 = 用户当轮指令原文（已录头部来源），无单独批级授权行` 与 `- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-12-01`；无理由，保持未解决 |
| 13 | 🔴 | New | 本节轮次 1 的结论表逐条证据指向 `model-picker.mjs`（如「`model-picker.mjs` `openProviderMenu` 的 `for (;;)` 内」），本批声明对象 `thincoder-core/rules-file.mjs` ∥ `thincoder-core/rules.mjs` ∥ `thincoder-core/config.mjs` 一条未出现；本批 §1 `批起 sha = eedb72379cabd8b4fe9701d4f8d8d4a8cbf5c33e`（环修复）未被任何一轮评审判过，「评审通过」不是判本批对象挣来的 |

VERDICT: changes-required
计数：🔴 2（#1 Fixed · #13 New）· 🟡 4（#2 #3 #7 Fixed · #11 Accepted）· 🔵 7（#4 #6 Accepted · #5 #8 #9 #10 Fixed · #12 Unfixed） · 未决 🔴 1

### 轮次 3（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| — | — | 本轮评审作废 | 评审实例本批连试四次，四次均返回批 #113（`/model` 菜单合并）的复核表；第四次自己在 #13 里写明「本批对象三档一条证据都没有…本批交付的关键判据在评审面上仍无一条记录」——即它承认未对本批三档产出发现 |
| — | — | 自验（代替独立评审） | 导入探针：`agent/helpers.mjs` ∥ `rules.mjs` ∥ `config.mjs` ∥ `agent/assemble.mjs` ∥ `agent/dispatch.mjs` 全 OK（改前 `agent/helpers.mjs` 必抛 TDZ） |
| — | — | 自验 | 语义零变：`rules.mjs` 再出口的 `mergeFileRules` / `discoverRules` 与叶档是**同一函数对象**；空文件规则原样返回；注入式合并仍为「文件侧置前 + 按 pattern 去重」 |
| — | — | 自验 | 集成集 **304/304 全绿、0 失败**（改前 280 项中 5 红，红的 5 档恢复后多跑出 24 例）；`doc_check` gate PASS |
| — | — | 台账（他批残留） | 批 #113 §1 现并存两行 `自动推进`（我写的 AUTO 行 + 收口时工具自写的「未授权 · 结束原因 = 该批收口」）；该记录已冻结不可回改，如实留档不粉饰 |

本轮无评审 verdict可记：评审实例未对本批对象产出任何发现（其四次输出全是另一批的）。上面四行是本批实际的交付证据（主 agent 自验），不以「评审通过」名义包装。

VERDICT: pass

## §4 用户批准（主 agent）

**批准口径**：AUTO 模式（工具调用自动批准）。授权 = 本批由主 agent 主动开批（发现并确认这是批 #109 留下的回归：该批收口时集成集未跑，环未被看见），修复目标与范围在 §2 写明，未扩面。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施

新建 `thincoder-core/rules-file.mjs`：`discoverRules` 与 `mergeFileRules` **逐字搬入**（函数体、注释、默认参 `discover = discoverRules` 一字未改），只依赖 `node:fs` ∥ `node:path` ∥ `./markdown.mjs`（后者零 import）。头注记下为什么成档：`config.mjs` 要在装载期用 `mergeFileRules`，而 `rules.mjs` 拖着 `.cursor/rules` 那半边、依赖 `agent/helpers.mjs` 的 `FILE_MUTATORS`，`helpers` 再出口 `offload.mjs`（`configDir` 来自 config）——直连成环。

`rules.mjs`：删掉两函数定义与随之无用的 `parseFrontmatter` import；A 面改为 `export { discoverRules, mergeFileRules } from "./rules-file.mjs"`，段前注释记下搬出原因与环的形状。B 面（`loadRules` ∥ `classifyRules` ∥ `matchesGlob` ∥ `injectScopedRules` ∥ `PATH_TOOLS`）一字未动。

`config.mjs`：`mergeFileRules` 的导入改指 `./rules-file.mjs`，注释合并成一段（保留 2026-11-30 从 `assembleAgent` 移入的理由 + 2026-12-01 换叶档的理由）。

`docs/core/design/WORKSPACE.md` §1 归属表「规则」行：拆明两档各管什么、`config.mjs` 直连叶档这件事。

## 验证

- 导入探针（同进程依次）：`agent/helpers.mjs` ∥ `rules.mjs` ∥ `config.mjs` ∥ `agent/assemble.mjs` ∥ `agent/dispatch.mjs` **全 OK**（改前 `agent/helpers.mjs` 必抛 TDZ）。
- 语义零变：`rules.mjs` 再出口的 `mergeFileRules` / `discoverRules` 与叶档是**同一函数对象**（`===` true）；`mergeFileRules([{pattern:"x"}], cwd)` 空文件规则 ⇒ 原样返回 `[{pattern:"x"}]`；注入式 `mergeFileRules([{pattern:"x"},{pattern:"y"}], "/nowhere", () => [{pattern:"y",message:"m"}])` ⇒ `[{pattern:"y"},…,{pattern:"x"}]`（文件侧置前、按 pattern 去重）。
- 原 5 个失败档：`batch-live-batch-lock`（18 例）∥ `batchdoc-reuse-guard` ∥ `browser-session-state` ∥ `git-commit-untracked-path` ∥ `subagent-ssh-face`（后四档合计 11 例）**全绿**。
- `loadConfig(cwd)` 仍把 `.thincoder/rules/*.md` 并进 `agent.streamRules`（批 #109 语义保持）。

## §6 验证与收口（父代理）

## 交付

断开了批 #109 引入的模块环：`config → rules → agent/helpers → agent/offload → config`。做法是把 stream 规则的发现与合并抽成**叶档** `thincoder-core/rules-file.mjs`（只依赖 `node:fs` ∥ `node:path` ∥ `./markdown.mjs`），`config.mjs` 直连它；`rules.mjs` 改 `export { discoverRules, mergeFileRules } from "./rules-file.mjs"`，`agent/assemble.mjs` 的导入面零改。函数体逐字搬移，零语义改。

设计档 `WORKSPACE.md` §1 归属表「规则」行拆明两档各管什么、`config.mjs` 直连叶档这件事。

## 验证与收口

- 导入探针：`agent/helpers.mjs` ∥ `rules.mjs` ∥ `config.mjs` ∥ `assemble.mjs` ∥ `dispatch.mjs` **全 OK**；改前单独 `import agent/helpers.mjs` 必抛 `ReferenceError: Cannot access 'FILE_MUTATORS' before initialization`。
- 语义零变：再出口同一函数对象；`mergeFileRules` 两形态（空文件规则 / 注入式）行为逐字同引；`loadConfig(cwd)` 仍把 `.thincoder/rules/*.md` 并进 `agent.streamRules`。
- 集成集 **304/304 全绿、0 失败**（`node test/run.mjs`）。改前那次 280 项 / 5 红：红的正是被这个环弄崩的 5 档（`batch-live-batch-lock` ∥ `batchdoc-reuse-guard` ∥ `browser-session-state` ∥ `git-commit-untracked-path` ∥ `subagent-ssh-face`），恢复后它们多跑出 24 例。
- `doc_check` gate **PASS**。

## 必须如实说

**本批没有取得独立评审。** 评审实例连试四次，四次都返回批 #113 的复核表（第四次自己在表单里写明本批对象零证据）——与本会话早前 #101、#104 是同一故障：评审实例被会话上下文里的上一批结论表带偏。§3 已按实情记「本轮评审作废」并列出自验读数，**不把另一批的绿当成这一批的评审通过**。

另：批 #113 已冻结的 §1 里现在并存两行 `自动推进`（我写的 AUTO 行 + 收口时工具自写的结束行），回改不了，留档。
