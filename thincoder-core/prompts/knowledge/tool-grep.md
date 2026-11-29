aliases: 搜索内容, 正则, 查找文本
**改用 grep，而不是 bash：** `findstr /c:"pat" file` / `grep -rn pat .` / PowerShell `Select-String`（`sls`）→ `grep`。搜文件内容是一次读 —— 绝不为它 shell 出去。

参数：
- `pattern`（必填）：一个 JavaScript 正则；`literal: true` 时按字面字符串。
- `path`：要搜索的目录或文件（默认 cwd）。
- `paths`：一次搜索多个指定文件或目录的路径数组（非空时覆盖 `path`）。
- `glob`：只搜索匹配这个 glob 的文件 —— 支持 `**`、`*`、`?`、`[..]`、`{a,b}` 花括号与空格分隔的排除（`"**/*.js !test/**"` = test/ 之外的 .js 文件）；例如 `'*.mjs'`。
- `ignoreCase`：不区分大小写（默认 false）。
- `literal`：按字面字符串匹配，不做正则解释（默认 false；字符串里带 `.` 或 `\` 时用它）。
- `before`：每条命中之前显示几行上下文（类似 `grep -B`）。默认 0。
- `after`：每条命中之后显示几行上下文（类似 `grep -A`）。默认 0。
- `limit`：最多返回几条命中行（默认 200，封顶 200）。
- `includeProcessDocs`：包含过程层的文档（批次档、归档材料）—— 默认排除；传 `true` 把它们取回来。

注意：
- 匹配之前跳过噪声目录 —— `node_modules`、`.git`、`dist`、`build`、`.turbo`、`coverage` 是例子，不是全部清单。整套清单是 `thincoder-core/skip-dirs.mjs` 里的 `SKIP_DIRS`，索引、树遍历与两个搜索工具共用这一张表。
- 结果上限 200 条匹配。
- 每条文档行在行首携带它的层标签，例如 `[design] path:line: text`；来自过程层的行保留 `[process doc: not a design basis]` 前缀，然后是它的层。
- 输出里将要出现过程层的行时，最后一行报告被排除了多少条，或按请求包含了多少条。被排除的行不占用 200 条上限。
- 读不了的文件被静默跳过，超过 10 MB 的也一样。二进制文件不会被识别成二进制：它按 UTF-8 读入并搜索，所以它内部的命中可能以乱码回来。
- 用它找用法、定义与模式；按文件名找文件用 `glob`。
- grep 只定位路径和行号。要改的原文从 `read` 抄。显示文本会把特殊字符变成 `??`，拿去当 `old_string` 必然对不上。
- 配 `before` / `after` 时：命中行用 `:` 分隔符，上下文行用 `-`（与 ripgrep 一致），同一文件里重叠的上下文区间会被合并去重 —— 每条上下文行你只看到一次。