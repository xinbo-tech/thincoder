# 2026-11-19 · no-hand-counts
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 用户 2026-11-19 00:25：「你能在提示词里检查一下，到底还有哪些地方要求写这些计数，或者干脆加一个约束，没事儿别瞎几把写计数，写了就会造出无穷无尽的麻烦。」——#2559 三轮评审里两轮栽在手写计数的不一致上。
> 台账 = #2560（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = b92b043361851d9dc4a2f078c12c5657998762b5
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

## 自动推进（整批放行登记）

- **自动推进**：范围 = 本批（#2560）的批内各步——派生设计席 ∥ 发评审 ∥ 派实施 ∥ 核验通过后收口 · 自 2026-11-19 · 用户原话：「干脆加一个约束，没事儿别瞎几把写计数，写了就会造出无穷无尽的麻烦。」

## 判据

用户问「到底还有哪些地方要求写这些计数」。实读提示词面（`thincoder-core/prompts/**`，grep `count|计数|N 条|N 个|条数|读数`）后分两类。

**规则本身要求写计数的**——机读格式的一部分，保留：

| 位置 | 要求 |
|---|---|
| `discipline-engineering.md` 的收口记账节 | `本批新债 N 条 + #<row>`，或 `本批无新债`；缺该行收口不通过 |
| 同档集成集窗口节 | 收口报对着窗口的读数 |
| 评审 §3 的三份 advisor 轮次档与 `tool-batch*.md` | VERDICT 行与缺陷分级计数 |

**已写但没读通、本批要改的**——禁止句在、许可句在，两句相邻却互相拆台：

| 位置 | 原文要点 |
|---|---|
| `discipline-engineering.md` 的 D12 | `Counted by hand is not a reading` 与 `the only legal home is a discardable carrier — the batch record (any segment) and the command output` 隔一句相邻；后句没点明对象，手数就混进去了 |
| `docs/core/design/DOC-DISCIPLINE.md` §1 的同一条 | 同一句许可在设计面各有一份，不同轮改则照旧可读成许可 |

**已写对、本批不动的**：

| 位置 | 原文要点 |
|---|---|
| `persona-eng-designer.md` 的验收节 | `the design has seven rows` is this batch's own tally and expires the moment a row is added |
| 同档 §2 书写节 | a criterion or a count points at its owning section |
| `persona-engineering.md` 的任务书节 | §2 cites `design §N.M`, never restates a count |
| `discipline-engineering.md` 的 D18 | a document carries no line count |
| 同档 D22 | 由模式推断出的数要标 `inferred from …`，不得当读数写 |

**缺口**：上述都在设计席与纪律档上；主 agent 自己写批档 §1/§4/§6 与台账 `evidence` 的那一面，没有一句禁止手写计数。`#2559` 的评审里两轮都在此处判我。

## 处置（读全文后修正）

落点 = `discipline-engineering.md` 的 **D12 本身**，不是另加一条。

D12 现行文字里有一句给了误读空间：「the only legal home is a discardable carrier — the batch record (any segment) and the command output」。它说的是**读数**（命令 ∥ 阈值 ∥ 结论）可以住在批档；读成「批档里写什么数都行」，手数就正好混过去了。D12 同一段已经写着「Counted by hand is not a reading」——两句话相邻却读不出结论，说明那一句没有把「读数」与「手数」分开写。

要改的就是那一句：把「合法容身处」明确限定为**读数**，并写明手数在任何地方都不是读数、没有容身处；要指什么，指位置（节名 ∥ 符号 ∥ 原文）。

## 边界（修正）

不动 `persona-engineering.md`——在批档书写面加第二处只会留下两块牌子（D2）。不动 `persona-eng-designer.md`（那里已写对）。不动 D18 与 D22。D3 不改：它管的是「写了数就要让清单跟上」，只要不再写手数，D3 自然不触发。D14 的「预先声明预期残留数」是规则强制的计数，保留。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内两列表（表头 | 档 | 分拆方案 |、分隔行 |---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。>

## 本批条目（覆盖）

| 台账 | 条目 | 落点 | 状态 |
|---|---|---|---|
| #2560 | 批档 ∥ 台账 `evidence` 不写手数计数 | 设计面 `docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」（本席本轮已落）+ 提示词面 `thincoder-core/prompts/discipline-engineering.md` 的 D12 条目（实施席） | 在途 |

覆盖账 = #2560。

不在本批（§1 边界）：`persona-engineering.md`、`persona-eng-designer.md`、D3、D18、D22 一字不动；D14 保留——它「预先声明预期残留数」按**阈值**归位，不被本条读成禁止。

## 勘察证据

- **库内**：`Select-String -Path docs\core\design\*.md -Pattern '手数|计数|读数'` → D12 的正文只住两处，两处的许可句逐字同形：`docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」与 `thincoder-core/prompts/discipline-engineering.md` 的「D12 a reading: a command's output, never transcribed」。
- **全仓扫同一句**：`discardable carrier` ∥ `可丢弃载体` ∥ `手数` ∥ `Counted by hand` 命中的活面只有上述两档；`docs/core/standards/CODE-TIER.md` §7「量法」的「不得混用手数、编辑器行号或另一脚本作为同一门槛的判据」是同向约束，不随本批改；其余命中全在批档（过程记录，不动）与 `.thincoder/tmp/**`（运行残留，非文档面）。
- **公共源**：`index.publicRepos` = `../.thincoder` ∥ `../thincoder.com`，扫 `Counted by hand|D12` → 无相关命中（命中的是别的仓的批档副本）。
- **库外 = B 类**：改动面 = 两档 `.md`（提示词 ∥ 设计档），外部断言 = 零（不改依赖、不调外部 API、不对第三方行为下结论）。
- **要求层核对**：`docs/core/requirements/**` 无一条把「批档可写任意数」写成要求；`docs/core/requirements/ENGINEERING-MODE-V2.md` 的「设计写当前结构、接口、决策和持久理由。一次性文件清单、原始读数和本轮验收表住过程记录。」说的是「读数」住过程记录，与本条同向，无需改要求档。

## 最近先例（三问）

- `existing: docs/core/design/DOC-DISCIPLINE.md §1「D12 读数住在哪」` · `name: "D12"` · `consumers: 提示词面 thincoder-core/prompts/discipline-engineering.md 的同号条目`——一条 D 两份载体。
- `existing: thincoder-core/prompts/discipline-engineering.md 「D12 a reading: a command's output, never transcribed」` · `consumers: thincoder-core/prompt-overlays.mjs 的 SLOT_CONTENTS 装配表——engineering ∥ eng-coder ∥ eng-designer 三种 scenario 都带这一槽`。

⇒ 改既有条，不新增条目、不新增节。

**依据 `docs/core/design/DOC-DISCIPLINE.md`「提示词面 `thincoder-core/prompts/discipline-engineering.md` 的 D 清单写可执行的一句话规则，且不指回本档——提示词面必须自足；本档写要求 + 为什么。同一条 D 在两处各有一份，改一条就同轮改两处。」**

## 设计档落点

`docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」——本席本轮已落：许可句的对象写死为**读数**（怎么量 ∥ 阈值 ∥ 结论三件齐），手数单列为「任何地方都没有容身处」，并补「指位置」「阈值不是读数」「规则本身要求写出的计数照写」三条与新 why。

## 机制设计

**病因**：D12 的许可句只写「the only legal home is a discardable carrier — the batch record (any segment) and the command output」，不点明对象是**读数**；同段相邻的禁令句读不出结论，于是「批档里写什么数都行」成了它的意思。§1 处置已裁：改 D12 本身，不另加一条。

**改法**：把许可的**对象**写死（读数 = 命令 ∥ 阈值 ∥ 结论三件齐），并把「手数没有容身处」写成它自己的句子——不靠读者从相邻禁止句推结论。检验标准 = 下一个模型读 D12 时**读不出许可**，不是文中有没有禁止的字样。

**点名与分离**：三处规则强制的计数在文中点名（不点名，下一个读者会连同它们一起删）；阈值与读数分开写（不分开，D14 预先声明的残留数会被本条读成禁止）。

### 提示词面改后逐字（`thincoder-core/prompts/discipline-engineering.md` 的 D12 条目；行首 4 空格缩进照抄，不自行断行）

```text
12. **D12 a reading: a command's output, never transcribed** — a reading is what a command printed; the text carries **how to measure** (command ∥ tool name) · **the threshold** (the rule itself) · **the conclusion** (a relation sentence).
    **The spec face (requirements ∥ design ∥ prompts) carries no absolute reading**; a reading's only home is a discardable carrier — the batch record (any segment) and that command's output.
    **A hand count is not a reading and has no home anywhere**: not a batch-record segment, not ledger `evidence`, not §1 — it drifts from the machine's, and a prefix match folds `11-4a` / `11-4b` into `11-4`, inventing a row that does not exist.
    **To point at something, point at the place**: the section's name ∥ the symbol ∥ the exact words — a place still resolves after the next edit, a count is stale the moment anything above it moves.
    **A threshold is not a reading**: a number the rule itself fixes stays written — a paragraph's 300 · the integration set's window · the residual count D14 declares in advance. It stands before the measuring; what the measuring printed is the reading.
    **Counts the rules themselves require stay written**: the closeout debt line (`本批新债 N 条` ∥ `本批无新债`), the review §3 severity counts, and the integration set's closeout reading against its window.
    Each of those values comes from a receipt — the ledger's rows, the settlement block, the test run's output — so it is transcribed, not counted.
    **Where it lives**: a requirement or design doc carries the relation (what changes, not the measured number); the measured value lives in that command's output and, when a round needs it on the record, in the batch record, where the next reader can re-run the command it came from.
    **What a reading led to is a finding, not a rule**: a count ∥ an enumeration ∥ a classification built out of one sitting's readings is that sitting's result — it lives on the record face, and the spec face keeps only the principle it served.
    **A reading carries its moment**: a number taken before somebody else's write is stale by the time it is reported — take it again before reporting, or write down when it was taken, so the next reader can tell a fresh reading from an old one.
    **Why there**: a spec outlives any one reading — a number left in it is read as current long after it stopped being true.
```

被替换掉的旧行只有一条：`**Counted by hand is not a reading**: a hand count drifts from the machine's, and a prefix match folds …`——它的意思并入新第 3 条，同时补上它能被读成许可所缺的那半句（没有容身处）。其余旧行保留，两行（`Where it lives` ∥ `Counted by hand`）按新语义改写，其余逐字不动。

## 受影响文件与测试覆盖

| 档 | 谁写 | 本批处置 |
|---|---|---|
| `docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」 | 设计席 | 已落（本席本轮） |
| `thincoder-core/prompts/discipline-engineering.md` 的 D12 条目 | 实施席 | 按「提示词面改后逐字」整条替换 |

本批不改代码档（源 ∥ 单测），提示词与设计档都是 `.md`，不进入代码档位判据；`docs/core/standards/CODE-TIER.md` §2.1 的设计时线与 §2.2 的收口线都不触发。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
```

清单为空：本批没有代码档改动。本批不建批次单测档（`docs/batches/2026-11-18-no-hand-counts.test.mjs` 不建）——单测断言不住提示词正文，而本批唯一的可观察结果就是那两档的正文。

**提示词面行长度读数（D15：提示词面逐行判，尺子 = `doc_check`）**：`node` 读本段围栏逐行取 `line.length` → 最长一行 285 字符，11 行全部 ≤ 300；最终以 `doc_check` gate 的判定为准，不以这个数为准。

## 验收对照

| 需求点（§1 处置） | 判据 | 判断人 |
|---|---|---|
| 读 D12 读不出许可 | 把改后 D12 整条交给一个没读 §1 的读者，问「我在 §6 写一条手数的『共 14 处』可以吗」；答案必须是「不可以」，且依据出自该条原文 | 那位读者 |
| 许可的对象限定为读数 | 该条写明一条读数 = 怎么量 ∥ 阈值 ∥ 结论三件齐，且容身处只给读数 | 读该条的读者 |
| 手数在任何地方都没有容身处 | 该条点名批档任一段 ∥ 台账 `evidence` ∥ §1 三处 | 读该条的读者 |
| 要指什么，指位置 | 该条给出节名 ∥ 符号 ∥ 原文三形 | 读该条的读者 |
| 三处机读计数点名 | 收口记账行 ∥ 评审 §3 缺陷分级计数 ∥ 集成集对着窗口的收口读数，三处在文中以名出现 | 读该条的读者 |
| 阈值不被本条读成禁止 | D14 的「预先声明预期残留数」被归为阈值，且与读数分开陈述 | 读该条的读者 |
| 两份载体同轮改 | `git diff` 只动这两档的 D12 区域；两份都写有「手数没有容身处」，设计面另有 why，提示词面不指回设计档 | `git diff` + 读两份档的读者 |
| 边界不越 | `persona-engineering.md`、`persona-eng-designer.md` 与 D3 ∥ D18 ∥ D22 一字未改 | `git diff --stat` |

**验收读数（实施轮跑两条）**：① `doc_check(mode:"gate", docs=["thincoder-core/prompts/discipline-engineering.md","docs/core/design/DOC-DISCIPLINE.md"])` → 首行 PASS；② 装配 `engineering` scenario 一次，读出的系统提示词里「A hand count is not a reading and has no home anywhere」逐字存在，且与新落盘的 `discipline-engineering.md` 原文逐字相等。

## 集成 delta

zero rows：本批不改任何用例断言的业务可观察结果。判据 = `Get-ChildItem test,thincoder-* -Recurse -Include *.mjs | Select-String -Pattern 'Counted by hand|discardable carrier|D12'` → 无命中，`test/` 下无一档读提示词正文。`test/RTM.md` 没有被改写的用例、没有被删除的用例、也没有新增用例。

## 关键决策

1. **改 D12 本身，不另加一条**——病根是许可句没点明对象是读数；另加一条会留下两块牌子（D2），而原文照旧能读成许可。否掉的替代：在 `persona-engineering.md` 的批档书写面另加一条（§1 边界已裁掉）。
2. **设计面与提示词面同轮改**——依据 D11 的「同一条 D 在两处各有一份，改一条就同轮改两处」；只改提示词面，设计档留着同一句许可，下一个人读设计档照旧读成许可。否掉的替代：只改 `discipline-engineering.md`。
3. **排除写成「手数没有容身处」，不靠相邻禁止句**——§1 的检验标准是「还能不能被读成许可」。否掉的替代：把原来的 `Counted by hand is not a reading` 加粗了事。
4. **阈值与三处机读计数单列点名**——不点名，下一个读者会把收口记账行这类当成本条禁止的东西删掉；阈值不单列，D14 的预先声明数被读成禁止。
5. **不改 D3 ∥ D18 ∥ D22 ∥ `persona-*`**——§1 边界；D3 管「写了数就让清单跟上」，不写手数即不触发。

## 上抛项

- [上抛·知会] 本批同时改了设计面 `docs/core/design/DOC-DISCIPLINE.md` §1 D12。§1 处置只点名了 `discipline-engineering.md`；改设计面是 D11「改一条就同轮改两处」强制的——不改，那份档里的同一句许可仍在，下一个人读它照旧读成许可。请主 agent 确认这一档在批准范围内。
- [上抛·知会] §1「判据」表把 D12 列为「已禁止手写计数」的既有面（原句 `Counted by hand is not a reading`）。盘上实况是：那句在，被相邻的许可句压过，读不出结论——本批改的正是它，判据表那行按现文读会显得「无需改动」。§1 写面归主 agent。
- 无待裁项。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「提示词面行长度读数」: "最长一行 285 字符，11 行全部 ≤ 300" vs DOC-DISCIPLINE D15 表行「文档段落长度 \| `doc_check` 的判定」+ D21 "不自己量" |
    | 2 | 🟡 | New | DOC-DISCIPLINE §1 D12「阈值不是读数」"（一段 ≤ 300 字符 …）" vs 同档 §2「不写怎么检查」"判据、阈值、报面句形一律住 `docs/core/design/DOC-CHECK.md`" |
    | 3 | 🟡 | New | §2「集成 delta」"`test/` 下无一档读提示词正文" vs `tiny-mode.test.mjs` "normal.system.includes(\"## Evidence discipline\")" |
    | 4 | 🟡 | New | §2 "两行（`Where it lives` ∥ `Counted by hand`）按新语义改写，其余逐字不动" vs 逐字块 "a reading's only home is a discardable carrier" |
    | 5 | 🔵 | New | DOC-DISCIPLINE §1 D12「为什么」"许可那句不点明对象是读数" |
    | 6 | 🔵 | New | §2 "<§2 模板占位：本批条目（覆盖） / 设计档落点 …>" |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

代码轨评审（D12 条目交付核验）· 对象 = `thincoder-core/prompts/discipline-engineering.md` 的 D12 条目

对象已落盘且与 §2 围栏块逐字相等（11 行，含 `A hand count is not a reading and has no home anywhere`）。同仓扫 `discardable carrier` ∥ `Counted by hand` 的活面只剩该条；设计面 §1「D12 读数住在哪」语义同源。以下为遗留项。

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🟡 | New | D12 标题「a reading: a command's output, never transcribed」vs 同条「so it is transcribed, not counted.」——同一动词承担禁止义与许可义 |
| 2 | 🟡 | New | D12「To point at something, point at the place」重述 D19「never point by line number」的同一补救面，枚举不同（D12 多 `symbol`，D19 多 `heading`），与 D2「a mechanism is described in detail in exactly ONE place」相磨 |
| 3 | 🟡 | New | D12「Counts the rules themselves require stay written」为三处闭枚举，而同档仍有「eleven entry tools」（写门参数节）·「Twenty-three doc-update disciplines」（同节导语）·「Four things do not wait for the closeout」·「The three that die」；只有「a number the rule itself fixes stays written」能兜，边界未写 |
| 4 | 🟡 | New | §2「两行（`Where it lives` ∥ `Counted by hand`）按新语义改写，其余逐字不动」vs §1 所记旧句「the only legal home is a discardable carrier」、「…and the command output」与落盘「a reading's only home …and that command's output」——许可句同轮被改写，属第三处 |
| 5 | 🟡 | New | 「## §5 实施记录（eng-coder）」段无正文，§2「验收读数（实施轮跑两条）」的两条读数（gate 首行 ∥ 装配逐字相等）在盘无处可查；协调项，§5 是 eng-coder 的笔 |
| 6 | 🔵 | New | D12「not a batch-record segment, not ledger `evidence`, not §1」——三处容身地中两处带档名，第三处为裸节号（D4：指针写明目标档与节） |

VERDICT: pass
计数：🔴 0 · 🟡 5 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

本批由用户开批，环节如下，均为用户原话：

- **开批与整批放行**：「你能在提示词里检查一下，到底还有哪些地方要求写这些计数，或者干脆加一个约束，没事儿别瞎几把写计数，写了就会造出无穷无尽的麻烦。」——据此在 §1 登记 `自动推进` 行，覆盖本批的派生设计席 ∥ 发评审 ∥ 派实施 ∥ 收口。
- **落点修正**：「你最好认真去读内容，别瞎几把靠grep搜词了，每次都查不全！」——据此把 §1「处置」的落点从「另加一条」改为「改 D12 本身」，理由见 §1 修订后的处置节：旧落点会让 D12 原文照旧被读成许可。
- **设计批准**：一轮设计评审 pass（🔴 0），据此批准规格并派实施。
- **收口指令**：「收口啊！」——据此执行本批收口。

一句判据：授权是批级一次性授权，approval gate 由它覆盖，未再逐步请示。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付内容

- **落盘一档**：`thincoder-core/prompts/discipline-engineering.md` 的 D12 条目（`12. **D12 a reading…` 起 11 行）整条替换为 §2「提示词面改后逐字」围栏块。删三行（旧许可句 ∥ 旧 `Counted by hand is not a reading` ∥ 旧 `Where it lives`），增七行（许可句把对象写死为读数 ∥ 手数无容身处 ∥ 指位置 ∥ 阈值非读数 ∥ 规则强制计数两行 ∥ `Where it lives` 改写）；`What a reading led to` ∥ `A reading carries its moment` ∥ `Why there` 三行逐字未动。
- **设计面** `docs/core/design/DOC-DISCIPLINE.md` §1「D12 读数住在哪」由设计席本批落盘，本席只读核验、未写（该档笔在设计席，D1）。

### 读数（命令 + 结果；数值住这里，不住 §2）

| # | 量法（命令 ∥ 工具） | 阈值（规则本身） | 结论（关系句） |
|---|---|---|---|
| 1 | `node` 读 §2 围栏块与盘上 D12 条目逐行比对 | 逐字相等 | `VERBATIM EQUAL (spec vs file slice): true`，11 行全等 |
| 2 | `node` 调 `thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt('engineering','engineering')` | §2「验收读数」② 逐字存在 ∥ 与盘上原文相等 | 提示词全长 224081 字符；`A hand count is not a reading and has no home anywhere` 出现 1 次；§2 围栏块整块 `includes` = true；`warnings` = `[]` |
| 3 | `doc_check(mode:"gate", docs=["thincoder-core/prompts/discipline-engineering.md","docs/core/design/DOC-DISCIPLINE.md"])` | 首行 = `PASS` | `DOC-CHECK GATE: PASS` |
| 4 | 同一 gate 的**失败侧**：先放一条 4 空格缩进、400+ 字符的行，再换一条不缩进、带 `docs/core/nonexistent-probe-file.md` 与行号的探针行 | 探针应被拒 | 前者仍 PASS、后者 `DOC-CHECK GATE: REFUSED` 并同时命中「用行号做锚」与「这个档不存在」⇒ gate 确在判本批变更区。前一条不红的原因在 `thincoder-core/doc-check/paragraph.mjs` 的 `structuralExclusionLines`：列表项与其缩进续行整行排除，不入长度判据——即 D 清单的长度由规则文本自述担保，不由尺子判。两条探针已删净（`TEMP-PROBE` 在盘 0 次） |
| 5 | `node` 逐行读 `line.length`（D12 条目各行） | 300（`doc_check` 常量，非本席设） | 最长一行 246 字符；但见第 4 行——该条目的行本就在长度判据的排除面上，故这个数只作写作用，不当门槛读数 |
| 6 | 全仓 `*.mjs` 扫 `Counted by hand\|the only legal home\|D12 a reading\|no home anywhere`；`**/*.md`（除批档）扫 `Counted by hand\|the only legal home` | §2 集成 delta 判据 = 零命中 | 两面均 0 命中 ⇒ 无单测 ∥ 快照读该条正文，本批无测试需跟进 |
| 7 | `git diff b92b043… -- <两档>` | 只动 D12 区 | 提示词面单 hunk `@@ -443,9 +443,13 @@` 全落 D12；设计面单 hunk 全落 §1 D12；`persona-engineering.md` ∥ `persona-eng-designer.md` 本席未触碰；D3 ∥ D18 ∥ D22 不在任何 hunk 内 |

### 决策与披露

| 项 | 处置 | 理由 |
|---|---|---|
| 提示词面正文 | 按 §2 逐字块整条替换，一字未改 | 任务书给的就是逐字块；自行润色即设计变更 |
| 设计面 D12 | 只读核验，未写 | 写权在设计席（D1），且盘上已落 |
| 出列改动 | 无 | 本席本轮只写一档；设计面属设计席、在 §2 受影响文件表内 |
| 单测档 | 不建（§2 已裁不建 `2026-11-18-no-hand-counts.test.mjs`） | 单测断言不住提示词正文；本批唯一可观察结果就是两档正文 |
| 集成集 | zero rows，`test/RTM.md` 未改写 ∥ 未删 ∥ 未增 | 本批不碰任何用例断言的业务可观察结果 |
| 过程中写过的临时行 | 两条探针行，已删净并复验 | 用作 gate 的失败侧读数；不留在盘上 |

### 审计与评审轮次、终态

- **审计轮 1（`explore` 只读差异审计）**：`VERDICT: no divergence`。八条验收对照逐条判 met，另查三项（出列档 ∥ 是否还能读出许可 ∥ 两份载体说法是否一致）均 none。它同时指出 §5 当时为空——即本节所补。
- **评审轮（advisor 代码轨，绑定本批档）**：`VERDICT: pass`，计数 🔴 0 · 🟡 5 · 🔵 1 · 未标 0（全文见 §3 轮次 2）。六条全落在 §2 的逐字块与设计面正文上，**没有一条指本席可改的落笔**——改它们就是越过逐字块，故一条未改、原样上抛。
- **修正轮 = 0**（逐字块不改；本轮由本席补上的只有 §5 本身）。**终态：`clean`（converged）**。

**上抛·待裁（给主 agent）**——§3 轮次 2 的六条全在 §2 逐字块或设计面正文上，本席照逐字块落盘、一套未改：

- 第 1 条：条头 `never transcribed` 与条内 `so it is transcribed, not counted` 一词承担两义。
- 第 2 条：D12 重述 D19 的指针面，与 D2「一处详述」相磨。
- 第 3 条（最实）：准入计数写成三处闭枚举，同档 `eleven entry tools` ∥ `Twenty-three doc-update disciplines` ∥ `Four things do not wait for the closeout` ∥ `The three that die` 未归类——§2 关键决策 4 自己写明「不点名，下一个读者会把它当本条禁止的东西删掉」。
- 第 6 条：`not §1` 是裸节号，D4 要求写明档名与节。
- 第 4 条：§2 说「两行改写」，实际第三处（许可句）同轮也改了；待设计席改 §2，或由 §6 记。
- 第 5 条：已由本节关闭（§5 原本为空）。
- **请裁**：第 1 ∥ 2 ∥ 3 ∥ 6 走「照落 + 余量记账」，还是开一条改逐字块的设计变更（设计席改写后本席重落）。

**落地核对：无**

## §6 验证与收口（父代理）

### 核验（主 agent 自读，不采信 §5 的对照表）

命令 `git diff b92b043 -- thincoder-core/prompts/discipline-engineering.md`，逐 hunk 读过。

结论：单 hunk，全落 D12 条目。三行删除（旧许可句 ∥ 旧 `Counted by hand is not a reading` ∥ 旧 `Where it lives`），七行新增。核到的三处关键语义：

- 许可句的对象被写死：`a reading's only home is a discardable carrier — the batch record (any segment) and that command's output`。
- 手数无容身处被写死：`A hand count is not a reading and has no home anywhere: not a batch-record segment, not ledger evidence, not §1`。
- 阈值与规则强制计数被点名留下：`A threshold is not a reading` 与 `Counts the rules themselves require stay written`（收口记账行 ∥ 评审 §3 分级 ∥ 集成集窗口读数）。

判定：**病根面已改到**——D12 原文再不能被读成「批档里写什么数都行」。设计面的 `docs/core/design/DOC-DISCIPLINE.md` §1 同条由设计席本批落盘，实施席只读核验、未写。

### 六条发现的裁定

§3 轮次 2 的六条，逐条：

| # | 处置 | 说明 |
|---|---|---|
| 1 条头/条内 `transcribed` 一词两义 | 记债 | 要改已批准的逐字块，属设计语义变更 |
| 2 重述 D19 指针面、与 D2 相磨 | 记债 | 同上 |
| 3 准入计数写成闭枚举、漏同档其余计数 | 记债（**最实**） | 照本条读法，下一个读者会把 `eleven entry tools` ∥ `Twenty-three doc-update disciplines` ∥ `Four things do not wait for the closeout` ∥ `The three that die` 当作本条禁止的东西删掉——§2 关键决策 4 自己就写明了这个风险 |
| 4 §2 说「两行改写」，实际第三处也改了 | 本节记录 | §2 是设计席的笔且已冻结，不追改；此处留档 |
| 5 §5 原本为空 | 已关闭 | 实施席本轮补上了 §5 |
| 6 `not §1` 是裸节号，D4 要求写明档名 | 记债 | 随第 1 ∥ 2 条同批处理 |

一条判据：这六条全部落在**已批准的逐字块或设计面正文**上，实施席照逐字块落盘、一条未改，是对的——改它们就是越过任务书自己改设计。

### 文档门

`doc_check(mode:"gate")` over 本批改动区 = PASS。实施席另跑了失败侧探针（带行号锚与不存在的档名），gate 如期 REFUSED，证明它确在判本批变更区而非空转。

### 测试面

本批零代码档，无单测文件（§2 已裁不建）。集成集 zero delta，`test/RTM.md` 未改写 ∥ 未删 ∥ 未增。报告行：**本批未经集成测试验证，母会话侧收口运行为唯一集成测试运行**——本批可观察结果是两档正文，无业务可观察结果可断言。

### 债务

**本批新债 2 条 + #2561 #2562**

- `#2561`：D12 准入计数闭枚举漏项 ∥ 条头与条内 `transcribed` 一词两义 ∥ 重述 D19 ∥ 裸节号，四条一并——都要改已批准设计档的逐字块，属设计语义变更。
- `#2562`：`PORTABILITY.md` F14「整批指令不替代批准门」与同档 §4「推进是默认」未写明分层（批入口 vs 批内各步）——出自 #2559 的线索，登记在此。

两条均 `trigger = 条件`，各自写明复启条件；不在本批收口时结算。
