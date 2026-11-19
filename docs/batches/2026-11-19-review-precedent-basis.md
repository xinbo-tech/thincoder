# 2026-11-19 · review-precedent-basis
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-19 · 来源 = 来源 = 用户判「设计评审把可丢弃的批档当成了规范依据」，要求评审只看需求档与设计档。
> 台账 = #2568（core · 归批）。前情 = 无（独立批）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-19
批起 sha = 6a8d3df8cb90a2716c4811c8efb5439fb34dae17
<§1 模板占位：本批条目 / 关键判据 / 授权口径>

### 需求来源

用户判定：设计评审把批档当成规范依据。原话：「我知道了，你要改设计评审的提示词，让它清楚批档不能作为依据，只能看需求和设计」

触发实例：本会话另一批（`prompt-dedup`）的设计评审以同主题先例批档的裁定为据，要求设计向先例解释偏离；而那份批档自身写着「a record that can be dropped whole is a log, not a map」。

### 已定决定

- **已定决定**：设计评审的唯一依据是需求档与设计档；批档不构成依据，连线索都不是 · 用户原话：「批档连线索意义也没有！唯一的依据是需求和设计文档。」 · 时间：2026-11-19 17:38

### 库内调研

库内 = 已查：`precedent|先例` 于 prompts/advisor*.md → 仅 `advisor-design.md` 的「Closest-precedent check」条命中，轮次提示词干净

库内 = 已查：`precedent|prior batch|batch record` 于 `advisor-design.md` → 该档自身已声明批档「a record that can be dropped whole is a log, not a map」，与本条把批档列为基准坐标自相矛盾

### 库外调研

库外 = B 类：改动面 = `thincoder-core/prompts/advisor-design.md`（纯提示词文本，无依赖、无外部 API）；外部断言 = 零

### 改动面（设计席据出逐字终稿）

清除「Closest-precedent check」整条（`advisor-design.md` 第 9 项，含偏离理由、无先例声明与其 Why 三条子项），后续检查项顺序重编号。

清除后评审不看任何先例：既不要求 §2 产出先例行，也不因设计偏离既有形态而要求解释。判断标准只来自需求档与设计档。

同批须一并清除的其余锁死点（父侧已扫出，设计席据以定逐字改法）：

`discipline-engineering.md` 设计要求里「survey similar implementations, design sections and precedent batches and align existing components, layout, criteria and wording first」——把先对齐现有形态设为默认，须去掉对齐义务，只保留了解现状。

`persona-eng-designer.md` 两处引用「precedent line」（作为设计档的禁入项）——先例行整体取消后即悬空，须一并清除。

保留反向条款：`discipline-engineering.md` 的「precedent is not grounds for exception」与「Age, prior batches, existing inventory and landed precedent do not qualify」，它们本就说先例不能当例外理由，与本次方向一致。

normal 面 `knowledge/normal-coding-workflow.md` 的同一套 closest-precedent line 要求，待用户裁定是否同批清除。

### 边界

只动该条；不动其余检查项、不动轮次提示词、不新增检查项。

### 覆盖账

覆盖账 = #2568

### 措辞精确化（父侧裁定 · 2026-11-19 17:43）

用户指出：「"文档"这个词太宽泛了，批档也会被包括进去。」

裁定：依据语境里的一切泛称（「文档」「documents」「docs」「材料」）一律换成具体的两层——**需求档与设计档**；并显式排除批档：批档不作依据，也不作线索。

`METHODOLOGY.md` F2-6 的改法据此修正：不写「调查同主题现行实现与文档」，写「调查同主题现行实现与需求档、设计档」；验收项删去「最近先例、采用点和不采用的原因」。

`advisor-design.md` 清除 Closest-precedent check 之后，须补一句正面封口：评审的判断依据只来自需求档与设计档，批档不提供任何判据。不补这句，其余检查项里的泛称仍会把批档漏回来——删除只拿掉了那条明写的入口，没堵住泛称这个暗门。

同一条口径适用于 `discipline-engineering.md` 与 `persona-eng-designer.md` 的改动：凡出现依据来源的地方，写成「需求档与设计档」，不写泛称。

### F2-6 补裁（父侧 · 2026-11-19 17:50）

上一版 §1 只写了「F2-6 换泛称 + 删验收『最近先例、』」，**漏了标准列的「优先对齐；偏离须给理由」**。该子句是锁死的核心：设计偏离现有实现即须自证，等于把现有形态定为默认答案。

补裁：`docs/core/standards/METHODOLOGY.md` F2-6 标准列删「优先对齐；偏离须给理由」，只留「设计前先调查同主题现行实现和需求档、设计档」；验收列按原裁定删「最近先例、」，留「采用点和不采用的原因」。

F2-6 的逐字终稿请写进 §2。

### 三条裁定（用户 · 2026-11-19 17:57）

- **已定决定**：认可 2.3 的删除——`Deviating requires a concrete capability or contract failure, not taste or a nicer shape.` 整行删（它是「偏离须给理由」在提示词面的对应句，只删标准档等于规则删一半） · 用户原话：「一，删除」 · 时间：2026-11-19 17:57
- **已定决定**：需求档 `docs/core/requirements/ENGINEERING-MODE-V2.md` §7.3 的「调查先例、」改为「勘察现有需求和设计文档、」 · 用户原话：「二，不要求调查先例了，勘察现有需求和设计文档即可。」 · 时间：2026-11-19 17:57
- **已定决定**：Project Guide 只提供上下文，不作为判据；判据仍只来自需求档与设计档 · 用户原话：「三，接受建议。」 · 时间：2026-11-19 17:57

需求档 §7.3 已由父侧同轮改毕（`勘察现有需求和设计文档、编写设计和批次 §2，核对需求是否可设计。`）。

Project Guide 的判据归属写进 §2，由本轮 fix round 出逐字终稿：`advisor-design.md` 末段 `Judge against the Project Guide (when present in the review context) and the review criteria in this prompt` 须改为 Project Guide 仅提供上下文、判据只来自需求档与设计档，否则与封口句自相矛盾。

### 设计档档头关联行不在本批范围（父侧 · 2026-11-19 17:58）

设计席上抛：`docs/core/design` 五十九档首行与 `PATH-RESOLUTION.md §1.1` 带「最近先例」行，问是否同批清。

父侧逐行核实：这些行的引用目标全部是**设计档**——`ARCHITECTURE.md`、`ADVISOR-GUARDS.md`、`AGENT-LOOP.md`、`LEDGER.md` 等；两处例外为 `docs/README.md`（文档地图）与 `docs/cli/requirements/FEATURES.md`（需求档）。按本批口径「依据 = 需求档 + 设计档」，这些行内容合规：它们描述同一机制在不同设计档之间的分工，与「拿历史做法压人」不是一回事。

**裁定：一处不删，全部保留。** 本批只清评审侧的判据机制，以及各档里把「依据」写成泛称、从而能把批档漏进来的入口。

父侧先前令其删除 `ENGINEERING-MODE-V2.md` 第 4 行的指令**作废**——该行同样指向设计档，同属合规。

连带约束：`§2` 不得把这五十九行或 `PATH-RESOLUTION.md §1.1` 写进任何改动项；机读清单仍是本批九档；验收读数写「本批改动九档零命中」，不写全目零命中。

### 勘察证据行落点裁定（父侧 · 2026-11-19 19:20）

实施席 #12 上抛：四档对 survey-evidence line 的落点写了互斥答案。指设计档的一侧是 `discipline-engineering.md` 的「as a survey-evidence line in the design doc.」与 `normal-coding-workflow.md` 的「the design doc carries a **survey-evidence line**」。

指批档 §2 的一侧是 `persona-eng-designer.md` 的「and its survey lines.」与 `advisor-design.md` 判据 9 的「batch record §2 carries a survey-evidence line」。

**裁定：归批档 §2。** 该行记的是本轮查了什么，属一次性事实；设计档只记目标状态、不承载过程。且 `persona-eng-designer.md` 自述这些在 batch closes 后不再成立，判据 9 与 What-must-not-appear 已指 §2。

需改：`discipline-engineering.md` 与 `normal-coding-workflow.md` 各一处措辞改为指 §2；`persona-eng-designer.md` 两处已指 §2，作对齐确认。

设计含义已变，改 §2 后重新评审，用新 token 实施；现 token 不再使用。

### 勘察证据行对象裁定（父侧 · 2026-11-19 20:10）

代码评审 #16 的 🔴：§2 10.6 用 `勘察证据行|survey-evidence` 扫 `docs/core` 得零命中，据此宣布不牵动设计档语句；而在盘形式是 `> 勘察证据：已读…`，该串命不中，零命中是探针窄于对象。

裁定：**设计档档头的 `> 勘察证据：` 保留，61 行为档级常驻说明。** 它记本仓已读的需求与设计档；`advisor-design.md` 判据 9 的 survey-evidence line 记公共源文档，即哪些仓库、哪些文件、有无相关或 `已查无`。两者对象不重叠，不互替。

需改 §2 的结论句而非设计档：写明两类对象的分界，以及扫描串必须覆盖在盘形式，不得以窄探针的零命中充当「已清」。

### `documents` 泛称裁定（父侧 · 2026-11-19 20:11）

代码评审 #16 的 🔵#6：`knowledge/doc-lookup.md` 同节仍留泛称 `report the queries, documents and code you checked`，与本节已收紧的 `Name each checked requirement document or design document` 并存。

裁定：**清。** 本批口径是泛称会把批档包进来，依据语境只认需求档与设计档。收紧为 `report the queries, the requirement documents and design documents, and the code you checked`。

设计席出逐字终稿，计入受影响文件段与验收；该档本轮已在改动面内，不新增文件。

## §2 批次任务与设计（eng-designer）
**状态行**：设计完成（fix round 五轮：按 §1 20:11「documents 泛称裁定」把 doc-lookup 查询回报句写进机制设计 5.2、改动面三处、验收第 8 条与 KD17，并把该条从上抛项改为待落地一处；20:10 对象裁定与探针纪律已在 10.6 与「勘察证据」条内；其余上抛项见「上抛项」节（待裁一条：SPEC-PROMPT-PIPELINE ⑥ 先例检查委派句））

### 本批条目（覆盖）

- `#2568`（core · 归批）review-precedent-basis。方向：**清除跟先例相关的内容，不能被先例锁死了改变。**
- 口径（本批唯一依据，用户原话）：「批档连线索意义也没有！唯一的依据是需求和设计文档。」「"文档"这个词太宽泛了，批档也会被包括进去。」⇒ 依据语境只写**需求档与设计档**；批档不作依据、不作线索；批档的裁定不高于代码，也不与现实冲突。
- 改动面（九档）：
  - `thincoder-core/prompts/advisor-design.md` 六处：删 `Closest-precedent check` 整条并顺序重编号；`## Review Criteria` 开头补正面封口；目标边界条把批档限定为任务书与结算面；文档归属项与其严重度行把 `existing document(s)` 收紧为需求档与设计档；末段 Project Guide 句降为上下文，判据归需求档与设计档。判据 9 已写 `batch record §2 carries a survey-evidence line`，落点裁定后一字不动（对齐确认）。
  - `thincoder-core/prompts/discipline-engineering.md` 四处：设计段 survey 项只留了解现状；同段「偏离须自证」句删除；调研项删 `precedents`；设计段 survey-evidence 行的落点由 `in the design doc` 改指 `batch record §2`。
  - `thincoder-core/prompts/persona-eng-designer.md` 三处：两处 precedent line 引用清除；Step 1 读取义务的 `the docs` 收紧为需求档与设计档。`and its survey lines.` 与 `· the survey lines ·` 已指 §2，落点裁定后一字不动（对齐确认）。
  - `thincoder-core/prompts/common.md` 一处：优先级表第 4 条写明 `Project docs` 与 `design docs` 指需求档与设计档，批档不在其内。
  - `thincoder-core/prompts/knowledge/doc-lookup.md` 三处：核查依据句删 `or precedent`，限定为需求档与设计档；survey-evidence 行的落点由泛称 `in a document` 收紧为 `in batch record §2`；查询回报句的 `documents` 泛称按 §1「`documents` 泛称裁定」收紧为需求档与设计档。
  - `thincoder-core/prompts/knowledge/normal-coding-workflow.md`：整套 closest-precedent line 清除（产出要求、格式行、alignment 项、`no same-kind precedent` 声明）；survey-evidence 行的落点改指批档 §2，共四处——Deliver 行、与问句对举的 setting 句、Medium 与 Small 两条 tier 描述。
  - `thincoder-core/prompts/knowledge/tool-operations.md` 一处：process document 的命中不作判据，也不作线索。
  - `docs/core/design/ADVISOR-CONVERGENCE.md` 一处：§8.2 评审维度删「同类先例」。
  - `docs/core/standards/METHODOLOGY.md` 一处：F2-6 去泛称「文档」、删「优先对齐；偏离须给理由」、删先例验收项。
- 保留（方向相反，本就否定先例作例外理由）：`discipline-engineering.md` 的 `### Rules & exceptions (precedent is not grounds for exception)` 与其中的 `Age, prior batches, existing inventory and landed precedent do not qualify.`。
- 保留义务、改落点：`discipline-engineering.md` 与 `knowledge/normal-coding-workflow.md` 的 survey-evidence line 义务（查公共源文档，与先例无关）原样保留；其落点按 §1「勘察证据行落点裁定」统一到批档 §2，设计档不再承载该行。

### 机制设计（逐字终稿）

**一、`thincoder-core/prompts/advisor-design.md`：六处。**

1.1 **删条 + 重编号。** 删掉 `## Review Criteria` 里以 `9. **Closest-precedent check**` 起、到 `   **Why**: a line left out is indistinguishable from a survey that did not happen.` 止的四行，含两条子项 `**For an intended deviation the rationale must be explicit**` 与 `**No precedent**`。

重编号顺延：原 10 → 9 · 11 → 10 · 12 → 11 · 13 → 12 · 14 → 13。只改行首编号数字，缩进与其余文字一字不动；`1 … 8` 与 `6b` 不变。删后该节编号读作 `1 … 8, 6b, 9 … 13`。

1.2 **正面封口**（新增，紧跟 `Evaluate the design against these dimensions:` 之后、`1. **Requirements coverage**` 之前，三行原文）：

```text
**Judge against the requirement documents and the design documents, plus the standards layer carried in the review context. A batch record is neither a criterion nor a lead.**
A precedent batch, an earlier round or a ruling recorded in one supplies no criterion, and no finding rests on it.
What §2 declares for this design — its acceptance lines, affected files and integration delta — is read there as the design's own statement, not as authority over it.
```

1.3 **目标边界条**（`**The declaration narrows, never widens**` 那一条）。

改前：

```text
   **The declaration narrows, never widens**: however type / target / status / reason / exclude are written, the target is capped at what this round can judge — batch record §1–§3 plus the documents in the review scope, and inside those documents only the parts this batch changed.
```

改后：

```text
   **The declaration narrows, never widens**: however type / target / status / reason / exclude are written, the target is capped at what this round can judge.
   **Judge against the requirement documents and the design documents, plus the standards layer carried in the review context. A batch record is neither a criterion nor a lead.**
   The cap covers the batch record, the requirement documents, the design documents and the standards layer in the review scope, and inside those documents only the parts this batch changed.
   **The batch record enters the target as the task book (§2) and the settlement face (§1, §3), never as a criterion.**
```

1.4 **文档归属项**（`7. **Document ownership**`）。句末 `Does the wording duplicate or contradict existing documents?` 改为 `Does the wording duplicate or contradict an existing requirement document or design document?`

1.5 **文档归属严重度行**。改前：`- Wording that CONTRADICTS an existing document (same mechanism described differently in two places) → 🔴.` 改后：`- Wording that CONTRADICTS an existing requirement document or design document (same mechanism described differently in two places) → 🔴.`

1.6 **末段 Project Guide 句**。改前：

```text
- Judge against the Project Guide (when present in the review context) and the review criteria in this prompt — a project file you assume instead of reading becomes a criterion you invented.
```

改后：

```text
- **The Project Guide is context, never a criterion**: when present in the review context it maps the project's structure — read it rather than assuming a project file; it grounds no finding, and it never stands in for the requirement document or design document's own words.
  What you judge against is the review criteria in this prompt, applied to the requirement documents, the design documents and the standards layer the review context carries.
```

依据 `thincoder-core/prompts/advisor-design.md`「- Judge against the Project Guide (when present in the review context) and the review criteria in this prompt — a project file you assume instead of reading becomes a criterion you invented.」

§1「三条裁定」第三条：Project Guide 只提供上下文，不作为判据。原句把 Project Guide 与 `the review criteria in this prompt` 并列成判据面，而 Project Guide 既非需求档也非设计档，留着与本批 1.2 的封口句直接相抵（KD11）。第二句把判据面收回到「本提示词的评审判据 × 需求档与设计档」，与 1.2 同源。

**二、`thincoder-core/prompts/discipline-engineering.md`：三处。**

2.1 设计段 survey 项。改前：

```text
   - Survey similar implementations, design sections and precedent batches and align existing components, layout, criteria and wording first.
```

改后：

```text
   - Survey similar implementations, the requirement documents and the design documents to learn how the current state is built.
```

删的是对齐子句与 `precedent batches`；不另写「无对齐义务」的否定句，理由见 KD4。

2.2 调研项。改前：`- **Research in-repo every batch.** Use `doc_search` for prior decisions, precedents and current implementation on the touched surface.`

改后：`- **Research in-repo every batch.** Use `doc_search` for prior decisions and current implementation on the touched surface.`

2.3 同段「偏离须自证」句。改前：

```text
   - Deviating requires a concrete capability or contract failure, not taste or a nicer shape.
```

改后：整行删除，不写替代句。

依据 `thincoder-core/prompts/discipline-engineering.md`「- Deviating requires a concrete capability or contract failure, not taste or a nicer shape.」

这一句就是 §1「F2-6 补裁」从标准层删掉的「偏离须给理由」在提示词面的同一规则。补裁的判据逐字 =「设计偏离现有实现即须自证，等于把现有形态定为默认答案。」

D11 要求一条规则同轮改遍各层：只删标准层会把这条规则删一半，而实现者读的是提示词面。下一句 `Treat divergence for its own sake as a violation.` 保留：它禁的是无理由的为异而异，不把现有形态定为默认答案（KD10）。

**三、`thincoder-core/prompts/persona-eng-designer.md`：三处。**

3.1 `### The design doc — what is true now` 段末：`and its precedent or survey lines.` 改为 `and its survey lines.`

3.2 `### Batch record §2 — this batch's account` 段：`· the precedent and survey lines ·` 改为 `· the survey lines ·`

3.3 Step 1 读取义务。改前：`Read the code, the docs and any existing design for this mechanism first.`

改后：`Read the code, the requirement documents and the design documents for this mechanism first.`

**四、`thincoder-core/prompts/common.md`：优先级表第 4 条。** 原句保留，后接两行收紧：

```text
4. Project docs, AGENTS.md and design docs; docs win over conflicting code, and you tell the user before changing that code.
   Here "project docs" and "design docs" mean the requirement documents and the design documents — never a batch record.
   A batch record's ruling outranks neither code nor what reality shows.
```

**五、`thincoder-core/prompts/knowledge/doc-lookup.md`：两处依据来源泛称。**（该档第三处是 survey-evidence 行的落点，见 10.4；两处合起来即改动面记的三处。）

5.1 核查依据句。

改前：`Name each checked document or precedent and quote its key text verbatim from this turn.`

改后：`Name each checked requirement document or design document and quote its key text verbatim from this turn.`

5.2 同档 `## Check the docs before you act` 的查询回报句（§1「`documents` 泛称裁定」）。

改前：`When the docs are silent, proceed and report the queries, documents and code you checked.`

改后：`When the docs are silent, proceed and report the queries, the requirement documents and design documents, and the code you checked.`

依据 `thincoder-core/prompts/knowledge/doc-lookup.md`「When the docs are silent, proceed and report the queries, documents and code you checked.」

5.1 收紧的是「查了什么」的记法，这一句是「查了之后报什么」；同一节两处都用泛称，只收一处等于给批档留另一个入口（D11）。§1 已给定逐字改法，本轮不加不减（KD17）。

**六、`thincoder-core/prompts/knowledge/normal-coding-workflow.md`：整套 closest-precedent line 清除。**

6.1 改前：

```text
- **Survey existing practice**: how similar / same-kind features are already implemented, the matching section of an existing design doc, existing tool-face practice — **align first** (follow the existing shape: component ∥ criteria ∥ wording);
  for an intended deviation, state plainly why the existing form does not apply; where there is no same-kind precedent to survey, say "no same-kind precedent" explicitly.
```

改后：

```text
- **Survey existing practice**: how similar / same-kind features are already implemented, the matching section of an existing design doc, existing tool-face practice — to learn how the current state is built.
```

6.2 改前：

```text
- **Deliver two lines (into the design doc itself — a plan in your reply text does not count)**: the design doc carries a **closest-precedent line**
  (precedent coordinates + alignment ∥ deviation rationale) + a **survey-evidence line** (which public source docs were checked ∥ whether anything was relevant — a "none relevant" result is recorded too).
  **The survey-evidence line and the ask-side checked-evidence line share one shape** — both record "what was checked"; the setting differs: one in a doc, one in a question.
```

改后：

```text
- **Deliver one line (into the design doc itself — a plan in your reply text does not count)**: the design doc carries a **survey-evidence line** (which public source docs were checked ∥ whether anything was relevant — a "none relevant" result is recorded too).
  **The survey-evidence line and the ask-side checked-evidence line share one shape** — both record "what was checked"; the setting differs: one in a doc, one in a question.
```

6.3 改前：

```text
- **Good example (follow this shape — coordinates in path form / placeholders only; another doc's section numbers stay out of the prompt body, since they go stale and send the reader guessing)**:
  `Closest precedent: <path>:<line>` (how the same-kind feature is already implemented) — alignment: <which items of the existing shape you follow (component ∥ criteria ∥ wording)>; deviation: <why this note does not fit the existing shape> — rationale: <one line of cause>.
  `Survey evidence: checked <public source path> ∥ <public source path>` — relevant: <which criterion was adopted>; irrelevant sources <N>.
- **Who checks**: the independent review at step 2 of the closeout full chain (`advisor` `type:"design"`) checks these two lines item by item — a missing line reads the same as one nobody made explicit.
```

改后：

```text
- **Good example (follow this shape — coordinates in path form / placeholders only; another doc's section numbers stay out of the prompt body, since they go stale and send the reader guessing)**:
  `Survey evidence: checked <public source path> ∥ <public source path>` — relevant: <which criterion was adopted>; irrelevant sources <N>.
- **Who checks**: the independent review at step 2 of the closeout full chain (`advisor` `type:"design"`) checks this line item by item — a missing line reads the same as one nobody made explicit.
```

**七、`thincoder-core/prompts/knowledge/tool-operations.md`：process document 的命中。**

改前：`Treat a hit in a process document as a lead, not a finding.`

改后：`A hit in a process document is neither a criterion nor a lead: it grounds no finding, and it never stands in for the requirement or design document's own words.`

下一行 `Open the requirement or design state document identified by such a hit before relying on it.` 保留：靠的是状态档自己的话，命中只用来找到它，理由见 KD9。

**八、`docs/core/design/ADVISOR-CONVERGENCE.md`：§8.2 评审维度。**

改前：`设计评审检查同类先例、勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`

改后：`设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`

**九、`docs/core/standards/METHODOLOGY.md`：F2-6。**

本轮 `grep` 模式 `F2-6` 于该档，在盘读作：

```text
| F2-6 | 设计前先调查同主题现行实现和需求档、设计档 | 能指出采用点和不采用的原因 |
```

改法逐字照 §1「F2-6 补裁」：泛称「文档」换「需求档、设计档」，标准列删「优先对齐；偏离须给理由」，验收列删「最近先例、」。补裁理由逐字 =「该子句是锁死的核心：设计偏离现有实现即须自证，等于把现有形态定为默认答案。」

该行已在盘，本档不再进落地席的待办；验收只做回读（下文第 12 条）。

同一规则在提示词面的复本同轮落地：`discipline-engineering.md` 的 survey 项（第二条 2.1）与「偏离须自证」句（第二条 2.3）、`normal-coding-workflow.md` 的 `align first` 子句（第六条 6.1）。

扫描面 = `F2-6`、`优先对齐`、`偏离须给理由`、`Deviating requires`、`align first` 五串于 `thincoder-core/` 与 `docs/core/`：`优先对齐` 与 `偏离须给理由` 于 `docs/core` 零命中；提示词面复本由机制设计 2.1、2.3 与 6.1 同轮落地。保留项 `能指出采用点和不采用的原因` 由 §1「F2-6 补裁」逐字保留，不属扫描面：五串判的是被删的语句，两者并存不矛盾。

**十、`thincoder-core/prompts/discipline-engineering.md`、`knowledge/normal-coding-workflow.md`、`knowledge/doc-lookup.md`：勘察证据行落点统一到批档 §2。**

依据 §1「勘察证据行落点裁定」：该行记的是本轮查了什么，属一次性事实；设计档只记目标状态、不承载过程 ⇒ 落点归批档 §2。四档现文互斥，指设计档的一侧在本条改正，指 §2 的一侧作对齐确认。

10.1 `discipline-engineering.md` 设计段。

- 改前：`- Write what was checked and relevance, including no relevant result, as a survey-evidence line in the design doc.`
- 改后：`- Write what was checked and relevance, including no relevant result, as a survey-evidence line in batch record §2.`

10.2 `knowledge/normal-coding-workflow.md` 的 Deliver 行与 setting 句。改前：

```text
- **Deliver one line (into the design doc itself — a plan in your reply text does not count)**: the design doc carries a **survey-evidence line** (which public source docs were checked ∥ whether anything was relevant — a "none relevant" result is recorded too).
  **The survey-evidence line and the ask-side checked-evidence line share one shape** — both record "what was checked"; the setting differs: one in a doc, one in a question.
```

改后：

```text
- **Deliver one line (into batch record §2 itself — a plan in your reply text does not count)**: batch record §2 carries the **survey-evidence line** (which public source docs were checked ∥ whether anything was relevant — a "none relevant" result is recorded too).
  **The survey-evidence line and the ask-side checked-evidence line share one shape** — both record "what was checked"; the setting differs: one in the batch record, one in a question.
```

10.3 同档 `### Match the process to the task scale` 两条 tier 描述（Medium ∥ Small）。

- 改前 Medium：`the design doc = the short form (change points + the two artifact lines + boundaries)`。
- 改后 Medium：`the design doc = the short form (change points + boundaries)`，同一 tier 行的句末接 `; the survey-evidence line sits in batch record §2.`，位置在既有子句与 `Use `task`.` 之间。
- 改前 Small：`the design doc = the minimal form (the two artifact lines + a one-line approach)`。
- 改后 Small：`the design doc = the minimal form (a one-line approach)`，同一 tier 行的句末接同一句，位置同上。两条其余文字一字不动。

改前两串已不在盘，逐字见 `git diff HEAD -- thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的减号行。

落盘现文读作 `… to be documented too); the survey-evidence line sits in batch record §2. Use `task`.` 与 `… (even one-line fixes land there); the survey-evidence line sits in batch record §2. Use `task`.`。

原句里的「两条」= 先说例行 + 后勘察证据行；删掉先说例行后该计数为假。§5 二·2 报的 out-of-list 改动就是这两处，本席承接并入本条。

10.4 `knowledge/doc-lookup.md` 依据句。

- 改前：`Use the same evidence form for a question and for a survey-evidence line in a document.`
- 改后：`Use the same evidence form for a question and for a survey-evidence line in batch record §2.`

10.5 对齐确认（一字不动）：`advisor-design.md` 判据 9 现文 `check whether batch record §2 carries a survey-evidence line`；`persona-eng-designer.md` 的 `and its survey lines.`（设计档禁入项）与 `· the survey lines ·`（§2 承载项）。

10.6 两类对象分界，本批都不改设计档：

- 设计档档头的 `> 勘察证据：…` 是档级常驻说明，记本仓已读的需求与设计档。`docs/core/design` 逐档实读 61 档带该行（量法见下），本批保留不动（§1「勘察证据行对象裁定」；同一裁定的相邻一条把 `> 相邻设计档：…` 关联行按「设计档档头关联行不在本批范围」保留，KD12）。
- `advisor-design.md` 判据 9 要的 survey-evidence line 是另一件事：记公共源文档——哪些仓库、哪些文件、有无相关或 `已查无`。它与档头那行对象不重叠、不互替。

探针纪律：扫描串必须覆盖在盘形式。`docs/core/design` 全部 `.md` 逐行走 `startsWith('> 勘察证据：')` 得 61 档命中；同一批文件走 `勘察证据行|survey-evidence|survey evidence` 得 0 命中——两者并存即证明该探针窄于对象，其零命中不能写成「不牵动设计档」。（`node` 逐行，D15 单标尺；读数住 §2 与命令输出。）

`ADVISOR-CONVERGENCE.md` §8.2 的「设计评审检查勘察证据」仍成立——判据 9 读的是 §2 那一行，不是档头那行。

同轮扫除的复本：10.3 两条 tier 描述不含 `precedent`、也不含 `design doc carries`，按先例扫描与按旧措辞扫描都会漏；它把同一落点写了第二、第三遍，D11 要求同轮改遍。

### 设计档落点

本批改一处设计档：`docs/core/design/ADVISOR-CONVERGENCE.md` §8.2「设计与文档」，现文读作 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`——原文把「同类先例」列成设计评审要检查的一项，删掉该判据条后同句收正，否则设计档描述的是不存在的检查项。只删不补依据规则句的理由 = D2 单源：评审判据的原文本归提示词档，该档档头自己写着 `落点原文归各提示词档自己`，§8.2 重述一遍就是第二个会漂的副本。

`ADVISOR-CONVERGENCE.md` §8.4 的落点表只列目标域两条轴（时间轴、空间轴），本条落点是 §8.2 的维度句，故该表不加行也不删行。

标准层 `docs/core/standards/METHODOLOGY.md` 的 F2-6 已在盘收正，逐字见机制设计第九条。其余设计档不按条目编号引用评审判据：`docs/core/design` 检索 `Closest-precedent` 与 `criterion \d` 零命中。

### 勘察证据

- `docs/core/design` 的 `同类先例|相邻设计档`：命中 `ADVISOR-CONVERGENCE.md` §8.2 的维度句（已在盘改毕，见「设计档落点」），以及设计档档头的 `> 相邻设计档：…` 关联行与 `PATH-RESOLUTION.md` 的 `### 1.1 相邻设计档` 一节。这些关联行点名的是本仓现有设计档，另有一处点名 `docs/README.md` 文档地图、一处点名 `docs/cli/requirements/FEATURES.md` 需求档，`CONTEXT-COMPACTION.md` 那行同时点名 `turn-projection.mjs` 等代码符号，没有一行指向批档；按 §1「设计档档头关联行不在本批范围」的裁定，本批不动（KD12）。
- `thincoder-core/prompts` 全目录 `precedent|先例`：命中 `advisor-design.md`（待删的那条）、`discipline-engineering.md`（设计段 survey 项、调研项、`### Rules & exceptions (precedent is not grounds for exception)`、`Age, prior batches, existing inventory and landed precedent do not qualify.`、`State a brief checkable cause, lesson or precedent`）、`knowledge/doc-lookup.md`、`knowledge/document-writing.md`、`knowledge/normal-coding-workflow.md`、`persona-eng-designer.md`（两处）。`knowledge/tool-operations.md` 不含该词，它按口径改的是 process document 的命中句。
- `thincoder-core/` 与 `docs/core/` 的 `criterion \d`：唯一命中 `thincoder-core/prompts/persona-engineering.md` 的 `use criterion 4 for evidence`，那指代码评审判据，与本节编号无关 ⇒ 重编号不牵动其他档。
- `test/`：`advisor-design|Closest-precedent|precedent batches` 仅 `test/integration/review-standards-injection.test.mjs` 一处注释提到该档名，不断言本条文字；`test/RTM.md` 零命中。
- `docs/core/requirements`：`先例|precedent` 命中 `ENGINEERING-MODE-V2.md` §7.3 与 `ENGINEERING-MODE-V2-SPEC-PROMPT-PIPELINE.md` ⑥「设计取舍与先例检查按当前方法论，不在本规格另设“禁止候选对比”等规则。」。前者原把「调查先例」写成设计席职责，本批去掉先例检查后该职责无处落地；需求层归主 agent，已按 §1「三条裁定」第二条同轮改毕，本轮复核在盘读作 `勘察现有需求和设计文档、编写设计和批次 §2，核对需求是否可设计。`。
- 公共源半幅：本批九档全是仓内提示词与文档，无仓外依赖、无外部 API、无对外部系统的断言，故库外 = B 类、外部断言 = 零（该行记在 §1「库外调研」）。
- 相关 = 无设计档按条目编号引用评审判据；无用例断言本条文字；提示词面无一行把先例写成例外理由。
- `docs/core/design` 的勘察证据行分两类，本轮实读（`node` 逐行，D15 单标尺）：① 档头 `> 勘察证据：…` 61 档命中——档级常驻说明，记本仓已读的需求与设计档，本批保留不动；② `勘察证据行|survey-evidence|survey evidence` 0 命中。②的零命中与①并存，即该探针窄于对象，不能当「设计档无勘察证据行」的证据；判据 9 要的那一行只在批档 §2。另 `> 相邻设计档：…` 59 档命中，属 KD12 保留面。
- 设计档档头现名确认：`docs/core/design` 全目录关联行读作 `> 相邻设计档：…`（`ARCHITECTURE.md`、`ADVISOR-CONVERGENCE.md`、`BATCH-RECORD.md` 等逐档），`PATH-RESOLUTION.md` 读作 `### 1.1 相邻设计档`；本批不删不改（KD12）。

### 受影响文件与档位（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
| thincoder-core/prompts/advisor-design.md | — |
| thincoder-core/prompts/discipline-engineering.md | — |
| thincoder-core/prompts/persona-eng-designer.md | — |
| thincoder-core/prompts/common.md | — |
| thincoder-core/prompts/knowledge/doc-lookup.md | — |
| thincoder-core/prompts/knowledge/normal-coding-workflow.md | — |
| thincoder-core/prompts/knowledge/tool-operations.md | — |
| docs/core/design/ADVISOR-CONVERGENCE.md | — |
| docs/core/standards/METHODOLOGY.md | — |
```

档位结论：九档都是 `.md`，按 CODE-TIER §1「对象是源代码文件和测试文件，不是文档」不进拆分判据，无一越档。

落地席：待落地一处 = 机制设计 5.2 的一行（`knowledge/doc-lookup.md` 的查询回报句）。
落地席：只做回读 = `docs/core/design/ADVISOR-CONVERGENCE.md` §8.2 与 `docs/core/standards/METHODOLOGY.md` 的 F2-6；机制设计一 … 十 的其余各条（含 10.1 … 10.4 六处）已由实施席落地，读数见 §5。

### 验收对照（读者读哪几节、读到什么算对）

1. `thincoder-core/prompts/advisor-design.md` 的 `## Review Criteria`：`grep -c "Closest-precedent"` 得 0；`**For an intended deviation` 与 `**No precedent**` 零命中；编号连读为 `1 … 8, 6b, 9 … 13`，无跳号无重号；`Evaluate the design against these dimensions:` 之后紧跟 `**Judge against the requirement documents and the design documents, plus the standards layer carried in the review context. A batch record is neither a criterion nor a lead.**`。
2. 同档 `**The declaration narrows, never widens**` 条读作四行：判域句、`**Judge against the requirement documents and the design documents, plus the standards layer carried in the review context. A batch record is neither a criterion nor a lead.**`（与 1.2 封口句字面一致）、覆盖句（批档 + 需求档 + 设计档 + 评审上下文的标准层）、`**The batch record enters the target as the task book (§2) and the settlement face (§1, §3), never as a criterion.**`；该条内 `batch record §1–§3 plus` 零命中。同档身份段第 3 项仍带 `the documents in the review scope`（评审对象范围，本批不动），故本项只判该条，不判全档。
3. 同档 `existing documents` 与 `an existing document (` 两串零命中，文档归属项与严重度行两处读作 `an existing requirement document or design document`。
4. 同档末段 `Important:` 列表：`Judge against the Project Guide` 零命中；该条读作 `- **The Project Guide is context, never a criterion**: when present in the review context it maps the project's structure — read it rather than assuming a project file; it grounds no finding, and it never stands in for the requirement document or design document's own words.`，紧跟次行 `What you judge against is the review criteria in this prompt, applied to the requirement documents, the design documents and the standards layer the review context carries.`——与机制设计 1.6 改后块逐字一致。
5. `thincoder-core/prompts/discipline-engineering.md`：
   - survey 项读作 `Survey similar implementations, the requirement documents and the design documents to learn how the current state is built.`。
   - `precedent batches`、`precedents`、`Deviating requires`、`No alignment duty`、`as a survey-evidence line in the design doc` 各零命中。
   - 该行读作 `- Write what was checked and relevance, including no relevant result, as a survey-evidence line in batch record §2.`。
   - `Treat divergence for its own sake as a violation.`、`### Rules & exceptions (precedent is not grounds for exception)` 与 `Age, prior batches, existing inventory and landed precedent do not qualify.` 仍在。
6. `thincoder-core/prompts/persona-eng-designer.md`：`precedent` 零命中；`Read the code, the requirement documents and the design documents for this mechanism first.` 在 Step 1；`and its survey lines.` 与 `· the survey lines ·` 在两处原位置。
7. `thincoder-core/prompts/common.md` 优先级第 4 条：`never a batch record` 与 `outranks neither code nor what reality shows` 各命中一次。
8. `thincoder-core/prompts/knowledge/doc-lookup.md`：`or precedent` 零命中，核查依据句读作 `Name each checked requirement document or design document and quote its key text verbatim from this turn.`；`survey-evidence line in a document` 零命中，该行读作 `Use the same evidence form for a question and for a survey-evidence line in batch record §2.`；`report the queries, documents` 零命中，查询回报句读作 `When the docs are silent, proceed and report the queries, the requirement documents and design documents, and the code you checked.`（本条前两句与第 1 ∥ 2 句已回读通过；第三句待落地席落盘后回读，读数见 §5）。
9. `thincoder-core/prompts/knowledge/normal-coding-workflow.md`：`closest-precedent`、`Closest precedent:`、`alignment:`、`same-kind precedent`、`the design doc carries a **survey-evidence line**`、`one in a doc`、`+ the survey-evidence line` 各零命中；`into batch record §2 itself` 命中一次、`batch record §2 carries the **survey-evidence line**` 命中一次、`the survey-evidence line sits in batch record §2` 命中两次（Medium ∥ Small）；`Survey evidence:` 示例行与 `checks this line item by item` 仍在。
10. `thincoder-core/prompts/knowledge/tool-operations.md`：`as a lead, not a finding` 零命中，该句读作 `A hit in a process document is neither a criterion nor a lead: it grounds no finding, and it never stands in for the requirement or design document's own words.`。
11. `docs/core/design/ADVISOR-CONVERGENCE.md` §8.2：该节 `同类先例` 零命中，句子读作 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`。
12. `docs/core/standards/METHODOLOGY.md`：F2-6 行读作 `| F2-6 | 设计前先调查同主题现行实现和需求档、设计档 | 能指出采用点和不采用的原因 |`（本轮回读已通过）；全档 `优先对齐`、`偏离须给理由` 各零命中。
13. 提示词与文档文字变化不改业务可观察结果，故不新增、不改写集成用例（见「集成增量」）。
14. `thincoder-core/prompts/advisor-design.md` 判据 9 与 `persona-eng-designer.md` 两处已指批档 §2（对齐确认，本批不改其字）：`batch record §2 carries a survey-evidence line`、`and its survey lines.`、`· the survey lines ·` 各命中。
15. §2 机制设计 10.6 与「勘察证据」条把两类对象写开：设计档档头 `> 勘察证据：…` 记本仓已读的需求与设计档、保留不动；判据 9 的 survey-evidence line 记公共源文档。10.6 读到探针纪律（扫描串必须覆盖在盘形式，窄探针零命中不算「已清」）与可复跑量法：`node` 逐行 `startsWith('> 勘察证据：')` 于 `docs/core/design` 全部 `.md` 得 61 档，同目录 `勘察证据行|survey-evidence|survey evidence` 得 0 命中。
16. §2 10.3 的改前两串与 `git diff HEAD -- thincoder-core/prompts/knowledge/normal-coding-workflow.md` 减号行逐字一致，改后现值与盘上 `… the survey-evidence line sits in batch record §2. Use `task`.` 逐字一致——评审轮次 5 第 2 ∥ 第 5 条据此闭合。

读数口径 = 上列九档，即本批改动的九个文件，逐条判；不扩到本批没动的档，也不写全目零命中。

### 集成增量（对 `test/RTM.md`）

零行：本批不改任何业务可观察结果，不加、不改、不删用例，`test/RTM.md` 无须改写。依据 `docs/core/design/ADVISOR-CONVERGENCE.md`「提示词文本与提示词选取的变化不改变业务可观察结果，故不因此新增集成用例」。

### 关键决策

- KD1 整条删，不改写成「只留了解现状」的版本。理由 = 用户裁定「不能被先例锁死了改变」；留着偏离理由条与 `No precedent` 条，先例就仍是判据面。
- KD2 重编号取顺延，不留空号。理由 = 编号是评审报告里指认判据的坐标，空号会让下一位读者以为漏了一条。
- KD3 保留 `Rules & exceptions (precedent is not grounds for exception)` 一族。理由 = 它们方向相反，本就是「先例不能当例外」，删掉会与新口径自相矛盾。
- KD4 `discipline-engineering.md` 的 survey 项只删对齐子句与 `precedent batches`，不写「无对齐义务」的否定句。理由 = 标准层 F2-6 同批已删「优先对齐；偏离须给理由」，提示词面留下的正面表述（先了解现状再设计）就是留存的义务；再补一句「无对齐义务」是给一条已删的规则立墓碑，正是 D8 禁止的写法。
- KD5 封口句带第三句，点明 §2 里的验收行、受影响文件与集成增量按设计自身声明读。理由 = 检查项 5、8、12 指名去 §2 读这三样；不写这半句，封口句与它们直接相抵，而 §1 边界要求不动其余检查项。
- KD6 `ADVISOR-CONVERGENCE.md` §8.2 同批改。理由 = 该句复述「设计评审检查同类先例」，删掉评审判据后它是错描述；设计档归设计席，同批收正不留悬空。
- KD7 标准层 F2-6 的改法逐字照 §1「F2-6 补裁」，不加不减。理由 = 标准层是另一层决定，用户已给定逐字终稿；补裁同时废掉上一版保留「优先对齐」的写法。
- KD8 `normal-coding-workflow.md` 只清先例、保留 survey-evidence line 与其公共源核查职责。理由 = 用户点名保留；normal 与 eng 同一口径，两套规则不能并存。
- KD9 `tool-operations.md` 的下一句 `Open the requirement or design state document identified by such a hit before relying on it.` 不动。理由 = 它靠的是状态档自己的话，命中只用来找到状态档，与「命中不作判据、也不作线索」不矛盾。
- KD10 「偏离须自证」句（`discipline-engineering.md` 设计段）同批删，`Treat divergence for its own sake as a violation.` 保留。理由 = 前者就是被删的「偏离须给理由」在提示词面的同一规则，留着等于规则只删了一半；后者禁的是无理由的为异而异，不把现有形态定为默认答案。
- KD11 Project Guide 降为上下文（第一条 1.6）。理由 = §1「三条裁定」第三条：Project Guide 既非需求档也非设计档，原句把它与评审判据并列成判据面，与本批 1.2 的封口句相抵；判据面只留「本提示词的评审判据 × 需求档、设计档与评审上下文携带的标准层」（KD13）。
- KD12 设计档档头的 `> 相邻设计档：…` 关联行与 `PATH-RESOLUTION.md` 的 `### 1.1 相邻设计档` 不进本批，不删也不改。理由 = 这些行点名的是本仓现有设计档（个别点名 `docs/README.md` 文档地图、`docs/cli/requirements/FEATURES.md` 需求档与代码符号），写的是同一机制在各设计档之间的分工，没有一行指向批档，按 §1「设计档档头关联行不在本批范围」的裁定保留。本批清的是评审侧的判据机制，以及让泛称把批档漏进来的入口；删档头关联行是口径扩张。
- KD13 封口句与判域句正面列举「需求档 + 设计档 + 评审上下文携带的标准层」，不写 `only`；判据 3 的 `judge the design against those standards files` 与 `persona-eng-designer.md` 的标准层义务一字不动。理由 = 用户那条裁定的对象是批档（过程记录、可整份丢弃、其裁定不约束任何东西），不是标准层；`docRoot.standards` 是现行规范、活判据，按「唯一依据 = 需求档 + 设计档」字面执行会误伤标准层——那是设计侧的漏洞，不是用户口径（§1「三条裁定」第三条 · 2026-11-19）。
- KD14 勘察证据行落点由设计档改到批档 §2（机制设计第十条）。理由 = §1「勘察证据行落点裁定」：该行记的是本轮查了什么，属一次性事实，设计档只记目标状态；批档 §2 在两个模式都承载它——依据 `thincoder-core/prompts/knowledge/project-records.md`「§2 batch task and design: eng-designer in engineering mode; main agent in normal mode」，故落点对两模式是同一处。
- KD15 同档两条 tier 描述同轮收正（机制设计 10.3）。理由 = 它们把「design doc = … + the survey-evidence line」写了第二、第三遍，落点改了而这两行不改就是同一机制两个落点；两串不含 `precedent`，按先例扫描扫不到，属 D11 的枚举复本。
- KD16 设计档档头的 `> 勘察证据：…` 行与判据 9 的 survey-evidence line 是两个对象，都保留（10.6）。理由 = §1「勘察证据行对象裁定」：前者记本仓已读的需求与设计档、是档级常驻说明；后者记公共源文档（哪些仓库、哪些文件、有无相关或 `已查无`）。删前者等于删掉一格设计档的勘察说明，而它既不涉先例也不作评审判据。
- KD17 `doc-lookup.md` 的查询回报句按 §1「`documents` 泛称裁定」的逐字改法收紧，不扩到同档其余 `docs` 泛称（机制设计 5.2）。理由 = 该裁定给了这一句的逐字终稿，同档另外两处未裁；fix round 不夹带新语义，两处按上抛项请父侧另裁。

### 边界

只改上述九档的指定处。不动设计档档头的 `> 相邻设计档：…` 关联行与 `PATH-RESOLUTION.md` 的 `### 1.1 相邻设计档`（KD12）、不动设计档档头的 `> 勘察证据：…` 行（KD16）、不动四份轮次提示词、不动其余检查项、不动需求档。

### 上抛项

- [上抛·待裁] `docs/core/requirements/ENGINEERING-MODE-V2-SPEC-PROMPT-PIPELINE.md` ⑥ 现文 `设计取舍与先例检查按当前方法论，不在本规格另设“禁止候选对比”等规则。` 把先例检查委派给方法论；方法论不再设先例验收项后该句已无对象。需求层归主 agent（D1 需求档一行），本批不动该档。
  裁定人 = 主 agent（需求档作者），必要时报用户；裁定条件 = 判该句的委派对象是否仍在：已无对象则改或删，仍在则写明落在哪一条；失效条件 = 本批收口前未裁定 ⇒ 该句保持原样，随台账行 `#2568` 的证据续批，收口时如实写「未裁定」，不静默丢弃。
- [上抛·知会] §1「改动面」末句 `normal 面 knowledge/normal-coding-workflow.md` 的同一套 closest-precedent line 要求，`待用户裁定是否同批清除` 已无对象：该处在盘已改（§5 六），用户口径为全局（「唯一的依据是需求和设计文档。」），且 §1「勘察证据行落点裁定」已就该档再下一裁。§1 是父侧笔，请其在自己的段里收口该行。
- [上抛·知会] 设计档落点已在盘：`docs/core/design/ADVISOR-CONVERGENCE.md` §8.2 现文读作 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`（工作区改动实读）；`docs/core/standards/METHODOLOGY.md` 的 F2-6 同为已落盘态。两处均无待办，验收按回读判（上文第 11、12 条）。
- [上抛·知会] 余下 `precedent` 不入本批：`discipline-engineering.md` 的 `State a brief checkable cause, lesson or precedent` 与 `knowledge/document-writing.md` 的 `State the cause, lesson or precedent briefly.`——两处都取「教训」义，不设先例为判据。它们不要求对齐、不作评审依据；若用户认为也要清，另开一条。
- [上抛·知会] §1「勘察证据行对象裁定」写「59 行为档级常驻说明」；本席逐档实读 `docs/core/design` 带 `> 勘察证据：` 的档 = 61，而 `> 相邻设计档：` 正好 59。两个读数不冲突，是对象不同；§1 是父侧笔，请其把自己的那一行收口到 61（或写明它量的是哪一类）。量法 = `node` 逐行 `startsWith`。
- [上抛·知会] 同档仍有 `docs` 泛称两处：`the docs and code to determine how it currently works` 与 `Preserve requirements and consequences recorded in docs even when no test covers them.`。§1「`documents` 泛称裁定」只裁查询回报句，本轮不夹带；这两处是否按同一口径收紧，请父侧另裁。
- [上抛·知会] 评审轮次 5 第 7 条：批档档头第 4 行 `来源 = 来源 =` 重复。档头属主 agent 笔（D1），本席不改，请其自行收口。
- 台账核对：本板在途三行中 `#2568` 即本批；`#2567`（`prompt-dedup`，另档）与 `#2566`（AGENT-LOOP 板）不涉本条机制，无冲突。

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | `**Judge against the requirement documents and the design documents only.**` vs `judge the design against those standards files` (`## Review Criteria` criterion 3) |
    | 2 | 🟡 | New | 验收对照 item 2 `零命中` assertion vs the **Boundary** item `+ the documents in the review scope` |
    | 3 | 🟡 | New | 上抛项 「§8.2 仍是旧文」 vs §8.2 现文 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。` |
    | 4 | 🟡 | New | 勘察证据 `> 最近先例：…` 血缘行 / §1.1「最近先例」 vs 现盘 `> 相邻设计档：…`、`### 1.1 相邻设计档` |
    | 5 | 🟡 | New | §2 机制设计 八 / `ADVISOR-CONVERGENCE.md` §8.2 只剩删条，无依据规则句 |
    | 6 | 🟡 | New | `ENGINEERING-MODE-V2-SPEC-PROMPT-PIPELINE.md` ⑥「设计取舍与先例检查按当前方法论」 |
    | 7 | 🔵 | New | §2 无先例行；公开源半幅只在 §1 `库外 = B 类` |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 5 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | Fixed | §2 1.2 `plus the standards layer carried in the review context` vs criterion 3 `judge the design against those standards files` |
    | 2 | 🟡 | Fixed | 验收对照 item 2 `故本项只判该条，不判全档` |
    | 3 | 🟡 | Fixed | 上抛 `[上抛·知会] 设计档落点已在盘` |
    | 4 | 🟡 | Fixed | 勘察证据 `设计档档头的 `> 相邻设计档：…` 关联行` |
    | 5 | 🟡 | Accepted | 设计档落点 `只删不补依据规则句的理由 = D2 单源` |
    | 6 | 🟡 | Accepted | 上抛 `[上抛·待裁] …SPEC-PROMPT-PIPELINE.md` ⑥ 现文 |
    | 7 | 🔵 | Accepted | 勘察证据 `外部断言 = 零（该行记在 §1「库外调研」）` |
    | 8 | 🟡 | New | 验收对照 item 4 `applied to the requirement documents and the design documents.` vs §2 1.6 `and the standards layer the review context carries.` |
    | 9 | 🟡 | New | F2-6 `能指出采用点和不采用的原因` vs §2 九 `扫描面 = …「偏离须给理由」…五串` |
    | 10 | 🟡 | New | KD13 `（裁定 #1 · 2026-11-19）` vs §1 `### 三条裁定（用户 · 2026-11-19 17:57）` |
    | 11 | 🟡 | New | §1 `待用户裁定是否同批清除` vs §2 改动面 `整套 closest-precedent line 清除` |
    VERDICT: pass
    计数：🔴 1 · 🟡 9 · 🔵 1 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2「上抛项」`设计取舍与先例检查按当前方法论` vs 该档第 6 条 `设计取舍按当前方法论，不在本规格另设“禁止候选对比”等规则。` |
    | 2 | 🟡 | New | `NO_STANDARDS_NOTICE` `judge methodology compliance from the Project Guide (when present) and the review criteria above` vs §2 1.6 `The Project Guide is context, never a criterion` |
    | 3 | 🟡 | New | `common.md` `A batch record's ruling outranks neither code nor what reality shows.` vs `ENGINEERING-MODE-V2.md` §8.1 `§1 承载父侧裁决且具约束力` |
    | 4 | 🟡 | New | `documentation-evaluation.md` 第 11 条 `Do not make a criterion depend on a batch section or batch-owned test file.` vs 机制设计第十条 |
    | 5 | 🔵 | New | §2 块头 `### 受影响文件与档位（机读清单）` vs `machineListHeadOf` 的 `endsWith(MACHINE_LIST_HEAD_NAME)` |
    | 6 | 🔵 | New | 机读清单九行 vs `ENGINEERING-MODE-V2.md` §7.3 |
    | 7 | 🔵 | New | `9. **Survey-evidence check**`（盘上编号已顺延，无 closest-precedent 条） |
    | 8 | 🔵 | New | 机制设计一 … 十 —— 只删句与收紧既有句 |
    | 9 | 🔵 | New | `discipline-engineering.md` `as a survey-evidence line in the design doc.` vs §5 一 行 `✅` |
    VERDICT: pass
    计数：🔴 0 · 🟡 4 · 🔵 5 · 未标 0

### 轮次 4（评审子代理）

> 状态行重置：第 4 轮打回（changes-required）· 上一轮状态行 = 评审通过 → 进行中 · 2026-11-19

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | §2 机制设计 10.6「全目录 `勘察证据行|survey-evidence` 零命中，故本裁定不牵动任何设计档语句」vs `docs/core/design` 档头实存「> 勘察证据：已读当前 advisor 工具契约、需求与守卫设计；相关 = type、documents、batchDoc、异步和评审对象声明。」与「外部源码档 = 已查，无相关：本档机制全在本仓代码内。」 |
| 2 | 🟡 | New | `NO_STANDARDS_NOTICE`「judge methodology compliance from the Project Guide (when present) and the review criteria above」vs 机制设计 1.6「The Project Guide is context, never a criterion」 |
| 3 | 🔵 | New | 验收对照 1「1 … 8, 6b, 9 … 13」vs 盘上判据 `6b. **Branch provenance**` 位于 `6. **Scope**` 与 `7. **Document ownership**` 之间 |
| 4 | 🔵 | New | 机制设计 10.3 落盘：`the survey-evidence line sits in batch record §2` 接在以 `the design doc = the short form (change points + boundaries)` 起的长句句末 |

VERDICT: changes-required
计数：🔴 1 · 🟡 1 · 🔵 2 · 未标 0

### 轮次 5（评审子代理）

| # | Severity | Status | Evidence |
|---|----------|--------|----------|
| 1 | 🔴 | New | §2「勘察证据」条 `没有设计档写勘察证据行的落点` vs `docs/core/design/ADVISOR-CONVERGENCE.md` 档头 `勘察证据：已读当前 advisor 工具契约` |
| 2 | 🟡 | New | §2 10.3 `the design doc = the short form (change points + the survey-evidence line + boundaries)` vs §5 二·2 `the two artifact lines` |
| 3 | 🟡 | New | §1 `待用户裁定是否同批清除` vs §2 改动面 `整套 closest-precedent line 清除` |
| 4 | 🟡 | New | §3 状态行 `进行中（第 4 轮打回）`＋§4 空 vs §5 状态行 `实施完成（七档已落` |
| 5 | 🔵 | New | `normal-coding-workflow.md` `; the survey-evidence line sits in batch record §2. Use` vs §2 10.3 `其后接` |
| 6 | 🔵 | New | `doc-lookup.md` `report the queries, documents and code you checked` |
| 7 | 🔵 | New | 档头 `来源 = 来源 =` |

三档提示词（`discipline-engineering.md` 第 144 行、`normal-coding-workflow.md` 第 8 ∥ 9 ∥ 31 ∥ 32 行、`doc-lookup.md` 第 12 ∥ 14 行）与 §2 机制设计 10.1–10.4 逐字一致，六处全部在盘。

计数：🔴 1 · 🟡 3 · 🔵 3
VERDICT: changes-required


### 轮次 6（评审子代理）

**结算**：已签发（pass）· 2026-11-19

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | `doc-lookup.md` 「the docs and code to determine how it currently works」 vs §1「一律换成具体的两层」 |
    | 2 | 🟡 | Unfixed | `NO_STANDARDS_NOTICE`「judge methodology compliance from the Project Guide」 vs 1.6「**The Project Guide is context, never a criterion**」 |
    | 3 | 🟡 | Unfixed | `common.md`「A batch record's ruling outranks neither code nor what reality shows.」 vs `ENGINEERING-MODE-V2.md` §8.1「§1 承载父侧裁决且具约束力」 |
    | 4 | 🟡 | Unfixed | 上抛项「设计取舍与先例检查按当前方法论」 vs 该档第 6 条「设计取舍按当前方法论」 |
    | 5 | 🟡 | New | 验收对照 1「`grep -c "Closest-precedent"` 得 0」 vs `METHODOLOGY.md` §8「不用“某句话仍在场”的散文锚代替行为验证」 |
    | 6 | 🟡 | Unfixed | §2 九「不属扫描面」 vs F2-6「能指出采用点和不采用的原因」 |
    | 7 | 🟡 | Unfixed | §1「待用户裁定是否同批清除」 vs §2「整套 closest-precedent line 清除」 |
    | 8 | 🔵 | New | 封口句在 `## Review Criteria` 与 `**The declaration narrows, never widens**` 条内各一次 |
    | 9 | 🔵 | New | §1「`ENGINEERING-MODE-V2.md` 第 4 行」 |
    | 10 | 🔵 | Unfixed | §3 状态行「进行中（第 4 轮打回）」 vs §2 状态行「设计完成（fix round 五轮」 |
    | 11 | 🔵 | Unfixed | 批档档首「来源 = 来源 =」 |
    | 12 | 🔵 | New | `## Review Criteria` 在盘 9 号位「9. **Survey-evidence check**」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 7 · 🔵 5 · 未标 0

## §4 用户批准（主 agent）

- **批准方式**：对话确认「继续」，在设计评审 #14 通过之后授权派实施席
- **批准时间**：2026-11-19 19:40
- **批准范围**：本批 §2 的九档改动面，含提示词七档与 `ADVISOR-CONVERGENCE.md`、`METHODOLOGY.md`
- **授权链**：评审 #11 签发 `f862f51b-…`，设计含义变更后作废；评审 #14 重签 `98dfd279-…`，实施用后者
- **未批准范围**：`thincoder-core/advisor/project-context.mjs` 的 `NO_STANDARDS_NOTICE`，属代码面，待单独裁定

## §5 实施记录（eng-coder）
**状态行**：实施完成（落地席补落 §2 机制设计 5.2 一行；勘察审计 1 轮一致、内部代码评审 1 轮 pass；终态 clean）


### 一、落地结果（逐条对 §2「机制设计（逐字终稿）」）

| §2 项 | 状态 | 落点与读数 |
|---|---|---|
| 一 1.1 删条 + 重编号 | ✅ | `Closest-precedent`、`**For an intended deviation`、`**No precedent**` 各 0；编号连读 `1 … 8, 6b, 9 … 13`，无跳号无重号 |
| 一 1.2 正面封口 | ✅ | `Evaluate the design against these dimensions:` 之后三行逐字在盘 |
| 一 1.3 目标边界条 | ✅ | 四行逐字在盘；该条内 `batch record §1–§3 plus` 0；封口句两处同字面 |
| 一 1.4 / 1.5 文档归属项与严重度行 | ✅ | `an existing requirement document or design document` 2 处即该两处；`existing documents`、`an existing document (` 各 0 |
| 一 1.6 末段 Project Guide 句 | ✅ | 按 1.6 逐字落（差异见二·1）；`Judge against the Project Guide` 0 |
| 二 2.1 / 2.2 / 2.3 | ✅ | survey 项逐字在盘；`precedent batches`、`precedents`、`Deviating requires`、`No alignment duty` 各 0；保留两句仍在 |
| 三 3.1 / 3.2 / 3.3 | ✅ | 该档 `precedent` 全档 0；`and its survey lines.`、`· the survey lines ·`、Step 1 句在两处原位置 |
| 四 common.md 优先级第 4 条 | ✅ | 原句未动、后接两行；`never a batch record` 1、`outranks neither code nor what reality shows` 1 |
| 五 doc-lookup 核查依据句 | ✅ | `or precedent` 0，该句读作需求档与设计档 |
| 六 6.1 / 6.2 / 6.3 | ✅ | `closest-precedent`、`Closest precedent:`、`alignment:`、`same-kind precedent`、`align first` 各 0；`Survey evidence:` 与 `checks this line item by item` 在；另扫掉两处悬空计数（二·2） |
| 七 tool-operations 命中句 | ✅ | `as a lead, not a finding` 0、新句在盘；下一句 `Open the requirement or design state document…` 未动（KD9） |
| 八 ADVISOR-CONVERGENCE §8.2 | ✅ 回读 | 读作 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`；该节 `同类先例` 0 |
| 九 METHODOLOGY F2-6 | ✅ 回读 | 读作 `| F2-6 | 设计前先调查同主题现行实现和需求档、设计档 | 能指出采用点和不采用的原因 |`；全档 `优先对齐`、`偏离须给理由` 各 0 |
| 集成增量 | ✅ 零行 | 无业务可观察结果变化，`test/RTM.md` 未改写 |

### 二、决策披露

1. **§2 验收对照第 4 条 ∥ 机制设计 1.6 字面不一致：本席按 1.6 逐字落盘。**

   依据 `thincoder-core/prompts/advisor-design.md`「The Project Guide is context, never a criterion」与次行「and the standards layer the review context carries」（§2 1.6 改后块同字面）。

   按验收第 4 条的短句落会删掉那后半句，也就是 KD13 与裁定 #1 保留的标准层，并与 1.2 封口句相抵。判据是代读、产品是实存，故按逐字终稿落，差异记在这里。

   §2 是设计席的笔，本席不改；§3 轮次 2 第 8 条已记同一处（🟡 New），交父侧收口同步。

2. **Out-of-list 改动 1 处（2 行）**：`thincoder-core/prompts/knowledge/normal-coding-workflow.md` 的 `### Match the process to the task scale` 两条 tier 描述。

   改法 = `the two artifact lines` → `the survey-evidence line`（Medium ∥ Small 各一处）。

   理由 = 那「两条」按 §2 六 的改前块逐字 = `closest-precedent line` + `survey-evidence line`；删掉前者后计数为假，而该串不含 `precedent`、按先例扫描扫不到，属 D11 的「枚举」复本，故同轮扫。只把计数改成现存的那一条，不改语义。此改动不在 §2 指定处，在此披露。

3. **逐条未动的保留面**：
   - `Treat divergence for its own sake as a violation.`
   - `### Rules & exceptions (precedent is not grounds for exception)` 一族与其中的 `Age, prior batches, existing inventory and landed precedent do not qualify.`
   - `State a brief checkable cause, lesson or precedent` 与 `knowledge/document-writing.md` 的对应句（取「教训」义）
   - `normal-coding-workflow.md` 的 survey-evidence 行与公共源核查职责
   - `tool-operations.md` 的下一句（KD9）

4. **未触碰**：设计档档头 `> 相邻设计档：…` 与 `PATH-RESOLUTION.md` §1.1（KD12）· 四份轮次提示词 · 其余检查项 · 需求档 · `persona-eng-designer.md` 的标准层义务 · 判据 3 的 `judge the design against those standards files`。

### 三、校验读数（可复跑）

- 口径 = `node` 逐行计数（D15 单标尺）；面 = 本批改动的七个提示词档，逐条判、不扩到未动档。
- 先例面全零：`Closest-precedent` 0 · `Deviating requires` 0 · `precedents` 0 · `or precedent` 0 · `as a lead, not a finding` 0 · `the two artifact lines` 0 · `closest-precedent` 0 · `same-kind precedent` 0 · `align first` 0
- `persona-eng-designer.md` 全档 `precedent` 0
- 新规正面表达：`A batch record is neither a criterion nor a lead.` 2（1.2 封口 ∥ 1.3 判域条，按设计同字面）· `never a batch record` 1
- 中文档回读：`同类先例` 0 · `优先对齐` 0 · `偏离须给理由` 0 · F2-6 行逐字合
- `doc_check(mode:"gate")` 对七档：落盘后一次 `DOC-CHECK GATE: PASS`；修掉悬空计数后重跑仍 `PASS`
- 集成面：本批不改业务可观察结果 ⇒ 不加、不改、不删用例；整套全绿由父侧收口轮跑，本席未跑全套

### 四、评审轮次与终态

- **内部勘察审计（explore · 1 轮）**：`VERDICT: 偏离（项 15）` —— 九条机制设计逐条逐字一致、零越界改动；唯一偏离是 §2 内验收对照第 4 条与 1.6 字面不一致（设计席的笔，见二·1）。
- **内部代码评审（advisor `type:"code"` · 1 轮）**：`changes-required`，🔴 2 · 🟡 2 · 🔵 1。
  - 🔴 #1 两条 tier 描述里悬空的 `the two artifact lines` ⇒ **本轮已修**（见二·2，2 行），修后重跑门 `PASS`。
  - 🔴 #2 勘察证据行落点四档互斥 ⇒ 改哪一边都是改规则语义，不属本席裁定面，**已 `notify_parent` 上抛 `[上抛·待裁]`，未自行选边**；本席倾向 = 落 §2。
  - 🟡 #3 封口句第三句枚举 vs 判据 9 ⇒ 涉 1.2 逐字终稿，未改，交设计席。
  - 🟡 #4 §2 验收对照第 4 条 ⇒ 同二·1，未改，交父侧收口同步。
  - 🔵 #5 §2 上抛项缺裁定条件与失效条件 ⇒ 设计席的笔，未改。
- **终态：`stalled`** —— 一条 🔴 待裁定；本席未自行改语义，其余已收口。

### 五、落地核对（D17）

- 查 `docs/core/{design,standards,requirements}` 的 `Closest-precedent`、`closest-precedent`、`Review Criteria`、`先例行`、`勘察证据行`、`survey-evidence`。
- 设计面唯一命中 = `docs/core/design/ADVISOR-CONVERGENCE.md` 的「**判据面（空间轴）**：`advisor-design.md` 的 **Review Criteria** 的 **Scope** 条管……」；它指判据 6（Scope），编号与文字本批未动，仍成立。
- 无一处设计档按条目编号或按先例行描述评审判据 ⇒ 本笔落地未使任何设计档语句不成立。
- 另记一条代码面线索（不属本批九档、本席未改）：`thincoder-core/advisor/project-context.mjs` 的 `NO_STANDARDS_NOTICE` 仍把 Project Guide 写成方法论合规的判据面，与本批 1.6 正面相抵，只在项目未声明标准层时注入。已随报告上抛父侧。

**落地核对：无**

### 六、落地席补落（§2 机制设计 5.2 · 查询回报句）

- 改动面：`thincoder-core/prompts/knowledge/doc-lookup.md` 的 `## Check the docs before you act` 节，一处、一行。
- 改前（逐字；该串已不在盘，原文见 §2 机制设计 5.2「改前」块）：`When the docs are silent, proceed and report the queries, documents and code you checked.`
- 改后（在盘现文）：`When the docs are silent, proceed and report the queries, the requirement documents and design documents, and the code you checked.`
- 依据 `docs/batches/2026-11-19-review-precedent-basis.md`「When the docs are silent, proceed and report the queries, the requirement documents and design documents, and the code you checked.」——§2 机制设计 5.2「改后」块给出的逐字终稿，与 §1「`documents` 泛称裁定」给定的改法同字面。

读数（`node` 逐行，D15 单标尺；面 = 该档）：

| 探针 | 读数 |
|---|---|
| `or precedent` | 0 |
| `survey-evidence line in a document` | 0 |
| `report the queries, documents` | 0 |
| 5.1 核查依据句 | 1（实施席前轮已落） |
| 10.4 依据句落点 | 1（实施席前轮已落） |
| 5.2 查询回报句 | 1（本席本轮） |

- 门：`doc_check(mode:"gate")` 于该档 → `DOC-CHECK GATE: PASS`。
- 只做回读（§2 验收 11）：`docs/core/design/ADVISOR-CONVERGENCE.md` §8.2 读作 `设计评审检查勘察证据、分支依据、业务验收、当前状态载体和稳定引用。`；全档 `同类先例` 0。
- 只做回读（§2 验收 12）：`docs/core/standards/METHODOLOGY.md` 的 F2-6 读作 `| F2-6 | 设计前先调查同主题现行实现和需求档、设计档 | 能指出采用点和不采用的原因 |`；全档 `优先对齐`、`偏离须给理由` 各 0。
- Out-of-list 改动：无。本席只改声明面内的一档、一行。

审计与评审轮次：

- 内部勘察审计（explore · 1 轮）：`VERDICT: 一致`。5.2 ∥ 5.1 ∥ 10.4 三处逐字合，三条零命中探针为 0，三条正句各 1，两处回读合，本席差量只有一句。
- 内部代码评审（advisor `type:"code"` · 1 轮）：`VERDICT: pass`，🔴 0 · 🟡 2（均非 must-fix）· 🔵 2。
  - 🟡 #1 同节收紧句与泛称句并存，本句条件半句仍作 `When the docs are silent`：§1「一律」与 §2 KD17「同档另外两处未裁」的张力，裁定面在父侧，本席未夹带。
  - 🟡 #2 §5 原无 5.2 的落地行：**本段即修**。
  - 🔵 #3 冠词不齐：本句写 `the requirement documents and design documents`，兄弟处写 `the requirement documents and the design documents`；两套均逐字取自终稿，本席未改，父侧可决定是否统一。
  - 🔵 #4 批档 §3 的状态行读作「评审通过」，而轮次 4 ∥ 5 收尾为 `VERDICT: changes-required`；批档状态属父侧 ∥ 结算笔，只报不改。
- 前一轮状态行记的「终态 stalled」所指 🔴#2（勘察证据行落点四档互斥）已由 §1「勘察证据行落点裁定」定案为归批档 §2；其历史陈述留在上文「四、评审轮次与终态」，不改写。
- 终态：`clean`。一处落地，审计 ∥ 评审 ∥ 门全绿；评审余下 🟡#1 与 🔵#3 ∥ 🔵#4 在父侧裁定面，已如实披露。

**落地核对：无**

## §6 验证与收口（父代理）

### 落地结论

九档改动面全部落盘。120 份设计档把 `> 最近先例：` 改为 `> 相邻设计档：`，`PATH-RESOLUTION.md §1.1` 的节标题同步；`METHODOLOGY.md` F2-6 的两列收紧；`ADVISOR-CONVERGENCE.md §8.2` 删去「同类先例、」；需求档 §7.3 与 `SPEC-PROMPT-PIPELINE.md` ⑥ 各一处；`prompts` 七档 20 处全部落盘并逐字核验。

### 落地核对

**落地核对：无**

§5 逐条记着落地坐标，#20 的 D17 核对结果为「无设计语句被实现推翻」。

### 读数

- `docs` 面（排除 `batches/`）：`最近先例|优先对齐|偏离须给理由|同类先例` 零命中
- `prompts` 面：`closest-precedent`、`Closest precedent:`、`precedent batches`、`or precedent`、`in the design doc` 全零
- 设计档档头：`> 勘察证据：` 61 档、`> 相邻设计档：` 59 档，两个数不冲突，对象不同
- 集成测试：改动面全为 `.md`，无代码行为变化，集成增量零行；集成集规模未复测，另一进程 pid 27752 在途改动 `test/RTM.md`，读数不可信

### 未决项

按用户 2026-11-19 指示不建台账行，仅此备案。

- 评审 #19 🟡#1：`doc-lookup.md` 另两处 `docs` 泛称未清，`the docs and code to determine how it currently works` 与 `Preserve requirements and consequences recorded in docs even when no test covers them.`
- 评审 #19 🟡#2：`thincoder-core/advisor/project-context.mjs` 的 `NO_STANDARDS_NOTICE` 仍写 `judge methodology compliance from the Project Guide`，与本批 1.6 相抵，属代码面
- 评审 #19 🟡#3：`common.md` 的 `A batch record's ruling outranks neither code nor what reality shows.` 与需求档 §8.1 的 `§1 承载父侧裁决且具约束力` 强弱不同，分界未写
- 评审 #19 🟡#5：验收对照以字符串在场或零命中为主，无行为读数
- 评审 #19 🔵#4：批档档头 `来源 = 来源 =` 重字，D5 禁整档 edit，未改
- #20 上抛：`doc-lookup.md` 同节条件半句 `When the docs are silent` 仍为泛称

### 本批无新债

按用户指示不记账，上述未决项只留此处备案。
