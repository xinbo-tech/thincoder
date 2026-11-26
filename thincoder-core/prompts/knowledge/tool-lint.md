aliases: 语法检查, 静态检查
参数：
- path：要检查的文件（默认：最近改动的文件）
- full：跑完整的语言感知级联，而不是只跑 node --check（默认 false）

不带 `full` 时只跑 `node --check`，它覆盖 JS/TS 家族；其他任何文件会得到一句提示，让你改传 `full`。

带 `full` 时按扩展名挑级联：

- TS：tsc --noEmit，只在存在 TypeScript 项目配置的地方跑。
- Python：ruff。Rust：cargo check，只在存在 Cargo 清单的地方跑。
- Go：go vet。JS/JSX：仍是 `node --check`。

每次写入或编辑之后用快的默认档。`full` 留给收口、发布，或当前文件默认档覆盖不了的语言。不要把「做完」当成跑 `full` 的理由。

返回 `Syntax OK: <path>` / `Syntax error in <path>: <message>`，或语言检查器自己的一行（`✓ <checker>: no issues` / `✗ <checker>: <failure text>`），或一行 `lint:`，说明该检查器没装、或该扩展名没有检查器。