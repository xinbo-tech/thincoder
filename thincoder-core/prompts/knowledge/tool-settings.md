aliases: 配置, 设置, 改配置
动作：`list`（所有键与值，摊平）| `get <key>` | `set <key> <value>` —— 进 config.json 的点路径，任意层级都行。

`set` 持久到磁盘（只写你设的那个键；默认值绝不烘焙进来），在运行中的会话里立刻生效 —— 在轮次边界生效的键从下一轮起生效 —— 且该值活过重启。

`list` / `get` 是只读的（planMode 里可用，无审批）；`set` 是审批闸背后的副作用。`/config` TUI 命令是人的等价操作。

已知键做类型检查，所以一个应用会静默丢弃的值会被拒绝：
- 标量键对照它们的内建默认值（`agent.maxTurns` 是数字，`traces.enabled` 是布尔）；
- `agent.mode` 只接受 `tiny`、`normal` 或 `engineering`，设的是新会话的默认值，当前会话不动；`agent.engineering` 是一个派生的只读视图，不能直接设，也不能经 agent 对象设；
- 默认值为 null 的键对照它们真实的消费形状（`defaultModel` 用 `"provider:model"` 形式，`agent.subagentModel` / `shell` 是非空字符串，`memory.team` 是一个带 repo 的对象）。

`null` 清除一个键：该条目离开 config.json，内建默认值生效。字符串类型的键拒绝 `null` —— 没有可回落的“未设置”状态。已知小节下的未知键按原样存储。

敏感键**绝不**明文回显：list / get / set 的回复显示 `••••（masked）`；设置一个敏感键是允许的，且照常存储。

一个键算敏感，条件是某个路径段看起来像凭据（`apiKey`、`token`、`secret`、`password`、`authorization`、`cookie`、`credential` ……），或它位于某个 `headers` / `env` 段之下。