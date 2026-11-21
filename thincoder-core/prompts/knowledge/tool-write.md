aliases: 写文件, 新建文件
Parameters:
- path (required): File path (relative to cwd or absolute)
- content (required): Full content to write
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Notes:
- write replaces the WHOLE file: read it first and confirm you intend to rewrite it entirely. For a targeted change use edit / insert_after instead.
- The content lands in one write with no temp file and no rename, so the two-phase stage-then-commit form is `apply_patch`'s, not this tool's.
  The route is the host editor's own write when an editor is wired in, and an in-place `writeFile` otherwise; neither has a crash-safe swap behind it.
- Returns `Wrote N chars to <path>` + git diff + syntax-check note.