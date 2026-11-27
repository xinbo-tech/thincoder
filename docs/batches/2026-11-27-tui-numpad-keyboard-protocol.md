# 2026-11-27 · TUI 数字小键盘与键盘增强协议翻译修复

## 1. 背景与根因

用户反馈 TUI 中按数字区 `8` 会输出 `9u`。实测定位为三层叠加：

1. TUI 启动写入 Kitty 键盘协议 flag 1（`ansi.keyboardPush = "\x1b[>1u"`），支持该协议的终端对数字小键盘发送 5 位私有区码点的单参数 CSI-u 序列（NumLock 开：`KP_0`–`KP_9` = `57399`–`57408`、`.` = `57409`、运算符/回车 `57410`–`57416`；NumLock 关：小键盘 `8 / ↑` 为 `KP_UP = 57419`）。
2. 原 `stripKeyboardProtocol` 只匹配带分号的 `\x1b\[\d+;\d+u`，漏过所有无修饰符的单参数序列（如 `\x1b[57419u`、`\x1b[57407u`）与带冒号子参数的序列；对带 NumLock 锁键位（`mod = 129`）的序列则直接整条删空。
3. Node.js `readline.emitKeypressEvents` 解析 CSI 序列只读取前 4 位数字，因此 `\x1b[57419u` 被截断为未知 `\x1b[5741` 后把剩余 `9` 与 `u` 作为普通字符写入输入框（同理 `57407u` 泄露 `7u`、`57399u` 泄露 `9u`、`1;129A` 泄露 `9A`）。

## 2. 本轮改动

- 新增 `thincoder-cli/src/tui/keyboard-protocol.mjs`（零依赖纯函数）：
  - `translateKeyboardProtocol(text)`：翻译 Kitty CSI-u（小键盘 `57399`–`57427`、含锁键位的 `Enter`/`KP_ENTER`/`Shift+Enter`/`Alt+Enter`、`Esc`/`Tab`/`Backspace`、`Ctrl+字母`/`Alt+键`、带锁键位的普通字符与 `eventType=3` 释放丢弃）、xterm `modifyOtherKeys`（`\x1b[27;mod;code~`）、带锁键位的标准 CSI 方向/翻页键，以及 VT100 SS3 应用小键盘（`\x1bOp`–`\x1bOy`、`\x1bOj`–`\x1bOo`、`\x1bOM`、`\x1bOX`）。
  - `splitIncompleteProtocolTail(text)`：跨 `stdin` 分片暂存不完整的鼠标与 CSI 协议尾部，永不暂存裸 `\x1b` 以保持 Esc 即时响应。
  - `translateShiftEnter(text)` 与 `stripKeyboardProtocol(text)`：升级正则覆盖锁键位、单参数及冒号子参数，由 `thincoder-cli/src/tui/clipboard.mjs` 原名转口保兼容。
- 更新 `thincoder-cli/src/tui/input-face.mjs`：在 `keyStream.write` 前接入分片暂存、`translateKeyboardProtocol` 与 `stripKeyboardProtocol`。
- 同步更新设计档 `docs/cli/design/TUI.md` 与 `docs/cli/design/TUI-INPUT-BOX.md`。
- 新增单元测试 `test/unit/tui-keyboard-protocol.test.mjs`。

## 3. 验证结果

- `node --test test/unit/tui-keyboard-protocol.test.mjs`：全绿（含经真实 `readline.emitKeypressEvents` 的端到端验证）。
- `doc_check(mode="gate")`：`DOC-CHECK GATE: PASS`。
- `node scripts/prompt-refs-check.mjs`：命中数与基线持平（17）。
