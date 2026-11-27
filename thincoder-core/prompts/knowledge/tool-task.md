aliases: 任务清单, 待办列表, 微步清单
每次调用替换整个列表。适合作为主会话微循环的 0ms 节拍器：把大任务切成 1–3 个文件即可独立验证的小切片，逐片推进、当步验证。

字段：
- `title`（必填，不能为空）：当前微步一句话目标。
- `status`（必填）：`pending | in_progress | done` —— 同义词（completed/finished/complete、todo/open/waiting、active/running/working、……）被接受，并归一化且附一句警告。
- `targets`（可选，建议给）：本微步只动哪 1–3 个文件。
- `evidence`（可选，建议给）：动手前已读到的事实/锚点（来自 `peek`/`read`/`grep`）。
- `verify`（可选，建议给）：本微步改完立刻跑的定向验证（如 `doc_check` 或单测命令）。
- `result`（可选，标 `done` 时建议给）：本微步刚跑完的实测读数。

用法习惯：
- 任何时候保持恰好一项 `in_progress`（聚焦当前这一小片），改完立刻验证并填 `result` 标 `done`，再切下一项；测试还失败或活只做了一半时不标 `done`。
- 模式：普通模式（tiny 与 normal）提供 `task` 作为轻量进度与微步清单 —— 批次档与台账仍是追踪的权威。工程模式不提供 `task`。
- 一条 pending 条目既不触发完成度追问，也不延长轮次。跨会话 / 项目级追踪用 `/ledger`。

返回回执 `Task list updated: N/M done`、当前活跃微步摘要（如有 `targets`/`verify`）及归一化/并发提示。
