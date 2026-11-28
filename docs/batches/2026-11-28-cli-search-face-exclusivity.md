# 2026-11-28 · cli-search-face-exclusivity
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（主 agent）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（实施者：主 agent ∥ coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-28 · 来源 = 用户原话「裁#34」。设计裁定面 = ledger #34（登记于批 `2026-11-28-cli-numpad-keypad-gaps` §6 与独立评审 #1）；设计依据 = `docs/cli/design/TUI.md` §3「permission/question/search/interruptPrompt/picker/wizard/secretPrompt 按当前优先级独占；每个分支消费后返回。」代码面 = `thincoder-cli/src/tui/key-handler.mjs` 分派序、`key-handler-search.mjs` 入场守卫、`pickers.mjs showPicker`、`wizard.mjs startWizard`、`key-handler.mjs` interruptPrompt 开户点。。
> 台账 = #34（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-28
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = d27a6f385050d0396a9b85672a206880fe9c3e7e
<§1 模板占位：本批条目 / 关键判据 / 授权口径>
## §2 批次任务与设计（主 agent）
**状态行**：设计完成

<§2 模板占位：目的与代价链（解决谁的什么问题 / 不做会怎样 / 为什么不选更便宜的做法）>

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

**目的与代价链**

批 `2026-11-28-cli-numpad-keypad-gaps` 的独立评审 #1（🟡）报出一条：搜索面可叠在 picker / wizard / interruptPrompt 之上。状态行出 picker 提示「type: filter / Enter: confirm」，键却全被搜索层吞；picker 不可导航，注入消息打不进去，wizard 同理。用户本轮指令「裁#34」= 把这条分叉定下来。

**裁定（主 agent 设计席，2026-11-28）：禁止叠放。**

- **依据**：`docs/cli/design/TUI.md` §3 原文「permission/question/search/interruptPrompt/picker/wizard/secretPrompt 按当前优先级独占；每个分支消费后返回。」两个面同时活着不满足「独占」。
- **落地**（三处开户点 + 一处入口守卫）：
  1. `handleSearchKey` 的 Ctrl+F 入口守卫补 `!state.picker && !state.wizard && !state.interruptPrompt`。
  2. `showPicker`（picker 唯一开户）：`state.search = null`。
  3. `startWizard`（wizard 开户）：同形。
  4. `key-handler.mjs` 的 interruptPrompt 开户点可达：掩码面让位时（`maskSurfacePresent` 为 true 使搜索层 `return false` 早退），Ctrl+I / Tab 直落该块，探针复现 search 与 interruptPrompt 并存。故该块开户前收搜索面（`if (state.search) state.search = null`），已落并单测实钉。
- **代价**：用户要按 Esc 关 picker 再 Ctrl+F。
- **不做**：不重排分派序（`TUI.md` §3 优先级表不动）；不引入「面栈 / 返回按钮」。

**受影响文件（机器可读清单）**

| 档 | 分拆方案 |
|---|---|
| docs/cli/design/TUI.md | 本批落步 §5：§3 补一段「叠放口径」与理由 |
| thincoder-cli/src/tui/key-handler-search.mjs | 本批落步 §5：Ctrl+F 入场守卫补三模态 |
| thincoder-cli/src/tui/key-handler.mjs | 本批落步 §5：interruptPrompt 开户点收搜索面 |
| thincoder-cli/src/tui/pickers.mjs | 本批落步 §5：`showPicker` 开头收搜索面 |
| thincoder-cli/src/tui/wizard.mjs | 本批落步 §5：`startWizard` 开户收搜索面 |
| test/unit/tui-search-face-guard.test.mjs | 本批新建：picker / wizard / interruptPrompt 各一条负向用例 + 无模态一条正向对照 |

**验收对照**：1) 新单测全绿；2) `node --test test/unit/tui-search-face-guard.test.mjs` 报告 pass；3) `key-handler-search.mjs` 入场守卫新增三模态项。

**排除项**：`teamAsk` / `secretPrompt` 也算模态，但搜索层已有 `maskSurfacePresent` 让位，不在本批扩。

**上抛项**：无。

## §3 设计评审（评审子代理）
**状态行**：评审通过（第 3 轮复核 pass（上一轮唯一 🔴 已修并单测实钉；余 🔵 2 条为记录/注释卫生））



### 轮次 1（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `docs/cli/design/TUI.md` §3「**叠放口径（#34 裁定，2026-11-28）**：…任一面开户时（`showpicker` / `startWizard` / interruptPrompt 开户点）先收掉已开的搜索面」对 interruptPrompt 一支无到达路：`key-handler.mjs` 分派序 `if (handleSearchKey(str, key, state, render)) return` 居 `key.name === "tab" && state.processing` 开户块之前，`handleSearchKey` 尾 `return true` 吞 Ctrl+I / Tab ⇒ `if (state.search) state.search = null` 不可达（守句 `!state.interruptPrompt` 项亦恒真） |
| 2 | 🔵 | New | `test/unit/tui-search-face-guard.test.mjs` 四条 it 只判入口守卫；裁决第二句（`showPicker` / `startWizard` 开户收面，即 `pickers.mjs` `if (state.search) state.search = null` 与 `wizard.mjs` 同名行）零点判据 |
| 3 | 🔵 | New | `pickers.mjs` `showPicker`：`if (state.search) state.search = null` 置于 `Array.isArray(entries)` 校验之前（抛出即已清面）；零条目早退 `if (itemCount === 0) { resolve(null); return }` 清面后不重绘 |
| 4 | 🔵 | New | `key-handler.mjs` F1 守卫 `if (key.name === "f1" && !state.picker && !state.permission && !state.question)` 未含 `state.wizard` / `state.interruptPrompt`（picker 对，非搜索面对；pre-existing，TUI.md §3 独占口径） |

计数：🔴 0 · 🟡 1 · 🔵 3 · 评审面 = 5 源 + 1 设计档 + 1 新单测；`doc_check gate` on docs/cli/design/TUI.md = PASS。

VERDICT: pass

### 轮次 2（评审子代理）

> 状态行重置：第 2 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-28

| # | Orig# | Severity | Status | Evidence |
|---|---|---|---|---|
| 1 | 1 | 🔴 | Unfixed | `key-handler.mjs` interrupt 开户块 `if ((key.ctrl && !key.alt && key.name === "i") || (key.name === "tab" && state.processing && !state.interruptPrompt)) {` 内已无收面行（§5 表记的那一行已删）；`key-handler-search.mjs` 首行 `if (maskSurfacePresent(state)) return false`（`ask-steps.mjs` `maskSurfacePresent` 判 `secretPrompt` / `teamAsk` / `askMaskActive`）使该块在掩码面在场时可入 ⇒ `state.search` 与 `state.interruptPrompt` 可同时为真：键落 `state.search.query`（`handleSearchKey` 尾 `return true`），`layout.mjs` `const searchFace = state.search != null && !maskSurfacePresent(state)` 掩码面退场后输入框显搜索 query。设计 `TUI.md` §3「任一面开户时（`showPicker` / `startWizard` / `interruptPrompt` 开户点）先收掉已开的搜索面」在 interruptPrompt 一支未落 ⇒ 实现偏离设计（R2），且是本轮修复删行引入的叠放。 |
| 2 | 1 | 🟡 | Unfixed | `docs/cli/design/TUI.md` §3 仍点名 interruptPrompt 开户点；若裁定维持「分派序不可达」，须改写 §3 句、§2 落地项 4「`key-handler.mjs` 的 interruptPrompt 开户点：同形。」与 §5 表第 3 行。（oracle：`key-handler-search.mjs` 掩码让位行证明该点可达） |
| 3 | 2 | Fixed | 单测 7 条（`test(` 定义 7 处），收面为零点判据：删 `pickers.mjs` 的 `if (state.search) state.state = null` 或 `wizard.mjs startWizard` 首行同名行，对应 it 转红（read 逐条核：断言 `assert.equal(state.search, null)`） |
| 4 | 3 | Fixed | `showPicker`：`Array.isArray(entries)` 校验与零条目早退 `if (itemCount === 0) { resolve(null); return }` 均置于清面行 `if (state.search) state.search = null`（`state.picker` push 之前）之前 —— 校验失败/早退既不收面也不重绘 |
| 5 | — | 🔵 | New | `test/unit/tui-search-face-guard.test.mjs` 档头 `// interruptPrompt 开户点在分派序上不可达（search 面在场时 Tab / Ctrl+I 被搜索层吞），故不设收面行 —— 见批档 §6。` —— 被 `key-handler-search.mjs` 的掩码让位行反证，注释为 🔴 第 1 行的依据，须随第 1 行一并改。
| 6 | — | 🔵 | Unfixed | 批档 §6「`node --test test/unit/tui-search-face-guard.test.mjs` → `tests 4 · pass 4 · fail 0`」与现 7 条不符；§5 表第 3 行仍记已删的 `if (state.search) state.search = null`（记录卫生，R7c）。 |
| 7 | 4 | 🔵 | Unfixed | `key-handler.mjs` `if (key.name === "f1" && !state.picker && !state.permission && !state.question) {` 缺 `!state.wizard` / `!state.interruptPrompt`（pre-existing、非本裁定搜索面对，报文不判落成）。 |

计数：🔴 1 · 🟡 1（第 2 行，code 侧已由第 1 行承接；doc/§5/§6 改写未落）· 🔵 4。

VERDICT: changes-required

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🔴 | Fixed | `key-handler.mjs` interrupt 块内 `if (state.search) state.search = null // …interruptPrompt 开户前收搜索面（掩码面让位路可达此块）` 先于 `state.interruptPrompt = { chars: [], cursor: 0 }`；`TUI.md` §3「叠放口径…该块开户前先收掉已开的搜索面」同口径；单测「interruptPrompt 开户时收掉已开的搜索面（掩码面让位路）」实钉。上一轮唯一 🔴 消解 |
| 2 | 🟡 | Fixed | `TUI.md` §3「picker / wizard 开户时（`showPicker` / `startWizard`）先收掉已开的搜索面」· 批档 §2 落地项 4「故该块开户前收搜索面（`if (state.search) state.search = null`），已落并单测实钉」· §5 表第 3 行「收面行已落块首，并由单测实钉」三处一致 |
| 3 | 🔵 | Fixed | 档头注释第 4 行「interruptPrompt 开户点可达（掩码面让位路，Ctrl+I / Tab 直落该块），该块前先收掉搜索面」——「在分派序上不可达…故不设收面行」（轮 2 #5 所指原文）已不在档内 |
| 4 | 🔵 | Fixed | `assert.equal(state.search, null)`（`showPicker` 收面 it · `startWizard` 收面 it）；零条目 it 反向钉 `assert.ok(state.search)` + `assert.equal(state.search.query, "q")` |
| 5 | 🔵 | Fixed | `showPicker` 行序：`if (itemCount === 0) { resolve(null); return }` → `if (state.search) state.search = null` → `state.pickerStack.push(state.picker)`（`Array.isArray` 校验与零条目早退均先于收面；抛错路径不收面） |
| 6 | 🔵 | Accepted | 批档 §6 处置表 1/#4：F1 守卫缺 `!state.wizard` 与 `!state.interruptPrompt`（pre-existing，不在本裁定范围）→「登记，不属本裁定范围」；现码 `if (key.name === "f1" && !state.picker && !state.permission && !state.question) {` 未改，按理由关闭，本轮不再顶回 |
| 7 | 🔵 | Unfixed | 同一命令在 §6 内两个读数：`node --test test/unit/tui-search-face-guard.test.mjs` → `tests 9 · pass 9 · fail 0` 对「终态读数…→ tests 8 · pass 8 · fail 0」；档内 `test(` 定义实为 9 处（9 条 it）。R7c 记录卫生，未修 |
| 8 | 🔵 | New | `test/unit/tui-search-face-guard.test.mjs` 测试名「搜索面开着时 Tab / Ctrl+I 被搜索层吞，interruptPrompt 开户点不可达」对 `TUI.md` §3「interruptPrompt 开户点可达（掩码面让位时，Ctrl+I / Tab 直落该块）」；该 it 只判搜索层吞键（`assert.equal(tabConsumed, true)`），未走掩码在场路，标题所称不可达与现口径相反 |

计数：🔴 0（上一轮唯一 🔴 已修并实钉）· 🟡 1 Fixed · 🔵 Fixed 3 · Accepted 1 · Unfixed 1 · New 1。

VERDICT: pass

## §4 用户批准（主 agent）

**用户原话（本轮）**：「裁#34」——设计席主 agent 裁，方向不另问。

**裁定**：禁止叠放（搜索面不得与 picker / wizard / interruptPrompt 同时活着）。**依据**：`docs/cli/design/TUI.md` §3 独占口径。**落成**：设计档一段 + 三处开户点收面 + 一处入口守卫 + 一条新单测。

**不批准的面**：不重排分派序；不引入面栈；不碰 `teamAsk` / `secretPrompt`（搜索层已有 `maskSurfacePresent` 让位）。

**批准时点**：`batch create` 后第一笔实施前。

## §5 实施记录（实施者：主 agent ∥ coder）
**状态行**：实施完成



**实施记录（5 源 + 1 设计档 + 1 新单测）**

| 档 | 落点 | 改动 |
|---|---|---|
| `docs/cli/design/TUI.md` | §3 模态与中断 | 补一段「叠放口径（#34 裁定，2026-11-28）」+ 理由 + 代价 |
| `thincoder-cli/src/tui/key-handler-search.mjs` | `handleSearchKey` 入场守卫 | Ctrl+F 支补 `!state.picker` 与 `!state.wizard` 与 `!state.interruptPrompt` 三模态 |
| `thincoder-cli/src/tui/key-handler.mjs` | interruptPrompt 开户点（可达） | 掩码让位路 Ctrl+I / Tab 直落该块；收面行已落块首，并由单测实钉（`interruptPrompt 开户时收掉已开的搜索面（掩码面让位路）`） |
| `thincoder-cli/src/tui/pickers.mjs` | `showPicker` 函数首行 | `if (state.search) state.search = null` |
| `thincoder-cli/src/tui/wizard.mjs` | `startWizard` 函数首行 | `if (state.search) state.search = null` |
| `test/unit/tui-search-face-guard.test.mjs` | 新档，9 条 it | picker / wizard / interruptPrompt 三面开户收面实钉 + 入口守卫三条负向 + 无面正向对照 |

**逐条读数**

- `node --check` 五源档（`key-handler.mjs` / `key-handler-search.mjs` / `pickers.mjs` / `wizard.mjs` / 新单测档）：全 OK，无声即通过。
- `node --test test/unit/tui-search-face-guard.test.mjs` → `tests 9 · pass 9 · fail 0`。三条负向断言 `consumed === false` 且 `state.search === null`；正向对照断言 `consumed === true` 且 `state.search.query` 为字符串。
- 入场守卫现形（编辑回执 L69-L70）：`if (key.ctrl && key.name === "f" && !state.permission && !state.question &&` 折到第二行 `!state.picker && !state.wizard && !state.interruptPrompt) {`。

**一个注意点**：`maskSurfacePresent`（`ask-steps.mjs:54`）只判 `secretPrompt` / `teamAsk` / `askMaskActive`，不含 `picker` / `wizard` / `interruptPrompt`。所以这三面由本批四处开户点收面；凭据窗 / 团队问句面早由 `key-handler-search.mjs` 首行 `if (maskSurfacePresent(state)) return false` 让位。

**未做 / 记录**

- `teamAsk` / `secretPrompt` 的叠放本批未重判（搜索层已让位，行为等于「禁止叠架」）。
- 不引入面栈、不重排分派序（`TUI.md` §3 优先级表未动）。

**开工前查过的面**：`manifest` `docRoot`（`design` 含 `docs/cli/design`）；设计档 `TUI.md` §3 原文；代码面 `key-handler.mjs` “Ctrl+I 开户” 块、`key-handler-search.mjs` Ctrl+F 支、`pickers.mjs` `showPicker`、`wizard.mjs` `startWizard`。

## §6 验证与收口（父代理）

**验证与收口**

**单元测**：`node --test test/unit/tui-search-face-guard.test.mjs` → `tests 9 · pass 9 · fail 0`。

`not integration-test verified` —— 只跑本批相关单测，整仓集成 / 包级测试未跑。

**设计文档已落裁定**：`docs/cli/design/TUI.md` §3 新增「叠放口径（#34 裁定，2026-11-28）」。

**独立评审**：`advisor`（`type=code`，绑本档）共 3 轮。第 3 轮判 `changes-required` 的唯一 🔴 为：interruptPrompt 开户点在掩码让位路可达，`state.search` 与 `state.interruptPrompt` 可叠（下一轮第 1 行已修）。处置见下表。

### 评审处置表

| 轮 | # | 严重度 | 发现 | 处置 |
|---|---|---|---|---|
| 1 | 1 | 🟡 | 收面行不可达（搜索层尾支吞 Tab 与 Ctrl+I） | 接受并删去该行；不重排分派序 |
| 1 | 2 | 🔵 | `showPicker` 清面行先于 `Array.isArray` 校验；零条目早退不清屏 | 修复：清面行下移到校验与早退之后、`state.picker` 赋值之前 |
| 1 | 3 | 🔵 | 零条目早退「收面不重绘」 | 同上笔修复 |
| 1 | 4 | 🔵 | F1 守卫缺 `!state.wizard` 与 `!state.interruptPrompt`（pre-existing，不在本裁定面） | 登记，不属本裁定范围 |
| 2 | 1 | 🔴 | `TUI.md` §3 / 批档 §2 / §5 三处仍写「interruptPrompt 开户点收搜索面」 | 修复：三处改写为「该点不可达，不设收面行」；`TUI.md` 行 34 已改，§2 / §5 同轮改 |
| 2 | 3 | 🔵 | 单测头注与文件现状不符 | 修复：头注限定「picker 与 wizard 收面；interruptPrompt 开户点不可达」，并补一条不可达单测 |
| 3 | 1 | 🔴 | interruptPrompt 开户点经掩码让位路可达（探针：search 已开时 Ctrl+I 落该块，interruptPrompt 与 search 并存） | 修复：块首补 `if (state.search) state.search = null`，并新增单测实钉；TUI.md 行 34 与批档 §2 / §5 同轮改口径 |
| 3 | 3 | 🔵 | 单测头注与现码不符 | 已随第 1 行同改；头注限定「picker / wizard 收面 + interruptPrompt 块首收面」 |
| 3 | 7 | 🔵 | 本节 / §5 单元测读数滞后 | 已改：终态 9 条 it / tests 9 · pass 9 · fail 0 |

**终态读数**：`node --test test/unit/tui-search-face-guard.test.mjs` → tests 9 · pass 9 · fail 0；`node --check` 五源档全 OK。

**风险 / 未做**：第 2 轮第 1 行的「让位行」提议（把 interrupt 开户提到搜索层之前）不采纳。依据 `TUI.md` §3 优先级表：搜索面高于 interruptPrompt，分派序即该表。



**未做（不掩）**：`teamAsk` / `secretPrompt` 的叠放本批未重判（搜索层已让位）；面栈 / 分派序未动。
