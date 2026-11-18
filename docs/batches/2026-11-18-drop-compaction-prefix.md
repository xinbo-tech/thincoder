# 2026-11-18 · drop-compaction-prefix
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 17:28 看到压缩注记全文后要求「这段废话删了删了」，17:30 明确「能不能不在前面加废话？只需要内容，不需要画蛇添足」——前缀整段删除，注记只留摘要正文。
> 台账 = #2539（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 68d50a2a10d0f422811d5898c8c57cb7167c295d
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**覆盖账 = #2539**

### 问题（用户原话）

> 我模型不需要知道刚发生过压缩！这段文字被加在会话的上下文头上，结果每次他都以为刚发生过压缩！

> 你他妈的能不能不在前面加废话？只需要内容，不需要你个傻逼去画蛇添足！

**后果不是好看的措辞问题**：主 agent 每轮重锚、反复轮询子代理状态，就是这段文字造成的。

### 已定决定

- **已定决定**：`COMPACTION_PREFIX` 整段删除，压缩注记只留摘要正文本身，不带任何固定前缀 · 用户原话：「能不能不在前面加废话？只需要内容，不需要你个傻逼去画蛇添足」 · 时间：2026-11-18 17:30
- **已定决定**：模型不需要知道「刚发生过压缩」这件事，提示词里按字符串触发的规则一并退场 · 用户原话：「我模型不需要知道刚发生过压缩！」 · 时间：2026-11-18 17:28

### 成因（逐条带证据）

字符串每轮都在上下文里，而提示词按字符串出现触发——两条合起来就变成每轮都触发。

1. `thincoder-core/context.mjs` 的 `applyCompression` 调用点逐字：`applyCompression(agent, split.headEnd, split.tailStart, COMPACTION_PREFIX + summary.content, workState)`——前缀与摘要正文拼成注记。
2. 同档注释逐字：「注记不落机读线（§1.1「注记的位置」）：它住 `_inject` 的 `note` 格，装配时落在对话之后。」
3. `thincoder-core/context-push.mjs` 的 `assembleRequestMessages` 每轮把 `_inject` 各格全部装进请求——所以自第一次压缩起，每一轮的上下文里都有这段前缀。
4. `thincoder-core/prompts/persona-engineering.md` 逐字：「the moment "[Context was automatically compacted…]" appears (or a compaction you started returns its receipt), leave your own history alone」——提示词把这个字符串的出现当作「刚压缩过」的事件信号。
5. 两条相乘：字符串长期在场 ⇒ 规则每轮触发 ⇒ 主 agent 每轮重锚、反复轮询。这不是模型判断失误，是文本结构必然导出的行为。

### 本轮已落的记录面改动

`docs/core/requirements/CONTEXT-COMPACTION.md`：
- 特性点改为「压缩注记的文本：成功路径只有摘要正文本身，不带任何固定前缀——摘要自带的标题已经说明它是什么，前面再叠一段说明只是多花 token；而那段说明每轮都在上下文里，模型会把它当成「刚发生过压缩」的信号，于是每轮重锚。降级路径（摘要没写出来、内容真丢了）仍有一段固定文本，要求重核任何依赖的状态。两条互不借用。」
- 验收条改为「成功路径的注记只有摘要正文本身，不含任何固定前缀文本。」

### 待设计的落点（四处消费面）

| # | 位置 | 要做的 |
|---|---|---|
| 1 | `thincoder-core/context-echo.mjs` | 删 `COMPACTION_PREFIX` 常量与它的文档注 |
| 2 | `thincoder-core/context.mjs` | 删第 17 行 import；拼接点改为 `summary.content` |
| 3 | `thincoder-core/token-window.mjs` | 删第 27 行 import；`NOTE_ESTIMATE` 少算前缀那一项 |
| 4 | `thincoder-core/prompts/persona-engineering.md` | 第 66 行删掉按字符串触发的半句，只保留「通过 `context` 工具自己发起压缩时，不回读自己的历史」这层实质 |
| 5 | `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | 第 34 行「When context is compacted mid-session」同步改成不声明事件的说法 |

**两处集成分支必须同时改**，否则判据会变成永远为真的假绿：

| 位置 | 现状 | 风险 |
|---|---|---|
| `test/integration/compaction-work-state-block.test.mjs` | `startsWith(COMPACTION_PREFIX.trimEnd())` | 常量删空后 `startsWith("")` 恒真 |
| `test/integration/turn-history-projection.test.mjs` | 同上（两处） | 同上 |

### 边界（不做）

- **不动降级路径**：`thincoder-core/context.mjs` 的 `FALLBACK_NOTE` 逐字保留——那条对应「摘要没写出来、内容真丢了」，要求重核是对的。
- **不动机制**：`applyCompression` ∥ `reinjectAfterCompaction` ∥ `compaction-work-state.mjs` 的切分与回注逻辑不碰，本批只改「注记里有没有前缀」这一件事。
- **不给成功路径换一段新前缀**：用户已定「只需要内容」。任何替换文本都是把同一个毛病换个说法。
- **不碰评审靶面那批**（`2026-11-18-review-scope-bound.md`）：两个工作对象不同面。

### 勘察记录

库内 = 已查：`COMPACTION_PREFIX|NOTE_ESTIMATE` → 命中四处消费面。

- `thincoder-core/context-echo.mjs`：常量本体与文档注
- `thincoder-core/context.mjs`：import 与 `applyCompression` 拼接点
- `thincoder-core/token-window.mjs`：import 与 `NOTE_ESTIMATE` 算式
- `test/integration/compaction-work-state-block.test.mjs` 与 `test/integration/turn-history-projection.test.mjs`：两档夹具

另查 `automatically compacted|Treat it as notes` → 命中两处提示词：`thincoder-core/prompts/persona-engineering.md` 与 `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`。

库外 = B 类。

改动面 = `context-echo.mjs` · `context.mjs` · `token-window.mjs` · 两处提示词 · `docs/core/design/CONTEXT-COMPACTION.md` · 两档集成分支。

外部断言 = 零：本批不碰依赖清单、锁文件、上游 API、协议实现，结论也不断言任何外部系统的行为。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

最近先例 = 批 `docs/batches/2026-11-18-compaction-note-spec.md`：上一轮把这段固定文本整段写进设计档 §6.1，形态是「设计档给逐字规范、代码照抄、长度差由 `NOTE_ESTIMATE` 吸收」。本批把同一条形态反过来用：成功路径没有固定文本可规范，规范只剩一句「注记 = 摘要正文」。

勘察证据（本次实读，逐条带原文）：

- `docs/batches/2026-11-18-drop-compaction-prefix.md` §1：已定决定两条、四处消费面、「两处集成必须先改」表、边界四条。
- 需求 `docs/core/requirements/CONTEXT-COMPACTION.md` §4 与 §10 的压缩注记两条：「成功路径只有摘要正文本身，不带任何固定前缀」「成功路径的注记只有摘要正文本身，不含任何固定前缀文本」。需求侧口径已由主 agent 落盘，本席只按它设计。
- `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` 全段（六句拼成一行，尾随 `\n\n`）与档头注「内容 = 压缩注记前缀 `COMPACTION_PREFIX` ∥ 前缀器 `prefixContent`（回声归并用）∥ 回声对归并」。
- `thincoder-core/context.mjs` 的拼装点「applyCompression(agent, split.headEnd, split.tailStart, COMPACTION_PREFIX + summary.content, workState)」；`FALLBACK_NOTE` 全段（含 `Re-verify any state you need with tools before relying on it.`）；头注「注记的固定文本单源 = `context-echo.mjs`」。
- `thincoder-core/token-window.mjs` 的 `export const NOTE_ESTIMATE = SUMMARY_TOKEN_ESTIMATE + estimateTokens([{ role: "user", content: COMPACTION_PREFIX }])`、`tailBudgetTokens` 返回式末两项、`import { COMPACTION_PREFIX } from "./context-echo.mjs"`。
- `thincoder-core/prompts/persona-engineering.md` 的「the moment "[Context was automatically compacted…]" appears (or a compaction you started returns its receipt), leave your own history alone」条与紧邻的「Nothing before the compaction」条。
- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的「When context is compacted mid-session: trust the summary's conclusions — the turns after the compaction point never enter the summary and stay on the line, so your own history needs no re-read against it.」
- `test/integration/compaction-work-state-block.test.mjs` 的 import 与判据「assert.ok(agent._compactCheckpoint?.note?.startsWith(COMPACTION_PREFIX.trimEnd()), "压缩注记照落（压缩确实发生了）")」；`test/integration/turn-history-projection.test.mjs` 的 import 与两处 `startsWith(COMPACTION_PREFIX.trimEnd())`（先在 218 行筛注记、再在 221 行判它不当线首条）；两档夹具的摘要正文各不相同：`compaction-work-state-block.test.mjs` 是 `SUMMARY: 压缩完成。`，`turn-history-projection.test.mjs` 是 `SUMMARY: earlier work compressed.`
- 全仓 `COMPACTION_PREFIX` 命中面 = 核内三档 + 两个集成用例；`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar` 各一条是构建产物，不属源码面、不在改动面。

外部断言 = 零：改动面六档全在仓内，无依赖清单 ∥ lockfile ∥ 上游调用 ∥ 协议实现，本批也不对任何外部系统下断言。§1 缺「库内 = 已查 ∥ 库外 = B 类」两行，按上抛项 1 交主 agent。

## 本批条目（覆盖）

覆盖 = 台账 #2539（core · 归批 · 在途）。一条一个落点：

| # | 条目 | 落点 | 验收 |
|---|---|---|---|
| E1 | 成功路径注记 = 摘要正文本身，`COMPACTION_PREFIX` 整条退场 | `thincoder-core/context-echo.mjs` 常量与档头注 ∥ `thincoder-core/context.mjs` 拼装点与头注 ∥ 设计 §6.1「压缩注记的文本 = 摘要正文本身」 | A1 ∥ A2 |
| E2 | 注记估算只剩摘要正文一项；尾预算算式去掉恒 0 的注记预留项 | `thincoder-core/token-window.mjs` 的 `NOTE_ESTIMATE` ∥ `tailBudgetTokens` ∥ 设计 §4 算式与「减掉的这一项就是注记」段 | A5 |
| E3 | 两处提示词面不再按字符串出现触发，也不声明「会话中途被压缩」这个事件 | `thincoder-core/prompts/persona-engineering.md` 的压缩后第一动作条 ∥ `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的压缩条 ∥ 设计 §6.1「落地两处文本」 | A4 |
| E4 | 两个集成用例的注记判据改绑本次摘要正文，去掉恒真风险 | `test/integration/compaction-work-state-block.test.mjs` ∥ `test/integration/turn-history-projection.test.mjs` | A6 |

本批不改的（§1 边界，一条不碰）：降级路径 `FALLBACK_NOTE` 逐字留；`applyCompression` ∥ `reinjectAfterCompaction` ∥ `compaction-work-state.mjs` 的切分与回注逻辑不动；不给成功路径换一段更短的替换文本；不碰 `2026-11-18-review-scope-bound.md` 那批的靶面。

## 设计档落点

`docs/core/design/CONTEXT-COMPACTION.md` 本次实改六处，一处一个判据：

- §1「注记的位置」末段：`NOTE_ESTIMATE` 只量摘要正文一项（占位项与前缀项都没有读者）。
- §4：尾预算算式去掉注记预留那一项；「注记预留」段改写成「减掉的这一项就是注记」；封顶段的括注改成「`NOTE_ESTIMATE` = 摘要目标额」。
- §6.1：整节改写——「压缩注记的全文」换成「压缩注记的文本 = 摘要正文本身」，整段逐字规范块、三段分工理由、尾句规范一并退场；「成功路径与降级路径的分界」成功支改成「一个字都不加」；「压缩后的第一动作不是重锚」保留；「落地两处文本」两条写明不以字符串出现为触发；末段改成「没有常量要维护、也没有长度差要跟」；「注在哪里」的指针跟着改名。
- §6.1 需求落点两条引文按需求现行措辞重写（原文引的是改写前那句）。
- §6.1 三问：`thincoder-core/context-echo.mjs` 的定位改成「只收回声归并、零 I/O」；`WORK_STATE_MAX_CHARS` 的 `none found:` 括注里 `NOTE_ESTIMATE` 的口径改成「= 摘要目标」。
- §10 验证行：注记与本次摘要正文逐字相同、开头不含任何固定说明文本，降级注记仍引 `FALLBACK_NOTE` 那句。

设计档不新增符号、不新增面，故不落「三问」行。

## 机制设计（引设计档，不重述）

- 成功路径注记的文本 = 设计 §6.1「压缩注记的文本 = 摘要正文本身」；注记住 `_inject` 的 `note` 格与 `_compactCheckpoint.note` 两处，位置归 §1「注记的位置」。
- 成功 ∥ 降级的分界（判据 = 有没有摘要）= 设计 §6.1「成功路径与降级路径的分界」。
- 压缩后第一动作与两处提示词面的规则源 = 设计 §6.1「压缩后的第一动作不是重锚」与「落地两处文本」。
- 注记预留额与尾预算算式 = 设计 §4 的算式块与「减掉的这一项就是注记」段；`NOTE_ESTIMATE` 的取值 = 设计 §6.1 末段。

本批只改「注记里有没有那段固定文本」，不动切分、回注、估算链的结构。

## 受影响文件（机读清单）

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/context-echo.mjs | — | 94 |
| thincoder-core/context.mjs | — | 368 |
| thincoder-core/token-window.mjs | 不拆：本批在这档只做减法（删 1 行 import、去 1 个恒 0 减数），一行不增；分拆面与排期见上抛项 2 | 608 |
| test/integration/compaction-work-state-block.test.mjs | — | 233 |
| test/integration/turn-history-projection.test.mjs | — | 234 |
```

## 受影响文件与测试覆盖

行数 = 该档在批起快照 `68d50a2a` 上的内容行数，量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs`），逐档用 `git show 68d50a2a:<path>` 现量。

| 档 | 批起快照行数 | 档位 / 处置 | 本批改动 |
|---|---|---|---|
| `thincoder-core/context-echo.mjs` | 94 | 两条线都不越，不进入拆分讨论 | 删 `COMPACTION_PREFIX` 与它的文档注；档头注改成只剩回声归并 |
| `thincoder-core/context.mjs` | 368 | 两条线都不越 | 删 import；拼装点改为摘要正文本身；头注那两句跟着改 |
| `thincoder-core/token-window.mjs` | 608 | 越设计时线 500（收口线 800 不越）：本批不分拆，理由见机读清单第二列与上抛项 2 | 删 import；`NOTE_ESTIMATE` 只剩摘要正文一项；`tailBudgetTokens` 去掉恒 0 减数；两处文档注同改 |
| `test/integration/compaction-work-state-block.test.mjs` | 233 | 两条线都不越 | 删 import；注记判据改绑夹具摘要正文 |
| `test/integration/turn-history-projection.test.mjs` | 234 | 两条线都不越 | 删 import；两处前缀判据改绑夹具摘要正文 |
| `thincoder-core/prompts/persona-engineering.md` | —（.md 无行读数） | 纯文档档，不进分拆档位 | 压缩后第一动作条：删掉按字符串触发的半句，留「自己发起压缩时不回读历史」 |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | —（同上） | 纯文档档 | 压缩条：不声明「会话中途被压缩」这个事件，只写一般规则 |
| `docs/core/design/CONTEXT-COMPACTION.md` | —（同上） | 纯文档档 | 上节六处 |

单测档：本批不新写单测文件。改的是「注记里有没有那段文本」，业务可观察结果由两个既有集成用例覆盖；「某句在场 ∥ 不在场」写成单测就是散文断言，措辞一改即红、不证明行为。

两处「变化」不是同一件事，不冲突：业务行为面 = 压缩做什么、模型拿到什么结构——本批一处不改；估算面 = `NOTE_ESTIMATE` 量的是同一格注记的 token 数，注记变短后它随之下移（设计 §4），那是同一把尺量到更短的文本，不是新的行为。

## 验收对照

每条一个判法，读者照判法读就能判；判据里的数都来自本轮命令输出，不抄。

| # | 判据（读者可判） | 判法 |
|---|---|---|
| A1 | 成功路径的注记只有摘要正文本身，不含任何固定前缀文本（需求 §10） | 读 `thincoder-core/context.mjs` 的压缩调用点：`applyCompression` 第三个实参是摘要正文本身；`thincoder-core/` 全树下 `COMPACTION_PREFIX` 零命中（改前 3 档 = `context-echo.mjs` ∥ `context.mjs` ∥ `token-window.mjs`） |
| A2 | 注记的两处落点同值：`agent._inject` 的 `note` 格与 `agent._compactCheckpoint.note` | 集成用例 `CLI 56-2` 断言 `agent._compactCheckpoint.note` 与它自己夹具的摘要正文 `SUMMARY: 压缩完成。` 逐字相等，`CLI 1-6` 同形（它那份是 `SUMMARY: earlier work compressed.`）；同一次跑里回注块断言照旧 |
| A3 | 降级路径照旧要求重核：`FALLBACK_NOTE` 逐字含 `Re-verify any state you need with tools before relying on it.`，且它是 `compressFallback` 传给 `applyCompression` 的第三个实参 | 读该常量与 `compressFallback` 的调用点；成功路径那句不在场（A1 的 grep + A2 对注记全文的相等断言） |
| A4 | 两处提示词面都不再按某段固定文本出现触发，也不声明「会话中途被压缩」这个事件；仍写得清「不做全量重锚、只有不在对话里的那一类要工具读」（需求 §4 压缩注记条后半 + 「压缩后的第一个动作不是重锚」） | `grep -n "automatically compacted" thincoder-core/prompts/` 零命中；`grep -n "When context is compacted mid-session" thincoder-core/prompts/` 零命中；读那两条，能找到「不做全量重锚」与「哪一类要读」两个答案 |
| A5 | 注记估算只剩摘要正文一项（设计 §4 算式） | 读 `token-window.mjs`：`NOTE_ESTIMATE` 的值等于 `SUMMARY_TOKEN_ESTIMATE`；该档不 import `context-echo.mjs`；`tailBudgetTokens` 的返回式里没有第二个恒 0 的减数 |
| A6 | 两个集成用例的注记判据绑本次摘要正文，且不是恒真（需求 §10） | 读两个用例的判据：探针是夹具摘要正文而非任何常量；反面读数 = 用改前的拼装（前缀 + 摘要正文）跑新判据，两例应为红 |

## 集成增量（`test/RTM.md`）

- **改写**：`CLI 1-6 正常：压缩检查点恢复——重开后的请求以摘要注记开头，只装切割点之后的轮记录，压缩不重做`（`test/integration/turn-history-projection.test.mjs`）——判据换面：注记按夹具摘要正文识别，不再按常量前缀；标题的「摘要注记」仍是这个意思，标题不改。
- **改写**：`CLI 56-2 台账库档在盘但读不开 ⇒ 压缩照常完成、块不出现`（`test/integration/compaction-work-state-block.test.mjs`）——注记断言从「以常量前缀开头」换成「与夹具摘要正文逐字相等」。
- **新增**：零条。**删除**：零条。
- 查过而未改：`CLI 1-5 正常：跨轮成形…` 不碰注记；`CLI 56-1`（压两次只留一份）判据是回注块，不绑注记文本；`CLI 57-1 正常：重开后装回的机读线与退出前逐条一致，被摘要的轮不再回来` 用 `openedText.includes(SUMMARY_NOTE)` 判注记在场，前缀有没有都不影响结论。`test/` 全树 `automatically compacted` 与 `Re-verify any state` 零命中 —— 没有别的用例绑旧前缀措辞。

## 关键决策

- **成功路径一个字都不加**（需求已定，不是本席取舍）：理由与代价住设计 §6.1「为什么不留一段固定说明」——注记每轮都在请求里，一段固定说明会把一次性事件写成常驻状态。
- **不删 `NOTE_ESTIMATE`，让它等于 `SUMMARY_TOKEN_ESTIMATE`**：设计 §6.1 末段给理由；`post` 与 `fixedFloor` 仍按「注记预留额」取数，两个名字说的是两件事（摘要写多长 · 注记在请求面上占多少），当前取值重合。
- **尾预算去掉恒 0 的注记预留项**：算术等价；留着就是一个数字上永远为 0、读起来像注记还另有预留的减数。
- **集成判据绑夹具摘要正文，不绑任何常量**：常量删掉后 `startsWith("")` 恒真，判据会变成永远为真的假绿（§1 已点名这处风险）；判据必须能在改前的行为上为红。
- **提示词面改「一般规则」，不换一段新的触发文本**：任何替换文本都是把同一个毛病换个说法（§1 边界第三条），且模型不需要知道「刚发生过压缩」（§1 已定决定第二条）。

## 备选与被否

- **保留一段更短的固定前缀（如 `[compacted]`）**：否——用户已定「只需要内容」；持久理由住设计 §6.1（任何替换文本都是同一毛病换说法）。
- **两个集成用例改成断言「注记不以 `[Context` 开头」**：否——那是一条否定断言，任何新前缀都能过；要判的是「注记 = 摘要正文」，判据得正面绑摘要正文。
- **把 `NOTE_ESTIMATE` 整个删掉、各面改用 `SUMMARY_TOKEN_ESTIMATE`**：未采纳——§1 已定「`NOTE_ESTIMATE` 少算前缀那一项」，且两者语义不同（见关键决策第二条）。

## 上抛项

- 【上抛·知会】§1 缺「库内 = 已查：…」与「库外 = B 类：…」两行（基本流程要求在批起前写进 §1）。本席的设计侧读法写在上文「勘察证据」与「外部断言 = 零」，按 B 类继续；§1 那两行请主 agent 补。
- 【上抛·待裁】`thincoder-core/token-window.mjs` 批起内容行数 608，越过设计时线 500（`docs/core/standards/CODE-TIER.md` §2.1）。本批只做减法（删 1 行 import、去 1 个恒 0 减数），一行不增，故不分拆；建议登记本批新债一行（条件 = 下次改动该档的批次同笔处置，或独立排期）。分拆候选面：估算族（`estimateTokens` ∥ `estimateText`）· 尾族（`keepTailSize` ∥ `tailBudgetTokens` ∥ `splitHistory` ∥ `collectStaleToolOutputs`）· 读数族（`faceEstimate` ∥ `contextUsage` ∥ `contextReading` ∥ 校准比三项）。
- 【上抛·知会】台账 #2534 的 `resume_when`（「下次改动 `thincoder-core/context.mjs` …同笔修正」）本批触发，但该行已按用户 2026-11-18 16:20 裁定「过度工程，这个台账废掉」置为 `已废弃`，不复活、不处置；代码注释「消费者表」与设计档那张「消费点表」的叫法仍不一致，若后续要统一，随改动那两档的批次顺手改。
- 【上抛·知会】`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar` 里各有一份旧的 `COMPACTION_PREFIX` 打包副本，属构建产物，本批不动、不重打包。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §1.1「写入面」 "本设计替换它：名字改 `_pendingInject`" / "端侧五处写者同改，它们今天都在裸字符串 push" vs `thincoder-core/agent.mjs` "`_inject: [], _pendingInject: [], _retained: [],`" |
    | 2 | 🟡 | New | §1.2 "`agent._retained` · `none found:`" and "`RETAIN_CAP_TOKENS` = 262144 · `none found:`" vs §2.2 "同住 `thincoder-core/window-policy.mjs`" and `export const RETAIN_CAP_TOKENS = 262144` |
    | 3 | 🟡 | New | §6.1「需求落点」 verbatim requirement quotes vs §2.1 "本节是它的设计落地，不重述需求原文" |
    | 4 | 🟡 | New | "### 1.1 轮次的跨轮成形" → sixteen unnumbered `###` → "### 1.2 工具段的预算与折叠提示"; `thincoder-core/agent.mjs` "CONTEXT-COMPACTION §1.1「注入的三段：按存活期分」" |
    | 5 | 🔵 | New | §1.1「agent.mjs 的绝对下标」 row `_planReminderAtLen` "换位置 `{ turn, msg }`" vs the same table's "它不是条数，就不能叫「长度」" |
    | 6 | 🔵 | New | "### 结构：留 ∥ 合 ∥ 删 ∥ 换" — "本节留判据与它读得出的三条结论" |
    | 7 | 🔵 | New | Review-object declaration carries the two documents only; no batch record §2 in scope |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

用户于 2026-11-18 在评审 #5（pass，token 已签发）之后指令：

> 开工啊！

该指令即批准：设计经评审通过，用户批准进入实施。

批准范围 = §2 条目 E1–E4。清单外一档（夹具 `test/integration/fixtures/anthropic-endpoint.mjs` 新增 `SUMMARY_TEXT`）由实施席按必要报备，见 §5「清单外一档」；值未变，另两个消费档零改。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要

成功路径的压缩注记 = 摘要正文本身（设计 §6.1「压缩注记的文本 = 摘要正文本身」），`COMPACTION_PREFIX` 整条退场。四个条目全部落地，无降级实现。

| 条目 | 落点 | 落了什么 |
|---|---|---|
| E1 | `thincoder-core/context-echo.mjs` ∥ `thincoder-core/context.mjs` | 删常量与其文档注；档头注改成只剩回声归并一族。`context.mjs` 删 import，拼装点改为 `applyCompression(agent, split.headEnd, split.tailStart, summary.content, workState)`，头注两句同改 |
| E2 | `thincoder-core/token-window.mjs` | 删 import；`NOTE_ESTIMATE = SUMMARY_TOKEN_ESTIMATE`；`tailBudgetTokens` 返回式改成设计 §4 的 `− fixedOverhead − SUMMARY_TOKEN_ESTIMATE`（去掉恒 0 减数）；算式注释块与 `assertTailArgs` 报错文案同改 |
| E3 | `thincoder-core/prompts/persona-engineering.md` ∥ `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | 前者删掉「以 `[Context was automatically compacted…]` 出现为信号」半句，留「自己发起压缩、拿到回执时不回读历史」；后者把「When context is compacted mid-session」改成不带事件的一般规则 |
| E4 | `test/integration/compaction-work-state-block.test.mjs` ∥ `test/integration/turn-history-projection.test.mjs` | 前者删 import、摘要正文提为 `SUMMARY_BODY`、断言改为与它逐字相等并补一条「注记格与检查点同值」；后者删 import、判据改为与夹具摘要正文 `SUMMARY_TEXT` 逐字相等 |

**清单外一档（必要，报备）**：`test/integration/fixtures/anthropic-endpoint.mjs` 新增 `export const SUMMARY_TEXT = "SUMMARY: earlier work compressed."`，摘要应答改引用它。理由：A6 要求判据「等于夹具所回的那一句」，同一句串写两份会漂。值未变，另两个消费档零改。

### 验证读数（本轮命令 + 结果）

- `node --test test/integration/compaction-work-state-block.test.mjs` → `tests 2 / pass 2 / fail 0`
- `node --test test/integration/turn-history-projection.test.mjs` → `tests 2 / pass 2 / fail 0`
- 关联面（注记文本变了，压缩链路的邻居全跑）：`context-overflow-guard.test.mjs` → `pass 10 / fail 0`；`session-machine-line-restore.test.mjs` → `pass 3 / fail 0`；`context-window-derivation.test.mjs` → `pass 1 / fail 0`
- **反面读数（A6 要求「改前拼装下两例应为红」）**：把拼装点临时改回「前缀 + 摘要正文」，同一批判据 → CLI 56-2 `AssertionError: 压缩注记 = 本次摘要正文本身（压缩确实发生了）`，actual = `'[Context was automatically compacted. Below is a summary of earlier work.]\n\nSUMMARY: 压缩完成。'`；CLI 1-6 `AssertionError: 重开后首请求应带一份摘要注记（= 本次摘要正文逐字），实读 0 份`。两条都红，随后改回、再跑全绿。
- 静态面：`thincoder-core/` 与 `test/` 全树 `COMPACTION_PREFIX` 零命中；`thincoder-core/prompts/` 下 `automatically compacted` ∥ `When context is compacted mid-session` 零命中。`thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar` 各存一份旧打包副本，属构建产物，按 §1 边界不动。
- 单测档：本批不新写（§2 已定），改动面由上面两例覆盖。

### 决策披露

| # | 事项 | 做法与理由 |
|---|---|---|
| 1 | 尾预算减数取哪个符号 | 初版写成 `− NOTE_ESTIMATE`，与设计 §4 算式块的名字不一致（`− SUMMARY_TOKEN_ESTIMATE`）。设计是规范面，已改成设计那个名字；两者当前同值，行为零变 |
| 2 | CLI 56-2 多一条断言 | 设计 §10 要求「`_inject` 的 `note` 格与 `_compactCheckpoint.note` 两处同值」，原判据只判后者；补一条同值断言，不是新增业务断言 |
| 3 | 清单外改夹具档 | 见上「清单外一档」 |
| 4 | 提示词邻条「Nothing before the compaction」未动 | 它仍写「the summary's arrival is the first moment the trigger exists」，与 §1 已定决定第二条有张力；设计 §6.1「落地两处文本」只规范它上一条，改这条属于产出新的提示词内容，不在本席授权内 ⇒ 交上抛项 1 |

### 审计与评审轮次

- **内部偏差审计（explore · 1 轮）**：`AUDIT: findings 1`。唯一一条 = 尾预算减数符号与设计 §4 算式不一致（决策披露 1），当轮修正并重跑；清单外 1 档（夹具）判为必要。
- **内部代码评审（advisor · type=code · 1 轮）**：`VERDICT: pass`，🔴 0 · 🟡 1 · 🔵 3。
  - 🔵3（`fixedOverhead` 的注释与报错文案仍写「system + tools」，而三个调用点传 `fixed − note`）**当轮修掉**，两处文案改成 `fixed − note`，改后重跑 `context-overflow-guard` 仍 `pass 10 / fail 0`。
  - 🟡1（提示词邻条仍以「摘要到达」为触发）**不改字、上抛**（决策披露 4）。
  - 🔵2（夹具 `lastQuestion` 会把注记当成「最后一句真实发问」）**不改**：仓内没有断言把回显绑到用户原问（`openedText.includes("Answer to")` 只判前缀在场），改这个过滤器会牵动另两个消费档，收益为零。
  - 🔵4（`discardedTurns` 取「累计」还是「本次范围」）**交设计席钉口径**：设计 §5.1 两种读法都成立，不在本席笔域。
- **纠正轮次**：2 轮（审计 1 条 + 评审 🔵3 一条），均已落地并重跑。
- **终态**：`clean`。

### 落地核对

**落地核对：无**

## §6 验证与收口（父代理）

### 交付门

`doc_check(mode:"gate", docs=[design/CONTEXT-COMPACTION.md, requirements/CONTEXT-COMPACTION.md])` → `DOC-CHECK GATE: PASS`。

**单测档**：本批不新写（§2 已定，机读清单只列代码档且为空）。`docs/batches/2026-11-18-drop-compaction-prefix.test.mjs` 不存在，无删除项。

### 集成面读数（引自 §5，本轮未重跑）

- `compaction-work-state-block.test.mjs` → `tests 2 / pass 2 / fail 0`
- `turn-history-projection.test.mjs` → `tests 2 / pass 2 / fail 0`
- 邻面：`context-overflow-guard` `pass 10 / fail 0` · `session-machine-line-restore` `pass 3 / fail 0` · `context-window-derivation` `pass 1 / fail 0`

**反面读数**：拼装点临时改回前缀形，CLI 56-2 与 CLI 1-6 实测为红，actual 逐字含 `[Context was automatically compacted. Below is a summary of earlier work.]`；改回后全绿。这是判据能失败的证据——不是只在一侧读过。

### 落地核对

§5 记为「落地核对：无」——没有设计档的句子因此次落地而不成立。

### 本批新债 2 条 + #2543 #2544

- **#2543** `persona-engineering.md` 的「Nothing before the compaction」仍写 `the summary's arrival is the first moment the trigger exists`，把「摘要到达」当触发时刻。注记每轮都在请求里，这半句是同一毛病的残余；本批两条 grep 判据不覆盖它。归批 = 下一小批。
- **#2544** `CONTEXT-COMPACTION` 设计档 §5.1 的 `discardedTurns` 口径两读未钉（范围 ∥ 累计），代码取累计。不是本批引入，本批未改。归批 = 交设计席钉口径时。

### 台账结算

#2539 在途 → 待核销 → 已核销。

### 用户可见结果

压缩注记不再带那段固定前缀，模型不会再把它当成「刚压缩过」的信号。用户最初的要求——「只需要内容，不需要画蛇添足」——在代码面已成立。
