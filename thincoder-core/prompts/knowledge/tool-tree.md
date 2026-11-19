aliases: 目录树, 结构
Use it to see quickly which modules exist and where files live. Skips dotfiles, .git/node_modules/dist/build/obj and other build/vendor dirs, and binary files.

**Route to tree instead of bash:**
- `tree` / `find .` / `dir /s` → tree

Parameters:
- path: Root directory (default cwd)
- depth: Tree depth (default 3, max 6)
- includeProcessDocs: include docs from process layers (batch records, archived material) - excluded by default; pass `true` to get them back

Notes:
- Returns the tree as text: directories first (each ending with `/`), files after, both sorted, capped at 200 entries.
- Tree-drawing uses `├──`/`└──`/`│`.
- A file row carries its layer label after the name (`TOOLS.md [design]`); directory rows carry none and process-layer directories stay reachable. When file rows from process layers are excluded (or included on request), a final line reports how many; excluded rows spend none of the 200-entry cap.
- Use depth for a shallow overview; use `ls` for one directory, `glob` for a specific file pattern.