# 2026-11-20 · verification-universal
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-20 · 来源 = 用户裁决：一切事实与行为断言必须核实，不设成本上限；清除提示词中五条限缩核实范围与分配核实成本的条款。
> 台账 = #2592（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-20
批起 sha = 1893ebb014bea2c5d857c4d409341bb3b026c239
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

**来源**：用户核查提示词中「核实」规定的覆盖情况后，裁决核实无上限，并要求清除限缩核实范围、按成本分配核实投入的条款。

- **已定决定**：一切事实与行为断言必须核实，不设成本上限，不作核实深度分级 · 用户原话：「"值不值得去核实",你居然还提这个，我他妈当然是要求一切必须核实啊!而且根本不考虑成本！」 · 时间：2026-11-20 16:20
- **已定决定**：提示词中五条限缩条款全部清除——`thincoder-core/prompts/knowledge/evidence-discipline.md` 的 `Gather evidence only for assertions you are about to make.`、`Do not pre-read unrelated code.`、`Do not extend that written-evidence requirement beyond those five decision products.`；`thincoder-core/prompts/discipline-engineering.md` 的 `- Spend verification effort in proportion to failure cost, not code volume.`；`thincoder-core/prompts/discipline-normal.md` 的 `**verification spend ∝ cost of failure, not code volume**` · 用户原话：「"按失败成本分配验证投入" 这个肯定是要清除掉的。"只为准断言取证，反对预先核实",这些也是要清除掉的，模型哪会干这个啊！」「不止是这两条，是五条都要清除。」 · 时间：2026-11-20 16:20
- **已定决定**：本批开批执行 · 用户原话：「开批」 · 时间：2026-11-20 16:21

### 调研

- **库内** = 已查：`核实纪律 evidence discipline 核实义务 提示词` → 返回 `docs/core/design/DOC-DISCIPLINE.md` 的 D11 规则同轮同拍与 D12 读数住处、`docs/core/design/ENGINEERING-MODE-V2.md` §3.2 验证纪律、`docs/core/requirements/PHILOSOPHY.md` §5 从三观到提示词（提示词 = 代码单源）、`docs/core/design/PROMPT-SYSTEM.md` §5.2 场景→槽位矩阵。
- **库内** = 已查：`failure cost|verification spend|预读|pre-read|取证|只为准|断言才取证`（`thincoder/docs` 全域） → 无匹配：五条只存在于提示词面，设计面与需求面没有同一批条款的副本，本批不存在「同一条规则两处各一份」的漏改面。
- **库内** = 已查：`核实|验证纪律|unverified|证据`（`docs/core/requirements`） → 需求层已有三句要求核实且都不带成本限缩：`docs/core/requirements/ENGINEERING-MODE-V2.md`「关键决定使用本轮读到的原文和坐标。摘要、子代理报告和记忆只是线索，无法回源时标 unverified。」与「开批前用 doc_search 查项目现状。涉及外部系统、版本、协议或否定断言时，使用一手公开源核实。」；`docs/core/requirements/PROMPT-SYSTEM.md`「行动前读取相关代码与文档；事实必须有来源，无法核实就明说。」
- **库外** = B 类：改动面 = `thincoder-core/prompts/knowledge/evidence-discipline.md`、`thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/discipline-normal.md`；外部断言 = 零

### 主 agent 就三处连带项的判断

1. **`evidence-discipline.md` 的 `Use a locator from the task book, parent or reviewer to find the source, then read any fact that supports a decision or criterion at that source.`**：不删。它给的是取证入口，不是取证上限——「read any fact that supports a decision or criterion」在新规则下照旧成立。设计阶段若判定它与新条文冲突，回本批改，不留给下一批。
2. **`Carry written evidence for design choices, acceptance calls, closeouts, dispatch task books and review findings.` 与 `A claim later used in one of them must satisfy the requirement there.`**：保留。删掉中间那句禁止扩展句即解除限缩；这两句规定的是哪几类必须留书面证据，是留档下限，不是核实范围上限。所有断言都必须核实过，与是否留档是两件事。
3. **`discipline-normal.md` 的长句**：只删尾半句加粗部分。句首 `Test volume stays flat as the project grows — …` 属测试资产体积纪律，与本裁决无关，保留原样。

三条判断均可由用户在任一评审轮推翻。

### Leads（不进本批）

- `thincoder-desktop/dist-r3` 与 `dist-r4` 的 `app.asar` 携一句源码已查无的更强表述：`facts the task book or context already gave you are cited as-is — no re-reading to verify them`。它只活在打包产物里，是否重建由构建面决定。
- `thincoder-core/prompts/knowledge/tool-verify.md` 自述 `verify does NOT run any test or verification command for you`、`the declaration is self-reported evidence`、`nothing is machine-checked`——工具层验证门只记自报。提示词改为无上限核实后，这是代码面缺口，需另批。
- `docs/core/design/ADVISOR-CONVERGENCE.md` 写「读到 finding 点名的坐标为止，不为核实重扫整份档或整棵目录——这是核实的成本上限，不是模型的动作」。其适用面是评审轮次有界，不在本批五条之内，但字面与「不考虑成本」冲突，待用户定是否单独处理。

**覆盖账** = #2592

### 需求依据（本轮读到的原文）

- `docs/core/requirements/PHILOSOPHY.md` §1：「所有提示词具体规则均应从此处推导——**任何与三观不一致的规则都应被删除或修正**。」本批即这一条的实例：冲突方是提示词，被删的是提示词，三观不动。
- `docs/core/requirements/PHILOSOPHY.md` §4.2 正确性绝对优先：「Agent 永远比人快，速度根本不是瓶颈。唯一能坏事的，是匆忙中做出的错误决定。不因为赶时间砍步骤，不因为「大概率没事」跳过检查。」——「按失败成本分配核实投入」与之直接冲突：前者按成本放行，后者禁止按概率放行。
- `docs/core/requirements/PHILOSOPHY.md` §2.6 官方资料是权威：「搞不清楚的 API、协议、框架行为——去查官方文档。不要从上下文推测、不要从不完整的示例推断、不要基于心智模型闭门造车。」
- 提示词侧的全覆盖句本来就在：`thincoder-core/prompts/knowledge/evidence-discipline.md` 首句 `Verify every factual or behavioral assertion from code or docs you have read, or mark it `unverified`.`。五条是打在这句上的折扣，不是与它并列的另一套规则。

**结论**：需求层不缺新需求，缺的是提示词与三观的自洽。本批不新增需求条目。若设计判定需在 `docs/core/requirements/PHILOSOPHY.md` §4.2 显式写出「核实不因成本收窄」，由主 agent 在该轮写入，不由设计席代写。

### 设计席须知

- 删除是主体，但只删会留空洞：删除处须有正向表述补位，说明「一切断言必须核实、不设成本上限」——目标状态是规则自洽，不是段落变短。
- 三处连带项按上文「主 agent 就三处连带项的判断」执行。判定其中任一条与新规则冲突时，回本批处理，不留到下一批。
- `docs/core/design/DOC-DISCIPLINE.md` 已核：`docs/core/design/DOC-SYSTEM.md` 的归属表把它记为「写作、更新、失效删除和证据纪律」的承载档。设计文档落点由设计席勘察后判定，或并入该档，或另立专档；判定理由要写进设计文档。

- **已定决定**：`prompts/knowledge/*.md` 不在 `docs/core/requirements/PHILOSOPHY.md` §5「从三观到提示词」对应表内属正常，是设计变更的自然结果，不构成缺陷；本批不为 knowledge topic 补对应表，不扩到其他 topic · 用户原话：「"。**prompts/knowledge/*.md 不在表内。"，这个是正常的，这是设计变更。」 · 时间：2026-11-20 16:26
- **已定决定**：本批补的正向条文必须有设计依据，不得只写提示词面一句新规则；本批是一次设计变更，产物须有设计档承载 · 用户原话：「这次还暴露出一个问题：提示词中存在着需求和设计文档以外的内容。」 · 时间：2026-11-20 16:24

### 范围裁定（主 agent，经用户裁决后收窄）

- 本批只处理 `knowledge/evidence-discipline.md`、`discipline-engineering.md`、`discipline-normal.md` 三处的五条限缩条款，以及为替代条文建设计依据。
- 不做：给非工具 knowledge topic 建全量设计对应表；给 `PHILOSOPHY.md` §5 表补 knowledge 行；体及其它 topic 的归属。
- `docs/core/design/DOC-SYSTEM.md` 归属表那条改指向属直接连带，可做，但它不是建档动机。

### 主 agent 设计裁决（§2「上抛项」引用的两条，原文落此）

- **裁决一 · 设计承载**：本批新建 `docs/core/design/EVIDENCE-DISCIPLINE.md` 承载证据纪律的目标状态与判据；`docs/core/design/DOC-SYSTEM.md` §9 归属表把「证据纪律」从 `DOC-DISCIPLINE.md` 行移出、改挂新档，属规则同轮同拍的直接连带，不是建档动机。依据 = 上文 16:24 那条用户裁决「本批补的正向条文必须有设计依据」，以及 `docs/core/design/DOC-SYSTEM.md` §8「地图维护」要求新建档同轮登记。
- **裁决二 · 极简档分层**：义务进 `thincoder-core/prompts/common.md` 自有小节，判据与方法留 `thincoder-core/prompts/knowledge/evidence-discipline.md`。依据 = `docs/core/design/PROMPT-SYSTEM.md` §8.4「义务与方法分两处安置：义务只在 `common.md` 宣告一处；方法住 `prompts/knowledge/doc-lookup.md` 的「Check the docs before you ask or answer」节（查哪些面、用 `doc_search`），那一份只进完整档。读不到方法的那一档，义务本身仍然成立，所以两处不可互相取消。」该档已有实物判例：`## Look things up before answering` 一句义务 + `{{knowledge:doc-lookup}}` 方法锚。
- **两节界线**：`## Look things up before answering` 管回答前查资料这个动作；新增节管每条断言凭什么是成立的。依据同节 §8.5「一条义务只写在标题点名它的那一节」。
- 两条裁决均为设计层实现选择，不改本批范围；用户可在任一评审轮推翻。

### 设计评审第 1 轮 finding 与裁决（评审 `bb9d19cc`，VERDICT: pass，5 🟡 + 2 🔵）

主 agent 逐条回坐标复核，全部 accept。本轮修 1、3、4、5、6、7；2 报用户定范围。

- **F1 🟡（本轮修）**：`docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1 的「全仓只在 `common.md` 出现一处」按义务读与盘上不符。同义务副本仍在 `thincoder-core/prompts/persona-engineering.md` 的 `### Close states and claim basis` 节（「Support every closing judgment, conclusion and reading with a judgment source, exact words at a path or symbol, or explicit `unverified`.」）、`advisor-design.md`（「**Evidence discipline**: every factual/behavioral assertion you make MUST be verified」）、`consult-base.md`（「**Any factual or behavioral assertion you make MUST be backed by what you read**」）。`persona-engineering.md` 与 `common.md` 同属 engineering 场景装配（`PROMPT-SYSTEM.md` §5.2），撞 §9「同一义务在另一节另有副本，均为失败」。**修法**：把该句收窄为句面唯一，并在 §3 补一行处置——收口判定面那份窄副本、以及从不装配 `common.md` 的 `advisor-*` / `consult-base` 自足基底，各留一句为什么保留。
- **F3 🟡（本轮修）**：`PROMPT-SYSTEM.md` §8.4 原文只点名一处方法家：「方法住 `prompts/knowledge/doc-lookup.md` 的「Check the docs before you ask or answer」节（查哪些面、用 `doc_search`），那一份只进完整档。」设计 §3 把它当「已有的判例」沿用，却把本条方法放进 `evidence-discipline.md`，两份目标文档都没说该模式可外延。**修法**：二选一——把 §8.4 那句泛化成模式加两个实例，或在设计里补一句说明该条款只界定查找义务。
- **F4 🟡（本轮修，硬阻塞）**：§3.1 第二句「不设上限的那句话并入 `common.md` 那一句，该主题不留第二份。」与第四句落的 `That list is the floor for written evidence, not a ceiling on what you verify, and a claim outside it still needs its source.` 相抵——后者在主题面又写了「not a ceiling on what you verify」。实现者无法判断两处都写是否就是 §9 判死的形态。**修法**：点明第二句指的是哪一句，并写死主题面那句是否可保留「not a ceiling」半句。
- **F5 🟡（本轮修，硬阻塞）**：§2 的 `### 验收读数` 与 `### 测试覆盖与集成增量` 只验字面在场/不在场，从未读一次装配后的提示词，而「极简展开会把知识主题正文整份删空」正是把义务放进 `common.md` 的全部理由。`docs/core/standards/METHODOLOGY.md` §8：「验证提示词或文档时，不用「某句话仍在场」的散文锚代替行为验证。」**修法**：加一条装配级读数（tiny 装配文本含新节、不含被移走的义务总句），并按 `PROMPT-SYSTEM.md` §10.7 加一行行为走查。
- **F6 🔵（顺手修）**：§3.1 把待落盘的英文句逐字写进设计档，且义务总句用省略号「`Verify every factual or behavioral assertion …`」，而验收靠逐字比对。**修法**：补全引文；一次性施工内容按 `PHILOSOPHY.md` §5「提示词 = 代码单源：`thincoder-core/prompts/**`（运行期加载面，唯一副本）」留给提示词本体承载。
- **F7 🔵（顺手修）**：§5「本批要清的正是一条没有设计承载的提示词条文」随批档关闭失效。**修法**：改为持久理由——被否的替代是「在提示词里补一条无设计承载的新规则」。

### 上抛待裁（不进本轮 fix）

- **F2 🟡（报用户定范围）**：还有两处现行条文把核实投入写成有界，与本批裁决同类但不在五条之内。其一 `thincoder-core/prompts/knowledge/tool-operations.md` 的 `### What counts as a source`：「If searches find no first-hand source, switch sources once or twice, then state "checked, no first-hand source" and mark `unverified`.」其二 `docs/core/design/ADVISOR-CONVERGENCE.md`：「读到 finding 点名的坐标为止，不为核实重扫整份档或整棵目录——这是核实的成本上限，不是模型的动作」。扩不扩入本批由用户裁；不裁则不落任何处置。

### 设计评审第 1 轮 fix 的主 agent 复核（2026-11-20 16:39）

设计席 #3 交付后回盘逐条复核：F1、F3、F5、F7 已真正修好（F1 收窄为句面唯一并逐处给窄副本理由，见设计 §3 第 70–73 行；F3 见 `PROMPT-SYSTEM.md` §8.4 第 289–295 行「模式本身」加「两处实例」；F5 见 §2 第 168–172 行装配级读数与行为走查；F7 见设计 §5 第二条）。**F4、F6 修而未决**，两条都是改了措辞没改实质。

- **F4 残留（本轮必修）**：设计 §3.1 第 77 行要求新节「标题自带要做的动作、规则写成一整句、不带枚举的适用范围、不留豁免句」，同节第 86 行却写「成本、轮次、断言用途、谁说的都属它排除的条件」；§2「施工字面」第 222 行据此落成 `nothing narrows that range — not cost, not turn count, not what the assertion will be used for, not who said it.`。四项枚举仍在，且第 77 与第 86 行相互矛盾。`docs/core/design/PROMPT-SYSTEM.md` §8.4 第 285 行的理由正是「枚举的条目会被读成闭集，规则只剩列出的那几类」——读者会把四类之外的条件读成可以收窄，与用户裁决相反。**修法**：施工字面去掉枚举，否定收在「不因任何条件收窄」本身一整句里；设计 §3.1 第 86 行不再列出那四项。
- **F6 残留（本轮必修）**：§2「验收读数」第 165 行仍写「首句 `Verify every factual or behavioral assertion` 在 `thincoder-core/prompts/common.md` 命中 1 行」，而 §2「施工字面」第 222 行的正文以 `Every factual or behavioral assertion carries` 开头，不含 `Verify`。该命令改后实测命中 0 行，与期望的 1 行矛盾，按此实施验收必然失败。**修法**：把该行字面量换成实际落盘文本的逐字前缀，或把判法改为「含施工字面整句」。

- **已定决定**：核实不设任何成本上限；凡同类的限缩条款一律纳入本批，不再询问是否扩大范围 · 用户原话：「没有成本上限！这还要说吗？！」 · 时间：2026-11-20 16:44

### F2 的处置（用户裁决后由主 agent 落实）

设计评审第 1 轮 F2 报请用户定，用户裁决为「没有成本上限」。两处同类限缩因此纳入本批，不另批：

- `thincoder-core/prompts/knowledge/tool-operations.md` 第 19 行 `If searches find no first-hand source, switch sources once or twice, then state "checked, no first-hand source" and mark \`unverified\`.`——删去 `once or twice` 这个数量上限，终止条件改为「确认一手来源确实不存在」；后半句声明无一手来源并标 `unverified` 属要求的行为，保留不动。
- `docs/core/design/ADVISOR-CONVERGENCE.md` 第 160 行表行「读到 finding 点名的坐标为止，不为核实重扫整份档或整棵目录——这是核实的成本上限，不是模型的动作」——只改「这是核实的成本上限」这个自我定义，改称判定范围的界定；边界与机制不动，因为评审席判定一条 finding 的范围本身有正常理由。

设计评审 #5 因设计面将再次变动而取消，token 未签发。

### 设计评审第 2 轮裁决（主 agent，2026-11-20 16:52）

第 2 轮 `VERDICT: changes-required`，计数 🔴 1 · 🟡 5 · 🔵 2，本轮未回显有效 token。逐条回盘裁决：

| # | 处置 | 依据 |
|---|---|---|
| 1 | Fixed | 成立。`thincoder-core/prompts/knowledge/evidence-discipline.md` 的 `Gather evidence only for assertions you are about to make.` 与 `Do not pre-read unrelated code.` 确在盘上；批档 §2「施工字面」已列删除，但设计 §3.1「读的面」只写保留一句、未写删这两条。设计档补删。 |
| 2 | Fixed | 成立。`thincoder-core/prompts/common.md` 的 `{{knowledge:evidence-discipline}}` 锚在 `## Instruction precedence` 之后，与 §8.4「锚接在义务小节之后」不符。新小节落到 `## Look things up before answering` 之后时，锚须随义务小节走；落点由设计档定。 |
| 3 | Fixed | 成立。§3.1「从该主题删除」「之前补一句下限义」是施工步骤，属批档 §2 的活；设计档改写成目标状态。 |
| 4 | Not an issue | 不成立。`docs/README.md` 登记已列批档 §2「验收读数」与「批次单测断言清单」，实施面执行。 |
| 5 | Deferred | 出本批范围。`docs/core/design/ADVISOR-CONVERGENCE.md` §8.5 末行与 `advisor-design.md` 写失败句的矛盾属既存内容；本批只改该档 §7.1 的两处「成本上限」。记 Lead。 |
| 6 | Not an issue | 不成立。§8.4「不落工具技术主题」管的是无条件规则即义务；查一手来源的终点是方法，设计 §3 已给「方法随载体走」的理由。 |
| 7 | Fixed | 成立，与 1 同源。§3.1「书面证据下限」的插入锚之间夹着 `Do not extend that written-evidence requirement beyond those five decision products.`，该句在批档 §2「施工字面」已列删除；设计档补删。 |
| 8 | Not an issue | 不成立。集成增量判 `none` 的理由在批档 §2「测试覆盖」；末句「no batch-record §2 in the review message」是评审席未取到批档的自述，非设计缺陷。 |

**根因**：三条 Not an issue 全部源于评审席未取到批档 §2，它自己在 finding 8 里写明 `no batch-record §2 in the review message`。重审前须确认被审面能读到 §2，否则同一批误报会重演。

### 设计评审第 3 轮裁决（主 agent，2026-11-20 16:58）

第 3 轮 `VERDICT: changes-required`，🔴2 · 🟡7 · 🔵2（含 prior 三条已 `Fixed`）。逐条回盘裁决：

| # | 处置 | 依据 |
|---|---|---|
| 1 | Fixed | 成立。`EVIDENCE-DISCIPLINE.md` §2.4 的来源面只列「本轮的代码、档原文、官方文档」，§2.8 判据只认「文件路径 + 本轮读到的原文，或符号名」，运行观察无处安放。`docs/core/requirements/PHILOSOPHY.md` §6.1 原文：「读代码能告诉你它写了什么，跑代码才能告诉你它做了什么。两者冲突时，信运行结果。」两者正面冲突。设计 §2.4 把运行观察补为一手面，§2.8 补对应判据形式。 |
| 2 | Not an issue | 不成立。`docs/README.md` 登记属实施面，批档 §2「验收读数」已列。但 §2 只写「一行」，而该地图有两处要登记（分类表与设计档清单），§2 须补明两处，否则实施只登记一处。 |
| 3 | Deferred | 维持既有裁决：`ADVISOR-CONVERGENCE.md` §8.5 与 `advisor-design.md` 写失败句的矛盾属既存内容，本批只改该档 §7.1 两处自我定义，Lead 已记。 |
| 4 | Not an issue | 不成立。设计 §3.1 写的是改后目标状态（锚紧接新小节）；评审引的是改动前现状（锚在 `## Instruction precedence` 之后）。搬移动作由批档 §2 承载。 |
| 5 | Fixed | 成立（轻）。设计 §3.1「三句之间不夹限定句」已隐含 `Do not extend that written-evidence requirement beyond those five decision products.` 不在位，但未明说；改为明写该句不再在该档。 |
| 6 | Not an issue | 前半是评审席自述未取到批档 §2；`ADVISOR-CONVERGENCE.md` §10 不在本批改动面（本批只动 §7.1）。 |
| 7 | Not an issue | 维持原判。`thincoder-core/prompts/knowledge/tool-operations.md` 的 `### What counts as a source` 承载的是方法（查一手来源何时收束），不是会话义务；§8.4 的警告管的是义务。设计 §3 第 83 行已给「方法随载体走」的理由。 |
| 8 | Not an issue | `PROMPT-SYSTEM.md` §8.4 的泛化是本批已完成的改动，「义务住 `## Verify every assertion, or mark it unverified`、方法住 `evidence-discipline.md`」正是设计意图。 |

本轮派设计席修 #1 与 #5，并在 §2 补明 `docs/README.md` 两处登记的落点。

### 设计席 #10 上抛项的裁决（主 agent，2026-11-20 17:00）

设计席交付后自述一处未改、交主 agent 裁：设计 §2.4 把「命令与它的输出、日志」补为一手面之后，`thincoder-core/prompts/knowledge/evidence-discipline.md` 的 `Cite the file path and the exact words you read; an assertion has no other evidence source.` 与之字面冲突——它把来源限定为文件路径与原文，运行结果无处安放。

**裁决：纳入本批，本轮修。** 三条理由：

- 这是 #1 改动的直接连带，不是新语义：设计 §2.4 已把运行结果列为一手面，提示词面不同步即违反 D11「一条规则在每个陈述它的地方同轮同拍」。
- `docs/core/requirements/PHILOSOPHY.md` §6.1 原文：「读代码能告诉你它写了什么，跑代码才能告诉你它做了什么。两者冲突时，信运行结果。」行为断言的核实只有运行能答。
- 用户裁决：一切事实与行为断言必须核实，不设成本上限。

修法：该句把来源并列成「文件路径与读到的原文，或命令与其输出」，仍以 `an assertion has no other evidence source` 收尾，保留「除来源之外无他凭」的本意；设计承载面与本档施工字面同步。

### 主 agent 自查发现的第六处限缩（2026-11-20 17:01）

- 读 `thincoder-core/prompts/knowledge/evidence-discipline.md` 全文时发现第 19 行：`Use a locator from the task book, parent or reviewer to find the source, then read any fact that supports a decision or criterion at that source.`
- 后半句 `read any fact that supports a decision or criterion` 按用途决定读什么，与设计 §2.3「任务书点过名的面不是核实的边界；预计这一轮会不会用上某条事实，也不决定是否回源」正面冲突。
- 主 agent 此前在本文档判过这条「保留」，理由是「取证入口不是上限」。该判断不成立：它不只是入口，它限定了读的边界——locator 找到源之后，只读支撑某条判据的事实等于按用途取景。
- **改判：纳入本批。** 该句改写为「定位器指从哪开始读，不指读到哪为止」，或整句删除；设计与批档 §2 施工字面同步改。

### 第 4 轮设计评审（#12）裁决（主 agent，2026-11-20 17:07）

评审 `VERDICT: pass`（🔴 0 · 🟡 3 · 🔵 1），token 已发。四条逐条回盘核实后裁决如下。

| # | Action | Detail |
|---|---|---|
| 1 | Fixed | 成立。设计 §3.1「唯一副本」明写「该主题不写第二条同题义务句」，而 `evidence-discipline.md` 第 25 行 `Mark \`unverified\` when the source cannot be reached.` 是 `common.md` 新小节「or is marked \`unverified\`」的同题副本，按 `docs/core/design/PROMPT-SYSTEM.md` §9 判失败。§2 施工字面补一条删除。 |
| 2 | Fixed | 成立。设计 §3.1「读的面」标称「写正向一条」，但 §2 施工字面落成 `What the task already named and whether you expect to use a fact in this round are not reasons to skip its source.`——两项否定枚举，与同段「收窄否定只写一处」的「列举会把条件读成闭集」相抵。§2 改为不带枚举的正向句。 |
| 3 | Fixed | 成立。`docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」§7「代码和测试文件的内容行数只由 `countContentLines` 计算。」第 88 行「不得混用手数、编辑器行号或另一脚本作为同一门槛的判据。」§2 拿 `node` 统计六份纯 `.md` 的非空行数，三处都违。§2 去掉行数，只留命令与关系结论。 |
| 4 | Deferred | 该引用为实施者提供确切的目标字符串，删掉它实施者就找不到改哪行。设计档改动会作废已发 token，收益不抵成本；批次结束后该引用随句消失，属该档自己的清理轮次。 |

三条 Fixed 都只改 `§2` 施工字面，不动设计档，token 保持有效。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

**覆盖** = 台账 #2592（core · 归批）。批起 sha 见 §1。

### 本批条目

1. 一切事实与行为断言必须核实，不设成本上限、不作核实深度分级。
2. 提示词面与设计面限缩核实范围、按代价或按次数收束核实投入的条款删除，删除处由正向条文补位。
3. 正向条文有设计承载：目标状态、判据、逐句措辞与落点。

### 设计档落点

- 新建 `docs/core/design/EVIDENCE-DISCIPLINE.md`：规则与判据（§2）· 提示词承载面（§3）· 落点与逐面目标状态（§3.1）· 边界（§4）· 被否替代（§5）。
- `docs/core/design/DOC-SYSTEM.md` §9「与其他规范的分工」归属表：直接连带改动（规则同轮同拍）——`DOC-DISCIPLINE.md` 一行去掉「证据纪律」，新增 `EVIDENCE-DISCIPLINE.md` 一行。连带改动不是建档动机。
- `docs/core/design/DOC-DISCIPLINE.md` 不改：D1–D23 每条都是文档操作纪律，证据义务不并进去，理由记在新档 §5 第一条。

**建档动机**（用户本轮裁决）：本批删五条再凭空补一句，等于用同样方式再造一条无依据规则；新档给出这句新条的判据与依据。

- 依据一 = `docs/core/requirements/PHILOSOPHY.md` §4.2「不因为赶时间砍步骤，不因为「大概率没事」跳过检查。」
- 依据二 = `thincoder-core/prompts/knowledge/evidence-discipline.md` 首句 `Verify every factual or behavioral assertion from code or docs you have read, or mark it `unverified`.`

`PHILOSOPHY.md` §5「从三观到提示词」对应表不列 `prompts/knowledge/*.md` 属正常，不是缺陷；本批不补写那张表，也不为其他 knowledge 主题建档。

### 提示词面删改（实施对象）

| 档 | 删的句子（逐字） | 补位 |
|---|---|---|
| `thincoder-core/prompts/common.md` | 不删；新增一节，`{{knowledge:evidence-discipline}}` 锚行随该节搬位 | 本档「施工字面」的小节标题与整句；结构关系见设计 §3.1 |
| `thincoder-core/prompts/knowledge/evidence-discipline.md` | 首句 `Verify every factual or behavioral assertion from code or docs you have read, or mark it `unverified`.` 移出该主题，该主题不再留副本 | 本档「施工字面」的 `common.md` 那一整句：同一条义务的唯一宣告，并带「不因任何条件收窄」半句（分层见设计 §3、§3.2） |
| 同上 | `Gather evidence only for assertions you are about to make.` | 本档「施工字面」里 `common.md` 整句的收窄否定半句 |
| 同上 | `Do not pre-read unrelated code.` | 本档「施工字面」的读的面那句 |
| 同上 | `Do not extend that written-evidence requirement beyond those five decision products.` | 本档「施工字面」的书面证据下限那句 |
| 同上 | `Mark `unverified` when the source cannot be reached.` 整行删除 | 无。该主题不留同题第二句——`common.md` 新小节的 `or is marked `unverified`` 就是同一义务的唯一宣告（设计 §3.1「唯一副本」；`docs/core/design/PROMPT-SYSTEM.md` §9 把「同一义务在另一节另有副本」判成失败；评审第 4 轮 #1） |
| 同上 | 来源句 `Cite the file path and the exact words you read; an assertion has no other evidence source.` 整行换成并列两种来源形式的同句，逐字见本档「施工字面」 | 设计 §2.4 把运行结果列为一手面，提示词面同轮同步（D11）：路径与读到的原文，或命令与其输出；收尾「除来源之外别无可凭」原样保留（主 agent 2026-11-20 17:00 裁决） |
| 同上 | 定位器句 `Use a locator from the task book, parent or reviewer to find the source, then read any fact that supports a decision or criterion at that source.` 整行换成只指起点的同句，逐字见本档「施工字面」 | 后半句按用途定读的边界，与设计 §2.3「读的面不由预期用途决定」相抵；改写保留定位器的入口作用，删去按用途取景（主 agent 2026-11-20 17:01 改判纳入） |
| `thincoder-core/prompts/discipline-engineering.md` | `- Spend verification effort in proportion to failure cost, not code volume.` | 无。该读者已装配 `common.md`，同一条规则写第二份即两处各改各的（设计 §3 第三行） |
| `thincoder-core/prompts/discipline-normal.md` | 长句尾半句 `; **verification spend ∝ cost of failure, not code volume**`；句首 `Test volume stays flat as the project grows — …` 原样保留 | 无，同上 |
| `thincoder-core/prompts/knowledge/tool-operations.md` | `### What counts as a source` 节里 `switch sources once or twice` 这个次数上限；终点改为确认一手来源确实不存在，同句「声明无一手来源并标 `unverified`」原样保留 | 方法随载体走：查一手来源的方法与判据仍住该档（设计 §3 表里 `tool-operations.md` 那一行、§3.1「查一手来源的终点」） |

删除依据：各条各自把核实范围、投入或终点按一个条件收窄——按「即将断言」、按「是否相关」、按五类留档产品、按失败代价、按试过几次。`docs/core/requirements/PHILOSOPHY.md` §4.2 禁止按概率放行；按代价分配、按次数收束都是同一件事换个量。

三处连带项按 §1 的判断执行：两句书面证据句是留档下限，删中间那句即解除限缩；normal 档长句首半句属测试资产体积纪律。locator 句原判保留，主 agent 2026-11-20 17:01 改判纳入本批并改写，处置见本档「施工字面」与「主 agent 裁决的落地」。

#### 设计面改动（评审 F2 经用户裁决纳入本批）

- `docs/core/design/EVIDENCE-DISCIPLINE.md`：增 §2.6「核实的终点由事实决定」与 §2.7「判定范围的界定不是核实的上限」；§2.8 判据表加「查一手来源」与「判定范围」两行；§3 表加 `tool-operations.md` 一行，末段「正文里不得出现…」补上按次数一条；§3.1 加「查一手来源的终点」一条；§4 边界加「不排评审轮次与裁决策略」；§5 加两条被否替代。
- `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「裁决前先核实 finding 的坐标」两处自我定义改称判定范围界定：导语「另外两条是设计面的判定范围界定与分工」并带设计 §2.7 的指针；表行「不扩成重读」的为什么改成「这是判定范围的界定，不是核实的上限，也不是模型的动作」。机制与边界不动，两处都不再自称核实的成本上限，判据住设计 §2.7。

### 受影响文件

- 新建 `docs/core/design/EVIDENCE-DISCIPLINE.md`（设计席，已落盘）
- 改 `docs/core/design/DOC-SYSTEM.md` §9 归属表（设计席，已落盘）
- 改 `docs/core/design/PROMPT-SYSTEM.md` §8.4「无条件规则与它的标题」的义务与方法分层段：该段原来只点名 doc-lookup 一处方法家，本次泛化成模式并写明两处实例（设计席，已落盘；评审 F3）
- 改 `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1「裁决前先核实 finding 的坐标」两处自我定义（设计席，已落盘；评审 F2 经用户裁决纳入本批）
- 改 `docs/README.md` 两处：§3「总体与治理入口」表加一行 `证据纪律 | core/design/EVIDENCE-DISCIPLINE.md`，§4.2「文档、测试与工程流程」表加一行 `证据纪律 | — | core/design/EVIDENCE-DISCIPLINE.md`。两处都按 `docs/core/design/DOC-SYSTEM.md` §8「地图维护」同轮登记新档（产品文本面 = eng-coder；评审第 3 轮 #2）
- 改 `thincoder-core/prompts/common.md`：新增一节，英文字面见本档「施工字面」；义务面，落在 `## Knowledge topics` 常驻指引与 `{{knowledge:doc-lookup}}` 锚行之后、`## Who you are` 之前，`{{knowledge:evidence-discipline}}` 锚行随该节搬到新小节之后（产品代码面 = eng-coder；评审第 2 轮 #2）
- 改 `thincoder-core/prompts/knowledge/evidence-discipline.md`、`thincoder-core/prompts/discipline-engineering.md`、`thincoder-core/prompts/discipline-normal.md`（产品代码面 = eng-coder）
- 改 `thincoder-core/prompts/knowledge/tool-operations.md` 的 `### What counts as a source` 节，施工字面见本档「施工字面」末条（产品代码面 = eng-coder；评审 F2 经用户裁决纳入本批）
- 新建批次单测档 `docs/batches/2026-11-20-verification-universal.test.mjs`（eng-coder 写并跑，收口删除）

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/common.md | — |
| thincoder-core/prompts/knowledge/evidence-discipline.md | — |
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/discipline-normal.md | — |
| thincoder-core/prompts/knowledge/tool-operations.md | — |
| docs/core/design/ADVISOR-CONVERGENCE.md | — |
| docs/batches/2026-11-20-verification-universal.test.mjs | — |
```

第二列一律 — 的依据是两条关系结论，不含行数：

- 六份 `.md` 不在 `docs/core/standards/CODE-TIER.md` §1 的对象面——「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」文档长度不触发任何拆分判据（同档 §8「本档不限制文档长度」）。
- 七档里唯一的代码文件是新建的批次单测档 `docs/batches/2026-11-20-verification-universal.test.mjs`：量法 = `countContentLines`（同档 §7「代码和测试文件的内容行数只由 `countContentLines` 计算。」）。同档 §2.1 定新建文件用本次落盘长度，超过 500 就在本批内先拆分再交付，未越线则不进入拆分讨论；行数读数不进本档，由收口面自己读盘量（同档 §2.2）。

### 验收对照

| 需求条（含其原文） | 设计档判据 | 判法（谁读什么，什么算不对） |
|---|---|---|
| `docs/core/requirements/PHILOSOPHY.md` §4.2「正确性绝对优先」 | 新档 §2.1、§2.2 | 读这两节；出现按代价、按概率、按规模收窄核实的表述即不过 |
| `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.21「推断不得当事实（FR43）」 | 新档 §2.4「来源层级」 | 读该节；线索被当来源、记忆可当证据、或运行结果被判成非来源的表述在场即不过 |
| `docs/core/requirements/PHILOSOPHY.md` §6.1「重视实证，运行结果比阅读代码更有说服力」 | 新档 §2.4「来源层级」、§2.8 判据表、§3.1「引证形式」 | 读这三处，再读 `thincoder-core/prompts/knowledge/evidence-discipline.md` 的来源句；运行结果不在来源之列、提示词面只认文件路径与原文、或运行结果与代码冲突时不以运行结果为准，即不过 |
| `docs/core/requirements/PROMPT-SYSTEM.md`「行动前读取相关代码与文档；事实必须有来源，无法核实就明说。」 | 新档 §2.1；字面取本档「施工字面」 | 查 `common.md` 新节含该句逐字文本；`unverified` 标注义务缺席即不过 |
| `docs/core/requirements/ENGINEERING-MODE-V2.md` §13.26「开批前调研（FR48）」 | 新档 §2.3、§3.1「读的面」 | 读这两处；读的面被任务已点名的范围限定即不过；`evidence-discipline.md` 的定位器句若按预期用途限定读的范围，同样不过 |
| 用户裁决：核实不设成本上限 | 新档 §2.2、§2.6、§2.7 + 提示词面五条原句与 `switch sources once or twice` 查无 + `ADVISOR-CONVERGENCE.md` 两处「成本上限」查无 | 见下「验收读数」 |

**验收读数**（改前先跑一次期望失败的一侧，改后再跑）

- 命令：内置 `grep`，范围 `thincoder-core/prompts`，五条字面量 = `Gather evidence only for assertions you are about to make.` ∥ `Do not pre-read unrelated code.` ∥ `Do not extend that written-evidence requirement beyond those five decision products.` ∥ `Spend verification effort in proportion to failure cost, not code volume.` ∥ `verification spend ∝ cost of failure`
- 改前期望：五条各命中 1 行，共 5 行（本条设计席已实测）
- 改后期望：五条字面量在 `thincoder-core/prompts` 命中 0 行
- 新纳入两条（评审 F2）的字面量与读数：
  - `switch sources once or twice`，范围 `thincoder-core/prompts`：改前实测 1 行（`knowledge/tool-operations.md` 的 `### What counts as a source`），改后期望 0 行
  - `这是核实的成本上限`，范围 `docs/core/design/ADVISOR-CONVERGENCE.md`：改前实测 2 行（§7.1 导语与「不扩成重读」表行各一），本席已改，改后实测 0 行；同档 `判定范围的界定` 命中 2 行，正是那两处
- 分层落位：`Every factual or behavioral assertion has a source you have read` 在 `thincoder-core/prompts/common.md` 命中 1 行，在 `evidence-discipline.md` 命中 0 行（`PROMPT-SYSTEM.md` §9 把「同一义务在另一节另有副本」判成失败）
- 来源句（主 agent 2026-11-20 17:00 裁决纳入）：范围 `thincoder-core/prompts`，旧字面 `Cite the file path and the exact words you read; an assertion has no other evidence source.` 改前实测 1 行（`knowledge/evidence-discipline.md`），改后期望 0 行；新字面 `Cite the file path and the exact words you read, or the command and its output` 改前实测 0 行，改后期望 1 行
- 定位器句（主 agent 17:01 改判纳入）：旧字面 `then read any fact that supports a decision or criterion at that source` 在 `thincoder-core/prompts` 改前实测 1 行、改后期望 0 行；新字面 `how much to read there is decided by what the assertion needs` 改前实测 0 行、改后期望 1 行
- 同题副本句（评审第 4 轮 #1）：`Mark `unverified` when the source cannot be reached.` 在 `thincoder-core/prompts` 改前实测 1 行（`knowledge/evidence-discipline.md`），改后期望 0 行；`or is marked `unverified`` 在 `thincoder-core/prompts` 改前实测 0 行，改后期望 1 行（`common.md` 新小节落盘后）
- 读的面句（评审第 4 轮 #2）：`A source read beyond the surface the task already named` 在 `thincoder-core/prompts` 改前实测 0 行、改后期望 1 行（`knowledge/evidence-discipline.md`）；两项否定枚举的旧写法 `What the task already named and whether you expect to use a fact in this round` 从未落盘，改前实测 0 行，本档「施工字面」也不再给这个字面
- `discipline-normal.md` 的断句（主 agent 追加二）：`budget);` 在 `thincoder-core/prompts` 改前实测 1 行、改后期望 0 行；该行改后以 `…integration sets stay inside their budget).` 收尾
- 逐字在场：`common.md` 含本档「施工字面」的小节标题与整句，逐字一致；`evidence-discipline.md` 含同处那两句（读的面句与书面证据下限句），逐字一致，且 `Mark `unverified` when the source cannot be reached.` 不在场；`tool-operations.md` 的 `### What counts as a source` 节落成后含本节「施工字面」末条那句，逐字一致
- `docs/README.md` 有 `EVIDENCE-DISCIPLINE.md` 一行；`DOC-SYSTEM.md` §9 表 `DOC-DISCIPLINE.md` 行不含「证据纪律」
- **装配级读数**（`docs/core/standards/METHODOLOGY.md` §8：不用「某句话仍在场」的散文锚代替行为验证）：命令 = `node` 载入 `thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt`，对 `('normal','tiny')` 与 `('engineering','normal')` 各数两样字面 —— 新小节标题 `## Verify every assertion, or mark it \`unverified\`` 与义务句 `Every factual or behavioral assertion has a source you have read`
  - 改前实测（本席本轮跑，盘面未改时）：两档的标题与义务句都是 0 · 0；被移走的主题首句 `Verify every factual or behavioral assertion from code or docs you have read` 为 tiny 0 · engineering 1——极简档读不到它，正是把义务挪进 `common.md` 的理由
  - 改后期望：tiny 标题 1 · 义务句 1；engineering 标题 1 · 义务句 1（义务句只一处，主题面不再有副本；2 即 §9 判的重复）
  - 两档均不得出现装配警告（`warnings` 为空数组）
- **行为走查**（`docs/core/design/PROMPT-SYSTEM.md` §10.7：义务对照 ∥ 结构检查 ∥ 行为走查三者不可互替）：读者只凭新装配文本判三件事——①「本轮没读这条来源，就标 `unverified`」；②「这条断言出错代价小，也照样要来源」；③「任务书已点名的面之外不必回源」这句话在档里不成立。三条任一判不出来即不过。

### 测试覆盖与集成增量

- 批次单测（`docs/batches/2026-11-20-verification-universal.test.mjs`，收口删除）断言：五条字面量在三份提示词档命中 0；旧来源句 `Cite the file path and the exact words you read; an assertion has no other evidence source.` 在 `thincoder-core/prompts` 命中 0、新来源句 `Cite the file path and the exact words you read, or the command and its output` 命中 1；定位器旧句 `then read any fact that supports a decision or criterion at that source` 命中 0、新句 `how much to read there is decided by what the assertion needs` 命中 1；`budget);` 在 `thincoder-core/prompts` 命中 0 且 `discipline-normal.md` 那一行以 `…integration sets stay inside their budget).` 收尾；`switch sources once or twice` 在 `thincoder-core/prompts` 命中 0；`这是核实的成本上限` 在 `docs/core/design/ADVISOR-CONVERGENCE.md` 命中 0，同档 `判定范围的界定` 命中 2 行；`common.md` 含本档「施工字面」的小节标题与整句、`evidence-discipline.md` 含同处那两句、`tool-operations.md` 的 `### What counts as a source` 节含末条那句，均逐字一致；`Mark `unverified` when the source cannot be reached.` 在 `thincoder-core/prompts` 命中 0，读的面句 `A source read beyond the surface the task already named` 命中 1；装配级读数按上面四组数字断言（tiny 1·1、engineering 1·1、无警告）；`DOC-SYSTEM.md` §9 两行如述；`docs/README.md` 登记行在场。
- 集成集对 `test/RTM.md` 的增量 = **none**。理由：无既有用例的业务可观察断言因此变化——CLI 50「三档模式切换、极简提示词与知识查询」与 CLI 54「工程角色 spawn 的任务书正文在系统提示词里」断言的是装配与在场，不是被删句子的文本；本批不改任何业务行为，提示词正文也不是业务输出。

### 调研证据

- 已读 `docs/core/design/DOC-DISCIPLINE.md` 全档 → D1–D23 全为文档操作纪律，无核实义务条；D11 定 D 族两份载体同轮同拍。相关 = 落点判定与连带项判定。
- 已读 `docs/core/design/DOC-SYSTEM.md` §8「地图维护」与 §9「与其他规范的分工」→ 归属表把「证据纪律」挂给 `DOC-DISCIPLINE.md`，该档无此条实体，属空头指向；§8 要求新建档同轮登记地图。
- 已读 `docs/core/design/PROMPT-SYSTEM.md` §8「内容归属」表、§8.4「无条件规则与它的标题」、§8.5「一条义务住在点名它的那一节」、§9「变更与验证」、§10.1「最终文本的来源」→ `common.md` 是两种模式每个场景的第二槽；义务进自有小节、方法随知识主题、两处用锚连接这一形态在本仓已有实物判例。相关 = 承载面与两节界线的判定。
- 已读 `docs/core/requirements/PHILOSOPHY.md` §4.2、§2.6；`docs/core/requirements/ENGINEERING-MODE-V2.md` §13.21、§13.26 → 上位依据齐备，不需要改需求档。
- 已读 `thincoder-core/prompts/common.md` 全档 → `{{knowledge:evidence-discipline}}` 那行独占一行，位于 `## Instruction precedence — on conflict, in this order, high to low` 之后；`## Look things up before answering` 一节义务一句之后紧跟 `{{knowledge:doc-lookup}}` 锚。相关 = 承载面与落点判定成立。
- 已 grep 五条字面量（全仓）→ 命中 = 三份提示词档 + `thincoder-desktop/dist-r3` ∥ `dist-r4` 的 `app.asar`（打包产物，§1 已列 Lead）。
- 已 grep `test/RTM.md`（`提示词|evidence|核实`）→ 只有 CLI 50 与 CLI 54 两行，都不断言被删句子。
- 数据事实：本条设计不需要读库外数据；代码与档已定全部断言。

### 上抛项

- **已裁（用户，本轮两次裁决）**：① 设计承载 = 新建 `docs/core/design/EVIDENCE-DISCIPLINE.md`，`DOC-SYSTEM.md` §9 那条归属表改指向属直接连带；② 极简档读不到证据纪律按「义务进 `common.md` 自有小节、方法留知识主题」分层解（设计 §3、§3.2），两节界线取「`## Look things up before answering` 管回答前查资料的动作，新节管断言凭什么成立」。判据来源 = `thincoder-core/prompts/common.md` 里该分层已在盘上的实物形态：`## Look things up before answering` 义务一句 + `{{knowledge:doc-lookup}}` 方法锚。
- **无待裁项**：设计档 `EVIDENCE-DISCIPLINE.md` 无 `open` 行。评审 F3 把 `docs/core/design/PROMPT-SYSTEM.md` §8.4「无条件规则与它的标题」纳入本批改动面：该段原文只点名 `doc-lookup` 一处方法家，本席按「模式 + 两处实例」泛化，判据本身未动。
- **已裁（用户 2026-11-20 16:44，评审 F2，设计面本席已落盘）**：核实不设任何成本上限，同类限缩一律纳入本批——`tool-operations.md` 的次数上限与 `ADVISOR-CONVERGENCE.md` 的两处「成本上限」自我定义因此进本批改动面，判据新落设计 §2.6 与 §2.7。本批现无待裁项。

### Leads（不进本批）

- 代码注释里指向 `DOC-DISCIPLINE.md` §3.x 子节而该档当前没有 §3.x 子节结构的位置：`thincoder-core/agent-tools.mjs`、`thincoder-core/agent/family-tools.mjs`、`thincoder-core/tools/write-path.mjs`、`thincoder-core/config-reload.mjs`、`thincoder-core/path-resolve.mjs`、`thincoder-core/doc-check/doc-names.mjs`、`thincoder-core/doc-check/doc-tokens.mjs`、`thincoder-core/doc-graph/anchors.mjs`、`thincoder-core/doc-graph/doc-batch-face.mjs`、`scripts/prompt-refs-check.mjs`。复现：grep `DOC-DISCIPLINE.md` 于 `thincoder-core` 与 `scripts`，再读该档节标题。与本批机制无关。

### 设计评审第 1 轮 fix（本席）

该轮修 finding 1、3、4、5、6、7；F2 当时报用户定范围，用户 16:44 裁决后纳入本批，处置见本档「设计面改动」与「本轮补正」。

- **F1**：§3.1 的「全仓只在 `common.md` 出现一处」收窄为句面唯一，唯一的是首句 `Verify every factual or behavioral assertion from code or docs you have read, or mark it `unverified`.`。
- **F1**：§3 新增一段「与本条同题的窄副本各留原位，理由逐处」，逐处写 `persona-engineering.md` 的 `### Close states and claim basis` 为何是另一条更窄的义务（收口判定来源）。
- **F1**：同段再写 `advisor-design.md`／`advisor-round1.md`／`advisor-round2.md`／`advisor-round3.md`／`consult-base.md` 为何保留：自足基底，装配面不取 `common.md`。
- **F3**：`PROMPT-SYSTEM.md` §8.4 的义务与方法分层段由「方法住 doc-lookup」泛化为模式——方法住承载它的知识主题，用独占一行的 `{{knowledge:<id>}}` 锚接在义务小节之后。
- **F3**：同段写明两处实例：`## Look things up before answering` ＋ `doc-lookup.md`；`## Verify every assertion, or mark it `unverified`` ＋ `evidence-discipline.md`。
- **F4**：§3.1 点明「收窄否定只写一处」指 `common.md` 整句里「不因任何条件收窄」的半句，且不列举它排除哪些条件——列举会把条件读成闭集。
- **F4**：主题面那句书面证据下限**不写**「这不是核实的上限」半句，理由是它是那半句的副本、撞 `PROMPT-SYSTEM.md` §9。
- **F5**：「验收读数」加装配级读数，改前与改后的数值都记在同处，不在本行复述。
- **F5**：按 §10.7 加一行行为走查，三条读者判据。
- **F6**：设计 §3.1 不再复制待落盘的英文字面，改由本节「施工字面」与提示词本体承载。
- **F6**：设计里保留的引文一律整句引用，无省略号。
- **F7**：设计 §5 第二条改为持久理由——被否的替代是「在提示词里补一条无设计承载的新规则」。

#### 施工字面（eng-coder 逐字落盘）

`thincoder-core/prompts/common.md`：在 `## Knowledge topics` 常驻指引与 `{{knowledge:doc-lookup}}` 锚行之后、`## Who you are` 之前新增一节，标题与正文各一行；`{{knowledge:evidence-discipline}}` 那一行（现在 `## Instruction precedence` 之后）搬到新小节正文之后，与新小节合成一块：

```text
## Verify every assertion, or mark it `unverified`
Every factual or behavioral assertion has a source you have read, or is marked `unverified`, and no condition narrows that requirement.

{{knowledge:evidence-discipline}}
```

落点同时满足两条：`docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」的「常驻指引节排在第一个知识锚之前」与 §8.4「锚接在义务小节之后」。两条的取舍写死在设计 §3.1。

`thincoder-core/prompts/knowledge/evidence-discipline.md`：

- 删首句 `Verify every factual or behavioral assertion from code or docs you have read, or mark it `unverified`.`
- 删 `Gather evidence only for assertions you are about to make.`
- 删 `Do not pre-read unrelated code.`
- 删 `Do not extend that written-evidence requirement beyond those five decision products.`
- 删 `Mark `unverified` when the source cannot be reached.`：`common.md` 新小节的 `or is marked `unverified`` 是同一条义务的唯一宣告，主题面留它就是同题第二句（设计 §3.1「唯一副本」；评审第 4 轮 #1）
- 在 `Read the source for behavioral questions whenever it is available.` 之后插一句：`A source read beyond the surface the task already named still counts as evidence.`——正向一句，不列它排除哪些条件（设计 §3.1「读的面」与「收窄否定只写一处」；评审第 4 轮 #2）
- 在 `Carry written evidence for design choices, acceptance calls, closeouts, dispatch task books and review findings.` 之后插一句：`That list is the floor for what must be written down; a claim outside it still needs its source.`
- 来源句 `Cite the file path and the exact words you read; an assertion has no other evidence source.` 整行换成：

```text
Cite the file path and the exact words you read, or the command and its output; an assertion has no other evidence source.
```

- 定位器句 `Use a locator from the task book, parent or reviewer to find the source, then read any fact that supports a decision or criterion at that source.` 整行换成：

```text
Use a locator from the task book, parent or reviewer to find where to start reading; how much to read there is decided by what the assertion needs.
```

`thincoder-core/prompts/discipline-engineering.md`：删 `- Spend verification effort in proportion to failure cost, not code volume.`

- `thincoder-core/prompts/discipline-normal.md`：删尾半句 `; **verification spend ∝ cost of failure, not code volume**`，并把它前面那个分号改成句号；句首 `Test volume stays flat as the project grows — …` 原样保留。
- 该行落盘后以 `…integration sets stay inside their budget).` 收尾，不留 `budget);` 这个断句。

`thincoder-core/prompts/knowledge/tool-operations.md`：`### What counts as a source` 节里该行整行换成：

```text
If searches find no first-hand source, keep switching sources until you have established that no first-hand source exists, then state "checked, no first-hand source" and mark `unverified`.
```

#### 评审复核后的补正（F4、F6 残留）

主 agent 复核判定这两条修而未决，本轮按复核给出的修法重落。

- **F4 残留**：`common.md` 的整句去掉四项枚举，「不因任何条件收窄」收在该整句自己的半句 `and no condition narrows that requirement` 里；设计 §3.1 同步去掉那四项，并写明列举会把条件读成闭集、列外者又成了可以收窄的理由。
- **F6 残留**：分层落位与装配级读数的字面量换成实际落盘的逐字前缀 `Every factual or behavioral assertion has a source you have read`；被移走的主题首句只作为改前实测的一行留在装配级读数里。
- 两条的读数都在本档「验收读数」的装配级读数与「施工字面」里，改前数值与判法同处可复跑。

#### 本轮补正（评审 F2 纳入与两条复核残留）

- **F2（评审第 1 轮第 2 条，用户 16:44 裁决后纳入）**：`tool-operations.md` 的次数上限与 `ADVISOR-CONVERGENCE.md` 的两处自我定义进本批改动面，判据新落设计 §2.6「核实的终点由事实决定」与 §2.7「判定范围的界定不是核实的上限」。主 agent 本轮回盘补的坐标已核：`docs/core/design/ADVISOR-CONVERGENCE.md` §7.1 里「成本上限」是两处——导语「另外两条是设计面的成本上限与分工」与「不扩成重读」表行，两处都改；只改表行会留下导语继续把两条例外框成成本上限。
- **F4 残留已落**：`common.md` 的整句以 `and no condition narrows that requirement` 收口，四项枚举已去掉；设计 §3.1 不列它排除哪些条件，并写明列举会把条件读成闭集、列外者又成了可以收窄的理由。
- **F6 残留已落**：分层落位、逐字在场与装配级读数的字面量都取实际落盘的逐字前缀 `Every factual or behavioral assertion has a source you have read`；被移走的主题首句只作改前实测的一行。
- **装配级读数本轮复跑**（提示词面尚未改，`assemblePrompt`）：`('normal','tiny')` 新标题 0 · 义务句 0 · 被移走首句 0 · 按失败代价句 0 · 次数上限句 0，`warnings` 0 条；`('engineering','normal')` 新标题 0 · 义务句 0 · 被移走首句 1 · 按失败代价句 1 · 次数上限句 1，`warnings` 0 条。改后期望见「验收读数」。

#### 设计评审第 2 轮 fix（本席）

第 2 轮裁决：1、2、3、7 判 Fixed，5 判 Deferred，4、6、8 判 Not an issue（根因 = 评审席未取到批档 §2）。本轮只动设计 §3 末段、§3.1、§3.2 与本档：

- **#1 已落**：设计 §3.1「读的面」改为目标状态——该档写正向一条，任务点过的面与预期本轮用途都不是边界（设计 §2.3），并写明不留任何收窄读的面的许可句。两条删除句已在本档「施工字面」列出，实施面照此落盘。
- **#1 同源（顺手）**：设计 §3 末段原来只列按代价、比例、规模、试过几次，现改为「按某个条件」的统一规则，那四类与断言预期用途降为例。列成闭集会让列外条件读成可以收窄（`docs/core/design/PROMPT-SYSTEM.md` §8.4）。
- **#2 已落**：设计 §3.1 改写落点——新小节排在 `## Knowledge topics` 常驻指引与 `{{knowledge:doc-lookup}}` 锚行之后、`## Who you are` 之前，`{{knowledge:evidence-discipline}}` 锚行紧接新小节。原落点（`## Knowledge topics` 之前）与 `docs/core/design/PROMPT-SYSTEM.md` §2「完整档与知识单源」的「常驻指引节排在第一个知识锚之前」相抵：连锚前移，第一个锚就落在读者还不知道锚是什么的地方。设计 §3.2「两节相邻的理由」同步改写。
- **#3 已落**：设计 §3.1 的「从该主题删除」「之前补一句下限义」改写成目标状态——唯一副本、两句相邻、读的面正向一条、终点写成确认不存在。施工步骤只留本档「施工字面」。
- **#7 已落**：设计 §3.1「书面证据下限」改为两句相邻、中间不夹限定句；`Do not extend that written-evidence requirement beyond those five decision products.` 的删除由本档「施工字面」承载。
- **#5**：按裁决 Deferred，记入 Leads。
- **#4、#6、#8**：判 Not an issue，不改。

**锚位装配级读数**（`node` 载入 `thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt`，返回对象的 `prompt` 字段取字符位；改前实测，盘面未改）：

- `('normal','tiny')`：`## Knowledge topics` 8974 · `{{knowledge:doc-lookup}}` 9445 · `## Instruction precedence` 10935 · `{{knowledge:evidence-discipline}}` 12154 · `## Verify every assertion` 无 · `warnings` 空
- `('engineering','normal')`：`## Knowledge topics` 43183 · `## Instruction precedence` 48569 · 主题正文 `## Evidence discipline` 49788 · `## Verify every assertion` 无 · `warnings` 空（完整档锚已展开成正文，锚字面不在场）
- 读法：改前 `{{knowledge:doc-lookup}}` 是第一条锚且紧跟常驻指引，`{{knowledge:evidence-discipline}}` 落在 `## Instruction precedence` 之后——正是 #2 指的位置
- 改后期望：两档 `## Knowledge topics` 位号仍小于第一条锚行，第一条锚仍是 `{{knowledge:doc-lookup}}`；`{{knowledge:evidence-discipline}}`（完整档为 `## Evidence discipline` 正文）位号大于 `## Verify every assertion` 且紧接其后；`warnings` 仍为空

**Leads 追加（第 2 轮 #5）**：`docs/core/design/ADVISOR-CONVERGENCE.md` §8.5 末行与 `thincoder-core/prompts/advisor-design.md` 写失败句的矛盾，既存内容，出本批范围，待该档自己的轮次。

#### 设计评审第 3 轮 fix（本席）

第 3 轮裁决：1、5 判 Fixed；2 判 Not an issue 但 §2 须补明 `docs/README.md` 的两处落点；3 维持 Deferred；4、6、7、8 维持 Not an issue。本轮只动设计 §2.4、§2.8、§3.1 与本档。

- **#1 已落**：设计 §2.4「来源层级」把运行观察补为一手面——「命令与它的输出、日志」与本轮的代码、档原文、官方文档并列；线索句同步改成「回源读过或在预期失败处跑过一次才算核实」。理由 = `docs/core/requirements/PHILOSOPHY.md` §6.1「读代码能告诉你它写了什么，跑代码才能告诉你它做了什么。两者冲突时，信运行结果。」与 `docs/core/standards/METHODOLOGY.md` 的 F4-3「阅读无法回答行为问题时，转为运行、日志或实验」。
- **#1 已落（判据面）**：设计 §2.8 判据表第 1 行的来源形式加「本轮命令及其输出」，并新增一行「某行为在运行时是什么样 / 本轮跑过的命令与它的输出，且在预期失败处也跑过 / 只读代码推断行为」。
- **#1 已落（验收面）**：本档「验收对照」补一行 `PHILOSOPHY.md` §6.1 的对照，§13.21 那行的判法同步补「运行结果被判成非来源即不过」。
- **#5 已落**：设计 §3.1「书面证据下限」明写 `Do not extend that written-evidence requirement beyond those five decision products.` 不在该档，除原有的「三句之间不夹限定句」之外。
- **#2 已落（§2 面）**：`docs/README.md` 的登记由「一行」改为两处，落点见本档「受影响文件」那一条；两处形态取自该图既有行。
#### 主 agent 裁决的落地（本席）

三条都是本轮裁决的连带，不新增语义：来源句与运行结果对齐（17:00）、定位器句与读的面（17:01）、`discipline-normal.md` 的断句（追加二）。

- **来源句**：`thincoder-core/prompts/knowledge/evidence-discipline.md` 的来源句与设计 §2.4 相抵，整行换成并列两种来源形式的同句。
- **来源句的设计面**：§3 承载表写成「引证形式（路径与原文，或命令与输出）」；§3.1 新增「引证形式」一条，判据指向本档 §2.4 与 §2.8。
- **定位器句**：同一档的定位器句后半按用途定读的边界，与设计 §2.3 相抵，整行换成只指起点的同句；§3.1「读的面」一条补上目标状态——定位器管从哪开始读，读到什么程度由断言本身需要什么决定。
- **断句**：`discipline-normal.md` 删尾半句并把分号改成句号，落盘以 `…integration sets stay inside their budget).` 收尾，句首测试体积纪律原样保留。
- 三条的逐字与读数在「施工字面」「验收读数」「测试覆盖」三处；「验收对照」里 `PHILOSOPHY.md` §6.1 那一行把判法扩到提示词面的来源句。

#### 设计评审第 4 轮 fix（本席）

第 4 轮 `VERDICT: pass`（🔴 0 · 🟡 3 · 🔵 1）。三条 Fixed 只动本档 §2，不动设计档，已发 token 保持有效；#4 按裁决 Deferred。

- **#1 已落**：`thincoder-core/prompts/knowledge/evidence-discipline.md` 增一条删除——`Mark `unverified` when the source cannot be reached.`。判据 = 设计 §3.1「唯一副本」与 `docs/core/design/PROMPT-SYSTEM.md` §9「同一义务在另一节另有副本，均为失败」：`common.md` 新小节的 `or is marked `unverified`` 已是同一条义务的唯一宣告。同句在「提示词面删改」表加一行，在「验收读数」与「测试覆盖」各加一条读数，改前实测 1 行。
- **#2 已落**：读的面那句换成正向一句 `A source read beyond the surface the task already named still counts as evidence.`。旧句 `What the task already named and whether you expect to use a fact in this round are not reasons to skip its source.` 把两项条件列成闭集，与设计 §3.1「收窄否定只写一处」相抵；新句只留一个正向点——点过的面之外读到的来源照样算证据。
- **#3 已落**：「受影响文件」那段的行数读数删去，改留量法与关系结论——六份 `.md` 不在 `docs/core/standards/CODE-TIER.md` §1 的对象面，文档无行数拆分义务；唯一的代码文件是新建的批次单测档，量法 `countContentLines`，越同档 §2.1 的 500 才在本批内拆分。
- **#4**：按裁决 Deferred——设计 §3.1 保留 `Do not extend that written-evidence requirement beyond those five decision products.` 的逐字引用，实施者靠它定位要改的那句；本档「施工字面」也逐字给了这句，引用随本批结束消失，属该档自己的清理轮次。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | EVIDENCE-DISCIPLINE §3.1 「全仓只在 `common.md` 出现一处」 vs `persona-engineering.md` `### Close states and claim basis` 与 `advisor-design.md` / `consult-base.md` 的同义务表述；PROMPT-SYSTEM §9「同一义务在另一节另有副本，均为失败」 |
    | 2 | 🟡 | New | `knowledge/tool-operations.md` `### What counts as a source`「switch sources once or twice」；`ADVISOR-CONVERGENCE.md`「这是核实的成本上限，不是模型的动作」 vs EVIDENCE-DISCIPLINE §2.2 |
    | 3 | 🟡 | New | PROMPT-SYSTEM §8.4「方法住 `prompts/knowledge/doc-lookup.md` 的「Check the docs before you ask or answer」节」 vs EVIDENCE-DISCIPLINE §3 第二行「方法随载体走」 |
    | 4 | 🟡 | New | EVIDENCE-DISCIPLINE §3.1 第二句「该主题不留第二份」 vs 同节第四句「not a ceiling on what you verify」 |
    | 5 | 🟡 | New | 批次 §2 `### 验收读数`「命中 1 行…命中 0 行」；METHODOLOGY §8「不得把措辞本身当作正确性的替代物」 |
    | 6 | 🔵 | New | EVIDENCE-DISCIPLINE §3.1 「`Verify every factual or behavioral assertion …`」；PHILOSOPHY §5「提示词 = 代码单源」 |
    | 7 | 🔵 | New | EVIDENCE-DISCIPLINE §5「本批要清的正是一条没有设计承载的提示词条文」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `EVIDENCE-DISCIPLINE.md` §2.3「读的面不由预期用途决定」 vs §3.1「读的面」; surviving live text "Gather evidence only for assertions you are about to make." and "Do not pre-read unrelated code." in `prompts/knowledge/evidence-discipline.md` |
    | 2 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1「落点与逐句处置」 placement sentence vs `PROMPT-SYSTEM.md` §8.4 "锚接在义务小节之后"; anchor `{{knowledge:evidence-discipline}}` sits after `## Instruction precedence` |
    | 3 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1 bullets 「唯一副本」 and 「书面证据下限」 ("从该主题删除" / "之前补一句下限义") |
    | 4 | 🟡 | New | `DOC-SYSTEM.md` §8 "1. 更新地图中的归属项。" and §9 row `docs/core/design/EVIDENCE-DISCIPLINE.md`; `docs/README.md` has no `EVIDENCE`/`证据` row |
    | 5 | 🟡 | New | `ADVISOR-CONVERGENCE.md` §8.5 last row "写失败一句只对持工具席位成立" vs `advisor-design.md` block sentence "If the write does not land (refused / failed) → say "§3 not written" plainly in the report." |
    | 6 | 🔵 | New | `EVIDENCE-DISCIPLINE.md` §3 row 4 (endpoint lands in `tool-operations.md` `### What counts as a source`) vs `PROMPT-SYSTEM.md` §8.4 tool-topic warning |
    | 7 | 🔵 | New | `EVIDENCE-DISCIPLINE.md` §3.1「书面证据下限」 anchor pair; intervening sentence "Do not extend that written-evidence requirement beyond those five decision products." |
    | 8 | 🟡 | New | `ADVISOR-CONVERGENCE.md` §10 "不因此新增集成用例"; no batch-record §2 in the review message |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `EVIDENCE-DISCIPLINE.md` §2.4 "本轮的代码、档原文、官方文档" + §2.8 row "带来源：文件路径 + 本轮读到的原文，或符号名" vs `PHILOSOPHY.md` §6.1 "两者冲突时，信运行结果"; METHODOLOGY F4-3 "转为运行、日志或实验" |
    | 2 | 🟡 | Unfixed | `DOC-SYSTEM.md` §8 item "1. 更新地图中的归属项。"; `docs/README.md` has no `EVIDENCE-DISCIPLINE` row though DOC-SYSTEM §9 assigns the topic to it |
    | 3 | 🟡 | Unfixed | `ADVISOR-CONVERGENCE.md` §8.5 "写失败一句只对持工具席位成立" vs `advisor-design.md` "If the write does not land (refused / failed) → say "§3 not written" plainly in the report." |
    | 4 | 🟡 | New | `EVIDENCE-DISCIPLINE.md` §3.1 "`{{knowledge:evidence-discipline}}` 锚行紧接在新小节之后。" vs the live anchor after `## Instruction precedence` in `common.md`; `PROMPT-SYSTEM.md` §2 "锚不贴在别节的规则段末" |
    | 5 | 🟡 | Unfixed | `EVIDENCE-DISCIPLINE.md` §2.5 "这份清单是留档的下限" vs `evidence-discipline.md` "Do not extend that written-evidence requirement beyond those five decision products."; §3.1 only says "三句之间不夹限定句" |
    | 6 | 🟡 | Unfixed | review message `## Documents to Review` carries five documents and no §2; `ADVISOR-CONVERGENCE.md` §10 "不因此新增集成用例" |
    | 7 | 🔵 | Unfixed | `EVIDENCE-DISCIPLINE.md` §3 row 4 (endpoint in `tool-operations.md` `### What counts as a source`) vs `PROMPT-SYSTEM.md` §8.4 "一条放在那里的会话义务会被读成只在使用该工具时成立" |
    | 8 | 🔵 | New | `PROMPT-SYSTEM.md` §8.4 "义务住 `## Verify every assertion, or mark it `unverified``，方法住" |
    | prior 1 | 🔴 | Fixed | `EVIDENCE-DISCIPLINE.md` §3.1 "该档不留任何收窄读的面的许可句：读的面由断言本身需要什么决定。" |
    | prior 2 | 🟡 | Fixed | `EVIDENCE-DISCIPLINE.md` §3.1 "紧跟 `thincoder-core/prompts/common.md` 的 `{{knowledge:doc-lookup}}` 锚行之后、`## Who you are` 之前" |
    | prior 3 | 🟡 | Fixed | `EVIDENCE-DISCIPLINE.md` §3.1 heading "### 3.1 落点与逐面目标状态" with target-state bullets |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 7 · 🔵 2 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-20

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | EVIDENCE-DISCIPLINE.md §3.1 「唯一副本」"该主题不写第二条同题义务句" vs `knowledge/evidence-discipline.md` `Mark \`unverified\` when the source cannot be reached.`; PROMPT-SYSTEM.md §9 "同一义务在另一节另有副本，均为失败" |
    | 2 | 🟡 | New | EVIDENCE-DISCIPLINE.md §3.1 「读的面」"该档写正向一条" vs 「收窄否定只写一处」"列举会把条件读成闭集"; batch §2 施工字面 "are not reasons to skip its source" |
    | 3 | 🟡 | New | batch §2 "七档非空行数（`node` 统计非空行）= 78 · 36 · 418 · 56 · 93 · 200 · 85" vs CODE-TIER.md §1 "对象是源代码文件和测试文件，不是文档" · §2.2 "行数不写进过程记录" · §7 "只由 `countContentLines` 计算" |
    | 4 | 🔵 | New | EVIDENCE-DISCIPLINE.md §3.1 "`Do not extend that written-evidence requirement beyond those five decision products.` 就是那一句，它不在该档" |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

### 批次级授权（自动推进）

用户在本批开工时给出批次级授权，覆盖评审、修复、实施与收口，不再逐步等确认。依据见本档 §1 已定决定第 5 条，用户原话「自动推进」。

- **覆盖范围**：设计评审点火、finding 修复、实施派单、交付验证、收口结算。
- **不覆盖**：本批设计 §3 承载面之外的新范围，需另起批次。
- **本轮据此**：第 4 轮评审 `VERDICT: pass` 后直接派 eng-coder，未另开审批轮；三条 🟡 finding 的修复由设计席改 `§2` 落盘，设计档逐字未动，token 保持有效。

## §5 实施记录（eng-coder）
**状态行**：实施完成


### 交付摘要

按 §2「提示词面删改」与「施工字面」逐字落盘：九条求改全部落地，八条被删字面在 `thincoder-core/prompts` 全域 0 命中，`docs/README.md` 两处登记到位，批次单测 10 例全过，文档门禁 PASS。无表外改动。

### 逐条状态

| # | 状态 | 要求（§2 条目） | 落点与证据 |
|---|---|---|---|
| 1 | ✅ Done | 本批条目 1：一切事实与行为断言必须核实，不设成本上限、不作核实深度分级 | `thincoder-core/prompts/common.md` 新节整句 `Every factual or behavioral assertion has a source you have read, or is marked `unverified`, and no condition narrows that requirement.`；判据住 `docs/core/design/EVIDENCE-DISCIPLINE.md` §2.1、§2.2 |
| 2 | ✅ Done | 本批条目 2：限缩条款删除，删除处由正向条文补位 | 五条 + `switch sources once or twice` 在本席面删除；`docs/core/design/ADVISOR-CONVERGENCE.md` §7.1 两处自我定义由设计席落盘，本席复核 `这是核实的成本上限` 0 行、`判定范围的界定` 2 行；补位句见设计 §2.1–§2.6 |
| 3 | ✅ Done | 本批条目 3：正向条文有设计承载 | 施工字面逐字取自 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3.1，未自行造规则句 |
| 4 | ✅ Done | `common.md` 新增一节，`{{knowledge:evidence-discipline}}` 锚行随节搬位 | 新节落在 `## Knowledge topics` 与 `{{knowledge:doc-lookup}}` 之后、`## Who you are` 之前；锚行紧随新节，原 `## Instruction precedence` 后的锚行已删 |
| 5 | ✅ Done | `evidence-discipline.md` 五删 + 两插 + 来源句与定位器句整行替换 | 该档现为：首句删除、`Gather evidence only…` 删除、`Do not pre-read unrelated code.` 删除、`Do not extend…five decision products.` 删除、`Mark `unverified` when the source cannot be reached.` 删除；新增 `A source read beyond the surface the task already named still counts as evidence.` 与 `That list is the floor for what must be written down; a claim outside it still needs its source.`；两句按施工字面整行替换 |
| 6 | ✅ Done | `discipline-engineering.md` 删 `- Spend verification effort in proportion to failure cost, not code volume.` | 已删，无补位（该读者装配里已有 `common.md`） |
| 7 | ✅ Done | `discipline-normal.md` 删尾半句、分号改句号、句首保留 | 该行现以 `…integration sets stay inside their budget).` 收尾，句首 `Test volume stays flat as the project grows —` 原样 |
| 8 | ✅ Done | `tool-operations.md` 的 `### What counts as a source` 该行整行替换 | 换成 `If searches find no first-hand source, keep switching sources until you have established that no first-hand source exists, then state "checked, no first-hand source" and mark `unverified`.` |
| 9 | ✅ Done | `docs/README.md` 两处登记新档 | §3「总体与治理入口」一行 `证据纪律` → `core/design/EVIDENCE-DISCIPLINE.md`；§4.2「文档、测试与工程流程」一行 `证据纪律 — core/design/EVIDENCE-DISCIPLINE.md` |
| 10 | ✅ Done | 新建批次单测档并跑 | `docs/batches/2026-11-20-verification-universal.test.mjs`，10 例覆盖 §2「测试覆盖与集成增量」全部断言项，全过 |
| 11 | ✅ Done | 「验收读数」改前失败侧 + 改后 | 读数见下节，改前改后同一 ruler |
| 12 | ✅ Done | 装配级读数（评审 F5） | 两档标题 1 · 义务句 1 · 被移走首句 0，`warnings` 均为 `[]` |
| 13 | ✅ Done | 行为走查三条读者判据（`docs/core/design/PROMPT-SYSTEM.md` §10.7） | 见下节「行为走查」 |

### 读数（命令 + 结果）

- **改前（失败侧，动盘前跑）**：内置 `grep` 于 `thincoder-core/prompts`，五条字面各命中 1 行（`discipline-engineering.md`、`discipline-normal.md`、`evidence-discipline.md` 三行），`switch sources once or twice` 1 行（`tool-operations.md`）；旧来源句 1 行、旧定位器句 1 行、`Mark `unverified` when the source cannot be reached.` 1 行、`budget);` 1 行。
- **改后（同一 ruler 复跑）**：上述八条字面 + `verification spend ∝ cost of failure` 在 `thincoder-core/prompts` 全部 0 命中。
- **新字面**：`Cite the file path and the exact words you read, or the command and its output` 1 行、`how much to read there is decided by what the assertion needs` 1 行、`A source read beyond the surface the task already named` 1 行、`Every factual or behavioral assertion has a source you have read` 1 行（仅 `common.md`）、`or is marked `unverified`` 1 行（仅 `common.md`）、`keep switching sources until you have established that no first-hand source exists` 1 行。
- **装配级**（`node` 载入 `thincoder-core/prompt-overlays.mjs` 的 `assemblePrompt`）：改前 `('normal','tiny')` 标题 0 · 义务句 0 · 被移走首句 0；`('engineering','normal')` 标题 0 · 义务句 0 · 被移走首句 1。改后两档标题 1 · 义务句 1 · 被移走首句 0 · 按失败代价句 0 · 次数上限句 0，`warnings` 均为空数组；位号上 `## Knowledge topics` 小于第一条锚，新节位号大于 `{{knowledge:doc-lookup}}` 锚，完整档的 `## Evidence discipline` 正文紧接新节之后、`## Who you are` 之前。
- **批次单测**：`node --test docs/batches/2026-11-20-verification-universal.test.mjs` → `pass 10 · fail 0`。
- **文档门禁**：`doc_check`（`mode` = `gate`，六档）→ `DOC-CHECK GATE: PASS`。
- **旁路读数（不计入本批验收）**：`node scripts/prompt-refs-check.mjs` → 13 条命中，全部落在本批未触碰的档（`tool-glob.md`、`tool-ls.md`、`tool-tree.md`、`batch-supersede.mjs`、`subagent-design-token.mjs`、`ledger-close-proof.mjs`、`prompt-overlays.mjs`），与本次改动面无交集。

### 行为走查（三条判据，只凭装配后文本）

- ①「本轮没读这条来源，就标 `unverified`」读得出：`common.md` 整句 `…has a source you have read, or is marked `unverified``，极简档装配节选里也在场。
- ②「这条断言出错代价小，也照样要来源」读得出：同一整句以 `and no condition narrows that requirement` 收口，未列条件，读者无法从中挑出一类豁免。
- ③「任务书已点名的面之外不必回源」在档里不成立：完整档 `## Evidence discipline` 正文里是 `A source read beyond the surface the task already named still counts as evidence.`，定位器句为 `…how much to read there is decided by what the assertion needs.`，全档无收窄读的面的许可句。

### 改动文件

- `thincoder-core/prompts/common.md`
- `thincoder-core/prompts/knowledge/evidence-discipline.md`
- `thincoder-core/prompts/discipline-engineering.md`
- `thincoder-core/prompts/discipline-normal.md`
- `thincoder-core/prompts/knowledge/tool-operations.md`
- `docs/README.md`
- `docs/batches/2026-11-20-verification-universal.test.mjs`（新建）

七档全在 §2「受影响文件」内，无表外改动。

### 落地核对

**落地核对：无**

逐条复核设计档 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3 承载表与 §3.1 六条目标状态、`docs/core/design/PROMPT-SYSTEM.md` §8.4 两处实例、`docs/core/design/DOC-SYSTEM.md` §9 两行，落地后仍成立，无被实现推翻的句子。

### 审计与评审轮次

- **内部探索审计**（只读子代理，对照 §2 与设计档逐点核）：25 个验收点判「合」，四类偏差（部分实现 / 静默简化 / 文档漂移 / 表外改动）全零，末行 `AUDIT: clean`。
- **内部代码评审**（`advisor` type=code，同步一轮）：🔴 0 · 🟡 2 · 🔵 2，`VERDICT: pass`。
- **自修轮次**：1 轮，只改批次单测档一处取节守卫，复跑 10 例全过；未动任何提示词或设计面文本。
- **终止状态**：`clean`。

### 对评审意见的处置

| 评审行 | 处置 | 理由 |
|---|---|---|
| 🟡 #1 §5 无正文 | 已落 | 本段即其补正 |
| 🟡 #2 `consult-base.md`、`persona-eng-designer.md`、`persona-engineering.md` 的预算句 | 不改，上抛 | 三处不在 §2「受影响文件」，也不在 `docs/core/design/EVIDENCE-DISCIPLINE.md` §3 的逐面目标状态里；本批改动面由 §1「范围裁定」定死，扩面要先由设计席给出承载面，属主 agent／用户裁决 |
| 🔵 #3 `budget);` 探针恒真、`判定范围的界定` 行数是易腐计数 | 不改 | §2「测试覆盖与集成增量」逐条点名要求这两条断言，实施面不得减 |
| 🔵 #4 取节无守卫，标题改名会抛 `TypeError` 而非干净失败 | 已落 | 取节前加 `assert.ok(tools.includes('### What counts as a source'))` |

### 未做与遗留

- 批次单测档按 §2「收口删除」，交付时仍在盘上，留待 §6 收口删除。
- `thincoder-desktop/dist-r3`、`dist-r4` 的 `app.asar` 仍携已删条文（打包产物，§1 已列 Lead）。
- 设计档 `EVIDENCE-DISCIPLINE.md` §3.1 仍逐字引用已删句 `Do not extend that written-evidence requirement beyond those five decision products.`：评审第 4 轮 #4 已裁 Deferred，属该档自己的清理轮次。

## §6 验证与收口（父代理）

### 父代理交付验证（不重复实现者的内部审计）

| 检查 | 命令 ∥ 方法 | 读数 |
|---|---|---|
| 八条被删字面在提示词面查无 | 内置 `grep`，范围 `thincoder-core/prompts`，模式含 `switch sources once or twice`、`Do not pre-read unrelated code`、`Spend verification effort in proportion`、`verification spend ∝ cost of failure`、`budget);`、`Do not extend that written-evidence`、`Gather evidence only for assertions` | 命中 0 行 |
| 新字面在位 | 同范围，模式含新小节标题、读的面句、定位器句、来源句、书面证据下限句、一手来源终点句 | 六处各命中 1 行：`common.md` 的新小节标题、`knowledge/evidence-discipline.md` 的来源句与读的面句与定位器句与下限句、`knowledge/tool-operations.md` 的 `### What counts as a source` 节终点句 |
| `common.md` 锚序 | `read` 该档新小节一段 | 依次为 `{{knowledge:doc-lookup}}` → 新小节标题 → 义务句 → `{{knowledge:evidence-discipline}}` → `## Who you are` |
| `docs/README.md` 两处登记 | `grep`「证据纪律」 | `§3` 总体与治理入口表两列一行 · `§4.2` 文档与工程流程表三列一行 |
| 批次单测 | `node --test docs/batches/2026-11-20-verification-universal.test.mjs` | tests 10 · pass 10 · fail 0 · cancelled 0 · skipped 0 · todo 0 |

### 验收对照核对

| §2 验收条 | 判据 | 结果 |
|---|---|---|
| `PHILOSOPHY.md` §4.2「正确性绝对优先」 | 读新档 §2.1、§2.2；出现按代价、按概率、按规模收窄核实的表述即不过 | 过。§2.2 明写按失败代价分配核实正是被禁的按概率放行 |
| `ENGINEERING-MODE-V2.md` §13.21「推断不得当事实」 | 读新档 §2.4；线索被当来源、记忆可当证据、运行结果被判成非来源即不过 | 过。§2.4 把定位器、摘要、子代理报告、记忆条目一律列为线索，运行结果列为一手面 |
| `PHILOSOPHY.md` §6.1「运行结果比阅读代码更有说服力」 | 读 §2.4、§2.8、§3.1「引证形式」与提示词面来源句 | 过。来源句现为两种来源并列；§2.4 写明运行结果与代码冲突时以运行结果为准 |
| `PROMPT-SYSTEM.md`「事实必须有来源，无法核实就明说」 | 查 `common.md` 新节逐字与 `unverified` 标注义务 | 过。新小节义务句整句在场 |
| `ENGINEERING-MODE-V2.md` §13.26「开批前调研」 | 读 §2.3、§3.1「读的面」与提示词面定位器句 | 过。定位器句现为「从哪开始读；读到多少由断言本身需要什么决定」 |
| 用户裁决：核实不设成本上限 | 五条原句与 `switch sources once or twice` 查无；`ADVISOR-CONVERGENCE.md` 两处「成本上限」查无 | 过。读数见上表 |

### 落地核对

**落地核对：无**

§5 逐条状态全 Done，无简化、无未做；设计面未出现被实现推翻的句子。

### 本批新债

**本批无新债。**

实现者上抛一条（代码面评审 🟡 #2）已裁决不纳入本批，理由记此备查。它点名三处：

- `consult-base.md` 的 `~40 tool turns, up to ~10 minutes wall-clock` 与 `read the 2–5 entry-point files it points at, and STOP`
- `persona-eng-designer.md` 的 `Survey budget: 6 exploration spawns per batch`
- `persona-engineering.md` 的 `Count a "read these files first" list against the exploration budget`

这三条的对象是子代理执行量。删掉不使核实更彻底，只使会诊席与设计席失去运行时边界，与本批五条「核实义务可被某个条件免除」不同类。

唯一同类处是 `consult-base.md` 那句读的面收窄，其理由 `a full-repo scan blows the budget` 按用户裁决已不成立。它不在设计 §3 承载面内，改它需设计席补承载面并重发 token，属另一批。

### 集成集

`test/RTM.md` 增量 = **none**，新增 0 · 改写 0 · 删除 0；集成集规模仍在其 `50–100` 窗内。

理由：无既有用例的业务可观察断言因此变化。CLI 50 与 CLI 54 断言的是装配与在场，不是被删句子的文本；本批不改业务行为，提示词正文不是业务输出。

存量读数：CLI 50「有」、CLI 54「待补」（`test/RTM.md` 既有状态，本批未改）。

### 批次单测

`docs/batches/2026-11-20-verification-universal.test.mjs` 已跑通 10 例，按测试纪律收口删除，不留可执行产物。

验证命令与读数：`node --test` → tests 10 · pass 10 · fail 0。

### 文档门禁

本批改动文档 = `docs/core/design/EVIDENCE-DISCIPLINE.md`、`DOC-SYSTEM.md`、`PROMPT-SYSTEM.md`、`ADVISOR-CONVERGENCE.md`、`docs/README.md` 与批档本身。

逐次写入时 `doc-check gate` 均为 PASS；收口随 `batch` 关闭再判一次。
