# 2026-11-24 · docRoot specs 用途澄清
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 来源 = 用户原话「ok，那保留specs，但是必须在文档和工具说明中更加清晰的说明用途。」（2026-11-24 13:24 开批词「开工」）。
> 台账 = #1（core · 归批）。前情 = docs/batches/2026-11-19-doc-layer-authority.md（已收口 2026-11-19）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-24
批起 sha = c13a556a227aeadf90c98b011f0adbe87d54f72c

- **自动推进**：未授权 · 2026-11-24 13:24 · 开批词「开工」只开设计席，批级自走未获授权

覆盖账 = #1（本批案行 · trigger 归批）+ 无他行（本仓需求池开批前为 0 行）

- **已定决定**：保留 `docRoot.specs` 键，不删；必须在设计档声明模型表与工具说明键目录两处把用途写清，即承载什么内容、与 `standards` 如何分工。 · 依据：「ok，那保留specs，但是必须在文档和工具说明中更加清晰的说明用途。」 · 时间：2026-11-24 13:24
- **已定决定**：本批改动面四处 —— `docs/core/design/DOC-SYSTEM.md` 的 §2 声明模型表 `docRoot.specs` 行与 §3 层表补「规格」行；`docs/core/design/MANIFEST.md` 的 §2.3 六键裸列改为每键一句；`thincoder-core/prompts/knowledge/tool-manifest.md` 第 28 行拆句。不动键集本体（`REVIEW_ROOT_KEYS`、`LAYER_AUTHORITY`、`DEFAULT_MANIFEST`、`MANIFEST_SCHEMA`），不动两个项目的 manifest 值，不动 `modules`、`manuals`、`.com` 的 `specs` 值三条待裁。 · 依据：「必须在文档和工具说明中更加清晰的说明用途」 · 时间：2026-11-24 13:25
- **已定决定**：需求点登记为需求档 FR14，验收 = 读者任取一个 `docRoot` 键，能在声明模型表与工具键目录两处读到它承载什么；删去任一处那句后该处读不出用途，即不通过。 · 依据：用户原话「但是必须在文档和工具说明中更加清晰的说明用途」，要求点由主 agent 落为 FR14 · 时间：2026-11-24 13:26

库内 = 已查：「docRoot specs 工程规格层 用途 声明模型」→ 命中设计档 §2 六行声明模型表（`docRoot.specs` 行只有「未声明（`null`）」与「本仓没有独立的工程规格层」）、`MANIFEST.md` §2.7 值形态、§2.9 消费面、§2.13 层投影。命中文档无一句正面说明 `specs` 装什么；`DOC-SYSTEM.md` §3 层表只有需求、设计、标准、地图、批次、RTM 六行，没有规格行。

库外 = B 类：改动面 = `docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`、`thincoder-core/prompts/knowledge/tool-manifest.md`；外部断言 = 零

- **已定决定**：三条上抛已裁。① 声明模型表余五行按 FR14 同批补齐定义句，一句一行，非推开下一批。② spawn 任务书前缀 `D:\teamcode\docs\...` 不修，真身 `D:\teamcode\thincoder\docs\...` 已在 §2 按真身落。③ README §2 层表补「规格」行、键目录各键定义句，归实施轮 eng-coder 落。 · 依据：FR14 验收「读者任取一个 docRoot 键，都能在两处读到它承载什么」+ 设计 D-2「提示词是产品代码，写作面归 eng-coder」 · 时间：2026-11-24 13:41

- **已定决定**：设计 fix 轮 #1 范围 = 先修 `docs/core/design/DOC-SYSTEM.md` §3 层表那个多插空行（新增「规格」行后插了空行，层表被劈成两张表，第二张无表头）；再补声明模型表余五行定义句，每行写「承载什么 + 与相邻层分工」，来源指 §3 层表对应行，不复制正文。不做：不删键、不动两个项目的 manifest 值、不动 `modules` / `manuals` / `.com` 的 `specs` 值、不碰键集本体。 · 依据：设计 D-1 单源（层内容住层表）+ 本行上一条裁决 · 时间：2026-11-24 13:42

- **已定决定**：本批机械验收面 = `doc_check mode:gate` 对四档（`docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`、`docs/README.md`、`thincoder-core/prompts/knowledge/tool-manifest.md`）首行 PASS；语义面由主 agent按 FR14 逐格比对。 · 依据：需求档 N4「doc_check 的通过只代表其实际判据通过，节号、引文和语义仍须人工复核」 · 时间：2026-11-24 13:42

- **已定决定**：`docRoot.modules` 键与现值 `"docs/core/design/modules"` 保留，本批不动；「合并进 design / 置 null / 删键」三选全部搁置到日后批次。 · 依据：用户原话「modules先留吧」 · 时间：2026-11-24 13:34

- **时间校正**（主 agent 自报）：本档 §1 前述行里的 `13:41`、`13:42` 两处时间戳不是取钟读数，是估算值，且晚于真钟，作废。本批可核真钟（尺 = 用户消息 ts（epoch ms）换算 Asia/Hong_Kong UTC+8）：`1795497462453` = 13:17:42「modules那个键…manuals…」· `1795497713641` = 13:21:53「ok，那保留specs…」· `1795497807171` = 13:23:27「standandards 拼错了」· `1795497881691` = 13:24:41「开工」· `1795498299757` = 13:31:40「modules先留吧…」。此后每笔时间戳以真钟为准。

- **知会**：`manuals` 在本仓是新建层、非修坏层；它对应 2026-11-19 那批缓办的 E 项「不扩 manifest schema 键（E，缓办）」，用户当月原话「E可以慢」。本批不扩；是否另开一批由用户裁。

- **已定决定**：`docRoot.manuals` 层的内容边界取 A 类 —— 最终用户使用手册：CLI 命令面、桌面版操作、VS Code 扩展用法、常见排障。读者是产品的使用者，不是维护这个仓的人。 · 依据：用户原话「A」+「我们设计的是通用功能」 · 时间：2026-11-24 13:36

- **已定决定**：`manuals` 键的通用口径（供另开批次设计，本批不落）：默认根 `docs/manuals`，写进 `DEFAULT_MANIFEST.docRoot` 使未声明该层的项目自动得到默认；值形与其余键同（非空字符串 / 非空字符串数组 = 完整多根声明 / `null` = 本层不存在）；`LAYER_AUTHORITY.manuals = false`；键序放最后；每个项目自行在 manifest 里落根，设计不预设某个仓。 · 依据：用户原话「我们设计的是通用功能，你把本项目的事情代入了」 · 时间：2026-11-24 13:36

- **已定决定**（修订设计席交付的一句）：`specs` 的用途句分两层写 —— 层口径（通用）= 工程规格层承载跨模块的硬约定：接口契约、协议、数据格式与取值约束，形态由各项目自己的规格档定义；本仓六节形态（① 模块目标 ② 功能点 ③ 边界 ④ 验收 ⑤ 依赖 ⑥ 解析模型）属项目实例引证，不作为层定义。 · 依据：用户原话「我们设计的是通用功能，你把本项目的事情代入了」 · 时间：2026-11-24 13:37

- **已定决定**：声明模型表与工具键目录两处的 `docRoot` 键描述，一律按通用口径写 —— 说该键承载什么、与相邻层如何分工；不得把任何单个项目的实例（具体仓名、版本号、某产品的规格清单节名、站点目录）当作层定义。 · 依据：用户原话「这些键的描述都要按照通用来写。」 · 时间：2026-11-24 13:37

- **已定决定**：设计 fix 轮 #1 范围定稿 = ① 修 `DOC-SYSTEM.md` §3 层表多插的空行（层表被劈成两张）；② 声明模型表六行（`requirements` / `specs` / `design` / `modules` / `batches` / `standards`）按通用口径补写或重写定义句，每行含「承载什么 + 与相邻层分工」，不复制 §3 层表正文；③ 本仓六节规格形态只作实例引证，与层定义分段。验收 = 层表恢复一张表；六行每行有可判的通用定义句；无一个项目实例当层定义。 · 依据：FR14 + 用户 13:37 原话 · 时间：2026-11-24 13:38

- **已定决定**：设计 fix 轮 #1 于 2026-11-24 13:38 以用户开批词「开工」开派；范围按 §1 定稿三条，不动清单不变（不删键、不动 manifest 值、不碰键集本体、不碰 modules/manuals/`.com` specs 值）。 · 依据：用户原话「开工」 · 时间：2026-11-24 13:38

- **已定决定**（主 agent 自纠）：`manuals` 的本意是给 `PROJECT-MANIFEST.json` 的 `docRoot` **键集加一个键**（六 → 七），由 `manifest` 工具与 `REVIEW_ROOT_KEYS` 消费；不是「写一本手册正文」的立项。层内容边界只写一句：`docRoot.manuals` 承载最终用户使用说明与常见排障；该句不派生任何正文书写任务。 · 依据：用户原话「我说的是给manifest加这个键，你是不是想到写manual去了？」 · 时间：2026-11-24 13:39
- **已定决定**（主 agent 自纠）：`docRoot.manuals` 的键口径定六项——① 键名 `manuals`；② 值形与其余键同：非空字符串 ∥ 非空字符串数组（完整多根声明）∥ `null`（本层不存在）；③ 默认值 `docs/manuals`，写进 `DEFAULT_MANIFEST.docRoot`；④ 层属性 `LAYER_AUTHORITY.manuals = false`（权威层 = standards ∪ requirements ∪ design）；⑤ 键序放最后，不挤权威层、不改既有键序；⑥ 每个项目自己在 manifest 里声明根，设计不预设任何仓。 · 依据：用户原话「A」+「这些键的描述都要按照通用来写」 · 时间：2026-11-24 13:39

- **已定决定**（批次边界改写，用户 A 并一批）：本批批次条目集由「specs 用途澄清」扩为「docRoot 键：说明通用化 + `manuals` 键扩」。键集只扩 `docRoot.manuals` **一个键**（六 → 七），不动 `specs`、`modules`、`batches` 三键的键与值。原先那条「不动键集本体」由本行取代：键集本体只准 `DEFAULT_MANIFEST.docRoot` 增 `manuals` 一项，`REVIEW_ROOT_KEYS`、`LAYER_AUTHORITY` 加 `manuals` 成员，其余代码字面不动。 · 依据：用户原话「A」（回答主 agent A/B 二选，A = 并一批、键集只扩 `manuals` 一键） · 时间：2026-11-24 13:40
- **已定决定**：`docRoot.manuals` 的设计轮次序——本批同一记录 sequential 发包：designer #2 交报告 → 主 agent 整句验收与打回 → 设计 fix 轮 #2（加 `manuals` 键的设计面六处）→ 设计评审 → 实施一轮（schema 三档 + 文档五处同轮）。 · 依据：模式「one record one concurrent spawn」+ 用户「A」并批 · 时间：2026-11-24 13:40

- **已定决定**：设计 fix 轮 #2 范围定稿（真钟 2026-11-24 13:44）：① 批档 §2 改口，删「键集本体零改」那句，改为「键集只扩 `docRoot.manuals` 一键，`DEFAULT_MANIFEST.docRoot` 加一项、`REVIEW_ROOT_KEYS` 与 `LAYER_AUTHORITY` 各加一个成员」；② §2 机读清单补 `docs/README.md`（落点 ⑤ 与验收表已提它，清单漏列会变悬空）；③ `docRoot.manuals` 的设计面六处：`DOC-SYSTEM.md` §2 表加 `docRoot.manuals` 行（通用定义 + 与邻层分工 + 值形 + 默认根 `docs/manuals` + 显式 null 与缺键的差别）、§3 层表加「手册」行（两格写齐，不承载里写邻层名）、§3.1 补一句 `manuals` 键序放 `docLayers` 末位、§4 目录树加 `manuals/`、`MANIFEST.md` §2.3 六键改七键（逐键值形 + 默认值）、§2 验收加两条（`manifest read` 的 docRoot 键集读七键；`docSearch` 对 `manuals` 根下档判 `manuals` 层）。 · 禁做：不写任何手册正文、不碰 `thincoder.com` 任何文件、不写一行 `.mjs`（代码三档由实施轮 eng-coder 拿设计 token 落）、不动 `specs` / `modules` / `batches` 三键的键与值。 · 依据：用户 13:40「A」并批 + §1 13:40 边界改写行 · 时间：2026-11-24 13:44
- **过程偏差（记 §6 开档面清单）**：设计席 #2 自报它用磁盘编辑工具打在批档路径上、改动了一个标题字样，随后改走 `batch` 段写。批档写通道按 D5 只准 `batch`，本次未改正文语义，但工具用错，记入开档面。

- **已定决定**：设计 fix 轮 #2 验收通过（真钟 2026-11-24 13:52）。核到的落点：`DOC-SYSTEM.md` §2 第 25 行 `docRoot.manuals` 行；§3 层表第 37 行「手册」行，内容格与不承载格写齐、不承载格写出需求层/设计层/标准层；§3.1 第 52 行缺键补默认句；第 54 行键序末位句；§4 目录树第 100 行 `manuals/`、第 118 行默认层根说明。`MANIFEST.md` §2.3 第 74–82 行七键逐条，§2.13 第 201 行「七个键」。**评审对象 = 上述两档 + 需求档 `docs/core/requirements/DOC-SYSTEM.md`（FR14）**。 · 依据：主 agent 逐行读档，非设计席报告 · 时间：2026-11-24 13:52
- **已定决定**：本批设计评审 fire 依据 = 用户开批词「开工」（2026-11-24 13:24）。评审轮 = 一轮设计评审，findings 由主 agent 裁决后派设计 fix 轮 #3。留档待裁的盘上旧句一条：`MANIFEST.md` §2.13 `docLayers` 行「`null` 或缺失的层不出行」，与 `DOC-SYSTEM.md` §3.1 缺键句相顶，交评审裁。 · 依据：用户原话「开工」 · 时间：2026-11-24 13:52

- **已定决定**：用户批准实施（原话「派」，真钟 2026-11-24 13:55）。实施面 = eng-coder 拿已发 token 落五档产品面：`thincoder-core/manifest-schema.mjs`、`thincoder-core/agent-tools/review-facts.mjs`、`thincoder-core/declaration.mjs`、`thincoder-core/prompts/knowledge/tool-manifest.md`、`docs/README.md`。设计档两档（`DOC-SYSTEM.md` 设计、`MANIFEST.md`）不入实施写面：被审字节与 token 绑定，改一字节下一次 spawn 即拒。 · 依据：用户原话「派」+ 设计评审 `评审通过` 与 slot `live` · 时间：2026-11-24 13:56
- **已定决定**：设计评审 7 条 findings 全部 Deferred，落点 = 实施交付后的设计修轮；是否开那一轮由用户裁，主 agent 不代。理由是硬的：被审字节受 token 绑定，任何设计档文字修正都会使 eng-coder 下一次 spawn 失败。 · 依据：评审报告 findings 1–7 + 主 agent逐条回核 · 时间：2026-11-24 13:56

- **已定决定**：主 agent撤回上一条巡查报告里的 T2。分批不是提示词张力，是主 agent把本批边界划得太窄：`specs` 用途澄清与 `manmanuals` 键扩是用户同一条指令里的同一次要求，两者都属 `docRoot` 键集的改动，**按指令应同批**。分批的判断错在 main agent，不在提示词。 · 依据：用户原话「T2，其实本身没张力，都是在改manifest的键，而且我是一次说的，不知道你为什么会把他定成两批」 · 时间：2026-11-24 14:03
- **已定决定**：主 agent撤回 T3。`one record one concurrent spawn` 条只约束「同一记录上不并发两席」，今日 designer#3 交报告时 #2 已 settle，#5 才派，顺序交接合规；本报告当时判为张力是多想。 · 依据：用户原话「T3，你是不是想多了？」 · 时间：2026-11-24 14:03
- **已定决定**：T1 获用户同意开「批次循环收拢」设计批：八处收为**一处权威节**，其余各段只留勾要与指回，不改任何一条现行规则的意思（纯搬家 + 交叉引用，D11 边界）。落点 = `thincoder-core/prompts/persona-engineering.md` 主节 + `discipline-engineering.md`、`knowledge/tool-batch.md`、`knowledge/project-records.md`、`persona-eng-designer.md`、`persona-eng-coder.md`、`tool-batch-eng-*.md` 的勾要收口。开批时机 = 本批收口后开新档。 · 依据：用户原话「T1，同意」 · 时间：2026-11-24 14:03

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 目的与代价链

**解决谁的问题**

- 读这一行的人 = 设计席与实施席（要照它落文本）。
- 也是按 `docRoot` 判层与判写面的消费者：`thincoder-core/declaration.mjs` 的 `docLayers`、`thincoder-core/agent-tools/review-facts.mjs` 的 `REVIEW_ROOT_KEYS`、建声明层的检索工具。
- 他们今天读到的是状态句「未声明（`null`）· 本仓没有独立的工程规格层」，读不出这个键装什么、与 `standards` 怎么分工。

**不做会怎样**

- `specs` 是键集里的正式一键：`DEFAULT_MANIFEST` 给它默认目录 `docs/requirements/specs`，`REVIEW_ROOT_KEYS` 含它。
- 声明它的项目因此得到 `[specs]` 层标识、评审范围与写面。
- 没有一句用途说明，键保留着、用途空着：下一个声明者只能从目录名猜它装什么，`specs` 与 `requirements`、`standards` 的边界被各自理解成三样。

**为什么不选更便宜的做法**

1. 删掉 `specs` 键：一笔删除、零设计，用户 2026-11-24 13:24 已裁「ok，那保留specs」，本批不删。
2. 只在工具键目录写一句（一行产品文本）：FR14 的验收点两处——声明模型表与键目录——只落一处判不通过。
3. 只在 §2 行内写说明、不补层表：层内容的单源是 §3 层表（逐字引文见「勘察证据」第 7 条）。层表无行，行内一句只救一个键，救不了层表作为层内容的单源。

**第 2 条目：`docRoot.manuals` 键扩（`docRoot` 键集六 → 七）**

**解决谁的问题**

- 文档作者与文档体系的消费者：一个产品里「最终用户怎么用」这一类内容，今天在 `docRoot` 键集里没有一层归它，只能混写进 `requirements` 或 `design`，而那两层写的是系统要什么与怎么实现。
- 键集的消费者有三处，键名和键序都从 `DEFAULT_MANIFEST.docRoot` 派生：`manifest` 工具的 `read` 报键集、`agent-tools/review-facts.mjs` 的 `REVIEW_ROOT_KEYS` 定评审根、`declaration.mjs` 的 `LAYER_AUTHORITY` 定层权威。三处不同步，声明了 `manuals` 的项目会在评审根、层权威、缺键补默认上读到三样结果。

**不做会怎样**

- `manuals` 层留在 2026-11-19 那批缓办的 E 项上（「不扩 manifest schema 键」），用户 2026-11-24 13:40 回「A」已把它并进本批。再推一批，等于用同一个仓再做一次同一件事。
- 没有默认根与层权威成员，声明 `manuals` 的项目拿到的是「路径能读、层不权威、评审不扫」的三样状态，谁都不算错，也就不可能判对。

**为什么不选更便宜的做法**

1. 只写文档、不扩键：用户 2026-11-24 13:39 原话要的是给 `PROJECT-MANIFEST.json` 的 `docRoot` 加键（「我说的是给manifest加这个键」），只写文档会把键扩做成悬空条目。台账 #1 的证据逐字记着这一条。
2. 三处代码各持字面：`review-facts.mjs` 的键集注释自己写着「键集只在本处改」，各持字面正是那份注释要防的坏事。
3. 键扩推给下一个批次：用户 13:40 已裁「并一批」，推后不是更便宜，是改掉已裁的边界。

### 本批条目（覆盖）

| 条目 | 出处 | 本批落点 |
|---|---|---|
| FR14：文档层键集的每一个键，用途须在声明模型表与工具键目录两处各有一句可判说明 | `docs/core/requirements/DOC-SYSTEM.md` §2 FR14 | 设计档落点 = `docs/core/design/DOC-SYSTEM.md` §2 声明模型表七行与 §3 层表「规格」「手册」两行；`docs/core/design/MANIFEST.md` §2.3 逐键一句。实施档落点 = `thincoder-core/prompts/knowledge/tool-manifest.md` 键目录 `docRoot` 七键各一句，`docs/README.md` §2 层表补「规格」「手册」两行（落点 ④ 与 ⑤，eng-coder 落） |
| 键扩：`docRoot.manuals`（`docRoot` 键集六 → 七，最终用户手册层） | §1 2026-11-24 13:40 边界改写行 · 台账 #1 证据逐字「2026-11-24 13:40 用户「A」并一批：本批条目集 = specs 六行通用定义 + docRoot.manuals 键扩（只扩此一键，不碰 specs/modules/batches 的键与值）」 | 设计落点 = ⑥ `DOC-SYSTEM.md` §2 `docRoot.manuals` 行、⑦ §3 层表「手册」行 / §3.1 键序句 / §4 目录树、⑧ `MANIFEST.md` §2.3 七键逐条 / §2.13 七键；代码与提示词落点 = ⑨（eng-coder 拿设计 token 落） |

### 设计落点（按落点编号）

**① 声明模型表七行**（fix 轮 #1 落五行与 `specs` 行，fix 轮 #2 加 `manuals` 行；`docs/core/design/DOC-SYSTEM.md` §2）

- 七行 = `requirements` / `specs` / `design` / `modules` / `batches` / `standards` / `manuals`，一句一行，每句写该键承载什么、与相邻层怎么分工。
- 写的是层口径：该键承载哪些内容，哪些内容归相邻层。这一句不含某一个项目的具体仓名、版本号、规格清单节名或站点目录。
- 当前根列仍写真实状态（`specs` 行 `null`，本仓未声明）；状态与用途分列写，不混写（D-4）。
- 表头改为「消费含义（承载什么 · 与相邻层分工）」，让这一列的判据写在抬头，读者不用回查设计。
- 依据：用户 2026-11-24 13:37 原话「这些键的描述都要按照通用来写。」+ §1 裁决「余五行同批补齐定义句，一句一行」。项目实例的写法见 ①b。

**①b 层定义与项目实例分段**

- 层定义以 §3 层表「规格」行为准，按层口径写：跨模块的硬约定——接口契约、协议、数据格式与取值约束。形态归各项目自己的规格档定义。
- 本仓的六节规格形态只作项目实例引证，住在层表之后单独一段，句首标注「不作层定义」。它不进层表的「内容」格。
- 依据：用户 2026-11-24 13:37 原话 —— 本仓六节形态属项目实例引证，不作为层定义。

**② §3 层表「规格」行**（fix 轮 #1 已落，`docs/core/design/DOC-SYSTEM.md` §3）

- 内容 = 跨模块的硬约定：接口契约、协议、数据格式与取值约束；每个模块一份规格，形态由各项目自己的规格档定义。不承载 = 板块级需求条目与发布要求（归需求层）；跨主题共用的规则与门槛（归标准层）。
- 补此行的理由：层表原先六行（需求 / 设计 / 标准 / 地图 / 批次 / RTM）。声明 `specs` 的项目按 §3.1「层内容按 §3 的层表读」，原先读不到该层的「内容 / 不承载」两格。
- fix 轮 #1 修：新增「规格」行之后多插了一个空行，层表被劈成两张、第二张无表头。空行已删，层表恢复为一张整表；fix 轮 #2 又加「手册」行，现八行：需求 / 规格 / 设计 / 标准 / 手册 / 地图 / 批次 / RTM。判据 = 落到盘上重读 §3，八行在一条表里到底。

**③ `MANIFEST.md` §2.3 六键裸列改逐键一句**（已落，fix 轮 #2 改为七键）

- 七键各带默认目录：`specs` 一句默认 `docs/requirements/specs`（嵌在 requirements 根内），`manuals` 一句默认 `docs/manuals`。
- `specs` 那一句指回 `DOC-SYSTEM.md` §3 层表「规格」行读层内容，本档不复制该行正文。
- 理由 = D-1 单源：层「承载什么」的正文住声明模型表与层表；`MANIFEST.md` §2.3 答 schema 与默认值。

**④ 键目录 = 设计→实施的交接**

- 键目录是提示词产品文本（`thincoder-core/prompts/` 面）。按写作面归实施轮 eng-coder，不属设计席之笔：D1 写者表把提示词与实现码一起封在实施席，设计席直落等于绕过产品写门。
- 设计给出它必须写的那一句，与声明模型表同义，逐字如下，供实施轮照落：

```text
`docRoot.specs` — the engineering-specification layer root: cross-module hard conventions (interface contracts, protocols, data formats, value constraints), one specification per module; each project's own specification documents define the form. The standards layer holds cross-topic rules and thresholds and a specification cites a standard instead of restating it; the requirements layer holds board-level goals and acceptance conditions and a specification lands them at one module's values and place.
```

- 键目录其余各键的键定义句与设计表同义（该档现有键目录覆盖 version / phase / codePaths / index 各键；`docRoot` 六键的定义句同形补上，第七键 `manuals` 的键定义句逐字见 ⑨）。
- 语体按该档现有英文键目录，不改成中文。

**⑤ `docs/README.md` §2 层表补「规格」「手册」两行（实施轮 eng-coder 落）**

- 该表现有七行：需求 / 设计 / 标准 / 发布 / 测试环境 / 批次 / 集成追溯。补「规格」「手册」两行，各写「位置 · 回答的问题」，与 `docs/core/design/DOC-SYSTEM.md` §3 层表同义，不另写一套层内容。
- 依据：§1 2026-11-24 13:41 裁决 ③「README §2 层表补『规格』行、键目录各键定义句，归实施轮 eng-coder 落」。
- 写面归 eng-coder：README 是文档地图、产品文本面（D1 写者表），设计席不落。

**⑥ `DOC-SYSTEM.md` §2 声明模型表 `docRoot.manuals` 行**（fix 轮 #2 已落）

- 七行 = `requirements` / `specs` / `design` / `modules` / `batches` / `standards` / `manuals`；`manuals` 放末位，与 `DEFAULT_MANIFEST.docRoot` 的键序一致。
- 这一行写四件：承载什么（最终用户的操作说明与常见排障，读者是产品的使用者）、与 `requirements` / `design` 的分工（那两层写给维护者，写系统要什么与怎么实现）、值形与默认根（`docs/manuals`，指回 `MANIFEST.md` §2.3）、显式 `null` 与缺键的差别（`null` = 本仓没有这层；缺键 = 按默认根补出）。
- 当前根列写 `docs/manuals`，并注明「本仓 manifest 未写该键，按 `DEFAULT_MANIFEST` 缺键补默认」：状态列与用途列各写一件事，不拿状态句代替用途句（D-4）。
- 依据：FR14 逐字「只写本仓是否声明该层的状态句不满足。」+ §1 2026-11-24 13:44 裁决 ③。

**⑦ `DOC-SYSTEM.md` §3 层表「手册」行、§3.1 键序句、§4 目录树**（三处已落）

- 层表内容格 = 最终用户的操作说明与常见排障：命令面怎么用、界面怎么操作、卡住时怎么自查。不承载格写邻层名：需求与设计正文归需求层与设计层，跨主题的规则与门槛归标准层。
- 落位 = §3 标准行之后、地图行之前。层表是层内容的单源，逐字见 §3.1「层内容按 §3 的层表读」；层表缺行，声明该层的项目就读不到它的「内容」与「不承载」两格。
- §3.1 补键序句：层键序取 `DEFAULT_MANIFEST.docRoot` 的键序，`manuals` 放末位（`standards` 之后），`docLayers` 按这个键序出行。
- §4 目录树 docs/ 下加 `manuals/`，树后一句写明它是 `docRoot.manuals` 的默认层根：层根在不在盘不判层，目录里没有文档时是空层。这一句防「树里有 `manuals/` = 本仓已有手册正文」的误读。

**⑧ `MANIFEST.md` §2.3 六键改七键、§2.13 六键改七键**（已落）

- §2.3 的 `docRoot` 头句改「七个键」，逐键条加 `manuals — 默认 docs/manuals`，指回层表「手册」行读层内容，不复制正文。
- §2.13「`docRoot` 的六个键既解析为目录，也解析为层」改七个键。两处是同一规则的副本，改一处漏一处。
- §2.7 的判据「字符串表示一个根；数组表示完整多根声明；null 表示本层不存在。」不动：本批加键，不改值形。

**⑨ 代码面与提示词面（实施轮 eng-coder 拿设计 token 落；设计席不写一行 `.mjs`）**

| 落点 | 逐字改成 |
|---|---|
| `thincoder-core/manifest-schema.mjs` 的 `DEFAULT_MANIFEST.docRoot` | 末位加 `manuals: "docs/manuals",` |
| `thincoder-core/agent-tools/review-facts.mjs` 的 `REVIEW_ROOT_KEYS` | 数组末位加 `"manuals"` |
| `thincoder-core/declaration.mjs` 的 `LAYER_AUTHORITY` | 加成员 `manuals: false` |

- `MANIFEST_SCHEMA` 不另改字面：`nestedKeys.docRoot` 取 `Object.keys(DEFAULT_MANIFEST.docRoot)`，键集随默认值走。三档路径都读自本仓 `thincoder-core/`。
- `REVIEW_ROOT_KEYS` 的注释逐字「键集只在本处改」；其前半句「**六层**……末位 `standards`」随键扩改为「**七层**……末位 `manuals`」。同一注释说写面、评审候选扫描与 `doc-graph.mjs` 三处共用这一份，实施轮不在别处各持字面。
- `docLayers` 的出行序取 `Object.keys(decl.docRoot)`，即默认值对象的键序；`manuals` 加在末位，既有六层的相对序不变。
- 提示词键目录（产品文本，eng-coder 落）：标题行逐字现为「the 15 writable nodes (3 whole keys + docRoot's 6 sub-keys + index's 6 sub-keys)」，扩键后 = 3 + 7 + 6 = 16，标题写 16、`docRoot` 写 7 sub-keys。`docRoot.manuals` 的键定义句逐字如下，供照落：

```text
`docRoot.manuals` — the manual layer root for the product's end users: a string | a multi-root array | `null` = this layer is absent; default `docs/manuals`, so a manifest that never writes the key gets that root, while an explicit `null` says the project has no such layer. It holds the product's user-facing operating instructions and common troubleshooting: how the commands are used, how the interface is operated, and what to check when something is stuck. Requirements, design and standards text stay in their own layers. Change it when a manual root moves; wrong => the layer reads as `manuals` while reviews and the document check look at the wrong directory.
```

### 验收对照

| 条目 | 读者读到什么算对 | 判法 |
|---|---|---|
| FR14 设计档一处 | 打开 `DOC-SYSTEM.md` §2 声明模型表，七行每行读到该键承载什么、与相邻层怎么分工；只读到键名复述（「设计文档检索面」一类）不算 | 语义判：读者逐行按 FR14 验收句比对 |
| FR14 层定义通用口径 | §3 层表「规格」行与「手册」行、§2 `specs` 行与 `manuals` 行，都不拿某个项目的实例当层定义；六节形态只住在标注「不作层定义」的实例段 | 语义判：与 `docs/core/requirements/DOC-SYSTEM.md` §2 FR14 逐格比对 |
| 键目录一处 | 键目录 `docRoot` 七键各有一句键定义句，`specs` 一句与 `manuals` 一句均与设计表同义 | 实施轮落成前这一处不通过 |
| `docRoot` 键集读七键 | `manifest read` 的 `docRoot` 键集读七键：`requirements` · `specs` · `design` · `modules` · `batches` · `standards` · `manuals`（`nestedKeys.docRoot`、`REVIEW_ROOT_KEYS`、`LAYER_AUTHORITY` 同集） | 落 `DEFAULT_MANIFEST.docRoot` 的 `manuals` 后读 `manifest read` 的键集：六键 → 七键 |
| 手册层判层 | 在 `docs/manuals/` 下放一份探针 `.md`，`read` 到正文前的层标识行 | 层标识逐字读 `[manuals]`，不读 `unlayered`、不读 `design` 或 `standards`；核完删探针 |
| README 层表 | `docs/README.md` §2 层表有「规格」与「手册」两行，与 `DOC-SYSTEM.md` §3 层表同义 | 实施轮落成前这一处不通过 |
| 层表可读 | 声明 `specs` / `manuals` 的项目按 §3 层表读到「规格」「手册」两行的两格，且层表是一张整表 | 人工按层表逐格比对 |
| 机械面 | 本批机械验收面 = `doc_check mode:gate` 对四档首行 PASS：`docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`、`docs/README.md`、`thincoder-core/prompts/knowledge/tool-manifest.md` | 依据 §1 2026-11-24 13:42 裁决 |

**判法边界**：`doc_check` 判不了语义，`docs/core/requirements/DOC-SYSTEM.md` §3 N4 已记「`doc_check` 的通过只代表其实际判据通过，节号、引文和语义仍须人工复核」。故本条目的判者是读者，不是机检。

### 改前红侧（七处，改前都判不通过）

1. `DOC-SYSTEM.md` §3 层表六行，无规格行。
2. `DOC-SYSTEM.md` §2 `specs` 行只有状态句「未声明（`null`）· 本仓没有独立的工程规格层」。
3. `MANIFEST.md` §2.3 六名裸列，无逐键默认目录。
4. `tool-manifest.md` 键目录 `docRoot` 一族是并句「each doc-layer root (a string | a multi-root array | `null` = absent)」，读不出 `specs` 装什么。
5. `PROJECT-MANIFEST.json` 的 `docRoot` 读六键，没有 `manuals`；`DEFAULT_MANIFEST.docRoot`、`LAYER_AUTHORITY`、`REVIEW_ROOT_KEYS` 也各只六项（三档的本轮实读）。
6. `MANIFEST.md` §2.3 的 `docRoot` 头句是「六个键」，§2.13 也是「六个键」──同一条规则两处副本，改一处漏一处。
7. 提示词键目录标题是「the 15 writable nodes (3 whole keys + docRoot's 6 sub-keys + index's 6 sub-keys)」，`docRoot` 没有 `manuals` 一条；扩键后 3 + 7 + 6 = 16。

### 集成增量（对 `test/RTM.md`）

- **改写**：无。
- **删除**：无。
- **新增**：无。

理由：本批改设计档说明句、层表一行与提示词键目录，无业务可观察结果改变，`test/rtm/` 无一条故事的服务需求是这个键的用途。

### 关键决策与被否备选

| # | 决策 | 理由 |
|---|---|---|
| D-1 | 层「承载什么」的正文单源 = 声明模型表 + §3 层表；`MANIFEST.md` §2.3 写默认值与指回 | 三档各写一份正文，改一处要同步三处；METHODOLOGY F7-1 逐字「任何规则不得通过多份副本获得不同含义」 |
| D-2 | 键目录由实施轮落，不由设计席落 | D1 写者表：提示词是产品代码，封在 eng-coder 的产品写门后 |
| D-3 | 补层表「规格」行，不在 §2 行内兼写层内容 | §3.1 逐字「层内容按 §3 的层表读」；层表无行则层内容无处读 |
| D-4 | 当前根列保留 `null`（本仓未声明），用途句写进消费含义列 | FR14 不接受状态句代替用途句，而状态本身仍是真话：两列各写一件事 |
| D-5 | 层定义按通用口径写：说该键承载什么、与相邻层怎么分工；项目形态只作实例引证，不进层定义 | 用户 2026-11-24 13:37 原话「这些键的描述都要按照通用来写。」层定义若写某个项目的规格形态，换一个项目就读成错的层定义；实例引证留在层表之后单独一段，读者仍看得到例子，又不会误当规则 |

**被否备选（持久理由留档，防下一轮重提）**

- 只在键目录写一句：FR14 点两处，落一处判不通过。
- 把 `specs` 从键集删掉：用户 13:24 已裁保留。
- 在 `MANIFEST.md` §2.3 复制层表正文：第三份副本，改一处漏两处。

### 上抛项（§1 2026-11-24 13:41 已裁，三条全落）

**已裁：余五行同批补齐**（§1 裁决 ①「余五行按 FR14 同批补齐定义句，一句一行」）。FR14 的验收覆盖 `docRoot` 的每个键，§1 的原始改动面只点 `specs` 一行。声明模型表余五行在本轮逐字实读时是键名复述：

- `docRoot.requirements` 行「需求与发布要求的检索面」
- `docRoot.design` 行「设计文档检索面」
- `docRoot.modules` 行「模块级设计面」
- `docRoot.batches` 行「批次过程记录面」
- `docRoot.standards` 行「跨主题标准面」

按 FR14 的判据（删去那句后该处不能再被读作「知道这个键装什么」），这五行本就读不出键装什么：那句只是键名的复述。

fix 轮 #1 已按该裁决把 `requirements` / `design` / `modules` / `batches` / `standards` 五行与 `specs` 行一并重写为通用口径，六行一句一行，落点见 ①。改动面随裁决扩到六行。

**已裁：spawn 任务书路径前缀不修**（§1 裁决 ②）。任务书把档清单前缀写作 `D:\teamcode\docs\core\design\...`，盘上不存在（`PROJECT-MANIFEST.json` 在 `D:\teamcode\thincoder`）；真身是 `D:\teamcode\thincoder\docs\core\design\...`，本席按真身落笔。

**已裁：`README` §2 层表与键目录各键定义句归实施轮 eng-coder**（§1 裁决 ③）。该表现有七行（需求 / 设计 / 标准 / 发布 / 测试环境 / 批次 / 集成追溯），「规格」「手册」两行都还没有；键目录 `docRoot` 七键仍是并句。两处落点 = 本档 ⑤ 与 ④。依据：`docs/README.md` 是文档地图、产品文本面（D1 写者表）。

### 勘察证据（本席本轮实读）

1. `PROJECT-MANIFEST.json`（`manifest read`，target = `D:\teamcode\thincoder`）：`"specs":null`，`"standards":"docs/core/standards"`。
2. `thincoder-core/manifest-schema.mjs` 的 `DEFAULT_MANIFEST.docRoot` 逐字「specs: "docs/requirements/specs",」与「standards: null,」。
3. `thincoder-core/declaration.mjs` 的 `LAYER_AUTHORITY` 逐字「specs: false」：`specs` 非权威层。
4. `thincoder-core/agent-tools/review-facts.mjs` 逐字「export const REVIEW_ROOT_KEYS = ["requirements", "specs", "design", "modules", "batches", "standards"]」：`specs` 在评审根键集内，声明它就有消费者。
5. `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-MANIFEST.md` 六节标题逐字：`## ① 模块目标` · `## ② 功能点` · `## ③ 边界` · `## ④ 验收` · `## ⑤ 依赖` · `## ⑥ 解析模型`。一份工程规格写什么，本设计取这六格。
6. `docs/core/design/AGENT-LOOP-SUBAGENT.md` 逐字「> 需求 = `docs/core/requirements/AGENT-LOOP.md`；工程规格 = `ENGINEERING-MODE-V2-SPEC-DELEGATION.md`。」：工程规格在本仓是与需求档并列的文档类。
7. `docs/core/design/DOC-SYSTEM.md` §3.1 逐字「文档与层的关系是：层键逐字取 `docRoot` 的键名，层内容按 §3 的层表读。」
8. `docs/core/standards/CODE-TIER.md` 逐字「本档规定代码文件和函数何时需要拆分。规则正文只在这里维护，其他文档和提示词引用本档。」；`docs/core/standards/METHODOLOGY.md` 逐字「任何规则不得通过多份副本获得不同含义。」标准正文单源、引用不复制，是 D-1 与「引用标准不复制标准正文」的依据。两档是本批的标准层共读面（`docRoot.standards` 已声明）。
9. `docs/core/design/MANIFEST.md` §2.7 逐字「字符串表示一个根；数组表示完整多根声明；null 表示本层不存在。」；§2.9 消费面表六面无一面单列「规格」，故本批不新增消费面。
10. `thincoder-core/prompts/knowledge/tool-manifest.md` 键目录标题逐字「Key catalog — the 15 writable nodes (3 whole keys + docRoot's 6 sub-keys + index's 6 sub-keys): what each is; when to change it; wrong ⇒ consequence.」：键目录是键定义句的既存单源面。

**库内公共源**

- `index.publicRepos` = `../.thincoder` · `../thincoder.com`。
- 对两处 `*.md` 搜「docRoot.specs / 工程规格 / specs layer」= 零命中实质规范。`.com` 的 manifest 声明 `"specs": "docs/requirements/specs"`，与两项目的值不冲突（本批不动 manifest 值）。

### 受影响文件与档位结论

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| docs/core/design/DOC-SYSTEM.md | — |
| docs/core/design/MANIFEST.md | — |
| docs/README.md | — |
| thincoder-core/prompts/knowledge/tool-manifest.md | — |
| thincoder-core/manifest-schema.mjs | 不拆：179 行 ≤ 500（尺 = `countContentLines`） |
| thincoder-core/agent-tools/review-facts.mjs | 不拆：143 行 ≤ 500（同上尺） |
| thincoder-core/declaration.mjs | 不拆：475 行 ≤ 500（同上尺） |
```

**档位结论**

- 本批改动面含三档源档，实施轮改它们：`thincoder-core/manifest-schema.mjs` 179、`thincoder-core/agent-tools/review-facts.mjs` 143、`thincoder-core/declaration.mjs` 475。尺 = `countContentLines`，target = `D:\teamcode\thincoder`，分项 = 逐档量，三档皆 ≤ 500。
- 判据取 `docs/core/standards/CODE-TIER.md` §2.1：`≤ 500` 不进入拆分讨论；收口线 `800` 归收口门，设计席不在实施时点判。
- 本批不改测试文件。设计档、文档地图与提示词键目录不属该档判定对象：逐字取 `docs/core/standards/CODE-TIER.md` §1「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」

### 与 §1 改动面的出入

§1 定的设计落点：`DOC-SYSTEM.md` §2 声明模型表七行按通用口径重写、§3 层表补「规格」「手册」两行并保持一整表；`MANIFEST.md` §2.3 七键逐键一句（设计轮已落）。实施轮另两处：`tool-manifest.md` 键目录 `docRoot` 七键各一句、`docs/README.md` §2 层表补「规格」「手册」两行（§1 2026-11-24 13:41 裁决 ③）。再加一处：代码三档（`manifest-schema.mjs` / `review-facts.mjs` / `declaration.mjs`）归实施轮落，见落点 ⑨。

| §1 落点 | 本批处置 | 理由 |
|---|---|---|
| `DOC-SYSTEM.md` §2 声明模型表 | 设计席落：七行重写为通用口径，含承载内容与相邻层分工；fix 轮 #2 加 `docRoot.manuals` 行（落点 ①、①b、⑥） | 设计档归设计席（D1 写者表） |
| `DOC-SYSTEM.md` §3 层表 | 设计席落：补「规格」行与「手册」行，删掉误插的空行，层表恢复一整表；层定义与实例引证分段（落点 ②、⑦、①b） | 同上 |
| `MANIFEST.md` §2.3 | 设计轮已落：七键逐键一句，`specs` 与 `manuals` 各一句指回层表，不复制正文（落点 ③、⑧） | D-1 单源 |
| `tool-manifest.md` 键目录 | 实施轮 eng-coder 落，句见落点 ④ 与 ⑨ | 提示词是产品代码，写作面归 eng-coder；设计席直落绕过产品写门 |
| `docs/README.md` §2 层表 | 实施轮 eng-coder 落，落点 ⑤ | 文档地图是产品文本面（D1 写者表） |
| `thincoder-core` 三档源档 | 实施轮 eng-coder 落，落点 ⑨；档位结论逐档给出 | 代码面不归设计席之笔 |

**键集边界（本批据此落，备查）**

- 键集只扩 `docRoot.manuals` 一键：`DEFAULT_MANIFEST.docRoot` 末位加 `manuals: "docs/manuals"`，`REVIEW_ROOT_KEYS` 与 `LAYER_AUTHORITY` 各加一个成员，其余代码字面不动。`MANIFEST_SCHEMA` 的子键判据取 `Object.keys(DEFAULT_MANIFEST.docRoot)`，随键集走，不另写字面。
- 两个项目的 manifest 值零改：本仓 `docRoot` 没有 `manuals` 键，读出的根是默认值 `docs/manuals`；`../thincoder.com` 的 `docRoot` 键集不动。
- `specs` · `modules` · `batches` 三键的键与值不动；`modules` 键「合并进 design / 置 null / 删键」三选仍搁在日后批次（用户 2026-11-24 13:31「modules先留吧」）。

### fix 轮 #1 记录（2026-11-24，设计席）

落点是 `docs/core/design/DOC-SYSTEM.md` 一档。三条如下。

1. **§3 层表插空行**（层表被劈成两张，第二张无表头）。处置：空行已删，层表恢复一整表七行：需求 / 规格 / 设计 / 标准 / 地图 / 批次 / RTM。判据 = 落盘重读 §3，七行在一条表内到底。
2. **声明模型表余五行补定义句**（§1 2026-11-24 13:41 裁决 ①）。处置：`requirements` / `specs` / `design` / `modules` / `batches` / `standards` 六行一句一行重写为通用口径，含「承载什么 + 与相邻层分工」。表头改为「消费含义（承载什么 · 与相邻层分工）」。
3. **层定义与项目实例分段**（§1 2026-11-24 13:37 裁决）。处置：§3 层表「规格」行的内容格改层口径；本仓六节形态移入层表之后单独一段，句首标注「不作层定义」。

**新语义**：无。本轮的裁决都先由 §1 落定，设计席未擅扩。**出本席写面之外的**：键目录与 `docs/README.md` §2 层表（eng-coder 落）、manifest 值、键集本体与 `modules` / `manuals` 的 `specs` 值，均未动。

### fix 轮 #2 记录（2026-11-24，设计席）

范围按 §1 2026-11-24 13:44 裁决书三条。落点一档 `docs/core/design/DOC-SYSTEM.md`、一档 `docs/core/design/MANIFEST.md`、本档。

1. **§2 声明模型表加 `docRoot.manuals` 行**，落位 `standards` 行之后。这一行写四件：承载什么（最终用户的操作说明与常见排障）、与 `requirements` / `design` 的分工（那两层写给维护者）、值形与默认根 `docs/manuals`（指回 `MANIFEST.md` §2.3）、显式 `null` 与缺键的差别（`null` = 本仓没有这层；缺键 = 按默认根补出）。
2. **§3 层表加「手册」行**，落位标准行之后、地图行之前。内容格与不承载格都写齐，不承载格写邻层名。层表是层内容单源（§3.1「层内容按 §3 的层表读」），缺行就读不到该层两格。
3. **§3.1 键序句**：层键序取 `DEFAULT_MANIFEST.docRoot` 的键序，`manuals` 放末位，`docLayers` 按这个键序出行。
4. **§4 目录树 docs/ 下加 `manuals/` 目录行**，树后一句写明它是 `docRoot.manuals` 的默认层根、层根在不在盘不判层、目录里没有文档时是空层。
5. **`MANIFEST.md` §2.3 与 §2.13 六键改七键**：§2.3 头句「七个键」，逐键条加 `manuals — 默认 docs/manuals`；§2.13「七个键」。两处是同一规则的副本，同轮改。
6. **本档验收对照加两条**：`manifest read` 的 `docRoot` 键集读七键、手册层判层读 `[manuals]`。表内三处计数同轮对齐：设计档一处「六行」→「七行」、键目录「六键」→「七键」、档位结论「三档」→「四档」。机读清单补 `docs/README.md` 一行，另列实施轮改的三档源档与逐档档位结论。

**键集边界重写**（§1 13:40 边界改写行）：原先「键集本体零改」一句已删，改为「键集只扩 `docRoot.manuals` 一键，`DEFAULT_MANIFEST.docRoot` 加一项，`REVIEW_ROOT_KEYS` 与 `LAYER_AUTHORITY` 各加一个成员」。
**§1 禁做项未犯**：没写任何手册正文；没碰 `../thincoder.com` 任何文件；没写一行 `.mjs`（代码三档交实施轮 eng-coder 拿设计 token 落）；`specs` / `modules` / `batches` 三键的键与值未动。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | `docs/core/design/DOC-SYSTEM.md` §2 `docRoot.manmanuals` row "缺键则按默认根补出" vs `docs/core/design/MANIFEST.md` §2.13 `docLayers(decl)` row "`null` 或缺失的层不出行"; `manifest.mjs` `readManifest` "`missingKeys: first.missingKeys`" |
    | 2 | 🟡 | New | `docs/core/design/MANIFEST.md` §2.3 `manuals` bullet "最终用户手册层根：产品的使用者操作说明与常见排障，读者是使用者而不是维护者"; contrast §2.3 `specs` bullet "层内容按 `docs/core/design/DOC-SYSTEM.md` §3 层表的「规格」行读"; D-1 "`MANIFEST.md` §2.3 写默认值与指回" |
    | 3 | 🟡 | New | ⑨ "末位加 `manuals: "docs/manuals",`"; `manifest-schema.mjs` `DEFAULT_MANIFEST.docRoot` standards comment "给一条默认目录，「未声明」与「声明了但层里没档」会读出同一路径、塌成一态"; `review-facts.mjs` `resolveReviewRootsFor` "for (const key of REVIEW_ROOT_KEYS) out.push(...docRootPaths(root?.[key], dir))" |
    | 4 | 🟡 | New | 验收对照 rows "手册层判层"(probe only) / "机械面"; `isValidDocRootValue` "(非空字符串 / 非空字符串数组 / null" is the value judge for `docRoot.*` |
    | 5 | 🟡 | New | 集成增量 "**新增**：无。" + reason "无业务可观察`test/rtm/` 无一条故事的服务需求是这个键的用途" — no row named; re-survey found `batch-ledger.md` 24-1, `loop.md` 62-1, `tooling.md` 61-1 as the only `docRoot`-touching rows |
    | 6 | 🟡 | New | ⑨ "其前半句「**六层**……末位 `standartds`」随键扩改为「**七层**……末位 `manuals`」" vs `review-facts.mjs` docstring "末位 `standards` = 标准层（目录目录语义，见同档 §2.12）" |
    | 7 | 🔵 | New | ⑤ "各写「位置 · 回答的问题」" vs `DOC-SYSTEM.md` §2 `docRoot.specs` 当前根 "`null`（本仓未声明）" |
    VERDICT: pass
    计数：🔴 0 · 🟡 6 · 🔵 1 · 未标 0

## §4 用户批准（主 agent）

- **批准记录**：用户 2026-11-24 13:55（真钟 13:56 落档）批准实施，原话「派」。被批准对象 = 设计评审 `VERDICT: pass` 的 reviewed bytes：`docs/core/design/DOC-SYSTEM.md`（§2 七行声明模型表含 `docRoot.manuals` 行、§3 层表八行含「规格」「手册」两行、§3.1 缺键补默认句与键序末位句、§4 目录树 `manuals/`）、`docs/core/design/MANIFEST.md`（§2.3 七键逐条、§2.13 层投影七键）、需求档 `docs/core/requirements/DOC-SYSTEM.md` 的 FR14。
- **设计 slot**：designId = `9e503238-af3d-4460-9825-6e92ec1c2e62`，status = live，expires 2026-12-01。
- **实施口径**：eng-coder 本轮落五档产品面；设计档两档不入实施写面（被审字节与 token 绑定）；两个项目的 manifest 值零改；`thincoder.com` 任何档不碰；手册正文不写。
- **勾选窗**：设计评审通过后本档扫行归属本才落 §4，非用户口头“可以”代笔。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 实施交付（2026-11-24，eng-coder，设计 token 已发）

本批 §2 设计的两件事全部落盘：① `docRoot` 键集六 → 七（`manuals`，默认根 `docs/manuals`）；② 七个键在声明模型表 / 层表 / 工具键目录 / README 层表四处的用途句。

依据（逐字实读）：

- 依据 `docs/batches/2026-11-24-docroot-specs-purpose.md` §2 落点 ⑨ 表「`thincoder-core/manifest-schema.mjs` 的 `DEFAULT_MANIFEST.docRoot` 末位加 `manuals: "docs/manuals",`」
- 依据同档 §4「用户 2026-11-24 13:55（真钟 13:56 落档）批准实施，原话「派」」

#### 逐档改动（五档，全在 §2 机读清单内；无清单外文件）

| # | 档 | 改动 | 设计落点 |
|---|---|---|---|
| 1 | `thincoder-core/manifest-schema.mjs` | `DEFAULT_MANIFEST.docRoot` 末位加 `manuals: "docs/manuals",` | ⑨ 表第 1 行 |
| 2 | `thincoder-core/agent-tools/review-facts.mjs` | `REVIEW_ROOT_KEYS` 末位加 `"manuals"`（现七项）；键集文档注「**六层**……末位 `standards`」改「**七层**……末位 `manuals`」 | ⑨ 表第 2 行 + 注释句 |
| 3 | `thincoder-core/declaration.mjs` | `LAYER_AUTHORITY` 加成员 `manuals: false`（权威层仍 = `standards` ∪ `requirements` ∪ `design`） | ⑨ 表第 3 行 |
| 4 | `thincoder-core/prompts/knowledge/tool-manifest.md` | 键目录标题 15 → 16（3 + 7 + 6）；`docRoot` 一族由一条并句拆成七条逐键定义句；`docRoot.specs` 与 `docRoot.manuals` 两句照设计 fence 逐字 | ④ / ⑨ |
| 5 | `docs/README.md` | §2 层表补「规格」行（需求之后）与「手册」行（标准之后），与 `docs/core/design/DOC-SYSTEM.md` §3 层表同义 | ⑤ |

#### 披露：判据与清单之外顺改的四处（都在上表五档之内，无清单外新增）

| # | 位置 | 改动 | 理由 |
|---|---|---|---|
| D-1 | `review-facts.mjs` 键集文档注的节号括注 | 「`docs/core/design/MANIFEST.md` §2.5「键集」条」→「§2.3「Schema 与默认值」的 `docRoot` 七键条」 | 重审第 1 条（🟡）：`MANIFEST.md` 实读全文没有「键集」这个字，其 §2.5 是「项目解析」；`docRoot` 七键的正文住 §2.3 的逐键条。按 D23 按意义重指。 |
| D-2 | `declaration.mjs` 两处文档注 | `docRootTables` 头注「`docRoot` 六键」→「七键」；`loadProjectDeclaration` 文档注「the six keys」→「the seven keys」 | 键集六 → 七后，两处计数成旧读数（重审第 2 条 🔵，D11 计数同步）。 |
| D-3 | `docs/README.md` 规格行 | 第三格补回「形态由各项目自己的规格档定义」 | 重审第 3 条 🔵：`DOC-SYSTEM.md` §3 层表的「规格」行本有这句。 |
| D-4 | `tool-manifest.md` 的 `docRoot.specs` 与 `docRoot.modules` 两条 | 各在其句尾补「Change it when …; wrong ⇒ …」半句 | 该档键目录抬头逐字承诺三件事（what it is / when to change it / wrong ⇒ consequence），而设计 fence 的 specs 句本身不含「改它」与「读错后果」两半。fence 逐字保留，目录格式的尾巴补在其后。 |

#### 验证读数（可复跑，命令与结果）

| # | 判据 | 命令 / 做法 | 读数 |
|---|---|---|---|
| 1 | `docRoot` 键集七键且三档同集 | `node` 导入 `manifest-schema.mjs` 与 `agent-tools/review-facts.mjs` 后打印 `Object.keys(DEFAULT_MANIFEST.docRoot)`、`MANIFEST_SCHEMA.nestedKeys.docRoot`、`REVIEW_ROOT_KEYS`、`DEFAULT_MANIFEST.docRoot` | `["requirements","specs","design","modules","batches","standards","manuals"]`；`nestedKeys.docRoot` 同序七项；`REVIEW_ROOT_KEYS` 同集；`DEFAULT_MANIFEST.docRoot.manuals = "docs/manuals"` |
| 2 | 手册层判层（探针） | 在 `docs/manuals/` 写一份探针 `.md`，`read` 其层标识行，核完删探针 | 两个新进程判 `manuals`：`docLayerName(probe)` → `"manuals"`；`isInDeclaredScope("docs/manuals/layer-probe.md", declaredIndexScope(<project>), <project>)` → `true`。**活动会话的 `read` 首行读 `[unlayered]`** —— 见观察 1，本席不把活动会话这一读记成通过 |
| 3 | 层判据旁证（不经探针） | `ls docs` 行自带层标识 | `RELEASE.md [requirements]`（与 `DOC-SYSTEM.md` §3.1「`docRoot.requirements` 含 `docs/RELEASE.md`」一致）· `TEST-ENV-ECS.md [design]` · `README.md [unlayered]`（地图不属 `docRoot` 层） |
| 4 | 机械面 | `doc_check mode:gate`，四档 = `docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`、`docs/README.md`、`thincoder-core/prompts/knowledge/tool-manifest.md` | `DOC-CHECK GATE: PASS`；D-1 至 D-4 落成后复跑仍 `PASS` |
| 5 | README 两行状态句为真 | `manifest read`，target = `D:\teamcode\thincoder` | `docRoot` 实读六键、`"specs":null`、无 `manuals` 键 → 「规格写 `null`」「手册按默认补出」两句各为真；键集七键在模式层（`DEFAULT_MANIFEST`），两者是两件事 |

#### 观察（出本批验收面，交主 agent 判是否记台）

1. 声明缓存的失效键 = manifest 文件路径，代码里改 `DEFAULT_MANIFEST` 不失效它：本会话早于改动建立的声明对象（六键）在改后仍被 `read` / `ls` / `grep` 的层标识沿用，`docs/manuals/` 下的探针因此读 `[unlayered]`；同一条判据在两个新进程里读 `manuals` / `true`。复现路径 = 会话内先读一份文档（声明入缓存）→ 改 `DEFAULT_MANIFEST.docRoot` → 再读 `docs/manuals/` 下的档。这是本批暴露的缓存失效缺口，本席未改它（不在本批写面，判据本体与键集零关）。
2. `docs/manuals/` 目录为放探针建过，探针已删；目录留在盘上作为默认层根（空层，不判层；`DOC-SYSTEM.md` §4 的树本来就有 `manuals/`）。

#### 测试与集成增量

- 批次单元测试文件：无。改动面 = 一份 schema 默认值、两份键表成员与注释、一份提示词键目录、一份文档地图，没有可隔离的业务判据；上面的读数 1–5 就是本轮的开发时反馈回路。
- 集成增量：§2「**改写**：无 · **删除**：无 · **新增**：无」——本批无业务可观察结果改变，`test/RTM.md` 与 `test/rtm/` 不动。

#### §2 禁做项自查

- 没写任何手册正文（层内容只到「键承载什么 + 与邻层分工」这一层）。
- 没碰 `../thincoder.com` 任何文件。
- `specs` / `modules` / `batches` 三键的键与值未动。两个项目的 manifest 值零改（本仓 `docRoot` 仍六键；README 两行写的正是这个状态）。

#### 落地核对

**落地核对：无**（本批落成没有使任何设计档句子变假：`MANIFEST.md` §2.3「`docRoot`：七个键」与 §2.13「`docRoot` 的七个键」在落前即为目标态；`DOC-SYSTEM.md` §2 七行、§3 层表八行在落前即为目标态。）

#### 过程偏差（自报）

- 本档的写通道：记录本体只经 `batch` 写，本席未对记录路径做过磁盘 `write` / `edit`；实现轮的五处改动走的是 `edit` / `hashline_edit` / `insert_after`，那正是实施席的写面，每次都由工具层写了 syntax 回执。
- 设计档两档（`DOC-SYSTEM.md` 设计、`MANIFEST.md`）与需求档未由本席触碰。

## §6 验证与收口（父代理）

### 收口面（主 agent，2026-11-24 14:25）

**本批做了什么。** 一条实现轮：`docRoot` 键集六 → 七（`manuals`，默认根 `docs/docs/manuals`）；声明模型表、§3 层表、工具键目录、文档地图四处各有一句可判定义句。设计评审 `评审通过`（0 🔴 · 6 🟡 · 1 🔵），七条全部 Deferred 到设计修轮。

**落地核对面（本批新增，非「无」）**

| # | 设计句 | 落成后真伪 | 处置 |
|---|---|---|---|
| 1 | `DOC-SYSTEM.md` §3.1「缺键按默认根补出；显式 null 才是本层不存在」 | **反例在盘**：`thincoder-core/declaration.mjs` 第 186 行 `docLayers` 表头注仍写「`null` 或**缺失**的键不出行」 | 设计修轮 #1 的第三副本；本批不修，已挂账 |

**其余设计句落成核对（逐档读，非追述）**

| 落点 | 盘上读数 |
|---|---|
| `manifest-schema.mjs` | `:45` `manuals: "docs/manuals",`，`docRoot` 一族七键 |
| `review-facts.mjs` | `:43` `REVIEW_ROOT_KEYS = [... "standards", "manuals"]` 七项 |
| `declaration.mjs` | `:183` `LAYER_AUTHORITY = Object.freeze({... standards: true, manuals: false })` |
| `tool-manifest.md` | `:24` 16 可写节点（3 + 7 + 6）；`:34` `docRoot.manuals` 一句通用定义 |
| `docs/README.md` | §2 层表新增「规格」行（需求之后）与「手册」行（标准之后） |

**开档面（未结，交用户裁）**

1. 设计评审 7 条 findings（6 🟡 + 1 🔵）全部 Deferred，落点 = 实施交付后的设计修轮。**开不开那轮，由用户一句话。**
2. 批档编制行「来源 = 来源 = 」重复，成因 = `batch create` 的 `source` 参数自带前缀、工具又加一次。录制头行无工具通道可改，留档。
3. `declaration.mjs:186` 的旧注（上表 #1）。
4. 别批在飞：`2026-11-23-release-cli-vsc.md` 空骨架 + `.com` 台账 #7 已核销称其“已收口” —— **跨批底面，仍待裁**。

**本批新债：0 条（未开账行）。** 上列 4 项为待用户裁决的登记项，不自行开行。

**单测与集成：** 本批不造单测档（§5 记「无」）；集成增量 = 无（无业务可观察断言）。README 层表两行与提示词键目录为文字面。**提示词九档在 §2 判据下零文档引用已核。**
