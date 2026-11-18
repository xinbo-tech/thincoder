# 2026-11-18 · compaction-note-spec
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 用户 2026-11-18 16:09 令「A」：设计档 §6.1 补全整段压缩注记的规范措辞（含删无主的 `re-verify` 子句），代码照落。
> 台账 = #2537（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 187550933d792451711129471ef06178bdad68e2
- **已定决定**：压缩注记里的「压缩点之后的一切」指保留窗裁掉两轮之前工具过程之后剩下的对话本体——那部分就是这段历史的记录，不必重查 · 用户原话：「我想让你记住的“一切”就是删掉两轮之前的工具过程以后的！」 · 时间：2026-11-18 16:33

### 设计侧待改一处（2026-11-18 16:33）

设计档 §6.1「第二段 · 这份摘要值多少，什么该去工具里读」那条理由段，现在写成「不是『压缩点之后一条不少地都在线上』：后者会随会话变长而变成假话」——这是在反驳用户从没说过的说法，与上面这条裁定相抵。

改成正面陈述：保留窗裁掉两轮之前的工具过程之后，剩下的对话本体就是这段历史的记录；被裁掉的旧工具过程不算记录，要它就是「不在对话里」那一句管的事，再读一次。

**只改这一处**：不重写 §6.1 其余条目；不动规范全文——`Only the earlier part was summarised; nothing after this point was.` 保留，它对；不动需求档（主 agent 的笔）。

- **已定决定**：选 A 案——设计档 §6.1 补全整段压缩注记的规范措辞（含删无主的 `re-verify` 子句），代码照落 · 用户原话：「A」 · 时间：2026-11-18 16:09

**覆盖账 = #2537**

### 现象

用户点名的两个症状：每轮复述「交接笔记仍停在…」；每轮全量核查状态（`git status` + §3 grep + 台账查询）。

### 根因（用户给的模型）

压缩后的上下文 = `[注记：COMPACTION_PREFIX + 摘要]` + `[压缩点之后的轮次，逐字保留]`。`applyCompression` 只切掉中段，尾段原样留下，新轮次继续追加。

所以**压缩以后发生了什么，本来就在上下文里**。摘要覆盖的是被丢掉的那段过去；之后的一切逐字在眼前。让模型再去工具里核一遍，是让它重新取回自己手上已有的东西。

系统把两类东西当成了同一类：**上下文之外的真实世界**（盘上的档、别的会话或子代理的写入）该查；**我自己的历史**已经在了，不该查。

**更具体地说：成功路径借用了降级路径的话。** 降级路径 `FALLBACK_NOTE`（摘要没写出来、内容真丢了）里那句 `Re-verify any state you need with tools before relying on it.` 是对的；`COMPACTION_PREFIX` 是成功路径，摘要写成了，却抄了同一条指令。

### 来龙去脉（三节点）

1. `e70cccea`（#2444，2026-11-15）写入 `COMPACTION_PREFIX`，`re-verify` 子句与尾句同批出现。
2. 批 `2026-11-16-compaction-work-state` 只改尾句，`re-verify` 原样保留。新尾句有设计归属：`CONTEXT-COMPACTION.md` §6.1「尾句的规范措辞如下（逐字即规范）」。
3. `118ce922f`（2026-11-18）是批量安全快照，`git blame` 指向它只是那批工作今天才提交，不是它写的。

### 四处误理解（一并改）

| # | 位置 | 现文 | 错在哪 |
|---|---|---|---|
| 1 | `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` | `but re-verify transient state with tools` | 成功路径借了降级路径的指令：摘要写成了，压缩点之后的轮次逐字在历史里，不该再查 |
| 2 | `thincoder-core/prompts/persona-engineering.md`「After a compaction the first move is re-anchoring」 | `read back … §1 已定决定 lines and the ledger, and check them against the summary` | 拿历史快照去和当下实况核对，永远对不上；压缩点之后的变化本来就在历史里 |
| 3 | `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 压缩条 | `re-read AGENTS.md and design docs — … may have been dropped` | 方向对（档是外部世界，内容确实可能被丢），但没把「我自己的历史」与「上下文之外的档」分开 |
| 4 | `docs/core/design/CONTEXT-COMPACTION.md` §6.1 | 只规范了尾句 | 前缀前三行在设计档里没有任何规范文本；成功路径与降级路径的分界也没写 |

**降级路径不动**：`context.mjs` 的 `FALLBACK_NOTE` 里那句 `Re-verify any state you need with tools before relying on it.` 是真丢了内容，必须留。

### 设计档缺口（既有）

`COMPACTION_PREFIX` 的前三行（含 `Treat it as notes, not proof` 与 `re-verify`）在设计档里都没有规范文本——§6.1 只规范了尾句。这是本批要补的，也是判「代码与设计档是否一致」时读不出结论的原因。

### 库内 = 已查

`grep "re-verify" docs/` → 设计档仅 `CONTEXT-COMPACTION.md` 一处，讲的是已退场占位句；
`grep "re-verify transient" thincoder-core/` → 唯一活面是 `context-echo.mjs` 的 `COMPACTION_PREFIX`；
`git log -S "re-verify transient state"` → 首现 `e70cccea`（#2444）；
`CONTEXT-COMPACTION.md` §6.1 → 仅规范尾句。

### 库外 = B 类

改动面 = `docs/core/design/CONTEXT-COMPACTION.md`、`thincoder-core/context-echo.mjs`、`thincoder-core/prompts/persona-engineering.md`、`thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`，均为仓内档，无外部依赖面；外部断言 = 零。

### 范围

1. `docs/core/design/CONTEXT-COMPACTION.md` §6.1：补整段压缩注记的规范措辞（前缀各行全文 + 每行理由），写明成功路径与降级路径的分界，其中不含 `re-verify` 子句。
2. `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX`：按 §6.1 的新规范落字。
3. `thincoder-core/prompts/persona-engineering.md` 的「After a compaction the first move is re-anchoring」：按新模型重写——压缩点之后在历史里，不做全量重锚。
4. `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 压缩条：按新模型对齐措辞（外部世界 vs 自己的历史）。

### 边界（不动）

- 尾句 `Check the batch record's §1 decided rulings and the ledger's open rows for any missing work state — memory search does not hold it.` 逐字不变：§6.1 与既有验收行都以它为基准。
- `context.mjs` 的 `applyCompression` / `reinjectAfterCompaction`、`compaction-work-state.mjs` 不动。
- 不搬 `COMPACTION_PREFIX` 到别的档：它住 `context-echo.mjs` 是为避开 `token-window.mjs` 与 `context.mjs` 的循环 import，搬家会动两个 import 面，不属本批。

### 上抛项

无待裁项。

### 评审轮次 1 裁定（2026-11-18 16:26）

评审 #8 通过（designId `23bfca12-2891-4ea8-8fb2-37fd63ba0ca0`，0 🔴 · 6 🟡 · 2 🔵 + 1 校验器命中）。用户 16:26 裁「A」：先修，再发轮次 2，通过后实施。**本轮令牌随设计档改动作废，轮次 2 重签。**

上表每条的处置 = 评审的建议，执行者 = 设计席；逐条已裁定接受，不做二次争论。

| # | Action | Detail |
|---|---|---|
| 🟡1 | Dispatched | 需求侧承接已由主 agent 落盘：`requirements/CONTEXT-COMPACTION.md` §4 加两条（成功/降级两条文本的分界 · 压缩后第一动作不是重锚）、§10 加一条验收行。设计席把设计档 §6.1 的「需求落点」对齐到这三条 |
| 🟡2 | Dispatched | 设计档 §6.1 首句自相矛盾——「压缩后模型读到的第一段机制文字」与「装配时落在对话之后」并存。改成不承诺先后次序的写法 |
| 🟡3 | Dispatched | 规范块止于 `…does not hold it.]`，而 `COMPACTION_PREFIX` 实际结尾是 `]\n\n`。二选一：规范块把尾部分隔符写进去，或把 §2 的「字符级相同」改成「文本内容相同、尾部分隔符不算」，并写清选哪个 |
| 🟡4 | Dispatched | `it is still in the conversation` 会过期：`CONTEXT-COMPACTION.md` §1.1「注记的位置」的保留窗每轮删两轮之前的工具过程。改成不承诺「全在」的措辞 |
| 🟡5 | Dispatched | §2 补「最近先例」行 |
| 🟡6 | Dispatched | §2 补「勘察证据」行 |
| 🔵a | Dispatched | 清模板占位行：§1 一条、§2 三条 |
| 🔵b | Dispatched | 档头「来源 = 来源 =」笔误 |
| 🔵c | Dispatched | 三行 `.md` 点明按纯文档豁免档位判定 |
| 校验 | Dispatched | `persona-engineering.md` 的「After a compaction the first move is re-anchoring」一条：其定位引用了行号，改写成节名引用（D19 禁止行号锚） |

**修正轮怎么改**：按上表编号逐条落。回话按编号报——`<编号> → <改了什么> · <档路径> · <逐字原文>`。

**本轮不做**：不动 `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX`（实施席的笔）；不动 `context.mjs` 的 `FALLBACK_NOTE`；不动 `context.mjs` / `compaction-work-state.mjs`；不新增机制、不拆新档、不动需求档（需求侧已由主 agent 落盘）。

### 评审轮次 2 裁定（2026-11-18 16:42）

评审 #11 通过（0 🔴 · 2 🟡 · 4 🔵）。用户 16:42 裁「A」：修掉这两条 🟡，再发轮次 3，通过后实施。

四条 🔵 一并修——`§2` 是本批的任务书，批档到期即删，把 `§2` 的毛病记台账等于记给一份要销毁的档，没人兑现。

| # | Action | Detail |
|---|---|---|
| 🟡1 | Dispatched | 设计档 §6.1「注在哪里」把注记写成落 `agent._inject` 的 `work-state` 格，而本节「压缩注记的全文」与 §1「注记的位置」都写 `note` 格。统一到 `note`；`work-state` 是回注块那一格，两者不是同一件东西 |
| 🟡2 | Dispatched | 规范全文那句「不在对话里」只列两项（盘上的档、别的会话或子代理写入），需求 §4 列三项（多「被裁掉的旧工具过程」），而本节理由段自称写了三项。三处对齐到三项 |
| 🔵a | Dispatched | §2「勘察证据」只有仓内面，外部那一半在 §1「库外 = B 类」。补一行指向 |
| 🔵b | Dispatched | §2「集成增量」第二个用例按文件指代，改成用例标题 `CLI 1-5` / `CLI 1-6` |
| 🔵c | Dispatched | §2「行为面零变化」与设计档 §6.1「长度差自动进 `NOTE_ESTIMATE` 与 §4 尾预算减法链」读起来相抵。写清两者说的是不同的事——一个是业务行为面，一个是估算面 |
| 🔵d | Dispatched | 设计档 §6.1 结尾两段都以「需求落点」开头，只有一段带标题。合成一段或都补标题 |

**修正轮怎么改**：按上表编号逐条落，回话按编号报——`<编号> → <改了什么> · <档路径> · <逐字原文>`。

**本轮不做**：不动规范全文那三句的实质措辞（🟡2 的第三项来源除外）；不动 `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX`、不动 `thincoder-core/context.mjs` 的 `FALLBACK_NOTE`（实施席的笔）；不重写 §6.1 其余条目；不动需求档（主 agent 的笔）。

### 落地核对不合格 → 修正轮（2026-11-18 17:01）

eng-coder #14 交付时自报一处落地核对不合格：设计档 §6.1「压缩后的第一动作不是重锚」的落地条仍按旧标题定位提示词面那一条。

实况：`thincoder-core/prompts/persona-engineering.md` 的小节标题已是「After a compaction the first move is not a full re-anchor」，而设计档该条与批档 §2 的 E3 仍写旧标题。

**判定：改坐标，不改代码。** 标题是对的——它现在正确地说「第一动作不是全量重锚」；过期的是指向它的那几处坐标。

| # | Action | Detail |
|---|---|---|
| 1 | Dispatched | 设计档 §6.1「压缩后的第一动作不是重锚」的落地条：把引用的提示词小节标题改成现名「After a compaction the first move is not a full re-anchor」 |
| 2 | Dispatched | 批档 §2 的 E3 落点同改；E3 的验收列「4」不动 |
| 3 | Dispatched | 批档 §2 的勘察证据里同一处旧标题同改 |

**只改坐标，不改语义**：不动提示词档（它已是对的状态）；不动 §6.1 其余条目；不动 §2 的验收条目与受影响文件清单。

**原样保留的地方**：§1「四处误理解」表、§3 评审原文里出现旧标题的，是当时的记录（那时它确实叫那个名字），不改。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

最近先例 = 批 `docs/batches/2026-11-16-compaction-work-state.md`：上一轮把压缩注记的尾句收进设计档 §6.1「压缩注记的全文」，形态沿用——设计档给逐字规范、常量照落、长度差由 `NOTE_ESTIMATE` 吸收。本批把这条形态扩到整段，并把成功路径与降级路径的分界写进同一节。

勘察证据（本批读过的面）：

- 设计档 §6.1 整节；`thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` 全文与结尾 `\n\n`。
- `thincoder-core/context.mjs` 的 `FALLBACK_NOTE` 全文，与 `COMPACTION_PREFIX + summary.content` 那个拼装点。
- `thincoder-core/prompts/persona-engineering.md` 的「After a compaction the first move is not a full re-anchor」一条，标题与设计档 §6.1「压缩后的第一动作不是重锚」的落地条一致。
- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的压缩条。
- `docs/core/requirements/CONTEXT-COMPACTION.md` 的 §4「摘要与双线」与 §10「验收」。
- `test/integration/compaction-work-state-block.test.mjs` 的前缀判据 `startsWith(COMPACTION_PREFIX.trimEnd())`。
- 仓外面不在这里，在 §1「库外 = B 类」：改动面四个档全在仓内、无外部依赖面、外部断言为零，本批不查外部源。两侧合起来才是本批读过的全貌。

## 本批条目（覆盖）

台账覆盖 = #2537。条目取自 §1「范围」，一条一个落点：

| # | 条目 | 落点 | 验收 |
|---|---|---|---|
| E1 | 补全压缩注记整段的规范措辞（三段逐字 + 逐段理由），写明成功路径与降级路径的分界，并把「不在对话里」那三类在规范块与理由段对齐 | `docs/core/design/CONTEXT-COMPACTION.md` §6.1「压缩注记的全文」∥「成功路径与降级路径的分界」 | 1 ∥ 2 ∥ 3 ∥ 5 |
| E2 | `COMPACTION_PREFIX` 按 §6.1 落字——成功路径不再要求工具重核 | `thincoder-core/context-echo.mjs` 的 `COMPACTION_PREFIX` | 1 ∥ 3 |
| E3 | 压缩后第一动作一条按新模型重写：不做全量重锚 | `thincoder-core/prompts/persona-engineering.md` 的「After a compaction the first move is not a full re-anchor」 | 4 |
| E4 | 压缩条对齐：外部世界要查、自己的历史不用查 | `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` 的压缩条 | 4 |

§1「边界（不动）」本批一条不碰：尾句逐字不变；`applyCompression` ∥ `reinjectAfterCompaction` ∥ `compaction-work-state.mjs` 不动；`COMPACTION_PREFIX` 不搬家。

## 机制设计（引 §6.1，不重述）

- 整段规范措辞、三段分工与逐段理由 = §6.1「压缩注记的全文」。
- 成功路径 ∥ 降级路径的分界（判据 = 有没有摘要；两条文本各住一处、互不借用）= §6.1「成功路径与降级路径的分界」。
- 压缩后第一动作的规则，即两个提示词面文本的共同来源 = §6.1「压缩后的第一动作不是重锚」。
- 长度差自动进 `NOTE_ESTIMATE` 与 §4 尾预算减法链，不手调常量 = §6.1 末段。

本批改文本、不改机制：`COMPACTION_PREFIX` 仍是常量、仍住 `context-echo.mjs`、仍零 I/O。

## 受影响文件（机读清单）

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/context-echo.mjs | — | 90 |
```

## 受影响文件与测试覆盖

| 档 | 批起快照行数 | 档位 / 处置 | 本批改动 |
|---|---|---|---|
| `thincoder-core/context-echo.mjs` | 90 | 两条线都不越，不分拆 | `COMPACTION_PREFIX` 改字 |
| `thincoder-core/prompts/persona-engineering.md` | — | 纯文档档（按文档面判定：不取行读数、不进分拆档位） | 压缩后第一动作一条 |
| `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md` | — | 纯文档档（同上） | 压缩条 |
| `docs/core/design/CONTEXT-COMPACTION.md` | — | 纯文档档（同上） | §6.1 一段 + §10 一条验证行 |

单测档：本批不新写单测文件。唯一的码档是常量文本，业务行为面零变化；「某句在场 ∥ 不在场」的断言是散文断言，措辞一改即红、不证明任何行为。

两处「变化」说的不是同一件事，不冲突：业务行为面 = 压缩做什么、模型拿到什么结构——本批一处不改；估算面 = `NOTE_ESTIMATE` 量这段文本的 token 数，改字后它随文本长度移动（§6.1 末段），那是同一段文本的尺子变长，不是新的行为。

本批的码面读数两条（实施轮跑、§5 记一行）：① 把 §6.1「压缩注记的全文」那块与 `COMPACTION_PREFIX.trimEnd()` 逐字比对，期望文本内容相同（末尾分隔符不计）；② 跑 `test/integration/compaction-work-state-block.test.mjs`，期望注记仍以该常量开头（既有前缀判据不绑内文）。

## 验收对照

| # | 判据（读者可判） | 判法 |
|---|---|---|
| 1 | §6.1 给出整段逐字规范，三段一段一理由 | 把 `COMPACTION_PREFIX.trimEnd()` 与规范块逐字比对，文本内容相同（常量末尾的分隔符不计，§6.1 写明）；每条理由能指出它护的是哪一段 |
| 2 | §6.1「成功路径与降级路径的分界」给出判据与两条文本的落点 | 在 `thincoder-core/context-echo.mjs` ∥ `thincoder-core/context.mjs` 各找到对应常量，且降级那句逐字在 `FALLBACK_NOTE` 里 |
| 3 | 成功路径只对「不在对话里」的那三类要求工具读取——盘上的档、别的会话或子代理的写入、被保留窗裁掉的旧工具过程；降级路径另外要求重核一切状态 | 读两段文本，能指出各自要求查的对象；成功路径的工具句、§6.1「第二段」的理由段、需求 §4「摘要与双线」列的同一组三项，一处不缺 |
| 4 | 两个提示词面各写出「压缩点之后的轮次不进摘要、外部世界要查」这条分界 | 读那两条，能指出分界写没写出来 |
| 5 | 需求 §4「摘要与双线」两条（注记文本分成功与降级 · 压缩后第一动作不是重锚）的共同口径是「压缩点之后的对话本体就是这段历史的记录」：§6.1「第二段」的理由正面写出这一句，并交代被保留窗裁掉的旧工具过程归「不在对话里」那一句管 | 读那一条，能找到「记录是什么」与「被裁掉的旧工具过程算不算」两个答案；读不到「后者会随会话变长而变成假话」这类反向论证 |

## 集成增量（`test/RTM.md`）

零行：既有压缩面用例按前缀比对，不绑注记内文。

- 查过 RTM 行「CLI 56 压缩后带得回在飞工作状态：压两次只留一份，台账读不到时照常压缩」的用例（`test/integration/compaction-work-state-block.test.mjs`）：判据是 `_compactCheckpoint.note.startsWith(COMPACTION_PREFIX.trimEnd())`，改字后仍成立 ⇒ 不改、不删。
- 查过用例 `CLI 1-5`（跨轮成形）与 `CLI 1-6`（压缩检查点恢复）的注记前缀判据（注记不当线首条、注记按前缀识别）：同样不绑内文 ⇒ 不改、不删。
- 不加新用例：本条要的读数是注记该说什么，那是模型行为，没有业务可观察结果可断言；把「某句在场 ∥ 不在场」写成用例正是散文断言。

## 关键决策

- **成功路径只说自己值多少、缺什么去哪找，不要求工具重核**：摘要写成了、压缩点之后的轮次不进摘要、在飞状态由回注块给出——要核的对象不存在。降级路径保留重核句：内容真丢了。理由住 §6.1「成功路径与降级路径的分界」。
- **尾句逐字不动**：它同时是回注块与既有验收行的对齐锚，改它会把两个面一起拉偏，而本批要改的不是「去哪找」（用户已定，§1「已定决定」）。
- **两条提示词面文本的规则源住设计 §6.1，不各写一份**：一条规则在三处出现时，正本一处、其余引用；提示词面只落措辞。
- **不改机制、不搬家**：`COMPACTION_PREFIX` 留在 `context-echo.mjs`（避开 `token-window.mjs` ∥ `context.mjs` 的循环 import），长度差由 `NOTE_ESTIMATE` 自动吸收。
- **第二段的理由说记录是什么，不反驳一条没人提过的说法**：压缩点之后剩下的对话本体就是这段历史的记录；被保留窗裁掉的旧工具过程不算记录，归「不在对话里」那一句管（§6.1「压缩注记的全文」）。理由：改写前那句「不是『压缩点之后一条不少地都在线上』：后者会随会话变长而变成假话」在反驳一条没人提过的说法，读者据此仍会以为线上缺了什么，与 §1「设计侧待改一处」的裁定相抵。
- **工具那一句列三类，与需求 §4 同组**：盘上的档、别的会话或子代理的写入、被保留窗裁掉的旧工具过程——规范块、§6.1「第二段」的理由段、需求 §4「摘要与双线」列的是同一组三类。理由：第三类也确实不在线上（保留窗每轮删掉两轮之前的工具过程），只写前两类，读的人会把「旧工具过程还在线上」当成事实，而它正是压缩之后最容易被误认的一类。
- **注记与回注块各住一格**：注记 = `note` 格（`applyCompression` 调 `setInject(agent, "note", note)` 写），回注块 = `work-state` 格（同一次压缩末尾 `reinjectAfterCompaction` 写）。理由：两处代码各写各的格，一格一个写入方（§1「注入的三段：按存活期分」）；写成一件东西，读者会到错的那一格去找。

## 备选与被否（持久理由）

- **整段重写成「压缩后不必核任何状态」**：否。摘要仍可能漏，`notes, not proof` 这一半要留；被否的是「核自己的历史」，不是「核外面的世界」。
- **降级句一并删掉，两条路径共用一段更短的文本**：否。降级路径下摘要在盘上、模型这一侧没有副本，那句是唯一的提示；两条路径前提不同，共用一句等于任选一个前提。

## 上抛项

- 【上抛·知会】台账 #2534（表名不一致：代码注释写「消费者表」、设计档写「消费点表」）的落点正是 §6.1 那张表；它的 `resume_when` 是「下次改动 `context.mjs` ∥ `compaction-work-state.mjs` 的批次同笔修正」，本批不碰那两档，该行留原状，未处置、未销账。
- 【上抛·知会】原待裁项（需求 §4 那句「压缩点之后的一切仍在对话里」按消息粒度不成立）已关闭：需求侧按裁定的口径改写了该句——`docs/core/requirements/CONTEXT-COMPACTION.md` §4「摘要与双线」现写「压缩后的第一个动作不是重锚：压缩点之后的对话本体就是这段历史的记录——保留窗每轮裁掉两轮之前的工具过程，裁完剩下的对话即是记录——不做全量重读」。设计档 §6.1「需求落点」各条引用随这一版对齐。
- 其余无待裁项：本轮没有别的需要外部裁决的项。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 需求 §4 「机读 history 可摘要、截断或 prune；人读线与落盘记录不因压缩而丢失」· §10 无注记条目；该档 `注记` 零命中；设计 §6.1「需求落点：本节承载需求 §4「摘要与双线」的「压缩后模型能看到机制回注的在飞工作状态块：…」」 |
    | 2 | 🟡 | New | 设计 §6.1「压缩注记的全文」： 「读到的第一段机制文字是 `COMPACTION_PREFIX`…装配时落在对话之后」 vs §1.1「注记的位置」：「注记仍是 `user`，装配时落在对话之后（A 段整段在尾部，注记是 A 的第一格）」 |
    | 3 | 🟡 | New | `thincoder-core/context-echo.mjs` `COMPACTION_PREFIX`：「…memory search does not hold it.]\n\n」 vs §6.1 规范块止于「…does not hold it.]」；批档 §2 验收对照 1「字符级相同」 |
    | 4 | 🟡 | New | §6.1 规范句「Nothing after this point was summarised; it is still in the conversation.」· §1.1「第 k 轮完成登记时，第 k−2 轮的 `assistant(tool_calls)` 与配对 `tool` 结果在那一刻从它自己的内层数组里删掉」· taskState `folded`「只进 `turns` 的轮记录，不上线」· 需求 §5「更早轮次只删工具调用消息与它配对的工具结果消息」 |
    | 5 | 🟡 | New | §2 各节：本批条目 / 机制设计 / 受影响文件（机读清单）/ 受影响文件与测试覆盖 / 验收对照 / 集成增量 / 关键决策 / 备选与被否 / 上抛项——无最近先例行；坐标散在 §1「来龙去脉（三节点）」与设计档档头「最近先例：`ADVISOR-GUARDS.md` 的可用窗口预算」 |
    | 6 | 🟡 | New | §2 无勘察证据行；证据在 §1「库内 = 已查」「库外 = B 类」与设计档档头「勘察证据：已读触发、切割、降级…」 |
    | 7 | 🔵 | New | §1「<§1 模板占位：本批条目 / 关键判据 / 授权口径>」· §2 三条「<§2 模板占位：…>」·「（量法 = `countContentLines`）」· §1 编制行「来源 = 来源 = 用户 2026-11-18 16:09 令「A」」 |
    | 8 | 🔵 | New | §2 受影响文件表「`thincoder-core/prompts/persona-engineering.md` | —（.md 无行读数） | 文本」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §6.1「注在哪里」"写进 `agent._inject` 的 `work-state` 那一格" × 同节「压缩注记的全文」"写进 `agent._inject` 的 `note` 格" |
    | 2 | 🟡 | New | requirements §4「只有不在对话里的那一类（盘上的档、别的会话或子代理的写入，以及被裁掉的旧工具过程）」× §6.1 规范块 "files on disk, other sessions' or subagents' writes" |
    | 3 | 🔵 | New | 批档 §2「勘察证据（本批读过的面）」全为仓内档；外部面只在 §1「库外 = B 类」 |
    | 4 | 🔵 | New | 批档 §2「集成增量」以 `test/integration/turn-history-projection.test.mjs` 指代；该档用例标题为 `CLI 1-5` ∥ `CLI 1-6` |
    | 5 | 🔵 | New | 批档 §2「行为面零变化」× §6.1「长度差自动进注记估算与 §4 的尾预算减法链」 |
    | 6 | 🔵 | New | §6.1 两处「需求落点」（一处带「本节三处，各自对应一条需求」，一处无标题） |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 4 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | Fixed | 设计 §6.1「注在哪里」：「压缩注记（上文「压缩注记的全文」）由 `applyCompression` 写进 `agent._inject` 的 `note` 格；本条的工作状态块写进 `work-state` 格」 |
    | 2 | 🟡 | Fixed | 设计 §6.1「压缩注记的全文」规范块：「files on disk, other sessions' or subagents' writes, and the tool calls and results of earlier turns already dropped from it」 |
    | 3 | 🔵 | Fixed | 批档 §2「勘察证据」：「仓外面不在这里，在 §1「库外 = B 类」」 |
    | 4 | 🔵 | Fixed | 批档 §2「集成增量」：「查过用例 `CLI 1-5`（跨轮成形）与 `CLI 1-6`（压缩检查点恢复）」 |
    | 5 | 🔵 | Fixed | 批档 §2：「两处「变化」说的不是同一件事，不冲突」 |
    | 6 | 🔵 | Fixed | 设计 §6.1：「**需求落点**：本节承载需求 §4「摘要与双线」与 §10「验收」的这几条，一条落本节的一个小节。」 |
    | 7 | 🟡 | New | 批档 §2「集成增量」：「查过用例 `CLI 1-5`（跨轮成形）与 `CLI 1-6`（压缩检查点恢复）的注记前缀判据」× `turn-history-projection.test.mjs` 的 `CLI 1-6 正常：压缩检查点恢复——…`（`COMPACTION_PREFIX` 仅在此用例体内出现） |
    | 8 | 🔵 | New | 设计 §6.1「压缩后的第一动作不是重锚」：「`thincoder-core/prompts/persona-engineering.md` 的「After a compaction the first move is re-anchoring」一条」 |
    | 9 | 🔵 | New | 批档 §2：「业务行为面 = 压缩做什么、模型拿到什么结构——本批一处不改」× §1「现象」：「用户点名的两个症状」 |
    | 10 | 🔵 | New | 批档 §2：「② 跑 `test/integration/compaction-work-state-block.test.mjs`，期望注记仍以该常量开头（既有前缀判据不绑内文）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 7 · 未标 0

## §4 用户批准（主 agent）

**用户批准**：2026-11-18，用户回「同意」——批准按已通过的设计派 eng-coder 落地三处（`COMPACTION_PREFIX` ∥ `persona-engineering.md` 的压缩后第一动作条 ∥ `normal-delivery-collaboration.md` 的压缩条）。

批准时的评审状态：轮次 3 通过，0 🔴 · 1 🟡 · 3 🔵；三条未修项（§2 验收序号、prompts 小节名、集成交付标注）经主 agent 判定不影响实施，未再开设计轮。设计令牌已签发，值不写入档。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施摘要（eng-coder · 2026-11-18）

**落地面 = 三个档；一处机制不动**（三个档全在派单清单内，笔域外改动零）：

- `thincoder-core/context-echo.mjs`：`COMPACTION_PREFIX` 按设计档 §6.1「压缩注记的全文」整段落字——成功路径不再要求工具重核，工具那一句只指向「不在对话里」的三类（盘上的档 · 别的会话或子代理的写入 · 被保留窗裁掉的旧工具过程）；常量文档注加一行指向 §6.1 的规范文本。常量仍住本档、仍是纯常量、仍零 I/O，`NOTE_ESTIMATE` 照旧量它一次，长度差自动进 §4 的尾预算减法链，未手调任何常量。
- `thincoder-core/prompts/persona-engineering.md`：压缩后第一动作一条按新模型重写，标题改为「After a compaction the first move is not a full re-anchor」——压缩点之后的轮次不进摘要、就在线上；不做全量重锚；在飞状态由回注块给出，块答不出才读批档 §1 与台账；只有「不在对话里」那一类要工具读，且只在依赖它时读。
- `thincoder-core/prompts/knowledge/normal-delivery-collaboration.md`：压缩条对齐同一分界——自己的历史不用重读；上下文之外的 `AGENTS.md` 与设计档要重读（权威、内容可能被丢）；被保留窗裁掉的工具过程归「不在对话里」那一类。
- `docs/core/design/CONTEXT-COMPACTION.md` 的 §6.1 与 §10：本席接手前已由设计席落盘，本席只读核对、未写一个字节（设计档 = 设计席的笔）。

**交付对照**

| # | 状态 | 要求 |
|---|---|---|
| E1 | ✅ Done | 设计档 §6.1「压缩注记的全文」三段逐字 + 逐段理由、成功/降级分界、§10 验证行齐备（设计侧已落盘，本席实读核对，五条验收判据全部成立） |
| E2 | ✅ Done | `COMPACTION_PREFIX` 按 §6.1 落字，成功路径不再要求工具重核，无 `re-verify` 子句 |
| E3 | ✅ Done | persona 一条按新模型重写：不做全量重锚，边界（压缩点之后不进摘要 / 外部世界要查）写出 |
| E4 | ✅ Done | 知识面压缩条对齐：外部世界要查、自己的历史不用查 |

**读数（命令 + 结论；绝对值随命令输出，不进状态档）**

1. `COMPACTION_PREFIX.trimEnd()` 与 §6.1 规范块逐字比对 → **相同**（文本 566 字；末尾 `\n\n` 按 §6.1「规范块止于 `]`」不计）。**反面读数**：同一次比对拿 `git show HEAD:thincoder-core/context-echo.mjs` 的常量跑 → **不等**（338 字），说明这条比对在改前是红的，不是一句永远为真的自证。
2. `node --test test/integration/compaction-work-state-block.test.mjs` → `pass 2 / fail 0`；`test/integration/turn-history-projection.test.mjs`（含 `CLI 1-5` ∥ `CLI 1-6` 的注记前缀判据）→ `pass 2 / fail 0`。两个消费面都按导入常量比对，不绑内文。
3. 全量：仓根 `node test/run.mjs` → `tests 230 / pass 230 / fail 0`。
4. 消费面核对：`applyCompression(agent, split.headEnd, split.tailStart, COMPACTION_PREFIX + summary.content, workState)`；`NOTE_ESTIMATE = SUMMARY_TOKEN_ESTIMATE + estimateTokens([{ role: "user", content: COMPACTION_PREFIX }])`；`test/` 对 `automatically compacted` ∥ `re-verify transient` ∥ `NOTE_ESTIMATE` 零命中 ⇒ 没有用例绑旧措辞。降级面未动：`context.mjs` 的 `FALLBACK_NOTE` 仍逐字含 `Re-verify any state you need with tools before relying on it.`。
5. `doc_check: PASS (2 docs)`——本席本轮所写两个提示词面，gate 判变更区零命中。

**审计与评审轮次**

- **内部偏离审计（explore · 只读）1 轮** → `DIVERGENT · 1`。五条验收判据全部 satisfied；唯一一条偏离 = 设计档 §6.1 仍引提示词条的旧标题（见下「落地核对」）。
- **内部代码评审（advisor · type=code）1 轮** → `VERDICT: pass`，🔴 0 · 🟡 2 · 🔵 2。处置：🟡2（知识面把压缩点之后写成「线上一字不差」，与 `COMPACTION_PREFIX` 把被裁掉的旧工具过程归「不在对话里」相抵，且缺那一类）∥ 🔵3（`reinjection block` 与模型实际读到的块开头没对上）**当轮修掉**——两者都在本席笔域，且都是本席本轮自己引入的；🟡1（设计档引旧标题）∥ 🔵4（批档 §2 的 E3 与勘察证据引旧标题）**不在本席笔域**（设计档 = 设计席，§2 = 设计席），按「落地核对」交收口处置。
- **修正轮 1 轮**（上述两项自修）；修后重跑门与全量套件，读数同第 3 ∥ 5 条。
- **终态：`clean`**——本席笔域内无未处置项；笔域外的两条已记账。

**落地核对**：本批落地使设计档一句不成立，本席不写设计档，只记账——

- `docs/core/design/CONTEXT-COMPACTION.md` §6.1「压缩后的第一动作不是重锚」的落地条，逐字含「「After a compaction the first move is re-anchoring」一条：说的是上面这条规则——不做全量重锚，批档 §1 与台账只在回注块答不出时读。」交付后该条提示词的标题是「After a compaction the first move is not a full re-anchor」，按旧标题已找不到这一条。
- 性质两选一，交收口判：**改代码**（把标题改回去）或**改设计**（设计席跟着改这句坐标）。本席的判断是后者——标题必须与它携带的规则同向，旧标题正是本批要改掉的那半个误导；改回去会让提示词面自己说「第一动作是重锚」。
- 同源的还有批档 §2「本批条目」E3 与「勘察证据」两处仍按旧标题给落点（§2 是设计席的笔，且批档到期即删，故未改）。

## §6 验证与收口（父代理）

### 验证读数

| 项 | 命令 | 结论 |
|---|---|---|
| 成功路径不再要重核 | `grep 're-verify transient' thincoder-core/context-echo.mjs` | 零命中 |
| 新句在 | 同上，`Only the earlier part was summarised` | 命中 |
| 三类来源齐 | 同上，`already dropped from it` | 命中 |
| 尾句未动 | 同上，`memory search does not hold it` | 命中 |
| 降级路径保留 | `grep 'Re-verify any state you need with tools' thincoder-core/context.mjs` | 命中，逐字保留 |
| 反面读数 | 同一比对拿 `git show HEAD:` 的旧常量跑 | 不等（改前是红的，不是自证） |
| 消费面 | `node --test test/integration/compaction-work-state-block.test.mjs` | pass 2 / fail 0 |
| 消费面 | `node --test test/integration/turn-history-projection.test.mjs` | pass 2 / fail 0 |
| 全量 | `node test/run.mjs` | tests 230 / pass 230 / fail 0 |

### 测试两半

① 本批**未新增单元测试文件**。改动是提示词与注记文本，没有业务可观察行为变化；`test/` 对 `automatically compacted`、`re-verify transient`、`NOTE_ESTIMATE` 零命中，既有用例不绑内文。

② 集成集：`CLI 56-1` 与 `CLI 56-2` 跑过并绿。本批**不新增**集成用例——没有业务场景或生产事故指向它；加一条「某句在场／不在场」正是散文断言。

### 落地核对

eng-coder 交付时自报一处不合格并上抛：设计档 §6.1「压缩后的第一动作不是重锚」的落地条仍按旧标题定位提示词面那一条。

**处置 = 改坐标不改代码。** 标题现在正确地说「第一动作不是全量重锚」；过期的是指向它的坐标。设计席已改三处：设计档该条、批档 §2 的 E3 与勘察证据。

### doc-check gate

`doc_check(mode:"gate")` → PASS。

### 新债

**本批无新债。** §5 留了两条线索，不立账：`explore-distill.mjs` 的第二条压缩路径未审；`SUMMARIZE_PROMPT` 的「anchor on the most recent request」未验证。两者都不在本批范围，且都没有可复现的失败路径。

### 台账结算

`#2537` 在途 → 待核销 → 已核销。
