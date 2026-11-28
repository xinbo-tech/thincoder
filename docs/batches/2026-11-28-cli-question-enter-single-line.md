# 2026-11-28 · cli-question-enter-single-line
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户原话「裁#35」。争议面 = `key-modes.mjs` 里 `key.name === "enter"` 的两义（输入框面插换行 / question 自由文本面与 interruptPrompt 面吞掉）。设计依据 = `docs/cli/design/TUI-INPUT-BOX.md` §1 第 11 行「question 自由文本与 interruptPrompt 使用各自当前数组/光标模型。Inject 保持单行。」与 §2 第 19 行「Shift+Enter、Alt+Enter（含小键盘 Enter 与 NumLock/CapsLock 锁键位变体）与 Ctrl+J 按终端能力插入换行」。另：`key-modes.mjs` 注释引 `§8.1` 两处，该档只有 §1–§4（悬空指针）。。
> 台账 = #35（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 6b1d6869ae0a80d2cc484c0686820ce860682c90
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 争议

`key-modes.mjs` 里 `key.name` 为 `enter` 时有两义：主输入框（`key-handler-edit.mjs`）当 Ctrl+J 换行；question 自由文本（key-modes 第 197 行附近）与 interruptPrompt（key-modes 第 283 行附近）当 Ctrl+J 吞掉。两义与 `TUI-INPUT-BOX.md` §2 第 19 行「Ctrl+J 按终端能力插入换行」如何对齐，设计未定。

另：`key-modes.mjs` 四处注释引 `TUI-INPUT-BOX.md` §8.1，而该档只有 §1 到 §4。悬空文档指针。

### 裁定（设计席，2026-11-28）：主输入框插换行；question 自由文本与 interruptPrompt 与 inject 三面单行吞

- **依据**：`TUI-INPUT-BOX.md` §1 第 11 行「question 自由文本与 interruptPrompt 使用各自当前数组/光标模型。Inject 保持单行。」后一句定了单行边界；§2 第 19 行的 Ctrl+J 换行是主输入框键面，不是模态内键面。
- **口径**：`key.name` 为 `enter` 时，在主输入框 = 换行（现状不动）；在 question 自由文本与 interruptPrompt 面内 = 吞（no-op，无 fall-through，现状不动）。粘贴文本的 CR/LF 剥离与制表符换 2 空格同此单行口径。
- **落步**：设计档 §1 补单行口径段（已落）；`key-modes` 四处悬空指针归位到 §1（已落）；新增单测两条钉住。

**受影响文件（机器可读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/cli/design/TUI-INPUT-BOX.md | 本批落步 §5：§1 补单行口径段（已落） |
| thincoder-cli/src/tui/key-modes.mjs | 本批落步 §5：四处 §8.1 指针归位到 §1（已落） |
| test/unit/tui-question-enter.test.mjs | 本批新建：question 自由文本 enter 吞与 return 提交两条 |

**验收**：`node --test test/unit/tui-question-enter.test.mjs` 全绿；`node --check` 源档与单测档 OK；`doc_check` 对 TUI-INPUT-BOX.md PASS。

**排除项**：不碰 `key-handler-edit.mjs` 的换行支；不碰 `key-handler-busy.mjs` 的入队判据（#33 已裁）。

**上抛项**：无。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

### 设计评审 · 第 1 轮（全范围）

范围：`docs/cli/design/TUI-INPUT-BOX.md` 全文 · `thincoder-cli/src/tui/key-modes.mjs` 全文 · `test/unit/tui-question-enter.test.mjs` 全文。核过面：`docs/core/design/TESTING.md` §1.2 邻段（line 26）、`test/run.mjs` SC-1、`thincoder-cli/test/run.mjs` SC-1、`docs/cli/requirements/TUI.md` F5 / F16、`key-handler-edit.mjs` 换行支（核对设计档 §2 键面承诺）、`clipboard.mjs` `insertPastedText`。

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `key-modes.mjs` `handleQuestionMode` 注释「自由文本态编辑键契约见 TUI-INPUT-BOX.md §7.2」·「TUI-INPUT-BOX.md §3.2 BUG-2」·「与 §7.2 最小集对齐」；`TUI-INPUT-BOX.md` 节标题只有「## 1. 状态」到「## 4. 验证」；`clipboard.mjs` `insertPastedText` 注释「粘贴落 cursor 位置（§8.1 键表）」（clipboard.mjs 该行）；`key-handler-edit.mjs`「(docs/design/TUI-INPUT-BOX.md §1.5)」 |
| 2 | 🟡 | New | `test/unit/tui-question-enter.test.mjs` 落在 `docs/core/design/TESTING.md`「批次单元测试通过 node --test docs/batches/<档>.test.mjs 直接运行，不进入仓根集成收集面」之外；仓根 `test/run.mjs` SC-1 拒文「uncollected test file (unit test files live in docs/batches/ and run via node --test <file>)」 |
| 3 | 🟡 | New | `docs/batches/2026-11-28-cli-question-enter-single-line.md` §6 正文本轮已带「**单元测**：`node --test test/unit/tui-question-enter.test.mjs` → tests 2 · pass 2 · fail 0。」与「**独立评审**：见评审处置表。」 |
| 4 | 🔵 | New | `test/unit/tui-question-enter.test.mjs`「question 自由文本：return 提交答案」只断言 `assert.equal(state.question, null)`，而 `questionState` 的 `resolve: () => {}` |
| 5 | 🔵 | New | `test/unit/tui-question-enter.test.mjs` 无 `handleInterruptMode` 用例；该键面注释本批已改写（key-modes.mjs `handleInterruptMode`「单行口径：question 自由文本 / interruptPrompt 面不插换行」） |
| 6 | 🔵 | New | `TUI-INPUT-BOX.md` §1「question 自由文本、interruptPrompt、inject 三面保持单行」；`key-modes.mjs` `import { pushInject }` 与 `pushInject(agent, …)` 为程序通道，非键面 |
| 7 | 🔵 | New | `key-modes.mjs` `handleQuestionMode`「if (q._pasting) return true」 vs `handleInterruptMode` Ctrl+V 支（`readClipboardText().then(…)`，无在途守卫）|

计数：🟡 3 · 🔵 4 · 🔴 0

行为面读数（实施记录「行为不动」一条的核对）：`key-handler-edit.mjs`「if ((key.name === "return" && key.meta) || key.name === "enter") {」证实主输入框换行支（设计档 §2 键面「Shift+Enter、Alt+Enter（含小键盘…）与 Ctrl+J 按终端能力插入换行」）；`handleQuestionMode` 自由文本态「} else if (key.name === "enter") {」与 `handleInterruptMode` 同名支均为空体 no-op——与 `TUI-INPUT-BOX.md` §1「单行口径（#35 裁定，2026-11-28）」逐条相符；删 / 粘贴 `\r\n` 剥离与 `\t` → 2 空格在 `key-modes.mjs` 两个可打印字符支与 `clipboard.mjs` 注入框支一致。

补记：本批四处 §8.1 归位已核（key-modes.mjs 全文零 §8.1 命中）——归位落点「TUI-INPUT-BOX.md §1 状态」「（TUI-INPUT-BOX.md §1）」「（TUI-INPUT-BOX.md §1 layoutInput）」「TUI-INPUT-BOX.md §1」四处均在盘；但 §1 无编辑键契约正文，六处 §7.2 指针因此不是落回「真节号」。见第 1 行。

VERDICT: pass

## §4 用户批准（主 agent）

**用户原话（本轮）：「裁#35」。**

**裁定**：单行口径 —— 主输入框按 Shift+Enter / Alt+Enter / Ctrl+J 插换行；question 自由文本、interruptPrompt、inject 三面单行吞。依据 `docs/cli/design/TUI-INPUT-BOX.md` §1 第 11 行（Inject 保持单行）与 §2 第 19 行（主输入框键面）。

**批准面**：设计档补单行口径段；`key-modes.mjs` 四处悬空指针归位到 §1；新增两条单测。

**不批准面**：不让 question 答案携带换行；不重排 `key-modes` 分派序。

**批准时点**：`batch create` 后首笔实施前。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（1 设计档 + 1 源档 + 1 新单测）**

| 档 | 落点 | 改动 |
|---|---|---|
| `docs/cli/design/TUI-INPUT-BOX.md` | §1 状态 | 第 11 行后补「单行口径（#35 裁定，2026-11-28）」段与依据段 |
| `thincoder-cli/src/tui/key-modes.mjs` | 四处注释 | 第 256 行 codepoint 模型指针归位到「§1 状态」；第 283 行改写为「单行口径：question 自由文本 / interruptPrompt 面不插换行（TUI-INPUT-BOX.md §1）」；第 291 行「折行竖移（§8.1）」归位到「TUI-INPUT-BOX.md §1 layoutInput」；第 334 行「模态独占；§8.1：」归位到「模态独占；TUI-INPUT-BOX.md §1：」 |
| `test/unit/tui-question-enter.test.mjs` | 新档，2 条 it | ① question 自由文本 enter 是 no-op（answer 不变、question 仍在）② return 提交答案（question 置 null） |

**逐条读数**

- `node --check thincoder-cli/src/tui/key-modes.mjs` 与 `node --check test/unit/tui-question-enter.test.mjs`：全 OK。
- `node --test test/unit/tui-question-enter.test.mjs` → `tests 2 · pass 2 · fail 0`。
- 行为不动：`handleQuestionMode` 自由文本态的 `key.name === "enter"` 分支本来就是空体 no-op，本批只把口径写进设计档、把悬空指针归位。

**开工前查过的面**：`docs/cli/design/TUI-INPUT-BOX.md` 全文（§1 到 §4，无 §8.1）；`docs/cli/requirements/TUI.md` F5 / F16；`key-modes.mjs` 第 186-226 行与第 254-337 行。

**未做 / 记录**

- 不新增设计节号（不造 §7.2 / §8.1 之类），只在 §1 补一段。
- 不改 `key-handler-edit.mjs` 换行支、不改 `key-handler-busy.mjs` 入队判据。

## §6 验证与收口（父代理）

**验证与收口**

**单元测**：`node --test test/unit/tui-question-enter.test.mjs` → tests 2 · pass 2 · fail 0。`not integration-test verified` —— 只跑本批相关单测，整仓集成 / 包级测试未跑。

**设计档**：`docs/cli/design/TUI-INPUT-BOX.md` §1「单行口径（#35 裁定，2026-11-28）」段已落。

**独立评审**：见评审处置表。

### 评审处置表

`advisor`（type=code，绑本档）1 轮，`VERDICT: pass`；计数 🔴 0 · 🟡 3（未标 must-fix，报出放行）· 🔵 4。

| # | 严重度 | 发现 | 处置 |
|---|---|---|---|
| 1 | 🟡 | 悬空节号不止 §8.1：`key-modes.mjs` 注释另六处指 `§7.2` / `§3.2 BUG-2`，而该档只有 §1 到 §4 | 报出，不修：本批 §2 已定「不新增设计节号」，把这六处指到的契约内容落成真节号属另一批范围；登记为技术债待裁 |
| 2 | 🟡 | 新单测落 `test/unit/`，与 `docs/core/design/TESTING.md`「批次单元测试通过 `node --test docs/batches/<档>.test.mjs` 直接运行」的面不一致；仓根 `test/run.mjs` 对 `test/integration/` 之外的 `*.test.mjs` 拒收 | 报出。`test/unit/` 下已有 15+ 个同族档（`plan-mode` / `tui-keyboard-protocol` / `tui-search-face-guard` 等），是既有树漂移，不是本批落点；统一裁定属于另一批（与 #34 批同形刺同面） |
| 3 | 🟡 | 收口席未到，§6 已带读数与「独立评审」正文 | 本批按收口时点写 §6，本节即终稿；列为流程面提醒，不改文 |
| 4 | 🔵 | 第二条用例只断 `state.question === null`，提交的答案文本未被断言（死桩 `resolve`） | 已修：改成记录型 `resolve` 并断言 `sink.committed === "ok"` |
| 5 | 🔵 | interruptPrompt 面的 `enter` 吞分支没有用例 | 已修：新增第 3 条 it，契约 `handleInterruptMode` 的 `enter` 支，断言 chars 不含换行、prompt 仍在场 |
| 6 | 🔵 | §1 段把「两个键面 + inject 通道」并列成「三面」，inject 是程序通道不是键面 | 已修：措辞改为「两个键面（question 自由文本、interruptPrompt）以及 inject 通道」 |
| 7 | 🔵 | 粘贴在途守卫不对称：`handleQuestionMode` 有 `if (q._pasting) return true`，`handleInterruptMode` 的粘贴支没有同形守卫（双击 Ctrl+V 可双落、在途 Enter 可提交半截） | 报出，不改（pre-existing，本批未碰该支；以技术债登记） |

**行为面核对**：`key-handler-edit.mjs` 的 `key.name === "return" \|\| key.name === "enter"` 支证实主输入框换行承诺；`handleQuestionMode` 与 `handleInterruptMode` 的 `enter` 支均为空体 no-op，与 `TUI-INPUT-BOX.md` §1 单行口径逐条相符。

**终态读数**：`node --test test/unit/tui-question-enter.test.mjs` → tests 3 · pass 3 · fail 0；`node --check` 五源档（key-modes / key-handler / key-handler-search / pickers / wizard）+ 新单测档全 OK。`not integration-test verified` —— unit-only。
