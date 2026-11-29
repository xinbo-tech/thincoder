# 2026-11-28 · context-window-mode-caps
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 会话裁决：三档各设上下文长度上限（K，config 菜单可配；tiny 默认 256、normal 与 engineering 默认 512）。计算上下文窗口时取 min(模型窗口, 上限) —— 模型模型窗口小于上限时用模型窗口，大于时用上限。。
> 台账 = #51（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = a952ab87eac2f676413aca357f9bdfe4a3d35fa3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**来源**：用户本会话裁决（逐字要点）：「我希望给不同模式下thincoder使用的上下文长度设个上限，放在config菜单里可配置，单位是K，tiny模式默认256K，normal和eng 512K，计算上下文窗口时，当模型上下文小于这个值时用模型上下文，大于这个值时用这个值。」

**落成的规则**：`agent.contextCaps.{tiny,normal,engineering}` 三个配置键，值 = 正整数 K。有效窗口 = `min(模型窗口, agent.contextCaps[会话档位] × 1024)`。模型窗口小于上限 ⇒ 用模型窗口；大于 ⇒ 用上限。

**这推翻了现行设计的一句**：`docs/core/design/CONTEXT-COMPACTION.md` §2.1 与 `docs/core/requirements/CONTEXT-COMPACTION.md` §2 现写着「档位不是入参，三档有效窗口同值」，用例 68 还以「tiny 档不封顶」为基准行。按指令优先级，用户本轮的话压过该裁定；本批按新裁决实施，并在同轮把设计档、需求档与用例改到当前真值。

**需求逐条对账**：① 三档各有上限、可经 `/config` 菜单改 → 本批 §2 第 3 步；② K 单位 → 输入/存储/展示三处同口径；③ tiny 默认 256、normal 与 engineering 默认 512 → `DEFAULTS.agent.contextCaps`；④ 取 min → `effectiveWindow` 与 `policyBudget`/`requestBudget` 的同一个封顶。

**库外**：B 类 —— 无外部面。本批不引入任何库外事实（上限 256/512 是用户给的缺省值，不是查来的规格）。

**不做（并说明理由）**：VSC 扩展面板与桌面设置页的这三键本轮未加控件 —— 核键与 `/config`（CLI 菜单）已可配，VSC/桌面写同一份 config.json 后下一 run 生效；这两端的控件留作后续批次，不在本批伪装成已交。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：三档上下文上限成为配置键，窗口派生面（压缩线、守卫、尾预算、状态行百分比、stats）全部取同一个封顶后的有效窗口；`/config` 菜单可改三键。

**落点与分拆**：

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `thincoder-core/config-defaults.mjs` | 只加数据键 `agent.contextCaps`（三个正整数），不拆 |
| `thincore-core/window-policy.mjs` | 新增 `resolveContextCaps` / `providerWorkMode` / `contextCapTokens` 三个纯函数，`effectiveWindow` 与 `budgetOf` 各加一次 `Math.min` 封顶；不拆 |
| `thincoder-core/config.mjs` | 新增 `bindProviderContextPolicy`（派生视图）与三键装载期归一/一次性告警；`loadConfig` 里两处调用，不拆 |
| `thincoder-core/agent.mjs` | `createAgent` 里绑一次派生视图（三行），不拆 |
| `thincoder-core/session-lifecycle.mjs` | `applySession` 的 provider 拷贝后绑一次，不拆 |
| `thincoder-cli/src/tui/cmd-config.mjs` | 主菜单一项 + 一个三档子菜单（改值走既有 `saveProxy`），不拆 |
| `thincoder-cli/src/tui/model-picker.mjs` | `selectModel` 换 provider 后绑一次，不拆 |
| `thincoder-core/agent-tools/context.mjs` | stats 的 Request budget 行带出 cap 与档位，不拆 |
| `test/integration/context-window-derivation.test.mjs` | 16-2① 与 68⑤ 的期望值按新裁决重写，并新增 68B（三键语义）；不拆 |
| `test/integration/tiny-mode.test.mjs` | 切档用例的三处读数按「封顶后窗口」重写；不拆 |
| `docs/core/requirements/CONTEXT-COMPACTION.md` | §2「有效窗口」一条改判 + §10 验收两条；不拆 |
| `docs/core/design/CONTEXT-COMPACTION.md` | §2.1/§2.3/§2.2 的「档位不是入参」逐条改判；不拆 |
| `docs/core/design/CONFIG.md` | 新增 §5.6 档位上下文上限（键面与判据落在 CONFIG 的键面主题下）；不拆 |

**微步（每步 1–3 档，改完当步验证）**：

1. 默认值与核解析：`config-defaults.mjs` 三键 + `window-policy.mjs` 的 `resolveContextCaps` / `contextCapTokens` / `effectiveWindow` / `budgetOf` 封顶。验：`node --check` 两档。
2. 装载与派生视图：`config.mjs` 三键归一 + `bindProviderContextPolicy` + `loadConfig` 绑定；`agent.mjs` 的 `createAgent`、`session-lifecycle.mjs` 的 `applySession`、`model-picker.mjs` 的 `selectModel` 各绑一次。验：新用例 `policyBudget(agent.provider)` 在 tiny 档读出 262,144。
3. `/config` 菜单：主菜单一项（三档现值一行）+ 子菜单改值。验：菜单项文案与写回读数。
4. stats 读面 + 用例同步（16-2 / 68 / 68B / tiny-mode）。验：`node --test` 三档。
5. 文档三层（需求 / 设计 / CONFIG.md）同步 + `doc_check mode=gate`。

**判据（可失败的那一侧）**：模型窗口 1024K、normal 档 ⇒ `policyBudget().window === 524_288`；tiny 档同 provider ⇒ `262_144`。改前两处都读 1_048_576 —— 这就是本批要它红的那两个读数。

## §3 设计评审（评审子代理）
**状态行**：评审通过（轮次 1 已落，VERDICT: changes-required（1 🔴 待修））



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | New | design/CONFIG.md §5.6「装载期归一：数字串归一为数字」对 window-policy.mjs `resolveContextCaps` 的 `positiveInt(raw?.[mode])` |
| 2 | 🟡 | New | window-policy.mjs `resolveContextCaps` 文档注「见 `warnIgnoredContextCaps`」（全仓无此符号） |
| 3 | 🟡 | New | test/rtm/loop.md CLI 68-1「128K 处 78,643（`limit` 78,644，预留被封在 52,428）」 |
| 4 | 🟡 | New | token-window.mjs `historyReading` 与 `collectStaleToolOutputs` 两处「`workMode` 是入参」；tiny-mode.test.mjs 50-6「切档只动提示词面与工具面，不动窗口」；context-window-derivation.test.mjs 头注「tiny 档窗口不封顶」 |
| 5 | 🔵 | New | window-policy.mjs `resolveContextCaps(agentConfig)` 读 `agentConfig?.agent?.contextCaps` |
| 6 | 🔵 | New | config.mjs 装载期校验 `positiveInt(Number(String(raw).trim()))` 与 cmd-config.mjs 同一处转换 |

VERDICT: changes-required
计数：🔴 1 · 🟡 3 · 🔵 2（🟡 #3 #4 未标 must-fix）#2 可选；🔴 #1 为批准前必修

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | config.mjs「agent.contextCaps」段 `const k = positiveIntValue(raw)` + `merged.agent.contextCaps = resolveContextCaps(config)`；window-policy.mjs `resolveContextCaps` 读 `positiveIntValue(raw?.[mode])`；68B ⑤ `contextCaps: { tiny: "128" }` 断言 131,072 |
| 2 | 🟡 | Fixed | window-policy.mjs `resolveContextCaps` 文档注改指「装载期循环（`config.mjs` 的 `agent.contextCaps` 段）」；`warnIgnoredContextCaps` 全仓已无 |
| 3 | 🟡 | Fixed | loop.md 68-1 通过列「128K 窗（131,072）处 96,000（绝对下限接管，limit 同值 96,000、预留封在 35,072）」（同一行异常列残数见 #7） |
| 4 | 🟡 | Fixed | token-window.mjs 头注「档位自 2026-11-28 起是入参…本档消费的四个窗口入口都只收 provider」；tiny-mode 50-6「切档改窗口与分母，工具面与项目规则块不动」；derivation 头注「三档各按上限封顶」 |
| 5 | 🔵 | Fixed | window-policy.mjs `export function resolveContextCaps(config)` + doc「收整份 config（读 `agent.contextCaps`），与 `bindProviderContextPolicy(provider, config)` 同形」 |
| 6 | 🔵 | Fixed | config.mjs 装载期 `positiveIntValue(raw)`；cmd-config.mjs contextCaps 写支 `const k = positiveIntValue(input)`（`positiveInt(Number(` 在本档已零命中） |
| 7 | 🟡 | New | loop.md 68-1 异常列「128K 处得 78,643 而非 96,000（绝对下限接管）」— 该行自己的红侧算式 `min(limit − 50,000, 六成窗口)` 在通过列 limit 96,000 下取 46,000，78,643 是被 min 丢弃的那支；28,644 本轮读数已不在 |
| 8 | 🔵 | New | design/CONFIG.md §5.6「0 与其余非法值清出内存免疫、回落该档缺省并告警一条」（「免疫」应为「内存镜像」）；同节 121 行仍写 `resolveContextCaps(agentConfig)`，与代码形参 `config` 分家 |
| 9 | 🔵 | New | config.mjs `providers[].context` 归一仍走 `Number(p.context)`：`"0x10"`→16、`"1e3"`→1000 收成合法 K（#6 同族残留，不在本批点名面，pre-existing） |

计数：🔴 0 未决 · 🟡 1 New（可选）· 🔵 2 New（可选）· 旧条目 6/6 已修（对当前档核过）。#7 #8 #9 均非 must-fix。

VERDICT: pass

## §4 用户批准（主 agent）

**本批裁决（用户，2026-11-28）**：「给不同模式下 thincoder 使用的上下文长度设个上限，放在 config 菜单里可配置，单位是 K，tiny 模式默认 256K，normal 和 eng 512K，计算上下文窗口时，当模型上下文小于这个值时用模型上下文，大于这个值时用这个值。」

**本批推翻的旧裁定（点名，不静默）**：`docs/core/design/CONTEXT-COMPACTION.md` §2.1 与同名需求档 §2 现写着「档位不是入参，三档同口径」，用例 68 的基准行与 50-6 都以它为准。本轮用户的话与它正面相反，按指令优先级以用户为准：旧句同轮改判（需求 §2 / §10、设计 §2.1 / §2.2 / §2.2.2 / §2.3 / §10），用例 68 ⑤ 与 50-6 重写为封顶后的读数。

**本批未做、并说清理由**：VSC 扩展面板与桌面设置页的这三键本轮无控件 —— 核键与 CLI `/config` 已可配，两端写同一份 config.json 下一 run 生效；控件留后续批，不在 §5 责任成已交。

**一个已知偏离（已入设计 §2.2.2）**：服务端 `chat-compact.mjs` 垫片不带 `agent` 段，压缩线按 provider 缺档位字段的回退（normal 档 512K）现算；客户端 tiny 会话按 256K 判。收扑需要服务端另派上限表，不在本批改面。

**一条可核实的事实**：`thincoder-server` 其余面（provider registry）不在本批消费 `policyBudget`，所以这条偏离只落 `chat-compact` 一处。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**落盘面（逐档）**

| 档 | 改了什么 |
|---|---|
| `thincoder-core/config-defaults.mjs` | 新增 `agent.contextCaps = { tiny: 256, normal: 512, engineering: 512 }`（纯数据 + 缺省理由注释） |
| `thincoder-core/window-policy.mjs` | 新增 `resolveContextCaps` / `providerWorkMode` / `contextCapTokens`；`effectiveWindow = min(模型窗口, 上限×1024)`；`budgetOf` 入口对传入窗口再封一次顶；预算对象增 `contextCap` / `contextCapMode` 两个读面字段 |
| `thincoder-core/config.mjs` | 三键装载期归一（数字串归一，0/非法值回缺省 + 每键一条告警）；新增导出 `bindProviderContextPolicy(provider, config)`；`loadConfig` 末尾对 `merged.provider` 绑一次 |
| `thincoder-core/agent.mjs` | `createAgent` 入口绑一次派生视图 |
| `thincoder-core/session-lifecycle.mjs` | `applySession` 里 `agent.provider = { ...slotProvider }` 之后重绑 |
| `thincoder-core/provider/core.mjs` | `createProvider` 白名单拷贝保留 `mode` 与 `contextCaps` 两个派生键 |
| `thincoder-core/agent-tools/context.mjs` | stats 的 Request budget 行增 `· context cap <K>K (<档>)` |
| `thincoder-cli/src/tui/cmd-config.mjs` | 主菜单项 `agent.contextCaps`（三档现值一行）+ 三档子菜单（picker → 正整数 K → `saveProxy`）；view 面一行同串 |
| `thincoder-cli/src/tui/model-picker.mjs` | `selectModel` 换 provider 后重绑派生视图 |
| `thincoder-cli/src/tui/cmd-eng.mjs` · `cmd-new.mjs` · `src/acp/handlers-session.mjs` | 档位写面（`/tiny` `/eng` `/new` / ACP workMode）之后重绑：第一轮 tiny 用例红就是这处漏绑（切档后仍按上一档 512K 封顶） |
| `thincoder-cli/src/command-interactive.mjs` | wizard 路径 `agent.provider = p` 后重绑 |
| 注释真值扫（8 处） | `window-policy` 头注与 §2.1 注释、`token-window` 5 处、`context.mjs`、`context-degrade.mjs`、`session-lifecycle.mjs` 打开态注释、`render-loop.mjs` 2 处、`provider-admin.mjs` 1 处 |
| 文档（同轮） | 需求 CT §2 / §10；设计 CT §2.1 / §2.2 表 / §2.2.2 / §2.3 / §5.2 / §2.5 验证；CONFIG 设计新增 §5.6，CONFIG 需求新增 F14；PROVIDER §6 补档位上限一句；`test/rtm/loop.md` CLI 68 标题、目的、基准读 |
| 用例 | `context-window-derivation`：16-2①（1024K→524,288）、68 标题与 ⑤ 三档读数、新增 68B（缺键/128/2048/装载期归一四条）；`tiny-mode` 50-6 重写为「切档后窗口与分母随档变」 |

**实测读数（机械跑出，非手算）**：

- 模型窗口 1,048,576（`modelContext: { "deepseek-flash": 1024 }`）· tiny：window 262,144 · limit 196,608 · threshold 157,286 · reserve 65,536。
- 同 provider · normal 与 engineering：window 524,288 · limit 458,752 · threshold 314,572。
- `effectiveWindow(c.provider)` 与 `policyBudget(...).window`、`requestBudget(...).window` 三读同值（封顶只在 `budgetOf` 一处）。
- 定向复跑：`node --test test/integration/context-window-derivation.test.mjs test/integration/tiny-mode.test.mjs test/integration/context-overflow-guard.test.mjs` → pass 0 fail（exit 0，duration ≈ 6.7s）。文档门：`doc_check mode=gate` → `DOC-CHECK GATE: PASS`。

**交付清单已做对账**：三键可配（CLI `/config` + `settings set`）；min 两个方向都有用例（68 ① 128/1024、68B ①–④）；切档/切模型/换槽/重载四个重建点都重绑。

## §6 验证与收口（父代理）

**收口（2026-11-28）**：交三档上下文上限（`agent.contextCaps.tiny/normal/engineering`，K 整数，缺省 256/512/512）、有效窗口 = min(模型窗口, 档位上限)（`effectiveWindow` 与 `budgetOf` 各封一次顶）、`/config` 主菜单三档子菜单与 `settings set` 同键、派生运行视图（`provider.mode` / `provider.contextCaps`，`bindProviderContextPolicy` 写到 provider 上）与档位写面重绑闭集。需求档 §2 / §10、设计档 §2.1 / §2.2 派生表 / §2.2.2 服务端偏离 / §2.3 / §10、CONFIG 设计与需求、PROVIDER §6、RTM CLI 68 同轮改判。

**用例读数**：`node --test test/integration/context-window-derivation.test.mjs test/integration/tiny-mode.test.mjs test/integration/context-overflow-guard.test.mjs` → 20 pass / 0 fail（derivation 3、tiny-mode 17 内）。模型窗口 1,048,576 的 provider 上，tiny 档 window 262,144 / limit 196,608 / threshold 157,286；normal 与 engineering 档 524,288 / 458,752 / 314,572；`effectiveWindow` = `policyBudget.window` = `requestBudget.window`。

**独立评审两轮**：第 1 轮 🔴1 🟡3 🔵2（装载期归一静默换值 / 悬空符号 / RTM 68 列旧数 / 三处退役注释 / 形参名 / 装载期谓词）→ 6/6 已修，并用新 68B ⑤ 数字串用例打回归；第 2 轮 pass，新报 🟡1（RTM 68-1 红侧残数，本轮修）+ 🔵2（CONFIG §5.6 字面已修；`providers[].context` 宽松谓词属既有面，入台账 #52、trigger 认账不排期）。

**未做并说清**：VSC 扩展面板与桌面设置页的这三键控件本轮没做（只交 CLI `/config` 与 `settings`，两端写同一份 config.json、下一 run 生效）；服务端 `chat-compact.mjs` 垫片不带会话档位，其压缩线按 normal 档 512K 缺省现算，与 tiny 客户端会话的 256K 不同源 —— 设计 §2.2.2 记为已知偏离。

**文档门与本批实测**：`doc_check mode=gate` PASS；批起 sha `a952ab87`。
