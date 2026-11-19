aliases: 目录, 列目录
Directories listed first. Use to see what a directory contains (glob only matches files).

**Route to ls instead of bash:** `dir /b` / `ls` / `dir` → ls. Listing a directory is a read — never shell out for it.

Parameters:
- path: Directory path (default cwd)
- filter: Only list entries matching this glob (e.g. '*.mjs', '*test*') — a wildcard filter, not a full listing
- includeProcessDocs: include docs from process layers (batch records, archived material) — excluded by default; pass `true` to get them back

Notes:
- Shows first 500 entries
- Directories are suffixed with `/` and listed before files
- A file row carries its layer label after the name (`TOOLS.md [design]`); directory rows carry none. When file rows from process layers are excluded (or included on request), a final line reports how many. Excluded rows spend none of the 500-entry cap.
- Use this for a quick overview; use glob when you have a specific file pattern in mind