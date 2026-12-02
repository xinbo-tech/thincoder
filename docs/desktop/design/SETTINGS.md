# Desktop 设置与首启 · 设计

> 需求 = `docs/desktop/requirements/SETTINGS.md`。
> 相邻设计档：`docs/vsc/design/SETTINGS.md` 的控件与 `CONFIG.md` 的原子写。对齐 = 同值同行为、设置面复用。
> 勘察证据：已读七段、弹窗、向导、provider/MCP 和保存面。相关 = 当前桌面设置域。

## 1. 设置与弹窗

设置页按 providers/agent/mcp/env/tools/models/team 等当前段组织，模型选择归 composer。

openSettingsModal 使用 settings.modal 和 SCOPES，复用段体、读取与 exits.handlers。页与弹窗共享草稿状态，关闭只复位对应组。

paintSettings 捕获并复填 data-draft、焦点和滚动，外部写只刷新在场设置面。

## 2. 写路径

所有写经 core writeConfigAtomic。agent patch 的 null 表示删除，slot 权威 mode/guard 只走 session：flags； agent.mode 配置只决定新会话默认值。

agent 段具名控件表（`renderer/views/settings-agent.mjs` 的 `NAMED_FIELDS`）含档位上下文上限三行：`agent.contextCaps.tiny` / `.normal` / `.engineering`（`kind: "number"`，单位 K）。写径同其他具名键：`settings:agent` 单键 patch；空控件不回写（读面照缺省）。值域在主进程：`agent-tools/settings.mjs` 的 `_checkKnownKeyValue` 对三键（逐键与整对象两半写法）只收正整数，0 / 文本 / 表外档名整笔零写。

读面快照 `agentFields` 直展三键值（`loadConfig` 合并后带出 512/1024/1024 缺省），面板因此开箱即显缺省值，无需靠视图层的 `??` 掩蔽。

同一张具名表还含规划步两行（`agent.planningNextMoves.enabled` 布尔、`agent.planningNextMoves.intervalTurns` 数字，CONFIG.md §5.7）。写径与其余具名键同一条：`settings:agent` 单键 patch，值域在主进程 `POSITIVE_INT_PATHS` 判（正整数；`null` = 回缺省）。读面快照带出开关与节拍现值，控件缺省取 4。

provider 探活与保存按当前独立规则；MCP 探活失败不写。删除经 settings-confirm，取消零写。

MCP env/headers 使用行式键值，重复后胜、全空删除，token 不回显。

## 3. 首启

configured 决定是否进入向导。route 提供本地/团队/以后再说，表单复用设置出口，密码换路即清。

本地保存并继续先存后进；校验结果在对应行显示。finishWizard 未配置时显示去保存或仍退出，不静默丢数据。

## 4. 验证

验证弹窗复用、草稿、patch 删除、slot 权威、MCP、首启两路、保存失败和完成护栏。
