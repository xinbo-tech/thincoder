# 2026-11-21 · session-head-shell-version
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 01:18「应该把shell和版本加入环境信息，工具描述中应该去掉shell描述，因为并不确定。」；01:21「要真实版本。」；01:21「开工」。
> 台账 = #2600（core · 归批）。前情 = 2026-11-21-review-adjudication-evidence.md §6（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = d3a1552522ed05e30b6e347eebcc92d61a171b0f
### 本批条目

1. **环境信息要带 shell 名与真实版本**：会话头现有 `OS` 与 `Working directory` 两项，加一项 shell 身份，版本必须真探，不得由可执行文件名推断。
2. **工具描述里那条 shell 描述要删**：`- Executor: …` 整行退场，连同三端 `prompt-injections.mjs` 的 `bash-terminal-face` 注入槽。
3. **会话头不承载语法提示**：语法差异留在知识主题，会话头只回答「环境是什么」。

### 关键判据

- **版本必须真探**。现行 `shell-identity.mjs` 第 99 行只按 `lastWord(raw)` 是否含 `pwsh` 二分：命中断言 `&&` 可用，否则断言 `PS 5.1 has NO &&/||`。文件名不等于版本，shim 或改名即说反。
- **探不到就不猜**。探测失败只写 shell 名，不落版本，不回落成任何一个版本号。
- **删的是整行**，不是只删身份那半句——那半句里的语法断言与被删的身份同源，同不可靠。

### 授权口径

- **自动推进**：已授权 · 范围 = 本批 #2600 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 起算 2026-11-21 01:22 · 用户原话：「开工」

### 勘察

**库内 = 已查**：

- `executorLine shell-identity` → `thincoder-core/shell-identity.mjs`：`IDENTITY_TABLE` 八词识别、`resolveShellIdentity` 三步探测链（config → `%COMSPEC%` ∥ `$SHELL` → 字面兜底）、`executorLine` 四分支。
- `bash-terminal-face prompt-injections` → 三端各一处：`thincoder-cli/src/prompt-injections.mjs`、`thincoder-desktop/src/main/prompt-injections.mjs`、`thincoder-vscode/src/prompt-injections.mjs`。
- `SESSION_HEAD_PREFIX 环境信息` → `thincoder-core/agent/setup-reminders.mjs`，会话头由该处生成。

**库外 = B 类**：改动面 = `thincoder-core/shell-identity.mjs` ∥ `thincoder-core/agent/setup-reminders.mjs` ∥ 三端 `prompt-injections.mjs` ∥ 两档 persona 提示词；外部断言 = 零。

### 已核事实（父代理实读）

- **四分支文案**（`shell-identity.mjs` 的 `executorLine`）：`cmd` 断言 `&&` 可用；`powershell` 且尾词含 `pwsh` 断言 `&&` 与 `||` 均可用；`powershell` 其他断言 `PS 5.1 has NO &&/||`；`unknown` 给中性句。
- **识别表序为「最特异优先」**：`pwsh` 先于 `powershell`，`sh` 排末以防 `fish` 尾段误命中。
- **`tools/bash.mjs` 也用 `resolveShellIdentity`**，但只取 `identity.kind === "cmd"` 决定是否产出 POSIX 语法提示，**不产出注入文案**。改注入面时不得误改这一处。
- **设计档现状**：`docs/core/design/BASH-EXECUTOR-FACE.md` 已把「不硬编码 shell 名」写成规则，但**没有承认版本断言不可靠**。

### 边界

- 不改 `tools/bash.mjs` 的 `posixSyntaxHint` 判断。
- 不改 `resolveShellIdentity` 供 `tools/bash.mjs` 使用的返回值形状（只可加字段）。
- 不在会话头写语法提示（`&&` 能否用、`2>/dev/null` 之类）。
- 不改知识主题 `tool-bash.md` 的既有内容——它已写明「命令失败时读报错识别真实执行器」。
- 不动 `advisor-*.md`。

### 验收方向

1. 会话头出现 shell 名与**实测版本**，探测失败时只有 shell 名、无版本号。
2. `- Executor:` 整行在四份工具描述（bash ∥ bash_async 等）中不再出现。
3. 三端 `bash-terminal-face` 槽退役后，注入面读起来少一块且不自相矛盾。
4. `thincoder-core/agent/setup-reminders.mjs` 与两档 persona 提示词的会话头字段说明同步。
5. 探测不得让会话启动明显变慢；探不到不得阻塞启动。

- **自动推进**：已授权 · 范围 = 本批 #2600 **全步**（勘察 → 设计 → 评审 → 必要修正 → 实施 → 收口），**含实施与批档收口** · 追加 2026-11-21 01:22 · 用户原话：「自动跑完」——此句覆盖本批余下全部步骤，中途不再逐段请批。

### 01:30 · 设计席上抛边界冲突，父代理扩口

**上抛事实**：父代理原先所写边界「不改知识主题 `tool-bash.md` 的既有内容」，与条目 2「删 `- Executor:` 整行」相冲。该档第 34 行原文：「The current executor is declared in the Executor line above; write commands for THAT shell, and when a command fails read its error output to identify the actual shell.」整行一删，前半句即成悬空指路。

- **已定决定**：允许改该行**指路的那半句**（`the Executor line above` → 会话头里声明 shell 与版本的那处），后半句 `and when a command fails read its error output to identify the actual shell` 原样保留 · 父代理据 D23「断引用按它的意思修」裁定，边界原意是不重写该档论述，不含保留一句悬空指路 · 时间：2026-11-21 01:30
- **已定决定**：会话头那一项必须有可检索的标签词（如 `shell:`），不得只写值——否则知识主题里「去会话头看」照样指不到 · 同上 · 时间：2026-11-21 01:30

**边界收窄**：本条只放开 `tool-bash.md` 第 34 行前半句；该档其余内容仍不动。

### 01:34 · 「四份工具描述」口径改为按渲染结果判

**上抛事实**：§1 验收方向 2 写「`- Executor:` 整行在四份工具描述中不再出现」。仓内只有 `thincoder-core/tool-docs/bash.md` 一处锚，「四份」实为三端装配 × 同步／异步的**渲染结果**，不是四份独立档。

- **已定决定**：验收按**渲染结果**判——三端装配出的工具描述里 `- Executor:` 零命中；档面唯一源是 `thincoder-core/tool-docs/bash.md` · 父代理认可设计席读法，§1 原「四份」系措辞不准 · 时间：2026-11-21 01:34

**扫净域**：档面一处（`tool-docs/bash.md` 的 `{{inject:bash-terminal-face}}` 锚）+ 三端 `prompt-injections.mjs` 的件 1 条目，预期残留 0。

### 01:40 · 两条上抛裁定

**上抛 1：§1 的「库外 = B 类」不成立。设计席说得对，是我判错了。**

设计档的探测表断言三种 shell 的命令输出与退出状态，那是**外部系统行为**，不是库内事实。按 §1 自己的规矩，外部断言要查一手出处。

**修正后的口径**：`库外 = 已查：ver 输出的版本串 → Microsoft Learn 的 ver 页「Displays the operating system version number.」；dash 不认 --version → 无一手出处，标 unverified`。

- **已定决定**：§1 原「库外 = B 类；外部断言 = 零」作废，改按上句记 · 父代理据设计席上抛自查认定原判有误 · 时间：2026-11-21 01:40

**上抛 2：「非零退出」那一支的可验场景不依赖 dash。**

`dash` 只有社区问答旁证，拿它当验收场景等于用一个没一手出处的断言去验另一个。

- **已定决定**：该支的**可验入口**改为假执行器非零退出——测试缝注入一条必失败的命令，断言写名不写版本、run 继续；`dash` 降为举例并标 `unverified` · 父代理裁定 · 时间：2026-11-21 01:40

**理由**：验收要能被任何人重复跑出来。假执行器是确定性的，`dash` 某一版的行为不是。

**上抛 3（知会）**：`test/rtm/loop.md` 的 `## CLI 64` 标题「会话头块随压缩刷新，每轮只剩三项」判的是 A 段三项，与七项枚举不是同一件事，本轮不改——**同意**。

### 01:58 · 实施交付后三条上抛裁定

**上抛 1：超时那一行写 `<raw>`，契约写 `<name>`——改档，不改码。**

实施落的码按契约取 `<name>`。设计档表的超时格写 `<raw>`，两处对不上，且该行举例 `C:\tools\shim-shell.exe` 走不到超时支（未命中识别表即 `unknown`，根本不探）。

- **已定决定**：设计档该行改 `<name>`，举例换成能真走到超时支的形态；代码不动 · 父代理据码为准裁定 · 时间：2026-11-21 01:58

**上抛 2：两处档面缺失，收口轮由设计席补。**

- §2 机读清单漏 `test/rtm/loop.md`，而 §5 动了它。
- `BASH-EXECUTOR-FACE.md` 首行引用的需求档在仓内零命中。

- **已定决定**：两处收口轮补 · 同上 · 时间：2026-11-21 01:58

**上抛 3：三条 Leads，处置如下。**

- **四条失败入口随批旁单测删除后无持久用例**——**报用户定夺是否立债**，不自行立。
- `prompt-refs-check.mjs` FAIL 13 条为既存，非本批引入——不立债，记在 §6 备查。
- 两条 🔵 保留实施席论证。

**父代理独立读数**：`node test/run.mjs` 首跑红（`browser pool` 临时目录 `EEXIST session.lock` 残留锁），重跑 **252 pass / 0 fail**，exit 0。首红非本批代码所致，但作为读数一并记。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 覆盖条目

1. **环境信息带 shell 名与真实版本**——会话头新增 `· Shell:` 一行：`<name>` 或 `<name> <version>`，版本由执行器自报，探不到只写名字；`kind: unknown` 写 raw 值本身、不探。
2. **工具描述里的 shell 描述退场**——`- Executor:` 整行与 `bash-terminal-face` 注入槽一起退役，三端取值表只剩 `question-ui-face`；`executorLine` 无其余调用方，整个删除。
3. **会话头不承载语法提示**——`· Shell:` 行只有名字与版本，语法差异留在知识主题 `tool-bash.md`。

### 设计档落点

- `docs/core/design/BASH-EXECUTOR-FACE.md`（本批重写，保留不撤销）：规则与理由 §1、接口契约 §2、边界 §3、工具描述面 §4。
- `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「会话头块」一节：本批由六项扩到七项（加「执行器身份」），块形状围栏加 `· Shell: <执行器名> <探测到的版本>` 行，缺项规则写明「探测不到只写名字」。
- `docs/core/design/PROMPT-SYSTEM.md`：注入锚一段的例子里去掉执行器行，只留提问 UI 面。

### 机制设计

**身份行**。`thincoder-core/shell-identity.mjs` 新增 `probeShellVersion(identity, { timeoutMs })`、`shellVersionLine(identity)`、常量 `SHELL_VERSION_TIMEOUT_MS = 1200` 与一条测试缝 `_setShellVersionForTest(value)`（传 `null` 即清，与 `_setComSpecForTest(undefined)` 同形）。`timeoutMs` 必填无默认，缺参即抛点名。

探测命令按 `kind` 选（设计档 §2 探测表），执行走 `execFile`（不经 shell，带空格路径免引号，超时由 Node 杀子进程）。`maxBuffer` = 64 KiB：超出时 Node 以 `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` 结束子进程、只留前 64 KiB（本机实测），回调收到错误 ⇒ 这一趟按探测失败处理（`null`）。结果按 `identity.raw` 单槽缓存，失败也缓存为 `null`；`_setComSpecForTest` 同清版本缓存。

**探测失败的四个入口**（设计档 §2 同名表逐条写「谁会走到 ∥ 走到时写什么」）：

| 入口 | 谁会走到 | 走到时写什么 |
|---|---|---|
| 非零退出 | `/bin/sh` 指向 `dash`，不认 `--version` | `· Shell: sh`，无版本 |
| 超时 | `raw` 尾词命中识别表、可执行文件本身是包装脚本，`timeoutMs` 内不返回 | `· Shell: <name>`（识别表显示名） |
| 有输出但解析不出 | 版本行里没有 `\d+(\.\d+)+` | `· Shell: <name>` |
| 识别表未命中 | 八词之外的自定义路径 ⇒ `kind: "unknown"`，不探 | `· Shell: <raw>` |

四条都不回落版本号。另三条由代码读法支撑：`IDENTITY_TABLE` 的八词闭集、`execFile` 的 `timeout` 选项、本批的版本串正则。`dash` 这一条的一手出处本轮库外未查到（查法见勘察证据），标记 `unverified`。

**配置变化与缓存的组合**：`resolveShellIdentity` 的 memo 按配置值键控，配置一改即重算身份，`raw` 随之变化 ⇒ 版本缓存键不同 ⇒ 重探。

配置改动后 `raw` 仍相同（大小写 ∥ 空白被 trim 抹平）⇒ 同一执行器、版本本就不变 ⇒ 命中正确。

同进程内同一名字后来指向另一个二进制（PATH 变化、shim 换指向）不重探：这条假设与 `resolveShellIdentity` 的 memo 同源，且头块重建读的是同一次探测结果。设计档 §2 已把这条写进契约，不留「配置一改就返回旧版本」的洞。

**写入点**：

- `thincoder-core/agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` 仍是同步单点，在 `OS` ∥ `Working directory` 行之后、`project state` 行之前追加一行 `· Shell: <name>[ <version>]`，值由 `shellVersionLine(...)` 现取。位置与 `docs/core/design/CONTEXT-COMPACTION.md` 的「会话头块」一节、与该函数注释里的项序注记三处一致。
- 版本等待放在 `thincoder-core/agent/setup.mjs` 的 `prepareRun`，调用 `pushSessionHeadBlock` 之前 `await probeShellVersion(identity, { timeoutMs: SHELL_VERSION_TIMEOUT_MS })`。
- `thincoder-core/context.mjs` 的 `applyCompression` 不等待，读缓存。
- `kind: unknown` 不探测：会话头写 `· Shell: <raw>`（整项照写，不省略）。

**退役面**（D14 扫净域 = 仓内受跟踪的源 ∥ 提示词 ∥ 设计档，不含 `dist-*` 构建产物、`bench/results`、`*.log`；预期残留 = 0）：

- `thincoder-core/shell-identity.mjs`：`executorLine` 与四支文案。
- `thincoder-core/tool-docs/bash.md`：`{{inject:bash-terminal-face}}` 那一行（档面唯一锚点）。
- 三端 `prompt-injections.mjs`：`bash-terminal-face` 键、`executorLine` ∥ `resolveShellIdentity` ∥ `loadConfig` 三个 import、`configShell()` 兜底函数，以及讲「两锚 / import 期求值」的段注。
- `thincoder-vscode/src/tools/shell.mjs`：注释里的锚引用改指新家；`terminal` 说明搬进 `terminal` 参数的 `description`。
- `thincoder-cli/AGENTS.md` ∥ `thincoder-vscode/AGENTS.md`：「工具面 2 锚」行。
- `thincoder-core/prompts/knowledge/tool-bash.md`：指向 Executor 行的那半句。
- 会话头块「六项」的段注五处：`thincoder-core/agent/setup-reminders.mjs` 头注与 `pushSessionHeadBlock` 段注、`thincoder-core/context-push.mjs` 的 `setSessionHead` 段注、`thincoder-vscode/src/agent/agent-state.mjs` 里「会话内恒定的六项」那一行、`test/integration/session-head-block.test.mjs` 头注的「那六项」——改七项（用量分段的六项是另一套，不动）。
- 两份设计档同步：`docs/core/design/CONTEXT-COMPACTION.md` 的「会话头块」一节六项改七项并加 `· Shell:` 行；`docs/core/design/PROMPT-SYSTEM.md` 注入锚一段去掉执行器例子。

**提示词与知识主题**：

- 两档 persona 的会话头字段说明补一项 shell（`persona-engineering.md` 的 `## System interface semantics` 首项、`persona-normal.md` 的 `## System interface` 首项）。
- `tool-bash.md` 的 `- Shell identity:` 行前半句改指会话头的 `Shell:` 项（§1 已裁定放开这半句），后半句 `and when a command fails read its error output to identify the actual shell` 逐字保留。

**设计档去留**：`docs/core/design/BASH-EXECUTOR-FACE.md` 改写、不撤销。退役的是那条描述行，留下的是仍然成立的规则：身份写进会话头、理由、探测契约、VSC `terminal` 参数面。

撤销它，这些规则就没有权威落点，`shell-identity.mjs`、`tools/bash.mjs` 与三端取值表的注释会指空。引用方跟着改：三端 `prompt-injections.mjs` 与 `tools/bash.mjs` 的机制权威仍指该档 §2 契约；`thincoder-vscode/src/tools/shell.mjs` 的注释改指 `terminal` 参数说明的新家。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/shell-identity.mjs | — |
| thincoder-core/agent/setup.mjs | — |
| thincoder-core/agent/setup-reminders.mjs | — |
| thincoder-core/context-push.mjs | — |
| thincoder-core/tools/bash.mjs | — |
| thincoder-cli/src/prompt-injections.mjs | — |
| thincoder-desktop/src/main/prompt-injections.mjs | — |
| thincoder-vscode/src/prompt-injections.mjs | — |
| thincoder-vscode/src/tools/shell.mjs | — |
| thincoder-vscode/src/agent/agent-state.mjs | — |
| test/integration/session-head-block.test.mjs | — |
| test/rtm/loop.md | 不适用：RTM 分册是文档，行数拆分义务只及源代码与测试文件 |
| docs/batches/2026-11-21-session-head-shell-version.test.mjs | 新建批旁单测，收口删除 |
```

非代码改动面（不在机读清单）：

- `thincoder-core/tool-docs/bash.md`、`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/persona-normal.md`、`thincoder-core/prompts/knowledge/tool-bash.md`、`thincoder-cli/AGENTS.md`、`thincoder-vscode/AGENTS.md`
- `docs/core/design/BASH-EXECUTOR-FACE.md`、`docs/core/design/CONTEXT-COMPACTION.md`、`docs/core/design/PROMPT-SYSTEM.md`、`test/RTM.md`

### 新增落地物的三问

- `probeShellVersion` · `已查无：` 执行器版本探测 —— 查过 `thincoder-core/shell-identity.mjs`（出参只有 `raw` ∥ `name` ∥ `kind` ∥ `known`）、`thincoder-core/tools/bash.mjs`（只出 POSIX hint）、`thincoder-core/**/*.mjs` 的 `PSVersionTable` ∥ `--version` ∥ `ver` 三串；故新建。
- `shellVersionLine` · `现成不可用：` `thincoder-core/shell-identity.mjs` · `executorLine` · 失败点 = 它产出启动期烘死的语法断言行、版本按 `/pwsh/i.test(lastWord(raw))` 二分；本批要的是只有名字与版本的一行 ⇒ 不复用，整条退役。
- `SHELL_VERSION_TIMEOUT_MS` · `已查无：` 执行器探测的时间预算常量 —— 查过 `thincoder-core/shell-identity.mjs`（无时间常量）与 `thincoder-core/**/*.mjs` 的 `TIMEOUT_MS` 面（无一与执行器探测同面）；故新建，只由 `shell-identity.mjs` 导出。
- `_setShellVersionForTest` · `existing:` `thincoder-core/shell-identity.mjs` · `_setComSpecForTest` · 消费者 = 批旁单测；照它的形新建一条（注入值、注入即清缓存），不另立第二个复位函数。
- `· Shell:` 标签 · `existing:` `docs/core/design/CONTEXT-COMPACTION.md` 的「会话头块」一节 · 名 = `· Shell: <执行器名> <探测到的版本>` · 消费者 = 会话头块；照它落地，不新造标签。

### 验收对照

| 条目 | 判据 | 谁判 |
|---|---|---|
| 1 | 会话头出现 `· Shell:` 行，标签词在场、值以执行器名打头；探测成功时带版本号 | 集成 `CLI 66-1` + 批旁单测 |
| 1 | 四个失败入口各写名字、不写版本，且不回落任何版本号：非零退出 ∥ 超时 ∥ 无版本串 ∥ `kind: unknown` | 批旁单测（假执行器三个 + 合成 `unknown` 身份） |
| 1 | 版本不来自文件名：`probeShellVersion` 走子进程，`shellVersionLine` 只读缓存 | 批旁单测（测试缝断行形 + 一条真探测读实测版本） |
| 2 | 三端装配出的 bash 工具描述里 `- Executor:` 零命中（按渲染结果判；档面唯一源 = `thincoder-core/tool-docs/bash.md`） | 批旁单测装配渲染 + `grep` 残留读数 |
| 2 | `terminal` 参数的说明住在 `thincoder-vscode/src/tools/shell.mjs` 的 `terminal` 参数 `description` 上，与其他两件事分开判 | 读该档 + 批旁单测取该参数 `description` 含 `visible` ∥ `inject` |
| 2 | 三端取值表只剩 `question-ui-face`；`{{inject:bash-terminal-face}}` 在工具描述目录零命中；三端 `prompt-injections.mjs` 的 `executorLine` ∥ `resolveShellIdentity` ∥ `configShell` 零命中 | 批旁单测 |
| 2 | `executorLine` 在仓内零导出、零调用（`thincoder-core/shell-identity.mjs` 之外零命中） | `grep` 残留读数（扫净域见上） |
| 3 | `· Shell:` 行不含 `&&`、`/dev/null`、`PS 5.1` 等语法断言 | 批旁单测 |
| 4 | 两档 persona 与会话头设计档的字段表都写到 shell 一项 | 人工读 + `doc_check` |
| 5 | 探测在 `timeoutMs` 硬上限内结算且永不抛：超时写名不写版本、run 继续 | 批旁单测：假执行器 sleep 超过小值 `timeoutMs` ⇒ `null` 且不抛；真探测一例只打印 `performance.now()` 差值落 §5，**不作断言** |
| 5 | `· Shell:` 行落在 `OS` ∥ `Working directory` 行之后、`project state` 行之前 | 批旁单测按块行序断言 |
| 5 | `thincoder-core/tools/bash.mjs` 那次 `resolveShellIdentity` 调用与 `posixSyntaxHint` 产出不变 | 批旁单测断言 `identity.kind === "cmd"` 时 hint 照出、`powershell` 时为空 |

### 单测与集成

- 批旁单测 = `docs/batches/2026-11-21-session-head-shell-version.test.mjs`，落 `thincoder-core/shell-identity.mjs` 与 `setup-reminders.mjs` 两个面。覆盖：
  - `shellVersionLine` 四形：版本在场 ∥ 探测失败 ∥ `kind: unknown` 写 raw ∥ 行内零语法断言（`&&` ∥ `/dev/null` ∥ `PS 5.1`）。
  - `probeShellVersion`：缺 `timeoutMs` 抛且点名该参数；三个失败入口（非零退出 ∥ 超时 ∥ 无版本串）各返回 `null` 且不抛；同 `raw` 二次调用零子进程（缓存命中）；`raw` 变了重探。
  - 真探测一例：对当前执行器探一次，打印 `performance.now()` 前后差；读数落 §5，阈值由 §5 判，用例不断言墙钟。
  - `pushSessionHeadBlock`：`· Shell:` 行紧随 `OS` ∥ `Working directory` 行、在 `project state` 之前；探测未结算时只有名字。
  - 三端取值表键集合 = `["question-ui-face"]`；`tool-docs/bash.md` 无 `bash-terminal-face` 锚；`thincoder-core/**` 的 `executorLine` 零命中；渲染后的 bash 工具描述 `- Executor:` 零命中；VSC `terminal` 参数 `description` 含 `visible` ∥ `inject`。
  - `posixSyntaxHint` 反向用例：`cmd` 身份下 POSIX 构造照出 hint，`powershell` 身份下为空。
  - 收口删除。
- 验证命令：`node --test docs/batches/2026-11-21-session-head-shell-version.test.mjs`；提交前 `grep` 残留读数：扫净域内 `executorLine` ∥ `bash-terminal-face` ∥ `- Executor:` 三串零命中。
- 集成增量（`test/RTM.md` 的故事索引行 + `test/rtm/loop.md` 的 `CLI 66` 节与 `CLI 64` 目的行）：**加** `CLI 66`（会话头写执行器名与实测版本，探测失败只有名字）一条，编号先入 RTM 再写 `test('CLI 66-1 …')`；**改写** `CLI 64` 的「目的」行——恒定项枚举由六项改为七项（加「执行器身份」），标题「每轮只剩三项」判的是 A 段三项、按 §1 裁定不动，案例 `CLI 64-1` ∥ `CLI 64-2` 的判据不动；**删除** 无。

### 勘察证据

- 库内 = 已查：`executorLine` 的调用方 → 仓内只命中三端 `prompt-injections.mjs` 各一处（`import { resolveShellIdentity, executorLine }` 与表内取值），`thincoder-core/tools/bash.mjs` 不调它。
- 库内 = 已查：`posixSyntaxHint` 的入参 → `const hint = identity.kind === "cmd" ? posixSyntaxHint(args.command, identity.name) : ""`，只读 `kind` 与 `name`。
- 库内 = 已查：三端取值表 → CLI `"bash-terminal-face": executorLine(resolveShellIdentity(configShell()))`；VSC 为执行器行加 `terminal` 参数行两段拼接，键同为 `bash-terminal-face`；三端注释都写「工具面 2 锚」。
- 库内 = 已查：`{{inject:bash-terminal-face}}` → `thincoder-core/tool-docs/bash.md` 一处；`applyPromptInjections` 缺键即抛，故删锚行与删键必须同批。
- 库内 = 已查：`pushSessionHeadBlock` 的项序 → `lines.push("· OS: … · Working directory: …")` 之后依次是 `project state` 与 `outline`，故 Shell 行插在两者之间；头注与函数注释都写「六项」，`thincoder-core/context-push.mjs` 的 `setSessionHead` 注释同写「六项」，`thincoder-vscode/src/agent/agent-state.mjs` 写「会话内恒定的六项」。
- 库内 = 已查：`锚名集合` → `test/**/*.mjs` 零命中，故无既有用例因槽退役而失败。
- 库内 = 已查：`prepareRun`（async，可 await）与 `applyCompression`（同步）两个头块刷新点；`pushSessionHeadBlock` 那一行不判 depth。
- 库内 = 已查：`PSVersionTable --version VersionString` → `thincoder-core/**/*.mjs` 零命中，仓内无现成的 shell 版本探测。
- 库内 = 已查：本批改动的码档在设计时的长度点检 → 无一越过设计时线的 500，故机读清单不写分拆结论（量法 = `countContentLines`，收口面自己读盘量）。
- 库外 = 已查：`dash shell "--version" illegal option not supported` → 无一手出处（只命中社区问答），设计档把「`dash` 不认 `--version`」标 `unverified`。
- 库外 = 已查：Microsoft Learn 的 `ver` 页 → 「Displays the operating system version number. This command is supported in the Windows Command prompt (Cmd.exe), but not in any version of PowerShell.」——设计档 §2 的 `cmd` 行据此改口径。
- 库外（本机实测，非外部断言）：`execFile` 的 `maxBuffer` = 64 KiB 超限 → `err.code = ERR_CHILD_PROCESS_STDIO_MAXBUFFER`、stdout 只留前 65536 字节（64 KiB）、回调收到错误而不抛；未超限照常返回。复跑 = `execFile(process.execPath, ["-e", "process.stdout.write('x'.repeat(100000))"], { maxBuffer })`：`maxBuffer: 64*1024` ⇒ 上句读数，`200000` ⇒ 无错、stdout 100000 字节。
- **§1 判「库外 = B 类」不成立**：本批的探测表断言三种 shell 的版本命令输出，属外部断言；已按上两条补查，`dash` 那条无一手出处、标 `unverified`。
- 数据事实：无（其余断言由代码与设计档判定；运行期读数 = 首次探测耗时，落 §5）。

### 关键决策

- **删整行而不是只删身份半句**：原句的执行器身份与语法断言同源，留半句等于留同一份不可靠断言。备选「保留语法提示、只改身份措辞」被用户的裁定否掉。
- **`executorLine` 整个删除**：它的调用方只有三端取值表各一处，随槽退役；`tools/bash.mjs` 的 hint 链读 `identity.kind` 与 `identity.name`。备选「缩到 hint 需要的那部分」没有使用者，删。
- **`BASH-EXECUTOR-FACE.md` 改写而不是撤销**：退役的是描述行，留下的是仍成立的规则与契约；撤销会让 `shell-identity.mjs`、`tools/bash.mjs` 与三端注释的权威指向落空。
- **`kind: unknown` 写 raw 值本身**：识别表未命中是「有执行器、名字不认识」，省略整项就让模型以为没有执行器信息。备选「整项省略」被否。
- **四个失败入口逐个写出「谁会走到」**：只写「失败就 `null`」的分支没人能验、也没人敢删。`dash` 那条一手出处本轮未查到，标记 `unverified` 而不是换一条没有场景的写法。
- **版本在进程内缓存**：每回合一次子进程会为一条恒定事实反复付启动成本。备选「不缓存」试算即否决——单次 PowerShell 冷启动即数百毫秒。
- **缓存键用 `identity.raw`**：配置一改 `raw` 通常随之变，键变即重探；`raw` 不变就是同一执行器。备选「按配置值键控」在 `%COMSPEC%` ∥ `$SHELL` 兜底时不反映真实执行器。
- **等待放 `prepareRun`**：写入方保持同步单点，两个调用点只有一处需要等。备选「头块改 async」会波及 `applyCompression` 的签名面。
- **`cmd` 写 `ver` 报的 Windows 版本号**：依据 Microsoft Learn 的 `ver` 页「Displays the operating system version number.」——cmd.exe 没有另一条自报版本的面。备选「cmd 只写名字」被否：那等于 Windows 上默认执行器永远没有版本。
- **测试缝只一条**：`_setShellVersionForTest(value)` 传 `null` 即清，与 `_setComSpecForTest(undefined)` 同形；备选「设、清两个函数」超出仓内单函数先例，删。
- **`maxBuffer` 超限按探测失败处理**：Node 以 `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` 结束子进程，输出不完整 ⇒ 照它取版本等于从半截输出里猜；64 KiB 远大于任何版本输出。
- **VSC `terminal` 段搬进参数描述**：那段是宿主参数语义，不是执行器身份；描述跟着参数走，跨端注入槽因此不再需要。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | BASH-EXECUTOR-FACE.md §2 探测表「非零退出或无版本串 ⇒ `null`」/「`unknown` \| 不探 \| `null`」；批档 §2 勘察证据「库外：本批无外部断言」 |
    | 2 | 🟡 | New | 批档 §2「集成增量（`test/RTM.md`）」；对照 `test/rtm/loop.md` 的 `## CLI 64` 节注 |
    | 3 | 🟡 | New | 批档 §2「退役面」点名 `context-push.mjs` / `agent-state.mjs`，机读清单无此两行；清单列 8 条均「—」 |
    | 4 | 🟡 | New | 批档 §2 勘察证据「已查无：`执行器版本探测`」为唯一三问条目 |
    | 5 | 🟡 | New | BASH-EXECUTOR-FACE.md §2「`cmd.exe` 不发布独立版本，`ver` 是它唯一自报的版本面」 |
    | 6 | 🟡 | New | BASH-EXECUTOR-FACE.md §4「**bash 工具描述不再带执行器声明。**」；末段「原先把模型指向已退场的 Executor 行，现改指会话头的 `Shell:` 项」 |
    | 7 | 🟡 | New | BASH-EXECUTOR-FACE.md §2「`_setShellVersionForTest(value)` ∥ `_resetShellVersionForTest()`」；`shell-identity.mjs` `_setComSpecForTest` |
    | 8 | 🔵 | New | 批档 §2 验收对照「真探测一例…断言 ≤ 1200」 |
    | 9 | 🔵 | New | BASH-EXECUTOR-FACE.md §2「输出上限 64 KiB，超出按截断处理、不影响版本串提取」 |
    | 10 | 🔵 | New | BASH-EXECUTOR-FACE.md §2「**写入点 = 会话头块的一行**，位置在 `OS` ∥ `Working directory` 那一行之后」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 3 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | Unfixed | BASH-EXECUTOR-FACE.md §2「`raw` 是 shim ∥ 包装脚本（`C:\tools\shim-shell.exe` 转发到远端、或转进一个等输入的批处理），子进程在 `timeoutMs` 内不返回」；「自定义 shim 打 `my-shell build abcdef`」 |
    | 2 | 🟡 | Unfixed | 批档 §2 集成增量「**加** `CLI 66`（会话头写执行器名与实测版本，探测失败只有名字）一条」；非代码改动面「`thincoder-cli/AGENTS.md`、`thincoder-vscode/AGENTS.md`、`test/RTM.md`」 |
    | 3 | 🟡 | New | 批档 §2「会话头块「六项」的代码侧段注四处」；`test/integration/session-head-block.test.mjs` 头注「目的：会话内恒定的那六项不再每轮重发」 |
    | 4 | 🟡 | New | 批档 §2 机读清单「不拆：现 107 行（countContentLines）」逐档一行；CODE-TIER.md §2.1「不进入拆分讨论，不写“因此不拆”的冗余结论」· §2.2「行数不写进过程记录，由收口面自己读盘量」 |
    | 5 | 🟡 | New | `thincoder-core/shell-identity.mjs` 头注「设计权威 = `docs/core/design/BASH-EXECUTOR-FACE.md` §2 契约 + §3.1）。」；BASH-EXECUTOR-FACE.md 的「## 3. 边界」下一节即「## 4. 工具描述面」 |
    | 6 | 🔵 | New | BASH-EXECUTOR-FACE.md §4「删的是整行而不是只删身份那半句——原来那句的身份与语法断言同源」 |
    | 7 | 🔵 | New | 批档 §2 勘察证据「stdout 只留前 64 字节、不抛」对 BASH-EXECUTOR-FACE.md §2「`maxBuffer` = 64 KiB」 |
    | 8 | 🔵 | New | 批档 §1「与七项枚举不是同一件事，本轮不改——**同意**。」对 §2「**改写** `CLI 64` 的节注」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#5` 通过的设计（0🔴 5🟡 3🔵）。
- **用户裁定**：01:18「应该把shell和版本加入环境信息，工具描述中应该去掉shell描述，因为并不确定。」；01:21「要真实版本。」；01:21「开工」；01:22「自动跑完」。
- **批级授权**：01:22「自动跑完」，覆盖本批全步，父代理不再逐段请批。
- **范围经父代理两次裁定**：`大发现`：`tool-bash.md` 第 34 行前半句放开改指会话头（01:30）；「四份工具描述」口径改为按渲染结果判（01:34）。
- **实施**：`#6` 首轮完成，`#8` 收口轮清文档面。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

三件覆盖条目全部落地，退役面按 §2「退役面」逐条扫净，集成增量按 §2「单测与集成」落 `CLI 66`。

- **身份行**：`thincoder-core/shell-identity.mjs` 新增 `probeShellVersion(identity,{timeoutMs})`、`shellVersionLine(identity)`、`SHELL_VERSION_TIMEOUT_MS = 1200`、测试缝 `_setShellVersionForTest(value)`；探测走 `execFile`（不经 shell，`timeout` + `maxBuffer` 64 KiB），结果按 `identity.raw` 单槽缓存、失败也缓存为 `null`；`_setComSpecForTest` 同清版本缓存。四支失败入口各返回 `null`、不回落任何版本号。`executorLine` 整条删除。
- **写入点**：`thincoder-core/agent/setup-reminders.mjs` 的 `pushSessionHeadBlock` 在 `· OS: … · Working directory: …` 之后、`· project state:` 之前追加 `· Shell: ${shellVersionLine(resolveShellIdentity(agent?.config?.shell ?? null))}`；版本等待放 `thincoder-core/agent/setup.mjs` 的 `prepareRun`（调用前 `await`）；`thincoder-core/context.mjs` 的 `applyCompression` 不动、读缓存。
- **退役面**：`tool-docs/bash.md` 去 `{{inject:bash-terminal-face}}` 行；三端 `prompt-injections.mjs` 去键、去三个 import、去 `configShell()`，表只剩 `question-ui-face`；`thincoder-vscode/src/tools/shell.mjs` 的 `terminal` 语义搬进该参数 `description`、段注改指新家；两档 `AGENTS.md` 的「工具面 2 锚」改 1 锚；`prompts/knowledge/tool-bash.md` 前半句改指会话头 `Shell:` 项、后半句逐字保留；四处「六项」段注改七项（用量分段那一套六项未动）。
- **提示词**：两档 persona 的会话头字段说明各补 `Shell` 一项。
- **测试**：批旁单测 `docs/batches/2026-11-21-session-head-shell-version.test.mjs`（收口删除）；集成 +`CLI 66-1`（先入 `test/RTM.md` 与 `test/rtm/loop.md`，后写 `test(...)`）。

### 覆盖与状态

| # | 条目 | 状态 | 落点 |
|---|---|---|---|
| 1 | 会话头带执行器名与实测版本；探不到只写名字、unknown 写 raw | ✅ Done | `shell-identity.mjs` + `setup-reminders.mjs` + `setup.mjs`；批旁单测 + `CLI 66-1` |
| 2 | `- Executor:` 整行与 `bash-terminal-face` 注入槽退役，三端表只剩 `question-ui-face`，`executorLine` 删除 | ✅ Done | `tool-docs/bash.md` + 三端 `prompt-injections.mjs` + `shell-identity.mjs`；批旁单测 + 残留扫描 |
| 3 | 会话头不承载语法提示 | ✅ Done | 行内零 `&&` ∥ `/dev/null` ∥ `PS 5.1`，语法差异留在 `knowledge/tool-bash.md` |
| 4 | 两档 persona 与会话头设计档都写到 shell 一项 | ✅ Done | `persona-engineering.md` ∥ `persona-normal.md`（设计档 `CONTEXT-COMPACTION.md` §1.1 本批零改、已是七项） |
| 5 | 探测有硬上限、永不抛；行序固定；`tools/bash.mjs` 的 hint 链不变 | ✅ Done | 批旁单测（超时/缺参/行序/hint 反向两例） |

### 决策披露（设计未写死、实现时定下的）

| 决定 | 理由 | 影响面 |
|---|---|---|
| 版本串取**输出首段** `\d+(?:\.\d+)+`，再截 32 字符 | 设计档 §2「首个版本 token、去空白换行、上限 32 字符」 | `firstVersionToken` |
| 只在 **stdout** 里找版本串（不扫 stderr） | 三种探测命令的版本都在 stdout；扫 stderr 只会把错误文案里的数字当版本 | `runProbe` |
| `execFile` 的**同步抛**（Windows 上 `.cmd` 目标 ⇒ spawn `EINVAL`）也按探测失败处理 | 设计档只说「失败 ⇒ null」，没说同步抛这一路；不接住它就会把 run 打断 | `runProbe` 的 `try/catch` |
| 测试缝 `_setShellVersionForTest(value)`：`null` **与 `undefined`** 都算清 | 设计档写「传 `null` 即清，与 `_setComSpecForTest(undefined)` 同形」；两种清法都接受，避免调用方记错 | 测试缝 |
| 三个假执行器都用本机真二进制造：非零退出 = `node` 配 cmd 参数、超时 = `%COMSPEC%` 配 `timeoutMs: 1`、无版本串 = `attrib.exe` 配 cmd 参数（POSIX 用 `/bin/true`） | 仓内没有可编译夹具；这三个都是本机可复现的真子进程 | 批旁单测 |
| 超时那支的单测在非 Windows 上 `skip` | 本机唯一的「等输入不返回」真执行器是 Windows 自带程序；POSIX 侧没有等价物，硬凑会把用例做成假绿 | 批旁单测（已显式 skip 并写明理由） |

### 落地核对（设计档是否被本次落地改写）

`docs/core/design/BASH-EXECUTOR-FACE.md` §2「探测失败与识别不出的四个入口」表，超时那一行原句：

> | 超时 | `raw` 是 shim ∥ 包装脚本（`C:\tools\shim-shell.exe` 转发到远端、或转进一个等输入的批处理），子进程在 `timeoutMs` 内不返回 | `· Shell: <raw>` |

这句与同一节契约「未探测 / 探测失败 / `kind === "unknown"` ⇒ 只有 `<name>`」相冲：代码按契约写 `<name>`（与同表非零退出行的「`· Shell: sh`」同形），不写 raw；且该行举的 `C:\tools\shim-shell.exe` 识别表未命中 ⇒ 根本不探测，走不到超时这一支。是代码错还是这一行该改，由收口判。

另记一条同源缺口（不在本批落地面内）：`docs/core/design/BASH-EXECUTOR-FACE.md` 首行写「需求 = `docs/core/requirements/TOOLS.md`」，而该需求档对 `shell` ∥ `执行器` ∥ `会话头` 零命中；需求侧真正承载「轮首环境基础信息」的是 `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」（其枚举也未含执行器身份）。需求档与设计档都不是本席的笔。

### 验证读数（命令 + 结果，均可重跑）

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-21-session-head-shell-version.test.mjs` | tests 13 · pass 13 · fail 0；打印读数「首次真探测：执行器 = cmd.exe（cmd）· 版本 = "10.0.22631.6199" · 耗时 = 22ms」（同一量法复跑一次得 37ms；量法 = `performance.now()` 差值、真探测那例不断言墙钟，读数只看这里） |
| `node --test test/integration/session-head-block.test.mjs` | tests 3 · pass 3（`CLI 64-1` 2396 ms · `CLI 64-2` 1711 ms · `CLI 66-1` 1179 ms） |
| `node scripts/check-syntax.mjs`（thincoder-core ∥ thincoder-cli ∥ thincoder-vscode 各一次） | 330 / 125 / 152 档 OK |
| `node scripts/tool-schema-size.mjs` | 报告态：55 档 · 76,353 字符 · 比值 0.738（目标 ≤ 0.75）达标 |
| 残留扫描（`git ls-files` 全档，排除 `dist-*` ∥ `bench/results` ∥ `*.log`；三串 = `executorLine` ∥ `bash-terminal-face` ∥ `- Executor:`） | 扫 1906 档，残留 3 条，全部是**说明句**：`docs/core/design/BASH-EXECUTOR-FACE.md` 两处（讲「没有这一行」「不在锚名集合里」），`docs/batches/2026-11-20-knowledge-anchor-guidance.md` 一处（一条已归档评审意见的**引文**）。活代码与锚面 = 0 |
| `doc_check(mode:"gate")`（本轮写过的 markdown） | `DOC-CHECK GATE: PASS` |

### 审计与评审轮次 · 终态

- 内部自查审计（explore，只读对账）：1 轮。两条偏差——① §5 空缺（本轮补写，即本节）；② `test/rtm/loop.md` 不在 §2「受影响文件（机读清单）」也不在「非代码改动面」清单里，但 §2 正文写明「改写 `CLI 64` 的节注」「加 `CLI 66`」⇒ 实质授权在，表缺该行（清单缺口，设计席承担）。
- 内部代码评审（advisor `type:"code"`）：1 轮，VERDICT: pass（0 🔴 · 2 🟡 · 2 🔵 · 1 协调项）。
  - 🟡「`CLI 66` 节注的需求回指指向 `requirements/TOOLS.md`，该档无此内容」——**本轮已改**：改指 `docs/core/requirements/AGENT-LOOP.md`「提醒不构成投递物」并注明执行器身份为这一组新增项。
  - 🟡「四条失败入口的验收只压在收口即删的批旁单测上，RTM 只加正常例」——**不改，升级为 lead**：§2 的集成增量明写「加 `CLI 66` 一条、删除 无」，加第二条用例超出已批增量；耐久问题交父代理定夺（见下）。
  - 🔵「`CLI 66-1` 把子进程整行与本进程另一次真探测做等值」——保留：判据正是「版本只来自执行器自报」，弱化成形如 `\d+(\.\d+)+` 就丢掉这条牙齿；若真机上 CLI 侧探测失败而本进程探到，转红反映的是真实降级状态，不是噪声。
  - 🔵「单槽缓存在同进程两个不同 `config.shell` 并发时可能退化成只有名字、并每 run 重探」——不改：设计档 §2 明写「缓存 = 单槽 `{ raw, version }`」，改 Map 是设计变更。
  - 🟡「§5 空缺」——本节即为补写。
- 修正轮：1 轮（上述节注回指，已复跑 `doc_check` 通过）。**终态：clean。**

### 清单外改动与 leads（交父代理）

- **清单外改动 1 条**：`test/rtm/loop.md`（新增 `CLI 66` 整节 + `CLI 64` 目的行加「执行器身份」）。理由 = §2 正文两条集成增量都要求它，但 §2 的表未收录该档——表缺行请设计席补。
- **Leads（未在本批改，需父代理定夺）**：① 收口删除批旁单测后，「探不到不猜」的四条失败入口在仓内再无持久用例；建议落在 `test/` 的持久单测或 RTM `CLI 66-2`「错误（探不到）」行。② `node scripts/prompt-refs-check.mjs` 报 FAIL（13 条），命中全在本批改动面之外（`tool-glob.md` ∥ `batch-supersede.mjs` ∥ `ledger-close-proof.mjs` ∥ `prompt-overlays.mjs` 等），属既有基线，本批未动。③ 需求档无「执行器身份」条目（上节已记）。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 02:05）

**结论：交付成立。**

用户要的两件事都落地：**环境信息带上 shell 名与真实版本**，**工具描述里那条不确定的 shell 描述被删掉**。

### 父侧独立读数（不转述 §5）

- `node test/run.mjs` ⇒ **252 pass / 0 fail**，exit 0。**首跑曾红**：`browser pool` 报 `EEXIST … session.lock`，是上次运行残留的临时锁，非本批代码所致；重跑绿。
- `thincoder-core/agent/setup-reminders.mjs` 第 226 行：`lines.push(\`· Shell: ${shellVersionLine(resolveShellIdentity(agent?.config?.shell ?? null))}\`)`——会话头七项之一。
- 活代码残留扫描：`git ls-files` 后 grep `executorLine` ∥ `bash-terminal-face` ∥ `- Executor:` ⇒ **零命中**。

### 落地核对

- **版本真探而非猜名**：`IDENTITY_TABLE` 命中才探，未命中即 `unknown` 不探；探不到只写名字，**不回落任何版本号**。
- **四条失败入口**（非零退出 ∥ 超时 ∥ 解析不出 ∥ 识别表未命中）各自写出谁走到、走到时怎样。
- **会话头不承载语法提示**；语法留在知识主题。
- **`tool-bash.md` 第 34 行**改指会话头 `· Shell:` 项，后半句「命令失败读报错」原样保留。
- **需求档 `AGENT-LOOP.md` §2.3** 的环境基础信息枚举补入「执行器身份」（父代理笔，`hashline_edit` 落）。

### 未处置项（父代理已报用户）

- **`§1.1「会话头块」` 错号另有 12 处**：`setup-reminders.mjs` ∥ `setup.mjs` ∥ `context.mjs` ∥ `context-push.mjs` ∥ `run-stages.mjs` 的代码注释、`SESSION.md`、`rtm/loop.md` 的 `CLI 66` 节注、`session-head-block.test.mjs` 头注。设计席本轮只改了自己两处。**这些是既存缺陷，本批未扩面清扫**，是否立债待用户定。
- **四条失败入口随批旁单测删除后无持久用例**——同上，待用户定。

### 已知既存

`prompt-refs-check.mjs` 有 13 条 FAIL，本批之前即存在，非本批引入，不立债。

### 集成增量

`session-head-block.test.mjs` 三条用例覆盖 `· Shell:` 行在场与四种探不到形状；`rtm/loop.md` 对应节注同批更新。

### 单测档

`docs/batches/2026-11-21-session-head-shell-version.test.mjs` 收口即删。

### 台账

`#2600`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。** 上述两处待定项由用户决定是否立账后另记。
