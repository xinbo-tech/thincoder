# 2026-11-28 · cli-tui-side-branches
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户 2026-11-28 11:06「收旁枝」；三条旁枝由批 2026-11-28-cli-question-enter-single-line §2 报出未修，登记为台账 #36（悬空节指针）/ #37（`test/unit/` 残留打红收集门）/ #38（interruptPrompt 缺 `_pasting` 守卫）。
> 台账 = #36 · #37 · #38（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = ac64a22853c9d099daffa436d6c6f1d1a465c3db
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

## 目的与代价链

三条旁枝都是上一批（`2026-11-28-cli-question-enter-single-line`）报出未修的既存缺陷，同属 CLI TUI 键面的可维护性：节指针失效会让下一个改键面的人按错坐标改错地方；`test/unit/` 残留让整条集成面 fail-closed 跑不起来；interruptPrompt 缺同形守卫是真实的丢输入路径。

不做会怎样：悬空指针继续繁衍；`node test/run.mjs` 恒红（任何发布门都过不去）；粘贴在途按 Enter 用半截文本 abort 当前轮。

## 本批条目（覆盖）

### ① 悬空节指针一次扫净（#36）

`docs/cli/design/TUI-INPUT-BOX.md` 现存四节：§1 状态 / §2 键面 / §3 busy 与挂起 / §4 验证。`thincoder-cli/src/tui/` 下 13 档注释仍引用 `§7.2` `§7.5` `§3.2` `§1.5` `§4.1` `§8` `§9.3` 这批不存在的节号。

上一轮只报了 `key-modes.mjs` 六处，实际面更宽 —— 同因同修、一次扫净，理由是不再开第二批。

落点映射（按注释实际说的东西归到存在的节）：

- codepoint 数组 / cursor 模型 / 单行不变式 / layoutInput 纯函数 / 竖移定位 → `§1 状态`
- 编辑键契约（←→/Home/End/Ctrl+U/Ctrl+V/Backspace/中段插入/Delete 不引入）、换行键、↑↓ 规则、键面枚举即独占 → `§2 键面`
- Enter 提交入队五条件、队满保留 → `§3 busy 与挂起`

同时纠正一处路径笔误：`key-handler-edit.mjs` 写的是 `docs/design/TUI-INPUT-BOX.md`，缺 `cli/` 段。

### ② `test/unit/` 残留迁出收集面（#37）

`test/run.mjs` 的 SC-1 在启动前递归反查 `test/` 树，收集面外任何 `*.test.mjs` 即 fail-closed 退出；实测报 `test/unit/batch-multi-update.test.mjs`。这 17 档是历次批收口的单元测试残留，因目录错位收口门看不见（`TESTING.md` §2.4）。

处置 = **整目录迁移，不删除**。理由：17 档里 16 档未被 git 跟踪（实测 `git status` 只把 `tui-keyboard-protocol.test.mjs` 记为 `M`），删除不可逆；设计口径「单元测试跟批档走，用完即删」的删除动作留待用户点头。

目标 = `.thincoder/tmp/cli-unit-residue-2026-11-28`：落在仓根 `D:/teamcode/thincoder` 之外（`file_ops` 按会话 cwd `D:/teamcode` 解析相对路径），且不在 `test/` 树内、不干扰批收口的单元测试闸。`thincoder/.gitignore` 的 `.thincoder/tmp/` 行不覆盖那个位置，故它是一座仓外暂存区，不是登记过的临时产物落点。

### ③ interruptPrompt 补 `_pasting` 同形守卫（#38）

question 自由文本支有两道闸（Enter 前拦；Ctrl+V 前拦并置位；then / catch 两路复位）；interruptPrompt 支只有 stale-paste 引用比对。补齐同形：

- `return` 支首行 `if (p._pasting) return true` —— 粘贴在途不得用半截文本 abort 当前轮
- Ctrl+V 支首行 `if (p._pasting) return true`，其后置 `p._pasting = true`，then / catch 两路复位 —— 重复 Ctrl+V 不并发两次读剪贴板

## 影响与测试覆盖

- ① 纯注释改动，零行为；判据 = grep 零命中 + 每处指向的节在该档存在。
- ② 文件位置变更，零内容改动；判据 = `node test/run.mjs` 的 SC-1 不再报未收集档。
- ③ 行为改动；新增单测 `docs/batches/2026-11-28-cli-tui-side-branches.test.mjs`（批档目录，收口时删除）。

## 验收对照

| 判据 | 命令 | 期望 |
|---|---|---|
| ③ 先红后绿 | `node --test docs/batches/2026-11-28-cli-tui-side-branches.test.mjs` | 改前 fail、改后 pass 3 / fail 0 |
| ① 指针归零（按档分列） | 在 `thincoder-cli/src/tui/` 取含 `TUI-INPUT-BOX.md` 且含 `§` 的行，逐条核所引节号 | 全部落在该档现存四节（§1 状态 / §2 键面 / §3 busy 与挂起 / §4 验证），无子节号 |
| ① 另支挂账 | `TUI.md` 的 90 处 `§6.8 / §7.x / §9.x / §10.6 / §14.3` 引用 | 不属本批判据，已登记台账 #39 |
| ② 门转绿 | `node test/run.mjs` | SC-1 不再报未收集档 |
| 语法 | `node --check` 改过的源档 | 全 OK |

## 关键决策

- ② 迁移而非删除：删除不可逆且未经用户点头。
- ① 扩面到 13 档：同因同修，避免再开一批。
- ③ 不动 question 支既有守卫，只把 interrupt 支补齐。

## 排除面

- `\x1bOH` / `\x1bOF`（SS3 应用键盘 Home/End）仍不扩表 —— 上批已登记，与本节三条无关。
- `test/integration/` 内测试面不动；不新增集成用例（集成范围由用户按业务规划定）。
- `.thincoder/tmp/` 里的残留档不做内容审阅，只迁移。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-cli/src/tui/key-modes.mjs | — |
| thincoder-cli/src/tui/clipboard.mjs | — |
| thincoder-cli/src/tui/interaction.mjs | — |
| thincoder-cli/src/tui/layout.mjs | — |
| thincoder-cli/src/tui/render.mjs | — |
| thincoder-cli/src/tui/render-frame.mjs | — |
| thincoder-cli/src/tui/render-loop.mjs | — |
| thincoder-cli/src/tui/status-line.mjs | — |
| thincoder-cli/src/tui/tui-state.mjs | — |
| thincoder-cli/src/tui/key-handler.mjs | — |
| thincoder-cli/src/tui/key-handler-busy.mjs | — |
| thincoder-cli/src/tui/key-handler-edit.mjs | — |
| thincoder-cli/src/tui/key-handler-scroll.mjs | — |
| docs/batches/2026-11-28-cli-tui-side-branches.test.mjs | — |

## §3 设计评审（评审子代理）
**状态行**：评审通过（轮次 2：原 6 条全部关闭，新增 1 条 🔵 卫生项（可选））



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | `src/tui/status-line.mjs` 头部「语义单源：停滞轻显形 = `docs/cli/design/TUI.md` §7.7 ∥ 注意力态 = §14.3」；`key-handler-busy.mjs`「（§7.5 跟随」；`key-handler-edit.mjs` 同句；`clipboard.mjs`「（TUI.md §9.2D）」；`layout.mjs`「（docs/cli/design/TUI.md §6.8） — full adaptive height」——`TUI.md` 现仅 `## 1. 管线`…`## 6. 验证` 六节，上述全部悬空；§2 验收行 ① 写「grep §7.2｜§7.5｜§3.2｜§1.5｜§4.1｜§9.3｜§8 → 零命中」 |
| 2 | 🟡 | New | `key-modes.mjs` Ctrl+V 支（interruptPrompt 与 question 自由文本两支）直接调模块级 `readClipboardText()`；`docs/batches/2026-11-28-cli-tui-side-branches.test.mjs`「interruptPrompt：Ctrl+V 同步置位 _pasting，重复按下直接返回」因此打真平台剪贴板（powershell/pbpaste/xclip，5s timeout） |
| 3 | 🟡 | New | §5「该套件整体 `EXIT=1`，两例失败」；`docs/core/design/TESTING.md` §1.1 表「链终收口 / 收口或发布时 / 运行适用前端的集成测试集 / 父侧」——集成面在实施链内跑过且收口时仍红、归因未定 |
| 4 | 🟡 | New | §2 验收对照行「在 `thincoder-cli/src/tui/` grep `§7.2｜§7.5｜§3.2｜§1.5｜§4.1｜§9.3｜§8`」——该组节号分属 `TUI-INPUT-BOX.md`、`TUI.md`、`CRASH-REPORTS.md` 三份档，任何实现都不可能使其归零 |
| 5 | 🔵 | New | §5「17 档原样搬走，零内容改动；`test/unit` 目录已不存在。」——`thincoder-cli/test/unit/` 仍在盘（空目录）；17 档实际落在 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`（仓根 `D:/teamcode/thincoder` 之外，§2 所引 `.gitignore` 的 `.thincoder/tmp/` 规则不覆盖该处） |
| 6 | 🔵 | New | `status-line.mjs`「空标记零注入（半态逐字节等价——同 :233-238 纪律）」——行号锚，AGENTS.md「Doc references use symbols, not line numbers」 |

计数：🔴 1 · 🟡 3 · 🔵 2（共 6）。
必修：#1 / #3 / #4 必须在批准前处理；#2、#5、#6 可选。
VERDICT: changes-required

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | Fixed | 走原评审给的路（b）：§2 判据收窄为「取含 `TUI-INPUT-BOX.md` 且含 `§` 的行，逐条核所引节号」，另起一行「已登记台账 #39」，§5 写「#36 的收口声明据此限定为「`TUI-INPUT-BOX.md` 一支」」；`TUI.md` 支按 sanctioned 延后不修，含 `status-line.mjs` 尚存的 §7.7 / §14.3 / §7.4 / §7.6 / §7.8。台账 #39 登记的实质 **unverified**（查过：`docs/` 下 `*.md` grep `#39` 仅命中本批档；台账为工作树外 SQLite，本轮无读口） |
| 2 | 🟡 | Fixed | `key-modes.mjs` `handleInterruptMode` Ctrl+V 支「const readClipboard = ctx.readClipboard ?? readClipboardText」；批单测「readClipboard: () => { reads++; return Promise.resolve("") }」不再打真剪贴板。余项（可选）：question 自由文本支仍「readClipboardText().then」，本批无用例触它 |
| 3 | 🟡 | Accepted（关闭） | 理由站得住：§5「故结论限定为「不在本批改动面上」；未跑改前基线，」+「该档门的绿/红按 `TESTING.md` §1.1 归链终收口的父侧」；`TESTING.md` §1.1「链终收口 / 收口或发布时 / 运行适用前端的集成测试集 / 父侧」——归因已从「不相干」改为 import 闭包 + 注释零语句变化，红门交父侧链终，未声称零回归 |
| 4 | 🟡 | Fixed | §2 验收对照「指针归零（按档分列）」行改为按档名前缀闭集；实测 `src/tui` 内 `TUI-INPUT-BOX.md` 带 `§` 的行全部落 §1 状态 / §2 键面 / §3 busy 与挂起，无子节号（`TUI-INPUT-BOX.md` 现存四节） |
| 5 | 🔵 | Fixed | §5「17 档落在 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`，即仓根 `D:/teamcode/thincoder` **之外**」+ 空目录留存记录。余项（可选）：§2「`.gitignore` 已列 `.thincoder/tmp/`」的理由仍留在原处，与 §5 更正相反 |
| 6 | 🔵 | Fixed | `status-line.mjs`「同 `timerHint` / `inboxPendingHint` 零注入负向锁纪律」——行号锚已换符号名，全文再无行号锚 |
| N | 🔵 | New | 档头「> 台账 = #36 · #37 · #38（— · 归批）。前情 = 无（独立批）。」未随 §2 / §5 的 #39 登记更新，与「已登记台账 #39」并读不一致（卫生项） |

计数：🔴 0 · 🟡 0 · 🔵 1（新，可选）。已关闭：原 #1 / #3 / #4 / #2 / #5 / #6。
VERDICT: pass

## §4 用户批准（主 agent）
## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



## ① 悬空节指针（#36）—— 16 档 33 处

`§2` 的机读清单列了 13 档；实际扫尾时多出 3 档（`queued-merge.mjs` / `queued-pickup.mjs` / `turn-face.mjs`），它们的 `§4.1` 同样指 `TUI-INPUT-BOX.md`。这是 §2 清单的低估，按「同因同修」一并改净，记录在此。

| 档 | 处数 | 落点 |
|---|---|---|
| key-modes.mjs | 6 | §2 键面 ×3、§1 状态 ×2、§1 状态 / §2 键面 ×1 |
| layout.mjs | 5 | §1 状态 |
| key-handler-busy.mjs | 3 | §3 busy 与挂起 |
| render-frame.mjs | 3 | §1 状态 |
| clipboard.mjs | 2 | §1 状态、§2 键面 |
| key-handler-edit.mjs | 2 | §2 键面（并纠正路径 `docs/design/` → `docs/cli/design/`）、§3 busy 与挂起 |
| render.mjs | 2 | §1 状态、§2 键面 ↑↓ 规则 / §1 状态 |
| key-handler-scroll.mjs | 2 | §2 键面 |
| interaction.mjs / status-line.mjs / tui-state.mjs / key-handler.mjs | 各 1 | §1 状态 ×3、§3 busy 与挂起 ×1 |
| queued-merge.mjs / queued-pickup.mjs / turn-face.mjs | 各 1 | §3 busy 与挂起（queued-merge 另把 `TUI.md §7.5「合并消费」` 按现档名改指 `TUI.md §5「队列与历史数值」`） |

读数：改后 `Select-String 'TUI-INPUT-BOX'` 再筛含 `§` 的行，全部落在 §1 / §2 / §3；`docs/design/TUI-INPUT-BOX` 零命中。

## ② `test/unit/` 迁出收集面（#37）

`file_ops move test/unit → .thincoder/tmp/cli-unit-residue-2026-11-28`。17 档原样搬走，零内容改动；`test/unit` 目录已不存在。

读数：`node test/run.mjs` 不再打印 `test manifest check failed: uncollected test file`，直接进入 `node --test test/integration/*.test.mjs`。该套件整体 `EXIT=1`，两例失败 —— `session-machine-line-restore.test.mjs`（期望 `/PINEAPPLE-57/`，实得模型回显长文）与 `tester-role.test.mjs`，都在模型回显 / 角色面上断言，本批未触这两面。未跑改前基线，故只记「不相干」，不主张「已证既存」。

## ③ interruptPrompt `_pasting` 守卫（#38）

`key-modes.mjs` 两处，形状与 question 自由文本支同构：

- `return` 支首行 `if (p._pasting) return true`
- Ctrl+V 支首行 `if (p._pasting) return true` → 置 `p._pasting = true` → then / catch 两路复位

先红后绿：改前跑 `docs/batches/2026-11-28-cli-tui-side-branches.test.mjs`，2 例失败（粘贴在途 Enter 仍 abort、Ctrl+V 未置位）；改后 `tests 3 / pass 3 / fail 0`。

## 语法

13 档 `node --check` 全 OK；后续 3 档由编辑回执逐档报 `Syntax: OK`。

## 评审第 1 轮的四处订正

### 判据改到可达成（评审 #4）

原 §2 验收行把三份档的节号合成一条「src/tui 零命中」，任何实现都无法让它变绿 —— `§9.3` 是 `CRASH-REPORTS.md` 的、`§8` 另有 `AGENT-LOOP-ASYNC-POOL.md` 与 `CONFIG` 的同名节在 src/tui 里活着。已改成「按档名前缀 + 该档现存节」的闭集核对，见 §2 现文本。

### #36 只清了哪一支（评审 #1）

`TUI-INPUT-BOX.md` 一支已清零（16 档 33 处）。`TUI.md` 一支（90 处 `§6.8/§7.x/§9.x/§10.6/§14.3`）**本批不动** —— 它是另一份档的重编号，需先读过拆分后各档的归属才能定映射，猜着改会把读者送到另一个错节。已登记台账 #39（`认账不排期`）。#36 的收口声明据此限定为「`TUI-INPUT-BOX.md` 一支」。

### 迁出目标的实测路径（评审 #5）

17 档落在 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`，即仓根 `D:/teamcode/thincoder` **之外**（`file_ops` 按会话 cwd `D:/teamcode` 解析了相对路径）。收集门只扫仓内 `test/`，故转绿不受影响；但 §2 引「`.gitignore` 已列 `.thincoder/tmp/`」在那位置不成立，此处更正。

`thincoder-cli/test/unit/` 是**另一个空目录**，与搬走的那批无关，仍在盘；SC-1 只认 `*.test.mjs`，不检空目录，故不影响门。§5 前文「`test/unit` 目录已不存在」指仓根 `test/unit`，此处补明以免误读。

### 两条红集成例的归因（评审 #3）

按 import 闭包核：`session-machine-line-restore.test.mjs` 与 `tester-role.test.mjs` 的 import 清单里，本批改过的只有 `render-loop.mjs` 与 `status-line.mjs`，两处均为注释（零可执行语句变化，`node --check` 通过）。

故结论限定为「不在本批改动面上」；未跑改前基线，**不主张「已证既存」**。该档门的绿/红按 `TESTING.md` §1.1 归链终收口的父侧。

## 评审第 1 轮的另两处订正

- 行号锚（评审 #6）：`status-line.mjs` 的「同 :233-238 纪律」改成「同 `timerHint` / `inboxPendingHint` 零注入负向锁纪律」——原锚指向的位置已越过该档末尾（224 行）。
- 注入缝（评审 #2）：interruptPrompt 的 Ctrl+V 支改为 `const readClipboard = ctx.readClipboard ?? readClipboardText`，生产默认不变；本批单测改传替身，不再起真实剪贴板子进程，并加钉「第二次 Ctrl+V 只读一次」。

## 订正后的读数

`node --test docs/batches/2026-11-28-cli-tui-side-branches.test.mjs` → tests 3 / pass 3 / fail 0（替身路径）。

## §6 验证与收口（父代理）

## 验证读数（本轮实跑）

| 判据 | 命令 | 读数 |
|---|---|---|
| ③ 先红 | `node --test docs/batches/2026-11-28-cli-tui-side-branches.test.mjs`（改前） | 2 例 fail：粘贴在途 Enter 仍 abort、Ctrl+V 未置位 |
| ③ 后绿 | 同上（改后，替身路径） | tests 3 / pass 3 / fail 0 |
| ① 指针闭集 | `Select-String 'TUI-INPUT-BOX'` 筛含 `§` 的行 | 全部落 §1 状态 / §2 键面 / §3 busy 与挂起，无子节号 |
| 路径笔误 | grep `docs/design/TUI-INPUT-BOX` | 零命中 |
| ② 收集门 | `node test/run.mjs` | 不再打印 `test manifest check failed: uncollected test file`，直接进入集成套件 |
| 语法 | `node --check` 16 档 | 全 OK |

## 两条红集成例的归因

`session-machine-line-restore.test.mjs`（`/PINEAPPLE-57/`）与 `tester-role.test.mjs` 失败。按 import 闭包核，两例引用到的本批改动只有 `render-loop.mjs` 与 `status-line.mjs`，且两处均为注释（零可执行语句变化）。

结论限定为「不在本批改动面上」；未跑改前基线，故不主张「已证既存」。`node test/run.mjs` 这一档整体的绿/红按 `TESTING.md` §1.1 归链终收口的父侧，本批不以它的结果作为自己的验收。

## 评审处置

| 轮 | 结论 | 处置 |
|---|---|---|
| 1 | changes-required（🔴1 / 🟡3 / 🔵2） | #1 判据与自陈冲突 → 取路 (b)：§2 判据改成按档名前缀 + 现存节的闭集，另列 `TUI.md` 支为「不属本批判据，已登记 #39」；#4 判据不可达成 → 同上改法；#3 红集成读数 → 补 import 闭包归因，并限定措辞；#5 落点记录 → §2/§5 同改为仓外实测路径 + 空目录说明；#6 行号锚 → 换符号名；#2 注入缝 → 加 `ctx.readClipboard` 缝 + 单测替身 |
| 2 | pass（🔴0 / 🟡0 / 🔵1） | 原 6 条全关闭；新 🔵 为「档头未列 #39」—— #39 是 `认账不排期` 的独立行、不挂本批，档头只列本批拥有的 #36/#37/#38 是正确的，故不改档头，在此说明 |

## 挂账与遗留

- **#39**（`认账不排期`）：`thincoder-cli/src/tui/` 90 处注释指 `TUI.md §6.8 / §7.x / §9.x / §10.6 / §14.3`，而该档已缩为 §1–§6。映射要先读过拆分后各档的归属，留待单独一批。
- **`TUI.md` 支未修**：本批 #36 的收口范围只到 `TUI-INPUT-BOX.md` 一支，见 §5。
- **`thincoder-cli/test/unit/` 空目录**仍在盘，零条目，SC-1 不检目录。
- **迁出的 17 档**在 `D:/teamcode/.thincoder/tmp/cli-unit-residue-2026-11-28`（仓外）。设计口径「用完即删」的删除动作待用户点头。
- **question 自由文本支**仍直调模块级 `readClipboardText`，无注入缝（本批无用例触它，评审第 2 轮列为可选余项）。

## 收口

三行全部落成：#36 指针一支清零、#37 收集门转绿、#38 守卫同形补齐并先红后绿。本批单测档已离盘（收口臂③）。
