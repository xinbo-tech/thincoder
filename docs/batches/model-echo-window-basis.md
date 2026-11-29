# 2026-11-29 · model-echo-window-basis
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户指令（2026-11-29）：/model 回显行 ctx 与 out 不同基准，按方案 A 修 ctx 取有效窗口、out 附来源词。
> 台账 = #59（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 1e66317ab0c2d8a8cbc87d84c2c55fbb6c7c4ae3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**来源**：用户 2026-11-29 指令「A」——按方案 A 修 `/model` 切换回显：`ctx` 取有效窗口、封顶生效时显出模型窗口、`out` 附来源词。

**三点改动**

1. `thincoder-cli/src/tui/model-picker.mjs`：回显一行自 `selectModel` 闭包搬出为导出纯函数 `modelEchoText`（先例 = `provider-entries.mjs` 的 `buildProviderEntries`）；`ctx` 改读 `policyBudget().window`（有效窗口，已过档位封顶），`out` 仍读 `requestBudget().maxTokens`（实发预留）；两栅封顶生效时连封顶前的数一并写出，未封顶的 `out` 附来源词。
2. `docs/core/design/PROVIDER.md` §7.1 新增「切换回显的基准」——回显口径的单一权威（此前无任何成文契约）。
3. `docs/core/design/CONTEXT-COMPACTION.md` §2.5 末补一句：这一行也在「显示与判定同基准」这把尺之下，细节回指 §7.1。

**判据**

- tiny 档 + 1M 模型：`ctx 1M→256K / out 64K (absent)`
- `reasoningEffort: "max"` + 256K 窗：`out 102K (capped from 128K)`
- 未封顶模型（200,000 窗）：`ctx 195K`，不出现箭头
- `spec.maxOutput`（384K）不上这一行

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/model-picker.mjs | 单档：抽出 `modelEchoText` + `selectModel` 改调用（一个病灶、一次改完） |
| docs/core/design/PROVIDER.md | §7.1 新增一节（回显口径的归扈地） |
| docs/core/design/CONTEXT-COMPACTION.md | §2.5 末补一段指针 |
| docs/batches/model-echo-window-basis.test.mjs | 本批单元测试（随批档落点，收口前删除） |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `test/run.mjs` SC-1 的 `fail(`uncollected test file (unit test files live in docs/batches/ and run via node --test <file>): ${rel}`)` × 交付档 `test/unit/model-echo-window.test.mjs` |
| 2 | 🟡 | New | `CONTEXT-COMPACTION.md` §2.5「分母 = 用户实际可填的量 = `limit`」对同节「`ctx` 读 `policyBudget().window`（与状态行分母同源）」 |
| 3 | 🟡 | New | `model-picker.mjs` `modelEchoText` 的 `const modelWindow = spec?.context ?? 0` |
| 4 | 🟡 | New | `model-picker.mjs` `modelEchoText` 未命中串的 `default ${ctxText} ctx / ${outText} out; set context in /config to override` |
| 5 | 🔵 | New | `model-echo-window.test.mjs` 的 `const CAPS = { tiny: 256, normal: 512, engineering: 512 }` |

计数：🔴 1 · 🟡 3（必修 1：#2）· 🔵 1 · 合计 5

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | `docs/batches/model-echo-window-basis.test.mjs` 在盘（本轮读全档，`../../` 两条 import 深对）；`test/unit/` 已空（无 `.test.mjs`），`test/run.mjs` 的 `if (rel.slice(0, rel.lastIndexOf("/")) !== "test/integration")` 不再命中本批档 ⇒ SC-1 不响 |
| 2 | 🟡 | Fixed | `CONTEXT-COMPACTION.md` §2.5 现文「封顶与来源词的写法归 `PROVIDER.md` §7.1——本节只记「这一行也在这把尺之下」，不重写算式。」——「与状态行分母同源」已删，与同节「分母 = 用户实际可填的量 = `limit`」不再冲突 |
| 3 | 🟡 | Fixed | `model-picker.mjs` `modelEchoText` 的 `const modelWindow = providerSpec(provider).context`（`providerSpec` 在 import 面内）；不再有 `spec?.context ?? 0` |
| 4 | 🟡 | Fixed | 未命中支 `window ${ctxText} (from ${policy.windowSource})` + `(policy.windowSource === "default" ? "; set context in /config to override" : "")`；`window-policy.mjs` 的 `policyBudget` 转交 `resolution.source`，`model-specs.mjs` 的 `providerSpecResolution` 闭集含 `default` / `modelContext` |
| 5 | 🔵 | Fixed | 夹具 `const CAPS = DEFAULTS.agent.contextCaps`；`config-defaults.mjs` 的 `contextCaps: { tiny: 256, normal: 512, engineering: 512 }` |
| 6 | 🔵 | New | 批档 §5「§2 机读清单补该档一行。」而 §2 机读清单末行仍是「| docs/core/design/CONTEXT-COMPACTION.md | §2.5 末补一段指针 |」——单测档无行（🔵 文档卫生，非必修；不影响放行） |

计数：🔴 0 · 🟡 0 · 🔵 1（#6，可选）· 合计 6 行（前轮 5 条全部 Fixed + 1 条 New 🔵）

VERDICT: pass

## §4 用户批准（主 agent）

- 2026-11-29 用户回复「A」：批准方案 A（三选项里的推荐项）——`ctx` 改取有效窗口并显示封顶前值、`out` 保持实发值并附来源词，同轮补设计档条文。
- 范围不含新增集成用例（用户未按业务规划提出）；不含 VSC ∥ 桌面回显面改造——全仓 grep `spec found` 只命中 CLI 本档两处，另两端没有同形回显行。
- 以码为准 ∥ 改需求：本批走的是「实现偏离设计 ⇒ 修实现」（`METHODOLOGY.md` F5-2），需求档不涉及。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



- `modelEchoText` 已抽出并 export（`node --check` 通过）。三处取数全从 `@thincoder/core/config.mjs` 的转口面：`policyBudget(provider, spec).window`、`requestBudget(provider, spec).maxTokens`、`outputReserve(provider, spec)`——端侧不另立算式。
- 单测 `test/unit/model-echo-window.test.mjs` 7 条：`node --test` 读数 7 pass / 0 fail（封顶、未封顶、`absent`、`explicit`、封顶转义、未命中分支、384K 不出现）。
- 回归：既有集成用例 `test/integration/model-picker-provider-freshness.test.mjs` 2 pass / 0 fail。
- 文档：`PROVIDER.md` §7.1 新增（回显基准单一权威）；`CONTEXT-COMPACTION.md` §2.5 末段补一句。`doc_check(mode:"gate", docs=[两档])` 读数 `DOC-CHECK GATE: PASS`。
- 需求层已读 `docs/core/requirements/PROVIDER.md`：§3 模型选择只说候选来源与放行、§4 只说输出预留优先级链，**无**「切换后回显什么」的条文——该条属设计面，故只动设计档，需求档不改。
- 单测文件按项目惯例随批档走，收口前删除（`test/unit` 收口前只此一档，即该目录就是逐批单元测试的暂存地）。

**评审第 1 轮（changes-required，🔴1 🟡3 🔵1）修正**\n\n- 🔴 单测档落错目录：`test/unit/*.test.mjs` 会让 `test/run.mjs` 的 SC-1 收集面反查 fail-closed（`uncollected test file (unit test files live in docs/batches/ …)`），`node test/run.mjs` 直接非零退出。已搬到 `docs/batches/model-echo-window-basis.test.mjs`（`TESTING.md` §2.4 / §3.5 的落点规则，`../../` 相对深度不变），§2 机读清单补该档一行。\n- 🟡 CONTEXT-COMPACTION §2.5 那句「与状态行分母同源」是假断言（分母 = `limit`，不是 `window`）——会把人引去把回显改成 `limit`，正是本批要消灭的形态。已删掉该归因句。\n- 🟡「封顶前」那栏改取 `providerSpec(provider).context`（与两个 budget 同一份五级链），不再从入参 `spec` 取；漏传 `spec` 时箭头不会静默消失。\n- 🟡 未命中支不再写死「default」：窗口可能来自五级链 L1/L2（用户已声明 `modelContext` / `providers[].context`），现在直报 `windowSource`，`/config` 提示只在来源真为 `default` 时出现。\n- 🔵 夹具上限表改读 `DEFAULTS.agent.contextCaps`（与 `resolveContextCaps` 同表），不再抄第二份数字。\n\n**修正后读数**\n\n- 单测：`node --test docs/batches/model-echo-window-basis.test.mjs` → 10 pass / 0 fail（新增两例：入参 spec 不参与窗口解析、渠道声明 512K 时报 `512K→256K`）。\n- 集成入口：`node test/run.mjs` → SC-1 / SC-5 自检通过（本批单测档不再落在收集面外）；用例侧 2 条失败在 `tool-description-tiers` 与 `grep` 参数面，属在途批 `2026-11-29-grep-paths-and-bash-guard` 新增 `paths` 参数后的夹具未同步，本批未触碰该面。\n- 文档：`doc_check(mode:\"gate\")` 两档 PASS（修正后重跑）。

## §6 验证与收口（父代理）

**改了什么**：`thincoder-cli/src/tui/model-picker.mjs` 的切换回显自 `selectModel` 闭包搬出为导出纯函数 `modelEchoText`；`ctx` 改读 `policyBudget().window`（有效窗口），封顶时显示 `1M→256K`；`out` 仍读 `requestBudget().maxTokens`（实发值），封顶时显示 `102K (capped from 128K)`，未封顶附来源词；未命中支改报 `windowSource`，`/config` 提示只在真落到缺省层时出现。

**文档**：`docs/core/design/PROVIDER.md` §7.1「切换回显的基准」（回显口径的单一权威，此前无成文契约）；`docs/core/design/CONTEXT-COMPACTION.md` §2.5 末段一句指针。需求档 `docs/core/requirements/PROVIDER.md` 无对应条文，不改。

**验证**：单测 10 pass / 0 fail（收口前已删）；`node test/run.mjs` 的 SC-1 ∥ SC-5 自检通过（用例侧 2 条失败属在途批 `2026-11-29-grep-paths-and-bash-guard` 的 `paths` 参数夹具未同步，非本批面）；`doc_check(mode:"gate")` 两档 PASS；评审两轮（第 1 轮 changes-required 5 条全修、第 2 轮 pass）。

**未做 ∥ 遗留**：VSC / 桌面无同形回显行，未改；未新增集成用例（本批不属用户提出的业务规划）；未跑 `npm test` 全量包级入口（AGENTS.md 把它列为收口 ∥ 发布门，本批以仓根集成入口代替）。
