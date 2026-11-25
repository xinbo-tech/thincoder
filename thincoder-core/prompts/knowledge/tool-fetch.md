aliases: 抓取, 网页读取, 取页面
用在 websearch 之后，读完整页面。内部、私有与元数据地址在任何请求发出之前就被拒绝。

参数：
- url（必填）：http/https URL；其他任何协议都被拒绝。
- proxy：http://host:port 显式代理（可选）—— **仅**在你传它时使用；不传 = 直连。config.json 里设置的代理不在这里生效，代理环境变量也不生效：按目标各挑一个（github / 境外站点通常需要，境内站点不需要）。

注意：
- 配置了 DeepSeek 提供方时，页面经 DeepSeek 的服务器抓取，以 Markdown 回来（`[deepseek] title + content`）；否则在本地抓取，HTML 被压成可读文本（脚本、样式、导航被剥掉）。
- 最多跟随一次重定向，仅 http/https；重定向到内部、私有或元数据地址会被拒绝。
- `FETCH_TIMEOUT`（15 秒）是每条搜索腿的期限，也是每个走代理请求的连接期限。
  - Tavily 腿与引擎腿在它上面中止；DeepSeek 腿按它自己的 15 秒中止。
- 本地的 `fetch` 腿不传自己的信号，所以它没有自己的请求期限。
  - 直连时，服务器要多久它等多久。
  - 走代理时，CONNECT/TLS 阶段上限 15 秒，响应头阶段上限 60 秒（`_headerTimeoutMs` 的默认值 —— 从共用的 15 秒抬高，因为 DeepSeek 的排队可能超过 15 秒 TTFB）。
  - 一个 `http://` 目标经代理时，头部阶段仍是 15 秒。
- 非 HTML 的响应原样返回，截到 200000 字符。
- `fetch.backend: "local"` 关掉 DeepSeek 后端。