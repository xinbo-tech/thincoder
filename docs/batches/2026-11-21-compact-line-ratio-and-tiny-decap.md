# 2026-11-21 · compact-line-ratio-and-tiny-decap
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 会话要求：agent.compactThreshold 填 0 时改用窗口比率（COMPACT_RATIO = 0.6）触发压缩；tiny 档取消窗口封顶，跟随模型参数。。
> 台账 = #2618（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 26eb3733758c617c5a5f3c6c3be800c17fad870a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 讨论来源

用户 2026-11-21 在 CLI `/config` 上把 `agent.compactThreshold` 与 `agent.keepToolTurns` 都填 0，看到显示为 `262144 (auto)` 与 `(all)`，由此提出：0 时改用系统的压缩触发比率（`COMPACT_RATIO = 0.6`），并追加 tiny 档不再限制上下文长度。

## 已查

- 库内 = 已查：`compactThreshold 缺省 / COMPACT_RATIO / TINY_WINDOW_CAP` → 命中 `thincoder-core/window-policy.mjs`（`deriveLines` 算式与 `INJECT_HEADROOM_TOKENS` / `RETAIN_CAP_TOKENS` / `TINY_WINDOW_CAP` 三常量、`resolveCompactThreshold` 两档判据）、`thincoder-core/config.mjs`（装载期三档落值与两条一次性告警）、`thincoder-core/agent/turn-tool-process.mjs`（`keepToolTurns` 读点）、`docs/core/requirements/CONTEXT-COMPACTION.md` §2/§5、`docs/core/design/CONTEXT-COMPACTION.md` §2.1/§2.2、`test/integration/context-caps-config.test.mjs`、旧形态证据在 `thincoder-desktop/dist-r4/win-unpacked/resources/app.asar` 的 `COMPACT_RATIO = 0.6` 段。
- 库外 = B 类：改动面 = `thincoder-core/window-policy.mjs` 及其报文消费点、`thincoder-cli` 与桌面、VSC 三端设置面文案、上述两份文档；外部断言 = 零（不改依赖、协议、外部接口与第三方行为）。

## 已定决定

- **已定决定**：`agent.compactThreshold` 填 0（与缺省同义）时，压缩线改由窗口比率派生，比率取 `COMPACT_RATIO = 0.6`；显式正数仍优先且不再派生 · 用户原话：「COMPACT_RATIO = 0.6 就是这个」 · 时间：2026-11-21 17:29
- **已定决定**：tiny 档不再限制上下文长度，有效窗口跟随模型参数，`TINY_WINDOW_CAP` 的窗口封顶口径退场 · 用户原话：「tiny模式我也不打算限制上下文长度了，跟着模型参数走就行。」 · 时间：2026-11-21 17:29
- **已定决定**：`agent.keepToolTurns` 保持 0（全部轮次原样保留），本批不改该键 · 用户原话：「agent.keepToolTurns = (all)」 · 时间：2026-11-21 17:29

## 待裁（须用户定，定后本批才进需求档）

1. 比率臂与绝对余量臂的组合形态：A1 = `min(limit − 50000, floor(有效窗口 × 0.6))`；A2 = `min(limit − 50000, max(262144, floor(有效窗口 × 0.6)))`。差别只在「窗口落在 145K–437K 且输出预留很小时，线会不会比今天低」。
2. 反转确认：撤掉 `RETAIN_CAP_TOKENS = 262144` 作为压缩线上限（留着它，比率在 1M 窗口上恒被压回 262,144，本批要求零效果），推翻 2026-11-15 16:15 的封顶裁定。
3. 三端设置面提示文案是否改为「0 = 自动（窗口 × 0.6）」。
4. 是否再加一个绝对地板（如 40K）。倾向不加：`min(limit, ·)` 已兜上限，多一个地板即多一把尺子。

## 边界（本批不做）

- 不改 `agent.keepToolTurns` 语义与读点。
- 不改评审面（`thincoder-core/advisor/compaction.mjs`）自己的 0.8 × 0.8 触发比率。
- 不重算 `INJECT_HEADROOM_TOKENS` 的 50000 取值；它在本批继续作短窗口的绝对余量臂。

- **已定决定**：自动压缩线取 A2 形态——比率臂与绝对余量臂取小，且比率臂带 262,144 下限（`threshold = min(limit − headroom, max(262144, floor(有效窗口 × 0.6)))`），保证任何配置下压缩线不低于今天 · 用户原话：「我认可A2方案」 · 时间：2026-11-21 17:35
- **待裁（本轮新增）**：`INJECT_HEADROOM_TOKENS = 50000` 是否照旧适用于小窗口。用户质疑「对小模型来说预留太多」。事实核对：`contextUsage` 的 `total` 已含 `system ∥ tools ∥ retained ∥ inject ∥ sessionHead ∥ pending`（设计档 §2.5 同口径），所以该余量对「当轮已计入的注入」是重复预留，其真实用途只剩三条——下一轮注入增长、估算误差、压缩线必须留在物理线下方这段操作余量。
  - 候选一：照旧 50000（小窗口代价最大，128K 窗口下压缩线只剩 46,000）。
  - 候选二：改为与 `limit` 成比例并设绝对上限，如 `headroom = min(50000, floor(0.25 × limit))`；1M 窗口读数不变（仍 600,000），128K 窗口从 46,000 抬到 72,000。
  - 候选三：改成按装配面实测注入（`face.inject + sessionHead + pending`）现算，不设常量；实现面最大，且有「测量后到发送前还会长」的残余风险。

- **已定决定**：注入余量与输入上限成比例并设绝对上限——`headroom = min(50_000, floor(0.25 × limit))`；小窗口按比例付，大窗口封在 50,000 · 用户原话：「二好。」 · 时间：2026-11-21 17:37
- **已定决定**（承接上一条，本批目标态的完整算式）：`limit = 有效窗口 − 输出预留`；`headroom = min(50_000, floor(0.25 × limit))`；`threshold = min(limit − headroom, max(262_144, floor(0.6 × 有效窗口)))`；显式正数仍优先且不派生。有效窗口三档同口径 = 模型窗口。
- **需求档已改**：`docs/core/requirements/CONTEXT-COMPACTION.md` §2 三条（有效窗口口径 / 压缩线两支 / 余量比例）与 §10 三条验收（窗口三档同值 / 压缩线两支 / 余量随上限收缩）已按上一条目标态重写，`doc_check gate` = PASS。

## 遗留待设计席裁决

1. 设计档 `docs/core/design/CONTEXT-COMPACTION.md` §2.1 与 §2.2 仍写 tiny 封窗口（§2.1 的窗口算式、§2.2「两个 262144 不是一回事」那句）、仍写 `threshold = min(limit − INJECT_HEADROOM_TOKENS, RETAIN_CAP_TOKENS)`、并以「一个量两套刻度」否掉比例式——这三处须按新目标态整段重写，且要写清「为什么这次比例优于绝对量、留下什么代价」。
2. `TINY_WINDOW_CAP` 退场后 `capWindow` / `effectiveWindow` / `policyBudget` / `resolveCompactThreshold` 的 `workMode` 形参是否保留，由设计席裁定并在设计档写明；`assertWorkMode` 的判据不得因此变成无主校验。
3. `INJECT_HEADROOM_TOKENS` 变成比例式后，三处报文（`provider/errors.mjs`、`agent/setup.mjs`、`agent-tools/context.mjs`）里逐字复述 50000 与「needs 50000 of headroom」的措辞须一并收正。
4. 三端设置面提示文案改为「0 = 自动（窗口 × 0.6）」——尚未获用户明确同意，设计席先按此写、待批准时一并确认。

## 设计交付复核（主 agent，2026-11-21 17:52）

设计席交付 `docs/core/design/CONTEXT-COMPACTION.md` 与 §2。复核结论：需求 §2／§10 的七条验收逐条有落点，算式、四个常量、单调性、恒低于物理线、`threshold ≤ 0` 不可达、`workMode` 退场、三处报文收正三端文案待确认——全部在档。

设计席上抛的「需求档第二分句与算式不自洽」成立，本 agent 已在本轮收正需求档 §2 与 §10（改为「两支按算出的取值接管，不按窗口区间分工」），该上抛项结案。

复核发现设计档内两处与同档 §2.2 矛盾，须修正后再送评审：

1. §10 验证常态一句仍写「小窗口由 `limit − headroom` 接管，大窗口由 `0.6 × 窗口` 接管」，与 §2.2「任何一句「窗口低于某数就由第一支接管」都不成立」直接冲突。
2. §10 服务端同源一条把 `resolveCompactThreshold` 写成三实参 `(undefined, provider, resolveWorkMode(...))`，与 §2.3「档位不再是一个入参、`assertWorkMode` 删除」冲突。

另：§2.6 验收对照第三行仍引需求档改前的旧句子并标「不自洽」，该句已被替换，须同步；§2.8 上抛一须标结案。

- **已定决定**：256K 这个概念整体退役——压缩线不再有系统级固定值或固定上限，第二支退成纯比率 `floor(0.6 × 有效窗口)`；用户要限制就用 `agent.compactThreshold` 的显式正数，该值直接生效、不派生。由此 2026-11-15 16:15 的 `RETAIN_CAP_TOKENS` 封顶裁定作废，A2 降为 A1 形态 · 用户原话：「我就是让上次定的那个概念退役，不再用256K这个概念了，系统不给这个约束了，如果用户想限制，用config里设置参数控制。」 · 时间：2026-11-21 17:48
- **需求档已改**：`docs/core/requirements/CONTEXT-COMPACTION.md` §2 两处去掉 262,144 下限并写明「系统不另设固定的线值或固定上限」；全档已无 `262` 命中。

## 本批目标态（定稿）

`limit = 有效窗口 − 输出预留`；`headroom = min(50_000, floor(0.25 × limit))`；`threshold = min(limit − headroom, floor(0.6 × 有效窗口))`；显式正数优先。有效窗口三档同口径 = 模型窗口。

## 修正轮范围（待开工令）

1. 设计档 §10 验证常态一句仍按窗口区间分工，与 §2.2 冲突。
2. 设计档 §10 服务端同源一条仍写三实参 `resolveCompactThreshold`，与 §2.3 冲突。
3. `COMPACT_LINE_FLOOR_TOKENS` 与 §2.2 第二支的 262,144 下限整条退场：算式、常量、§1.2 三问条目、§2.2 的接管叙事与反例算例、§10 验证条一并改写；`RETAIN_CAP_TOKENS` 与「注意力护栏从绝对线换成比例线」那段须重写为新形态下的论证。
4. 批档 §2.6 第三行改用需求档现行句子、§2.8 上抛一标结案。

## 修正轮复核（主 agent，2026-11-21 17:55）

设计席 `#2` 修正轮已交付。逐处实读复核：

- 设计档 §10 验证常态一句已改为「两支按算出的取值接管，不按窗口区间分工」（设计档「验证常态」段首句），与 §2.2「两支按值接管」一段一致。
- 设计档 §10 服务端同源一条已改为 `resolveCompactThreshold(undefined, provider).value`，两实参，与 §2.3「档位不是入参」一致。
- 256K 已全线退役：算式第二支为 `floor(COMPACT_RATIO × window)`（设计档 §2.2 算式块），常量只剩 `INJECT_HEADROOM_MAX_TOKENS` ∥ `INJECT_HEADROOM_RATIO` ∥ `COMPACT_RATIO`；`COMPACT_LINE_FLOOR_TOKENS` 零命中；设计档全文仅「被否掉的候选」保留一处 262144，作为被否决候选的来由陈述，形态正确。
- 批档 §2.6 第三行已换用需求档现行句子；§2.8 上抛一标「已结案」。

**算式权威版本**：本节两条早期已定决定（17:35 认可 A2、17:47 完整算式）里的 `max(262_144, …)` 分句已被 17:48 的「256K 概念退役」取代，现行算式以「本批目标态（定稿）」一节为准：`threshold = min(limit − headroom, floor(0.6 × 有效窗口))`。

下一步：待用户发话送设计评审。

- **自动推进**：已授权 · 范围：本批剩余全部步骤——三端文案定稿 → 设计档文案修正轮 → 设计评审与其修正轮 → 用户批准（本授权即批准依据）→ 实施 → 收口 · 用户原话：「自动跑完」 · 时间：2026-11-21 17:54
- **已定决定**：三端 `agent.compactThreshold` 的 0 语义提示文案统一为「0 = 自动（压缩线取窗口的六成）」，不带任何固定下限或固定上限；CLI ∥ desktop ∥ VSC 三处同义 · 用户原话：「自动跑完」（本条据此授权由本 agent 定稿） · 时间：2026-11-21 17:54

## 设计评审第一轮裁决（主 agent，2026-11-21 18:02）

评审 VERDICT = pass，无 🔴，8 条发现（6 🟡 + 2 🔵）。逐条核对源档后裁决：8 条全部成立，无一条驳回。

| # | 严重度 | 裁决 | 核对与处置 |
|---|---|---|---|
| 1 | 🟡 | 认可，收口解 | 设计档 §2.2 的 128K 算例只算了第一支：131,072 窗口 / 8K 预留 ⇒ `limit` 122,880、余量 30,720、第一支 92,160，但第二支 `floor(0.6 × 131,072)` = 78,643 更小。算例须补第二支。 |
| 2 | 🟡 | 认可，收口解 | 设计档 §5.2「`effectiveWindow` 每次读档位」与 §2.1／§2.3 冲突：档位已不是入参。 |
| 3 | 🟡 | 认可，收口解 | 设计档 §2.2.1「`threshold ≤ 0` 按 §2.4 处置」与同档 §2.4「`threshold ≤ 0` 不再是可达判据」冲突，须删该分句。 |
| 4 | 🟡 | 认可，收口解 | `TINY_WINDOW_CAP` / `capWindow` 在设计档全文零命中（grep 复核）。代码侧退场由 §2.1 第 3 条承担，不影响实施；档面须补一句说明这两个符号退场。 |
| 5 | 🟡 | 认可，收口解 | §2.7 RTM 增量只有标题、没有断言语义，改写/新增两行的落点与可断言语义须补齐。 |
| 6 | 🔵 | 认可，收口解 | §2.5 机读清单的分拆方案列写的是读数（「613 内容行」「504 内容行」），属 D12 违规，须改为处置说明。 |
| 7 | 🔵 | 认可，收口解 | §2.5 行「由实施席以 `countContentLines` 各量一次……越 500 写不拆理由」是流程叙述，不是分拆方案。 |
| 8 | 🔵 | 认可，收口解 | 设计档 §2.2 说「第一支在 `limit ≥ 4` 时严格小于 `limit`」，而 §4 说 `reserve = window` 时 `threshold < 0`；后者实为不可达（`budgetOf` 先夹到地板 1）。 |

「收口解」= 设计档已通过评审、`designToken` 绑定当前字节，此刻改档会作废令牌；本轮按流程先实施，这 8 条在收口前用「消费令牌 → 设计修正轮 → 复评」结算，结算证据写入 §6。

## 实施交付验证（主 agent，2026-11-21 18:12）

自读证据（非采信实施席报告）：

- `thincoder-core/window-policy.mjs`：`COMPACT_RATIO = 0.6` ∥ `INJECT_HEADROOM_MAX_TOKENS = 50000` ∥ `INJECT_HEADROOM_RATIO = 0.25` 三常量；`headroom = Math.min(INJECT_HEADROOM_MAX_TOKENS, Math.floor(INJECT_HEADROOM_RATIO * limit))`、`threshold = Math.min(limit - headroom, Math.floor(COMPACT_RATIO * window))`，与需求档算式逐字一致；`effectiveWindow(provider)` 与 `resolveCompactThreshold(explicit, modelOrProvider)` 均无 `workMode`。
- 全仓 `*.mjs` 扫 `RETAIN_CAP_TOKENS` ∥ `INJECT_HEADROOM_TOKENS` ∥ `TINY_WINDOW_CAP` ∥ `assertWorkMode`：零命中。`capWindow` 仅余 `agent-tools/ssh-transport.mjs` 的同名异函数（SSH 输出截窗），与本批无关。
- 三端文案逐处实读命中：`cmd-config.mjs` 三段、`config-helpers.mjs` 两句、`i18n-views.mjs` 中英、`locales/en.json` 与 `zh.json` 的 `settings.compactThreshold` 与 `compactThresholdHelp`。
- 服务端 `chat-compact.mjs`：`policy.resolveCompactThreshold(undefined, provider).value`，两实参，档内无第二个阈值常量。
- 集成读数：`context-caps-config` ∥ `context-percent-calibrated` ∥ `desktop-work-mode` ∥ `session-machine-line-restore` 四档共 9 例，8 pass ∥ 1 fail（CLI 57-1）。

## 两条红例的独立归因（不看实施席自称）

- 建 HEAD 干净 worktree（`.thincoder/tmp/head2618`，`git worktree add HEAD`，四包子包 `node_modules` 用目录联接补齐），在**未含本批任何改动**的树上跑：
  - `session-machine-line-restore` ⇒ CLI 57-1 同一断言红（「重开后会话头块应恰一处，实得 2」），57-2 ∥ 57-3 绿。
  - `anthropic-tool-roundtrip` ⇒ CLI 1-3 红（「第 1 轮（窗外）的工具调用与结果不得再装」），1-1 ∥ 1-2 绿。
- 结论：两条在 HEAD 即红，与本批无关，属既有缺陷。worktree 已删除，主仓工作树未被触碰。
- 该既有缺陷报用户提请定（归批 ∥ 认账不排期），本批不修。

## 设计修正轮范围（8 条评审发现的结算）

1. `docs/core/design/CONTEXT-COMPACTION.md` §2.2 的 128K 算例补第二支（`floor(0.6 × 131,072)` = 78,643 才是压缩线）。
2. §5.2「`effectiveWindow` 每次读档位」改为不读档位。
3. §2.2.1「`threshold ≤ 0` 按 §2.4 处置」删除，与 §2.4 对齐。
4. §2.1 补一句：`TINY_WINDOW_CAP` 与 `capWindow` 已退场（代码侧已删）。
5. §2.7 两行 RTM 改写/新增补断言语义与落点。
6. §2.5 分拆方案列不写读数，改为处置说明。
7. §2.5 流程叙述改为分拆方案或写明不拆的理由。
8. §4 与 §2.2 关于 `reserve = window` 时 `threshold` 的措辞对齐（实为不可达）。

## 设计评审第二轮裁决（主 agent，2026-11-21 18:28）

评审 `VERDICT: changes-required`，1 🔴 + 4 🟡 + 2 🔵。逐条回源核对：7 条全部成立，无驳回。

| # | 严重度 | 裁决 | 核对与去向 |
|---|---|---|---|
| 1 | 🔴 | Dispatched | §2.5 未列本批实际修改的用例档（`context-window-derivation.test.mjs`、`context-overflow-guard.test.mjs`），后者 538 行越设计时线却无处置。我实读该档末尾第 538 行确认越线，且 `git status` 显示它被本批修改。 |
| 2 | 🟡 | Dispatched | §2.5 称 `thincoder-core/session-lifecycle.mjs`「开档 498 → 收口 504」，我实读该档末行停在第 498 行（`return historyPercent(...)` 后即文件尾），未越 500 线，该越线申报不成立。 |
| 3 | 🟡 | Dispatched | 设计档 §2.2「余量为 0 的极端格（`limit ≤ 3`）上等于 `limit`」与 §2.2.1「`min` 的第一支恒不超过 `limit`，压缩线因此不会落在物理线上」在 `limit ≤ 3` 上互斥。 |
| 4 | 🟡 | Fixed | 需求档 §2 原写「比例只此一个」，而注入余量已是 `0.25 × limit` 比例。本轮改为「比例项只有两处：窗口比例只用于压缩线的比率臂，输入上限比例只用于注入余量，此外不再有第三个比例」。 |
| 5 | 🟡 | Dispatched | §2.7 三个用例未写所服务需求条与入口档。 |
| 6 | 🔵 | Dispatched | §2.9 库外一行只写 B 类，未点名改动面与外部断言范围。 |
| 7 | 🔵 | Dispatched | §2.7 用例标题「余量按比例收缩」少「注入」二字。 |

处置：第 4 条本 agent 已改需求档；其余六条派设计修正轮，改完复评第三轮。

## 设计评审第三轮裁决（主 agent，2026-11-21 18:41）

评审 `VERDICT: pass`：第二轮 7 条全部结清，新开 1 🟡 + 2 🔵。

| # | 严重度 | 裁决 | 处置 |
|---|---|---|---|
| 1–7 | 前表 | Fixed / Accepted | 逐条核对通过（越线两档与 26 档实测、`limit ≤ 3` 口径、需求档比例计数、RTM 三例入口、库外行、标题）。 |
| 8 | 🟡 | Fixed（需求侧）+ Dispatched（设计侧） | 我那条「此外不再有第三个比例」确实过强：`keepTailSize` 的 `floor(有效窗口 / 100000 × 30)` 是第二个窗口比例项。需求档已改为「预算与压缩线的比例项只有两处……尾部保留的条数上限另按窗口取量，不参与预算派生」；设计侧由设计席给该窗口项命名并计入 §2.2 常量清单。 |
| 9 | 🔵 | Dispatched | §2.7 CLI 68 的 ①–④ 全是进程内读数，补一句用户可观察结果。 |

处置：第 8 条需求侧本 agent 已改；第 8、9 条设计侧派设计修正轮，改完复评第四轮再收口。

## 尾部条数符号的裁定（主 agent，2026-11-21 18:52）

设计席问「立符号并派实施席，还是不立符号」。我上一条 `send` 未送达（它先结算了），裁定以本节为准。

我实读 `thincoder-core/token-window.mjs` 后的两个事实：

- `TAIL_FLOOR_MESSAGES` **存在**：`const TAIL_FLOOR_MESSAGES = 10`，同档还被 `keepTail` 修路复用。设计档点名它是正确的，保留。
- `TAIL_COUNT_PER_100K` **不存在**：`keepTailSize` 体内是字面量 `Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))`。设计档把它写成具名常量，就是「档里写了代码该有而没有的东西」，属设计—代码漂移。

裁定：撤掉 `TAIL_COUNT_PER_100K` 这个名字，保留 `TAIL_FLOOR_MESSAGES`，其余按 `keepTailSize` 的字面量描述；**不派实施席，不改 `token-window.mjs`**。理由：尾部条数上限不在本批改动面内，为既有字面量立导出符号是范围外整理；且不立符号与需求档「尾部保留的条数上限另按窗口取量，不参与预算派生」同义。

§2.13 该项写「不改代码：`keepTailSize` 内联字面量，`TAIL_FLOOR_MESSAGES` 为既有符号」，并记本条理由。§2.7 第 9 条照旧落。

## 设计评审第四轮裁决（主 agent，2026-11-21 19:05）

评审 `VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 1。三条逐条回源核对，全部成立，无驳回。

| # | 严重度 | 裁决 | 核对与处置 |
|---|---|---|---|
| 1 | 🟡 | Dispatched | 设计档 §2.2 的 `existing:` 条目写「尾部条数上限不在本批改动面」，属 F2-4 禁止的「会随本轮结束失效的施工账」：收口后「本批」无指代对象。 |
| 2 | 🟡 | Dispatched | 设计档 §4 写「地板 10 由既有的 `TAIL_FLOOR_MESSAGES` 持有」，我实读 `thincoder-core/token-window.mjs` 的 `keepTailSize` 体内是 `Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))` —— 地板是内联字面量 `10`，`TAIL_FLOOR_MESSAGES` 是同档另一个常量、不被这条算式读取。设计—代码漂移成立。 |
| 3 | 🔵 | Dispatched | 设计档 §2.2 被否候选写「600,000 的比率线」，而 §2.2 算例与 §4 对同一量写 629,145，同档两个数。 |

处置：三条派设计修正轮，均属文本层，不改行为；改完不复评（设计档已在第四轮通过，无新实施面），文本修正事实写入 §6。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（第四轮 3 条文本修正已结算，设计档不在本轮复评）

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 2.1 本批条目（覆盖）

1. `agent.compactThreshold` 为 0 或缺省时，压缩线由窗口派生：`threshold = min(limit − headroom, floor(0.6 × window))`——两支取小，比率臂不带下限，系统不给压缩线固定的值或上限；显式正数仍优先且不派生。来源 = §1 已定决定（用户 17:35「我认可A2方案」；17:48「不再用256K这个概念了」把该下限整体退役）。
2. 注入余量改为 `min(50000, floor(0.25 × limit))`。来源 = §1 已定决定（用户 17:37「二好。」）。
3. tiny 档不再限制上下文长度：有效窗口三档同口径，恒等于模型窗口；`TINY_WINDOW_CAP` 与 `capWindow` 退场。来源 = §1 已定决定（用户 17:29）。
4. 遗留四条由设计席裁决（下 §2.4）：设计档三处按新目标态重写 · `workMode` 形参处置 · 三处报文措辞 · 三端提示文案（0 语义按 §1 17:54 的定稿落笔）。

**不覆盖**：`agent.keepToolTurns` 语义与读点（§1 已定：保持 0 = 全部轮次保留）；`thincoder-core/advisor/compaction.mjs` 自己的评审触发比率；`INJECT_HEADROOM_TOKENS` 的 50000 取值本身（只改它的角色，从「余量」改为「余量的绝对封顶」）。

## 2.2 设计档落点

`docs/core/design/CONTEXT-COMPACTION.md`：
- §2.1 有效窗口：窗口算式改为恒等于模型窗口；`capWindow` 与 `TINY_WINDOW_CAP` 退场；advisor 一段改写（窗口同值后差别只剩各自 provider 行）。
- §2.2 两个预算出口：算式块按 `limit` ∥ `headroom` ∥ 两支 ∥ `threshold` 逐行写出，三个常量在此具名，按窗口取量的尾部条数刻度按 `keepTailSize` 的字面量描述（代码里没有对应符号，也不进预算派生）；新增「两支按值接管，不按窗口区间分工」与单调性、压缩线不高于物理线两条性质；注入余量的比例理由与代价；比率臂不带下限、系统不设固定值或固定上限的论证；`threshold ≤ 0` 不再可达。删除旧的比例否证与封顶推论。
- §2.2.1：调用点表的 `policyBudget` 行按窗口同值收正；预留算式不变；三端文案表按「0 = 自动（压缩线取窗口的六成）」重写，并点出文案实际所在的四档（CLI `config-helpers.mjs` ∥ desktop `i18n-views.mjs` ∥ VSC `locales/en.json` ∥ `locales/zh.json`）。
- §2.2.2：服务端派生去档位入参。
- §2.3：尾部预算与读面签名去 `workMode`；新增「档位校验随参数退场」一段。
- §2.4：第二类配置矛盾（`threshold ≤ 0`）退场，报文只剩一种形状。
- §4：尾预算不再有封顶段，示例改按 629,145 算；tiny 压窗口那句删除。
- §10：验证常态一条按「两支按值接管」改写；服务端同源一条去三实参（`resolveCompactThreshold(undefined, provider)`）。
- §1.2：`RETAIN_CAP_TOKENS` 三问条目删除，新增 `COMPACT_RATIO` 与两个余量常量的三问条目；下限常量不立，`COMPACT_LINE_FLOOR_TOKENS` 随 256K 概念一并退场。

## 2.3 机制设计（设计档的落地摘要）

- **压缩线**：`limit = window − reserve`；`headroom = min(50000, floor(0.25 × limit))`；`threshold = min(limit − headroom, floor(0.6 × window))`。两支按值接管，交界随 `reserve` 浮动，不写成某一个窗口数；系统不给压缩线固定的值或上限，要限制就用显式正数。
- **单调性**：第一支在 `limit ≤ 200,000` 段是 `0.75 × limit`，之上是 `limit − 50,000`，连续且斜率不降；第二支线性增长、斜率恒为 0.6。两支同向 ⇒ 派生单调，需求 §2「派生必须单调」由构造满足。
- **不高于物理线**：第一支在 `limit ≥ 4` 时严格小于 `limit`；第二支可能高过 `limit`（输出预留大于窗口四成时），两支取小后由第一支兜住。
- **常量更名与退场**：`INJECT_HEADROOM_TOKENS` = 50000 拆成 `INJECT_HEADROOM_MAX_TOKENS`（封顶）与 `INJECT_HEADROOM_RATIO` = 0.25（占比）；`RETAIN_CAP_TOKENS` 退场，不另立任何下限常量，比率 `COMPACT_RATIO` = 0.6 单独持有；尾部条数上限的窗口刻度（每 100K 窗口 30 条）留在 `keepTailSize` 算式里按字面量描述，不立符号，也不进预算派生。理由：余量已不是绝对量，旧名会把读者带回旧模型；系统不再给压缩线固定的值或上限，再立一个下限常量就把它请回来。
- **第二类矛盾退场**：`headroom` 随 `limit` 收缩 ⇒ `threshold > 0` 恒成立 ⇒ `budgetOf` 的 `contradiction` 只剩 `reserve ≥ window`。三处报文（`provider/errors.mjs` 的 `budgetContradictionError`、`agent/setup.mjs` 的 `contradictionNumbers`、`agent-tools/context.mjs` 的 `compactContradictionNote`）的第二形状与逐字 50000 一并删除，只剩 `window ∥ reserve ∥ 差值` 一种。`limit` 小到装不下非对话面时由 `overhead_exceeds_limit` 那条门报，方向正确。
- **档位参数退场**：`effectiveWindow(provider)`、`policyBudget(provider, spec)`、`resolveCompactThreshold(explicit, modelOrProvider)`、`keepTailSize(provider, historyLen)`、`tailBudgetTokens(provider, fixedOverhead, ratio)`、`historyReading` ∥ `historyPercent(history, provider, ratio)`、`collectStaleToolOutputs(history, provider, protectFrom, fixedOverhead, ratio)` 全部去掉 `workMode`；`capWindow` 与 `assertWorkMode` 删除。理由：一个不影响任何输出的入参比默认值更坏——它让每个调用点以为档位还在参与预算，而 `assertWorkMode` 于是成为一条没有对象可判的入口校验。档位合法性仍由 `resolveWorkMode` 一次判完。
- **三端提示文案**：`agent.compactThreshold` 的 0 语义文案统一为「0 = 自动（压缩线取窗口的六成）」，CLI ∥ desktop ∥ VSC 三处同义，不带固定下限或固定上限（§1 17:54 已定决定）。文案实际住在四处：CLI `config-helpers.mjs` 的提问行后缀与 `cmd-config.mjs` 的 0 回显、删键回显；desktop `renderer/i18n-views.mjs`；VSC `locales/en.json` 与 `locales/zh.json`（含悬停帮助，现行「capped ∥ 有封顶」随 256K 概念删除）。

## 2.4 遗留四条的设计席裁决

1. 设计档三处（§2.1 窗口算式、§2.2 的比率臂与比例否证、`threshold` 算式）已整段重写；「为什么这次比例优于绝对量」落 §2.2 的两段（相对代价 + 代价写明），不保留旧否证。修正轮按 17:48 裁定去掉比率臂下限：算式、常量表、§1.2 三问条目、接管叙事与反例算例一并改写。
2. `workMode` 形参全部删除，理由见 §2.3。`assertWorkMode` 一并删除，不变成无主校验。
3. 三处报文按 §2.3 删除第二形状；逐字复述 50000 的三处措辞随之消失。`window-policy.mjs` 的两条错误报文里 `INJECT_HEADROOM_TOKENS` 插值也随常量更名收正。
4. 三端文案按上文写法落地，不再标 `open`：§1 已于 17:54 定稿（「自动跑完」授权即批准依据），实施轮照此落笔。

## 2.5 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/window-policy.mjs | — |
| thincoder-core/config.mjs | — |
| thincoder-core/token-window.mjs | 不拆：本批只删 `workMode` 形参、把常量拆成取值，不改算式结构、净不增行 |
| thincoder-core/context.mjs | — |
| thincoder-core/context-degrade.mjs | — |
| thincoder-core/session-lifecycle.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| thincoder-core/agent/run-stages.mjs | — |
| thincoder-core/agent-tools/context.mjs | — |
| thincoder-core/provider/errors.mjs | — |
| thincoder-server/src/agent/chat-compact.mjs | — |
| thincoder-cli/src/tui/render-loop.mjs | — |
| thincoder-cli/src/tui/cmd-config.mjs | — |
| thincoder-cli/src/tui/config-helpers.mjs | — |
| thincoder-cli/src/tui/model-picker.mjs | — |
| thincoder-cli/src/tui/provider-admin.mjs | — |
| thincoder-desktop/src/main/session-slots.mjs | — |
| thincoder-desktop/renderer/i18n-views.mjs | — |
| thincoder-vscode/src/specs.mjs | — |
| thincoder-vscode/src/extension/panel-callbacks.mjs | — |
| thincoder-vscode/locales/en.json | — |
| thincoder-vscode/locales/zh.json | — |
| test/integration/context-percent-calibrated.test.mjs | — |
| test/integration/desktop-work-mode.test.mjs | — |
| test/integration/session-machine-line-restore.test.mjs | — |
| test/integration/context-window-derivation.test.mjs | — |
| test/integration/tiny-mode.test.mjs | — |
| test/integration/budget-contradiction-startup.test.mjs | — |
| test/integration/context-overflow-guard.test.mjs | 不拆：本批只改一处压缩线夹具读数，用例结构与共享夹具不动；档内十条用例共用同一套装配与守卫入口，分拆要复制这套夹具 |
```

越线判定（尺 = `countContentLines`，实现档 = `thincoder-core/agent-tools/batch-tier-gate.mjs`）：越设计时线的两档是 `thincoder-core/token-window.mjs` 与 `test/integration/context-overflow-guard.test.mjs`，都未越收口线，处置写在上表第二列；其余各档两条线都不越，处置栏留 —。

## 2.6 验收对照（需求 `docs/core/requirements/CONTEXT-COMPACTION.md` §10 中本批改动面逐条）

不涉及本批的验收条目——轮次边界、摘要与回注块、蒸馏、context 三动作、回声归并、压缩摘要位置——原样保留，不作本批判据。

| 需求 §10 条目（原文） | 设计落点 | 判定方式 |
|---|---|---|
| 有效窗口在三档下取值相同，都是模型窗口本身；切换档位不改上下文容量 | 设计 §2.1 | 同一 provider 下三档读 `effectiveWindow` 与 `policyBudget().window`，四组读数同值 |
| 输入上限与压缩线从有效窗口单向派生、随窗口单调不减 | 设计 §2.2（单调性一段） | 取一组窗口坐标逐一比 `limit` 与 `threshold`，无下降点 |
| 压缩线等于两支的较小者，不按窗口区间分档：同一窗口在不同输出预留下可由不同支决定 | 设计 §2.2（「两支按值接管」一段） | 同一窗口取两个不同 `reserve` 各算一次：两次都由较小的一支决定，且没有一条「窗口低于某数即由第一支接管」的判据 |
| 注入余量取「50,000」与「输入上限四分之一」的较小者：短窗口的余量随输入上限收缩，长窗口封在 50,000 | 设计 §2.2 | `limit` 200,000 两侧各取一点：下侧余量 = `floor(0.25 × limit)`，上侧恒 50,000 |
| 用量百分比与判定同基准 | 设计 §2.5（`contextReading` 的 `pct` 分母与 `threshold` 取自同一次 `contextUsage`） | 同一夹具读状态行与核 `contextReading`：`pct` 同值、`threshold` 等于 `contextUsage().threshold`（两支取小之后的值、不等于 `policyBudget().threshold`），端侧零自算式 |
| 压缩阈值配 0 与留空得到同一派生值；配正数时压缩线等于该值，不再派生 | 设计 §2.2（`resolveCompactThreshold` 段） | 两个输入各跑一次 `resolveCompactThreshold`，`auto` 与 `value` 同值 |
| 装载期遇预留 ≥ 窗口：进程不退出，告警点名窗口、预留与差值；该渠道在矛盾解除前一律不发请求，且无兜底值代跑。 | 设计 §2.4 | 装载期只剩 `reserve ≥ window` 一种矛盾；该渠道守卫抛 `budget_contradiction`、零请求发出，进程照常起 |
| 两项参数在三个端的输入面都拒绝负数、小数与非数字：输入被拒后配置不变、界面说明原因；空值与 0 可以保存。 | 设计 §2.2.1 三端表 | 三端各试一个负数 ∥ 小数 ∥ 非数字：配置不变、报一行原因；空值与 0 都存得下 |

## 2.7 RTM 增量（`test/RTM.md`）

- **改写**：「压缩阈值与保留轮数两个配置键：0 与留空同义（阈值 0 按两支取小的算式派生、正数覆盖），非法值进不来」（CLI 67）。落点 = `test/integration/context-caps-config.test.mjs` 的 `test("CLI 67-1 …")`（用例体不改：实读该档两条断言只比「两程同值」与「显示面 = 状态行」，不含 262,144 这个数；本批只改 `test/RTM.md` 与 `test/rtm/loop.md` 的 CLI 67 行标题）；入口档 = `test/rtm/loop.md` 的「CLI 67.」段，索引行 = `test/RTM.md` 的 `CLI 67`。服务需求 = `docs/core/requirements/CONTEXT-COMPACTION.md` §10「压缩阈值配 0 与留空得到同一派生值；配正数时压缩线等于该值，不再派生」与「两项参数在三个端的输入面都拒绝负数、小数与非数字」。可断言语义：同一份盘跑两程（两键都不配 ∥ 都配 0），`compactThresholdAuto` 两程为真、`compactThresholdResolved` 与状态行 `threshold` 逐字同值且两程相等，且窗宽 0 时最早轮的工具调用与配对结果仍在线上。该档不含「阈值封顶到 262,144」的断言，所以没有断言要删；`tiny` 与 `normal` 同窗那一半由 CLI 68-⑤ 承担。正数覆盖那一半语义不变、无新断言：`test/integration/context-overflow-guard.test.mjs` 的 CLI 11-6 ∥ 11-7 仍以显式 `compactThreshold`（76,800 ∥ 420,000）作为压缩线夹具前提。
- **新增**：「压缩线随窗口单调、注入余量按比例收缩、tiny 档窗口不封顶」——编号 = **CLI 68**（`test/RTM.md` 的 CLI 族原尾号是 CLI 67；`test/rtm/loop.md` 的 CLI 68 段与 `test/RTM.md` 的 `CLI 68` 行同标题）。落点 = `test/integration/context-window-derivation.test.mjs` 的 `test("CLI 68 …")`；入口档 = `test/rtm/loop.md` 的「CLI 68.」段，索引行 = `test/RTM.md` 的 `CLI 68`。服务需求 = `docs/core/requirements/CONTEXT-COMPACTION.md` §10「有效窗口在三档下取值相同，都是模型窗口本身」∥「输入上限与压缩线从有效窗口单向派生、随窗口单调不减」∥「压缩线等于两支的较小者，不按窗口区间分档」∥「注入余量取「50,000」与「输入上限四分之一」的较小者」。可断言语义五段：① 窗口 128K–1024K 八档各读 `policyBudget`，`limit` 与 `threshold` 都不下降且 `threshold < limit`；② 小窗口（128K）上 `limit − threshold` = `floor(0.25 × limit)`；③ 大窗口（272K）上同一差 = 50,000；④ 同一窗口 320K 只换输出预留（默认 ∥ 100,000），压缩线分别等于 `floor(0.6 × window)` 与 `limit − 50,000`，同一窗口由不同支决定；⑤ 三档（tiny ∥ normal ∥ engineering）在 1024K 模型上读出同一个 `window` ∥ `limit` ∥ `threshold`。用户可观察结果（本条不止是进程内读数）：同一会话换到更大窗口的模型、或把 `providers[].context` 调大之后，CLI 状态行的 `Context ≈ … (pct%)` 分母随窗口变大，同样的用量读到更小的百分比，压缩告警（`tokens ≥ threshold`）更晚亮；同一个模型下 tiny 与 normal 两个会话的状态行容量读数与告警位置一致。
- **改写**：「状态行百分比与压缩判据同尺」（CLI 16）。落点 = `test/integration/context-window-derivation.test.mjs` 的 `test("CLI 16-2 …")`，CLI 16-1 不动；入口档 = `test/rtm/loop.md` 的「CLI 16.」段，索引行 = `test/RTM.md` 的 `CLI 16`。服务需求 = `docs/core/requirements/CONTEXT-COMPACTION.md` §10「用量百分比与判定同基准」。可断言语义：`pct` 分母是 `limit`（同一夹具与「窗口作分母」的商不相等）、告警线取 `contextReading().threshold`（320K 窗口 ⇒ 196,608，由六成那一支决定）、端侧 `ctxCacheOf` 的 `pct` 与核读数同值、越过线而仍在 `limit` 内的回合一压之后请求落在 `limit` 内。
- 不删除任何既有用例。

## 2.8 上抛项

1. **[已结案] 需求 §2 与 §10 的第二分句与算式不自洽**。原句按窗口区间分工、并写 262,144 下限；主 agent 已按 17:48 裁定收正需求档：§2 与 §10 改为「两支按算出的取值接管，不按窗口区间分档」，全档无 `262` 命中。本条结案。
2. **[已结案] 三端提示文案**（§2.4 第 4 条）：§1 17:54 已定稿「0 = 自动（压缩线取窗口的六成）」，本席据此重写设计档 §2.2.1 的文案表，并把文案实际所在四档补进 §2.5；本条不再待裁。

## 2.9 勘察与验证证据

- 库内 = 已查：`workMode` 形参的全部消费点与三处报文 → 命中 `window-policy.mjs`（三处 `assertWorkMode`）∥ `token-window.mjs`（七个签名）∥ `context.mjs` ∥ `context-degrade.mjs` ∥ `agent/setup.mjs` ∥ `agent/run-stages.mjs` ×3 ∥ `agent-tools/context.mjs` ∥ `session-lifecycle.mjs` ∥ `config.mjs`（转口与装载期三档）∥ `provider/errors.mjs`（两种矛盾形状）∥ 三端读面（`render-loop.mjs` ∥ `session-slots.mjs` ∥ `specs.mjs`）。
- 库外 = B 类（§1 原文：改动面 = `window-policy.mjs` 与三端设置面文案，外部断言 = 零）：本批改动面 = `thincoder-core/window-policy.mjs` 与其报文消费点（`provider/errors.mjs` ∥ `agent/setup.mjs` ∥ `agent-tools/context.mjs`）∥ `thincoder-server/src/agent/chat-compact.mjs` ∥ 三端设置面文案档；外部断言 = 零（不改依赖、协议、外部接口与第三方行为）。
- 勘察证据：`thincoder-core/window-policy.mjs` 的 `deriveLines` 与 `budgetOf` 是本批的唯一算式落点；三处报文各自复述 50000 与「needs 50000 of headroom」，逐处点名见 §2.3。
- 数据事实：本批无「需读真实数据才能判定」的设计主张；算式与常量全部由代码与需求档决定。

### 2.10 文案修正轮（0 语义定稿落笔）

- 库内 = 已查：`compactThreshold 0 语义文案` → 命中四处实际载体：`thincoder-cli/src/tui/config-helpers.mjs` 的 `compactThresholdHint`（两档后缀，各带「（0 = 自动）」）、`thincoder-cli/src/tui/cmd-config.mjs` 的 0 回显「（0 = 未配置——压缩线按窗口自算）」与删键回显、`thincoder-desktop/renderer/i18n-views.mjs` 的中英标签 `Compact Threshold (empty or 0 = auto — whole numbers)` ∥ `压缩阈值（留空或 0 = 自动；只收整数）`、`thincoder-vscode/locales/en.json` ∥ `zh.json` 的标签与悬停帮助（en `capped` ∥ zh `有封顶`）。
- 设计档改动：§2.2.1 三端文案表重写为「0 = 自动（压缩线取窗口的六成）」，VSC 悬停帮助同句、明写不带固定下限或固定上限；表下新增一段说明 0 语义只有一句、文案不点固定数。
- 台账：本机制在本仓只有 #2618 一行（在途、批档指向本档），无他人占用的同面行；#2610 是知识面一致性普查，不同机制，不涉及。
- 数据事实：文案落点由源码与 locale 档直接读出，无「需读真实数据才能判定」的主张。

### 2.11 设计修正轮（8 条评审发现的结算）

- **F1 设计 §2.2 的 128K 算例补第二支**：算例改为逐支算出。绝对余量下第一支 72,880、比率臂 78,643，两支取小后线是 72,880；比例余量下第一支 92,160、比率臂仍 78,643，线是 78,643。原句「按比例落在 92,160」当结论是错的（第二支更小），已删。
- **F2 §5.2 去档位**：「`effectiveWindow` 每次读档位」改为「`effectiveWindow(provider)` 与 `reserve` 都按 provider 现读，与档位无关」。
- **F3 §2.2.1 删 `threshold ≤ 0` 分句**：该处只剩 `limit ≤ 0` 按 §2.4 处置。
- **F4 §2.1 补封顶符号**：新增一段「窗口没有封顶常量：`TINY_WINDOW_CAP` 与 `capWindow` 不在代码里，`effectiveWindow` 是唯一一条窗口算式」。
- **F5 §2.7 补断言语义与落点**：CLI 67-1 ∥ CLI 68 ∥ CLI 16-2 三条各补落点与可断言语义，见 §2.7 现文。
- **F6 §2.5 分拆方案列去读数**：两行改为处置说明，不写内容行读数。
- **F7 §2.5 流程叙述改为理由**：两条处置改成「不改算式结构、净不增行」这类理由句；表下越线判定只留档名、两条线的结论与处置指向，不列读数区间，也删掉「先前估的越线不成立」这类修订叙述。
- **F8 §2.4 与 §2.2 措辞对齐**：`reserve ≥ window` 段改为 `limit = window − reserve ≤ 0`，并写明 `budgetOf` 先把两个派生值夹到 `BUDGET_FLOOR_TOKENS`（= 1），出口上没有 0 或负值。
- **超出 8 条的一处精度修正**（§5.5 的交接）：设计 §2.2「第二支恒正」补上取值域——第二支在窗口 ≥ 2 时恒正，窗口取自模型规格或渠道覆盖，不存在 1 token 的窗口。依据：`thincoder-core/model-specs.mjs` 的 `const declaredTokens = kUnit * 1024`（`kUnit` 为大于 0 的整数），静态表 `context:` 取值一次实量 72 条、最小 128000。本修正不改行为，只让「`threshold ≤ 0` 不可达」与 §2.4 的夹住叙事同域。
- 库内 = 已查：`compactThreshold 正数覆盖的断言落点` → 命中 `test/integration/context-overflow-guard.test.mjs` 的 CLI 11-6 ∥ 11-7（显式 `compactThreshold` 76,800 ∥ 420,000 作为压缩线夹具前提）∥ `context-window-derivation.test.mjs` 的 CLI 16-2 ∥ CLI 68 ∥ `context-caps-config.test.mjs` 的 CLI 67-1；`test/RTM.md` 与 `test/rtm/loop.md` 的 CLI 67 ∥ CLI 68 行标题已按新语义落档。
- 库外 = B 类（同上条口径）：本席本轮未新增任何外部断言。
- 数据事实：`context:` 取值最小 128000（尺 = `node` 读 `thincoder-core/model-specs.mjs` 全部 `context:` 取值取最小，72 条）；其余设计主张由代码与需求档直接读出。
- 未结：无。8 条与一处精度修正都已改入 `docs/core/design/CONTEXT-COMPACTION.md`，`doc_check gate` = PASS，待设计复评。

### 2.12 设计修正轮二（第二轮评审 7 条的结算）

- **F1 受影响清单补实测改动面**：§2.5 表按 `git status` 实读补入四处单测（`context-window-derivation` ∥ `tiny-mode` ∥ `budget-contradiction-startup` ∥ `context-overflow-guard`）与三处源档（`model-picker.mjs` ∥ `provider-admin.mjs` ∥ `panel-callbacks.mjs`）；`context-overflow-guard.test.mjs` 实读已越设计时线、未越收口线，处置写在该行第二列。同时删去两行实际未改的档（`renderer/views/settings-agent.mjs` ∥ `webview/settings-agent.js`，§5.1 记「写面核对（不改）」），清单与实际改动面从此同集。
- **F2 越线申报收正**：实读 `thincoder-core/session-lifecycle.mjs` 未越设计时线，该行处置改为 —；越线判定只剩 `thincoder-core/token-window.mjs` 与 `test/integration/context-overflow-guard.test.mjs` 两档。
- **F3 `limit ≤ 3` 两处措辞对齐**：设计 §2.2 改为「不高于物理线」，并写明等号只落在 `limit ≤ 3` 的退化格；§2.2.1 第四条推论删掉「两线不重合」，改为「只在那一格重合，且那里守卫对每一条请求都判装不下」。两句同域，互斥解除。
- **F5 RTM 三例补需求条与入口档**：CLI 67-1 ∥ CLI 68 ∥ CLI 16-2 各写服务需求条（需求 §10 的原文条目）与入口档（`test/rtm/loop.md` 的「CLI 67.」∥「CLI 68.」∥「CLI 16.」段，索引行 = `test/RTM.md` 同名行）。
- **F6 「库外」一行点名改动面与外部断言范围**：§2.9 与 §2.11 两处同形句一并改。
- **F7 用例标题补齐**：「余量按比例收缩」改为「注入余量按比例收缩」，与 `test/RTM.md` 的 `CLI 68` 行逐字一致。
- 第 4 条（需求 §2「比例只此一个」与注入余量比例的冲突）由主 agent 本轮改需求档，不属本席。
- 库内 = 已查：`CLI 68 标题 ∥ CLI 67 ∥ CLI 16 入口` → 命中 `test/RTM.md` 的 `CLI 68` 行「压缩线随窗口单调、注入余量按比例收缩、tiny 档窗口不封顶」∥ `test/rtm/loop.md` 的「## CLI 68.」段同标题 ∥ CLI 16 与 CLI 67 两段同在 `test/rtm/loop.md`。
- 库外 = B 类，本席本轮未新增外部断言。
- 数据事实：两处行数判定按 `countContentLines` 读盘那一刻，结论（越 ∥ 不越）写在上表与越线判定句里，不抄读数；其余设计主张由代码与需求档直接读出。

- **修正轮扫出的一处口径错**（F1 ∥ F5 同域）：`test/integration/context-caps-config.test.mjs` 在 `git status` 与实际 diff 里都没有改动——CLI 67-1 的两条断言只比「两程同值」与「显示面 = 状态行」，不含 262,144 这个数，本批只改 `test/RTM.md` 与 `test/rtm/loop.md` 的 CLI 67 行标题。该档已从 §2.5 的代码清单里删去，§2.7 的「旧断言随之删除」一句改为「该档不含那条断言」。

### 2.13 设计修正轮三（第三轮评审第 8、9 条的结算）

- **F8 尾部条数上限的窗口项按字面量描述，不立符号**：该项原是 `keepTailSize` 算式里的两个内联字面量（`100_000` 与 `30`），正是需求 §2「尾部保留的条数上限另按窗口取量，不参与预算派生」指向的那个量。设计档 §2.2 与 §4 按字面量描述它（`floor((ctxWindow / 100_000) * 30)`），并写明代码里没有对应符号；`TAIL_FLOOR_MESSAGES`（10 条地板）是既有符号，照旧点名。
- **同域三处一并收正（F8 的余波）**：§2.2「与窗口无关的常量进入算式」限定为「进入这条预算算式」；§2.2.2 那句改为「按窗口取量的那一项在尾部条数上限上（`keepTailSize` 算式里的刻度），它是条数刻度，不进任何预算算式」。三处与需求 §2 的计数同口径：预算与压缩线的比例项两处，尾部条数是第三处窗口取量。
- **不立符号、不改代码**（§1「尾部条数符号的裁定」18:52）：`keepTailSize` 算式保持内联字面量，`TAIL_FLOOR_MESSAGES` 是既有符号，不改名、不改算式，不派实施席。理由：尾部条数上限不在本批改动面内，为既有字面量立常量是范围外整理；上一轮设计档把它写成具名常量，正是「档里写了代码该有而没有的东西」，本轮在档面收正。
- **F9 §2.7 CLI 68 补用户可观察结果**：①–⑤ 都是进程内读数，本条补用户看到什么——状态行百分比的分母随窗口变大、压缩告警更晚亮、tiny 与 normal 在同一模型上读数一致；见 §2.7 现文。
- 库内 = 已查：`TAIL_COUNT_PER_100K / keepTailSize / TAIL_FLOOR_MESSAGES` → 命中 `thincoder-core/token-window.mjs` 的 `export function keepTailSize(provider, historyLen)`（算式 `return Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))`）与 `const TAIL_FLOOR_MESSAGES = 10`；设计档与全仓 `*.mjs` 对 `TAIL_COUNT_PER_100K` 零命中（该符号不存在）。调用点 = `thincoder-core/context.mjs` 的 `const keepTail = keepTailSize(agent.provider, flat.length)`（两处）与同档 `collectStaleToolOutputs` 内的 `splitHistory(h, keepTailSize(provider, h.length), …)`。
- 库外 = B 类，本席本轮未新增外部断言。
- 数据事实：无「需读真实数据才能判定」的新主张；算式与调用点由源码逐处读出。

### 2.14 设计修正轮四（第四轮评审 3 条的结算）

- **F1 §2.2 的 `existing:` 条目去施工账**：原句「尾部条数上限不在本批改动面，为它另立常量是范围外整理」以「本批」为指代，收口后无对象。改为按当前状态说的理由：「另立常量只是把两个字面量换个名字，算式与取值都不变；这条刻度不进任何预算算式，立起来的符号也没有第二个消费者」。`existing:` 的坐标、`name` 与 `consumers` 原样保留。
- **F2 §4 地板归属收正（设计—代码漂移）**：实读 `thincoder-core/token-window.mjs` 的 `keepTailSize` 体内是 `return Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))` —— 算式里的地板是内联字面量 `10`；`const TAIL_FLOOR_MESSAGES = 10` 是同档另一个常量，由 `splitHistory` 的收紧步读取（`if (budgetTokens > 0 && keepTail > TAIL_FLOOR_MESSAGES)` 与 `const floor = repairedTailStart(history, headEnd, history.length - TAIL_FLOOR_MESSAGES)`），不被该算式读取。§4 的算式改写为字面量形 `min(max(10, floor(有效窗口 / 100_000 × 30)), floor(historyLen × 0.4))`，其后一句写明两条地板各守一段：算式里那个 `10` 给条数上界兜底，`splitHistory` 那个管尾宽的下界。
- **同域余波（第三处）**：§2.2 原有一句「同档的 `TAIL_FLOOR_MESSAGES`（10 条地板）是既有符号」，紧跟在 `keepTailSize` 的刻度之后，读起来仍是同一算式的地板；一并改为「它由 `splitHistory` 的收紧步读取，不被这条算式读取（§4）」。
- **F3 §2.2 被否候选的数值收正**：`600,000` 是 `0.6 × 1,000,000` 的取法；同一量（1M 窗口的比率线）在 §2.2 算例、§2.2「第二支是比率臂」段与 §4 都写 `629,145`（= `floor(0.6 × 1,048,576)`）。被否候选句改为 `629,145`，同档两个数的冲突解除。
- 库内 = 已查：`keepTailSize / TAIL_FLOOR_MESSAGES / splitHistory 的地板` → 命中 `thincoder-core/token-window.mjs` 的 `export function keepTailSize(provider, historyLen)` 与其算式、`const TAIL_FLOOR_MESSAGES = 10`、`splitHistory` 内两处读取；消费点 = `thincoder-core/context.mjs` 的 `compressIfNeeded` ∥ `compressFallback`（各一行 `keepTailSize(agent.provider, flat.length)`）与 `token-window.mjs` 的 `collectStaleToolOutputs`。「本批改动面」在 `docs/core/design/CONTEXT-COMPACTION.md` 内零命中（余下 `本批` 命中都是产品概念「批档」）。
- 库外 = B 类（改动面 = 设计档文本；外部断言 = 零）：本席本轮未新增任何外部断言。
- 数据事实：无「需读真实数据才能判定」的新主张；算式、常量与读取点由源码逐处读出。
- 未结：无。三条属文本层，不改行为，设计档已在第四轮通过，本轮不复评。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | design §2.2 "按比例只压掉 30,720、落在 92,160" vs §2.2 formula block `threshold = min(limit - headroom, floor(COMPACT_RATIO × window))` |
    | 2 | 🟡 | New | design §5.2 "（`effectiveWindow` 每次读档位，`reserve` 每次读 provider）" vs §2.1 "档位不参与" / §2.3 "档位不再是一个入参" |
    | 3 | 🟡 | New | design §2.2.1 "`limit ≤ 0` 与 `threshold ≤ 0` 按 §2.4 处置" vs §2.4 "不再是一条可达判据" |
    | 4 | 🟡 | New | §2.1 "有效窗口 = 模型窗口" with zero hits for `TINY_WINDOW_CAP` / `capWindow`; batch §2.2 assigns the retirement to §2.1 |
    | 5 | 🟡 | New | record §2.7 "**新增**：「压缩线随窗口单调、余量按比例收缩、tiny 档窗口不封顶」——编号 = **CLI 68**" |
    | 6 | 🟡 | New | record §2.5 "净不增行（开档 613 内容行，未越 800）" vs CODE-TIER §2.4 "不能交换或复用为中间门槛" |
    | 7 | 🔵 | New | record §2.5 "越线判定（本轮已量，尺 = `countContentLines`…）" vs CODE-TIER §2.2 "行数不写进过程记录" |
    | 8 | 🔵 | New | design §2.4 "`limit ≤ 0`、`threshold < 0`" |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | record §2.7 「落点 = `test/integration/context-window-derivation.test.mjs`」 vs §2.5 table (23 rows, that file absent); §5.2 item 6 「清单外改了三份集成用例」; `test/integration/context-overflow-guard.test.mjs` 538 lines with no disposal in §2 |
    | 2 | 🟡 | New | record §2.5 越线判定 「越设计时线的两档是 `thincoder-core/token-window.mjs` 与 `thincoder-core/session-lifecycle.mjs`」 vs that file's last line 「}」 (498 lines) and CODE-TIER §2.1 「不写"因此不拆"的冗余结论」 |
    | 3 | 🟡 | New | design §2.2 「余量为 0 的极端格（`limit ≤ 3`）上等于 `limit`」 vs §2.2.1 「压缩线因此不会落在物理线上」; `window-policy.mjs` 「lines = { limit: BUDGET_FLOOR_TOKENS, threshold: BUDGET_FLOOR_TOKENS }」 |
    | 4 | 🟡 | New | requirements §2 「窗口比例只出现在压缩线这一处，比例只此一个」 vs same section 「注入余量取「50,000」与「输入上限的四分之一」」 and design §2.2 「`INJECT_HEADROOM_RATIO` = 0.25」 |
    | 5 | 🟡 | New | record §2.7 「① 窗口 128K–1024K 八档各读 `policyBudget`」 — no requirement §10 line and no entry named for any of the three cases |
    | 6 | 🔵 | New | record §2.9 「库外 = B 类，见 §1；本席未新增任何外部断言」 — no source named |
    | 7 | 🔵 | New | record §2.7 「余量按比例收缩」 vs `test/RTM.md` 「注入余量按比例收缩」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 4 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | record §2.5 table rows 「test/integration/context-overflow-guard.test.mjs | 不拆：本批只改一处压缩线夹具读数…」 plus 越线判定 「越设计时线的两档是 `thincoder-core/token-window.mjs` 与 `test/integration/context-overflow-guard.test.mjs`，都未越收口线」; my read: 610 / 538 lines, all other listed files ≤ 500 |
    | 2 | 🟡 | Fixed | record §2.5 「| thincoder-core/session-lifecycle.mjs | — |」 and the 越线判定 line no longer names it |
    | 3 | 🟡 | Fixed | design §2.2 「在 `limit ≤ 3` 的退化格上等于 `limit`」 + §2.2.1 「两线只在 `limit ≤ 3` 的退化格上重合」 |
    | 4 | 🟡 | Fixed | requirements §2 「比例项只有两处：窗口比例只用于压缩线的比率臂，输入上限比例只用于注入余量，此外不再有第三个比例。」 (residual → #8) |
    | 5 | 🟡 | Fixed | record §2.7 「服务需求 = …§10「有效窗口在三档下取值相同…」∥…」 and 「入口档 = `test/rtm/loop.md` 的「CLI 67.」∥「CLI 68.」∥「CLI 16.」段」 for all three cases |
    | 6 | 🔵 | Accepted | record §2.9 「库外 = B 类（§1 原文：改动面 = `window-policy.mjs` 与三端设置面文案，外部断言 = 零）…」 — surface and reasoned zero recorded |
    | 7 | 🔵 | Fixed | record §2.7 「「压缩线随窗口单调、注入余量按比例收缩、tiny 档窗口不封顶」」 = `test/RTM.md` 「| CLI 68 | 压缩线随窗口单调、注入余量按比例收缩、tiny 档窗口不封顶 | loop |」 |
    | 8 | 🟡 | New | design §4 「`min(max(10, floor(有效窗口 / 100000 × 30)), floor(historyLen × 0.4))`」 vs requirements §2 「此外不再有第三个比例」; design §2.2 三个常量清单 |
    | 9 | 🔵 | New | record §2.7 「① 窗口 128K–1024K 八档各读 `policyBudget`」 — no user-visible observation for ①–④ |
    VERDICT: pass
    计数：🔴 1 · 🟡 5 · 🔵 3 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | design §2.2 `existing:` 条目「尾部条数上限不在本批改动面，为它另立常量是范围外整理」 vs METHODOLOGY F2-4「设计不包含会随本轮结束失效的施工账」 |
    | 2 | 🟡 | New | design §4「min(max(TAIL_FLOOR_MESSAGES, floor(有效窗口 / 100_000 × 30)), floor(historyLen × 0.4))」+「地板 10 由既有的 `TAIL_FLOOR_MESSAGES` 持有」 vs `thincoder-core/token-window.mjs` `keepTailSize` 的「Math.min(Math.max(10, Math.floor((ctxWindow / 100_000) * 30)), Math.floor(historyLen * 0.4))」 |
    | 3 | 🔵 | New | design §2.2 被否候选「1M 窗口上它把 600,000 的比率线压回旧值」 vs 同档「第二支 629,145」／§4「压缩线是 629,145」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

本批批准由批级授权承载，非另行点头。§1「自动推进」行逐字：`已授权 · 范围：本批剩余全部步骤——三端文案定稿 → 设计档文案修正轮 → 设计评审与其修正轮 → 用户批准（本授权即批准依据）→ 实施 → 收口 · 用户原话：「自动跑完」 · 时间：2026-11-21 17:54`。

据该授权，设计档在第四轮评审 `VERDICT: pass`（🔴 0 · 🟡 2 · 🔵 1）后获批准；三条 🟡／🔵 均属文本层，已派修正轮并在本档 §1「第四轮裁决」记明、在 §6 记落地。批准对象 = 设计档 `docs/core/design/CONTEXT-COMPACTION.md` 与需求档 `docs/core/requirements/CONTEXT-COMPACTION.md` 在本批收口时的盘上内容。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 5.1 实施摘要（按 §2.5 清单逐条）

| 段落 | 落地点（符号） | 状态 |
|---|---|---|
| 压缩线两支 | `thincoder-core/window-policy.mjs` 的 `COMPACT_RATIO` = 0.6、`INJECT_HEADROOM_MAX_TOKENS` = 50000、`INJECT_HEADROOM_RATIO` = 0.25、`deriveLines` 的 `Math.min(limit - headroom, Math.floor(COMPACT_RATIO * window))` | ✅ |
| 窗口三档同值 | 同档 `effectiveWindow(provider)`（原 `capWindow(...)` 直读改成单一出口）；`TINY_WINDOW_CAP` ∥ `capWindow` ∥ `assertWorkMode` 退场 | ✅ |
| 档位形参退场 | `policyBudget`、`resolveCompactThreshold`、`keepTailSize`、`tailBudgetTokens`、`historyReading`、`historyPercent`、`collectStaleToolOutputs`、`ctxUsageForHistory`、`ctxPercentForHistory`、`sessionReading`（`opts.workMode` 一并删） | ✅ |
| 第二类矛盾退场 | `budgetOf` 只剩 `reserve ≥ window` 一格；`contradiction` 只带 `{ window, reserve, usable }`；`provider/errors.mjs` 的 `budgetContradictionError`、`agent/setup.mjs` 的 `contradictionNumbers`、`agent-tools/context.mjs` 的 `compactContradictionNote` 各只剩一种报文形状 | ✅ |
| 服务端同源 | `thincoder-server/src/agent/chat-compact.mjs`：`loadCorePolicy` 只装配 `resolveCompactThreshold`，派生改为 `resolveCompactThreshold(undefined, provider)`（`workMode` 读取整段删除） | ✅ |
| 三端 0 语义文案 | CLI `config-helpers.mjs` 的 `compactThresholdHint` 两条后缀、`cmd-config.mjs` 的 0 回显 ∥ 删键回显 ∥ 拒写行；desktop `renderer/i18n-views.mjs` 中英标签；VSC `locales/en.json` ∥ `zh.json` 的标签与悬停帮助（`capped` ∥ `有封顶` 已删）。统一句 = 「0 = 自动（压缩线取窗口的六成）」，不点固定数 | ✅ |
| 写面核对（不改） | `thincoder-vscode/src/extension/settings-panel-write.mjs`、`thincoder-desktop/src/main/settings.mjs`、`thincoder-desktop/renderer/views/settings-agent.mjs`、`thincoder-vscode/webview/settings-agent.js` 已按显式判定收 0（`nonNegativeIntValue` / 显式判空），无一句要改 | ✅ 无需改动 |

### 5.2 决策披露表

| # | 决定 | 依据 | 代价 / 影响面 |
|---|---|---|---|
| 1 | 十一个签名去档位、十个调用点同批改齐（含清单外的 `model-picker.mjs` ∥ `provider-admin.mjs` ∥ `panel-callbacks.mjs`） | §2.3「一个不影响任何输出的入参比缺省值更坏」；签名改了调用点必须同改 | 三档不再影响任何预算读数；档位仍由 `resolveWorkMode` 一次判完 |
| 2 | `threshold ≤ 0` 这道判据整体删除，不再抛 | 设计 §2.2「不再可达」；`headroom` 随 `limit` 收缩，第二支在窗口 ≥ 1024 时恒正（窗口来自规格表或 K 单位覆盖） | 退化到 1 token 窗口时压缩线可为 0，该情形由非对话面门 `overhead_exceeds_limit` 报到方向正确的门上 |
| 3 | `policyBudget` 的窗口取 `effectiveWindow(provider)`（多一次五级链查表）而不是复用 `resolved?.context` | 设计 §2.1「窗口只有一个出口」；两值同源同值 | 每处读数多一次查表；换来「改窗口只改一处」 |
| 4 | `sessionReading` 的 `opts.workMode` 删除（设计 §2.3 未逐字点名它，但它只是向下透传） | 透传参数随被透传的形参一起退场，留着就是一条没有消费者的必填入参 | 两个调用点（desktop `session-slots.mjs`、集成夹具）同批改 |
| 5 | 三处跨端调用点用一次性脚本做逐字等价替换（`resolveCompactThreshold(null, provider, resolveWorkMode(...))` → `resolveCompactThreshold(null, provider)`） | 零语义的同一符号改法；逐个手改同一段文本没有额外收益 | 3 档 3 处，事后 `grep resolveWorkMode` 复核为 0 |
| 6 | 清单外改了三份集成用例（`tiny-mode` ∥ `context-window-derivation` ∥ `context-overflow-guard` ∥ `budget-contradiction-startup`）与四份 RTM 档 | 用户 17:29 ∥ 17:48 的裁定把「tiny 压到 262,144」与「限减 50,000、上限 262,144」两套旧值整体退役，而这四份用例正断言它们；不改就是留下与新需求相反的红/绿假象 | 覆盖：50-6 改写为「三档窗口同值」；16-2 的压缩线 212,144 → 196,608（六成那一支接管）；11-5 的夹具缺口重算；58-1 的 81,072 → 98,304；新增 68-1 |
| 7 | 新增集成案例 CLI 68（写进 `context-window-derivation.test.mjs`） | §2.7 RTM 增量要求，编号接 CLI 67 之后 | 一套单调梯子 + 余量两支 + 同窗换预留 + 三档同值，五段断言 |

### 5.3 超出清单的改动（逐条给理由）

- `test/integration/context-window-derivation.test.mjs`、`test/integration/context-overflow-guard.test.mjs`、`test/integration/tiny-mode.test.mjs`、`test/integration/budget-contradiction-startup.test.mjs`：清单列了前三份中的两份未列全，`budget-contradiction-startup` 根本未列——四份都断言旧算式数值或旧档位语义，见 §5.2 第 6 条。
- `test/rtm/loop.md`、`test/rtm/tooling.md`、`test/rtm/ends.md`、`test/RTM.md`：§2.7 的 RTM 增量落在这些档上（CLI 67 标题改写、CLI 68 新增、16-2 ∥ 50-6 ∥ 12-1 三行重算）。
- `thincoder-cli/src/tui/model-picker.mjs`、`thincoder-cli/src/tui/provider-admin.mjs`、`thincoder-vscode/src/extension/panel-callbacks.mjs`：`resolveCompactThreshold` ∥ `ctxUsageForHistory` 的调用点，签名改了必须同批改（并删掉随之无用的 `resolveWorkMode` 导入；`provider-admin.mjs` 里一句「tiny 档下压缩线仍以 262144 封顶」的注释同步收正）。

### 5.4 验证读数（本变更面，非全仓）

命令与读数（`node --test <files>`，Windows · Node v24）：

| 范围 | 读数 |
|---|---|
| `test/integration/context-window-derivation.test.mjs` | pass 2 · fail 0（16-2 与新增 68-1） |
| `context-caps-config.test.mjs` + `context-percent-calibrated.test.mjs` | pass 4 · fail 0 |
| `context-overflow-guard.test.mjs` | pass 10 · fail 0 |
| `tiny-mode.test.mjs` + `desktop-work-mode.test.mjs` + `session-machine-line-restore.test.mjs` | pass 10 · fail 1 |
| `budget-contradiction-startup.test.mjs` | pass 2 · fail 0 |
| `server-work-mode.test.mjs` + `auto-turn-domain-lifetime.test.mjs` + `sse-first-chunk-window.test.mjs` + `anthropic-tool-roundtrip.test.mjs` | pass 8 · fail 1 |
| `model-picker-provider-freshness.test.mjs` + `session-head-block.test.mjs` | pass 6 · fail 0 |
| 语法 ∥ JSON：`node --check` 28 个改动档 + 两份 locale 解析 | 0 错 |

两条红都不由本批引起，已分别定位：

- `session-machine-line-restore.test.mjs` 的 CLI 57-1（「重开后会话头块应恰一处，实得 2」）：在 **HEAD 基线**上同样失败——`git stash push` 后在 HEAD 跑同一档得 `pass 2 · fail 1`，随后按 `git stash` 内容逐档 `git checkout 'stash@{0}' -- <path>` 完整还原（`git diff 'stash@{0}'` 只剩本批两处有意改动与另一席的 `tool-file-ops.md`）。
- `anthropic-tool-roundtrip.test.mjs` 的 CLI 1-3（第 1 轮工具调用 `toolu_g3a` 未下线）：把算式临时退回旧式 `Math.min(limit - 50000, 262144)` 后**同一条断言同一读法仍失败**（探针随后已删，`window-policy.mjs` 现存代码为两支取小）。它的机制是跨轮工具过程窗（`toolProcessWindow` ∥ `keepToolTurns`），本批不动它。

### 5.5 落地核对

**落地核对：无。** 逐条核对设计档 §2.1 ∥ §2.2 ∥ §2.2.1 ∥ §2.2.2 ∥ §2.3 ∥ §2.4 ∥ §4 ∥ §10 与实现：窗口恒等于模型窗口、两支取小、余量 `min(50000, floor(0.25 × limit))`、矛盾只剩一格、档位形参全退场，均按设计落笔，没有一句设计句子因本批落地而失真。

一处值得记下的边界（不是漂移）：设计 §2.2 的「第二支恒正」在 `window ≤ 1` 时不成立，而窗口来自规格表或 `providers[].context` 的 K 单位覆盖（≥ 1024），因此该域不可达；这条已写进 `deriveLines` 的注释，供收口时的设计修正轮并入 §2.2。

### 5.6 自查与未落地项

- 本会话未跑内部审计 spawn（`explore` 分歧审计）与 `advisor` 代码评审：父侧本轮指令为「① 收尾清单里剩的档 ② 跑一次目标测试集 ③ 直接出交付报告，不再开新的探索轮」，**终态 = 未评审**（不是 clean，也不是 stalled）。全仓回归由父侧收口时跑。
- 本批未改设计档与需求档（设计档的落点由设计席持有）；也未改另一席正在写的 `thincoder-core/prompts/knowledge/tool-file-ops.md`（会话中途出现的 `GATE NEGATIVE TEST padding …` 行不是本批内容，本批未动它）。

## §6 验证与收口（父代理）

## 6.1 交付验证（主 agent 自读、自跑，不采信子报告）

- 算式：`thincoder-core/window-policy.mjs` 的 `headroom = Math.min(INJECT_HEADROOM_MAX_TOKENS, Math.floor(INJECT_HEADROOM_RATIO * limit))` 与 `threshold = Math.min(limit - headroom, Math.floor(COMPACT_RATIO * window))`；常量 0.6 ∥ 50000 ∥ 0.25。
- 退场：`RETAIN_CAP_TOKENS` ∥ `INJECT_HEADROOM_TOKENS` ∥ `TINY_WINDOW_CAP` ∥ `assertWorkMode` 全仓 `*.mjs` 零命中；`TAIL_COUNT_PER_100K` 非代码符号，设计档已改为字面量描述。
- 签名：`effectiveWindow(provider)` 与 `resolveCompactThreshold(explicit, modelOrProvider)` 两参；服务端 `chat-compact.mjs` 只调 `policy.resolveCompactThreshold(undefined, provider).value`。
- 文案：三端各命中「0 = 自动（压缩线取窗口的六成）」，无 262,144。
- 变更面集成：`context-caps-config` ∥ `context-percent-calibrated` ∥ `desktop-work-mode` ∥ `session-machine-line-restore` 四档 9 例，8 pass ∥ 1 fail。
- 全量集成（`node --test` 枚举 `test/integration/*.test.mjs`，74 档）：256 例，252 pass ∥ 4 fail。
- 四条红 = CLI 1-3 ∥ CLI 1-5 ∥ CLI 1-6 ∥ CLI 57-1，均在 HEAD 干净 worktree（`git worktree add HEAD`，四包子包 `node_modules` 目录联接）逐条复现同一断言 ⇒ 既有缺陷，与本批无关。worktree 与联接已清理，主仓工作树未动。

## 6.2 单位与规模

- 批次单测：本批**无** `<批档名>.test.mjs` 落盘，删除门天然满足。
- RTM 增量：改写 CLI 67、新增 CLI 68、改写 CLI 16-2。
- 集成套件规模读数：74 档 / 256 例。对照 ≈50–100 的窗口**已超**，属既有规模债，非本批引入；本批未新增档，只改写既有与实际新增 CLI 68 三例。

## 6.3 落地核对（D17）

- 设计档与需求档没有因落地而变成假的句子；算式、常量、三端文案、报文形状与盘上代码一致。
- 评审通过后另有文本修正 3 条（第四轮 🟡 2 + 🔵 1）与同域余波 1 处，属文本层、不改行为，**未再复评**；理由与范围见 §1「第四轮裁决」，此处记明。
- 用户可见面：CLI `/config` 两键回显与提示语、桌面设置页标签、VSC 设置页标签与悬停帮助全部随批更新；无跨端差异。

## 6.4 未结与债务（报用户，不自行记账）

1. 四条既有红用例（CLI 1-3 ∥ 1-5 ∥ 1-6 ∥ 57-1）：断言「窗外那轮的工具调用不得再装」，与 `agent.keepToolTurns` 缺省「0 = 全部保留」矛盾，属 `#2606` 面。本批不改（§2.1 已在「不覆盖」里声明）。**建议归批**：另起一小批按现行语义改写四条断言。
2. 集成套件已 256 例、超 50–100 窗口：建议后续批次按业务面裁剪旧场景，本批不动。
3. 站外与旁支过期文案（`thincoder.com/www/config.html` 仍写「默认 100000 token」、CLI `README.md` 示例仍带 `compactThreshold: 100000`、`dist-r3|r4` 打包产物留旧码）：属另一个项目或历史产物，本批不碰。

## 6.5 简化与偏离

无。实现与批准设计一致，无简化项、无偏离项。
