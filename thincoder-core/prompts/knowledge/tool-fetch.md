aliases: 抓取, 网页读取, 取页面
Use it after websearch to read full pages. Internal, private and metadata addresses are refused before any request goes out.

Parameters:
- url (required): http/https URL; any other scheme is refused.
- proxy: http://host:port explicit proxy (optional) — use ONLY when passed; no proxy = direct. A proxy set in config.json is not applied here, and neither is a proxy environment variable: pick one per target (github/foreign sites usually need one, domestic sites do not).

Notes:
- With a DeepSeek provider configured, the page is fetched through DeepSeek's servers and comes back as Markdown (`[deepseek] title + content`); otherwise it is fetched locally and HTML is reduced to readable text (scripts, styles, navigation stripped).
- Follows one redirect, http/https only; a redirect into an internal, private or metadata address is refused.
- `FETCH_TIMEOUT` (15 seconds) is the deadline of each search leg and the connect deadline of every proxied request.
  - The Tavily and engine legs abort on it; the DeepSeek leg aborts on its own 15 seconds.
- The local `fetch` leg passes no signal of its own, so it has no request deadline of its own.
  - Direct, it waits as long as the server takes.
  - Through a proxy the CONNECT/TLS phase is capped at 15 seconds and the response-header phase at 60 (the `_headerTimeoutMs` default — raised from the shared 15 because a DeepSeek queue can exceed 15s TTFB).
  - An `http://` target through a proxy keeps 15 seconds for its header phase.
- Non-HTML responses come back as-is, truncated at 200000 chars.
- `fetch.backend: "local"` disables the DeepSeek backend.