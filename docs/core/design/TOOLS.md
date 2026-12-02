# 工具系统（TOOLS）· 设计

> 需求 = `docs/core/requirements/TOOLS.md`。

## 1. 装配

tools/index.mjs 与 agent-tools.mjs 提供核注册；family-tools.mjs 按 depth/mode/role 组合；宿主 extraTools 提供 ide 等结构差异。主链（`agent/setup.mjs`）与评审环（`advisor/loop.mjs`）在调用 `toOpenAISchema` 前按工具名 UTF-16 码点确定性排序（`sortToolsByName`），消除插件/MCP 注册顺序抖动导致的 KV Prefix Cache 失效。

DESC(name) 从 tool-docs 加载唯一描述。schema 与描述按当前只读变体收窄。

DESC 读的是母版原文，不清包含锚；分档展开在 schema 装配处发生：`toOpenAISchema(tool, mode)` 按 mode 拼接描述，完整档把锚替换成展开面，极简档把锚行原样留下、展开面正文不在场（`docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」）。

装配顺序是先在 schema 装配处展开锚、再跑 `applyPromptInjections`：注入值由端侧提供，顺序倒过来会把注入值当主题锚再展开一次。

mode 是必填参数：缺它或取值不在 tiny / normal / engineering 之内即抛错并点名该参数。不给缺省值——缺省会让一次运行悄悄用上另一档的文本，而错处要到模型按错文本行事时才显形。

因此 `tools.map(toOpenAISchema)` 这种直接把函数交给 `map` 的写法不成立：`map` 的第二手参（下标）会被当成 mode，首个元素即因取值非法而抛。

档位一律写在第二实参位，逐点的真形见下表：主链那一行的档位值是会话 mode 与 consult 的合取，`toolMode` 在 prepareRun 里先绑出；其余面的作用域里没有会话档位，直接填 `"normal"`。

各调用表达式传哪一档（`thincoder-vscode/src/tools/index.mjs` 只 re-export，不是调用点）：

| 调用点 | 表达式 | 传哪一档 | 依据 |
|---|---|---|---|
| `thincoder-core/agent/setup.mjs` 的 prepareRun | `tools.map((tool) => toOpenAISchema(tool, toolMode))` | 会话现读 mode（`resolveWorkMode(agent.config?.agent)`）；`agent._role === "consult"` 时取完整档 | 主链按档装配（PROMPT-SYSTEM 设计档 §5） |
| `thincoder-core/advisor/loop.mjs` 的 `advisorToolsFor` | `tools.map((tool) => toOpenAISchema(tool, "normal"))` | 完整档 `normal`，不读会话 mode | `requirements/PROMPT-SYSTEM.md` §9.1「完整档工具描述和 consult/advisor 独立基底不被极简装配改写」；与 PROMPT-SYSTEM 设计档 §4 同一口径 |
| `thincoder-server/src/agent/chat-env-tools.mjs` 的 `createEnvTools` | `ENV_TOOL_NAMES.map((name) => core.toOpenAISchema(toolOf[name], "normal"))` | `normal` | 环境工具面不经极简装配，可见文本与改造前一致 |
| `bench/check/toolcall.check.mjs` | `builtinTools.map((tool) => toOpenAISchema(tool, "normal"))` ∥ `toOpenAISchema(readImageTool, "normal")` | `normal` | 对照面 = 产品面实面逐字，对照文本 = 改造前全文 = 完整档装配 |
| `bench/toolcall/variants.mjs` | `builtinTools.map((tool) => toOpenAISchema(tool, "normal"))` ∥ `tools.push(toOpenAISchema(readImageTool, "normal"))` | `normal` | 同上 |

consult 子代理与主链共用 prepareRun（`thincoder-core/agent-tools/consult.mjs` 以 `role: "consult"` 建子代理，再由 `thincoder-core/agent/run-start.mjs` 进同一条装配链），所以它的工具描述档位在 prepareRun 里按 `agent._role === "consult"` 取完整档，与系统提示词用的会话 mode 分开取——否则极简会话内的 consult 被极简档改写，就与 `requirements/PROMPT-SYSTEM.md` §9.1 当场矛盾。

分档装配只覆盖主链工具面：consult 虽在主链装配，取的是完整档、不随会话档位变化；advisor、server 环境工具面、bench 的对照面同样不随会话档位变化。

角色与模式收窄在 `thincoder-core/agent/family-tools.mjs` 组合。`tester` 的工具表 = 只读集 ∪ `{execute, bash}` 减 `{verify, advisor}`，表内无写工具（该档注释「tester's tool table (read-only set ∪ execute/bash − {verify, advisor}) holds no write tool」）。

「只跑不改」是角色纪律，不是文件系统隔离——`bash` 仍能写，这是有意的。

工程模式固定段不带 `plan` 也不带 `task`，深度两支同结论（`engineering ? [timerTool, knowledgeTool, …] : [taskTool, planTool, timerTool, knowledgeTool, …]`）。

守卫按 `engineering` 模式位判、不按深度判：工程子代理的该位同为真（`thincoder-core/agent-tools/subagent-spawn.mjs` 落 `engineering: true`，`thincoder-core/agent/setup.mjs` 原样交给 `assembleFamilyTools`），判模式位一次就覆盖两个深度。

plan 留在工程模式之外：工程模式的计划面就是批次记录 §2 与设计档，表内再来一份计划，同一个问题就有两个答案。普通模式下的 `plan` 工具（`thincoder-core/agent-tools/plan.mjs`）提供结构化审批闭环：`action="enter"` 开启只读规划态并经 `syncPlanSlot` 写入 A 段 `plan` 稳态槽（`PLAN_MODE_POLICY`，不再每 2/5 轮往消息流刷 reminder，且工具 schema 保持不变以护住 KV Prefix Cache）；`action="exit"` 须携带以 `# <Title>` 起头的完整 Markdown `plan`，先经 `ctx.onOutput` 流式输出全文再走三端共用的 `ctx.onQuestion` 审批卡（`Approve & implement` / `Keep planning (revise)` / 自由修订意见 / 取消），仅用户明确批准时退出 `planMode` 并清空 `plan` 槽，退回修改、取消或无交互 UI 均保持只读不放行；Desktop `agent-bridge.mjs` 与 VSC `panel-turn-loop.mjs` 在工具结算后同步推送旗标刷新工具栏徽标。

task 只在普通模式入表（tiny 与 normal 走同一支）：它是会话内的轻量进度与微步清单，追踪权威仍是批次记录与台账；工程模式已有批次记录与台账，不提供 task。运行期治理由 `thincoder-core/agent/task-lifecycle.mjs` 统一承接（见 `AGENT-LOOP.md` §6 与 §7.3–§7.4）：
- 未更新轮数只供独立规划步提示，不向执行期或收尾注入陈旧提醒。
- 规划步可经末尾 `<task_sync>{...}</task_sync>` 标签静默同步清单；task 更新不附 context nudge。
- 全员 `done` 时自动清表；未闭项按实际状态保留，不触发 sweep 或额外模型轮。

提示词面同此结论：`thincoder-core/prompts/discipline-engineering.md` 的追踪条只留批档与台账的权威；`thincoder-core/prompts/knowledge/tool-task.md` 的模式句写明工程模式不提供 task、普通模式可用。

那句模式说明的读者是普通模式会话与维护者：该知识主题随 task 的工具描述装配（`thincoder-core/tool-docs/task.md` 的 `{{knowledge:tool-task}}` 锚），task 不入表时描述不进上下文。工程模式要读到它得主动用 `knowledge` 工具取这个主题，默认上下文里没有它。

### 1.1 宿主侧对描述母版的行级改写

宿主对某端不存在的动作做的行级剔除跑在装配之后、对拼好的描述生效：`thincoder-vscode/src/agent/tool-table.mjs` 的 `stripPanelActionLines`（`description.split("\n").filter((l) => !l.startsWith("- action:'panel'")).join("\n")`）经 `toOpenAISchema` 的 `descriptionPostProcess` 钩子作用在装配完的那份描述上。

顺序不可倒：锚展开先发生，剔除在它之后；倒过来，展开面里的端面行原样回到 VSC 描述，带上端面没有的动作。

`thincoder-core/prompts/knowledge/tool-subagent.md` 的 `- action:'panel'` 一行按内容归属属动作细则，落在展开面，不进常驻面；剔除点因此落在装配之后。

展开文法与失败语义单点在 prompt-files.mjs（PROMPT-SYSTEM 设计档 §2）：锚独占一行、重复标识失败、未解析失败，与提示词母版同一套。

### 1.2 写门参数的说明面

写门挂在十一个入口工具上（`write` / `edit` / `insert_after` / `apply_patch` / `delete` / `hashline_edit` / `file_ops` / `bash` / `execute` / `memory` / `ssh`）：十一把的 schema 都带 `ledger`，除 `ssh` 外的十把另带 `project`；`required` 不因档位或工具变化。

`ssh` 不带 `project` 是因为它写的是远端主机，本机项目根对这笔写入没有语义——它的写门只按 action 判（`get` 往本机落盘）。缺键不是待补的缺口：补上它就动了参数 schema 的键集。

参数说明只写这一笔要传什么：`ledger` = 本笔调用服务的在途台账号（`"#N"` 或 `"N"`），`project` = 带 `PROJECT-MANIFEST.json` 的项目根。三处每工具差异留在参数行内，因为它们改的是「这一笔该传什么」：`memory` 只有落 project 层的写型 action 要号、`ssh` 只有 `get` 要号、`project` 是纯声明不改执行目录。

这两行身份句的文本单点在 `thincoder-core/tools/write-gate-params.mjs`；`thincoder-core/tools/shared.mjs` 只转出同一常量，八处导入档的导入面不动——文本单点与导入面分开，改口径只改一处，消费面不跟着改名。

完整口径只在工程纪律段讲一次（`thincoder-core/prompts/discipline-engineering.md` 的写门参数一节）：哪一档生效、哪些工具必带、缺什么怎么被拒。参数行不重述它——每个入口工具各带一份近乎逐字的副本，改一处口径就要改每一处，漏一处就是两套规则在跑。

口径不进公共段：tiny 档不加载工程纪律、写门也不生效，公共段会为一条用不上的规则付常驻开销；反过来参数行必须自带身份，极简档里没有工程纪律段可看。

### 1.3 工具描述的书写口径

工具描述有两个面，各写各的那份：

- **工具描述母版**（`thincoder-core/tool-docs/<tool>.md`）说明用途、参数、路由、副作用、错误和限制；常驻面只写用途一句话，其余进展开面（需求 `docs/core/requirements/TOOLS.md` §1「通用契约」；装配面见本档 §1）。
- **参数行 `description`** 只写这一笔要传什么，加一句填错的后果。写门两参的身份句只答「这一笔该传什么」，完整口径不进参数行（本档 §1.2）。

**语言一律英文；协议字面与回执值分开处理。** 一次调用渲染多把工具、每把工具有多个参数，中英混排让同一次调用读起来像两套作者写的规则。描述面的散文一律英文；描述里引用的协议字面与运行时回执值保留原文——它们是模型必须逐字写出、或必须在回执里认出的值，翻译即改行为。保留面见下条登记。

**句子短，一句一条规则。** 一个事实只说一次，规则写完不再举例复述。省字是副产品，目标是让模型一眼看出该填什么。不设字符数上限：句长按可读性判，一条规则说完即止；卡一条字符线只把一句话挤成两截。

**祈使句优先，不复述参数名。** 写 `Must be a Unix timestamp`，不写 `The value of this field must be a Unix timestamp`。读者已经在看这个参数，`the xxx parameter` 只是重复。

**不写引导语。** `note that`、`please`、`it is important to` 不改模型的动作，只占长度，一律删。

**判据是「删掉这句，模型会不会填错」。** 会填错就留，不会就删。这条判据两头都约束：冗余句被删掉，拒绝条件因「删了就会填错」而必然留下。

**协议字面与回执值保留原文，逐处登记。** 两类字面原样嵌进英文句并加反引号，句子的散文部分一律英文：

| 保留面 | 单点 | 为什么留 |
|---|---|---|
| 段状态词与状态行形：`进行中` ∥ `已收口` ∥ `设计完成` ∥ `评审通过` ∥ `实施完成`、`**状态行**：`、`### 轮次 N（评审子代理）` | `thincoder-core/agent-tools/batch-segment-vocab.mjs` 的 `STATUS_WORDS` ∥ `STATUS_LINE_RE` | 工具要求调用者逐字写回，`batch` 按字面比对；译了，写出的值不再匹配 |
| 台账六态与状态前缀：`待讨论` ∥ `待设计` ∥ `在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃`、`收口 <YYYY-MM-DD>：` | `thincoder-core/ledger-db.mjs` 的 `PENDING_STATUSES`（`["待讨论", "待设计", "在途", "待核销"]`）所在闭集 | 状态值是调用者传入、按值过滤、按值迁移的字面 |
| 批档表头字段名与写回值：`来源` ∥ `编制` ∥ `台账` ∥ `前情`、`无（独立批）` | `thincoder-core/agent-tools/batch-skeleton.mjs` 的骨架表头形 | 同上：写回记录的字段名 |
| `旧｜新` | `thincoder-core/ledger-tools.mjs` 的 `evidence` 描述所引的回执拼接形 | 回执按这个字面把旧值与新值拼成一行，模型要认得出 |
| 补关：段尾行 `**补关记录**：…` ∥ 回执标记 `[ledger repair]` | `thincoder-core/agent-tools/batch-closeout.mjs` 的 `repairTraceLine` 与同档补关回执段 | 工具按这两个字面往 §1 落行、往回执打印；模型要认得出这一批走的是补关 |
| 收口分流出路句：`直接收口（活已做完、档未冻结）` | `thincoder-core/ledger-consistency.mjs` 的 `open-but-settled` 出路句（与 `UNKNOWN_RECORD_EXIT` 同处） | `check` 回执按这个字面给下一步；读者照它决定直接收口还是先修 §1 |
| 被取代收口的段状态词形：`已收口 <date>（被取代）` | `thincoder-core/agent-tools/batch-supersede.mjs` 的 `updateSectionStatusLine` 调用值 | 冻结真值读取器按「已收口」读作 closed，括号里的词说明它因被取代而冻结 |

未登记在这张表里的 CJK 段即缺陷；新增一处保留面 = 同轮在此表加一行。表是闭集，不是示例。

**`enum` 已列的值不复列整串。** 枚举数组机器可读，provider 与模型都从它拿到取值全集；描述里按 `enum` 顺序连续复列同一份清单，是同一份清单的第二个副本，改一处漏一处就分叉。

**点名个别耦合值不在此列。** 判的是整串复列，不是出现取值：`checkpointAction=rewind` 恢复操作前状态、`cat` 要 `checkpointId` 这类配对规则正是清单不表达的语义，必须留——删掉它们模型会填错。

**schema 装不下的清单由描述承载。** `cookies` 的 `items.properties` 为空，字段名与可选标记只在描述里；这类清单是唯一规格，删了就无规格。

**描述只写规则，不写来历。** 日期、工单号、决策号、版本注记与「建议这么用」的偏好句不进描述：它们是作者的路标，对模型是噪音，而读者会把注记当成当前约束。来历写进设计档与批次记录。

### 1.4 参数级说明的存放面

参数级说明住在工具定义文件里，与工具对象同一个档、同一个字面字符串。

- **落点** = 工具对象 `parameters.properties.<名>.description` 的字面。`edit` 的八项在 `thincoder-core/tools/file.mjs` 的 `editTool`；`apply_patch` 的 `patch` 在 `thincoder-core/tools/patch.mjs`；`browser` 的 `cookies` 在 `thincoder-core/tools/browser.mjs`。
- **工具级母版不是参数面**：`thincoder-core/tool-docs/edit.md`、`apply_patch.md`、`browser.md` 这一类母版由 `DESC("<tool>")` 读出、拼成工具级 `description`，只带一句简介与知识锚，参数正文不在其中，改参数说明也不进它。
- **动作语义面**住知识主题 `tool-<tool>`（`thincoder-core/prompts/knowledge/tool-edit.md` 这一族），由 `thincoder-core/tool-docs/<tool>.md` 的 `{{knowledge:tool-<tool>}}` 锚在正常档展开；它写动作语义、调用形状、跨动作规则、回执形与失败形。

**参数规则只在参数行，动作语义只在主题面。** 参数行由代码写出，是极简档唯一可见的参数面，参数的类型、缺省、上限与错值报错必须落在参数行；缺一条就是极简档缺规则。主题面不复述参数行已写下的规则——两面同时渲染给模型，复述的规则付两次上下文费，两拷贝还会各自漂移。

**两面不得相反。** 并列读两处，一处说必填而另一处说可选、一处说拒而另一处说收，就是缺陷：模型拿不准该信哪一处。

**同轮改的触发是规则变了，不是字变了。** 新增、删除或反转一条规则时，另一处同轮改到与它相符；只压掉复述与引导语而读者该填什么不变时，另一处不动。判据是并列读两面：两处说法一致即合规，宽窄不同不在此列。

**描述与规格分写。** `description` 承载规则：该填什么、填错什么后果。类型、必填与枚举由 schema 字段承载；缺省值写进描述，位置与写法随句子走——参数行是极简档唯一可见的参数面，缺省不进描述，模型就不知道省略时取什么。两边不互相复制：描述复列已有 `enum` 的处置、schema 装不下的清单（`cookies` 的字段清单）如何承载，都归 §1.3，本节不复述。

参数行同受 §1.3 的书写口径约束：协议字面与运行时回执值按该节的保留面表原样保留，表是闭集，未登记的 CJK 段即缺陷。

## 2. 调度

dispatch 依次做参数、plan、工程写门、批次、权限、hooks 与执行。action 级分类覆盖 subagent/batch 等。

这里的 `hooks` 是配置里的用户自定义生命周期命令（`thincoder-core/hooks.mjs` 的 `runHooks(event, ctx)`，事件取自 `config.hooks`），不是「写完跑 lint」那道工序——后者落在提示词面（`thincoder-core/prompts/discipline-normal.md`「每次写 / 改之后：对改过的文件 `lint`，不要 `full`。」）。`verify` 只读调用者的声明、不代跑测试（VERIFY-REDESIGN 设计档 §1「command 只是声明，不由 verify 执行」）。

只读可并行，副作用保序；undo 快照在写前。结果经当前 offload，console 捕获有界。

## 3. 写工具

edit/apply_patch/write 等以当前项目写门授权。批量编辑逐条应用与报告，同档一次写；档级失败不抹掉其他档成果。

失败回执使用 `<定位> — failed: <原因>` 与真实汇总。路径和 touchedPaths 使用同一当前提取规则。

## 4. git 与进程

runGit 在单点设置非交互环境、pager 抑制、超时和错误。发现规则复用 manifest/discoverRepos。

bash async 使用当前后台池、日志与统一 digest。Windows 下同步（`tools/bash.mjs`）与后台（`agent-tools/bash-async.mjs`）共用 `wrapShellCommandForUtf8` 按执行器族（`resolveShellIdentity`）保 UTF-8 输出：`cmd` 族加 `chcp 65001 >nul &&`，`powershell` 族设 `[Console]::InputEncoding` / `[Console]::OutputEncoding` / `$OutputEncoding` 为无 BOM UTF-8（防原生命令经 PowerShell 管道被 OEM 代码页转码成乱码）。process kill 定向杀树；会话中止与单轮中断按当前不同生命周期。

`execute` 起的是真实 `node` 子进程（`thincoder-core/tools/execute.mjs` 的 `spawn(process.execPath, childArgs, …)`），与 `bash` 同一权限边界，不是伪沙箱。

### 4.1 commit 携 path 的未跟踪预检

`commit` 带 `path` 时走 `git commit --only`，只认已进索引的路径。请求里任一路径未被跟踪，git 抛 `pathspec '<path>' did not match any file(s) known to git`——句子只说「没匹配上」，真实原因却只有一个：该档从未进过索引。工具因此在调用 git 之前逐条预检，一次拒并点名未跟踪的档。

- **判据取索引视图，不拿 git 的报错文案做分支**：逐条 `git ls-files -z --with-tree=HEAD -- <path>`，输出为空即该路径未被跟踪。`--with-tree=HEAD` 不能省：`git rm <档>` 之后该档已不在索引里，纯索引视图读到空，而 `--only` 提交它是成功的——只查索引就会把一次可成功的提交拒掉，正好是本条预检的反面。预检问的对象与提交面是同一条路径规格——依据 `thincoder-core/tools/git.mjs`「commit = await runGitStrict(ctx.cwd, ["commit", "--only", "-m", args.message, "--", ...trimmed.split(/\s+/)])」。
  为什么不 catch 到 `pathspec ... did not match` 再翻译：那是拿英文句式做分支，git 换措辞或换语言环境即失效，与「不拿散文做判据」同一条纪律。
- **逐条问，不批量取回再比字符串**：目录、通配（`*.mjs`）、已 `git add` 的新档三种形由 git 自己的 pathspec 引擎判。批量取回再字面比较，会把通配与带尾斜杠的目录误判成未跟踪，拒掉一次本可成功的提交。逐条之间互不依赖、只读索引，因此并行问，不为一串路径排 N 次往返。
- **全有或全无**：任一请求路径未跟踪 ⇒ 整次拒，不做部分提交——`--only` 本就是原子语义，放行一半会让「提交了哪些档」与请求集对不上。
- **拒文点名并给两条出路**：`Error: commit path not tracked by git — untracked: <paths> — run git add on them first, or omit path to commit all changes (add -A + full commit)`。形态沿用同分支已有的前置拒（空路径那条：`Error: commit path is empty/whitespace — give at least one file path (space-separated)`）。
- **预检自身失败不构成拒**：`ls-files` 非零退出（路径规格语法错、HEAD 尚未出生）⇒ 该路径不判，落回原提交路径，由 git 报它自己的错。可复现路径：`git ls-files -z -- ':(bad)'` 退出 128 并打印 `fatal: Invalid pathspec magic 'bad' in ':(bad)'`。业务结果不变（同样不产生提交），只是诊断退回改前形态；把技术故障读成「未跟踪」，会拒掉一次本可成功的提交。仓外由这一条覆盖：仓发现在零候选时按原值继续（`thincoder-core/tools/git.mjs` 仓发现注释「零 ⇒ 原值 落 §6.12 fail-closed（零行为变）」），`ls-files` 在那里非零退出 ⇒ 不判、由 git 报它自己的错。
- **工具描述面须承载这一条**：未 `git add` 的新档会被拒且拒文点名，出路是先 `git add` 或不带 `path`。落点 = `thincoder-core/prompts/knowledge/tool-git.md` 的 commit 一条。

**边界**：只加这一条预检。`--only` 的提交语义与已跟踪档的提交路径不动；不带 `path` 的分支（`add -A` + 全量 commit）不动；`add` / `rm` 的多路径拆分语义不同，不加同类预检。

## 5. 网络

websearch/fetch 在请求前执行 SSRF 规则。DeepSeek 后端资格、超时、重试、熔断和回落由核统一；本地后端不依赖第三方。工具描述不宣称未配置后端可用。

搜索工具的先手顺序不在这条工具里：MCP 搜索工具优先，`websearch` 只在没有 MCP 工具时兜底（`thincoder-core/prompts/knowledge/tool-operations.md`「搜索之前先看工具表：MCP 搜索工具（`*_web_search*`、`*_search_prime`）是技术核实与一般搜索的首选。」）。

凭据熔断只认 401 / 402 / 403：404 是目标页面的状态，不是凭据失效，不触发熔断（`thincoder-core/tools/web-deepseek.mjs` 的 `TRIP_STATUS`，注释「404 = 目标页面的状态，不是凭据失效（D-WB3）」）。

### 5.1 初始 URL 与主机分类

fetch 的初始 URL 必须以字面 `http://` 或 `https://` 开头，并能由 `new URL` 解析；解析失败或命中私网门时直接报错，不进入 DeepSeek 或本地抓取。通过初检的公网 URL 才进入后续后端链。

主机小写后应覆盖以下拒绝分类：

| 类 | 地址或名称 |
|---|---|
| 本地与元数据名称 | `localhost` 及其子域、`metadata.google.internal` |
| IPv4 | `0.0.0.0`、`0/8`、`127/8`、`10/8`、`172.16/12`、`192.168/16`、`169.254/16`、`169.254.169.254` |
| IPv6 | `::1`、`fc00::/7`、`fe80::/10` |

当前门只检查 URL 中的主机字面，不做 DNS 解析。域名解析后落到私网或元数据地址不在现有覆盖内，不得写成已防护。

### 5.2 DeepSeek 复查与本地抓取

DeepSeek 抓取在把 URL 交给第三方前，再用 `new URL` 和同一 `isPrivateHost` 检查主机。非法 URL 或私网命中返回失败；DeepSeek 失败或正文为空时回本地抓取。该复查同样受下节 IPv6 方括号缺口影响。

本地重定向的目标契约是：只对 301、302、307、308 且带 Location 的响应跟进一次；相对地址先经 `new URL(location, baseUrl)` 归一，目标必须仍为 http/https 并重新过私网门。第二响应仍重定向时不再跟进。初拒、非法重定向、私网重定向和 HTTP 失败均显式报错，不返回空成功。

### 5.3 当前实现缺口（技术债）

- **IPv6 字面形未命中**：Node 的 `new URL` 对 IPv6 URL 返回带方括号的 hostname，例如 `[::1]`、`[fc00::1]`、`[fe80::1]`；`thincoder-core/tools/shared.mjs` 的 `isPrivateHost` 未去方括号，却直接与 `::1` 比较并检查 fc、fd、fe80 前缀。当前这些 URL 经该门返回 false，上表 IPv6 分类是应覆盖边界，不是已生效拦截。
- **直连自动重定向绕过复查**：`thincoder-core/proxy.mjs` 的 `proxyFetch` 直连支调用原生 fetch 时未传 `redirect:"manual"`，原生 fetch 会自动跟重定向，`thincoder-core/tools/web.mjs` 的 Location 私网复查因此不一定执行。显式代理支返回原始响应时才具有一次手动跟进并重新过门的保证；直连尚未覆盖该目标契约。

两项均为待修技术债，不得当成当前已生效的防护。

## 6. SSH

ssh.mjs 管理 connect/send/read/secret_input/close/list/credentials/forget/put/get。

密钥、agent、保存凭据和交互窗按当前顺序。密码经子进程安全输入面，绝不入模型历史。交互窗提交凭据若遭服务端认证拒绝（`r.auth === true`，进程以 `close` 结算保证 stderr 读尽后再分类），`resolveSessionSecret` 在未中止前提下以 `ssh.credentialRetryPrompt` 与上次用户名预填自动重开凭据窗，至多尝试 `SSH_CREDENTIAL_MAX_ATTEMPTS`（3）次（`connect` 与 `put`/`get` 共用；非认证失败或取消立即中止，不重复弹窗）。输出为清理后的有界文本窗。

SCP/SFTP 是单文件二进制通道；传输复用会话主机与凭据，get 经当前写门。

### 6.1 会话池

池帽与闲置回收是两个常量，不做配置项：`SSH_SESSION_MAX = 4`、`SSH_IDLE_MS = 600_000`（`thincoder-core/agent-tools/ssh-session.mjs`）。闲置到点自动关闭并投递一条注记。

池满时显式拒并点名存活会话，不静默关旧：依据 `thincoder-core/agent-tools/ssh-session.mjs`「ssh session cap reached (${live.length}/${SSH_SESSION_MAX} live: ${live.map(idLabel).join(", ")})」。拒文那行既是拒因，也是回收时该关哪一条的清单（§6.3）。

### 6.2 长等待的两种形态

触发条件与「不得再发下一次同一观测」的条文住需求 §5「长等待不轮询」；换形态的理由是重复轮询既耗尽回合预算，又让回合以零文本收尾。本节定两件事：换到哪一面，以及凭什么这么分工。

形态按认证面分工，两条互不通用：

- **密钥 / agent 认证的主机**：走宿主后台任务（`bash` 的 `async` 形态），进程退出时 digest 自动开一轮，不占 ssh 会话。依据 `thincoder-core/prompts/knowledge/tool-bash.md`「- async：在后台运行（默认 false）—— 立即返回一个确认（bash#<id>、日志路径）；进程退出时结果以摘要送达。仅深度 0 可用。」
- **密码认证的主机**：走 ssh 会话的一次长等待，`send` 带足够大的 `timeoutMs`，远端命令自带硬边界保证一定返回。这条形态靠两个既有事实成立：等待预算只夹下界、无上界（依据 `thincoder-core/agent-tools/ssh-transport.mjs`「const deadline = Date.now() + Math.max(1, Number(timeoutMs) || SSH_TIMEOUT_MS)」）；等待在设备转为等你输入时结束，一条安静下去的操作继续等而不半路交回（依据 `thincoder-core/prompts/knowledge/tool-ssh.md`「就绪意味着设备在等你，不是输出停了：一个提示或应答提示（`--More--`、y/n、密码）结束等待，而一个安静下来的慢操作会继续等，而不是只返回一半输出。」）。

后一条同时是这条形态的既有约束：`timeoutMs` 是上界、不是一段固定等待，所以远端命令必须自带硬边界——它安静下去就一直等，等到预算耗尽。

**密码认证的主机上不得用宿主 shell 直连 ssh。** 宿主 shell 没有终端，也没有会话的 askpass 包装档，密码提示无处作答，进程会卡住。此条的依据是 `writeAskpassWrapper` 的调用面只有会话面与传输面（`thincoder-core/agent-tools/ssh-transport.mjs` 导出，调用点不含 `bash`）。

认证面在第一次连接之后才可见，不在连接之前。密钥优先：密钥成功时连接不出凭据窗；出过凭据窗、或用上保存件的，是密码主机。依据 `thincoder-core/prompts/knowledge/tool-ssh.md`「key 优先：key、你的 ssh 配置与 ssh-agent 总是先于任何已存凭据被尝试，所以 key 能用时，连接无需窗口即可成功。」

尚未连过的主机因此没有已知认证面，第一次接触取会话形态的 `connect`——会话形态在任何主机上都成立，形态分工从它的下一次等待起生效。

### 6.3 复用判据的来源

规则本体住需求 §5「会话复用与回收」；本节只定判据与 id 从哪取。

`list` 的行由 `listSsh` 自建，与各动作的冠行 `statusLine` 是两形。`list` 形为 `[ssh (ssh#N) <host>[ user <u>] — <state> · idle <Ns>]`，`user <u>` 只在登录用户已知时出现；依据 `thincoder-core/agent-tools/ssh-session.mjs`「e.user ? ` user ${e.user}` : ""」。

冠行形为 `[ssh (ssh#N) <host> — <state> · idle <Ns>]`，无 `user` 段，定义在 `thincoder-core/agent-tools/ssh-transport.mjs`；`connect` / `send` / `read` / `secret_input` / `close` 与传输回执的首行用它。两形的 `ssh#N` 都是 `send` / `read` / `secret_input` / `close` / `put` / `get` 的 `id`。

`list` 出两种存活状态，两者都占池帽一格。`ready` 是可发送的复用对象；`connecting` 表示该主机的连接正在进行，因此不得再为同一主机开第二个。`connecting` 行不能当 `send` 的接收端：状态不是 `ready` 时 `sendSsh` 拒并点名状态（依据 `thincoder-core/agent-tools/ssh-session.mjs`「is not ready (state: ${entry.state})」）。

判据因此分三支：同主机有 `ready` 行 ⇒ 用它；只有 `connecting` 行 ⇒ 等它转为 `ready`，不新建；`list` 里没有该主机 ⇒ `connect`。会话号丢失时从同一份回执取回，不重新连接。

回收的清单来自 §6.1 的拒文：它逐条点名存活会话的 `ssh#N`，按清单 `close` 一条即可继续，重试只会再撞同一条拒。

复用排在新建之前，因为池帽按会话计、不按主机计（§6.1）：每次新建占一格，池满之后所有主机都连不上。

### 6.4 轮次收尾与子代理上抛

零文本收官那条规矩现盘住 `thincoder-core/prompts/persona-engineering.md` 的 `## 轮次收尾、提交纪律与决策前查证` 第 1 条，逐字「每轮只以三态之一收尾：**做了**（动作本轮已发）、**等**（点名等谁）、**停**（点名卡在哪）；不许「马上/我会/接下来」空许诺。」条文住需求 §5「轮次收尾」。

原文所引的那句「每一轮都以面向用户的文字或明确的等待态收尾。」在现盘人格档零命中（2026-11-28 核，整档 72 行）。ssh 主题只写它与长等待的关系：长等待不是这句的例外，等不到结果时照样以一句面向用户的等待态收尾并写明唤醒通道。收尾规则不复述到 ssh 主题，两处并列读不得相反。

子代理**有** `ssh` 工具（`depth>0` 只排除 `question`，`thincoder-core/agent/helpers.mjs` 的 `SUBAGENT_TOOL_EXCLUSIONS`）。

它开出来的会话住自己的 `_sshSessions` 池——懒建、挂在子代理自己身上，与主会话那 4 格互不相干。子代理结清时排空（`discardSshSessions`：四条路径五个调用点，异步 spawn 的 `finally`、阻塞路的 `finally`、同步飞刀的收尾与 `catch`、异步飞刀的 `finally`），退出即杀，不留父会话看不见的远程连接。

密码主机在子代理里走凭据窗的无 UI 分支，返回可读错、不挂起。`bash` 的后台形态仍只在 `depth 0` 提供（`thincoder-core/prompts/knowledge/tool-bash.md` 的 `async` 行「Depth-0 only」）；子代理遇长等待上抛父级，不在自己那层轮询。

### 6.5 教学落在提示词面

以上各条是模型的行为规则，落点是 ssh 工具的动作语义面 `thincoder-core/prompts/knowledge/tool-ssh.md`。工具级母版 `thincoder-core/tool-docs/ssh.md` 只带一句简介与该主题锚，不承载规则。规则不进工具签名，也不进参数行。

提示词母版三端同源，改这一份即三端生效；理由与装配面见本档 §1。

工程模式的工具面里这段文本与 `thincoder-core/prompts/persona-engineering.md` 的 `## 轮次收尾、提交纪律与决策前查证` 第 1 条（三态收尾）同场并列读（2026-11-28 核；现盘人格档没有「每一轮都以面向用户的文字或明确的等待态收尾」这句旧引）。收尾规则的本体在那档与需求 §5，ssh 主题只写关系（§6.4）。

路由表里「一次性命令 → `bash ssh host <command>`」一行同轮收窄：它只对密钥 / agent 主机成立，密码主机按 §6.2 走会话长等待。

## 7. 专门工具

VERIFY-REDESIGN、CONTEXT-COMPACTION、BATCH-RECORD、LEDGER、DOC-CHECK、REPO-GRAPH、BROWSER-TOOL、GOAL 和各编辑专题文档负责其详细契约，本档不复制。

GOAL 专题（`docs/core/design/GOAL.md`）定 goal mode 的状态机、独立裁判与退出点钩子；`goal` 工具与 `/goal` 命令共用 `thincoder-core/agent/goal-state.mjs` 的状态机单源，工具面只保留 `set` / `cancel` / `view`——完成判定归裁判，模型不自判。

配置键的消费点落在各自的工具面上，写入口是 `settings` 工具：`set` 把值写进 `config.json` 并对当前会话热应用，`list` ∥ `get` 只读。一个键没有消费点时它不该存在——配置项与消费它的那段代码同批落地。

### 7.1 检索与浏览类工具的过程层默认排除

`grep` · `glob` · `ls` · `tree` · `repo_graph(action="outline")` 五个检索与浏览入口带 `includeProcessDocs`；`doc_search` 与 `read` 不带。规则与语义（判据、取回、两处不排除）住 `docs/core/design/DOC-SYSTEM.md` §3.2，本节只定工具面的形态。

grep 结果只供定位路径和行号。显示文本不是字节原文：特殊字符会显示成 `??`，不得当作 `edit` 的 `old_string`。要改的原文从 `read` 抄。`grep` 支持通过 `paths` 数组（或逗号分隔多目标回退）在单次调用中同时搜索多个指定文件/目录，并支持通过 `limit` 显式收窄命中上限（默认 200、封顶 200）；`tools/bash.mjs` 的 `isBashCodeFragmentCommand` 同步拦截 PowerShell `Select-String`/`sls`、括号包裹的 `(Get-Content ...)` 与枚举仓内源码/文档目录的 `Get-ChildItem`/`gci`/`ls`/`dir`（继续放行 `node_modules`/`.thincoder`/`traces`/`logs`/`tmp` 及测试命令），即时附带 `[hint:]` 并交规划步纠偏。

- 层标识的位置：`grep` · `glob` · `doc_search` 的档结果行以 `[<层键>]` 起首；`ls` 与 `tree` 的标识跟在条目标名之后（`DOC-SYSTEM.md [design]`），因为这两行的字形与列宽本身是结构。`ls` 与 `tree` 的目录行都不带标识。
- 层标识**只标文档档**（`.md` 系）：代码档落不到任何 `docRoot` 根下是常态，给它们标 `[unlayered]` 等于把「正常」写成「未归层」——零信息，还容易被读成「这份档有问题」。判点单源 = `process-doc-mark.mjs` 的 `layerLabel`，五个输出面（`grep` / `glob` / `ls` / `tree` / `read`）共用；层判定本身仍走 `docLayerName`。
- `grep` 行首已是既有过程档前缀时，层标识紧随其后：`[process doc: not a design basis] [design] path:line: text`。
- 参数 `includeProcessDocs` 进这四个工具的 schema，**不写 `default` 键**：省略即排除是该规则的语义，不是代码替调用方选值。
- `tree` 的排除按条目名过滤，不过滤目录节点；先过滤再排版，`├──` ∥ `└──` 的末项字形不会落在被排除的条目上。
- `tree` 的摘要模式（`count: true`）只出目录行，右列是该目录的**递归**文件数，不列文件名。深度只限制**列出的目录层级**，计数始终递归到最底层：一个几千档的目录在 `depth` 内只占一行，200 条上限因此只吃目录行，形状不再被文件行挤掉。两种模式共用同一套过滤（点条目、`SKIP_DIRS`、二进制扩展名、过程档），同一个目录在两种模式下报同一个数；上限触发时收敛行照旧给出，根行总数按全量算、不因截断而变。摘要模式没有档行，报数行因此换指称：`[process docs: N files in these counts come from process docs — …]`，不沿用下面那两式的「of this output's rows」——一个只列目录的输出里没有那些行。
- 摘要模式的数**含**本级档，所以父行的数不等于子行加总。本级有档时行尾附一句（根行 `database/  3323（含根级 4 个档）`、子目录 `bms/  1715（含本级 2 个档）`），没有就不加——否则读者会为差的那几个数去翻根目录。
- 摘要里 `0` 原本有两种含义（目录真的空 / 里面的档全是过程档被排掉），三个目录在输出里长得一模一样。修法是给每行再带一个按子树累加的被排除数（与 `total` 同一遍前序遍历、同一个过滤点，不是另建一套口径）：`batches/  0（另有 40 个过程档被排除）` 与 `modules/  0` 一眼可辨。根行两段并列（`3323（含根级 4 个档；另有 40 个过程档被排除）`）；`includeProcessDocs=true` 时无被排除数，后缀消失，总数相应变大。
- 摘要模式的目录行在规模之后另带**图列**：`←N`（跨目录入边——只数从本目录子树**之外**打进来的 `imports` 边，同目录内部的边不算）、`hub <file>(N)`（子树内被依赖最多的那一个源码档，只给 Top1）、`⚠环 a↔b`（该子树内的目录级循环依赖，标在其公共祖先行上；公共祖先自身也在环里时记 `自身`）、`入口 N`（子树内没有任何仓内上游导入的源码档数）。零入边的目录写 `无入边`，根行写 `←—`（根本没有「目录之外」可数，写 `0` 会被读成「没人依赖它」）。聚合住 `doc-graph/dir-signals.mjs`，判据与 `repo_graph(overview)` 同一套（入边 `DISTINCT src,dst`、三色 DFS 找环、入口 = 无入边源码档）：同一条读数在两个工具里必须是同一个数——图列**只加不改**磁盘计数。
- 图不可用时图列齐齐标 `n/a`，输出顶部加一行说明原因（未找到 `PROJECT-MANIFEST.json` / 父工作区多仓 / 超过 2500 档的自动建图阈值 / 建图失败），**绝不写成 `0`**：「不知道」长得像「零」，比没有这一列更坏（与上一条 `0` 二义同一个原则）。
- 排除在结果截断之前生效，被排除的档不占配额：`grep` 的命中上限、`glob` 与 `ls` 的条目上限、`tree` 的条目计数与 `…（更多项已省略）` 的触发点，都按留下来的条目算。否则只堆过程档的目录会把输出挤成空，而报数行还说着排除了多少。报数的 N 按本次输出被判为过程档的行（`grep`）或条目（`glob` · `ls` · `tree`）计。
- 报数行在结果集内过程档行数大于零时追加，为零时不加行：
  - 排除模式：`[process docs: N of this output's rows come from process docs — excluded by default; pass includeProcessDocs=true to include them]`
  - 取回模式：`[process docs: N of this output's rows come from process docs — included by request]`
- `ls` 的目录行注记把两个方向拆开写：`←N`（跨目录入边，与 `tree` 的 `←N` **同一个数**、同一次聚合 `doc-graph/dir-signals.mjs`）与 `⟳M`（该目录**内部**的 import 边数，原 `M internal import edges`）。`hubs:` 的名字后带入度（`case_main.sql(492)`），只给 Top2；同一目录里出现同名档时改用相对该目录的路径（否则两行一模一样，只能被读成重复计数）；递归计数与本级档数 `(9 at this level)` 在**默认清单与 `byDirectory` 清单里都**带（两处差异只在档行去不去，别无「模式」之名——本项目「模式」专指工作模式），与 `tree` 的「含本级 N 个档」同一个意思；子树里只有被默认排除的过程档时，目录行写 `no indexed files · <N> process docs excluded`（与 `tree count` 的「另有 N 个过程档被排除」同数）。目录行尺寸格写 `-`：目录没有字节大小，写 `0` 会与「空目录」撞车。两个方向必须分开报——内部边多 ≠ 被外部重用（实测 `bms_op` 内部 291 而入边 11、`bms_accounting` 内部 49 而入边 60），只拿前者排序会把钩子层排到核心库前面，模块重要性的结论整个反过来。
- `ls` 的 `byDirectory` 没有档行可数，上面两式都不适用：该模式不加报数行，摘要里的计数本身已按入图档算。`tree` 的 `count` 同理，但它的报数行不省——那里过程档确实参与计数，只在指称上换成 `N files in these counts come from process docs`（见上条 `tree` 摘要模式）。
- `glob` 与 `ls` 的过程档报数与上限提示均位于完整原始清单之后（`glob` 的 matched/orchestrators/contracts 汇总在清单**之前**，见 §7.1.1）；任何汇总、图谱注记与降级说明都不得把报数从清单上裁掉。
- `doc_search` 不带该参数：文档索引的语料本身不含过程档，它没有可排除可取回的行。
- `read` 带层标识、不带该参数，理由见 `docs/core/design/DOC-SYSTEM.md` §3.2「两处不参与默认排除」。

模型面的文字分两处：工具 schema 的参数 `description` 与知识主题 `tool-<tool>` 的展开面。两处的职责划分、不得相反与何时必须同轮改，见本档 §1.4。

#### 7.1.1 检索工具的图谱增强

grep 保留文件系统原始结果，把图谱信号**就地注在命中行上**：每一档的首条命中行尾缀 ` · ←N`（该档被多少个源码档 import，与 `ls` 文件行、`tree` hub 同一个数、同一套判据），本结果集里最大的那几个再缀 `（本结果集最多）`——比大小跳全部命中档、并列第一全部标注、只用「最多」不用「核心」（阈值是拍脑袋定的，最大值是算出来的）；有引用者时紧接一行缩进写 `↳ 引用者: a.sql · b.sql · c.sql … +40`（前 3 个文件名 + 总数，`←0` 不出这行——没有引用者 `←0` 已说清，只给文件名不做目录聚合），再下一行才是 `↳ 设计: … ｜ 直接导入测试: …`（该档展开出的设计/配对文档与直接导入它的测试；上游关联测试和文档覆盖测试不混入）。不删减、不重排原始命中：注解只缀行尾与插入缩进行，路径、行号、文本与次序一字不动。`rank 3`（上游调用方/同级/下游）不回注——它回答的不是「这个档的设计档是什么」，归 `repo_graph(context)`。回注过的推荐不再重复出现；剩下的（`rank 3` 与按搜索词展开、无归属锚点的）也不再另列。注记**没有开关**：`knowledge` 这类 on/off 参数不存在，模型也不需要选——注记是清单的一部分，与 `ls`/`tree`/`glob` 把图融进清单同一条理由。末尾不再列推荐：`rank 3` 上下游与按词展开的候选是半个 `repo_graph(context)`（三次文档搜索实测零命中价值；`bms_error` 一批 240 条候选里 232 条永远读不到），撑出的第二段被整段撤掉——要必读集就调 `repo_graph(context)`，那里给的是完整一份。文档锚点的 `↳` 组标签是 `相关文档:`（`doc-cites` 邻档，不是它的设计规格），代码锚点才是 `设计:` / `直接导入测试:`。schema 不写 `default` 键。

为什么是就地注解而不是另起一段：一次 grep 常有几十上百条命中，行与行在眼里一模一样，读完清单就到了终点；而「还有哪些文档看起来相关」讲的是**另一批文件**，与「这个词在哪」不是一个问题，把它前移或压短都不解决。注解挂在它展开自的那个命中档下面，读那一行时就同时拿到了「它被几次 import」「它的设计档与测试在哪」。

实现住 `doc-graph/search-augment.mjs`，由 `tools/search.mjs` 动态导入。每次调用按目标路径解析项目根，每根至多同步一次；暖图增量同步，冷仓最多自动建 2500 个入图文件，超过则跳过并提示显式 `repo_graph(action="overview")`。行注记在同一个库会话里算：`←N` 与 `↳ 引用者:` 走一次 `fileInboundWithRefs(db)`（`DISTINCT src,dst` · 两端 `code`，同一批边一次给出计数与前 3 个 src），不按命中档逐次查库；`（本结果集最多）` 是这批命中档之间的一趟比大小（不排序、不额外查库、并列全标）；`↳ 设计/直接导入测试` 行来自每根至多 3 个锚点的既有展开。同步或推荐失败只追加降级说明，原结果照常返回——注记不得让清单少一行、换一行。

推荐从搜索词与真实命中文件的需求/设计、配对文档、测试和高影响关系中产生，按此次序跨结果去重，并记住每条从哪个命中档展开——`rank ≤2` 的回注到那个锚点的首行下，`rank 3` 不回注也不另列（归 `repo_graph(context)`）。过程档不进入推荐。一次输出只有一个段：注记随命中行，降级说明随末尾，没有第二段推荐块。推荐不是已读回执，不写 `_graphReadingPack`。

glob 与 ls 使用图原生工作图交互：完整文件系统清单始终完整（`glob` 在它之上另给汇总行，`ls` 把图融合**进清单**）且不再经通用 200K 截断，`glob` 不提供知识开关、翻页或深度参数，`ls` 提供 `recursive`（≤3 层，只展开目录）与 `byDirectory`（不列档行、目录行带递归计数）两个目录层参数——它们只改条目清单的层级与粒度，不改 500 条上限；`byDirectory` 的正常单项目摘要不再输出文件级 `Relations:` 区，汇总/图最多 6000 字符，所有折叠与降级只作用于汇总，不删减原始清单；达到 `glob` 1000 条或 `ls` 500 条上限时单独明示。`glob` 的清单行本身也融合了图谱信号：每行末尾 ` · ←N · →hits N`（`←N` 是被多少个源码档 import，与 `ls` 文件行的 `←` 同数；`→hits N` 是它导入了多少个同一次匹配集内的档；入图的源码档一律写数，含 `0`，未入图的档与 doc/test 行不写），行数、次序与路径文本一字不动。两者形态不同：`glob` 的汇总在清单**之上**——一到四行（命中数、编排者总数与样本、契约、簇），逐条边/簇内文件/契约明细不展开（要明细用 `repo_graph(context)`）；区块放在清单之后模型根本读不到，实测已证。`ls` 则把图融合进清单本身 —— 每个条目行在原有列后追加自己的直接依赖/调用方/直接导入测试（或子目录的内部边与枢纽）注记，跨条目才成立的关系（子目录概览、跨条目连接、目录外编排者、文档/测试、父工作区各子仓独立概览）收在紧随清单的 `Relations:` 区，全部无关系时不出该区，整个输出只有一个段。`glob` 仍是 shell 通配符而非正则；仅它开启无元字符裸词的任意深度文件名子串匹配与 `ignoreCase`，其他 glob 过滤调用方保持原方言。完整结构、判根与冷仓边界见 `REPO-GRAPH.md` §4.1。

### 7.2 轻量微循环工具面（`repo_graph`、`task` 与 `step`）

普通模式日常微循环跑在主会话内，不靠机械写盘拦截、也不靠轮次 `[System reminder]` 唠叨，而是由三件核心工具托住节拍：

- **`repo_graph`（统一只读项目图谱与大纲工具，单源 = `thincoder-core/agent-tools/doc-graph.mjs`，CLI 与 VSC 共装；原独立工具 `peek` 与 `repo_outline` 已退场并入）**：集多语言代码+文档静态图谱（`context` / `impact` / `overview` / `refs` / `symbol`）与批量文档章节树/按标题抽节/源码顶层签名目录（`outline`）于一体，遵循 §7.1 过程层默认排除与层标识，不再切片源码定义体（引导完整 `read`），消除同类工具选择障碍。详见 `docs/core/design/REPO-GRAPH.md`。

  分工判据（工具面同轮对齐）：图谱答单目标的完整归属与全仓影响，`read` 答「这一档完整写着什么」，`glob` 按文件名模式找完整路径并自动生成命中集工作图，`ls` 列完整目录条目并自动生成目录工作图，`grep` 按字面词找出现点。落点：`repo_graph` 主题面保留单目标结构查询的先手指引；`glob` 与 `ls` 主题面说明工作图已经随查询返回；`grep` 主题面保留结构归属先手 `repo_graph`；`read` 的路由块把「不知道是哪个文件」「知道符号但不知道位置」两问的答案指向图谱起手，其余工具降为「它给不出时才退到」。
  强度对齐的理由：四份描述同时进上下文，谁的开头是祈使句谁就先被选中；让三个文件级工具各自声明「我不管结构」，比在系统提示里反复强调图谱更省字，也更难被忽略。
- **`task`（普通模式微步清单，单源 = `thincoder-core/agent-tools/task.mjs`）**：清单项只含 `title` / `status`，不承载文件、证据、验证命令或结果副本。整表覆写 `items` 与低摩擦增量操作 `complete`（1 起编号 `"1"`、标题子串或 `"all"`）/ `start` / `clear` 保持原入口；`action:"list"` 以 JSON 返回带当前 1 起编号的完整清单，`action:"get"` 复用同一编号/标题匹配返回单项，两个查询均不改状态、不触发 `_onTaskUpdate`、不附 context nudge，也不得与变更参数混用。空参 `{}` 仍返回显式错误而不误清清单。每次变更复位陈旧计数并回显带编号的未闭项，多个 `in_progress` 仅温和提示；工程模式照 §1 仍不入表。
- **`step`（分叉上下文微步执行器，单源 = `thincoder-core/agent-tools/step.mjs`，设计详见 `docs/core/design/STEP-FORK.md`）**：按模式互斥装配于主会话（`depth === 0`）：普通模式挂全量 `stepTool`（`readonly: true` 免写审批并同轮并行，默认 `false` 串行写盘），工程模式挂只读变体 `stepReadTool`（schema 仅留 `goal`/`maxTurns`、`readonly: true` + `parallel: true`、运行期硬锁只读且 `dispatch.mjs` 写闸覆盖 `_forkedStep`）；子代理（`depth > 0`）均不装配。从主会话实时上下文分叉独立多轮微循环（默认 25 轮，上限 40），通过逐字节复用 `systemPrompt` / `toolSchemas`、以 `role: "tool"` 闭合悬空调用及冻结 `time` 槽保住 KV Prefix Cache；过程历史仅留分叉内，仅返回最终结果并回流磁盘写足迹。

### 7.3 交互提问工具（`question`）单题与多题表单

`question`（单源 = `thincoder-core/tools/question.mjs`，仅 `depth === 0` 装配，子代理按 `SUBAGENT_TOOL_EXCLUSIONS` 排除）面向交互会话的盘中澄清，向后兼容两形输入：

- **单题形**：`{ question, options? }`（`question.length <= 100`，`options.length <= 4` 纯字符串；超限机械拒回模型、不调 `ctx.onQuestion`），调用 `ctx.onQuestion(question, options)`。
- **多题表单形**：`{ questions: [{ question, options? }, ...] }`（1–4 题，每题同享 `<= 100` 字与 `<= 4` 选项的机械上限）；仅 1 题时直落单题通道免多余提交步；2–4 题时调用 `ctx.onQuestion(summary, [], { questions })`（前两参保留编号摘要与空选项作兼容降级，第三参 `meta.questions` 供 CLI / Desktop / VSC / Server 渲染表单卡或分步提问）。
- **每题自由输入不变式**：无论单题还是多题表单，也无论是否给出预设选项，四端 UI 均为每道题提供自定义自由输入通道（GUI 核卡 `renderQuestionCard` 每题常驻 `.question-input`，CLI 选项表尾追加 `QUESTION_CUSTOM`「✍ Custom answer…」并在自由输入态支持 `Esc` 回退选项列表）。
- **回传形稳定**：多题表单提交后统一按 `formatMultiQuestionAnswers` 格式化为逐题编号 Q&A 字符串（未填项记 `(skipped)`），沿既有 `answer: string | null` 回执契约返回（取消为 `null` / 空串），三端既有 IPC / Webview / Server 应答校验无需增新通道。
- **跨模式提示词口径统一**：普通模式（`persona-normal.md`）、工程模式（`persona-engineering.md`）、工具路由（`knowledge/tool-operations.md`）、查文档规则（`knowledge/doc-lookup.md`）、提问知识面（`knowledge/tool-question.md`）与规划步（`planning-next-moves.md`）共享同一口径——有已确认范围内的可行默认时走不阻塞在飞提问；常规确认闸走普通文本；遇新范围、互斥路线取舍或无安全默认值的业务分叉（含子代理上抛待裁项）时，在主会话（`depth === 0`）用 `question` 单题或 `questions` 2–4 题表单盘中问清。

## 8. 验证

验证角色工具表、描述与执行一致、权限与业务负例、批量部分写、git 零/多仓、后台退出、网络失败、SSH 凭据和输出回查。

写门参数面：键集、说明面与拒的行为见 §1.2，本处不复述。
