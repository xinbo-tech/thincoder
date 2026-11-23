# 2026-11-23 · main-agent-write-holes
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-23 · 来源 = 用户 2026-11-23 11:46 问「再检查一下工程模式，看看还有没有给主 agent 开的直接修改的口子」，父侧扫 `persona-engineering.md` 报出两处（CHANGELOG/reconciliation notes 直写、写域内直接修），用户回「前两个是漏洞，要补」。。
> 台账 = #2650（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-23
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 6fa18610c6cf97bae4bad7f30dff984ab547dfd5
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

- **自动推进**：已授权 · 范围 = 补掉工程模式里两处「主 agent 可直接写产品面」的口子（CHANGELOG 与 reconciliation notes 直写、写域内直接修），含设计、评审、实施与收口 · 起始 = 2026-11-23 11:48:12 · 用户原话 =「前两个是漏洞，要补」

## 两个口子（父侧实读，原文照抄）

1. `thincoder-core/prompts/persona-engineering.md` 里同一句出现两处——「The main agent writes reconciliation notes and CHANGELOG entries after delivery.」。它与「Keep process files out of `files`」那段相邻，等于把产品文本面的写权给了主 agent，不经实施席、不经代码评审。
2. 同档台账处置一节——「Fix write-domain items directly instead of booking them.」与「fix correctable items in the same round」。字面允许主 agent 在「本批写域内」自己动手改产品面，正是这两天越权的合法化文本。

## 判为不是口子的三处（扫描时一并核过）

- 主 agent 写 `PROJECT-MANIFEST.json`：走 `manifest` 专用工具的写门，名字与范围钉死，无扩散面。
- `discipline-engineering.md` 的「The main agent supplies prompt content and eng-coder lands it; supplying content is not a second write grant.」：堵口，不是开口。
- `persona-eng-designer.md` 的「the prompt is product code, and a write here bypasses the write gate — propose the change in the design doc instead.」：堵口。

## CHANGELOG 是什么（用户问，父侧实读）

- 它是**发布说明档**，每端一份：`thincoder-core/CHANGELOG.md`、`thincoder-cli/CHANGELOG.md`、`thincoder-vscode/CHANGELOG.md`、`thincoder-desktop/CHANGELOG.md`。
- 格式为 Keep a Changelog、中文、号在发布时定（CalVer，依据 `docs/RELEASE.md` §4）；现行最新条目是 `[0.11.2] — 2026-11-16`。
- 官网条目由 `thincoder.com/scripts/gen-changelog.mjs` 从这三端档里抽取生成（半自动，带人工择要门）。
- 因此它不是「每次交付后写」的东西，而是**发布时写**；提示词那句「after delivery」既开了写权口子，也与发布节奏不符。

- **已定决定**：两处文本都改，方向是「主 agent 只供内容与提交、产品文本由实施席落笔」，并给越权写入写明后果 · 依据：「前两个是漏洞，要补」 · 时间：2026-11-23 11:48:12

## 运行时的反向证据：CHANGELOG 被代码锁在主 agent 手里（2026-11-23 11:50）

设计席上抛：`thincoder-core/agent-tools/spawn-gates.mjs` 里 `PROCESS_BASENAMES = new Set(["changelog.md"])` 把 CHANGELOG 当父侧维护的流程档，`rejectProcessDocPaths` 的拒文写着「Parent-side maintained file … must not be listed in files — reconciliation is the parent's duty」。

这条与本次裁定直接相反：本批把 CHANGELOG 定为实施席在发布时落笔，而运行时会拒绝实施席把它写进 `files`，调度冲突检测也就漏掉这一档。全仓 `rejectProcessDocPaths` 只被模块本体与 `subagent-scheduler.mjs` 调用，无测试直接断言它。

- **已定决定**：同批带上代码面——从 `PROCESS_BASENAMES` 删掉 `changelog.md` 一格（`PROJECT-MANIFEST.json` 那格不动），同步调度器头注与那句拒文，并加一支一次性单测（CHANGELOG 不抛、MANIFEST 仍抛）· 依据：「前端两个是漏洞，要补」与本次「提示词与运行时不得相反」的同一机制要求 · 时间：2026-11-23 11:50

理由：只改文本会造出「文档说实施席写、运行时拒绝实施席写」的文档—代码矛盾，本模式把这类矛盾当缺陷，发现即在本轮修，不留给下一批。

## 裁定更正：产品文本归属不进 persona（2026-11-23 11:49）

用户指出：「产品文本的指令写到提示词里干什么？！」——上一节把 CHANGELOG 的写法（「发布时由实施席落笔，主 agent 只提供择要内容」）写成 persona 里的一条，这是把产品面的规矩塞进主 agent 的身份提示词。撤。

- **已定决定**：persona 不再出现任何产品文本归属的规则。那句话里只保留流程面那一半——主 agent 写批档与交付回复里的核对说明；CHANGELOG 写权不在 persona 立条，由变更面机制决定（产品面改动经实施席带令牌落地） · 依据：「产品文本的指令写到提示词里干什么？！」 · 时间：2026-11-23 11:49

- 代码面维持上一节的结论：`spawn-gates.mjs` 的 `PROCESS_BASENAMES` 删掉 `changelog.md` 一格。理由是它是把产品文本扣在父侧的那把锁，与 persona 无关；`PROJECT-MANIFEST.json` 那格不动。
- 若「谁在发布时写 CHANGELOG」确实需要一句成文，位置在 `discipline-engineering.md` 的变更面小节（变更面路由），不在 persona、也不在需求档。

理由：persona 管角色身份与边界，变更面归属是执行纪律；把后者写进前者，等于给主 agent 多一条可援引的写权条文。

## 扩范围：两类「产品特定内容混进 persona」并入本批（2026-11-23 11:52）

用户先问「还有没有其他类似的把产品特定指令塞进提示词」，父侧盘点出两类并建议另开一批；用户回「都一起修」，随后回「停了评审，改完再评」——评审 #2 已取消（未签发令牌），本批扩到四项。

- **已定决定**：四项同批修，不另开批；判据区分只在 §2 的分条处置里保留，不拆批 · 依据：「都一起修」「停了评审，改完再评」 · 时间：2026-11-23 11:52

新增两项（父侧实读原文）：

| # | 原文要点 | 位置 | 处置方向 |
|---|---|---|---|
| 3 | 「exclude requirement-pool, changelog and task-list process files」；令牌纪律里以 changelog 为边界那半句 | `persona-engineering.md` 的 `files` 声明段、令牌纪律段 | 流程档名单与令牌纪律**只搬不改意**，落到 `discipline-engineering.md` 对应节；persona 只留「流程档不进 `files`」的原则句 |
| 4 | 「`thincoder-core/agent/write-face.mjs` is the machine source」；「Read the layer set from `REVIEW_ROOT_KEYS` in `thincoder-core/agent-tools/review-facts.mjs`」 | 同档变更面段、文档层段 | persona 改功能描述（以工具层给出的机器来源为准 / 按清单声明的层集合读取），具体路径留在纪律面与代码注释；不新增写权与判据 |

边界写死两条，供设计席照抄：第 3 项**不删除任何纪律内容**，只换所属面；第 4 项**不新增任何写权或判据**，只把实仓路径换成功能描述。任一项做不到就停在 §2 并报，不许自行缩口。

## 父侧漏项：只列案子、没立规矩（2026-11-23 11:53）

用户指出：「你这里没有一条提到不应该把产品特定指令进提示词！」——上一节四项全是逐处改法，没有一条是「以后怎么判、怎么拦」。这不叫修完，叫打补丁。

- **已定决定**：本批第五项 = 把「提示词不得承载产品特定指令」立成一条可判定的规则，写进单一权威位置，并给检查办法；前四项是它的落地样例，不是它的替代 · 依据：「你这里没有一条提到不应该把产品特定指令进提示词！」 · 时间：2026-11-23 11:53

规则要能回答三件事，缺一条不算立成：

1. **什么是「产品特定指令」**：只对本产品成立、换一个项目就不成立的内容——具体文件名与路径、某份发布档的写法与时点、某个流程档名单、本仓代码坐标。反例（属通用词汇、不算）：清单 schema 的键名、工具名与它们的参数名、模式名。
2. **它该去哪**：角色身份与边界留 persona；两个模式共用的协作规矩留 common；模式执行纪律落 discipline；产品自身的规矩落项目层或该产品的设计档。已在 persona 里发现的产品特定指令，按这条改判所属面。
3. **怎么拦新的**：写进提示词归属章节时，同一节给一条可复述的判据 + 一处可执行检查（例如按上述「产品特定」词面扫 `persona-*.md` 与 `common.md`，命中逐条给「通用词汇」或「该搬」的判定，不许静默放过）。

落点由设计席选，但**只能一处**（D2 单一权威），且须与既有的提示词归属四问并邻、不另起体系。前四项的改法必须能被这条规则解释；不能被解释就说明规则写偏了，回头改规则。

## 一次交代（本批唯一任务书 · 2026-11-23 11:54）

父侧此前分四条消息给设计席，属增量喂料，作废。**本节是唯一任务书**：设计席通读本节后一次写完 §2，不要再按旧消息逐条增量处理。

### 目标

把「产品特定指令混进提示词」这件事一次治住：**先立规则，再按规则改掉已发现的四处**，并让运行时不再替主 agent 扣住产品文本。

### 五项，逐项给原文与目标状态

| # | 原文（照抄） | 位置 | 目标状态 |
|---|---|---|---|
| 1 | The main agent writes reconciliation notes and CHANGELOG entries after delivery. | persona-engineering 两处 | 只留流程面：核对说明落在批档段与交付回复；产品面一字不进 persona |
| 2 | Fix write-domain items directly instead of booking them. · fix correctable items in the same round | persona-engineering 台账生命周期第 4、5 条 | 处置权跟写权走：只改自己写的面，其余派席修或报用户裁入账；并写明越权写入的具体损失 |
| 3 | exclude requirement-pool, changelog and task-list process files · 令牌纪律里以 changelog 为边界那半句 | persona-engineering 的 files 声明段、令牌纪律段 | 名单与纪律**只搬不改意**落到 discipline-engineering 对应节；persona 只留原则句 |
| 4 | thincoder-core/agent/write-face.mjs is the machine source · Read the layer set from REVIEW_ROOT_KEYS in thincoder-core/agent-tools/review-facts.mjs | persona-engineering 变更面段、文档层段 | 换功能描述（以工具层给出的机器来源为准 / 按清单声明的层集合读取）；**不新增写权与判据** |
| 5 | —— | 规则本身 | 立「提示词不得承载产品特定指令」：定义、归属判据、拦新检查，三件齐备，写进**一处**权威位置 |

### 四项的共同边界

- 第 3 项不删任何纪律内容，只换所属面；第 4 项不加写权与判据；两项都做不到就停在 §2 报，不许自行缩口。
- 前四项的最终改法必须能被第 5 项的规则解释；解释不了说明规则写偏，改规则，不许改样例糊过去。

### 交付物与验收

- 交付物：§2 五节齐备（条目 / 落点 / 机制设计含落地文本 / 受影响文件与测试覆盖 / 验收对照），并给每条验收写明「谁判、问什么、答案必须是什么」。
- 验收判据：产品特定名词面（CHANGELOG、RELEASE、本仓路径、流程档名单）在 `persona-*.md` 与 `common.md` 里逐条有归宿；规则一节能独立回答「什么算产品特定、该去哪、怎么拦」。
- 运行时面：`spawn-gates.mjs` 不再把 CHANGELOG 当父侧流程档，`PROJECT-MANIFEST.json` 仍拦；单测正反两例，反例须先在改前代码上真跑出拒绝。

### 记录面已知事实

- persona 里同一句出现两处，逐字相同；只改一处等于没改（D11）。
- CHANGELOG 是发布面文档：每端一份、号在发布时定、官网由 `gen-changelog.mjs` 抽取。本批不改「何时写」，只解除「谁被代码锁着」。

## 第六项：删掉设计席 persona 里的本仓路径（2026-11-23 11:59）

用户回：「你点的两处范围外命中，删掉啊！」——并入本批，不另立条目。评审 #4 已取消（未签发令牌），冻结解除。

父侧实读 `persona-eng-designer.md` 共三处，比设计席上抛的两处多一处：

| 命中原文 | 性质 | 处置 |
|---|---|---|
| 「its integration delta against `test/RTM.md`」（拒绝清单里） | 本仓路径 | 删路径，改说「集成索引的增量」 |
| 同句在「交付物」一节复述 | 本仓路径 | 同上 |
| 「A case's number is fixed in the RTM before its case title is written — `test('CLI 1-1 …')`, the same number verbatim.」 | 本仓路径 + 本仓测试书写约定 | **规则保留**，只删仓内文件与写法字面：改成「用例号先在集成索引里定死，再写用例标题，两处逐字同号」 |

- **已定决定**：本仓路径与仓内文件字面从设计席 persona 删除；依赖这些字面的规则本身保留、改成不指名的写法，不静默丢规则 · 依据：「你点的两处范围外命中，删掉啊！」 · 时间：2026-11-23 11:59

理由：删路径不等于删规矩。第 87 行那条「号先定死再写标题」是可判的行为要求，删掉它等于顺手取消一条纪律；删掉它的仓内实现字面才是不让它只对本仓成立。

## 更正：那条「纪律」本身就是产品特定内容（2026-11-23 12:01）

用户指出：「『一条可判的纪律』是产品特定的吗？如果是产品特定的，那为什么要进提示词！」——上一节我判「删路径、留规则」，判错了。

- 「用例号先在集成索引里定死，再写用例标题，两处逐字同号」不是通用工程纪律：集成索引与用例编号是本仓的测试管理约定，换一个项目不存在。它就是产品特定内容。
- 上一节的处置把产品特定内容留在 persona 里，只删了路径——等于保留病根，正是本批第 5 项规则要禁的那类。

- **已定决定**：`persona-eng-designer.md` 三处命中全部删除，不在 persona 里留改写版；这条测试管理规则若仍需成文，落项目层（本仓 standards 层或掌管测试用例的设计档），由设计席在 §2 定落点并给验收 · 依据：「如果是产品特定的，那为什么要进提示词！」 · 时间：2026-11-23 12:01

理由：规则的可判性不改变它的归属。产品特定的可判规则住项目层，persona 只留「按项目声明的标准执行」这类不指名的要求。

## 用户裁定：§11.17 让路（2026-11-23 12:07）

设计席上抛的冲突已裁：用户回「甲」，即选项 A。

- **已定决定**：`docs/core/design/TESTING.md` §11.17 让路——改写为「提示词点名角色（集成索引），路径由项目层声明」，不再要求提示词写死本仓路径；同时删除另两处提示词里的同一路径实例（`discipline-engineering.md` 一句、`advisor-design.md` 一句）。本批扩为八项 · 依据：「甲」 · 时间：2026-11-23 12:07

理由：保住 §11.17「不靠设计档节号指路」的本意（点名角色即可自足），同时不让本仓路径写死在提示词里；两条规矩不再并存。

执行分工：`TESTING.md` 属设计档，由设计席写进 §2；三处提示词（`persona-eng-designer.md`、`discipline-engineering.md`、`advisor-design.md`）由实施席带令牌落笔。`discipline-engineering.md` 同时被 `#2652` 的报告格式项占用，两个改动面互不重叠（一处是名词面，一处是报告小节），由调度器按 `files` 排队，不手工错开。

## 撤回 A 案：只删，不迁，不留替代句（2026-11-23 12:09）

用户否掉 A 案：「我他妈就是要让你把不该在这里的东西删掉！你他妈的为什么要给这个错误再安排一个落点！」

A 案把「提示词点名角色、路径由项目层声明」写进 §11.17，并给「用例号先定死」这条规则另找项目层落点——两件事都是**给错误续命**：错误不是「路径写错了地方」，而是「这些产品特定的东西被写进了提示词」。

- **已定决定**：`persona-eng-designer.md` 三处全删，不留替代句；`TESTING.md` §11.17 整节删除（它整节的存在理由就是强制提示词点名本仓路径）；`discipline-engineering.md` 与 `advisor-design.md` 里同一路径实例删除；「用例号先定死再写标题」这条规则**不迁不立新落点**，删掉即止 · 依据：「我他妈就是要让你把不该在这里的东西删掉！……为什么要给这个错误再安排一个落点！」 · 时间：2026-11-23 12:09

父侧实读 §11.17 三句原文：「设计、评审和收口提示词必须让执行者先读 `test/RTM.md`，再进入相关分册并完成 delta」「提示词直接说明要读写的对象，不依赖本设计档的节号才能理解」「集成用例标题示例必须使用完整编号。提示词中的规则变化与当前 RTM 契约同步」——三句都在要求把本仓对象写进提示词，整节删。

连带处置：若删 §11.17 后 `TESTING.md` 里有指向它的交叉引用，一并删；编号后续节不回填空位（留空档即空档，不重排）。

## 执行口径再收窄：只删，不做分析（2026-11-23 12:10）

用户：「不该在这里的东西就不该在这里，别为那些错误的东西费劲。」

- **已定决定**：本批第 6–8 项只出「删哪些行、删后判据」两件事；不再产出名词面命中分类表（多少命中、判搬几条、判通用几条），不给被删内容找替代写法，不为「别节合法提及」列例外清单。删完搜一次关键词，命中为零即过 · 依据：「别他妈的为那些错误的东西费劲」 · 时间：2026-11-23 12:10

理由：删掉一个不该在场的句子不需要论证它为什么不该在场；论证与分类本身就是在给错误续命的时间。

## 评审 #15 自查与裁决（2026-11-23 12:19）

父侧实读两条要害，均成立：

- `common.md` 在 `thincoder-core/prompts/**` 出现 0 次，且不在 `doc-check/doc-names.mjs` 的 `FILENAME_CLASSES` 里（该表只含 changelog.md / agent.md / advisor.md / todo.md / todo-archive.md）——把 `common.md` 写进规则会新增一条 prompt-refs 命中且无豁免。
- `test/RTM.md` 真身在 `advisor-design.md` 的集成测试设计条与 `discipline-engineering.md` 的设计起始条；第 8 项计划删的 `test('CLI …` 行并不含该路径，而零残留扫描面恰好排除这两份档。

- **已定决定**：第 8 项的目标改正——删 `advisor-design.md` 与 `discipline-engineering.md` 里那两处真实路径；persona 里只保留不含路径的通用列举项（窄读法不变） · 依据：上述两条实读 · 时间：2026-11-23 12:19
- **已定决定**：规则五自带的检查语句按评审 #1 改——不写点名档路径的清单，改述「按本规则的定义扫描提示词面」，具体命令留在纪律面的工具节 · 依据：同一条实读（`common.md` 零出现、无豁免） · 时间：2026-11-23 12:19

## 评审 #26 的自查与裁定（2026-11-23 13:30）

父侧实读四条，全部成立：

- `advisor-design.md` 第 11 条仍写「the integration delta that starts from `test/RTM.md`」，`discipline-engineering.md` 的集成条仍写「the integration index `test/RTM.md`」——§2 第 8 项同时在受影响文件里写「两处删路径」，又在该项正文写「无替代写法」，互斥。
- `subagent-scheduler.mjs` 的 R26 段仍声明 changelog 族（#2650 评审 #26 🟡#6 指出的残留）。
- `DOC-DISCIPLINE.md` 的 D1 原句是「交付的对账与核对说明写在批档段与交付回复里」，§2 两处 landing 分别写成「live there and in its reply」与「go in those segments and in the delivery reply」，与 D1 不同形。

- **已定决定**：四条全采行修：第 8 项给出两处逐字新句并删掉「无替代写法」；R26 段删 changelog 族声明；注释锚改用符号名不用行号；两处 landing 改成与 D1 同形（「批档段与交付回复」） · 依据：上述实读 · 时间：2026-11-23 13:30
- **已定决定**：守卫谓词改名 `rejectParentOwnedPaths` 保留并记为代码面裁定（评审 #26 🔵#13 指它超出 §1 代码裁定）；它是第 8 项语义变化的必然结果，不改名会让「拒 changelog」这个名字继续骗人 · 依据：同一条实读 · 时间：2026-11-23 13:30

## 实施席上抛裁定：搬过来的那句必须改（2026-11-23 13:45）

实施席报：纪律面新句「Keep the requirement pool, the changelog and the task list out of a task's `files`: each has an owning seat…」与本批第 8 项「运行时不再拦 CHANGELOG、由实施席在发布时落笔」并存，而 §2 第 3 项明令「只搬不改意」，故未动。

- **已定决定**：该句随本批改——三件里 `requirement pool` 与 `task list` 仍是流程档、实仓里各自有主，继续排除；**`changelog` 从排除名单里去掉**，因为第 8 项刚把它的排他锁拆掉，留着这句等于文字与运行相反 · 依据：本批第 3 项与第 8 项的内在一致要求（D11：同一条规矩各处在同一轮改齐） · 时间：2026-11-23 13:45
- 「只搬不改意」的边界按本条修正：搬面时遇到与新事实相反的分句，就地改；这不是扩范围，是同一机制的两处必须同轮对齐。

其余三条知会收下并记进 §6：规则一 landing 措辞不对等（两段都是 §2 逐字文本，不改）、persona 里 `purpose-and-cost` 那处属别批落盘、`prompt-fixture` dry-run 基线红与本批无关。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-23
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

## 本批条目（覆盖）

覆盖账 = #2650。任务书 = §1「一次交代（本批唯一任务书）」；其后「运行时的反向证据」「第六项」「更正」「撤回 A 案」「执行口径再收窄」把范围定到八项。目标：先立一条可判定的规则，按规则改掉第 1–4 项，第 6–8 项把产品特定字面删净，并让运行时不再替主 agent 扣住产品文本。

| # | 原文（§1 照抄） | 位置 | 目标状态 |
|---|---|---|---|
| 1 | `The main agent writes reconciliation notes and CHANGELOG entries after delivery.` | `thincoder-core/prompts/persona-engineering.md` 两处：`files` 声明段、并行派单段 | 只留流程面：核对说明落在批档段与交付回复；产品面一字不进 persona |
| 2 | `Fix write-domain items directly instead of booking them.` · `fix correctable items in the same round` | 同档台账生命周期第 4、5 条 | 处置权跟写权走；越权写入写明具体损失 |
| 3 | `exclude requirement-pool, changelog and task-list process files` · 令牌纪律里以 changelog 为边界那半句 | 同档 `files` 声明段、令牌纪律段（`## Delivery-chain closure`） | 名单与纪律搬落 `discipline-engineering.md` 对应节；`changelog` 一项按 §1「实施席上抛裁定」移出排除名单；persona 只留原则句 |
| 4 | `thincoder-core/agent/write-face.mjs is the machine source` · `Read the layer set from REVIEW_ROOT_KEYS in thincoder-core/agent-tools/review-facts.mjs` | 同档变更面段、项目状态档段 | 换功能描述；不新增写权与判据 |
| 5 | —— | 规则本身 | 立「提示词不得承载产品特定指令」：定义、归属判据、拦新检查，三件齐备，写进一处 |
| 6 | —— | `thincoder-core/prompts/persona-eng-designer.md` 三处 | 三处全删、不留替代句；用例编号规则不迁不立新落点。来源 = §1 第六项并入本批，不另立台账条目；口径 = §1「更正」+「撤回 A 案」 |
| 7 | —— | `docs/core/design/TESTING.md` §11.17「提示词与执行面」 | 整节删除；后续节编号不回填空位。口径 = §1「撤回 A 案」 |
| 8 | `Fix a case number in the RTM before writing its title, then use the identical number in \`test('CLI 1-1 …')\`.` · `A case's number is fixed in the RTM before its case title is written — \`test('CLI 1-1 …')\`, the same number verbatim.` | `thincoder-core/prompts/discipline-engineering.md` 两处、`thincoder-core/prompts/advisor-design.md` 两处 | 每档删用例号一整行；两档各一处的 `test/RTM.md` 换成 `the integration index`（逐字新句见「落地步」第 1、8 步）；用例编号规则不迁不立新落点。口径 = §1「撤回 A 案」+ 评审 #15 裁决（两档真实路径同删） |

CHANGELOG 的取材时点不因本批变：依据 `docs/RELEASE.md` §5.2「**CHANGELOG 条目在发布轮回填**，取材于批档 §5 提交集与提交标题，开发批不逐条追写。」本批只解除「运行时把它锁在父侧」，不改「何时写」。

## 设计档落点

**第 1–3 项的规则面** = `docs/core/design/DOC-DISCIPLINE.md` §1「D1 写权矩阵」。处置权跟写权走那一条与它的「为什么这一条」都已在盘，本批不改该档：D1 是写权的单一权威源，同段已写「文档地图与仓根 README 不在任何 `docRoot` 键下，按面判定落产品文本面 = eng-coder」；CHANGELOG 同在仓根、同在 `docRoot` 之外，只差没点名。

**第 5 项的规则面 = 唯一一处**：`thincoder-core/prompts/discipline-engineering.md` 的 `### Board ownership & the four ownership questions` 一节，改名为五问并加两条 bullets。选它的理由：提示词归属四问住那里，规则必须与它并邻、不另起体系（§1 第 5 项）；D2 要一处详述，所以设计档不再写第二份。该节标题在提示词面只此一处（本轮 `grep` 命中另一处是打包产物 `app.asar`，随构建再生）。

**第 4 项无设计档落点**：它只换 persona 的措辞。两条实仓坐标在 `discipline-engineering.md` 的变更面小节里逐字在场，本轮不重复写。

**第 7 项的设计档改动 = `docs/core/design/TESTING.md`**：§11.17 整节删除，由本席落笔，盘上已删。它整节的存在理由就是强制提示词点名本仓路径（§1「撤回 A 案」）；删除后编号不回填。

## 机制设计（逐字落地文本）

提示词面自足：不引档名、不引节号；按句读断行，一行一句。

### 规则五 · 定义、归属、拦新（第 5 项，先立规则）

落点 = `discipline-engineering.md` 该节，共四处改动：

① 节标题 `### Board ownership & the four ownership questions` → `### Board ownership & the five ownership questions`。

② 紧接标题的列表引导句 `- Route prompt additions with four questions:` → `- Route prompt additions with five questions:`。两处字面同改：只改标题会留下一条「四问」的引导句，读者按句意走仍读到四条（§3 轮次 1 · 第 4 条）。

③ 四问列表的第 4 条之后插入第 5 条（前三问逐字不动）：

```text
  5. A product-specific instruction goes by what it governs — execution detail to the discipline face, the product's own rule to the project layer or the product's own design doc, a machine coordinate to the source that owns it — and never into a role's identity as an instance.
```

④ 「`Persona outranks common on conflict…`」那句之后、`### Partition by domain (details)` 之前，加两条 bullets（四问列表紧邻其上）：

```text
- **A product-specific instruction** holds for one product only and stops holding in another project: a concrete file name or repository path, one release document's writing form and timing, a process-file inventory, this repository's code coordinates.
  Test it by asking whether the sentence still holds in another project that runs this product.
  If it holds, it is generic vocabulary and stays — manifest schema key names, tool names with their parameter names and mode names all pass.
  If it does not hold, it is an instance, and the face that receives it follows from what the sentence governs, not from the product name it mentions: an execution rule to the discipline face, the product's own rule to the project layer or the product's own design doc, a machine coordinate to the source that owns it.
  An identity prompt and the shared collaboration face carry no instance; re-judge what already sits there by questions 1 to 4, keeping identity and boundaries and moving execution detail out.
- **Scan every prompt edit**: apply this definition to every sentence of the prompt face you touched, and give every hit one verdict.
  A hit is either `generic`, with the reason it crosses projects, or `move`, with the face it now belongs to.
  A hit left without a verdict is an unfinished edit: the sentence stays read as the role's own rule, and no checker flags it later.
```

三件事各归哪一段：**什么算** = 第一条 bullet 的一句定义 + 那把判据（换一个跑本产品的项目还成不成立）+ 三个反例；**该去哪** = 第 5 问 + 第一条 bullet 末行（处置按句子管什么定面，不按它提到的产品名定面；这正是第 3 项把流程档名单与令牌边界放进纪律面的依据）；**怎么拦** = 第二条 bullet（逐句判定、无判定即未完成）。

扫描句不写档名、不写路径、不写具体词面：把那些字面写进规则，等于让规则本身成为它要禁的实例（§3 轮次 1 · 第 1 条；`common.md` 不在档名豁免表内，写进去就是一条新的闸命）。机检能自动拦的只有文档引用那一子集（`*.md` 名与 `§N` 节号，零阈值闸）；流程档名单与发布档写法这类词面，判者是执行者逐句给出的 `generic` ∥ `move` 判定。

### 规则一 · 核对说明归流程面（第 1 项）

`files` 声明段（`Include source, tests…` 与 `The main agent writes…` 两行相邻），原文：

```text
Include source, tests and design docs; exclude requirement-pool, changelog and task-list process files.
The main agent writes reconciliation notes and CHANGELOG entries after delivery.
```

落地为：

```text
Include source, tests and design docs; keep process files out of `files`.
The main agent owns the requirement docs, the manifest, the ledger and the batch-record segments it authors, and a delivery's reconciliation notes go in the batch-record segments and the delivery reply.
```

并行派单段那一行，原文：

```text
Keep process files out of `files`; the main agent writes reconciliation notes and CHANGELOG entries after delivery.
```

落地为：

```text
Keep process files out of `files`; the main agent writes the batch record and the ledger, and a delivery's reconciliation notes go in the batch-record segments and the delivery reply.
```

按规则五的归属：`CHANGELOG entries` 是「某份发布档的写法与时点」，换一个项目就不成立 ⇒ 实例，不属 persona；剩下的是「主 agent 自己写哪些流程记录」，属角色边界，留 persona。

### 规则二 · 处置权跟写权走（第 2 项）

台账生命周期第 4 条，原文 `   Fix write-domain items directly instead of booking them.`，落地为：

```text
   Fix directly only what you write: your own batch-record segments, the ledger rows and the requirement docs you author.
   Send an item in this batch's write domain whose face you do not write to the seat that owns that face, with the path in that spawn's `files`; report the item and where it landed in §6.
   Landing it yourself is an unreviewed product-face change: no code review reads it, §2's affected-file list never names it, and no second reader checks it — so route it or book it.
```

第 5 条，原文 `5. **Escalated in-scope item:** rule immediately, fix correctable items in the same round and report the rest to the user for a booking decision, naming the future batch each would need.`，落地为：

```text
5. **Escalated in-scope item:** rule immediately, dispose of each correctable item through the seat that owns its face in the same round, and report the rest to the user for a booking decision, naming the future batch each would need.
   An item in a face you do not write is never yours to correct; route it or book it with the reason and the future batch.
```

按规则五的归属：「写域内直接修」把载体当授权——受影响文件清单是调度与披露面，产品面档落进去也不改变它的写者是谁；改后处置对象是「面」，清单不再等于授权。

### 规则三 · 名单与令牌边界搬面（第 3 项）

3a 名单：persona 的 `files` 行已在规则一里落地（名单删去、原则句 `keep process files out of files` 留下）。

3b 令牌纪律那一行（`## Delivery-chain closure` 段），原文：

```text
Keep token and designId values and placeholders out of design docs, changelogs and status lines.
```

落地为：

```text
Keep token and designId values and placeholders out of design docs and status lines.
```

3c `discipline-engineering.md` 新增一节，放在 `## Parallel calls (general — same source as normal mode)` 之前：

```text
## Process records stay out of dispatch and the changelog carries no token

Keep the requirement pool and the task list out of a task's `files`: each has an owning seat, and a dispatched write there makes a second author on that record.
Keep token and designId values and placeholders out of the changelog.
```

搬面核对点：`requirement pool` 与 `task list` 两项照原样搬进纪律面；`changelog` 一项按 §1「实施席上抛裁定：搬过来的那句必须改」从排除名单里去掉——本批第 8 项刚拆掉它在运行时的排他锁，留着这句就是文字与运行相反。

令牌边界里的 `changelogs` 由 persona 搬到纪律面同一句、原词 `token` 不动，persona 保留「设计档、状态行」两项。两面的读者未变——`discipline-engineering.md` 同时装配工程主会话、eng-coder 与 eng-designer（`docs/core/design/PROMPT-SYSTEM.md` §5.2「场景→槽位矩阵」）。除 `changelog` 一项按裁定移出外，纪律内容零删除。

按规则五的归属：两项是本产品的流程档名单、`the changelog` 是一份具体文档名 ⇒ 实例；persona 只留原则句与「设计档、状态行」这一对通用边界。

### 规则四 · persona 换功能描述（第 4 项）

`## Project state file` 段那一行，原文：

```text
Read the layer set from `REVIEW_ROOT_KEYS` in `thincoder-core/agent-tools/review-facts.mjs` rather than assuming fixed directories.
```

落地为：

```text
Read the layer set from the tool layer's own declaration rather than assuming fixed directories.
```

变更面段那一行，原文：

```text
Judge the change face before every implementation dispatch; `thincoder-core/agent/write-face.mjs` is the machine source.
```

落地为：

```text
Judge the change face before every implementation dispatch; the tool layer's own face module is the machine source.
```

不丢信息：两条实仓坐标在 `discipline-engineering.md` 的变更面小节里逐字在场——`whose key set is `REVIEW_ROOT_KEYS` in `thincoder-core/agent-tools/review-facts.mjs`` 与 `Use `thincoder-core/agent/write-face.mjs` as the machine source for face judgment.`——而该档与 persona 同时装配给工程主会话。不新增写权与判据：两条句子的义务（读机器来源、按它判面）一字未变。

### 四条共同约束

- 规则句不写「下批再说」：落不了就报用户裁入账，入账由用户决定（依据 `docs/core/design/LEDGER.md` §1.1「入账由用户决定：发现问题先报给用户，由用户决定是否新增行。」）。
- 后果句与被改句同行同段：禁令离开后果只剩一句好话。
- 各条落地文本都不引入路径与节号（`*.md` 名与 `§N` 节号）：提示词面自足，机检 = `node scripts/prompt-refs-check.mjs`。
- 提示词面按句读断行，一行一句（`doc_check` 提示词面按行判段）。

## 受影响文件与测试覆盖

| 档 | 本批动作 | 长度（改前，`countContentLines`） | 档位结论 |
|---|---|---|---|
| `thincoder-core/prompts/persona-engineering.md` | 改 7 处共 8 句：核对说明 ×2、台账第 4 条 ×1、台账第 5 条 ×1、`files` 名单 ×1、令牌边界 ×1、路径句 ×2 | 不判——`docs/core/standards/CODE-TIER.md` §1「判定对象」只圈源代码与测试文件 | — |
| `thincoder-core/prompts/discipline-engineering.md` | 五问改名 + 列表引导句四问改五问 + 第 5 问 + 两条 bullets；新增一节两行；删用例号一行；`Open design by reading…` 条改述 `test/RTM.md` 为 `the integration index`（第 8 项 8a） | 不判——同上 §1 判定对象 | — |
| `thincoder-core/prompts/persona-eng-designer.md` | 第 6 项：两处只删 `test/RTM.md` 字面，一处整行删 | 不判——同上 §1 判定对象 | — |
| `thincoder-core/prompts/advisor-design.md` | 第 8 项 8b：删用例号一整行；`11. **Integration-test design**` 条改述 `test/RTM.md` 为 `the integration index` | 不判——同上 §1 判定对象 | — |
| `docs/core/design/TESTING.md` | 第 7 项：删 §11.17 整节（标题 + 两段正文），本席已落盘 | 不判——文档不是源码 | — |
| `thincoder-core/agent-tools/spawn-gates.mjs` | 删 `PROCESS_BASENAMES` 常量与该支拒文；`rejectProcessDocPaths` 更名 `rejectParentOwnedPaths`（判据只剩 manifest 一支，旧名不再指其实）；三处头注同步 | 204 | ≤ 500，不拆 |
| `thincoder-core/agent-tools/subagent-scheduler.mjs` | import 与调用点随更名；四处头注同步（引文逐条见「落地步」第 4 步：门判（目录声明 / 过程档）· R26 段的 todo.md/changelog.md · 族 = 过程档（CHANGELOG）+ 项目状态档 · 过程档 / 项目状态档拦截与父侧维护文件 basename 族） | 485 | ≤ 500，不拆 |
| `docs/batches/2026-11-23-main-agent-write-holes.test.mjs` | 新建：正反两例 | 新建，落盘后由实施席量 | ≤ 500，不拆 |

测试覆盖：本批唯一有可执行行为的面是 `spawn-gates.mjs` 的 `files` 声明守卫（改后名 `rejectParentOwnedPaths`）。`spawn-gates.mjs` 头注写明「调用点 = normalizeFileList（subagent-scheduler.mjs」；该谓词是导出符号，本支就是它的首个失败侧证据。

- 反例：`rejectParentOwnedPaths(["PROJECT-MANIFEST.json"])` 抛，报文点名 `PROJECT-MANIFEST.json`。**改前以旧名 `rejectProcessDocPaths(["PROJECT-MANIFEST.json"])` 真跑出拒绝**，改后仍须拒绝。
- 正例：`rejectParentOwnedPaths(["thincoder-core/CHANGELOG.md", "CHANGELOG.md"])` 改前（旧名）拒绝、改后返回不抛。
- 单测档随批档放，收口删除并在 §5 留一行读数。

提示词与设计文本不设散文锚测试：标准禁止拿「某句话仍在场」代替行为验证（`docs/core/standards/METHODOLOGY.md` §8），它们的判者是下文点名的读者。

## 验收对照

| # | 谁判 | 问什么 | 答案必须是什么 |
|---|---|---|---|
| 第 5 项 · 规则三件齐备 | 设计评审 | 只读五问那一节，能不能答出「什么算产品特定指令 · 它该去哪 · 怎么拦新的」 | 三件各有一段在场，没有一件要靠别的档补齐；归属按「句子管什么」定面，能解释第 3 项把名单放进纪律面 |
| 第 5 项 · 唯一一处 | 设计评审 | 同一条规则在设计档或别处有没有第二份详述 | 没有；详述只在 `discipline-engineering.md` 的五问一节，设计档不复制 |
| 第 5 项 · 规则自身不自相矛盾 | 设计评审 | 规则句里有没有它自己定义的实例（档名、路径、发布档写法、流程档名单） | 没有；扫描句只说方法与判定，不点名任何档、路径或词面 |
| 第 1 项 | 设计评审 | ① persona 里有没有一条「CHANGELOG 由谁落笔」的条文；② 两处对核对说明的说法是否一致 | ① 没有；② 一致：都在批档段与交付回复，都不提产品文档 |
| 第 2 项 | 设计评审 | 本批写域内的产品面，主 agent 自己动手算不算合规；不合规的损失可不可复述 | 不算；损失可复述 = 未经评审轮的产品文本、不进 §2 受影响文件清单、没有第二个读者把关 |
| 第 3 项 | 设计评审 | 名单与令牌边界是否换了面；`changelog` 是否已按 §1 裁定移出排除名单；除该一项外有没有删内容 | 名单两件（requirement pool · task list）与令牌边界都在 `discipline-engineering.md` 的新节 `## Process records stay out of dispatch and the changelog carries no token` 里；`changelog` 不在排除名单里，出现在该节标题与「发布档不带凭证」那一句；persona 只剩原则句；除 `changelog` 一项外零删除 |
| 第 4 项 | 设计评审 | persona 两行是否只剩功能描述；实仓坐标是否仍在同一装配的纪律面 | 是；是——`REVIEW_ROOT_KEYS` 与 `write-face.mjs` 两处在 `discipline-engineering.md` 变更面小节逐字在场 |
| 第 6–8 项 | 设计评审 | 见「第六项」一节的六·1、六·2、七·1、八·1 四行 | 四行全绿；两处路径按「落地步」第 1、8 步改述；用例编号规则无新落点、编号不回填 |
| 第 8 项 · 两档路径删净 | 设计评审 | `advisor-design.md` 的 `11. **Integration-test design**` 条与 `discipline-engineering.md` 的 `Open design by reading…` 条 | 两处的 `test/RTM.md` 不在场；整句与「落地步」第 1、8 步逐字一致，同句其余字一个不动 |
| 第 6–8 项 · 删后零残留 | 父侧 | 对本批改过的四个提示词档各扫一次 `test/RTM\.md` 与 `test\('CLI`；对 `TESTING.md` 扫 `提示词与执行面` | 两个关键词在四档里都为零；`TESTING.md` 那个为零（改前读数见「调查与读数」） |
| 运行时 | 实施席 + 父侧 | 单测两例：反例改前是否真拒绝、改后是否仍拒绝；正例改后是否放行 | 反例改前拒绝、改后仍拒绝；正例改前拒绝、改后放行 |
| 文档门 | 父侧 | `doc_check(mode:"gate")` 对本轮改过的 `.md` | PASS——它判段落过长、行号锚、悬空指针 |

## 关键决策

- **规则五只落一处，设计档不写第二份。** 理由：§1 第 5 项要「只能一处、与四问并邻」；D2 要一处详述。四问本身就是只在提示词面成文的规则，第五问跟它同面同节才读得到。
- **第 3 项的令牌半句落一个新节，与名单同节。** 理由：`discipline-engineering.md` 没有令牌纪律节，硬塞进变更面小节会让那一节同时讲两件事；两条义务共一个主题——流程记录不派单、发布档不带凭证。
- **第 4 项不改 `discipline-engineering.md`。** 理由：两条实仓坐标已在该档变更面小节逐字在场，本轮重写只会多一份要同步的副本（D2）。
- **主 agent 只供内容，提示词由实施席落笔。** 理由：提示词 = 产品代码面，D1 的写权矩阵「Prompts / implementation code = eng-coder」，且 `discipline-engineering.md` 已写「The main agent supplies prompt content and eng-coder lands it; supplying content is not a second write grant.」；故本席给出的是逐字落地文本，不用本席的 `files` 声明去写产品面。
- **代码面同批带上，不新增「按席位拦产品面」的门。** 理由：依据 §1「运行时的反向证据」，代码把产品文本扣在父侧，与 persona 无关，只改文本就留下文档—代码相反。新增按席位拦产品的门会连带拦掉发布轮的产品面写（`docs/RELEASE.md` §5.2 步骤 3 的 `version` 改字段就在产品面；发布轮由谁跑本席未查——`unverified：docs/RELEASE.md` §5.2 未检索发布轮执行者），要加须单独裁定。
- **两处同句一起改。** 理由：`persona-engineering.md` 里同一句出现两次；只改一处，另一处照旧授权，而没有任何一处会报警（D11）。
- **第 6–8 项不迁不立新落点：用例编号规则删掉即止，persona 两处只删 token。** 理由：§1「撤回 A 案」——给删掉的东西另找落点等于给错误续命。两处提示词路径换成功能描述（`the integration index`）不算替代落点：依据 §1「评审 #15 自查与裁决」「第 8 项的目标改正——删 `advisor-design.md` 与 `discipline-engineering.md` 里那两处真实路径」，删的是路径字面、规则仍在原句原位。`persona-eng-designer.md` 的列举删 token 后句子仍完整，不再补写。
- **第 5 项的规则住在纪律面的五问一节，判据面是角色身份面与共用规则面。** 理由：§1 第 5 项给的扫描面就是 `persona-*.md` 与 `common.md`，而规则本身是模式执行纪律，只能住纪律面；第 4 项裁定又把实仓机器坐标留在纪律面，规则的「实例按什么面走」必须与这两条同时成立——它因此按句子管什么定面，而不是按句子提到谁定面。

## 落地步（实施席照此落笔）

1. `discipline-engineering.md`：按规则五改节标题、把列表引导句 `- Route prompt additions with four questions:` 改成 five、插第 5 问、加两条 bullets；按规则三 3c 新增 `## Process records stay out of dispatch and the changelog carries no token` 一节，放在 `## Parallel calls` 之前；第 8 项 8a 两处：用例号那一条整行删；集成测试设计条里以 `Open design by reading the integration index` 起头的那一行（`- **Integration tests** combine components…` 的下一行）不整行删，只把行内的集成索引路径字面换成 `the integration index`，该行其余字不动，改后整行是下面这一行：
   `- Open design by reading the integration index, the UAT acceptance matrix with one section per business story and one row per integration case.`
2. `persona-engineering.md`：按规则一改 `files` 声明段两行与并行派单段一行；按规则三 3b 改令牌那一行；按规则四改两条路径句。
3. `spawn-gates.mjs`：删 `const PROCESS_BASENAMES = new Set(["changelog.md"])` 整个常量，守卫只留 `MANIFEST_BASENAME` 一支；删掉该支拒文（`Parent-side maintained file … must not be listed in files — reconciliation is the parent's duty`）；导出名 `rejectProcessDocPaths` → `rejectParentOwnedPaths`（§1 已裁定：「守卫谓词改名 `rejectParentOwnedPaths` 保留并记为代码面裁定」——判据只剩 manifest 一支，旧名会指向不存在的判断）；三处头注同步：`PROCESS_BASENAMES` 那段删掉 CHANGELOG 族与「不入 `PROCESS_BASENAMES`：两族理由不同」的说法，`MANIFEST_BASENAME` 头注改为只述它是 `files` 面的第二道防线，谓词头注去掉「过程档」一支。
4. `subagent-scheduler.mjs`：import 与调用点随更名；**四处**头注删掉把 `changelog.md` 列为黑名单族的文字，只留 `PROJECT-MANIFEST.json`——
   - import 段上方的「门判（目录声明 / 过程档）」；
   - `normalizeFileList` 头注 R26 段的「（todo.md/changelog.md 精确——路径任意层含 docs/、根、.thincoder/）」；
   - 同段 M5 F6 的「族 = 过程档（CHANGELOG）+ 项目状态档（PROJECT-MANIFEST.json）；老台账 md 族随 M2 退役」；
   - `normalizeFileList` 循环前的「过程档 / 项目状态档拦截」与「父侧维护文件 basename 族（CHANGELOG——`ledger.db` 随 M2 退役）」。
   四处按引文定位，不按行号（D19：行号会漂）。`changelog.md` 一族既已从守卫里删掉，头注再声明它就是文档—代码相反（§3 轮次 2 · 第 6 条）。
5. 单测 `docs/batches/2026-11-23-main-agent-write-holes.test.mjs` 两例，从 `../../thincoder-core/agent-tools/spawn-gates.mjs` 导入；反例先在改前代码上用旧名跑出拒绝再落改；收口删除，§5 留一行读数。
6. `docs/core/design/DOC-DISCIPLINE.md`：本批不改——D1 的规则与其「为什么这一条」都已在盘。
7. `persona-eng-designer.md`：按「第六项」一节删三处——两处只删 `test/RTM.md` 字面、一处整行删；逐字文本在该节的「落地文本」。
8. `advisor-design.md`：整行删用例号那一条（第 8 项 8b）；`11. **Integration-test design**` 那一条不整行删，只把行内的集成索引路径字面换成 `the integration index`，该条其余字不动，改后整条是下面这一行：
   `11. **Integration-test design**: batch record §2 must carry the integration delta that starts from the integration index — the RTM: one section per business story, one row per integration case.`
9. `docs/core/design/TESTING.md`：§11.17 整节删除已由本席落盘，实施席无需再动。

已排除：主 agent 写 `PROJECT-MANIFEST.json` 不进本批（`manifest` 工具写门独立）；`discipline-engineering.md` 的变更面小节本批不改（只引用它已有的两条坐标）；`thincoder-core/prompts/knowledge/tool-doc-graph.md` 里的 `test/RTM.md` 不在本批改面（该档在 `prompts/knowledge/` 下，描述 doc_graph 的扫描面，属运行行为说明，不是角色身份面），见报告 `Leads`。

## 调查与读数

- `库内 = 已查：` 本轮逐条实跑，查询与回包照录：
  - `four questions|four ownership questions|ownership questions` over `thincoder-core/prompts` → 2 行，都在 `discipline-engineering.md`（节标题、`- Route prompt additions with four questions:`）；同 pattern over `docs` → 0 行。
  - `test/RTM\.md` over `thincoder-core/prompts` → 5 行：`persona-eng-designer.md` 2、`advisor-design.md` 1、`discipline-engineering.md` 1、`knowledge/tool-doc-graph.md` 1。
  - `CHANGELOG|changelog` over `thincoder-core/prompts` → 9 行，其中本批改面 4 行（`persona-engineering.md` 3、`persona-eng-designer.md` 1），其余 5 行是「设计档不留 changelog 段」这类通用禁令（`advisor-design.md`、`discipline-engineering.md`、`knowledge/**` 两档、`advisor-round1.md`）。
  - `rejectProcessDocPaths` over 全仓 → 代码面 3 行（定义 1 + 调度器 import 与调用 2），其余 9 行在本项目批档；无测试或探针引用该名。
  - `process files|process-file` over `thincoder-core/prompts` → 2 行，都在 `persona-engineering.md`（即第 1、3 项要改的两行）。
  - `unreviewed` over `persona-engineering.md` → 0 行：规则二原来那句「the same unreviewed change as above」指不到前文（§3 轮次 1 · 第 5 条）。
  - `docs/core/design/PROMPT-SYSTEM.md` §5.2「场景→槽位矩阵」→ engineering / eng-coder / eng-designer 三行都装配 `discipline-engineering.md`（前轮实读，本轮未重跑）；第 3 项「读者面没变」那条判据挂在这一行上。
- `库外 = B 类：改动面 = persona-engineering.md · discipline-engineering.md · persona-eng-designer.md · advisor-design.md · TESTING.md · spawn-gates.mjs · subagent-scheduler.mjs · 本批单测档；外部断言 = 零`。
- **改前读数（尺 = 内置 `grep`，本轮实跑）**：
  - `test/RTM\.md` in `thincoder-core/prompts` = 5（分项：persona-eng-designer 2 + advisor-design 1 + discipline-engineering 1 + tool-doc-graph 1 = 5）；本批改面内 4，删后判据 = 本批改面 0。
  - `test\('CLI` in 本批改面的四个提示词档 = 3（分项：`persona-eng-designer.md` 的「A case's number is fixed in the RTM…」条 + `discipline-engineering.md` 的「Fix a case number in the RTM before writing its title…」条 + `advisor-design.md` 的「A case's number is fixed in the RTM…」条 = 3，本轮逐行实读）；删后判据 = 0。
  - `提示词与执行面` in `docs/core/design/TESTING.md` = 1（§11.17 标题，前轮读数）；删后判据 = 0。
- **行数读数（尺 = `countContentLines`，前轮实跑）**：`spawn-gates.mjs` 204 · `subagent-scheduler.mjs` 485 —— 都 ≤ 500，不拆；更名与删常量只减行，不改结论。
- **集成 delta：无。** 现查的两支用例 CLI 20「一本批档只服务一个并发 spawn」与 CLI 54「工程角色 spawn 的任务书正文在系统提示词里，跑到后面还在」都不断言该派单守卫谓词：本批没有一条用例的业务可观察断言改变，改写 0 条、删除 0 条、新增 0 条；理由 = 改动面是提示词、设计文本与一条派单守卫谓词，都够不上「真实业务场景或生产问题」这唯一的准入。
- `no claim needs data`：代码面结论全部由源码与 `grep` 定，无数据面断言。

## 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/spawn-gates.mjs | — |
| thincoder-core/agent-tools/subagent-scheduler.mjs | — |
| docs/batches/2026-11-23-main-agent-write-holes.test.mjs | — |
```



## 第六项 · 设计席 persona 三处全删（按 §1「更正」写）

§1「更正：那条『纪律』本身就是产品特定内容」把第六项从「删路径、留规则」改成「三处命中全删，不在 persona 里留改写版」。两处列举行里，删掉的命中是 `test/RTM.md` 这个 token——行内其余列举项原样保留，不写替代说法；用例号那一句整行删。

### 三处原文（本轮实读逐字）

`thincoder-core/prompts/persona-eng-designer.md`：

```text
**What must not appear in it**: this batch's entries, its affected-file list or tier conclusion, its acceptance lines, its case table, its integration delta against `test/RTM.md`, and its survey lines.
```

```text
the integration delta against `test/RTM.md` · the survey lines · the alternatives you rejected with the trial that rejected them · anything you escalate.
```

```text
  A case's number is fixed in the RTM before its case title is written — `test('CLI 1-1 …')`, the same number verbatim.
```

### 落地文本

第一处落地为：

```text
**What must not appear in it**: this batch's entries, its affected-file list or tier conclusion, its acceptance lines, its case table, its integration delta, and its survey lines.
```

第二处落地为：

```text
the integration delta · the survey lines · the alternatives you rejected with the trial that rejected them · anything you escalate.
```

第三处整行删除，不留替代句。

### 删法

第一、二处删的只是 `test/RTM.md` 这个路径字面：行内其余字一个不动、一个不加，删后仍读得通。

第三处整行删除，不留替代句。

### 落笔人

`TESTING.md` 属设计档，写权在本席：§11.17 整节删除已由本席落笔，盘上已删，编号不回填。

三份提示词是产品面：D1 写权矩阵写「Prompts / implementation code = eng-coder」，本席 persona 的「Not yours to write」点名「Implementation code and the prompt files」；§1「判为不是口子的三处」也把「the prompt is product code, and a write here bypasses the write gate」当作堵口证据。故三处由实施席在实施轮带令牌落笔。本 spawn 的 `files` 列了它们，属写域声明而非授权。

### 验收（谁判 · 问什么 · 答案必须是什么）

| # | 谁判 | 问什么 | 答案必须是什么 |
|---|---|---|---|
| 六·1 三处删净 | 设计评审 | 设计席 persona 的「What must not appear in it」清单、「Batch record §2」段的列举与用例号那一条 | 无 `test/RTM.md`、无用例号约定、无替代句；两处只剩原句的其余部分 |
| 六·2 不迁不落 | 设计评审 | 用例编号规则有没有新落点；§11.17 原位置有没有留下改写版 | 新落点零；§11.17 整节不在场，编号不回填，无改写版 |
| 七·1 整节删除 | 设计评审 | `TESTING.md` §11.16 与 §11.18 之间 | 11.17 的标题与两段正文都不在场；11.18 起编号原样 |
| 八·1 两行删净 | 设计评审 | `discipline-engineering.md` 与 `advisor-design.md` 里用例号那一行 | 两行都不在场；邻行未改动 |

## 第 6–8 项 · 只删，不迁，不留替代句（按 §1「撤回 A 案」「执行口径再收窄」+ 评审 #15 裁决）

三项是删除任务，不是搬家任务。§1 明令：`persona-eng-designer.md` 三处全删；`TESTING.md` §11.17 整节删除；`discipline-engineering.md` 与 `advisor-design.md` 各删同一用例号一行；这条用例编号规则不迁不立新落点，删掉即止。评审 #15 追加：那两档里的 `test/RTM.md` 真实路径同删，改述为 `the integration index`（逐字新句见「落地步」第 1、8 步）。

本批删除面 = 下列各处的产品特定字面；提示词与其他文档的其余行不因本批改动。

| # | 档 | 删什么 |
|---|---|---|
| 6 | `thincoder-core/prompts/persona-eng-designer.md` | 两处删 `test/RTM.md` 字面，列举其余项原样保留、删后整句仍读得通；用例号那一条整行删；逐字文本见上节「第六项」的「落地文本」 |
| 7 | `docs/core/design/TESTING.md` | `### 11.17 提示词与执行面` 整节：标题 + 两段正文；后续节编号不回填空位 |
| 8a | `thincoder-core/prompts/discipline-engineering.md` | 用例号那一行整行删；`Open design by reading…` 那一条的 `test/RTM.md` 换成 `the integration index`，整条新句见「落地步」第 1 步 |
| 8b | `thincoder-core/prompts/advisor-design.md` | 用例号那一行整行删；`11. **Integration-test design**` 那一条的 `test/RTM.md` 换成 `the integration index`，整条新句见「落地步」第 8 步 |

删法三条边界：**用例编号规则不迁**——不给它另找落点，不新增判据、指针或兜底句；**两处路径改述**——`advisor-design.md` 与 `discipline-engineering.md` 各一处的 `test/RTM.md` 换成 `the integration index`，整句逐字见「落地步」第 1、8 步，同句其余字一个不动；**persona 两处只删**——删掉 token 后列举其余项原样保留，不再补新写法。

零残留判据：本批改面的四个提示词档里 `test/RTM\.md` = 0、`test\('CLI` = 0；`TESTING.md` 里 `提示词与执行面` = 0。改前读数与尺见「调查与读数」。

## 本轮修正（§3 轮次 1 十条）

| # | Severity | 处置 |
|---|---|---|
| 1 | 🔴 | 规则五扫描句重写：不点名档、不写路径、不列词面，只写方法与逐条判定；把「写具体词面」换成「按定义扫，逐句给判定」。机检能自动拦的只有文档引用子集（`*.md` 名、`§N` 节号），这句说明放在「三件事各归哪一段」之后 |
| 2 | 🔴 | 第 5 问与 bullet 1 的归属改成「按句子管什么定面」：执行纪律→纪律面、产品自身规矩→项目层或产品设计档、机器坐标→拥有它的源；identity 与 common 面不载实例。这条同时解释规则三 3c 为何把流程档名单放进纪律面（原文只写「项目层或产品设计档」，与 3c 相反） |
| 3 | 🔴 | 第 8 项由两行扩到四处：`advisor-design.md` 的 `11. **Integration-test design**` 条与 `discipline-engineering.md` 的 `Open design by reading…` 条各改述 `test/RTM.md`（逐字新句见「落地步」第 1、8 步）；零残留判据的扫描面由「persona 与 common」改为本批改面的四个提示词档 |
| 4 | 🔴 | 规则五由三处改动改为四处：补上列表引导句 `- Route prompt additions with four questions:` → `five questions`；只改标题会留下一条四问的引导句 |
| 5 | 🟡 | 规则二落地文本第三句改自足，删掉指不到前文的「the same unreviewed change as above」 |
| 6 | 🟡 | 落地步 4 点名调度器头注（门判（目录声明 / 过程档）· 族 = 过程档（CHANGELOG）… · 过程档 / 项目状态档拦截与父侧维护文件 basename 族）；轮次 2 · 第 6 条补上 `normalizeFileList` 头注 R26 段那一处，共四处；原文只写两处 |
| 7 | 🟡 | 调查与读数补 `库内 = 已查：` 逐查询行（查询原文与回包照录）与 `库外 = B 类：…` 行 |
| 8 | 🟡 | 新落地各给现成件回答：`## Process records stay out of dispatch and the changelog carries no token` = `已查无：thincoder-core/prompts` 全域节标题与 `process files` 词面（后者只在 persona-engineering 两行，正是本批要改的两行）；可执行检查 = `existing: scripts/prompt-refs-check.mjs`（J1/J2/J3 三式、零阈值闸） |
| 9 | 🟡 | 两处引用按本轮实读重锚：五问一节仍在 `Persona outranks common on conflict…` 与 `### Partition by domain (details)` 之间；设计席三处引文逐字仍在（`its integration delta against \`test/RTM.md\`` 两句与用例号那句）。引文未变，邻居文本按读到的为准 |
| 10 | 🔵 | 守卫谓词更名 `rejectProcessDocPaths` → `rejectParentOwnedPaths`：删掉过程档一族后旧名不再指其实。单测按新名断言；改前读数用旧名真跑。全仓无测试或探针引用旧名（见调查与读数） |

## 本轮修正（§3 轮次 2 五项）

只动仍开的 #6 · #9 · #11 · #12 · #13；已闭合的 1/2/3/4/5/7/8/10 不动。

| # | Severity | 改动 | 逐字原文（落地后） |
|---|---|---|---|
| 11 | 🔴 | 第 8 项不再自相矛盾：两处路径给出逐字新句，正文与落地步写明「换成 the integration index」；「不写替代说法」「只删到该 token」两句互斥表述删去，边界句改成「用例编号规则不迁 · 两处路径改述 · persona 两处只删」。同步改：本批条目第 8 行、「落地步」第 1 步与第 8 步、「第 6–8 项」表 8a/8b 两行与边界句、验收「两档路径删净」行 | `- Open design by reading the integration index, the UAT acceptance matrix with one section per business story and one row per integration case.` · `11. **Integration-test design**: batch record §2 must carry the integration delta that starts from the integration index — the RTM: one section per business story, one row per integration case.` |
| 6 | 🟡 | 「落地步」第 4 步由三处扩为四处，补上 `normalizeFileList` 头注 R26 段的 `（todo.md/changelog.md 精确——路径任意层含 docs/、根、.thincoder/）`，并明写四处都删掉 changelog 族声明、只留 `PROJECT-MANIFEST.json` | 四处按引文定位，不按行号（D19：行号会漂）。`changelog.md` 一族既已从守卫里删掉，头注再声明它就是文档—代码相反（§3 轮次 2 · 第 6 条）。 |
| 9 | 🟡 | §2 里所有行号锚换成引文或符号名：落地步第 4 步四处头注、调查与读数的 `test\('CLI` 分项；实测读数重跑一次（尺 = `countContentLines`）：`spawn-gates.mjs` 204 · `subagent-scheduler.mjs` 485，与受影响文件表一致 | 分项：`persona-eng-designer.md` 的「A case's number is fixed in the RTM…」条 + `discipline-engineering.md` 的「Fix a case number in the RTM before writing its title…」条 + `advisor-design.md` 的「A case's number is fixed in the RTM…」条 = 3 |
| 12 | 🟡 | 规则一的两处 landing 统一成 D1 同形；依据 `docs/core/design/DOC-DISCIPLINE.md` §1「D1 写权矩阵」「交付的对账与核对说明写在批档段与交付回复里，不写进任何产品文档。」 | `...a delivery's reconciliation notes go in the batch-record segments and the delivery reply.` · `Keep process files out of `files`; the main agent writes the batch record and the ledger, and a delivery's reconciliation notes go in the batch-record segments and the delivery reply.` |
| 13 | 🔵 | 落地步第 3 步的改名理由改引 §1 裁定，不再引 §3 轮次 1 第 10 条，也不在 §2 讨论改不改名 | §1 已裁定：「守卫谓词改名 `rejectParentOwnedPaths` 保留并记为代码面裁定」——判据只剩 manifest 一支，旧名会指向不存在的判断 |

删后零残留的判据不变：本批改面的四个提示词档里 `test/RTM\.md` = 0、`test\('CLI` = 0；`TESTING.md` 里 `提示词与执行面` = 0。

## 本轮修正（§3 轮次 3 四条 · §1 13:45 裁定）

只动仍开的四条，另加 §1「实施席上抛裁定」那条裁定的落地；已闭合的 1–13 不动。

| # | Severity | 处置 | 逐字文本或读数 |
|---|---|---|---|
| 14 | 🟡 | 落地步第 1、8 步、8a/8b 两行与删法边界统一成一种说法：用例号那条整行删；集成索引那一行不整行删，只换行内路径字面 | 落地步 1「第 8 项 8a 两处：用例号那一条整行删；集成测试设计条里以 `Open design by reading the integration index` 起头的那一行（`- **Integration tests** combine components…` 的下一行）不整行删，只把行内的集成索引路径字面换成 `the integration index`，该行其余字不动」 |
| 15 | 🔵 | 关键决策的依据换掉：轮次 2 第 11 条是一条一致性发现，不是裁定；改引 §1 裁决并引其原话 | 「依据 §1「评审 #15 自查与裁决」「第 8 项的目标改正——删 `advisor-design.md` 与 `discipline-engineering.md` 里那两处真实路径」，删的是路径字面、规则仍在原句原位」 |
| 16 | 🔵 | 3c 令牌句的 `designToken` 改回原词 `token`：搬面不改词，persona 原句与 3b 落地句都用 `token` | `Keep token and designId values and placeholders out of the changelog.` |
| 17 | 🔵 | 不复现，无改动：两处头注实读为「目录错误先于谓词错误」（`subagent-scheduler.mjs`）与「目录错误先于本谓词错误」（`spawn-gates.mjs`），实施席已在自修轮改掉 | `grep 过程档` 在本批改面的两档（`spawn-gates.mjs`、`subagent-scheduler.mjs`）各 0 行（本轮实跑；同词在本目录 `bash-async.mjs` 另有 2 行，属后台输出打标的另一机制） |
| §1 13:45 | — | 3c 的排除名单去掉 `changelog`；标题、核对点、条目第 3 行、验收第 3 项、关键决策同轮对齐（D11）；标题是同一句的另一处说法，不改就与首句相反 | 标题 `## Process records stay out of dispatch and the changelog carries no token`；首句 `Keep the requirement pool and the task list out of a task's \`files\`: each has an owning seat, and a dispatched write there makes a second author on that record.` |

落地后的三向核对：条目第 3 行、规则三 3c、验收第 3 项说同一件事——名单两件搬面、`changelog` 按裁定移出、令牌句原词不动；§2 内不再有「名单三项」的说法。

实施席待办一轮已落地（§5 复审轮）：盘上三处与 §2 一致——标题 `## Process records stay out of dispatch and the changelog carries no token`、排除名单只剩 `requirement pool` 与 `task list`、令牌句 `Keep token and designId values and placeholders out of the changelog.`（本轮实读）。

## 本轮顺带修正（§2 自身）

共同约束里那条「各条落地文本都不引入路径与节号」原来写作「不得引入档名与节号」，与规则三 3c 的令牌句自相矛盾——那句点名 `the changelog`，而机检（`node scripts/prompt-refs-check.mjs`）只拦 `*.md` 名与 `§N`。改后按机检的实际范围表述，并把失效的条数换成按条说。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | §2 机制设计·规则五 bullet 2 ("grep `persona-*.md` and `common.md` under `thincoder-core/prompts/` … and `CHANGELOG`") vs §2 "五条落地文本都不得引入档名与节号"; `prompt-refs-check.mjs`'s `J3_RE`; `doc-names.mjs`'s `FILENAME_CLASSES` |
    | 2 | 🔴 | New | §2 规则五 bullet 1 lines "send it to the project layer or the product's own design doc" and "moves to the discipline face or to the machine source that owns it"; §2 规则三 3c |
    | 3 | 🔴 | New | `advisor-design.md` criterion 11 "starts from `test/RTM.md`"; `discipline-engineering.md` "Open design by reading the integration index `test/RTM.md`"; §2 acceptance "`test/RTM\.md`（persona 与 common 面）" |
    | 4 | 🔴 | New | `discipline-engineering.md` "- Route prompt additions with four questions:" vs §2 规则五 ①② |
    | 5 | 🟡 | New | §2 规则二 "the same unreviewed change as above"; grep "unreviewed" in `persona-engineering.md`: no other hit |
    | 6 | 🟡 | New | `subagent-scheduler.mjs` "门判（目录声明 / 过程档）", "族 = 过程档（CHANGELOG）…", "父侧维护文件 basename 族（CHANGELOG——`ledger.db` 随 M2 退役）"; §2 "两处头注" |
    | 7 | 🟡 | New | §2 调查与读数 (no public-source line) |
    | 8 | 🟡 | New | §2 "## Product records stay out of dispatch and tokens"; no `existing:`/`none found:`/`existing but unusable:` line for it or for `prompt-refs-check.mjs` |
    | 9 | 🟡 | New | `persona-eng-designer.md` "**The purpose-and-cost chain is the entry's first block**" (appeared between two reads this round); `discipline-engineering.md` five-question heading shifted above §2's quoted neighbours |
    | 10 | 🔵 | New | `spawn-gates.mjs` `rejectProcessDocPaths` after deleting `PROCESS_BASENAMES` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 4 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 规则五 bullet 2 now "apply this definition to every sentence of the prompt face you touched"; `common.md` grep over prompts = 0 |
    | 2 | 🔴 | Fixed | §2 第 5 问 "goes by what it governs"; bullet 1 "the face that receives it follows from what the sentence governs" |
    | 3 | 🔴 | Fixed | §2 本批条目 row 8 "共四处"; 零残留 "本批改面的四个提示词档" |
    | 4 | 🔴 | Fixed | §2 step ② "- Route prompt additions with four questions:」 → …five questions" |
    | 5 | 🟡 | Fixed | §2 规则二 "Landing it yourself is an unreviewed product-face change" |
    | 6 | 🟡 | Unfixed | `subagent-scheduler.mjs` "（todo.md/changelog.md 精确——路径任意层含 docs/、根、.thincoder/）" not among the three named sites |
    | 7 | 🟡 | Fixed | §2 调查与读数 "`库内 = 已查：`" · "`库外 = B 类：…`" |
    | 8 | 🟡 | Fixed | §2 本轮修正 row 8 "`已查无：thincoder-core/prompts`" · "`existing: scripts/prompt-refs-check.mjs`" |
    | 9 | 🟡 | Unfixed | §2 step 4 "第 69–70 行「过程档 / 项目状态档拦截」" vs the live file; no landing-time re-read step |
    | 10 | 🔵 | Fixed | §2 step 3 "导出名 `rejectProcessDocPaths` → `rejectParentOwnedPaths`" |
    | 11 | 🔴 | New | §2 step 8 "改成 `starts from the integration index`，同句其余字不动" vs "无替代写法" and "只删到该 token，同句其余字一个不动" |
    | 12 | 🟡 | New | §2 规则一 "reconciliation notes live there and in its reply" vs "go in those segments and in the delivery reply" and D1 "写在批档段与交付回复里" |
    | 13 | 🔵 | New | §1 "删掉 `changelog.md` 一格 … 并加一支一次性单测" vs §2 step 3's rename |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 5 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 6 | 🟡 | Fixed | 落地步 4 now "四处头注删掉把 `changelog.md` 列为黑名单族的文字，只留 `PROJECT-MANIFEST.json`", including "`normalizeFileList` 头注 R26 段的「（todo.md/changelog.md 精确——路径任意层含 docs/、根、.thincoder/）」" — all four present in `subagent-scheduler.mjs` |
    | 9 | 🟡 | Fixed | 落地步 4 "四处按引文定位，不按行号（D19：行号会漂）"; no `第 N 行` anchor left in §2 |
    | 11 | 🔴 | Fixed | 落地步 1/8 give the two full sentences; acceptance "整句与「落地步」第 1、8 步逐字一致，同句其余字一个不动"; "无替代写法" gone |
    | 12 | 🟡 | Fixed | both landings "go in the batch-record segments and the delivery reply", matching DOC-DISCIPLINE.md "交付的对账与核对说明写在批档段与交付回复里" |
    | 13 | 🔵 | Fixed | §1 "守卫谓词改名 `rejectParentOwnedPaths` 保留并记为代码面裁定"; 落地步 3 cites it |
    | 14 | 🟡 | New | 8a / 本批条目 row 8 / 删法边界 "换成 `the integration index`" vs 落地步 1's deletion sentence |
    | 15 | 🔵 | New | 关键决策 "（§3 轮次 2 · 第 11 条裁定）" vs the round-2 finding text |
    | 16 | 🔵 | New | 3c "Keep designToken and designId values" vs persona "Keep token and designId values" |
    | 17 | 🔵 | New | `subagent-scheduler.mjs` "目录错误先于过程档错误" outside step 4's four named fragments |
    VERDICT: pass
    计数：🔴 1 · 🟡 4 · 🔵 4 · 未标 0


### 轮次 4（评审子代理）

**结算**：已签发（pass）· 2026-11-23

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `discipline-engineering.md` §`## Product records stay out of dispatch and tokens` — "Keep the requirement pool, the changelog and the task list out of a task's `files`…" vs §2 landing text "Keep the requirement pool and the task list…"; `spawn-gates.mjs` `rejectParentOwnedPaths` / `MANIFEST_BASENAME` |
    | 2 | 🟡 | New | `discipline-engineering.md` §`### Board ownership & the five ownership questions` — "4. Project-only content belongs in the project layer at cwd." · "re-judge what already sits there by questions 1 to 4" |
    | 3 | 🔵 | New | `advisor-design.md` criterion `11. **Integration-test design**` — "starts from the integration index — the RTM: one section per business story, one row per integration case." |
    | 4 | 🔵 | New | `discipline-engineering.md` §`### Board ownership & the five ownership questions` — "A hit is either `generic`, with the reason it crosses projects, or `move`, with the face it now belongs to."; §2 row 8 "`existing: scripts/prompt-refs-check.mjs`" |
    | 5 | 🔵 | Unfixed | `discipline-engineering.md` §`## Product records stay out of dispatch and tokens` — "Keep designToken and designId values and placeholders out of the changelog." vs `persona-engineering.md` "Keep token and designId values and placeholders out of design docs and status lines." |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- **批准**：用户 2026-11-23 11:46 指出「还有没有给主 agent 开的直接修改的口子」，11:47 回「前两个是漏洞，要补」；随后「都一起修」「另开…删掉啊」「你他妈就是要让你把不该在这里的东西删掉」等指令逐次扩到八项。本批 §1 记为批级授权，范围含设计、评审、实施与收口。
- 设计评审共四轮：轮 1 `changes-required`（4🔴 5🟡 1🔵）、轮 2 `changes-required`（2🔴 开 + 1🔴 新）、轮 3 `pass`、实施后因字节变更重审轮 4 `pass`；均在授权范围内自行点火，未再设第二次人工批准门。

## §5 实施记录（eng-coder）
**状态行**：实施完成



## 实施摘要

八项全部落盘。七个改动文件全部在 §2「受影响文件」表内，无表外改动。提示词面按 §2 逐字文本落地；代码面删掉 CHANGELOG 一族、谓词更名 `rejectParentOwnedPaths`；单测两例改前/改后各跑一次。

### 逐项落地

| # | 文件 | 落地 | 状态 |
|---|---|---|---|
| 1 | `thincoder-core/prompts/persona-engineering.md` | `files` 声明段两行、并行派单段一行按规则一落地；两处说法一致（批档段 + 交付回复），无产品文档 | ✅ |
| 2 | 同档 | 台账生命周期第 4 条三行、第 5 条两行按规则二落地，后果句在场（未评审的产品面改动、不进 §2 清单、无第二读者） | ✅ |
| 3 | 同档 + `discipline-engineering.md` | `files` 名单换原则句；令牌边界 `changelogs` 移出；新增 `## Product records stay out of dispatch and tokens` 两行，置于 `## Parallel calls (general — same source as normal mode)` 之前 | ✅ |
| 4 | 同档 | `REVIEW_ROOT_KEYS` / `write-face.mjs` 两句换成功能描述；义务未变，无新增写权 | ✅ |
| 5 | `discipline-engineering.md` | 五问一节：标题、引导句、第 5 问、两条 bullets 按规则五逐字落地；前三问未动 | ✅ |
| 6 | `thincoder-core/prompts/persona-eng-designer.md` | 两处删 `test/RTM.md` 字面（行内其余字未动），用例号整行删，无替代句 | ✅ |
| 7 | `docs/core/design/TESTING.md` | §11.17 整节已在盘删除（设计席落笔）；11.16 → 11.18 编号未回填 | ✅（非本席改动） |
| 8a | `discipline-engineering.md` | 用例号一行删；`Open design by reading…` 条改为 `the integration index` | ✅ |
| 8b | `thincoder-core/prompts/advisor-design.md` | 用例号一行删；规则 11 改述 `the integration index`，同句其余字未动 | ✅ |
| 代码 | `thincoder-core/agent-tools/spawn-gates.mjs` | `PROCESS_BASENAMES` 常量与 CHANGELOG 支拒文删除；`rejectProcessDocPaths` → `rejectParentOwnedPaths`；三处头注同步（唯一一支 = 项目状态档） | ✅ |
| 代码 | `thincoder-core/agent-tools/subagent-scheduler.mjs` | import 与调用点随更名；四处头注（门判、R26 段、M5 F6 族、循环前拦截）删净 changelog 族 | ✅ |
| 测试 | `docs/batches/2026-11-23-main-agent-write-holes.test.mjs` | 两例：MANIFEST 拒且点名；`CHANGELOG.md` 根与子目录均放行 | ✅ |

### 决策披露

- 未新增任何判据、写权或兜底：代码面只删一支，提示词面只按 §2 逐字文本落笔。
- 单测文件按本仓约定放在批档旁，收口删除；本次保留到父侧收口。
- 唯一自修：调度器 R26 头注原写 `族 = 项目状态档（PROJECT-MANIFEST.json）；过程档族已撤`，按 §2 落地步第 4 步「只留 `PROJECT-MANIFEST.json`」收成 `族 = 项目状态档（PROJECT-MANIFEST.json）`。

### 审计与评审轮次 · 终态

- **内部差异审计**（read-only explore 子代理，1 轮）：`AUDIT: clean`，零偏差；三处删除、五问一节、规则一至四、两档路径改述、代码更名逐字核对一致。
- **内部代码评审**（advisor `type=code`，1 轮）：`VERDICT: pass`；🔴 0 · 🟡 1 · 🔵 2。
  - 🟡 CHANGELOG 归属两说：本批新增的纪律句写 `each has an owning seat`，与代码不再拦 `CHANGELOG.md` 的取向并存。§2 第 3 项明令「只搬不改意」且验收要求该名单逐字在场，故未改，上抛父侧裁决（设计文本变更须走设计面）。
  - 🔵 两处规则一 landing 措辞不对等（`the batch-record segments it authors` vs `writes the batch record and the ledger`）：两段均为 §2 逐字文本，未改，上抛。
  - 🔵 调度器 R26 头注残留「过程档族已撤」：已自修（见上）。
- **自修 1 轮**，复跑：`node --check` 两档 OK、单测 2 pass、`doc_check(mode:"gate")` PASS。
- **终态：clean**（无未决 🔴；两条设计文本观察待父侧裁决，不阻断本交付）。

### 读数（尺与命令）

- 单测：`node --test docs/batches/2026-11-23-main-agent-write-holes.test.mjs` → `pass 2 / fail 0`。
  - 改前读数（旧名实跑）：`rejectProcessDocPaths(["PROJECT-MANIFEST.json"])` 抛（`Manifest file PROJECT-MANIFEST.json must not be listed in files …`）；`rejectProcessDocPaths(["thincoder-core/CHANGELOG.md","CHANGELOG.md"])` 也抛（`Parent-side maintained file … reconciliation is the parent's duty`）。
  - 改后：反例仍抛且点名，正例放行。
- 零残留（尺 = 内置 `grep`）：四个提示词档 `test/RTM\.md` = 0、`test\('CLI` = 0；`TESTING.md` `提示词与执行面` = 0。
- 代码面（尺 = 内置 `grep`，`thincoder-core/**`）：`rejectProcessDocPaths` = 0、`PROCESS_BASENAMES` = 0；`spawn-gates.mjs` 内 `changelog` = 0、`subagent-scheduler.mjs` 内 `changelog|过程档` = 0。
- 文档门：`doc_check(mode:"gate")` 对四个提示词档 = `DOC-CHECK GATE: PASS`。
- 行数（尺 = `countContentLines`）：`spawn-gates.mjs` 193 · `subagent-scheduler.mjs` 485 · 单测 20，均 ≤ 500。
- `node scripts/prompt-refs-check.mjs`：命中 17 条，涉事档全部在本批改面之外 ⇒ 本批新增 0 条（基线已红，命中数未升）。
- `node prompt-fixture/run.mjs --dry-run --copies baseline,demo`：失败，`assembled copy differs … at character 45969: copy="{{knowledge:doc-lookup}}…"`。回填 index 版本（本批改动前）复跑得同一形状、偏移 45257 ⇒ 与本批无关，属别批的装配/注入漂移。

### 落地核对

本批改动未使任何设计档句子失真；`docs/core/design/TESTING.md` §11.17 的删除属设计席本批改动、已在 §2 记录，`docs/core/design/DOC-DISCIPLINE.md` 未改。

**落地核对：无**

### 复审轮（§3 轮次 4 · §1 13:45 裁定）

本轮范围 = §2「本轮修正（§3 轮次 3 四条 · §1 13:45 裁定）」末尾那行「实施席待办一轮」：`discipline-engineering.md` 该节的标题、首句、令牌句三处。其余七个文件不动。

三处逐字（改前 → 改后）：

```text
1. 标题
   ## Product records stay out of dispatch and tokens
   → ## Process records stay out of dispatch and the changelog carries no token

2. 首句
   Keep the requirement pool, the changelog and the task list out of a task's `files`: each has an owning seat, and a dispatched write there makes a second author on that record.
   → Keep the requirement pool and the task list out of a task's `files`: each has an owning seat, and a dispatched write there makes a second author on that record.

3. 令牌句
   Keep designToken and designId values and placeholders out of the changelog.
   → Keep token and designId values and placeholders out of the changelog.
```

改后该节三行逐字与 §2「本轮修正」表一致；`changelog` 在排除名单那句里已不在场，只留在标题（§2 指定标题）与令牌句（发布档不带凭证）。

### 决策披露

- 表外改动：零。本轮只写本 spawn 声明的 `thincoder-core/prompts/discipline-engineering.md`。
- 未改轮次 4 第 2/3/4 条：第 2 条（`4. Project-only content belongs in the project layer at cwd.` 与第 5 问的归属口径）与第 3、4 条都是设计面观察，§2 未给改法；前三问与两条 bullets 按 §2 逐字在场，未擅改。

### 读数（尺与命令，本轮实跑）

- 单测：`node --test docs/batches/2026-11-23-main-agent-write-holes.test.mjs` → `pass 2 / fail 0`。
- 文档门：`doc_check(mode:"gate", docs=[四个提示词档])` → `DOC-CHECK GATE: PASS`。
- 提示词引用：`node scripts/prompt-refs-check.mjs` → 命中 17 条，逐条不在本批改面（`discipline-engineering.md` 零命中），命中数与基线 17 相同 ⇒ 本批新增 0。
- 零残留（尺 = 内置 `grep`）：`thincoder-core/prompts` 下 `test\('CLI` = 0；`test/RTM\.md` 仅 `knowledge/tool-doc-graph.md` 一处（§2 已排除在改面外）。`Product records stay out of dispatch` = 0、`the changelog and the task list` = 0。
- 代码面复核（尺 = 内置 `grep`，`thincoder-core/**`）：`rejectProcessDocPaths` = 0、`PROCESS_BASENAMES` = 0；`rejectParentOwnedPaths` 三处（定义 + import + 调用）。
- `node prompt-fixture/run.mjs --dry-run --copies baseline,demo` → 失败，`assembled copy differs … at character 45969: copy="{{knowledge:doc-lookup}}…"`；本批改动前一轮同形状（旧偏移 45257），差异点是 knowledge 注入面，与本轮两行、与本批各档无关。

### 审计与评审轮次 · 终态

- **内部差异审计**（read-only explore 子代理，1 轮）：`AUDIT: clean`。三行与 §2 逐字一致；该节在 `## Parallel calls (general — same source as normal mode)` 之前；五问一节、两条 bullets、`Open design by reading the integration index…` 行在场；用例号行、旧标题、`test('CLI`、`test/RTM` 零残留；表外改动零。未复核项 = 「本轮只改一档」的归属来自任务说明与 §5，不是 git 差异比对。
- **内部代码评审**（advisor `type=code`，1 轮）：`VERDICT: pass`；🔴 0 · 🟡 1 · 🔵 3。
  - 🟡 §2「验收对照」第 3 项仍写 `changelog`「只出现在「发布档不带凭证」那一句」，而 §1 13:45 指定的标题也点名 `changelog` ⇒ §2 这一行没有与该裁定同轮对齐（§2 自己在轮次 3 表里把它列进要一并改的五处）。§2 不是本席的笔，已上抛父侧：改验收行，标题按用户裁定不动。
  - 🔵 标题 `carries no token` 比正文窄（正文还管 `designId` values 与 placeholders）；标题是 §2/§1 逐字指定，未擅改。
  - 🔵 本档 `changelog` 两义（发布档 vs D8 的档内历史小节）；属文件既有用词，无裁定不改。
  - 🔵 排除句剩下两项无文件级所指（台账知识档记 `The ledger … = the project's todo book: requirement pool + tech todos`）；属 §2「只搬不改意」搬来的既有措辞。
- **终态：clean**（无未决 🔴；一条 🟡 是 §2 的记录行，待父侧裁定，不阻断本交付）。

### 落地核对

本轮改动未使任何设计档句子失真；`docs/core/design/TESTING.md` §11.17 的删除属设计席本批改动、已在 §2 记录，`docs/core/design/DOC-DISCIPLINE.md` 未改。

**落地核对：无**

## §6 验证与收口（父代理）

## 验证与收口（2026-11-23 14:05）

### 交付面

`persona-engineering.md` 六处：核对说明只落流程面、令牌边界、两条实仓路径换功能描述、台账第 4/5 条改「处置权跟写权走」并写明越权写入的具体损失。

`discipline-engineering.md`：五问一节（新增「产品特定指令」一问），新节 `## Process records stay out of dispatch and the changelog carries no token`。

`persona-eng-designer.md` 三处本仓路径删除；`advisor-design.md` 第 11 条删路径；`TESTING.md` §11.17 整节删除（§11.16 → §11.18）。

`spawn-gates.mjs` 删 `changelog.md` 流程档格、拒文只述 MANIFEST、谓词改名 `rejectParentOwnedPaths`；`subagent-scheduler.mjs` 四处头注清净。

### 收口读数

- 一次性批单测两例：改前正例也抛（红侧成立），改后 `CHANGELOG` 不抛、`PROJECT-MANIFEST.json` 仍抛。
- 零残留 grep：`test/RTM.md` 在三份提示词面归零，仅剩 `knowledge/tool-doc-graph.md` 一处（见遗留 2）。
- `prompt-refs-check` 17 → 17，未因本批新增引用。
- 文档门：三份提示词改动区逐次 `DOC-CHECK GATE: PASS`。
- 三档行数均未越过 500 线。

### 已知口径与遗留

1. 五问节里 Q4 管「产品自身规矩落哪」、Q5 管「提示词归属怎么判」，重判句只让走 Q1–Q4。这条张力评审两轮都指出，本批未合并——合并属设计口径变更，不在本批 §2 范围。
2. `knowledge/tool-doc-graph.md` 仍含 `test/RTM.md`：它描述 `doc_graph` 扫描的三类面，属运行行为说明，§2 明确排除；留删待用户裁定。
3. `advisor-round1.md` 把 CHANGELOG 当通用例子，判 generic，未动。
4. 令牌封印事件如实记：实施轮改完三份提示词后旧令牌失效（`designToken seal mismatch`），按规矩重审取新令牌，未回退文件。

### 账务

本批覆盖账 `#2650`；`#2652`/`#2653` 属两表制批，另档结算。
