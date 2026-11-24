# 2026-11-24 · docRoot 说明面残留修复
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-24 · 来源 = 设计评审 7 条 findings 与落地核对面 #1 的承接批（用户 2026-11-24 15:16「都自动跑完」）。
> 台账 = #3（core · 归批）。前情 = docs/batches/2026-11-24-docroot-specs-purpose.md（已收口 2026-11-24）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-24
批起 sha = 882cb1fb783ccc8229653dd4aa86fa77e52997fc
- **自动推进**：已授权 · 2026-11-24 15:16 · 本批全链：设计评审 7 findings 的落面 + `declaration.mjs` 旧注 + `docs/README.md` 层表两行的格文本，全部落在本批
- **已定决定**：本批承接的七条（来源：`2026-11-24-docroot-specs-purpose.md` 设计评审 reviewId `0ade06f9-…` 的 findings #1–#7 与落地核对面 1 条）。可落面的只有设计档与产品文本四处；对已冻结批档 §2 的意见（#4/#5/#6）不追改冻结档，改由下一批 §2 承接。 · 依据：批次档冻结不可回改 · 时间：2026-11-24 15:16（真钟，本批时间戳同读）

### 设计席 #8 交付裁决（主 agent）

- **上抛① 前缀 `D:\teamcode\docs\...`**：真身为 `D:\teamcode\thincoder\docs\...`。批档与落点一律按真身记；报告里的前缀作字面笔误留档，不动。依据 2026-11-24 13:41 的同一裁法。
- **上抛② `manuals` 默认值去留**：现状态 = `DEFAULT_MANIFEST.docRoot.manuals = "docs/manuals"`、`LAYER_AUTHORITY.manuals = false`、`REVIEW_ROOT_KEYS` 七项，均批 #1 已落成，用户 13:36 已裁。**本批不重开该裁，不新开台账行**（键的登记面在 #1 那一行，已核销）。依据 F-3。
- **交付实质（盘面已核）**：`MANIFEST.md` §2.3 `manuals` 条为默认值 + 指回 `DOC-SYSTEM.md` §3 层表「手册」行，不再复制层内容（D-1 单源）；§2.13 `docLayers` 行删「或缺失」，缺键补默认根写明；`docs/README.md` 两行与 `declaration.mjs` 表头注交实施轮。

### 设计评审 #11 裁决（主 agent 逐条回盘面与代码核，2026-11-24 15:58）

- **结论：changes-required，未签发 token。** 表内 5 条：🔴 #1、🟡 #2 #3 #4、🔵 #5。评审报告自带两条 **citation mismatch（file unreadable）**：`test/rtm/batch-ledger.md` 与 `test/rtm/tooling.md` 的引用格；我以本轮 grep 回读的用例行文本为证，不采用那两条引用。
- **#1 🔴 成立（我回代码核）**：验收对照 #4 逐字「活动会话 `read` 的层标识不作为判据」。FR9 逐字「修改 `docRoot` 声明后同一份文档的层标识随之变化，不需要改代码」。`declaration.mjs` 的 `loadProjectDeclaration` 逐字「const hit = _cache.get(file)」「if (hit) return hit」；`manifest.mjs` 的 `writeManifest` 只写盘不广播；`manifestInitFns` 只在建档支发。
- **#2 🟡 成立**：MANIFEST §2.13 的 `docLayers(decl)` 行「缺键不在不出行之列」对 `standards` 键不成立（§2.3 逐字「默认 `null`（无默认目录）」）；同句推广版在 DOC-SYSTEM §3.1。
- **#3 🟡 成立**：搜索面在 `test/rtm/tooling.md` 61-2、`test/rtm/paths.md` 29-1、`test/rtm/tooling.md` 41-1 均有 `docRoot` 命中的用例行。
- **#4 🟡 成立**：§2 集成增量的三个点名行只写做法，缺交互 / 可观察结果 / 要求 / 进入口四格。
- **#5 🔵 成立**：§2 设计落点 #4 点名 `isValidDocRootValue` 为判，验收对照 #4 行未点名。
- **fix 轮范围（eng-designer，round=fix）**：以上五条由设计席逐条落；#1 的修法 = 保留冷进程 `docLayerOf` 探针，在同一验收格把会话内红路与其复现步骤写出来，并起一条缺陷承接项。不做：不写代码、不碰 `docRoot` 键值、不重开 13:36 的 `manuals` 默认裁决、不碰 `thincoder.com`。

- **已定决定（报表口径更正，主 agent 自纠）**：每一个会话轮结束都报「本批进展」与「会话总账」两表；不以批次收口为唯一触发。此前 15:51 回复写的「两张表是收口时的回执」无来源，撤回。 · 依据：用户原话「我的要求是每个会话结束的时候，你咋随便改需求呢?!」 · 时间：2026-11-24 15:52

- **设计评审 #15（轮 2）结论 `changes-required`，未签发 token**。表内 2🔴 + 5🟡 + 2🔵，我逐条回盘面核过，全部成立，无一条打 `Not an issue`。 · 依据：评审结论表 + 本轮 `CODE-TIER.md` 第 31 行「行数不写进过程记录，由收口面自己读盘量」与 `declaration.mjs` 第 438–439 行 `const hit = _cache.get(file); if (hit) return hit` · 时间：2026-11-24 16:02
- **处置：全部 `Dispatched` 到设计 fix 轮 #2（eng-designer #16，round=fix）**。范围五条：① §2 验收 #4 分「缺键路径」与「显式 null 路径」两路写，并给 in-session 红路标「integration 未跑」；② `MANIFEST.md` §2.13 `docLayers` 行「缺键」列改两分支（`standards` null 不出行、`manuals` 缺键补默认根）；③ 集成增量点名 `prompt-overlays` 的 `sectionOf` 实参与 `tiny-mode.test.mjs` 的 `const batch` 断言，理由写「引用该标题逐字」，撤回「不增不删」；④ README §2 手册行删「回答的问题」复述；⑤ `declaration.mjs` 表头注交实施轮。 · 时间：2026-11-24 16:02
- **不动面**：prompt 九档字节、docRoot 键值与键集、thincoder.com 的 manifest —— 本 fix 轮零改。 · 时间：2026-11-24 16:02

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-24
## §2 批次任务与设计（eng-designer）
**状态行**：进行中（设计 fix 轮 #2：§1 16:02 派发五条已落，轮 2 findings #1–#9 落面见本 §2，缺陷 D-1 承接未销）

### 目的与代价链

**解决谁的问题**

- 读这一行的人 = 设计档两档的维护者、实施席 eng-coder，以及按 `docRoot` 判层与判写面的消费者：`thincoder-core/declaration.mjs` 的 `docLayers`/`LAYER_AUTHORITY`、`thincoder-core/agent-tools/review-facts.mjs` 的 `REVIEW_ROOT_KEYS`、`thincoder-core/manifest-schema.mjs` 的 `DEFAULT_MANIFEST` 与 `isValidDocRootValue`。
- 这批要落的是设计评审 7 条意见与落地核对面 1 条：四处说明面文档里，同两个状态（缺键 / 显式 `null`）被写成了不同的意思。

**不做会怎样**

- 缺键与显式 `null` 是两个状态：`fillDefaults` 只把声明里写了的子键覆盖到默认值上（缺键保持 `DEFAULT_MANIFEST` 的默认根），而 `isValidDocRootValue` 认 `null` 为合法哨兵（「本面无」）。
- 行注与契约行若继续写「`null` 或缺失的层不出行」，下一个读它的人会把「没写这个键」与「写了 `null`」做成同一件事；而按 `docLayers` 函数体，缺键的层是**有行**的（补成默认根）。

**为什么不选更便宜的做法**

1. 只改代码注释一处：`docRoot` 两态的正文本轮住设计档 §2.13 与 §2.3，代码注释指回它们；改一处留一处，下一轮评审仍会读到同一句矛盾（D11）。
2. 把 `manuals` 的默认改成 `null` 与 `standards` 对齐：用户 2026-11-24 13:36 已裁默认值 `docs/manuals`，fix 轮不改已裁边界。
3. 设计席直落 `docs/README.md` 与 `declaration.mjs`：产品文本与代码封在 eng-coder 的产品写门后（D1 写者表），设计席给逐字文本、由实施轮落。

### 本批条目（覆盖）

| 条目 | 来源 | 本批落点 |
|---|---|---|
| 设计评审 findings #1–#7 的落面 | `docs/batches/2026-11-24-docroot-specs-purpose.md` §3 设计评审 reviewId `0ade06f9-…` | 设计档两处（`docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`）本席已落；产品文本两处（`docs/README.md` 层表两行、`thincoder-core/declaration.mjs` 的 `docLayers` 表头注）交实施轮，逐字文本见本 §2「实施轮落点」。 |
| 落地核对面 1 条 | 前批 §6「落地核对面」#1 | `declaration.mjs` 的 `docLayers` 表头注同句，落点同上一行。 |
| 判据面 | `docs/core/requirements/DOC-SYSTEM.md` §2 FR14 | 声明模型表七行与 `MANIFEST.md` §2.3 七键逐条；本批只删副本、补理由，不扩键、不删键。 |

### 设计档落点（逐 finding）

| # | 严重度 | 落点与处置 |
|---|---|---|
| 1 | 🟡 | 缺键与显式 `null` 两态。`MANIFEST.md` §2.13 `docLayers(decl)` 行删「或缺失的层」，改写为「层值 `null` 或空根表不出行。缺键不在不出行之列：`fillDefaults` 已按 `DEFAULT_MANIFEST` 补成默认根（§2.3）」；`DOC-SYSTEM.md` §3.1 缺键句补「因此缺键的项目读到的是默认根，不是空层」与理据。代码面同一句（`docLayers` 表头注「`null` 或缺失的键不出行」）交实施轮，逐字见文末。 |
| 2 | 🟡 | `MANIFEST.md` §2.3 `manuals` 条删去层内容副本（「最终用户手册层根：产品的使用者操作说明与常见排障，读者是使用者而不是维护者」），改为默认值 + 指回 `DOC-SYSTEM.md` §3 层表「手册」行，与同节 `specs` 条同形（D-1 单源）。 |
| 3 | 🟡 | `MANIFEST.md` §2.3「`docRoot.standards` 默认 null，其余文档层具有各自默认目录」一句补两条理由并置：`standards` 取 null 为分辨两态；`manuals` 取目录默认的代价是「未写该键」与「写了根但层里没档」读出同一路径，出口是显式 `null`。`manifest-schema.mjs` 的 `standards` 条注（「给一条默认目录…塌成一态」）因这两条理由不再与两行之后的 `manuals` 默认相顶。 |
| 4 | 🟡 | 冻结档 §2 的验收对照以「探针在活动会话 `read` 的层标识」为判，而活动会话的声明对象早于键扩建立，探针读 `[unlayered]`（前批 §5 观察 1）。落面 = 本 §2 验收对照以 `docLayerOf(probe, decl)` 与 `isValidDocRootValue` 为判，不以会话缓存的层标识为判。 |
| 5 | 🟡 | 冻结档 §2 集成增量只写「新增：无」，未点名用例。落面 = 本 §2 集成增量点名三用例：`test/rtm/tooling.md` 61-1、`test/rtm/batch-ledger.md` 24-1、`test/rtm/loop.md` 62-1。 |
| 6 | 🟡 | 冻结档 §2 落点 ⑨ 对 `review-facts.mjs` 键集注释的改句，盘上已落：`REVIEW_ROOT_KEYS` 注现读「**七层**（`docs/core/design/MANIFEST.md` §2.3「Schema 与默认值」的 `docRoot` 七键条）：`standards` = 标准层（目录语义，见同档 §2.12），末位 `manuals` 是最终用户手册层」，两个指针（§2.3、§2.12）均解。处置 = 核销。 |
| 7 | 🔵 | `DOC-SYSTEM.md` §2 `docRoot.specs` 行当前根格「`null`（本仓未声明）」改为「`null`（本仓显式声明本层不存在）」。盘上 `PROJECT-MANIFEST.json` 的 `docRoot.specs` 值为字面 `null`：键写了，值为 null；「未声明」是缺键。 |

### 实施轮落点（逐字文本，eng-coder 落）

1. `docs/README.md` §2 层表两行，位置格各点名它所从属的声明键：规格行 `<板块>/requirements/specs/`（`docRoot.specs` 的默认根；本仓 manifest 写显式 `null`，即本仓没有这层）；手册行 `manuals/`（`docRoot.manuals` 的默认层根 `docs/manuals`；本仓 manifest 未写该键，按默认根补出）。手册行的「回答的问题」格删去层内容复述，改为只答问（如「最终用户手册住哪一层、给谁读」），层内容按 `core/design/DOC-SYSTEM.md` §3 层表「手册」行读；规格行的该格不动。
2. `thincoder-core/declaration.mjs` 的 `docLayers` 表头注：删「或缺失的」，即「`null` 或缺失的键不出行（声明了「本仓没有这一层」，不产出空层名）；空表同理。」改为「`null` 的层不出行（声明了「本仓没有这一层」，不产出空层名）；缺键不在此列：`fillDefaults` 补的是 `DEFAULT_MANIFEST` 的值，两支分开——`manuals` 缺键补成默认根 `docs/manuals` 照常出行，`standards` 缺键补成 `null` 与显式 `null` 同归不出行（`docs/core/design/MANIFEST.md` §2.3）。空表同理。」

### 机制设计

- 无接口变更：这批只改说明面文本与一句代码注释，`docRoot` 键集、`DEFAULT_MANIFEST` 值、两个项目的 manifest 值均零改。
- 两态的定义（本批落进 `DOC-SYSTEM.md` §3.1 与 `MANIFEST.md` §2.13）：**缺键** = `fillDefaults` 保持默认根，层在默认根上照常出行；**显式 `null`** = 本仓没有这层，`docRootPaths(null)` 出空表，`docLayers` 不出行。`isValidDocRootValue` 认两者为不同的合法形态。

### 边界

- 不改 `DEFAULT_MANIFEST.docRoot` 的值与键序；不改两个项目的 `PROJECT-MANIFEST.json`；不碰 `thincoder.com`。
- 不写 `docs/README.md`、不写 `thincoder-core/**`（归 eng-coder）。
- 不重开 13:36 的默认值裁决（F-3）。

### 关键决策

| # | 决策 | 理由 |
|---|---|---|
| F-1 | 两态分写，行注与契约行只留 `null` | `fillDefaults` 逐字 `if (sub in src) out[key][sub] = src[sub]`：缺键保持默认根；`isValidDocRootValue` 逐字 `if (value === null) return true`：`null` 是「本面无」合法哨兵。 |
| F-2 | 层内容单源在 `DOC-SYSTEM.md` §3 层表，`MANIFEST.md` §2.3 写默认值与指回 | D-1 与 `docs/core/standards/METHODOLOGY.md` F7-1「任何规则不得通过多份副本获得不同含义」 |
| F-3 | `manuals` 目录默认不改，只把并置理由写进 §2.3 | 用户 2026-11-24 13:36 已裁默认 `docs/manuals`；fix 轮不改已裁边界 |
| F-4 | README 两行与 `declaration.mjs` 一句交实施轮 | D1 写者表：提示词与产品文本封在 eng-coder 的产品写门后 |

**被否备选（持久理由）**：把 `manuals` 的默认改 `null` 与 `standards` 对齐——改的是已裁边界，且两键承担的内容不同：手册是每个项目的最终用户面，标准层只在声明它的项目里存在。下一轮若重提，先读 F-3。

### 受影响文件与档位结论

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/declaration.mjs | — |
```

**档位结论**

- 本批改的代码档一档：`thincoder-core/declaration.mjs`。量法 = `countContentLines`，实现住 `thincoder-core/agent-tools/batch-tier-gate.mjs`；读数由收口面自己读盘量，本 §2 不写（`docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录」）。第二列写 — 。
- 设计档两档（`docs/core/design/DOC-SYSTEM.md`、`docs/core/design/MANIFEST.md`）与 `docs/README.md` 不在 CODE-TIER 判定对象内：§1 逐字「对象是源代码文件和测试文件，不是文档」。`thincoder-core/prompts/knowledge/tool-manifest.md` 不列：本批落点不改该档，列它会把不受影响的档读成受影响档。
- 本批不新增、不删测试档。

### 验收对照

| 条目 | 读者读到什么算对 | 判法 |
|---|---|---|
| #7 模型表当前根 | `DOC-SYSTEM.md` §2 `docRoot.specs` 行当前根写「`null`（本仓显式声明本层不存在）」 | 读该行 + 读 `PROJECT-MANIFEST.json` 的 `docRoot.specs` |
| #1 两态分明 | `MANIFEST.md` §2.13 `docLayers(decl)` 行写「不出行分两支」，缺键与显式 `null` 分写；`declaration.mjs` 的 `docLayers` 表头注落成「`null` 的层不出行……缺键不在此列」后，`grep` 「缺失的键不出行」与「缺失的层不出行」对新注零命中 | 机跑 `grep` |
| #2 层内容单源 | `MANIFEST.md` §2.3 `manuals` 条只写默认值与「层内容按 §3 层表『手册』行读」，不再含「产品的使用者操作说明」副本 | 读该条 |
| #3 两默认理由并置 | `MANIFEST.md` §2.3 那句之后读到 `standards` 与 `manuals` 各一条理由，及显式 `null` 的出口 | 读该句整段 |
| #4a 缺键路径 | 声明里不写 `manuals` 时，`fillDefaults` 把它补成默认根 `docs/manuals`；两个新进程里 `docLayerOf("docs/manuals/<probe>.md", decl)` 返回 `{ layer: "manuals", "authority": false }`。`decl` 由 `loadProjectDeclaration(projectRoot)` 现取，不借活动会话的缓存对象 | 跑两个新进程 |
| #4b 显式 `null` 路径 | `standards` 层值为显式 `null` 时，`docLayers(decl)` 返回的有序层表不含 `standards` 行；`isValidDocRootValue(null)` 返回 `true`（合法哨兵，不是非法值） | 读层表返回 + 调 `isValidDocRootValue` |
| #4c 会话内红路（integration 未跑） | 活动会话内改 `docRoot` 声明后，同一会话读到的层标识仍为旧值，与 `docs/core/requirements/DOC-SYSTEM.md` §2 FR9「修改 `docRoot` 声明后同一份文档的层标识随之变化，不需要改代码」相违。复现：① 会话内用 `manifest` 写 `docRoot.manuals`；② 同一会话 `read` 一份 `docs/manuals/` 下的档；③ 读到层标识仍为旧值。本批验收不以活动会话的层标识为判据，此路未销，承接项见本 §2「缺陷承接」 | 复现步骤列此，integration 未跑 |
| #5 集成增量点名 | 本 §2 集成增量写出「改写 / 删除 / 新增」三格，新增的一例带交互、业务可观察结果、要求、进入口四格 | 读本 §2 集成增量 |
| #6 键集注已落 | `review-facts.mjs` 的 `REVIEW_ROOT_KEYS` 注读「**七层**……末位 `manuals`」，且 `MANIFEST.md` §2.3 与 §2.12 两标题在场 | 读源码与设计档 |
| 机械面 | `doc_check mode:gate` 对两档首行 `DOC-CHECK GATE: PASS` | 本轮落成后跑 |

**判法边界**：`docs/core/requirements/DOC-SYSTEM.md` §3 N4「`doc_check` 的通过只代表其实际判据通过，节号、引文和语义仍须人工复核」。本表判者是读者。

### 集成增量（对 `test/RTM.md`）

- **改写**：`test/integration/tiny-mode.test.mjs`「批档节标题计数为六」这一断言的引用面（`const batch = sectionOf("## Batch-record lifecycle (six rules)")`）。理由：用例引用该标题逐字，本批不改标题文本、零字节改该档。
- **删除**：无。
- **新增**：1 例「`docRoot` 层标识冷读」，四格如下。
  - 交互：两个新进程里 `docLayerOf(probe, loadProjectDeclaration(projectRoot))` 判层，再与 `docLayers(decl)` 的有序层表对照。
  - 业务可观察结果：`docs/manuals/` 层根下的一份档返回 `{ layer: "manuals", "authority": false }`；`standards` 层值为 `null` 时 `docLayers` 不出该行。
  - 要求：`docs/core/requirements/DOC-SYSTEM.md` §2 FR9。
  - 进入口：主会话 `read` 的 `[<层键>]` 行，与检索输出档行（形态住 `docs/core/design/TOOLS.md` §7.1）。
- 逐条点名（全量搜 `docRoot` 命中的用例行，本轮读回实参）：`test/rtm/tooling.md` 41-1、`test/rtm/tooling.md` 61-2、`test/rtm/batch-ledger.md` 6-1、`test/rtm/batch-ledger.md` 24-1、`test/rtm/batch-ledger.md` 24-7、`test/rtm/loop.md` 62-1、`test/rtm/paths.md` 29-1。`test/rtm/tooling.md` 61-1 是同一更新面但本体不含 `docRoot` 字样（层标识随声明变的那条），因此不在此列；`test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参三处逐字「## Batch-record lifecycle (six rules)」「### Debts, ledger upkeep, and the closeout sweep」「## Parallel dispatch & multi-task」——该档自 `thincoder-core/prompt-overlays.mjs` import `SCENARIO_SLOT_FILES`，实参逐字引用批档节标题。
- 判据：本批零改 `docRoot` 键值与键序（见边界），上述既有集成行不因本批变化；新增那一例以 §2 验收对照 #4a 与 #4b 的冷进程读数为判。

### 勘察证据（本轮实读）

1. `PROJECT-MANIFEST.json`：`docRoot` 六键；`docRoot.specs` 值为 `null`（显式）；无 `manuals` 键。
2. `thincoder-core/manifest-schema.mjs` 的 `fillDefaults` 逐字「for (const sub of Object.keys(def)) { if (sub in src) out[key][sub] = src[sub] }」；`isValidDocRootValue` 逐字「if (value === null) return true」；`DEFAULT_MANIFEST.docRoot.manuals` = `"docs/manuals"`，`standards` = `null`。
3. `thincoder-core/declaration.mjs` 的 `docLayers` 表头注逐字「`null` 或缺失的键不出行（声明了「本仓没有这一层」，不产出空层名）；空表同理。」；函数体 `if (!Array.isArray(roots) || roots.length === 0) continue`。
4. `thincoder-core/agent-tools/review-facts.mjs` 注逐字「**七层**（`docs/core/design/MANIFEST.md` §2.3「Schema 与默认值」的 `docRoot` 七键条）：`standards` = 标准层（目录语义，见同档 §2.12），末位 `manuals` 是最终用户手册层。」
5. `docs/core/design/DOC-SYSTEM.md` §3.1 原句逐字「层键为 `null` 时该层不出标签，也不产出空的层名；缺键不是「本层不存在」，按 `DEFAULT_MANIFEST` 的默认根补出」；§2 `docRoot.specs` 行原当前根逐字「`null`（本仓未声明）」。
6. `docs/core/standards/CODE-TIER.md` §1 逐字「对象是源代码文件和测试文件，不是文档。需求、设计、批次和其他文档没有行数拆分义务。」；§7 逐字「代码和测试文件的内容行数只由 `countContentLines` 计算。」

**库内** = 已查：「docRoot 缺键 显式 null docLayers 层」→ §2.13 层投影表、`docLayers`/`docLayerOf` 函数体、`fillDefaults`/`isValidDocRootValue`、`DEFAULT_MANIFEST.docRoot` 注、`test/rtm/` 三行。

**库外** = B 类：改动面 = 设计档两档与产品文本两处；外部断言 = 零。

### 上抛项

- [上抛·知会] 本 spawn 任务书的档清单前缀为 `D:\teamcode\docs\core\design\...`，盘上真身为 `D:\teamcode\thincoder\docs\core\design\...`（`PROJECT-MANIFEST.json` 在 `D:\teamcode\thincoder`）。本席按真身落笔，前缀请主 agent 修或留档。
- [上抛·待裁] `manuals` 取目录默认的代价（「未写该键」与「写了根但层里没档」读出同一路径）已写进设计档 §2.3；是否为它开一条台账行、或是否改回 `null`，由用户裁。本批不自行开行。

**第二列**：本批越设计时线或收口线的代码档为零，两条线都无方案可写；量值与尺见「档位结论」。

### 设计 fix 轮 #2 落面（§1 16:02 派发五条）

| 派发条 | 落在哪 | 状态 |
|---|---|---|
| ① 验收 #4 两路 + in-session 红路 | 本 §2 验收对照 #4a / #4b / #4c | 已落 |
| ② `MANIFEST.md` §2.13 `docLayers` 行两分支 | 该行改写，`DOC-SYSTEM.md` §3.1 同句同步两态 | 已落 |
| ③ 集成增量点名 | 本 §2 集成增量改写为「改写 / 删除 / 新增」三格，撤回「不增不删」 |
| ④ README 手册行删复述 | 本 §2 实施轮落点第 1 条改写 |
| ⑤ `declaration.mjs` 表头注 | 本 §2 实施轮落点第 2 条改写，交实施轮 |

**finding 逐条（轮 2 号，括注承第 1 轮号）**

| # | 处置 | 落点 |
|---|---|---|
| 1（🔴，承第 1 轮 #2） | 已落 | `docs/core/design/MANIFEST.md` §2.13 `docLayers(decl)` 行；同句推广面在 `docs/core/design/DOC-SYSTEM.md` §3.1「缺键补的值不是同一个东西，两态分开」 |
| 2（🔴，承第 1 轮 #1） | 已落（会话面留红路） | 本 §2 验收 #4a / #4b / #4c；承接项 D-1 |
| 3（🟡，承第 1 轮 #3） | 已落 | 本 §2 集成增量逐条点名：`test/rtm/tooling.md` 61-1 · 61-2 · 41-1，`test/rtm/batch-ledger.md` 24-1 · 24-7，`test/rtm/paths.md` 29-1；`test/integration/tiny-mode.test.mjs` 的 `sectionOf` 实参三处 |
| 4（🟡，承第 1 轮 #4） | 已落 | 新增一例「`docRoot` 层标识冷读」，带交互 / 业务可观察结果 / 要求 / 进入口四格 |
| 5（🟡） | 已落（判据句撤回） | 本 §2 集成增量判据行改为「本批零改 `docRoot` 键值与键序」；原「键集扩一键」句与边界自相矛盾，删 |
| 6（🟡） | 交实施轮 | 本 §2 实施轮落点第 1 条：手册行「回答的问题」格删复述 |
| 7（🟡） | 已落 | 本 §2 档位结论删读数句（`docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录」） |
| 8（🔵） | 已落 | 本 §2 档位结论删 `tool-manifest.md` 那句：本批落点不改该档，机读清单里没有它 |
| 9（🔵，承第 1 轮 #5） | 已落 | 验收 #4a 断言 `docLayerOf` 返回形状逐字 `{ layer, authority }`（§2.13 契约行），不再写 `{ layer: "manuals" }` |

### 缺陷承接（本批起，未销）

| # | 缺陷 | 复现步骤 | 真因面（本轮读到的） | 验收面 |
|---|---|---|---|---|
| D-1 | `docs/core/requirements/DOC-SYSTEM.md` §2 FR9 要求改 `docRoot` 声明后同一份文档的层标识随之变、不需要改代码；活动会话内改声明后层标识不随之变 | ① 会话内用 `manifest` 写 `docRoot.manuals`；② 同一会话 `read` 一份 `docs/manuals/` 下的档；③ 读到层标识仍为旧值 | `thincoder-core/declaration.mjs` 的 `loadProjectDeclaration` 按 manifest 文件路径缓存「const hit = _cache.get(file)」「if (hit) return hit」；写入路径上没有失效入口。其它广播入口（`manifest.mjs`）本席本轮未复读，列待核 | 本 §2 验收 #4c 与本条 |

> 本席未写代码、未改 `DEFAULT_MANIFEST`、未改两个项目的 `PROJECT-MANIFEST.json`、未重开批 #1 的 `manuals` 默认裁决（F-3）。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | 批档 §2 验收对照 #4 判法格「活动会话 `read` 的层标识不作为判据」+ `docs/core/requirements/DOC-SYSTEM.md` §2 FR9「修改 `docRoot` 声明后同一份文档的层标识随之变化，不需要改代码」+ `declaration.mjs` `loadProjectDeclaration`「const hit = _cache.get(file)」+ `manifest.mjs` `writeManifest` 不广播 |
    | 2 | 🟡 | New | `docs/core/design/MANIFEST.md` §2.13 `docLayers(decl)` 行「缺键不在不出行之列」+ 同档 §2.3「`standards` — 默认 `null`（无默认目录）」+ `docs/core/design/DOC-SYSTEM.md` §3.1「缺键不是「本层不存在」，按 `DEFAULT_MANIFEST` 的默认根补出」 |
    | 3 | 🟡 | New | 批档 §2 集成增量「逐条点名（全量搜 `docRoot` 命中的三行）」vs `test/rtm/tooling.md` 61-2、`test/rtm/paths.md` 29-1、`test/rtm/tooling.md` 41-1 |
    | 4 | 🟡 | New | 批档 §2 集成增量三行仅「怎么做」一句，缺交互 / 可观察结果 / 要求 / 进入口四格 |
    | 5 | 🔵 | New | 批档 §2 设计落点 #4 「`isValidDocRootValue` 为判」vs 同 §2 验收对照 #4 行未点名 `isValidDocRootValue` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | Unfixed（承第 1 轮 #2） | MANIFEST.md §2.13 `docLayers(decl)` 行「缺键不在不出行之列」× §2.3「`docRoot.standards` 默认 null」；`manifest-schema.mjs` `fillDefaults`「if (sub in src) out[key][sub] = src[sub]」+ `standards: null,`；`declaration.mjs` `docRootTables`「if (src[key] === null) { out[key] = null; continue }`、`docLayers`「if (!Array.isArray(roots) ∥ roots.length === 0) continue」 |
    | 2 | 🔴 | Unfixed（承第 1 轮 #1） | 需求档 FR9 验收「修改 `docRoot` 声明后同一份文档的层标识随之变化，不需要改代码」vs 验收 #4 判法「跑两个新进程」+ `loadProjectDeclaration`「const hit = _cache.get(file)」/「if (hit) return hit」+ `manifest.mjs` `manifestInitFns` 广播仅在 `created: true` 支 |
    | 3 | 🟡 | Unfixed（承第 1 轮 #3） | 批档 §2 集成增量「逐条点名（全量搜 `docRoot` 命中的三行）」vs `test/rtm/tooling.md` 61-1 行不含 `docRoot`、`test/rtm/batch-ledger.md` 6-1/24-7、`test/rtm/paths.md` 29-1、`test/rtm/tooling.md` 41-1/61-2 未点 |
    | 4 | 🟡 | Unfixed（承第 1 轮 #4） | 批档 §2 集成增量 24-1 那行「夹具声明 `docRoot.standards` 为一个在盘目录，发起设计评审」——无交互 / 可观察结果 / 要求 / 进入口四格 |
    | 5 | 🟡 | New | 批档 §2 集成增量 判据「`docRoot` 键集扩一键不改这三条的业务可观察断言」vs §2 边界「不改 `DEFAULT_MANIFEST.docRoot` 的值与键序」 |
    | 6 | 🟡 | New | `docs/README.md` 手册行「最终用户怎么用产品、卡住时怎么自查：命令面、界面操作与常见排障」vs `DOC-SYSTEM.md` §3 层表手册行「最终用户的操作说明与常见排障：命令面怎么用、界面操作怎么操作、卡住时怎么自查」+ 批档 §2「两行的「回答的问题」格不动」 |
    | 7 | 🟡 | New | `docs/core/standards/CODE-TIER.md` §2.2「行数不写进过程记录，由收口面自己读盘量。」vs 批档 §2 档位结论「改前 475 内容行」 |
    | 8 | 🔵 | New | 批档 §2 档位结论「`thinncoder-core/prompts/knowledge/tool-manifest.md` 不在 CODE-TIER 判定对象内」vs §2 受影响文件机读清单唯一行 `thincoder-core/declaration.mjs`、§2 落点表无该档 |
    | 9 | 🔵 | Unfixed（承第 1 轮 #5） | 批档 §2 验收 #4 判法「返回 `{ layer: "manuals" }`」vs §2.13 `docLayerOf(absPath, decl)` 契约「`{ layer, authority }`」；同 §2 落点 #4「以 `docLayerOf(probe, decl)` 与 `isValidDocRootValue` 为判」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 5 · 🔵 2 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-24

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🟡 | New | 批档 §2「设计 fix 轮 #2 落面」表第 3 行逐字「逐条点名：`test/rtm/tooling.md` 61-1 · 61-2 · 41-1」vs 同 §2 集成增量「逐条点名（全量搜 `docRoot` 命中的用例行，本轮读回实参）」七行行集 |
    | 2 | 🟡 | New | 批档 §2 集成增量「**改写**」格：`test/integration/tiny-mode.test.mjs`「批档节标题计数为六」这一断言的引用面 +「本批不改标题文本、零字节改该档」 |
    | 3 | 🔵 | New | 批档 §1「设计评审 #15（轮 2）」依据行：「`CODE-TIER.md` 第 31 行」、「`declaration.mjs` 第 438–439 行」 |
    | 4 | 🔵 | New | 批档 §2 设计 fix 轮状态表第 8 行「本 §2 档位结论删 `tool-manifest.md` 那句」vs §2 档位结论现读「`thincoder-core/prompts/knowledge/tool-manifest.md` 不列：本批落点不改该档」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 2 · 🔵 2 · 未标 0

## §4 用户批准（主 agent）

- **批准**：用户批级 go-ahead「都自动跑完」（2026-11-24 15:16）与本批设计评审 `pass`（reviewId `745d1e86-ee03-40c7-9be8-b6d2238ec4bb`，token 自设计 slot 逐字取回，status=live）共同构成实施授权。
- **实施面（两处）**：`docs/README.md` §2 层表「规格」行与「手册」行的位置格文本；`thincoder-core/declaration.mjs` 的 `docLayers` 表头注——删「或缺失的」，补「缺键按默认根补出」。
- **不做面**：不改设计档（token 绑定其字节）；不碰 `thincoder.com`；不动 `docRoot` 键值与键序；不动 `test/` 面（那条在 T1 批）。
- **依据**：设计评审 #18 结论表 + 用户原话「都自动跑完」 · 时间：2026-11-24 16:12

## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）

## 收口面（主 agent，2026-11-24）

- **本批做了什么**：承接 docRoot 键批（#1）设计评审的 7 条 findings 与主 agent 落地核对面 1 条，经设计评审 round 1（#11）/ 设计 fix #1（#13）/ 设计评审 round 2（#15，9 条） / 设计 fix #2（#16）三轮，设计评审 #18 判 `pass` 并签发设计 token（designId `745d1e86-…`，slot 取回 live）。
- **实施落面（逐条核过字节）**：`docs/README.md` §2 层表第 19 行「规格」行、第 22 行「手册」行两格文本落；`thincoder-core/declaration.mjs` 第 186 行 `docLayers` 表头注旧句「或缺失的」已删、补「缺键按默认根补出」并分两支。
- **落地核对**：**无设计句被落地证伪。** `MANIFEST.md` §2.13 两分支句、§2.3 `manuals` 条去重、`DOC-SYSTEM.md` §3.1 缺键两态，四处与 README 位置格一致。
- **承接缺陷面（未修，记入下轮）**：`writeManifest` 不触发 `manifestInitFns`，会话内 `loadProjectDeclaration` 缓存不失效（eng-coder #5 报，设计席 D-1 标为「缺陷承接面，不外扩」）。承接轮 = 下一实施轮，非本批。
- **本批新债 0 条**（未开台账行）。
- **未改面**：`thincoder.com` 未动；`docRoot` 键值与键序未动；`test/` 面未动（那在 T1 批）。
- **证据回执**：三次 `doc-check gate` 全 PASS；设计评审 #18 `pass`；token 已消费。
