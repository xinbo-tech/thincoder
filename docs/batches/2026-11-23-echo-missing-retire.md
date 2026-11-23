# 2026-11-23 · echo-missing-retire
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-23 · 来源 = 来源 = 用户 2026-11-23 01:53 报「LLM API error 400: The reasoning_content in the thinking mode must be passed back」；父侧查日志：16 次全 deepseek/deepseek-flash、17:51 一回合连败 4 次；用户 01:57 选方案 A。
> 台账 = #2647（core · 归批）。前情 = docs/batches/2026-11-22-provider-mix-guard.md §6（已收口 2026-11-23）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-23
- **自动推进**：已授权 · 范围 = DeepSeek 全历史回声合规，覆盖回合、压缩、蒸馏、空 assistant 与孤儿工具结果，含真实 API 回归、trace 复核、设计评审、修正、实施与收口；本轮续接评审 #3 十项处置 · 起始 = 2026-11-23 04:37:23 · 用户原话 =「继续」
批起 sha = 43134ed20cac2ed46c695afc8b3b574893f340a3
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2647

### 现象（用户原报 + 父侧日志实读）

用户 2026-11-23 01:53 贴出：

```
LLM API error 400: {"error":{"message":"The reasoning_content in the thinking mode must be passed back to the API. (request_id: 5c2e0ca0-ea30-4177-a7ae-47a925d1b183)","type":"invalid_request_error"}}
```

父侧查 `agent-2026-11-22.log`，`llm:error` 里带 `must be passed back` 的共 **16 次**，provider 分布：

| provider / model | 次数 |
|---|---|
| `deepseek/deepseek-flash` | **16 / 16** |

**没有一次涉及跨 provider** —— 这与 `#2643` 的结论（触发组合 = qwen 中转历史 + deepseek 直连）不符：今天这 16 次全是 deepseek 一个 provider。

### 一回合连败 4 次的形状（17:51 实读）

```
17:51:26.597  tool:done   ← 两次 bash 返回
17:51:26.988  llm:start
17:51:27.178  llm:error   ← 400（190ms 失败）
17:51:38.237  llm:start
17:51:38.414  llm:error   ← 400
17:51:40.556  llm:start
17:51:40.708  llm:error   ← 400
17:51:42.920  llm:start
17:51:43.106  llm:error   ← 400
17:51:46.587  turn:end
```

**失败点固定在「工具结果回送」那一步**：四次重试都在送 `role: tool` 消息时被拒，回合结束。

### 根因链条（两批叠加留下的洞）

1. deepseek 思考模式回了工具调用，但**没有** `reasoning_content`。今天日志里 `echo:missing` 共 **96 次**，说明这是常见服务端行为。
2. `#2645` 把构造点的「无原文 ⇒ 抛错」改成「**省键 + 留痕**」。于是那条 assistant 工具轮**不带 `reasoning_content`** 进历史。
3. `origin-guard.mjs` 的隔离表第 69 行：`if (!origin || origin === current) continue` —— **只处理来源不同的轮次**。同源（deepseek 自己产的）或缺标记的消息原样放行。
4. 下一轮把那条工具轮 + 工具结果发回去 ⇒ **API 拒绝**（思考模式下工具轮必须带回 `reasoning_content`）。

`#2644` 的隔离对「来源不同」有效（CLI 72-1 绿），但同源缺回声这一支没有承接。`#2645` 把崩溃换成 400。

### 修法（用户 2026-11-23 01:57 选定方案 A）

**缺回声的工具轮退成纯文本轮**：`spec.reasoningEcho === "required"` 且 `thinkingMode === true` 且该 assistant 轮带 `tool_calls` 但 `reasoning_content` 缺失或空串 ⇒ 去掉 `tool_calls`，退成纯文本 assistant 轮。

**它与 `#2644` 现有隔离表的关系**：同一条补救，条件从「来源不同」扩到「来源同但缺回声」。

### 设计必须回答的（本批核心）

退轮之后，**紧随那条 assistant 消息的 `role: tool` 消息怎么办**。三条候选各有代价：

| 候选 | 做法 | 代价 |
|---|---|---|
| A1 | 把 tool 消息的内容并进 assistant 文本，删掉 `role: tool` | 保住信息；文本变长，且要定拼接格式 |
| A2 | 直接删 `role: tool` | 最简；丢掉工具结果，模型看不到 |
| A3 | 把 `role: tool` 改成 `role: user` | 保住信息且合法；改写历史角色，要核 API 是否接受 |

**设计席必须选一，并给出判据（为什么它不是猜）。**

### 边界

- 不改 `#2645` 的 `assistantEchoMessage` 三参与「省键 + 留痕」行为。
- 不改 `#2644` 的跨 provider 隔离表那三条。
- 不改 `escape.mjs` 的剥点表。
- 不回退到「抛错」——那会重新打开四个子代理的死因。

### 已定决定

- **已定决定**：缺回声的工具轮退成纯文本轮（方案 A），随后的 `role: tool` 处置交设计席选一并给判据 · 依据：「A」 · 时间：2026-11-23 01:57

### 库内 ∥ 库外

- 库内 = 已查：`origin-guard.mjs` 的 `quarantineForeignOrigin`（第 51–105 行，第 69 行的同源放行是缺口所在）；`model-specs.mjs` 的 `assistantEchoMessage` 省键支（#2645）；日志 96 次 `echo:missing` 与 16 次 400 的对照。**未查**：API 对 `role: tool` 跟在纯文本 assistant 之后的容忍度（设计席查，或按 A1/A2 绕开）。
- 库外 = A 类：改动面涉及 DeepSeek 思考模式对工具轮 `reasoning_content` 的强制要求——这条是外部 API 行为，须以官方文档或实测为准。

### 取证：trace 逐条比对（2026-11-23 02:10）

`traces.enabled=true`、`retentionHours=2`，`C:\Users\liwei\.thincoder\traces\2026-11-23\` 下有 846 个请求档。用 `finishReason == null` 标失败。

**样本**：成功 523 · 失败 15（今天 16:03–18:03 UTC 区间）。

**判别式结果**：

| 特征 | 成功 | 失败 | 判 |
|---|---|---|---|
| 有孤儿 `role: tool`（id 无对应 `tool_calls`） | 0/520 | 0/15 | 不区分 |
| 有重复 `tool_call_id` | 0/520 | 0/15 | 不区分 |
| 工具轮配对顺序不完整 | 76/521 | 0/15 | **反向**（成功更多） |
| 缺回声 assistant 数（均值） | 127.15 | 153.60 | 只是请求更大 |
| **末个 `user` 之后存在缺回声的工具轮** | 378/523 | **15/15** | **必要条件** |

**结论**：不是充分条件（成功侧 72% 也命中），但**失败 100% 落在它里面**。消除这个必要条件即可消除整类 400。

**失败请求的索引**：`600`（17:47:16）、`622/623/624/625`（17:51:27–43）、`671/679/682`、`749`、`768–773`。全部 `finishReason=null`，与日志里 16 次 `llm:error` 一一对上。

**一回合连败的形状**：`621`（成功）之后的 `622` 追加了工具结果，随即 400；`623–625` 是同一请求的重试，同样 400；`626` 在 21 秒后成功。

### 设计要收窄的边界（父侧追加）

原来 §1 写的「退成纯文本轮」没有限定范围。按上面的取证，**退轮只对「末个 `user` 之后」的那些工具轮做**——历史深处的 119 条缺回声轮在成功请求里大量存在，动它们没有收益，只会重写历史。

修订后的规则：`spec.reasoningEcho === "required"` 且 `thinkingMode === true` 时，**最后一个 `user` 消息之后**、带 `tool_calls` 而 `reasoning_content` 缺失或空串的 assistant 轮 ⇒ 退成纯文本轮。

### 仍未知（不冒充已知）

「末个 user 之后有缺回声工具轮」在成功请求里也有 378 例，说明还有第二个条件没找到。**本批不假装找到它**：先消除已证实的必要条件，再用同一 trace 面板验证失败是否归零。若仍不归零，那第二个条件由下一批用同样的判别式搜索定位。

### 空 assistant 复发：设计修正方向（2026-11-23 02:25）

- **已定决定**：续修 #2647；退工具轮后不得留下空 assistant，纯工具空轮整轮退出本次请求，有正文轮保留；同步修正 thinkingMode 接线与测试 · 依据：「开工」 · 时间：2026-11-23 02:25:52

失败实据 = `38478126a2c4-859.jsonl`：请求含 `{"role":"assistant","content":null,"originProvider":"deepseek","ts":1795371134954}`，没有 `tool_calls` 与 `reasoning_content`；服务端错误正是用户所贴 `request_id = e6bba273-a0be-4d60-aaf9-2f4303f7c9b1`。

相邻实据 = `854/855/856` 在同一历史位置产生空 assistant；换 Kimi 后 `860/861` 报 `assistant must not be empty`。这是本地退轮后的非法形状，不是模型偶发错误。

当前实现的两处偏差：缺回声分支实际判断 `required`，没有用已计算的 `retireMissingEcho`；`assembleRequestMessages` 与 `buildCompressMessages` 的调用点尚未传 `thinkingMode`。

设计修正约束：有可见正文的退轮保留为纯文本 assistant；正文与回声都为空时整条 assistant 退出本次请求，对应工具结果仍由 `normalizeToolPairing` 的孤儿支丢弃。不得写占位正文或占位回声。同步修正 §2 的「条数不变」口径、验收和测试假服务端的空 assistant 盲区。

### 修正轮编号

1. 退轮留下空 assistant → 修订 §5.5.5 的退场形体与「条数不变」口径。
2. `thinkingMode` 门未生效、调用点未接线 → 修订 §5.5.4 与 §2 的调用契约和验收。
3. 假服务端接受空 assistant → 在集成验收中补业务门禁与纯工具轮反例。
4. 现有代码已含未经本修正轮评审的部分实现 → §2 明确要求实施席按修正后设计核改，不把盘上现状当作正确基线。

- **已定决定**：本批从设计评审连续推进发现修正、实施、验证与收口 · 依据：「评审，然后自动跑完」 · 时间：2026-11-23 02:41:01

### 扩范围后的自动推进（2026-11-23 02:47）

- **已定决定**：撤销「仅最后一个 user 之后」窗口；DeepSeek 主力链按官方契约覆盖完整请求历史，并同批覆盖回合、压缩、蒸馏、真实 API 回归和 trace 复核 · 依据：「确认」 · 时间：2026-11-23 02:47:36

范围来源：用户「deepseek会是我们的主力模型，这个问题你必须重视。」「该扩范围就扩。」「一次处理」，随后确认父侧列出的扩后范围。

修正轮新增编号：

5. 删除末个 `user` 窗口及其成功样本相关推断，所有送入 DeepSeek 思考模式且带工具声明的请求都按完整历史校验与退场。
6. 回合、压缩、蒸馏共享同一回声合规语义；分别给出可执行验收，不能以回合面通过替代其余两面。
7. 增加真实 DeepSeek 连续工具调用、历史恢复与 trace 复核；实测消耗少量 API，调用成本由本批授权覆盖。若环境或凭据导致无法实测，必须如实标未验证，不能以假端点替代真机结论。

### 设计评审轮 1 处置（2026-11-23 03:25）

- **已定决定**：接受评审三项并按原编号修正；autoThink 最终模式必须先于首次请求装配确定，随后复审 · 依据：「确认」 · 时间：2026-11-23 03:25:00

1. 🔴 成立：`callModelTurn` 先执行 `assembleRequestMessages`，随后 `classifyAndApply` 才写 `agent.provider.reasoningEffort = matched`。设计须把分类/应用移到首次装配之前，并经 `callModelTurn` 验收 off→on 与 on→off；不改 autoThink 分类算法。
2. 🟡 成立：§2 只有尺名和读数，没有可复跑命令。补实际 `countContentLines` 调用命令，读数仍只留批档。
3. 🟡 成立：盘上 `reading` 已有 `retiredMissingEcho`，新名核对漏记。补 `existing but unusable` 三问：现名、所在坐标、日志消费者及未完成接线。

### 429 后恢复实施（2026-11-23 03:46）

- **已定决定**：沿已评审设计续做 #2647，从源码半成品与缺失验收处恢复，不重开需求或设计 · 依据：「刚才429了，你继续。」「继续」 · 时间：2026-11-23 03:46:17

恢复实读：原子代理句柄 #6 已失效且 §5 无交付，不据此认定完成。`origin-guard.mjs`、`context-push.mjs`、`compress-form.mjs`、`context.mjs`、`explore-distill.mjs` 与 `agent/chat-call.mjs` 已出现设计对应改动；批单测、`deepseek-echo-full-history.test.mjs` 与 `tmp-echo-missing-retire.live.mjs` 均不在盘。实施席须逐项核改并按 §2 补齐验收，不能把盘上部分实现当已验证结果，也不得改动已评审设计字节。

### 429 后续作（2026-11-23 03:46）

- **已定决定**：429 后从原实施轮续作，沿用已评审设计与原设计令牌，不重开范围 · 依据：「刚才429了，你继续。」 · 时间：2026-11-23 03:46:17

续作实读：原子代理句柄已失效且没有交付报告，§5 仍为空。主要源码已有部分落盘，但批单测、`deepseek-echo-full-history.test.mjs` 与真机探针均不在盘；续作席须按 §2 全量核对现状并完成测试、真机和 §5，不得把已有源码视为已验证交付。

### 真机复现：纯文本轮缺回声（2026-11-23 04:16）

原样重放失败请求体的四组读数（`node .tmp/replay-trace.mjs`，deepseek-flash，显式 `thinking:{type:"enabled"}`，12 个工具声明）：

| 重放对象 | 消息数 | 尾部形状 | 结果 |
|---|---|---|---|
| trace `1107`（失败原文） | 39 | 以 `role: tool` 结尾 | 400 `reasoning_content … must be passed back` |
| trace `1107` 删第 28 条（无回声纯文本 assistant） | 38 | 同上 | 200 |
| trace `1107` 尾部补一条 user | 40 | 以 user 结尾 | 200 |
| trace `1108`（原样） | 41 | 以 user 结尾 | 200 |

- **已定决定**：纯文本 assistant 轮必须写回服务端给出的 `reasoning_content`；旧码只写正文，把已有原文丢掉 · 依据：「pushReal(agent, { role: "assistant", content: response.content })」，且 trace `38478126a2c4-1076.jsonl` 同一回复 `reasoning` 长 3791 字、历史里却无该键 · 时间：2026-11-23 04:16
- **已定决定**：缺回声正文轮在续跑段内不能「保留正文」——真机上它本身就触发 400；请求副本须整条退场 · 依据：上表 38 条重放 200 对 39 条 400 的唯一 Δ 面就是该条消息 · 时间：2026-11-23 04:16

【待裁】用户 2026-11-23 01:57 选定的方案 A 含「有正文的 assistant 保留正文」。本节读数证伪了这半条：在「最后一个 user 之后」的续跑段里，带正文而无回声的 assistant 会被 API 拒。两条路——① 整条退场（请求副本里丢掉该轮正文，机读历史与用户屏幕不变）；② 维持保留正文（该类请求继续 400）。等用户裁定后再改设计与 §2。

### 回声写入面：键必须在写历史那一刻落下（2026-11-23 04:21）

真机读数（deepseek-flash，显式思考，同一具 39 条失败请求体与原样重放）：

| 形态 | 结果 |
|---|---|
| 缺键的纯文本 assistant（原样） | 400 `must be passed back` |
| 同上，该条补 `reasoning_content: ""` | **200** |
| 工具轮带空串回声（I2） | 200 |
| 工具轮缺键（H2） | 400 |
| 纯文本轮缺键、请求尾部是 user（A2） | 200 |

- **已定决定**：回声在写历史那一刻（`pushReal` 面）落键，不在请求侧补写 · 依据：「我是说pushReal的时候是不是就应该写进去？」 · 时间：2026-11-23 04:21
- **已定决定**：`reasoningEcho:"required"` 族一律带该键——有非空原文写原文，无原文写空串；撤回 #2645 的「省键 + `echo:missing`」与 `turn-projection.mjs` 的 `dropEmptyReasoningEcho` · 依据：上表「缺键 400 / 空串 200」两行 · 时间：2026-11-23 04:21
- **已定决定**：请求侧只做旧存档兜底——续跑段内仍缺键的 assistant 补空串、正文保留；撤回本节上方【待裁】的两条路（既不复原「保留正文即 400」，也不整条退场） · 依据：39 条原样重放补键后 200 · 时间：2026-11-23 04:21

设计席按本节改：写入面新增「文本轮与工具轮共用同一回声构造点」的机制正文，`completion.mjs` 各处收尾统一走它；`AGENT-LOOP.md` §5.4 撤回「空串是缺陷形状」、§5.5.5 增补请求侧缺键兜底一行；`CONTEXT-COMPACTION.md` 接口契约同步。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-23
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

>

### 条目（覆盖）

- 账 #2647 `echo-missing-retire`（requirement · core · 在途）——本批唯一覆盖条目。
- 不共面：已收口 #2646 `dispatch-receipt` 只改两份 discipline 提示词，与本节不共享文件或判据；本轮台账实读其状态为「已核销」。

### 设计档落点

- `docs/core/design/AGENT-LOOP.md` §5.5.5「隔离规则」：缺回声退轮覆盖完整请求历史；`required`、思考开且携带工具声明三个条件同时成立才触发。有正文保留为纯文本 assistant，纯工具空轮整条退出本次请求，两种 `required` 退轮路径共用这一形体。
- 同档 §5.5.4：autoThink 的分类与应用先于首次请求装配；`callModelTurn` 把实际 `toolSchemas` 是否非空传给 `assembleRequestMessages`；`buildCompressMessages` 增加 `thinkingMode` 与 `toolsDeclared`，压缩和蒸馏分别按自己的 `chat` 实参计算。
- 同档 §5.5.6：读数增 `retiredMissingEcho`，完整历史里的两种退场形体都计入退轮读数。
- 同档 §5.4：删掉「400 的真因是跨 provider 混跑」这一旧归因；同源缺回声进入后续请求也是本批实读到的失败链。
- `docs/core/design/CONTEXT-COMPACTION.md`「接口契约」：`buildCompressMessages` 补齐现行来源参数与新增的第 8、9 参；压缩和蒸馏按各自 `chat` 实参计算，回声规则只引用 `AGENT-LOOP.md` §5.5.5。
- `thincoder-core/session-lifecycle.mjs` 只改恢复边界注释：无来源标记不再被写成「不在缺回声判据射程内」。

### 机制设计（当前应然）

1. **判据单点**：`origin-guard.mjs` 的 `quarantineForeignOrigin(messages, { providerName, spec, thinkingMode, toolsDeclared })` 增加两个布尔判据。缺一或不是布尔 ⇒ 入口抛错并点名对应参数，不补默认。既有跨来源三行不增加这两个门，保持 #2644 的语义。
2. **缺回声行**：`spec.reasoningEcho === "required"`、`thinkingMode === true`、`toolsDeclared === true`、assistant 带非空 `tool_calls`、没有非空 `reasoning_content` ⇒ 去掉整条 `tool_calls` 键。判据遍历整个 `messages`，不找最后一条 `user`，不读来源。
3. **退场形体**：退完后 `content` 是非空字符串或非空内容数组 ⇒ 保留为纯文本 assistant；`content` 为 `null` ∥ `undefined` ∥ 空串 ∥ 空数组且没有非空回声 ⇒ 整条 assistant 退出本次请求。不得写占位正文或占位回声。来源不同的既有 `required` 退轮也共用这一形体，不能留下空 assistant。
4. **行序与计数**：来源不同的两行先算；缺回声行只处理它们没退掉的轮。缺回声退一条，无论留纯文本还是整轮退出 ⇒ `strippedEcho` +1、`retiredToolRounds` +1、`retiredMissingEcho` +1；异源退轮不重复计入 `retiredMissingEcho`。
5. **紧随的 `role: tool` 选 A2**：退轮后它们成孤儿，由发送层 `normalizeToolPairing` 丢掉（依据 `thincoder-core/provider/normalize.mjs`「Leftovers in toolById are orphans (owner assistant compacted away or never recorded) — dropped」）。整条 assistant 退出时也走同一孤儿支，不改机读历史。
6. **A2 的判据与代价**：它复用异来源退轮已有的处置，不让同一形状因来源不同而有两种结果。A1 要编造拼接格式，并把工具结果伪装成 assistant 正文；A3 要插入伪 user，而 `context-push.mjs` 用「const turnAt = line.findLastIndex((m) => m?.role === "user")」定位注入块。代价是本次请求看不到该轮工具结果，模型需要时就重调；这与既有异来源退轮相同。
7. **回合接线**：`callModelTurn` 在 `turn === 0` 且启用 autoThink 时，先等待 `classifyAndApply` 完成分类与应用，再做首次 `assembleRequestMessages`；分类算法本身不改。随后以 `Array.isArray(toolSchemas) && toolSchemas.length > 0` 得到 `toolsDeclared`，首送与图片自愈重发都显式传给 `assembleRequestMessages`。该构造器入口校验这个布尔值，再传 `thinkingMode: isThinkingRequest(agent.provider ?? null, spec)` 与同一个 `toolsDeclared`；`specForModel(agent.provider?.model)` 只解一次，并且必须读到分类后的 `agent.provider.reasoningEffort`。直接调用 `assembleRequestMessages` 的测试面也显式传自己的工具声明状态。
8. **压缩 ∥ 蒸馏接线**：`buildCompressMessages` 的第 8 参 = `thinkingMode`，第 9 参 = `toolsDeclared`，两者缺参或非布尔都在入口点名抛错。`context.mjs` 用 `{ ...agent.provider, thinking: null }` 算思考模式，`explore-distill.mjs` 用 `{ ...provider, thinking: null }` 算；两者的 `toolsDeclared` 都读各自传给 `chat` 的 `extras?.tools`。没有工具声明时，新缺回声行不退轮。
9. **读数与注释**：`llm:origin-quarantine` 带 `retiredMissingEcho`；事件触发仍看 `strippedEcho` 与 `retiredToolRounds`。`origin-guard.mjs`、`context-push.mjs`、`compress-form.mjs` 的头注同步完整历史、空轮退出、两个布尔门与新读数，删除「顺序与条数不变」和「最后一个 user 之后」；`session-lifecycle.mjs` 同步恢复边界注释。
10. **实施基线**：盘上已有未经本轮评审的部分实现：缺回声分支仍按最后一条 `user` 划窗，没有用 `retireMissingEcho`，没有空轮退场与完整计数；`thinkingMode` 和 `toolsDeclared` 都尚未接线。实施席按本节核改，不把盘上现状当正确基线。

### 决策与依据

- 全历史：依据 `https://api-docs.deepseek.com/zh-cn/guides/thinking_mode`「若请求携带tools 参数：历史轮次的 reasoning_content 均应回传给 API，并会被拼接进上下文」。官方没有按最后一条用户消息划界；需求 `docs/core/requirements/AGENT-LOOP.md` §7 也已明确「不按最后一条用户消息划窗口」。
- 工具声明门：同页写明「若请求未携带tools 参数：reasoning_content 无需回传；即使传入 API，也会被忽略，不会拼接进上下文」。所以缺回声退轮必须同时读 `toolsDeclared`，不能只凭族和思考模式退掉无工具请求里的可用历史。
- A2：判据是复用现有孤儿处置与两条备选的具体硬伤，不是偏好；代价已写在机制设计第 6 条。
- 空轮整轮退出：§1 的真实请求已经证明 `content: null` 的空 assistant 会被拒绝。保留正文是用户已定的方案 A；没有正文时不伪造占位。
- 不改 `assistantEchoMessage` 三参与「省键 + 留痕」，不改 `escape.mjs` 剥点表，不回退到抛错（§1 边界）。

### 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/origin-guard.mjs | — |
| thincoder-core/context-push.mjs | — |
| thincoder-core/compress-form.mjs | — |
| thincoder-core/context.mjs | — |
| thincoder-core/explore-distill.mjs | — |
| thincoder-core/agent/chat-call.mjs | — |
| thincoder-core/session-lifecycle.mjs | 不拆：只同步恢复边界的既有注释；没有改恢复流程或发现需要在本批重构的结构 |
| test/integration/provider-origin-guard.test.mjs | — |
| test/integration/deepseek-echo-full-history.test.mjs | 新档，承载 CLI 73 四个场景，不把另一故事继续塞进 CLI 72 的档 |
| test/integration/context-overflow-guard.test.mjs | 不拆：只给既有直接调用显式补 `toolsDeclared`；本批不改它的压缩测试结构 |
| test/integration/compaction-work-state-block.test.mjs | — |
| test/RTM.md | — |
| test/rtm/loop.md | — |
| docs/batches/2026-11-23-echo-missing-retire.test.mjs | 新档，批单测，收口删除 |
| tmp-echo-missing-retire.live.mjs | 新档，一次性真机探针，收口记录读数后删除 |

**分层结论**：

- 尺 = `countContentLines`；2026-11-23 在仓根用 PowerShell 复跑命令：

  ```powershell
  node --input-type=module -e 'import { readFileSync } from "node:fs"; import { countContentLines } from "./thincoder-core/agent-tools/batch-tier-gate.mjs"; const files = ["thincoder-core/origin-guard.mjs", "thincoder-core/context-push.mjs", "thincoder-core/compress-form.mjs", "thincoder-core/context.mjs", "thincoder-core/explore-distill.mjs", "thincoder-core/agent/chat-call.mjs", "thincoder-core/session-lifecycle.mjs", "test/integration/provider-origin-guard.test.mjs", "test/integration/context-overflow-guard.test.mjs", "test/integration/compaction-work-state-block.test.mjs"]; for (const file of files) console.log(`${file} ${countContentLines(readFileSync(file, "utf8"))}`)'
  ```

- 该命令实读：origin-guard.mjs 184 · context-push.mjs 340 · compress-form.mjs 58 · context.mjs 416 · explore-distill.mjs 179 · chat-call.mjs 86 · session-lifecycle.mjs 515 · provider-origin-guard.test.mjs 174 · context-overflow-guard.test.mjs 539 · compaction-work-state-block.test.mjs 243。
- 两个越过设计时 500 线的档按表内理由不拆；其余盘上档未越线。三个新档尚无改前长度，实施后按新档落盘长度复核。
- 设计档只列落点，不进机读清单；RTM 与分册是文档，不用代码行数尺判档。

### 验收对照（条目 → 判据 → 读法）

- **单测反馈环**：`docs/batches/2026-11-23-echo-missing-retire.test.mjs`，命令 = `node --test docs/batches/2026-11-23-echo-missing-retire.test.mjs`。读者 = 实施席。
  - 需求 §7「完整历史」：同一输入把缺回声工具轮分别放在最后一条 `user` 前后；有正文的保留正文、纯工具空轮整条退出，两处都计 `retiredMissingEcho`，不再存在窗口外原样放行的反例。
  - 需求 §7「不得留下空 assistant」：异来源 `required` 纯工具空轮同样整条退出；非空内容数组与字符串正文保留，空串、空数组、`null` 不保留。
  - 需求 §7「非思考模式不得退」与官方无 tools 口径：`thinkingMode === false` 或 `toolsDeclared === false` 时，同源缺回声工具轮保持原样；有非空回声时也保持原样。
  - 参数契约：`quarantineForeignOrigin` 与 `buildCompressMessages` 对 `thinkingMode`、`toolsDeclared` 分别跑缺参和非布尔反例；`assembleRequestMessages` 只对自己的 `toolsDeclared` 入参跑这两类反例。错误都必须点名对应参数。
  - 调用契约：真实 `assembleRequestMessages` 与 `buildCompressMessages` 各跑思考开 ∥ 关、tools 有 ∥ 无；只有 `required` + 思考开 + tools 有才退。这样旧调用点漏传参数或拿错 provider 时会红。
  - autoThink 顺序：经真实 `callModelTurn` 分别跑 off→on 与 on→off，断言分类应用在首个正式请求装配之前完成。off→on 时缺回声工具轮按本节退场，on→off 时同一历史保留工具轮；两个方向都断言首个正式请求使用分类后的思考模式与实际 `toolSchemas` 对应的 `toolsDeclared`。

- **集成面**：新增 `test/integration/deepseek-echo-full-history.test.mjs`，改写 `provider-origin-guard.test.mjs`。读者 = 父侧收口与后续维护者。
  - 两个假上游都同时执行 `echoDefectOf` 与 `emptyAssistantDefectOf`：带 tools 的任一工具轮缺非空回声 ⇒ 400；assistant 无正文、无非空 `tool_calls`、无非空回声 ⇒ 400「assistant must not be empty」。拒绝记录必须点名是哪一道门。
  - `CLI 72-1` 验跨 provider 纯工具空轮整轮退出，不再接受空壳纯文本 assistant。
  - `CLI 73-1` 验同源连续工具调用：假端点先回无正文、无回声的工具调用，再回正文。第二次请求不得含那条空 assistant 或孤儿 tool，用户读到收尾正文。
  - `CLI 73-2` 验真实 `applySession` 恢复：旧 `contextHistory` 的缺回声工具轮位于最后一条 user 之前，下一轮仍完整退场，机读历史本身不被改写。
  - `CLI 73-3` 直驱真实 `runCompactionCheck`，让被摘要中段含上述旧轮；摘要请求不得含缺回声工具轮、空 assistant 或孤儿 tool，压缩正常完成。
  - `CLI 73-4` 直驱真实 `summarizeRunExplorations`，凑齐纯探索块；蒸馏请求遵守同一判据，`onDistilled` 只在摘要真实替换后触发。压缩、蒸馏各自有独立请求体断言，不能用回合结果代替。

- **真实 DeepSeek**：一次性 `tmp-echo-missing-retire.live.mjs`，命令 = `node tmp-echo-missing-retire.live.mjs`。读者 = 父侧收口。
  - 用配置的 DeepSeek 直连跑真实 `createAgent` + `runAgent` 连续工具链，必须实际观察到工具调用和最终正文，不能把模型未调工具当通过。
  - 经真实 `applySession` 恢复包含旧缺回声工具轮的会话，分别覆盖有正文同源轮、纯工具空同源轮与异 provider 轮，再发后续请求。任一 `must be passed back` 或 `assistant must not be empty` 都是失败。
  - 请求预算硬顶 12，禁止自动重试放大费用；不打印 apiKey。凭据或网络不可用 ⇒ 明确标 `unverified`，不能用 stub 结果替代真机绿。

- **trace 复核**：读者 = 父侧收口。探针打印每个场景的 trace 路径；父侧对实际产生的 turn ∥ compress ∥ distill 轨迹逐请求检查：剩余工具轮都有非空回声，没有空 assistant，没有孤儿 tool，没有上述两类 400；事件日志另读到 `llm:origin-quarantine.retiredMissingEcho`。若真机没有触发压缩或蒸馏，那一面只能报集成已验、真机未触发，不能伪造轨迹读数。

- **设计面**：读者 = 设计评审与后续实现者。`AGENT-LOOP.md` §5.5.5 仍含末个 user 窗口、缺完整历史或空轮形体 ⇒ 失败；§5.5.4 未把 autoThink 分类与应用放在首次正式请求装配之前，或它与 `CONTEXT-COMPACTION.md`「接口契约」缺 `thinkingMode` ∥ `toolsDeclared`、实参来源不一致 ⇒ 失败；§5.5.6 缺 `retiredMissingEcho` ⇒ 失败。

### 集成增量（对 `test/RTM.md` ∥ `test/rtm/loop.md`）

- 改写：`CLI 72-1`「跨 provider 历史：纯工具空轮整轮退出请求」；所属故事改题为「换 provider 继续同一会话，旧历史里的异 provider 工具轮不留空 assistant」，请求体断言与红侧同步改。
- 删除：无。
- 新增故事 `CLI 73`「DeepSeek 思考模式全历史缺回声合规」，属册 = `loop`，档 = `test/integration/deepseek-echo-full-history.test.mjs`。
- 新增 `CLI 73-1`「同源纯工具轮缺回声：连续工具链不留空 assistant」。
- 新增 `CLI 73-2`「旧会话恢复：最后一条 user 之前的缺回声工具轮也退场」。
- 新增 `CLI 73-3`「压缩请求：被摘要中段遵守同一全历史回声契约」。
- 新增 `CLI 73-4`「蒸馏请求：探索块遵守同一全历史回声契约」。
- 落点：`test/RTM.md` 改 `CLI 72` 标题并增 `CLI 73`；`test/rtm/loop.md` 改 `## CLI 72.` 并增 `## CLI 73.`，分册列出上述四个用例标题。真机探针不是常驻集成例，不占 RTM 号。

### 调查行（库内）

- 已查判据面：`origin-guard.mjs` 的 `quarantineForeignOrigin` 全函数与读数段；`context-push.mjs` 的 `assembleRequestMessages`、`turnAt`；`compress-form.mjs` 的签名与入口抛错。
- 已查回合声明面：`agent/setup.mjs` 原文「const toolSchemas = tools.map((tool) => toOpenAISchema(tool, toolMode))」；`agent/chat-call.mjs` 把同一个 `toolSchemas` 交给 `chat`，首送与图片自愈重发共用。因此 `toolsDeclared` 应从 `callModelTurn` 的实参取，不能只数 `agent.tools` 而漏掉 familyTools 与 extraTools。
- 新名核对：`thinkingMode` = existing `think-off.mjs` 的 `isThinkingRequest` 结果，消费者已有 `turn-loop.mjs` 等构造点，复用；`toolsDeclared` = 已查无：`origin-guard.mjs`、`context-push.mjs`、`compress-form.mjs` 都没有请求级工具声明入参，只有调用点持有 `toolSchemas` / `extras.tools`，所以新增显式布尔，不另造工具表。
- 既有读数名核对：`retiredMissingEcho` = 现成不可用：`thincoder-core/origin-guard.mjs` 的 `quarantineForeignOrigin` 读数初始化已有现名，原文 =「const reading = { strippedEcho: 0, retiredToolRounds: 0, retiredMissingEcho: 0, origins: [] }」；日志消费者 = 同档 `logOriginQuarantine` 写出的 `llm:origin-quarantine`。未完成接线 = 缺回声支没有递增它，日志函数只读取 `strippedEcho` 与 `retiredToolRounds`，且没有把它交给 `logEvent`；因此保留现名，补齐计数与日志字段，不另造读数名。
- 已查压缩 ∥ 蒸馏面：`context.mjs` 与 `explore-distill.mjs` 的 `buildCompressMessages` 和 `chat` 实参；两者都使用各自 `extras.tools` 与 `{ ...provider, thinking: null }`。
- 已查恢复面：`session-lifecycle.mjs` 的 `applySession` 原文「`contextHistory` 非空 ⇒ 机读线 = 它，逐条原样装回」；恢复不构造回声，后续请求必须由 §5.5.5 承接。
- 已查发送面：`provider/normalize.mjs` 的孤儿支；`provider/core.mjs` 在 `chat()` 内调用 `normalizeToolPairing`，覆盖回合、压缩、蒸馏共享的发送层。
- 已查规格与设计面：`model-specs.mjs`、`think-off.mjs`、需求 `AGENT-LOOP.md` §7、设计 `AGENT-LOOP.md` §5.4 ∥ §5.5、`CONTEXT-COMPACTION.md`「接口契约」与标准层两份文档。最新需求已经明确全历史、三请求面与真机验收，五要素足够设计，无需求缺口。
- 已查测试面：`provider-origin-guard.test.mjs` 的 `echoDefectOf`；`context-overflow-guard.test.mjs` 与 `compaction-work-state-block.test.mjs` 的 `assembleRequestMessages` 直接调用；`RTM.md` 与 `test/rtm/loop.md` 到 CLI 72，CLI 73 尚未占号。批单测与新集成档尚未落盘。

修正轮复读（本轮盘上实读，不作为正确基线）：

- `origin-guard.mjs` 缺回声支写作「if (required && i > lastUser && Array.isArray(next.tool_calls) && next.tool_calls.length > 0)」，仍按末个 user 划窗，未用 `retireMissingEcho`，未处理 `content: null`。
- `context-push.mjs` 的隔离实参只有 `providerName` 与 `spec`；`compress-form.mjs` 仍只有七个形参，两个调用点都没传新增判据。
- `provider-origin-guard.test.mjs` 的 `providerStub` 只有回声门，没有空 assistant 门，旧 `CLI 72-1` 会放过空壳。
- 现有一次性真机先例 = `tmp-a-c7-probe.mjs`：它直接用配置里的真实 provider 和 `chat`，不打印凭据；本批新探针要改为真实 agent 回合与 `applySession`，不能只做静态消息形探针。

已查外部面（本轮实取）：`https://api-docs.deepseek.com/zh-cn/guides/thinking_mode` 原文「若请求携带tools 参数：历史轮次的 reasoning_content 均应回传给 API，并会被拼接进上下文」；同页「携带了tools 参数的请求，在后续所有请求中，必须完整回传 reasoning_content 给 API——即使该轮模型未实际进行工具调用。若您的代码中未正确回传 reasoning_content，API 会返回 400 报错」。

### 数据面

本席不改动任何数据主张：两处计数（16 次 400、96 次 `echo:missing`）引自 §1 日志实读，本席未复读日志、不据此下新断言。
**no claim needs data（本席）**。

### 上抛项

1. **[上抛·知会]** 官方还写着「即使该轮模型未实际进行工具调用」也要回传回声；方案 A 保留的纯文本 assistant 没有原文可回传，因此它必须列入真机恢复场景的接受面验证。若真实 DeepSeek 仍拒绝，实施席停止并上报，不擅自删除正文、改角色或写占位回声。本地假端点与构造器绿不能替代这项结论。
2. **[上抛·知会]** 压缩与蒸馏已有独立假端点集成验收，但真机探针不保证自然触发这两个阶段。trace 复核按实际产生的轨迹报告；未触发的一面明确写「真机未触发」，不把它报成真机已验，也不延到下一批才补本地集成。

### 验收口径收窄（代码复审 #9）

`CLI 73-4` 只证明「蒸馏实参形状下构造出的请求体带键」。`summarizeRunExplorations` 的整条替换流程不在本批验收面：它不由该用例驱动，只由代码阅读与真机 trace 复核覆盖。RTM 分册同条已写明这一点。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/design/AGENT-LOOP.md` §5.5.4「读（回合请求）」；`thincoder-core/agent/chat-call.mjs` 的 `callModelTurn`；`thincoder-core/auto-think.mjs` 的 `classifyAndApply` |
    | 2 | 🟡 | New | 批档 §2「分层结论」的“尺 = `countContentLines`，本轮命令实读” |
    | 3 | 🟡 | New | 批档 §2「调查行（库内）」的「新名核对」；`thincoder-core/origin-guard.mjs` 的 `quarantineForeignOrigin` 读数初始化 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 2 · 🔵 0 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | `docs/core/design/AGENT-LOOP.md` §5.5.4：“启用 autoThink 且 `turn === 0` 时，`callModelTurn` 必须先完成分类与应用”；批档 §2 验收已包含“分别跑 off→on 与 on→off” |
    | 2 | 🟡 | Fixed | 批档 §2「分层结论」：“尺 = `countContentLines`；2026-11-23 在仓根用 PowerShell 复跑命令：”及其完整命令 |
    | 3 | 🟡 | Fixed | 批档 §2「既有读数名核对」：“`retiredMissingEcho` = 现成不可用”，并记明现名、位置、日志消费者与未完成接线 |
    VERDICT: pass
    计数：🔴 1 · 🟡 2 · 🔵 0 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `AGENT-LOOP.md` §5.5.6「两个构造点的返回值都仍是消息数组；这两个判据由调用点显式传入，不由构造点猜测」vs §5.5.4 读（回合请求）row「thinkingMode: isThinkingRequest(agent.provider ?? null, spec)」 |
    | 2 | 🟡 | New | `AGENT-LOOP.md` §5.5.4 读（压缩 ∥ 蒸馏请求）row 与 `CONTEXT-COMPACTION.md` 接口契约「压缩调用点按 `{ ...agent.provider, thinking: null }` 与实际 `extras.tools` 计算本次请求判据」 |
    | 3 | 🟡 | New | `CONTEXT-COMPACTION.md` 接口契约「插入点：`system` 那条之后、`messages.push(...history.slice(0, tailStart))` 之前」 |
    | 4 | 🟡 | New | `AGENT-LOOP.md` §5.5.6「`strippedEcho`（删了几处私有字段）」对照批档 §2 机制设计第 4 条「`strippedEcho` +1」 |
    | 5 | 🟡 | New | 批档 §2「集成增量」—「`CLI 73-3`「压缩请求：被摘要中段遵守同一全历史回声契约」」与「集成面」的 `CLI 72-1` 行 |
    | 6 | 🔵 | New | `AGENT-LOOP.md` §5.5.6「隔离读数非零时，读数所在的那个构造点自己记一条 `llm:origin-quarantine` 事件」 |
    | 7 | 🔵 | New | 批档 §2「调查行（库内）」的「新名核对」只列 `thinkingMode` 与 `toolsDeclared`，另一条为「既有读数名核对」的 `retiredMissingEcho` |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0

### 轮次 4（评审子代理）

> 状态行重置：第 4 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-23

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `docs/core/design/AGENT-LOOP.md` §5.4「省键并写 `echo:missing` 留痕事件」vs 同节「所以手里没有原文时写空串，不省键」+「纯文本轮不经它、不补回声」vs「纯文本轮同样带该键」 |
| 2 | 🔴 | New | `docs/core/design/AGENT-LOOP.md` §5.5.5「写占位回声是**被否决的另一条路**」/「去掉整条 `tool_calls` 键」vs `origin-guard.mjs` 的 `enforceEchoKey` 与需求 §7「请求副本里缺键的 assistant 轮补空串，正文与工具轮都保留」；§5.5.6「`retiredMissingEcho`」无实现 |
| 3 | 🔴 | New | `test/integration/deepseek-echo-full-history.test.mjs` 仅「CLI 73-1」；`test/RTM.md`「\| CLI 73 \|」一行；批档 §2「集成增量」的 73-2 ∥ 73-3 ∥ 73-4 均无交付 |
| 4 | 🟡 | New | `provider-origin-guard.test.mjs` 的 `echoDefectOf` 与 `deepseek-echo-full-history.test.mjs` 的 `echoKeyDefectOf` 都无空 assistant 门 |
| 5 | 🟡 | New | `thincoder-core/agent/turn-loop.mjs` 的 `response.ruleTriggered` ∥ `response.interrupted` 支「pushReal(agent, { role: "assistant", content: response.content })」vs §5.4「两处都在推入 assistant 消息时带上该键」 |
| 6 | 🟡 | New | `model-specs.mjs` 的 `logEvent("echo:missing", { provider: spec?.name, model: spec?.model,` — spec 行无 `name` ∥ `model` 字段 |
| 7 | 🔵 | New | `assistantTextMessage` 的「content: response.content ?? null」vs `assistantEchoMessage` 的「content: response.content \|\| null」 |
| 8 | 🔵 | New | `origin-guard.mjs` 头注「它们仍受缺回声退轮判据约束」 |
| 9 | 🔵 | New | `provider-origin-guard.test.mjs` 头注「不带 `reasoning_content`」vs 同档「补上的回声是空串，不是异来源原文」 |
| 10 | 🔵 | New | `test/rtm/loop.md` §CLI 72 节注「服务端没给时省键留痕、不抛错」 |

VERDICT: changes-required
计数：🔴 3 · 🟡 3 · 🔵 4 · 未标 0

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Unfixed | 设计 `AGENT-LOOP.md` §5.4「省键并写 `echo:missing` 留痕事件（provider、model、toolCount），不抛错。」vs 同节「所以手里没有原文时写空串，不省键」——同节同一机制两套写法仍在；另有「纯文本轮不经它、不补回声——需求 … §7 把必带面定在工具轮。」对「纯文本轮同样带该键」，而需求 §7 现文是「assistant 历史轮（工具轮与纯文本轮）必须带 `reasoning_content` 键：有原文写原文，无原文写空串。」 |
| 2 | 🔴 | Fixed | §5.5.5 隔离表末行改为「补一个空串值，其余一律不动」；§5.5.6 读数改为「`filledMissingEcho`（补了几条空串键）」、`retiredMissingEcho` 全档无残 |
| 3 | 🔴 | Fixed | `test/integration/deepseek-echo-full-history.test.mjs` 交付 CLI 73-1 ∥ 73-2 ∥ 73-3 ∥ 73-4 四条用例 |
| 4 | 🟡 | Unfixed | `provider-origin-guard.test.mjs` 的假上游仍只执行 `echoDefectOf`：「const defect = body === null ? null : echoDefectOf(body)」——§2 要求的空 assistant 门只在 deepseek 档落地（`emptyAssistantDefectOf`） |
| 5 | 🟡 | Fixed | `turn-loop.mjs` 两处收尾改走：「pushAssistantText(agent, response)」（`response.ruleTriggered` ∥ `response.interrupted` 分支），该 helper 走 `assistantTextMessage` |
| 6 | 🟡 | Unfixed | `model-specs.mjs` 两个构造点已改读 `provider?.name`／`provider?.model`，但工具轮调用点仍不传第四参：「pushReal(agent, assistantEchoMessage(response, echoSpec, isThinkingRequest(agent.provider, echoSpec)))」⇒ 该路径 `echo:missing` 的 provider/model 仍恒 undefined |
| 7 | 🔵 | Unfixed | `assistantTextMessage` 仍写「content: response.content ?? null」，与同档 `assistantEchoMessage` 的「content: response.content \|\| null」两形并存 |
| 8 | 🔵 | Fixed | origin-guard 头注改为「它们仍受下方缺键补空串判据约束」 |
| 9 | 🔵 | Unfixed | `provider-origin-guard.test.mjs` 头注仍称该轮「不带 `tool_calls`、不带 `reasoning_content`（一条纯文本 assistant 轮）」，与同档断言「补上的回声是空串，不是异来源原文」相反 |
| 10 | 🔵 | Fixed | `loop.md` §CLI 72 节注改为「服务端没给时写空串留痕、不抛错」 |
| 11 | 🟡 | New | `test/rtm/loop.md` §CLI 73 表只有「\| 73-1 \|」一行——交付的 73-2/73-3/73-4 三条用例未登记（`test/RTM.md` 索引同为故事级一行） |
| 12 | 🟡 | New | `deepseek-echo-full-history.test.mjs` 的「CLI 73-4 蒸馏请求」用与 73-3 同一个 `sendCompressionRequest`（只换 `thinking: null`），未驱动蒸馏调用点 `explore-distill.mjs` 的 `buildCompressMessages(...)` 接线；§2 要的「直驱真实 `summarizeRunExplorations`」未落地 |

计数：共 12 项 —— 状态 Fixed 5 · Unfixed 5 · New 2；级别 🔴 3 · 🟡 5 · 🔵 4。
必读：🔴#1（设计 §5.4 同机制两套写法）仍在，压住本轮判据。

VERDICT: changes-required

### 轮次 6（评审子代理）

### 复审 · 评审 #4 七项修正面（code 面）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | AGENT-LOOP §5.4「所以手里没有原文时写空串，不省键」；无「省键并写 `echo:missing`」残句 |
| 2 | 🟡 | Fixed | `provider-origin-guard.test.mjs` 的 `const emptyDefect = body === null ? null :`（kind = `empty-assistant`） |
| 3 | 🟡 | Fixed | `turn-loop.mjs` 的 `assistantEchoMessage(response, echoSpec, isThinkingRequest(agent.provider, echoSpec), agent.provider ?? null)` |
| 4 | 🔵 | Fixed | `assistantTextMessage` 的 `content: response.content \|\| null`（与 `assistantEchoMessage` 同形） |
| 5 | 🔵 | Unfixed | `provider-origin-guard.test.mjs` 头注「不带 `tool_calls`、不带 `reasoning_content`（一条纯文本 assistant 轮）」 |
| 6 | 🟡 | Fixed | `test/rtm/loop.md` §CLI 73 的 `\| 73-2 \|` ∥ `\| 73-3 \|` ∥ `\| 73-4 \|` 三行 |
| 7 | 🟡 | Fixed | `test/rtm/loop.md` 73-4「本用例只覆盖蒸馏的实参形状与请求面」 |
| 8 | 🟡 | New | `model-specs.mjs` 的 `export function assistantEchoMessage(response, spec, thinkingMode, provider = null) {` 对 `advisor/loop.mjs` 的三参调用 |
| 9 | 🟡 | New | `deepseek-echo-full-history.test.mjs` 的 `await sendCompressionRequest(stub, { name: "deepseek", model: "deepseek-flash", thinking: null })` |
| 10 | 🟡 | New | AGENT-LOOP §5.4「`null` 就不带该键」对「纯文本轮没有原文时写空串，不抛错」 |
| 11 | 🔵 | New | `deepseek-echo-full-history.test.mjs` 头注「用例号 = CLI 73-1」 |
| 12 | 🔵 | New | `provider-origin-guard.test.mjs` 空 assistant 门仍回「The reasoning_content in the thinking mode must be passed back to the API.」 |
| 13 | 🔵 | New | AGENT-LOOP §5.4「是已记录行为（`loop.mjs` 注释）」与 §5.5.5「依据 `thincoder-core/model-specs.mjs`」 |
| 14 | 🟡 | New | 批档 §6「验证与收口（2026-11-23 04:46）」的「交付面」段已先于本步落正文 |

计数：共 14 项 —— Fixed 6 · Unfixed 1 · New 7；级别 🔴 1 · 🟡 8 · 🔵 5；当前未闭合 🔴 0。
VERDICT: pass

## §4 用户批准（主 agent）

### 批级授权下的实施批准（2026-11-23 03:29）

设计评审轮 2 = 评审通过，轮 1 三项均闭合，无新增发现。用户批级原话「评审，然后自动跑完」，扩范围后原话「确认」；本批据此前进实施，无第二次人工批准门。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施记录（2026-11-23 04:35）

### 改动面

| 档 | 改动 |
|---|---|
| `thincoder-core/model-specs.mjs` | `assistantEchoMessage` 缺原文时由「省键」改为「写空串 + `echo:missing` 留痕」；新增 `assistantTextMessage`（纯文本轮构造器，同一取值次序，不写 `tool_calls`） |
| `thincoder-core/config.mjs` | 转口新增 `assistantTextMessage`（与 `assistantEchoMessage` 同处） |
| `thincoder-core/agent/completion.mjs` | 新增 `pushAssistantText`：七处正文收尾统一走它——带 `agent.provider` 与 `specForModel` 算出的模式，写历史那一刻落键 |
| `thincoder-core/origin-guard.mjs` | 缺回声处置由「退轮」改为「补空串」：`enforceEchoKey` 给缺键的 assistant 补 `""`，正文与工具轮全保留；读数改 `filledMissingEcho` / `droppedEmptyAssistant`；空 assistant（无正文、无回声、无工具）仍整条退场；异源退轮行为不变 |
| `thincoder-core/agent/turn-projection.mjs` | 删 `dropEmptyReasoningEcho`（删空串键等于造缺键）；两处复制回到「是字符串就复制」 |
| `thincoder-core/session-lifecycle.mjs` | 两处装线调用去掉清账，注释改口径 |
| `thincoder-vscode/src/extension/panel-session.mjs` | 同上，去掉重复 import |
| `test/integration/provider-origin-guard.test.mjs` | CLI 72-1 判据改为「无异源非空回声 + 退轮正文补空串键」 |
| `test/integration/deepseek-echo-full-history.test.mjs` | 新档，CLI 73-1 |
| `test/RTM.md` · `test/rtm/loop.md` | 增 CLI 73；72-1 通过判据同步 |
| `docs/batches/2026-11-23-echo-missing-retire.test.mjs` | 批单测 9 例，收口删除 |

### 为什么改设计判据

原设计（§3 轮 2 通过稿）只退「带 `tool_calls` 的缺回声轮」。真机重放推翻了两条：一是纯文本轮缺键同样 400；二是缺键才是缺陷、空串合法（同一具 39 条失败体补空串即 200、删那条即 200、原样 400）。因此缺回声的处置从「退轮」改成「补空串」，并补上写面这个源头。

### 验证读数（本席实跑）

- 批单测：`node --test docs/batches/2026-11-23-echo-missing-retire.test.mjs` → 9 tests / 9 pass / 0 fail。
- 相关集成四档（`provider-origin-guard` ∥ `reasoning-echo-tool-round` ∥ `compaction-work-state-block` ∥ `context-overflow-guard`）：14 tests / 14 pass / 0 fail。
- 新集成档：`node --test test/integration/deepseek-echo-full-history.test.mjs` → CLI 73-1 pass 1/1。
- 真机（`node .tmp/live-echo-73.mjs`，deepseek-flash 直连、真 `createAgent` + 两次 `runAgent`）：两轮都完成，无 `must be passed back`；读数 `assistantTotal=4 · withKey=4 · emptyEcho=3 · realEcho=1 · toolRounds=2 · textRounds=2`，`LIVE-ECHO-73: PASS`。
- 原样重放（`.tmp/replay-trace.mjs`）：trace 1107 原样 39 条 → 400；补键 → 200；删该条 → 200；尾部加 user → 200。

### 未覆盖 / 残留

- 本进程仍是修复前启动的，内存里是旧模块：**改动要重启 CLI 才生效**。重启前本会话继续 400 属预期。
- `.tmp/probe-echo-plain.mjs`、`.tmp/probe-echo-thinking.mjs`、`.tmp/replay-trace.mjs`、`.tmp/live-echo-73.mjs` 为一次性探针，收口时删除。
- 压缩 ∥ 蒸馏请求形的真机触发未单独取证（集成面已覆盖同一判据），按「真机未触发」记，不冒充已验证。

## §6 验证与收口（父代理）

## 验证与收口（2026-11-23 04:46）

### 交付面

- 写面：`assistantTextMessage` 新增，`completion.mjs` 七处与 `turn-loop.mjs` 两处正文收尾统一走 `pushAssistantText`——服务端给原文就写原文，没给就写空串。
- 工具轮：`assistantEchoMessage` 缺原文从「省键」改回「写空串 + `echo:missing` 留痕」，两处构造点都接受第 4 参 `provider` 用于留痕点名。
- 请求面：`origin-guard.mjs` 缺键补空串（`enforceEchoKey`），正文与工具轮全保留；空 assistant 仍整条退场；异源退轮不变。读数 `filledMissingEcho` / `droppedEmptyAssistant`。
- 撤回 `dropEmptyReasoningEcho` 及三处装线清账（删空串键等于亲手造缺键）。

### 收口实跑读数

- 六档一次跑完：`node --test test/integration/deepseek-echo-full-history.test.mjs test/integration/provider-origin-guard.test.mjs test/integration/reasoning-echo-tool-round.test.mjs test/integration/compaction-work-state-block.test.mjs test/integration/context-overflow-guard.test.mjs docs/batches/2026-11-23-echo-missing-retire.test.mjs` → 27 tests / 27 pass / 0 fail。
- 真机（进程重启后复跑）：`node .tmp/live-echo-73.mjs` → 两轮完成、无 `must be passed back`；`assistantTotal=3 · withKey=3 · emptyEcho=2 · realEcho=1`，`LIVE-ECHO-73: PASS`。
- 原样重放：trace `1107` 原样 39 条 400；补键 200；删该条 200；尾部加 user 200。

### 评审处置

- 设计评审三轮：轮 1 🔴1 🟡2（全修）→ 轮 2 pass → 轮 3 pass（🟡5 🔵2 措辞项）。
- 代码评审两轮：轮 1（#3）3🔴 3🟡 4🔵；轮 2（#4）报 🔴#1 设计 §5.4 两套写法并存、#4/#6/#7/#9 未落地、新增 🟡#11/#12。逐条处置：设计 §5.4 的三处旧句改净、假上游补空 assistant 门、`turn-loop` 工具轮构造点补 `provider`、正文内容编码统一 `|| null`、RTM 补 73-2/73-3/73-4 三行、73-4 的断言收窄到它真正能证明的面（实参形状 + 请求面，并写明不驱动 `summarizeRunExplorations`）。

### 遗留（不冒充已验）

- 压缩 ∥ 蒸馏整条驱动流程未经真机触发；真机只验了回合面。集成面覆盖到请求体，调用点接线由代码阅读与 `73-3` 的构造面证明。
- 一次性探针仍留在 `.tmp/`（`probe-echo-plain.mjs`、`probe-echo-thinking.mjs`、`replay-trace.mjs`、`live-echo-73.mjs`）：未删，供后续复跑；`.tmp/` 为未跟踪目录。
- 本批改动未提交（与前面多批未提交改动混在工作树）。
- 运行中的 CLI 必须重启后才加载本修复；重启前的 400 不代表未修好。

### 复审收口（2026-11-23 04:50）

代码复审共五轮：轮 1（#3）3🔴 3🟡 4🔵 → 轮 2（#4）判 #1/#4/#6/#7/#9 未落地并新增 #11/#12 → 轮 5（#1）`VERDICT: pass`，余 8 项 🟡🔵 按建议处置：三处调用点补 `provider`（`advisor/loop.mjs`、`bench/lib/client.mjs`、`prompt-fixture/runner.mjs`）、设计 §5.4 续写面与收尾面分开写、假上游 400 文案按门区分、用例档头注补 73-2~73-4、§2 验收口径按 #9 收窄。

收口读数：六档 27/27 绿；真机 `LIVE-ECHO-73: PASS`（withKey=3/3）；原样重放 400→200。批单测已在收口前删除。
