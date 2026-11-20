aliases: 补丁, 多档修改, 批量写盘
**Use it for whole-file and multi-file changes**: creating several new files at once (`--- /dev/null` header per file), whole-file replacement, and cross-file refactors — one unified-diff call covers the whole change.
All-or-nothing: every hunk is checked before anything is written, one permission ask and one turn instead of N separate calls.

Parameters:
- patch (required): unified diff text. One `--- a/path` / `+++ b/path` header pair per file, then `@@ -old,count +new,count @@` hunks. `--- /dev/null` creates a new file. The `+++ b/path` pair may be omitted for existing files — a lone `--- a/path` (or `--- b/path`) header followed directly by hunks applies to that path; new files still need `--- /dev/null` + `+++ b/path`.

Notes:
- A hunk header `@@` without coordinates is accepted: that hunk is located by its context and removed (-) lines and applies only on a unique match. A pure-addition hunk needs at least 2 context lines; a hunk that removes something is anchored by that sequence, so one context line suffices.
- Hunks are located by context and removed lines, not line numbers, and the context must match the file EXACTLY: read the files first and build the patch from actual content. A context matching several locations is rejected — add surrounding lines.
- For one file, `edit` is simpler; to rewrite a file whole, `write` is simpler. Deleting files is not supported — use `delete`.
- Returns the applied-file summary (`Applied patch to N file(s)`, per-file change lines, syntax-check notes for changed .mjs files).
- A failure in the write phase reports every file block in patch order (`modified` / `created` / `not committed`), the failed block as `<path> — failed: <reason>`, and a final line `apply_patch: <k>/<M> file(s) applied, <M−k> failed` plus the committed paths. Files already committed stay on disk and are never rolled back.