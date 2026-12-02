/**
 * commonmark-blocks.mjs — CommonMark block structure, references and GFM tables.
 * Internal implementation module; inline resolution happens in commonmark.mjs.
 */

import { decodeText, normalizeLabel, parseDestinationTitle } from "./commonmark-shared.mjs"

const BLANK_RE = /^[ \t]*$/
const THEMATIC_RE = /^ {0,3}((?:\*[ \t]*){3,}|(?:_[ \t]*){3,}|(?:-[ \t]*){3,})$/
const ATX_RE = /^ {0,3}(#{1,6})(?:[ \t]+(.*?)|[ \t]*)$/
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})([^\n]*)$/
const LIST_RE = /^( {0,3})([-+*]|\d{1,9}[.)])([ \t]*)(.*)$/
const BLOCK_TAGS = new Set("address article aside base basefont blockquote body caption center col colgroup dd details dialog dir div dl dt fieldset figcaption figure footer form frame frameset h1 h2 h3 h4 h5 h6 head header hr html iframe legend li link main menu menuitem nav noframes ol optgroup option p param search section summary table tbody td tfoot th thead title tr track ul".split(" "))

function columns(text) {
  let n = 0
  for (const ch of text) n = ch === "\t" ? n + 4 - (n % 4) : n + 1
  return n
}

function expandTabs(text) {
  let out = "", col = 0
  for (const ch of text) {
    if (ch === "\t") {
      const count = 4 - (col % 4)
      out += " ".repeat(count); col += count
    } else { out += ch; col++ }
  }
  return out
}

function expandStructuralTabs(line) {
  let out = expandTabs(/^[ \t]*/.exec(line)[0]) + line.slice(/^[ \t]*/.exec(line)[0].length)
  const quote = /^ {0,3}>[ \t]*/.exec(out)
  const list = /^ {0,3}(?:[-+*]|\d{1,9}[.)])[ \t]*/.exec(out)
  const prefix = quote || list
  if (prefix) out = expandTabs(prefix[0]) + out.slice(prefix[0].length)
  return out
}

function stripColumns(line, count) {
  let col = 0, i = 0
  while (i < line.length && col < count) {
    if (line[i] === " ") { col++; i++; continue }
    if (line[i] === "\t") {
      const next = col + 4 - (col % 4)
      i++
      if (next > count) return " ".repeat(next - count) + line.slice(i)
      col = next
      continue
    }
    break
  }
  return line.slice(i)
}

function leadingColumns(line) {
  const m = /^[ \t]*/.exec(line)[0]
  return columns(m)
}

function indentUpTo3(line) {
  return /^ {0,3}/.exec(line)[0].length
}

function isBlank(line) { return BLANK_RE.test(line) }
function isThematic(line) { return THEMATIC_RE.test(line) }

function fenceOpen(line) {
  const m = FENCE_RE.exec(line)
  if (!m) return null
  if (m[1][0] === "`" && m[2].includes("`")) return null
  return { ch: m[1][0], length: m[1].length, indent: /^ */.exec(line)[0].length, info: m[2].trim() }
}

function listMarker(line) {
  const m = LIST_RE.exec(line)
  if (!m || isThematic(line)) return null
  const ordered = /^\d/.test(m[2])
  const markerLen = m[2].length
  const paddingRaw = m[3]
  if (paddingRaw === "" && m[4] !== "") return null
  let padding = columns(paddingRaw)
  if (padding === 0) padding = 1
  if (padding > 4) padding = 1
  if (m[4] === "") padding = 1
  const consumedPrefix = `${m[1]}${m[2]}${paddingRaw}`
  let content = line.slice(consumedPrefix.length)
  if (columns(paddingRaw) > 4) content = paddingRaw.slice(1) + m[4]
  return {
    indent: m[1].length,
    ordered,
    delimiter: ordered ? m[2].slice(-1) : m[2],
    start: ordered ? Number.parseInt(m[2], 10) : 1,
    contentIndent: m[1].length + markerLen + padding,
    content,
  }
}

function htmlStart(line, paragraph = false) {
  const s = line.slice(indentUpTo3(line))
  if (!s.startsWith("<")) return null
  let m
  if ((m = /^<(script|pre|style|textarea)(?:[ \t>]|$)/i.exec(s))) return { type: 1, close: new RegExp(`</${m[1]}\\s*>`, "i") }
  if (s.startsWith("<!--")) return { type: 2, close: /-->/ }
  if (s.startsWith("<?")) return { type: 3, close: /\?>/ }
  if (/^<![A-Za-z]/.test(s)) return { type: 4, close: />/ }
  if (s.startsWith("<![CDATA[")) return { type: 5, close: /\]\]>/ }
  if ((m = /^<\/?([A-Za-z][A-Za-z0-9-]*)(?:[ \t]|\/?>|$)/.exec(s)) && BLOCK_TAGS.has(m[1].toLowerCase())) return { type: 6, close: null }
  if (!paragraph && /^ {0,3}(?:<[A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z_:][A-Za-z0-9_.:-]*(?:\s*=\s*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*\s*\/?>|<\/[A-Za-z][A-Za-z0-9-]*\s*>)[ \t]*$/.test(line)) return { type: 7, close: null }
  return null
}

function interruptParagraph(line) {
  if (isBlank(line) || fenceOpen(line) || ATX_RE.test(line) || isThematic(line) || /^ {0,3}>/.test(line)) return true
  const lm = listMarker(line)
  if (lm && (!lm.ordered || lm.start === 1) && lm.content.trim() !== "") return true
  const hs = htmlStart(line, true)
  return !!hs && hs.type !== 7
}

function parseReference(lines, at) {
  let end = at
  while (end + 1 < lines.length && !isBlank(lines[end + 1])) end++
  for (let last = end; last >= at; last--) {
    const raw = lines.slice(at, last + 1).join("\n")
    const open = /^ {0,3}\[((?:\\.|[^\[\]\\]){1,999})\]:[ \t]*/.exec(raw)
    if (!open || !open[1].trim()) continue
    const definition = raw.slice(open[0].length)
    if (!definition.trim()) continue
    const parsed = parseDestinationTitle(definition)
    if (parsed) return { label: normalizeLabel(open[1]), destination: parsed.destination, title: parsed.title, used: last - at + 1 }
  }
  return null
}

function parseTable(lines, at, refs, options) {
  if (options.gfm === false || at + 1 >= lines.length || !lines[at].includes("|")) return null
  const splitRow = (line) => {
    let s = line.trim()
    if (s.startsWith("|")) s = s.slice(1)
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1)
    const cells = []
    let cur = "", ticks = 0
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "\\" && s[i + 1] === "|") { cur += "|"; i++; continue }
      if (s[i] === "`") { let n = 1; while (s[i + n] === "`") n++; ticks = ticks === n ? 0 : ticks || n; cur += "`".repeat(n); i += n - 1; continue }
      if (s[i] === "|" && ticks === 0) { cells.push(cur.trim()); cur = "" } else cur += s[i]
    }
    cells.push(cur.trim())
    return cells
  }
  const header = splitRow(lines[at])
  const delimiters = splitRow(lines[at + 1])
  if (header.length !== delimiters.length || !delimiters.every((c) => /^:?-{1,}:?$/.test(c.replace(/ /g, "")))) return null
  const align = delimiters.map((c) => c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : null)
  const rows = []
  let i = at + 2
  while (i < lines.length && !isBlank(lines[i]) && lines[i].includes("|")) { rows.push(splitRow(lines[i])); i++ }
  return { node: { type: "table", align, header, rows: rows.map((r) => header.map((_, k) => r[k] || "")) }, used: i - at }
}

function hasDirectBlank(lines, indented = false) {
  let fence = null
  let blank = false
  for (const line of lines) {
    if (fence) {
      const close = new RegExp(`^ {0,3}${fence.ch === "`" ? "`" : "~"}{${fence.length},}[ \\t]*$`)
      if (close.test(line)) fence = null
      continue
    }
    const open = fenceOpen(line)
    if (open) { fence = open; blank = false; continue }
    if (isBlank(line)) { blank = true; continue }
    if (blank && (indented || leadingColumns(line) === 0)) return true
    blank = false
  }
  return false
}

export function parseBlocks(lines, refs, options = {}) {
  lines = lines.map(expandStructuralTabs)
  const children = []
  let i = 0
  while (i < lines.length) {
    if (isBlank(lines[i])) { i++; continue }
    const line = lines[i]

    const fence = fenceOpen(line)
    if (fence) {
      const body = []
      let j = i + 1
      const closeRe = new RegExp(`^ {0,3}${fence.ch === "`" ? "`" : "~"}{${fence.length},}[ \\t]*$`)
      while (j < lines.length && !closeRe.test(lines[j])) {
        body.push(stripColumns(lines[j], Math.min(fence.indent, leadingColumns(lines[j]))))
        j++
      }
      if (j < lines.length) j++
      children.push({ type: "code_block", fenced: true, info: decodeText(fence.info), literal: body.length ? body.join("\n") + "\n" : "" })
      i = j; continue
    }

    if (leadingColumns(line) >= 4) {
      const body = []
      let j = i
      while (j < lines.length && (!isBlank(lines[j]) || leadingColumns(lines[j]) >= 4 || (() => { let k = j; while (k < lines.length && isBlank(lines[k])) k++; return k < lines.length && leadingColumns(lines[k]) >= 4 })())) {
        if (isBlank(lines[j]) && leadingColumns(lines[j]) >= 4) body.push(stripColumns(lines[j], 4))
        else if (isBlank(lines[j])) body.push("")
        else if (leadingColumns(lines[j]) >= 4) body.push(stripColumns(lines[j], 4))
        else break
        j++
      }
      while (body.length && body.at(-1) === "") body.pop()
      children.push({ type: "code_block", fenced: false, info: "", literal: body.join("\n") + "\n" })
      i = j; continue
    }

    if (/^ {0,3}>/.test(line)) {
      const inner = []
      let j = i
      while (j < lines.length) {
        const q = /^ {0,3}>[ \t]?(.*)$/.exec(lines[j])
        if (q) { inner.push(q[1]); j++; continue }
        if (!isBlank(lines[j]) && inner.length && !isBlank(inner.at(-1)) && leadingColumns(inner.at(-1)) < 4 && !fenceOpen(inner.at(-1)) && !ATX_RE.test(inner.at(-1)) && !interruptParagraph(lines[j])) { inner.push("\u0001" + lines[j]); j++; continue }
        break
      }
      children.push({ type: "block_quote", children: parseBlocks(inner, refs, options) })
      i = j; continue
    }

    const atx = ATX_RE.exec(line)
    if (atx) {
      let content = (atx[2] || "").replace(/^#+[ \t]*$/, "").replace(/[ \t]+#+[ \t]*$/, "").replace(/[ \t]+$/, "")
      children.push({ type: "heading", level: atx[1].length, literal: content })
      i++; continue
    }

    if (isThematic(line)) { children.push({ type: "thematic_break" }); i++; continue }

    const lm = listMarker(line)
    if (lm) {
      const list = { type: "list", ordered: lm.ordered, delimiter: lm.delimiter, start: lm.start, tight: true, items: [] }
      let j = i, sawBlank = false
      while (j < lines.length) {
        const mark = listMarker(lines[j])
        if (!mark || mark.ordered !== lm.ordered || mark.delimiter !== lm.delimiter) break
        const itemLines = [mark.content]
        let k = j + 1, blankBeforeNext = false
        while (k < lines.length) {
          if (isBlank(lines[k])) {
            if (mark.content === "") {
              blankBeforeNext = true; k++
              const next = listMarker(lines[k] || "")
              if (next && next.ordered === lm.ordered && next.delimiter === lm.delimiter) list.tight = false
              break
            }
            let p = k; while (p < lines.length && isBlank(lines[p])) p++
            if (p >= lines.length) { k = p; break }
            const nextMark = listMarker(lines[p])
            const nextIndent = leadingColumns(lines[p])
            if (nextMark && nextMark.indent < mark.contentIndent) list.tight = false
            if ((nextMark && nextMark.indent < mark.contentIndent) || nextIndent >= mark.contentIndent) {
              itemLines.push(""); blankBeforeNext = true; k++; continue
            }
            k = p; break
          }
          const nextMark = listMarker(lines[k])
          if (nextMark && nextMark.indent < mark.contentIndent) break
          const ind = leadingColumns(lines[k])
          if (ind >= mark.contentIndent) { itemLines.push(stripColumns(lines[k], mark.contentIndent)); k++; continue }
          if (!interruptParagraph(lines[k]) && itemLines.length && !isBlank(itemLines.at(-1))) { itemLines.push("\u0001" + lines[k].trim()); k++; continue }
          break
        }
        const itemChildren = parseBlocks(itemLines, refs, options)
        const directIndented = itemChildren.some((child) => child.type === "code_block")
        if (blankBeforeNext && hasDirectBlank(itemLines, directIndented)) list.tight = false
        const item = { type: "item", children: itemChildren, task: null }
        list.items.push(item)
        if (k === j) k++
        j = k
        while (j < lines.length && isBlank(lines[j])) { sawBlank = true; j++ }
        const nm = listMarker(lines[j] || "")
        if (!nm || nm.ordered !== lm.ordered || nm.delimiter !== lm.delimiter) break
        if (sawBlank) list.tight = false
      }
      children.push(list)
      i = j; continue
    }

    const hs = htmlStart(line)
    if (hs) {
      const body = []
      let j = i
      if (hs.close) {
        let closed = false
        while (j < lines.length) {
          body.push(lines[j])
          if (hs.close.test(lines[j])) { closed = true; j++; break }
          j++
        }
        if (!closed) j = lines.length
      } else {
        while (j < lines.length && !isBlank(lines[j])) { body.push(lines[j]); j++ }
      }
      children.push({ type: "html_block", literal: body.join("\n") + "\n" })
      i = j; continue
    }

    const ref = parseReference(lines, i)
    if (ref) {
      if (!Object.hasOwn(refs, ref.label)) refs[ref.label] = { destination: ref.destination, title: ref.title }
      i += ref.used; continue
    }

    const table = parseTable(lines, i, refs, options)
    if (table) { children.push(table.node); i += table.used; continue }

    const para = []
    let j = i
    while (j < lines.length && !isBlank(lines[j])) {
      if (j > i && !lines[j].startsWith("\u0001") && /^ {0,3}(=+|-+)[ \t]*$/.test(lines[j])) {
        const content = para.join("\n").replace(/[ \t]+$/, "")
        children.push({ type: "heading", level: lines[j].trim()[0] === "=" ? 1 : 2, literal: content })
        j++; para.length = 0; break
      }
      if (j > i && interruptParagraph(lines[j])) break
      para.push(lines[j].replace(/^\u0001+/, "").slice(indentUpTo3(lines[j].replace(/^\u0001+/, ""))))
      j++
    }
    if (para.length) {
      const content = para.join("\n").replace(/[ \t]+$/, "")
      children.push({ type: "paragraph", literal: content })
    }
    i = Math.max(j, i + 1)
  }
  return children
}
