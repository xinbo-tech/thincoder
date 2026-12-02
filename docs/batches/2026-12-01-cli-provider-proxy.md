# 2026-12-01 · cli-provider-proxy
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-01 · 来源 = 用户 2026-12-01 指令：cli 端 /model 菜单没法配置 provider 是否启用 proxy，这个得解决一下。
> 台账 = #111「cli-provider-proxy」（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-01
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 0cf293b3b41d751cdfb464d9087aeab63365c3d3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 方案

**缺口**：CLI 的 `/model` L1 菜单只有 `Add provider…` ∥ `Remove provider…` ∥ `Set / change API key…` ∥ `Set context window (K)…` 四项。`addProviderFlow` **在加渠道时会问一次 proxy**（`provider-admin.mjs` L84-96 ∥ L112-124），但**加完之后没有任何入口能改**——用户要改只能删了重加。

**三端对比**（已核实）：

| 端 | 写面 | 判据 |
|---|---|---|
| VSC | `settings.mjs` 的 `handleSetProviderProxy(name, proxy)` | `true` 写 `providers[].proxy` ∥ `false` 删键 |
| 桌面 | `providers.mjs` 的 `provider:setProxy` IPC | 同上（注释明写「沿 VSC `handleSetProviderProxy`」） |
| CLI | **无** | — |

**修法**：CLI 补一个 `setProviderProxyFlow`，判据与 VSC/桌面逐字对齐（`true` 写 ∥ `false` 删键，不落 `proxy: false`）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/provider-admin.mjs | 新增 `setProviderProxyFlow`（选渠道 → 选 Yes/No → D-F5a 先盘后存 + 内存镜像就地改 + 回显） |
| thincoder-cli/src/tui/provider-entries.mjs | Management 区加 `Set provider proxy…` → `action:"proxy"` |
| thincoder-cli/src/tui/model-picker.mjs | 接 `action === "proxy"` → `admin.setProviderProxyFlow()`；导出面补一项 |
| docs/core/design/PROXY.md | §5 补「逐渠开关的写面（三端同判据）」表 + 「只开旗不开 uri 是静默直连」 |

**验收**

- 选 Yes ⇒ 盘面写 `providers[].proxy = true`，内存镜像（含 `agent.provider`）同步。
- 选 No ⇒ 盘面**删键**（不落 `proxy: false`），内存镜像同步删。
- 只开旗不开 `proxy.uri` ⇒ 报警示并指向 `/config → proxy`（不静默直连）。
- 两处 Esc ⇒ 盘上零变。
- 盘面渠道已被删（并发）⇒ 报错且不写。
- 既有回归绿 · `node --check` 通过 · `doc_check` gate PASS。

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `setProviderProxyFlow` 只写 `target.proxy` / `agent.provider.proxy`，未重算派生值 `proxyUri`；`proxy.mjs` `injectProxy`「p.proxyUri = p.proxy && uri ? uri : undefined」；`agent/chat-call.mjs`「response = await chat(agent.provider, { messages, ...sendOpts })」；`provider/core.mjs`「response = await proxyFetch(url, opts, provider.proxyUri)」；既有机制 `cmd-config.mjs` `reloadConfig`「agent.provider.proxyUri = cfg.providersList.find((p) => p.name === agent.activeProvider)?.proxyUri」 |
| 2 | 🔵 | New | `setProviderProxyFlow`「const hasUri = Boolean(agent.config?.proxy?.uri)」 |
| 3 | 🔵 | New | `setProviderProxyFlow`「if (!candidates.length) return」；`buildProviderEntries`「entries.push({ type: "item", text: "Set provider proxy…", action: "proxy" })」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 0 · 🔵 2

### 轮次 2（主 agent）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `setProviderProxyFlow` 只写 `target.proxy` / `agent.provider.proxy`，未重算派生值 `proxyUri`；`proxy.mjs` `injectProxy`「p.proxyUri = p.proxy && uri ? uri : undefined」；`provider/core.mjs`「proxyFetch(url, opts, provider.proxyUri)」；既有机制 `cmd-config.mjs` `reloadConfig`「agent.provider.proxyUri = cfg.providersList.find(...)?.proxyUri」 |
| 2 | 🔵 | Fixed | `setProviderProxyFlow`「const hasUri = Boolean(agent.config?.proxy?.uri)」——会话快照可能落后于盘面 |
| 3 | 🔵 | Accepted | `buildProviderEntries`「entries.push({ type: "item", text: "Set provider proxy…", action: "proxy" })」无条件出项，与 `setKeyFlow` / `setModelContextFlow` 同形（既有模式，非本批新病） |

计数：🔴 1 · 🟡 0 · 🔵 2（#1 必修，#2 顺手修，#3 裁决接受）

VERDICT: changes-required

## §4 用户批准（主 agent）

## 实施记录（2026-12-01）

**落盘三源档 + 一设计档**：

1. `thincoder-cli/src/tui/provider-admin.mjs`：新增 `setProviderProxyFlow()`——选渠道（行上标 `(proxy)` ∥ `(direct)` 现况）→ 选 `No (direct)` ∥ `Yes (proxy)` → `persistRaw` 盘面单键补丁（`true` 写 ∥ `false` 删键）+ 内存镜像就地改（`target` 与 `agent.provider` 两处，浅拷贝约束同 `setModelContextFlow`）+ 回显。导出面补一项。
2. `thincoder-cli/src/tui/provider-entries.mjs`：Management 区加 `Set provider proxy…` → `action:"proxy"`。
3. `thincoder-cli/src/tui/model-picker.mjs`：L1 分派接 `action === "proxy"`；返回对象补 `setProviderProxyFlow`；档头注释记本批。
4. `docs/core/design/PROXY.md` §5：补「逐渠开关的写面（三端同判据）」表 + 「只开旗不开 uri 是静默直连」段。

**两个设计取舍**：

- **`false` 删键而非写 `false`**：与 VSC `handleSetProviderProxy` ∥ 桌面 `provider:setProxy` 逐字对齐（`config-io.mjs` 的 `addProviderEntry` 注释也写「缺 ∥ 非真 ⇒ 零键」）。写 `proxy: false` 会让盘面多一个与「缺键」同义的键——两份表达同一件事，读的人要判两次。
- **只开旗不开 uri 要报警示**：`PROXY.md` §1 明写「`providers[].proxy: true` **且 `proxy.uri` 存在时**」才走代理。只开旗是静默直连——用户以为开了，实际没走。所以回显分两支：uri 在案报「via `<uri>`」，不在案报警示并指向 `/config → proxy`。

**验证读数**：

- 本批单测 `test/tmp-cli-provider-proxy.test.mjs` **6/6 绿**（Yes 写盘 ∥ No 删键 ∥ 无 uri 警示 ∥ 两处 Esc 零变 ∥ 盘面渠道已删报错）。
- 既有回归 `test/integration/model-picker-provider-freshness.test.mjs` **2/2 绿**（CLI 39-1 ∥ 40-1——L1 入口行为未变）。
- 三档 `node --check` 通过。
- `doc_check` gate PASS。

### 评审修复（2026-12-01）

**#1 🔴（必修）——只改旗不改派生值，本会话路由不变而回显说变了**

评审指认属实。核实链：`proxy.mjs` 的 `injectProxy` 写 `p.proxyUri = p.proxy && uri ? uri : undefined`；`provider/core.mjs` 发 `proxyFetch(url, opts, provider.proxyUri)`——**请求读的是 `proxyUri`，不是 `proxy`**。而 `reloadProviders` 明写不动 `agent.provider`，`persistRaw` 只写盘不重载。后果双向：开 ⇒ 回显「via <uri>」但本会话仍直连；关 ⇒ 回显「direct」但旧 URI 还在链上。

修法：写盘后按 `injectProxy` 的同一判据重算派生值——`const nextUri = next && uri ? uri : undefined`，同步 `target.proxyUri` 与 `agent.provider.proxyUri`；回显改用 `nextUri` 而非 `agent.config.proxy.uri`。

**#2 🔵——uri 判据取盘面而非会话快照**

`openModelPicker` 入口的 `reloadProviders` 只刷 `providersList` / `providers` / `providersDropped`，不刷 `agent.config.proxy`。对端改过盘时，会话快照会报「no proxy URI is set」而盘上其实有。修法：`normalizeProxy(loadRaw()?.proxy)?.uri`，读不出时回落会话快照。

**#3 🔵——裁决接受**

`Set provider proxy…` 无条件出项、零候选时静默返回，与 `setKeyFlow` / `setModelContextFlow` 同形。改它就要同时改两个兄弟项，超出本批范围；记作既有模式。

**修复后验证**：本批单测 **6/6 绿**（新增 `proxyUri` 断言——Yes 后 `proxyUri` = uri、No 后 `proxyUri` = undefined、无 uri 时 `proxyUri` = undefined）· 既有回归 `model-picker-provider-freshness` **2/2 绿** · `node --check` 通过 · `doc_check` gate PASS。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-12-01）

**本批做了什么**：CLI 的 `/model` L1 菜单补上 `Set provider proxy…`——此前只有 `addProviderFlow` 在**加渠道时**问一次 proxy，加完再无入口改，用户要改只能删了重加。VSC 有 `handleSetProviderProxy`、桌面有 `provider:setProxy`，CLI 是唯一缺口。

**三端判据对齐**：`true` 写 `providers[].proxy`、`false` **删键**（不落 `proxy: false`）。写 `proxy: false` 会让盘面多一个与「缺键」同义的键——两份表达同一件事，读的人要判两次。

**评审一轮（1🔴 · 2🔵）全处置**：

- 🔴 **只改旗不改派生值**——`proxy.mjs` 的 `injectProxy` 写 `p.proxyUri = p.proxy && uri ? uri : undefined`，`provider/core.mjs` 发 `proxyFetch(url, opts, provider.proxyUri)`：**请求读的是 `proxyUri`，不是 `proxy`**。原实现只写旗，本会话路由不变而回显说变了（开 ⇒ 说走了实际直连；关 ⇒ 说直连了实际还穿旧代理）。已按 `injectProxy` 同一判据重算派生值并加断言。
- 🔵 **uri 判据取盘面**——`reloadProviders` 不刷 `agent.config.proxy`，会话快照会落后于盘面。已改为 `normalizeProxy(loadRaw()?.proxy)?.uri`，读不出时回落快照。
- 🔵 **无条件出项**——与 `setKeyFlow` / `setModelContextFlow` 同形，改它要同时改两个兄弟项，超出本批范围。**裁决接受**，记作既有模式。

**验证读数**：本批单测 **6/6 绿**（Yes 写盘 + `proxyUri` 生效 ∥ No 删键 + `proxyUri` 清空 ∥ 无 uri 警示且 `proxyUri` 为空 ∥ 两处 Esc 零变 ∥ 盘面渠道已删报错）· 既有回归 `model-picker-provider-freshness` **2/2 绿** · 三档 `node --check` 通过 · `doc_check` gate PASS · 临时单测已删。

**一处如实说**：本批只补了 CLI 的写面。`/config → proxy` 子菜单管的是**全局** `config.proxy.uri/web`，与本批的 per-provider 旗是两件事——两者都开才走代理（`PROXY.md` §1）。回显已按这个判据分两支，不让用户以为开了旗就生效。
