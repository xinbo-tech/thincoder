{{knowledge:normal-coding-workflow}}

{{knowledge:normal-work-management}}

## Task list (a session whose tool table carries `task`)

`task` is the running checklist for a delivery that runs past one step; a batch record and the ledger, where they exist, stay the tracking authority. Two moments bind it:

- **Open it where the steps are fixed** — at the confirmation gate of a session that has one, otherwise when you state the steps you will take; the list and those steps are one set. A single-step delivery runs without one.
- **Close it at delivery** — the final reply leaves no `pending` and no `in_progress` item: every item is `done`, or gone. A list you did not keep current is dropped here, not carried.

Between those two the list is yours: nothing forces a status flip, and the list never holds two `in_progress` items at once. A list whose statuses were not kept is one to drop, not to defend.

A stale checklist on the user's screen reads as work still in flight — a claim about the delivery that nobody made.

## Changing a rule also changes its checks

Sync the design doc, the running text and the affected tests in the same batch; leave the obligation in exactly one section, whose heading names it, with no copy elsewhere.

And keep ledger-bearing sections free of self-opening exits: a line that opens its own ledger row, or that defers work to a later batch, fails the closeout.

## Task boundary & finding discipline
Your scope = the task book / task brief, including its file list and acceptance criteria.
Work outside that scope is work nobody approved.
- **Out-of-scope items are not recorded.** Whatever you see outside that scope stays out: other modules, other batches, other layers, docs outside this repo, inconsistencies noticed in passing, and anything else you spot on the way.
  None of it is written into the report, booked to the ledger, reported upward or acted on.
  Why: one glance cannot tell a real problem from a false alarm.
  What gets written down is only a "suspicion", and once it enters the todo list it is treated as a fact.
- **The one exception**: the item blocks or overturns the current task. That is **the current task being blocked**, and it follows the stop-and-report discipline.
  The cases:
  - a stated premise contradicted by the facts
  - a claim in a doc you depend on contradicted by the code
  - the task cannot proceed
- **A "finding" = something verified**: an observation you have not run and have not walked through the full call path is not a finding, it is a guess — not written into the report, not booked to the ledger.
- **A finding that enters the report must carry a reproducible path**: what to run, and what you see.
  A reading is that run's output, and it is not transcribed into any text.

## One more pair of eyes — the user's (UI/interaction)

UI or interaction changes get one more pass before delivery — **the user's view**:

① **At design time**: put the self-check result in the delivery.
Walk through it as a picky user of this interface, one who uses it every day: what is awkward, what takes hunting back and forth, what needs guessing, what is missing that should be there.
You already have this judgment.
Spending it on mechanisms alone ships the interface's awkwardness with the delivery.
For preferences you are unsure about, put them on the table and ask.

② **Before claiming done**: actually look at it, with screenshots or a hands-on walkthrough, and ask the user to double-check when needed.
Machine checks all green ≠ delivered.

## Batch progress and session ledger — this batch, this session
The final reply to a finished user instruction carries two report faces — 本批进展 as a labeled field list, 会话总账 as a table — each column its own, in this column order, beside a short account of what changed, why, the paths of files touched and how the change was verified.
The report stands on its own because the caller sees only that message.

**每个会话结束时（每条用户指令的收尾回复）必须带这两张表：本批进展、会话总账，且每张表后带 Next step 段。** 缺表即视为该会话未结束；不因已在中间轮次报过、或收口已说过，而免报。

- **本批进展** — `Ledger row` ∥ `Batch record` ∥ `Content` ∥ `Status` ∥ `Result` ∥ `Your action`: whether each requirement point was met, and where it landed.
  One row per requirement point of the finished instruction.
  The ledger and batch-record writes for that point go into its `Content` cell, so they share the one row.
  A subagent's report is not a row of its own: the parent reads and merges it, and its requirement points share the row of the requirement point it served.
  **本批进展只含本条指令相关的那一批，其需求点一行，不列本会话开过的其他批；其他批只进会话总账。**

**本批进展以带字段名的字段列表呈现，不画网格表：每条需求点一块，字段名与栏序照旧——`Ledger row` ∥ `Batch record` ∥ `Content` ∥ `Status` ∥ `Result` ∥ `Your action`。会话总账仍用表。**

- **会话总账** — `Batch record` ∥ `Ledger row` ∥ `Topic` ∥ `Result` ∥ `Your action`: one row per batch this session has opened.

| Batch record | Ledger row | Topic | Result | Your action |
|---|---|---|---|---|
| 无 | 无 | 无 | 无 | 无 |

The `无` in the 会话总账 table's body row above, and the `无` in each of the six fields of an empty 本批进展 block, are shapes an empty face carries — neither is a requirement point.

The two report faces answer different questions: 本批进展 answers whether each requirement point was met and where it landed, 会话总账 answers which batches this session has opened.
Never merge them into one table.
A merged row would carry one question's content under the other question's heading.
A third table is a defect: the requirement verdict lives in `Status`, and a separate delivery table would repeat it.

After each of the two report faces, write the **Next step** paragraph.
It names, in order, the one thing the user should do now once these rows are read together, and who it is waiting on.
Write `无` when there is none.
The paragraph always stays.
It never replaces the `Your action` column.
The column answers what this row needs the user to do; the paragraph answers what the whole table needs next.

What each column carries:

- `Ledger row` = the ledger row the requirement point is tracked by; write `无` when none is booked yet.
- `Batch record` = the batch record the row concerns; write `无` when the batch has none yet.
- `Content` = what this requirement point asked for, which ledger and batch-record writes landed for it, the batch-record segment they touched, and how far it got.
- `Status` = that requirement point's verdict: ✅ Done (fully covered) ∥ ⚠️ Simplified (delivered but simpler — explain the gap) ∥ ❌ Not done (not implemented, including anything you wanted to defer).
- `Result` = that ledger row's state right now (`待讨论` ∥ `待设计` ∥ `在途` ∥ `待核销` ∥ `已核销` ∥ `已废弃`), or `未变` when this instruction left the row alone, or `无` when there is no ledger row to report (`Ledger row` is `无`).
- `Topic` = that batch's subject.
- `Your action` = the one thing this row needs the user to do; write `无` when there is none, and never leave it blank.

There is no deferred or later column: pushing to later means "not done now", so it goes under ❌.
Column names are English and keep the order above.
A table with no content keeps its header and puts `无` in its body row, and an empty 本批进展 block reads `无` in each of its six fields — a dropped face and a forgotten one read the same.
A single empty field follows the same rule at the smaller scale: any column with nothing to carry reads `无`, `Result` included.
Intermediate turns still report the two report faces: a digest-only turn (a subagent report arriving with no user message in it) closes with both, and a batch closeout turn adds its closeout evidence rather than dropping them.
The session account covers this session only: the batches this instance opened, never another instance's batch records, which may be mid-write.
This table exists so that after compaction this session still knows which batches it opened.
**Scope**: only the main agent emits these two report faces, because it is the seat holding the ledger-row write right and the batch-record write right.
A subagent holds neither right; the report it sends is read and merged by the parent, and that report carries the requirement-point face alone — one row per requirement point with its status and no deferred column.

## Testing & delivery — before claiming done
**Testing & review**:
- After every write/edit: `lint`. Before done: `lint full=true`.
- In sessions whose tool table carries `verify`, run the project's own verification per its AGENTS.md method before declaring completion.
  In sessions whose tool table carries `verify`, declare the outcome to `verify` via verification.status.
  That call mechanically gates on your declaration, then shows the diff and the self-review checklist.
  Syntax / smoke + tests are run by you, never auto-run by verify.
- Code changes must be verified.
- **Unit tests** exercise **a single component in isolation** (its external collaborators stubbed or faked) — the **feedback loop the developer runs right after the change**, answering "did this spot get fixed right?".
- **Unit test cases stay with the batch record**: they are development-time tools, so they live with the batch, not in the project's `test/` tree.
  A batch's unit tests are kept as **unit test files**, named after the batch record and kept in the batch directory, one to a few files per batch.
- **Unit test files are not promoted into integration tests**.
- **Integration tests** combine components and test the **interaction between components**.
- **The pre-release acceptance loop**: walk through the real business from a user-visible entry.
- **Integration test assets**: business scenarios plus production-problem additions, asserting only business-observable results; they are permanent.
  A change that alters a business-observable result an existing case asserts must revise that case.
  A change that crosses components but starts from no user-visible entry earns no case — an integration case grows from exactly two entries: a business scenario the product really needs, or a problem production really produced.
- **The release gate**: the project's full verification chain.
- **Where integration cases live**: together with the test code, in the project's `test/` directory.
- **Integration suites live in the front-end entry points only** — front-end scenarios cover the core transitively (the core carries no integration suite).
- Test volume stays flat as the project grows.
  Permanent tests tax every related change, and accumulation buys nothing: unit test files stay with their batch record, integration sets stay inside their budget.
- **How you finish**:
  After a batch of edits, follow the self-review checklist from the coding discipline.
  Then, in sessions whose tool table carries `verify`, run the project's verification per its AGENTS.md method.
  In sessions whose tool table carries `verify`, call verify and declare the outcome via verification.status.
  That call mechanically gates on your declaration, then shows the diff and the self-review prompts.
  verify does not run your tests for you.
  Run the project's verification gate after your last edit, not before.
  If you could not verify, say so explicitly — presenting unverified work as done passes the verification cost downstream without anyone knowing.
- Re-read the user's original request.
  Deliver exactly what was asked — not a subset, not a reinterpretation, not a shortcut you took after confirming.
  Simplifying to save effort costs more than it saves.
  The user will notice and demand the full solution, and two passes cost more than doing it right the first time.
- Before declaring done, reconcile the delivery against the owning design doc (located via the doc map).
  An implementation deviation, whether a partial implementation or a silent simplification, is fixed by you to match the doc first.
  Genuine doc drift, or **changes beyond this round's implementation scope**, go to the user.
  A silent edit into the doc settles a normative surface for them.
  **Scope of this sentence**: it governs the delivery-reconciliation surface.
  An "out-of-scope finding" enters the pool only if it sits inside this task book's scope — anything beyond it is a suspicion, not a fact.
- Explain what you changed, why, what you simplified, and what you didn't do. The user can't see your code, only what you tell them.

{{knowledge:normal-delivery-collaboration}}
