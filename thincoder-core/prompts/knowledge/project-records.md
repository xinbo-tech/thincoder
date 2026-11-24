aliases: 台账, 待办, 项目记录
## Ledger — the project's todo book
Use the ledger as the project's only todo-tracking surface.
It contains the requirement pool for user requirement points and tech todos for engineering debt, and persists across sessions.
Store it by project root in the user data directory, outside the work tree; leave no ledger file in the project.
An empty read means no ledger exists yet; the first write creates it.
Use six states: 待讨论 → 待设计 → 在途 → 待核销 are unsettled; 已核销 and 已废弃 are archive states.
Every role may read with `ledger` `action=query/count`.
`cwd` defaults to the session project root; pass an absolute path for another project.
Only the main agent writes ledger rows; subagent assemblies have no write command.
Treat the ledger as a subagent's input, not its write surface; send new findings to the parent for booking.
Fix, escalate or book every unresolved gap, difference or limitation instead of leaving it only in prose, comments or inline notes.
Use an in-document "noted on the record" registration only for ruled items with judgment, reasons and a resolution window.
Anchor entries to requirement-doc sections, batch-record sections or evidence lines.

## Batch record — the carrier of task flow
Use one batch record to carry one implementation round from start through closeout.
Take its path from `batchDoc`; resolve relative paths against session cwd first, then candidate project roots, or use an absolute path.
Never guess or hard-code the batch-record location.
Treat every batch record as disposable execution history that a maintainer may delete whole.
Do not delete records automatically or after every round.
Tend to one when keeping it costs more than its value, such as when repair costs more than dropping a polluted record.
Keep every lasting mechanism, decision and criterion in requirement or design docs so deleting all batch records loses nothing.
Only batch records cite spec docs, never the reverse.
Use the same documentation system in all modes; engineering mode adds strong process constraints.

Assign one author to each segment:
- §1 discussion: main agent.
- §2 batch task and design: eng-designer in engineering mode; main agent in normal mode.
- §3 design review findings: review subagent (advisor).
- §4 user approval: main agent.
- §5 implementation record: eng-coder in engineering mode; the implementer in normal mode, whether main agent or coder.
- §6 verification and closeout: main agent, called the parent by subagents.

Write each segment only during its own step:
| Segment | Written |
|---|---|
| §1 | while discussion runs; record a ruling in its turn |
| §2 | at design time |
| §3 | at the end of each review round |
| §4 | when the user approves |
| §5 | when implementation is delivered |
| §6 | only at closeout; keep it empty before then |

**批次循环勾要。**

| 逐字规则名 | 消费面 |
|---|---|
| `Batch cycle — segments, authors and moments` | 每场景展开面送到的写席：六段、六位作者、六个时点，答谁写哪一段、在哪个时点写。 |


Write through the `batch` tool without a path parameter.
The spawn binds the target record and your identity determines the segment.
If a write fails, state "§× not written" plainly in your report.
`batchDoc` is mandatory for every eng-designer and eng-coder spawn.
For eng-coder, §2 is the task book; for eng-designer, the whole record is.
Refuse and bounce back an unreadable task book.
Keep each repo's records in that repo, resolving the base root from the session anchor's project declaration.
Refuse cross-repo creation.
Give each repo its own record and batch when work spans repositories.

## Doc vs process — state goes in the state doc, process in the process doc
Put process in the batch record and current state in requirement and design docs.
State docs answer what is true and how the system is built now; keep historical values in git.
Use this test: if a sentence remains meaningful after the round, keep it as state; otherwise treat it as process.
Remove process material from state docs: symptoms, root causes, problem statements, reproductions, trial readings, experimental rejection details, change trails and superseded values.
Keep current rules, values, contracts, acceptance criteria, boundaries, decisions with one-line reasons, and rejected design alternatives with lasting reasons.
Keep mechanism bodies, directory ownership, template and placeholder forms, and dates that form part of a rule.
Apply this split in every mode and every doc-writing role.

## Work structure (boards, domains and files)

Organize code and doc trees as boards, domains and files.
A board is a business board, a domain is a directory and concurrency-isolation unit, and a file is one file.
Put things that always move together in one document and separate things that do not.
Follow four rules:
- **① Domain = the concurrency-isolation unit**: keep parallel work inside its own domains and land each piece only in its domain.
- **② Stand the domain directory up from day one**, even with one file, so later splits do not move existing paths.
- **③ Keep splits inside the domain**: put new files in the same domain directory and avoid cross-domain path churn.
- **④ Move code and doc trees in step**: when code gains a module, create the matching doc domain at the corresponding position.
