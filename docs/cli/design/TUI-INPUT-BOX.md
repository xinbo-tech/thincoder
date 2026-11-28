# TUI 输入框 · 设计

> 需求 = `docs/cli/requirements/TUI.md`；busy 机制 = `docs/core/design/AGENT-LOOP-ASYNC-POOL.md`。
> 相邻设计档：`TUI.md` 的模态分派。对齐 = 单一输入状态、后台不写输入框。
> 勘察证据：已读 codepoint、竖移、历史、多行和 busy 队列。相关 = 当前输入键面。

## 1. 状态

input 是 codepoint 数组，cursor 有界；historyIndex=-1 表示未导航；_draft 保存首次进入历史前的草稿。

question 自由文本与 interruptPrompt 使用各自当前数组/光标模型。Inject 保持单行。

**单行口径（#35 裁定，2026-11-28）**：主输入框按 Shift+Enter / Alt+Enter / Ctrl+J 插换行（§2 键面）；两个键面（question 自由文本、interruptPrompt）以及 inject 通道都保持单行 —— Ctrl+J（readline 报 `key.name === "enter"`）在这两个键面内被吞，不插换行、不 fall-through。

依据：§1 本行的「Inject 保持单行」定 inject 边界，question 自由文本与 interruptPrompt 同用单行数组模型；§2 的 Ctrl+J 换行是**主输入框键面**，不是模态内键面。粘贴与字符插入的 `\r\n` 剥离、`\t` 换 2 空格（`clipboard.mjs`、`key-modes.mjs` 可打印字符支）同此口径。

layoutInput 是纯函数，返回可视行、光标与行首；宽度、最大可见行和滚动按当前布局。

## 2. 键面

字符、退格/删除、左右/Home/End、Ctrl+U、Tab、Ctrl+V、Alt+V、PgUp/PgDn 按当前编辑表。

Shift+Enter、Alt+Enter（含小键盘 Enter 与 NumLock/CapsLock 锁键位变体）与 Ctrl+J 按终端能力插入换行；普通 Enter（含小键盘 Enter）提交或 busy 入队。数字小键盘经 `keyboard-protocol.mjs` 统一还原：NumLock 开时映射为 `0`–`9` 与运算符字符，NumLock 关时映射为标准方向/翻页/编辑键，不泄露 CSI-u 尾部片段。

↑↓ 规则：历史导航中始终翻历史；否则优先按显示列竖移；上边界可进入历史，下边界无动作。processing 禁止历史切换但允许编辑。

剪贴板读取按平台分支：Windows 用 `powershell -NoProfile -Command "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Clipboard"`，macOS 用 `pbpaste`，其余用 `xclip -selection clipboard -o`，三路统一 `timeout: 5000`。

Windows 路额外剥前导 `\uFEFF`：OutputEncoding 切到 UTF-8 后 PowerShell 可能预置 BOM，不剥会把零宽字符插进输入框。失败与空内容同义——异常或非零退出都解析为空串，调用方据此视为「无内容」，不区分原因。

写入侧 Windows 用 `-EncodedCommand`（base64 UTF-16LE）绕开控制台码页，macOS 用 `pbcopy`，其余 `wl-copy` 回退 `xclip`。

## 3. busy 与挂起

只有 processing、无模态、非 slash、非空且队列未满时入队。成功清框并入历史；队满保留文本。

普通 busy 与挂起内 busy 使用同一 pendingInput。挂起空闲的非 slash 文本也入该队并唤醒；斜杠在 busy 时不执行。

消费使用 core planQueuedInput 的当前条数/字符合并计划；步边界优先，回合尾、driver 与退出兜底。中止残余转回普通队列，不静默丢失。

## 4. 验证

验证 codepoint/emoji、列保持、草稿、模态、busy 五条件、队满、合并、挂起和中断通道。
