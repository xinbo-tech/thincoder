List directory contents with type, size, and modification time, with each entry's own imports, callers, direct-import tests or subdirectory signals noted on its row. Cross-entry relations close the normal listing in a trailing Relations block; `byDirectory` omits that file-level relation block because directory rows already carry the directory summary.

Directory rows always carry a size summary (`1640 code, 75 test (2 at this level)`) in both listing forms — with and without `byDirectory` — plus cross-directory inbound edges (`←`), internal edges (`⟳`) and top hubs with their inbound count. A directory with no indexed file says `no indexed files` and how many process docs were excluded there.

`recursive` descends into subdirectories; `byDirectory` drops the file rows, puts the recursive counts on each directory row, and omits the file-level Relations block. Graph folding never hides directory entries.

For a known file or symbol's ownership and impact, use `repo_graph(context)`; use `glob` for filename-pattern discovery.

{{knowledge:tool-ls}}
