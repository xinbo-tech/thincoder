# RTM 分册 · tooling

> 本册护的机制 = 工具实现面（fetch ∥ browser ∥ ssh ∥ grep ∥ subagent ∥ timer ∥ 工具结果回路）；族表与归属判据 = docs/core/design/TESTING.md。
> 索引回指 = test/RTM.md：故事索引表（含端覆盖矩阵）∥「异常与更正」∥ 签署面只住索引；本册只装故事节与用例行。

## CLI 1. 对话里用工具，结果必须回到模型

> 目的：工具结果原样回到模型，对话能接着走；轮内完整保留，跨轮保留最近两轮的工具过程，更早轮删掉工具调用与配对结果、其余消息原序原样保留；线上不出现任务状态行。
> 节注：回指 = `docs/core/requirements/PROVIDER.md`「图像与工具回放」∥ `docs/core/requirements/CONTEXT-COMPACTION.md` §5「轮次边界的机读历史」∥ `docs/core/design/CONTEXT-COMPACTION.md` §1.1「轮次的跨轮成形」；交互组件 = `thincoder-core/session.mjs` 的 `saveSession` ⟷ `thincoder-core/session-lifecycle.mjs` 的 `applySession` ⟷ 槽 `contextHistory` ∥ `thincoder-core/agent/turn-tool-process.mjs` 的 `retentionWindowStart`；进入口 = 真 CLI 里压缩后关进程重开同一会话再问一句；六态（行序）= 1-1 正常 · 1-2 边界 · 1-3 边界 · 1-4 边界（Google 原生工具回放）· 1-5 正常（跨轮成形）· 1-6 正常（压缩检查点恢复）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 1-1 | 在 CLI 里让助手调用一次工具，然后继续同一段对话 | 会话流里有这次调用与它的结果，助手回复引用了结果，没有 400 | 无 | `test/integration/anthropic-tool-roundtrip.test.mjs` |
| 1-2 | 同一轮里让助手连续调用两个工具，再继续对话 | 两个结果都回到模型，回复正常，没有 400 | 无 | `test/integration/anthropic-tool-roundtrip.test.mjs` |
| 1-3 | 关掉进程，重开同一会话，历史回放后继续对话 | 回复接上新问题，没有 400；重开后的请求带每一轮的用户消息与助手文本、最近两轮的工具过程；第 1 轮的工具调用与结果不在线上；线上没有任务状态行 | 无 | `test/integration/anthropic-tool-roundtrip.test.mjs` |
| 1-4 | 用本地假 Gemini 端点让真 CLI 调用 read，再继续对话 | 后续请求含带原签名的 functionCall 与含文件正文的 functionResponse；回复引用正文，无协议错误 | 无 | `test/integration/google-tool-roundtrip.test.mjs` |
| 1-5 | 真 CLI 连续三轮对话（每轮用一次工具），第四轮的工具结果回来后上游拒掉那次请求（该轮不登记、进程仍在），随关进程重开同一会话再问一句 | 重开后的请求带每一轮的用户消息与助手文本、最近两轮（第 2、3 轮）的工具过程，以及未登记那一段的原文（在途 ∥ 异常段不丢）；第 3 轮及更早（第 1 轮）的工具过程不再携带；线上没有任何任务状态行；机读线上每条工具调用都有对应的结果；恢复后经 `read_history` 仍可取回更早轮的工具结果 | 无 | `test/integration/turn-history-projection.test.mjs` |
| 1-6 | 真 CLI 里让上下文压过一次（本套件由模型主动调用 `context` 工具触发强制压缩：压缩线是 1M 窗格的 600K，固定开销（system + tools）只占其中一小段，自动阈值在本套件跑不到），再关进程重开同一会话问一句 | 重开后的请求里压缩摘要排在 `system` 与累积段之后、对话首条之前，其后紧跟对话首条（A 段与会话头块都不产生独立消息，头块落在一条用户消息的内容里），只装切割点之后的轮记录、不含被摘要轮的原文；压缩不重做（重开后首请求的 system ∥ tools 前缀与压缩后一次同形，摘要调用零新增）；被摘要轮仍可从 `read_history` 取回 | 无 | `test/integration/turn-history-projection.test.mjs` |

## CLI 3. 网页抓取的后端故障不外溢

> 目的：单个后端故障不影响其它通路，无渠道时零变化。
> 节注：回指 = `docs/core/requirements/TOOLS.md`「网络」；三态（行序）= 3-1 错误 · 3-2 错误 · 3-3 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 3-1 | 让 fetch 收到 404 后，在同一会话里再搜一次 | 404 不熔断，搜索仍然打到 DeepSeek | 无 | `test/integration/web-backend-404.test.mjs` |
| 3-2 | 让后端返回 401 | 只停该后端：fetch 回落到本地直取并成功，随后 websearch 零上游命中且正常结算 | 无 | `test/integration/web-backend-404.test.mjs` |
| 3-3 | 在没有 DeepSeek 渠道的配置下跑一次 | 回执逐字不变、零 (deepseek …) 提示行、替身零命中 | 无 | `test/integration/web-backend-404.test.mjs` |

## CLI 4. 浏览器起不来的等待窗口可调

> 目的：默认 25s、可调，失败后会话仍可用。
> 节注：回指 = `docs/core/requirements/BROWSER-TOOL.md`「共享与生命周期」；三态（行序）= 4-1 正常 · 4-2 正常 · 4-3 边界。
> 池隔离前提：该档把 `HOME` ∥ `USERPROFILE` 指到临时目录——共享浏览器在场时 `navigate` 走接入而不拉起，不隔离即假绿（同前提见故事 34）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 4-1 | 设 `BROWSER_START_TIMEOUT_MS=2000` 后启动浏览器 | 失败句含 within 2s，失败后会话仍可用 | 无 | `test/integration/browser-start-window.test.mjs` |
| 4-2 | 不设该变量启动浏览器 | 失败句含 within 25s（默认窗口），不再出现 12s 时代的句子 | 无 | `test/integration/browser-start-window.test.mjs` |
| 4-3 | 真机上首个动作是 navigate | 自启段不吃动作预算；宿主无 Chromium 则该例 skip 并打印 | 无 | `test/integration/browser-start-window.test.mjs` |

★ 4-3：该例仅在宿主有 Chromium 时实跑，无则 skip——skip 不算验过（skip 也计入 tests 数，不据「15/15 绿」推定）；该行不标运行状态，某轮「已验」与否由 `node test/run.mjs` 那一次跑的输出体现（未跑不算通过 = docs/core/design/TESTING.md），故实跑之后本行无需改动。

## CLI 22. SSH 接网络设备：读得清、拿得全、判得准

> 目的：接真网络设备时输出干净、长配置取得全、慢操作不误判就绪。
> 节注：回指 = `docs/core/requirements/TOOLS.md`「SSH」；交互组件 = `ssh` 工具面 ⟷ 会话池 ⟷ 传输面（剥离 ∥ 帽窗 ∥ 四门）；进入口 = CLI 会话里让助手调 `ssh` 工具，用户看的是那一格工具结果回执；六态（行序）= 22-1 正常 · 22-2 正常 · 22-3 边界 · 22-4 正常 · 22-5 边界 · 22-6 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 22-1 | CLI 会话里让助手 `ssh connect` 到脚本化假设备（`_setSshBinaryForTest` 替掉 ssh），再 `send("show run")`：设备吐 20 000 字符、夹 CSI/OSC/退格、末行 `--More--` | 工具结果回执零 `\x1b` 残留、首行与末行俱在、注记点名中段可取回；随后 `read` 取回中段，三段拼合与设备原文逐字一致；`--More--` 字面出现 1 次 | — | `test/integration/ssh-device-readability.test.mjs` |
| 22-2 | 同一会话 `send("write memory")`：设备回显后静默 3 s 再出 `[OK]` 与提示符 | 结论 = 提示符命中 ∧ 未在静默窗交出（首屏从未在 800 ms 静默处返回）；`[OK]` 与提示符俱在返回文本里。用时只作旁证，不作断言 | — | `test/integration/ssh-device-readability.test.mjs` |
| 22-3 | 同一会话 `send`：替身按脚本在第 N 字节后停吐（同一会话内从「会吐」切到「不再吐」，`timeoutMs: 1500`） | 硬超时内返回可读句并点名未过的门（无提示符 ∥ 仍在输出 ∥ 一个字节都没回）；会话仍在 `list` 里（不静默挂起、不崩） | — | `test/integration/ssh-device-readability.test.mjs` |
| 22-4 | 会话连上只实现经典 SCP 协议的替身（收不到 `-O` 即失败），让助手 `put` 一个 1 MiB 二进制文件到 `/flash/firmware.img` | 远端副本 `sha256` 与本地相等；工具回执 = 会话冠行 + 一行状态句（含 `bytes` 与 `exit 0`）；对话里不出现文件内容（本地前 64 字节零命中） | — | `test/integration/ssh-file-transfer.test.mjs` |
| 22-5 | 同一会话 `get` 一份远端配置到项目内路径（工程模式 depth-0）：无在途号 ∥ 带在途号各一笔，再对已存在的目标补一笔不给 `overwrite` | 无在途号 ⇒ 写门拒（拒文 = 门本体）且本地档不存在；带在途号 ⇒ 落盘、`sha256` 与远端相等；目标已存在且不给 `overwrite` ⇒ 拒、原档字节零改 | — | `test/integration/ssh-file-transfer.test.mjs` |
| 22-6 | 直调 `excludeSubagentTools(父面)` 读子代工具名集；给一个「子代理」对象与一个「主会话」对象各持一个 `_sshSessions` 池，对子代理调 `discardSshSessions`；再用 `ctx.runAgent` 注入假 runner 走两次同步飞刀（一次正常返回、一次抛错），让它在内部给子代理建池 | 子代面含 `ssh`、不含 `question`（父子面数量差 = 1）；子代理自己的池被清空、主会话池条数一字不变；四种缺席面返回 0 且不抛；池挂在 `history` 载体上时也排空；飞刀成功收尾后与异常退出后，它内部那个子代理的池都为空 | 红侧 = 排除集里还有 `ssh`（子代面缺它），或清池时动到父池，或 `subagent-actions.mjs` 成功收尾那处被摘掉（SSH-5 红）、`catch` 那处被摘掉（SSH-6 红）。三处 `finally`（async spawn ∥ 阻塞路 ∥ 异步飞刀）未覆盖 | `test/integration/subagent-ssh-face.test.mjs` |

## CLI 28. 拿行号改文档不会静默改错行

> 目的：同一会话里先写过一笔、再从旧快照拿行号去改 ⇒ 当场拒（点名路径 / 上次写入行 / 漂移量 / 两条下一步），文件字节零改。改前那里是「静默改到隔壁几行、回执还写成成功」。
> 节注：回指 = `docs/core/design/EDIT-HELPERS.md`（行号锚护栏，判据单源）；机制单源 = `docs/core/design/EDIT-HELPERS.md`「行号锚」；交互组件 = 编辑族行号形（`edit` 的 `line` / `startLine`+`endLine`）⟷ 写入记账面（`lastWriteOf` / `isDirty`，`thincoder-core/tools/write-path.mjs`）⟷ 会话工具结果面；进入口 = 同一会话内两次编辑工具调用（子代理与主 agent 共用一张记账表）；一态（行序）= 28-1 错误。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 28-1 | 同一会话内先一笔 `edit`（或 `insert_after`）改到第 N 行附近，再用**旧快照的行号**调 `edit` 的 `line` / `startLine`+`endLine`，目标行落在受影响区内 | 当场拒：拒文逐字含路径、上次写入行、漂移量、两条下一步（重 `read` 与改走内容锚）；**文件字节零改**（改前后内容哈希相同）；回执不出现 `Edited …` 成功句 | 修前红 = 旧行号照旧应用、改到相邻行而回执报成功——本行断言的就是那条已退场的旧行为 | `test/integration/edit-line-anchor.test.mjs` |

## CLI 30. 读数子代理：派一个 tester 跑验证

> 目的：父侧派一个只跑不改的子代理去跑验证，拿回来的是读数（命令原文、跑者计数、失败用例名、摘要）——父侧据它自己重新判断，子代理不改任何东西。
> 节注：回指 = 需求 `docs/core/requirements/AGENT-LOOP.md`「tester」· 需求 `docs/core/requirements/REPO-GRAPH.md` F4/F6（子代理可读图 · depth-0 全动作）；机制单源 = `docs/core/design/AGENT-LOOP-SUBAGENT.md`「tester 工具面」∥「文档工具」· 工具面一侧 = `docs/core/design/TOOLS.md` ∥ `docs/core/design/REPO-GRAPH.md`「工具面」；交互组件 = 角色白名单（`thincoder-core/agent-tools/subagent.mjs`）⟷ 工具面过滤（核 `thincoder-core/agent-tools/subagent-spawn.mjs` ⟷ 端 `thincoder-vscode/src/agent/tool-table.mjs`）⟷ 家族段装配（核 `thincoder-core/agent/family-tools.mjs`）⟷ 提示词装配（`thincoder-core/prompt-overlays.mjs`）⟷ 子代理报告；进入口 = 父侧派单跑验证（核入口 + VS Code 端入口，同一用例内各取一次）∥ 父侧派单取子代理工具表；三态（行序）= 30-1 正常 · 30-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 30-1 | 父侧在工程模式经 `subagent` 派 `role:"tester"`（任务书五项），两条断言各一跑：必败 `node --test failing.test.mjs` ∥ 必过 `node --test passing.test.mjs`（两份夹具档造在临时项目根下）；同用例内再取一次两端工具面（同一份输入表 = 核内置表 + `verify` + `advisor`：核侧 = 真派单请求体减家族段，端侧 = 真跑 VS Code 端 `buildToolTable`，`vscode` 宿主模块桩掉） | 受理：回来的是一份子代理报告，无任何门的拒句；tester 请求体里的工具表无写面（无 `write` / `edit` / `apply_patch` / `git` / `verify` / `advisor`）且含 `bash` ∥ `execute`；必败跑报告带命令原文 + 跑者 `fail 1` + 失败用例名 + `exit code 1`，必过跑报告带 `pass 1` + `exit code 0`；核 ∥ 端基础集逐名相等，且核侧实得名集 = 公式快照（只读集 ∪ `{execute, bash}` − `{verify, advisor}`，再经 `SUBAGENT_TOOL_EXCLUSIONS`） | 无 | `test/integration/tester-role.test.mjs` |
| 30-2 | 父侧在工程模式经同一个 `subagent` 入口派 `role:"tester"`（真门 + 真装配），抓子代理那一发的请求体工具表；同一次派单所在父进程再取一次 depth-0 家族段（核 `assembleFamilyTools({ depth: 0, … })` 的真输出——夹具父表只喂基础集，家族段由核按 depth 在同一处追加） | 子代理的工具表里有 `doc_check` 与 `repo_graph` 两件；`repo_graph` 的 `action` 枚举逐字六值（`context` ∥ `impact` ∥ `overview` ∥ `outline` ∥ `refs` ∥ `symbol`）、不含 `scan`（读请求体里的 schema 即得）；父侧 depth-0 的 `repo_graph` 亦为同六只读动作且 `readonly: true` | — | `test/integration/tester-role.test.mjs` |

## CLI 31. 过程档内容在工具输出的命中处就标出不可作依据

> 目的：助手查一个词把批档旧话捞出来时，读输出的人当场看见「这行不能作为设计依据」——不靠模型记得去核状态档。
> 节注：回指 = `docs/core/requirements/TOOLS.md` ∥ `docs/core/design/TOOLS.md`（过程档输出标记的工具面 owner）；交互组件 = `grep` ∥ `bash` ∥ `execute` 的输出渲染 ⟷ `isExcludedRelPath` 声明谓词 ⟷ 盘上路径解析；进入口 = 用户在会话里让助手查一个词；两态（行序）= 31-1 正常 · 31-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 31-1 | 会话里对一个词跑 `grep`（默认一次、带 `includeProcessDocs: true` 再跑一次）、`bash`（脚本印同一批行：相对形 ∥ 驱动绝对形 ∥ MSYS 形）、`execute`（`code` 里 `readFileSync` 打印同两份档）、后台径再起一条 `async` 后台任务读其结算文本，VSC 端再以 `terminal` 缺省与 `"visible"` 各跑一次 `bash`；该词同时出现在一份批档、一份 `_archive` 档与一份状态档里 | `grep` 面：默认输出不含过程档正文、末行报 `[process docs: N … excluded by default …]` 且 N = 被排除的行数；取回时过程档行以 `[process doc: not a design basis]` 开头、紧随该档的层标识，末行报 `… included by request`；状态档行以层标识起首、其后仍为 `<file>:<line>: <text>`；命令面（`bash` ∥ 后台摘要 ∥ `execute` ∥ VSC 两出口）：过程档行带既有前缀、行其余部分逐字不变，状态档行零变化，输出末尾多一行汇总且 N = 实标行数；`filter` 按原始行命中（前缀不参与过滤） | — | `test/integration/grep-process-doc-mark.test.mjs` |
| 31-2 | 同一次命令面输出里只用「长得像路径、盘上不存在」的日志行；另在一个祖先链无 manifest 的目录里跑同一件事 | 该行零打标、不进汇总计数（N = 0 ⇒ 无汇总行，输出逐字节不变）；出辖目录的命中行同样零打标 | — | `test/integration/grep-process-doc-mark.test.mjs` |

## CLI 34. 多实例共用一个浏览器（首开末关 · 用者计数）

> 目的：两个（或更多）会话同时要用浏览器时——全机一台共享浏览器、各开自己的标签页；后到者被告知沿用的是哪个模式；关掉一个不带走别人在用的那台。
> 节注：回指 = `docs/core/requirements/BROWSER-TOOL.md`「共享与生命周期」；判据 = `docs/core/design/BROWSER-TOOL.md`「会话与池」；交互组件 = `thincoder-core/browser/pool.mjs`（四形判定 ∥ 用者登记 ∥ 末关）⟷ `thincoder-core/browser/session.mjs`（接线）⟷ 真工具面；进入口 = 同一临时 `HOME` 下两个真 node 进程各发一条 `browser{navigate}`；三态（行序）= 34-1 正常 · 34-2 边界 · 34-3 正常。
> 池隔离前提：该档把 `HOME` ∥ `USERPROFILE` 指到临时家目录（`browserPaths()` 落在其中）——开发机上真跑着的共享浏览器不得被用例接入。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 34-1 | 同一临时 `HOME` 下同时起两个实例，各自 `browser{action:navigate}` 一个本地页 | 命令行含 `--user-data-dir=<profile>` 且不是 helper（不含 `--type=`）的进程数 = 1；两实例都拿到 `[navigate]` + 页摘 | — | `test/integration/browser-shared-pool.test.mjs` |
| 34-2 | 首实例已在无头跑，第二实例以 `headless:false` 跑 `navigate` | 第二实例不报错、拿到 `[navigate]`；回执尾行含 `the shared browser is running headless=true (started by pid <N>)`；不含 `session is already running` | 取「无头为生效值」那一向：另一向（有头为生效值）需显示环境，判的是同一机制（模式不可热切） | `test/integration/browser-shared-pool.test.mjs` |
| 34-3 | A、B 都用过，先后 `close` | A 回执含 `1 other instance(s) still using it` 且浏览器进程仍在；B 回执含 `shared browser closed (last user)` 且进程消失、`session.lock` 不在盘 | — | `test/integration/browser-shared-pool.test.mjs` |

★ 34-1–34-3：三例都需宿主有 Chromium，无则 skip 并打印（skip 不算绿）；进程计数口径 = 「几台浏览器」而非「几个进程」——helper 进程会带着父进程的 `--user-data-dir`，按裸开关数会把一台数成十几台（实测读数见本批批次档 §5）。

## CLI 35. 会话态的读写在浏览器工具里（cookie 含 httpOnly · storage 两域自分 · 六形免审）

> 目的：调用方手里已有的会话态能原样搬进搬出——`cookies get` 读得到 httpOnly 的登录令牌（`document.cookie` 读不到那一类），`cookies set` 给什么域写什么域；`storage` 两域各写各读、值逐字往返。
> 节注：回指 = `docs/core/requirements/BROWSER-TOOL.md`「动作」（cookie/storage 与免审面）∥「数据与失败」；判据 = `docs/core/design/BROWSER-TOOL.md`「状态与剪贴板」；交互组件 = `thincoder-core/browser/session-state.mjs`（六形）⟷ `thincoder-core/browser/session.mjs`（分发表）⟷ 真工具面；进入口 = 本地夹具页回一条 `Set-Cookie: …; HttpOnly` 后逐个调 `browser`；三态（行序）= 35-1 正常 · 35-2 正常 · 35-3 正常。
> 池隔离前提：该档把 `HOME` ∥ `USERPROFILE` 指到临时家目录（`browserPaths()` 落在其中）——开发机上真跑着的共享浏览器不得被用例接入。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 35-1 | 本地 `http://localhost:<port>` 夹具页回 `Set-Cookie: <name>=<v>; HttpOnly`；同一会话先 `browser{cookies get}`，再 `browser{evaluate}` 读 `document.cookie`；随后 `browser{cookies set}` 一条 `domain:"127.0.0.1"` 的条目（当前页仍在 `localhost`），再 `browser{cookies get}` 带 `domain:"127.0.0.1"`；最后 `browser{cookies clear}` 带 `domain:"127.0.0.1"`，再带该域 `get` 一回、带 `domain:"localhost"` `get` 一回 | ① `cookies get` 的行集含该 httpOnly 名且带 `; httpOnly`，`evaluate` 回的串不含该名 ⇒ 真 cookie 面，不是 `document.cookie` 的壳；② `set` 回执点名 `127.0.0.1`、该域 `get` 读得到 ⇒ 给什么域写什么域、无开关；③ 带域 `clear` 后该域 `get` 回 `0 cookie(s)`、而 `localhost` 那条仍在 ⇒ 写 → 清 → 读回空，且清的是该域不是全清；④ 四段回执零 `****` ∥ `••••`、httpOnly 那条的值逐字相等 ⇒ 值照出 | — | `test/integration/browser-session-state.test.mjs` |
| 35-2 | 同页对 localStorage 与 sessionStorage 各写同名键（值含换行 ∥ 引号 ∥ 中文 ∥ ≥2KB 串），再各自 `storage get`；再只往 localStorage 写一个键、到 sessionStorage 取同名键 | 两域各回自己的值、互不串档；值逐字相等（JSON 转义面比对）；未写过的那域回 `not set` | — | `test/integration/browser-session-state.test.mjs` |
| 35-3 | 同一夹具页逐个调 `browser{cookies get ∥ set ∥ clear}` 与 `browser{storage get ∥ set ∥ clear}`；门面读数取 dispatch 的公共输入 `readonlyActionOf(browserTool, "browser", args)` | 六形逐条为真（门闭态走免审短路 ⇒ 零审批请求），且六形真跑成功（`cookies set` ∥ `storage set` 回读得到）⇒ 用户逐字裁掉的「不要搞鸡毛审核」有一条常驻判据 | — | `test/integration/browser-session-state.test.mjs` |

★ 35-1–35-3：三例都需宿主有 Chromium，无则 skip 并打印（skip 不算绿）；「切到该源」在 35-1 里由 `domain` 过滤面承担——`localhost` 与 `127.0.0.1` 同端口即两个源，不另起第二次启动。35-3 的免审判的是「门面按动作分类」这一交互（`browserTool.execute` 直调面绕得过门禁，所以「零审批」只能在门面读数上验）。

## CLI 41. 批量改多档：一条失败只废那一条，成了的不返工，回执逐条说清

> 目的：一次批量改多档时，某一条改不成只反馈那一条——已经改成的档留在盘上、不需要重做整批；某档最终内容被写前门拒只连坐该档；回执按调用序逐条说清哪条成、哪条败，末行给计数。改前那里是「任一条失败 ⇒ 整批抛错、盘上零字节」，用户为此改成一档一调 + 逐次回读。
> 节注：回指 = `docs/core/requirements/TOOLS.md`「文件与命令」；机制单源 = `docs/core/design/EDIT.md`「参数」∥「匹配与应用」∥「写与桥」；交互组件 = `edit` 工具的 `edits` 形 ⟷ 逐档就地写 ⟷ 写前文档门（41-1）∥ ACP 桥的批量编辑 ⟷ IDE 缓冲读写（`fs/read_text_file` ∥ `fs/write_text_file`）⟷ 帧排 ∥ `onEntryError:"collect"`（41-2）∥ 行号形条目的空串归一（`applyLineEdit` 的局部量 `target`）⟷ `deleted: true` 删行回执（41-3）；进入口 = 真 `edit` 工具调用 ∥ ACP 客户端（IDE）发起一次批量编辑；态数（行序）= 41-1 错误 · 41-2 错误 · 41-3 正常 ∥ 错误。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 41-1 | 临时项目里调 `edit` 的 `edits` 形，两段各一批：① 两档各一条 + 同档再补一条，其中一条给匹配不到的 `old_string`；② 带 `PROJECT-MANIFEST.json` 的项目里一份 `docRoot` 内的 `.md`，两条编辑让该档最终内容触发写前门（段落超长），同批另给一份 `.txt` 一条合法编辑 | ① 成了的条目都在盘上（同档两条合成一次写）、败的那档字节逐字不变（改前改后哈希相同）；回执按调用序逐条一行（`edits[1] — failed: old_string not found in beta.txt`），末行逐字 `edit batch: 2/3 entries applied, 1 failed — 1 file(s) written: alpha.txt`，全文零 `nothing written` ∥ `no files written`；② `.txt` 档照落、`.md` 档字节逐字不变，该档两条都是失败行且原因含门拒文那句，末行逐字 `edit batch: 1/3 entries applied, 2 failed — 1 file(s) written: notes.txt` | 修前红 = 任一条失败整批抛错、前面各档零字节（用户为此改成一档一调 + 逐次回读）——本行断言的就是那条已退场的旧行为 | `test/integration/edit-batch-entry-outcome.test.mjs` |
| 41-2 | 以 ACP 会话入口（`buildAcpCallbacks`）的 `toolRouter("edit", { edits })` 发起一次批量编辑，读写两侧都打到桩 IDE 对端（反向 `fs/read_text_file` ∥ `fs/write_text_file`）：IDE 里开着三档，其中第 2 条给匹配不到的 `old_string`；再跑一批全成的（同档两条 + 另一档一条） | ① 第 2 条以 `edits[1] — failed: ` 起头、另两条是桥面成功形（`OK: edited … via IDE`）；IDE 缓冲只含成功条（败的那档逐字未动）；末行逐字 `edit batch: 2/3 entries applied, 1 failed — 2 file(s) written: alpha.txt, gamma.txt`，全文零 `nothing written` ∥ `no files written`；② 全成批末行 `edit batch: 3/3 entries applied, 0 failed — 2 file(s) written: a.txt, b.txt`，同档两条只写回一次；另：盘面无新增档（桥写的是 IDE 缓冲） | 修前红 = 桥面「全过才写」：任一条失败整批抛错（前缀 `edit aborted (atomic — no files written): `）、缓冲一条都不写 | `test/integration/acp-bridge-batch-outcome.test.mjs` |
| 41-3 | 临时项目里调 `edit` 的 `edits` 形，同批三条：一份三行档上 ① `line: 2` 配 `new_string: ""` ② 同一档一条正常替换 ③ 另一档 `old_string` + `new_string: ""` + `replace_all: true` | ① 第 2 行被删、同批替换照自己的语义生效（档最终内容 = 删后 + 替换后）；② 内容形空串那条是失败行（报文点名内容形并指到行号形），该档字节逐字不变（不当成「删掉全部匹配」）；③ 回执逐条按调用序：第 1 条以 `Deleted line 2 of p.txt` 起头、第 2 条是 `Edited p.txt: replaced 1 occurrence(s)`、第 3 条是 `edits[2] — failed: …`；末行逐字 `edit batch: 2/3 entries applied, 1 failed — 1 file(s) written: p.txt`，全文零 `nothing written` ∥ `no files written` | 修前红 = 行号形空串整条被拒（`EMPTY_NEW_STRING_LINE`），用户为此绕去手写文件、写坏整档编码——本行断言的就是那条已退场的旧行为 | `test/integration/edit-batch-entry-outcome.test.mjs` |

## CLI 42. 补丁改多档：写盘段中途失败，回执说清哪几档已落盘

> 目的：一次补丁改多档、写到一半失败时，回执要说清「哪几档已经在盘上、哪一档败了、哪几档没动」——已经落盘的不回滚、不假装没发生。改前那里抛的是一句裸 `rename` 错误：没有清单、不说哪一档失败，用户只能自己一档一档去猜。
> 节注：回指 = `docs/core/requirements/TOOLS.md`「文件与命令」；机制单源 = `docs/core/design/APPLY-PATCH.md`「定位与原子性」∥「回执与记账」· 回执骨架单源 = `docs/core/design/EDIT-HELPERS.md`「批量帧」；交互组件 = `apply_patch` 提交段 ⟷ 注入径即时提交（编辑器已打开的档在暂存段就落盘）⟷ 批级记账；进入口 = 真 `apply_patch` 调用（三档补丁，其中一档的提交段必失败）；态数（行序）= 42-1 错误。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 42-1 | 临时项目里调真 `apply_patch`：三档补丁（`alpha.txt` / `beta.txt` / `gamma.txt` 各一行替换），第 1 档的目标档在 IDE 里打开着（注入径 ⇒ 暂存段即提交）；桩宿主在它落盘之后把第 2 档的目标档换成一个目录 ⇒ 第 2 档的提交段 `rename` 必失败 | 抛错正文按补丁序逐档一行（`  modified alpha.txt` ∥ `beta.txt — failed: <原因原文>` ∥ `  not committed gamma.txt`）+ 末行逐字 `apply_patch: 1/3 file(s) applied, 2 failed: alpha.txt`（报单位 = 写单位 = 档 ⇒ 末段省）；盘上 `alpha.txt` 已是新内容、`gamma.txt` 逐字未动 ⇒ 已落盘的不回滚 | 修前红 = 抛一句裸 `rename` 错误：无清单、不说哪一档失败（用户不知道哪些档已经在盘上） | `test/integration/apply-patch-write-phase.test.mjs` |

## CLI 43. 文档锚点图：一条链从一个需求走到用例入口符号

> 目的：文档各层之间的引用关系能反查——「这条决定是怎么来的」「这一节还被哪几处说着」从人工核对变成一条查询。图的边与台账行住同一个库，查询面 = 一个只读工具 `repo_graph` 六动作（`context` ∥ `impact` ∥ `overview` ∥ `outline` ∥ `refs` ∥ `symbol`），**无需手工 scan**：每次调用按 `mtime`/`size` 增量同步。
> 节注：回指 = 需求 `docs/core/requirements/REPO-GRAPH.md` F4 ∥「边界」∥「验收」；机制单源 = `docs/core/design/REPO-GRAPH.md`「表结构」∥「查询面」∥「模块拆分」；交互组件 = 门面 `thincoder-core/doc-graph.mjs` ⟷ 库与同步 `doc-graph/store.mjs` ⟷ 目标解析 `doc-graph/target-resolve.mjs` ⟷ 必读包拼装 `doc-graph/context-pack.mjs` ⟷ 真工具面 `repo_graph`（`thincoder-core/agent-tools/doc-graph.mjs`）；进入口 = CLI 会话里让助手调 `repo_graph`；六态（行序）= 43-1 正常 · 43-2 正常 · 43-3 边界 · 43-4 边界 · 43-6 边界 · 43-7 边界。43-5 号段留空：原 v1 `doc_graph` 场景已随换代退场，且无新用例承接该号。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 43-1 | 真工具调用 `repo_graph`：`action:"context"`、`query:"planning-step.mjs"`，不预先手工 scan | 工具名逐字 `repo_graph`；回执首行 `[Context Pack] thincoder-core/agent/planning-step.mjs (N 行 · js)`；命中该档所属设计档与需求档 `docs/core/design/AGENT-LOOP.md` ∥ `docs/core/requirements/AGENT-LOOP.md`；命中上游调用方 `turn-loop.mjs` ∥ `run-start.mjs`；附带整档 `read` 引导行 | 修前红 = 这类关系只能靠人一处一处读出来；本行断言的就是「一条命令复原那条链」 | `test/integration/doc-anchor-graph.test.mjs` |
| 43-2 | 真工具调用 `repo_graph`：`action:"impact"`、`depth:2` 查 `thincoder-core/agent/planning-step.mjs`；再 `action:"overview"` 查本仓 | `impact` 首行 `[Impact · depth=2] …`，含直接上游 `turn-loop.mjs` 与受影响设计档；`overview` 首行 `[Repo Overview] 源码 N 档`，含「Top Hub 源码文件」与「目录级依赖」两段 | 无 | `test/integration/doc-anchor-graph.test.mjs` |
| 43-3 | 夹具项目里 `refs` 查 `docs/design/CITE.md`；把被引的 `GONE.md` 移走后再查一次同一档 | 首次含出边 `docs/design/GONE.md` 且不出现 `[断链 missing]`；移走后再查含 `[断链 missing]` 且点名 `GONE.md` —— 全程无需手工 scan，增量同步自动跟上 | 修前红 = 文档改了或删了，引用处悄悄过期，收口面照着过期的那份判 | `test/integration/doc-anchor-graph.test.mjs` |
| 43-4 | 夹具项目里 `context` 查 `src/b.mjs`；再改写 `src/a.mjs` 加一条 `import … from './b.mjs'` 并抬高其 `mtime`，重查同一目标 | 初次不含 `src/a.mjs`（a 未引用 b）；改后含 `src/a.mjs` —— 新增依赖无需手工 scan 自动可见 | 无 | `test/integration/doc-anchor-graph.test.mjs` |
| 43-6 | 从门面 `thincoder-core/doc-graph.mjs` 出发，沿静态 import / re-export 边跟到底，收集闭包与命中 `node:sqlite` 的档；同探针另跑三次对照：从 `doc-graph/store.mjs` 出发、以及纯副作用 `import './side.mjs'` 形 | 门面闭包命中 `node:sqlite` 的档数 = 0；防退化：闭包必须真含 `roots.mjs` ∥ `target-resolve.mjs` ∥ `context-pack.mjs` ∥ `format.mjs` 四个子档（否则「零命中」可能只是探针没走到东西）；先见红①：从 `store.mjs` 出发必须命中 `node:sqlite`（证明探针看得见）；先见红②：纯副作用形 import 也入闭包且被看见 | 钉住四个子档名：拆并一层时要连同本条一起改，否则探针在空集上通过 | `test/integration/doc-anchor-graph.test.mjs` |
| 43-7 | 直接调 `hashSourceFiles`：同内容两次；再同尺寸、把 `mtime` 拔回原值后改内容，重算；再补一个不存在的档名重算 | 同一内容两次摘要相同（纯函数无隐藏状态）；同尺寸同 `mtime` 改内容 ⇒ 摘要必须变；档名缺席也进摘要（否则删/增判据档时复用旧图） | 红侧 = 有人把摘要改回 `(mtime,size)` 或改回按单档 stat 而不读内容，本条即红 | `test/integration/doc-anchor-graph.test.mjs` |

## CLI 46. 跨实例发消息：一条消息送进另一实例并起一轮，回程带请求号

> 目的：同一台机器上的两个实例（不同仓也算）能互相说话——把一段话直接送进对方会话，对方空闲就起一轮处理；对方正在跑一轮就等它跑完，绝不插进当前这一轮；对方回话靠请求号与首发对上。
> 节注：回指 = 需求 `docs/core/requirements/MULTI-INSTANCE-COLLAB.md`「跨实例消息」；机制单源 = `docs/core/design/MULTI-INSTANCE-COLLAB.md`「名册」∥「发送」∥「取件闩」∥「消息落法」；交互组件 = 名册（`thincoder-core/instance-registry.mjs`）⟷ inbox（`thincoder-core/instance-inbox.mjs`）⟷ 取件闩与消息形态（`thincoder-core/instance-inbox-watch.mjs`）⟷ 工具面 `instance_send`；进入口 = 两个真 node 进程共用同一临时 `~/.thincoder` 等价根，A 端调 `instance_send` 发给 B；两态（行序）= 46-1 正常（含在飞回合不插队与末段不可达报错）· 46-2 挂起窗取件（交互组件 = 生产取件谓词（CLI `thincoder-cli/src/tui/timer-watch.mjs` 的 `createInboxWatch` ∥ Desktop `thincoder-desktop/src/main/suspension-timers.mjs` 装配的 `busyOf`）⟷ 取件闩 `thincoder-core/instance-inbox-watch.mjs` ⟷ 窗输入队列与唤醒 ⟷ 状态栏待取提示；进入口 = 一个真 node 进程先起后台子代理进窗，再由另一实例 `instance_send` 投递，夹具不替端壳答「忙」）。
> 夹具前提：回合面与宿主定时器由 `test/integration/fixtures/cross-instance-harness.mjs` 驱动（真 CLI TUI 要 TTY、要真 provider）——`tick` = 跑掉夹具队里的定时器回调一拍（真宿主同形），`busy` = 在飞回合，`failTake` = 开轮面 reject，`advance` = 假钟推进（受阻跨阈不靠真实等待）。本行因此覆盖「名册 × inbox × 取件闩 × 消息形态 × 跨进程投递」这条链，不覆盖 TUI 渲染与真模型读法（人工走查）。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 46-1 | 两个实例 A / B 共用同一临时根（名册目录 + inbox 目录各自缝到该根）：A 调 `instance_send` 发给 B，此时 B 的 `busy` 为真；B 取件一拍 → B 置空闲再取件一拍 → 回话时带 `re` = 首发回执的 `requestId` → A 取件一拍；最后 B 再置 `busy` 真，A 发第三条、B 两拍；**末段后增一步**：上一轮中止结束后来一条，且两个补位点（回合链尾 / 模态关闭）**一次都不调用**（由夹具直驱取件闩，不依赖 TUI 中止键） | ① B 会话出现一条 `role:"user"` 消息，首行逐字 `[cross-instance message · from cli pid=<N> session=<id> cwd=<p>]`（无 `re=`）、次行为空行、第三行 = 原文，并起一轮；② A 的回执带 `requestId`，其值 = B inbox 那枚 `msgId`（文件名即该号）；③ B 的回程消息落回 A 会话，标记行逐字带 ` · re=<requestId>`；④ B 在跑一轮时 A 再发 ⇒ B 该轮回合数不变、那条只在轮结束后才起新一轮（`turns` 由 1 变 2）；另：取件成功后目标 inbox 目录零残留；⑤ **自续补位**（同「怎么做」新步）：补位点一次都不调用 ∧ 在飞一拍之后仍有一拍待跑 ⇒ 中止结束那条下一拍仍取走并起新一轮（`turns` 再 +1）；⑥ **两条新可见面各恰好一行**——注入开轮 reject ⇒ 目标侧一行丢失行且 inbox 仍空（不重投）；`nowFn` 推过 `INBOX_BLOCKED_MS` 且 inbox 非空 ⇒ 一行受阻行，空则零行；⑦ **载体不就绪也出声**——假端 `ready() === false` ⇒ 零取件（inbox 仍有件）+ `nowFn` 推过 `INBOX_BLOCKED_MS` ⇒ 恰一行受阻行且日志 `reason === "carrier"`；`ready` 转真 ⇒ 下一拍取件恰一次、起轮恰一次 | 同档末段 = 目标不可达（无此会话：调 `instance_send` 指一个从未登记的 id）⇒ 发送面当场报错并点名该 id 与「无取件面的 headless 会话不入册」，该 id 的 inbox 目录在盘上不存在（不落待取队列），A 自己的名册条目不受影响 | `test/integration/cross-instance-message.test.mjs` |
| 46-2 | 一个真 node 进程先起后台子代理进挂起窗（窗内有子代理在跑、无回合在飞），再由另一实例 `instance_send` 投递一条；该进程用**生产取件谓词**（CLI = `thincoder-cli/src/tui/timer-watch.mjs` 的 `createInboxWatch` ∥ Desktop = `thincoder-desktop/src/main/suspension-timers.mjs` 装配的 `busyOf`），夹具不得替端壳答「忙」；窗在场时跑一拍取件 → 消息入窗输入队列并唤醒窗口；再让窗先退出（非中止径），断言残项续发 | ① 窗在场（有子代理在跑、无回合在飞）⇒ 下一拍取走并起一轮（消息落窗输入队列 + 恰一次唤醒），宿主 `turn` 零直接调用；② 该轮在飞期间再投一条 ⇒ 该轮回合数不变、消息留在 inbox，轮末下一拍起新轮；③ 窗先退出 ⇒ 残项以普通回合续发恰一次、零丢弃 | 同档末段仍按 46-1 判据（目标不可达当场报错）；本行不新增异常态 | `test/integration/cross-instance-message.test.mjs` |
## CLI 49. 子代理只拿得到角色允许的工具动作

> 目的：子代理读到的工具说明 = 它真能用的能力。只读角色（explore ∥ plan ∥ consult）不因整把工具不是只读而失去真正的只读动作（git 历史、记忆检索、配置读数、进程列表），写动作既不出现在它的描述与 schema 里，直接调进来也在原执行之前被拒；设计席的「每批最多六次勘察」从一句承诺变成会拒的计数；eng 两角色能读到父会话里本批那一段被限量的历史，其余角色仍靠任务书。
> 节注：回指 = 需求 `docs/core/requirements/ENGINEERING-SYSTEM-OPTIMIZATION.md`「工具与角色」；机制单源 = `docs/core/design/TOOLS.md`「装配」∥「调度」∥ `docs/core/design/AGENT-LOOP-SUBAGENT.md`「文档工具」；交互组件 = 只读变体构造器（`thincoder-core/agent/helpers.mjs`）⟷ 运行期动作判据（`thincoder-core/agent/dispatch-gates.mjs` 的 `readonlyActionOf`）⟷ 角色装配（核 `thincoder-core/agent/family-tools.mjs` ∥ `agent-tools/subagent-spawn.mjs` ∥ 端 `thincoder-vscode/src/agent/tool-table.mjs`）⟷ 工具面（`doc_graph` ∥ `ledger` ∥ `team_ledger` ∥ `batch` ∥ `read_history`）⟷ 子代理报告；进入口 = 主会话经 `subagent` 派单（子代理调用工具并把结果带回）∥ 设计席自己经内部通道派勘察；三态（行序）= 49-1 正常 · 49-2 边界 · 49-3 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 49-1 | 父侧在工程模式经 `subagent` 派 `role:"explore"`（任务书五项），本地脚本化假 Anthropic 端点在子代理首回合派三条真调用：`git log`（夹具仓有一条提交）∥ `settings list` ∥ `process`（不带 action）；同用例再从子代理请求体读它实际收到的四族 schema；随后以「原 execute 挂观察壳」的同一构造器造四族只读变体，逐个直接 execute 写动作（`git commit` ∥ `memory put` ∥ `settings set` ∥ `process kill`） | ① 三条只读调用真跑成功并回到父侧报告（提交原文 / 配置键 / `PID` 各自出现）；② 子代理 schema 面：`memory` = `search` ∥ `list`、`settings` = `list` ∥ `get`、`process` = `list`、`git` 含 `log` ∥ `show` ∥ `diff` 且不含 `commit` ∥ `push` ∥ `reset` ∥ `add`，四族均不出现写专用参数（`message` ∥ `name` ∥ `tags` ∥ `mode` ∥ `dest` ∥ `title` ∥ `content` ∥ `pid` 等）；③ 四次直接 execute 全拒，拒句点名动作并说清是只读面，**原 execute 一次都没跑**（观察壳零记录），仓内提交数仍为 1；④ tester 不顺扩：整把只读集不含 `git`，只读变体面才含 | 无 | `test/integration/tool-role-fitting.test.mjs` |
| 49-2 | 未建图的夹具仓：经同一入口派 explore 子代理去 `repo_graph overview`，读它那一发请求体与报告；再直接 execute 只读变体的 `scan`；最后往台账库路径写入坏档，重跑一次查询 | ① 子代理收到的 `repo_graph` 枚举逐字六值（`context` ∥ `impact` ∥ `overview` ∥ `outline` ∥ `refs` ∥ `symbol`）、不带只服务旧 `scan` 的 `scope`；② 未手工 scan 时 overview 自动增量建图并出结果（回执含 `[Repo Overview]`），既不冒充空图也不要求父代先扫；③ 直接 `scan` 仍拒且拒句给出可用取值集；④ 坏档 ⇒ 读取失败原样抛出，绝不落成空图或未建图 | 无 | `test/integration/tool-role-fitting.test.mjs` |
| 49-3 | 建批走真入口（`batch create`），父会话摆两条消息（一条在本批起点之前、一条在之后）；派一发 eng-designer 取它的 `extraTools` 与窗口读数；再由**设计席自己的** `subagent` 变体连续派六次 explore，第七次同样的派单；随后换一个 designer child（`round:"fix"` 重派）再派一次；末段取一次 explore 的 `extraTools` 与家族段 | ① 第七次勘察拒且拒句点名「6 explore spawns per batch record」；② `round:"fix"` 的重派**不归零**（仍拒）——计数挂在 depth-0 根 agent 上；③ eng-designer 拿到的 `read_history` 只读本批窗口（起点之后那条读得到、起点之前那条读不到），`limit` 必传且 `51` 被拒（上限 50），`path` 直接拒；④ 未绑定角色（explore）既无 `extraTools` 里的历史工具，家族段里也不出现 `read_history` | 无 | `test/integration/tool-role-fitting.test.mjs` |


## CLI 50. 三档模式切换、极简提示词与知识查询

> 目的：同一互斥 mode 驱动命令、槽恢复和下一轮提示词；tiny 收窄自动注入并查询同一知识正文，完整档保持原语义。
> 节注：回指 = `docs/core/requirements/PROMPT-SYSTEM.md` ∥ `docs/core/requirements/CONFIG.md` F13 ∥ `docs/core/requirements/SESSION.md` ∥ `docs/core/requirements/CONTEXT-COMPACTION.md`；机制单源 = 对应同名设计档；工具描述书写口径 = `docs/core/design/TOOLS.md` §1.3「工具描述的书写口径」；组件 = CLI 命令/会话槽 ⟷ prepareRun ⟷ 母版装配 ⟷ knowledge 资源 ⟷ 有效窗口；进入口 = 真 CLI 命令与本地脚本化模型端点；九态 = 50-1 正常 · 50-2 正常 · 50-3 边界 · 50-4 正常 · 50-5 正常 · 50-6 正常 · 50-7 正常 · 50-8 正常 · 50-10 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 50-1 | 真 CLI 起会话后执行 `/tiny` 切档进极简会话并发下一轮本地脚本化模型请求，再按槽文件恢复重开一个 agent 发一轮，读回两发请求体的 system 段与工具面；本行判的是母版装配 × 锚展开器的极简支 × 工具面三者同轮协作——母版供给一句常驻查询指引与一句锚形说明，锚展开器只认独占一行的锚（留锚行、删主题正文，行内标记按正文留着），工具面照旧给出 `knowledge` | ① 命令矩阵与槽 mode 一致，恢复后仍为 tiny；② 极简档常驻面含 `## Knowledge topics`，且触发句在英文原句 `When the method or a tool convention is unclear, query before acting` 上逐字命中（需求 §4 末条的中文口径即此句），项目规则仍保留；③ 极简档不内联主题正文而留锚行：`tiny.system` 里独占一行的 `{{knowledge:<id>}}` 锚的 id 集合与母版（本场景槽文件原文的锚）相等，空集判红——某个主题被误内联，它的锚行被正文替换，集合立刻少一个 id；抽样的 id 经 `knowledge` 工具 `get` 取回正文非空（正文存在且可取，缺席才是行为而不是空转）；④ 极简档不自动注入文档/记忆，且会话头块里没有依赖大纲那两段（`mode: tiny` 由会话头块供，与 normal 档同一个载体）；同一轮 normal 侧各断一条正向读数（相关文档 1 段、相关记忆 1 段）——正向那一半缺了，极简档的零量断言就是空转；⑤ 完整档同一节也在场（极简档删的是主题正文，不是这个入口），且 normal 档的依赖大纲只出现在会话头块那一处（不另成消息）；⑥ 极简档正文含 `{{knowledge:<id>}}` 标记字面原样（该节首句那句），完整档同一节首句也在场，且装配不抛错——行内标记按正文处理，只有独占一行才算锚 | 回指 = `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」末条（读到 `{{knowledge:<id>}}` 的模型据此知道它是可查询的主题引用，不是残留占位符） | `test/integration/tiny-mode.test.mjs` |
| 50-2 | 主代理与子代理分别调用 knowledge list/search/get，并查询未知主题、无匹配及纯查询主题 | 三档均有 knowledge；search 只定位、get 取完整主题；错误显式；纯查询主题不进入任何模式的提示词 | 无 | `test/integration/tiny-mode.test.mjs` |
| 50-3 | 从真实 `thincoder-cli/src/tui.mjs` 入口装载完整 TUI 模块图 | startTUI 可用；cmd-advisor 不再引用 cmd-eng 已退役的 writeSessionFile 导出 | 回指 = `docs/cli/requirements/CRASH-REPORTS.md` F-CR1；旧实现由真实启动 SyntaxError 复现 | `test/integration/tiny-mode.test.mjs` |
| 50-4 | 极简会话与完整会话各发一轮本地脚本化模型请求，读回请求体的工具面；同一极简会话里 `knowledge get tool-bash` 取一次展开面；再在极简会话内经 `consult_start` 起一次 consult 子代理，读它那一发请求体 | ① 极简档工具描述保留锚行、无展开面正文（`Output format:` ∥ `There is NO TTY` 均不在场），且等于母版留锚的目标文本；② `knowledge get` 返回的正文逐字等于展开面原文；③ 完整档的 bash 描述 = 常驻面与展开面正文在锚处拼合，且展开面正文逐字等于 `prompts/knowledge/tool-bash.md` 的**正文**（首行 `aliases:` 声明不计入正文；不与批起快照的旧文比对）；④ 同一极简会话里 consult 的 `doc_check` 描述取完整档，主链仍取极简档；⑤ 工具数量与 schema 键集不缩水；⑥ 极简档与完整档请求体的每份工具 `input_schema` 逐字相等（含 `action` 枚举取值） | 无 | `test/integration/tool-description-tiers.test.mjs` |
| 50-5 | 真 CLI 工程会话经 `/eng` 落槽后发一轮本地脚本化模型请求，读回请求体的工具面与 system 段 | 十一把入口工具仍带 `ledger`（带本地定位参数的十把另带 `project`，`ssh` 只按 `get` 判）且 `required` 逐字不变；两键 `description` 以身份句起首，其后只接本工具差异（`memory` 至多三句、`ssh` 一句），不重述完整口径；描述面的 CJK 段逐条命中设计 `docs/core/design/TOOLS.md` §1.3 登记的保留面，且表内每条都在渲染面真在场（表由用例声明一次，未登记即红、表内缺失也红）；带 `enum` 的参数描述不按 `enum` 顺序连续复列该参数取值；完整口径在工程会话的 system 段只出现一处，工具描述里不重述；写门十一把的 `input_schema` 在 normal 与 engineering 两档逐字相等 | 无 | `test/integration/tool-description-tiers.test.mjs` |
| 50-6 | 真 CLI 用 2000K 窗模型起会话（大于三档缺省上限 ⇒ 档位上限是有效窗口），先经 `context` 工具 stats 读一组分母；`/tiny` 后发一轮本地脚本化请求再读同一组；再 `/normal` 后重读 | 三档各按档位上限封顶：tiny 封 512K、normal（与 engineering）封 1024K；`/tiny` 后 stats 首行分母 ∥ 请求预算窗口 ∥ 状态行百分比分母都换成封顶后的 524,288，压缩线随之下降；切回 normal 后三处读数回到 1,048,576；两档工具面与项目规则块不变 | 红侧读数 = 档位上限不生效（窗口恒等于模型窗口）：切进 tiny 后三处读数与压缩线全部不变 | `test/integration/tiny-mode.test.mjs` |
| 50-7 | 真 CLI 工程会话经 `/eng` 落槽后发一轮本地脚本化模型请求，读回请求体的工具名集合；再在同一会话上配上 `agent.consultModels` 发一轮 | ① 工程模式主链工具名集合既无 `task` 也无 `plan`；② 空池既无 `consult_start` 也无 `consult_stop`；③ 池非空时两工具都在表内（工程模式不因模式位隐藏会诊面） | 无 | `test/integration/tool-description-tiers.test.mjs` |
| 50-8 | 一份夹具母版里同一真实标识两形同存：一处独占一行、一处夹在句子里；同一份母版分别喂 `expandKnowledgeTopics` 的完整档与极简支，读回两份结果 | ① 句子里那处两档都按正文原样在场，不展开；② 独占一行那处完整档换成该主题正文（`doc-lookup` 全文），锚字面不留；③ 极简档该行原样留着、该正文不在场；④ 两档都不抛错 | 无 | `test/integration/tiny-mode.test.mjs` |
| 50-10 | 直接调 `expandKnowledgeTopics` 与工具描述薄壳 `expandToolDescription`：完整档与极简档各喂一份含 `expand=lazy` 锚行的夹具母版、一份不带键与 `expand=inline` 并列的母版、以及 `expand=leez` 与 `bogus=lazy` 两条坏键行 | ① `expand=lazy` 的锚行在完整档逐字在场、该主题正文不在场，完整档残余扫描不把它判成坏锚；② 不带键与 `expand=inline` 的两行都内联主题正文，完整档里这两处锚字面不留；③ `expand=leez` 与 `bogus=lazy` 在完整档抛错，错误文本含作者写的那一行，极简档把两条锚行原样交回且不抛错；④ 工具描述面同判：不带键内联、`expand=lazy` 在完整档与极简档逐字在场且不内联、坏键在完整档失败；⑤ 键段至多一对：`expand=inline expand=lazy` 在完整档点名报错，不静默选边 | 回指 = `docs/core/requirements/PROMPT-SYSTEM.md` §5「知识主题与单源」末条 ∥ `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」 | `test/integration/tiny-mode.test.mjs` |


## CLI 52. ACP workMode 与 PLAN 分离

> 目的：ACP 的工作模式三档使用 workMode，session/set_mode 继续只表示 PLAN/NORMAL。
> 节注：回指 = `docs/cli/design/ACP-CLIENT.md`「会话身份与配置」；组件 = ACP stdio ⟷ sessionConfigOptions ⟷ set_config_option ⟷ 会话槽；进入口 = session/new、set_config_option、load/resume；两态 = 52-1 正常 · 52-2 错误。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 52-1 | 经真 ACP stdio 新建会话，写 tiny/engineering，再 load/resume | new/load/resume 的 workMode 快照一致；合法值落槽并全量通知；PLAN 的 currentModeId 不被工作 mode 污染 | 无 | `test/integration/acp-work-mode.test.mjs` |
| 52-2 | 写非法 workMode，再读取当前配置与通知 | 非法值零状态变、零通知；合法快照保持原值 | 无 | `test/integration/acp-work-mode.test.mjs` |

## CLI 53. knowledge 检索有界（宽词查询不吞窗口 · 0 命中指路）

> 目的：search 的返回受主题数与字符数双上限约束并如实披露截断；全虚词查询与 0 命中都给出可执行的下一步，带首尾标点的查询剥掉标点后命中的是同一个词。
> 节注：回指 = `docs/core/requirements/PROMPT-SYSTEM.md` §6「按用户给出的关键词查找相关主题，并返回有界定位片段」∥ 同节末句「查询不到时如实返回无匹配」∥ §9.2「未知主题与无匹配有明确结果」；机制单源 = `docs/core/design/PROMPT-SYSTEM.md` §6「knowledge 工具」；组件 = knowledge 检索链（`thincoder-core/tools/knowledge.mjs` 的 `execute` search 支）⟷ 主题加载与别名剥离（`thincoder-core/prompt-files.mjs` 的 `readKnowledgeEntries`）⟷ 三档工具表（tiny ∥ normal ∥ engineering）⟷ 真 CLI 会话的模型请求体；进入口 = 真 CLI 起 tiny 档会话，本地脚本化模型端点首回合派四次 `knowledge` 调用（`{action:"search", query:"the"}` ∥ `{action:"search", query:"the evidence"}` ∥ 一次 0 命中查询 ∥ `{action:"search", query:"doc?"}`），读第二回合请求体里带回的这四条工具结果；单态 = 53-1 正常。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 53-1 | 真 CLI 起 tiny 档会话（`handleTinyCommand` 落槽后掀下一轮），首回合一次派四条 `knowledge` search 调用：全虚词 `the` ∥ 含虚词的宽词 `the evidence` ∥ 必然 0 命中的查询 ∥ 带首尾标点的 `doc?`；读第二回合请求体里回到模型的四条工具结果 | ① 全虚词查询在工具门口显式失败，报文点名 `query` 且给下一步，回执里零个主题片段；② 宽词查询的紧凑 JSON ≤ 6,000 字符、返回主题数 ≤ 10，外层报 `matched` ∥ `shown` ∥ `truncated` 且 `matched > shown`、`truncated: true`；③ 0 命中回执点名两条下一步（换单个英文关键词 ∥ 先 `list`），且不伪造主题；④ 标点查询 `doc?` 的回执不是零命中回执，而是一份 `matched > 0` 的紧凑 JSON，外层 `matched` ∥ `shown` ∥ `truncated` 三键齐备 | 无 | `test/integration/knowledge-search-bounded.test.mjs` |

## CLI 55. git commit 携未跟踪路径 ⇒ 当场拒并点名（不给原始 pathspec 报错）

> 目的：`commit` 携 `path` 时若请求里有一个从没进过索引的档，git 只回一句 `pathspec '…' did not match any file(s) known to git`——读起来像路径打错。工具因此在调用 git 之前逐条预检，一次性拒并点名未跟踪的那几个，给两条出路（先 `git add`，或不带 `path` 全量提交），且一次拒即零提交。
> 节注：回指 = `docs/core/requirements/TOOLS.md` §2「git 全动作非交互」∥ §1「工具失败必须带可读原因」；机制单源 = `docs/core/design/TOOLS.md` §4.1「commit 携 path 的未跟踪预检」；组件 = git 工具的 `commit` 分支（`thincoder-core/tools/git.mjs` 的 `case "commit"`）⟷ `runGitStrict` 的 `ls-files -z --with-tree=HEAD` 探针 ⟷ 工具描述面（`thincoder-core/prompts/knowledge/tool-git.md` 的 commit 一条）⟷ 真 CLI 会话的模型请求体；进入口 = 真 CLI 起会话，本地脚本化模型端点派 `git` 的 `add` ∥ `rm` ∥ `commit` 调用组合；单态 = 55-1 正常。其余放行面（已 `git add` 的新档 ∥ 暂存删除的档 ∥ 目录路径）目前只在一次性单测里覆盖，尚无永久用例。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 55-1 | 真 CLI 起会话，在仓内造一个未 `git add` 的新档与一个已跟踪档，派 `git` 的 `commit` 携这两个路径；再单独派一次只携未跟踪档的 `commit` | ① 两次都以可读原因拒绝，报文点名未跟踪的那几个路径，并给「先 `git add`」与「不带 `path` 全量提交」两条出路；② 报文里不出现原始 `pathspec '…' did not match any file(s) known to git`；③ 拒绝后 `git log` 条数不变——该新档与其余档都没进提交（全有或全无，含已 staged 的改动） | 回落分支不构成拒：探针 `ls-files` 非零退出（路径规格语法错、HEAD 尚未出生）⇒ 该路径不判、由 git 报它自己的错 | `test/integration/git-commit-untracked-path.test.mjs` |

## CLI 60. 检索与浏览默认不给过程档，取回时说清排除了多少

> 目的：过程层（批档、归档件）是执行记录而不是设计依据——默认不让它挤进检索与浏览结果；真要它时显式取回，输出说清这一批被排除/取回了多少，读者不必猜结果集被裁过。
> 节注：回指 = `docs/core/requirements/DOC-SYSTEM.md` §2 FR10 ∥ §3 N5；判据 = `docs/core/design/DOC-SYSTEM.md` §3.2「取回」；工具面形态 = `docs/core/design/TOOLS.md` §7.1；交互组件 = 四个浏览类工具的执行体（`thincoder-core/tools/search.mjs` 的 `grep` ∥ `glob` ∥ `ls`，`thincoder-core/tools/tree.mjs` 的 `tree`）⟷ 判据单源 `isExcludedRelPath` ⟷ `read` 的点名读面；进入口 = 用户在会话里让助手查一个词、列一个目录、看一眼目录树；两态（行序）= 60-1 正常 · 60-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 60-1 | 临时项目里设计档与批档同含一个词，`grep` ∥ `glob` ∥ `ls` ∥ `tree` 各走一次默认与一次 `includeProcessDocs: true`；另在上一级目录跑一次 `ls` | 默认：四个工具的输出都不含过程档正文/条目，末行报 `[process docs: N …excluded by default…]` 且 N = 被排除的行或条目数；取回：同一查询出现正文/条目，`grep` 行首带既有 `[process doc: not a design basis]` 前缀，末行报 `…included by request`；过程层记下的隐藏不占配额；上一级 `ls` 里过程层目录仍在、目录行不产生报数 | 无 | `test/integration/process-doc-default-exclusion.test.mjs` |
| 60-2 | 按名 `read` 一份批档 | 编号正文之前单起一行 `[batches]`，正文照常读到，且不产生报数行——点名读是显式请求，不存在「只能被排除、读不到」的档 | 无 | `test/integration/process-doc-default-exclusion.test.mjs` |

## CLI 61. 文档命中自带层标识，改声明就跟着变

> 目的：结果里每一份档自带它所属的层，读者不必回查 `docRoot` 就知道这一条来自需求、设计还是标准层；把某个根改到别处，标识随之变，代码一行不改。
> 节注：回指 = `docs/core/requirements/DOC-SYSTEM.md` §2 FR9；判据 = `docs/core/design/DOC-SYSTEM.md` §3.1「层标识」；投影接口 = `docs/core/design/MANIFEST.md` §2.13；交互组件 = 层投影（`thincoder-core/declaration.mjs` 的 `docLayers` ∥ `docLayerOf`）⟷ 工具输出面（`grep` ∥ `ls` ∥ `read`）；进入口 = 用户在会话里让助手查一个词或读一份档；两态（行序）= 61-1 正常 · 61-2 边界。

| 编号 | 怎么做 | 怎么算通过 | 异常 | 证据 |
|---|---|---|---|---|
| 61-1 | 夹具项目声明 `requirements` ∥ `design` ∥ `modules`（根嵌在 `design` 根内）∥ `batches` ∥ `standards`，`specs` 显式 `null`；分别 `grep` 设计档、模块档、标准档，`ls` 设计目录，`read` 模块档 | 设计档行以 `[design]` 起首；模块档行以 `[modules]` 起首（最长声明根前缀优先，不被外层的 `design` 吃掉）；标准档行以 `[standards]` 起首；`ls` 的档行带层、目录行不带；`read` 的编号正文之前单起一行层标识 | 无 | `test/integration/doc-layer-label.test.mjs` |
| 61-2 | 只改 `PROJECT-MANIFEST.json`：`docRoot.design` 搬到另一目录，再跑同一查询与同一次 `read` | 原来标 `[design]` 的那份档改标 `[unlayered]`（不落在任何声明根下），同一份声明里没动的 `modules` 层标识不变，代码零改 | 无 | `test/integration/doc-layer-label.test.mjs` |



