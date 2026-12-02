# 上下文压缩与文本预算（CONTEXT-COMPACTION）· 设计

> 需求 = `docs/core/requirements/CONTEXT-COMPACTION.md`。
> 相邻设计档：`ADVISOR-GUARDS.md` 的可用窗口预算、`SESSION.md` §2 的槽写面与恢复次序、`turn-projection.mjs` 的跨轮成形（成形面在 `turn-projection.mjs`，工具过程保留族在 `turn-tool-process.mjs`，轮事实账本与任务状态组装在 `turn-task-state.mjs`）。对齐 = 同源预算、记录不丢、一个面一处实现；「同源预算」的射程不含 advisor 的评审预算，那是 §2.1 的明确排除。
> 勘察证据：已读触发、切割、降级、context 工具、预算和恢复决策；轮取形两面（验证面成员 `VERIFICATION_TOOLS`、原文通道 `capText`）与槽机读线的落盘 ∥ 装回（`saveSession` ∥ `applySession`——落的是那条线本身，装回逐条原文，两向都不按 `turns` 重投影）。相关 = 当前 context 工具三动作、轮取形两面。
> 另读：读数族（`token-window.mjs` 的 `contextUsage` ∥ `historyReading` ∥ `historyPercent` ∥ `tokenRatioOf`、`agent-tools/context.mjs` 的 `statsReport`）∥ 四个有 agent 的消费面（CLI `render-loop.mjs` 的 `ctxCacheOf`、`statsReport`、Desktop `agent-host.mjs` 的 `ev:usage`、VSC `specs.mjs` ∥ `panel-callbacks.mjs` 的 `onUsage`）∥ 真值落点（`agent/turn-loop.mjs` 的 `_ctxBasis` ∥ `usage.prompt_tokens`、`session-lifecycle.mjs` 的打开态读数）∥ 注入面（`context-push.mjs` 的 `pushReal` ∥ `pushRecord`、`compaction-work-state.mjs` 的回注块生成 `workStateBlock`）∥ 轮坐标写点与三个读者（`turn-projection.mjs` 的 `retireTurnToolProcess` ∥ `coveredTurnCount`、`turn-tool-process.mjs` 的 `retentionWindowStart`）。
> 读面收全 = 核内 `.mjs` 全扫、三条判据各量一次（读 `agent.history` ∥ `history.length` 作水位 ∥ `history[i]` 取下标）；命中的读点收敛进 §1「读面」一节的判据；其余是注释、人读线读点与已被写入面规则覆盖的写点。

## 1. 双线与安全点

`agent.history`（内存里的消息数组）是机读线；`_fullHistory`/`fullHistory` 是完整记录，压缩只动机读线。

槽 JSON 里另有一个同名的 `history` 键，那是人读线、按 slim 存（射程与尺寸见 `SESSION.md` §5）。两个 `history` 不是一份东西：前者逐字，后者只留前段。

安全点要求 history 尾为 user/tool 等完整交换边界。assistant(tool_calls) 与其 tool 结果必须成对保留或进入摘要。

### 1.1 轮次的跨轮成形

运行轮使用完整 history：该轮内的 assistant(tool_calls) 与 tool 结果原样进入每一次模型请求，执行中途一条不抽。

轮边界对更早轮次做一次清理，只有一个动作：删 `assistant(tool_calls)` 消息与它按 `tool_call_id` 配对的 `tool` 结果消息。该轮其余消息一条不动——原对象、原顺序、原文本，不重排、不改写、不替换成副本，也不追加任何内容。

线不按轮记录重新拼装：线上本来就是那一轮的原消息，跨轮只删工具调用与结果。槽里 `turns` 的每项记 `userRequest` ∥ `finalResponse` ∥ `taskState`，保留窗内那几轮另带 `toolProcess`（该轮工具段的裁剪副本，供人读回查与 VSC 端恢复 `_turns`）。轮记录供人读回查与覆盖账，不参与机读线的成形：`toolProcess` 不展开进线，§1.2 的两道预算因此只落在这份副本上，线上那几条工具消息保持原文。

**机读线只存对话，按轮嵌套。** `agent.history` 外层每个元素是一轮会话，内层是这一轮自己的消息数组；外层只有这一种元素。不保留扁平数组，也不另立任何下标账（不设轮起点数组、不设行起点、不设重定函数）。

| 层 | 形状 | 装什么 |
|---|---|---|
| 外层元素 | `{ messages: Message[] }` | 一轮会话：该轮的用户输入、模型回复、工具结果，按到达顺序 |
| `messages` 项 | `{ role, content, tool_calls?, tool_call_id?, reasoning_content?, ts? }` | 消息形如这些字段；不带 `turn` |

轮的位置由结构本身给出：第 k 轮 = 外层第 k 个元素；在途轮 = 外层最后一个元素；保留窗内 = 外层尾数窗宽个轮元素；轮内删除 = 切该轮自己的内层数组。

一轮的消息全部离开机读线（被摘要覆盖、被清理干净）时，它的轮元素整条移出外层，外层因此只装还在线上的轮；它的轮记录留在槽的 `turns` 键里（`SESSION.md` §2），人读回查与端侧 `_turns` 恢复读那里，两处不互读位置。

**注入一条都不落 `agent.history`。** 机制注入各归 A ∥ B ∥ C 三段之一（下「注入的三段：按存活期分」），会话头块另存 `agent._sessionHead` 一个字符串（下「会话头块」）。两份文本都只在装配期贴到消息的副本上再进请求，线上那条消息逐字不动——线上因此没有「不属于任何一轮」的消息，跨轮清理、保留窗与覆盖条数都不必判这一类。

### 注入的三段：按存活期分

判据 = 这条注入需要活多久。三段之外没有第四段，也没有「其他」兜底。

| 段 | 判据 | 载体 | 装配位置 | 离开 |
|---|---|---|---|---|
| **A 当前状态** | 只有最新值有意义，旧值必须消失 | `agent._inject`：固定次序上的格位，一格一个内容 | `compaction-summary` 一格在 C 之后、对话之前；其余 9 格并成一块，贴在本轮用户消息末尾（下「装配线」） | 写那一格即覆盖；没写过的格为 `null` |
| **B 一次性事件** | 模型下一轮看到就够，之后是垃圾 | `agent._pendingInject`：消息数组 | 接在 A 之后，全请求末尾 | 回合结束时清空（整回合内每次请求都带它） |
| **C 累积内容** | 任务期间一直要 | `agent._retained`：按名字的条目 | 拼在 system 之后、对话之前 | 只追加、同名替换；离开只有一处——换会话 ∥ 复位时整段清空 |

三段都不落 `agent.history`，会话头块也不落（下「会话头块」）。

**A 的闭集 = 10 格**，次序表写在 `thincoder-core/context-push.mjs` 一处，列出顺序即装配顺序。例外是一格装配在对话之前：`compaction-summary`（下「装配线」「压缩摘要的位置」）。会话头块不在 A 里（下「会话头块」）：

`compaction-summary` → `tasks` → `plan` → `work-state` → `peer` → `time` → `mode` → `turn-domain` → `run-overlay` → `editor`

**退役三格**：`env` ∥ `os` ∥ `manifest` 随本设计退场，落点是同一处——`INJECT_SLOTS` 去掉这三个名字，与三条写入点（`pushEnvStateReminder` ∥ `agent/setup.mjs` 的 `os` 段 ∥ `pushManifestStateReminder`）在同一次改动里落地。`setInject` 对闭集外的名字当场抛（「setInject: unknown slot」），漏掉一条写入点会立刻红，不会静默丢弃。

每格一个写入方，格位才替代得了消息上的字段：

| 格 | 写入方 | 写什么 |
|---|---|---|
| `compaction-summary` | `thincoder-core/context.mjs` 的压缩 | 压缩摘要正文（§6.1） |
| `tasks` ∥ `work-state` | 同档 `reinjectAfterCompaction` 的两段（`context.mjs` 的 `TASK_REINJECT_PREFIX` 支 ∥ `workState` 支） | 任务表回注与工作状态块，各占一格 |
| `plan` | `agent-tools/plan.mjs` 的 `syncPlanSlot`（由 `plan` 工具、`agent/run-stages.mjs` 回合头与 `context.mjs` 压缩回注共用单源；`clearPlanMode` 清槽） | 规划态稳态策略 `PLAN_MODE_POLICY`（开启在位且幂等不击穿前缀缓存，关闭写 `null` 清格） |
| `peer` | `agent/setup-reminders.mjs` 的 `pushPeerReminder` | 同目录活跃实例行（无同伴则清空该格） |
| `time` | `agent/setup-reminders.mjs` 的 `pushTimeReminder`（`agent/setup.mjs` 的 run 起点无条件写入；`agent/run-stages.mjs` 的回合头传 `{ ifMissing: true }` 仅在格空时补齐） | 每 run 起点一次（分钟精度）；同一 run 内多轮工具调用保持冻结不覆写，避免改动位于工具轨迹之前的末尾 user 消息而击穿 KV Prefix Cache |
| `mode` | `agent/helpers.mjs` 的 `ensureAutoReminder` | AUTO 行（格名指 AUTO 模式，不指工作模式——工作模式在会话头块里）；翻转是事件不是状态，归 B |
| `turn-domain` | `agent/run-start.mjs` 的域文本注入（取基座的门 = `(autoTurn \|\| upstreamTurn) && !resume`，`setInject` 无条件执行）；回合头由 `agent/turn-domain-text.mjs` 的 `clearTurnDomainIfEmpty` 收口 | 一请求快照；无域文本写空值清掉上一轮；续跑段显式写 `null`——轮首在链起点给过，且判据一按段内 `turn` 判，不写会继承上一段的基座（`AGENT-LOOP-ASYNC-POOL.md` §8.6「起跑期的门」）；域文本与它的投递同寿——三族一律 `turn ≥ 1` 即清，上行族第一个请求另由 drain 投 0 件清（`AGENT-LOOP-ASYNC-POOL.md` §8.6） |
| `run-overlay` | `agent/run-start.mjs` 的同一写入步（`pushTurnDomainText`），`setInject` 无条件执行；取值 = 端给的 `turnOverlayText`，空串或缺省 ⇒ `null` | run 级快照；端 overlay（端自持文本）的存活期是整个 run，无清格方——只被下一次 run 起点的写入覆盖；续跑段照写端逐段携带的同一串；端不供（用户回合、CLI、桌面）写 `null`（`AGENT-LOOP-ASYNC-POOL.md` §8.6「两格：域文本与端 overlay」） |
| `editor` | `agent/setup-reminders.mjs` 的 `pushInjections`（端壳采集） | 端给的 N 条按序并成这一格的一条（一条消息，条与条之间换行）；本次端壳零条 ⇒ 该格保持原内容、不清空——文件一关就把上下文里的文件信息抹掉是丢信息，不是更新 |

一格一个**内容**写入方，两个写入方共写一格的情形不存在——「写即覆盖」会把另一半丢掉，格位靠单写入方才撑得住。

清格是另一件事：`turn-domain` 由 `clearTurnDomainIfEmpty` 从第二个请求起（`turn ≥ 1`，三族一律）清空，上行族第一个请求另按 drain 投 0 件清（判据单源 = `AGENT-LOOP-ASYNC-POOL.md` §8.6）；它不写内容，也不与该格的域文本注入重叠——两条路径因此不互相覆盖。

起跑侧的取基座门另带 `!resume`：续跑段把 `turn-domain` 显式写 `null`；`run-overlay` 不受这道门，照写端逐段携带的同一条串（`AGENT-LOOP-ASYNC-POOL.md` §8.6「起跑期的门」）。`run-overlay` 不在清格路径上：它的存活期是整个 run，没有清格方。

### 会话头块

会话头块装会话内恒定的八项：端名 · 工作模式 · 当前槽 · OS 与工作目录 · 执行器身份 · 网页搜索面 · 项目相位 ∥ 报明行 · 项目依赖大纲。执行器身份（shell 名与探测到的版本，`docs/core/design/BASH-EXECUTOR-FACE.md` §2）是环境事实，只写名字与版本，不写语法提示。

两份 persona 的会话头字段清单逐项镜像上述八项。清单顺序与会话头块一致。各端按本面语气写，不要求逐字相同。**为什么**：字段清单是读者的直接施工面，少一项就会漏掉会话头的一项。

**块的形状**（首行定死；`role` 随宿主消息，块不自带角色、不带 `transient`）：

```text
[System reminder: session head — <端名> · mode: <工作模式> · slot: <槽值>
· OS: <platform> · Working directory: <cwd>
· Shell: <执行器名> <探测到的版本>
· Web search: MCP: <服务器名列表 | none matched by name (servers: …) | none> · websearch(<deepseek | tavily | bing scrape | config-error | absent>) fetch(<deepseek | local | absent>)
· project state: <相位> — <报明行>
· docRoot: requirements=<…> · design=<…> · standards=<…> · batches=<…>
· project dependency outline:
<OUTLINE_INJECT_PREFIX 起头的索引摘要>
```

**首行是唯一的识别面**：用例按 `[System reminder: session head` 前缀数它，一次请求恰一处。

其余各行按八项次序固定，缺项整行不写、不补占位：`tiny` 档与空摘要的会话没有大纲那两行；执行器版本探测不到时 `· Shell:` 行只写名字（不补占位版本号）。`· Web search:` 一行从不缺——每一种态都写全（下「网页搜索面那一行」）。

`· docRoot:` 是项目状态项的伴随行，由 `docRootLine(agent)` 直接读已由 `refreshManifest` 刷新的 `agent.manifest.docRoot` 产出（零额外 IO，只列 `requirements` / `design` / `standards` / `batches` 里的非空声明；全空或 manifest 不可读时整行省略），让模型开场即见权威层根路径，不必靠记性先调 `manifest`。

**网页搜索面那一行（`· Web search:`）**：省略这一行，模型只会把「没说」读成「没配」或「不知道」。工具表回答的是「有哪些工具」，这一行回答的是「本环境能不能联网核实」——后者才是决定去不去查的那一条。

三段判据都取本次 run 的活工具表与配置，不读盘、不探网。**DeepSeek 合格**只写一次：`deepseekChannel(config) !== null`（`thincoder-core/tools/web-deepseek.mjs`，档内私有 ⇒ 本设计只给它加 `export`，判据体零改；逐条已 try ⇒ 永不抛）。两个工具各按自己的 `backend !== "local"` 取用。

| 事实 | 取值处 | 行上的写法 |
|---|---|---|
| MCP 搜索面 | `agent.tools` 里 `name` 命中 `/search\|web\|reader\|crawl/i` 且 `_mcpName` 是非空字符串的工具，取其 `_mcpName` 去重、按出现序 | `MCP: glm-websearch, webReader` |
| 挂着 MCP 工具、没有一条工具名命中 | 同上为空，且表里仍有 `_mcpName` 非空的工具 | `MCP: none matched by name (servers: kb, docs)` |
| 一个 MCP 工具都没有 | 同上为空，且表里没有 `_mcpName` 非空的工具 | `MCP: none` |
| `websearch` 在不在这一趟 | `agent.tools` 里有没有名为 `websearch` 的工具 | `websearch(absent)` |
| `websearch` 后端 | 在场时：`backendMode` 不为 `local` 且 DeepSeek 合格 ⇒ `deepseek`；否则 `websearch.apiKey` 解析出非空值 ⇒ `tavily`；否则 ⇒ `bing scrape` | `websearch(deepseek)` |
| `fetch` 在不在这一趟 | 同上，名为 `fetch` 的工具 | `fetch(absent)` |
| `fetch` 后端 | 在场时：`backendMode` 不为 `local` 且 DeepSeek 合格 ⇒ `deepseek`；否则 ⇒ `local` | `fetch(deepseek)` |

- **`_mcpName` 非空是 MCP 一段的门**：内置的 `websearch` 名字命中 `/web/` 却不带 `_mcpName`（该字段只在 `buildTools` 里赋值），只按名字判就会把内置工具报成一个 MCP 服务器。服务器条目没有名字时 `_mcpName` 为空，此行不报它——没有名字可写。
- **内置两条腿也判在场**：装配期剔除按 `name` 过滤，剔掉之后仍报 `websearch(...)` 就是与运行期相反的断言。
- **两侧的名称判据都是启发式，行文因此是提示、不是门**：名字里不含那四个词的搜索类 MCP 不会被报出。名字里带 `web` 的非联网工具会被报进来。把启发式的结论写成「没有搜索面」，模型据此不再去查，比不说更坏。
- **报服务器名而不是逐个报工具名**：工具名本就以服务器名为前缀（依据 `thincoder-core/mcp.mjs`「  const prefix = config.name ? `${config.name}_` : "mcp_"」），而 `buildTools` 另把原样服务器名存进 `_mcpName`。

`websearch(deepseek)` 说的是首腿，不是每次调用都走它：超过 128 字符的查询跳过 DeepSeek 腿（依据 `thincoder-core/tools/web.mjs`「      && typeof args.query === "string" && args.query.length <= 128) {」），直接落到 Tavily ∥ Bing。

**Tavily 键读不出来时行照写，不猜后端。** `websearch.apiKey` 的解引用会抛（依据 `thincoder-core/env-ref.mjs`「 *  - 变量未设 ∕ 空串 ⇒ 抛错（点名变量；无「未设即缺省」回退——不静默字面透传）。」），而 `fetchTavily` 把这次读放在 `try` 之外。

配着坏引用、又没有合格 DeepSeek 通道时，每个 `websearch` 调用都在走到 Tavily ∥ Bing 腿之前就抛错。此时写 `tavily` ∥ `bing scrape` 是与运行期相反的断言，正是这一行要消灭的那类假话。

处置：该段改写 `websearch(config-error)`，行其余部分照旧，并留一条 `logEvent("session-head:web-search-skip", …)`——与同档 `session-head:outline-skip` 同一条纪律：缺失不是无痕。`fetch` 那一侧的两次取值都不抛，因此没有这一支。

这一行不改变任何工具的可用性，也不参与任何调用门。它读不出结论时只改自己的写法，不向调用方抛错——注入失败不打断 run。

**纯构造器 `searchFaceLine({ tools, config })`**（`thincoder-core/agent/setup-reminders.mjs` 同档导出）产出这一行，`pushSessionHeadBlock` 在 `· Shell:` 之后调它。新名，`none found:` 查过三处：

- 同档的 `manifestStateLine` ∥ `manifestReportLine`——纯行构造器，但构造的是项目相位行。
- `thincoder-core/tools/web-deepseek.mjs` 的 `backendMode` ∥ `deepseekChannel`——判定谓词，不出行文。
- `thincoder-core/tools/web.mjs`——工具本体，无行构造面。

**载体 = `agent._sessionHead` 上一个字符串，不落 `agent.history`。** 装配期由 `assembleRequestMessages` 把它贴到**第一条真实用户消息**的副本末尾再进请求；线上那条消息逐字不动。

**为什么贴第一条真实用户消息**：A 段格每请求按格重拼，那本身就是每轮注入；贴当前条则头块每轮重发一次，是同一件事换了个位置。贴第一条则它在会话内出现一次，此后随历史走。

**锚点判据**：这一节是判据的唯一定义处，装配线代码块与「注入贴在哪一条消息上」都引这里。

判 `role === "user"`，且内容不是机器行——字符串形不以 `[System reminder:` 开头；分片数组形取第一个 `type === "text"` 分片判同一前缀，一个 text 分片都没有的不合格。

内容为空不参与判据：自动回合的用户消息就是空串（依据 `thincoder-cli/src/tui/timer-watch.mjs`「     openTurn: () => (runTurn ?? ctx.runTurn)("", { autoTurn: true, timerTurn: true }),」），它仍是这一轮的真实用户位置。

`isRealUserMsg` 不直接复用，理由只有一条：依据 `thincoder-core/history-window.mjs`「  return m?.role === "user" && typeof m?.content === "string" && !m.content.startsWith("[System reminder:")」——它只认字符串内容，分片数组形整条落空。

**为什么随压缩刷新**：压缩保留头 0 轮，第一条真实用户消息所在轮随中段离开线，锚点因此落到压缩边界后的第一条 ⇒ 压缩后重算重存一次，下一次装配就贴到新锚点上。

**省掉的是重算，不是字节**：块仍出现在每一条请求的载荷里，token 一分不少；变的是「每请求重拼」换成「两次生成之后跟着历史走」。

**写面**：`thincoder-core/context-push.mjs` 的 `setSessionHead(agent, content)` 是唯一写入口，只写这一个字段：不进人读线 `_fullHistory`、不进记录存储、不进会话存储，`read_history` 读到的因此仍是真实对话。

字段不取构造初值：`thincoder-core/agent.mjs` 的构造字面量列的是 `_inject: [], _pendingInject: [], _retained: [],`，其中没有本字段。

读面因此一律可选链取（`agent?._sessionHead`）：未写过时读到 `undefined`，`appendBlock` 当空文本原样返回，与「这一趟没有头块」同判；该档因此不在改动面。

`setSessionHead` · `none found:` 查过同档 `pushReal`（要求外层已有轮元素，且双写人读线与记录存储——机制文本走它就成了「真实对话」）∥ `pushRecord`（只写人读线）∥ `setInject`（写 A 段格位，本块不落 A 段）∥ `retain`（C 段条目，拼在 `system` 之后，位置不对）∥ `beginTurn`（只起空轮元素、不写内容）。「存一段只供装配取用的文本」没有现成面。

**幂等**：`content` 整段替换，不追加、不与旧值拼接——同一份八项重算两次的结果逐字相同，`_sessionHead` 上因此不会长成两份叠加。

**写入方单点**：`agent/setup-reminders.mjs` 的 `pushSessionHeadBlock(agent, { outline })`——现读八项并调 `setSessionHead`。· `none found:` 查过同档 `pushEnvStateReminder` ∥ `pushManifestStateReminder` ∥ `pushPeerReminder` ∥ `pushInjections`（四条都写 A 段格位）。依赖大纲由 `agent/setup.mjs` 的 `prepareRun` 构好传入（它要读库与源文件）。

`outline` 是必填参数、无默认：调用方给出这一趟的大纲正文，这一趟没有就明确传空串，块据此省掉大纲那一段；函数不替调用方补一个猜的值。

**大纲在两条 run 起点路径上都要拿到。** 现读构建坐在续跑进不去的一块里：依据 `thincoder-core/agent/setup.mjs`「if (!resume) {」与「          const summary = await buildSummary(agent.memory.db, agent.cwd, { origin: normalizeOrigin(agent.memory.codeOrigin) })」。


落点是把这段构建移到 `if (!resume)` 之外、`if (depth === 0)` 之内——新建与续跑各构一次，`tiny` 档仍不构。

`if (!resume)` 在 `pushReal(agent, { role: "user", content: input })` 之后闭合；其后另有 `if (depth === 0)` 块装着 `pushEnvStateReminder` ∥ `pushPeerReminder`。构建落进那一块或同判的一块，两者都在 `pushTimeReminder(agent)` 之前。

depth>0 的 run 传 `outline: ""`，块因此没有大纲那两行——子代理请求自带上行给的提示。

B 段那条 `pushInject(… OUTLINE_INJECT_PREFIX …)` 随载体换成块一并退役：大纲不再另成一条 B 消息；`tiny` 档不构与「`(no indexed` 开头的摘要不装」两条照旧。`OUTLINE_INJECT_PREFIX` 本身仍在消费，它成了块内大纲那一段的开头。

**不落槽**：它不在 `contextHistory` 里，装回的线上没有块，下一个 run 起点重算一次。理由与 A 段各格相同——它是环境不是对话，从盘上装回只会带回旧模式、旧槽与旧大纲。

**判据 = 这一项在会话内会不会变**：变的留在每轮路径上，不变的一个不剩地进这一块。

每轮路径上常态只有三格——`time` ∥ `peer` ∥ `mode`。

读法是「普通档、未压过、端壳没给编辑器上下文的会话」：压缩后的会话另有 `tasks` ∥ `plan` ∥ `work-state` 三格；自动回合的 `turn-domain` 每 run 无条件写一次；端壳给了编辑器上下文时 `editor` 有内容。这几种格都并进同一块，只是出现的条件不同。

`Session start`、`model`、`resumed` 三项不进：`agent._sessionStart` 的消费点全部直接读该字段（会话文件身份键、防写错档、轨迹关联、令牌槽），提示词侧零消费者；`model` 由 provider 配置决定，`resumed` 是一次性事件。

**刷新时机与落点**：两次，各有一个点名落点。

- **run 起点**：`thincoder-core/agent/setup.mjs` 的 `prepareRun` 里、紧随 `pushTimeReminder(agent)` 之后调一次 `pushSessionHeadBlock(agent, { outline })`。

这一行**不判 `depth`**：`prepareRun` 的 `if (depth === 0)` 块都在它之前结束，子代理 run（depth>0）同样走到这里，各 agent 各得自己的一份块。续跑同样走到这一行。
- **压缩后**：`thincoder-core/context.mjs` 的 `applyCompression` 内、`reinjectAfterCompaction(agent, workState)` 之后调一次——切完元素，`compaction-summary` 格也已经写好；大纲正文是调用方给的必填形参，`applyCompression` 用它重写块、不在体内重算（它是同步函数，读不了库与源文件）。

块内各值现读：工作模式走 `resolveWorkMode`，槽读 `agent._slot`，相位走 mtime 门控重读。

项目骨架大纲在 run 起点（新建与续跑各一次）与每次压缩前一刻通过 `repo_graph` 的紧凑 `queryOverview` 构一次；中途结构或依赖变化由 `repo_graph(action="overview"|"context"|"outline")` 按需取。

**读者判据**：线上六处读者取不到它（`cutTurns` ∥ `pruneStaleToolOutputs` ∥ `shrinkOversized` ∥ `buildCompressMessages` ∥ `saveSession` ∥ `read_history`），各条判据与改前逐字相同。`shrinkOversized` 因此不需要跳过分支：线上没有可截的那一枚。

计量面相反，必须看见它：`faceEstimate` 增一项会话头块估算并入 `fixed`，`overheadSegments` 增同名一段（`thincoder-core/token-window.mjs`）。

漏掉它，头块内容就是「每条请求里都在、每次读数里都不在」：压缩判定偏晚、越窗守卫少算、状态行少报——正撞 §2.5「显示与判定同基准」。

**依赖大纲的边界**：这一块只装大纲正文，不装仓库里的源码；索引范围与排除面归索引层（§6.14 面① ∥ 面⑥ ∥ 面⑦），大纲不另立一份名单。

B 的写入方（判决书里「全部保留」那一批，逐处归 B）：

| 写点 | 内容 |
|---|---|
| `agent/completion.mjs` 的七处 `agent.history.push` | 空回复 ∥ verify ∥ advisor 推回等纠偏 |
| `agent/run-stages.mjs` 的流规则告警 ∥ 结束信号缺席 ∥ 异常 finish ∥ 压不动 ∥ 固定开销越线的诊断回执（`compactNoopNote` ∥ `compactOverheadNote`）∥ 压缩失败注记 ∥ plan 节律提醒 | 回合中段的一次性提醒；诊断回执是一次事件、模型的下一轮看到就够，不进 `compaction-summary` 格——那一格只装 `context.mjs` 压出摘要时写的那条压缩摘要 |
| `agent/turn-loop.mjs` 的流规则 abort ∥ 中断提示 | 同上 |
| `agent/chat-call.mjs` 的流内中断提示 | 同上 |
| `agent/post-turn.mjs` 的到期 timer ∥ 自主目标轮次 ∥ 设计轮提醒 | 同上 |
| `agent/image-heal.mjs` 的图像自愈注记 ∥ `agent/timers.mjs` 的计时器提醒 | 同上 |
| `agent/run-start.mjs` 的消化要求 ∥ `agent-tools/context.mjs` 的工具回执行 | 同上 |
| `agent/setup.mjs` 的进程重启通告 ∥ 槽位降级警告 ∥ consult 基线缺失报错 | 同上；槽位降级警告写之前先判 `agent._pendingInject` 里是否已有同文（B 段没有固定格，同文判重就是这一族的摘旧手段，做法照 `agent/setup-reminders.mjs` 的 `if (history.some((m) => m.content === line)) return false`），有则不推——每 run 推一条同文会随 run 数累积 |
| `agent-tools/plan.mjs` 的两处 push ∥ `agent-tools/eng.mjs` 的两处 push ∥ `thincoder-core/agent/turn-domain-text.mjs` 的 `injectEngineeringReminder` | 模式与计划的一次性提示；工程模式翻转两向各一条——翻转是事件，下一轮看到就够，归 B 不进会话头块（块里装的是会话起点的工作模式，状态不因翻转提示离开 A 而丢） |
| 异步族十档的 `pushReal`（`agent-tools/subagent-async.mjs` ∥ `consult.mjs` ∥ `parent-channel.mjs` ∥ `bash-async.mjs` ∥ `browser-async.mjs` ∥ `ssh-session.mjs` ∥ `async-settle.mjs` ∥ `async-discard.mjs` ∥ `advisor-async.mjs` ∥ `agent/digest-account.mjs`）∥ `agent/turn-loop.mjs` 的异步投递 | 异步结果、consult 结果、子 → 父消息、未结消化要求：原文只在这一次投递里给模型看，此后靠人读线 ∥ 记录存储 ∥ 满上限的升级终局披露

C 只有一族：

- `skills`：`agent-tools/skill.mjs` 装进来的 `<skill-loaded name="…">`，名字 = 技能名；装过一次就每次请求都带，同名替换。它不是永不离开：换会话 ∥ 复位时整段清空——`thincoder-core/session-lifecycle.mjs` 的 `applySession` 与 `resetSessionState` 两处写 `agent._retained = []`（全仓该字段的赋值只有这两处，另加 `thincoder-core/context-push.mjs` 的一处补空初始化），所以重开同一会话后技能块不在场，要由 `skill` 工具重新装载。

**存留面**（需求 `SESSION.md` §3「双线与记录」）：机制合成的注入——A 全部、B 全部——一条都不落任何一条线；真实的异步通知（异步结果 ∥ consult 结果 ∥ 子 → 父消息 ∥ 中断提示）的持久写入只落人读线，用既有的 `pushRecord`（人读线留档单点，机读线零触），写点在通知产生时。它们给模型看的那一份一律住 B（`agent._pendingInject`），都不进 `agent.history`、不落槽。

A 的格位装的是内容而不是消息条目：`setInject` 把一格写成 `{ role: "user", content, transient: true }` 存进 `agent._inject`（写法照 `agent/setup-reminders.mjs` 的 `setInject(agent, "time", …)`），装配期再把非空格的 `content` 并成一块；C 一条 `{ role: "user", content }`。不新造对象形，也不在消息上加身份字段——贴到原消息上的只有一段文本。

`transient` 是既有的仅本地标记，`thincoder-core/escape.mjs` 的 `stripLocalMessageFields` 剥的是三项——`transient` ∥ `ts` ∥ `turn`。依据 `thincoder-core/escape.mjs`「剥离仅本地使用的整消息标记字段（transient/ts/turn）——发送给 provider 前移除。」

该档注释写明严格 OpenAI 兼容的服务端会把消息级未知 key 当成非法字段直接 400：多一个字段就得多登记一处剥离，漏了就是 400。

`turn` 退场后留在表里无害：本设计不往消息上加这个字段，表里多剥一项不改变任何一条消息的形态。

「这是哪一条」因此不由消息上的字段给出，而由它占的那一格（A）或那个名字（C）给出。摘旧版本于是不再需要扫描：写那一格即覆盖旧值，不比字符串、不扫线上消息。靠线上消息维持的那批机制随之退场（本节只留规则）。

换掉旧条照既有写法，不发明：`agent/setup-reminders.mjs` 的 `pushManifestStateReminder` 已经是这个模式——生产者持自己那条的活体引用（`agent._manifestLine`），值变了摘旧的落新的。本设计把它收成「固定次序里占定一格」：换就是覆盖那一格，任何一方都不比对消息上的字段。

### 暂停注入（代码保留可恢复）

下列注入停掉，不进任何一段；代码注释保留，不删。停掉之后它们不是「第四类」，是不再存在的注入。

| 位置 | 停什么 |
|---|---|
| 同档的 `formatSkillListing` 支 | 技能清单不进系统提示词（`skill` 工具装进来的技能正文仍进 C） |
| 同档的 `scopedRulesBlock` 支 | `.cursor/rules` 常驻集全文不进系统提示词 |
| `thincoder-core/rules.mjs` 定义的 `injectScopedRules`（调用位 = `agent/dispatch.mjs`） | 作用域规则不再 JIT 注入；`.cursor/rules` 整面不进上下文 |
| `agent/setup.mjs` 的 OS 行 | 顶层目录树快照（`<untrusted_cwd_listing>`）去掉；OS ∥ Working directory 两段并入会话头块，行本身退役 |
| 同档 `collectGitContext` 支 | git 上下文不注入 |
| `agent/post-turn.mjs` 的停滞检测块 | 重复调用提醒不注入，该块的签名累积与判定一并停用 |
| `agent/record-results.mjs` 的后台索引失败提示 | **删**（不是暂停）：降为日志，注入路径不保留 |

**在注入的四支（不在暂停表）**：项目指令全文 → 系统提示词（`injectProjectRules` 的开关决定注不注）；项目依赖大纲 → 会话头块（`agent._sessionHead` 一个字符串；会话起点与压缩后各重算一次，不每回合重拼）；预取文档 ∥ 预取记忆 → B 段 `pushInject`（每回合一条、不跨回合留存）。判据是 CLI 50-1 的两半：normal 档注入了、切 tiny 不再新增。

`agent/setup.mjs` 的 run 开头注入 = 项目指令（系统提示词）∥ 会话头块 ∥ 预取文档 ∥ 预取记忆 ∥ 进程重启通告；`pushTurnReal` 之后的三个注入点全部保留（`pushPeerReminder` ∥ `pushInjections` ∥ 当前时间行）；第五个「待发队落线」不再存在——待发队由装配读取，不再倒进机读线。

### 装配线

请求消息的唯一构造点 = `assembleRequestMessages(agent, { systemPrompt })`（`thincoder-core/context-push.mjs`，与 `pushReal` 同档：一个档管消息怎么进线、怎么出线）：

```js
// agent._inject = 固定次序上的 10 格，一格一个内容 { role: "user", content, transient: true }；没写过的格为 null
// agent._retained = 累积条目，每项 { name, message }（message = { role: "user", content }），装配时取 message
// agent._pendingInject = 一次性事件的消息数组，每项 { role: "user", content }
// 会话头块不在 _inject：它是 agent._sessionHead 上一个字符串，装配时贴到第一条真实用户消息的副本末尾（下「会话头块」）
const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")   // 压缩摘要：被摘要覆盖的那段最早历史，装配在对话之前
const slots = Array.isArray(agent?._inject) ? agent._inject : []
const out = [{ role: "system", content: systemPrompt }]        // 这一条不变
for (const entry of Array.isArray(agent?._retained) ? agent._retained : []) {
  if (entry?.message) out.push(entry.message)                  // C：累积内容
}
if (slots[summaryAt]) out.push(slots[summaryAt])               // 压缩摘要：会话历史流的头部
const line = flattenHistory(agent?.history)                    // 拍平一次：下面三处都读这一份
const turnBlock = slots.filter((m, i) => i !== summaryAt && m).map((m) => m.content).join("\n")  // A 其余 9 格并成一块
// 两个锚点：头块贴第一条真实用户消息（判据见「会话头块」），每轮块贴最后一条用户消息
const headAt = line.findIndex(isSessionHeadAnchor)
const turnAt = line.findLastIndex((m) => m?.role === "user")
for (let i = 0; i < line.length; i += 1) {                      // 对话流：每条都是真的用户输入 ∥ 回复 ∥ 工具结果
  const m = line[i]
  if (i !== headAt && i !== turnAt) { out.push(m); continue }   // 不贴的那条原样进请求
  out.push({ ...m, content: appendBlock(appendBlock(m.content, i === headAt ? agent?._sessionHead : ""), i === turnAt ? turnBlock : "") })
}
for (const m of Array.isArray(agent?._pendingInject) ? agent._pendingInject : []) out.push(m)  // B：一次性事件，发完即弃
return out
```

- **对话流展平一次，每条消息只进一次**：`line` 是这一趟唯一的拍平结果，非锚点消息走 `out.push(m)`，锚点消息走它的副本，两条路由 `continue` 隔开——一次请求里任何一条消息因此恰出现一次。
- **`isSessionHeadAnchor` ∥ `appendBlock` 是装配线档内私有的两个小函数**（都不导出，不是新的公开名）：前者就是「会话头块」那节的锚点判据（不另立第二份），后者按内容两形接一段文本，`text` 为空时原样返回。
  - `isSessionHeadAnchor` = `existing but unusable:` 查过 `thincoder-core/history-window.mjs` 的 `isRealUserMsg`——它只认字符串内容，分片数组形整条落空（下「会话头块」）。
  - `appendBlock` = `none found:` 查过同档的导出（`INJECT_SLOTS` ∥ `beginTurn` ∥ `pushReal` ∥ `pushInject` ∥ `setInject` ∥ `retain` ∥ `pushRecord` ∥ `flattenHistory` ∥ `flatIndexOf` ∥ `positionOf` ∥ `assembleRequestMessages` ∥ `normalizeMachineLine`）——没有一条「在一段既有 `content` 末尾接一段文本、字符串与分片两形各一贴法」的现成面。
- **三个载体各自判「在不在」**：`_retained` ∥ `_inject` ∥ `_pendingInject` 三处都先 `Array.isArray` 判这个数组在不在，再逐条 `if (m)` 判这一格空不空——两个守卫管两件事，缺任一个都与 §1「已知边界」的「A 段每请求重拼」条对不上。缺 `Array.isArray`，`_inject` 为 `null` 时取下标与遍历当场抛，而那一条写着「为空时一条都不拼」；缺 `if (m)`，没写过的格是 `null`，会照样进请求。
- **次序为什么是 system → C → 压缩摘要 → 对话（头块贴在首条用户消息上）→ B**：稳定前缀 = `system` ∥ C ∥ 压缩摘要 ∥ 对话首条以前的一切——C 只在装技能时变，压缩摘要只在压缩时变，对话只追加；A 的其余 9 格里 `time` 每回合都变、`peer` ∥ `mode` 随时变，B 每回合进出。它们落在本轮用户消息上，因此变化的块只落在当前这一轮里，旧轮次的字节不被改动。
- **压缩摘要为什么破一次前缀规则**：它代表被摘要覆盖的那段最早历史，语义位置在对话开头，排在对话之后就成了「比全部真实对话都新」的一条。压缩是低频动作，一次压缩只让前缀失效当次一次；把 9 个高频格留在尾部这条理由对它不成立。例外只此一格，因此装配按格名摘它，不按「哪几格该提前」另立名单。
- **角色**：A 与 C 一律 `role: "user"`，沿用这些注入原本的角色（`agent/setup.mjs` 与 `setup-reminders.mjs` 的写入点都是 `role: "user"`）；装配不补 `role`、不换角色，也不新造第二条 `system` 消息。
- **B 的清空时机 = 回合结束**，不是 `chat` 返回处：一个回合内模型会发多次请求（每次工具调用一轮），在返回处清等于这条提醒只看得见一次，模型做到一半就丢掉「还要做什么」。整回合内每次请求照常带上它，回合收尾时清空；不在入队处清，两次发送之间到达的提醒因此不会被顺手丢掉。
- **清的是投递副本，不是账本**：清 `agent._pendingInject` 不动 `agent._pendingAsyncResults` 一条。后者是异步族的中转容器（`agent-tools/async-settle.mjs` 的 `parkAsyncPending` 停靠，`agent/run-start.mjs` 在 run 起点按 role 分发——「pending 单容器……投递 ≠ 销账」）。副本清掉不改投递账，`_daDelivered` 维持真：`_daDelivered` 除投递门控外还有两个读者——`agent/run-start.mjs` 的 fallback 分区与 `agent/suspension.mjs` 的 idle 清场，两者都按它判「已投递未销账条不重投、留容器」；翻回假就是同一条再投一次、条目离容器、report 被清。重投只发生在系统轮（用户回合不投）：非系统轮在门控第一句就返回。依据 `thincoder-core/agent/digest-account.mjs`「if (autoTurn !== true) return false」与「return entry?._daDelivered !== true」——投递只会发生一次，推迟不换第二次投递，内容靠满上限的升级终局披露回到会话。
- **异步任务运行期零模型可见消息**：进度只落面板，结算时一条摘要（`bash-async` ∥ `browser-async` ∥ `subagent-async` ∥ `consult` 各一处投递）。所以没有「中间进度」可清——B 段清的就是那一条已投递的摘要。
- **跨重试**：`agent/chat-call.mjs` 的自愈重发（`healImageRejection` 之后那一次 `chat`）与首送共用同一个 `assembleRequestMessages` 结果，因此 B 的条目在两次发送里都在；副本只在回合收尾清一次。
- **压平单点** = `flattenHistory(history)`（同档）：外层按序，每个元素的 `messages` 按内层顺序展开。三个调用方——`agent/chat-call.mjs` 的回合请求、`compress-form.mjs` 的摘要请求、`explore-distill.mjs` 的蒸馏请求，各自不再自拼一份。
- **两处同形构造收敛**：`agent/chat-call.mjs` 的回合请求与自愈重发都写 `{ messages: [{ role: "system", content: systemPrompt }, ...agent.history] }`（首送一处、重发一处，该档注释「发送选项（首送 ∥ §6.26 自愈重发共用——两送除 messages 外逐字同参）」）。两处都收敛到 `assembleRequestMessages`。
- **剥离**：`stripLocalMessageFields`（`thincoder-core/escape.mjs`）仍在压平之后、格式分发之前剥本地字段三项（`transient` ∥ `ts` ∥ `turn`）。剥离表不新增项——这正是载体项不新造身份字段的硬理由；`turn` 已不在消息上，那一项留着不改变任何一条消息的形态。

### 注入贴在哪一条消息上

A 段逐格存这个形不变：`setInject` 与 `agent._inject` 不动，十格的次序照旧；并成一块发生在上节装配线的那一次循环里。

十个名字的去向：`compaction-summary` 仍单独排在对话之前；其余九格——`tasks` ∥ `plan` ∥ `work-state` ∥ `peer` ∥ `time` ∥ `mode` ∥ `turn-domain` ∥ `run-overlay` ∥ `editor`——按格序并进同一块。`agent-tools/context.mjs` 读 `_inject` 逐格取内容的那个面因此零改。

**贴给哪一条**：判据只在拍平线（`flattenHistory` 的结果）上取位置，不缓存下标、不留活体引用。

- **每轮 A 块**：线里**最后一条** `role: "user"` 的消息，块接在它的 `content` 末尾（写的是副本）。
- **会话头块**：线里**第一条**满足「会话头块」那节判据的消息，同样贴副本。

**用户消息在不在看线，不看「本轮元素」**：`agent/setup.mjs` 的 `if (!resume) {` 块内才有 `pushReal(agent, { role: "user", content: input })`，续跑那一轮不写新用户消息。按线向上取最后一条用户消息，续跑时就贴到装回线里的那一条上。

**取不到锚点时的返回面**：`findIndex` ∥ `findLastIndex` 返回 `-1`，那一处不贴；装配照常返回，不新造消息。这是两个查找函数的返回面处置，不依赖某一种会话状态：任何让它返回 `-1` 的输入都走这一支，且装配结果里不因此多出一条消息。

**两个锚点落在同一条消息上时**（线里只有一条合格用户消息）：副本先接会话头块、再接每轮块，中间换行；顺序固定，不合并成一段。

**内容两形**：用户消息的 `content` 可以是字符串，也可以是分片数组——依据 `thincoder-core/agent/record-results.mjs`「content: [{ type: "text", text: parsed.text }, ...parsed.images]」。字符串 ⇒ 换行接上一段文本；数组 ⇒ 末尾加一个 `{ type: "text", text }` 分片。

一次请求里因此最多只有一条承载 A 段的机制文本，不是每格一条。

**自动回合落在这里**：自动回合的输入是空串——`thincoder-cli/src/tui/timer-watch.mjs` 的 `openTurn: () => (runTurn ?? ctx.runTurn)("", { autoTurn: true, timerTurn: true }),`。`prepareRun` 照旧写一条空内容的用户消息。

触发这一轮的文字本就是 A 段的一格：`thincoder-core/agent/run-start.mjs` 的 `setInject(agent, "turn-domain", text)`，文本出自 `agent/turn-domain-text.mjs` 的 `AUTO_TURN_DIGEST_DOMAIN` ∥ `TIMER_TURN_DOMAIN` ∥ `UPSTREAM_TURN_DOMAIN`。

两者因此在同一次装配里并成一条消息：触发文本在前，`time` ∥ `peer` ∥ `mode` 在后，挤满那条用户消息，而不是每格各发各的。

**为什么不在 `prepareRun` 里拼**：那一处只能拿到自己写的几格，A 段其余格的写入时间晚于它（`run-stages.mjs` 的回合头会覆写 `time`）；装配点是每次发送前唯一能同时看到全部格的地方。

### 压缩摘要的位置

本物件的中文名 = 压缩摘要，代码标识符 = `compactionSummary`，`_inject` 格名 = `compaction-summary`。名字回答两件事：来路是压缩，性质是摘要——它是被摘要覆盖的那段最早历史唯一剩下的形态，不是旁注也不是批注。

压缩摘要住 `agent._compactCheckpoint.compactionSummary`（槽里 `compactCheckpoint` 同源，`SESSION.md` §2；旧键 `note` 装回时认一次，写只写新键），写它的同时写进 `agent._inject` 的 `compaction-summary` 格。

回声明占位（`COMPACTION_PLACEHOLDER`）不在装配线上：它原本是插在压缩摘要与对话首条之间、把两条相邻 `assistant` 隔开的那条合成消息。压缩摘要排在对话之前（`system` → C → 压缩摘要 → 对话），其后接的是真实对话首条，没有相邻 `assistant` 要隔开。

压缩之后请求的排序 = `system` → 累积段 → 压缩摘要 → 对话首条，压缩摘要是 `role: "user"`，紧接在累积段之后。它不在机读线上（`head` 恒空、线上只剩 tail），位置由装配给出，不由线给出。压缩后的请求里首条非 system 消息因此是累积段或压缩摘要本身，不会是 `assistant`。没有压缩摘要的线（没压过的会话、或 `compaction-summary` 格为 `null`）仍是 C ∥ 对话首条。

压缩摘要紧接在累积段之后，两条 `role: "user"` 因此相邻；再往后 tail 首条也常是用户输入。这条相邻与次序方向无关：压缩摘要以 `role: "user"` 注入，而对话首尾都可能是用户输入——tail 首条常是，回合第一个请求那一刻线上最后一条正是 `pushReal` 刚写进去的那条。它落在对话的任一侧，紧挨着它的都可能是一条用户输入。

相邻 `user` 由两处已实现的合并接手：`thincoder-core/provider/anthropic.mjs` 的 R10（同处注释原文「R10：转换后相邻同 role 合并，块按原序拼接（user 侧 tool_result 仍恒在前）」）与 `thincoder-core/provider/google.mjs` 的「Gemini doesn't allow consecutive same-role messages; merge」。

这里不新立守护，依据两条。其一，核内唯一声明首条须 user 的一路已经补了——`thincoder-core/provider/anthropic.mjs` 的 `convertMessages` 的 R11 在首条不是 user 时前插一条 `role: "user"` 占位消息。

占位正文取常量 `CONTINUED_HISTORY_TEXT`（`"[conversation continued from the history below]"`），同处注释原文「R11：首条须 user（精简历史可 assistant 开头）；全空输入不造占位消息（I1）」。

其二，其余三路（openai 族 ∥ google ∥ responses）核内已查无首条处理：`thincoder-core/provider/normalize.mjs` 的四个导出——`capHistoryImages` ∥ `stripRejectedImages` ∥ `stripImagesForTextModel` ∥ `normalizeToolPairing`——没有一处读首条角色；`thincoder-core/provider/core.mjs` 的 `chatImpl` 在格式分派前后也没有首条判定，既无修补也无断言。

新立守护要有可复现场景——哪条数据 ∥ 哪行日志 ∥ 哪次用户报告让它撞过墙；核内没有这样一条记录。同一句注释也写着「精简历史可 assistant 开头」——这个输入形态不是本设计造出来的；服务端是否接受首条非 user，核内没有可读依据（unverified），这里不替它立断言。

`COMPACTION_SUMMARY_TOKEN_ESTIMATE`（`thincoder-core/token-window.mjs`）只量摘要正文一项：占位那一项没有别的读者，留着就是给一条不存在的消息留预算；压缩摘要不带固定前缀（§6.1），前缀那一项同样没有读者。

**压缩摘要只有摘要正文本身**：不拼任何固定前缀、不恢复框定文本，摘要正文的口吻也不改——写进 `compaction-summary` 格的就是本次摘要正文逐字（§6.1）。

计量链不随位置变：`faceEstimate` 逐格累加 `_inject` 的内容、`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 按预留额计（§2.5 ∥ §4），两处量的都是「这一格有没有内容、占多少」，与它在请求里排第几条无关。`fixed` ∥ `fixedFloor` ∥ `tailBudgetTokens` ∥ `post` 的算式因此一行不动。

**需求落点**：本节承载需求 §4「摘要与双线」的「压缩摘要的装配位置：会话历史流的头部，`system` 与累积段之后、对话第一条消息之前」，与需求 §10「验收」的「压缩摘要的装配位置在累积段之后、对话第一条消息之前；累积段为空时它紧随 `system`。排在对话之后即为不满足」。

本节说的是装配面（回合请求里的位置）。压缩调用面上的位置——上一次摘要紧跟 `system`、在被摘要的中段消息之前——归 §6.2「累积摘要」：两处位置分属两条请求，各由需求 §4 的一句话定死。

### 压缩的切点

切点 = `{ turn, msg }`：第一条留下原文的消息——第 `turn` 个外层元素的前 `msg` 条随中段进摘要，`(turn, msg)` 起的消息原样留下；`turn` 之前的轮元素整条移出外层。

切点的整数对由 `splitHistory`（`thincoder-core/token-window.mjs`）在拍平视图上算出（`{ headEnd, tailStart }`）；结构上的切是位置。两向换算各一处，同住 `thincoder-core/context-push.mjs`：

- 位置 → 拍平下标 = `flatIndexOf(history, pos)`——喂 `splitHistory` 的 `protectFrom`（下「保留窗与跨轮清理」）。
- 拍平下标 → 位置 = `positionOf(history, flatIndex)`——`applyCompression` 收的仍是 `headEnd` ∥ `tailStart` 两个整数（签名不动），函数体开头用它换算一次，此后只碰结构。`applyCompression` 自己不校整数，它只有 `assertWorkState` 那条契约检查；整数守卫在 `splitHistory` 的第四参 `protectFrom`（`thincoder-core/token-window.mjs`：「`if (!Number.isInteger(protectFrom) || protectFrom < 0)` ⇒ 抛并点名该参数」）。`positionOf` 三档：`0` ⇒ `{ turn: 0, msg: 0 }`；等于拍平总条数 ⇒ 线尾 `{ turn: 外层轮元素数, msg: 0 }`（与「取不到起点传拍平条数」同形）；小于 0 或大于总条数 ⇒ 抛并点名该参数，不夹到边界——夹一下就把越界算成合法切点。

摘要正文写进 `_compactCheckpoint`（`{ compactionSummary, turnsCovered }`）。`applyCompression` 因此只做这几件事：

- 切外层元素（含 `turn` 那一轮的内层头段）；
- 写压缩摘要格（`setInject(agent, "compaction-summary", compactionSummary)`）；
- 写检查点；
- 调 `reinjectAfterCompaction(agent, workState)` 回注（§6.1 的三段各写自己那一格）；
- 按 §3.1 重定实测基线（`rebaseMeasured`）。

回注是调用而不是内联：回注三段各有自己的格与生成方，收在那一处函数里，`applyCompression` 只管按序调它一次。`workState` 的契约检查在函数体开头（`assertWorkState`，§6.1「契约」）。

在途轮不需要重定：它就是外层最后一个元素，而切点取的是尾，在途轮落在尾里。切点落在它内层中部时，它留下的那截仍在同一个元素里。

### 保留窗与跨轮清理

保留窗宽 = 配置键 `agent.keepToolTurns`，取值域 = 非负整数。正数 N ⇒ 最近 N 轮（按外层轮元素数）；0 或未配置 ⇒ 全部轮次原样保留，一条工具过程也不删。

线上窗内那几轮的工具调用与结果原对象、原文、原顺序留着，不裁、不移、不重写。

第 k 轮完成登记时，第 k−N 轮的 `assistant(tool_calls)` 与配对 `tool` 结果在那一刻从它自己的内层数组里删掉。

目标轮只在轮记录侧判定：`expiringIndex = _turns.length − N`，`expiring = _turns[expiringIndex] ?? null`。

机读线侧按自己的长度独立定位：`lineIndex = history.length − 1 − N`，`expiringTurn = history[lineIndex] ?? null`。

两个下标不是同一个数。压缩把被摘要覆盖的轮元素整条移出外层之后，`_turns[i]` 对应 `history[i − k]`（k = 压掉的轮元素数）；`thincoder-core/context.mjs` 的 `applyCompression` 用 `agent.history = cutTurns(before, from, to)` 重写机读线，`cutTurns` 只产出新的外层数组、全文不碰 `_turns`。

拿 `_turns` 侧的下标去索引 `history`，压缩之后落到偏晚 k 轮的位置——k ≤ N 时正落在保留窗内，删掉的是窗内那一轮。

窗宽 0 时 `_turns[length]` 越界、`expiring` 为 null，因此一条也不删；`lineIndex` 那一刻指向在途轮（`history.length − 1`），由 `if (expiring)` 这道闸挡住。两条合起来给出「一条也不删」，闸必须在实现里保留。

`_turns.push` 在取值之后：压缩之前 `history` 比 `_turns` 多一个尚未登记的在途轮元素，尾部一项对一项；压缩之后两个长度各自独立，登记当刻 `_turns` 比 `history` 多 k 条（k = 压掉的轮元素数）。

保留窗起点 = `retentionWindowStart(agent)`，返回 `{ turn: 外层轮元素数 − 窗宽, msg: 0 }` 或 `null`（轮元素不足窗宽）。它不返回拍平下标。窗宽 0 时返回 `{ turn: 外层轮元素数, msg: 0 }`——合法线尾位置，`flatIndexOf` 把它换算成拍平总条数，`splitHistory` 的 `Math.min(tailStart, protectFrom)` 因此不变 ⇒ 不额外保护、压缩照常工作。

取值域的归一只有一处：`nonNegativeIntValue(raw)`（本体住 `thincoder-core/model-context.mjs`，`window-policy.mjs` 以 import + re-export 转口）——数字或数字串且有限非负整数取该值，其余（负数 ∥ 小数 ∥ 非数字 ∥ 布尔 ∥ 对象 ∥ 缺省 ∥ 空串）给 `null`。`agent.compactThreshold` 与 `agent.keepToolTurns` 共用这一个谓词：两个键的合法输入面于是同一条（空值或非负整数），差别只在取值之后的语义。

`toolProcessWindow(agent)`（`thincoder-core/agent/turn-tool-process.mjs`）读 `agent.config.agent.keepToolTurns`，经 `nonNegativeIntValue` 取值，`null` 记 0（全部保留）。两个消费方（`retentionWindowStart` ∥ `thincoder-core/agent/turn-projection.mjs` 的 `registerCompletedTurn`）都从它取，不在各自函数里重判一次。

为什么窗宽 0 不等于「保护全部历史」：两者在 `splitHistory` 上方向相反。`protectFrom = 0` 把切点钉在线的开头、中段为空、压缩无事可做；窗宽 0 要的是「不额外保护」，起点落在拍平总条数上。把 0 映射成前者，等于用一个保留设置关掉压缩。

窗宽的取值范围不加上限：它就是用户要的保留量，装不下时的报错由越窗守卫给（下「已知边界」）。

非法值分两条路处置，主路径是拒写：三端输入面只收空值或非负整数，负数 ∥ 小数 ∥ 非数字在输入处被拒绝并说明原因，一个字节也不落盘。手改配置与旧版本落盘的键绕过输入面，这一路不阻断启动——装载期（`thincoder-core/config.mjs`）把该键清出内存镜像、按缺省语义取值（`keepToolTurns` = 全部保留，`compactThreshold` = 自动派生），并告警一条点名键名与取值；一次进程内同一个键只响一条。运行期读点仍过同一个谓词，那是兜底，不是主处理路径。

**显式线高过输入上限 `limit` 是另一条门**：那样的线永远不会触发（请求先撞 `limit`），写下去等于把压缩关掉，不是「更早压」。判据单源 = `resolveCompactThreshold` 交回的 `overLimit` 读数 `{ value, limit }`，三端输入面据它拒写并点名上限（CLI `/config` 数值项、桌面 `settings:agent` 段级失败面、VSC 面板整载荷零写）；手改配置绕过输入面时，装载期告警一条并回落 auto（派生线），与非法值同一条路。上限 = `policyBudget(provider).limit`，按当前窗口与输出预留现算——换模型或换档位后同一个数可能从合法变越界，所以判据在写入那一刻取，不缓存。

这个键不进 `thincoder-core/config-defaults.mjs` 的 `DEFAULTS.agent`。缺省即全保留，表里再留一个 2 就是第二个默认值，而「默认保留两轮」与「未配置 = 全部保留」方向相反——补一个回去，等于把这条键的缺省静默改成保留两轮。表里这个位置只留一条注释，内容就是这两句（缺省 = 全部保留；补一个默认值即推翻本键的缺省），与同表 `compactThreshold` 处那条「无默认值」注记同形；没有这条注记，后来的人会当成漏项补回去。

`agent.keepToolTurns` 的三端写面与文案（三份控件，文案同义）：

| 端 | 控件落点 | 文案 | 拒写面 |
|---|---|---|---|
| CLI | `/config` 主菜单的 `agent.keepToolTurns` 数值项 | `agent.keepToolTurns = <N 轮 ∥ (all)>`；写入数值，0 照写 | 负数 ∥ 小数 ∥ 非数字：报一行「只收非负整数（0 = 全部保留）」，不落盘 |
| desktop | `thincoder-desktop/renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS`（`kind: "number"`、带非负整数规则） | `settings.agent.keepToolTurns`：`Tool turns kept (0 = keep all — whole numbers)` ∥ `保留几轮工具记录（0 = 全部保留；只收整数）` | 控件回退现值，段级失败面点名该键与取值 |
| VSCode | `thincoder-vscode/webview/settings-agent.js` 的 `ag-keeptoolturns` 输入框 | `settings.keepToolTurns`：同上 | `saveAgentSettingsFromPanel` 整载荷零写，回一句点名该键与规则的报文 |

三端都把合法输入原样写盘：0 就是 0，空输入才删键。语义只由解析层给，写面不在自己那端把 0 改写成删键——那会让「磁盘上 0」与「磁盘上没这个键」变成两个没人能分辨的事实源。

三端的拒绝判定只有一份实现 = `nonNegativeIntValue`（`thincoder-core/model-context.mjs`，`window-policy.mjs` 转口；同节上文）。通道按各端运行环境分三种，判据仍是一份：

| 端 | 通道 | 依据 |
|---|---|---|
| CLI | 直接 import `@thincoder/core/window-policy.mjs` | `thincoder-cli/src/tui/cmd-config.mjs` 已在同一包解析下引核模块（`import { resolveWorkMode, setConfigWorkMode } from "@thincoder/core/config.mjs"`），不新增依赖面 |
| VSCode | 直接 import 同一模块 | `thincoder-vscode/src/extension/settings-panel-write.mjs` 是纯 Node 档（头注「纯 Node——无 vscode import」）且已引 `@thincoder/core/config-io.mjs` |
| desktop | 主进程校验，renderer 只采集与显示 | renderer 是浏览器环境、零直连核模块：`thincoder-desktop/renderer/mount-settings-segments-agent.mjs` 头注「写径 = `settings:agent` `{ patch }`」，`thincoder-desktop/renderer/app.mjs`「零直连 IPC（只经窄桥 `window.thincoder.invoke`）」，实测该目录对核模块零 import。判定落在主进程 `thincoder-desktop/src/main/settings.mjs` 的 `settings:agent` 写径：在 `_checkKnownKeyValue` 同一道校验循环里过 `nonNegativeIntValue`，给 `null` ⇒ 回执 `{ ok: false, reason }` 点名该键与规则、零写盘；renderer 把回执渲染成段级失败面，控件回退现值 |

renderer 的 `namedOut` 只做既有 P14 归一（空 ∥ 非数 ⇒ 零发送），不判取值域：取值域在 renderer 与主进程各写一次，就是这条规则的第二份实现。

`splitHistory` 在拍平视图上算（配对修复与 `suffixTokens` 都在拍平序），第四参 `protectFrom` 收拍平下标：起点由 `flatIndexOf(history, pos)` 换算一次，线上不存下标。

跨轮清理的判据仍是两样：该轮内层里带 `tool_calls` 的 `assistant` 消息，与 `tool_call_id` 落在该轮调用集里的 `tool` 结果。按整组删；混合消息（文本 + `tool_calls`）就地删调用块、留文本（逐字不变）。

内层没有调用组 ⇒ 不删、不改线、不留痕：没有可删的项就是没有可删的项。

### 写入面

- `pushReal(agent, msg)` — 对话消息（用户输入、模型回复、工具结果、图像）。只做一件事：追加到**外层最后一个轮元素**的内层 `messages`。不读任何账、不判轮界、不起轮元素——外层为空即这一轮没有起点，属编码错误，抛出而不就地补一个。
- 轮元素的起点 = run 入口，与建账同一个位置：`beginRun` 的 `if (!resume)` 块里起一个轮元素，`resume` 续跑沿用链上那一个。续跑而外层为空（旧槽没留机读线）时也在这里起一个。新回合一个轮元素，由 run 的入口决定。
  依据 `thincoder-core/agent/run-start.mjs`「账本：续跑沿用同一本（链内各段一笔账）；新回合重开一本（中止 ∥ 异常后也不沿用旧账）。」——轮界与账界本来就是同一件事，分两处各判一次就会分叉。
- `pushReal` 的双写（人读线 ∥ 记录存储）与 `_fullHistory` 的尾窗驱逐照旧。
- `pushInject(agent, msg)` — B 段：进 `agent._pendingInject`，不进人读线。
- `setInject(agent, slot, content)` — A 段：把 `agent._inject` 第 `slot` 格写成 `{ role: "user", content, transient: true }`（有旧的就地覆盖，没有就占格；`content` 为空 ⇒ 该格写成 `null`）。`slot` 必填、无默认：默认一格就是替调用方决定它往哪儿写。
- `retain(agent, name, content)` — C 段：按名字追加；同名替换那一条，不动别的条目。写入的条目形 = `{ name, message: { role: "user", content } }`——注释与 `retain` 签名、装配代码块三者同一形：签名收 `content`，存进去的那一条就是上面代码块里的 `e.message`。
- `pushRecord(agent, record)` — 人读线留档单点（机读线零触）：真实通知照旧写人读线。它与人读线那三段同源：`pushReal` 与 `pushRecord` 共用一个档内私有的 `appendHumanLine(carrier, msg)`（打 `ts` ∥ 追加 `_fullHistory` ∥ 追加记录存储 ∥ 尾窗驱逐），不构造假载体去复用 `pushReal`——现有写法是 `pushReal({ _fullHistory: …, _recordStore: …, _historyWindow: …, history: [] }, record)`。那是占位依赖：`pushReal` 的机读线那一半一旦多写一处，弃数组承接就悄悄丢一条，而没有任何断言看得见。
  端侧同形的一份收敛到它：`thincoder-desktop/src/main/session-io.mjs` 的 `appendRecord(agent, record)` 直调 `pushRecord(agent, record)`，删掉自造的 `{ …history: [] }` 载体；端侧那句 `_fullHistory` 补空一并删——`pushRecord` 已做同一件事：依据 `thincoder-core/context-push.mjs`「if (!Array.isArray(agent._fullHistory)) agent._fullHistory = []」。它是 `pushRecord` 的前身（`thincoder-core/context-push.mjs` 的注释点名的先例），两者语义同一——人读线入档、机读线零触，所以不新增第二个导出面：依据 `thincoder-core/context.mjs`「export { pushReal, pushTurnReal, pushRecord } from "./context-push.mjs"」——转出已在。`appendHumanLine` 仍是档内私有；静默纪律（追加失败不掀回合）留在调用点。

`pushTurnReal` 随 `turn` 字段一起退场；四个调用点（`thincoder-core/agent/setup.mjs` ∥ `agent/turn-loop.mjs` ∥ `agent/record-results.mjs` ∥ `agent/completion.mjs`）改调 `pushReal`。

三段互斥，没有第四类：A 经 `setInject` 写进那一格，B 经 `pushInject` 进待发队，C 经 `retain` 按名字进累积。`thincoder-core/agent-tools/subagent-run.mjs` 的子代理 user 回合不是注入——那是对话，进 `pushReal`。

本节的函数名与字段按三问逐个回答：

- `assembleRequestMessages` · `none found:` 查过 `thincoder-core/agent/chat-call.mjs`（两处内联构造，无函数面）∥ `thincoder-core/context-push.mjs`（`pushReal` ∥ `pushRecord` 管消息怎么进线，不管怎么出线）——「三段载体 + 嵌套 history → 请求消息」没有现成面。
- `flattenHistory` · `none found:` 查过 `thincoder-core/token-window.mjs`（`splitHistory` 在拍平视图上算，但拍平本身由调用方 `...agent.history` 展开完成）∥ `thincoder-core/escape.mjs`（`stripLocalMessageFields` 剥本地字段，不拍平）——三个调用方各自展开一份，没有单点。
- `flatIndexOf` ∥ `positionOf` · `none found:` 查过 `thincoder-core/token-window.mjs`——切点只在 `splitHistory` 内部消费，两向换算都没有同形面。两向同住一档（`thincoder-core/context-push.mjs`）：一处换算住在两个家里，迟早有一处按旧口径算。
- `pushInject` ∥ `retain` · `existing but unusable:` `thincoder-core/context-push.mjs` 的 `pushReal`（写对话，双写人读线与记录存储）与 `pushRecord`（只写人读线）：两个都不进待发队、也不进累积段。
- `setInject` · `existing but unusable:` 先例已存在但是各自持有：`thincoder-core/agent/setup-reminders.mjs` 的 `pushManifestStateReminder` 用 `agent._manifestLine` 活体引用 + `history.splice(i, 1)` + `history.push(...)` 做到「写一条即换掉旧的」；它没有共用入口，而 A 段有十格，每格各持一份引用就是十份要各自维护的位置。
- `agent._inject` · `existing but unusable:` 载体的位置本身在——`thincoder-core/agent.mjs` 的构造字面量里有 `_pendingReminders: []`（待发队，与 `_pendingTimers`、`_lastPromptTokens` 相邻），那是 B 段要替换的那一格（下一条）。A 段的固定格容器不在那一带：`_compactCheckpoint` 是压缩产物，装不下环境快照。
- `agent._pendingInject` · `existing:` `thincoder-core/agent.mjs` 的 `_pendingReminders: []`——待发队已经在，与 `_pendingTimers`、`_lastPromptTokens` 相邻；本设计替换它：名字改 `_pendingInject`，条目从纯字符串升级为消息 `{ role, content }`。写入与消费点同改：`agent-tools/plan.mjs` ∥ `agent-tools/eng.mjs` ∥ `agent/setup.mjs` ∥ `agent/post-turn.mjs` ∥ `agent/record-results.mjs`（这一处删除）∥ `agent-tools/skill.mjs`（改落 C，技能块进累积段）∥ 异步族十档与 `agent/turn-loop.mjs` 的异步投递（`pushReal` 改 `pushInject`）。槽键同改：`thincoder-core/session.mjs` 落槽、`session-lifecycle.mjs` 恢复、`token-ttl.mjs` 的同源落槽，键名 `pendingInject`；装回时旧键 `pendingReminders` 也认一次，写只写新键（`SESSION.md` §2 的键清单同步）。端侧五处写者同改，它们今天都在裸字符串 push：`thincoder-cli/src/tui/key-modes.mjs`（`agent._pendingReminders = agent._pendingReminders ?? []` 之后 push 一条裸字符串）∥ `thincoder-cli/src/tui/cmd-eng.mjs`（`??= []` 之后 push `ENG_OFF_REMINDER`）∥ `thincoder-cli/src/command-interactive.mjs`（`= … ?? []` 之后 push）∥ `thincoder-desktop/src/main/agent-host.mjs`（MCP 警告消费，`= … ?? []` 之后 push）∥ `thincoder-vscode/src/agent/setup-reminders.mjs`（失败集提醒，`= … ?? []` 之后 push）。这五处的 `??= []` 写法本身就是失败面：字段改名之后它就地复活旧字段，那条提醒既不进待发队也不报错——端侧不报错却失效的一类；处置 = 改成 `pushInject(agent, { role: "user", content })`，不留旧字段的兜底赋值。端侧槽键面两处：`thincoder-vscode/src/agent/run-helpers.mjs` 的 `pendingReminders:` 写、`thincoder-vscode/src/agent/agent-state.mjs` 的 `slot?.pendingReminders` 读，键名与核内同改 `pendingInject`，装回认旧键一次。
- `agent._retained` · `none found:` 查过 `thincoder-core/agent.mjs` 的构造字面量——没有任何按名字累积的载体；`agent.tasks` 是任务表、`agent._turns` 是轮记录，都不装注入内容。
- `agent._usageAt` · `existing but unusable:` 同一字段位上是 `_usageAtLen`（`thincoder-core/agent.mjs` 的「_lastPromptTokens: null, _usageAtLen: null,」），它是拍平下标，线上长度一改就漂；嵌套线下换成 `{ turn, msg }`。
- `appendHumanLine` · `none found:` 查过 `thincoder-core/context-push.mjs` 的 `pushReal`（人读线三段内联在函数体里，`pushRecord` 靠构造一个 `history: []` 的假载体去复用它们）∥ `thincoder-core/session-segments.mjs`（`slimForDisplay` 只换 content，不写线）——「打 `ts` ∥ 追加 `_fullHistory` ∥ 追加记录存储 ∥ 尾窗驱逐」没有单独的函数面，两个入口各写一份或借道假载体。
- `agent._sessionHead` · `none found:` 查过 `thincoder-core/agent.mjs` 的构造字面量——`_inject` ∥ `_retained` ∥ `_pendingInject` 三处装的是要拼进请求的消息，`_compactCheckpoint` 是压缩产物，`_sessionStart` 是会话文件身份键，没有一处存「只供装配取用的环境文本」。它与 A 段各格同位不同寿：一格住 `_inject`、每请求拼；这一处是一个字符串，只在两次刷新之间变。
- `pushSessionHeadBlock` · `none found:` 查过 `thincoder-core/agent/setup-reminders.mjs` 的 `pushEnvStateReminder` ∥ `pushManifestStateReminder` ∥ `pushPeerReminder` ∥ `pushInjections`——四条都写 A 段格位；`setSessionHead` 只写字段、不读八项，拼内容是这一层的事。

### 连带面：靠线上消息维持的机制

状态快照被当成状态存进 history，于是长出一批靠线上消息维持的机制——按前缀摘旧版本、按内容相等去重、扫一遍线才敢决定要不要注入。载体按固定次序占格之后，这批机制不是改成扫另一个数组，而是不再需要扫描。

规则一条：**写那一格即覆盖旧值，读只在载体里读——线上一条不比字符串、不扫前缀、不按内容相等去重。** 谁写哪一格由「注入的三段」的格位表给出；哪一处机制随之退场、退到哪一步，都按这一条规则判——写那一格即覆盖旧值，读不再扫线。

### agent.mjs 的绝对下标

| 字段 | 嵌套下 |
|---|---|
| `_turnStartLen` | 退场：在途轮 = 外层最后一个轮元素 |
| `_turnResponseEnd` | 退场：登记轮记录时读该轮元素的内层长度一次，不常驻 |
| `_runStartHistoryLen`（核侧：`agent.mjs` ∥ `agent/run-start.mjs` ∥ `context.mjs` ∥ `explore-distill.mjs` ∥ `session-lifecycle.mjs`） | 退场：一次 run 就是外层最后一个轮元素，探索蒸馏的射程 = 那个元素的内层 |
| `_runStartHistoryLen`（端侧载体：`thincoder-vscode/src/agent/setup.mjs` ∥ `agent-state.mjs` ∥ `src/explore-distill.mjs`） | 载体跨多次 run，位置留下、名字换掉：`_runStartAt = { turn, msg }`——它不是条数，就不能叫「长度」 |
| `_usageAtLen` | 换成 `_usageAt = { turn, msg }`：实测基线覆盖到的位置（§3.1） |
| `_advisorResponseAnchor`（`agent-tools/review-facts.mjs` 写、`advisor/history.mjs` 读） | 换位置 `{ turn, msg }`：投递刻的外层尾下标 + 内层长度 |
| `_planReminderAtLen`（`agent/run-stages.mjs`） | 换位置 `{ turn, msg }`：计划提醒上一次落线处 |
| digest 轮记账的 `len`（`agent-tools/digest-budget.mjs`） | 换位置 `{ turn, msg }`：判「同一条请求窗口」用 |

### 轮记录与嵌套线并存

`_turns` 与嵌套 history 并存，既不合并也不派生：`_turns` 是轮记录（`userRequest` ∥ `finalResponse` ∥ `taskState`，槽里 `turns` 键），读者是人读回查与端侧恢复；嵌套 history 是机读线，读者是装配面与压缩。两个数组的长度不相等：压缩把被摘要覆盖的轮元素整条移出外层，它们的轮记录留在 `turns` 里；机读线外层另有一个尚未登记的在途轮元素。

对齐在压缩之前只在尾部成立：记录的最后一项对应外层的倒数第二个元素，往前一一对应，直到较短的数组用完。

压缩把 k 个轮元素整条移出外层之后，这个对应整体前移 k 项（`_turns[i]` 对应 `history[i − k]`），逐项对应不再成立。

需要两本账指向同一轮的地方（`registerCompletedTurn` 的保留窗清理）各按自己那一侧的长度定位：轮记录侧 `expiringIndex = _turns.length − N`，机读线侧 `lineIndex = history.length − 1 − N`；两个下标不互相复用，超出自己那一侧的长度即取 `null`。

计数也各在自己那一侧做：保留窗数外层轮元素，覆盖账数被切走的轮元素。

合并会把「记录」与「内容」绑成一条命：内容被摘要吃掉时，记录要么跟着消失，要么留下一条没有消息的空元素把外层越堆越长。

### 槽与迁移

机读线落槽的 `contextHistory` 就是这条嵌套数组（`SESSION.md` §2），逐元素归一：白名单 `messages`（其余键丢弃）。人读线 `history` 仍是扁平 slim 记录，两个键各是各的形态，不互相换算。

`session-slot-write.mjs` 判「并发追加」读的是人读线的 `disk.history.length`——那条线不动，这段不改：它判的是记录长度，不是机读线的形状。

装回只认两种形态（`contextHistory` 为空不在这两种里：线由 `history` 播种，判据与次序归 `SESSION.md` §2 恢复次序第三条）：

- **槽里就是外层轮数组** ⇒ 原样装回（逐元素归一已做过，白名单 `messages`）。
- **不是** ⇒ 按消息上的 `turn` 分组重建嵌套：同 `turn` 的连续消息成一轮元素的内层，无 `turn` 的消息（旧线里的注入）落进它前面那一轮的内层，顺序与文本一字不改；整条都没有 `turn` 时全部落进一个轮元素（数不出轮界，保留窗起点取不出、等价不收紧）。

两条都**原样装回**：不筛、不丢弃，消息文本与顺序一字不改。**不重建的是消息内容，不是结构**——旧扁平槽本来没有结构，上一段按 `turn` 分组那一步就是重建结构，装回的线因此不与旧槽逐条同形；槽里已是外层轮数组的不重建。装完把 `turn` 字段删掉，此后线上只有结构一个坐标，下一轮登记时新轮自成一个元素、线随新轮自愈。

**端侧回退线走同一个实现点**：槽里 `contextHistory` 为空 ∥ 缺时，人读线转机读线 = `normalizeMachineLine`（`thincoder-core/context-push.mjs`）。核 `applySession` 与端侧 `thincoder-vscode/src/agent/setup.mjs` 都已是它，端侧不另写第二套分组。

槽里留着带整数 `turn` 的扁平线时，同一函数按 `turn` 分组；人读线不带 `turn` 标签 ⇒ 整条落成一个轮元素。回退结果因此永远是外层轮数组，不是扁平消息数组。

扁平数组交到落槽口当场抛：`thincoder-vscode/src/extension/panel-session-write.mjs` 的 `saveLines` 逐元素要求 `{ messages: [...] }`，那条守卫存在的理由正是「把一条扁平旧线写成 N 个空轮并落盘覆盖原槽」。

回声归并在每个轮元素的内层各做一次（`mergeAdjacentAssistantEchoes(turn.messages)`），不对外层轮元素调用。

`normalizeSlotTurns` 白名单仍是四项（`userRequest` ∥ `finalResponse` ∥ `taskState` ∥ `toolProcess`）；新结构不往 `turns` 里加任何位置键。

轮界的每次变动都只碰结构本身：切轮是把元素移出外层，切轮内是把内层数组重拼，装回是整体换上。逐个改写点（压缩重建、回注、切点、收缩、蒸馏射程、配对修复、装回、双写）都按这一条改，本节只留规则。

不用对象身份、不用下标账、不用消息上的字段：轮界由外层位置给，一轮的界限就是它自己的内层数组。

**写面**的长度变化因此不需要翻译：切轮是把元素移出外层，切轮内是把内层数组重拼。**读面**不是——凡按拍平消息读机读线的面，嵌套之后一律读错：数 `length` 数到的是轮数，按下标取到的是轮元素，`filter` 扫的是外层那层壳。

### 读面：凡按拍平消息读机读线的面

两类收法，没有第三类：

- **只收一个数组、当场用完的**：签名不动，调用方传 `flattenHistory(agent.history)`——它们不跨调用存位置，拍平一份即弃。
- **跨调用留水位的**（投递锚点、计划提醒、digest 轮记账）：水位换位置 `{ turn, msg }`，读时由 `flatIndexOf` 换一次。水位留在拍平条数上时，压缩砍一次头部它就退到线头，取到的是最早那一份。

一次性读点与跨调用水位两种收法见上，没有第三类。

判据是「谁按拍平消息读它」：收 `history` 参数、在内部按条数 ∥ 下标 ∥ 逐条扫的一律要收；拿 `_fullHistory` ∥ 槽里的 `history` 键 ∥ 记录存储读的（人读线窗口 `history-window.mjs`、`read-history.mjs`、槽摘要与并发追加判据）不在其列，那条线不动。

### 结构：留 ∥ 合 ∥ 删 ∥ 换

判据只有一条：一处机制一个档，一件只有一个写点。只挪位置、只改措辞的不算精简。

逐档的处置（换 ∥ 合 ∥ 删 ∥ 留）与各档的结构动作按上面那条判据逐档定；本节留判据与它读得出的三条结论：

1. `agent.history` 的写点只有 `context-push.mjs` 一处（`flattenHistory` 是只读投影，不算写点）。
2. A 段的「摘旧版本」没有字符串匹配：按固定次序覆盖那一格。
3. 每个绝对下标要么退场，要么换成 `{ turn, msg }`——全仓零个「按下标猜轮」。

### 已知边界

- **B 段只活一个回合，账本活得比它久**：整回合内每次请求都带它，回合结束即从待发队清空（只清副本）。异步结果这一类不清账：清副本不动账本（`_daDelivered` 维持真），已投递的条不再注入，未签收轮照计、满上限走升级终局披露——「没处理就丢」只适用于纯提醒，不适用于带账的异步结果。纯提醒撞上的情形 = 这一回合没看它，人读线与记录存储仍在，原文要由 `subagent action:'status'` ∥ `read_history` 取回。C 段反之：技能条目一次装载、每次请求都在。
- **实测基线两个字段一起记**：`_lastPromptTokens` 是整条请求（含非对话面）的量，`_usageFixedBase` 是那一刻的非对话面估算；非对话面在两轮之间的增减由 `fixed − _usageFixedBase` 补齐，所以待发队清空、压缩摘要重写、编辑器上下文刷新都不留陈旧量，下一次响应整体覆写两个字段，误差不累积。
- **A 段每请求重拼**：装配每次按格拼一次，`agent._inject` 为空时一条都不拼。生成代价留在写入方（`os` 每进程一次、`time` 每回合一次），装配不重新生成。
- **旧槽里的注入按原样装回**：旧扁平槽中那批 `[System reminder: …]` 与旧的任务回注随装回留在线上，不筛、不丢弃；此后不再有新的进去，当次装配的 `_inject` 与它们并存一段，直到下一次压缩把它们随所在轮一起切走。

本条的射程只到更早轮次的跨轮清理面：压缩把被摘要覆盖的那一段整条移出外层（压缩摘要不落线）与压缩那一刻的三段回注（§6.1）是注入面，由需求 §4 单独要求，不在这条里。

工具过程离开机读线不是丢失证据：当轮原文仍在内存的 `_fullHistory` 与人读线里（射程与尺寸单源 = `SESSION.md` §5）。人读线按 slim 存、截断带标记：回查面认得出「被砍过」，认不出被砍掉的是什么——所以它不许诺原文可取。

`slimForDisplay`（`thincoder-core/session-segments.mjs`）只换 `content` 与 `tool_calls`，三处都是展开而不是重造：

- 多模态：`{ ...m, content: textParts }`（丢图、留文本）。
- 超长 `tool` 内容：`{ ...m, content: 前 500 字 + 截断标记 }`。
- 超长调用参数：`{ ...m, tool_calls }`。

展开保留本地字段（`ts`）：轮号已不在消息上，没有要保留的第二坐标。

`shrinkOversized` 让路：它只在无中段时生效（§4），射程止于保留窗起点之前，窗内一条不改。它按 copy-on-write 重建，人读线与 `_fullHistory` 保留原文；轮记录里的 userRequest ∥ finalResponse 逐字不动——「截断过的轮记录」它产生不出来。

上限只留在摘要面：命令与结果摘要单行折叠到 `SUMMARY_CAP` ∥ `COMMAND_CAP`（`turn-task-state.mjs`）。这是两个面，不是一条「文本预算」——需求 §4 的「机读 history 可摘要、截断或 prune」说的是摘要面，用户与模型的原文不在其中。

taskState 是持久化对象，至少包含：

| 字段 | 来源 |
|---|---|
| objective / status | 当前任务与运行完成状态 |
| changedFiles | 本轮真实文件变更面 |
| changedDocs | 本轮真实改过的设计/需求档（同一落盘面按调用方声明的文档根过滤；只给位置，不摘录理由）。未声明文档根 ⇒ 该字段不出现，不写空数组——空数组与「本轮没改文档」同形，读的人分不出是没改还是没声明根 |
| verification | 实际执行命令（bash、execute）的调用参数与结果摘要；verify 只转述模型自述，不计入 |
| evidence | 测试、批次、日志或其他可回查位置 |
| remaining / blockedBy | 未完成事项与阻塞原因 |
| folded | 本回合离开机读线的工具过程量：折掉的工具结果条数与估算 token（调用组数作附注）。两个来处相加——本回合的工具段被预算裁掉、旧轮的工具段逾期离开机读线；低于 `FOLD_HINT_TOKENS` 不出现（§1.2）。只进 `turns` 的轮记录，不上线 |

决策指向只指路不摘录：`changedDocs` 记的是路径，不是模型自述的改动理由。理由由模型写进机读线就成了第二个事实源——它会与设计档里的写法分叉，读的人分不清哪份是当轮的判断；要判断为什么改，按路径读档。

verification 面只收真正执行过命令的工具（bash、execute）。
一个把模型自述转述成「结果」的工具不进这个面：下一轮读到的每条验证结果都必须能追到一次真实执行，否则自述与执行事实在机读线上不可分辨。

状态由运行记账和实际工具结果组装，不能让模型凭最终回复反向编造。没有工具活动的简单问答允许 taskState 为空。

槽里那条机读线逐条原文：各轮的用户消息与助手文本都在其中，保留窗内那几轮的工具调用与结果也在（更早轮次的已删），重新打开会话时装回同一条线，不重投影。窗口之外的工具过程原文通过 read_history 读人读线（`SESSION.md` §5），不常驻注入，也不在线上。

槽里的 `turns` 是轮记录（`userRequest` ∥ `finalResponse` ∥ `taskState`）的权威面；机读线的恢复源是槽里的 `contextHistory`——保存当刻那条线本身。轮记录不升到线上：线是那一轮的原消息删掉工具调用与结果，落槽就是它逐条原文。写槽次序与旧槽的回退次序，归 `SESSION.md` §2。

轮响应终点在轮循环返回处才采集，压缩先于它发生，不受影响；登记轮记录时读该轮元素的内层长度一次即可。

### 1.2 工具段的预算与折叠提示

一轮的工具段在**记录副本**上不是无界的：`turns` 里那份 `toolProcess` 要给读的人与端侧的机器面用，所以两道上限，度量尺与预算面同一套——单条按字符，整段按 `estimateTokens`：

| 道 | 常量 | 越限时（只动副本） |
|---|---|---|
| 单条工具内容 | `TOOL_PROCESS_MSG_CHARS` = 4000 字符 | 头 + 省略数注记 + 尾，总长不超过预算（尾取余量），条目与配对保留 |
| 单轮工具段 | `TOOL_PROCESS_TURN_TOKENS` = 8000 | 从最旧的调用组起整组移出副本，首项留一行说明移出了几组 |

线上那条不改：两道预算一道也不作用在 `agent.history`（§1.1：窗内原样、窗外已删）。副本截断自带标记，读副本的人分得清「被截过」与「本来就这么长」；线上唯一的截断面是 §4 的 `shrinkOversized`，它同样不进保留窗。

单条越限取双端，不取纯头：工具结果的结论住在尾部——测试输出末尾是 pass/fail、grep 末尾是计数、构建末尾是错误。纯头截断留下的是命令行回显与前半截噪音，把结论切掉，正好与本保留窗要解决的「认得自己已经拿到过这个结果」相反。

依据 `docs/core/design/TOOL-OUTPUT-LIMITS.md` §2「预览由头部、实际省略数注记和尾部组成；总长度不超过预算。tail 取预算余量，不硬编码固定值。」本仓唯一的截断形状就是这一个，保留窗按同一形状排，不另立一种截法。

实现落在既有构造器上，不另写一份：`buildDualEndPreview(text, budget)`（`agent/offload.mjs`）收总预算，头取 `floor(budget / 4)`、注记报实际省略数、尾取预算余量；两个切点走 `thincoder-core/text-budget.mjs` 导出的 `safeSliceUTF16` ∥ `safeSliceUTF16Tail`——`TOOL-OUTPUT-LIMITS.md` §2 点名的是导出面那两个，一份本地副本就是同一规则的第二个实现。

构造器的契约：`buildDualEndPreview(text, budget)` 的 `budget` 必填、无默认值，非法值即抛并点名该参数——默认值等于替调用方决定这一档裁多少，与「三面同一把尺」相反。

两处调用点都在同一档内：`thincoder-core/agent/offload.mjs` 的 `offloadToolResult`，各自传 `TOOL_RESULT_PREVIEW`（64K，即 `TOOL_RESULT_OFFLOAD_LIMIT` 越限那一支与写盘失败那一支）。拿 4000 去调它得到 4000 的预览，不是 64K。

64K 面逐位不变：`floor(65536 / 4)` = 16384，与现头值相同；尾本就是预算余量。

母版承载同一契约：`docs/core/design/TOOL-OUTPUT-LIMITS.md` §2 写的就是带 `budget` 的构造器、`budget` 必填无默认、两个调用点传 `TOOL_RESULT_PREVIEW`，以及「切点只用导出面这两个」；本档与母版同口径，不各写一套。

本档条目用到的常量与函数名，按三问逐个回答：

- `agent.keepToolTurns` · `none found:` 查过 `thincoder-core/config-defaults.mjs` 的 `DEFAULTS.agent`（无同名键）∥ CLI `thincoder-cli/src/tui/cmd-config.mjs` 的主菜单表 ∥ desktop `thincoder-desktop/renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS` ∥ VSC `thincoder-vscode/webview/settings-agent.js` 的 agent 段——没有现成的「保留几轮」配置项。新键的名字、取值域与 0 语义单源在 §1「保留窗与跨轮清理」；本键不进 `DEFAULTS`，表里只留一条注释，理由见同节。
- `toolProcessWindow` · `none found:` 查过 `thincoder-core/window-policy.mjs`（`effectiveWindow` ∥ `resolveCompactThreshold` 一族只读模型窗口与压缩线，没有读保留量的面）——「从配置读出保留窗宽」没有现成函数。新函数的签名是 `toolProcessWindow(agent)`，无参数默认；它只做一件事：把 `agent.config.agent.keepToolTurns` 过 `nonNegativeIntValue`，`null` 记 0。
- `nonNegativeIntValue` · `none found:` 查过 `thincoder-core/window-policy.mjs` 的 `outputReserve` ∥ `budgetOf`（各有一次 `Number(...)` 加有限正数判，判的是**本次调用的显式预留**（`chat()` 的 `opts.reserveTokens`），不是配置里的计数值）∥ `thincoder-core/config.mjs` 的顶层 `modelContext` 归一（逐键 `positiveInt` 判）∥ `thincoder-core/config-normalize.mjs`（三条清洗各管模型槽与代理，无计数值）——「非负整数取值域」没有现成谓词。本体落 `model-context.mjs`（零 import 模块；`config-io` 反向引 `window-policy` 会踩 `configDir` 的 TDZ）：`window-policy.mjs` 以 import + re-export 转口，装载期与运行期各调一次即同一判据。
- `warnConfigCountOnce` · `none found:` 查过 `thincoder-core/config.mjs` 的 `warnedContextCaps`（模块级 `Set` 去重加 `console.warn`，但去重键是键名、只覆盖 `contextCaps` 三键）∥ 同档迁移分支的两处 `console.warn`（每次装载都响，无去重）——「两个配置键、一键一条、点名键与取值」的一次性告警没有现成面。签名 `warnConfigCountOnce(key, raw)` 无参数默认；报文点名键名、取值与该项的缺省语义。
- `settings:agent` 的主进程写径 · `existing:` `thincoder-desktop/src/main/settings.mjs` 的 `settings:agent(payload)`——写 `{ patch }` ⇒ `{ ok, reason, fields, models }`，值校验在 `_checkKnownKeyValue` 那道循环里、先于 `writeConfigAtomic`（零写盘）。desktop 的取值域判定落在这条既有写径上，不新开通道、不在 renderer 里补一份。
- `TOOL_PROCESS_MSG_CHARS` = 4000 · `existing:` 同档 `export const TOOL_PROCESS_MSG_CHARS = 4000`——消费方 = 同档 `clampToolMessage`（超过就交给 `buildDualEndPreview` 双端预览）；保留窗的单条上限就是它，不另立量。
- `TOOL_PROCESS_TURN_TOKENS` = 8000 · `existing:` 同档 `export const TOOL_PROCESS_TURN_TOKENS = 8000`——消费方 = 同档 `trimToolProcess`（切片越限就从最旧调用组起整组移出）；本档沿用它作整段预算，不另立量。
- `FOLD_HINT_TOKENS` = 1000 · `existing:` 同档 `export const FOLD_HINT_TOKENS = 1000`——消费方 = 同档 `foldHintOf`（`total.tokens < FOLD_HINT_TOKENS ? null : total`，低于门整行不出现），`thincoder-core/agent/turn-projection.mjs` 取它的结果；门只有这一处。
- `retentionWindowStart` · `existing:` 同档 `export function retentionWindowStart(agent)`——消费方五处：`thincoder-core/context.mjs` 两处 `splitHistory` 的 `protectFrom`（`compressIfNeeded` ∥ `compressFallback`）、`thincoder-core/context-degrade.mjs` 的 `pruneStaleToolOutputs` 与 `shrinkOversized`、`thincoder-core/agent-tools/context.mjs` 的 prunable 读数（都经 `thincoder-core/agent/turn-projection.mjs` 的原路径 re-export 取）。返回形随结构改：按外层轮元素位置取、返回 `{ turn, msg } | null`（§1.1）；各调用方在同一处用 `flatIndexOf(agent.history, pos)` 换算成拍平下标一次，取不到（`null`）传拍平条数——`splitHistory` ∥ `collectStaleToolOutputs` 的签名与整数守卫不动。
- `thincoder-core/agent/turn-tool-process.mjs` · `existing but unusable:` 现成归属是 `turn-projection.mjs`（该类事实已越过单档承载），已拆出、只搬不改——五个常量 ∥ 八个函数，原档 re-export 已就位，先例 = `turn-task-state.mjs` 拆出时同形。
- `protectFrom` · `existing:` `thincoder-core/token-window.mjs` 的 `export function splitHistory(history, keepTail, budgetTokens = null, protectFrom)`（第四参必填整数，非整数即抛并点名该参数）∥ `export function collectStaleToolOutputs(history, provider, protectFrom, fixedOverhead, ratio)`（原样转给 `splitHistory` 的第四参）——参数本身不动，本档改的是它从哪来：起点按外层轮元素取、调用方用 `flatIndexOf` 换算成拍平下标一次。不复用 `budgetTokens`：两者方向相反，预算收紧切点、保护放宽切点。
- `COMPACT_TOTAL_RATIO` = 0.9 ∥ `OUTPUT_RESERVE_FLOOR_TOKENS` = 32,768 · `new:` 前者是用户 2026-11-30 裁定的「一次请求总量占窗口九成」，后者是同轮裁定的实发输出下限；原 `COMPACT_RATIO` = 0.6 与 `COMPACT_FLOOR_TOKENS` = 96,000 随两臂算式同日退役。算式与代价在 §2.2。
- `INJECT_HEADROOM_MAX_TOKENS` = 50000 ∥ `INJECT_HEADROOM_RATIO` = 0.25 · `existing but unused:` 压缩线改由窗口与输出预留共同派生后，注入余量仍是压缩线位置隐含的一个量（`limit − threshold` = `window − floor(0.9 × window)`，约窗口一成），不是一个可调常量；两个常量仍由 `config.mjs` 转口，但不被任何算式读取。留转口是为了不让已引用它们的配置面报错。
- `requestBudget` ∥ `policyBudget` · `existing:` `thincoder-core/window-policy.mjs` 的两个出口（前者取模型窗口、后者取有效窗口，同一算式 `budgetOf`）——本档改的是共用算式，签名与名字沿用。
- `preflightWindowFit` · `none found:` 查过 `thincoder-core/agent/run-stages.mjs`（`runCompactionCheck` 在回合后、`enforceContextFit` 在发送前）∥ `thincoder-core/session-lifecycle.mjs` 的 `applySession`（只按 `switched` 判模型变更）——装配后、首回合前这一格没有现成函数。
- `RULINGS_SHOWN` = 2 · `existing but unusable:` `thincoder-core/ledger-write-ops.mjs` 的 `const shown = candidates.slice(0, SAME_FACE_LIST_LIMIT)` 是「一条台账工具回复里列几行同行」的显示上限，条数按回复成本定；本条截的是「一个批档列几条已定决定」，截出的条数还要与块尾「（另 N 条读档）」的 N 对上——两维不同，复用等于把工具的显示节流当成批档的阅读口径。为什么是 2、为什么钉文档顺序，见 §6.1。
- `compaction:work-state-skip` · `existing:` `thincoder-core/log.mjs` 的 `logEvent` 是核日志单一通道，事件名按既有的「域:动作」族命名（`slot:rotate` ∥ `llm:error` ∥ `declaration:retired-file`）——同一条通道加一个族内的新名字，不另开日志面，字段形也与 `slot:refuse` 同（`{ reason }`）。

两条预算分支各自的来处：

- 单条 4000 字符不是假想的输入。本仓已为更大的量级造过面：`agent/offload.mjs` 的 `const TOOL_RESULT_OFFLOAD_LIMIT = 64 * 1024 // 65536 chars — offload only above 64K` 与 `const TOOL_RESULT_PREVIEW = 64 * 1024`——越过 64K 才落盘、才做双端预览。4000 比那条线低一个量级以上，触发它的输入落在日常工具输出里。
- 单轮 8000 token 是设计取舍，不是观测来的分支。它守的是「保留窗必须有界」这条构造要求：触发条件定量（token 数），任何一轮只要调用组够多就越过，没有「某个特定现场才发生」可言。所以这里写的是取舍——数值可调，那条要求不可调。

裁剪与移出都做一次：单条裁剪与整段移出都在轮记录写入 `toolProcess` 的那一刻做完，此后读这条记录的每一面拿到的都是裁过的那一份。落槽路径有两个键、各有各的读者——这份副本随轮记录进槽 `turns`（人读回查与端侧的机器面），机读线本身走 `contextHistory`（`SESSION.md` §2）：保存面存的就是那条线，恢复面逐条装回，两向都不按 `turns` 重投影。副本与线上原文是两个面，副本不进线（§1.1）。

整段移出的载体是切片自己的首项：移出发生时，把「移出了几组」那行作为一条 `user` 消息写进 `toolProcess` 的首项、随记录落槽，读者是回查这条记录的人与端侧的 `_turns` 恢复面。它只活在这份副本里，不上机读线（§1.1：线上不出现机制合成的消息）。

角色取 `user` 是记录面沿用既有形状：这条切片要被 `normalizeToolProcess` 的白名单原样读回，且与压缩面注入压缩摘要的 `{ role: "user", content: compactionSummary }` 同形（`context.mjs`）。它不进线，因此不承担也不冲突任何配对语义。

相邻 `user` 只出现在副本里，不上线：线上相邻 `user` 的来路仍是压缩摘要那一支（`context.mjs`）。

它也不与清理规则相碰——清理只管 `tool_calls` 与其全部 `tool` 结果一起离开机读线，而这条说明行不进线，既不携带 `tool_calls`、也不是任何调用的结果。

§6 的相邻归并只管 `assistant`（旧线上压缩摘要的回声对那一支；新线不再写占位，§1.1），不并 `user`：说明行并进相邻用户请求就是改写逐字的执行事实（§1.1）。

身份稳定 = 它是落盘记录里的那一项，切片 = 原切片去掉已移出的调用组、再加首项这一行：这份副本随轮记录落槽 `turns`，人读回查与端侧恢复拿到的都是这一份，不会为同一件事再拼第二份。

终止规则：调用组是原子单位，从最旧一组起整组移出；移到最后只剩最新一组仍超 `TOOL_PROCESS_TURN_TOKENS` 就停手——最新一组保留完整，键仍在，首项那行报「已移出其余全部调用组」。不删键、不退成空段：键缺 = 这一轮的工具过程不在记录副本里（§1.1），只剩一组时删键就是一句不实的话。

`tool_calls.arguments` 不进单条预算。单条预算量的是 `tool` 结果内容，参数不是结果：它是结果的上下文，截过的参数会让这次调用看起来是以别的参数发出的，等于造一条伪的执行事实；而它的自然尺寸是路径与命令行，本身就是小量。病态的巨量参数计入整段 token 预算，随它那一组一起被移出。残留写明：最新一组整组保留、不另加标记，这份副本因此可越过 `TOOL_PROCESS_TURN_TOKENS`——读副本的人拿到的仍是完整的那一组，线上那条与请求面都不受影响。这是已声明的上界，不是漏项。

槽里到底有什么，按射程说：**保留窗内那几轮的工具过程在槽里有两份，各有各的读者**——原文那份在 `contextHistory` 里（机读线本身，`SESSION.md` §2，逐字、不受本节预算约束）；裁过的那份在 `turns` 的 `toolProcess` 里（人读回查与端侧的机器面，整段越限时首项带移出说明）。**窗口之外的工具过程只剩人读线的 slim 前段**（线上那几条已被清理，§1.1），尺寸与射程单源 = `SESSION.md` §5。

清理真的丢掉量的时候要说出来：一轮的工具段逾期离开机读线（§1.1 的删除），任务状态里留一行 `folded:`，只报量——折掉几条工具结果、估算多少 token（几轮、几组调用作附注）。这一行不指向任何回查位置：被折掉的那一段已离开保留窗，槽里只剩它的 slim 前段（射程见 `SESSION.md` §5），写「全文可取回」是一句读的人验不了、也兑现不了的话。低于 `FOLD_HINT_TOKENS` = 1000 token 时整行不出现——一行常态化的噪声，读的人第二次起就不看了。

这一行落在**触发它的那一轮**的任务状态上——刚登记的这一轮，正是把最旧那轮挤出保留窗的那一轮；被折叠的量属于更早那一轮，而它的轮记录不回头改写。读的人按触发轮回查时读到的是「这一轮边界上丢了多少」，按被折叠轮回查时那轮的记录仍是它发生那一刻的执行事实：事后再写，就是用这一轮的读数改前一轮的记录。

两处交代的分工：切片首项那行是给读这份副本的人的（人读回查 ∥ 端侧恢复 `_turns`——它不上机读线，模型读不到）——它说明这次工具段少了几组，读者据此知道缺的是哪一段，所以不受 `FOLD_HINT_TOKENS` 门；`folded:` 那行是给统计的，报的是这一回合真的丢了多少量，所以受阈值门。不合并：合并后要么读者在量很小时失去「少了组」这个事实，要么人读面被常态噪声刷屏。

保留窗与 prune 的保护尾是同一个尾，而这条关系由结构保证，不由算术保证：`splitHistory`（`thincoder-core/token-window.mjs`）的 `tailStart` 取 `min(tailStart, 保留窗起点)`，收紧之后仍走一遍配对修复。
起点 = `retentionWindowStart(agent)`（`thincoder-core/agent/turn-tool-process.mjs`）返回 `{ turn, msg: 0 }` 或 `null`：窗与起点的定义单源在 §1「保留窗与跨轮清理」，此处不复述第二份。

先判窗存不存在：外层轮元素不足窗宽个时还没有轮离开过窗，不收紧（返回 `null`）。

与在途轮不冲突：在途那一轮是外层最后一个轮元素，尚未登记成轮记录，但它本来就在尾里——保留窗从尾数，它算在窗内。

取不到（外层轮元素不足窗宽、或线来自更早的槽而数不出轮元素）⇒ 返回 `null`，等价于不收紧。不猜位置：猜出来的起点会把中段切在半轮上。

`splitHistory` 是三方共用的同一个切点：压缩的中段与摘要面、prune 的合格集（`collectStaleToolOutputs` 要求「在保护尾之外」）、尾部预算的收紧，都从它取值。切点一处收紧，三面同源受益——保留窗因此始终完整落在保护尾里，与模型窗口大小、档位、调用组数都无关，重启也不改变（起点按外层轮元素位置读，不按对象引用读，也不按下标账读）。

`protectFrom` 是既有参数（`thincoder-core/token-window.mjs` 的整数守卫），必填、没有默认值：默认值等于替调用方决定这一档的保护量，正是这条钳法要消灭的那种静默取舍。传非法值即抛，报文点名该参数并说明该传什么。

**已知边界：保留窗是硬地板，压缩可能因此无事可做。** 保留窗加上窗内那几轮的逐字请求与回复一起把 `post` 顶到阈值之上时，`compressIfNeeded` 的可达性门（§5）恒为假，压缩成了静默的 no-op，最后由 `enforceContextFit` 按 `context_overflow` 抛出。

这不是新的故障类——尾部地板本来就能钉住同一批消息——但保留窗把这条边界撑宽了。

窗宽可配之后这条边界的宽度由用户定：窗配得大，压缩能压的只剩窗之前那一段，装不下时照旧由 `enforceContextFit` 抛 `context_overflow`，报文点保留窗（§5.2 的第三格）。不因此给窗宽加上限——上限就是「装不下时报错」这件事本身，静默把用户配的窗改小才是改写执行事实。

常见路径上它先被另一格拦住：本仓固定开销已越过 128K 窗格模型的请求上限（§5），固定开销那一格先于这条边界判出，小窗模型本就跑不起来。

还有一条来路排除不掉：保留窗内的**一条特大用户请求**本身。用户请求逐字入轮记录、没有长度上限（§1.1），一条几十万 token 的粘贴请求就能把保留窗顶到阈值之上，压缩随之无事可做。处置是如实报错、不给用户请求另设上限：剪掉用户请求就是改写执行事实，而 `enforceContextFit` 的 `context_overflow` 报文带着三个实数（total ∥ limit ∥ window），用户看得见是哪一格装不下。给用户请求单设一道上限是另一个决定，要改就连 §1.1「不截断用户请求、截断必须带标记」那条一起改，不在本档。

取舍写在这里：宁可压缩压不动、让越窗守卫如实报错，也不剪掉已经承诺保留的工具过程去换一次压得动。

两条预算关系只是「为什么通常装得下」的理由，不承担正确性：窗内各轮工具段的 token 预算之和小于 `tailBudgetTokens`，且保留窗的消息条数通常落在 `keepTailSize` 以内。两条都读 `token-window.mjs`，这里写关系不写当前数字。窗宽可配之后第一条不再是一个常数倍——窗配得够大，窗内预算之和就会超过尾预算，那时承重的只剩结构关系与越窗守卫的报错。

小窗格配置上它们本来就不成立（尾部预算按 §4 的减法链由压缩线扣掉固定开销得出，窗口小到装不下两个满额单轮预算），承重的因此是上面那条结构关系，不是这两条。第三条腿仍在：无中段 ⇒ `tailStart` 归 0。

## 2. 请求预算

### 2.1 有效窗口

有效窗口 = 本 run 参与预算算式和一切上下文百分比分母的输入窗口。它 = min(模型窗口, 档位上下文上限)。

```text
有效窗口 = min(providerSpec(provider).context, agent.contextCaps[档位] × 1024)
```

档位自 2026-11-28 起参与上下文容量（用户裁决）：tiny 缺省封 512K，normal 与 engineering 缺省封 1024K（2026-11-30 用户裁定翻倍）；三键都可经 `/config` 菜单与 `settings set agent.contextCaps.<mode> <K>` 改，值域 = 正整数 K。模型窗口小于上限时用模型窗口，大于时用上限。模型窗口仍只由 providerSpec 回答（四级链见 PROVIDER.md §6.15），本档不改它。

单点实现 = `thincoder-core/window-policy.mjs` 的 `effectiveWindow(provider, settings)` = `Math.min(providerSpec(provider, settings).context, contextCapTokens(provider, settings))`；`budgetOf` 在预算入口对传入窗口再封一次顶，所以 `requestBudget` 与 `policyBudget` 在窗口上同值。窗口派生的一切读数（threshold ∥ limit ∥ 尾部两式 ∥ 百分比分母）全从这里取，端侧不直读 `providerSpec`，也不另立算式。

**档位与上限表是会话面的策略，不派生到 provider 上**（2026-12-03 用户裁定「provider 条目上不得有任何模型语义的值」）：读数面每次带 `settings` 现取 `agent.contextCaps`，provider 上不留副本。

绑定点闭集 = `loadConfig` / `createAgent` / `applySession` / `/config` 的 `reloadConfig` / `/model` 的 `selectModel`；档位写面（`/tiny` ∥ `/eng` ∥ `/new` ∥ ACP workMode）之后必须重绑，不重绑就按上一档的上限封顶。

端侧装配面同样在闭集里：VSC 的 `agent/setup.mjs` 在槽档落定（`applySlotSessionState` 返回 `mode`）之后绑一次——它原本一个键都不读，有效窗口因此恒等于模型裸窗口，三档读数一模一样；桌面打开态读数由 `openingSeed` 把 `config.agent.contextCaps` 带进 `sessionReading`，档位绑在经过合并的那份拷贝上。服务端压缩垫片按 §2.2.2 绑在 provider 副本上。

缺字段 ⇒ normal 与 DEFAULTS 表（`providerWorkMode` / `contextCapTokens` 同一句回退）。

上限的装载期归一（`config.mjs`）：数字串归一为数字，0 与非法值清出内存镜像、回落该档缺省，并告警一条点名键与取值；磁盘原文不改。

有效窗口是**读数时现推的推导值**：它由 `provider` 在每次读数上算出，不写进槽、不进 `provider` ∥ `config` 对象、不跨会话带走。用户用顶层 `config.modelContext` 按模型声明覆盖时，`providerSpec` 的解析链把覆盖值排在模型规格之前，有效窗口随之取覆盖值——窗口声明是**用户对自己那台部署／该模型窗口的声明**（2026-12-03 用户裁定逐字：「我他妈的自己部署的服务器我也不会写在provider上！」），住设置层，不在渠道条目上。旧键 `providers[].context` 已于 2026-11-29 退役，不再参与解析。

advisor 面与主链共用同一个出口：`advisorContextBudget(provider)`（`thincoder-core/advisor/compaction.mjs`）直接取 `policyBudget(provider)` 的 `limit` ∥ `threshold`，不自带比例常量（2026-11-30 用户裁定「一个窗口只能有一条压缩线」——原 `0.8 × 0.8` 两级乘法退役）。评审模型与主模型可以不是同一个，那时各读自己的 provider 行，算式仍是这一套。

需求两条是这条策略的来处：`docs/core/requirements/CONTEXT-COMPACTION.md` §2 的「有效窗口 = min(模型窗口, 档位上下文上限)」∥「渠道若在配置里声明了上下文覆盖，覆盖值同样参与这个 min」。本节是它的设计落地，不重述需求原文。

### 2.2 两个预算出口

同一份算式有两个出口，区别只在窗口取哪一边：

- `requestBudget(provider, spec, reserveOverride)` 取模型窗口，供 `provider/core.mjs`（OpenAI 兼容面）∥ `provider/anthropic.mjs`（Messages）∥ `provider/google.mjs`（generateContent）∥ `provider/responses-request.mjs`（Responses）四个发送面读 maxTokens——max_tokens 是输出合同，不受输入窗口策略影响。
- `policyBudget(provider, spec, reserveOverride)` 取有效窗口，供压缩阈值、stats、发送前守卫读 window ∥ limit ∥ threshold；maxTokens ∥ maxTokensSource ∥ windowSource 逐位转交 `requestBudget`，不另算。`maxTokensSource` 的闭集是 { explicit | reported | spec | absent }（端自报命中时报 `reported`，不报 `absent`）——其中 `explicit` 指**本次调用的显式预留**（`chat()` 的 `opts.reserveTokens`，只有 auto-think 的分类调用传它）；用户面的渠道级键 `providers[].maxTokens` 已于 2026-12-03 退役，不再产生这一档。

`reserve` 不在转交之列：它按同一算式现算（§2.2.1），与窗口无关，两个出口因此在数值上相同——需要转交的只有窗口那一边。

**取数只认 `provider` 与本次调用的覆盖值**：两个出口的 `spec` 形参不参与任何取值（窗口与输出基准都从 `providerSpecResolution(provider)` 那一份出）。原实现用调用方传的 spec 当窗口与输出基准——传进一个与 provider 不符的 spec（如原始表行）就能让窗口算大、输出基准算错，而发送面与发送前守卫现在**共用同一个预算对象**，那种偏差会静默放行一条真越线的请求。号码只许有一个来路。

```text
reserve   = min(max(floor(base × ratio), min(OUTPUT_RESERVE_FLOOR_TOKENS, base)), floor(window ÷ 2))
base      = explicit > 0 ? explicit                                    // ① 本次调用的显式预留（仅 auto-think 传）
          : reported > 0 ? reported                                  // ② 端自报的输出上限
          : specMatched ? spec.maxOutput                             // ③ 静态表命中 = 能力上限
          : max(1, floor(模型窗口 ÷ 4))                               // ④ 静态表未命中
ratio     = min(1, window ÷ 模型窗口)                                   // 只缩不放：档位上限大于模型窗口时为 1
reported  = 字段按序取第一个合法正整数：max_output_tokens，不得则跳 `max_completion_tokens`；皆不得 ⇒ null
            （不是 SQL 的 `??` 先验：第一个字段缺失 ∥ 非正整数就跳到第二个，值 0 与负数不当上限）。
模型窗口  = spec.context（含顶层 config.modelContext ∥ 列表自报的覆盖；不是档位封顶后的有效窗口）
limit     = window - reserve
threshold = max(1, floor(COMPACT_TOTAL_RATIO × window) - reserve)
```

三个常量住 `thincoder-core/window-policy.mjs`：`COMPACT_TOTAL_RATIO` = 0.9（一次请求总量占窗口的比例，用户 2026-11-30 裁定）∥ `OUTPUT_RESERVE_FLOOR_TOKENS` = 32,768（实发输出下限，同轮裁定）∥ `BUDGET_FLOOR_TOKENS` = 1（预算值的正数地板）。要更紧的线就配 `agent.compactThreshold` 的显式正数，该值直接生效、不参与派生。

**为什么是「窗口比例减输出」而不是两条臂取大**：旧式 `max(96,000, 0.6 × window)` 只看窗口，输出能力再大也压不动线；用户 2026-11-29 裁定改为两量共同决定，于是压缩点上整条请求恒为窗口九成，`limit − threshold = window − floor(0.9 × window)` 是一条算术恒等，不是调参结果。去掉 96,000 绝对下限的理由：它在 128K 档把可用输入压到 96,000，等比后的输出（50,331）无处安放；纯比例式在小窗上压得更早，但没有一格落在窗口之外。

**按窗口取量的项另有一个，不在这条算式链上**：尾部条数上限的刻度是 `keepTailSize` 算式里的两个字面量——每 100K 窗口 30 条，写成 `floor((ctxWindow / 100_000) * 30)`，代码里没有对应符号（算式见 §4）。同档另有一个 `TAIL_FLOOR_MESSAGES`（10 条地板），它由 `splitHistory` 的收紧步读取，不被这条算式读取（§4）。

它给出的是条数上界，不进 `limit` ∥ `threshold` 任何一个，也不挪动压缩线。预算算式里只乘子一个比例项（`COMPACT_TOTAL_RATIO`）；要改尾能留几轮就改算式里的那个刻度字面量。

- `existing:` `thincoder-core/token-window.mjs` 的 `keepTailSize(provider, historyLen)` · name: 算式里的内联字面量 `100_000` 与 `30`，代码里没有对应符号 · consumers: 同档 `collectStaleToolOutputs` 与 `thincoder-core/context.mjs` 的两处压缩路径（`compressIfNeeded` ∥ `compressFallback`）。按既有取值描述，不立新符号：另立常量只是把两个字面量换个名字，算式与取值都不变；这条刻度不进任何预算算式，立起来的符号也没有第二个消费者。`100_000` 是这条比例的读法单位，不是第二个旋钮。

派生链：`window` 与 `reserve` 是两个输入。`limit = window − reserve` 是服务端接受的输入量（prompt + 预留输出 ≤ 窗口）；压缩线 `threshold = max(1, floor(0.9 × window) − reserve)` 由窗口与预留共同决定，不从 `limit` 反推，也不需要「预留封在 `window − threshold` 以下」那道封顶——`0.9 ≤ 1` 使它恒成立。

**半窗封顶的理由**：`reserve ≤ floor(window ÷ 2)`。压缩线要为正，需要 `reserve ≤ 0.9 × window`；只按这条封，`maxOutput` 接近窗口的模型（1M 窗 / 384K 输出、256K 窗 / 256K 输出）会把线压到个位数，每轮都触发压缩。取半窗同时给出「输入至少还剩半窗」这条可读保证，线因此恒 ≥ `0.4 × window − 1`（`floor` 取整的下界）。

代价写明：每请求实发 `max_tokens` 因此收到半窗（262,144 窗上 131,072）。引擎内部覆盖高于半窗时，实发值也按封顶走——否则口径变成「计数用封顶值、实发用原值」，压缩线按一条不存在的窗口算。

预算对象另带两个读面字段（`budgetOf` 返回）：`requested` = 封顶**前**的请求量（基准 × 比例、已过 32,768 下限），`scaledFrom` = 比例真的小于 1 时的基准，否则 `null`。`/model` 的回显因此能分开报三件事：请求量、封顶、等比缩放（`102K (capped from 128K, scaled from 384K)`）；回显词单源在 `docs/core/design/PROVIDER.md` §7.1。

单调性：固定模型与比例时，`limit = window − reserve` 与 `threshold = 0.9 × window − reserve` 斜率相同（`1 − k` 与 `0.9 − k`，`k` = 基准 ÷ 模型窗口）；`reserve` 触半窗封顶后，`limit` 斜率 0.5、`threshold` 斜率 0.4。窗口增大时两条线都不减。

压缩线不高于物理线：`threshold ≤ limit` 由 `0.9 ≤ 1` 直接保证；半窗封顶让等号永远取不到，差额恒为 `limit − threshold = window − floor(0.9 × window)`。

与窗口无关的常量进入这条预算算式只有三种形态：减法项（`reserve`，含等比缩放）、比例项的乘子（`COMPACT_TOTAL_RATIO`）、只作用于 `reserve` 的上下限（`OUTPUT_RESERVE_FLOOR_TOKENS` 与半窗封顶）。任何一个窗口坐标上 `limit` 或 `threshold` 低于更小窗口处的取值，都说明有常量以第四种形态（相除、相减后取 `min` 等）参与了算式。

**压缩线上方的空间** = `limit − threshold` = `window − floor(0.9 × window)`（约窗口一成），与输出预留无关。它装的是下一轮的注入增长：目录树、git 上下文、提纲、项目指令、memory ∥ doc 检索，体量 30–50K 的绝对量。

小窗口上这一成装不下一条满额注入：128K 窗给 13,108，256K 窗给 26,215——都装不下；512K 窗给 52,429，刚够。窗口低于约 500K 时，注入把 prompt 顶过压缩线是常态，越线处置由压缩与发送前守卫接手，不是配置错误。

**代价写明**：压缩点固定在窗口的九成，输出能力大的那一档预留也大，留给历史的量就小（1M 窗 / 384K 输出的模型在 tiny 档：上限 512K ⇒ 比例 0.5、预留 192,000、压缩线 279,859、输入上限 332,288）。要更早压就配 `agent.compactThreshold` 的显式正数。

**注意力护栏**：这条线是**最晚必须压**的线，不是唯一可压的线：显式 `compactThreshold` 可以更早，系统不禁止——它是上限，不是下界。

`threshold ≤ 0` 不可达：半窗封顶让 `reserve ≤ 0.5 × window`，于是 `threshold ≥ 0.4 × window − 1`。`limit ≥ threshold` 由构造保证，派生链没有无解格——`budgetOf` 不产出「矛盾预算」，那道闸与其报文、核日志、B 段提醒、标题生成的回退格随之一并退役。

`usable` 不是预算对象的一个字段：它与 `limit` 是同一个数（`limit = window − reserve`），两个名字描述一个量就是第二个事实源。

### 2.2.1 absent 档的预留取模型窗口的四分之一

`outputReserve` 的**末段**作用在「端点也没自报输出上限、且静态表没有这一行」那一档：`base` 取 `max(1, floor(模型窗口 ÷ 4))`，再按 §2.2 的比例缩放（有效窗口 ÷ 模型窗口）。

**这个数同样作为 `max_tokens` 发出去**：不发时服务端按它自己的默认预留，而我们按同一个数算 `limit` 与压缩线——两边只要不同，压缩线就落在服务端不接受的位置。

**基准**取的是模型窗口（`providerSpec().context`，含顶层 `config.modelContext` 与列表自报的覆盖），不是档位封顶后的有效窗口（2026-11-29 用户裁定）；缩放是另一层：基准乘「有效窗口 ÷ 模型窗口」，所以 1M 模型在 tiny 档最终得到有效窗口的四分之一。两层各管一件事：基准描述模型能力，比例描述档位策略。

旧的服务端默认输出三档（非思考 8,192 ∥ 思考 65,536 ∥ `reasoning_effort = "max"` 131,072）已于同日退役。理由：四档现在都发出 `max_tokens`，预留量应当由模型能力与可用窗口共同决定，不由对方「不设置时它会留多少」决定——那是三家厂商各自的行为，不是我们的旋钮，也不是同一个量。

依据（保留作参数域出处）`https://api-docs.deepseek.com/zh-cn/api/create-chat-completion` 的 `max_tokens` 段：「限制一次请求中模型生成 completion 的最大 token 数。取值范围为 1 到 384K（393216）。未设置时，非思考模式默认 8K，思考模式默认 64K（`reasoning_effort` 为 `max` 时为 128K）。输入 token 和输出 token 的总长度受模型的上下文长度的限制。」参数域上界仍是硬事实；三个默认值不再是我们的预留来源。

端自报的输出上限排在这一档之前（§2.2.3）——端自己是唯一知道它吃什么的那一方。四档顺序：`explicit`（本次调用的显式预留）→ `reported` → `spec`（静态表命中 = 能力上限）→ `absent`（窗口四分之一）；四档的返回值都再乘同一个比例、过同一个下限与半窗封顶。

覆盖范围按 `provider.format` 判，与渠道名单无关：`format === "anthropic"` 与其余格式现在走同一条链，差别只剩它们各自是否命中静态表。四档只有一个行为：说出这次预留多少，并被 `budgetOf` 按半窗封顶（§2.2）。

`usableWindow` 接的是「占掉输出的预留」，喂进那个位置的是每次请求的真实预留——`reported` ∥ `spec` 档的实发 `maxTokens`，或 absent 档的窗口四分之一，不是服务端默认输出。`reserve` 已被封顶在半窗以下（`floor(window ÷ 2)`），这把判据因此没有拒绝格。

**`specMatched` 是这条兜底的分叉依据**：`providerSpecResolution` 返回静态表是否命中（`hit !== null`），`budgetOf` 原样透传给 `outputReserve`。判据用命中而不判 `source`：模型未登记但用户在顶层 `config.modelContext` 里声明了窗口时，`source` 是 `modelContext` 而静态表仍未命中，此时应当走窗口四分之一。

三处调用喂的窗口不同，点名字如下（预留的算式同一，变的只是窗口那一边）：

| 调用点 | 喂的窗口 | 窗口从哪来 |
|---|---|---|
| `budgetOf` ← `requestBudget` | min(模型窗口, 档位上限) | `providerSpec` 的左值，再按 `contextCapTokens` 封顶（§2.1） |
| `budgetOf` ← `policyBudget` | 有效窗口 | `effectiveWindow(provider)` = min(模型窗口, 档位上限)，§2.1 |
| `advisorContextBudget` | 有效窗口（经 `policyBudget`——与主链同一个出口） | 自己的 provider 行，经同一次封顶（档位缺字段 ⇒ normal） |

两个出口喂的窗口在策略上同值：`policyBudget` 走 `effectiveWindow(provider)`，`requestBudget` 走 `providerSpecResolution` 的左值再由 `budgetOf` 按同一档位上限封顶——封顶只有一处（§2.2 的 `budgetOf`）。

`advisorContextBudget`（`thincoder-core/advisor/compaction.mjs`）经 `policyBudget(provider)` 走同一派生与同一组出口——评审席不再有第二套比例；absent 档的窗口四分之一那一支在那儿一并生效。

§2.1 排出单源射程的是**有效窗口**这一维，不是预留的算式——预留只有一个算式、两个消费面。

四条推论：

- 两线的间距 = `limit − threshold` = `window − floor(0.9 × window)`（恒 > 0，且不随预留变）：压缩线永远落在物理线之下。
- 压缩线随窗口不降：固定模型与比例时斜率 `0.9 − 基准/模型窗口`（≥ 0.4），触半窗封顶后斜率 0.4。
- `limit` 取到的就是物理上限：prompt + 预留输出 ≤ 窗口；absent 档不再有「服务端默认与我们的数不同」的余带。
- 硬上限变窄只剩一条来路：本次调用的显式预留乘比例后撞上半窗封顶。

被否掉的候选两条：

- 绝对余量作唯一刻度（余量恒为 50,000、不随输入上限收缩）：它在小窗口上的相对代价随窗口缩小而放大，而小窗口正是每一千 token 都要用在请求上的那一档。余量现在由压缩线的位置决定（`limit − threshold`），不再是一个可调常量。
- absent 档按服务端默认输出预留：那是拿对方的默认行为当我们的读数，出处不在本仓，且三家厂商各不相同。

`reserve` 已被封在半窗以下，`limit ≤ 0` 因此不可达。守卫面拿到的 `limit` 恒为正；absent 档的 `limit` 就是 `window − reserve` 本身，没有第二个算式。

显式 compactThreshold 优先；auto 派生只在读数上现算（`resolveCompactThreshold` ∥ `policyBudget().threshold`），不回写用户配置，也不缓存成配置字段。

「显式」的判据是**有限正数**：`agent.compactThreshold` 为正数才覆盖派生线；0 ∥ 空值 ∥ 手改落盘的负数都不覆盖，回落 `policyBudget().threshold`。

判据只有一处 = `nonNegativeIntValue(raw)` 给取值域、`resolveCompactThreshold(explicit, modelOrProvider)` 给语义（本体住 `thincoder-core/model-context.mjs`，`window-policy.mjs` 转口）：谓词收空值 ∥ 数字 ∥ 数字串里的非负整数，其余给 `null`；解析函数把 0 与 `null` 都归一成 `{ value: 派生线, auto: true }`，正数归一成 `{ value, auto: false }`。

装载期（`thincoder-core/config.mjs`）不另写一份同形判断——它调同一个谓词与同一个函数，按 `auto` 落 `compactThreshold` ∥ `compactThresholdAuto` 两档（派生值不落字段：显示面与判定面各自在读数上现算）。判据只此一处：两处各判一次，就是磁盘上两种口径的开始。

非法值在主路径上到不了配置：三端输入面只收空值或非负整数，负数 ∥ 小数 ∥ 非数字在输入处被拒绝并说明原因，不写进配置。0 是合法值，与空值同义（自动派生），因此输入面不拦它，也不把它改写成删键。

手改配置与旧版本落盘的键绕过输入面，这一路是兜底：装载期把该键清出内存镜像、按缺省语义取值（自动派生），并告警一条点名键名与取值（一次进程内同一个键只响一条）。配置照常装载，进程照常启动。

`agent.compactThreshold` 的三端写面与文案（三份控件，文案同义）：

| 端 | 控件落点 | 文案 | 拒写面 |
|---|---|---|---|
| CLI | `thincoder-cli/src/tui/cmd-config.mjs` 的 `agent.compactThreshold` 数值项；提问行后缀 = 同目录 `config-helpers.mjs` 的 `compactThresholdHint`（显示后缀 `compactThresholdSuffix` 的 `(auto)` 标记不变，不承载这句） | 0 语义三处同句「0 = 自动（压缩线按当前窗口与输出预留现算）」：提问行后缀、输入 0 那行的回显、删键回自动那行 | 负数 ∥ 小数 ∥ 非数字：报一行点名取值域与「0 = 自动」，不落盘 |
| desktop | `thincoder-desktop/renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS`（`kind: "number"`、带非负整数规则）；文案 = `thincoder-desktop/renderer/i18n-views.mjs` | `settings.agent.compactThreshold`：`Compact Threshold (empty or 0 = auto — derived from the window and the output reserve; whole numbers)` ∥ `压缩阈值（留空或 0 = 自动——按当前窗口与输出预留现算；只收整数）` | 控件回退现值，段级失败面点名该键与取值 |
| VSCode | `thincoder-vscode/webview/settings-agent.js` 的 `ag-compact` 输入框；文案 = `thincoder-vscode/locales/en.json` ∥ `zh.json` | `settings.compactThreshold` 写「0 = 自动（按当前窗口与输出预留现算）」；悬停用的 `settings.compactThresholdHelp` 同一语义，不带任何固定下限、固定比例或注入余量臂 | `saveAgentSettingsFromPanel` 整载荷零写，回一句点名该键与规则的报文 |

0 语义的这句话只有一句，三处同义（英文面照同句译写），不带固定下限、也不带固定上限：算式在 §2.2，文案不点任何固定数——文案里再点一个固定数，就是把已退役的常量从界面请回来。

三端都把合法输入原样写盘：0 就是 0，空输入 ∥ `auto` 字面才删键。语义只由解析层给，写面不在自己那端把 0 改写成删键——那会让「磁盘上 0」与「磁盘上没这个键」变成两个没人能分辨的事实源。VSC 写面现行 `Number(payload.compactThreshold) || undefined` 是靠 falsy 巧合把 0 当未配置，改成显式判：空串删键、合法非负整数照写、其余整载荷零写并回点名报文。

三端写面对本键的拒绝判定与通道单源 = §1「保留窗与跨轮清理」的那张三端通道表：本键不另立一份取值域判断，desktop 的判定同样落在主进程 `settings:agent` 写径。本键作用于核；服务端算式同源、输入不读客户端配置，理由见 §2.2.2。

### 2.2.2 服务端压缩线与核同源

`thincoder-server/src/agent/chat-compact.mjs` 不自持压缩线：它的值 = `resolveCompactThreshold(undefined, provider).value`，与核同一个函数、同一份预算算式。

服务端没有「显式值」这一档。它的配置面（`thincoder-server/src/ops/config.mjs` 的 `loadConfig`）只收 `providers[]` ∥ `embedding` ∥ `tls` ∥ `rateLimits` 这些段，没有 `agent` 段。

用户的 `agent.compactThreshold` 是客户端会话设置，按客户端的窗口派生；服务端的请求经它自己的 provider 行发出。把客户端的数搬过来，等于把为另一个窗口算出的线贴到这条请求上。

压缩线算式收档位（§2.1）——服务端因此多一个跨端问题，2026-11-29 批已收：会话档位落 `agent_chats.mode`（结构 v27，`null` = 未设、读面按 normal 判），随回合传入 `compactTurnHistory`，由核按会话档位取同一张上限表，有效窗口因此 = `min(模型窗口, 档位上限)`——与客户端状态行 ∥ 压缩线同一个窗口。档位上限表取核 `DEFAULTS.agent.contextCaps`（服务端配置面没有 `agent` 段，也不该有：上限表是客户端策略）。

垫片不带 `agent` 段还有第二个后果：`toolProcessWindow(pad)` 给 0——服务端不按轮裁工具过程、全部保留，与「未配置 = 全部保留」同义（§1「保留窗与跨轮清理」）。

传参通道保留：`core.compressIfNeeded(compactPad, threshold, …)` 照旧由调用方给线，核不自己现算。这条参数是调用方的决定——客户端那条线上还叠着用户的显式覆盖，核读不到、也不该读；改成核内派生会让同一条线有两个来路。

`provider` 是同一个对象：`compactTurnHistory` 拿它派生线，又原样放进垫片的 `provider`。核内 `policyBudget(agent.provider, …)` 读的因此是同一个渠道条目，线与门不会分家。

`compactTurnHistory` 不设 `threshold` 参数。服务端没有配置面能供出覆盖值，参数因此没有正当调用方；一个没有调用方来源的参数只会长出一个默认值，而默认值就是第二条线。线在函数内由 `provider` 与垫片配置派生一次，核收到的是这个派生值。

派生取核的一个模块：`@thincoder/core/config.mjs` 同时导出 `resolveWorkMode`（自 `config-migrate.mjs` 转出）与 `resolveCompactThreshold`（自 `window-policy.mjs` 转出）。服务端按本档已有的动载 + 缓存 + 缺核降级形取它；缺核 ⇒ 与压缩本体同一条 `core_missing` 跳过，不另立中性阈值。

上述四个发送面使用同一 maxTokens；stats、守卫和压缩使用同一预算对象——window ∥ limit ∥ threshold 同源，不各算一套。

压缩线里的比例只有一个：`COMPACT_TOTAL_RATIO`，算式就是 §2.2 那个块。尾预算里没有窗口比例（`TAIL_BUDGET_FRACTION` 不在算式里），尾宽由压缩线倒推（§4）；按窗口取量的那一项在尾部条数上限上（`keepTailSize` 算式里的刻度，§2.2），它是条数刻度，不进任何预算算式。服务端与客户端因此共用同一份带比例项的算式：`resolveCompactThreshold` 一处派生，两边不各写一遍。

### 2.2.3 输出预留四档与自报链

`outputReserve` 的取值是一条四档表，`/models` 自报是其中第二档。读面 = `listedOutputTokens(provider)`；写面 = `listModels` 成功拉取时的 `recordListedContext(baseURL, windows, outputs)`。

第一档 2026-12-03 换了所指，且换过两次：

- 渠道级键 `providers[].maxTokens` 退役——渠道级字段承担按模型的语义必然错配（一个渠道服务多个模型；实测同一值对规格 65,536 的模型发出其上限 2 倍、对规格 393,216 的只给 1/3）。退法同 `providers[].context`：只停读，不归一 ∥ 不剥键 ∥ 不告警。
- 同日撤销它一度占位的 `provider._reserveTokens`。裁定原文：**provider 条目上不得有任何模型语义的值**——为绕开旧错误而新造一个 provider 槽位，是同一个错误的第二次。
- 现值 = `chat()` 的 `opts.reserveTokens`（**每调用参数**）：只有 `auto-think.mjs` 的分类调用传它（32 token）。它走同一个 `budgetOf`，因此不存在第二套预留算式。
- 四条 transport 因此**只算一次预算**：请求体与发送前守卫共用同一个预算对象。实测：同一 spec 下 `requestBudget(p, spec)` 与 `policyBudget(p, spec)` 逐位相等（`effectiveWindow` = min(`providerSpec().context`, 档位上限)，与 `budgetOf` 的窗口同构）；`opts.reserveTokens` 每 transport 只在一处接上——「漏转发 ⇒ 守卫读的数与实发分家」在结构上不可能。

优先级表（顺序写死，不靠类型猜）：

| 档 | 取数 | 出处 |
|---|---|---|
| ① 本次调用的显式预留 | `chat()` 的 `opts.reserveTokens` | 只有 auto-think 的分类调用传它；provider 上不得有模型侧的槽位，用户面键 `providers[].maxTokens` 2026-12-03 退役 |
| ② 端自报 | `max_output_tokens` ?? `max_completion_tokens` | `model-context.mjs` 的 `listedOutputTokens` |
| ③ 静态表命中 | `spec.maxOutput` | 模型族的能力上限；anthropic 面与 OpenAI 兼容面同取这一档 |
| ④ absent | `max(1, floor(模型窗口 ÷ 4))` | 静态表没有这一行（§2.2.1）；四档返回值都再乘比例、过下限 |

两表同生同灭：`recordListedContext` 一次调用写两张表——窗口 token 与输出上限 token 是两个量，一个端报窗口不代它报输出上限。`_resetModelContextForTest` 清两表。

自报档的四个判：字段取序 `max_output_tokens` > `max_completion_tokens`（实调同值 131,072，取序只影响「端只报一个」）；逐字用不取 min 不截断（4× 守卫告警同口径）；字段缺失或非正整数落回静态表档；`max_model_len` 是窗口字段，不被当成输出上限读。

### 2.3 缺参即拒

同一条纪律覆盖尾部预算的三个参数：`tailBudgetTokens(provider, fixedOverhead, ratio)` 与 `collectStaleToolOutputs(history, provider, protectFrom, fixedOverhead, ratio)` 的 `fixedOverhead` ∥ `ratio` ∥ `protectFrom` 都没有缺省。

两个读数入口同一条纪律：`contextUsage(agent, extras)` 与 `contextReading(agent, extras)` 的 `extras` 无缺省，缺参抛出并点名该参数。**这四个签名就是全部，不另立简版**：`collectStaleToolOutputs` 的每个调用点都传满五个实参，两个读数入口的每个调用点都传 `extras`。

`fixedOverhead` 缺省等于把「这份 run 的固定开销」静默定成 0，压后的尾会按一个装不下的量去切；`ratio` 缺省等于把校准后的阈值和未校准的估算放进同一次减法。

理由：默认值把「忘传」静默成一条不下上限的窗口，压缩线随之上移，人要等到账单才发现；一个能在入口喊出参数名的拒绝，比一条静默放行的默认便宜。

窗口与压缩线的算式收档位（§2.1），但档位取值域不在这些入口另开一道校验：`effectiveWindow` ∥ `policyBudget` ∥ `resolveCompactThreshold` 只问 `settings` 上的那一对来源（`agent.contextCaps` ∥ `config.modelContext`），合法性由 `resolveWorkMode` 在把配置判成三档时一次算完（`WORK_MODES` 闭集）。在入口再加一道 `assertWorkMode` 没有对象可判。

档位的取值域校验不重开：`settings` 上 `mode` ∥ `contextCaps` 缺字段或非法时，`providerWorkMode` 回 `normal`、`contextCapTokens` 回 DEFAULTS 表。配置层（`config.mjs`）在装载期把这三键归一一次，并在值和磁盘不一致时告警一条。

VSC 面在同一族里：`thincoder-vscode/src/extension/panel-callbacks.mjs` 的 `onUsage` 握有 `panel._agent`，状态行读数走 agent 面（§2.5）。`specs.mjs` 的 `ctxUsageForHistory` ∥ `ctxPercentForHistory` 保留作无 agent 面的转口；切换后是否还有调用方，以仓库里的实际调用点为准，为零即记为导出面残留。

`protectFrom` 只有握有 `agent` 的一面算得出来——`retentionWindowStart(agent)`（`thincoder-core/agent/turn-tool-process.mjs`）。所以各消费点各自算好再传。

四个消费点 = `thincoder-core/context.mjs` 的 `compressIfNeeded` ∥ `compressFallback`、`thincoder-core/context-degrade.mjs` 的 `pruneStaleToolOutputs`、`thincoder-core/agent-tools/context.mjs` 的 stats prunable 读数。四个都握有 `agent`，三个参数因此在每个点上同源取：

| 消费点 | `fixedOverhead` | `ratio` | `protectFrom` |
|---|---|---|---|
| `compressIfNeeded` | `fixed − compactionSummary`（`contextUsage(agent, extras)` 的两个字段，§2.5） | `tokenRatioOf(agent)` | `pos = retentionWindowStart(agent)`；`pos` 有值 ⇒ `flatIndexOf(agent.history, pos)`，`null` ⇒ 拍平条数 |
| `compressFallback` | `fixed − compactionSummary` | `tokenRatioOf(agent)` | 同上 |
| `pruneStaleToolOutputs` | `fixed − compactionSummary` | `tokenRatioOf(agent)` | 同上 |
| stats 的 prunable 读数 | `fixed − compactionSummary` | `tokenRatioOf(agent)` | 同上 |

`protectFrom` 收的是拍平下标（§1.2）：`retentionWindowStart` 给的是 `{ turn, msg }` 位置，四个点各在自己的调用处用 `flatIndexOf` 换算一次，取不到起点传拍平条数——`thincoder-core/context-degrade.mjs` 的 `protectFromOf` 即此形。

四个点各传 `extras = agent._ctxBasis?.overhead ?? {}`（必填）。底数只有 `fixed − compactionSummary` 一个：§4 的尾预算、§5 的 `post`、§5.1 的 ②⑤⑦ 三条门与它同面；`overhead` 是 `fixed` 里 system 与 tools 两项的子集，只给模型与参数预判面读，不进这条链。

四个点各算一次同一批值不构成第二个事实源：三个量都是当场读出的推导值，没有一处落盘。

### 2.4 派生没有无解格

`reserve` 在 `budgetOf` 里被封在半窗以下，`limit ≥ threshold` 由 `0.9 ≤ 1` 保证，`usableWindow` 的抛因此不可达。预算对象不再带 `contradiction` 字段，也没有「响一声、夹住、放行」这套处置：不存在需要放行的矛盾态。

**「窗口过小 ⇒ 自动压缩不成立」这一格已退役**：新算式没有绝对下限，`threshold ≥ 0.4 × window − 1`，任何正窗口都有可压回的位置。旧边界（窗口 ≤ 96,000，靠 `enforceContextFit` 报错）随 `COMPACT_FLOOR_TOKENS` 一并消失；最小支持窗口 128,000 的限制也不再来自算式，而来自非对话面装不装得下。

配置的实际后果是**输出被压到半窗**，不是请求被拒。静态表给的 `maxOutput`（或引擎内部的每调用预留）大于封顶值时，实发 `max_tokens` 按封顶走（§2.2），会话照常跑——这与「供应商拒绝请求」是两种不同的失败面，这里只剩前者的配置效应，没有后者的拒发路径。

窗口小到装不下 system 与工具声明的配置仍会被拦下，但拦它的是非对话面那道门：`limit` 小到装不下非对话面时，`fixedFloor > limit` 抛 `overhead_exceeds_limit`，报文点六项分段与最大那一段。那说的是「这份会话的内容装不下」，与配置矛盾是两件事。

### 2.5 显示与判定同基准

状态行报的分子 = 本回合请求的装配面：`systemPrompt` + `tools` + `agent._retained` + `flattenHistory(agent.history)` + `agent._inject` + `agent._sessionHead` + `agent._pendingInject`，与 `assembleRequestMessages` 拼出的那一条请求同面。压缩判定与越窗守卫读的是同一个数。

发送前守卫（`provider/errors.mjs` 的 `assertPromptFits`）判的就是这个数：`agent/chat-call.mjs` 的 `callModelTurn` 每轮算一次 `contextUsage(agent, extras).total`，随 `chat()` 的 opts 作 `measuredPrompt` 透传到四条 transport；调用方拿不到整量读数时（标题、蒸馏、顾问、独立基准这类非会话链路）退回发送面估算 `estPrompt`（= `estimateRequestTokens(X) − (body.max_tokens ?? 0)`）。该退档的代价要写明：两个口径不同，只判估算时校准比 < 1 的长会话会被**假越窗**拦在本地（估算比实测高），而服务端一次都没收到。守卫的预算面固定取**有效窗口**那一支 `policyBudget`（§2.2）。

`result.estimated` 仍带**未校准**的 `estPrompt`：它是自校准样本的分母（§3）——「判谁」与「记谁」是两件事，改判据不得顺手改这个分母。

同两条口径词也进越窗报文：`contextOverflowError`（§5.2 三实数报文的唯一构造点）的首词按**被判那个数**的 `basis` 取 `measured` ∥ `estimated`。不标口径，读者拿报文里的数与状态行比对时分不出比的是哪一个——而这个数现在有两个可能的来路。

非对话面 = `systemPrompt` ∥ `tools` ∥ 累积段 ∥ 当前状态段 ∥ 会话头块 ∥ 待发队六项之和，记 `fixed`；对话面 = 拍平线，记 `history`。

两个数的单点估算 = `faceEstimate(agent, extras)`（`thincoder-core/token-window.mjs`）：返回 `{ system, tools, retained, inject, compactionSummary, sessionHead, pending, fixed, history }`。下文三处读数都从它取，不各自累加。

`inject` 含 10 格全部内容、`compactionSummary` 是其中压缩摘要那一格、`sessionHead` 是 `agent._sessionHead` 那一个字符串（未写过记 0）、`fixed` = `system + tools + retained + inject + sessionHead + pending`。

`contextUsage` 的返回面 = `{ basis, total, history, system, tools, overhead, retained, inject, compactionSummary, sessionHead, pending, fixed, fixedFloor, threshold, window }`。`overhead` 是 `system + tools` 两项（`fixed` 的子集，模型与参数预判面读它）；压缩链只读 `fixed − compactionSummary` 加压缩摘要预留额（§4 ∥ §5）。

压缩链的底数 = 压后非对话面 `(fixed − compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE`，它的下界记 `fixedFloor = round(((fixed − compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE) × ratio)`：压掉全部对话后 `total` 就落在它上面，§5 的 `post` 取到最小也等于它。

§4 的尾预算、§5 的 `post`、§5.1 的 ②⑤⑦ 三条门读的都是这一个测度，本档别处只引用这个名字、不重写算式。`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 按预留额计、不跟着量到的 `compactionSummary` 走：那一格在没压过的会话里为空、压过一次之后非空（重开压过的会话由检查点把它播种回该格），两种状态都要为同一条压缩摘要留出同一份空间（§4）。

有服务端真值时以真值为基：`usage.prompt_tokens` 是那一条请求的全量（含当时的非对话面），其后两段各按估算补齐：

```text
total = _lastPromptTokens
      + round(estimateTokens(_usageAt 之后的拍平线) × ratio)
      + round((fixed − _usageFixedBase) × ratio)
```

`_usageFixedBase` = 记真值那一刻的非对话面估算，由 `thincoder-core/agent/turn-loop.mjs` 与 `_lastPromptTokens` 同一处写入（`faceEstimate(agent, agent._ctxBasis?.overhead ?? {}).fixed`）。

第二项补对话增量，第三项补非对话增量：压缩摘要落 `_inject` 的 `compaction-summary` 格、待发队进条目、编辑器上下文刷新，改的都只是非对话面，不补就是「读数比真实请求小一个量级」——越线守卫放过一次百万 token 请求的缺口正在这一段。反过来无条件把 `fixed` 加上去，会把已含在真值里的那一部分算第二遍，压缩摘要这种跨回合常驻的大项会被算两次。

`fixed` 与 `_usageFixedBase` 之差可正可负：删掉一条待发队条目、换掉更大的编辑器上下文都在这条线上。

无真值时（首轮调用前）走估算支：`round((fixed + history) × ratio)`。它与实测支是同一条链的两端，真值未到时整面全是估的；它仍是整量口径，与压缩判定的估算支是同一个算式。

两轮调用之间追加的消息计进尾部估算：只贴真值、等下一次调用才刷新，会让工具结果堆出几万 token 而数字不动。

分母 = 用户实际可填的量 = `limit`。`window` 含输出预留，拿它当分母时 100% 永远到不了，读数只说明「窗口有多大」，不说明「还能填多少」。

单点实现 = `contextReading(agent, extras)`（`thincoder-core/token-window.mjs`）：

```text
tokens    = contextUsage(agent, extras).total      // 六段的整面，实测优先（上式二维增量）
pct       = round(tokens / policyBudget(provider).limit × 100)
window ∥ limit = policyBudget 的两个字段
threshold = contextUsage(agent, extras).threshold   // 本回合判定所用的线
basis     = "measured" | "estimated"
fixed     = contextUsage(agent, extras).fixed       // 非对话面六项；固定开销越线门（§5.1 ②）读 fixedFloor
compactionSummary = contextUsage(agent, extras).compactionSummary   // 压缩摘要格当前内容；压缩链减掉它再加预留额（§4）
```

`extras` 是 `{ systemPrompt, tools }` 两项，四个面都取 `agent?._ctxBasis?.overhead ?? {}`（`thincoder-core/agent/turn-loop.mjs` 每回合暂存的那一份 `compactionOverhead`）。

另五段（`_retained` ∥ `_inject` ∥ `_sessionHead` ∥ `_pendingInject` ∥ `flattenHistory`）由核函数自己从 agent 读，不经 extras。`extras` 必填、无缺省：忘传即少算系统提示词与工具声明两段。

`contextReading` · `none found:` 查过 `thincoder-core/token-window.mjs` 的 `contextUsage`：返回面就是本节上文那一段——出 `total` 与六段，也出 `window` ∥ `threshold` ∥ `fixed`，缺的只有 `pct` 与 `limit` 两项。要新立的是那条除法与用户可填量，不是分段。

同档 `historyReading` 只量 history，`session-lifecycle.mjs` 的 `historyPercent` 没有 agent——「整量 + `pct` ∥ `limit`」这一组没有现成的面。

`faceEstimate` · `none found:` 查过同档 `contextUsage`（算式里只有 system ∥ tools 两段与拍平线，其余四段不进）、`estimateTokens` ∥ `estimateText`（逐条 ∥ 逐串的叶函数）。

四端的读数面也查了：`historyReading` ∥ `historyPercent` ∥ `thincoder-vscode/src/specs.mjs` 的 `ctxUsageForHistory`，三处都只收一个历史数组。不能复用 `contextUsage`：它是读数出口（出 `total` 与判定值），六段估算是它的输入。

`_usageFixedBase` 的写点在 `agent/turn-loop.mjs`，那里手上没有 `usage` 对象。埋进 `contextUsage` 体内，写点要么自己再累加一遍（第二个算式），要么先造一个只为取数的假 usage。

`_usageFixedBase` · `none found:` 查过 `thincoder-core/agent.mjs` 的构造字面量（`_lastPromptTokens` 与 `_usageAt` 相邻，无第三个字段）、`agent/turn-loop.mjs` 写 `_lastPromptTokens` 的那一支（同支只写 `_usageAt`）、`token-window.mjs` 的 `rebaseMeasured`（只重定前两个）。

不能复用 `_lastPromptTokens`：它是那一条请求的全量、含非对话面，却反推不出其中非对话那一份是多少。

与打开态例外并列的第二个例外：本进程还没跑过 run（`agent._ctxBasis` 不存在、`_lastPromptTokens` 为 `null`）时，四个面拿到空 extras，`systemPrompt` ∥ `tools` 两项记 0，其余四段照常计 ⇒ 读数是「不含系统提示词与工具声明」的整面估算，不是仅 history。

`_ctxBasis` 在 run 入口落地而 `_lastPromptTokens` 要等首个响应，两者之间必然经过这一格；这一格不补真值通道，也不伪造固定开销。

`threshold` = `contextUsage(agent, extras).threshold`，即本回合判定所用的那条线。会话上配了正数 `compactThreshold` 时，`policyBudget().threshold` 是预算派生值而不是压缩线——显示与判定各读一条线，「同基准」当场破。判据 = 配正数阈值时读数里的 `threshold` 与 `contextUsage(agent, extras).threshold` 同值、不等于 `policyBudget().threshold`。

读这一函数的四个面只渲染、端侧零自算式：端侧三面 = CLI 状态行（`thincoder-cli/src/tui/render-loop.mjs` 的 `ctxCacheOf` → `status-line.mjs`）、VSC（`thincoder-vscode/src/specs.mjs`）、Desktop（`thincoder-desktop/src/main/agent-host.mjs` 的回合尾 `ev:usage` 载荷）；核内一面 = stats 的「状态行读数」一项（`thincoder-core/agent-tools/context.mjs`）。

stats 的「状态行读数」括号内的口径词按 `basis` 取两种，不做第三种：`measured` ⇒ `measured prompt tokens`，`estimated` ⇒ `estimated prompt tokens`。`calibrated history estimate` 不在其列——它说的是 history 那一段，而这一行报的是整条请求，留着就是一句不实的话。

`historyReading` 的消费面只剩两处：打开态读数（经 `historyPercent`）与无 agent 转口（`thincoder-vscode/src/specs.mjs` 的 `ctxUsageForHistory` ∥ `ctxPercentForHistory`；是否还有调用方以仓库里的实际调用点为准，为零即记为导出面残留）。它的语义就是「仅 history 的估算」，函数头注里那句「五处消费面全是它的投影」同口径收正为这两处。

零值显示门的结果：估算支带上 extras 时 `tokens` = `(fixed + history) × ratio`，`fixed` 里有系统提示词与工具声明两项非零 ⇒ 空会话也显示该段。显示门判的是「有没有数」，不是「会话有没有内容」。

打开态读数（`thincoder-core/session-lifecycle.mjs` 走 `historyPercent`）不在这一族：会话未运行、从未发过请求、system 与 tools 未组装，真值不存在。它报的是「仅 history 的估算」，与状态行那个数不是一个量，也不共用同一个标签。

`ctxCacheOf` 的缓存失效键因此包括 `_lastPromptTokens` ∥ `_usageAt` ∥ `_ctxBasis` 的有无 ∥ 机读线的拍平条数（`flattenHistory(history).length`；只数外层条数会在轮内追加时不动）∥ 非对话面的三个长度（`_retained` ∥ `_inject` ∥ `_pendingInject` 的条数）∥ `_sessionHead` 的串长（刷新只换文本、条数不变）∥ `ratio` ∥ 有效窗口。

实测基线每回合跳变，只按条数失效会就地显示陈旧读数。`_ctxBasis` 那一项不能省：它在 run 入口落地而 `_lastPromptTokens` 要等首个响应，两者之间读数从整面估算跳到实测支，而条数、比与窗口全不变。

格内换文本（时间行刷新、压缩摘要重写）不移动长度，差量是百 token 级、下一次响应整体刷新即走，不为它引入内容哈希。

压缩线与硬上限在界面上可分辨：状态行告警不再用魔数 `ctxPct >= 80`，改为 `tokens >= threshold`（同一次读数带出的 `threshold`）。

越过压缩线标示「下一次安全点会压缩」，100% 标示「已到硬上限」。判定与显示读同一个数，端侧不各发明一档阈值。

读数不封顶：整量口径下 `tokens` 会在守卫拦下之前就越过 `limit`，状态行照实显示（`pct` 可大于 100），不夹到 100——夹住就把「已越线多少」这个信息抹掉，而用户要判断的正是这件事。

同一把尺也管 `/model` 切换回显：那一行的 `ctx` 读 `policyBudget().window`，`out` 读 `requestBudget().maxTokens`（实发预留）。封顶与来源词的写法归 `PROVIDER.md` §7.1——本节只记「这一行也在这把尺之下」，不重写算式。

## 3. 估算与样本

contextUsage 有实测时以 `_lastPromptTokens` 为基、加对话与非对话两段增量估算；无实测时估算整个装配面（非对话面 + 对话面）。

估算使用当前加权函数（`estimateTokens` 把正文 ∥ `reasoning_content` ∥ `tool_calls` 的名称与参数一并计入，图像按 `IMAGE_TOKEN_ESTIMATE` = 2000 一张计——需求 §3「图像和 tool_calls 纳入」的落点）。自校准样本带估算器版本与模型键，随会话槽保存和恢复；不匹配时不复用。

校准比只有一个读取面 = `tokenRatioOf(agent)`（`thincoder-core/token-window.mjs`）：`contextUsage` ∥ `historyReading` ∥ 尾部预算的调用方全从它取，不各自换算。它内部按会话样本经 `sampleRatio(sample, provider)` 折算，`recordTokenSample` 只写样本、不产出比值。

下界落在这个读取面上：`sampleRatio` ∥ `recordTokenSample` ∥ `restoreTokenSample` 同取 `clampRatio(num / den)`——下界 = `TOKEN_RATIO_MIN`（2026-12-03 用户裁定「放开校准比下界」）；样本坏或不在场回中性值 1，那是一档独立的取值，不走钳位。

为什么由 1 放到 0.5：原下界 1 的理由是「偏差方向已知是估算偏低」，而 2026-12-03 的实测样本是估算**偏高**（一台机器上的服务端 4,710,952 ÷ 本机估算 5,617,511 ≈ 0.839）——下界 1 把这个纠偏方向整个关掉，全部估算支虚高。下界现在的职责只剩「挡退化样本」（比 ≈ 0 会把全部估算支清零），取值 0.5 给出 ±2 倍的纠偏带；上界侧（估算偏低 ⇒ 比 > 1）方向安全（早压），不设帽。

这是需求 §3「比例不得低于当前安全下界」的落点：需求只定「不得低于它」，安全下界的**取值**归设计——当前取值 = `TOKEN_RATIO_MIN`，不是一个写在算式里的字面量。

### 3.1 结构编辑后的实测基线

`_lastPromptTokens` 是服务端真值，`_usageAt` 是它覆盖到的那个位置，`_usageFixedBase` 是它那一刻的非对话面估算：实测支 = `_lastPromptTokens + estimateTokens(尾段) × ratio + (fixed − _usageFixedBase) × ratio`，`尾段 = flattenHistory(agent.history).slice(flatIndexOf(agent.history, _usageAt))`。

三个字段合起来说的是同一件事——对话前缀这一段是量的，其后是估的，非对话面按它与基线之差补。`_usageAt` 记 `{ turn, msg }`：第 `turn` 个轮元素的前 `msg` 条在基线之内，其后与之后所有轮元素都在基线之外。

prune ∥ shrink ∥ 压缩 ∥ 蒸馏都只改动机读线的一部分，前缀因此对不上旧真值。**不能沿用，也不必归零**：改掉那一段的估算差就是它在实测尺上的差。

```text
_lastPromptTokens' = _lastPromptTokens − round((estBefore − estAfter) × ratio)
_usageAt'          = 剪切后仍属于旧前缀的那些消息之后的第一个位置（就地替换 ⇒ 不变）
_usageFixedBase'   = 原样
```

`estBefore` / `estAfter` = 旧前缀里被改动的那一段、与它在编辑后对应的那一段，各取 `estimateTokens`。

`_usageFixedBase` 重定为原样，理由不是「结构编辑只改对话面」——非对话面同样会动：压缩把压缩摘要写进 `_inject` 的 `compaction-summary` 格、待发队进出条目、编辑器上下文刷新。

它不动是因为那一份变化已经有承接方：实测支的第三项 `(fixed − _usageFixedBase) × ratio`（§2.5）量的就是非对话面与基线之差。重定基线等于把同一份变化扣两次。

乘 `ratio` 与实测支对后缀的换算同一把尺：整条读数 = 「前缀的实测值」+「后缀的估算值 × ratio」，前缀的差因此也乘 `ratio`。

四个性质：

- **误差** = 只有被改那一段的估算误差，方向不预判。`ratio` 已知偏低，所以重定后的基线可能偏低；偏低的方向是「该压没压」，由 §5 的可达性门与守卫面接着兜，不会静默越窗。
- **自纠** = 下一次服务端响应整体覆写三个字段（`agent/turn-loop.mjs` 的 `agent._lastPromptTokens = response.usage.prompt_tokens`，同一处写 `_usageAt` 与 `_usageFixedBase`），漂移活不过这一回合的其余读数。
- **边界** = 同回合内多次结构编辑的差累加，误差上界是各段估算误差之和；减到非正 ⇒ 基线不再描述任何东西，退回 `null`（与归零同形，但只在算不出来时走）。
- **形态** = 两种编辑只替换前缀里被改动的那一段：prune 把 content 换成 stub、shrink 截成头尾。压缩是整段删除——被摘要覆盖的轮元素整条移出外层，摘要正文写进 `_compactCheckpoint`、由装配拼进 `agent._inject` 而不落线（§1「压缩摘要的位置」），所以线上不存在「中段换成压缩摘要」的替换；基线的算式不变，那一段的 `estAfter` 取 0，位置落在被移出那一段时 `_usageAt'` 取剪切后的线头 `{ turn: 0, msg: 0 }`。折叠量本身就是 `estBefore − estAfter`，不需要第二套记账，也不需要一条新的真值通道。

归零为什么不行：归零之后 `contextUsage` 回落纯估算，而压缩、prune、shrink 之后恰恰是最需要准确读数的时刻，且此时没有真值可纠——下一次真值要等一整次往返。

两处置零不是本条的例外：新会话（`thincoder-core/session-lifecycle.mjs`）与 run 装配起点（`agent/setup.mjs`）没有「被改动的历史」，它们是还没有历史。

## 4. 切割与降级

尾的宽度由可用容量倒推，不由窗口比例决定：

```text
tailBudgetTokens(provider, fixedOverhead, ratio)
  = max(0, floor(threshold / ratio) − fixedOverhead − SUMMARY_TOKEN_ESTIMATE)
```

`threshold` 取当前生效的压缩线（显式 `agent.compactThreshold` 为正数时由调用方经 `thresholdOverride` 传入，否则取 §2.2 的派生线）；`ratio` = 校准比（`tokenRatioOf`）；`fixedOverhead` = 非对话面六项扣掉压缩摘要格当前内容，即 `fixed − compactionSummary`（`contextUsage` 的两个字段，§2.5）。

减掉的这一项就是压缩摘要：`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 只剩摘要正文一项（§6.1「压缩摘要的文本 = 摘要正文本身」），压缩之后请求里那格压缩摘要占的就是它，所以算式只减一次、没有第二项要加回。`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 本身仍供 `post` 与 `fixedFloor` 用（§2.5），不因这里不再引用它而退场。

压缩摘要按预留额算、不跟着量到的 `fixed` 走：压缩摘要格在没压过的会话里为空、压过一次之后非空（重开压过的会话由检查点把它播种回该格），两种状态都要为同一条压缩摘要留出同一份空间。量到的那份先减掉、再按预留额加回来，同一份不算两遍，也不因为「这一格恰好空着」就少留。§5 的 `post` 与这里同口径。

两个常量都住 `token-window.mjs`。减法链在那里，而 `context.mjs` 已经 import `token-window.mjs`——`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 若留在 `context.mjs`，就得让 `token-window.mjs` 反向 import，成环。

减法链把「压完之后落在 `threshold` 以下」写成构造而不是事后检查：压后的量是 `(tail + 压缩摘要 + 固定开销) × ratio`，尾按上式取，它就落在 `threshold` 以内。

乘 `ratio` 是必需的：`threshold` 是校准后的量，尾的估算要换到同一把尺上才可比。

压缩线直接落到尾预算上：尾的宽度由压缩线倒推，压缩线随窗口增长的段上尾也跟着长。1M 窗口（静态表命中 ⇒ `reserve` 384,000，半窗封顶 524,288 之下故不触顶）上压缩线是 559,718，按固定开销 4.5 万、`ratio` 取 1、`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 取摘要目标额计，尾预算 = `559,718 − 45,000 − 1,000`（压缩摘要不带固定前缀，按预留额算一次）。

逐字保留量因此随窗口增长：压缩点恒为窗口的九成，扣掉输出预留后就是留给历史的量——窗口越大留得越多，但它永远不会越过 `0.9 × window`。要把上下文放长，调 `COMPACT_TOTAL_RATIO`、调档位上限或换更大的窗口——三者都是本档的显式量，不是隐藏的例外。

`keepTailSize(provider, historyLen)` 是**条数上限**，不是预算：一条消息的体量跨三个数量级，按条数推算容量必然错。

它的算式（`min(max(10, floor(有效窗口 / 100_000 × 30)), floor(historyLen × 0.4))`）就是上界与地板，不是容量。

`10` ∥ `30` ∥ `100_000` 都是写在这条算式里的字面量，代码里没有对应符号；`100_000` 是读法单位——每 100K 窗口几条——不是第二个旋钮。同档的 `TAIL_FLOOR_MESSAGES`（= 10）是另一个常量，由 `splitHistory` 的收紧步读取，不被这条算式读取：算式里那个 `10` 给条数上界兜底，`splitHistory` 那个管尾宽的下界（下「尾的实际宽度」）。这条算式给出的只是上界与地板，容量仍由 `tailBudgetTokens` 决定。

尾的实际宽度 = 在不破 `TAIL_FLOOR_MESSAGES`（10 条）地板、不超过 `keepTailSize` 上界的前提下，能装进 `tailBudgetTokens` 的最大配对安全后缀；切分仍由 `splitHistory` 一处给出。

收紧之后先按保留窗起点（`splitHistory` 的第四参 `protectFrom`，§1.2）保护最近 N 轮：保留窗未超载时，窗内工具过程完整留在线上、不被压缩切走。

若带 `protectFrom` 切分无中段（`split === null`，如 `history.length === keepToolTurns` 导致 `protectFrom === 0`），或只压保留窗之前仍压不回 `threshold`（`post > threshold`），说明保留窗本身已撑爆压缩线。此时 `context.mjs` 的 `selectCompactionSplit` 自动放宽 `protectFrom = flat.length`，按 `keepTailSize` 与 `tailBudgetTokens` 在配对安全边界切分，确保容量硬边界不被保留窗锁死。

两条公式同取有效窗口（§2.1）：窗口只有一个来源（模型窗口与渠道覆盖），尾部不另立一套窗口规则。预算不足时保留当前最近消息保底，配对安全优先。

KEEP_HEAD=0；旧任务进入摘要而非原文锚定。

降级链：

1. LLM 摘要。
2. 摘要失败一次即确定性 fallback（丢弃中段、零网络、不调模型）；触发点、代价与报量单点描述在 §5.1 第 ⑥ 步。
3. 无中段时 shrinkOversized（`thincoder-core/context-degrade.mjs`）截断单条超大内容：改的只是机读线里那条消息的副本，轮记录与人读线保留原文（§1.1）。

   它自己带标记，与 §1.2 的「截断带标记」是同一条规则：门槛 `OVERSIZE_CONTENT_LIMIT` = 8000 字符，越限留头 4000 + 一条实际省略数注记 + 尾 2000——这条降级链上没有静默变短的读数。

   直接调用时射程止于保留窗起点之前；当 `compressIfNeeded` 在放宽保留窗后仍无中段（整史条数不足切分，如单轮一条超大消息）时，以 `ignoreRetention: true` 放宽射程截断该条消息，避免保留窗阻断最后兜底。

失败有可见状态，不阻塞完整记录。

## 5. 触发与越窗

普通阈值触发要求：

```text
usage.total > threshold && post(plan) <= threshold
```

`post` 用真实切割计划与整面口径的非对话面：`post = round((history − estimateTokens(middle) + COMPACTION_SUMMARY_TOKEN_ESTIMATE + (fixed − compactionSummary)) × ratio)`。压缩摘要按 §4 的预留额算一次，量到的那条先减掉。force 跳过该早退，但不跳过发送前真实预算守卫。

### 5.1 压缩链的前置裁剪

越线不等于要付一次摘要请求：越线之后先做一次零成本、确定性的 prune（§7.2 的 `pruneStaleToolOutputs`），再重测。

裁 → 摘要 → 丢弃，三步串联，每步之后重测，够则停：

```text
① 阈值早退（total ≤ threshold，force 跳过）
② 固定开销越线门（force 跳不过）
③ prune 一次 → 重定基线（§3.1）→ 重测 contextUsage
④ 未 force 且重测后 total ≤ threshold ⇒ 停（零摘要请求）
⑤ splitHistory（尾预算 = §4 的减法链）→ 可达性门 → 摘要请求 → 重测
⑥ 摘要失败，或压后 total 仍 > threshold ⇒ compressFallback（丢弃，零网络）→ 重测
⑦ 压后 total 仍 > limit ⇒ 守卫抛三实数
```

`force` 面也 prune，但不因 prune 就早退，也不因 `④` 就停：`/compact` 与越窗自愈要的是一次真实的压缩动作，prune 只让中段变小、摘要请求更省。

② ∥ ⑤ ∥ ⑦ 三道门各按自己的阈值判；判据值只有一个 = §2.5 定义的 `fixedFloor`（压后非对话面 `(fixed − compactionSummary) + COMPACTION_SUMMARY_TOKEN_ESTIMATE` 换到估算尺上，即压掉全部对话后 `total` 的下界；与 §4 尾预算、§5 `post` 同一个测度）：

- `fixedFloor > limit` ⇒ ② 直接返回，force 也跳不过：压完 `total` 仍 ≥ `fixedFloor`，白付一次摘要请求。由发送前守卫 `enforceContextFit` 抛 `kind: context_overflow`、`reason: overhead_exceeds_limit`（§5.2）。
- `threshold < fixedFloor ≤ limit` ⇒ 装得下、压不回线：⑤ 的可达性门判 `post > threshold`（`post` 的下界就是 `fixedFloor` 本身——两者同面），普通路径不发摘要请求、不丢弃。能解它的只有改配置或换更大窗的模型；`force` 面照旧走到 ⑥，代价是丢掉中段。
- `fixedFloor ≤ limit` ⇒ ⑦ 的来路只剩一个：保留窗把 `total` 撑过 `limit`（尾预算撑不过保护尾，§4），那时守卫抛三实数，报文点保留窗。

⑥ 是「摘要失败」与「尾已到最小仍压不回线」两格的出口；固定开销那一格与它无关——那一格在 ② 就返回了。

⑥ 判的是压后 `total`，与 §2.5 同一面：它含压缩摘要格与其余非对话面。压缩摘要一多，尾预算里被挤掉的那部分就在这一步显出来，走丢弃而不是带着超线去发请求。

第 ③ 步的射程：合格集非空的只有 §7.2 列的那三类状态（已登记轮不足窗宽 ∥ 更早的旧槽 ∥ 窗内那几轮已不在线上）。其余状态下 `tool` 消息全在保留窗内、因而全在保护尾里，prune 返回 0 条——③ 是一步 no-op，常见路径的成本落在 ⑤。

第 ⑥ 步的作用：摘要失败一次就走到丢弃，不等连续失败——「一次网络抖动换一个死会话」正是这条链要避开的结局。丢弃零成本、确定性（`compressFallback` 只丢中段、不调模型），换到的是一段能继续工作的上下文。

丢弃要报量：`compressFallback` 落 `agent._lastCompressInfo = { mode: "fallback", discardedMessages, discardedTurns, tailMessages }`。

`discardedMessages` = 被丢弃的消息条数（拍平序上切点之前那一段）；`discardedTurns` = 被切走的轮元素条数（判据与 §6 的覆盖账同一本）；`tailMessages` = 留下的尾部条数（拍平）。只报留下的条数，读的人推不出丢了什么。

所以它排在摘要失败之后立刻执行，不等连续三次失败。代价写明：端点持续不可用时，每个安全点白付一次失败的摘要请求；换来的是任务不因摘要面故障而中止。

失败计数与面板的失败态照旧每次失败发一次（`onCompressFail`），降级态（`onCompress` 且 `mode === "fallback"`）在丢弃真的发生时发——需求 §8 的两个态各由一个回调产生这一条不变。

可达性门跟着重测：`post` 的输入是 prune 之后的 `usage` 与 prune 之后的 `middle`（同一次 `splitHistory` 产出），判据零改。

先后与耦合：prune 先改历史，重测依赖 §3.1 的基线重定。prune 若仍把基线置零，重测就落到纯估算——「先裁剪」换来一个不比自己更准的读数。两条同批落，不各修一半。

幂等由门槛保证：已替换的 stub 只有一行说明文字，估算低于 `PRUNE_MIN_TOKENS`，不会被第二次选中，因此同一条链上再走一次 prune 是 no-op。

呈现决定：链上的 prune 不发新的宿主事件。模型面看到的是 stub 自己那行说明（含原长度与重跑路径），人读面看的是 stats 的下降；为它新开一个回调要给 CLI ∥ VSC ∥ Desktop 三端各加一个态、headless 再走一次可选链，而需求没有这一态。

### 5.2 模型与参数变更的预判

存量历史可能超过新窗口：用户从 1M 模型切到 256K 模型，或把 `modelContext` 调小，或换到一个 `maxOutput` 更大的模型（`spec` 档把 `reserve` 抬高，`limit` 随之变小）——这几种变更都让 `limit` 变小，而 `agent.history` 一条没少。

不预判的话，这种局面要等下一次请求撞上守卫才发现：报文说的是 `context_overflow`，用户读到的是「上下文太大」，真实原因（刚换的配置装不下已有历史）被报文挡在后面。

处置点 = run 装配之后、第一个回合之前：`agent/run-stages.mjs` 新增 `preflightWindowFit(agent, ctx)`，比一次 `contextUsage(agent, overhead).total` 与 `policyBudget(...).limit`。

超了就直接跑 §5.1 的同一处置链（`force` 面：prune → 摘要 → 丢弃），不另立第二条路径。

「变更那一刻」= 下一次 run 的装配点：参数按 run 现算（`effectiveWindow(provider)` 与 `reserve` 都按 provider 现读，窗口 = min(模型窗口, 档位上限)），会话打开时的模型合并（`session-lifecycle.mjs` 的 `applySession` 已按 `switched` 判出模型变更）只改运行态取值，真正生效就在下一次装配。

放在装配点因此覆盖模型切换、`context` 调小与 `reasoningEffort` 变更三条来路，不需要为每一条各立一个钩子。

判据用实测优先的 `contextUsage`：切换前的最后一次响应给过真值，它比估算更接近服务端会看到的量。处置链跑完仍超 `limit` ⇒ 守卫照 §5 抛三实数，报文点明「切换后的模型装不下存量历史」。

enforceContextFit 在发送前检查 usage.total > limit，可强压一次；仍超则 context_overflow，不发请求。

非对话面（六项，§2.5 的 `fixed`）压到最省仍越过 limit 时压缩无解：对话清零、压缩摘要按预留额计，压后 `total` 仍等于 §2.5 的 `fixedFloor`。这一格在强压之前判，判据 = `fixedFloor`；本节点的是它落在哪一格、报文说什么，不再写第二遍算式。

判中即抛 typed error：`kind` 仍为 `context_overflow`（同一种条件一个 kind，端侧不必多认一类），`reason` = `overhead_exceeds_limit`。

报文按 §2.5 的六项分段各给一个量——`systemPrompt` ∥ `tools` ∥ `_retained` ∥ `_inject` ∥ `_sessionHead` ∥ `_pendingInject`——再给 `fixedFloor`、`limit`、`window` 三数，并点名最大的那一段。

出路三条写清：降 max_tokens ∥ 换更大窗的模型 ∥ 收那一段（减 system 提示词、减工具声明、清累积段、收当前状态格、清待发队）。

这一格不是假想：本仓自己的固定开销就已越过 128K 窗格模型的请求上限——依据 `test/integration/turn-history-projection.test.mjs`「本仓当前固定开销（system + 工具 schema）已超过 128K 窗格模型的请求上限」，那份夹具正是为此改用大窗格模型。

不能靠压缩兜底的原因：压一次白付一次摘要请求，压完仍抛同一个错；而报文若把方向指到会话内容上，用户会一直 /compact。同一判据也拦强制压缩（`force` 跳过阈值却跳不过这条）：守卫面照上面抛，`/compact` 面按 no-op 回执报同一原因，不再发摘要请求。

会话标题不在这份固定开销里，也不动 `fixedFloor`：`fixed` 的六项是 `systemPrompt` ∥ `tools` ∥ `_retained` ∥ `_inject` ∥ `_sessionHead` ∥ `_pendingInject`，标题不在其中任何一项里。

`assemblePrompt(scenario, mode)` 组 system 时不读会话标题；标题实体是 `agent.title`，落在槽头、会话索引、状态行与通知载荷上（`notify-policy.mjs` 的载荷取 `agent.title`），请求面读不到它。

标题的文本预算是它自己那条生成请求：输入是首条用户消息，输出上限 `MAX_TITLE_TOKENS` = 100 与 `extract(data)?.trim().slice(0, 40)` 的 40 字符截断（`thincoder-core/generate-title.mjs`）。

这是需求 §1「本档只管标题所占的文本预算」的落点：标题怎么来归 `SESSION.md` §8，它占多少文本由一个常量加一次截断回答；与会话请求的固定开销是两把尺，不同量也不同名。

服务端越窗 400 走同一条自愈链：`agent._overflowRetried`（**每回合一次**）为假 ⇒ `turn-loop.mjs` 的 `callTurn` catch 调 `enforceContextFit(agent, ctx, { forceCompact: true })`（`thincoder-core/agent/run-stages.mjs`）强压一次，再重试同一回合一次；本回合已用过的原 typed 错误透传。额度在两个点写：run 起点（`thincoder-core/agent/setup.mjs`）复位管本 run 首回合，此后 `turn-loop.mjs` 的环头每回合复位。2026-12-03 用户裁定由 run 级一次改为每回合一次，理由：一次误报会让 run 级额度在第二个回合直接升级成硬错误，而真正需要这份额度的是「这一回合」；一回合内仍恰一次强压 + 一次重试，上限不变。

compress ∥ distill ∥ 续写等止血内部请求各自直调 `chat`，不进这层 catch ⇒ 零重放。

## 6. 摘要与恢复

SUMMARIZE_PROMPT 保留当前任务、决策、文件、未决和约束，约束与设计决策、未决点各自成条（§6.2）。摘要调用不接 onToken/onReasoning。

长度目标是摘要指令里的一句话，不是一次硬切。

`SUMMARIZE_PROMPT`（`thincoder-core/context.mjs`）要求「Stay under ~1K tokens (≈1000 Chinese chars / 4000 ASCII chars) — a hard target」，并给出超预算时的收紧次序：已完成项压成一行、文件 why 注压成裸路径、进行中散文收紧；设计锚点、未决项与约束不许砍。

同一目标在估算面单源承载 = `SUMMARY_TOKEN_ESTIMATE`（`token-window.mjs`），可达性门的 `post` 用它算压缩摘要成本。

这是需求 §4「摘要有当前长度目标，但不靠硬切丢尾部」的落点：目标管摘要自身篇幅，尾部由切割判据保护，两者不是同一条预算。

压缩成果必须能落槽，而且落成**线**、不是落成「压缩摘要 + 一个条数」：保存当刻那条机读线整条进槽的 `contextHistory`（键形与写面归 `SESSION.md` §2），恢复读回同一条。

存的是那条线本身，不是它的投影也不是摘要：重启装回的嵌套数组与退出时同层 ∥ 同序 ∥ 逐条同内容——这是本机制的验收口径。内存载体仍是 `agent._compactCheckpoint`（`{ compactionSummary, turnsCovered }`，无压缩 ⇒ 不设）；保留窗起点不靠内存载体——它由外层的轮元素位置给出（§1.1），线随槽走、位置随之恢复。

原因：只存「压缩摘要 + 一个条数」时，槽里的机读线要靠 `turns` 重投影拼出来，于是压缩成果只活在内存里——重启后摘要消失、被摘要掉的轮记录整条投影回来，压缩白做一次。

覆盖条数（`coveredTurnCount`）不再决定机读线的组成：它仍在压缩当刻算、仍写进 `compactCheckpoint.turnsCovered`，但读者只剩下一回合的起点与降级报告里的 `discardedTurns`。判据按外层轮元素算（§1.1），重启前后同一套：切点 `{ turn, msg }` 之前的轮元素整条计入，`turn` 那一轮被切开 ⇒ 不记（宁可少算一轮，不把半轮当整轮）。

不写固定条数：一轮在线上有几条消息由那一轮自己决定，判据只问「属于它的那几条落在哪边」。把条数钉死会把形态不同的轮永远判成未覆盖。

无工具的简单问答因此只剩它的请求与回复两条。

恢复读取时归并病态相邻 assistant（`mergeAdjacentAssistantEchoes`，D-CC18 ∥ D-CC19）；旧槽里带回声占位句（`Understood. I'll continue from these notes, re-verifying anything transient.`）的线照这一条归并；新线里压缩不再写它（§1「压缩摘要的位置」）。

崩在工具批中途（`assistant(tool_calls)` 已入线、工具结果未回）时，线尾就是这条没有结果的调用，装回来还是它：恢复面不摘尾——摘尾就是改线，与「装回逐条同内容」冲突。

空配对由发送面收，不由恢复面收：`normalizeToolPairing`（`thincoder-core/provider/normalize.mjs`）在发送前给声明了却没有结果的 `tool_call` 合成占位结果、丢弃孤儿 `tool` 消息，线本体不动。

`thincoder-core/provider/core.mjs` 的 anthropic ∥ responses ∥ 默认（OpenAI 兼容）三条分支各调一次 `messages = normalizeToolPairing(messages)`。

`google` 分支不调它，Gemini 上游对悬空 `functionCall` 是否拒收未验证。

依据 `thincoder-core/provider/normalize.mjs`「History itself is left untouched.」——它改的是发送前的消息副本，机读线一条不动。


压缩和蒸馏请求复用会话 system、真身中段、同声明 tools、同源 reasoningEffort 和尾部指令，不把记录文本再序列化成全新会话。

### 6.1 工作状态的找回

摘要是「对话历史怎么拼回来」，不是「工作状态怎么找回来」。后者本节单列：压缩之后模型必须还知道**有哪些活在飞**，以及**去哪儿读它们**。

`SUMMARIZE_PROMPT` 的保真度分工只管正文深度：已完成项压成一行、详情预算留给未解问题与当前任务（§6 的那条既有要求，本节不动）。它不管工作状态的找回——指针不走摘要，见下。

`KEEP_HEAD = 0` 建在同一条前提上（§4），原文一条不留；于是摘要漏掉一条在飞话题时，机读线上没有任何残留——回注块是这条残留的唯一来源。`KEEP_HEAD = 0` 不动：原文保留会把注意力锚在陈旧工作上，而本节要补的是**指针**，不是把旧任务正文拉回注意力。

工作状态的找回只有一条载体：**机制回注**。压缩动作本身把一条工作状态块写进 `agent._inject` 的 `work-state` 那一格，不落机读线，不依赖模型自觉——摘要是模型写的，写漏了就是漏了；块是机制写的，只要压缩发生就一定有。

摘要不承担这条，也不该承担：它的篇幅给正文（§6 的 ~1K 目标）。「列出每个碰过的批档路径与台账行号、各自一条未决项」是一条清单义务，它把「压多深」这条取舍换成「数得全不全」——摘要作者于是去清点、去复述机制本就能从盘上现读的事实，而一条已被推翻的裁定也会以「指针」的名义留下来。

所以摘要的保真度分工只管正文深度（§6），指针一律走机制；摘要里「旧请求大概率已完成」这个前提也不必加在飞例外——压掉一条在飞话题的正文不会让这项工作消失，块照样把它指出来。

块只给指针与既定边界（`§1` 已定决定的头两条摘录）；未决项的正文留在批档与台账里，按路径读——需求 §4 的同一句，块不替它复述。

**压缩摘要的文本 = 摘要正文本身**：成功路径的压缩摘要没有任何固定文本，`applyCompression` 收到的就是摘要正文，写进 `agent._inject` 的 `compaction-summary` 格与 `agent._compactCheckpoint.compactionSummary`。位置与装配次序归 §1「压缩摘要的位置」，本节只规范这段文本是什么。

**为什么不留一段固定说明**：压缩摘要住 A 段 `compaction-summary` 格，`assembleRequestMessages` 每次装配都把它带上，所以它从第一次压缩起每轮都在请求里。摘要正文自带的标题已经说明它是什么；再叠一段说明只是多花 token——那一段每轮都在，说的却是「刚发生过压缩」这件已经过去的事。

逐轮对盘的因是位置，不是这段文字：压缩摘要代表被摘要覆盖的最早那段历史，排在对话之后时被读成最新指令（§1「压缩摘要的位置」）。位置对了，加说明换不到行为，只换来每轮一段固定开销。

压缩摘要里也没有别的要交代：压缩点之后的轮次不进摘要、就在线上（下「压缩后的第一动作不是重锚」）；在飞工作状态由回注块给出（本节上文「注在哪里」）；不在对话里的那一类按需工具读取——那是降级路径唯一该说的话。

`thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` 随之整条退场，该档只剩回声归并一族（`prefixContent` 是归并用的私有前缀器，与压缩摘要无关）。

**成功路径与降级路径的分界**：判据 = 有没有摘要。

- **成功路径**：压缩摘要就是摘要正文，一个字都不加。摘要写成了，被它覆盖的过去按摘要用；压缩点之后的轮次不进摘要；在飞工作状态由回注块给出（本节上文）。
- `FALLBACK_COMPACTION_SUMMARY`（降级，`thincoder-core/context.mjs`）：摘要失败，中段没有摘要地被丢弃，模型这一侧读不到第二份。它是唯一该说 `Re-verify any state you need with tools before relying on it.` 的地方，该句逐字保留。
- 两条文本各住一处、互不借用：把降级那句搬进成功路径，读者每次压缩后都会去工具里核一遍自己手上已有的东西，代价是每轮一次多余的全量核查。

**压缩后的第一动作不是重锚**：压缩点之后的轮次不进摘要，它们就在对话线上（该轮的工具过程另有保留窗裁剪，§1「保留窗与跨轮清理」）；拿历史快照去和当下实况核对永远对不上。在飞工作状态由回注块给出，块答不出的才按需读批档 §1 与台账。要读的只有「不在对话里」的那一类——盘上的档、别的会话或子代理的写入，以及被保留窗裁掉的旧工具过程，且只在依赖它时读。

落地两处文本，机制不变：

- `thincoder-core/prompts/persona-engineering.md` 的压缩条：本条旧引「自己发起的压缩之后，不要重新给整个会话定锚。」在现盘人格档（2026-11-28，72 行三组版）零命中——那一句不再住该档。保留下来的实质是上面那条一般规则与 `knowledge/normal-delivery-collaboration.md` 的压缩条：压缩点之后的轮次不进摘要；它不在「会话中途被压缩」这个事件上分叉。
- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的压缩条：同一条分界，方向保留——`AGENTS.md` 与设计档是上下文之外的权威档、内容可能被丢；丢的是压缩点之前的过去，压缩点之后的轮次不进摘要。它不声明「会话中途被压缩」这个事件，只写这条一般规则。

压缩摘要不带固定文本，因此没有一条常量要维护、也没有长度差要跟：`COMPACTION_SUMMARY_TOKEN_ESTIMATE`（`thincoder-core/token-window.mjs`）只剩摘要正文这一项，取值与 `SUMMARY_TOKEN_ESTIMATE` 相同——两个量说的是两件事（摘要写多长 · 压缩摘要在请求面上占多少）。该档不再 import `context-echo.mjs`。

摘要写超目标时 `COMPACTION_SUMMARY_TOKEN_ESTIMATE` 低估 `post`，方向与处置见 `context.mjs` 头注：低估不会把该压的格拦下，守卫面仍抛三实数。

**注在哪里**：压缩摘要与回注块各住一格，不是同一件东西。压缩摘要（上文「压缩摘要的文本 = 摘要正文本身」）由 `applyCompression` 写进 `agent._inject` 的 `compaction-summary` 格；本条的工作状态块写进 `work-state` 格，由同一次 `applyCompression` 末尾调 `reinjectAfterCompaction` 写入。

压完那一刻，要紧跟压缩的机制上下文只有四处：压缩摘要、任务表回注、plan 提醒（`if (agent.planMode)`）、本条工作状态块。四处各住 `agent._inject` 的一格——`compaction-summary` ∥ `tasks` ∥ `plan` ∥ `work-state`，位置由 10 格次序给出，与 push 先后无关；`compaction-summary` 一格例外：装配在对话之前（§1「压缩摘要的位置」）。

后三处同住 `reinjectAfterCompaction(agent, workState)`；`planMode` 关掉的会话里 `plan` 格为 `null`、装配时跳过，格位不因此挪动。

把三处收在一处，是因为这三段是同一个概念——「压缩后把继续点放回模型眼前」。三格各写一次，读到的次序由 10 格的固定次序给出，与谁先写无关。

回注条不是对话：三段都进 `agent._inject`、不进 `agent.history`（A 段）。三处各是 `_inject` 固定次序里的一格（`tasks` ∥ `plan` ∥ `work-state`），写进那一格即覆盖旧条——摘旧版本是按格覆盖，不是字符串前缀扫描（§1「注入的三段：按存活期分」），`_inject` 里不堆历史版本。

**不落槽**：回注块只随机读线走，不进 `compactCheckpoint`（那里只有 `{ compactionSummary, turnsCovered }`，§6）。重启后摘要还在、块不在——块的内容由批档与台账现读得出，下一次压缩重新生成即可；落一份副本就是给同一批事实开第二个事实源，而它与盘上的批档、台账必然分叉。这一处不要紧：块缺席不等于工作消失，批档与台账都在盘上，下一次压缩会重新生成同一块。摘要不携带指针（上文「摘要不承担这条」），块的来源是机制回注，不在摘要正文里。

**块的形状**（`WORK_STATE_REINJECT_PREFIX` 起头，`user` 角色）：

```text
[System reminder: work in flight at the moment of compaction:
· batch <项目根相对路径> — §1 已定决定：<文档顺序头两条，各 ≤ WORK_STATE_LINE_CHARS>
· ledger #<id> [<state>] <title> — batch <项目根相对路径 ∥ 无批档>
Continue from where you left off; read the batch record before acting on these.]
```

**取法**：`§1` 正文里的已定决定按**文档顺序**取头两条（`RULINGS_SHOWN` = 2，`slice(0, RULINGS_SHOWN)`）——不取后两条、不挑短、不按新近度排。顺序钉死，块的内容才能从档上算出来：读的人不必猜这一块选走了哪两条。超出部分由「（另 N 条读档）」报出条数。

**有界**：整块 ≤ `WORK_STATE_MAX_CHARS`；**条目行**（台账行，与无批档的批档行）≤ `WORK_STATE_LINE_CHARS`。批档行的两条已定决定各受 `WORK_STATE_LINE_CHARS` 约束，而整行（路径 + 两条决定）不受它管——那一行的长度由整块上限承担。越限的收紧次序 = 已定决定摘要 → 台账行标题 → 只留批档与台账号；三档都收紧完仍越界，才从尾部整条丢。

省略分两种单位，各按自己的单位报：

- **条目级省略**——已定决定超过两条（`（另 N 条读档）`）、决定整段让位（`N 条已省略，读档`）、整条条目被丢（`· … 另省略 N 条`）：三处都写出条数。
- **字符级截断**——台账行标题截短、第三档把标题整条让位、过长的路径：只留 `…`，不报条数。截的是字符预算，不是条目数——报字符数对读的人没有用处，而 `…` 已经让「被砍过」与「本来就没有」可分辨；第三档让位的是一个字段，条数恒为 1，写出来只是噪声。

两种单位都带标记，理由与 §1.2 同一条：截断必须带标记，否则读的人分不清「就这些」与「被砍过」。

两个数都是构造取舍，不是观测来的分支：块每次压缩注入一次，而摘要自身的硬目标约 1K token（§6），回注块占掉它的量就等于用指针换摘要正文。`WORK_STATE_MAX_CHARS` = 2000 字符 ≈ 500 render token，压在那个目标的一半以下。

**降级**：读台账这一面失败 ⇒ `workStateBlock` 返回 `null` ⇒ **整块不出现**（不是少一行、不是少一段），压缩照常完成。

失败留一行痕：`workStateBlock` 走核日志单一通道 `logEvent`（`thincoder-core/log.mjs`）记一条 `ev = "compaction:work-state-skip"`，`reason` 取三环之一——`no-project-root` ∥ `ledger-open-failed` ∥ `sqlite-import-failed`。

这一行是「块不出现」的可分辨面：块只在降级时缺席，而人读到的只是缺席，说不出是哪一环。`logEvent` 是 fire-and-forget、写失败静默降级（该档头注「fire-and-forget：logEvent 失败静默降级（NF-L1）——主流程零影响」），因此这一行不给压缩面加失败路径。

「读失败」只有三个抛出点，逐项列出。三环都是需求 §4 要的降级面（「读失败时压缩照常完成，且该块不出现」），不是为还没见过的输入先立的分支；每项都带一条可复现路径：

- 推不出项目根（`resolveLedgerRoot(cwd, boundary)` 返回 `null`，`thincoder-core/ledger-db.mjs`）。复现：在没有任何 `PROJECT-MANIFEST.json` 的目录里开会话、压一次——上溯到界返回 `null`，这是常态场景，不是病态输入。manifest 读不到并进这一环，不单列：没有 manifest 就没有项目根（`owningProject` 认根靠 `if (existsSync(join(dir, MANIFEST_REL))) return dir`，界上 `if (dir === edge) return null`），它是同一个谓词的另一面。
- `openLedger` 抛错（库档在盘、但读不开）。复现：把用户数据目录里本项目的台账库档改写成非 SQLite 内容（几个随机字节），下一次压缩即落到「台账库打开失败」这一支。
- `node:sqlite` 动态 import 失败。复现：换到不提供 `node:sqlite` 的运行时跑同一次压缩，动态 `import` 即抛。这一环与本机能力有关、与会话内容无关。

**批档面读不到不作降级**：批档面按零本批档处理——块照出、只少批档行。整块消失只由读台账这一面触发：台账行是块的核心事实，批档面只是路径清单。

两处读失败的既有口径都是刻意不停机：

- `batchDirs`（`thincoder-core/doc-check/existence.mjs`）读不到声明面就 `} catch { /* 读不到声明面 ⇒ 走约定目录：判据不因声明面坏掉而停机 */ }` 之后 `return [join(root, "docs", "batches")]`。
- `collectMarkdownFiles`（`thincoder-core/agent-tools/batch-lifecycle.mjs`）对读不到的目录 `catch { return out }` 吞成空集。

需求 §4 的「读失败」同指台账这一面：那一句后面紧跟「台账库不存在按空账处理，不算读失败」。

**库不存在不在此列**：读面 `openLedger` 对不存在的库档返回 `null`，`ledgerQuery` 随之返回 `[]`（`thincoder-core/ledger-cmd.mjs` 的「库不在 = 空账」）——那是空账，不是失败。块照出，只少台账行。

理由：压缩是内存里的救火动作，读一个可选的事实源失败不该变成「会话压不动」。降级不回退到猜——不知道在飞什么就不写，不写一条「无在飞任务」的假话。

**零条**：三个降级环全部可读、而在飞批档与未结台账行都是零条时，块**照出**，正文只有首行与尾行（`Continue from where you left off…`），条目区为空。

零条为何照出：`null` 已经被「读失败」占用，零条若也返回 `null`，读的人与读验收的人都分不出「读了、没有」与「没读到」。而「不出现无在飞任务的断言」这两条读法都满足——块出现时它只是没列条目，没有一句断言在飞任务为零。

`WORK_STATE_MAX_CHARS` 与 `WORK_STATE_LINE_CHARS` 的出处三问：

- `WORK_STATE_MAX_CHARS` = 2000 · `none found:` 查过 `thincoder-core/token-window.mjs`（`SUMMARY_TOKEN_ESTIMATE` = 1000 是摘要篇幅目标、`COMPACTION_SUMMARY_TOKEN_ESTIMATE` = 压缩摘要的预留额（= 摘要目标）、`PRUNE_MIN_TOKENS` = 200 是 prune 逐条门槛——三个都不是「一条附加注入的整块上限」）∥ `docs/core/design/TOOL-OUTPUT-LIMITS.md`（只有工具结果单条面）。它是独立含义的阈值，故另立。
- `WORK_STATE_LINE_CHARS` = 240 · `none found:` 同上两处，另查 `turn-task-state.mjs` 的 `SUMMARY_CAP` ∥ `COMMAND_CAP`（摘要面的单行折叠上限）——那两个量的是任务状态里的命令与结果摘要，不是回注块的条目行。一行 240 字符 ≈ 60 token，装得下「路径 + 已定决定首句」，装不下整段。

**读面与单源**（都是既有面，不另立）：

| 环节 | 单源 |
|---|---|
| 批档目录 | `batchDirs(root)`（`thincoder-core/doc-check/existence.mjs`）——manifest 的 `docRoot.batches` 一处解析 |
| 批档枚举 | `collectMarkdownFiles(dir)`（`thincoder-core/agent-tools/batch-lifecycle.mjs`）+ `readBatchStatusLine(src) === "open"`（`thincoder-core/agent-tools/batch-skeleton.mjs`——`thincoder-core/ledger-consistency.mjs` 从该档取同一个函数，两处各推一次必然漂移）；**动态 import**（理由见下「两个面为什么必须动态 import」） |
| §1 正文切片 | 自 `## §1` 起、到下一个 `## §` 止；取以 `- **已定决定**` 起头的行，取到 `·` 之前 |
| 在途台账行 | `ledgerQuery({ cwd, boundary })` 再按 `PENDING_STATUSES` 过滤（`thincoder-core/ledger-cmd.mjs` ∥ `thincoder-core/ledger-db.mjs`）——四态 = 待讨论 ∥ 待设计 ∥ 在途 ∥ 待核销；`ledgerQuery` 的 `status` 接受单值或状态集合（集合走 `status IN (...)`），四态取全集后再筛，与 `sameFaceScan`（`thincoder-core/ledger-write-ops.mjs`）同一手法；**动态 import**（`ledger-db.mjs` 静态引 `node:sqlite`，W8 契约②） |
| 行挂哪本批档 | 行自己的 `task_book` 列（项目根相对路径，与 `reanchorOnClose` 的入参同形） |

两个面为什么必须动态 import：

- **台账链**：`ledger-db.mjs` 静态引 `node:sqlite`（W8 契约②要求动态引）。
- **批档链**：`batch-lifecycle.mjs` 静态引 `design-slots.mjs`，那一路经 `advisor-async.mjs` 兜回本档——那一档有 `import { pushReal } from "../context.mjs"`。而本档被 `context.mjs` 静态引，于是「`context.mjs` → `compaction-work-state.mjs` → `batch-lifecycle.mjs` → … → `advisor-async.mjs` → `context.mjs`」成环；环上有顶层 `await import`（`thincoder-core/advisor/loop.mjs` 的 `const { readTool, globTool, grepTool, lsTool } = await import("../tools/index.mjs")`），静态引进来即死锁。实测记在 `thincoder-core/compaction-work-state.mjs` 的 `loadBatchFace` 头注：`import("thincoder-core/context.mjs")` 永不落定，改成动态 import 后 1 ms 内加载完成。

`readBatchStatusLine`（`batch-skeleton.mjs`）与 `batchDirs`（`doc-check/existence.mjs`）两个轻面静态引——它们不在那条环上。

**不用 `findInFlightBatch`**（`batch-lifecycle.mjs`）：它在 0 个或 ≥2 个在飞批档时抛，而多本在飞批档并存是合法的（2026-10-27 用户裁定）。回注面要的是「全部列出来」，那里要的是「唯一目标」——两个问题，不是一个函数少传一个参数。

**契约**：

- `WORK_STATE_REINJECT_PREFIX`（`thincoder-core/compaction-work-state.mjs`）——回注块的前缀常量，生成块用；摘旧版本由 `agent._inject` 固定次序上的那一格接手，不再按前缀过滤。
- `workStateBlock({ cwd, boundary, hintPaths })` → `Promise<string | null>`：成功给整块文本，降级给 `null`；**不抛**（抛就是把可选事实源的失败升级成压缩失败）。单仓下沿既有 `resolveLedgerRoot(cwd, boundary)` 取根；多项目父工作区容器（`discoverProjects(cwd)` 判 `workspace` 且 `matched === "manifest"`）下，允许在 `boundary` 内部按 `hintPaths`（由 `collectWorkStateHintPaths(agent, flat)` 从 `_graphFullReadFiles` 与历史工具参数采集）定位活跃子仓项目根（或在容器仅含唯一带 manifest 子仓时取该子仓），并在输出条目路径前附子仓相对前缀；项目内层子目录（非 `workspace` 容器）仍严格止步于 `boundary` 返回 `null`。
- `reinjectAfterCompaction(agent, workState)`（`thincoder-core/context.mjs`，档内不导出）——压缩后三段回注的唯一落点，唯一调用点 = 同档 `applyCompression`（切完元素、写好 `compaction-summary` 格之后调它一次）；三段都写进 `agent._inject`、不落机读线；顺序即上文「任务表 → plan 提醒 → 工作状态块」。它不读盘：`workState` 是调用方给的同一个值，与 `applyCompression` 的那个参数同源。它抛了只记一行 `logEvent`（`compaction:reinject-skip`），不升级成压缩失败——与 `pushSessionHeadBlock` 同一条纪律，理由见下「切完线之后不再抛」。`tasks` 按 `Array.isArray(agent.tasks) ? agent.tasks : []` 读（与 `turn-projection.mjs` 的 `buildTurnRecord` 同形）：缺字段的 agent 就是没有任务表，列表的空值是 `[]`，不是「读失败」。
- `applyCompression(agent, headEnd, tailStart, compactionSummary, workState, outline)`——`workState: string | null` 与 `outline: string` **都必填、无默认**：`workState` 非字符串且非 `null` 即抛，`outline` 非字符串即抛，两者都点名各自的参数名。默认值等于替调用方决定「这一格要不要指针」，与「压缩面一处拼装」相反。
  它是导出面，`workState` 这条契约就住在这个函数上（`compressFallback` 的入参由它的调用方备好，见下表）：不导出就只剩经 `compressFallback` 间接触达一条路，而那条路上 `workState` 已经不是它自己的参数。
  **切完线之后不再抛**：`agent.history = cutTurns(...)` 之后的每一步（三段回注 ∥ 会话头块 ∥ 检查点 ∥ 基线重定）都不许把错交给调用方。理由不是「错误不该冒出来」，而是调用方拿到的那个错会被读成「摘要失败」：`compressIfNeeded` 第 ⑥ 步随即走 `compressFallback`，在**已经切短的线**上再切一次，并把刚写好的摘要换成降级文本（实测形态 = 第二次切时 `_usageAt` 还停在切前的线上 ⇒ `flatIndexOf: invalid msg …`）。两处注入写入因此各包一层 `try/catch` 并各落一行 `logEvent`（`compaction:reinject-skip` ∥ `session-head:write-skip`）；检查点与基线重定排在它们之后，无条件执行。
- `compressFallback(agent, workState, outline)`——同一条契约，`workState` 与 `outline` 都必填无默认。它在 `thincoder-server/src/agent/chat-compact.mjs` 只有转口、零调用点（装载期 `assertCoreFace(mod, ["compressIfNeeded", "compressFallback"], "context")` 校验加 face 绑定）；唯一调用点是 `context.mjs` 的 `if (compressFallback(agent, workState, outline)) return true`，在核内，`workState` 与 `outline` 都是 `compressIfNeeded` 自己算好的那两个值。`compressIfNeeded` 的 server 调用点（`core.compressIfNeeded(compactPad, threshold, …)`）签名不变——`workState` 是它在核内自己算的。

`workState` 谁算、用哪两个坐标（与 §2.3 那张消费点表同形）：

| 消费点 | 谁算 `workState` | `cwd` | `boundary` |
|---|---|---|---|
| `applyCompression` 的摘要支（`compressIfNeeded` 第 ⑤ 步） | 第 ⑤ 步可达性门通过之后、摘要请求之前 await 一次 `workStateBlock` | `agent.cwd` | `agent.cwd` |
| `compressFallback` 的核内调用点（`compressIfNeeded` 第 ⑥ 步） | 复用第 ⑤ 步算出的同一个值，不重读 | 同上 | 同上 |

`cwd` = 推导项目根的起点，`boundary` = 会话锚（上溯上界）——两枚同值只因为默认场景下起点就是会话锚；多根工作区里 `boundary` 把推导封在会话锚内（与 `ledger-tools.mjs` 的 `anchorOf` 同一口径）。`workStateBlock` 内部先 `resolveLedgerRoot(cwd, boundary).root` 取项目根，再拿根去 `ledgerQuery` 与 `batchDirs`。

计算点绑在可达性门之后：没压缩的回合零 I/O，一次压缩只读一次盘、开一次库；第 ⑥ 步转 `compressFallback` 时复用第 ⑤ 步那个值。

`outline` 与 `workState` 同表同点：`compressIfNeeded` 第 ⑤ 步在算 `workState` 的同一处 await 一次 `sessionOutlineOf(agent)`，第 ⑥ 步转 `compressFallback` 复用同一个值。`applyCompression` 收到它只用来重写会话头块，体内不重算。

块只在会话锚就是项目根时出得来：`owningProject` 起点即停（`if (dir === edge) return null`），锚落在项目内层子目录时推不出项目根，块不出现。这是与台账工具面同一条既有约束（台账面的 `boundary` 也取会话锚），块缺席不是新缺口。

**本节的函数与常量三问**：

- `compaction-work-state.mjs` · `existing:` 回注块的家就是这一档（`workStateBlock` ∥ `WORK_STATE_*` 三个常量住在这里，`thincoder-core/context.mjs` 静态引它）；块文本只在这一档生成，摘旧由 `agent._inject` 的格位覆盖接手，因此不新立模块、不搬家。放别处不成面：`thincoder-core/context-echo.mjs` 只收回声归并、零 I/O；`thincoder-core/context.mjs` 是压缩面本体，读盘 ∥ 开库 ∥ 收窄混进去会把动态 import 的注意义务漏给每个 import 它的面。
- `WORK_STATE_REINJECT_PREFIX` · `existing:` `thincoder-core/compaction-work-state.mjs` 已导出这个前缀常量，沿用、角色收成「生成块用」——摘旧版本交给 `agent._inject` 固定次序上的那一格；线上已无按前缀扫旧版本的读取，任务表那段同样写格（§1「连带面」）；不新立常量、不改名。
- `workStateBlock` · `none found:` 查过 `thincoder-core/agent-tools/batch-lifecycle.mjs`（`findInFlightBatch(cwd, bases)` 只回答「唯一在飞批档」，多本在飞即抛）∥ `thincoder-core/agent-tools/batch-ledger-link.mjs`（`resolveBatchLedgerLink` 只回答「某本批档还有没有未结行」，是本档要问的反向）∥ `thincoder-core/ledger-cmd.mjs`（`ledgerQuery` 只出行，不与批档关联）。「在飞批档 + 未结台账行 → 一段文本」没有现成面。
- `reinjectAfterCompaction` · `existing:` 住 `thincoder-core/context.mjs`、档内不导出：三段各写 A 段自己那一格（`tasks` ∥ `plan` ∥ `work-state`），顺序写死，`workState` 由调用方给、它不读盘；唯一调用点 = 同档 `applyCompression`。不复用 `pushReal` ∥ `pushRecord`（`thincoder-core/context-push.mjs`）：那两个写真实消息与轮记录，回注条是机制产物、进 `agent._inject`、不进 `_fullHistory`。

`postCompactionTotal` 的 `COMPACTION_SUMMARY_TOKEN_ESTIMATE` 不含回注块——与任务表回注的既有残余同向（`context.mjs` 头注「同向低估…不会把本该压的格拦下」）：块有上限，低估有界，守卫面仍抛三实数。

**需求落点**：本节承载需求 §4「摘要与双线」与 §10「验收」的这几条，一条落本节的一个小节。

- 需求 §4「摘要与双线」的「压缩摘要的文本：成功路径只有摘要正文本身，不带任何固定前缀——前面再叠一段说明只是多花 token。降级路径（摘要没写出来、内容真丢了）仍有一段固定文本，要求重核任何依赖的状态。两条互不借用。」→ 本节「压缩摘要的文本 = 摘要正文本身」与「成功路径与降级路径的分界」。
- 需求同节「压缩后的第一个动作不是重锚：压缩点之后的对话本体就是这段历史的记录——保留窗每轮裁掉保留轮数之外的旧工具过程，裁完剩下的对话即是记录——不做全量重读；只有不在对话里的那一类（盘上的档、别的会话或子代理的写入，以及被裁掉的旧工具过程）在依赖它时才读。」→ 本节「压缩后的第一动作不是重锚」，落到两个提示词面。
- 需求 §10「验收」的「压缩成功后不再要求重核对话内已有的状态，只有降级路径（摘要没写出来）仍要求重核；成功路径的压缩摘要只有摘要正文本身，不含任何固定前缀文本。」→ 本节「压缩摘要的文本 = 摘要正文本身」，以及本档 §10 的那条验证行。
- 需求 §4「摘要与双线」的「压缩后模型能看到机制回注的在飞工作状态块：在途批档的路径与其既定边界（`§1` 已定决定摘录）、台账未结项及其编号。块只给路径与继续点；未决项的正文留在批档里，按路径读。该块由机制生成，不落机读线（§5），不以摘要作者是否记得为准。读失败时压缩照常完成，且该块不出现；台账库不存在按空账处理，不算读失败，也不得回注「无在飞任务」的断言。」→ 本节「注在哪里」「块的形状」「降级」。
- 需求同节「摘要保留当前任务、设计决策、文件、未决点和约束，区分已完成与进行中」→ `SUMMARIZE_PROMPT` 的既有各条（§6）；指针那一半由本节这条机制载体承担。
- 需求 §10「验收」的「压缩后回注块出现、二次压缩只留一份、台账读失败时压缩照常且该块不出现、台账库不存在时按空账处理并照出块」→ 本节「块的形状」「降级」「零条」的读数。

### 6.2 累积摘要

第二次及以后的压缩把上一次摘要全文并入摘要请求的输入，产出一份合并摘要；它代表截至本次压缩点被压掉的全部历史，不只是上一次压缩之后的区间（需求 §4「摘要累积」）。载荷 = `agent._compactCheckpoint.compactionSummary`——压缩摘要住那里，与 `agent._inject` 的 `compaction-summary` 格由同一次 `applyCompression` 写成（§1「压缩摘要的位置」）。

**位置**：摘要请求的消息序 = `system` → 上一次摘要 → 被摘要的中段消息 → 摘要指令。上一次摘要排在 `system` 之后、中段第一条之前；需求定死，本设计不改判。

**为什么单独一条消息，而不是并进中段第一条**（§1 留给设计的开放点）：

- 中段按引用原样携带：依据 `thincoder-core/compress-form.mjs`「中段消息按引用原样携带（不拷贝 / 不截断）」。并进第一条就要改写那一条的内容，中段于是不再逐字等于回合请求里的那几条。
- 中段第一条可能是 `tool` 结果，也可能是带 `tool_calls` 的 `assistant`。往 `tool` 结果里接用户文本会破坏配对；往 `assistant` 里接，则把「这一份是上一次摘要」和一条被引用的历史混成同一条消息。
- 缓存前缀上两条路不同：独立一条时压缩请求 = `[system, 上一次摘要, 中段…, 指令]`；并入中段第一条时 `system` 之后第一条就是被改写的那一条，与回合请求当场分叉。命中段按「缓存影响」界定，故选逐字不动中段的那一条。
- 角色 `user`：与装配面同一身份（§1「压缩摘要的位置」：压缩摘要是 `role: "user"`），摘要作者读到的第一段因此与它在回合请求里见到的同形。相邻 `user` 由 `thincoder-core/provider/anthropic.mjs` 的 R10 与 `thincoder-core/provider/google.mjs` 的同 role 合并接手，摘要请求走同一条发送面，不另立守护。

**缓存影响**：位置定死之后，压缩请求的缓存前缀顺带接回回合请求的前缀——`system` 段与 tools 声明之外，上一次摘要也进命中段。边界由三条事实给出。

**命中段边界**：改动前，第二次及以后的压缩请求 = `[system, 中段…, 指令]`，回合请求 = `[system, 上一次摘要, 对话…]`——依据 `thincoder-core/context-push.mjs`「压缩摘要：会话历史流的头部（`system` 与累积段之后、对话第一条消息之前）」，两者从 `system` 之后第一条就不同，命中段只有 `system` 段。

改动后（`_retained` 为空）：压缩请求 = `[system, 上一次摘要, 中段…, 指令]`、回合请求 = `[system, 上一次摘要, 对话…]`，前缀一致到 `tailStart`。

一处例外先断：中段里若含第一条真实用户消息，命中段在它之前停——那一条在回合请求里贴了会话头块（依据 `thincoder-core/context-push.mjs`「const headAt = line.findIndex(isSessionHeadAnchor)」，贴法见同处 `i === headAt ? agent?._sessionHead : ""`），压缩请求按 `flat` 原样带、不带这一块。

中段消息上的 `transient: true` 不阻碍对齐：发送前剥掉本地字段——依据 `thincoder-core/provider/core.mjs`「local-only message fields (ts/transient) never reach the wire」。

**`_retained` 非空时退化**：`retain` 的唯一调用点是 `thincoder-core/agent-tools/skill.mjs`「retain(ctx.agent, args.name,」（加载 skill 时）。

装配时它排在 `system` 之后、上一次摘要之前——依据 `thincoder-core/context-push.mjs`「for (const entry of Array.isArray(agent?._retained) ? agent._retained : []) {」。压缩请求不带它 ⇒ 加载过 skill 的会话命中段退回 `system` 段。

**`reasoning_effort` 同值前提**：压缩调用带 `thinking: null`——依据 `thincoder-core/context.mjs`「const summary = await chat({ ...agent.provider, thinking: null }, {」；回合侧开着思考时两边这一项异值。按 `thincoder-core/compress-form.mjs` 的注释「effort 异值 ⇒ 首现 0%（自建项复跑命中为例外）」，那时长前缀可能白费。行为不在本设计内改动，写成已声明的上界。

这三条不改变位置的选择：位置由需求定死，缓存命中是它的顺带结果。

**不带说明前缀**：这一格里放的就是摘要正文本身（§6.1「压缩摘要的文本 = 摘要正文本身」），摘要请求里也不补「以下是上一份摘要」。`SUMMARIZE_PROMPT` 已要求摘要写成第一人称交班笔记，摘要作者读到的第一段就是自己上一份笔记；再加一段框是把同一句说第二遍，还多一个要维护的常量。

**降级文本照给、不分支**：上一次压缩走的是丢弃降级时，`compactionSummary` 里是 `FALLBACK_COMPACTION_SUMMARY`（§6.1）。它照样进摘要请求——那句说的是「被压掉的那段没有摘要」，是这段历史的真话；在累积里把它丢掉，那一整段就既无原文也无交代。不按「哪种文本算摘要」另立判据。

**覆盖是无条件的**：`applyCompression` 不分支地写检查点，`compressFallback` 调它时传的就是降级文本。

- 检查点写点：依据 `thincoder-core/context.mjs`「agent._compactCheckpoint = { compactionSummary, turnsCovered }」。
- 降级调点：依据 `thincoder-core/context.mjs`「applyCompression(agent, split.headEnd, split.tailStart, FALLBACK_COMPACTION_SUMMARY, workState, outline)」。
- 合起来：一次丢弃降级把上一份成功摘要覆盖成那句降级文本。

**为什么不分支**：分支的做法是降级时不写检查点、保住上一份成功摘要。那样检查点说的就不是实况——旧摘要只代表它自己覆盖的那一段，降级丢掉的那一段没有摘要，读的人（下一次压缩的作者、装回的面）会把旧摘要当成「至今全部已摘要」。报实况比留一份读起来更完整、实际已经错的摘要更值。另一形是再存一个「上一份成功摘要」字段：那是给压缩摘要立第二事实源，而装配与装回都只读 `compactionSummary` 一处，没有读者要它。

**代价**：上一份成功摘要的正文随覆盖消失，只在第一次压缩之前出现过的那批事实，从此在线上与检查点里都没有载体。下一次压缩读到的是降级文本，折不出那批事实——需求 §10「能回答只在第一次压缩前出现过的事实」在这一路失效。这是丢弃降级本来就先说过的损失（§6.1 的 `Re-verify any state you need with tools` 那句），覆盖只是不再假装它没发生。

**一次只出一份**：合并成一份，不并列出「旧摘要 + 新摘要」两段。这是需求 §10「产出的合并摘要仍只有一份，且能回答只在第一次压缩前出现过的事实」的落点：上一次摘要已在输入里，作者只需把旧笔记里的事实折进新笔记。第二次及以后的压缩不带上一次摘要、或输出多份并列，都是不满足。

**合并义务进 `SUMMARIZE_PROMPT`**：上一段那两件事（把旧笔记的事实折进新笔记、输出只有一份）都要落进提示词，不是只写在设计档里——设计档写构造与判据，模型读到的是 `thincoder-core/context.mjs` 的 `SUMMARIZE_PROMPT`。提示词因此补一条要求：上一次摘要已经作为输入给出，把它的内容折进这一份新笔记，产出一份合并摘要；其中的事实一条不省，输出不并列两份。

**与既有第 4 条的关系**：提示词第 4 条管的是对话里更早的**请求**——已完成的可压成一行：

```text
- The user's most recent request defines the current task — anchor on it. Earlier requests are likely already completed and only need the one-line recap; do NOT preserve them at full fidelity
```

上一次摘要不是一条旧请求，它是被压掉那段历史的唯一代表。按第 4 条把它整体降成一句 recap，第一次压缩之前才有的事实就没人记得了。

新增那条因此与第 4 条并立，并对它划界：旧请求可以压成一行，旧笔记里的活事实必须折进新笔记。「已完成压一行」仍适用，判断看事实是否还活着，不看它来自哪一段。

**输出长度目标不随累积次数增长**：仍是同一个 ~1K token 硬目标（§6），`SUMMARY_TOKEN_ESTIMATE` ∥ `COMPACTION_SUMMARY_TOKEN_ESTIMATE` 取值不变。上一次摘要只增加**摘要调用这一次**的输入，不进压缩链的任何预算算式——`fixed` ∥ `tailBudgetTokens` ∥ `post` 的项与系数一行不动（需求 §4「压缩链的预算算式不因上一次摘要进入摘要输入而新增扣减项」）。它本身受同一目标约束，这一项的输入增量因此有界。

**SUMMARIZE_PROMPT 的约束条**：既有各条之外补一条，落点是需求 §4「约束指用户明说的禁止范围、允许范围、优先顺序与暂缓项：按原话保留，不并入设计决策，也不并入未决点」。要求的语义四条：

- 用户明说的**禁止范围**、**允许范围**、**优先顺序**、**暂缓项**，四类都留。
- 按用户的原话保留（引原句），不改写成设计决策，也不折进未决项。
- 与既有「preserve design decisions」那条并列成各自的一条，不并进去。
- 进超预算时的「不许砍」名单（§6 那句收紧次序），与设计锚点、未决项同级。

理由：需求 §10 的验收是「压缩后该语句仍可辨识，未被改写成设计决策或未决点」；收紧次序若允许先砍它，同一条验收就自相矛盾。

**接口契约**：`buildCompressMessages(history, tailStart, systemPrompt, instruction, previousSummary, providerName, spec, thinkingMode, toolsDeclared, prefixExtras)`（`thincoder-core/compress-form.mjs`）。

- `previousSummary: string | null`，必填、无默认；`null` = 首次压缩，不插这一条；非字符串且非 `null` 即抛并点名该参数。默认值等于替调用方决定「这是第几次压缩」，而那正是调用点该写下来的东西。
- `providerName` 与 `spec` 描述本次请求实际使用的 provider；`thinkingMode` 与 `toolsDeclared` 是必填布尔。后两者缺参或非布尔都在入口点名抛错，不由构造器猜请求模式或工具声明面。
- 压缩调用点按 `{ ...agent.provider, thinking: null }` 与实际 `extras.tools` 计算本次请求判据；蒸馏调用点按 `{ ...provider, thinking: null }` 与自己的 `extras.tools` 计算。回声隔离规则见 `docs/core/design/AGENT-LOOP.md` §5.5.5「隔离规则」。
- `previousSummary` 与可选第 10 参 `prefixExtras = { sessionHead?, retained?, turnBlock? }` 在两个调用点都与回合前缀对齐：压缩传 `agent._compactCheckpoint?.compactionSummary ?? null`（用于摘要累积），蒸馏传当前生效的 `compaction-summary` 格（`_inject` 格优先，回退 `_compactCheckpoint.compactionSummary`，未压缩会话为 `null`）；两处同传 `{ sessionHead: agent._sessionHead, retained: agent._retained, turnBlock: turnBlockOf(agent) }`。构造器按与 `assembleRequestMessages` 相同的 `system → C(_retained) → compaction-summary → middle(首条真实 user 副本贴 sessionHead；仅当完整 history 末条 user 落于 0..tailStart-1 内时再于其副本贴 turnBlock)` 序输出，确保二次压缩与收尾蒸馏均不击穿 KV Prefix Cache（摘要本身不在蒸馏里做二次累积）。
- 插入点：`system` 与可选 C 段之后、`messages.push(...middle)` 之前；`role: "user"`，`content` = 原文。
- `system` 取该 agent 在 run 起点装配的那一份：`SCENARIO_SLOT_FILES`（`thincoder-core/prompt-overlays.mjs`）里 engineering ∥ normal ∥ eng-coder ∥ eng-designer ∥ explore ∥ coder ∥ plan ∥ tester ∥ consult 各一组槽位，文本各不相同。本设计不按角色分支：压缩请求与蒸馏请求都传各自 run 起点的那一份。

**需求落点**：本节承载需求 §4「摘要累积」（累积、位置、只出一份）、同节「累积不改变这个长度目标」、同节「约束指用户明说的禁止范围…」，以及需求 §10 的「产出的合并摘要仍只有一份，且能回答只在第一次压缩前出现过的事实」与「摘要含用户明说的约束」。

## 7. context 工具

准入 = depth-0。装配面是 `thincoder-core/agent/family-tools.mjs` 的 `depthOnly` 段（`const depthOnly = depth === 0 ? [...]`），其中同时挂着 `readHistoryTool` 与 `contextTool`；depth>0 的各角色段不挂这个工具（`agent-tools/context.mjs` 头注「**depth>0 不给**」）。

判据按装配段算，不逐角色算：这三个动作的准入由装配段一处决定，各角色段不会各自再判一次。

为什么不给：需求 §6 给的理由是没有全史回查面，而三个动作里只有 `compact` 借着这个面成立——它的回执要给模型一条取回的路（槽文件路径或 cwd 发现面），没有那个面就给不出可取回的位置。

`prune` 与 `stats` 不借此成立：`prune` 的回执只报释放量与跳过项、并请模型需要时重跑工具（§7.2），`stats` 只报六项读数（§7.1），两者都不指向任何回查位置，没有这个面也照旧给得出。三个动作同挂 `contextTool`、准入按装配段一处决定，`compact` 撑起的准入因此对另两个一并生效。

阈值兜底不受准入影响：自动压缩跑在 `runCompactionCheck`（`agent/run-stages.mjs`）的安全点上，不经过工具面——没有 `context` 工具的子代理照旧按阈值被压，只是不能主动触发。

### 7.1 stats

从同一 `contextUsage` ∥ `policyBudget` ∥ `contextReading` 取数，六项读数各自具名，不混用分母。首行的百分比分母 = `limit`（§2.5），与状态行同一个数。

六项 = 总量（首行 `Context ≈`）· 窗口与压缩线 · 请求预算（`policyBudget` 的 window ∥ max_tokens ∥ 两个来源名）· 分段（`Segments ≈` 行的 system ∥ tools ∥ history）· 缓存（`Cache:` 行的命中 ∥ 未命中 ∥ 响应数，取 `agent._cacheHitTokens` ∥ `_cacheMissTokens` ∥ `_usageTurns`）· 状态行读数。

`Segments ≈` 的 history 是未乘校准比的裸估算；「状态行读数」那一项报的是整条请求的量（实测优先，§2.5）。两个量名字分开——不要把两者当同一个数。括号内的口径词按 `basis` 取值，单源 = §2.5，本档不复述第二套措辞。

### 7.2 prune

`collectStaleToolOutputs(history, provider, protectFrom, fixedOverhead, ratio)`（`thincoder-core/token-window.mjs`）选择保护尾外、且估算达到 `PRUNE_MIN_TOKENS`（200 token）的 tool 消息。三个实参的来处见 §2.3。

保护尾与压缩面是同一个尾：它按 `splitHistory` 取回的 `tailStart` 判「尾内」，第四参 `protectFrom` 由调用方把保留窗起点换算成拍平下标后给出（§1.2、§2.3）。起点取得出来的会话里，保留窗内那几轮的工具输出因此永远不在合格集里；起点取不出来时不在其列，例外见本节的残留场景。

保留窗起点取得出来时，合格集已空：机读线上的 `tool` 消息只剩保留窗那几轮，而它们全在保护尾内。

残留的场景按**因**写，不按某一个槽的形状写：起点取不到时 `retentionWindowStart` 返回 `null`，尾只按 `keepTailSize` 与 `tailBudgetTokens` 收，早于尾的工具结果才可能进合格集。

取不到起点有三类状态：外层轮元素还不足窗宽个（新会话头几轮即如此）∥ 线来自更早的槽（既无嵌套也无 `turn`，整条装成一个轮元素，没有轮可数；`contextHistory` 空、由 `history` 播种的那一路同样如此，`SESSION.md` §2 恢复顺序的回退项）∥ 窗内那几轮已被摘要覆盖、轮元素整条移出了外层。

原位替换 content 为 stub，不改 `tool_call_id`、不改轮元素与外层位置，也不动全史。

prune 后基线按 §3.1 重定（不归零）；回执给出释放量与跳过项，并请模型需要时重跑工具。不指向任何回查位置——被 prune 的都是保留窗之外的工具结果，槽里只剩它们的 slim 前段（射程见 `SESSION.md` §5）；内存里的全史随进程走，重启之后没有第二条通道。

### 7.3 compact

工具只写 _pendingCompact={focus,at}。下一安全点消费并清槽，以 force+focus 调 compressIfNeeded。

focus 自动附当前 task/goal。成功不另落重复压缩摘要；no-op 与失败有可见回执。

回执包含槽文件 read_history path 或 cwd 发现面。

## 8. 探索蒸馏

summarizeRunExplorations 在 run 最终返回前处理本轮探索突发，把配对结果替换为 Exploration summary。

蒸馏请求切在最后一个纯探索块末尾，所以探索之后的 edit、batch、ledger 与收口回复不进入摘要请求。摘要因此只许记录已见探索证据，不许把读到的旧批次或台账状态写成当前状态。落回机读线的注记带历史证据边界；切点之后实际发生的工具名附在注记末尾，那些消息本身保持原位并覆盖摘要。

失败保留原机读线并跳过；全史不动。与自动压缩相互独立。

## 9. 呈现

onCompressStart/onCompress/onCompressFail 是核回调。TUI 面板、VSC 状态行和 Desktop 行组只呈现生命周期，不显示摘要正文。

需求的五态各由一个回调产生，端侧不另造事件：

| 态 | 由什么产生 |
|---|---|
| 开始 | `onCompressStart({ messages })`——摘要请求发出前触发（`context.mjs` 的 `callbacks?.onCompressStart?.({ messages: middle.length })`） |
| 进行中 | 核不发第二个事件：宿主在开始态上按流逝时间渲染（CLI `ensureCompressPanel` 的 elapsed 计时），不新开通道 |
| 成功 | `onCompress(info)` 且 `info.mode !== "fallback"` |
| 降级 | `onCompress(info)` 且 `info.mode === "fallback"`——摘要失败当次即走 `compressFallback`（§5.1 第 ⑥ 步），回执用同一回调、同一载荷位；载荷带 `discardedMessages` ∥ `discardedTurns` ∥ `tailMessages`（§5.1） |
| 失败 | `onCompressFail(error)`，单次失败即发 |

失败与降级不是同一件事：失败态每失败一次发一次（`onCompressFail`）；降级态在丢弃真的发生时发。摘要失败一次即转丢弃（单点描述 = §5.1 第 ⑥ 步），所以「失败攒到上限才降级」不成立。两个态各有自己的回调，端侧不必从失败次数反推降级。

headless 没有回调 ⇒ 全链可选链（`callbacks?.onCompressStart?.` ∥ `callbacks?.onCompress?.` ∥ `callbacks?.onCompressFail?.`）⇒ 安全 no-op：压缩、降级与失败计数照常执行，只是没人接收。

## 10. 验证

验证安全点、配对、预算公式、auto 配置、可达性门、强制面、越窗一次重试、估算样本恢复、prune 配对、主动压缩回执、恢复回声、全史不变、压缩检查点的落槽回读、恢复播种后的第二次压缩。

也验证：压缩后的在途段边界重定、工具段双端截断后尾部结论仍在、保留窗在最小受支持窗口下仍完整落在保护尾里、固定开销单独越线的 typed error。

验证常态：输出预留四档按序取值（`explicit` = 本次调用的显式预留 → `reported` → `spec.maxOutput` → 模型窗口 ÷ 4）、按「有效窗口 ÷ 模型窗口」等比缩放、下限 32,768 不越基准，并作为 `max_tokens` 发出；派生链单调（窗口增大时 `limit` 与 `threshold` 都不减小）；压缩线 = `floor(0.9 × 窗口) − 输出预留`，`limit − threshold` 恒为 `窗口 − floor(0.9 × 窗口)`。

也验证档位上下文上限（§2.1）：模型窗口 1,048,576、`maxOutput` 384,000 的 provider 在 tiny 档（上限 512K，比例 0.5，预留 192,000）读出 window 524,288 / limit 332,288 / threshold 279,859，在 normal 与 engineering 档（上限 1024K，比例 1，预留 384,000）读出 1,048,576 / 664,576 / 559,718。

`agent.contextCaps` 配 128 时三档都封 131,072；配 2048 时用模型窗口 1,048,576。三键的装载期归一：0 与非法值回落该档缺省并告警一条，磁盘原文逐字不改。

输出预留封在半窗以下、每请求实发 `max_tokens` 随封顶走；派生链没有无解格（`limit ≥ threshold` 恒成立，`threshold ≥ 0.4 × 窗口`）；预算不再带 `contradiction`。

也验证：尾预算按减法链随窗口与固定开销移动、结构编辑后基线重定且下一次响应即自纠、压缩链先 prune 再重测（prune 够则不发摘要请求）、摘要失败一次即降级丢弃并报出丢弃条数。

以及：模型与参数变更后在首个回合之前处置存量历史、状态行百分比与压缩线同取 `limit` 为分母。

也验证注入不进机读线：线上每条都是真的用户输入 ∥ 模型回复 ∥ 工具结果；会话头块不在线上，它只贴副本。

装配次序为 system → C → 压缩摘要 → 对话 → B。会话头块与 A 其余 9 格都不另行占位：头块贴在线里第一条真实用户消息的副本上，其余 9 格并成一块贴在线里最后一条用户消息的副本上；两者落在同一条时先头块后每轮块。`agent._inject` 的 `compaction-summary` 一格仍在对话之前，`agent._pendingInject` 再在对话之后。

`agent._pendingInject` 在回合结束时清空、不是每次 `chat` 返回处；中断占位由发送层按 `tool_call_id` 补，旧槽里带回的注入按原样装回、不被筛掉。

也验证端侧读面：`/copy` 取到的是最后一条助手回复、状态行标题回退取到首条真实用户消息、`/distill` 抄本不含轮壳、`/new` 的判空按拍平条数、VSC 面板的载体别名在 `agent.history` 换数组后仍是同一个容器。

还验证状态行读数：有真值时它等于 `contextUsage.total`（装配面全量，随 `_lastPromptTokens` 与 `_usageFixedBase` 每回合刷新），无真值时等于 `(fixed + history) × ratio`；两轮调用之间的对话增量与非对话增量各按估算补齐；打开态读数仍是仅 history 的估算。

也验证累积摘要（§6.2）：同一会话压两次，第二次摘要请求的消息序是 `system` → 上一次摘要 → 被摘要的中段 → 摘要指令，上一次摘要全文在其中紧随 `system`、只出现一次；产出的合并摘要是**一份**，能答出只在第一次压缩前出现过的事实，篇幅仍受同一个 ~1K 目标约束。

回归面：`thincoder-core/compress-form.mjs` 的 `previousSummary` 缺传即抛并点名该参数；`thincoder-core/explore-distill.mjs` 在未压缩会话传 `null`、在已压缩会话透传当前 `compaction-summary` 格以对齐回合前缀缓存。

也验证约束条（§6.2）：给定一段含明确禁止语句的会话，压一次后该语句在 `agent._inject` 的 `compaction-summary` 格里仍可辨识，没有被写成设计决策或未决项；超预算收紧时它落在「不许砍」名单里（成功路径与降级路径都如此）。

也验证工作状态找回面：

- 压缩后块住 `agent._inject` 的 `work-state` 那一格（10 格次序里排在 `compaction-summary` ∥ `tasks` ∥ `plan` 之后；装配序在对话之后——`compaction-summary` 是唯一一格装配在对话之前的）；同一会话压两次只留一份。
- 台账读失败三形下块不出现而压缩照常完成（各留一行 `compaction:work-state-skip` 且 `reason` 对应）；台账库不存在与零条时块照出（条目区可为空）。
- 块里每条批档行给出项目根相对路径与文档顺序头两条已定决定（超出的报条数）；越限收紧时条目级省略写出条数，字符级截断只留 `…`。
- 成功路径的压缩摘要就是本次摘要正文逐字（`agent._inject` 的 `compaction-summary` 格与 `agent._compactCheckpoint.compactionSummary` 两处同值），开头不含任何固定说明文本；降级压缩摘要（`FALLBACK_COMPACTION_SUMMARY`）与 §6.1「成功路径与降级路径的分界」那条里引的那句逐字相同，且成功路径的压缩摘要里不含 `Re-verify` 句。

也验证保留窗与跨轮清理按外层轮元素成立：同一份槽重启前后数出同一个保留窗起点、重启后压缩切点与 prune 保护尾照常收紧、`shrinkOversized` 在窗内的消息一条不改、更早轮次的调用与结果在轮登记那一刻离开该轮内层而该轮其余消息原对象原序仍在、中断支的占位结果由发送层按 `tool_call_id` 配对补齐而不在线上、中断注记进待发队、也不在线上。压缩之后登记下一轮时，被清理的仍是窗宽之外那一轮：轮记录侧按 `_turns.length − N`、机读线侧按 `history.length − 1 − N` 各取下标，窗内那一轮的工具调用一条不少。

也验证两个配置键的语义与取值域：`agent.compactThreshold` 配 0 与留空得到同一个派生压缩线、配正数时压缩线等于该值且 `compactThresholdAuto` 为假；`agent.keepToolTurns` 配 0 时窗宽以外多轮之后最早那轮的调用与配对结果仍在线上、配正数 N 时第 N+1 轮登记后同一条被成组删掉；`DEFAULTS.agent` 里没有这个键。

也验证非法值两条路的分工：输入面把负数 ∥ 小数 ∥ 非数字拒在盘外、配置一字不改；绕过输入面的写入不阻断启动，装载期按该项缺省语义取值并告警一条点名键与取值。

也验证输入面判据单源：三端拒绝非法值的结果由同一份 `nonNegativeIntValue` 决定——改该谓词一处，三端拒绝行为同步变化；三端源码里不存在第二份取值域判断（desktop 的判定在主进程 `settings:agent` 写径，renderer 只渲染回执）。

也验证服务端压缩线与核同源：桩核捕获 `compressIfNeeded` 的第二实参，它等于 `resolveCompactThreshold(undefined, provider).value`；同一个 provider 换一个窗口，两个数同步变；`thincoder-server/src/agent/chat-compact.mjs` 里不存在第二个阈值常量、默认值或比例项。
