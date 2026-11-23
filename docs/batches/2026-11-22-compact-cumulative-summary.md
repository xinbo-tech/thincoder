# 2026-11-22 · compact-cumulative-summary
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 00:02 原话「开工」；需求来自同会话三轮裁定：压缩摘要累积化（A 合并式单份）、输出长度目标与预算算式不变、上一份摘要位置写死、SUMMARIZE_PROMPT 补「约束」条。
> 台账 = #2627（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 89694e4ed1d62c5a090f1a5c93af925f5134ef7e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2627

### 现状与目标

- 现状（滚动）：第二次压缩时 `flat = flattenHistory(agent.history)` 已不含上一份摘要；摘要住 `agent._inject` 的 `compaction-summary` 格，而 `flattenHistory` 只读 `history[i].messages`；写面 `setInject` 覆盖同格。三项合起来 ⇒ 第一次压掉的整段在第二次压缩后既无原文、也无代表。
- 需求依据：`docs/core/requirements/CONTEXT-COMPACTION.md` §4 原文「它代表被摘要覆盖的那段最早历史，位置必须与这个语义一致」——该句只对第一次压缩成立，所以本批是落实既有需求，不是新增语义。
- 本批目标 = 下表三条需求，加 `SUMMARIZE_PROMPT` 一条补条。

### 三条需求面（用户裁定）

| 项 | 内容 | 硬约束 |
|---|---|---|
| 累积 | 上一次摘要全文并入摘要请求的输入，产出仍是一份 | 输出长度目标不随累积次数增长 |
| 位置 | `system` 之后、中段消息之前 | 需求定死，设计不得改判 |
| 约束 | `SUMMARIZE_PROMPT` 补一条：保留用户明说的禁止面、允许面、优先顺序、暂缓项 | 与「设计决策」分开，不并入未决项 |

### 研究与取证

- 库内 = 已查：「SUMMARIZE_PROMPT」→ `thincoder-core/context.mjs` 九条全文，逐条比对无边界、约束、范围、禁止、排除的语义条。
- 库内 = 已查：「compactionSummary = |_compactCheckpoint =」→ 摘要只写 `_inject` 格与 `_compactCheckpoint`，不落 `agent.history`。
- 库内 = 已查：「compressIfNeeded|runCompactionCheck」→ 阈值、越窗守冲、`context` 工具主动三入口全汇到 `compressIfNeeded`，共用同一份 `SUMMARIZE_PROMPT`。
- 库内 = 已查：「约束|SUMMARIZE_PROMPT」在设计档 → 第 1232 行「SUMMARIZE_PROMPT 保留当前任务、决策、文件、未决和约束」，与代码不符（文档缺陷，本批一并修）。
- 库内 = 已查：「累积|上一份|继承|二次摘要」→ `docs/` 零命中，即该语义从未在需求或设计层登记。
- 库内 = 已查：旧批档 `2026-11-18-remove-summarize-prompt.md` §1 → 那批的裁定是「回退到旧句」，并认定需求 §4「摘要保留当前任务、设计决策、文件、未决点和约束」为「简单、正确，不肇事」，与本批一致，无翻案。
- 库外 = B 类：改动面 = `thincoder-core/compress-form.mjs`、`thincoder-core/context.mjs`、`docs/core/requirements/CONTEXT-COMPACTION.md`、`docs/core/design/CONTEXT-COMPACTION.md`；外部断言 = 零。

### 已定决定

- **已定决定**：压缩摘要改为累积——上一次摘要全文并入摘要请求的输入，产出仍一份；输出长度目标不随累积次数增长；压缩链预算算式不动 · 依据：「A 合并式单份：上一份摘要全文并入压缩请求输入，输出仍一份（现验收『只留一份』不变，最小改动）」与「长度规划不要变，别瞎扣了，不管之前是多少，压完了都那样。否则只要岂不是越变越长？不要让设计瞎折腾」 · 时间：2026-11-22 00:02
- **已定决定**：上一次摘要的位置写死为 `system` 之后、中段消息之前，由需求定死、设计不得改判 · 依据：「位置正确，不要让设计取判断，需求就定死。」 · 时间：2026-11-22 00:02
- **已定决定**：`SUMMARIZE_PROMPT` 补一条「约束」，定义为用户明说的禁止范围、允许范围、优先顺序与暂缓项，按原话保留、不并入未决项 · 依据：「3.同源什么缺陷？这个要跟我详细解释。」经解释后并入本批，并以「开工」批准含该条的草案 · 时间：2026-11-22 00:02
- **已定决定**：本批范围 = 上述三条；先改需求文档，经用户确认后才派设计 · 依据：「开工」 · 时间：2026-11-22 00:02
- 三条裁定的原话在同一会话内、开工之前给出；会话未逐条留时间戳，统一取开工时刻。
- **作废链**：①「约束要求写在 `focusBlock` 分支是缺陷」——用户指出 `focusBlock` 本就是主动压缩的功能，被动压缩没有 focus 输入，该归因不成立；缺陷仅为 `SUMMARIZE_PROMPT` 九条缺「约束」条。
- **自动推进**：未授权 · 依据：用户「开工」只授权开批与改需求文档，未授权评审与实现连跑 · 时间：2026-11-22 00:02

- **已定决定**：需求文档 §4 三条与 §10 两条验收经用户确认，作为设计输入定稿；`doc_check gate` 在该档返回 `PASS` · 依据：「确认」 · 时间：2026-11-22 00:06
- 留给设计的开放点：上一次摘要在消息序里是**独立一条**（与装配序里的摘要格同角色）还是**并进中段第一条**，需求未写死。交设计定，并须在设计档写出理由与对缓存前缀的影响。

- **已定决定**：接受设计的 D-6（`SUMMARIZE_PROMPT` 除约束条外再补一句合并义务：把旧笔记的事实折进新笔记、不并列两份）· 依据：「产出的合并摘要仍只有一份，且能回答只在第一次压缩前出现过的事实」（需求 §10 第二条验收；无合并义务则该验收不可判）· 时间：2026-11-22 00:14
- 设计内容验证（主 agent，读文件非读报告）：需求 §4 三条与 §10 两条在设计与 §10 验证节各有落点；接口契约 `buildCompressMessages(..., previousSummary)` 必填无默认，与「不替调用方决定」一致；两个调用点同改。
- 待修三处（不阻塞设计结论）：① §2 行数读数 25 / 399 / 167 与实测 `[System.IO.File]::ReadAllLines().Count` = 24 / 398 / 166 每档差 1，需换成可复现命令与读数；② §2 排除面只写 `thincoder-desktop/dist-r3|r4`，实测另有两份 `.thincoder/tmp` 副本含同名符号；③ 既有坏引用：`thincoder-core/context.mjs` 注释指向 `compress-form.test.mjs`，该档不存在。

- **已定决定**：子代理压缩与本批同线，不为 depth>0 单开分支；`thincoder-core/context.mjs` 一处调用覆盖主 agent 与全部子代理 · 依据：「同就同吧，好像也没啥不合理的。」 · 时间：2026-11-22 00:19

### fix round 1 指令（评审 5 条 + 父侧 2 条，共 7 项）

评审的建议栏是评审者的意见，本批已逐条裁定为「接受」，按下列落点执行，不要另行取舍。

- 1（合并义务载体缺失）：§6.2「一次只出一份」写明这句进 `SUMMARIZE_PROMPT`，不是只写在设计档里；并说明它与提示词既有第 4 条「Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity」的关系。
- 2（降级覆盖）：§6.2「降级文本照给、不分支」补写：`applyCompression` 无条件写 `agent._compactCheckpoint`，降级会把上一份成功摘要覆盖成 `FALLBACK_COMPACTION_SUMMARY`；写明为何不分支、代价是什么。
- 3（集成 delta）：§2 点名 `CLI 56-1`——本批改后它必须仍通过。
- 4（蒸馏理由引用过宽）：§2 改引需求 §4 的累积射程，不引 §7 整节。
- 5（C4 验收用读数式判据）：§2 的 C4 改成取值断言：`SUMMARY_TOKEN_ESTIMATE` 与 `COMPACTION_SUMMARY_TOKEN_ESTIMATE` 仍为 1000，`tailBudgetTokens` 算式不新增扣减项。
- 6（行数读数不可复现）：§2 改为 `24 / 398 / 166`（尺 = `[System.IO.File]::ReadAllLines().Count`）；排除面补一句：`.thincoder/tmp` 下另有 `desktop-core-materialized-0.10.9` 与 `head2618b` 两份副本含同名符号。
- 7（角色面未写）：§6.2 接口契约加一句：`system` 取该 agent 在 run 起点装配的那一份（九个场景各不相同），本设计不按角色分支。

报告格式：逐条 `编号 → 改动`，给文件路径与落下的原话。

本轮不做：不改代码、不改需求文档、不动 §3 已出的评审结论、不改 §1 本段。

- **自动推进**：已授权 · 范围 = 本批 #2627 全部剩余步骤（fix round、设计评审各轮、再修、实现派单、收口结算） · 起算 2026-11-22 00:22 · 依据：「自动跑完」

### 缓存命中段的量化（父侧核对，待补进设计档 §6.2）

- 改动前：第二次及以后的压缩请求 = `[system, 中段…, 指令]`，回合请求 = `[system, S_old, 对话…]` ⇒ 从 `system` 之后第一条就不同，命中段只剩 `system` 段。
- 改动后（未加载 skill）：压缩 = `[system, S_old, 中段…, 指令]`，回合 = `[system, S_old, 对话…]` ⇒ 前缀一致到 `tailStart`，命中段 = `system` + `S_old` + 整个中段。
- 条件一：`transient: true` 不阻碍对齐——`thincoder-core/provider/core.mjs` 发前剥掉（「local-only message fields (ts/transient) never reach the wire」）。
- 条件二：`_retained` 非空时错位——`retain` 的唯一调用点是 `thincoder-core/agent-tools/skill.mjs`（加载 skill 时），它排在 `system` 之后、摘要之前，压缩请求不带它 ⇒ 加载过 skill 的会话命中段退回 `system` 段。
- 条件三：`reasoning_effort` 同值——压缩调用带 `thinking: null`，回合侧开着思考时异值，按 `compress-form.mjs` 注释口径首现命中率为 0%，长前缀可能白费。
- 待办：把这三条与命中段写进设计档 §6.2，作为本改动的额外收益与前提。

### fix round 2 指令（第 8 项 · 缓存影响）

上一轮 7 项已核对落地。用户指出改动会让压缩的缓存命中段变长，这条设计档还没写。

- 8（缓存影响未写）：§6.2 补一小节「缓存影响」，写三件事：
  - ① 命中段边界：改动前，第二次及以后的压缩请求与回合请求在 `system` 之后第一条即分叉，命中段只有 `system` 段；改动后（`_retained` 为空）压缩请求 = `[system, S_old, 中段…, 指令]`、回合请求 = `[system, S_old, 对话…]`，前缀一致到 `tailStart`，命中段 = `system` + `S_old` + 整个中段。
  - ② `_retained` 非空时退化：`retain` 的唯一调用点是 `thincoder-core/agent-tools/skill.mjs`（加载 skill 时），它排在 `system` 之后、摘要之前，压缩请求不带它 ⇒ 加载过 skill 的会话命中段退回 `system` 段。
  - ③ `reasoning_effort` 同值前提：压缩调用带 `thinking: null`，回合侧开着思考时异值 ⇒ 按 `thincoder-core/compress-form.mjs` 注释口径首现命中率为 0%。这是既有状态，本批不改行为，写成已声明的上界。

派单口径修正：上一轮 `files` 用了相对路径，按会话锚 `D:\teamcode` 解析而非项目根，声明落到 `D:\teamcode\docs\...`。本轮起 `files` 用绝对路径。

### 设计评审轮次 2：pass，两条留待收口

- 轮次 2 判定 `pass`（无 🔴），前轮 5 条全部 Fixed，designId = `1120c5fc-67d2-40d3-826e-b9a90f6066cb`。
- 不改设计档：token 绑定已审字节，改档即废。下面两条记在这里，收口时处置。

| # | 级 | 问题 | 收口处置 |
|---|---|---|---|
| A | 🟡 | 首次压缩时提示词断言了不存在的东西：设计 §6.2「合并义务进 `SUMMARIZE_PROMPT`」是无条件形，而「接口契约」把 `null` 定为首次压缩、不插该条 | 要么把提示词改成条件形（需重评、换 token），要么确认实现按现状不产生噪声；二选一 |
| B | 🔵 | 批档 §2 行数处置的算式 `24 + 398 + 166 = 788`，实际 588 | 改算式或删合计；结论「三档都 ≤500」不受影响 |

- 处置原则：先实现（token 有效），两条在收口前不得留在 §6 之外。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-22
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

覆盖账 = #2627（core · 归批）

### 本批条目（覆盖）

| 条目 | 内容 | 落点 |
|---|---|---|
| C1 累积 | 上一次摘要全文并入摘要请求的输入，产出一份合并摘要 | 设计 §6.2「累积摘要」首段 |
| C2 位置 | 摘要请求里紧跟 `system`、在被摘要的中段之前；形态 = 独立一条 `user` 消息 | 设计 §6.2「位置」∥「为什么单独一条消息，而不是并进中段第一条」 |
| C3 约束 | `SUMMARIZE_PROMPT` 补约束条，并进「不许砍」名单 | 设计 §6.2「SUMMARIZE_PROMPT 的约束条」∥ 设计 §6 首句与收紧次序句 |
| C4 目标与预算不变 | 输出长度目标不随累积增长；压缩链算式不新增扣减项 | 设计 §6.2「输出长度目标不随累积次数增长」 |

### 设计档落点

`docs/core/design/CONTEXT-COMPACTION.md`：

- 新增 §6.2「累积摘要」：位置、形态裁决与缓存影响（命中段边界 ∥ `_retained` 退化 ∥ `reasoning_effort` 前提）、不带说明前缀、合并义务与它与提示词第 4 条的关系、降级文本照给（含检查点被覆盖的实况与代价）、只出一份、长度目标与预算、约束条、接口契约（含 `system` 的来源）、需求落点。
- §6 首句改为「…未决和约束，约束与设计决策、未决点各自成条（§6.2）」；超预算收紧次序的「不许砍」名单加「约束」。
- §1「压缩摘要的位置」末补一句：装配面位置在本节，压缩调用面位置归 §6.2，不重述。
- §10「验证」加两段：累积摘要的请求序与回归面；约束条在压缩后可辨识。

需求档本次只读未改：§4 四条、§10 两条验收具体可设计，无冲突、无不可实现点。

### 机制设计（摘要）

- 载荷 = `agent._compactCheckpoint.compactionSummary`；它与 `_inject` 的 `compaction-summary` 格由同一次 `applyCompression` 写成，是一处事实的两个落面，不新立第二事实源。
- 构造点 = `thincoder-core/compress-form.mjs` 的 `buildCompressMessages`，加第五参 `previousSummary`（`string | null`，必填无默认），插在 `system` 之后、中段切片之前。
- 调用点两处同改（尺 = 全仓 `buildCompressMessages` 出现点，排除构建与安装产物：`thincoder-*/node_modules/@thincoder/core`、`thincoder-desktop/dist-r3|r4`，以及 `.thincoder/tmp` 下含同名符号的五份副本 `desktop-core-materialized-0.10.9` ∥ `head2618b` ∥ `mech-npmtest` ∥ `pack-smoke-1013` ∥ `probe`）：`thincoder-core/context.mjs` 的摘要请求传 checkpoint 值；`thincoder-core/explore-distill.mjs` 的蒸馏请求传 `null`——需求 §4「摘要累积」的射程是压缩（「压缩时把上一次摘要全文并入摘要请求的输入，产出一份合并摘要」），蒸馏不在其中。分项 1 + 1 = 2。
- 不新增常量、不立第二个构消息函数、不动装配线：需求 §5「机读线上不出现由机制合成的任何消息」把上一次摘要挡在线外，它只能活在请求构造面上。

### 关键决策（含被否掉的另一形）

| # | 决策 | 理由 | 被否的另一形与它的代价 |
|---|---|---|---|
| D-1 | 独立一条 `user` 消息 | 中段按引用原样携带；中段首条可能是 `tool` 结果或带 `tool_calls` 的 `assistant`，并入会破坏配对或混身份 | 并进中段第一条：要改写那一条的内容，中段不再逐字等于回合请求里的那几条 |
| D-2 | 缓存面按「命中段边界」判：`system` ∥ tools 声明 ∥ 上一次摘要进命中段，中段到第一条真实用户消息为止 | 命中段比改动前长：改动前从 `system` 之后第一条即分叉 | 放进指令尾段（照 `focusBlock` 的贴法）：`system` 之后第一条两边就不同，退回只有 `system` 段；需求 §4 定死位置，设计不得改判 |
| D-3 | 降级文本照给、不分支 | `FALLBACK_COMPACTION_SUMMARY` 说的是「那段没有摘要」，是这段历史的真话；丢掉就既无原文也无交代 | 按「是否等于降级文本」分支：多一个判据，还多一种「哪种文本算摘要」的语义 |
| D-4 | 不加说明前缀 | 格里就是摘要正文本身；`SUMMARIZE_PROMPT` 已要第一人称交班笔记，作者读到的第一段就是自己旧笔记 | 加框：每轮多 token，还多一个要维护的常量 |
| D-5 | 约束条与「preserve design decisions」并列，并进不许砍名单 | 需求 §10 要求压缩后该语句仍可辨识；能被砍就与同一条验收自相矛盾 | 并进 design decisions 条：需求 §4 明文「不并入设计决策」 |
| D-6 | 补一句合并义务（折进新笔记、不并列两份） | 需求 §10「能回答只在第一次压缩前出现过的事实」——不加这一条，作者可能只压上一次之后的区间 | 不加：产出可能只覆盖上一次之后的区间，需求 §10 第二条验收当场不可判（§1 已裁定采用 D-6） |

### 受影响文件与测试覆盖

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/compress-form.mjs | — |
| thincoder-core/context.mjs | — |
| thincoder-core/explore-distill.mjs | — |
```

行数处置（尺 = `[System.IO.File]::ReadAllLines(<档>).Count`，改动前逐档取；复现：`powershell -NoProfile -Command "Write-Output ([System.IO.File]::ReadAllLines('<档绝对路径>').Count)"`）。

读数：`compress-form.mjs` 24 · `context.mjs` 398 · `explore-distill.mjs` 166，分项 24 + 398 + 166 = 788，三档都在 500 行线内，无需处置——分档结论：三档都不越设计时线（500 行）、也都不越收口线（800 行），故第二列全为 `—`，本批无点名带目录段的档要写正向形方案；本批不新增函数（加一个参数、加一段插消息），无 300 行以上函数。

单测（本批一次性，落 `docs/batches/2026-11-22-compact-cumulative-summary.test.mjs`，收口删除）：

- `buildCompressMessages` 五参：给摘要 ⇒ 序为 `system` → 摘要 → 中段 → 指令且摘要仅一条；给 `null` ⇒ 无该条；缺传 ⇒ 抛且点名 `previousSummary`。
- `SUMMARIZE_PROMPT`：含四类约束语义；含合并义务（旧笔记折进新笔记、不并列两份）；收紧次序句含约束不可砍；不含把约束归入 design decisions 或 UNRESOLVED 的写法。
- `context.mjs` 调用点透传 checkpoint 值（桩 `chat` 捕获 `messages`）。

集成集 delta（`test/RTM.md`）：重写 0 条、删除 0 条、新增 0 条，分项 0 + 0 + 0 = 0（尺 = 逐类列举后计数；本批无既有 case 的业务可见断言被改，压缩面在核内、无用户可见入口变化）。集成集规模读数由父侧收口命令给出，不在本段冻结。

点名一条必须仍通过的既有 case：`CLI 56-1 压缩后带得回在飞工作状态：内容随首请求的 A 块贴在本轮用户消息的副本上（不另占消息位）、台账四态行齐、压两次只留一份`（`test/integration/compaction-work-state-block.test.mjs`）——它压两次，第二次压缩走的正是本批新增的 `previousSummary` 输入面，改后必须仍通过。

### 验收对照（需求 → 设计 → 本批读法）

| 需求条 | 设计落点 | 本批读法 |
|---|---|---|
| §4「摘要累积」累积 + 位置 + 只出一份 | §6.2「位置」∥「一次只出一份」 | 单测断言第二次摘要请求的序与条数 |
| §4「累积不改变这个长度目标」 | §6.2「输出长度目标不随累积次数增长」 | 取值断言：`SUMMARY_TOKEN_ESTIMATE` 与 `COMPACTION_SUMMARY_TOKEN_ESTIMATE` 仍为 1000；`tailBudgetTokens` 仍是 `max(0, floor(threshold / ratio) − fixedOverhead − SUMMARY_TOKEN_ESTIMATE)`，不新增扣减项；`post` 的项与系数不变 |
| §4「约束指用户明说的禁止范围…」 | §6.2「SUMMARIZE_PROMPT 的约束条」 | 提示词文本含四类语义、独立成条 |
| §10「压缩两次后…含第一份摘要全文…仍只有一份，且能回答只在第一次压缩前出现过的事实」 | §6.2「位置」∥「一次只出一份」 | 单测验请求序；「能答旧事实」由父侧收口跑一次真实压缩人工读摘要 |
| §10「摘要含用户明说的约束…仍可辨识」 | §6.2「SUMMARIZE_PROMPT 的约束条」 | 提示词文本 + 父侧收口读一次真实摘要 |

### 调研行

- 库内 = 已查：「SUMMARIZE_PROMPT」→ `thincoder-core/context.mjs` 全部 `- ` 起头要求行，逐条比对无禁止 ∥ 允许 ∥ 优先 ∥ 暂缓语义条（尺 = 逐行数那批要求行，分项 1+1+1+1+1+1+1+1+1 = 9）。
- 库内 = 已查：「buildCompressMessages」→ 定义 `thincoder-core/compress-form.mjs`（四参、纯函数、零 import）；源码调用点两处（`context.mjs` ∥ `explore-distill.mjs`），其余命中全在构建与安装产物里（`thincoder-*/node_modules/@thincoder/core`、`thincoder-desktop/dist-r3` 的 `app.asar`、`.thincoder/tmp` 下五份副本）。
- 库内 = 已查：「_compactCheckpoint」→ 设计 §6 与 §1「压缩摘要的位置」：载荷 `{ compactionSummary, turnsCovered }`；代码写面 `setInject(agent, "compaction-summary", compactionSummary)`（`thincoder-core/context.mjs`）。
- 库内 = 已查：「累积|上一份|继承|二次摘要」→ `docs/` 零命中（§1 已记），设计层无既有落点可复用，故新立 §6.2。
- 库外 = B 类（§1 已记）：改动面三档代码 + 两档文档；本批设计未新增外部断言。
- 数据面：本批不断言行数 ∥ 字段填充 ∥ 枚举取值一类数据事实，代码与文档已定。

### 上抛项

无。D-6 已由父侧裁定采用（§1「接受设计的 D-6」），合并义务的载体见设计 §6.2「合并义务进 `SUMMARIZE_PROMPT`」。

- 知会（读数修正）：§1「缓存命中段的量化」里「前缀一致到 `tailStart`，命中段 = `system` + `S_old` + 整个中段」在中段含会话头块锚点时不成立——那一条在回合请求里贴了 `agent._sessionHead`（`thincoder-core/context-push.mjs` 的 `headAt`），压缩请求按 `flat` 原样带、不带它；命中段到它之前停。设计 §6.2「缓存影响」按实况写，位置选择不变。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 设计 §6.2「一次只出一份」与「SUMMARIZE_PROMPT 的约束条」两段对照；批档 §2 关键决策 D-6 |
    | 2 | 🟡 | New | 设计 §6.2「降级文本照给、不分支」；`applyCompression` 里 `agent._compactCheckpoint = { compactionSummary, turnsCovered }` |
    | 3 | 🔵 | New | 批档 §2「集成集 delta」；`test/RTM.md` 的故事索引表 CLI 56 行 |
    | 4 | 🔵 | New | 设计 §6.2「两个调用点同改」；需求 §7 正文 |
    | 5 | 🔵 | New | 批档 §2 验收对照表 §4「累积不改变这个长度目标」行 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | 设计 §6.2「合并义务进 `SUMMARIZE_PROMPT`」∥「与既有第 4 条的关系」已给出载体与划界；§2 单测清单同步加断言 |
    | 2 | 🟡 | Fixed | 设计 §6.2「覆盖是无条件的」∥「为什么不分支」∥「代价」 |
    | 3 | 🔵 | Fixed | 批档 §2「点名一条必须仍通过的既有 case」= `CLI 56-1` |
    | 4 | 🔵 | Fixed | 设计 §6.2「两个调用点同改」改引需求 §4 的射程；批档 §2 机制设计同改 |
    | 5 | 🔵 | Fixed | 批档 §2 验收对照 §4「累积不改变这个长度目标」= 取值断言（1000 ∥ 算式不新增扣减项） |
    | 6 | 🟡 | New | 设计 §6.2「合并义务进 `SUMMARIZE_PROMPT`」「上一次摘要已经作为输入给出」∥「接口契约」「`null` = 首次压缩，不插这一条」 |
    | 7 | 🔵 | New | 批档 §2「受影响文件与测试覆盖」行数处置「分项 24 + 398 + 166 = 788」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 2 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

- **需求确认**：用户「确认」——需求档 §4 三条（累积、位置、约束）与 §10 两条验收定稿 · 时间 2026-11-22 00:06
- **设计开工**：用户「开工」——派出设计（eng-designer #1）· 时间 2026-11-22 00:02 后
- **批级授权**：用户「自动跑完」——范围 = 本批全部剩余步骤（评审各轮、再修、实现派单、收口结算）· 起算 2026-11-22 00:22
- **实现派单**：在批级授权下派出 eng-coder #6，未再单独请词
- **评审结论**：设计评审轮次 2 判定 pass（无 🔴），用户未提出否决

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录（eng-coder · 2026-11-22）

覆盖账 = #2627（core · 归批）。授权 = 设计评审 token（§3 轮次 2 pass，designId 见 §1）。

#### 1. 交付内容（逐条对 §2 C1–C4 与合并义务）

| 条目 | 落点 | 状态 |
|---|---|---|
| C1 累积 | `thincoder-core/context.mjs` 摘要请求传 `agent._compactCheckpoint?.compactionSummary ?? null`；载荷 = 同一次 `applyCompression` 写进 `_inject` 与检查点的那一份，不新立第二事实源 | ✅ |
| C2 位置 | `thincoder-core/compress-form.mjs` 的五参 `buildCompressMessages`：`if (previousSummary !== null) messages.push({ role: "user", content: previousSummary })`，落在 `system` 那条之后、`messages.push(...history.slice(0, tailStart))` 之前 | ✅ |
| C3 约束 | `SUMMARIZE_PROMPT` 新增独立一条（禁止范围 ∥ 允许范围 ∥ 优先顺序 ∥ 暂缓项，按用户原话，不改写为设计决策、不折进未决项），与「preserve design decisions」并列；收紧次序句改为 `NEVER cut design anchors, UNRESOLVED ISSUES/TODOs, or user constraints` | ✅ |
| C4 目标与预算不变 | 未新增常量、未动 `tailBudgetTokens` ∥ `postCompactionTotal`；取值为 `SUMMARY_TOKEN_ESTIMATE` = `COMPACTION_SUMMARY_TOKEN_ESTIMATE` = 1000（单测取值断言） | ✅ |
| 合并义务（§1 D-6 裁定） | `SUMMARIZE_PROMPT` 新增一条：旧笔记的事实折进新笔记、产出 ONE merged summary、不并列两份，并与第 4 条「旧请求压一行」划界 | ✅ |
| 蒸馏不累积 | `thincoder-core/explore-distill.mjs` 第五参传 `null` | ✅ |

接口契约按设计原话落地：依据 `docs/core/design/CONTEXT-COMPACTION.md`「在同一构造里加一个必填参数，不另立第二个构消息函数——两份消息序就是两处切割判据。」

`previousSummary: string | null` 必填无默认，非字符串且非 `null` 即抛并点名该参数（`undefined（缺传）` 走同一条）。

累积射程按需求原话：依据 `docs/core/requirements/CONTEXT-COMPACTION.md`「摘要累积：压缩时把上一次摘要全文并入摘要请求的输入，产出一份合并摘要。」

预算不变量按设计原话：依据 `docs/core/design/CONTEXT-COMPACTION.md`「它本身受同一目标约束，这一项的输入增量因此有界。」

#### 2. 改动清单（4 档，全部在 §2 授权面内）

| 档 | 改动 |
|---|---|
| `thincoder-core/compress-form.mjs` | 第五参 + 校验 + 插消息；头注补「累积摘要（§6.2）」一段（含退化面 1：`systemPrompt` 缺省/空串时摘要即请求首条） |
| `thincoder-core/context.mjs` | `SUMMARIZE_PROMPT` 加约束条与合并义务条、收紧句加 `user constraints`；调用点传检查点值；三处注释同步（请求形态枚举、调用点、焦点块口径） |
| `thincoder-core/explore-distill.mjs` | 调用点传 `null` + 一句理由注释（蒸馏只共用前缀、声明与 reasoningEffort，不在累积之列） |
| `docs/batches/2026-11-22-compact-cumulative-summary.test.mjs` | 本批一次性单测 11 例（收口删除） |

无越出 §2 机读清单的改动。

清单外但被 §1「待修三处」点名的一处顺带落地：`context.mjs` 焦点块注释里指向不存在的 `compress-form.test.mjs` 的坏引用删掉，改成「无 focus ⇒ 末条就是 `SUMMARIZE_PROMPT` 原文」——该行就在本批改动的同一段注释里，留着假引用等于交付一句假话。

#### 3. 决策与偏离披露

| # | 事项 | 处置 | 理由 |
|---|---|---|---|
| 1 | 提示词里合并义务是无条件形（「My previous handover note is attached above…」），首次压缩（`previousSummary = null`）时该条断言了不存在的东西 | 按冻结设计实现，不改 | §1「设计评审轮次 2」A 条已登记、已裁定「先实现、收口处置」；改提示词会废掉已审 token，属设计变更 |
| 2 | `previousSummary` 只把 `null` 当「首次压缩」，空串照插一条空 `user` | 按设计原文实现 | 空串到不了这里：`applyCompression` 有空白摘要守卫，降级路径传 `FALLBACK_COMPACTION_SUMMARY`，`normalizeCheckpoint` 的 `if (!compactionSummary) return null` 挡住槽里还原出来的空值 |
| 3 | 加载过 skill 的会话（`_retained` 非空）压缩请求不带它，缓存命中段退回 `system` 段 | 不处理 | 设计 §6.2「缓存影响」已把它写成已声明的退化，本批不改行为 |

#### 4. 验证读数（尺 = 命令本身，读数取命令输出）

- 单测：`node --test docs/batches/2026-11-22-compact-cumulative-summary.test.mjs`（仓根）→ `ℹ tests 11 · ℹ pass 11 · ℹ fail 0`。
- 单测覆盖面：五参序 ∥ `null` 不插 ∥ 退化面 1（空 system + 有摘要）∥ 缺参抛并点名 ∥ 提示词约束条四类语义 ∥ 约束不并入设计决策/未决条 ∥ 合并义务 ∥ 收紧句含约束 ∥ 预算取值 ∥ 调用点第二次压缩的真实请求体（假端点捕获）。
- 既有集成子集（改动面相关）：`node --test test/integration/compaction-work-state-block.test.mjs test/integration/context-overflow-guard.test.mjs` → `ℹ tests 12 · ℹ pass 12 · ℹ fail 0`，其中点名必须仍通过的 `CLI 56-1` 通过。
- 失败侧（先让检查在改动前失败）：取 `git show HEAD:thincoder-core/compress-form.mjs` 的旧函数跑同一形状 → `pre-change 四参调用是否抛： false`、`pre-change 序 = system → user → user | messages[1].content = "m1"`，即本批「缺传即抛」与「第二次请求 `messages[1]` 是上一次摘要」两条断言在改动前都必失败。
- 集成集 delta：重写 0 · 删除 0 · 新增 0（分项 0 + 0 + 0 = 0，与 §2 冻结值一致；本批不改既有 case 的业务可见断言）。集成集规模读数由父侧收口命令给出。

#### 5. 审计与评审轮次

| 轮 | 类别 | 结论 | 处置 |
|---|---|---|---|
| 1 | 内部偏离审计（explore） | 四类偏差（未实现 ∥ 静默简化 ∥ 文档漂移 ∥ 清单外改动）clean；另出 3 条 🔵 | 全部修掉：头注首句改准（压缩面另带上一次摘要、蒸馏传 null）、文件末换行补回、设计档 `none found` 句见「落地核对」 |
| 1 | 代码评审（advisor · code） | `VERDICT: pass`，计数 🔴 0 · 🟡 0 · 🔵 3 | 3 条全部落地：① 空 system + 有摘要的注释与用例（`compress-form 2b`）；② 调用点注释点名检查点可能是 `FALLBACK_COMPACTION_SUMMARY`、照给不分支；③ 单测补「中段含本轮那条巨消息」断言 |
| 2 | 代码评审（advisor · code · 修复核验） | `VERDICT: pass`，3 条 🔵 全 `Fixed`、新增 0 | 无需再修 |

终止状态：`clean`。修正轮次：审计后 3 处、评审后 3 处，均在收到结论的同一轮落地并重跑验证。

#### 6. 落地核对

- `docs/core/design/CONTEXT-COMPACTION.md` §6.2「累积摘要」→「接口契约」，原句（逐字）：「`previousSummary` · `none found:` 查过 `thincoder-core/compress-form.mjs`（唯一导出 `buildCompressMessages(history, tailStart, systemPrompt, instruction)`，无摘要入参）∥ `thincoder-core/context.mjs` 的调用点（四个实参）。」
- 这句描述的是设计前的现状；落地后该函数是五参、两个调用点各五个实参。代码无错（同节首句已写五参契约），要改的是设计档这句的口径——属设计变更，交收口裁定。
- 其余无：本批未把任何设计档语句做成不实陈述。

#### 7. 债与新发现

- 本批无新债。
- 知会（已在 §1 登记，收口处置）：提示词合并义务的无条件形（本条 §3 表 #1）；§2 行数处置算式笔误。
- 观察（不在本批范围、未验证）：`context.mjs` 的摘要请求把 `extras?.systemPrompt` 原样当 `system`，而生产路径的 `extras` 是 `agent._ctxBasis.overhead`——设计 §6.2「`system` 取该 agent 在 run 起点装配的那一份」是否成立，取决于该 overhead 是否带 `systemPrompt`。这是 v2 形态的既有行为，本批未改。

## §6 验证与收口（父代理）

### 交付核对（父侧读码，不信报告）

- `thincoder-core/compress-form.mjs`：签名 `buildCompressMessages(history, tailStart, systemPrompt, instruction, previousSummary)`；开头校验 `previousSummary !== null && typeof previousSummary !== "string"` 即抛并点名（`undefined（缺传）`、`array`、实际类型三路写成）；插入点在 `system` 之后、`history.slice(0, tailStart)` 之前，形态 `{ role: "user", content: previousSummary }`，`null` 不插。与设计 §6.2「接口契约」逐项对上。
- `thincoder-core/context.mjs`：调用点 `buildCompressMessages(flat, split.tailStart, extras?.systemPrompt, SUMMARIZE_PROMPT, agent._compactCheckpoint?.compactionSummary ?? null)`。
- `thincoder-core/explore-distill.mjs`：调用点 `buildCompressMessages(history, cut, extras?.systemPrompt, EXPLORE_SUMMARY_PROMPT, null)`（蒸馏不累积，需求 §7）。
- `SUMMARIZE_PROMPT` 新增两条：约束条（禁止面、允许面、优先顺序、暂缓项四类，按原话引用，不改写为设计决策、不折进未决项）与合并义务条（旧笔记折进新笔记、只出一份、不并列）；超预算「不许砍」名单加 `user constraints`。

### 实测读数（可复跑）

| 面 | 命令 | 读数 |
|---|---|---|
| 批单测 | `node --test docs/batches/2026-11-22-compact-cumulative-summary.test.mjs` | tests 11 / pass 11 / fail 0 |
| 集成 | `node --test test/integration/compaction-work-state-block.test.mjs` | tests 2 / pass 2 / fail 0（`CLI 56-1` 与 `CLI 56-2` 均绿，压两次只留一份的既有断言未被本批打破） |

单测档按口径在收口删除，不留可执行产物。

### 落地核对

- 设计 §6.2「一次只出一份」与「合并义务进 `SUMMARIZE_PROMPT`」：成立，提示词第 52 行是条件形（`When it is attached`），比设计档措辞更精确。
- 设计 §6.2「降级文本照给、不分支」：成立，实现未按文本类型分支。
- 设计 §6.2「输出长度目标不随累积次数增长」：成立，两个估算常量仍为 1000，`tailBudgetTokens` 算式无新增扣减项（单测 `budget 1` 断言）。
- 设计 §6.2「缓存影响」：命中段边界与三条前提为文档陈述，本批无运行读数可证，未证伪。
- **落地核对结论**：无设计句被实现证伪；一处措辞差见下。

### 两条评审遗留项的处置

- A（首次压缩的提示词前提）：实现的提示词写成条件形，首次压缩时那条不成立的前提不落到模型面前——风险已由实现消除。设计档 §6.2 的对应句仍是陈述形，比代码少一层条件；不改设计档（收口后改档即为未审字节，且须重换 token）。
- B（批档 §2 算式）：§2 的行数处置写 `24 + 398 + 166 = 788`，实际 588。结论「三档都 ≤500 行」不受影响；本段即其更正记录，§2 不回改。

### 本批新债

- 本批无新债。

### 残留与风险（不记账，供后续参考）

- 压缩调用的 `thinking: null` 使 `reasoning_effort` 与回合侧可能异值，按 `compress-form.mjs` 注释口径首现缓存命中率归零；本批已把这条写进设计 §6.2 作为已声明的上界，未改行为。
- `_retained` 非空（加载过 skill）时，累积的缓存收益退回 `system` 段；同样已在设计 §6.2 声明。
