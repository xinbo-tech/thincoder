# 2026-11-28 · cli-numpad-keypad-gaps
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户指令：检查 CLI 小键盘支持，结论列出 3 处缺口，用户回「修」。来源面：manifest `docRoot.batches` = `docs/batches`；设计面 = `docs/cli/design/TUI-INPUT-BOX.md` §1.5、`docs/cli/design/TUI.md` §2；代码面 = `thincoder-cli/src/tui/keyboard-protocol.mjs`、`key-handler*.mjs`、`key-modes.mjs`。。
> 台账 = #33（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = cefa2fba294bf9de18ed149f1d49457d599a7774
- **用户上一轮**：「检查一下cli对小键盘的支持。」检查结论 3 处缺口（SS3 分片丢键 🟡 / `enter` 名覆盖不全 🟡 / SS3 KP_BEGIN 口径 🟢）。
- **用户本轮**：「修」——授权范围 = 检查结论列出的那三处，不扩面。
- **本批范围**：只修这 3 处。范围外不顺手改。
- **授权口径**：普通模式，无设计席；设计文本归主 agent，批次评审时另起独立评审（`advisor`）。
- **判据**：1) `feedPipeline(["\x1bO","M"])` 首键 `key.name === "return"`；2) busy 期 `\n` 送来时进 `handleBusyEnter` 的入队分支（`pushLine` 不出现）；3) `translateKeyboardProtocol("\x1bOE") === ""`。
- **不做**：不重写 `translateKeyboardProtocol` 整张表；不碰 `thincoder-server/public/terminal-codec.mjs`（server 终端 codec 是另一条面）；不碰 `keyboardPush` / `modifyOtherKeys` 的启动/恢复序列；不引新依赖。
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目的与代价链**：CLI TUI 打不开小键盘三处键面 —— ①SSH / tmux / 远端 PTY 上，SS3 上报的「小键盘 Enter 与运算符」一分片就丢（`splitIncompleteProtocolTail` 只认 CSI 尾，不认 `\x1bO<ch>`）。②LF 送 Enter 的终端（winpty / 部分 SSH 包装层）上，busy 期 Enter 落成编辑族换行，search / wizard / teamask 处确认键空转。③SS3 KP_BEGIN `\x1bOE` 与 CSI-u 57427 两种形态口径不一（`clear` 落空 vs 有意 no-op）。不做：①远端每分片一次小键盘输入都丢；②包装终端上 Enter 和确认键不认；③同键两名。

**本批条目（覆盖）**

| # | 缺口 | 覆盖面 | 处置 |
|---|---|---|---|
| 1 | SS3 分片丢键 | `splitIncompleteProtocolTail` 尾判 | 加 SS3 裸尾 `\x1bO$`（顺带收 `\x1b[` 裸尾） |
| 2 | `enter` 名覆盖 | `key.name === "return"` 六处判定 | 补 `enter`（Ctrl+J 是 ctrl 键，保留走编辑族换行） |
| 3 | SS3 KP_BEGIN | `SS3_KP` 表 | 补 `E: ""`，与 57427 no-op 对齐 |

**机制设计**：只动翻译表与判定点，不动协议开启/关闭、不动分派顺序、不动 `key-modes.mjs` 的 `enter` no-op 分支（question 单行不变式是有意为之）。

**受影响文件（机读清单）**

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/keyboard-protocol.mjs | 本批落步 §5：`splitIncompleteProtocolTail` 双尾（SS3 裸尾 + `\x1b[` 裸尾）；`SS3_KP` 补 `E` |
| thincoder-cli/src/tui/key-handler.mjs | 本批落步 §5：wizard 门 / teamAsk / busy 门三处补 `enter` |
| thincoder-cli/src/tui/key-handler-busy.mjs | 本批落步 §5：`handleBusyEnter` 入队判定补 `enter`（`!key.ctrl && !key.meta`） |
| thincoder-cli/src/tui/key-handler-search.mjs | 本批落步 §5：search 退出补 `enter` |
| thincoder-cli/src/tui/key-handler-modals.mjs | 本批落步 §5：wizard submit 三处补 `enter`（`!key.ctrl`） |
| test/unit/tui-keyboard-protocol.test.mjs | 本批落步 §5：新增 SS3 分片断言 + `\x1bOE` no-op 断言 + `\x1b[` 裸尾断言 |

**验收对照**：1) `feedPipeline(["\x1bO","M"])` 首键 `return`；2) busy 期 `\n` 进入入队分支（不再插换行）；3) `translateKeyboardProtocol("\x1bOE") === ""`。落成命令 = `node --test test/unit/tui-keyboard-protocol.test.mjs`。

**关键决策**：`key.ctrl === true` 的 `enter` 是 Ctrl+J，按 `docs/cli/design/TUI-INPUT-BOX.md:19` 它插入换行，留在编辑族不被本批捕获。`!key.meta` 同步保留（Shift/Alt+Enter 是 meta 换行）。

**排除项 / 登记面**：`\x1bOH` / `\x1bOF`（SS3 应用键盘 Home/End）不在 `SS3_KP` 表内，CLI 部署面是否出现未核 —— 本批不扩表，登记在 §6。

**上抛项**：无。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 轮次 3（严格复核 · 上轮 6 条逐条核）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | Unfixed | `key-handler-search.mjs` `handleSearchKey` 入场守卫本轮原文 `if (key.ctrl && key.name === "f" && !state.permission && !state.question) {` — 仍不含 `picker` / `wizard` / `interruptPrompt`；分派序 `key-handler.mjs` `if (handleSearchKey(str, key, state, render)) return` 仍先于 `if (handleInterruptMode(str, key, { state, pushLine, render })) return` 与 `if (state.picker) { handlePickerKeys(str, key, ctx); return }`。无修法、无理由。 |
| 2 | 🔵 | Unfixed | `key-handler-search.mjs` `scrollToMatch` 原文 `const visibleH = Math.max(5, rows - 10) // reserve space for header, input, status, etc.` ↔ `key-handler.mjs` `convMaxScroll` 原文 `layout.panels.conversation.h` —— 两处可见高口径未同源。 |
| 3 | 🔵 | Unfixed | `keyboard-protocol.mjs` `translateKeyCode` 小键盘字符支本轮原文 `if (!ctrl && !alt) return ch`（`shiftedCode` 未参），可打印支仍为 `if (shift && shiftedCode != null && shiftedCode >= 32 && shiftedCode <= 0x10ffff && !isPrivateUse(shiftedCode)) {`。 |
| 4 | 🔵 | Unfixed | `key-handler-busy.mjs` 与 `key-handler-edit.mjs` 同字面 `[主会话处理中 —— 已排队 ${QUEUED_MAX_ITEMS} 条消息，请等其处理完成后再发送]` 各写一遍，未提单一常量。 |
| 5 | 🔵 | Unfixed | `key-handler-modals.mjs` `handleTeamAskKeys` 本轮原文 `Promise.resolve(teamAskSubmit()).catch((e) => ctx.pushLine(` ；`handleSecretPromptKeys` 本轮原文 `secretPromptSubmit(ctx); return true`（直调，无 Promise 转口）。 |
| 6 | 🔵 | Unfixed | `test/unit/tui-keyboard-protocol.test.mjs` `feedPipeline` 本轮原文 `return { events, pending }`，且助件仍 `translateKeyboardProtocol(split.complete)`（未复刻生产鼠标剥离序），末尾 `pending` 未 flush 未断言。 |

计数：Fixed 0 · Accepted 0 · Unfixed 6（🟡 1 + 🔵 5）· New 0。
VERDICT: pass

## §4 用户批准（主 agent）

**用户原话（本轮）**：「修」。

**批准范围** = 检查结论列出的三处缺口：

1. SS3 分片丢键（`splitIncompleteProtocolTail`）—— 含相邻的 `\x1b[` 裸尾。
2. `enter` 名在 busy / search / teamAsk / wizard 四处判定未覆盖。
3. SS3 KP_BEGIN（`\x1bOE`）与 CSI-u 57427 no-op 口径不一致；真正缺口在分派正则的字符类不含 `E`，`SS3_KP` 补表只是前半笔。

**批准条件**：无。普通模式不开设计令牌链。
**批准时点**：`batch create` 之后、第一笔实施之前。
**不批准的面**：`key-modes.mjs` 的 `enter` no-op 分支（question / interrupt 单行不变式是有意为之）；`terminal-codec.mjs`（server 面）；`keyboardPush` / `modifyOtherKeys` 启动/恢复序列；`\x1bOH` / `\x1bOF` 的 SS3 应用键盘 Home/End 扩表。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**本批共动 6 档（5 源 + 1 单测）。**

**1. `thincoder-cli/src/tui/keyboard-protocol.mjs`**
- `splitIncompleteProtocolTail` 尾正则从`\x1b\[(?:<[\d;]*|\d[\d:;]*)$`改为`\x1b\[(?:<[\d;]*|[\d:;]*)$|\x1bO$`：三支尾形 —— `\x1b[<…`（鼠标 SGR）、`\x1b[`（CSI 裸尾）、`\x1bO`（SS3 裸尾）。裸 `\x1b` 仍不暂存。
- `SS3_KP` 表补 `E: ""`（KP_BEGIN，NumLock 关的小键盘 5）。第一版只补表、忘了分派正则的字符类：探针 `translateKeyboardProtocol("\x1bOE")` 仍原样返回。第二轮把字符类 `[p-yj-oMX]` 扩成 `[Ep-yj-oMX]`，探针才得 `""`。

**读数（本轮探针）**：`translateKeyboardProtocol("\x1bOE") === ""`；`\x1bOA`（SS3 Home）与 `\x1bOP`（SS3 F1）仍原样返回，不与箭头 / F1–F4 冲突。`feedPipeline(["\x1bO","M"])` → 一个 `key.name === "return"` 事件；`feedPipeline(["\x1bO","j"])` → `"*"`；`feedPipeline(["\x1b[","57414u"])` → `return`。

**2. `thincoder-cli/src/tui/key-handler.mjs`**
- 第 103 行 wizard 门：`key.name === "return"` 之后补 `(key.name === "enter" && !key.ctrl && !key.meta)`。
- 第 112 行 teamAsk 门：同形。
- 第 136 行 busy 门：加 `(key.name === "enter" && !key.ctrl && !key.meta)` 一支。Ctrl+J（`\x1b[106;5u` → `ctrl: true`）不进 busy 入队，继续走编辑族换行。

**3. `thincoder-cli/src/tui/key-handler-busy.mjs`**
- 第 19 行判定：`return` 无 meta ∥ `enter` 无 ctrl 无 meta ∥ `str === "\r"` 无 meta —— 三支同门。
- 第 17 行旧注释「多行换行（meta/enter——编辑）照常放行」改为「多行换行照常放行（meta+Enter；Ctrl+J 名 `enter` 但带 ctrl 位，落编辑族）；Tab 仍吞」。

**4. `thincoder-cli/src/tui/key-handler-search.mjs`**
- 第 104 行：`key.name === "return" || key.name === "enter"` 退出搜索。读数：LF 在搜索态此前会把 `\n` 直接 `+=` 进 query，现在退出。

**5. `thincoder-cli/src/tui/key-handler-modals.mjs`**
- 第 130 / 135 / 138 三处 wizard 提交/回退：均改为 `key.name === "return" || (key.name === "enter" && !key.ctrl)`。

**6. `test/unit/tui-keyboard-protocol.test.mjs`**
- `translates VT100 SS3 application keypad...` 加 2 条：`translateKeyboardProtocol("\x1bOE") === ""` 与 `feedPipeline(["\x1bOE"]).events.length === 0`。
- `reassembles chunk-split CSI-u sequences and never buffers bare Escape` 加 8 条：`splitIncompleteProtocolTail("\x1bO")` 与 `\x1b[` 裸尾读数；`feedPipeline(["\x1bO","M"])` 首键 `return`；`feedPipeline(["\x1b[","57414u"])` 首键 `return`。

**验证读数**：`node --test test/unit/tui-keyboard-protocol.test.mjs` → tests 8 · pass 8 · fail 0（8 条 its，内里新增 18 条断言行）；`node --check` 五源档与单测档全 OK（apply_patch / edit 回执带 `Syntax OK`）。

**未做 / 登记面**：`\x1bOH` / `\x1bOF`（SS3 应用键盘 Home/End）未扩表，未核 CLI 部署面是否出现；Ctrl+小键盘数字与 Ctrl+主键盘数字同口径丢弃，非小键盘独有；`Shift+小键盘数字` 采用基字符未变。

**范围外观察（不修）**：`key-modes.mjs:197/282` 把 `enter` 当 Ctrl+J no-op 而 `:145/193/268` 当 return —— 设计 `TUI-INPUT-BOX.md:19` 把 Ctrl+J 定义为「插入换行」，两者互不对应；本批按单行不变式不动，登记在此。

## §6 验证与收口（父代理）

**验证读数（本批实跑）**

| 面 | 命令 / 探针 | 读数 |
|---|---|---|
| 单测 | `node --test test/unit/tui-keyboard-protocol.test.mjs` | `tests 8 · pass 8 · fail 0`（8 条 it；本批新增 18 条断言行） |
| 语法 | `node --check` 五源档 + 单测档 | 全 OK（`edit` / `apply_patch` 回执 `Syntax OK`） |
| SS3 裸尾 | `splitIncompleteProtocolTail("\x1bO")` | `{ complete: "", pending: "\x1bO" }` |
| CSI 裸尾 | `splitIncompleteProtocolTail("\x1b[")` | `{ complete: "", pending: "\x1b[" }` |
| 裸 ESC | `splitIncompleteProtocolTail("\x1b")` | `{ complete: "\x1b", pending: "" }`（未过度暂存） |
| SS3 分片 Enter | `feed(["\x1bO","M"])` | 一个 `key.name === "return"` 事件 |
| SS3 分片 KP_0 | `feed(["\x1bO","p"])` | `{ name: "0", str: "0" }` |
| SS3 KP_BEGIN | `translateKeyboardProtocol("\x1bOE")` | `""` |
| CSI 裸尾分片 | `feed(["\x1b[","57414u"])` | 一个 `return` 事件 |
| 冲突排除 | `translateKeyboardProtocol("\x1bOA")` / `("\x1bOP")` / `("\x1bOH")` | 三档原样返回（不与 SS3 箭头 / F1–F4 / Home 冲突）|
| 小键盘 Enter 不变 | `feed(["\x1b[57414u"])` | `\r` → `return` |
| LF Enter 名 | `feed(["\n"])` | `key.name === "enter"` |
| Ctrl+J 名 | `feed(["\x1b[106;5u"])` | `key.name === "enter"`，`ctrl === true` → 本批不入 busy 入队，走编辑族换行 |

`not integration-test verified` — 只跑这一档、本批相关单测；整仓集成 / 包级测试没跑。

**独立评审**：`advisor`（`type=code`，绑本批档）共 3 轮，末轮 `VERDICT: pass`。上方 6 条发现均**留在批外、本批不修**：

| # | 严重度 | 发现 | 处置 |
|---|---|---|---|
| 1 | 🟡 | 搜索面可叠在 picker / wizard / interruptPrompt 之上；状态行仍提示 picker 键位，键却归搜索层独占。`handleSearchKey` 入场守卫只档 `permission` / `question`。 | **登记待裁**：`TUI.md` §3「按当前优先级独占」未定搜索与 picker 的叠放。属出批范围，本批不扩。 |
| 2 | 🔵 | `scrollToMatch` 的 `rows - 10` 与 `convMaxScroll` 的 `layout.panels.conversation.h` 两处“可视高”口径 | 维护性；登记，不在本批 |
| 3 | 🔵 | 小键盘字符支不看 `shiftedCode`，与可打印支不对称（今天不构成缺陷，0b1000 未推） | 硬化建议；登记 |
| 4 | 🔵 | 满队提示串在 `key-handler-busy.mjs` / `key-handler-edit.mjs` 逐字重复 | 维护性；登记 |
| 5 | 🔵 | `Promise.resolve(teamAskSubmit()).catch(...)` 只接异步拒绝，同步抛出冒到外层 | 错误归类口径；登记 |
| 6 | 🔵 | 单测助件 `feedPipeline` 不 flush / 不断言末尾 `pending`，也未复刻生产鼠标剥离序 | 硬化建议；登记 |

**本批未做（不掩）**：`\x1bOH` / `\x1bOF`（SS3 应用键盘 Home/End）未扩表；`Ctrl+小键盘数字` 丢弃与 Ctrl+主键盘数字同口径（非小键盘独有）；`Shift+小键盘数字` 采用基字符未变。

**收口判定**：三条验收判据全过；单测 8/8；文档面无新增悬空指针。
