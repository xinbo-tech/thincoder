aliases: 任务清单, 待办列表, 微步清单
主会话微循环的 0ms 节拍器：支持三种调用形——传 `items` 全量建表/替换、传 `complete`/`start`（按 1 起编号如 `"1"`、标题子串或 `"all"`，可附顶层 `result`）做增量推进而不重抄整表、传 `clear: true`（或 `items: []`）一键清表。

全量项字段：
- `title`（必填，不能为空）：当前微步一句话目标。
- `status`（必填）：`pending | in_progress | done` —— 同义词（completed/finished/complete、todo/open/waiting、active/running/working、……）被接受，并归一化且附一句警告。
- `targets`（可选，建议给）：本微步只动哪 1–3 个文件。
- `evidence`（可选，建议给）：动手前已读到的事实/锚点（来自 `repo_graph`/`read`/`grep`）。
- `verify`（可选，建议给）：本微步改完立刻跑的定向验证（如 `doc_check` 或单测命令）。
- `result`（可选，标 `done` 时建议给）：本微步刚跑完的实测读数。

用法习惯：
- 任何时候保持恰好一项 `in_progress`（聚焦当前这一小片），改完立刻验证并用 `task({ complete: ["1"], start: "2", result: "..." })` 增量结清并切下一步；全部完成后用 `task({ clear: true })` 或把余项全置 `done`（回合正常收尾时全 `done` 清单会自动清表收起面板）。
- 模式：普通模式（tiny 与 normal）提供 `task` 作为轻量进度与微步清单 —— 批次档与台账仍是追踪的权威。工程模式不提供 `task`。
- 生命周期同步：存在任务清单时，独立规划步会在开局与周期复盘时检查进展并按需在规划末尾附 `<task_sync>{...}</task_sync>` 标签静默同步状态（跨多轮未完成任务可继续保留或推进，已完结或切题时可清空/重置）；执行期与交卷前均不再向对话流注入陈旧提醒或回推重跑。全部 `done` 时回合正常收尾或新用户回合起点会自动清表；跨会话 / 项目级追踪用 `/ledger`。

返回回执 `Task list updated: N/M done`（或 `Task list cleared.`）、当前活跃微步摘要、未闭项编号列表及归一化/并发提示。
