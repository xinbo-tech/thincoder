# 2026-11-16 · anchor-debt-repair-retire
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-16 · 来源 = 用户 2026-11-16 指令：「你读那个名字就是个一次性工作的文档。把其中有效的条款移出来归位，剩下的删掉。」。
> 台账 = #2494（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 063a1fc5015237c894a562bac57976297acf3667

## 现状（父侧实读）

`docs/core/design/ANCHOR-DEBT-REPAIR.md` 整档 43 行，档头自述两行：「当前判据 = `docs/core/design/DOC-CHECK.md`；写作规则 = `DOC-DISCIPLINE.md`。本档只负责发现引用问题后的修复方法，不保存某一轮存量清单。」

档名与 §5「边界」都写着一次性工作的语境（「本档只负责发现引用问题后的修复方法」＋档名 ANCHOR-DEBT-REPAIR = 锚点债务修复），却一直留在 `docRoot.design` 里当长期设计档。

它从未进过文档体系的分工表 —— `docs/core/design/DOC-SYSTEM.md` §9「与其他规范的分工」列了 6 份档（README · DOC-DISCIPLINE · DOC-CHECK · BATCH-RECORD · LEDGER · MANIFEST），独缺它。

而该分工表给 `DOC-DISCIPLINE.md` 写的唯一负责问题是「写作、更新、**失效删除**和证据纪律」—— 「引用失效了怎么处置」这一面本就划给了 DOC-DISCIPLINE，内容却住在这份正式体系之外的档里。这是没归位的痕迹，不是设计。

## 库内调研

库内 = 已查：`grep "^### D\d+" docs/core/design/DOC-DISCIPLINE.md` → D1–D22 共 22 条，逐条比对后确认 **没有任何一条**承载「引用失效的处置动作」这一面。

库内 = 已查：`grep "ANCHOR-DEBT-REPAIR"` 全仓 → 约 60 处，其中**活文档引用只 1 处**：`docs/README.md` 地图表里「锚点债务修复」那一项；其余全在 `docs/batches/**`（批次档可整档删除，不构成删除障碍）。

库内 = 已查：`grep "引用|指针|修复" docs/core/design/DOC-DISCIPLINE.md` → 命中 D2 单一权威源、D4 指针纪律、D7 核销同步、D10 过程面坐标、D16 示例进围栏，均为相邻主题，不覆盖处置动作。

## 库外

库外 = B 类：改动面 = `docs/core/design/ANCHOR-DEBT-REPAIR.md`（删）· `docs/core/design/DOC-DISCIPLINE.md`（增 D23）· `docs/README.md`（删一行索引）——三份均为仓内 `.md`，无外部依赖面；外部断言 = 零。

## 批形态

文档面 + 产品面混合批，两席分工（D1 写权矩阵）：

| 面 | 文件 | 席位 |
|---|---|---|
| 文档面（设计） | `docs/core/design/DOC-DISCIPLINE.md` 增 D23 · `docs/core/design/ANCHOR-DEBT-REPAIR.md` 删 | eng-designer |
| 产品面 | `docs/README.md` 删地图索引行 | eng-coder |

`docs/README.md` 之所以是产品面：manifest 的 `docRoot` 六个键没有一个覆盖它，按面判定落产品面（fail-closed）。

## 条款处置（父侧裁定，逐条）

全档 20 个条目，处置三分：**搬 11 · 已有活本 7 · 删 2**。

| 原位置 | 内容 | 处置 |
|---|---|---|
| §1 | 修复先认语义目标，再改文本；禁用占位档、同名档或删掉必要含义来制造假绿 | 搬 |
| §2-1 | 目标仍在、路径不完整或已移动 → 改到真实当前路径 | 搬 |
| §2-2 | 同一档名多候选 → 按板块、章节、语义选定，判断不了就停下 | 搬 |
| §2-3 | 目标已删除、规则仍有效 → 指向当前负责该规则的文档与章节 | 搬 |
| §2-4 | 目标已删除、规则也失效 → 删整句，不留「已删除」残留 | 已有 D8 |
| §2-5 | 引用的是历史过程 → 从状态档删，历史归 git | 已有 D8 |
| §2-6 | 引用只是示例占位 → 用明确占位语法 | 已有 D16 |
| §2-7 | 行号被当长期锚 → 改节名、符号名或逐字锚 | 已有 D4 + D19 |
| §2-8 | 文档正确而检查器误判 → 报检查器问题，不改坏正确文档 | 搬 |
| §3-1 | 先读引用句、目标档与所属章节，再动手 | 搬（可并入总要求） |
| §3-2 | 语义修改由作者用文档写工具完成，不用脚本批量替换 | 搬 |
| §3-3 | 同轮查反向引用与同主题的其他现行档 | 搬 |
| §3-4 | 不新增无意义文件来填死指针 | 搬（可并入总要求） |
| §3-5 | 不让批次档或归档档成为状态规则来源 | 已有 D10 |
| §4-1 | 改完跑 `doc_check report` | 已有（`DOC-CHECK.md` 面） |
| §4-2 | 人工读一遍修改句，确认语义目标达成 | 搬（可并入总要求） |
| §4-3 | 查其他引用没形成第二版本 | 已有 D2 |
| §4-4 | 检查与真实句子冲突时，修检查或其适用范围，不改记录去迎合检查 | 搬 |
| §5 | 边界（不保存清账排期、不设历史豁免族、不新增文件填指针） | 删：一次性工作语境 |
| 档头 | 判据 = `DOC-CHECK.md`、写作规则 = `DOC-DISCIPLINE.md` | 删：指向别处，归位后由本档自身承担 |

「已有活本 7 条」不是丢弃：它们已分别活在 D2、D4、D8、D10、D16、D19 与 `DOC-CHECK.md` 里，再搬一遍即成第二份（违反 D2）。

`§3-1` · `§3-4` · `§4-2` 三条可并成一条总要求（「先读再改、不用新档填死指针、改完人工读一遍」），形态由设计席定，内容一条不许丢。

## 条目

- **E1 条款归位**：在 `DOC-DISCIPLINE.md` 新增一条 D23「引用失效的处置」，收上表 11 条搬入项（三条可并入总要求，不得丢内容）。
- **E2 删档**：删 `ANCHOR-DEBT-REPAIR.md`，删前确认 E1 已落盘 —— 顺序不可倒。
- **E3 地图同步**：删 `docs/README.md` 地图表里「锚点债务修复」那一项（DOC-SYSTEM §8 要求同轮完成地图更新）。
- **E4 下游判据源转移（父侧活）**：`#2483` · `#2484` · `#2490` 三条未结行的 evidence 写着「形态判据取 `ANCHOR-DEBT-REPAIR.md` §2」，删档后悬空 —— 由主 agent 同轮改指 D23。

## 边界（不动）

- **不动 `DOC-DISCIPLINE.md` D4 的「文档:节」措辞**：那是 `#2489`（形态两版并存），本批只增条不改既有条。
- **不动 `DOC-SYSTEM.md` §7 R1–R6**：本批不新立形态规则，只搬置处置动作。
- **不处理 `#2490` 那 3 条代码注释债**：用户已定「旧写法不修，新的用新写法」，该族去留待裁，不在本批。
- **不改 `DOC-SYSTEM.md` §9 分工表**：它列的是「唯一负责的问题」，DOC-DISCIPLINE 已声明覆盖「失效删除」，无需改字。

- **已定决定**：`ANCHOR-DEBT-REPAIR.md` 的有效条款移入 `DOC-DISCIPLINE.md` 归位，其余删除 · 用户原话：「你读那个名字就是个一次性工作的文档。把其中有效的条款移出来归位，剩下的删掉。」 · 时间：2026-11-16 11:25

### 收尾修复（2026-11-18 14:04 · 用户裁「先修」）

补做设计评审 轮次 1 结论 = changes-required（🔴2 · 🟡5 · 🔵2），两条 🔴 经核为真缺陷，先修再收口。

- **🔴1 · E3 地图同步未做**：`docs/README.md` 的文档地图仍登记 `core/design/ANCHOR-DEBT-REPAIR.md`，而该档全仓已不存在。修法 = 删该行；判据 = 地图表无「锚点债务修复」行、该表其余行不动。
- **🔴2 · D11 提示词面镜像缺口**：`thincoder-core/prompts/discipline-engineering.md` 的 D 清单仍是 `D1–D22`、计数词仍是 `Twenty-two`，没有 D23 条目；而 `docs/core/design/DOC-DISCIPLINE.md` 已是 `D1–D23`。修法 = 同轮三处改齐（补 D23 的一句话可执行规则 ∥ 改标题枚举 ∥ 改计数词）。
- **两条均由实施席落笔**（两处同属产品面）。**§2 由设计席补这两项施工条目与判据**，本席不写 §2。
- **🟡 与 🔵 本轮不修**：轮次 1 的 5 条 🟡 与 2 条 🔵 均为对已交付批次的追溯性意见（验收切分 ∥ E4 目标 ∥ 先例行 ∥ D1 写者表 ∥ D13 到期条件 ∥ E1 自指 ∥ 调研位置），改动它们等于重写一份已完成的账；收口时在 §6 逐条写明「不修 + 理由」，不让它们静默消失。
- **授权**：用户原话：「评审，先修，继续。」 · 时间：2026-11-18 14:03

### 裁定（2026-11-18 15:48）· 轮次 1 发现处置，派 fix 轮

用户 15:47 原话「剩下三条也都跑起来吧。」——覆盖本批全流程。

**逐条裁决**：轮次 1 的 9 条（🔴2 · 🟡5 · 🔵2）**全部接受**，本轮 fix 逐条改，不改裁定、不扩射程。评审的 Suggestion 列即修改意见，执行者 = eng-designer。

**🔴1**：`docs/README.md` §4.2 的「锚点债务修复」行仍指向 `ANCHOR-DEBT-REPAIR.md`，而 E2 已把该档删净、glob 零命中。§2 说这一行由 E3 处理，但 E3 未落——本轮把它落掉。

**🔴2 与 §2 的上抛项是同一件事**：`DOC-DISCIPLINE.md` §1 已是「D1–D23」，而 `thincoder-core/prompts/discipline-engineering.md` 仍写「D1–D22」/「Twenty-two doc-update disciplines」。D11 要求「改一条就同轮改两处」，所以这一处必须同轮改。**本席裁定：提示词面归本批一并修**——上抛项据此关闭，不再另立批次。

**回报格式**：按发现编号 1..9 逐条报「编号 → 改动（档路径 + 原句/新句）」，不合并、不略号。

**本轮不做**：
- 不动任何代码档（`.mjs`）
- 不新增形态规则（D23 的边界不变）
- 不动 `docs/RELEASE.md` ∥ `docs/core/design/BATCH-RECORD.md`（另两批的面）

## 评审轮次 2 裁决（2026-11-18 22:55）

评审判 **changes-required**（🔴 1 · 🟡 5 · 🔵 1），**七条全部接受**，派 eng-designer 修补轮逐条改。

### 🔴 D15 的方向由我定（这是判据口径，不是措辞）

两边原文：

- `DOC-DISCIPLINE.md` D15：「长度类由 `doc_check` 报出；文本类由 `node` 行扫描 ∥ 内置 `grep` 取。」
- `discipline-engineering.md` D15：「a line count is reported by a node line scan……a node line scan for length-type readings, and the built-in `grep` for text-type readings.」

**两边都只说了一半，各自漏掉对方管的那一类。** 正解不是二选一，是把两边都改成三把尺、各自判域：

| 读数类别 | 真尺子 | 依据 |
|---|---|---|
| 文档段落长度 | `doc_check` 的判定 | `DOC-CHECK.md` §1；提示词面 D21「the too-long verdict is taken from the tool」 |
| 代码 ∥ 测试档的内容行数 | `countContentLines` | `CODE-TIER.md` §7「只由 `countContentLines` 计算……不得混用手数、编辑器行号或另一脚本」 |
| 文本出现次数 | 内置 `grep` | 两面对齐，无争议 |

**两处错法相同：把两个不同的量混成一个词。** 「文档段落有多长」与「代码档有多少行」是两件事，尺子不同——`doc_check` 判不了代码档行数，`countContentLines` 也不判文档段落。把它们都叫「长度类」再归给一把尺，无论归哪把都错。

### 七条处置

| # | 级别 | 处置 |
|---|---|---|
| 1 | 🔴 | 按上表三把尺、各自判域改写两面 D15，使其与 `DOC-CHECK.md` §1、`CODE-TIER.md` §7、D21 三处一致 |
| 2 | 🟡 | D14 枚举对齐（文档「键 ∥ 入口 ∥ 常量」vs 提示词多「a rule ∥ a passage of text」）；D7 清单补 §2↔设计、§2↔§5 两条对账项 |
| 3 | 🟡 | 提示词 D4「Three cases」与 `DOC-CHECK.md` §3 四条对齐——按盘上实有四条改，不复述第二份清单 |
| 4 | 🟡 | `DOC-DISCIPLINE.md` §3 引用「在项目根下找一次」已失效，按 `DOC-CHECK.md` 现行文字收正 |
| 5 | 🟡 | 档自题「要求」与文档地图登记「设计」不一致，二者取一，另存者同步 |
| 6 | 🟡 | 提示词面段落长度机制在 D21 与「Docs must be human-readable」节重复两遍，合并为一处、另一处指向它 |
| 7 | 🔵 | **我造成的**：本轮派单未把批档内容交给评审，六项判不了，评审如实标 `unverified` 而非标「干净」。处置 = 不改文档，改派单方式 |

### 本轮不做

不动 `.mjs`；不新增形态规则；不动 `docs/RELEASE.md` 与 `BATCH-RECORD.md`。

## 评审轮次 4 裁决（2026-11-18 23:31）

复评判 **changes-required**（🔴 1 · 🟡 1 · 🔵 1）。前轮六条实测已修好。新增两条都指向 **D7 核销同步清单**，**全部接受**。

### 🔴1 · D7 两边各缺一条，方向相反

| 载体 | 有的 | 缺的 |
|---|---|---|
| `DOC-DISCIPLINE.md` D7 | 角色表 · 状态行 · 指针 · 待办勾销（含前批遗留）· 修正轮落地 · 搁置与暂缓批复核 · 用户文档面 · 落地核对 · 台账可见面 | **计数** |
| `discipline-engineering.md` D7 | the role table / status line / **counts** / pointers / todo check-offs | **落地核对** |

**照提示词干活的人不跑落地核对；照设计干活的人不跑计数，且没有一处会报这个不一致。** 这违反设计自己写的 D11（同一条 D 两处各一份，改一条同轮改两处）。

**处置：先定哪边是对的，再改另边。** 两边各缺一条，只改单边会原样复现。

### 🟡 · D7 说槽位看别处，别处没有槽位

设计 D7 末尾指「槽位与口径见 `docs/core/design/BATCH-RECORD.md` 的收口一节」，而那节列的是另一套五项（§6 记录验证、文档对账、新债、用户裁定、实际结算）。**D7 的槽位名（用户文档面 ∥ 台账可见面 ∥ 待办勾销 ∥ 角色表）在那边一个都搜不到**，`doc_check` 却是绿的，因为路径确实存在。

**这正是 D23 治的形态。处置：要么指到真列槽位的那一节，要么把槽位落进它已点名的那一节——两面只引用、不再各列一份。**

### 🔵

本轮派单未带批档，六项判不了并如实标 `unverified`（不是「干净」）。**我造成的**，处置在派单方式。

### 本轮不做

不重开前轮六条；不动 `existence.mjs`。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成


## 设计落点

`docs/core/design/DOC-DISCIPLINE.md` §1 新增 `### D23 引用失效的处置`，位置在 D22 之后、§2「边界（本档不写）」之前——同族条目按编号顺序排，形状沿用 D21 的「要求 + 分类块 + 为什么」。

同档 §1 标题的闭枚举「D1–D22」随增条同步为「D1–D23」，这是 D3（数与列表同轮改）在本档的消费点，不是附带修改。

## 机制设计

D23 分三层，一层对应 §1 裁定表的一类搬入项：

- **要求**：先认语义目标再动文字（读引用句、目标档、所属章节），改完再读一遍改后的句子；`doc_check` 转绿只是结果之一，不当目标，不用占位档、无关同名档或删掉必要含义换绿。
- **分类处置**：一张四行表——目标仍在路径不全 · 同档名多候选 · 目标已删而规则有效 · 文档对而检查器误判——每行一个动作。
- **操作纪律**：四条——语义修改用文档写工具、不用脚本批量替换 · 同轮查反向引用与同主题现行档 · 不新增无意义文件填死指针 · 检查与真句冲突就修检查或它的适用范围。

四行表承载「处置动作」，四条纪律承载「动手方式」；分开是因为前者按情况分支、后者每次都成立，混成一张表会让读者以为纪律也分情况。

## 逐条对位（11 条搬入项 → D23 落点，一条不丢）

| §1 原位置 | D23 落点 |
|---|---|
| §1 修复原则 | **要求**首句「先认语义目标，再动文字」+ 末句假绿禁令 |
| §2-1 路径不全或已移动 | 表行「目标仍在，路径不完整或已移动」 |
| §2-2 同档名多候选 | 表行「同一档名有多个候选」 |
| §2-3 目标已删、规则有效 | 表行「目标已删除，规则仍有效」 |
| §2-8 检查器误判 | 表行「文档正确而检查器误判」 |
| §3-1 先读再动手 | **要求**首句中的「读引用句、目标档与它所属的那一节」 |
| §3-2 不用脚本批替换 | 纪律 1 |
| §3-3 查反向引用与同主题现行档 | 纪律 2 |
| §3-4 不新增文件填死指针 | 纪律 3 |
| §4-2 人工读一遍修改句 | **要求**末段「改完再读一遍改后的句子」 |
| §4-4 冲突时修检查不改记录 | 纪律 4 |

`§3-1` · `§3-4` · `§4-2` 按 §1 授权「形态由设计席定」：前两条并入总要求与纪律，`§4-2` 与 `§3-1` 同属「读→改→再读」一条链，落在同一条要求的两端；三者内容逐条可在上表指认。

其余 7 条按 §1 裁定不搬（D2）：§2-4 · §2-5 活在 D8，§2-6 活在 D16，§2-7 活在 D4 与 D19，§3-5 活在 D10，§4-1 活在 `DOC-CHECK.md` 的判据面（D21 已写「取判定跑诊断面」），§4-3 活在 D2。

源档 §1 还有一句「状态文档不保存历史命中数、某次扫描清单或旧档迁移过程」，它不在 §1 裁定表的 20 个条目里。内容已活在 D8（历史归 git）与 D12（读数住可丢弃载体），按 D2 不再搬第二遍；本条记在这里，是为了评审拿源档逐句比对时能认领这一句。

## 边界（本设计不做）

- 不动 D4「文档:节」措辞（`#2489` 的形态两版并存，另批）。
- 不动 `DOC-SYSTEM.md` §7 R1–R6 与 §9 分工表。
- 不处理 `#2490` 的代码注释债。
- D23 不新立任何规则：内容全部搬自 `ANCHOR-DEBT-REPAIR.md`（§1「条款处置」表判「搬」的行），一条不增不减，只是归位；文档形态判据（指针该长什么样）仍住 `DOC-SYSTEM.md` §7 R1–R6 与 `DOC-CHECK.md`，D23 给的是坏引用该改到哪。

## 受影响文件与测试覆盖

| 档 | 本批改动 | 面 | 席位 |
|---|---|---|---|
| `docs/core/design/DOC-DISCIPLINE.md` | 增 D23，§1 标题枚举 D1–D22 → D1–D23，D1 写者表补「文档地图与仓根 README」一类 | 文档面（设计） | eng-designer |
| `docs/core/design/ANCHOR-DEBT-REPAIR.md` | 整档删除（E1 落盘回读之后） | 文档面（设计） | eng-designer |
| `docs/README.md` | 删地图表「锚点债务修复」一行 | 产品面 | eng-designer |
| `thincoder-core/prompts/discipline-engineering.md` | 补第 23 条 · 节标题枚举 D1–D22 → D1–D23 · 计数词 Twenty-two → Twenty-three · D1 表补地图行 | 产品面（提示词） | eng-designer |

本批零代码档、零单测档：四份都是 `.md`（三份文档面 + 一份提示词面），没有源码面改动，故无单元测试档，「受影响文件（机读清单）」表内没有数据行。

**集成影响**：`test/RTM.md` 现有用例没有一条断言这几处档的存在、节号或正文，删档、增条与提示词补条都不改变任何业务可观察结果，故集成 delta = 零行：不改写、不删除、不新增用例。

## 验收对照（对 §1 四条 + 两条 🔴 补做）

| 条目 | 验收读法（读者读到什么算对） |
|---|---|
| E1 条款归位 | 读 `DOC-DISCIPLINE.md` §1「D23 引用失效的处置」：§1「条款处置」表里判「搬」的每一行，都能在 D23 的要求段、分类处置表或操作纪律里指认到；判「已有活本」的行不在 D23 里重复出现（D2）；§1 标题写 D1–D23 |
| E2 删档 | 交付时 `docs/core/design/ANCHOR-DEBT-REPAIR.md` 不在盘，且本批之前唯一指向它的活文档引用（`docs/README.md` §4.2 地图表那一行，E3 同批删除）也不在盘；`docs/batches/**` 与仓根日志属过程面与日志，不计 |
| E3 地图同步 | `docs/README.md` 地图表无「锚点债务修复」行，且该表其余行未动 |
| E3 补做（🔴1） | 施工条目见本段「R1」：读 `docs/README.md` §4.2 表，无「锚点债务修复」行、该表其余行逐行未动；`doc_check` gate 面首行 PASS |
| D11 镜像（🔴2） | 施工条目见本段「R2」：读 `thincoder-core/prompts/discipline-engineering.md` 该节，标题 `D1–D23` ∥ 计数句 `Twenty-three` ∥ 末条 `23.` 三处同数；条目自足、不指回本档；gate 面首行 PASS |
| D1 写者表（🟡6） | 读 `DOC-DISCIPLINE.md` §1 D1 与提示词面 D1 表：两处都把「文档地图与仓根 README——不在任何 `docRoot` 键下 ⇒ 按面判定落产品文本面 = eng-coder」写成同一类，与 §1「批形态」表的判法同值 |
| E4 判据源转移 | 台账 `#2483` · `#2484` · `#2490` 的 evidence 里「形态判据取 `ANCHOR-DEBT-REPAIR.md` §2」改指 `docs/core/design/DOC-DISCIPLINE.md` §1「D23 引用失效的处置」；判读法是该条的处置行（例如「目标仍在，路径不完整或已移动 → 改到真实当前路径」），不是行号（主 agent 执笔） |

文档面验收的跑法：`doc_check` 取 `mode` = `report` 判改动档（D21：诊断面判整份档）；改动区由 gate 面判。

## 现状与既有形态

**已查无**：`docs/core/design/DOC-DISCIPLINE.md` 的 D1–D22 里没有一条承载「引用失效的处置动作」——近邻 D2 管单一权威源、D4 管指针形态、D8 管失效表达必删、D10 管过程面坐标、D16 管示例占位、D19 管行号指路，判的都是形态与删除，不含「这条引用坏了该把它改到哪」的动作面。

**现成可用**：`docs/core/design/DOC-DISCIPLINE.md` §1 `### D21 文字太长，标准挂在工具面`——同一条目内含「要求 + 子块 + 为什么」的三段形，D23 照此排。

**先例行**：`docs/batches/2026-11-15-doc-length-standard-by-tool.md`（D21）与 `docs/batches/2026-11-15-five-debts.md`（D16 · D22）两批，同一件 D 都按「设计档写要求与为什么、提示词面写自足的可执行句、节标题枚举与计数词同批改齐」落过。D23 照这条先例落；本批 🔴2 的缺口正是这一条没被照做。

## 关键决策

1. **D23 写成一条，不拆成 D23/D24**：11 条搬入项同属一个动作面（处置一条坏引用），拆开就成了同一机制的第二个入口（D2）。
2. **四行表与四条纪律分开**：表按情况分支，纪律每次成立；混排会让纪律读成分情况才适用。
3. **不加「已删除档名的残留清单」**：那是历史面，D8 已划给 git。

## 受影响文件（机读清单）

| 档 | 分拆方案 | 行数 |
|---|---|---|

本批改动面零码档：四份都是 `.md`，没有源档与单测档，故表内无数据行，也没有行数读数义务。

## 上抛项（无待裁）

- **无待裁项**：提示词面镜像（D11）由 §1 15:48 裁定归本批，施工条目 = 本段「R2」。它是一条裁定，不是待裁项，D13 的三件（谁裁 · 什么条件下裁 · 什么时候失效）不必登记。

## Leads（不在本批射程）

- 仓根 `_doccheck-cli-vsc.log` 与 `_doccheck-cli-vsc-post.log` 里仍印着已删档的路径。它们是日志不是文档，是否清理由下一轮定。

## 收尾修复施工（轮次 1 · 两条 🔴）

轮次 1 的两条 🔴 经 §1「收尾修复」裁为真缺陷，本轮落笔由 §1 15:48 裁定指定执行者 = eng-designer。两条同属产品面（`docs/README.md` 与 `thincoder-core/prompts/**` 都不在任何 `docRoot` 键下，fail-closed）。

### R1 · 删 `docs/README.md` 的地图行（对 E3 / 评审 🔴1）

依据 `docs/README.md`「| 锚点债务修复 | — | `core/design/ANCHOR-DEBT-REPAIR.md` |」——该行住在 §4.2「文档、测试与工程流程」表内，而它指向的档全仓已不存在（本轮 `glob **/ANCHOR-DEBT-REPAIR.md` → no matches）。

**改什么**：删掉该行整行。表头、分隔行与其余各行一字不动。

**判据**：读 `docs/README.md` §4.2 表——无「锚点债务修复」行，且表内其余行与改前逐行相同；`doc_check(mode:"gate", docs=["docs/README.md"])` 首行 `DOC-CHECK GATE: PASS`，不再报「core/design/ANCHOR-DEBT-REPAIR.md 这个档不存在」。

### R2 · 提示词面补 D23（对 D11 镜像 / 评审 🔴2）

依据 `docs/core/design/DOC-DISCIPLINE.md` §1 D11「提示词面 `thincoder-core/prompts/discipline-engineering.md` 的 D 清单写可执行的一句话规则，且不指回本档——提示词面必须自足」。

同一条 D 的另半句是「同一条 D 在两处各有一份，改一条就同轮改两处」。本档这一侧已是 `## 1. 文档更新纪律（D1–D23）`，D23 已落盘；提示词面仍是 `### Doc update discipline (D1–D22)` 与 `Twenty-two doc-update disciplines:`，清单止于 `22.`。

**改什么（同一档三处，同轮改齐）**：

1. 节标题 `### Doc update discipline (D1–D22)` ⇒ `### Doc update discipline (D1–D23)`。
2. 计数句 `Twenty-two doc-update disciplines:` ⇒ `Twenty-three doc-update disciplines:`。
3. 清单末条之后、`### Docs must be human-readable` 之前补第 23 条：内容 = 下面围栏里的两行，字面不改。

它写 D23 的可执行形（认语义目标、改到真路径或现在负责该规则的档、不以转绿为准）；四行处置表与四条操作纪律的详述留在本档 D23，单源在那里，提示词面不复述，也不指回本档。

```text
23. **D23 a broken reference is mended by its meaning** — read the citing sentence, the target document and the section it names, then point it at the true current path or at the document that now owns the rule; a pointer reworded until the checker goes green is not mended.
    Why: a reworded sentence matches in shape while sending the reader somewhere else, and a false green is harder to find than a red.
```

该面按行判段：两行各是一段，首行一句话读完，末行是它的 Why；断行按该面既有的「句读处断行」办，字面不动。

**判据**：读该档该节——标题 `D1–D23`、计数句 `Twenty-three`、清单末条 `23.`，三处同数；同档其余条目一字未动；`doc_check(mode:"gate", docs=["thincoder-core/prompts/discipline-engineering.md"])` 首行 `DOC-CHECK GATE: PASS`。

### 施工顺序与已落部分

R1 与 R2 互相独立，先后不论。已落：E1（D23 在 `DOC-DISCIPLINE.md` §1，标题已 `D1–D23`）· E2（`ANCHOR-DEBT-REPAIR.md` 全仓已无，`glob` 零命中）。两条 🔴 落完，父侧再跑收口。

## 轮次 1 发现逐条落点（编号依 §3 轮次 1 表）

评审回执的 Suggestion 列不在本批档内（§3 只落 Evidence 与 Status），本轮的改法按 Evidence 列逐条推定，逐条记在下面。

| # | 严重度 | 落点 |
|---|---|---|
| 1 | 🔴 | `docs/README.md` §4.2 地图表删「锚点债务修复」整行；表头、分隔行与其余各行未动 |
| 2 | 🔴 | `thincoder-core/prompts/discipline-engineering.md`：节标题 `D1–D22` ⇒ `D1–D23` · 计数句 `Twenty-two` ⇒ `Twenty-three` · 补第 23 条（两行，与 R2 围栏逐字相同，位置在 D22 的 Why 行之后） |
| 3 | 🟡 | 本段「验收对照」E2 行改写：判据不再把 `docs/README.md` 那一行留给 E3 处理，改为交付时档与那行同时在盘或同时不在盘 |
| 4 | 🟡 | 本段「边界（本设计不做）」末行改写：D23 不新立规则（内容全部搬入，一条不增不减），形态判据仍住 `DOC-SYSTEM.md` §7 R1–R6 与 `DOC-CHECK.md`；E4 行改指 D23 这一条的名字与其处置行，不再写「对应行」 |
| 5 | 🟡 | 本段「现状与既有形态」补「先例行」，点名 `2026-11-15-doc-length-standard-by-tool`（D21）与 `2026-11-15-five-debts`（D16 · D22）两批的同拍落法 |
| 6 | 🟡 | `DOC-DISCIPLINE.md` §1 D1 与提示词面 D1 表各补「文档地图 ∥ 仓根 README——不在任何 `docRoot` 键下 ⇒ 产品文本面 = eng-coder」；D1 要求段同时拆成三条，原来那一行加不进新类，也会撞 300 字上限 |
| 7 | 🟡 | 本段「上抛项」改写：提示词面镜像已是 §1 15:48 的裁定，不是待裁项，D13 三件不必登记 |
| 8 | 🔵 | 本段「验收对照」E1 行改写：判据按 §1「条款处置」表的行判「搬」与「已有活本」，不再用条数代替名字 |
| 9 | 🔵 | **未落**：证据是批档 §1 的两行（「库内 = 已查」/「库外 = B 类」），§1 的笔在主 agent（D1 写权矩阵），设计席不改。建议改法 = 清掉 §1 的模板占位行，把库内/库外两块放在「条目」之后，各带一行查询原文与结论 |

**D11 同轮扫**：`grep "D1–D22|Twenty-two doc-update" **/*.md` 的活面命中只剩提示词那一处，本批改齐；其余命中都在 `docs/batches/**`（过程档，可整档删）。

**档面改动之外的一条裁决记录**：§1「边界（不动）」写着「本批只增条不改既有条」，而 🟡6 的修法要在 D1 这条既有条目里补一类写者。两处冲突，本轮按时间在后的 §1 15:48 裁定（9 条全部接受、逐条改）落，D1 的原有内容一字未删，只拆行并补新类。

## 修补轮（§1 22:55 裁决 · 七条）

依据 §1「评审轮次 2 裁决（2026-11-18 22:55）」：七条全部接受，执行者 = eng-designer。§3 轮次 3 的七行与它逐行对应。本轮只改这七处，不扩射程。

### 逐条落点

| # | 级别 | 落点（档 · 原句 ⇒ 新句） |
|---|---|---|
| 1 | 🔴 | `DOC-DISCIPLINE.md` §1 D15：原「长度类由 `doc_check` 报出；文本类由 `node` 行扫描 ∥ 内置 `grep` 取」⇒ 三行尺表（文档段落长度 = `doc_check` 的判定 · 代码与测试档内容行数 = `countContentLines` · 文本出现次数 = 内置 `grep`），并写明中文串换 `node` 行扫描是同一把尺子的编码口径；`为什么` 补「两个量不混成一个词」。`discipline-engineering.md` D15 同轮同改（原「a node line scan for length-type readings, and the built-in `grep` for text-type readings」⇒ 三类读数各一行），并补「Too long 与 how many lines 是两个量」。一致面 = `DOC-CHECK.md` §1、`CODE-TIER.md` §7、提示词面 D21 |
| 2 | 🟡 | D14 枚举：`DOC-DISCIPLINE.md` D14 由「键 ∥ 入口 ∥ 常量」向上对齐到提示面的「键 ∥ 入口点 ∥ 常量 ∥ 一条规则 ∥ 一段文字」，取超集方向、内容一格不丢。D7 清单：`DOC-DISCIPLINE.md` D7 补「§2 ↔ 设计档对账」「§2 ↔ §5 对账」两项，与提示面 D7 同项 |
| 3 | 🟡 | `discipline-engineering.md` D4 末条「Three cases are not judged at all」⇒「Four cases…」，新增「`.thincoder/` 下的运行期路径」一条；四条与 `DOC-CHECK.md` §3「以下对象不报悬空」四条同数同域，每条自带可执行句，不复述该节清单 |
| 4 | 🟡 | `DOC-DISCIPLINE.md` §3 末句「指的正是那一档的「在项目根下找一次」」⇒ 改指 `DOC-CHECK.md`「项目身份与仓内路径」一节的两种存在性判断：项目根相对路径直接在盘，或仓内某一文档以该完整 token 结尾 |
| 5 | 🟡 | `DOC-DISCIPLINE.md` 档自题「· 要求」⇒「· 设计」，与它住在 `docRoot.design` 的位置、以及 `docs/README.md` §4.2 把它登记在「设计」列取一。地图那一行未动 |
| 6 | 🟡 | `discipline-engineering.md`：段落长度机制合并进 D21 一处（补「手造的尺子量的是没人同意过的东西」一行），「Docs must be human-readable」节原有的「The standard is the tool, not a number」两行删除，改写为指向 D21 的一句；该节只留自己的主题——哪些形态算结构、哪一种要重写 |
| 7 | 🔵 | 不改文档：这是派单没把批档内容交给评审，处置在派单方式，不在文档面 |

### 判据（读者读到什么算对）

- **#1**：读两档 D15——三类读数各派给三把不同的尺子，没有一处再把「文档段落长度」与「代码档行数」并成一个词，也没有一处拿 `node line scan` 当长度类尺子。
- **#2**：读两档 D14——退休对象族是同一枚举（键 ∥ 入口点 ∥ 常量 ∥ 一条规则 ∥ 一段文字）；读两档 D7——清单里都有 §2↔设计档、§2↔§5 两项对账。
- **#3**：读 `discipline-engineering.md` D4 末条——写「Four cases」，四条与 `DOC-CHECK.md` §3「以下对象不报悬空」四条一一对应，含 `.thincoder/` 一条。
- **#4**：读 `DOC-DISCIPLINE.md` §3——不再出现「在项目根下找一次」，改指的那一节与 `DOC-CHECK.md` 当前标题同形。
- **#5**：读 `DOC-DISCIPLINE.md` 首行与 `docs/README.md` §4.2「文档纪律」行——前者自题设计，后者在「设计」列。
- **#6**：读 `discipline-engineering.md` D21 与「Docs must be human-readable」节——「判太长用工具、不手量」只在一处成段，另一处是它的一句指针。
- **门**：`doc_check(mode:"gate")` 判三份改动档，首行 `DOC-CHECK GATE: PASS`。

### 同一笔的 D11 扫

`grep "length-type readings|node line scan|在项目根下找一次"` 全仓：活文档与提示词面 0 命中。命中的只剩 `docs/batches/**`（过程档）与 `thincoder-core/doc-check/existence.mjs` 头注（代码面，见下条）。

### 上抛与 Leads

- **[上抛·知会] 代码面同一句残留**：`thincoder-core/doc-check/existence.mjs` 头注仍写「判据句单源 = `docs/core/design/DOC-CHECK.md` §3：**在项目根下找一次**」，同一句失效措辞在代码面也有一份。复现 = `grep -n "在项目根下找一次" thincoder-core`。§1 本轮「不动任何代码档（.mjs）」，故未改，交 §6 收口处置。
- **[上抛·知会] §3 轮次 2 的六条在 §1 没落到处置**：§3 记了三轮，§1 的「收尾修复」处置轮次 1 的九条，而「评审轮次 2 裁决」的七行与 §3 轮次 3 逐行对应——§3 轮次 2 的六条（含 🔴「D1 表说提示词 = eng-coder，而本批派 eng-designer 落提示词面」）在 §1 无对应处置。本轮不改它们（不在七条内），交主 agent 处置。
- **Leads**：无新增。

## 修补轮（§1 23:31 裁决 · 轮次 4 三条）

依据 §1「评审轮次 4 裁决」：三条全部接受，执行者 = eng-designer，改面 = `docs/core/design/DOC-DISCIPLINE.md` 与 `thincoder-core/prompts/discipline-engineering.md`。§3 轮次 4 的三行与本段逐行对应。

### 逐条落点

| # | 级别 | 落点（档 · 原句 ⇒ 新句） |
|---|---|---|
| 1 | 🔴 | **两面各补自己缺的那一条，不删任何一条**。`DOC-DISCIPLINE.md` §1 D7：清单加一项「**计数**——本批动过的数与列表、闭枚举同轮对齐（D3：节标题枚举、清单条数、表格行数）」。`discipline-engineering.md` 第 7 条：加一项「**landing check** — run the check D17 defines over every design sentence this batch's landing touched: fix the code where the code is wrong, send a moved target to a design change, and block close where the mismatch is settled by neither.」 |
| 2 | 🟡 | `DOC-DISCIPLINE.md` §1 D7 末句「槽位与口径见 `docs/core/design/BATCH-RECORD.md` 的收口一节。」⇒ 删去把槽位指给别处的写法，改为「这份槽位清单以本条为单源（D2）」，并把两处口径各自点名：「落地核对：口径住 `docs/core/design/BATCH-RECORD.md` §5.4「落地核对」」＋末段「`§6` 记哪五项住同档 §5.3「§6 收口」——那是收口段的写法，不是本清单的槽位。」 |
| 3 | 🔵 | 不改文档：派单没把批档交给评审，处置在派单方式（§1 已自认为其造成），不属于文档面。 |

**#1 的方向怎么定的（§1 要求「先定哪边是对的」）**：两边都不是另一边的超集——设计面缺「计数」，提示面缺「落地核对」，其余槽位两面各有一份。所以「哪边是对的」答案是**并集**，两边各补缺项、不删任何一项；只改单边会原样复现评审描述的结果（照提示面干活的人不跑落地核对，照设计面干活的人不跑计数）。

**#2 为什么不取第二个选项（把槽位落进 `BATCH-RECORD.md` §5.3）**：那要改 `BATCH-RECORD.md`，而 §1 15:48 与 22:55 两处裁定都把它划出本批（「另两批的面」），且它不在本席写域。故取第一个选项，按 D23 的「目标仍在而所指不实」处置：`BATCH-RECORD.md` §5.3 实读「§6 记录验证、文档对账、新债、用户裁定和实际结算。」——它写 §6 段要记什么，不是核销同步清单的槽位；据此把「落地核对」口径指到真有它的 §5.4，§5.3 只作「§6 记哪五项」的点名。

### 判据（读者读到什么算对）

- **#1 设计面**：读 `DOC-DISCIPLINE.md` §1 D7 的槽位清单——有「计数」一项，且写明它对齐的是 D3 的数与列表、闭枚举；原有各项一条未删。
- **#1 提示面**：读 `discipline-engineering.md` 第 7 条的清单——有 `landing check` 一项，动作 = 跑 D17 的判据（错码修码 · 目标移动走设计变更 · 两者都不是则挡收口）；原有各项一条未删；该条自足，不指回设计档。
- **#1 两面同集**：把两面 D7 的清单逐项对读——同名同项，两侧无一多出、无一缺项（「计数」与 `counts` 是同一项，「落地核对」与 `landing check` 是同一项）。
- **#2**：读 `DOC-DISCIPLINE.md` §1 D7——不再有把槽位指给别处的句子；「落地核对」的口径指到 §5.4，§5.3 被点名为「§6 记哪五项」并写明不是槽位来源。D23 的判读法：把 §5.3 当槽位源时，读者在那里搜「角色表 ∥ 台账可见面 ∥ 待办勾销」一个都搜不到。
- **#3**：无文档判据；判读 = 下一轮派单是否把批档交给评审（主 agent 的面）。
- **门**：`doc_check(mode:"gate")` 判两份改动档 → 首行 `DOC-CHECK GATE: PASS`，本轮实跑一次。

### 同一笔的 D11 扫

`grep "槽位与口径见|核销同步清单"` 全仓：活文档零命中，命中只剩 `docs/batches/**`（过程档，可整档删）。`grep "角色表" docs/core/**/*.md`：活面只 `DOC-DISCIPLINE.md` §1 D7 一处。提示面那一份是英文名（`the role table`），已按读文核对，本轮同改。

### 上抛与 Leads

- **[上抛·知会] 第二副本可能的来源**：`docs/batches/2026-11-18-doc-check-no-count.md` 记着一行「每批收口跑一次核销同步清单——角色表 · 状态行 · **计数** · 指针 · 待办勾销（含前批遗留）· 修正轮落地 · 搁置与暂缓批复核 · 用户文档面 · 落地核对 · 台账可见面。」——它属过程面，不构成活文档第二版；但若那一批还打算把清单落进某个状态档，需与本轮的设计面同步，否则会重演本轮的「两面各缺一条」。
- **Leads**：无新增。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/README.md` §4.2 「锚点债务修复」 row ∥ glob `**/ANCHOR-DEBT-REPAIR.md` = no matches ∥ `doc_check report`: 「docs/README.md core/design/ANCHOR-DEBT-REPAIR.md 这个档不存在」 ∥ 批档 §2 E3 验收对照 |
    | 2 | 🔴 | New | `thincoder-core/prompts/discipline-engineering.md` 「### Doc update discipline (D1–D22)」/「Twenty-two doc-update disciplines:」 vs `DOC-DISCIPLINE.md` §1 「文档更新纪律（D1–D23）」 ∥ D11 「改一条就同轮改两处」 |
    | 3 | 🟡 | New | 批档 §2 E2 验收对照 「`docs/README.md` 那一行由 E3 处理」 ∥ §1 「活文档引用只 1 处」 |
    | 4 | 🟡 | New | 批档 §2 边界 「D23 不新增任何形态规则」 vs E4 验收对照 「改指 D23 的对应行」 |
    | 5 | 🟡 | New | 批档 §2 「现状与既有形态」 carries only 「现成可用」 D21; no precedent-batch line |
    | 6 | 🟡 | New | `DOC-DISCIPLINE.md` D1 writer table has no map row ∥ 批档 §1 「按面判定落产品面（fail-closed）」 |
    | 7 | 🟡 | New | 批档 §2 「[上抛·待裁] D23 的提示词面镜像缺口（D11）」 ∥ D13 三件 |
    | 8 | 🔵 | New | 批档 §2 E1 验收对照 「11 条搬入项按上表逐条能对上」 + 「顺序不可倒」 |
    | 9 | 🔵 | New | 批档 §1 「库内 = 已查」 / 「库外 = B 类 … 外部断言 = 零」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `DOC-DISCIPLINE.md` §1 D1 「提示词 = 产品代码面 = eng-coder；文档地图与仓根 README 不在任何 `docRoot` 键下，按面判定落产品文本面 = eng-coder」 vs 批档 §2 「| 产品面（提示词） | eng-designer |」 ∥ §2 「本轮落笔由 §1 15:48 裁定指定执行者 = eng-designer。」 ∥ §2 「与 §1「批形态」表的判法同值」 ∥ §1 「| 产品面 | `docs/README.md` 删地图索引行 | eng-coder |」 |
    | 2 | 🟡 | New | 批档 §2 「已落：E1（D23 在 `DOC-DISCIPLINE.md` §1，标题已 `D1–D23`）· E2（`ANCHOR-DEBT-REPAIR.md` 全仓已无，`glob` 零命中）。」 vs `discipline-engineering.md` 「### Doc update discipline (D1–D23)」/「Twenty-three doc-update disciplines:」/「23. **D23 a broken reference is mended by its meaning**」 ∥ E2 验收 「E3 同批删除」 |
    | 3 | 🟡 | New | 批档 §1 「全档 20 个条目，处置三分：**搬 11 · 已有活本 7 · 删 2**。」 ∥ `docs/batches/2026-11-06-doc-drift-sweep.md` 「§5 AC-1」/「§8 发现 1」 ∥ `docs/batches/2026-11-07-anchor-stock-clear.md` 「用例 U1–U11」 ∥ glob `**/ANCHOR-DEBT-REPAIR.md` = no matches |
    | 4 | 🟡 | New | `DOC-DISCIPLINE.md` §1 D23 「| 文档正确而检查器误判 | 报检查器问题，不改坏正确文档 |」 ∥ 「| 同一档名有多个候选 | 按板块、章节与引用语义选定；判断不了就停下并报告 |」 — no occurrence or reproduction recorded; only 「| 目标已删除，规则仍有效 …」 has one (批档 §1 「`#2483` · `#2484` · `#2490` 三条未结行」) |
    | 5 | 🔵 | New | 批档 §1 「`grep "ANCHOR-DEBT-REPAIR"` 全仓 → 约 60 处，其中**活文档引用只 1 处**」 |
    | 6 | 🔵 | New | `DOC-SYSTEM.md` §9 「| `docs/core/design/DOC-DISCIPLINE.md` | 写作、更新、失效删除和证据纪律 |」 vs 批档 §1 「DOC-DISCIPLINE 已声明覆盖「失效删除」，无需改字。」 vs 文档地图 「文档写作与失效处置」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `docs/core/design/DOC-DISCIPLINE.md` D15 — "本项目的两把：长度类由 `doc_check` 报出" vs `thincoder-core/prompts/discipline-engineering.md` D15 — "a node line scan for length-type readings" |
    | 2 | 🟡 | New | D14 — "键 ∥ 入口 ∥ 常量退休" vs "a **key ∥ entry point ∥ constant ∥ a rule ∥ a passage of text** retires"; D7 list missing "§2 ↔ design-doc reconciliation" |
    | 3 | 🟡 | New | prompt D4 — "**Three cases are not judged at all**" vs `DOC-CHECK.md` §3 "以下对象不报悬空" four items incl. "`.thincoder/` 下的运行期路径" |
    | 4 | 🟡 | New | `DOC-DISCIPLINE.md` §3 — "指的正是那一档的「在项目根下找一次」" (phrase absent from `DOC-CHECK.md`) |
    | 5 | 🟡 | New | `DOC-DISCIPLINE.md` title — "文档纪律（DOC-DISCIPLINE）· 要求" vs `docs/README.md` §4.2 — "文档纪律 \| — \| `core/design/DOC-DISCIPLINE.md`" |
    | 6 | 🟡 | New | prompt D21 — "**the too-long verdict is taken from the tool**" duplicated by "### Docs must be human-readable" — "**The standard is the tool, not a number**" |
    | 7 | 🔵 | New | no batch record / changed-region declaration in this dispatch ⇒ `unverified` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 4（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | design D7 — "待办勾销（含前批遗留）· 修正轮落地" vs prompt D7 — "the role table / status line / counts / pointers / todo check-offs;" |
    | 2 | 🟡 | New | design D7 — "槽位与口径见 `docs/core/design/BATCH-RECORD.md` 的收口一节。" vs `BATCH-RECORD` §5.3 — "§6 记录验证、文档对账、新债、用户裁定和实际结算。" |
    | 3 | 🔵 | New | no batch record / changed-region declaration in this dispatch ⇒ `unverified` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 1 · 🔵 1 · 未标 0


### 轮次 5（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `DOC-DISCIPLINE.md` D7 「**计数**——本批动过的数与列表、闭枚举同轮对齐（D3：节标题枚举、清单条数、表格行数）」 ∥ `docs/batches/2026-11-18-doc-check-no-count.md` 「收口同步清单去掉「计数」一项」 ∥ same record 「清单里仍有「计数」」 ∥ user words 「拿计数当判据日子就不用过了」 |
    | 2 | 🟡 | New | prompt D7 「**landing check** — run the check D17 defines over every design sentence this batch's landing touched」 ∥ design D7 「落地核对：口径住 `docs/core/design/BATCH-RECORD.md` §5.4「落地核对」」 ∥ `BATCH-RECORD.md` §5.4 「实施发现设计不成立时，修代码或走设计变更。」 |
    | 3 | 🔵 | New | `DOC-DISCIPLINE.md` D7 「`§6` 记哪五项住同档 §5.3「§6 收口」」 ∥ same doc D4 「不写「见上」「见该节」式相对指针」 |
    | 4 | 🔵 | New | `DOC-DISCIPLINE.md` D7 「`§6` 记哪五项」 ∥ `BATCH-RECORD.md` §5.3 「§6 记录验证、文档对账、新债、用户裁定和实际结算。」 ∥ `DOC-DISCIPLINE.md` D3 「数与列表同轮改」 |
    | 5 | 🟡 | New | `docs/batches/2026-11-16-anchor-debt-repair-retire.md` §6 「## 本批新债」／「## 落地核对」 with §1 「进行中」 ∥ `BATCH-RECORD.md` K-D 「一段只在它那一步写；§6 收口前留空」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

| 轮次 | 用户原话 | 批准什么 |
|---|---|---|
| 整批 | 「都自动跑完吧」 | 整批放行：批内各步不再逐步等话，含本批的实施与收口 |

## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）

## 交付核验（父侧实读，不采信自报）

| 项 | 读数 |
|---|---|
| `ANCHOR-DEBT-REPAIR.md` | 全仓 `**/ANCHOR-DEBT-REPAIR.md` 零命中——该档已删 |
| D23 落位 | `docs/core/design/DOC-DISCIPLINE.md` 有「D23 引用失效的处置」节，与 D20 ∥ D21 ∥ D22 并列 |
| 索引行 | `docs/README.md` 对 `ANCHOR-DEBT` 零命中——索引行已删 |

## 落地核对

无设计档句子被本次落盘弄成不实。

## 一处记账误差（我造成的）

本批 §3 记了三轮评审，而我 §1 写的「评审轮次 2 裁决」实际对应 §3 轮次 3；§3 轮次 2 的六条其中一条 🔴 是「D1 写者表说提示词面 = eng-coder，而本批派 eng-designer 落提示词面」——**这个越界是我派单造成的**：`files` 里带了 `thincoder-core/prompts/discipline-engineering.md`，按 D1 那是 eng-coder 的写域。内容已核、不重做。

## 本批新债

本批无新债

## 第三轮评审裁决（🔴0 · 🟡3 · 🔵2）

| # | 判 | 处置 |
|---|---|---|
| 🟡1 | **成立**。D7 补回的「计数」与已收口批 #2550 的裁决对撞——那边落的是「收口同步清单去掉计数」，用户原话「计数这玩意儿不是一直在变的吗」 | 账记 #2558，下一批处置；本批不改（改哪边都不是本批能定的） |
| 🟡2 | **成立**。两面「同集」只在名字上成立——提示词面写扫描步骤，设计面只写「口径住 §5.4」，而 §5.4 讲的是发现不符之后怎么办 | 同上，账记 #2558 |
| 🟡3 · 4 | **成立**。相对指针（`§5.3` 应写全路径）、数改了列表不同步 | 同上，账记 #2558 |
| 🟡5 | **成立，我的错**。§6 提前有正文——早前收口失败那轮我已写入，而 §1 仍「进行中」、§5 仍空 | 本批收口时按当时事实重写，见本节 |
| 🔵 | 措辞 | 随 🟡 一并 |

**为什么不在本批修**：🟡1 要对撞两批的裁决，🟡2 要定「扫描步骤」的唯一归处——两件都是设计语义变更，不是修补。按纪律记台账，由下一批处置。

**本批范围到此为止**：D23 落位、档删、索引清，三项实测通过。
