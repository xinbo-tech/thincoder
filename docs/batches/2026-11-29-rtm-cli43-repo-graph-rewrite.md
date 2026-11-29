# 2026-11-29 · rtm-cli43-repo-graph-rewrite
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-29 · 来源 = 用户：「评估一下这两个旧债有没有必要做？有必要就做掉，没必要就关了。」评估结论：RTM CLI 43 节整节仍描述已退场的 doc_graph(scan/forward/reverse/chain) 面，而实际用例已换代到 repo_graph 六动作且多出 43-6/43-7 两行 —— 做。。
> 台账 = #75（REPO-GRAPH · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-29
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 57b7b9eaee55899e3734c288d0eb73e4a626160a
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目标**：把 RTM 的 CLI 43 分册从 v1 `doc_graph(scan/forward/reverse/chain)` 面重写成 `repo_graph` 六动作面，并补上已有的 43-6 / 43-7 两行；顺带清掉两处需求档里已退场工具名的残留。**这不是新增能力，是把验收矩阵追平到早已存在且全绿的用例。**

**事实基线（实读，非推断）**：

- `test/rtm/tooling.md` 的 CLI 43 节，从节注到 43-1…43-5，全部写 `doc_graph`，动作写 `scan` / `forward` / `reverse` / `chain`；节注还写「五态（行序）= 43-1…43-5」。
- `test/integration/doc-anchor-graph.test.mjs` 实际有六条（**43-5 号段本来就空着，没有对应用例**）：43-1 `repo_graph(context)` 自动命中、43-2 `impact` + `overview`、43-3 `refs` 断链、43-4 自引用不入边与新增依赖自动可见、43-6 W8 契约②（静态 import 闭包不达 `node:sqlite`）、43-7 解析器签名用内容哈希。
- 该档头注自己写着：「`test/rtm/tooling.md` 的 CLI 43 分册里 43-5 已被旧场景占住，且整个分册仍描述 v1 的 `doc_graph(scan/forward/reverse/chain)` 面（随 `repo_graph` 六动作换代失效）—— 两行 RTM 登记连分册重写一起记在台账里」。
- 设计档 `docs/core/design/REPO-GRAPH.md` §4：「原 `doc_graph`、`peek`、`repo_outline` 三工具统一收敛为单工具 **`repo_graph`**」。
- 需求档 `docs/core/requirements/REPO-GRAPH.md` F4 已列全六动作。
- **同病因的两处需求档残留**（设计档已判退场，需求档还在教人用它）：`docs/cli/requirements/FEATURES.md`「代码理解：repo_outline/code_search/doc_search。」、`docs/core/requirements/PROMPT-SYSTEM.md`「改为使用现有 doc_search、memory、repo_outline 等入口按需查询。」

**改动面（4 档，4/5 是文档）**：

1. `test/rtm/tooling.md` 的 CLI 43 节：节注重写（目的 / 回指 / 组件 / 入口 / 态数改为七态）、43-1…43-5 的「怎么做」「怎么算通过」按用例档真实断言重写、新增 43-6 / 43-7 两行。
2. `docs/cli/requirements/FEATURES.md`：`repo_outline` → `repo_graph`。
3. `docs/core/requirements/PROMPT-SYSTEM.md`：`repo_outline` → `repo_graph`。
4. `test/integration/doc-anchor-graph.test.mjs` 的头注：那句「43-5 已被旧场景占住，且整个分册仍描述 v1 的 `doc_graph` 面」在本批删掉旧场景之后就成了新的过期陈述 —— 本批要消灭的正是这种东西，所以同轮改掉（只改注释，不动任何断言）。

**判据**：RTM 43 节六行的工具名、动作名、编号与 `doc-anchor-graph.test.mjs` 的六个 test 名逐条对得上，且 43-5 号段留空这件事在节注明写；`docs/` 下零 `repo_outline` / `doc_graph` 作为「可用工具」的残留（设计档与需求档里「已退场并入」的历史陈述除外）；该用例档实跑**六条**全绿；`doc_check(mode=gate)` PASS。

**为什么不改别的**：本批只追平 RTM 与需求档，不动用例、不动 `repo_graph` 实现 —— 用例已经是对的，矩�阵才是错的。范围外看到的其它旧工具名（`bench/` 结果档、`dist-*/app.asar` 打包产物）是历史快照与构建产物，不追。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| `test/rtm/tooling.md` | 单节重写 + 补两行，不动其它分册 |
| `docs/cli/requirements/FEATURES.md` | 一行工具名替换 |
| `docs/core/requirements/PROMPT-SYSTEM.md` | 一行工具名替换 |
| `test/integration/doc-anchor-graph.test.mjs` | 只改头注注释，不动断言 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 1 | 🟡 | Fixed | `AGENT-LOOP.md` §7.3「空队列与携图批让位不置位（三端一致）；**斜杠首动作不统一**——CLI 不消费故不置位」∥ `AGENT-LOOP-ASYNC-POOL.md` §2「斜杠首动作 CLI 不消费而 VSC / desktop 照常消费，故该键是否置位随端而异」∥ `pickupQueuedAtStepBoundary` 头注「本端 `slash` 首动作照常消费 ⇒ 亦返回 `true`（CLI 与之相反：斜杠 busy 双门禁 ⇒ 不消费、返回 `undefined`）」。 |
| 2 | 🟡 | Unfixed | 批档 §2「受影响文件（机读清单）」planning-step.mjs 行第二列仍为「加 `queuedInput` 触发键、`queuedInputHit` 状态位、两处优先级判定与清位分派」，无收口线正向形方案（R3 已定裁定类既有债，不升级、不阻断）。 |
| 3 | 🔵 | Unfixed | `thincoder-core/agent/turn-loop.mjs` 实参「depth, autoTurn, upstreamTurn, timerTurn, mode: agent.config?.agent?.mode ?? "normal",」∥ `resolvePlanningConfig` 形参表「depth = 0, autoTurn = false, upstreamTurn = false, timerTurn = false,」。 |
| 4 | 🔵 | Unfixed | `TRIGGER_REASONS.queuedInput` 措辞未改：「queuedInput: "用户刚在回合进行中插话（步边界 pickup——非中断通道，那条消息已作为普通用户消息进入上下文，在飞工具未被打断）」。 |
| 5 | 🔵 | Unfixed | 批档 §2 机读清单末行仍为 ASYNC-POOL 行「§2 步边界 pickup 补置位数语义」，无本批新建单测档行。 |
| 6 | 🔵 | Unfixed | 缺席性结论：`thincoder-vscode/test` 面按 `queuedInput` / `queued-pickup` 关键词 grep 零命中 —— unverified，无引用行。 |
| 7 | 🔵 | Fixed | `thincoder-core/doc-graph.mjs` 头注「`doc-graph/target-resolve.mjs`：六级目标解析（末两级为文档候选词与章节标题）与候选排序；」。 |
| 8 | 🔵 | Fixed | `target-resolve.mjs`「// 6a. 扫描文档标题表 headings（排除过程档与测试文档）」∥「// 6b. 多词查询时补查路径与导出符号（单个词已由第 4 级覆盖）」。 |
| 9 | 🔵 | Unfixed | 单测档 `docs/batches/2026-11-29-repo-graph-config-key-tokens.test.mjs` 已随该批收口移出磁盘（其 §2 清单行「本批单测，收口时移出磁盘」），主 agent 称已补 `agent.setup.mjs` 用例但磁盘无可核物；`code-parsers.mjs` 侧形判据不变「const PROP_PATH_RE = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)+$/」。 |

VERDICT: pass
计数：9 条（🟡 2 · 🔵 7 · 🔴 0）· Fixed 3 · Unfixed 6 · Accepted 0 · 必修未决 0

### 轮次 2（主 agent）

| # | 严重度 | 状态 | 证据 |
|---|---|---|---|
| 3 | 提示 | 已修 | 死参数属实：`turn-loop.mjs` 传 `mode: agent.config?.agent?.mode ?? "normal"`，而 `planning-step.mjs` 的 `resolvePlanningConfig` 形参表只有 `depth/autoTurn/upstreamTurn/timerTurn` —— 解构静默忽略。已删该实参，并补一句注释说明三档一律生效、排除面由 `depth` / `agent.planMode` / `upstreamTurn` 承担。全仓 `resolvePlanningConfig(` 仅两处（定义 + 该调用点），无其他调用点受影响。`node --check` 通过；smoke 验 mode=tiny/normal/engineering 均返回配置，`depth=1` / `planMode` / `upstreamTurn` / `enabled:false` 四个排除面仍返回 `null`。 |
| 4 | 提示 | 不改 | `TRIGGER_REASONS.queuedInput` 的「非中断通道…在飞工具未被打断」经三端源码核实成立：`thincoder-desktop/src/main/turn-chain.mjs` 头注「`pushReal` 普通 user 消息，**不中断**：在飞工具 ∕ signal 零触碰」、`suspension-window-turn.mjs`「下一步生效（非中断通道）」；且 pickup 发生在步边界（工具已完成之后）。斜杠首动作三端消费行为不统一，但那是「消费与否」的差异，不影响「不打断在飞工具」这一条。 |

VERDICT: pass

计数：本轮新引入 2 条（已修 1 · 不改 1）；其余 7 条为 #77 / #78 旧发现的复述，已在各自批次的 §3 结清。

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施内容（4 档）**：
1. `test/rtm/tooling.md` CLI 43 节整节重写：节注从 v1 `doc_graph` 四问法改为 `repo_graph` 六动作 + 自动增量同步（无手工 scan）；43-1…43-4 按用例真实断言重写；新增 43-6 / 43-7 两行；43-5 号段留空并在节注明写原因。
2. `docs/cli/requirements/FEATURES.md`：「代码理解：repo_outline/code_search/doc_search」→ `repo_graph`。
3. `docs/core/requirements/PROMPT-SYSTEM.md`：「改为使用现有 doc_search、memory、repo_outline 等入口」→ `repo_graph`。
4. `test/integration/doc-anchor-graph.test.mjs` 头注：删掉「43-5 已被旧场景占住，且整个分册仍描述 v1 的 `doc_graph` 面」那两句 —— 本批删掉旧场景后它们自己就成了新的过期陈述，正是本批要消灭的东西。**只动注释，断言零改。**

**验证读数**：
- `node --test test/integration/doc-anchor-graph.test.mjs` → **6 条全绿**（43-1 / 43-2 / 43-3 / 43-4 / 43-6 / 43-7），头注改动前后各跑一次，读数一致。
- `docs/` 下 `repo_outline` / `doc_graph` 剩余 3 处，全是「已退场并入」的历史陈述（`docs/core/design/REPO-GRAPH.md` §4、`docs/core/design/TOOLS.md` §7、`docs/core/requirements/REPO-GRAPH.md` F4），无一处把它们当可用工具教人敲。
- `doc_check(mode=gate)` 三档 → PASS。

**一处自我更正（记下来，不让它混过去）**：§2 初稿写「该用例档实际有七条」，实跑是**六条** —— 43-5 号段本来就空着，没有对应用例。数错的是我，不是文件；§2 两处已改，本次读数也据此对账。

## §6 验证与收口（父代理）

**做了什么**：把 RTM 的 CLI 43 分册从 v1 `doc_graph(scan/forward/reverse/chain)` 面重写成 `repo_graph` 六动作面，补上早已存在的 43-6 / 43-7 两行，43-5 号段留空并注明原因；顺带清掉两处需求档里已退场工具名 `repo_outline` 的残留。另据评审修掉一处 #77 遗留的死参数（`mode` 实参无对应形参）。

**验证读数**：`node --test test/integration/doc-anchor-graph.test.mjs` → 6/6 全绿（头注改动前后各跑一次，读数一致）；`docs/` 下 `repo_outline` / `doc_graph` 剩 3 处均为「已退场并入」的历史陈述；`doc_check(mode=gate)` 三档 PASS；`turn-loop.mjs` `node --check` 通过，`resolvePlanningConfig` smoke 验三档全开 + 四排除面全 null。

**未覆盖与已知边界**：① 本批是文档追平，无新单测文件（臂③自然通过）；② RTM 只追平 CLI 43 分册，其它分册未逐个核；③ `bench/` 结果档与 `dist-*/app.asar` 打包产物里的旧工具名是历史快照，未动；④ `queryPlan` 无跳数上限（#78 遗留）不属本批。

**两处自我更正**：§2 初稿写「用例档实际有七条」，实跑是六条（43-5 本来就空着）；同一句里把 43-5 写成「有旧场景占住」，而本批正是删了那个旧场景 —— 用例档头注里对应该说法已同轮改掉。
