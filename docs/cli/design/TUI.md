# TUI 界面核心 · 设计

> 需求 = `docs/cli/requirements/TUI.md`。
> 相邻设计档：`docs/render-core/design/RENDER-CORE.md` 的显示宽度和 core 的队列机制。对齐 = 纯渲染、宿主薄壳。
> 勘察证据：已读输入管线、状态、帧布局、模态、滚动与回合收尾。相关 = 当前 ANSI TUI。

## 1. 管线

stdin 经 input-face 做 UTF-8 流式解码、鼠标剥离、bracketed paste、跨片 CSI 尾部暂存与键盘协议翻译（`keyboard-protocol.mjs`：Kitty CSI-u 小键盘/功能键/快捷键、xterm modifyOtherKeys、锁键位 CSI 与 SS3 小键盘，未识别 CSI-u 兜底剥离）；key-handler 按当前模态优先级分派。

状态由 tui-state 创建；render-frame 装配 header、会话、子代理、task、输入和状态栏；render-loop 做节流与行 diff。

退出统一保存会话、关闭 MCP 并恢复终端。

## 2. 渲染

行对象用 `_kind` 标识 thinking/text/tool 等来源，live 与恢复共用判定。文本经安全清理、math/markdown、表格和显示宽度换行。

表格与 Markdown/公式渲染约束（`tui/render.mjs` · `tui/markdown.mjs` · `tui/math.mjs`）：
- **围栏代码块全隔离**：`renderMarkdown` 经 `splitFencedBlocks` 先切出 ```` ``` ```` / `~~~` 围栏代码块（含流式未闭合态），块内原文不跑数学公式、标题、列表、引用、行内样式与表格切列，渲染为灰框顶/底线（`╭─ lang` / `╰───`）与左栏 `│ `。
- **块级与行内 Markdown 覆盖**：支持分层标题（H1 亮青加粗、H2 青色加粗、H3–H6 加粗，保标题内代码与链接原样）、水平分隔线（`---`/`***`/`___` → 灰横线）、引用块（`>` / 嵌套 `> >` → 灰条 `▎ `）、无序与任务列表（`-`/`*`/`+` → `• `，`- [ ]` → `○ `，`- [x]` → 绿 `✓ `）、多反引号行内代码（`` ``a ` b`` `` 与 Windows 路径 `` `C:\foo\` ``）、反斜杠转义（保留 `\|` 供表格切列）、链接/图片（`[label](url)` / `![alt](url)`）、`***粗斜体***` / `**粗体**` / `(?<!\w)__粗体__(?!\w)` / `*斜体*`（首尾非空白防误伤乘号与通配符）/ `~~删除线~~`；未闭合标记流式保持字面输出；`renderMathAndMarkdown` 不再向段落行尾补多余空格。
- **公式防误伤**：`math.mjs` 仅作用于非代码块文本，行内 `$...$` 要求开 `$` 后非空白、闭 `$` 前非空白且闭 `$` 后非数字，避免误伤金额（`$10 ... $20`）与环境变量（`$HOME 和 $PATH`）。
- **行切分保单元格完整**：`parseTableRow` 识别奇数反斜杠转义（`\|` 反转义为字面 `|`）以及行内代码跨度（原始反引号与 markdown 渲染后的 `\x1b[4m...\x1b[24m`）内的 `|`，不把单元格内管道符拆成额外列；列宽只统计表头与数据行，不把 `|---|` 分隔行计入宽度；表头超宽时按列宽折行；表格补齐顶线（`┌─┬─┐`）、行间横线（`├─┼─┤`）与底线（`└─┴─┘`）。
- **跨折行与跨格零 SGR 泄露**：`wrapText` 按窄范围 SGR 关断码（`22/23/24/27/29/39/49`，不动外层行色）在折行尾关闭未闭合样式、在续行头重开，同时修正 UTF-16 代理对切片与窄于单宽字符的推进防死循环；`fmtCell` / `clip` / 折叠截断经 `closeOpenSgr` 收口，避免下划线、加粗或搜索高亮渗过空格、竖线边界或邻列。

fold-block 统一折叠、tail、展开与块内滚动。三层缓存按当前全量键、行级和段级失效。

子代理活动块（`tui/subagent-blocks.mjs` · `tui/subagent-panel.mjs` · `tui/subagent-freeze.mjs` · `tui/render-segments.mjs`）：

- **运行块与冻结**：运行中的子代理进固定底部面板（会话与 task 面板之间），面板存在即画顶部边界线。折叠头运行态形如 `[▶ key · model · elapsed · turn] state`（审批等待为 `⏸`），冻结后为 `[✓/✗ …]`。settle 或中断后冻结成 `_frozenSubTask` 载体行进 `state.lines`，锚点按流位置 splice——严格大于摘除位才移位，恰等摘除位者不动。
- **布局让位**：竖向不足时子代理面板是压缩链第 1 级，最先让位；部分压缩（面板高度小于总行数）由 `render-frame` 反算。
- **墓碑存活闸**：块被移除时写键级墓碑。复活判据 = 条目仍在池 ∧ `entry.done !== true` ∧ `entry.cancelled !== true`，且池内 `entry.role` 与键的 role 段相等（按最后 `#` 切分得 role 与 id）；无存活信息（headless、子代理内、夹具）时降级为不复活。墓碑只断言「此块已终」，不复建已移除或已取消的块。
- **单层尾并**：嵌套子代理的内容行并入外层块 `blocks`，内层行同环计数、单载体最旧先行（每子 500 行环）。

滚动状态 `_followTail` 与 scroll 补偿保证新内容跟随、上滚锚定和回底恢复。

task 更新只原位刷新固定面板与状态计数，不追加会话历史行；headless `chat` 同样不逐次打印 `[task]` 进度或清表行。

## 3. 模态与中断

permission/question/search/interruptPrompt/picker/wizard/secretPrompt 按当前优先级独占；每个分支消费后返回。

**叠放口径（#34 裁定，2026-11-28）**：搜索面不与 picker / wizard / interruptPrompt 叠放。任一面在场时 Ctrl+F 不打开搜索面；picker / wizard 开户时（`showPicker` / `startWizard`）先收掉已开的搜索面。interruptPrompt 开户点可达（掩码面让位时，Ctrl+I / Tab 直落该块），该块开户前先收掉已开的搜索面。

理由：两个面同时活着（状态行仍提示 picker 键位、键却全归搜索层）不构成「按当前优先级独占」，且会让 picker 与 wizard 不可导航、注入消息打不进去。

代价：先按 Esc 关 picker，再按 Ctrl+F。

掩码输入在场时，搜索的键路由和显示面让位，避免明文泄露。

Ctrl+C 区分 picker 取消、当前回合中止、全停武装和空闲退出。Ctrl+I 携消息中断并续跑；无消息中止不续跑。例外：响应已收尾（`finishReason` 已在场）时按 Ctrl+I，消息不入历史、不续跑——该窗口的 `[inject] …` 确认与实际效果不符，见 `docs/core/design/AGENT-LOOP.md` §6。

provider 错误显示脱敏原因、Provider/Model 和 Retry 三键面：`y` 重试 ∥ `m` 换模型 ∥ `n` 停。

`m` 开的是 `/model` 那套两级选择面（同一个 `openModelPicker`，不另造切模型写面）：选定后直接重试同一回合（同一份 history 续跑），且按 `/model` 语义只写会话槽（换模型只改当前会话的模型，不写回 `config.defaultModel`）；Esc 取消则回到同一个 retry 提示（三个键全部重列），不当作停止。重入清当前流式缓冲。

## 4. 状态栏与活动

状态栏组合模式、耗时、usage、上下文、标题、timer、团队态与当前 busy/队列提示；所有读数缺失时不伪造。

usage 段的刷新点：每个模型响应一到（`tool-events.mjs` 的 `onUsage`，由 `agent/turn-loop.mjs` 在响应处直接调）就排一帧。旧做法只在累加后不排帧，读数落到下一个可见事件或 ticker 拍——旧行为最多滞后一个 ticker 拍（`agent-turn.mjs` 的 1s ticker 兜底），刷新点不在 usage 到达时刻。排帧口名是 `scheduleRender`，它实绑 `render`（`turn-face.mjs` 的 `scheduleRender: render`）；`render` 先置 `renderRequested` 再转给 `render-loop.mjs` 的 `scheduleRender` 出帧（16ms 节流 + 行 diff）。直接调后者而 `renderRequested` 为假时，它在 `if (!renderRequested) return` 处静默返回，不出帧。

usage 段的口径：**整会话总流量**（用户 2026-11-28 23:21 裁定）。

计的是：主 agent 自身的每次响应，加上 spawn 子代理 / escalate / consult / eng-coder 审计——四处 spawn 共用 `spawn-child.mjs` 的 `wrapChildCallbacks`，它把子代理的 `onUsage` 转给父回调（载荷原值，不剥文本、不加前缀）。以 `step` 分叉的 usage 也走父 callbacks 单计（`step.mjs` 的 `onUsage`），不双算。

内核的 `agent._cacheHitTokens` / `_cacheMissTokens` / `_usageTurns` 仍按每个 agent 各自记（`turn-loop.mjs`「every agent (parent or child) keeps its own hit/miss」）——那是 `context` 工具报缓存效率的口径。两个口径不同不相混：状态行显示整会话，内核 tally 服务单 agent 的上下文自助日报。

advisor 评审的模型轮同样计入：`advisor/loop.mjs` 每拿到一轮模型响应、在分派工具之前把 `response.usage` 交给 `seams.onUsage`，两个调用点（`agent-tools/advisor.mjs` 的同步评审、`advisor-async.mjs` 的异步评审条目）把它接到父会话的 `onUsage`。评审轮常常一轮就吃满上下文，不接它，读数就少了主会话里最长的那一段。缺 `usage` 的响应（夹具 / 旧 provider）不交，也不补 0：读数缺失时状态行应留白。拒发与无模型响应的失败路径自无 usage 可交。

跨实例待取提示：本端有一轮在飞且 inbox 里有未取消息时，状态栏出一段待取条数（沿「已排队 N 条消息」一脉，归同一行组），条数归零即摘除。它与受阻行（`inboxBlockedLine` 那一条一次性行）是两件事，互不顶替。

attention 由审批、提问和回合结束派生。子代理运行块在底部，终态冻结入流；普通工具块使用 TUI-TOOL-OUTPUT。

**reminder 镜像边界**：B 段 reminder 默认只供模型，不进入用户会话。白名单仅保留 timer、提示槽降级、图像载荷或回执图被丢弃、异常/无停因收尾、MCP 启动连接失败与 SSH 会话断线；这些提醒仍按原截断规则落行，其余规划、task、verify/advisor 与守卫提醒不镜像。

**搜索接地读数（`PROVIDER.md` §10.1）**：接地开启的 Google 渠每轮响应可能带回 `grounding`（查询条数 ∥ 来源），`tool-events.mjs` 的 `onGrounding` 把它在正文之后落一行 dim 读数：`[web] 2 searches · a.example, b.example +1`。N = 查询条数（1 条用 `search`，多条 `searches`）；只有来源、没有查询句 ⇒ N 位写 `grounded`；来源名取 `title ∥ uri`，最多 3 个，余项折 ` +K`，一条来源都没就不出该段。**元数据只作本回合读数**：不进 `agent.history`、不进下一次请求、不落会话文件（`agent/turn-loop.mjs` 只转发回调）；接地关 ∥ 非 Google 渠 ∥ 模型没搜时该回调根本不触发，因此零行、不报「搜了 0 次」。

## 5. 队列与历史数值

队列与合并的数值所有者是 core `queued.mjs`，TUI `queued-merge.mjs` 只转口。`QUEUED_MAX_ITEMS=8`，processing 与挂起两径共用 `state.pendingInput`；第 9 条拒绝、提示并保留输入框文本。模态或斜杠提交不进入普通文本队列。

`MAX_MERGE_ITEMS=8`，`MAX_MERGE_CHARS=2000`。字符预算作用于 `formatMergedMessages` 的完整格式化串，不是原文简单相加。连续非斜杠文本在双上限内攒批；超限截当前批，余项下轮重算。单条原文超过 2000 字符时独立直发，斜杠逐条保序，批内任一条携图时取项退化为一条。

TUI 历史分页数值所有者是 `tui/startup.mjs`：`INITIAL_HISTORY_MESSAGES=200`，`HISTORY_PAGE_MESSAGES=20`。首页取最新 200 条；每次到顶加载向前 20 条，更新 `_historyLoaded/_historyTotal/_hasOlder` 并补偿滚动位置。存储页可携前后各一条边沿用于工具结果与回合标签配对，边沿不计入可见加载量。

TUI 的 20 条旧页步长不等于 core `history-window.mjs` 的 `HISTORY_PAGE_SIZE=200`；后者是 VSC/Desktop 的分页机制，不得拿它覆盖 TUI 常量。

## 6. 验证

用纯函数验证宽度、布局、模态优先级、attention、滚动和状态行；验证第 9 条拒绝、8 条与 2000 字符双边界、超长/斜杠/携图退化和首页 200/旧页 20。真 TTY 验证粘贴、鼠标、Ctrl+C/Ctrl+I、恢复与清理。
