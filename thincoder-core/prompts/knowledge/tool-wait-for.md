aliases: 等待, 轮询, 等条件
每隔 interval_ms 轮询一次，条件一成立或 timeout_ms 一过就返回。

**只在无法自己宣告的状态上用**：一个文件出现、一个端口打开、一个后台 bash 或 browser 任务结束。那些事情没有东西送进会话，所以一次阻塞等待是知道它们的唯一途径。

**绝不等一个子代理、一份评审报告或一个定时器。** 它们在会话空闲时会自己到，所以等待花掉整个预算还什么都学不到。调用之前先问：这个状态反正会自己宣告吗？会的话，结束这一轮。

参数：
- condition（必填），一个语义表达式：
  - `advisor settled` —— 一个在飞的 advisor 评审结束。不鼓励：报告会自动送达，改为结束这一轮。
  - `subagent id:N done` —— 异步子代理 N（来自派生确认的 id）已结。不鼓励，理由同上。
  - `consult done` —— 每个 consult_start 会话都已抽干。只在同步调用方拿不到裁决就无法继续时才等。
  - `bash id:N done` —— 后台 bash 任务 N（来自确认的 id，`bash#N`）结束，或已经离开池。
  - `browser id:N done` —— 后台 browser 任务 N（来自确认的 id，`browser#N`）已结，或已经离开池。
  - `file exists:path` —— path 处的文件存在（相对于 cwd）。
  - `port open:N` —— 有东西在监听 127.0.0.1 的端口 N。
  - 代理内部的条件（advisor / subagent / consult / bash）只对异步会话成立 —— 同步调用在它返回之前就已经结束了。
  - 未知条件是一个显式错误（`wait_for: unsupported condition "..."`），绝不是一次静默等待。
- interval_ms：轮询间隔（默认 1000，下限 100 —— 轮询绝不空转）。
- timeout_ms：总上限（默认 30000；config.json 的 `agent.waitForTimeoutMs` 覆盖它；硬顶 600000，与 execute 一样）。

返回：
- `wait_for: condition satisfied after Nms (N checks): "<condition>"` —— 条件成立。
- `wait_for: timed out after Nms waiting for "<condition>" ...` —— 上限已过，条件仍为假；它绝不烧过上限。
- 打断（Ctrl+C / 取消）立即退出；畸形的条件与不支持的语法显式报错。