aliases: 按行哈希, 精确改行
More reliable than `edit` when whitespace or encoding varies, because the addresses are SHA256 hashes of the line text after UTF-8 decoding and CRLF-to-LF normalization — the same rule `read` uses with `hashes=true` — not of the raw bytes on disk.

Parameters:
- `path` (required): file path.
- `old_hashes` (required): array of the line hashes to replace (12-char hex). Read the file with `hashes=true` first to get them; a single line takes `[hash]`, a contiguous block takes `[hash1, hash2, ...]` in order.
- `new_content` (required): the replacement text (multi-line ok, `\n` separated).
- `ledger`: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- `project`: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Notes:
- Hashes are position-independent: they identify lines by content, not by line number, so a line-number drift after an edit does not touch them.
- When the hash sequence is not found, the error carries the current hashes of the file's first 50 lines (all of them when the file is shorter), each with its line number and the first 80 characters of that line.
- Prefer this over `edit` when (1) the file may have mixed whitespace or encoding, or (2) you want to edit a block of lines in one call.
- The replacement replaces exactly the lines the hashes identify - whatever is not in `new_content` is deleted. For a new line after a known line use `insert_after`; for a single simple string swap use `edit`.
- Re-read the file after it changed: hashes taken before a write are stale.