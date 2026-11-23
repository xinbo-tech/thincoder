# 2026-11-23 · empty-assistant-gate
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-23 · 来源 = 用户 2026-11-23 04:55 问「切换回以前出问题的会话会出错吗」，父侧实读 `origin-guard.mjs` 发现空 assistant 的删除判据挂在 `changed` 上：关思考打开旧会话时不触发补键 ⇒ 旧空轮不被删 ⇒ 可能撞 `assistant must not be empty`。用户回「修」。。
> 台账 = #2648（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-23
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 86841ad09de4d39af99aa4699a969a1e1c8122f9
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 缺陷与判据

- 现象来源：用户问「切换回以前出问题的会话会出错吗」。父侧实读 `thincoder-core/origin-guard.mjs` 发现空 assistant 的删除步骤写在 `if (changed)` 里。
- 失效路径：旧会话里若留着一条 `content: null` 的空 assistant（旧版本退轮留下的形状），用**关闭思考**的同一 provider 打开时，补键行不触发（`enforceEchoKey` 为假）⇒ 该条不算被改动 ⇒ 删除步骤跳过 ⇒ 它带着 `content: null` 出网，可能撞 `assistant must not be empty`。
- 判据应挂在消息本身（无正文、无非空回声、无工具调用），不挂在这回有没有被改过。

- **已定决定**：把空 assistant 的删除判据从 `if (changed)` 里提出来，任何非法空轮都退出请求副本 · 依据：「修」 · 时间：2026-11-23 04:56

## 边界

- 不改补键行（`enforceEchoKey`）、不改异源退轮、不改读数语义。
- 只动 `quarantineForeignOrigin` 里空判的位置。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







**批级一句话**：#2648 把空 assistant 的退场判据从「这一条这一回有没有被改过」提到「消息本身」——关思考打开旧会话时，旧版本留下的空轮照样退出请求副本。

### 本批条目（覆盖）
- **#2648 empty-assistant-gate**（core · 归批 · 台账在途）：把空 assistant 的删除判据提出 `if (changed)`，任何非法空轮都退出请求副本。§1 已定决定逐字为「把空 assistant 的删除判据从 `if (changed)` 里提出来，任何非法空轮都退出请求副本」。

### 本批不做（§1 边界逐字承接）
- 不改补键行（`enforceEchoKey`）、不改异源退轮、不改读数语义；只动 `quarantineForeignOrigin` 里空判的位置。
- 正文判的取值口径不重新设计（空串 ∥ `null` ∥ 缺键算无正文，非空字符串 ∥ 非空内容数组算有正文）：本批只挪判据位置，这个口径的约束力来自需求 §7 的「不得编造占位正文」。

### 设计档落点
- `docs/core/design/AGENT-LOOP.md` §5.5.5 三处：隔离表新增一行（「任一条 assistant 消息无正文、无非空回声、无工具调用」⇒ 整条退出本次请求副本，不看来源、不看改动）；「行序三段」句（来源两行 → 空轮退场 → 补键最后）；判据两段（判据挂消息本身；并进改动分支的写法为何关不住）。
- **无新名**：读数 `droppedEmptyAssistant` 沿用 §5.5.6 已登记项。existing: `thincoder-core/origin-guard.mjs` · name: `droppedEmptyAssistant` · consumers: `logOriginQuarantine` 的 `llm:origin-quarantine` 事件同名字段。
- **需求侧零改**：`docs/core/requirements/AGENT-LOOP.md` §7 已写「请求副本里缺键的 assistant 轮补空串，正文与工具轮都保留；只有无正文、无回声、又无工具调用可退的空轮才整条退出请求副本。不得留下空 assistant，也不得编造占位正文。」本条判据不挂在改动上由它直接推出，缺的只是设计档把判据依据写出来。

### 机制设计
判据在 `quarantineForeignOrigin` 的逐条循环里，读的是该条处理后的 `next`：
1. 正文 = 非空字符串，或非空的内容数组；空串、`null`、缺这个键都算无正文。
2. 回声 = 非空字符串的 `reasoning_content`；工具轮 = 非空的 `tool_calls`。
3. 三者都空 ⇒ 整条退出本次请求副本，读数 `droppedEmptyAssistant` 加一。

判据不读 `originProvider`，也不读这一条这一回有没有被换新对象：它问的是消息内容，不是本轮有没有动作。读入是来源两支处理后的 `next`，所以「异源 `required` 工具轮退掉 `tool_calls` 后既无正文又无回声」这一支也由它收尾（§5.5.5 该行已写明）。

行序：来源两支 → 空轮退场 → 缺键补空串。空轮退场排在补键之前，免得一条将被丢掉的消息先被记一次 `filledMissingEcho`，读数把两件事混成一件。

copy-on-write 不破：第一条被丢掉时 `out = messages.slice(0, i)`，其后未改条目原样 `push`，被改条目 `push` 新对象；入参数组与入参消息对象一条不改，与 §5.5.5 开头「零 IO、不改入参消息对象」一致。

`droppedEmptyAssistant` 已有读者：`logOriginQuarantine` 只在 `strippedEcho` ∥ `retiredToolRounds` ∥ `filledMissingEcho` 三项非零时记事件，空轮退场单独发生时事件仍不写。这是既有读数语义，§1 明列为不改，本批不动它，也不给它加触发。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/origin-guard.mjs | 不拆：内容行 188、单函数 86 行，两条线都不越 |
| docs/batches/2026-11-23-empty-assistant-gate.test.mjs | 不拆；批单测，收口删除 |
```

### 档长判定（先于改动量，尺 = `node` 读 UTF-8 后数 `\n`）
- `thincoder-core/origin-guard.mjs`：内容行 188，未越设计时线 500；单函数 `quarantineForeignOrigin` 跨 86 行（同一尺，从 `export function quarantineForeignOrigin` 到首个独占一列的 `}`），未越 300 行线。处置：不拆，本批在它里面只动空判的位置。
- `docs/batches/2026-11-23-empty-assistant-gate.test.mjs`：内容行 59，处置：批单测按纪律收口删除，不进 `test/`。
- 目录段：`thincoder-core/`（核 agent）、`docs/batches/`（批单测落点）。两档都不越收口线 800，无需正向形方案。

### 验收对照
| # | 要求出处 | 判据（必须成立） | 判读人 |
|---|---|---|---|
| 1 | 需求 `AGENT-LOOP` §7「不得留下空 assistant」 | 请求副本里不存在「无正文、无非空回声、无工具调用」的 assistant 条目；关思考这一档（`thinkingMode` 为假、`enforceEchoKey` 为假）同样成立 | 实施轮（eng-coder §5）实跑批单测，父侧 §6 核读 |
| 2 | 同上 | 有正文的轮与带非空回声的思考轮不被误删：副本里仍能读到它们 | 同上 |
| 3 | 设计 `AGENT-LOOP` §5.5.5 新行 + 行序句 | 读 §5.5.5 的人能答出「一条空轮什么时候退场」，且答案不依赖这次请求有没有改过它 | 设计评审（§3）与父侧 |
| 4 | 设计 `AGENT-LOOP` §5.5.6 | 读数名 `droppedEmptyAssistant` 与规则同处对齐，无第二处表述 | 设计评审（§3） |

判据 1、2 的面 = `node --test docs/batches/2026-11-23-empty-assistant-gate.test.mjs`，三例标题逐字为「关思考打开旧会话：空 assistant 照样退出请求副本（补键行不触发也要退）」「思考开 + 带工具：空 assistant 同样退场，正文轮补空串（回归）」「有非空回声的思考轮不算空：保留」。

破面（应有红）：把判据移回改动分支内，第 1 例读到 `reading.droppedEmptyAssistant` 为 0 且 `content: null` 仍留在副本里。

集成面：`none`——本批不改任何集成用例的业务可观察断言，也不满足新增用例的两个条件（无新产品业务场景、无新生产问题）。RTM 增量 = 无。

### 关键决策（含被否的写法）
- **判据挂消息本身**：依据 §1 已定决定与失效路径（关思考 ⇒ 无补键动作 ⇒ 一条都不算被改 ⇒ 判据挂改动就放行）。被否的写法 = 并进「被改过才换新对象」那条分支，它的持久理由写进设计 §5.5.5 第二段，免得后来的人把它并回去。
- **不挂来源**：空轮与来源无关——同源、无标记、异源三种都可能产出空轮，按来源分只会漏掉前两种。
- **排在补键之前**：否则一条将被丢掉的消息先被记一次 `filledMissingEcho`，读数与日志把「补键」与「退场」混成一件事。
- **不新增读数、不改事件触发条件**：§1 明列不改读数语义；`llm:origin-quarantine` 的触发面留给既有规则。

### 调查行（本轮实读）
- 已查 `thincoder-core/origin-guard.mjs` 全档：空判读处理后的 `next` 的三空，判据句为「const hasContent = (typeof next.content === "string" && next.content !== "")」，位置在来源两支之后、补键之前；`droppedEmptyAssistant` 出现在 `reading` 初值与 `logOriginQuarantine` 两处。
- 已查 `docs/core/requirements/AGENT-LOOP.md` §7：判据要求逐字在档（见上「需求侧零改」）。
- 已查 `docs/core/design/AGENT-LOOP.md` §5.5.5 与 §5.5.6：空 assistant 的规则只住 §5.5.5，读数名只住 §5.5.6，无第二处规则表述。
- 已查 grep「退场|空轮|空 assistant」于 `docs/`：规则命中集中在 `AGENT-LOOP.md` 两节与需求 §7；其余命中同词不同义（`CONTEXT-COMPACTION` 的档位退役、`EDIT` 的空串行）。
- 数据面：无数据断言——判据口径与规则全由代码与两份文档判定，不需要读真机数据。

### 上抛项
- [知会] 实施面早于设计面：本轮实读时 `thincoder-core/origin-guard.mjs` 已带本批判据，且该档在 `git status` 里属未跟踪（整档没有基线），无法用 diff 证明改动前后；§5 仍为空。本批实施轮因此是核盘轮而非改码轮，处置权在父侧。这一条不改变本设计内容，也不需裁决。
- 未决（open）项：无。§5.5.6 那条用户可见说明行的载体 `open` 属既有开放项，不在本批覆盖面，也未因本批改变。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §5.5.5 隔离表 `无标记（旧线未补到来源）` 行「仍受下方补键行约束」 |
    | 2 | 🟡 | New | §5.5.5 新行「读数记 `droppedEmptyAssistant`」 vs `logOriginQuarantine` 的 `if (strippedEcho === 0 && retiredToolRounds === 0 && filledMissingEcho === 0) return` |
    | 3 | 🟡 | New | §2「验收对照」判据 2 + 批单测 `oldLine()` 无 `tool_calls`、`empties()` 用 `content.trim()` |
    | 4 | 🟡 | New | §2「档长判定（先于改动量，尺 = `node` 读 UTF-8 后数 `\n`）」 vs `CODE-TIER.md` §7「只由 `countContentLines` 计算」 |
    | 5 | 🟡 | New | §2「集成面：`none`…RTM 增量 = 无。」 |
    | 6 | 🟡 | New | §2「调查行（本轮实读）」 |
    | 7 | 🟡 | New | §2「上抛项」「实施面早于设计面」 |
    | 8 | 🔵 | New | §1「可能撞 `assistant must not be empty`」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 7 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

- **批准**：用户 2026-11-23 04:56 回「修」，批准把空 assistant 的删除判据提出 `if (changed)`。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**：#2648 的空 assistant 退场判据位于 `quarantineForeignOrigin` 的逐条循环里、`if (changed)` 之外：读处理后的 `next`，无正文（空串 ∥ `null` ∥ 缺键 ∥ 空数组）、无非空回声、无工具调用 ⇒ 整条退出本次请求副本，读数 `droppedEmptyAssistant` 加一；行序 = 来源两支 → 空轮退场 → 缺键补空串。

§2 上抛项所述「实施面早于设计面」经本轮复核成立：该判据在我接手时已在盘，`git status` 里 `thincoder-core/origin-guard.mjs` 属 Untracked（整档无基线），故本轮是核盘 + 补齐验证面，不是改码轮。

### 本轮实际改动

| 文件 | 改动 | 理由 |
|---|---|---|
| `thincoder-core/origin-guard.mjs` | ① 模块头注「隔离表（§5.5.5）」补一行空轮退场，并补一句「行序 = 来源两支 → 空轮退场 → 缺键补空串」；② 空判里 `hasEcho0` / `hasTools0` 改名 `hasEcho` / `hasTools` | 头注自称隔离表却缺本批新增那一行，只读头注的人答不出「空轮何时退场」（审计与代码评审各提一次）；`0` 后缀不表意 |
| `docs/batches/2026-11-23-empty-assistant-gate.test.mjs` | ① 探针 `empties()` 去 `content.trim()`、补「非空内容数组算有正文」一支；② `oldLine()` 增一条内容数组正文轮，第 1 例增数组保留断言；③ 第 2 例 `filledMissingEcho` 由 1 改 2（两条正文轮各补一个空串键）；④ 第 1、2 例增 `deepEqual(messages.map(role))` 序列断言；⑤ 增第 4 例「异源 required 工具轮退掉 tool_calls 后既无正文又无回声：整条退出请求副本」 | ①③ 让探针逐字对齐设计判据；② 判据 2「有正文的轮不被误删」在内容数组那一支原本零断言；④ `empties()` 复制判据、对副本形状不设上界，多删 user/tool 消息不会被任何断言发现；⑤ 设计 §5.5.5 明写「异源 `required` 工具轮退掉 `tool_calls` 后既无正文又无回声」由空轮判据收尾，而原三例的 provider 与消息来源全部同名（`foreign` 恒假），这条接缝照不到 |

**越出文件清单的改动**：无。两个清单外临时探针（`.tmp/origin-guard.broken-probe.mjs`、`.tmp/broken-probe.test.mjs`）是破面验证的生成物，跑完已删，未留盘。批单测加了一例，超出 §2「三例标题逐字」那份验收面的字面范围，属判据 1 接缝的必要覆盖，处置权在父侧。

### 验收对照（§2 四行）

| # | 判据 | 状态 | 证据 |
|---|---|---|---|
| 1 | 请求副本不存在「无正文、无非空回声、无工具调用」的 assistant；关思考这一档同样成立 | ✅ Done | 批单测第 1 例（`thinkingMode: false`、`enforceEchoKey` 假）绿：`empties(messages).length === 0`、`droppedEmptyAssistant === 1`、`filledMissingEcho === 0`；破面下该例转红「空 assistant 不得上街 1 !== 0」 |
| 2 | 有正文的轮与带非空回声的思考轮不被误删 | ✅ Done | 第 1 例断言字符串正文轮与内容数组正文轮都在副本里，`deepEqual(roles)` 与 `["user","assistant","assistant","user"]` 相等；第 3 例断言带 `reasoning_content: "原文"` 的 assistant 保留 |
| 3 | 读 §5.5.5 能答出空轮何时退场，且答案不依赖这次请求有没有改过它 | ✅ Done | 设计 §5.5.5 有该行（「这一行不看来源，也不看这条消息这一回有没有被改过」）、行序句与「另一种写法」的反面理由；§3 设计评审 pass |
| 4 | `droppedEmptyAssistant` 与规则同处对齐，无第二处表述 | ✅ Done | 设计 §5.5.5 判据行与 §5.5.6 读数行各一处；代码里 `reading` 初值、退场处、事件字段三处，无第二处规则表述 |

### 验证命令与读数

- `node --test docs/batches/2026-11-23-empty-assistant-gate.test.mjs` → tests 4 · pass 4 · fail 0。
- 破面（应有红）：把空判块原样移回 `if (changed)` 分支、生成 `.tmp` 副本跑同一测试 → 第 1 例红「空 assistant 不得上街 1 !== 0」，第 2 例红「两条正文轮各补了一个空串键 3 !== 2」；第 3、4 例仍绿（第 4 例测的是异源退轮接缝，本身要 `changed`，不承担破面）。探针文件已删除。
- 相关集成用例回归（本批不改其断言）：`test/integration/provider-origin-guard.test.mjs` 1 pass；`test/integration/reasoning-echo-tool-round.test.mjs` 1 pass；`test/integration/deepseek-echo-full-history.test.mjs` 4 pass。
- 档长（尺 = `thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `countContentLines`，CODE-TIER §7）：`thincoder-core/origin-guard.mjs` 内容行 190、函数 `quarantineForeignOrigin` 跨 86 行；批单测内容行 79（收口随批删除）。均未越设计时线 500 与收口线 800。
- 集成面：`none`——本批不改任何集成用例的业务可观察断言，无新产品业务场景、无新生产问题；RTM 增量 = 无。
- `doc_check(mode:"gate")`：`DOC-CHECK GATE: PASS`（受检对象只有批次记录，批档整档不判；本轮没有写任何状态档 .md，故这一行表示「判域内无物可判」，不是「判过且清白」）。

### 审计与评审轮次

| 轮 | 方式 | 结果 |
|---|---|---|
| 内部发散审计 | explore 只读子代理，对照 §2 与设计 §5.5.5 / §5.5.6、需求 §7 | `VERDICT: clean`；🔴 0 · 🟡 0 · 🔵 3（清单外临时探针已清、判据 2 缺内容数组断言、头注读数措辞）；前两项本轮修掉，第三项见下「落地核对」 |
| 代码评审 第 1 轮 | advisor `type:"code"` | `VERDICT: pass`；🔴 0 · 🟡 2 · 🔵 3（头注隔离表缺行、批单测无外源路径、`empties()` 无上界、`hasEcho0` / `hasTools0` 命名、§5 空档协调项） |
| 自修 第 1 轮 | 按上述五条改两个文件 | 头注补行、加第 4 例、加序列断言、改名；§5 协调项留父侧 |
| 代码评审 第 2 轮 | advisor `type:"code"`，只核第 1 轮处置 | `VERDICT: pass`；Fixed 4 · Accepted 1 · 未决 0 |
| 终端状态 | — | `clean` |

**落地核对**：`docs/core/design/AGENT-LOOP.md` §5.5.6「隔离读数非零时，读数所在的那个构造点自己记一条 `llm:origin-quarantine` 事件」与代码 `logOriginQuarantine` 的实际触发（「`strippedEcho` ∥ `retiredToolRounds` ∥ `filledMissingEcho` 三项非零」）不一致：本批「空轮单独退场、其余读数为零」这一档不写事件；`thincoder-core/origin-guard.mjs` 头注「读数非零时记 `llm:origin-quarantine`」同形。

§2 明列本批不改读数语义、也不给事件加触发，故本轮不动代码与设计档，只把这一句逐字记在这里，由收口判「代码错」还是「目标该改」。除此之外，本批落盘没有让设计档任何一句失真。

**批单测与集成套**：本批单测文件 = `docs/batches/2026-11-23-empty-assistant-gate.test.mjs`（4 例，收口随批删除）；集成套用例增删 = 无。

## §6 验证与收口（父代理）

## 验证与收口（2026-11-23 05:12）

### 交付面

`thincoder-core/origin-guard.mjs` 的 `quarantineForeignOrigin` 里，空 assistant 的退场判据已移到 `if (changed)` 之外，行序 = 来源两支 → 空轮退场 → 缺键补空串；读处理后的 `next`，无正文（空串、`null`、缺键、内容数组为空）、无非空回声、无工具调用 ⇒ 整条退出本次请求副本，`droppedEmptyAssistant` 加一。

### 收口读数

- 批单测：`node --test docs/batches/2026-11-23-empty-assistant-gate.test.mjs` → tests 4 / pass 4 / fail 0。
- 破面（自带失败侧）：把空判块移回 `if (changed)` 后同一测试两例转红（「空 assistant 不得上街 1 !== 0」「两条正文轮各补了一个空串键 3 !== 2」）。
- 相邻集成回归：`provider-origin-guard` 1 pass · `reasoning-echo-tool-round` 1 pass · `deepseek-echo-full-history` 4 pass。
- 档长（尺 `countContentLines`）：`origin-guard.mjs` 190 行、函数 86 行；批单测 79 行，均未越线。

### 父侧裁定的三项

1. **多出的第 4 例接受**：它覆盖「异源 `required` 工具轮退掉 `tool_calls` 后既无正文又无回声」这条接缝，属判据 1 的必要覆盖。
2. **实施面早于设计面的记账**：判据先于设计落盘，`origin-guard.mjs` 在 `git status` 里是 Untracked、无基线，本轮只能用「盘上现状与设计一致 + 破面转红」证明，不能用 diff 证明。这一点如实记在此处，不写成按序实施。
3. **读数事件缺口（不在本批域，交后续处置）**：设计 §5.5.6 写「隔离读数非零时…记一条 `llm:origin-quarantine` 事件」，而代码 `logOriginQuarantine` 只在 `strippedEcho` / `retiredToolRounds` / `filledMissingEcho` 三项非零时触发——**只退空 assistant 的请求不写事件**。§2 明列本批不改读数语义、也不给事件加触发，故代码与设计档本轮都不动；这条缺口报给用户决定是否另立台账条目。

### 记录面瑕疵

§2 的「受影响文件（机读清单）」没列 `docs/core/design/AGENT-LOOP.md`，而 §2「设计档落点」写明要改它——设计席的笔，本批不动，随批档留证。
