# 2026-11-18 · compaction-note-position
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 来源 = 用户 2026-11-18 判「核心问题只有一个：放错了位置！这个应该放在会话历史流的头部」，令「改吧。开工。」——压缩注记移出 A 段尾部，装配到会话历史流头部。
> 台账 = #2551（core · 归批）。前情 = docs/batches/2026-11-18-drop-compaction-prefix.md §1（已收口 2026-11-18）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 3c7d9446bc57645fb593797615ff331658650422
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **来源**：会话中反复出现「交接摘要已落后四轮」，用户判为装配位置错误。

**库内 = 已查**：「压缩注记 / compaction note / note 格装配次序」→ 命中三个同日已收口批档：`docs/batches/2026-11-18-compaction-note-spec.md`、`docs/batches/2026-11-18-drop-compaction-prefix.md`、`docs/batches/2026-11-18-remove-summarize-prompt.md`。

三个批档都在**注记文本**面上，无一裁定装配位置。设计档 `docs/core/design/CONTEXT-COMPACTION.md` §1.1「装配线」把次序定为 A 段在对话之后。

**库外 = B 类**：改动面 = `thincoder-core/context-push.mjs`、`thincoder-core/context.mjs`、`thincoder-core/session-lifecycle.mjs` 三档注记注释，加 `docs/core/design/CONTEXT-COMPACTION.md`；外部断言 = 零。

首条非 system 消息为 `role:"user"` 本就是无压缩会话的常态形状，本批不新增任何关于 provider 的断言。

**覆盖账** = #2551

## 问题与根因（本轮实读回源）

压缩把机读线切成三段：头段恒空（`KEEP_HEAD = 0`），中段送摘要后整段移出外层，尾段原文保留。摘要正文不落机读线、也不替换中段——它写进 `agent._inject` 的 `note` 格。

`assembleRequestMessages` 的装配次序是 `system` → C 段（`_retained`）→ 对话（`flattenHistory`）→ A 段（`_inject`）→ B 段（`_pendingInject`）。`note` 是 A 段第一格，因此整条注记排在整段对话之后。

三件事叠成同一个事故：注记代表的是对话最早那一段，装配位置却在最末；它以 `role:"user"` 出现；正文由 `SUMMARIZE_PROMPT` 写成第一人称现在时的待办（含 `next steps` 与 `unverified` 清单）。

模型每轮把它读成最新的用户指令，逐轮核对，再把过期状态报成「落后 N 轮」。

**已定决定**：注记移出 A 段尾部，装配到会话历史流头部——`system` → C 段 → 注记 → 对话 → A 段其余格 → B 段 · 用户原话：「核心问题只有一个：放错了位置！这个应该放在会话历史流的头部。」 · 时间：2026-11-18 21:45

**已定决定**：本批只挪位置，一个字都不加——不恢复框定、不拼接任何固定前缀、不改摘要正文口吻 · 用户原话：「我很怕你瞎加固定前缀！」 · 时间：2026-11-18 21:54

**已定决定**：`note` 仍住 `_inject` 的 `note` 格，只在装配时特判位置；计量链（`faceEstimate` / `fixedFloor` / `tailBudgetTokens` / `NOTE_ESTIMATE`）一行不动 · 用户原话：「改吧。开工。」 · 时间：2026-11-18 21:52

## 范围与边界

**改动面**：`assembleRequestMessages` 把 `_inject` 的输出拆两段——`compaction-summary` 格在 `flattenHistory` 之前出，其余格照旧在对话之后。

`INJECT_SLOTS` 与 `setInject` 上「次序即装配次序」的口径改写为「`compaction-summary` 是唯一例外，装配在对话之前」。

**本批不做**：不改 `SUMMARIZE_PROMPT`；不恢复任何框定文本；不改 `_compactCheckpoint` 的载体与重启播种逻辑；不改计量链；不动 `agent.history` 的结构（压缩摘要仍不落机读线）。

**为什么不动 `agent.history`**：机读线按轮嵌套，轮元素下标与轮账一一对应；往头部插一轮会让所有轮下标偏移，保留窗起点与覆盖轮数一并错位。

模型看到的「历史流」由装配函数构造，在那里放才是精确的改动点。

**设计席须在档内交代的连带影响**：注记成为 `system` 之后的第一条消息、且是 `role:"user"`，原先「压缩后首个非 system 消息可能是 assistant」这条缺陷随之消失。

设计档 §1.1「注记的位置」一节的前提作废，须重写。

**未验证**：位置修好后模型是否不再逐轮对盘——行为面，机器验不了，靠长会话观察，不写进验收线。

## 修补轮（2026-11-18 22:00）

**三条缺陷，同一类**：状态档里混进流程语言与已不存在的历史状态。全部落在 `docs/core/design/CONTEXT-COMPACTION.md` §1「注记的位置」的相邻 `user` 说明段与它末尾那条。锚点用原文逐字，不用行号。

**① 锚：「这一形态不是本批造出来的：改动之前注记排在对话之后」**

缺陷两重：`本批` 是流程词（批档可整本删除，删后此句悬空）；`改动之前…排在对话之后` 是一个已经不存在的状态，检索捞出来会被读成现行规则。

改法：结论保留，框架换成恒定事实——注记以 `role:"user"` 注入，对话两端都可能以用户输入起收，所以注记落在对话之前或之后都会挨着一条用户输入，相邻与次序方向无关。`本批`、`改动之前` 两个词删净。

**② 锚：「两个已实现相邻合并的发送面照旧接手，本批不为它加东西：」**

缺陷：`本批` 是流程词。

改法：只陈述事实——相邻 `user` 由哪两条路径合并（`thincoder-core/provider/anthropic.mjs` 的 R10、`thincoder-core/provider/google.mjs` 的合并分支），范围声明删掉。

**③ 锚：「**位置就是全部改动**：注记正文一个字都不加——」**

缺陷：`改动` 是流程口吻。

改法：写成状态句——注记只有摘要正文本身，不拼任何固定前缀、不恢复框定文本，摘要正文的口吻也不改。

**本修补轮不做**：不改装配次序；不动 §6.1 归因；不碰需求档（主 agent 本轮已修完）；不加任何固定前缀文本；不碰代码与注释。

**为什么不做**：次序与归因本轮已验过正确，再动会引入未评审的差异；加文本直接撞 §1 已定决定第二条；代码注释归实施轮同批改，提前动手会让设计档先于代码跑偏。

**留观察的一条（不属缺陷）**：设计档沿用「摘要正文自带的标题已经说明它是什么」这个断言，其真假取决于模型实际怎么写摘要，代码侧验不了，属接受下来的代价。位置修好之后模型是否仍逐轮对盘，同属只能长会话观察的行为面，不写进验收线。

## 改名轮（2026-11-18 22:06）

**已定决定**：本物件定名「压缩摘要」，代码标识符 `compactionSummary`；候选 A · 用户原话：「讲真，把这个东西称为“注记”我是不认可的，应该换一个更加贴切的名字，否则很容易误会他的用途。」· 时间：2026-11-18 22:05

**为什么叫这个**：「注记」把一件替代品说成了旁批——它不是旁注，它是被摘要覆盖的那段最早历史**唯一剩下的形态**。压缩摘要同时回答来路（压缩产生）与性质（摘要）。

**命名对照**：

| 现名 | 新名 |
|---|---|
| 中文「注记」／「压缩注记」 | 压缩摘要 |
| `INJECT_SLOTS` 格名 `"note"` | `"compaction-summary"` |
| `_compactCheckpoint.note` | `_compactCheckpoint.compactionSummary` |
| `FALLBACK_NOTE` | `FALLBACK_COMPACTION_SUMMARY` |
| `NOTE_ESTIMATE` | `COMPACTION_SUMMARY_TOKEN_ESTIMATE` |
| `faceEstimate()` ∥ `contextUsage()` 的 `note` 项 | `compactionSummary` |
| server `compacted.note` | `compacted.compactionSummary` |

**落盘键一并改名，带旧键兼容读一次**。依据两条：`normalizeCheckpoint` 只认 `value.note`、无回退，直接改名会让所有已压缩会话重开时读成 `null`（静默丢压缩摘要）；本仓已有同款先例——VSC 装回路径写 `slot?.pendingInject ?? slot?.pendingReminders`，注释「旧键 `pendingReminders` 认一次」。写侧只写新键。

**落盘处置的具体形**：`normalizeCheckpoint` 读 `value.compactionSummary ?? value.note`，返回 `{ compactionSummary, turnsCovered }`；写槽只产生新键；VSC 装回路径同样新旧两认。

**范围（同一物件，漏一处就留两个名字）**：

- `thincoder-core/` 七档：`context-push.mjs`、`context.mjs`、`session-lifecycle.mjs`、`token-window.mjs`、`agent/turn-projection.mjs`、`agent-tools/context.mjs`、`context-degrade.mjs`
- `thincoder-vscode/src/agent/agent-state.mjs`：核外**独立的第二条装回路径**，直接读 `slot.compactCheckpoint.note`，漏改则 VSC 端静默丢压缩摘要
- `thincoder-server/src/agent/chat-compact.mjs`、`chat.mjs`：同一物件在 server 面落点（`compactTurnHistory` 走核压缩，`skip()` 返回 `note: null` 即此物件）
- `thincoder-cli/scripts/verify-compress.mjs`：局部变量名
- 集成用例 `test/integration/compaction-work-state-block.test.mjs`
- 文档三份：设计档 `CONTEXT-COMPACTION.md`、设计档 `SESSION.md`、需求档 `CONTEXT-COMPACTION.md`

**不在范围（同名不同物，一律不碰）**：子代理 `meta.note`、`notify_parent` 的 `kind:"note"`、`admin.models.note`、`batch.mjs` 的 `PROFILE_PROPS`、`bench/**`、browser 的 `pushNote`、编辑工具回执的 `out.note`。误碰这些会改坏无关概念。

**顺带裁一条**：设计档那处「压缩后首个非 system 消息是 `assistant`」这一形态「不再由压缩造出来」——`不再……造出来` 指一个已不存在的形态，按状态句改写。设计席修补轮上抛待裁，现裁定改写。

**本改名轮不做**：不改装配次序（那是位置批已定的，已落设计档）；不碰代码与注释（归实施轮同批做）；不开新批档。

## 复验（2026-11-18 22:13）

**结论一：设计档干净。** `CONTEXT-COMPACTION.md` 与 `SESSION.md` 各留一处 `` `note` ``，两处都是「旧键 `note` 装回时认一次，写只写新键」——有意的兼容读声明，不是漏改。

**结论二：设计席报告的「四档零命中」不成立，四个档全有真实命中。** 下面逐档给出坐标，实施轮以此为准，不以那句零命中为准。

**持久化门（最危险的一档）**：`thincoder-core/agent/turn-projection.mjs` 的 `normalizeCheckpoint` 逐字有 `const note = str(value.note)`、`if (!note) return null`、`return { note, turnsCovered: ... }`。改名必须在这里写成新旧两认——漏了，所有已压缩会话重开时读成 `null`。

**计量消费三处**：`thincoder-core/agent-tools/context.mjs` 逐字 `usage.fixed - usage.note`；`thincoder-core/context-degrade.mjs` 同式，另有英文注释 `the compaction note now rides` 与 `agent._inject`；`thincoder-core/context.mjs` 的 `postCompactionTotal` 与两处 `tailBudgetTokens(... usage.fixed - usage.note ...)`。

**验证脚本**：`thincoder-cli/scripts/verify-compress.mjs` 逐字有 `摘要注记住 A 段` 与 `note` 格、`noteSlot`、失败文案 `FAIL: 未找到摘要注记`。

**其余档已核实的命中面**：

- `thincoder-core/context-push.mjs`：`INJECT_SLOTS` 首格 `"note"`
- `thincoder-core/context.mjs`：`import` 的 `NOTE_ESTIMATE`、`FALLBACK_NOTE`、`applyCompression` 的 `note` 形参、`setInject(agent, "note", note)`、`{ note, turnsCovered }`、`usage.note`
- `thincoder-core/token-window.mjs`：`NOTE_ESTIMATE`、`noteSlot`、`faceEstimate` 的 `note` 项、`fixedFloor` 算式、`contextUsage` 返回的 `note: usage.note`
- `thincoder-core/session-lifecycle.mjs`：`normalizeCheckpoint` 调用点、`_compactCheckpoint?.note`、`setInject(agent, "note", ...)`
- `thincoder-vscode/src/agent/agent-state.mjs`：`slot?.compactCheckpoint?.note` 与 `setInject(agent, "note", checkpointNote)`——核外独立装回路径，已确认存在
- `thincoder-server/src/agent/chat-compact.mjs`：`skip()` 与 `no_note` 分支的 `note` 字段；`thincoder-server/src/agent/chat.mjs` 的 `compacted.note`
- `test/integration/compaction-work-state-block.test.mjs`：两处断言取 `_compactCheckpoint?.note` 与 `INJECT_SLOTS.indexOf("note")`

**不在范围补三条（server 面新发现的同名异物）**：`thincoder-server/src/agent/chat-tools.mjs` 的模型设置映射字段 `note`；`thincoder-server/src/agent/chat.mjs` 的 `capText(text, max, note = "…（截断）")`；`thincoder-server/src/agent/model-test.mjs` 的截断注记。三处都与压缩无关，误改会坏掉模型设置与截断文案。

**已知陈旧句两处（归实施轮，位置批遗留）**：`thincoder-core/context.mjs` 与 `thincoder-core/session-lifecycle.mjs` 的注释仍写「装配时落在对话之后」——新次序下它们已错，§2 已列，代码同批改。

**这条记录为什么值得写**：设计席把零命中解释成「模式不覆盖解构赋值」，也不成立——四档里的命中是 `const note = str(value.note)` 与 `usage.fixed - usage.note`，既不是解构也不是模式盲区，是搜索本身没覆盖成员访问与普通赋值。**假读数若进了任务书，实施轮会跳过持久化门。**

## 第三个旧名（2026-11-18 22:19）

**已定决定**：旧名「摘要注记」同属本物件的过期称谓，一并清扫为「压缩摘要」 · 用户原话：「为什么还叫"摘要注记"？请换成刚确认过的标准名称。」 · 时间：2026-11-18 22:19

**它怎么漏掉的**：本物件在盘上实际有三个旧名——`注记`、`压缩注记`、`摘要注记`。改名轮只扫了设计档与需求档两层，**产品面一层没扫**（`test/**`、`thincoder-cli/scripts/**`），于是三个旧名在产品面原样留着。

**产品面残留清单（本轮实读，逐档列全）**：

- `test/integration/turn-history-projection.test.mjs`：档头业务结果注、用例标题、第二程注释、`noteBlocks` 断言失败文案
- `test/integration/session-machine-line-restore.test.mjs`：档头业务结果注、装配序注释、`includes` 断言失败文案
- `test/rtm/tooling.md` 的 1-6 行：「重开后的请求以摘要注记开头」
- `test/rtm/loop.md` 的 57-1 行：「重开后第一条请求以摘要注记开头」
- `thincoder-cli/scripts/verify-compress.mjs`：注释、`FAIL` 文案、小节标题

**为什么这五档必须一起清**：RTM 与用例是这条业务结果的**判据面**。判据面留着旧名，实施轮会把上一轮的断言当成现行标准，而本批正要把它翻过来。

**派单归属**：五档全在产品面（`test/**`、`thincoder-cli/scripts/**`），改在实施轮由 eng-coder 落；§2 的机读清单须列全这五档，漏一档实施轮就看不见。

**不回改的地方**：已收口的批档（`2026-11-14-*`、`2026-11-17-*`、`2026-11-18-drop-compaction-prefix` 等）一律不动，它们是冻结的账。本档自己的引文保留原词，那是证据不是用法。

**范围外线索（不属本批，不动）**：`D:\teamcode\.wt-head-probe` 下亦有同名旧词。`git worktree list` 只列出 `D:/teamcode/thincoder` 一个，该目录不是本仓工作树，只是遗留快照，不在本批范围。

## 复验与一处驳回（2026-11-18 22:24）

**一、收正 §1 自己的实读口径**

前文「产品面残留清单（本轮实读，逐档列全）」列了五档，并写「§2 的机读清单须列全这五档」。设计席按同一判据重扫，清单收到 22 项：五档之外另有核内五档、用例侧若干、`test/rtm/loop.md` 的 11-7 与 56-2 两行。

**口径以 §2 的机读清单为准**——那是按实读列全的。前文那五档只是「先看到的几档」，不是全集；「逐档列全」与「须列全这五档」两句据此作废。

**错的形状记一笔**：我按「摘要注记」一个词扫，漏了同族另两个旧名；设计席按「同一物件在产品面的所有出现」这个判据扫，捞得更全。**按词扫与按物件扫，差出来的就是那十七处。**

**二、评审 🔵-5 判成立，设计席的驳回不成立**

设计席驳「代码块已带三元守卫」。三条实读否掉这个理由：

- 设计档代码块逐字：`...(agent._inject[summaryAt] ? [agent._inject[summaryAt]] : [])`，另一行 `...agent._inject.filter((m, i) => m && i !== summaryAt)`
- 同档「A 段每请求重拼」条逐字：「装配每次按格拼一次，`agent._inject` 为空时一条都不拼」
- 真实实现 `context-push.mjs` 的 `assembleRequestMessages` 三层全带守卫，逐字 `for (const m of Array.isArray(agent?._inject) ? agent._inject : [])`

**三元守卫守的是「这一格空不空」，`Array.isArray` 守的是「这个数组在不在」——两件事。** `_inject` 为 `null` ∥ `undefined` 时，代码块的取下标与 `.filter` 当场抛，而正文承诺「一条都不拼」。档内自相矛盾，照抄会把现存守卫拆掉。

**裁定**：设计档代码块改成与真实实现同形（`Array.isArray` 守卫），正文与代码块一致。

**三、两条 Lead 留待用户裁，本节不处置**

- `test/rtm/loop.md` 的 `CLI 11-7` 行估算式仍带 `COMPACTION_PLACEHOLDER`——该常量已不在装配线上，留着会让实施轮去找一条不存在的消息
- `test/integration/context-overflow-guard.test.mjs` 有一句注释自述「本行预期红（设计缺口）」

两条都动判据面，须用户裁；本批不动。

## 两条 Lead 的裁定（2026-11-18 22:26）

**已定决定**：两条 Lead 都不并入本批，本批只做主线（位置 + 改名）· 用户原话：「都不并，先集中精力把主线任务完成再说，这是个严重问题，不能耽误。」· 时间：2026-11-18 22:26

**不并的两条，原样留在这里，不另立台账行**：

- `test/rtm/loop.md` 的 `CLI 11-7` 行估算式仍带 `COMPACTION_PLACEHOLDER`；该常量当日已退场，装配线上不存在这条消息
- `test/integration/context-overflow-guard.test.mjs` 有一句注释自述「本行预期红（设计缺口）」

**为什么不立行**：用户裁定「不并」，且要求先收主线。按范围纪律，不在本批范围内的观察只作线索登记，不进台账。

**本批收口后的去向**：这两条在下一批开工时重新提出。`CLI 11-7` 那行在本批实施轮会被读到（它在机读清单里），实施者若发现常量找不到，按「设计缺口」上报，不得自行补一条消息。

## 评审通过后的两条 🟡 处置（2026-11-18 22:31）

**① §2「分档结论」写「三档越设计时线 500」，实为四档。** 它自己的表格第二列已列全（含 `thincoder-server/src/agent/chat.mjs`）。实施轮以表格与机读清单为准，不以结论行为准；结论行措辞由设计席在收口前收正。

**② `thincoder-core/agent/setup.mjs` 确有一处旧名，本轮已实读证实。** 逐字：「量新的非对话面（旧注记的差算到新回合头上）。」

评审报这条时平台标了「file unreadable」——我重读该档，命中真实存在。**它不在 §2 机读清单里，是清单漏项**：同一物件、活面、漏改就是两个名字并存，实施轮按本节补入清扫。

## 撤回 ① indexOf(-1) 守卫（2026-11-18 22:46）

**结论：不加任何守卫，不派单、不改码。**

eng-coder 上抛「`indexOf` 得 `-1` 时装配侧静默」，我一度倾向补一个报错，用户一句否掉：

> **没有就是没有，这是怎么错？新开会话，本来就没有压缩摘要，这也要报错？**

**这个否决对。我错在两件事说混了：**

- **「会话没有压缩摘要」**——`slots[summaryAt]` 为 `undefined`，`if (slots[summaryAt])` 不 push。新会话本就如此，**不报错，也不该报错**。
- **「格名不在闭集」**——`indexOf` 得 `-1`，`slots[-1]` 同样 `undefined`，同样跳过。

我把第一件当成要修的对象讲，才会有「新会话也要报错」这个读法。**用户读到的是我写出来的东西，这个混淆是我的。**

**第二件为什么也不成立（实读）**：`thincoder-core/context-push.mjs` 第 24-26 行逐字

```js
export const INJECT_SLOTS = Object.freeze([
  "compaction-summary", "tasks", "plan", "work-state", "env", "peer", "os", "manifest", "time", "mode", "turn-domain", "editor",
])
```

同一模块的冻结常量，`"compaction-summary"` 是首元素，与 `indexOf("compaction-summary")` 隔两行。改名漏一处，本批单测「格名已改名：首格是 compaction-summary」当场转红。**为一个代码结构上不可能出现的状态加分支，是没人走的路。**

**本条关闭，记入本档备查。**

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


**本批条目（覆盖）**

- #2551（core · 归批）— 两件同一物件上的事：装配位置改到会话历史流头部；物件与全部标识符按用户 2026-11-18 22:05 的裁定定名「压缩摘要 / `compactionSummary`」。覆盖面 = 需求 §4「摘要与双线」的装配位置条与文本条 + 需求 §10「验收」的对应两条。本批无第二条在途行，未覆盖 = 无。

**设计档落点 · 位置**（`docs/core/design/CONTEXT-COMPACTION.md`）

- §1「注入的三段：按存活期分」：A 段一行的装配位置收成「`compaction-summary` 一格在 C 之后、对话之前；其余 11 格在对话之后、B 之前」；12 格引子的「列出顺序即装配顺序」带上唯一例外。
- §1「装配线」：装配代码块与次序理由写成 system → C → 压缩摘要 → 对话 → A 其余 11 格 → B，并留一条「压缩摘要为什么破一次前缀规则」。
- §1「压缩摘要的位置」：两处落点、回声明占位为何不在装配线上、压缩后请求的排序、相邻 `user` 由哪两个面接手、「压缩摘要只有摘要正文本身」、计量链不动、需求落点。
- §6.1「注在哪里」、§6.1 的归因段、§10 的两条验证行，按同一次序收正。

**设计档落点 · 改名**

- §1 那三处（A 段行、12 格次序表、写入方表首行）与 §1「压缩摘要的位置」：格名 `compaction-summary`，并加一句名字回答什么——来路是压缩、性质是摘要。
- §1.2 ∥ §2.3 消费点表 ∥ §2.5 两个返回面与读数块 ∥ §3.1 ∥ §4 ∥ §5 ∥ §5.1 ∥ §6 ∥ §6.1 ∥ §7.3 ∥ §10：同一物件的名字与标识符逐处对正——字段 `compactionSummary`、常量 `COMPACTION_SUMMARY_TOKEN_ESTIMATE`、降级常量 `FALLBACK_COMPACTION_SUMMARY`、`applyCompression` 第三参名、槽键形状 `{ compactionSummary, turnsCovered }`。
- `docs/core/design/SESSION.md` §2：槽键表 `compactCheckpoint` 行的键形，加「旧键 `note` 装回时也认一次，写只写新键」；「压缩摘要同时播进注入段」一句与下一句的「除 `compaction-summary` 外的 A 段各格」。

**最近先例**：装配位置沿用既有的单点 = `assembleRequestMessages` 一处拼、一次成列（设计档 §1「装配线」），本批只改其中一格的出列时点，不新立第二条装配路。

改名沿用同仓既有先例：`thincoder-vscode/src/agent/agent-state.mjs` 的「待发队（B 段）：新键 `pendingInject`；旧键 `pendingReminders` 认一次」——旧键认一次、写只写新键。

装配位置单点不动 = `assembleRequestMessages`（`thincoder-core/context-push.mjs`）：按格名摘 `compaction-summary` 那一格排在 `flattenHistory` 之前，其余 11 格照旧在对话之后。格名由 `INJECT_SLOTS.indexOf("compaction-summary")` 取，不另立「哪几格该提前」的名单——闭集次序表仍是唯一顺序源，例外只有一格；按格名摘也比按位置摘抗得住次序表以后的增删。

`INJECT_SLOTS` 的次序不动（该格仍是第一格）；`setInject` 签名不动（`slot` 必填无默认）；载体不动（仍住 `_inject` 那一格、仍不落 `agent.history`、仍不进槽）；计量链不动——`faceEstimate` 逐格累加 `_inject` 的内容、`COMPACTION_SUMMARY_TOKEN_ESTIMATE` 按预留额计，量的都是「这一格有没有内容、占多少」，与它在请求里排第几条无关（设计档 §2.5 ∥ §4）。

改名 = 同一物件换一次名字，语义零变（用户原话：「讲真，把这个东西称为“注记”我是不认可的，应该换一个更加贴切的名字，否则很容易误会他的用途。」）：

| 现名 | 新名 |
|---|---|
| 中文「注记」／「压缩注记」 | 压缩摘要 |
| `INJECT_SLOTS` 格名 `"note"` | `"compaction-summary"` |
| `_compactCheckpoint.note` | `_compactCheckpoint.compactionSummary` |
| `FALLBACK_NOTE` | `FALLBACK_COMPACTION_SUMMARY` |
| `NOTE_ESTIMATE` | `COMPACTION_SUMMARY_TOKEN_ESTIMATE` |
| `faceEstimate()` ∥ `contextUsage()` 的 `note` 项 | `compactionSummary` |
| server `compacted.note` | `compacted.compactionSummary` |

落盘键带旧键兼容读一次：`normalizeCheckpoint` 读 `value.compactionSummary ?? value.note`，写侧只写新键；两条装回路径（核内 `applySession`、VSC `agent-state.mjs`）同样新旧两认。依据 = `normalizeCheckpoint` 只认 `value.note`、无回退，直接改名会让所有已压缩会话重开时读成 `null`，静默丢掉压缩摘要；同一张槽键表里 `pendingReminders` 已有同款先例。

不在范围（同名不同物，一律不碰）：子代理 `meta.note`、`notify_parent` 的 `kind:"note"`、`admin.models.note`、`batch.mjs` 的 `PROFILE_PROPS`、`bench/**`、browser 的 `pushNote`、编辑工具回执的 `out.note`；设计档里指「省略数注记」「图像自愈注记」「压缩失败注记」「中断注记」的那几处也不是本物件，一个字不改。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/context-push.mjs | — | 242 |
| thincoder-core/context.mjs | — | 367 |
| thincoder-core/context-echo.mjs | — | 79 |
| thincoder-core/context-degrade.mjs | — | 141 |
| thincoder-core/session-lifecycle.mjs | 不拆：本批只改一行播种代码与几处注释（改名 + 一句旧次序），零逻辑改动；拆要把这一档的会话装回面整段搬走，那一搬与本批无关，风险却落在与本批无关的面上 | 509 |
| thincoder-core/token-window.mjs | 不拆：本批只改一个常量的名字、一处取格的变量名与几处文档注，算式一行不动；拆要把读数三面分家，同样落在与本批无关的面上 | 605 |
| thincoder-core/agent/turn-projection.mjs | — | 273 |
| thincoder-core/agent/turn-tool-process.mjs | — | 151 |
| thincoder-core/agent/chat-call.mjs | — | 86 |
| thincoder-core/agent-tools/context.mjs | — | 216 |
| thincoder-core/provider/errors.mjs | — | 210 |
| thincoder-vscode/src/agent/agent-state.mjs | — | 193 |
| thincoder-server/src/agent/chat-compact.mjs | — | 321 |
| thincoder-server/src/agent/chat.mjs | 不拆：本批只改载荷字段名，零逻辑改动；收口线 800 不越，拆是另一件事 | 745 |
| thincoder-cli/scripts/verify-compress.mjs | — | 73 |
| test/integration/compaction-work-state-block.test.mjs | — | 235 |
| test/integration/turn-history-projection.test.mjs | — | 232 |
| test/integration/session-machine-line-restore.test.mjs | — | 320 |
| test/integration/context-overflow-guard.test.mjs | 不拆：本批只改该档一句注释里这个物件的旧名，断言与夹具一行不动；534 行是既有存量，拆它属另一件事，落进本档就会动到与本批无关的判据面 | 534 |
| test/integration/fixtures/anthropic-endpoint.mjs | — | 149 |
| test/rtm/tooling.md | — | — |
| test/rtm/loop.md | — | — |
| docs/core/design/CONTEXT-COMPACTION.md | — | — |
| docs/core/design/SESSION.md | — | — |
| docs/batches/2026-11-18-compaction-note-position.test.mjs | — | 新 |
```

第三列 = 批起快照（批起 sha）上的内容行数，量法 `countContentLines`；快照里没有这一档（本批新建的单测档）写 `新`。

分档结论：三档越设计时线 500——`thincoder-core/session-lifecycle.mjs` 509、`thincoder-core/token-window.mjs` 605、`test/integration/context-overflow-guard.test.mjs` 534，处置都写在第二列。

全部源码都在收口线以下（`thincoder-core/agent-tools/batch-tier-gate.mjs` 的 `FILE_CLOSE_MAX` = 800），最高的一档是 `thincoder-server/src/agent/chat.mjs` 745——本批对它只做改名，收口读数不越线。

四档 `.md` 不出行数读数。单测档是本批新建的改动面判据，收口时随批档一并删，不留常驻文件。

**同一条规则的其余陈述句（实施轮须同批改完）**

同一个物件在盘上有三个旧名——`注记`、`压缩注记`、`摘要注记`。下面逐档列出本批要收的地方，判据 = 指这个物件的句子一处旧名不留（哪几处同名不同物见本节末）：

- `thincoder-core/context-push.mjs`：头注「固定 12 格，写即覆盖；`INJECT_SLOTS` 的次序即装配次序」与 `assembleRequestMessages` 头注「（system → C → 对话 → A → B）」写新次序、新格名；`INJECT_SLOTS` 首格 `"note"` 改 `"compaction-summary"`。
- `thincoder-core/agent/chat-call.mjs`：「请求消息的唯一构造点 = `assembleRequestMessages`（§1.1 装配线）：system → C → 对话 → A → B。」写新次序。
- `thincoder-core/context.mjs`：import 的 `NOTE_ESTIMATE`、`FALLBACK_NOTE` 声明、`applyCompression` 的 `note` 形参、写入行 `setInject(agent, "note", note)`、`{ note, turnsCovered }`、两处 `tailBudgetTokens(... usage.fixed - usage.note ...)` 与 `postCompactionTotal` 的底数，以及注释里这个物件的名字——含「注记的估算（§6.17 可达性门的 `note` 项 ∥ §4 减法链的末项）住 `token-window.mjs` 的 `NOTE_ESTIMATE`——」「注记写 `_compactCheckpoint`、由装配拼进 `_inject` 而不落线」「中段换成注记」「非对话面底数 = `fixed − note`」。
- `thincoder-core/context.mjs` 的旧次序一句：「注记不落机读线（§1.1「注记的位置」）：它住 `_inject` 的 `note` 格，装配时落在对话之后。」——新次序下「落在对话之后」已错。
- `thincoder-core/session-lifecycle.mjs`：`if (agent._compactCheckpoint?.note) setInject(agent, "note", ...)` 与装回读法（新旧两认）；注释「注记跟压缩成果一起回来（§1.1「注记的位置」：写 `_compactCheckpoint.note` 的同时写进 `_inject.note`）」、同段「只播检查点而不播种注记」与「落 A 段 `note` 格，装配时落在对话之后，不落槽、不进机读线」——后一句同样是旧次序；切槽清场那段的两处「压缩注记」同改。
- `thincoder-core/token-window.mjs`：`export const NOTE_ESTIMATE`、`const noteSlot = slots[INJECT_SLOTS.indexOf("note")]`、`fixedFloor` 算式里的 `face.note`、`contextUsage` 返回的 `note` 项，以及注释里这个物件的名字（「注记的估算……只剩摘要正文这一项」「`fixedOverhead` = 非对话面五项扣掉注记格」「减掉的这一项就是注记」「`note` 是 `inject` 里注记那一格」「注记落 `_inject.note`」「注记按预留额计、不跟量到的 `note` 走」）。
- `thincoder-core/agent/turn-projection.mjs`：`normalizeCheckpoint` 的 `const note = str(value.note)`、`if (!note) return null`、`return { note, turnsCovered }`——持久化门，写成新旧两认（`value.compactionSummary ?? value.note`），写侧只写新键。
- `thincoder-core/agent-tools/context.mjs`：`usage.fixed - usage.note`（stats 的 prunable 读数）。
- `thincoder-core/context-echo.mjs`：「压缩注记不带任何固定文本（设计档 §6.1「压缩注记的文本 = 摘要正文本身」）」——名字与它引的设计档节题一起改（该节现在叫「压缩摘要的文本 = 摘要正文本身」）。
- `thincoder-core/context-degrade.mjs`：英文注释 `the compaction note now rides`、算式 `usage.fixed - usage.note`、`agent._inject`。
- `thincoder-core/agent/turn-tool-process.mjs`：「角色取 `user` 是记录面沿用既有形状（与压缩注记同形）」。
- `thincoder-core/provider/errors.mjs`：「注记按预留额计，压后 `total` 仍等于 `fixedFloor` ⇒ 压缩无解。」
- `thincoder-vscode/src/agent/agent-state.mjs`：`slot?.compactCheckpoint?.note`、`setInject(agent, "note", checkpointNote)`，以及三句注释里的「压缩注记」（`os` 与压缩注记缺位那段、「A 段（当前状态）不跨会话搬」那段、播种那段）。
- `thincoder-server/src/agent/chat-compact.mjs` 与 `chat.mjs`：`skip()` 与 `no_note` 分支的 `note` 字段、`compacted.note` 载荷字段；`chat-compact.mjs` 那句注释「head ＋ 注记〔＋占位 ∥ 并入尾首相邻助手〕＋ tail」。
- `thincoder-cli/scripts/verify-compress.mjs`：注释、`note` 格、`noteSlot`、`FAIL: 未找到摘要注记`、`--- 摘要注记 ---` 小节标题。
- `test/integration/compaction-work-state-block.test.mjs`：`_compactCheckpoint?.note`、`INJECT_SLOTS.indexOf("note")`，注释「注记判据就绑它」与两条断言文案「压缩注记 = 本次摘要正文本身」「注记格与检查点同值（两处都是本次摘要正文）」。
- `test/integration/turn-history-projection.test.mjs`：档头业务结果注「机读线以摘要注记开头」、用例标题「重开后的请求以摘要注记开头，只装切割点之后的轮记录，压缩不重做」、第二程注释、`noteBlocks` 断言文案，以及「它住 A 段 `note` 格，装配时落在对话之后」这句旧次序。
- `test/integration/session-machine-line-restore.test.mjs`：档头业务结果注「重开后第一条请求以摘要注记开头」、装配序注释「注记住 A 段 `note` 格（装配序 `system → C → 对话 → A → B`）」与「§1.1「注记的位置」」、`includes` 断言文案。
- `test/integration/context-overflow-guard.test.mjs`：注释「注记住 `_inject`」。
- `test/integration/fixtures/anthropic-endpoint.mjs`：探针说明「判「注记 = 本次摘要正文」」。
- `test/rtm/tooling.md` 的 `CLI 1-6` 行、`test/rtm/loop.md` 的 `CLI 11-7` ∥ `CLI 56-1` ∥ `CLI 56-2` ∥ `CLI 57-1` 四行——旧名与旧装配序同改。

一笔改完：留下一句旧名，下一个读的人就按旧名理解这一格——同一条规则分处两种说法，比没有注释更贵。

**同名不同物（本批一律不碰）**

- 消息与通道名族：子代理 `meta.note` · `notify_parent` 的 `kind:"note"` · `admin.models.note` · 编辑工具回执的 `out.note` · TUI 的 `meta.note` 终结注记。
- 配置与账户面：`batch.mjs` 的 `PROFILE_PROPS` · `chat-tools.mjs` 的模型设置映射字段 · `chat.mjs` 的 `capText(text, max, note = …)` · `model-test.mjs` 的截断注记。
- 另一族注记：`ssh-transport.mjs` ∥ `ssh-text.mjs` 的帽窗注记 · `run-stages.mjs` ∥ `agent-tools/context.mjs` 的 no-op ∥ 失败 ∥ 固定开销越线诊断回执 · `image-heal.mjs` 的图像自愈注记 · 省略数注记 · 中断注记 · browser 的 `pushNote` · `bench/**`。
- 判据：`注记` 在本仓是十几个物件共用的词，要判的是「指这个物件的那些」，不是「全仓 `注记` 零命中」。

**验收对照（每条对回需求）**

| # | 需求条目（原文） | 判据（读者怎么判） |
|---|---|---|
| 1 | 需求 §4：「压缩摘要的装配位置：会话历史流的头部，`system` 与累积段之后、对话第一条消息之前。」 | 读 `assembleRequestMessages` 的循环体：C 段的循环 → `compaction-summary` 那一格 → `flattenHistory` → 其余 11 格 → B。该格入列的时点在 C 段之后、对话展开之前，即为满足；逐行对照设计档 §1「装配线」的代码块。 |
| 2 | 需求 §10：「压缩摘要的装配位置在累积段之后、对话第一条消息之前；累积段为空时它紧随 `system`。排在对话之后即为不满足。」 | 取压缩过一次之后的任一次请求：`system` 之后是累积段（可能为空），紧接着那一条是 `_inject` 的 `compaction-summary` 格内容，再往后才是对话首条。该格落在对话之后即为不满足。 |
| 3 | 本批代码面的判据（改动面单测档，收口删） | 跑 `node --test docs/batches/2026-11-18-compaction-note-position.test.mjs`：断言产出的请求里该格那条的下标小于对话首条的下标、大于累积段各条的下标，其余 11 格的下标都大于对话首条。实现前跑为红（该格仍排在尾部），实现后为绿。 |
| 4 | 需求 §4 ∥ §10 的「成功路径只有摘要正文本身」条 | 读 `thincoder-core/context.mjs`：成功路径写进该格的内容就是摘要正文；`FALLBACK_COMPACTION_SUMMARY` 那一段只在降级支出现，成功路径的正文里不含 `Re-verify` 句。 |
| 5 | 本批的改名落点（用户 2026-11-18 22:05 裁定） | 读 `thincoder-core/context-push.mjs` 的 `INJECT_SLOTS`：首格是 `"compaction-summary"`；读 `thincoder-core/token-window.mjs` 的两个返回面：字段是 `compactionSummary`、没有 `note`；读 `thincoder-core/session-lifecycle.mjs`：装回读 `compactionSummary ?? note`、写只写新键。`grep`（范围 = 机读清单各档）对 `NOTE_ESTIMATE` ∥ `FALLBACK_NOTE` ∥ `_compactCheckpoint.note` ∥ 格名 `"note"` 零命中。 |
| 6 | 旧名清扫（用户 2026-11-18 22:19 裁定：「为什么还叫"摘要注记"？请换成刚确认过的标准名称。」） | 逐个读机读清单里各档：指这个物件的句子只剩「压缩摘要 / `compactionSummary` / `compaction-summary`」，三个旧名 `注记` ∥ `压缩注记` ∥ `摘要注记` 一处不留。判据不落成「全仓 `注记` 零命中」——`注记` 同时是十几个别的物件的词，清单见下节「同名不同物」。 |

需求 §10 那句曾写作「是请求里第一条非 system 消息」，与需求 §4 的「`system` 与累积段之后」在累积段非空时不能同时成立。用户 2026-11-18 裁定按位置写，需求档已改；本批验收按现行文本判。

**集成 delta（对 `test/RTM.md`）**

- 改写 `CLI 1-6`（`test/rtm/tooling.md` 的 1-6 行 + `test/integration/turn-history-projection.test.mjs`）：期望从「重开后的请求以摘要注记开头」翻成「压缩摘要排在 `system` 与累积段之后、对话首条之前」；用例标题 ∥ 档头业务结果注 ∥ 第二程注释 ∥ 断言同改。这条业务结果正是本批翻的，不改就是让判据面写旧规则。
- 改写 `CLI 57-1`（`test/rtm/loop.md` 的 57-1 行 + `test/integration/session-machine-line-restore.test.mjs`）：同一处位置期望翻过来，其余判据（槽里的线整条在场、被摘要轮不回来、两程上游无 role 类 400）一字不动。
- 改写 `CLI 56-1`（`test/rtm/loop.md` 的 56-1 行 + `test/integration/compaction-work-state-block.test.mjs`）：该行「怎么算通过」里写着装配序 `system → C → 对话 → A → B` 与「即块在对话之后」，写成新序；块仍住 `work-state` 格、仍排在 `compaction-summary` ∥ `tasks` ∥ `plan` 之后。
- 判据不动、只清旧名：`CLI 56-2`（同档 56-2 行「压缩注记照落」→「压缩摘要照落」）与 `CLI 11-7`（同档 11-7 行估算表达式里的那个词）。
- `test/RTM.md` 本批不改：索引层那两行只写故事标题与用例归属——`CLI 56`「压缩后带得回在飞工作状态：压两次只留一份，台账读不到时照常压缩」、`CLI 57`「重启后装回的机读线与退出前逐条一致，摘要过的轮不再重装」——都不写装配序与旧名。
- 不加用例、不删用例：没有新场景，也没有生产问题带来的新用例。

**关键决策**

- 只挪位置、一个字都不加（用户原话：「我很怕你瞎加固定前缀！」）：不恢复框定、不拼前缀、不改摘要正文口吻。位置对了，正文仍是摘要正文本身。
- 按格名摘、不按位置摘：该格在闭集里恰好是第一格，但「恰好第一」不是契约；按格名取，次序表以后增删都不动这行代码。
- 不往 `agent.history` 头部插注入（§1「为什么不动 `agent.history`」）：机读线按轮嵌套、轮下标与轮账一一对应，插入一轮会让保留窗起点与覆盖轮数一并错位。模型看到的「历史流」由装配函数构造，在那里放才是精确的改动点。
- 不为相邻 `user` 新立守护：两条 `user` 相邻在位置改动之前就存在——回合首个请求的最后一条正是刚写进线的用户输入；`thincoder-core/provider/anthropic.mjs` 的 R10 与 `thincoder-core/provider/google.mjs` 的合并分支已各自接手，核内没有一条可复现报告要它。
- 改名不写迁移脚本，只带旧键兼容读一次：迁移要在别人的盘上改档，而兼容读只在一处判空；写侧只写新键，老槽重开时压缩摘要照旧播种。
- 名字选「压缩摘要」：它同时回答来路（压缩产生）与性质（摘要），用户 2026-11-18 22:05 裁定；设计档只落这个名字，不另起同义词。

**已裁项**

- 需求 §10 那句「是请求里第一条非 system 消息」已删，定为「压缩摘要的装配位置在累积段之后、对话第一条消息之前；累积段为空时它紧随 `system`。排在对话之后即为不满足。」（用户 2026-11-18 裁决）。本批实现与验收按此落地。
- 设计档那处「压缩后首个非 system 消息是 `assistant`」的形态句已按状态句改写（用户 2026-11-18 裁定，§1 改名轮「顺带裁一条」）：现在的写法是「压缩后的请求里首条非 system 消息因此是累积段或压缩摘要本身，不会是 `assistant`」。
- 无遗留待裁。

**§1 清单与本轮实读的差（上报主 agent）**

`§1` 的「产品面残留清单（本轮实读，逐档列全）」列五档。本轮按同一判据重扫，机读清单收全（第二列的档数即读数）；差在三处：

- `§1` 未列的两档：`test/integration/context-overflow-guard.test.mjs`（注释「注记住 `_inject`」）、`test/integration/fixtures/anthropic-endpoint.mjs`（探针说明「判「注记 = 本次摘要正文」」）。
- `§1` 列了档、没列行的两处：`test/rtm/loop.md` 的 `CLI 11-7` 与 `CLI 56-2` 两行；`test/integration/compaction-work-state-block.test.mjs` 的两条断言文案。
- 核内另有五档带同一旧名，`§1` 的「五档」把它们漏在派单外：`context-echo.mjs`、`context-degrade.mjs`、`agent/turn-tool-process.mjs`、`provider/errors.mjs`、`agent/chat-call.mjs`。

据此，「逐档列全」与「§2 的机读清单须列全这五档」两句与本轮实读不符，请主 agent 收正 `§1`——那是主 agent 的笔，本席不代改。

**修补轮落点（本轮 · 评审 🔵-5）**

- 裁定「设计档代码块改成与真实实现同形（`Array.isArray` 守卫），正文与代码块一致」已落盘：`docs/core/design/CONTEXT-COMPACTION.md` §1「装配线」的代码块改为三个载体各自判数组在不在、再逐条判格空不空——`const slots = Array.isArray(agent?._inject) ? agent._inject : []`，压缩摘要那一格由 `if (slots[summaryAt]) out.push(slots[summaryAt])` 单摘，其余 11 格 `if (slots[i] && i !== summaryAt)` 在对话之后铺开。
- 依据 `thincoder-core/context-push.mjs`「for (const m of Array.isArray(agent?._inject) ? agent._inject : []) out.push(m)」，同档 `setInject` 的「if (!Array.isArray(agent._inject)) agent._inject = []」。两种守卫管两件事：`Array.isArray` 守这个数组在不在，`if (m)` 守这一格空不空。
- 旧代码块与正文相抵：`_inject` 为 `null` 时 `agent._inject[summaryAt]` 与 `.filter` 当场抛，而设计档 §1「已知边界」的「A 段每请求重拼」条逐字写着「装配每次按格拼一次，`agent._inject` 为空时一条都不拼」。照抄会把 `context-push.mjs` 现存的守卫拆掉。
- 同轮在代码块下补一条「三个载体各自判『在不在』」，把两种守卫的分工写进正文，下一轮不会再把它简化回三元式。
- 本轮不动：装配次序、§6.1 归因段、需求档、任何固定前缀文本、代码与注释。`INJECT_SLOTS` 首格与 `assembleRequestMessages` 此刻仍是旧形（`"note"`、C → 对话 → A → B），代码面归实施轮同批改。

**一条线索（留待主 agent 裁）**：`INJECT_SLOTS.indexOf("compaction-summary")` 取到 `-1` 时（闭集里没有这个格名），代码块静默不摘压缩摘要、11 格全排到对话之后；写侧 `setInject` 对未知格名会抛，装配侧不会。要不要在装配侧同样拒，属新语义，修补轮不自行加。裁定人 = 主 agent，到期 = 本批收口前。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 集成 delta「不改判据、不加用例、不删用例」× `turn-history-projection.test.mjs`「注记不再当机读线首条（它不再是线上消息，而是 A 段一格）」× `test/rtm/tooling.md` 1-6「重开后的请求以摘要注记开头」 |
    | 2 | 🟡 | New | `chat-call.mjs`「system → C → 对话 → A → B」· `turn-history-projection.test.mjs`「装配时落在对话之后」· `session-machine-line-restore.test.mjs`「§1.1「注记的位置」」 |
    | 3 | 🟡 | New | §2「RTM 的 `CLI 56` 那一行不动」× `test/rtm/loop.md` 56-1 行「排在 `note` ∥ `tasks` ∥ `plan` 之后；装配序 `system → C → 对话 → A → B`」 |
    | 4 | 🟡 | New | §2 仅有「前情 = docs/batches/2026-11-18-drop-compaction-prefix.md §1」，无最近先例行的采用点与偏离理由 |
    | 5 | 🔵 | New | 设计 §1「装配线」代码块 `agent._inject[summaryAt]` × §1 已知边界「`agent._inject` 为空时一条都不拼」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「分档结论：三档越设计时线 500」× 表行「\| thincoder-server/src/agent/chat.mjs \| 不拆：本批只改载荷字段名，零逻辑改动；收口线 800 不越，拆是另一件事 \| 745 \|」 |
    | 2 | 🟡 | New | `thincoder-core/agent/setup.mjs`「// 量新的非对话面（旧注记的差算到新回合头上）。」 not in §2's machine list |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 0 · 未标 0

### 轮次 3（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | `chat-compact.mjs` 头注「head ＋ 压缩摘要〔＋占位 ∥ 并入尾首相邻助手〕＋ tail」· 同档 `diffRangeOf` 注释引 `withPlaceholderPrefix`（全仓 `.mjs` 仅此一处出现，符号已不在盘） |
| 2 | 🔵 | New | `chat-compact.mjs` 的 `skip("no_note")` |
| 3 | 🟡 | New | `context-push.mjs`「const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")」× §2「一条线索（留待主 agent 裁）… 到期 = 本批收口前」 |
VERDICT: pass
计数：🔴 0 · 🟡 2 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

### 用户批准（2026-11-18）

**批准原话**：「立即开工实施」。

**批准对象**：设计评审第二轮通过的方案——压缩摘要移出 A 段尾部、装配到会话历史流头部（`system` → 累积段 → 压缩摘要 → 对话 → 其余 11 格 → B）；全仓「注记」族旧名统一为「压缩摘要 / `compactionSummary`」，落盘键带旧键兼容读一次。

**批准前置**：设计评审第二轮通过（🔴 0 · 🟡 2 建议性，未阻塞），token 已签发；两条 🟡 由 §1 裁定处置（① 分档结论行以表格为准、② `setup.mjs` 补入清扫）。

**范围声明**：两条 Lead（`test/rtm/loop.md` 的 `CLI 11-7` 行残留 `COMPACTION_PLACEHOLDER`、`test/integration/context-overflow-guard.test.mjs` 的「本行预期红」注释）经用户明确裁定「都不并，先集中精力把主线任务完成再说」，**不在本批批准范围内**，原文留 §1 备查。

**批准后的追加裁定**：`indexOf(-1)` 静默降级一项，用户以「没有就是没有……这也要报错？」否掉补守卫的提议，本批据此不做该项，理由与实读证据见 §1「撤回 ①」。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施记录（eng-coder · 2026-11-18）

**交付摘要**

- **装配位置**：`thincoder-core/context-push.mjs` 的 `assembleRequestMessages` 改为 `const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")` → C 段 → `if (slots[summaryAt]) out.push(slots[summaryAt])` → `flattenHistory` → `if (slots[i] && i !== summaryAt)` 其余 11 格 → B 段。三种载体各自判数组在不在、再逐格判空不空，与设计档 §1「装配线」代码块逐句同形。`INJECT_SLOTS` 次序、`setInject` 签名、载体（`_inject`）、计量链一律未动。
- **改名**：格名 `"note"` → `"compaction-summary"`；字段 `note` → `compactionSummary`（`faceEstimate` ∥ `contextUsage` ∥ `contextReading` 三个返回面）；常量 `NOTE_ESTIMATE` → `COMPACTION_SUMMARY_TOKEN_ESTIMATE`、`FALLBACK_NOTE` → `FALLBACK_COMPACTION_SUMMARY`；`applyCompression` 第三参；槽键 `_compactCheckpoint.{note→compactionSummary}`；server 载荷 `compacted.note` → `compacted.compactionSummary`。
- **旧键兼容读一次**：`normalizeCheckpoint` 写 `str(value.compactionSummary ?? value.note)`、返回 `{ compactionSummary, turnsCovered }`；核 `session-lifecycle.mjs` 播种与端侧 `thincoder-vscode/src/agent/agent-state.mjs` 播种各自新旧两认；写侧只写新键（`applyCompression` 与端侧均不产旧键）。
- **旧名清扫**：机读清单内指这个物件的句子只剩「压缩摘要 / `compactionSummary` / `compaction-summary`」；旧次序句三处（`context.mjs`、`session-lifecycle.mjs`、`agent/chat-call.mjs`）已按新序收正。同名不同物一族（`meta.note`、`notify_parent kind:"note"`、`batch.mjs PROFILE_PROPS`、ssh 帽窗注记、图像自愈 ∥ 省略数 ∥ 中断注记、`pushNote`、`bench/**`、`admin.models.note`、`capText` 的 `note`）一处未碰。
- **判据面**：`CLI 1-6` 期望翻成「压缩摘要排在 `system` 与累积段之后、对话首条之前」（档头业务结果注 ∥ 用例标题 ∥ 第二程注释 ∥ 断言同改）；`CLI 57-1` 同一翻面；`CLI 56-1` 装配序写成新序、`CLI 56-2` 与 `CLI 11-7` 只清旧名（判据不动）。`test/RTM.md` 未改。

**验证读数（实跑，cwd = 仓根）**

- `node --test docs/batches/2026-11-18-compaction-note-position.test.mjs` → 6/6 pass。反侧读数：同一夹具下按本批之前的装配形（12 格一律在对话之后）算得 `summary=6 > dialogueFirst=3`（判据为假），新装配 `summary=3 < dialogueFirst=4`（判据为真）——判据能红。
- `node --test test/integration/turn-history-projection.test.mjs` → 2/2 pass（CLI 1-5 ∥ 1-6）。
- `node --test test/integration/session-machine-line-restore.test.mjs` → 3/3 pass（CLI 57-1 ∥ 57-2 ∥ 57-3）。
- `node --test test/integration/compaction-work-state-block.test.mjs` → 2/2 pass（CLI 56-1 ∥ 56-2）。
- `node --test test/integration/context-overflow-guard.test.mjs` → 10/10 pass（CLI 11-1 … 11-9；该档只改一句注释）。
- `doc_check(mode:"gate")`，docs = `test/rtm/tooling.md` ∥ `test/rtm/loop.md` → `DOC-CHECK GATE: PASS`。

**决策披露**

| # | 决策 | 依据 |
|---|------|------|
| 1 | 装配按格名摘、不按位置摘，例外只此一格 | §2「关键决策」第 2 条；`INJECT_SLOTS` 仍是唯一顺序源 |
| 2 | `INJECT_SLOTS.indexOf("compaction-summary")` 取到 `-1` 时装配侧静默不摘（未加同款拒） | §2「一条线索（留待主 agent 裁）」明确「属新语义，修补轮不自行加」，裁定人 = 主 agent、到期 = 本批收口前；本席未自行加语义 |
| 3 | server 的 `skip("no_note")` 原因码字符串未改（只改 `note` 字段与载荷字段） | §2 只授权改字段；该串是 `skipped` 的返回值，改它属接口语义变更；仓内核零消费方（`grep` 只命中生产点）；留作线索 |
| 4 | `chat-compact.mjs` 头注「head ＋ 压缩摘要〔＋占位 ∥ 并入尾首相邻助手〕＋ tail」里的「占位」半分未动 | 本轮只按 §2 把 `注记` 改成 `压缩摘要`；`COMPACTION_PLACEHOLDER` 的退场属更早一批的存量，`§1` 已裁「占位相关两条 Lead 都不并」，不在本轮改语义 |
| 5 | `agent/setup.mjs`、`test/rtm/loop.md` 的 `CLI 11-7` 行等旧名一并清扫 | §1「评审 🟡-② 处置」把 `setup.mjs` 判为清单漏项、实施轮按节补入；`CLI 11-7` 只清词不动判据（§2 集成 delta 第 4 条） |

**清单外改动（逐条理由）**

- `thincoder-core/agent/setup.mjs`：不在本 spawn 的声明清单里，但在 §2 机读清单内，且 §1「评审 🟡-② 处置」明令「实施轮按本节补入清扫」。改一句注释：`旧注记的差算到新回合头上` → `旧压缩摘要的差算到新回合头上`。零逻辑改动。
- `test/integration/compaction-work-state-block.test.mjs`：在 §2 机读清单内，本 spawn 的声明清单漏列。改 `_compactCheckpoint?.compactionSummary`、`INJECT_SLOTS.indexOf("compaction-summary")`、一处注释与两条断言文案；断言判据本身未变。

**内部审计与代码评审**

- **内部 explore 散度审计（1 轮）**：结论「有问题 3 条，无 PARTIAL ∥ SILENT-SIMPLIFICATION ∥ DOC-DRIFT ∥ OUT-OF-LIST 的实质偏离」。三条 = `context.mjs` 两处英文注释仍写 `empty note` ∥ `degradation note`（已在本轮按「指这个物件的句子一处旧名不留」改掉，同批 `context-degrade.mjs` 的同族英文名已改），加 `skip("no_note")`（保留，见披露表 #3）。
- **内部 advisor 代码评审（1 轮）**：verdict = pass（🔴 0）。三条非阻塞项：`chat-compact.mjs` 头注的「占位」与 `withPlaceholderPrefix` 已退场（披露表 #4）、`skip("no_note")`（#3）、`indexOf(-1)` 静默降级（#2，等主 agent 裁）。另有一条 `unverified` 观察：server 面自拼请求 `[{system}, ...compacted.history]`，压缩摘要作为标记行落库、回放位置由 `chat-store.mjs` 决定，该档不在本轮范围，无法实读——留给父代理一次实读确认。
- **修正轮次**：1 轮（把两处英文旧名注释改成新名后复跑单测 6/6 绿）。**终态 = clean（按设计档与 §2 判据）；非阻塞项 4 条已如实上抛。**

**落地核对**

**落地核对：无**（本轮不写设计档；`docs/core/design/CONTEXT-COMPACTION.md` ∥ `SESSION.md` 由设计席同批收正，实读其 §1「装配线」∥「压缩摘要的位置」∥ §6.1 ∥ §10 与 §2 槽键表，与本轮代码同形，未产生需登记的设计档失真句。）

**线索（不在本批笔下，留给下一批）**

- server 面回放位置：`chat-store.mjs` 把压缩标记行放回覆盖区间起点还是尾部，未实读（见上文 `unverified` 条）。
- `test/integration/session-machine-line-restore.test.mjs` 的 `node:test` 用例名仍写「重开后装回的机读线与退出前逐条一致」，与 57-1 新期望不冲突，但未随翻面改写——属命名，非判据。

## §6 验证与收口（父代理）

### 验证与收口（父代理 · 2026-11-18）

**验证方式：我自己读、自己跑，不采信子代理自报。** 本批单测与三个集成档全部由我亲手执行。

**逐条实读（源码）**

| 位置 | 实读到的样子 | 判定 |
|---|---|---|
| `thincoder-core/context-push.mjs` 装配块 | `const summaryAt = INJECT_SLOTS.indexOf("compaction-summary")`；`if (slots[summaryAt]) out.push(slots[summaryAt])` 在 `flattenHistory` 之前；其余 `if (slots[i] && i !== summaryAt)` 在对话之后 | 位置裁定落地，与设计档 §1 代码块同形 |
| 同上 | 三层 `Array.isArray` 守卫（`_retained` ∥ `_inject` 走 `slots` ∥ `_pendingInject`） | 与真实实现同形，正文「为空时一条都不拼」成立 |
| `thincoder-core/agent/turn-projection.mjs` 持久化门 | `const compactionSummary = str(value.compactionSummary ?? value.note)`，返回 `{ compactionSummary, turnsCovered }` | 旧键认一次，写侧只写新键 |
| `thincoder-core/context.mjs` 写侧 | `setInject(agent, "compaction-summary", compactionSummary)`；`_compactCheckpoint = { compactionSummary, turnsCovered }` | 一致 |
| `thincoder-vscode/src/agent/agent-state.mjs` | `slot?.compactCheckpoint?.compactionSummary ?? slot?.compactCheckpoint?.note` | 核外第二条装回路径改对——最易漏的一档 |

**测试读数（亲手执行）**

| 命令 | 结果 |
|---|---|
| `node --test docs/batches/2026-11-18-compaction-note-position.test.mjs` | 6/6 pass |
| `node --test test/integration/turn-history-projection.test.mjs` | 2/2 pass（CLI 1-6 判据已翻转为「排在 system 与累积段之后、对话首条之前」） |
| `node --test test/integration/session-machine-line-restore.test.mjs` | 3/3 pass（57-1 ∥ 57-2 ∥ 57-3） |
| `node --test test/integration/context-overflow-guard.test.mjs` | 10/10 pass（11-1 … 11-9） |

**残留扫描**：旧标识符 `NOTE_ESTIMATE|FALLBACK_NOTE|noteSlot|_compactCheckpoint?.note` 全仓 `.mjs/.js` 零命中；`agent/setup.mjs` 旧名已清。中文旧名命中全部属同名异物（`meta.note`、`notify_parent kind:"note"`、截断注记族等），一处未碰。

**服务端面**：§5 留的 `unverified` 由我实读关闭。`chat-store.mjs` 的 `replayEntriesOf` 按 `covers[0]` 区间**前沿**插入标记行，而核心 `KEEP_HEAD = 0` 使被压中段自对话首条起算 ⇒ 标记天然落在历史头部。**server 面不存在同一条位置缺陷，该风险不成立。**

**一条线索的关闭**：`indexOf(-1)` 静默降级——用户裁定不加守卫，我判该裁定正确。「会话没有摘要」本就走 `if (slots[summaryAt])` 跳过，不报错也不该报错；「格名不在闭集」因 `INJECT_SLOTS` 是同模块冻结常量、与 `indexOf` 隔两行、本批单测守着首格名，结构上不可能出现。撤回理由与实读证据见 §1「撤回 ①」。

**文档校验**：`doc_check(mode:"gate")`，docs = 本批四档（批档 + 设计档 ×2 + 需求档）→ `DOC-CHECK GATE: PASS`。

**本批无新债。** 三条保留项判为正确处置（`skip("no_note")` 原因码属接口语义、`chat-compact.mjs` 头注「占位」属更早批次存量、`setup.mjs` 已按裁定清扫）。两条 Lead 按用户裁定「都不并」不并入，原文留 §1 备查。

**结算**：台账 #2551 在途 → 待核销 → 已核销；设计 token `0f67d9df-…` 于链终结后消费。
