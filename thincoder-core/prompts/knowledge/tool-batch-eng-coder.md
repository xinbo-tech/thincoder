aliases: 批次档, 实施记录, 工程实施
Three write steps: `append` (add text to the END of §5), `edit` (replace one anchored range inside it), `status` (§5's status line).

The record is the one bound to this spawn and its path arrives with the spawn, so there is no path parameter — one record serves one concurrent spawn, and yours is the in-flight one you were given.

`read` is on this face too and writes nothing: with no `segment` it returns the record's section index, and with `segment` + `offset` one window of that section (1-based, at most 200 lines; the receipt names the next `offset`).
It reads the whole record, not only §5 — §1 carries the rulings and §2 the task book.

- `append` — `text` goes to the end of §5. Limit 20000 characters per call; longer is refused, so split it.
  A line that STARTS with the status-line form (`**状态行**：…`) is refused: no channel adds such a line here,
  and this channel may only make such lines fewer, never more.
  Quote it with a leading `> `, or write prose.
  The delivery summary, the decision-disclosure table, the audit and review rounds and the terminal state land here — write it as the round actually ran.
- `edit` — `oldText` must match exactly once, byte for byte, inside §5; `newText` replaces it (empty `newText` deletes it). Refused with nothing written: a blank `oldText`, zero hits, two or more hits (the matching lines are named), an anchor crossing the section boundary, an anchor touching the protected status line, and a replacement that would introduce a status line or leave more of them than before.
- `status` — `value` carries exactly ONE legal keyword of §5's word list — `进行中` (in flight) or `实施完成` (that section's done word) — plus decoration (surrounding symbols, a trailing ISO date, whitespace); prose goes to `note` and lands as a parenthetical.

`segment` names the section you write — `"§5"` is this face's pen. Everything else belongs to another author: §1 discussion, §2 design, §3 design review findings, §4 user approval and §6 verification are written by their own seats, and writing them is refused.

The record is a process document, droppable whole once the round closes, so nothing normative may live only in it — a rule that must outlive the round belongs in the design document.

**批次循环勾要。**

| 逐字规则名 | 消费面 |
|---|---|
| `Batch cycle — landing check and §5` | eng-coder：append / edit / status 三步，交付落 §5，写没落盘报「§5 not written」。 |
