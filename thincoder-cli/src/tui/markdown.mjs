/**
 * markdown.mjs — lightweight block + inline markdown rendering for the TUI display layer.
 *
 * Zero dependencies, display-only: turns raw markdown blocks & inline markers into ANSI styling
 * while keeping streaming partial markers safe and fenced code blocks completely verbatim.
 *
 * Design constraints:
 * - Uses narrow-scope SGR resets (22/23/24/29/39) instead of reset(0) so the caller's outer
 *   line color (C.text / C.tool / C.reason) survives.
 * - Fenced code blocks (``` / ~~~) are isolated FIRST: nothing inside a fence is interpreted
 *   as math, headings, lists, blockquotes, tables, or inline formatting.
 * - Inline code spans (single or multi-backtick runs) and backslash escapes are extracted
 *   BEFORE inline formatting (`***`, `**`, `__`, `*`, `~~`, links/images).
 * - Unclosed markers stay literal (streaming safety).
 */

const BOLD = "\x1b[1m"
const BOLD_OFF = "\x1b[22m"
const ITALIC = "\x1b[3m"
const ITALIC_OFF = "\x1b[23m"
const UNDERLINE = "\x1b[4m"
const UNDERLINE_OFF = "\x1b[24m"
const STRIKE = "\x1b[9m"
const STRIKE_OFF = "\x1b[29m"
const GRAY = "\x1b[90m"
const CYAN = "\x1b[36m"
const BRIGHT_CYAN = "\x1b[96m"
const GREEN = "\x1b[32m"
const FG_OFF = "\x1b[39m"

// Backslash escapes outside code spans — intentionally excludes `\|` so `formatTables`
// (`parseTableRow`) can still distinguish escaped table pipes from column delimiters.
const INLINE_ESCAPE_RE = /\\([*_`~#[\]()!\\])/g

// Fenced code delimiter: 3+ backticks or tildes with optional info string.
const FENCE_OPEN_RE = /^\s{0,3}(`{3,}|~{3,})\s*([^\s`]*)\s*$/
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.*)$/
const HR_RE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/
const BLOCKQUOTE_RE = /^\s{0,3}((?:>\s?)+)(.*)$/
const TASK_LIST_RE = /^([ \t]*)[-*+]\s+\[([ xX])\]\s+(.*)$/
const BULLET_LIST_RE = /^([ \t]*)[-*+]\s+(.*)$/

/** Extract inline code spans (CommonMark backtick runs: `` `a` ``, `` ``a ` b`` ``) into
 *  placeholders in a single left-to-right pass so:
 *  - Backslash escapes outside code spans (`\` `, `\\`) never open a false code span.
 *  - Backslashes INSIDE code spans (e.g. Windows path `` `C:\foo\` ``) stay literal and never
 *    escape the closing backtick (CommonMark §6.1).
 *  - Unclosed backtick runs are left literal for streaming safety. */
function extractCodeSpans(line, codeSpans, escapes) {
  let out = ""
  let i = 0
  while (i < line.length) {
    if (line[i] === "\\" && i + 1 < line.length && (line[i + 1] === "`" || line[i + 1] === "\\")) {
      const idx = escapes.length
      escapes.push(line[i + 1])
      out += `\x00E${idx}\x00`
      i += 2
      continue
    }
    if (line[i] !== "`") {
      out += line[i]
      i++
      continue
    }
    let ticks = 0
    while (i + ticks < line.length && line[i + ticks] === "`") ticks++
    const delim = "`".repeat(ticks)
    // Find matching closing run of exact same length
    let close = -1
    let j = i + ticks
    while (j < line.length) {
      if (line[j] !== "`") {
        j++
        continue
      }
      let run = 0
      while (j + run < line.length && line[j + run] === "`") run++
      if (run === ticks) {
        close = j
        break
      }
      j += run
    }
    if (close === -1) {
      // Unclosed backtick run — keep verbatim (streaming safety)
      out += delim
      i += ticks
      continue
    }
    let content = line.slice(i + ticks, close)
    // CommonMark §6.1: strip one leading + trailing space when padded around backticks
    if (content.length >= 2 && content.startsWith(" ") && content.endsWith(" ") && content.trim() !== "") {
      content = content.slice(1, -1)
    }
    const idx = codeSpans.length
    codeSpans.push(content)
    out += `\x00C${idx}\x00`
    i = close + ticks
  }
  return out
}

/** Render inline markdown markers on a single line:
 *  code spans (`code` / ``a ` b``), backslash escapes, images/links, ***bold italic***,
 *  **bold**, __bold__, *italic*, ~~strike~~.
 *  opts.suppressBold: omit bold open/close (used inside headings already wrapped in BOLD). */
export function renderMarkdownInline(line, opts = {}) {
  if (!line) return line
  if (
    line.indexOf("*") === -1 &&
    line.indexOf("`") === -1 &&
    line.indexOf("__") === -1 &&
    line.indexOf("~") === -1 &&
    line.indexOf("[") === -1 &&
    line.indexOf("\\") === -1
  ) {
    return line
  }

  const escapes = []
  const codeSpans = []

  // 1. Single-pass code-span + `\` `/`\\` extraction (backslashes inside code stay literal)
  let t = extractCodeSpans(line, codeSpans, escapes)

  // 2. Protect remaining backslash escapes outside code spans (`\*`, `\_`, `\~`, `\#`, `\[`, etc.)
  t = t.replace(INLINE_ESCAPE_RE, (_, ch) => {
    const idx = escapes.length
    escapes.push(ch)
    return `\x00E${idx}\x00`
  })

  // 3. Images and links (store styled fragments as placeholders so URLs with `_`/`*` aren't re-formatted)
  const links = []
  const stashLink = (rendered) => {
    const idx = links.length
    links.push(rendered)
    return `\x00L${idx}\x00`
  }
  const unwrapPlainCode = (s) => s.replace(/\x00C(\d+)\x00/g, (_, idx) => codeSpans[Number(idx)])
  t = t.replace(/!\[([^\]]*)\]\(([^)\n]+)\)/g, (_, alt, url) => {
    const cleanAlt = unwrapPlainCode(alt).trim()
    const label = cleanAlt ? `[image: ${cleanAlt}]` : "[image]"
    return stashLink(`${GRAY}${label} (${url.trim()})${FG_OFF}`)
  })
  t = t.replace(/\[([^\]\n]+)\]\(([^)\n]+)\)/g, (_, label, url) => {
    const cleanUrl = url.trim()
    const cleanLabel = unwrapPlainCode(label)
    const styledLabel = `${UNDERLINE}${cleanLabel}${UNDERLINE_OFF}`
    if (cleanLabel.trim() === cleanUrl) return stashLink(styledLabel)
    return stashLink(`${styledLabel} ${GRAY}(${cleanUrl})${FG_OFF}`)
  })

  // 4. Bold + italic, bold, italic, strikethrough
  const { suppressBold = false } = opts
  t = t.replace(/\*\*\*([^*\n]+?)\*\*\*/g, (_, m) =>
    suppressBold ? `${ITALIC}${m}${ITALIC_OFF}` : `${BOLD}${ITALIC}${m}${ITALIC_OFF}${BOLD_OFF}`,
  )
  t = t.replace(/\*\*([^*\n]+?)\*\*/g, (_, m) => (suppressBold ? m : `${BOLD}${m}${BOLD_OFF}`))
  t = t.replace(/(?<!\w)__([^_\n]+?)__(?!\w)/g, (_, m) => (suppressBold ? m : `${BOLD}${m}${BOLD_OFF}`))
  t = t.replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, `${ITALIC}$1${ITALIC_OFF}`)
  t = t.replace(/~~([^~\n]+?)~~/g, `${STRIKE}$1${STRIKE_OFF}`)

  // 5. Restore links, code spans, and escaped literals
  if (links.length > 0) t = t.replace(/\x00L(\d+)\x00/g, (_, idx) => links[Number(idx)])
  if (codeSpans.length > 0) {
    t = t.replace(/\x00C(\d+)\x00/g, (_, idx) => `${UNDERLINE}${codeSpans[Number(idx)]}${UNDERLINE_OFF}`)
  }
  if (escapes.length > 0) t = t.replace(/\x00E(\d+)\x00/g, (_, idx) => escapes[Number(idx)])
  return t
}

/** Render one heading line with level-aware styling (H1 bright cyan bold, H2 cyan bold, H3-6 bold)
 *  while preserving inline code spans and links without prematurely closing heading bold/color. */
function formatHeadingLine(level, rawText) {
  let inner = renderMarkdownInline(rawText, { suppressBold: true })
  const color = level === 1 ? BRIGHT_CYAN : level === 2 ? CYAN : ""
  if (color) {
    // Re-apply heading foreground color after any inline `\x1b[39m` (e.g. gray link URL)
    inner = inner.replaceAll(FG_OFF, `${FG_OFF}${color}`)
    return `${BOLD}${color}${inner}${FG_OFF}${BOLD_OFF}`
  }
  return `${BOLD}${inner}${BOLD_OFF}`
}

/** Render heading markers across a multi-line string (exported for direct callers/tests). */
export function renderMarkdownHeading(text) {
  return text.split("\n").map((l) => {
    const m = HEADING_RE.exec(l)
    if (!m || !m[2]) return l
    return formatHeadingLine(m[1].length, m[2])
  }).join("\n")
}

/** Split text into alternating normal vs fenced-code segments so math and block/inline markdown
 *  never corrupt fenced code blocks (and streaming unclosed fences stay protected too). */
export function splitFencedBlocks(text) {
  const lines = text.split("\n")
  const segments = []
  let plain = []
  let fence = null // { char, len, lang, lines }

  const flushPlain = () => {
    if (plain.length > 0) {
      segments.push({ kind: "text", lines: plain })
      plain = []
    }
  }

  for (const line of lines) {
    if (!fence) {
      const m = FENCE_OPEN_RE.exec(line)
      if (m) {
        flushPlain()
        fence = { char: m[1][0], len: m[1].length, lang: m[2] ?? "", lines: [] }
        continue
      }
      plain.push(line)
    } else {
      // Closing fence: same fence character, length >= opening fence length, only trailing spaces
      const trimmed = line.trim()
      if (
        trimmed.length >= fence.len &&
        trimmed[0] === fence.char &&
        /^[`~]+$/.test(trimmed) &&
        trimmed.split("").every((c) => c === fence.char)
      ) {
        segments.push({ kind: "code", lang: fence.lang, lines: fence.lines, closed: true })
        fence = null
      } else {
        fence.lines.push(line)
      }
    }
  }
  flushPlain()
  if (fence) segments.push({ kind: "code", lang: fence.lang, lines: fence.lines, closed: false })
  return segments
}

/** Render a single non-code line: heading, horizontal rule, blockquote, task/bullet list, or inline. */
function renderTextLine(line, ruleWidth) {
  const hm = HEADING_RE.exec(line)
  if (hm && hm[2]) return formatHeadingLine(hm[1].length, hm[2])

  if (HR_RE.test(line)) return `${GRAY}${"─".repeat(ruleWidth)}${FG_OFF}`

  const bq = BLOCKQUOTE_RE.exec(line)
  if (bq) {
    const depth = (bq[1].match(/>/g) ?? []).length
    const bar = `${GRAY}${"▎ ".repeat(depth)}${FG_OFF}`
    const rest = bq[2]
    if (!rest.trim()) return bar.trimEnd()
    return `${bar}${renderTextLine(rest, Math.max(8, ruleWidth - depth * 2))}`
  }

  const tm = TASK_LIST_RE.exec(line)
  if (tm) {
    const checked = tm[2] === "x" || tm[2] === "X"
    const mark = checked ? `${GREEN}✓${FG_OFF}` : "○"
    return `${tm[1]}${mark} ${renderMarkdownInline(tm[3])}`
  }

  const bm = BULLET_LIST_RE.exec(line)
  if (bm) {
    return `${bm[1]}• ${renderMarkdownInline(bm[2])}`
  }

  return renderMarkdownInline(line)
}

/** Render full block + inline markdown for TUI display.
 *  opts.width: available terminal columns (used to size horizontal rules and code fences).
 *  opts.transformText: optional hook run ONLY on non-code segments (e.g. math conversion)
 *  so fenced code blocks are never touched by LaTeX conversion either. */
export function renderMarkdown(text, opts = {}) {
  if (!text) return text
  const width = Number.isFinite(opts.width) && opts.width > 0 ? opts.width : 40
  const ruleWidth = Math.max(12, Math.min(width, 40))
  const transformText = typeof opts.transformText === "function" ? opts.transformText : null

  const outLines = []
  for (const seg of splitFencedBlocks(text)) {
    if (seg.kind === "code") {
      const tag = seg.lang ? ` ${seg.lang} ` : ""
      const barLen = Math.max(4, ruleWidth - 2 - tag.length)
      outLines.push(`${GRAY}╭─${tag}${"─".repeat(barLen)}${FG_OFF}`)
      for (const codeLine of seg.lines) {
        outLines.push(`${GRAY}│${FG_OFF} ${codeLine}`)
      }
      if (seg.closed) {
        outLines.push(`${GRAY}╰${"─".repeat(Math.max(4, ruleWidth - 1))}${FG_OFF}`)
      }
    } else {
      const joined = seg.lines.join("\n")
      const prepared = transformText ? transformText(joined) : joined
      for (const line of prepared.split("\n")) {
        outLines.push(renderTextLine(line, ruleWidth))
      }
    }
  }
  return outLines.join("\n")
}
