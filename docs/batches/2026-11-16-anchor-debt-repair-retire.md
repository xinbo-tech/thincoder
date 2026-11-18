# 2026-11-16 · anchor-debt-repair-retire
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-16 · 来源 = 用户 2026-11-16 指令：「你读那个名字就是个一次性工作的文档。把其中有效的条款移出来归位，剩下的删掉。」。
> 台账 = #2494（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
批起 sha = 063a1fc5015237c894a562bac57976297acf3667
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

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
- D23 不新增任何形态规则：搬的是处置动作，形态判据仍住 `DOC-SYSTEM.md` §7 与 `DOC-CHECK.md`。

## 受影响文件与测试覆盖

| 档 | 本批改动 | 面 | 席位 |
|---|---|---|---|
| `docs/core/design/DOC-DISCIPLINE.md` | 增 D23，§1 标题枚举 D1–D22 → D1–D23 | 文档面（设计） | eng-designer |
| `docs/core/design/ANCHOR-DEBT-REPAIR.md` | 整档删除（E1 落盘回读之后） | 文档面（设计） | eng-designer |
| `docs/README.md` | 删地图表「锚点债务修复」一行 | 产品面 | eng-coder |
| `thincoder-core/prompts/discipline-engineering.md` | 补第 23 条 · 节标题枚举 D1–D22 → D1–D23 · 计数词 Twenty-two → Twenty-three | 产品面（提示词） | eng-coder |

本批零代码档、零单测档：四份都是 `.md`（三份文档面 + 一份提示词面），没有源码面改动，故无单元测试档，「受影响文件（机读清单）」表内没有数据行。

**集成影响**：`test/RTM.md` 现有用例没有一条断言这几处档的存在、节号或正文，删档、增条与提示词补条都不改变任何业务可观察结果，故集成 delta = 零行：不改写、不删除、不新增用例。

## 验收对照（对 §1 四条 + 两条 🔴 补做）

| 条目 | 验收读法（读者读到什么算对） |
|---|---|
| E1 条款归位 | 读 `DOC-DISCIPLINE.md` §1 D23：11 条搬入项按上表逐条能对上；四行表与四条纪律无缺项；§1 标题写 D1–D23 |
| E2 删档 | `docs/core/design/ANCHOR-DEBT-REPAIR.md` 不在盘；全仓活文档（`docs/batches/**` 与日志除外）不再有指向它的引用——`docs/README.md` 那一行由 E3 处理 |
| E3 地图同步 | `docs/README.md` 地图表无「锚点债务修复」行，且该表其余行未动 |
| E3 补做（🔴1） | 施工条目见本段「R1」：读 `docs/README.md` §4.2 表，无「锚点债务修复」行、该表其余行逐行未动；`doc_check` gate 面首行 PASS |
| D11 镜像（🔴2） | 施工条目见本段「R2」：读 `thincoder-core/prompts/discipline-engineering.md` 该节，标题 `D1–D23` ∥ 计数句 `Twenty-three` ∥ 末条 `23.` 三处同数；条目自足、不指回本档；gate 面首行 PASS |
| E4 判据源转移 | 台账 `#2483` · `#2484` · `#2490` 的 evidence 里「形态判据取 `ANCHOR-DEBT-REPAIR.md`」改指 D23 的对应行（主 agent） |

文档面验收的跑法：`doc_check` 取 `mode` = `report` 判改动档（D21：诊断面判整份档）；改动区由 gate 面判。

## 现状与既有形态

**已查无**：`docs/core/design/DOC-DISCIPLINE.md` 的 D1–D22 里没有一条承载「引用失效的处置动作」——近邻 D2 管单一权威源、D4 管指针形态、D8 管失效表达必删、D10 管过程面坐标、D16 管示例占位、D19 管行号指路，判的都是形态与删除，不含「这条引用坏了该把它改到哪」的动作面。

**现成可用**：`docs/core/design/DOC-DISCIPLINE.md` §1 `### D21 文字太长，标准挂在工具面`——同一条目内含「要求 + 子块 + 为什么」的三段形，D23 照此排。

## 关键决策

1. **D23 写成一条，不拆成 D23/D24**：11 条搬入项同属一个动作面（处置一条坏引用），拆开就成了同一机制的第二个入口（D2）。
2. **四行表与四条纪律分开**：表按情况分支，纪律每次成立；混排会让纪律读成分情况才适用。
3. **不加「已删除档名的残留清单」**：那是历史面，D8 已划给 git。

## 受影响文件（机读清单）

| 档 | 分拆方案 | 行数 |
|---|---|---|

本批改动面零码档：四份都是 `.md`，没有源档与单测档，故表内无数据行，也没有行数读数义务。

## 上抛项（无待裁 · 一项已裁）

- **D23 的提示词面镜像（原待裁项 · 已裁）**：§1「收尾修复」的 🔴2 裁定本批同轮补齐提示词面三处，施工条目见本段「R2」。

  原先记的「另一批正改该档、同轮写会撞车」已不成立：本轮 `git status --porcelain -- thincoder-core/prompts/discipline-engineering.md` 无输出，`git diff --stat` 该档无行。

## Leads（不在本批射程）

- 仓根 `_doccheck-cli-vsc.log` 与 `_doccheck-cli-vsc-post.log` 里仍印着已删档的路径。它们是日志不是文档，是否清理由下一轮定。

## 收尾修复施工（轮次 1 · 两条 🔴）

轮次 1 的两条 🔴 经 §1「收尾修复」裁为真缺陷，本轮由实施席落笔。两条同属产品面（`docs/README.md` 与 `thincoder-core/prompts/**` 都不在任何 `docRoot` 键下，fail-closed），席位 = eng-coder。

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

## §3 设计评审（评审子代理）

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

## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
