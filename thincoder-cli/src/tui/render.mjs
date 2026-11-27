/**
 * tui-render.mjs — terminal display utilities (pure functions, zero dependencies)
 * Character width calculation, CJK/emoji typesetting, text wrapping, markdown table reformatting.
 */

/** Character display width: CJK/emoji count as 2, combining characters as 0, rest as 1 */
export function charWidth(cp) {
  if (
    (cp >= 0x300 && cp <= 0x36f) || // combining diacritics
    (cp >= 0x200b && cp <= 0x200f) || // zero-width
    cp === 0xfe0f // emoji variation selector
  ) {
    return 0
  }
  if (
    (cp >= 0x1100 && cp <= 0x115f) ||
    (cp >= 0x2e80 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe30 && cp <= 0xfe4f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x1f000 && cp <= 0x1faff) ||
    (cp >= 0x20000 && cp <= 0x3fffd) ||
    (cp >= 0x2600 && cp <= 0x27bf)
  ) {
    return 2
  }
  return 1
}

/** Compute the display width of a string (CJK characters count as 2) */
export function stringWidth(text) {
  // ANSI escape sequences occupy zero display width — strip them before counting.
  // Without this, markdown-rendered text (ANSI inserted) was measured wider than it
  // displays, and table lines with inline markers ended up shorter than the computed
  // column widths (reported: table borders misaligned after `code`/`**bold**` cells).
  let w = 0
  for (const part of text.split(ANSI_SEQUENCE_RE)) {
    for (const ch of part) w += charWidth(ch.codePointAt(0))
  }
  return w
}

/** Slice by display width — ANSI sequences count as zero width and are kept whole. */
export function sliceByWidth(text, maxWidth) {
  let w = 0
  let out = ""
  let i = 0
  while (i < text.length) {
    // Copy any ANSI sequence verbatim (zero display width, never sliced mid-sequence)
    const m = text.slice(i).match(ANSI_SEQUENCE)
    if (m && m.index === 0) {
      out += m[0]
      i += m[0].length
      continue
    }
    const cp = text.codePointAt(i)
    const ch = String.fromCodePoint(cp)
    const cw = charWidth(cp)
    if (w + cw > maxWidth) break
    w += cw
    out += ch
    i += ch.length
  }
  return out
}

/** Right-pad by display width */
function padByWidth(text, width) {
  return text + " ".repeat(Math.max(0, width - stringWidth(text)))
}

// ---------------------------------------------------------------- ANSI SGR state tracking

/** Create an empty SGR attribute state. Used to close open styles before table cell padding /
 *  borders and reopen them at the start of wrapped continuation lines. */
function createSgrState() {
  return { bold: false, dim: false, italic: false, underline: false, reverse: false, strike: false, fg: null, bg: null }
}

function applySgrSequence(state, seq) {
  if (!seq.startsWith("\x1b[") || !seq.endsWith("m")) return
  const raw = seq.slice(2, -1)
  const parts = raw === "" ? [0] : raw.split(";").map((n) => (n === "" ? 0 : Number(n)))
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    if (p === 0 || Number.isNaN(p)) {
      state.bold = false
      state.dim = false
      state.italic = false
      state.underline = false
      state.reverse = false
      state.strike = false
      state.fg = null
      state.bg = null
    } else if (p === 1) state.bold = true
    else if (p === 2) state.dim = true
    else if (p === 3) state.italic = true
    else if (p === 4) state.underline = true
    else if (p === 7) state.reverse = true
    else if (p === 9) state.strike = true
    else if (p === 22) {
      state.bold = false
      state.dim = false
    } else if (p === 23) state.italic = false
    else if (p === 24) state.underline = false
    else if (p === 27) state.reverse = false
    else if (p === 29) state.strike = false
    else if ((p >= 30 && p <= 37) || (p >= 90 && p <= 97)) state.fg = String(p)
    else if (p === 38) {
      const len = parts[i + 1] === 5 ? 3 : parts[i + 1] === 2 ? 5 : 1
      if (len > 1 && i + len <= parts.length) {
        state.fg = parts.slice(i, i + len).join(";")
        i += len - 1
      }
    } else if (p === 39) state.fg = null
    else if ((p >= 40 && p <= 47) || (p >= 100 && p <= 107)) state.bg = String(p)
    else if (p === 48) {
      const len = parts[i + 1] === 5 ? 3 : parts[i + 1] === 2 ? 5 : 1
      if (len > 1 && i + len <= parts.length) {
        state.bg = parts.slice(i, i + len).join(";")
        i += len - 1
      }
    } else if (p === 49) state.bg = null
  }
}

function scanSgrState(text, state = createSgrState()) {
  if (!text.includes("\x1b")) return state
  ANSI_SEQUENCE_RE.lastIndex = 0
  let m
  while ((m = ANSI_SEQUENCE_RE.exec(text)) !== null) {
    applySgrSequence(state, m[0])
  }
  return state
}

/** Narrow-scope SGR close sequence (22/23/24/27/29/39/49 instead of reset 0) so the caller's
 *  outer line color (C.text / C.tool / C.dim) stays intact across table borders and padding. */
function sgrCloseSeq(state) {
  let out = ""
  if (state.underline) out += "\x1b[24m"
  if (state.bold || state.dim) out += "\x1b[22m"
  if (state.italic) out += "\x1b[23m"
  if (state.reverse) out += "\x1b[27m"
  if (state.strike) out += "\x1b[29m"
  if (state.fg) out += "\x1b[39m"
  if (state.bg) out += "\x1b[49m"
  return out
}

function sgrOpenSeq(state) {
  let out = ""
  if (state.bold) out += "\x1b[1m"
  if (state.dim) out += "\x1b[2m"
  if (state.italic) out += "\x1b[3m"
  if (state.underline) out += "\x1b[4m"
  if (state.reverse) out += "\x1b[7m"
  if (state.strike) out += "\x1b[9m"
  if (state.fg) out += `\x1b[${state.fg}m`
  if (state.bg) out += `\x1b[${state.bg}m`
  return out
}

/** Close any SGR attributes left open at the end of a sliced string without resetting outer line color. */
export function closeOpenSgr(text) {
  if (!text.includes("\x1b")) return text
  const close = sgrCloseSeq(scanSgrState(text))
  return close ? text + close : text
}

// ---------------------------------------------------------------- markdown table reformatting

/** Scan one markdown table row for unescaped column-delimiter pipes.
 *  - Odd backslash runs before `|` (`\|`, `\\\|`) escape the pipe and stay inside the cell as `|`.
 *  - Pipes inside inline code spans (raw `` `...` `` or markdown-rendered `\x1b[4m...\x1b[24m`)
 *    stay inside the cell instead of splitting columns. */
function parseTableRow(line) {
  const cells = []
  let cur = ""
  let pipes = 0
  let inUnderline = false
  let inBacktick = false
  let i = 0
  while (i < line.length) {
    if (line.charCodeAt(i) === 0x1b) {
      const m = line.slice(i).match(ANSI_SEQUENCE)
      if (m && m.index === 0) {
        const seq = m[0]
        if (seq.startsWith("\x1b[") && seq.endsWith("m")) {
          const raw = seq.slice(2, -1)
          const codes = raw === "" ? [0] : raw.split(";").map((n) => (n === "" ? 0 : Number(n)))
          for (const code of codes) {
            if (code === 4) inUnderline = true
            else if (code === 24 || code === 0) inUnderline = false
          }
        }
        cur += seq
        i += seq.length
        continue
      }
    }
    const ch = line[i]
    if (ch === "\\") {
      let bs = 0
      while (i + bs < line.length && line[i + bs] === "\\") bs++
      if (i + bs < line.length && line[i + bs] === "|") {
        if (bs % 2 === 1) {
          cur += "\\".repeat(bs - 1) + "|"
          i += bs + 1
          continue
        }
        cur += "\\".repeat(bs)
        i += bs
        continue
      }
      cur += "\\".repeat(bs)
      i += bs
      continue
    }
    if (ch === "`") {
      if (inBacktick) {
        inBacktick = false
      } else if (line.indexOf("`", i + 1) !== -1) {
        inBacktick = true
      }
      cur += ch
      i++
      continue
    }
    if (ch === "|" && !inUnderline && !inBacktick) {
      pipes++
      cells.push(cur)
      cur = ""
      i++
      continue
    }
    cur += ch
    i++
  }
  cells.push(cur)
  if (cells.length >= 2 && cells[0].trim() === "") cells.shift()
  if (cells.length >= 2 && cells[cells.length - 1].trim() === "") cells.pop()
  return { pipes, cells: cells.map((c) => c.trim()) }
}

const isTableRow = (line) => line.includes("|") && parseTableRow(line).pipes >= 2
const isTableSeparator = (line) => /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line) && line.includes("-")

/**
 * Identify markdown table blocks in text, reformat by display width (fix CJK misalignment).
 * width is the available display width; over-wide tables shrink columns. Non-table lines are kept as-is.
 */
export function formatTables(text, width) {
  const lines = text.split("\n")
  const out = []
  let i = 0
  while (i < lines.length) {
    if (isTableRow(lines[i]) && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const block = [lines[i], lines[i + 1]]
      i += 2
      while (i < lines.length && isTableRow(lines[i])) {
        block.push(lines[i])
        i++
      }
      out.push(...renderTable(block, width))
    } else {
      out.push(lines[i])
      i++
    }
  }
  return out
}

function renderTable(block, width) {
  const rows = block.map((line) => parseTableRow(line).cells)
  const colCount = Math.max(...rows.map((r) => r.length))
  for (const r of rows) while (r.length < colCount) r.push("")

  // Column widths: measure header + data rows only (skip markdown separator row `rows[1]` so long
  // `|---------|` dashes never bloat narrow columns); shrink widest column first down to floor 3.
  const contentRows = rows.filter((_, idx) => idx !== 1)
  const widths = Array.from({ length: colCount }, (_, c) =>
    Math.max(1, ...contentRows.map((r) => stringWidth(r[c] ?? ""))),
  )
  const borders = colCount * 3 + 1 // " │ " separators + leading/trailing |
  while (widths.reduce((a, b) => a + b, 0) + borders > width && Math.max(...widths) > 3) {
    const widest = widths.indexOf(Math.max(...widths))
    widths[widest]--
  }

  // Cell rendering: close any open SGR after slicing so underline/bold never bleed into padding or borders
  const fmtCell = (text, ci) => padByWidth(closeOpenSgr(sliceByWidth(text, widths[ci])), widths[ci])
  const fmtRow = (cells) => "│ " + cells.map((c, i) => fmtCell(c, i)).join(" │ ") + " │"
  // Many-column tables can still exceed `width` after shrinking to the 3-char floor
  // (e.g. 8 columns → 8×3 + 25 borders = 49 > 40). Rows wider than the terminal would
  // wrap and misalign — clip the row instead, with an ellipsis (fixes the reported
  // "table no longer aligns" regression in narrow windows).
  const clip = (line) =>
    stringWidth(line) > width ? closeOpenSgr(sliceByWidth(line, Math.max(1, width - 1))) + "…" : line

  // separator line
  const separator = "├" + widths.map((w) => "─".repeat(w + 2)).join("┼") + "┤"

  const out = []
  const pushWrappedRow = (row) => {
    const wrapped = row.map((cell, ci) => wrapText(cell, widths[ci]))
    const height = Math.max(1, ...wrapped.map((lines) => lines.length))
    for (let lineIdx = 0; lineIdx < height; lineIdx++) {
      out.push(clip(fmtRow(wrapped.map((lines) => lines[lineIdx] ?? ""))))
    }
  }

  // Header: wraps cleanly when narrower than label width (short headers still take 1 line)
  pushWrappedRow(rows[0])
  out.push(clip(separator))

  // Data rows: over-long cells wrap by column width; one logical row may produce multiple display lines
  for (let r = 2; r < rows.length; r++) {
    pushWrappedRow(rows[r])
  }

  return out
}

/** Input area layout: wrap input buffer into lines, also compute cursor (row, col) position (display width).
 *  Every line carries a 2-column prefix so all content left-edges align: first line gets the
 *  `▸ ` prompt, continuation lines (wrap or explicit \n) get 2 spaces. Content width is
 *  `width - 2` on every line. A trailing \n flushes an empty line so the cursor's row exists —
 *  without it the box wouldn't grow for multiline input and the cursor row would be out of range. */
export function layoutInput(chars, cursor, width) {
  const PROMPT = "\u25b8 "  // first-line prefix (display width 2)
  const CONT = "  "         // continuation prefix (width 2) — keeps left edge aligned
  const lines = []
  const starts = []         // lineStarts so far（第 31 批 additive）：每个可视行的行首下标
  let lineStart = 0         // 当前行的行首下标（chars 索引空间）
  let cursorLine = 0
  let cursorCol = 0
  let cur = ""
  let col = 0
  let firstLine = true
  const avail = () => width - 2 // every line reserves 2 cols for its prefix
  // next = 下一行的行首下标（折行 = 当前字符 i；行尾 \n 之后 = i + 1）
  const flush = (next) => {
    lines.push((firstLine ? PROMPT : CONT) + cur)
    starts.push(lineStart)
    lineStart = next
    firstLine = false
    cur = ""
    col = 0
  }
  for (let i = 0; i <= chars.length; i++) {
    const ch = chars[i]
    if (ch !== undefined && ch !== "\n") {
      const w = charWidth(ch.codePointAt(0))
      if (col + w > avail()) flush(i)
      if (i === cursor) {
        cursorLine = lines.length
        cursorCol = 2 + col
      }
      cur += ch
      col += w
    } else {
      if (i === cursor) {
        cursorLine = lines.length
        cursorCol = 2 + col
      }
      if (ch === "\n") flush(i + 1)
    }
  }
  const endsWithNewline = chars.length > 0 && chars[chars.length - 1] === "\n"
  if (cur || lines.length === 0 || endsWithNewline) flush(chars.length)
  // lineStarts[k] = 第 k 行行首；行 k 区间 = [lineStarts[k], lineStarts[k+1])（含行尾 \n）；
  // 末项哨兵 = chars.length（上界、不指向行）——竖移定位用（TUI-INPUT-BOX.md §1 不变量 5）。
  return { lines, cursorLine, cursorCol, lineStarts: [...starts, chars.length] }
}

/** 竖直移动定位（第 31 批——TUI-INPUT-BOX.md §3 规则 2 / §9.3 #2）：纯函数，
 *  `(chars, cursor, width, dir) → number | null`（null = 该方向无邻行）。
 *  目标行显示列 = 当前光标显示列（列保持——`layoutInput` 同源行列；行前缀 2 列等宽故整体
 *  相减）；目标行更短则钳制到行尾（行尾含 \n → 落在 \n 前）。逐键现算——不记忆列（D-31.2）。
 *  不读不写任何 state。 */
export function moveCursorVertical(chars, cursor, width, dir) {
  const { cursorLine, cursorCol, lineStarts } = layoutInput(chars, cursor, width)
  const lineCount = lineStarts.length - 1
  const targetLine = dir === "up" ? cursorLine - 1 : cursorLine + 1
  if (targetLine < 0 || targetLine >= lineCount) return null
  const targetCol = Math.max(0, cursorCol - 2) // 2 列行前缀（`▸ ` / 续行空格）——各行等宽
  const start = lineStarts[targetLine]
  let end = lineStarts[targetLine + 1]
  if (end > start && chars[end - 1] === "\n") end -= 1 // 行尾 \n 不占显示列
  let col = 0
  let idx = start
  while (idx < end) {
    const w = charWidth(chars[idx].codePointAt(0))
    if (col + w > targetCol) break // 宽字符列中不落点——落在该字符起点
    col += w
    idx += 1
  }
  return idx
}

/**
 * Display sanitization: control characters can break terminal grid math (\r carriage return overwrite,
 * \t width misjudgment causing entire frame misalignment, ANSI/bell screen floods).
 * Display-layer only — raw tool results the model sees are unchanged; dirty displays already in session
 * are also cleaned during replay.
 */
  // 有意为之：控制字符协议/转义序列剥离正则（ANSI/⟦ev⟧/SGR/history 双线分隔）
const ANSI_SEQUENCE = /\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()][0-9A-B]|\x1b[=>#][0-9]?/
// Global variant for replace()/split(); the non-global one keeps match.index for slicing
const ANSI_SEQUENCE_RE = new RegExp(ANSI_SEQUENCE.source, "g")
export function sanitizeDisplay(s) {
  return s
    .replace(ANSI_SEQUENCE_RE, "")
    // docs/cli/design/TUI.md §6.8 D5 fallback: an unparsed ⟦ev⟧ event token must never reach the grid —
    // strip the sentinel + its RS-wrapped payload (⟦ev⟧turn\x1e…\x1e / bare RS/GS chars).
  // 有意为之：控制字符协议/转义序列剥离正则（ANSI/⟦ev⟧/SGR/history 双线分隔）
    .replace(/⟦ev⟧[^\x1e\x1d]*\x1e[^\x1e\x1d]*\x1e[^\x1e\x1d]*\x1e[^\x1e\x1d]*\x1e?/g, "")
    // GitHub-#4-class pitfall (2026-08-31): the residue strip used to be
    // /⟦ev⟧[^\x1e\x1d]*/ — "swallow to end of line/string", which ATE REAL
    // CONTENT when the user-visible text legitimately contains the literal
    // sentinel (e.g. a table describing the ACP bridge's ⟦ev⟧ stripping —
    // everything from the sentinel to the end vanished on screen). Real relay
    // tokens start with a phase word (turn/approval); a bare sentinel with no
    // letters attached is not a live token. Strip only sentinel+letters.
    .replace(/⟦ev⟧[A-Za-z]*/g, "")
  // 有意为之：控制字符协议/转义序列剥离正则（ANSI/⟦ev⟧/SGR/history 双线分隔）
    .replace(/[\x1d\x1e]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, "    ")
  // 有意为之：控制字符协议/转义序列剥离正则（ANSI/⟦ev⟧/SGR/history 双线分隔）
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "")
    .replace(/\n+$/, "")
}

/** Consume at least one visible code point (plus immediately adjacent ANSI sequences) so
 *  `wrapText` always makes forward progress when `width` is narrower than a single wide char. */
function sliceOneChar(text) {
  let i = 0
  while (i < text.length) {
    if (text.charCodeAt(i) === 0x1b) {
      const m = text.slice(i).match(ANSI_SEQUENCE)
      if (m && m.index === 0) {
        i += m[0].length
        continue
      }
    }
    const cp = text.codePointAt(i)
    i += String.fromCodePoint(cp).length
    while (i < text.length && text.charCodeAt(i) === 0x1b) {
      const m = text.slice(i).match(ANSI_SEQUENCE)
      if (m && m.index === 0) i += m[0].length
      else break
    }
    break
  }
  return text.slice(0, i)
}

/** Wrap text by display width (preserving \n), returns array of lines.
 *  Closes open ANSI SGR styles at each wrap boundary and reopens them on the continuation line
 *  so underline/bold/strike/color never bleed into table cell padding/borders or drop mid-wrap. */
export function wrapText(text, width) {
  const safeWidth = Math.max(1, width)
  const lines = []
  const active = createSgrState()
  for (const rawLine of text.split("\n")) {
    if (rawLine === "") {
      lines.push("")
      continue
    }
    let line = sgrOpenSeq(active) + rawLine
    while (stringWidth(line) > safeWidth) {
      let head = sliceByWidth(line, safeWidth)
      if (stringWidth(head) === 0) head = sliceOneChar(line)
      const rest = line.slice(head.length)
      const headState = scanSgrState(head)
      lines.push(head + sgrCloseSeq(headState))
      if (rest === "") {
        Object.assign(active, headState)
        line = ""
        break
      }
      line = sgrOpenSeq(headState) + rest
    }
    if (line !== "") {
      const endState = scanSgrState(line)
      lines.push(line + sgrCloseSeq(endState))
      Object.assign(active, endState)
    }
  }
  return lines
}
