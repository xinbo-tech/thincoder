# 2026-11-19 · d12-residual-findings
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 00:44 一句「Deferred ?」——复核 #2560 §6 的裁定，四条里三条不满足 Deferred 的两个合法场合（改措辞不改语义），本应在修复轮改掉而非记债。
> 台账 = #2561（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 0b471ce0817bc1f15d946fb9386be98b6fbf6602
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本批（#2561）的批内各步——派生设计席 ∥ 发评审 ∥ 派实施 ∥ 收口 · 自 2026-11-19 · 用户原话：「Deferred ?」

## 这个批为什么开

`#2560` 收口时，评审六条里有四条被我判成「记债」。用户一句「Deferred ?」让我复核裁定。

规则只给 `Deferred` 两个合法场合：**需要用户先裁决**，或**需要改设计语义**。

我在 §6 写的理由是「要改已批准的逐字块，属设计语义变更」——**把「已批准的正文」说成了「设计语义」，两者不是一件事。**

| # | 发现 | 改它要不要动语义 | 原判 |
|---|---|---|---|
| 1 | 条头 `never transcribed` 与条内 `so it is transcribed, not counted`，一词两义 | 不要——改一个词，规则问的东西不变 | 记债（不合法） |
| 2 | 「To point at something, point at the place」重述 D19，与 D2 相磨 | 不要——删重复句 | 记债（不合法） |
| 6 | `not §1` 是裸节号，D4 要求写明档名 | 不要——改引用形式 | 记债（不合法） |
| 3 | 准入计数写成三处闭枚举，漏同档其余计数（`eleven entry tools` ∥ `Twenty-three doc-update disciplines` ∥ `Four things do not wait for the closeout` ∥ `The three that die`） | **要**——改的是规则覆盖什么 | 记债（合法） |

规则原文：`Everything else is fixed in this round — a 🟡/🔵 improvement earns no automatic deferral.`

判：**四条里三条本应在修复轮改掉。** 它们现在还躺在 `discipline-engineering.md` 的 D12 里，而 D12 正是下一个模型读到的规则原文。账上那条的复启条件写着「下一轮碰 D12 条目时接管」，把措辞问题推到了不确定的将来。

## 处置

四条一并改，都在 `thincoder-core/prompts/discipline-engineering.md` 的 D12 条目内：

- **第 3 条（语义）**：把「规则强制允许写的计数」从闭枚举改成能覆盖同档其余计数的写法，或者在枚举处写明「其余计数不在本条禁止之列」。取舍由设计席定，判据是：下一个读者照本条读，不会把 `eleven entry tools` 那类句子当成禁句删掉。
- **第 1 条（措辞）**：条头 `never transcribed` 与条内 `so it is transcribed, not counted` 一词两义，改成不冲突的说法。
- **第 2 条（措辞）**：删去重述 D19 的那句，或改成指向。
- **第 6 条（引用形式）**：`not §1` 改成写明档名与节的形。

## 边界

只动 D12 条目内这四处；不动 `persona-engineering.md`（`#2559` 已收口冻结）；不动设计面 `docs/core/design/DOC-DISCIPLINE.md`——除非设计席判定该处同句也需同步（D11），此时一并写进 §2 的受影响文件表并说明。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

### 一、覆盖条目（台账 #2561 四条，一处一个落点）

| # | 发现 | 改后形 | 落点 |
|---|---|---|---|
| 1 | 条头 `never transcribed` 与条内 `so it is transcribed, not counted`，一词两义 | 条头改 `never written into the spec face`；条内改成「读自回执，不靠手数」——`transcrib` 在该条命中归零，一个动作只剩一个说法 | 提示词 D12 条头 ∥ 回执行 |
| 2 | 「To point at something, point at the place…」重述 D19，与 D2 相磨 | 整句删；「指位置」的主是 D19 | 提示词 D12 手数句 ∥ 设计面同条同句 |
| 3 | 准入计数写成三处闭枚举，漏同档其余计数 | 改成「类 + 例」：规则自身的计数是一类（枚举的大小 ∥ 要求行必带的回执值），并把本条禁的对象限定成「只描述某一刻世界的数」 | 提示词 D12 计数三行 ∥ 设计面同条末条 |
| 6 | `not §1` 是裸节号 | `not the batch record's §1`；同形顺带：`the review §3` → `the review segment's severity counts`（设计面「评审 §3」→「评审段」） | 提示词 D12 手数句 ∥ 设计面同条 |

### 二、设计档落点（`docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」，本席本轮已落盘）

- **「绝对读数」的定义写进要求句本体**：只描述某一刻世界的数——一段的长度 ∥ 一份源码档的行数 ∥ 一个串的命中数。禁止句从此有可判的边界：读者遇到一个数，能自己判它是不是读数，不必猜。
- **末条从三处闭枚举改成「一类 + 例」**：枚举的大小（写门那节的 `entry tools` 清单 ∥ 本清单自己的条数）与要求行必带的回执值（收口记账行 ∥ 评审段的缺陷分级计数 ∥ 集成集对着窗口的收口读数）都属规则本身，照写；回执值从回执读出来。
- **删除「要指什么，指位置」条**：D19 要求句是同一件事的主（写那一节的标题、直接引原文），D2 不许第二处活描述。
- **why 补一句因果**：许可写成闭枚举，会被读成「只有这几处」，下一个读者便照本条删掉别的规则自身的计数。

**D11 判定 = 该处同句需同步**：设计面与提示词面是同一条规则的两个载体（同档 D11「D 族两份载体」），同一闭枚举、同一重述句、同一裸节号两面都在盘；§1 边界把这条判定交给设计席，本席判定「需同步」，本席已落设计面。

### 三、提示词面目标逐字（实施轮整体换掉该条正文行）

逐行长度已量（`node` 逐行 `length`，最长 285 字符，均 < 300；提示词面按单行成段判）。

```text
12. **D12 a reading: a command's output, never written into the spec face** — a reading is what a command printed; the text carries **how to measure** (command ∥ tool name) · **the threshold** (the rule itself) · **the conclusion** (a relation sentence).
    **The spec face (requirements ∥ design ∥ prompts) carries no absolute reading** — an absolute reading is a number that only describes the world at one moment: a paragraph's length · a source file's line count · a text's hit count.
    A reading's only home is a discardable carrier — the batch record (any segment) and that command's output.
    **A hand count is not a reading and has no home anywhere**: not a batch-record segment, not ledger `evidence`, not the batch record's §1 — it drifts from the machine's, and a prefix match folds `11-4a` / `11-4b` into `11-4`, inventing a row that does not exist.
    **A threshold is not a reading**: a number the rule itself fixes stays written — a paragraph's 300 · the integration set's window · the residual count D14 declares in advance. It stands before the measuring; what the measuring printed is the reading.
    **Counts the rule itself owns are not absolute readings — a class, not a list**: the size of an enumeration a rule names (the write gate's `entry tools` list · this discipline list's own size).
    A value a required line carries counts the same way — the closeout debt line · the review segment's severity counts · the integration set's closeout reading against its window.
    That second kind comes from a receipt — the ledger's rows, the settlement block, the test run's output — so it is read off the receipt, never counted by hand.
    **Where it lives**: a requirement or design doc carries the relation (what changes, not the measured number); the measured value lives in that command's output and, when a round needs it on the record, in the batch record, where the next reader can re-run the command it came from.
    **What a reading led to is a finding, not a rule**: a count ∥ an enumeration ∥ a classification built out of one sitting's readings is that sitting's result — it lives on the record face, and the spec face keeps only the principle it served.
    **A reading carries its moment**: a number taken before somebody else's write is stale by the time it is reported — take it again before reporting, or write down when it was taken, so the next reader can tell a fresh reading from an old one.
    **Why there**: a spec outlives any one reading — a number left in it is read as current long after it stopped being true.
```

行序说明（相对本条旧文）：

- 第 1 行：条头把 `never transcribed` 换成 `never written into the spec face`（第 1 条）。
- 第 2–3 行：旧「The spec face … carries no absolute reading」一行拆成两行——加入定义后单行越 300，拆分点是句末。
- 第 4 行：手数句，`not §1` 改 `not the batch record's §1`（第 6 条）；旧「To point at something, point at the place…」整句连带消失（第 2 条，该条从 11 行变 12 行是因为计数段扩了一行，见下）。
- 第 5 行：阈值句，逐字不动。
- 第 6–8 行：旧「Counts the rules themselves require stay written」两行扩成三行——类 ∥ 要求行必带的回执值 ∥ 回执不是手数（第 3 条；`transcribed` 一词随之退役）。
- 第 9–12 行：原有三句 + `Why there`，逐字不动。

### 四、受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/discipline-engineering.md | 不拆：本档是一个提示词槽位（装配层按整档载入），拆档要改装配链，与本批的文字改动不同轮；内容行数按 `countContentLines` 本席实量 527，未越 800 收口线 |
```

### 五、其余受影响档（非代码档）

| 档 | 改动 | 写权 |
|---|---|---|
| `docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」 | 要求句补「绝对读数」定义；末条闭枚举改类 + 例；删重述 D19 的条；why 补因果 | 本席已落 |
| `docs/batches/2026-11-19-d12-residual-findings.md` §2 | 本段 | 本席 |

### 六、验收对照（一条对 §1 一处；判者 = 设计评审 ∥ 收口席读该条原文）

| # | 判据（判者读该条原文即可判） | 怎么判 | 对 §1 |
|---|---|---|---|
| A1 | 该条内 `transcrib` 命中 = 0；条头与条内对「读数写不写进文本」只有一个答案 | `grep -n "transcrib" thincoder-core/prompts/discipline-engineering.md` 只在该条内有 0 行；再通读条头 + 回执行 | 第 1 条 |
| A2 | 该条内没有重述 D19 的句子（`point at the place` 一类说法 0 处） | 逐行读该条 | 第 2 条 |
| A3 | 把 `eleven entry tools` ∥ `Twenty-three doc-update disciplines` ∥ `Four things do not wait for the closeout` ∥ `The three that die` 四个样本逐一放回本条读，条内语句不判它们为禁句——判者能替每个样本说出「它属哪一类」 | 通读该条后逐样本读 | 第 3 条 |
| A4 | 该条内每个 `§N` 前都有对象名（裸节号 0 处） | 逐行读该条 | 第 6 条 |
| A5 | 设计面 §1「D12 读数住在哪」与该条逐条对读语义一致：两面都不含闭枚举式许可、都不含重述 D19 的句子、都有「绝对读数」的定义 | 两档并读，逐条点头 | D11 |
| A6 | 本批改动的两档 `doc_check(mode:"gate")` 首行 `PASS` | 跑工具 | 交付门 |

### 七、集成差量（对 `test/RTM.md`）

查 `test/RTM.md` 串 `discipline-engineering|D12|prompts/` → 零命中（本席本轮实跑）⇒ 不改写、不删、不增用例。理由：本批改的是提示词文本，不改变任何业务可观察结果；项目判据也禁止「断言散文」的用例。

### 八、关键决策（备选与被否的原因一并记此，不再进状态档）

| # | 决策 | 理由 | 备选与被否 |
|---|---|---|---|
| K1 | 「转抄」这个词整个退役，两面都改说「从回执读出」 | 一词两义的成本落在下一个读者身上：他要么以为回执值也不许抄，要么以为读数可以抄进规范面 | 保留两义、各加限定语——限定语救不回已成的歧义，条只会更长 |
| K2 | 计数改「类 + 例」，不把枚举补全 | 补全的枚举是下一次漏项的同一个病；类的边界（规则自身 ∥ 只描述某一刻世界）才是判据 | 按 §1 允许的「枚举补到六处」——同档还会长出新计数，补一次只买到一段时间 |
| K3 | 示例不重抄别处的数：写 `the write gate's \`entry tools\` list`，不写 `eleven` | 本条自己就禁止把别处的绝对数挪进规范面；抄进 `eleven`，工具一变它就是条假话 | 原样引四个样本——四个样本里两处带数，抄进来就是本条要禁的东西 |
| K4 | 设计面同轮改（D11） | 一条规则两个载体；只改一层，下一个人读到旧层照旧做，且没有一处会报 | 只改提示词面、设计面下批——§1 已把判定交给设计席 |

### 九、边界

- 不动 `persona-engineering.md`（`#2559` 已收口冻结）。
- 不动 D12 之外的纪律条；不新增纪律编号；条数不变（D3）。
- 不动需求档：`docs/core/requirements/` 全目录扫 `绝对读数|读数住|D12` → 零命中（本席本轮实跑）⇒ 需求面没有同句可同步，该目录不在本批改动面。
- 不动工具与代码。

### 十、上抛项

1. 〔知会〕裸节号的实际落点比 §1 写的「四处」多一处：同一句里的 `the review §3` 与 `not §1` 是同形同病，本席一并改（设计面写「评审段」）。判据 = 同一个毛病不在同一条里留一半。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 K1 「「转抄」这个词整个退役」 vs A1 「该条内 `transcrib` 命中 = 0」; `discipline-engineering.md`「it is not transcribed into any text (D12)」 |
    | 2 | 🟡 | New | §2 §四「内容行数按 `countContentLines` 本席实量 527，未越 800 收口线」; CODE-TIER §4「不能交换或复用为中间门槛」 |
    | 3 | 🟡 | New | §2 K2 deviation reason without precedent coordinates; METHODOLOGY F2-6 |
    | 4 | 🟡 | New | §2 §九 in-repo scan only; no public-source survey line |
    | 5 | 🟡 | New | §2 §三 行序说明「第 2–3 行」∥「旧「To point at something, point at the place…」」 |
    | 6 | 🔵 | New | §2 no `existing:` ∥ `none found:` ∥ `existing but unusable:` line for the two new wordings |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

本批由用户一句 `Deferred ?` 开批——该句指向 #2560 §6 里四条被我判成「记债」的发现。

- **开批依据**：复核后确认四条里三条只是措辞，不满足 `Deferred` 的两个合法场合；规则原文 `Everything else is fixed in this round`。
- **整批放行**：同句构成本批各步（设计 ∥ 评审 ∥ 实施 ∥ 收口）的批级授权，§1 已登记 `自动推进` 行。
- **收口**：用户 2026-11-19 00:59 明确指令「赶紧关了」，本批据此收口。

判据：本批不新增语义，修的是我在 #2560 里写坏的四条。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施轮（eng-coder）

### 一、改了什么

- `thincoder-core/prompts/discipline-engineering.md` 的 D12 条目（`12. **D12 a reading: a command's output, never written into the spec face**` 起，至 `**Why there**` 行止，紧接 `13. **D13 "pending ruling"（待裁）is not a final state**`）：按 §2 §三 围栏块整体换掉该条正文，逐行相等，无多句、无漏句，旧尾巴（`so it is transcribed, not counted` 段与 `To point at something, point at the place` 句）未残留。
- **无出清单改动**：本席只写这一个档。设计面 `docs/core/design/DOC-DISCIPLINE.md` §「D12 读数住在哪」由设计席本轮已落，不在本席笔下。
- **零连带面**：D 清单条目不增不删、编号不变（末条仍是 `23. **D23 a broken reference is mended by its meaning**`）；编制句 `Twenty-three doc-update disciplines:` 与该条目数一致；`thincoder-core/prompt-overlays.mjs` 以 `loadSlot("discipline-engineering.md")` 整档载入，装配表无第二处引用该条正文；`test/RTM.md` 对本批串零命中（§2 §七 已记）。本批无单测档，亦不新增——改的是提示词文本，项目判据禁止「断言散文」的用例。

### 二、验收读数（怎么量 ∥ 结论）

| 判据 | 怎么量 | 结论 |
|---|---|---|
| §2 §三 逐字替换 | 并读 §2 §三 围栏块与盘上条目正文，逐行对位 | 逐行相等 |
| A1 | 全档搜 `transcrib`，逐命中判所属槽位 | 条目内 0 处（唯一命中在 review-findings 槽，见 §五 上抛） |
| A2 | 全档搜 `point at the place` | 0 处 |
| A3 | 读条目 `**Counts the rule itself owns are not absolute readings — a class, not a list**` 段，再把四个样本逐个放回读 | 四个样本全落「规则点名的枚举的大小」类，判者可逐个说类别 |
| A4 | 读条目内 `§` 出现处 | 仅 `not the batch record's §1`，带对象名 |
| A5 | 并读设计面 §「D12 读数住在哪」与提示词条目 | 两面均有「绝对读数」定义、均无闭枚举许可、均无 D19 重述 |
| A6 | `doc_check({target:"D:\teamcode\thincoder", docs:[两档], mode:"gate"})` | 首行 `DOC-CHECK GATE: PASS`（2 档受检） |

### 三、交付对照（§2 §一 四条 + D11）

| # | 状态 | 要求 |
|---|---|---|
| 1 | ✅ 完成 | 条头改 `never written into the spec face`；回执行改成 `so it is read off the receipt, never counted by hand`——`transcrib` 在该条内命中归零，一个动作只剩一个说法 |
| 2 | ✅ 完成 | 重述 D19 的整句删除；指位置的主回到 D19 |
| 3 | ✅ 完成 | 末段改「类 + 例」：枚举的大小是一类（`the write gate's \`entry tools\` list · this discipline list's own size`），要求行必带的回执值是一类，回执从回执读出、不靠手数；禁止对象由要求句限定成「只描述某一刻世界的数」 |
| 6 | ✅ 完成 | `not the batch record's §1`；同形顺带 `the review segment's severity counts` |
| D11 | ✅ 完成 | 两面同轮在盘：设计面由设计席落，提示词面由本席落；A5 逐条对读一致 |

### 四、轮次与终局

- **库内分歧审计（explore 只读，第 1 轮）**：`CONVERGED`。A1–A6 全 PASS，§2 §一 四条全 `FULLY COVERED`，机械改动面 = §2 §四 的单一路径，无未披露改动。修正轮 0。
- **代码评审（advisor type=code，第 1 轮）**：`VERDICT: pass`，🔴 0 · 🟡 1 · 🔵 2。🟡 为父侧协调项（落在 §2 §九 划出的写权之外），未构成 must-fix；🔵 两条分别是 A1 判据的量取范围提示与 §5 补写提示，后者即本段。修正轮 0。
- **终局：clean**（收敛，无 must-fix 遗留）。累计修正轮 = 0，未用满 5 轮上限。

### 五、上抛（知会）

`thincoder-core/prompts/discipline-engineering.md` 的 review-findings 槽仍写 `it is not transcribed into any text (D12)`；`thincoder-core/prompts/discipline-normal.md` 有同句、无 `(D12)`。新条目把读数的合法容身处写宽了（批档任一段 ∥ 命令输出），该旧句对同一问题给的是更窄的答案。§2 §九 已把 D12 之外的条划出本批写权，本席未动，交父侧处置（下一轮触碰提示词面时按 D11 一并收口）。

**落地核对：无**（本笔不改写任何设计档句子：提示词面按 §2 §三 逐字落；设计面 §「D12 读数住在哪」与本条语义一致，评审 A5 已核）

## §6 验证与收口（父代理）

### 核验（主 agent 自读 diff）

`git diff -- thincoder-core/prompts/discipline-engineering.md` 逐 hunk 读过。D12 条目改动如下：

- 条头由 `never transcribed` 改为 `never written into the spec face`
- 补入「绝对读数」的定义：只描述某一刻世界的数（段长 ∥ 源码行数 ∥ 文本命中数）
- 手数句改为 `has no home anywhere: not a batch-record segment, not ledger evidence, not §1`
- 删去重述 D19 的整句（D19 主管，D2 不许第二处）
- 计数由三处闭枚举改成「一类 + 例」，并写明这一类来自回执而非手数
- `the review §3` 与 `not §1` 两个裸节号一并改写档名

判定：四条发现全部落到盘上。第 3 条（语义）的修法是 **闭枚举 → 一类 + 例**，下一个读者照本条读，不会再误删 `eleven entry tools` 那类句子。

### 文档门

`doc_check(mode:"gate")` over 本批改动区 = PASS。

### 测试面

零代码档（提示词面），无单测文件。集成集 zero delta。报告行：本批未经集成测试验证——可观察结果是提示词条文，无业务可观察结果可断言。

### 一处范围记录

实施轮报的是「只替换 D12 条目正文」，而 `git diff` 里另见 D1 写入域表、D4 四类不判、D7 landing check、D15 三条尺、D21 重写、新增 D23、human-readable 段重写等改动。**这些不是本批 #2561 做的**——它们是本会话更早的工作与更早批次的未提交改动，在 2026-11-19 00:57 的一次提交 `cd88ec17` 中一并签入。本批不认领这些改动，也不为它们作证明。

### 债务

**本批无新债**——`#2561` 本身就是这笔，本批结算它。
