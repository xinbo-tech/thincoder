aliases: 任务清单, 待办列表
每次调用替换整个列表。

状态：pending | in_progress | done —— 同义词（completed/finished/complete、todo/open/waiting、active/running/working、……）被接受，并归一化且附一句警告。

- 任何时候恰好保持一项在 in_progress。
- 完成一项就标 done；测试还失败或活只做了一半时，绝不标 done。
- title 必填且不能为空：标题为空的条目被丢弃，回执会指名它。

模式：普通模式（tiny 与 normal）只把 `task` 作为轻量进度清单提供 —— 批次档与台账仍是追踪的权威。
工程模式不提供 `task` —— 该工具不在那个模式的工具表里，所以它的描述不会被编进工程模式的上下文。
一条 pending 条目既不触发完成度追问，也不延长轮次。任何模式下要跨会话 / 项目级追踪，用 `/ledger`。

返回一行回执 —— `Task list updated: N/M done` —— 外加一句警告，指名每一个被归一化或丢弃的状态或标题。