# 2026-11-21 · context-caps-config
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 提出：自动压缩线与工具过程保留轮数改为可配置。
> 台账 = #2606（CONTEXT-COMPACTION · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 7dbd998809ddf0c8cd06b28dbd9bdcb00f34e20d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论记录

- 用户诉求：把「自动压缩线」与「上下文中保留工具调用数据的轮数」两项改为可配置，压缩线要能从 UI 调整。
- 现状一（压缩线）：键 `agent.compactThreshold` 已存在，且 CLI `/config`、desktop 设置面板、VSCode 设置面板三端都已有编辑落点。缺的是「0 视同未配置」这一语义：core 与 CLI 把 0 当显式值，VSCode 已把 0 当 auto，三端不一致。
- 现状二（保留轮数）：`TOOL_PROCESS_WINDOW = 2` 是硬编码常量，注记明写「常量，不是配置项——用户可调的是预算，这是保留边界」。改它等于推翻该设计裁定。
- 关键结论（已核实）：`splitHistory` 第四参 `protectFrom` = 保护尾起点，值越大保护越少。`{ turn: 轮元素数, msg: 0 }` 经 `flatIndexOf` 落在合法线尾档（`turn > turnCount` 才抛），换算得拍平总条数，等价于「不施加额外保护」。故窗宽为 0 时 `retentionWindowStart` 现有返回 `{ turn: history.length }` 已等价不收紧，压缩照常工作；清理侧 `expiringIndex = 轮记录数 − 0` 取到 `undefined`，天然不删。两侧在 0 上自洽，不存在「全保留关掉压缩」。
- 作废记录：本批讨论早期曾推演出「配 0 必须传 `protectFrom = 0`，否则压缩失效」，并据此提议二选一方案。该推演把 `protectFrom = 0`（保护全部历史）与 `protectFrom = 总条数`（不额外保护）混为一谈，结论错误，已撤回，不作为设计输入。

- **已定决定**：自动压缩线保持键 `agent.compactThreshold`，三端 UI 可调；配置值不存在或为 0 时视同未配置，压缩线回到按其他配置派生的值 · 用户原话：「最终那条线，要改成可以从ui调整，但是我希望配置值不存在或者是0就禁用这个配置，压缩上限让系统根据其他配置自己算。」 · 时间：2026-11-21 11:59
- **已定决定**：工具过程保留轮数改为可配置；配置值为 0 或未配置时所有轮全部保留 · 用户原话：「保留轮数也要改成可配置，配成0或没配置的时候就所有轮全保留。」 · 时间：2026-11-21 11:59

### 待裁

1. 新键 UI 端面范围：CLI `/config`、desktop 设置面板、VSCode 设置面板，做几端。
2. 「未配 = 全保留」是行为变更（升级即生效，原默认 2 轮）；压缩仍照常工作，膨胀由压缩消化。

### 调查

- 库内 = 已查：`TOOL_PROCESS_WINDOW`、`retentionWindowStart`、`protectFrom`、`splitHistory`、`compactThreshold`、`resolveCompactThreshold` → 全部消费点已定位（`turn-tool-process.mjs`、`turn-projection.mjs`、`context.mjs`、`context-degrade.mjs`、`agent-tools/context.mjs`、`token-window.mjs`、`config.mjs`、`window-policy.mjs`、CLI/desktop/VSCode 三端设置面）。
- 库外 = B 类：改动面 = 上述仓内配置键、保留窗逻辑与三端设置面；外部断言 = 零。

- **已定决定**：压缩线（`agent.compactThreshold`）从 UI 可调，配置值不存在或为 0 时禁用该配置、压缩上限由系统按其他配置自算。 · 用户原话：「最终那条线，要改成可以从ui调整，但是我希望配置值不存在或者是0就禁用这个配置，压缩上限让系统根据其他配置自己算。」 · 时间：2026-11-21 12:07
- **已定决定**：工具过程保留轮数改为可配置，配成 0 或未配置时所有轮全保留。 · 用户原话：「保留轮数也要改成可配置，配成0或没配置的时候就所有轮全保留。」 · 时间：2026-11-21 12:07
- **已定决定**：新配置键名定为 `agent.keepToolTurns`（放弃 `toolProcessTurns` 与 `toolRetentionTurns`：内部黑话，用户读不懂）。 · 用户原话：「这个好。」（回应候选 `agent.keepToolTurns` 及其 UI 文案「保留几轮工具记录（0 = 全部保留）」） · 时间：2026-11-21 12:07

- **已定决定**：接受「保留轮数未配置 = 全保留」的破坏性默认：存量配置升级后工具调用不再按轮数清理，线上内容变长、压缩更早触发。用户明示确认。 · 用户原话：「1. 确认，」 · 时间：2026-11-21 12:08
- **已定决定**：新键 `agent.keepToolTurns` 与既有配置项一致，同批给出三端写入面：CLI `/config`、desktop 设置面板、VSCode 设置面板。 · 用户原话：「2.三端」 · 时间：2026-11-21 12:08

## 设计输入（勘查结论，主 agent 已逐字读源）

### 需求已定稿
需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` 已由主 agent 改为目标状态，本轮设计不再改需求档。共六处：§2 压缩线判据、§4 保留窗措辞、§5 两处轮次边界、§10 验收行与两条新增验收。

### 两个参数的语义
- `agent.compactThreshold`：正数 = 显式压缩线；**0 / 缺省 / 负数 = 不覆盖**，按 `policyBudget().threshold` 派生。
- `agent.keepToolTurns`：正数 N = 保留最近 N 轮工具过程；**0 / 缺省 = 全部轮次不删**。

### 判据落点（两处同形，必须同步改）
- `thincoder-core/window-policy.mjs` 的 `resolveCompactThreshold(explicit, modelOrProvider, workMode)`：现行 `if (explicit != null) return { value: explicit, auto: false }` —— 0 被当显式值。
- `thincoder-core/config.mjs` 装载期三档落值：现行 `if (explicitThreshold != null)` —— 同一缺陷。

### 三端 UI 现状（不一致，正是要修的）
- CLI `thincoder-cli/src/tui/cmd-config.mjs`：`agent.compactThreshold` 数值项，输 `auto` 删键回 auto；输 0 会原样写 0 落盘。
- desktop `thincoder-desktop/renderer/views/settings-agent.mjs`：`NAMED_FIELDS` 有 `{ path: "agent.compactThreshold", word: "settings.agent.compactThreshold", kind: "number" }`；i18n 在 `renderer/i18n-views.mjs` 双语两处。**写入侧逻辑未定位，设计席自行查**（`dist-r3` / `dist-r4` 是打包产物，不是源）。
- VSCode `thincoder-vscode/src/extension/settings-panel-write.mjs`：`Number(payload.compactThreshold) || undefined` —— 0 已当 auto，与本次目标一致，但属隐式 falsy 巧合，设计席要判断是显式表达还是保留现状。

### 保留轮数的两条消费路径（0 值的现有行为已核对，无需新分支）
- `thincoder-core/agent/turn-tool-process.mjs` `retentionWindowStart(agent)`：`if (history.length < TOOL_PROCESS_WINDOW) return null`，否则 `{ turn: history.length - TOOL_PROCESS_WINDOW, msg: 0 }`。窗宽取 0 时返回 `{ turn: history.length }`，经 `flatIndexOf` 落在合法线尾档（`turn === turnCount(history)` 合法），换算成拍平总条数 ⇒ `splitHistory` 的 `Math.min(tailStart, protectFrom)` 不变 ⇒ 无额外保护，压缩照常工作。
- `thincoder-core/agent/turn-projection.mjs` `registerCompletedTurn`：`expiringIndex = agent._turns.length - TOOL_PROCESS_WINDOW`，窗宽 0 时索引越界取到 `undefined` ⇒ `expiring` 为 null ⇒ 不删任何轮。
- 结论：0 值两侧天然自洽，**不要把 0 映射成「保护全部历史」**（那会真把压缩关掉）。主 agent 早前的反向推演已作废，见本 §1 上文。

### 三处 protectFromOf 同形（随 `retentionWindowStart` 自动跟随，不需单独改判据）
`thincoder-core/context.mjs`、`thincoder-core/context-degrade.mjs`、`thincoder-core/agent-tools/context.mjs`。

### 设计档需同批更新的位置
`docs/core/design/CONTEXT-COMPACTION.md`：保留窗定义处（现行写死 2 轮与 `{ turn: 外层轮元素数 − TOOL_PROCESS_WINDOW, msg: 0 }`）、常量登记表（现行登记 `TOOL_PROCESS_WINDOW = 2`）、三方共用切点一处、`shrinkOversized` 让路一处。动笔前请重读这几节，不要依赖本段的转述。

### 明确不做
- 不动派生算式常量：`INJECT_HEADROOM_TOKENS = 50000`、`RETAIN_CAP_TOKENS = 262144`、`TINY_WINDOW_CAP = 262144`。
- 不开放单条字符预算 `TOOL_PROCESS_MSG_CHARS = 4000`、单轮 token 预算 `TOOL_PROCESS_TURN_TOKENS = 8000`。
- 不动 tiny 档窗口上限，不动 advisor 评审上下文。
- 不改需求档。

### 未验证项
- desktop 设置面板写入侧对 0 的处理：未读，`unverified`。
- 本轮未执行任何命令（engineering 写闸要求 `project` + 在途行），所有数值为源码字面推算。

## 设计交付验证（主 agent，2026-11-21 12:25）

验证结论：设计内容与需求覆盖相符，可进评审；发现一处缺口，已派设计席 fix 轮补齐。

已逐项核对（读数来源 = 本轮工具输出）：
- 需求档残留：`grep 两轮|2 轮|最近两` 于 `docs/core/requirements/CONTEXT-COMPACTION.md` → `(no matches)`。六处改动已无旧表述。
- 设计档旧判据残留：`grep != null|不为 null|值在场|显式阈` → 只见三端文案表，无旧判据句。
- `TOOL_PROCESS_WINDOW` 全仓引用：仅 `thincoder-core/agent/turn-projection.mjs` 与 `thincoder-core/agent/turn-tool-process.mjs` 两处源文件，其余命中均来自批次记录。设计席「两处 import 列表」判断成立。
- VSCode 控件落点存在性：`glob **/settings-agent.js` 于 `thincoder-vscode` → `webview/settings-agent.js`。
- desktop 写面「零改」判断：`thincoder-desktop/renderer/mount-settings-segments-agent.mjs` 的 `namedOut` 为 `if (raw.trim() === "" || !Number.isFinite(value)) return undefined`，其后 `return entry.scale === undefined ? value : …`。输 0 返回 0，不是 falsy 吞值，与设计席结论一致。

### 缺口（派 fix 轮补齐）

`thincoder-core/config-defaults.mjs` 不在 §2 机读清单内。该文件 `DEFAULTS.agent` 中 `compactThreshold` 处有一条注释说明「为什么不留默认值」，`keepToolTurns` 没有对应说明。缺这条注释，后续维护者可能以为遗漏而补一个 2 进默认值，等于静默推翻本批用户裁定。要求设计席：把该文件加入机读清单，并在设计档与 §2 中明确「`keepToolTurns` 不留默认值」及其理由（缺省即全保留，再留一个 2 就是第二个默认值）。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







### 本批条目（覆盖）

- **条目 A（压缩线 0 = 不配置）**：`agent.compactThreshold` 的判据从「值在场即显式」改为「有限正数才显式」；0 ∥ 负数 ∥ 缺省一律回派生线。三端 UI 写入面同批对齐。落点 = 需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` §2、§10。
- **条目 B（保留轮数可配置）**：新键 `agent.keepToolTurns`，正数 N = 保留最近 N 轮工具过程，0 ∥ 缺省 = 全部轮次不删；`TOOL_PROCESS_WINDOW` 常量退场为派生值。三端 UI 同批给出写入口。落点 = 需求档 §4、§5、§10。



### 设计档落点（`docs/core/design/CONTEXT-COMPACTION.md`）

- §1「保留窗与跨轮清理」：窗宽改为配置键 `agent.keepToolTurns`，写归一单源 `toolProcessWindow(agent)`、0 的两种落点、负数/小数归 0、窗宽不加上限、键不进 `DEFAULTS.agent` 及其理由、三端写面与文案表。
- §1「轮次的跨轮成形」：窗内轮一律写「那几轮」；结构定位改为「保留窗内 = 外层尾数窗宽个轮元素」。
- §1.2 常量登记表：`TOOL_PROCESS_WINDOW = 2` 条目换成 `agent.keepToolTurns` 与 `toolProcessWindow` 两条三问。
- §1.2「已知边界」「两条预算关系」：硬地板宽度由用户定；`TOOL_PROCESS_TURN_TOKENS × 2 < tailBudgetTokens` 改写成不绑常数倍的相对关系。
- §2.2：`「显式」= 有限正数`、判据单源在 `resolveCompactThreshold`、装载期委托同一函数、三端写面与文案表。
- §2.5：阈值那一档一律写「正数 `compactThreshold`」，不写「显式」。
- §6.1 需求落点那条引用按需求档现行措辞重抄（原引「裁掉两轮之前」已不成立）。
- §7.2 残留场景：窗与轮数一律按窗宽写，不点旧常量、不写固定两轮。
- §10 验证：新增两个配置键取值域的验证行。

### 机制设计

**A · 压缩线判据（单源）**

`thincoder-core/window-policy.mjs` 的 `resolveCompactThreshold(explicit, modelOrProvider, workMode)`，现行首行是 `if (explicit != null) return { value: explicit, auto: false }`。

改成「有限正数才算显式」。档内私有归一函数收三类输入：`number` 型有限正数原样返回；非空字符串转数后有限正数返回该数；其余（0 ∥ 负数 ∥ NaN ∥ Infinity ∥ 布尔 ∥ 对象 ∥ null ∥ 空串）返回 `null` 走 auto 支。

`thincoder-core/config.mjs` 装载期的三档落值不再自判，改成一次调用取两个字段：

```text
const r = resolveCompactThreshold(config.agent?.compactThreshold, merged.provider, merged.agent.mode)
merged.agent.compactThreshold         = r.auto ? undefined : r.value
merged.agent.compactThresholdResolved = r.value
merged.agent.compactThresholdAuto     = r.auto
```

存量消费点零改即跟随。`agent/setup.mjs` 与 `token-window.mjs` 都调同一个解析函数；`session-lifecycle.mjs` 与 CLI 三处只在 `compactThresholdAuto` 为真时刷新 `compactThresholdResolved`。

0 落盘后内存面是 `compactThreshold = undefined` + `compactThresholdAuto = true`，显示面因此回到 `(auto)` 并显示派生值。

**B · 保留窗宽（配置键 + 单点归一）**

`thincoder-core/agent/turn-tool-process.mjs` 三处改动：

- 删 `export const TOOL_PROCESS_WINDOW = 2`，连同它那行「常量，不是配置项」的注释——该注记的前提已被用户裁定推翻。
- 新增 `export function toolProcessWindow(agent)`：读 `agent?.config?.agent?.keepToolTurns`，`number` 型有限非负整数取该值；非空字符串转数后同判；其余记 0。0 = 全部轮次原样保留。
- `retentionWindowStart(agent)` 改为 `const keep = toolProcessWindow(agent)`；窗宽 0 时返回 `{ turn: history.length, msg: 0 }`，即合法线尾位置，`flatIndexOf` 给拍平总数，`Math.min(tailStart, protectFrom)` 不变。

`thincoder-core/agent/turn-projection.mjs`：`expiringIndex = agent._turns.length - toolProcessWindow(agent)`；窗宽 0 时下标越界、`?? null` 取到 null，一条不删。

两处 import 列表里的 `TOOL_PROCESS_WINDOW` 换成 `toolProcessWindow`，`turn-tool-process.mjs` 的原路径 re-export 面因此少一个符号。

`thincoder-core/config-defaults.mjs`：`DEFAULTS.agent` 不添 `keepToolTurns` 键，只在表里 `compactThreshold` 那条注释旁边留一条同形的注记，说明这个位置为什么空着。理由：缺省即全保留，表里补一个 2 就是第二个默认值，而 2 正是本批取代掉的旧窗宽；没有这条注记，下一位维护者会当成漏项补回默认值，静默推翻用户裁定。注记按设计档现行节名指路：同表 `compactThreshold` 那条注的是 `CONTEXT-COMPACTION.md §6.17`，本档没有这一节（现行 §1–§10），别照抄那个号。

不动的：`TOOL_PROCESS_MSG_CHARS` ∥ `TOOL_PROCESS_TURN_TOKENS` ∥ `FOLD_HINT_TOKENS` 三个常量、`splitHistory` 签名、三处 `protectFromOf`、`shrinkOversized` 的射程判据（都经 `retentionWindowStart` 自动跟随）。

**C · 三端写面**

- CLI：`/config` 主菜单新增 `agent.keepToolTurns` 数值项（写数值，0 照写）。`agent.compactThreshold` 输 0 后的回显改成「0 = 未配置——压缩线按窗口自算」；`compactThresholdHint` 的显式档文案补「输 0 也回到自动派生」。
- desktop：`NAMED_FIELDS` 增 `{ path: "agent.keepToolTurns", word: "settings.agent.keepToolTurns", kind: "number" }`；`i18n-views.mjs` 双语各加该键，并把 `settings.agent.compactThreshold` 改成「留空或 0 = 自动」。写面零改：`namedOut` 对 `number` 已原样出数（空/非数才零发送），`settings:agent` 的 `{ patch }` 把数值写盘。
- VSCode：`webview/settings-agent.js` 增 `ag-keeptoolturns` 输入框与载荷字段 + `EDIT_FIELDS` 项。两个 locale 各加 `settings.keepToolTurns`、把 `settings.compactThreshold` 改成「留空或 0 = 自动」、把 `settings.compactThresholdHelp` 的「模型窗口的 60%」改成派生口径。
- VSCode 读面：`src/extension/settings.mjs` 的 `loadAgentSettings` 与 push 快照各补 `keepToolTurns`（面板首帧拿不到现值就是一个空控件的假象）。
- VSCode 写面：`settings-panel-write.mjs` 的 `Number(payload.compactThreshold) || undefined` 换成显式判「非正数照写该数、空串才 undefined」。
- 三端一律「输入原样写盘，语义在解析层」；`auto` 字面在 CLI 仍删键（既有行为）。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/window-policy.mjs | — |
| thincoder-core/config.mjs | — |
| thincoder-core/agent/turn-tool-process.mjs | — |
| thincoder-core/agent/turn-projection.mjs | — |
| thincoder-core/config-defaults.mjs | — |
| thincoder-cli/src/tui/cmd-config.mjs | — |
| thincoder-cli/src/tui/config-helpers.mjs | — |
| thincoder-desktop/renderer/views/settings-agent.mjs | — |
| thincoder-desktop/renderer/i18n-views.mjs | — |
| thincoder-vscode/webview/settings-agent.js | — |
| thincoder-vscode/src/extension/settings-panel-write.mjs | — |
| thincoder-vscode/src/extension/settings.mjs | — |
| thincoder-vscode/locales/en.json | — |
| thincoder-vscode/locales/zh.json | — |
| docs/batches/2026-11-21-context-caps-config.test.mjs | — |
```

第二列一律 `—` 是待判项，不是结论：实施席按 `countContentLines` 在动笔前逐档复判，越 500 行的档在本段补写处置（分拆方案，或写明不拆的理由），越过收口线 800 行的按正向形方案点名落步。本设计不预先声称任何一档的行数。

已核的五档远在设计时线内（读数 = 本轮 read 工具报的总行数：`turn-tool-process.mjs` 152 ∥ `turn-projection.mjs` 276 ∥ `config.mjs` 427 ∥ `window-policy.mjs` 245 ∥ `config-defaults.mjs` 101）；其余档未测，按上一句复判。

### 验收对照

| 需求条目 | 判据（读者面） | 落点 |
|---|---|---|
| 需求 §2「显式 agent.compactThreshold 为正数时优先；缺省、0 或负值时按当前有效窗口与完成预留派生」 | `resolveCompactThreshold(0 ∥ undefined ∥ -1, provider, mode)` 三者 `value` 相等且 `auto === true`；`resolveCompactThreshold(300000, …)` 得 `{ value: 300000, auto: false }`。读者 = 单测文件 | 设计档 §2.2 |
| 需求 §10「压缩阈值配 0 与留空得到同一派生值；配正数时压缩线等于该值，不再派生」 | 上一条的两个读数，另加装载期：配置写 0 时 `compactThresholdAuto === true` 且 `compactThreshold === undefined`。读者 = 单测文件 | 设计档 §2.2 |
| 需求 §5「轮次结束后，工具调用与结果按保留轮数 agent.keepToolTurns 留在机读线上…为正数 N 时最近 N 轮原样保留」 | `toolProcessWindow` 对 0 ∥ 缺省给 0、对正数 N 给 N、对负数/小数给 0。读者 = 单测文件 | 设计档 §1 |
| 需求 §10「保留轮数配 0 时，跑过保留窗宽以外的多轮后最早的轮次工具调用仍在线上；配正数 N 时第 N+1 轮登记后最早轮的工具调用被删、其配对结果同删」 | 构造 ≥ N+2 轮后调 `registerCompletedTurn`：窗宽 0 时 `history[0].messages` 里仍有该轮的 `assistant(tool_calls)` 与 `tool`；窗宽 N 时两者都不在，该轮其余消息原对象原序仍在。读者 = 单测文件 | 设计档 §1 |
| 需求 §5「工具调用与结果必须成组移除，不留下孤立配对」 | 同上读数加一条：被删的 `tool` 条数等于被删的 `tool_calls` 条数。读者 = 单测文件 | 设计档 §1 |
| 需求 §4「保留窗每轮裁掉保留轮数之外的旧工具过程」 | 设计档 §6.1 需求落点引的那句已按需求现行措辞重抄，不再写「两轮」。读者 = 设计档 §6.1 | 设计档 §6.1 |
| 需求 §5「该值为 0 或缺省时全部轮次原样保留，不删任何轮次」的默认值面 | `DEFAULTS.agent` 不含 `keepToolTurns` 键（`Object.hasOwn(DEFAULTS.agent, "keepToolTurns") === false`）；补一个默认值进表即判红。读者 = 单测文件 | 设计档 §1「保留窗与跨轮清理」 |

### 关键决策

- **判据单源 = 解析函数，装载期委托它**。否掉的候选：「两处各改一个谓词」——`window-policy.mjs` 与 `config.mjs` 现在就是两份同形判断，正是本批三端不一致的来路；各改一次下一轮还会再漂。
- **0 在解析层收，三端原样写盘**。否掉的候选：「三端把 0 改写成删键」——磁盘上于是有两种同义状态（0 与无键），读的人与下一位改这条链的人都分不出。
- **`TOOL_PROCESS_WINDOW` 常量退场，不留作未配置时的缺省**。否掉的候选：「常量 2 作缺省、配置覆盖它」——用户裁定的缺省是「全保留」，留一个 2 就是第二个默认值，且与用户的话直接矛盾。同一条裁定延伸到默认值表：`DEFAULTS.agent` 也不添这个键，那里只留一条说明为什么空着的注记。
- **窗宽不设上限**。装不下的实情由 `enforceContextFit` 的 `context_overflow` 如实报出并点保留窗；静默把用户配的窗改小是改写执行事实。
- **负数与小数按 0（全保留）**，与 `agent.compactThreshold` 的负数同形。这条是从已定决定推出来的对称（§1 只裁定了压缩线那一侧），按上抛项 1 请用户确认。

### 上抛项与线索

- **[上抛·知会] 1**：`agent.keepToolTurns` 的非法值（负数 ∥ 小数 ∥ 非数值 ∥ 空串）按 0 处理（全部保留），装载期不新增告警。与 `agent.compactThreshold` 的负数规则同形。请用户确认；若要改成告警或拒载，改的是同一个归一函数。
- **[上抛·知会] Lead（不在本批改动面）**：`thincoder-server/src/agent/chat-compact.mjs` 自持 `DEFAULT_COMPACT_THRESHOLD = 100_000` 且函数签名带参数默认 `threshold = DEFAULT_COMPACT_THRESHOLD`，再把 `threshold` 直接喂 `core.compressIfNeeded(compactPad, threshold, …)`。若宿主把配置里的 0 透传给这个参数，0 会被当成显式线（参数默认只在 `undefined` 时生效）。服务端不在本批三端写面内，未改。
- **[上抛·知会] Lead（不在本批改动面）**：`thincoder-vscode/locales` 的 `settings.compactThresholdHelp` 写「模型窗口的 60%」，与设计档 §2.2 已否掉的比例项同形。本批把它改成派生口径（属同一控件的文案），口径本身不改为比例式。

### 未验证项

- 三个端的打包产物（`thincoder-desktop/dist-r3` ∥ `dist-r4`）里的旧口径不算改动面，重建才生效；本批只改源。
- 本席未运行任何命令（工程模式写闸要求 `project` + 在途行）；除 read 工具报的五个总行数外没有其它读数，机检门只跑了文档一侧。
- 单测文件尚未创建（实施轮由 eng-coder 建在批档同目录），本段只点名它的路径与判据。

## §3 设计评审（评审子代理）
## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
