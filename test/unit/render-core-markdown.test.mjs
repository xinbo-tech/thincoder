/**
 * Unit tests for shared GUI Markdown renderer (`thincoder-render-core/md.mjs`),
 * incremental stream scanner (`thincoder-render-core/flow/live-scan.mjs`),
 * and VSC/Desktop `.table-wrap` CSS alignment.
 */
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { md, mdInline } from "../../thincoder-render-core/md.mjs"
import { liveCut } from "../../thincoder-render-core/flow/live-scan.mjs"

const ROOT = resolve(import.meta.dirname, "../..")

test("md handles CRLF, non-word fence languages (c++, shell-session), 4-backtick nested fences, and ~~~ fences", () => {
  const cpp = md("```c++\r\nint x = 1;\r\n```")
  assert.match(cpp, /^<pre class="code-block"><span class="code-lang">c\+\+<\/span><code>/)
  assert.ok(!cpp.startsWith("<p>"), "fenced code block must not be wrapped in invalid <p><pre>...</pre></p>")

  const nested = md("````markdown\n```js\nconst a = 1\n```\n````")
  assert.match(nested, /<span class="code-lang">markdown<\/span>/)
  const nestedPlain = nested.replace(/<[^>]+>/g, "")
  assert.match(nestedPlain, /```js\nconst a = 1\n```/)

  const tilde = md("~~~shell-session\n$ echo hi\n~~~")
  assert.match(tilde, /<span class="code-lang">shell-session<\/span>/)
  assert.match(tilde, /echo hi/)

  // Unclosed streaming fence stays literal (no half-open <pre>)
  const unclosed = md("```python\nprint(1)")
  assert.ok(!unclosed.includes("<pre"))
  assert.match(unclosed, /```python/)
})

test("md tables preserve escaped pipes, inline-code pipes, trailing spaces, alignment, and .table-wrap", () => {
  const input = [
    "| 字段 | 类型 | 数值 |   ",
    "|:---|:---:|---:|  ",
    "| `mode` | `\"normal\" | \"engineering\"` | 42 | ",
    "| `pipe` | `\\| # \\| Action \\|` | 100 |",
  ].join("\n")

  const html = md(input)
  assert.match(html, /^<div class="table-wrap"><table>/)
  assert.match(html, /<\/table><\/div>$/)
  assert.match(html, /<th style="text-align:center">类型<\/th>/)
  assert.match(html, /<th style="text-align:right">数值<\/th>/)
  assert.match(html, /<td style="text-align:center"><code>&quot;normal&quot; \| &quot;engineering&quot;<\/code><\/td>/)
  assert.match(html, /<td style="text-align:center"><code>\| # \| Action \|<\/code><\/td>/)
  assert.match(html, /<td style="text-align:right">42<\/td>/)
  // Exactly 3 columns per row
  assert.equal((html.match(/<th\b/g) ?? []).length, 3)
  assert.equal((html.match(/<td\b/g) ?? []).length, 6)
})

test("mdInline protects Windows paths, regex backslashes, double-backtick code, URLs with parens/emphasis, and safe emphasis", () => {
  // Backslashes inside inline code must stay literal (Windows paths & regex)
  assert.equal(mdInline("`C:\\Users\\liwei\\`"), "<code>C:\\Users\\liwei\\</code>")
  assert.equal(mdInline("`/foo\\.bar/`"), "<code>/foo\\.bar/</code>")
  assert.equal(mdInline("``a ` b``"), "<code>a ` b</code>")
  assert.equal(mdInline("\\*literal\\* and \\`tick\\`"), "*literal* and `tick`")

  // Emphasis: **bold**, __bold__, *italic*, _italic_, ***both*** without breaking math/globs/snake_case
  assert.equal(mdInline("***both***"), "<strong><em>both</em></strong>")
  assert.equal(mdInline("__bold__ and _em_"), "<strong>bold</strong> and <em>em</em>")
  assert.equal(mdInline("foo_bar_baz and foo__bar__baz"), "foo_bar_baz and foo__bar__baz")
  assert.equal(mdInline("a * b * c and *.mjs 和 *.ts"), "a * b * c and *.mjs 和 *.ts")

  // Links with balanced parens and underscores/tildes in URL must NOT be corrupted by emphasis passes
  assert.equal(
    mdInline("[C](https://en.wikipedia.org/wiki/C_(programming_language))"),
    '<a href="https://en.wikipedia.org/wiki/C_(programming_language)">C</a>',
  )
  assert.equal(
    mdInline("[**bold** `code`](https://example.com/~user/a__b__c)"),
    '<a href="https://example.com/~user/a__b__c"><strong>bold</strong> <code>code</code></a>',
  )

  // XSS & unsafe URL scheme guard remains airtight
  assert.equal(mdInline('<script>alert(1)</script>'), "&lt;script&gt;alert(1)&lt;/script&gt;")
  assert.equal(mdInline("[x](javascript:alert(1))"), '<a href="#">x</a>')
  assert.equal(mdInline("![x](data:text/html,<svg>)"), '<img src="#" alt="x">')
})

test("md blockquotes preserve paragraphs, lists, nested quotes, horizontal rules, and clean heading transitions", () => {
  const bq = md("> Para 1\n>\n> - item A\n> - item B\n>\n> > nested quote")
  assert.match(bq, /^<blockquote><p>Para 1<\/p><ul><li>item A<\/li><li>item B<\/li><\/ul><blockquote><p>nested quote<\/p><\/blockquote><\/blockquote>$/)

  // Horizontal rules: ---, ***, ___
  assert.equal(md("---"), "<hr>")
  assert.equal(md("***"), "<hr>")
  assert.equal(md("___"), "<hr>")

  // Heading followed by body line with single newline must not emit a stray <br>
  assert.equal(md("## Title\nBody text"), "<h2>Title</h2><p>Body text</p>")
  assert.equal(md("  ### Spaced Heading ###"), "<h3>Spaced Heading</h3>")
})

test("liveCut stays conservative on tilde fences, non-word fence langs, double backticks, underscore emphasis, and *** / ___ rules", () => {
  // Unclosed tilde fence must not freeze inside the fence
  const r1 = liveCut("intro\n\n~~~c++\nint x = 1\n", 0)
  assert.equal(r1.cut, "intro\n\n".length)

  // Unclosed underscore emphasis stays in hot tail
  const r2 = liveCut("hello __unclosed", 0)
  assert.ok(r2.cut <= "hello ".length)

  // Closed double-backtick code span can freeze safely
  const r3 = liveCut("use ``a ` b`` ok", 0)
  assert.equal(r3.cut, "use ``a ` b`` ok".length)

  // Unterminated *** or ___ HR candidate stays pending
  const r4 = liveCut("hello\n\n***", 0)
  assert.equal(r4.cut, "hello\n\n".length)
})

test("Desktop and VSC CSS both style .table-wrap for horizontal overflow scrolling", () => {
  const desktopCss = readFileSync(resolve(ROOT, "thincoder-desktop/renderer/core-markdown.css"), "utf8")
  const vscCss = readFileSync(resolve(ROOT, "thincoder-vscode/webview/chat.css"), "utf8")
  assert.match(desktopCss, /\.table-wrap[\s\S]*overflow-x:\s*auto/)
  assert.match(vscCss, /\.content \.table-wrap[\s\S]*overflow-x:\s*auto/)
})
