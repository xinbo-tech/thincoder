# 2026-11-21 · batch-read-and-review-context
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 用户 2026-11-21 15:52 选 C：batch 工具增加读动作、评审侧获得批档内容，两件同批。
> 台账 = #2616（TOOLS · 归批）。前情 = docs/batches/2026-11-21-session-account-tables.md。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：未授权 · 本批尚无批级授权
批起 sha = 2cd6ebb8d69af174329a8047484670bd62db0ae1
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 调研（开批前）

- 库内 = 已查：「`includeProcessDocs`」「`batchDoc` `documents`」「`process-doc-mark`」→
  - `grep`、`glob`、`ls`、`tree` 四个工具默认排除过程档，末行报 `[process docs: N … excluded by default; pass includeProcessDocs=true to include them]`；带该参数可完整取回。`doc_search` 不收录过程档且无取回口。`read` 不受限。
  - `advisor.mjs` 的 `batchDoc` 只承担三件事：设计评审准入门、账链门校验、结算写 §3。`advisor-async.mjs` 的 `docAbs` 仅由 `documents` 解析，批档内容从不进入评审提示词。
  - 设计评审在工程模式下没有 `batch` 工具，因此任何 `batch` 侧动作评审都用不上。

- 库外 = B 类：改动面 = `agent-tools/batch.mjs`、`agent-tools/advisor.mjs`、`agent-tools/advisor-async.mjs` 与对应设计档；外部断言 = 零。

### 已定决定

- **已定决定**：两件同批做——`batch` 增加读动作，评审侧获得批档内容。 · 用户原话：「C」 · 时间：2026-11-21 15:52

### 并发避让

- 另一实例（pid 19376）在跑 `2026-11-21-knowledge-consistency-survey`，改工具描述文档 `tool-*.md`，其 §1 Leads 提到 `batch.mjs` 的 `value` 参数描述。本批改 `batch.mjs` 的代码面，与那条描述面可能相遇。
- `git status` 实查：`batch.mjs` 当前无未提交改动；该实例未动本批目标代码。
- 该实例认领的设计档含 `docs/core/design/TOOLS.md`。本批设计落 `BATCH-RECORD.md` 与 `ADVISOR-GUARDS.md`，避开该档。

### 待设计席查明的三件事

1. `batch` 的 `read` 动作读什么、怎么分片、与现有一节一段的作者身份校验如何共存。
2. 评审侧如何把批档内容送达：扩展 `documents`，还是新增独立字段并被提示词要求阅读。
3. 子代理侧的「读不到」是路径问题还是检索默认排除问题；若是后者，`batch read` 治不了，需另配提示词。

### 范围扩增（15:53）

用户确认子代理侧必须靠提示词教会使用 `includeProcessDocs`，这条升进本批。

- **已定决定**：教子代理在检索批档时带上 `includeProcessDocs`，不再因默认排除而误报读不到。 · 用户原话：「教它们加上 includeProcessDocs。这条我最想升级。这个对！」 · 时间：2026-11-21 15:53
- 落点由设计席查明：子代理加载的提示词档（`subagent-base.md` ∥ `persona-eng-coder.md` ∥ `persona-eng-designer.md`）中，讲如何读取批档的那处措辞。
- 判据：子代理能取到批档内容，不再把「默认排除」误读成「档不存在」。

### #23 三条上抛的处置

**上抛一（待裁）——条目③ 措辞由主 agent 供。** D1 规定提示词正文由主 agent 供内容、eng-coder 落笔。措辞如下，eng-coder 按 §2 点名的位置落，不改字：

> Batch records sit under a process-doc root. `grep`, `glob`, `ls` and `tree` omit them unless you pass `includeProcessDocs: true`; `doc_search` never indexes them; `read` has no such limit. An empty default search does not mean the record is absent — read the bound `batchDoc` path directly, or re-run the search with that flag.

**上抛二（知会）——并发冲突，已实查。** `2026-11-21-knowledge-consistency-survey` 的「优先修 1」与「优先修 2」都指向 `tool-batch.md`，与本批条目① 的动作枚举面重叠。处置（用户裁定）：`tool-batch*.md` 的改动**保留在本批范围内**，不移出、不转债务；实施延后，等该实例收口后再动手。本批先落 `agent-tools/batch.mjs` 的代码、评审侧与 persona 措辞三面。

**上抛三（知会）——引文漂移。** `advisor.mjs` 等三处把 §10 写作 §12，属既有文档漂移，非本批缺陷。记 §6 Leads，本批不动。

### 设计席 #23 交付的落面

- `docs/core/design/BATCH-RECORD.md` §4.25：`read` 动作定义。
- `docs/core/design/ADVISOR-GUARDS.md` §2.5：批档简报进入评审。
- `BATCH-RECORD.md` §4.5 判读表新增第 8 行，点名两份 persona 的现文位置（条目③ 的落点）。

### 自动推进授权

- **自动推进**：已授权 · 用户原话：「自动跑完」 · 时间：2026-11-21 16:51 · 范围：本批 #2616 全流程（评审 → 修 → 实施 → 验证 → 收口），不逐步请示。
- 停止条件仍只有四条：评审有无法修的 🔴、实施偏离批准设计、用户喊停、范围出现新需求。

### 设计评审（19 轮）与裁决

VERDICT pass，🔴 0 · 🟡 9 · 🔵 3。逐条核对结果：

| # | 处置 | 依据 |
|---|---|---|
| 🟡1 §② 3 缺 `read` | Not an issue | 盘上第 13 行已含 `read`，本批判定前已补齐 |
| 🟡2 `ADVISOR-GUARDS.md` §9 无本机制验收行 | 记档 | 需求档有 AC-M3-13，设计档验收面缺反向指针 |
| 🟡3 §2 档位判断只查文件未查函数 | 派设计席修 §2 | 影响实施口径 |
| 🟡4 新名缺三问答案 | 派设计席修 §2 | 同上 |
| 🟡5 §2 缺调研证据行 | 派设计席修 §2 | 同上 |
| 🟡6 AC-M3-13「零写盘」无验收 | 记档 | 需求档已在评审前定稿，改则作废 token |
| 🟡7 §2.5「读者据此 `read`」与 `batch read` 同义 | 派设计席修 §2 | 措辞歧义 |
| 🟡8 载体表未登记评审消息载体 | 记档 | 不阻塞实施 |
| 🟡9 新增拒绝分支无场景来源 | 派设计席修 §2 | 决定代码是否加分支 |
| 🔵10 行数读写与 CODE-TIER §2.2 张力 | 记档 | 非阻塞 |
| 🔵11 `ADVISOR-GUARDS.md` 勘查证据行未跟 §2.5 | 记档 | 非阻塞 |
| 🔵12 集成 Δ 未点 CLI 24/27-2 | 记档 | 实施时按 §2 执行 |

设计档与需求档在评审后一字不改（改即作废 token）。属 §2 的缺陷派设计席修正，§2 不在 token 绑定的文档集内。

- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成



### 本批条目（覆盖）

三条同属一条机制——**批档内容要能被需要它的人拿到**。需求面 = §1「已定决定」两条 + §1「范围扩增（15:53）」一条；本批无需求档条目，台账 #2616（TOOLS · 归批）。

| # | 条目 | 设计判据 |
|---|---|---|
| 1 | `batch` 增加只读动作 `read` | `docs/core/design/BATCH-RECORD.md` §4.1 动作枚举 ∥ §4.25（契约 ∥ 「面」的描述面同改） |
| 2 | 评审侧收到绑定批档的机械简报 | `docs/core/design/ADVISOR-GUARDS.md` §2.5 ∥ §2.1 重挂清单 |
| 3 | 子代理提示词教它们带 `includeProcessDocs` | `docs/core/design/BATCH-RECORD.md` §4.5 判读表新增一行 |

### 不在本批（边界）

- 不改 `grep` ∥ `glob` ∥ `ls` ∥ `tree` 的过程档默认排除，也不给 `doc_search` 加过程档收录口。
- 不把批档加进评审 `documents`（理由见「关键决策」）。
- 不改段写权、状态行、结算与凭证语义，不改冻结窗。
- 不改四份 `thincoder-core/tool-docs/batch*.md`：逐份实读只有标题行加一条 `{{knowledge:…}}` 锚，正文由知识档内联，没有可改的正文。

### 调研证据与命名（三问答案）

- **调研证据（本批措辞落盘前实查，判读者 = 设计评审 + §5 实施席）**：
  - 库内 = 已查：「`batch-read.mjs` 现有导出」「`sectionBodyLines` ∥ `readSectionStatusWord` 住哪档」「`check` 的动作说明」→ `batch-read.mjs` 只导出 `listBatchRecords`（头注释：ACP `batch/list` 与变更观察器共用的文件集 + 段状态单源）；`sectionBodyLines` ∥ `readSectionStatusWord` 的实现在 `batch-segment-vocab.mjs`（`export function sectionBodyLines` ∥ `export function readSectionStatusWord`），`batch-skeleton.mjs` 转导出；`check` 的说明句写 depth-0 only、只印半状态读数，不返回段正文。
  - 相关 = 段界、状态词、判空已有单源，本批复用之；不相关 = `batch` 其余动作的语义（本批不动一字）。
- **新名三问（每个新落点一条；`existing:` 复用 · `已查无：` 才允许新造）**：
  - 动作名 `read`：**现成不可用**：`thincoder-core/agent-tools/batch.mjs` · name: `check` · 失败在：该动作的说明句逐字为「check (depth-0 only, read-only: print this record's half-state readings — §1 open|closed, its ledger rows, and every record↔ledger inconsistency with the way out).」——不返回段正文，且只对 depth-0 开放，席位读不到自己写不到的那几段。故另立只读动作 `read`，不扩 `check` 的语义。
  - 段索引函数 `batchRecordIndex`：**现成不可用**：`thincoder-core/agent-tools/batch-read.mjs` · name: `listBatchRecords` · 失败在：列举全部批档、没有单档入口，也不出档头三行与逐段正文行数。同档新增，读状态词复用它的 `readSectionStatusWord` 判据。
  - 段窗口函数 `batchSectionWindow`：**已查无**：`batch-segment-vocab.mjs` ∥ `batch-skeleton.mjs` ∥ `batch-record-write.mjs` 三个导出面逐份看过，没有按 `offset` 切行的实现；段体行集取现成的 `sectionBodyLines`。
  - 简报函数 `buildBatchBrief`：**已查无**：`thincoder-core/advisor.mjs` ∥ `advisor/run.mjs` ∥ `advisor/messages.mjs` 的导出面没有批档简报构建；最近的是对象声明块构建（输入是评审对象，不是批档）。
  - 常量 `READ_WINDOW`：**已查无**：`batch-read.mjs` ∥ `batch-segment-vocab.mjs` 的导出面无同名或同义窗口常量；窗口长度是契约值，只住契约一处（`BATCH-RECORD.md` §4.25）。

### 设计档落点

- `docs/core/design/BATCH-RECORD.md`：§4.1 动作枚举加 `read`；新增 §4.25 写 `read` 的契约，同节「面」补「描述面与 schema 同改」一段；§4.5 判读表加「子代理自身提示词」一行，同节复述句的计数由「七面表」改「八面表」与八行对齐。以上五处**已落盘**。
- `docs/core/design/ADVISOR-GUARDS.md`：§2.1 重挂清单加批档简报；新增 §2.5（**已落盘**）。

新增节取 §2.5 而不取 §11：本档现有引文里已有三处把「评审文档路径与受理」写作 §12（现为 §10），先于本批的漂移；新节若占 §11 ∥ §12 会把那些引文引到第三处。见「Leads」。

### 机制设计

**① `batch read`**

- 动作面：`agent-tools/batch.mjs` 下列各处同改，漏一处就留下一句假描述——
  - `fullParameters().properties.action` 的 enum 与动作说明句（枚举里每个动作都带一句）；
  - `PROFILE_ACTIONS`（一枚常量服务四个 profile 键 `eng-designer` ∥ `eng-coder` ∥ `coder` ∥ `review`，加 `read` 即四键都有，`coder` 与 `eng-coder` 共用一份描述档）；
  - profile 面那句动作说明（现文只列「加内容 ∥ 改区间 ∥ 写状态行」，即 `profileParameters.properties.action.description`）；
  - 两处 `segment` 说明句，现文都写「append/edit/status only」：`profileSegmentProp` 的 profile 面 ∥ `fullParameters().properties.segment` 的全量面。全量面那句照名字补 `read`，读者才不信「`segment` 只服务写动作」；
  - 执行体 `default:` 支的未知动作拒文，现文列到 `check` 为止。
  - `batchTool` 的头注释现文「**七 action**（+ `check` 只读面）」——加 `read` 后是七条动作加两个只读面，这句同改；profile 面拒文（`this face carries … only`）随 `PROFILE_ACTIONS` 自动带上 `read`，字不动。
- `fullParameters` 的档头注释「（depth-0 六动作）」——加 `read` 后这一面多一格，这句同改。
- 参数面：`offset` 必须落 `fullParameters().properties`，再进 `PROFILE_PROPS`。只进 `PROFILE_PROPS` 不够：profile 面按 `full.properties[k]` 取格（`profileParameters` 那行），全量面没有这一格，profile 面拿到的是 `undefined`。
- 描述面（`thincoder-core/prompts/knowledge/` 四份——说明正文住这里）：`tool-batch.md` 的动作条目补 `read` 一条——无 `segment` 回索引（档头区 + 逐段一行 + 尾行给下一次调用的形）；`segment` 加**必填** `offset` 回该段窗口（1 基、段体首行 = 1、至多 200 行、未完给下一 `offset`）；只读、已收口档可读、目标与 `append`/`edit` 同一绑定面。
- 三份 profile 档（`tool-batch-review.md` ∥ `tool-batch-eng-designer.md` ∥ `tool-batch-eng-coder.md`）各加一句读面（整档可读、`segment` + `offset` 取某段某窗口），首句的「Three steps」按 `PROFILE_ACTIONS` 的实际格数处理：三句写步正文一字不动，计数限定成「Three write steps」——`read` 不是写步，限定之后句子与代码同时成立，读面另起一句。
- 落笔约束：四份都在盘上最新正文之上追加，不回退 `38a8c465`（`tool-batch.md` 的机检门句）、`c3ecf83c`（`tool-batch.md` 的 `status` 不独写状态行句，及三份 profile 档的 A1 状态行词表两项）。
- 判读者是陌生产位的读者：句子写成按句照做就能拿到结果。这批的正文归本批——`#2610` 的邻句扫描在收口后才读它，读出的问题只会往上报，不会有人替我们改句子。
- 执行体：住现成叶档 `agent-tools/batch-read.mjs`（现只导出 `listBatchRecords`；不新建第三档）。新增 `readBatchRecord({args, ctx, review, pickTarget})`（形与 `checkBatchRecord` 同款）+ 纯函数 `batchRecordIndex(src)` ∥ `batchSectionWindow(src, seg, offset)` + 常量 `READ_WINDOW`（200 行，契约在 `docs/core/design/BATCH-RECORD.md` §4.25）。
- 目标定位：复用 `batch.mjs` 的 `pickTarget`（绑定 ∥ 在飞 ∥ depth-0 path 同源，D-BR21 一处判据）。只读：零写盘、零台账事务、零 doc-check 门、零 `_batchWrites` 计数。
- 冻结档可读：冻结是写门（§4.9），读一份已收口档正是下一批学上一批的方式。
- **读域 = 整档，不受段写权约束**：席位要能读它写不到的段（§1 的裁定、§3 的上一轮、§5 的实施记录），否则绑定席位读不到自己的判据。
- 参数与分片（**无默认值**）：给 `segment` 而不给 `offset` ⇒ 边界拒并点名 `offset`。默认值会替调用方选起点，错的那次静默从中间读。
- **每条拒绝分支带场景**（无场景的分支删掉，不留在代码里）：
  - `segment` 有、`offset` 无 ⇒ 拒且拒文点名 `offset`。复现 = 读者照 §4.25 的表把 `segment` 当单参数用：`batch({"action":"read","segment":"§2"})`。若替他选起点 1，回执 `行 1-200 / 共 300` 会被读成「这一段就 200 行」，而他要看的是段尾那 100 行。
  - 段号取不到 ⇒ 拒且点名 `segment`，不回退整档。复现 = `batch({"action":"read","segment":"§7","offset":1})`（六段之外）或 `"2段"`；回退之后他以为手里是 §7 的正文，实际是六段全文。
  - `offset` 非整数或越界 ⇒ 拒且点名 `offset` 与该段总行数。复现 = 按上一次回执的 `offset: b+1` 续读，而两次调用之间同一份批档被 `edit` 删短或 `close` 后重开；静默回空窗口与「这段读完了」同形。
  - `batchBrief` 非字符串 ⇒ TypeError 点名它。复现 = 新参数位次（紧跟 `documents` 的第 6 位）错一格，直呼点把 `paths` 数组传进这一格；不抛就把数组拼进提示词。
- 段号与越界：`segment` 走与 `append` ∥ `edit` ∥ `status` 同形的段号谓词（那枚三行谓词在 `batch-record-write.mjs` 与 `batch-lifecycle.mjs` 各有一份副本，取其一、不造第三种；`§2` 与 `2` 同值），取不到即拒并点名 `segment`，不回退成整档；`offset` 必须是 ≥ 1 的整数且不超过该段正文行数，越界或非整数即拒并点名 `offset` 与该段总行数。契约 = `docs/core/design/BATCH-RECORD.md` §4.25「段号与 `offset` 的取法」。
- 无 `segment` ⇒ 段索引：档头区（编制 ∥ 台账 ∥ 批起 sha）+ 逐段一行（状态词 ∥ 正文行数；取不到状态行写「无状态行」）+ 尾行（绝对路径 ∥ 下一次调用的形）。
- `segment` + `offset`（1 基，段体首行 = 1）⇒ 首行回执 `§N · 行 a-b / 共 T`，其下窗口正文；未完则尾行给 `offset: b+1`。
- 段界与状态词判据同源：段体行集 = `sectionBodyLines`（住 `batch-segment-vocab.mjs`，段界判据 `sectionHeaderRe` + `/^## §\d/gm` 就在那份实现里）· 逐段状态词 = `readSectionStatusWord`（`§4` ∥ `§6` 字面「无状态词」，取不到写「无状态行」）· 判空 = `sectionContentState`。零新解析器。

**② 评审侧批档简报**

- 一次算、两处消费（与 `boundBatchDoc` ∥ `writesSection3` 同款）：`advisor/run.mjs` 在 `boundBatchDoc` 之后取 `batchBrief = buildBatchBrief(boundBatchDoc)`（未绑定 ⇒ 空串），同一值喂 `prepareAdvisorMessages` 与 `buildPinnedBrief`。
- 传递：`thincoder-core/advisor.mjs` 的 `prepareAdvisorMessages` 透传；`advisor/messages.mjs` 的 `buildAdvisorUserMessage` ∥ `buildAdvisorUserMessageInner` 接一个**必填**参数（与 `writesSection3` 同款：签名不给默认值，非字符串即抛 TypeError 并点名 `batchBrief`）。未绑定 ⇒ 调用方传空串，块不出现——空串是调用方算出来的结果，不是签名替他选的默认。
- 参数位次紧跟 `documents`（第 6 位）：直呼点只需补一个空串，`paths` 及其后各参随之后移一位。
- 直接调用点的连带改动：`test/integration/review-standards-injection.test.mjs` 有一处直呼 `buildAdvisorUserMessage`，实参只到第五个（`agent, null, "design", null, [<评审档相对路径>]`）——该处补一个空串即齐；用例标题、夹具与断言都不动。`thincoder-core/advisor.mjs` 里 `prepareAdvisorMessages` 的两处调用按新位次补参。
- 块位次：对象声明（`buildObjectDeclarationBlock`）之后、`## Design Review` ∥ `## Review Scope` 之前——读者先拿到任务书与裁定的所在（§1），再读到被判的对象正文。
- 块内容 = `ADVISOR-GUARDS.md` §2.5 那三件 + 两句指令句；构建函数住 `agent-tools/batch-read.mjs`（读面的同一档：索引函数与简报函数同一把尺）。
- **读者用哪一件 `read`**：简报给的绝对路径由**文件读工具** `read` 打开，与 `batch read` 无关——工程设计轨的评审席拿不到批工具（`BATCH-RECORD.md` §4.3「工程设计轨拿不到，工具不存在，调用到不了写函数」），`batch read` 在那一路不存在。`ADVISOR-GUARDS.md` §2.5「读者据此 `read` 全文」的 `read` 是文件读工具，不是 `batch` 的动作名；两个 `read` 同字不同物。简报只输出路径与索引，不复制批档正文。§2.5 那句的措辞仍在冻结窗内，歧义本身报父侧（见「Leads」）。

**③ 子代理提示词的读档措辞**

- 已查：`thincoder-core/prompts/subagent-base.md` 全文只有父通道那一节，**无**读档措辞 ⇒ 不是落点（记在此，免得下一轮再查一遍）。
- 落点两处，各改它自己那句：
  - `thincoder-core/prompts/persona-eng-designer.md`「## What you receive, and when you bounce」首句——现文「You receive the whole batch record — §1 carries the main agent's rulings and they bind you, and §2 is your own pen — together with this batch's ledger entries, the owning board, and the round (initial / fix).」
  - `thincoder-core/prompts/persona-eng-coder.md` 首条——现文「The parent agent is the product manager and flow orchestrator: it hands you the batch record §2 as your task book (design-doc references, file list, acceptance criteria) and the design token; the design document itself is authored by eng-designer. Your role is implementation.」
- 两句落的是 §1「上抛一」那段措辞，逐字不改（D1：提示词正文由主 agent 供，eng-coder 落笔）：批档住在过程档根下，`grep` ∥ `glob` ∥ `ls` ∥ `tree` 默认排除、要带 `includeProcessDocs: true` 才取回，`doc_search` 不入索引，`read` 无此限，**空结果 ≠ 档不存在**，现文按 `batchDoc` 路径直读。
- 设计档落点 = `BATCH-RECORD.md` §4.5 判读表新增「子代理自身提示词」一行：读者 = 两个工程席位，规则只能落在各自 persona 里（`subagent-base.md` 是为三者共用而写的，写在那里就同时进了 explore ∥ plan 的读者）。

### 受影响文件（机读清单）

```
| 档 | 分拆方案 |
|---|---|
| thincoder-core/agent-tools/batch.mjs | — |
| thincoder-core/agent-tools/batch-read.mjs | — |
| thincoder-core/advisor.mjs | — |
| thincoder-core/advisor/run.mjs | — |
| thincoder-core/advisor/messages.mjs | — |
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/persona-eng-coder.md | — |
| thincoder-core/prompts/knowledge/tool-batch.md | — |
| thincoder-core/prompts/knowledge/tool-batch-review.md | — |
| thincoder-core/prompts/knowledge/tool-batch-eng-designer.md | — |
| thincoder-core/prompts/knowledge/tool-batch-eng-coder.md | — |
| test/integration/review-standards-injection.test.mjs | — |
| docs/batches/2026-11-21-batch-read-and-review-context.test.mjs | — |
```

**档位结论（改动前实测，`countContentLines`，量的是盘上此刻）**：

| 档 | 内容行数 |
|---|---|
| `agent-tools/batch.mjs` | 280 |
| `agent-tools/batch-read.mjs` | 36 |
| `advisor.mjs` | 271 |
| `advisor/run.mjs` | 211 |
| `advisor/messages.mjs` | 360 |
| `prompts/persona-eng-designer.md` | 135 |
| `prompts/persona-eng-coder.md` | 88 |
| `prompts/knowledge/tool-batch.md` | 82 |
| `prompts/knowledge/tool-batch-review.md` | 15 |
| `prompts/knowledge/tool-batch-eng-designer.md` | 17 |
| `prompts/knowledge/tool-batch-eng-coder.md` | 16 |
| `test/integration/review-standards-injection.test.mjs` | 333 |
| 批次单测档 | 本批新建 |

**档位结论按文件与函数两级判**——`CODE-TIER.md` §3 的口径是「先检查函数，再检查文件。文件较短不能豁免函数」，只报文件行数不构成档位结论。

文件级：无档越过 500 行设计时线，故机读清单第二列全为「—」；最大者 `messages.mjs` 加本批新增的拼接后仍在 400 上下，离 800 收口线远。核法 = `countContentLines(readFileSync(<path>, "utf8"))`（`thincoder-core/agent-tools/batch-tier-gate.mjs`——它量的是文本，直接喂路径回 `1`，不算读数）。

函数级（改动前实测，逐档取最长函数）：`buildAdvisorUserMessageInner` 207 行、`runAdvisorReview` 108 行、`fullParameters` 86 行、`prepareAdvisorMessages` 77 行、`batchTool` 75 行、`listBatchRecords` 15 行、`buildPinnedBrief` 12 行——均低于 300 行的函数线，无档需要函数级分拆。

本批的批档简报构建独立成 `buildBatchBrief` 住 `batch-read.mjs`；`buildAdvisorUserMessageInner` 只多一处字符串拼接，不往那只 207 行的函数里加块构建逻辑。

核法 = 逐档取 `function <name>` ∥ `const <name> = (` 起头行，花括号配平到闭合行计数；读数由一段 node 扫描脚本产出，脚本随批不留。

**描述面本批落（§1「上抛二」的延后已解除）**：另一实例（pid 19376）答复不再动 `tool-batch.md` 与四份 `tool-docs/batch*.md`，父侧同轮裁定三份 profile 知识档一并纳入。落盘面 = `prompts/knowledge/` 四份；四份 shell 逐份实读后不改（只有标题行加知识锚，无正文可落）。落法见「机制设计」①的描述面三条——追加、不回退对方的 `38a8c465` ∥ `c3ecf83c`，句子写成按句照做即可拿到结果。

四份 `thincoder-core/tool-docs/batch*.md` 本批不动，理由在「不在本批」：它们只有标题行加一条 `{{knowledge:…}}` 锚，没有可落的正文。

工具在、描述里没有那个动作，读者就照描述去用它做不到的事；schema 与四份知识档现在同笔改，这一处不再留半句。

### 验收对照

需求条目逐条对回（判读者 = 设计评审 + §5 单测）：

| 条目 | 判据（读者可判） |
|---|---|
| 1 | 全量面与三份 profile 描述档都能调 `read`；无 `segment` 回索引、有 `segment`+`offset` 回窗口（窗口至多 200 行，未完给下一 `offset`）；`segment` 无 `offset` 被拒且拒文点名 `offset`；未知段号、非整数或越界 `offset` 被拒且拒文点名 `segment` ∥ `offset`；已收口档读得到；未绑定的子代理被拒；四份知识档写出 `read` 与 `offset`，三份 profile 首句的动作计数与 `PROFILE_ACTIONS` 格数一致；对方三处改动（`38a8c465` ∥ `c3ecf83c` 的 `tool-batch.md` 两处 ∥ 三份 profile 的 A1）仍在盘上 |
| 2 | 绑定批档的评审消息里有 `## Batch record` 块（绝对路径 + 档头区三行 + 六段各一行）；压缩后定锚简报里同一块仍在；未绑定的代码评审没有这块 |
| 3 | 两份 persona 的读档句在盘上点到 `includeProcessDocs: true` 与「空结果 ≠ 档不存在」；`BATCH-RECORD.md` §4.5 表含该行且表前计数词与行数一致 |

**集成 Δ**（对 `test/RTM.md`）：改写 `none` · 删除 `none` · 新增 `none`。理由：交付件是工具动作、提示词措辞与一条评审消息块，业务可观察断言不随之改变；工具面批走代码轨评审，不占集成用例面。

既有档 `test/integration/review-standards-injection.test.mjs` 只补一处直呼实参（新参数必填），用例标题、夹具与断言不动，不算用例改写。

**单测**：`docs/batches/2026-11-21-batch-read-and-review-context.test.mjs`（随批，收口删）。必覆盖的拒面两条：`segment` 给出而 `offset` 缺失 ⇒ 抛出且 `message` 含 `offset`（拒因点名被替换的参数）；`batchBrief` 非字符串 ⇒ `buildAdvisorUserMessage` 抛 TypeError 且 `message` 含 `batchBrief`。

### 关键决策（与试过而否掉的路）

- **`read` 不加 `path`**：给了就是一条子代理读别批的通道，而 §4.2 的绑定正是「多批并发不串档」那一处判据；读比写安全，但把「目标从绑定来」劈成两条规则，以后每改一次绑定都要看两处。否掉。
- **评审简报给路径与索引，不把正文塞进提示词**：正文每轮重发、随实施增长；路径 + 索引是常量大小。持久面在 `ADVISOR-GUARDS.md` §2.5。
- **不扩 `documents`**：`documents` 是评审对象清单，放进去等于把过程记录变成被判的档。理由在 §2.5。
- **改提示词而不改检索默认**：过程档默认排除是别的机制的正确行为（过程记录不是设计依据），改默认会把它们塞回每一次 `grep`；教读者带参数是更窄的一刀。
- **读域不跟段写权走**：跟了之后 eng-designer 读不到 §1 的裁定与 §5 的实施记录，而它正是要判这两处是不是被满足。

### Leads

- `ADVISOR-GUARDS.md` 现有三处把「评审文档路径与受理」写作 §12，该节现为 §10：`agent-tools/advisor.mjs` 头注释、`agent-tools/review-facts.mjs`（两处）、`test/integration/review-doc-scope.test.mjs`。先于本批的引文漂移，不在本批改动面，本批只避开它。
- 另一实例（pid 19376）已答复不再动本批那四份知识档；`#2610` 的「邻句扫描剩 19 档」暂缓到本批收口后，届时它读改完后的版本再扫，发现的问题只上抛、不自己动手。
- `prompts/knowledge/tool-batch.md` 至今没有 `check` 的动作条目（现文列 create ∥ attach ∥ append ∥ edit ∥ status ∥ close ∥ supersede）。先于本批，不在本批改动面：本批只按裁定补 `read`。
- §1「#23 三条上抛的处置 → 上抛一」写条目③ 的落点是「`ADVISOR-GUARDS.md` §4.5 判读表新增第 8 行」；该档没有 §4.5，判读表在 `BATCH-RECORD.md` §4.5，第 8 行已按 §2 落盘。这句出在 §1（主 agent 的笔），不在我的段，本批不改它，报给父侧。
- 派单文件清单声明了 `agent-tools/advisor.mjs` ∥ `agent-tools/advisor-async.mjs`，§2 的机读清单没有列：这两档的 `batchDoc` 值已随 `callbacks.batchDoc` ∥ 条目 `batchDoc` 逐笔传到 `advisor/run.mjs` 的 `boundBatchDoc`，本批不动它们。
- **需求档一处缺口，待主 agent 落笔**：`docs/core/requirements/ENGINEERING-MODE-V2-SPEC-BATCH-SEGMENT.md` §② 3 现文「**batch 工具**：create、attach、append、edit、status、close、supersede、check。」与 §④ `AC-M3-10`「close、status、supersede、补关和 check 的台账结果可验证」都不含 `read`。`read` 落地后这两句与本批设计不一致；需求档不是我的笔，按 D11 点名原句报父侧。
- **评审 🟡7 的另一半落在冻结档里**：`ADVISOR-GUARDS.md` §2.5「读者据此 `read` 全文」与批工具动作名 `read` 同字不同物，歧义在 §2.5 那一句本身。设计档评审后冻结（改则作废 token），本批只在 §2 ② 定下读法（那一路的读者用文件读工具）；§2.5 的措辞调整报父侧，由下一轮碰到该节时按同一条读法改词。
- **评审 🟡2 与 🟡6 的验收面缺口**：`ADVISOR-GUARDS.md` §9 没有本机制的验收行，需求档 `AC-M3-13`「冻结档可读，零写盘」在需求档内也没有反向指针。两处都在冻结窗内或非本席的笔，本批按主 agent 裁定记档，不落字；本批验收由 §5 单测与 §6 收口读数承担。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | requirement §② 3 "**batch 工具**：create、attach、append、edit、status、close、supersede、check。" vs §④ `AC-M3-13` "只给 action 时 read 返回段索引" |
    | 2 | 🟡 | New | `ADVISOR-GUARDS.md` §9 "压缩定锚与 Approval Signal。" vs `BATCH-RECORD.md` §4.8 "check 与 read（段索引 ∥ 窗口 ∥ 缺 `offset` 的拒面 ∥ 已收口档可读）" |
    | 3 | 🟡 | New | §2 "**无档越过 500 行设计时线**，故机读清单第二列全为「—」" vs `CODE-TIER.md` §3 "先检查函数，再检查文件。文件较短不能豁免函数" |
    | 4 | 🟡 | New | §2 "执行体：住现成叶档 `agent-tools/batch-read.mjs`（现只导出 `listBatchRecords`；不新建第三档）。" — no `existing:` / `none found:` / `existing but unusable:` line |
    | 5 | 🟡 | New | §2 has no survey line; the only one is §1 "库外 = B 类：改动面 = `agent-tools/batch.mjs`、`agent-tools/advisor.mjs`、`agent-tools/advisor-async.mjs` 与对应设计档；外部断言 = 零。" |
    | 6 | 🟡 | New | `AC-M3-13` "冻结档可读，零写盘" vs §2 item 1 "已收口档读得到；未绑定的子代理被拒" |
    | 7 | 🟡 | New | §2 "**集成 Δ**（对 `test/RTM.md`）：改写 `none` · 删除 `none` · 新增 `none`。" vs `test/rtm/batch-ledger.md` CLI 24 節注 "→ 评审消息组装面" and 27-2 "评审员工具表含 `batch`（请求体 `tools` 里有该名）" |
    | 8 | 🟡 | New | `ADVISOR-GUARDS.md` §2.5 "解析后的绝对路径——读者据此 `read` 全文。" vs `BATCH-RECORD.md` §4.25 "`read` 是六段的只读通道" and §4.3 "工程设计轨拿不到，工具不存在，调用到不了写函数。" |
    | 9 | 🟡 | New | `BATCH-RECORD.md` §4.5 row 8 "两句写同一条：批档住在过程档根下" vs `ADVISOR-GUARDS.md` §2.5 "读它的时候，检索面那句真话同时给出" |
    | 10 | 🟡 | New | §4.25 "默认值会替调用方选起点，错的那一次静默从中间读，而读者看不出少了半段。" · §2.5 "非字符串即抛 TypeError 并点名它。" |
    | 11 | 🔵 | New | §2 "**档位结论（改动前实测，`countContentLines`，量的是盘上此刻）**" vs `CODE-TIER.md` §2.2 "行数不写进过程记录，由收口面自己读盘量。" |
    | 12 | 🔵 | New | `ADVISOR-GUARDS.md` header "勘察证据：已读当前 advisor 工具描述、评审需求与路径规则。相关 = 启动顺序、受理面、凭证和失败回执。" |
    VERDICT: pass
    计数：🔴 0 · 🟡 10 · 🔵 2 · 未标 0

### 轮次 2（评审子代理）

| # | Severity | Status | Evidence |
|---|---|---|---|
| 1 | 🟡 | New | `thincoder-core/advisor.mjs` "const followUp = buildAdvisorFollowUp(agent, prior, scopeFiles, object)" — that builder has no `batchBrief`; vs `ADVISOR-GUARDS.md` §2.5 "触发面：`batchDoc` 已绑定时两轨都带" |
| 2 | 🔵 | New | `thincoder-core/agent-tools/batch-read.mjs` "if (segRaw === undefined || segRaw === null) return renderIndexReceipt(abs, src)" — `offset` alone is silently dropped |
| 3 | 🔵 | New | `thincoder-core/agent-tools/batch.mjs` "a window carries at most 200 lines and the receipt names the next offset" vs `batch-read.mjs` "export const READ_WINDOW = 200" |
| 4 | 🔵 | New | `thincoder-core/advisor/run.mjs` "const batchBrief = buildBatchBrief(boundBatchDoc, agent.cwd)" — evaluated above the `try` that owns every failure conclusion |

VERDICT: pass
计数：🔴 0 · 🟡 1 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

- 用户于 2026-11-21 16:51 授权「自动跑完」：本批 #2616 全流程（评审 → 修 → 实施 → 验证 → 收口）一次跑完，不逐步请示。
- 该授权同时批准了评审通过的设计方案，实施在同一授权下派出，未另索取一次批准。
- 范围：仅本批 #2616。#2617 已独立收口，不在授权范围。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 本批落点（逐条对回 §2「验收对照」）

| 条目 | 落地 | 判据 |
|---|---|---|
| 1 | `batch` 新增只读动作 `read`：全量面与三份 profile 面都可调；无 `segment` ⇒ 段索引（档头三行 + 逐段一行 + 尾行给绝对路径与下一次调用的形）；`segment` + `offset` ⇒ 段窗口（`§N · 行 a-b / 共 T`，1 基、段体首行 = 1、`READ_WINDOW` = 200、未完给下一 `offset`）；两条拒面各点名参数 | 单测 14 例全绿；`doc_check(mode:"gate")` = PASS |
| 2 | 绑定批档的评审消息带 `## Batch record` 块：绝对路径 + 档头三行 + 六段各一行 + 两句指令句；块位次在对象声明之后、`## Design Review` ∥ `## Review Scope` 之前；同一值喂 `prepareAdvisorMessages` 与 `buildPinnedBrief`；未绑定 ⇒ 空串、块不出现 | 单测「评审消息：简报块在对象声明之后…」＋「批档简报：绑定 ⇒ …；未绑定 ⇒ 空串」 |
| 3 | 两份 persona 各带读档句（`includeProcessDocs: true`、`doc_search` 不入索引、空结果 ≠ 档不存在、按 `batchDoc` 直读）；4 份 `knowledge/tool-batch*.md` 带 `read` 与 `offset`，三份 profile 首句计数改「Three write steps」并另起读面一句 | 逐档实读；审计逐字比对 |

### 改动面

- `thincoder-core/agent-tools/batch-read.mjs`：新增 `READ_WINDOW` ∥ `batchRecordIndex` ∥ `batchSectionWindow` ∥ `readBatchRecord` ∥ `buildBatchBrief`；`listBatchRecords` 未动。段界与状态词全部复用 `sectionBodyLines` ∥ `readSectionStatusWord`，零新解析器。
- `thincoder-core/agent-tools/batch.mjs`：动作 enum ∥ 动作说明 ∥ `PROFILE_ACTIONS` ∥ profile 动作说明 ∥ 两处 `segment` 说明 ∥ `offset` 新格（`fullParameters().properties` + `PROFILE_PROPS`）∥ `case "read"` ∥ `default:` 拒文 ∥ 两处头注释。
- `thincoder-core/advisor/messages.mjs`：`buildAdvisorUserMessage` ∥ `buildAdvisorUserMessageInner` 第 6 位（紧跟 `documents`）新增必填 `batchBrief`，非字符串抛 TypeError 并点名；块在对象声明之后入列。`advisor.mjs` 的 `prepareAdvisorMessages` 同一位次透传；`advisor/run.mjs` 在 `boundBatchDoc` 之后算一次，喂用户消息与定锚简报两处。
- 提示词 6 档：`persona-eng-designer.md` ∥ `persona-eng-coder.md`（§1「上抛一」那段逐字，按一句一行排）；`knowledge/tool-batch.md` 补 `read` 一条；三份 `knowledge/tool-batch-<profile>.md` 首句与读面一句。
- `test/integration/review-standards-injection.test.mjs`：唯一一处直呼 `buildAdvisorUserMessage` 补第六参空串；用例标题、夹具、断言未动。
- `docs/batches/2026-11-21-batch-read-and-review-context.test.mjs`：本批单测（收口删）。

**清单外改动（1 档）**：`thincoder-core/agent-tools/batch-lifecycle.mjs` —— `segmentNumber` 加 `export`。理由：§4.25 要求 `read` 的段号走与 `append` ∥ `edit` ∥ `status` 同形的谓词、「取其一、不造第三种」，该谓词只有 `batch-record-write.mjs` 与 `batch-lifecycle.mjs` 两份私有副本，而 `batch-read.mjs` 已 import 后者；加 `export` 是取其一的最小改法。语义零改。

### 决定披露（与 §2 行文的差异，逐条给理由）

- **`buildBatchBrief(batchDoc, cwd)` 取两参**，§2 行文写作 `buildBatchBrief(boundBatchDoc)`。理由：块内第一件是「解析后的绝对路径」，解析基准是必需操作数，签名不给默认值（默认值会替调用方挑基准，错了就是别人的档）。行为与 §2 ② 的四条要求（启动时点算一次、未绑定空串、同一值两处消费、绝对路径）一致。
- **`readBatchRecord` 的签名保留 `{ args, ctx, review, pickTarget }` 而只消费 `pickTarget`**（形与 `checkBatchRecord` 同款）：`path` 的子代理拒面与绑定 ∥ 在飞 ∥ depth-0 的分流都在 `pickTarget` 里，执行体不再复判一次（D-BR21 一处判据）。
- **索引与窗口的行数同源**：都取 `sectionBodyLines` 的行集，故 `offset: 1` 的首行是该段的状态行，段尾空行也计入「共 T 行」。理由：§4.25 要求两处不各数一次；行数若与前缀过滤各算一套，`offset` 续读会错位。
- **profile 面 `segment` 说明同步补 `read`**：§2 列了这两处（profile 面 ∥ 全量面），两处都改，否则 profile 的 `segment` 仍说「只服务写动作」。
- **窗口长度在 `batch.mjs` 的描述串里按 §2 写作字面 `200`**（代码常量在 `batch-read.mjs`）。评审 🔵3 指出契约值因此有两处；不改的理由是 §2 把这两句定成了字面描述面，改成插值属设计面改动，报父侧定。

### 自检与评审（轮次与终态）

- **内部分歧审计（explore，只读）1 轮**：3 条验收行全部判为已覆盖；机制 9 组逐组比对，无 PARTIAL、无 SILENT-SIMPLIFICATION、无清单外未披露改动；唯一偏离 = §2「机制设计 ①」里「`"2段"` 属段号取不到」这半句与共享谓词不符（`segmentNumber("2段")` 解出 2），代码按 §4.25「同一条谓词」实现，未改代码，按落地核对记在下面。
- **内部代码评审（advisor type=code，绑定本档）1 轮**：🔴 0 · 🟡 1 · 🔵 3，`VERDICT: pass`；评审轮次块已 append 进 §3。四条处置：🟡1（代码轨第 2 轮起 `buildAdvisorFollowUp` 不带简报）是设计面缺口——§2 只点名两个消费者，实施照做，报父侧定是否补；🔵2（`offset` 单给被忽略）——加拒分会新增一条 §2 没有的拒绝分支，按「无场景的分支不加」不动；🔵3 见上；🔵4（`buildBatchBrief` 的读不到抛在 `try` 之外）——§2 明写它「在 `boundBatchDoc` 之后」算，移进 `try` 属改设计面失败分类。四条均为可选，无 must-fix。
- **修正轮：0**（审计与评审均未产出必须改的代码项）。
- **终态：clean**。

### 单测与读数（收口删）

- 本批单测档 `docs/batches/2026-11-21-batch-read-and-review-context.test.mjs`，`node --test` 14 例通过、0 失败。
- 两条必覆盖拒面的失败侧读数（先看它红、再看它绿）：`readBatchRecord({args:{segment:"§2"}})` ⇒ Error，`message` 含 `offset`；`buildAdvisorUserMessage(agent, null, "code", null, null, ["a.mjs"], ["a.mjs"])` ⇒ TypeError，`message` 含 `batchBrief`。另覆盖：无 `segment` 回索引（含绝对路径与下一次调用的形）、窗口首行 `§2 · 行 1-N / 共 T`、200 行窗口与下一 `offset`、未知段号点名 `segment`、`offset` 0 ∥ 越界 ∥ 1.5 ∥ "2" 点名 `offset` 与总行数、已收口档可读、绑定席位可读且零写盘零 `_batchWrites`、未绑定子代理被拒、两个面都带 `read` 且 profile 面带 `offset`。
- 既有面回归：11 份 `test/integration/batch-*.test.mjs` 67 例全绿；`review-doc-scope` ∥ `advisor-record-gate` ∥ `advisor-guard-reminder-cap` ∥ `advisor-timeout-hot` ∥ `acp-bridge-batch-outcome` ∥ `changed-surface-per-batch` ∥ `edit-batch-entry-outcome` 22 例全绿；`review-standards-injection` 7 例全绿。
- 集成 Δ：改写 none · 删除 none · 新增 none（交付件是工具动作、提示词措辞与一条评审消息块，业务可观察断言不随之改变）。
- `doc_check(mode:"gate")`：PASS（首轮 3 条超长命中——三份 profile 知识档的读面段 332 ∥ 318 ∥ 313 字，按句断行后复跑 PASS）。

### 落地核对

- `docs/batches/2026-11-21-batch-read-and-review-context.md` §2「机制设计 ① …每条拒绝分支带场景」第 2 条，原句逐字：「段号取不到 ⇒ 拒且点名 `segment`，不回退整档。复现 = `batch({"action":"read","segment":"§7","offset":1})`（六段之外）或 `"2段"`；」——代码 `segmentNumber("2段")` 解出 2（与 `append` ∥ `edit` ∥ `status` 同一条谓词，§4.25 指定的那一份），故 `"2段"` 不是「取不到」的复现，真实复现只有 `"§7"` 一例。代码按 §4.25 实现，未改代码；这句是否收窄属设计席的笔。
- 设计档（`BATCH-RECORD.md` ∥ `ADVISOR-GUARDS.md`）未发现被本次落地写假的句子。

## §6 验证与收口（父代理）

### 父侧验收读数

| 项 | 命令 | 结果 |
|---|---|---|
| 批次单测 | `node --test docs/batches/2026-11-21-batch-read-and-review-context.test.mjs` | 14 tests / 14 pass / 0 fail |
| 集成（本批改动） | `node --test test/integration/review-standards-injection.test.mjs` | 7 tests / 7 pass / 0 fail |
| 文档门 | `doc_check mode=gate` | PASS |
| `batch read` 段索引 | 直接调 `readBatchRecord`，真档 | 六段逐行在场，§1 81 行、§2 181 行、§3 38 行、§4 1 行、§5 52 行、§6 1 行 |
| `batch read` 段窗口 | 同上，`segment:"§5", offset:1` | 首行 `§5 · 行 1-52 / 共 52`，`READ_WINDOW` = 200 |
| 拒面 | 同上，`offset` 缺省 ∥ `offset:0` | 两处均拒并点名（缺省点 `segment` 与 `offset` 的关系；`0` 点名合法区间 ≤52） |
| 对方 A1 改动未被回退 | 三份 profile 档按 `进行中` 检索 | 三份各一处 `进行中 (in flight) or …(that section's done word)` 全在 |

### 落地核对

- 需求 §② 3 工具清单含 `read`；AC-M3-13 逐条对上：段索引、窗口与行范围回报、`offset` 三种拒、冻结档可读零写盘。
- 设计 §4.25 两种调用形、`READ_WINDOW` 200、`offset` 1 基无默认、判据同源 —— 实施按既有解析器复用，未另写一套。
- 设计 §2.5 批档简报进评审消息：实现为 `## Batch record` 块，挂 `boundBatchDoc`。
- 两份 persona 各一段教 `includeProcessDocs`。
- 四份 `knowledge/` 档：`tool-batch.md` 在对方最新正文上追加，未覆盖其机检门与 `status` 两处改动；三份 profile 档把首句限定为 `Three write steps`，`read` 另立一句，与代码四格一致。

### 实施席上抛的三条处置

| # | 上抛 | 裁决 |
|---|---|---|
| 1 | §2 例句写「`2段` 非法」，与共享谓词不符 | 记档：§2 例句措辞不精确，代码取共享谓词为准，不影响行为 |
| 2 | 需求档 §② 3 与 AC-M3-10 仍缺 `read` | Not an issue：盘上第 13 行已含 `read`，AC-M3-13 已单立；AC-M3-10 讲台账结果，`read` 不产生台账事务，不应并入 |
| 3 | 代码轨第 2 轮起丢简报块 | 记档：属评审侧既有行为，本批按设计落在首轮；续轮行为待下一批 |

### 评审遗留（收口结算）

设计评审 9 🟡 + 3 🔵 中，同轮已修或判 Not an issue 的见 §1 裁决表。结转记录：🟡2 `ADVISOR-GUARDS.md` §9 无本机制验收行、🟡6 AC-M3-13「零写盘」无独立验收、🟡8 载体表未登记评审消息载体、🔵10 行数读写与 CODE-TIER §2.2 张力、🔵11 勘查证据行未跟 §2.5、🔵12 集成 Δ 未点 CLI 24/27-2；另 `#38` 上抛的两块文档重复写同一检索面规则（与 D2 相抵）、`§1` 与 `§3` 编号错位。

### 台账

- `#2616` 结算为已核销。

### 本批新债

无。对方 `#2610` 剩 19 档邻句扫描，扫到本批新写的句子若发现问题会上抛，届时另立小批。
