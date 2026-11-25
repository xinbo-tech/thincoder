aliases: 联网搜索, 网页搜索, 搜索
DeepSeek 的结果还带一行 `date · authority (0-4) · rerank (0-3)` 与一段长摘要。

配置了 DeepSeek 提供方时，搜索走 DeepSeek；否则在设了 key 时走 Tavily；再否则走 Bing —— `websearch.backend: "local"` 把 DeepSeek 从这条链里拿掉。

用它的场景是本地代码库里没有的信息：当前文档、发布状态、错误信息、API 参考。

参数：
- `query`（必填）：搜索查询。DeepSeek 的操作符原样透传 —— `site:`、`lang:`、`after:` / `before:`，以及带引号的短语。
- `limit`：最多几条结果（默认 8，最多 20）。
- `engine`：指定一个引擎 —— `"bing"`。省略它就搜所有引擎并合并结果。
- `page`：分页页码（1 起算，默认 1）。只在给了 `engine` 时使用。
- `proxy`：`http://host:port`，一个显式代理 —— 只在你确实要用代理时传；没有 `proxy` 参数意味着直连。config.json 里配置的代理不在这里生效：Bing 与境外站点通常需要显式传一个，境内目标不需要。

注意：
- 上网搜索之前，先调 `memory` 工具（action: search）—— 你也许已经从之前的会话知道答案。只在记忆空手时才去用 websearch。
- 它是同步跑的：搜索结束时调用才返回。
- 之后用 `fetch` 读完整的那个结果页。
- **弱引擎警告**：对技术查询，Bing 的索引很吵。第一次 websearch 返回无关的、市政厅级别的结果时，**不要**用同一个查询重试 —— 配置一个搜索 MCP 工具（例如经 MCP 配置的 `glm-websearch`）并把它用于技术查询；websearch 是回退。