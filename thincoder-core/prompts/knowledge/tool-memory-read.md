aliases: 记忆, 只读记忆, 检索记忆
两个动作：

- `search` —— 找之前会话里存下的知识。每条结果行带 `[layer]` 加条目 id，id 的前缀就是层。
- `list` —— 盘点记忆里有什么，一条条目一行：`[layer] id [type] title (date)`。被截断的清单会注明完整条数。

在重新探索项目可能已经知道的东西之前用它：一条已存的规则、一个决策、一个调试模式。会话消息历史**不在**记忆里 —— 那是 `read_history`。

写入记忆归拥有写权的角色。那些动作不属于这个工具面，直接调用一个会在写入任何东西之前被拒绝。

层 = 记忆的层级：personal（私有）/ project（经本仓库的 .thincoder/memory/ 共享）/ team（仅 CLI，由 git 同步）。`[layer]` 标签、id 前缀与 `layer` 参数是同一个概念。

两个动作都可以给 `layer` —— 省略就读每一层。

其余参数：

- `type` —— 按条目类型过滤 list：rule（编码标准）· knowledge（项目事实）· decision（架构决策）· pattern（调试 / 工作流模式）。
- `keyword` —— 按标题或内容的子串过滤 list。
- `query` —— search 的自然语言问题。
- `limit` —— 限制行数（list 默认 50，search 默认 5）。