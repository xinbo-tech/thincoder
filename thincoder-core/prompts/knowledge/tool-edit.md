aliases: 编辑, 改档, 修改文件
Two targeting forms, mutually exclusive:

① line-based: `line: N` replaces that line, `startLine: N, endLine: M` the inclusive 1-based range. No old_string needed when you know the number. Give new_string to replace, or omit it (an empty string deletes too) to delete.
② content-based: old_string is the region's current content (must match exactly once); new_string is the result of that region.

old_string matching is tolerant: exact, then a unique whitespace-only variant, then a fuzzy match on a unique window. Indentation width and quote style are normalized on both sides, so a straight-quoted copy matches a curly-quoted original.

Shared lines are kept; new_string-only lines take their position relative to them (LCS order); old_string-only lines are deleted. A replacement never leaves old lines behind.

A unique single-line old_string with a single-line new_string replaces that line in place (line count unchanged). To add a line without removing anything, use insert_after.

replace_all applies to content-based edits only: literal replacement of every occurrence, and the diff rules do not apply.

**Routing — pick the right edit tool:**
- Targeted change to one existing file → this tool, not write (safer, keeps the change targeted)
- Delete a line/range by number → omit new_string
- Line numbers fresh → `line` / `startLine` + `endLine`, no content copy needed
- Line numbers may have drifted, or whitespace-encoding noise → `hashline_edit` (content-hash addressing, position-independent)
- Add a line after a known line → insert_after
- Same change across several files → apply_patch
- Rewrite an entire file → write
- Rename a symbol project-wide → `lsp` or `grep` first to map every caller

**Batch changes into ONE call via the `edits` array.** Each entry gets its own receipt block in call order; a failing entry is named and the rest still apply.
A file whose final content the write gate rejects writes nothing and all its entries fail; a file already written is never rolled back.
One permission ask and one turn instead of N. Per-entry shape and targeting are in the schema.

Write-gate parameters:
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Line-number entries in one array must not overlap: an overlapping pair fails on both sides, each naming the other's range, and the rest of the batch still applies. Each anchors on the numbers you last read, and the receipt stays in call order.

Notes:
- A `line` / `startLine` + `endLine` target is judged against the last write to that file. A drifted target is refused, naming the path and two ways on: re-read, or address the region without line numbers. The write point and the offset (`L<startLine>`, `±shift`) are named only when a write point was recorded and the drift can be measured; a file rewritten in full by a write since the last read, a file changed with no recorded write point to check against, and a file whose drift cannot be measured because a write in this session changed it after the recorded write point are each refused without those numbers, and the refusal says why they are unavailable.
- old_string matching zero times (even fuzzy) is an error; matching twice without replace_all is an error — add surrounding context to make it unique.
- Never fabricate old_string: copy it verbatim from a read.
- Use the most recent read as the source of old_string, line numbers and hashes — re-read after the file changed.
- Returns `Edited <path>: replaced N occurrence(s)` (delete mode: `Deleted line N of <path>` / `Deleted lines N-M of <path>`) plus git diff, syntax-check note and a context block (L..-L..).
- Batch form returns one block per entry — `edits[i] — failed: <reason>`, the reason verbatim and possibly over several lines — then `edit batch: 2/3 entries applied, 1 failed — 2 file(s) written: a.md, b.md`.