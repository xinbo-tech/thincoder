/**
 * md.mjs — zero-dependency markdown → HTML renderer (shared by VS Code, Desktop, Server WebUI).
 *
 * SECURITY: raw model/user text is NEVER trusted as HTML. The renderer extracts
 * the constructs that legitimately emit their own HTML (fenced code blocks,
 * tables, blockquotes, lists, horizontal rules) into placeholders FIRST (their content
 * goes through an escaping inline pass), then HTML-escapes the entire remaining text so
 * any bare `<tag>` / `<img onerror>` / `<script>` renders as literal text.
 *
 * fenced-code content is escaped by highlight.mjs; table/blockquote/list text is
 * escaped per-cell/per-line by inline(esc(...)) or recursive md(). URL schemes are
 * restricted by safeUrl().
 */

import { highlight, normalizeLang } from "./highlight.mjs"

/** Characters a backslash may escape outside code spans (mirrors markdown syntax set).
 *  By the time inline() runs, raw `<`, `>`, `&`, `"` are HTML entities (`&lt;` etc.), so
 *  those escaped forms are matched too. */
const ESCAPABLE = /\\([*_`~#.\-+|>[\]()!\\]|&(?:lt|gt|amp|quot);)/g

/** Single-pass extraction of inline code spans (CommonMark §6.1: 1+ backtick runs matched by
 *  exact length, e.g. `` `a` ``, `` ``a ` b`` ``, Windows path `` `C:\foo\` ``) while protecting
 *  backslash-escaped backticks/backslashes OUTSIDE code spans. Backslashes INSIDE code spans
 *  remain completely literal. */
function extractCodeSpans(s, code, escp) {
  let out = ""
  let i = 0
  while (i < s.length) {
    if (s[i] === "\\" && i + 1 < s.length && (s[i + 1] === "`" || s[i + 1] === "\\")) {
      const idx = escp.length
      escp.push(s[i + 1])
      out += `\x00E${idx}\x00`
      i += 2
      continue
    }
    if (s[i] !== "`") {
      out += s[i]
      i++
      continue
    }
    let ticks = 0
    while (i + ticks < s.length && s[i + ticks] === "`") ticks++
    let close = -1
    let j = i + ticks
    while (j < s.length) {
      if (s[j] !== "`") {
        j++
        continue
      }
      let run = 0
      while (j + run < s.length && s[j + run] === "`") run++
      if (run === ticks) {
        close = j
        break
      }
      j += run
    }
    if (close === -1) {
      out += "`".repeat(ticks)
      i += ticks
      continue
    }
    let content = s.slice(i + ticks, close)
    if (content.length >= 2 && content.startsWith(" ") && content.endsWith(" ") && content.trim() !== "") {
      content = content.slice(1, -1)
    }
    const idx = code.length
    code.push(content)
    out += `\x00C${idx}\x00`
    i = close + ticks
  }
  return out
}

/** Bold / italic / strikethrough pass on placeholder-protected, already-escaped text. */
function formatEmphasis(s) {
  return s
    .replace(/\*\*\*([^*\n]+?)\*\*\*/g, (_, m) => `<strong><em>${m}</em></strong>`)
    .replace(/\*\*(.+?)\*\*/g, (_, m) => `<strong>${m}</strong>`)
    .replace(/(?<!\w)__([^_\n]+?)__(?!\w)/g, (_, m) => `<strong>${m}</strong>`)
    .replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, (_, m) => `<em>${m}</em>`)
    .replace(/(?<!\w)_(?!\s)([^_\n]+?)(?<!\s)_(?!\w)/g, (_, m) => `<em>${m}</em>`)
    .replace(/~~([^~]+)~~/g, (_, m) => `<s>${m}</s>`)
}

/** Inline pass over already-escaped text `s` (callers escape first; `mdInline()` does it
 *  itself) — returns HTML. Order:
 *  1. Extract inline code spans + outside-code `\` `/`\\` escapes (code stays verbatim);
 *  2. Protect remaining backslash escapes outside code spans;
 *  3. Extract images & links into placeholders (URLs protected from later emphasis passes,
 *     supports 1 level of balanced parens in URLs like Wikipedia links);
 *  4. Bold/italic/strikethrough;
 *  5. Restore links, code spans, and escaped literals. */
function inline(s) {
  const escp = []
  const code = []
  const links = []

  let t = extractCodeSpans(s, code, escp)
  t = t.replace(ESCAPABLE, (m) => {
    const i = escp.length
    escp.push(m.slice(1))
    return `\x00E${i}\x00`
  })

  const stashLink = (html) => {
    const i = links.length
    links.push(html)
    return `\x00L${i}\x00`
  }
  // Support one level of balanced parens inside URLs (e.g. Wikipedia `Foo_(bar)`).
  t = t.replace(/!\[([^\]]*)\]\(((?:[^()\s\n]|\([^()\s\n]*\))+)\)/g, (_, alt, src) =>
    stashLink(`<img src="${safeUrl(src)}" alt="${alt}">`),
  )
  t = t.replace(/\[([^\]\n]+)\]\(((?:[^()\s\n]|\([^()\s\n]*\))+)\)/g, (_, label, href) =>
    stashLink(`<a href="${safeUrl(href)}">${formatEmphasis(label)}</a>`),
  )

  t = formatEmphasis(t)

  if (links.length > 0) t = t.replace(/\x00L(\d+)\x00/g, (_, i) => links[+i])
  if (code.length > 0) t = t.replace(/\x00C(\d+)\x00/g, (_, i) => `<code>${code[+i]}</code>`)
  if (escp.length > 0) t = t.replace(/\x00E(\d+)\x00/g, (_, i) => escp[+i])
  return t
}

/** Extract closed fenced code blocks (3+ backticks or tildes, optional leading <=3 spaces,
 *  any non-newline language token like `c++`, `c#`, `shell-session`). Unclosed fences stay
 *  literal for streaming safety. */
function extractFencedBlocks(text, blocks) {
  const lines = text.split("\n")
  const out = []
  let i = 0
  while (i < lines.length) {
    const open = /^[ \t]{0,3}(`{3,}|~{3,})[ \t]*([^\n]*?)[ \t]*$/.exec(lines[i])
    if (open) {
      const fenceChar = open[1][0]
      const fenceLen = open[1].length
      const info = open[2] ?? ""
      // CommonMark §4.5: backtick fence info strings cannot contain backticks (prevents matching inline ```code```)
      if (!(fenceChar === "`" && info.includes("`"))) {
        let closeIdx = -1
        for (let j = i + 1; j < lines.length; j++) {
          const trimmed = lines[j].trim()
          if (
            trimmed.length >= fenceLen &&
            trimmed[0] === fenceChar &&
            /^[`~]+$/.test(trimmed) &&
            trimmed.split("").every((c) => c === fenceChar) &&
            /^[ \t]{0,3}[`~]+[ \t]*$/.test(lines[j])
          ) {
            closeIdx = j
            break
          }
        }
        if (closeIdx !== -1) {
          const lang = info.split(/\s+/)[0] || ""
          const code = lines.slice(i + 1, closeIdx).join("\n")
          const norm = normalizeLang(lang)
          const l = lang ? `<span class="code-lang">${esc(lang)}</span>` : ""
          const hl = highlight(code.trimEnd(), norm)
          const idx = blocks.length
          blocks.push(`<pre class="code-block">${l}<code>${hl}</code></pre>`)
          out.push(`\x00B${idx}\x00`)
          i = closeIdx + 1
          continue
        }
      }
    }
    out.push(lines[i])
    i++
  }
  return out.join("\n")
}

/** Full markdown → HTML */
export function md(raw, _depth = 0) {
  if (!raw) return ""

  const blocks = []

  // Normalize CRLF/CR line endings so Windows text matches block/fence boundaries cleanly.
  let text = String(raw).replace(/\r\n?/g, "\n")

  // 1. Fenced code blocks → placeholders (code HTML escaped by highlight()).
  text = extractFencedBlocks(text, blocks)

  // 2. Tables → placeholders (allows optional leading/trailing spaces on rows & separator).
  text = text.replace(
    /^[ \t]*\|(.+)\|[ \t]*\n[ \t]*\|[ \t:|-]+\|[ \t]*(?:\n[ \t]*\|.+\|[ \t]*)*(?:\n|$)/gm,
    (match) => {
      const lines = match.trim().split("\n")
      if (lines.length < 2 || !lines[1].includes("-")) return match
      const i = blocks.length
      blocks.push(renderTable(match))
      return `\x00B${i}\x00${match.endsWith("\n") ? "\n" : ""}`
    },
  )

  // 3. Blockquotes → placeholders (recursive md() preserves paragraphs, lists, nested quotes).
  text = text.replace(/(?:^[ \t]{0,3}> ?[^\n]*(?:\n|$))+/gm, (x) => {
    const i = blocks.length
    blocks.push(renderBlockquote(x, _depth))
    return `\x00B${i}\x00${x.endsWith("\n") ? "\n" : ""}`
  })

  // 4. Lists (incl. task lists + nesting) → placeholders (content escaped via inline).
  text = text.replace(/((?:^[ \t]*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?[^\n]*(?:\n|$)))+/gm, (x) => {
    const i = blocks.length
    blocks.push(renderList(x))
    return `\x00B${i}\x00${x.endsWith("\n") ? "\n" : ""}`
  })

  // 5. Horizontal rules (`---`, `***`, `___`, spaced variants) → placeholders before inline().
  text = text.replace(/^[ \t]{0,3}(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/gm, () => {
    const i = blocks.length
    blocks.push("<hr>")
    return `\x00B${i}\x00`
  })

  // 6. HTML-escape everything that remains — bare <script>, event handlers, any raw HTML tag.
  text = esc(text)

  // 7. Headers (h1–h6, optional <=3 leading spaces and trailing `#`) → block placeholders
  //    (with inline formatting applied to heading text) so paragraph assembly never wraps headings in <p>.
  text = text.replace(/^[ \t]{0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/gm, (_, hashes, body) => {
    const lvl = hashes.length
    const i = blocks.length
    blocks.push(`<h${lvl}>${inline(body)}</h${lvl}>`)
    return `\x00B${i}\x00`
  })

  // 8. Inline pass over remaining non-block text (code/escapes/links/images/bold/italic/strike).
  text = inline(text)

  // 9. Paragraph & block assembly: split on blank lines, flush standalone block placeholders
  //    directly (no <p> wrapper, no adjacent <br>), and wrap contiguous inline lines in <p>...</p>.
  const out = []
  const BLOCK_LINE_RE = /^[ \t]*\x00B(\d+)\x00[ \t]*$/
  for (const para of text.split(/\n\n+/)) {
    let buf = []
    const flushBuf = () => {
      if (buf.length === 0) return
      const joined = buf.join("<br>").replace(/\x00B(\d+)\x00/g, (_, idx) => blocks[+idx] || "")
      if (joined.trim()) out.push(`<p>${joined}</p>`)
      buf = []
    }
    for (const line of para.split("\n")) {
      const bm = BLOCK_LINE_RE.exec(line)
      if (bm) {
        flushBuf()
        out.push(blocks[+bm[1]] || "")
      } else if (line !== "" || buf.length > 0) {
        buf.push(line)
      }
    }
    flushBuf()
  }

  return out.join("")
}

/** Inline-only render (table cells, user messages). Same guard: escape first, then
 *  build. Input is a single untrusted string. */
export function mdInline(s) {
  return inline(esc(String(s ?? "").replace(/\r\n?/g, "\n")))
}

/** HTML-escape the five characters that matter in text/attribute context. */
export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

/** Restrict URL schemes to ones that cannot run script: block javascript:/data:/
 *  vbscript:/file:. Allow http(s), mailto, anchor + relative paths. */
function safeUrl(url) {
  const u = String(url ?? "").trim()
  if (!u) return ""
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u)) {
    const scheme = u.slice(0, u.indexOf(":")).toLowerCase()
    if (!["http", "https", "mailto"].includes(scheme)) return "#"
  }
  return u
}

// ─── Block helpers ─────────────────────────────

/** Split one markdown table row respecting `\|` escapes and inline code spans (`` `a | b` ``). */
function parseTableCells(line) {
  const cells = []
  let cur = ""
  let i = 0
  let inCodeTicks = 0
  while (i < line.length) {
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
      let run = 0
      while (i + run < line.length && line[i + run] === "`") run++
      if (inCodeTicks === 0) {
        // Enter code span only when a matching closing run exists on this line
        const delim = "`".repeat(run)
        let j = i + run
        let found = false
        while (j < line.length) {
          if (line[j] !== "`") { j++; continue }
          let r2 = 0
          while (j + r2 < line.length && line[j + r2] === "`") r2++
          if (r2 === run) { found = true; break }
          j += r2
        }
        if (found) inCodeTicks = run
        cur += delim
        i += run
        continue
      }
      if (run === inCodeTicks) inCodeTicks = 0
      cur += "`".repeat(run)
      i += run
      continue
    }
    if (ch === "|" && inCodeTicks === 0) {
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
  return cells.map((c) => c.trim())
}

/** Parse GFM column alignment from the separator row (`:---`, `:---:`, `---:`). */
function parseTableAligns(sepCells) {
  return sepCells.map((c) => {
    const s = c.trim()
    const left = s.startsWith(":")
    const right = s.endsWith(":")
    if (left && right) return "center"
    if (right) return "right"
    return ""
  })
}

/** Render a table block to HTML inside a scrollable `.table-wrap` container. */
function renderTable(raw) {
  const lines = raw.trim().split("\n")
  if (lines.length < 2) return esc(raw)

  const header = parseTableCells(lines[0])
  const aligns = parseTableAligns(parseTableCells(lines[1]))
  const body = lines.slice(2).map(parseTableCells)
  const alignAttr = (idx) => (aligns[idx] ? ` style="text-align:${aligns[idx]}"` : "")

  let html = '<div class="table-wrap"><table>'
  html += "<thead><tr>" + header.map((h, i) => `<th${alignAttr(i)}>${inline(esc(h))}</th>`).join("") + "</tr></thead>"
  html += "<tbody>"
  for (const row of body) {
    const cells = header.map((_, i) => row[i] ?? "")
    html += "<tr>" + cells.map((c, i) => `<td${alignAttr(i)}>${inline(esc(c))}</td>`).join("") + "</tr>"
  }
  html += "</tbody></table></div>"
  return html
}

/** Render a blockquote block: strip one leading `> ` level per line and recurse through md()
 *  so multi-line paragraphs, lists, code blocks, and nested `> >` quotes render faithfully. */
function renderBlockquote(raw, depth = 0) {
  const inner = raw
    .replace(/^[ \t]{0,3}> ?/gm, "")
    .replace(/\n+$/, "")
  if (!inner.trim()) return "<blockquote></blockquote>"
  if (depth >= 4) return `<blockquote><p>${inline(esc(inner)).replace(/\n/g, "<br>")}</p></blockquote>`
  return `<blockquote>${md(inner, depth + 1)}</blockquote>`
}

const LIST_LINE = /^([ \t]*)([-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?(.*)$/

/** Render a contiguous list block (unordered/ordered, task items, nested lists via indent). */
function renderList(block) {
  const rawLines = block.split("\n")
  let i = 0
  let base = null
  for (const l of rawLines) {
    const m = l.match(LIST_LINE)
    if (m) { base = indentOf(m[1]); break }
  }
  if (base === null) return esc(block)

  const isOl = /^\s*\d+[.)]\s+/.test(rawLines.find((l) => LIST_LINE.test(l)) ?? "")
  let html = isOl ? "<ol>" : "<ul>"

  while (i < rawLines.length) {
    const m = rawLines[i].match(LIST_LINE)
    if (!m) { i++; continue }
    const cur = indentOf(m[1])
    if (cur < base) break
    if (cur > base) {
      i++
      continue
    }
    const sub = []
    let j = i + 1
    while (j < rawLines.length) {
      const sm = rawLines[j].match(LIST_LINE)
      if (!sm) { j++; continue }
      if (indentOf(sm[1]) <= base) break
      sub.push(rawLines[j]); j++
    }
    const isTask = m[3] !== undefined
    const checked = m[3] === "x" || m[3] === "X"
    const text = m[4] ?? ""
    const content = isTask
      ? `<input type="checkbox" disabled${checked ? " checked" : ""} class="task-check">`
      : ""
    html += "<li>" + content + inline(esc(text))
    if (sub.length > 0) html += renderList(sub.join("\n") + "\n")
    html += "</li>"
    i = j
  }
  html += isOl ? "</ol>" : "</ul>"
  return html
}

/** Measure a leading-indent string in spaces (tab = 2). */
function indentOf(indent) {
  return String(indent ?? "").replace(/\t/g, "  ").length
}
