/**
 * Unit tests for CLI TUI block & inline Markdown + Math rendering completeness
 * (`thincoder-cli/src/tui/markdown.mjs`, `math.mjs`, `fold-block.mjs`, `render.mjs`).
 */
import test from "node:test"
import assert from "node:assert/strict"
import { renderMarkdown, renderMarkdownInline, splitFencedBlocks } from "../../thincoder-cli/src/tui/markdown.mjs"
import { renderMathInline } from "../../thincoder-cli/src/tui/math.mjs"
import { renderMathAndMarkdown } from "../../thincoder-cli/src/tui/fold-block.mjs"
import { formatTables } from "../../thincoder-cli/src/tui/render.mjs"

const stripAnsi = (s) => s.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, "")

test("fenced code blocks isolate comments, dunders, math, backticks, and markdown tables", () => {
  const input = [
    "Before $x^2$",
    "```python",
    "# Python comment must stay verbatim",
    "def __init__(self):",
    "    x = a ** b ** c",
    "    tpl = `hello $HOME`",
    "    # | a | b |",
    "    # |---|---|",
    "```",
    "After $y_1$ and **bold**",
  ].join("\n")

  const rendered = renderMathAndMarkdown(input, 60)
  const lines = formatTables(rendered, 60)
  const plain = lines.map(stripAnsi).join("\n")

  // Math & bold OUTSIDE fence are rendered
  assert.match(plain, /Before x²/)
  assert.match(plain, /After y₁ and bold/)
  assert.ok(rendered.includes("\x1b[1mbold\x1b[22m"))

  // Everything INSIDE fence is verbatim (no heading stripping, no bold/underline, no math, no table)
  assert.match(plain, /╭─ python /)
  assert.match(plain, /│ # Python comment must stay verbatim/)
  assert.match(plain, /│ def __init__\(self\):/)
  assert.match(plain, /│ {5}x = a \*\* b \*\* c/)
  assert.match(plain, /│ {5}tpl = `hello \$HOME`/)
  assert.match(plain, /╰─+/)
  assert.ok(!plain.includes("┌───"), "markdown table inside fenced code must NOT be formatted as a table")
})

test("unclosed streaming fenced code block stays protected without bottom border", () => {
  const segs = splitFencedBlocks("```js\nconst x = **1**\n# not heading")
  assert.equal(segs.length, 1)
  assert.equal(segs[0].kind, "code")
  assert.equal(segs[0].closed, false)

  const out = stripAnsi(renderMarkdown("```js\nconst x = **1**\n# not heading", { width: 40 }))
  assert.match(out, /╭─ js /)
  assert.match(out, /│ const x = \*\*1\*\*/)
  assert.match(out, /│ # not heading/)
  assert.ok(!out.includes("╰"))
})

test("inline markdown supports italic, bold+italic, links, images, double-backtick code, Windows paths, and escapes", () => {
  // Bold + italic + strike
  assert.equal(renderMarkdownInline("***both***"), "\x1b[1m\x1b[3mboth\x1b[23m\x1b[22m")
  assert.equal(renderMarkdownInline("*em* and **strong**"), "\x1b[3mem\x1b[23m and \x1b[1mstrong\x1b[22m")

  // Safe against multiplication, globs, and snake/dunder identifiers
  assert.equal(renderMarkdownInline("a * b * c"), "a * b * c")
  assert.equal(renderMarkdownInline("修改 *.mjs 和 *.ts"), "修改 *.mjs 和 *.ts")
  assert.equal(renderMarkdownInline("foo__bar__baz"), "foo__bar__baz")
  assert.equal(renderMarkdownInline("__bold__"), "\x1b[1mbold\x1b[22m")

  // Links & images (deduplicates when label === url; code inside link label doesn't break underline)
  assert.equal(
    renderMarkdownInline("[ThinCoder](https://thincoder.com)"),
    "\x1b[4mThinCoder\x1b[24m \x1b[90m(https://thincoder.com)\x1b[39m",
  )
  assert.equal(
    renderMarkdownInline("[https://example.com](https://example.com)"),
    "\x1b[4mhttps://example.com\x1b[24m",
  )
  assert.equal(
    renderMarkdownInline("[see `render.mjs` docs](docs/TUI.md)"),
    "\x1b[4msee render.mjs docs\x1b[24m \x1b[90m(docs/TUI.md)\x1b[39m",
  )
  assert.equal(
    renderMarkdownInline("![arch](a.png)"),
    "\x1b[90m[image: arch] (a.png)\x1b[39m",
  )

  // Double-backtick code spans + Windows path ending in backslash + backslash escapes
  assert.equal(renderMarkdownInline("``a ` b``"), "\x1b[4ma ` b\x1b[24m")
  assert.equal(renderMarkdownInline("`C:\\foo\\`"), "\x1b[4mC:\\foo\\\x1b[24m")
  assert.equal(renderMarkdownInline("\\*literal\\* and \\`tick\\`"), "*literal* and `tick`")
  // Escaped table pipe `\|` must stay intact for parseTableRow
  assert.equal(renderMarkdownInline("a \\| b"), "a \\| b")
})

test("headings distinguish H1/H2/H3 and preserve inline code inside headings", () => {
  const h1 = renderMarkdown("# Title")
  const h2 = renderMarkdown("## Support `__init__` in [md](md.mjs)")
  const h3 = renderMarkdown("### Sub **bold** head")

  assert.ok(h1.startsWith("\x1b[1m\x1b[96m"))
  assert.ok(h2.startsWith("\x1b[1m\x1b[36m"))
  assert.ok(h2.includes("\x1b[4m__init__\x1b[24m"), "dunders inside code span in heading must stay intact")
  assert.ok(h3.startsWith("\x1b[1m"))
  assert.equal(stripAnsi(h3), "Sub bold head")
  // Inner **bold** must NOT emit an early \x1b[22m before "head"
  assert.equal(h3.indexOf("\x1b[22m"), h3.length - "\x1b[22m".length)
})

test("block elements render horizontal rules, nested blockquotes, bullet lists, and task lists without trailing pad spaces", () => {
  const md = [
    "---",
    "> outer quote with **bold**",
    "> > nested quote",
    "- bullet item",
    "  * nested bullet",
    "- [ ] todo item",
    "- [x] done item",
    "Paragraph with **bold** and `code`",
  ].join("\n")

  const out = renderMarkdown(md, { width: 24 })
  const lines = out.split("\n")
  const plain = lines.map(stripAnsi)

  assert.equal(plain[0], "─".repeat(24))
  assert.equal(plain[1], "▎ outer quote with bold")
  assert.equal(plain[2], "▎ ▎ nested quote")
  assert.equal(plain[3], "• bullet item")
  assert.equal(plain[4], "  • nested bullet")
  assert.equal(plain[5], "○ todo item")
  assert.equal(plain[6], "✓ done item")
  // No obsolete trailing width-compensation spaces appended to paragraph lines
  assert.equal(plain[7], "Paragraph with bold and code")
  assert.ok(!plain[7].endsWith(" "))
})

test("inline math converts real formulas while ignoring currency and shell env vars", () => {
  assert.equal(renderMathInline("$x^2 + y_1$"), "x² + y₁")
  assert.equal(renderMathInline("价格从 $10 涨到 $20"), "价格从 $10 涨到 $20")
  assert.equal(renderMathInline("变量 $FOO_BAR 和 $BAZ"), "变量 $FOO_BAR 和 $BAZ")
  assert.equal(renderMathInline("花费 $10，公式 $\\alpha + \\beta$ 生效"), "花费 $10，公式 α + β 生效")
})
