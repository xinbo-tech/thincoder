# 2026-11-30 · compress-ratio-and-caps-raise
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 用户 2026-11-30 指令两条：「1. 上下文压缩线的触发算子从0.8给成0.9，2. tiny/normal/eng模式上下文限制从 256/512/512 给成 512/1024/1024」。前情 = 昨日（2026-11-29）用户裁定 0.8 与 256/512/512，本批按新指令改判，两处裁定戳同轮改写。。
> 台账 = #91（CONTEXT-COMPACTION · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = a96939ca9033489eadb58dd7c974b5c0960a0b91
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 2.1 两个落点（单源已核）

| 用户要求 | 单源 | 消费面 |
|---|---|---|
| 压缩线触发算子 0.8 → 0.9 | `thincoder-core/window-policy.mjs` 的 `COMPACT_TOTAL_RATIO`（算式的唯一乘子；算式本体 = 同档 `compactLineOf`） | `budgetOf` → `policyBudget` / `requestBudget` → 压缩阈值、状态行、stats、发送前守卫 |
| 档位上限 256/512/512 → 512/1024/1024 | `thincoder-core/config-defaults.mjs` 的 `DEFAULTS.agent.contextCaps`（K 单位） | `window-policy` 的 `resolveContextCaps` / `contextCapTokens` → `effectiveWindow` 与 `budgetOf` 的封顶 |

**不在本批射程**：`thincoder-core/advisor/compaction.mjs` 的 `CONTEXT_LIMIT_RATIO` / `COMPACT_TRIGGER_RATIO`（评审席自裁的两级复合算子，基数 = `requestBudget().limit`）。它与本条不是同一条线；用户说的是「上下文压缩线」，本批按此理解并在这里记下边界。

### 2.2 算式与不变量（改后）

```text
threshold = max(1, floor(0.9 × window) − reserve)
limit − threshold = window − floor(0.9 × window)   // 恒等式，与 reserve 无关
threshold ≥ 0.4 × window                          // 由半窗封顶推出的下界（原 0.3）
```

`0.9 ≤ 1` 仍保证 `limit ≥ threshold`；`reserve ≤ floor(window ÷ 2)` 使 `reserve ≥ 0.9 × window` 不可达，`max(1, …)` 与 `usableWindow` 的抛仍只兜退化格。

### 2.3 档位上限翻倍后的行为变化（实算读数，尺 = `policyBudget`）

夹具：模型窗口 1,048,576、`maxOutput` 384,000。

| 档 | 上限 | window | 比例 | reserve | limit | threshold |
|---|---|---|---|---|---|---|
| tiny | 512K | 524,288 | 0.5 | 192,000 | 332,288 | 279,859 |
| normal | 1024K | 1,048,576 | 1 | 384,000 | 664,576 | 559,718 |
| engineering | 1024K | 1,048,576 | 1 | 384,000 | 664,576 | 559,718 |

两条后果：① engineering 档在 1M 窗模型上不再实际封顶（`min(1M, 1024K)` 取满模型窗口）；② 上限放宽后 `窗口 ÷ 模型窗口` 变大，输出预留按同一比例回升（半窗封顶仍在）。

### 2.4 0.9 的代价（写进设计档，不只写在批档）

压缩线上方的注入余量 = `窗口 − floor(0.9 × 窗口)`，由两成压到一成：128K 窗 13,108、256K 窗 26,215、512K 窗 52,429、1M 窗 104,858。注入面是 30–50K 的绝对量 ⇒ 「窗口低于约 500K 时装不下满额注入」成为常态格，处置仍由压缩与发送前守卫接手（不是配置错误）。设计档 §2.2、需求档「自动压缩」与「验收」两处已按这条真值改写。

### 2.5 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/config-defaults.mjs` | 改 `contextCaps` 三个值 |
| `thincoder-core/window-policy.mjs` | 改 `COMPACT_TOTAL_RATIO` 与八处算式/下界复述注释 |
| `thincoder-core/token-window.mjs` | 头注里复述档位缺省那一行 |
| `thincoder-cli/src/tui/cmd-config.mjs` | 显示面注释（窗口 × 0.9） |
| `thincoder-vscode/src/agent/setup.mjs` · `src/extension/settings.mjs` · `webview/settings-agent.js` | 注释 + 两处写了数字的第二份缺省（改为读核 `DEFAULTS` / 空控件） |
| `thincoder-desktop/renderer/views/settings-agent.mjs` · `renderer/i18n-views.mjs` | 注释两处 |
| `docs/core/requirements/CONTEXT-COMPACTION.md` · `docs/core/requirements/CONFIG.md` · `docs/core/design/CONTEXT-COMPACTION.md` · `docs/core/design/CONFIG.md` · `docs/core/design/PROVIDER.md` · `docs/desktop/design/SETTINGS.md` · `docs/vsc/design/SETTINGS.md` | 判据句、算式、实测例改到新真值 |
| `test/integration/context-window-derivation.test.mjs` · `context-overflow-guard.test.mjs` · `tiny-mode.test.mjs` | 断言改到新算出的数；tiny-mode 夹具模型窗口 1000K→2000K，使档位上限重新成为约束 |
| `test/rtm/loop.md` · `test/rtm/tooling.md` | 11-1 / 11-3 / 11-5 / 16-2 / 68-1 / 50-6 的读数与算式 |

收口线下的档（改值 + 注释同步，不拆）；`docs/core/design/CONTEXT-COMPACTION.md` 越设计时线，本批只改判据句与实测例、不新增可拆章（该档拆分另排批）。

### 追加裁定（2026-11-30 · 用户：一个窗口只能有一条压缩线）

评审席原自带 `CONTEXT_LIMIT_RATIO = 0.8` ∥ `COMPACT_TRIGGER_RATIO = 0.8` 两颗比例（`thincoder-core/advisor/compaction.mjs`），等效 0.64 窗口；与主链 0.9 线并立 ⇒ 同一模型在主会话 559,718 才压、在评审席 425,328 就压。

来历已核：第 25 批「120K 硬编码退场」时原样留下（注释自写「既有关系零改」），既非用户裁定也无测试覆盖（全仓 `test/` 搜 `advisorContextBudget` ∥ `compactAt` ∥ `0.64` 零命中）。

改法：`advisorContextBudget(provider)` 直接取 `policyBudget(provider)` 的 `limit` ∥ `threshold`，两颗比例常量退役。评审席与主链逐位同数，比例常量全仓只剩 `COMPACT_TOTAL_RATIO` 一个。

代价写明：评审席压缩触发从 425,328 抬到 559,718（1M 窗夹具），判死线从 531,660 抬到物理上限 664,576——多留的上下文与主链赌同一个头寸，估算低估时也同一个迟到法。

### 追加裁定（2026-11-30 · 用户：出错时也能换模型）

原状：CLI 回合在 provider 失败后只给 `y`/`n`（`agent-turn.mjs` 的 `decision === "error"` 支 + `state.permission = { name: "retry" }`）。

新键面：`retry` 从 y/n 族拆出成**三键族**——`y` 重试 ∥ `m` 换模型 ∥ `n` 停（Esc 仍 = 停）；`continue` 保持 y/n 两键。`a` 在 retry 框仍不可用（不得翻会话级 AUTO）。

键面判据留在单源 `interaction.mjs`：`isYesNoModal`（只剩 continue）∥ `isRetryModal` ∥ `RETRY_SWITCH_MODEL`（`m` 的第三态——不是布尔，`handlePermissionMode` 对 retry 返三态）。

换模型不另造写面：复用 `/model` 的 `openModelPicker`（`selectModel`），即写会话槽 + 同拍写回 `config.defaultModel`。换完**直接重试同一回合**（错误恢复的目的就是把这一回合跑完）；Esc 取消换模型 ⇒ **回到同一提示**，不当 stopping。

射程：本批只做 CLI。桌面/VSC 的错误横幅只有 Retry 按钮（无 y/n），同形改造另开批。

### 追加裁定（2026-11-30 · 用户：换模型只改当前会话的模型）

原状：四端「显式换模型 ⇒ 同拍写回 `config.defaultModel`」——CLI `model-picker.mjs` `selectModel`、桌面 `agent-host.mjs` `setPrefs`、VSC `panel-messages.mjs` `selectModel` 三处各持一份写回单点（`carryoverDefaultModel`），判据句自称 `SESSION.md §6.21 判据句 6`（该节号在现行 SESSION.md 里不存在——§1–§10，无 §6.21）。

用户裁定（本轮）：**换模型只改变当前会话的模型，跟默认模型无关**；射程经追问确认为**所有换模型**（含 `/model`、桌面模型菜单、VSC 选择），推翻 `docs/desktop/requirements/COMPOSER.md` 那条裁定。

改法：三处写回单点与其私有辅助（`compositeOf` / `probeDefaultModelChannel` / `_lastPushedPrefs` 簿记 / `writeSlotPrefs` 的 `changed` 字段）一并退役；默认模型只由显式设置面写（CLI `/config` → 默认模型子菜单、桌面设置面「默认模型」行、VSC 设置面）。

### 追加裁定（2026-11-30 · 用户：桌面错误横幅也加换模型）

桌面错误横幅原只有一枚「重试」钮（`chat-tree.mjs` `errorNode`）。增第二枚「换模型」：开 `/model` 同一菜单（锚 = 本钮），选定后同样重发末条用户块。

实现面：核件 `model-menu.mjs` 的 `open(anchorEl?, onPicked?)` 两可选参（缺 ⇒ 行为逐字同改前）→ `panel.mjs` 出口 `openModelMenu` → 桌面 `mount-composer.mjs` 转口 → `chat-tree.mjs` 第二钮（在场判据同重试钮 `canRetry`）→ `app.mjs` `switchModel` 接线 → 词键 `error.switchModel`（en/zh）→ `.error-switch-btn` 样式（与重试钮同源）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | New | `thincoder-cli/src/tui/index.mjs`「/model 选定后本会话生效并成为默认模型」——必修行 |
| 2 | 🟡 | New | `thincoder-cli/src/tui/index.mjs`「（或 /model 选定即成为默认模型）」——必修行 |
| 3 | 🟡 | New | `thincoder-cli/src/tui/wizard.mjs` 的 `pushLine(MODEL_SELECT_HINT, C.dim)`；字面单源 `thincoder-cli/src/tui/cmd-team.mjs`「选定即成为默认模型」——必修行 |
| 4 | 🟡 | New | `thincoder-cli/README.md`「picking a model inside a session writes it back as `defaultModel` for new sessions」（清单外文档滞后） |
| 5 | 🔵 | New | `thincoder-cli/src/tui/agent-turn.mjs`「只给 y/n 两键」∥ `retryAction = ok ? "retry" : "stop"` |
| 6 | 🔵 | New | `thincoder-core/window-policy.mjs`「threshold ≥ 0.4 × window」（floor 反例：window 524,288 ⇒ 209,715 < 209,715.2） |
| 7 | 🔵 | New | `thincoder-render-core/composer/model-menu.mjs` 的 `selectModel(m)` 后紧接 `onPicked(m)` ∥ `thincoder-desktop/renderer/app.mjs` 的 `composer.openModelMenu(anchorEl, () => retryLastUser())` |

VERDICT: changes-required
计数：🔴 0 · 🟡 4 · 🔵 3

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Fixed | `thincoder-cli/src/tui/index.mjs` `promptProviderIfInvalid`「/model 只改当前会话的模型」 |
| 2 | 🟡 | Fixed | `thincoder-cli/src/tui/index.mjs` `promptProviderIfInvalid` fallback 支「（/model 只改当前会话）」 |
| 3 | 🟡 | Fixed | `thincoder-cli/src/tui/cmd-team.mjs` `MODEL_SELECT_HINT`「只改当前会话的模型；Esc 跳过——之后可用 /model 选定」 |
| 4 | 🟡 | Fixed | `thincoder-cli/README.md` #883 条「*(Superseded 2026-11-30: model switching is session-scoped — it changes only that session's model; `defaultModel` is set explicitly via `/config` → default model.)*」 |
| 5 | 🔵 | Fixed | `thincoder-cli/src/tui/agent-turn.mjs` `state.permission = { name: RETRY_NO_SWITCH_MODAL, args: { message: errLine }, resolve }` |
| 6 | 🔵 | Fixed | `thincoder-core/window-policy.mjs`「threshold ≥ 0.4 × window − 1」 |
| 7 | 🔵 | Fixed | `thincoder-render-core/composer/model-menu.mjs` `onPicked(m, pending)` ∥ `thincoder-desktop/renderer/app.mjs` `retryAfter` |

计数：🔴 0 · 🟡 0 · 🔵 0（第 1 轮 7 条全部 Fixed，无新增 🔴）

VERDICT: pass

### 轮次 3（主 agent）



| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | 已修 | `thincoder-cli/src/tui/index.mjs` `promptProviderIfInvalid` invalid 支「/model 选定后本会话生效并成为默认模型」 |
| 2 | 🟡 | 已修 | 同档 fallback 支「（或 /model 选定即成为默认模型）」 |
| 3 | 🟡 | 已修 | `thincoder-cli/src/tui/cmd-team.mjs` `MODEL_SELECT_HINT`「选定即成为默认模型」 |
| 4 | 🟡 | 已修 | `thincoder-cli/README.md` #883 条「writes it back as `defaultModel` for new sessions」 |
| 5 | 🔵 | 已修 | `thincoder-cli/src/tui/agent-turn.mjs` 兜底支「只给 y/n 两键」∥ `retryAction = ok ? "retry" : "stop"` |
| 6 | 🔵 | 已修 | `thincoder-core/window-policy.mjs`「threshold ≥ 0.4 × window」 |
| 7 | 🔵 | 已修 | `thincoder-render-core/composer/model-menu.mjs` `selectModel(m)` 后紧接 `onPicked(m)` ∥ `thincoder-desktop/renderer/app.mjs` `openModelMenu(anchorEl, () => retryLastUser())` |

计数：🔴 0 · 🟡 4 · 🔵 3

VERDICT: changes-required

### 轮次 3（主 agent）

| # | 原# | 严重度 | 状态 | 证据 |
|---|---|---|---|---|
| 1 | 1 | 🟡 | 已修 | `index.mjs`「/model 只改当前会话的模型」 |
| 2 | 2 | 🟡 | 已修 | `index.mjs`「（/model 只改当前会话）」 |
| 3 | 3 | 🟡 | 已修 | `cmd-team.mjs` `MODEL_SELECT_HINT`「只改当前会话的模型」 |
| 4 | 4 | 🟡 | 已修 | `README.md` #883 条携 Superseded 括注 |
| 5 | 5 | 🔵 | 已修 | `agent-turn.mjs` `RETRY_NO_SWITCH_MODAL`；`interaction.mjs` `YES_NO_MODALS` 含 `retry-noswitch` |
| 6 | 6 | 🔵 | 已修 | `window-policy.mjs`「threshold ≥ 0.4 × window − 1」 |
| 7 | 7 | 🔵 | 已修 | `model-menu.mjs` `onPicked(m, pending)` ∥ `app.mjs` `retryAfter` |

计数：🔴 0 · 🟡 0 · 🔵 0

VERDICT: pass

## §4 用户批准（主 agent）

用户 2026-11-30 原话（两条要求逐字）：「1. 上下文压缩线的触发算子从0.8给成0.9，2. tiny/normal/eng模式上下文限制从 256/512/512 给成 512/1024/1024」。

本批按这两句改默认值与其全部派生态；评审内部那条两级算子按「上下文压缩线」的字面射程排除，理由记在 §2.1。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 5.1 落地清单（52 处编辑 · 19 档）

| 面 | 改了什么 |
|---|---|
| `thincoder-core/config-defaults.mjs` | `contextCaps: { tiny: 512, normal: 1024, engineering: 1024 }` |
| `thincoder-core/window-policy.mjs` | `COMPACT_TOTAL_RATIO = 0.9`；算式复述 8 处（含 `0.3 × window` → `0.4 × window`、`0.8 × window` → `0.9 × window`、tiny/normal 缺省 K 值） |
| `thincoder-core/token-window.mjs` | 头注档位缺省一行 |
| CLI / 桌面 / VSC | `cmd-config.mjs` 与 `setup.mjs` 注释；`extension/settings.mjs` 的快照缺省改为 `{ ...DEFAULTS.agent.contextCaps }`；`webview/settings-agent.js` 三个控件的 `?? 256/512` 改为 `?? ""`（快照恒交三键整表，缺键即空控件，禁假造）；桌面两处注释 |
| 需求档 | `CONTEXT-COMPACTION` 的上限缺省/算式/一成/九成/三条验收读数；`CONFIG` 的 F14 |
| 设计档 | `CONTEXT-COMPACTION` §2.1 上限、§2.2 算式与四条推论、§2.4 下界、§4 尾预算例、§10 三档读数；`CONFIG` §5.6；`PROVIDER` §6；桌面与 VSC 的 SETTINGS |
| 集成测试 | `context-window-derivation`（16-2 与 68/68B 全部期望值）；`context-overflow-guard`（11-5 前提与两处注释）；`tiny-mode`（50-6 夹具与期望） |
| RTM | `loop.md` 11-1 / 11-3 / 11-5 / 16-2 / 68；`tooling.md` 50-6 |

### 5.2 与 §2 的偏离

三处，都是本批自己查出来、不写就会留假话的连带面：

1. **端侧第二份缺省**（`extension/settings.mjs` 的 `?? { tiny: 256, … }`、`webview/settings-agent.js` 的三个 `?? 256/512`）：§2 原只打算改注释，落地时按「缺省表只有一处」改成读核 `DEFAULTS` / 空控件。
2. **`token-window.mjs` 头注**与 `CONTEXT-COMPACTION.md` §2.2「代价写明」那一句的「八成」：首轮 grep 漏掉，收尾复查时补上。
3. **RTM 两条既有陈旧读数**（`loop.md` 11-1 的 `limit` 262,144 应为 163,840；`tooling.md` 50-6 仍写「三档读同一个有效窗口」，与现行实现相反）：与本次改值同面，一并改到真值。

### 5.3 验证读数

- `node --test test/integration/{context-window-derivation,context-overflow-guard,tiny-mode,context-caps-config,desktop-work-mode}.test.mjs` → **25 tests · 25 pass · 0 fail**（13.6s–14.1s）。
- 实算核对（`execute` 引核 `policyBudget`）：tiny 524,288 / 192,000 / 332,288 / 279,859；normal 与 engineering 1,048,576 / 384,000 / 664,576 / 559,718；`limit − threshold` 与 `window − floor(0.9 × window)` 逐位相等；1M 窗尾预算例 559,718 − 45,000 − 1,000 = 513,718。
- `doc_check(mode="gate")` 九份文档 → `DOC-CHECK GATE: PASS`。
- `node --check` 八份改动 `.mjs` → 全 OK（编辑工具逐档回执）。

### 实施与读数（追加面）

改动档：`thincoder-core/advisor/compaction.mjs`（import `requestBudget` → `policyBudget`；两常量删除；函数体 2 行）、`docs/core/design/ADVISOR-GUARDS.md` §8、`docs/core/requirements/ADVISOR-CONVERGENCE.md` §5.1、`docs/core/design/CONTEXT-COMPACTION.md` §2.1 ∥ §2.2 三处。

逐位相等读数（尺 = 直接调两个纯函数）：1M 窗 normal 664,576 ∥ 559,718；200K 窗 102,400 ∥ 81,920；tiny 档 332,288 ∥ 279,859；未知模型与 `provider=null` 196,608 ∥ 170,393——五档全部相等。

验证：`node --test` 十四份相关集成档 61/61 pass；全量 `node test/run.mjs` 303/303 pass（原 1 fail 的 `browser-shared-pool` 本跑转绿，仍按偶发待观察）；`doc_check(mode=gate)` 三份档 PASS。

### 实施与读数（retry 三键族）

改动档八个：`interaction.mjs`（拆族 + 第三态）、`key-modes.mjs`（`m` 分支 + `a` 双排除）、`render-frame.mjs`（框题）、`status-line.mjs`（键位行）、`agent-turn.mjs`（三态循环 + 选择面 + 重试）、`turn-face.mjs`（`openModelPicker` 字段）、`index.mjs`（同 `handleSlash` 惰性回填）、`key-handler.mjs`（注释）；设计档 `docs/cli/design/TUI.md` §3 同步。

单测（随批，收口前删）5/5 pass：三键族（y/m/n/Esc/a 被吞）· continue 仍两键 · 选 `m` 后 `resume:true` 重跑一次 · Esc 后回到同一提示（弹两次、零重跑）· 选择面缺席时退回 y/n。

相关集成 9/9 pass（turn-cap 两档 + context 两档）；八个改动档 `node --check` 全 OK。

实跑原串：框题 `Retry? (y/n/m)`（continue 仍 `Continue? (y/n)`、普通审批 `Allow bash? (y/n/a)`）；状态行 `y: retry │ m: switch model │ n: stop`；换模型回显 `[model] alpha:m2 — retrying`，未换 `[model] unchanged (alpha:m1)`。

### 实施与读数（换模型不写回默认模型 + 桌面换模型钮）

**摘除面（12 档）**：CLI `model-picker.mjs`（`selectModel` 去 `slotBefore` 读 + 写回调用 + 内存镜像；import 去 `loadSlotFile` / `carryoverDefaultModel`）、`config-helpers.mjs`（`carryoverDefaultModel` + `compositeOf` 删除）、`wizard.mjs` / `cmd-model.mjs` / `agent-turn.mjs` / `interaction.mjs` 四处注释；桌面 `agent-host.mjs`（`setPrefs` 写回块 + import）、`settings.mjs`（`carryoverDefaultModel` 删除）、`composer-wire.mjs`（回执 `carryover` 处理）、`session-slots.mjs`（`writeSlotPrefs` 的 `changed` 字段与其写前读）；VSC `panel-messages.mjs`（`selectModel` 写回调用 + 两 import）、`settings-panel-write.mjs`（`carryoverDefaultModel` + `compositeOf` + 孤儿 `probeDefaultModelChannel` + 三个随之死掉的 import）、`settings.mjs`（`_lastPushedPrefs` 簿记 + `lastPushedPrefs` 导出 + 两处赋值）。

**新增面（7 档）**：核 `composer/model-menu.mjs`（`open(anchorEl, onPicked)`）、`composer/panel.mjs`（出口 `openModelMenu`）；桌面 `mount-composer.mjs`（转口）、`views/chat-tree.mjs`（第二钮）、`app.mjs`（`switchModel` + `onSwitchModel` 接线）、`i18n-views.mjs`（`error.switchModel` en/zh）、`chat-fixes.css`（`.error-switch-btn` 与重试钮同源）。

**状态档（11 档）**：`docs/desktop/requirements/COMPOSER.md` · `docs/desktop/design/COMPOSER.md` · `docs/desktop/design/IPC.md`（两处）· `docs/vsc/design/WEBVIEW-PROTOCOL.md` · `docs/cli/design/TUI.md` · `docs/desktop/design/CHAT.md` · `docs/desktop/requirements/CHAT.md` · `docs/render-core/design/RENDER-CORE.md`（两处）。

**验证读数**：
- 全量 `node test/run.mjs` → **303 tests · 303 pass · 0 fail**（128.9s）。
- 桌面 `thincoder-desktop/test/run.mjs` → 两条失败（`dist-resource-face` 的 tool-docs 计数 69≠71、`work-mode-main` 的旧槽 mode 回落）。**已 stash 定论**：同一命令在 HEAD（本批改动全部 stash 后）上照旧两条失败 ⇒ 既有失败，非本批引入。
- `doc_check(mode="gate")` → `DOC-CHECK GATE: PASS`。
- 改动 `.mjs` 逐档 `node --check` → 全 OK。
- 本批单元测试 `test/unit/retry-switch-model.test.mjs` 已离开磁盘（收口臂③）。

### 实施与读数（评审修复轮 · 2026-11-30）

评审第 1 轮（独立代码评审，34 档 + 7 份状态档）出 7 条：🟡 4 · 🔵 3，VERDICT `changes-required`。逐条核原文后全部成立，同轮修净：

- **#1–#3（🟡 假话三处）**：`thincoder-cli/src/tui/index.mjs` 两行、`thincoder-cli/src/tui/cmd-team.mjs` 的 `MODEL_SELECT_HINT`（向导尾与团队登录尾两消费点同源）——「/model 选定即成为默认模型」改到新真值。连带 `thincoder-cli/src/command-interactive.mjs` 同句一处（评审未列，同面）。
- **#4（🟡 文档滞后）**：`thincoder-cli/README.md` #883 条加 Superseded 括注；`thincoder-cli/CHANGELOG.md` 同条同办（评审自报残留）。
- **#5（🔵 键面与广告不符）**：`agent-turn.mjs` 兜底支改用新模态名 `retry-noswitch`（`interaction.mjs` 加常量并纳入 `YES_NO_MODALS`）——键面真为 y/n；连带 `render-frame.mjs` 框题与 `status-line.mjs` 键位行两处硬编码 `continue` 按名分流（否则新成员被误标）。
- **#6（🔵 不变量差 1）**：`window-policy.mjs` 三处 + `CONTEXT-COMPACTION.md` 三处的 `threshold ≥ 0.4 × window` 收正为 `− 1`（floor 取整下界）。
- **#7（🔵 重发不等写面回执）**：`composer-wire.mjs` 的 `post` 对 `selectModel` 返回写面 promise；`model-menu.mjs` 的 `selectModel` 交回 `onPicked(m, pending)`；`app.mjs` 的 `switchModel` 等回执再重发。端差（写失败仍重发）落 `docs/desktop/design/CHAT.md`。

评审第 2 轮（同范围复核修复主张）→ **VERDICT: pass**（7 条全 Fixed，零新 🔴）。

验证读数：全量 `node test/run.mjs` → **303 tests · 303 pass · 0 fail**（126.2s）；`doc_check(mode="gate")` → `DOC-CHECK GATE: PASS`；改动 `.mjs` 逐档 `node --check` 全 OK。

## §6 验证与收口（父代理）

本批从用户两条改值要求起，经四轮追加裁定（评审席并线、CLI retry 三键、换模型不写回默认模型、桌面错误横幅换模型钮）收束为一次交付。

**交付面**：核心两个默认值（压缩算子 0.9、档位上限 512/1024/1024）与其全部派生态；评审席并入 `policyBudget` 单一出口；CLI retry 三键族；四端换模型不再写回 `defaultModel`；桌面错误横幅第二枚「换模型」钮。

**验证**：全量 `node test/run.mjs` 303/303 pass · 0 fail；`doc_check(mode="gate")` PASS；独立代码评审两轮（第 1 轮 7 条 → 全修 → 第 2 轮 pass）。

**未做 / 已知**：桌面 `thincoder-desktop/test/run.mjs` 两条既有失败（`dist-resource-face` 的 tool-docs 计数 69≠71、`work-mode-main` 的旧槽 mode 回落）——已 stash 定论为 HEAD 既有，不在本批射程；桌面 `dist-r3` / `dist-r4` 的 `app.asar` 仍是旧构建产物，随下次打包带上新算式。

**未提交**：本批改动与昨日四批（goal mode / 标准层 / 评审修复 / 测试转绿）同在工作树，未落 git。
