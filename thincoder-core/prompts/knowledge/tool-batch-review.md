aliases: 批次档, 评审轮次, 评审结论
Three write steps: `append` (add a round to the END of §3), `edit` (replace one anchored range inside it), `status` (§3's status line).

The record is the one bound to this review instance and its path arrives with the instance key, so there is no path parameter.

`read` is on this face too and writes nothing: with no `segment` it returns the record's section index, and with `segment` + `offset` one window of that section (1-based, at most 200 lines; the receipt names the next `offset`).
It reads the whole record, not only §3 — §1 carries the rulings and §2 the task book this review judges.

- `append` — a design-review round belongs here: one row per finding (`#` / severity / status / evidence), the evidence cell holding a pointer — a section number, a symbol name, or the exact words of the line — plus the VERDICT line and the counts.
  The report's own paragraphs stay out. The round heading (`### 轮次 N（评审子代理）`) is tool-generated; do not write your own, it would be dropped. Limit 20000 characters per call.
  A line that STARTS with the status-line form (`**状态行**：…`) is refused: no channel adds such a line here,
  and this channel may only make such lines fewer, never more.
- `edit` — `oldText` must match exactly once, byte for byte, inside §3; `newText` replaces it (empty `newText` deletes it). Refused with nothing written: a blank `oldText`, zero hits, two or more hits, an anchor crossing the section boundary, an anchor touching the protected status line, and a replacement that would introduce a status line or leave more of them than before.
- `status` — `value` carries exactly ONE legal keyword of §3's word list — `进行中` (in flight) or `评审通过` (that section's done word) — plus decoration (surrounding symbols, a trailing ISO date, whitespace); prose goes to `note` and lands as a parenthetical.

`segment` names the section you write — `"§3"` is this face's pen. Everything else belongs to another author: §1 discussion, §2 design, §4 user approval, §5 implementation record and §6 verification are written by their own seats, and writing them is refused.

A finding enters the record only with a pointer that resolves — an evidence cell pointing at nothing is a reading, not proof the thing exists.

**批次循环勾要。**

| 逐字规则名 | 消费面 |
|---|---|
| `Batch cycle — review convergence and the §3 landing` | 评审实例：一轮一条结论表、VERDICT 行、计数，报告正文不进块。 |
