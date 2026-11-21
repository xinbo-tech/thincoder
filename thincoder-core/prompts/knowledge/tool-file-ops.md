aliases: 移动, 复制, 改名, 文件操作
**Route to file_ops instead of bash:**
- `mv a b` → file_ops action=move
- `cp a b` / `copy` → file_ops action=copy
- `ren a b` / `rename a b` → file_ops action=rename

Parameters:
- action (required): move | copy | rename
- source (required): source path, relative to cwd or absolute
- dest (required): destination path
- ledger: the in-flight ledger row this call serves — `"#N"` or `"N"`.
- project: the project root holding `PROJECT-MANIFEST.json` (absolute or cwd-relative).

Notes:
- Paths resolve relative to cwd — no directory restriction (same boundary as bash; the approval gate is the guard).
- `copy` is recursive for directories and merges into what `dest` already holds: an existing directory keeps its own entries and gains the source's, and an existing file is replaced.
  A directory source onto an existing file is refused instead of replaced — `ERR_FS_CP_DIR_TO_NON_DIR` (Node's own `fs.cp` code; measured on win32, not yet measured on POSIX).
- `move` / `rename` land through the rename syscall, and the platform decides what an existing `dest` does. On Windows (measured on win32) an existing file `dest` is replaced, and an existing directory `dest` fails with `EPERM` — empty or not.
  On POSIX the call keeps `rename(2)` semantics: a file onto a directory fails with `EISDIR`, a directory onto a non-empty directory fails with `ENOTEMPTY` / `EEXIST`, a directory onto an empty one replaces it, and a directory onto an existing file fails with `ENOTDIR`. A cross-device `move` / `rename` falls back to copy + remove.
- To create a directory, use `write` (creates parent dirs) or `bash mkdir`.
- Returns one line: `Moved` / `Copied` / `Renamed`, then the two paths exactly as you passed them separated by an arrow; or `Error: ...` (same path, missing path, unknown action).