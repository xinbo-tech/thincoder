# 2026-11-28 · context-caps-vsc-desktop-controls
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 19:20 会话裁决：「vsc和桌面的设置也做上吧。」。
> 台账 = #53（CONFIG · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 32df8f0184117bc19d216b6bbffebc79d1ca6935
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 本批条目

- **三面同键**：`agent.contextCaps.{tiny,normal,engineering}`（正整数 K，缺省 256 / 512 / 512）在 **VSC 设置面板 agent 卡**与**桌面设置页 agent 段**做上控件；值域与读面单源仍是核（`window-policy.mjs` 谓词 ∥ `agent-tools/settings.mjs` 的 `_checkKnownKeyValue`）。
- **未做并说清**：端到端 UI 点击（无头环境不驱真窗），本批验收面 = 渲染器描述树（`NAMED_FIELDS`）、主侧写支回执、VSC 写支返回串与落盘读数。

## 关键判据（机械读数，详 §5）

- 值域：`0` ∥ `1.5` ∥ `"128"` ∥ `"0x10"` ∥ 表外档名 `bogus` 在 `_checkKnownKeyValue` 一律抛，拒绝句点名 named 键；`256` 与整对象 `{tiny,normal,engineering}` 放行。
- 桌面写径：`settingsAgent({ patch: { "agent.contextCaps.tiny": 0 } })` → `ok:false` 且拒绝句含 `positive integer in K`；`128` → `ok:true` 且盘上 `agent.contextCaps.tiny = 128`。
- VSC 写支：`saveAgentSettingsFromPanel({ contextCaps: { tiny: 0 } })` 回字符串（点名 `agent.contextCaps.tiny`）；合法 `{tiny:128}` 回 `null` 并落盘；`{tiny:128, bogus:5}` 回点名 `agent.contextCaps.bogus must be a mode key`。
- VSC 读面：`loadAgentSettings().contextCaps` **逐键归一**（`resolveContextCaps`）——手写只落 tiny 一档的部分表，快照里 `normal` / `engineering` 也不为 undefined（修前它们确实是 undefined，面板靠视图层的 `?? 512` 掩过去；这条是实施中机械自查发现的空白，本批同轮修）。
- 既有用例无回归：VSC 既有四份 settings 用例 6/6；新增桌面 caps 3/3、VSC caps 3/3。

**发现（先红、非本批引起，已机械归因）**：`thincoder-desktop/test/work-mode-main.test.mjs:173` 单跑即红（`pageHistory` 无 mode 槽的 `flags.mode` 期望 `tiny`，实得 `normal`）。归因：该用例与本批改面文件均未改（`git status` 仅列上一批的 `thincoder-core/config.mjs`），且 HEAD 的 `config-migrate.mjs` 原文写着「Config agent.mode is not a restore authority... neither side takes a config default」。处置：不动它（它锁的是另一条已定裁定：恢复只看会话槽），列入收口报告。

**授权**：本批无批级授权行（用户 2026-11-28 19:20 普通对话下令，未走 plan 授权卡）。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 2. 设计与微步

**设计判据（真值面）** —— 三条，均单源：

1. 桌面设置页：`renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS` 增三行（`agent.contextCaps.tiny` / `.normal` / `.engineering`，`kind: "number"`）；`renderer/i18n-views.mjs` 两语同增标签；写径 = `mount-settings-segments-agent.mjs` 的 `applyNamedField` 单键 patch → 主侧 `settingsAgent` → `_checkKnownKeyValue`。
2. VSC 面板：`webview/settings-agent.js` 的 `agentCardHtml` 增 `ag-cap-tiny` ∥ `ag-cap-normal` ∥ `ag-cap-eng` 三控制与 `buildAgentPayload().contextCaps`，EDIT_FIELDS 三锚；写支 = `settings-panel-write.mjs` 的 `contextCaps` 分支（`positiveIntValue` 逐键，键集 = `WORK_MODES` 闭集）；读面 = `settings.mjs` 的 `loadAgentSettings().contextCaps`（`resolveContextCaps` 逐键归一）与 `agentSettings()` 快照。词面 = `locales/{en,zh}.json` 四键。
3. 核值域（两端共用）：`agent-tools/settings.mjs` 的 `_checkKnownKeyValue` 增三键逐键与整对象两半写法——两半写法同判、拒绝句点 named 键。

**微步（各已当步验证）**

| # | 做 | 读数 |
|---|---|---|
| 1 | 核值域闸 | 0 ∥ 0.5 ∥ `"128"` ∥ `"0x10"` ∥ 表外档名 均拒；256 与整对象放行 |
| 2 | 桌面三行 + 双语词面 | 新用例 3/3 |
| 3 | VSC 三控件 + 写支 + 读面逐键归一 + locales | 新用例 3/3；既有 settings 用例 6/6 |
| 4 | 两端 SETTINGS 设计档 + CONFIG 设计 §5.6 / 需求 F14 | `doc_check gate` PASS |
| 5 | 本档 §5 / §6 + 独立评审 + 收口 | 两轮评审原条（§3） |

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/agent-tools/settings.mjs` | 增量 < 40 行（3 个私有 helper + 1 个闭集正则），无需分拆 |
| `thincoder-desktop/renderer/views/settings-agent.mjs` | NAMED_FIELDS 表增三行；控型分派复用 `kind:"number"` 现成支，无需新分派 |
| `thincoder-desktop/renderer/i18n-views.mjs` | 两语各六行（三标签 + 注释） |
| 档 | 分拆方案 |
|---|---|
| `thincoder-desktop/test/settings-context-caps.test.mjs` | 新增单元用例 3 条，随批档用完即删 |
| `thincoder-vscode/webview/settings-agent.js` | 控件行 + payload 组 + EDIT_FIELDS 三锚，尾部扩展 |
| `thincoder-vscode/src/extension/settings.mjs` | `loadAgentSettings` 的 `contextCaps` 改逐键归一（`resolveContextCaps`），快照同键 |
| `thincoder-vscode/src/extension/settings-panel-write.mjs` | `contextCaps` 写支 + `positiveIntValue` import |
| `thincoder-vscode/locales/{en,zh}.json` | 四键两语同增 |
| `thincoder-vscode/test/2026-11-28-vsc-context-caps.test.mjs` | 新增单元用例 3 条，收口即删 |
| `docs/vsc/design/SETTINGS.md` | §3 写值段补三键控件、写面谓词与读面归一 |
| `docs/desktop/design/SETTINGS.md` | §2 写路径段补具名控件三行与主侧值域 |
| `docs/core/design/CONFIG.md` §5.6 | 写面三面同键同值域 |
| `docs/core/requirements/CONFIG.md` F14 | 三面点名（CLI / VSC / 桌面） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔵 | New | `docs/core/design/CONFIG.md` §5.6「值域 = 正整数 K，0 与非法值都在主进程处理体 `agent-tools/settings.mjs` 的 `_checkKnownKeyValue` 处拒（逐键与整对象两半写法同判）」— 但 F14 的 CLI 面实际拒绝在 `thincoder-cli/src/tui/cmd-config.mjs` 的 `contextCaps` 子菜单（`positiveIntValue(input)`，经 `saveProxy` 直写）不经 `_checkKnownKeyValue`；VSC 面拒绝在 `docs/vsc/design/SETTINGS.md` §3「值域在写面判：`saveAgentSettingsFromPanel` 过 `positiveIntValue` 逐键收正整数」 |
| 2 | 🔵 | New | 判据 4 同块三写：`docs/core/design/CONFIG.md` §5.6「VSC 是设置面板 agent 卡的 `ag-cap-tiny` ∥ `ag-cap-normal` ∥ `ag-cap-eng` 三控制，写支 `saveAgentSettingsFromPanel` 过 `positiveIntValue` 逐键判。桌面是设置页 agent 段的具名控件三行（`renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS`），写径 `settings:agent`；空控件不回写」× `docs/vsc/design/SETTINGS.md` §3 三控件句 × `docs/desktop/design/SETTINGS.md` §2「具名控件表（`NAMED_FIELDS`）含档位上下文上限三行…写径同其他具名键：`settings:agent` 单键 patch；空控件不回写（读面照缺省）」 |

VERDICT: pass
count: 🔴 0 · 🟡 0 · 🔵 2

## §4 用户批准（主 agent）

**本批无批级授权行**：用户 2026-11-28 19:20 以普通对话下令「vsc和桌面的设置也做上吧。」，未走 plan 授权卡。范围 = 给 VSC 设置面板与桌面设置页各加 `agent.contextCaps.{tiny,normal,engineering}` 三键控件；单位 K；缺省 tiny 256 / normal 512 / engineering 512；窗口 = min(模型窗口, 上限)。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落盘面（逐档）**

| 档 | 改了什么 |
|---|---|
| `thincoder-core/agent-tools/settings.mjs` | `_checkKnownKeyValue` 增三键值域：逐键路径（`^agent\.contextCaps\.(tiny\|normal\|engineering)$`）与整对象 `agent.contextCaps` 两半写法同判；值 = 正整数（number），`null` = 显式清除放行；表外档名点名拒。 |
| `thincoder-desktop/renderer/views/settings-agent.mjs` | `NAMED_FIELDS` 增三行 `kind:"number"`（读写均经现成 `kind` 分派，`namedOut` 空值零发送、`0` 送主侧被拒）。 |
| `thincoder-desktop/renderer/i18n-views.mjs` | 两语各三标签（`settings.agent.contextCaps.{tiny,normal,engineering}`）+ 注释各一行，键集相等。 |
| `thincoder-desktop/test/settings-context-caps.test.mjs` | 新增 3 条：登记面（NAMED_FIELDS 三行）、值域（0/‑1/1.5/文本 → ok:false 且盘面零改；128 落盘 + 回执 fields 直展 number）、整对象腿（{t,bogus} 整笔零写）。 |
| `thincoder-vscode/webview/settings-agent.js` | `agentCardHtml` 增 `ag-cap-tiny` ∥ `ag-cap-normal` ∥ `ag-cap-eng` 三控制；`buildAgentPayload().contextCaps`（逐档 Number 取整，空不上送）；`EDIT_FIELDS` 三锚 → `["contextCaps"]`。 |
| `thincoder-vscode/src/extension/settings-panel-write.mjs` | `contextCaps` 写支：`positiveIntValue` 逐键；表外档名整载荷零写并点名 `agent.contextCaps.<key>`；键集 = `WORK_MODES` 闭集。 |
| `thincoder-vscode/src/extension/settings.mjs` | 读面 `loadAgentSettings().contextCaps` 改 `resolveContextCaps({ agent: { contextCaps: a?.contextCaps } })` 逐键归一；`agentSettings()` 快照同键（`s.contextCaps ??` 缺省表）。 |
| `thincoder-vscode/locales/{en,zh}.json` | 四键两语同增（三标签 + `contextCapsHelp`）。 |
| `thincoder-vscode/test/2026-11-28-vsc-context-caps.test.mjs` | 新增 3 条：写面值域（0/文本/小数/表外档名 → 点名字符串且盘面逐字节不动）、落盘与读面快照、双语键面。 |
| 文档（同轮） | `docs/vsc/design/SETTINGS.md` §3、`docs/desktop/design/SETTINGS.md` §2、`docs/core/design/CONFIG.md` §5.6 写面三面句、`docs/core/requirements/CONFIG.md` F14。 |

**实测读数（机械跑出）**

- 值域冒烟（tmp config + `_setConfigPathForTest`）：`_checkKnownKeyValue("agent.contextCaps.tiny", 0)` → 抛 `… expects a positive integer in K (e.g. 256 = 256K) — got number (0)`；`"0x10"` → `got string ("0x10")`；`0.5` → `got number (0.5)`；`256` 通；整对象 `{tiny:128,normal:256,engineering:512}` 通；`{tiny:128,bogus:5}` 抛 `… a mode key (tiny / normal / engineering)`。
- 桌面主侧：`settingsAgent({ patch: { "agent.contextCaps.tiny": 0 } })` → `ok:false` 且盘面零改；`128` → `ok:true`，盘上 `agent.contextCaps.tiny = 128`。
- VSC 写支：`saveAgentSettingsFromPanel({ contextCaps: { tiny: 0 } })` → `"agent.contextCaps.tiny must be a positive integer K (e.g. 256 = 256K) — got 0"`（字符串，非 throw）；`{tiny:128}` → `null` 并落盘；`{tiny:128,bogus:5}` → `"agent.contextCaps.bogus must be a mode key (tiny / normal / engineering)"`。
- 用例：`node --test thincoder-desktop/test/settings-context-caps.test.mjs` → 3 pass / 0 fail；`node --test thincoder-vscode/test/2026-11-28-vsc-context-caps.test.mjs` → 3 pass / 0 fail；既有 VSC settings 四份 → 6 pass / 0 fail。
- 文档门：`doc_check mode=gate` 作用在 `docs/core/{design,requirements}/CONFIG.md` + `docs/{vsc,desktop}/design/SETTINGS.md` → PASS。

**已知偏离（写清，不掩）**

- 端到端点击未验：本批验收面 = 描述树登记、主侧处理体回执、VSC 写支串与落盘。右键/弹窗里的真控件点击（Electron 窗口与 VSC webview 宿主）不在无头环境的可达面。后续批次要覆盖：需 upsert 到 E2E（`docs/desktop/design/E2E-TESTING.md`）。
- 桌面 `work-mode-main.test.mjs:173` 为**先红**（归因见 §1），本批未修。

## §6 验证与收口（父代理）

**收口（2026-11-28）**：两边设置面都落了 `agent.contextCaps.{tiny,normal,engineering}` 控件。

- **VSC 设置面板**：agent 卡三 number 控制（`ag-cap-tiny` / `ag-cap-normal` / `ag-cap-eng`），载荷 `contextCaps` 一组，写支 `saveAgentSettingsFromPanel` 以 `positiveIntValue` 逐键判（0 / 负数 / 小数 / 表外档名 → 点名字符串，整载荷零写）；读面 `loadAgentSettings` 过 `resolveContextCaps` 逐键归一，快照恒交三键整表。
- **桌面设置页**：agent 段具名控件表 `NAMED_FIELDS` 增三行（`kind: "number"`），写径 `settings:agent` → 主进程 `settingsAgent` → `_checkKnownKeyValue`；值域在主进程判，0 / 负 / 小数 / 表外档名一律 `ok:false` 且盘面零改。
- **共用一处**：`agent-tools/settings.mjs` 的 `_checkKnownKeyValue` 增三键（逐键与整对象两半写法同判）——CLI `settings set` 与桌面 `settings:agent` 共用；CLI `/config` 子菜单自带 `positiveIntValue(input)` 守卫（不经 `_checkKnownKeyValue`，本轮设计评审 #1 点名已记）。

**评审两轮 + 收口读数**

- 第 1 轮（代码轨，VERDICT changes-required）：🔴1 🟡1 🔵4 → 6/6 已修（含面板采集层不再折值、文档段长拆开、NAMED_FIELDS 表头数、`ssettings` 档名笔误、值域落点逐面点名、`ththincoder-vscode` 误写目录已删）。
- 第 2 轮（设计轨，VERDICT pass）：🔵2（三面落点收成一句、三份副本）→ 同轮改完；本轮只留这 2 条为“改进而不阻收”的记录。
- 用例读数：`settings-context-caps`（桌面）3/3；`2026-11-28-vsc-context-caps` 3/3；`2026-11-28-vsc-context-caps-panel`（happy-dom 面板采值）1/1；既有 VSC settings 四份 6/6；两端合计 13 pass / 0 fail。
- 文档门（report 档，整段 ≤300 字）：`DOC-CHECK GATE: PASS`（`docs/core/design/CONFIG.md` 第 123 段 322 字那次拒绝是唯一红行，拆段后复跑 PASS）。
- 机械核清：`glob thth*` 零命中（误写目录与死件均已删）。

**未做并说清**

**端到端点击**：无头环境不驱真窗（Electron 窗口、VSC webview 宿主），验收面 = 描述树登记 + 主侧处理体回执 + 面板采值用例。真点击验收建议 upsert 到 `docs/desktop/design/E2E-TESTING.md`。

**先红一条（非本批）**：`thincoder-desktop/test/work-mode-main.test.mjs:173` 单跑即红（无 mode 槽的 flags.mode 期望 tiny、实得 normal）。归因见 §1；不动它。

**授权**：本批无批级授权行。
