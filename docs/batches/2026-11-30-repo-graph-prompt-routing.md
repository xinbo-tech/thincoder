# 2026-11-30 · repo-graph-prompt-routing
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-30 · 来源 = 会话用户复盘「repo_graph 使用率」诊断授权（2026-11-30）：落三处提示层小修 —— ①grep 工具描述改写 ②common.md 工具路由补 symbol ③tool-operations.md 加 grep/图谱分界句。
> 台账 = #95（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-30
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = c8b6b1240b946865a965916e591500e550dafcb7
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

批级授权 = 会话用户 2026-11-30 15:06「开」（AUTO 模式）。改动前已整档读入三份目标档 + 两份 REPO-GRAPH 权威档（需求 40 行 ∥ 设计 98 行，含 F4/F6 与 §4/§6 现行契约）。

**目标**：提高 `repo_graph` 使用率 —— 不再堆规则（提示层已有 15+ 处在推），只修三处具体的反向拉力：

1. **tool-grep.md 注意区**：grep 工具描述「用它找用法、定义与模式」在邀请用 grep 查定义 —— 改为字面词穷尽清单 + 结构问题先手图谱的分界句（grep 答「在哪」，图谱答「是什么、归谁、连着谁」）。
2. **common.md 工具路由**：动作清单 `context|impact|overview|outline|refs` 漏 `symbol`（追定义与调用方最常用）—— 补齐六动作。
3. **tool-operations.md 代码库探索顺序节**：先手链后补「grep vs 图谱」分界尺一句。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/knowledge/tool-grep.md | 注意区分界句改写 |
| thincoder-core/prompts/common.md | 工具路由行补 `"symbol"` |
| thincoder-core/prompts/knowledge/tool-operations.md | 探索顺序节加分界尺句 |

不碰：工具实现代码、六动作行为、其余 12+ 处已一致的路由规则（不再堆密度）。

**验收**：三处改后 grep 验证新句在盘；doc_check gate PASS；纯提示词文案，零行为面，无单测新增。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔵 | New | thincoder-core/prompts/knowledge/tool-grep.md 注意区「用它做**已知字面词的全仓穷尽清单**（错误码、字符串常量、注释里提到的词、配置键）；找定义/用法/调用方等**结构归属**问题先手 `repo_graph(symbol|context|impact)`」—— 反向拉力①（grep 工具描述抢活）已按会话复盘原话落词，旧句「用它找用法、定义与模式」全仓（含 prompts 全层，批档目录除外）grep 零命中，无残留 |
| 2 | 🔵 | New | thincoder-core/prompts/common.md「## 工具路由」行「统一用 `repo_graph(action="context"\|"impact"\|"overview"\|"outline"\|"refs"\|"symbol")`」—— 反向拉力②（动作清单漏 symbol）已补齐六动作，与 docs/core/design/TOOLS.md §7.2 六动作契约（context/impact/overview/outline/refs/symbol）逐一对齐 |
| 3 | 🔵 | New | thincoder-core/prompts/knowledge/tool-operations.md「### 代码库探索顺序」节「分界尺：grep 答「在哪」（已知字面词要全部出现点/定义行）；`repo_graph` 答「是什么、归谁、连着谁」（结构、归属、上下游与影响面）」—— 反向拉力③已落词，与 tool-grep.md 新句的分界语逐字同源 |
| 4 | 🟡 | New | tool-grep.md 新句「找定义/用法/调用方等**结构归属**问题先手 `repo_graph(symbol|context|impact)`」与 tool-operations.md「分界尺」句为同一分界机制的两处活描述，措辞相近但详略不同（一处带「已知字面词/错误码/字符串常量」例举，一处带「结构、归属、上下游与影响面」扩写）—— 属跨文件滞后型文档状态矛盾，报而不改（评审只读）；未升级 🔴 的理由：两句不冲突、指向同一工具分工，不构成同一机制两处写法互相矛盾的归属歧义 |
| 5 | 🟡 | New | 批次档 §4 声称「三处新句 grep 落盘核对见上」，但 §4 实施记录逐字引用的是**改写前的旧句原文**（「原「用它找用法、定义与模式；按文件名找文件用 glob。」→ 改写为…」）而非落盘后现行句的完整原文 —— 验证声明与 §4 记档内容之间有表述缝隙（verification is claimed but the recorded text is the old wording）；要求：补一行落盘后现行句的逐字引用，使核对面不再是改写前状态 |
| 6 | 🔵 | New | thincoder-core/prompts/knowledge/tool-operations.md「### 代码库探索顺序」先手链「`repo_graph(action="overview"\|"context"\|"outline")` → `read` … → `doc_search` / `code_search` / `grep`」与 common.md 工具路由行六动作枚举存在枚举面不一致（一条仅列三动作、另一条列六动作）—— 属分界尺句落点外的既有枚举差异，非本批引入，不要求本批修，仅在后续触碰该节时对齐 |

VERDICT: pass

计数：🔴 0 · 🟡 2 · 🔵 4

### 轮次 2（主 agent）

### 评审轮次 1（advisor code review · 2026-11-30）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🔵 | 落词核实 | tool-grep.md 新句在盘，旧句全仓零残留 |
| 2 | 🔵 | 落词核实 | common.md 六动作与 TOOLS.md §7.2 契约对齐 |
| 3 | 🔵 | 落词核实 | tool-operations.md 分界尺与 tool-grep.md 同源 |
| 4 | 🟡 | 报而不改（裁决接受） | 两处分界句详略不同但不冲突 |
| 5 | 🟡 | 已修复 | §4 补落盘后现行句逐字引用 |
| 6 | 🔵 | 留档 | 先手链三动作枚举差属既有，非本批引入 |

计数：🔴 0 · 🟡 2（1 修 1 裁决）· 🔵 4

VERDICT: pass

## §4 用户批准（主 agent）

实施记录（2026-11-30）：
- `prompts/knowledge/tool-grep.md` 注意区 L22：原「用它找用法、定义与模式；按文件名找文件用 `glob`。」→ 改写为「用它做**已知字面词的全仓穷尽清单**（错误码、字符串常量、注释里提到的词、配置键）；找定义/用法/调用方等**结构归属**问题先手 `repo_graph(symbol|context|impact)`（grep 答「在哪」，图谱答「是什么、归谁、连着谁」）；按文件名找文件用 `glob`。」—— 分界尺按会话复盘原话落词，与设计档 §4 六动作现行契约一致（F4 未再改，本批零需求/设计档改动）。
- `prompts/common.md` 工具路由 L253：动作清单补 `"refs"|"symbol"` —— 六动作对齐 TOOLS.md §7.2（上上批已补全的枚举）。
- `prompts/knowledge/tool-operations.md` 代码库探索顺序节：先手链后加「分界尺」一行 —— grep 答「在哪」（已知字面词要全部出现点/定义行）；`repo_graph` 答「是什么、归谁、连着谁」——「某个东西/角色怎么工作」类问题由图谱起手，grep 只做定位收尾。

验证：doc_check gate PASS（三档受判零命中）；三处新句 grep 落盘核对见上。零行为面改动（纯提示词文案），无单测新增；无既有测试断言这三句原文（tool-grep/tool-operations 均为 knowledge 主题，加载面为动态取回）。

评审响应（2026-11-30）：
- 🟡#5 成立 → 补一行落盘后现行句逐字引用：tool-grep.md L22 现行句 = 「- 用它做**已知字面词的全仓穷尽清单**（错误码、字符串常量、注释里提到的词、配置键）；找定义/用法/调用方等**结构归属**问题先手 `repo_graph(symbol|context|impact)`（grep 答「在哪」，图谱答「是什么、归谁、连着谁」）；按文件名找文件用 `glob`。」（grep 落盘回执逐字抄）。
- 🟡#4（两处分界句详略不同）→ 接受评审裁决「报而不改」：两句不冲突、同一分工机制两处各按其节详略，属合理多面描述。
- 🔵#6（tool-operations 先手链三动作 vs common 路由六动作枚举差）→ 既有差异非本批引入，留档，后续触碰该节时对齐。

## §5 实施记录（实施者：主 agent ∥ coder）
## §6 验证与收口（父代理）

### 验证与收口结论（2026-11-30）

- 三处提示层文案全部落盘并经 grep 核对（§4 现行句逐字引用）；doc_check gate PASS；独立代码评审一轮 pass（0 🔴）。
- 改动面：tool-grep.md / common.md / tool-operations.md 三档，纯提示词文案，零行为面；无单测新增（无行为可测）。
- 单元测试临时文件：本批未创建任何测试文件。
- 收口证据：三处反向拉力（grep 描述抢活 ∥ 动作清单漏 symbol ∥ 缺分界尺）全部消除，分界尺两处同源落词；评审 #5 表述缝隙已补，#4/#6 裁决留档。
