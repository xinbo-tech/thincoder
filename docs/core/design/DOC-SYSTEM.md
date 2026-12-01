# 文档体系（DOC-SYSTEM）· 设计

> 需求层 = `docs/core/requirements/DOC-SYSTEM.md`。当前逐档地图 = `docs/README.md`。
> 相邻设计档：`docs/README.md` 的板块—需求—设计组织。对齐 = 板块优先、分层明确、逐档登记；偏离 = 本档只描述当前结构，不再承担迁移执行。
> 勘察证据：已读 `PROJECT-MANIFEST.json` 的 `docRoot`、`docs/README.md` 的当前地图、`docs/core/design/DOC-DISCIPLINE.md` 的 D2 与 D17。相关 = 声明根、主题归属、单一权威源和终态性；未使用外部公共源。

## 1. 定位

本档规定文档的目录结构、主题归属、命名和引用形态。

它回答“文档放在哪里、由谁负责、如何指向”。写作要求归 DOC-DISCIPLINE，机械检查归 DOC-CHECK，批次和台账机制归各自设计文档。

## 2. 声明模型

`PROJECT-MANIFEST.json` 是文档根的机器声明。目录存在不等于进入检索域，进入检索域也不改变主题的语义归属。

| 声明 | 当前根 | 消费含义（承载什么 · 与相邻层分工） |
|---|---|---|
| `docRoot.requirements` | `docs/core/requirements` · `docs/cli/requirements` · `docs/vsc/requirements` · `docs/desktop/requirements` · `docs/server/requirements` · `docs/RELEASE.md` | 需求层根：承载当前目标、功能点、边界、非功能要求与验收条件。不承载实现结构与执行步骤（归 `design`），也不承载批次过程（归 `batches`）与逐模块的规格正文（归 `specs`）。 |
| `docRoot.specs` | `null`（本仓显式声明本层不存在） | 工程规格层根：承载跨模块的硬约定——接口契约、协议、数据格式与取值约束——每个模块一份规格，形态由各项目自己的规格档定义。与 `standards` 的分工：标准出跨主题的规则与门槛，规格出单个模块的取值、落点与验收，引用标准而不复制标准正文。与 `requirements` 的分工：需求出板块级的目标与验收条件，规格把它们落到单个模块的取值与落点。默认根嵌在 `requirements` 根之内，落此根下的档判 `specs` 而不是 `requirements`（默认值见 `docs/core/design/MANIFEST.md` §2.3）。 |
| `docRoot.design` | 六个板块的 `design/` 根 | 设计层根：承载当前结构、接口、关键决策、持久理由与实现归属。不承载一次性执行清单、失效方案、函数体、逐步算法、补丁；施工账归 `batches` 的过程记录，代码归源码。 |
| `docRoot.modules` | `docs/core/design/modules` | 模块级设计面：逐模块的设计档，与代码树同一模块边界，写该模块的结构、接口、实现归属与持久理由。它通常住在 `design` 声明的根之内；判层按最长声明根前缀优先，所以模块档判 `modules` 而不是 `design`。 |
| `docRoot.batches` | `docs/batches` | 批次过程记录面：一轮工作的设计任务、评审、实施与收口记录。它是可整份丢弃的过程记录，不承载需要长期独立存在的规则；那些归 `requirements`、`design` 与 `standards`。 |
| `docRoot.standards` | `docs/core/standards` | 跨主题标准面：跨需求、设计、编码与评审共用的规则与门槛。不承载单一模块的实现细节与取值落点，那些归 `specs` 与 `modules`。 |
| `docRoot.manuals` | `docs/manuals`（本仓 manifest 未写该键，按 `DEFAULT_MANIFEST` 缺键补默认） | 最终用户手册层根：承载产品的使用者操作说明与常见排障——命令面怎么用、界面怎么操作、卡住时怎么自查——读者是产品的使用者，不是维护本仓的人。与 `requirements`、`design` 的分工：那两层写给维护者，写系统要什么与怎么实现，同一主题的用法不进那两层。值形与默认根 `docs/manuals` 见 `docs/core/design/MANIFEST.md` §2.3；显式 `null` 是「本仓没有这层」，缺键则按默认根补出。键序放 `docRoot` 末位。 |

`index.excludePaths` 控制索引排除，`index.docCheckExcludePaths` 控制机械检查排除，`index.publicRepos` 声明可检索和可引用的外部公共源。三者不互相替代。

## 3. 文档层

需求档与设计档是状态档；批次档是流程档。过程不能进状态档：过程只在这一轮成立，混进去后人就把当时怎么走的当成现在怎么建的。词条 = `docs/core/standards/TERMINOLOGY.md`。

| 层 | 内容 | 不承载 |
|---|---|---|
| 需求 | 当前目标、功能点、边界、非功能要求和验收条件 | 实现步骤和批次过程 |
| 规格 | 跨模块的硬约定：接口契约、协议、数据格式与取值约束；每个模块一份规格，形态由各项目自己的规格档定义 | 板块级需求条目与发布要求（归需求层）；跨主题共用的规则与门槛（归标准层） |
| 设计 | 当前结构、接口、关键决策、持久理由和实现归属 | 一次性执行清单、失效方案、函数体、逐步算法、补丁 |
| 标准 | 跨需求、设计、编码和评审共用的规则 | 单一模块的实现细节 |
| 手册 | 最终用户的操作说明与常见排障：命令面怎么用、界面怎么操作、卡住时怎么自查 | 需求与设计正文（归需求层、设计层）；跨主题的规则与门槛（归标准层） |
| 地图 | 当前文档的主题归属和入口 | 规则正文、库存计数和迁移史 |
| 批次 | 一轮工作的设计任务、评审、实施和收口记录 | 需要长期独立存在的权威规则 |
| RTM | 业务故事、集成用例和覆盖状态 | 未执行测试的通过声明 |

**规格形态的项目实例引证**（不作层定义）：本仓的工程规格取六节形态——① 模块目标 ② 功能点 ③ 边界 ④ 验收 ⑤ 依赖 ⑥ 解析模型。层定义以本节层表的「规格」行为准；本仓这一形态只是一例，形态本身归各项目自己的规格档。

### 3.1 层标识

层标识由 `docRoot` 声明派生，不写死在代码里。改声明 ⇒ 同一份文档的层标识随之变，代码零改。

文档与层的关系是：层键逐字取 `docRoot` 的键名，层内容按 §3 的层表读。

- 归属判法 = 最长声明根前缀优先。`docRoot.modules` 通常住在 `docRoot.design` 的根之内，按声明序或最短前缀判会把模块档判成设计档。
- 不落在任何声明根下的路径 = `unlayered`，是显式一档，不是空串。
- 层键为 `null` 时该层不出标签，也不产出空的层名。缺键补的值不是同一个东西，两态分开：
  - 取目录默认的层：`manuals` 默认 `docs/manuals`，缺键由 `fillDefaults` 补成默认根，**照常出标签**。
  - 默认 `null` 的层：`standards` 缺键补成 `null`，与显式 `null` 同归不出标签。

  值形与默认值见 `docs/core/design/MANIFEST.md` §2.3。理据：`fillDefaults` 只把声明里**写了**的键覆盖到默认值上，缺键保持默认值；显式 `null` 是另一态，`isValidDocRootValue` 认它为合法哨兵。
- 权威层 = `standards` ∪ `requirements` ∪ `design`。其余层不享受检索注入的保底名额。
- 层键序取 `DEFAULT_MANIFEST.docRoot` 的键序，`manuals` 放末位（`standards` 之后）；`docLayers` 按这个键序出行，新键不挤在权威层之前。
- 地图与 RTM 不是 `docRoot` 层：它们在仓内的位置不落入上述任何声明根，按路径归 `unlayered`。

层的判定跟着**属辖声明**走：一份档先取它的属辖声明（沿祖先链最近的项目 manifest），再按该声明的 `docRoot` 折层。会话项目之外、落在某个声明公共源里的档，用那个仓自己的声明判层，不借会话项目的根。

层投影与两个导出的接口契约住 `docs/core/design/MANIFEST.md` §2.13，本节不复述签名。

层标识出现在每一处把文档正文交给调用方的地方：

- 检索与浏览类工具输出的档行（位置与形态见 `docs/core/design/TOOLS.md` §7.1）。
- 层标识**只给文档档**（`.md` 系）。代码档（`.mjs` / `.sql` / …）不落在任何声明根下是常态，给它们标 `unlayered` 等于把「正常」写成「未归层」——零信息，还会被读成「这份档有问题」。判点单源 = `tools/process-doc-mark.mjs` 的 `layerLabel`（层判定本身仍走 `docLayerName`）。
- `read` 读到**文档档**正文时，编号正文之前单独一行 `[<层键>]`；图片与失败输出没有这一行，因为那里没有文档正文。
- 主会话的文档注入块，每条注入行带自己的层标识：注入是检索结果进上下文的一处，与工具输出同判。

目录行不带层，因为目录不是档。层标识是信息，不是门：它不筛、不拦、不改命中集。

### 3.2 过程层的默认排除

过程层文档在检索与浏览类工具输出中默认不进结果集；显式请求时取回，并报出被排除的量。

这条规则针对的病灶：模型把全部文档同等看待时，过程记录会挤掉标准与需求，而判据来源正是后两层。动手前读文档先问 manifest 取需求层和设计层，不以批档当依据。

- 判据单源 = `isExcludedRelPath`（声明前缀排除集 ∪ 批次段序列），与输出面上的 `[process doc: not a design basis]` 打标同一集合。两处口径分家，读者就要在两种说法之间推理同一件事。图谱面（`repo_graph` 与图库同步）的取法 = `doc-graph/process-docs.mjs` 的 `processDocPredicate`：它在同一声明面的基础上并进两族旧判（任意深度 `batches/` 段、任意深度 `changelog.md`），为什么留这两族住 `docs/core/design/REPO-GRAPH.md` §6。
- 省略即排除是本条规则的语义，显式请求则取回。参数名、schema 形态与文案属工具面，住 `docs/core/design/TOOLS.md` §7.1。
- 报数：结果集里的过程档行数大于零时说清这一批被排除或被取回多少；为零时不加行。

取回面：每一处按默认排除的地方都能显式取回，不存在只能被排除、无法读到的档。

文档检索的索引不参与这条规则，也无需参与：索引的列面准入用的就是本节同一把谓词（`thincoder-core/memory/file-list.mjs` 的 `listProjectFiles`），过程档从一开始就不在语料里，所以 `doc_search` 既没有可排除的行，也没有可取回的行。过程层内容的检索路径是浏览类工具与 `read`。

两处不参与默认排除：

- `read`：点名读某一份档是显式请求，按名读到。
- 目录节点：`ls` 与 `tree` 只对档结果判排除，不对目录节点判。否则过程层目录自身从上一级列表消失，再无可达入口。

工具面的形态（哪几个工具、标识位置、报数文案、模型面文字的落点）住 `docs/core/design/TOOLS.md` §7.1，本节不复述。

边界：本节不改 P1–P5 的主题归属判据，也不替代索引范围门与排除声明；不规定排序、注入预算数值和权威层的取舍顺序。

## 4. 目录结构

```text
thincoder/
├── docs/
│   ├── README.md
│   ├── RELEASE.md
│   ├── TEST-ENV-ECS.md
│   ├── manuals/
│   ├── batches/
│   ├── core/
│   │   ├── requirements/
│   │   ├── design/
│   │   └── standards/
│   ├── cli/{requirements,design}/
│   ├── vsc/{requirements,design}/
│   ├── desktop/{requirements,design}/
│   ├── render-core/design/
│   └── server/{requirements,design}/
├── test/
│   ├── RTM.md
│   ├── rtm/
│   └── integration/
└── thincoder-core/prompts/
```

`manuals/` 是 `docRoot.manuals` 的默认层根，由 `DEFAULT_MANIFEST.docRoot` 给出。层根在不在盘不判层：判层只看声明，目录里没有文档时它是一个空层。层内容按 §3 层表的「手册」行读。

板块与代码面的对应：

| 板块 | 代码或业务面 |
|---|---|
| `core` | `thincoder-core/` 及跨板块共享机制 |
| `cli` | `thincoder-cli/` |
| `vsc` | `thincoder-vscode/` |
| `desktop` | `thincoder-desktop/` |
| `render-core` | `thincoder-render-core/` |
| `server` | `thincoder-server/` |

render-core 的需求入口目前在 `docs/desktop/requirements/PROJECT.md`，设计正文在 `docs/render-core/design/RENDER-CORE.md`。地图必须显式给出这条跨板块关系。

## 5. 归属判据

### 5.1 P1–P5

| # | 判据 |
|---|---|
| P1 | 共享机制：核心实现位于 `thincoder-core/`，或规则本身跨板块适用，归 `docs/core/`。 |
| P2 | 板块机制：接口、行为或业务面只属一个产品或共享模块，归对应 `docs/<板块>/`。 |
| P3 | 项目过程：批次、地图和项目级发布流程归 `docs/` 的项目级位置，不按产品拆分。 |
| P4 | 提示词：运行期提示词和工具描述是产品代码，归 `thincoder-core/prompts/` 与相应代码文档面，不归 `docs/`。 |
| P5 | 冲突顺序：明确的模块归属优先于“被多少地方使用”；项目过程优先于业务板块；同一主题出现两种归属判断时，先停下消解，不各建一份。 |

引用次数只说明使用关系，不决定权威归属。模块镜像优先保证代码树与文档树具有同一模块边界。

## 6. 命名规则

| # | 规则 |
|---|---|
| N-a | 同一目录内档名唯一；档名使用能识别主题的大写或既有约定形，不为避免改名而制造同名不同物。 |
| N-b | 同一主题的一对一需求和设计使用同名文件；一对多时，各文档头显式指出需求或设计归属。 |
| N-c | 同名文件存在于多个板块时，引用必须带足以区分板块和层的路径。 |
| N-d | 提示词只有产品代码面正本，不在文档层建立同名镜像。 |

文件名只承担识别，不通过文件数量表达覆盖是否完整。

## 7. 交叉引用形态

| # | 关系 | 形态 |
|---|---|---|
| R1 | 同板块、同层且档名无歧义 | 档名 + 节名或节号；发生移动或产生同名时补全路径。 |
| R2 | 同板块的需求与设计互指 | 带 `requirements/` 或 `design/` 层前缀，或直接使用仓根相对全路径。 |
| R3 | 跨板块引用 | `docs/<板块>/<层>/<档>.md` + 节名或节号。 |
| R4 | 跨仓引用 | 仅限 `index.publicRepos` 已声明的公共源，使用声明源目录名 + 仓内路径。 |
| R5 | 代码对象 | 优先使用符号名、导出件名或配置键；不使用行号作为长期坐标。 |
| R6 | 非仓库对象 | 用户数据、系统临时目录和依赖内部对象不冒充仓内文档指针；机械边界归 DOC-CHECK。 |

引用章节时，节号必须来自目标文档当前标题。`doc_check` 不验证节号和引文，因此写者与评审仍须实际打开目标章节。

## 8. 地图维护

`docs/README.md` 按板块和主题登记当前文档。新建、移动、改名或删除文档时，同一轮完成以下动作：

1. 更新地图中的归属项。
2. 更新直接指向该文件的引用。
3. 检查是否产生第二份同主题权威正文。
4. 运行适用于改动文档的检查，并人工复核语义目标。

地图不写文件总数、目录总字数或一次盘点的结论。地图中的文档列举是登记，不代替正文中的语义引用。

## 9. 与其他规范的分工

| 文档 | 唯一负责的问题 |
|---|---|
| `docs/README.md` | 当前每份文档住在哪里、属于哪个主题 |
| `docs/core/design/DOC-DISCIPLINE.md` | 写作、更新和失效删除 |
| `docs/core/design/EVIDENCE-DISCIPLINE.md` | 断言凭什么成立：核实义务、来源层级与书面证据下限 |
| `docs/core/design/DOC-CHECK.md` | 三项机械检查的算法、范围和报面 |
| `docs/core/design/BATCH-RECORD.md` | 批次过程如何记录和收口 |
| `docs/core/design/LEDGER.md` | 待办与需求条目的状态和证据 |
| `docs/core/design/MANIFEST.md` | manifest 的值域、解析和消费机制 |

本档只引用这些机制，不复制其正文。
