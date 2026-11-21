# 2026-11-21 · context-caps-config
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 提出：自动压缩线与工具过程保留轮数改为可配置。
> 台账 = #2606（CONTEXT-COMPACTION · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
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
- 库外 = B 类：改动面 = 仓内配置键、保留窗逻辑、三端设置面与服务端压缩线来源；外部断言 = 零。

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

- **已定决定**：两项参数的非法值在输入面就被拒绝，不落盘后按 0 解释 · 用户原话：「不允许填这些值，输入的时候校验啊！你这都不会吗？」 · 时间：2026-11-21 12:16

这条推翻了设计席 fix 轮前的上抛方案（「负数、小数、非数值一律按 0，装载期不告警」）。主 agent 提出的三选一在前提上就是错的：问题不是「非法值落盘后怎么解释」，而是「非法值根本不该落盘」。

落到需求档的四处：
- §2：`agent.compactThreshold` 输入面只接受空值或非负整数，负数/小数/非数字在输入处拒绝并说明原因。
- §5：`agent.keepToolTurns` 同一条规则。
- §9：绕过输入面的写入（手改配置文件、旧版本落盘的键）不阻断启动，按该项缺省语义取值，装载期告警一条点名键名与取值。这条是兜底，不是主路径——输入面拦得住 UI，拦不住手改文件。
- §10：两条验收——三端输入面拒绝非法值后配置不变且界面说明原因；手改非法值时进程照常启动、告警点名、按缺省语义运行。

设计档与 §2 随之要改的三点：三端写面各加输入校验与拒绝文案；归一函数保留（兜底手改路径），但不再是非法值的主处理路径；装载期告警落在取配置处，点名键与值。

**设计评审第 1 轮（changes-required，7 条）裁定与 fix 要求**

主 agent 已逐条核对需求档、设计档与源代码。Suggestion 列是评审建议，本席逐条裁定接受（#1–#6），#7 判 Not an issue 并在下留证。本轮 fix 按编号执行，回报格式 = `编号 → 改动` 加文件路径与逐字内容。

- #1 成立。§2 补 RTM 增量：写明 `test/rtm/loop.md` 哪些 case 的断言不变（`58-1` 的派生值、`11-1` 的显式正值、`CLI 16` 与本键无关），以及新增哪一条 case 覆盖「配 0 与留空得同一压缩线」与「keepToolTurns 配 0 时旧轮工具调用仍在线上」。
- #2 成立。用 `countContentLines` 把机读清单每一档逐个测完，第二列写结论：≤ 500 写不拆，> 500 写拆分方案。不得用 read 工具的总行数代替。
- #3 成立且优先。`thincoder-core/agent/turn-projection.mjs` 的 `registerCompletedTurn` 现为「const expiringIndex = `agent._turns.length` − 窗宽」再取 `history[expiringIndex]`，正在拿轮记录数组的下标索引机读线；设计档「轮记录与嵌套线并存」那句却写「没有一处拿 `turns[i]` 去对 `history[i]`」。给出两数组的对齐方案（压缩会让轮元素整条移出外层，两者会不等长），并把最终口径同时写进设计档与该函数的机制描述。
- #4 成立。设计档 §10 验证节里那两条新增句保留可判定门槛，删掉三端载荷字段级读数（`ag-keeptoolturns`、返回报文形状一类），那些归 §2。
- #5 成立。设计档 §1.2 三问表补 `warnConfigCountOnce` 条目——§2 已引用它，设计档缺登记。
- #6 处置修正：服务端边界写在过程记录，不写进需求档——需求档只陈述压缩线的 should-be，把「服务端自持 100_000」写进去等于为既有实现开豁免，违反「先例不构成例外」。服务端 `DEFAULT_COMPACT_THRESHOLD = 100_000` 与需求 §2「压缩线 = 输入上限 − 注入余量」不同源，属既有缺陷，待用户裁定是否本批扩范围。设计席本轮不因 #6 改动设计档。
- #7 Not an issue。已查 `thincoder-vscode/package.json`：`contributes.configuration` 存在，其 `properties` 只含 `thincoder.providers`、`thincoder.stopTrace` 等，`compactThreshold` 与 `keepToolTurns` 零命中，故本次改动不触及对外声明面，外部断言仍为零。

本轮不做：不改需求档（#6 那条已由主 agent 落）、不动实现代码、不开新设计范围、不改三端控件方案本身。

### 范围扩增：服务端纳入本批

- **已定决定**：本批扩范围纳入服务端压缩阈值修正。 · 用户原话：「扩」 · 时间：2026-11-21 12:33

服务端 `thincoder-server/src/agent/chat-compact.mjs` 自持 `DEFAULT_COMPACT_THRESHOLD = 100_000`，与需求档 §2「自动压缩线 = 输入上限 − 注入余量，并封顶不超过 262,144」不同源。这是既有缺陷，不是合法口径，本批一并修正。

现状坐标准确到行：

- `chat-compact.mjs` 第 25 行 `export const DEFAULT_COMPACT_THRESHOLD = 100_000`
- `chat-compact.mjs` 第 257 行 `compactTurnHistory` 签名默认值 `threshold = DEFAULT_COMPACT_THRESHOLD`
- `chat-compact.mjs` 第 281 行把该值作为第二实参传给核 `core.compressIfNeeded(compactPad, threshold, …)`
- `chat.mjs` 第 571 行调用 `compactTurnHistory({ … })` **未传 `threshold`**，因此每次落到签名默认

修正方向由设计席定，约束是核与端必须同源：服务端不再自持绝对阈值，改走与核相同的派生入口（`resolveCompactThreshold` ∥ `policyBudget`）。服务端没有 tiny / normal / engineering 三档，取哪一档或另立一档属设计裁定，须在设计档写明理由并覆盖「服务端档位从何而来」。

本条不改变 eng-designer 当前轮（#1–#5 修复）的任务范围；服务端条目由下一轮承接。

### 用户裁定：业务逻辑单源，不许各端自成一套（12:35）

用户原话：「要求它统一业务逻辑，不能各端自成一套。」

落地面：压缩线与保留窗宽的**规则**只有一份实现，三端 UI 与服务端一律消费同源实现，不得各写一套判据、不得各自重算派生值。

- 判据单源：`nonNegativeIntValue` 只定义一次，位于核 `window-policy.mjs`。CLI、desktop、VSCode 的输入面校验必须 import 或经统一通道调用同一份实现，不许复制出第二个等价 if。
- 派生单源：`resolveCompactThreshold` 只在核。任何端不得自己算压缩线，也不得自带百分比或固定值口径。
- 窗宽单源：`toolProcessWindow(agent)` 只在核。任何端不得自己解释 `agent.keepToolTurns` 的取值域。
- 服务端单源：`thincoder-server/src/agent/chat-compact.mjs` 不自持阈值常量，改调核的派生入口。
- 输入面校验仍然要有（用户 12:28 裁定「输入的时候校验」），但校验的实现只有一份；三端负责采集与展示，判定交给同源实现。

验收须能证明单源：改判据一处，三端与服务端行为同步变化；三端不得出现判据的第二份实现。若某端因运行环境无法直接 import 核模块（desktop renderer 是浏览器环境），由设计席裁定统一通道（IPC 或共享模块），理由写进设计档，不许各端自己补一份。

### 下一轮（#8）任务边界：只做服务端，其余不动（12:52）

服务端条目连续两轮挂空。本轮边界收紧，避免再被"下一轮承接"推走。

**本轮唯一任务**：把服务端压缩阈值纳入设计档与 §2。

已定事实（主 agent 逐行读过，不必重查）：

- `thincoder-server/src/agent/chat-compact.mjs` 第 25 行 `export const DEFAULT_COMPACT_THRESHOLD = 100_000`。
- 同档第 257 行 `compactTurnHistory` 签名默认 `threshold = DEFAULT_COMPACT_THRESHOLD`。
- 同档第 281 行作第二实参传给核：`core.compressIfNeeded(compactPad, threshold, {onCompressStart}, {systemPrompt, tools}, signal)`。核接收调用方传入的阈值，不自己现算。
- `thincoder-server/src/agent/chat.mjs` 第 571 行调用 `compactTurnHistory({…})` **未传 `threshold`**，故恒吃 100,000。
- 压缩垫片 `compactPad`（`chat-compact.mjs` 第 270–278 行）是手工构造的伪 agent：`{ history, provider, config: { traces: { enabled: false } }, cwd, tasks: [], _compressFailures, _lastCompressInfo }`，**没有 `config.agent` 段**。

必须裁定并写明理由的三点：

1. 服务端改调核的派生入口后，`workMode` 从哪来。核的 `policyBudget(provider, spec, workMode)` 要求 tiny ∥ normal ∥ engineering 之一，越界即拒；服务端没有档位概念。
2. 服务端是否也读用户设置的 `agent.compactThreshold`。若读，垫片要补 `config` 段，并回答服务端从哪里加载这份配置；若不读，写明服务端恒走派生线而非自持常量，理由不许只写「服务端没有配置」。
3. `DEFAULT_COMPACT_THRESHOLD` 退场后，`chat-compact.mjs` 第 281 行那个传参通道怎么办：删掉第二实参让核自己现算，还是保留传参但传派生值。二者选一并说明为何。

本轮不做：不碰单源通道表（已落），不碰条目 A ∥ B ∥ C 的既有内容，不改需求档。

- **已定决定**：服务端压缩线只统一算式、不统一输入——`chat-compact.mjs` 改调 `resolveCompactThreshold` 派生，不再自持 `DEFAULT_COMPACT_THRESHOLD`；服务端不读客户端的 `agent.compactThreshold` 与 `agent.keepToolTurns`，`workMode` 恒走 `normal`（垫片无 `agent` 段）。客户端↔服务端的配置上传通道不在本批、不新造。 · 用户原话：「接受现状」 · 时间：2026-11-21 12:41

### 批级授权（12:51）

- **自动推进**：已授权 · 范围 = 本批全部剩余步骤（设计 fix 轮、复评、实施派单、验证、收口）· 开始 2026-11-21 12:51 · 用户原话：「自动跑完」

批级授权覆盖本批范围。遇停下条件（评审有不可修的 🔴、实施偏离设计、用户喊停、范围外新需求）仍然停下报告。

### 第 3 轮设计 fix 边界（评审 5 条）

评审第 2 轮判 changes-required，5 条全部接受，本轮逐条修，修完发第 3 轮验证。

**#1（🔴）保留窗取法 —— 本条推翻 12:52 版指令，主 agent 误判改正**：机读线侧按**自己的长度**定位，不得复用按 `_turns` 长度算出的下标。

- 轮记录侧：`expiringIndex = _turns.length − N`，`expiring = _turns[expiringIndex] ?? null`。
- 机读线侧独立算：`lineIndex = history.length − 1 − N`，`expiringTurn = history[lineIndex] ?? null`。
- 压缩后两数组不等长：`_turns[i]` 对应 `history[i − k]`，k = 压掉的轮元素数。`context.mjs` 第 185 行 `agent.history = cutTurns(before, from, to)` 重写 history，全文不碰 `_turns`。复用 `_turns` 侧下标会落到偏晚 k 轮的位置，k ≤ N 时正落在保留窗内。
- `N = 0` 时 `_turns[length]` 越界 ⇒ `expiring` 为 null ⇒ 一条不删；`lineIndex = history.length − 1` 指向在途轮，由 `if (expiring)` 挡住。这道闸必须在设计档写明，不能默认读者知道。
- 12:52 版「不得写 `history[history.length − 1 − N]`、history 侧用同一 expiringIndex」**作废**：那个表达式在 N ≥ 1 时正确，上一版把「缺闸说明」当成了「表达式错」。
- 实测读数：T=5、k=1、N=2 时 `_turns` 侧下标 3 命中第 4 轮（正确），`history[3]` 命中第 5 轮（窗内，删错），`history[5−1−2] = history[2]` 命中第 4 轮（正确）。

**#2（🟡）CLI 集成用例**：`test/RTM.md` 的 CLI 67「非法值」承诺并给用例，覆盖 `-1`、`1.5`、`abc` 三种输入，断言配置不变且界面报出行；同步 `test/rtm/loop.md`。

**#3（🔵）逐档行数**：§2 机读清单第二列改回不带读数的「不拆」，只在正文留一条「全档 ≤500，按 CODE-TIER 不拆」。理由：CODE-TIER 判档线是 500/800，逐行数属读数，不归设计档。

**#4（🔵）残余测量**：§2 补一行，写明压缩后 `history.length` 与外层轮元素数不再相等，数值只是残余测量、不是合并后树未成立；非结构性，另立欠账评估。

**#5（🔵）悬空引用**：§1 那句「需求档边界（本键作用于核…）」指向需求档，而那行已撤。改为「本键作用于核；服务端算式同源、输入不读客户端配置，理由见设计档 §2.2.2」。

**本轮不做**：不重审条目 A∥B∥C∥D 其余内容，不改需求档，不动代码，不碰 §2 条目结构与机读清单的 19 档。

### 第 4 轮设计 fix 追加（评审第 3 轮余下 4 条）

- **#2（🟡）67 族入口**：`test/RTM.md` 的 67-1 / 67-2 缺业务入口与所服务的需求条。67-1 = `keepToolTurns` 配 0 时多轮后最早轮工具调用仍在线上；67-2 = 配 N 时第 N+1 轮登记后最早轮被删、配对结果同删。两行都补 UAT 故事入口。67-3 保留现状。
- **#3（🔵）收口面阈值**：本批收口按 CODE-TIER §2.2 的 800 线判，不是 500。500 是设计线，收口判 800，不得混用。
- **#4（🔵）散文锚**：§10 验收行若写成散文句、锚点不在行尾，改为行尾锚或补一句说明它对哪一条可判。
- **#5（🔵）勘察行进 §2**：把本轮已核的代码事实写进 §2 勘察证据行，不只留 §1。要写进去的：`context.mjs` 第 185 行 `agent.history = cutTurns(before, from, to)`；`turn-projection.mjs` 第 194–196 行两下标写法；`cutTurns` 全文不碰 `_turns`。

**本轮不做**：不重审 A/B/C/D 其余内容，不改需求档，不动代码，不碰机读清单 19 档。

### 评审通过后的 3 条 🔵 遗留（收口时结算，不回改设计档）

评审第 4 轮 VERDICT: pass，token 已签发。以下 3 条不阻塞实施，因 token 绑定已审字节，回头改设计档会让 token 失效，故记于此、由收口环节结算。

- **#1 数值 off-by-one**：评审指出某处读数差一。收口时核对是否影响验收判据；若只是描述偏差，按实际读数订正。
- **#2 散文锚未清**：验收行仍有非行尾锚。收口时按 CODE-TIER 与 D19 的锚点要求处理。
- **#3 交接说明**：评审提示的交接事项，收口时确认已交代给实施与验证两端。

**处置原则**：三条在实施的最后一轮一并核对，能靠改代码或改 §2/§5 说明满足的不动设计档；只有确认构成设计错误才提新一轮设计变更。

### 第 5 轮实施 fix 边界（父侧裁定上抛项）

用户批级授权在效，范围 = 本批全部剩余步骤。

**#1 宽严差统一为 delete**：`thincoder-core/config.mjs` 第 339 行 auto 支改用 `delete`。

- 现状：`merged.agent.compactThreshold = thresholdResolved.auto ? undefined : thresholdResolved.value`。
- 问题：`= undefined` 保留该键，`Object.hasOwn` 仍为真；第 349、353 行的 `keepToolTurns` 用的是 `delete`。同一份装载期出现两种「清出」做法，下一个人读代码会以为两者语义不同。
- 改法：auto 支 `delete merged.agent.compactThreshold`；显式支照旧赋值。
- 设计依据：设计档要求装载期把该键清出内存镜像。`= undefined` 不算清出。
- 验收：配置值为 0 或留空时，装载后 `Object.hasOwn(merged.agent, "compactThreshold")` 为 false，`compactThresholdResolved` 仍写入派生值。

**本轮不做**：不碰设计档与需求档（设计 token 绑定已评审字节，改了下一轮 spawn 会失败）；不改三端写面；不改其他行。

**回报格式**：按编号「#1 → 改动（文件 + 符号 + 原话）」回报，并给出上述验收的实跑读数。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







### 本批条目（覆盖）

- **条目 A（压缩线 0 = 不配置）**：`agent.compactThreshold` 的判据从「值在场即显式」改为「有限正数才显式」；0 ∥ 缺省 ∥ 手改的负数一律回派生线。三端 UI 写入面同批对齐，负数 ∥ 小数 ∥ 非数字在输入面拒绝；手改配置的非法值装载期按缺省语义取值并告警。落点 = 需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` §2、§9、§10。
- **条目 B（保留轮数可配置）**：新键 `agent.keepToolTurns`，正数 N = 保留最近 N 轮工具过程，0 ∥ 缺省 = 全部轮次不删；`TOOL_PROCESS_WINDOW` 常量退场为派生值。三端 UI 同批给出写入口，同一条输入面规则；手改配置的非法值同一条装载期兜底。落点 = 需求档 §4、§5、§9、§10。
- **条目 C（判据单源）**：两个键的取值域判断只有一份实现（核 `nonNegativeIntValue`），三端只负责采集与展示；CLI ∥ VSCode 直接引核模块，desktop 的判定落主进程 `settings:agent` 写径、renderer 只渲染回执。落点 = §1「用户裁定：业务逻辑单源」（12:35）；服务端那一半 = 条目 D。

### 设计档落点（`docs/core/design/CONTEXT-COMPACTION.md`）

- §1「保留窗与跨轮清理」：窗宽 = 配置键 `agent.keepToolTurns`；取值域谓词 `nonNegativeIntValue` 单源在 `window-policy.mjs`，两个键共用；0 的两种落点；非法值的两条路（输入面拒写、装载期清键加一条告警）；窗宽不加上限；键不进 `DEFAULTS.agent` 及其理由与注记内容；三端写面与文案表（含拒写面）；三端通道表（CLI ∥ VSCode 直接引核谓词，desktop 判定落主进程 `settings:agent` 写径、renderer 只做 P14 归一与回执渲染）。
- §1.1「轮次的跨轮成形」：窗内轮一律写「那几轮」；结构定位改为「保留窗内 = 外层尾数窗宽个轮元素」。
- §1「轮记录与嵌套线并存」：两个数组在压缩之前只在尾部对齐，压缩之后对应整体前移 k 项；保留窗清理的目标轮在轮记录侧判定（`_turns.length − N`），机读线侧按自己的长度取（`history.length − 1 − N`），两个下标不互相复用、越界即 null。同一条规则写进 §1「保留窗与跨轮清理」的目标轮那一段。
- §1.2「工具段的预算与折叠提示」的三问清单：`TOOL_PROCESS_WINDOW = 2` 条目换成 `agent.keepToolTurns`、`toolProcessWindow`、`nonNegativeIntValue` 与 `warnConfigCountOnce` 四条三问。
- §1「已知边界」（含两条预算关系那一段）：硬地板宽度由用户定；`TOOL_PROCESS_TURN_TOKENS × 2 < tailBudgetTokens` 改写成不绑常数倍的相对关系。
- §2.2：`「显式」= 有限正数`、判据单源在 `nonNegativeIntValue` 加 `resolveCompactThreshold`、装载期委托同一对并收非法值告警、0 与空值同义、三端写面与文案表（含拒写面）。
- §2.5：阈值那一档一律写「正数 `compactThreshold`」，不写「显式」。
- §6.1 需求落点那条引用按需求档现行措辞重抄（原引「裁掉两轮之前」已不成立）。
- §7.2 残留场景：窗与轮数一律按窗宽写，不点旧常量、不写固定两轮。
- §10 验证：两个配置键的语义与取值域一条，非法值两条路的分工一条；只写可判定门槛，三端载荷字段级读数归本段。

### 机制设计

**A · 压缩线判据（单源）**

`thincoder-core/window-policy.mjs` 新增导出 `nonNegativeIntValue(raw)`：`number` 或数字串、有限非负整数 ⇒ 该数；其余（负数 ∥ 小数 ∥ 非数字 ∥ 布尔 ∥ 对象 ∥ `null` ∥ 空串）⇒ `null`。两个配置键共用这一个谓词，合法输入面因此只有一条：空值或非负整数。

`resolveCompactThreshold(explicit, modelOrProvider, workMode)` 的首行改成过谓词：`const v = nonNegativeIntValue(explicit)`；`v !== null && v > 0` ⇒ `{ value: v, auto: false }`；其余（含 0 与 `null`）走 auto 支。

`thincoder-core/config.mjs` 装载期一次调用取三档，并在同一处收非法值：

```text
const rawThreshold = config.agent?.compactThreshold
const v = nonNegativeIntValue(rawThreshold)
const r = resolveCompactThreshold(v, merged.provider, merged.agent.mode)
merged.agent.compactThreshold         = r.auto ? undefined : r.value
merged.agent.compactThresholdResolved = r.value
merged.agent.compactThresholdAuto     = r.auto
if (rawThreshold != null && rawThreshold !== "" && v === null) warnConfigCountOnce("compactThreshold", rawThreshold)
```

`warnConfigCountOnce(key, raw)` = 模块级 `Set` 去重加 `console.warn`，报文点名键名、取值与该项的缺省语义（先例 = 同档 `warnedContextProviders` 对 `providers[].context` 的一次性告警）。非法键不进 `merged.agent`，运行期读不到它，读点因此不必再告警一次。

存量消费点零改即跟随。`agent/setup.mjs` 与 `token-window.mjs` 都调同一个解析函数；`session-lifecycle.mjs` 与 CLI 三处只在 `compactThresholdAuto` 为真时刷新 `compactThresholdResolved`。

0 落盘后内存面是 `compactThreshold = undefined` + `compactThresholdAuto = true`，显示面因此回到 `(auto)` 并显示派生值。

**B · 保留窗宽（配置键 + 单点归一）**

`thincoder-core/agent/turn-tool-process.mjs` 三处改动：

- 删 `export const TOOL_PROCESS_WINDOW = 2`，连同它那行「常量，不是配置项」的注释——该注记的前提已被用户裁定推翻。
- 新增 `export function toolProcessWindow(agent)`：`nonNegativeIntValue(agent?.config?.agent?.keepToolTurns) ?? 0`。0 = 全部轮次原样保留。
- `retentionWindowStart(agent)` 改为 `const keep = toolProcessWindow(agent)`；窗宽 0 时返回 `{ turn: history.length, msg: 0 }`，即合法线尾位置，`flatIndexOf` 给拍平总数，`Math.min(tailStart, protectFrom)` 不变。

`thincoder-core/agent/turn-projection.mjs` 的 `registerCompletedTurn`：目标轮只在轮记录侧判定。`const expiringIndex = agent._turns.length - toolProcessWindow(agent)`；`const expiring = agent._turns[expiringIndex] ?? null`。

机读线侧按自己的长度独立定位：`const lineIndex = history.length - 1 - toolProcessWindow(agent)`；`const expiringTurn = history[lineIndex] ?? null`。两个下标不互相复用。

理由：压缩把被摘要覆盖的轮元素整条移出外层，`_turns[i]` 此后对应 `history[i − k]`（k = 压掉的轮元素数）；`context.mjs` 的 `applyCompression` 用 `agent.history = cutTurns(before, from, to)` 重写机读线，`cutTurns` 全文不碰 `_turns`。沿用 `_turns` 侧下标索引 `history` 会落到偏晚 k 轮的位置，k ≤ N 时正落在保留窗内。

窗宽 0 时 `agent._turns[agent._turns.length]` 越界、`expiring` 为 null，因此一条不删；`lineIndex` 那一刻指向在途轮（`history.length − 1`），由 `if (expiring)` 这道闸挡住。两条合起来给出「一条不删」，闸必须在实现里保留。

残余测量：压缩之后 `agent.history.length`（外层轮元素数）与 `_turns` 的条数不再相等，差额就是这次压掉的轮数；它只是残余测量，不表示合并后的树未成立。非结构性，另立欠账评估，不在本批处置。

两处 import 列表里的 `TOOL_PROCESS_WINDOW` 换成 `toolProcessWindow`，`turn-tool-process.mjs` 的原路径 re-export 面因此少一个符号。

`thincoder-core/config.mjs` 装载期同一处收 `keepToolTurns`：合法值经 `nonNegativeIntValue` 归一成数字写回；非法值（负数 ∥ 小数 ∥ 非数字）从 `merged.agent` 删掉并调同一个 `warnConfigCountOnce("keepToolTurns", raw)`。

`thincoder-core/config-defaults.mjs`：`DEFAULTS.agent` 不添 `keepToolTurns` 键，只在表里 `compactThreshold` 那条注释旁边留一条同形的注记，内容 = 缺省即全部保留、补一个 2 就是把「未配置」改回旧窗宽。

理由：缺省即全保留，表里补一个 2 就是第二个默认值，而 2 正是本批取代掉的旧窗宽；没有这条注记，下一位维护者会当成漏项补回默认值，静默推翻用户裁定。注记按设计档现行节名指路：同表 `compactThreshold` 那条注的是 `CONTEXT-COMPACTION.md §6.17`，本档没有这一节（现行 §1–§10），别照抄那个号。

不动的：`TOOL_PROCESS_MSG_CHARS` ∥ `TOOL_PROCESS_TURN_TOKENS` ∥ `FOLD_HINT_TOKENS` 三个常量、`splitHistory` 签名、三处 `protectFromOf`、`shrinkOversized` 的射程判据（都经 `retentionWindowStart` 自动跟随）。

**C · 三端写面（判据单源 = 核 `nonNegativeIntValue`）**

- CLI：`/config` 主菜单新增 `agent.keepToolTurns` 数值项。两个键的数值分支都先过 `nonNegativeIntValue`（`import { nonNegativeIntValue } from "@thincoder/core/window-policy.mjs"`，与同档已引的 `@thincoder/core/config.mjs` 同一包解析）：给 `null` ⇒ 报一行「只收非负整数（0 = 自动 ∥ 0 = 全部保留）」并 `continue`，不落盘；本档不另写 `Number.isInteger` 判断。`agent.compactThreshold` 输 0 后的回显改成「0 = 未配置——压缩线按窗口自算」；`compactThresholdHint` 两档文案补「只收非负整数」。
- desktop 控件：`views/settings-agent.mjs` 的 `NAMED_FIELDS` 增 `{ path: "agent.keepToolTurns", word: "settings.agent.keepToolTurns", kind: "number" }`。`i18n-views.mjs` 双语各加该键，并把 `settings.agent.compactThreshold` 改成「留空或 0 = 自动；只收整数」。
- desktop 判定：落在主进程既有写径 `thincoder-desktop/src/main/settings.mjs` 的 `settingsAgent` —— 在 `_checkKnownKeyValue` 同一道校验循环里对两个键过 `nonNegativeIntValue`（主进程是 Node，直接 import 核模块），给 `null` ⇒ 回执 `{ ok: false, reason: "<路径> must be a non-negative integer" }`、零写盘。renderer 的 `namedOut` 不改判取值域，只做既有 P14 归一（空 ∥ 非数 ⇒ 零发送）；`applyNamedField` 把失败回执交给既有 `report("agent", receipt, "settings:agent")` 再 `paintSettings()`——控件回退现值，段级失败面点名键与规则，零乐观写。
- VSCode 控件：`webview/settings-agent.js` 增 `ag-keeptoolturns` 输入框与载荷字段 + `EDIT_FIELDS` 项。两个 locale 各加 `settings.keepToolTurns`、把 `settings.compactThreshold` 改成「留空或 0 = 自动；只收整数」、把 `settings.compactThresholdHelp` 的「模型窗口的 60%」改成派生口径。
- VSCode 读面：`src/extension/settings.mjs` 的 `loadAgentSettings` 与 push 快照各补 `keepToolTurns`（面板首帧拿不到现值就是一个空控件的假象）。
- VSCode 判定：`src/extension/settings-panel-write.mjs`（纯 Node 档，已引 `@thincoder/core/config-io.mjs`）先过 `nonNegativeIntValue`，给 `null` ⇒ 直接返回一句点名键与规则的报文，整载荷零写（先例 = 同函数对 `agent.mode` 非法值的整载荷零写）；合法值照写，0 写 0，空串才 `undefined`。
- 三端一律「合法输入原样写盘，语义在解析层」；`auto` 字面在 CLI 仍删键（既有行为）。判据只有一份：三端都不写第二份取值域判断——改 `nonNegativeIntValue` 一处，三端拒绝行为同步变化。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/window-policy.mjs | 不拆 |
| thincoder-core/config.mjs | 不拆 |
| thincoder-core/agent/turn-tool-process.mjs | 不拆 |
| thincoder-core/agent/turn-projection.mjs | 不拆 |
| thincoder-core/config-defaults.mjs | 不拆 |
| thincoder-cli/src/tui/cmd-config.mjs | 不拆 |
| thincoder-cli/src/tui/config-helpers.mjs | 不拆 |
| thincoder-desktop/renderer/views/settings-agent.mjs | 不拆 |
| thincoder-desktop/renderer/mount-settings-segments-agent.mjs | 不拆 |
| thincoder-desktop/src/main/settings.mjs | 不拆 |
| thincoder-desktop/renderer/i18n-views.mjs | 不拆 |
| thincoder-vscode/webview/settings-agent.js | 不拆 |
| thincoder-vscode/src/extension/settings-panel-write.mjs | 不拆 |
| thincoder-vscode/src/extension/settings.mjs | 不拆 |
| thincoder-vscode/locales/en.json | 不拆 |
| thincoder-vscode/locales/zh.json | 不拆 |
| thincoder-server/src/agent/chat-compact.mjs | 不拆 |
| test/RTM.md | 不拆（本批只加一行故事索引） |
| test/rtm/loop.md | 不拆（本批只加一节） |
| test/integration/context-caps-config.test.mjs | 本批新建，起始 0 行 |
| docs/batches/2026-11-21-context-caps-config.test.mjs | 本批新建，收口即删 |
```

全档 ≤500，按 CODE-TIER §2.1 的设计线不拆。收口面按 §2.2 的 800 线由收口门自己量盘上的当前长度，两条线不在同一时点同时判。

两档本批新建的档不在盘上，建出后按设计线 500 复判一次；越 800 行的档收口前先拆。

### 集成用例增量（`test/RTM.md`）

- **不动（断言不受本批影响，一行不改）**：`11-1`（`test/integration/context-overflow-guard.test.mjs`；显式压缩线 750,000 是有限正数，新判据照旧当显式线，派生值不动）、`58-1`（`test/integration/budget-contradiction-startup.test.mjs`；读的是派生线 262,144 − 131,072 − 50,000 = 81,072，不读用户配置）、`CLI 16` 的 `16-1` ∥ `16-2`（`context-percent-calibrated.test.mjs` ∥ `context-window-derivation.test.mjs`；读的是状态行分母与派生线，与本键无关）。
- **新增故事 `CLI 67`**：标题「压缩阈值与保留轮数两个配置键：0 与留空同义，非法值进不来」，属册 `loop`。落点三处——`test/RTM.md` 的故事索引表加一行、`test/rtm/loop.md` 加同名一节、用例住新档 `test/integration/context-caps-config.test.mjs`（不并入 `context-overflow-guard.test.mjs`，那一档已越 500 行线）。编号先落 RTM，再写用例标题。
- **新增用例 `67-1`**（覆盖「配 0 与留空得同一压缩线」与「`keepToolTurns` 配 0 时旧轮工具调用仍在线上」）：业务入口 = CLI 会话里两个键都不配，发几轮带工具的对话；再在 `/config` 把两个键都配 0，重开同一会话跑同样的几轮。需求回指 = 需求档 `CONTEXT-COMPACTION.md` §2「自动压缩」∥ §5「轮次边界的机读历史」∥ §10「验收」。同一份会话夹具跑两程——第一程两个键都不写，第二程两个键都写 0；每程读 `compactThresholdResolved` 与状态行压缩线。通过判据 = 两程压缩线逐字相等且 `compactThresholdAuto === true`；第二程跑过窗宽以外的多轮后，最早那轮的 `assistant(tool_calls)` 与配对 `tool` 仍在机读线上。
- **新增用例 `67-2`**（覆盖正数 N 的删除面）：业务入口 = CLI `/config` 把 `agent.keepToolTurns` 配成 1，在同一会话里连发 2 轮带工具的请求，读机读线。需求回指 = 需求档 `CONTEXT-COMPACTION.md` §5「轮次边界的机读历史」∥ §10「验收」。`agent.keepToolTurns` 写 1，跑过 2 轮后读机读线。通过判据 = 最早那轮的调用组整组离开该轮内层、配对 `tool` 同数删掉，该轮其余消息原对象原序仍在。
- **新增用例 `67-3`**（覆盖输入面拒绝非法值，两个键同一判据）：CLI `/config` 里对 `agent.compactThreshold` 与 `agent.keepToolTurns` 依次输入 `-1` ∥ `1.5` ∥ `abc`。通过判据 = 每次界面出一行点名该键与规则的错误行、进程不退出；配置文件逐字不变（两键都不落盘）；随后输入合法值 `0` 照写，盘上出现该键且值等于 0。
- **删除**：无。
- 套件条数由父侧收口跑一次读，本段不抄数；本批增量 = 三档落盘（RTM 索引一行 ∥ `test/rtm/loop.md` 一节 ∥ 新用例档）。

### 验收对照

| 需求条目 | 判据（读者面） | 落点 |
|---|---|---|
| 需求 §2「显式 agent.compactThreshold 为正数时优先；缺省、0 或负值时按当前有效窗口与完成预留派生」 | `resolveCompactThreshold(0 ∥ undefined ∥ -1, provider, mode)` 三者 `value` 相等且 `auto === true`；`resolveCompactThreshold(300000, …)` 得 `{ value: 300000, auto: false }`。读者 = 单测文件 | 设计档 §2.2 |
| 需求 §2「输入面只接受空值或非负整数；负数、小数、非数字在输入处被拒绝并说明原因，不写进配置」 | 三端各喂 `-1` ∥ `1.5` ∥ `abc`：CLI 出错误行且配置未变；desktop 的 `namedOut` 给 `undefined` 且失败面点名该键；VSC 的 `saveAgentSettingsFromPanel` 返回点名报文且盘面逐字不变。读者 = 单测文件 | 设计档 §2.2 三端表 |
| 需求 §5「输入面只接受空值或非负整数；负数、小数、非数字在输入处被拒绝并说明原因，不写进配置」 | 同上三条读数，键换成 `agent.keepToolTurns`。读者 = 单测文件 | 设计档 §1 三端表 |
| 需求 §9「绕过输入面写进配置的非法值（手改配置文件、旧版本落盘的键）不阻断启动：在内核取值处按该项的缺省语义处理，并在装载期告警一条点名键名与取值」 | 配置写 `keepToolTurns: -1` 与 `compactThreshold: 1.5` 各装载一次：不抛；`agent.config.agent` 无后一个键；`compactThresholdAuto === true`；`console.warn` 各一条点名键与取值；同进程再装载不重复告警。读者 = 单测文件 | 设计档 §1、§2.2 |
| 需求 §10「压缩阈值配 0 与留空得到同一派生值；配正数时压缩线等于该值，不再派生」 | 上一条的两个读数，另加装载期：配置写 0 时 `compactThresholdAuto === true` 且 `compactThreshold === undefined`。读者 = 单测文件 | 设计档 §2.2 |
| 需求 §5「轮次结束后，工具调用与结果按保留轮数 agent.keepToolTurns 留在机读线上…为正数 N 时最近 N 轮原样保留」 | `toolProcessWindow` 对 0 ∥ 缺省给 0、对正数 N 给 N、对手改的负数/小数给 0（装载期已把非法值清出配置，这一层只是读点兜底）。读者 = 单测文件 | 设计档 §1 |
| 需求 §10「保留轮数配 0 时，跑过保留窗宽以外的多轮后最早的轮次工具调用仍在线上；配正数 N 时第 N+1 轮登记后最早轮的工具调用被删、其配对结果同删」 | 构造 ≥ N+2 轮后调 `registerCompletedTurn`：窗宽 0 时 `history[0].messages` 里仍有该轮的 `assistant(tool_calls)` 与 `tool`；窗宽 N 时两者都不在，该轮其余消息原对象原序仍在；再在一次压缩之后（`_turns` 比外层长）登记第 N+1 轮，被删的仍是窗宽外那一轮、窗内那一轮的工具调用一条不少（目标轮在轮记录侧判定；机读线侧按 `history.length − 1 − N` 独立取下标、越界即 null）。读者 = 单测文件 | 设计档 §1 |
| 需求 §5「工具调用与结果必须成组移除，不留下孤立配对」 | 同上读数加一条：被删的 `tool` 条数等于被删的 `tool_calls` 条数。读者 = 单测文件 | 设计档 §1 |
| 需求 §4「保留窗每轮裁掉保留轮数之外的旧工具过程」 | 设计档 §6.1 的需求落点引用含「保留窗每轮裁掉保留轮数之外的旧工具过程」，且与需求档 §4 那一句逐字相同、句内不出现固定轮数；判法 = 取两处原句比对。读者 = 设计档 §6.1 ∥ 需求档 §4 | 设计档 §6.1 |
| 需求 §5「该值为 0 或缺省时全部轮次原样保留，不删任何轮次」的默认值面 | `DEFAULTS.agent` 不含 `keepToolTurns` 键（`Object.hasOwn(DEFAULTS.agent, "keepToolTurns") === false`）；补一个默认值进表即判红。读者 = 单测文件 | 设计档 §1「保留窗与跨轮清理」 |
| 需求 §10「手改配置文件写入非法值：进程照常启动，装载期告警点名键名与取值，运行按该项缺省语义取值」 | 同 §9 那条读数，另加下一次 run 的实际取值：`compactThresholdResolved` 等于派生线、`toolProcessWindow` 给 0。读者 = 单测文件 | 设计档 §1、§2.2 |
| §1 用户裁定「要求它统一业务逻辑，不能各端自成一套」（12:35） | 三端各只有一处取值域判定、且都调同一个谓词：CLI ∥ VSCode 的数值分支调 `nonNegativeIntValue`；desktop 的 `namedOut` 零取值域判断，判定在主进程 `settings:agent` 写径。读数 = 改谓词一处，三端拒绝结果同步变化；三端改动面上不存在等价的第二个 if。读者 = 单测文件 + 三端源档 | 设计档 §1 三端通道表 |

### 关键决策

- **判据单源 = 一个取值域谓词加一个解析函数，装载期委托它们**。否掉的候选：「两处各改一个谓词」——`window-policy.mjs` 与 `config.mjs` 现在就是两份同形判断，正是本批三端不一致的来路；各改一次下一轮还会再漂。
- **三端判定的通道：CLI ∥ VSCode 直接 import 核谓词，desktop 判定落主进程 `settings:agent` 写径**。否掉的候选：「三端各写一个等价 if」——用户 12:35 裁定点名禁止的形态，也是本批不一致的成因；也否掉「renderer 引核模块」——它是浏览器环境、零直连核模块（`thincoder-desktop/renderer/app.mjs`「零直连 IPC（只经窄桥 `window.thincoder.invoke`）」），塞进去要新开一条打包通道，而主进程本来就在写这条回执，判定落在那里零新增通道。
- **0 在解析层收，三端原样写盘**。否掉的候选：「三端把 0 改写成删键」——磁盘上于是有两种同义状态（0 与无键），读的人与下一位改这条链的人都分不出。
- **非法值在输入面拒绝，装载期只兜底**。否掉的候选：「非法值落盘后按 0 解释」——用户原话「不允许填这些值，输入的时候校验啊！」；也否掉「装载期拒载」——手改文件的笔误不该把进程挡在门外。
- **`TOOL_PROCESS_WINDOW` 常量退场，不留作未配置时的缺省**。否掉的候选：「常量 2 作缺省、配置覆盖它」——用户裁定的缺省是「全保留」，留一个 2 就是第二个默认值，且与用户的话直接矛盾。同一条裁定延伸到默认值表：`DEFAULTS.agent` 也不添这个键，那里只留一条说明为什么空着的注记。
- **窗宽不设上限**。装不下的实情由 `enforceContextFit` 的 `context_overflow` 如实报出并点保留窗；静默把用户配的窗改小是改写执行事实。

### 上抛项与线索

- **[上抛·知会] 服务端条目本轮已落设计**：`§1`「范围扩增：服务端纳入本批」与 12:35 单源裁定的服务端一半 = 本段「服务端条目（D）」与设计档 §2.2.2。`chat-compact.mjs` 不自持阈值常量，线由核 `resolveCompactThreshold` 派生；`chat.mjs` 调用面零改。
- **[上抛·知会] Lead（不在本批改动面）**：`thincoder-vscode/locales` 的 `settings.compactThresholdHelp` 写「模型窗口的 60%」，与设计档 §2.2 已否掉的比例项同形。本批把它改成派生口径（属同一控件的文案），口径本身不改为比例式。

### 未验证项

- desktop 的段级失败面渲染任意 `reason` 字符串：本席读了 `mount-settings-exits.mjs` 的 `reasonOf` 与调用点，未逐字读渲染面，`unverified`。
- 三个端的打包产物（`thincoder-desktop/dist-r3` ∥ `dist-r4`）里的旧口径不算改动面，重建才生效；本批只改源。
- 机读清单的档长度按 CODE-TIER 设计线（500）判到「不拆」一档，不抄逐档读数；收口线 800 归收口门，两线不混用。两档本批新建的档不在盘上，建出后按设计线复判。`67-3` 与 `test/rtm/loop.md` 的 CLI 67 一节尚未落盘，实施轮建、父侧收口跑一次。
- `67-1` ∥ `67-2` ∥ `67-3` 与 RTM 两档尚未落盘，实施轮建、父侧收口跑一次；`test/RTM.md` 与 `test/rtm/loop.md` 的读数是改动前的。
- 单测文件尚未创建（实施轮由 eng-coder 建在批档同目录），本段只点名它的路径与判据。
- `_checkKnownKeyValue`（`thincoder-core/config.mjs`）对两个键的现行类型判据未逐字读该函数体（只读了 `thincoder-desktop/src/main/settings.mjs` 的 `settingsAgent` 校验循环与头注），`unverified`：新判定与该函数若重叠，实施轮按「谓词先判、`_checkKnownKeyValue` 仍保留」落地并在 §5 记录。
- 三端通道的依据已逐条读源：`thincoder-core/package.json` 的 `"exports": { "./*": "./*" }`（`@thincoder/core/window-policy.mjs` 可解析）、CLI ∥ VSCode 的既有 `@thincoder/core/*` import、`thincoder-desktop/renderer` 对 `thincoder-core` 零 import（三处命中全是注释）。

### 服务端条目（D）

- **条目 D（服务端压缩线与核同源）**：`thincoder-server/src/agent/chat-compact.mjs` 不自持阈值常量，压缩线由核 `resolveCompactThreshold(undefined, provider, workMode)` 派生；`workMode` 取自垫片自己的 `config.agent`（缺省 ⇒ `normal`）；`compactTurnHistory` 不设 `threshold` 参数，核的 `compressIfNeeded(compactPad, threshold, …)` 收到的是派生值。落点 = 设计档 §2.2.2、需求档 §2。

### 设计档落点（D）

`docs/core/design/CONTEXT-COMPACTION.md` 新增 §2.2.2「服务端压缩线与核同源」（不自持常量 · 不读客户端配置键 · `workMode` 取自垫片 · 传参通道保留 · 参数退场 · 取核模块一条）；§10 验证补一条同源读数。

### 机制设计（D）

- `chat-compact.mjs` 新增 `loadCorePolicy({ corePolicy = null } = {})`：动载 `@thincoder/core/config.mjs`，`assertCoreFace(mod, ["resolveCompactThreshold", "resolveWorkMode"], "config")`，缓存加失败零重试，形态照同档 `loadCoreCompact`。
- 同档 `compactTurnHistory`：签名去掉 `threshold = DEFAULT_COMPACT_THRESHOLD,`；`compactPad` 构造之后、调核之前取
  `const workMode = policy.resolveWorkMode(compactPad.config?.agent)` 与
  `const threshold = policy.resolveCompactThreshold(undefined, provider, workMode).value`；
  `core.compressIfNeeded(compactPad, threshold, …)` 的第二实参照传 `threshold`，核契约零改。
- 同档删 `export const DEFAULT_COMPACT_THRESHOLD = 100_000` 与头注那句「阈值口径 = **本档自持** `DEFAULT_COMPACT_THRESHOLD`（= 100_000，服务端独立于核的 auto 现算面）」，改写成「阈值口径 = 核 `resolveCompactThreshold` 现算（与客户端同源，服务端不自持）」。
- 失败面：`loadCorePolicy` 抛 ⇒ `noteCoreFaceDegraded(log, "compact", e)` 加 `return skip("core_missing")`，与 `loadCoreCompact` 同一条跳过原因；`provider` 缺位照旧先判 `no_provider`。
- `thincoder-server/src/agent/chat.mjs` 零改：它的调用本就不传 `threshold`。
- 不动：标记行落库、覆盖区间差分、`_compressFailures` 计数、`compactPad` 其余字段。

依据 `thincoder-server/src/ops/config.mjs`「缺省值（`autoUpdate` 档位 §5.4(b) ∥ `trustProxy` ∥ `usageRetentionDays` ∥ `tls` 段六键 ∥ `rateLimits` 段三键）」——服务端配置面没有 `agent` 段。

依据 `thincoder-core/config.mjs`「export { WORK_MODES, resolveWorkMode, resolveSessionWorkMode, setConfigWorkMode } from "./config-migrate.mjs"」——一个模块同时给出档位与阈值两个入口。

### 集成用例增量（D）

- 服务端条目不改 `test/RTM.md` 与 `test/rtm/loop.md`：这两册是 CLI 与前端业务故事册，`grep server|服务端` 于 `test/RTM.md` 得 `(no matches)`；`thincoder-server` 下没有 compact 用例档（`glob thincoder-server/test/**/*compact*` → no matches）。
- 服务端派生线的读数落在批内单测档 `docs/batches/2026-11-21-context-caps-config.test.mjs`：桩核捕获 `compressIfNeeded` 的第二实参，断言它等于 `resolveCompactThreshold(undefined, provider, resolveWorkMode(undefined)).value`，并断言同一 provider 换窗口两数同步变。

### 验收对照（D）

| 需求 §2「缺省、0 或负值时按当前有效窗口与完成预留派生」的服务端面（§1「范围扩增」+ 12:35 单源裁定） | 桩核捕获第二实参：等于 `resolveCompactThreshold(undefined, provider, resolveWorkMode(undefined)).value`；同一 provider 换窗口两数同步变；`chat-compact.mjs` 内无第二个阈值常量 ∥ 默认值 ∥ 比例项。读者 = 单测文件 + `thincoder-server/src/agent/chat-compact.mjs` | 设计档 §2.2.2 |

### 关键决策（D）

- **服务端不读客户端的 `agent.compactThreshold`**。否掉的候选：「服务端也走配置键」——服务端配置面没有 `agent` 段，而那个数是按客户端窗口派生的，搬过来就是把另一扇窗的线贴到这条请求上。理由不写成「服务端没有配置」：有配置，只是没有这一项，且不该有。
- **`compactTurnHistory` 的 `threshold` 参数整条退场，核的第二实参保留**。否掉的候选：「保留参数、无默认」——没有调用方来源的参数只会再长出一个默认值；也否掉「删核的第二实参、让核自己现算」——客户端那条线叠着用户的显式覆盖，核读不到，改成核内派生等于同一条线两个来路。

### 未验证项（D）

- `providerSpec` 对服务端 provider 的 `model` 取值：`chatProviderOf` 返回的 `model` 是会话行外标（`thincoder-server/src/agent/chat.mjs`「      model: ref, // 对外标识（模型 = 会话行外标）」），别名在五级链上落到哪一档未逐字读，`unverified`。同源不受影响：派生线与核内各道门读同一个 provider 对象。
- 服务端 `chat.mjs` 本批改动面为零，因此不入机读清单；它的长度处置归该档自己的改动轮，本批不因它开一项。

### 勘察证据（本轮逐字读源）

- 依据 `thincoder-core/context.mjs`「agent.history = cutTurns(before, from, to)」——压缩重写机读线只有这一处。
- 依据 `thincoder-core/context.mjs`「function cutTurns(history, from, to) {」——该函数自建外层数组并返回；`grep _turns` 于同一档得 `(no matches)`，全文不碰轮记录。
- 依据 `thincoder-core/agent/turn-projection.mjs`「const expiringIndex = agent._turns.length - TOOL_PROCESS_WINDOW」与「const expiringTurn = history[expiringIndex] ?? null」——现写法让两个数组共用同一个下标；本批按本段机制设计 B 把它拆成两个下标。
- 由上面三条合起来得出的判据：压缩之后 `_turns` 侧下标落到 `history` 上偏晚 k 轮（k = 压掉的轮元素数），k ≤ N 时正落在保留窗内——设计档 §1「保留窗与跨轮清理」与 §1「轮记录与嵌套线并存」按这条改写。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 批档 §2 全节无 RTM 增量（检索 `RTM` ∥ `集成` ∥ `业务故事` ∥ `integration` 零命中）；`test/rtm/loop.md` 的 `CLI 16` 节「用户在 TUI 把 `providers[].context` 从 1024 改成 320」、`11-1`「显式压缩线 750,000 隔离阈值面」、`58-1`「状态行读到的压缩线 = 262,144 − 131,072 − 50,000 = 81,072」 |
    | 2 | 🟡 | New | 批档 §2「受影响文件（机读清单）」第二列「—」与「第二列一律 `—` 是待判项，不是结论」；CODE-TIER §2.1「设计席自觉判断」∥ §5「派给实施…属于漂移」；抽量 11 档最大者 `thincoder-vscode/src/extension/settings.mjs` 446 |
    | 3 | 🟡 | New | 设计档「保留窗与跨轮清理」「目标轮 = 外层轮元素数 − 窗宽的那个元素」∥「轮记录与嵌套线并存」「没有一处拿 `turns[i]` 去对 `history[i]`」；批档 §2「`expiringIndex = agent._turns.length - toolProcessWindow(agent)`」；`thincoder-core/agent/turn-projection.mjs`「const expiringTurn = history[expiringIndex] ?? null」 |
    | 4 | 🟡 | New | 设计档 §10「也验证两条非法值的路：三端输入面收到负数 ∥ 小数 ∥ 非数字时报出原因、配置一个字不变」与 §2「验收对照」逐行重复；METHODOLOGY F2-4 |
    | 5 | 🟡 | New | 批档 §2「`warnConfigCountOnce(key, raw)` = 模块级 `Set` 去重加 `console.warn`」；设计档 §1.2 三问表只有 `agent.keepToolTurns` ∥ `toolProcessWindow` ∥ `nonNegativeIntValue` 三条 |
    | 6 | 🟡 | New | 批档 §2「**[上抛·知会] Lead（不在本批改动面）**：`thincoder-server/src/agent/chat-compact.mjs` 自持 `DEFAULT_COMPACT_THRESHOLD = 100_000`」；需求档 §2「缺省、0 或负值时按当前有效窗口与完成预留派生」 |
    | 7 | 🔵 | New | 批档 §1「调查」「库外 = B 类：改动面 = 上述仓内配置键、保留窗逻辑与三端设置面；外部断言 = 零」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计档「保留窗与跨轮清理」：「機读线侧」原文「机读线侧 `history[history.length − 1 − N]`」与「窗宽 0 时两处都落在末尾之后，取不到目标轮，一条也不删。」；同节「0 或未配置 ⇒ 全部轮次原样保留，一条工具过程也不删。」；`thincoder-core/agent/turn-projection.mjs`「const segment = Array.isArray(history.at(-1)?.messages) ? history.at(-1).messages : []」 |
    | 2 | 🟡 | New | 批档 §2：「标题「压缩阈值与保留轮数两个配置键：0 与留空同义，非法值进不来」，属册 `loop`」、「同一份会话夹具跑两程——第一程两个键都不写，第二程两个键都写 0」；机读清单「docs/batches/2026-11-21-context-caps-config.test.mjs | 本批新建，收口即删」 |
    | 3 | 🔵 | New | 批档 §2：「机读清单 19 档在盘的全部在 500 以内，第二列因此一律「不拆」」与「| thincoder-core/window-policy.mjs | 不拆（内容行数 244） |」；CODE-TIER §2.1「不写“因此不拆”的冗余结论」∥ §2.2「行数不写进过程记录」 |
    | 4 | 🔵 | Unfixed | 批档 §1「调查」：「库外 = B 类：改动面 = 上述仓内配置键、保留窗逻辑与三端设置面；外部断言 = 零。」 |
    | 5 | 🔵 | New | 批档 §2 验收对照行：「设计档 §6.1 需求落点引的那句已按需求现行措辞重抄，不再写「两轮」。读者 = 设计档 §6.1」；METHODOLOGY §8「不用“某句话仍在场”的散文锚代替行为验证。」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计档「保留窗与跨轮清理」：「机读线侧用同一个下标取（`history[expiringIndex] ?? null`），越界即 `null`」∥「`history` 因此比 `_turns` 多一个尚未登记的在途轮元素，尾部一项对一项。」；「轮记录与嵌套线并存」：「两个数组的长度不相等：压缩把被摘要覆盖的轮元素整条移出外层」∥「记录的最后一项对应外层的倒数第二个元素，往前一一对应」；需求 §5「为正数 N 时最近 N 轮原样保留」；`context.mjs`「agent.history = cutTurns(before, from, to)」；`turn-projection.mjs`「const expiringTurn = history[expiringIndex] ?? null」；批档 §2「窗内那一轮的工具调用一条不少」 |
    | 2 | 🟡 | New | 批档 §2「同一份会话夹具跑两程——第一程两个键都不写，第二程两个键都写 0」∥「跑过 2 轮后读机读线」∥ 对照条「CLI `/config` 里对 `agent.compactThreshold` 与 `agent.keepToolTurns` 依次输入」 |
    | 3 | 🔵 | New | 批档 §2「收口面按收口那一刻盘上的长度复量，越 500 行的档在本段补写处置。」；CODE-TIER §2.3「把 500 搬进收口门，或让两条线在同一时点都判，都是漂移。」 |
    | 4 | 🔵 | Unfixed | 批档 §2 验收对照「设计档 §6.1 需求落点引的那句已按需求现行措辞重抄，不再写「两轮」。读者 = 设计档 §6.1」；METHODOLOGY §8「不用“某句话仍在场”的散文锚代替行为验证。」 |
    | 5 | 🔵 | Unfixed | 批档 §1「调查」「库外 = B 类：改动面 = 上述仓内配置键、保留窗逻辑与三端设置面；外部断言 = 零。」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔵 | New | 设计档「保留窗与跨轮清理」：「登记当刻 `_turns` 比 `history` 多 k 条（k = 压掉的轮元素数）」；同句「`_turns.push` 在取值之后」；`turn-projection.mjs`「const expiringIndex = agent._turns.length - TOOL_PROCESS_WINDOW」∥「agent._turns.push(record)」；批档 §2「差额就是这次压掉的轮数」 |
    | 2 | 🔵 | Unfixed | 批档 §2 验收对照「且与需求档 §4 那一句逐字相同、句内不出现固定轮数；判法 = 取两处原句比对」；METHODOLOGY §8「不用“某句话仍在场”的散文锚代替行为验证。」 |
    | 3 | 🔵 | New | 批档 §2「残余测量：压缩之后 `agent.history.length`（外层轮元素数）与 `_turns` 的条数不再相等，差额就是这次压掉的轮数」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 0 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 需求确认

- 12:20 用户回「1. 确认， 2.三端」：确认需求五要素与三端 UI 范围，并确认「未配置 = 全保留」的破坏性默认。
- 12:35 用户裁定单源：「要求它统一业务逻辑，不能各端自成一套。」
- 12:40 用户裁定扩范围：「扩」——服务端压缩线纳入本批。
- 12:44 用户裁定接受现状：「接受现状」——服务端算式同源、输入不读客户端配置。
- 12:5x 用户裁定输入面校验：「不允许填这些值，输入的时候校验啊！」三端输入面拒绝非法值。

### 设计批准

- 13:0x 第 4 轮设计评审 `VERDICT: pass`，设计 token 签发。
- 12:51 用户批级授权「自动跑完」，范围 = 本批全部剩余步骤，含复评、实施派单、验证、收口。

### 实施批准

- 批级授权覆盖实施派单，主 agent 在 token 签发后直接 spawn eng-coder。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

- **条目 A（压缩线 0 = 不配置）**：`thincoder-core/window-policy.mjs` 新增 `nonNegativeIntValue(raw)`（唯一取值域谓词），`resolveCompactThreshold` 首行过它——`v !== null && v > 0` 才是显式线，0 ∥ 缺省 ∥ 手改的负数 ∥ 小数 ∥ 非数字一律走 auto 支。`thincoder-core/config.mjs` 装载期一次调用取三档，非法值告警一条（模块级 `Set` 去重 + `warnConfigCountOnce(key, raw)`，报文点名键、取值与缺省语义）。
- **条目 B（保留轮数可配置）**：`thincoder-core/agent/turn-tool-process.mjs` 删 `TOOL_PROCESS_WINDOW`（连同「常量不是配置项」那行注释），新增 `toolProcessWindow(agent)`（过同一谓词、`null` 记 0），`retentionWindowStart` 窗宽 0 返回 `{ turn: history.length, msg: 0 }`。`turn-projection.mjs` 的 `registerCompletedTurn` 改成两个独立下标（轮记录侧 `_turns.length − N`、机读线侧 `history.length − 1 − N`、各自越界即 `null`，`if (expiring)` 那道闸保留），import/re-export 面把 `TOOL_PROCESS_WINDOW` 换成 `toolProcessWindow`。`config-defaults.mjs` 的 `DEFAULTS.agent` 不添键，只留一条同形注记（缺省 = 全部保留；补一个 2 即推翻）。
- **条目 C（判据单源）**：CLI（`cmd-config.mjs`）与 VSCode（`settings-panel-write.mjs`）直接 `import { nonNegativeIntValue } from "@thincoder/core/window-policy.mjs"`；desktop 判定落主进程 `src/main/settings.mjs` 的 `settings:agent` 写径（`COUNT_VALUE_PATHS` + 谓词，回执 `{ ok: false, reason: "<path> must be a non-negative integer" }`、零写盘），renderer 只采集与渲染回执。
- **条目 D（服务端与核同源）**：`thincoder-server/src/agent/chat-compact.mjs` 删 `DEFAULT_COMPACT_THRESHOLD`，新增 `loadCorePolicy`（`assertCoreFace(mod, ["resolveCompactThreshold","resolveWorkMode"], "config")`），`compactTurnHistory` 去掉 `threshold` 参数、改取 `policy.resolveCompactThreshold(undefined, provider, workMode).value`，失败面 `noteCoreFaceDegraded(log, "compact", e)` + `skip("core_missing")`。
- **集成用例**：`test/RTM.md` 加故事索引一行（CLI 67）、`test/rtm/loop.md` 加同名一节与三行用例、用例住新档 `test/integration/context-caps-config.test.mjs`（67-1 ∥ 67-2 ∥ 67-3）。
- **批次单测**：`docs/batches/2026-11-21-context-caps-config.test.mjs`（16 例；收口即删）。

### 决策披露表

| 需求条目 | 状态 | 落点与说明 |
|---|---|---|
| A · 压缩线 0 = 不配置（判据 = 有限正数） | ✅ 完成 | `window-policy.mjs` 的 `nonNegativeIntValue` + `resolveCompactThreshold`；`config.mjs` 三档落值 |
| A · 非法值装载期兜底 + 一条告警 | ✅ 完成 | `warnConfigCountOnce`；同进程再装载不重复（单测断言） |
| B · 保留窗宽 = `agent.keepToolTurns`（0 ∥ 缺省 = 全部保留） | ✅ 完成 | `toolProcessWindow` + `retentionWindowStart` 窗宽 0 支 |
| B · 目标轮在两本账上各自定位 | ✅ 完成 | `registerCompletedTurn` 两个下标独立取、越界即 null、闸保留 |
| B · `DEFAULTS.agent` 不添键 + 同形注记 | ✅ 完成 | `config-defaults.mjs`（`Object.hasOwn` 为假由单测断言） |
| C · CLI 输入面拒写（两个键同一判据） | ✅ 完成 | `/config` 主菜单数值项 + 谓词闸，`auto` 字面仍删键 |
| C · desktop 输入面拒写（判定落主进程） | ✅ 完成 | `settings:agent` 写径过谓词；renderer `namedOut` 零取值域判断 |
| C · VSCode 输入面拒写（整载荷零写） | ✅ 完成 | `saveAgentSettingsFromPanel` 返回点名报文；0 写 0、空串删键 |
| C · 三端文案（含「只收整数」/「0 = 全部保留」） | ✅ 完成 | CLI 提示后缀与回显、desktop `i18n-views.mjs` 双语、VSC `locales/{en,zh}.json` |
| C · VSC 写/读面补 `keepToolTurns` | ✅ 完成 | `webview/settings-agent.js`（控件 + 载荷 + `EDIT_FIELDS`）、`extension/settings.mjs`（读面与 push 快照） |
| D · 服务端压缩线与核同源 | ✅ 完成 | `chat-compact.mjs`；`chat.mjs` 零改 |
| 集成用例增量（RTM 一行 / loop 一节 / 新用例档三例） | ✅ 完成 | 三例实跑通过（见验证读数） |
| 设计档落点（§1 ∥ §1.1 ∥ §1.2 ∥ §2.2 ∥ §2.5 ∥ §6.1 ∥ §7.2 ∥ §10 ∥ §2.2.2） | ✅ 无需改动 | 设计档由 eng-designer 落就；本席只读，落地核对见下节 |

### 越出设计面的改动（逐条 · 理由）

| 档 | 改动 | 理由 |
|---|---|---|
| `thincoder-cli/src/tui/cmd-config.mjs` | 「View full config」面补一行 `agent.keepToolTurns` 读数 | 设计只点名主菜单项；主菜单与全量视图是同一个显示面的两处，只补一处会让两处读数不一致。只读，不新增写面。 |
| `thincoder-desktop/renderer/mount-settings-segments-agent.mjs` | 失败回执后补 `paintSettings()` | 设计写「控件回退现值」——不回绘，框里留着被拒的非法值，回退不成立。 |
| `thincoder-core/config-defaults.mjs` | 同表 `compactThreshold` 注记里的 `§6.17` 改成 `§2.2` | 该节号在现行设计档不存在（§1–§10），顺手改成本键真正的归属节；属相邻可见缺陷。 |
| `thincoder-cli/src/tui/cmd-config.mjs` ∥ `config-helpers.mjs` | 6 处残留 `§6.17` 改为 `§2.2` | 同上；都是压缩阈值显示/写回面的注记，正是本批改动区。 |
| `thincoder-server/src/agent/chat-compact.mjs` | 删掉一句「2026-10-18 …核已删同名常量…」的历史注记 | 该注记的对象（`DEFAULT_COMPACT_THRESHOLD`）已被本批整条删除，句子无处指向。 |
| `thincoder-desktop/renderer/views/settings-agent.mjs` | `NAMED_FIELDS` 计数注记 21 → 23 | 盘上实条数加本批一键后为 23（原注记 21 与改动前的 22 条已不符）；按实测条数写，避免下一位按错数判决。 |

### 落地核对（设计档漂移）

**落地核对：1 处宽严差，供收口裁定。** 设计档 §2.2 与 §1「保留窗与跨轮清理」写「装载期把该键清出内存镜像」；本席对 `keepToolTurns` 用 `delete` 真清出，对 `compactThreshold` 按 §2 的代码块落成 `merged.agent.compactThreshold = undefined`。

两处读面等价（`resolveCompactThreshold(undefined, …)` 都走 auto 支），差别只在 `Object.hasOwn` 仍为真。

若收口要求严格清出，改法是同一处加一行 `delete`；本席按 §2 的显式代码块落地，不自行改口径。

其余落地核对：设计档点名的函数名、签名、文案与三端通道（CLI ∥ VSC 直引核谓词、desktop 判定落主进程）逐条对得上；未发现「代码使某句设计陈述不成立」的其它情形。

### 验证读数（命令 + 结果）

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-21-context-caps-config.test.mjs` | `tests 16 · pass 16 · fail 0` |
| `node --test test/integration/context-caps-config.test.mjs` | `tests 3 · pass 3 · fail 0`（`CLI 67-1` ∥ `67-2` ∥ `67-3`） |
| `node --check` × 15 档（core 5 ∥ CLI 2 ∥ desktop 4 ∥ VSCode 3 ∥ server 1） | 全部 `Syntax: OK` |
| `doc_check(mode="gate", docs=["test/RTM.md","test/rtm/loop.md"])` | `DOC-CHECK GATE: PASS` |

**红侧读数**（先让检查在应当失败处失败，再信它的通过）：

1. `toolProcessWindow` 探针改回常量 `2` ⇒ 批次单测 7 例转红（含「窗宽 0：最早轮仍在线上」「窗宽 N=1：调用组下线」「压缩之后登记」），集成三例全红（`67-1` 第 1 轮工具段消失、`67-2` 最早轮一条不删）。
2. `registerCompletedTurn` 探针改回共用 `_turns` 侧下标 ⇒ 「压缩之后登记」转红（`1 !== 0`：窗宽外那一轮没被清）。
3. 摘掉 `keepToolTurns` 的装载期告警调用 ⇒ 装载期那条断言转红（`1 !== 2`，实得只剩 `compactThreshold` 一条）。
4. CLI 谓词探针换成 `Number(...) || 0` ⇒ 集成 `67-3` 转红（`0 !== 6`，六次都落盘、零错误行）。

### 轮次与终态

- **内部发散审计轮**：按父侧本轮指令（「直接做最后验证、写 §5、交报告」）未单开独立审计 spawn；发散面以本表与红侧读数自查覆盖。
- **代码评审（advisor code review）轮**：本席工具表里没有 `advisor`，未跑。
- **终态**：`clean`（`node --check` 全绿、批次单测 16/16、集成 3/3、`doc_check` gate PASS、四处红侧均按预期失败后复位）。

### 未做与线索

- 服务端在本工作区装载核面会退成 `core_missing`（`thincoder-server/node_modules` 不带 `@thincoder/core`，只有生产镜像声明依赖）——既有三档同形行为，非本批引入；服务端读数因此按既有注入口 `corePolicy` 直引真件。
- 改动面之外仍有 `§6.17` 指向不存在的设计节：`thincoder-core/agent/run-stages.mjs` ∥ `setup.mjs` ∥ `context.mjs` ∥ `token-window.mjs` ∥ `window-policy.mjs`（另两处判据段）∥ `session-lifecycle.mjs` 及 VSC/desktop 若干档。本批只改了改动区内的 6 处；其余留给各自的改动轮。
- `_checkKnownKeyValue` 对两个键不设类型判据（两键都不在 `DEFAULTS.agent`），故谓词闸是唯一判定；未出现重叠。

### 追加轮（父侧 §1「第 5 轮实施 fix 边界」#1）

**#1 → 改动**：`thincoder-core/config.mjs` · `loadConfig` 的 compaction threshold 三档落值 · 原话（改动前 → 改动后）：

```text
-  merged.agent.compactThreshold = thresholdResolved.auto ? undefined : thresholdResolved.value
+  if (thresholdResolved.auto) delete merged.agent.compactThreshold
+  else merged.agent.compactThreshold = thresholdResolved.value
```

同处三行头注同步改写：auto 支由「`undefined` + `auto: true`」改为「键清出内存镜像（`delete`，与下面 `keepToolTurns` 同一做法）」，注释与实现在同一轮对齐。`compactThresholdResolved` 与 `compactThresholdAuto` 两行零改，派生值照写。

**同步的断言（本批单测档，收口即删）**：`docs/batches/2026-11-21-context-caps-config.test.mjs` 两处把 `assert.equal(agent.compactThreshold, undefined)` 换成 `assert.equal(Object.hasOwn(agent, "compactThreshold"), false)`。前者在 `= undefined` 与 `delete` 两种实现下都过，判不出本轮差别；后者才判得出。

`0` 那条另补 `compactThresholdResolved > 0`，守住「派生值仍写入显示面」。

**上述验收的实跑读数**：

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-21-context-caps-config.test.mjs`（旧实现 `= undefined`，红侧先跑） | `tests 16 · pass 14 · fail 2`——失败正是两条 `Object.hasOwn` 断言（`true !== false`） |
| 同上（`delete` 落地后） | `tests 16 · pass 16 · fail 0` |
| `node --test test/integration/context-caps-config.test.mjs` | `tests 3 · pass 3 · fail 0`（`CLI 67-1` ∥ `67-2` ∥ `67-3`） |
| `node --check thincoder-core/config.mjs` | `Syntax OK` |

**落地核对：无新漂移。** 设计档 §2.2「手改配置与旧版本落盘的键绕过输入面，这一路是兜底：装载期把该键清出内存镜像、按缺省语义取值（自动派生）」与 §1「保留窗与跨轮清理」同句，现由代码成立（`Object.hasOwn` 为假）；上一轮记录的宽严差由此消解。

**一处供收口知晓（本席无权改）**：批档 §2「机制设计 A」的代码块仍写 `merged.agent.compactThreshold = r.auto ? undefined : r.value`，与落地后的 `delete` 不同形。准则是设计档的「清出内存镜像」，实现在 §1「第 5 轮实施 fix 边界」#1 的裁定下落成 `delete`；该代码块属设计席的笔，本席不改。

**内部评审轮**：`advisor` code review（`paths` = `thincoder-core/config.mjs` ∥ 本批单测档，`documents` = 设计档）跑 1 轮，`VERDICT: pass`，计数 `🔴 0 · 🟡 0 · 🔵 1`。那条 🔵 = 单测档「恰 2 条告警」的断言依赖模块级去重集的进程内时序，建议补一个测试专用复位。**本席不改**：该单测档收口即删，为它给 `config.mjs` 加测试专用复位面属过度设计；风险随档删除消失。

**终态**：`clean`（红侧先失败、落地后批次单测 16/16 与集成 3/3 全绿、`node --check` OK、`advisor` pass）。

## §6 验证与收口（父代理）

### 父侧验收读数

| 项 | 命令 | 结果 |
|---|---|---|
| 集成用例 | `node --test test/integration/context-caps-config.test.mjs` | 3 tests / 3 pass / 0 fail |
| 批次单测 | `node --test docs/batches/2026-11-21-context-caps-config.test.mjs` | 16 tests / 16 pass / 0 fail |
| 同一单测改前（红侧） | 同上 | 14 / 16 失败 |
| 文档检查 | `doc_check mode=gate` | PASS |
| 语法检查 | `node --check` | 通过 |

批次单测文件已按纪律删除，读数留在 §5 与本表。

### 需求条 → 实现坐标

| 需求条 | 实现坐标 |
|---|---|
| §2 阈值正数才显式、0 与缺省同义 | `window-policy.mjs` 的 `resolveCompactThreshold`：`v !== null && v > 0` |
| §2 输入面只收空值或非负整数 | `nonNegativeIntValue` 单源，CLI / desktop / VSCode 三端调用同一谓词 |
| §5 保留轮数 0 或缺省 = 全留 | `turn-tool-process.mjs` 的 `toolProcessWindow` 与 `retentionWindowStart` |
| §5 保留窗内的轮次重启后仍在 | `turn-projection.mjs` 的 `registerCompletedTurn`，两数组各按自身长度取下标 |
| §9 手改非法值兜底并告警 | `config.mjs` 装载期 `delete` 键 + `warnConfigCountOnce` |
| 服务端算式同源 | `chat-compact.mjs` 改调 `resolveCompactThreshold(undefined, provider, workMode).value` |

### 落地核对（D17）

- 需求档六处改动全部有对应实现，无一条悬空。
- 设计档四条目 A、B、C、D 逐条落地，没有一句被实现推翻。
- 一处文档与代码不同形：§2「机制设计 A」的代码块仍写 `= undefined`，实现为 `delete`。以设计档「装载期把该键清出内存镜像」为准，该示例已过时。§2 是设计席的笔，主 agent 无写入权，记录于此。

### 遗留结算

设计评审第 4 轮的三条 🔵 不阻塞：数值偏差、散文锚、交接说明，均为表述层面，不改变任何判据，实现按设计档正解落地。设计档已冻结，本批不回改。

### 越界线索

eng-coder 在 §5 声明的越界线索不属本批改动面，未记账，留用户决定是否另开批。

### 台账

- `#2606` 属本批，结算为已核销。
- `#2608`（服务端按发起会话的客户端配置派生）保持 `待讨论`，条件触发。
