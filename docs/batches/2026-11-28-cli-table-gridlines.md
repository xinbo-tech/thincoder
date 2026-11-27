# 2026-11-28 · CLI 表格补齐上下格线与行间分隔线

> 归属设计档：`docs/cli/design/TUI.md` §2「渲染」。

## 背景

`thincoder-cli/src/tui/render.mjs` 的 `renderTable` 此前只输出表头下方的一条 `├───┼───┤`，没有顶边线、底边线及数据行间分隔线；遇到多行折行表格时，各逻辑行之间边界不够清晰。

## 改动

- `thincoder-cli/src/tui/render.mjs`：`renderTable` 补齐顶线 `┌───┬───┐`、数据行间分隔线 `├───┼───┤` 与底线 `└───┴───┘`（统一走 `clip` 防窄屏超宽）。
- `docs/cli/design/TUI.md`：§2 补记上下格线与行间横线形态。
- `test/unit/tui-table-render.test.mjs`：断言顶线、行间分隔线、底线与列对齐。

## 验证

- `node --test test/unit/tui-table-render.test.mjs`
- `doc_check(mode: "gate", docs: ["docs/cli/design/TUI.md", "docs/batches/2026-11-28-cli-table-gridlines.md"])`
