# 2026-11-29 · providers-context-predicate
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户 2026-11-29 01:00 原话：「52处理掉吧。」= 收口台账 #52：providers[].context 的装载期归一不再走 Number() 宽松谓词（"0x10"→16K、"1e3"→1000K 且不告警），改为与 positiveIntValue 同族：数字或十进制整数文本、正整数收，余者忽略并告警一次。。
> 台账 = #52（CONFIG · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 468e76d453f66cf98b303f04f5254bfb96e0be67
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 已定裁决

- **谓词本体落在 `thincoder-core/model-context.mjs`（零 import 模块）**，`window-policy.mjs` 转口保既有导入面（`config.mjs` 第 56 行仍从 window-policy 取）。为什么不能就地把 config-io 改成从 window-policy 取：`config-io` → `window-policy` → `config-defaults` → `config-io` 是现存的导入环，config-defaults 在顶层读 `configDir`，会把 `config-io` 落在 TDZ 里。
- **值域**：数字或十进制整数文本（先 trim）、有限、整数、`> 0` —— `"0x10"` / `"1e3"` / `"1e3"` / `"+5"` / `"1.5"` / `0` / 负数 / 布尔 / 对象均不获。这不收不是白拒：装载期删键 + 告警一次（点名渠道与取值），运行时回落到模型规格值。
- **两处 `context` 读面同收**：`config.mjs` 装载循环（L279-290）与 `config-io.mjs` 的 `resolveProviders`（L155-165）；另补 `model-specs.mjs` L379 的 L2 读面（同一键的第二处 `Number()`）。
- **不动 `providers[].modelContext`**：那是 `modelContext` 键（按模型、对象形），#52 只点名旧键 `context`；把两个键的值域批在一起改是另一笔债。
- **告警去重键不变**（渠道名），盘上原文不改（读面归一、零写回：CONFIG.md §2.1）。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

**目的与代价链**：`providers[].context` 是手写配置里的 K 覆盖值。旧装载面用 `Number()` 判值域，`"0x10"` 收 16、`"1e3"` 收 1000，且 `resolveProviders` 归一后仍留着字符串、靠下游再 `Number()` 一次。代价：手写笔误被静默当成模型事实，请求窗口与压缩线跟着错。本批把值域收成一份谓词，三处同调，非法值删键 + 告警一条点名键。

**本批条目（覆盖）**：台账 #52 一条——`providers[].context` 的归一谓词收口；不覆盖 `providers[].modelContext`（按模型的对象形键，另是一笔债），也不碰旧 TUI 编辑流（已退役）。**上抛项**：无。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/model-context.mjs | 谓词本体迁入（零 import 模块，两侧引它不成环）；`positiveInt` 不动 |
| thincoder-core/window-policy.mjs | 删两个函数本体，改 import + re-export 转口（导入面逐字不变） |
| thincoder-core/config.mjs | 装载循环改调 `positiveIntValue`，合法值写回数字 |
| thincoder-core/config-io.mjs | `resolveProviders` 同谓词、写回数字；新增 `model-context` import |
| thincoder-core/model-specs.mjs | L2 读面 `Number(provider?.context)` 双行 → 一行 `positiveIntValue` |
| thincoder-core/model-context.mjs | 头注补谓词组成（改注不改行为） |
| docs/batches/2026-11-29-providers-context-predicate.test.mjs | —（批内单测，收口时删除） |



## 实施清单

| 文件 | 改动 |
|---|---|
| `thincoder-core/model-context.mjs` | 新增 `nonNegativeIntValue` / `positiveIntValue` 本体（逐字自 `window-policy.mjs` 迁入，含「数字串按十进制整数文本收」的理由注释）。`positiveInt`（只认 number，L1/L3 用）不变。 |
| `thincoder-core/window-policy.mjs` | 删两个函数本体，改为 import + re-export 自 `model-context.mjs`（导入面逐字不变，`config.mjs` 等 34 处调用方零改）。 |
| `thincoder-core/config.mjs` | L284：`Number.isInteger(Number(p.context)) && Number(p.context) > 0` → `positiveIntValue(p.context) !== null`；合法时 `p.context = positiveIntValue(...)` 归一为数字。 |
| `thincoder-core/config-io.mjs` | `resolveProviders` 的 `const n = Number(p.context)` 分支改 `positiveIntValue`；且合法时**写回数字**（原实现留着字符串，靠下游 `Number()` 再怯一次）。 |
| `thincoder-core/model-specs.mjs` | L379-380 `Number(provider?.context)` + `Number.isInteger` 双行 → 一行 `const legacyK = positiveIntValue(provider?.context)`。 |
| `docs/core/design/CONFIG.md` §2.1 | 补一句：计数值/上下文计数值的取值域谓词单源 = `model-context.mjs` 的 `positiveIntValue`（数字或十进制整数文本），装载归一与该面读面同调。 |

**验收判据**（批内用例，用毕即删）：

1. `context: "128"` ⇒ 装后 `p.context === 128`（number，不是 "128"）。
2. `context: "1e3"` ⇒ 键删、告警一次、`providerSpec` 不回 1000。
3. `context: "0x10"` ⇒ 同上（不回 16）。
4. `context: 0` / `-5` / `1.5` / `true` / `{}` ⇒ 一律拒。
5. `resolveProviders()` 对同样几形给出同一读数。

**已知边界**：`providers[].context` 是旧键，写面（旧 TUI 编辑流）已退役；“手写"128"”这种笔误从本批起以告警+回落规格值处置，不再静默转数。

## §3 设计评审（评审子代理）
**状态行**：评审通过（轮 2 复核：R1 五条中 4 条 Fixed（#1 must-fix 含内）· 1 条 🔵 Unfixed（批档 §2 骨架占位两行）· 无新 🔴）



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 must fix before approval | New | `docs/core/design/CONFIG.md` 第 52 行（本批新增的那一段）单段 397 字；`doc_check(mode:"report", docs=["docs/core/design/CONFIG.md"])` 回 `DOC-CHECK GATE: REFUSED` + `docs/core/design/CONFIG.md 第 52 段 397 字，超过 300`。批档 §5 记的是「doc_check mode=gate（CONFIG.md / CONTEXT-COMPACTION.md / MODEL-SPECS.md）→ PASS」——两者相反。修法 = 该句拆两段（键面值域 / 谓词为何住零 import 模块），或将理由半句移进 §2.1 后再跑 gate。 | 
| 2 | 🟡 | New | `CONTEXT-COMPACTATION` 非本行：`CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」原文「取值域的归一只有一处：`nonNegativeIntValue`（`thincoder-core/window-policy.mjs`）」，与「三端通道」那行（同节，`（thincoder-core/window-policy.mjs，同节上文）`）一致地称谓词住 window-policy；本体本批已迁 `model-context.mjs`，`window-policy.mjs` 只 import + re-export，CONFIG.md §3.1 已改口径。两档现不同名。跨文件滞后（R7a），不改也能跑，补一句转口说明即可 | 
| 3 | 🔵 | New | `thincoder-core/model-context.mjs` 头注第 40 行「`config-`defaults` 在顶层读 `configDir`」多一个反引号，inline code token 在此断开 |
| 4 | 🔵 | New | `docs/core/design/CONFIG.md` 该句实际落在「### 3.1 家目录」段内（夹在 `expand-home` 与「展开只作用于声明支持它的字段」两条之间），而批档 §2 实施清单写的是「`docs/core/design/CONFIG.md` §2.1 | 补一句」——按 §2.1「装载管线」找的人找不到 |
| 5 | 🔵 | New | 批档 §2 状态行「**状态行**：设计完成」而正文仍留四行 `<§2 模板占位：…>`，其中「**受影响文件（机读清单）**」没有落；同节实施清单行函数名笔误 `positiveIntIntIntValue`（盘上实现名 `positiveIntIntValue` 不存在，真名 `positiveIntValue`） |

计数：🔴 0 · 🟡 must-fix 1 · 🟡 可选 1 · 🔵 3 —— 代码面（三处读点同谓词、零写回、告警去重键不变、验收 1–7 逐条对得上）未发现 🔴。

VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 must fix before approval | Fixed | `docs/core/design/CONFIG.md` §2.1「装载管线」：原 397 字一段已拆两段——键面与值域留在「计数值键的取值域谓词单源 = `thincoder-core/model-context.mjs` 的 `nonNegativeIntValue` / `positiveIntValue`」那段，谓词住零 import 模块的理由另起「谓词本体住零 import 的 `model-context.mjs` 而不在 `window-policy.mjs`」。本轮 `doc_check mode=report docs=[docs/core/design/CONFIG.md]` 只剩 `docs/core/design/CONFIG.md 第 147 段 314 字，超过 300`（第 1 轮已记该段属别批落笔）；交付面 `mode=gate`（CONFIG.md / CONTEXT-COMPACTION.md / MODEL-SPECS.md）回 `DOC-CHECK GATE: PASS`。建议已办 |
| 2 | 🟡 可选（放行） | Fixed | `CONTEXT-COMPACTION.md` §1「保留窗与跨轮清理」两名点已改口：「本体住 `thincoder-core/model-context.mjs`」——见同节「（`thincoder-core/model-context.mjs`，`window-policy.mjs` 以 import + re-export 转口）」与「三端通道」行「（`thincoder-core/model-context.mjs`，`window-policy.mjs` 转口；同节上文）」。行为面零改 |
| 3 | 🔵 | Fixed | `thincoder-core/model-context.mjs` 头注现读作「`config-defaults` 在顶层读 `configDir`」——反引号闭合，inline code token 可读 |
| 4 | 🔵 | Fixed | 该句现落「### 2.1 装载管线」正文首段（起「读取期的展开与归一一律不写回用户原文。计数值键的取值域谓词单源 = …」），与批档 §2 实施清单「`docs/core/design/CONFIG.md` §2.1」同口 |
| 5 | 🔵 | Unfixed | 批档 §2 状态行「**状态行**：设计完成」之下仍留两行骨架占位：`<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>` 与 `<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>`。机读清单那一条已办（「**受影响文件（机读清单）**」两列表在盘），`positiveIntIntIntValue` 笔误已不在 §2 实施清单；留下的两行占位行没有登记也不给理由 |

计数：🔴 0 · 🟡 must-fix 1 · 🟡 可选 1 · 🔵 3 —— 修后六条读数（本轮 `read` 逐档）无新 🔴；验收 1–7 与实现逐条对上。

VERDICT: pass

## §4 用户批准（主 agent）

用户 2026-11-29 原话「52处理掉吧。」= 本批范围批准：只把 `providers[].context` 的归一谓谓收口（谓谓本体住 `model-context.mjs`，`window-policy.mjs` 转口），不动 `providers[].modelContext`。评审收敛：R1 changes-required（1 must-fix = CONFIG 新段 397 字，已拆段）→ R2 pass（新增 0 条）。本批没有需要扩权的决定，也没有把批内未办项挤进本批。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## 实施记录

七条批内用例（真调用装载面 / `resolveProviders` / `providerSpec`，不桩）：

| # | 验什么 | 读数 |
|---|---|---|
| ① | 文本 `"128"` 归一为 number 128（读面拿到的不是字符串） | pass |
| ② | `"1e3"` 被拒（不再收 1000）且告警点名该渠道 | pass |
| ③ | `"0x10"` 被拒（不再收 16） | pass |
| ④ | `0` / `-5` / `1.5` / `true` / 对象 一律删键 | pass |
| ⑤ | `resolveProviders()` 同读数：`"320"`→number 320，`"1e3"` 被删 | pass |
| ⑥ | `providerSpec` 的 L2：非法声明落回静态表（1,000,000），合法 128 仍 ×1024 | pass |
| ⑦ | 装载只改内存镜像，盘上原文逐字节不变 | pass |

实测：`node --test docs/batches/2026-11-29-providers-context-predicate.test.mjs` → **tests 7 / pass 7 / fail 0**；`doc_check mode=gate`（CONFIG.md / CONTEXT-COMPACTION.md / MODEL-SPECS.md）→ **PASS**；五个改动档 `node --check` 全 OK。

谓词落点（写盘前核过的依赖事实）：`window-policy.mjs` → `config-defaults.mjs` → `config-io.mjs` 是现存导入环，`config-defaults` 顶层读 `configDir`——config-io 反向引 window-policy 会踩 TDZ，故本体落 `model-context.mjs`（零 import），`window-policy` 以 import + re-export 转口，`cmd-config.mjs` L8、`turn-tool-process.mjs` L25、`desktop/src/main/settings.mjs` L37 三处既有导入逐字不变。

## §6 验证与收口（父代理）

实施后终局读数（R2 之后未再改代码）：

- 批内单测：`node --test docs/batches/2026-11-29-providers-context-predicate.test.mjs` → tests 7 / pass 7 / fail 0（批内档已删）。
- 五个改动码档 `node --check` 全 OK。
- `doc_check mode=report`（整份）: REFUSED，命中 4 段且核过均为批前旧债、不含本批新写的谓谓归属句：CONFIG 147 段 314 字；CONTEXT-COMPACTION 726 段 411 字 ∕ 884 段 401 字 ∔ 1638 段 311 字。
- `doc_check mode=gate`（本批改动区间）: PASS。
- 台账：收口后 #52 核销；新增 4 条旧债段（超长段落）进技术债。

**没做的**：真 TTY 与 Electron ∕ VS Code 面板未跑（无头环境）；`resolveProviders` 写回 number 后只过了批内单测的 `providerSpec` L2 读面，三端集成未跑。

**没缩水的**：值域五形（0 ∕ 负数 ∕ 小数 ∕ 布尔 ∕ 对象）与三种文本笔误（`"1e3"` ∕ `"0x10"` ∕ `"+5"`）逐形拒，盘上原文逐字节不改。
