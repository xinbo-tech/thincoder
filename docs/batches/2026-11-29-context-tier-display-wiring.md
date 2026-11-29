# 2026-11-29 · context-tier-display-wiring
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 来源 = 用户对话 2026-11-29：「62也处理掉吧」；两处裁定：⑤ 服务端接会话档位（协议面加字段，两端联动）；⑥ 装载期告警一条+回落 auto、三端输入面直接拒写。
> 台账 = #62（— · 归批）。前情 = 2026-11-29-context-output-proportional（同批审计出的七项显示面/接线缺口，本批接手）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = ae0f70a6efe0e69db39f656f25295a1d969e2527
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目的与代价链**：上一批（`2026-11-29-context-output-proportional`）把「有效窗口 = min(模型窗口, 档位上限)」落进了核，但端侧读数与接线还留着七处缺口——同一份算式在 CLI 显示面、桌面打开态、VSC 运行时、ACP 帧、服务端压缩垫片、配置写面上各走一条旧路。不做，用户看到的百分比与真正触发压缩的线不是同一个分母，档位上限在多数端上形同虚设。

**本批条目（覆盖 #62 全部七项）**：

| 项 | 内容 | 落点 |
|---|---|---|
| ① | 删会过期的缓存 `compactThresholdResolved`，`/config` 显示面按在用 provider 现算 | `config.mjs` · `cmd-config.mjs` · `model-picker.mjs` · `provider-admin.mjs` |
| ② | `sessionReading` 把档位绑在经过合并的拷贝上；桌面 `openingSeed` 传 `caps`；`applySession` 补一次重绑 | `session-lifecycle.mjs` · `session-slots.mjs` |
| ③ | VSC 运行时缺 caps：`agentFields.contextCaps` + 槽档落定后 `bindProviderContextPolicy` | `vscode/src/agent/setup.mjs` |
| ④ | `settings` 写 `agent.contextCaps*` 后重绑 `config.provider` ∥ `agent.provider` | `agent-tools/settings.mjs` |
| ⑤ | 服务端接会话档位：`agent_chats.mode`（v27）+ 协议面字段 + 压缩垫片按档绑 provider 副本 + 控制台档位控件 | `chat-store` · `chat-routes` · `chat.mjs` · `chat-compact.mjs` · `views-chat.mjs` · `ddl-v27.mjs` |
| ⑥ | 显式压缩线越 `limit`：装载期告警一条 + 回落 auto；三端输入面拒写 | `window-policy.mjs` · `config.mjs` · `cmd-config.mjs` · `desktop/settings.mjs` · `vscode/settings-panel-write.mjs` |
| ⑦ | ACP `usage_update.size` 改报有效窗口 | `cli/src/acp/bridge.mjs` |

**机制设计**：判据单源 = `resolveCompactThreshold`（新增 `overLimit` 读数）与 `policyBudget`；端侧只绑不另算。⑤ 的档位随回合传入，绑在 provider **副本**上，不改调用方那份。

**关键决策**：⑤ 走用户裁定的 C（服务端接会话档位、协议面加字段、两端联动）；⑥ 走 A（装载期告警 + 回落 auto、三端拒写）。两条都按原话落，未改写。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/config.mjs | — |
| thincoder-core/window-policy.mjs | — |
| thincoder-core/session-lifecycle.mjs | — |
| thincoder-core/config-defaults.mjs | — |
| thincoder-cli/src/tui/cmd-config.mjs | — |
| thincoder-cli/src/tui/model-picker.mjs | — |
| thincoder-cli/src/tui/provider-admin.mjs | — |
| thincoder-cli/src/command-interactive.mjs | — |
| thincoder-cli/src/acp/bridge.mjs | — |
| thincoder-desktop/src/main/session-slots.mjs | — |
| thincoder-desktop/src/main/settings.mjs | — |
| thincoder-vscode/src/agent/setup.mjs | — |
| thincoder-vscode/src/extension/settings-panel-write.mjs | — |
| thincoder-server/src/agent/chat-store.mjs | — |
| thincoder-server/src/agent/chat-routes.mjs | — |
| thincoder-server/src/agent/chat.mjs | — |
| thincoder-server/src/agent/chat-compact.mjs | — |
| thincoder-server/src/store/migrations.mjs | — |
| thincoder-server/src/store/migrations/ddl-v27.mjs | — |
| thincoder-server/public/views-chat.mjs | — |
| test/integration/context-caps-config.test.mjs | — |
| test/integration/desktop-work-mode.test.mjs | — |
| test/rtm/ends.md | — |
```

**验收对照**：① 三档显示 = 状态行压缩线；② 两方向读数各等于核读数且不同档不同值；③ VSC 绑后 tiny 128K 生效；④ 写 caps 后 window 随动；⑤ 迁移到 v27、建会话带档、垫片按档取线；⑥ 越界值三面拒写、手改配置告警回落；⑦ 帧 `size` = 有效窗口。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | `chat-routes.mjs` 导入块（`import { assertChatIdle, chatRowOr404, claimChatTurn, createChat, getChatDetail, listChats, requestChatAbort, resumeRunningChats, runChatTurn } from "./chat.mjs"`）不含 `WORK_MODES` 与 `setChatMode`，而 `POST /api/admin/agent/chats` 的 mode 校验与 `PATCH …/:id` 的 `hasMode` 分支引用二者 |
| 2 | 🟡 | New | `config.mjs` 的 `loadConfig`：`resolveCompactThreshold(thresholdValue, merged.provider)` 先于 `bindProviderContextPolicy(merged.provider, merged)`，装载期 overLimit 判读的是未绑派生视图的 provider |
| 3 | 🟡 | New | `views-chat.mjs` 的 `onSend` 只 `await reasoningWrite`；`onSelectMode` 无对应串行变量，档位写不随发送落地 |
| 4 | 🔵 | New | `chat-routes.mjs` PATCH 一次一件报文「换模型/设档位/免问旗分开提交」未列 mode，而同端点末位 else 报文已列 |

VERDICT: changes-required
计数：🔴 1 · 🟡 2 · 🔵 1

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `chat-routes.mjs` 导入块现含 `import { WORK_MODES } from "./member-routes.mjs"` 与 `import { setChatMode } from "./chat-store.mjs"`（`recordAudit` 亦在 `import { recordAudit } from "../accounts/audit.mjs"`）；两处导出已核：`member-routes.mjs` 的 `export const WORK_MODES = Object.freeze(["tiny", "normal", "engineering"])`、`chat-store.mjs` 的 `export function setChatMode(db, id, mode, { now = Date.now } = {})`；`POST /api/admin/agent/chats` 的 mode 校验与 `PATCH …/:id` 的 `hasMode` 分支因此不再有未声明标识符 |
| 2 | 🟡 | Fixed | `config.mjs` 的 `loadConfig`：`const thresholdScope = { ...merged.provider, mode: resolveWorkMode(merged.agent), contextCaps: resolveContextCaps(merged) }` 先于 `const thresholdResolved = resolveCompactThreshold(thresholdValue, thresholdScope)`；`window-policy.mjs` 的 `policyBudget` → `effectiveWindow` → `contextCapTokens` 读的正是 `provider.mode` / `provider.contextCaps`，且 `resolveProviderPlan` 交回的 `provider: entry ? { ...entry, model } : {}` 带 `model`，窗口按真实模型解析 |
| 3 | 🟡 | Fixed | `views-chat.mjs`：`let modeWrite = null // 在飞工作档位写`；`onSend` 内 `await modeWrite`；`onSelectMode` 走 `const write = (modeWrite ?? Promise.resolve()).then(() => ctx.api(...))` 单变量链，失败面 `ctx.fail(error); renderSelector()` 回退 |
| 4 | 🔵 | Fixed | `chat-routes.mjs` PATCH 一次一件报文现为「换模型/设档位/免问旗/工作档位分开提交」——四键齐（model ∥ reasoning ∥ autoApprove ∥ mode） |

计数：4 条（🔴 1 ∥ 🟡 2 ∥ 🔵 1）；Fixed 4 ∥ Accepted 0 ∥ Unfixed 0 ∥ New 0。

VERDICT: pass

## §4 用户批准（主 agent）

用户 2026-11-29 原话：「62也处理掉吧」——两项裁定：⑤ 选 C（服务端接收会话档位，在协议面加字段，两端联动）；⑥ 选 A（装载期告警一条 + 回落 auto；三端输入面直接拒写）。本批按此执行，未扩大范围。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施（主 agent，逐项）**：

- ① 删 `compactThresholdResolved` 全部写点与读点（6 处），`/config` 显示面改按在用 provider 现算；探针实测三档显示 = 状态行压缩线（144,179 / 72,089 / 144,179）。
- ② `sessionReading(data,{providers,fallback,defaultModel,caps})` 绑在合并拷贝上；桌面 `openingSeed` 传 `caps`；`applySession` 在 `setConfigWorkMode` 后补重绑。夹具 12-1 两方向读数不再相同且各等于核读数。
- ③ `agentFields.contextCaps` + 槽档落定后 `bindProviderContextPolicy(provider, agent.config)`；探针：caps 128 时 tiny 窗口 262,144 → 131,072、线 144,179 → 72,089。
- ④ `settings` 写 `agent.contextCaps*` 后重绑 `config.provider` ∥ `agent.provider`；探针 window 262,144 → 131,072，「已生效」为真。
- ⑤ 结构 v27（`agent_chats.mode`）、`createChat`/`setChatMode`/`chatView`、POST/PATCH 协议面（值域 `WORK_MODES`，一次一件）、`chat.mjs` 传 `mode`、`chat-compact.mjs` 绑 provider 副本、控制台新建弹窗与档位选择器。探针：迁移到 27、建会话带档、清回未设、垫片按档取线且原 provider 未被污染。
- ⑥ `resolveCompactThreshold` 交回 `overLimit`；`config.mjs` 装载期告警一条并回落 auto；CLI `/config`、桌面 `settings:agent`、VSC 面板三面拒写并点名上限。探针：900,000 对 limit 98,304 三面全拒、盘上零变；手改配置告警一条后 auto。
- ⑦ `usage_update.size` 改 `policyBudget(agent?.provider).window`，头注与 §2.1 同改。

**文档同轮**：`CONTEXT-COMPACTION.md` §2.1（端侧绑定点）∥ §2.2（越界门）∥ §2.2.2（服务端已收）；`CONFIG.md` §5.6（三处绑定）；`SESSION.md` §2（分母按槽档封顶）；`ACP-PROTOCOL-COMPLIANCE.md` §2（size = 有效窗口）；`ADMIN-AGENT.md` §1（工作档位字段）。

## §6 验证与收口（父代理）

**验证读数**：

- `node --test test/integration/context-caps-config.test.mjs test/integration/context-overflow-guard.test.mjs test/integration/desktop-work-mode.test.mjs` → 15/15 pass。
- `doc_check gate`（本批五份设计档）→ `DOC-CHECK GATE: PASS`。
- 探针（逐项）：① 三档显示；② 两方向读数；③ VSC 绑定；④ caps 写后 window；⑤ 迁移 v27 + 建会话 + 垫片按档；⑥ 三面拒写 + 装载期告警；⑦ 帧 size。
- 未跑全量集成：`not integration-test verified — the parent-side closeout run is the only integration-test run.`
- 未做视觉验证：控制台档位控件与 VSC 面板的界面走查（unverified）。

**收口**：#62 七项全部落地，台账行随 `batch close` 结清。

**评审轮次（代码评审，绑定本档）**：第 1 轮 4 条（🔴 1 ∥ 🟡 2 ∥ 🔵 1）→ 全部修复 → 第 2 轮 4/4 Fixed、0 New、`VERDICT: pass`。

- 🔴 `chat-routes.mjs` 引用了未导入的 `WORK_MODES` / `setChatMode`（带 `mode` 建会话与 `PATCH { mode }` 会 500）。修：`WORK_MODES` 取服务端本地单源 `./member-routes.mjs`（`@thincoder/core` 在服务端只走动载，静态 import 会在未链接包的开发机上直接炸——本轮实测踩到），`setChatMode` 取 `./chat-store.mjs`；同时补回被误替换的 `recordAudit` 导入。
- 🟡 `config.mjs` 装载期越界判据用了未绑定的 provider（回落到 normal 档），tiny 档越界值静默放行。修：显式传 `{ ...merged.provider, mode: resolveWorkMode(merged.agent), contextCaps: resolveContextCaps(merged) }`。
- 🟡 `views-chat.mjs` 档位写不随发送落地。修：加 `modeWrite` 单变量链，`onSend` 开头 `await modeWrite`。
- 🔵 PATCH「一次一件」报文补上工作档位。

**修复后复验读数**：路由级探针（真 db + 真会话 + 真 handler）——建会话 `mode=tiny` → 200 `"tiny"`；`PATCH engineering` → 200 且库内 `"engineering"`；`PATCH null` → 200 且库内 `null`；`PATCH bogus` → 拒（点名值域）；`PATCH {mode, model}` 同携 → 拒（一次一件）。装载期探针：tiny 档 + 阈值 150,000（> tiny limit 98,304、< normal limit 196,608）→ 告警一条 + 回落 auto。夹具 15/15 绿；`doc_check gate` PASS。
