aliases: 读文档, 读文件, 查看文件
大文件用 `offset` / `limit` 分页翻。

**改用 read，而不是 bash：** `cat file` / `type file` / `node -e "fs.readFileSync(...)"` → read。读一个文件是一次读 —— 绝不为它 shell 出去。

**路由：**
- 不知道是哪个文件？→ 先用 `repo_outline` / `code_search` / `glob`。
- 知道符号但不知道位置？→ `code_search` 或 `lsp definition`。
- 知道文件但不知道行号？→ 用 `grep` 找行号，再用 `offset` / `limit` 读那一段。抄 `old_string` 只从这次 `read` 取，不从 grep 的显示文本取。
- 要读的是图？→ 改用 `read_image`。

参数：
- `path`（必填）：文件路径，相对于 cwd 或绝对路径（别名：`filePath`）。
- `offset`：从第几行开始读，1 起算。
- `limit`：最多返回几行（默认 2000）。对一个更长的文件开窗口时，返回文件头部、一条 `…(truncated: K lines in middle, use offset to continue)` 标记，以及文件真实的尾部行 —— 文件末尾永远不会被藏起来。
- `hashes`：每行附带一个内容哈希（`hashes: true`），供 `hashline_edit` 用。在你打算用 `hashline_edit` 之前的那次 read 上打开它。

注意：
- 永远优先用它而不是 `cat` 或基于 shell 的读法 —— 它限制输出，避免大段倾倒。
- 文件很大时用 `offset` 分页。
- 输出的第一行是文档的层标签，例如 `[design]`：它指明这个文件按项目的文档根声明属于哪一层，文件不在任何已声明根之下时读作 `[unlayered]`。把它读成「这是哪一类文档」，绝不读成文件内容。
- 你打算改这个文件时，在同一次 read 里带上 `hashes: true`：按哈希的编辑对空白与编码差异免疫。