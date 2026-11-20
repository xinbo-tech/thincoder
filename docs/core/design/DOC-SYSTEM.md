# 文档体系（DOC-SYSTEM）· 设计

> 需求层 = `docs/core/requirements/DOC-SYSTEM.md`。当前逐档地图 = `docs/README.md`。
> 相邻设计档：`docs/README.md` 的板块—需求—设计组织。对齐 = 板块优先、分层明确、逐档登记；偏离 = 本档只描述当前结构，不再承担迁移执行。
> 勘察证据：已读 `PROJECT-MANIFEST.json` 的 `docRoot`、`docs/README.md` 的当前地图、`docs/core/design/DOC-DISCIPLINE.md` 的 D2 与 D17。相关 = 声明根、主题归属、单一权威源和终态性；未使用外部公共源。

## 1. 定位

本档规定文档的目录结构、主题归属、命名和引用形态。

它回答“文档放在哪里、由谁负责、如何指向”。写作要求归 DOC-DISCIPLINE，机械检查归 DOC-CHECK，批次和台账机制归各自设计文档。

## 2. 声明模型

`PROJECT-MANIFEST.json` 是文档根的机器声明。目录存在不等于进入检索域，进入检索域也不改变主题的语义归属。

| 声明 | 当前根 | 消费含义 |
|---|---|---|
| `docRoot.requirements` | `docs/core/requirements` · `docs/cli/requirements` · `docs/vsc/requirements` · `docs/desktop/requirements` · `docs/server/requirements` · `docs/RELEASE.md` | 需求与发布要求的检索面 |
| `docRoot.specs` | 未声明（`null`） | 本仓没有独立的工程规格层 |
| `docRoot.design` | 六个板块的 `design/` 根 | 设计文档检索面 |
| `docRoot.modules` | `docs/core/design/modules` | 模块级设计面 |
| `docRoot.batches` | `docs/batches` | 批次过程记录面 |
| `docRoot.standards` | `docs/core/standards` | 跨主题标准面 |

`index.excludePaths` 控制索引排除，`index.docCheckExcludePaths` 控制机械检查排除，`index.publicRepos` 声明可检索和可引用的外部公共源。三者不互相替代。

## 3. 文档层

| 层 | 内容 | 不承载 |
|---|---|---|
| 需求 | 当前目标、功能点、边界、非功能要求和验收条件 | 实现步骤和批次过程 |
| 设计 | 当前结构、接口、关键决策、持久理由和实现归属 | 一次性执行清单和失效方案 |
| 标准 | 跨需求、设计、编码和评审共用的规则 | 单一模块的实现细节 |
| 地图 | 当前文档的主题归属和入口 | 规则正文、库存计数和迁移史 |
| 批次 | 一轮工作的设计任务、评审、实施和收口记录 | 需要长期独立存在的权威规则 |
| RTM | 业务故事、集成用例和覆盖状态 | 未执行测试的通过声明 |

### 3.1 层标识

层标识由 `docRoot` 声明派生，不写死在代码里。改声明 ⇒ 同一份文档的层标识随之变，代码零改。

文档与层的关系是：层键逐字取 `docRoot` 的键名，层内容按 §3 的层表读。

- 归属判法 = 最长声明根前缀优先。`docRoot.modules` 通常住在 `docRoot.design` 的根之内，按声明序或最短前缀判会把模块档判成设计档。
- 不落在任何声明根下的路径 = `unlayered`，是显式一档，不是空串。
- 层键为 `null` 或缺失时该层不出标签，也不产出空的层名。
- 权威层 = `standards` ∪ `requirements` ∪ `design`。其余层不享受检索注入的保底名额。
- 地图与 RTM 不是 `docRoot` 层：它们在仓内的位置不落入上述任何声明根，按路径归 `unlayered`。

层的判定跟着**属辖声明**走：一份档先取它的属辖声明（沿祖先链最近的项目 manifest），再按该声明的 `docRoot` 折层。会话项目之外、落在某个声明公共源里的档，用那个仓自己的声明判层，不借会话项目的根。

层投影与两个导出的接口契约住 `docs/core/design/MANIFEST.md` §2.13，本节不复述签名。

层标识出现在每一处把文档正文交给调用方的地方：

- 检索与浏览类工具输出的档行（位置与形态见 `docs/core/design/TOOLS.md` §7.1）。
- `read` 读到正文时，编号正文之前单独一行 `[<层键>]`；图片与失败输出没有这一行，因为那里没有文档正文。
- 主会话的文档注入块，每条注入行带自己的层标识：注入是检索结果进上下文的一处，与工具输出同判。

目录行不带层，因为目录不是档。层标识是信息，不是门：它不筛、不拦、不改命中集。

### 3.2 过程层的默认排除

过程层文档在检索与浏览类工具输出中默认不进结果集；显式请求时取回，并报出被排除的量。

这条规则针对的病灶：模型把全部文档同等看待时，过程记录会挤掉标准与需求，而判据来源正是后两层。

- 判据单源 = `isExcludedRelPath`（声明前缀排除集 ∪ 批次段序列），与输出面上的 `[process doc: not a design basis]` 打标同一集合。两处口径分家，读者就要在两种说法之间推理同一件事。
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
