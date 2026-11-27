/**
 * Unit tests for CLI TUI markdown table formatting, inline code / escaped pipe handling,
 * and ANSI SGR wrap/cell isolation (`thincoder-cli/src/tui/render.mjs` & `markdown.mjs`).
 */
import test from "node:test"
import assert from "node:assert/strict"
import { closeOpenSgr, formatTables, stringWidth, wrapText } from "../../thincoder-cli/src/tui/render.mjs"
import { renderMarkdownInline } from "../../thincoder-cli/src/tui/markdown.mjs"
import { renderMathAndMarkdown } from "../../thincoder-cli/src/tui/fold-block.mjs"

const ANSI_RE = /\x1b\[[0-9;?]*[a-zA-Z]/g
const stripAnsi = (s) => s.replace(ANSI_RE, "")

/** Verify no cell segment leaves underline/bold/strike open when exiting into padding or ` │ `. */
function assertNoSgrBleedAcrossBorders(row) {
  let underline = false
  let bold = false
  let strike = false
  const parts = row.split("│")
  for (let idx = 0; idx < parts.length; idx++) {
    const seg = parts[idx]
    // Before entering each `│` border (idx > 0), no style from the previous cell may remain active
    if (idx > 0) {
      assert.equal(underline, false, `underline bled across border #${idx} in row: ${JSON.stringify(row)}`)
      assert.equal(bold, false, `bold bled across border #${idx} in row: ${JSON.stringify(row)}`)
      assert.equal(strike, false, `strike bled across border #${idx} in row: ${JSON.stringify(row)}`)
    }
    ANSI_RE.lastIndex = 0
    let m
    while ((m = ANSI_RE.exec(seg)) !== null) {
      const seq = m[0]
      if (!seq.endsWith("m")) continue
      const codes = seq.slice(2, -1).split(";").map((n) => (n === "" ? 0 : Number(n)))
      for (const c of codes) {
        if (c === 0) underline = bold = strike = false
        else if (c === 4) underline = true
        else if (c === 24) underline = false
        else if (c === 1) bold = true
        else if (c === 22) bold = false
        else if (c === 9) strike = true
        else if (c === 29) strike = false
      }
    }
  }
  assert.equal(underline, false, `underline unclosed at end of row: ${JSON.stringify(row)}`)
  assert.equal(bold, false, `bold unclosed at end of row: ${JSON.stringify(row)}`)
  assert.equal(strike, false, `strike unclosed at end of row: ${JSON.stringify(row)}`)
}

test("formatTables keeps escaped pipes and inline-code pipes inside their cell (screenshot repro)", () => {
  const md = [
    "| # | 位置 | 缺口（现提示词原文） | 设计依据（设计档原文） |",
    "|---|---|---|---|",
    "| 1 | `persona-engineering.md` 全文 72 行 | 没有标准层读时点句。文档层根路径 (`docRoot`, `manifest` 可读时附 `requirements` ∥ `design` ∥ `standards` ∥ `batches`)。 | `docs/core/design/PROMPT-SYSTEM.md` §8.6：每个执行席在自己的 `persona` 里带一句动作指令，点名 `docRoot.standards`。 |",
    "| 2 | `persona-engineering.md` | 缺 `## 评审收敛` 整节。现档只有一句「核实并出 `\\| # \\| Action \\| Detail \\|` 裁决表」，细则落在 `{{knowledge:eng-dispatch-ops expand=lazy}}`。 | `docs/core/design/ADVISOR-CONVERGENCE.md` §7.1：`thincoder-core/prompts/persona-engineering.md` 的两个节名在现档都已不存在。 |",
  ].join("\n")

  const rendered = renderMathAndMarkdown(md)
  const lines = formatTables(rendered, 110)

  // Top border, row separators (header->row1, row1->row2), and bottom border must all align to 4 columns
  assert.ok(lines[0].startsWith("┌") && lines[0].endsWith("┐"), "table must start with top border")
  assert.equal((lines[0].match(/┬/g) ?? []).length, 3, "top border must have 3 junctions for 4 columns")
  const sepIndices = lines.flatMap((l, idx) => (l.startsWith("├") ? [idx] : []))
  assert.equal(sepIndices.length, 2, "2 data rows must have 2 horizontal dividers (after header and between rows)")
  for (const idx of sepIndices) {
    assert.equal((lines[idx].match(/┼/g) ?? []).length, 3, "mid separator must have 3 junctions")
  }
  const lastLine = lines[lines.length - 1]
  assert.ok(lastLine.startsWith("└") && lastLine.endsWith("┘"), "table must end with bottom border")
  assert.equal((lastLine.match(/┴/g) ?? []).length, 3, "bottom border must have 3 junctions")

  const isBorderLine = (l) => l.startsWith("┌") || l.startsWith("├") || l.startsWith("└")
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    assert.ok(stringWidth(line) <= 110, `line ${i} exceeds width 110: ${stringWidth(line)}`)
    assert.equal(stringWidth(line), stringWidth(lines[0]), `row ${i} misaligned with top border`)
    if (!isBorderLine(line)) assertNoSgrBleedAcrossBorders(line)
  }

  // Row 2's escaped pipe expression must stay intact inside column 3 (never split into extra columns)
  const col3Text = lines
    .filter((l) => !isBorderLine(l))
    .slice(1)
    .map((l) => stripAnsi(l).split("│")[3]?.trim() ?? "")
    .join("")
  assert.match(col3Text, /\| # \| Action \| Detail \|/)
  assert.doesNotMatch(col3Text, /Action \\/)
})

test("formatTables keeps unescaped pipes inside inline code spans (both raw and markdown-rendered)", () => {
  const md = [
    "| 字段 | 类型 | 说明 |",
    "|---|---|---|",
    "| `mode` | `\"normal\" | \"engineering\" | \"tiny\"` | 会话模式 |",
  ].join("\n")

  for (const input of [md, renderMathAndMarkdown(md)]) {
    const lines = formatTables(input, 90)
    const sep = lines.find((l) => l.startsWith("├"))
    assert.equal((sep.match(/┼/g) ?? []).length, 2, "3 columns must stay 3 columns")
    for (const l of lines) {
      if (!l.startsWith("┌") && !l.startsWith("├") && !l.startsWith("└")) assertNoSgrBleedAcrossBorders(l)
    }
    assert.match(lines.map(stripAnsi).join("\n"), /"normal" \| "engineering" \| "tiny"/)
  }
})

test("wrapText closes active SGR at wrap boundary and reopens it on continuation lines", () => {
  const styled = "\x1b[4mdocs/core/design/PROMPT-SYSTEM.md\x1b[24m"
  const wrapped = wrapText(styled, 20)
  assert.equal(wrapped.length, 2)
  assert.equal(wrapped[0], "\x1b[4mdocs/core/design/PRO\x1b[24m")
  assert.equal(wrapped[1], "\x1b[4mMPT-SYSTEM.md\x1b[24m")
  // Narrow close (\x1b[24m) must be used instead of full reset (\x1b[0m)
  assert.ok(!wrapped[0].includes("\x1b[0m"))
})

test("wrapText handles emoji surrogate pairs without slicing mid-codepoint and terminates on narrow width", () => {
  const emojiWrapped = wrapText("a🔍b🚀c", 3)
  assert.deepEqual(emojiWrapped, ["a🔍", "b🚀", "c"])

  // Width 1 on 2-col CJK characters must terminate instead of infinite-looping
  const cjkWrapped = wrapText("\x1b[4m中文\x1b[24m", 1)
  assert.equal(cjkWrapped.length, 2)
  assert.equal(cjkWrapped[0], "\x1b[4m中\x1b[24m")
  assert.equal(cjkWrapped[1], "\x1b[4m文\x1b[24m")
})

test("formatTables ignores markdown separator dash lengths and emits top/mid/bottom gridlines", () => {
  const md = [
    "| # | Name |",
    "|--------------------|----|",
    "| 1 | ok |",
    "| 2 | done |",
  ].join("\n")
  const lines = formatTables(md, 40)
  // Column 0 should be sized to content width 1 ("#" / "1" / "2"), NOT inflated to 20 by the dashes
  assert.deepEqual(lines, [
    "┌───┬──────┐",
    "│ # │ Name │",
    "├───┼──────┤",
    "│ 1 │ ok   │",
    "├───┼──────┤",
    "│ 2 │ done │",
    "└───┴──────┘",
  ])
})

test("renderMarkdownInline leaves unclosed trailing backtick literal and closeOpenSgr balances sliced text", () => {
  assert.equal(renderMarkdownInline("hello `world"), "hello `world")
  assert.equal(renderMarkdownInline("`ok` and `unclosed"), "\x1b[4mok\x1b[24m and `unclosed")
  assert.equal(closeOpenSgr("\x1b[1m\x1b[4mhello"), "\x1b[1m\x1b[4mhello\x1b[24m\x1b[22m")
  assert.equal(closeOpenSgr("plain"), "plain")
})
