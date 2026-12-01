aliases: 读文档, 读文件, 查看文件
**读源码默认不传 `offset` / `limit`，一次读入完整代码文件**（默认上限 2000 行，覆盖绝大多数源码文件；仅对超过单次窗口的超大文件或日志才用 `offset` / `limit` 顺次分页续读）。**不要把常态源码切成几十行碎片读**——读碎片会漏掉上下游调用链、状态初始化/复位和边界逻辑。

**改用 read，而不是 bash：** `cat` / `type` / `head` / `tail` / `sed -n` / `Get-Content` / `node -e "fs.readFileSync(...)"` / `python -c "open(...).read()"` → `read`。读代码文件是一次完整 `read` —— 绝不为它 shell 出去抓碎片。

**路由：**
- 查模块全景（所属需求/设计 + 上下游调用链 + 同级兄弟 + 测试）、接手陌生仓库或批量扫多份文档章节大纲？→ 唯一首选 `repo_graph(action="context"|"overview"|"outline")`。
- 不知道是哪个文件？→ 先 `repo_graph(action="overview")` 摸骨架；已知文件名模式才用 `glob`，已知字面词才用 `grep`。
- 知道符号但不知道位置？→ 先 `repo_graph(action="context", query="<符号>")`；它给不出时才退到 `code_search` / `grep` / `lsp definition`，定位后再 `read` 读入完整源码文件。
- 要核对或修改某个文件？→ 直接用 `read` 读入完整文件（仅超大文件再用 `offset` / `limit` 分页）；抄 `old_string` 只从这次 `read` 取，不从 grep 的显示文本取。
- 要读的是图？→ 改用 `read_image`。

参数：
- `path`（必填）：文件路径，相对于 cwd 或绝对路径（别名：`filePath`）。
- `offset`：从第几行开始读，1 起算。
- `limit`：最多返回几行（默认 2000）。对一个更长的文件开窗口时，返回文件头部、一条 `…(truncated: K lines in middle, use offset to continue)` 标记，以及文件真实的尾部行 —— 文件末尾永远不会被藏起来。
- `hashes`：每行附带一个内容哈希（`hashes: true`），供 `hashline_edit` 用。在你打算用 `hashline_edit` 之前的那次 read 上打开它。

注意：
- 永远优先用它而不是 `cat` 或基于 shell 的读法 —— 它限制输出，避免大段倾倒。
- 文件很大时用 `offset` 分页。
- 输出的第一行是文档的层标签，例如 `[design]`：它指明这个文件按项目的文档根声明属于哪一层，文件不在任何已声明根之下时读作 `[unlayered]`。**只有文档档（`.md`）有这一行**：读代码档时没有层标签，直接就是编号正文——不要把它的缺失读成「没读到元信息」。把它读成「这是哪一类文档」，绝不读成文件内容。
- 你打算改这个文件时，在同一次 read 里带上 `hashes: true`：按哈希的编辑对空白与编码差异免疫。