# 2026-11-18 · advisor 结算块写入时机
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 来源 = 用户 2026-11-18 13:51「那这个问题是不是应该改提示词？让advisor和主agent能够正确的处理这件事儿？而不是让这种问题一再发生？」→ 13:59「开工」。
> 台账 = #2531（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-18
批起 sha = 976bfa2e6a631fbfcf5fcebb6496d178da0a0522
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 需求

评审席写报告时，盘上必然还没有 §3 块——因为结算块是在报告送达之后才写入的。它读不到这个时机，于是每轮报「§3 not written」；主 agent 又把这句关于**自己席位能力**的自述，当成关于**产物状态**的读数，两次据此误判批档链条是否完整。

用户原话：「那这个问题是不是应该改提示词？让advisor和主agent能够正确的处理这件事儿？而不是让这种问题一再发生？」

### 已定决定

- **已定决定**：`advisor-design.md` 与 `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md` 的 §3 段，按下列三段定稿文字替换（用户逐轮改定，措辞不得再改）——① 「§3 由结算写入：你的报告送达后，平台按报告里的 VERDICT 行自动写入。」② 「因此你写报告时，批档上必然没有这一块——这个空是预期状态，不是读数，§3 一个字都不用提。」③ 「下一句『If the write does not land → say "§3 not written"』只对持有 `batch` 工具的席位成立；没有工具就没有『写失败』，不能拿它来描述自己。」 · 用户原话：「你只说时间，也没告诉他谁会写啊！」「『既不由你写，也不由主代理写』这几个字就是多余！」 · 时间：2026-11-18 13:59

### 调研

- 库内 = 已查：`grep -rn "say nothing about §3" thincoder-core/prompts` → 命中 4 档（`advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`）；另 `persona-engineering.md` 有「reports none」、`knowledge/tool-batch.md` 有「reports no missing entry」。**规则本身已写五处，缺的是「谁写、何时写」。**
- 库外 = B 类：改动面 = `thincoder-core/prompts/` 下的提示词文本；外部依赖面 = 零，外部断言 = 零。

### 本轮范围与边界

- **改动面**：上述四个 `advisor-*.md`。`knowledge/tool-batch.md` 是否同拍（D11 同轮改齐）由设计席判定并写明理由。
- **验收（可失败）**：改完发一次真实设计评审，其报告正文中**不出现**「§3 not written」这五个字。出现即未改对。
- **不许碰**：设计档 ∥ 需求档 ∥ 其他批档（含 `2026-11-16-release.md` ∥ `2026-11-16-anchor-debt-repair-retire.md` ∥ `2026-11-17-context-usage-reading.md`）。批档之间不互相引用。

### 裁定：`messages.mjs` 纳入本批（2026-11-18 14:14 · 本席定，用户 14:03「继续」覆盖）

设计席 §2 定稿时按「仅四档 + `knowledge/tool-batch.md` 不改」处理，并在报告里上抛了一条：`thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock` 对**每一次**设计评审无条件注入「Put that same verdict line … inside the text you append to the batch record's §3 (`batch append`)」，而工程设计轨的评审席**没有 `batch` 工具**。

**裁定 = 纳入。** 理由三条：

- **同一缺陷的第二载体，不是新范围**：`docs/core/design/BATCH-RECORD.md` §4.5 已立判据——「一句给评审席一个 `§3` 写口的句子，只在代码轨与普通模式下成立；写成无条件形，读者照它去 `append`，落不成还要报一句『§3 not written』——把一件本来正确的事报成失败」。本批是**代码追上设计档**，设计档不动。
- **不纳入则 §1 验收掷硬币**：验收是「一次真实设计评审的报告里不出现『§3 not written』」。提示词说「你没有这件工具」，运行期注入仍在教它 append，这条验收就不是能红的判据。
- **D11 要求同轮改齐**：一条规则几层载体，漏一层就等于没改——读者会在运行期消息里读到旧指令。

**施工要求（修复轮照此写进 §2）**：

- **两处调用点都要判轨**：`buildAdvisorUserMessage` 的设计分支 ∥ `advisor/run.mjs` 的 `buildPinnedBrief`。只改一处等于没改，另处仍会把无条件句送到评审席。
- **连带五面**：受影响文件机读清单加 `thincoder-core/advisor/messages.mjs` 一行（行数用量法现取）· 本轮范围与边界列进该档 · 档位表行 · 批内单测档（判判轨函数而非整条消息）· 六面表第七行。
- **`knowledge/tool-batch.md` 维持不改**：设计席已给出依据（那两句已带轨限定，其读者是派单的主 agent 不是评审席）。该理由要写进 §2，使「不改」是裁定而非漏项。

### 更正：`BATCH-RECORD.md` §4.5 六面表要加第七行（2026-11-18 14:38 · 前一条「设计档不动」作废）

前一条裁定写「设计档不动」，与同一段的「六面表第七行」相抵。**是我写错了**，以本条为准。

**读表后的依据**：`docs/core/design/BATCH-RECORD.md` §4.5 表上方写着「每一面的处置由『谁读得到这份档』推，不由『这句话真不真』推：同一句无条件的话，读它的人手里有没有那件工具，处置就不同」。表逐行枚举的是**载体**，一行一个载体加它的判读。

- `messages.mjs` 的 `buildDesignApprovalBlock` 是同一句无条件话的**又一个载体**，且六行没有一行盖得住它：第四行 `tool-batch-review.md` 只随**有工具的**评审实例发出，第五行是四份提示词档，而这段是**无条件**送给每一次设计评审的。
- 不加第七行，标题「六面」就是假枚举——D3：声明 N 项时，数与表要一起改。

**因此本轮要动的设计档只有一处**：`docs/core/design/BATCH-RECORD.md` §4.5。

- 标题「六面逐面判读」改「七面逐面判读」。
- 表补第七行：载体 = `thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`（设计评审的 Approval Signal 句）；判读 = 按轨分两支，有工具的轨（代码轨 · 普通模式）照写、落档失败要报，工程设计轨块由结算写、评审席无该工具，句内不得叫它 `append`。
- 表下「为什么写面表与 `§3` 规则要加限定、评审席侧说明不加」那段若与新行相抵，同轮改齐。

**连带**：受影响文件机读清单加 `docs/core/design/BATCH-RECORD.md` 一行；该档进本批改动面，**评审 `documents` 也要带上它**，否则这一行没人判。

### 裁定（2026-11-18 15:48）· 轮次 1 发现处置，派 fix 轮

用户 15:47 原话「剩下三条也都跑起来吧。」——覆盖本批全流程，评审与实施由本裁定直接推进，不再逐步等点头。

**逐条裁决**：轮次 1 的 9 条（🔴1 · 🟡6 · 🔵2）**全部接受**，本轮 fix 逐条改，不改裁定、不扩射程。评审的 Suggestion 列即修改意见，执行者 = eng-designer。

**本席已核的一处事实（设计席不许再凭记忆写）**：🟡2 说「`countContentLines` 在本仓 `*.mjs` 面取 grep 为空（该函数已不在仓内）」——盘上 `thincoder-core/agent-tools/batch-tier-gate.mjs` 有 `export function countContentLines(text) {`。按盘上写。

**🔴1 的处理方向**：提示词那句 consumers 声明（「advisor round-1 code review injection — self-contained, NOT part of the main assembly chain」）、§4.4「代码轨没有结算进场」、P2 ②「§3 一个字都不用提」三处互斥。取哪一侧由设计席按主线逻辑定，定完三处同口径——这是本批唯一阻断项。

**回报格式**：按发现编号 1..9 逐条报「编号 → 改动（档路径 + 原句/新句）」，不合并、不略号。

**本轮不做**：
- 不动任何代码档（`.mjs`）——本轮纯粹是设计档修正
- 不新增验收项、不改 §2 验收对照表的行数
- 不处理评审未提的改进建议（不自加）
- 不动 `docs/RELEASE.md` ∥ `docs/README.md` ∥ `docs/core/design/DOC-DISCIPLINE.md`（那是另两批的面）

### 裁定（2026-11-18 15:55）· 段首括注同轮改，纳入本批

设计席 15:48 修复轮上抛的那条，用户 15:53 裁「同轮改了」，本席据此定：

**处置**：`(when this review carries a bound batch record)` 这处条件括注在本批改，不另立批次、不留残余。四处同形档一并改——`thincoder-core/prompts/advisor-design.md`、`advisor-round1.md`、`advisor-round2.md`、`advisor-round3.md` 的「## Batch-record §3 landing」段标题。

**为什么必须改**：括注把「绑定了批档」当成「写过 §3」的判据，而真判据是**模式 × 评审轨**（`docs/core/design/BATCH-RECORD.md` §4.3 / §4.4：结算写 §3 只在工程模式 ∧ 设计轨成立）。工程模式的设计评审**确实绑定了批档**，却没有批工具——读这句的人先在括注上判「适用」，翻到段尾才撞上「没有工具就写不进」，中间那几句职责话他得自己判该不该做。这正是本批要消灭的那种自相矛盾。

**改动形态**（设计席按此落，措辞可优化但支不变）：把判据从「有没有绑定」改成「这一支有没有 §3 写者」，即与 P4 已定的 `writesSection3 === true / false` 两支持同一判据、同一来源。支引句必须让**无写者那一支**在段首就知道「本段其余职责话不适用它」，而不是读到段尾自己推。

**回报格式**：按「括注 → 原句 / 新句（逐字）+ 档路径」逐处报，四处并列，不合并。

**本轮不做**：
- 不动 `advisor/messages.mjs` ∥ `run.mjs` ∥ `loop.mjs`——那是 P4/P5/P6 的面，实施席的笔
- 不改本批 §2 已定的 P1–P7 任何一条
- 不扩到 `knowledge/tool-batch.md`（D3 已判不改）

## 评审轮次 2 裁决（2026-11-18 23:00）

评审判 **changes-required**（🔴 2 · 🟡 9 · 🔵 3），其中本轮新增 🔴 1 · 🟡 3 · 🔵 1，前轮 9 条复核**全部 Fixed**。

### 🔴1 新句与 §4.4 说反了

| 出处 | 逐字 |
|---|---|
| §2 P4（设计轨新句） | 「a report that states no verdict, or states both, still yields no block」 |
| `BATCH-RECORD.md` §4.4 | 「判的是当前状态的评审都落一块」，`no-pass-line` ⇒ 「本轮无裁定行（评审未给出 VERDICT 行）」 |

**§4.4 说的是：没有 VERDICT 行时块照样落，只是裁定行写成恒定说明句。新句说：没有 VERDICT 行就什么都不落。**

病根：老句「refused before anything lands」讲的是 `batch append` 被工具拒——代码轨确实有那个工具，所以老句在代码轨是对的；搬到没有 append 的设计轨，就变成了一句关于**记录结局**的错话。

**后果是行为面的**：设计轨评审席照它读，会把「不写 VERDICT 行＝档上什么都没有」当成事实，而实际会落一块写着「本轮无裁定行」的块。**处置**：四档提示词里这句话按 §4.4 改，讲清「块照落、裁定行写成恒定说明句」。

### 🟡2–4

| # | 内容 | 处置 |
|---|---|---|
| 🟡2 | 分支判据不是同一个谓词。段首称「由有没有 `batch` 工具决定，与绑没绑批档无关」，但挂载规则是 `batchDoc && !(engineering && reviewType !== "code")`——**绑定是前置条件**；P4 的 `writesSection3` 只取后一半 | 把两处谓词写成同一条，标明绑定是前置条件 |
| 🟡3 | 集成零条**结论对、理由错**。§2 称 RTM 相关用例「也不断言评审实例的工具表」，而 `batch-ledger.md` 的 `27-2` 断的正是工具表（请求体 `tools` 里含 `batch`）。`27-2` 是本次重构的守护用例，设计没点名 | 点名 `27-2` 并写明它为何不受影响；理由按盘上实读改写，不复述 |
| 🟡4 | 「最近先例」缺先例批坐标、未写偏离理由。本批两处偏离：P6 新增 `loop.mjs → messages.mjs` import 边；P7 第七面偏离前六面判法 | 补先例批坐标与两处偏离的逐条理由 |

### 🔵 一条

「the two `batch` sentences of this section are not yours to run」——**「两句」在该档里数不出来**，同段提 `batch` 的不止两句。按实读改，不写数不清的数。

### 本轮不做

只修上述四条（🔴1 + 🟡2/3/4 + 🔵）。前轮 9 条已 Fixed，不重开。提示词正文与 `messages.mjs` 的改动属实施轮，本修补轮只改 §2 与设计档描述。

## 修补轮 1 裁决（2026-11-18 23:06）

五条全落盘，`doc_check` PASS，四处旧句全仓零命中。**五条全部接受**，处置按交付报告核过。

| # | 处置 |
|---|---|
| 🔴1 | P4 设计轨分支按 `BATCH-RECORD.md` §4.4 纠正：**块照落**，裁定行换成恒定说明句「本轮无裁定行（评审未给出 VERDICT 行）」；同段收尾改成「收窄的是写入者，不是判据，也不是块是否生成」 |
| 🟡2 | 两谓词合一为 `reviewHoldsBatchWrite(agent, reviewType, batchDoc)`，函数体 `!!batchDoc \&\& !(engineering \&\& reviewType !== "code")`；绑定成前置条件，值由 `runAdvisorReview` 算一次、经 `prepareAdvisorMessages` 透传 |
| 🟡3 | 零条集成的理由按实读改写，点名 `CLI 27-2` 并引其正反两半；原句「不断言评审实例的工具表」**删掉** |
| 🟡4 | 先例批坐标补两处（`2026-11-07-tool-face-review-route.md` §2 ∥ `2026-11-14-design-review-self-record.md` §2），两处偏离各写理由 |
| 🔵 | 「the two `batch` sentences」改成按实读的一句 |

**未做，属实施轮**：`messages.mjs` · `run.mjs` · `loop.mjs` · `advisor.mjs` 的代码改动与批内单测文件。

### 上报的一条：`buildDesignApprovalBlock` 的读者错位

`buildDesignApprovalBlock` 只在 `advisor/run.mjs` 的 `if (reviewType === "design" \&\& designToken)` 下注入。故设计档 §4.5 第七行与 §2 P4 那句「有工具的轨（代码轨 · 普通模式）」——**在代码轨上没有读者**，那个分支真正的读者是普通模式的设计评审。

**裁决：成立，但不进本批**——与本批四条不是一回事，混进来是扩范围。已记台账 #2554（条件型），归 #2531 收口后的下一批。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

### 本批条目（覆盖）

| # | 条目 | 依据／落点 |
|---|---|---|
| A | 四档 advisor 提示词「## Batch-record §3 landing」段：用户定稿三段 ①②③ 逐字落成**无 `batch` 工具那一支**，其前一句支引句指明该支读者；原「无工具则不写不报」句删除 | §1 已定决定 · `docs/core/design/BATCH-RECORD.md` §4.5 七面表「评审席自身提示词」行 · 见「关键决策 D9」 |
| B | 同段开头 `batch({action:"append", segment:"§3", text})` 的写入口按轨限定 | `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子……」那条判据 |
| C | 段内后文对被删句 `say nothing about §3` 的引用改锚为「§3 一个字都不用提」 | 删句即悬空引用（本席自查，本轮新增） |
| D | `knowledge/tool-batch.md` 同拍判定 = **不改** | 见「关键决策 D3」 |
| E | `thincoder-core/advisor/messages.mjs` 的 Approval Signal 句按轨分两支：写入口句只在持有批工具的轨成立 | §1 裁定 2026-11-18 14:14（纳入本批）· `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子……」条判据 · 见「机制设计 P4」 |
| F | 三处调用点同判轨：`buildAdvisorUserMessage` 的自愈尾包出口 ∥ 其设计分支注入点 ∥ `advisor/run.mjs` 的 `buildPinnedBrief` | §1 裁定「只改一处等于没改，另处仍会把无条件句送到评审席」· 见「机制设计 P5」 |
| G | 判轨谓词单源：批工具挂载判据与 Approval Signal 措辞共用一个谓词 | 见「关键决策 D6」· 见「机制设计 P6」 |
| H | 批内单测档 `docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs`：断言判轨谓词与两支措辞，不断言整条消息 | 见「测试覆盖」 |
| I | 设计档 `docs/core/design/BATCH-RECORD.md` §4.5：标题「六面逐面判读」改「七面」+ 补第七行「运行期 Approval Signal」+ 补一句分面理由 | §1「更正：`BATCH-RECORD.md` §4.5 六面表要加第七行（2026-11-18 14:38）」· 见「设计档落点：改一处 P7」 |
| J | 四档「## Batch-record §3 landing」段：判据从「这一评审有没有绑定批档」改成「这一支有没有 §3 写者」，与 P4 的 `writesSection3` 同一判据、同一来源；段首支引句让无写者那一支在段首即知写口句不适用它，而不必读到段尾自己推 | §1 裁定 2026-11-18 15:55「段首括注同轮改，纳入本批」· 见「机制设计 P8」 |

### 设计档落点：改一处（§4.5 补第七行）

机制规则本身不新立：本批是**提示词面与运行期消息面追上设计档**。设计档要改的只有一处——`docs/core/design/BATCH-RECORD.md` §4.5 的载体枚举漏了运行期 Approval Signal（§1 更正 14:38）。`docs/core/design/BATCH-RECORD.md` §4.5 逐字要求：

> 四份 advisor 提示词的「## Batch-record §3 landing」段末部同时要写上评审席这一侧的时点判读职责：把提前写在 §6 的正文记成一条 finding 行，证据格指向那段正文。`§3` 那一笔按轨分两支写清，口径与同一节七面判读表「评审席自身提示词」那一行相同：有工具的轨（代码轨 · 普通模式）照写 `§3`，落档失败要报；工程设计轨没有该工具，块由结算写，段内明写一路沉默、不报「§3 not written」。

「谁写、何时写」的权威句在 `docs/core/design/ADVISOR-GUARDS.md`：

> 设计评审的轮次块由结算写进批档 §3，这条只在工程模式的**设计轨**成立——代码轨没有结算进场，普通模式的结算整段跳过、不写 `§3`（判据是模式 × 评审轨，不是有没有设计凭证：设计凭证不分模式铸造），`§3` 仍由绑定评审席位写。设计轨的评审席在工程模式不写它，批工具的任何席位通道也不写它；块形单源 = `BATCH-RECORD.md` §4.4。

> 机制窗口 = 点火受理到结算读取。父侧可观察下界 = 报告送达或取消/中止。子进程退出不是安全边界。

故四档只复述，不新立规则。

**P7 — 设计档 §4.5 补第七行**（`docs/core/design/BATCH-RECORD.md`，本席已落）

- 标题行「六面逐面判读：」→ 「七面逐面判读：」——D3：数与表一起改，否则标题就是一个假枚举。
- 表尾补一行：面 = 运行期 Approval Signal；载体 = `thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`，注入点 = `buildAdvisorUserMessage` 两处出口与 `advisor/run.mjs` 的 `buildPinnedBrief`；判读 = 按轨分两支，有工具的轨（代码轨 · 普通模式）照写「把 VERDICT 行 append 进 §3」，落档失败要报，工程设计轨块由结算按报告里的 VERDICT 行写、评审席没有该工具，句内只叫它把 VERDICT 行写进报告。
- 表后补一句分面理由（该面判不了读者，只能把两支写进句子本身），与前六面的「谁读得到这份档」判法并置，说明为什么这一面例外。
- 同轮 sweep（🟡3 的处置）：该档另两处仍写「六面」——§1.1 的「即 §4.5 六面判读表里「评审席自身提示词」那一行」与 §4.5 的「故不在六面表里」——一并改「七面」，否则标题与引用两处的数不一致（D3）。本席已落。

**这一行与 P4 是同一判据的两端**：代码照表写，表认这一面；两端口径不一致时，以本节第七行与 P4 的逐字措辞为准，改哪端都要同轮改另一端。

**P8 — 段标题与段首支引句按「有没有 §3 写者」判轨**（四档同形，位次同上；§1 裁定 2026-11-18 15:55 · 本席已落四档）

- 旧标题：`## Batch-record §3 landing (when this review carries a bound batch record)`
- 新标题：`## Batch-record §3 landing (two branches: your instance holds a `batch` tool, or it does not)`
- 旧段首两句：`When this review carries a bound batch record (a batch tool scoped to it), your round goes into section §3 of that record:` 与 P1 之前的 `write your findings and the verdict line … with batch({action:"append", segment:"§3", text}).`
- 新段首：`When this review carries a bound batch record, your round goes into section §3 of that record.` · `**Which branch you are is decided by whether your instance holds the `batch` tool** — and holding it takes two things at once: the record is bound to this review, and the track mounts the tool. An engineering-mode design review is bound and still holds no tool.` · P1 那句改作有工具那一支 · 无写者那一支三句：`**If your instance holds no `batch` tool** — the engineering-mode design track, where the record is bound to your review without a tool — the write instruction in this section (`batch({action:"append", segment:"§3", text})`) is not yours to run.` ∥ `The block is written for you, not by you, and the three lines just before the write-failure rule state when.` ∥ `**Everything else this section asks of your report — the conclusion table, the pointer-form evidence, the `§6` finding row — applies on both branches.**`
- 连带：段首句里的 `(a batch tool scoped to it)` 与标题括注是同一处判据，一并删——只改括注，正文那句仍在说「绑定了就有工具」。

判据与 P4 同一条：`writesSection3 === true / false` = `reviewHoldsBatchWrite(agent, reviewType, batchDoc)`——绑定与轨写在同一句合取里；档内只认「实例手里有没有那件工具」，不认档名，也不把绑定当成另一条判据。

### 机制设计（改动文本，逐字）

四个档的位置与现有文字本轮逐档读过；三处编辑在四档内文字**完全一致**（位次不同）。

**P1 — 写入口按轨限定**（各档 `## Batch-record §3 landing` 段第二句）

- 旧：`write your findings and the verdict line (VERDICT: pass, or VERDICT: changes-required) with batch({action:"append", segment:"§3", text}).`
- 新：`**On the code track and in normal mode** your instance holds the `batch` tool: write your findings and the verdict line (VERDICT: pass, or VERDICT: changes-required) with batch({action:"append", segment:"§3", text}).`

**P2 — 用户定稿三段落地（无 `batch` 工具那一支）**

这一支的读者 = 工程设计轨的评审席：批档绑在它的评审实例上，工具不在。有工具那一支由 P1 那句承担，两支持并存、各管一个读者（取侧理由见 D9）。

先删这一句（它就是无条件形，本批要消的形状）：

- `**A review with no `batch` tool writes no §3 entry, and that is correct behaviour, not a failure**: the engineering-mode design track's round block is written by the settlement, so say nothing about §3.`

再补一句支引句，指明后面三段说的是哪一支的读者（新增一句，用户定稿措辞一字不改）：

- `**If your instance holds no `batch` tool** — the engineering-mode design track, where the record is bound to your review without a tool — the round block is written for you, not by you:`

保留 `**A review that has the tool and leaves no §3 entry** leaves the parent nothing to settle.`，其后依次落支引句与用户定稿三段：

- `§3 由结算写入：你的报告送达后，平台按报告里的 VERDICT 行自动写入。`
- `因此你写报告时，批档上必然没有这一块——这个空是预期状态，不是读数，§3 一个字都不用提。`
- `下一句『If the write does not land → say "§3 not written"』只对持有 `batch` 工具的席位成立；没有工具就没有『写失败』，不能拿它来描述自己。`

紧随其后原句不动（③ 的「下一句」正指着它；它只对有工具的读者成立，③ 已把这一点写明）：

- `If the write does not land (refused / failed) → say "§3 not written" plainly in the report. A silent skip makes the parent settle against a record that is not there; claiming it was written records a write that never happened — and a parent-side ghost-write is marked as such.`

**P3 — 悬空引用改锚**（四档同句）

- 旧：`**This finding goes into the report on both tracks**: "say nothing about §3" above concerns the `§3` entry alone, never this row.`
- 新：`**This finding goes into the report on both tracks**: 「§3 一个字都不用提」 above concerns the `§3` entry alone, never this row.`

**P4 — Approval Signal 的 `§3` 写口句按轨分两支**（`thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`）

现句对每一次设计评审无条件注入：

- 旧：`Put that same verdict line on its own line inside the text you append to the batch record's §3 (`batch append`): the §3 write itself is checked the same way, and a §3 append that states no verdict — or states both — is refused before anything lands.`
- 新（`writesSection3 === true`，代码轨 · 普通模式）：**旧句逐字保留**。
- 新（`writesSection3 === false`，工程设计轨）：`Put that same verdict line on a line of its own in your report: the settlement reads it and writes the round block into the batch record's §3 once the report lands, and the verdict line inside that block is the one you state here. A report that states no verdict still lands its block — the verdict line is then the constant explanation line 本轮无裁定行（评审未给出 VERDICT 行）; a report that states both lands it just the same.`

签名 = `buildDesignApprovalBlock(designToken, designId, writesSection3)`，三个参数**都不给默认值**（判据见 D7）。两支都保住原来那条规则：无 `VERDICT` 行、或两行并存都不签发；工程设计轨上块照落，块内裁定行换成 `docs/core/design/BATCH-RECORD.md` §4.4 的恒定说明句——收窄的是写手，不是判据，也不是块的去留。

**P5 — 三处调用点同判轨**

- `messages.mjs` 的 `buildAdvisorUserMessage` 自愈尾包出口：`return `${body}\n\n${buildDesignApprovalBlock(designToken, designId)}`` → 补传 `writesSection3`（新第九参数，无默认值）。
- `messages.mjs` 设计分支内的注入点：`if (designToken) { parts.push(buildDesignApprovalBlock(designToken, designId)) }` → 同传 `writesSection3`。
- `advisor.mjs` 的 `prepareAdvisorMessages(agent, reviewType, designToken, documents, paths, priorParam, object, designId)`（`advisor.mjs` 实读八参）加**第九**参数 `writesSection3`（无默认值），透传给同档两处 `buildAdvisorUserMessage` 调用。
- `advisor/run.mjs` 的 `buildPinnedBrief`：现签名五参（`run.mjs` 实读 `function buildPinnedBrief(reviewType, documents, object, designToken, designId)`），加**第六**参数 `writesSection3`（无默认值）；`runAdvisorReview` 的调用处 `const pinned = buildPinnedBrief(reviewType, documents, object, designToken, designId)` 补传同一个值。
- 同一档里 `const boundBatchDoc = batchDocForReview(agent, documents, callbacks)`（`run.mjs` 实读）上移到 `prepareAdvisorMessages(...)` 之前算**一次**，紧随其后 `const writesSection3 = reviewHoldsBatchWrite(agent, reviewType, boundBatchDoc)`；两处喂的是这个变量，不是各算一次。
- 为什么值必须从 `run.mjs` 进来：`messages.mjs` 手里只有 `agent` 与 `reviewType`，绑定值不在其中（`advisorToolsFor(agent, reviewType, batchDoc)` 也另传一参）；在 `messages.mjs` 里就地判绑定只能写成常量，那正是 A6 的失败形。

**P6 — 判轨谓词单源**

`messages.mjs` 新导出 `reviewHoldsBatchWrite(agent, reviewType, batchDoc)`，**三个参数都不给默认值**；绑定是这条谓词的前置条件，函数体取自挂载判据 `advisor/loop.mjs` 现有两行：

> `const engineering = !!agent?.config?.agent?.engineering`
> `if (batchDoc && !(engineering && reviewType !== "code")) tools.push(batchTool(batchDoc, { review: true, reviewType }))`

谓词体 = `!!batchDoc && !(engineering && reviewType !== "code")`——绑定与轨在同一句合取里，不是一个判断加一个前提。

`loop.mjs` 的挂载判据收为 `if (reviewHoldsBatchWrite(agent, reviewType, batchDoc)) tools.push(batchTool(batchDoc, { review: true, reviewType }))`，取值逐字等价、行为零改。

`messages.mjs` 手里没有绑定值，故它不判绑定：值由 `run.mjs` 算出、经 `prepareAdvisorMessages` 透传（见 P5）。import 方向与无环的核对见 D6（本席本轮读码核过，此处不重复那句话）。

判据取「模式 × 评审轨」，不取「有没有设计凭证」，依据 `docs/core/design/ADVISOR-GUARDS.md`「判据是模式 × 评审轨，不是有没有设计凭证：设计凭证不分模式铸造」。

### 受影响文件与档位

| 档 | 处置 | 档位 |
|---|---|---|
| `thincoder-core/prompts/advisor-design.md` | P1 + P2 + P3 + P8 | .md 面，档位判据不适用 |
| `thincoder-core/prompts/advisor-round1.md` | P1 + P2 + P3 + P8 | 同上 |
| `thincoder-core/prompts/advisor-round2.md` | P1 + P2 + P3 + P8 | 同上 |
| `thincoder-core/prompts/advisor-round3.md` | P1 + P2 + P3 + P8 | 同上 |
| `thincoder-core/prompts/knowledge/tool-batch.md` | **不改**（判据见 D3） | — |
| `thincoder-core/advisor/messages.mjs` | P4 + P5（两处出口）+ P6（谓词） | 320 内容行 < 500，不拆 |
| `thincoder-core/advisor/run.mjs` | P5（`buildPinnedBrief` 加参 + 调用处传值） | 207 内容行 < 500，不拆 |
| `thincoder-core/advisor/loop.mjs` | P6（挂载判据改用同一谓词） | 322 内容行 < 500，不拆 |
| `thincoder-core/advisor.mjs` | P5（`prepareAdvisorMessages` 加参透传） | 269 内容行 < 500，不拆 |
| `docs/core/design/BATCH-RECORD.md` | P7（§4.5 标题 + 第七行 + 理由句） | .md 面，档位判据不适用 |

档位结论：四档代码最大 322 内容行（量法 = `countContentLines`，取批起快照 `976bfa2e`），距 500 软线有余，**无档越设计时线**；本批不新增 300 行级函数——新增体只有一个谓词函数，`buildDesignApprovalBlock` 内只多一支，`prepareAdvisorMessages` 只多一次透传。`.md` 面（四档提示词 ∥ 设计档）本就豁免档位判据。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/advisor/messages.mjs | — | 320 |
| thincoder-core/advisor/run.mjs | — | 207 |
| thincoder-core/advisor/loop.mjs | — | 322 |
| thincoder-core/advisor.mjs | — | 269 |
| docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs | — | 新 |
```

读数说明：量法 = `countContentLines`（`thincoder-core/agent-tools/batch-tier-gate.mjs` 的导出；`docs/core/standards/CODE-TIER.md` §7「只由 `countContentLines` 计算」），取数 = `git show 976bfa2e:<档>` 的文本过该尺，四档同尺同批起快照，读数不跨尺子比较。

清单只列代码档（源 ∥ 单测）：`docs/core/design/BATCH-RECORD.md` 是 .md 面、不带读数，其改动在人读表那一行。单测档按「与批档同名、同目录」落，收口随批删除。

### 测试覆盖

提示词四档是文本面，无可跑测试，判读面 = A1–A3 的段读。代码面（P4–P6）出 **一个批内单测档** `docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs`，断言四件事：

1. `reviewHoldsBatchWrite({ config: { agent: { engineering: true } } }, "design") === false`——工程设计轨判为「无写通道」。
2. 同一工程实例的 `"code"` 为 `true`；非工程模式实例的 `"design"` 为 `true`——两支反侧都在，检查会被预期地跑红。
3. `buildDesignApprovalBlock(token, id, false)` 的返回值不含 `batch append` 五字，且仍含 `VERDICT`；`(token, id, true)` 含 `batch append`。
4. `advisorToolsFor` 对工程实例的设计轨 + 已绑定 `batchDoc` 不给 `batch` 工具，代码轨给——挂载判据与措辞同口径。

断言停在谓词与单句措辞上，**不断言整条消息**：整条消息会随项目指南、背景段等无关内容变红，那是把测试绑在排版上。

跑法 = `node --test docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs`；收口随批删除，读数留 §5 一行。

### 验收对照

| # | 验收（可失败） | 失败形 |
|---|---|---|
| A1 | 四档的「## Batch-record §3 landing」段各携带用户定稿三段，逐字 | 任一段缺一句，或改了措辞 |
| A2 | 四档内不再出现被删句 `writes no §3 entry`，也不再出现引用形 `"say nothing about §3"` | 任一段仍带该句或该引用 |
| A3 | 四档的 §6-finding 句仍指得到 ② 那半句 | 引用指向一个已删句 |
| A4 | **§1 固定项**：一次真实工程设计评审的报告正文不出现「§3 not written」 | 报告里出现这五个字 |
| A5 | 工程设计轨上，评审实例收到的提示（四档提示词 + 运行期 Approval Signal）不含任何 `§3` 写入口句；代码轨与普通模式照旧含 | 工程设计轨的消息里仍出现 `batch append` 或 `append to the batch record's §3` |
| A6 | 三处调用点同判轨：`buildAdvisorUserMessage` 两个出口与 `buildPinnedBrief` 取到的是同一个判轨值，而该值 = 绑定 ∧ 轨（`reviewHoldsBatchWrite(agent, reviewType, batchDoc)`） | 有一处按「设计即无写口」或「设计即有写口」硬编码，或有一处把绑定当常量写死 |
| A7 | 设计档 §4.5 的表为七行、标题写「七面」，第七行点到 `messages.mjs` 的 `buildDesignApprovalBlock` 与三个注入点 | 表仍六行、标题与行数不一致，或新行缺注入点 |

A4 只能上线后跑，归收口轮；其失败侧基线 = 本批改前的四档（都带无条件落档失败句）与改前的 `buildDesignApprovalBlock`（无条件注入写口）。

A1–A3 与 A5 的提示词那半：判读者 = 复审席逐段读这四档。A5 的运行期那半：判读者 = 单测档第 3 条（`buildDesignApprovalBlock(token, id, false)` 不含 `batch append`）。A6：判读者 = 单测档第 1–2 条（判轨谓词两支）+ 实施轮逐点核三处调用点传的是同一个值。A7：判读者 = 复审席读设计档 §4.5 的表——七行、标题「七面」、第七行点到 `messages.mjs` 的 `buildDesignApprovalBlock` 与三个注入点。

### 关键决策

**D1 设计档只补一行载体，不新立规则**：规则句已在 `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子，只在代码轨与普通模式下成立……」，本批补的是那条判据的载体枚举里漏掉的一面（运行期 Approval Signal）；另立设计档等于同一机制的第二份描述。

**D2 中文定稿逐字落地、不译**：§1「用户逐轮改定，措辞不得再改」；译文即改措辞。

**D3 `tool-batch.md` 不改**：该面两句已满足 §4.5 七面表「批工具 `§3` 规则」行的判读，逐字：

> **On the code track and in normal mode**, a design review's §3 append carries the round's conclusion table

> **The engineering-mode design track has no `§3` append**: that record gets no `batch` tool, and the block — this table, the VERDICT line and the counts included — is written by the design-review settlement instead, so the reviewer appends nothing and reports no missing entry.

其读者是派单的主 agent，不是评审席；三段的时点判读不在该面。§4.5 那句分面理由即此：「为什么写面表与 `§3` 规则要加限定、评审席侧说明不加」。

**D4 段内 `The section status line is set by the tool — do not write it yourself.` 不动**：它只禁写、不开写口；设计轨上置位归结算，语义不冲突。

**D5 保留「有工具且不落档 ⇒ 父侧无可结算」那句**：它说桌面是代码轨与普通模式的事实，与 ①② 不重复；置前使 ③ 的「下一句」有确指。

**D6 判轨谓词单源**：同一个事实「这个评审实例有没有 `§3` 写通道」今天写在两处——`advisorToolsFor` 的挂载表达式与 Approval Signal 的措辞。各写一份就是把一个事实变成两个版本，改一处漏一处的形状正是本批要消的。故谓词收进 `messages.mjs`，`loop.mjs` 改为导入；挂载仍多一个绑定前提，行为零改。

方向单向、无环（本席本轮读码核过）：`messages.mjs` 顶部 import 段六条——`node:path` ∥ `./repos.mjs` ∥ `./convergence.mjs` ∥ `./history.mjs` ∥ `./project-context.mjs` ∥ `../context-push.mjs`，不含 `loop.mjs` 与 `run.mjs`；反方向 `run.mjs` 已 import 二者（`./messages.mjs`、`./loop.mjs`），故新增的 `loop.mjs → messages.mjs` 只会加深既有的单向边，不成环。

**D7 参数不给默认值**：`writesSection3` 缺省即抛。默认值会替调用方选一条轨，而错的那条不报错——消息照常生成，只是把一个评审席不该看到的写口送到它手里，故障点离声明三层远。三处调用点都在本进程内，补一个参的代价远小于一次静默错轨。

**D8 判据取「模式 × 评审轨」**：不取「有没有设计凭证」——凭证不分模式铸造，拿它判轨等于判不出（`ADVISOR-GUARDS.md` 逐字「不是有没有设计凭证：设计凭证不分模式铸造」）。

**D9 🔴1 取侧：用户定稿三段是无工具那一支的措辞，有工具那一支由 P1 承担**

互斥的三处，本轮逐处实读：

- 提示词面：`thincoder-core/prompts/advisor-round1.md` 首行槽头自述「advisor round-1 code review injection — self-contained, NOT part of the main assembly chain」——round1/2/3 的读者是代码轨评审。
- 设计档面：`docs/core/design/BATCH-RECORD.md` §4.4「**代码轨**与**普通模式**的 `§3` 不由结算写——代码轨没有结算进场，普通模式的结算整段跳过（不读档、不写 `§3`）；绑定评审席位照旧写 `§3`」。
- §2 面：P2 ②「§3 由结算写入：你的报告送达后，平台按报告里的 VERDICT 行自动写入。」

取侧 = §4.3 ∥ §4.4 那一侧：结算写 `§3` 只在「工程模式 ∧ 设计轨」成立（挂载判据 `!(engineering && reviewType !== "code")`）。代码轨与普通模式的读者手里有工具、有写口，`§3` 由它自己写。

三处同口径后的形状：consumers 声明照旧成立；§4.4 一字不改；② 只对无工具那一支的读者成立，落盘时带支引句（见 P2）。

为什么不取另一侧（把 ①②③ 写成无条件、让代码轨也照它沉默）：那样代码轨的 `§3` 永远写不进，而收口门读的是 `§3` 的段级状态行——批批收不了口；且 ② 叫读者不要提这个空，缺陷无人看见。

**🔴1 取侧（15:48 要设计席定的那一处）**：三处按同一条判据收口——**这一支有没有 `§3` 写者**，不按「有没有绑定批档」判。三者各说的是不同的事，收口后互不相抵：

- 提示词面：四档的段首判据改写成「实例手里有没有 `batch` 工具」，无写者那一支在段首即读到「本段那句写入口不是你的事」，而持有它 = 绑定 ∧ 轨装配（P8，已落）。「绑定即适用」这个读法被删掉，不是被解释掉。
- 设计档面：`BATCH-RECORD.md` §4.4 一字不改——代码轨与普通模式自己写 `§3`，与 P1 那一支同口径（P1 那句正是为它们写的）。
- consumers 声明：四档槽头逐字不动——它说的是**这份档挂在哪个注入位**（`advisor-design.md` = `advisor(type='design') injection`；round1/2/3 = 代码评审注入位），不是「读到这份档的人手里一定有工具」。判据在运行期按实例判，不按档判。

**D10 三段定稿只对无写者那一支成立**：②「§3 一个字都不用提」说的是「这个空不是缺陷」，不是「代码轨不必报落档失败」；P8 的段首支引句把它绑在无工具那一支上，代码轨读者读不到它。

**D11 机读清单只列代码档（🟡9 的处置）**：`docs/core/design/BATCH-RECORD.md` 的改动登记在「受影响文件与档位」人读表那一行，不进机读清单——清单的用处是让 `doc_check` 豁免「本批要新建、盘上还没有」的路径，而这份档早已在盘上；让它进清单反而与骨架「只列代码档（源 ∥ 单测）」相抵。

### E 已裁定纳入（§1 裁定 2026-11-18 14:14）— `advisor/messages.mjs` 的 Approval Signal 句

**事实**：`thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock` 对**每一次设计评审**无条件注入一句写入口：

> Put that same verdict line on its own line inside the text you append to the batch record's §3 (`batch append`): the §3 write itself is checked the same way, and a §3 append that states no verdict — or states both — is refused before anything lands.

调用点 = `buildAdvisorUserMessage` 的设计分支与 `advisor/run.mjs` 的 `buildPinnedBrief`，两处都按 `reviewType === "design"` 注入，不按轨分支。

**该轨没有那件工具**：挂载判据见 `advisor/loop.mjs`「BATCH-RECORD.md §4.3：挂载判据 = 绑定 ∧ ¬（工程模式 ∧ 设计轨）」。这正是 §4.5 点名的形状——给评审席一个 `§3` 写口，而该轨没有工具。

**为何本席曾上抛而非自决**：它不在 §1 原定改动面（四个 `advisor-*.md`）内，且是代码面而非文本面，会改变档位表、单测档与受影响文件清单。裁定已下：纳入，落法见 P4–P6。

### F 已裁定（§1 更正 2026-11-18 14:38）— 六面表加第七行

**裁定的内容**：前一条「设计档不动」作废，以更正为准——`docs/core/design/BATCH-RECORD.md` §4.5 补第七行、标题改「七面」、表下相抵处同轮改齐；连带 `docs/core/design/BATCH-RECORD.md` 进本批改动面，评审的 `documents` 也要带上它，否则新行没人判。

**落点 = P7**（见「设计档落点：改一处」），本席已在盘上落完。**评审派单注意**：这一行只有评审读到这份档才判得到，`documents` 少写它，A1–A3 的段读就漏了设计档面。

**裁定原文**（§1 更正）：「前一条裁定写「设计档不动」，与同一段的「六面表第七行」相抵。**是我写错了**，以本条为准。」旧口径不留，本席按更正施工。

**改前现值，记在此处备对**：改前 §4.5 的表六行、标题「六面」，没有运行期消息这一面；`messages.mjs` 的 Approval Signal 是这条判据的第七个载体。改后表七行、标题「七面」，并补一句分面理由说明这一面为什么例外。

### 勘察与前例

**勘察证据**：

- `grep "settlement|结算" docs/core/design/*.md` → 命中 `BATCH-RECORD.md` §4.4 ∥ §4.5、`ADVISOR-GUARDS.md` §1.2 ∥ §5.1。
- `grep "reports none|reports no missing entry" thincoder-core/prompts` → 命中 `knowledge/tool-batch.md` ∥ `persona-engineering.md` 各一处（同规则他面，七面表已各自判定）。
- `grep "§3|VERDICT" thincoder-core/**/*.mjs` → 定到 `advisor-settle.mjs` ∥ `batch-record-write.mjs` ∥ `batch-segment-vocab.mjs` 的轨判据。

相关 = 本批判读与落点，其余无关。

**库外**：沿用 §1 B 类（提示词文本，外部断言零），本席未新增外部断言。

**最近先例**：`existing: docs/core/design/BATCH-RECORD.md §4.5（七面逐面判读表）· name: "## Batch-record §3 landing" · consumers: advisor-design.md ∥ advisor-round1.md ∥ advisor-round2.md ∥ advisor-round3.md`。不新建段名、不新建标签，只在该段内按判读表的两支形落地。

**代码面的先例批两处**：挂载判据与「批工具只发给手里有那件工具的评审实例」这条形出自 `docs/batches/2026-11-07-tool-face-review-route.md` §2，它新增 `27-2` 并把绑定从设计轨专用放开到代码轨；「模式 × 评审轨」这一维出自 `docs/batches/2026-11-14-design-review-self-record.md` §2，它让 `27-1` / `27-3` 退役、把 `27-2` 夹具写明工程模式代码轨、异常格补设计轨。

**两处偏离先例的逐条理由**：

- **P6 新增 `loop.mjs → messages.mjs` 的 import 边**：先例里这条判据只住在 `advisorToolsFor` 一处无名内联表达式里；本批要用同一事实判两件事（挂载与措辞），各写一份正是本批要消的形状（D6）。代价是一条新模块边，可接受在于方向单向：`messages.mjs` 的 import 段不含 `loop.mjs` 与 `run.mjs`，而 `run.mjs` 已 import 二者 ⇒ 不成环。
- **P7 第七面偏离前六面的判法**：前六面按「谁读得到这份档」判——同一句话，读到它的人手里有没有那件工具，处置就不同。第七面判不了读者：`buildDesignApprovalBlock` 随每一次设计评审发出，读者是谁由运行期的模式 × 评审轨决定，载体只有一句无条件的话，故两支都要写进句子本身。这条例外已在同档 §4.5 表后写明——登记在案，不是略过。

**代码面新造名的三问**：

- `reviewHoldsBatchWrite` —— `none found: thincoder-core/advisor/*.mjs ∥ thincoder-core/agent-tools/batch.mjs ∥ docs/core/design/*.md 三面查过`，同一事实今天只有 `advisor/loop.mjs` 里一处无名内联表达式，没有可复用的具名谓词 ⇒ 新立。消费者 = `messages.mjs` 两处出口 ∥ `run.mjs` 的 `buildPinnedBrief` 调用处 ∥ `loop.mjs` 的 `advisorToolsFor`。
- `writesSection3` —— `none found:` 同上三面（现有参数 `designToken` / `designId` 只承载凭证，不承载轨）⇒ 新立。
- 注入句本身不是命名装置，是措辞，按轨两支各一句，不改称呼。

**集成增量（对 `test/RTM.md`）**：零条。守护本批重构的那条用例是 `CLI 27-2`，它断的正是评审实例的工具表——`test/rtm/batch-ledger.md` 的 `27-2` 行逐字：

> 评审员工具表含 `batch`（请求体 `tools` 里有该名）⇒ 它把 §3 写进绑定档、轮次块 +1、段级状态行由工具置位成 `评审通过`

> 异常：同一夹具走工程模式**设计轨** ⇒ 工具表不含 `batch`、`§3` 对调用者关闭、§3 零块且无段级状态行（fail-closed）

它为什么不被本批翻掉：`27-2` 两半断的都是挂载判据与 `§3` 结果；P6 把判据从无名内联表达式具名为 `reviewHoldsBatchWrite(agent, reviewType, batchDoc)`、取值逐字等价 ⇒ 工具表两半取值不变，异常格那半照样被拒。

P1–P4 改的是消息措辞，不进 `tools` 请求体，也不进该用例的断言。用例档 = `test/integration/batch-status-auto-set.test.mjs`（`27-2` 行证据列点名的那一档），两个 `test(` 标题为 `CLI 27-2 正常 · …` 与 `CLI 27-2 异常格 · …`。

零条的另一半：本改动也不从「产品真正需要的业务场景」那一口进来——评审席报告正文的措辞、它手里的工具表，都不是用户从业务入口走得到的结果，故本批不新增用例。

### 轮次 1 处置（fix 轮 · 编号 1–9）

| # | 处置 | 落点 |
|---|---|---|
| 1 | 🔴 取侧已定并落地：判据统一为「这一支有没有 §3 写者」；四档段首判据改写，`§4.4` 不动，consumers 声明不动（它说的是注入位） | 见「🔴1 取侧」· 四档 `advisor-*.md` |
| 2 | 🟡 按盘上写：`countContentLines` 在 `thincoder-core/agent-tools/batch-tier-gate.mjs`；本席本轮以该尺重取三档读数 320 ∥ 207 ∥ 322，与本节表一致，无残余 | 本节「受影响文件与档位」读数说明 |
| 3 | 🟡 该档三处「六面」同轮改「七面」（§1.1 ∥ §4.5 表标题 ∥ §4.5 表下句）；本轮复核该档已无「六面」 | `docs/core/design/BATCH-RECORD.md` |
| 4 | 🟡 已消重：「集成增量（对 `test/RTM.md`）」在本节现存一处 | 本节「集成增量」段 |
| 5 | 🟡 已改：「最近先例」现写「七面逐面判读表」 | 本节「勘察与前例」 |
| 6 | 🟡 已改：P5 现写「加第六参数」，与 `buildPinnedBrief(reviewType, documents, object, designToken, designId)` 五参一致（本轮读码复核） | 本节「机制设计 P5」 |
| 7 | 🟡 已改：A5 的运行期那半判读者单列，不再与整条命令输出混指 | 本节「验收对照」 |
| 8 | 🔵 已改：`messages.mjs` 顶部 import 段改「六条」并列出 `node:path` | 本节 D6 |
| 9 | 🔵 按骨架收口：机读清单只列代码档，`.md` 面登记在人读表；「不改」是裁定不是漏项 | 本节 D11 |

### 轮次 2 处置（fix 轮 · 🔴1 + 🟡2–4 + 🔵）

| # | 处置 | 落点 |
|---|---|---|
| 1 🔴 | P4 设计轨新句按 `docs/core/design/BATCH-RECORD.md` §4.4 改写：块照落，无 `VERDICT` 行时块内裁定行写成恒定说明句「本轮无裁定行（评审未给出 VERDICT 行）」；P4 收尾句同步改，「块不成立」删掉，改成「不签发、块照落」 | §2「机制设计 P4」 |
| 2 🟡 | 两处谓词收成一条：`reviewHoldsBatchWrite(agent, reviewType, batchDoc)` = `!!batchDoc && !(engineering && reviewType !== "code")`，绑定是前置条件、写进函数本体；`writesSection3` 由 `run.mjs` 算出、经 `prepareAdvisorMessages` 透传（P5），`buildAdvisorUserMessage` 只透传不判绑定 | §2「P5」「P6」「P8」· 四档 `advisor-*.md` 判据句 · `docs/core/design/BATCH-RECORD.md` §4.5 分面理由句 |
| 3 🟡 | 集成增量的理由按盘上实读改写：点名 `CLI 27-2`，引 `test/rtm/batch-ledger.md` 的 `27-2` 行正负两半，说明 P6 取值逐字等价、P1–P4 不进 `tools` 请求体 | §2「集成增量」 |
| 4 🟡 | 「最近先例」补两处先例批坐标（`2026-11-07-tool-face-review-route` §2 ∥ `2026-11-14-design-review-self-record` §2），并逐条写两处偏离的理由（P6 的 import 边 · P7 第七面判法） | §2「勘察与前例」 |
| 🔵 | 「两句 `batch` 话」改按实读：该段里 `batch({action:"append", segment:"§3", text})` 这条写入口只出现一次（四档各一次，逐档 grep 过），句子改指「the write instruction in this section」并就地引该调用式 | §2「P8」· 四档 `advisor-*.md` |

**本轮改动面**：§2 ∥ 四档 `advisor-*.md` 的判据句与无写者那一支的句子（各一处）∥ `docs/core/design/BATCH-RECORD.md` §4.5 分面理由句。`messages.mjs` ∥ `run.mjs` ∥ `loop.mjs` ∥ `advisor.mjs` 仍未动，属实施轮（P4–P6）。

**为什么四档那两句本轮就改**：🟡2 与 🔵 点名的是已在盘上的那两句，只改 §2 的规格、把它们留在提示词里，等于把已知错句交给实施轮重新发现一次；改动是本批同一段同一句的点修，不扩射程。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | "consumers:[advisor round-1 code review injection — self-contained, NOT part of the main assembly chain]" ∥ §4.4 "代码轨没有结算进场" ∥ P2 ② "§3 一个字都不用提" |
    | 2 | 🟡 | New | "`countContentLines` 在本仓 `*.mjs` 面取 grep 为空（该函数已不在仓内）" vs `batch-tier-gate.mjs` "export function countContentLines(text) {"; CODE-TIER §7 "只由 `countContentLines` 计算" |
    | 3 | 🟡 | New | §1.1 "即 §4.5 六面判读表里「评审席自身提示词」那一行" vs §4.5 "七面逐面判读：" |
    | 4 | 🟡 | New | "**集成增量（对 `test/RTM.md`）**：零条。" appears twice in §2 |
    | 5 | 🟡 | New | "**最近先例**：`existing: docs/core/design/BATCH-RECORD.md §4.5（六面逐面判读表）· name: …" |
    | 6 | 🟡 | New | P5 "加第五参数 `writesSection3`" vs "function buildPinnedBrief(reviewType, documents, object, designToken, designId)" |
    | 7 | 🟡 | New | A5 "四档提示词 + 运行期 Approval Signal" vs "A5–A6 的判读者 = … 上面那一个单测档的命令输出" |
    | 8 | 🔵 | New | D6 "方向 `loop.mjs → messages.mjs` 单向无环：`messages.mjs` 顶部 import 段不含 `loop.mjs` 与 `run.mjs`" |
    | 9 | 🔵 | New | 机读清单 row "| docs/core/design/BATCH-RECORD.md | — | — |" vs skeleton "只列代码档（源 ∥ 单测）" |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 6 · 🔵 2 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-18

    本轮无结论表
    本轮未回显有效 token（评审回执不完整）
    计数：不可得出


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-18

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §4.5「工程设计轨块由结算按报告里的 VERDICT 行写」× §4.4「判的是当前状态的评审都落一块」× §2「改哪端都要同轮改另一端」 |
    | 2 | 🟡 | New | A5「不含任何 `§3` 写入口句」× `advisor-design.md`「with batch({action:"append", segment:"§3", text}).」 |
    | 3 | 🔴 | Fixed | §2 P4「A report that states no verdict still lands its block」∥「收窄的是写手，不是判据，也不是块的去留」 |
    | 4 | 🟡 | Fixed | 四档段首「and holding it takes two things at once: the record is bound to this review, and the track mounts the tool」；§2 P6 谓词体 |
    | 5 | 🟡 | Fixed | §2 集成段「守护本批重构的那条用例是 `CLI 27-2`」；`test/rtm/batch-ledger.md` `27-2` 行同文 |
    | 6 | 🟡 | Fixed | §2「**代码面的先例批两处**」及两条偏离理由 |
    | 7 | 🔵 | Fixed | 四档「the write instruction in this section (`batch({action:"append", segment:"§3", text})`) is not yours to run.」 |
    VERDICT: pass
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0

### 轮次 4（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔵 | New | messages.mjs「the settlement reads it and writes the round block into the batch record's §3 once the report lands」× 同一档 `reviewHoldsBatchWrite`「return !!batchDoc && !(engineering && reviewType !== "code")」 |
| 2 | 🔵 | New | loop.mjs「判轨谓词单源 = `messages.mjs` 的 `reviewHoldsBatchWrite`」× `batch-segment-vocab.mjs` 的 `reviewWritableSegment`「return engineering && reviewTrack !== "code" ? null : 3」 |
| 3 | 🔵 | New | §2「收口随批删除」× 盘上仍有 `docs/batches/2026-11-16-digest-redeliver-marker.test.mjs` 与 `docs/batches/2026-11-18-doc-check-no-count.test.mjs` |

VERDICT: pass
计数：🔴 0 · 🟡 0 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

## 用户批准

| 轮次 | 用户原话 | 批准什么 |
|---|---|---|
| 起实施 | 「都自动跑完吧」 | 整批放行：批内各步不再逐步等话，含本批的实施起 |
| 收口 | 「收」 | 指令收口本批 |

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付摘要（逐条对 §2）

| §2 条目 | 落点 | 状态 |
|---|---|---|
| A ∥ J（四档提示词无写者那一支 + 段首判据） | `thincoder-core/prompts/advisor-design.md` ∥ `advisor-round1.md` ∥ `advisor-round2.md` ∥ `advisor-round3.md`「## Batch-record §3 landing」段 — 设计席在 fix 轮已落盘，本席逐档读核：用户定稿三句逐字在场、标题与段首判据已按「有没有 §3 写者」写、无残留 | ✅（读核，未改） |
| B（写入口按轨限定） | 同四档 P1 句；本席读核 | ✅（读核，未改） |
| C（悬空引用改锚） | 同四档 §6-finding 句引用「§3 一个字都不用提」；`grep "writes no §3 entry\|say nothing about §3"` 四档零命中 | ✅（读核，未改） |
| D（`knowledge/tool-batch.md` 不改） | 未触碰 | ✅ |
| E ∥ P4（Approval Signal 按轨两支） | `thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock(designToken, designId, writesSection3)`：true 支旧句逐字保留；false 支为 §2 P4 新句逐字；`typeof writesSection3 !== "boolean"` 即抛（D7 的落地形） | ✅ |
| F ∥ P5（三处调用点同判轨） | `messages.mjs` 两处出口（自愈尾包 ∥ 设计分支注入）+ `advisor/run.mjs` 的 `buildPinnedBrief` 第六参与其调用处；`thincoder-core/advisor.mjs` 的 `prepareAdvisorMessages` 第九参透传到同档两处 `buildAdvisorUserMessage`。判轨值由 `runAdvisorReview` 在消息构建之前算一次：`const writesSection3 = reviewHoldsBatchWrite(agent, reviewType, boundBatchDoc)` | ✅ |
| G ∥ P6（判轨谓词单源） | `messages.mjs` 导出 `reviewHoldsBatchWrite(agent, reviewType, batchDoc)`；`advisor/loop.mjs` 的挂载判据改调它，取值逐字等价 | ✅ |
| H（批内单测档） | `docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs`：五条断言（§2「测试覆盖」四条 + D7 的缺省即抛） | ✅ |
| I（设计档 §4.5 第七行） | `docs/core/design/BATCH-RECORD.md` §4.5「七面逐面判读」+ 第七行「运行期 Approval Signal」+ 分面理由句；设计席已落，本席读核 | ✅（读核，未改） |

### 决策披露（含清单外改动）

- **清单外改动一处**：`thincoder-core/advisor.mjs`（`prepareAdvisorMessages` 加第九参并透传到两处 `buildAdvisorUserMessage`）。理由：§2「受影响文件与档位」第 9 行就列着它、§2 P5 点名要改；spawn 时给我的 file-domain 声明写的是 `thincoder-core/agent-tools/advisor.mjs`（工具面那一档），与实际要改的 `thincoder-core/advisor.mjs`（消息装配面）不是同一份档。按 §2 落，按纪律披露。
- **设计文字之外的一处实现形**：`buildDesignApprovalBlock` 对 `writesSection3` 做布尔类型校验并抛 `TypeError`。这是 D7「缺省即抛」的落地形——不校验则缺参只会静默走假侧，正是本批要消的那种静默错轨。
- **注释层两处收口**（评审轮次 4 的 🔵1 ∥ 🔵2 当轮处置，零行为改）：`messages.mjs` 的判轨谓词说明补上「假侧含未绑定，工具面可达的读者恒为工程设计轨」，并点名工具面的执法半句 `agent-tools/batch-segment-vocab.mjs` 的 `reviewWritableSegment`；`loop.mjs` 的注释去掉「单源」这个过宽说法。

### 验证读数

- `node --test docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs` → tests 7 ∥ pass 7 ∥ fail 0
- `node --test test/integration/batch-status-auto-set.test.mjs` → tests 3 ∥ pass 3 ∥ fail 0（`CLI 27-2` 正常格与异常格两半都在）
- 运行期冒烟（`prepareAdvisorMessages` 真构建）：工程模式设计轨的用户消息不含 `batch append`；普通模式设计评审的消息含 `batch append`；不传第九参 → `TypeError: buildDesignApprovalBlock: writesSection3 must be a boolean…`
- 失败侧读数（批起快照 `976bfa2e`）：`git grep "batch append" 976bfa2e -- thincoder-core/advisor/messages.mjs` → 命中该无条件句中一处；`git grep "writesSection3\|reviewHoldsBatchWrite" 976bfa2e -- thincoder-core` → 零命中 ⇒ 本批单测的谓词断言与「不含 `batch append`」断言在改前必红
- 档位（量法 = `countContentLines`）：messages.mjs 360 ∥ run.mjs 211 ∥ loop.mjs 326 ∥ advisor.mjs 271，均 < 500
- `doc_check(mode:"gate")`（四档提示词 + `docs/core/design/BATCH-RECORD.md`，判本批变更区）→ PASS

### 审计与评审轮次、终态

- **内部 explore 差异审计**：`AUDIT: 1 divergence`。唯一一条 =「§5 尚无正文」，即本段写之前的记账缺口；A–J 逐条 met，A1/A2/A3/A5/A6/A7 均给出读核证据。终态 clean。
- **内部 advisor 代码评审**（type=code，轮次 4）：`VERDICT: pass`，🔴 0 · 🟡 0 · 🔵 3。两条 🔵（假侧说明过窄、注释里的「单源」过宽）当轮在注释里处置；第三条（`docs/batches/` 还留着两个更早的批内单测档，与 §2「收口随批删除」不一致）超出本批射程，未处置，随本段上报父侧。
- **修正轮次**：0 轮返工（无 🔴 / 🟡），两处 🔵 为注释层收口。**终态：`clean`。**

### 落地核对

- `docs/core/design/BATCH-RECORD.md` §4.5 第七行描述的两支，与 `messages.mjs` 的两支逐字同口径；`ADVISOR-GUARDS.md`「块形单源 = `BATCH-RECORD.md` §4.4」不变——P4 假支引用的恒定说明句「本轮无裁定行（评审未给出 VERDICT 行）」与盘上 §4.4 同文。

**落地核对：无**

### 债务

本批无新债。三条 🔵 的走向见上：两条当轮收口（注释层），第三条是其他批的遗留物，归父侧决定是否立台账。

## §6 验证与收口（父代理）

## 交付核验（父侧实读，不采信自报）

| 项 | 读数 |
|---|---|
| `reviewHoldsBatchWrite` | 由 `thincoder-core/advisor/messages.mjs` 导出；`loop.mjs` 的挂载守卫与 `run.mjs` 的 `const writesSection3 = reviewHoldsBatchWrite(...)` 两处调用的是同一谓词，原有的无名内联表达式已不再出现 |
| 非布尔守卫 | `messages.mjs` 的 `buildDesignApprovalBlock` 抛 `TypeError`，拒文点名 `writesSection3 must be a boolean from reviewHoldsBatchWrite(agent, reviewType, batchDoc)`，并写明「never defaulted」 |
| 四档提示词与 §4.5 | 由设计席 fix 轮落盘；实施轮逐档读核，未改 |

## 落地核对

无设计档句子被本次落盘弄成不实。

## 清单外改动：我的派单失误

我 spawn 时 `files` 写的是 `agent-tools/advisor.mjs`，实际改动的是 `thincoder-core/advisor.mjs`——**不是同一档**。实施席按 §2「受影响文件」第 9 行处理（那行本就列着这份文件），没有照错路径去改。

实际改动面 = §2 清单 + `thincoder-core/advisor.mjs`，**记作父侧声明失误，不记越界**。

## 遗留

本批无新增债务。前几批遗留的两个批内单测档（`2026-11-16-digest-redeliver-marker.test.mjs` ∥ `2026-11-18-doc-check-no-count.test.mjs`）在 `docs/batches/` 下，属那两批的收口遗留，不在本批范围。

## 本批新债

本批无新债
