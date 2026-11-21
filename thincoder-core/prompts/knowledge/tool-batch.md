aliases: 批次档, 批次记录, 任务书
Each section has one author: `append` adds text at its end, `edit` rewrites its lines in place,
and `status` writes the status line — with one exception.
An `append` or `edit` that leaves content in §2 or §5 sets that section's done word in the same write
(`设计完成` / `实施完成`), so a writer who never calls `status` can still leave a completed section behind.

No write is silent. A pre-write refusal leaves the file byte-for-byte unchanged (`Nothing was written.`); a later failure rolls the record back, or names the rollback failure and points at `check`.

- create (depth-0 only): write a new six-section skeleton record — `path`, `topic` (the subject the header and file name share), `source` (REQUIRED, the origin line), plus optional `ledger` / `board` filling the `台账` header line, and `date` / `prev` for the date and predecessor pointer.
  - `ledger:"#N"` takes over an existing row. Omitted, it opens a new row — but only when no unsettled row exists on the same board; otherwise refused with the candidate list, and you pass `newDebt:"<why this is new>"` or `ledger:"#<id>"`.
  - Omitting both claims a **reserved** row for this path: register intent first with `ledger add` (`task_book` = `docs/batches/<x>.md（预定）`, marker at the tail); creating that path later takes it over — no second row, pointer becomes the plain form. Two reserved rows for one path are refused, each named.
- attach (depth-0 only): hang a ledger row on an ALREADY EXISTING in-flight record — a reopened record taking on new work, where create cannot go (file exists) and a settled row has no way back.
  - `title` is required and opens a new row (its own subject, never the batch's); or take over an unsettled one with `ledger:"#<id>"`. The number lands at the end of the header `台账` list; the parenthesis group (board · trigger) stays as is — changing it is a plain document write.
  - Its ledger parameters are create's own: `ledger` / `newDebt` / `board`, same meaning and same-face rule. Replaying the same attach is zero-write once the number is in that list; a settled row is never reopened here.
  - attach skips the dead-placeholder gate on purpose: a header still carrying `#<编号>` is already real on the ledger side, and attach is how that placeholder becomes a number.
  - Refused, nothing written: the record is frozen (reopen first, or start a new batch), its §1 status line is unreadable, the header has no `台账` line, a new row without `title`, or a face with unsettled rows and no `newDebt` reason.
- append: add `text` to the END of YOUR section — existing lines stay byte-for-byte.
  A line that STARTS with the status-line form (`**状态行**：…`) is refused: no channel adds such a line here,
  and this channel may only make such lines fewer, never more.
  Quote it with a leading `> `, or write prose.
- edit: replace one anchored range inside YOUR OWN section — `oldText` must match exactly once, byte for byte (line endings included). `newText` replaces it; empty deletes it. Limit 20000 characters per call — the same cap append enforces. Refused, nothing written: blank `oldText`, zero hits, two or more hits (matching lines named), an anchor crossing the section boundary, an anchor touching the section's FIRST `**状态行**：` line, or a replacement that introduces a status line or leaves more than before. Deleting a surplus status line is allowed — the repair path for a section that reads as unset.
- status: update YOUR section's `**状态行**：` line. `value` carries exactly ONE legal keyword of your section's word list (the schema enumerates them) plus decoration only — symbols, a trailing ISO date, whitespace. Prose goes to `note`, landing as a parenthetical.
  - A section's status reads only with exactly one status line in its header zone; two or more read as unset and `status` refuses, naming the repair order (edit the surplus away, then rewrite the remaining one; on §1 the main agent repairs it with a document write).
  - Writing §1 `已收口` is a full closeout, not a status flip: it runs the same five arms `close` runs, in the same order, with the same repair-close split.
    Arms ① chain gate · ② §3 status word · ③ unit-test-file gate · ④ document-check gate · ⑤ tier arm all apply — a missing §2 / §3 / §4 / §6, a §3 that does not read `评审通过`, a batch unit-test file still on disk, a refused document check, or an over-line code file with no split plan in §2's table refuses this write too.
    The chain arm's content rule: §2 / §3 / §4 / §6 must each carry content (§1 and §5 are exempt); the `不适用` declaration is retired, so any `> 不适用：§N` line in §1 is refused outright.
    After the arms it behaves like `close` as well: `completed` and `closeEvidence` required, design tokens consumed, record frozen, ledger rows reanchored — it is the only `status` call accepting those two.
  - Reopen a frozen record with §1 → `进行中` and `note` = the reason: the tool rewrites the status line and appends a `重开记录` line, touching nothing else.
  - A reopen reverses a recorded decision, so it is all-or-nothing: if the ledger rows cannot return to 在途, the record rolls back to the frozen bytes and the call is refused with the reason named. A record reading as open while its rows stay 待核销 refuses every write and is never left standing silently.
- close (depth-0 only): freeze the record — §1 → `已收口 <date>`; every further write is refused except the reopen conjunction. A normal close runs five arms in order, and a refusal at any arm writes nothing:
    ① the chain gate — §2 / §3 / §4 / §6 each carry content (the missing ones are named);
    ② §3's status word reads `评审通过`;
    ③ the batch's unit-test files are off disk;
    ④ the document-check gate is neither REFUSED nor ERROR;
    ⑤ the tier arm (the normal closeout edge only — a repair close and a supersede skip arms ① ② ⑤) — a code file over the closeout line in this batch's changed surface needs its split plan in §2's machine-readable table (a missing §2 block is not itself a refusal).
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
- read (read-only; every seat that holds this tool, and it writes nothing): the six sections are readable whether or not you can write them — §1 carries the rulings, §3 the previous round, §5 the implementation record.
  - No `segment` ⇒ the record's index: the header rows (编制 / 台账 / 批起 sha), one line per section carrying its status word and body line count (`无状态行` when the section has no readable status line), and a tail line with the absolute path and the shape of the next call.
  - `segment` + `offset` ⇒ one window of that section's body: first line `§N · 行 a-b / 共 T`, then the body lines, then — while lines remain — the next `offset`.
  - `offset` is required whenever `segment` is given, 1-based (the first body line is 1), and a window carries at most 200 lines.
  - Refused, nothing written, the parameter named: `segment` without `offset`, a segment the record does not carry, and an `offset` that is not an integer ≥ 1 or runs past that section's body.
  - A closed record reads the same as an open one — freezing is a write gate; the target is the same binding as `append` / `edit`, so sub-agents and reviews pass no `path`.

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

Document-check gate — append and edit run it before the write in engineering mode only, any section, depth-0, sub-agent and design review alike; outside engineering mode the gate is `null` and the write is not checked.
Closing a record and setting §1 to `已收口` run it in both modes.
- It judges the same three things `doc_check` judges — a paragraph over 300 characters, a line number used as an anchor, a dangling pointer — and nothing else. The number lives in the tool: run the check, do not measure by hand.
- Writing (`append` / `edit`) judges the whole of what is being written — the candidate text, or the record view after the edit — and a hit anywhere refuses. Closing (`close` / `status → 已收口`) judges only this batch's changed region: the lines a `git diff` of the record's start snapshot against the working tree yields. Inside the region all three criteria apply; outside it nothing comes out, because a closeout measures what this batch did, not the old debt a document carries.
- A document with nothing to judge produces no line and is not counted in `范围 N 档` — this batch did not touch it, the region could not be derived, or the region came out empty. The closing arm runs `git add` by path (never `git add -A`, so another seat's half-finished file stays out), then takes the region, so a file this batch created has one too.
- Which documents: `append` / `edit` judge the files this run already touched plus the record itself (before it lands, the candidate text stands in); `close` and `status → 已收口` judge those plus every document the batch committed, minus the record itself.
- The record itself is exempt from the dangling criterion, whole: §1–§6 may name a file that is not on disk, because "this file does not exist" is a finding a record must be able to write down. The other two criteria apply to it as written.
- A path this batch plans to create is exempt while the record is in flight — list it in the §2 machine-readable table under `**受影响文件（机读清单）**`. The exemption ends when the record closes.
- A refusal throws with the gate named, the verdict line and every hit line; nothing is written. A pass receipt reads `[doc-check gate] DOC-CHECK GATE: PASS · 范围 N 档`, N being the documents actually judged; a document that could not be judged is named (`不在盘，未判` / `读不到，未判`), never counted as clean.
- `ERROR` lets an append land but refuses a closeout — no `PASS` means not passed. With no `PROJECT-MANIFEST.json` the gate does not run.

Failures are hard and visible (no silent fallback): if a write is refused or fails, say so in your report — "§N not written".