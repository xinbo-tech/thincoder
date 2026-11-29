aliases: 命令行, 终端, 执行命令, shell
用来跑命令、构建、测试。

**改用专用工具，而不是 bash：**
- `cat` / `head` / `tail` / `sed -n` / `Get-Content` / `node -e "fs.readFileSync(...)"` / `python -c "open(...).read()"` 读文件或切片抓源码碎片 → 一律改用 `read` 一次读入完整代码文件（读碎片会漏掉上下游调用链与状态约束）
- `ls` / `dir` → `ls`
- `find` / glob 搜索 → `glob`
- `grep` / `rg` → `grep`
- 改文件内容 → `write` / `edit` / `hashline_edit` / `apply_patch`（改一处也一样；命令工具写盘几乎必因字符集写坏）
- `git diff` / `git status` / `git log` → `git` 工具

参数：
- command（必填）：要执行的 shell 命令
- timeout：超时毫秒数（同步运行默认 120000；后台运行没有默认值 —— 显式给的超时仍然生效；没有上限）
- filter：可选 —— 一个正则；只返回匹配它的输出行（不区分大小写）。仅同步运行可用：后台运行没有可过滤的结果，它会返回一句说明，你就去 grep 它的日志。
  用它，而不是手写管道接 `findstr`/`grep`。
- async：在后台运行（默认 false）—— 立即返回一个确认（bash#<id>、日志路径）；进程退出时结果以摘要送达。仅深度 0 可用。
- ledger：这次调用所服务的在途台账行 —— `"#N"` 或 `"N"`。
- project：存放 `PROJECT-MANIFEST.json` 的项目根（绝对路径或相对于 cwd）。
  `bash` 自身没有定位参数，`project` 不会改变命令运行的位置。

输出格式：
```
[stdout]:
<standard output, or "(empty)">

[stderr]:
<standard error, only present if non-empty>

(exit code N)
```

注意：
- 这里**没有** TTY —— 编辑器、分页器（vim、less）与交互式提示**会**挂起。永远传非交互参数：`git commit -m`、`git --no-pager`、能用的地方加 `-y`/`--yes`
- 环境已设置 GIT_PAGER=cat、PAGER=cat、EDITOR=true、TERM=dumb —— 但仍要永远使用非交互参数
- 输出按字符数被两道独立上限各截一次。每条流（stdout 与 stderr）只在其缓冲区低于 2,000,000 字符时继续累积；超过之后该流的余下部分被丢弃，且不作提示。
  拼装好的结果再被截到 200,000 字符；被截的结果末尾是 `[... truncated: N chars omitted — redirect to a file if you need the full output]`，其中 N 计的是这第二次截断删掉的内容。
  丢失的尾部可能含有错误，所以在信任成功之前，先读已保存日志文件的尾部。
  用 `filter` 收窄，而不是手写管道。
  把大输出重定向到文件抢救，是本表末尾「绝不」规则的两个例外之一：那些字节来自命令，不是来自你。
- 查 `[stderr]` 里的错误信息、警告与诊断输出 —— 它与 `[stdout]` 分开，让你能快速定位问题。
- Shell 身份：bash 工具用的 shell **不**固定 —— 它取决于配置与环境。当前执行器声明在会话头的 `Shell:` 项里，连同它报告的版本；按**那个** shell 写命令，命令失败时读它的错误输出以确认实际的 shell。
- 绝不用 bash 读、复制或传输机密文件（.env、密钥、token）
- 没有用户明确确认，**不要**运行破坏性命令（rm -rf、force-push、drop table）
- 跑过会改动文件的命令（git checkout、npm install 等）之后，`code_search` 语义索引可能滞后 —— `repo_graph` 会按文件 `mtime` 自动增量同步。
- 项目内的文件操作优先用 read/glob/grep/ls —— 文件工具与 bash 到达同一批路径（没有目录限制）。
- **绝不**通过命令工具改文件内容。改一处和改一批一样。判据是字节怎么落到盘上，不是命令长什么样：一行 `-replace`、`Set-Content`、`sed -i`、重定向，和写一个脚本再跑，是同一类。改用 write/edit/insert_after/apply_patch。编辑工具报错，只许重读、再调编辑工具、或停下问，不许改走命令工具写盘。
  命令工具写盘几乎一定会把文件写坏，因为字符集对不上。
  这条规则不禁两件事：把命令自身的输出重定向到文件以抢救大结果（见上面的输出上限说明），以及 `bash mkdir` —— 它创建目录，不写任何内容。