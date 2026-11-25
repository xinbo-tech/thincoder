aliases: 进程, 结束进程
list 每个进程返回一行（名称 / PID，Windows 上另加内存）；kill 返回一行确认。

**改用 process，而不是 bash：**
- `tasklist`（Windows）/ `ps aux`（POSIX）→ process

参数：
- action（可选，默认 'list'）：list —— 显示运行中的进程；kill —— 终止一棵进程树（target: pid）或一个后台任务（target: id）
- name：（list）子串过滤（不区分大小写），例如 "node"、"python"
- pid：（kill）进程 id —— 整棵树被终止（win32 上是 taskkill /T /F；POSIX 上是整组 kill）
- id：（kill）后台任务 id —— 来自 `bash#N` 或 `browser#N` 确认里的那个 N，按数字给。bash ⇒ 它的进程树被终止；browser ⇒ 排队中的任务被丢弃，运行中的被中止（浏览器本身不被杀）；两种情况下该条目都离开池，也不会再送摘要（bash 任务到目前为止的日志仍可读）。

注意：
- kill 是破坏性的：恰好给一个目标（pid 或 id —— 绝不给两个），它与其他破坏性动作走同一道审批闸 —— 杀之前先确认。
- 重复 kill 是幂等的（同一次确认，不会杀两次）；未知或已经结束的任务 id 以 `Error: ...` 回来。