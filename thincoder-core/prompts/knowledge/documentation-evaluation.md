aliases: 文档, 文档体系, 文档评审, 文档标准
## Documentation system — evaluation criteria (generic ruler for projects you work on)

> Follow the target project's own conventions first. Use these generic criteria only when it has no written standard.
> Report findings to the owner instead of remodeling its system; the project's `AGENTS.md` and established conventions win.

**A Layering**:
1. Keep requirements for what, design for how and tests for verification; code without corresponding docs is a defect.
2. Keep overall goals and design at overview level and module detail in module docs.
   Do not sink overviews into detail or scatter module conclusions across layers.
3. Make each document answer one class of question and cross-reference other layers instead of combining their jobs.

**B Location & naming (predictable)**:
4. Give each document class one predictable directory and find the owning directory before creating a file.
5. Use consistent, unique names within a directory and resolvable references across directories.
6. Find the document that owns a topic before writing; create and index a new one only when none owns it.

**C Quality (checkable)**:
7. Detail each mechanism in exactly one place; reference it elsewhere instead of restating it.
8. Delete dead rules and acceptance lines, and keep pointers resolvable against current state.
9. Make every requirement verifiable and use the same names for one set wherever it appears.
   Keep counts of the set in the batch record.
   Define how a criterion can fail; if its object does not exist yet, state what future result would fail it.
   Check that finished work can also pass it before imposing it.
   Name the check before running it: the changed-face unit test file and command for code, or the sections and correct reading for docs.
   A document change need not manufacture a runnable test.
   Never invent a grep count, probe or fixture merely to fill a verification blank.
   `verifiable` describes a reader's judgment and does not require machine execution.
10. Keep requirement and design docs in final-state form.
    Remove anything retrieval could mistake for a current rule when it is not.
    Examples include history, superseded statements, changelogs, dead pointers, point-in-time snapshots and negations about removed objects.
    Test each sentence in isolation: if a reader would act on it as current although it is not, remove it.
    Keep the change trail in git commits.
    Organize by business board rather than feature point, and never back-edit closed records.
11. Use named, current, one-directional citations instead of relative pointers such as "see earlier".
    Cite rather than copy.
    Only batch records cite state docs; requirement and design docs must not cite batch records or their unit-test files, including history lines.
    Do not make a criterion depend on a batch section or batch-owned test file.
    A change-trail line names what changed and its section or symbol, not the carrying batch.
    Fix the citation violations this change creates or re-points; a violation elsewhere waits for that document's own round.
12. Resolve inconsistent statements about one mechanism explicitly.
    Choose one authoritative location, reference it elsewhere and report the tension on discovery.

**D Evaluation domain**:
13. Judge the document as it stands at the current stage.
    Do not treat missing later-stage products as defects: post-review approval, implementation records and verification records are examples.
    Naming such a section in the review target does not make its emptiness a finding.
    You may still read those sections for available information; the exclusion concerns findings, not reading.
