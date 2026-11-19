# 2026-11-19 · retire-pending-task-pushback
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19：「支持退役pending-task 完成回推。」；开工原话：「开工」。。
> 台账 = #2566（AGENT-LOOP · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 84b0ac6b290a3df3b36230fc02ce96a3770d0489
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 需求裁定与边界

- **覆盖账 = #2566**。
- **已定决定**：退役普通模式 pending-task 完成回推，保留 `task` 作为轻量进度清单 · 用户原话：「支持退役pending-task 完成回推。」 · 时间：2026-11-19。
- **边界**：不改 verify、advisor、digest、异步 pool 或挂起判据；工程模式仍禁用 `task`；不改变清单新增、完成、删除和展示。
- **目标行为**：pending task 不再注入完成提醒、触发子回合边界或延长模型回合，即使异步池为空也一样。
- **授权**：用户「开工」启动本批设计；未登记整批自动推进，设计评审仍待用户点火。

## 开批前研究

- 库内 = 已读 `docs/core/requirements/AGENT-LOOP.md`、`docs/core/design/AGENT-LOOP.md` §6、`docs/core/design/TIMEOUT-DIGEST.md` §3。
- 现行需求已补：pending task 不触发完成回推，其他完成守卫不变；验收见 `AGENT-LOOP.md` §8 第 9 条。
- 现行实现 = `thincoder-core/agent/completion.mjs` 的 pending-task 分支；`thincoder-core/agent-tools/task.mjs` 在清单更新时重置 `_taskPushbacks`；VS Code 两处状态初始化也保留该字段。
- 退役清扫 = 设计须全仓核对 `_taskPushbacks` 与“pending task 完成门”文案；不再被使用的字段、重置和注释随机制一并删除，不保留假状态。`poolLive` 本身继续服务异步挂起，不得误删。
- 测试勘察 = 在 `test/` 搜索 `you still have pending tasks`、`_taskPushbacks`、`pending task`、`pending-task`，均无命中；需新增本批单测证明 pending task 不再回推，同时保留 verify/advisor 的独立行为。
- 先例 = `AGENT-LOOP.md` §6 将 pending task、verify、advisor 分列为完成守卫；本批只移除第一项，不重排其他守卫。
- 台账 = `#2566` 已由本批接管；同板待讨论查重为零。
- 库外 = B 类：改动面 = 完成守卫、task 清单状态注释及项目文档；外部断言 = 零，不涉及依赖、协议或上游 API。

## 设计必须回答

1. 如何删除 pending-task 回推分支及其残余状态，而不改变 verify/advisor 的调用顺序和返回账务。
2. 如何用单元测试证明“pending + 池空”直接完成，以及 task CRUD、工程禁用和其他守卫不变。
3. 如何同步 `AGENT-LOOP.md` 与 `TIMEOUT-DIGEST.md`，不留下已退役机制仍存在的描述。

## 用户追加裁定：章节引用漂移本批修

- **已定决定**：章节重编号造成的引用漂移随本批一起修，不另开台账条目 · 用户原话：「本批要改，有问题当批改，不要乱开台账，搞得乱七八糟的。」 · 时间：2026-11-19 16:35。
- **历史批档不回改**：`docs/batches/` 下既有批档是冻结的过程记录，不参与本次引用清扫。
- **设计席须撤销 §2 中“域外、本批不改、建议另记技术待办”的表述**，把下列引用清扫纳入本批范围与验收。

### 实扫结果与目标映射

| 文件 | 现引用 | 目标 |
|---|---|---|
| `thincoder-core/config-defaults.mjs` | `TIMEOUT-DIGEST.md §2.1` | `§1.1` body 空闲 |
| `thincoder-core/config.mjs` | `TIMEOUT-DIGEST.md §2.1` | `§1.1` body 空闲 |
| `thincoder-core/provider/core.mjs` | `TIMEOUT-DIGEST.md §2.1` | `§1.1` body 空闲 |
| `thincoder-core/agent-tools/digest-budget.mjs` | `TIMEOUT-DIGEST.md §2.2` | `§2` 异步报告落盘 |
| `thincoder-core/agent-tools/subagent-async.mjs` | `TIMEOUT-DIGEST.md §2.2` | `§2` 异步报告落盘 |
| `thincoder-core/provider/google.mjs` | `TIMEOUT-DIGEST.md §2.4` | `§1.2` 首 chunk 两态臂 |
| `thincoder-core/provider/sse.mjs` | `TIMEOUT-DIGEST.md §2.4` | `§1.2` 首 chunk 两态臂 |
| `test/integration/sse-first-chunk-window.test.mjs` | `TIMEOUT-DIGEST.md §2.4` | `§1.2` |
| `thincoder-core/agent/completion.mjs` | `TIMEOUT-DIGEST.md §2.3` | 该节随本批退场；注释与分支一并删除 |

`test/rtm/loop.md` 只写章节名「响应超时」，无需改号。

## 用户裁定：不修新发现项

- **已定决定**：`test/integration/sse-first-chunk-window.test.mjs` 注释中的 `A11 ∥ A13` 属新发现问题，本批不修，也不新开台账 · 用户原话：「新发现的问题不修了。先做下一步。」 · 时间：2026-11-19 16:39。
- **处置**：设计席须把该项从 §2 的清扫方案、受影响文件说明和实施动作中移除，仅保留 `§2.4 → §1.2` 的节号引用修改；不得在任务书中留下要求修改 `A11 ∥ A13` 的表述。
- **不改**：历史批档、其他域外引用与本项均不处理。

## 用户改判：保留已设计的新发现项

- **已定决定**：撤销上一条“不修 `A11 ∥ A13`”的裁定；该项已写入设计，保留在本批范围内，不再返工设计 · 用户原话：「那别改了，已经设计进去了就放进去吧。」 · 时间：2026-11-19 16:40。
- **当前范围**：`test/integration/sse-first-chunk-window.test.mjs` 注释中的 `A11 ∥ A13` 随同 `§2.4 → §1.2` 一并处理。
- **下一步**：照现有设计点火评审，不再追加设计修订。

## 第 1 轮评审后的设计修订裁定

用户已用「开工」授权本轮设计修订。

Suggestion 列是评审席的建议，执行者是 eng-designer；第 1–7 项采纳，第 8 项判为不成立。按发现编号 1 至 7 修订，报告写“编号 → 改动”，给出文件路径、章节与改后原句。本轮不改代码、不改需求档、不点火评审、不处理第 8 项。

| # | 修订要求 |
|---|---|
| 1 | 引用清扫判据允许档名与节号间有反引号；重取基线，必须给出 9 处 / 9 档，并逐档单独复跑，不能只跑一条合并 pattern。 |
| 2 | U1 夹具补 `history: [{ messages: [] }]`，保证 `pushReal` 前置条件成立，红前绿后都能执行。 |
| 3 | 单测档位改用 `countContentLines` 判定；过程档只写命令与判定方法，不写逐档行数。 |
| 4 | §2 补“最近先例”和“勘察证据”两行，写明实际查过的提示词、设计档与检索面。 |
| 5 | U4 增加一次删除操作，覆盖清单删除；展示覆盖写明由既有用例承担，不新造重复断言。 |
| 6 | CLI 59-1 补“交互组件”和“进入口”的断言口径，说明它验证的是哪一层。 |
| 7 | `AGENT-LOOP.md` 的守卫计数改为“只剩空响应重试、verify、advisor、收尾四段”。 |
| 8 | 不成立：文档地图第二列是主题标签，不是档标题；“超时与 digest”仍准确，不改。 |

## 第 2 轮评审后的任务书修订

第 2 轮评审通过并签发 token，但第 9–14 项必须在实施前写入 §2，否则实施席会按错夹具、漏档位、漏验收证据。修订席按编号处理：

| # | 修订要求 |
|---|---|
| 9 | U5 夹具改为 `agent.config.agent.engineering = true`；断言按工具返回文本的前缀匹配，不绑整句。 |
| 10 | 需求 §8 第 9 条的“展示”必须落到可执行证据：U4 增加 task 工具返回文本含条目标题与状态的断言；TUI 渲染层若仍无法覆盖，写明“本批不覆盖”的具体理由，不能把未覆盖算作已覆盖。 |
| 11 | 验收对照的需求 §8 第 9 条行补点名 `CLI 59-1`，说明它承担“不再多起一轮、不再注入提醒”这一半。 |
| 12 | 档位结论改为 14 档 = 机制 4 + 引用 8 + 新建 2；两个新建测试档按落盘长度同判。 |
| 13 | 给 `handleCompletion` 补函数档位结论：改后约 167 行，落在 ≥100 带，说明为何本批不提取子函数。 |
| 14 | U2/U3 的“有改动”显式落到 `_touchedFiles: []` + `_mutatedThisRun: true`，不依赖隐含状态。 |

本轮只改 §2 任务书与必要的设计表述，不改代码、不改需求档、不改验收口径。报告按编号 9–14 写“编号 → 改动”。

## 用户裁定：范围砍回回推退役

- **已定决定**：本批只做 pending-task 回推退役与必要残余清扫；清单展示、TUI 渲染、`task` 返回文本不进范围，不为它们新增断言或改实现 · 用户原话：「我们是在做回推退役的，你他妈的这是要干什么？」 · 时间：2026-11-19 17:16。
- **撤回**：§2 中第 10 项“U4 增加返回文本标题/状态断言”、展示面覆盖说明、TUI 覆盖要求，以及任何要求改 `task.mjs` 展示语义的表述全部撤回。
- **保留**：`CLI 59-1` 作为“pending 清单不再多起一轮、不再注入提醒”的用户入口验证；这是回推退役本身，不是展示面。
- **不做**：不新造清单渲染用例，不改 `task` 工具返回值，不为档位/展示另开台账。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 本批条目（覆盖）

| 台账 | 板块 | 状态 | 本批处置 |
|---|---|---|---|
| #2566 | AGENT-LOOP | 在途 | 退役普通模式 pending-task 完成回推；清单本体、其他完成守卫零改 |

依据 `docs/core/requirements/AGENT-LOOP.md` §2.3「- `task` 只作普通模式的轻量进度清单。pending 项不触发完成回推，不延长模型回合，也不改变异步 pool、digest、verify 或 advisor 的完成判据。」。验收 = 同档 §8 第 9 条。需求档已由主 agent 补齐，本批不再改需求面。

**本批第二条（无台账行）：章节引用漂移清扫**

依据用户 2026-11-19 16:35 裁定「本批要改，有问题当批改，不要乱开台账，搞得乱七八糟的。」。`TIMEOUT-DIGEST.md` 的节号早已重编（现行 = §1.1 body 空闲 · §1.2 首 chunk · §2 异步报告落盘 · §3 验证），而代码与用例注释仍引着旧号 `§2.1 / §2.2 / §2.3 / §2.4`。本批把引用改到现行节号，不新开台账行、不改需求档：这是引用修复，不是行为变更，台账记的是需求点与待办。

## 勘察证据与最近先例

**勘察证据**（本批实际查过的面与读数）：

- 提示词面 = `thincoder-core/prompts/**` 搜 `pending task` ∥ `task list` ∥ `task 清单` ∥ `_taskPushbacks`：2 处命中，均为别处机制——`knowledge/tool-context.md` 说 compact 会带上当前 task 清单、`knowledge/tool-verify.md` 说 verify 报告带 task 清单；无一条是完成回推文案 ⇒ 提示词面零改。
- 设计面 = `docs/core/design/AGENT-LOOP.md` §6「完成守卫」（四条清单）∥ §11 `D-AL30`；`docs/core/design/TIMEOUT-DIGEST.md` §1.1 ∥ §1.2 ∥ §2 ∥ §3「验证」。
- 需求面 = `docs/core/requirements/AGENT-LOOP.md` §2.3 末条 ∥ §8 第 9 条。
- 检索面（测试）= `test/**` 搜 `you still have pending tasks` ∥ `_taskPushbacks` ∥ `pending task` ∥ `pending-task` 零命中；`test/**` 的 `.mjs` 搜 `Task list updated` ∥ `agent.tasks` ∥ `taskTool` ∥ `任务清单` ∥ `task list` 零命中。
- 检索面（引用族）= 见「引用清扫」的域与基线读数：9 处 / 9 档，逐档单独复跑。

**最近先例**：

- 集成用例形 = `test/integration/empty-response-retry.test.mjs`（真 `createAgent` + 本机假 SSE 端点的会话入口）。
- RTM 节注形 = `test/rtm/loop.md` CLI 18 ∥ CLI 19 的「交互组件 = …；进入口 = …；两态（行序）= …」写法。
- 退役口径 = 完成守卫原先把 pending task、verify、advisor 并列为三段；本批只撤第一段，另两段与收尾逐字不动。

## 设计档落点（已落盘）

- `docs/core/design/AGENT-LOOP.md` §6「完成守卫」：守卫清单重排为 空响应 / verify / advisor / 收尾，并写明 task 清单不进守卫、与异步池状态无关；§11 新增决策行 `D-AL30`。
- `docs/core/design/TIMEOUT-DIGEST.md`：原 §3「完成门」整节退场（该节三句全是 pending-task 推回细则），原 §4「验证」接为 §3；H1 改题「超时与报告落盘」，首行勘察证据句删去「pending task 门」。
- 无新增设计档：机制只有删除，没有新接口、新配置键或新数据流。

## 机制设计

1. **删除分支**（`thincoder-core/agent/completion.mjs`）：整块删掉 pending-task 推回分支，连同其上方整块说明注释（三组：待办推回一次即止的语义 · F10 工程模式下 task 机械停用的连带 · `TIMEOUT-DIGEST.md §2.3（#29）` 那一组池 live 不推回的说明）。注释整块随分支退场，不在删掉判据后留下指向已退场节号的残句。依据 `thincoder-core/agent/completion.mjs`「`agent.tasks.some((t) => t.status === "pending") && (agent._taskPushbacks ?? 0) < 1`」——该合取是本机制唯一判定点。删后 `handleCompletion` 只剩空响应重试、verify、advisor、收尾四段；调用顺序不变，返回对象三字段（`guardPushbacks` / `honestReminderInjected` / `advisorPushbacks`）原样回传。
2. **连带删 import**（同档）：`import { poolLive } from "./suspension.mjs"` 在该档删除分支后零消费点。`poolLive` 的函数体与判据不动——它继续服务挂起退出（`thincoder-core/agent/suspension.mjs` 的退出判据、CLI/Desktop/VSC 挂起驱动同读），删定义会废掉挂起机制。
3. **头部注释同步**（同档档首）：`Checks:` 行去掉 pending tasks；`May push back (verify/advisor/pending tasks)` 去 pending tasks；`子回合边界（#628）：六推回点…` 的条数按删除后实测重写。实测口径 = `grep -n "callbacks.onSubTurnBreak?.()" thincoder-core/agent/completion.mjs`：改前 8 条命中（7 处调用 + 档首注释自身）；预期改后 7 条（6 处调用 + 注释），注释里的数字写 6——实施后按同一命令复核。
4. **残余状态清扫**：`thincoder-core/agent-tools/task.mjs` 删 `ctx.agent._taskPushbacks = 0`，并把工程模式前置位注释串里「`_taskPushbacks` 归零」一段从副作用清单中删去；`thincoder-vscode/src/agent/agent-state.mjs` 的 `resetRunState` 删 `agent._taskPushbacks = 0` 及其行尾注释；`thincoder-vscode/src/agent/setup.mjs` 的 `buildTopLevelAgent` 删 `_taskPushbacks: 0,`。全仓没有第五处声明（本批 grep 命中面 = 上述四档 + 构建产物，见清扫一节）。
5. **零改面**：`agent.tasks` 本体；task 工具的新增、状态别名归一、`pending`+末 3 条 done+20 条截断、`_onTaskUpdate`、`pushContextNudge`；上下文重注入的 tasks 段（`thincoder-core/context.mjs`）；CLI TUI 清单展示与全完成自动折叠；工程模式 task 机械停用（装配摘除 + execute 拒）；verify 与 advisor 的判据、文案、预算与诚实提醒位。

## 引用清扫（章节号漂移并入本批）

**族定义**：族 = 带档名的引用形 `TIMEOUT-DIGEST.md §2.<n>`。不带档名的裸 `§2.x` 不在族内——`docs/core` 下的裸 `§2.x` 分属 `CONTEXT-COMPACTION.md`、`ADVISOR-CONVERGENCE.md`、`CODE-TIER.md` 等各自档内节号，扫它就是跨档误改（D14：族按闭合枚举认定，不按裸号）。

**域与基线读数**：域 = `thincoder-core/**`、`thincoder-cli/src/**`、`thincoder-vscode/src/**`、`thincoder-desktop/src/**`、`thincoder-server/src/**`、`test/**` 的源档。基线 = 9 处 / 9 档。

ruler = 内置 `grep`，pattern 取 `TIMEOUT-DIGEST\.md`?\s*§2\.[1-4]`：档名与节号之间允许一个反引号收尾。

反引号这一腿是必需的：`test/integration/sse-first-chunk-window.test.mjs` 写的是「`docs/core/design/TIMEOUT-DIGEST.md` §2.4（A11 ∥ A13）」，文档名整体在反引号里；不收反引号的 pattern 只数到 8 处，漏的正是这一档。

复跑法 = 同一条 pattern 逐档单独跑一次（`path` 取该档、不给目录）：下表每档恰 1 处，9 档合计 9 处。合并跑只作交叉核对；cli / vscode / desktop / server 四个 `src` 零命中。

| 档 | 现值 | 改后 | 落点依据（读该节正文所判） |
|---|---|---|---|
| `thincoder-core/config-defaults.mjs` | `TIMEOUT-DIGEST.md §2.1` | `§1.1` | §1.1「agent.bodyIdleTimeoutMs 默认 120000ms，经 loadConfig 提升到 provider，由 effectiveBodyIdleMs 单点解析。」——该行注释说的就是默认值与 ms 单位 |
| `thincoder-core/config.mjs` | `§2.1` | `§1.1` | 同句的「经 loadConfig 提升到 provider」 |
| `thincoder-core/provider/core.mjs` | `§2.1` | `§1.1` | 同句的「由 effectiveBodyIdleMs 单点解析」 |
| `thincoder-core/agent-tools/digest-budget.mjs` | `§2.2` | `§2` | §2 首句「offloadToolResult 的 force 支让 subagent/advisor/escalate 报告无条件落盘。」及其后的落盘四条 |
| `thincoder-core/agent-tools/subagent-async.mjs` | `§2.2` | `§2` | §2「超轮 digest 预算：清单行 + 路径，正文仍完整落盘。」 |
| `thincoder-core/provider/google.mjs` | `§2.4` | `§1.2` | §1.2「readSSE 与 parseGeminiStream 接收 idleMs 与 firstChunkMs」 |
| `thincoder-core/provider/sse.mjs` | `§2.4` | `§1.2` | 同句的 `readSSE` 一侧 |
| `test/integration/sse-first-chunk-window.test.mjs` | `§2.4（A11 ∥ A13）` | `§1.2` | 同上；`A11 ∥ A13` 一并删——`docs/core` 全档搜 `A1[13]` 零命中，这两个验收编号已不在盘，留着是悬空指针（D23 按义修补：该档 §3「验证」只剩行为描述「首帧慢」等，无编号可指） |
| `thincoder-core/agent/completion.mjs` | `§2.3（#29）` | 随分支整块删除 | 该行住在 pending-task 分支的说明注释内；旧 §2.3「完成门」整节随本批退场，无现节可指 |

**改写形**：只换节号，保留档名与括注，不重写整句；注释文本本身已带语义（「body 阶段读侧空闲超时」「首 chunk 两态臂」「轮累计超预算」），故不补节名。

**边界**：`docs/batches/**` 是冻结的过程档，不参与——批档记的是当时的节号，改写等于篡改历史；`thincoder-desktop/dist-r*/**/app.asar` 是构建产物，改它下次构建即被覆盖。

## 受影响文件与测试覆盖

| 档 | 本批改动 |
|---|---|
| `docs/core/design/AGENT-LOOP.md` | §6 守卫清单重排 + 一句边界；§11 新增 D-AL30（本批已写） |
| `docs/core/design/TIMEOUT-DIGEST.md` | §3 整节退场，原 §4 接为 §3；H1 与勘察证据句同步（本批已写） |
| `thincoder-core/agent/completion.mjs` | 删分支 + 删 import + 头部注释同步；分支注释块内那行 `TIMEOUT-DIGEST.md §2.3（#29）` 随块删除 |
| `thincoder-core/agent-tools/task.mjs` | 删 `_taskPushbacks` 归零与注释里的同名字样 |
| `thincoder-vscode/src/agent/agent-state.mjs` | `resetRunState` 删该字段复位 |
| `thincoder-vscode/src/agent/setup.mjs` | `buildTopLevelAgent` 删该字段初始化 |
| `docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs` | 本批单测（新建，收口删除） |
| `test/integration/pending-task-no-pushback.test.mjs` | 新增集成用例（新建） |
| `test/RTM.md`、`test/rtm/loop.md` | 登记故事 CLI 59 与用例 CLI 59-1 |
| `thincoder-core/config-defaults.mjs` | 引用行 `§2.1` ⇒ `§1.1` |
| `thincoder-core/config.mjs` | 引用行 `§2.1` ⇒ `§1.1` |
| `thincoder-core/provider/core.mjs` | 引用行 `§2.1` ⇒ `§1.1` |
| `thincoder-core/agent-tools/digest-budget.mjs` | 引用行 `§2.2` ⇒ `§2` |
| `thincoder-core/agent-tools/subagent-async.mjs` | 引用行 `§2.2` ⇒ `§2` |
| `thincoder-core/provider/google.mjs` | 引用行 `§2.4` ⇒ `§1.2` |
| `thincoder-core/provider/sse.mjs` | 引用行 `§2.4` ⇒ `§1.2` |
| `test/integration/sse-first-chunk-window.test.mjs` | 档首判据句 `§2.4（A11 ∥ A13）` ⇒ `§1.2`；19-1 / 19-2 断言与桩零改 |

**档位判定**：14 档 = 机制 4（`completion.mjs` · `task.mjs` · VSC 两档）+ 引用 8 + 新建 2（本批单测档 ∥ 集成用例档），按 `docs/core/standards/CODE-TIER.md` §7 的量法判——「代码和测试文件的内容行数只由 `countContentLines` 计算。末尾换行产生的空尾段不计为一行。」，实现 = `thincoder-core/agent-tools/batch-tier-gate.mjs`。

两个新建测试档按落盘后的长度同判，量法与其余 12 档一致：同一 `countContentLines` 读盘，不另立口径。逐档读数不写进本档（同档 §2.2「行数不写进过程记录，由收口面自己读盘量」）；复量 = `countContentLines(readFileSync(档, "utf8"))`，收口面由 `assertTierPlan` 再量一次。

**函数档位**：`handleCompletion`（`thincoder-core/agent/completion.mjs`）改后实测 145 行（改前 167 行，减去随分支退场的 22 行 = 21 行分支块 + 1 行分隔空行），落在 `CODE-TIER.md` §3「| ≥100 | 主动审视并提取有独立语义的子函数 |」那一带。

本批不提取子函数：本批对该函数只做删除，改后是一条判据链——空响应重试 → verify → advisor → 收尾，四段共用 `guardPushbacks` / `honestReminderInjected` / `advisorPushbacks` 三个可变计数与同一份 `callbacks`。

切成子函数就得把这三个计数改成返回值逐层回传，账务面比现在更容易漂；且 `CODE-TIER.md` §3 写「函数拆分按概念和可独立验证性，不为满足数字而切碎连续逻辑」，本批按该句不切。是否另立一条结构性重构待办，由主 agent 定。

**结论**：14 档全部在设计时线 500 与收口线 800 之下，不取分拆处置；`handleCompletion` 单函数在 ≥100 带，处置见上。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent/completion.mjs | — |
| thincoder-core/agent-tools/task.mjs | — |
| thincoder-vscode/src/agent/agent-state.mjs | — |
| thincoder-vscode/src/agent/setup.mjs | — |
| docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs | — |
| test/integration/pending-task-no-pushback.test.mjs | — |
| thincoder-core/config-defaults.mjs | — |
| thincoder-core/config.mjs | — |
| thincoder-core/provider/core.mjs | — |
| thincoder-core/agent-tools/digest-budget.mjs | — |
| thincoder-core/agent-tools/subagent-async.mjs | — |
| thincoder-core/provider/google.mjs | — |
| thincoder-core/provider/sse.mjs | — |
| test/integration/sse-first-chunk-window.test.mjs | — |
| docs/core/design/AGENT-LOOP.md | — |
| docs/core/design/TIMEOUT-DIGEST.md | — |
| test/RTM.md | — |
| test/rtm/loop.md | — |
```

## 测试覆盖（本批单测）

档 = `docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs`，跑法 `node --test docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs`，收口删除。

夹具 = 直连 `handleCompletion` 的合成 agent（`tasks` 一条 pending，四个池字段空 Map、`_pendingAsyncResults: []`、`_consultSessions` 空 Map，`_touchedFiles: []`，另加 `history: [{ messages: [] }]`）。

`history` 那一轮元素是硬前提：`pushReal` 第一句取 `agent.history.at(-1)`，取不到即抛「pushReal: agent.history has no turn element — start one with beginTurn at the run entry」。收尾路径 `pushReal(agent, { role: "assistant", content })` 恒调它，缺这一项则 U1–U3 红前绿后都跑不起来。

| 用例 | 断言 |
|---|---|
| U1 目标行为 | 先断言 `poolLive(agent) === false`（证明「池空」前提成立），再调 `handleCompletion`：返回 `action: "done"`；零注入（待发队为空）；`onSubTurnBreak` 与 `onTurnEnd` 零调用（不再开子回合边界、不延长模型回合） |
| U2 verify 不变 | 夹具置 `agent.config.agent.verifyGuard = true`、`agent._touchedFiles = []`、`agent._mutatedThisRun = true`、`agent._verifiedThisRun = false`——「有改动」取显式来源：`thincoder-core/advisor/repos.mjs` 的 `hasCodeMutations` 在 `if (files.length === 0) return _mutatedThisRun`，空 `_touchedFiles` + `_mutatedThisRun: true` 即成立 ⇒ `action: "continue"`，`guardPushbacks` 回到 1，注入文案含 `have not verified the changes` |
| U3 advisor 不变 | 夹具置 `agent.config.advisor.guard = true`、`agent._touchedFiles = []`、`agent._mutatedThisRun = true`、`agent._calledAdvisorThisRun = false`（同一个 `hasCodeMutations` 出口）⇒ `action: "continue"`，`advisorPushbacks` 回到 1，注入文案含 `MUST get an advisor review` |
| U4 清单可用且字段已退场 | 连调 task 工具三次：① 提交两条 pending ⇒ 清单两条；② 其中一条标 done ⇒ 该条随末 3 条 done 保留、另一条仍 pending；③ 删除——只提交留下的那一条 ⇒ 原条离表、表长减一。三次都按工具既有归一与截断规则（未 done 在前 + 末 3 条 done + 20 条截断）核 `agent.tasks`：条目数与各条 `title` / `status` 与本次提交的一致；`("_taskPushbacks" in agent) === false`。工具返回文本本批不断言——按用户 2026-11-19 17:16 裁定，`task` 返回文本不进本批范围 |
| U5 工程禁用不变 | 夹具置 `agent.config.agent.engineering = true`（该门只读这一处：`if (ctx?.agent?.config?.agent?.engineering)`）⇒ task 工具返回文本以 `Error: engineering mode is ON` 开头（前缀匹配，不绑整句），且 `agent.tasks` 原值未被改写 |

红前绿后：单测先落盘，在**未改代码**上跑一次，U1 必须失败（收到 pending 提醒 ⇒ `continue` + 1 条注入），把这次输出记进 §5。

VSC 两档（`agent-state.mjs` / `setup.mjs`）不进单测面：它们挂在宿主装配上。改动以 grep 复核——`_taskPushbacks` 在 `thincoder-vscode/src` 零命中即算清，读数写进 §5。

## 验收对照

| 需求条目 | 判据 | 读法 |
|---|---|---|
| 需求 §2.3「`task` 只作普通模式的轻量进度清单…不改变…完成判据」 | U1 / U4 通过；清扫域内 `_taskPushbacks` 零命中 | 单测 + grep |
| 需求 §8 第 9 条（pending task 且池空 ⇒ 无 task 提醒、无额外模型轮次；清单新增/完成/删除/展示仍可用；其他完成守卫不变） | 「不再多起一轮、不再注入提醒」这一半点名由集成用例 `CLI 59-1` 在真会话入口承担（请求恰好 2 次、两次请求体零提醒文案）；单测面 U1 判同一件事（`done` + 零注入 + 零 `onTurnEnd`）；U4 判新增 ∥ 完成 ∥ 删除后 `agent.tasks` 的条目与状态；U2/U3 判其他守卫不变 | 单测 + `node --test` 集成档 |
| 需求 §2.3「不改变异步 pool、digest」 | 受影响档内无 pool/digest 源改动；`poolLive` 函数体零改 | `git diff --stat` + 单测 |
| 用户 2026-11-19 16:35 裁定（引用漂移当批改） | 清扫域内 9 档逐档复跑同一条 pattern（`TIMEOUT-DIGEST\.md`?\s*§2\.[1-4]`，允许档名与节号间一个反引号）零命中；且每条改后引用所指的那一节，正文确为该行所说的事（读节可判，非只对数） | 逐档复跑 + 逐行读节 |

展示面（`task` 工具返回文本与两处渲染串）按用户 2026-11-19 17:16 裁定不进本批范围：本批零改、无断言、无台账行。

## 退役清扫（D14 口径）

- 清扫域 = `thincoder-core/**`、`thincoder-cli/src/**`、`thincoder-vscode/src/**`、`thincoder-desktop/src/**`、`thincoder-server/src/**` 的 `.mjs`，加需求档、设计档、`test/`。
- 预声明残留 = 0：`_taskPushbacks` 在域内改后零命中；`you still have pending tasks` 全仓零命中（构建产物除外）。
- 域外不扫，理由写死：`thincoder-desktop/dist-r3|dist-r4/**/app.asar` 是构建产物，改它下次构建即被覆盖；`thincoder-cli/README.md` 的 0.12.8 条目是已发版本的 changelog 记录，不是现行规则，改写等于篡改发布记录；`docs/batches/**` 是过程档。

**引用族（第二条 D14 清扫，族与逐档去向见「引用清扫」一节）**

- 预声明残留 = 0：改后 `TIMEOUT-DIGEST\.md`?\s*§2\.[1-4]` 在域内逐档零命中（同 pattern、逐档单独复跑，见「引用清扫」的域与基线读数）。
- 处置面全是改指针：八档换节号、一档随分支删注释；无一处删除现行规则文本。

## 集成增量（对 `test/RTM.md`）

- 改写：无。删除：无。新增 1 行 = 故事 `CLI 59`「pending task 不拖回合」，用例 `CLI 59-1`，档 `test/integration/pending-task-no-pushback.test.mjs`；故事名同步进 `test/rtm/loop.md`。
- 触发条件成立：用户可见结果变了（普通模式留 pending 清单时不再多起一轮、不再注入提醒文案），且退场动因是实测的多余回合痛点。现状缺口已验证：本批在 `test/` grep `you still have pending tasks` ∥ `_taskPushbacks` ∥ `pending task` ∥ `pending-task`，零命中。
- 用例形（照 `test/integration/empty-response-retry.test.mjs` 的真会话入口先例）：真 `createAgent` + 本机假 SSE 端点；第 1 轮让模型调 `task` 留下 pending 项，第 2 轮纯正文收尾；断言请求恰好 2 次，且两次请求体都不含 `you still have pending tasks`。

- 节注口径（照 `test/rtm/loop.md` CLI 19 的节注写法，同一段同步写进 `test/rtm/loop.md` 的 CLI 59 节）：交互组件 = 完成守卫（`thincoder-core/agent/completion.mjs` 的 `handleCompletion`）⟷ 调它的回合环 ⟷ task 工具（`thincoder-core/agent-tools/task.mjs` 的清单写入）⟷ 本机假 SSE 端点；进入口 = CLI 会话里让模型调 `task` 留一条 pending 项后收尾。

- 验证层次（CLI 59-1 判哪一层）：判的是**完成判定到请求体**这一段——请求次数恰好 2、两次请求体零提醒文案。不判 TUI 渲染层，也不判清单内部结构：渲染面零改、清单结构由 U4 承担，两层不重复断言。

- 引用清扫不增删用例：`test/integration/sse-first-chunk-window.test.mjs` 只改档首判据引用（`§2.4（A11 ∥ A13）` ⇒ `§1.2`），19-1 / 19-2 的断言与桩零改，`test/RTM.md` 故事 19 两行与 `test/rtm/loop.md` 的节名「响应超时」不动。

## 关键决策

| # | 决策 | 理由 |
|---|---|---|
| 1 | `TIMEOUT-DIGEST.md` 原 §3「完成门」整节退场，不留「此处不做」的占位 | 该节三句全是本机制细则；退场后无一条现行规则可留，占位句只让下一位读者重开已死条目 |
| 2 | 其他完成守卫不重排、不调整顺序 | 只删一项；verify/advisor 的判定、文案、预算与账务逐字不动 |
| 3 | `poolLive` 定义保留，只删 `completion.mjs` 的引用 | 判据本体服务挂起退出与各端装配；删定义会废掉挂起机制 |
| 4 | 持久理由进设计档 `D-AL30`，不只留 §2 | 下一位改完成守卫的人要看见「守卫不读清单」是裁定结果而非遗漏，否则会再提一次 |
| 5 | VSC 两处初始化删字段而非留零值 | 字段已无消费点，留零值是假状态 |
| 6 | 除单测外新增 1 条集成用例 | 用户可见结果变了；单测随收口删除，永久防线要靠业务入口用例 |
| 7 | 引用改到现行节号，不在 `TIMEOUT-DIGEST.md` 里补回 `§2.1–§2.4` 当兼容号 | 补回等于把已合并的节再拆开，同一规则落两处；引用跟着现行编号走，代价是一条注释 |
| 8 | 用例档首的 `A11 ∥ A13` 随同一次改写删去，不改成「§3 某条」 | 该档 §3「验证」只有行为描述，没有编号可指；指名字段比指空编号诚实 |
| 9 | 引用清扫不进台账、不改需求档 | 用户裁定当批改；它是引用修复不是行为变更，台账记的是需求点与待办 |

## 上抛项与线索

- 无待裁项：需求、边界、授权与 16:35 ∥ 17:16 的裁定均已由 §1 定明，实现面自洽。
- 线索（不属本批处置）：清单展示面（`task` 工具返回文本与两处渲染串）当前没有集成用例；按用户 2026-11-19 17:16 裁定不进本批范围，也不为它开台账行。
- 原「引用漂移域外、本批不改、建议另记技术待办」的线索已撤回：该项按用户 2026-11-19 16:35 裁定并入本批，处置与验收见「引用清扫」一节与「验收对照」末行。除此之外无域外线索。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | 批档 §2「引用清扫」/「验收对照」：pattern `TIMEOUT-DIGEST\.md §2\.[1-4]` 实测 8 处；`test/integration/sse-first-chunk-window.test.mjs` 档首「判据 = \`docs/core/design/TIMEOUT-DIGEST.md\` §2.4（A11 ∥ A13）」 |
    | 2 | 🟡 | New | 批档 §2「测试覆盖」「夹具 = 直连 `handleCompletion` 的合成 agent」；`thincoder-core/context-push.mjs` 的 `pushReal` 抛「pushReal: agent.history has no turn element」 |
    | 3 | 🟡 | New | 批档 §2「档长读数（ruler = 逐档按 `\n` 分行的行数，本批实测，改前取值）」；`CODE-TIER.md` §7「只由 `countContentLines` 计算」、§2.2「行数不写进过程记录」 |
    | 4 | 🟡 | New | 批档 §1「先例 = `AGENT-LOOP.md` §6 将 pending task、verify、advisor 分列为完成守卫」与「库外 = B 类」；§2 无对应两级标题 |
    | 5 | 🟡 | New | 需求 `AGENT-LOOP.md` §8 第 9 条「任务清单的新增、完成、删除和展示仍可用」；批档 §2「U4 清单可用且字段已退场」 |
    | 6 | 🟡 | New | 批档 §2「集成增量」「用例形（照 `test/integration/empty-response-retry.test.mjs` 的真会话入口先例）」；对照 `test/rtm/loop.md` CLI 19 节注「交互组件 = …」「进入口 = …」 |
    | 7 | 🔵 | New | 批档 §2「机制设计」1「删后 `handleCompletion` 只剩 verify guard 与 advisor guard 两段」；`completion.mjs` 空响应段与收尾 `return { action: "done"` |
    | 8 | 🔵 | New | `docs/README.md`「\| 超时与 digest \| — \| `core/design/TIMEOUT-DIGEST.md` \|」；`TIMEOUT-DIGEST.md` H1「# 超时与报告落盘（TIMEOUT-DIGEST）· 设计」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | Fixed | 批档 §2「引用清扫」：「pattern 取 `TIMEOUT-DIGEST\.md`?\s*§2\.[1-4]`：档名与节号之间允许一个反引号收尾。」；复跑 9 档各 1 处 |
    | 2 | 🟡 | Fixed | 批档 §2「测试覆盖」：「另加 `history: [{ messages: [] }]`」；`thincoder-core/context-push.mjs` 的 `pushReal`「pushReal: agent.history has no turn element」 |
    | 3 | 🟡 | Fixed | 批档 §2「档位判定」：「按 `docs/core/standards/CODE-TIER.md` §7 的量法判」「逐档读数不写进本档」 |
    | 4 | 🟡 | Fixed | 批档 §2「## 勘察证据与最近先例」：「提示词面 = `thincoder-core/prompts/**` 搜」「集成用例形 = `test/integration/empty-response-retry.test.mjs`」 |
    | 5 | 🟡 | Fixed | 批档 §2「U4 清单可用且字段已退场」：「③ 删除——只提交留下的那一条 ⇒ 原条离表、表长减一」 |
    | 6 | 🟡 | Fixed | 批档 §2「集成增量」：「节注口径（照 `test/rtm/loop.md` CLI 19 的节注写法」「交互组件 = 完成守卫…进入口 = CLI 会话里让模型调 `task`」 |
    | 7 | 🔵 | Fixed | 批档 §2「机制设计」1：「删后 `handleCompletion` 只剩空响应重试、verify、advisor、收尾四段」 |
    | 8 | 🔵 | Accepted | `docs/README.md` 列头「\| 主题 \| 需求 \| 设计 \|」；`TIMEOUT-DIGEST.md` §2「超轮 digest 预算」 |
    | 9 | 🟡 | New | 批档 §2「U5 工程禁用不变」：「`agent.engineering = true` ⇒ task 工具返回 `Error: engineering mode is ON — task is unavailable`」；`thincoder-core/agent-tools/task.mjs` 的 `execute`：「if (ctx?.agent?.config?.agent?.engineering) {」 |
    | 10 | 🟡 | New | 批档 §2「测试覆盖」：「「由既有用例承担」这一前提实测不成立」「该项作为线索上报，不在本批补」；需求 §8 第 9 条「任务清单的新增、完成、删除和展示仍可用」 |
    | 11 | 🟡 | New | 批档 §2「验收对照」：「U1（无提醒、无 continue）、U4（新增 ∥ 完成 ∥ 删除）、U2/U3（其他守卫不变）」；「集成增量」：「用例 `CLI 59-1`」 |
    | 12 | 🟡 | New | 批档 §2「档位判定」：「12 档（机制 4 + 引用 8）按 `docs/core/standards/CODE-TIER.md` §7 的量法判」；同档受影响文件表两行「本批单测（新建，收口删除）」「新增集成用例（新建）」 |
    | 13 | 🔵 | New | 批档 §2「档位判定」：「结论 = 12 档全部在设计时线 500 与收口线 800 之下，不取分拆处置。」；`CODE-TIER.md` §3「先检查函数，再检查文件。」「\| ≥100 \| 主动审视并提取有独立语义的子函数 \|」 |
    | 14 | 🔵 | New | 批档 §2「U2 verify 不变」：「`verifyGuard: true` + 有改动 + 未验证」；`thincoder-core/advisor/repos.mjs`「export function hasCodeMutations({ _touchedFiles, _mutatedThisRun, cwd }) {」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 9 · 🔵 4 · 未标 0

## §4 用户批准（主 agent）

用户以「开工」批准本批启动，以「继续」批准继续实施，以「验证并收口」批准父侧验证与冻结收口。

实施范围按用户 17:16 裁定限定为 pending-task 回推退役、`_taskPushbacks` 残余清扫、章节引用修复与必要测试；展示层、TUI 渲染和 `task` 返回文本不在本批。

## §5 实施记录（eng-coder）
**状态行**：实施完成



**实施摘要**

本批按 §2 落地两件事：① 退役普通模式 pending-task 完成回推；② `TIMEOUT-DIGEST.md` 的章节引用漂移改到现行节号。实施面 = 机制 4 档（`completion.mjs` · `task.mjs` · VSC 两档）+ 引用 8 档 + 新建 2 档（本批单测 ∥ 集成用例）+ 登记 2 档（`test/RTM.md` · `test/rtm/loop.md`），另有两处清单外注释清扫（见「清单外改动」）。

**决策披露（§2 要求点 → 状态）**

| # | 要求点 | 状态 | 实施说明 |
|---|---|---|---|
| 1 | 删 pending-task 推回分支及其上方整块说明注释 | ✅ Done | 整块（三组说明注释 + 分支 + 后随空行）退场；档内已无「pending」残句，`handleCompletion` 只剩 空响应 → verify → advisor → 收尾 四段 |
| 2 | 连带删 `poolLive` import（定义不动） | ✅ Done | 本档 import 行删除；`thincoder-core/agent/suspension.mjs` 的 `export function poolLive(carrier)` 与函数体零改（该档不在 `git status` 改动表内） |
| 3 | 头部注释三处同步 | ✅ Done（一处按实测无需改写） | `Checks: verify guard, advisor guard.` 与 `May push back (verify/advisor)` 已改；「子回合边界（#628）：**六**推回点」——改前该句本已写「六」而实际调用有 7 处（旧值偏一），删后调用恰 6 处，故这一处零改即正确（实测见下） |
| 4 | 残余状态三档清扫 | ✅ Done | `task.mjs` 删 `ctx.agent._taskPushbacks = 0` 并把前置位注释串改为「（alias 归一 / `_onTaskUpdate` / 轻推）」；`thincoder-vscode/src/agent/agent-state.mjs` 的 `resetRunState` 删该行及其行尾注释；`thincoder-vscode/src/agent/setup.mjs` 的 `buildTopLevelAgent` 删 `_taskPushbacks: 0, ` |
| 5 | 零改面（清单本体 / 归一与截断 / `_onTaskUpdate` / `pushContextNudge` / 工程模式禁用 / verify 与 advisor 判据文案） | ✅ Done | `task.mjs` 的 `[...pending, ...recentDone].slice(0, 20)`、`_onTaskUpdate?.`、`pushContextNudge` 逐字未动；`completion.mjs` 的 verify/advisor 两段与三个回传字段零改；`thincoder-core/context.mjs`、`agent/turn-loop.mjs`、`agent/family-tools.mjs` 不在改动表内 |
| 6 | 引用清扫 8 档改到现行节号 | ✅ Done | 3 档 → `§1.1`、2 档 → `§2`、3 档 → `§1.2`；用例档首 `§2.4（A11 ∥ A13）` ⇒ `§1.2`（`A11 ∥ A13` 一并删） |
| 7 | `completion.mjs` 内旧 `TIMEOUT-DIGEST.md §2.3（#29）` 注释 | ✅ Done | 随分支注释块整块退场，无残留指向已退场节号的句子 |
| 8 | 本批单测 U1–U5 | ✅ Done | 五例全绿；U4 在 §2 的三步之外补 ④「末 3 条 done」与 ⑤「20 条截断」两条构造——§2 同一格点名要核这两条规则，三步本身构造不出它们（见「偏差与处置」） |
| 9 | 集成用例 CLI 59-1 | ✅ Done | `test/integration/pending-task-no-pushback.test.mjs`，真 `createAgent` + `runAgent` + 本机假 SSE 端点 |
| 10 | RTM 故事 59 与用例 59-1 登记 | ✅ Done | `test/RTM.md` 新增一行；`test/rtm/loop.md` 新增 CLI 59 节（节注 + 59-1 行） |

无 ⚠️ / ❌ 项。

**改动面（本席实际落笔）**

- 机制：`thincoder-core/agent/completion.mjs`、`thincoder-core/agent-tools/task.mjs`、`thincoder-vscode/src/agent/agent-state.mjs`、`thincoder-vscode/src/agent/setup.mjs`。
- 引用：`thincoder-core/config-defaults.mjs`、`thincoder-core/config.mjs`、`thincoder-core/provider/core.mjs`、`thincoder-core/agent-tools/digest-budget.mjs`、`thincoder-core/agent-tools/subagent-async.mjs`、`thincoder-core/provider/google.mjs`、`thincoder-core/provider/sse.mjs`、`test/integration/sse-first-chunk-window.test.mjs`。
- 新建：`docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs`（单测，待收口删除）、`test/integration/pending-task-no-pushback.test.mjs`。
- 登记：`test/RTM.md`、`test/rtm/loop.md`。

**清单外改动（2 处，均为已退役机制的注释残句）**

| 档 | 改了什么 | 为什么要改 |
|---|---|---|
| `thincoder-vscode/src/extension/panel-callbacks.mjs` | `onSubTurnBreak` 上方注释：`(advisor/verify/pending-task guard pushback + continue)` ⇒ `(advisor/verify guard pushback + continue)` | 这句把 pending-task 推回列为「机器单起子回合边界」的现行触发因由；机制退役后该因由已不可能发生，留着是假状态。§2 预声明的两条精确串（`_taskPushbacks` / `you still have pending tasks`）都抓不到它——判据覆盖面缺口，由审计轮发现 |
| `thincoder-vscode/webview/streaming.js` | `onTurnBreak` 注释：`(advisor/verify/pending-task guards)` ⇒ `(advisor/verify guards)` | 同族同因；该档不在 §2 预声明清扫域（域写的是 `thincoder-vscode/src/**`）但属产品源档，句子同样已不成立。两处都只改注释、零行为 |

**测试读数**

红前绿后（§2「测试覆盖」要求：单测先在未改代码上跑一次，U1 必须失败）。单测档先落盘、代码未动时跑：

```text
✖ U1 pending 清单 + 池空 ⇒ 直接收尾：done、零注入、零子回合边界
   AssertionError: pending 项不再把收尾推回去 — 'continue' !== 'done'
✖ U2 verify guard 不变：改了代码没验证 ⇒ continue 并推一条       (guardPushbacks 0 !== 1)
✖ U3 advisor guard 不变：改了代码没评审 ⇒ continue 并推一条     (advisorPushbacks 0 !== 1)
✖ U4 清单的新增 ∥ 完成 ∥ 删除仍可用，且 `_taskPushbacks` 已退场  ("_taskPushbacks" in agent: true !== false)
✔ U5 工程模式仍机械停用 task
ℹ tests 5 · pass 1 · fail 4
```

U2/U3 红在 pending 分支抢在前面（改前调用顺序就是它先走），改后两例转绿即证明「pending 不再截断 verify/advisor 两段」。U5 与退役无关，红前即绿（该门本批零改）。

改后（同一命令）：

```text
✔ U1 ✔ U2 ✔ U3 ✔ U4 ✔ U5 — ℹ tests 5 · pass 5 · fail 0   (exit 0)
node --test docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs
```

集成用例红前绿后（读法 = 把 `completion.mjs` 单档恢复改前态再跑，跑完重新落地改动并复跑）：

- 红前：`assert.equal(s.stub.requests.length, 2 …)` 实读 `3 !== 2`（收尾被 pending 提醒推回一轮）——`test/rtm/loop.md` 59-1 异常列那条红侧读数由此实测得到。
- 改后：`✔ CLI 59-1 留一条 pending 项就收尾：只花两次模型调用，请求体里零 pending 提醒 — tests 1 · pass 1 · fail 0`（`node --test test/integration/pending-task-no-pushback.test.mjs`）。

改面回归（本批改到的相邻机制，全绿；命令 = `node --test <档>`）：

| 档 | 读数 |
|---|---|
| `test/integration/sse-first-chunk-window.test.mjs`（被改档首引用） | 19-1 ✔ 19-2 ✔ · tests 2 · pass 2 · fail 0 |
| `test/integration/empty-response-retry.test.mjs`（同一完成守卫） | tests 3 · pass 3 · fail 0 |
| `test/integration/advisor-guard-reminder-cap.test.mjs`（同一档的 advisor 段） | tests 4 · pass 4 · fail 0 |
| `test/integration/turn-cap-progress.test.mjs`（回合边界/回合数） | tests 3 · pass 3 · fail 0 |
| `test/integration/digest-empty-round.test.mjs`（同回合环 + 空响应） | tests 2 · pass 2 · fail 0 |

**退役清扫读数（D14，预声明残留 = 0）**

- `_taskPushbacks`：`thincoder-core`、`thincoder-cli/src`、`thincoder-vscode/src`、`thincoder-desktop/src`、`thincoder-server/src`、`test/` **零命中**；`rg` 全仓仅剩 `docs/batches/**`（冻结过程档 + 本批单测档内的断言字符串）。`thincoder-vscode/src` 单跑同 pattern 亦零命中（§2 点名的那条读数）。
- `you still have pending tasks`：产品源档零命中，只剩 `test/integration/pending-task-no-pushback.test.mjs` 的 `REMINDER_ANCHOR` 与 `test/rtm/loop.md` 的 59-1 行（两处都是判「不再出现」用的原文锚）。
- 头注条数实测：`grep -n "callbacks.onSubTurnBreak?.()" thincoder-core/agent/completion.mjs` ⇒ 7 条（6 处调用 + 档首注释自身），与设计预期「改后 7 条、注释写 6」一致。
- 引用族 `TIMEOUT-DIGEST\.md`?\s*§2\.[1-4]`：清扫域内逐档复跑零命中（改动前 9 处 / 9 档）；`thincoder-core`、`test/`、`thincoder-cli/src`、`thincoder-vscode/src`、`thincoder-desktop/src`、`thincoder-server/src` 各跑一次均 empty。改后 8 处的落点逐行读节复核：§1.1 正文「agent.bodyIdleTimeoutMs 默认 120000ms，经 loadConfig 提升到 provider，由 effectiveBodyIdleMs 单点解析。」（3 档）、§2「超轮 digest 预算：清单行 + 路径，正文仍完整落盘。」（2 档）、§1.2「readSSE 与 parseGeminiStream 接收 idleMs 与 firstChunkMs」（3 档）——每个引用所指那节说的就是该行的事，非只对数。

**集成增量（对 `test/RTM.md`）**

新增 1 行（故事 CLI 59「pending task 不拖回合」· 属册 loop · 用例 CLI 59-1 · 证据 `test/integration/pending-task-no-pushback.test.mjs`）；改写 0、删除 0。套件规模读数 = `test/integration/*.test.mjs` 现 67 档（本批 +1），落在 ≈50–100 窗口内；用例行的规模与齐套由收口面读 `test/RTM.md` 核。

**偏差与处置（自审发现，均在本轮修掉）**

| # | 发现 | 处置 |
|---|---|---|
| 1 | 两处 vscode 注释仍把 pending-task 推回列为现行触发因由（`panel-callbacks.mjs` 的 `onSubTurnBreak` 注释、`webview/streaming.js` 的 `onTurnBreak` 注释） | 两处改到「advisor/verify」；列为清单外改动（见上表） |
| 2 | §2 要求 U4「按工具既有归一与截断规则（未 done 在前 + 末 3 条 done + 20 条截断）核」，但 §2 描述的三步（新增 ∥ 完成 ∥ 删除）构造不出后两条 | 保持三步原样，另补 ④「五条 done 只留末三条」与 ⑤「25 条 pending 只进前 20 条」两条构造；不改 §2 措辞（§2 不是我的笔） |
| 3 | 「子回合边界（#628）：六推回点」——设计预期「条数按删除后实测重写」，实测该句本已写「六」而旧调用有 7 处（旧值偏一），删后恰 6 处 | 零改；读数见上一节 |

**落地核对**

**落地核对：无** —— `docs/core/design/AGENT-LOOP.md` §6（守卫四条 + 「task 清单…完成守卫不读它」）与 §11 `D-AL30`、`docs/core/design/TIMEOUT-DIGEST.md`（§1.1 · §1.2 · §2 · §3「验证」，无「完成门」节）在本席落地后仍逐句成立；`docs/core/requirements/AGENT-LOOP.md` §2.3 末条与 §8 第 9 条同样成立。

**一处遗留措辞张力（不是我的笔，报给收口面）**：§2「退役清扫」预声明「`you still have pending tasks` 全仓零命中」，而 §2「集成增量」又要求用例断言「两次请求体都不含 `you still have pending tasks`」——后者必然在测试源码里写下该串。交付照「集成增量」落地；建议收口读作「产品源档零命中」，改的是 §2 的措辞，不是代码（§2 归 eng-designer / 主 agent 处置）。

**审计与评审轮次（终态 = clean）**

| 轮 | 谁 | 范围 | 结论 | 处置 |
|---|---|---|---|---|
| 交付发散审计 | 只读审计子代理（`explore`） | 交付实现面 vs §2 任务书 | 有偏差：PARTIAL 3 项 · SILENT-SIMPLIFICATION 0 · DOC-DRIFT 0 · OUT-OF-LIST 0 | 偏离项 ① `panel-callbacks.mjs` 注释残句 → 改；② §5 为空 → 本轮补齐（即本段）；③ U4 截断规则未构造 → 补 ④⑤；另一条「U2/U3 的 `_touchedFiles: []` 落在夹具默认值而非逐例 override」判为立得住的写法（值逐例可读），不改 |
| 代码评审 | `advisor type=code`（同步） | 实现 18 档 + 设计/需求/批档 | `VERDICT: pass` · 计数 🔴 0 · 🟡 1 · 🔵 2 | 🟡 = 批档 §5 无正文（即本段，已补）；🔵 ① 集成用例 `REMINDER_ANCHOR` 恒不命中的性质未写明 → 注释补一行「主判据是请求次数恰 2」；🔵 ② 单测 U4 末句字段断言与用例名不同口径 + 多余空行 → 补两句说明并修空行（档随收口删除，不另拆用例） |

审计轮 1 次、代码评审 1 次，均无 🔴 且无未处置项 ⇒ 终态 `clean`。

**未做 / 留待收口**

- 本批单测档 `docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs` 按 §2 在收口删除；本段读数已留，删档不丢判据。
- 收口面需复跑：`node --test docs/batches/…test.mjs` 与 `node --test test/integration/pending-task-no-pushback.test.mjs`、`assertTierPlan` 量档、全量集成跑。
- 线索（不属本批处置，也未开台账）：§2 的 D14 预声明串与集成用例原文锚互斥那条措辞，归 §2 作者。

## §6 验证与收口（父代理）

## 交付核验

| # | 需求 | 结果 | 依据 |
|---|---|---|---|
| 1 | 普通模式 pending task + 池空不再触发完成回推 | 完成 | `completion.mjs` 的 pending-task 分支与 `poolLive` import 已删；U1 断言 `done`、零注入、零子回合边界 |
| 2 | `_taskPushbacks` 残余清零 | 完成 | `task.mjs`、VSC `agent-state.mjs`、`setup.mjs` 三处已删；产品源档 grep 零命中 |
| 3 | verify / advisor 守卫与异步池行为不变 | 完成 | U2、U3 各判 `continue` 与推回计数；`poolLive` 函数体零改 |
| 4 | 章节引用漂移当批修 | 完成 | 8 处代码/测试引用改到现行节号；`§2.4（A11 ∥ A13）` 一并删；产品源档旧 pattern 零命中 |
| 5 | 用户可见入口不多起一轮 | 完成 | `CLI 59-1`：请求恰 2 次，两次请求体零 pending 提醒 |
| 6 | 清单新增 / 完成 / 删除仍可用 | 完成 | U4 三次调用核对 `agent.tasks` 条目与字段；按 17:16 裁定不碰 TUI 与返回文本 |

## 验证命令与读数

- `node --test docs/batches/2026-11-19-retire-pending-task-pushback.test.mjs`：5/5 通过。
- `node --test test/integration/pending-task-no-pushback.test.mjs`：1/1 通过。
- `node --test test/integration/browser-shared-pool.test.mjs`：3/3 通过（单独复跑）。
- `node test/run.mjs` 第一次：230/231，唯一失败为 `CLI 34-1` 的浏览器 profile 锁竞争（`EBUSY … DevToolsActivePort`），与本批改动无关。
- `node test/run.mjs` 第二次：**231/231 全绿**。
- `rg _taskPushbacks` 产品源档：零命中；仅剩 `docs/batches/**` 与本批单测档。
- 旧 `TIMEOUT-DIGEST.md §2.x` 引用：产品源档零命中；仅剩冻结批档。

## 落地核对

- 设计档所述“完成守卫只剩空响应、verify、advisor、收尾四段”已落实。
- `TIMEOUT-DIGEST.md` 原完成门整节已退场，章节顺延与正文一致。
- §2 中“`you still have pending tasks` 全仓零命中”按产品源档理解；`CLI 59-1` 为断言该串不出现，测试源码保留该字面量，代码与行为无偏差。
- 两处清单外注释改动（`panel-callbacks.mjs`、`streaming.js`）只删过时措辞，零行为；已在 §5 披露。

## 收口检查

- 文档交付门：PASS。
- 本批单测档在收口时删除；命令、失败侧与读数保留在 §5 和本节。
- 本批无新债。
