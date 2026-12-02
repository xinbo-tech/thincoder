# 2026-12-03 · provider-条目模型参数退役
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 来源 = 用户裁定「不应该有任何 provider 级别的模型参数！不要为了过去的错误制造新的错误！」（2026-12-03）；主 agent 曾把 `temperature` ∥ `thinking` ∥ `reasoningEffort` 三项写成「同属模型语义面，但不在本批射程」，用户纠正「射程不是我定的」⇒ 本批专办 provider 条目上残留的模型语义参数。。
> 台账 = #133「provider-条目模型参数退役」（PROVIDER · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 3a9e6141cbeaeb7979397d3677579827d4922303
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 目标（用户裁定）

provider 条目上**不得有任何模型语义参数**。上批已办 `maxTokens`（用户面键退役）与引擎内部预留槽位（撤到 `chat()` 每调用参数）；本批收官残留三项：`temperature` ∥ `thinking` ∥ `reasoningEffort`。

**判据（为什么是这三个）**：它们的**合法域只有规格表能定**——同一个值换模型就从合法变非法（`kimi-k2.6` 只受理 `temperature: 1`；`glm-5.3` 恒思考、无 off 面）。

## 落点

`config.modelParams = { temperature, thinking, reasoningEffort }` —— 照 `config.advisor` 的同形（`config-defaults.mjs:50` 逐字「Also accepts provider/model/thinking/reasoningEffort/timeoutMs overrides」，`advisor/run.mjs:79-84` 是取值与应用的现成样板）；装载期归一进 `merged.modelParams`，会话视图 `agent.modelParams`，与 `agent.provider` 同层。

调用时经 **一个参数** 下发：`chat(provider, opts.modelParams)` —— 照上一批 `opts.reserveTokens` 的单参体例（一个 key 装一个对象）。四条 transport 的取值改源；`tempRange` 钳制与 `reasoningEffortEnum` 抛错**位置不动**（它们本就在发送点），只把判的对象从 `provider` 换成 `modelParams`。

## 能力变更（**用户已裁定的结果，不是待选项**）

值从「**每渠道各一份**」变成「**会话一份**」⇒ **逐渠道温度 ∥ 思考档退役**：同一会话里换渠道，不再自动换回该渠道自己的温度 ∥ 思考档。这与上一批「失去把输出预留压小的能力」同级，属真失能，不默默删。

这是用户裁定的**结果**——原话逐字：「不应该有任何 provider 级别的模型参数！不要为了过去的错误制造新的错误！」·「因为下面的模型每个都不一样，不存在这样的统一设置」。**不属待否决项**。

主 agent 一度把它写成「摊开供否决」、并另给一条「按渠道键映射」的替代路径——两次都是拿已定的裁定回来商量。错已记，不再犯。

## 保留的字段与理由（可否决）

| 字段 | 处置 | 理由 |
|---|---|---|
| `model` · `name` | 保留 | 条目的**所指**——搬走后「这条渠道配哪个模型」无处存 |
| `format` · `chatPath` · `proxy*` · `baseURL` · `apiKey` · `headers` · `tpm` · `rpm` · 两个超时 | 保留 | 渠道与传输事实；合法域由渠道定，规格表说了不算 |
| `modelContext` · `contextCaps` | **同样撤走** | 用户裁定逐字：「我他妈的自己部署的服务器我也不会写在provider上！」——窗口声明与档位策略的位置错了，不在渠道条目上。落点与 `modelParams` 同层（设置层 + 每调用参数）；**provider 条目与任何一次性克隆上不得再有这两个键**。确切键形由实施笔报出 |
| `advisor.thinking` · `advisor.reasoningEffort` | 不动 | 已在正确的层（调用方设置对象） |

## 旧值处置（照 `providers[].maxTokens` 2026-12-03 先例）

`config.json` 里 provider 条目上残留的这三个键：**只停读、不归一、不剥键、不告警**。`config-presets.mjs` 的对应值删。`provider/core.mjs:51-68` 白名单删三行。

## 写入面（八处，一面一行结论）

TUI `cmd-think.mjs`（十余处 `syncProviderField(...)` 改向设置层）· `cmd-advisor.mjs` · `cmd-config-menus.mjs` · ACP `handlers-session.mjs` · `provider-admin.mjs` · `setup-wizard.mjs` · `wizard.mjs` · `render-frame.mjs`（状态行改从设置层读）。其中 **`provider-admin` 与 `setup-wizard` 两个「按渠道编辑」的面撤掉这三个输入项**——它们不再是渠道属性。

## 引擎内部克隆（七处）

`auto-think.mjs` · `context.mjs` · `explore-distill.mjs` · `generate-title.mjs` · `advisor/run.mjs` · `planning-step.mjs`：不再往克隆写这三个字段，该步的特例值经 `modelParams` 传。三处钳制面（`spawn-child.mjs` ∥ `consult.mjs` ∥ `auto-think.mjs`）的取值源由 `agent.provider.<字段>` 换成 `agent.modelParams.<字段>`——钳制语义不变。

## 实施笔序（每笔原子，否则中间态必红）

1. **核心**：`core.mjs` 白名单删三行 + `chatImpl` 解构加 `modelParams` + 三个分发点 + 续写子调用 + 四条 transport 取值改源。**必须同笔**——白名单删键后取值即断源。
2. **设置层 + 八处写入面**：`config-defaults.mjs` 立 `modelParams` 默认块、`config.mjs` 归一、八处写入面改向。**必须同笔**——否则 `/think` 写进去没人读。
3. **引擎七处克隆 + 三处钳制面**。**必须同笔**——否则 off 形传不到载荷层。
4. **bench + 夹具 + 文档**。

每笔跑定向验证：`node --check` ∥ 相关集成档 ∥ `bench/check/preflight.check.mjs`。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/provider/core.mjs` | 白名单删三行；`chatImpl` 解构 + 三分发点 + 续写子调用各加 `modelParams`；三处取值改源 |
| `thincoder-core/provider/anthropic.mjs` | 取值改源（temperature 一行） |
| `thincoder-core/provider/google.mjs` | 取值改源（off 形 + temperature 两行） |
| `thincoder-core/provider/responses.mjs` | 取值改源 |
| `thincoder-core/provider/responses-request.mjs` | 取值改源（temperature + `reasoning.effort`） |
| `thincoder-core/config-defaults.mjs` | 立 `modelParams` 默认块 |
| `thincoder-core/config.mjs` | 归一 `merged.modelParams`；`resolveEnableThinking` 改读源 |
| `thincoder-core/config-presets.mjs` | 预置表删三项值 |
| `thincoder-core/auto-think.mjs` | 克隆改传参；钳制面改源 |
| `thincoder-core/context.mjs` | 两处克隆改传参 |
| `thincoder-core/explore-distill.mjs` | 克隆改传参 |
| `thincoder-core/generate-title.mjs` | 两处克隆改传参 |
| `thincoder-core/advisor/run.mjs` | 克隆改传参（它本是范式） |
| `thincoder-core/planning-step.mjs` | 克隆改传参 |
| `thincoder-core/agent/spawn-child.mjs` | 钳制面改源 |
| `thincoder-core/agent-tools/consult.mjs` | 钳制面改源 |
| `thincoder-cli/src/tui/cmd-think.mjs` | 写入改向设置层（十余处） |
| `thincoder-cli/src/tui/cmd-advisor.mjs` | 写入改向 |
| `thincoder-cli/src/tui/cmd-config-menus.mjs` | 写入改向 |
| `thincoder-cli/src/tui/provider-admin.mjs` | 撤三个输入项 |
| `thincoder-cli/src/tui/wizard.mjs` | 撤三个输入项 |
| `thincoder-cli/src/cli/setup-wizard.mjs` | 撤三个输入项 |
| `thincoder-cli/src/tui/render-frame.mjs` | 状态行改从设置层读 |
| `thincoder-cli/src/acp/handlers-session.mjs` | 写入改向 |
| `bench/lib/params.mjs` · `judge.mjs` · `pipeline.mjs` · `roster.mjs` | 落点改 bench 自己的每调用参数 |
| `bench/check/*.check.mjs` | 六处断言随契约改 |
| `bench/models.json` | 29 档的 `reasoningEffort` 落到 bench 侧 |
| `docs/core/design/PROVIDER.md` · `MODEL-SPECS.md` · `CONFIG.md` · `AGENT-LOOP.md` · `docs/core/requirements/PROVIDER.md` | 四档序 ∥ 设置层 ∥ 钳制面 同笔收正 |
| 相关集成档 | 夹具按新落点重调 |

## 未核实（落笔前补）

`thincoder-core/model-ref.mjs`（`resolveProviderPlan` 的实现体在其内，决定 `plan.provider` 是否仍带三键）**完全未读**；TUI 八处的**界面段行号**只由 grep 得；`bench/models.json` 的 29 档形状未读。三处都不改设计形状，实施时逐处整档读。

### 2.10 实施终态（机读清单，2026-12-03 收口前补）

评审 #24 的 #7：§2 原缺机读清单。下表 = 本批实际改动面，「分拆方案」= 该档改动切成的可独立验证片。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/window-policy.mjs | ① 撤 `provider.contextCaps` 读，改 `settings.agent.contextCaps` ② `contextCapTokens(provider, settings)` 签名 ③ 两出口收 `settings` 形参并只认 provider + 每调用覆盖值 |
| thincoder-core/model-context.mjs | `manualContextK(provider, settings)` 读顶层 `config.modelContext`；L1 层撤条目键 |
| thincoder-core/model-specs.mjs | `providerSpec` ∥ `providerSpecResolution` 收 `settings`；规格表两行收正（原生基础规格） |
| thincoder-core/config.mjs | 撤装载期 `provider.contextCaps` 派生与 `providers[].modelContext` 归一；新增顶层 `merged.modelContext` 归一；旧位置只停读 |
| thincoder-core/config-defaults.mjs | `modelParams` 默认段 |
| thincoder-core/config-presets.mjs | 22 条预置去值（三键 + 窗口声明） |
| thincoder-core/provider/core.mjs | 白名单删三键 + 注释；`chatImpl` 接 `opts.modelParams`；四条 transport 单一预算点 |
| thincoder-core/provider/{anthropic,google,responses,responses-request}.mjs | 取值改源到每调用 `modelParams`；体与守卫共用一个预算对象 |
| thincoder-core/provider/errors.mjs | `assertPromptFits` 三处逻辑修正（H3 来源反推 ∥ H7 非有限判据静默放行）+ 文档串 |
| thincoder-core/auto-think.mjs | 分类调用改传 `reserveTokens` + `modelParams`，不再往克隆写键 |
| thincoder-core/agent/{chat-call,turn-loop,completion,goal-judge,planning-step,spawn-child}.mjs | 逐调用下发 `modelParams`；`isThinkingRequest` 改收模型语义参数对象；`clampEffort(modelParams, …)` |
| thincoder-vscode/src/agent/setup.mjs | `hydrateRun` 收 `modelParams`，与 `agent.provider` 同点写会话视图（两条路径的唯一 choke point）。核的 `thincoder-core/agent/setup.mjs` 导出的是 `prepareRun`，本批未动 |
| thincoder-core/{
agent-tools/consult,advisor/run,advisor/loop,context,explore-distill,generate-title}.mjs | 七处引擎内克隆撤离三键；特例值经 `modelParams` 传 |
| thincoder-cli/src/tui/{cmd-think,cmd-advisor,cmd-config-menus,config-helpers,provider-admin,wizard,render-frame}.mjs | 写入面改向设置层；`/think temp` 新增；状态行徽标改读 `agent.modelParams`；三处死引用收正 |
| thincoder-cli/src/cli/setup-wizard.mjs · thincoder-cli/src/acp/handlers-session.mjs | 同上（写入面 + 设置层镜像） |
| thincoder-vscode/src/extension/{reasoning-mode,panel-turn-stages,panel-chat,panel-turn-loop}.mjs | 选择器不再并进 provider 克隆；解出 `turnModelParams` 逐环下发到 `agent.modelParams` |
| thincoder-desktop/src/main/{providers,settings}.mjs | 回执行三键退场 + `provider:setModelContext` 通道退场 |
| bench/lib/{params,client,judge,pipeline,preflight,rejudge}.mjs · bench/{toolcall,probe/driver}.mjs | 三键落 `_benchModelParams`；`benchCallParams` 单源抬升；`effortFace` 撤渠道条目兜底读；五入口装载设置面 |
| bench/models.json · bench/check/*.check.mjs | 档位数据面改口；断言改新面 + 抬升单源断言 |
| docs/core/{design/{PROVIDER,CONFIG,CONTEXT-COMPACTION,MODEL-SPECS,AGENT-LOOP,ADVISOR-GUARDS},requirements/CONTEXT-COMPACTION}.md | 键位改口 + 两条理由句重写 + `CONFIG.md` 新立 §5.8 |
| docs/desktop/design/IPC.md | `provider:list` 回执行对齐代码 + 删已退场通道行 |
| test/integration/*.test.mjs | 夹具前提改设置层（业务断言一字未动） |
| docs/batches/2026-12-03-retire-provider-model-params.test.mjs | 批内单测 5 组 9 例（行为面：条目写键无影响 ∥ `opts.modelParams` 落载荷 ∥ 窗口声明新落点 ∥ 档位封顶 ∥ 输出预留每调用） |
| docs/batches/2026-12-03-retire-provider-model-params-server.test.mjs | 服务端档位出线用例 2 例（`chatProviderOf` 出 `modelParams`、描述子不得再带 `reasoningEffort`；表外档位 ∥ 未设 ⇒ 零字段）。红线：摘 `chat.mjs:444` 的 `modelParams` ⇒ 2 例红且红在 `opts.modelParams === undefined`；逐字还原 ⇒ 31/31 绿 |

## §3 设计评审（评审子代理）
**状态行**：评审通过（第 3 轮：核 #27 六条，六条均已修（🔴 服务端档位回线已闭）；新出 2 条 🟡 均非必修行）



### 轮次 1（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-vscode/src/extension/reasoning-mode.mjs`「resolve the panel's reasoning selector into provider fields」+「return { thinking: thinkOffShape(spec), reasoningEffort: null }」；消费点 `panel-turn-stages.mjs`「if (reasoning) p = { ...p, ...resolveReasoningMode(reasoning, p.model, specForModel) }」；`provider/core.mjs`「if (modelParams?.thinking) body.thinking = modelParams?.thinking」（只认 `opts.modelParams`）；VSC 全端 grep `modelParams` 零命中、`applySlotSessionState` 的 `agent.config` 键集无该段 |
| 2 | 🟡（必修行） | New | `bench/lib/client.mjs`「isThinkingRequest(providerEntry ?? null, spec)」；范围外同形 `thincoder-server/src/agent/chat-compact.mjs`「specs.isThinkingRequest(provider, spec)」· `scripts/prompt-behavior-eval.mjs`；单源 `think-off.mjs`「export function isThinkingRequest(modelParams, spec)」；`model-specs.mjs` 仍写「`thinkingMode` 由 `isThinkingRequest(provider, spec)` 算出」 |
| 3 | 🟡（必修行） | New | 新键落点 `config-defaults.mjs`「modelParams: {}」；撤输入项见 `thincoder-cli/src/tui/provider-admin.mjs`「本面也不再把它们写进条目」；`thincoder-cli/src` grep `temperature` 仅两处注释 · `thincoder-vscode`/`thincoder-desktop` grep `modelParams` 零命中 ⇒ 三端无写面 |
| 4 | 🟡 | New | `grep modelParams docs/` 零命中（§2 机读清单声明 PROVIDER ∥ MODEL-SPECS ∥ CONFIG ∥ AGENT-LOOP ∥ requirements·PROVIDER 五档「设置层」同笔收正）；`docs/core/design/AGENT-LOOP.md` 仍写「按最终 `agent.provider.reasoningEffort` 决定补键门」 |
| 5 | 🔵 | New | `docs/batches/2026-12-03-retire-provider-model-params.test.mjs` glob 零命中；§5 记「本批从未创建」 |
| 6 | 🔵 | New | `thincoder-cli/src/tui/provider-admin.mjs`「内存镜像就地改（同 `setModelContextFlow` 的浅拷贝约束）」；`model-picker.mjs` JSDoc 仍列 `setModelContextFlow` |
| 7 | 🔵 | New | §2 机读清单（受影响文件）缺 `thincoder-core/agent/chat-call.mjs` ∥ `agent.mjs` ∥ `config-helpers.mjs` ∥ VSC/desktop/server/夹具各档，§5 已记这些档被改 |

计数：🔴 1 · 🟡 3（2 条标必修行）· 🔵 3 — 共 7 条。

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | 服务端模型出口丢档：`thincoder-server/src/agent/chat.mjs` `buildChatExit` 逐字「chat(provider, { messages, tools, onToken, signal, settings })」（无 `modelParams`）· 同档 `chatProviderOf` 逐字「...(reasoningEffort === null ? {} : { reasoningEffort })」（档位只挂描述子）· `runChatTurn` 逐字「reasoning: chat.reasoning ?? null,」· 核 `provider/core.mjs` `chatImpl` 逐字「if (modelParams?.reasoningEffort && !isRouter && provider.format !== "anthropic" && provider.format !== "google") {」⇒ 档位不再进线上请求体；`grep modelParams` ∥ `grep reasoning_effort` 于 `thincoder-server/src` 零命中（#24 未修；本批改过 chat.mjs 只加了 settings 参）|
| 2 | 🟡（必修行） | New | `isThinkingRequest` 第一参换义后未扫净：`bench/lib/client.mjs` `runCase` 逐字「isThinkingRequest(providerEntry ?? null, spec)」（bench 参数住 `bench/lib/params.mjs` `buildProviderEntry` 的「_benchModelParams: params」，`bench/lib/client.mjs` `benchCallParams` 逐字「...(provider?._benchModelParams ? { modelParams: provider._benchModelParams } : {})」⇒ 该调用读的源恒无两键、恒判 thinking）· `scripts/prompt-behavior-eval.mjs` 逐字「isThinkingRequest(provider, spec)」且同档 `chat(provider, { messages, tools, logCtx: …, settings })` 无 `modelParams`· `thincoder-core/model-specs.mjs` 逐字「thinkingMode is required — 传 isThinkingRequest(provider, spec) 的结果」（旧参名）|
| 3 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §5.4 仍写退役键源，与新建的 `docs/core/design/CONFIG.md` §5.8「它住设置层顶层（`config.modelParams`），不住渠道条目」相左：AGENT-LOOP.md 逐字「- `agent/turn-loop.mjs`：`agent.provider` 与 `specForModel(agent.provider.model)`。」·「isThinkingRequest(agent.provider ?? null, spec)」·「按最终 `agent.provider.reasoningEffort` 决定补键门」·「`context.mjs` 按 `{ ...agent.provider, thinking: null }` 算思考模式」；同档引的「if (provider.thinking) body.thinking = …」在 `provider/core.mjs` 已不存在（现为 `modelParams?.thinking`）。`grep modelParams docs/` 命中只有 CONFIG.md ∥ PROVIDER.md |
| 4 | 🔵 | New | #6 残留一处死引用：`thincoder-cli/src/tui/model-picker.mjs` 头注逐字「createModelPicker(ctx) → { openModelPicker, selectModel, setProviderKey, setModelContextFlow, setProviderProxyFlow, pickModelForSlot }」，而该档实际 return「{ openModelPicker, selectModel, setProviderKey: admin.setProviderKey, setProviderProxyFlow: admin.setProviderProxyFlow, setProviderGroundingFlow: admin.setProviderGroundingFlow, pickModelForSlot }」——`setModelContextFlow` 已删、`setProviderGroundingFlow` 漏列（provider-admin.mjs 的两处为自标退役注，不算死引用）|
| 5 | 🔵 | New | §2.10 机读清单两处指针不准：行「thincoder-core/agent/setup.mjs」的处置写 `hydrateRun`，而 `hydrateRun` 住 `thincoder-vscode/src/agent/setup.mjs`（核 `agent/setup.mjs` 导出 `prepareRun`；`grep hydrateRun` 于 `thincoder-core` 只命中注释）· 同表列 `docs/core/design/AGENT-LOOP.md` 为已改档，而该档无 `modelParams` 命中（同 #3）|
| 6 | 🔵 | New | #1 残留注释：`thincoder-vscode/src/extension/panel-turn-stages.mjs` `resolveTurnStage` 内逐字「// Reasoning selector → provider fields.」直接压在 `const turnModelParams = reasoning ? resolveReasoningMode(reasoning, p.model, specForModel) : null` 之上，而下方注释已写「不再并进 provider 克隆」|

计数：🔴 1 · 🟡 2（1 条标必修行）· 🔵 3 — 共 6 条。

已核通过项：#1 VSC 选择器接回线上（`resolveReasoningMode` → `resolveTurnStage` 回传 `modelParams` → `panel-chat.mjs` `runTurnLoop(..., modelParams: turnModelParams)` → `panel-turn-loop.mjs` `hydrateCtx` → `thincoder-vscode/src/agent/setup.mjs` `hydrateRun` 逐字「if (modelParams) agent.modelParams = { ...(agent.modelParams ?? {}), ...modelParams }」→ 核 `agent/chat-call.mjs` 逐字「modelParams: agent.modelParams」→ `chatImpl`）；#3 temperature 写入面（`cmd-think.mjs` `sub === "temp"` 经 `config-helpers.mjs` `syncModelParam` 写 `raw.modelParams[field]`；`config-defaults.mjs` 「modelParams: {}」；三端源码无 provider 条目温度写面）；#7 §2.10 机读清单已落（含 chat-call.mjs ∥ agent.mjs 等缺档；仅 #5 的两处指针不准）。批内单测档在盘且调用形与 `window-policy.mjs`（`contextCapTokens(provider, settings)` ∥ `requestBudget(provider, spec, reserveOverride, settings)`）∥ `model-context.mjs`（`manualContextK(provider, settings)`）∥ `model-specs.mjs`（`providerSpec(provider, settings)`）一致——本轮未执行（无执行工具），标 unverified。

VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `thincoder-server/src/agent/chat.mjs` `chatProviderOf` 出「modelParams: reasoningEffort === null ? null : { reasoningEffort }」· `buildChatExit` 逐字「chat(provider, { messages, tools, onToken, signal, settings, modelParams })」+「exit.modelParams = modelParams」· `runChatTurn` 逐字「modelParams: modelExit.modelParams ?? null,」；该值的唯一消费点 `provider/core.mjs` 逐字「if (modelParams?.reasoningEffort && !isRouter && provider.format !== "anthropic" && provider.format !== "google") {」⇒ 档位已回到线上请求体，描述子上无残键 |
| 2 | 🟡 | Fixed | `bench/lib/client.mjs` 逐字「isThinkingRequest(providerEntry?._benchModelParams ?? null, spec)」· `scripts/prompt-behavior-eval.mjs` 逐字「assistantEchoMessage(reply, spec, isThinkingRequest(modelParams, spec))」+「traces: false }, settings, modelParams })」· `thincoder-core/model-specs.mjs` 两处守卫串逐字「thinkingMode is required — 传 isThinkingRequest(modelParams, spec) 的结果」 |
| 3 | 🟡 | Fixed | `docs/core/design/AGENT-LOOP.md` §5.4 四条句已改面：「agent/turn-loop.mjs：agent.modelParams ?? null 与 specForModel(agent.provider.model)。」·「isThinkingRequest(agent.modelParams ?? null, spec)」·「都按最终 agent.modelParams.reasoningEffort 决定补键门」·「都按该次请求的模型语义参数面克隆后置 thinking: null 算」 |
| 4 | 🔵 | Fixed | `thincoder-cli/src/tui/model-picker.mjs` 头注与 return 同集：`createModelPicker(ctx)` 回 `openModelPicker` ∥ `selectModel` ∥ `setProviderKey` ∥ `setProviderGroundingFlow` ∥ `setProviderProxyFlow` ∥ `pickModelForSlot`（死引用 `setModelContextFlow` 已无） |
| 5 | 🔵 | Fixed | §2.10 机读清单 vscode/setup.mjs 行逐字「核的 `thincoder-core/agent/setup.mjs` 导出的是 `prepareRun`，本批未动」；同表列的 AGENT-LOOP.md 现已带 `modelParams`（第 3 行证据） |
| 6 | 🔵 | Fixed | `thincoder-vscode/src/extension/panel-turn-stages.mjs` 逐字「// Reasoning selector → per-call modelParams (settings layer).」——旧句「→ provider fields」已撤 |
| 7 | 🟡 | New | `docs/core/design/AGENT-LOOP.md` §5.4 判定次序第三支逐字「`thinking === null` 且 `thinkOffPath(spec)` 为真 ⇒ `false`。」，而 `thincoder-core/think-off.mjs` 同一支逐字「if (modelParams?.thinking === null && spec?.thinkApi === "effort" && thinkOffPath(spec)) return false」——少一道 `thinkApi === "effort"` 门（type 族 `thinking:null` 按文档判 false、按实现落「其余 ⇒ true」），而该档自述判据本体就是 §5.4。非必修行 |
| 8 | 🟡 | New | `bench/lib/params.mjs` 逐字「const fromBench = entry?._benchModelParams?.reasoningEffort ?? null」，三个生产调用点传的都是**参测清单条目**：`bench/lib/pipeline.mjs` 逐字「const effort = effortFace(entry, user)」（同档「reasoningEffort: entry.reasoningEffort ?? null,」才是实发键）· `bench/probe/driver.mjs` 逐字「return { providerEntry, effort: effortFace(entry, user) }`；而 `bench/lib/roster.mjs` 逐字「条目 = { label, provider, model, dims?, skipDims?, note?, temperature?, reasoningEffort? }」⇒ `from: "models.json"` 支不可达、登记面与实际送出的档位分叉；`bench/check/preflight.check.mjs` 却断言 `effortFace({ model: "deepseek-flash", _benchModelParams: { reasoningEffort: "high" } }, null)` ⇒ 该检查验的形状无生产调用者。不在本轮六条内，非必修行 |

计数：原六条 = 🔴 1（已修）· 🟡 2（已修）· 🔵 3（已修）；新出 🟡 2（均非必修行）。共 8 条。
未执行项（无执行工具）：两条批内单测档与 doc_check 之外的运行读数未由本轮跑出——批内单测的通过读数标 unverified。

VERDICT: pass

### 轮次 4（主 agent）

### 2026-12-03 三轮独立评审结论（主 agent 代记）

| # | 轮 | 严重度 | 结论 | 证据（指针，不用行号） |
|---|---|---|---|---|
| 1 | 一 | 中 | 已修 | `CONFIG.md` §5.8 新立；`PROVIDER.md` 补指向——权威档此前零命中 `modelParams` |
| 2 | 一 | 中 | 已修 | `cmd-think.mjs` 新增 `temp` 子命令，值域取规格 `tempRange`，写径 `syncModelParam("temperature")` |
| 3 | 一 | 低 | 已修 | `provider-admin.mjs` 三处死引用改为自足表述 |
| 4 | 一 | 低 | 已修 | §2.10 机读清单落地（本表所属批次档该节） |
| 5 | 一 | 低 | **判为评审自伤** | 批内单测在盘上；两次实测 8/8 ∥ 9/9——评审 glob 排除了过程档 |
| 6 | 一 | 高 | 已修（🔴） | VSC 链逐环接通：`reasoning-mode` → `panel-turn-stages` → `panel-chat` → `panel-turn-loop` → `agent/setup.mjs` 的 `hydrateRun` |
| 7 | 一 | 中 | 已修 | `isThinkingRequest` 首参在整个调用面换为模型语义参数对象 |
| 8 | 二 | 高 | 已修（🔴） | 服务端档位改随 `modelParams` 下发；红线：摘掉即 2 例红（红在 `opts.modelParams === undefined`），逐字还原 31/31 绿 |
| 9 | 二 | 中 | 已修 | `bench/lib/client.mjs` 判据改 `_benchModelParams`；`scripts/prompt-behavior-eval.mjs` 补下发；`model-specs.mjs` 错误串改口 |
| 10 | 二 | 中 | 已修 | `AGENT-LOOP.md` §5.4 按设置层改写（含引文与调用点） |
| 11 | 二 | 低 | 已修 | `model-picker.mjs` 头注按实际键集改口 |
| 12 | 二 | 低 | 已修 | §2.10 两处指针核正（`hydrateRun` 住 `thincoder-vscode/src/agent/setup.mjs`） |
| 13 | 二 | 低 | 已修 | `panel-turn-stages.mjs` 矛盾注释改现行语义 |
| 14 | 三 | 中 | 已修 | §5.4 第三支补齐 `spec.thinkApi === "effort"` 那道门（原来与实现不同义） |
| 15 | 三 | 中 | 已修 | `effortFace` 改读参测清单条目平键（与三个生产调用点同形状）；`from:"models.json"` 支改前不可达、改后可达 |
| 16 | 三 | — | 复核通过 | 前两条修复主张经核验成立 |

**计数**：三轮共 16 条独立结论行（另 5 条为复核重复）；**已修 14** · **判为评审自伤 1** · **未修 0**。

**两条挂账（不进通过栏）**：

- `desktop` 端「无模型语义控件」**只由 grep 得**，行为未核。
- 服务端侧只证到「档位面 → `opts.modelParams`」；「`opts.modelParams` → 传输层请求体」由批内单测的 HTTP stub 另证——**两段之间没有单条端到端链**。

VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 实施记录 · coder 子代理 · 2026-12-03（笔1 ∥ 笔2 ∥ 笔3）

**范围**：批次档 §2 的笔1/2/3（`temperature` ∥ `thinking` ∥ `reasoningEffort` 从 provider 条目撤到设置层 + 每调用参数）。**追加裁定（`modelContext` ∥ `contextCaps` 撤走）未做** —— 见下方「未做与上抛」。

**笔1 · 核心（白名单 + 取值改源）**
- `provider/core.mjs`：`createProvider` 白名单删三键；`chatImpl` 解构加 `modelParams`；anthropic ∥ google ∥ responses 三个分发点各加 `modelParams`；续写子调用加 `modelParams`；openai 体三处取值改源（`modelParams?.temperature` / `modelParams?.thinking` / `modelParams?.reasoningEffort`）+ 显式 off 标记支两处 + `resolveEnableThinking(provider, spec, modelParams)`。
- `provider/anthropic.mjs` ∥ `google.mjs` ∥ `responses.mjs` ∥ `responses-request.mjs`：解构 `modelParams`；取值改源；`responses.mjs` 三处 `buildBody(...)` 均传 `modelParams`（含两条链重置全量重发支——否则重发会掉 temperature/reasoning，与今日 provider 取值行为不一致）。
- 钳制位置不动：`spec.tempRange` 钳制与 `reasoningEffortEnum` 抛错仍在发送点，只换判的对象。

**笔2 · 设置层 + 写入面**
- `config-defaults.mjs`：立顶层 `modelParams: {}`（缺省 `thinking` 必须是 `undefined` 而非 `null`——`null` 是 NF1 显式 off 标记）。
- `config.mjs`：`merged.modelParams` 归一（`DEFAULTS` ∪ 用户对象，非对象形不展开）；`resolveEnableThinking` 第三参 `modelParams` 并改读源。
- `config-presets.mjs`：10 个预置的 `thinking` ∥ `reasoningEffort` 值全删。
- `config-helpers.mjs`：新增 `syncModelParam(field, value)`（磁盘 fresh raw 单字段补丁 + 内存 `agent.modelParams` 镜像）；`index.mjs` 装配处转口。
- `cmd-think.mjs`：`syncProviderField(agent.activeProvider, …)` → `syncModelParam(…)`（4 处 thinking + 6 处 reasoningEffort）；读面 `cur` 由 `agent.provider` 改为 `agent.modelParams`（`handleThinkCommand` 另留 `cur = agent.provider` 只为 `cur.model` 供 spec）。
- `cmd-advisor.mjs`：默认面回退由 `providerForDefaults.thinking/reasoningEffort` 改为 `agent.modelParams.*`（`cfg` 本就在 `config.advisor` 设置层）。
- `render-frame.mjs`：状态行 think 徽标改读 `agent.modelParams`。
- `acp/handlers-session.mjs`：`sessionConfigOptions` 读 `agent.modelParams`；`case "thinking"` 改写 `agent.modelParams`。
- `provider-admin.mjs` ∥ `wizard.mjs` ∥ `cli/setup-wizard.mjs`：撤掉 `thinking` ∥ `reasoningEffort` 输入/随行键（预设已无此值）。

**笔3 · 克隆改传参 + 钳制面改源**
- `auto-think.mjs`：分类调用克隆不再带三键，改 `opts.modelParams`；钳制落点 `agent.provider.reasoningEffort` → `agent.modelParams.reasoningEffort`。
- `context.mjs`：压缩下行 `chat({ ...agent.provider, thinking: null }, …)` → 克隆只改 provider、off 标记经 `modelParams`；`isThinkingRequest` 判据同样改源。
- `explore-distill.mjs`：蒸馏 `distillerProvider` 克隆 → `distillerModelParams` 单对象（同时供 `isThinkingRequest` 与 `opts.modelParams`）。
- `advisor/run.mjs`：`resolveAdvisorProvider` 不再往克隆写三键；新增 `resolveAdvisorModelParams(agent)`；`runAdvisorReview` 经 `seams.modelParams` 透传。`advisor/loop.mjs`：`chatCall` 接 `seams.modelParams`，echo 判据同源。
- `agent/planning-step.mjs`：`resolvePlanningProvider` 不再写 `resolved.reasoningEffort`；新增 `resolvePlanningModelParams`；`chatFn` 接 `modelParams`。
- 三处钳制面：`spawn-child.mjs` 的 `clampEffort(modelParams, model, effort)` 第一参由 provider 改为模型语义参数对象；`consult.mjs` ∥ `subagent-actions.mjs` 传克隆并按池覆盖赋给子 agent 的 `modelParams`（`escalate-async.mjs` 同步接 `modelParams`）。

**必要接线（§2 机读清单未列，为让设计做到「写进去有人读」而必须补）**
`agent.mjs`（`createAgent` 落会话视图 `modelParams: config.modelParams`）· `agent/chat-call.mjs`（主回合 `sendOpts.modelParams = agent.modelParams`）· `agent/turn-loop.mjs`（2 处）∥ `agent/completion.mjs` ∥ `context-push.mjs`（echo 判据改源）· `agent/goal-judge.mjs` · `session-lifecycle.mjs`（槽 effort 恢复写设置层）· `lib/think-off.mjs`（`isThinkingRequest` 第一参改名 `modelParams`）· `agent-tools/escalate-async.mjs`。

**验证**：34 个改过 `.mjs` 逐个 `node --check` → **34/34 OK**。`node --test` 定向：`context-window-derivation` 3/3 pass · `anthropic-tool-roundtrip` 3/3 pass · `deepseek-echo-full-history` 4/4 pass。两条硬 grep（`thincoder-core/` ∥ `thincoder-cli/`，`provider.(temperature|thinking|reasoningEffort)` 及可选链形）→ **零命中**。

**夹具前提**：本笔未改任何 `test/` 档（未跑的四档前提未变；跑过的三档零改前提即绿）。

**未做与上抛**：① 追加裁定「`modelContext` ∥ `contextCaps` 同样撤走」**未做** —— 该改动要求改 `providerSpec` ∥ `effectiveWindow` ∥ `requestBudget` ∥ `policyBudget` ∥ `contextCapTokens` ∥ `providerWorkMode` 的取源，其调用点跨 thincoder-core ∥ thincoder-cli ∥ desktop ∥ vscode ∥ server ∥ scripts ∥ test，超出「只改 thincoder-core/ 与 thincoder-cli/」授权面，且新键形与「部署声明如何脱离渠道关联」是设计决定。② 批次档 §2 的「`generate-title.mjs` 两处克隆改传参」与「`cmd-config-menus.mjs` 写入改向」经整档核对**不存在**（前者只往请求体注入 off 形、不读 provider 三键；后者只写 `config.agent.consultModels`）——零改，见报告。③ `bench/` ∥ `docs/` ∥ `test/` 未碰。

### 实施记录 · coder 子代理 · 2026-12-03（追加裁定笔 · `modelContext` ∥ `contextCaps` 撤走）

**范围**：上抛 ① 的追加裁定（设置层收口 `modelContext` ∥ `contextCaps`，provider 条目与一次性克隆上撤走）。授权面 = 全端。**本笔做到「核内收口 + 调用链贯通」，未做完三个按渠道编辑界面与测试夹具 —— 见「未做与上抛」。**

**设计取形（我定，父侧键形约束内）**：不再把设置挂到 provider 形状的对象上（父侧禁令），改**尾参 `settings` 显式传**：`settings` = 整份 config（读 `config.modelContext` ∥ `config.agent.contextCaps`）。所有窗口 ∥ 预算 ∥ 压缩线 ∥ 尾部读数取此参；缺参 = 无覆盖（回落 `DEFAULTS` 与模型静态表），因此**未改的调用点不会崩，只是丢了覆盖**（这是本次未收口面仍可运行的原因，也是它的风险）。

**已改（28 档源码 + 1 档注释）**
- 核 · 解析链：`model-context.mjs`（`manualContextK(provider, settings)` 读 `settings.modelContext`）；`model-specs.mjs`（`providerSpecResolution(provider, settings)` ∥ `providerSpec(provider, settings)`）。
- 核 · 策略面：`window-policy.mjs`（`contextCapTokens(provider, settings)` ∥ `effectiveWindow(provider, settings)` ∥ `budgetOf(..., settings)` ∥ `requestBudget(provider, spec, reserveOverride, settings)` ∥ `policyBudget(..., settings)` ∥ `resolveCompactThreshold(explicit, modelOrProvider, settings)`）。
- 核 · 读数面：`token-window.mjs`（`keepTailSize` ∥ `tailBudgetTokens` ∥ `historyReading` ∥ `historyPercent` ∥ `collectStaleToolOutputs` 加尾参；`contextUsage` ∥ `contextReading` 有 agent，内部取 `agent.config`）。
- 核 · 装载：`config.mjs` 删 `provider.contextCaps = resolveContextCaps(config)` 派生；`provider.modelContext` 归一/告警/剥键整段删除（只停读 + 不剥键 + 不告警，照 `providers[].maxTokens` 先例）；新增顶层 `merged.modelContext = normalizeModelContext(config.modelContext)`（**归一/告警挪到新键**——父侧二选一，我选这条并把理由写在报告）；`thresholdScope` 去掉 `contextCaps` 并改传 `merged`。`config-defaults.mjs` 立顶层 `modelContext: {}`。
- 核 · transport：`provider/core.mjs`（`createProvider` 删 `contextCaps` 白名单拷贝；`chatImpl` 解构 `settings`；三处分发 + 续写子调用透传 `settings`；`providerSpec` ∥ `requestBudget` 收参）；`anthropic.mjs` ∥ `google.mjs` ∥ `responses.mjs` ∥ `responses-request.mjs` 解构并透传 `settings`（`opts.settings`）。
- 核 · 调用点：`context.mjs`（`policyBudget` ∥ `keepTailSize` ∥ `tailBudgetTokens` ∥ 压缩下行 `chat(..., { settings: agent.config })`）· `context-degrade.mjs` · `agent/run-stages.mjs`（2 处）· `agent/setup.mjs` · `agent/chat-call.mjs`（`sendOpts.settings`）· `agent/goal-judge.mjs` · `agent-tools/context.mjs`（2 处）· `agent-tools/settings.mjs`（`provider.contextCaps` 注释改写）· `advisor/compaction.mjs`（`advisorContextBudget(provider, settings)`）· `advisor/loop.mjs`（3 处）· `advisor/project-context.mjs` · `session-lifecycle.mjs`（打开态读数带 `{ agent: { contextCaps: caps } }`）· `auto-think.mjs` · `explore-distill.mjs`。
- CLI：`render-loop.mjs` · `render-frame.mjs` · `cmd-config.mjs`（2 处）· `model-picker.mjs`（`modelEchoText({... settings})` + 2 处 `providerSpec`/`policyBudget`）· `acp/bridge.mjs` · `acp/handlers-session.mjs` · `cmd-mcp.mjs`（chat 带 settings）。
- CLI · 按渠道编辑界面撤单项（**CLI 一端的 modelContext 输入项已撤**）：`provider-admin.mjs` 删 `setModelContextFlow` ∥ `pickContextModel` ∥ `matchingContextKeys` ∥ `declaredContextOf` ∥ `declaredContextText` ∥ `applyModelContext` ∥ `diskDeclaredKeys` + 相应 import/export；`model-picker.mjs` 删渠道菜单项 `Set context window (K)…`（`action:"model-context"`）与其分支/出口；`provider-entries.mjs` 删 `ctxText` 参（必填校验 + 行面 ` (ctx …)`）。

**验证**
- `node --check`：**34 档 / 34 OK**（我改过的每一档）。
- 5 档定向 `node --test`（本批未改夹具，故读数 = 现状真值）：`context-caps-config` **3/3 pass**；`context-window-derivation` ∥ `context-overflow-guard` ∥ `anthropic-tool-roundtrip` ∥ `context-percent-calibrated` 合跑 **17 例 · 9 pass · 8 fail**。8 条失败全部是**夹具把 `modelContext` 内嵌在 provider 字面量里**（`{ model, modelContext: {...} }`）而断言又只传 provider：`CLI 1-1/1-2/1-3`（`夹具前提：固定开销估算 121441 应越过压缩线 170393` 等）· `CLI 11-3` · `CLI 11-5`（`夹具前提：窗口读数 1000000`）· `CLI 16-2` · `CLI 68` · `CLI 68B`（`normal 档缺键 ⇒ 缺省 1024K`）。批内单测 `docs/batches/2026-12-03-retire-provider-model-params.test.mjs` **不在盘**（本批从未创建）→ 无可跑。
- 硬禁词 grep（`thincoder-core/` ∥ `thincoder-cli/` 面，`provider?.modelContext` ∥ `provider?.contextCaps` 及命名形）：**零命中**（唯一命中 `provider.contextCaps` 的 `agent-tools/settings.mjs:390` 是注释，已改写）。
- 全端（含 desktop ∥ vscode）：`provider.modelContext` **仍有命中** —— 见下方未做项。

**未做与上抛**
1. **VSC ∥ desktop 的按渠道 modelContext 读面与输入项未撤**（`thincoder-vscode/src/extension/provider-context.mjs` 的 `providerContextFields`/`saveProviderModelContext` 读 `entry.modelContext`；`thincoder-vscode/webview/settings-provider-dialog.js` + `settings-providers.js` 的编辑弹窗与行面回显；`thincoder-desktop/src/main/providers.mjs` 的 `rawModelContextOf`/`modelContextTextOf`/`setProviderModelContext` + `renderer/` 三档）。⇒ **硬判据 ① 全端零命中未达成**。
2. **剩余调用点未传 `settings`**：`thincoder-vscode/src/specs.mjs`（`ctxUsageForHistory`）· `extension/settings-panel-write.mjs` · `extension/provider-context.mjs` · `thincoder-desktop/src/main/providers.mjs` · `src/main/settings.mjs` · `thincoder-server/src/agent/chat.mjs` · `src/agent/chat-compact.mjs` · `scripts/prompt-behavior-eval.mjs` · `thincoder-cli/src/distill.mjs` + 其两处调用（`cli/distill-command.mjs` 有 `config`、`tui/distill-cmd.mjs` 有 `agent`）。这些点**不崩**，但 tiny/engineering 档下按未封顶窗口算（行为偏差）。
3. **5 档测试夹具未改**：按父侧「test/** 只许改夹具前提行、不许改业务断言」，此处 **冲突**：8 条失败要求把断言调用形（`policyBudget(agent.provider)` 等）加 `settings` 参，或把 `modelContext` 前提行搬到 `config.modelContext`。绕过「改业务断言」禁令我就不动它们 —— 待裁。
4. **`provider.contextCaps` 的旧读点只剩注释**（已改）；`bench/**` 未碰（`bench/lib/client.mjs` 的 `chat(provider, opts)` 走缺省，bench 不配 caps/modelContext，行为零变）。
5. **`providers[].modelContext` 的现存盘面值现在被核静默忽略**（只停读）——VSC/desktop 仍在写它。这是**未收口面的用户可见回归**，必须先做未做项 1 再放行。

### 实施记录（coder · 收干净 modelContext ∥ contextCaps 撤除）

#### 交付摘要
把 `modelContext`（模型窗口声明）从 provider 条目彻底撤到设置层顶层 `config.modelContext`：VSC ∥ desktop 的读面与输入项撤除；缺 `settings` 的调用点补齐；5 档测试夹具前提搬到新落点、调用形随签名走（业务断言逐字未动）。

#### 逐文件（改什么 → 几处）
| 文件 | 改什么 → 处数 |
|---|---|
| `thincoder-vscode/src/extension/provider-context.mjs` | 整档删除（读面+写面宿主）→ 1 |
| `thincoder-vscode/src/extension/settings.mjs` | 去 `providerContextFields` import / `providerStatus` 的 spread / `saveProviderModelContext` re-export → 3 |
| `thincoder-vscode/src/extension/panel-messages-settings.mjs` | 去 `handleSaveProviderModelContext` 整块 + import 两名 → 3 |
| `thincoder-vscode/src/extension/panel-messages.mjs` | 去 dispatch import 名 + `case "saveProviderModelContext"` → 2 |
| `thincoder-vscode/webview/settings-providers.js` | 去 `contextDeclaredText` / `onProviderContextSaved` / `_openProviderContextDialog` / `ctx-btn` 钮 / `prov-context` 副行 / import → 6 |
| `thincoder-vscode/webview/settings-provider-dialog.js` | 去上下文弹窗整段（280–499）+ 三/四个 import 名 → 3 |
| `thincoder-vscode/webview/chat-messages.js` | 去 `providerContextSaved` case + import → 2 |
| `thincoder-vscode/locales/{en,zh}.json` | 删 8 键（`settings.providers.context*`）→ 1×2 |
| `thincoder-vscode/src/specs.mjs` | `ctxUsageForHistory` / `ctxPercentForHistory` 加 `settings` 参 + doc → 3 |
| `thincoder-vscode/src/extension/panel-callbacks.mjs` | `ctxUsageForHistory(..., panel._agent?.config)` → 1 |
| `thincoder-vscode/src/extension/settings-panel-write.mjs` | `resolveCompactThreshold(value, cfg.provider, cfg)` → 1 |
| `thincoder-desktop/src/main/providers.mjs` | 去 `rawModelContextOf`/`modelContextTextOf`/`matchingContextKeys`/`providerSetModelContext` + 行三键 + import → 6 |
| `thincoder-desktop/src/main/ipc-relays.mjs` | 去 `providerSetModelContextChannel` + import + 计数 → 3 |
| `thincoder-desktop/src/main/ipc-registry.mjs` | 去通道名 + import + 计数 → 4 |
| `thincoder-desktop/src/preload/preload.cjs` | 白名单去 `provider:setModelContext` + 计数 → 4 |
| `thincoder-desktop/src/main/settings.mjs` | `resolveCompactThreshold(..., config.provider, config)` → 1 |
| `thincoder-desktop/renderer/mount-settings-reads.mjs` | 去 `providerRowOf` 三键投影 → 2 |
| `thincoder-desktop/renderer/mount-settings-segments-providers.mjs` | 去上下文三出口 + 辅助函数 + `openModal`/`closeModal` 注入 + import → 7 |
| `thincoder-desktop/renderer/views/settings-sections-providers.mjs` | 去 `declaredEntries`/`contextFaceNode`/`contextButton`/`providerContextBody` + 行接线 → 5 |
| `thincoder-desktop/renderer/views/settings-sections.mjs` | 去 re-export → 1 |
| `thincoder-desktop/renderer/views/settings.mjs` | 去 `PROVIDER_CONTEXT_MODAL_GROUP` + 弹窗支 + `context` 切片 + 四处 isContext 分支 → 6 |
| `thincoder-desktop/renderer/mount-settings.mjs` | 去 SCOPES 项 + import + 条件 → 3 |
| `thincoder-desktop/renderer/mount-settings-exits.mjs` | 去 `openModal`/`closeModal` 注入 + 计数 → 2 |
| `thincoder-desktop/renderer/i18n-settings.mjs` | 删 7 键 ×2 语 + 表头计数 → 5 |
| `thincoder-server/src/agent/chat.mjs` | `buildChatExit` 增 `settings` 参 + `chat(..., settings)` + `compactTurnHistory({..., settings})` + 调用点注入 → 4 |
| `thincoder-server/src/agent/chat-compact.mjs` | `compactTurnHistory` 增 `settings` 参 + `resolveCompactThreshold(..., settings)` + doc → 3 |
| `thincoder-cli/src/distill.mjs` | opts.settings 透传 `chat(..., settings)` + doc → 2 |
| `thincoder-cli/src/cli/distill-command.mjs` | `extractCandidates(..., { settings: config })` → 1 |
| `thincoder-cli/src/tui/distill-cmd.mjs` | `extractCandidates(..., { settings: agent.config })` → 1 |
| `scripts/prompt-behavior-eval.mjs` | `resolveEvalProvider` 回 `{ provider, settings }` + `providerSpec(provider, settings)` + `chat(..., settings)` → 3 |
| `thincoder-core/session-lifecycle.mjs` | `sessionReading` 增 `modelContext` 参并透传 `historyPercent` + doc → 2（附带） |
| `thincoder-desktop/src/main/session-slots.mjs` | `openingSeed` 传 `modelContext: config.modelContext` → 1（附带） |
| `thincoder-core/window-policy.mjs` | 报错补救句 `providers[].modelContext` → `config.modelContext` → 1 |
| `thincoder-core/config-defaults.mjs` | 注释去旧键名 → 1 |
| `test/integration/*`（5 档 + desktop-work-mode + tiny-mode）+ `test/rtm/loop.md` | 夹具前提搬 `config.modelContext`、调用形补 `settings` → 见下 |

#### 关键行 改前逐字 ∥ 改后逐字（机械同形处归并）
- VSC `extension/settings.mjs`（`providerStatus` 行）：
  - 改前：`      ...providerContextFields(entry), // \`modelContext\`（K 原值，编辑面回填）+ \`modelContextText\`（核出词，展示面）+ \`context\`（核解析 token 值）`
  - 改后：整行删
- desktop `src/main/providers.mjs`（`providerList` 行）：
  - 改前：`        modelContext: rawModelContextOf(p),` ∥ `        modelContextText: modelContextTextOf(p),` ∥ `        context: providerSpec(p).context,`
  - 改后：三行删
- desktop `ipc-registry.mjs`（通道注册表）：
  - 改前：`  "provider:setModelContext": providerSetModelContextChannel,`
  - 改后：删
- VSC `locales/en.json` + `zh.json`（每文件 8 键）：
  - 改前：`  "settings.providers.context": "Context…",` … `  "settings.providers.contextNotDeclared": "Not declared",`
  - 改后：8 键删
- desktop `renderer/i18n-settings.mjs`（每语 7 键，共 14）：
  - 改前：`    "settings.providers.context": "上下文…",` … `    "settings.providers.contextNotDeclared": "未声明",`
  - 改后：7 键 ×2 语删
- 调用点补 `settings`（机械同形，覆盖 `desktop/src/main/settings.mjs` · `vscode/src/extension/settings-panel-write.mjs` · `vscode/src/extension/panel-callbacks.mjs` · `vscode/src/specs.mjs` · `scripts/prompt-behavior-eval.mjs` · `cli/src/distill.mjs` · `server/src/agent/{chat,chat-compact}.mjs`）：
  - 改前（例）：`resolveCompactThreshold(nonNegativeIntValue(value), config.provider)` ∥ `historyReading(history, provider, ratio)` ∥ `chat(provider, { messages, tools, onToken, signal })` ∥ `policy.resolveCompactThreshold(undefined, scoped).value`
  - 改后（例）：`resolveCompactThreshold(nonNegativeIntValue(value), config.provider, config)` ∥ `historyReading(history, provider, ratio, settings)` ∥ `chat(provider, { messages, tools, onToken, signal, settings })` ∥ `policy.resolveCompactThreshold(undefined, scoped, settings).value`

#### ① 硬禁词 grep 原文回执
- `provider\.modelContext|provider\?\.modelContext|provider\.contextCaps|provider\?\.contextCaps`（`paths` = core / cli/src / vscode/src / vscode/webview / desktop/src / desktop/renderer / server/src / scripts / test / bin，`includeProcessDocs=false`）⇒ **`(no matches)`**。
- `providers\[\]\.modelContext` 同域 ⇒ 余下命中**全在注释/CHANGELOG**（退役/新落点说明）：`thincoder-core/CHANGELOG.md:166`、`thincoder-core/config.mjs:148/339`、`thincoder-cli/src/tui/{model-picker,provider-admin,provider-entries}.mjs`、`thincoder-vscode/src/extension/settings.mjs:95`、`thincoder-desktop/src/main/providers.mjs:8`——**无一是读取源**。
- 已删符号残留 grep（`onProviderContext|providerContextBody|saveProviderModelContext|contextDeclaredText|provider:setModelContext|PROVIDER_CONTEXT_MODAL_GROUP|providerSetModelContext|rawModelContextOf`）⇒ 余下仅注释/CHANGELOG；VSC/desktop 的 webview/renderer/i18n **字符串面零命中**（`ctx-btn` ∥ `prov-context` ∥ `contextNotDeclared` 等消费者词面同为零）。

#### ③ 套件读数
- `node --test test/integration/{context-window-derivation,context-caps-config,context-overflow-guard,context-percent-calibrated,anthropic-tool-roundtrip}.test.mjs` ⇒ `ℹ tests 20 · ℹ pass 20 · ℹ fail 0`（五档全绿）。
- 回归（加 `desktop-work-mode` / `tiny-mode` / `session-machine-line-restore`）⇒ `ℹ tests 32 · ℹ pass 32 · ℹ fail 0`。
- `node --check`：39 个改动的 `.mjs`/`.js`/`.cjs` 全 OK；`locales/{en,zh}.json` `JSON.parse` OK；`test/rtm/loop.md` `doc_check gate` PASS。

#### 未做到 / 未核实
- 5 档测试的**夹具前提**已从 provider 字面量搬顶层 `config.modelContext`，`policyBudget`/`requestBudget`/`historyPercent`/`resolveCompactThreshold`/`chat`/`sessionReading` 调用形补 `settings`；**业务断言的文字与语义逐字未动**（区间只在 5 档 4 个测试文件的夹具行/调用形）。
- **附带修复（不在 #17 点名的 8 条内，但同属本撤除的连带缺口）**：① `thincoder-core/session-lifecycle.mjs` 的 `sessionReading` + `thincoder-desktop/src/main/session-slots.mjs` 的 `openingSeed` 未读 `modelContext` ⇒ desktop 打开态百分比在声明窗口下算错——已穿透；② `window-policy.mjs` 报错补救句仍指 `providers[].modelContext`——已改；③ `test/integration/desktop-work-mode.test.mjs`（斜径用例）与 `test/integration/tiny-mode.test.mjs`（CLI 50-6）因同一机制变红——已搬前提，现两档全绿。三项**未被父侧点名**，按「别在旁边留一个坏掉的」处理并声明。
- **server 的 settings 语义**：服务端配置面没有 `agent` 段与 `modelContext`，`deps.config ?? {}` 传入 ⇒ 核仍回落 `DEFAULTS` 档位上限表（与改前同值、行为零变）；补齐的是调用形，不是新策略（已写进 `chat-compact.mjs` doc）。
- `test/rtm/loop.md` 11-5 行的 `limit 262,144 / 压缩线 229,376` 是早于 2026-11-29 的旧数（与测试文件内注释 `163,840 / 131,072` 不符）——本批只把键位改成 `config.modelContext`，**未动旧数值**（改数属非本批语义）。
- **CHANGELOG / 包内 README** 中 `providers[].modelContext` 的历史条目未改（历史记录，不是当前状态）。
- **未跑**：全量 `npm test` / 全仓集成（按纪律只跑本改动相关）。**not integration-test verified — the parent-side closeout run is the only integration-test run.**

## §6 验证与收口（父代理）
