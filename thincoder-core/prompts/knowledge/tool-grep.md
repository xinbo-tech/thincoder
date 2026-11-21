aliases: 搜索内容, 正则, 查找文本
**Route to grep instead of bash:** `findstr /c:"pat" file` / `grep -rn pat .` → grep. Searching file contents is a read - never shell out for it.

Parameters:
- `pattern` (required): a JavaScript regular expression, or a literal string when `literal: true`.
- `path`: directory or file to search (default cwd).
- `glob`: only search files matching this glob - supports `**`, `*`, `?`, `[..]`, `{a,b}` braces and space-separated exclusion (`"**/*.js !test/**"` = .js files outside test/); e.g. `'*.mjs'`.
- `ignoreCase`: case-insensitive match (default false).
- `literal`: literal string match, no regex interpretation (default false; use it for strings carrying `.` or `\`).
- `before`: lines of context to show before each match (like `grep -B`). Default 0.
- `after`: lines of context to show after each match (like `grep -A`). Default 0.
- `includeProcessDocs`: include docs from process layers (batch records, archived material) - excluded by default; pass `true` to get them back.

Notes:
- Skips noise directories before matching — `node_modules`, `.git`, `dist`, `build`, `.turbo`, `coverage` are examples, not the list. The whole set is `SKIP_DIRS` in `thincoder-core/skip-dirs.mjs`, one list behind the index, the tree walk and both search tools.
- Results are capped at 200 matches.
- Every document row carries its layer label at line start, e.g. `[design] path:line: text`; a row from a process layer keeps the `[process doc: not a design basis]` prefix and then its layer.
- When the output would contain rows from process layers, a final line reports how many were excluded, or how many were included on request. Excluded rows spend none of the 200-match cap.
- Unreadable files are skipped silently, and so is anything over 10 MB. A binary file is not detected as one: it is read as UTF-8 and searched, so a match inside it can come back garbled.
- Use this to find usages, definitions and patterns; use `glob` to find files by name.
- With `before` / `after`: a matching line uses the `:` separator and a context line uses `-` (as in ripgrep), and overlapping context ranges in one file are merged and de-duplicated - you see each context line once.