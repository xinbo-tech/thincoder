# 2026-11-28 · CLI TUI Markdown 与公式渲染缺口补齐

> 归属设计档：`docs/cli/design/TUI.md` §2「渲染」。

## 审查发现的缺口

对照 `thincoder-render-core/md.mjs` 与实际终端输出，CLI 的 `markdown.mjs` / `math.mjs` / `fold-block.mjs` 存在 5 类缺口：

1. **围栏代码块完全裸露且被二次破坏**：```` ```lang ... ``` ```` 内的 `#` 注释被 `renderMarkdownHeading` 当标题剥 `#`、`**`/`__`/`~~`/`` ` `` 被 `renderMarkdownInline` 误解析、代码内单反引号会翻转 `math.mjs` 的奇偶分段、块内含管道符会被 `formatTables` 误当表格。
2. **行内语法缺失与误伤**：缺 `*斜体*`、`***粗斜体***`、`[label](url)` 链接、`![alt](url)` 图片、双反引号 `` ``a ` b`` `` 与反斜杠转义；`__bold__` 会误伤 `foo__bar__baz`；标题内代码被 `replace(/\*\*|__|~~/g, "")` 破坏。
3. **块级元素缺失**：缺引用块（`>` / 嵌套 `> >`）、水平分隔线（`---`/`***`/`___`）、无序列表（`-`/`*`/`+`）与任务列表（`- [ ]` / `- [x]`）、标题层级视觉区分（H1/H2/H3–H6）。
4. **段落尾历史空格填充**：`renderMathAndMarkdown` 仍经 `renderMarkdownPreservingWidth` 向行尾追加 `" ".repeat(diff)`，长段落折行时产生幽灵空行。
5. **公式误匹配**：`math.mjs` 行内 `$...$` 未校验首尾空白与闭合后数字，把 `$10 ... $20`、`$HOME 和 $PATH` 误当公式吃掉 `$` 并改写下划线。

## 改动清单

- `thincoder-cli/src/tui/markdown.mjs`：新增 `splitFencedBlocks` 与 `renderMarkdown`（支持围栏代码块隔离与灰框渲染、分层标题、水平分隔线、引用块、无序/任务列表），升级 `renderMarkdownInline`（单遍反引号串+转义保护、Windows 路径反斜杠兼容、链接/图片、粗斜体/斜体、词边界 `__bold__`）。
- `thincoder-cli/src/tui/math.mjs`：行内 `$...$` 增加开后非空白、闭前非空白且闭后非数字防误伤守卫。
- `thincoder-cli/src/tui/fold-block.mjs`、`render-conversation.mjs`、`render-segments.mjs`：`renderMathAndMarkdown(text, width)` 切至 `renderMarkdown` + `transformText`（公式仅跑在非代码块段，去掉行尾冗余空格填充）并传入可用列宽。
- `docs/cli/design/TUI.md`：§2 补齐围栏代码块、块级/行内 Markdown 与公式防误伤约束。
- `test/unit/tui-markdown.test.mjs`：覆盖全部新增能力与边界回归用例。

## 验证

- `node --test test/unit/tui-markdown.test.mjs test/unit/tui-table-render.test.mjs`
- `doc_check(mode: "gate", docs: ["docs/cli/design/TUI.md", "docs/batches/2026-11-28-cli-markdown-completeness.md"])`
