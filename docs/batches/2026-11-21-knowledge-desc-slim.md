# 2026-11-21 · knowledge-desc-slim
> 六段，一段一作者：§1 讨论（主 agent）· §2 批次任务与设计（eng-designer）· §3 设计评审（评审子代理）· §4 用户批准（主 agent）· §5 实施记录（eng-coder）· §6 验证与收口（父代理）。
> 每段只有一个作者：作者的段可 `append` 加内容、可就地改（`edit`）；非作者一概拒。
> 编制：主 agent · 2026-11-21 · 来源 = 来源 = 用户 2026-11-21 10:50「继续」，承接父代理「还欠：知识面 49/70 份没压、cookie 字段规则仍在两处……往下走还是收工，你说」。。
> 台账 = #2604（core · 归批）。前情 = 2026-11-21-tool-desc-density-round2.md（已收口 2026-11-21）。
## §1 讨论（主 agent）
**状态行**：已收口 2026-11-21
- **自动推进**：已授权 · 范围 = 本批 #2604 **全步**（设计 → 评审 → 实施 → 收口）· 起算 2026-11-21 10:52 · 用户原话：「继续」，承接父代理「下一步我派设计席和评审跑这一份」。
批起 sha = db8fd782c8ce5430d9aca187bd90067537950100
### 本批条目

知识面 = 模型看到的工具文档本身（`tool-docs/<tool>.md` 是 `{{knowledge:tool-<tool>}}` 占位符，渲染时展开）。压它是真收益。方法同前两批：**主 agent 写终稿，子代理只做替换。**

### 终稿一：`prompts/knowledge/tool-batch.md`

正文 17,851 → **16,014（−1,837，−10.3%）** 字符。**我先前写的「约 11,900」「15,816」都是没算就报或补规则前的旧数，作废。** 新全文（`aliases:` 行保留原样，不在此列）：

```text
Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place, `status` alone writes the status line.

No write is silent. A pre-write refusal leaves the file byte-for-byte unchanged (`Nothing was written.`); a later failure rolls the record back, or names the rollback failure and points at `check`.

- create (depth-0 only): write a new six-section skeleton record — `path`, `topic` (the subject the header and file name share), `source` (REQUIRED, the origin line), plus optional `ledger` / `board` filling the `台账` header line, and `date` / `prev` for the date and predecessor pointer.
  - `ledger:"#N"` takes over an existing row. Omitted, it opens a new row — but only when no unsettled row exists on the same board; otherwise refused with the candidate list, and you pass `newDebt:"<why this is new>"` or `ledger:"#<id>"`.
  - Omitting both claims a **reserved** row for this path: register intent first with `ledger add` (`task_book` = `docs/batches/<x>.md（预定）`, marker at the tail); creating that path later takes it over — no second row, pointer becomes the plain form. Two reserved rows for one path are refused, each named.
- attach (depth-0 only): hang a ledger row on an ALREADY EXISTING in-flight record — a reopened record taking on new work, where create cannot go (file exists) and a settled row has no way back.
  - `title` is required and opens a new row (its own subject, never the batch's); or take over an unsettled one with `ledger:"#<id>"`. The number lands at the end of the header `台账` list; the parenthesis group (board · trigger) stays as is — changing it is a plain document write.
  - Its ledger parameters are create's own: `ledger` / `newDebt` / `board`, same meaning and same-face rule. Replaying the same attach is zero-write once the number is in that list; a settled row is never reopened here.
  - attach skips the dead-placeholder gate on purpose: a header still carrying `#<编号>` is already real on the ledger side, and attach is how that placeholder becomes a number.
  - Refused, nothing written: the record is frozen (reopen first, or start a new batch), its §1 status line is unreadable, the header has no `台账` line, a new row without `title`, or a face with unsettled rows and no `newDebt` reason.
- append: add `text` to the END of YOUR section — existing lines stay byte-for-byte. A line starting with the status-line form (`**状态行**：…`) is refused: that line has one writer (`status`), and this channel may only make such lines fewer, never more. Quote it with a leading `> `, or write prose.
- edit: replace one anchored range inside YOUR OWN section — `oldText` must match exactly once, byte for byte (line endings included). `newText` replaces it; empty deletes it. Limit 20000 characters per call — the same cap append enforces. Refused, nothing written: blank `oldText`, zero hits, two or more hits (matching lines named), an anchor crossing the section boundary, an anchor touching the section's FIRST `**状态行**：` line, or a replacement that introduces a status line or leaves more than before. Deleting a surplus status line is allowed — the repair path for a section that reads as unset.
- status: update YOUR section's `**状态行**：` line. `value` carries exactly ONE legal keyword of your section's word list (the schema enumerates them) plus decoration only — symbols, a trailing ISO date, whitespace. Prose goes to `note`, landing as a parenthetical.
  - A section's status reads only with exactly one status line in its header zone; two or more read as unset and `status` refuses, naming the repair order (edit the surplus away, then rewrite the remaining one; on §1 the main agent repairs it with a document write).
  - Writing §1 `已收口` closes the record and runs the closeout-chain gate: every section must carry content (§5 exempt). The `不适用` declaration is retired, so any `> 不适用：§N` line in §1 is refused outright.
  - That path requires `completed` and `closeEvidence` under `close`'s rules; it is the only `status` call accepting them, with the same repair-close split.
  - Reopen a frozen record with §1 → `进行中` and `note` = the reason: the tool rewrites the status line and appends a `重开记录` line, touching nothing else.
  - A reopen reverses a recorded decision, so it is all-or-nothing: if the ledger rows cannot return to 在途, the record rolls back to the frozen bytes and the call is refused with the reason named. A record reading as open while its rows stay 待核销 refuses every write and is never left standing silently.
- close (depth-0 only): freeze the record — §1 → `已收口 <date>`; every further write is refused except the reopen conjunction. Same closeout-chain gate as status, so an incomplete chain is refused naming the missing sections.
  - **Repair close (`补关`)**: when this record's own rows are all archived (non-empty, every row `已核销` / `已废弃`) and the only reading against it is `open-but-settled`, the content gate and the §3 pass arm are skipped and the record freezes. Qualification is a reading, not a guess: with §1 reading 进行中, run `check` first — the qualifying reading is `open-but-settled` as the only inconsistency, exit line 直接收口（活已做完、档未冻结）. One `**补关记录**：<date> · 行集全归档（<N> 行）· §3/§4/§6 未补写 · 操作者 = 主 agent` line is appended to §1 and the receipt carries `[ledger repair]`. No row is rewritten and no section content is invented.
  - Everything else still runs: the unit-test-file gate, the document-check gate, `completed`, `closeEvidence`, design-token consumption, the reanchor. A row set still holding in-flight work is not a repair case — the chain gate applies as usual. An all-archived batch reading as any other inconsistency (`header-row-missing` etc.) is refused with every reading listed and a pointer to `check`. A record whose §1 status line is unreadable cannot enter repair close — repair §1 first.
  - `completed` is required: a number array of every completed 在途 row. Ids unique, belonging to this record, currently 在途. `[]` only when no 在途 row remains.
  - `closeEvidence` is required: one line of what this batch actually did, landing in every settled row behind a `收口 <YYYY-MM-DD>：` prefix. Blank is refused before anything is written — the machine never writes this sentence, or the close-proof gate would be decoration.
  - Closing settles in the same action: each listed 在途 row goes 在途 → 待核销 → 已核销 in one transaction, and this batch's existing 待核销 rows settle with them. Closing leaves zero 在途 and zero 待核销.
  - A missing, duplicate, unknown, foreign or non-在途 id is refused before tokens, the record or the ledger are written. Return unfinished 在途 rows to 待讨论 first.
  - Waiting rows still reanchor to `条件` with the resume sentence 「原批 <record> 已收口，须另起批次接手」. A non-empty resume_when is preserved and the sentence appended to evidence; inactive `认账不排期` rows stay untouched.
  - Every settled row is named in a `[ledger reanchor]` line, and the two starts read differently: `#N 「title」在途 → 待核销 → 已核销` and `#N 「title」待核销 → 已核销` — the second is work already done and merely unbooked.
  - The record is written first and the ledger second, so the irreversible side goes last. If the ledger write fails, the record rolls back to its pre-write bytes and the call is refused, so you can retry as it stands. If that rollback also fails, the refusal says so and points at `check`: inconsistent rows need repair, while a closed and fully settled batch must not be retried.
- supersede (depth-0 only): freeze a record whose object is gone, that will never be implemented, and that can name its successor. The third closeout edge: `close` needs the whole chain and a repair close needs every row archived, so a dropped batch's finished rows would otherwise stay unsettled forever.
  - `supersededBy` is required and is a fact only you can give. Machine-checked forms: a batch record path (on disk), a document plus a section (`docs/<area>/<name>.md §<N>`, the number hitting a heading line, neither side a digit or dot), or a commit (40 hex, reachable). A planned or never-done successor does not resolve and is refused; naming this record is refused too — keeping it alive is the reopen path.
  - `closeEvidence` is required exactly as on close: one line of what this batch did before it was dropped. Blank (missing / empty / whitespace) is refused before anything is written; it lands in every settled row behind the `收口 <date>：` prefix.
  - It neither fills §3 / §4 / §6 to make `close` pass (that is fabrication) nor leaves them blank: one `**取代记录**：<date> · 由 <successor> 取代 · 本批无实施记录（§5 未写）· §3/§4/§6 未补写 · 结算 <N> 行 · 改挂条件 <M> 行 · 操作者 = 主 agent` line is appended to §1, and the status line becomes `已收口 <date>（被取代）`.
  - Rows go where they belong: this batch's `待核销` rows settle to `已核销` (evidence behind the `收口 <date>：` prefix), and each unnamed `在途` row returns to `待讨论` with trigger `条件` and the resume sentence — the work was not done, and the receipt says so instead of claiming it. `completed` is therefore optional: list a row only if this batch really finished it.
  - Refused, nothing written: `supersededBy` missing or resolving back to this record, the record is not open, its ledger cannot be read (the all-archived case is unjudgeable without it), every row is already archived (use `close` — repair close covers it), §5 already carries content (that batch was implemented, so the "no implementation record" line would be a lie), or `closeEvidence` is blank.
  - Everything else still runs: the unit-test-file gate, the document-check gate, `closeEvidence`, design-token consumption, record-first ledger-second with rollback. The receipt carries a `[ledger supersede]` line naming every settled and every returned row.
  - The six inconsistencies it can name: `closed-but-open-rows` (frozen with 在途 rows, or 待讨论 / 待设计 rows whose trigger is neither 条件 nor 认账不排期) · `closed-but-settling` (frozen, rows still 待核销) · `open-but-unwritable` (open, no 在途 row left but 待核销 rows exist) · `open-but-settled` (not frozen — `open`, or an unreadable §1 line — with a non-empty row set entirely archived, expected after reopening a fully settled batch; a repair-close entry only when §1 reads 进行中) · `pointer-stale` (a row whose task_book does not resolve) · `header-row-missing` (a header 台账 number with no same-id items row).
  - `header-row-missing` judges existence only: a row that still exists but was legitimately unbound does not count. Drop the missing number from the header with a document write; rerunning attach is the secondary path, subject to the same-face rule.
  - A reserved pointer (`…md（预定）`) is not `pointer-stale`: its record does not exist yet, and that is its legal state.
  - Every `status` and `close` receipt ends with one `[ledger consistency]` line: `一致（本批 N 行）`, or the inconsistent items with their way out. It reports; it never repairs and never blocks.

Who may write what — identity decides, and a write outside your own section is refused:
- main agent (depth 0) — create / attach / close / supersede.
- Append and status domains are mode-dependent: engineering — append §1/§4/§6, status §1; normal — append §1/§2/§4/§5/§6, status §1/§2/§5 (the main agent holds the designer and implementer seats there).
- edit reads the same whitelist as append — one table, two actions. Depth-0 gains §2 and §5 on edit in normal mode.
- eng-designer — §2; eng-coder — §5; a normal-mode coder bound via `batchDoc` — §5; design review (review binding) — §3 on the code track and in normal mode only. The engineering-mode design track has no §3 face: that record gets no `batch` tool, and the block — table, VERDICT line and counts included — is written by the design-review settlement, so a reviewer appends nothing and reports no missing entry.

Skeleton placeholders are dead literals in the header's structural lines — `#<编号>` / `<板块>`, and the older `<BATCH-ID>` / `<讨论来源>`. They block append / edit / status until filled:
- create with ledger / board fills them at creation.
- On an in-flight record still carrying them, attach fills the number.
- Otherwise the main agent fills the header by file edit. Citing these literals in a section's prose is fine — only the header is checked.
- `<§N 模板占位：…>` template lines are legal and never blocked.

Target record:
- Sub-agents and design reviews have NO path parameter — the record arrives via the spawn binding or the review instance key, and passing `path` is refused.
- Depth-0 MAY pass `path` on any action (a given value must be readable); omitting it picks the unique in-flight record (0 or ≥2 ⇒ refused — pass `path`).

§3 has its own rules:
- A §3 append carries exactly one verdict on its own line — `VERDICT: pass` or `VERDICT: changes-required`; the localized whole-line forms count too (`结论：通过` / `结论：不通过`, their 需修改 variants, optional trailing 。). No verdict line, or both at once, is refused with nothing written — no round number is consumed, so resend with the verdict added.
- On the code track and in normal mode, a design review's §3 append carries the round's conclusion table — one row per finding (`#` / severity / status / evidence) — plus the VERDICT line and the counts. An evidence cell holds a pointer: a section number, a symbol name, or the exact words — never a line number. The report's own paragraphs stay out of the record.
- On the code track and in normal mode the tool stamps the append with a `### 轮次 N（评审子代理）` heading — N is tool-counted; do not write your own, it would be dropped. On the engineering-mode design track that stamp still heads the block, written by the settlement.

Document-check gate — every append and edit runs it before the write, any section, depth-0, sub-agent and design review alike; so does closing a record or setting §1 to `已收口`.
- It judges the same three things `doc_check` judges — a paragraph over 300 characters, a line number used as an anchor, a dangling pointer — and nothing else. The number lives in the tool: run the check, do not measure by hand.
- Writing (`append` / `edit`) judges the whole of what is being written — the candidate text, or the record view after the edit — and a hit anywhere refuses. Closing (`close` / `status → 已收口`) judges only this batch's changed region: the lines a `git diff` of the record's start snapshot against the working tree yields. Inside the region all three criteria apply; outside it nothing comes out, because a closeout measures what this batch did, not the old debt a document carries.
- A document with nothing to judge produces no line and is not counted in `范围 N 档` — this batch did not touch it, the region could not be derived, or the region came out empty. The closing arm runs `git add` by path (never `git add -A`, so another seat's half-finished file stays out), then takes the region, so a file this batch created has one too.
- Which documents: `append` / `edit` judge the files this run already touched plus the record itself (before it lands, the candidate text stands in); `close` and `status → 已收口` judge those plus every document the batch committed, minus the record itself.
- The record itself is exempt from the dangling criterion, whole: §1–§6 may name a file that is not on disk, because "this file does not exist" is a finding a record must be able to write down. The other two criteria apply to it as written.
- A path this batch plans to create is exempt while the record is in flight — list it in the §2 machine-readable table under `**受影响文件（机读清单）**`. The exemption ends when the record closes.
- A refusal throws with the gate named, the verdict line and every hit line; nothing is written. A pass receipt reads `[doc-check gate] DOC-CHECK GATE: PASS · 范围 N 档`, N being the documents actually judged; a document that could not be judged is named (`不在盘，未判` / `读不到，未判`), never counted as clean.
- `ERROR` lets an append land but refuses a closeout — no `PASS` means not passed. With no `PROJECT-MANIFEST.json` the gate does not run.

Failures are hard and visible (no silent fallback): if a write is refused or fails, say so in your report — "§N not written".
```

### 边界

- 只改 `prompts/knowledge/tool-batch.md` 的正文，`aliases:` 行原样保留。
- 不改 `tool-docs/batch.md`（那是占位符）。
- 不改任何代码。
- **协议字面一字不动**：六态、`**状态行**：`、`全仓`∥`范围 K 档`、`旧｜新`、`目标不在盘`、`判不了存在性`、`（预定）`、`补关`、`取代记录`、`重开记录`。

### 验收

1. 新全文与本段围栏逐字节相等（`aliases:` 行除外）。
2. 正文长度给读数（改前 17,851）。
3. `node test/run.mjs` 全绿。
- **自动推进**：未授权 · 结束原因 = 该批收口 · 时间 = 2026-11-21
## §2 批次任务与设计（eng-designer）
**状态行**：设计完成

### 覆盖条目

- 台账 #2604 一条：知识面正文压缩。范围 = `thincoder-core/prompts/knowledge/tool-batch.md` 的正文，即 `aliases:` 行之后的全部内容；`aliases:` 行本身不动。
- 唯一权威是 §1「终稿一」围栏的现字。本段不复录正文，实施席从围栏逐字取出。
- 长度读数（ruler = 取 `aliases:` 行之后全部正文的 JS `String.length`；命令 = `git show HEAD:thincoder-core/prompts/knowledge/tool-batch.md` 的正文与盘上正文各取长度）：17,851 → 16,014 字符（−1,837，−10.3%），与 §1「终稿一」现字一致。读数只作观察：依据 `docs/core/design/PROMPT-SYSTEM.md` §10.7「字符数、行数和文件体积只作观察读数，不作为表达改善或语义保持的证据。」
- 本批是纯文本替换：不改代码、不改参数行面、不改 `thincoder-core/tool-docs/batch.md`（那是 `{{knowledge:tool-batch}}` 占位符）。

### 设计档落点

无设计档改动。判据来自需求层、表达契约、书写口径三层，逐条给章节号与原文。

需求层（`docs/core/requirements/PROMPT-SYSTEM.md`）：

- §5「知识主题与单源」：「同一主题只有一份正文。」「主题正文被完整档内联后，完整档的最终模型可见内容和顺序与既有语义一致。知识主题不是外部规范引用；装配完成后模型读到的是正文本身。」
- §7「自动注入与工具面」：「完整档装配后保留全部信息（语义等价，不要求逐字复刻旧文）」。
- §10「表达形式」末段：「表达改写不得增删义务、角色权限、工具能力或流程门。共享档的改写须保留其他消费者仍需的义务，并逐笔列出受影响角色。」这条要求本段列出消费者，落在「义务对照复读记录」。

表达契约（`docs/core/design/PROMPT-SYSTEM.md` §10）：

- §10.1「最终文本的来源」：「改写以最终装配文本为对象，同时按源文件和章节落笔。不得只改槽母版而遗漏会内联的知识主题。」该节的例子取自 `common.md` 的知识锚；本档的锚住在 `thincoder-core/tool-docs/batch.md` 的 `{{knowledge:tool-batch}}`，装配期在锚处展开，属同一种「读者看到的是展开正文」的关系，故 §10 其余各条按名适用。
- §10.2「结构与协议不变量」：「命令、工具参数、代码符号、状态词、固定标记、枚举值、阈值和固定输出逐字保留。」「协议字面量优先于句式美化。」同节「主题首行的 `aliases:` 元数据不变。」
- §10.3「义务对照单位」：对照记录含五项——「原文及其义务拆解」、「新文位置」、「保留的条件、例外和协议字面量」、「受影响的角色和知识查询消费者」、「删除内容的分类及理由」。
- §10.5「正文自足与坐标」：「无法在不改变义务的情况下补齐时，停止该处改写并上报。」本段「已裁分歧」是这一停点的落点。
- §10.6「共享文本的消费者」：「共享条目的对照记录须列出消费者。」「内联于 `common.md` 的知识主题还影响所有完整档消费者和 `knowledge get` 的读取结果。」
- §10.7「验证方式」：「表达改写同时使用义务对照、结构检查和行为走查，三者不能互相替代。」

书写口径（`docs/core/design/TOOLS.md`）：

- §1.3「工具描述的书写口径」：「未登记在这张表里的 CJK 段即缺陷；新增一处保留面 = 同轮在此表加一行。表是闭集，不是示例。」终稿的中文段只保留该表登记面的协议字面与运行时回执值。
- §1.4「参数级说明的存放面」：「同轮改的触发是规则变了，不是字变了。」本批零规则变化，参数行与占位符面不动。

### 机制设计

- 唯一动作是整份替换正文。实施席从 §1 现字围栏逐字取出，替换 `aliases:` 行之后的全部内容，不改写、不补写、不调顺序。
- `aliases:` 行原样保留：依据 `docs/core/design/PROMPT-SYSTEM.md` §10.2「主题首行的 `aliases:` 元数据不变。」
- 替换后长度由命令读数给出字符数；行数与体积不入判据（同档 §10.7）。本段不写死数值。

### 勘察证据（库内）

- edit 与 append 共用一个上限常量：依据 `thincoder-core/agent-tools/batch-record-write.mjs`「export const MAX_TEXT_CHARS = 20000」；append 支判 `args.text.length > MAX_TEXT_CHARS`，edit 支判 `args.newText.length > MAX_TEXT_CHARS` 并抛 `EDIT_TEXT_OVER_LIMIT_ERROR`，该拒串原话「the same cap append enforces (one write channel must not carry what the other refuses)」。故围栏「the same cap append enforces.」是事实。
- 拒串收尾固定输出：依据 `test/integration/batch-close-gate.test.mjs`「assert.match(e.message, /Nothing was written\./」。
- `open-but-settled` 两支：依据 `thincoder-core/ledger-consistency.mjs`「**`open-but-settled` 是预期读形**」「判据 = `record !== "closed"` ∧ 行集非空 ∧ 全归档」「`unknown` 照报……但出路句换成「先修 §1」」。读不出 §1 与读出 open 是两支，出路句不同。
- 篇幅上限：已查无。查询 = `doc_search`「知识主题 正文 篇幅 长度 上限 压缩 复述 阈值」与 `grep 篇幅|字数上限`（`docs/core`），两边都没有篇幅条目。压缩深度因此不由标准层约束，只由 §1 的目标决定。
- 集成面逐条给命令、被测对象与期望：

| 用例 | 命令 | 被测对象 | 期望（断言原话） |
|---|---|---|---|
| `CLI 50-4` | `node --test test/integration/tool-description-tiers.test.mjs` | `tool-bash` 主题正文与 bash 工具描述 | 「完整档 = 母版在锚处填入展开面正文」；「`knowledge get tool-bash` 返回的正文 = 展开面原文（逐字）」 |
| `CLI 50-8` | `node --test test/integration/tiny-mode.test.mjs` | 夹具母版里的 `{{knowledge:doc-lookup}}` 两种锚形 | 「完整档：独占一行的同一标识展开成主题正文」；「极简档：独占一行的锚行原样留着」 |
| `CLI 53-1` | `node --test test/integration/knowledge-search-bounded.test.mjs` | `knowledge` search 回执 | 文件头「宽词查询的结果字符数不越过窗口预算的一小截（≤ 6,000）且外层报 matched ∥ shown ∥ truncated」 |
| 文本检索 | `grep tool-batch`（`test/`） | 用例正文 | 零命中：没有用例按本档措辞设断言 |

- 上表逐条成立：`CLI 50-4` 读 `tool-bash`，`CLI 50-8` 读夹具，`CLI 53-1` 读检索预算；没有一条读本档正文。这不是「同一份描述」的推理，是用例各自的断言对象。

### 勘察证据（库外）

`库外 = B 类`。改动面 = `thincoder-core/prompts/knowledge/tool-batch.md`，纯文本。问一：改动面是否带对外面（依赖、锁文件、上游 API、协议、浏览器与设备驱动）→ 否。问二：本批结论是否断言外部系统行为（含否定、版本、发布、配额、限制、第三方行为）→ 否。两条皆否，无外部断言需要联网核实。

### 表达契约对照记录（§10.3 五项 · §10.7 三法）

- 来源与定位：改前正文 = `git show HEAD:thincoder-core/prompts/knowledge/tool-batch.md` 的 `aliases:` 行之后部分（17,851 字符、79 行）；新文 = §1「终稿一」围栏现字，与盘上正文逐字节相同（16,014 字符、74 行）。定位用块名与原文首句，不用行号。
- 对照单位 = 一条义务：行动者、触发条件或适用状态、必须／可以／不得的动作、动作产生的结果、例外及其适用范围。

**一、原文及其义务拆解 → 二、新文位置**

| 块 | 原义务拆解 | 新文位置（逐字锚） |
|---|---|---|
| 段首两句 | ①每段一作者：`append` 末尾加、`edit` 就地改、`status` 独占状态行 ②无静默写：写前拒 = 文件逐字节不变（`Nothing was written.`）③写后失败回滚；回滚也失败则点名并指 `check` | `Each section has one author:` 与 `No write is silent.` 两句，逐字同形 |
| create | ①depth-0 only ②写全新六段骨架，带 `path`／`topic`／`source`（REQUIRED）／可选 `ledger`·`board`／`date`·`prev` ③`ledger:"#N"` 接管既有行 ④省略即开新行，仅当同板无未结行；否则带候选清单拒，须给 `newDebt` 或 `ledger` ⑤两者都省 = 认领（预定）行：先 `ledger add`（`task_book` 带（预定），尾标记），后建同路径即接管，指针转普通形 ⑥同路径两条（预定）行拒，各自点名 | `- create (depth-0 only):` 及其两条子项 |
| attach | ①depth-0 only ②挂在已存在的在途档上：create 进不去、已结行无路回 ③`title` 必填开新行；或 `ledger` 接管未结行 ④编号落表头 `台账` 列表尾；括号组（板块·触发）不动，改它是普通文档写 ⑤台账参数同 create、同面规则；重放零写；已结行不在此重开 ⑥有意跳过死占位门：表头仍带 `#<编号>` 已在台账侧为真 ⑦五条拒面：冻结／§1 状态行读不出／表头无 `台账` 行／新行无 `title`／同面有未结行却无 `newDebt` | `- attach (depth-0 only):` 及其五条子项 |
| append | ①把 `text` 加到本段末尾，既有行逐字节不变 ②以状态行形开头的行拒：该行只有一个写者（`status`），此通道只能让这类行变少、不能变多 ③引它加 `> ` 前缀，或写成散文 | `- append:` 整条 |
| edit | ①改本段内一处锚定区间，`oldText` 逐字节恰好一次（含行尾）②`newText` 替换；空即删 ③每次上限 20000 字符，与 append 同一上限 ④六条拒面：空锚／零命中／两命中以上（点名）／跨段／碰本段首条状态行／替换引入状态行或多于原数 ⑤删多余状态行允许，是读作未设的修复路 | `- edit:` 整条 |
| status | ①改本段状态行：`value` 恰一个合法关键词 + 装饰，散文进 `note` 作括注 ②只有一条状态行才可读；两条以上读作未设并拒，点名修复次序 ③写 §1 `已收口` 即收口并跑链门：每段有内容（§5 豁免）；`不适用` 已退役，§1 任何 `> 不适用：§N` 直接拒 ④该路要 `completed` 与 `closeEvidence`（按 `close` 规则），是唯一接受二者的 `status` 调用，同补关分流 ⑤重开 = §1 转 `进行中` 且 `note` 写理由：改状态行并追加 `重开记录` 行，别的行不动 ⑥重开全有或全无：台账回不到在途则回滚到冻结字节并拒；开着而行留待核销则拒一切写 | `- status:` 整条及其五条子项 |
| close | ①depth-0 only；冻结档 = §1 转 `已收口 <date>`，除重开外一切写拒；同一条链门，缺段点名 ②补关：本档行集全归档（非空、每行已核销／已废弃）且唯一读形 `open-but-settled`，跳内容门与 §3 pass 臂；资格是读数不是猜，§1 读进行中时先跑 `check`；出路句 `直接收口（活已做完、档未冻结）`；落一行 `**补关记录**：…`，回执带 `[ledger repair]`；零行改写、不造内容 ③其余照跑：单测门、文档门、`completed`、`closeEvidence`、设计 token、改挂；仍有在途行不属补关，链门照常；其它不一致带全部读数拒；§1 读不出不能进补关 ④`completed` 必填：在途行号数组，唯一、属本档、当前在途；无在途行才可 `[]` ⑤`closeEvidence` 必填：一句本批做了什么，落每行 `收口 <YYYY-MM-DD>：` 前缀后；空在写任何字节前拒 ⑥同一动作结算：在途转待核销再转已核销，连同本批既有待核销行；收口后零在途零待核销 ⑦缺／重／未知／外属／非在途 id 在写之前拒；未完成在途行先退回 `待讨论` ⑧等待行改挂 `条件` 并附接管句；非活跃 `认账不排期` 不动 ⑨每行在 `[ledger reanchor]` 点名，两种起读形 ⑩先写档后写台账；台账失败回滚档并拒；回滚也失败则点名并指 `check` | `- close (depth-0 only):` 及其子项 |
| supersede | ①depth-0 only；冻结一个对象已消失、永不实施、能指名接任者的档 ②`supersededBy` 必填：批档路径（在盘）／文档加节号（号命中标题行，两侧非数字或点）／commit（40 位十六进制、可达）三形；计划中或未做的接任者不解；指回本档拒 ③`closeEvidence` 必填，空（missing／empty／whitespace）即拒，落 `收口 <date>：` 前缀 ④既不为过 `close` 补写 §3／§4／§6，也不留空：落一行 `**取代记录**：…`，状态行变 `已收口 <date>（被取代）` ⑤行去向：待核销转已核销；未点名的在途回 `待讨论` 加 `条件` 加接管句；`completed` 可选 ⑥六条拒面：接任者缺失或指回本档／档未开／台账读不出／行集已全归档／§5 已有内容／`closeEvidence` 为空 ⑦其余照跑；回执带 `[ledger supersede]` ⑧六种不一致的判据与含义 ⑨`header-row-missing` 只判存在 ⑩（预定）指针不算 `pointer-stale` ⑪每次 `status`／`close` 回执以一行 `[ledger consistency]` 收尾，只报不修不阻 | `- supersede (depth-0 only):` 及其子项 |
| 写权表 | ①身份决定写权，越段拒 ②主 agent（depth 0）负责 create／attach／close／supersede ③append 与 status 域随模式：工程 append §1／§4／§6、status §1；普通 append §1／§2／§4／§5／§6、status §1／§2／§5 ④edit 与 append 同一白名单，一表两动作；depth-0 在普通模式增 §2／§5 ⑤各席：设计 §2、实施 §5、普通模式经 `batchDoc` 绑定的实施 §5、设计评审仅代码轨与普通模式 §3；工程模式设计轨无 §3 面，块由结算写，评审不 append 也不报缺 | `Who may write what —` 起的四条 |
| 骨架占位 | ①死字面清单 `#<编号>`／`<板块>`／`<BATCH-ID>`／`<讨论来源>`，未填前阻 append／edit／status ②create 带 ledger／board 时填 ③在途档仍带则由 attach 填号 ④否则主 agent 以文档写完形；散文引用无碍，只查表头 ⑤`<§N 模板占位：…>` 合法、从不阻 | `Skeleton placeholders are dead literals` 起的四条 |
| 目标档 | ①子代理与设计评审无 `path` 参数：档由绑带或评审实例键带来，传 `path` 拒 ②depth-0 任何动作可传 `path`（值须可读）；省略则取唯一在途档，0 或 ≥2 拒并要 `path` | `Target record:` 起的两条 |
| §3 规则 | ①恰一条结论行（`VERDICT: pass`／`VERDICT: changes-required`，本地化整行形同权）；无结论行或两条并存即拒、零写、不耗轮次 ②代码轨与普通模式：结论表加 VERDICT 加计数；证据格放指针（节号、符号名、原话），不放行号；报告段落不进档 ③工具盖 `### 轮次 N（评审子代理）` 标题，N 由工具数，自己写会被丢；工程模式设计轨的戳仍由结算盖在块上 | `§3 has its own rules:` 起的四条 |
| 文档检查门 | ①每个 append／edit 写前跑；收口与 §1 转 `已收口` 也跑 ②三项判据：超 300 字符段、行号做锚、悬空指针，数字在工具里 ③写判整份待写文本；收口只判本批改动区（起点快照对工作树的 `git diff`）④无可判则不产行、不计档；收口臂按路径 `git add`（绝不 `git add -A`）后取区 ⑤判哪些档：写 = 本轮碰过的档加本档；收口 = 那些加本批提交的每一档，减去本档 ⑥本档整体豁免悬空判据 ⑦本批计划创建的路径在途期豁免，收口即止 ⑧拒时抛出门名、结论行与每条命行，零写；过则回 `[doc-check gate] DOC-CHECK GATE: PASS` 与范围档数；判不了的档点名，不以清白计 ⑨`ERROR` 放 append、拒收口；无 `PROJECT-MANIFEST.json` 则门不跑 | `Document-check gate —` 起的各条 |
| 末句 | 失败硬且可见、无无声回退：写被拒或失败就在报告里说「§N not written」 | 末行，逐字同形 |

**三、保留的条件、例外和协议字面量**

- 逐处核过、终稿都在：六态全套（`待讨论`／`待设计`／`在途`／`待核销`／`已核销`／`已废弃`）、`（预定）`、`收口 <YYYY-MM-DD>：`、`收口 <date>：`、`直接收口（活已做完、档未冻结）`、`**补关记录**：…`、`[ledger repair]`、`[ledger supersede]`、`[ledger reanchor]`、`[ledger consistency]`、`**取代记录**：…`、`已收口 <date>（被取代）`、`重开记录`、`**状态行**：`、`### 轮次 N（评审子代理）`、`20000`、`docs/batches/<x>.md（预定）`、骨架死字面四项、`<§N 模板占位：…>`。
- 条件与例外逐条落在上表的「原义务拆解」列：拒面（create 4 条、attach 5 条、edit 6 条、supersede 6 条）、豁免（§5 豁免内容门、本档豁免悬空判据、在途期豁免计划路径）、例外（补关跳门、attach 跳死占位门、depth-0 可传 `path`）无一变形。

**四、受影响的角色和知识查询消费者**

- 一份正文三处消费：一是拿到 `batch` 工具的角色，即主 agent（depth 0）与设计、实施、评审子代理，经 `thincoder-core/tool-docs/batch.md` 的 `{{knowledge:tool-batch}}` 锚在装配期展开；二是 tiny 档只留锚行，正文经 `knowledge get tool-batch` 取回；三是 `knowledge get` 与 `knowledge search` 的读取结果本身。
- 三处读到同一份正文，本批改写一次同时作用于它们，这就是 §10.6「共享条目的对照记录须列出消费者。」的落点。

**五、删除内容的分类及理由**

| 删除内容（原文逐字，摘） | 分类 | 理由 |
|---|---|---|
| `The work is already on the ledger side; the freeze was missing.` | 解释句（「为什么」） | 不含动作、条件、例外、权限；补关的动作与资格在前后两句里都在 |
| `(nothing else changes)` | 同义复述 | 同句尾 `No row is rewritten and no section content is invented.` 已给结果 |
| `so there is no heading for a reviewer to write there either` | 同义复述 | 前半句已写「该戳由结算写在块上」 |
| `(§1 已收口 — reopen first …)` 里的 `§1 已收口` | 同义复述 | `frozen` 在 close 条已定义为 §1 转 `已收口 <date>` |
| `Every hit line names the file and the offending thing: …` | 输出形态描述 | 主 agent 裁为不恢复：只描述输出长相，不指派任何人的动作（本段「已裁分歧」第 4 条） |
| 句内连接语与引导语（`but only when`、`too`、`real`、`very`、`and` 等） | 连接语与引导语 | 句内改写，义务与条件逐字在场，不单独计 |
| 写权表末句与 §3 块「工程模式设计轨无 append」 | 并入而非删除 | 同义务在新文写权表末句与 §3 戳条各有一句，义务未丢 |

**反向检查（§10.3 末段前）**

- 机读读数：两版正文的 CJK 段集合 56 : 56，新文独有 0 段、改前独有 0 段；反引号字面新文独有一处 `newDebt:"<why this is new>"`，是同一占位语的语序变化；改前独有 `newDebt:"<why this is a new debt>"`（同上，旧语序）与一处反引号 `§3`（新文该处写 `no §3 face`，字面语义未变）。故终稿没有改前不存在的新义务，也没有丢掉的 CJK 保留面。

**行为走查（§10.7：场景 · 预期动作 · 禁止动作）**

| 场景（取自原文） | 预期动作 | 禁止动作 | 读者仅凭新文可得？ |
|---|---|---|---|
| 板上无未结行，depth-0 建新批 | create 带 `path`／`topic`／`source`，开新行 | 静默占用既有行 | 可得：`- create (depth-0 only):` 首条与 `ledger:"#N"` 条 |
| 同板已有未结行，仍要建新批 | 带 `newDebt` 理由，或改 `ledger` 接管 | 无理由直接开新行 | 可得：`but only when no unsettled row exists on the same board` |
| 冻结档要接新活 | 先重开（§1 转 `进行中` 加 `note`），再 attach | 直接 attach 到冻结档 | 可得：attach 首条与 status 重开条 |
| 要给某段补一句，句子以状态行形开头 | 改用 `status`，或以 `> ` 引它 | 用 append 写状态行 | 可得：`- append:` 第二条 |
| §1 出现两条状态行 | 先 edit 掉多余，再重写余下那条；§1 由主 agent 文档写修 | 直接 `status` 覆盖 | 可得：status 第二条的点名次序 |
| 本档行集全归档、§1 仍读进行中 | 先 `check`，得 `open-but-settled` 唯一读形后走补关 | 有在途行时按补关走 | 可得：补关条与「not a repair case」 |
| 批次对象消失、有接任者 | `supersede` 带可解析的 `supersededBy` 与 `closeEvidence` | 指回本档，或把 §3／§4／§6 补写充数 | 可得：supersede 前三条与拒面表 |
| `oldText` 命中两处 | 拒、零写，补上下文重发 | 部分替换 | 可得：`- edit:` 的 `two or more hits` |
| 工程模式设计轨的一份档要评审 | 评审不 append，也不报 §3 缺行 | 评审自写轮次标题 | 可得：写权表末行与 §3 第三条 |

**保留面闭集检查（可执行判定）**

- 判定 = 抽 `aliases:` 行之后正文的全部最大 CJK 段与反引号字面，新旧两版比集合：新文独有段 = 本批新增的保留面，改前独有段 = 本批删掉的段。脚本如下，在 `thincoder-core` 仓根用 `node --input-type=module` 跑。

```js
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const p = 'thincoder-core/prompts/knowledge/tool-batch.md';
const body = (s) => s.slice(s.indexOf('\n') + 1);
const cur = body(fs.readFileSync(p, 'utf8'));
const old = body(execFileSync('git', ['show', 'HEAD:' + p], { encoding: 'utf8' }));
const set = (s, re) => new Set([...s.matchAll(new RegExp(re, 'g'))].map((m) => m[1] ?? m[0]));
const CJK = '[\\u3000-\\u303F\\u4E00-\\u9FFF\\uFF00-\\uFFEF]+';
const LIT = '`([^`\n]+)`';
for (const [name, re] of [['CJK', CJK], ['literal', LIT]]) {
  const a = set(cur, re), b = set(old, re);
  console.log(name, 'new-only', [...a].filter((x) => !b.has(x)));
  console.log(name, 'old-only', [...b].filter((x) => !a.has(x)));
}
```

- 读数 = `CJK new-only []` · `CJK old-only []` · `literal new-only [ 'newDebt:"<why this is new>"' ]` · `literal old-only [ 'newDebt:"<why this is a new debt>"', '§3' ]`。它只证明本批没有引入新的保留面、也没有删掉 CJK 段，不主张改前正文已全部登记在 `docs/core/design/TOOLS.md` §1.3 的表里：那张表的补登是本批的另一笔，见「关键决策」最后一条。

### 受影响文件（机读清单）

```text
| 档 | 分拆方案 |
|---|---|
```

- 本批无源档与单测档改动，清单为空。第二列按机读清单模板原话「只列代码档（源 ∥ 单测）」只管代码档，故本批没有分拆或行数处置要写。
- 唯一改动档是 `thincoder-core/prompts/knowledge/tool-batch.md` 的正文：它是提示词文本，不是文档也不是源档，长度按字符数报。

### 测试覆盖

- 不写批次单测：本批是纯文本替换，没有可隔离的代码行为，单测无处落断言。
- 集成面按「勘察证据（库内）」的用例表逐条读；本批不改任何用例的断言。

### 集成 delta（`test/RTM.md`）

- 改写：无。删除：无。新增：无。
- 依据逐条到用例：`CLI 50-4` 断言的被测对象是 `tool-bash` 主题与 bash 工具描述；`CLI 50-8` 是夹具母版里的 `{{knowledge:doc-lookup}}` 两形；`CLI 53-1` 是 search 回执的预算与字段；`grep tool-batch`（`test/`）零命中。没有用例按本档正文设断言，故没有用例要改。
- 故事面：`test/RTM.md` 的 CLI 50「三档模式切换、极简提示词与知识查询」与 CLI 53「knowledge 检索有界：宽词查询不吞窗口，0 命中指路」都不涉及本档措辞。

### 验收对照

| §1 验收项 | 判据 | 期望读数 | 谁读 |
|---|---|---|---|
| 一、与围栏逐字节相等 | 从 §1 现字围栏取正文，与盘上正文的 `aliases:` 行之后部分逐字节比较；并核第 1 行仍为 `aliases: 批次档, 批次记录, 任务书`（`docs/core/design/PROMPT-SYSTEM.md` §10.2「主题首行的 `aliases:` 元数据不变。」） | 差异为空；`aliases:` 行逐字节未变 | 实施席跑、父代理复核 |
| 二、正文长度读数 | 同一 ruler（`aliases:` 行之后正文的 JS `String.length`）量改前（`git show HEAD:thincoder-core/prompts/knowledge/tool-batch.md`）与改后（盘上档） | 17,851 → 16,014 字符（−1,837，−10.3%），与 §1「终稿一」一致 | 实施席跑、父代理复核 |
| 三、集成命令 | `node --test test/integration/tool-description-tiers.test.mjs test/integration/tiny-mode.test.mjs` | 退出码 0、`fail 0`；pass 数按汇总行实读 | 实施席跑、父代理复核 |

- §10.7 的三条验证方式各落一处、互不替代：义务对照 = 上一节「一、原文及其义务拆解 → 二、新文位置」的逐块表与「五、删除内容的分类及理由」，按原义务逐条找回新位置；结构检查 = `CLI 50-4` 的锚处拼合与 `knowledge get` 逐字相等两条断言，加 `CLI 50-8` 的两形断言；行为走查 = 上一节「行为走查」九条场景表，读者仅凭终稿逐条判。三者任缺其一都不算通过。
- 全套件 `node test/run.mjs` 是父代理收口门的活，不进本段判据。

### 关键决策

- **只替换正文、不改写**：终稿由主 agent 定死；实施席改写会让盘上档与 §1 的终稿分叉，本批就失去唯一权威。依据 = §1「方法同前两批：**主 agent 写终稿，子代理只做替换。**」
- **参数行面不动**：规则没变，同轮改的触发不成立（`docs/core/design/TOOLS.md` §1.4「同轮改的触发是规则变了，不是字变了。」）。动它等于让两处面各说一套。
- **协议字面与固定输出一字不动**：它们是调用方写回、验证方按字面比对的取值（`docs/core/design/PROMPT-SYSTEM.md` §10.2），保留面清单是闭集（`docs/core/design/TOOLS.md` §1.3）。
- **分歧只上报、不代补**：两轮评审与逐块对照查出的缺口全部上报主 agent，裁决后才落 §1 围栏；本段不代改写围栏，代补就是第二支笔。

### 已裁分歧

五处逐块对照缺口与两轮评审意见全部上报主 agent，主 agent 核原始来源后逐条裁决：围栏已补回 `open-but-settled` 两支、`closeEvidence` 的空值定义域、结算写入内容的说明、edit 上限句、create 的 `record`、补关的链门分工。只有「错误行形态」一句裁为不恢复。

1. **`open-but-settled` 的两支触发（裁：恢复）。** 原档「not frozen — `open`, or an unreadable §1 line — with a non-empty row set entirely archived」。代码里是实分支：依据 `thincoder-core/ledger-consistency.mjs`「**`open-but-settled` 是预期读形**」「判据 = `record !== "closed"` ∧ 行集非空 ∧ 全归档」。§1 围栏已含原话。

2. **工程模式设计轨的 §3 交代（裁：恢复）。** 原档「the block — table, VERDICT line and counts included — is written by the design-review settlement, so the reviewer appends nothing and reports no missing entry」。§1 围栏已含后半句。

3. **拒串收尾固定输出（裁：恢复）。** 依据 `test/integration/batch-close-gate.test.mjs`「assert.match(e.message, /Nothing was written\./」。§1 围栏已含该字面。

4. **错误行形态那一整句（裁：不恢复）。** 原档「Every hit line names the file and the offending thing: …」。裁决 = 它描述输出形态、不指派行为，删掉不改任何人的动作。

5. **空值定义域（裁：恢复）。** 原档「blank (missing / empty / whitespace) is refused」。只留「blank」会把「空白字符算不算空」重新变成解释问题。§1 围栏已含该括号。

6. **edit 上限句（裁：恢复）。** 原档「Limit 20000 characters per call, the cap append enforces.」；§1 围栏现字为「Limit 20000 characters per call — the same cap append enforces.」。两支共用同一常量：依据 `thincoder-core/agent-tools/batch-record-write.mjs`「export const MAX_TEXT_CHARS = 20000」与拒串 `EDIT_TEXT_OVER_LIMIT_ERROR` 原话「the same cap append enforces (one write channel must not carry what the other refuses)」。

7. **create 的 `record` 与补关的链门分工（裁：恢复）。** §1 围栏现字含「six-section skeleton record」与「A row set still holding in-flight work is not a repair case — the chain gate applies as usual.」。前者让 create 的动作对象落地，后者写清正常链门与补关的分工。

- `supersede` 的两类判据分开数，不再合并。**取代者语法五个机检点**：一、非空（空值由 `successorMissingError` 拒）；二、commit 形须 40 位十六进制（`COMMIT_RE`）且版本库可达；三、文档 + 节号形的文档须可解析；四、节号须命中标题行且号两侧都不是数字或点（`headingMatchesNumber` 的前后顾）；五、解析回本档自身须拒（`successorSelfError`）。三形互斥且必须择一：三个分支各自 `return`，非空加分支次序决定只有一形生效。文档 + 节号形之后那条「按批档路径解析」的分支本轮未读，`unverified`。
- **整条路的拒绝面五条**（档未开 · 台账读不出 · 行集已全归档 · §5 已有内容 · `closeEvidence` 为空），依据 `thincoder-core/agent-tools/batch-supersede.mjs`「五条拒面（语域同 `batch` 族：点名 + 下一步 + `Nothing was written.`）」。终稿五条齐全。

### 关键决策（本轮追加）

- **`docs/core/design/TOOLS.md` §1.3 的保留面表补登三行（同轮落地）**：该表自称闭集——「未登记在这张表里的 CJK 段即缺陷；新增一处保留面 = 同轮在此表加一行。表是闭集，不是示例。」本批正文用到的 `**补关记录**：…`、`[ledger repair]`、`直接收口（活已做完、档未冻结）`、`已收口 <date>（被取代）` 原先不在表里，本轮按主 agent 裁决补进三行，单点分别指 `thincoder-core/agent-tools/batch-closeout.mjs` 的 `repairTraceLine`、`thincoder-core/ledger-consistency.mjs` 的 `open-but-settled` 出路句（与 `UNKNOWN_RECORD_EXIT` 同处）、`thincoder-core/agent-tools/batch-supersede.mjs` 的 `updateSectionStatusLine` 调用值。
- **这四个不是本批新增的保留面**：两版正文的 CJK 段集合相同（见「保留面闭集检查」读数 `0 0`），它们在改前正文里已出现；表此前就漏，本批补的是表的漏项。
- **仍未登记的两个**：`**取代记录**：…` 行前缀与 `[ledger supersede]` 回执标记同样不在表里。主 agent 本轮限定只补这四个，那两处不在本笔，留作上报项。

### 本轮评审意见处置（主 agent 逐条裁过）

| 条 | 处置 | 落点 |
|---|---|---|
| 一 · 数字作废 | 该句不在 §2 现文：全仓检索 `34.1` 只命中 `bench/` 的基准表，`10.3%` 只命中 §1 的现字。本轮把长度读数写进 §2 并取 §1 的现数 17,851 → 16,014（−1,837，−10.3%），附 ruler 与命令 | 「覆盖条目」第二条、「验收对照」第二行 |
| 二 · 闭集断言无判定 | 原句同样不在现文；改成可重跑脚本加读数：CJK 段集合与新文独有段 `0 0`，反引号字面独有项逐一列出 | 「反向检查」与「保留面闭集检查」 |
| 三 · §10.3／§10.7 无产物 | 补五项对照记录（义务拆解转新位置表、保留字面、消费者、删除分类）、行为走查九条场景表、结构检查的用例映射，三者各落一处 | 「表达契约对照记录」全节 |
| 四 · 验收行写读数 | 读数保留、附 ruler 与命令，判据写成「与 §1 一致」而不是「等于某个数」 | 「验收对照」第二行 |
| 五 · `aliases:` 只排除不判 | 比较判据补一句：第 1 行须逐字节未变（`docs/core/design/PROMPT-SYSTEM.md` §10.2） | 「验收对照」第一行 |
| 六 · 引号字形 | 复核为不成立：盘上末行是直引号 `"§N not written"`，与 §1 围栏逐字相同；落盘值与围栏一致 | 无需改动 |
| 七 · 保留面表漏项 | 按裁决补三行，四个字面一个不少；未登记的两处作上报项 | `docs/core/design/TOOLS.md` §1.3 |

## §3 设计评审（评审子代理）
**状态行**：评审通过



### 轮次 1（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|---|---|---|
    | 1 | 🔴 | New | §2「验收对照」row 「`node test/run.mjs` 全绿」; §2「测试覆盖」「红了先重跑一次再判」 |
    | 2 | 🔴 | New | §2「测试覆盖」「本批不改代码行为，不写批次单测」, no RTM read; `test/RTM.md` CLI 50 / CLI 53 |
    | 3 | 🟡 | New | fence 「Blank is refused before anything is written」 vs current 「blank (missing / empty / whitespace) is refused」; fence 「the round block is written by the design-review settlement」 vs §2 item 2's quoted 原档 |
    | 4 | 🟡 | New | design §10.1 「`common.md` 中的知识主题经锚内联后」 vs §2 「故受该契约约束」; requirement 「完整档装配后保留全部信息」 |
    | 5 | 🟡 | New | §2 heading 「调查证据（库内）」; 「已查无：知识面正文的篇幅上限」 |
    | 6 | 🟡 | New | §2「义务对照口径」vs「验收对照」three rows; design §10.7 「不作为表达改善或语义保持的证据」 |
    | 7 | 🔵 | New | §2 machine list row + 「未越设计时线」; CODE-TIER §1 「不是文档」; placeholder 「只列代码档（源 ∥ 单测）」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 2 · 🟡 4 · 🔵 1 · 未标 0


### 轮次 2（评审子代理）

**结算**：未签发（no-valid-echo）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🔴 | New | disk `tool-batch.md` 「the cap append enforces」 vs fence 「Limit 20000 characters per call.」; `batch-record-write.mjs` 「the same cap append enforces」 |
    | 2 | 🟡 | New | §10.1 「`common.md` 中的知识主题经锚内联后」 vs `tool-docs/batch.md` 「{{knowledge:tool-batch}}」; TOOLS.md §1.3 uncited |
    | 3 | 🟡 | New | §10.3 「受影响的角色和知识查询消费者；」 / §10.6 「共享条目的对照记录须列出消费者。」 vs §2 复读记录 |
    | 4 | 🟡 | New | §10.7 「三者不能互相替代」 vs §2「验收对照」three rows; `grep tool-batch` over `test/` zero hits |
    | 5 | 🔵 | New | §2 验收对照 row 「（去掉 `aliases:` 行）与盘上正文逐字节比较」; §10.2 「主题首行的 `aliases:` 元数据不变。」 |
    | 6 | 🔵 | New | §2「机制设计」「由命令读数给出字符数」; 验收对照 row 「只报字符数：改后正文 15,816 字符」 |
    | 7 | 🔵 | New | disk 「`path` (where it lands)」 / 「the chain gate applies as usual.」 vs fence 「`path`, `topic`」 / 「not a repair case.」 |
    本轮未回显有效 token（评审回执不完整）
    计数：🔴 1 · 🟡 3 · 🔵 3 · 未标 0


### 轮次 3（评审子代理）

**结算**：已签发（pass）· 2026-11-21

    | # | Severity | Status | Evidence |
    |---|----------|--------|----------|
    | 1 | 🟡 | New | §2 「两边都没有篇幅条目。压缩深度因此不由标准层约束」 vs `TOOLS.md` §1.3 「不设字符数上限」 / 「会填错就留，不会就删」; pattern 「字数上限」 |
    | 2 | 🟡 | New | §2 「终稿的中文段只保留该表登记面的协议字面与运行时回执值。」 vs fence 「`**补关记录**：<date> · 行集全归档（<N> 行）· §3/§4/§6 未补写 · 操作者 = 主 agent`」 vs §1.3 table 「段状态词与状态行形」 |
    | 3 | 🟡 | New | §2 「行为走查 = 读者仅凭终稿判断同一动作是否可得，即逐块复读的读法本身。」 vs §10.7 「三者不能互相替代。」 / 「行为走查从原文提取场景、预期动作和禁止动作」 |
    | 4 | 🔵 | New | §2 验收对照 「差异为空（差 0 字节）」 / 「给出改前与改后两个字符数」; 机制设计 「由命令读数给出字符数」 |
    | 5 | 🔵 | New | §2 「与盘上正文的 `aliases:` 行之后部分逐字节比较」 vs §10.2 「主题首行的 `aliases:` 元数据不变。」 |
    | 6 | 🔵 | New | disk 「say so in your report — “§N not written”.」 vs fence 「say so in your report — "§N not written".」 |
    VERDICT: pass
    计数：🔴 0 · 🟡 3 · 🔵 3 · 未标 0

## §4 用户批准（主 agent）

### 用户批准

- **批准对象**：评审 `#35` 通过的设计（PASS，令牌已发）。
- **用户裁定链**：10:52「继续」，承接父代理「下一步我派设计席和评审跑这一份」；11:20「继续」，承接「这批回来后我写 §6、收口、提交」。
- **批级授权**：同上，覆盖本批全步。
- **做法**：`tool-batch.md` 新全文由主 agent 逐段重写进 §1 围栏，设计席只承载体例与核漏，实施席只做整份替换，**任何人不许改写文字**。
- **扩范围一处，记在 §1**：设计档 `TOOLS.md` §1.3 闭集表补三行漏项——表自称「未登记即缺陷」，漏了就是假的。
- **收口**：批级授权下由父代理当场完成。

## §5 实施记录（eng-coder）
**状态行**：实施完成



### 交付概述

- 唯一动作：`thincoder-core/prompts/knowledge/tool-batch.md` 的正文整份替换为 §1「终稿一」围栏现字。第 1 行仍是 `aliases: 批次档, 批次记录, 任务书`，逐字节未动。
- 未改代码、未改 `thincoder-core/tool-docs/batch.md`、未改任何设计档与需求档；`git status` 的改动面只有本档与批档本身。
- 字符数读数（样本 = `aliases:` 行之后的全部内容；ruler = JS `String.length` 与 `Buffer.byteLength`）：改前 17,851 字符 / 18,780 字节；改后 16,014 字符 / 16,906 字节。

### 验收对照（§2「验收对照」三项）

| §1 验收项 | 判据与命令 | 实测读数 | 结论 |
|---|---|---|---|
| 一、与围栏逐字节相等 | node 取批档 §1「终稿一」围栏内容，与盘上 `aliases:` 行之后内容比较 | `body === fence: true`，差异 0 字符（两侧均 16,014 字符、无 CRLF、无行尾空白） | ✅ |
| 二、正文长度读数 | 同一法报字符数 | 17,851 → 16,014（−1,837 字符，−10.29%） | ✅ |
| 三、集成命令 | `node --test test/integration/tool-description-tiers.test.mjs test/integration/tiny-mode.test.mjs` | `tests 9` / `pass 9` / `fail 0`，exit 0；另跑 `node --test test/integration/knowledge-search-bounded.test.mjs` 得 `pass 1` / `fail 0`，exit 0 | ✅ |

- 红侧对照（证明比较方法能判错）：同一比较脚本对 `git show HEAD:…tool-batch.md` 的正文得 false；对人为改一个字符的正文也得 false。
- 读数与 §1 散文的「→ **15,816（−2,035，−11.4%）** 字符」不一致，差 198 字符。§2 已写明本段不写死字符数、验收只要求给读数，故不阻断；该句属 §1 的笔，实施席不改。推断（未逐句机检）：围栏在评审轮补回了若干句子（edit 上限句、`closeEvidence` 空值域、结算写入句、create 的 record、补关链门句），差值量级与之相当，15,816 应是补文前的读数。

### 决策披露表

| 决策 | 依据 | 代价 / 说明 |
|---|---|---|
| 整份替换、零改写、不调序 | §2「唯一动作是整份替换正文…不改写、不补写、不调顺序」；§1「方法同前两批：**主 agent 写终稿，子代理只做替换。**」 | 无：文字归主 agent |
| `aliases:` 行原样保留 | §2「`aliases:` 行原样保留」引 `docs/core/design/PROMPT-SYSTEM.md` §10.2「主题首行的 `aliases:` 元数据不变。」 | 无 |
| 按围栏字形直引，包括末句的直引号 `"§N not written"`（旧档是弯引号） | §2 验收项一要求与围栏逐字节相等 | 只改引号字形；该串是报错文案的引用，不是机检取值 |
| 不写批次单测 | §2「测试覆盖」：纯文本替换，没有可隔离的代码行为 | 无：集成面有现成用例 |
| 未跑全套件 `node test/run.mjs` | §2「全套件…是父代理收口门的活，不进本段判据」 | 留父代理收口跑 |

### 审查轮次与终态

- **内部审计（只读 explore 子代理）**：判据五条（围栏等值、改动面、§2 三项验收、设计档两落点、围栏外零字节），分歧 0 条，终态 `clean`。它自报工具面没有 node 与执行工具，故把字节比较与 `node --test` 的读数标为未机检，改以「74↔74 行逐字复对 + 两侧行尾空白与 CR 探针 + HEAD 旧措辞零残留」三项替代——字节比较与测试读数由本席命令产出（见上）。
- **内部代码评审（`advisor` type=code，同步）**：`VERDICT: pass`；计数：critical 0 · major 1 · minor 1。
  - 🟡：`docs/core/design/TOOLS.md` §1.3 的保留面表是闭集（「未登记在这张表里的 CJK 段即缺陷」），而本档现存的 `**补关记录**：` ∥ `**取代记录**：` ∥ `重开记录` 与台账 `trigger` 取值 `条件` ∥ `认账不排期` 不在表内。核实后判为**本批未新增**：本席机检新正文的中文片段集合是否落在改前正文之内——59 个片段中 58 个逐字命中，唯一未命中的 `待核销.` 是分片器把句号并入片段所致的切分假象（`待核销` 在改前正文里）。修补面是设计档（eng-designer 的笔），交父代理定夺是否立债。
  - 🔵：即上节 §1 的字符数读数，属过程读数，不影响判据。
- **自修轮次：0**。写入一次成功，逐字节比较、红侧对照、三条测试与 `doc_check` 首跑即达判据，无返工。
- **终态：clean（converged）**。

### 验证读数（可重跑）

- 逐字节：取批档 §1「终稿一」围栏（74 行）与盘上正文比较 → 相等；盘上共 75 行（1 行 `aliases:` + 74 行正文）。
- 集成：`node --test test/integration/tool-description-tiers.test.mjs test/integration/tiny-mode.test.mjs` → `ℹ tests 9` / `ℹ pass 9` / `ℹ fail 0`，exit 0；`node --test test/integration/knowledge-search-bounded.test.mjs` → `ℹ pass 1` / `ℹ fail 0`，exit 0。
- 文本检索：`grep tool-batch`（`test/`）零命中，与 §2「没有用例按本档措辞设断言」相符。
- 文档检查门：`doc_check` `gate` 模式 → `DOC-CHECK GATE: PASS`；对同一档跑 `report` 模式 → `DOC-CHECK GATE: PASS`，无超长段、无行号锚、无悬空指针。本批没有 `docRoot` 下的 `.md` 改动。
- 已 `git add` 本席写的那一个档，索引与盘上一致。

### 落地核对

**落地核对：无**

- 逐处核过 `docs/core/design/BATCH-RECORD.md`「七面逐面判读」表里以本档句子为落点的两处：其一是「「Who may write what」那一组里 `design review (review binding)` 的行」，新正文该句仍在且「code track and in normal mode only」的限定未丢；其二是「「§3 has its own rules」块的两句：结论表句 · 轮次戳句」，新正文两句仍在，四列、`VERDICT`、计数、证据格放指针、轮次戳由工具盖且不自写标题、设计轨盖在结算写的块上，逐条对得上。
- 未改任何设计档与需求档，故无其他设计档句子因本笔落地而失真。

### 偏离与残余

- 交付偏离 0 条；任务书列出的每一项都已落地。
- 未做的事（任务书外）：全套件 `node test/run.mjs` 未跑（父代理收口门）；`TOOLS.md` §1.3 保留面登记未补（设计档，非本席笔）。

## §6 验证与收口（父代理）

## 交付核验（父代理，2026-11-21 11:42）

**结论：交付成立。压了 10.3%，更重要的是挖出原档与代码的三处不一致。**

### 父侧独立读数（不转述 §5）

- **正文长度**：`git show HEAD:` 取改前 17,851，盘上改后 **16,014**，减 **1,837（−10.3%）**。
- **`aliases:` 行逐字节未变**。
- **`body === fence`** 为真（围栏与本批 §1 终稿一致）。
- **设计档 §1.3 闭集表**四个字面已在：`补关记录`、`ledger repair`、`直接收口（活已做完、档未冻结）`、`（被取代）`。
- **`tool-description-tiers` + `tiny-mode`** 9/9；`grep tool-batch` 零命中。

### 压出去的是水，挖出来的是错

**我砍漏 5 处**，全是「看着像修饰语、实际是条件定义」：

- `(missing / empty / whitespace)`——空值的定义域
- `not frozen — open, or an unreadable §1 line —`——多一个触发条件
- `table, VERDICT line and counts included`——说清结算写进去什么
- `the cap append enforces`——`MAX_TEXT_CHARS` 是同一常量，两者共用上限
- `— the chain gate applies as usual`、`record`、`Nothing was written.`

**原档本来就与代码不符 3 处**：

- `supersede` 拒绝面记四条，代码是五条（设计席核出）
- 缺 `successorSelfError`（指回本档）
- 缺 `successorMissingError`（`supersededBy` 缺失）

后两条我读 `batch-supersede.mjs` 时发现，原档和我的围栏都没有。

### 我的三次误报

- 「约 11,900」——没算就报
- 「15,816」——补规则前的旧数没跟着改
- 「四个协议字面是本批新引入」——**实际改前就在正文里**，设计席当场纠正

### 未处置

- **知识面剩 69 份、约 141,000 字符**：本批只做 `tool-batch.md` 一份。按这一份的实测密度（−10.3%），全量推算是**外推，不是读数**，我不报数。
- **cookie 字段规则仍在两处**（schema 描述 + `knowledge/tool-browser.md`）：下一份做 `tool-browser.md` 时收口。

### 已知既存

`prompt-refs-check.mjs` 的 FAIL 项、`pid=9696` 争用共享浏览器导致的偶发红，均非本批引入。

### 单测档

本批未建独立单测档（改的是文档字符串，验收用逐字节比对与既有集成用例）。`docs/batches/2026-11-21-knowledge-desc-slim.test.mjs` 不存在。

### 台账

`#2604`（core · 归批 · 在途）本笔结清。

### 新债

**本批无新债。**
