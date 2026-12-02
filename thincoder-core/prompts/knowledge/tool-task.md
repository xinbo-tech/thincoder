aliases: 任务清单, 待办列表, 微步清单
主会话微循环的 0ms 节拍器：`action:"list"` 查看当前清单，`action:"get"` 查看单项；传 `items` 全量建表/替换，传 `complete`/`start` 增量推进，传 `clear: true`（或 `items: []`）一键清表。

清单项只有两个字段：
- `title`（必填，不能为空）：当前微步一句话目标。
- `status`（必填）：`pending | in_progress | done` —— 同义词（completed/finished/complete、todo/open/waiting、active/running/working、……）被接受，并归一化且附一句警告。

查询：
- `action:"list"` 返回 JSON `items`，每项只有当前 1 起 `index`、`title`、`status`。
- `action:"get"` 必须带 `ref`（1 起编号或标题子串），返回同一组字段；查无匹配或缺 `ref` 返回显式错误。
- 查询不得与 `items` / `complete` / `start` / `clear` 混用；不修改清单、不刷新 UI、不注入提醒。空参 `{}` 仍返回错误，不会误清清单。

用法习惯：
- 任何时候保持恰好一项 `in_progress`（聚焦当前这一小片），改完立刻验证并用 `task({ complete: ["1"], start: "2" })` 增量结清并切下一步。实测读数写进交付与验证声明，不写进 task。进度核对与清表尽量在既有工作轮内完成；**已经产出最终响应后，不得仅为清表、面板同步或补收尾声明再开模型轮**。确有未完成项时保留并在交付中说明，绝不为清表把没做的标成 done。
- 模式：普通模式（tiny 与 normal）提供 `task` 作为轻量进度与微步清单 —— 批次档与台账仍是追踪的权威。工程模式不提供 `task`。
- 生命周期同步：存在任务清单时，独立规划步会在开局与周期复盘时检查进展，并按需在规划末尾附 `<task_sync>{...}</task_sync>` 标签静默同步状态（跨多轮未完成任务可继续保留或推进，已完结或切题时可清空/重置）；`task` 更新不附 context nudge。全 `done` 时在回合正常收尾或新用户回合起点自动清表；未闭项在最终响应后按实际状态保留，不触发收尾 sweep 或额外模型轮。跨会话 / 项目级追踪用 `/ledger`。

变更回执为 `Task list updated: N/M done`（或 `Task list cleared.`）、未闭项编号列表及归一化/并发提示；查询回执为上述精简 JSON。
