List directory contents with type, size, and modification time, with each entry's own imports, callers, tests or subdirectory signals noted on its row. Cross-entry relations close the output in a trailing Relations block.

Directory rows always carry a size summary (`1640 code, 75 test (2 at this level)`) in both listing forms — with and without `byDirectory` — plus cross-directory inbound edges (`←`), internal edges (`⟳`) and top hubs with their inbound count. A directory with no indexed file says `no indexed files` and how many process docs were excluded there.

`recursive` descends into subdirectories; `byDirectory` drops the file rows and puts the recursive counts on each directory row. Graph folding never hides directory entries.

Use `repo_graph(context)` for the full ownership and impact pack of one known module; use `repo_graph(overview)` for a repository-wide architecture survey.

{{knowledge:tool-ls}}
