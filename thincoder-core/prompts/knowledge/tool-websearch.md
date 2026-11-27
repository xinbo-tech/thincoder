aliases: 联网搜索, 网页搜索, 搜索
**MCP 搜索优先**：如果工具表里已经挂了 MCP 搜索工具（如 `*_web_search*`、`*_search_prime`），技术排障、查已知 bug、查官方文档与一般核实**直接先调 MCP 搜索工具**，不要先调 `websearch`；只在未配置 MCP 搜索或它调用失败时，才回退到 `websearch`。

DeepSeek 的结果还带一行 `date · authority (0-4) · rerank (0-3)` 与一段长摘要。

配置了 DeepSeek 提供方时，搜索走 DeepSeek；否则在设了 key 时走 Tavily；再否则走 Bing —— `websearch.backend: "local"` 把 DeepSeek 从这条链里拿掉。

用它的场景是本地代码库里没有的信息：已知 bug / GitHub issue、当前文档、发布状态、错误信息、性能调优、API 参考。

参数：
- `query`（必填）：搜索查询。DeepSeek 的操作符原样透传 —— `site:`、`lang:`、`after:` / `before:`，以及带引号的短语。
- `limit`：最多几条结果（默认 8，最多 20）。
- `engine`：指定一个引擎 —— `"bing"`。省略它就搜所有引擎并合并结果。
- `page`：分页页码（1 起算，默认 1）。只在给了 `engine` 时使用。
- `proxy`：`http://host:port`，一个显式代理 —— 只在你确实要用代理时传；没有 `proxy` 参数意味着直连。config.json 里配置的代理不在这里生效：Bing 与境外站点通常需要显式传一个，境内目标不需要。

注意：
- 涉及本项目历史约定/过往踩坑时可顺手查 `memory`（action: search）；遇到外部软件/框架/社区已知问题直接上网搜，不要因为未查记忆而拖延搜索。
- 它是同步跑的：搜索结束时调用才返回。
- 之后用 `fetch`（或 MCP 网页阅读工具）读完整的那个结果页。
- **弱引擎警告**：对技术查询，Bing 的索引很吵。第一次 websearch 返回无关结果时，**不要**用同一个查询重试 —— 立刻改用工具表里的 MCP 搜索工具（若未配置再考虑配置一个）；websearch 是回退。