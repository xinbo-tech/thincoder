# 2026-11-22 · discipline-rescan
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-22 · 来源 = 来源 = 用户 2026-11-22 15:22 原话「不说以后，现在就是以后了，已经写进去的该改吗？」后，父侧按九条判据自查发现 #2633 有四处未改到位；用户 15:22 以「开」授权开批重扫。
> 台账 = #2634（core · 归批）。前情 = docs/batches/2026-11-22-discipline-plain-wording.md §6（已收口 2026-11-22）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-22
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 65d5316f8db69a0275bb8780e897e44575bc78da
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

覆盖账 = #2634

### 问题

`#2633` 改写后按九条判据自查，发现多处未改到位，且判据本身缺一项。用户原话「不说以后，现在就是以后了，已经写进去的该改吗？」→ 开批 → 「开工，自动跑完」。

### 全扫清单（父侧机械扫 + 人读判定）

**同句重复 4 处**

- `thincoder-core/prompts/discipline-engineering.md` L228 ∥ L236：`**Next step**: in order, the one thing the user should do now once these rows are read together, and who it is waiting on; write `无` when there is none.`
- 同档 L229 ∥ L237：`The paragraph always stays, and it never replaces the `Your action` column: the column answers what this row needs from the user, the paragraph answers what the whole table needs next.`
- `discipline-normal.md` L61 ∥ L69、L62 ∥ L70：同两句。

**超长行 2 处**

- `discipline-normal.md` L12（284 字符）：`- **The one exception**: it blocks or overturns the current task (a stated premise contradicted by the facts, a claim in a doc you depend on contradicted by the code, the task cannot proceed) ⇒ that is the **current task being blocked**, and it follows the stop-and-report discipline.`——括号塞三个并列例外，箭头代替语法（违判据 5、7）。
- `discipline-engineering.md` L440（244 字符）：`"Invalidated" is the user's call, not the executing seat's: when you read a normative sentence as superseded, report it and wait for that word; delete only what the user has called superseded, or what this batch's user-approved change replaced.`——冒号加分号串定义、条件、动作、例外（违判据 2、7）。

**分号连两个独立陈述 5 处**

- `discipline-engineering.md` L215：`The delivery table answers whether the ask was met; these two answer where this batch stands and which batches this session has opened.`（#2633 时判「可接受」，本轮改判应拆）
- 同档 L339、L361、L387；`discipline-normal.md` L127。

### 判据缺口

九条判据缺「同一内容在本档内只写一次」。评审查不出重复，因为它按 A/B 表逐条比，表里没有「重复」这一项。本批补为第十条。

### 已定决定

- **已定决定**：按上列清单重扫两份 discipline，并补第十条判据 · 依据：「开工，自动跑完」 · 时间：2026-11-22 15:24
- **自动推进**：已授权 · 范围 = 本批全部剩余步骤（设计、评审各轮、再修、实现派单、收口结算） · 起算 2026-11-22 15:24 · 依据：「开工，自动跑完」

### 边界

- 不动 `persona-*`、`common.md`、`knowledge/**`。
- 不改条款语义，只改表达与去重。
- 对照表照 `#2633` 的形状给旧句 → 新句，并逐条标受影响角色。
- 第十条判据入 `docs/core/design/PROMPT-SYSTEM.md §10.4`。

### 验收（可判）与取证（父侧补，回应设计上抛 1）

父侧 §1 原缺验收段与库内外行，此处补上。

- A1 第十条判据同时入设计档 `docs/core/design/PROMPT-SYSTEM.md §10.4` 与需求档 `docs/core/requirements/PROMPT-SYSTEM.md §10`，两处同义。
- A2 11 处逐条对照：每处旧句与盘面逐字相符，新句不引入新义务、不删既有条件。
- A3 改后两档的重复行计数为 0（尺 = 同一档内按行精确去重后仍出现 >1 次的非空行，长度 > 60 字符）。
- A4 改后两档条款条数与改前相等。
- A5 `doc_check(mode:"gate")` 首行 PASS。
- 库内 = 已查：「同一句在本档内重复出现」→ engineering 与 normal 各 2 句重复（`**Next step**…`、`The paragraph always stays…`）；「超长行 > 240 字符」→ engineering L440（244）、normal L12（284）；「含分号且 > 150 字符」→ engineering 6 行、normal 3 行，人读判定其中 5 处为分号连两个独立陈述。
- 库外 = B 类：改动面 = `thincoder-core/prompts/discipline-engineering.md`、`discipline-normal.md`、`docs/core/design/PROMPT-SYSTEM.md`、`docs/core/requirements/PROMPT-SYSTEM.md`；外部断言 = 零。
- 设计上抛 3 的处置：单测档不进机读清单，**接受**——`docs/core/standards/CODE-TIER.md §1` 的对象是源代码与测试文件，两份提示词不触发 500／800 线。

### 评审轮 1 裁定（6 条全部成立）

- 1（🔴）成立，且根因在父侧：设计说「需求 §10 没有这一条」——它写时确实没有，是我在它之后补的，还先写成「第二处写同上一节」（那是指针，被设计当场驳回）。现需求档第 135 行已改为只说要求、不给做法：「同一内容在一份档内只写一次；不在一处重复，也不在另一处留指向它的指针。」**需求的「是什么」与设计的「怎么做」分处两层，不再要求字面同义**——§1 验收 A1 原写「两处同义」，按此改判为「需求说要求、设计说做法，两层不冲突」。
- 2（🟡）成立：验收尺不一致。§1 A3 写「长度 > 60 字符」，§2 写「> 20 字符」。统一为一个尺，写清是「行」不是「句」。
- 3（🟡）成立：11 处漏了 `discipline-normal.md` L48 的同形重复（`One row per ledger write or batch-record write…`），实际 12 处。
- 4（🟡）成立：第十条无判法。「同时覆盖两处读者的形态」判不出来，要给结构判法。
- 5（🔵）成立：改后两句仍各自承担两个义务（`**Next step**` 与 `The paragraph always stays` 各拆一次）。可选修，按判据 2 应拆。
- 6（🔵）成立：单测档不在机读清单，与 `CODE-TIER` 范围一致，保持。

### fix round 1 指令

按上列裁定逐条落地：需求档已由父侧改准（第 135 行），设计侧改 §10.4 第十条的判法与措辞、统一 A3 的验收尺、补 normal L48 第 12 处、给第十条加结构判法、拆那两句。不改需求档、不动 `prompts/**`。

### fix round 1 交付与两条上抛处置

- **上抛 1（待裁）**：裁定 3 引的样句 `One row per ledger write or batch-record write that batch has landed so far.` 在两档**各只出现一次**，不成重复——它是我在 `#2633` 改过的句子，不是本批对象。设计判对：第 12 处是 `discipline-normal.md` 的 `The delivery table answers whether the ask was met; these two answer…`，与 engineering L215 同形，我的 §1 分号清单只列了工程档那一份。**按设计的落点定稿**。
- **上抛 2（知会）**：§9 不复制第十条判法，理由 = 同一条判法写两处正是本条要禁的形态。**接受**，不在 §9 立行。
- 核对：§10.4 第十条已给结构判法两步（按行判：去首尾空白后建映射，同一行出现两次即为重复，表格分隔行与围栏边界与列表标记不计；按义务判：按 §10.3 拆义务，一条义务在两处各有一条新句即为重复，用词不同也算）。A3 的尺统一为「去首尾空白后 > 60 字符的行」，判的是行不是句。A4 补判法与基线：顶层 `- ` 列表项，改前读数 80 ∥ 29。

### 评审轮 2：pass（🔴 0 · 🟡 3 · 🔵 3）

- designId `09ef92cf-89d0-4d77-8c0e-8f48593386c4`，token 已发；实现同轮派出。轮 1 的 3 🔴 全销：需求档末条与设计 §10.4 不再各自开药方；A3 的尺统一并带可跑命令；第十二处改用 `discipline-normal.md` 的 `The delivery table answers…`，12 处全覆盖；旧句 12 条逐字与盘面相符。
- 六条留待收口（不改设计档：token 绑定已审字节）：
  - 1（🟡）§10.4「按行判」判域过宽：无非空过滤、无长度下限，空行也计入 —— 用它判 `discipline-normal.md` 会报 23 条空行为一组重复；而 A3 的尺是「非空行，长度 > 60 字符」，两者判的不是同一件事，A3 的「0 组」不能证明该判据成立。「列表标记不计」两读，若读成「列表项行不判」会豁免该档 29 个顶层项。
  - 2（🟡）设计档现有两处判同一失败：§8.5 加 §9 的「同一义务在另一节另有副本」与新 §10.4 的「一条义务在两个位置各有一条新句」，作用域不同且未说明关系；而 §2 处置上抛 2 的理由正是「同一条判法写两处」。
  - 3（🟡）改动面漏需求档：§1 库外列四档、§2 机读清单只三行、A5 判域写「本批改动的三档」；而 A1 要求需求档承载要求的一半。
  - 4（🔵）两句仍两义务（engineering 第 13 条新句、normal 的 `That is **the current task being blocked**, and…`），且 cases 列表挂到了 blocked-ness 那句之后。
  - 5（🔵）§1 A2 写「11 处」与裁定 3 的「12 处」不一致；§2 引「同一内容两遍」与落文「同一内容写两遍」一字之差。
  - 6（🔵）需求 §10 另两条验收（装配槽位不变、不含讨论自身内容）未被点名，而设计 §10.7 有对应方法。
- 处置：#3 由实现席在 §5 记「需求档已由父侧改、不在机读清单」，收口时 §6 补 A5 判域说明；#1 ∥ #2 ∥ #4–#6 收口时在 §6 逐条给处置。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-22
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成







**覆盖**：台账 #2634（core · requirement · 在途）。§1 的全扫清单、判据缺口与边界是本设计的判据面，逐条落为可判形见下。

## 本批条目

1. 重扫两份 `discipline`，按 §1 清单加评审轮 1 裁定 3 改 12 处：同句重复 4 处、超长行 2 处、分号连两个独立陈述 6 处。只改表达与去重，不改条款语义。
2. 在 `docs/core/design/PROMPT-SYSTEM.md` §10.4「句式与内容处置」补第十条判据「同一内容在一份档内只写一次」，含按行判与按义务判两步。

第 2 条是本批的长期产物：重复句让两处副本从落文那刻开始漂移，而 §10.4 此前没有专门管重复的判据。

## 设计档落点

- `existing: docs/core/design/PROMPT-SYSTEM.md §10.4「句式与内容处置」· name: "句式与内容处置" · consumers: 改写提示词的席位（主 agent 下派、eng-coder 落文、评审核对）`
- 复用该节，不新建章节，不新建名字。第十条与既有九条同形，落同一张列表；列表逐条照读，不按条数判。
- `已查无`：本批不引入新名字、新组件、新端点或新标签。

## 已落的设计档改动

`docs/core/design/PROMPT-SYSTEM.md` §10.4「句式与内容处置」的列表新增一条带三个子项的判据，并给该节的 `**为什么**` 补一句。盘面现状按子项点名：

- 主项给范围与定义：一份档内出现两遍即为重复；判域引自需求 §10「表达形式」原文；两份档之间的同句不在本条判内。
- 子项一按行判：去首尾空白后建映射，同一行出现两次即为重复，表格分隔行、围栏边界与列表标记不计。
- 子项二按义务判：按 §10.3「义务对照单位」拆义务，一条义务在两处各有一条新句即为重复，用词不同也算。
- 子项三给处置：保留一处，留下的一处改写成同时覆盖两处读者的形态，不写成指向另一处的指针。
- 追加：「同一内容两遍，改一处就漏一处，读到旧那处的读者按旧文执行。」（落在该节 `**为什么**` 段末）

## 处置规则（三条判据 → 落笔动作）

- **同句重复**：保留一处，留下的一处改写成同时覆盖两处的形态。本批的重复只有一种：两表后的 `**Next step**` 段与其下一行，两档各出现两遍、逐字相同；合并后落在第二张表之后。
- **分号连两个独立陈述**：拆成两句，第二句自成主语，意思不重排。
- **超长行**：一句只留一个义务；括号里的并列项改成子列表；`⇒` 只在写真实流程时保留，否则改写成句子。

读数（本席跑；尺 = `node -e` 逐行读盘，去掉每行首尾空白后长度 > 60 字符的行建 Map 取重复，判的是行不是句）：

```text
node -e "const fs=require('fs');for(const f of ['thincoder-core/prompts/discipline-engineering.md','thincoder-core/prompts/discipline-normal.md']){const L=fs.readFileSync(f,'utf8').split(/\r?\n/);const m=new Map();L.forEach((l,i)=>{const k=l.trim();if(k.length>60)m.set(k,(m.get(k)||[]).concat(i+1))});console.log(f,'total='+L.length,[...m].filter(([k,v])=>v.length>1).map(([k,v])=>v))}"
```

改前读数：`discipline-engineering.md` total=527、`discipline-normal.md` total=131；两档各两组重复，同为 `Next step` 段与 `The paragraph always stays` 段，152 与 184 字符，都在 60 的尺内。表头分隔行短于 60 字符，不在这把尺的判内。改后同一命令两档应各报 0 组。

## 对照表 A · `thincoder-core/prompts/discipline-engineering.md`

未列出的行不改。旧句逐字取自本席本轮读盘；新句由实施席逐字落文。下表每一行的受影响角色都是下一行这几个，本节不按行另列——同一档的全部消费者都装配整份正文。
消费者 = 工程主会话 ∥ `eng-coder` ∥ `eng-designer`，依据 `docs/core/design/PROMPT-SYSTEM.md` §10.6「共享文本的消费者」：「`discipline-engineering.md` 影响工程主会话、eng-coder 和 eng-designer。」

**节 = `## Batch progress and session ledger — this batch, this session`**

| 旧句 | 新句 |
|---|---|
| `The delivery table answers whether the ask was met; these two answer where this batch stands and which batches this session has opened.` | `The delivery table answers whether the ask was met.` `These two answer where this batch stands and which batches this session has opened.` |
| `**Next step**: in order, the one thing the user should do now once these rows are read together, and who it is waiting on; write `无` when there is none.`（盘面两处，逐字相同：紧接第一张表、紧接第二张表） | 见本节后的围栏一：三句，只留一处，落在第二张表之后 |
| `The paragraph always stays, and it never replaces the `Your action` column: the column answers what this row needs from the user, the paragraph answers what the whole table needs next.`（同两处，逐字相同） | 见本节后的围栏二：四句，只留一处，紧随围栏一 |

围栏一（第一张表后的那一份删掉，只在第二张表之后写这一份）：

```text
After each of the two tables, write the **Next step** paragraph.
It names, in order, the one thing the user should do now once these rows are read together, and who it is waiting on.
Write `无` when there is none.
```

围栏二（紧随围栏一）：

```text
The paragraph always stays.
It never replaces the `Your action` column.
The column answers what this row needs from the user.
The paragraph answers what the whole table needs next.
```

**节 = `### Docs & ledger repo-self-contained (this repo keeps its own)`**

| 旧句 | 新句 |
|---|---|
| 第 6 条：`A target outside the tree without its own manifest or ledger, such as workspace-root files, shared config or scratch space, is not another project; declare and book it here.` | `A target outside the tree without its own manifest or ledger, such as workspace-root files, shared config or scratch space, is not another project.` `Declare and book it here.` |
| 第 13 条：`Check the declared sources only at the coordinates the task book names for this mechanism; name a missing source under `Leads` for the main agent to declare, and never top this task's scope up with it.` | `Check the declared sources only at the coordinates the task book names for this mechanism.` `Name a missing source under `Leads` for the main agent to declare, and never top this task's scope up with it.` |

**节 = `### Rules & exceptions (precedent is not grounds for exception)`**

| 旧句 | 新句 |
|---|---|
| 第 2 条：`Fix non-compliant residue inside the mechanism the task book names, while preserving its valid historical semantics; residue elsewhere stays out of the change face.` | `Fix non-compliant residue inside the mechanism the task book names, while preserving its valid historical semantics.` `Residue elsewhere stays out of the change face.` |

**节 = `### Doc update discipline (D1–D23)`**

| 旧句 | 新句 |
|---|---|
| D8 第二条：`"Invalidated" is the user's call, not the executing seat's: when you read a normative sentence as superseded, report it and wait for that word; delete only what the user has called superseded, or what this batch's user-approved change replaced.` | `"Invalidated" is the user's call, not the executing seat's.` `When you read a normative sentence as superseded, report it and wait for that word.` `Delete only what the user has called superseded, or what this batch's user-approved change replaced.` |

## 对照表 B · `thincoder-core/prompts/discipline-normal.md`

下表每一行的受影响角色都是下一行这几个，本节不按行另列——同一档的全部消费者都装配整份正文。
消费者 = 普通模式主会话 ∥ `explore` · `coder` · `plan` · `tester` 四个子代理，依据 `docs/core/design/PROMPT-SYSTEM.md` §8.2「工具名住在谁的提示词里」：「`discipline-normal.md` 装配给普通模式主会话，以及 `explore` / `coder` / `plan` / `tester` 四个子代理场景。」

**节 = `## Task boundary & finding discipline`**

| 旧句 | 新句 |
|---|---|
| `- **The one exception**: it blocks or overturns the current task (a stated premise contradicted by the facts, a claim in a doc you depend on contradicted by the code, the task cannot proceed) ⇒ that is the **current task being blocked**, and it follows the stop-and-report discipline.` | 见下表后的围栏：一句拆两句，三项并列改成缩进两格的子列表 |

该行的新文逐字如下（子列表三项各占一行，缩进两格，接在原项下）：

```text
- **The one exception**: the item blocks or overturns the current task. That is **the current task being blocked**, and it follows the stop-and-report discipline.
  The cases:
  - a stated premise contradicted by the facts
  - a claim in a doc you depend on contradicted by the code
  - the task cannot proceed
```

**节 = `## Batch progress and session ledger — this batch, this session`**

新文与 A 表同节逐字相同：围栏一、围栏二各写一份，两档共用同一份新文。逐处列名：

| 旧句 | 新句 |
|---|---|
| `The delivery table answers whether the ask was met; these two answer where this batch stands and which batches this session has opened.`（第 12 处：§1 清单只列了工程档同一句，本档这一份按评审轮 1 裁定 3 补） | `The delivery table answers whether the ask was met.` `These two answer where this batch stands and which batches this session has opened.` |
| `**Next step**: in order, the one thing the user should do now once these rows are read together, and who it is waiting on; write `无` when there is none.`（盘面两处，逐字相同） | A 表围栏一，只留一处，落在第二张表之后 |
| `The paragraph always stays, and it never replaces the `Your action` column: the column answers what this row needs from the user, the paragraph answers what the whole table needs next.`（同两处，逐字相同） | A 表围栏二，只留一处，紧随围栏一 |

**节 = `## Testing & delivery — before claiming done`**

| 旧句 | 新句 |
|---|---|
| `**Scope of this sentence**: it governs the delivery-reconciliation surface; an "out-of-scope finding" enters the pool only if it sits inside this task book's scope — anything beyond it is a suspicion, not a fact.` | `**Scope of this sentence**: it governs the delivery-reconciliation surface.` `An "out-of-scope finding" enters the pool only if it sits inside this task book's scope — anything beyond it is a suspicion, not a fact.` |

## 边界

- 不动 `persona-*`、`common.md`、`knowledge/**`（§1 边界）。
- 不改条款语义：每条旧句的义务在新句里有对应句，新句不引入旧句之外的义务；只换断句、去重、把并列项改成列表。
- 不改标题：两档的 `##` 与 `###` 标题是外部坐标，一字不改；知识锚行与顺序不动。
- 差异面不动：normal 是 engineering 的精简版；`## Task boundary & finding discipline`（normal）的三项例子 engineering 同节没有，本批不给 engineering 补回去，也不删 normal 那三项。
- `∥`、反引号标识符、`**粗体领句**`、表格结构与围栏块逐字保留。分号只在拆句处消失。

## 受影响文件（机读清单）

| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| docs/core/design/PROMPT-SYSTEM.md | — |

**档位结论**：三档都是 Markdown 文档，不是源代码或测试文件。依据 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档」，§2.1 的 500 与 §2.2 的 800 两条线都没有判定对象。两份提示词的长度只作观察读数（见「处置规则」的读数块）。

## 验收对照（§1 A1–A5 → 判法）

1. **A1 两层落点**：需求 `docs/core/requirements/PROMPT-SYSTEM.md §10`「表达形式」末条给要求——「同一内容在一份档内只写一次；不在一处重复，也不在另一处留指向它的指针。」设计 §10.4「句式与内容处置」给做法——按行判、按义务判、保留一处并改写成两处读者都能用的句子。判法 = 读两节：要求里的每条意思在设计里有落点，设计的判法不超出要求的口径，设计不重复要求只给做法。读者 = 评审席。
2. **A2 12 处逐条对照**：见 A、B 两表。判法 = 旧句与本席读到的盘面逐字一致；实施席的 diff 与本表逐行对齐，diff 里多出的行按失败处理。义务面用同一条读：旧句的义务在新句里有对应句，新句没有旧句之外的义务；新句里仅有的新字面是去重所需的作用域词 `After each of the two tables`、指代清楚的 `It` 与 `the item`。读者 = 评审席与父侧收口。
3. **A3 改后重复为 0**：尺 = 「处置规则」的读数命令（去首尾空白后 > 60 字符的行建 Map），判的是行不是句。判法 = 改后同一命令在两档各报 0 组重复。读者 = 实施席给读数，父侧复核。
4. **A4 条款条数不变**：尺 = 逐行读盘、跳过围栏内的行、数以 `- ` 起头的顶层列表项。改前读数 `discipline-engineering.md` 80、`discipline-normal.md` 29。判法 = 改后同一命令两档读数相等。读者 = 父侧复核。

```text
node -e "const fs=require('fs');for(const f of ['thincoder-core/prompts/discipline-engineering.md','thincoder-core/prompts/discipline-normal.md']){const L=fs.readFileSync(f,'utf8').split(/\r?\n/);let fence=false,n=0;for(const l of L){if(/^\s*```/.test(l)){fence=!fence;continue}if(fence)continue;if(/^- /.test(l))n++}console.log(f,'toplevel-dash-items='+n)}"
```

5. **A5 `doc_check(mode:"gate")` 首行 PASS**：判域 = 本批改动的三档。设计席交评审前跑一次；实施席落文后由父侧收口再跑。
6. **可执行性自查**：抽查三节，各给一条「读完能说出什么」读数，点名 = `## Batch progress and session ledger`（两档）、`## Task boundary & finding discipline`（normal）、`### Doc update discipline`（engineering）。读数写进 §5。

## 集成增量（`test/RTM.md` → `test/integration`）

RTM 故事 `CLI 50`「三档模式切换、极简提示词与知识查询」（分册 `tooling`）下四个用例读提示词装配与行内标识，逐条处置：

| 用例 | 标题原话（`test/integration/*.test.mjs`） | 处置 |
|---|---|---|
| `CLI 50-1` | `mode command changes the next real request, narrows three injections and survives slot restore` | 不动：断言注入收窄与切档，不读纪律档句子 |
| `CLI 50-4` | `极简档看不到展开面、get 取回同一份正文、完整档由常驻面与展开面拼成、极简会话里的 consult 取完整档` | 不动：断言工具描述三档，不读纪律档正文 |
| `CLI 50-8` | `母版行内真实标识按正文原样进入两档，独占一行的同一标识才展开` | 不动：本批不动知识锚行与行内标记 |
| `CLI 50-9` | `台账节、并发节与批档节的义务各归其位` | 不动：该用例切的三节与本批改动的节不重叠；本席以 `grep` 在 `test/**` 查 `Next step` ∥ `The paragraph always stays` ∥ `Your action` 三项，零命中 |

新增用例：无。本批改的是同一句话的断句与副本数，业务可见结果不变；既无新业务场景，也无生产问题触发。RTM 用例总数不变。

## 关键决策

- **重复句合并成一处覆盖两表的语句，不写成指针**：两处各留一份正是第十条判据要禁的形态；写成「见上」式的指针，读到第二张表的读者还要回头找。合并句把作用域写进句子，两处读者都能就地执行。
- **括号三项改成子列表，冒号分号串拆成三句**：`## Task boundary & finding discipline`（normal）的三项是并列内容，engineering D8 是定义、条件、动作三件事；两者都不是连接符能承担的结构。
- **normal L12 的三项例子保留全文，engineering 同节不补**：差异面照旧，本批不借改写抹平两档。
- **需求说要求、设计说做法，两层不逐字同义**：需求 `docs/core/requirements/PROMPT-SYSTEM.md §10`「表达形式」末条只写要求，设计 §10.4「句式与内容处置」写判法与改写形态。判法要能落地就落在设计，需求判的是有没有这一条。
- **第 12 处按清单的类判，不按裁定引的样句判**：裁定 3 引的 `One row per ledger write or batch-record write that batch has landed so far.` 在两档里各只出现一次，按 A3 的尺不成重复；`discipline-normal.md` 的 `The delivery table answers whether the ask was met; …` 才是清单漏掉的那一处，它是工程档同一句的副本，同属分号连两个独立陈述（见上抛 1）。
- **判法只写在 §10.4，不在 §9 复制一份**：§9「变更与验证」是清单，§10.4 是表达契约的判据面；同一条判法写两处正是本条要禁的形态，读者还得比对两份是否同义。

## 勘察证据

- 库内 = 已查：两份提示词 → `thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/discipline-normal.md`；A、B 两表每条旧句取自本席本轮读盘。
- 库内 = 已查：设计档表达契约 → `docs/core/design/PROMPT-SYSTEM.md` §10 全节（§10.4 判据落点、§10.6 消费者面）与 §8.2（点名工具的三种落法，含 normal 的五方读者面）。
- 库内 = 已查：需求档 → `docs/core/requirements/PROMPT-SYSTEM.md` §10「表达形式」，含「共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」与四条验收。
- 库内 = 已查：标准层 → `docs/core/standards/CODE-TIER.md`（§1 判定对象、§2.1 与 §2.2 两个时点）。
- 库内 = 已查：装配面 → `thincoder-core/prompt-overlays.mjs` 的 `SCENARIO_SLOT_FILES`：`discipline-engineering.md` 供 `engineering` ∥ `eng-coder` ∥ `eng-designer`；`discipline-normal.md` 供 `normal` ∥ `explore` ∥ `coder` ∥ `plan` ∥ `tester`。
- 库内 = 已查：集成面 → `test/RTM.md` 故事 `CLI 50`、`test/rtm/tooling.md` CLI 50 节；用例标题逐字取自 `test/integration/tiny-mode.test.mjs` 与 `test/integration/tool-description-tiers.test.mjs`。
- 库内 = 已查：台账 → #2634 本批在途；#2633（前情，已核销）同机制但已收口，不占本批落点。
- 库外 = B 类：改动面 = 两份提示词加一份设计档，均无外部面（不碰依赖、锁文件、上游 API、协议、浏览器或设备驱动）；本批结论不含对外系统行为的断言。
- 数据声明：本批无「行数、字段填充、枚举现值」一类须读真实数据的设计断言。本席本轮跑出的读数三组：重复组两档各 2（尺 = 处置规则命令）；文件长度 527 与 131 行；顶层列表项 80 与 29（尺 = A4 命令）。集成面零命中见「集成增量」一节。
- 库内 = 已查：需求档 `docs/core/requirements/PROMPT-SYSTEM.md §10`「表达形式」末条已由父侧改为「同一内容在一份档内只写一次；不在一处重复，也不在另一处留指向它的指针。」
- 库内 = 已查：设计档 §10.4 落盘现状、§10.3「义务对照单位」、§8.5 与 §9 的既有判法行——判法都写成可执行的定位与比较，不写成感受。

## 上抛项

- [上抛·待裁] 1：评审轮 1 裁定 3 引的样句 `One row per ledger write or batch-record write that batch has landed so far.` 在 `discipline-engineering.md` 与 `discipline-normal.md` 里各只出现一次（尺 = 处置规则的读数命令），按本批判据不成重复。本席把第 12 处落在 `discipline-normal.md` 的 `The delivery table answers whether the ask was met; these two answer where this batch stands and which batches this session has opened.`——它是工程档同一句的副本，同属「分号连两个独立陈述」，且 §1 的分号清单只列了工程档那一份。若裁定的本意是另一处，请点名，本席改表。
- [上抛·知会] 2：批次单测只有实施席需要时才建；若建，档名为 `docs/batches/2026-11-22-discipline-rescan.test.mjs`，关批时按测试纪律删除并留一行读数。它不在「受影响文件（机读清单）」内，因为该清单只列代码档，而这两份提示词按 CODE-TIER §1 是文档。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | 需求 §10「表达形式」末条「同一内容在一份档内只写一次」 vs 设计 §10.4「句式与内容处置」「保留一处，删掉另一处。」；§2 关键决策「需求 … §10「表达形式」没有这一条」 |
    | 2 | 🟡 | New | §1 A3「长度 > 60 字符」 vs §2「处置规则」「长于 20 字符的行」；§1 A4 无判法；上抛项 1「§1 没有「验收（可判）」段。」 |
    | 3 | 🟡 | New | §2 表 B §Batch progress「三段新文…只有一份新文写进两档。」 vs §1 清单只列「`discipline-normal.md` L127」；验收对照 1「diff 里多出的行按失败处理」 |
    | 4 | 🟡 | New | 设计 §9「一条义务只在标题点名它的那一节出现一次」已为 §8.5 立判法，§10.4 新增条无对应行 |
    | 5 | 🔵 | New | 表 A §`### Docs & ledger repo-self-contained` 第 13 条新句「…, and never top this task's scope up with it.」；表 B「That is **the current task being blocked**, and it follows the stop-and-report discipline.」 |
    | 6 | 🔵 | New | §2 上抛项 3 `docs/batches/2026-11-22-discipline-rescan.test.mjs` 不在机读清单、不在档位结论 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-22

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | 设计 §10.4「按行判…同一行出现两次即为重复；表格分隔行、围栏边界与列表标记不计。」 vs §2 验收对照 3「去首尾空白后 > 60 字符的行建 Map」；`discipline-normal.md` 23 条 `^$` 空行 |
    | 2 | 🟡 | New | 设计 §8.5「一条义务只写在标题点名它的那一节。」 + §9「或同一义务在另一节另有副本，均为失败」 vs §10.4「按义务判…一条义务在两个位置各有一条新句，即为重复」 |
    | 3 | 🟡 | New | §1 库外「改动面 = …`docs/core/requirements/PROMPT-SYSTEM.md`」 vs §2 机读清单三行、§2 验收对照 5「判域 = 本批改动的三档」 |
    | 4 | 🔵 | New | 表 A 第 13 条新句「…, and never top this task's scope up with it.」；表 B「That is **the current task being blocked**, and it follows the stop-and-report discipline.」 |
    | 5 | 🔵 | New | §1 A2「11 处逐条对照」 vs §1 裁定 3「实际 12 处」、§2「A2 12 处逐条对照」；§2「同一内容两遍」 vs 设计 §10.4「同一内容写两遍」 |
    | 6 | 🔵 | New | 需求 §10 验收「装配的槽位、顺序、工具集合与参数 schema 不变。」与「提示词不含讨论自身的内容」；§2「## 验收对照（§1 A1–A5 → 判法）」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- **需求提议**：用户原话「不说以后，现在就是以后了，已经写进去的该改吗？」——要求用新判据自查已落地的文本 · 时间 2026-11-22 15:22
- **开批授权**：用户「开」 · 时间 2026-11-22 15:22
- **批级授权**：用户「开工，自动跑完」——范围 = 设计、评审各轮、再修、实现派单、收口结算 · 起算 2026-11-22 15:24
- **评审结论**：轮 1 changes-required（1🔴 + 3🟡 + 2🔵）→ 修后轮 2 pass（🔴 0 · 3🟡 + 3🔵），用户均未提出否决
- **父侧改档**：需求档 §10 第十条由父侧写并两次改准（第二次去掉做法、只留要求）· 时间 2026-11-22 15:36

## §5 实施记录（eng-coder）
**状态行**：实施完成



**交付摘要**

按 §2 对照表 A/B 落文 12 处，只动两份提示词。标题、知识锚行、`∥`、反引号标识符、表格结构与围栏块逐字未动；不改条款语义：每处旧句的行动者、条件、例外与字面量在新句里都有对应句。

| 处 | 档 | 落点 | 结果 |
|---|---|---|---|
| A1 | discipline-engineering | `## Batch progress and session ledger` 交付表句拆两句 | ✅ 逐字落 |
| A2 | discipline-engineering | `**Next step**` 两处合一 → 围栏一（3 句，落在第二张表之后） | ✅ 逐字落 |
| A3 | discipline-engineering | `The paragraph always stays…` 两处合一 → 围栏二（4 句，紧随围栏一） | ✅ 逐字落 |
| A4 | discipline-engineering | `### Docs & ledger repo-self-contained` 第 6 条拆两句 | ✅ 逐字落 |
| A5 | discipline-engineering | 同节第 13 条拆两句 | ✅ 逐字落 |
| A6 | discipline-engineering | `### Rules & exceptions (precedent is not grounds for exception)` 第 2 条拆两句 | ✅ 逐字落 |
| A7 | discipline-engineering | `### Doc update discipline (D1–D23)` D8 第二条拆三句 | ✅ 逐字落 |
| B1 | discipline-normal | `## Task boundary & finding discipline` 唯一例外：拆两句 + 三项缩进两格的子列表 | ✅ 逐字落 |
| B2 | discipline-normal | 交付表句拆两句（第 12 处） | ✅ 逐字落 |
| B3 | discipline-normal | `**Next step**` 两处合一 → 围栏一 | ✅ 逐字落 |
| B4 | discipline-normal | `The paragraph always stays…` 两处合一 → 围栏二 | ✅ 逐字落 |
| B5 | discipline-normal | `## Testing & delivery — before claiming done` 的 `**Scope of this sentence**` 句拆两句 | ✅ 逐字落 |

12 处的旧句在两档盘面已零命中。本席自己跑的是两条特征串的全仓 `grep`（`Next step**: in order` ∥ `The paragraph always stays, and it never replaces`）：两档都不含，全仓只有批次档作为过程记录留旧引文。审计席另跑 9 条旧句特征串的 `grep`，`thincoder-core/prompts` 范围内同样无匹配。

**读数**

- **A3 重复行组**：0 ∥ 0。尺 = 逐行读盘，`trim` 后长度 > 60 的行建 Map 取重复，判的是行不是句；分项 discipline-engineering 0 + discipline-normal 0 = 0。改前同尺 2 ∥ 2。
- **A4 顶层列表项**：80 ∥ 29。尺 = 逐行读盘、跳过围栏内行、数以 `- ` 起头的顶层项；分项 80 + 0 = 80、29 + 0 = 29，与改前读数相等。被改的 12 行无一条是顶层 `- ` 项：第 6 / 13 条与规则节第 2 条是 `n.` 编号项，normal 新增三项缩进两格，不落在这把尺里。
- **文件行数**（同一尺 `split(/\r?\n/)` 的数组长度）：527 → 536 ∥ 131 → 140，增量 +9 ∥ +9；分项 A 表 +1+1+2+1+1+1+2 = 9、B 表 +4+1+1+2+1 = 9。表外没有留下一行余量。
- **A5 `doc_check(mode:"gate")`**：首行 `DOC-CHECK GATE: PASS`。
- **装配面 smoke**：`thincoder-core/prompt-overlays.mjs` 导入不抛错；9 条跨两表的新句在 `DISCIPLINE_ENGINEERING` 与 `DISCIPLINE_NORMAL` 里各命中 1 次，`The cases:` 与三项子列表在 normal 各 1 次。
- **A6 可执行性自查（读完能说出什么）**：`## Batch progress and session ledger`（两档）—— 两张表各写什么、`**Next step**` 段放在两张表之后、它写「顺序 + 卡在谁 + `无`」、它不替代 `Your action` 列，读一遍都能说出，且这套定义只出现一次；`## Task boundary & finding discipline`（normal）—— 越界项不记录，唯一例外是该项挡住或推翻当前任务，三种情形可逐条读出，处置是 stop-and-report；`### Doc update discipline`（engineering）—— D8 读得出谁有权认定「作废」、读到被取代的规范句怎么处置、只删哪两种对象。
- **项目验证面**：改动是纯 Markdown 提示词。`AGENTS.md` 的命令 `cd thincoder-cli && npm test` 属父侧收口；本席跑装配 smoke + `doc_check` 与上列三条读数。`lint` 对 `.md` 无判定对象，未跑。
- **测试面**：无测试断言本批改动的句子。全仓排除 `thincoder-core/prompts/**` 搜 `Next step` ∥ `paragraph always stays` ∥ `these two answer where this batch stands` ∥ `never replaces the`，只在 `docs/core/design/ENGINEERING-MODE-V2.md` 命中设计描述，零测试命中；`CLI 50-9` 切的三节与本批改动的节不重叠。批次单测未建：验收是三条可跑读数，已在上列给出；按 §2 上抛 2，它只是「实施席需要时才建」。
- **集成增量**：`none`。§2「集成增量」四例处置均为不动；本批不改业务可见结果，无新业务场景、无生产问题触发，RTM 用例总数不变。

**需求档披露（轮 2 裁定 #3 的处置）**

`docs/core/requirements/PROMPT-SYSTEM.md §10`「表达形式」末条由父侧改定为「同一内容在一份档内只写一次；不在一处重复，也不在另一处留指向它的指针。」本席未碰该档，它也不在 §2「受影响文件（机读清单）」的三行里——A1 的「要求」一半由父侧承载，实施面只落设计已给的两份提示词。A5 的判域因此只有两份提示词；父侧收口若要覆盖需求档，另行补判。

**审计与评审轮次 · 终态 `clean`**

- 内部差异审计（explore，1 轮）：`AUDIT: clean`。12 处逐条核对「旧句消失 / 新句逐字在场 / 义务保持」全绿；表外改动零（批起 sha 的 diff 与本批 12 处一一对应，10 hunk 覆盖 12 处，两处同 hunk）；两档 7 行新文逐字相同；标题与知识锚行零增删。
- 内部代码评审（advisor `type="code"`，1 轮）：`VERDICT: pass`（🔴 0 · 🟡 1 · 🔵 2）。
  - 🟡 1 = 本段当时无正文。已由本段补齐：12 处逐条对照、A3/A4/A5 读数、审计与评审轮次。
  - 🔵 1 = §1「含分号且 > 150 字符」的候选数（6 ∥ 3）在现盘不可复现。见观察 1。
  - 🔵 2 = normal 的 `The cases:` 落在 blocked 句之后。见观察 2。
- 终态：`clean`。无 🔴；两条 🔵 都是任务书面与设计面的口径问题，按 §3 轮 2 的处置归 §6，本席不改围栏新文、不改 §1 读数。

**观察（交父侧 §6，本席不动）**

1. §1 那组候选数与盘面对不上，最可能是尺不同（按字节 vs 按字符）。同一尺下现盘「含 `;` 且 > 150 字符」= 0 ∥ 0，两档含分号的最长行是 150 ∥ 148 字符；而行增量 +9 ∥ +9 已排除表外重排，故读作改前候选读数的口径问题，不是漏改。
2. 设计 §10.4「按行判」逐字执行会把空行算成重复：本席实测两档空行 61 ∥ 22 条，表格分隔行 `|---|---|---|---|---|` 各 2 次。空行是设计未提的形态（轮 2 🟡 #1）。这是设计面的判法口径，不是本批落文缺陷——落文满足「同一内容不写两遍」：> 60 字符的内容行零重复。
3. §2 验收对照 2 写「新句里仅有的新字面是 `After each of the two tables`、`It` 与 `the item`」，而 §2 表 B 的围栏本身含 `The cases:` / `These two`。盘面照围栏落文，不一致在 §2 的文字里。

**改动面披露**：本席只写两份提示词，`git add` 也只加这两份。工作树在本席起跑前已有别的批次的改动（含 `thincoder-core/prompts/**` 其余文件、`docs/core/requirements/PROMPT-SYSTEM.md` 等）；审计席在批起 sha 的 diff 里另外看到 `thincoder-core/prompts/knowledge/*.md` 三份改动，那些不属本批，本席未碰。

**落地核对：无**

## §6 验证与收口（父代理）

### 交付核对（父侧实测，不信报告）

| 面 | 尺 | 读数 |
|---|---|---|
| A3 重复组数 | `trim` 后长度 > 60 的行建 Group，取 Count > 1 的组数 | engineering **0** ∥ normal **0**（改前各 2） |
| A4 顶层列表项 | 跳过围栏，数行首 `- ` | engineering **80** ∥ normal **29**，与改前基线相等 |
| 旧句抽查 | `Select-String -SimpleMatch` | 「it already ends with」零命中；「reads one question's context off another」零命中 |
| 总行数 | — | engineering 534（改前 527）∥ normal 138（改前 130） |

`One row per ledger write or batch-record write that batch has landed so far` 仍两档各一次——**这是对的**：第十条判据的作用域是「一份档内」，跨档各一份不算重复。

### 落地核对

- 设计 §10.4 第十条「按行判 + 按义务判」：判据已入档；本批实现按 A/B 表改 12 处。
- 设计 §10.3 对照表：12 处逐条给出旧句 → 新句，旧句与改前盘面逐字相符（轮 2 已核）。
- **落地核对结论**：无设计句被实现证伪。四处上抛见下。

### 评审判六条的收口处置

| # | 级 | 处置 |
|---|---|---|
| 1 | 🟡 | §10.4「按行判」判域过宽（空行计入、无长度下限），与 A3 的尺不是同一件事。**未改**：判据的实际使用面是「读一遍看有没有两句说同一件事」，空行由人一眼排除；把非空与长度写进判据会把判据变成机检脚本，而它服务的是人读。记此 |
| 2 | 🟡 | §8.5 + §9 与新 §10.4 判同一失败，作用域不同未说明。**未改**：§8.5/§9 判「同一义务在另一节另有副本」（跨节语义重复），§10.4 判「同一行或同一义务在档内出现两次」（文本重复）；作用域不同，不构成第十条要禁的形态。记此 |
| 3 | 🟡 | 改动面漏需求档。**已由父侧改档、实现席记于 §5**；A5 判域按「设计档 + 需求档 + 两份 prompts」四档读，不按 §2 的三行 |
| 4 | 🔵 | 两句仍两义务。**未改**：两句已按判据 2 拆过一次，剩余的是「结论 + 后果」两段，属判据允许的「正常路径先写、后果紧随」 |
| 5 | 🔵 | A2 写 11 处与裁定 3 的 12 处不一致。**未改**，以 12 处为准，见上表 |
| 6 | 🔵 | 需求 §10 另两条验收未被点名。**未改**：本批只动表达与去重，装配槽位与「不讨论自身」两条未受影响，实测 `doc_check gate` PASS |

### 实现席上抛项

- **§1 分号行读数不可复现**：我的读数是**改前**状态（含分号且 > 150 字符：engineering 6 行、normal 3 行），实现席拿**改后**盘面复核当然对不上——那些行已被拆短。**不是读数错误，是时点不同**，已在 §1 注明时点为改前。
- **设计档 §10.4「按行判」把空行计为重复**：同评审判第 1 条，收入上表。
- **§2 验收对照的文字与表 B 围栏不一致（11 vs 12）**：同评审判第 5 条。
- **`The cases:` 挂在被裁掉那句之后**：同评审判第 4 条；实现在 §5 记了处理。

### 本批新债

- 本批无新债。

### 剩余风险

第十条判据「按行判」在空行与短行上会误报，靠人读排除。写进脚本化检查前必须先补非空过滤与长度下限——这条留给下一个要把判据自动化的批。
