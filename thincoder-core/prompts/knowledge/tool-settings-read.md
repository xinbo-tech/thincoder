aliases: 配置, 只读配置
这里什么都不写：没有键被写入或清除。

两个动作：`list`（所有键与值，摊平）与 `get <key>` —— 进 config.json 的点路径，任意层级都行。

敏感键**绝不**明文回显：list / get 的回复显示 `••••（masked）`。

一个键算敏感，条件是某个路径段看起来像凭据（`apiKey`、`token`、`secret`、`password`、`authorization`、`cookie`、`credential` ……），或它位于某个 `headers` / `env` 段之下。

用它以一条读数回答「这个会话是怎么配置的」，而不是猜 —— 哪个提供方与模型、哪些上限、哪些开关是开的。

改配置归主 agent。它是一个持久到 config.json 并热应用到活会话的副作用，所以不属于这个工具面 —— 直接调用它，会在写入任何东西之前被拒绝。