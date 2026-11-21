aliases: 删除, 删档
Use it when the agent created a temporary or junk file or empty directory that should be cleaned up, or when the user explicitly asks to delete something.

Refuses to delete git-tracked files as a safety measure — a tracked file needs `force: true` plus the user's separate confirmation.
`git rm` is not a way to delete one: it runs `git rm --cached`, so the file is only untracked and stays on disk.
Never remove a file through `bash`: that tool's own doc says NEVER use bash to write or modify files.

**Route to delete instead of bash:** `del file` / `rm file` → delete (single files); an empty directory → delete (empty directories only). A non-empty directory has no delete path - stop and report to the user instead of hand-rolling a recursive shell delete.

Parameters:
- `path` (required): file or empty-directory path, relative to cwd or absolute.
- `force`: allow deleting git-tracked files (default false).
- `ledger`: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- `project`: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Notes:
- Untracked or non-git files are deleted immediately.
- Tracked files require `force: true`, and the user must confirm separately.
- Directories: empty ones only - a non-empty directory is refused, and nothing recursive is ever removed. Delete nested empty trees bottom-up.
- Symbolic links are removed as links: the link itself is deleted, never followed, and its target is untouched.
- Returns `Deleted <path>`, or `Error: ...` on failure / on a tracked-file or non-empty-directory refusal.