aliases: 时间, 当前时间, 日期
**改用 get_current_time，而不是 bash：**
- `date` / `time` → get_current_time

任务依赖当前时间或日期时（截止期、新鲜度、时间戳）就用它，而不是 shell 出去。

返回 `Date` / `Timezone` / `Weekday` / `Local` 各行（UTC 加本地时区）。