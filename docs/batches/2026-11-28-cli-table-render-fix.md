# 2026-11-28 · CLI TUI 表格渲染与 SGR 跨格防泄露修复

> 归属设计档：`docs/cli/design/TUI.md` §2「渲染」。

## 问题现象与根因

真实会话在 CLI 终端输出含行内代码与转义管道符的 Markdown 表格时，出现两处叠加的排版错乱：

1. **单元格内 `\|` 与行内代码 `|` 被误切列**：`thincoder-cli/src/tui/render.mjs` 的 `renderTable` 直接用 `.split("|")` 拆行，把如 `` `\| # \| Action \| Detail \|` `` 切碎成多列并留下尾随 `\`，整张表被撑出额外空列、正文列被挤窄。
2. **折行与截断导致 ANSI 下划线（`\x1b[4m`）跨格泄露**：`renderMarkdownInline` 将行内代码转为 `\x1b[4m...\x1b[24m`，但 `wrapText` 与 `sliceByWidth` 切行时未闭合当前打开的 SGR 属性，也未在续行重开，导致下划线穿过单元格填充空格、竖线 `│` 及右侧全部空列形成横贯整表的伪横线，同时续行丢失下划线；此外 `wrapText` / `wrapTextHead` 用 `[...head].length` 切片存在 UTF-16 代理对（emoji）错位，且 `width=1` 遇全角字符存在不推进死循环隐患；`renderTable` 列宽统计把 `|---|` 分隔行也计入；`renderMarkdownInline` 遇未闭合奇数反引号会把行尾整段包进下划线。

## 改动清单

- `thincoder-cli/src/tui/render.mjs`：
  - 新增 `parseTableRow`：识别奇数反斜杠转义 `\|`（还原为字面 `|`）及行内代码（反引号与 `\x1b[4m...\x1b[24m`）内管道符，不误拆列；`isTableRow` 改按未转义列分隔符计数。
  - `renderTable`：列宽只统计表头与数据行（跳过分隔行），自然窄列最小宽 1、收缩下限 3；表头与数据行统一走折行；`fmtCell` 与 `clip` 经 `closeOpenSgr` 窄范围闭合 SGR。
  - 新增 `closeOpenSgr` 及窄范围 SGR 状态追踪（`22/23/24/27/29/39/49`），`wrapText` 在每次折行尾关闭打开的样式、续行头重开，改用 UTF-16 `head.length` 切片，并加 `sliceOneChar` 防宽字符窄于列宽时死循环。
- `thincoder-cli/src/tui/markdown.mjs`：`renderMarkdownInline` 遇奇数反引号时保留末尾未闭合反引号原样输出。
- `thincoder-cli/src/tui/fold-block.mjs`：折叠 tail 与展开行截断经 `closeOpenSgr` 收口。
- `thincoder-cli/src/tui/render-conversation.mjs`：`wrapTextHead` 改用 `cut.length`。
- `docs/cli/design/TUI.md`：§2 补记表格切列与 SGR 跨行/跨格不变式。
- `test/unit/tui-table-render.test.mjs`：覆盖截图同构复现、转义/代码内管道符、SGR 零泄露与续行保持、分隔行不撑宽、代理对切片与窄宽终止性、未闭合反引号。

## 验证

- `node --test test/unit/tui-table-render.test.mjs`
- `doc_check(mode: "gate", docs: ["docs/cli/design/TUI.md", "docs/batches/2026-11-28-cli-table-render-fix.md"])`
