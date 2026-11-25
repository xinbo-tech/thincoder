aliases: 历史, 会话历史, 回看
回想之前说过或做过什么：设计决策、工具调用时序、过去的裁决。

默认（不给 `path`）：本会话的完整记录 —— 从不被压缩，审计完整。

子代理面：eng-coder / eng-designer 子代理拿到的是有界形式 —— 只看父会话，范围限于本批的窗口（它创建之处，或它的第一次派生绑定它的地方，直到下一个批次的起点），`limit` 必填且上限 50，且不给 `path`。

其他一切（explore / plan / coder / tester / consult）不带历史工具：它需要的事实由任务书的 `knownFacts` 承载。

过滤器按 AND 组合（`role` / `keyword` / `tool` / `since`-`until` / `limit` / `direction` —— 语义逐参数；`keyword` 配 `path="all"` 时匹配词与短语，不只是精确子串）。

按时间顺序返回一个 JSON 数组：

```text
[{ts, role, name?, tool_call_id?, content (≈500 chars, truncated marker), tool_calls ([{name, arguments}] - arguments capped at 300 chars)}]
```

没有 `ts` 的消息返回 `ts: null`。`content` 被截到约 500 字符，标记会说明实际能取回什么 —— `user` / `assistant` 的正文：全文在会话文件里；`tool` 结果：会话文件只保留那前 500 字符，更多请重跑那个工具。

跨会话（`path`，可选）：一个会话文件路径，用同样的过滤器深查**那个**会话（相对路径按项目 cwd 解析）。会话大到无法深查时以 `session too large` 被拒绝。

`cwd:<dir>` 列出那个目录的会话槽位（槽位 + 文件路径 + 标题 + 条数 + updatedAt；把一个拷进 `path` 去深查它）。

`all` 搜索每一个**已索引**的会话（跨项目；行里带 `session.file`）。一个从未被索引的会话不可见 —— 用 `path=<file>` 查它，或先跑 `thincoder session index --rebuild` 建索引。

哪个问题用哪个工具：
- 在**本**会话里说过或裁决过什么 → `read_history`（默认）。
- 另一个会话或项目里更早的一段对话 → `read_history` 配 `path` / `cwd`。
- 这次运行改了哪些文件 → `recent_changes`。
- 存下来的知识与约定（跨会话）→ `memory search`。
- 项目的设计文档 → `doc_search`。
- 写出来的代码 → `code_search`。
- 一个 git 快照 → `checkpoint cat` / `versions`。

`read_history` 只读会话消息；文件级改动归 `recent_changes`，知识与约定归 `memory` —— 谁都不能替代谁。