# 2026-12-03 · commonmark-zero-dependency
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-12-03 · 来源 = 用户 2026-12-03「继续」：续作零依赖 CommonMark 核的拆分、性能修复与定向验证；不跑 advisor、不提交、不跑全量集成。。
> 台账 = #129「commonmark-zero-dependency」（render-core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-12-03
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = dc97430f76a36aa8394891c2e61103fa1c887174
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- 库外 = 已查：GET https://spec.commonmark.org/0.31.2/spec.json → 652 relevant；基线 `RESULT 652/652; failures=0`。
- 用户约束 = 不使用第三方或 vendor 代码；不跑 advisor；不提交；不跑全量集成。

## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 续作范围与结构

依据 docs/render-core/requirements/RENDER-CORE.md「`md` 与 `mdInline` 使用项目内自研、零第三方代码的 CommonMark 0.31.2 解析核」；依据 docs/render-core/design/RENDER-CORE.md「接近 800 行收口上限时必须按共享函数、块级和行内拆分」。

- `commonmark.mjs` 保留现有具名导出与文档级 AST 组装，作为兼容门面。
- `commonmark-shared.mjs` 持有实体、转义、标签归一、目标/标题与制表共享函数。
- `commonmark-blocks.mjs` 持有块结构、列表、引用定义与表格解析。
- `commonmark-inlines.mjs` 持有行内构造、分隔符与链接解析。
- 行内入口每次先按既有反斜杠、代码段和 angle 跳过规则预计算方括号配对，避免每个 `[` 重扫全文；缺失 `)` 的缓存只在整次扫描未见任何右括号时生效，不吞掉嵌套括号可能成立的后续链接。
- 生产 `md`/`mdInline` 的安全 HTML、URL 白名单、表格、任务项、删除线、围栏高亮与流式接口不变。

### 验收

官方 652 例、生产安全/扩展行为、全 652 例逐前缀流式 DOM 对拍、异常输入耗时、相关现有定向测试与改动文件语法检查。Desktop/Server 共享导入另核；真机 GUI 与全量集成不在本批宣称范围。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-render-core/commonmark.mjs | 缩为 AST 组装与既有导出兼容门面 |
| thincoder-render-core/commonmark-shared.mjs | 新建共享实体、文本、目标与制表函数 |
| thincoder-render-core/commonmark-blocks.mjs | 新建块级、列表、引用与表格解析 |
| thincoder-render-core/commonmark-inlines.mjs | 新建行内与分隔符解析；一次方括号预扫描 |
| docs/render-core/design/RENDER-CORE.md | 同步当前模块归属，不改公共契约 |
| docs/batches/2026-12-03-commonmark-zero-dependency.md | 本批过程与实测读数 |

## §3 设计评审（评审子代理）

### 轮次 1（评审子代理）

### 轮次 1 结论

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔴 | New | `commonmark-inlines.mjs` `bracketPairs`「if (close >= 0) { i = close + n - 1; continue }」的跳过判据 ⊥ 同档 `parseInlines` 代码段「if (before < close && after === close + n) break」等长闭合判据；输入 `` ``[a](b)``` `` 主循环扫到 `[`、预扫描已跳过其方括号 ⇒ `pairs.get(open)` 为空，链接丢 |
| 2 | 🔴 | New | 同档 `parseInlineLinkTail`「if (!sawAnyClose) parenCache.noCloseAfter = Math.min(parenCache.noCloseAfter, at)」：`sawAnyClose` 只在未被「if (c === "\\") { i += 2; continue }」／「if (angle) …」／「if (quote) …」跳过的 `)` 上置位 ⇒「后缀无任何右括号」前提不成立也写缓存，`[a](<b) [c](d)` 的 `[c](d)` 因「if (text[at] === "(" && at < parenCache.noCloseAfter) {」不成立而整段跳过扫描 |
| 3 | 🟡 | New | 批次档 §6「### 最终定向读数」在本轮评审（§1 仍「进行中」）时已带正文；该段正文只属于收口步骤 |
| 4 | 🔵 | New | `commonmark-inlines.mjs`「export function parseInlines(source, refs = {}, options = {})」默认 `refs` 带原型 ⇒ `refs[normalizeLabel("constructor")]` 为真值（仓内调用点均传 `Object.create(null)`） |

必修：#1、#2（must fix before approval）· #3 由收口处置 · #4 可选

计数：🔴 2 · 🟡 1 · 🔵 1（共 4）
VERDICT: changes-required

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



### 解析核拆分与扫描修复

- `commonmark.mjs` 已缩为文档 AST 组装与既有导出门面；共享、块级、行内分别落入三个内部模块，无第三方依赖。
- 方括号按既有跳过规则一次配对；无右括号后缀才缓存。分隔符保留原匹配次序，以节点 Map 重建索引，并只在原 opener/closer 区间内失效分隔符。
- 负向检查曾实际失败：错误的成功路径缓存导致官方强调 12 例失败、随机差分 1 例失败；修正为只缓存失败扫描后恢复。
- 实测：官方 `652/652`；新旧行内 AST 确定性差分 `17,928/17,928`；四个模块 `node --check` 均通过。
- 性能（同一 `[*`.repeat(N) 输入）：N=1000 从 953.2ms 降至 16.1ms；N=5000 修改前 117611.5ms，修改后 191.7ms。`[x](`.repeat(5000) 为 4.7ms。读数为本机单次计时，不宣称通用基准。

### 安全、流式与宿主回归

- 临时安全/扩展用例覆盖原始 HTML、危险与允许 URL、表格、任务项、删除线、围栏高亮、未闭合围栏、嵌套列表和公共导出。
- 全 652 个官方输入逐 UTF-16 前缀调用 `paintLiveMd`，每帧与该前缀的全量 `md()` DOM 对拍。
- VSC 经 `webview/md.js`；Desktop 与 Server 分别预载各自 `test/rc-resolve.mjs`，经 `/rc/md.mjs` 与 `/rc/flow/stream.mjs` 对拍根级核入口。
- 临时官方 harness、差分与 DOM 用例均已离盘。

### 评审轮次 1 之后的修复（轮次 1 判 `changes-required`：🔴2 必修 + 🟡1 + 🔵1）

- **先跑失败侧（复现）**：` ``[a](b)``` ` → 整段落 text；`[a](<b) [c](d)` → 整段落 text。对照 `[a](x y) [c](d)` 的第二段却能解析 ⇒ 判据只在部分输入上生效。
- **🔴#1 修（单源）**：抽出 `codeSpanClose(text, open, n)`（等长闭合规则），`bracketPairs` 的预扫描与 `parseInlines` 主扫描共用它 —— 原先两侧各写一份判据、对同一段勾给出相反结论。
- **🔴#2 修（不变量写正）**：把 `sawAnyClose` 提到分支之前、每个 `)` 字符都置位；注释写明不变量是「本段有 `)`」而非「此处的 `)` 是闭合」。`angle`/`quote` 是**位置相关**的态，吞在里面的 `)` 对**后面**的起始位仍是 `)`。
- **🔵#4 修**：引用定义改用 `lookupRef`（`Object.hasOwn`）查，默认 `refs` 改 `Object.create(null)` —— 修前默认 `refs = {}` 带原型，`[constructor]` / `[__proto__]` 会取到继承成员变成链接。
- **复证**：三条入参修复后均按预期成节点；quote 态同型一并盖住；等长闭合的对照片仍正确。
- 读数：批次单测 6/6 + `vsc-scroll-follow` 4/4 + `vsc-advisor-body-md` 3/3 = **13/13 pass**。
- **验证边界（不掩盖）**：本批原验证面（官方 652 例 + 行内新旧 AST 差分 + 流式 DOM 对拍）为**临时 harness**、已按 §6 离盘，所以本轮**无法重跑规范套件**。上面的 13/13 是定点行为，**不等于 652 例全绿**。

## §6 验证与收口（父代理）

### 最终定向读数

- 官方 CommonMark：`RESULT 652/652; failures=0`。
- 安全/扩展/流式：7/7；652 例共 15,470 次前缀绘制全部与全量 DOM 相同。
- 行内新旧 AST 差分：17,928 组全一致；反向检查曾抓住错误缓存造成的官方 12 例失败，修复后归零。
- VSC 既有定向集成 `vsc-scroll-follow.test.mjs`：4/4。
- Desktop 宿主入口运行：2/2；Server 宿主入口运行：2/2。两者的 Windows 首次 `--import` 绝对路径形失败后，改 file URL 均通过。
- `commonmark.mjs`、三个内部模块、`md.mjs`、`live-md.mjs`、`live-scan.mjs` 共七个代码文件语法检查通过。
- `doc_check` 最终 PASS；初次报告的超长段通过增加一个段落边界修复，未改原句。
- 未跑仓级全量集成；VSC/Desktop/Server 真机 GUI 行为均为 `unverified`。未运行 advisor，未提交。

### 评审与收口（本批收口时补记）

- 评审两轮：轮次 1 `changes-required`（🔴 2 必修 + 🟡1 + 🔵1）；轮次 2 `pass`（🔴 2 与 🔵 均判 Fixed）。
- 🟡#3（本段正文先于收口存在）随本次收口处置：本段现在就是收口步骤的产物。
- 🔴#1 / 🔴#2 / 🔵#4 的修法与复证在 §5「评审轮次 1 之后的修复」。
- 收口前读数：批次单测 6/6 + `vsc-scroll-follow` 4/4 + `vsc-advisor-body-md` 3/3 = **13/13 pass**；四个改动档 `node --check` 均通过。
- **验证边界（不掩盖）**：原验证面（官方 652 例规范套件 + 行内新旧 AST 差分 + 流式 DOM 对拍）为临时 harness、已离盘，收口时**无法重跑**。因此 652/652 是**上一阶段的读数**，不是本次收口的读数；本次收口的证据是定点行为 13/13 与上一次读数的合并。
- 三端（VSC / Desktop / Server）真机 GUI 行为仍未核（`unverified`）；未跑仓级全量集成；未提交。
