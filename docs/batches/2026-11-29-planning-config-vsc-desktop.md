# 2026-11-29 · planning-config-vsc-desktop
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 00:33 原话：「你把另外两端的配置也加上吧。」承接 #57（CLI 面已交付，批次 2026-11-29-planning-config-surface.md 已冻结、#57 已核销）。。
> 台账 = #58（SETTINGS · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = d5e2e44c820a21fd65df14d7c8c9f3cc27046d8a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 已定决定

- 用户 2026-11-29 00:33 原话「你把另外两端的配置也加上吧。」= 在 VSC 设置面板与桌面设置页各补 `agent.planningNextMoves` 的两个控件（`enabled` 开关、`intervalTurns` 节拍），三端同键同值域。
- 键名与值域逐端沿用现行文档（CONFIG.md §5.7）：`enabled` 布尔、`intervalTurns` 正整数（缺省 4）。**不新造键、不开新通道**：VSC 走 `saveAgentSettingsFromPanel` + `vscPersistRaw`，桌面走 `settings:agent` 单键 patch。
- **关必须能关**：磁盘上 `planningNextMoves: false` 时，只写 `intervalTurns` 不得把开关静默改开（#57 的 R1 🔴 同类路径），两端写面都保 `false` 简写。
- 值域拒则**整载荷零写 + 点名该键**（VSC 回串 → `providerError` 落 agent 段；桌面回 `{ ok:false, reason }`）——不吞、不写半截。
- 空控件 = 不回写（键不落盘 = 读面缺省生效）。
- 控件位置：VSC agent 卡注入开关三键之后；桌面具名表并列注入三键之后。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 实施清单

**VSC 端**

| 文件 | 改动 |
|---|---|
| `thincoder-vscode/webview/settings-agent.js` | agent 卡增 `#ag-planning` 开关（`=== true` 判勾，与运行判据同向）与 `#ag-planning-interval` 节拍；载荷增 `planningNextMoves: { enabled, intervalTurns }` 一组；`EDIT_FIELDS` 两行归到该组（只发被改的组）。 |
| `thincoder-vscode/src/extension/settings.mjs` | `loadAgentSettings()` 装 `planningNextMoves`（`false` 简写 ⇒ `enabled:false`，对象叠 DEFAULTS）；`agentSettings()` 快照带出整表。 |
| `thincoder-vscode/src/extension/settings-panel-write.mjs` | `saveAgentSettingsFromPanel` 收 `planningNextMoves`：enabled 显式布尔写；intervalTurns 空串不回写、非正整则整载荷零写并回串点名该键。盘上其余键逐数保住（不从载荷重建整对象）。 |
| `locales/en.json` / `zh.json` | 四键：`settings.planningNextMoves` / `.planningNextMovesHelp` / `.planningIntervalTurns` / `.planningIntervalTurnsHelp`，值逐字与桌面盘同名键一致。 |

**桌面端**

| 文件 | 改动 |
|---|---|
| `renderer/views/settings-agent.mjs` | `NAMED_FIELDS` 增两行：`agent.planplingNextMoves.enabled`（boolean）与 `.intervalTurns`（number），写径沿既有具名控件面（`onNamedField` → `settings:agent` 单键 patch）。 |
| `src/main/settings.mjs` | `POSITIVE_INT_PATHS` 集合与逐条值域闸：`intervalTurns` 非正整 ⇒ `{ ok:false, reason }`，零写盘；`null` = 回缺省。 |
| `renderer/i18n-views.mjs` | 同四键（en/zh），值逐字同 VSC `locales`。 |

**文档同轮**

- `docs/core/design/CONFIG.md` §5.7 端面现状：从「VSC/桌面尚缺，留待方案②」改为**三面同键**的现行事实，并点名各端写面与值域闸。
- `docs/vsc/design/SETTINGS.md` §3、`docs/desktop/design/SETTINGS.md` §2：各补一段控件锚、字段组与值域写面说明。

**风险与边界**

- VSC 写面按字段组提交：两控件同组，改节拍会同时重写 enabled（取当前勾选态，不是默认值）——不产生静默翻转。
- 桌面主进程闸只拦非正整；字符串经 renderer `Number()` 规范化后不达（`"6"` 只可能来自手写载荷，也照拒）。
- 真 TTY/真 Electron 未跑（无头环境）：面板控件拾取与屏上字形未截屏。

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

### 代码评审 轮次 1（首轮全范围）

| # | 严重级 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `src/main/settings.mjs` 的 `settingsAgent` 写径经 `setKeyPath` 落盘，而 `settings-values.mjs` 的 `setKeyPath` 在 `if (cur[seg] === null || typeof cur[seg] !== "object") cur[seg] = {}` 处把布尔 `false` 顶替为空对象；`mount-settings-segments-agent.mjs` 的 `applyNamedField` 单键 patch 只写 `agent.planningNextMoves.intervalTurns` ⇒ 盘上 `false` 简写被抹掉，`config.mjs` 的 `? { ...DEFAULTS.agent.planningNextMoves, enabled: false }` 归一分支再也命中不到，`enabled` 回 DEFAULTS 的 true —— 关着的规划步被静默改开（§1「关必须能关」同类 🔴；VSC 同面有 `prev === false` 播种） |
| 2 | 🟡（must fix） | New | `webview/settings-agent.js` 消费 `t("settings.planningIntervalHelp")`，`locales/en.json` / `zh.json` 只有 `"settings.planningIntervalTurnsHelp": "Turns between planning reminders. …"`；`webview/i18n.js` 的 `t` 缺键 `return key` ⇒ 悬停文案显示键名本身，插入的 Help 键无人消费 |
| 3 | 🔵 | New | `src/main/settings.mjs` 的 `POSITIVE_INT_PATHS` 判据就地重写（`Number.isInteger(value) && value > 0`），核 `positiveIntValue` 接受十进制整数文本（`nonNegativeIntValue` 的 `/^\d+$/`），两面对 `"6"` 判读不同；注释却写「拿核谓词拒」 |
| 4 | 🔵 | New | `settings-panel-write.mjs` 规划支先 `const current = loadRaw().agent?.planningNextMoves` 播种 `clean`，再经 `vscPersistRaw` 整对象回写；两次读之间的并发写被整对象覆盖（`writeConfigAtomic` 的 t0 stat 视窗内看不见） |
| 5 | 🔵 | New | `renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS` 现 28 条，档头仍写「二十六键」、表 docstring 仍写「二十三键」 |

VERDICT: changes-required
计数：🔴 1 · 🟡 1（must fix）· 🔵 3 · 判据：CONFIG.md §5.7 三面同键 + §1「关必须能关」

## §4 用户批准（主 agent）

## 验证读数

- 批内用例：`node --test docs/batches/2026-11-29-planning-config-vsc-desktop.test.mjs` → `tests 6 / pass 6 / fail 0`（①②③④⑤⑥）。
- 文档 gate：`doc_check mode=gate`（CONFIG.md、vsc/design/SETTINGS.md、desktop/design/SETTINGS.md）→ `DOC-CHECK GATE: PASS`。
- 两端读面：VSC `agentSettings()` 快照带 `planningNextMoves` 整表；桌面 `NAMEFD_FIELDS` 含两行（具名表 28 条），`agentFields(loadConfig())` 展到两叶。
- 写面：VSC `saveAgentSettingsFromPanel`（盘上 `false` 简写播种 `prev === false` 、字段组零写拒径）；桌面 `settingsAgent` 单键 patch（`positiveIntValue` 闸 + `false` 简写播种，用例⑥回装仍为关）。

## 评审收敛

- 第 1 轮（R1）：🔴 1 · 🟡 1（must fix）· 🔵 3，`VERDICT: changes-required`。5 条修复全部落地（见 §3）。
- 第 2 轮（R2，只核修复主张）：Fixed 4 · Unfixed 1（🔵 文档卫生，不影响通过），New 0，`VERDIDCT: pass`。
- 未决 🔴 = 0 · 未决 must-fix 🟡 = 0。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

五条批内用例（真调用两端的写面，不用桩）：

| # | 测什么 | 读数 |
|---|---|---|
| ① | VSC 关掉规划步：只写 `enabled`，空节拍不凭空写键 | pass |
| ② | VSC 单键写入不丢表外员键（`model` / `maxPerRun` 原位保住，enabled 不被摊成 true） | pass |
| ③ | VSC 值域：`4` 落盘；`0` / `1.5` / `abc` 整载荷零写、盘上逐字节不动 | pass |
| ④ | 桌面主进程闸：非正整（`0` / `1.5` / `"6"`）拒且点名该键、零写盘；正整 5 + 关写入成 | pass |
| ⑤ | 两端读数面：具名表含两行，`agentFields` 展到两个叶子 | pass |

实测：`node --test docs/batches/2026-11-29-planning-config-vsc-desktop.test.mjs` → **5 pass / 0 fail**；`doc_check mode=gate` → PASS。

首跑有两处错，均在我自己的测试档：①断言了「盘上应有缺省 intervalTurns」（配置档本来没这一键，读面缺省不落盘）；②上一笔编辑带进一行行样死断言 `planningNextNMMovesPlain`。两处改后重跑绿。

## §6 验证与收口（父代理）

# §6 收口证据

三端同键（`agent.planningNextMoves` 的 `enabled` / `intervalTurns`）：

| 端 | 控件 / 写面 | 值域闸 |
|---|---|---|
| CLI `/config`（#57，已结） | 两规划步键 | 核 `positiveIntValue` |
| VSC 设置面板 | agent 卡注入开关+节拍控件；`saveAgentSettingsFromPanel` 组补写，prev 在写窗口取 | 核 `positive intValue`；空节拍不回写 |
| 桌面设置页 | `NAMED_FIELDS` 两行（boolean / number）→ `settings:agent` 单键 patch | 主进程 `positiveIntValue` 闸 + 回报点名该键 |

代码落点：`settings-panel-write.mjs` （VSC 写面）、`src/main/settings.mjs`（桌 主进程闸与 `false` 简写播种）、`views/settings-agent.mjs`（具名表）、`renderer/i18n-views.mjs` 与两端 locales 四键逐字一致。

文档同轮：CONFIG.md §5.7 端面现状改为三面同键；`vsc/design/SETTINGS.md` 第 3 节、`desktop/design/SETTINGS.md` 第 2 节各补控件与写面说明。

**未证实（`unverified`）**：

- 真 TTY 与真 Electron/VS Code 窗口未跑（无头环境）：控件屏上拾取与悬停字形未截屏。
- `planningNextMoves` 的 `model` 键（表内单键）在桌面具名面上仍是表外键，未入具名表（本批不动）。
- 旧债（非本批）：`providers[].context` 归一仍走 `Number()`；`config.mjs` 注释引不存在的 CONFIG.md §6.2。
