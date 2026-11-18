# 2026-11-18 · advisor 结算块写入时机
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-18 · 来源 = 来源 = 用户 2026-11-18 13:51「那这个问题是不是应该改提示词？让advisor和主agent能够正确的处理这件事儿？而不是让这种问题一再发生？」→ 13:59「开工」。
> 台账 = #2531（— · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：进行中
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

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

<§2 模板占位：本批条目（覆盖） / 设计档落点 / 机制设计 / 受影响文件与测试覆盖 / 验收对照 / 关键决策 / 上抛项>

<§2 模板占位：机读清单 = 标题行「**受影响文件（机读清单）**」+ 围栏内三列表（表头 | 档 | 分拆方案 | 行数 |、分隔行 |---|---|---|、一行一档，只列代码档（源 ∥ 单测））；示例行 = | thincoder-core/agent-tools/batch-tier-gate.mjs | — | <该档在批起快照上的内容行数> |>

<§2 模板占位：第二列两件事——越设计时线的档写处置（分拆方案，或写明不拆的理由）；越过收口线的档写正向形方案（点名带目录段的档 + 本批落步 `实施轮` ∥ `§5`）；两条线都不越写 —。第三列：该档在批起快照上的内容行数（量法 = `countContentLines`），快照里没有这一档写 `新`>

### 本批条目（覆盖）

| # | 条目 | 依据／落点 |
|---|---|---|
| A | 四档 advisor 提示词「## Batch-record §3 landing」段：用户定稿三段 ①②③ 逐字替换现有两句 | §1 已定决定 · `docs/core/design/BATCH-RECORD.md` §4.5 六面表「评审席自身提示词」行 |
| B | 同段开头 `batch({action:"append", segment:"§3", text})` 的写入口按轨限定 | `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子……」那条判据 |
| C | 段内后文对被删句 `say nothing about §3` 的引用改锚为「§3 一个字都不用提」 | 删句即悬空引用（本席自查，本轮新增） |
| D | `knowledge/tool-batch.md` 同拍判定 = **不改** | 见「关键决策 D3」 |
| E | `thincoder-core/advisor/messages.mjs` 的 Approval Signal 句按轨分两支：写入口句只在持有批工具的轨成立 | §1 裁定 2026-11-18 14:14（纳入本批）· `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子……」条判据 · 见「机制设计 P4」 |
| F | 三处调用点同判轨：`buildAdvisorUserMessage` 的自愈尾包出口 ∥ 其设计分支注入点 ∥ `advisor/run.mjs` 的 `buildPinnedBrief` | §1 裁定「只改一处等于没改，另处仍会把无条件句送到评审席」· 见「机制设计 P5」 |
| G | 判轨谓词单源：批工具挂载判据与 Approval Signal 措辞共用一个谓词 | 见「关键决策 D6」· 见「机制设计 P6」 |
| H | 批内单测档 `docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs`：断言判轨谓词与两支措辞，不断言整条消息 | 见「测试覆盖」 |
| I | 设计档 `docs/core/design/BATCH-RECORD.md` §4.5：标题「六面逐面判读」改「七面」+ 补第七行「运行期 Approval Signal」+ 补一句分面理由 | §1「更正：`BATCH-RECORD.md` §4.5 六面表要加第七行（2026-11-18 14:38）」· 见「设计档落点：改一处 P7」 |

### 设计档落点：改一处（§4.5 补第七行）

机制规则本身不新立：本批是**提示词面与运行期消息面追上设计档**。设计档要改的只有一处——`docs/core/design/BATCH-RECORD.md` §4.5 的载体枚举漏了运行期 Approval Signal（§1 更正 14:38）。`docs/core/design/BATCH-RECORD.md` §4.5 逐字要求：

> 四份 advisor 提示词的「## Batch-record §3 landing」段末部同时要写上评审席这一侧的时点判读职责：把提前写在 §6 的正文记成一条 finding 行，证据格指向那段正文。`§3` 那一笔按轨分两支写清，口径与同一节六面判读表「评审席自身提示词」那一行相同：有工具的轨（代码轨 · 普通模式）照写 `§3`，落档失败要报；工程设计轨没有该工具，块由结算写，段内明写一路沉默、不报「§3 not written」。

「谁写、何时写」的权威句在 `docs/core/design/ADVISOR-GUARDS.md`：

> 设计评审的轮次块由结算写进批档 §3，这条只在工程模式的**设计轨**成立——代码轨没有结算进场，普通模式的结算整段跳过、不写 `§3`（判据是模式 × 评审轨，不是有没有设计凭证：设计凭证不分模式铸造），`§3` 仍由绑定评审席位写。设计轨的评审席在工程模式不写它，批工具的任何席位通道也不写它；块形单源 = `BATCH-RECORD.md` §4.4。

> 机制窗口 = 点火受理到结算读取。父侧可观察下界 = 报告送达或取消/中止。子进程退出不是安全边界。

故四档只复述，不新立规则。

**P7 — 设计档 §4.5 补第七行**（`docs/core/design/BATCH-RECORD.md`，本席已落）

- 标题行「六面逐面判读：」→ 「七面逐面判读：」——D3：数与表一起改，否则标题就是一个假枚举。
- 表尾补一行：面 = 运行期 Approval Signal；载体 = `thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`，注入点 = `buildAdvisorUserMessage` 两处出口与 `advisor/run.mjs` 的 `buildPinnedBrief`；判读 = 按轨分两支，有工具的轨（代码轨 · 普通模式）照写「把 VERDICT 行 append 进 §3」，落档失败要报，工程设计轨块由结算按报告里的 VERDICT 行写、评审席没有该工具，句内只叫它把 VERDICT 行写进报告。
- 表后补一句分面理由（该面判不了读者，只能把两支写进句子本身），与前六面的「谁读得到这份档」判法并置，说明为什么这一面例外。

**这一行与 P4 是同一判据的两端**：代码照表写，表认这一面；两端口径不一致时，以本节第七行与 P4 的逐字措辞为准，改哪端都要同轮改另一端。

### 机制设计（改动文本，逐字）

四个档的位置与现有文字本轮逐档读过；三处编辑在四档内文字**完全一致**（位次不同）。

**P1 — 写入口按轨限定**（各档 `## Batch-record §3 landing` 段第二句）

- 旧：`write your findings and the verdict line (VERDICT: pass, or VERDICT: changes-required) with batch({action:"append", segment:"§3", text}).`
- 新：`**On the code track and in normal mode** your instance holds the `batch` tool: write your findings and the verdict line (VERDICT: pass, or VERDICT: changes-required) with batch({action:"append", segment:"§3", text}).`

**P2 — 用户定稿三段落地**

删掉这一句：

- `**A review with no `batch` tool writes no §3 entry, and that is correct behaviour, not a failure**: the engineering-mode design track's round block is written by the settlement, so say nothing about §3.`

保留 `**A review that has the tool and leaves no §3 entry** leaves the parent nothing to settle.`，其后依次插入三段：

- `§3 由结算写入：你的报告送达后，平台按报告里的 VERDICT 行自动写入。`
- `因此你写报告时，批档上必然没有这一块——这个空是预期状态，不是读数，§3 一个字都不用提。`
- `下一句『If the write does not land → say "§3 not written"』只对持有 `batch` 工具的席位成立；没有工具就没有『写失败』，不能拿它来描述自己。`

紧随其后原句不动（③ 的「下一句」正指着它）：

- `If the write does not land (refused / failed) → say "§3 not written" plainly in the report. A silent skip makes the parent settle against a record that is not there; claiming it was written records a write that never happened — and a parent-side ghost-write is marked as such.`

**P3 — 悬空引用改锚**（四档同句）

- 旧：`**This finding goes into the report on both tracks**: "say nothing about §3" above concerns the `§3` entry alone, never this row.`
- 新：`**This finding goes into the report on both tracks**: 「§3 一个字都不用提」 above concerns the `§3` entry alone, never this row.`

**P4 — Approval Signal 的 `§3` 写口句按轨分两支**（`thincoder-core/advisor/messages.mjs` 的 `buildDesignApprovalBlock`）

现句对每一次设计评审无条件注入：

- 旧：`Put that same verdict line on its own line inside the text you append to the batch record's §3 (`batch append`): the §3 write itself is checked the same way, and a §3 append that states no verdict — or states both — is refused before anything lands.`
- 新（`writesSection3 === true`，代码轨 · 普通模式）：**旧句逐字保留**。
- 新（`writesSection3 === false`，工程设计轨）：`Put that same verdict line on a line of its own in your report: the settlement reads it and writes the round block into the batch record's §3 after the report lands — a report that states no verdict, or states both, still yields no block.`

签名 = `buildDesignApprovalBlock(designToken, designId, writesSection3)`，三个参数**都不给默认值**（判据见 D7）。两支都保住原来那条规则：无 `VERDICT` 行、或两行并存，块不成立——收窄的只有写手，不是判据。

**P5 — 三处调用点同判轨**

- `messages.mjs` 的 `buildAdvisorUserMessage` 自愈尾包出口：`return `${body}\n\n${buildDesignApprovalBlock(designToken, designId)}`` → 补传 `reviewHoldsBatchWrite(agent, reviewType)`。
- `messages.mjs` 设计分支内的注入点：`if (designToken) { parts.push(buildDesignApprovalBlock(designToken, designId)) }` → 同传该值。
- `advisor/run.mjs` 的 `buildPinnedBrief`：加第五参数 `writesSection3`（无默认值）；`runAdvisorReview` 的调用处 `const pinned = buildPinnedBrief(reviewType, documents, object, designToken, designId)` 补传同一谓词值。

**P6 — 判轨谓词单源**

`messages.mjs` 新导出 `reviewHoldsBatchWrite(agent, reviewType)`，函数体取自挂载判据 `advisor/loop.mjs` 现有两行：

> `const engineering = !!agent?.config?.agent?.engineering`
> `if (batchDoc && !(engineering && reviewType !== "code")) tools.push(batchTool(batchDoc, { review: true, reviewType }))`

谓词体 = `!(engineering && reviewType !== "code")`；`loop.mjs` 的挂载判据收为 `if (batchDoc && reviewHoldsBatchWrite(agent, reviewType))`——绑定（`batchDoc`）仍是挂载前提，行为零改。方向 `loop.mjs → messages.mjs` 单向无环：`messages.mjs` 顶部 import 段不含 `loop.mjs` 与 `run.mjs`。

判据取「模式 × 评审轨」，不取「有没有设计凭证」，依据 `docs/core/design/ADVISOR-GUARDS.md`「判据是模式 × 评审轨，不是有没有设计凭证：设计凭证不分模式铸造」。

### 受影响文件与档位

| 档 | 处置 | 档位 |
|---|---|---|
| `thincoder-core/prompts/advisor-design.md` | P1 + P2 + P3 | .md 面，档位判据不适用 |
| `thincoder-core/prompts/advisor-round1.md` | P1 + P2 + P3 | 同上 |
| `thincoder-core/prompts/advisor-round2.md` | P1 + P2 + P3 | 同上 |
| `thincoder-core/prompts/advisor-round3.md` | P1 + P2 + P3 | 同上 |
| `thincoder-core/prompts/knowledge/tool-batch.md` | **不改**（判据见 D3） | — |
| `thincoder-core/advisor/messages.mjs` | P4 + P5（两处出口）+ P6（谓词） | 298 内容行 < 500，不拆 |
| `thincoder-core/advisor/run.mjs` | P5（`buildPinnedBrief` 加参 + 调用处传值） | 190 内容行 < 500，不拆 |
| `thincoder-core/advisor/loop.mjs` | P6（挂载判据改用同一谓词） | 305 内容行 < 500，不拆 |
| `docs/core/design/BATCH-RECORD.md` | P7（§4.5 标题 + 第七行 + 理由句） | .md 面，档位判据不适用 |

档位结论：三档代码最大 305 内容行（量法见机读清单下的读数说明），距 500 软线有余，**无档越设计时线**；本批不新增 300 行级函数——新增体只有一个谓词函数，`buildDesignApprovalBlock` 内只多一支。`.md` 面（四档提示词）本就豁免档位判据。

**受影响文件（机读清单）**

```text
| 档 | 分拆方案 | 行数 |
|---|---|---|
| thincoder-core/advisor/messages.mjs | — | 298 |
| thincoder-core/advisor/run.mjs | — | 190 |
| thincoder-core/advisor/loop.mjs | — | 305 |
| docs/core/design/BATCH-RECORD.md | — | — |
| docs/batches/2026-11-18-advisor-settlement-block-timing.test.mjs | — | 新 |
```

读数说明：`countContentLines` 在本仓 `*.mjs` 面取 grep 为空（该函数已不在仓内），故本席的量法 = 批起快照 `976bfa2e` 上的 node 行扫描取非空行；同一把尺子对三档取值，读数不跨尺子比较。单测档按「与批档同名、同目录」落，收口随批删除。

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
| A6 | 三处调用点同判轨：`buildAdvisorUserMessage` 两个出口与 `buildPinnedBrief` 取到的是同一个判轨值 | 有一处按「设计即无写口」或「设计即有写口」硬编码 |
| A7 | 设计档 §4.5 的表为七行、标题写「七面」，第七行点到 `messages.mjs` 的 `buildDesignApprovalBlock` 与三个注入点 | 表仍六行、标题与行数不一致，或新行缺注入点 |

A4 只能上线后跑，归收口轮；其失败侧基线 = 本批改前的四档（都带无条件落档失败句）与改前的 `buildDesignApprovalBlock`（无条件注入写口）。A1–A3 的判读者 = 复审席逐段读这四档；A5–A6 的判读者 = 实施轮与收口轮跑上面那一个单测档的命令输出。

### 关键决策

**D1 设计档只补一行载体，不新立规则**：规则句已在 `BATCH-RECORD.md` §4.5「一句给评审席一个 `§3` 写口的句子，只在代码轨与普通模式下成立……」，本批补的是那条判据的载体枚举里漏掉的一面（运行期 Approval Signal）；另立设计档等于同一机制的第二份描述。

**D2 中文定稿逐字落地、不译**：§1「用户逐轮改定，措辞不得再改」；译文即改措辞。

**D3 `tool-batch.md` 不改**：该面两句已满足 §4.5 六面表「批工具 `§3` 规则」行的判读，逐字：

> **On the code track and in normal mode**, a design review's §3 append carries the round's conclusion table

> **The engineering-mode design track has no `§3` append**: that record gets no `batch` tool, and the block — this table, the VERDICT line and the counts included — is written by the design-review settlement instead, so the reviewer appends nothing and reports no missing entry.

其读者是派单的主 agent，不是评审席；三段的时点判读不在该面。§4.5 那句分面理由即此：「为什么写面表与 `§3` 规则要加限定、评审席侧说明不加」。

**D4 段内 `The section status line is set by the tool — do not write it yourself.` 不动**：它只禁写、不开写口；设计轨上置位归结算，语义不冲突。

**D5 保留「有工具且不落档 ⇒ 父侧无可结算」那句**：它说桌面是代码轨与普通模式的事实，与 ①② 不重复；置前使 ③ 的「下一句」有确指。

**D6 判轨谓词单源**：同一个事实「这个评审实例有没有 `§3` 写通道」今天写在两处——`advisorToolsFor` 的挂载表达式与 Approval Signal 的措辞。各写一份就是把一个事实变成两个版本，改一处漏一处的形状正是本批要消的。故谓词收进 `messages.mjs`，`loop.mjs` 改为导入；挂载仍多一个绑定前提，行为零改。

**D7 参数不给默认值**：`writesSection3` 缺省即抛。默认值会替调用方选一条轨，而错的那条不报错——消息照常生成，只是把一个评审席不该看到的写口送到它手里，故障点离声明三层远。三处调用点都在本进程内，补一个参的代价远小于一次静默错轨。

**D8 判据取「模式 × 评审轨」**：不取「有没有设计凭证」——凭证不分模式铸造，拿它判轨等于判不出（`ADVISOR-GUARDS.md` 逐字「不是有没有设计凭证：设计凭证不分模式铸造」）。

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
- `grep "reports none|reports no missing entry" thincoder-core/prompts` → 命中 `knowledge/tool-batch.md` ∥ `persona-engineering.md` 各一处（同规则他面，六面表已各自判定）。
- `grep "§3|VERDICT" thincoder-core/**/*.mjs` → 定到 `advisor-settle.mjs` ∥ `batch-record-write.mjs` ∥ `batch-segment-vocab.mjs` 的轨判据。

相关 = 本批判读与落点，其余无关。

**库外**：沿用 §1 B 类（提示词文本，外部断言零），本席未新增外部断言。

**最近先例**：`existing: docs/core/design/BATCH-RECORD.md §4.5（六面逐面判读表）· name: "## Batch-record §3 landing" · consumers: advisor-design.md ∥ advisor-round1.md ∥ advisor-round2.md ∥ advisor-round3.md`。不新建段名、不新建标签，只在该段内按判读表的两支形落地。

**代码面新造名的三问**：

- `reviewHoldsBatchWrite` —— `none found: thincoder-core/advisor/*.mjs ∥ thincoder-core/agent-tools/batch.mjs ∥ docs/core/design/*.md 三面查过`，同一事实今天只有 `advisor/loop.mjs` 里一处无名内联表达式，没有可复用的具名谓词 ⇒ 新立。消费者 = `messages.mjs` 两处出口 ∥ `run.mjs` 的 `buildPinnedBrief` 调用处 ∥ `loop.mjs` 的 `advisorToolsFor`。
- `writesSection3` —— `none found:` 同上三面（现有参数 `designToken` / `designId` 只承载凭证，不承载轨）⇒ 新立。
- 注入句本身不是命名装置，是措辞，按轨两支各一句，不改称呼。

**集成增量（对 `test/RTM.md`）**：零条。文本面不改变任何既有用例所断言的业务可观察结果；代码面改变的是评审进程拿到的提示措辞与工具表，那是机制内部的投递，没有用户从业务入口走得到的差异。RTM 里与评审落档相关的 `CLI 17` ∥ `CLI 24` 断言的是结算落档与签发，不断言措辞，也不断言评审实例的工具表。

**集成增量（对 `test/RTM.md`）**：零条。本改动不改变任何既有用例所断言的业务可观察结果，也不属于产品真正需要的业务场景——评审席报告正文的措辞不是用户从业务入口走得到的结果。RTM 里与评审落档相关的 `CLI 17` ∥ `CLI 24` 断言的是结算落档与签发，不断言报告措辞。

## §3 设计评审（评审子代理）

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

## §4 用户批准（主 agent）
## §5 实施记录（eng-coder）
## §6 验证与收口（父代理）
