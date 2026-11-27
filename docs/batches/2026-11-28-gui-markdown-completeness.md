# 2026-11-28 · VSC 与桌面端 Markdown 解析显示（render-core）缺口补齐

> 归属设计档：`docs/render-core/design/RENDER-CORE.md` §2.1 / §2.3。

## 审查发现的缺口

VS Code、Desktop 与 Server WebUI 共用 `thincoder-render-core/md.mjs` 与流式切片扫描器 `thincoder-render-core/flow/live-scan.mjs`，审查发现 7 类解析与显示缺口：

1. **围栏代码块受限**：仅支持 3 反引号且语言名限制 `\w*`（`c++`、`c#`、`shell-session`、`objective-c` 全失败），不支持 4+ 反引号嵌套围栏（与 `formatFileBlock` 产出的 `max(3, maxRun+1)` 反引号脱节）、`~~~` 波浪线围栏及 Windows CRLF `\r\n`。
2. **表格解析与横滚缺口**：`renderTable` 未处理行内代码内的 `|`（如 `` `"normal" | "engineering"` `` 被误切列），行尾带空格会令表格正则整体失配，未支持 `:---:` / `---:` 列对齐；VSC 与桌面端缺少 `.table-wrap` 横滚容器。
3. **行内代码与转义顺序错位**：`ESCAPABLE` 先于代码段执行，导致行内代码里的 Windows 路径（`` `C:\foo\` `` 吃掉闭反引号）、正则（`` `/a\.b/` ``）和 `\\` 被破坏；不支持双反引号 `` ``a ` b`` ``。
4. **行内强调与链接缺陷**：缺 `__bold__` 与 `_italic_`；`*italic*` 误伤 `a * b * c` 与 `*.mjs 和 *.ts`；链接 URL 含 `_`/`*`/`~~` 时被后续强调趟注入标签破坏 `href`，含括号 URL（如 Wikipedia `Foo_(bar)`）被提前截断。
5. **引用块扁平化与分隔线不全**：`renderBlockquote` 把 `\n+` 压成单空格，破坏引用内多段落、列表与嵌套 `> >`；分隔线仅认 `---`，漏 `***`/`___`/带空格变体；标题漏支持前导 1–3 空格与尾 `#`。
6. **块级标签外多余 `<p>` / `<br>`**：Step 12 未剥离 `<pre>` 与 `.table-wrap` 外包裹的 `<p>`，也未清除标题/块级标签紧邻的冗余 `<br>`。
7. **流式切片扫描器 `live-scan.mjs` 同步**：同步支持 `~~~` / 4+ 反引号围栏、任意非换行语言名、双反引号代码段、`_`/`__` 下划线强调与 `***`/`___` 分隔线，保证增量渲染与全量 `md()` 对齐。

## 改动清单

- `thincoder-render-core/md.mjs`：全面补齐上述 1–6 项解析与 HTML 生成，保持全量 XSS 转义闸与 `safeUrl` 约束不变。
- `thincoder-render-core/flow/live-scan.mjs`：同步围栏、双反引号代码段、下划线强调与分隔线切点规则。
- `thincoder-desktop/renderer/core-markdown.css` & `thincoder-vscode/webview/chat.css`：补 `.table-wrap` 横向滚动容器、`td/th` 断词与嵌套 `blockquote blockquote` 间距。
- `docs/render-core/design/RENDER-CORE.md`：更新 §2.1 `md` / `mdInline` 契约说明。
- `test/unit/render-core-markdown.test.mjs`：覆盖全部修复项、XSS 负例、`liveCut` 增量扫描与 CSS 规则断言。

## 验证

- `node --test test/unit/render-core-markdown.test.mjs`
- `cd thincoder-vscode && npm test`（如适用） / `node --test thincoder-desktop/test/work-mode-renderer.test.mjs thincoder-desktop/test/dist-resource-face.test.mjs`
- `doc_check(mode: "gate", docs: ["docs/render-core/design/RENDER-CORE.md", "docs/batches/2026-11-28-gui-markdown-completeness.md"])`
