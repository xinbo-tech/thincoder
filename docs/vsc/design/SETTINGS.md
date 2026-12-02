# VSC 配置面板 · 设计

> 配置语义 = `docs/core/design/CONFIG.md`；provider = `docs/core/design/PROVIDER.md`。
> 相邻设计档：`CONFIG.md` 的原子写与 `WEBVIEW-PROTOCOL.md` 的快照。对齐 = config 单源、差异提交。
> 勘察证据：已读六类设置、打开快照、回填、MCP、删除与 watch。相关 = 当前 VSC 设置面。

## 1. 信息架构

Providers、Agent、Consult & Advisor、Tools & Services、Environment、团队按当前卡片组织。模型选择归会话输入面，不另建设置默认模型控件。

各控件使用当前 picker/表单；会话模式使用 tiny/normal/engineering 固定选项；MCP env/headers 用行式键值，空键值不提交、重复后胜、全空删字段。

## 2. 打开与回填

openSettings 发 getAgentSettings，host 按当前顺序推 index/provider/proxy/websearch/shell/agent 等快照，agentSettings 是 build 触发拍。

updateProxySettings/updateShellCandidates/updateWebsearchSettings/updateIndexStatus 等回填活控件；聚焦输入不被覆盖，不重建整卡。

## 3. 写值

change-to-save 只发实际编辑字段，屏值相对该控件基线有变化才发送。快照未到、blur/Enter 未改和其他字段默认值不得写盘。

显式空 uri 删除 proxy；System default 删除 shell；自定义 shell 空值不发送。advisor 等部分载荷从磁盘合并，缺席与显式 null 区分。

保存失败经 providerError 到对应设置段；成功回执只恢复相应控件。
agent 卡的档位上下文上限三键（`agent.contextCaps.{tiny,normal,engineering}`，单位 K，缺省 512 / 1024 / 1024）：面板逐档一个 number 控制（`ag-cap-tiny` / `ag-cap-normal` / `ag-cap-eng`），改动只发 `contextCaps` 这一组字段；空控件不上送（键不落盘 = 缺省生效）。

值域在写面判：`saveAgentSettingsFromPanel` 过 `positiveIntValue` 逐键收正整数。0 ∥ 负 ∥ 小数 ∥ 表外档名，四者都整载荷零写并点名该键，回串由 `postProviderError` 写到 agent 段。采集层不折值：面板里打下的 `0` 原样上送，不被当成「未填」删键。

读面 `loadAgentSettings` 过 `resolveContextCaps` 逐键归一，快照恒交三键整表。手写只落 tiny 一档的部分表，不会让 `normal` / `engineering` 交成 undefined。

agent 卡的规划步（`agent.planningNextMoves.enabled` 总开关、`agent.planningNextMoves.intervalTurns` 节拍，CONFIG.md §5.7）各一个控件：开关 `id=ag-planning`、节拍 `id=ag-planning-interval`（number，缺省 4），同属 `planningNextMoves` 字段组提交。空节拍控件不上送（键不落盘 = 缺省生效）；值域在写面判 —— `saveAgentSettingsFromPanel` 过 `positiveIntValue` 收正整数，非正整整载荷零写并点名该键。快照 `agentSettings()` 带出该键的整表，面板首帧不靠 `?? 4` 掩默认值。

## 4. 删除与外部变化

provider/MCP/密钥/令牌/模型菜单删除统一 _confirmSecretDelete，取消零发值。直通删除不得用于这些不可复得入口。

startConfigWatch 用 stat 元组和自写基线抑制回声，外部写经 _pushSettingsLight 可见；dispose 释放监听和定时器。

## 5. 验证

验证快照齐、聚焦不覆盖、未编辑零写、显式删除、部分载荷、MCP 行值、外部写/自写和失败可见。
