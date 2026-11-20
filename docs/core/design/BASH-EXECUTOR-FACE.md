# bash 执行器身份（BASH-EXECUTOR-FACE）· 设计

> 需求 = `docs/core/requirements/AGENT-LOOP.md` §2.3「主循环」的「提醒不构成投递物」一条（轮首的环境基础信息一组）；会话头块字段与装配点 = `docs/core/design/CONTEXT-COMPACTION.md` §1「双线与安全点」的「会话头块」一节；锚替换原语 = `docs/core/design/PROMPT-SYSTEM.md`。
> 相邻设计档：`docs/core/design/MANIFEST.md` §2.6（会话头里项目状态那一行）。

## 1. 规则与理由

**执行器身份写进会话头，工具描述不写执行器。** 会话头是环境事实那一面：它回答「这台机器上 bash 工具背后的执行器是什么」，模型读了自己决定写什么命令。

工具描述在会话启动时装配一次、进程内不刷新，写死的一句语法承诺会在执行器或版本变化时说反，且模型无法从描述上察觉它已经过期。

**会话头那一项带可检索标签 `Shell:`。** 知识主题要能把模型指到这一项，只写值就指不到；标签是这条指路的落点，不是装饰。

**版本必须由执行器自己报出，不得由可执行文件名推断。** 文件名与实际版本无关：`pwsh` 可以是 7.x 也可以是 5.1 的改名，shim 可以把任意版本挂在任意名字上。按名字断言语义把两个互不相关的事实绑成一条，改名即说错。

**探测不到就只写名字，不回落成任何一个版本号。** 猜一个版本比不写版本更坏，因为模型会照着猜的版本写命令。

**每一条探测失败支都写清谁会走到它。** 失败面只写「就返回 `null`」而不写谁触发，等于把「探不到不猜」变成一条没人走得到的分支：没人能验它，也没人敢删它。

**认不出的执行器也照样写进会话头。** 识别表未命中时写 raw 值本身（与 `resolveShellIdentity` 的 `unknown` 分支同源），让模型知道真有执行器、只是名字不认识。这一支不探测，也没有版本可写。

**会话头不承载语法提示。** `&&` 能否用、`2>/dev/null` 换成什么，这类判断依赖版本与执行器语义，写进一条恒定行就会过期；语法差异留在知识主题 `tool-bash.md`，会话头只回答环境是什么。

**版本按执行器 raw 值在进程内缓存一次。** 同一进程内执行器不变，每回合重探等于为一条恒定事实反复付一次进程启动。缓存键 = `identity.raw`：配置改了、raw 换了就重探，raw 不变就是同一个执行器、版本也不变。

**`posixSyntaxHint` 的身份门不动。** hint 是逐执行即时的、读当次探测值的提示，不是启动期烘死的描述；它与描述面是两件事，本机制退役的是后者。

## 2. 接口契约

`thincoder-core/shell-identity.mjs` 仍是执行器身份单源，`resolveShellIdentity(configShell)` 的出参形状不变（`raw` ∥ `name` ∥ `kind` ∥ `known`）——`thincoder-core/tools/bash.mjs` 的 `posixSyntaxHint` 门（`identity.kind === "cmd"`）继续读它。新增四个导出：

- `probeShellVersion(identity, { timeoutMs })` → `Promise<string|null>`：按探测表探一次执行器自报版本；**硬上限 = `timeoutMs`，超时即 `null`，永不抛、永不拒绝**。`timeoutMs` 必填、无默认：缺参即抛并点名该参数。
- `shellVersionLine(identity)` → `string`：同步读缓存，`<name>` 或 `<name> <version>`。未探测 / 探测失败 / `kind === "unknown"` ⇒ 只有 `<name>`。
- `SHELL_VERSION_TIMEOUT_MS` = `1200`：时间预算常量，由本档导出，装配点原值传入。
- `_setShellVersionForTest(value)`：一条测试缝，形照 `_setComSpecForTest`（注入值、注入即清缓存）——传 `null` 即清，不另立复位函数。`_setComSpecForTest` 同样清版本缓存——两者是同一条身份链上的事实。

**探测表**（按 `kind` 选命令，命令里的 `<raw>` = `identity.raw`）：

| kind | 探测命令 | 取值 |
|---|---|---|
| `powershell` | `<raw> -NoProfile -NonInteractive -Command "$PSVersionTable.PSVersion.ToString()"` | 首个匹配 `\d+(\.\d+)+` 的串（5.1.x ∥ 7.x 同一命令） |
| `posix` | `<raw> --version` | 首个匹配 `\d+(\.\d+)+` 的串 |
| `cmd` | `<raw> /d /c ver` | `ver` 输出的首个版本串；它是 Windows 版本号——依据 Microsoft Learn 的 `ver` 页「Displays the operating system version number.」，cmd.exe 没有另一条自报版本的面 |
| `unknown` | 不探 | `null` |

版本串收窄：取首个版本 token、去空白与换行、上限 32 字符；不匹配的一律 `null`。

**探测失败与识别不出的四个入口**——每个入口写清谁会走到它、走到时会话头写什么：

| 入口 | 谁会走到 | 走到时写什么 |
|---|---|---|
| 非零退出 | `/bin/sh` 指向 `dash`：`dash` 不认 `--version`，以非零状态退出（`posix` 行的实际入口） | `· Shell: sh`——名字在、版本不写 |
| 超时 | `raw` 的尾词命中识别表，可执行文件本身却是包装脚本（`C:\tools\shim\pwsh.exe` 转发到远端、或转进一个等输入的批处理），子进程在 `timeoutMs` 内不返回 | `· Shell: <name>`——识别表里的显示名（上例即 `PowerShell (pwsh)`），版本不写 |
| 有输出但解析不出 | 执行器自报的内容里没有 `\d+(\.\d+)+`（尾词命中识别表的包装脚本：`C:\tools\bash.exe` 的 `--version` 只打 `my-shell build abcdef`） | `· Shell: <name>`——上例即 `bash`，版本不写 |
| 识别表未命中 | `IDENTITY_TABLE` 只认八个尾词，别的名字（`C:\tools\my-shell.exe`）落到 `kind: "unknown"` | `· Shell: <raw>`，且不探测 |

**执行方式是 `execFile`，不经过 shell。** 参数按空格切好直接交给可执行文件，`raw` 带空格的路径（`C:\Program Files\PowerShell\7\pwsh.exe`）不需要引号；`timeout` 交给 `execFile` 的 `timeout` 选项，超时由 Node 杀掉子进程，回调收到错误 ⇒ `null`。

`maxBuffer` = 64 KiB。超出时 Node 以 `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` 结束子进程、只留前 64 KiB，回调收到错误 ⇒ 这一趟按探测失败处理（`null`）。64 KiB 远大于任何一种版本输出，这条上限只在执行器打出异常长内容时生效。

**缓存 = 单槽 `{ raw, version }`。** 探测前比对 `identity.raw`：相同 ⇒ 直接返回缓存值（含缓存 `null`——探测失败同样只付一次代价，不每回合重试）；不同 ⇒ 覆盖重探。

配置变化与缓存的组合：`resolveShellIdentity` 的 memo 按配置值键控，配置一改就重算身份、`raw` 随之变化 ⇒ 版本缓存键不同 ⇒ 重探；配置改动后 `raw` 仍相同（大小写或空白差异被 trim 抹平）⇒ 同一个执行器、版本本就不变 ⇒ 命中是正确值。同一进程内同一个名字后来指向另一个二进制（PATH 变化、shim 换指向）不在本机制的重探范围内——这条假设与 `resolveShellIdentity` 的 memo 同源，且会话头的重建点读的也是同一次探测结果。

**写入点 = 会话头块的一行。** 位置由 `docs/core/design/CONTEXT-COMPACTION.md`「会话头块」一节的块形状定死：`· OS:` 与 `· Working directory:` 那一行之后、`· project state:` 之前；`pushSessionHeadBlock` 的项序注记里它排在「OS 与工作目录」之后。

```text
· Shell: PowerShell (pwsh) 7.4.6
· Shell: cmd.exe 10.0.26100.2314
· Shell: fish
· Shell: C:\tools\shim-shell.exe
```

`pushSessionHeadBlock(agent, { outline })` 的签名与同步性不变，`· Shell:` 行由 `shellVersionLine(resolveShellIdentity(agent.config?.shell ?? null))` 现取。

探测的等待放在 `thincoder-core/agent/setup.mjs` 的 `prepareRun` 里、调用 `pushSessionHeadBlock` 之前：`await probeShellVersion(identity, { timeoutMs: SHELL_VERSION_TIMEOUT_MS })`。

压缩后重建头块（`thincoder-core/context.mjs` 的 `applyCompression`）不等待探测，读缓存——那时探测早已结算；未结算（首次超时）就只写名字。

**时间预算 = 1200 ms，每进程一次。** 首次 run 起点等这一次，之后每次重建头块零进程、零等待。超时 ⇒ 名字行照写、run 继续——这一条是「探不到不得阻塞启动」的落点；探测本身只读子进程输出，不碰网络、不写盘。

## 3. 边界

- 会话头不写语法提示（`&&` 能否用、`2>/dev/null` 换成什么之类）——语法差异留在知识主题 `tool-bash.md`，会话头只回答环境是什么。
- 不改 `thincoder-core/tools/bash.mjs` 的 `posixSyntaxHint` 判断：它读 `resolveShellIdentity` 的 `kind` 与 `name`，本机制不触碰那次调用，也不往 hint 文案里加版本。
- 不改 `resolveShellIdentity` 的出参形状与 memo 键。
- 不探测 VSC 的 `terminal: "visible"` 面：那里跑的是用户自己的终端，执行器由宿主 shell integration 决定，工具侧看不见。
- 版本不做磁盘缓存：跨进程复用会引入失效判据（升级、shim 换指向），而每进程一次的代价已在预算内。
- 会话头的 `· Shell:` 行不是语法判据的替代品：模型据它自己判断怎么写命令，写错了照旧读命令的报错。

## 4. 工具描述面

**bash 工具描述不带执行器声明。** `thincoder-core/tool-docs/bash.md` 没有 `{{inject:bash-terminal-face}}` 这一行，锚名 `bash-terminal-face` 不在锚名集合里；三端 `prompt-injections.mjs` 的取值表只有 `question-ui-face`。

那条描述行退役的理由与 §1 同一条：执行器身份与语法断言写在启动期烘死的描述里，执行器一换就说反，而模型无法从描述上察觉它过期。身份与语法断言同源，留半句等于留下同一份不可靠的断言，因此整行退场，不做半句保留。

**退役的槽不留空壳。** 取值表里的键、它带来的 `resolveShellIdentity` ∥ `executorLine` ∥ `loadConfig` import 与端侧 `configShell()` 兜底函数都不在档上——一个永远写空值的键只是把同一个错误藏进下一处。

**VSC 的 `terminal` 参数语义住在参数自己的描述里。** 那段说的是 VSC 宿主独有的参数（`visible` 把命令送进用户自己的可见终端、继承其 shell 状态；`inject` 只填入不执行），与执行器身份无关，因此跟着参数走：它住在 `thincoder-vscode/src/tools/shell.mjs` 的 `terminal` 参数 `description` 上，只在该参数出现的工具表里出现；CLI 与桌面没有这个参数。

**知识主题的指路指向会话头的 `Shell:` 项。** `thincoder-core/prompts/knowledge/tool-bash.md` 的 `- Shell identity:` 行写「当前执行器在会话头的 `Shell:` 项声明，连同它的版本」；该行后半句「and when a command fails read its error output to identify the actual shell」原样保留，它是这条指路失效后的兜底。