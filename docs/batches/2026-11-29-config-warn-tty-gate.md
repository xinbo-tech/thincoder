# 2026-11-29 · config-warn-outlet
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 20:52 指出 `[config] provider "h20x8" modelContext[...]` 这类装载期告警被推到模型侧（bash 回执的 stderr）没有意义，选定方案「接 TTY 门控：人看得到、管道静默」。。
> 台账 = #76（CONFIG · 归批）。前情 = 2026-11-29-graph-w8-and-signature-resident-tests.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 4dcab7ae8fb5d3ccd889b543e1a6d3647d40fbeb
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **已定决定**：值告警走 TTY 门控——用户 2026-11-29 选定「接 TTY 门控（推荐）：人看得到、管道静默」，理由 = 这类告警的读者是改 `config.json` 的人，模型无权改、每条回执重复一次。
- **已定决定**：判据取 `process.stderr.isTTY`，不新增环境变量开关（配置通道纪律：不加隐式 env 回退，`CONFIG.md` §4）。
- **已定决定**：故障类留 `console.warn`（迁移写回失败 ∥ 跳过、自写订阅失败、监视回调失败）——静默故障等于吞失败。

**勘察现状（读数）**

- 现象来源：`thincoder-core/config.mjs` 装载期值告警 → `warnContextOnce`（`model-context.mjs`）→ `console.warn` → 子进程 stderr → 工具回执。
- 为什么每条回执都有：每次 `node thincoder-cli/bin/thincoder.mjs <subcmd>` 是新进程，装载期重新校验一遍；进程级 `Set` 去重跨进程无效。
- 实测现场：用户配置里 `providers[h20x8].modelContext["deepseek-v4"] = {}` 仍然在盘（只读键名，未读密钥），所以改动前的每条子进程回执都带这句。
- CLI 解析 `@thincoder/core` 到仓库源码（`import.meta.resolve` 读回 `file:///D:/teamcode/thincoder/thincoder-core/config.mjs`）⇒ 改仓库直接影响 CLI。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目的与代价链**：解决「装载期值告警流进模型侧工具回执」。不做的代价 = 每拉起一次子进程就重复一遍，模型既无权改用户配置也不该把「有一个值不对」读成待办；更便宜的做法（在工具回执里过滤 `[config]` 行）会连真故障一起吃掉，也把判据放到回执层——所以选出口侧门控。

**覆盖**：台账 #76。

**机制设计**

- 新档 `thincoder-core/config-warn.mjs`（零本地 import）：`humanSurface()` = `process.stderr.isTTY`（测试缝 `_setHumanSurfaceForTest` 可强制）、`warnConfig(message)` = 闸开才 `console.warn`。
- 六个调用点换出口：`model-context.mjs` 的 `warnContextOnce`（单一告警出口，覆盖装载期 `modelContext` + 运行期 4× 量级守卫）、`config.mjs`（compactThreshold 越界 ∥ 计数值非法 ∥ contextCaps）、`config-normalize.mjs`（consultModels ∥ subagentModels）、`subagent-async.mjs`（poolLimits）、`model-specs.mjs`（未知模型回落）。
- 去重仍归各调用点自己的 `Set`；闸只管说不说。
- `model-context.mjs` 原“零本地 import”改成“只 import 零依赖的 config-warn”——零依赖模块不入环，golden/W8 契约②不受影响。
- 故障类（`config-io.mjs` 自写订阅失败、迁移写回失败 ∥ 跳过、`config-watch.mjs` 监视回调失败）留 `console.warn`，不进本族。

**设计档落点**：`docs/core/design/CONFIG.md` 新增 §2.4「值告警的出口」（家族成员、判据、去重归属、非本族、代价）；§5.6 「装载期归一」一句改指 §2.4。

**验收对照**：闸两侧各一条——管道 stderr 下装载期无 `[config]` 输出；强制终端面时四条告警逐字出现（口径未变，只换出口）。读数落 §5。

**关键决策**

- 判据取 TTY 而不是子命令形：CLI 入口区分交互/子命令要跨层（core 不认识 bin），而 TTY 就是「那头有没有人」的直接事实。
- 不做环境变量开关：配置通道纪律禁隐式 env 回退。
- 不把家族成员拆成“重要/不重要”两档：同一读者、同一代价，分档只会多一套判据。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/config-warn.mjs | — |
| thincoder-core/model-context.mjs | — |
| thincoder-core/config.mjs | — |
| thincoder-core/config-normalize.mjs | — |
| thincoder-core/model-specs.mjs | — |
| thincoder-core/agent-tools/subagent-async.mjs | — |
| test/config-warn-outlet.test.mjs | — |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `thincoder-core/config.mjs` 的 `warnThresholdOverLimit` 仍为 `console.warn(`[config] agent.compactThreshold = ${JSON.stringify(raw)} is above the input limit`；而 `CONFIG.md` §2.4 家族成员写明「`agent.compactThreshold` 越输入上限与非法值」，§5 亦称该处已换出口 |
| 2 | 🟡（必修） | New | `test/config-warn-outlet.test.mjs`「装载期值告警：终端面强制打开时四条都出」用二选一 `assert.match`，fixture 是 `compactThreshold: -5`（只走 auto 支，overLimit 为 null）⇒ 越上限支两侧都未被证明 |
| 3 | 🟡 | New | `thincoder-core/model-context.mjs` 的 `nonNegativeIntValue` 文档注释仍写「本档零本地 import」，同档头注已改成「本地 import 只有一个零依赖档 `config-warn.mjs`」 |
| 4 | 🟡 | New | `thincoder-core/config-normalize.mjs` 文件头仍写「Zero core imports — every function here is pure」，同档已 `import { warnConfig } from "./config-warn.mjs"` |
| 5 | 🟡 | New | `docs/core/design/CONFIG.md` §2.1 仍写「谓词本体住零 import 的 `model-context.mjs`」，与 §2.4 / 代码现有的唯一本地 import 相反 |

VERDICT: changes-required
计数：🔴 1 · 🟡 4 · 🔵 0

### 轮次 2（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | major | fixed | `config.mjs` 的 `warnThresholdOverLimit` 仍 `console.warn`（编辑条目 new==old）——已改 `warnConfig` |
| 2 | major | fixed | 单测 fixture 未踩越上限分支（`compactThreshold: -5` 落到“非负整数”那条）——fixture 改为 `contextCaps.normal=8` + `5000`，断言钉住 `is above the input limit 4096` |
| 3 | minor | fixed | `model-context.mjs` 的 `nonNegativeIntValue` 头注仍称“本档零本地 import” |
| 4 | minor | fixed | `config-normalize.mjs` 档头仍称 “Zero core imports” |
| 5 | minor | fixed | `CONFIG.md` §2.1 “谓词本体住零 import 的 `model-context.mjs`” |

VERDICT: changes-required

计数：轮次 1 结论 = changes-required（1 major · 4 minor）；本块逐条记修复，状态全部 fixed、0 open；独立复核结论见轮次 3。

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `thincoder-core/config.mjs` 的 `warnThresholdOverLimit` 现出词 `warnConfig(\`[config] agent.compactThreshold = ${JSON.stringify(raw)} is above the input limit` |
| 2 | 🟡 | Fixed | `test/config-warn-outlet.test.mjs` fixture `compactThreshold: 5000, contextCaps: { tiny: 0, normal: 8, engineering: 8 }` + 单条断言 `/agent\.compactThreshold = 5000 is above the input limit 4096/`（cap 8K ⇒ window 8192 − reserve 4096 = limit 4096） |
| 3 | 🟡 | Fixed | `thincoder-core/model-context.mjs` `nonNegativeIntValue` 注「本档唯一的本地 import 是零依赖的 `config-warn.mjs`」 |
| 4 | 🟡 | Fixed | `thincoder-core/config-normalize.mjs` 头注「`config-warn.mjs` (the warn outlet)」取代旧「Zero core imports」 |
| 5 | 🟡 | Fixed | `docs/core/design/CONFIG.md` §2.1「谓词本体住 `model-context.mjs`（它唯一的本地 import 是零依赖的告警出口档 `config-warn.mjs`）」 |
| 6 | 🟡 | New | `thincoder-core/config-warn.mjs` 头注「`model-context.mjs` 的零 import 面靠这一点挂上来而不成环」——model-context 现已 import 本档（可选，不阻断） |

计数：5 fixed · 1 new（可选）· 0 unfixed。

VERDICT: pass

### 轮次 3（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1–5 | 轮次 1 五项 | verified | 复核看过：`warnThresholdOverLimit` 已走 `warnConfig`；fixture 踩到越上限支且断言逐字钉 `is above the input limit 4096`；三处旧口径已收正 |
| 6 | minor（可选） | fixed | `config-warn.mjs` 头注本句自相矛盾（“零本地 import”与“挂到 model-context 告警口”）→ 改为“`model-context.mjs` 靠这一点把它挂到自己的告警口上而不成环”；同轮把 `window-policy.mjs` 的转口注里同一个旧口径一并收正 |

VERDICT: pass

计数：轮次 1 = changes-required（1 major · 4 minor）· 轮次 2 = 修复 5/5 · 轮次 3 = pass（1 项可选已收）· open 0

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**改动（六个调用点 + 一个新档 + 一档设计）**

- `thincoder-core/config-warn.mjs`（新）：`humanSurface()` ∥ `warnConfig(message)` ∥ `_setHumanSurfaceForTest(v)`；零本地 import。
- `thincoder-core/model-context.mjs`：`warnContextOnce` 的出词换成 `warnConfig`；头注「零本地 import」收正为「唯一本地 import = 零依赖的 config-warn」。
- `thincoder-core/config.mjs`：`warnThresholdOverLimit` ∥ `warnConfigCountOnce` ∥ `contextCaps` 循环三处 `console.warn` → `warnConfig`；迁移写回两处保持不变。
- `thincoder-core/config-normalize.mjs`：`warnConsultModelsFiltered` ∥ `warnSubagentModelsFiltered` 两处换出口。
- `thincoder-core/agent-tools/subagent-async.mjs`：`warnPoolFallback` 换出口。
- `thincoder-core/model-specs.mjs`：`warnUnknownModel` 换出口。
- `docs/core/design/CONFIG.md`：新增 §2.4；§5.6 加出口交叉引用。

**验证读数**

```
node --test test/config-warn-outlet.test.mjs
✔ 非终端 stderr ⇒ 静默
✔ 终端 stderr ⇒ 照常出词（去重不跟闸走）
✔ warnContextOnce 的去重仍是一次：同键只出一条
✔ 装载期值告警：stderr 被管道接管时一条都不出现在子进程输出里
✔ 装载期值告警：终端面强制打开时四条都出（口径未变，只换了出口）
tests 5 / pass 5 / fail 0
```

真实系统读数（用户真配置，`h20x8.modelContext["deepseek-v4"] = {}` 仍在盘）：

```
node thincoder-cli/bin/thincoder.mjs graph rebuild --root D:\teamcode\thincoder
→ [graph rebuild] … 档 1621 · 边 13013 · 326ms   （无任何 [config] 行，exit 0）
```

回归面：`node --test test/integration/doc-anchor-graph.test.mjs` → tests 6 / pass 6 / fail 0（含 43-6 静态闭包与 43-7 签名哈希两条常驻面）。

doc_check：`gate` 模式对 `docs/core/design/CONFIG.md` → PASS（首轮 `report` 报 §2.4 首段 307 字超 300，已拆成两段）。

**评审第 1 轮后修（4 项）**

1. `warnThresholdOverLimit` 仍走 `console.warn`（我的编辑条目 new==old，等于没改）——已改为 `warnConfig`（`config.mjs` 该函数体内唯一出词行）。
2. 单测 fixture 没踩到越上限分支（`compactThreshold: -5` 命中的是“非负整数”那条，越界分支零覆盖）——已改 fixture：`contextCaps.normal = 8`（限 4096）+ `compactThreshold: 5000`，断言逐字钉 `is above the input limit 4096`；`tiny: 0` 保留非法键以覆盖 contextCaps 那条。
3-4. 头注旧口径收正：`model-context.mjs` 的 `nonNegativeIntValue` 头注、`config-normalize.mjs` 的档头，均不再声称“零本地 import / Zero core imports”。
5. `CONFIG.md` §2.1 的“零 import 的 `model-context.mjs`”改为“它唯一的本地 import 是零依赖的告警出口档 `config-warn.mjs`”。

重测读数（修后）：

```
node --test test/config-warn-outlet.test.mjs → tests 5 / pass 5 / fail 0
  （含：管道 stderr 下零 [config]；强制终端面四条逐字出，含 `agent.compactThreshold = 5000 is above the input limit 4096`）
```

上游调用方核对（不涉及本次改动的判断）：`provider-admin.mjs` 只用 `positiveInt` 与 `formatDeclaredContextK`（语义未变）；`acp/ext.mjs` 只取 `configDir`。`CONTEXT-COMPACTION.md` 八处描述这一族告警的“告警一条”均未规定出口，不与 §2.4 冲突，未改。

**评审第 3 轮（复核 + 1 项可选）**：修了 `config-warn.mjs:13` 的自相矛盾句与 `window-policy.mjs:30` 转口注的同一旧口径。

终局读数：

```
node --test test/config-warn-outlet.test.mjs → tests 5 / pass 5 / fail 0
doc_check(gate, docs/core/design/CONFIG.md) → DOC-CHECK GATE: PASS
```

## §6 验证与收口（父代理）

**本批做了什么**

- 新增 `thincoder-core/config-warn.mjs`（零本地 import）：`humanSurface()` 读 `process.stderr.isTTY`（测试缝 `_setHumanSurfaceForTest` 可强制），`warnConfig(message)` 闸开才出词、闸关时不记账。
- 六个调用点统一换出口：`model-context.mjs` 的 `warnContextOnce`（装载期 `modelContext` + 运行期 4× 守的总口）、`config.mjs` 三处（compactThreshold 越上限与非法值、contextCaps）、`config-normalize.mjs` 两处（consultModels ∥ subagentModels）、`subagent-async.mjs`（poolLimits）、`model-specs.mjs`（未知模型回落）。
- 故障类保留 `console.warn`：迁移写回失败 ∥ 跳过、自写订阅失败、监视回调失败——那是真故障，静默掉等于吞掉一次失败。
- 设计档：`docs/core/design/CONFIG.md` 新增 §2.4（家族成员、判据、去重归属、非本族、代价），§5.6 加出口交叉引用，§2.1 的旧“零 import”口径收正；`model-context.mjs` ∥ `config-normalize.mjs` ∥ `window-policy.mjs` 三处头注同步。

**为什么这样做**

值告警的读者是改 `config.json` 的人。本进程被当子进程拉起时（工具调用、CI、端壳），这句话只能落在调用方的回执里；而模型无权改用户配置，也不该把「有一个值不对」读成待办。每次拉起是一个新进程、进程级去重跨调用无效，所以同一句话会重复。判据取 TTY 而不是子命令形：CLI 入口分交互/子命令要跨层（core 不认识 bin），而 `stderr.isTTY` 就是「那头有没有人」的直接事实。不新增环境变量开关（配置通道纪律：不加隐式 env 回退）。

**验证**

- 单测（临时，已删）：5/5——非终端静默 ∥ 强制终端四条逐字出（含越上限 `5000 / 4096`）∥ 同键去重仍是一次 ∥ 真实装载面两侧各一条。
- 真系统：`node thincoder-cli/bin/thincoder.mjs graph rebuild --root D:\teamcode\thincoder` → `档 1621 · 边 13013 · 326ms`，零 `[config]` 行，exit 0（用户真配置里那枚 `modelContext["deepseek-v4"] = {}` 仍在盘，探针踩在真症状上）。
- 常驻面不回退：`test/integration/doc-anchor-graph.test.mjs` 6/6（含 43-6 静态闭包、43-7 签名哈希）。
- 文档闸：`doc_check gate` on `CONFIG.md` → PASS。

**代价与边界**

- VSC ∥ 服务端这类 stderr 非终端的宿主里，这一族告警不再出现在进程输出；可见性靠 `/config` 面板与数据层载体（同 `providersDropped` 先例）。交互终端下人的可见性未变。
- 未加常驻测试：本次只留临时单测。要把该门控变成集成测试或常驻断言，需另开批（用户需要时可开）。
- 未改用户 `~/.thincoder/config.json`；那枚空 `modelContext` 仍在盘（已告知用户：删掉或写成 K 值）。

**遗留**

- `#75`（CLI 43 分册仍写 v1 `doc_graph`，需按六动作重写并补 43-6/43-7 行）——不在本批范围，仍未结。
- `not integration-test verified — the parent-side closeout run is the only integration-test run.`
