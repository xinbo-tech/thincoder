aliases: 子代理, 派单, 派活
ONE tool, NINE actions — pick by what you need:

- `spawn` (default): run a sub-agent in its own isolated context — only the final report reaches your history. Spawn several in the SAME response; they run concurrently.
- `status`: non-blocking progress query; returns immediately and consumes nothing. With a spawn id: role, state (running | queued | done), model, elapsed, turn, position, touched files (first 5 plus a count). Without: the pool overview — see what a running child changed before cancelling it. Background advisor reviews share this surface; pass the review id.
- `observe`: what a running async child is doing right now. Pass the id; returns state, turn, the tools executing now, and the last `recent` (required, 1..20) one-line turn summaries, newest first. Read-only; running / queued / done all answer. queued returns a placeholder, done gives the activity summary, not the report.
- `send`: steer a running async child — id + message, consumed at its next turn boundary as an ordinary user instruction (non-interrupting guidance, not a deviation waiver). Returns {id, status:'delivered', queued}. Only running async children are targetable: sync / queued / settled / unknown error clearly, and a child that settles first carries an 'undelivered' note in its report.
- `escalate`: hand an implementation task to a STRONGER model from your consult models; it gets write access, does the work, then returns a post-op report (what changed, why, verification). Not available in engineering mode. At depth 0 pass `async: true` — ack {id, role:'escalate', status:'running'} returns immediately and the report arrives automatically.
- `cancel`: stop ONE background child — the spawn id is required (no blanket cancel; Ctrl+C stops everything). Running aborts ({id, status:'cancelled'}); queued is removed ({id, status:'cancelled', was:'queued'}) and later positions shift. Other children keep running. Last resort: a running child's in-flight work dies and partial changes stay unmerged and unaudited. Advisor reviews cancel the same way.
- `consume-design` (engineering mode, parent side): chain-terminal token consumption. Pass exactly ONE selector — designId (a single slot; optional for a single-design session), designIds (a non-empty list), expired:true, or olderThanDays:N. A consumed slot rejects further spawns for that designId, deviation fixes included: new work needs a fresh review and token. Idempotent (unknown or already consumed = a no-op notice); batch calls report per-slot lines plus a `consumed N` count line. Do not call while the chain is open — fix rounds reuse the same slot.
- `design-slots` (engineering mode, parent side): read-only inventory of this session's approved design tokens, oldest first, one line per slot (designId, live|expired, ageDays, expiresAt, batch, designToken), ending with a total/live/expired count line. Nothing is written. A malformed record shows designToken=—. Pass designId to filter to one slot (trimmed exact match; unknown ⇒ refused with the held id list; empty string ⇒ no filter). Copy designId + designToken verbatim onto the eng-coder spawn — the gate checks exact equality.
- `panel`: diagnose and fix the subagent panel (the collapsible blocks the user sees; headless / VS Code degrade to a 'no panel' pool view). `view`: the live blocks (key, role, status: running|done|awaitingDigest) exactly as the user sees them. `freeze`: pass a digested-stuck block key (e.g. 'eng-coder#9') to reclaim it into the conversation — passes only for awaitingDigest blocks with no live pool entry and no pending report.

Available roles (exposed per mode; `spawn` requires one — missing or misspelled is refused):
- explore — read-only search and analysis; its git access is read-only (log / show / diff / status / blame …) and no working-tree context is injected, so evidence comes from reads and the task book. Its report must list what it searched and what it did NOT find. Say quick / medium / thorough (default medium).
- plan — read-only planning; never edits; returns a step-by-step plan.
- coder — full implementation: the parent's read/write/execute toolset minus the interactive main-session tools (`question` · `ssh` — a child has no user to ask and no credential window or session to hand back), plus verify and advisor self-review. Its report carries a delivery table, one row per requirement (Done / Simplified / Not done — no deferred column). Normal mode: an optional `batchDoc` binds this spawn's §5 write channel (unbound ⇒ the main agent records §5); when given, the path must resolve to a readable file.
- eng-coder — engineering mode only (replaces coder): the same toolset plus the design-driven methodology overlay, and the delivery protocol runs fully inside the child. REQUIRES a valid designToken from a passed `advisor(type='design')` review — pass that exact value, or copy it from the `design-slots` row (the text after designToken=). Missing or mismatched is refused; expired is refused with expired named. Its reply echoes a designId: pass it (required between concurrent designs, optional for one) and echo it back in the delivery report. REQUIRES a batchDoc that resolves to a readable record with no spawn in flight.
- eng-designer — engineering mode only: the SOLE author of design documents and of the batch record's design section (requirement docs stay with the main agent). Writes no implementation code, edits no prompts, fires no reviews, needs NO designToken. Surveys on its own; may only spawn read-only explore children (sync, ≤6 per batch). REQUIRES a batchDoc (same gate).
- tester — both modes: the readings seat. It runs the verification commands the task book puts in `goal` and hands the readings back as they stand — no verdict, no fix, no document. Tool face: the read-only tools plus `execute` / `bash` (dependency installs, compiles and fixtures included), minus `verify`. Run only, never change is a role contract, not a sandbox — `bash` can write, so a tester that edits anything is a defect.

Task book, non-engineering roles (explore / plan / coder / tester): five required parameters — a missing, blank or non-string value is refused with it named. A free-text task is an optional supplement, never the whole brief.
- goal — the goal and why.
- knownFacts — the facts you already verified.
- acceptance — machine-verifiable criteria.
- reportFormat — the delivery-report format.
- scope — what to read, and what not to touch.

Engineering roles take their task book from the batch record; no other task text reaches either:
- batchDoc — the record path. An eng-coder's task book is that record's §2, written and owned by eng-designer; an eng-designer reads the whole record — §1's rulings bind it, §2 is its own pen.
- round — initial | fix.
- files / dependsOn — scheduling.
- An eng-coder spawn also carries designToken (the write credential) and, when several designs are open, designId; missing or mismatched is refused.

A record carries one concurrent spawn: a second spawn on a record in flight is refused, naming the occupant — wait for it to settle, or cancel it. Sequential hand-offs (design → implementation → fix round) pass, because the previous spawn settled first.

Pass one parameter per field — contents only, the runtime adds the labels:
subagent(role="eng-coder", round="initial", batchDoc="<batch record>", designToken="…", files=[…], async=true)
subagent(role="explore", goal="…", knownFacts="…", scope="…", acceptance="…", reportFormat="…", async=true)

Mode filtering: normal mode exposes explore / plan / coder / tester; engineering mode exposes explore / eng-designer / eng-coder / tester. A role the mode does not expose is refused (plan is normal-mode only, coder is replaced by eng-coder, tester is dispatchable in both).

Async spawn:
- Pass `async: true` — the spawn returns {id, status:"running"} immediately and the report arrives automatically; if your next step needs it, end the turn and let the digest deliver it. Omitting `async` is refused.
- At depth>0 spawns are always synchronous: pass `async: false` (an explicit `async: true` is refused).

Pool: async spawns pool per role domain — 4 concurrent eng-coders plus 4 concurrent other-role spawns by default (agent.poolLimits overrides both). A full domain queues with a position while the other keeps starting.

Scheduling: declare `files` (the paths this task will modify) and `dependsOn` (ids from prior async returns whose outcome this task needs) to let the scheduler order your spawns.
- Overlapping-file tasks serialize and dependents start in order: a conflicting or dependent spawn queues (position / reason) and auto-starts when the conflict clears or the dependency settles.
- A cancelled or failed dependency leaves it queued marked "dependency cancelled" until you decide. Unknown ids error; a consumed id counts as satisfied.
- Omit both for a plain immediate spawn.

The child starts with zero context, so brief it like a colleague who just walked in.
- Put exact paths and commands in — do not make it search for what you already know.
- Do not delegate understanding: resolve the paths and symbols the task hinges on first.
- Once it runs, leave that scope to it — do not redo its searches in parallel or finish manually midway.