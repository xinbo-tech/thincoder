aliases: 插入行, 加一行
Safer than `edit` for adding new content - no surrounding context to copy, so no exact-string matching to get wrong.

Parameters:
- `path` (required): file path.
- `content` (required): the text to insert; it becomes its own line, placed after the target line.
- `after_line`: line number to insert after (1-based). Preferred when you know the exact line number from `read`.
- `after_regex`: a JavaScript regex finding the line to insert after. It must match exactly one line; when it matches several the tool errors and shows the matching line numbers.
- `ledger`: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- `project`: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Notes:
- Either `after_line` or `after_regex` is required; if both are given, `after_line` wins.
- Use this instead of `edit` when you are adding a line - a checklist item, a doc heading, a line of prose, a function, an import, or a block - rather than fabricating surrounding context to anchor an exact-string match.
- Returns a diff of the change.
- **Read-before-insert guard**: `after_line` is judged against the last write to that file: a line above that write's write point is allowed, and a line at the write point itself is allowed only when that write was itself an insertion. Inside or below it the call is refused, naming the path and two ways on: re-read, or address the region without line numbers. The write point and the offset (`L<startLine>`, `±shift`) are named only when a write point was recorded and the drift can be measured; a file rewritten in full by a write since the last read, a file changed with no recorded write point to check against, and a file whose drift cannot be measured because a write in this session changed it after the recorded write point are each refused without those numbers, and the refusal says why they are unavailable.
- Take line numbers from the most recent `read` of that file; re-read after the file changed.